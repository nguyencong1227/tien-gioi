// Tờ xem đồ cảnh Ma Xà Hoang mở rộng (thẻ KC-66): `node client/scripts/khu-dan-cu/xem-do-ma-xa-hoang.mjs <tệp ra .png>`. Mỗi hàng một khu, người đứng cạnh để so cỡ.
/* global process */
import fs from "node:fs";
import { bam, tron } from "../canh-quan/net.mjs";
import * as D from "./do-ma-xa-hoang.mjs";
import { veToXem } from "./to-xem.mjs";

const { floor, sin, abs } = Math;
const co = (x, y) => [0x5a6a42, 0x65764a, 0x718253][bam(x >> 3, y >> 3, 1) > 0.7 ? 2 : bam(x >> 1, y >> 1, 2) > 0.82 ? 0 : 1]; // prettier-ignore
const dat = (x, y) => (bam(x >> 2, y >> 1, 5) > 0.9 ? 0x7c6648 : 0x8c7656);
const lat = (x, y) => {
  const [o, h] = [floor((x + (floor(y / 9) % 2) * 6) / 13), floor(y / 9)];
  if (bam(x >> 5, y >> 4, 7) < 0.2) return co(x, y);
  return (x + (h % 2) * 6) % 13 === 0 || y % 9 === 0 ? 0x4e564a : bam(o, h, 3) > 0.5 ? 0x727a66 : 0x68705c; // prettier-ignore
};
const NEN = {
  dam: (x, y, h) =>
    abs(y - (h - 20) + sin(x * 0.03) * 4) < 17
      ? co(x, y)
      : tron(0x3c5444, 0x5e7a56, bam(x >> 4, y >> 1, 4) > 0.86 ? 0.9 : 0.2),
  lang: (x, y, h) => (y > h - 30 ? dat(x, y) : co(x, y)),
  tro: (x, y) => tron(dat(x, y), 0x5c5658, bam(x >> 4, y >> 3, 9) > 0.5 ? 0.75 : 0.5),
  mieu: lat,
  rung: (x, y) => tron(co(x, y), 0xb8bcc4, bam(x >> 4, y >> 3, 6) > 0.7 ? 0.3 : 0.08),
};
// Hàng: cao, nền, đồ [hình, x giữa chân, y chân tính từ đáy hàng], người [x, y]
const HANG = [
  [104, "dam", [[D.cauVan(5, 1), 70, 50], [D.cauVan(5, 2), 150, 50], [D.cauVan(4, 1), 222, 50], [D.cocDam(1), 28, 8], [D.cocDam(2), 282, 24], [D.cocDam(3), 330, 14], [D.oTrung(1), 384, 14], [D.oTrung(2), 446, 20], [D.xacLot(), 510, 12]], [[110, 62], [80, 10], [306, 10]]],
  [136, "lang", [[D.congLang(), 66, 12], [D.mieuLang(), 190, 14], [D.trauDa(1), 290, 14], [D.trauDa(2), 364, 14], [D.doLang(1), 424, 20], [D.doLang(2), 478, 14], [D.doLang(3), 534, 16]], [[66, 12], [134, 8], [326, 8]]],
  [112, "tro", [[D.mieuChay(1), 64, 10], [D.mieuChay(2), 184, 10], [D.mieuChay(3), 304, 10], [D.luTro(1), 396, 14], [D.luTro(2), 460, 18], [D.luTro(1), 520, 24]], [[124, 8], [364, 10], [428, 10]]],
  [160, "mieu", [[D.dauRanDa(), 226, 14], [D.khucRan(1), 130, 16], [D.khucRan(2), 76, 30], [D.khucRan(4), 36, 8], [D.khucRan(1), 322, 16], [D.khucRan(3), 378, 28], [D.khucRan(2), 424, 14], [D.cotRan(1), 480, 14], [D.cotRan(2), 530, 14], [D.khucRan(1), 124, 78], [D.khucRan(3), 330, 84]], [[226, 14], [456, 8]]],
  [140, "rung", [[D.cayTo(1), 60, 10], [D.manLuoi(1), 166, 14], [D.kenTo(1), 244, 14], [D.manLuoi(2), 322, 14], [D.kenTo(2), 394, 12], [D.cayTo(2), 462, 12], [D.kenTo(3), 528, 12]], [[108, 8], [216, 8], [420, 8]]],
]; // prettier-ignore
fs.writeFileSync(process.argv[2], veToXem(HANG, NEN));
