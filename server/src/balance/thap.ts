// Cân bằng Vô Nhai Uyên (tháp bí cảnh 40 tầng, QUYET_DINH_M3 mục 83, `docs/THIET_KE_VO_NHAI_UYEN.md` mục 6). Hai phần, theo khuôn `dungeon.ts`:
//  1. `fightFloor`: MỘT tầng mô phỏng bằng CHÍNH mã server (`startFloor`, `towerKilled`, `tickTowerRun`, `slash`, AI quái, `useItem`): đội đứng cạnh bầy đánh thường liên tục, uống Hồi Huyết Đan khi khí huyết
//     dưới ngưỡng. Ca KHÓ: không né, mỗi người dịch ngay tới con gần nhất (thời gian đi đã gói vào `walkSecPerGoal` + `uptime`). Chết trong tháp KHÔNG mất kiếp (bị đưa ra) nhưng là thua tầng.
//  2. `floorValue`: giá trị thưởng một tầng (Linh thạch ròng sau đan) quy ra phút săn quái tốt nhất cùng bậc và TỈ SỐ thu nhập / phút so với săn (mục tiêu: không vượt săn tốt nhất cùng bậc
//     quá `ASSUME_THAP.maxRatio`, và không thấp tới mức vô nghĩa `minRatio`).
// Dùng `Math.random` có hạt giống (ghi đè trong lúc chạy) để kết quả cố định, như bench. Bảng quái / thưởng đọc từ `TOWER_POOLS` / `TOWER_REWARD` NÊN đổi bảng thì chạy lại là ra số mới (D, lát T3).
import {
  DEFAULT_MAP_ID,
  MONSTERS,
  REALMS,
  TICK_MS,
  TOWER_REWARD,
  TOWER_RUN_ID,
  buyPrice,
  getMap,
  LINH_HU_MAP_ID,
  monsterRealmOf,
  sellPrice,
  towerFloorOf,
  type TowerFloor,
} from "@tien-gioi/shared";
import { Hub } from "../hub";
import { slash } from "../systems/combat";
import { memberJoined, type Run } from "../systems/dungeon";
import { setEquipment } from "../systems/equipment";
import { useItem } from "../systems/inventory";
import { tickMonsters } from "../systems/monsters";
import { applyStats } from "../systems/progression";
import { tickTowerRun, towerMemberJoined } from "../systems/tower";
import { addPlayer, makeWorld } from "../systems/test-helpers";
import { bestGear, expectedBookValue, monsterEconomy } from "./simulate";
import { seeded } from "./dungeon";

/** Giả định riêng của tháp (đổi ở đây nếu thấy không giống người chơi thật). */
export const ASSUME_THAP = {
  /** Bậc tu của đội ở từng dải (quái Nguyên Anh: Nguyên Anh tầng 5; quái Hóa Thần: Hóa Thần tầng 5), trang bị tốt nhất đủ bậc */
  levels: {
    thap: { realm: 4, tier: 4 },
    cao: { realm: 5, tier: 4 },
  },
  /** Hồi Huyết Đan mỗi người mang vào một tầng (tính vào chi phí) */
  potions: 8,
  /** Uống đan khi khí huyết dưới tỉ lệ này */
  potionBelow: 0.5,
  /** Tỉ lệ thời gian thật sự đánh trúng (né, lùi, đổi chỗ): thời gian thật = thời gian mô phỏng / uptime */
  uptime: 0.7,
  /** Giây đi tới / tìm con mục tiêu kế tiếp (mô phỏng dịch người tới thẳng con gần nhất) */
  walkSecPerGoal: 2,
  /** Tỉ số thu nhập / phút của tầng so với săn quái tốt nhất cùng bậc: trần (mục tiêu của thiết kế mục 6: không vượt quá ~20 %) và sàn (thấp hơn thì tháp vô nghĩa) */
  maxRatio: 1.2,
  minRatio: 0.6,
  /** Số lần mô phỏng mỗi tầng (hạt giống 1..runs) */
  runs: 3,
} as const;

export interface FloorFight {
  /** Thắng tầng (hạ đủ mục tiêu trước hạn, còn người sống) */
  cleared: boolean;
  /** Giây mô phỏng tới lúc thắng (hoặc tới lúc thua / hết hạn tầng) */
  seconds: number;
  deaths: number;
  potionsUsed: number;
}

/** Trận đánh MỘT tầng `n` của đội `party` người cùng bậc `level`, mô phỏng bằng mã server thật. */
export function fightFloor(
  n: number,
  party: number,
  level: { realm: number; tier: number },
  seed = 1,
): FloorFight {
  const savedRandom = Math.random;
  Math.random = seeded(seed);
  try {
    const hub = new Hub();
    const { w } = makeWorld(getMap(LINH_HU_MAP_ID)!, hub);
    const sids: string[] = [];
    for (let i = 0; i < party; i++) {
      const sid = `P${i}`;
      sids.push(sid);
      const { p, c } = addPlayer(w, sid, level.realm, level.tier);
      setEquipment(p, bestGear(level.realm, level.tier));
      applyStats(p, true);
      c.inv[0] = { itemId: "hoi_huyet_dan", qty: ASSUME_THAP.potions };
    }
    const run: Run = {
      id: "ab".repeat(16),
      dungeonId: TOWER_RUN_ID,
      roomId: "sim",
      entryMapId: DEFAULT_MAP_ID,
      leader: sids[0].toLowerCase(),
      members: new Map(
        sids.map((s) => [
          s.toLowerCase(),
          { key: s.toLowerCase(), name: s, status: "invited" as const },
        ]),
      ),
      phase: "gathering",
      openedAt: 0,
      inviteUntil: Infinity,
      startedAt: null,
      deadline: Infinity,
      exitAt: null,
      endReason: null,
      tower: {
        startFloor: n,
        floor: n,
        runFloors: 0,
        phase: "waiting",
        goalRole: "lau_la",
        goalTotal: 0,
        goalLeft: 0,
        damage: new Map(),
        awarded: new Set(),
      },
    };
    w.now = 1_000_000;
    hub.runs._add(run, w.now);
    w.runId = run.id;
    w.onDungeonExit = () => {};
    for (const s of sids) memberJoined(w, run, s.toLowerCase());
    towerMemberJoined(w, run); // dựng tầng `n` bằng mã thật
    const st = run.tower!;
    const dt = TICK_MS / 1000;
    let seconds = 0;
    let potionsUsed = 0;
    while (st.phase === "fighting" && run.phase === "running" && seconds < 1800) {
      w.now += TICK_MS;
      w.tick++;
      seconds += dt;
      for (const sid of sids) {
        const p = w.state.players.get(sid)!;
        const c = w.ctrl.get(sid)!;
        if (p.dead) continue;
        // con gần nhất còn sống: người dịch tới sát (ca khó: đứng giữa bầy)
        let best: { x: number; y: number } | null = null;
        let bd = Infinity;
        w.state.monsters.forEach((m) => {
          const d = Math.hypot(m.x - p.x, m.y - p.y);
          if (d < bd) {
            bd = d;
            best = { x: m.x, y: m.y };
          }
        });
        if (!best) break;
        const tgt = best as { x: number; y: number };
        if (bd > 50) {
          const a = Math.atan2(p.y - tgt.y, p.x - tgt.x);
          p.x = tgt.x + Math.cos(a) * 40;
          p.y = tgt.y + Math.sin(a) * 40;
        }
        const stack = c.inv[0]?.qty ?? 0;
        if (
          p.hp < p.maxHp * ASSUME_THAP.potionBelow &&
          stack > 0 &&
          w.now >= (c.itemCd.get("hoi_huyet_dan") ?? 0)
        ) {
          useItem(w, sid, 0);
          potionsUsed++;
        }
        slash(w, sid, Math.atan2(tgt.y - p.y, tgt.x - p.x));
      }
      tickMonsters(w, dt);
      tickTowerRun(w);
    }
    return {
      cleared: st.phase === "cleared",
      seconds,
      deaths: sids.filter((s) => w.state.players.get(s)!.dead).length,
      potionsUsed,
    };
  } finally {
    Math.random = savedRandom;
  }
}

export interface FloorSummary {
  floor: TowerFloor;
  party: number;
  runs: number;
  /** Tỉ lệ thắng tầng (0..1) */
  winRate: number;
  /** Giây mô phỏng trung bình của các trận thắng; `null` nếu không thắng trận nào */
  simSeconds: number | null;
  /** Phút thật ước tính = (giây mô phỏng / uptime + đi tìm mục tiêu) / 60 */
  realMinutes: number | null;
  deathsPerRun: number;
  potionsPerRun: number;
}

/** Tổng hợp `runs` trận (hạt giống 1..runs) của đội `party` người ở tầng `n`. */
export function summarizeFloor(
  n: number,
  party: number,
  runs: number = ASSUME_THAP.runs,
): FloorSummary {
  const floor = towerFloorOf(n)!;
  const level = ASSUME_THAP.levels[floor.band];
  let wins = 0;
  let sec = 0;
  let deaths = 0;
  let potions = 0;
  for (let i = 1; i <= runs; i++) {
    const r = fightFloor(n, party, level, i);
    deaths += r.deaths;
    potions += r.potionsUsed;
    if (r.cleared) {
      wins++;
      sec += r.seconds;
    }
  }
  const simSeconds = wins > 0 ? sec / wins : null;
  return {
    floor,
    party,
    runs,
    winRate: wins / runs,
    simSeconds,
    realMinutes:
      simSeconds === null
        ? null
        : (simSeconds / ASSUME_THAP.uptime + floor.goalCount * ASSUME_THAP.walkSecPerGoal) / 60,
    deathsPerRun: deaths / runs,
    potionsPerRun: potions / runs,
  };
}

/** Linh thạch kỳ vọng mỗi giờ săn quái tốt nhất cùng bậc, KHÔNG tính sách chiêu (như `dungeon.ts`, #1340): quái thường của bậc `realm`. */
export function huntCoinPerMin(realm: number, tier: number): number {
  let best = 0;
  for (const m of MONSTERS) {
    if (m.boss || monsterRealmOf(m.id) !== realm) continue;
    const e = monsterEconomy(m, realm, tier);
    if (e)
      best = Math.max(best, (e.totalCoinPerHour - e.killsPerHour * expectedBookValue(m.id)) / 60);
  }
  return best;
}

export interface FloorValue {
  /** Linh thạch ròng mỗi người một tầng: thưởng + giá bán đồ thưởng kỳ vọng − đan đã uống */
  coinNet: number;
  /** Linh thạch / phút của tầng */
  coinPerMin: number;
  /** Linh thạch / phút của săn quái tốt nhất cùng bậc */
  huntPerMin: number;
  /** `coinPerMin / huntPerMin`: mục tiêu trong [`minRatio`, `maxRatio`] */
  ratio: number;
}

/** Giá trị MỘT tầng thắng cho MỖI người của đội, so với săn quái tốt nhất cùng bậc. `null` nếu tầng không thắng được. */
export function floorValue(s: FloorSummary): FloorValue | null {
  if (s.realMinutes === null) return null;
  const r = TOWER_REWARD[s.floor.band][s.floor.kind];
  const itemsEv = r.items.reduce((a, i) => a + i.chance * i.qty * sellPrice(i.itemId), 0);
  const potionCost = s.potionsPerRun * buyPrice("hoi_huyet_dan");
  const coinNet = r.coin + itemsEv - potionCost;
  const level = ASSUME_THAP.levels[s.floor.band];
  const huntPerMin = huntCoinPerMin(level.realm, level.tier);
  const coinPerMin = coinNet / s.realMinutes;
  return { coinNet, coinPerMin, huntPerMin, ratio: coinPerMin / huntPerMin };
}

/** Tầng đại diện để đo (một tầng mỗi loại ở mỗi dải: đủ phủ `towerFloorOf` mà không mô phỏng cả 40 tầng): lâu la, tinh anh, trùm; thấp và cao. */
export const THAP_SAMPLE_FLOORS: readonly number[] = [2, 4, 5, 22, 24, 25];

/** Nhãn bậc tu của dải để in bảng. */
export function levelLabel(band: "thap" | "cao"): string {
  const l = ASSUME_THAP.levels[band];
  return `${REALMS[l.realm].name} tầng ${l.tier + 1}`;
}

/** Kích cỡ đội "điển hình" in bảng chính (ba người), và các cỡ đội in bảng so sánh. */
const TYPICAL_PARTY = 3;
const PARTY_SIZES = [1, 2, 3, 4] as const;

const pct = (x: number) => `${Math.round(x * 100)}%`;
const minFmt = (m: number | null) => (m === null ? "–" : m.toFixed(1));

/** Đoạn Markdown của mục "Vô Nhai Uyên" trong `docs/CAN_BANG.md` (sinh bằng `npm run can-bang -w server`). */
export function renderThapBalance(): string {
  const rows = Array.from({ length: 40 }, (_, i) => {
    const s = summarizeFloor(i + 1, TYPICAL_PARTY);
    return { s, v: floorValue(s) };
  });
  const table = [
    "| Tầng | Tên | Loại | Hệ | Thắng | Phút thật | Đan / trận | Thưởng (ròng) | Tỉ số so với săn |",
    "|---:|---|---|---|---:|---:|---:|---:|---:|",
    ...rows.map(
      ({ s, v }) =>
        `| ${s.floor.n} | ${s.floor.name} | ${s.floor.kind} | ${s.floor.element} | ${pct(s.winRate)} | ${minFmt(s.realMinutes)} | ${s.potionsPerRun.toFixed(1)} | ${v ? Math.round(v.coinNet) : "–"} | ${v ? v.ratio.toFixed(2) : "–"} |`,
    ),
  ].join("\n");
  const sample = THAP_SAMPLE_FLOORS.map((n) => {
    const cells = PARTY_SIZES.map((party) => {
      const s = summarizeFloor(n, party);
      const v = floorValue(s);
      return `${pct(s.winRate)} / ${minFmt(s.realMinutes)} ph / ${v ? v.ratio.toFixed(2) : "–"}`;
    });
    const f = towerFloorOf(n)!;
    return `| ${n} (${f.kind}, ${f.element}) | ${cells.join(" | ")} |`;
  });
  const sampleTable = [
    `| Tầng | ${PARTY_SIZES.map((p) => `${p} người`).join(" | ")} |`,
    `|---|${PARTY_SIZES.map(() => "---:").join("|")}|`,
    ...sample,
  ].join("\n");
  const four = Array.from({ length: 40 }, (_, i) => {
    const s = summarizeFloor(i + 1, 4);
    return { s, v: floorValue(s) };
  });
  const lost4 = four.filter(({ s }) => s.winRate < 1 || s.deathsPerRun > 0).length;
  const maxRatio4 = Math.max(...four.map(({ v }) => v?.ratio ?? 0));
  const minRatio4 = Math.min(...four.map(({ v }) => v?.ratio ?? Infinity));
  return `## Vô Nhai Uyên (tháp bí cảnh, mục 83, T2.4)

Mô phỏng ở \`server/src/balance/thap.ts\` bằng CHÍNH mã server (\`startFloor\`, \`towerKilled\`, \`tickTowerRun\`, \`slash\`, AI quái, \`useItem\`); test \`thap.test.ts\` giữ các cổng bên dưới. Đọc bảng quái
\`TOWER_POOLS\`, kế hoạch tầng \`TOWER_PLAN\` và thưởng \`TOWER_REWARD\` (\`shared/src/tower.ts\`) nên đổi bảng rồi chạy lại là ra số mới. **Bảng quái và thưởng hiện là bản MẪU** (T1); Dev D chỉnh ở lát T3 (#2054) theo các số này.

**Giả định:** đội ở bậc ${levelLabel("thap")} (dải thấp, tầng 1-20) hoặc ${levelLabel("cao")} (dải cao, tầng 21-40), trang bị tốt nhất đủ bậc, mỗi người mang ${ASSUME_THAP.potions} Hồi Huyết Đan (uống khi khí huyết dưới ${ASSUME_THAP.potionBelow * 100}%).
**Ca khó:** không né, mỗi người dịch ngay tới con gần nhất; thời gian thật = giây mô phỏng / ${ASSUME_THAP.uptime} (\`uptime\`) + ${ASSUME_THAP.walkSecPerGoal} giây mỗi con mục tiêu để tìm / tới. Chết trong tháp không mất kiếp nhưng là thua tầng.
**Mục tiêu (thiết kế mục 6):** thu nhập / phút của một tầng (Linh thạch ròng sau đan, chỉ tính thưởng tầng vì quái tháp không rơi Linh thạch / đồ) so với săn quái tốt nhất cùng bậc nằm trong
[${ASSUME_THAP.minRatio}, ${ASSUME_THAP.maxRatio}]: không vượt săn quá ~20 % (tối đa ${"`TOWER_DAILY_FLOORS`"} tầng thưởng mỗi ngày), không thấp tới mức vô nghĩa. Săn tốt nhất cùng bậc: ${Math.round(huntCoinPerMin(ASSUME_THAP.levels.thap.realm, ASSUME_THAP.levels.thap.tier))} Linh thạch / phút ở dải thấp,
${Math.round(huntCoinPerMin(ASSUME_THAP.levels.cao.realm, ASSUME_THAP.levels.cao.tier))} ở dải cao (không tính sách chiêu).

### 1. Bốn mươi tầng, đội ${TYPICAL_PARTY} người

${table}

### 2. Cỡ đội (thắng / phút thật / tỉ số so với săn), tầng đại diện

${sampleTable}

### 3. Đội 4 người (cổng của test)

Đội 4 người thua hoặc có người chết ở **${lost4} / 40** tầng. Tỉ số thu nhập / săn của đội 4 người: nhỏ nhất **${minRatio4.toFixed(2)}**, lớn nhất **${maxRatio4.toFixed(2)}** (trần ${ASSUME_THAP.maxRatio}).
`;
}
