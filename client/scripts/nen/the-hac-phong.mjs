// NEN-03: thẻ bản đồ HẮC PHONG CỐC tự làm, 270x180, dựng bằng bộ khung `khung.mjs` (#2379, lô 2).
// Cảnh: hẻm núi xám lam (màu `hac_phong` #8c93a6) dưới trời u ám; hai vách đá dựng hai bên, lối mòn đá vụn giữa hẻm dẫn vào sâu;
// tháp canh đá ĐỔ NÁT trên mỏm vách phải (đỉnh vỡ, lỗ cửa tối); gió tro thổi vệt chéo, quạ bay. Không chữ, không người.
import { bayer, mix, Nen, rng } from "./khung.mjs";

export const W = 270;
export const H = 180;
const HAT = 2026122103;

const P = {
  troi0: 0x4a4e60,
  troi1: 0x8c93a6,
  troi2: 0xb4b8c4,
  nuiXa: 0x6a7084,
  vach: 0x3a3e4c,
  vachSang: 0x7a8094,
  vachToi: 0x22242e,
  dat: 0x5a5a62,
  datSang: 0x8a8a90,
  thap: 0x5a5e6a,
  thapSang: 0x9aa0ac,
  tro: 0xc8ccd4,
};

/** Vách đá dựng: mép trong (`mep(y)` trả x) lởm chởm, mặt đá có vệt nứt ngang, mép sáng phía trong hẻm. `trai` = vách bên trái. */
function vachDa(n, seed, trai, mep) {
  const r = rng(seed);
  for (let y = 0; y < H; y++) {
    const xm = Math.round(mep(y));
    const [a, b] = trai ? [0, xm] : [xm, W - 1];
    for (let x = a; x <= b; x++) {
      const sau = trai ? xm - x : x - xm;
      let c = sau < 2 ? P.vachSang : sau < 5 ? mix(P.vachSang, P.vach, 0.6) : P.vach;
      if (sau > 22) c = mix(P.vach, P.vachToi, Math.min(1, (sau - 22) / 30));
      n.set(x, y, c);
    }
  }
  // tầng đá nghiêng: rãnh tối + gờ sáng ngay trên (đá phân lớp), dốc xuống phía trong hẻm
  for (let i = 0; i < 22; i++) {
    const y0 = Math.floor(r() * H);
    const xm = mep(y0);
    const dai = 10 + r() * 22;
    for (let k = 0; k < dai; k++) {
      const x = trai ? xm - 2 - k : xm + 2 + k;
      const y = y0 - Math.round(k * 0.3);
      n.set(x, y, P.vachToi);
      n.set(x, y - 1, mix(P.vach, P.vachSang, 0.45));
    }
  }
}

/** Tháp canh đá đổ nát: thân hình thang, đỉnh vỡ răng cưa, lỗ cửa / lỗ châu mai tối, vài khối đá rơi dưới chân. `x` = tâm, `y` = chân. */
function thapDoNat(n, x, y) {
  const cao = 40;
  for (let yy = 0; yy < cao; yy++) {
    const rong = 9 - yy * 0.06;
    // đỉnh vỡ: cắt răng cưa lệch về phải
    const vo = yy > cao - 16;
    for (let k = -rong; k <= rong; k++) {
      if (vo && k > -rong + 3 + (cao - yy) * 0.9 + Math.sin(yy * 2.1) * 1.5) continue;
      const c = k < -rong + 2 ? P.thapSang : k > rong - 3 ? mix(P.thap, P.vachToi, 0.5) : P.thap;
      n.set(
        x + k,
        y - yy,
        Math.floor(y - yy) % 5 === 0 && bayer(x + k, y - yy) < 0.5 ? mix(c, P.vachToi, 0.4) : c,
      );
    }
  }
  // lỗ cửa + hai lỗ châu mai
  n.chunhat(x - 2, y - 9, 4, 8, 0x14141c);
  n.chunhat(x - 5, y - 24, 2, 4, 0x14141c);
  n.chunhat(x + 2, y - 30, 2, 4, 0x14141c);
  // đá đổ
  for (const [dx, dy, r] of [
    [12, -1, 2],
    [16, 0, 1.5],
    [-12, 0, 1.6],
  ])
    n.trang(x + dx, y + dy, r, { mau: P.thap, quang: P.thap, quangR: r + 0.1, quangA: 0 });
}

/** Quạ bay: chữ M nhỏ đậm. */
function qua(n, x, y, nhip) {
  const c = 0x18181e;
  n.set(x, y, c);
  n.set(x - 1, y - 1 + nhip, c);
  n.set(x - 2, y - 1 + nhip, c);
  n.set(x - 3, y + nhip, c);
  n.set(x + 1, y - 1 + nhip, c);
  n.set(x + 2, y - 1 + nhip, c);
  n.set(x + 3, y + nhip, c);
}

export function theHacPhong() {
  const n = new Nen(W, H);
  n.troi([
    [0, P.troi0],
    [0.45, P.troi1],
    [0.7, P.troi2],
    [1, P.troi2],
  ]);
  // mây u ám dày ở trên
  n.may(HAT, {
    y: 30,
    day: 26,
    cao: 7,
    rong: 20,
    mau: 0x6a6e80,
    sang: 0x9aa0b0,
    bong: 0x4a4e60,
    phiaSang: -1,
  });
  n.nui(HAT + 1, {
    y: 120,
    cao: 56,
    buoc: 30,
    mau: P.nuiXa,
    vien: 0xa8aebc,
    chan: mix(P.nuiXa, P.vach, 0.4),
    nhon: 0.9,
  });
  n.suong(HAT + 2, { y: 110, day: 10, mau: 0xb8bcc8, dac: 0.55 });
  // nền hẻm: đất đá tối dần ra gần; lối mòn nhạt hẹp uốn lượn vào sâu
  for (let y = 116; y < H; y++) {
    const t = (y - 116) / (H - 116);
    for (let x = 0; x < W; x++) n.set(x, y, mix(mix(P.nuiXa, P.dat, 0.5), P.vachToi, t * 0.7));
    const giua = 136 + Math.sin(y * 0.09) * (4 + t * 14);
    const rong = 2 + t * 16;
    for (let x = Math.round(giua - rong); x <= giua + rong; x++)
      n.set(x, y, x <= giua - rong + 1 ? P.datSang : mix(P.dat, P.datSang, 0.35 - t * 0.2));
  }
  const r = rng(HAT + 3);
  for (let i = 0; i < 40; i++) {
    const y = 122 + Math.floor(r() * 56);
    const x = r() * W;
    n.set(x, y, P.vachToi);
    n.set(x, y - 1, P.datSang);
  }
  vachDa(
    n,
    HAT + 4,
    true,
    (y) =>
      70 -
      y * 0.05 +
      Math.sin(y * 0.13) * 6 +
      Math.sin(y * 0.41) * 2 +
      (y > 130 ? (y - 130) * 0.4 : 0),
  );
  vachDa(n, HAT + 5, false, (y) =>
    y < 40
      ? 196 + (40 - y) * 1.6
      : 196 + Math.sin(y * 0.11) * 6 + Math.sin(y * 0.37) * 2 - (y > 140 ? (y - 140) * 0.5 : 0),
  );
  // mỏm vách phải + tháp canh trên đỉnh
  thapDoNat(n, 230, 42);
  // gió tro: vệt chéo mảnh bán trong suốt
  const g = rng(HAT + 6);
  for (let i = 0; i < 40; i++) {
    const x = g() * W;
    const y = g() * H;
    const dai = 4 + g() * 10;
    for (let k = 0; k < dai; k++) n.phu(x + k, y + k * 0.35, P.tro, 0.35);
  }
  qua(n, 110, 50, 0);
  qua(n, 124, 44, 1);
  qua(n, 160, 58, 1);
  n.gonMau(12);
  return n.s;
}
