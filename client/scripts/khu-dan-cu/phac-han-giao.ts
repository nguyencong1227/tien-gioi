/**
 * LÕI của bản phác Hàn Giao Lĩnh (mục 121 A1, #3426), phần người dùng đã duyệt; bản đồ đầy đủ 192 x 168 bọc quanh nó ở `phac-han-giao-rong.ts` (mục 131).
 * Game chưa đọc: lưới ô 128 x 112, trại, điểm mốc, vùng quái đề xuất.
 * Ô sinh bằng hàm (không gieo ngẫu nhiên) nên chạy lại ra đúng lưới này. Vẽ ảnh: `npx tsx client/scripts/khu-dan-cu/xem-phac-han-giao.ts <thư mục ra>`.
 */
import { BLOCKING, T } from "@tien-gioi/shared";
import { bam } from "../canh-quan/net.mjs";
import type { Hop } from "./bo-cuc";

export const W = 128;
export const H = 112;
export type Diem = readonly [x: number, y: number];

/** Tâm cổng dịch chuyển (ô), đầu nam đường qua cổng trại. */
export const CONG: Diem = [104.5, 107.5];
/** Bán kính khu an toàn quanh cổng dịch chuyển (ô): 192 px như mọi bản đồ. */
export const CONG_R = 6;
/** Trại nhìn từ trên như đầu rồng: mõm quay về nam (cổng), hai má rộng, đỉnh đầu là Điện Canh Mộ. */
export const TRAI: readonly Hop[] = [
  [97, 76, 16, 6],
  [92, 82, 26, 15],
  [98, 97, 14, 4],
];
/** Lối ra vào trại: cổng nam, lối tây ra hồ, lối bắc lên đầm sen. */
export const CUA: readonly Hop[] = [
  [102, 100, 5, 1],
  [92, 88, 1, 3],
  [98, 76, 3, 1],
];
/** Nhà: tên, vùng chặn (ô), số hạt vẽ. Cửa quay về nam. */
export const NHA: readonly (readonly [ten: string, o: Hop, hat: number])[] = [
  ["Điện Canh Mộ", [102, 78, 7, 3], 1],
  ["Nhà giáp sĩ", [94, 83, 5, 3], 2],
  ["Lò rèn neo", [110, 83, 6, 3], 3],
  ["Nhà giữ sen", [94, 91, 4, 3], 4],
  ["Quán trọ", [110, 91, 5, 3], 5],
];
/** Chỗ đứng bốn NPC (tên tạm, chờ #3437) và thẻ hình chờ duyệt của họ (`docs/art/tu-lam/<ma>/T.png`). */
export const NPC: readonly (readonly [vai: string, cho: Diem, ma: string])[] = [
  ["Hàn Lão Cô, trưởng trại", [105.5, 82.5], "NPC-68"],
  ["Mạc Hải, lái buôn thuyền", [112.5, 87.5], "NPC-71"],
  ["Liên Châu, giao nhân bị xích", [100.2, 92.6], "NPC-70"],
  ["Đỗ Tam, thợ săn phường giao", [108.8, 92.6], "NPC-69"],
];
/** Điểm mốc, đánh số trên ảnh. */
export const MOC: readonly (readonly [ten: string, cho: Diem])[] = [
  ["Cổng về Triều Khư", CONG],
  ["Trại Giao tộc (4 NPC)", [104.5, 88]],
  ["Hàn Đàm: hồ băng lớn", [40, 60]],
  ["Đàn tế giữa hồ, cầu xương sống rồng", [54.5, 62]],
  ["Khe Luật Cổ: cổng xương, bia luật", [38.5, 36]],
  ["Thung lũng Mộ Rồng, lối vào vùng ẩn", [15, 11]],
  ["Đầm Sen Lạnh, bốn đàn canh", [103, 42]],
  ["Cao nguyên Gọi Triều", [62, 15]],
  ["Bãi Neo Đắm: thuyền vỡ, mỏ neo", [22, 88]],
  ["Rừng tùng và san hô đá", [64, 95]],
];
/** Vùng sinh quái đề xuất (tâm, bán kính ngang và dọc, ô) để D xếp loài; `trum` là chỗ trùm. */
export const VUNG_QUAI: readonly (readonly [ten: string, tam: Diem, rx: number, ry: number, trum?: Diem])[] = [
  ["Rừng tùng và san hô đá", [66, 96], 17, 9],
  ["Bờ hồ đông", [81, 62], 6, 13],
  ["Đầm Sen Lạnh", [103, 42], 17, 13, [103, 29]],
  ["Bãi Neo Đắm", [23, 86], 14, 12, [15, 92]],
  ["Bờ hồ tây", [22, 60], 9, 11],
  ["Cao nguyên Gọi Triều", [68, 13], 16, 9, [66, 12]],
  ["Thung lũng Mộ Rồng", [25, 16], 16, 10, [20, 15]],
  ["Đàn tế giữa hồ", [54.5, 56], 5, 4, [54.5, 55]],
]; // prettier-ignore

/** Đồ cảnh: tên hàm ở `do-giao.mjs` (hoặc `cong` là cổng xương), chân hình ở ô (x, y), tham số. Chân đứng ngoài lòng đường; sườn rồng và cổng xương thì bắc qua đường. */
export const DO: readonly (readonly [ten: string, cho: Diem, p?: readonly (number | boolean)[]])[] =
  [
    ["coLenh", [98.8, 104.6], [1]],
    ["coLenh", [109.6, 104.6], [3]],
    ["biaLuat", [101, 87.4]],
    ["cong", [38.5, 37], [4]],
    ["biaLuat", [34.4, 40.5]],
    ["biaLuat", [42.6, 38.4]],
    ["suonRong", [33.2, 25.4], [5]],
    ["suonRong", [22.2, 18.6], [5]],
    ["suonRong", [36.4, 14.6], [3, true]],
    ["suonRong", [10.6, 24.4], [4, true]],
    ["biaVay", [15.4, 11.4]],
    ["biaLuat", [11.4, 12.4]],
    ["biaLuat", [19.4, 11]],
    ["danCanh", [92.6, 34.6]],
    ["danCanh", [112.6, 37.6]],
    ["danCanh", [98, 49.8]],
    ["danCanh", [117.6, 53.6]],
    ["senLanh", [99.5, 41], [1]],
    ["senLanh", [103, 43.5], [2]],
    ["senLanh", [106.4, 40.4], [3]],
    ["senLanh", [97.4, 36], [3]],
    ["senLanh", [110.6, 48.6], [1]],
    ["senLanh", [113, 50.4], [2]],
    ["thuyenVo", [28, 95.4]],
    ["thuyenVo", [11.6, 84]],
    ["mocNeo", [18.4, 82], [1]],
    ["mocNeo", [24.5, 90], [2]],
    ["mocNeo", [33.6, 88.6], [1]],
    ["coLenh", [51.6, 76.9], [1]],
    ["coLenh", [58.8, 76.9], [3]],
  ];
/** Bề ngang chân đồ so với tâm hình (ô), đo trên hình; đồ hai chân (sườn rồng, cổng) khai ở `chanDo`. */
const CHAN: Readonly<Record<string, Diem>> = {
  coLenh: [-1.16, -0.16],
  biaLuat: [-1.1, 1.1],
  biaVay: [-1.67, 1.67],
  danCanh: [-1.17, 1.17],
  mocNeo: [-0.85, 0.85],
  thuyenVo: [-3.42, 2.73],
};
/** Các ô chân đồ cảnh đứng lên (chặn đi lại). Sen nổi trên nước nên không có. */
export function chanDo([ten, [x, y], p = []]: (typeof DO)[number]): Diem[] {
  if (ten === "senLanh") return [];
  const r = Number(p[0]) / 2;
  const hai = (a: number, b: number): Diem[] => [[-b, -a], [a, b]]; // prettier-ignore
  const chan = ten === "suonRong" ? hai(r + 0.15, r + 0.85) : ten === "cong" ? hai(r - 0.03, r + 0.98) : [CHAN[ten]!]; // prettier-ignore
  const b = Math.floor(y - 0.3);
  return chan.flatMap(([u, v]) => {
    const dau = Math.floor(x + u);
    return Array.from({ length: Math.floor(x + v) - dau + 1 }, (_, i): Diem => [dau + i, b]);
  });
}
const O_DO = new Set(DO.flatMap(chanDo).map(([x, y]) => y * W + x));

/** Chỗ đứng để chụp ảnh mẫu theo khung nhìn trong game. */
export const KHUNG: readonly (readonly [ten: string, cho: Diem])[] = [
  ["trai", [104.5, 88]],
  ["cong", [104.5, 104]],
  ["cau", [54.5, 72]],
  ["mo", [21.6, 17.4]],
  ["khe", [38.5, 38.5]],
  ["sen", [101, 48.6]],
  ["neo", [21, 87.6]],
];
/** Loài cây theo chỗ, xếp từ hay gặp tới hiếm. */
export function loaiCay(x: number, y: number): readonly string[] {
  if (bau(x, y, [21, 88], 19, 17) < 1) return ["tao_dong_bang", "san_ho_da", "san_ho_non"];
  if (bau(x, y, [104, 43], 18, 16) < 1) return ["lieu_bang", "san_ho_da"];
  if (bau(x, y, [54, 57], 27, 22) < 1) return ["lieu_bang", "tung_nga_gio", "tao_dong_bang"];
  return ["tung_nga_gio", "tung_nga_gio", "tung_nga_gio", "san_ho_da", "san_ho_non"];
}

/** Đường đất: các đoạn gấp khúc rộng ba ô. */
const DUONG: readonly (readonly Diem[])[] = [
  [[104, 108], [104, 100]],
  [[92, 89], [84, 87], [78, 78], [66, 80], [54, 79], [40, 77], [29, 69], [27, 58], [30, 46], [38, 40], [38, 31], [32, 24], [24, 20], [16, 13]],
  [[78, 78], [81, 66], [79, 52], [70, 39], [62, 34], [61, 20]],
  [[99, 76], [97, 66], [92, 56], [90, 46], [91, 38]],
  [[81, 60], [92, 56]],
  [[61, 20], [74, 18], [86, 20], [95, 28]],
  [[40, 77], [32, 84], [22, 86]],
  [[54, 79], [58, 90], [66, 96]],
  [[54, 79], [54, 58]],
]; // prettier-ignore
/** Dãy núi: các đoạn gấp khúc, bề dày nửa (ô). */
const NUI: readonly (readonly [Diem, Diem, number])[] = [
  [[0, 42], [22, 40], 5],
  [[22, 40], [46, 33], 5],
  [[46, 33], [52, 22], 5],
  [[52, 22], [49, 4], 4],
  [[52, 27], [78, 29], 4],
  [[78, 29], [82, 40], 4],
  [[80, 10], [79, 0], 4],
  [[98, 8], [124, 26], 8],
  [[120, 58], [127, 74], 5],
  [[108, 64], [122, 62], 4],
  [[4, 74], [16, 72], 3],
  [[40, 88], [44, 100], 3],
  [[84, 98], [90, 111], 3],
]; // prettier-ignore

/** Khoảng cách từ (x, y) tới đoạn thẳng. */
export function xa(x: number, y: number, [ax, ay]: Diem, [bx, by]: Diem) {
  const [dx, dy] = [bx - ax, by - ay];
  const k = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy)));
  return Math.hypot(x - ax - k * dx, y - ay - k * dy);
}
/** Nhiễu mượt -1..1, chu kỳ `c` ô. */
export function nhieu(x: number, y: number, c: number, k: number) {
  const [a, b] = [Math.floor(x / c), Math.floor(y / c)];
  const m = (t: number) => t * t * (3 - 2 * t);
  const [u, v] = [m(x / c - a), m(y / c - b)];
  const [p, q] = [bam(a, b, k) * (1 - u) + bam(a + 1, b, k) * u, bam(a, b + 1, k) * (1 - u) + bam(a + 1, b + 1, k) * u]; // prettier-ignore
  return (p * (1 - v) + q * v) * 2 - 1;
}
export const trong = ([a, b, w, h]: Hop, x: number, y: number) =>
  x >= a && x < a + w && y >= b && y < b + h;
/** Khoảng cách chuẩn hoá tới tâm bầu dục: < 1 là bên trong. */
export const bau = (x: number, y: number, [cx, cy]: Diem, rx: number, ry: number) =>
  Math.hypot((x - cx) / rx, (y - cy) / ry);

/** Ô của trại (rào tính riêng ở `raoTrai`). */
export const trongTrai = (x: number, y: number) => TRAI.some((v) => trong(v, x, y));
/** Ô rào: mép trong của trại, trừ các lối ra vào. */
export function raoTrai(x: number, y: number) {
  if (!trongTrai(x, y) || CUA.some((c) => trong(c, x, y))) return false;
  for (const a of [-1, 0, 1]) for (const b of [-1, 0, 1]) if (!trongTrai(x + a, y + b)) return true;
  return false;
}

/** Hợp mềm các bầu dục: chỗ hai khối gặp nhau tạo eo và vịnh thay vì một hình tròn. */
export const hop = (x: number, y: number, ds: readonly (readonly [Diem, number, number])[]) =>
  -Math.log(ds.reduce((a, [c, rx, ry]) => a + Math.exp(-7 * bau(x, y, c, rx, ry)), 0)) / 7;
/** Hàn Đàm: thân hồ lệch, vịnh tây bắc dài, vịnh đông, bụng nam quanh cầu. */
const HO: readonly (readonly [Diem, number, number])[] = [
  [[47, 58], 10.5, 9],
  [[61, 53], 10.5, 8.5],
  [[55, 66], 9.5, 8],
  [[38, 51], 7, 4.6],
  [[70, 59], 6, 4.2],
  [[41, 66], 6, 4],
];
/** Mũi đất lấn vào hồ. */
const MUI: readonly (readonly [Diem, number, number])[] = [
  [[49, 43], 4, 5.4],
  [[68, 67], 6.5, 4],
  [[34, 60], 4.6, 2.6],
];
/** Đảo đàn tế: thân chính, mỏm đông bắc, doi tây. */
const DAO: readonly (readonly [Diem, number, number])[] = [
  [[54, 56], 4.6, 4],
  [[58.6, 53], 3.4, 2.4],
  [[49.6, 57.6], 3.4, 1.9],
];
/** Đá ngầm nhô lên giữa hồ. */
const DA_NGAM = new Set(["42,55", "43,55", "43,56", "66,52", "67,52", "61,64", "46,64", "46,65"]);

/** Loại ô của lõi. `mo`: bỏ vành núi ở rìa tây, bắc, đông để bản 192 x 168 (`phac-han-giao-rong.ts`) nối đất ra ngoài. */
export function o(x: number, y: number, mo = false): T {
  const n = nhieu(x, y, 7, 3) + nhieu(x, y, 3, 4) * 0.5;
  if (trongTrai(x, y)) {
    if (trong([102, 86, 5, 15], x, y) || trong([92, 88, 22, 3], x, y)) return T.Stone; // trục cổng và phố ngang
    if (trong([99, 81, 11, 5], x, y) || trong([98, 76, 3, 12], x, y)) return T.Stone; // sân điện, lối bắc
    return T.Grass;
  }
  if (y >= H - 1 || (!mo && (x < 1 || y < 1 || x >= W - 1))) return T.Rock;
  const duong = Math.min(...DUONG.flatMap((d) => d.slice(1).map((b, i) => xa(x, y, d[i]!, b))));
  // cầu xương sống và đàn tế giữa hồ
  const dao = hop(x, y, DAO) + nhieu(x, y, 3, 14) * 0.13;
  if (dao < 0.62 || (Math.abs(x - 54) <= 1 && y > 56 && y < 77)) return T.Stone;
  if (dao < 1) return T.Sand;
  if (duong < 1.5) return T.Dirt;
  if (
    VUNG_QUAI.some(
      ([ten, , , , t]) => t && ten !== "Đàn tế giữa hồ" && bau(x + 0.5, y + 0.5, t, 4.5, 3.5) < 1,
    )
  )
    return T.Grass; // sân đánh trùm
  if (bau(x + 0.5, y + 0.5, CONG, 5.5, 5.5) < 1) return T.Grass; // khoảng trống quanh cổng
  if (TRAI.some(([a, b, w, h]) => trong([a - 2, b - 2, w + 4, h + 4], x, y))) return T.Grass; // chừa quanh rào
  const gon = nhieu(x, y, 6, 12) * 0.13 + nhieu(x, y, 3, 13) * 0.08;
  const ho = Math.max(hop(x, y, HO), 2 - hop(x, y, MUI)) + gon;
  if (ho < 1) return DA_NGAM.has(`${x},${y}`) ? T.Rock : T.Water;
  if (ho < 1.12 + nhieu(x, y, 5, 15) * 0.09) return T.Sand; // bãi cát chỗ rộng chỗ hẹp
  // đầm sen: ba vũng nối nhau
  const sen = Math.min(bau(x, y, [103, 42], 9, 6), bau(x, y, [111, 49], 6, 4), bau(x, y, [97, 35], 4, 3)) + n * 0.12; // prettier-ignore
  if (sen < 1) return T.Water;
  if (sen < 1.2) return T.Sand;
  // bãi neo đắm: lạch nước nông trên nền cát
  const neo = bau(x, y, [21, 90], 15, 13) + n * 0.12;
  if (neo < 1 && Math.abs(nhieu(x + y, y, 8, 9)) < 0.13 && duong > 3) return T.Water;
  if (neo < 1) return n > 0.45 && duong > 3 ? T.Rock : n > 0 ? T.Sand : T.Grass;
  const nui = Math.min(...NUI.map(([a, b, d]) => xa(x, y, a, b) / d)) + n * 0.16;
  if (nui < 1 && duong > 2.4) return T.Rock;
  const ria = (mo ? H - 1 - y : Math.min(x, y, W - 1 - x, H - 1 - y)) + n * 2;
  if (ria < 3 && duong > 3) return T.Rock;
  if (duong < 2.6) return T.Grass;
  // mộ rồng: thung lũng trơ, chỉ đá lẻ
  if (y < 34 && x < 50) return bam(x, y, 31) < 0.03 ? T.Rock : n > 0.5 ? T.TallGrass : T.Grass;
  const rung = bau(x, y, [66, 97], 22, 13) < 1 ? 0.3 : 0.09;
  if (bam(x, y, 32) < rung * (1 + n)) return T.Tree;
  if (bam(x, y, 33) < 0.025) return T.Rock;
  return n > 0.42 ? T.TallGrass : T.Grass;
}

/** Lưới ô của bản phác. */
export function luoi(): Uint8Array {
  const g = new Uint8Array(W * H);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) g[y * W + x] = o(x, y);
  // dọn ô dưới chân đồ: không để cây, đá, nước chồng lên hình
  for (const i of O_DO) if (BLOCKING.has(g[i]!)) g[i] = T.Grass;
  return g;
}

/** Ô chặn: địa hình, rào, nhà, chân đồ cảnh. */
export function chanO(g: Uint8Array, x: number, y: number) {
  return (
    x < 0 || y < 0 || x >= W || y >= H ||
    BLOCKING.has(g[y * W + x]!) || O_DO.has(y * W + x) || raoTrai(x, y) || NHA.some(([, h]) => trong(h, x, y))
  ); // prettier-ignore
}

/** Loang bốn hướng từ ô `dau` trên lưới w x h: số bước tới từng ô, -1 là không tới được. */
export function loangO(w: number, h: number, dau: Diem, chan: (x: number, y: number) => boolean) {
  const d = new Int32Array(w * h).fill(-1);
  const hang = [Math.floor(dau[1]) * w + Math.floor(dau[0])];
  d[hang[0]!] = 0;
  for (let i = 0; i < hang.length; i++) {
    const c = hang[i]!;
    const [x, y] = [c % w, Math.floor(c / w)];
    for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]] as const) {
      const k = (y + b) * w + x + a;
      if (chan(x + a, y + b) || d[k] !== -1) continue;
      d[k] = d[c]! + 1;
      hang.push(k);
    }
  } // prettier-ignore
  return d;
}
/** Số bước đi bộ từ cổng tới từng ô của lõi. */
export const buocTuCong = (g: Uint8Array) => loangO(W, H, CONG, (x, y) => chanO(g, x, y));
