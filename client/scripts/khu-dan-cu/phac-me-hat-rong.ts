/**
 * BẢN PHÁC Mê Hạt Hoang cỡ 192 x 168 ô (mục 131, 134: gửi người dùng xem trước), game chưa đọc. Bản đồ MỚI nên không có phần cũ.
 * Cổng và trạm ở rìa tây; rìa đông và nam để thưa núi, sau này nới được như các bản đồ khác. Tên khu là tên tạm của Tiên Giới, không theo nguồn.
 * Vẽ ảnh: `npx tsx client/scripts/khu-dan-cu/xem-phac-me-hat.ts <thư mục ra>`.
 */
import { BLOCKING, T } from "@tien-gioi/shared";
import { bam } from "../canh-quan/net.mjs";
import { HINH } from "../canh-quan/vung/me-hat-hoang.mjs";
import { bau, hop, nhieu, xa, type Diem } from "./phac-han-giao";
import { luoi as luoiChung, toiDuong, type BanPhac } from "./phac-rong";

export const [W, H] = [192, 168];
export const CONG: Diem = [5.5, 62.5];

/** Đường đất; đầu đường nào cũng dẫn tới một chỗ: cổng, cửa hang, giếng, tháp, bờ nước hay đường khác. */
export const DUONG: readonly (readonly Diem[])[] = [
  // đường buôn chính: cổng, trạm, bờ nam ốc đảo, cổng thành cổ
  [[4, 62.5], [14, 62.5], [28, 62.5], [40, 60], [52, 62], [66, 65], [82, 64], [96, 58], [106, 50], [113, 44], [114, 34], [114, 20]],
  // xuyên rừng trụ đá xuống ổ Hạt
  [[96, 58], [112, 64], [128, 70], [142, 74], [156, 80], [164, 92], [162, 106], [156, 118], [150, 129], [149, 136], [152.5, 141], [152.5, 146], [149, 147.5]],
  // đường buôn cũ phía nam
  [[52, 62], [50, 76], [46, 90], [50, 104], [62, 114], [78, 120], [94, 124], [110, 127], [126, 123], [142, 124], [150, 129]],
  [[82, 64], [84, 80], [88, 96], [94, 110], [94, 124], [90, 140], [83, 148], [75, 149.5]],
  [[114, 28], [128, 28], [140, 34], [152, 46], [153, 62], [156, 80]],
  // ven biển bắc
  [[28, 62], [26, 46], [28, 32], [36, 23], [52, 20], [72, 18], [92, 20], [114, 24]],
  [[46, 90], [32, 92], [22, 108], [24, 124], [33, 136], [30, 142], [24.5, 142.5]],
]; // prettier-ignore
const HO: readonly (readonly [Diem, number, number])[] = [
  [[66, 45], 11, 6.5],
  [[78, 51], 7, 4.5],
  [[56, 50], 6, 4],
  [[126, 94], 5.5, 3.6],
  [[18, 142], 5.5, 3.8],
  [[112, 150], 4.4, 3],
];
/** Gò giữa hồ lớn. */
const GO: readonly (readonly [Diem, number, number])[] = [[[69, 45], 2.8, 1.9]];
const NUI: readonly (readonly [Diem, Diem, number])[] = [
  [[134, 54], [144, 63], 3],
  [[168, 62], [174, 84], 4],
  [[136, 84], [149, 91], 3.2],
  [[177, 96], [183, 112], 3.4],
  [[170, 36], [184, 50], 4],
  [[152, 12], [166, 18], 3.4],
  [[60, 88], [74, 84], 3],
  [[66, 101], [76, 105], 2.6],
  [[10, 98], [14, 88], 3],
  [[7, 116], [13, 128], 3],
  [[32, 108], [38, 114], 2.6],
  [[56, 126], [66, 132], 3],
  [[108, 106], [122, 109], 3],
  [[126, 146], [131, 157], 3.2],
  [[172, 126], [175, 144], 3.4],
  [[142, 154], [160, 156], 3],
  [[7, 30], [14, 42], 3],
  [[42, 34], [50, 31], 2.4],
  [[98, 88], [108, 83], 2.8],
  [[14, 76], [26, 78], 2.4],
]; // prettier-ignore
const THANH: readonly [Diem, number, number] = [[114, 28], 22, 14];
const TRU: readonly [Diem, number, number] = [[154, 74], 24, 20];
const TO: readonly [Diem, number, number] = [[150, 138], 22, 16];
const GO_DA: readonly [Diem, number, number] = [[32, 110], 24, 20];
const trong = (x: number, y: number, [c, rx, ry]: readonly [Diem, number, number]) => bau(x, y, c, rx, ry); // prettier-ignore

/** Đất Hạt tộc: vũng độc và địa y tím mọc dày. */
export const oHat = (x: number, y: number) => trong(x, y, TO) + nhieu(x, y, 7, 113) * 0.15 < 0.95;

/** Đồ cảnh lớn đặt tay: loài (`vung/me-hat-hoang.mjs`), dáng, giữa chân hình (ô). */
export const DO: readonly (readonly [loai: keyof typeof HINH, dang: number, cho: Diem])[] = [
  // Sa Ổ Trạm
  ["leu_buon", 0, [21, 57]], ["leu_buon", 0, [34, 56]], ["leu_buon", 0, [21, 70]], ["leu_buon", 0, [34, 70]],
  ["gieng_co", 0, [28, 69]], ["xe_vui", 0, [40, 67]], ["coc_dan", 0, [15, 59]], ["coc_dan", 1, [43, 56.5]], ["chum_vo", 0, [25, 57]], ["chum_vo", 1, [30, 70]],
  // Thành Vùi Cát
  ["cong_vui", 0, [119, 46]], ["thap_vui", 0, [106, 43]], ["thap_vui", 1, [126, 44]],
  ["noc_vui", 0, [101, 35]], ["noc_vui", 1, [108, 36]], ["noc_vui", 0, [121, 37]], ["noc_vui", 1, [128, 35]],
  ["thap_vui", 0, [98, 28]], ["noc_vui", 1, [106, 29]], ["noc_vui", 0, [122, 23]], ["noc_vui", 1, [130, 22]], ["thap_vui", 1, [134, 27]],
  ["noc_vui", 0, [104, 18]], ["thap_vui", 0, [114, 16]], ["noc_vui", 1, [123, 16]], ["gieng_co", 1, [119, 31]], ["gieng_co", 1, [109, 24]],
  ["chum_vo", 0, [111, 31]], ["chum_vo", 1, [117, 21]], ["chum_vo", 0, [125, 31]], ["chum_vo", 1, [103, 25]],
  // Rừng Trụ Đá Son
  ["vom_da", 0, [147, 70]], ["vom_da", 0, [156, 89]], ["tru_da_van", 0, [137, 69]], ["tru_da_van", 1, [141, 80]], ["tru_da_van", 0, [149, 82]], ["tru_da_van", 1, [157, 70]], ["tru_da_van", 0, [162, 66]], ["tru_da_van", 1, [152, 94]], ["tru_da_van", 0, [147, 56]], ["tru_da_van", 1, [159, 54]], ["tru_da_van", 0, [132, 76]], ["tru_da_van", 1, [170, 94]],
  // Ổ Hạt Tím
  ["hang_hat", 0, [149, 145]], ["hang_hat", 1, [138, 136]], ["hang_hat", 0, [162, 135]], ["o_trung_hat", 0, [143, 142]], ["o_trung_hat", 1, [156, 143]], ["o_trung_hat", 0, [159, 126]], ["o_trung_hat", 1, [140, 129]],
  ["duoi_hat_da", 0, [145, 139]], ["duoi_hat_da", 1, [153, 133]], ["duoi_hat_da", 0, [133, 131]], ["duoi_hat_da", 1, [165, 129]], ["duoi_hat_da", 1, [160, 149]],
  // Đường Buôn Cũ
  ["xuong_lac_da", 0, [70, 121]], ["xuong_lac_da", 1, [87, 128]], ["xuong_lac_da", 0, [104, 131]], ["xuong_lac_da", 1, [84, 143]], ["xe_vui", 0, [82, 125]], ["xe_vui", 1, [99, 120]], ["xe_vui", 0, [96, 137]], ["leu_buon", 0, [82, 134]], ["coc_dan", 0, [64, 111]], ["coc_dan", 1, [90, 120]], ["coc_dan", 0, [110, 124]], ["coc_dan", 1, [88, 108]], ["coc_dan", 0, [54, 78]], ["gieng_co", 0, [75, 148]],
  // Gò Tổ Ong
  ["da_to_ong", 0, [28, 105]], ["da_to_ong", 1, [20, 114]], ["da_to_ong", 0, [30, 120]], ["da_to_ong", 1, [40, 104]], ["da_to_ong", 0, [43, 118]], ["da_to_ong", 1, [17, 103]], ["o_trung_hat", 0, [37, 97]], ["o_trung_hat", 1, [33, 128]],
]; // prettier-ignore

/** Ô bị chân đồ cảnh chặn. */
export function chanDo([loai, , [x, y]]: (typeof DO)[number]): number[] {
  const [w, h] = HINH[loai].chan as [number, number];
  const ra: number[] = [];
  for (let b = 1; b <= h; b++)
    for (let a = 0; a < w; a++) ra.push((Math.round(y) - b) * W + Math.round(x - w / 2) + a);
  return ra;
}

/** Chỗ vũng độc so với giữa chân hang (ô): ôm hai bên và trước hang, chừa lối vào. */
const QUANH_HANG: readonly Diem[] = [
  [-3.4, 0.2], [-4.6, 1.5], [-2.7, 1.9], [3.3, 0.4], [4.7, 1.6], [2.6, 2.1], [-3.7, 3.1], [4, 3.2],
]; // prettier-ignore
/** Vũng độc gom thành cụm quanh từng hang Hạt (góp ý của N ở #3690): dáng, giữa chân hình (ô). Ô nào là đường, đá hay chân đồ cảnh thì bỏ. */
export function vungDoc(g: readonly T[]): [dang: number, cho: Diem][] {
  const dat = new Set(DO.flatMap(chanDo));
  const ra: [number, Diem][] = [];
  for (const [loai, , [hx, hy]] of DO) {
    if (loai !== "hang_hat") continue;
    for (const [k, [a, b]] of QUANH_HANG.entries()) {
      const x = hx + a + (bam(k, hx, 131) - 0.5) * 0.9;
      const y = hy + b + (bam(k, hx, 132) - 0.5) * 0.5;
      const o = [-1, 0, 1].map((d) => Math.floor(y - 0.4) * W + Math.floor(x + d * 0.9));
      if (o.some((i) => dat.has(i) || ![T.Grass, T.Stone].includes(g[i]!))) continue;
      ra.push([k % 2, [x, y]]);
    }
  }
  return ra;
}
/** Độ đậm của địa y tím: 1 sát hang, loãng dần ra rìa đất Hạt tộc. */
export const damHat = (x: number, y: number) =>
  Math.max(0.25, ...DO.filter(([l]) => l === "hang_hat").map(([, , [a, b]]) => 1.35 - Math.hypot(x - a, (y - b - 1) * 1.2) / 8)); // prettier-ignore

/** Loài cây theo chỗ mọc. */
export function loaiCay(x: number, y: number): readonly string[] {
  if (hop(x + 0.5, y + 0.5, HO) < 2) return ["cha_la", "cha_la", "lieu_hong"];
  if (trong(x, y, TO) < 1 || trong(x, y, THANH) < 1.1) return ["gai_kho"];
  return ["xuong_rong_cot", "xuong_rong_cot", "gai_kho", "xuong_rong_tai"];
}

function o(x: number, y: number): T {
  if (x < 1 || y < 1 || x >= W - 1 || y >= H - 1) return T.Rock;
  const n = nhieu(x, y, 7, 113) + nhieu(x, y, 3, 114) * 0.5;
  const l = nhieu(x, y, 9, 181) * 1.4;
  const [a, b] = [x + 0.5, y + 0.5];
  const duong = toiDuong(a, b, DUONG);
  const bien = b - 9 - nhieu(x, y, 10, 115) * 2.5 + Math.max(0, x - 76) * 0.5; // biển ở góc tây bắc, hẹp dần về đông
  if (bau(a, b, [28, 62.5], 12, 8) + n * 0.05 < 1) return duong < 1.6 ? T.Dirt : bau(a, b, [28, 63], 6, 4) < 1 ? T.Dirt : T.Grass; // prettier-ignore
  if (bau(a, b, CONG, 5, 4) < 1) return T.Dirt;
  if (duong < 1.35) return trong(a, b, THANH) < 0.95 ? T.Stone : T.Dirt;
  const go = hop(a, b, GO);
  const ho = hop(a, b, HO) + nhieu(x, y, 5, 182) * 0.16;
  if (go < 1) return bam(x, y, 117) < 0.3 ? T.Tree : T.Sand;
  if (ho < 1 || bien < 0) return T.Water;
  if (ho < 1.22 || bien < 2.6) return T.Sand;
  if (duong < 2.3) return T.Grass;
  if (ho < 1.75) return bam(x, y, 118) < 0.02 ? T.Tree : n > 0.1 ? T.TallGrass : T.Grass;
  if (Math.min(...NUI.map(([p, q, d]) => xa(x + l * 1.6, y - l, p, q) / d)) + n * 0.6 < 1)
    return T.Rock;
  const thanh = trong(a, b, THANH) + n * 0.12;
  // phố cũ: ô nhà lát đá chia bằng lối cát, mẻ lỗ chỗ
  if (thanh < 1) return (x % 9 < 7 && y % 8 < 6 && bam(x, y, 119) > 0.12) || n > 0.4 ? T.Stone : T.Grass; // prettier-ignore
  const tru = trong(a, b, TRU);
  if (tru + n * 0.15 < 1) {
    if (bam(x, y, 120) < 0.035) return T.Rock;
    return n > 0.15 ? T.Stone : T.Grass;
  }
  if (trong(a, b, TO) + n * 0.15 < 1) return bam(x, y, 121) < 0.03 ? T.Rock : n > 0.5 ? T.Stone : bam(x, y, 122) < 0.02 ? T.Tree : T.Grass; // prettier-ignore
  if (trong(a, b, GO_DA) + n * 0.15 < 1) {
    if (nhieu(x, y, 5, 123) > 0.5 || bam(x, y, 124) < 0.03) return T.Rock;
    return bam(x, y, 125) < 0.02 ? T.Tree : n > 0.5 ? T.TallGrass : T.Grass;
  }
  // bãi cát trống: lùm xương rồng thưa, sàn đá lộ, cỏ cao từng vạt
  const f = nhieu(x, y, 11, 126) + nhieu(x, y, 5, 127) * 0.5;
  if (f > 0.55 && bam(x, y, 128) < 0.13) return T.Tree;
  if (nhieu(x + l * 2.4, y * 1.3 - l * 2, 8, 129) > 0.55) return T.Stone;
  if (bam(x, y, 130) < 0.01) return T.Rock;
  if (n > 0.72) return T.TallGrass;
  return bam(x, y, 131) < 0.012 ? T.Tree : T.Grass;
}

export const ME_HAT_RONG: BanPhac = {
  id: "me_hat_hoang",
  cu: [0, 0],
  moi: [W, H],
  tram: [28.5, 62.5],
  khu: [
    ["Ốc Đảo Chà Là", [70.5, 60.5], 20, 13, "dễ"],
    ["Gò Tổ Ong", [24.5, 110.5], 22, 20, "dễ"],
    ["Bờ Muối", [60.5, 20.5], 30, 7, "dễ"],
    ["Đường Buôn Cũ", [90.5, 130.5], 24, 18, "vừa"],
    ["Thành Vùi Cát", [114.5, 30.5], 20, 13, "vừa"],
    ["Rừng Trụ Đá Son", [153.5, 76.5], 22, 20, "khó"],
    ["Ổ Hạt Tím", [149.5, 136.5], 20, 15, "khó nhất"],
  ],
  dichChuyen: [
    ["Sa Ổ Trạm", [28.5, 62.5], "me_hat_tram"],
    ["Ốc Đảo Chà Là", [74.5, 62.5], "me_hat_oc_dao"],
    ["Cổng Thành Vùi Cát", [111.5, 48.5], "me_hat_thanh"],
    ["Rừng Trụ Đá", [126.5, 67.5], "me_hat_tru_da"],
    ["Gò Tổ Ong", [46.5, 92.5], "me_hat_go"],
    ["Đường Buôn Cũ", [92.5, 117.5], "me_hat_duong_buon"],
    ["Cửa Ổ Hạt", [157.5, 112.5], "me_hat_o_hat"],
  ],
  o,
};

/** Lưới ô; cây, đá dưới chân và sát đồ cảnh lớn được dọn để hình không đè nhau. */
export function luoi(): Uint8Array {
  const g = luoiChung(ME_HAT_RONG, []);
  for (const d of DO)
    for (const i of chanDo(d))
      for (const k of [0, 1, -1, W, W + 1, W - 1, -W])
        if (g[i + k] === T.Rock || g[i + k] === T.Tree) g[i + k] = T.Grass;
  // cây cao ba ô: mọc ngay trước mặt đồ cảnh hay vũng độc là che mất hình
  for (const d of DO)
    for (const i of chanDo(d))
      for (const k of [2 * W, 3 * W]) if (g[i + k] === T.Tree) g[i + k] = T.Grass;
  for (const [, [x, y]] of vungDoc(g as unknown as readonly T[]))
    for (let b = 0; b < 3; b++)
      for (let a = -1; a <= 1; a++) {
        const i = (Math.floor(y - 0.4) + b) * W + Math.floor(x) + a;
        if (g[i] === T.Tree) g[i] = T.Grass;
      }
  // chà là và liễu hồng chỉ mọc ở ô CHẠM nước (luật `ven_nuoc` của bộ rải): rặng cây đứng ngay mép hồ, chừa lối xuống nước ở chỗ đường tới gần
  const nuoc = g.slice();
  for (let y = 2; y < H - 2; y++)
    for (let x = 2; x < W - 2; x++) {
      const i = y * W + x;
      if (nuoc[i] !== T.Sand || hop(x + 0.5, y + 0.5, HO) > 2 || bam(x >> 1, y >> 1, 133) < 0.25)
        continue;
      if (toiDuong(x + 0.5, y + 0.5, DUONG) < 3) continue;
      const cham = [1, -1, W, -W, W + 1, W - 1, 1 - W, -1 - W].some((k) => nuoc[i + k] === T.Water);
      if (cham && bam(x, y, 134) < 0.62) g[i] = T.Tree;
    }
  return g;
}

/** Lưới ô đã tính cả chân đồ cảnh (ô bị chặn ghi là đá), để dò đường. */
export function luoiChan(g = luoi()): Uint8Array {
  const r = g.slice();
  for (const d of DO) for (const i of chanDo(d)) if (!BLOCKING.has(r[i]!)) r[i] = T.Rock;
  return r;
}
