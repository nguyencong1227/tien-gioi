// Script CHỈ-ĐỌC đo thọ nguyên (mục 118, lát 5 #3352): phân bố `outMs` theo cảnh giới, tuổi theo cảnh giới, tỉ lệ thời gian trong trấn.
// Đọc tệp lưu nhân vật (`life.ageMy`, `life.outMs`, `life.playMs`, `realm`) + nhật ký kiểm toán (audit `life.realm`).
// Chạy trên dữ liệu mẫu tự dựng; KHÔNG đụng thư mục bản chạy thật; đầu ra KHÔNG chứa đạo hiệu / tên người chơi.
//
// Cách dùng:
//   npm run tho-nguyen-so-do -w server -- --dir=data/players --audit=path/to/audit.log
//   npm run tho-nguyen-so-do -w server -- --sample        # chạy trên dữ liệu mẫu tự dựng (mặc định an toàn)
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import {
  REALMS,
  realmLabel,
  START_AGE,
  THO_MAX_AGE,
  THO_NO_MAX_REALM,
  ageFromMy,
} from "@tien-gioi/shared";

/** Số đo thọ nguyên của một nhân vật (chỉ phía máy chủ, từ `LifeCounters`). */
export interface LifeMeasure {
  /** Cảnh giới hiện tại (chỉ số `REALMS`). */
  realm: number;
  /** Phần nghìn năm đã trôi kể từ `START_AGE` (mục 2.1). */
  ageMy: number;
  /** Ms đã ở NGOÀI trấn tính theo từng cảnh giới (độ dài `THO_NO_MAX_REALM`, chỉ số theo `REALMS`). */
  outMs: number[];
  /** Thời gian chơi thật của kiếp (ms). */
  playMs: number;
}

/** Một sự kiện audit `life.realm` (đột phá / mất kiếp): cảnh giới, `outMs` của cảnh giới đó, `playMs`, tuổi hiển thị. */
export interface LifeRealmEvent {
  realm: number;
  outMs: number;
  playMs: number;
  age: number;
}

/** Bộ số liệu đầu vào: các nhân vật đã đọc + các sự kiện audit `life.realm`. */
export interface ThoNguyenSample {
  players: LifeMeasure[];
  lifeRealmEvents: LifeRealmEvent[];
}

/** Tổng hợp một cột số (min / max / median / mean) — dùng chung cho tuổi. */
export interface ColStats {
  min: number;
  max: number;
  median: number;
  mean: number;
}

export function calcStats(numbers: number[]): ColStats {
  if (numbers.length === 0) return { min: 0, max: 0, median: 0, mean: 0 };
  const sorted = [...numbers].sort((a, b) => a - b);
  const min = sorted[0];
  const max = sorted[sorted.length - 1];
  const sum = sorted.reduce((acc, val) => acc + val, 0);
  const mean = sum / sorted.length;
  const n = sorted.length;
  const mid = Math.floor(n / 2);
  const median = n % 2 === 0 ? (sorted[mid - 1] + sorted[mid]) / 2 : sorted[mid];
  return { min, max, median, mean };
}

/** Chỉ số `REALMS` đầu tiên KHÔNG có thọ tối đa (Luyện Hư); duyệt theo đó tránh ghi số cứng. */
const MAX_REALM_IDX = THO_NO_MAX_REALM;

function finiteNonNeg(v: unknown): number {
  return typeof v === "number" && Number.isFinite(v) && v >= 0 ? v : 0;
}

function clampRealm(v: unknown): number {
  return typeof v === "number" && Number.isInteger(v) && v >= 0 && v < REALMS.length ? v : 0;
}

/**
 * Lấy bộ số đo thọ nguyên từ một object tệp lưu nhân vật. Trả `null` nếu object KHÔNG có `life` hợp lệ
 * (nhân vật cũ chưa có trường thọ nguyên vẫn trả được bộ số 0 — tính năng mới nên tuổi bắt đầu từ `START_AGE`).
 */
export function parseLifeMeasure(raw: unknown): LifeMeasure | null {
  if (typeof raw !== "object" || raw === null || Array.isArray(raw)) return null;
  const data = raw as Record<string, unknown>;
  const life = data.life;
  if (typeof life !== "object" || life === null || Array.isArray(life)) {
    // KHÔNG có bộ đếm kiếp → KHÔNG có số đo thọ nguyên (nhân vật lỗi / chưa đủ cấu trúc).
    return null;
  }
  const l = life as Record<string, unknown>;
  const outMsRaw = l.outMs;
  const outMs: number[] = Array.isArray(outMsRaw)
    ? outMsRaw.slice(0, MAX_REALM_IDX).map(finiteNonNeg)
    : [];
  return {
    realm: clampRealm(data.realm),
    ageMy: finiteNonNeg(l.ageMy),
    outMs,
    playMs: finiteNonNeg(l.playMs),
  };
}

/** Parse một dòng nhật ký kiểm toán: trả sự kiện `life.realm` nếu khớp, ngược lại `null`. */
export function parseAuditLine(line: string): LifeRealmEvent | null {
  const t = line.trim();
  if (!t || !t.includes("life.realm")) return null;
  let obj: unknown;
  try {
    obj = JSON.parse(t);
  } catch {
    return null;
  }
  if (typeof obj !== "object" || obj === null) return null;
  const o = obj as Record<string, unknown>;
  if (o.ev !== "life.realm") return null;
  return {
    realm: clampRealm(o.realm),
    outMs: finiteNonNeg(o.outMs),
    playMs: finiteNonNeg(o.playMs),
    age: finiteNonNeg(o.age),
  };
}

export interface RealmDist {
  realm: number;
  label: string;
  ms: number;
  hours: number;
  /** Tỉ lệ trên TỔNG ms ngoài trấn (theo `outMs` của mọi nhân vật). */
  pctOfTotal: number;
}

export interface AgeByRealm {
  realm: number;
  label: string;
  count: number;
  /** Tuổi hiển thị = `START_AGE + floor(ageMy/1000)`. */
  meanAge: number;
  medianAge: number;
  maxAge: number;
  /** Thọ tối đa (năm) của cảnh giới, `null` khi Luyện Hư trở lên (không chết già). */
  maxTho: number | null;
}

export interface ThoNguyenReport {
  playerCount: number;
  /** Tổng ms ngoài trấn gộp mọi cảnh giới. */
  totalOutMs: number;
  /** Tổng ms chơi, gộp mọi nhân vật. */
  totalPlayMs: number;
  /** Phân bố ms ngoài trấn theo cảnh giới (chỉ những cảnh giới có ms > 0). */
  outMsByRealm: RealmDist[];
  /** Tuổi theo cảnh giới (chỉ những cảnh giới có >= 1 nhân vật). */
  ageByRealm: AgeByRealm[];
  /** Tỉ lệ thời gian TRONG trấn = (playMs − tổng outMs của nhân vật) / playMs, trung bình theo nhân vật. */
  inTownRatio: ColStats;
  /** Số sự kiện audit `life.realm` đã đọc. */
  lifeRealmEvents: number;
}

/**
 * Tính báo cáo số đo từ bộ số liệu. `outMs` gộp theo cảnh giới (tổng qua mọi nhân vật); tuổi nhóm theo cảnh giới hiện tại;
 * tỉ lệ trong trấn tính trên từng nhân vật rồi trung bình. KHÔNG phụ thuộc dữ liệu thật — mọi giá trị đến từ đầu vào.
 */
export function measureThoNguyen(sample: ThoNguyenSample): ThoNguyenReport {
  const { players } = sample;
  const outMsSum = new Array<number>(MAX_REALM_IDX).fill(0);
  const ageAcc: number[][] = Array.from({ length: REALMS.length }, () => []);
  const inTownRatios: number[] = [];
  let totalOutMs = 0;
  let totalPlayMs = 0;

  for (const p of players) {
    // Phân bố outMs theo cảnh giới.
    for (let i = 0; i < MAX_REALM_IDX && i < p.outMs.length; i++) {
      outMsSum[i] += p.outMs[i];
      totalOutMs += p.outMs[i];
    }
    // Tuổi theo cảnh giới hiện tại.
    if (p.realm >= 0 && p.realm < ageAcc.length) ageAcc[p.realm].push(ageFromMy(p.ageMy));
    // Tỉ lệ thời gian trong trấn của nhân vật.
    if (p.playMs > 0) {
      const out = p.outMs.reduce((a, b) => a + b, 0);
      inTownRatios.push(Math.max(0, Math.min(1, (p.playMs - out) / p.playMs)));
    }
    totalPlayMs += p.playMs;
  }

  const outMsByRealm: RealmDist[] = [];
  for (let i = 0; i < MAX_REALM_IDX; i++) {
    if (outMsSum[i] > 0) {
      outMsByRealm.push({
        realm: i,
        label: realmLabel(i, 0),
        ms: outMsSum[i],
        hours: outMsSum[i] / (1000 * 60 * 60),
        pctOfTotal: totalOutMs > 0 ? (outMsSum[i] / totalOutMs) * 100 : 0,
      });
    }
  }

  const ageByRealm: AgeByRealm[] = [];
  for (let i = 0; i < REALMS.length; i++) {
    if (ageAcc[i].length > 0) {
      const s = calcStats(ageAcc[i]);
      ageByRealm.push({
        realm: i,
        label: realmLabel(i, 0),
        count: ageAcc[i].length,
        meanAge: s.mean,
        medianAge: s.median,
        maxAge: s.max,
        maxTho: i < THO_MAX_AGE.length ? THO_MAX_AGE[i] : null,
      });
    }
  }

  return {
    playerCount: players.length,
    totalOutMs,
    totalPlayMs,
    outMsByRealm,
    ageByRealm,
    inTownRatio: calcStats(inTownRatios),
    lifeRealmEvents: sample.lifeRealmEvents.length,
  };
}

/** Dữ liệu mẫu tự dựng (KHÔNG chứa đạo hiệu): vài nhân vật ở các cảnh giới + một sự kiện audit. */
export function sampleData(): ThoNguyenSample {
  const mk = (realm: number, ageMy: number, outMs: number[], playMs: number): LifeMeasure => ({
    realm,
    ageMy,
    outMs,
    playMs,
  });
  // Phàm Nhân: trẻ, chủ yếu trong trấn (outMs nhỏ so với playMs).
  const fanFan = mk(0, 200, [60_000], 3_600_000); // ageMy 200 → 16 + floor(200/1000)=16 tuổi
  // Luyện Khí: ở ngoài trấn nhiều hơn.
  const luanKhi = mk(1, 5_000, [3_600_000, 600_000], 7_200_000); // tuổi 16+5=21
  // Trúc Cơ: lớn tuổi hơn, ngoài trấn chiếm phần lớn.
  const trucCo = mk(2, 60_000, [10_000_000, 4_000_000, 2_000_000], 18_000_000); // tuổi 16+60=76
  return {
    players: [fanFan, luanKhi, trucCo],
    lifeRealmEvents: [{ realm: 2, outMs: 10_000_000, playMs: 18_000_000, age: ageFromMy(60_000) }],
  };
}

function readPlayersFromDir(dir: string): LifeMeasure[] {
  if (!existsSync(dir)) {
    throw new Error(`Thư mục tệp lưu KHÔNG tồn tại: ${dir}`);
  }
  const st = statSync(dir);
  if (!st.isDirectory()) throw new Error(`Path KHÔNG phải thư mục: ${dir}`);
  const out: LifeMeasure[] = [];
  for (const name of readdirSync(dir)) {
    if (!name.endsWith(".json")) continue;
    const full = path.join(dir, name);
    if (!statSync(full).isFile()) continue;
    try {
      const m = parseLifeMeasure(JSON.parse(readFileSync(full, "utf8")));
      if (m) out.push(m);
    } catch {
      // File hỏng / KHÔNG phải object hợp lệ: bỏ qua (script đo, KHÔNG kiểm toàn vẹn — việc của audit-saves).
    }
  }
  return out;
}

function readAuditEvents(file: string): LifeRealmEvent[] {
  if (!existsSync(file)) throw new Error(`File audit log KHÔNG tồn tại: ${file}`);
  const out: LifeRealmEvent[] = [];
  for (const line of readFileSync(file, "utf8").split(/\r?\n/)) {
    const e = parseAuditLine(line);
    if (e) out.push(e);
  }
  return out;
}

function fmtHours(ms: number): string {
  return (ms / (1000 * 60 * 60)).toFixed(1);
}

function printReport(r: ThoNguyenReport): void {
  console.log("=== SỐ ĐO THỌ NGUYÊN (mục 118, lát 5 #3352) ===");
  console.log(
    `Nhân vật: ${r.playerCount} | Tổng ms chơi: ${fmtHours(r.totalPlayMs)}h | Tổng ms NGOÀI trấn: ${fmtHours(r.totalOutMs)}h`,
  );
  console.log(`Sự kiện audit life.realm: ${r.lifeRealmEvents}`);
  console.log("");
  console.log("--- Phân bố ms NGOÀI trấn theo cảnh giới ---");
  if (r.outMsByRealm.length === 0) {
    console.log("(không có ms ngoài trấn)");
  } else {
    for (const d of r.outMsByRealm) {
      console.log(`  ${d.label}: ${fmtHours(d.ms)}h (${d.pctOfTotal.toFixed(1)}% tổng ngoài trấn)`);
    }
  }
  console.log("");
  console.log("--- Tuổi theo cảnh giới (hiển thị = START_AGE + floor(ageMy/1000)) ---");
  if (r.ageByRealm.length === 0) {
    console.log("(không có nhân vật)");
  } else {
    for (const a of r.ageByRealm) {
      const tho = a.maxTho === null ? "vô hạn" : `${a.maxTho}n`;
      console.log(
        `  ${a.label} (${a.count}): trung bình ${a.meanAge.toFixed(1)}n, giữa ${a.medianAge.toFixed(0)}n, lớn nhất ${a.maxAge}n | thọ tối đa ${tho}`,
      );
    }
  }
  console.log("");
  console.log("--- Tỉ lệ thời gian TRONG trấn (trung bình theo nhân vật) ---");
  console.log(
    `  trung bình ${(r.inTownRatio.mean * 100).toFixed(1)}% | nhỏ nhất ${(r.inTownRatio.min * 100).toFixed(1)}% | lớn nhất ${(r.inTownRatio.max * 100).toFixed(1)}%`,
  );
}

function parseArgs(argv: string[]): { dir?: string; audit?: string; sample: boolean } {
  const out: { dir?: string; audit?: string; sample: boolean } = { sample: false };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === "--sample") out.sample = true;
    else if (a.startsWith("--dir=")) out.dir = a.slice("--dir=".length);
    else if (a.startsWith("--audit=")) out.audit = a.slice("--audit=".length);
  }
  return out;
}

/** Chạy script: đọc dữ liệu (mẫu hoặc từ --dir/--audit), tính + in báo cáo. Trả report để test dùng. */
export function run(argv: string[] = process.argv.slice(2)): ThoNguyenReport {
  const args = parseArgs(argv);
  let players: LifeMeasure[];
  let events: LifeRealmEvent[];
  if (args.sample || (!args.dir && !args.audit)) {
    const s = sampleData();
    players = s.players;
    events = s.lifeRealmEvents;
    console.log("(chạy trên dữ liệu mẫu tự dựng — --dir/--audit để đọc dữ liệu thật)");
  } else {
    players = args.dir ? readPlayersFromDir(args.dir) : [];
    events = args.audit ? readAuditEvents(args.audit) : [];
  }
  const report = measureThoNguyen({ players, lifeRealmEvents: events });
  printReport(report);
  return report;
}

// Chạy khi invoked trực tiếp (không phải import).
if (import.meta.url === `file://${process.argv[1]}`) {
  run();
}

// Khởi tạo START_AGE reference (giữ cho compiler biết hằng được dùng, tránh tree-shake cảnh báo).
void START_AGE;
