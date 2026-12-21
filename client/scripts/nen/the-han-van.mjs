// NEN-06: thẻ bản đồ HÀN VÂN LĨNH tự làm, 270x180, dựng bằng bộ khung `khung.mjs` (#2379, lô 2).
// Cảnh: băng nguyên tông lam trắng (màu `han_van` #bcd6f2) dưới trời lạnh trong; dãy núi tuyết răng cưa phía xa (sườn khuất lam, sườn nắng trắng);
// HỒ ĐÓNG BĂNG giữa thẻ (mặt băng nứt vệt sáng, phản chiếu mờ núi); bờ tuyết gần có tảng đá phủ tuyết, cây thông phủ tuyết; tuyết rơi lất phất. Không chữ, không người.
import { mix, Nen, rng } from "./khung.mjs";

export const W = 270;
export const H = 180;
const HAT = 2026122106;

const P = {
  troi0: 0x6a90c8,
  troi1: 0xa8c4e4,
  troi2: 0xe4eef8,
  nuiXa: 0x8aa4c8,
  nuiTuyet: 0xf4f8ff,
  nuiGan: 0x6a84a8,
  bang: 0xa8cce8,
  bangSang: 0xe8f6ff,
  tuyet: 0xf0f6fc,
  tuyetBong: 0xb8cce4,
  da: 0x4a5a70,
  thong: 0x2a4a4a,
};

export function theHanVan() {
  const n = new Nen(W, H);
  const MAT_HO = 116;
  n.troi([
    [0, P.troi0],
    [0.4, P.troi1],
    [0.62, P.troi2],
    [1, P.troi2],
  ]);
  // núi tuyết xa: chân lam, đỉnh phủ tuyết trắng (tô lại phần trên sống núi)
  const song = n.nui(HAT + 1, {
    y: 108,
    cao: 64,
    buoc: 30,
    mau: P.nuiXa,
    vien: P.nuiTuyet,
    chan: mix(P.nuiXa, P.troi2, 0.4),
    nhon: 1.1,
  });
  for (let x = 0; x < W; x++) {
    const top = Math.round(song(x));
    const lan = 6 + Math.sin(x * 0.3) * 3 + Math.sin(x * 0.11) * 4;
    const nang = song(x + 1) - song(x - 1) < 0.3; // sườn quay trái (về phía nắng)
    for (let y = top; y < top + lan && y < 108; y++)
      n.set(x, y, nang ? P.nuiTuyet : mix(P.nuiTuyet, P.nuiXa, 0.35));
  }
  n.suong(HAT + 2, { y: 104, day: 7, mau: 0xffffff, dac: 0.45 });
  n.nui(HAT + 3, {
    y: 118,
    cao: 18,
    buoc: 40,
    mau: P.tuyetBong,
    vien: P.tuyet,
    chan: P.tuyet,
    nhon: 0.2,
  });
  // hồ đóng băng: phản chiếu mờ rồi phủ màu băng, vệt nứt sáng / tối
  n.nuoc(HAT + 4, { y0: MAT_HO, mau: P.bang, tron: 0.68, gon: P.bangSang, soGon: 30 });
  const r = rng(HAT + 5);
  for (let i = 0; i < 9; i++) {
    let x = 30 + r() * 210;
    let y = MAT_HO + 4 + r() * 36;
    let g = (r() - 0.5) * 0.8;
    const dai = 10 + r() * 26;
    for (let k = 0; k < dai; k++) {
      g += (r() - 0.5) * 0.5;
      x += Math.cos(g);
      y += Math.sin(g) * 0.35;
      n.set(x, y, P.bangSang);
      n.set(x, y + 1, mix(P.bang, P.da, 0.35));
    }
  }
  // bờ tuyết gần: lượn sóng, mép sáng, bóng lam nhạt dưới gờ
  for (let x = 0; x < W; x++) {
    const top = Math.round(156 + Math.sin(x * 0.035) * 6 + Math.sin(x * 0.11) * 2);
    for (let y = top; y < H; y++)
      n.set(x, y, y < top + 2 ? 0xffffff : y < top + 5 ? P.tuyet : mix(P.tuyet, P.tuyetBong, 0.4));
  }
  // tảng đá phủ tuyết
  for (const [x, y, rx] of [
    [60, 158, 10],
    [212, 160, 14],
  ]) {
    for (let yy = -rx * 0.7; yy <= 1; yy++)
      for (let xx = -rx; xx <= rx; xx++)
        if ((xx * xx) / (rx * rx) + (yy * yy) / (rx * rx * 0.49) <= 1)
          n.set(
            x + xx,
            y + yy,
            yy < -rx * 0.4 ? P.tuyet : xx > rx * 0.3 ? mix(P.da, 0x2a3444, 0.4) : P.da,
          );
  }
  // thông phủ tuyết đóng khung hai bên
  for (const [x, cao] of [
    [10, 62],
    [258, 54],
  ]) {
    n.thong(HAT + x, x, 172, {
      cao,
      nghieng: x < 100 ? 0.2 : -0.2,
      la: P.thong,
      laSang: P.tuyet,
      than: 0x3a2a24,
    });
  }
  // tuyết rơi
  const t = rng(HAT + 6);
  for (let i = 0; i < 70; i++) {
    const x = t() * W;
    const y = t() * H;
    n.set(x, y, 0xffffff);
    if (t() < 0.3) n.phu(x + 1, y, 0xffffff, 0.5);
  }
  n.gonMau(12);
  return n.s;
}
