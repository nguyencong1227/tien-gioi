// Vách sa thạch của Mê Hạt Hoang (#3746): khối núi mặt bàn nhiều lớp đá son xen lớp nhạt, đỉnh bằng phủ cát, mặt vách lượn vì gió. Cùng khuôn với `vach-bang.mjs` để dùng chung cách ốp.
// Nửa cỡ, một ô = 16 điểm, chân hình là GIỮA CẠNH ĐÁY. Mỗi mảnh chặn `rong` x 3 ô, đỉnh nhô lên trên khối chặn chưa tới một ô.
import { bam } from "../canh-quan/net.mjs";
import { CAT, SON, VAN } from "../canh-quan/vung/me-hat-hoang.mjs";
import { to } from "../ky-canh/do-tran.mjs";
import { vien } from "../ky-canh/net-chung.mjs";
import { chon, O } from "./nha-vung.mjs";

const { floor, max, min, round, sin } = Math;
const SAU = 3;
const LAN = 2;

/** Lớp đá từ chân lên: [dày, nhạt, nhô ra]; chung cho mọi mảnh nên hai mảnh đứng sát vẫn liền vân. */
const LOP = [[7, 0, 0], [3, 1, 1], [9, 0, 0.4], [2, 1, 1], [5, 0, -0.3], [4, 1, 0.8], [8, 0, 0.3], [3, 1, 1], [30, 0, 0]]; // prettier-ignore

/** Mảnh vách rộng `rong` ô (2 tới 4); `hat` đổi gờ và khe nên cùng bề rộng vẫn ra nhiều dáng. */
export function vachSon(rong = 3, hat = 1) {
  const w = rong * O;
  const t = to(w + 2 * LAN + 2, SAU * O + 16);
  const y = t.h - 3;
  const [trai, phai] = [1, w + 2 * LAN + 1];
  const an = (q, ben) => floor(bam((q + ben * 3) >> 3, hat, 20 + ben) * 3.99);
  // bậc mặt bàn: hai, ba thềm cao thấp khác nhau, mép giữa hai thềm vát vài điểm
  const them = (p) => {
    const k = (p - trai) / 15 + bam(hat, 3, 1);
    const [n, f] = [floor(k), k - floor(k)];
    const cao = (i) => floor(bam(i, hat, 2) * 4) * 4;
    return cao(n) + (cao(n + 1) - cao(n)) * min(1, max(0, (f - 0.8) * 5));
  };
  // mặt vách lồi lõm theo chiều ngang; độ dốc của nó quyết định sáng tối
  const loi = (p) =>
    sin(p / 5.3 + hat * 2.1) * 1.5 + sin(p / 2.9 + hat * 4.7) * 0.7 + sin(p / 9 + hat) * 2.6;
  for (let p = trai; p < phai; p++) {
    const mut = min(p - trai, phai - 1 - p);
    const goc = mut < 7 ? (7 - mut) ** 2 * 0.24 : 0; // hai đầu bo tròn
    const tren = round(5 + them(p) + goc + sin(p / 6 + hat) * 0.8);
    const mep = round(tren + 7 - goc * 0.5 + loi(p) * 0.6);
    const chan = y - round(goc * 0.5 + bam(p >> 2, hat, 4) * 1.5);
    const doc = loi(p + 1) - loi(p - 1); // > 0: quay về phía nắng bên trái
    for (let q = tren; q <= chan; q++) {
      if (p < trai + an(q, 0) || p >= phai - an(q, 1)) continue;
      if (q < mep) {
        const gon = sin(p / 4 + q * 1.1 + hat) > 0.72;
        t.px(p, q, CAT[q === tren ? 4 : q === mep - 1 ? 3 : gon || mut < 2 ? 1 : 2]);
        continue;
      }
      let cao = y - q + sin(p / 13 + hat * 1.7) * 1.1;
      let n = 0;
      while (cao >= LOP[n][0]) cao -= LOP[n++][0];
      const [day, nhat, nho] = LOP[n];
      let m = 2.6 + doc * 1.5 + nho * 0.5 - ((q - mep) / (chan - mep + 1)) * 0.9;
      m += (bam(p >> 1, q >> 1, hat) - 0.5) * 0.7;
      if (day - cao < 1 && nho > 0) m += 0.9; // gờ trên hứng nắng
      if (day - cao < 1.6 && nho <= 0.4) m -= 1.3; // bóng của lớp nhô phía trên
      if (q < mep + 2) m -= 1;
      if (mut < 3 && p > w / 2) m -= 1;
      t.px(p, q, chon(nhat ? VAN : SON, nhat ? m - 1.2 : m));
    }
    // khe nứt dọc, mảnh và đứt quãng, chỉ ở đáy rãnh
    if (loi(p) < loi(p - 1) && loi(p) <= loi(p + 1) && mut > 4)
      for (let q = mep + 1; q < chan; q++)
        if (bam(p, q >> 2, hat + 5) < 0.62)
          t.px(p + (bam(p, q >> 3, hat) < 0.4 ? 1 : 0), q, SON[0]);
  }
  // đá lở dưới chân
  for (let k = 0; k <= rong * 2; k++) {
    if (bam(k, hat, 13) < 0.45) continue;
    const r = 2.6 + bam(k, hat, 14) * 3;
    const cx = min(w - r, max(r + 4, 2 + k * 8 + bam(k, hat, 15) * 6));
    const cy = y - r * 0.6 + 0.4;
    const ria = [[-1, 0.5], [-0.75, -0.4], [-0.1, -0.95], [0.6, -0.7], [1, 0.1], [0.85, 0.62], [-0.7, 0.62]]; // prettier-ignore
    const da = (n) => ria.map(([a, b]) => [cx + a * (r + n), cy + b * (r + n)]);
    t.da(da(1), SON[0]);
    t.da(da(0), (p, q) => (q < cy - r * 0.4 ? VAN[4] : chon(SON, p < cx + r * 0.2 ? 3.6 : 2)));
  }
  const ra = vien(t, SON[0]); // viền son thẫm, nhẹ hơn viền đồ cảnh: mảnh kề nhau liền thành một khối núi
  // cát dồn ở chân, rải SAU viền: chân vách tan vào nền cát, không lộ vạch thẫm thẳng
  for (let p = 0; p < ra.s.w; p++) {
    let day = ra.s.h - 1;
    while (day >= 0 && !ra.s.alpha(p, day)) day--;
    const c = 1 + floor(bam(p >> 3, hat, 11) * 4.4 + bam(p >> 1, hat, 12) * 1.4);
    if (day > y - 7)
      for (let q = 0; q < c; q++) ra.s.set(p, day - q, CAT[q === c - 1 ? 3 : q ? 2 : 1]);
  }
  return ra;
}
