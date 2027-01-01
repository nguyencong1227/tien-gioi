/**
 * BẢN PHÁC Hắc Phong Cốc cỡ 192 x 168 ô (mục 131, 134: gửi người dùng xem trước khi bật), game chưa đọc. Phần 128 x 96 đang chạy giữ nguyên toạ độ;
 * ba cổng (nam, bắc, đông) và Thanh Lộ Trạm đứng yên. Chạy: `npx tsx client/scripts/khu-dan-cu/phac-hac-phong-rong.ts <tệp ra .json>`.
 */
import { T } from "@tien-gioi/shared";
import { bam } from "../canh-quan/net.mjs";
import { bau, hop, nhieu, xa, type Diem } from "./phac-han-giao";
import { chayPhac, toiDuong, type BanPhac } from "./phac-rong";

const W = 192;
const H = 168;

/** Đường đất mới: nối vào đầu đường đông (hàng 82) và đường xuống cổng nam (cột 65) của phần cũ. */
const DUONG: readonly (readonly Diem[])[] = [
  [[123, 82.5], [132, 82], [140, 78], [148, 73], [156, 68], [161, 58], [160, 46], [155, 36], [150, 29], [158, 20], [170, 18]],
  [[140, 78], [139, 90], [142, 102], [141, 111], [133, 119], [122, 130], [108, 134], [96, 134], [84, 128], [70, 122], [58, 123], [46, 126], [34, 131], [24, 136]],
  [[66, 92], [66, 102], [68, 112], [70, 122]],
  [[142, 102], [154, 105], [168, 110], [176, 120], [176, 132]],
  // đường đá xuyên đầm, qua hai gò
  [[141, 111], [147, 120], [151, 128], [157, 133], [165, 141], [172, 136], [176, 132]],
  [[96, 134], [97, 148], [110, 155], [124, 154], [136, 156], [146, 155]],
  [[34, 131], [37, 144], [50, 152], [66, 150], [80, 153], [97, 148]],
]; // prettier-ignore
/** Suối từ hồ đông nam cũ chảy xuống Đầm Mãng. */
const SUOI: readonly Diem[] = [[101, 92], [102, 101], [110, 110], [122, 117], [134, 126], [146, 130]]; // prettier-ignore
/** Đầm Mãng: nhiều vũng chồng nhau, giữa các vũng là gò đất. */
const DAM: readonly (readonly [Diem, number, number])[] = [
  [[152, 130], 11, 8],
  [[165, 122], 8, 6],
  [[166, 140], 10, 7],
  [[148, 143], 8, 6],
  [[156, 154], 9, 5],
  [[180, 146], 6, 6],
];
const GO: readonly (readonly [Diem, number, number])[] = [
  [[157, 133], 4.6, 3.2],
  [[150, 128], 2.4, 1.8],
  [[165, 141], 3, 2.2],
];
/** Dãy đá: đoạn và bề dày nửa. Hai vách Khe Gió Hú chạy bắc nam, Hoang Thạch Lâm là các trụ đá đứt quãng xếp vòng. */
const NUI: readonly (readonly [Diem, Diem, number])[] = [
  [[150, 42], [151, 62], 3.4],
  [[170, 38], [172, 56], 4.2],
  [[172, 56], [168, 74], 3.6],
  [[182, 46], [186, 70], 3.2],
  [[134, 48], [140, 66], 3],
  [[132, 6], [142, 3], 3],
  [[178, 4], [188, 12], 4],
  [[12, 116], [20, 112], 3],
  [[28, 118], [38, 114], 2.8],
  [[6, 128], [10, 140], 3],
  [[16, 128], [22, 126], 2.2],
  [[18, 146], [28, 144], 2.8],
  [[10, 154], [24, 158], 3.2],
  [[44, 136], [52, 142], 2.6],
  [[40, 158], [54, 160], 2.6],
  [[74, 104], [90, 102], 2.8],
  [[120, 142], [126, 146], 2.4],
  [[184, 90], [188, 106], 3.2],
]; // prettier-ignore
/** Nền đá cũ của chiến trường ở Bãi Kiếm Gãy. */
const SAN: readonly (readonly [Diem, number, number])[] = [
  [[164, 18], 11, 6],
  [[152, 14], 5, 3.4],
];

function o(x: number, y: number): T {
  if (x < 1 || y < 1 || x >= W - 1 || y >= H - 1) return T.Rock;
  const n = nhieu(x, y, 7, 13) + nhieu(x, y, 3, 14) * 0.5;
  const l = nhieu(x, y, 9, 81) * 1.4;
  const [a, b] = [x + 0.5, y + 0.5];
  const duong = toiDuong(a, b, DUONG);
  const suoi = toiDuong(a + l, b + l, [SUOI]) + n * 0.5;
  const go = hop(a, b, GO) + n * 0.08;
  const dam = hop(a, b, DAM) + nhieu(x, y, 5, 82) * 0.18;
  if (duong < 1.35) return suoi < 2.8 || (dam < 1.06 && go > 1) ? T.Stone : T.Dirt; // qua nước thì lát đá
  if (go < 0.8) return n > 0.3 ? T.TallGrass : T.Grass;
  if (go < 1.05) return T.Sand;
  if (dam < 1 || suoi < 1.9) return T.Water;
  if (dam < 1.16 || suoi < 2.8) return T.Sand;
  if (bau(x, y, [160, 16.5], 3.6, 4) + n * 0.1 < 1) return T.Stone; // lối đá từ đường tới chân cự kiếm
  if (duong < 2.3) return T.Grass;
  if (Math.min(...NUI.map(([p, q, d]) => xa(x + l * 1.6, y - l, p, q) / d)) + n * 0.6 < 1)
    return T.Rock;
  const san = hop(a, b, SAN) + n * 0.2;
  if (san < 1) return n > 0.55 ? T.Grass : T.Stone;
  // Rừng Tùng Nghiêng: rậm, chừa ba khoảng trống
  const quang = Math.min(bau(x, y, [90, 141], 5, 3.6), bau(x, y, [108, 145], 5, 3.4), bau(x, y, [82, 158], 5, 3)) + n * 0.15; // prettier-ignore
  if (quang < 1) return n > 0.2 ? T.TallGrass : T.Grass;
  if (bau(x, y, [96, 143], 25, 17) + n * 0.14 < 1)
    return bam(x, y, 85) < 0.24 ? T.Tree : n > 0.1 ? T.TallGrass : T.Grass;
  // còn lại: lùm cây thưa theo nhiễu, bãi cỏ cao, cây và đá lẻ
  const f = nhieu(x, y, 11, 86) + nhieu(x, y, 5, 87) * 0.5;
  // độ dày vừa đủ để bậc Thấp không vượt trần 2600 hình cảnh (`TIER_MAX_SPRITES`)
  if (f > 0.4 && bam(x, y, 88) < 0.15) return T.Tree;
  if (bam(x, y, 89) < 0.012) return T.Rock;
  if (n > 0.55) return T.TallGrass;
  return bam(x, y, 90) < 0.012 ? T.Tree : T.Grass;
}

export const HAC_PHONG_RONG: BanPhac = {
  id: "hac_phong",
  cu: [128, 96],
  moi: [W, H],
  tram: [64, 84],
  khu: [
    ["Bãi Kiếm Gãy", [159.5, 20.5], 24, 14, "như phần cũ"],
    ["Khe Gió Hú", [163.5, 60.5], 19, 20, "cao hơn một chút"],
    ["Đầm Mãng", [157.5, 130.5], 26, 24, "cao nhất"],
    ["Rừng Tùng Nghiêng", [96.5, 142.5], 24, 17, "như phần cũ"],
    ["Hoang Thạch Lâm", [30.5, 133.5], 24, 22, "cao hơn một chút"],
  ],
  dichChuyen: [
    ["Thanh Lộ Trạm", [64.5, 88.5], "hac_phong_tram"],
    ["Bãi Kiếm Gãy", [150.5, 31.5], "hac_phong_bai_kiem"],
    ["Khe Gió Hú", [146.5, 74.5], "hac_phong_khe_gio"],
    ["Bờ Đầm Mãng", [141.5, 108.5], "hac_phong_dam_mang"],
    ["Rừng Tùng", [84.5, 126.5], "hac_phong_rung_tung"],
    ["Hoang Thạch Lâm", [46.5, 124.5], "hac_phong_thach_lam"],
  ],
  o,
};
chayPhac(HAC_PHONG_RONG, "phac-hac-phong-rong.ts");
