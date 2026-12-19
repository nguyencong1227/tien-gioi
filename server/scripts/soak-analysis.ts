// Phân tích số liệu thử tải dài (soak test) cho M4 3.5 (Issue #282).
// Đánh giá: rò rỉ bộ nhớ (VmRSS, dốc hồi quy tuyến tính OLS), số đo vận hành thật từ /metrics (tick p95 phòng tệ nhất,
// hàng đợi ghi, độ trễ vòng lặp), băng thông WebSocket mỗi client, log server và toàn vẹn dữ liệu.

import { MAX_AMBUSH_ROOMS } from "@tien-gioi/shared";

export type ServerLogCategory = "error" | "monitorAlert" | "startupWarning" | "info";

/**
 * Phân loại một dòng log từ server:
 * - `[ĐÃ ỔN]` là thông báo hết vi phạm giám sát (M4 3.3) -> info (không tính lỗi)
 * - `[CẢNH BÁO]` trước khi sẵn sàng (serverReady = false) là cảnh báo cấu hình khởi động -> startupWarning (bỏ qua)
 * - `[CẢNH BÁO]` sau khi sẵn sàng (serverReady = true) là cảnh báo giám sát (tick, hàng đợi ghi) -> monitorAlert (làm soak ĐỎ)
 * - `[lỗi]`, `unhandledRejection`, `uncaughtException`, stack trace lỗi Node -> error (làm soak ĐỎ)
 * - Dòng thông tin thông thường -> info
 * - **Mọi dòng ở STDERR còn lại -> error** (server chỉ ghi stderr bằng `console.warn` / `console.error`): `console.error("save failed", e)` in
 *   `save failed Error: ENOSPC...` (chữ `Error:` không ở đầu dòng) và mọi dòng của stack trace, nên khớp theo mẫu chữ sẽ bỏ lỡ chính loại lỗi mà
 *   soak sinh ra để bắt (A bắt được khi review #291).
 */
export function classifyServerLogLine(
  line: string,
  ready: boolean,
  stream: "stdout" | "stderr" = "stdout",
): ServerLogCategory {
  if (!line || line.trim() === "") return "info";
  const trimmed = line.trim();

  // [ĐÃ ỔN] là thông báo giám sát kết thúc vi phạm -> info (không tính lỗi)
  if (trimmed.includes("[ĐÃ ỔN]")) return "info";

  // [CẢNH BÁO]
  if (trimmed.includes("[CẢNH BÁO]")) {
    return ready ? "monitorAlert" : "startupWarning";
  }

  // Các dạng lỗi rõ ràng
  if (
    trimmed.includes("[lỗi]") ||
    trimmed.includes("unhandledRejection") ||
    trimmed.includes("uncaughtException") ||
    trimmed.includes("TypeError:") ||
    trimmed.includes("RangeError:") ||
    trimmed.includes("ReferenceError:") ||
    trimmed.includes("AssertionError:") ||
    /^Error:\s/.test(trimmed)
  ) {
    return "error";
  }

  return stream === "stderr" ? "error" : "info";
}

export interface SoakSample {
  /** Giây tính từ lúc bắt đầu đo */
  elapsedSec: number;
  /** Thời điểm timestamp epoch ms */
  timestamp: number;
  /** VmRSS của server (MB) từ /proc/<pid>/status */
  rssMb: number;
  /** Số bot đang kết nối còn sống */
  activeBots: number;
  /** CPU ms luồng chính trung bình mỗi tick trong 10 giây qua (từ /proc/<pid>/sched) */
  cpuMsPerTickAvg: number;
  /** Thời gian xử lý tick p95 (ms) của phòng tệ nhất lấy THỰC TẾ từ /metrics?format=json */
  worstTickP95Ms: number;
  /** Tổng số tick overrun tích lũy từ các phòng trong /metrics */
  tickOverruns: number;
  /** Số lần ghi hồ sơ đang inflight từ /metrics */
  writesInflight: number;
  /** Tuổi lần ghi chờ lâu nhất (ms) từ /metrics */
  writesOldestAgeMs: number;
  /** Số lần ghi thất bại từ /metrics */
  writesFailed: number;
  /** Độ trễ vòng lặp sự kiện p99 (ms) từ /metrics */
  loopLagP99Ms: number;
  /** Byte WebSocket nhận trung bình mỗi tick trên mỗi bot */
  bytesPerTickPerBot: number;
  /** Băng thông nhận KB/s trên mỗi bot */
  rxKBpsPerBot: number;
  /** Số lỗi hoặc disconnect bất thường ghi nhận được trong 10 giây qua */
  sampleErrors: number;
  /** Cờ báo gọi /metrics thất bại hoặc không trả về HTTP 200 */
  metricsFetchFailed?: boolean;
  /** Số phòng đấu trường chặn đường đang mở (lấy từ /metrics) */
  activeArenaRooms?: number;
}

export interface SoakThresholds {
  /** Thời gian khởi động (giây) bỏ qua trước khi tính dốc và mức tăng RSS (mặc định 300s = 5 phút; nếu tổng thời gian < 10 phút thì lấy 20% tổng thời gian) */
  warmupSec?: number;
  /** Ngưỡng tăng RSS tối đa sau warmup (MB). Đề xuất 50 MB / 30 phút */
  maxRssDeltaMb?: number;
  /** Ngưỡng dốc dương tối đa của RSS ở nửa sau (MB / phút). Đề xuất 1.0 MB/min */
  maxSecondHalfSlopeMbPerMin?: number;
  /** Ngưỡng tick p95 tối đa của phòng tệ nhất (ms). Ngân sách trong perf.test.ts là 10.0 ms */
  maxWorstTickP95Ms?: number;
  /** Ngưỡng byte WebSocket / tick tối đa cho mỗi bot. Ngân sách perf.test.ts là 600 byte */
  maxBytesPerTick?: number;
  /** Cho phép bao nhiêu lỗi log server? Mặc định 0 */
  maxServerLogErrors?: number;
  /** Cho phép bao nhiêu cảnh báo giám sát sau khi sẵn sàng? Mặc định 0 */
  maxMonitorAlerts?: number;
  /** Tỉ lệ bot rớt kết nối tối đa cho phép. Mặc định 0.05 (không quá 5% rớt) */
  maxDropRatio?: number;
  /** Tuổi lần ghi chờ tối đa (ms). Mặc định 30,000 ms (30s) */
  maxWritesOldestAgeMs?: number;
  /** Độ trễ vòng lặp p99 tối đa (ms). Mặc định 100 ms */
  maxLoopLagP99Ms?: number;
  /** Số phòng đấu trường chặn đường tối đa đồng thời. Mặc định MAX_AMBUSH_ROOMS (20) */
  maxArenaRooms?: number;
}

export interface LinearRegressionResult {
  slope: number;
  intercept: number;
  r2: number;
}

/**
 * Hồi quy tuyến tính y = slope * x + intercept theo phương pháp bình phương tối thiểu (OLS).
 * x thường là thời gian tính bằng phút, y là VmRSS (MB).
 */
export function linearRegression(points: { x: number; y: number }[]): LinearRegressionResult {
  const n = points.length;
  if (n === 0) return { slope: 0, intercept: 0, r2: 1 };
  if (n === 1) return { slope: 0, intercept: points[0].y, r2: 1 };

  let sumX = 0;
  let sumY = 0;
  for (const p of points) {
    sumX += p.x;
    sumY += p.y;
  }
  const meanX = sumX / n;
  const meanY = sumY / n;

  let covXY = 0;
  let varX = 0;
  let ssTot = 0;

  for (const p of points) {
    const dx = p.x - meanX;
    const dy = p.y - meanY;
    covXY += dx * dy;
    varX += dx * dx;
    ssTot += dy * dy;
  }

  if (varX === 0) {
    return { slope: 0, intercept: meanY, r2: 1 };
  }

  const slope = covXY / varX;
  const intercept = meanY - slope * meanX;

  let ssRes = 0;
  for (const p of points) {
    const pred = slope * p.x + intercept;
    const diff = p.y - pred;
    ssRes += diff * diff;
  }

  const r2 = ssTot === 0 ? 1 : Math.max(0, 1 - ssRes / ssTot);
  return { slope, intercept, r2 };
}

/** Số đo nội dung M7 của một lượt soak bật `--m7` (kế hoạch ở soak-plan.ts) */
export interface M7SoakContext {
  /** Chiêu BẮT BUỘC có ít nhất một lần thi triển (6 chiêu Nguyên Anh đợt 2): thiếu là KHÔNG ĐẠT */
  requiredSkillIds: readonly string[];
  /** Mọi chiêu của game: chiêu nào chưa thi triển chỉ được ghi lại, không làm đỏ */
  allSkillIds: readonly string[];
  /** Số bot theo cảnh giới lúc gieo (chỉ số `REALMS` -> số bot) */
  realmCounts: Record<number, number>;
  /** Số lần thi triển theo id chiêu, đếm từ tin `fx` `cast` MÁY CHỦ gửi về đúng người dùng chiêu (không đếm tin bot gửi đi) */
  skillCastCounts: Record<string, number>;
}

export interface ExtraSoakContext {
  serverLogErrors?: number;
  monitorAlerts?: number;
  auditErrorsTotal?: number;
  hongFilesCount?: number;
  currencyConservationPassed?: boolean;
  /** Chỉ có khi soak chạy với `--m7`; vắng thì không kiểm gì về chiêu (đúng như soak cũ) */
  m7?: M7SoakContext;
  /** Chỉ có khi soak chạy với `--boss` (bộ chiêu trùm nhiều chiêu BOSS_MOVES=on) */
  boss?: BossSoakContext;
  /** Chỉ có khi soak chạy với `--ambush` (chặn đường AMBUSH=on + AMBUSH_BOTS=on) */
  ambush?: AmbushSoakContext;
}

/** Số đo thử tải chặn đường của một lượt soak bật `--ambush` (CD10, #1070, #1276) */
export interface AmbushSoakContext {
  offersTotal: number;
  fightTotal: number;
  fleeCoinTotal: number;
  fleeExpTotal: number;
  midFleeTotal: number;
  wonTotal: number;
  lostTotal: number;
  fledTotal: number;
  timeoutTotal: number;
  droppedTotal: number;
  canceledTotal: number;
  maxActiveArenaRooms: number;
  finalActiveArenaRooms: number;
}

/** Kết quả phần thử tải chặn đường trong báo cáo (chỉ có khi soak chạy với `--ambush`) */
export interface AmbushSoakResult extends AmbushSoakContext {
  passed: boolean;
  reasons: string[];
}

/** Dữ liệu đầu vào một bot săn trùm tại thời điểm lấy mẫu snapshot (#1301) */
export interface BossHunterSnapshotInput {
  mapId: string;
  resting: boolean;
  hp?: number;
  realm?: number;
  isConnected: boolean;
  visibleBossIds?: string[];
}

/** Sự kiện thi triển chiêu trùm để ghi dòng thời gian (#1301) */
export interface BossCastEvent {
  minute: number;
  second: number;
  ability: string;
  bossId?: string;
  bossKind?: string;
}

/** Trạng thái nhóm bot săn trùm theo từng phút để theo dõi và chẩn đoán (#1301) */
export interface BossHunterMinuteStatus {
  minute: number;
  totalHunters: number;
  inHacPhong: number;
  resting: number;
  dead: number;
  disconnected: number;
  byMap: Record<string, number>;
  bossesVisible: number;
}

/** Tính trạng thái nhóm bot săn trùm từ danh sách snapshot của từng bot (#1301) */
export function computeBossHunterMinuteStatus(
  minute: number,
  hunters: readonly BossHunterSnapshotInput[],
): BossHunterMinuteStatus {
  const totalHunters = hunters.length;
  let inHacPhong = 0;
  let resting = 0;
  let dead = 0;
  let disconnected = 0;
  const byMap: Record<string, number> = {};
  const visibleBossSet = new Set<string>();

  for (const h of hunters) {
    byMap[h.mapId] = (byMap[h.mapId] ?? 0) + 1;
    if (h.mapId === "hac_phong") inHacPhong++;
    if (h.resting) resting++;
    if (!h.isConnected) {
      disconnected++;
    } else if (
      (typeof h.realm === "number" && h.realm < 1) ||
      (typeof h.hp === "number" && h.hp <= 0)
    ) {
      dead++;
    }
    if (h.visibleBossIds) {
      for (const id of h.visibleBossIds) {
        visibleBossSet.add(id);
      }
    }
  }

  return {
    minute,
    totalHunters,
    inHacPhong,
    resting,
    dead,
    disconnected,
    byMap,
    bossesVisible: visibleBossSet.size,
  };
}

/** Gợi ý nguyên nhân chẩn đoán khi thiếu chiêu trùm (#1301) */
export function diagnoseBossDeficiency(status?: {
  totalHunters: number;
  huntersInMap: number;
  huntersAlive: number;
  bossesVisible?: number;
}): string | undefined {
  if (!status) return undefined;
  const hints: string[] = [];
  if (status.huntersInMap < status.totalHunters) {
    hints.push(
      `${status.totalHunters - status.huntersInMap}/${status.totalHunters} bot săn trùm ở sai bản đồ (không ở Hắc Phong Cốc)`,
    );
  }
  if (status.huntersAlive < status.totalHunters) {
    hints.push(
      `${status.totalHunters - status.huntersAlive}/${status.totalHunters} bot săn trùm đã chết/luân hồi về Phàm Nhân`,
    );
  }
  if (status.bossesVisible !== undefined && status.bossesVisible === 0) {
    hints.push(
      "không bot săn trùm nào THẤY trùm trong vùng quan sát (có thể trùm chết hoặc bot ở xa bãi)",
    );
  }
  return hints.length > 0 ? `gợi ý nguyên nhân: ${hints.join("; ")}` : undefined;
}

/** Số đo bộ chiêu trùm của một lượt soak bật `--boss` */
export interface BossSoakContext {
  /** Các chiêu trùm bắt buộc có ít nhất một lần thi triển */
  requiredAbilities?: readonly string[];
  /** Số lần thi triển theo id chiêu trùm, đếm từ tin `fx` `bossCast` */
  abilityCastCounts: Record<string, number>;
  /** Tình trạng bot săn trùm để chẩn đoán nguyên nhân khi thiếu chiêu (#1301) */
  bossHunterStatus?: {
    totalHunters: number;
    huntersInMap: number;
    huntersAlive: number;
    bossesVisible?: number;
  };
  /** Dòng thời gian chiêu trùm ghi nhận trong quá trình soak (#1301) */
  bossTimeline?: BossCastEvent[];
  /** Trạng thái nhóm bot săn trùm theo từng phút (#1301) */
  bossHuntersTimeline?: BossHunterMinuteStatus[];
}

/**
 * Tóm tắt trạng thái nhóm bot săn trùm từ ảnh chụp TRƯỚC khi ngắt kết nối bot (#2308, #2313):
 * tránh lỗi cũ gọi `collectBossHunterInputs()` SAU `b.room.leave(true)` khiến `isConnected = false` hết và `huntersAlive = 0`.
 */
export function summarizeBossHunterStatus(
  inputs: readonly BossHunterSnapshotInput[],
): NonNullable<BossSoakContext["bossHunterStatus"]> {
  const snap = computeBossHunterMinuteStatus(0, inputs);
  return {
    totalHunters: snap.totalHunters,
    huntersInMap: snap.inHacPhong,
    huntersAlive: inputs.filter((h) => h.isConnected && (h.realm ?? 0) >= 1).length,
    bossesVisible: snap.bossesVisible,
  };
}

/** Thời lượng đo tối thiểu (giây) để bắt buộc kiểm phân bố chiêu trùm theo phút (#2308). */
export const BOSS_SPREAD_MIN_DURATION_SEC = 240;

/** Mốc thời lượng (giây) nâng ngưỡng phân bố phút từ 2 lên 3 phút khác nhau (480 s = 8 phút, #2308, #2313). */
export const BOSS_SPREAD_LONG_DURATION_SEC = 480;

/** Ngưỡng phút khác nhau cho phiên trung bình (240–479 s): đủ bắt lỗi chỉ nổ ở phút 00 (1 phút) mà không đỏ oan phiên 4 phút khoẻ khi trùm bị hạ rồi hồi sinh. */
export const BOSS_SPREAD_MIN_MINUTES_SHORT = 2;

/** Ngưỡng phút khác nhau cho phiên dài (>= 480 s, gồm soak chuẩn 10 phút). */
export const BOSS_SPREAD_MIN_MINUTES_LONG = 3;

/** Số phút khác nhau tối thiểu theo thời lượng đo: `< 240 s -> 0`, `240–479 s -> 2`, `>= 480 s -> 3`. */
export function minBossDistinctMinutes(durationSec: number): number {
  if (durationSec < BOSS_SPREAD_MIN_DURATION_SEC) return 0;
  return durationSec >= BOSS_SPREAD_LONG_DURATION_SEC
    ? BOSS_SPREAD_MIN_MINUTES_LONG
    : BOSS_SPREAD_MIN_MINUTES_SHORT;
}

export interface BossAbilitySpreadIssue {
  ability: string;
  distinctMinutes: number[];
}

/**
 * Kiểm phân bố theo phút của các chiêu trùm bắt buộc (#2308, #2313):
 * bậc theo thời lượng đo (`minBossDistinctMinutes`): `< 240 s` chưa kiểm; `240–479 s` cần `>= 2` phút khác nhau;
 * `>= 480 s` cần `>= 3` phút khác nhau. Bắt lỗi kiểu "nổ hết 4/4 chiêu ở phút 00 rồi kẹt cây suốt phần còn lại".
 */
export function checkBossAbilityMinuteSpread(
  timeline: readonly BossCastEvent[],
  required: readonly string[],
  durationSec: number,
): {
  minRequiredMinutes: number;
  byAbility: Record<string, number[]>;
  underSpread: BossAbilitySpreadIssue[];
} {
  const sets = new Map<string, Set<number>>();
  for (const id of required) sets.set(id, new Set<number>());
  for (const ev of timeline) {
    let s = sets.get(ev.ability);
    if (!s) {
      s = new Set<number>();
      sets.set(ev.ability, s);
    }
    s.add(ev.minute);
  }
  const byAbility: Record<string, number[]> = {};
  for (const [id, s] of sets) {
    byAbility[id] = [...s].sort((a, b) => a - b);
  }
  const minRequiredMinutes = minBossDistinctMinutes(durationSec);
  if (minRequiredMinutes <= 0) {
    return { minRequiredMinutes, byAbility, underSpread: [] };
  }
  const underSpread: BossAbilitySpreadIssue[] = [];
  for (const id of required) {
    const mins = byAbility[id] ?? [];
    if (mins.length < minRequiredMinutes) {
      underSpread.push({ ability: id, distinctMinutes: mins });
    }
  }
  return { minRequiredMinutes, byAbility, underSpread };
}

/** Kết quả phần bộ chiêu trùm trong báo cáo (chỉ có khi soak chạy với `--boss`) */
export interface BossSoakResult {
  abilityCastCounts: Record<string, number>;
  totalAbilityCasts: number;
  requiredAbilities: string[];
  missingRequired: string[];
  /** Ngưỡng số phút khác nhau đã áp dụng theo thời lượng đo (0 / 2 / 3; #2313). */
  minDistinctMinutes?: number;
  /** Số phút khác nhau ghi nhận theo từng chiêu (có khi truyền `bossTimeline`, #2308). */
  minutesByAbility?: Record<string, number[]>;
  /** Các chiêu bắt buộc chưa đạt ngưỡng phân bố phút theo thời lượng đo (#2308, #2313). */
  underSpread?: BossAbilitySpreadIssue[];
  /** Gợi ý nguyên nhân khi thiếu chiêu (#1301) */
  diagnosis?: string;
  /** Dòng thời gian chiêu trùm (#1301) */
  timeline?: BossCastEvent[];
  /** Trạng thái nhóm bot săn trùm theo phút (#1301) */
  huntersTimeline?: BossHunterMinuteStatus[];
}

/** Kết quả phần nội dung M7 trong báo cáo (chỉ có khi soak chạy với `--m7`) */
export interface M7SoakResult {
  realmCounts: Record<number, number>;
  skillCastCounts: Record<string, number>;
  totalSkillCasts: number;
  requiredSkillIds: string[];
  /** Chiêu bắt buộc mà không lần thi triển nào được máy chủ xác nhận */
  missingRequired: string[];
  /** Chiêu của game chưa lần nào được thi triển (kể cả chiêu không bắt buộc) */
  notCast: string[];
}

export interface SoakAnalysisResult {
  pass: boolean;
  reasons: string[];
  totalSamples: number;
  totalDurationSec: number;
  warmupSec: number;
  startRssMb: number;
  endRssMb: number;
  postWarmupRssMb: number;
  rssDeltaAfterWarmupMb: number;
  overallRssSlopeMbPerMin: number;
  secondHalfRssSlopeMbPerMin: number;
  cpuMsPerTickAvg: number;
  worstTickP95AvgMs: number;
  worstTickP95MaxMs: number;
  totalTickOverruns: number;
  maxWritesInflight: number;
  maxWritesOldestAgeMs: number;
  totalWritesFailed: number;
  maxLoopLagP99Ms: number;
  bytesPerTickAvg: number;
  bytesPerTickP95: number;
  rxKBpsAvgPerBot: number;
  initialBots: number;
  endBots: number;
  droppedBots: number;
  totalSampleErrors: number;
  metricsFetchFailedCount: number;
  serverLogErrors: number;
  monitorAlerts: number;
  auditErrorsTotal?: number;
  hongFilesCount?: number;
  currencyConservationPassed?: boolean;
  m7?: M7SoakResult;
  boss?: BossSoakResult;
  ambush?: AmbushSoakResult;
  thresholds: Required<SoakThresholds>;
}

/**
 * Phân tích chuỗi mẫu đo của một lượt soak test và kiểm tra các tiêu chuẩn ĐẠT / KHÔNG ĐẠT.
 */
export function analyzeSoak(
  samples: SoakSample[],
  customThresholds: SoakThresholds = {},
  extra: ExtraSoakContext = {},
): SoakAnalysisResult {
  const reasons: string[] = [];

  const defaultDuration = samples.length > 0 ? samples[samples.length - 1].elapsedSec : 0;
  const defaultWarmup = defaultDuration >= 600 ? 300 : Math.round(defaultDuration * 0.2);

  const thresholds: Required<SoakThresholds> = {
    warmupSec: customThresholds.warmupSec ?? defaultWarmup,
    maxRssDeltaMb: customThresholds.maxRssDeltaMb ?? 50.0,
    maxSecondHalfSlopeMbPerMin: customThresholds.maxSecondHalfSlopeMbPerMin ?? 1.0,
    maxWorstTickP95Ms: customThresholds.maxWorstTickP95Ms ?? 10.0,
    maxBytesPerTick: customThresholds.maxBytesPerTick ?? 600,
    maxServerLogErrors: customThresholds.maxServerLogErrors ?? 0,
    maxMonitorAlerts: customThresholds.maxMonitorAlerts ?? 0,
    maxDropRatio: customThresholds.maxDropRatio ?? 0.05,
    maxWritesOldestAgeMs: customThresholds.maxWritesOldestAgeMs ?? 30000,
    maxLoopLagP99Ms: customThresholds.maxLoopLagP99Ms ?? 100,
    maxArenaRooms: customThresholds.maxArenaRooms ?? MAX_AMBUSH_ROOMS,
  };

  if (samples.length === 0) {
    return {
      pass: false,
      reasons: ["Không có mẫu đo nào"],
      totalSamples: 0,
      totalDurationSec: 0,
      warmupSec: 0,
      startRssMb: 0,
      endRssMb: 0,
      postWarmupRssMb: 0,
      rssDeltaAfterWarmupMb: 0,
      overallRssSlopeMbPerMin: 0,
      secondHalfRssSlopeMbPerMin: 0,
      cpuMsPerTickAvg: 0,
      worstTickP95AvgMs: 0,
      worstTickP95MaxMs: 0,
      totalTickOverruns: 0,
      maxWritesInflight: 0,
      maxWritesOldestAgeMs: 0,
      totalWritesFailed: 0,
      maxLoopLagP99Ms: 0,
      bytesPerTickAvg: 0,
      bytesPerTickP95: 0,
      rxKBpsAvgPerBot: 0,
      initialBots: 0,
      endBots: 0,
      droppedBots: 0,
      totalSampleErrors: 0,
      metricsFetchFailedCount: 0,
      serverLogErrors: extra.serverLogErrors ?? 0,
      monitorAlerts: extra.monitorAlerts ?? 0,
      thresholds,
    };
  }

  const firstSample = samples[0];
  const lastSample = samples[samples.length - 1];
  const totalDurationSec = lastSample.elapsedSec;
  const warmupSec = thresholds.warmupSec;

  const postWarmupSamples = samples.filter((s) => s.elapsedSec >= warmupSec);
  const effectivePostWarmup = postWarmupSamples.length > 0 ? postWarmupSamples : samples;
  const postWarmupSample = effectivePostWarmup[0];

  const startRssMb = Number(firstSample.rssMb.toFixed(2));
  const postWarmupRssMb = Number(postWarmupSample.rssMb.toFixed(2));
  const endRssMb = Number(lastSample.rssMb.toFixed(2));
  const rssDeltaAfterWarmupMb = Number((endRssMb - postWarmupRssMb).toFixed(2));

  // Hồi quy toàn bộ sau warmup
  const postWarmupPoints = effectivePostWarmup.map((s) => ({
    x: s.elapsedSec / 60,
    y: s.rssMb,
  }));
  const overallReg = linearRegression(postWarmupPoints);
  const overallRssSlopeMbPerMin = Number(overallReg.slope.toFixed(3));

  // Hồi quy nửa sau thời gian
  const halfDurationSec = totalDurationSec / 2;
  const secondHalfSamples = samples.filter((s) => s.elapsedSec >= halfDurationSec);
  const effectiveSecondHalf = secondHalfSamples.length > 0 ? secondHalfSamples : samples;
  const secondHalfPoints = effectiveSecondHalf.map((s) => ({
    x: s.elapsedSec / 60,
    y: s.rssMb,
  }));
  const secondHalfReg = linearRegression(secondHalfPoints);
  const secondHalfRssSlopeMbPerMin = Number(secondHalfReg.slope.toFixed(3));

  // Thống kê CPU luồng chính
  const cpuMsAvg = samples.reduce((acc, s) => acc + s.cpuMsPerTickAvg, 0) / samples.length;

  // Thống kê tick p95 thật từ /metrics
  const worstTickAvg = samples.reduce((acc, s) => acc + s.worstTickP95Ms, 0) / samples.length;
  const worstTickMax = Math.max(...samples.map((s) => s.worstTickP95Ms));

  // Thống kê metrics khác
  const lastSampleMetrics = lastSample;
  const totalTickOverruns = lastSampleMetrics.tickOverruns;
  const maxWritesInflight = Math.max(...samples.map((s) => s.writesInflight));
  const maxWritesOldestAgeMs = Math.max(...samples.map((s) => s.writesOldestAgeMs));
  const totalWritesFailed = Math.max(...samples.map((s) => s.writesFailed));
  const maxLoopLagP99Ms = Math.max(...samples.map((s) => s.loopLagP99Ms));
  const metricsFetchFailedCount = samples.filter((s) => s.metricsFetchFailed).length;

  // Thống kê byte WebSocket nhận / tick / bot
  const bytesAvg = samples.reduce((acc, s) => acc + s.bytesPerTickPerBot, 0) / samples.length;
  const bytesSorted = [...samples.map((s) => s.bytesPerTickPerBot)].sort((a, b) => a - b);
  const bytesP95Idx = Math.min(bytesSorted.length - 1, Math.floor(0.95 * bytesSorted.length));
  const bytesP95 = bytesSorted[bytesP95Idx] ?? 0;

  // Thống kê băng thông nhận
  const rxKBpsAvg = samples.reduce((acc, s) => acc + s.rxKBpsPerBot, 0) / samples.length;

  // Thống kê bot và lỗi
  const initialBots = firstSample.activeBots;
  const endBots = lastSample.activeBots;
  const droppedBots = Math.max(0, initialBots - endBots);
  const totalSampleErrors = samples.reduce((acc, s) => acc + s.sampleErrors, 0);
  const serverLogErrors = extra.serverLogErrors ?? 0;
  const monitorAlerts = extra.monitorAlerts ?? 0;

  // 1. Kiểm tra rò rỉ bộ nhớ
  if (rssDeltaAfterWarmupMb > thresholds.maxRssDeltaMb) {
    reasons.push(
      `VmRSS tăng sau khởi động vượt ngưỡng: +${rssDeltaAfterWarmupMb} MB > ${thresholds.maxRssDeltaMb} MB`,
    );
  }
  if (
    secondHalfRssSlopeMbPerMin > thresholds.maxSecondHalfSlopeMbPerMin &&
    rssDeltaAfterWarmupMb > 10
  ) {
    reasons.push(
      `Dốc VmRSS nửa sau tăng liên tục vượt ngưỡng: +${secondHalfRssSlopeMbPerMin} MB/phút > ${thresholds.maxSecondHalfSlopeMbPerMin} MB/phút`,
    );
  }

  // 2. Kiểm tra gọi /metrics
  if (metricsFetchFailedCount > 0) {
    reasons.push(
      `Thu thập số đo /metrics thất bại (${metricsFetchFailedCount} lần lỗi hoặc không 200)`,
    );
  }

  // 3. Kiểm tra độ trễ tick p95 thật từ /metrics (phòng tệ nhất)
  if (worstTickMax > thresholds.maxWorstTickP95Ms) {
    reasons.push(
      `Tick p95 phòng tệ nhất vượt ngân sách: ${worstTickMax.toFixed(2)} ms > ${thresholds.maxWorstTickP95Ms} ms`,
    );
  }

  // 4. Kiểm tra hàng đợi ghi nhân vật (writes)
  if (maxWritesOldestAgeMs > thresholds.maxWritesOldestAgeMs) {
    reasons.push(
      `Tuổi lần ghi nhân vật lâu nhất vượt ngưỡng: ${(maxWritesOldestAgeMs / 1000).toFixed(1)} s > ${(thresholds.maxWritesOldestAgeMs / 1000).toFixed(1)} s`,
    );
  }
  if (totalWritesFailed > 0) {
    reasons.push(`Phát hiện ${totalWritesFailed} lần ghi nhân vật thất bại trong /metrics`);
  }

  // 5. Kiểm tra độ trễ vòng lặp sự kiện loop lag
  if (maxLoopLagP99Ms > thresholds.maxLoopLagP99Ms) {
    reasons.push(
      `Độ trễ vòng lặp sự kiện p99 vượt ngưỡng: ${maxLoopLagP99Ms.toFixed(1)} ms > ${thresholds.maxLoopLagP99Ms} ms`,
    );
  }

  // 6. Kiểm tra byte/tick mỗi client
  if (bytesAvg > thresholds.maxBytesPerTick) {
    reasons.push(
      `Byte WebSocket nhận mỗi client vượt ngân sách: ${Math.round(bytesAvg)} B/tick > ${thresholds.maxBytesPerTick} B/tick`,
    );
  }

  // 7. Kiểm tra lỗi log server
  if (serverLogErrors > thresholds.maxServerLogErrors) {
    reasons.push(
      `Phát hiện ${serverLogErrors} lỗi trong log server ([lỗi] / unhandledRejection / ngoại lệ)`,
    );
  }

  // 8. Kiểm tra cảnh báo giám sát sau ready
  if (monitorAlerts > thresholds.maxMonitorAlerts) {
    reasons.push(
      `Phát hiện ${monitorAlerts} cảnh báo giám sát [CẢNH BÁO] từ server sau khi sẵn sàng`,
    );
  }

  // 9. Kiểm tra bot rớt kết nối
  if (initialBots > 0 && droppedBots / initialBots > thresholds.maxDropRatio) {
    reasons.push(
      `Bot bị rớt kết nối bất thường vượt ngưỡng: ${droppedBots}/${initialBots} bot (${((droppedBots / initialBots) * 100).toFixed(1)}% > ${(thresholds.maxDropRatio * 100).toFixed(1)}%)`,
    );
  }

  // 10. Kiểm tra toàn vẹn kiem-save
  if (typeof extra.auditErrorsTotal === "number" && extra.auditErrorsTotal > 0) {
    reasons.push(`kiem-save phát hiện ${extra.auditErrorsTotal} lỗi toàn vẹn tệp lưu`);
  }

  // 11. Kiểm tra tệp hỏng *.hong-*
  if (typeof extra.hongFilesCount === "number" && extra.hongFilesCount > 0) {
    reasons.push(`Phát hiện ${extra.hongFilesCount} tệp hỏng bị cách ly (*.hong-*)`);
  }

  // 12. Kiểm tra bảo toàn tiền tệ
  if (extra.currencyConservationPassed === false) {
    reasons.push("Bảo toàn Linh thạch thất bại: Tổng tiền cuối kỳ vượt tổng ban đầu + phát sinh");
  }

  // 13. Nội dung M7 (chỉ khi bật --m7): phải có bot Nguyên Anh và CẢ 6 chiêu Nguyên Anh đợt 2 đều được thi triển ít nhất một lần
  let m7: M7SoakResult | undefined;
  if (extra.m7) {
    const counts = extra.m7.skillCastCounts;
    const castOf = (id: string) => counts[id] ?? 0;
    const missingRequired = extra.m7.requiredSkillIds.filter((id) => castOf(id) <= 0);
    m7 = {
      realmCounts: extra.m7.realmCounts,
      skillCastCounts: counts,
      totalSkillCasts: Object.values(counts).reduce((sum, n) => sum + n, 0),
      requiredSkillIds: [...extra.m7.requiredSkillIds],
      missingRequired,
      notCast: extra.m7.allSkillIds.filter((id) => castOf(id) <= 0),
    };
    if ((extra.m7.realmCounts[4] ?? 0) <= 0) {
      reasons.push("Chế độ --m7 nhưng không có bot Nguyên Anh nào được gieo (realm 4)");
    }
    if (missingRequired.length > 0) {
      reasons.push(
        `Chế độ --m7: ${missingRequired.length}/${extra.m7.requiredSkillIds.length} chiêu Nguyên Anh không được thi triển lần nào: ${missingRequired.join(", ")}`,
      );
    }
  }

  // 14. Bộ chiêu trùm (chỉ khi bật --boss / BOSS_MOVES=on)
  let boss: BossSoakResult | undefined;
  if (extra.boss) {
    const counts = extra.boss.abilityCastCounts;
    const castOf = (id: string) => counts[id] ?? 0;
    const required = extra.boss.requiredAbilities ?? [];
    const missingRequired = required.filter((id) => castOf(id) <= 0);
    const totalAbilityCasts = Object.values(counts).reduce((sum, n) => sum + n, 0);
    boss = {
      abilityCastCounts: counts,
      totalAbilityCasts,
      requiredAbilities: [...required],
      missingRequired,
      timeline: extra.boss.bossTimeline,
      huntersTimeline: extra.boss.bossHuntersTimeline,
    };
    if (missingRequired.length > 0) {
      const diag = diagnoseBossDeficiency(extra.boss.bossHunterStatus);
      if (diag) {
        boss.diagnosis = diag;
      }
      reasons.push(
        `Chế độ --boss: ${missingRequired.length}/${required.length} chiêu trùm không được thi triển lần nào: ${missingRequired.join(", ")}${diag ? ` (${diag})` : ""}`,
      );
    }
    if (extra.boss.bossTimeline !== undefined && required.length > 0) {
      const spread = checkBossAbilityMinuteSpread(
        extra.boss.bossTimeline,
        required,
        totalDurationSec,
      );
      boss.minDistinctMinutes = spread.minRequiredMinutes;
      boss.minutesByAbility = spread.byAbility;
      boss.underSpread = spread.underSpread;
      const spreadFail = spread.underSpread.filter((u) => !missingRequired.includes(u.ability));
      if (spreadFail.length > 0) {
        const diag = diagnoseBossDeficiency(extra.boss.bossHunterStatus);
        if (diag && !boss.diagnosis) {
          boss.diagnosis = diag;
        }
        const detail = spreadFail
          .map(
            (u) =>
              `${u.ability} (${u.distinctMinutes.length} phút: ${u.distinctMinutes.join("/") || "không"})`,
          )
          .join(", ");
        reasons.push(
          `Chế độ --boss: phân bố chiêu theo phút không đạt (< ${spread.minRequiredMinutes} phút khác nhau ở phiên ${Math.round(totalDurationSec)} s): ${detail}${diag ? ` (${diag})` : ""}`,
        );
      }
    }
  }

  // 15. Chặn đường (chỉ khi bật --ambush / AMBUSH=on)
  let ambush: AmbushSoakResult | undefined;
  if (extra.ambush) {
    const a = extra.ambush;
    const ambushReasons: string[] = [];
    const maxAllowed = thresholds.maxArenaRooms ?? MAX_AMBUSH_ROOMS;
    if (a.maxActiveArenaRooms > maxAllowed) {
      ambushReasons.push(
        `Số phòng đấu trường chặn đường vượt trần: ${a.maxActiveArenaRooms} > ${maxAllowed}`,
      );
    }
    if (a.finalActiveArenaRooms > 0) {
      ambushReasons.push(
        `Rò rỉ phòng đấu trường chặn đường sau khi dừng: còn ${a.finalActiveArenaRooms} phòng (yêu cầu về 0)`,
      );
    }
    if (a.offersTotal <= 0) {
      ambushReasons.push("Chế độ --ambush: không có lượt gặp chặn đường nào (offersTotal = 0)");
    }
    ambush = {
      ...a,
      passed: ambushReasons.length === 0,
      reasons: ambushReasons,
    };
    if (ambushReasons.length > 0) {
      reasons.push(...ambushReasons);
    }
  }

  return {
    pass: reasons.length === 0,
    reasons,
    totalSamples: samples.length,
    totalDurationSec,
    warmupSec,
    startRssMb,
    endRssMb,
    postWarmupRssMb,
    rssDeltaAfterWarmupMb,
    overallRssSlopeMbPerMin,
    secondHalfRssSlopeMbPerMin,
    cpuMsPerTickAvg: Number(cpuMsAvg.toFixed(2)),
    worstTickP95AvgMs: Number(worstTickAvg.toFixed(2)),
    worstTickP95MaxMs: Number(worstTickMax.toFixed(2)),
    totalTickOverruns,
    maxWritesInflight,
    maxWritesOldestAgeMs,
    totalWritesFailed,
    maxLoopLagP99Ms: Number(maxLoopLagP99Ms.toFixed(1)),
    bytesPerTickAvg: Math.round(bytesAvg),
    bytesPerTickP95: Math.round(bytesP95),
    rxKBpsAvgPerBot: Number(rxKBpsAvg.toFixed(2)),
    initialBots,
    endBots,
    droppedBots,
    totalSampleErrors,
    metricsFetchFailedCount,
    serverLogErrors,
    monitorAlerts,
    auditErrorsTotal: extra.auditErrorsTotal,
    hongFilesCount: extra.hongFilesCount,
    currencyConservationPassed: extra.currencyConservationPassed,
    m7,
    boss,
    ambush,
    thresholds,
  };
}

/** Nhãn cảnh giới trong bảng tổng kết (chỉ số `REALMS`; soak chỉ dùng 1..4) */
const REALM_LABELS: Record<number, string> = {
  1: "Luyện Khí",
  2: "Trúc Cơ",
  3: "Kim Đan",
  4: "Nguyên Anh",
};

/**
 * Định dạng bảng tổng kết thử tải dài để in ra màn hình hoặc ghi vào báo cáo Markdown.
 */
export function formatSoakTable(res: SoakAnalysisResult): string {
  const durationMin = (res.totalDurationSec / 60).toFixed(1);
  const statusStr = res.pass ? "ĐẠT (PASS)" : "KHÔNG ĐẠT (FAIL)";
  const th = res.thresholds;

  const lines = [
    "================================================================================",
    `                     KẾT QUẢ THỬ TẢI DÀI (SOAK TEST) - ${statusStr}`,
    "================================================================================",
    `Thời lượng đo:          ${durationMin} phút (${res.totalSamples} mẫu, mỗi 10 giây)`,
    `Số bot tham gia:        ${res.initialBots} khởi tạo -> ${res.endBots} kết thúc (rớt ${res.droppedBots})`,
    "--------------------------------------------------------------------------------",
    "BỘ NHỚ TIẾN TRÌNH SERVER (VmRSS):",
    `  - Ban đầu:            ${res.startRssMb} MB`,
    `  - Sau khởi động (${(res.warmupSec / 60).toFixed(1)}m): ${res.postWarmupRssMb} MB`,
    `  - Kết thúc:           ${res.endRssMb} MB`,
    `  - Tăng sau warmup:    ${res.rssDeltaAfterWarmupMb > 0 ? "+" : ""}${res.rssDeltaAfterWarmupMb} MB (ngưỡng: <= ${th.maxRssDeltaMb.toFixed(1)} MB)`,
    `  - Dốc nửa sau (OLS):  ${res.secondHalfRssSlopeMbPerMin > 0 ? "+" : ""}${res.secondHalfRssSlopeMbPerMin} MB/phút (ngưỡng: <= ${th.maxSecondHalfSlopeMbPerMin.toFixed(2)} MB/phút)`,
    "--------------------------------------------------------------------------------",
    "SỐ ĐO VẬN HÀNH THẬT (/metrics & /proc/<pid>/sched):",
    `  - Tick p95 phòng tệ nhất: TB ${res.worstTickP95AvgMs} ms, Max ${res.worstTickP95MaxMs} ms (ngân sách: <= ${th.maxWorstTickP95Ms.toFixed(1)} ms)`,
    `  - Tick overruns (>50ms): ${res.totalTickOverruns}`,
    `  - CPU luồng chính/tick:  TB ${res.cpuMsPerTickAvg} ms/tick`,
    `  - Hàng đợi ghi nhân vật: Inflight max ${res.maxWritesInflight}, Tuổi max ${(res.maxWritesOldestAgeMs / 1000).toFixed(1)} s, Lỗi ${res.totalWritesFailed}`,
    `  - Độ trễ vòng lặp p99:   ${res.maxLoopLagP99Ms} ms (ngưỡng: <= ${th.maxLoopLagP99Ms} ms)`,
    "--------------------------------------------------------------------------------",
    "BĂNG THÔNG WEBSOCKET CLIENT:",
    `  - Nhận trung bình:       ${res.bytesPerTickAvg} B/tick (ngân sách: <= ${th.maxBytesPerTick} B/tick)`,
    `  - Phân vị p95:           ${res.bytesPerTickP95} B/tick`,
    `  - Băng thông nhận TB:    ${res.rxKBpsAvgPerBot} KB/s mỗi bot`,
    "--------------------------------------------------------------------------------",
    "TOÀN VẸN DỮ LIỆU & TÍNH ỔN ĐỊNH:",
    `  - Cảnh báo giám sát:     ${res.monitorAlerts} (yêu cầu: <= ${th.maxMonitorAlerts})`,
    `  - Lỗi log server:        ${res.serverLogErrors} (yêu cầu: <= ${th.maxServerLogErrors})`,
    `  - Lỗi gọi /metrics:      ${res.metricsFetchFailedCount} (yêu cầu: 0)`,
    `  - kiem-save sau soak:    ${res.auditErrorsTotal ?? 0} lỗi (yêu cầu: 0)`,
    `  - Tệp hỏng (*.hong-*):   ${res.hongFilesCount ?? 0} (yêu cầu: 0)`,
    `  - Bảo toàn tiền tệ:      ${res.currencyConservationPassed === false ? "KHÔNG ĐẠT" : "ĐẠT"}`,
  ];

  if (res.m7) {
    const m = res.m7;
    const realmLine = Object.entries(m.realmCounts)
      .map(([r, n]) => [Number(r), n] as const)
      .sort((a, b) => a[0] - b[0])
      .map(([r, n]) => `${REALM_LABELS[r] ?? `Cảnh giới ${r}`} ${n}`)
      .join(" | ");
    const castLine = Object.entries(m.skillCastCounts)
      .filter(([, n]) => n > 0)
      .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
      .map(([id, n]) => `${id} ${n}`)
      .join(", ");
    lines.push(
      "--------------------------------------------------------------------------------",
      "NỘI DUNG M7 (--m7: sổ chiêu, Nguyên Anh ở Hàn Vân Lĩnh):",
      `  - Bot theo cảnh giới:    ${realmLine || "(không có)"}`,
      `  - Lượt thi triển chiêu:  ${m.totalSkillCasts} (máy chủ xác nhận qua fx cast)`,
      `  - Chiêu Nguyên Anh:      ${m.requiredSkillIds.length - m.missingRequired.length}/${m.requiredSkillIds.length} có lượt thi triển (yêu cầu: đủ)`,
      `  - Chiêu chưa thi triển:  ${m.notCast.length === 0 ? "(không có, cả game đều được dùng)" : m.notCast.join(", ")}`,
      `  - Theo từng chiêu:       ${castLine || "(không có)"}`,
    );
  }

  if (res.boss) {
    const b = res.boss;
    const castLine = Object.entries(b.abilityCastCounts)
      .filter(([, n]) => n > 0)
      .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
      .map(([id, n]) => `${id} ${n}`)
      .join(", ");
    lines.push(
      "--------------------------------------------------------------------------------",
      "BỘ CHIÊU TRÙM (BOSS_MOVES=on):",
      `  - Tổng lượt thi triển:   ${b.totalAbilityCasts} (máy chủ xác nhận qua fx bossCast)`,
      `  - Chiêu bắt buộc:        ${b.requiredAbilities.length - b.missingRequired.length}/${b.requiredAbilities.length} có lượt thi triển`,
      `  - Theo từng chiêu:       ${castLine || "(không có)"}`,
    );
    if (b.underSpread && b.underSpread.length > 0) {
      const warnDetail = b.underSpread
        .map((u) => `${u.ability} (${u.distinctMinutes.length} phút)`)
        .join(", ");
      const reqMins = b.minDistinctMinutes ?? BOSS_SPREAD_MIN_MINUTES_LONG;
      lines.push(`  - ⚠ Phân bố phút chưa đạt (< ${reqMins} phút): ${warnDetail}`);
    }
    if (b.timeline && b.timeline.length > 0) {
      lines.push("  - Dòng thời gian chiêu trùm theo phút:");
      const castsByMin: Record<number, Record<string, number>> = {};
      for (const ev of b.timeline) {
        castsByMin[ev.minute] ??= {};
        castsByMin[ev.minute][ev.ability] = (castsByMin[ev.minute][ev.ability] ?? 0) + 1;
      }
      for (const min of Object.keys(castsByMin)
        .map(Number)
        .sort((a, b) => a - b)) {
        const detail = Object.entries(castsByMin[min])
          .map(([ab, count]) => `${ab}: ${count}`)
          .join(", ");
        lines.push(`      + Phút ${String(min).padStart(2, "0")}: ${detail}`);
      }
    }
    if (b.huntersTimeline && b.huntersTimeline.length > 0) {
      lines.push("  - Trạng thái nhóm săn trùm theo phút:");
      lines.push(
        "      Phút | Săn trùm | Hắc Phong | Nghỉ/đả tọa | Chết/Phàm nhân | Mất kết nối | Trùm thấy | Bản đồ khác",
      );
      for (const s of b.huntersTimeline) {
        const otherMaps = Object.entries(s.byMap)
          .filter(([m]) => m !== "hac_phong")
          .map(([m, count]) => `${m}: ${count}`)
          .join(", ");
        const otherStr = otherMaps || "0";
        lines.push(
          `      ${String(s.minute).padStart(4)} | ${String(s.totalHunters).padStart(8)} | ${String(s.inHacPhong).padStart(9)} | ${String(s.resting).padStart(11)} | ${String(s.dead).padStart(14)} | ${String(s.disconnected ?? 0).padStart(11)} | ${String(s.bossesVisible ?? 0).padStart(9)} | ${otherStr}`,
        );
      }
    }
    if (b.diagnosis) {
      lines.push(`  - Gợi ý nguyên nhân:     ${b.diagnosis}`);
    }
  }

  if (res.ambush) {
    const a = res.ambush;
    lines.push(
      "--------------------------------------------------------------------------------",
      "CHẶN ĐƯỜNG (AMBUSH=on):",
      `  - Số lần bị chặn:       ${a.offersTotal} lần`,
      `  - Lựa chọn hộp thoại:   Chiến: ${a.fightTotal} | Bỏ chạy: ${a.fleeCoinTotal + a.fleeExpTotal} (Linh thạch: ${a.fleeCoinTotal}, Tu vi: ${a.fleeExpTotal})`,
      `  - Thoát giữa trận:      ${a.midFleeTotal} lần`,
      `  - Kết quả đấu trường:   Thắng: ${a.wonTotal} | Thua: ${a.lostTotal} | Chạy thoát: ${a.fledTotal} | Hết giờ: ${a.timeoutTotal} | Rớt: ${a.droppedTotal} | Huỷ: ${a.canceledTotal}`,
      `  - Phòng đấu trường:     Tối đa đồng thời: ${a.maxActiveArenaRooms}/${res.thresholds.maxArenaRooms ?? MAX_AMBUSH_ROOMS} | Cuối cùng: ${a.finalActiveArenaRooms} (yêu cầu: 0)`,
    );
  }
  lines.push("================================================================================");

  if (!res.pass) {
    lines.push("LÝ DO KHÔNG ĐẠT:");
    for (const r of res.reasons) {
      lines.push(`  [X] ${r}`);
    }
    lines.push("================================================================================");
  }

  return lines.join("\n");
}
