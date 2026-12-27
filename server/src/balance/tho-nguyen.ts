// Đo số giờ ở NGOÀI TRẤN mỗi cảnh giới (Phàm Nhân → Hóa Thần) để chốt tốc độ trôi thọ nguyên (QUYET_DINH_M3 mục 118, issue #3340).
// CHỈ đo + viết tài liệu, KHÔNG đổi mã trò chơi: dùng lại mô hình `simulate.ts` (đã gồm `breakthroughChance` và tu vi mất khi đột phá thất bại)
// và bộ thêm quái `withHoaThan` cho các cảnh giới cao — KHÔNG chép công thức. Sinh `docs/THO_NGUYEN_SO_DO.md` bằng `npm run tho-nguyen -w server`.
import { writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { REALMS, WILD_MONSTERS, MONSTER_BY_ID, breakthroughChance } from "@tien-gioi/shared";
import { simulate, type Row } from "./simulate";
import { withHoaThan } from "./hoa-than-kinh-te";

/** Sáu cảnh giới có thọ nguyên (mục 118): Phàm Nhân → Hóa Thần. Luyện Hư trở lên KHÔNG chết già (thiên kiếp định kỳ) nên không đo ở đây. */
export const THO_NGUYEN_REALMS = [0, 1, 2, 3, 4, 5] as const;

/**
 * Thọ tối đa (năm) MỖI cảnh giới — trần TÍCH LŨY (mục 118, số Vạn Kiếp). Vào cảnh giới mới trần tăng, nhưng tuổi HIỆN TẠI giữ nguyên:
 * một người 65 tuổi ở Phàm Nhân đột phá lên Luyện Khí vẫn 65 tuổi, trần 120 → chỉ còn 55 năm. Nên ngân sách cho cảnh giới r =
 * `incrementalAge(r)` (phần tăng), KHÔNG phải toàn bộ trần — xem `docs/THIET_KE_THO_NGUYEN.md` mục 2.1, 2.3.
 */
export const THO_NGUYEN_MAX_AGE = [70, 120, 280, 550, 1100, 2200] as const;

/** Tuổi khởi đầu [ĐỀ XUẤT, THIET_KE_THO_NGUYEN mục 2.1]: mốc trước Phàm Nhân. Phần thọ của Phàm Nhân = 70 − 16 = 54 năm (KHÔNG phải 70). */
export const START_AGE = 16;

/** Hệ số Dư âm tu hành tối đa (mục 4 "Dư âm tu hành", nấc cuối +100%): kịch bản "tối ưu" dùng đúng trần này. */
export const MAX_EXP_MULT = 2.0;

/** Margins mục 118: người chơi nên có khoảng 3 lần thời gian cần để lên cảnh giới kế trước khi hết thọ. */
export const AGE_MARGIN = 3;

/**
 * Sàn giờ ngoài trấn tối thiểu để qua cảnh giới r [ĐỀ XUẤT, THIET_KE_THO_NGUYEN mục 2.3]: Phàm Nhân 30 giờ, Luyện Khí 20 giờ.
 * Hai cảnh giới đầu qua rất nhanh (`3 × H_r` chỉ vài giờ) sẽ giết người mới nếu tuổi trôi theo đúng `3 × H_r`; sàn đảm bảo người mới
 * chơi ÍT NHẤT số giờ này ngoài trấn trước khi hết thọ (kết hợp mục 4.4: Phàm Nhân suy lão dừng nấc 3, KHÔNG tọa hóa → KHÔNG mất nhân vật).
 */
export const HOUR_FLOOR = [30, 20, 0, 0, 0, 0] as const;

export interface RealmHours {
  realm: number;
  name: string;
  /** Giờ ở NGOÀI TRẤN từ đầu cảnh giới tới đột phá thành công (kể cả thất bại đột phá theo `breakthroughChance` và tu vi mất), kịch bản tối ưu */
  optimalHours: number;
  /** Như trên, kịch bản người thường (lần đầu, không Dư âm, bãi mới — không đường tắt Xích Mãng) */
  averageHours: number;
  /** Nguồn tu vi (loài / đả tọa) đại diện của cảnh giới, kịch bản người thường (xuất hiện nhiều nhất trong các bậc) */
  source: string;
  /** Xác suất đột phá thành công một lần (cảnh giới này → cảnh giới kế) — lấy thẳng từ `breakthroughChance` của shared, KHÔNG chép */
  breakthrough: number;
}

/** Chạy `fn` với đầy quái tới Hóa Thần trong danh sách săn của mô hình; bỏ Xích Mãng (`mang`) nếu `noMang` (kịch bản "bãi mới"). */
function withAllMonsters<T>(fn: () => T, noMang: boolean): T {
  return withHoaThan(() => {
    if (!noMang) return fn();
    const saved = [...WILD_MONSTERS];
    const keep = WILD_MONSTERS.filter((m) => m.id !== "mang");
    WILD_MONSTERS.length = 0;
    WILD_MONSTERS.push(...keep);
    try {
      return fn();
    } finally {
      WILD_MONSTERS.length = 0;
      WILD_MONSTERS.push(...saved);
    }
  });
}

/** Tổng giờ của MỌI bậc trong cảnh giới `realm` (tổng `minutes` đã gồm thời gian luyện lại sau đột phá thất bại ở bậc cuối). */
function realmHours(rows: Row[], realm: number): number {
  return rows.filter((r) => r.realm === realm).reduce((n, r) => n + r.minutes, 0) / 60;
}

/** Nguồn tu vi xuất hiện nhiều nhất trong các bậc của cảnh giới (để ghi tên loài đại diện trong bảng). */
function topSource(rows: Row[], realm: number): string {
  const counts = new Map<string, number>();
  for (const r of rows.filter((x) => x.realm === realm))
    counts.set(r.source, (counts.get(r.source) ?? 0) + 1);
  let best = "",
    bestN = -1;
  for (const [src, n] of counts) {
    if (n > bestN) {
      best = src;
      bestN = n;
    }
  }
  return best;
}

/**
 * Số giờ ở ngoài trấn mỗi cảnh giới, hai kịch bản:
 * - **Tối ưu**: Dư âm tu hành max (`MAX_EXP_MULT`) + bãi tốt nhất (kể cả đường tắt Xích Mãng). Nhanh nhất có thể.
 * - **Người thường (bãi mới)**: lần đầu (không Dư âm, `expMult` 1,0) + bãi mới (không đường tắt Xích Mãng ở Kim Đan). Chậm nhất hợp lý.
 *
 * Cả hai đều là KẾT QUẢ MÔ HÌNH (`simulate.ts`), KHÔNG phải đo thợ săn thuật toán (`search-check.ts`); độ tin cậy từng cảnh giới ghi ở doc.
 */
export function thoNguyenHours(): RealmHours[] {
  const optimal = withAllMonsters(() => simulate(5, MAX_EXP_MULT), false);
  const average = withAllMonsters(() => simulate(5, 1.0), true);
  return THO_NGUYEN_REALMS.map((realm) => ({
    realm,
    name: REALMS[realm].name,
    optimalHours: realmHours(optimal, realm),
    averageHours: realmHours(average, realm),
    source: topSource(average, realm),
    breakthrough: breakthroughChance(realm),
  }));
}

/**
 * Phần thọ TĂNG THÊM khi vào cảnh giới `realm` (tuổi tích luỹ): `Thọ_r − Thọ_{r−1}`, với `Thọ_{−1} = START_AGE`.
 * Đây là NGÂN SÁCH TUỔI nhỏ nhất dành cho cảnh giới này: người vào cảnh giới r ở tuổi muộn nhất (= `Thọ_{r−1}`, đã cạn thọ cũ)
 * chỉ còn đúng phần này; vào sớm thì dư thêm. Phàm Nhân = 70 − 16 = 54 (KHÔNG phải 70).
 */
export function incrementalAge(realm: number): number {
  return THO_NGUYEN_MAX_AGE[realm]! - (THO_NGUYEN_MAX_AGE[realm - 1] ?? START_AGE);
}

export interface AgeRateRow {
  realm: number;
  name: string;
  maxAge: number;
  /** Phần thọ tăng thêm so với cảnh giới trước (ngân sách TUỔI nhỏ nhất cho cảnh giới này, vì tuổi tích luỹ) */
  addedAge: number;
  /** Giờ ngoài trấn cần để đột phá, kịch bản người thường (bãi mới) */
  averageHours: number;
  /** Giờ ngoài trấn cần, kịch bản tối ưu */
  optimalHours: number;
  /**
   * Phút chơi ngoài trấn cho 1 năm tuổi, THEO CÔNG THỨC mục 2.3 (CÓ sàn): `max(3 × H_r, SÀN_r) × 60 / phần tăng`.
   * Sàn đảm bảo hai cảnh giới đầu KHÔNG giết người mới (vài giờ / vài phút ngoài trấn). Đây là con số A nên dùng.
   */
  minutesPerYearFloored: number;
  /**
   * Phút chơi ngoài trấn cho 1 năm tuổi, KHÔNG sàn: `(3 × H_r) × 60 / phần tăng`. Chỉ có nghĩa khi `H_r > 0`;
   * Phàm Nhân / Luyện Khí ra số rất nhỏ (tuổi trôi nhanh khủng khiếp) — minh hoạ tại sao CẦN sàn.
   */
  minutesPerYearUnfloored: number;
  /** Năm tuổi trôi mỗi giờ chơi ngoài trấn, CÓ sàn (= 60 / `minutesPerYearFloored`). */
  yearsPerHourFloored: number;
}

/**
 * Bảng tốc độ trôi theo công thức `docs/THIET_KE_THO_NGUYEN.md` mục 2.3:
 * `phút_mỗi_năm(r) = max(3 × H_r, SÀN_r) × 60 / (Thọ_r − Thọ_{r−1})`, với `Thọ_{−1} = START_AGE`.
 * Ghi cả có sàn (cột dùng) và KHÔNG sàn (minh hoạ vì sao cần sàn ở hai cảnh giới đầu).
 */
export function ageRateRows(): AgeRateRow[] {
  const hours = thoNguyenHours();
  return THO_NGUYEN_REALMS.map((realm) => {
    const h = hours[realm]!;
    const addedAge = incrementalAge(realm);
    const floored = Math.max(AGE_MARGIN * h.averageHours, HOUR_FLOOR[realm]!);
    return {
      realm,
      name: h.name,
      maxAge: THO_NGUYEN_MAX_AGE[realm]!,
      addedAge,
      averageHours: h.averageHours,
      optimalHours: h.optimalHours,
      minutesPerYearFloored: (floored * 60) / addedAge,
      minutesPerYearUnfloored: (AGE_MARGIN * h.averageHours * 60) / addedAge,
      yearsPerHourFloored: addedAge / floored,
    };
  });
}

export interface CumulativeRow {
  realm: number;
  name: string;
  /** Giờ ngoài trấn tích luỹ đã chơi tới lúc ĐỘT PHÁ thành công cảnh giới r (sum H_0..H_r, bãi mới) */
  cumHours: number;
  /** Tuổi lúc ĐỘT PHÁ cảnh giới r = START_AGE + tốc độ × cumHours */
  ageAtBreakthrough: number;
  /** Trần tuổi cảnh giới r — tuổi phải KHÔNG vượt quá đây mới không chết già trước khi đột phá */
  maxAge: number;
  /** Giờ dự phòng còn lại trong cảnh giới r = (maxAge − tuổi khi VÀO) / tốc độ */
  bufferHours: number;
  /** Số lần cần: bufferHours / H_r — phải >= 3 (mục 118) */
  marginTimes: number;
}

/**
 * Tuổi lúc VÀO cảnh giới r (bãi mới, không sàn) = START_AGE + tốc độ × (giờ tích luỹ đã chơi qua các cảnh giới trước r).
 * Dùng để tính tuổi lúc đột phá và giờ dự phòng ở từng cảnh giới cho MỘT tốc độ chung.
 */
function ageEnteringRealm(ratePerHour: number, cumHoursBefore: number): number {
  return START_AGE + ratePerHour * cumHoursBefore;
}

/**
 * Bảng tích luỹ cho MỘT TỐC ĐỘ CHUNG (năm tuổi / giờ chơi ngoài trấn): tuổi lúc đột phá = START_AGE + tốc độ × tổng giờ đã qua.
 * Cho người dùng so: với tốc độ này, người chơi có bao nhiêu giờ dự phòng ở mỗi cảnh giới, và gấp mấy lần thời gian cần (mục 118: >= 3).
 * `bestGlobalRate()` trả tốc độ LỚN NHẤT vẫn giữ >= 3 lần ở MỌI cảnh giới (chặt nhất ở Kim Đan); truyền vào để in bảng tại đó.
 */
export function cumulativeRows(ratePerHour: number): CumulativeRow[] {
  const hours = thoNguyenHours();
  const rows: CumulativeRow[] = [];
  let cumBefore = 0; // giờ tích luỹ đã chơi qua các cảnh giới trước r
  for (const realm of THO_NGUYEN_REALMS) {
    const h = hours[realm]!;
    const ageIn = ageEnteringRealm(ratePerHour, cumBefore);
    const bufferHours = (THO_NGUYEN_MAX_AGE[realm]! - ageIn) / ratePerHour;
    rows.push({
      realm,
      name: h.name,
      cumHours: cumBefore + h.averageHours,
      ageAtBreakthrough: ageIn + ratePerHour * h.averageHours,
      maxAge: THO_NGUYEN_MAX_AGE[realm]!,
      bufferHours,
      marginTimes: h.averageHours > 0 ? bufferHours / h.averageHours : Infinity,
    });
    cumBefore += h.averageHours;
  }
  return rows;
}

/**
 * Tốc độ chung LỚN NHẤT (năm tuổi / giờ chơi) vẫn giữ ÍT NHẤT `AGE_MARGIN` lần thời gian cần ở MỌI cảnh giới.
 * R ≤ (Thọ_r − START_AGE) / (giờ tích luỹ trước r + 3 × H_r); chặt nhất là min theo r (thực tế ở Kim Đan).
 * Cảnh giới có H_r = 0 (Phàm Nhân) KHÔNG ràng buộc (đột phá tức thì). Trả `Infinity` nếu KHÔNG có cảnh giới nào ràng buộc.
 */
export function bestGlobalRate(): number {
  const hours = thoNguyenHours();
  let cumBefore = 0;
  let best = Infinity;
  for (const realm of THO_NGUYEN_REALMS) {
    const h = hours[realm]!;
    if (h.averageHours <= 0) {
      cumBefore += h.averageHours;
      continue;
    }
    const budget = THO_NGUYEN_MAX_AGE[realm]! - START_AGE;
    const need = cumBefore + AGE_MARGIN * h.averageHours;
    best = Math.min(best, budget / need);
    cumBefore += h.averageHours;
  }
  return best;
}

const n0 = (x: number) => Math.round(x).toLocaleString("en-US");
const n1 = (x: number) => x.toFixed(1);
const n2 = (x: number) => x.toFixed(2);
const nameOf = (id: string) => MONSTER_BY_ID[id]?.name ?? id;

/** Mục Markdown `docs/THO_NGUYEN_SO_DO.md`. */
export function renderThoNguyen(): string {
  const hours = thoNguyenHours();
  const rates = ageRateRows();
  const rate = bestGlobalRate();
  const cum = cumulativeRows(rate);
  const tightest = cum.reduce((a, b) => (b.marginTimes < a.marginTimes ? b : a));

  const hoursRows = hours.map(
    (h) =>
      `| ${h.name} | ${nameOf(h.source)} | ${n2(h.breakthrough)} | ${n1(h.optimalHours)} | ${n1(h.averageHours)} | ${n1(h.averageHours / h.optimalHours)}x |`,
  );
  const rateRows = rates.map(
    (r) =>
      `| ${r.name} | ${n0(r.maxAge)} | ${n0(r.addedAge)} | ${n1(r.averageHours)} | ${n1(r.yearsPerHourFloored)} | ${n2(r.minutesPerYearFloored)} | ${n2(r.minutesPerYearUnfloored)} |`,
  );
  const cumRows = cum.map(
    (c) =>
      `| ${c.name} | ${n1(c.cumHours)} | ${n1(c.ageAtBreakthrough)} | ${n0(c.maxAge)} | ${n1(c.bufferHours)} | ${n2(c.marginTimes)} |`,
  );

  return `# Thọ nguyên: số đo giờ ở NGOÀI TRẤN mỗi cảnh giới (mục 118, #3340)

**Mục đích:** người dùng chốt (mục 118) thọ nguyên Phàm Nhân → Hóa Thần (70 / 120 / 280 / 550 / 1.100 / 2.200 năm), tuổi CHỈ trôi khi ở NGOÀI TRẤN, tốc độ trôi sao cho người chơi có khoảng **3 lần** thời gian cần để lên cảnh giới kế. Tài liệu này đo số giờ ngoài trấn mỗi cảnh giới để A chốt tốc độ. **CHỈ đo + tài liệu, KHÔNG đổi mã trò chơi.**

**Khung thiết kế:** \`docs/THIET_KE_THO_NGUYEN.md\` (mục 2.1 đếm tuổi, 2.3 công thức tốc độ). Tuổi là số nguyên tích luỹ: \`tuổi = START_AGE(16) + thời gian đã trôi\`; **đột phá KHÔNG làm tuổi nhảy** — trần tăng nhưng tuổi hiện tại giữ nguyên, phần chưa dùng mang sang cảnh giới sau.

## 1. Con số đo được (giờ ngoài trấn từ đầu cảnh giới tới đột phá thành công)

| Cảnh giới | Nguồn tu vi (mô hình) | Xác suất đột phá/lần | Tối ưu (giờ) | Người thường – bãi mới (giờ) | Chậm hơn |
|---|---|---:|---:|---:|---:|
${hoursRows.join("\n")}

**Hai kịch bản.** "Tối ưu" = Dư âm tu hành max (+100%) + bãi tốt nhất (kể cả đường tắt Xích Mãng ở Kim Đan): nhanh nhất có thể. "Người thường – bãi mới" = lần đầu (chưa Dư âm) + bãi mới (không đường tắt): chậm nhất hợp lý. Dải giữa hai cột là biên độ A có thể chọn.

**Đây LÀ gì / KHÔNG LÀ gì.**
- **Là mô hình** (\`server/src/balance/simulate.ts\`): đã gồm thanh tu vi, chuỗi nhiệm vụ hiện có, đả tọa, và THỜI GIAN LUYỆN LẠI sau đột phá thất bại theo \`breakthroughChance\` (mỗi lần bại mất 30% thanh, phải luyện lại) — đúng yêu cầu "tính cả thất bại đột phá và tu vi mất".
- **Đã kiểm thợ săn thuật toán (\`search-check.ts\`) một phần:** chỉ các loài Luyện Khí / Trúc Cơ / Xích Mãng (Kim Đan) đã đo thật; những bãi mới (Sương Hồ trở đi, Hàn Vân, Lang Hoang) CHƯA đo, thời gian tìm lấy theo giả định \`ASSUME.searchSec\` (cận dưới — người thật do dự, nhìn bản đồ, bị chặn đường). Nên giờ ở Kim Đan / Nguyên Anh / Hóa Thần là **cận lạc quan**, thực tế dài hơn.
- **KHÔNG đo được (ghi thẳng, KHÔNG bịa):** (a) thời gian TRONG TRẤN (đi lại, mua bán, nói NPC) — mô hình chỉ có một khoản cố định \`ASSUME.questOverheadSec\` (8 phút) cộng vào đầu chuỗi, KHÔNG tách riêng trấn/dã ngoại; tỉ lệ thời gian trong trấn của người thật = **không biết** (cần playtest/bot). (b) Người chơi KHÔNG chỉ cày: đi nhiệm vụ phụ, PvP, bí cảnh, sưu tầm trang bị... làm thời gian thực tế dài hơn mô hình. (c) Nguyên Anh / Hóa Thần chưa có người chơi thật tới đó nên là ngoại suy từ mô hình khung.

## 2. Tốc độ trôi (công thức mục 2.3, CÓ sàn)

Công thức \`docs/THIET_KE_THO_NGUYEN.md\` mục 2.3: **phút chơi / năm tuổi = max(3 × giờ cần, SÀN) × 60 / phần thọ tăng thêm**, với phần thọ tăng thêm = \`Thọ_r − Thọ_{r−1}\` và \`Thọ_{−1} = START_AGE = 16\`. **SÀN** (mục 2.3): Phàm Nhân 30 giờ, Luyện Khí 20 giờ — hai cảnh giới đầu qua rất nhanh, nếu tuổi trôi theo đúng \`3 × giờ cần\` (chỉ vài giờ) sẽ giết người mới.

| Cảnh giới | Thọ tối đa (năm) | Phần thọ tăng thêm (năm) | Giờ cần (bãi mới) | Năm tuổi/giờ chơi (CÓ sàn) | Phút chơi/năm (CÓ sàn) | Phút chơi/năm (KHÔNG sàn) |
|---|---:|---:|---:|---:|---:|---:|
${rateRows.join("\n")}

**Đọc bảng.** Cột **"Phút chơi/năm (CÓ sàn)"** là con số A nên dùng: đã gồm sàn nên hai cảnh giới đầu KHÔNG giết người chơi chơi rất ít (Phàm Nhân ${n2(rates[0]!.minutesPerYearFloored)} phút/năm → hết ${n0(incrementalAge(0))} năm cần ~${n0(HOUR_FLOOR[0]!)} giờ ngoài trấn, đúng sàn). Cột **"KHÔNG sàn"** minh hoạ tại sao cần sàn: Phàm Nhân chỉ ${n2(rates[0]!.minutesPerYearUnfloored)} phút/năm — đứng ngoài trấn chừng ${n1(incrementalAge(0) * rates[0]!.minutesPerYearUnfloored)} phút là hết ${n0(incrementalAge(0))} năm thọ (từ 16 đến 70 tuổi). **Người mới Phàm Nhân CÓ thể hết thọ nếu đứng treo máy ngoài trấn** (tuổi trôi theo giờ, KHÔNG theo việc đã đột phá chưa) — hết thọ thì vào suy lão, KHÔNG chết ngay; theo mục 4.4 (**ĐỀ XUẤT, người dùng CHƯA duyệt**) Phàm Nhân suy lão dừng nấc 3, KHÔNG tọa hóa, nên người mới KHÔNG mất nhân vật vì già (nhưng vẫn vào suy lão nếu chơi ngoài trấn ít hơn sàn ${n0(HOUR_FLOOR[0]!)} giờ).

## 3. Một tốc độ chung cho mọi cảnh giới (bảng tích luỹ)

Nếu muốn MỘT tốc độ trôi TOÀN CỤC duy nhất (không theo cảnh giới), tính tuổi lúc đột phá = **16 + tốc độ × tổng giờ đã qua** (bãi mới, KHÔNG sàn). Bảng dưới in tại tốc độ LỚN NHẤT vẫn giữ **>= 3 lần** thời gian cần ở MỌI cảnh giới:

| Cảnh giới | Giờ tích luỹ đã chơi | Tuổi lúc đột phá | Thọ tối đa | Giờ dự phòng | Gấp mấy lần cần |
|---|---:|---:|---:|---:|---:|
${cumRows.join("\n")}

**Kết luận.** Tốc độ chung lớn nhất an toàn ≈ **${n1(rate)} năm/giờ** (in chính xác trong mã), **chặt nhất ở ${tightest.name}** (cột "Gấp mấy lần cần" = ${n2(tightest.marginTimes)} ≈ 3). Ở tốc độ này MỌI cảnh giới đều còn >= 3 lần thời gian cần để lên cảnh giới kế — thoả **công thức mục 2.3 KHÔNG sàn** bằng MỘT hằng số.

**NHƯNG một hằng số KHÔNG thoả thiết kế ở hai cảnh giới đầu.** "Gấp 3 lần" đúng theo phép tính KHÔNG sàn, nhưng ở ${n1(rate)} năm/giờ, giờ dự phòng thực tế chỉ ${n1(cum[0]!.bufferHours)} giờ ở Phàm Nhân và ${n1(cum[1]!.bufferHours)} giờ ở Luyện Khí — trong khi thiết kế mục 2.3 đề xuất **sàn 30 / 20 giờ** cho hai cảnh giới này. "3 lần" đúng về phép tính nhưng MỘT hằng số KHÔNG giữ được sàn; muốn GIỮ sàn (không giết người chơi chơi rất ít) thì dùng **tốc độ theo cảnh giới ở mục 2** (CÓ sàn), KHÔNG phải một hằng số chung.

## 4. Về hai cách tính ngân sách thọ (đọc kỹ trước khi chốt)

Tuổi tích luỹ: vào cảnh giới mới, trần tuổi tăng nhưng tuổi hiện tại giữ nguyên, phần chưa dùng mang sang. Nên "ngân sách tuổi cho cảnh giới r" phụ thuộc vào tuổi người chơi khi VÀO — đây là lý do có hai cách nhìn:

- **Phần thọ tăng thêm** (\`Thọ_r − Thọ_{r−1}\`, mốc trước Phàm Nhân = START_AGE): là **NGÂN SÁCH NHỎ NHẤT (cận xấu nhất)** — ứng với người vào cảnh giới r ở tuổi muộn nhất (đã cạn hết thọ cũ, tuổi = \`Thọ_{r−1}\`). Đây KHÔNG phải "cách đúng duy nhất": người vào sớm (tuổi < \`Thọ_{r−1}\`) có ngân sách LỚN HƠN. Nhưng vì nó là cận dưới, dùng nó để chốt tốc độ thì **an toàn cho mọi trường hợp** — đó là lý do công thức mục 2.3 chia cho phần tăng.
- **Toàn bộ trần cảnh giới** (\`Thọ_r\`, KHÔNG trừ tuổi tích luỹ đã có): **dư thừa** — coi người vào cảnh giới r được một ngân sách tươi nguyên \`Thọ_r\`, bỏ qua tuổi đã tích luỹ. Ví dụ hết Phàm Nhân ở 70 tuổi vào Luyện Khí: cách này tưởng có 120 năm, thực tế chỉ còn 50. Cách này làm cảnh giới sớm trông **dư thọ lớn** (biên độ thực tế lớn hơn 3× nhiều), KHÔNG thể là cơ sở chốt tốc độ.

**Tóm lại:** KHÔNG có "cách đúng duy nhất" — ngân sách thật nằm GIỮA phần tăng (cận xấu, người vào muộn) và trần (cận dư, người vào sớm). Chốt tốc độ theo **phần tăng** (cận xấu) thì mọi người đều đủ; bảng ở mục 3 cho thấy một tốc độ chung ≈ ${n1(rate)} năm/giờ đủ 3× cho cả hai cực đó.

## 5. Ghi chú mô hình

- Xác suất đột phá lấy thẳng từ \`breakthroughChance\` của \`shared/src/realms.ts\` (import, KHÔNG chép công thức).
- Giờ mỗi cảnh giới = tổng \`minutes\` của các bậc trong \`simulate(5, expMult)\` (đã gồm luyện lại sau đột phá thất bại ở bậc cuối, KHÔNG gồm đột phá của cảnh giới kế).
- Nguồn dữ liệu: \`simulate.ts\` (mô hình tu vi), \`hoa-than-kinh-te.ts\` (\`withHoaThan\` thêm quái tới Hóa Thần), \`ASSUME.searchSec\` (thời gian tìm quái). Không chép công thức.
- Tốc độ / sàn / START_AGE theo \`docs/THIET_KE_THO_NGUYEN.md\` mục 2.1, 2.3 (số tạm trước khi có playtest; đợt 1 không hậu quả nên sai số tạm không hại ai).
- Tái sinh tài liệu: \`npm run tho-nguyen -w server\` (ghi \`docs/THO_NGUYEN_SO_DO.md\`).
`;
}

// --- CLI: sinh tài liệu ------------------------------------------------------------------------------------------------------------------

/** Sinh \`docs/THO_NGUYEN_SO_DO.md\` (mặc định) hoặc in ra stdout (\`--stdout\`) / ghi đường dẫn khác (\`--out <đường>\`). */
function main(): void {
  const here = path.dirname(fileURLToPath(import.meta.url));
  const argv = process.argv;
  const outArg = argv.indexOf("--out");
  const out =
    outArg >= 0 && argv[outArg + 1]
      ? path.resolve(argv[outArg + 1]!)
      : path.resolve(here, "../../../docs/THO_NGUYEN_SO_DO.md");
  const md = renderThoNguyen();
  if (argv.includes("--stdout")) {
    console.log(md);
    return;
  }
  writeFileSync(out, md.endsWith("\n") ? md : md + "\n");
  console.log(`Đã ghi ${out} (${md.length} ký tự)`);
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  main();
}
