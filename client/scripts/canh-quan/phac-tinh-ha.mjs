// Ảnh đặt thử Hư Không Tinh Hà cho trang duyệt (KC-57, #3669): `node client/scripts/canh-quan/phac-tinh-ha.mjs <tệp png ra>`. Nền lấy của bản phác KC-46 đã duyệt, dưới là tờ hình.
/* global process */
import fs from "node:fs";
import { Surface } from "../avatar/surface.mjs";
import { BAN, dung } from "./phac-linh-gioi.mjs";
import { toHinh } from "./phac-me-hat-hoang.mjs";
import { HINH } from "./vung/tinh-ha.mjs";

// [slug, màu, dáng, cột giữa, hàng chân]
const DAT = [
  ["tinh_dien", 0, 0, 284, 133], ["thien_nghi", 0, 0, 84, 258], ["cong_sao", 1, 0, 484, 258], ["bia_sao", 0, 0, 176, 146], ["bia_sao", 0, 0, 392, 146], ["bia_sao", 1, 0, 60, 112],
  ["cay_sao", 0, 0, 208, 110], ["cay_sao", 1, 1, 362, 112], ["cay_sao", 1, 0, 110, 96], ["cay_sao", 0, 1, 540, 92], ["cay_sao", 0, 0, 300, 304],
  ["den_sao", 0, 0, 246, 156], ["den_sao", 0, 1, 322, 156], ["den_sao", 1, 0, 444, 262], ["den_sao", 1, 1, 528, 270], ["neo_xich", 0, 0, 30, 90], ["neo_xich", 0, 1, 500, 90], ["neo_xich", 1, 0, 258, 300],
  ["khoi_vo", 0, 0, 214, 192], ["khoi_vo", 0, 1, 366, 196], ["khoi_vo", 1, 0, 128, 280], ["ho_sao", 0, 0, 284, 204], ["ho_sao", 1, 1, 482, 290],
  ["tinh_thach", 1, 0, 92, 110], ["tinh_thach", 0, 1, 512, 98], ["tinh_thach", 0, 0, 148, 176], ["tinh_thach", 1, 1, 420, 178], ["tinh_thach", 0, 1, 50, 284],
  ["vet_nut", 0, 0, 240, 178], ["vet_nut", 1, 1, 334, 182], ["vet_nut", 1, 0, 102, 268],
  ["da_troi", 0, 0, 232, 44], ["da_troi", 1, 1, 346, 40], ["da_troi", 0, 1, 190, 300], ["da_troi", 1, 0, 388, 316], ["da_troi", 0, 0, 446, 44],
  ["co_sao", 0, 0, 196, 160], ["co_sao", 0, 1, 380, 166], ["co_sao", 1, 0, 76, 92], ["co_sao", 1, 1, 454, 284], ["co_sao", 0, 0, 318, 292], ["co_sao", 1, 1, 30, 268], ["hoa_tinh_van", 0, 0, 228, 200], ["hoa_tinh_van", 1, 1, 348, 166], ["hoa_tinh_van", 1, 0, 120, 110], ["hoa_tinh_van", 0, 1, 270, 290], ["hoa_tinh_van", 1, 0, 514, 282], ["hoa_tinh_van", 0, 1, 60, 272],
]; // prettier-ignore

export function canhTinhHa() {
  return dung({
    ...BAN.sao(),
    vat: DAT.map(([t, m, d, x, y]) => [HINH[t].ve(m, d).s, x, y]),
    nguoi: [[284, 170, "nam", "up"], [306, 184, "nu", "down"], [462, 272, "nam", "down"]], // prettier-ignore
  });
}
/** Cảnh đặt thử, dưới là tờ đủ loài, màu, dáng. */
export function anhThe() {
  const to = {};
  for (const [t, h] of Object.entries(HINH))
    for (let m = 0; m < h.mau; m++) to[`${t}-${m}`] = { dang: h.dang, ve: (_m, d) => h.ve(m, d) };
  const [a, b] = [canhTinhHa(), toHinh(to, 560, 0x282c5c)];
  const ra = new Surface(a.w, a.h + b.h + 8);
  ra.fill(0x1c1a24);
  return ra.blit(a, 0, 0).blit(b, 0, a.h + 8);
}
if (process.argv[1]?.endsWith("phac-tinh-ha.mjs")) {
  if (!process.argv[2]) throw new Error("thiếu tệp ra");
  fs.writeFileSync(process.argv[2], anhThe().toPNG());
}
