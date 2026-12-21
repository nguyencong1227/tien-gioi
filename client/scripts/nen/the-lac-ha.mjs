// NEN-02: thẻ bản đồ LẠC HÀ TRẤN tự làm, 270x180, dựng bằng bộ khung `khung.mjs` (#2379, lô 2).
// Cảnh: chiều xuân ấm (màu `lac_ha` #ffe2b0); núi xa xanh lam nhạt có sương; thị trấn nhà gỗ mái ngói bên kia sông, khói bếp; cầu gỗ cong bắc qua sông;
// sông phản chiếu nhà và trời; hai cây đào hồng đóng khung hai bên, cánh đào bay. Không chữ, không người.
import { bayer, mix, Nen, rng } from "./khung.mjs";

export const W = 270;
export const H = 180;
const HAT = 2026122102;

const P = {
  troi0: 0x8cb8d8,
  troi1: 0xcfe0e0,
  troi2: 0xffe8c0,
  nuiXa: 0x8aa0b8,
  nuiGan: 0x6a8a7a,
  doi: 0x5a7a4a,
  doiSang: 0x8aa860,
  go: 0x7a4a2a,
  goSang: 0xa86e3e,
  vach: 0xf0e0c0,
  mai: 0x4a3a3a,
  maiSang: 0x7a5a50,
  nuoc: 0x5a88a0,
  dao: 0xf0a0b8,
  daoSang: 0xffd0dc,
  daoToi: 0xc06a88,
  than: 0x4a2e24,
};

/** Một nếp nhà gỗ: tường vôi + khung gỗ, mái ngói hai tầng đầu đao cong. `x` trái, `y` nền, rộng `r`. */
function nha(n, x, y, r, cao, cuaSang) {
  n.chunhat(x, y - cao, r, cao, P.vach);
  n.chunhat(x, y - cao, 1, cao, P.go);
  n.chunhat(x + r - 1, y - cao, 1, cao, P.go);
  n.chunhat(x, y - 2, r, 2, P.go);
  n.chunhat(x + Math.floor(r / 2) - 1, y - 5, 3, 5, P.go); // cửa
  if (cuaSang) n.chunhat(x + 2, y - cao + 2, 2, 2, 0xffd070);
  const mai = y - cao;
  n.da(
    [
      [x - 3, mai - 1],
      [x - 1, mai + 1],
      [x + r + 1, mai + 1],
      [x + r + 3, mai - 1],
      [x + r - 1, mai - 5],
      [x + 1, mai - 5],
    ],
    P.mai,
  );
  n.chunhat(x + 1, mai - 5, r - 2, 1, P.maiSang);
  n.set(x - 3, mai - 2, P.maiSang);
  n.set(x + r + 3, mai - 2, P.maiSang);
}

/** Cây đào: thân cong, tán là các cụm hoa hồng (sáng phía trên-trái, tối phía dưới-phải). */
function cayDao(n, seed, x, y, cao, nghieng) {
  const r = rng(seed);
  let cx = x;
  for (let i = 0; i < cao; i++) {
    cx += nghieng * 0.35;
    const d = Math.max(1, Math.round(4 * (1 - i / cao)));
    for (let k = 0; k < d; k++) n.set(cx + k, y - i, k === 0 ? 0x6a4434 : P.than);
  }
  const tx = cx;
  const ty = y - cao + 8;
  // hai cành chĩa ra từ đỉnh thân
  for (const huong of [-1, 1])
    for (let i = 0; i < 16; i++) n.set(tx + huong * i, ty - i * 0.5 - 2, P.than);
  for (let i = 0; i < 34; i++) {
    const ox = (r() - 0.5) * 50;
    const oy = (r() - 0.65) * 30;
    const rr = 4 + r() * 5;
    for (let yy = -rr; yy <= rr; yy++)
      for (let xx = -rr; xx <= rr; xx++) {
        const d = (xx * xx + yy * yy) / (rr * rr);
        if (d > 1) continue;
        const l = -xx * 0.5 - yy * 0.7;
        const c = l > rr * 0.35 ? P.daoSang : l < -rr * 0.4 ? P.daoToi : P.dao;
        n.set(tx + ox + xx, ty + oy + yy, bayer(xx & 3, yy & 3) < 0.08 ? P.daoToi : c);
      }
  }
}

export function theLacHa() {
  const n = new Nen(W, H);
  const MAT_NUOC = 124;
  n.troi([
    [0, P.troi0],
    [0.35, P.troi1],
    [0.6, P.troi2],
    [1, P.troi2],
  ]);
  // vài cụm mây trắng ấm (cụm tròn chồng nhau, mép trên sáng, đáy phẳng ngả hồng)
  for (const [cx, cy, so] of [
    [52, 34, 4],
    [180, 22, 5],
    [236, 48, 3],
  ])
    for (let i = 0; i < so; i++) {
      const ox = cx + (i - so / 2) * 7;
      const rr = 5 + ((i * 7) % 4);
      n.trang(ox, cy - (i % 2) * 2, rr, {
        mau: 0xfff6ea,
        quang: 0xffe8d8,
        quangR: rr + 0.5,
        quangA: 0,
      });
      n.chunhat(Math.round(ox - rr), cy + 1, Math.round(rr * 2), 2, 0xf8e4dc);
    }
  n.nui(HAT + 1, {
    y: 100,
    cao: 52,
    buoc: 46,
    mau: P.nuiXa,
    vien: 0xc8d8e8,
    chan: mix(P.nuiXa, P.troi2, 0.3),
    nhon: 0.4,
  });
  n.suong(HAT + 2, { y: 90, day: 8, mau: 0xfff0dc, dac: 0.5 });
  n.nui(HAT + 3, { y: 110, cao: 20, buoc: 34, mau: P.nuiGan, chan: P.doi, nhon: 0.1 });
  // bờ bên kia: dải đồi thấp + thị trấn
  for (let x = 0; x < W; x++)
    for (let y = 108; y < MAT_NUOC; y++) n.set(x, y, y < 110 ? P.doiSang : P.doi);
  const r = rng(HAT + 4);
  let x = 46;
  while (x < 230) {
    const rong = 12 + Math.floor(r() * 8);
    nha(n, x, 116 + Math.floor(r() * 3), rong, 7 + Math.floor(r() * 4), r() < 0.6);
    x += rong + 4 + Math.floor(r() * 4);
  }
  // bờ sông kè đá
  n.chunhat(0, MAT_NUOC - 3, W, 3, 0x8a8070);
  n.chunhat(0, MAT_NUOC - 3, W, 1, 0xc0b498);
  n.nuoc(HAT + 5, { y0: MAT_NUOC, mau: P.nuoc, tron: 0.42, gon: 0xffffff, soGon: 40 });
  // bờ gần + cỏ
  for (let xx = 0; xx < W; xx++) {
    const top = Math.round(166 + Math.sin(xx * 0.05) * 3);
    for (let y = top; y < H; y++) n.set(xx, y, y === top ? P.doiSang : P.doi);
  }
  // thuyền nhỏ mui tre trên sông, đèn lồng ở mũi (vẽ sau nước: nằm trên mặt nước)
  n.da(
    [
      [150, 140],
      [186, 140],
      [181, 145],
      [155, 145],
    ],
    0x3a2418,
  );
  n.chunhat(152, 140, 32, 1, 0x7a4a2a);
  n.da(
    [
      [160, 140],
      [162, 133],
      [174, 133],
      [176, 140],
    ],
    0x8a7040,
  );
  n.chunhat(162, 133, 12, 1, 0xc0a060);
  n.chunhat(186, 135, 1, 5, 0x3a2418);
  n.chunhat(185, 136, 3, 3, 0xe85a3a);
  for (let k = 0; k < 4; k++) n.phu(186 + (k % 2), 147 + k * 2, 0xffb060, 0.45 - k * 0.08);
  cayDao(n, HAT + 6, 14, 170, 58, 0.4);
  cayDao(n, HAT + 7, 248, 172, 50, -0.5);
  // cánh đào bay
  const rr = rng(HAT + 8);
  for (let i = 0; i < 26; i++) n.set(rr() * W, 40 + rr() * 120, rr() < 0.5 ? P.daoSang : P.dao);
  n.gonMau(12);
  return n.s;
}
