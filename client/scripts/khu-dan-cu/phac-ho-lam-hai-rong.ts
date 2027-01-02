/**
 * BẢN PHÁC Hồ Lâm Hải cỡ 192 x 168 ô (mục 131, 144, 146: gửi người dùng xem trước khi dựng hình), game chưa đọc. Phần 128 x 112 đang chạy giữ nguyên toạ độ;
 * Hồi Cốc Quan và Mị Ảnh Trạm đứng yên. Đất mới theo `docs/SO_LORE_YEU_TOC.md` mục 1: cáo hoá người ở đầu cầu, nằm giữa đống lá phong, làm chủ mẫu rồi chôn cả nhà chồng, sống lẫn trong người.
 * Chạy: `npx tsx client/scripts/khu-dan-cu/phac-ho-lam-hai-rong.ts <tệp ra .json>`.
 */
import { T } from "@tien-gioi/shared";
import { bam } from "../canh-quan/net.mjs";
import { bau, hop, nhieu, xa, type Diem } from "./phac-han-giao";
import { chayPhac, toiDuong, type BanPhac } from "./phac-rong";

const W = 192;
const H = 168;

/** Đường đất mới: nối đầu đường đông (hàng 96) và dải cát bên cổng nam của phần cũ. */
const DUONG: readonly (readonly Diem[])[] = [
  [[124, 96.5], [136, 95], [145, 89], [149, 78], [148, 64], [144, 52], [147, 41], [156, 33], [161, 25], [161.5, 24]],
  // đầu cầu tây; lối trên gò luồn qua cổng trăng; đường Cửu Động vòng ra trước mặt tượng chín đuôi; từ bờ đông vòng về đường xuống Cửu Động
  [[149, 78], [151, 80]],
  [[166, 80], [168, 79], [168, 75.5], [171, 75]],
  [[184, 75], [186, 76], [187, 84], [180, 93], [166, 97], [151, 101]],
  [[145, 89], [151, 101], [154, 111], [156, 120], [161.5, 129], [161, 137], [161, 143], [163.5, 147], [167, 147.5]],
  [[154, 111], [142, 119], [126, 123], [111, 125], [96, 127], [78, 125], [66, 126], [50, 127], [40, 133], [34, 140]],
  [[54, 109], [53, 118], [50, 127]],
  [[96, 127], [96, 138], [96, 147]],
]; // prettier-ignore

/** Hồ Nguyệt Ảnh (hai bầu nước ôm nhau) và gò giữa hồ, nơi cầu dừng chân. */
const HO_TRANG: readonly (readonly [Diem, number, number])[] = [
  [[173, 72], 11.5, 9.5],
  [[163, 82], 10.5, 8],
  [[168, 77], 10, 9],
];
const GO: readonly [Diem, number, number] = [[168, 77], 5, 4];
/** Hai nhịp cầu đá rộng 2 ô (x, y, dài), gãy khúc ở gò; lan can nằm ở hàng nước sát hai mép. */
export const CAU: readonly (readonly [x: number, y: number, dai: number])[] = [
  [151, 79, 16],
  [171, 74, 13],
];
/** Nước khác: nối các hồ cũ bị cắt ở rìa, ao trong rừng phong, ao sen cạn sau phủ. */
const VUNG: readonly (readonly [Diem, number, number])[] = [
  [[66, 111], 10.5, 3.4],
  [[27, 111], 4, 3],
  [[125, 3], 5, 3.4],
  [[176, 36], 5, 3.4],
  [[121, 151], 5.5, 3.6],
  [[52, 149], 5, 3.4],
];
/** Cửu Động: vành núi có chín hõm hang quay vào thung lũng, hở một lối phía tây bắc. */
const DONG: Diem = [167, 141];
/** Phủ Vô Chủ: tường ngoài (ô), cổng phía bắc rộng 8 ô, hai lớp sân. Bề dài các quãng tường chia hết cho 3 ô, bằng một khúc hình. */
export const PHU = { x: 80, y: 138, w: 32, h: 21, cong: 96 };
export const CHO: readonly [Diem, number, number] = [[32, 142], 17, 11];
const PHONG: readonly [Diem, number, number] = [[161, 25], 23, 18];

const NUI: readonly (readonly [Diem, Diem, number])[] = [
  [[127, 79], [135, 83], 3.4],
  [[132, 14], [138, 26], 3],
  [[186, 46], [187, 58], 3.2],
  [[130, 52], [134, 62], 2.8],
  [[178, 102], [187, 110], 3.4],
  [[132, 136], [137, 150], 3],
  [[8, 120], [14, 126], 3],
  [[66, 142], [69, 156], 2.6],
  [[108, 114], [116, 116], 2.2],
]; // prettier-ignore

/** Tường phủ còn đứng: đổ từng quãng, chừa cổng; `null` là không phải chỗ của tường. */
function tuongPhu(x: number, y: number): T | null {
  const { x: px, y: py, w, h, cong } = PHU;
  const [a, b] = [x - px, y - py];
  if (a < 0 || b < 0 || a >= w || b >= h) return null;
  const truc = Math.abs(x + 0.5 - cong);
  const ngoai = a === 0 || b === 0 || a === w - 1 || b === h - 1;
  // cổng và cửa giữa hai lớp sân rộng 8 ô; tường nam đổ một quãng ở chính giữa
  if (truc < 4 && (b === 0 || b === 10)) return T.Stone;
  if (truc < 1 && b === h - 1) return T.Grass;
  if (ngoai || b === 10) return T.Rock;
  if (truc < 1.6) return T.Stone;
  return nhieu(x, y, 5, 212) > 0.35 ? T.TallGrass : bam(x, y, 213) < 0.14 ? T.Grass : T.Stone;
}

function o(x: number, y: number): T {
  if (x < 1 || y < 1 || x >= W - 1 || y >= H - 1) return T.Rock;
  const n = nhieu(x, y, 7, 201) + nhieu(x, y, 3, 202) * 0.5;
  const l = nhieu(x, y, 9, 203) * 1.6;
  const [a, b] = [x + 0.5, y + 0.5];
  const duong = toiDuong(a, b, DUONG);
  const trang = hop(a, b, HO_TRANG);
  const ho = Math.min(trang, hop(a, b, VUNG)) + nhieu(x, y, 5, 204) * 0.12;
  const go = bau(a, b, ...GO) + n * 0.06;
  const phu = tuongPhu(x, y);
  if (phu !== null) return phu;
  if (CAU.some(([p, q, d]) => x >= p && x < p + d && (y === q || y === q + 1))) return T.Stone;
  if (duong < 1.35 && bau(a, b, ...CHO) > 0.9 && (trang >= 1 || go < 1))
    return ho < 1.05 ? T.Stone : T.Dirt;
  if (go < 1) return go < 0.6 ? T.Grass : T.Sand;
  if (ho < 1) return T.Water;
  if (ho < 1.16) return T.Sand;
  // Cửu Động
  const r = Math.hypot(a - DONG[0], (b - DONG[1]) * 1.1);
  const goc = Math.atan2(b - DONG[1], a - DONG[0]);
  const lech = Math.abs(Math.atan2(Math.sin(goc + 1.95), Math.cos(goc + 1.95)));
  const mep = 11 + Math.sqrt(Math.max(0, Math.cos(goc * 9))) * 5; // chín hõm
  if (r > mep && r < 19.5 + n * 1.2 && lech > 0.34) return T.Rock;
  if (r <= mep) return n > 0.3 ? T.Stone : n < -0.7 ? T.TallGrass : T.Grass;
  // Chợ Đêm Hồ Ảnh: sân đất nện, lối lát chia ô sạp
  const cho = bau(a, b, ...CHO) + n * 0.08;
  if (cho < 0.9) return x % 8 < 2 || y % 7 < 2 ? T.Stone : n > 0.6 ? T.Grass : T.Dirt;
  if (cho < 1.15 || duong < 2.3) return T.Grass;
  if (Math.min(...NUI.map(([p, q, d]) => xa(x + l, y - l, p, q) / d)) + n * 0.6 < 1) return T.Rock;
  // Rừng Phong Lửa: cây dày thành lối, trống một khoảng quanh cây mẹ
  const phong = bau(a, b, ...PHONG) + n * 0.12;
  if (phong < 0.2) return T.Grass;
  if (phong < 1) return nhieu(x, y, 6, 205) < 0.5 && bam(x, y, 206) < 0.42 ? T.Tree : n > 0.3 ? T.TallGrass : T.Grass; // prettier-ignore
  const f = nhieu(x, y, 11, 207) + nhieu(x, y, 5, 208) * 0.5;
  if (f > 0.3 && bam(x, y, 209) < 0.24) return T.Tree;
  if (n > 0.55) return T.TallGrass;
  return bam(x, y, 210) < 0.018 ? T.Tree : T.Grass;
}

export const HO_LAM_HAI_RONG: BanPhac = {
  id: "ho_lam_hai",
  cu: [128, 112],
  moi: [W, H],
  tram: [64, 98],
  khu: [
    ["Rừng Phong Lửa", [161.5, 25.5], 24, 18, "như phần cũ"],
    ["Hồ Nguyệt Ảnh", [166.5, 77.5], 22, 17, "cao hơn một chút"],
    ["Cửu Động", [167.5, 138.5], 18, 18, "cao nhất"],
    ["Phủ Vô Chủ", [96.5, 145.5], 22, 16, "cao hơn một chút"],
    ["Chợ Đêm Hồ Ảnh", [32.5, 139.5], 22, 16, "như phần cũ"],
  ],
  dichChuyen: [
    ["Mị Ảnh Trạm", [63.5, 95.5], "ho_lam_hai_tram"],
    ["Rừng Phong", [147.5, 42.5], "ho_lam_hai_rung_phong"],
    ["Đầu Cầu Nguyệt Ảnh", [150.5, 78.5], "ho_lam_hai_dau_cau"],
    ["Lối vào Cửu Động", [154.5, 112.5], "ho_lam_hai_cuu_dong"],
    ["Cổng Phủ Vô Chủ", [96.5, 128.5], "ho_lam_hai_phu"],
    ["Chợ Đêm", [48.5, 127.5], "ho_lam_hai_cho_dem"],
  ],
  o,
};
chayPhac(HO_LAM_HAI_RONG, "phac-ho-lam-hai-rong.ts");
