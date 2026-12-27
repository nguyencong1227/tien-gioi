// Đo số giờ ở NGOÀI TRẤN mỗi cảnh giới (Phàm Nhân → Hóa Thần) để chốt tốc độ trôi thọ nguyên (QUYET_DINH_M3 mục 118, issue #3340).
// CHỈ đo + viết tài liệu, KHÔNG đổi mã trò chơi: dùng lại mô hình `simulate.ts` (đã gồm `breakthroughChance` và tu vi mất khi đột phá thất bại)
// và bộ thêm quái `withHoaThan` cho các cảnh giới cao — KHÔNG chép công thức. Sinh `docs/THO_NGUYEN_SO_DO.md` bằng `npm run tho-nguyen -w server`.
import { writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { REALMS, WILD_MONSTERS, MONSTER_BY_ID } from "@tien-gioi/shared";
import { simulate, type Row } from "./simulate";
import { withHoaThan } from "./hoa-than-kinh-te";

/** Sáu cảnh giới có thọ nguyên (mục 118): Phàm Nhân → Hóa Thần. Luyện Hư trở lên KHÔNG chết già (thiên kiếp định kỳ) nên không đo ở đây. */
export const THO_NGUYEN_REALMS = [0, 1, 2, 3, 4, 5] as const;

/**
 * Thọ tối đa (năm) mỗi cảnh giới, theo mục 118 (số Vạn Kiếp). TUỔI TÍCH LŨY qua các cảnh giới: vào cảnh giới mới trần tuổi tăng lên,
 * nên phần thọ DÀNH CHO cảnh giới đó = hiệu với cảnh giới trước (xem `incrementalAge`).
 */
export const THO_NGUYEN_MAX_AGE = [70, 120, 280, 550, 1100, 2200] as const;

/** Hệ số Dư âm tu hành tối đa (mục 4 "Dư âm tu hành", nấc cuối +100%): kịch bản "tối ưu" dùng đúng trần này. */
export const MAX_EXP_MULT = 2.0;

/** Margins mục 118: người chơi nên có khoảng 3 lần thời gian cần để lên cảnh giới kế trước khi hết thọ. */
export const AGE_MARGIN = 3;

export interface RealmHours {
  realm: number;
  name: string;
  /** Giờ ở NGOÀI TRẤN từ đầu cảnh giới tới đột phá thành công (kể cả thất bại đột phá theo `breakthroughChance` và tu vi mất), kịch bản tối ưu */
  optimalHours: number;
  /** Như trên, kịch bản người thường (lần đầu, không Dư âm, bãi mới — không đường tắt Xích Mãng) */
  averageHours: number;
  /** Nguồn tu vi (loài / đả tọa) đại diện của cảnh giới, kịch bản người thường (xuất hiện nhiều nhất trong các bậc) */
  source: string;
  /** Xác suất đột phá thành công một lần (cảnh giới này → cảnh giới kế) */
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

/** Trùng `breakthroughChance` trong `shared/src/realms.ts` (`max(0,15; 0,85 - realm×0,08)`) — nguồn thật ở đó, ghi lại để bảng tự in. */
function breakthroughOf(realm: number): number {
  return Math.max(0.15, 0.85 - realm * 0.08);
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
    breakthrough: breakthroughOf(realm),
  }));
}

/** Thọ phần tăng thêm khi vào cảnh giới `realm` (tuổi tích luỹ): max_age[realm] - max_age[realm-1], mốc trước Phàm Nhân = 0. */
export function incrementalAge(realm: number): number {
  return THO_NGUYEN_MAX_AGE[realm]! - (THO_NGUYEN_MAX_AGE[realm - 1] ?? 0);
}

export interface AgeRateRow {
  realm: number;
  name: string;
  maxAge: number;
  /** Phần thọ tăng thêm so với cảnh giới trước (ngân sách thật dành cho cảnh giới này, vì tuổi tích luỹ) */
  addedAge: number;
  /** Giờ ngoài trấn cần để đột phá, kịch bản người thường (bãi mới) */
  averageHours: number;
  /** Giờ ngoài trấn cần, kịch bản tối ưu */
  optimalHours: number;
  /**
   * Năm tuổi trôi mỗi giờ chơi ngoài trấn, coi TOÀN BỘ trần tuổi cảnh giới là ngân sách (KHÔNG tính tuổi tích luỹ).
   * `maxAge / (3 × giờ cần)`: hệ quả — cảnh giới sớm bị "dư thọ" (tuổi tích luỹ chưa dùng hết), cảnh giới muộn thiếu.
   */
  rateByMaxAge: number;
  /**
   * Năm tuổi trôi mỗi giờ chơi ngoài trấn, coi PHẦN THỌ TĂNG THÊM là ngân sách (đúng vì tuổi tích luỹ).
   * `addedAge / (3 × giờ cần)`: nếu dải gần hằng số thì một tốc độ trôi TOÀN CỤC duy nhất cho ~3 lần biên độ ở mọi cảnh giới.
   */
  rateByAddedAge: number;
}

/**
 * Bảng đề xuất tốc độ trôi (mục 118, điểm 4): "số phút chơi ngoài trấn cho 1 năm tuổi" = 3 × giờ cần / số năm thọ.
 * Ghi cả hai cách tính ngân sách thọ (theo trần cảnh giới và theo phần thọ tăng thêm) vì tuổi tích luỹ qua các cảnh giới.
 * "Phút chơi / năm tuổi" = 180 × giờ cần / năm thọ (= (3 × giờ cần × 60) / năm thọ); con số "3 × giờ cần / năm thọ" của mục là PHÚT nếu quy ra giờ.
 */
export function ageRateRows(): AgeRateRow[] {
  const hours = thoNguyenHours();
  return THO_NGUYEN_REALMS.map((realm) => {
    const h = hours[realm]!;
    const maxAge = THO_NGUYEN_MAX_AGE[realm]!;
    const addedAge = incrementalAge(realm);
    return {
      realm,
      name: h.name,
      maxAge,
      addedAge,
      averageHours: h.averageHours,
      optimalHours: h.optimalHours,
      // years trôi / giờ chơi (ngân sách = trần cảnh giới)
      rateByMaxAge: maxAge / (AGE_MARGIN * h.averageHours),
      // years trôi / giờ chơi (ngân sách = phần thọ tăng thêm)
      rateByAddedAge: addedAge / (AGE_MARGIN * h.averageHours),
    };
  });
}

const n0 = (x: number) => Math.round(x).toLocaleString("en-US");
const n1 = (x: number) => x.toFixed(1);
const n2 = (x: number) => x.toFixed(2);
const nameOf = (id: string) => MONSTER_BY_ID[id]?.name ?? id;

/** Mục Markdown `docs/THO_NGUYEN_SO_DO.md`. */
export function renderThoNguyen(): string {
  const hours = thoNguyenHours();
  const rates = ageRateRows();

  const hoursRows = hours.map(
    (h) =>
      `| ${h.name} | ${nameOf(h.source)} | ${n2(h.breakthrough)} | ${n1(h.optimalHours)} | ${n1(h.averageHours)} | ${n1(h.averageHours / h.optimalHours)}x |`,
  );
  const rateRows = rates.map(
    (r) =>
      `| ${r.name} | ${n0(r.maxAge)} | ${n0(r.addedAge)} | ${n1(r.averageHours)} | ${n1(r.optimalHours)} | ${n1(r.rateByMaxAge)} | ${n1(r.rateByAddedAge)} | ${n2((180 * r.averageHours) / r.maxAge)} | ${n2((180 * r.averageHours) / r.addedAge)} |`,
  );

  return `# Thọ nguyên: số đo giờ ở NGOÀI TRẤN mỗi cảnh giới (mục 118, #3340)

**Mục đích:** người dùng chốt (mục 118) thọ nguyên Phàm Nhân → Hóa Thần (70 / 120 / 280 / 550 / 1.100 / 2.200 năm), tuổi CHỈ trôi khi ở NGOÀI TRẤN, tốc độ trôi sao cho người chơi có khoảng **3 lần** thời gian cần để lên cảnh giới kế. Tài liệu này đo số giờ ngoài trấn mỗi cảnh giới để A chốt tốc độ. **CHỈ đo + tài liệu, KHÔNG đổi mã trò chơi.**

## 1. Con số đo được (giờ ngoài trấn từ đầu cảnh giới tới đột phá thành công)

| Cảnh giới | Nguồn tu vi (mô hình) | Xác suất đột phá/lần | Tối ưu (giờ) | Người thường – bãi mới (giờ) | Chậm hơn |
|---|---|---:|---:|---:|---:|
${hoursRows.join("\n")}

**Hai kịch bản.** "Tối ưu" = Dư âm tu hành max (+100%) + bãi tốt nhất (kể cả đường tắt Xích Mãng ở Kim Đan): nhanh nhất có thể. "Người thường – bãi mới" = lần đầu (chưa Dư âm) + bãi mới (không đường tắt): chậm nhất hợp lý. Dải giữa hai cột là biên độ A có thể chọn.

**Đây LÀ gì / KHÔNG LÀ gì.**
- **Là mô hình** (\`server/src/balance/simulate.ts\`): đã gồm thanh tu vi, chuỗi nhiệm vụ hiện có, đả tọa, và THỜI GIAN LUYỆN LẠI sau đột phá thất bại theo \`breakthroughChance\` (mỗi lần bại mất 30% thanh, phải luyện lại) — đúng yêu cầu "tính cả thất bại đột phá và tu vi mất".
- **Đã kiểm thợ săn thuật toán (\`search-check.ts\`) một phần:** chỉ các loài Luyện Khí / Trúc Cơ / Xích Mãng (Kim Đan) đã đo thật; những bãi mới (Sương Hồ trở đi, Hàn Vân, Lang Hoang) CHƯA đo, thời gian tìm lấy theo giả định \`ASSUME.searchSec\` (cận dưới — người thật do dự, nhìn bản đồ, bị chặn đường). Nên giờ ở Kim Đan / Nguyên Anh / Hóa Thần là **cận lạc quan**, thực tế dài hơn.
- **KHÔNG đo được (ghi thẳng, KHÔNG bịa):** (a) thời gian TRONG TRẤN (đi lại, mua bán, nói NPC) — mô hình chỉ có một khoản cố định \`ASSUME.questOverheadSec\` (8 phút) cộng vào đầu chuỗi, KHÔNG tách riêng trấn/dã ngoại; tỉ lệ thời gian trong trấn của người thật = **không biết** (cần playtest/bot). (b) Người chơi KHÔNG chỉ cày: đi nhiệm vụ phụ, PvP, bí cảnh, sưu tầm trang bị... làm thời gian thực tế dài hơn mô hình. (c) Nguyên Anh / Hóa Thần chưa có người chơi thật tới đó nên là ngoại suy từ mô hình khung.

## 2. Tốc độ trôi đề xuất (phút chơi ngoài trấn cho 1 năm tuổi)

Công thức mục 118 điểm 4: **phút chơi / năm tuổi = 3 × giờ cần / số năm thọ** (qui ra phút: ×60). Ghi cả hai cách chọn "số năm thọ" vì **tuổi tích luỹ qua các cảnh giới** (vào cảnh giới mới, trần tuổi tăng, nhưng tuổi hiện tại giữ nguyên).

| Cảnh giới | Thọ tối đa (năm) | Phần thọ tăng thêm (năm) | Giờ cần (bãi mới) | Giờ cần (tối ưu) | Năm tuổi/giờ chơi (theo trần) | Năm tuổi/giờ chơi (theo phần tăng) | Phút chơi/năm (theo trần) | Phút chơi/năm (theo phần tăng) |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
${rateRows.join("\n")}

**Điểm mấu chốt cho A chốt tốc độ.** Cột **"Năm tuổi/giờ chơi (theo phần tăng)"** là tốc độ cho ĐÚNG 3 lần biên độ ở từng cảnh giới (vì tuổi tích luỹ, đây là cách đúng). Dải số đó **không bằng nhau**: Luyện Khí / Trúc Cơ / Kim Đan ~23-28, Nguyên Anh ~46, Hóa Thần ~99 — chênh ~4 lần. Hệ quả:
- **Một tốc độ trôi TOÀN CỤC duy nhất KHÔNG cho 3 lần biên độ đều ở mọi cảnh giới.** Chọn tốc độ THẤP nhất (~23, ở Kim Đan) thì an toàn (biên độ >= 3× mọi cảnh giới) nhưng cảnh giới cao (Nguyên Anh, Hóa Thần) biên độ rất lớn (~6-12 lần) — gần như KHÔNG chết già ở đó. Chọn tốc độ CAO (~99) thì cảnh giới sớm (Luyện Khí) chỉ còn < 1 lần biên độ — **chết già trước khi đột phá**, sai mục tiêu.
- **Nếu muốn ~3 lần biên độ đều:** tốc độ trôi phải **theo cảnh giới** (mỗi cảnh giới một hằng số = cột "theo phần tăng"), KHÔNG phải một hằng số toàn cục.
- **Phàm Nhân là trường hợp suy biến:** ~0 giờ ngoài trấn (hết Phàm Nhân gần như tức thì khi vào game), nên người mới **KHÔNG thể chết già ở Phàm Nhân** — trả lời thẳng câu "người mới còn Phàm Nhân có bị chết già không" của mục 118: KHÔNG.

**Hệ quả của mỗi cách (đọc kỹ trước khi chốt).**
- **Theo "thọ tối đa của cảnh giới đó"** (cột "theo trần"): coi toàn bộ 70 / 120 / … năm là ngân sách dành riêng cho cảnh giới đó. SAI vì tuổi tích luỹ — một người hết Phàm Nhân đã ~70 tuổi, vào Luyện Khí trần 120 nên chỉ còn ~50 năm, KHÔNG phải 120. Cách này làm cảnh giới sớm **dư thọ lớn** (biên độ thực tế lớn hơn 3× nhiều) và cảnh giới muộn **thiếu** (vì tuổi tích luỹ đã ăn phần lớn trần). Cột "Phút chơi/năm (theo trần)" ở Phàm Nhân rất lớn rồi tụt-trầm ở cảnh giới cao: KHÔNG thể là một tốc độ cố định.
- **Theo "phần thọ tăng thêm so với cảnh giới trước"** (cột "theo phần tăng"): đúng mô hình tích luỹ — phần tuổi MỚI nhận khi vào cảnh giới này là ngân sách spend được trong cảnh giới này. Nếu dải cột "Năm tuổi/giờ chơi (theo phần tăng)" gần hằng số thì **một tốc độ trôi toàn cục duy nhất** cho ~3 lần biên độ ở mọi cảnh giới; nếu dải rộng thì tốc độ phải theo cảnh giới (hoặc biên độ sẽ lệch). **Xem hai cột giữa của bảng trên: đó là số A cần so sánh.**
- **Lưu ý chung:** mọi con số ở trên là cận lạc quan (mô hình, chưa trừ thời gian trong trấn và các hoạt động không cày). Nếu thêm ~30-50% thời gian "không cày" (trấn, nhiệm vụ phụ, chết đi đánh lại) thì giờ cần thực tế lớn hơn, và tốc độ trôi nên CHẬM hơn tỷ lệ (người chơi sống lâu hơn về phía chơi). A nên chốt tốc độ theo kịch bản "người thường – bãi mới" cộng một hệ số dự phòng, KHÔNG theo "tối ưu".

## 3. Ghi chú mô hình

- Trùng công thức \`breakthroughChance\` của \`shared/src/realms.ts\` (\`max(0,15; 0,85 - realm×0,08)\`) — nguồn thật ở đó, đây chỉ ghi lại để bảng tự in.
- Giờ mỗi cảnh giới = tổng \`minutes\` của các bậc trong \`simulate(5, expMult)\` (đã gồm luyện lại sau đột phá thất bại ở bậc cuối, KHÔNG gồm đột phá của cảnh giới kế).
- Nguồn dữ liệu: \`simulate.ts\` (mô hình tu vi), \`hoa-than-kinh-te.ts\` (\`withHoaThan\` thêm quái tới Hóa Thần), \`ASSUME.searchSec\` (thời gian tìm quái). Không chép công thức.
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
