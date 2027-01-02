// UI-12: bốn biểu tượng số liệu của chiêu (24x24) và UI-13: dấu nhỏ 12x12 đặt ở góc ô / cạnh chỉ số (#3889 lô 2, QUYET_DINH_M3 mục 150.4, 151). CHỜ DUYỆT.
// Cùng dải màu, viền mực và hướng sáng với UI-11. Trong game luôn kèm chữ hoặc số.
import { Surface } from "../avatar/surface.mjs";
import { cau, diem, luoi, ong, to, vien } from "../vat-pham-tu-lam/khoi.mjs";
import { LAM, MUC, NAU, NGA, NGOC, SAT, SON, VANG, o } from "./menu.mjs";

const { abs, hypot, PI, sin } = Math;

/** Sức: kiếm chếch, mũi lên phải, cán son, chắn vàng. */
function suc(s) {
  to(s, (x, y) => {
    const doc = (x - y + 21) / 2; // dọc thân: 0 ở chuôi, 21 ở mũi
    const ngang = (x + y - 23) / 2;
    const r = doc > 15 ? (20.6 - doc) * 0.4 : 2.1;
    return doc >= 7 && doc <= 20.5 && abs(ngang) <= r ? [SAT, ngang < 0 ? 0.85 : -0.1] : null;
  });
  ong(s, [[3.4, 19.6, 1.5], [7, 16, 1.3]], SON); // prettier-ignore
  ong(s, [[4, 12.4, 1.3], [7.6, 15.4, 1.6], [10.6, 19, 1.3]], VANG); // prettier-ignore
  cau(s, 3, 20, 1.7, 1.7, VANG);
}
/** Tầm: cung giương, mũi tên ngang chỉ ra xa. */
function tam(s) {
  const canh = [];
  for (let i = 0; i <= 12; i++) {
    const t = i / 12;
    canh.push([6 + 9 * sin(PI * t) ** 0.8, 2.6 + 18.2 * t, 1 + 0.7 * sin(PI * t)]);
  }
  ong(s, canh, NAU);
  for (const [x, y] of [[6, 2.6], [6, 20.8]]) cau(s, x, y, 1.5, 1.5, VANG); // prettier-ignore
  ong(s, [[5.4, 4, 0.5], [2.6, 11.7, 0.5], [5.4, 19.4, 0.5]], NGA); // prettier-ignore
  o(s, 3, 11, 18, 12, VANG, (k) => 0.7 - k * 0.4);
  to(s, (x, y) => (x >= 17 && x <= 21 && abs(y - 11.5) <= (21.6 - x) * 0.95 ? [SAT, 0.7] : null));
  diem(s, SON[3], [[3, 10], [4, 10], [3, 13], [4, 13]]); // prettier-ignore
}
/** Hồi chiêu: đồng hồ cát, cát ngọc đang chảy. */
function hoiChieu(s) {
  const be = (y) => 1 + (abs(y - 11.5) / 7.5) ** 0.8 * 5;
  to(s, (x, y) => {
    const k = abs(x - 11.5);
    if (y < 4 || y > 19 || k > be(y)) return null;
    const cat = (y >= 8 && y <= 11) || y >= 16 - (2.5 - k) * 0.8 || (k < 1 && y > 11);
    return cat ? [NGOC, 0.7 - (x - 7) / 10] : [NGA, k > be(y) - 1.2 ? 0.5 : 0.95];
  });
  for (const y of [2, 20]) o(s, 4, y, 19, y + 1, VANG);
  for (const x of [4, 18]) o(s, x, 4, x + 1, 19, NAU, (k) => 0.5 - k);
}
/** Linh lực: giọt linh khí lam, vành sáng lượn quanh. */
function linhLuc(s) {
  to(s, (x, y) => {
    const k = abs(x - 11.5);
    const r = y < 13 ? ((y - 1) / 12) ** 1.5 * 6.9 : 0;
    const than = y < 13 ? y >= 2 && k <= r + 0.3 : hypot(k / 7.2, (y - 13) / 8) <= 1;
    return than ? [LAM, 0.75 - (x - 6) / 11 - (y - 12) / 24] : null;
  });
  to(s, (x, y) => {
    const d = hypot(x - 11.5, y - 14);
    return d > 3.6 && d < 5 && x < 11 && y > 11 ? [LAM, 1] : null;
  });
  diem(s, 0xffffff, [[9, 10], [9, 11], [10, 9], [8, 12]]); // prettier-ignore
}

/** Thứ tự = số khung trong dải UI-12. */
export const BIEU_TUONG_SO_LIEU = [
  { id: "suc", nhan: "Sức", ve: suc },
  { id: "tam", nhan: "Tầm", ve: tam },
  { id: "hoi_chieu", nhan: "Hồi chiêu", ve: hoiChieu },
  { id: "linh_luc", nhan: "Linh lực", ve: linhLuc },
];
export function veSoLieu(id) {
  const s = new Surface(24, 24);
  BIEU_TUONG_SO_LIEU.find((b) => b.id === id).ve(s);
  vien(s, MUC);
  return s;
}

const BANG = { k: MUC, w: 0xffffff, G: NGOC[4], g: NGOC[2], d: NGOC[1], R: SON[4], r: SON[2], e: SON[1], V: VANG[4], v: VANG[2], n: VANG[1], S: SAT[3], s: SAT[2], t: SAT[1] }; // prettier-ignore
/** Thứ tự = số khung trong dải UI-13. Tốt hơn chỉ lên, kém hơn chỉ xuống: phân biệt được khi không thấy màu. */
export const DAU_NHO = [
  { id: "tot_hon", nhan: "Tốt hơn", hinh: [
    ".....kk.....",
    "....kGGk....",
    "...kGggdk...",
    "..kGggggdk..",
    ".kGggggggdk.",
    "kGggggggggdk",
    "kkkkGggdkkkk",
    "...kGggdk...",
    "...kGggdk...",
    "...kGggdk...",
    "...kddddk...",
    "...kkkkkk...",
  ] },
  { id: "kem_hon", nhan: "Kém hơn", hinh: [
    "...kkkkkk...",
    "...kRRRRk...",
    "...kRrrek...",
    "...kRrrek...",
    "...kRrrek...",
    "kkkkRrrekkkk",
    "kRRrrrrrrrek",
    ".kRrrrrrrek.",
    "..kRrrrrek..",
    "...kRrrek...",
    "....kRek....",
    ".....kk.....",
  ] },
  { id: "khoa", nhan: "Đã khoá", hinh: [
    "...kkkkkk...",
    "..kSSSSstk..",
    "..kSkkkktk..",
    "..kSk..ktk..",
    "..kSk..ktk..",
    ".kkkkkkkkkk.",
    ".kVVVVVVVnk.",
    ".kVvvkkvvnk.",
    ".kVvvkkvvnk.",
    ".kVvvkkvvnk.",
    ".kvnnnnnnnk.",
    ".kkkkkkkkkk.",
  ] },
  { id: "moi", nhan: "Có việc mới", hinh: [
      "...kkkkkk...",
      "..kVVvvvnk..",
      ".kVvvkkvvnk.",
      "kVvvvkkvvvnk",
      "kVvvvkkvvvnk",
      "kvvvvkkvvvnk",
      "kvvvvkkvvvnk",
      "kvvvvvvvvvnk",
      "kvvvvkkvvvnk",
      ".knvvkkvnnk.",
      "..knnnnnnk..",
      "...kkkkkk...",
    ] },
]; // prettier-ignore
export function veDau(id) {
  const s = new Surface(12, 12);
  luoi(s, 0, 0, DAU_NHO.find((d) => d.id === id).hinh, BANG);
  return s;
}
