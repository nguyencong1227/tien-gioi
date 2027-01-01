// Ảnh đặt thử giới Đảo Ngọc cho trang duyệt (KC-56, #3669): `node client/scripts/canh-quan/phac-dao-ngoc.mjs <tệp webp hoặc png ra>`. Nền lấy của bản phác KC-45 đã duyệt, dưới là tờ hình.
/* global process */
import fs from "node:fs";
import { Surface } from "../avatar/surface.mjs";
import { BAN, dung } from "./phac-linh-gioi.mjs";
import { toHinh } from "./phac-me-hat-hoang.mjs";
import { HINH } from "./vung/dao-ngoc.mjs";

// [slug, dáng, cột giữa, hàng chân]
const DAT = [
  ["dien_vom", 0, 176, 118], ["thap_ngoc", 0, 452, 150], ["cong_vong", 0, 372, 268], ["dai_nuoc", 0, 176, 166], ["dai_nuoc", 1, 444, 290],
  ["cot_ngoc", 0, 110, 142], ["cot_ngoc", 0, 242, 142], ["cot_ngoc", 1, 410, 124], ["den_vong", 0, 128, 200], ["den_vong", 1, 226, 200], ["den_vong", 0, 410, 166], ["den_vong", 1, 400, 284],
  ["lan_can", 0, 146, 206], ["lan_can", 1, 206, 207], ["cay_may", 0, 74, 120], ["cay_may", 1, 282, 128], ["cay_may", 1, 510, 130], ["cay_may", 0, 40, 312], ["cay_may", 1, 496, 284],
  ["truc_ngoc", 0, 44, 160], ["truc_ngoc", 1, 306, 168], ["truc_ngoc", 0, 482, 136], ["truc_ngoc", 1, 250, 308], ["tinh_the", 0, 70, 190], ["tinh_the", 1, 274, 196], ["tinh_the", 0, 516, 264],
  ["da_noi", 0, 334, 104], ["da_noi", 1, 188, 306], ["da_noi", 1, 536, 196], ["sen_khi", 0, 96, 208], ["sen_khi", 1, 254, 184], ["sen_khi", 0, 462, 268],
  ["hoa_chuong", 0, 58, 176], ["hoa_chuong", 1, 292, 148], ["hoa_chuong", 0, 424, 298], ["hoa_chuong", 1, 76, 306], ["hoa_chuong", 0, 270, 300], ["co_may", 0, 90, 168], ["co_may", 1, 262, 156], ["co_may", 0, 476, 300], ["co_may", 1, 524, 140], ["co_may", 0, 20, 300], ["co_may", 1, 232, 294],
]; // prettier-ignore

export function canhDaoNgoc() {
  const nen = BAN.may();
  return dung({
    ...nen,
    // vật lơ lửng đã có bóng riêng trong hình
    vat: DAT.map(([t, d, x, y]) => [HINH[t].ve(0, d).s, x, y]),
    nguoi: [[176, 186, "nam", "up"], [214, 226, "nu", "down"], [392, 250, "nam", "down"]], // prettier-ignore
  });
}
/** Cảnh đặt thử, dưới là tờ đủ loài đủ dáng. */
export function anhThe() {
  const [a, b] = [canhDaoNgoc(), toHinh(HINH, 560, 0x74c4b0)];
  const ra = new Surface(a.w, a.h + b.h + 8);
  ra.fill(0x1c1a24);
  return ra.blit(a, 0, 0).blit(b, 0, a.h + 8);
}
if (process.argv[1]?.endsWith("phac-dao-ngoc.mjs")) {
  if (!process.argv[2]) throw new Error("thiếu tệp ra");
  fs.writeFileSync(process.argv[2], anhThe().toPNG());
}
