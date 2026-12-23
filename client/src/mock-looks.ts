// Ngoại hình KHÁC NHAU cho người giả của `?crowd=N&looks=many` (chế độ mock / đo): kịch bản "Trấn đông 50 người, 50 ngoại hình khác nhau" của `perf:mobile`
// (thiết kế ngoại hình theo lớp mục 7, cổng đo bắt buộc trước khi bật `?avatar=lop` cho người chơi). Thuần, không DOM.
import { LOOK_PALETTE_MAX, defaultLook, encodeLook } from "@tien-gioi/shared";

/** `looks=many` có trong chuỗi truy vấn? (bất kỳ giá trị nào ngoài rỗng / `0` / `off`). */
export function mockLooksManyOn(search: string): boolean {
  const v = new URLSearchParams(search).get("looks");
  return v !== null && v !== "" && v !== "0" && v !== "off";
}

/** Mã kiểu tóc / khuôn mặt / hài và pháp bào theo 6 bậc y phục có hình thật trong gói (`AVATAR_ART_L0` sau #2550 / #2553 / #2568; `mock-looks.test.ts` canh khớp `AVATAR_ART_L0` và hợp lệ với `COSMETICS` / `ITEM_BY_ID`). Giữ ở module lá để không kéo `look-assets` vào gói khởi động. */
export const MOCK_HAIR_CODES = [1, 2, 3, 4, 5, 6, 7, 8] as const;
export const MOCK_FACE_CODES = [1, 2, 3, 4, 5, 6] as const;
/** Mã hài hợp lệ theo `COSMETICS`: `0` = mặc định (vẽ `boots-1`), `3` = Hài Xích Mãng (vẽ `boots-3`). */
export const MOCK_BOOTS_CODES = [0, 3] as const;
/** Sáu pháp bào thật phủ đủ bậc 0..5 (`vai_tho`, `dao_bao`, `phap_y`, `kim_van`, `vu_y`, `tien_bao`). */
export const MOCK_ROBE_IDS = [
  "",
  "tho_nhung_bao",
  "xich_lan_bao",
  "suong_ho_bao",
  "han_lang_bao",
  "bao_huyet_nguyet",
] as const;

/** Ba bảng màu thay đổi theo chỉ số (đổi nhanh nhất ở trước): màu tóc, nhuộm A, nhuộm B (nhuộm có giá trị 0 = không nhuộm). */
const RADIX = [
  LOOK_PALETTE_MAX.hairColor + 1,
  LOOK_PALETTE_MAX.dyeA + 1,
  LOOK_PALETTE_MAX.dyeB + 1,
] as const;

/** Số ngoại hình khác nhau tối đa mà `mockLookOf` sinh được. */
export const MOCK_LOOK_COUNT = RADIX[0] * RADIX[1] * RADIX[2];

/**
 * Ngoại hình thứ `i` (>= 0): giới tính xen kẽ (`i` chẵn nam, lẻ nữ), xoay đủ mọi kiểu tóc (`MOCK_HAIR_CODES`), khuôn mặt (`MOCK_FACE_CODES`), hài (`MOCK_BOOTS_CODES`)
 * và 6 bậc pháp bào (`MOCK_ROBE_IDS`) ngay trong nhóm bot đầu cho CẢ hai giới (ép `LayerStore` giải mã đủ lớp thật của gói), đồng thời ba ô màu đi theo hệ đếm hỗn hợp nên hai chỉ số
 * khác nhau (trong `MOCK_LOOK_COUNT`) KHÔNG BAO GIỜ trùng ngoại hình. `gender` theo mã của state công khai (0 nam, 1 nữ).
 */
export function mockLookOf(i: number): { look: string; gender: 0 | 1; robe: string } {
  const n = Math.max(0, Math.floor(i)) % MOCK_LOOK_COUNT;
  const gender: 0 | 1 = n % 2 === 0 ? 0 : 1;
  // `n` chẵn / lẻ đã dùng cho giới: lấy phần còn lại để bảng màu, hài và bậc pháp bào của hai giới cùng chạy hết dải
  const k = Math.floor(n / 2);
  const value = defaultLook(gender === 0 ? "nam" : "nu");
  const hairLen = MOCK_HAIR_CODES.length;
  const faceLen = MOCK_FACE_CODES.length;
  value.hair = MOCK_HAIR_CODES[(n + Math.floor(n / hairLen)) % hairLen]!;
  value.face = MOCK_FACE_CODES[(n + Math.floor(n / faceLen)) % faceLen]!;
  value.boots = MOCK_BOOTS_CODES[k % MOCK_BOOTS_CODES.length]!;
  value.hairColor = k % RADIX[0];
  value.dyeA = Math.floor(k / RADIX[0]) % RADIX[1];
  value.dyeB = Math.floor(k / (RADIX[0] * RADIX[1])) % RADIX[2];
  const robe = MOCK_ROBE_IDS[k % MOCK_ROBE_IDS.length]!;
  return { look: encodeLook(value), gender, robe };
}
