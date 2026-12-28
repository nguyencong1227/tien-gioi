// Thọ nguyên (mục 118, `docs/THIET_KE_THO_NGUYEN.md`): tuổi người chơi trôi khi ở NGOÀI trấn; mỗi cảnh giới có thọ tối đa, qua Luyện Hư không chết già.
// Đợt 1 (lát 1) CHỈ hiện + đo, KHÔNG hậu quả (cờ máy chủ mặc định `off`, lát 2 mới đếm thật). Module này chỉ để bảng số, hàm tính tuổi / mức tóc bạc, kiểu tin nhắn và cờ — một nguồn cho client và server.

/** Tuổi khởi đầu của mọi nhân vật khi tính năng lên (không quy ngược tuổi nhân vật cũ, mục 2.1 [CHỐT]). */
export const START_AGE = 16;

/**
 * Thọ tối đa (năm) từng cảnh giới, chỉ số theo `REALMS`: 0 Phàm Nhân → 70, 1 Luyện Khí → 120, 2 Trúc Cơ → 280, 3 Kim Đan → 550,
 * 4 Nguyên Anh → 1.100, 5 Hóa Thần → 2.200. Luyện Hư trở lên (chỉ số >= độ dài bảng) KHÔNG có thọ tối đa: không chết già, chỉ chịu thiên kiếp định kỳ (đợt 3). Nguồn: mục 1 [CHỐT].
 */
export const THO_MAX_AGE: readonly number[] = [70, 120, 280, 550, 1100, 2200];

/**
 * Sàn TỔNG giờ ngoài trấn của cảnh giới (so với `3 × H_r` — tổng giờ cần để qua cảnh giới đó) của hai cảnh giới qua rất nhanh, nơi `3 × H_r` chỉ vài giờ sẽ giết người mới:
 * Phàm Nhân 30 giờ, Luyện Khí 20 giờ. Trúc Cơ trở lên vắng → sàn coi là 0, công thức chỉ còn `3 × H_r`. [ĐỀ XUẤT] mục 2.3.
 */
export const THO_FLOOR_HOURS: readonly number[] = [30, 20];

/**
 * Số giờ ngoài trấn cần qua cảnh giới r (`H_r`, #3340/#3356), BẢN TẠM — #3340 chưa merge nên dùng số đoán; lát 2 thay bằng số đo.
 * Đợt 1 không hậu quả nên sai số tạm không hại ai. Chỉ số theo `REALMS`, ĐỘ DÀI BẰNG `THO_MAX_AGE`: mọi cảnh giới có thọ tối đa PHẢI có `H_r > 0`
 * (test giữ) — nếu thiếu (`H_r` = 0) và không có sàn thì `thoMinutesPerYear` trả 0 phút / năm, tức tuổi trôi vô hạn (lát 2 chia cho nó), KHÔNG an toàn.
 */
export const THO_H_HOURS_TMP: readonly number[] = [1, 2, 8, 12, 20, 40];

/** Thọ tối đa của cảnh giới `realm` (`undefined` nếu ngoài bảng → Luyện Hư trở lên không có thọ tối đa). id đến từ client / file lưu thì không tin `THO_MAX_AGE["constructor"]`. */
export function thoMaxAgeOf(realm: number): number | undefined {
  return realm >= 0 && realm < THO_MAX_AGE.length ? THO_MAX_AGE[realm] : undefined;
}

/**
 * Phút ngoài trấn tương ứng một năm tu ở cảnh giới `realm` (công thức mục 2.3):
 * `max(3 × H_r, SÀN_r) × 60 / (Thọ_r − Thọ_{r−1})`, với `Thọ_{−1} = START_AGE`.
 * `totalHours` = `max(3 × H_r, SÀN_r)` là TỔNG giờ ngoài trấn kỳ vọng cho một lần qua cảnh giới (dư gấp 3 lần cần, có sàn); nhân 60 ra phút rồi chia phần thọ TĂNG THÊM
 * nên người lên cảnh giới r ở tuổi muộn nhất (đúng `Thọ_{r−1}`) vẫn còn đủ `3 × H_r`; lên sớm thì dư thêm.
 * `undefined` cho cảnh giới ngoài bảng (Luyện Hư trở lên: không già, không cần tốc độ).
 */
export function thoMinutesPerYear(realm: number): number | undefined {
  const maxNow = thoMaxAgeOf(realm);
  if (maxNow === undefined) return undefined;
  const maxPrev = realm === 0 ? START_AGE : THO_MAX_AGE[realm - 1];
  const hHours = realm >= 0 && realm < THO_H_HOURS_TMP.length ? THO_H_HOURS_TMP[realm] : 0;
  const floorHours = realm >= 0 && realm < THO_FLOOR_HOURS.length ? THO_FLOOR_HOURS[realm] : 0;
  const totalHours = Math.max(3 * hHours, floorHours);
  return (totalHours * 60) / (maxNow - maxPrev);
}

/** Tuổi hiển thị từ `ageMy` (phần nghìn năm đã trôi kể từ `START_AGE`, mục 2.1): `START_AGE + floor(ageMy / 1000)`. */
export function ageFromMy(ageMy: number): number {
  return START_AGE + Math.floor(ageMy / 1000);
}

/** Mức tóc bạc (0..3): client (lát 3 / 4b) dùng chung kiểu này, thay cho bản khai riêng ở `client/src/gfx/avatar/grey-hair.ts`. */
export type GreyStage = 0 | 1 | 2 | 3;

/**
 * Mức tóc bạc theo `tuổi / thọ tối đa` (mục 2.5): <60% → 0, ≥60% → 1, ≥75% → 2, ≥90% → 3. Lên cảnh giới thì tỉ số giảm → tóc đen lại.
 * Luyện Hư trở lên (không thọ tối đa) luôn mức 0: hiện tuổi, không hiện thọ, không bạc.
 */
export function greyLevelOf(age: number, realm: number): GreyStage {
  const max = thoMaxAgeOf(realm);
  if (max === undefined || max <= 0) return 0;
  const ratio = age / max;
  if (ratio >= 0.9) return 3;
  if (ratio >= 0.75) return 2;
  if (ratio >= 0.6) return 1;
  return 0;
}

/** Cờ thọ nguyên của máy chủ (mục 2.4): `off` = không đếm; `show` (đợt 1) = đếm + hiện, không hậu quả; `full` (đợt 2+) = bật suy lão. Mặc định `off`. */
export type LifeFlag = "off" | "show" | "full";

/**
 * Tin nhắn riêng cho chủ nhân vật (mục 2.5), chỉ gửi khi một trong ba số đổi:
 * `age` tuổi hiển thị, `max` thọ tối đa (`null` khi Luyện Hư trở lên — không chết già), `stage` mức tóc bạc (0..3).
 * Không đưa tuổi chính xác vào state chung: người khác chỉ nhận `Player.grey` (uint8 0..3).
 */
export interface LifeInfo {
  age: number;
  max: number | null;
  stage: GreyStage;
}

/** Chỉ số `REALMS` đầu tiên KHÔNG có thọ tối đa (Luyện Hư = 6); dùng để duyệt / test, tránh ghi con số cứng. */
export const THO_NO_MAX_REALM = THO_MAX_AGE.length;

/**
 * Tên tin nhắn riêng cho chủ nhân vật (mục 2.5): server gửi `room.send(LIFE_MSG, {age,max,stage})`, client (lát 3) lắng nghe
 * `this.on(LIFE_MSG, ...)` — một nguồn cho cả hai bên, tránh lệch tên. Giá trị `"life"` (hợp đồng Dev G đã dựng client theo).
 */
export const LIFE_MSG = "life";
