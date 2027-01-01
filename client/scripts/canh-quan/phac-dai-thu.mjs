// Ảnh đặt thử giới Đại Thụ cho trang duyệt (KC-60, #3669): `node client/scripts/canh-quan/phac-dai-thu.mjs <tệp png ra>`. Nền lấy của bản phác KC-47 đã duyệt, dưới là tờ hình.
/* global process */
import fs from "node:fs";
import { Surface } from "../avatar/surface.mjs";
import { BAN, dung } from "./phac-linh-gioi.mjs";
import { toHinh } from "./phac-me-hat-hoang.mjs";
import { HINH } from "./vung/dai-thu.mjs";

// [slug, màu, dáng, cột giữa, hàng chân]
const DAT = [
  ["cay_nha", 0, 0, 452, 198], ["nha_nu", 0, 0, 92, 148], ["nha_nu", 1, 1, 238, 172], ["nha_nu", 0, 1, 74, 308], ["nam_o", 0, 0, 162, 146], ["nam_o", 0, 1, 340, 204], ["nam_o", 0, 1, 482, 314],
  ["den_qua", 0, 0, 34, 140], ["den_qua", 0, 1, 206, 200], ["den_qua", 0, 0, 284, 216], ["den_qua", 0, 1, 374, 308], ["den_qua", 0, 0, 530, 130], ["den_qua", 0, 0, 128, 306],
  ["re_vong", 0, 0, 352, 138], ["duong_xi", 0, 0, 120, 176], ["duong_xi", 0, 1, 392, 214], ["duong_xi", 0, 0, 186, 316], ["duong_xi", 0, 1, 20, 158],
  ["nam_cum", 0, 0, 58, 156], ["nam_cum", 1, 1, 266, 196], ["nam_cum", 0, 1, 512, 190], ["nam_cum", 1, 0, 338, 304], ["tua_leo", 0, 0, 286, 140], ["tua_leo", 0, 1, 530, 200], ["tua_leo", 0, 1, 448, 312],
  ["giot_suong", 0, 0, 148, 196], ["giot_suong", 0, 1, 420, 300], ["ho_phach", 0, 0, 312, 220], ["ho_phach", 0, 1, 504, 212], ["manh_vo", 0, 0, 90, 192], ["manh_vo", 0, 1, 222, 214], ["vo_qua", 0, 0, 176, 178], ["vo_qua", 0, 1, 52, 316], ["la_cau", 0, 0, 262, 268], ["la_cau", 0, 1, 250, 322],
  ["co_reu", 0, 0, 70, 170], ["co_reu", 0, 1, 200, 160], ["co_reu", 0, 0, 370, 216], ["co_reu", 0, 1, 150, 300], ["co_reu", 0, 0, 404, 312], ["hoa_giot", 0, 0, 132, 160], ["hoa_giot", 1, 1, 300, 190], ["hoa_giot", 0, 1, 356, 222], ["hoa_giot", 1, 0, 106, 312], ["hoa_giot", 1, 0, 440, 290], ["hoa_giot", 0, 0, 30, 176],
]; // prettier-ignore

export function canhDaiThu() {
  return dung({
    ...BAN.moc(),
    vat: DAT.map(([t, m, d, x, y]) => [HINH[t].ve(m, d).s, x, y]),
    nguoi: [[176, 200, "nam", "up"], [320, 176, "nu", "down"], [400, 298, "nam", "down"]], // prettier-ignore
  });
}
/** Cảnh đặt thử, dưới là tờ đủ loài, màu, dáng. */
export function anhThe() {
  const to = {};
  for (const [t, h] of Object.entries(HINH))
    for (let m = 0; m < h.mau; m++) to[`${t}-${m}`] = { dang: h.dang, ve: (_m, d) => h.ve(m, d) };
  const [a, b] = [canhDaiThu(), toHinh(to, 560, 0x74b060)];
  const ra = new Surface(a.w, a.h + b.h + 8);
  ra.fill(0x1c1a24);
  return ra.blit(a, 0, 0).blit(b, 0, a.h + 8);
}
if (process.argv[1]?.endsWith("phac-dai-thu.mjs")) {
  if (!process.argv[2]) throw new Error("thiếu tệp ra");
  fs.writeFileSync(process.argv[2], anhThe().toPNG());
}
