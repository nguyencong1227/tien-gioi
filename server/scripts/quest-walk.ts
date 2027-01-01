// Công cụ bot kiểm tra tính khả thi MỌI nhiệm vụ trên máy chủ Colyseus thật (Issue #757).
// Chạy trên cổng ngẫu nhiên độc lập (listenWithRetry), tuyệt đối KHÔNG đụng cổng 2567 (prod) hay các cổng dev.
// Cách dùng:
//   npm run quest-walk -w server
//   npm run quest-walk -w server -- --quest=nhap_the
//   npm run quest-walk -w server -- --map=lac_ha
//   npm run quest-walk -w server -- --chain
//   npm run quest-walk -w server -- --phu=lac_ha      // đi mọi việc phụ có giver ở bản đồ đó
//   npm run quest-walk -w server -- --phu=all         // đi việc phụ của MỌI bản đồ
//   npm run quest-walk -w server -- --give-all
import { existsSync, mkdirSync, mkdtempSync, rmSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { Server } from "colyseus";
import { WebSocketTransport } from "@colyseus/ws-transport";
import { Client, type Room } from "colyseus.js";
import {
  AM_SUONG_ID,
  DEFAULT_MAP_ID,
  DROP_TABLES,
  EQUIP_SLOTS,
  HAC_PHONG_ID,
  HAN_VAN_ID,
  HO_LAM_HAI_ID,
  LIET_HO_HOANG_ID,
  MA_XA_HOANG_ID,
  LANG_HOANG_ID,
  UY_VAN_ID,
  TRIEU_KHU_ID,
  U_HON_DIEN_ID,
  KIEM_TRACH_ID,
  THIEN_MON_HA_ID,
  ITEMS,
  ITEM_BY_ID,
  LEARNABLE_SKILLS,
  LEARNABLE_SLOTS,
  MONSTER_BY_ID,
  PLAYER_RADIUS,
  NPC_BY_ID,
  PROTOCOL_VERSION,
  MAIN_QUEST_START,
  QUESTS,
  QUEST_BY_ID,
  QUEST_PREV,
  REALMS,
  SKILL_MSG,
  TRAVEL_COMBAT_LOCK_MS,
  emptyEquipment,
  getMap,
  roomNameOf,
  skillCooldownMs,
  skillMpCost,
  skillReqMet,
  slotOpen,
  stepOf,
  type Equipment,
  type GameMap,
  type Inventory,
  type MonsterKind,
  type QuestDef,
  type QuestsMsg,
  type SkillBook,
  type SkillDef,
  type SkillSlot,
} from "@tien-gioi/shared";
import { defineRooms } from "../src/rooms/WorldRoom";
import { listenWithRetry } from "../src/test-port";
import { gridOf, planPath, type Grid } from "../src/balance/search-check";
import { safeSpot } from "../src/systems/movement";
import { PORTAL_SLACK } from "../src/systems/travel";
import { hashSecret, savePlayer } from "../src/store";
import { assertNotProd } from "./assert-not-prod";

export const MAP_ORDER = [
  DEFAULT_MAP_ID,
  HAC_PHONG_ID,
  AM_SUONG_ID,
  HAN_VAN_ID,
  LANG_HOANG_ID,
  UY_VAN_ID,
  TRIEU_KHU_ID,
  U_HON_DIEN_ID,
  KIEM_TRACH_ID,
  THIEN_MON_HA_ID,
] as const;

/**
 * Bản đồ NHÁNH PHỤ (ngoài mạch chính `MAP_ORDER`) đã có NPC / nhiệm vụ: id -> bản đồ cha có cổng phụ dẫn vào (#2106 lát 1: Hồ Lâm Hải vào từ Hắc Phong Cốc).
 * Giữ `MAP_ORDER` là chuỗi tuyến tính (đi tới / lui bằng chỉ số); nhánh phụ chỉ là một bước rẽ từ cha, nên `findPortalTo` và `isMapReachableForQuest` đi qua cha.
 */
export const BRANCH_PARENT: Readonly<Record<string, string>> = {
  [HO_LAM_HAI_ID]: HAC_PHONG_ID,
  [LIET_HO_HOANG_ID]: LANG_HOANG_ID,
  // Ma Xà Hoang (#2036 lô ii): nhánh phụ Kim Đan, vào từ cổng Vọng Xà Quan ở Âm Sương Trạch (map.ts `am_suong_tay` -> `ma_xa_hoang_nam`).
  [MA_XA_HOANG_ID]: AM_SUONG_ID,
};

/** Mọi bản đồ có NPC giao nhiệm vụ: mạch chính + nhánh phụ (nguồn cho `--phu all` và các bất biến phủ nhiệm vụ). */
export const QUEST_MAP_IDS: readonly string[] = [...MAP_ORDER, ...Object.keys(BRANCH_PARENT)];

/** Tầng chiêu nạp sẵn cho bot (đầy đủ: hồi chiêu ngắn nhất, sát thương cao nhất). */
export const BOT_SKILL_LEVEL = 3;

/** Hình chiêu gây sát thương hướng theo `angle` (bot chỉ cần ngắm về phía quái); bỏ hộ thể / bộ pháp / bẫy / vùng đặt xa. */
const BOT_ATTACK_SHAPES: ReadonlySet<string> = new Set([
  "cone",
  "line",
  "fan",
  "nova",
  "bolt",
  "chain",
]);

/** Một ô chiêu của bot: ô 2-5, tầm tối đa nên dùng, hồi chiêu và linh lực tiêu hao theo chính hàm của máy chủ. */
export interface BotKitSlot {
  slot: SkillSlot;
  id: string;
  /** Chỉ dùng khi quái trong tầm này (px) */
  range: number;
  cooldownMs: number;
  mpPct: number;
}

export interface BotKit {
  book: SkillBook;
  plan: BotKitSlot[];
}

/**
 * Bộ chiêu ĐÚNG BẬC cho bot (#1757): bốn chiêu gây sát thương tốt nhất (hệ số công MỘT tia / hồi chiêu) mà (`realm`, `tier`) học được theo `skillReqMet` của máy chủ, xếp vào
 * đúng các ô mở theo cảnh giới (`slotOpen`). Trước đây bot nạp bốn chiêu Luyện Khí cố định, gửi `cast {slot: 1}` (ô 1 là Kiếm chém, máy
 * chủ bỏ qua) và chỉ có ô 2 chạy thật. Số liệu lấy từ `LEARNABLE_SKILLS`, không tự chế.
 */
export function buildBotKit(
  realm: number,
  tier = 8,
  skills: readonly SkillDef[] = LEARNABLE_SKILLS,
): BotKit {
  const cands = skills
    .filter(
      (d) =>
        skillReqMet(d, realm, tier) &&
        d.mult > 0 &&
        BOT_ATTACK_SHAPES.has(d.shape) &&
        d.mpPct <= 0.3,
    )
    // Điểm = hệ số công MỘT tia / hồi chiêu: ở tầm bot bấm (>= 100 px) quạt nhiều tia chỉ trúng 1 tia lên một quái (B đo `shapeHits`, #1991)
    .map((d) => ({ d, score: d.mult / Math.max(1, skillCooldownMs(d, BOT_SKILL_LEVEL)) }))
    // Tie-break (#2032 việc 2): cùng điểm thì ưu tiên sát thương trên mỗi linh lực (mult/mpPct). Nhân chéo (b.mult*a.mpPct - a.mult*b.mpPct)
    // tránh chia, an toàn khi mpPct=0, giữ đúng thứ tự giảm dần của mult/mpPct. Cuối cùng mới tới khoá id để xác định.
    .sort(
      (a, b) =>
        b.score - a.score ||
        b.d.mult * a.d.mpPct - a.d.mult * b.d.mpPct ||
        (a.d.id < b.d.id ? -1 : 1),
    );
  const learned: Record<string, number> = {};
  const slots: string[] = ["", "", "", ""];
  const plan: BotKitSlot[] = [];
  let next = 0;
  for (const { d } of cands) {
    if (next >= LEARNABLE_SLOTS.length) break;
    const slot = LEARNABLE_SLOTS[next];
    if (!slotOpen(slot, realm)) break;
    learned[d.id] = BOT_SKILL_LEVEL;
    slots[next] = d.id;
    plan.push({
      slot,
      id: d.id,
      range: Math.max(60, Math.min(260, d.range)),
      cooldownMs: skillCooldownMs(d, BOT_SKILL_LEVEL),
      mpPct: d.mpPct,
    });
    next++;
  }
  return { book: { learned, slots: slots as SkillBook["slots"] }, plan };
}

/** Số lần bot đã gửi `cast` bằng bộ chiêu đúng bậc (cộng dồn trong tiến trình; test dùng để kiểm dòng nối vào vòng đánh). */
export const botKitStats = {
  casts: 0,
  /** `cast` gửi ở từng chỗ gọi trong vòng đánh */
  sites: { tiep_can: 0, tu_ve: 0 },
  /** Số lần máy chủ báo lại ô chiêu đang hồi (`SKILL_MSG.skills` có `cd` > 0): bằng chứng máy chủ NHẬN cast, khác với số lần bot gửi */
  confirmed: 0,
  /** Bảng hồi chiêu theo ô của lượt chạy hiện tại (test xoá nó để ép ô sẵn sàng; null khi chưa có lượt chạy) */
  ready: null as Map<number, number> | null,
};

/**
 * Chọn ô chiêu nên bấm ngay: ô đã hết hồi chiêu (`readyAt` theo từng ô), quái trong tầm (`dist`) và đủ linh lực; ưu tiên ô đứng trước
 * trong `plan` (đã xếp theo sức mạnh). Trả `null` nếu chưa có ô nào dùng được. Hàm THUẦN để test.
 */
export function pickKitCast(
  plan: readonly BotKitSlot[],
  readyAt: ReadonlyMap<number, number>,
  now: number,
  dist: number,
  mp: number,
  maxMp: number,
): BotKitSlot | null {
  for (const k of plan) {
    if (now < (readyAt.get(k.slot) ?? 0)) continue;
    if (dist > k.range) continue;
    if (mp < skillMpCost(k, maxMp)) continue;
    return k;
  }
  return null;
}

/** Một mẫu thể trạng của bot trong lúc săn (lấy mỗi `DEATH_SAMPLE_EVERY_MS`), để báo ĐIỂM GỤC có chứng cứ (#1757 việc 3). */
export interface DeathSample {
  at: number;
  hp: number;
  maxHp: number;
  mp: number;
  maxMp: number;
  /** Quái còn sống trong `DEATH_FOE_RADIUS` quanh bot lúc lấy mẫu */
  foes: { kind: string; dist: number }[];
}

export const DEATH_SAMPLE_EVERY_MS = 500;
/** Chỉ giữ mẫu trong khoảng này trước lúc gục. */
export const DEATH_WINDOW_MS = 10_000;
export const DEATH_FOE_RADIUS = 400;

/** Thêm mẫu vào bộ đệm (thưa theo `DEATH_SAMPLE_EVERY_MS`, trừ khi `force`: mẫu lúc gục luôn được ghi) và bỏ mẫu cũ hơn `DEATH_WINDOW_MS`. THUẦN theo tham số, sửa tại chỗ `buf`. */
export function pushDeathSample(buf: DeathSample[], s: DeathSample, force = false): void {
  const last = buf[buf.length - 1];
  if (!force && last && s.at - last.at < DEATH_SAMPLE_EVERY_MS) return;
  buf.push(s);
  while (buf.length > 0 && s.at - buf[0]!.at > DEATH_WINDOW_MS) buf.shift();
}

/**
 * Một dòng chứng cứ về điểm gục: khí huyết đầu -> cuối cửa sổ, quái quanh bot lúc cuối (theo loài, gần nhất), linh lực, số lần bấm đan.
 * Để phân biệt "bot yếu" (đứng giữa bầy, hết linh lực) với "dữ liệu quá khó" (một con đánh gục từ xa). Rỗng thì nói rõ không có mẫu.
 */
export function summarizeDeath(
  samples: readonly DeathSample[],
  pills: { hp: number; mp: number },
  now?: number,
): string {
  const first = samples[0];
  const last = samples[samples.length - 1];
  if (!first || !last) return "không có mẫu thể trạng (gục ngoài vòng săn)";
  // Bộ đệm chỉ được cắt khi có mẫu MỚI: gục ngoài vòng săn (đi đường, nói chuyện) sau một bước săn thì mẫu cuối đã cũ, đừng in như "10 s cuối"
  if (now !== undefined && now - last.at > DEATH_WINDOW_MS) {
    return `không có mẫu thể trạng gần đây (mẫu cuối cách ${((now - last.at) / 1000).toFixed(0)} s: gục ngoài vòng săn)`;
  }
  const secs = (last.at - first.at) / 1000;
  const byKind = new Map<string, { n: number; near: number }>();
  for (const f of last.foes) {
    const e = byKind.get(f.kind) ?? { n: 0, near: Infinity };
    e.n++;
    e.near = Math.min(e.near, f.dist);
    byKind.set(f.kind, e);
  }
  const foes =
    byKind.size === 0
      ? `không thấy quái trong ${DEATH_FOE_RADIUS} px`
      : [...byKind.entries()]
          .sort((a, b) => b[1].n - a[1].n || (a[0] < b[0] ? -1 : 1))
          .map(([k, e]) => `${e.n} ${k} (gần nhất ${Math.round(e.near)} px)`)
          .join(", ");
  return (
    `khí huyết ${Math.round(first.hp)} -> ${Math.round(last.hp)}/${Math.round(last.maxHp)} trong ${secs.toFixed(1)} s; ` +
    `quanh bot (<= ${DEATH_FOE_RADIUS} px): ${foes}; ` +
    `linh lực ${Math.round(last.mp)}/${Math.round(last.maxMp)}; ` +
    `đã bấm đan hồi huyết ${pills.hp} lần, đan hồi linh ${pills.mp} lần (CẢ LƯỢT chạy, không chỉ cửa sổ này; lệnh gửi đi, chưa chắc máy chủ nhận hết)`
  );
}

/** Rút lui khi nguy (#1757 việc 1): vào khi khí huyết dưới `FLEE_HP_ENTER` mà có quái trong `FLEE_TRIGGER_RADIUS`, hoặc bị vây >= `FLEE_SWARM` con trong `FLEE_SWARM_RADIUS` khi dưới `FLEE_HP_SWARM`. */
export const FLEE_HP_ENTER = 0.5;
export const FLEE_HP_SWARM = 0.7;
/** Hết rút khi khí huyết đã về mức này (đan hồi huyết đã kịp uống) hoặc quái đã ở xa quá `FLEE_CLEAR_RADIUS`. */
export const FLEE_HP_EXIT = 0.8;
export const FLEE_TRIGGER_RADIUS = 300;
export const FLEE_SWARM_RADIUS = 250;
export const FLEE_SWARM = 4;
export const FLEE_CLEAR_RADIUS = 380;
/** Dò vật cản trước mặt (px) khi chọn hướng chạy. */
export const FLEE_PROBE_PX = 56;

/** Đếm bộ đếm của dòng nối rút lui vào vòng săn (như `botKitStats`): lần vào chế độ rút, số khung chạy flee, số lần bấm chiêu khi đang rút/hồi phục (phải luôn 0), và số khung đứng hồi phục (#2032 việc 1). */
export const botFleeStats = { entered: 0, frames: 0, castsWhileFleeing: 0, recoverFrames: 0 };

/** Quái có đáng để bỏ chạy không: chỉ loài biết gây hấn (`aggro > 0`); quái hiền (thỏ...) hoặc loài lạ thì không. */
export function isFleeThreat(kind: string): boolean {
  return (MONSTER_BY_ID[kind]?.aggro ?? 0) > 0;
}

/**
 * Bao lâu (ms) chờ trước khi gửi lại `travel` sau khi bị server từ chối (toast), tùy lý do — để bot KHÔNG bỏ cuộc
 * sau 8 s mà chờ ĐÚNG thời gian cần thiết (#2031, flake dòng 1522):
 * - "Đang giao chiến": server khóa qua cổng `TRAVEL_COMBAT_LOCK_MS` kể từ lần bị đánh cuối (`planTravel`, systems/travel.ts);
 *   chờ hết khóa (+ margin trừ trễ tick dưới tải) rồi gửi lại.
 * - "Phải đứng gần cổng": server tick chậm dưới tải có thể chưa hội tụ vị trí khi gửi → chờ ngắn rồi gửi lại.
 * - Lý do khác / không có toast: 0 (KHÔNG retry — đừng vòng lặp vô ích).
 */
export function travelRetryDelayMs(toast: string): number {
  if (toast.includes("giao chiến")) return TRAVEL_COMBAT_LOCK_MS + 500;
  if (toast.includes("Phải đứng gần cổng")) return 200;
  return 0;
}

/**
 * Có nên gọi lại `moveTo` kéo bot vào tầm cổng TRƯỚC khi gửi lại `travel`? Chỉ khi server từ chối vì "phải đứng
 * gần cổng" VÀ bot THẬT sự còn xa cổng (vượt đúng ngưỡng server dùng: `portal.r + PORTAL_SLACK`, xem
 * `planTravel` systems/travel.ts). Đã vào tầm rồi mà vẫn bị từ chối thì chỉ là tick chậm -> gửi lại là đủ, đừng
 * gọi moveTo vô ích. Pure (không cần mock phòng) để test răng (#2031, job 155026123215).
 */
export function needReapproachPortal(toast: string, dist: number, portalR: number): boolean {
  return toast.includes("Phải đứng gần cổng") && dist > portalR + PORTAL_SLACK;
}

/** Hạn "không tiến thêm được" khi áp sát cổng (ms): bot đứng im / lùi quá chừng này thì bỏ. Bằng ngân sách cố định cũ (90 s) nên bot kẹt thật vẫn đỏ đúng hạn cũ. */
export const APPROACH_STALL_MS = 90_000;
/** Trần tuyệt đối cho cả vòng áp sát (ms), kể cả khi bot vẫn nhích dần. */
export const APPROACH_CAP_MS = 240_000;
/** Phải gần đích thêm ít nhất chừng này (px) so với mốc tiến cuối mới tính là "còn tiến" (nhích vài px do va chạm không tính). */
export const APPROACH_MIN_GAIN_PX = 60;

/** Kết quả vòng áp sát; đi kèm thông báo lỗi để một lượt đỏ trên CI tự giải thích được (bot chậm hay bot kẹt). */
export interface ApproachResult {
  arrived: boolean;
  loops: number;
  startDist: number;
  endDist: number;
  elapsedMs: number;
}

/** Số liệu lúc hết hạn săn, để thông báo lỗi tự giải thích một lượt đỏ trên CI (bot chậm / hết quái / đồ rơi kẹt / bot chết) mà không phải đoán. */
export interface HuntDiagInput {
  /** Đã săn bao lâu (ms) và hạn là bao nhiêu (ms). */
  elapsedMs: number;
  budgetMs: number;
  /** Số vật phẩm cần thu thập lúc vào bước săn và lúc hết hạn (chỉ có nghĩa khi bước là `collect`). */
  qtyStart: number;
  qtyNow: number;
  /** Đồ rơi đang thấy trên bản đồ; trong số đó: số cái bot BỎ QUA (không có đường / không tới được: `pickupAttempts` = 99) và số cái đã thử nhặt (1-98 lần) mà VẪN nằm đất. Chỉ đếm đồ còn nằm đất (đồ đã nhặt được / đã biến mất không tính: nhầm 'đã thử nhặt 15' là kẹt). */
  lootVisible: number;
  lootSkipped: number;
  lootTried: number;
  /** Quái đích còn sống thấy được lúc hết hạn. */
  targetsAlive: number;
  /** Số đòn đánh thường bot thực sự gửi trong bước săn (#2630). 0 = bot chưa bao giờ chém → kẹt tiếp cận, KHÔNG phải chậm. */
  attacksSent: number;
  /** Tổng khung 50 ms bot đứng trong tầm đánh (<=55 px) của quái đích (#2630). 0 = bot chưa từng tiếp cận được con nào (kẹt đường). */
  attackRangeFrames: number;
  /** Số quái đích bot đã hạ, ước qua các id từng chém rồi biến mất khỏi trạng thái (#2630). Có thể nhích cao nếu quái chạy khỏi vùng nhìn mà chưa chết. */
  killsEst: number;
  /** Vị trí bot lúc hết hạn (px), để biết bot có kẹt ở đâu (#2630). */
  botX: number | null;
  botY: number | null;
  /** Đường đi cả bước săn (`huntTrailSummary`, #2778): phân biệt dao động / đứng im / đi xa mà ít quái. */
  trail?: string;
  hp: number | null;
  maxHp: number | null;
}

/** Đếm đồ rơi theo số lần nhặt, CHỈ tính đồ còn nằm đất (`onGround`): `skipped` = bot đã bỏ qua (99), `tried` = đã thử nhặt (1-98 lần) mà vẫn còn đó (dấu hiệu kẹt khâu nhặt). */
export function lootAttemptStats(
  attempts: ReadonlyMap<string, number>,
  onGround: (id: string) => boolean,
): { skipped: number; tried: number } {
  let skipped = 0;
  let tried = 0;
  for (const [id, n] of attempts) {
    if (!onGround(id)) continue;
    if (n >= 99) skipped++;
    else if (n > 0) tried++;
  }
  return { skipped, tried };
}

export function huntDiag(i: HuntDiagInput): string {
  const hp =
    i.hp === null || i.maxHp === null
      ? "không thấy bot"
      : `${Math.round(i.hp)}/${Math.round(i.maxHp)}`;
  const pos =
    i.botX === null || i.botY === null
      ? "không thấy bot"
      : `bot (${Math.round(i.botX)}, ${Math.round(i.botY)})`;
  return (
    `[chẩn đoán săn: ${i.elapsedMs} ms / hạn ${i.budgetMs} ms; vật phẩm ${i.qtyStart} -> ${i.qtyNow}; ` +
    `đồ rơi thấy ${i.lootVisible} (bỏ qua ${i.lootSkipped}, thử nhặt rồi mà còn nằm đất ${i.lootTried}); ` +
    `đòn đánh ${i.attacksSent} (tầm ${i.attackRangeFrames} lượt); quái đích còn sống ${i.targetsAlive}; đã hạ ~${i.killsEst}; ${pos}; khí huyết bot ${hp}${i.trail ? `; đường săn: ${i.trail}` : ""}]`
  );
}

/**
 * Lặp `step` (một lượt `moveTo`, `true` khi bot đã vào tầm) tới khi tới nơi, với hạn THEO TIẾN ĐỘ thay vì ngân sách cố định 90 s (flake #2031: dưới tải bot
 * chậm hơn hẳn nhưng vẫn đang đi, hết 90 s là bỏ -> "Không tới được portal"; H đo 1/20 đỏ khi hai bản chạy song song, 0/20 khi chạy riêng, và CI main 21/12). Mỗi lần
 * cách đích gần hơn `APPROACH_MIN_GAIN_PX` so với mốc tiến cuối thì hạn được tính lại từ lúc đó; không tiến thêm được trong `stallMs` thì bỏ (bot kẹt thật vẫn đỏ
 * đúng hạn cũ); trần `capMs` cho cả vòng. `now` chèn được để test bằng đồng hồ giả. Luôn chạy ít nhất một lượt.
 */
export async function approachByProgress(opts: {
  step: () => Promise<boolean>;
  dist: () => number;
  checkAbort: () => void;
  now?: () => number;
  stallMs?: number;
  capMs?: number;
  minGainPx?: number;
}): Promise<ApproachResult> {
  const now = opts.now ?? Date.now;
  const stallMs = opts.stallMs ?? APPROACH_STALL_MS;
  const capMs = opts.capMs ?? APPROACH_CAP_MS;
  const minGain = opts.minGainPx ?? APPROACH_MIN_GAIN_PX;
  const t0 = now();
  const startDist = opts.dist();
  let bestDist = startDist;
  let bestAt = t0;
  let loops = 0;
  for (;;) {
    opts.checkAbort();
    loops++;
    const arrived = await opts.step();
    const t = now();
    const d = opts.dist();
    if (arrived || t - bestAt >= stallMs || t - t0 >= capMs) {
      // `arrived` thắng hạn: vừa tới đúng lúc hết hạn vẫn là tới.
      return { arrived, loops, startDist, endDist: d, elapsedMs: t - t0 };
    }
    // Chưa đọc được vị trí (`Infinity`) thì KHÔNG tính là tiến: `Infinity <= Infinity - 60` đúng và sẽ gia hạn mãi tới trần.
    if (Number.isFinite(d) && d <= bestDist - minGain) {
      bestDist = d;
      bestAt = t;
    }
  }
}

/** Một mẫu lúc áp sát cổng (lấy mỗi khung của `moveTo`). */
export interface ApproachSample {
  x: number;
  y: number;
  /** `seq` input cuối máy chủ đã áp cho bot: đứng yên qua nhiều khung = input không tới / không được áp. */
  lastSeq: number;
  hp: number;
  foes: number;
  nearest: { kind: string; dist: number } | null;
}

/** Bán kính (px) đếm quái quanh bot trong chẩn đoán áp sát: tầm aggro lớn nhất hay gặp + 1 ô (vùng bị phạt của `buildDangerPenaltyMap`). */
export const APPROACH_FOE_RADIUS = 232;

/**
 * Tóm tắt MỘT lượt `moveTo` áp sát (#2778) để một lượt đỏ trên CI tự phân biệt: đứng im (đi ~0 px), dao động tại chỗ (đi nhiều px mà khung nhỏ),
 * đi vòng (khung lớn) hay input không được áp (`seq` không đổi). THUẦN.
 */
export function approachLoopSummary(samples: readonly ApproachSample[]): string {
  if (samples.length === 0) return "không có mẫu";
  const a = samples[0]!;
  const b = samples[samples.length - 1]!;
  let walked = 0;
  let minX = a.x,
    maxX = a.x,
    minY = a.y,
    maxY = a.y;
  for (let i = 1; i < samples.length; i++) {
    const s = samples[i]!;
    walked += Math.hypot(s.x - samples[i - 1]!.x, s.y - samples[i - 1]!.y);
    minX = Math.min(minX, s.x);
    maxX = Math.max(maxX, s.x);
    minY = Math.min(minY, s.y);
    maxY = Math.max(maxY, s.y);
  }
  const r = Math.round;
  const near = b.nearest ? `, gần nhất ${b.nearest.kind} ${r(b.nearest.dist)} px` : "";
  return (
    `(${r(a.x)},${r(a.y)})->(${r(b.x)},${r(b.y)}) đi ${r(walked)} px trong khung ${r(maxX - minX)}x${r(maxY - minY)}, ` +
    `${samples.length} mẫu, seq ${a.lastSeq}->${b.lastSeq}, khí huyết ${r(b.hp)}, quái gần ${b.foes}${near}`
  );
}

/** Chia đường đi bước săn làm ba đoạn thời gian bằng nhau, mỗi đoạn một `approachLoopSummary`. THUẦN. */
export function huntTrailSummary(samples: readonly ApproachSample[]): string {
  if (samples.length === 0) return approachLoopSummary(samples);
  const size = Math.ceil(samples.length / 3);
  const parts: string[] = [];
  for (let i = 0; i < samples.length; i += size)
    parts.push(`đoạn ${parts.length + 1}: ${approachLoopSummary(samples.slice(i, i + size))}`);
  return parts.join("; ");
}

/** Nhịp lấy mẫu đường săn (ms): đủ thấy đi qua đi lại mà không phình bộ nhớ. */
const HUNT_TRAIL_EVERY_MS = 500;

function approachSample(room: Room): ApproachSample | null {
  const me = room.state.players?.get(room.sessionId);
  if (!me) return null;
  let foes = 0;
  let nearest: ApproachSample["nearest"] = null;
  room.state.monsters?.forEach((m: any) => {
    if (!m || m.hp <= 0) return;
    const dist = Math.hypot(m.x - me.x, m.y - me.y);
    if (dist > APPROACH_FOE_RADIUS) return;
    foes++;
    if (!nearest || dist < nearest.dist) nearest = { kind: String(m.kind), dist };
  });
  return { x: me.x, y: me.y, lastSeq: me.lastSeq, hp: me.hp, foes, nearest };
}

/** Số lượt `moveTo` cuối giữ lại trong chẩn đoán (lượt đầu luôn giữ thêm: nó cho biết bot kẹt từ đâu). */
const APPROACH_TRACE_KEEP = 3;

/**
 * Áp sát cổng: lặp `moveTo` theo `approachByProgress` và ghi tóm tắt từng lượt vào `trace`. `stallMs` / `moveWaitMs` chỉ để test chạy nhanh.
 * Lượt nào không gần cổng thêm được `APPROACH_MIN_GAIN_PX` thì từ lượt sau THÔI né quái (#2778): phạt né quái tính lại mỗi khung theo quái đang đi, nên hai đường vòng gần ngang giá
 * đổi chỗ cho nhau và bot đi qua đi lại (đo trên CI và tái hiện cục bộ: ~6 km trong khung ~900x350 px, khoảng cách tới cổng gần như không đổi). Đường ngắn nhất theo địa hình không
 * phụ thuộc quái nên không dao động; bot vẫn tự vệ và uống đan trong `moveTo`.
 */
export async function approachPortal(
  room: Room,
  portal: { x: number; y: number },
  mapId: string,
  checkAbort: () => void,
  opts: { targetDist?: number; stallMs?: number; moveWaitMs?: number } = {},
): Promise<ApproachResult & { trace: string }> {
  const loops: string[] = [];
  const dist = () => {
    const me = room.state.players?.get(room.sessionId);
    return me ? Math.hypot(me.x - portal.x, me.y - portal.y) : Infinity;
  };
  let avoidMonsters = true;
  const result = await approachByProgress({
    step: async () => {
      const before = dist();
      const samples: ApproachSample[] = [];
      const take = () => {
        const s = approachSample(room);
        if (s) samples.push(s);
      };
      const arrived = await moveTo(
        room,
        portal.x,
        portal.y,
        // moveTo dừng ở dist<=48 < portal.r+PORTAL_SLACK (64+24: server chấp nhận dist<=88) nên đạt là đảm bảo server nhận.
        opts.targetDist ?? 48,
        mapId,
        opts.moveWaitMs,
        undefined,
        () => {
          checkAbort();
          take();
        },
        avoidMonsters,
      );
      take();
      loops.push(
        `lượt ${loops.length + 1}${avoidMonsters ? "" : " (đi thẳng)"}: ${approachLoopSummary(samples)}`,
      );
      // chưa đọc được vị trí (`Infinity`) thì chưa kết luận được gì
      if (Number.isFinite(before) && !(dist() <= before - APPROACH_MIN_GAIN_PX))
        avoidMonsters = false;
      return arrived;
    },
    dist,
    checkAbort,
    stallMs: opts.stallMs,
  });
  const kept =
    loops.length <= APPROACH_TRACE_KEEP + 1
      ? loops
      : [loops[0]!, "...", ...loops.slice(-APPROACH_TRACE_KEEP)];
  return { ...result, trace: kept.join("; ") };
}

/**
 * Một lượt tuần tra săn (#2778): như `moveTo` né quái, nhưng lượt nào HẾT GIỜ mà không gần điểm tuần tra thêm `APPROACH_MIN_GAIN_PX` thì từ lượt sau đi đường địa
 * hình ngắn nhất (`nav.avoid = false`). Cùng gốc với `approachPortal`: phạt né quái tính lại mỗi khung, hai đường vòng gần ngang giá đổi chỗ cho nhau (CI: 8 km mỗi
 * 50 s trong dải 1850x611 px, hết 150 s mới hạ được 1/6 Hắc Hổ). Lượt tới nơi hoặc bị ngắt (`abortIf`) không tính là kẹt.
 */
export async function patrolLeg(
  room: Room,
  pt: { x: number; y: number },
  mapId: string,
  nav: { avoid: boolean },
  opts: {
    waitMs?: number;
    abortIf?: () => boolean;
    onTick?: () => void;
    ignoreMonsterKind?: string;
  } = {},
): Promise<void> {
  const dist = () => {
    const me = room.state.players?.get(room.sessionId);
    return me ? Math.hypot(me.x - pt.x, me.y - pt.y) : Infinity;
  };
  const before = dist();
  const done = await moveTo(
    room,
    pt.x,
    pt.y,
    48,
    mapId,
    opts.waitMs ?? 6000,
    opts.abortIf,
    opts.onTick,
    nav.avoid,
    opts.ignoreMonsterKind,
  );
  // chưa đọc được vị trí (`Infinity`) thì chưa kết luận được gì
  if (!done && Number.isFinite(before) && !(dist() <= before - APPROACH_MIN_GAIN_PX))
    nav.avoid = false;
}

/** Thông báo lỗi khi không tới được cổng. THUẦN. */
export function approachFailMessage(
  portalId: string,
  a: ApproachResult & { trace: string },
  toast: string,
): string {
  return (
    `Không tới được portal '${portalId}' (hạn theo tiến độ: ${a.loops} lượt moveTo, cách cổng ${Math.round(a.startDist)} -> ${Math.round(a.endDist)} px sau ${a.elapsedMs} ms; không tiến thêm ${APPROACH_STALL_MS} ms hoặc quá trần ${APPROACH_CAP_MS} ms). ` +
    `[đường đi: ${a.trace}] Toast: ${toast}`
  );
}

/**
 * Rút sớm theo TỐC ĐỘ mất máu: nhận sát thương >= `FLEE_LOSS_ENTER` khí huyết tối đa trong `FLEE_LOSS_WINDOW_MS` (đòn dồn: 6/6 lượt bot gục
 * ở bước Cương Thi rơi từ > 80 % xuống gần 0 trong < 10 s, quá nhanh cho mốc 50 %). Đo bằng tin `dmg` của máy chủ chứ KHÔNG bằng chênh lệch
 * khí huyết: đan hồi huyết hồi 40 % chỉ trong vài chục ms nên chênh lệch che mất sát thương đã nhận (ca máy chủ thật đỏ vì đúng lý do này).
 */
export const FLEE_LOSS_WINDOW_MS = 3000;
export const FLEE_LOSS_ENTER = 0.25;

/** Một đòn bot đã nhận (từ tin `dmg` có `target` là bot). */
export interface HitEvent {
  at: number;
  amount: number;
}

/** Thêm đòn vào sổ và bỏ đòn cũ hơn `windowMs` (sửa tại chỗ). Số âm / không hữu hạn bị bỏ. THUẦN theo tham số. */
export function pushHit(
  buf: HitEvent[],
  at: number,
  amount: number,
  windowMs = FLEE_LOSS_WINDOW_MS,
) {
  if (Number.isFinite(amount) && amount > 0) buf.push({ at, amount });
  while (buf.length > 0 && at - buf[0]!.at > windowMs) buf.shift();
}

/** Tổng sát thương nhận trong `windowMs` gần nhất / khí huyết tối đa (0 nếu không có tối đa hợp lệ). THUẦN. */
export function recentDamageRatio(
  hits: readonly HitEvent[],
  now: number,
  maxHp: number,
  windowMs = FLEE_LOSS_WINDOW_MS,
): number {
  if (!(maxHp > 0)) return 0;
  let sum = 0;
  for (const h of hits) if (now - h.at <= windowMs) sum += h.amount;
  return sum / maxHp;
}

/** Trạng thái của vòng rút lui (#2032 việc 1): chạy khỏi bầy (`flee`), đứng uống đan hồi máu (`recover`), hay trở lại săn (`hunt`). */
export type FleeState = "flee" | "recover" | "hunt";

/**
 * Quyết định rút lui / hồi phục / săn (#2032 việc 1): thay `decideFlee` boolean để bot KHÔNG quay lại săn khi quái đã xa mà máu vẫn thấp (nit 4 của B ở #1992).
 * - `flee`: quái còn gần (`<= FLEE_CLEAR_RADIUS`) mà máu chưa về (`< FLEE_HP_EXIT`) hoặc cửa sổ sát thương còn nóng: tiếp tục chạy khỏi bầy.
 * - `recover`: quái đã xa (`> FLEE_CLEAR_RADIUS`) mà máu vẫn dưới `FLEE_HP_EXIT`: đứng yên uống đan, KHÔNG săn — đây là chỗ `decideFlee` cũ sai (thoát rút về săn với máu thấp).
 * - `hunt`: máu đã về (`>= FLEE_HP_EXIT`) và không còn mối đe doạ gần: trở lại đánh.
 * Có độ trễ qua `prevState`: mốc VÀO dùng `FLEE_HP_ENTER` (0,5) / bầy (0,7), mốc RA dùng `FLEE_HP_EXIT` (0,8) nên không nhấp nháy ở một mốc máu.
 * `nearestDist` = quái gần nhất (Infinity nếu không có), `swarmCount` = số quái trong `FLEE_SWARM_RADIUS`, `lossRatio` = `recentDamageRatio` (mặc định 0). THUẦN.
 */
export function decideFleeState(
  prevState: FleeState,
  hpRatio: number,
  nearestDist: number,
  swarmCount: number,
  lossRatio = 0,
): FleeState {
  const threatNear = nearestDist <= FLEE_TRIGGER_RADIUS;
  const monsterNear = nearestDist <= FLEE_CLEAR_RADIUS;
  const hpNotRecovered = hpRatio < FLEE_HP_EXIT || lossRatio >= FLEE_LOSS_ENTER;
  if (prevState === "hunt") {
    // Chưa rút: vào rút theo mốc VÀO (máu thấp + quái gần, hoặc đòn dồn nhanh, hoặc bị vây nhiều khi máu dưới mốc bầy).
    if (hpRatio < FLEE_HP_ENTER && threatNear) return "flee";
    if (lossRatio >= FLEE_LOSS_ENTER && threatNear) return "flee";
    return swarmCount >= FLEE_SWARM && hpRatio < FLEE_HP_SWARM ? "flee" : "hunt";
  }
  // Đang rút HOẶC đang hồi phục: dùng mốc RA (FLEE_HP_EXIT) để khỏi nhấp nháy ở một mốc máu (B đo: 107 / 117 lần "rút" nhấp nháy cũ).
  if (monsterNear && hpNotRecovered) return "flee"; // quái vẫn gần + máu chưa về: tiếp tục chạy
  // Quái đã xa: máu vẫn thấp thì đứng hồi phục (uống đan), đã về thì trở lại săn.
  return hpRatio < FLEE_HP_EXIT ? "recover" : "hunt";
}

/**
 * Góc (rad) để chạy khỏi bầy: ngược hướng tổng các vector từ quái tới bot, quái càng gần càng nặng (vector đơn vị chia khoảng cách: độ lớn 1 / khoảng cách); nếu
 * phía đó có vật cản (`blocked` ở `FLEE_PROBE_PX` trước mặt) thì xoay dần 45 độ mỗi bên tới khi thông. Không có quái thì `null`.
 * Người chơi chạy 150 + 8 x cảnh giới (tối đa 198) px/giây so với quái 150-175: chạy thẳng thoát dần được. THUẦN theo `blocked`.
 */
export function fleeAngle(
  x: number,
  y: number,
  foes: readonly { x: number; y: number }[],
  blocked: (px: number, py: number) => boolean,
): number | null {
  let vx = 0;
  let vy = 0;
  for (const f of foes) {
    const dx = x - f.x;
    const dy = y - f.y;
    const d2 = Math.max(1, dx * dx + dy * dy);
    vx += dx / d2;
    vy += dy / d2;
  }
  if (foes.length === 0) return null;
  const base = vx === 0 && vy === 0 ? 0 : Math.atan2(vy, vx);
  for (const k of [0, 1, -1, 2, -2, 3, -3]) {
    const a = base + (k * Math.PI) / 4;
    if (!blocked(x + Math.cos(a) * FLEE_PROBE_PX, y + Math.sin(a) * FLEE_PROBE_PX)) return a;
  }
  return base;
}

/** Trang bị đầy đủ nhất 6 ô cho bot theo cảnh giới yêu cầu để đủ sức làm các nhiệm vụ nguy hiểm */
export function buildFullBestGear(realm: number, tier: number): Equipment {
  const eq = emptyEquipment();
  const step = stepOf(realm, tier);
  for (const slot of EQUIP_SLOTS) {
    let best = -1;
    for (const it of ITEMS) {
      const e = it.equip;
      if (!e || e.slot !== slot) continue;
      const need = stepOf(e.reqRealm, e.reqTier);
      if (need <= step && need > best) {
        best = need;
        eq[slot] = it.id;
      }
    }
  }
  return eq;
}

export interface PlannedStep {
  kind: "kill" | "collect" | "talk" | "reachRealm" | "sit";
  target: string;
  count: number;
  mapId?: string;
  feasible: boolean;
  needsGive: boolean;
  reason?: string;
}

export interface PlannedQuest {
  id: string;
  title: string;
  giver: string;
  giverMapId: string;
  minRealm?: { realm: number; tier: number };
  feasible: boolean;
  issues: string[];
  steps: PlannedStep[];
  rewards: { exp: number; items: { itemId: string; qty: number }[] };
}

export interface DropSource {
  monster: string;
  chance: number;
  min: number;
  max: number;
  rate: number;
}

export interface DropEstimate {
  hasWildSource: boolean;
  bestMonster?: string;
  bestRate: number;
  expectedKills: number;
  isRareOrBoss: boolean;
  reason?: string;
}

/** Tìm bản đồ đầu tiên mà loài quái này sinh ra */
export function findMapForMonster(monsterId: string): string | null {
  for (const mapId of QUEST_MAP_IDS) {
    const map = getMap(mapId);
    if (map && map.monsterCapOf(monsterId) > 0) return mapId;
  }
  return null;
}

/** Tìm danh sách quái rơi vật phẩm này kèm tỉ lệ */
export function findDropsFor(itemId: string): DropSource[] {
  const res: DropSource[] = [];
  for (const [mon, drops] of Object.entries(DROP_TABLES)) {
    const d = drops?.find((x) => x.itemId === itemId);
    if (d) {
      const min = d.min ?? 1;
      const max = d.max ?? 1;
      const avgQty = (min + max) / 2;
      res.push({
        monster: mon,
        chance: d.chance,
        min,
        max,
        rate: d.chance * avgQty,
      });
    }
  }
  res.sort((a, b) => b.rate - a.rate);
  return res;
}

/** Ước lượng số quái cần hạ để gom đủ vật phẩm rơi (Issue #757) */
export function estimateDropsRequired(itemId: string, count: number): DropEstimate {
  const drops = findDropsFor(itemId);
  if (drops.length === 0) {
    return {
      hasWildSource: false,
      bestRate: 0,
      expectedKills: Infinity,
      isRareOrBoss: true,
      reason: "Không có quái nào rơi đồ này (cần /give hoặc mua cửa hàng)",
    };
  }

  let bestWildMonster: string | undefined;
  let bestWildRate = 0;
  let fallbackMonster: string | undefined;
  let fallbackRate = 0;

  for (const d of drops) {
    const mon = MONSTER_BY_ID[d.monster];
    if (!mon) continue;
    const mapId = findMapForMonster(d.monster);
    const isWild = mapId !== null;
    const isBoss =
      mon.boss === true ||
      d.monster === "yeu_vuong" ||
      d.monster === "hac_giao" ||
      d.monster === "thien_han_vuong";

    if (isWild && !isBoss) {
      if (d.rate > bestWildRate) {
        bestWildRate = d.rate;
        bestWildMonster = d.monster;
      }
    } else {
      if (d.rate > fallbackRate) {
        fallbackRate = d.rate;
        fallbackMonster = d.monster;
      }
    }
  }

  const hasWild = bestWildMonster !== undefined;
  const bestMonster = bestWildMonster ?? fallbackMonster;
  const bestRate = bestWildMonster ? bestWildRate : fallbackRate;

  if (!hasWild || !bestMonster) {
    return {
      hasWildSource: false,
      bestMonster,
      bestRate,
      expectedKills: bestRate > 0 ? Math.ceil(count / bestRate) : Infinity,
      isRareOrBoss: true,
      reason: "Vật phẩm chỉ rơi từ trùm hoặc quái hiếm (cần cấp /give)",
    };
  }

  const expectedKills = Math.ceil(count / bestRate);
  const isTooManyKills = expectedKills > 60; // Ngưỡng trần khả năng rơi hợp lý
  return {
    hasWildSource: true,
    bestMonster,
    bestRate,
    expectedKills,
    isRareOrBoss: isTooManyKills || bestRate < 0.1,
    reason: isTooManyKills
      ? `Vượt quá khả năng rơi hợp lý (ước tính cần hạ ${expectedKills} quái > 60)`
      : undefined,
  };
}

/** Kiểm tra bản đồ đích có tiếp cận được từ bản đồ nhiệm vụ theo cảnh giới yêu cầu */
export function isMapReachableForQuest(
  fromMapId: string,
  targetMapId: string,
  minRealm?: { realm: number; tier: number },
): boolean {
  if (fromMapId === targetMapId) return true;
  // nhánh phụ: tính theo bản đồ cha của nó (vào được nhánh khi vào được cha, rồi thêm đòi hỏi cảnh giới của chính nhánh)
  const fromIdx = MAP_ORDER.indexOf((BRANCH_PARENT[fromMapId] ?? fromMapId) as any);
  const targetIdx = MAP_ORDER.indexOf((BRANCH_PARENT[targetMapId] ?? targetMapId) as any);
  if (fromIdx < 0 || targetIdx < 0) return false;

  const mapReqRealm: Record<string, number> = {
    [DEFAULT_MAP_ID]: 0,
    [HAC_PHONG_ID]: 1,
    [AM_SUONG_ID]: 2,
    [HAN_VAN_ID]: 3,
    [LANG_HOANG_ID]: 4,
    [UY_VAN_ID]: 5,
    [TRIEU_KHU_ID]: 6,
    [U_HON_DIEN_ID]: 7,
    [KIEM_TRACH_ID]: 8,
    [THIEN_MON_HA_ID]: 9,
    [HO_LAM_HAI_ID]: 2, // nhánh phụ Trúc Cơ - Kim Đan (cha Hắc Phong Cốc, đòi 1)
    [LIET_HO_HOANG_ID]: 5, // nhánh phụ Hóa Thần (cha Lang Hoang)
    [MA_XA_HOANG_ID]: 3, // nhánh phụ Kim Đan (cha Âm Sương Trạch, đòi 2; việc phụ sứ giả Kim Cương đòi 3)
  };
  const r = minRealm?.realm ?? 0;
  const targetReq = mapReqRealm[targetMapId] ?? 0;
  // Cho phép nhiệm vụ chuẩn bị đột phá bước vào bản đồ kế tiếp (chênh tối đa 1 cấp)
  return r >= targetReq - 1;
}

/** Lập kế hoạch và kiểm tra tính khả thi tĩnh của một nhiệm vụ */
export function planQuestSteps(q: QuestDef): PlannedQuest {
  const issues: string[] = [];
  const giverDef = NPC_BY_ID[q.giver];
  if (!giverDef) {
    issues.push(`NPC giao '${q.giver}' không tồn tại trong NPC_BY_ID.`);
  }

  const giverMapId = giverDef?.mapId ?? DEFAULT_MAP_ID;
  const plannedSteps: PlannedStep[] = [];

  for (let idx = 0; idx < q.steps.length; idx++) {
    const s = q.steps[idx];
    if (s.kind === "kill") {
      const mon = MONSTER_BY_ID[s.monster];
      if (!mon) {
        issues.push(`Bước ${idx + 1}: loài quái '${s.monster}' không tồn tại trong MONSTER_BY_ID.`);
        plannedSteps.push({
          kind: "kill",
          target: s.monster,
          count: s.count,
          feasible: false,
          needsGive: false,
          reason: "Quái không tồn tại",
        });
      } else {
        const mapId = findMapForMonster(s.monster);
        if (!mapId) {
          issues.push(
            `Bước ${idx + 1}: loài quái '${s.monster}' không sinh ra ở bất kỳ bản đồ nào.`,
          );
          plannedSteps.push({
            kind: "kill",
            target: s.monster,
            count: s.count,
            feasible: false,
            needsGive: false,
            reason: "Quái không sinh ở bản đồ nào",
          });
        } else if (!isMapReachableForQuest(giverMapId, mapId, q.minRealm)) {
          issues.push(
            `Bước ${idx + 1}: quái '${s.monster}' sinh ở bản đồ '${mapId}', không thể tiếp cận từ '${giverMapId}' theo cảnh giới yêu cầu.`,
          );
          plannedSteps.push({
            kind: "kill",
            target: s.monster,
            count: s.count,
            mapId,
            feasible: false,
            needsGive: false,
            reason: "Quái ở bản đồ ngoài tầm tiếp cận",
          });
        } else {
          plannedSteps.push({
            kind: "kill",
            target: s.monster,
            count: s.count,
            mapId,
            feasible: true,
            needsGive: mon.boss === true,
            reason: mon.boss ? "Trùm cần đội" : undefined,
          });
        }
      }
    } else if (s.kind === "collect") {
      const it = ITEM_BY_ID[s.itemId];
      if (!it) {
        issues.push(`Bước ${idx + 1}: vật phẩm '${s.itemId}' không tồn tại trong ITEM_BY_ID.`);
        plannedSteps.push({
          kind: "collect",
          target: s.itemId,
          count: s.count,
          feasible: false,
          needsGive: true,
          reason: "Vật phẩm không tồn tại",
        });
      } else {
        const est = estimateDropsRequired(s.itemId, s.count);
        if (est.expectedKills > 60) {
          issues.push(
            `Bước ${idx + 1}: số lượng yêu cầu (${s.count} '${s.itemId}') vượt quá khả năng rơi hợp lý (ước tính cần hạ ${est.expectedKills} quái > 60).`,
          );
          plannedSteps.push({
            kind: "collect",
            target: s.itemId,
            count: s.count,
            feasible: false,
            needsGive: false,
            reason: est.reason,
          });
        } else if (!est.hasWildSource) {
          plannedSteps.push({
            kind: "collect",
            target: s.itemId,
            count: s.count,
            feasible: true,
            needsGive: true,
            reason: est.reason,
          });
        } else {
          plannedSteps.push({
            kind: "collect",
            target: s.itemId,
            count: s.count,
            feasible: true,
            needsGive: false,
          });
        }
      }
    } else if (s.kind === "talk") {
      const npc = NPC_BY_ID[s.npcId];
      if (!npc) {
        issues.push(`Bước ${idx + 1}: NPC '${s.npcId}' không tồn tại trong NPC_BY_ID.`);
        plannedSteps.push({
          kind: "talk",
          target: s.npcId,
          count: 1,
          feasible: false,
          needsGive: false,
          reason: "NPC không tồn tại",
        });
      } else {
        plannedSteps.push({
          kind: "talk",
          target: s.npcId,
          count: 1,
          mapId: npc.mapId ?? DEFAULT_MAP_ID,
          feasible: true,
          needsGive: false,
        });
      }
    } else if (s.kind === "reachRealm") {
      const validRealm = s.realm >= 0 && s.realm < REALMS.length && s.tier >= 0 && s.tier <= 8;
      if (!validRealm) {
        issues.push(`Bước ${idx + 1}: cảnh giới yêu cầu (${s.realm}, ${s.tier}) không hợp lệ.`);
      }
      plannedSteps.push({
        kind: "reachRealm",
        target: `${s.realm}.${s.tier}`,
        count: 1,
        feasible: validRealm,
        needsGive: false,
      });
    } else if (s.kind === "sit") {
      // Đả tọa đếm giây thật (máy chủ tích dt khi meditating): bước khả thi, chỉ cần ngồi yên, không cần give đồ
      const validSeconds = Number.isInteger(s.seconds) && s.seconds > 0;
      if (!validSeconds) {
        issues.push(
          `Bước ${idx + 1}: số giây đả tọa (${s.seconds}) không hợp lệ (cần số nguyên > 0).`,
        );
      }
      plannedSteps.push({
        kind: "sit",
        target: String(s.seconds),
        count: Math.ceil(s.seconds),
        feasible: validSeconds,
        needsGive: false,
      });
    }
  }

  // Kiểm tra phần thưởng
  if (typeof q.rewards.exp === "number" && (q.rewards.exp < 0 || isNaN(q.rewards.exp))) {
    issues.push(`Phần thưởng exp không hợp lệ: ${q.rewards.exp}`);
  }
  for (const it of q.rewards.items ?? []) {
    if (!ITEM_BY_ID[it.itemId]) {
      issues.push(`Vật phẩm thưởng '${it.itemId}' không tồn tại trong ITEM_BY_ID.`);
    }
    if (it.qty <= 0) {
      issues.push(`Số lượng thưởng của '${it.itemId}' phải > 0 (nhận được: ${it.qty}).`);
    }
  }

  return {
    id: q.id,
    title: q.title,
    giver: q.giver,
    giverMapId,
    minRealm: q.minRealm,
    feasible: issues.length === 0,
    issues,
    steps: plannedSteps,
    rewards: {
      exp: q.rewards.exp ?? 0,
      items: q.rewards.items ? [...q.rewards.items] : [],
    },
  };
}

/**
 * Bản đồ của NPC giao một nhiệm vụ (Issue #2041): `NPC_BY_ID[q.giver]?.mapId`, quy về `DEFAULT_MAP_ID` khi NPC KHÔNG khai `mapId`
 * (NPC ở bản đồ mặc định — 17/84 nhiệm vụ ở Lạc Hà). DÙNG CHUNG cho nhánh `--map` và `listSideQuestsForMap` để hai nhánh KHÔNG lệch:
 * trước đây `listSideQuestsForMap` thiếu `?? DEFAULT_MAP_ID` nên bỏ sót TOÀN BỘ việc phụ của bản đồ mặc định (chạy `--phu=lac_ha` ra 0).
 */
export function questGiverMapId(q: QuestDef): string {
  return NPC_BY_ID[q.giver]?.mapId ?? DEFAULT_MAP_ID;
}

/**
 * Liệt kê VIỆC PHỤ của một bản đồ (Issue #2041): mọi `QuestDef` có NPC giao (`giver`) ở bản đồ `mapId` mà KHÔNG thuộc chuỗi chính
 * (không tới được từ `MAIN_QUEST_START` theo `next`). Dùng cho cờ `--phu <mapId>`: bot chơi thử mọi việc phụ của một bản đồ ngay khi
 * nội dung mới (E / D) đẩy PR, rồi báo việc nào XONG / KẸT.
 *
 * Xếp thứ tự: (1) cảnh giới rồi bậc tăng dần (`minRealm`), việc dễ trước; (2) tôn trọng `QUEST_PREV` — nhiệm vụ trước phải đứng trước
 * nhiệm vụ phụ thuộc (sắp xếp topo Kahn, mỗi bước chọn trong số các nút đủ điều kiện nút có khoá nhỏ nhất nên vẫn ưu tiên việc dễ);
 * (3) `id` để xác định. `src` cho phép tiêm dữ liệu giả vào để test thuần.
 */
export function listSideQuestsForMap(
  mapId: string,
  src: {
    quests?: readonly QuestDef[];
    start?: string;
    questById?: Record<string, QuestDef>;
    giverMapId?: (q: QuestDef) => string | undefined;
    prevOf?: (id: string) => string | undefined;
  } = {},
): QuestDef[] {
  const quests = src.quests ?? QUESTS;
  const start = src.start ?? MAIN_QUEST_START;
  const questById = src.questById ?? QUEST_BY_ID;
  const giverMapId = src.giverMapId ?? questGiverMapId;
  const prevOf = src.prevOf ?? ((id) => QUEST_PREV[id]);

  // 1. Tập id của chuỗi chính: đi từ `start` theo `next` (giống logic `--chain`).
  const mainChain = new Set<string>();
  let cur: string | undefined = start;
  while (cur && !mainChain.has(cur)) {
    mainChain.add(cur);
    cur = questById[cur]?.next;
  }

  // 2. Việc phụ = có giver ở bản đồ, KHÔNG thuộc chuỗi chính, KHÔNG phải chính mốc đầu.
  const side = quests.filter(
    (q) => q.id !== start && !mainChain.has(q.id) && giverMapId(q) === mapId,
  );

  // 3. Xếp topo theo QUEST_PREV (chỉ tính cạnh prev->quest khi prev cũng là việc phụ trong tập), ưu tiên khoá (cảnh giới, bậc, id).
  // Khoá cảnh giới là số (realm*10+tier) để so sánh đúng kể cả cảnh giới ≥ 10 trong tương lai.
  const realmKey = (q: QuestDef): number => (q.minRealm?.realm ?? 0) * 10 + (q.minRealm?.tier ?? 0);
  const byKeyThenId = (a: QuestDef, b: QuestDef): number =>
    realmKey(a) - realmKey(b) || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0);
  const sideIds = new Set(side.map((q) => q.id));
  const indeg = new Map<string, number>(side.map((q) => [q.id, 0]));
  const adj = new Map<string, string[]>();
  for (const q of side) {
    const prev = prevOf(q.id);
    if (prev && sideIds.has(prev)) {
      indeg.set(q.id, (indeg.get(q.id) ?? 0) + 1);
      const list = adj.get(prev) ?? [];
      list.push(q.id);
      adj.set(prev, list);
    }
  }
  const result: QuestDef[] = [];
  const placed = new Set<string>();
  while (result.length < side.length) {
    // Nút đủ điều kiện (indeg = 0, chưa đặt), chọn khoá nhỏ nhất.
    const ready = [...side]
      .filter((q) => !placed.has(q.id) && (indeg.get(q.id) ?? 0) === 0)
      .sort(byKeyThenId);
    if (ready.length === 0) {
      // Chu trình (không nên xảy ra với dữ liệu thật): ghép phần còn lại theo khoá, không ném.
      for (const q of [...side].filter((q) => !placed.has(q.id)).sort(byKeyThenId)) {
        result.push(q);
      }
      break;
    }
    const chosen = ready[0]!;
    result.push(chosen);
    placed.add(chosen.id);
    for (const cid of adj.get(chosen.id) ?? []) indeg.set(cid, (indeg.get(cid) ?? 1) - 1);
  }
  return result;
}

export interface QuestWalkOptions {
  questId?: string;
  mapId?: string;
  chain?: boolean;
  /** Đi mọi VIỆC PHỤ (không thuộc chuỗi chính) của một bản đồ: `<mapId>` hoặc `all` (mọi bản đồ). Mục 83. */
  phu?: string;
  giveAll?: boolean;
  timeoutSec?: number;
  silent?: boolean;
  dataDir?: string;
  repeat?: number;
  /** Mốc (ms) không thấy quái đích để mở rộng tuần tra mức 1, 2 (mặc định `PATROL_WIDEN_AFTER_MS`); test hạ xuống để khỏi chờ cả phút. */
  patrolWidenAfterMs?: readonly [number, number];
  /** Hạn săn (ms) ép từ ngoài; mặc định theo công thức `max(timeoutSec * 1000, expectedKills * 25000)`. Test hạ xuống để ép hết hạn mà khỏi chờ cả phút. */
  huntTimeoutMs?: number;
}

export interface QuestWalkResult {
  id: string;
  title: string;
  giver: string;
  mapId: string;
  minRealmText: string;
  success: boolean;
  durationSec: number;
  usedGive: boolean;
  giveReasons: string[];
  stepsDone: number;
  totalSteps: number;
  error?: string;
}

/** Tìm portal dẫn sang bản đồ kế tiếp */
export function findPortalTo(
  currentMapId: string,
  destMapId: string,
): { id: string; x: number; y: number; r: number } | null {
  if (currentMapId === destMapId) return null;
  // nhánh phụ: vào nhánh từ đúng bản đồ cha bằng cổng phụ; từ nhánh ra thì quay về cha trước; từ nơi khác thì đi tới cha (rồi mới rẽ vào nhánh)
  const parentOfDest = BRANCH_PARENT[destMapId];
  if (parentOfDest !== undefined) {
    if (currentMapId === parentOfDest) {
      const into = getMap(currentMapId)?.portals.find((p) => p.toMap === destMapId);
      return into ? { id: into.id, x: into.x, y: into.y, r: into.r } : null;
    }
    return findPortalTo(currentMapId, parentOfDest);
  }
  const parentOfCur = BRANCH_PARENT[currentMapId];
  if (parentOfCur !== undefined) {
    const back = getMap(currentMapId)?.portals.find((p) => p.toMap === parentOfCur);
    return back ? { id: back.id, x: back.x, y: back.y, r: back.r } : null;
  }
  const curIdx = MAP_ORDER.indexOf(currentMapId as any);
  const dstIdx = MAP_ORDER.indexOf(destMapId as any);
  if (curIdx < 0 || dstIdx < 0 || curIdx === dstIdx) return null;

  const nextIdx = dstIdx > curIdx ? curIdx + 1 : curIdx - 1;
  const nextMapId = MAP_ORDER[nextIdx];

  const map = getMap(currentMapId);
  if (!map) return null;

  const portal = map.portals.find((p) => p.toMap === nextMapId);
  return portal ? { id: portal.id, x: portal.x, y: portal.y, r: portal.r } : null;
}

/** Tìm các ô đi được lân cận điểm px, py để tránh kẹt khi điểm đích rơi vào mép vật cản */
function freeCellsNear(
  grid: { w: number; h: number; free: Uint8Array },
  px: number,
  py: number,
): Set<number> {
  const cx = Math.floor(px / 32);
  const cy = Math.floor(py / 32);
  const set = new Set<number>();
  for (let dy = -1; dy <= 1; dy++) {
    for (let dx = -1; dx <= 1; dx++) {
      const nx = cx + dx;
      const ny = cy + dy;
      if (nx >= 0 && nx < grid.w && ny >= 0 && ny < grid.h) {
        const idx = ny * grid.w + nx;
        if (grid.free[idx] === 1) set.add(idx);
      }
    }
  }
  return set.size > 0
    ? set
    : new Set([Math.min(grid.w * grid.h - 1, Math.max(0, cy * grid.w + cx))]);
}

/**
 * Heap nhị phân tối thiểu đơn giản cho tìm đường an toàn né quái.
 */
class SafePathHeap {
  keys: number[] = [];
  vals: number[] = [];
  get size() {
    return this.keys.length;
  }
  clear() {
    this.keys.length = 0;
    this.vals.length = 0;
  }
  push(k: number, v: number) {
    let i = this.keys.length;
    this.keys.push(k);
    this.vals.push(v);
    while (i > 0) {
      const p = (i - 1) >> 1;
      if (this.keys[p] <= k) break;
      this.keys[i] = this.keys[p];
      this.vals[i] = this.vals[p];
      i = p;
    }
    this.keys[i] = k;
    this.vals[i] = v;
  }
  pop(): number {
    const top = this.vals[0];
    const lk = this.keys.pop()!;
    const lv = this.vals.pop()!;
    const n = this.keys.length;
    if (n > 0) {
      let i = 0;
      for (;;) {
        let c = 2 * i + 1;
        if (c >= n) break;
        if (c + 1 < n && this.keys[c + 1] < this.keys[c]) c++;
        if (this.keys[c] >= lk) break;
        this.keys[i] = this.keys[c];
        this.vals[i] = this.vals[c];
        i = c;
      }
      this.keys[i] = lk;
      this.vals[i] = lv;
    }
    return top;
  }
}

const safeHeap = new SafePathHeap();
const SQRT2 = Math.SQRT2;

/**
 * Tính ma trận phạt nguy hiểm quanh các con quái trên bản đồ (Issue #818).
 * Các ô nằm trong bán kính aggro / thức tỉnh của quái sẽ bị cộng thêm chi phí phạt.
 * @param grid Lưới ô của bản đồ
 * @param monsters Danh sách quái (tọa độ x, y, bán kính aggro, máu hp, loài kind)
 * @param penaltyFactor Hệ số phạt né (mặc định = 18; nếu = 0 thì không phạt né quái - đột biến 1)
 * @param ignoreMonsterKind Bỏ qua loài quái này (dùng khi đang đi săn chính loài quái mục tiêu)
 */
export function buildDangerPenaltyMap(
  grid: Grid,
  monsters: Iterable<{ x: number; y: number; aggro?: number; hp?: number; kind?: string }>,
  penaltyFactor = 18,
  ignoreMonsterKind?: string,
): Float32Array {
  const penalty = new Float32Array(grid.w * grid.h);
  if (penaltyFactor <= 0) return penalty;

  for (const m of monsters) {
    if (m.hp !== undefined && m.hp <= 0) continue;
    if (ignoreMonsterKind && m.kind === ignoreMonsterKind) continue;
    // Bán kính vùng nguy hiểm: tầm aggro của quái cộng thêm bán kính an toàn 32px (1 ô)
    // Nếu quái không có aggro (aggro = 0, quái hiền như thỏ) thì không phạt.
    const aggro = m.aggro ?? 160;
    if (aggro <= 0) continue;
    const r = aggro + 32;
    const r2 = r * r;

    const minTx = Math.max(0, Math.floor((m.x - r) / 32));
    const maxTx = Math.min(grid.w - 1, Math.floor((m.x + r) / 32));
    const minTy = Math.max(0, Math.floor((m.y - r) / 32));
    const maxTy = Math.min(grid.h - 1, Math.floor((m.y + r) / 32));

    for (let ty = minTy; ty <= maxTy; ty++) {
      for (let tx = minTx; tx <= maxTx; tx++) {
        const idx = ty * grid.w + tx;
        if (grid.free[idx] !== 1) continue;
        const cx = (tx + 0.5) * 32;
        const cy = (ty + 0.5) * 32;
        const d2 = (cx - m.x) ** 2 + (cy - m.y) ** 2;
        if (d2 < r2) {
          const d = Math.sqrt(d2);
          const p = penaltyFactor * (1 - d / r);
          if (p > penalty[idx]) penalty[idx] = p;
        }
      }
    }
  }

  return penalty;
}

/**
 * Tìm đường đi an toàn A* né các vùng quái (có ma trận phạt nguy hiểm, Issue #818).
 * Nếu không có phạt (penaltyMap toàn 0), trả về đường ngắn nhất hình học.
 * Nếu mọi đường đều phải qua quái, chọn đường có tổng chi phí phạt nhỏ nhất.
 */
export function planSafePath(
  g: Grid,
  sx: number,
  sy: number,
  goals: ReadonlySet<number>,
  penaltyMap?: Float32Array,
): { cells: number[]; length: number; totalPenalty: number } | null {
  const { w, h, free, dist, parent, stamp } = g;
  const tx0 = Math.min(w - 1, Math.max(0, Math.floor(sx / 32)));
  const ty0 = Math.min(h - 1, Math.max(0, Math.floor(sy / 32)));
  const start = ty0 * w + tx0;
  const run = ++g.run;
  safeHeap.clear();
  dist[start] = 0;
  parent[start] = -1;
  stamp[start] = run;
  safeHeap.push(0, start);

  while (safeHeap.size > 0) {
    const key = safeHeap.keys[0];
    const cur = safeHeap.pop();
    if (key > dist[cur]) continue;
    if (goals.has(cur)) {
      const cells: number[] = [];
      let totalPenalty = 0;
      for (let c = cur; c !== -1; c = parent[c]) {
        cells.push(c);
        if (penaltyMap) totalPenalty += penaltyMap[c];
      }
      cells.reverse();
      return { cells, length: key, totalPenalty };
    }
    const cx = cur % w,
      cy = (cur / w) | 0;
    for (let dy = -1; dy <= 1; dy++) {
      for (let dx = -1; dx <= 1; dx++) {
        if (dx === 0 && dy === 0) continue;
        const nx = cx + dx,
          ny = cy + dy;
        if (nx < 0 || ny < 0 || nx >= w || ny >= h) continue;
        const ni = ny * w + nx;
        if (!free[ni]) continue;
        // không cắt góc tường
        if (dx !== 0 && dy !== 0 && (!free[cy * w + nx] || !free[ny * w + cx])) continue;
        const stepDist = dx !== 0 && dy !== 0 ? SQRT2 : 1;
        const stepPenalty = penaltyMap ? penaltyMap[ni] : 0;
        const nd = key + stepDist + stepPenalty;
        if (stamp[ni] === run && dist[ni] <= nd) continue;
        stamp[ni] = run;
        dist[ni] = nd;
        parent[ni] = cur;
        safeHeap.push(nd, ni);
      }
    }
  }
  return null;
}

/**
 * Đánh giá xem món đồ rơi tại (lootX, lootY) có an toàn để bot nhặt lúc này hay không (Issue #818).
 * @param lootX Tọa độ x của đồ rơi
 * @param lootY Tọa độ y của đồ rơi
 * @param me Thể trạng của bot (hp, maxHp, toạ độ x, y)
 * @param monsters Danh sách quái đang hoạt động
 * @param meSessionId Session ID của bot
 * @param safetyRadius Bán kính kiểm tra an toàn quanh đồ rơi (mặc định 160px)
 */
export function isLootSafeToPick(
  lootX: number,
  lootY: number,
  me: { x: number; y: number; hp: number; maxHp: number },
  monsters: Iterable<{
    x: number;
    y: number;
    hp?: number;
    target?: string | null;
    aggro?: number;
    attackRange?: number;
    kind?: string;
  }>,
  meSessionId?: string,
  safetyRadius = 150,
): { safe: boolean; reason?: string; dangerMonsterId?: string } {
  // 1. Máu bot quá thấp (< 50%): không an toàn để dừng lại nhặt đồ dã ngoại
  if (me.hp < me.maxHp * 0.5) {
    return { safe: false, reason: "low_hp" };
  }

  // 2. Kiểm tra các con quái xung quanh món đồ và xung quanh bot
  let closestDangerDist = Infinity;
  let dangerId: string | undefined = undefined;

  for (const m of monsters as any) {
    const mon = m as any;
    if (!mon || (mon.hp !== undefined && mon.hp <= 0)) continue;

    // Quái đang nhắm vào bot
    const targetingMe = meSessionId && mon.target === meSessionId;
    const distToLoot = Math.hypot(mon.x - lootX, mon.y - lootY);
    const distToMe = Math.hypot(mon.x - me.x, mon.y - me.y);

    const aggro = mon.aggro ?? 160;
    const atkRange = mon.attackRange ?? 40;
    const dangerRange = Math.max(safetyRadius, atkRange + 50);

    // Nếu quái đang đánh bot và còn gần
    if (targetingMe && distToMe < aggro + 40) {
      if (distToMe < closestDangerDist) {
        closestDangerDist = distToMe;
        dangerId = mon.id;
      }
    }

    // Nếu quái nằm quá gần món đồ (canh giữ đồ rơi)
    if (distToLoot < dangerRange) {
      if (distToLoot < closestDangerDist) {
        closestDangerDist = distToLoot;
        dangerId = mon.id;
      }
    }
  }

  if (dangerId) {
    return { safe: false, reason: "monster_guarding_loot", dangerMonsterId: dangerId };
  }

  return { safe: true };
}

/** Di chuyển bot tới toạ độ đích (px) bằng tìm đường A* (planSafePath né quái hoặc planPath) */
export async function moveTo(
  room: Room,
  targetX: number,
  targetY: number,
  targetDist = 36,
  mapId: string = DEFAULT_MAP_ID,
  maxWaitMs?: number,
  abortIf?: () => boolean,
  onTick?: () => void,
  avoidMonsters = true,
  ignoreMonsterKind?: string,
  avoidPenaltyFactor = 18,
): Promise<boolean> {
  const mapObj = getMap(mapId) ?? getMap(DEFAULT_MAP_ID)!;
  const grid = gridOf(mapObj);
  const goals = freeCellsNear(grid, targetX, targetY);

  let me = room.state.players?.get(room.sessionId);
  const initialDist = me ? Math.hypot(targetX - me.x, targetY - me.y) : 1000;
  const timeoutMs = maxWaitMs ?? Math.max(12000, Math.ceil((initialDist / 120) * 1000) + 10000);
  const start = Date.now();
  let seq = 0;
  let nextPillAt = 0;

  while (Date.now() - start < timeoutMs) {
    if (onTick) onTick();
    if (abortIf && abortIf()) return true;

    me = room.state.players?.get(room.sessionId);
    if (!me) {
      await new Promise((res) => setTimeout(res, 50));
      continue;
    }

    const now = Date.now();
    if (now >= nextPillAt && me.hp < me.maxHp * 0.8) {
      room.send("useItem", { itemId: "thuong_hoi_huyet_dan" });
      room.send("useItem", { itemId: "dai_hoi_huyet_dan" });
      room.send("useItem", { itemId: "trung_hoi_huyet_dan" });
      room.send("useItem", { itemId: "hoi_huyet_dan" });
      nextPillAt = now + 1200;
    }

    // Tự vệ cơ bản nếu bị quái chặn đường áp sát
    if (room.state.monsters) {
      for (const mon of room.state.monsters.values()) {
        if (!mon || mon.hp <= 0) continue;
        const dMon = Math.hypot(mon.x - me.x, mon.y - me.y);
        if (dMon <= 60) {
          const ang = Math.atan2(mon.y - me.y, mon.x - me.x);
          room.send("attack", { angle: ang });
          break;
        }
      }
    }
    const dist = Math.hypot(targetX - me.x, targetY - me.y);
    if (dist <= targetDist) {
      room.send("input", { seq: seq + 1, dx: 0, dy: 0 });
      return true;
    }

    let pathResult: { cells: number[]; length: number } | null = null;
    if (avoidMonsters && room.state.monsters && room.state.monsters.size > 0) {
      const penaltyMap = buildDangerPenaltyMap(
        grid,
        room.state.monsters.values(),
        avoidPenaltyFactor,
        ignoreMonsterKind,
      );
      pathResult = planSafePath(grid, me.x, me.y, goals, penaltyMap);
    }
    if (!pathResult) {
      pathResult = planPath(grid, me.x, me.y, goals);
    }

    let dx: number;
    let dy: number;
    if (pathResult && pathResult.cells.length > 1) {
      const nextCell = pathResult.cells[1];
      const nx = ((nextCell % grid.w) + 0.5) * 32;
      const ny = (Math.floor(nextCell / grid.w) + 0.5) * 32;
      const angle = Math.atan2(ny - me.y, nx - me.x);
      dx = Math.cos(angle);
      dy = Math.sin(angle);
    } else {
      const angle = Math.atan2(targetY - me.y, targetX - me.x);
      dx = Math.cos(angle);
      dy = Math.sin(angle);
    }

    room.send("input", { seq: ++seq, dx, dy });
    await new Promise((res) => setTimeout(res, 50));
  }
  return false;
}

/** Lấy danh sách toạ độ tuần tra các bãi quái sinh ra trên bản đồ, phân bổ đều 8 hướng quanh trấn */
export function getPatrolPoints(
  map: GameMap,
  monDef: MonsterKind,
  widen = 0,
): { x: number; y: number }[] {
  const grid = gridOf(map);
  const minD = monDef.minDanger;
  // `widen` > 0 (bot BÍ: lâu không thấy quái đích): quái không khai vùng sinh rải khắp mọi nơi có `dangerAt >= minDanger` (`spawnMonster`), không
  // chỉ dải `minD + 0,35` quanh trấn; mỗi mức mở thêm 0,35 độ nguy hiểm và lấy thêm điểm ở mỗi hướng. Thỏ / sói giữ dải hẹp (luật sinh riêng).
  const w =
    monDef.id === "tho" || monDef.id === "lang" || !Number.isFinite(widen)
      ? 0
      : Math.min(2, Math.max(0, Math.floor(widen)));
  const maxD =
    monDef.id === "tho" ? 0.22 : monDef.id === "lang" ? 0.6 : Math.min(1, minD + 0.35 * (1 + w));

  // Thu thập các điểm đi được theo từng góc hướng (8 hướng quanh trấn)
  const buckets: { x: number; y: number; dist: number; d: number }[][] = Array.from(
    { length: 8 },
    () => [],
  );

  const stepTiles = 4;
  for (let ty = 2; ty < grid.h - 2; ty += stepTiles) {
    for (let tx = 2; tx < grid.w - 2; tx += stepTiles) {
      const idx = ty * grid.w + tx;
      if (grid.free[idx] !== 1) continue;
      const x = (tx + 0.5) * 32;
      const y = (ty + 0.5) * 32;
      // bản đồ đã nới (mục 131): quái rải theo `monsterCap` chỉ sinh trong vùng lõi
      if (map.inSafe(x, y) || !map.inCore(x, y)) continue;

      const d = map.dangerAt(x, y);
      if (d >= minD && d <= maxD) {
        const dx = x - map.townPx.x;
        const dy = y - map.townPx.y;
        let angle = Math.atan2(dy, dx); // [-PI, PI]
        if (angle < 0) angle += 2 * Math.PI; // [0, 2*PI]
        const bucketIdx = Math.floor((angle / (2 * Math.PI)) * 8) % 8;
        const distFromTown = Math.hypot(dx, dy);
        buckets[bucketIdx].push({ x, y, dist: distFromTown, d });
      }
    }
  }

  const sampled: { x: number; y: number }[] = [];
  // Từ mỗi hướng, lấy 1 điểm ở khoảng giữa dải nguy hiểm để tuần tra bao quát (mở rộng: thêm điểm gần và xa hơn)
  const fractions = w === 0 ? [0.45] : [0.2, 0.5, 0.8];
  for (let b = 0; b < 8; b++) {
    const list = buckets[b];
    if (list.length === 0) continue;
    list.sort((p1, p2) => p1.dist - p2.dist);
    for (const f of fractions) {
      const chosen = list[Math.min(list.length - 1, Math.floor(list.length * f))];
      sampled.push(safeSpot(map, chosen.x, chosen.y));
    }
  }
  return sampled.length > 0 ? sampled : [{ x: map.townPx.x, y: map.townPx.y }];
}

/** Mốc (ms) lâu không thấy một con quái đích nào trong vùng nhìn thì mở rộng tuần tra mức 1 / mức 2 (xem `getPatrolPoints`). */
export const PATROL_WIDEN_AFTER_MS: readonly [number, number] = [45_000, 90_000];

/** Tuần tra bỏ đi đánh khi có quái đích trong bán kính này (px); cũng là ngưỡng "đã thấy quái đích" của bộ đếm bí. */
export const PATROL_ENGAGE_RADIUS = 600;

/** Mức mở rộng tuần tra theo thời gian bí (`stalledMs` = lâu rồi không thấy quái đích): 0, 1 khi >= mốc 1, 2 khi >= mốc 2. THUẦN. */
export function stallLevel(stalledMs: number, after: readonly [number, number]): 0 | 1 | 2 {
  return stalledMs >= after[1] ? 2 : stalledMs >= after[0] ? 1 : 0;
}

/** Bộ đếm dòng nối mở rộng tuần tra (như `botKitStats`): số lần nâng mức, mức cao nhất đã đạt, số điểm tuần tra trước / sau lần nâng gần nhất. */
export const botPatrolStats = { widened: 0, level: 0, before: 0, after: 0 };

/** Bộ đếm dòng nối "hướng cụm vùng chết" (như `botPatrolStats`): số lần bot chủ động bước về cụm quái >1000px CÓ đường. */
export const botClusterStats = { steered: 0 };

/** Khoảng cách tối đa chọn mục tiêu săn (cùng ngưỡng của khối chọn targetId): quái xa hơn nằm trong "vùng chết" bot KHÔNG thể chọn → chỉ patrol. */
export const HUNT_SELECT_RADIUS = 1000;

/**
 * Chọn "mục tiêu hướng cụm" khi bot ở VÙNG CHẾT: không có mục tiêu path được trong `selectRadius` (mọi con đích đều xa hơn), nên trả con quái hợp lệ
 * GẦN NHẤT ở NGOÀI vùng chọn (`d > selectRadius`). Bot chủ động tiến về phía con này mỗi khung để khép khoảng cách, thay vì chỉ tuần tra điểm cố định
 * có thể trôi dạt ra xa hơn — vá flake #2630 (bot hết 150 s đầy máu, quái còn sống, KHÔNG tiếp cận được: mọi con `ho` ở >1000 px khỏi điểm vào →
 * `targetId` luôn null → chỉ patrol điểm cố định, một hướng patrol bất lợi trôi về giới hạn 150 s). Trả null khi KHÔNG có quái đích nào ở ngoài vùng
 * chọn (về tuần tra điểm cố định để tìm bãi quái). THUẦN theo tham số để test + đột biến răng.
 */
export function pickDeadZoneTarget(
  meX: number,
  meY: number,
  monsters: Iterable<{ x: number; y: number; hp?: number; kind?: string }>,
  isValid: (m: { x: number; y: number; hp?: number; kind?: string }) => boolean,
  selectRadius = HUNT_SELECT_RADIUS,
): { x: number; y: number } | null {
  let best: { x: number; y: number } | null = null;
  let bestDist = Infinity;
  for (const m of monsters) {
    if (!isValid(m)) continue;
    const d = Math.hypot(m.x - meX, m.y - meY);
    if (d <= selectRadius) continue; // trong vùng chọn mục tiêu — đã xử lý ở khối targetId phía trên
    if (d < bestDist) {
      bestDist = d;
      best = { x: m.x, y: m.y };
    }
  }
  return best;
}

/**
 * Quyết định "hướng cụm vùng chết": từ con gần nhất ở NGOÀI vùng chọn (`cluster`), tính đường A* tới ô trống gần nó.
 * Trả hướng bước (dx,dy) khi CÓ đường (`cells.length > 1`) — bot bước theo để khép khoảng cách; `null` khi KHÔNG có
 * đường (con ở sau vách / nước, không tới được) → caller RƠI XUỐNG tuần tra điểm cố định (KHÔNG đẩy bot vào địa hình
 * tới hết 150 s — tệ hơn trước khi có vá, A review #2636). THUẦN theo tham số để test + đột biến răng.
 */
export function deadZoneSteer(
  grid: Grid,
  meX: number,
  meY: number,
  cluster: { x: number; y: number },
): { dx: number; dy: number } | null {
  const goals = freeCellsNear(grid, cluster.x, cluster.y);
  const pathRes = planPath(grid, meX, meY, goals);
  if (!pathRes || pathRes.cells.length <= 1) return null; // KHÔNG có đường: rơi xuống tuần tra, KHÔNG đẩy vào địa hình
  const nextCell = pathRes.cells[1];
  const nx = ((nextCell % grid.w) + 0.5) * 32;
  const ny = (Math.floor(nextCell / grid.w) + 0.5) * 32;
  const ang = Math.atan2(ny - meY, nx - meX);
  return { dx: Math.cos(ang), dy: Math.sin(ang) };
}

/** Chạy một nhiệm vụ trên Colyseus Server thật với bot client */
export async function walkSingleQuest(
  client: Client,
  q: QuestDef,
  options: QuestWalkOptions = {},
): Promise<QuestWalkResult> {
  const plan = planQuestSteps(q);
  const minRealmText = q.minRealm
    ? `${REALMS[q.minRealm.realm]?.name ?? "Cảnh giới " + q.minRealm.realm} tầng ${q.minRealm.tier + 1}`
    : "Không yêu cầu";

  if (!plan.feasible) {
    return {
      id: q.id,
      title: q.title,
      giver: q.giver,
      mapId: plan.giverMapId,
      minRealmText,
      success: false,
      durationSec: 0,
      usedGive: false,
      giveReasons: [],
      stepsDone: 0,
      totalSteps: q.steps.length,
      error: plan.issues.join("; "),
    };
  }

  const { giveAll = false, timeoutSec = 60, silent = false } = options;
  const startTime = Date.now();
  let usedGive = false;
  const giveReasons: string[] = [];
  let stepsDone = 0;

  // Khởi tạo hồ sơ bot phù hợp với quest và chuỗi tiền nhiệm
  let realm = q.minRealm?.realm ?? 0;
  let tier = q.minRealm?.tier ?? 0;

  for (const s of q.steps) {
    if (s.kind === "reachRealm") {
      if (stepOf(realm, tier) < stepOf(s.realm, s.tier)) {
        realm = s.realm;
        tier = s.tier;
      }
    }
  }

  const doneIds: string[] = [];
  for (let cur = QUEST_PREV[q.id]; cur; cur = QUEST_PREV[cur]) {
    doneIds.push(cur);
    const prevQ = QUEST_BY_ID[cur];
    if (prevQ) {
      if (
        prevQ.minRealm &&
        stepOf(realm, tier) < stepOf(prevQ.minRealm.realm, prevQ.minRealm.tier)
      ) {
        realm = prevQ.minRealm.realm;
        tier = prevQ.minRealm.tier;
      }
      for (const s of prevQ.steps) {
        if (s.kind === "reachRealm" && stepOf(realm, tier) < stepOf(s.realm, s.tier)) {
          realm = s.realm;
          tier = s.tier;
        }
      }
    }
  }

  // Nếu nhiệm vụ săn trùm thế giới / trùm đội (Xích Mãng, Hắc Giao, Thiên Hàn Vương, Yêu Vương, Thiên Lang Vương, Huyết Ma Hộ Pháp):
  // do bot chạy solo một mình (không có đội 3-4 người), nạp cảnh giới hậu kỳ (tier 8) để đủ sức solo
  const isBossQuest = q.steps.some(
    (s) =>
      (s.kind === "kill" &&
        [
          "mang",
          "yeu_vuong",
          "hac_giao",
          "thien_han_vuong",
          "thien_lang_vuong",
          "huyet_ma_ho_phap",
          "huyet_hai_lao_ma",
        ].includes(s.monster)) ||
      (s.kind === "collect" &&
        ["vay_mang", "giao_lan", "thien_han_chau", "manh_ao_liet_duong"].includes(s.itemId)),
  );
  if (isBossQuest) {
    tier = Math.max(tier, 8);
  } else {
    // Chuẩn bị cấp bậc cho bot để đủ sức làm các nhiệm vụ theo cảnh giới yêu cầu:
    // Hóa Thần (realm 5): tier 2
    // Nguyên Anh (realm 4): tier 2
    // Kim Đan (realm 3): tier 2
    // Trúc Cơ (realm 2): tier 2
    // Luyện Khí có đánh quái: ít nhất Luyện Khí tầng 6 (tier 5)
    if (realm === 5) {
      tier = Math.max(tier, 2);
    } else if (realm === 4) {
      tier = Math.max(tier, 2);
    } else if (realm === 3) {
      tier = Math.max(tier, 2);
    } else if (realm === 2) {
      tier = Math.max(tier, 2);
    } else {
      const hasKillStep = q.steps.some((s) => s.kind === "kill" || s.kind === "collect");
      if (hasKillStep && realm <= 1 && q.id !== "tru_tho") {
        realm = 1;
        tier = Math.max(tier, 5);
      }
    }
  }

  const giverNpc = NPC_BY_ID[q.giver]!;
  let currentMapId = giverNpc.mapId ?? DEFAULT_MAP_ID;
  const botName = `BotQW${Math.floor(Math.random() * 90000 + 10000)}`;
  const botSecret = "botqwsecret123456";

  const gear = buildFullBestGear(Math.max(1, realm), tier);
  const nowIso = new Date().toISOString();
  const invSlots: any[] = Array.from({ length: 16 }, () => null);
  const healPillId =
    realm >= 4 ? "thuong_hoi_huyet_dan" : realm >= 2 ? "dai_hoi_huyet_dan" : "hoi_huyet_dan";
  const manaPillId = realm >= 3 ? "dai_hoi_linh_dan" : "hoi_linh_dan";
  invSlots[0] = { itemId: healPillId, qty: 99 };
  invSlots[1] = { itemId: "hoi_huyet_dan", qty: 99 };
  invSlots[2] = { itemId: manaPillId, qty: 99 };

  // Sổ chiêu thức nạp sẵn đúng bậc (bốn chiêu tốt nhất học được ở cảnh giới này, xếp vào các ô đã mở)
  const kit = buildBotKit(realm, tier);
  const skillBook: SkillBook = kit.book;
  const kitReadyAt = new Map<number, number>();
  botKitStats.ready = kitReadyAt;

  await savePlayer({
    name: botName,
    secretHash: hashSecret(botSecret),
    realm,
    tier,
    exp: 0,
    x: giverNpc.x + 20,
    y: giverNpc.y,
    mapId: currentMapId,
    equipment: gear,
    inventory: invSlots,
    skills: skillBook,
    quests: {
      active: [],
      done: doneIds,
      daily: {},
    },
    coin: 20000,
    createdAt: nowIso,
    updatedAt: nowIso,
  });

  let room: Room | null = null;
  let questsMsg: QuestsMsg | null = null;
  let invMsg: Inventory = invSlots;
  let lastToast: string = "";
  let abortReason: string | null = null;
  const deathSamples: DeathSample[] = [];
  const pillsUsed = { hp: 0, mp: 0 };
  const hitLog: HitEvent[] = [];
  // Lúc gục lấy THÊM một mẫu mới (bộ đệm chỉ được nạp trong vòng săn, không trong lúc `moveTo` tuần tra nên mẫu cuối có thể đã cũ nhiều giây)
  const deathNote = () => {
    const me = room?.state.players?.get(room.sessionId);
    if (me) {
      const foes: DeathSample["foes"] = [];
      room!.state.monsters?.forEach((m: any) => {
        if (!m || m.hp <= 0) return;
        const d = Math.hypot(m.x - me.x, m.y - me.y);
        if (d <= DEATH_FOE_RADIUS) foes.push({ kind: String(m.kind), dist: d });
      });
      pushDeathSample(
        deathSamples,
        { at: Date.now(), hp: me.hp, maxHp: me.maxHp, mp: me.mp, maxMp: me.maxMp, foes },
        true,
      );
    }
    return ` | điểm gục: ${summarizeDeath(deathSamples, pillsUsed, Date.now())}`;
  };
  let currentStepDesc = "Khởi tạo bot";
  let isPlannedTravel = false;

  const log = (msg: string) => {
    if (!silent) console.log(`  [${q.id}] ${msg}`);
  };

  const checkAbort = () => {
    if (abortReason) {
      throw new Error(abortReason);
    }
    if (room && !room.connection.isOpen && !isPlannedTravel) {
      throw new Error(
        `connection_closed: Mất kết nối phòng tại bản đồ '${currentMapId}' trong bước [${currentStepDesc}]`,
      );
    }
  };

  try {
    // 1. Kết nối vào bản đồ của NPC giao
    room = await client.joinOrCreate(roomNameOf(currentMapId), {
      name: botName,
      secret: botSecret,
      v: PROTOCOL_VERSION,
    });

    const setupRoomListeners = (r: Room) => {
      r.onMessage("quests", (msg: QuestsMsg) => {
        questsMsg = msg;
      });
      r.onMessage("inv", (msg: any) => {
        if (Array.isArray(msg)) invMsg = msg;
        else if (Array.isArray(msg?.slots)) invMsg = msg.slots;
      });
      r.onMessage("toast", (t: any) => {
        if (t?.text) lastToast = t.text;
      });
      r.onMessage("limbo", (_msg: any) => {
        const reason = `bot_died: Bot gục ngã (nhận tin limbo) tại bản đồ '${currentMapId}' trong bước [${currentStepDesc}]${deathNote()}`;
        log(`[ABORT] ${reason}`);
        if (!abortReason) abortReason = reason;
      });
      r.onMessage("reborn", () => {
        const reason = `bot_reborn: Bot nhận tin reborn ngoài kế hoạch tại bản đồ '${currentMapId}' trong bước [${currentStepDesc}]`;
        log(`[ABORT] ${reason}`);
        if (!abortReason) abortReason = reason;
      });
      r.onMessage("travelTo", (t: any) => {
        if (!isPlannedTravel) {
          const reason = `unplanned_travel: Bot nhận tin travelTo ngoài kế hoạch (đích: ${t?.mapId}) tại bản đồ '${currentMapId}' trong bước [${currentStepDesc}]`;
          log(`[ABORT] ${reason}`);
          if (!abortReason) abortReason = reason;
        }
      });
      r.onMessage("dmg", (m: any) => {
        // đòn lên người chơi mang `target` = sessionId (không phải tên); đòn bot đánh quái mang id quái
        if (m?.target === r.sessionId) pushHit(hitLog, Date.now(), Number(m.amount));
        if (m?.target === botName || m?.source === botName) {
          log(`[DMG] ${m.source} -> ${m.target}: ${m.amount} (hp left: ${m.hp})`);
        }
      });
      for (const m of [
        "fx",
        "wallet",
        "chat",
        "sys",
        "party",
        "sect",
        "trade",
        "dialog",
        SKILL_MSG.status,
      ]) {
        r.onMessage(m, () => {});
      }
      r.onMessage(SKILL_MSG.skills, (msg: { cd?: number[] }) => {
        if (Array.isArray(msg?.cd) && msg.cd.some((c) => c > 0)) botKitStats.confirmed++;
      });
    };

    setupRoomListeners(room);

    // Chờ nhận tin quests ban đầu
    const waitInitial = Date.now();
    while (!questsMsg && Date.now() - waitInitial < 3000) {
      checkAbort();
      await new Promise((res) => setTimeout(res, 50));
    }

    currentStepDesc = `Đi tới NPC giao '${q.giver}' (${giverNpc.mapId ?? DEFAULT_MAP_ID})`;
    log(`Đã vào phòng ${roomNameOf(currentMapId)}, di chuyển tới NPC ${q.giver}...`);
    await moveTo(room, giverNpc.x, giverNpc.y, 36, currentMapId, undefined, undefined, checkAbort);

    // 2. Nhận nhiệm vụ ở NPC giver
    currentStepDesc = `Nhận nhiệm vụ tại NPC '${q.giver}'`;
    room.send("talk", { npcId: q.giver });
    await new Promise((res) => setTimeout(res, 60));
    checkAbort();
    room.send("questAccept", { questId: q.id });

    const acceptStart = Date.now();
    const hasActive = () =>
      questsMsg ? (questsMsg as QuestsMsg).active.some((a) => a.id === q.id) : false;
    while (!hasActive()) {
      if (Date.now() - acceptStart > 4000) {
        throw new Error(
          `Không nhận được nhiệm vụ '${q.id}' ở NPC '${q.giver}'. Toast: ${lastToast}`,
        );
      }
      await new Promise((res) => setTimeout(res, 60));
    }

    log(`Đã nhận nhiệm vụ '${q.title}' thành công.`);

    // Hàm hỗ trợ chuyển bản đồ qua portal
    const travelToMap = async (targetMap: string) => {
      while (currentMapId !== targetMap) {
        checkAbort();
        const portal = findPortalTo(currentMapId, targetMap);
        if (!portal) {
          throw new Error(`Không tìm thấy portal từ '${currentMapId}' sang '${targetMap}'.`);
        }
        currentStepDesc = `Chuyển bản đồ từ '${currentMapId}' sang '${targetMap}' qua portal '${portal.id}'`;
        log(`Di chuyển tới portal '${portal.id}' (${portal.x}, ${portal.y})...`);

        // moveTo TRẢ VỀ boolean: false khi hết timeout (dưới tải CI, planSafePath đi vòng né quái hoặc tick
        // chậm khiến bot chưa tới, ~22 s từ trấn Lạc Hà lên lac_ha_bac 1424 px). Ca cũ BỎ QUA giá trị trả về
        // -> gửi travel ngay dù bot còn xa cổng và đã ngừng di chuyển -> "Phải đứng gần cổng" rồi retry đứng
        // yên vô ích rồi throw (flake #2031 job 155026123215). `approachPortal` LẶP moveTo miễn bot CHƯA vào tầm
        // cổng và còn ngân sách (checkAbort ném khi abort / rớt mạng).
        const atPortalDist = 48;
        const approach = await approachPortal(room!, portal, currentMapId, checkAbort, {
          targetDist: atPortalDist,
        });
        if (!approach.arrived) {
          throw new Error(approachFailMessage(portal.id, approach, lastToast));
        }

        let nextMapReceived: string | null = null;
        isPlannedTravel = true;
        try {
          room!.onMessage("travelTo", (t: any) => {
            if (t?.mapId) nextMapReceived = t.mapId;
          });

          // Bot ĐÃ ở cổng (moveTo đạt), nhưng dưới tải nặng server tick chậm có thể chưa hội tụ vị trí khi
          // gửi travel -> bị từ chối "phải đứng gần cổng". HOẶC bot vừa bị đánh (giao chiến) -> server khóa
          // qua cổng TRAVEL_COMBAT_LOCK_MS kể từ lần bị đánh cuối (systems/travel.ts). CHỜ ĐÚNG thời gian cần
          // thiết (travelRetryDelayMs) rồi gửi lại, KHÔNG ngồi tới deadline — ca cũ chỉ xử lý "phải đứng gần
          // cổng", bỏ qua "đang giao chiến" -> hết 8 s throw (flake #2031, dòng 1522). planTravel chỉ ghi
          // travelAt khi đi qua THÀNH CÔNG, từ chối thì không -> không lo hồi chiêu.
          const sendTravel = () => {
            lastToast = "";
            room!.send("travel", { portalId: portal.id });
          };
          sendTravel();

          const travelWait = Date.now();
          while (!nextMapReceived && Date.now() - travelWait < 12000) {
            checkAbort();
            const retryMs = travelRetryDelayMs(lastToast);
            if (retryMs > 0 && Date.now() - travelWait > 250) {
              // Nếu bị từ chối "phải đứng gần cổng" mà bot THẬT sự còn xa cổng (bot vừa chết hồi sinh về
              // trấn, hoặc bị quái đẩy ra), gọi moveTo kéo vào tầm TRƯỚC khi gửi lại — chỉ sleep rồi gửi lại
              // vô ích (job 155026123215). needReapproachPortal so dist với cùng ngưỡng server dùng.
              const me = room!.state.players?.get(room!.sessionId);
              const distToPortal = me ? Math.hypot(me.x - portal.x, me.y - portal.y) : Infinity;
              if (needReapproachPortal(lastToast, distToPortal, portal.r)) {
                await moveTo(
                  room!,
                  portal.x,
                  portal.y,
                  atPortalDist,
                  currentMapId,
                  undefined,
                  undefined,
                  checkAbort,
                );
                lastToast = "";
              }
              await new Promise((res) => setTimeout(res, retryMs));
              sendTravel();
            }
            await new Promise((res) => setTimeout(res, 60));
          }

          if (!nextMapReceived) {
            throw new Error(`Lỗi chuyển bản đồ qua portal '${portal.id}'. Toast: ${lastToast}`);
          }

          currentMapId = nextMapReceived;
          try {
            room!.leave(true);
          } catch {
            /* ignore */
          }
          const closeWait = Date.now();
          while (room!.connection.isOpen && Date.now() - closeWait < 1000) {
            await new Promise((res) => setTimeout(res, 50));
          }

          room = await client.joinOrCreate(roomNameOf(currentMapId), {
            name: botName,
            secret: botSecret,
            v: PROTOCOL_VERSION,
          });
          setupRoomListeners(room);
          log(`Đã chuyển tới bản đồ '${currentMapId}'.`);
          await new Promise((res) => setTimeout(res, 100));
        } finally {
          isPlannedTravel = false;
        }
      }
    };

    // Hàm hỗ trợ săn quái và nhặt đồ rơi thật
    const huntAndCollect = async (params: {
      monsterKind?: string;
      collectItemId?: string;
      targetCount: number;
      isCollect: boolean;
      currentStepIdx: number;
    }) => {
      const { monsterKind, collectItemId, targetCount, isCollect, currentStepIdx } = params;
      currentStepDesc = isCollect
        ? `Thu thập ${targetCount} '${collectItemId}' từ quái '${monsterKind}'`
        : `Săn ${targetCount} quái '${monsterKind}'`;
      const targetMapId = monsterKind
        ? (findMapForMonster(monsterKind) ?? currentMapId)
        : currentMapId;
      await travelToMap(targetMapId);

      const monDef = monsterKind ? MONSTER_BY_ID[monsterKind] : undefined;
      const mapObj = getMap(currentMapId) ?? getMap(DEFAULT_MAP_ID)!;
      let patrolPoints = monDef
        ? getPatrolPoints(mapObj, monDef)
        : [{ x: mapObj.townPx.x, y: mapObj.townPx.y }];
      let widenLevel = 0;
      let lastTargetSeenAt = Date.now();
      const widenAfter = options.patrolWidenAfterMs ?? PATROL_WIDEN_AFTER_MS;
      log(
        `[HUNT] Patrol points (${patrolPoints.length}): ${JSON.stringify(patrolPoints.slice(0, 5))}`,
      );
      let patrolIdx = 0;
      const patrolNav = { avoid: true };

      const expectedKills =
        isCollect && collectItemId
          ? estimateDropsRequired(collectItemId, targetCount).expectedKills
          : targetCount;
      const huntTimeoutMs =
        options.huntTimeoutMs ?? Math.max(timeoutSec * 1000, expectedKills * 25000);
      const huntStart = Date.now();
      let nextPillAt = 0;
      let nextSmallPillAt = 0;
      let nextManaAt = 0;
      let nextAttackAt = 0;
      let nextSwordAt = 0;
      let fleeState: FleeState = "hunt";
      // Bấm một chiêu của bộ chiêu đúng bậc (xem `buildBotKit`): ô nào hết hồi chiêu, quái trong tầm, đủ linh lực
      const castKit = (
        site: keyof typeof botKitStats.sites,
        angle: number,
        dist: number,
        mp: number,
        maxMp: number,
      ) => {
        const t = Date.now();
        const k = pickKitCast(kit.plan, kitReadyAt, t, dist, mp, maxMp);
        if (!k) return;
        room!.send(SKILL_MSG.cast, { slot: k.slot, angle });
        botKitStats.casts++;
        // test canh `rút lui khi nguy` + `hồi phục` (#2032 việc 1): đang RÚT (flee) HOẶC ĐỨNG HỒI PHỤC (recover) thì KHÔNG được bấm chiêu — chỉ `hunt` mới cho đánh
        if (fleeState !== "hunt") botFleeStats.castsWhileFleeing++;
        botKitStats.sites[site]++;
        kitReadyAt.set(k.slot, t + k.cooldownMs + 100);
      };
      let nextPickupAt = 0;
      let seq = 0;
      const pickupAttempts = new Map<string, number>();
      const lootApproachFrames = new Map<string, number>();
      // Chẩn đoán săn (#2630): bot hết 150 s mà HP đầy, không thấy đồ rơi, quái đích còn sống → nghi bot KHÔNG tiếp cận/đánh được (kẹt đường) chứ không phải chậm.
      // Đếm trực tiếp các tín hiệu đó để lần tái hiện dưới tải biết gốc rễ thay vì đoán.
      let huntAttacks = 0; // số đòn đánh thường bot thực sự gửi (đã qua throttle 350 ms)
      let attackRangeFrames = 0; // tổng khung 50 ms bot đứng trong tầm đánh (<=55 px) của quái đích — 0 = chưa bao giờ tiếp cận được con nào
      const hitIds = new Set<string>(); // id quái đích bot đã chém trong tầm
      const countedKillIds = new Set<string>(); // id đã tính vào huntKills (tránh đếm trùng)

      const getItemQty = () => {
        if (!collectItemId) return 0;
        return (invMsg ?? []).reduce(
          (sum, slot) => (slot?.itemId === collectItemId ? sum + (slot.qty ?? 0) : sum),
          0,
        );
      };

      const initialQty = getItemQty();

      const isValidTarget = (m: any) => {
        if (!m || m.hp <= 0) return false;
        if (monsterKind && m.kind !== monsterKind) return false;
        if (monsterKind === "tho" && mapObj.dangerAt(m.x, m.y) > 0.3) return false;
        return true;
      };

      const trail: ApproachSample[] = [];
      let nextTrailAt = 0;
      // gọi ở cả vòng săn lẫn trong `moveTo` tuần tra (bot đi phần lớn quãng đường ở đó)
      const sampleTrail = () => {
        if (Date.now() < nextTrailAt) return;
        const s = approachSample(room!);
        if (!s) return;
        trail.push(s);
        nextTrailAt = Date.now() + HUNT_TRAIL_EVERY_MS;
      };

      let lastStatusLog = 0;
      while (Date.now() - huntStart < huntTimeoutMs) {
        checkAbort();
        sampleTrail();
        const me = room!.state.players?.get(room!.sessionId);
        if (!me || me.hp <= 0) {
          if (me && me.hp <= 0 && !abortReason) {
            abortReason = `bot_died: Khí huyết bot cạn kiệt (HP <= 0) tại bản đồ '${currentMapId}' trong bước [${currentStepDesc}]${deathNote()}`;
          }
          checkAbort();
          await new Promise((res) => setTimeout(res, 50));
          continue;
        }

        if (Date.now() - lastStatusLog > 2000) {
          // Chẩn đoán "tuần tra không gặp quái": bao nhiêu quái bot đang NHÌN THẤY (vùng nhìn của máy chủ), bao nhiêu là loài đích và gần nhất bao xa
          let seen = 0;
          let seenTarget = 0;
          let nearestTarget = Infinity;
          room!.state.monsters?.forEach((m: any) => {
            if (!m || m.hp <= 0) return;
            seen++;
            if (!monsterKind || m.kind === monsterKind) {
              seenTarget++;
              nearestTarget = Math.min(nearestTarget, Math.hypot(m.x - me.x, m.y - me.y));
            }
          });
          log(
            `[HUNT] Pos: (${Math.round(me.x)}, ${Math.round(me.y)}), HP: ${me.hp}/${me.maxHp}, MP: ${me.mp}/${me.maxMp}, quái thấy: ${seen} (đích ${seenTarget}${seenTarget > 0 ? `, gần nhất ${Math.round(nearestTarget)} px` : ""})`,
          );
          lastStatusLog = Date.now();
          // Bí: lâu không thấy quái đích nào thì mở rộng vùng tuần tra (quái rải khắp vùng nguy hiểm, bot chỉ đi một dải hẹp)
          // chỉ tính là "thấy" khi quái đích đủ gần để bot BỎ tuần tra mà đánh: vùng nhìn rộng hơn 1000 px nên một con ở xa (vd 1176 px) vẫn hiện trong state mà bot không bao giờ tới
          if (seenTarget > 0 && nearestTarget <= PATROL_ENGAGE_RADIUS)
            lastTargetSeenAt = Date.now();
          const stalledMs = Date.now() - lastTargetSeenAt;
          const wantLevel = stallLevel(stalledMs, widenAfter);
          if (monDef && wantLevel > widenLevel) {
            widenLevel = wantLevel;
            botPatrolStats.before = patrolPoints.length;
            patrolPoints = getPatrolPoints(mapObj, monDef, widenLevel);
            botPatrolStats.after = patrolPoints.length;
            patrolIdx = 0;
            botPatrolStats.widened++;
            botPatrolStats.level = Math.max(botPatrolStats.level, widenLevel);
            log(
              `[HUNT] Mở rộng tuần tra mức ${widenLevel} sau ${Math.round(stalledMs / 1000)} s không thấy quái đích: ${patrolPoints.length} điểm`,
            );
          }
        }

        // Quái còn sống quanh bot (dùng cho mẫu điểm gục và cho quyết định rút lui)
        const foeList: { kind: string; dist: number; x: number; y: number }[] = [];
        room!.state.monsters?.forEach((m: any) => {
          if (!m || m.hp <= 0) return;
          const d = Math.hypot(m.x - me.x, m.y - me.y);
          if (d <= DEATH_FOE_RADIUS)
            foeList.push({ kind: String(m.kind), dist: d, x: m.x, y: m.y });
        });
        // Mẫu thể trạng cho báo điểm gục (thưa 500 ms, giữ 10 s cuối)
        pushDeathSample(deathSamples, {
          at: Date.now(),
          hp: me.hp,
          maxHp: me.maxHp,
          mp: me.mp,
          maxMp: me.maxMp,
          foes: foeList.map((f) => ({ kind: f.kind, dist: f.dist })),
        });

        // Tự cắn đan hồi máu / hồi mana (2 loại đan hồi máu độc lập, cooldown server ~1.2s)
        if (me.hp < me.maxHp * 0.85) {
          if (Date.now() >= nextPillAt) {
            room!.send("useItem", { slot: 0 });
            pillsUsed.hp++;
            nextPillAt = Date.now() + 1500;
          }
          if (me.hp < me.maxHp * 0.6 && Date.now() >= nextSmallPillAt) {
            room!.send("useItem", { slot: 1 });
            pillsUsed.hp++;
            nextSmallPillAt = Date.now() + 1500;
          }
        }
        if (me.mp < me.maxMp * 0.5 && Date.now() >= nextManaAt) {
          room!.send("useItem", { slot: 2 });
          pillsUsed.mp++;
          nextManaAt = Date.now() + 1500;
        }

        // Rút lui khi nguy: chạy khỏi bầy trong lúc đan hồi huyết kịp uống, rồi quay lại đánh khi máu đã về
        {
          // Chỉ quái biết gây hấn (aggro > 0) là mối đe doạ: quái hiền (thỏ...) đứng cạnh không làm bot bỏ chạy
          const threats = foeList.filter((f) => isFleeThreat(f.kind));
          let nearest = Infinity;
          let swarm = 0;
          for (const f of threats) {
            if (f.dist < nearest) nearest = f.dist;
            if (f.dist <= FLEE_SWARM_RADIUS) swarm++;
          }
          const loss = recentDamageRatio(hitLog, Date.now(), me.maxHp);
          const next = decideFleeState(fleeState, me.hp / me.maxHp, nearest, swarm, loss);
          if (next === "flee" && fleeState !== "flee") {
            botFleeStats.entered++;
            log(
              `[FLEE] Rút lui: khí huyết ${Math.round(me.hp)}/${Math.round(me.maxHp)}, ${swarm} quái trong ${FLEE_SWARM_RADIUS} px, gần nhất ${Math.round(nearest)} px, nhận ${Math.round(loss * 100)} % khí huyết sát thương trong ${FLEE_LOSS_WINDOW_MS / 1000} s`,
            );
          } else if (next === "recover" && fleeState !== "recover") {
            log(
              `[FLEE] Hồi phục: quái đã xa (${Math.round(nearest)} px) mà khí huyết vẫn ${Math.round((me.hp / me.maxHp) * 100)}% < ${Math.round(FLEE_HP_EXIT * 100)}%, đứng uống đan`,
            );
          }
          const enteredRecover = next === "recover" && fleeState !== "recover";
          fleeState = next;
          if (next === "flee") {
            const ang = fleeAngle(me.x, me.y, threats, (px, py) =>
              mapObj.circleBlocked(px, py, PLAYER_RADIUS),
            );
            if (ang !== null) {
              botFleeStats.frames++; // TĂNG TRƯỚC khi gửi: test bọc `room.send` thấy `frames` vừa tăng thì biết input này là input RÚT và ghi hướng thật sự gửi đi
              room!.send("input", { seq: ++seq, dx: Math.cos(ang), dy: Math.sin(ang) });
              await new Promise((res) => setTimeout(res, 50));
              continue;
            }
          } else if (next === "recover") {
            // Quái đã xa mà máu vẫn thấp: đứng yên uống đan hồi máu (khối đan ở trên vẫn chạy mỗi khung), KHÔNG săn, chờ máu về FLEE_HP_EXIT rồi quay lại — tránh quay lại bầy với máu thấp (nit 4 của B ở #1992).
            if (enteredRecover) {
              // Gửi input dừng ngay khi vào recover để máy chủ cắt hàng đợi input chạy cũ (movement.ts STOP_KEEP_INPUTS), tránh bot trôi thêm vài tick sau khi vừa chạy khỏi bầy — nhất quán với các chỗ dừng khác trong file.
              room!.send("input", { seq: ++seq, dx: 0, dy: 0 });
            }
            botFleeStats.recoverFrames++;
            await new Promise((res) => setTimeout(res, 50));
            continue;
          }
        }

        // Kiểm tra điều kiện hoàn thành
        if (isCollect) {
          if (getItemQty() >= initialQty + targetCount || getItemQty() >= targetCount) {
            return;
          }
        } else {
          const qm = questsMsg as QuestsMsg | null;
          const curProg = qm?.active.find((a) => a.id === q.id);
          if (curProg) {
            if (curProg.step > currentStepIdx || curProg.count >= targetCount) {
              return;
            }
          }
        }

        // Ưu tiên nhặt đồ rơi gần bot (tầm nhìn 350px)
        let nearestLootId: string | null = null;
        let lootX = 0;
        let lootY = 0;
        let nearestLootDist = 350;
        let lootPath: { cells: number[]; length: number } | null = null;

        if (room!.state.loot) {
          const grid = gridOf(mapObj);
          room!.state.loot.forEach((l: any, id: string) => {
            if (l) {
              const attempts = pickupAttempts.get(id) ?? 0;
              if (attempts < 3) {
                const d = Math.hypot(l.x - me.x, l.y - me.y);
                if (d < nearestLootDist) {
                  const goals = freeCellsNear(grid, l.x, l.y);
                  const pathRes = planPath(grid, me.x, me.y, goals);
                  if (pathRes) {
                    nearestLootDist = d;
                    nearestLootId = id;
                    lootX = l.x;
                    lootY = l.y;
                    lootPath = pathRes;
                  } else {
                    pickupAttempts.set(id, 99); // Không có đường đi tới đồ rơi, bỏ qua
                  }
                }
              }
            }
          });
        }

        // Tự vệ nếu có quái mục tiêu áp sát (<= 65px) hoặc quái đang bắn tỉa bot
        let selfDefenseId: string | null = null;
        let selfDefenseAngle = 0;
        let selfDefenseDist = Infinity;
        if (room!.state.monsters && me.hp < me.maxHp * 0.95) {
          room!.state.monsters.forEach((m: any, id: string) => {
            if (m && m.hp > 0) {
              const isTargetMon = isValidTarget(m);
              const isTargetingMe = m.target === room!.sessionId;
              const d = Math.hypot(m.x - me.x, m.y - me.y);
              // Tự vệ nếu: quái mục tiêu áp sát <= 65px, HOẶC quái đang nhắm bắn bot trong cự ly <= 160px
              if ((isTargetMon && d <= 65) || (isTargetingMe && d <= 160)) {
                if (d < selfDefenseDist) {
                  selfDefenseDist = d;
                  selfDefenseId = id;
                  selfDefenseAngle = Math.atan2(m.y - me.y, m.x - me.x);
                }
              }
            }
          });
        }

        // Nhặt đồ có chọn lúc (Issue #818 mục 2)
        if (nearestLootId) {
          const safety = isLootSafeToPick(lootX, lootY, me, room!.state.monsters, room!.sessionId);
          if (!safety.safe) {
            // Không an toàn để nhặt ngay (quái đang bắn hoặc canh giữ): ưu tiên tiêu diệt mối đe dọa trước
            if (safety.dangerMonsterId && room!.state.monsters?.has(safety.dangerMonsterId)) {
              const dm = room!.state.monsters.get(safety.dangerMonsterId)!;
              const dDist = Math.hypot(dm.x - me.x, dm.y - me.y);
              if (dDist <= 65) {
                selfDefenseId = safety.dangerMonsterId;
                selfDefenseAngle = Math.atan2(dm.y - me.y, dm.x - me.x);
              }
            }
            // Không continue ngay mà để luồng rơi xuống phần tự vệ / chiến đấu bên dưới
          } else {
            const approachCount = (lootApproachFrames.get(nearestLootId) ?? 0) + 1;
            lootApproachFrames.set(nearestLootId, approachCount);

            if (approachCount > 40 && nearestLootDist > 40) {
              // Không thể tiếp cận sau 2 giây, bỏ qua để không kẹt
              pickupAttempts.set(nearestLootId, 99);
            } else if (nearestLootDist > 38) {
              const pRes = lootPath as { cells: number[] } | null;
              if (pRes && pRes.cells.length > 1) {
                const grid = gridOf(mapObj);
                const nextCell = pRes.cells[1];
                const nx = ((nextCell % grid.w) + 0.5) * 32;
                const ny = (Math.floor(nextCell / grid.w) + 0.5) * 32;
                const ang = Math.atan2(ny - me.y, nx - me.x);
                room!.send("input", { seq: ++seq, dx: Math.cos(ang), dy: Math.sin(ang) });
              } else {
                const ang = Math.atan2(lootY - me.y, lootX - me.x);
                room!.send("input", { seq: ++seq, dx: Math.cos(ang), dy: Math.sin(ang) });
              }
            } else {
              room!.send("input", { seq: ++seq, dx: 0, dy: 0 });
              if (Date.now() >= nextPickupAt) {
                log(`[LOOT] Nhặt đồ rơi '${nearestLootId}' (dist: ${nearestLootDist.toFixed(1)})`);
                pickupAttempts.set(nearestLootId, (pickupAttempts.get(nearestLootId) ?? 0) + 1);
                room!.send("pickup", { lootId: nearestLootId });
                nextPickupAt = Date.now() + 250;
              }
            }
            await new Promise((res) => setTimeout(res, 50));
            continue;
          }
        }

        if (selfDefenseId) {
          const now = Date.now();
          const monObj = room!.state.monsters?.get(selfDefenseId);

          if (now >= nextAttackAt) {
            log(
              `[SELF-DEFENSE] Tiêu diệt quái mục tiêu áp sát '${monObj?.kind ?? selfDefenseId}' (HP: ${monObj?.hp})`,
            );
            room!.send("attack", { angle: selfDefenseAngle });
            nextAttackAt = now + 350;
          }
          castKit("tu_ve", selfDefenseAngle, 0, me.mp, me.maxMp);
          if (now >= nextSwordAt && me.mp >= 20) {
            room!.send("skill", { id: "sword", angle: selfDefenseAngle });
            nextSwordAt = now + 900;
          }

          await new Promise((res) => setTimeout(res, 50));
          continue;
        }

        // Tìm quái mục tiêu gần nhất có đường đi tới được
        let targetId: string | null = null;
        let targetX = 0;
        let targetY = 0;
        let targetPath: { cells: number[]; length: number } | null = null;
        let closestDist = Infinity;

        if (room!.state.monsters) {
          const grid = gridOf(mapObj);
          room!.state.monsters.forEach((m: any, id: string) => {
            if (isValidTarget(m)) {
              const d = Math.hypot(m.x - me.x, m.y - me.y);
              if (d < closestDist && d <= 1000) {
                const goals = freeCellsNear(grid, m.x, m.y);
                const pathRes = planPath(grid, me.x, me.y, goals);
                if (pathRes) {
                  closestDist = d;
                  targetId = id;
                  targetX = m.x;
                  targetY = m.y;
                  targetPath = pathRes;
                }
              }
            }
          });
        }

        if (targetId) {
          const liveMon = room!.state.monsters?.get(targetId);
          if (liveMon) {
            targetX = liveMon.x;
            targetY = liveMon.y;
          }
          const dist = Math.hypot(targetX - me.x, targetY - me.y);
          const angle = Math.atan2(targetY - me.y, targetX - me.x);
          if (dist > 36) {
            const pRes = targetPath as { cells: number[] } | null;
            if (pRes && pRes.cells.length > 1) {
              const grid = gridOf(mapObj);
              const nextCell = pRes.cells[1];
              const nx = ((nextCell % grid.w) + 0.5) * 32;
              const ny = (Math.floor(nextCell / grid.w) + 0.5) * 32;
              const ang = Math.atan2(ny - me.y, nx - me.x);
              room!.send("input", { seq: ++seq, dx: Math.cos(ang), dy: Math.sin(ang) });
            } else {
              room!.send("input", { seq: ++seq, dx: Math.cos(angle), dy: Math.sin(angle) });
            }
          } else {
            room!.send("input", { seq: ++seq, dx: 0, dy: 0 });
          }

          const now = Date.now();
          castKit("tiep_can", angle, dist, me.mp, me.maxMp);
          if (dist <= 180 && dist > 55 && now >= nextSwordAt && me.mp >= 20) {
            room!.send("skill", { id: "sword", angle });
            nextSwordAt = now + 900;
          }

          if (dist <= 55) {
            attackRangeFrames++; // vào tầm đánh — dù throttle hay chưa tới lượt chém
            if (now >= nextAttackAt) {
              const monObj = room!.state.monsters?.get(targetId);
              log(
                `[COMBAT] Chém quái '${monObj?.kind ?? targetId}' (HP: ${monObj?.hp}), dist: ${dist.toFixed(1)}`,
              );
              room!.send("attack", { angle });
              hitIds.add(targetId); // ghi lại con này đã bị bot chém (dùng đếm quái hạ ở cuối vòng)
              huntAttacks++;
              nextAttackAt = now + 350;
            }
            if (now >= nextSwordAt && me.mp >= 20) {
              room!.send("skill", { id: "sword", angle });
              nextSwordAt = now + 900;
            }
          }
          await new Promise((res) => setTimeout(res, 50));
          continue;
        }

        // Không có mục tiêu path được trong 1000px. Nếu vẫn còn thấy quái đích ở NGOÀI vùng chọn (vùng chết >1000px),
        // chủ động hướng về con gần nhất CÓ đường mỗi khung để khép khoảng cách — thay vì chỉ tuần tra điểm cố định có
        // thể trôi dạt ra xa hơn (flake #2630: bot hết 150 s đầy máu, quái còn sống, KHÔNG tiếp cận được vì mọi con `ho`
        // ở >1000 px khỏi điểm vào → targetId luôn null → chỉ patrol). CHỈ lái khi CÓ đường (`deadZoneSteer` trả hướng);
        // KHÔNG có đường (con sau vách / nước) thì KHÔNG `continue` — để RƠI XUỐNG tuần tra điểm cố định, KHÔNG đẩy bot
        // vào địa hình tới hết 150 s (tệ hơn trước khi vá; A review #2636). Chỉ khi KHÔNG có quái đích nào ở ngoài vùng
        // chọn mới về tuần tra điểm cố định để tìm bãi quái.
        // Lưu ý (A, #2636): bot chỉ biết quái trong vùng nhìn (VIEW_ENTER=1100 / VIEW_EXIT=1300, `interest.ts`), nên
        // nhánh này chỉ phủ dải ~1000-1300 px — quái xa hơn 1300 px chưa hiện nên không lái được (chờ patrol khép lại).
        const cluster = pickDeadZoneTarget(
          me.x,
          me.y,
          room!.state.monsters?.values() ?? [],
          isValidTarget,
        );
        if (cluster) {
          const dir = deadZoneSteer(gridOf(mapObj), me.x, me.y, cluster);
          if (dir) {
            botClusterStats.steered++;
            room!.send("input", { seq: ++seq, dx: dir.dx, dy: dir.dy });
            await new Promise((res) => setTimeout(res, 50));
            continue;
          }
          // Không có đường tới con gần nhất ở vùng chết: KHÔNG continue — rơi xuống tuần tra điểm cố định bên dưới.
        }

        // Tuần tra có tìm đường A* tránh vật cản tới bãi quái
        const pt = patrolPoints[patrolIdx % patrolPoints.length];
        let aborted = false;
        await patrolLeg(room!, pt, currentMapId, patrolNav, {
          abortIf: () => {
            sampleTrail();
            const curMe = room!.state.players?.get(room!.sessionId);
            if (!curMe) return false;
            // Ngắt tuần tra nếu có loot gần (<= 250px)
            let hasLoot = false;
            if (room!.state.loot) {
              room!.state.loot.forEach((l: any, lid: string) => {
                if (
                  (pickupAttempts.get(lid) ?? 0) < 3 &&
                  Math.hypot(l.x - curMe.x, l.y - curMe.y) <= 250
                ) {
                  hasLoot = true;
                }
              });
            }
            if (hasLoot) {
              aborted = true;
              return true;
            }
            // Ngắt tuần tra nếu có quái mục tiêu gần (<= 600px)
            let hasMon = false;
            if (room!.state.monsters) {
              room!.state.monsters.forEach((m: any) => {
                if (isValidTarget(m)) {
                  if (Math.hypot(m.x - curMe.x, m.y - curMe.y) <= PATROL_ENGAGE_RADIUS) {
                    hasMon = true;
                  }
                }
              });
            }
            if (hasMon) {
              aborted = true;
              return true;
            }
            return false;
          },
          onTick: checkAbort,
          ignoreMonsterKind: monDef?.id,
        });
        if (!aborted) {
          patrolIdx++;
        }

        await new Promise((res) => setTimeout(res, 50));
      }

      const meEnd = room!.state.players?.get(room!.sessionId);
      const { skipped: lootSkipped, tried: lootTried } = lootAttemptStats(
        pickupAttempts,
        (id) => room!.state.loot?.has(id) === true,
      );
      let targetsAlive = 0;
      const aliveTargetIds = new Set<string>();
      room!.state.monsters?.forEach((m: any, id: string) => {
        if (isValidTarget(m)) {
          targetsAlive++;
          aliveTargetIds.add(id);
        }
      });
      // Quái hạ (ước): id bot đã chém (`hitIds`) mà bây giờ KHÔNG còn là mục tiêu sống → đã chết/biến. Dùng set đếm-trùng để không tính hai lần nếu quái cùng id tồn tại lâu trong state.
      let huntKills = 0;
      for (const id of hitIds) {
        if (!aliveTargetIds.has(id) && !countedKillIds.has(id)) {
          huntKills++;
          countedKillIds.add(id);
        }
      }
      const diag = huntDiag({
        trail: huntTrailSummary(trail),
        elapsedMs: Date.now() - huntStart,
        budgetMs: huntTimeoutMs,
        qtyStart: initialQty,
        qtyNow: getItemQty(),
        lootVisible: room!.state.loot?.size ?? 0,
        lootSkipped,
        lootTried,
        targetsAlive,
        attacksSent: huntAttacks,
        attackRangeFrames,
        killsEst: huntKills,
        botX: meEnd ? meEnd.x : null,
        botY: meEnd ? meEnd.y : null,
        hp: meEnd ? meEnd.hp : null,
        maxHp: meEnd ? meEnd.maxHp : null,
      });
      if (isCollect) {
        throw new Error(
          `Quá thời gian thu thập đồ rơi '${collectItemId}' (${getItemQty()}/${targetCount}). ${diag}`,
        );
      } else {
        throw new Error(`Quá thời gian săn quái '${monsterKind}' (${targetCount}). ${diag}`);
      }
    };

    // 3. Thực hiện từng step
    for (let stepIdx = 0; stepIdx < q.steps.length; stepIdx++) {
      const step = q.steps[stepIdx];
      log(`Bắt đầu bước ${stepIdx + 1}/${q.steps.length}: ${step.kind}...`);

      if (step.kind === "reachRealm") {
        currentStepDesc = `Đạt cảnh giới (${step.realm}, ${step.tier})`;
        log(`Kiểm tra đạt cảnh giới yêu cầu (${step.realm}, ${step.tier}): đã đạt theo hồ sơ.`);
      } else if (step.kind === "talk") {
        const targetNpc = NPC_BY_ID[step.npcId]!;
        const targetMapId = targetNpc.mapId ?? DEFAULT_MAP_ID;
        currentStepDesc = `Nói chuyện với NPC '${step.npcId}' (${targetNpc.name})`;
        await travelToMap(targetMapId);

        log(`Di chuyển tới NPC '${step.npcId}' (${targetNpc.name})...`);
        await moveTo(
          room,
          targetNpc.x,
          targetNpc.y,
          36,
          currentMapId,
          undefined,
          undefined,
          checkAbort,
        );
        checkAbort();
        room.send("talk", { npcId: step.npcId });
        await new Promise((res) => setTimeout(res, 200));
        checkAbort();
        log(`Đã nói chuyện với NPC '${step.npcId}'.`);
      } else if (step.kind === "collect") {
        currentStepDesc = `Thu thập ${step.count} '${step.itemId}'`;
        const plannedStep = plan.steps[stepIdx];
        const hasEnough = (invMsg ?? []).some(
          (slot) => slot?.itemId === step.itemId && (slot.qty ?? 0) >= step.count,
        );

        if (hasEnough) {
          log(`Túi đồ đã có sẵn đủ ${step.count} '${step.itemId}'.`);
        } else if (plannedStep?.needsGive || giveAll) {
          // Chỉ /give khi needsGive hoặc người dùng bật cờ giveAll
          checkAbort();
          room.send("chat", { text: `/give ${step.itemId} ${step.count}` });
          usedGive = true;
          const rsn = plannedStep?.reason ?? "Cấp theo tùy chọn giveAll";
          if (!giveReasons.includes(rsn)) giveReasons.push(rsn);
          await new Promise((res) => setTimeout(res, 200));
          checkAbort();
          log(`Đã cấp ${step.count} '${step.itemId}' vào túi đồ (${rsn}).`);
        } else {
          // Săn đồ rơi thật: ưu tiên quái thường dã ngoại không phải trùm thế giới
          const est = estimateDropsRequired(step.itemId, step.count);
          const drops = findDropsFor(step.itemId);
          const monTarget =
            est.bestMonster ??
            drops.find((d) => {
              const m = MONSTER_BY_ID[d.monster];
              return (
                m &&
                !m.boss &&
                d.monster !== "hac_giao" &&
                d.monster !== "yeu_vuong" &&
                d.monster !== "thien_han_vuong" &&
                d.monster !== "thien_lang_vuong" &&
                d.monster !== "huyet_ma_ho_phap" &&
                d.monster !== "huyet_hai_lao_ma"
              );
            })?.monster ??
            drops[0]?.monster;
          if (!monTarget) {
            throw new Error(`Không tìm thấy quái dã ngoại rơi '${step.itemId}'.`);
          }
          log(`Săn quái '${monTarget}' nhặt đủ ${step.count} '${step.itemId}'...`);
          await huntAndCollect({
            monsterKind: monTarget,
            collectItemId: step.itemId,
            targetCount: step.count,
            isCollect: true,
            currentStepIdx: stepIdx,
          });
          log(`Đã thu thập đủ ${step.count} '${step.itemId}' qua rơi thật.`);
        }
      } else if (step.kind === "kill") {
        currentStepDesc = `Hạ gục ${step.count} '${step.monster}'`;
        log(`Săn ${step.count} '${step.monster}'...`);
        await huntAndCollect({
          monsterKind: step.monster,
          targetCount: step.count,
          isCollect: false,
          currentStepIdx: stepIdx,
        });
        log(`Đã hạ đủ ${step.count} '${step.monster}'.`);
      } else if (step.kind === "sit") {
        // Đả tọa đếm giây THẬT: máy chủ tích dt mỗi tick khi meditating, nên phải ngồi yên đủ `seconds` giây thật (thêm buffer cho độ trễ gửi + nhịp tick cuối)
        currentStepDesc = `Đả tọa ${step.seconds} giây`;
        log(`Đả tọa ${step.seconds} giây để tích bước sit...`);
        room.send("meditate", { on: true });
        await new Promise((res) => setTimeout(res, step.seconds * 1000 + 1500));
        checkAbort();
        room.send("meditate", { on: false }); // đứng dậy: dừng tích, count đã ghi giữ nguyên
        await new Promise((res) => setTimeout(res, 200));
        checkAbort();
        log(`Đã đả tọa ${step.seconds} giây.`);
      }

      stepsDone++;
      await new Promise((res) => setTimeout(res, 100));
    }

    // 4. Trả nhiệm vụ: quay về gặp NPC giver
    currentStepDesc = `Quay lại trả nhiệm vụ ở NPC '${q.giver}'`;
    await travelToMap(plan.giverMapId);

    log(`Quay lại gặp NPC '${q.giver}' để trả nhiệm vụ...`);
    await moveTo(
      room,
      giverNpc.x,
      giverNpc.y,
      36,
      currentMapId,
      undefined,
      undefined,
      checkAbort,
      false, // Về trấn trả nhiệm vụ: ưu tiên đường thẳng ngắn nhất để thoát khỏi bãi quái
    );
    checkAbort();

    const meBefore = room.state.players?.get(room.sessionId);
    const lastExp = meBefore?.exp ?? 0;
    // Chụp giá trị NGUYÊN THỦY (primitive copy) TRƯỚC khi trả nhiệm vụ: meBefore là tham chiếu Schema player,
    // sẽ bị mutate tại chỗ khi exp/realm/tier thay đổi → so meAfter.x === meBefore.x SAU đó luôn đúng (cùng
    // instance), làm mất tác dụng kiểm "đột phá cảnh giới reset exp". Ghi lại realm/tier gốc để (a) thoát
    // vòng chờ exp khi đột phá làm p.exp quay về đúng lastExp, (b) so đúng với giá trị gốc.
    const beforeRealm = meBefore?.realm;
    const beforeTier = meBefore?.tier;

    room.send("talk", { npcId: q.giver });
    await new Promise((res) => setTimeout(res, 80));
    checkAbort();
    room.send("questTurnIn", { questId: q.id });

    // Chờ xác nhận nhiệm vụ đã chuyển vào done hoặc dailyDone
    const turnInWait = Date.now();
    let isDone = false;
    const checkDone = () => {
      const qm = questsMsg as QuestsMsg | null;
      if (!qm) return false;
      return (
        qm.done.includes(q.id) ||
        qm.dailyDone.includes(q.id) ||
        !qm.active.some((a) => a.id === q.id)
      );
    };

    while (!isDone) {
      checkAbort();
      if (Date.now() - turnInWait > 4000) {
        throw new Error(
          `Không trả được nhiệm vụ '${q.id}' ở NPC '${q.giver}'. Toast: ${lastToast}`,
        );
      }
      if (checkDone()) {
        isDone = true;
        break;
      }
      await new Promise((res) => setTimeout(res, 60));
    }

    // 5. Xác thực phần thưởng
    const expectedExp = q.rewards.exp ?? 0;
    // Thưởng exp đi đường BẤT ĐỒNG BỘ: nhiệm vụ được đánh dấu done trong sync state (quest state) TRƯỚC khi exp
    // thực sự được credit vào player.exp. Dưới full-suite tải khe này rộng ra → đọc đồng bộ ngay sau checkDone()
    // gặp exp cũ (expGained=0) → flake "kỳ vọng 25, thực tế nhận 0" (A báo, #2031). Chờ exp THAY ĐỔI (hoặc chạm
    // trần expMax của đột phá) TRƯỚC khi đọc, rồi mới so bằng tuyệt đối — răng KHÔNG đổi: game KHÔNG credit exp
    // thì waitFor hết giờ ĐỎ.
    let meAfter: any;
    if (expectedExp > 0) {
      const expDeadline = Date.now() + 5000;
      for (;;) {
        const p = room.state.players?.get(room.sessionId);
        if (
          p &&
          (p.exp !== lastExp ||
            // Đột phá cảnh giới/tầng: exp có thể đã được credit rồi bị reset về đúng lastExp → đừng chờ
            // exp-delta mà thoát ngay khi thấy realm/tier đổi (tránh kẹt vòng chờ tới deadline).
            p.realm !== beforeRealm ||
            p.tier !== beforeTier ||
            (p.exp === p.expMax && lastExp + expectedExp >= p.expMax))
        ) {
          meAfter = p;
          break;
        }
        checkAbort();
        if (Date.now() > expDeadline) {
          throw new Error(`Hết thời gian chờ exp thưởng nhiệm vụ '${q.id}' được credit`);
        }
        await new Promise((res) => setTimeout(res, 60));
      }
    } else {
      meAfter = room.state.players?.get(room.sessionId);
    }
    const expGained = (meAfter?.exp ?? 0) - lastExp;

    // Nếu nhân vật chạm trần expMax chờ đột phá (isLastTier), exp sẽ bị kẹp ở expMax
    const isCappedAtMax =
      meAfter !== undefined &&
      meAfter.exp === meAfter.expMax &&
      lastExp + expectedExp >= meAfter.expMax;

    if (expectedExp > 0 && expGained !== expectedExp && expGained >= 0 && !isCappedAtMax) {
      // Trường hợp đột phá cảnh giới làm reset exp thì bỏ qua kiểm tra chênh lệch đơn giản. Dùng beforeRealm/
      // beforeTier (giá trị gốc chụp trước khi credit) chứ KHÔNG phải meBefore (Schema instance bị mutate tại chỗ).
      if (meAfter?.realm === beforeRealm && meAfter?.tier === beforeTier) {
        throw new Error(
          `Phần thưởng exp không khớp: kỳ vọng ${expectedExp}, thực tế nhận ${expGained}`,
        );
      }
    }

    if (q.rewards.items && q.rewards.items.length > 0) {
      for (const rew of q.rewards.items) {
        const found = invMsg?.some((slot) => slot?.itemId === rew.itemId && slot.qty >= rew.qty);
        if (!found) {
          log(`Cảnh báo: vật phẩm thưởng '${rew.itemId}' x${rew.qty} chưa xuất hiện trong túi.`);
        }
      }
    }

    const durationSec = Math.round((Date.now() - startTime) / 100) / 10;
    log(`Nhiệm vụ '${q.title}' hoàn thành xuất sắc trong ${durationSec}s.`);

    if (room && room.connection.isOpen) {
      try {
        await room.leave(true);
      } catch {
        /* ignore */
      }
    }
    return {
      id: q.id,
      title: q.title,
      giver: q.giver,
      mapId: plan.giverMapId,
      minRealmText,
      success: true,
      durationSec,
      usedGive,
      giveReasons,
      stepsDone: q.steps.length,
      totalSteps: q.steps.length,
    };
  } catch (err: any) {
    if (room && room.connection.isOpen) {
      try {
        await room.leave(true);
      } catch {
        /* ignore */
      }
    }
    const durationSec = Math.round((Date.now() - startTime) / 100) / 10;
    return {
      id: q.id,
      title: q.title,
      giver: q.giver,
      mapId: plan.giverMapId,
      minRealmText,
      success: false,
      durationSec,
      usedGive,
      giveReasons,
      stepsDone,
      totalSteps: q.steps.length,
      error: err?.message ?? String(err),
    };
  }
}

/**
 * Chọn danh sách nhiệm vụ cần đi theo các cờ --quest/--map/--chain/--phu (thuần, KHÔNG cần máy chủ).
 * Mặc định (không cờ) là toàn bộ QUESTS. --phu <mapId> đi việc phụ có giver ở bản đồ đó; --phu all là việc phụ của mọi bản đồ.
 */
export function questsForWalk(options: {
  questId?: string;
  mapId?: string;
  chain?: boolean;
  phu?: string;
}): QuestDef[] {
  if (options.questId) {
    const found = QUEST_BY_ID[options.questId];
    if (!found) throw new Error(`Không tìm thấy nhiệm vụ có ID '${options.questId}'.`);
    return [found];
  }
  if (options.chain) {
    // Chỉ chạy chuỗi chính từ MAIN_QUEST_START qua các mốc tiếp theo
    const chainIds: string[] = [];
    let cur = MAIN_QUEST_START;
    chainIds.push(cur);
    while (true) {
      const next = QUESTS.find((q) => QUEST_PREV[q.id] === cur);
      if (!next) break;
      cur = next.id;
      chainIds.push(cur);
    }
    return chainIds.map((id) => QUEST_BY_ID[id]!).filter(Boolean);
  }
  if (options.mapId) {
    // Cùng luật với listSideQuestsForMap (qua questGiverMapId) để NPC ở bản đồ mặc định KHÔNG bị lệch.
    return QUESTS.filter((q) => questGiverMapId(q) === options.mapId);
  }
  if (options.phu) {
    // --phu <mapId>: chỉ việc phụ có giver ở bản đồ đó; --phu all: việc phụ của mọi bản đồ (xếp theo listSideQuestsForMap)
    return options.phu === "all"
      ? QUEST_MAP_IDS.flatMap((mId) => listSideQuestsForMap(mId))
      : listSideQuestsForMap(options.phu);
  }
  return QUESTS;
}

/** Chạy bộ kiểm thử khả thi toàn bộ hoặc một phần QUESTS trên máy chủ Colyseus thật */
export async function runQuestWalk(options: QuestWalkOptions = {}): Promise<{
  results: QuestWalkResult[];
  allPassed: boolean;
  totalTimeSec: number;
}> {
  const startTime = Date.now();
  const dataDir = options.dataDir ?? mkdtempSync(path.join(os.tmpdir(), "tien-gioi-qw-"));
  if (!existsSync(dataDir)) mkdirSync(dataDir, { recursive: true });
  mkdirSync(path.join(dataDir, "players"), { recursive: true });
  process.env.DATA_DIR = path.join(dataDir, "players");

  const server = new Server({ transport: new WebSocketTransport(), gracefullyShutdown: false });
  defineRooms(server);
  // `listenWithRetry` (không `freePort` rồi `listen` rời: hai tệp song song có thể giành cùng cổng giữa hai bước -> EADDRINUSE, #376); luật cổng 2567 kiểm TRƯỚC mỗi lần nghe
  const port = await listenWithRetry({
    listen: (p) => {
      assertNotProd(p, "quest-walk");
      return server.listen(p);
    },
  });

  const client = new Client(`ws://127.0.0.1:${port}`);

  const questsToRun = questsForWalk(options);

  console.log(`========================================================================`);
  console.log(`  TIÊN GIỚI - QUEST-WALK: BOT KIỂM TRA KHẢ THI NHIỆM VỤ (Issue #757)`);
  console.log(`  Máy chủ Colyseus cổng: ${port} | Số nhiệm vụ kiểm tra: ${questsToRun.length}`);
  console.log(`========================================================================\n`);

  const repeat = Math.max(1, options.repeat ?? 1);
  const results: QuestWalkResult[] = [];
  let allPassed = true;

  interface QuestStats {
    quest: QuestDef;
    runs: QuestWalkResult[];
  }
  const statsMap = new Map<string, QuestStats>();

  for (let r = 0; r < repeat; r++) {
    if (repeat > 1) {
      console.log(`\n--- LƯỢT CHẠY ${r + 1}/${repeat} ---`);
    }
    for (let i = 0; i < questsToRun.length; i++) {
      const q = questsToRun[i];
      const prefix = repeat > 1 ? `[Lượt ${r + 1}/${repeat}] ` : "";
      console.log(`${prefix}[${i + 1}/${questsToRun.length}] Kiểm tra '${q.title}' (${q.id})...`);
      const res = await walkSingleQuest(client, q, options);
      if (r === 0) {
        results.push(res);
      } else {
        const existingIdx = results.findIndex((item) => item.id === q.id);
        if (existingIdx >= 0) results[existingIdx] = res;
      }

      let st = statsMap.get(q.id);
      if (!st) {
        st = { quest: q, runs: [] };
        statsMap.set(q.id, st);
      }
      st.runs.push(res);

      if (!res.success) allPassed = false;

      const statusBadge = res.success ? "✓ THÀNH CÔNG" : "✗ THẤT BẠI";
      const giveBadge = res.usedGive ? ` (Cấp đồ: ${res.giveReasons.join(", ")})` : "";
      console.log(`  => ${statusBadge} sau ${res.durationSec}s${giveBadge}`);
      if (res.error) console.log(`     Lỗi: ${res.error}`);
    }
  }

  await server.gracefullyShutdown(false);
  try {
    rmSync(dataDir, { recursive: true, force: true });
  } catch {
    /* ignore */
  }

  const totalTimeSec = Math.round((Date.now() - startTime) / 100) / 10;

  // In bảng báo cáo tổng kết dạng Markdown
  console.log(`\n============================ BẢNG BÁO CÁO KẾT QUẢ ============================`);
  if (repeat > 1) {
    console.log(
      `| STT | Mã | Tên nhiệm vụ | Bản đồ | Bậc yêu cầu | Tỉ lệ ĐẠT | Đánh giá | Thời gian TB | Chi tiết các lần |`,
    );
    console.log(
      `| --- | -- | ------------ | ------ | ----------- | :-------: | :------: | :----------: | ---------------- |`,
    );
    let idx = 0;
    statsMap.forEach((st, qId) => {
      idx++;
      const stt = String(idx).padStart(3, " ");
      const passed = st.runs.filter((x) => x.success).length;
      let evalText = "✗ ĐỎ";
      if (passed === repeat) evalText = "✓ ĐẠT ổn định";
      else if (passed > 0) evalText = "⚠ CHẬP CHỜN";

      const avgTime =
        Math.round((st.runs.reduce((acc, cur) => acc + cur.durationSec, 0) / repeat) * 10) / 10;
      const detail = st.runs
        .map((x, runIdx) => `#${runIdx + 1}: ${x.success ? "✓" : "✗"} (${x.durationSec}s)`)
        .join("; ");
      console.log(
        `| ${stt} | \`${qId}\` | ${st.quest.title} | ${st.runs[0].mapId} | ${st.runs[0].minRealmText} | ${passed}/${repeat} | **${evalText}** | ${avgTime}s | ${detail} |`,
      );
    });
  } else {
    console.log(
      `| STT | Mã | Tên nhiệm vụ | Bản đồ | NPC giao | Cảnh giới | Kết quả | Thời gian | Cấp đồ (/give) |`,
    );
    console.log(
      `| --- | -- | ------------ | ------ | -------- | --------- | ------- | --------- | -------------- |`,
    );
    results.forEach((r, idx) => {
      const stt = String(idx + 1).padStart(3, " ");
      const status = r.success ? "✓ ĐẠT" : "**✗ ĐỎ**";
      const give = r.usedGive ? `Có (${r.giveReasons.join("; ")})` : "Không";
      console.log(
        `| ${stt} | \`${r.id}\` | ${r.title} | ${r.mapId} | ${r.giver} | ${r.minRealmText} | ${status} | ${r.durationSec}s | ${give} |`,
      );
    });
  }
  console.log(`==============================================================================`);
  if (repeat > 1) {
    let stableCount = 0;
    let flakyCount = 0;
    let failCount = 0;
    statsMap.forEach((st) => {
      const p = st.runs.filter((x) => x.success).length;
      if (p === repeat) stableCount++;
      else if (p > 0) flakyCount++;
      else failCount++;
    });
    console.log(
      `Tổng số nhiệm vụ: ${statsMap.size} | ĐẠT ổn định: ${stableCount} | CHẬP CHỜN: ${flakyCount} | ĐỎ: ${failCount} | Lượt lặp: ${repeat} | Tổng thời gian: ${totalTimeSec}s\n`,
    );
  } else {
    console.log(
      `Tổng số: ${results.length} | Thành công: ${results.filter((r) => r.success).length} | Thất bại: ${results.filter((r) => !r.success).length} | Tổng thời gian: ${totalTimeSec}s\n`,
    );
  }

  const failedQuests = results.filter((r) => !r.success);
  if (failedQuests.length > 0) {
    console.log(`DANH SÁCH NHIỆM VỤ THẤT BẠI (${failedQuests.length}):`);
    failedQuests.forEach((f) => {
      console.log(`  - [${f.id}] '${f.title}': ${f.error}`);
    });
    console.log("");
  } else {
    console.log(
      `✓ TẤT CẢ ${results.length} NHIỆM VỤ ĐÃ KIỂM TRA ĐỀU ĐẠT TÍNH KHẢ THI TRÊN MÁY CHỦ THẬT.\n`,
    );
  }

  return { results, allPassed, totalTimeSec };
}

// Chạy trực tiếp qua CLI
const isDirectCli =
  process.argv[1] && path.resolve(process.argv[1]) === path.resolve(fileURLToPath(import.meta.url));
if (isDirectCli) {
  const args = process.argv.slice(2);
  const questArg = args.find((a) => a.startsWith("--quest="))?.split("=")[1];
  const mapArg = args.find((a) => a.startsWith("--map="))?.split("=")[1];
  const chain = args.includes("--chain");
  const giveAll = args.includes("--give-all");
  const phuArg = args.find((a) => a.startsWith("--phu="))?.split("=")[1];
  if (phuArg !== undefined && phuArg !== "all" && !QUEST_MAP_IDS.includes(phuArg)) {
    console.error(
      `Lỗi: Tham số --phu phải là 'all' hoặc id bản đồ hợp lệ (nhận '${phuArg}'). Bản đồ hợp lệ: ${QUEST_MAP_IDS.join(", ")}.`,
    );
    process.exit(2);
  }
  // --map và --phu đều chọn tập nhiệm vụ theo bản đồ nhưng lệch luật (phu = việc PHỤ, map = TẤT CẢ); cùng lúc thì một bên bị bỏ im. Từ chối rõ.
  if (mapArg !== undefined && phuArg !== undefined) {
    console.error(
      `Lỗi: --map và --phu không dùng chung (một bên sẽ bị bỏ qua). Chọn MỘT trong hai.`,
    );
    process.exit(2);
  }
  const timeoutArg = args.find((a) => a.startsWith("--timeout="))?.split("=")[1];
  const timeoutSec = timeoutArg ? Number(timeoutArg) : 60;
  const repeatArg = args.find((a) => a.startsWith("--repeat="))?.split("=")[1];
  let repeat = 1;
  if (repeatArg !== undefined) {
    const parsed = Number(repeatArg);
    if (!Number.isFinite(parsed) || parsed < 1 || !Number.isInteger(parsed)) {
      console.error(
        `Lỗi: Tham số --repeat phải là số nguyên dương hợp lệ (nhận '${repeatArg}').\nCách dùng: npm run quest-walk -w server -- --quest=<id> --repeat=5`,
      );
      process.exit(2);
    }
    repeat = parsed;
  }

  runQuestWalk({
    questId: questArg,
    mapId: mapArg,
    chain,
    phu: phuArg,
    giveAll,
    timeoutSec,
    repeat,
  })
    .then(({ allPassed }) => {
      process.exit(allPassed ? 0 : 1);
    })
    .catch((err) => {
      console.error("Lỗi quest-walk:", err);
      process.exit(1);
    });
}
