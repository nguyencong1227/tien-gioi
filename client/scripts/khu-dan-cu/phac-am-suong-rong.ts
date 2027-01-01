/**
 * BẢN PHÁC Âm Sương Trạch cỡ 192 x 168 ô (mục 131, 134: gửi người dùng xem trước khi bật), game chưa đọc. Phần 128 x 112 đang chạy giữ nguyên toạ độ;
 * ba cổng (nam, bắc, tây) và Vọng Sương Trạm đứng yên. Đất mới theo `docs/COT_TRUYEN.md`: đầm lầy giáp biển, dân chài kể chuyện đêm triều rút, Hắc Giao canh mộ rồng.
 * Chạy: `npx tsx client/scripts/khu-dan-cu/phac-am-suong-rong.ts <tệp ra .json>`.
 */
import { T } from "@tien-gioi/shared";
import { bam } from "../canh-quan/net.mjs";
import { bau, hop, nhieu, xa, type Diem } from "./phac-han-giao";
import { chayPhac, toiDuong, type BanPhac } from "./phac-rong";

const W = 192;
const H = 168;

/** Đường đất mới: nối đầu đường đông (hàng 97) và đường xuống cổng nam (cột 62) của phần cũ. */
const DUONG: readonly (readonly Diem[])[] = [
  [[108, 96.5], [120, 95], [132, 92], [142, 86], [150, 76], [152, 64], [148, 50], [150, 36], [158, 26], [170, 22]],
  [[142, 86], [150, 96], [156, 108], [156, 120], [150, 130], [138, 136], [124, 136], [110, 132], [94, 128], [78, 126], [62, 124], [46, 127], [32, 132], [22, 138]],
  [[62, 108], [62, 124]],
  [[156, 108], [168, 112], [176, 120], [175, 130]],
  [[94, 128], [95, 140], [104, 149]],
  [[46, 127], [48, 138], [44, 148]],
]; // prettier-ignore
/** Biển ở rìa nam và đông nam; lạch triều ăn sâu vào bãi. */
const BIEN: readonly (readonly Diem[])[] = [
  [[-4, 170], [24, 166], [44, 171], [70, 173], [92, 167], [112, 172], [134, 169], [152, 163], [170, 161], [184, 155], [196, 150]],
  [[130, 180], [160, 174], [180, 168], [198, 162]],
]; // prettier-ignore
const LACH: readonly (readonly Diem[])[] = [
  [[76, 168], [74, 156], [80, 146], [76, 138]],
  [[120, 166], [122, 154], [116, 145]],
  [[146, 164], [144, 152], [150, 144]],
]; // prettier-ignore
/** Suối Ghềnh Sương: từ chân thác ở vách bắc, cắt đường qua một quãng lội, xuống hồ rừng đước. */
const SUOI: readonly (readonly Diem[])[] = [
  [[169, 12], [168, 17], [166, 22], [170, 28], [177, 34], [180, 42], [178, 50], [177, 55]],
  // lạch hẹp nối các vũng rừng đước thành một vùng ngập
  [[166, 65], [170, 67], [172, 70]],
  [[178, 58], [179, 63], [177, 68]],
  [[164, 79], [166, 83], [167, 87]],
]; // prettier-ignore
/** Rừng đước ngập: vũng nông xen gò. */
const VUNG: readonly (readonly [Diem, number, number])[] = [
  // vũng chân thác
  [[169, 13.5], 6, 3],
  // nối các hồ cũ bị cắt ở rìa đông
  [[128, 53], 5, 6.5],
  [[128, 105], 5.5, 5],
  [[128, 1], 4, 3],
  [[164, 62], 7, 5],
  [[174, 72], 7, 6],
  [[162, 78], 5, 3.6],
  [[178, 56], 5, 4],
  [[168, 88], 6, 4],
  [[138, 68], 5, 4],
  [[136, 110], 7, 4.6],
];
/** Mộ rồng: gò đá lát xương, vành đá hở ba lối. */
const MO: Diem = [175, 130];
const NUI: readonly (readonly [Diem, Diem, number])[] = [
  [[136, 22], [144, 10], 3.2],
  [[160, 8], [174, 5], 3.4],
  [[180, 18], [186, 34], 3.6],
  [[164, 38], [174, 42], 3],
  [[134, 40], [140, 48], 2.8],
  [[186, 104], [188, 118], 3],
  [[8, 122], [16, 118], 2.8],
  [[100, 118], [112, 120], 2.4],
]; // prettier-ignore

function o(x: number, y: number): T {
  if (x < 1 || y < 1 || x >= W - 1 || y >= H - 1) return T.Rock;
  const n = nhieu(x, y, 7, 23) + nhieu(x, y, 3, 24) * 0.5;
  const l = nhieu(x, y, 9, 91) * 1.6;
  const [a, b] = [x + 0.5, y + 0.5];
  const duong = toiDuong(a, b, DUONG);
  const bien = toiDuong(a + l, b + l, BIEN) + n;
  const lach =
    Math.min(toiDuong(a + l, b + l, LACH), toiDuong(a + l * 0.5, b + l * 0.5, SUOI)) + n * 0.5;
  const vung = hop(a, b, VUNG) + nhieu(x, y, 5, 92) * 0.2;
  if (duong < 1.35) return vung < 1.06 || lach < 2.2 ? T.Stone : T.Dirt;
  if (bien < 8 || lach < 1.5) return T.Water;
  if (vung < 1) return T.Water;
  // Mộ Rồng
  const mo = Math.hypot(a - MO[0], (b - MO[1]) * 1.25);
  const goc = Math.atan2(b - MO[1], a - MO[0]);
  if (mo > 10.5 && mo < 13 && Math.cos(goc * 3 + 1.6) < 0.72) return T.Rock;
  if (mo < 9.5 + n) return n > 0.7 ? T.Grass : T.Stone;
  // Bãi Triều Rút: cát ướt kéo dài từ mép biển, vũng nước sót lại
  const bai = Math.max(0, Math.min(1, (x - 44 + n * 5) / 26)); // bãi mở rộng dần từ xóm chài sang đông
  if (bien < 10 + bai * (11 + n * 3)) {
    if (n < -0.95) return T.Water;
    return bam(x, y, 93) < 0.012 ? T.Rock : T.Sand;
  }
  if (bien < 11 || lach < 2.6 || vung < 1.16) return T.Sand;
  if (duong < 2.3) return T.Grass;
  if (Math.min(...NUI.map(([p, q, d]) => xa(x + l, y - l, p, q) / d)) + n * 0.6 < 1) return T.Rock;
  // Rừng Đước Ngập và ven xóm chài: cây mọc dày hơn
  const duoc = bau(x, y, [164, 72], 24, 24) + n * 0.14 < 1;
  if (duoc) return bam(x, y, 95) < 0.2 ? T.Tree : n > 0 ? T.TallGrass : T.Grass;
  const f = nhieu(x, y, 11, 96) + nhieu(x, y, 5, 97) * 0.5;
  if (f > 0.4 && bam(x, y, 98) < 0.22) return T.Tree;
  if (n > 0.5) return T.TallGrass;
  return bam(x, y, 99) < 0.016 ? T.Tree : T.Grass;
}

export const AM_SUONG_RONG: BanPhac = {
  id: "am_suong",
  cu: [128, 112],
  moi: [W, H],
  tram: [64, 98],
  khu: [
    ["Ghềnh Sương", [159.5, 24.5], 24, 18, "như phần cũ"],
    ["Rừng Đước Ngập", [155.5, 70.5], 24, 22, "cao hơn một chút"],
    ["Mộ Rồng", [175.5, 130.5], 14, 15, "cao nhất"],
    ["Bãi Triều Rút", [104.5, 149.5], 36, 12, "cao hơn một chút"],
    ["Xóm Chài Bỏ Hoang", [32.5, 136.5], 24, 18, "như phần cũ"],
  ],
  dichChuyen: [
    ["Vọng Sương Trạm", [61.5, 102.5], "am_suong_tram"],
    ["Ghềnh Sương", [150.5, 38.5], "am_suong_ghenh"],
    ["Rừng Đước", [144.5, 84.5], "am_suong_rung_duoc"],
    ["Lối vào Mộ Rồng", [160.5, 109.5], "am_suong_mo_rong"],
    ["Bãi Triều Rút", [95.5, 136.5], "am_suong_bai_trieu"],
    ["Xóm Chài", [52.5, 125.5], "am_suong_xom_chai"],
  ],
  o,
};
chayPhac(AM_SUONG_RONG, "phac-am-suong-rong.ts");
