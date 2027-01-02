// Vách đá phủ cỏ của các vùng đất thường (#3989): khối đá lớn bo tròn, đỉnh phủ cỏ rủ xuống mặt vách. Bản thử ở Lạc Hà (KC-72), màu theo vùng để vùng khác dùng lại.
// Cùng khuôn với `vach-bang.mjs`, `vach-son.mjs`: nửa cỡ, một ô = 16 điểm, chân hình là GIỮA CẠNH ĐÁY. Mỗi mảnh chặn `rong` x 3 ô, đỉnh nhô lên trên khối chặn chưa tới một ô.
import { bam } from "../canh-quan/net.mjs";
import { to } from "../ky-canh/do-tran.mjs";
import { vien } from "../ky-canh/net-chung.mjs";
import { chon, O } from "./nha-vung.mjs";

const { abs, floor, max, min, round, sin } = Math;
const SAU = 3;
const LAN = 2;

/** Đá tối tới sáng; `phu` = thứ phủ đỉnh và chân vách. */
export const VACH = {
  lac_ha: {
    da: [0x3a363a, 0x5c5856, 0x7a746c, 0x989086, 0xb6aea0, 0xd4ccba],
    phu: [0x35582a, 0x4f7c34, 0x6f9f45, 0x8fbb58, 0xb2d474],
  },
};

/** Cách xếp khối, mỗi hàng là [bề rộng tương đối, thấp xuống bao nhiêu điểm]: kiểu nào cũng có một khối rộng gấp đôi và một khối thấp, kẻo vách giống hàng cọc. */
const KIEU = [
  [[[1, 7], [2.3, 0]], [[1.9, 6], [0.7, 22], [1, 0]]],
  [[[2.4, 2], [0.8, 11]], [[0.7, 18], [1, 2], [1.7, 12]]],
  [[[0.9, 12], [1.5, 0], [0.8, 6]], [[2.2, 14], [0.9, 24]]],
]; // prettier-ignore

/** Mảnh vách rộng `rong` ô (2 tới 4); `hat` đổi cách chia khối nên cùng bề rộng vẫn ra nhiều dáng. */
export function vachDa(vung, rong = 3, hat = 1) {
  const { da: DA, phu: CO } = VACH[vung];
  const w = rong * O;
  const t = to(w + 2 * LAN + 2, SAU * O + 16);
  const y = t.h - 3;
  const [trai, phai] = [1, w + 2 * LAN + 1];
  // khối đá: [tâm, nửa rộng, đỉnh, chân]; hàng sau cao, hàng trước thấp chen vào kẽ hàng sau. Mỗi hàng chia trọn bề rộng nên không khối nào bị mép khung cắt
  const KHOI = [];
  const xep = (hang, dinh, lech) => {
    const tong = hang.reduce((c, [v]) => c + v, 0);
    let x = trai;
    hang.forEach(([v, thap], i) => {
      const r = ((phai - trai) * v) / tong;
      const dau = i === 0 || i === hang.length - 1 ? 1 : 0;
      KHOI.push([x + r / 2, r / 2 + (dau ? 0 : 2), dinh + thap + bam(i, hat, lech) * 4, y - floor(bam(i, hat, lech + 1) * 3 + dau * 2)]); // prettier-ignore
      x += r;
    });
  };
  // mảnh hai ô hẹp: chỉ hai khối mỗi hàng
  const [hangSau, hangTruoc] = KIEU[(hat - 1) % KIEU.length].map((h) => h.slice(0, max(2, rong)));
  // mảnh bốn ô có thêm một khối ở mỗi hàng, kẻo khối nào cũng bè ra
  const them = rong > 3 ? 1 : 0;
  const dsSau = hangSau.concat(them ? [[0.9, 9]] : []);
  xep(dsSau, 4, 31);
  xep(them ? [[0.8, 20], ...hangTruoc] : hangTruoc, 22, 41);
  const nSau = dsSau.length;
  KHOI.forEach(([cx, rx, dinh, chan], i) => {
    const sau = i < nSau;
    for (let p = max(trai, floor(cx - rx)); p < min(phai, cx + rx); p++) {
      const u = (p + 0.5 - cx) / rx;
      if (abs(u) >= 1) continue;
      const vom = (1 - (1 - abs(u) ** 2.6) ** 0.5) * 11; // vai khối bo tròn
      const tren = round(
        dinh + vom + sin(p / 2.7 + hat + i) * 0.7 + sin(p / 6.5 + i * 2 + hat) * min(2.4, rx / 9),
      );
      const day = chan - round(vom * 0.35);
      const co = tren + (sau ? 8 : 5) + sin(p / 3.1 + i * 2 + hat) * 1.6 + bam(p >> 1, hat, i + 50) * 4 - abs(u) * 3; // prettier-ignore
      for (let q = tren; q <= day; q++) {
        if (q < co) {
          const s = q === tren ? 4 : q > co - 1.5 ? 0 : 2.6 - u * 0.9 + (bam(p, q >> 1, hat + i) - 0.5) * 2.2; // prettier-ignore
          t.px(p, q, chon(CO, s));
          continue;
        }
        const v = (q - tren) / (day - tren + 1);
        let m =
          3.3 -
          u * 1.7 -
          v * 1.2 +
          sin(p / 4.6 + i * 3 + hat) * min(0.7, rx / 30) +
          (bam(p >> 1, q >> 1, hat + i) - 0.5) * 0.8;
        if (q < co + 2) m -= 1.1; // bóng cỏ rủ
        if (abs(u) > 0.9) m = u > 0 ? 0 : m - 1; // kẽ giữa hai khối
        // mặt gãy: nét ngang xiên, đứt quãng
        const gay = (q + floor(u * 4) + i * 7) % 13;
        if (gay === 0 && bam(p >> 2, q >> 3, hat + i) > 0.35) m -= 1.5;
        else if (gay === 1) m += 0.6;
        t.px(p, q, chon(DA, m));
      }
    }
  });
  // dây leo rủ trên mặt vách
  for (let k = 0; k < rong; k++) {
    if (bam(k, hat, 61) < 0.35) continue;
    const p = trai + 6 + floor(bam(k, hat, 62) * (w - 10));
    const q0 = 14 + floor(bam(k, hat, 63) * 18);
    for (let j = 0; j < 6 + bam(k, hat, 64) * 8; j++) {
      const a = p + round(sin(j / 2.5 + k));
      if (!t.dac(a, q0 + j) || !t.dac(a + 1, q0 + j)) break;
      t.px(a, q0 + j, CO[j % 3 ? 1 : 3]);
      if (j % 3 === 1) t.px(a + 1, q0 + j, CO[2]);
    }
  }
  const ra = vien(t, DA[0]);
  // cỏ mọc ở chân, rải SAU viền: chân vách tan vào bãi cỏ, không lộ vạch thẳng
  for (let p = 0; p < ra.s.w; p++) {
    let day = ra.s.h - 1;
    while (day >= 0 && !ra.s.alpha(p, day)) day--;
    if (day < y - 8) continue;
    const c = floor(bam(p >> 3, hat, 11) * 4 + bam(p, hat, 12) * 3 - 0.6);
    for (let q = 0; q < c; q++) ra.s.set(p, day - q, CO[q === c - 1 ? 3 : q ? 2 : 1]);
  }
  return ra;
}
