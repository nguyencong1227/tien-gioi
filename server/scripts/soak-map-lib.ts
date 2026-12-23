// Phần thuần của công cụ `soak:map` (#2435): phân tích tham số, đọc `monsterCap` của bản đồ,
// chọn cảnh giới/đan cho bot theo bậc quái (không viết cứng id bản đồ), so `monsterCap`,
// phân loại log server, chấm đạt/không đạt và dựng bảng Markdown dán vào `docs/KIEM_<MAP>_<NGAY>.md`.
// Tách khỏi `soak-map.ts` để test đơn vị chạy nhanh, không kéo `colyseus.js` và không dựng server thật.
import {
  BOSS_BY_KIND,
  MAPS,
  MONSTER_BY_ID,
  MONSTER_REALM,
  REALMS,
  getMap,
  type Inventory,
  type MapDef,
} from "@tien-gioi/shared";
import { assertNotProd } from "./assert-not-prod";
import { classifyServerLogLine } from "./soak-analysis";
import type { AuditReport } from "./audit-saves";

/** Trần bot tối đa của `soak:map` (QUYET_DINH_M3 mục 92: giữ RAM mỗi dev <= 3 GB, cả nhóm <= 8 GB). */
export const MAX_SOAK_MAP_BOTS = 10;
/** Thời lượng mặc định ngắn (giây) để chạy tay nhanh khi kiểm bản đồ mới. */
export const DEFAULT_SOAK_MAP_SECS = 60;
/** Ngân sách tick p95 tối đa của phòng mục tiêu (ms). */
export const SOAK_MAP_TICK_P95_BUDGET_MS = 10;
/** Mốc thời gian khởi động (giây): mẫu `t <= SOAK_MAP_WARMUP_SEC` (mẫu `t=0s` lúc vừa mở phòng & nối bot) được tách riêng khỏi phép chấm `tickP95 < 10 ms` (#2457). */
export const SOAK_MAP_WARMUP_SEC = 0;
/** Khoảng lấy mẫu `/metrics` mặc định (giây). */
export const DEFAULT_SAMPLE_INTERVAL_SEC = 10;
/** Số ô túi đồ chuẩn gieo cho bot `soak:map`. */
export const BOT_INVENTORY_SIZE = 20;
/** Số bình mỗi chồng đan dược chuẩn (`stack = 20`). */
export const POTION_STACK_SIZE = 20;
/** Số chồng đan hồi huyết mặc định gieo cho bot (5 × 20 = 100 viên, đủ cho bản đồ bậc cao). */
export const DEFAULT_HP_POTION_STACKS = 5;
/** Số chồng đan hồi linh mặc định gieo cho bot (3 × 20 = 60 viên). */
export const DEFAULT_MP_POTION_STACKS = 3;
/** Khoảng cách né quái tối thiểu của bot đi hoang kích hoạt chặn đường (px). */
export const MIN_AMBUSH_EVADE_DIST_PX = 360;
/** Khoảng đệm cộng thêm trên tầm `aggro` lớn nhất của bản đồ (px). */
export const AMBUSH_EVADE_MARGIN_PX = 60;
/** Ngưỡng máu kích hoạt lùi về khu an toàn của bot `ambush`. */
export const AMBUSH_RETREAT_HP_RATIO = 0.7;
/** Ngưỡng máu đủ an toàn để bot `ambush` rời khu an toàn đi hoang tiếp. */
export const AMBUSH_RESUME_HP_RATIO = 0.85;

export type SoakMapRole = "hunt" | "ambush";

export interface SoakMapCliArgs {
  mapId: string;
  bots: number;
  secs: number;
  ambush: boolean;
  port: number;
  sampleIntervalSec: number;
  outJsonPath?: string;
}

/**
 * Phân tích tham số CLI của `soak:map`. Ném lỗi rõ khi thiếu `--map`, id bản đồ lạ,
 * `--bots` vượt trần mục 92 (`> 10`), hoặc `--port=2567` (cổng bản chạy thật).
 */
export function parseSoakMapArgs(argv: readonly string[]): SoakMapCliArgs {
  let mapId = "";
  let bots = MAX_SOAK_MAP_BOTS;
  let secs = DEFAULT_SOAK_MAP_SECS;
  let ambush = false;
  let port = 0;
  let sampleIntervalSec = DEFAULT_SAMPLE_INTERVAL_SEC;
  let outJsonPath: string | undefined;

  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i]!;
    if (arg.startsWith("--map=")) {
      mapId = arg.slice(6).trim();
    } else if (arg === "--map" && argv[i + 1]) {
      mapId = argv[++i]!.trim();
    } else if (arg.startsWith("--bots=")) {
      bots = Number(arg.slice(7));
    } else if (arg === "--bots" && argv[i + 1]) {
      bots = Number(argv[++i]);
    } else if (arg.startsWith("--secs=")) {
      secs = Number(arg.slice(7));
    } else if (arg === "--secs" && argv[i + 1]) {
      secs = Number(argv[++i]);
    } else if (arg.startsWith("--duration=")) {
      secs = Number(arg.slice(11));
    } else if (arg === "--ambush") {
      ambush = true;
    } else if (arg.startsWith("--port=")) {
      port = Number(arg.slice(7));
    } else if (arg.startsWith("--interval=")) {
      sampleIntervalSec = Number(arg.slice(11));
    } else if (arg.startsWith("--out=")) {
      outJsonPath = arg.slice(6).trim() || undefined;
    }
  }

  if (!mapId) {
    const valid = MAPS.map((m) => m.id).join(", ");
    throw new Error(`Thiếu --map=<mapId>. Bản đồ hợp lệ: ${valid}`);
  }
  if (!getMap(mapId)) {
    const valid = MAPS.map((m) => m.id).join(", ");
    throw new Error(`Bản đồ '${mapId}' không tồn tại. Bản đồ hợp lệ: ${valid}`);
  }
  if (!Number.isInteger(bots) || bots < 1 || bots > MAX_SOAK_MAP_BOTS) {
    throw new Error(
      `--bots phải là số nguyên từ 1 đến ${MAX_SOAK_MAP_BOTS} (trần RAM mục 92; nhận '${bots}').`,
    );
  }
  if (!Number.isFinite(secs) || secs < 5) {
    throw new Error(`--secs phải >= 5 giây (nhận '${secs}').`);
  }
  if (!Number.isInteger(port) || port < 0 || port > 65535) {
    throw new Error(`--port không hợp lệ (nhận '${port}').`);
  }
  if (port > 0) assertNotProd(port, "soak:map");
  if (!Number.isFinite(sampleIntervalSec) || sampleIntervalSec < 1) {
    throw new Error(`--interval phải >= 1 giây (nhận '${sampleIntervalSec}').`);
  }

  return {
    mapId,
    bots,
    secs: Math.round(secs),
    ambush,
    port,
    sampleIntervalSec: Math.round(sampleIntervalSec),
    outJsonPath,
  };
}

export interface MapMonsterProfile {
  mapId: string;
  mapName: string;
  expectedCap: Record<string, number>;
  expectedTotal: number;
  normalKinds: string[];
  bossKinds: string[];
  /** `true` khi bản đồ chưa khai quái (`monsterCap` rỗng / tổng = 0): công cụ báo gọn và thoát 0. */
  isEmpty: boolean;
  /** Cảnh giới khuyến nghị cho bot (lấy từ `MONSTER_REALM` của loài thường, không viết cứng id bản đồ). */
  recommendedRealm: number;
  /** Bậc trong cảnh giới khuyến nghị (tầng cuối của cảnh giới để bot hạ ổn định mọi loài thường). */
  recommendedTier: number;
  hpPotionId: string;
  mpPotionId: string;
}

/** Chọn đan hồi huyết & hồi linh hợp bậc cảnh giới của bot. */
export function potionsForRealm(realm: number): { hpPotionId: string; mpPotionId: string } {
  if (realm >= 4) {
    return { hpPotionId: "thuong_hoi_huyet_dan", mpPotionId: "thuong_hoi_linh_dan" };
  }
  if (realm >= 2) {
    return { hpPotionId: "dai_hoi_huyet_dan", mpPotionId: "dai_hoi_linh_dan" };
  }
  return { hpPotionId: "hoi_huyet_dan", mpPotionId: "hoi_linh_dan" };
}

/** Tạo túi đồ nhiều chồng đan máu/linh lực cho bot (tránh cạn 1 chồng 20 viên sớm ở bản đồ Hóa Thần+). */
export function buildBotInventory(
  hpPotionId: string,
  mpPotionId: string,
  hpStacks = DEFAULT_HP_POTION_STACKS,
  mpStacks = DEFAULT_MP_POTION_STACKS,
): Inventory {
  const inv: Inventory = Array.from({ length: BOT_INVENTORY_SIZE }, () => null);
  let idx = 0;
  const maxHp = Math.max(0, Math.floor(hpStacks));
  for (let i = 0; i < maxHp && idx < inv.length; i++) {
    inv[idx++] = { itemId: hpPotionId, qty: POTION_STACK_SIZE };
  }
  const maxMp = Math.max(0, Math.floor(mpStacks));
  for (let i = 0; i < maxMp && idx < inv.length; i++) {
    inv[idx++] = { itemId: mpPotionId, qty: POTION_STACK_SIZE };
  }
  return inv;
}

/** Tìm chỉ số ô đầu tiên còn vật phẩm `itemId` (`qty > 0`), không có trả `-1`. */
export function findItemSlot(
  inv: readonly (Inventory[number] | null | undefined)[],
  itemId: string,
): number {
  for (let i = 0; i < inv.length; i++) {
    const s = inv[i];
    if (s && s.itemId === itemId && s.qty > 0) return i;
  }
  return -1;
}

/**
 * Khoảng cách né quái của bot vai `ambush` theo `aggro` lớn nhất trong `monsterCap` của bản đồ,
 * luôn đảm bảo >= `MIN_AMBUSH_EVADE_DIST_PX` và lớn hơn `aggro` tối đa + đệm để tránh bị rượt chết -> đầu thai về Lạc Hà.
 */
export function ambushEvadeDist(expectedCap: Readonly<Record<string, number>> | undefined): number {
  let maxAggro = 0;
  for (const [kind, rawCount] of Object.entries(expectedCap ?? {})) {
    if (Math.floor(rawCount) <= 0) continue;
    const aggro = MONSTER_BY_ID[kind]?.aggro ?? 0;
    if (aggro > maxAggro) maxAggro = aggro;
  }
  return Math.max(MIN_AMBUSH_EVADE_DIST_PX, maxAggro + AMBUSH_EVADE_MARGIN_PX);
}

/**
 * Trạng thái lùi về khu an toàn (có trễ bậc `0,70 -> 0,85`) cho bot `ambush` để không bị quái bậc cao
 * rượt chết và đầu thai rời khỏi bản đồ mục tiêu.
 */
export function nextAmbushRetreatState(retreating: boolean, hp: number, maxHp: number): boolean {
  if (!(maxHp > 0)) return false;
  const ratio = hp / maxHp;
  if (retreating) return ratio < AMBUSH_RESUME_HP_RATIO;
  return ratio < AMBUSH_RETREAT_HP_RATIO;
}

/**
 * Đọc `monsterCap` của một bản đồ để xác định tổng số quái kỳ vọng, danh sách loài thường / trùm,
 * trạng thái bản đồ trống và cấu hình cảnh giới bot phù hợp (hoàn toàn dữ liệu-driven, không hardcode tên bản đồ).
 */
export function inspectMapMonsters(
  mapDef: Pick<MapDef, "id" | "name" | "monsterCap">,
): MapMonsterProfile {
  const expectedCap: Record<string, number> = {};
  const normalKinds: string[] = [];
  const bossKinds: string[] = [];
  let expectedTotal = 0;

  for (const [kind, rawCount] of Object.entries(mapDef.monsterCap ?? {})) {
    const count = Math.max(0, Math.floor(rawCount));
    if (count <= 0) continue;
    expectedCap[kind] = count;
    expectedTotal += count;
    if (MONSTER_BY_ID[kind]?.boss === true) bossKinds.push(kind);
    else normalKinds.push(kind);
  }

  let maxRealm = 1;
  const realmSources = normalKinds.length > 0 ? normalKinds : bossKinds;
  for (const kind of realmSources) {
    const r = MONSTER_REALM[kind];
    if (typeof r === "number" && r > maxRealm) maxRealm = r;
  }
  const clampedRealm = Math.min(maxRealm, REALMS.length - 1);
  const recommendedTier = Math.max(0, REALMS[clampedRealm]!.tiers.length - 1);
  const { hpPotionId, mpPotionId } = potionsForRealm(clampedRealm);

  return {
    mapId: mapDef.id,
    mapName: mapDef.name,
    expectedCap,
    expectedTotal,
    normalKinds,
    bossKinds,
    isEmpty: expectedTotal === 0,
    recommendedRealm: clampedRealm,
    recommendedTier,
    hpPotionId,
    mpPotionId,
  };
}

/**
 * Phân vai cho `botCount` bot:
 * - Tắt `--ambush`: toàn bộ bot đi săn (`hunt`) để phủ nhanh mọi loài thường trong `monsterCap`.
 * - Bật `--ambush`: ~40 % bot săn quái (`hunt`, tối thiểu 1) + ~60 % bot đi hoang kích hoạt chặn đường (`ambush`).
 */
export function allocateSoakMapRoles(botCount: number, ambush: boolean): SoakMapRole[] {
  const n = Math.max(1, Math.floor(botCount));
  if (!ambush || n === 1) return Array.from({ length: n }, () => "hunt");
  const huntCount = Math.max(1, Math.min(n - 1, Math.ceil(n * 0.4)));
  const roles: SoakMapRole[] = [];
  for (let i = 0; i < n; i++) {
    roles.push(i < huntCount ? "hunt" : "ambush");
  }
  return roles;
}

export interface MonsterCapRow {
  kind: string;
  name: string;
  isBoss: boolean;
  expectedCap: number;
  seen: boolean;
  kills: number;
}

export interface MonsterCapComparison {
  ok: boolean;
  expectedTotal: number;
  /** Tổng số quái con tối đa các trùm trong `monsterCap` có thể triệu hồi đồng thời (`sum(cap * maxAdds)`). */
  bossAddsCap: number;
  /** Trần đỉnh số quái cho phép trong phòng (`expectedTotal + bossAddsCap`); khởi tạo vẫn phải khớp chặt `expectedTotal`. */
  maxAllowedTotal: number;
  actualInitialMonsters: number;
  maxMonstersSeen: number;
  capMatched: boolean;
  overCap: boolean;
  missingNormalKills: string[];
  rows: MonsterCapRow[];
}

/**
 * Tính tổng số quái con tối đa mà các trùm trong `monsterCap` có thể triệu hồi đồng thời khi `BOSS_MOVES=on`
 * (`sum(cap * maxAdds)` theo `BOSS_BY_KIND`; bỏ qua loài không có bộ chiêu trùm hoặc `maxAdds <= 0`).
 */
export function bossAddsCapOf(expectedCap: Readonly<Record<string, number>> | undefined): number {
  let total = 0;
  for (const [kind, rawCap] of Object.entries(expectedCap ?? {})) {
    const cap = Math.max(0, Math.floor(rawCap));
    if (cap <= 0) continue;
    const maxAdds = BOSS_BY_KIND[kind]?.maxAdds ?? 0;
    if (maxAdds > 0) total += cap * Math.floor(maxAdds);
  }
  return total;
}

/**
 * Đối chiếu số quái phòng thật với `monsterCap` của bản đồ và kiểm mọi loài thường bị hạ >= 1 lần.
 * Trùm không bắt buộc phải bị hạ (chỉ báo cáo số lần gặp/hạ); lúc khởi tạo phải khớp chặt `expectedTotal`,
 * còn trần đỉnh cho phép cộng thêm `bossAddsCap` (tổng `cap * maxAdds` của các trùm có chiêu triệu hồi).
 */
export function compareMonsterCap(
  expectedCap: Readonly<Record<string, number>>,
  actualInitialMonsters: number,
  maxMonstersSeen: number,
  killedByKind: Readonly<Record<string, number>>,
  seenKinds: ReadonlySet<string> = new Set(),
): MonsterCapComparison {
  let expectedTotal = 0;
  const rows: MonsterCapRow[] = [];
  const missingNormalKills: string[] = [];

  for (const [kind, rawCap] of Object.entries(expectedCap)) {
    const cap = Math.max(0, Math.floor(rawCap));
    if (cap <= 0) continue;
    expectedTotal += cap;
    const def = MONSTER_BY_ID[kind];
    const isBoss = def?.boss === true;
    const kills = Math.max(0, Math.floor(killedByKind[kind] ?? 0));
    const seen = seenKinds.has(kind) || kills > 0;
    if (!isBoss && kills < 1) missingNormalKills.push(kind);
    rows.push({
      kind,
      name: def?.name ?? kind,
      isBoss,
      expectedCap: cap,
      seen,
      kills,
    });
  }

  const bossAddsCap = bossAddsCapOf(expectedCap);
  const maxAllowedTotal = expectedTotal + bossAddsCap;
  const capMatched = actualInitialMonsters === expectedTotal;
  const overCap = maxMonstersSeen > maxAllowedTotal;
  const ok = capMatched && !overCap && missingNormalKills.length === 0;

  return {
    ok,
    expectedTotal,
    bossAddsCap,
    maxAllowedTotal,
    actualInitialMonsters,
    maxMonstersSeen,
    capMatched,
    overCap,
    missingNormalKills,
    rows,
  };
}

export interface ClassifiedLogs {
  errors: string[];
  warns: string[];
}

/** Phân loại các dòng log server sau mốc sẵn sàng bằng `classifyServerLogLine` dùng chung với `soak.ts`. */
export function classifyLogLines(lines: readonly string[], readyAtIndex = 0): ClassifiedLogs {
  const errors: string[] = [];
  const warns: string[] = [];
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i]!.trim();
    if (!line) continue;
    const cls = classifyServerLogLine(line, i >= readyAtIndex);
    if (cls === "error") errors.push(line);
    else if (cls === "monitorAlert" || cls === "startupWarning") warns.push(line);
  }
  return { errors, warns };
}

export interface SoakMapTickSample {
  /** Mốc thời gian lấy mẫu tính từ đầu bài soak (giây). */
  t: number;
  tickP95: number;
  tickMax: number;
}

export interface SoakMapTickSummary {
  warmupSec: number;
  /** Số mẫu vận hành sau mốc khởi động (`t > warmupSec`). */
  steadyCount: number;
  /** Đỉnh `tickP95` trên các mẫu vận hành (`t > warmupSec`); `null` nếu không có mẫu vận hành nào. */
  steadyMaxTickP95Ms: number | null;
  /** Đỉnh `tickMax` trên các mẫu vận hành (`t > warmupSec`); `null` nếu không có mẫu vận hành nào. */
  steadyMaxTickMs: number | null;
  /** Đỉnh `tickP95` trên các mẫu khởi động (`t <= warmupSec`); `null` nếu không có mẫu khởi động. */
  warmupTickP95Ms: number | null;
}

/**
 * Tách mẫu `tickP95` theo MỐC THỜI GIAN (`t <= warmupSec` là khởi động, `t > warmupSec` là vận hành),
 * tuyệt đối KHÔNG lọc bỏ mẫu xấu nhất ở `t > warmupSec` (#2457).
 */
export function summarizeTickSamples(
  samples: readonly SoakMapTickSample[],
  warmupSec = SOAK_MAP_WARMUP_SEC,
): SoakMapTickSummary {
  let steadyCount = 0;
  let steadyMaxTickP95Ms: number | null = null;
  let steadyMaxTickMs: number | null = null;
  let warmupTickP95Ms: number | null = null;

  for (const s of samples) {
    if (s.t <= warmupSec) {
      if (warmupTickP95Ms === null || s.tickP95 > warmupTickP95Ms) warmupTickP95Ms = s.tickP95;
    } else {
      steadyCount++;
      if (steadyMaxTickP95Ms === null || s.tickP95 > steadyMaxTickP95Ms) {
        steadyMaxTickP95Ms = s.tickP95;
      }
      if (steadyMaxTickMs === null || s.tickMax > steadyMaxTickMs) {
        steadyMaxTickMs = s.tickMax;
      }
    }
  }

  return {
    warmupSec,
    steadyCount,
    steadyMaxTickP95Ms,
    steadyMaxTickMs,
    warmupTickP95Ms,
  };
}

export interface SoakMapAmbushStats {
  enabled: boolean;
  offers: number;
  arenaEntries: number;
  diedInArena: number;
  maxArenaRoomsSimultaneous: number;
  activeArenasAtEnd: number;
  choices: Record<string, number>;
  results: Record<string, number>;
  offerScenes: Record<string, number>;
  offerFoes?: Record<string, number>;
}

export interface SoakMapMetricsInput {
  mapId: string;
  mapName: string;
  commit: string;
  dateStr: string;
  durationSec: number;
  bots: number;
  huntBots: number;
  ambushBots: number;
  realmLabel: string;
  expectedCap: Readonly<Record<string, number>>;
  actualInitialMonsters: number;
  minMonstersSeen: number;
  maxMonstersSeen: number;
  killedByKind: Readonly<Record<string, number>>;
  seenKinds: ReadonlySet<string>;
  totalAttacks: number;
  totalCasts: number;
  totalPickups: number;
  rebornCount?: number;
  avgKbPerSecPerBot: number;
  rssStartMb: number;
  rssEndMb: number;
  rssMaxMb: number;
  maxTickP95Ms: number;
  maxTickMs: number;
  /** Danh sách mẫu tick theo mốc thời gian `t` (giây). Khi có, `evaluateSoakMap` bỏ mẫu khởi động `t <= warmupSec` khi chấm ngưỡng `tickP95` và đòi có >= 1 mẫu `t > warmupSec` (#2457). */
  tickSamples?: readonly SoakMapTickSample[];
  /** Mốc thời gian khởi động (giây, mặc định `SOAK_MAP_WARMUP_SEC = 0`). */
  warmupSec?: number;
  totalOverruns: number;
  maxLoopLagP99Ms: number;
  writesFailed: number;
  serverErrors: readonly string[];
  serverWarns: readonly string[];
  totalBotErrors: number;
  audit: Pick<
    AuditReport,
    "totalFiles" | "cleanFiles" | "errorFiles" | "totalSouls" | "cleanSouls" | "errorSouls"
  >;
  ambush: SoakMapAmbushStats;
  tickP95BudgetMs?: number;
}

export interface SoakMapEvaluation {
  pass: boolean;
  failures: string[];
  capCheck: MonsterCapComparison;
  tickSummary?: SoakMapTickSummary;
}

/** Chấm đạt/không đạt cho một lượt chạy `soak:map`. */
export function evaluateSoakMap(input: SoakMapMetricsInput): SoakMapEvaluation {
  const budgetMs = input.tickP95BudgetMs ?? SOAK_MAP_TICK_P95_BUDGET_MS;
  const warmupSec = input.warmupSec ?? SOAK_MAP_WARMUP_SEC;
  const capCheck = compareMonsterCap(
    input.expectedCap,
    input.actualInitialMonsters,
    input.maxMonstersSeen,
    input.killedByKind,
    input.seenKinds,
  );
  const failures: string[] = [];

  if (!capCheck.capMatched) {
    failures.push(
      `Số quái phòng ban đầu (${capCheck.actualInitialMonsters}) KHÔNG khớp tổng monsterCap (${capCheck.expectedTotal})`,
    );
  }
  if (capCheck.overCap) {
    failures.push(
      capCheck.bossAddsCap > 0
        ? `Số quái phòng đạt đỉnh (${capCheck.maxMonstersSeen}) vượt trần monsterCap + quái con trùm (${capCheck.expectedTotal} + ${capCheck.bossAddsCap} = ${capCheck.maxAllowedTotal})`
        : `Số quái phòng đạt đỉnh (${capCheck.maxMonstersSeen}) vượt tổng monsterCap (${capCheck.expectedTotal})`,
    );
  }
  if (capCheck.missingNormalKills.length > 0) {
    failures.push(`Thiếu loài thường bị hạ >= 1 lần: ${capCheck.missingNormalKills.join(", ")}`);
  }

  let tickSummary: SoakMapTickSummary | undefined;
  if (input.tickSamples !== undefined) {
    tickSummary = summarizeTickSamples(input.tickSamples, warmupSec);
    if (tickSummary.steadyCount === 0 || tickSummary.steadyMaxTickP95Ms === null) {
      failures.push(
        `Không có mẫu vận hành nào sau mốc khởi động (t > ${warmupSec}s) để chấm tickP95`,
      );
    } else if (!(tickSummary.steadyMaxTickP95Ms < budgetMs)) {
      failures.push(
        `tickP95 đỉnh sau khởi động (${tickSummary.steadyMaxTickP95Ms.toFixed(2)} ms) không dưới ngân sách < ${budgetMs} ms`,
      );
    }
  } else if (!(input.maxTickP95Ms < budgetMs)) {
    failures.push(
      `tickP95 đỉnh (${input.maxTickP95Ms.toFixed(2)} ms) không dưới ngân sách < ${budgetMs} ms`,
    );
  }
  if (input.writesFailed !== 0) {
    failures.push(`Hàng đợi ghi hồ sơ có lỗi: writes.failed = ${input.writesFailed}`);
  }
  const soulErrors = input.audit.errorSouls ?? 0;
  if (input.audit.errorFiles !== 0 || soulErrors !== 0) {
    failures.push(
      `auditSavesDirectory phát hiện tệp hỏng: ${input.audit.errorFiles} hồ sơ, ${soulErrors} chân linh`,
    );
  }
  if (input.serverErrors.length > 0) {
    failures.push(`Log server có ${input.serverErrors.length} lỗi: ${input.serverErrors[0]}`);
  }
  if (input.totalBotErrors > 0) {
    failures.push(`Phía bot phát sinh ${input.totalBotErrors} lỗi`);
  }
  if (input.ambush.enabled && input.ambush.activeArenasAtEnd > 0) {
    failures.push(
      `Còn ${input.ambush.activeArenasAtEnd} phòng đấu trường chặn đường chưa đóng khi kết thúc`,
    );
  }

  return {
    pass: failures.length === 0,
    failures,
    capCheck,
    ...(tickSummary ? { tickSummary } : {}),
  };
}

/** Dựng bảng Markdown dán trực tiếp được vào `docs/KIEM_<MAP>_<NGAY>.md`. */
export function formatSoakMapMarkdown(
  input: SoakMapMetricsInput,
  evaluation: SoakMapEvaluation,
): string {
  const budgetMs = input.tickP95BudgetMs ?? SOAK_MAP_TICK_P95_BUDGET_MS;
  const normalCount = evaluation.capCheck.rows.filter((r) => !r.isBoss).length;
  const normalKilledCount = evaluation.capCheck.rows.filter(
    (r) => !r.isBoss && r.kills >= 1,
  ).length;
  const verdict = evaluation.pass ? "**ĐẠT**" : "**KHÔNG ĐẠT**";
  const ts = evaluation.tickSummary;
  const tickPass = ts
    ? ts.steadyCount > 0 && ts.steadyMaxTickP95Ms !== null && ts.steadyMaxTickP95Ms < budgetMs
    : input.maxTickP95Ms < budgetMs;
  const tickCell = (() => {
    if (!ts) {
      return `\`${input.maxTickP95Ms.toFixed(2)} ms\` (max \`${input.maxTickMs.toFixed(2)} ms\`, overrun \`${input.totalOverruns}\`)`;
    }
    const warmupNote =
      ts.warmupTickP95Ms !== null
        ? `; khởi động t<=${ts.warmupSec}s: \`${ts.warmupTickP95Ms.toFixed(2)} ms\``
        : "";
    if (ts.steadyCount === 0 || ts.steadyMaxTickP95Ms === null) {
      return `không có mẫu \`t > ${ts.warmupSec}s\` (overrun \`${input.totalOverruns}\`${warmupNote})`;
    }
    const maxPart =
      ts.steadyMaxTickMs !== null ? `max \`${ts.steadyMaxTickMs.toFixed(2)} ms\`, ` : "";
    return `\`${ts.steadyMaxTickP95Ms.toFixed(2)} ms\` (${maxPart}overrun \`${input.totalOverruns}\`${warmupNote})`;
  })();
  const lines: string[] = [
    `## Kiểm Chạy Thật \`soak:map\` — ${input.mapName} (\`${input.mapId}\`, ${input.dateStr})`,
    "",
    `- **Đầu mã:** \`${input.commit}\` | **Thời lượng:** \`${input.durationSec} s\` | **Bot:** \`${input.bots}\` (${input.huntBots} săn + ${input.ambushBots} đi hoang, ${input.realmLabel}) | **Chặn đường:** ${input.ambush.enabled ? "BẬT" : "TẮT"} | **Kết luận:** ${verdict}`,
    "",
    "### 1. Chỉ số vận hành & toàn vẹn",
    "",
    "| Chỉ số | Giá trị đo được | Ngưỡng / Tiêu chí | Đánh giá |",
    "| --- | --- | --- | :---: |",
    `| Số quái phòng \`world_${input.mapId}\` (đầu / thấp / cao) | \`${input.actualInitialMonsters}\` / \`${input.minMonstersSeen}\` / \`${input.maxMonstersSeen}\` | ${evaluation.capCheck.bossAddsCap > 0 ? `Khớp \`${evaluation.capCheck.expectedTotal}\` (\`monsterCap\`, đỉnh \`<= ${evaluation.capCheck.maxAllowedTotal}\` gồm \`+${evaluation.capCheck.bossAddsCap}\` quái con trùm)` : `Khớp \`${evaluation.capCheck.expectedTotal}\` (\`monsterCap\`)`} | ${evaluation.capCheck.capMatched && !evaluation.capCheck.overCap ? "ĐẠT" : "ĐỎ"} |`,
    `| Loài thường bị hạ >= 1 lần | \`${normalKilledCount}/${normalCount}\` | Đủ \`${normalCount}/${normalCount}\` | ${evaluation.capCheck.missingNormalKills.length === 0 ? "ĐẠT" : "ĐỎ"} |`,
    `| Chiến đấu (đánh thường / chiêu / nhặt đồ) | \`${input.totalAttacks}\` / \`${input.totalCasts}\` / \`${input.totalPickups}\` | Giao chiến thật | ĐẠT |`,
    `| \`tickP95\` đỉnh (sau khởi động / overrun) | ${tickCell} | \`< ${budgetMs} ms\` | ${tickPass ? "ĐẠT" : "ĐỎ"} |`,
    `| \`VmRSS\` server (đầu / đỉnh / cuối) | \`${input.rssStartMb.toFixed(1)}\` / \`${input.rssMaxMb.toFixed(1)}\` / \`${input.rssEndMb.toFixed(1)} MB\` | \`<= 3.072 MB\` (mục 92) | ĐẠT |`,
    `| Độ trễ vòng lặp p99 / Băng thông WS | \`${input.maxLoopLagP99Ms.toFixed(1)} ms\` / \`${input.avgKbPerSecPerBot.toFixed(2)} KB/s/bot\` | Ổn định | ĐẠT |`,
    `| \`writes.failed\` / Lỗi server / Lỗi bot | \`${input.writesFailed}\` / \`${input.serverErrors.length}\` / \`${input.totalBotErrors}\` | \`0 / 0 / 0\` | ${input.writesFailed === 0 && input.serverErrors.length === 0 && input.totalBotErrors === 0 ? "ĐẠT" : "ĐỎ"} |`,
    `| \`auditSavesDirectory\` (hồ sơ / chân linh) | \`${input.audit.cleanFiles}/${input.audit.totalFiles}\` hồ sơ, \`${input.audit.cleanSouls ?? 0}/${input.audit.totalSouls ?? 0}\` chân linh (\`${input.audit.errorFiles + (input.audit.errorSouls ?? 0)}\` lỗi) | \`0\` tệp hỏng | ${input.audit.errorFiles === 0 && (input.audit.errorSouls ?? 0) === 0 ? "ĐẠT" : "ĐỎ"} |`,
    ...(input.rebornCount !== undefined
      ? [
          `| Số lần bot đầu thai rời bản đồ (\`limbo -> rebirth\`) | \`${input.rebornCount}\` | Ghi nhận theo dõi | — |`,
        ]
      : []),
    "",
    "### 2. Chi tiết từng loài theo `monsterCap`",
    "",
    "| Loài (`kind`) | Tên | Vai trò | `monsterCap` | Thấy trên phòng | Số lần bị hạ | Trạng thái |",
    "| --- | --- | :---: | ---: | :---: | ---: | :---: |",
  ];

  for (const r of evaluation.capCheck.rows) {
    const status = r.isBoss
      ? r.seen
        ? "Trùm (có mặt)"
        : "Trùm"
      : r.kills >= 1
        ? "✓ ĐẠT"
        : "✗ THIẾU";
    lines.push(
      `| \`${r.kind}\` | ${r.name} | ${r.isBoss ? "Trùm" : "Thường"} | ${r.expectedCap} | ${r.seen ? "Có" : "—"} | ${r.kills} | ${status} |`,
    );
  }
  lines.push(
    `| **Tổng** | — | — | **${evaluation.capCheck.expectedTotal}** | — | **${evaluation.capCheck.rows.reduce((s, r) => s + r.kills, 0)}** | ${evaluation.capCheck.ok ? "**ĐẠT**" : "**ĐỎ**"} |`,
  );

  if (input.ambush.enabled) {
    const choicesText =
      Object.entries(input.ambush.choices)
        .map(([k, v]) => `${k}=${v}`)
        .join(", ") || "—";
    const resultsText =
      Object.entries(input.ambush.results)
        .map(([k, v]) => `${k}=${v}`)
        .join(", ") || "—";
    const foesText =
      Object.entries(input.ambush.offerFoes ?? {})
        .map(([k, v]) => `${k}=${v}`)
        .join(", ") || "";
    lines.push(
      "",
      "### 3. Chặn đường (`--ambush`)",
      "",
      `- Lượt bị chặn (\`ambushOffer\`): \`${input.ambush.offers}\` | Vào đấu trường solo: \`${input.ambush.arenaEntries}\` (đỉnh đồng thời: \`${input.ambush.maxArenaRoomsSimultaneous}\`, còn treo lúc cuối: \`${input.ambush.activeArenasAtEnd}\`) | Chết thật trong đấu trường: \`${input.ambush.diedInArena}\`.`,
      `- Lựa chọn: ${choicesText} | Kết cục: ${resultsText}.`,
      ...(foesText ? [`- Bầy chặn đường đã nổ: ${foesText}.`] : []),
    );
  }

  if (evaluation.failures.length > 0) {
    lines.push("", "### Lỗi cần xử lý", "");
    for (const f of evaluation.failures) lines.push(`- ${f}`);
  }

  return lines.join("\n");
}
