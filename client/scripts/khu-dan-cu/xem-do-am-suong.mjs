// Tờ xem đồ cảnh Âm Sương Trạch mở rộng (thẻ KC-59): `node client/scripts/khu-dan-cu/xem-do-am-suong.mjs <tệp ra .png>`. Mỗi hàng một khu, người đứng cạnh để so cỡ.
/* global process */
import fs from "node:fs";
import { bam, tron } from "../canh-quan/net.mjs";
import * as D from "./do-am-suong.mjs";
import { veToXem } from "./to-xem.mjs";

const { floor, hypot, max, sin } = Math;
const CO = [0x62806e, 0x6b8b76, 0x77977f];
const nuoc = (x, y) => tron(0x3c6478, 0x54869a, bam(x >> 4, y >> 1, 4) > 0.86 ? 0.9 : 0.2);
const cat = (x, y) =>
  bam(x, y, 5) > 0.97 ? 0x8f8668 : bam(x >> 3, y >> 2, 6) > 0.6 ? 0xa89e7c : 0xaea482;
const co = (x, y) => CO[bam(x >> 3, y >> 3, 1) > 0.7 ? 2 : bam(x >> 1, y >> 1, 2) > 0.82 ? 0 : 1];
/** Nước khi `d` < 0, rồi một dải cát `b` điểm, rồi cỏ. */
const bo = (d, b, x, y) => (d < 0 ? nuoc(x, y) : d < b ? cat(x, y) : co(x, y));
const NEN = {
  ghenh: (x, y) => bo(hypot(max(0, Math.abs(x - 280 - sin(y * 0.05) * 12) - 190) / 2, max(0, 126 - y) * 1.1) - 3 - sin(x * 0.07) * 2, 7, x, y), // prettier-ignore
  duoc: (x, y) => bo(70 - y + sin(x * 0.035) * 10 + (x > 190 && x < 410 ? 6 : 0), 7, x, y),
  mo: (x, y) => {
    const [o, h] = [floor((x + (floor(y / 9) % 2) * 6) / 13), floor(y / 9)];
    if (bam(x >> 5, y >> 4, 7) < 0.28) return co(x, y);
    return (x + (h % 2) * 6) % 13 === 0 || y % 9 === 0 ? 0x4c5a5c : bam(o, h, 3) > 0.5 ? 0x6d7e80 : 0x647476; // prettier-ignore
  },
  bai: (x, y) => (hypot((x - 400) / 46, (y - 118) / 9) < 1 ? nuoc(x, y) : cat(x, y)),
  chai: (x, y, h) =>
    bo(x > 372 ? h - 36 - y + sin(x * 0.03) * 5 + max(0, 400 - x) * 1.5 : 99, 8, x, y),
};
// Hàng: cao, nền, đồ [hình, x giữa chân, y chân tính từ đáy hàng], người [x, y]
const HANG = [
  [172, "ghenh", [[D.thac(), 280, 42], [D.daGhenh(2), 170, 22], [D.daGhenh(1), 232, 12], [D.daGhenh(3), 330, 20], [D.daGhenh(2), 400, 10], [D.daGhenh(1), 130, 6], [D.denSuong(1), 70, 50], [D.denSuong(2), 484, 48], [D.daGhenh(3), 196, 40]], [[100, 46], [450, 56]]],
  [154, "duoc", [[D.duocTo(), 100, 12], [D.reTho(1), 190, 24], [D.reTho(2), 226, 44], [D.cauKhi(6), 300, 22], [D.reTho(3), 372, 14], [D.loCa(1), 222, 82], [D.loCa(2), 372, 78], [D.duocTo(), 468, 12], [D.reTho(4), 392, 42]], [[184, 74], [300, 78]]],
  [126, "mo", [[D.soRong(), 84, 12], [D.suonRong(1), 204, 14], [D.suonRong(2), 292, 22], [D.songRong(1), 388, 18], [D.biaRong(), 470, 30], [D.songRong(2), 392, 74], [D.biaRong(), 532, 16]], [[204, 8], [158, 18], [438, 20]]],
  [146, "bai", [[D.xacThuyen(), 100, 14], [D.voOc(1), 214, 84], [D.voOc(2), 256, 60], [D.voOc(3), 216, 30], [D.voOc(4), 300, 88], [D.moNeo(), 304, 22], [D.goTroi(1), 372, 72], [D.goTroi(2), 498, 20], [D.voOc(3), 468, 84], [D.voOc(1), 420, 96], [D.voOc(2), 536, 78]], [[198, 14], [262, 20]]],
  [124, "chai", [[D.choiHoang(1), 52, 16], [D.choiHoang(2), 146, 22], [D.gianLuoi(1), 242, 62], [D.thuyenUp(1), 240, 12], [D.chumGio(1), 304, 20], [D.chumGio(2), 340, 62], [D.gianLuoi(2), 350, 8], [D.cauGay(), 446, 4], [D.thuyenUp(2), 514, 70]], [[98, 10], [446, 72], [290, 52]]],
]; // prettier-ignore
fs.writeFileSync(process.argv[2], veToXem(HANG, NEN));
