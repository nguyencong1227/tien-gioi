/**
 * Bố cục kỳ cảnh Thiên Môn Hạ (#2964): đảo bay trên hồ tây bắc (cột 25-46, hàng 9-29), chỗ không ai đi vào được nên không che người, quái hay cảnh báo đòn.
 * Toạ độ tính bằng Ô của bản đồ. Ba đảo A, B, C có `luoi` là ô ĐỨNG ĐƯỢC cho giai đoạn đi lên (mục 105); `len` là chỗ lên xuống. Đảo nhỏ chỉ để trang trí.
 */
import type { Dao, Vat } from "./bo-cuc";

export const DAO: readonly Dao[] = [
  {
    ten: "A",
    x: 31,
    y: 13,
    luoi: ["  .....  ", " ooooooo ", "ooooooooo", ".ooooooo.", ".ooooooo.", "  ..o..= "],
    len: [
      { x: 7, y: 5, dx: 0, dy: 1, cach: "bac_may" },
      { x: 0, y: 2, dx: -1, dy: 0, cach: "xich" },
    ],
    vach: 104,
    bong: 176,
    nhun: [2, 7, 0],
    hat: 41,
  },
  {
    ten: "B",
    x: 38,
    y: 22,
    luoi: [".=.. ", ".====", ".==..", " ... "],
    len: [
      { x: 4, y: 1, dx: 1, dy: 0, cach: "cau" },
      { x: 1, y: 0, dx: 0, dy: -1, cach: "bac_may" },
    ],
    vach: 72,
    bong: 124,
    nhun: [2, 6, 0.4],
    hat: 57,
  },
  {
    ten: "C",
    x: 27,
    y: 20,
    luoi: [" ... ", ".ooo.", ".ooo.", " ... "],
    len: [{ x: 2, y: 1, dx: 0, dy: 0, cach: "tran" }],
    vach: 70,
    bong: 122,
    nhun: [2, 6.5, 0.7],
    hat: 73,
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
  tru: "thien_mon_ha_canh_tru_xich_phong_an_0",
} as const;

export const VAT_DAT: readonly Vat[] = [
  // cổng trời giữa đảo A, vầng sáng sau cổng
  { v: "vang", x: 35.5, y: 12.8, dao: "A", z: 60 },
  { v: "cong", x: 35.5, y: 16.6, dao: "A", cap: 2 },
  { v: "den", x: 33.2, y: 18.1, dao: "A" },
  { v: "den", x: 37.8, y: 18.1, dao: "A" },
  { v: "tung", x: 31.7, y: 17.9, dao: "A" },
  { v: "tung2", x: 39.3, y: 17.6, dao: "A" },
  { v: "pha_le", x: 43.1, y: 14.9, dao: "d2" },
  { v: "pha_le_2", x: 27.6, y: 12.8, dao: "d1" },
  // thác từ mép trước đảo A và từ đảo nhỏ
  { v: "thac_lon", x: 33.1, y: 19.05, dao: "A", cap: 8, z: 40 },
  { v: "thac_nho", x: 36.6, y: 19.05, dao: "A", cap: 8, z: 40 },
  { v: "thac_nho", x: 28, y: 13.05, dao: "d1", cap: 8, z: 20 },
  { v: "thac_nho", x: 29.2, y: 24.05, dao: "C", cap: 8, z: 20 },
  // bậc mây nối B lên A
  { v: "bac_may", x: 39.4, y: 21.6, cap: 0, troi: [1, 5, 0] },
  { v: "bac_may", x: 39.1, y: 20.9, cap: 0, troi: [1, 5, 0.3] },
  { v: "bac_may", x: 38.8, y: 20.2, cap: 0, troi: [1, 5, 0.6] },
  { v: "bac_may", x: 38.5, y: 19.5, cap: 0, troi: [1, 5, 0.9] },
  // cầu xích từ B sang bờ đông
  { v: "cau", x: 42.75, y: 23.5, dao: "B", z: -40 },
  { v: "tru", x: 42.6, y: 23.0, dao: "B" },
  { v: "pha_le", x: 38.6, y: 24.6, dao: "B" },
  { v: "tung", x: 40.6, y: 25.3, dao: "B" },
  // xích lớn neo C với A
  { v: "xich", x: 31.3, y: 16, lat: true, z: 60 },
  { v: "tran", x: 29.5, y: 22, dao: "C", cap: 4, z: -40 },
  { v: "den", x: 27.7, y: 21.6, dao: "C" },
  { v: "tung2", x: 31.3, y: 21.4, dao: "C" },
  // biển mây dưới chân đảo
  { v: "may_lon", x: 33.6, y: 24.4, mo: 0.9, troi: [14, 26, 0], z: 60 },
  { v: "may_nho", x: 36.8, y: 23.4, mo: 0.85, troi: [10, 19, 0.5], z: 60 },
  { v: "may_nho", x: 28, y: 17.2, mo: 0.8, troi: [10, 21, 0.2], z: 20 },
  { v: "may_nho", x: 29.2, y: 27.9, mo: 0.85, troi: [8, 18, 0.8], z: 20 },
  { v: "may_lon", x: 43.4, y: 18.6, mo: 0.8, troi: [12, 30, 0.6], z: 0 },
  { v: "may_nho", x: 41.2, y: 28, mo: 0.8, troi: [9, 23, 0.1], z: 20 },
];
