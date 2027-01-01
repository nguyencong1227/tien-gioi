// Tờ xem đồ cảnh Hắc Phong Cốc mở rộng (thẻ KC-58): `node client/scripts/khu-dan-cu/xem-do-hac-phong.mjs <tệp ra .png>`. Mỗi hàng một khu, người đứng cạnh để so cỡ.
/* global process */
import fs from "node:fs";
import { bam, tron } from "../canh-quan/net.mjs";
import * as D from "./do-hac-phong.mjs";
import { veToXem } from "./to-xem.mjs";

const { floor } = Math;
/** Hàng: cao, nền, đồ [hình, x giữa chân, y chân tính từ đáy hàng], người [x, y]. */
const HANG = [
  [150, "san", [[D.cuKiem(), 60, 12], [D.coTran(1), 128, 60], [D.kiemCam(1), 168, 20], [D.kiemCam(2), 212, 64], [D.kiemCam(3), 258, 24], [D.kiemCam(4), 300, 70], [D.moKiem(), 352, 22], [D.coTran(2), 404, 54], [D.kiemCam(2), 446, 16], [D.kiemCam(1), 496, 62], [D.moKiem(), 532, 14]], [[100, 20], [324, 30]]],
  [138, "co", [[D.vachGio(3, 1), 30, 74], [D.vachGio(4, 2), 88, 74], [D.vachGio(3, 3), 144, 74], [D.vachGio(4, 4), 40, 18], [D.vachGio(2, 1), 88, 18], [D.vachGio(3, 2), 128, 18], [D.phongLinh(1), 196, 22], [D.daHu(1), 262, 40], [D.phongLinh(2), 322, 60], [D.daHu(2), 372, 16], [D.vachGio(2, 3), 424, 50], [D.vachGio(4, 1), 472, 50], [D.vachGio(3, 4), 528, 50]], [[224, 24], [330, 16]]],
  [124, "nuoc", [[D.xuongMang(), 74, 40], [D.lauSay(1), 150, 66], [D.lauSay(2), 176, 54], [D.lauSay(3), 158, 22], [D.oMang(), 236, 36], [D.daLot(), 336, 30], [D.lauSay(4), 404, 64], [D.lauSay(1), 430, 50], [D.oMang(), 492, 26]], [[284, 26]]],
  [134, "co", [[D.tungCo(), 84, 14], [D.tungDo(1), 210, 30], [D.tungDo(2), 312, 62], [D.tungCo(), 440, 14]], [[150, 24], [270, 20]]],
  [148, "co", [[D.truDa(2), 40, 20], [D.truDa(1), 92, 36], [D.truDa(3), 130, 14], [D.cuaDa(), 212, 20], [D.daChong(), 296, 22], [D.truDa(1), 346, 40], [D.truDa(3), 388, 16], [D.truDa(2), 440, 30], [D.daChong(), 496, 24], [D.truDa(3), 538, 44]], [[212, 14], [318, 18]]],
]; // prettier-ignore
const CO = [0x62784c, 0x6a8052, 0x748a58];
/** Màu nền một điểm của hàng. */
const nen = (loai, x, y, h) => {
  const co = CO[bam(x >> 3, y >> 3, 1) > 0.7 ? 2 : bam(x >> 1, y >> 1, 2) > 0.82 ? 0 : 1];
  if (loai === "san" && bam(x >> 5, y >> 5, 7) > 0.3)
    return (x + (floor(y / 10) % 2) * 7) % 14 === 0 || y % 10 === 0 ? 0x5c5f5e : bam(floor((x + (floor(y / 10) % 2) * 7) / 14), floor(y / 10), 3) > 0.5 ? 0x787b78 : 0x70736f; // prettier-ignore
  if (loai === "nuoc") {
    const bo = 88 - Math.sin(x * 0.03) * 10;
    if (y < h - bo) return tron(0x3c6478, 0x54869a, bam(x >> 4, y >> 1, 4) > 0.86 ? 0.9 : 0.2);
    if (y < h - bo + 8) return 0xa09068;
  }
  return co;
};
const NEN = Object.fromEntries(["san", "co", "nuoc"].map((k) => [k, (x, y, h) => nen(k, x, y, h)]));
fs.writeFileSync(process.argv[2], veToXem(HANG, NEN));
