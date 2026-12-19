// Kế hoạch phân vai và gieo nhân vật cho thử tải dài (soak.ts). Tách ra khỏi soak.ts để kiểm bằng test đơn vị.
//
// Mặc định (không bật --m7) soak giữ y hệt trước đây: 100 bot Luyện Khí tầng 5 / 9, KHÔNG có sổ chiêu, nên không đo gì về chiêu thức,
// trạng thái, đạn, tinh anh hay Nguyên Anh. Bật `--m7` thì:
// - ~20 % số bot là Nguyên Anh (tầng 0..2) đứng săn ở Hàn Vân Lĩnh (vai "na"), mỗi người một bộ bốn ô chiêu rải đều để CẢ 6 chiêu Nguyên Anh
//   đợt 2 đều có người dùng (chiêu có `reqTier` thì chỉ bot đủ bậc mới được gắn: `skillReqMet`, giống lúc server kiểm `cast`);
// - các bot "hunt" còn lại là Trúc Cơ / Kim Đan xen kẽ, có sổ chiêu rải đều qua 12 chiêu đợt 1 mở cho họ;
// - vai khác (trấn, cổng, bí cảnh, PK, tông môn) giữ nguyên như cũ.
import { mkdirSync } from "node:fs";
import {
  HAN_VAN_ID,
  MAPS,
  REALMS,
  SKILLS_M7,
  SKILL_MAX_LEVEL,
  skillReqMet,
  slotOpen,
  LEARNABLE_SLOTS,
  type GameMap,
  type MapDef,
  type SkillBook,
  type SkillDef,
  DEFAULT_MAP_ID,
  getMap,
} from "@tien-gioi/shared";
import { seedBotSaveFile } from "./bots";

export type SoakRole = "hunt" | "crowd" | "travel" | "dungeon" | "duel" | "sect" | "na";

/** Cảnh giới Nguyên Anh (chỉ số trong `REALMS`) */
export const NGUYEN_ANH_REALM = 4;

/**
 * Các chiêu Nguyên Anh (`reqRealm` >= 4): lấy từ bảng chiêu của `shared/` để thêm chiêu Nguyên Anh mới thì soak `--m7` tự đòi
 * chiêu đó cũng phải được thi triển (không chép tay danh sách).
 */
export const NGUYEN_ANH_SKILL_IDS: readonly string[] = SKILLS_M7.filter(
  (s) => s.reqRealm >= NGUYEN_ANH_REALM,
).map((s) => s.id);

/** Mọi chiêu của game (18 chiêu hiện nay): mục tiêu "càng nhiều chiêu được thi triển càng tốt" */
export const ALL_SKILL_IDS: readonly string[] = SKILLS_M7.map((s) => s.id);

/** Tỉ lệ bot Nguyên Anh mặc định khi bật `--m7` */
export const DEFAULT_NA_RATIO = 0.2;

/** Bậc của bot Nguyên Anh lần lượt: tầng 2 trước để HAI bot đầu đã phủ đủ 6 chiêu (chiêu cần bậc 1 / 2 chỉ gắn được cho bot đủ bậc) */
export const NA_TIER_ORDER: readonly number[] = [2, 1, 0];

/** Số bot Nguyên Anh theo tỉ lệ: ít nhất 2 (đủ phủ 6 chiêu) khi có đủ chỗ, không vượt quá tổng số bot */
export function soakNaCount(bots: number, naRatio: number): number {
  if (!Number.isFinite(bots) || bots <= 0) return 0;
  const want = Math.round(bots * (Number.isFinite(naRatio) ? naRatio : DEFAULT_NA_RATIO));
  return Math.min(bots, Math.max(Math.min(2, bots), want));
}

/**
 * Phân vai cho `bots` bot. `naCount` bot Nguyên Anh (vai "na") xếp CUỐI, phần còn lại chia theo tỉ lệ cũ (30 % săn, 20 % trấn, 10 % cổng,
 * 16 % bí cảnh theo nhóm 4, 12 % PK theo cặp, phần dư là tông môn). `naCount = 0` cho đúng bảng cũ (100 bot: 30 / 20 / 10 / 16 / 12 / 12).
 * Mảng trả về có thể dài hơn `bots` ở số bot rất nhỏ (như trước đây: mỗi vai tối thiểu 1 bot); người gọi chỉ đọc `[0, bots)`.
 */
export function allocateSoakRoles(bots: number, naCount = 0): SoakRole[] {
  const na = Math.max(0, Math.min(Math.floor(naCount), bots));
  const rest = bots - na;
  const countHunt = Math.max(1, Math.round(rest * 0.3));
  const countCrowd = Math.max(1, Math.round(rest * 0.2));
  const countTravel = Math.max(1, Math.round(rest * 0.1));
  const countDungeon = Math.max(0, Math.floor((rest * 0.16) / 4) * 4);
  const countDuel = Math.max(0, Math.floor((rest * 0.12) / 2) * 2);
  const countSect = Math.max(
    0,
    rest - (countHunt + countCrowd + countTravel + countDungeon + countDuel),
  );

  const roles: SoakRole[] = [];
  const push = (role: SoakRole, n: number) => {
    for (let i = 0; i < n; i++) roles.push(role);
  };
  push("hunt", countHunt);
  push("crowd", countCrowd);
  push("travel", countTravel);
  push("dungeon", countDungeon);
  push("duel", countDuel);
  push("sect", countSect);
  while (roles.length < rest) roles.push("hunt");
  // Vai "na" xếp sau cùng để chỉ số các nhóm bí cảnh / PK / tông môn (tính theo chỉ số bot) không bị xô lệch
  const head = roles.slice(0, Math.max(rest, 0));
  const overflow = roles.slice(Math.max(rest, 0));
  return [...head, ...Array.from({ length: na }, () => "na" as const), ...overflow];
}

/** Kế hoạch gieo MỘT bot khi bật `--m7` (bot vai khác: `null`, gieo như cũ) */
export interface M7BotPlan {
  realm: number;
  tier: number;
  /** Bản đồ xuất phát: "na" ở Hàn Vân Lĩnh, "hunt" ở Lạc Hà Trấn như cũ */
  mapId: string;
  skills: SkillBook;
}

/** Số ô chiêu đã mở ở cảnh giới `realm` (ô mở theo thứ tự nên đếm là đủ) */
function openSlotCount(realm: number): number {
  return LEARNABLE_SLOTS.filter((s) => slotOpen(s, realm)).length;
}

/**
 * Chọn `n` chiêu cho một bot từ các chiêu nó đủ cảnh giới / bậc dùng: ưu tiên chiêu ÍT người được gắn nhất (`usage`) để chiêu nào cũng có chủ.
 * Bot Nguyên Anh xét thêm "chiêu Nguyên Anh trước" để cả bốn ô đều là chiêu đợt 2 khi đủ bậc; ngang nhau thì chiêu cần bậc cao hơn trước, rồi thứ tự bảng.
 */
function pickSkills(
  pool: readonly SkillDef[],
  n: number,
  usage: Map<string, number>,
  naFirst: boolean,
): SkillDef[] {
  const order = new Map(SKILLS_M7.map((s, i) => [s.id, i]));
  const used = (s: SkillDef) => usage.get(s.id) ?? 0;
  const sorted = [...pool].sort((a, b) => {
    if (naFirst && a.reqRealm !== b.reqRealm) return b.reqRealm - a.reqRealm;
    return (
      used(a) - used(b) ||
      b.reqRealm - a.reqRealm ||
      b.reqTier - a.reqTier ||
      (order.get(a.id) ?? 0) - (order.get(b.id) ?? 0)
    );
  });
  return sorted.slice(0, n);
}

/**
 * Kế hoạch cảnh giới / bậc / sổ chiêu của từng bot (theo chỉ số 0-based của `roles`). Thuần và tất định: cùng đầu vào cho cùng kết quả,
 * không dùng ngẫu nhiên (hai lần soak so được với nhau).
 */
export function planM7Bots(roles: readonly SoakRole[], bots: number): (M7BotPlan | null)[] {
  const usage = new Map<string, number>();
  const plans: (M7BotPlan | null)[] = [];
  let naOrdinal = 0;
  let huntOrdinal = 0;
  for (let i = 0; i < bots; i++) {
    const role = roles[i];
    if (role !== "na" && role !== "hunt") {
      plans.push(null);
      continue;
    }
    const isNa = role === "na";
    const realm = isNa ? NGUYEN_ANH_REALM : huntOrdinal % 2 === 0 ? 2 : 3;
    const tiers = REALMS[realm].tiers.length;
    const tier = isNa
      ? NA_TIER_ORDER[naOrdinal % NA_TIER_ORDER.length] % tiers
      : huntOrdinal % tiers;
    const ordinal = isNa ? naOrdinal++ : huntOrdinal++;

    const pool = SKILLS_M7.filter((s) => skillReqMet(s, realm, tier));
    const picked = pickSkills(pool, openSlotCount(realm), usage, isNa);
    const skills: SkillBook = { learned: {}, slots: ["", "", "", ""] };
    picked.forEach((def, j) => {
      skills.learned[def.id] = 1 + ((ordinal + j) % SKILL_MAX_LEVEL);
      skills.slots[j] = def.id;
      usage.set(def.id, (usage.get(def.id) ?? 0) + 1);
    });
    plans.push({ realm, tier, mapId: isNa ? HAN_VAN_ID : getMap(DEFAULT_MAP_ID)!.def.id, skills });
  }
  return plans;
}

/** Số bot theo cảnh giới theo kế hoạch gieo (bot vai khác: Luyện Khí = 1 như cũ) */
export function countRealms(plans: readonly (M7BotPlan | null)[]): Record<number, number> {
  const out: Record<number, number> = {};
  for (const p of plans) {
    const r = p?.realm ?? 1;
    out[r] = (out[r] ?? 0) + 1;
  }
  return out;
}

/** Các chiêu có mặt ở ít nhất một ô chiêu trong kế hoạch (để kiểm "kế hoạch phủ đủ chiêu") */
export function slottedSkillIds(plans: readonly (M7BotPlan | null)[]): Set<string> {
  const out = new Set<string>();
  for (const p of plans) {
    for (const id of p?.skills.slots ?? []) if (id) out.add(id);
  }
  return out;
}

export interface SeedSoakBotOptions {
  name: string;
  secret: string;
  x: number;
  y: number;
  /** Bản đồ / cảnh giới / bậc / sổ chiêu mặc định khi không có kế hoạch M7 (Luyện Khí, không sổ chiêu như cũ) */
  baseRealm: number;
  baseTier: number;
  baseMapId: string;
  coin: number;
  dir: string;
  plan: M7BotPlan | null;
}

export interface TravelAssignment {
  /** Bản đồ xuất phát của bot `travel`. */
  mapId: string;
  /** Cổng xuất phát trên `mapId` (bot đứng tại `portal.spawn` trong khu an toàn quanh cổng và qua lại cặp `mapId <-> toMapId`). */
  portalId: string;
  /** Bản đồ đích của cổng `portalId`. */
  toMapId: string;
}

function edgeKeyOf(a: string, b: string): string {
  return a < b ? `${a}|${b}` : `${b}|${a}`;
}

/**
 * Xây tập cạnh phủ tối thiểu (edge cover) trên đồ thị cổng của `maps`:
 * mỗi bot `travel` chỉ cần đi qua lại ĐÚNG MỘT cổng gần nhất giữa `mapId <-> toMapId` (luôn nằm trong khu an toàn quanh cổng,
 * không băng ngang bản đồ cảnh giới cao dễ gục), nên mỗi bot phủ được 2 bản đồ.
 * - Bước 1: mọi bản đồ lá (bậc 1) bắt buộc lấy cạnh duy nhất nối với nó.
 * - Bước 2: chọn các cạnh nối 2 bản đồ đều chưa được phủ (1 bot phủ thêm 2 bản đồ).
 * - Bước 3: nếu còn bản đồ đơn lẻ chưa phủ, lấy 1 cạnh kề nó.
 * Với cây 15 bản đồ hiện tại (`MAPS`), tập phủ tối thiểu gồm đúng 8 cạnh -> vừa khít `countTravel = 8` của 100 bot `--m7` (#2302).
 */
export function buildTravelEdgeCover(maps: readonly MapDef[] = MAPS): TravelAssignment[] {
  const validIds = new Set(maps.map((m) => m.id));
  const uniqueEdges: TravelAssignment[] = [];
  const seenEdge = new Set<string>();
  const adj = new Map<string, TravelAssignment[]>();

  for (const m of maps) {
    adj.set(m.id, []);
  }
  for (const m of maps) {
    for (const p of m.portals ?? []) {
      if (!validIds.has(p.toMap) || p.toMap === m.id) continue;
      const directed: TravelAssignment = { mapId: m.id, portalId: p.id, toMapId: p.toMap };
      adj.get(m.id)!.push(directed);
      const key = edgeKeyOf(m.id, p.toMap);
      if (!seenEdge.has(key)) {
        seenEdge.add(key);
        uniqueEdges.push(directed);
      }
    }
  }

  const covered = new Set<string>();
  const chosenKeys = new Set<string>();
  const cover: TravelAssignment[] = [];
  const pick = (edge: TravelAssignment) => {
    const key = edgeKeyOf(edge.mapId, edge.toMapId);
    if (chosenKeys.has(key)) return;
    chosenKeys.add(key);
    cover.push(edge);
    covered.add(edge.mapId);
    covered.add(edge.toMapId);
  };

  // Bước 1: mọi đỉnh lá (bậc 1) bắt buộc phải chọn cạnh duy nhất kề nó
  for (const m of maps) {
    const edges = adj.get(m.id) ?? [];
    if (edges.length === 1 && !covered.has(m.id)) {
      pick(edges[0]!);
    }
  }
  // Bước 2: cạnh nối hai đỉnh đều chưa phủ
  for (const e of uniqueEdges) {
    if (!covered.has(e.mapId) && !covered.has(e.toMapId)) {
      pick(e);
    }
  }
  // Bước 3: đỉnh đơn lẻ còn chưa phủ
  for (const m of maps) {
    if (covered.has(m.id)) continue;
    const first = adj.get(m.id)?.[0];
    if (first) pick(first);
  }
  return cover;
}

/**
 * Phân bổ cặp cổng xuất phát cho mọi bot vai `"travel"` (theo chỉ số bot 1-based `1..bots`) mà KHÔNG đổi số bot của `allocateSoakRoles`:
 * - `cover.length` bot đầu nhận trọn tập cạnh phủ tối thiểu `buildTravelEdgeCover(maps)` để phủ toàn bộ bản đồ.
 * - Các bot `travel` dư (ví dụ 10 bot khi không `--m7` so với 8 cạnh phủ) nhận tiếp các cạnh còn lại chưa nằm trong `cover`, rồi xoay vòng.
 */
export function planTravelAssignments(
  roles: readonly SoakRole[],
  bots: number,
  maps: readonly MapDef[] = MAPS,
): Map<number, TravelAssignment> {
  const cover = buildTravelEdgeCover(maps);
  const validIds = new Set(maps.map((m) => m.id));
  const coverKeys = new Set(cover.map((e) => edgeKeyOf(e.mapId, e.toMapId)));
  const extras: TravelAssignment[] = [];
  const seen = new Set(coverKeys);
  for (const m of maps) {
    for (const p of m.portals ?? []) {
      if (!validIds.has(p.toMap) || p.toMap === m.id) continue;
      const key = edgeKeyOf(m.id, p.toMap);
      if (seen.has(key)) continue;
      seen.add(key);
      extras.push({ mapId: m.id, portalId: p.id, toMapId: p.toMap });
    }
  }
  const ordered = [...cover, ...extras];
  const out = new Map<number, TravelAssignment>();
  if (ordered.length === 0) return out;

  let travelOrdinal = 0;
  for (let i = 1; i <= bots; i++) {
    if (roles[i - 1] !== "travel") continue;
    out.set(i, ordered[travelOrdinal % ordered.length]!);
    travelOrdinal++;
  }
  return out;
}

/** Tập bản đồ (cả hai đầu cổng) được bao phủ bởi kế hoạch `travel`. */
export function coveredTravelMaps(assignments: ReadonlyMap<number, TravelAssignment>): Set<string> {
  const out = new Set<string>();
  for (const a of assignments.values()) {
    out.add(a.mapId);
    out.add(a.toMapId);
  }
  return out;
}

/**
 * Chọn đúng cổng xuất phát của bot `travel` theo kế hoạch `assign` (rút từ `soak.ts` để test đơn vị khoá dòng nối, theo góp ý của A ở #2307).
 * Chỉ rơi về `map.portals[0]` khi không có `assign` hoặc `portalId` không có trên `map`.
 */
export function travelStartPortal(
  map: GameMap,
  assign?: TravelAssignment,
): GameMap["portals"][number] | undefined {
  if (assign) {
    const matched = map.portals.find((p) => p.id === assign.portalId);
    if (matched) return matched;
  }
  return map.portals[0];
}

/**
 * Danh sách bản đồ thuộc `maps` chưa có lượt qua cổng nào khi phiên soak chạy đủ lâu (`durationSec >= 45`).
 * Phiên ngắn (< 45 s) trả mảng rỗng để tránh cảnh báo sớm.
 */
export function missingTravelMaps(
  mapVisits: ReadonlyMap<string, number>,
  durationSec: number,
  maps: readonly MapDef[] = MAPS,
): string[] {
  if (durationSec < 45) return [];
  return maps.filter((m) => (mapVisits.get(m.id) ?? 0) === 0).map((m) => m.id);
}

/** Cảnh giới & bậc hợp lệ cho nhóm bot săn trùm `--boss` ở Hắc Phong Cốc (Kim Đan Hậu kỳ: `realm 3`, `tier 2`, sửa lỗi cũ `baseTier: 5` vượt biên `0..2`, #2308). */
export const BOSS_HUNTER_REALM = 3;
export const BOSS_HUNTER_TIER = REALMS[BOSS_HUNTER_REALM].tiers.length - 1;

/** Điểm nghỉ an toàn của bot săn trùm: phía nam cổng bắc Hắc Phong Cốc (trong vùng an toàn bán kính 192 px của cổng bắc). */
export const BOSS_HUNTER_SAFE_SPOT = { x: 2080, y: 220, r: 80 } as const;

/** Túi đan hồi huyết gieo sẵn cho mỗi bot săn trùm (không mua từ ví -> không đổi bảo toàn Linh thạch, đủ stack hợp lệ qua `kiem-save`, #2308). */
export const BOSS_HUNTER_POTIONS: readonly { itemId: string; qty: number }[] = [
  { itemId: "dai_hoi_huyet_dan", qty: 20 },
  { itemId: "hoi_huyet_dan", qty: 20 },
];

export interface BossHunterSeedConfig {
  baseRealm: number;
  baseTier: number;
  plan: M7BotPlan | null;
  potions: readonly { itemId: string; qty: number }[];
}

/** Cấu hình gieo một bot săn trùm `--boss`: đảm bảo cảnh giới / bậc hợp lệ và có túi đan hồi huyết (#2308). */
export function bossHunterSeedConfig(
  rawPlan: M7BotPlan | null | undefined,
  mapId: string,
): BossHunterSeedConfig {
  return {
    baseRealm: BOSS_HUNTER_REALM,
    baseTier: BOSS_HUNTER_TIER,
    plan: rawPlan ? { ...rawPlan, realm: BOSS_HUNTER_REALM, tier: BOSS_HUNTER_TIER, mapId } : null,
    potions: BOSS_HUNTER_POTIONS,
  };
}

/**
 * Khi đuổi mục tiêu ở xa và đoạn thẳng bị cây / đá chặn: CẢ bot Nguyên Anh (`na`) LẪN bot săn trùm (`bossHunt`)
 * đều cần đi vòng bằng BFS `pathToPortal`, không đâm đầu vào vật cản giữa vùng nguy hiểm (#2308).
 * Nhận thunk `isSegmentClear` để ngắt sớm, không tính `segmentClear` vô ích cho bot thường mỗi nhịp.
 */
export function needsBfsPath(
  isNaHunter: boolean,
  isBossHunter: boolean,
  isSegmentClear: () => boolean,
): boolean {
  if (!isNaHunter && !isBossHunter) return false;
  return !isSegmentClear();
}

/**
 * Ghi tệp lưu của một bot soak. Có kế hoạch M7 thì dùng cảnh giới / bậc / bản đồ / sổ chiêu của kế hoạch; không thì như cũ.
 * MỘT chỗ ghi để test đơn vị đọc lại đúng tệp mà soak thật gieo (đột biến bỏ sổ chiêu ở đây làm test đỏ).
 */
export function seedSoakBot(o: SeedSoakBotOptions): void {
  mkdirSync(o.dir, { recursive: true });
  seedBotSaveFile(
    o.name,
    o.secret,
    o.x,
    o.y,
    o.plan?.realm ?? o.baseRealm,
    o.plan?.tier ?? o.baseTier,
    o.plan?.mapId ?? o.baseMapId,
    undefined,
    o.coin,
    o.dir,
    o.plan?.skills,
  );
}
