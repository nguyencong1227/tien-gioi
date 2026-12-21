// NEN-12: nền ĐẤU TRƯỜNG CHẶN ĐƯỜNG tự làm (mục 52), 320x180, dựng bằng bộ khung `khung.mjs` (#2379, lô 2).
// Cảnh: đèo núi hoang lúc hoàng hôn; đường đất uốn từ tiền cảnh vào khe núi xa; giữa thẻ là bãi đất trống (chỗ đánh); hai bên đường:
// cột cờ cắm nghiêng với cờ đỏ rách (không chữ), cột đá mốc đường, xe hàng lật có bánh gãy, đá tảng, cỏ dại lay gió, cây khô; quạ bay.
// Không chữ, không người.
import { bayer, mix, Nen, rng } from "./khung.mjs";
import { cayChet } from "./the-am-suong.mjs";

export const W = 320;
export const H = 180;
const HAT = 2026122112;

const P = {
  troi0: 0x3a2a4a,
  troi1: 0x9a4a4a,
  troi2: 0xf0a060,
  troi3: 0xffd090,
  mat: 0xfff0c0,
  nuiXa: 0x7a5a6a,
  nuiGiua: 0x5a3e4e,
  nuiGan: 0x3a2a34,
  dat: 0x8a6a4a,
  datSang: 0xb08a5a,
  datToi: 0x5a4232,
  co: 0x6e6a3a,
  coSang: 0xb09a50,
  coToi: 0x403a26,
  go: 0x5a3a24,
  goSang: 0x8a5a34,
  vai: 0xb02a24,
  vaiSang: 0xe04a34,
  vaiToi: 0x6a1418,
  da: 0x6a6070,
  daSang: 0x9a90a0,
  daToi: 0x3a3440,
  den: 0x1a1218,
};

/** Cột cờ cắm nghiêng: cán gỗ, lá cờ đỏ rủ theo gió có mép rách răng cưa và lỗ thủng. */
function cotCo(n, seed, x, y, cao, nghieng, huongGio) {
  const r = rng(seed);
  let tx = x;
  let ty = y;
  for (let i = 0; i < cao; i++) {
    tx = x + nghieng * i;
    ty = y - i;
    n.set(tx, ty, P.go);
    n.set(tx + 1, ty, i % 3 ? P.goSang : P.go);
  }
  // lá cờ: dải đứng treo từ đỉnh, bay theo gió (sóng), đuôi rách
  const dai = Math.round(cao * 0.45);
  const rong = Math.round(cao * 0.22);
  for (let j = 0; j < dai; j++) {
    const song = Math.sin(j * 0.35 + r() * 0.3) * 1.5;
    const rach = j > dai * 0.6 ? Math.floor(r() * 4) : 0;
    for (let k = 0; k < rong - rach; k++) {
      const px = tx + 2 + huongGio * k + song * (k / rong);
      const py = ty + j + k * 0.15;
      if (r() < 0.03 && j > 3) continue; // lỗ thủng
      const c = k < 2 ? P.vaiSang : (j + k) % 7 === 0 ? P.vaiToi : P.vai;
      n.set(px, py, c);
    }
  }
}

/** Cột đá mốc đường: khối đứng đầu vát, mặt trái sáng, có rêu chân. */
function cotDa(n, x, y, cao, rong) {
  for (let yy = 0; yy < cao; yy++)
    for (let xx = 0; xx < rong; xx++) {
      const vat = yy < 3 && (xx < 3 - yy || xx > rong - 4 + yy);
      if (vat) continue;
      const c =
        xx === 0 || yy === 0
          ? P.den
          : xx < rong * 0.4
            ? P.daSang
            : xx === rong - 1
              ? P.daToi
              : P.da;
      n.set(x + xx, y - cao + yy, c);
    }
  for (let xx = -1; xx <= rong; xx++) n.set(x + xx, y - 1, P.coToi);
}

/** Xe hàng lật: thùng gỗ nghiêng, một bánh xe gãy nan dựng đứng, bao hàng đổ. */
function xeLat(n, x, y) {
  n.da(
    [
      [x, y - 4],
      [x + 26, y - 12],
      [x + 30, y - 2],
      [x + 4, y + 4],
    ],
    (px, py) => ((px + py * 2) % 6 === 0 ? P.go : P.goSang),
  );
  for (let t = 0; t <= 30; t += 0.5) n.set(x + t * 0.87, y - 4 - t * 0.27, P.den);
  // bánh xe
  const bx = x + 34;
  const by = y - 9;
  for (let g = 0; g < Math.PI * 2; g += 0.04) {
    n.set(bx + Math.cos(g) * 8, by + Math.sin(g) * 8, P.go);
    n.set(bx + Math.cos(g) * 7, by + Math.sin(g) * 7, P.goSang);
  }
  for (let k = 0; k < 6; k++) {
    if (k === 2) continue; // nan gãy
    const g = (k / 6) * Math.PI * 2;
    for (let t = 0; t < 7; t++) n.set(bx + Math.cos(g) * t, by + Math.sin(g) * t, P.go);
  }
  n.chunhat(bx - 1, by - 1, 3, 3, P.den);
  // bao hàng đổ
  for (const [sx, sy] of [
    [x - 6, y + 2],
    [x - 12, y + 4],
  ])
    for (let yy = -3; yy <= 3; yy++)
      for (let xx = -5; xx <= 5; xx++)
        if ((xx * xx) / 25 + (yy * yy) / 9 <= 1)
          n.set(sx + xx, sy + yy, xx + yy < -2 ? 0xd8c090 : yy > 1 ? 0x8a7a5a : 0xb8a070);
}

/** Tảng đá nằm: khối tròn dẹt, sáng trên-trái. */
function tang(n, cx, cy, rx, ry) {
  for (let y = Math.floor(cy - ry - 1); y <= cy + ry + 1; y++)
    for (let x = Math.floor(cx - rx - 1); x <= cx + rx + 1; x++) {
      const dx = (x + 0.5 - cx) / rx;
      const dy = (y + 0.5 - cy) / ry;
      const d = dx * dx + dy * dy;
      if (d > 1) continue;
      const l = -dx * 0.6 - dy * 0.8;
      n.set(x, y, d > 0.85 ? P.den : l > 0.3 ? P.daSang : l < -0.4 ? P.daToi : P.da);
    }
}

/** Cỏ dại: các cọng nghiêng theo gió, đầu sáng. */
function co(n, seed, x0, x1, yFn, so, cao) {
  const r = rng(seed);
  for (let i = 0; i < so; i++) {
    const x = x0 + r() * (x1 - x0);
    const y = yFn(x);
    const h = cao * (0.5 + r() * 0.7);
    const ng = 0.25 + r() * 0.2;
    for (let k = 0; k < h; k++)
      n.set(x + k * ng * (k / h), y - k, k > h - 3 ? P.coSang : r() < 0.3 ? P.coToi : P.co);
  }
}

export function dauTruong() {
  const n = new Nen(W, H);
  const CHAN_TROI = 96;
  n.troi([
    [0, P.troi0],
    [0.25, P.troi1],
    [0.45, P.troi2],
    [0.55, P.troi3],
    [1, P.troi3],
  ]);
  // mặt trời sắp lặn trong khe núi, mây dải mỏng
  n.trang(166, 80, 9, { mau: P.mat, quang: P.troi3, quangR: 40, quangA: 0.6 });
  const rm = rng(HAT + 1);
  for (let i = 0; i < 7; i++) {
    const y = 18 + i * 9 + Math.floor(rm() * 4);
    const x0 = Math.floor(rm() * W);
    const dai = 40 + rm() * 80;
    for (let k = 0; k < dai; k++)
      if (bayer(x0 + k, y) < 0.7)
        n.phu(x0 + k, y + Math.round(Math.sin(k * 0.05) * 1), P.troi1, 0.5);
  }
  // ba lớp núi: xa (mờ tím), giữa, gần (khe núi chừa giữa cho đường)
  n.nui(HAT + 2, { y: CHAN_TROI, cao: 34, buoc: 40, mau: P.nuiXa, vien: P.troi3, nhon: 0.5 });
  n.suong(HAT + 3, { y: CHAN_TROI - 2, day: 8, mau: P.troi2, dac: 0.55 });
  n.nui(HAT + 4, {
    y: CHAN_TROI + 12,
    cao: 40,
    buoc: 50,
    mau: P.nuiGiua,
    vien: P.troi2,
    nhon: 0.4,
  });
  // vách gần hai bên (khe ở giữa)
  for (let x = 0; x < W; x++) {
    const t = Math.abs(x - 164) / 164;
    const top = Math.round(CHAN_TROI + 26 - t ** 1.6 * 70 + Math.sin(x * 0.19) * 2);
    for (let y = top; y < CHAN_TROI + 30; y++)
      n.set(
        x,
        y,
        y - top < 1 && x < 164
          ? P.troi2
          : mix(P.nuiGan, P.nuiGiua, Math.max(0, 1 - (y - top) / 20) * 0.3),
      );
  }
  // mặt đất: đồng cỏ khô, đường đất uốn từ khe núi (hẹp) ra tiền cảnh (rộng), bãi trống giữa
  const NEN = CHAN_TROI + 26;
  for (let y = NEN; y < H; y++) {
    const t = (y - NEN) / (H - NEN);
    const tam = 164 + Math.sin(t * 2.4 + 0.6) * 30 * t;
    const rongDuong = 4 + t * t * 110;
    for (let x = 0; x < W; x++) {
      const d = Math.abs(x - tam) / rongDuong;
      let c;
      if (d < 1) {
        c =
          d > 0.85
            ? P.datToi
            : bayer(x, y) < 0.12
              ? P.datToi
              : bayer(x + 2, y) > 0.9
                ? P.datSang
                : P.dat;
        // vệt bánh xe
        if (Math.abs(d - 0.45) < 0.05 && t > 0.2) c = P.datToi;
      } else c = bayer(x, y) < 0.2 + t * 0.1 ? P.coToi : (x * 3 + y) % 11 === 0 ? P.coSang : P.co;
      n.set(x, y, mix(c, P.troi2, Math.max(0, 0.35 - t) * 0.6));
    }
  }
  // cây khô trên vách hai bên
  cayChet(n, HAT + 5, 40, NEN + 2, 46, P.den, null);
  cayChet(n, HAT + 6, 292, NEN + 4, 40, P.den, null);
  // vật hai bên đường
  cotDa(n, 112, NEN + 22, 16, 7);
  cotDa(n, 214, NEN + 18, 12, 5);
  xeLat(n, 228, 158);
  tang(n, 60, 168, 22, 10);
  tang(n, 88, 150, 10, 6);
  tang(n, 286, 160, 16, 8);
  cotCo(n, HAT + 7, 30, 176, 70, 0.12, 1);
  cotCo(n, HAT + 8, 136, 136, 34, -0.05, 1);
  cotCo(n, HAT + 9, 270, 150, 46, -0.1, 1);
  co(n, HAT + 10, 0, 110, () => 180, 120, 14);
  co(n, HAT + 11, 214, W, () => 180, 110, 13);
  // quạ bay qua trời
  const rq = rng(HAT + 12);
  for (let i = 0; i < 5; i++) {
    const x = 70 + rq() * 200;
    const y = 30 + rq() * 40;
    const s = 2 + Math.floor(rq() * 2);
    for (let k = -s; k <= s; k++)
      n.set(x + k, y - Math.abs(k) * 0.5 + (Math.abs(k) === s ? 1 : 0), P.den);
  }
  n.gonMau(12);
  return n.s;
}
