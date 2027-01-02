// UI-14: cờ hiệu tông môn 24x32 cho bảng Tông môn kiểu mới (#3889 lô 2, docs/THIET_KE_MENU_TRUC_QUAN.md). CHỜ DUYỆT.
// Dải gồm nền cờ (sáu màu x ba đuôi) rồi tới hình thêu; game đặt một hình lên một nền, chọn theo biệt hiệu tông môn.
import { Surface } from "../avatar/surface.mjs";
import { LAM, MUC, NAU, NGOC, SON, VANG } from "./menu.mjs";

const { abs, floor } = Math;
export const CO_RONG = 24;
export const CO_CAO = 32;
const THEU = 0xfff4d0;

/** [tối, vừa, sáng] của vải. */
const VAI = [
  { id: "son", nhan: "son", mau: [SON[0], SON[1], SON[2]] },
  { id: "lam", nhan: "lam", mau: [LAM[0], LAM[1], LAM[2]] },
  { id: "ngoc", nhan: "ngọc", mau: [NGOC[0], NGOC[1], 0x2c9478] },
  { id: "tia", nhan: "tía", mau: [0x481c50, 0x7c3088, 0xa854b4] },
  { id: "dong", nhan: "đồng", mau: [0x54400c, 0x866816, 0x9c7c20] },
  { id: "huyen", nhan: "huyền", mau: [0x1c1c28, 0x383848, 0x606078] },
];
/** Hàng cuối của vải ở cột cách giữa `k`: đuôi nhọn, đuôi én, đuôi hai chóp. */
const DUOI = [
  { id: "nhon", nhan: "nhọn", day: (k) => 30 - floor(k * 0.75) },
  { id: "en", nhan: "én", day: (k) => 23 + floor(k * 0.9) },
  { id: "chop", nhan: "hai chóp", day: (k, x) => 24 + floor((4 - abs(((x - 3) % 9) - 4)) * 1.5) },
];
/** Hình thêu 12x12, đặt giữa thân cờ. */
const HINH = [
  { id: "kiem", nhan: "song kiếm", hinh: [
"w..........w",
"ww........ww",
".ww......ww.",
"..ww....ww..",
"...ww..ww...",
"....wwww....",
".....ww.....",
".w..wwww..w.",
"..www..www..",
"..ww....ww..",
".w.ww..ww.w.",
"w...w..w...w",
] },
  { id: "nui", nhan: "núi", hinh: [
    "......w.....",
    ".....ww.....",
    ".....www....",
    "....wwww....",
    "....wwwww...",
    ".w..wwwww...",
    "www.wwwwwww.",
    "wwwwwwwwwwww",
    "wwwwwwwwwwww",
    "............",
    "....wwwww...",
    "www.....wwww",
  ] },
  { id: "set", nhan: "sét", hinh: [
"......wwwww.",
".....wwwww..",
"....wwwww...",
"...wwwww....",
"..wwwww.....",
".wwwwwwwww..",
".....wwww...",
"....wwww....",
"....www.....",
"...www......",
"...ww.......",
"..w.........",
] },
  { id: "sen", nhan: "sen", hinh: [
    "............",
    "............",
    ".....ww.....",
    "....wwww....",
    ".ww.wwww.ww.",
    ".www.ww.www.",
    "w.ww.ww.ww.w",
    "ww.w.ww.w.ww",
    "www.w..w.www",
    ".wwwwwwwwww.",
    "...wwwwww...",
    "............",
  ] },
  { id: "lua", nhan: "lửa", hinh: [
    ".....w......",
    ".....ww.....",
    "....wwww....",
    ".w..wwww....",
    ".ww.wwwww.w.",
    ".wwwwwwwwww.",
    "wwwwww.wwwww",
    "wwwww..wwwww",
    "wwww....wwww",
    "wwww....wwww",
    ".wwww..wwww.",
    "..wwwwwwww..",
  ] },
  { id: "song", nhan: "sóng nước", hinh: [
"............",
".ww....ww...",
"wwww..wwww..",
"w..wwww..www",
"....ww....ww",
".ww....ww...",
"wwww..wwww..",
"w..wwww..www",
"....ww....ww",
".ww....ww...",
"wwww..wwww..",
"w..wwww..www",
] },
]; // prettier-ignore

function veNen(mau, day) {
  const s = new Surface(CO_RONG, CO_CAO);
  const [T, M, S] = mau;
  const het = (x) => (x < 3 || x > 20 ? -1 : day(abs(x - 11.5), x));
  for (let x = 3; x <= 20; x++)
    for (let y = 3; y <= het(x); y++) {
      const mep = (r) => x < 3 + r || x > 20 - r || [-1, 0, 1].some((a) => y > het(x + a) - r);
      const vang = x < 12 ? VANG[3] : VANG[2];
      s.set(x, y, mep(1) ? MUC : mep(2) ? vang : x < 8 ? S : x > 16 ? T : M);
    }
  // bóng cán đổ lên vải
  for (let x = 5; x <= 18; x++) s.set(x, 3, T);
  for (let x = 1; x <= 22; x++)
    for (const [y, c] of [
      [0, MUC],
      [1, NAU[3]],
      [2, NAU[1]],
      [3, x < 3 || x > 20 ? MUC : null],
    ])
      if (c !== null) s.set(x, y, c);
  for (const x of [1, 2, 21, 22]) {
    s.set(x, 1, VANG[3]);
    s.set(x, 2, VANG[1]);
  }
  for (const y of [1, 2]) for (const x of [0, 23]) s.set(x, y, MUC);
  return s;
}
function veHinh(hinh) {
  const s = new Surface(CO_RONG, CO_CAO);
  const co = (x, y) => hinh[y - 7]?.[x - 6] === "w";
  for (let y = 6; y < 21; y++)
    for (let x = 5; x < 20; x++)
      if (co(x, y)) s.set(x, y, THEU);
      else if (co(x - 1, y) || co(x, y - 1) || co(x - 1, y - 1)) s.set(x, y, MUC);
  return s;
}

/** Thứ tự = số khung trong dải UI-14: nền (màu trước, đuôi sau) rồi hình. */
export const CO_NEN = VAI.flatMap((v) =>
  DUOI.map((d) => ({ id: `${v.id}_${d.id}`, ve: () => veNen(v.mau, d.day) })),
);
export const CO_HINH = HINH.map((h) => ({ id: h.id, nhan: h.nhan, ve: () => veHinh(h.hinh) }));
export const CO_CHU_THICH = `18 nền (${VAI.map((v) => v.nhan).join(", ")}; đuôi ${DUOI.map((d) => d.nhan).join(", ")}) rồi 6 hình thêu: ${HINH.map((h) => h.nhan).join(", ")}. Game ghép một hình lên một nền`;
/** Cờ ghép sẵn để xem. */
export function ghepCo(nen, hinh) {
  const s = CO_NEN[nen].ve();
  const h = CO_HINH[hinh].ve();
  for (let i = 0; i < h.data.length; i += 4)
    if (h.data[i + 3]) s.data.set(h.data.subarray(i, i + 4), i);
  return s;
}
