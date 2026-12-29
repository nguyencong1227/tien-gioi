/**
 * BẢN PHÁC Hàn Giao Lĩnh cỡ 192 x 168 ô (mục 131, #3426), game chưa đọc. Phần 128 x 112 đã duyệt (`phac-han-giao.ts`, "lõi") giữ nguyên, đặt sát rìa nam
 * để cổng vẫn ở rìa; đất mới mở ra tây, bắc, đông với năm khu. Số liệu trong tệp này viết theo toạ độ LÕI (có thể âm), cộng (OX, OY) khi xuất ra.
 * Vẽ ảnh: `npx tsx client/scripts/khu-dan-cu/xem-phac-han-giao.ts <thư mục ra>`.
 */
import { BLOCKING, T } from "@tien-gioi/shared";
import { bam } from "../canh-quan/net.mjs";
import type { Hop } from "./bo-cuc";
import * as L from "./phac-han-giao";
import { bau, hop, nhieu, trong, xa, type Diem } from "./phac-han-giao";

export const W = 192;
export const H = 168;
/** Góc trên trái của lõi trên bản đồ mới (ô). */
export const OX = 32;
export const OY = 56;
/** Phần 128 x 112 đã duyệt, dạng `MapDef.core` (#3522): độ nguy hiểm tính theo cỡ này. */
export const LOI = { x: OX, y: OY, w: L.W, h: L.H } as const;
const doi = ([x, y]: Diem): Diem => [x + OX, y + OY];
const doiHop = ([x, y, w, h]: Hop): Hop => [x + OX, y + OY, w, h];

export const CONG = doi(L.CONG);
export const CONG_R = L.CONG_R;
export const TRAI = L.TRAI.map(doiHop);
export const CUA = L.CUA.map(doiHop);
export const NHA = L.NHA.map(([t, h, k]) => [t, doiHop(h), k] as const);
export const NPC = L.NPC.map(([v, c, m]) => [v, doi(c), m] as const);
/** Chân cầu xương và cổng trại (ô). */
export const CAU = doi([54.5, 77]);
export const CONG_TRAI = doi([104.5, 101]);

/** Năm khu mới: tâm, bán kính ngang và dọc. Tên tạm, chờ sổ lore. */
const KHU = {
  thuyPhu: { tam: [127, -31], rx: 27, ry: 17 },
  baiVay: { tam: [60, -32], rx: 25, ry: 15 },
  hem: { tam: [-3, -27], rx: 26, ry: 22 },
  hoGuong: { tam: [-18, 48], rx: 13, ry: 30 },
  sanHo: { tam: [144, 50], rx: 15, ry: 33 },
} as const satisfies Record<string, { tam: Diem; rx: number; ry: number }>;
const trongKhu = (k: keyof typeof KHU, x: number, y: number) =>
  bau(x, y, KHU[k].tam, KHU[k].rx, KHU[k].ry);

/** Trong khu Hẻm Băng Vọng (toạ độ bản đồ): núi ở đây vẽ bằng mảnh vách băng thay vì đá rời. */
export const trongHem = (x: number, y: number) => trongKhu("hem", x - OX, y - OY) < 1.05;

export const MOC: readonly (readonly [ten: string, cho: Diem])[] = [
  ...L.MOC.map(([t, c]) => [t, doi(c)] as const),
  ["MỚI: Thuỷ Phủ Hoang Phế, điện đổ và kênh nước", doi([125, -39])],
  ["MỚI: Bãi Hoá Vảy, vảy rồng rụng thành gợn", doi([60, -36])],
  ["MỚI: Hẻm Băng Vọng, khe núi hẹp", doi([-3, -32])],
  ["MỚI: Chuỗi Hồ Gương, bốn hồ nhỏ", doi([-15, 51])],
  ["MỚI: Rừng San Hô Cổ, ba khoảng trống", doi([146, 56])],
];
/** Vùng quái: tám vùng của lõi rồi tới các bãi mới. Bãi mới KHÔNG có trùm (mục 131.4: trùm không tăng). */
export const VUNG_QUAI: readonly (readonly [ten: string, tam: Diem, rx: number, ry: number, trum?: Diem])[] = [
  ...L.VUNG_QUAI.map(([t, c, a, b, r]) => (r ? ([t, doi(c), a, b, doi(r)] as const) : ([t, doi(c), a, b] as const))),
  ["Thuỷ Phủ Hoang Phế", doi([125, -34]), 21, 13],
  ["Bãi Hoá Vảy", doi([60, -32]), 20, 11],
  ["Hẻm Băng Vọng", doi([-2, -28]), 19, 14],
  ["Chuỗi Hồ Gương", doi([-14, 48]), 11, 25],
  ["Rừng San Hô Cổ, phía bắc", doi([143, 30]), 11, 12],
  ["Rừng San Hô Cổ, phía nam", doi([143, 62]), 11, 15],
]; // prettier-ignore

/** Điểm dịch chuyển trong bản đồ, mở khi đã tới (mục 131.5). `id` là `WaypointDef.id`: lưu trong nhân vật, đã vào game thì KHÔNG đổi. */
export const DICH_CHUYEN: readonly (readonly [ten: string, cho: Diem, id: string])[] = [
  ["Trại Giao tộc", doi([104.5, 97.5]), "han_giao_trai"],
  ["Bờ hồ tây", doi([-8.5, 57.5]), "han_giao_bo_ho_tay"],
  ["Cao nguyên Gọi Triều", doi([58.5, -2.5]), "han_giao_cao_nguyen"],
  ["Hẻm Băng Vọng", doi([-7.5, -8.5]), "han_giao_hem_bang"],
  ["Thuỷ Phủ Hoang Phế", doi([136.5, -12.5]), "han_giao_thuy_phu"],
  ["Rừng San Hô Cổ", doi([139.5, 39.5]), "han_giao_san_ho"],
];
/** Điểm hái: mỗi khu mới hai chỗ, nằm khuất khỏi đường chính. */
export const HAI: readonly Diem[] = ([
  [131.5, -41.5], [146.5, -35.5], [47.5, -40.5], [74.5, -23.5], [-14.5, -31.5], [12.5, -17.5],
  [-10.5, 44.5], [-11.5, 70.5], [146.5, 30.5], [147.5, 72.5],
] as const).map(doi); // prettier-ignore
/** Chỗ dành cho kỳ ngộ: mỗi khu một chỗ. */
export const KY_NGO: readonly Diem[] = ([
  [118.5, -39.5], [66.5, -41.5], [-19.5, -20.5], [-10.5, 34.5], [147.5, 52.5],
] as const).map(doi); // prettier-ignore

export const DO: typeof L.DO = [
  ...L.DO.map(([t, c, p]) => (p ? ([t, doi(c), p] as const) : ([t, doi(c)] as const))),
  // Thuỷ Phủ: cổng vào điện, bia và đàn hai bên trục
  ["cong", doi([125.5, -29.4]), [4]],
  ["danCanh", doi([118.6, -36.4])],
  ["danCanh", doi([132.4, -36.4])],
  ["biaLuat", doi([120.4, -42.4])],
  ["biaLuat", doi([130.6, -42.4])],
  ["biaVay", doi([125.5, -42.8])],
  ["coLenh", doi([109.6, -20.4]), [1]],
  // Bãi Hoá Vảy: sườn rồng bắc qua đường, bia vảy
  ["suonRong", doi([48.5, -26.4]), [5]],
  ["suonRong", doi([72.5, -24.4]), [5]],
  ["suonRong", doi([56.4, -38.4]), [3, true]],
  ["biaVay", doi([60.4, -35.6])],
  // Hẻm Băng Vọng
  ["cong", doi([-7.1, -4.4]), [4]],
  ["biaLuat", doi([8.4, -21.6])],
  // Hồ Gương: đàn canh, xác thuyền
  ["danCanh", doi([-11.6, 36.6])],
  ["thuyenVo", doi([-17.4, 66.6])],
  ["mocNeo", doi([-15.4, 83.4]), [2]],
  // Rừng San Hô
  ["biaVay", doi([146.4, 49.6])],
  ["danCanh", doi([146.6, 27.6])],
  ["mocNeo", doi([145.4, 75.6]), [1]],
];
export const chanDo = L.chanDo;
const O_DO = new Set(DO.flatMap(chanDo).map(([x, y]) => y * W + x));

export const KHUNG: readonly (readonly [ten: string, cho: Diem])[] = [
  ...L.KHUNG.map(([t, c]) => [t, doi(c)] as const),
  ["thuy-phu", doi([125.5, -33])],
  ["bai-vay", doi([60, -30])],
  ["hem", doi([-6, -14])],
  ["ho-guong", doi([-10, 50])],
  ["san-ho", doi([142, 53])],
];

export function loaiCay(x: number, y: number): readonly string[] {
  const [u, v] = [x - OX, y - OY];
  if (trongKhu("sanHo", u, v) < 1.1) return ["san_ho_da", "san_ho_non", "tao_dong_bang", "san_ho_da"];
  if (trongKhu("hoGuong", u, v) < 1.1) return ["lieu_bang", "lieu_bang", "tung_nga_gio"];
  if (trongKhu("baiVay", u, v) < 1.1) return ["san_ho_non", "tao_dong_bang"];
  return L.loaiCay(u, v);
} // prettier-ignore
/** Vùng nước có sen: Đầm Sen Lạnh và Chuỗi Hồ Gương. */
export const coSen = (x: number, y: number) =>
  (x - OX > 85 && y - OY < 60 && y >= OY && x - OX < 122) || x < 26;

/** Đường mới (toạ độ lõi): vòng ngoài và các nhánh nối vào đường cũ. */
const DUONG: readonly (readonly Diem[])[] = [
  [[28, 53], [18, 53], [9, 57], [1, 55], [-8, 57], [-10, 48], [-5, 39], [-4, 29], [-9, 18], [-12, 8], [-7, -2], [-8, -10], [-3, -17], [4, -24], [15, -25], [23, -32], [34, -33], [44, -28], [52, -27], [60, -30], [68, -26], [76, -25], [84, -30], [92, -26], [104, -23], [116, -26], [126, -24], [135, -18], [137, -8], [143, 2], [139, 12], [133, 22], [135, 34], [142, 42], [142, 54], [137, 64], [140, 76], [143, 86], [134, 95], [122, 100], [114, 106], [106, 107]],
  [[17, 14], [11, 17], [4, 16], [-9, 18]],
  [[29, 69], [22, 74], [13, 78], [5, 80], [-2, 75], [-9, 77], [-12, 68], [-8, 57]],
  [[61, 20], [60, 4], [56, -5], [63, -15], [60, -30]],
  [[86, 20], [87, 6], [93, -5], [88, -16], [92, -26]],
  [[95, 28], [100, 31], [112, 32], [123, 36], [135, 34]],
  [[118, -26], [125, -27], [125, -38]],
  [[4, -24], [-3, -29], [-10, -34]],
]; // prettier-ignore
/** Điện đổ của Thuỷ Phủ: tường gãy quanh nền đá. */
const DIEN: readonly Hop[] = [
  [113, -47, 25, 15],
  [101, -42, 9, 10],
  [141, -41, 11, 11],
  [105, -22, 12, 9],
  [123, -13, 10, 8],
];
/** Bốn hồ của Chuỗi Hồ Gương: mỗi hồ hai ba khối ghép lệch. */
const HO: readonly (readonly [Diem, number, number])[] = [
  [[-21, 27], 6, 4],
  [[-16, 30], 4, 3],
  [[-18, 42], 5, 3.4],
  [[-22, 46], 4, 4.4],
  [[-20, 58], 4, 5],
  [[-16, 61], 4.4, 2.8],
  [[-19, 72], 6, 3.4],
  [[-23, 76], 3.4, 3],
];
/** Ngách cụt của Hẻm Băng Vọng, rẽ từ khe chính tới chỗ hái và chỗ kỳ ngộ. */
const NGACH: readonly (readonly Diem[])[] = [
  [[-3, -29], [-9, -28], [-14.5, -31.5]],
  [[-8, -10], [-14, -13], [-19.5, -20.5], [-14.5, -31.5]],
  [[4, -24], [7, -20], [12.5, -17.5]],
]; // prettier-ignore
/** Lòng chảo giữa vách đá của Hẻm Băng Vọng: tâm, bán kính ngang và dọc. */
const LONG_CHAO: readonly (readonly [Diem, number, number])[] = [
  [[-10, -34], 5.5, 4],
  [[-18, -21], 4.5, 3.6],
  [[13, -17], 4.4, 3.4],
  [[14, -32], 4.4, 3.4],
];
/** Dãy núi mới ngăn khu: đoạn và bề dày nửa. */
const NUI: readonly (readonly [Diem, Diem, number])[] = [
  [[22, -14], [44, -9], 4],
  [[30, -46], [34, -56], 5],
  [[72, -8], [82, -14], 3.5],
  [[98, -4], [124, -2], 5],
  [[92, -40], [93, -56], 4],
  [[128, 8], [130, 24], 3.5],
  [[-32, 6], [-16, 9], 4],
  [[128, 58], [129, 76], 4],
  [[-32, 90], [-12, 92], 4],
]; // prettier-ignore

/** Ô tường gãy của Thuỷ Phủ: vẽ bằng mảnh tường Giao tộc thay vì đá núi. */
export const tuongGay = (x: number, y: number) =>
  DIEN.some(([a, b, w, s]) => {
    const [u, v] = [x - OX, y - OY];
    return trong([a, b, w, s], u, v) && (u === a || v === b || u === a + w - 1 || v === b + s - 1);
  }) && nhieu(x, y, 3, 51) < 0.25;

function o(x: number, y: number): T {
  if (x < 1 || y < 1 || x >= W - 1 || y >= H - 1) return T.Rock;
  const [u, v] = [x - OX, y - OY];
  const trongLoi = u >= 0 && v >= 0 && u < L.W;
  const nen = L.o(u, v, true);
  if (L.trongTrai(u, v)) return nen;
  const duong = Math.min(...DUONG.flatMap((d) => d.slice(1).map((b, i) => xa(u, v, d[i]!, b))));
  if (duong < 1.5) return nen === T.Stone || DIEN.some((h) => trong(h, u, v)) ? T.Stone : T.Dirt;
  if (duong < 2.6 && (nen === T.Rock || nen === T.Tree || !trongLoi)) return T.Grass;
  const n = nhieu(u, v, 7, 3) + nhieu(u, v, 3, 4) * 0.5;
  if (Math.min(x, y, W - 1 - x) + n * 2 < 3) return T.Rock;
  if (trongLoi) return nen;
  if (Math.min(...NUI.map(([a, b, d]) => xa(u, v, a, b) / d)) + n * 0.16 < 1) return T.Rock;

  // Thuỷ Phủ: nền điện đá phiến, tường gãy, kênh nước chạy trước điện
  for (const h of DIEN)
    if (trong(h, u, v)) {
      const [a, b, w, s] = h;
      const mep = u === a || v === b || u === a + w - 1 || v === b + s - 1;
      if (mep) return tuongGay(x, y) ? T.Rock : T.Grass;
      return n > 0.62 ? T.Grass : bam(u, v, 52) < 0.03 ? T.Rock : T.Stone;
    }
  const phu = trongKhu("thuyPhu", u, v) + n * 0.1;
  if (phu < 1) {
    const kenh = Math.abs(v + 30 + nhieu(u, v, 9, 53) * 1.5);
    if (kenh < 1.4) return T.Water;
    if (kenh < 2.3) return T.Sand;
    return bam(u, v, 54) < 0.05 ? T.Tree : bam(u, v, 55) < 0.04 ? T.Rock : n > 0.4 ? T.TallGrass : T.Grass; // prettier-ignore
  }
  // Bãi Hoá Vảy: gợn cát cong như vảy xếp lớp, vài vũng nông
  if (trongKhu("baiVay", u, v) + n * 0.12 < 1) {
    if (nhieu(u, v, 9, 56) > 0.62) return T.Water;
    const gon = Math.sin(Math.hypot(u - 60, (v + 10) * 1.5) * 0.85 + nhieu(u, v, 8, 57) * 1.6);
    return bam(u, v, 58) < 0.022 ? T.Rock : bam(u, v, 59) < 0.015 ? T.Tree : gon > -0.15 ? T.Sand : T.Grass; // prettier-ignore
  }
  // Hẻm Băng Vọng: khối núi liền, khe hẹp chạy theo đường, ngách cụt và vài lòng chảo cho quái đứng
  if (trongKhu("hem", u, v) + n * 0.1 < 1) {
    const ngach = Math.min(...NGACH.flatMap((d) => d.slice(1).map((b, i) => xa(u, v, d[i]!, b))));
    const long = Math.min(...LONG_CHAO.map(([c, r, q]) => bau(u, v, c, r, q)));
    const gon = nhieu(u, v, 5, 60);
    if (duong > 3 + gon * 1.6 && ngach > 1.3 + gon * 0.9 && long + gon * 0.3 > 1) return T.Rock;
    return duong > 2.6 && bam(u, v, 62) < 0.04 ? T.Tree : n > 0.5 ? T.TallGrass : T.Grass;
  }
  // Chuỗi Hồ Gương
  const ho = hop(u, v, HO) + nhieu(u, v, 5, 63) * 0.16;
  if (ho < 1) return T.Water;
  if (ho < 1.22) return T.Sand;
  // Rừng San Hô Cổ: rậm, chừa ba khoảng trống
  const quang = Math.min(bau(u, v, [146, 30], 5, 4), bau(u, v, [147, 52], 5.5, 4.4), bau(u, v, [146, 73], 5, 4)) + n * 0.15; // prettier-ignore
  if (quang < 1) return n > 0.3 ? T.TallGrass : T.Grass;
  const rung = trongKhu("sanHo", u, v) + n * 0.1 < 1 ? 0.36 : v > 78 ? 0.2 : 0.09;
  if (bam(u, v, 32) < rung * (1 + n * 0.6)) return T.Tree;
  if (bam(u, v, 33) < 0.025) return T.Rock;
  return n > 0.42 ? T.TallGrass : T.Grass;
}

export function luoi(): Uint8Array {
  const g = new Uint8Array(W * H);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) g[y * W + x] = o(x, y);
  for (const i of O_DO) if (BLOCKING.has(g[i]!) || g[i] === T.Dirt) g[i] = T.Grass; // chân đồ không đứng giữa lòng đường
  // hốc kín ở đất mới không ai vào được: lấp bằng đá cho khỏi trông như lối đi
  const d = buocTuCong(g);
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      const loi = x >= OX && x < OX + L.W && y >= OY;
      if (!loi && d[y * W + x] === -1 && !chanO(g, x, y)) g[y * W + x] = T.Rock;
    }
  return g;
}

export const trongTrai = (x: number, y: number) => L.trongTrai(x - OX, y - OY);
export const raoTrai = (x: number, y: number) => L.raoTrai(x - OX, y - OY);

/** Ô chặn: địa hình, rào, nhà, chân đồ cảnh. */
export function chanO(g: Uint8Array, x: number, y: number) {
  return (
    x < 0 || y < 0 || x >= W || y >= H ||
    BLOCKING.has(g[y * W + x]!) || O_DO.has(y * W + x) || raoTrai(x, y) || NHA.some(([, h]) => trong(h, x, y))
  ); // prettier-ignore
}

/** Số bước đi bộ (bốn hướng) từ cổng tới từng ô; -1 là không tới được. */
export const buocTuCong = (g: Uint8Array) => L.loangO(W, H, CONG, (x, y) => chanO(g, x, y));
