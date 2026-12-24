// Hàn Giao Ấu (Q-25), 54x44: giao non, đầu to mắt tròn, hai mầm sừng, thân mảnh vảy xanh sẫm phủ sương, vây lụa mỏng dọc lưng, chót đuôi hình lá.
// Đánh: thu mình rồi lao cắn. Động tác riêng: HÀ SƯƠNG, ngẩng cổ hít vào rồi phả một luồng sương lạnh.
import { bam, tong, tron, Tranh } from "../so-sanh-opus-56/net.mjs";
import { theMoi } from "./xuong-nguoi.mjs";
import { bongGiao, veChanGiao, veDauGiao, veMatGiao, xuongGiao } from "./xuong-giao.mjs";
import { chanGai, toThan } from "./xuong-ran.mjs";

const W = 54;
const H = 44;
const XANH = [0x0c2440, 0x153c62, 0x215a88, 0x3280b0, 0x56a8d0, 0x94d4ec, 0xdcf6fc];
const BUNG = [0x5c8aa4, 0x92bccc, 0xc4e2e6, 0xf2fcfa];
const VAY = [0x2c9cb4, 0x6cd8e0, 0xc8fcf4];
const SUNG = [0x8a7c94, 0xd0c8d4, 0xfcf8fa];

const SO_DO = {
  rong: W,
  co_the: 0.86,
  dat: 38,
  hong: [19.4, 28.6],
  vai: [30.6, 27.6],
  dui: [5.4, 4.6],
  tay: [4.8, 4.4],
  co: [11, 0.82],
  ban: [2, 1.8],
  chan: [31.6, 18.4, 34.2, 21],
  saiDi: 7,
  saiChay: 11,
  nhac: 2.6,
  uon: 1.3,
  haToiDa: 6.6,
  dauSan: 32,
  coCong: 1,
  duoi: { dai: [4.4, 4.2, 4, 3.6, 3.2], goc: 0.1, cong: 0.3, song: 0.22 },
  r: { chot: 0.9, hong: 3.7, bung: 3.9, vai: 3.8, co: 2.7 },
  rieng: (k, chan) =>
    [
      { x: -0.6, y: 0.6, co_: 0.1, dau: 0.1, tho: 0.6, chan: chan([0, 0, 0, 0]) },
      {
        x: -1.6,
        y: 1.2,
        nghieng: 0.1,
        co_: 0.3,
        dau: 0.3,
        tho: 1.6,
        duoi: 0.3,
        chan: chan([0, 0, 0, 0]),
      },
      {
        x: -2,
        y: 1,
        nghieng: 0.16,
        co_: 0.36,
        dau: 0.36,
        tho: 2.4,
        duoi: 0.4,
        mat: 0,
        chan: chan([0, 0, 0, 0]),
      },
      {
        x: -1.8,
        y: 1.2,
        nghieng: -0.06,
        co_: -0.3,
        dau: 0.08,
        ham: 1,
        phun: 1,
        duoi: 0.2,
        chan: chan([1, -1, 1, -1]),
      },
      {
        x: -2,
        y: 1.4,
        nghieng: -0.08,
        co_: -0.36,
        dau: 0.04,
        ham: 1,
        phun: 2,
        duoi: 0.1,
        chan: chan([1, -1, 1, -1]),
      },
      { x: -0.8, y: 0.6, co_: -0.1, dau: 0, ham: 0.3, phun: 3, chan: chan([0, 0, 0, 0]) },
    ][k],
};

function ve(id, k) {
  const v = new Tranh(W, H);
  const x = xuongGiao(id, k, SO_DO);
  const { p, chan, diem, t } = x;
  const chet = id === "chet" ? x.k : 0;
  const CH = { R: XANH, vuot: [0x6c7c94, 0xb8ccd8, 0xf4fcff], r: 1.9 };
  veChanGiao(v, chan[2], { ...CH, truoc: true, toi: 0.24 });
  veChanGiao(v, chan[3], { ...CH, truoc: false, toi: 0.24 });
  const chu = toThan(v, x, ({ s, dai, ngang, sang, nz }) => {
    if (ngang > 0.46) return tong(BUNG, sang * 0.8 + 0.24 - (Math.round(dai) % 3 === 0 ? 0.2 : 0));
    const hang = Math.floor((ngang + 1) * 3);
    const o = (((dai + (hang % 2) * 1.5) % 3) + 3) % 3;
    const m = tong(
      XANH,
      sang * 0.86 + 0.05 - (o < 0.9 ? 0.14 : 0) + (o > 2.1 && nz > 0.7 ? 0.08 : 0),
    );
    // sương phủ sống lưng
    return ngang < -0.4 && bam(Math.round(dai), 7) > 0.55
      ? tron(m, XANH[6], 0.6)
      : s < 0.06
        ? VAY[0]
        : m;
  });
  // vây lưng: dải lụa mỏng, cao thấp theo sóng; chết thì rạp
  const dung = chet > 2 ? 0.35 : id === "chay" ? 0.75 : 1;
  const tong_ = diem.at(-1).dai;
  for (let d = 4; d < tong_ - 1; d += 0.6) {
    const g = chanGai(v, x, chu, d);
    if (!g) continue;
    const cao = (2.2 + 1.3 * Math.sin(d * 0.75 - t * 2 * Math.PI)) * dung * Math.min(1, d / 9);
    for (let j = 1.2; j < cao + 1.4; j += 0.6) {
      const [a, b] = [g.x + g.u[0] * j - g.t[0] * j * 0.6, g.y + g.u[1] * j - g.t[1] * j * 0.6];
      if (a > 1.5 && b > 1.5) v.px(a, b, VAY[j > cao + 0.4 ? 2 : Math.floor(d) % 4 === 0 ? 0 : 1]);
    }
  }
  // chót đuôi hình lá
  {
    const q = diem[0];
    const [ux, uy] = [-q.t[0], -q.t[1]];
    const L = (l, w) => [
      Math.max(2, q.x + ux * l - uy * w),
      Math.max(2, Math.min(SO_DO.dat, q.y + uy * l + ux * w)),
    ];
    v.da([L(-2.4, 0), L(1, 2.8), L(5.4, 0.4), L(1, -2.8)], VAY[1]);
    v.net([L(-2, 0), L(4.4, 0.2)], VAY[0]);
    v.px(...L(4.6, 0.4), VAY[2]);
  }
  veChanGiao(v, chan[1], { ...CH, truoc: false });
  veChanGiao(v, chan[0], { ...CH, truoc: true });
  const u = 4.5;
  const mom = 0.8;
  // mầm sừng ngắn cong ra sau
  const mam = (D, dx, toi) => {
    v.da([D(dx - 0.9, -3.2), D(dx - 3.6, -7.6), D(dx + 1.5, -3.6)], SUNG[toi]);
    v.net([D(dx + 0.9, -3.8), D(dx - 2.6, -7)], SUNG[toi + 1]);
  };
  const D = veDauGiao(v, x, {
    R: XANH,
    BUNG,
    u,
    mom,
    sau: (_, D) => mam(D, 1.8, 0),
    truoc: (_, D) => {
      mam(D, -1.2, 1);
      // vây má xoè như quạt, ba nan
      const xoe = 0.85 + 0.15 * Math.sin(t * 2 * Math.PI) + p.ham * 0.3;
      v.da(
        [
          D(-1.4, -1.6),
          D(-6.6 * xoe, -3.6),
          D(-5.2, -1),
          D(-7.4 * xoe, 0.6),
          D(-5, 1.6),
          D(-5.6 * xoe, 4),
          D(-1.4, 2.4),
        ],
        VAY[1],
      );
      for (const q of [-3, 0.5, 3.4]) v.net([D(-1.6, q * 0.4), D(-5.8 * xoe, q)], VAY[0]);
      for (const q of [-3.4, 0.6, 3.8]) v.px(...D(-6.2 * xoe, q), VAY[2]);
    },
  });
  v.vien(0x06101e, { sang: 0.74, khuat: 0.92 });
  veMatGiao(v, x, D, {
    R: XANH,
    u,
    mom,
    mat: [0xf0b030, 0xffec7c],
    rau: { dai: 5, mau: [VAY[2], VAY[0]] },
    dat: SO_DO.dat,
  });
  if (p.mat) v.px(...D(0.5 * u, -0.2 * u - 1).map(Math.floor), 0xffffff); // giao non mắt to
  const [mx, my] = D(2.2 * u * mom, 0.7 * u);
  if (p.phun) {
    // sương phả: luồng cụm khói từ miệng xuống đất rồi cuộn loang hai bên; mép cụm sẫm để nổi trên nền cỏ
    const cum = [];
    if (p.phun < 3)
      for (let i = 0; i < 5; i++) {
        const q = i / 4;
        cum.push([
          mx + q * 2.4 + (i % 2 ? 0.8 : -0.8),
          my + 1 + q * (SO_DO.dat - my - 3),
          1.2 + q * 1.5,
        ]);
      }
    const rong = [0, 5, 10, 13][p.phun];
    for (let i = 0; i < 6; i++) {
      const q = i / 5 - 0.8;
      cum.push([
        mx + 1 + q * rong * 1.7,
        SO_DO.dat - 1.4 - bam(i, p.phun) * 1.6,
        2.8 - Math.abs(q) * 0.9 - bam(i, 5) * (p.phun === 3 ? 1.2 : 0.3),
      ]);
    }
    // giữ trọn cụm trong khung: dồn vào trong thay vì để mép khung cắt thẳng
    for (const c of cum) c[0] = Math.min(c[0], W - 5 - c[2] - bam(Math.round(c[1]), 7) * 2);
    for (const lopMau of [0, 1])
      for (const [cx, cy, r] of cum)
        for (let b = Math.ceil(cy - r - 1); b <= cy + r + 1; b++)
          for (let a = Math.ceil(cx - r - 1); a <= cx + r + 1; a++) {
            const d = Math.hypot(a - cx, b - cy);
            if (a < 2 || a > W - 3 || b < 2 || b > SO_DO.dat || d > r + (lopMau ? 0 : 0.9))
              continue;
            const c = lopMau ? (b < cy - r * 0.2 ? 0xffffff : XANH[6]) : XANH[4];
            v.phu(a, b, c, (lopMau ? 0.94 : 0.8) * (p.phun === 3 ? 0.55 : 1));
          }
  } else if (chet < 3)
    for (let i = 0; i < 4; i++) {
      // hơi lạnh rơi khỏi thân
      const f = (t + i / 4) % 1;
      const [a, b] = [12 + i * 8 - f * 2, 33 + f * 5];
      if (!v.dac(Math.round(a), Math.round(b))) v.phu(a, b, XANH[6], 0.7 * (1 - f));
    }
  bongGiao(v, x, SO_DO.dat);
  return v.s;
}
export const HAN_GIAO_AU = {
  ma: "Q-25",
  the: theMoi("Q-25", "Hàn Giao Ấu", W, H),
  w: W,
  h: H,
  rieng: "Hà sương",
  chu_thich:
    "Hàn Giao Ấu 54x44, 39 khung: giao non thở, bò uốn lưng, chạy, thu mình lao cắn, trúng đòn, chết gục, ngẩng cổ hít rồi phả sương; vảy xanh phủ sương, vây lụa, mầm sừng, râu mảnh",
  ngay: "2026-12-24",
  soDo: SO_DO,
  xuong: (id, k) => xuongGiao(id, k, SO_DO),
  ve,
};
