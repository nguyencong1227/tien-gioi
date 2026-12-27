/**
 * Bố cục kỳ cảnh Thiên Môn Hạ (#2964): đảo bay trên hồ tây bắc (cột 25-46, hàng 9-29), chỗ trước nay không ai đi vào được.
 * Ba đảo A, B, C ĐI LÊN ĐƯỢC (mục 105, `docs/THIET_KE_DAO_BAY.md`): bờ đông -> cầu xích -> B -> cầu mây -> A -> cầu mây -> C. `oDung(DAO, CAU)` là danh sách ô đi được. Đảo nhỏ chỉ để trang trí.
 */
import type { Cau, Dao, Vat } from "./bo-cuc";

export const DAO: readonly Dao[] = [
  {
    ten: "A",
    x: 31,
    y: 13,
    luoi: [
      "  xxxxx  ",
      " XXXXXXX ",
      "XXXXXXXXX",
      "xXXXXXXXx",
      "xooooooox",
      "xooooooox",
      ".ooooooo.",
      " oo.oo.==",
    ],
    len: [
      { x: 7, y: 7, dx: 0, dy: 1, cach: "cau_may" },
      { x: 8, y: 7, dx: 0, dy: 1, cach: "cau_may" },
      { x: 1, y: 7, dx: 0, dy: 1, cach: "cau_may" },
      { x: 2, y: 7, dx: 0, dy: 1, cach: "cau_may" },
    ],
    vach: 78,
    bong: 150,
    nhun: [0, 1, 0],
    hat: 41,
    mat: 10,
  },
  {
    ten: "C",
    x: 27,
    y: 20,
    luoi: [" .x. ", ".ooo.", "xooo.", " .ox "],
    len: [
      { x: 4, y: 1, dx: 1, dy: 0, cach: "cau_may" },
      { x: 4, y: 2, dx: 1, dy: 0, cach: "cau_may" },
    ],
    vach: 62,
    bong: 116,
    nhun: [0, 1, 0],
    hat: 73,
    mat: 20,
  },
  {
    ten: "B",
    x: 38,
    y: 23,
    luoi: ["==..x", "=====", "x====", " .x. "],
    len: [
      { x: 4, y: 1, dx: 1, dy: 0, cach: "cau" },
      { x: 4, y: 2, dx: 1, dy: 0, cach: "cau" },
      { x: 0, y: 0, dx: 0, dy: -1, cach: "cau_may" },
      { x: 1, y: 0, dx: 0, dy: -1, cach: "cau_may" },
    ],
    vach: 62,
    bong: 116,
    nhun: [0, 1, 0],
    hat: 57,
    mat: 30,
  },
  {
    ten: "d1",
    x: 27,
    y: 12,
    luoi: [".."],
    len: [],
    vach: 44,
    bong: 104,
    nhun: [6, 8, 0.2],
    hat: 5,
  },
  {
    ten: "d2",
    x: 42.6,
    y: 13.4,
    luoi: ["..", ".."],
    len: [],
    vach: 58,
    bong: 118,
    nhun: [5, 9, 0.6],
    hat: 8,
  },
  {
    ten: "d3",
    x: 43,
    y: 27.3,
    luoi: [".."],
    len: [],
    vach: 34,
    bong: 86,
    nhun: [5, 6, 0.9],
    hat: 13,
  },
];

/** Cây, đèn, trụ lấy đúng hình cảnh quan đã duyệt của vùng (tên khung ở `scenery.json`). */
export const CANH = {
  tung: "thien_mon_ha_cay_tung_quan_xich_0",
  tung2: "thien_mon_ha_cay_tung_quan_xich_1",
  pha_le: "thien_mon_ha_cay_cay_pha_le_bang_0",
  pha_le_2: "thien_mon_ha_cay_cay_pha_le_bang_4",
  den: "thien_mon_ha_canh_den_long_bang_ngoc_0",
  bia: "thien_mon_ha_canh_bia_lao_do_0",
  tru: "thien_mon_ha_canh_tru_xich_phong_an_0",
} as const;

/** Cầu đi được. */
export const CAU: readonly Cau[] = [
  { v: "cau", x: 43, y: 24, w: 2, h: 2 },
  { v: "cau_may", x: 38, y: 21, w: 2, h: 2 },
  { v: "cau_may", x: 32, y: 21, w: 2, h: 2 },
];

export const VAT_DAT: readonly Vat[] = [
  // cổng trời giữa đảo A, vầng sáng sau cổng
  { v: "vang", x: 35.5, y: 13.2, mat: 14 },
  { v: "cong", x: 35.5, y: 16.95, cap: 2 },
  { v: "tung", x: 31.6, y: 17.9 },
  { v: "tung2", x: 39.4, y: 17.9 },
  { v: "den", x: 31.6, y: 18.9 },
  { v: "den", x: 39.4, y: 18.9 },
  { v: "pha_le", x: 43.1, y: 14.9, dao: "d2" },
  { v: "pha_le_2", x: 27.6, y: 12.8, dao: "d1" },
  // thác từ mép trước đảo A, từ đảo C và đảo nhỏ
  { v: "thac_lon", x: 35.4, y: 21.05, cap: 8, mat: 12 },
  { v: "thac_vua", x: 37.2, y: 21.05, cap: 8, mat: 12 },
  { v: "thac_nho", x: 28, y: 13.05, dao: "d1", cap: 8, z: 20 },
  { v: "thac_nho", x: 29.2, y: 24.05, cap: 8, mat: 22 },
  // cầu: tâm của dải ô
  { v: "cau", x: 44, y: 25, mat: 40 },
  { v: "cau_lan", x: 44, y: 26 },
  { v: "cau_may", x: 39, y: 22, mat: 42 },
  { v: "cau_may", x: 33, y: 22, mat: 42, lat: true },
  { v: "bong_cau", x: 33, y: 25, dat: true },
  { v: "bong_cau", x: 39, y: 25, dat: true },
  { v: "bong_cau", x: 44, y: 27.4, dat: true },
  // đảo B, đảo C
  { v: "tru", x: 42.5, y: 23.9 },
  { v: "pha_le", x: 38.5, y: 25.9 },
  { v: "tung", x: 40.5, y: 26.9 },
  { v: "bia", x: 29.5, y: 20.95 },
  { v: "pha_le_2", x: 27.5, y: 22.9 },
  { v: "den", x: 30.5, y: 23.9 },
  // xích lớn neo C với A
  { v: "xich", x: 31.1, y: 15.6, lat: true, mat: 24 },
  // biển mây dưới chân đảo
  { v: "may_lon", x: 35.4, y: 24, mo: 0.9, troi: [14, 26, 0], mat: 26 },
  { v: "may_nho", x: 28, y: 17.2, mo: 0.8, troi: [10, 21, 0.2], mat: 5 },
  { v: "may_nho", x: 29.2, y: 27.6, mo: 0.85, troi: [8, 18, 0.8], mat: 26 },
  { v: "may_lon", x: 43.4, y: 18.6, mo: 0.8, troi: [12, 30, 0.6], mat: 5 },
  { v: "may_nho", x: 40.6, y: 29, mo: 0.8, troi: [9, 23, 0.1], mat: 34 },
];
