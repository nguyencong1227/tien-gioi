// Benchmark một tick server, không cần mạng: N người chơi giả đi săn quái trong World thật.
// Đo thời gian mỗi tick (mục tiêu < 10 ms, xem #29) và số byte patch state gửi cho mỗi client
// (mã hóa riêng theo StateView của từng client, như SchemaSerializer.applyPatches, xem #62).
// Chạy: npm run bench -w server [-- --players 100 --seconds 60] [--crowd: tụ trong trấn, ca xấu nhất của vùng nhìn]
// Dùng để so trước / sau khi tối ưu; kết quả in ra bảng, không ghi file.
import { writeFileSync } from "node:fs";
import { performance } from "node:perf_hooks";
import { Encoder, StateView } from "@colyseus/schema";
import {
  MONSTER_BY_ID,
  MONSTER_RESPAWN_MS,
  REALMS,
  SKILLS,
  TICK_MS,
  DEFAULT_MAP_ID,
  MAPS,
  getMap,
  encodeLook,
  LOOK_KEYS,
  LINH_THU,
  LINH_THU_LEVEL_EXP,
  TRAN_PHAP,
  TRAN_PHAP_DELTA_MSG,
  TRAN_PORTAL_PX,
  addToInventory,
  countItem,
  type GameMap,
  type Look,
  type TranDeltaMsg,
} from "@tien-gioi/shared";
import { adoptTiledMapFiles } from "@tien-gioi/shared/src/map-files";
import { WorldState } from "../schema";
import { World } from "../world";
import { addPlayer } from "../systems/test-helpers";
import { slash } from "../systems/combat";
import { spawnInitial, topUpMonsters } from "../systems/monsters";
import { tickWorld } from "../systems/tick";
import { syncPublicPos } from "../systems/movement";
import { VIEW_ENTER } from "../systems/interest";
import { applyLinhThu } from "../systems/linh-thu";
import { onTranPhap } from "../systems/tran-phap";

function arg(name: string, def: number): number {
  const i = process.argv.indexOf(`--${name}`);
  return i > 0 ? Number(process.argv[i + 1]) : def;
}

/** PRNG có seed để hai lần chạy giống nhau (so trước / sau tối ưu cho công bằng) */
function seeded(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Đo thời gian thực thi (ms) của một bước đồng bộ thuần CPU: lấy `min(wallMs, cpuMs)` (#723, sửa ở #1215).
 * - `wallMs = T_self + T_preempted >= T_self`: đồng hồ tường bị đội lên khi hệ điều hành tạm lấy CPU giao cho tiến trình khác (máy tải cao).
 * - `cpuMs` là CPU của CHÍNH LUỒNG đang chạy bước này (`process.threadCpuUsage`): dừng khi luồng bị preempt VÀ không cộng luồng nào khác.
 *   Trước #1215 dùng `process.cpuUsage()` (CẢ TIẾN TRÌNH). Vitest chạy `pool: "threads"` (xem `vitest.config.ts`): MỌI tệp test chạy song song là worker thread của CÙNG một
 *   tiến trình, nên khi chạy cả bộ `npm test` CPU cả tiến trình đo được gấp 10-30 lần CPU thật của luồng (B đo: tick ~1,3 ms thật ra 20-50 ms), `min` luôn rơi về đồng hồ tường và
 *   mất tác dụng chống tải. `cpuMs <= wallMs` về nguyên tắc (không bao giờ nhỏ hơn thời gian CPU thật `T_self`), nên vẫn bắt mọi hồi quy CPU thật.
 * Node cũ chưa có `process.threadCpuUsage` (có từ 22.19) thì quay về `process.cpuUsage()` như trước.
 */
export function measureSyncStepMs(fn: () => void): number {
  const c0 = readCpuUsage();
  const t0 = performance.now();
  fn();
  const wallMs = performance.now() - t0;
  const c1 = readCpuUsage(c0);
  const cpuMs = (c1.user + c1.system) / 1000;
  return Math.min(wallMs, cpuMs);
}

/** `process.threadCpuUsage` (Node >= 22.19; `@types/node` đang ghim chưa khai báo) hoặc `process.cpuUsage` nếu Node cũ. */
const threadCpuUsage = (
  process as unknown as { threadCpuUsage?: (prev?: NodeJS.CpuUsage) => NodeJS.CpuUsage }
).threadCpuUsage;
const readCpuUsage = (prev?: NodeJS.CpuUsage): NodeJS.CpuUsage =>
  threadCpuUsage ? threadCpuUsage.call(process, prev) : process.cpuUsage(prev);

/** Tính trung bình, p95 và max từ mảng thời gian từng tick (không làm thay đổi mảng đầu vào). */
export function summarizeTickMs(tickMs: readonly number[]): {
  avgMs: number;
  p95Ms: number;
  maxMs: number;
} {
  if (tickMs.length === 0) return { avgMs: 0, p95Ms: 0, maxMs: 0 };
  const sorted = [...tickMs].sort((a, b) => a - b);
  const avgMs = sorted.reduce((s, x) => s + x, 0) / sorted.length;
  const p95Ms = sorted[Math.floor(sorted.length * 0.95)];
  const maxMs = sorted.at(-1)!;
  return { avgMs, p95Ms, maxMs };
}

export interface BenchResult {
  players: number;
  monsters: number;
  ticks: number;
  avgMs: number;
  p95Ms: number;
  maxMs: number;
  /** Thời gian từng tick theo đúng thứ tự 0..ticks-1 (không enumerable để không đổi JSON của bench-baseline). */
  readonly tickMs?: readonly number[];
  /** Byte patch trung bình mỗi client mỗi tick (gồm phần chung + phần theo vùng nhìn) */
  patchBytes: number;
  /** KB/giây mỗi client nhận (patch × 20 tick) */
  kbPerSecPerClient: number;
  /**
   * Tin nhắn fx / dmg (ước lượng bằng độ dài JSON + 4 byte khung): KB/giây mỗi client nếu gửi cho cả phòng
   * (cách cũ, broadcast) và nếu chỉ gửi cho người ở trong vùng nhìn (cách của server hiện tại).
   */
  eventKbBroadcast: number;
  eventKbNear: number;
  /** Tin nhắn tổ đội (độ dài JSON + 4 byte khung): KB/giây mỗi client nhận (đội 4 người, snapshot mỗi giây) */
  partyKbPerClient: number;
  /** Tin nhắn ví Linh thạch (độ dài JSON + 4 byte khung): KB/giây mỗi client nhận (chỉ gửi khi số dư đổi) (#102) */
  walletKbPerClient: number;
  /** Thống kê riêng tin trận pháp (`TRAN_PHAP_DELTA_MSG`, #3642) khi chạy tuỳ chọn `--tran-linh-thu` (#3639); không có ở ca mặc định. */
  tranZones?: TranZonesBenchStats;
}

export interface TranZonesBenchStats {
  /** Tổng số lần `w.events.tranDelta` phát trong cửa sổ đo. */
  events: number;
  /** Số lần phát broadcast cả phòng. */
  broadcasts: number;
  /** Số lần trận được đặt lại sau khi hết hạn trong cửa sổ đo. */
  replaces: number;
  /** Kích thước trung bình một gói `TRAN_PHAP_ZONES_MSG` (byte, JSON + tên tin + 4 byte khung). */
  avgPacketBytes: number;
  /** Kích thước lớn nhất của một gói `TRAN_PHAP_ZONES_MSG` (byte). */
  maxPacketBytes: number;
  /** Số mục (đặt + mất) trung bình trong mỗi gói. */
  avgZonesPerPacket: number;
  /** Byte `TRAN_PHAP_ZONES_MSG` trung bình mỗi client nhận mỗi tick. */
  bytesPerTickPerClient: number;
  /** KB/giây `TRAN_PHAP_ZONES_MSG` trung bình mỗi client nhận. */
  kbPerSecPerClient: number;
  /** Tổng lưu lượng server phát `TRAN_PHAP_ZONES_MSG` ra toàn phòng (KB/giây, phản ánh độ tăng O(N^3)). */
  serverEgressKbPerSec: number;
}

export interface BenchExtras {
  /** Bật cờ `TRAN_PHAP` + `LINH_THU`: mỗi người một linh thú đang theo và một trận đang mở (đặt lại khi hết hạn). */
  tranLinhThu?: boolean;
}

/**
 * Tìm vị trí hợp lệ NGOÀI trấn để đặt trận (tất định, không gọi `Math.random`):
 * dùng ngay `(prefX, prefY)` nếu đã ngoài trấn và đủ xa mọi cổng; ngược lại quét vòng ngoài trấn theo chỉ số `idx`.
 */
export function pickBenchTranSpot(
  map: GameMap,
  idx: number,
  prefX: number,
  prefY: number,
): { x: number; y: number } {
  const minPortal = TRAN_PORTAL_PX + 8;
  const valid = (x: number, y: number) =>
    x >= 48 &&
    x <= map.worldW - 48 &&
    y >= 48 &&
    y <= map.worldH - 48 &&
    !map.inTown(x, y) &&
    !map.circleBlocked(x, y, 12) &&
    !map.portals.some((pt) => Math.hypot(x - pt.x, y - pt.y) < minPortal);
  if (valid(prefX, prefY)) return { x: prefX, y: prefY };
  const golden = 2.399963229728653; // góc vàng (rad) rải đều quanh trấn
  const baseAngle = idx * golden;
  for (let ring = 0; ring < 20; ring++) {
    const r = map.townPx.r + 36 + ring * 36;
    for (let k = 0; k < 24; k++) {
      const a = baseAngle + (k * Math.PI * 2) / 24;
      const x = Math.round(map.townPx.x + Math.cos(a) * r);
      const y = Math.round(map.townPx.y + Math.sin(a) * r);
      if (valid(x, y)) return { x, y };
    }
  }
  return { x: prefX, y: prefY };
}

/**
 * "hunt": người chơi rải khắp vùng hoang dã, đi săn quái (mặc định).
 * "crowd" (#80): cả đám tụ trong Lạc Hà Trấn đi lại ngẫu nhiên, ~30% thời gian đứng yên, không đánh quái.
 * Ai cũng thấy nhau nên vùng nhìn không cắt được gì: đây là ca xấu nhất của StateView.
 */
export type BenchMode = "hunt" | "crowd";

/** Tỉ lệ thời gian một người trong ca "crowd" đứng yên */
const CROWD_IDLE = 0.3;

/**
 * Ngoại hình KHÁC NHAU, tất định theo chỉ số người (`--look`, mục 81 L7): mọi ô có giá trị >= 1 để chuỗi công khai dài cỡ thật (~30 ký tự),
 * KHÔNG gọi `Math.random` (giữ nguyên quỹ đạo có seed của bench: bật `--look` chỉ đổi byte do chuỗi `Player.look`, không đổi gì khác).
 */
export function benchLook(i: number): Look {
  const l = {} as Look;
  LOOK_KEYS.forEach((k, j) => {
    l[k] = 1 + ((i * 7 + j * 13) % 40);
  });
  return l;
}

export function runBench(
  players: number,
  seconds: number,
  seed = 1,
  mode: BenchMode = "hunt",
  map: GameMap = getMap(DEFAULT_MAP_ID)!,
  withLook = false,
  extras?: BenchExtras,
): BenchResult {
  const withTranLinhThu = Boolean(extras?.tranLinhThu);
  const realRandom = Math.random;
  Math.random = seeded(seed);
  try {
    // Đếm tin nhắn có vị trí: byte nếu broadcast cho cả phòng, và byte thật sự gửi khi cắt theo vùng nhìn
    let evBroadcast = 0;
    let evNear = 0;
    let partyBytes = 0;
    let walletBytes = 0;
    let measuring = false;
    let tranEvents = 0;
    let tranBroadcasts = 0;
    let tranReplaces = 0;
    let tranPacketBytesSum = 0;
    let tranMaxPacketBytes = 0;
    let tranZonesInPacketsSum = 0;
    let tranEgressBytes = 0;
    const emit = (type: string, x: number, y: number, extra: number, msg: object) => {
      const size = JSON.stringify(msg).length + type.length + 4;
      evBroadcast += size * players;
      w.interest.forEachNear(w, x, y, VIEW_ENTER + extra, () => (evNear += size));
    };
    const w = new World(
      new WorldState(),
      {
        fx: (m) => emit("fx", m.x, m.y, "range" in m ? m.range : 0, m),
        dmg: (m) => emit("dmg", m.x, m.y, 0, m),
        // gửi riêng cho chủ: một client nhận (so với "cả phòng" là mọi client)
        dmgTo: (_sid, m) => {
          const size = JSON.stringify(m).length + "dmg".length + 4;
          evBroadcast += size * players;
          evNear += size;
        },
        sys: () => {},
        chat: () => {},
        toast: () => {},
        fly: () => {},
        recovery: () => {},
        waypoints: () => {},
        inv: () => {},
        quests: () => {},
        questReward: () => {},
        skills: () => {},
        status: () => {},
        dialog: () => {},
        party: (_sid, msg) => {
          partyBytes += JSON.stringify(msg).length + 5 + 4; // "party".length = 5
        },
        partyInvited: () => {},
        wallet: (_sid, msg) => {
          walletBytes += JSON.stringify(msg).length + 6 + 4; // "wallet".length = 6
        },
        chatTo: () => {},
        limbo: () => {},
        soul: () => {},
        reborn: () => {},
        dungeonInvite: () => {},
        dungeonEnd: () => {},
        dungeonState: () => {},
        dungeonFallen: () => {},
        towerState: () => {},
        duelInvited: () => {},
        duelState: () => {},
        duelEnd: () => {},
        sect: () => {},
        sectPresence: () => {},
        sectInvited: () => {},
        sectVault: () => {},
        sectHall: () => {},
        netShield: () => {},
        ambushOffer: () => {},
        ambushEnd: () => {},
        ambushState: () => {},
        kyNgoOffer: () => {},
        thanThuc: () => {},
        dongPhu: () => {},
        linhThu: () => {},
        theCuc: () => {},
        tranZones: () => {}, // ảnh chụp chỉ gửi lúc vào phòng, ngoài cửa sổ đo
        tranDelta: (msg: TranDeltaMsg) => {
          if (!measuring) return;
          const size =
            Buffer.byteLength(JSON.stringify(msg), "utf8") + TRAN_PHAP_DELTA_MSG.length + 4;
          tranEvents++;
          tranPacketBytesSum += size;
          if (size > tranMaxPacketBytes) tranMaxPacketBytes = size;
          tranZonesInPacketsSum += msg.add.length + msg.remove.length;
          tranBroadcasts++;
          tranEgressBytes += size * players;
        },
        worldBoss: () => {},
        finalChoiceState: () => {},
        wardrobe: () => {},
        life: () => {}, // thọ nguyên: tin riêng cho chủ (cờ off mặc định nên không gửi)
      },
      map,
    );
    w.now = 0;
    if (withTranLinhThu) {
      w.linhThu = { kinds: LINH_THU, now: () => w.now, pickupAt: 0 };
      w.tranPhap = { table: TRAN_PHAP, zones: new Map() };
    }
    spawnInitial(w);

    // Người chơi rải ở vùng hoang dã, cảnh giới ngẫu nhiên Luyện Khí 1–9 / Trúc Cơ
    const bots: {
      sid: string;
      seq: number;
      target: string | null;
      // ca "crowd": đang đi hay đứng yên, hướng đi, tick đổi trạng thái kế tiếp
      walking: boolean;
      angle: number;
      until: number;
    }[] = [];
    for (let i = 0; i < players; i++) {
      const sid = `bot${i}`;
      const realm = Math.random() < 0.8 ? 1 : 2;
      const tier = Math.floor(Math.random() * REALMS[realm].tiers.length);
      const { p } = addPlayer(w, sid, realm, tier);
      if (withLook) p.look = encodeLook(benchLook(i));
      if (mode === "crowd") {
        // Rải đều trong hình tròn của trấn (căn bậc hai để đều theo diện tích)
        const a = Math.random() * Math.PI * 2;
        const r = Math.sqrt(Math.random()) * w.map.townPx.r * 0.9;
        p.x = w.map.townPx.x + Math.cos(a) * r;
        p.y = w.map.townPx.y + Math.sin(a) * r;
      } else {
        for (;;) {
          const a = Math.random() * Math.PI * 2;
          const r = w.map.townPx.r + 80 + Math.random() * (w.map.corePx.w * 0.45 - w.map.townPx.r);
          const x = w.map.townPx.x + Math.cos(a) * r;
          const y = w.map.townPx.y + Math.sin(a) * r;
          if (!w.map.circleBlocked(x, y, 12) && w.map.dangerAt(x, y) < 0.9) {
            p.x = x;
            p.y = y;
            break;
          }
        }
      }
      bots.push({ sid, seq: 0, target: null, walking: false, angle: 0, until: 0 });
    }
    for (const b of bots) syncPublicPos(w.state.players.get(b.sid)!); // như WorldRoom.onJoin
    // Khi bật `--tran-linh-thu` (#3639): gán mỗi bot 1 linh thú cấp tối đa đang theo (chia đều 6 loài)
    // và 1 trận đang mở (chia đều 3 loại trận, mốc hết hạn rải đều trên chu kỳ `durationS` để đo trạng thái ổn định).
    const placeBotTran = (idx: number, sid: string): boolean => {
      if (!w.tranPhap || TRAN_PHAP.length === 0) return false;
      const p = w.state.players.get(sid);
      const c = w.ctrl.get(sid);
      if (!p || !c || p.dead) return false;
      const def = TRAN_PHAP[idx % TRAN_PHAP.length]!;
      if (countItem(c.inv, def.itemId) === 0) {
        if (addToInventory(c.inv, def.itemId, 1) > 0)
          c.inv[c.inv.length - 1] = { itemId: def.itemId, qty: 1 };
      }
      const spot = pickBenchTranSpot(w.map, idx, p.x, p.y);
      const moved = spot.x !== p.x || spot.y !== p.y;
      const origX = p.x;
      const origY = p.y;
      if (moved) {
        p.x = spot.x;
        p.y = spot.y;
      }
      onTranPhap(w, sid, { op: "place", itemId: def.itemId });
      if (moved) {
        p.x = origX;
        p.y = origY;
      }
      return w.tranPhap.zones.has(p.name.toLowerCase());
    };
    if (withTranLinhThu) {
      const maxExp = LINH_THU_LEVEL_EXP[LINH_THU_LEVEL_EXP.length - 1]!;
      for (let i = 0; i < bots.length; i++) {
        const sid = bots[i]!.sid;
        const c = w.ctrl.get(sid)!;
        const pet = LINH_THU[i % LINH_THU.length]!;
        c.save = {
          ...c.save,
          linhThu: {
            pets: [{ id: pet.id, exp: maxExp }],
            active: pet.id,
            egg: null,
            day: "",
            fed: 0,
          },
        };
        applyLinhThu(w, sid);
        placeBotTran(i, sid);
        const def = TRAN_PHAP[i % TRAN_PHAP.length]!;
        const zone = w.tranPhap!.zones.get(sid.toLowerCase());
        if (zone && players > 0) {
          zone.until = Math.max(TICK_MS, Math.round(((i + 1) / players) * def.durationS * 1000));
        }
      }
    }
    // Tổ đội: bot trong bench chia thành các đội 4 người (#76)
    for (let i = 0; i < players; i += 4) {
      const leader = `bot${i}`;
      const members: string[] = [];
      for (let j = 1; j < 4 && i + j < players; j++) {
        members.push(`bot${i + j}`);
      }
      if (members.length > 0) {
        const party = w.parties._create(leader, members[0]);
        for (let k = 1; k < members.length; k++) {
          w.parties._join(party, members[k]);
        }
      }
    }
    // Vùng nhìn: đăng ký sau khi đã đặt vị trí, như WorldRoom.onJoin
    const views: StateView[] = [];
    for (const b of bots) {
      const v = new StateView();
      w.interest.join(w, b.sid, v);
      views.push(v);
    }

    const encoder = new Encoder(w.state);
    encoder.encodeAll();
    encoder.discardChanges();
    // Thực tế phần thực thể ban đầu đi trong gói state đầy đủ lúc vào phòng, không tính là patch
    for (const v of views) encoder.encodeView(v, 1, { offset: 1 });
    encoder.discardChanges();

    const ticks = Math.round((seconds * 1000) / TICK_MS);
    const tickMs: number[] = [];
    let bytes = 0;
    let nextTopUp = MONSTER_RESPAWN_MS;
    measuring = true;

    for (let t = 0; t < ticks; t++) {
      w.now += TICK_MS;

      // Bot "client": chọn quái gần nhất, đi tới, vào tầm thì chém (không tính vào thời gian tick)
      const intents: { sid: string; angle: number }[] = [];
      for (const b of bots) {
        const p = w.state.players.get(b.sid)!;
        const c = w.ctrl.get(b.sid)!;
        if (p.dead) continue;
        if (mode === "crowd") {
          // Đi lại ngẫu nhiên trong trấn: mỗi 1–4 giây đổi giữa đi / đứng yên, đi thì chọn hướng mới
          if (t >= b.until) {
            b.walking = Math.random() >= CROWD_IDLE;
            b.angle = Math.random() * Math.PI * 2;
            b.until = t + 20 + Math.floor(Math.random() * 60);
          }
          if (b.walking) {
            const tx = w.map.townPx.x - p.x;
            const ty = w.map.townPx.y - p.y;
            if (Math.hypot(tx, ty) > w.map.townPx.r) b.angle = Math.atan2(ty, tx); // ra khỏi trấn thì quay về
            c.inputs.push({ seq: ++b.seq, dx: Math.cos(b.angle), dy: Math.sin(b.angle) });
          }
          continue;
        }
        let m = b.target ? w.state.monsters.get(b.target) : undefined;
        if (!m || t % 40 === 0) {
          let best = Infinity;
          w.state.monsters.forEach((mon, id) => {
            const d = Math.hypot(mon.x - p.x, mon.y - p.y);
            if (d < best) {
              best = d;
              b.target = id;
              m = mon;
            }
          });
        }
        if (!m) continue;
        const dx = m.x - p.x;
        const dy = m.y - p.y;
        const d = Math.hypot(dx, dy);
        const reach = SKILLS.slash.range + MONSTER_BY_ID[m.kind].radius - 4;
        if (d > reach) c.inputs.push({ seq: ++b.seq, dx: dx / d, dy: dy / d });
        else if (w.now >= c.nextSlash) intents.push({ sid: b.sid, angle: Math.atan2(dy, dx) });
      }

      const dt = measureSyncStepMs(() => {
        for (const i of intents) slash(w, i.sid, i.angle);
        tickWorld(w, TICK_MS);
        if (withTranLinhThu && w.tranPhap) {
          for (let i = 0; i < bots.length; i++) {
            const sid = bots[i]!.sid;
            if (!w.tranPhap.zones.has(sid.toLowerCase()) && placeBotTran(i, sid)) {
              tranReplaces++;
            }
          }
        }
        if (w.now >= nextTopUp) {
          topUpMonsters(w);
          nextTopUp += MONSTER_RESPAWN_MS;
        }
        // Như SchemaSerializer.applyPatches: một patch chung, rồi mỗi client một bản theo view của nó
        const it = { offset: 1 };
        let sharedOffset = 1;
        const shared = encoder.hasChanges;
        if (shared) {
          encoder.encode(it);
          sharedOffset = it.offset;
        }
        let tickBytes = 0;
        for (const v of views) {
          if (shared || v.changes.size > 0)
            tickBytes += encoder.encodeView(v, sharedOffset, it).byteLength;
        }
        encoder.discardChanges();
        bytes += players > 0 ? tickBytes / players : 0;
      });
      tickMs.push(dt);
    }

    const { avgMs, p95Ms, maxMs } = summarizeTickMs(tickMs);
    const patchBytes = bytes / ticks;
    const result: BenchResult = {
      players,
      monsters: w.state.monsters.size,
      ticks,
      avgMs,
      p95Ms,
      maxMs,
      patchBytes,
      kbPerSecPerClient: (patchBytes * (1000 / TICK_MS)) / 1024,
      eventKbBroadcast: players > 0 ? evBroadcast / players / seconds / 1024 : 0,
      eventKbNear: players > 0 ? evNear / players / seconds / 1024 : 0,
      partyKbPerClient: players > 0 ? partyBytes / players / seconds / 1024 : 0,
      walletKbPerClient: players > 0 ? walletBytes / players / seconds / 1024 : 0,
      ...(withTranLinhThu
        ? {
            tranZones: {
              events: tranEvents,
              broadcasts: tranBroadcasts,
              replaces: tranReplaces,
              avgPacketBytes: tranEvents > 0 ? tranPacketBytesSum / tranEvents : 0,
              maxPacketBytes: tranMaxPacketBytes,
              avgZonesPerPacket: tranEvents > 0 ? tranZonesInPacketsSum / tranEvents : 0,
              bytesPerTickPerClient:
                players > 0 && ticks > 0 ? tranEgressBytes / players / ticks : 0,
              kbPerSecPerClient:
                players > 0 && seconds > 0 ? tranEgressBytes / players / seconds / 1024 : 0,
              serverEgressKbPerSec: seconds > 0 ? tranEgressBytes / seconds / 1024 : 0,
            },
          }
        : {}),
    };
    Object.defineProperty(result, "tickMs", { value: tickMs, enumerable: false });
    return result;
  } finally {
    Math.random = realRandom;
  }
}

export interface MultiMapRoomConfig {
  mapId: string;
  players: number;
  mode?: BenchMode;
}

export interface MultiMapRoomResult {
  mapId: string;
  mapName: string;
  players: number;
  monsters: number;
  elites: number;
  patchBytes: number;
  kbPerSecPerClient: number;
  eventKbBroadcast: number;
  eventKbNear: number;
  partyKbPerClient: number;
  walletKbPerClient: number;
}

export interface MultiMapBenchResult {
  seconds: number;
  ticks: number;
  totalPlayers: number;
  totalMonsters: number;
  totalElites: number;
  avgTotalMs: number;
  p95TotalMs: number;
  maxTotalMs: number;
  /** Thời gian xử lý TB trên mỗi người chơi (ms/người; 0 nếu totalPlayers = 0) để bắt hồi quy CPU độc lập với số bản đồ. */
  avgMsPerPlayer: number;
  /** Thời gian xử lý p95 trên mỗi người chơi (ms/người; 0 nếu totalPlayers = 0). */
  p95MsPerPlayer: number;
  /** Thời gian xử lý từng tick (ms) theo đúng thứ tự mô phỏng 0..ticks-1 (chưa sắp xếp, #723). */
  tickMs: number[];
  rooms: MultiMapRoomResult[];
}

/** Tổng số người chơi mục tiêu mặc định của `bench --multi` trong một tiến trình (chia đều cho các bản đồ, #2302). */
export const DEFAULT_MULTI_TOTAL_PLAYERS = 450;

/** Ngân sách thời gian xử lý tick tổng trên tiến trình đơn luồng Node.js (ms, giữ nguyên không nới). */
export const MULTI_TICK_BUDGET_MS = 10;

export interface MultiMapCliPlan {
  mapIds: string[];
  perMapCounts: number[];
  totalPlayers: number;
  mode: "per-map" | "total-players";
}

function parseNonNegIntFlag(argv: readonly string[], name: string): number | null {
  const prefix = `--${name}=`;
  let raw: string | undefined;
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i]!;
    if (a === `--${name}`) {
      raw = argv[i + 1];
      break;
    }
    if (a.startsWith(prefix)) {
      raw = a.slice(prefix.length);
      break;
    }
  }
  if (raw === undefined) return null;
  const n = Number(raw);
  if (!Number.isInteger(n) || n < 0) {
    throw new Error(`Giá trị cờ --${name} không hợp lệ: "${raw}" (cần số nguyên >= 0)`);
  }
  return n;
}

/**
 * Lập kế hoạch số người chơi cho từng bản đồ trong `bench --multi`:
 * - Nếu truyền `--per-map N` (hoặc `--per-map=N`): giữ nguyên N người mỗi bản đồ (luôn thắng kể cả khi kèm `--total-players`).
 * - Mặc định (hoặc truyền `--total-players N`): chia đều tổng N người (mặc định `DEFAULT_MULTI_TOTAL_PLAYERS` = 450)
 *   cho mọi bản đồ để ngân sách tổng `< 10 ms` không tự vỡ khi đăng ký thêm bản đồ mới (`#2302`).
 *   Phần dư `N % k` cộng 1 người cho `rem` bản đồ đầu để tổng luôn khớp chính xác `N`.
 */
export function planMultiMapCounts(
  argv: readonly string[],
  mapIds: readonly string[],
): MultiMapCliPlan {
  const ids = [...mapIds];
  const perMap = parseNonNegIntFlag(argv, "per-map");
  if (perMap !== null) {
    const perMapCounts = ids.map(() => perMap);
    return {
      mapIds: ids,
      perMapCounts,
      totalPlayers: perMap * ids.length,
      mode: "per-map",
    };
  }
  const totalOpt = parseNonNegIntFlag(argv, "total-players");
  const targetTotal = totalOpt ?? DEFAULT_MULTI_TOTAL_PLAYERS;
  if (ids.length === 0) {
    return { mapIds: [], perMapCounts: [], totalPlayers: 0, mode: "total-players" };
  }
  const base = Math.floor(targetTotal / ids.length);
  const rem = targetTotal % ids.length;
  const perMapCounts = ids.map((_, idx) => base + (idx < rem ? 1 : 0));
  return {
    mapIds: ids,
    perMapCounts,
    totalPlayers: targetTotal,
    mode: "total-players",
  };
}

/** Định dạng hai dòng tóm tắt `bench --multi`, luôn kèm chi phí `ms/người` và trạng thái ngân sách `< 10 ms`. */
export function formatMultiSummary(multiRes: MultiMapBenchResult): string {
  const passed =
    multiRes.avgTotalMs < MULTI_TICK_BUDGET_MS && multiRes.p95TotalMs < MULTI_TICK_BUDGET_MS;
  const line1 =
    `Tổng người chơi: ${multiRes.totalPlayers} | Tổng quái: ${multiRes.totalMonsters} (Tinh anh: ${multiRes.totalElites})` +
    ` | Tick TB: ${multiRes.avgTotalMs.toFixed(3)} ms (${multiRes.avgMsPerPlayer.toFixed(4)} ms/người)` +
    ` | p95: ${multiRes.p95TotalMs.toFixed(3)} ms (${multiRes.p95MsPerPlayer.toFixed(4)} ms/người)` +
    ` | Max: ${multiRes.maxTotalMs.toFixed(2)} ms`;
  const line2 = `Trạng thái ngân sách tick tổng (< ${MULTI_TICK_BUDGET_MS} ms): ${passed ? "✅ ĐẠT" : "❌ VƯỢT NGÂN SÁCH"}`;
  return `${line1}\n${line2}`;
}

/**
 * Benchmark ca nhiều World (nhiều phòng bản đồ) chạy đồng thời trên cùng một tiến trình Node.js (#141).
 * Mỗi phòng một World với GameMap riêng. Trong mỗi tick 50 ms, server xử lý tuần tự từng phòng;
 * thời gian tick của tiến trình là TỔNG thời gian xử lý của tất cả các phòng (ngân sách tổng < 10 ms).
 */
export function runMultiMapBench(
  roomsConfig: MultiMapRoomConfig[],
  seconds: number,
  seed = 1,
): MultiMapBenchResult {
  const realRandom = Math.random;
  Math.random = seeded(seed);
  try {
    const rooms = roomsConfig.map((cfg, rIdx) => {
      const map = getMap(cfg.mapId) ?? getMap(DEFAULT_MAP_ID)!;
      const players = cfg.players;
      const mode = cfg.mode ?? "hunt";
      let evBroadcast = 0;
      let evNear = 0;
      let partyBytes = 0;
      let walletBytes = 0;

      const emit = (type: string, x: number, y: number, extra: number, msg: object) => {
        const size = JSON.stringify(msg).length + type.length + 4;
        evBroadcast += size * players;
        w.interest.forEachNear(w, x, y, VIEW_ENTER + extra, () => (evNear += size));
      };

      const w = new World(
        new WorldState(),
        {
          fx: (m) => emit("fx", m.x, m.y, "range" in m ? m.range : 0, m),
          dmg: (m) => emit("dmg", m.x, m.y, 0, m),
          // gửi riêng cho chủ: một client nhận (so với "cả phòng" là mọi client)
          dmgTo: (_sid, m) => {
            const size = JSON.stringify(m).length + "dmg".length + 4;
            evBroadcast += size * players;
            evNear += size;
          },
          sys: () => {},
          chat: () => {},
          toast: () => {},
          fly: () => {},
          recovery: () => {},
          waypoints: () => {},
          inv: () => {},
          quests: () => {},
          questReward: () => {},
          skills: () => {},
          status: () => {},
          dialog: () => {},
          party: (_sid, msg) => {
            partyBytes += JSON.stringify(msg).length + 5 + 4;
          },
          partyInvited: () => {},
          wallet: (_sid, msg) => {
            walletBytes += JSON.stringify(msg).length + 6 + 4;
          },
          chatTo: () => {},
          limbo: () => {},
          soul: () => {},
          reborn: () => {},
          dungeonInvite: () => {},
          dungeonEnd: () => {},
          dungeonState: () => {},
          dungeonFallen: () => {},
          towerState: () => {},
          duelInvited: () => {},
          duelState: () => {},
          duelEnd: () => {},
          sect: () => {},
          sectPresence: () => {},
          sectInvited: () => {},
          sectVault: () => {},
          sectHall: () => {},
          netShield: () => {},
          ambushOffer: () => {},
          ambushEnd: () => {},
          ambushState: () => {},
          kyNgoOffer: () => {},
          thanThuc: () => {},
          dongPhu: () => {},
          linhThu: () => {},
          theCuc: () => {},
          tranZones: () => {},
          tranDelta: () => {},
          worldBoss: () => {},
          finalChoiceState: () => {},
          wardrobe: () => {},
          life: () => {}, // thọ nguyên: tin riêng cho chủ (cờ off mặc định nên không gửi)
        },
        map,
      );
      w.now = 0;
      spawnInitial(w);

      const bots: {
        sid: string;
        seq: number;
        target: string | null;
        walking: boolean;
        angle: number;
        until: number;
      }[] = [];

      for (let i = 0; i < players; i++) {
        const sid = `r${rIdx}_bot${i}`;
        const realm = Math.random() < 0.8 ? 1 : 2;
        const tier = Math.floor(Math.random() * REALMS[realm].tiers.length);
        const { p } = addPlayer(w, sid, realm, tier);
        if (mode === "crowd") {
          const a = Math.random() * Math.PI * 2;
          const r = Math.sqrt(Math.random()) * w.map.townPx.r * 0.9;
          p.x = w.map.townPx.x + Math.cos(a) * r;
          p.y = w.map.townPx.y + Math.sin(a) * r;
        } else {
          for (;;) {
            const a = Math.random() * Math.PI * 2;
            const r =
              w.map.townPx.r + 80 + Math.random() * (w.map.corePx.w * 0.45 - w.map.townPx.r);
            const x = w.map.townPx.x + Math.cos(a) * r;
            const y = w.map.townPx.y + Math.sin(a) * r;
            if (!w.map.circleBlocked(x, y, 12) && w.map.dangerAt(x, y) < 0.9) {
              p.x = x;
              p.y = y;
              break;
            }
          }
        }
        bots.push({ sid, seq: 0, target: null, walking: false, angle: 0, until: 0 });
      }

      for (const b of bots) syncPublicPos(w.state.players.get(b.sid)!);

      for (let i = 0; i < players; i += 4) {
        const leader = `r${rIdx}_bot${i}`;
        const members: string[] = [];
        for (let j = 1; j < 4 && i + j < players; j++) {
          members.push(`r${rIdx}_bot${i + j}`);
        }
        if (members.length > 0) {
          const party = w.parties._create(leader, members[0]);
          for (let k = 1; k < members.length; k++) {
            w.parties._join(party, members[k]);
          }
        }
      }

      const views: StateView[] = [];
      for (const b of bots) {
        const v = new StateView();
        w.interest.join(w, b.sid, v);
        views.push(v);
      }

      const encoder = new Encoder(w.state);
      encoder.encodeAll();
      encoder.discardChanges();
      for (const v of views) encoder.encodeView(v, 1, { offset: 1 });
      encoder.discardChanges();

      return {
        cfg,
        w,
        map,
        players,
        mode,
        bots,
        views,
        encoder,
        nextTopUp: MONSTER_RESPAWN_MS,
        bytes: 0,
        getEvBroadcast: () => evBroadcast,
        getEvNear: () => evNear,
        getPartyBytes: () => partyBytes,
        getWalletBytes: () => walletBytes,
      };
    });

    const ticks = Math.round((seconds * 1000) / TICK_MS);
    const tickMs: number[] = [];

    for (let t = 0; t < ticks; t++) {
      const roomIntents: { sid: string; angle: number }[][] = [];
      for (const room of rooms) {
        room.w.now += TICK_MS;
        const intents: { sid: string; angle: number }[] = [];
        for (const b of room.bots) {
          const p = room.w.state.players.get(b.sid)!;
          const c = room.w.ctrl.get(b.sid)!;
          if (p.dead) continue;
          if (room.mode === "crowd") {
            if (t >= b.until) {
              b.walking = Math.random() >= CROWD_IDLE;
              b.angle = Math.random() * Math.PI * 2;
              b.until = t + 20 + Math.floor(Math.random() * 60);
            }
            if (b.walking) {
              const tx = room.w.map.townPx.x - p.x;
              const ty = room.w.map.townPx.y - p.y;
              if (Math.hypot(tx, ty) > room.w.map.townPx.r) b.angle = Math.atan2(ty, tx);
              c.inputs.push({ seq: ++b.seq, dx: Math.cos(b.angle), dy: Math.sin(b.angle) });
            }
            continue;
          }
          let m = b.target ? room.w.state.monsters.get(b.target) : undefined;
          if (!m || t % 40 === 0) {
            let best = Infinity;
            room.w.state.monsters.forEach((mon, id) => {
              const d = Math.hypot(mon.x - p.x, mon.y - p.y);
              if (d < best) {
                best = d;
                b.target = id;
                m = mon;
              }
            });
          }
          if (!m) continue;
          const dx = m.x - p.x;
          const dy = m.y - p.y;
          const d = Math.hypot(dx, dy);
          const reach = SKILLS.slash.range + MONSTER_BY_ID[m.kind].radius - 4;
          if (d > reach) c.inputs.push({ seq: ++b.seq, dx: dx / d, dy: dy / d });
          else if (room.w.now >= c.nextSlash)
            intents.push({ sid: b.sid, angle: Math.atan2(dy, dx) });
        }
        roomIntents.push(intents);
      }

      const dt = measureSyncStepMs(() => {
        for (let rIdx = 0; rIdx < rooms.length; rIdx++) {
          const room = rooms[rIdx];
          const intents = roomIntents[rIdx];
          for (const i of intents) slash(room.w, i.sid, i.angle);
          tickWorld(room.w, TICK_MS);
          if (room.w.now >= room.nextTopUp) {
            topUpMonsters(room.w);
            room.nextTopUp += MONSTER_RESPAWN_MS;
          }
          const it = { offset: 1 };
          let sharedOffset = 1;
          const shared = room.encoder.hasChanges;
          if (shared) {
            room.encoder.encode(it);
            sharedOffset = it.offset;
          }
          let tickBytes = 0;
          for (const v of room.views) {
            if (shared || v.changes.size > 0)
              tickBytes += room.encoder.encodeView(v, sharedOffset, it).byteLength;
          }
          room.encoder.discardChanges();
          room.bytes += room.players > 0 ? tickBytes / room.players : 0;
        }
      });
      tickMs.push(dt);
    }

    const { avgMs: avgTotalMs, p95Ms: p95TotalMs, maxMs: maxTotalMs } = summarizeTickMs(tickMs);

    const roomResults: MultiMapRoomResult[] = rooms.map((room) => {
      const patchBytes = room.bytes / ticks;
      const p = room.players;
      let elites = 0;
      room.w.state.monsters.forEach((mon) => {
        if (mon.elite >= 1) elites++;
      });
      return {
        mapId: room.map.def.id,
        mapName: room.map.def.name,
        players: p,
        monsters: room.w.state.monsters.size,
        elites,
        patchBytes,
        kbPerSecPerClient: (patchBytes * (1000 / TICK_MS)) / 1024,
        eventKbBroadcast: p > 0 ? room.getEvBroadcast() / p / seconds / 1024 : 0,
        eventKbNear: p > 0 ? room.getEvNear() / p / seconds / 1024 : 0,
        partyKbPerClient: p > 0 ? room.getPartyBytes() / p / seconds / 1024 : 0,
        walletKbPerClient: p > 0 ? room.getWalletBytes() / p / seconds / 1024 : 0,
      };
    });

    const totalPlayers = rooms.reduce((s, r) => s + r.players, 0);
    return {
      seconds,
      ticks,
      totalPlayers,
      totalMonsters: rooms.reduce((s, r) => s + r.w.state.monsters.size, 0),
      totalElites: roomResults.reduce((s, r) => s + r.elites, 0),
      avgTotalMs,
      p95TotalMs,
      maxTotalMs,
      avgMsPerPlayer: totalPlayers > 0 ? avgTotalMs / totalPlayers : 0,
      p95MsPerPlayer: totalPlayers > 0 ? p95TotalMs / totalPlayers : 0,
      tickMs,
      rooms: roomResults,
    };
  } finally {
    Math.random = realRandom;
  }
}

export interface BenchOutput {
  mode: BenchMode;
  seconds: number;
  seed: number;
  mapId?: string;
  timestamp: string;
  results: BenchResult[];
  multiMap?: MultiMapBenchResult;
}

if (process.argv[1]?.endsWith("bench.ts")) {
  adoptTiledMapFiles(); // đo trên bản đồ người chơi thật sự đứng (tệp Tiled, có bản sửa tay), không phải bản sinh theo seed
  const seconds = arg("seconds", 60);
  const mode: BenchMode = process.argv.includes("--crowd") ? "crowd" : "hunt";
  const mapArg = process.argv.find((a) => a.startsWith("--map="));
  const targetMapId = mapArg ? mapArg.slice(6) : DEFAULT_MAP_ID;
  const targetMap = getMap(targetMapId) ?? getMap(DEFAULT_MAP_ID)!;
  const isMulti = process.argv.includes("--multi");

  const jsonArg = process.argv.find((a) => a === "--json" || a.startsWith("--json="));
  const jsonPath = jsonArg ? (jsonArg.startsWith("--json=") ? jsonArg.slice(7) : "") : null;

  if (isMulti) {
    // `--maps=lac_ha,hac_phong,...` chọn các bản đồ; mặc định MỌI bản đồ thường đã đăng ký (`MAPS`).
    // Mặc định phân bổ `--total-players` = 450 người chia đều các phòng để ngân sách tổng `< 10 ms` không tự vỡ khi thêm bản đồ;
    // truyền `--per-map N` để cố định N người mỗi bản đồ (luôn thắng `--total-players`, ví dụ `--per-map 50` để đối chiếu số cũ).
    const mapsArg = process.argv.find((a) => a.startsWith("--maps="));
    const multiIds = mapsArg ? mapsArg.slice(7).split(",").filter(Boolean) : MAPS.map((d) => d.id);
    const unknownMap = multiIds.find((id) => !getMap(id));
    if (unknownMap) {
      console.error(`Bản đồ lạ: ${unknownMap}`);
      process.exit(1);
    }
    const plan = planMultiMapCounts(process.argv, multiIds);
    const modeDesc =
      plan.mode === "per-map"
        ? `cố định ${plan.perMapCounts[0] ?? 0} người/bản đồ`
        : `tổng mục tiêu ${plan.totalPlayers} người chia đều cho ${plan.mapIds.length} bản đồ`;
    console.log(
      `Mô phỏng nhiều World đồng thời trong một tiến trình (${seconds}s = ${seconds * 20} tick, ${modeDesc}), ngân sách tổng < ${MULTI_TICK_BUDGET_MS} ms (#141, #2302)\n`,
    );
    const multiRes = runMultiMapBench(
      plan.mapIds.map((mapId, idx) => ({ mapId, players: plan.perMapCounts[idx]!, mode })),
      seconds,
      1,
    );

    console.log(`${formatMultiSummary(multiRes)}\n`);
    console.log(
      "| Bản đồ | Người chơi | Quái | Tinh anh | Patch TB (byte) | KB/s mỗi client | Party (KB/s) | Wallet (KB/s) |",
    );
    console.log("|---|---:|---:|---:|---:|---:|---:|---:|");
    for (const r of multiRes.rooms) {
      console.log(
        `| ${r.mapName} (${r.mapId}) | ${r.players} | ${r.monsters} | ${r.elites} | ${Math.round(r.patchBytes)} | ${r.kbPerSecPerClient.toFixed(1)} | ${r.partyKbPerClient.toFixed(2)} | ${r.walletKbPerClient.toFixed(2)} |`,
      );
    }

    if (jsonPath !== null) {
      const data: BenchOutput = {
        mode,
        seconds,
        seed: 1,
        timestamp: new Date().toISOString(),
        results: [],
        multiMap: multiRes,
      };
      if (jsonPath) {
        writeFileSync(jsonPath, JSON.stringify(data, null, 2), "utf8");
        console.log(`\nĐã ghi kết quả JSON vào ${jsonPath}`);
      } else {
        console.log("\n" + JSON.stringify(data, null, 2));
      }
    }
  } else {
    const withTranLinhThu = process.argv.includes("--tran-linh-thu");
    const counts = process.argv.includes("--players")
      ? [arg("players", 100)]
      : withTranLinhThu
        ? [10, 50, 100]
        : [0, 10, 50, 100];
    console.log(
      `Mô phỏng ${seconds} giây chơi (${seconds * 20} tick), bản đồ ${targetMap.def.name} (${targetMap.def.id}), đo tick + mã hóa patch, ca ${mode === "crowd" ? "đông người tụ trong trấn" : "săn quái ngoài hoang dã"}${withTranLinhThu ? " + bật TRAN_PHAP & LINH_THU" : ""}\n`,
    );
    if (withTranLinhThu) {
      console.log(
        "| Người chơi | Quái | Tick TB (ms) | p95 (ms) | Max (ms) | Patch TB (byte) | TranZones (byte/tick) | Tổng/client (byte/tick) | TranZones (KB/s) | Broadcast (lần) | Gói TB/Max (byte) |",
      );
      console.log("|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|");
    } else {
      console.log(
        "| Người chơi | Quái | Tick TB (ms) | p95 (ms) | Max (ms) | Patch TB (byte) | KB/s mỗi client | fx+dmg cả phòng (KB/s) | fx+dmg vùng nhìn (KB/s) | Party (KB/s) | Wallet (KB/s) |",
      );
      console.log("|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|");
    }
    const results: BenchResult[] = [];
    for (const n of counts) {
      const r = runBench(
        n,
        seconds,
        1,
        mode,
        targetMap,
        process.argv.includes("--look"),
        withTranLinhThu ? { tranLinhThu: true } : undefined,
      );
      results.push(r);
      if (withTranLinhThu && r.tranZones) {
        const tz = r.tranZones;
        const totalB = r.patchBytes + tz.bytesPerTickPerClient;
        console.log(
          `| ${n} | ${r.monsters} | ${r.avgMs.toFixed(3)} | ${r.p95Ms.toFixed(3)} | ${r.maxMs.toFixed(2)} | ${Math.round(r.patchBytes)} | ${Math.round(tz.bytesPerTickPerClient)} | ${Math.round(totalB)} | ${tz.kbPerSecPerClient.toFixed(2)} | ${tz.broadcasts} | ${Math.round(tz.avgPacketBytes)} / ${tz.maxPacketBytes} |`,
        );
      } else {
        console.log(
          `| ${n} | ${r.monsters} | ${r.avgMs.toFixed(3)} | ${r.p95Ms.toFixed(3)} | ${r.maxMs.toFixed(2)} | ${Math.round(r.patchBytes)} | ${r.kbPerSecPerClient.toFixed(1)} | ${r.eventKbBroadcast.toFixed(1)} | ${r.eventKbNear.toFixed(1)} | ${r.partyKbPerClient.toFixed(2)} | ${r.walletKbPerClient.toFixed(2)} |`,
        );
      }
    }

    if (jsonPath !== null) {
      const data: BenchOutput = {
        mode,
        seconds,
        seed: 1,
        mapId: targetMap.def.id,
        timestamp: new Date().toISOString(),
        results,
      };
      if (jsonPath) {
        writeFileSync(jsonPath, JSON.stringify(data, null, 2), "utf8");
        console.log(`\nĐã ghi kết quả JSON vào ${jsonPath}`);
      } else {
        console.log("\n" + JSON.stringify(data, null, 2));
      }
    }
  }
}
