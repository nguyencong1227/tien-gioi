// Script CHỈ-ĐỌC đo thọ nguyên (mục 118, lát 5 #3352): phân bố outMs theo cảnh giới (kèm phân bố theo nhân vật),
// tuổi theo cảnh giới, H_r (giờ ngoài trấn để xong một cảnh giới) từ sự kiện audit `life.realm` (why=breakthrough),
// và tỉ lệ thời gian trong trấn (chỉ tính nhân vật có tích outMs).
// Đọc tệp lưu nhân vật (`life.ageMy`, `life.outMs`, `life.playMs`, `realm`) + nhật ký kiểm toán (audit `life.realm`).
// Chạy trên dữ liệu mẫu tự dựng; KHÔNG đụng thư mục bản chạy thật; đầu ra KHÔNG chứa đạo hiệu / tên người chơi.
//
// Cách dùng:
//   npm run tho-nguyen-so-do -w server -- --dir=data/players --audit=path/to/audit.log
//   npm run tho-nguyen-so-do -w server -- --sample        # chạy trên dữ liệu mẫu tự dựng (mặc định an toàn)
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import { REALMS, THO_MAX_AGE, THO_NO_MAX_REALM, ageFromMy } from "@tien-gioi/shared";

/** Số đo thọ nguyên của một nhân vật (chỉ phía máy chủ, từ `LifeCounters`). */
export interface LifeMeasure {
  /** Cảnh giới hiện tại (chỉ số `REALMS`). */
  realm: number;
  /** Phần nghìn năm đã trôi kể từ START_AGE (mục 2.1). */
  ageMy: number;
  /** Ms đã ở NGOÀI trấn tính theo từng cảnh giới (độ dài `THO_NO_MAX_REALM`, chỉ số theo `REALMS`). */
  outMs: number[];
  /** Thời gian chơi thật của kiếp (ms). */
  playMs: number;
}

/** Một sự kiện audit `life.realm` (đột phá / mất kiếp): cảnh giới, `outMs` của cảnh giới đó, `playMs`, tuổi hiển thị. */
export interface LifeRealmEvent {
  realm: number;
  /** `breakthrough` (đột phá hoàn tất cảnh giới — đếm vào H_r) / `reset` (mất kiếp — đếm riêng) / `null` (dòng cũ KHÔNG có why, coi như breakthrough). */
  why: string | null;
  /** Ms ngoài trấn của cảnh giới tại thời điểm sự kiện. */
  outMs: number;
  /** Thời gian chơi thật của kiếp (ms). */
  playMs: number;
  /** Tuổi hiển thị tại thời điểm sự kiện (`START_AGE + floor(ageMy/1000)`). */
  age: number;
}

/** Bộ số liệu đầu vào: các nhân vật đã đọc + các sự kiện audit `life.realm`. */
export interface ThoNguyenSample {
  players: LifeMeasure[];
  lifeRealmEvents: LifeRealmEvent[];
}

/** Tổng hợp một cột số (count / min / max / median / mean). */
export interface ColStats {
  count: number;
  min: number;
  max: number;
  median: number;
  mean: number;
}

export function calcStats(numbers: number[]): ColStats {
  const count = numbers.length;
  if (count === 0) return { count: 0, min: 0, max: 0, median: 0, mean: 0 };
  const sorted = [...numbers].sort((a, b) => a - b);
  const min = sorted[0];
  const max = sorted[sorted.length - 1];
  const sum = sorted.reduce((acc, val) => acc + val, 0);
  const mean = sum / count;
  const mid = Math.floor(count / 2);
  const median = count % 2 === 0 ? (sorted[mid - 1] + sorted[mid]) / 2 : sorted[mid];
  return { count, min, max, median, mean };
}

/** Chỉ số `REALMS` đầu tiên KHÔNG có thọ tối đa (Luyện Hư); duyệt theo đó tránh ghi số cứng. */
const MAX_REALM_IDX = THO_NO_MAX_REALM;

function finiteNonNeg(v: unknown): number {
  return typeof v === "number" && Number.isFinite(v) && v >= 0 ? v : 0;
}

function clampRealm(v: unknown): number {
  return typeof v === "number" && Number.isInteger(v) && v >= 0 && v < REALMS.length ? v : 0;
}

function isValidRealm(v: unknown): boolean {
  return typeof v === "number" && Number.isInteger(v) && v >= 0 && v < REALMS.length;
}

/**
 * Lấy bộ số đo thọ nguyên từ một object tệp lưu nhân vật. Trả `null` nếu object KHÔNG có `life` hợp lệ
 * (nhân vật cũ chưa có trường thọ nguyên — chỉ tính hồ sơ CÓ `life`; tuổi bắt đầu từ START_AGE khi bật cờ).
 */
export function parseLifeMeasure(raw: unknown): LifeMeasure | null {
  if (typeof raw !== "object" || raw === null || Array.isArray(raw)) return null;
  const data = raw as Record<string, unknown>;
  const life = data.life;
  if (typeof life !== "object" || life === null || Array.isArray(life)) {
    // KHÔNG có bộ đếm kiếp → KHÔNG có số đo thọ nguyên (chỉ tính hồ sơ có `life`).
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

/**
 * Parse một dòng nhật ký kiểm toán: trả sự kiện `life.realm` nếu khớp. BỎ LỠ dòng có `realm` hỏng
 * (KHÔNG đưa về Phàm Nhân như clampRealm — sự kiện sai cảnh giới thì KHÔNG đáng tin để đo H_r).
 */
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
  if (!isValidRealm(o.realm)) return null; // A#3: sự kiện hỏng cảnh giới → bỏ dòng.
  const whyRaw = o.why;
  return {
    realm: o.realm as number,
    why: typeof whyRaw === "string" ? whyRaw : null,
    outMs: finiteNonNeg(o.outMs),
    playMs: finiteNonNeg(o.playMs),
    age: finiteNonNeg(o.age),
  };
}

export interface RealmDist {
  realm: number;
  /** Tên cảnh giới (`REALMS[realm].name`, KHÔNG kèm bậc nhỏ). */
  name: string;
  /** Tổng ms ngoài trấn của cảnh giới (gộp mọi nhân vật). */
  ms: number;
  hours: number;
  /** Tỉ lệ trên TỔNG ms ngoài trấn (theo `outMs` của mọi nhân vật). */
  pctOfTotal: number;
  /** Phân bố ms ngoài trấn theo nhân vật CÓ `outMs[realm] > 0` (count/min/median/mean/max). */
  perPlayer: ColStats;
}

export interface AgeByRealm {
  realm: number;
  /** Tên cảnh giới (`REALMS[realm].name`). */
  name: string;
  count: number;
  /** Tuổi hiển thị = `START_AGE + floor(ageMy/1000)`. */
  meanAge: number;
  medianAge: number;
  maxAge: number;
  /** Thọ tối đa (năm) của cảnh giới, `null` khi Luyện Hư trở lên (không chết già). */
  maxTho: number | null;
}

/** Thống kê H_r (giờ ngoài trấn để xong một cảnh giới) từ các sự kiện audit `why: "breakthrough"`. */
export interface HrsByRealm {
  realm: number;
  name: string;
  /** Số lần đột phá hoàn tất cảnh giới này (mẫu H_r). */
  count: number;
  /** Ms ngoài trấn để xong cảnh giới (outMs tại sự kiện đột phá) — phân bố theo lần. */
  outMs: ColStats;
  /** Tuổi tại thời điểm đột phá — phân bố theo lần. */
  age: ColStats;
}

/** Sự kiện mất kiếp (`why: "reset"`) — đếm riêng, KHÔNG trộn vào H_r. */
export interface ResetEvents {
  /** Tổng số sự kiện mất kiếp. */
  count: number;
  /** Số mất kiếp theo cảnh giới hiện tại (chỉ số `REALMS`, độ dài `REALMS.length`). */
  byRealm: number[];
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
  /** Tỉ lệ thời gian TRONG trấn (trung bình theo nhân vật đủ điều kiện — xem `note`). */
  inTownRatio: ColStats;
  /** Số nhân vật bị loại khỏi tỉ lệ trong trấn (tổng outMs = 0 hoặc cảnh giới >= Luyện Hư). */
  inTownExcluded: number;
  /** H_r: giờ ngoài trấn để xong cảnh giới, từ sự kiện audit breakthrough (theo cảnh giới vừa hoàn tất). */
  hrsByRealm: HrsByRealm[];
  /**
   * Sự kiện breakthrough có `outMs = 0` (cờ THO_NGUYEN tắt khi tích outMs nhưng audit vẫn ghi) — KHÔNG đáng tin
   * để đo H_r (gộp vào sẽ kéo trung vị về 0), đếm riêng, KHÔNG đưa vào `hrsByRealm` (A, lượt 295).
   */
  hrsExcluded: number;
  /** Sự kiện mất kiếp (reset) — đếm riêng. */
  resets: ResetEvents;
  /** Số sự kiện audit `life.realm` đã đọc. */
  lifeRealmEvents: number;
  /** Ghi chú giới hạn của các số đo (in-town ratio, H_r). */
  note: string;
}

/**
 * Tính báo cáo số đo từ bộ số liệu.
 * - `outMsByRealm`: tổng + phân bố theo nhân vật (C#2).
 * - `hrsByRealm`: H_r từ sự kiện audit `why: breakthrough` (đột phá) có `outMs > 0`; `reset` (mất kiếp) đếm riêng (A#1, C#1).
 * - `hrsExcluded`: breakthrough có `outMs = 0` (cờ THO_NGUYEN tắt khi tích nhưng audit vẫn ghi) — đếm riêng, KHÔNG kéo H_r (A, lượt 295).
 * - Tỉ lệ trong trấn CHỈ tính nhân vật có tổng outMs > 0 VÀ dưới Luyện Hư (A#2); những người còn lại ghi vào `inTownExcluded`.
 */
export function measureThoNguyen(sample: ThoNguyenSample): ThoNguyenReport {
  const { players, lifeRealmEvents: events } = sample;
  const outMsSum = new Array<number>(MAX_REALM_IDX).fill(0);
  const perPlayerOut: number[][] = Array.from({ length: MAX_REALM_IDX }, () => []);
  const ageAcc: number[][] = Array.from({ length: REALMS.length }, () => []);
  const inTownRatios: number[] = [];
  let inTownExcluded = 0;
  let totalOutMs = 0;
  let totalPlayMs = 0;

  for (const p of players) {
    const playerOutTotal = p.outMs.reduce((a, b) => a + b, 0);
    // Phân bố outMs theo cảnh giới (tổng + theo nhân vật có outMs[i] > 0).
    for (let i = 0; i < MAX_REALM_IDX && i < p.outMs.length; i++) {
      outMsSum[i] += p.outMs[i];
      totalOutMs += p.outMs[i];
      if (p.outMs[i] > 0) perPlayerOut[i].push(p.outMs[i]);
    }
    // Tuổi theo cảnh giới hiện tại.
    if (p.realm >= 0 && p.realm < ageAcc.length) ageAcc[p.realm].push(ageFromMy(p.ageMy));
    // Tỉ lệ thời gian trong trấn: CHỈ tính nhân vật có tổng outMs > 0 VÀ dưới Luyện Hư (A#2).
    // Nhân vật chơi khi cờ THO_NGUYEN tắt (outMs = 0) hoặc Luyện Hư trở lên (không tích outMs) bị loại.
    if (playerOutTotal > 0 && p.realm < THO_NO_MAX_REALM) {
      inTownRatios.push(Math.max(0, Math.min(1, (p.playMs - playerOutTotal) / p.playMs)));
    } else {
      inTownExcluded++;
    }
    totalPlayMs += p.playMs;
  }

  // H_r (breakthrough, outMs > 0) + reset + hrsExcluded — từ sự kiện audit, tách theo `why` / `outMs` (A#1, C#1, A l295).
  const brOut: number[][] = Array.from({ length: MAX_REALM_IDX }, () => []);
  const brAge: number[][] = Array.from({ length: MAX_REALM_IDX }, () => []);
  const resetByRealm = new Array<number>(REALMS.length).fill(0);
  let resetCount = 0;
  let hrsExcluded = 0;
  for (const e of events) {
    if (e.why === "reset") {
      // Mất kiếp: đếm riêng, KHÔNG kéo H_r.
      resetCount++;
      if (e.realm >= 0 && e.realm < resetByRealm.length) resetByRealm[e.realm]++;
    } else if (e.realm >= 0 && e.realm < MAX_REALM_IDX) {
      // breakthrough dưới Luyện Hư mà outMs = 0 (cờ THO_NGUYEN tắt khi tích, audit vẫn ghi): KHÔNG đưa vào H_r, đếm riêng.
      // Từ Luyện Hư trở lên vốn không tích outMs nên bỏ hẳn, không tính là "cờ tắt".
      if (e.outMs === 0) hrsExcluded++;
      else {
        brOut[e.realm].push(e.outMs);
        brAge[e.realm].push(e.age);
      }
    }
  }

  const totalOutMsAll = outMsSum.reduce((a, b) => a + b, 0);
  const outMsByRealm: RealmDist[] = [];
  for (let i = 0; i < MAX_REALM_IDX; i++) {
    if (outMsSum[i] > 0) {
      outMsByRealm.push({
        realm: i,
        name: REALMS[i].name,
        ms: outMsSum[i],
        hours: outMsSum[i] / (1000 * 60 * 60),
        pctOfTotal: totalOutMsAll > 0 ? (outMsSum[i] / totalOutMsAll) * 100 : 0,
        perPlayer: calcStats(perPlayerOut[i]),
      });
    }
  }

  const ageByRealm: AgeByRealm[] = [];
  for (let i = 0; i < REALMS.length; i++) {
    if (ageAcc[i].length > 0) {
      const s = calcStats(ageAcc[i]);
      ageByRealm.push({
        realm: i,
        name: REALMS[i].name,
        count: s.count,
        meanAge: s.mean,
        medianAge: s.median,
        maxAge: s.max,
        maxTho: i < THO_MAX_AGE.length ? THO_MAX_AGE[i] : null,
      });
    }
  }

  const hrsByRealm: HrsByRealm[] = [];
  for (let i = 0; i < MAX_REALM_IDX; i++) {
    if (brOut[i].length > 0) {
      hrsByRealm.push({
        realm: i,
        name: REALMS[i].name,
        count: brOut[i].length,
        outMs: calcStats(brOut[i]),
        age: calcStats(brAge[i]),
      });
    }
  }

  const note =
    `Tỉ lệ trong trấn CHỈ tính ${players.length - inTownExcluded}/${players.length} nhân vật ` +
    `(có tổng outMs > 0 và dưới Luyện Hư); ${inTownExcluded} bị loại (chơi khi cờ THO_NGUYEN tắt, hoặc Luyện Hư trở lên không tích outMs). ` +
    `H_r lấy từ sự kiện audit breakthrough (đột phá hoàn tất cảnh giới) CÓ outMs > 0; ` +
    `${hrsExcluded} breakthrough có outMs = 0 (cờ tắt khi tích, audit vẫn ghi) đếm riêng, KHÔNG kéo trung vị H_r về 0; ` +
    `reset (mất kiếp) đếm riêng, KHÔNG trộn. ` +
    `Cờ bật giữa chừng một cảnh giới thì outMs của cảnh giới đó chỉ tính một phần, script không phát hiện được.`;

  return {
    playerCount: players.length,
    totalOutMs,
    totalPlayMs,
    outMsByRealm,
    ageByRealm,
    inTownRatio: calcStats(inTownRatios),
    inTownExcluded,
    hrsByRealm,
    hrsExcluded,
    resets: { count: resetCount, byRealm: resetByRealm },
    lifeRealmEvents: events.length,
    note,
  };
}

/** Dữ liệu mẫu tự dựng (KHÔNG chứa đạo hiệu): vài nhân vật ở các cảnh giới + sự kiện audit breakthrough/reset. */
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
  // Nhân vật chơi khi cờ THO_NGUYEN TẮT: outMs = 0 → bị loại khỏi tỉ lệ trong trấn (A#2).
  const tatCo = mk(1, 500, [], 5_000_000);
  return {
    players: [fanFan, luanKhi, trucCo, tatCo],
    lifeRealmEvents: [
      { realm: 0, why: "breakthrough", outMs: 60_000, playMs: 3_600_000, age: ageFromMy(200) },
      // breakthrough với outMs = 0 (cờ THO_NGUYEN tắt khi tích, audit vẫn ghi): đếm riêng, KHÔNG vào H_r (A l295).
      { realm: 0, why: "breakthrough", outMs: 0, playMs: 3_600_000, age: ageFromMy(200) },
      { realm: 1, why: "breakthrough", outMs: 3_600_000, playMs: 7_200_000, age: ageFromMy(5_000) },
      {
        realm: 2,
        why: "breakthrough",
        outMs: 10_000_000,
        playMs: 18_000_000,
        age: ageFromMy(60_000),
      },
      // Mất kiếp ở Trúc Cơ: đếm riêng, KHÔNG vào H_r của Trúc Cơ.
      { realm: 2, why: "reset", outMs: 2_000_000, playMs: 18_000_000, age: ageFromMy(60_000) },
    ],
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
  console.log(`Sự kiện audit life.realm: ${r.lifeRealmEvents} (breakthrough H_r + reset mất kiếp)`);
  console.log("");
  console.log("--- Phân bố ms NGOÀI trấn theo cảnh giới (tổng + theo nhân vật) ---");
  if (r.outMsByRealm.length === 0) {
    console.log("(không có ms ngoài trấn)");
  } else {
    for (const d of r.outMsByRealm) {
      const pp = d.perPlayer;
      console.log(
        `  ${d.name}: tổng ${fmtHours(d.ms)}h (${d.pctOfTotal.toFixed(1)}% tổng ngoài trấn) | ` +
          `${pp.count} nhân vật: nhỏ ${fmtHours(pp.min)}h, giữa ${fmtHours(pp.median)}h, TB ${fmtHours(pp.mean)}h, lớn ${fmtHours(pp.max)}h`,
      );
    }
  }
  console.log("");
  console.log("--- H_r: giờ NGOÀI trấn để xong một cảnh giới (từ audit breakthrough) ---");
  if (r.hrsByRealm.length === 0) {
    console.log("(không có sự kiện breakthrough)");
  } else {
    for (const h of r.hrsByRealm) {
      console.log(
        `  ${h.name} (${h.count} lần): ms ngoài trấn nhỏ ${fmtHours(h.outMs.min)}h, giữa ${fmtHours(h.outMs.median)}h, TB ${fmtHours(h.outMs.mean)}h, lớn ${fmtHours(h.outMs.max)}h | tuổi tại đột phá TB ${h.age.mean.toFixed(1)}n`,
      );
    }
  }
  console.log(
    `  (${r.hrsExcluded} breakthrough có outMs = 0 — cờ THO_NGUYEN tắt khi tích, audit vẫn ghi — đếm riêng, KHÔNG kéo trung vị H_r về 0)`,
  );
  console.log("");
  console.log("--- Tuổi theo cảnh giới (hiển thị = START_AGE + floor(ageMy/1000)) ---");
  if (r.ageByRealm.length === 0) {
    console.log("(không có nhân vật)");
  } else {
    for (const a of r.ageByRealm) {
      const tho = a.maxTho === null ? "vô hạn" : `${a.maxTho}n`;
      console.log(
        `  ${a.name} (${a.count}): trung bình ${a.meanAge.toFixed(1)}n, giữa ${a.medianAge.toFixed(0)}n, lớn nhất ${a.maxAge}n | thọ tối đa ${tho}`,
      );
    }
  }
  console.log("");
  console.log("--- Sự kiện mất kiếp (reset) — đếm riêng, KHÔNG trộn vào H_r ---");
  console.log(`  tổng ${r.resets.count}`);
  const resetsShown = r.resets.byRealm
    .map((n, i) => (n > 0 ? `${REALMS[i].name}: ${n}` : null))
    .filter((s): s is string => s !== null);
  console.log(resetsShown.length ? `  ${resetsShown.join(", ")}` : "  (không có)");
  console.log("");
  console.log("--- Tỉ lệ thời gian TRONG trấn (trung bình theo nhân vật đủ điều kiện) ---");
  console.log(
    `  trung bình ${(r.inTownRatio.mean * 100).toFixed(1)}% | nhỏ nhất ${(r.inTownRatio.min * 100).toFixed(1)}% | lớn nhất ${(r.inTownRatio.max * 100).toFixed(1)}%`,
  );
  console.log(`  (đã loại ${r.inTownExcluded} nhân vật: chơi khi cờ tắt / Luyện Hư trở lên)`);
  console.log("");
  console.log("--- Ghi chú ---");
  console.log(`  ${r.note}`);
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
