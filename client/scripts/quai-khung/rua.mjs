// Thạch Quy (Q-05), 48x48, bảy động tác. Rùa đá: mai vòm ghép phiến đá có rêu và mầm đá nhọn, cổ thụt ra thụt vào, chân trụ. Động tác riêng: THU MAI.
// Xương riêng của rùa: mai CỨNG (chỉ dời và nghiêng, không co giãn), cổ + chân rút được vào trong mai.
import { bam, tong, tron, Tranh } from "../so-sanh-opus-56/net.mjs";
import { he, lop } from "./bon-chan.mjs";
import { buocChan, khop, lerp } from "./dong-tac.mjs";

const DA = [0x20261f, 0x363f34, 0x515c4a, 0x6f7b62, 0x909b7e, 0xb3bb9b, 0xd6dabd];
const REU = [0x274a22, 0x3d6b28, 0x5c9432, 0x86bd45, 0xb6de6c];
const THIT = [0x2b2c22, 0x474834, 0x68694a, 0x8b8a62, 0xada97e, 0xcfc9a0];
const VIEN = 0x10140f;
const sin = (t) => Math.sin(t * 2 * Math.PI);
const cos = (t) => Math.cos(t * 2 * Math.PI);

export const SO_DO = {
  dat: 39.4,
  mai: [20.5, 29], // giữa vành mai lúc đứng
  chan: [30.4, 11.4, 27.2, 14.6], // bàn chân [trước gần, sau gần, trước xa, sau xa]
  goc: [9, -8.4, 7, -6.4], // gốc chân so với giữa mai
  saiDi: 6,
  saiChay: 8,
};
/** Nhịp chân của từng động tác lặp: `tru` = phần chu kì chạm đất, `sai` = quãng bàn chân lùi khi chạm. */
export const BUOC = {
  di: { tru: 0.7, sai: SO_DO.saiDi },
  chay: { tru: 0.5, sai: SO_DO.saiChay },
};

const nghi = () => ({
  x: 0,
  y: 0,
  nghieng: 0,
  vuon: 0, // cổ vươn thêm (px)
  co: 0.3, // góc cổ
  dau: 0, // góc đầu
  ham: 0,
  mat: 1,
  duoi: 0,
  rut: 0, // 0 thò hết, 1 rút kín
  linh: 0, // khe mai phát sáng
  nut: 0, // mai nứt
  bui: 0,
  chan: [0, 1, 2, 3].map(() => ({ x: 0, y: 0, cham: true })),
});
const cung = (xs, ys = [0, 0, 0, 0]) => xs.map((x, i) => ({ x, y: ys[i], cham: ys[i] === 0 }));

const BANG = {
  // rụt cổ lấy đà -> gồng -> cổ bật thẳng, mỏ há -> sập mỏ, thân chúi -> ghì xuống -> thu về
  danh: [
    { x: -1, y: 0.6, vuon: -2.6, co: 0.5, dau: -0.1, chan: cung([0, 0, 0, 0]) },
    { x: -2.2, y: 1.6, nghieng: 0.07, vuon: -4.4, co: 0.55, dau: 0.1, ham: 0.35, duoi: 0.4 },
    {
      x: -1.6,
      y: -0.6,
      nghieng: 0.09,
      vuon: 3.6,
      co: 0.34,
      dau: 0.16,
      ham: 1,
      duoi: 0.7,
      chan: cung([1.6, -1, 1, -0.6], [2.4, 0, 0, 0]),
    },
    {
      x: -1,
      y: 1,
      nghieng: -0.07,
      vuon: 3.4,
      co: -0.12,
      dau: -0.3,
      ham: 0.12,
      duoi: 0.4,
      bui: 1,
      chan: cung([2, -1, 1.2, -0.6]),
    },
    { x: -0.6, y: 1.4, nghieng: -0.05, vuon: 1, co: -0.05, dau: -0.1, ham: 0.4, bui: 0.5 },
    { x: -0.2, y: 0.4, vuon: -0.6, co: 0.2 },
  ],
  trung: [
    { x: -2.4, y: 0.4, nghieng: 0.13, vuon: -2, co: 0.8, dau: 0.5, ham: 0.9, mat: 0, duoi: -0.5 },
    { x: -2.8, y: 2, nghieng: 0.03, vuon: -4.6, co: 0.2, dau: -0.1, ham: 0.2, mat: 0, duoi: -0.8 },
    { x: -1, y: 1, vuon: -2.4, co: 0.25, duoi: -0.3 },
  ],
  // ngẩng kêu -> khuỵu chân trước -> khuỵu chân sau -> mai đập đất, nứt -> đầu gục -> nằm yên
  chet: [
    {
      x: -1,
      y: -0.4,
      nghieng: 0.12,
      vuon: 1,
      co: 0.9,
      dau: 0.5,
      ham: 1,
      mat: 0,
      chan: cung([1, 0, 0.6, 0], [1.6, 0, 0, 0]),
    },
    {
      x: -0.6,
      y: 2.8,
      nghieng: -0.14,
      vuon: 1,
      co: 0.1,
      dau: -0.2,
      ham: 0.6,
      mat: 0,
      nut: 0.4,
      chan: cung([2, 0, 2.4, 0]),
    },
    {
      x: -0.8,
      y: 5,
      nghieng: 0.07,
      vuon: 1.6,
      co: 0,
      dau: -0.15,
      ham: 0.5,
      mat: 0,
      nut: 0.7,
      chan: cung([3, -2, 3.4, -1.6]),
    },
    {
      x: -1,
      y: 6.4,
      vuon: 2,
      co: -0.25,
      dau: -0.2,
      ham: 0.4,
      mat: 0,
      nut: 1,
      bui: 1,
      duoi: -0.6,
      chan: cung([4, -3, 4.2, -2.6]),
    },
    {
      x: -1,
      y: 6.7,
      vuon: 2.4,
      co: -0.62,
      dau: 0.06,
      ham: 0.3,
      mat: 0,
      nut: 1,
      bui: 0.5,
      duoi: -0.8,
      chan: cung([4.4, -3.4, 4.6, -3]),
    },
    {
      x: -1,
      y: 6.9,
      vuon: 2.6,
      co: -0.7,
      dau: 0,
      ham: 0.12,
      mat: 0,
      nut: 1,
      duoi: -0.9,
      chan: cung([4.4, -3.4, 4.6, -3]),
    },
  ],
  // thu mai: rụt đầu -> rút chân -> mai chạm đất -> khe đá sáng linh khí -> tắt dần -> thò ra
  rieng: [
    { y: 1.4, vuon: -4, co: 0.2, rut: 0.15, mat: 0, duoi: -0.4 },
    { y: 4, vuon: -6, co: 0.1, rut: 0.6, mat: 0, duoi: -1 },
    { y: 6.6, rut: 1, bui: 1, linh: 0.35 },
    { y: 6.6, rut: 1, bui: 0.5, linh: 1 },
    { y: 6.6, rut: 1, linh: 0.6 },
    { y: 3, vuon: -5, co: 0.15, rut: 0.45, linh: 0.2, duoi: -0.6 },
  ],
};

export function tuTheRua(id, k) {
  const p = nghi();
  if (id === "tho") {
    const t = k / 4;
    p.y = -0.45 * (1 - cos(t));
    p.vuon = 0.7 * sin(t);
    p.co += 0.07 * cos(t);
    p.duoi = 0.35 * sin(t);
    p.mat = k % 4 === 3 ? 0 : 1;
    return p;
  }
  if (id === "di") {
    const t = k / 8;
    p.chan = [0.25, 0, 0.75, 0.5].map((f) => buocChan(t - f, BUOC.di.tru, BUOC.di.sai, 2.4));
    p.y = -0.5 * cos(t * 2);
    p.nghieng = 0.035 * sin(t * 2);
    p.vuon = 0.6 + 1.1 * sin(t * 2 + 0.2);
    p.co += 0.05 * cos(t * 2);
    p.duoi = 0.5 * sin(t);
    return p;
  }
  if (id === "chay") {
    const t = k / 6;
    p.chan = [0.5, 0, 0, 0.5].map((f) => buocChan(t - f, BUOC.chay.tru, BUOC.chay.sai, 3.6));
    p.x = -0.8;
    p.y = -0.8 - 1.1 * cos(t * 2 + 0.1);
    p.nghieng = 0.055 * sin(t);
    p.vuon = 2.2;
    p.co = 0.12 + 0.08 * sin(t * 2);
    p.ham = 0.3;
    p.duoi = 0.6 + 0.3 * sin(t);
    p.bui = 0.3 + 0.3 * (k % 3 === 0 ? 1 : 0);
    return p;
  }
  return { ...p, ...BANG[id][k] };
}

export function xuongRua(id, k) {
  const p = tuTheRua(id, k);
  const mai = [SO_DO.mai[0] + p.x, SO_DO.mai[1] + p.y];
  const M = he(mai, p.nghieng);
  const chan = p.chan.map((f, i) => {
    const xa = i >= 2;
    const goc = M(SO_DO.goc[i], 1.5);
    // chân chạm đất bám đất, không trôi theo thân
    const bx = lerp(SO_DO.chan[i] + f.x, goc[0], p.rut);
    const by = lerp(SO_DO.dat - f.y - (xa ? 0.8 : 0), goc[1] + 1, p.rut);
    const gap = khop(goc[0], goc[1], bx, by - 2, 4.6, 4.6, i % 2 === 0 ? 1 : -1);
    gap[1] = Math.min(gap[1], SO_DO.dat - 2.6);
    return { goc, gap, ban: [bx, by], cham: f.cham };
  });
  const co0 = M(9.5, -1.6);
  const dai = 8.2 + p.vuon - p.rut * 9;
  const g = p.co + p.nghieng;
  const dau = [co0[0] + Math.cos(g) * dai, co0[1] - Math.sin(g) * dai];
  dau[1] = Math.min(dau[1], SO_DO.dat - 3.4);
  return { p, mai, M, chan, co0, dau, gocDau: p.dau + g * 0.35 };
}

/** Tâm các phiến mai (hệ toạ độ mai): khe là chỗ hai tâm gần nhất cách đều. */
const PHIEN = [
  [-8.6, -5],
  [0.2, -5.6],
  [8.8, -4.8],
  [-5, -12],
  [4, -12.4],
  [-14, 0],
  [14.4, 0],
];
const RX = 14.8;
const RY = 15.4;
const NUT = [
  [-3, -15],
  [-1.5, -11],
  [-4, -8],
  [-1, -5],
  [-2.6, -1],
];

function veChan(v, c, toi, rut) {
  if (rut > 0.9) return;
  v.khoi(
    [
      [...c.goc, 3.2, ...c.gap, 2.9],
      [...c.gap, 2.8, c.ban[0], c.ban[1] - 1.9, 2.5],
      [c.ban[0] - 0.6, c.ban[1] - 1.1, 1.5, c.ban[0] + 1.7, c.ban[1] - 1.1, 1.5],
    ],
    (x, y, s) => {
      if (y > SO_DO.dat + 0.6) return null;
      // vảy da: chấm sẫm so le theo chân
      const vay = (Math.round(x - c.ban[0]) + 2 * Math.round(y - c.ban[1])) % 4 === 0 ? 0.13 : 0;
      return tong(THIT, s * 0.82 + 0.06 - toi - vay);
    },
    { dinh: 0.5, day: 3 },
  );
  for (const dx of [0, 2])
    v.px(c.ban[0] + dx + 0.4, c.ban[1] - 0.6, toi > 0.15 ? THIT[3] : 0xeee6c6);
}

/** Toạ độ mai của tâm một điểm ảnh. */
const vaoMai = ({ p, mai }, a, b) => {
  const dx = a + 0.5 - mai[0];
  const dy = b + 0.5 - mai[1];
  const c = Math.cos(p.nghieng);
  const s = Math.sin(p.nghieng);
  return [dx * c - dy * s, dx * s + dy * c];
};
const trongMai = (x, a, b) => {
  const [u, w] = vaoMai(x, a, b);
  return w <= 0 ? (u / RX) ** 2 + (w / RY) ** 2 < 1 : w <= 3.4 && Math.abs(u) < 15.6;
};

function veMai(v, x) {
  const { p } = x;
  for (let b = 0; b < v.h; b++)
    for (let a = 0; a < v.w; a++) {
      const [u, w] = vaoMai(x, a, b);
      // vành mai: dải phiến nhỏ hơi loe
      if (w > -0.2 && w <= 3.4 && Math.abs(u) < 15.6 - Math.max(0, w - 2) * 1.4) {
        const o = (((u + 17) % 4.4) + 4.4) % 4.4;
        const l =
          0.62 - u * 0.012 - (w > 2.2 ? 0.26 : 0) + (w < 0.9 ? 0.16 : 0) - (o < 1 ? 0.3 : 0);
        v.px(a, b, tong(DA, l));
        continue;
      }
      if (w > 0 || (u / RX) ** 2 + (w / RY) ** 2 >= 1) continue;
      let d1 = 1e9;
      let d2 = 1e9;
      let n = 0;
      PHIEN.forEach(([pu, pw], i) => {
        const d = Math.hypot(u - pu, w - pw);
        if (d < d1) {
          d2 = d1;
          d1 = d;
          n = i;
        } else if (d < d2) d2 = d;
      });
      // sáng: vòm chung + vát riêng từng phiến (mép trên-trái sáng, dưới-phải tối)
      const nx = u / RX;
      const ny = w / RY;
      const vat = -((u - PHIEN[n][0]) * 0.5 + (w - PHIEN[n][1]) * 0.7) * 0.034;
      const hat = (bam(Math.round(u), Math.round(w), 3) - 0.5) * 0.1;
      let l = 0.42 - nx * 0.26 - ny * 0.24 + vat + hat + (bam(n, 7) - 0.5) * 0.08;
      const khe = d2 - d1 < 1.15;
      if (khe) l = 0.1;
      let m = tong(DA, l);
      if (khe && p.linh > 0) m = tron(m, p.linh > 0.8 ? 0xd8ff8a : 0x7cd040, 0.35 + p.linh * 0.6);
      else if (p.linh > 0.5 && d2 - d1 < 2.6) m = tron(m, 0x9ad65a, 0.35 * p.linh);
      // rêu: phủ chóp, rủ thành dải dài ngắn không đều theo cột
      const cot = Math.round(u / 1.6);
      const ru = -11.4 + bam(cot, 21) * 6.4 - Math.abs(u + 2) * 0.12 + (u > 7 ? -4 : 0);
      if (w < ru && !(khe && w > -10))
        m = tong(REU, 0.62 - nx * 0.3 - (w > ru - 1.3 ? 0.34 : 0) + hat * 2.4);
      else if (Math.hypot(u + 11, (w + 3.4) * 1.3) < 2.2)
        m = tong(REU, 0.55 - (u + 11) * 0.14 + hat * 2);
      v.px(a, b, m);
    }
  // mầm đá nhọn trên sống mai
  const T = (pts) => pts.map(([u, w]) => x.M(u, w));
  for (const [u, w, cao, r] of [
    [-7.5, -12.6, 3.6, 1.9],
    [0.5, -14.8, 3.4, 2],
    [7.6, -12.4, 3, 1.7],
  ]) {
    v.da(
      T([
        [u - r, w + 1],
        [u - 0.7, w - cao],
        [u + r, w + 1],
      ]),
      DA[3],
    );
    v.da(
      T([
        [u - r, w + 1],
        [u - 0.7, w - cao],
        [u - 0.2, w + 1],
      ]),
      DA[5],
    );
  }
  if (p.nut > 0) {
    const n = Math.max(2, Math.round(p.nut * NUT.length));
    v.net(T(NUT.slice(0, n)), 0x0d100c);
    if (p.nut > 0.6) {
      v.net(
        T([
          [-1.5, -11],
          [3, -9.4],
          [5, -6],
        ]),
        0x0d100c,
      );
      v.net(
        T([
          [-1, -5],
          [2.6, -3.2],
        ]),
        0x0d100c,
      );
    }
  }
}

export function veRua(id, k) {
  const v = new Tranh(48, 48);
  const x = xuongRua(id, k);
  const { p, M, chan, co0, dau } = x;
  lop(v, (t) => veChan(t, chan[3], 0.24, p.rut), { dam: 0 });
  lop(v, (t) => veChan(t, chan[2], 0.24, p.rut), { dam: 0 });
  // đuôi ngắn, vểnh / cụp
  if (p.rut < 0.5) {
    const g = Math.PI + 0.35 - p.duoi * 0.6;
    const d0 = M(-13, 2.4);
    const d1 = [d0[0] + Math.cos(g) * 4.4, Math.min(d0[1] - Math.sin(g) * 4.4, SO_DO.dat - 0.8)];
    d1[0] = Math.max(d1[0], 2.6);
    v.khoi([[...d0, 2, ...d1, 0.6]], (a, b, s) => tong(THIT, s * 0.75), { dinh: 0.4, day: 2 });
  }
  // yếm
  lop(v, (t) =>
    t.khoi([[...M(-9, 3), 2.6, ...M(10, 3), 2.6]], (a, b, s) => tong(THIT, s * 0.6 + 0.12), {
      dinh: 0.5,
      day: 2.4,
    }),
  );
  lop(v, (t) => veChan(t, chan[1], 0, p.rut));

  // cổ có nếp + đầu
  const D = he(dau, x.gocDau);
  if (p.rut < 0.8) {
    const dx = dau[0] - co0[0];
    const dy = dau[1] - co0[1];
    const L = Math.hypot(dx, dy) || 1;
    lop(v, (t) =>
      t.khoi(
        [[...co0, 3.5, ...D(-1, 0.4), 2.7]],
        (a, b, s) => {
          const doc = ((a - co0[0]) * dx + (b - co0[1]) * dy) / L;
          return tong(THIT, s * 0.8 - (Math.round(doc) % 3 === 0 ? 0.16 : 0));
        },
        { dinh: 0.4, day: 3 },
      ),
    );
    lop(v, (t) => {
      const h = p.ham * 0.62;
      const H = (a, b) =>
        D(
          -1 + (a + 1) * Math.cos(h) - (b - 1.4) * Math.sin(h),
          1.4 + (a + 1) * Math.sin(h) + (b - 1.4) * Math.cos(h),
        );
      if (p.ham > 0.25) t.da([D(-0.5, 1), D(4.6, 1), H(4.4, 1.8), H(-0.5, 2)], 0x8a2f34);
      t.khoi([[...H(-0.8, 2), 1.5, ...H(3.8, 2.1), 1]], (a, b, s) => tong(THIT, s * 0.6 + 0.22), {
        dinh: 0.4,
        day: 1.8,
      });
      t.khoi(
        [
          [...D(-0.8, -0.4), 3.5],
          [...D(1, 0), 2.7, ...D(4, 0.4), 1.7],
          [...D(4.9, 0.9), 1.1], // mỏ quặp
        ],
        (a, b, s) => tong(THIT, s * 0.86 + 0.08),
        { dinh: 0.5, day: 3.2 },
      );
      // mảng đá trên trán
      const tran = (q) => q.map(([a, b]) => D(a, b));
      t.da(
        tran([
          [-4, -2],
          [-2.4, -4.7],
          [0.9, -4.3],
          [2.6, -2.2],
          [0, -1.6],
        ]),
        DA[3],
      );
      t.da(
        tran([
          [-3.4, -2.7],
          [-2.2, -4.5],
          [0.6, -4.1],
          [-0.6, -3],
        ]),
        DA[5],
      );
    });
  }
  lop(v, (t) => veChan(t, chan[0], 0, p.rut));
  lop(v, (t) => veMai(t, x), { dam: 0.7 });
  v.vien(VIEN, { sang: 0.74, khuat: 0.92 });

  if (p.rut < 0.6) {
    // nét mặt chỉ vẽ ở phần đầu còn thò ra ngoài mai
    const cham = (a, b, c) => {
      const [x0, y0] = D(a, b).map(Math.floor);
      if (!trongMai(x, x0, y0)) v.px(x0, y0, c);
    };
    if (p.mat) {
      cham(1.2, -1.2, THIT[0]);
      cham(2.3, -1.1, THIT[0]);
      cham(2.4, 0, 0x1c1408);
      cham(1.5, 0, 0xffc93a);
    } else {
      cham(1.4, 0, THIT[0]);
      cham(2.4, 0.1, THIT[0]);
    }
    cham(5, 0, THIT[0]);
    if (p.ham <= 0.25) for (const a of [2.4, 3.6, 4.6]) cham(a, 1.7, THIT[1]);
  }
  // bụi đất hai bên, khi dậm / đập đất
  if (p.bui > 0)
    for (let i = 0; i < 12; i++) {
      const ben = i % 2 ? 1 : -1;
      const xa = 12 + bam(i, k % 6, 31) * 7;
      v.phu(20 + ben * xa, SO_DO.dat - bam(i, k % 6, 33) * 5 * p.bui, 0xb9ad86, 0.35 + 0.4 * p.bui);
    }
  v.bong(21 + p.x, 40.2, 18, 2.4, 76);
  return v.s;
}

export const RUA = {
  ma: "Q-05",
  w: 48,
  h: 48,
  rieng: "Thu mai",
  chu_thich:
    "Thạch Quy 48x48, 39 khung: thở, đi, chạy, bật cổ cắn, trúng đòn, chết (mai nứt), thu mai; mai ghép phiến đá phủ rêu, mầm đá nhọn, mỏ quặp",
  ngay: "2026-12-24",
  soDo: SO_DO,
  buoc: BUOC,
  xuong: xuongRua,
  dinh: { dung: 0.3, nam: 0.34 }, // mai cứng không xẹp: chết thì mai hạ sát đất
  ve: veRua,
};
