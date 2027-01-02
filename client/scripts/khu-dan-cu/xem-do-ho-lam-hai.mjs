// Tờ xem đồ cảnh Hồ Lâm Hải mở rộng (thẻ KC-63): `node client/scripts/khu-dan-cu/xem-do-ho-lam-hai.mjs <tệp ra .png>`. Mỗi hàng một khu, người đứng cạnh để so cỡ.
/* global process */
import fs from "node:fs";
import { bam, tron } from "../canh-quan/net.mjs";
import * as D from "./do-ho-lam-hai.mjs";
import { veToXem } from "./to-xem.mjs";

const { floor, sin, abs } = Math;
const CO = [0x5c8450, 0x668f58, 0x729c60];
const co = (x, y) => CO[bam(x >> 3, y >> 3, 1) > 0.7 ? 2 : bam(x >> 1, y >> 1, 2) > 0.82 ? 0 : 1];
const nuoc = (x, y) => tron(0x3c7888, 0x5c9ca4, bam(x >> 4, y >> 1, 4) > 0.86 ? 0.9 : 0.2);
const dat = (x, y) => (bam(x >> 2, y >> 1, 5) > 0.9 ? 0x866a48 : 0x94785a);
const lat = (x, y) => {
  const [o, h] = [floor((x + (floor(y / 9) % 2) * 6) / 13), floor(y / 9)];
  if (bam(x >> 5, y >> 4, 7) < 0.2) return co(x, y);
  return (x + (h % 2) * 6) % 13 === 0 || y % 9 === 0 ? 0x565c50 : bam(o, h, 3) > 0.5 ? 0x7a8070 : 0x707666; // prettier-ignore
};
const NEN = {
  phong: (x, y) => (bam(x, y, 8) > 0.965 ? 0xc8602c : co(x, y)),
  ho: (x, y, h) => {
    const d = abs(y - (h - 26) + sin(x * 0.03) * 3);
    if (d < 21 || (abs(x - 200) < 76 && y > h - 62)) return d < 21 ? lat(x, y) : co(x, y);
    return nuoc(x, y);
  },
  dong: (x, y) => (bam(x >> 4, y >> 4, 7) < 0.4 ? co(x, y) : lat(x, y)),
  phu: lat,
  cho: (x, y) => (x % 128 < 30 || y % 90 > 62 ? lat(x, y) : dat(x, y)),
};
// Hàng: cao, nền, đồ [hình, x giữa chân, y chân tính từ đáy hàng], người [x, y]
const HANG = [
  [172, "phong", [[D.phongMe(), 110, 10], [D.dongLa(1), 232, 30], [D.dongLa(2), 290, 16], [D.dongLa(3), 348, 34], [D.phongMe(), 464, 10], [D.dongLa(1), 268, 74]], [[206, 14], [318, 62], [372, 12]]],
  [136, "ho", [[D.congTrang(), 200, 10], [D.caoCau(1), 30, 44], [D.caoCau(2), 340, 44], [D.lanCan(1), 84, 46], [D.lanCan(2), 292, 46], [D.cocCau(1), 384, 46], [D.cocCau(1), 74, 2], [D.cocCau(2), 384, 2], [D.sungTrang(1), 432, 62], [D.sungTrang(2), 500, 84], [D.sungTrang(3), 516, 54]], [[200, 20], [100, 18], [440, 20]]],
  [144, "dong", [[D.daiCuuVi(), 280, 12], [D.cuaDong(1), 56, 40], [D.cuaDong(2), 158, 46], [D.cuaDong(3), 410, 44], [D.oXuong(1), 108, 14], [D.oXuong(2), 480, 18], [D.cuaDong(1), 510, 48]], [[200, 14], [360, 12], [56, 14]]],
  [136, "phu", [[D.congPhu(), 72, 14], [D.tuongPhu(1), 158, 92], [D.tuongPhu(2), 206, 92], [D.tuongPhu(1), 254, 92], [D.tuongPhu(3), 302, 92], [D.tuongPhu(4), 360, 92], [D.tuongPhu(1), 408, 92], [D.tuongPhu(2), 456, 92], [D.tuongPhu(1), 504, 92], [D.nhaDo(1), 206, 10], [D.kieuCuoi(), 318, 12], [D.moPhu(1), 394, 50], [D.moPhu(2), 392, 6], [D.nhaDo(2), 492, 10]], [[72, 18], [264, 10], [436, 12]]],
  [122, "cho", [[D.sapDem(1), 48, 24], [D.sapDem(2), 136, 24], [D.sapDem(3), 224, 24], [D.dayDen(5), 322, 20], [D.doCho(1), 400, 26], [D.doCho(2), 452, 22], [D.doCho(3), 510, 26]], [[92, 8], [322, 12], [182, 8]]],
]; // prettier-ignore
fs.writeFileSync(process.argv[2], veToXem(HANG, NEN));
