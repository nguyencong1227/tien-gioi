// Vách băng của Hẻm Băng Vọng, Hàn Giao Lĩnh (mục 131, #3426): khối đá phiến dựng cột, kẽ đóng băng, đỉnh phủ tuyết. Bản phác, chưa vào game.
// Cùng quy ước với `do-giao.mjs`: nửa cỡ, một ô = 16 điểm, chân hình là GIỮA CẠNH ĐÁY. Mỗi mảnh chặn `rong` x 3 ô, đỉnh nhô lên trên khối chặn chưa tới một ô.
import { bam } from "../canh-quan/net.mjs";
import { to } from "../ky-canh/do-tran.mjs";
import { vien } from "../ky-canh/net-chung.mjs";
import { chon, O } from "./nha-vung.mjs";

const { abs, floor, max, round } = Math;
const DA = [0x1b2430, 0x2a3646, 0x3c4b5d, 0x55687b, 0x74889a, 0x9fb1be];
const BANG = [0x1f4a66, 0x34728f, 0x5fa4bd, 0x9dd3e0, 0xe2f7fb];
const TUYET = [0x9db6c6, 0xc6d8e3, 0xe4eef4, 0xfafdfe];
/** Độ sâu khối chặn của một mảnh (ô). */
export const SAU = 3;
/** Mép vách lấn quá ô nhiều nhất chừng này điểm mỗi bên. */
const LAN = 2;

/** Mảnh vách rộng `rong` ô (2 tới 4); `hat` đổi nhịp cột nên cùng bề rộng vẫn ra nhiều dáng. */
export function vachBang(rong = 3, hat = 1) {
  const w = rong * O;
  // mép hai bên ăn lồi lõm, lấn sang mảnh kề vài điểm: hai mảnh đứng sát không lộ đường khung thẳng
  const t = to(w + 2 * LAN + 2, SAU * O + 16);
  const y = t.h - 3;
  const [trai, phai] = [1, w + 2 * LAN + 1];
  const an = (q, ben) => floor(bam((q + ben * 3) >> 3, hat, 20 + ben) * 3.99);
  let [x, i] = [trai, 0];
  while (x < phai) {
    const bang = i > 0 && bam(i, hat, 5) < 0.3; // kẽ băng hẹp chen giữa các cột đá
    let r = bang ? 4 + floor(bam(i, hat, 1) * 3) : 8 + floor(bam(i, hat, 1) * 8);
    if (phai - x - r < 6) r = phai - x;
    const giua = 1 - abs((x + r / 2 - trai) / (phai - trai) - 0.5) * 2; // 0 ở hai đầu, 1 ở giữa: hai đầu thấp và thụt vào
    const bien = 1 - Math.min(1, giua * 2.2);
    const dinh = 5 + bien * 15 + bam(i, hat, 2) * 11 + (bang ? 5 : 0);
    const mat = 5 + bam(i, hat, 3) * 5; // bề sâu mặt đỉnh nhìn từ trên
    const chan = y - floor(bam(i, hat, 4) * 6 + bien * 5);
    const doc = (bam(i, hat, 10) - 0.5) * 0.9; // đỉnh vát về một phía
    const gay = r * (0.4 + bam(i, hat, 6) * 0.3); // cạnh giữa mặt sáng và mặt tối
    const R = bang ? BANG : DA;
    for (let p = x; p < x + r; p++) {
      const u = p - x;
      const xien = u < gay ? (gay - u) * 0.35 : (u - gay) * 0.5; // mép mặt đỉnh gãy theo cạnh cột
      const mep = round(dinh + mat - xien + (u - r / 2) * doc);
      for (let q = round(dinh + abs(u - r / 2) * 0.5 + (u - r / 2) * doc); q <= chan; q++) {
        if (p < trai + an(q, 0) || p >= phai - an(q, 1)) continue;
        if (q < mep) {
          t.px(p, q, TUYET[q === mep - 1 ? 3 : u > gay || bam(p >> 2, q >> 1, hat) < 0.25 ? 1 : 2]);
          continue;
        }
        const sau = (q - mep) / max(1, chan - mep);
        const lop = (q + floor(u * (u < gay ? 0.3 : -0.3)) + i * 5) % 11 === 0; // khe tách lớp của đá phiến
        let m = (u < gay ? 3.9 : 1.8) - sau * 1.3 + (bam(p >> 1, q >> 2, hat) - 0.5) * 1.1;
        if (u === 0) m += 0.9;
        if (u === r - 1) m = 0;
        if (lop && !bang) m -= 1.2;
        if (q < mep + 2) m -= 0.9; // bóng của gờ tuyết
        t.px(p, q, chon(R, m));
      }
    }
    // nhũ băng rủ từ gờ tuyết
    for (let k = 0; k < 2; k++) {
      if (bam(i, k, hat + 7) > 0.6) continue;
      const p = x + 1 + floor(bam(i, k, hat + 8) * (r - 2));
      const d = 5 + floor(bam(i, k, hat + 9) * 9);
      for (let j = 0; j < d; j++) {
        t.px(p, round(dinh + mat) + j - 1, BANG[j < 2 ? 4 : 3]);
        if (j < d * 0.5) t.px(p + 1, round(dinh + mat) + j - 1, BANG[2]);
      }
    }
    x += r;
    i++;
  }
  // đá lở dưới chân vách, che đường chân thẳng
  for (let k = 0; k <= rong * 2; k++) {
    if (bam(k, hat, 13) < 0.3) continue;
    const r = 3 + bam(k, hat, 14) * 3.5;
    const cx = Math.min(w - r, max(r + 4, 2 + k * 8 + bam(k, hat, 15) * 6));
    const cy = y - r * 0.6 + 0.4;
    const ria = [[-1, 0.5], [-0.75, -0.4], [-0.1, -0.95], [0.6, -0.7], [1, 0.1], [0.85, 0.62], [-0.7, 0.62]]; // prettier-ignore
    const da = (n) => ria.map(([a, b]) => [cx + a * (r + n), cy + b * (r + n)]);
    t.da(da(1), DA[0]);
    t.da(da(0), (p, q) => (q < cy - r * 0.45 ? TUYET[2] : chon(DA, p < cx + r * 0.2 ? 3.6 : 2)));
  }
  // tuyết dồn ở chân vách, đứt quãng
  for (let p = trai + 2; p < phai - 2; p++) {
    const c = floor(bam(p >> 3, hat, 11) * 4 + bam(p >> 1, hat, 12) * 1.6 - 1);
    if (c < 2) continue;
    for (let q = 0; q < c; q++) t.px(p, y - q, TUYET[q === c - 1 ? 3 : q ? 2 : 1]);
  }
  return vien(t, 0x0f1620);
}
