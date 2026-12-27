// Ngoại hình KHÁC NHAU cho người giả của `?crowd=N&looks=many` (chế độ mock / đo): kịch bản "Trấn đông 50 người, 50 ngoại hình khác nhau" của `perf:mobile`
// (thiết kế ngoại hình theo lớp mục 7, cổng đo bắt buộc trước khi bật `?avatar=lop` cho người chơi). Thuần, không DOM.
import {
  COSMETICS,
  LOOK_PALETTE_MAX,
  defaultLook,
  encodeLook,
  type CosmeticSlot,
  type Gender,
} from "@tien-gioi/shared";

/** `looks=many` có trong chuỗi truy vấn? (bất kỳ giá trị nào ngoài rỗng / `0` / `off`). */
export function mockLooksManyOn(search: string): boolean {
  const v = new URLSearchParams(search).get("looks");
  return v !== null && v !== "" && v !== "0" && v !== "off";
}

/** Mã kiểu tóc / khuôn mặt / hài / ngoại trang và trang bị có hình thật trong gói (`AVATAR_ART_L0` sau #2550 / #2553 / #2568 / #2571 / #2574; `mock-looks.test.ts` canh khớp `AVATAR_ART_L0`, `COSMETICS`, `ITEM_BY_ID` và đủ mọi tệp PNG trong gói). Giữ ở module lá để không kéo `look-assets` vào gói khởi động. */
/** Mã các món của một ô; có `gender` thì bỏ món của giới kia (`for`). */
export const codesOf = (slot: CosmeticSlot, gender?: Gender): number[] =>
  COSMETICS.filter((c) => c.slot === slot && (!gender || c.for === "chung" || c.for === gender))
    .map((c) => c.code)
    .sort((a, b) => a - b);
export const MOCK_HAIR_CODES: readonly number[] = codesOf("hair");
export const MOCK_FACE_CODES: readonly number[] = codesOf("face");
/** Mã hài hợp lệ theo `COSMETICS`: `0` = mặc định (vẽ `boots-1`) + mọi món ô `boots`. */
export const MOCK_BOOTS_CODES: readonly number[] = [0, ...codesOf("boots")];
/** Sáu pháp bào thật phủ đủ bậc 0..5 (`vai_tho`, `dao_bao`, `phap_y`, `kim_van`, `vu_y`, `tien_bao`). */
export const MOCK_ROBE_IDS = [
  "",
  "tho_nhung_bao",
  "xich_lan_bao",
  "suong_ho_bao",
  "han_lang_bao",
  "bao_huyet_nguyet",
] as const;
/** Mã y phục ngoại trang hợp lệ theo `COSMETICS`: `0` = mặc áo theo bậc pháp bào + mọi món ô `outfit`. */
export const MOCK_OUTFIT_CODES: readonly number[] = [0, ...codesOf("outfit")];
/** Mã áo choàng hợp lệ theo `COSMETICS`: `0` = không đeo + mọi món ô `cloak`. */
export const MOCK_CLOAK_CODES: readonly number[] = [0, ...codesOf("cloak")];
/** Mã mũ: `0` = không đội + mọi món ô `hat` có trong `COSMETICS` (`displayLook` bỏ mã lạ; bảng chưa có mũ nào thì bot không đội, có món là tự đội). */
export const MOCK_HAT_CODES: readonly number[] = [0, ...codesOf("hat")];
/** Mã phụ kiện: như mũ, lấy thẳng từ `COSMETICS` (ô `accessory`). */
export const MOCK_ACCESSORY_CODES: readonly number[] = [0, ...codesOf("accessory")];
/** Mã ngoại hình vũ khí hợp lệ theo `COSMETICS`: `0` = theo vũ khí trang bị, `4` = Hắc Giao Hồn Kiếm (`weapon-4.png`). */
export const MOCK_WEAPON_SKIN_CODES: readonly number[] = [0, ...codesOf("weaponSkin")];
/** Vũ khí trang bị phủ đủ `weapon-1.png` (rỗng = kiếm mẫu) và 12 kiếm trang bị trong `AVATAR_ART_L0.weaponItems`. */
export const MOCK_WEAPON_IDS = [
  "",
  "lang_nha_kiem",
  "hac_ho_kiem",
  "xich_mang_kiem",
  "huyen_quy_kiem",
  "suong_vu_kiem",
  "hac_giao_kiem",
  "han_vu_kiem",
  "kiem_nanh_nguyet",
  "kiem_giac_giao",
  "kiem_hat_vi",
  "kiem_tan_y",
  "kiem_pha_an",
] as const;

/** Mã mỗi giới được mặc: món riêng một giới không hiện trên người giả giới kia. */
const theoGioi = (g: Gender) => ({
  hair: codesOf("hair", g),
  face: codesOf("face", g),
  outfit: [0, ...codesOf("outfit", g)],
  cloak: [0, ...codesOf("cloak", g)],
  hat: [0, ...codesOf("hat", g)],
  accessory: [0, ...codesOf("accessory", g)],
  weaponSkin: [0, ...codesOf("weaponSkin", g)],
  boots: [0, ...codesOf("boots", g)],
});
const MOCK_THEO_GIOI: Record<Gender, ReturnType<typeof theoGioi>> = {
  nam: theoGioi("nam"),
  nu: theoGioi("nu"),
};

/** Ba bảng màu thay đổi theo chỉ số (đổi nhanh nhất ở trước): màu tóc, nhuộm A, nhuộm B (nhuộm có giá trị 0 = không nhuộm). */
const RADIX = [
  LOOK_PALETTE_MAX.hairColor + 1,
  LOOK_PALETTE_MAX.dyeA + 1,
  LOOK_PALETTE_MAX.dyeB + 1,
] as const;

/** Số ngoại hình khác nhau tối đa mà `mockLookOf` sinh được. */
export const MOCK_LOOK_COUNT = RADIX[0] * RADIX[1] * RADIX[2];

/**
 * Ngoại hình thứ `i` (>= 0): giới tính xen kẽ (`i` chẵn nam, lẻ nữ), xoay đủ mọi kiểu tóc (`MOCK_HAIR_CODES`), khuôn mặt (`MOCK_FACE_CODES`), hài (`MOCK_BOOTS_CODES`),
 * 6 bậc pháp bào + mọi áo ngoại trang (`MOCK_ROBE_IDS` + `MOCK_OUTFIT_CODES`), mọi áo choàng (`MOCK_CLOAK_CODES`), kiếm mẫu + 12 kiếm trang bị + mọi kiếm ngoại trang (`MOCK_WEAPON_IDS`
 * + `MOCK_WEAPON_SKIN_CODES`) + mọi phụ kiện (`MOCK_ACCESSORY_CODES`) ngay trong vòng xoay đầu tiên cho CẢ hai giới (đủ bot để chạm mọi ô kể cả ô nhiều mã nhất — ép `LayerStore` nạp đủ mọi tệp PNG của gói mà `COSMETICS` cho phép mặc và kiểm áp lực LRU > 24 MB), đồng thời ba ô màu đi theo hệ đếm hỗn
 * hợp nên hai chỉ số khác nhau (trong `MOCK_LOOK_COUNT`) KHÔNG BAO GIỜ trùng ngoại hình. `gender` theo mã của state công khai (0 nam, 1 nữ).
 */
export function mockLookOf(i: number): {
  look: string;
  gender: 0 | 1;
  robe: string;
  weapon: string;
} {
  const n = Math.max(0, Math.floor(i)) % MOCK_LOOK_COUNT;
  const gender: 0 | 1 = n % 2 === 0 ? 0 : 1;
  // `n` chẵn / lẻ đã dùng cho giới: lấy phần còn lại để bảng màu, hài, y phục, áo choàng và vũ khí của hai giới cùng chạy hết dải
  const k = Math.floor(n / 2);
  const gioi: Gender = gender === 0 ? "nam" : "nu";
  const M = MOCK_THEO_GIOI[gioi];
  const value = defaultLook(gioi);
  const hairLen = M.hair.length;
  const faceLen = M.face.length;
  value.hair = M.hair[k % hairLen]!;
  value.face = M.face[(k + Math.floor(k / faceLen)) % faceLen]!;
  value.boots = M.boots[k % M.boots.length]!;
  // Phủ trọn 6 bậc pháp bào (`outfit = 0`) + mọi y phục ngoại trang trong một vòng mỗi giới
  const outfitSlot = k % (MOCK_ROBE_IDS.length + M.outfit.length - 1);
  let robe = "";
  if (outfitSlot < MOCK_ROBE_IDS.length) {
    value.outfit = 0;
    robe = MOCK_ROBE_IDS[outfitSlot]!;
  } else {
    value.outfit = M.outfit[outfitSlot - MOCK_ROBE_IDS.length + 1]!;
  }
  // Lệch pha để áo choàng không bị khoá cố định theo chu kỳ của y phục
  value.cloak = M.cloak[(k + Math.floor(k / M.cloak.length)) % M.cloak.length]!;
  value.hat = M.hat[k % M.hat.length]!;
  value.accessory = M.accessory[k % M.accessory.length]!;
  // Phủ trọn 13 kiếm trang bị (rỗng + 12 `weaponItems`) + mọi kiếm ngoại trang trong một vòng mỗi giới
  const weaponSlot = k % (MOCK_WEAPON_IDS.length + M.weaponSkin.length - 1);
  let weapon = "";
  if (weaponSlot < MOCK_WEAPON_IDS.length) {
    value.weaponSkin = 0;
    weapon = MOCK_WEAPON_IDS[weaponSlot]!;
  } else {
    value.weaponSkin = M.weaponSkin[weaponSlot - MOCK_WEAPON_IDS.length + 1]!;
  }
  value.hairColor = k % RADIX[0];
  value.dyeA = Math.floor(k / RADIX[0]) % RADIX[1];
  value.dyeB = Math.floor(k / (RADIX[0] * RADIX[1])) % RADIX[2];
  return { look: encodeLook(value), gender, robe, weapon };
}
