// Kim Lân Mãng (Q-60), 64x64, bảy động tác. Thần sông vảy vàng: vảy to có vành sáng, bờm vây đỏ lửa dọc lưng, râu dài bay; động tác riêng: DÂNG SÓNG.
import { bam, tong, Tranh } from "../so-sanh-opus-56/net.mjs";
import { he, lop } from "./bon-chan.mjs";
import { bongRan, chanGai, hamDuoi, phaCua, toThan, veLuoi, xuongRan } from "./xuong-ran.mjs";

const VANG = [0x3c1c0c, 0x743c10, 0xac6a18, 0xdc9c28, 0xf6c648, 0xffe888, 0xfffbd8];
const BUNG = [0x9a6a38, 0xd4a868, 0xf6dca4, 0xfff8dc];
const BOM = [0x6c1010, 0xb42418, 0xec4c24, 0xff9a4a];
const NUOC = [0x1c4c84, 0x2c78b8, 0x58b0e0, 0xb4e8fa, 0xffffff];
const VIEN = 0x1c0c08;

export const SO_DO = {
  co_the: 1.8,
  dat: 56.4,
  than: [6.6, 32],
  song: 18.6,
  bien: 3.8,
  dau: [40, 23.4],
  caoDau: 5.8,
  saiDi: 18.6,
  saiChay: 18.6,
  truDi: 1,
  truChay: 1,
  cuon: [27, 17, 7, 1.62],
  r: (s) => (s < 0.42 ? 1 + 5.7 * Math.sin((s / 0.42) * Math.PI * 0.5) : 6.7 - (s - 0.42) * 2.6),
  // chúi đầu lấy nước -> ngẩng dần, sóng dâng -> gầm, sóng cao nhất -> sóng đổ về trước -> rút
  rieng(k) {
    return [
      { dau: [-1, 3.6], goc: -0.14, song: 0.15, bom: 0.5 },
      { dau: [-2.6, 0], goc: 0.1, song: 0.45, bom: 0.8 },
      { dau: [-3, -2.8], goc: 0.24, song: 0.8, bom: 1.2, ham: 0.6 },
      { dau: [-1.6, -3], goc: 0.18, song: 1, bom: 1.4, ham: 1 },
      { dau: [0.4, -0.4], goc: -0.02, song: 0.7, bom: 1, ham: 0.5 },
      { dau: [-0.4, 0.2], song: 0.25, bom: 0.6 },
    ][k];
  },
};

export function veKimLanMang(id, k) {
  const v = new Tranh(64, 64);
  const x = xuongRan(id, k, SO_DO);
  const { p, dau, diem } = x;
  const t0 = phaCua(id, k);
  const lay = (i) => Math.sin((t0 + i * 0.17) * Math.PI * 2);
  const chu = toThan(
    v,
    x,
    ({ s, dai, bung, ngang, sang }) => {
      if (bung) return tong(BUNG, sang * 0.8 + 0.2 - (Math.round(dai) % 4 === 0 ? 0.28 : 0));
      // vảy lớn hình quạt so le: vành sáng, lòng sậm dần về gốc
      const hang = Math.floor((ngang + 1) * 2.6);
      const o = ((((dai + (hang % 2) * 2.4) % 4.8) + 4.8) % 4.8) / 4.8;
      return tong(
        VANG,
        sang * 0.84 + 0.02 + (o > 0.72 ? 0.14 : o < 0.2 ? -0.2 : 0) - (s < 0.08 ? 0.12 : 0),
      );
    },
    { ngua: p.ngua },
  );
  // bờm vây đỏ: từng ngọn lưỡi lửa, to dần về gáy, lay theo pha
  const dung = p.ngua > 0 ? 0 : (p.bom ?? (id === "danh" ? 0.9 : id === "chay" ? 0.45 : 0.6));
  const tongDai = diem.at(-1).dai;
  if (dung > 0)
    for (let d = tongDai * 0.3, i = 0; d < tongDai - 1; d += 4.2, i++) {
      const g = chanGai(v, x, chu, d);
      if (!g) continue;
      const cao = (2.4 + 4.4 * dung) * (0.3 + g.s * 0.8);
      const nga = 2.4 + (1.4 - dung) * 1.6 + lay(i) * 0.9;
      const N = (l, w) => [g.x + g.u[0] * l + g.t[0] * w, g.y + g.u[1] * l + g.t[1] * w];
      v.da(
        [N(0, -2.2), N(cao * 0.6, -nga * 0.9), N(cao + 1.6, -nga), N(cao * 0.55, 0.6), N(0, 2.2)],
        BOM[1],
      );
      v.da([N(0, -0.6), N(cao * 0.9, -nga * 0.8), N(0, 1.8)], BOM[2]);
      v.px(...N(cao * 0.45, -nga * 0.2).map(Math.floor), BOM[3]);
    }

  const D = he(dau, p.goc);
  const T = (q) => q.map(([a, b]) => D(a, b));
  // mào sau đầu: ba ngọn
  if (p.ngua < 0.5)
    for (const [i, a, b, l] of [
      [0, -4.6, -1.6, 6.4],
      [1, -3.2, -3.6, 6.8],
      [2, -0.6, -4.6, 5.4],
    ]) {
      const g = Math.PI + 0.55 + i * 0.36 - (1 - Math.min(1, dung)) * 0.2 + lay(i) * 0.08;
      const c = [
        a + Math.cos(g) * l * (0.7 + dung * 0.4),
        b + Math.sin(g) * l * (0.7 + dung * 0.4),
      ];
      v.da(T([[a - 1, b + 1.6], c, [a + 1.8, b]]), BOM[1]);
      v.da(T([[a, b + 0.8], c, [a + 1.8, b]]), BOM[2]);
    }
  lop(
    v,
    (t) => {
      const H = hamDuoi(D, -1.8, 2.2, p.ham * 0.7);
      if (p.ham > 0.25) {
        t.da([D(-1.8, 1), D(8.8, 1.4), H(8.4, 2.8), H(-1.8, 3.6)], 0x7a1420);
        t.da([D(0, 2.2), H(6, 2.2), H(0, 3.2)], 0xd85850);
      }
      t.khoi(
        [[...H(-1.4, 3.3), 2.1, ...H(6.8, 3.2), 1.4]],
        (a, b, s) => tong(BUNG, s * 0.75 + 0.18),
        {
          dinh: 0.4,
          day: 2.4,
        },
      );
      // đầu giao: sọ cao, sống mũi gồ, mõm vuông
      t.khoi(
        [
          [...D(-2.8, -0.8), 4.9, ...D(0.4, -1), 4.8],
          [...D(1, -0.2), 4, ...D(7, 0.2), 2.8],
          [...D(7.6, -1), 1.7],
        ],
        (a, b, s) => tong(VANG, s * 0.88 + 0.08),
        { dinh: 0.8, day: 5 },
      );
      t.da(
        T([
          [-0.4, -4.4],
          [5.2, -3],
          [5, -1.7],
          [0, -2.6],
        ]),
        VANG[5],
      );
      t.da(
        T([
          [-6.6, 0.2],
          [-1, -0.2],
          [-1.4, 1],
          [-5.8, 1.6],
        ]),
        VANG[2],
      );
    },
    { dam: 0.45 },
  );
  v.vien(VIEN, { sang: 0.72, khuat: 0.92 });

  const cham = (a, b, c) => v.px(...D(a, b).map(Math.floor), c);
  if (p.mat) {
    for (const [a, b, c] of [
      [1.8, -1.5, 0xffffff],
      [2.8, -1.4, 0x180808],
      [3.7, -1.3, 0xe83428],
      [2, -0.5, 0xe83428],
      [2.9, -0.4, 0x180808],
    ])
      cham(a, b, c);
  } else for (const a of [1.6, 2.6, 3.6]) cham(a, -0.8, VANG[0]);
  cham(8.6, -0.8, VANG[0]);
  if (p.ham > 0.25)
    for (const [a, b] of [
      [7.2, 2.8],
      [7.2, 3.7],
      [4.6, 2.9],
      [2.2, 2.8],
    ])
      cham(a, b, 0xfffbe8);
  else {
    v.net(
      T([
        [-0.4, 2.4],
        [4, 2.8],
        [9, 2.2],
      ]),
      VANG[0],
    );
    if (p.luoi > 0) veLuoi(v, D(10.6, 1.8), p.luoi > 0.7 ? 5 : 3, SO_DO.dat);
  }
  // râu dài từ mép: uốn theo pha; chết thì rũ
  for (const [i, sx, sy, n] of [
    [0, 8.2, 1.2, 13],
    [1, 5.4, 3.4, 9],
  ]) {
    let [a, b] = D(sx, sy);
    for (let j = 0; j < n; j++) {
      const t = j / n;
      const g =
        p.ngua > 0
          ? 1.4
          : 0.9 +
            1.1 * Math.sin((t * 0.9 - t0 + i * 0.3) * Math.PI * 2) -
            (id === "chay" ? -1.5 : 0);
      a += Math.cos(g);
      b = Math.min(b + Math.sin(g), SO_DO.dat);
      if (a > 1 && a < 62) v.px(Math.floor(a), Math.floor(b), j < n * 0.6 ? 0xfff0b0 : 0xe8a838);
    }
  }

  // sóng nước: ba đợt sóng nhọn đầu bạc dâng trước thân, bọt bắn
  if (p.song) {
    const S = p.song;
    for (let a = 2; a < 62; a++) {
      const nen = Math.sin((a / 60) * Math.PI) ** 0.5;
      const dinh =
        SO_DO.dat +
        1 -
        nen *
          (2.4 +
            S * 9 * (0.55 + 0.45 * Math.sin(a * 0.42 - k * 1.3)) +
            (a > 40 ? S * 5 * ((a - 40) / 22) : 0));
      for (let b = Math.ceil(dinh); b <= SO_DO.dat + 1; b++) {
        const sau = b - dinh;
        const c =
          sau < 1.2
            ? NUOC[4]
            : sau < 2.4
              ? NUOC[3]
              : tong(NUOC.slice(0, 3), 0.95 - sau * 0.09 + (bam(a >> 1, b, k) - 0.5) * 0.3);
        v.phu(a, b, c, sau < 2.4 ? 0.95 : 0.8);
      }
    }
    for (let i = 0; i < 18 * S; i++)
      v.phu(
        4 + bam(i, k, 71) * 56,
        SO_DO.dat - 8 - bam(i, k, 73) * 20 * S,
        i % 3 ? NUOC[3] : NUOC[4],
        0.8,
      );
  }
  bongRan(v, x, SO_DO.dat, 6);
  return v.s;
}

export const KIM_LAN_MANG = {
  ma: "Q-60",
  w: 64,
  h: 64,
  rieng: "Dâng sóng",
  chu_thich:
    "Kim Lân Mãng 64x64, 39 khung: thở, trườn, lao, phóng cắn, trúng đòn, chết lật bụng, gầm gọi sóng dâng; vảy vàng hình quạt, bờm vây đỏ lửa, râu dài bay",
  ngay: "2026-12-24",
  soDo: SO_DO,
  xuong: (id, k) => xuongRan(id, k, SO_DO),
  ve: veKimLanMang,
};
