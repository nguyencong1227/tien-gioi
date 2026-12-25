// Độc Thiềm (Q-06), 40x40, bảy động tác. Cóc độc tím: lưng sẫm đầy mụn sáng, mắt lồi, bìu cổ phồng xẹp; đánh bằng LƯỠI; động tác riêng: PHUN ĐỘC.
// Xương riêng của cóc: thân mềm (bẹt / phồng giữ đáy), chân sau gập chữ Z bật thẳng khi nhảy.
import { bam, tong, tron, Tranh } from "../so-sanh-opus-56/net.mjs";
import { lop } from "./bon-chan.mjs";
import { buocChan, khop, lerp } from "./dong-tac.mjs";

const DA = [0x1c1430, 0x2f2350, 0x463672, 0x634f96, 0x8570b6, 0xa995d2, 0xd0c2ea];
const BUNG = [0x4d5e3a, 0x77894c, 0xa3b566, 0xc9d88a, 0xe8efba];
const MUN = [0x2c7a2a, 0x59c23a, 0x9cf05a, 0xe8ffb8];
const VIEN = 0x0e0a1c;
const sin = (t) => Math.sin(t * 2 * Math.PI);
const cos = (t) => Math.cos(t * 2 * Math.PI);

export const SO_DO = {
  dat: 35.4,
  chan: [25.6, 11.6, 28, 14.4], // [trước gần, sau gần, trước xa, sau xa]
  saiDi: 5.5,
  saiChay: 7,
  truDi: 0.62, // phần chu kì bàn chân chạm đất
  truChay: 0.5,
};

const nghi = () => ({
  x: 0,
  y: 0,
  nghieng: 0, // dương = ngẩng
  bet: 0, // dương = thân bẹt xuống, âm = phồng cao
  biu: 0.25, // bìu cổ 0..1
  ham: 0,
  luoi: 0, // lưỡi phóng (px)
  mat: 1,
  mun: 0.5, // mụn sáng 0..1
  doc: 0, // làn độc 0..1
  guc: 0, // chết: chân xoãi, lưỡi thè
  chan: [0, 1, 2, 3].map(() => ({ x: 0, y: 0, cham: true })),
});
const cung = (xs, ys = [0, 0, 0, 0]) => xs.map((x, i) => ({ x, y: ys[i], cham: ys[i] === 0 }));

const BANG = {
  // thu mình -> há miệng -> lưỡi bắn hết cỡ -> quất lưỡi -> cuốn về, nuốt -> về thế ngồi
  danh: [
    { x: -1.6, y: 0.4, bet: 0.1, nghieng: -0.05, biu: 0.7 },
    { x: -1.8, y: 0.4, bet: 0.16, nghieng: 0.07, biu: 1, ham: 0.5, mun: 0.8 },
    { x: -1.5, bet: -0.03, nghieng: 0.05, biu: 0, ham: 1, luoi: 10.6, mun: 1 },
    { x: -2.2, y: 0.2, bet: 0.02, nghieng: -0.02, biu: 0, ham: 0.8, luoi: 8, mun: 0.9 },
    { x: -1.6, y: 0.3, bet: 0.08, biu: 0.5, ham: 0.3, luoi: 2.4, mat: 0 },
    { x: -0.6, bet: 0.03, biu: 0.9, mat: 0 },
  ],
  trung: [
    {
      x: -0.5,
      y: -1.4,
      bet: -0.06,
      nghieng: 0.2,
      biu: 0,
      ham: 0.8,
      mat: 0,
      mun: 0,
      chan: cung([1.4, 0.4, 1, 0.4], [3, 0, 2, 0]),
    },
    { x: -2.2, y: 0.4, bet: 0.24, nghieng: 0.02, biu: 0, ham: 0.3, mat: 0, mun: 0.1 },
    { x: -1, bet: 0.1, biu: 0.1, mun: 0.3 },
  ],
  // giật ngửa -> chúi -> bẹp dần, chân xoãi -> lưỡi thè -> mụn tắt, độc rỉ ra đất
  chet: [
    {
      x: -0.8,
      y: -1.6,
      bet: -0.05,
      nghieng: 0.2,
      biu: 0,
      ham: 1,
      mat: 0,
      mun: 1,
      chan: cung([1.4, 0.4, 1, 0.4], [3.4, 0, 2.6, 0]),
    },
    { x: -0.6, y: 0.4, bet: 0.16, nghieng: -0.13, biu: 0, ham: 0.6, mat: 0, mun: 0.8, guc: 0.25 },
    { x: -1, y: 0.4, bet: 0.34, nghieng: -0.06, biu: 0, ham: 0.4, mat: 0, mun: 0.6, guc: 0.55 },
    { x: -1.4, y: 0.4, bet: 0.46, biu: 0, ham: 0.3, mat: 0, mun: 0.35, guc: 0.8, doc: 0.2 },
    { x: -1.6, y: 0.4, bet: 0.54, biu: 0, ham: 0.25, mat: 0, mun: 0.15, guc: 1, doc: 0.4 },
    { x: -1.6, y: 0.4, bet: 0.58, biu: 0, ham: 0.2, mat: 0, mun: 0, guc: 1, doc: 0.25 },
  ],
  // hít căng -> phồng to, mụn rực -> phun làn độc -> độc toả -> tan -> xẹp về
  rieng: [
    { x: -0.6, bet: -0.05, biu: 0.7, nghieng: 0.04, mun: 0.7 },
    { x: -0.5, bet: -0.13, biu: 1, nghieng: 0.1, mun: 0.9, mat: 0 },
    { x: -0.3, bet: -0.17, biu: 1, nghieng: 0.12, mun: 1, mat: 0, doc: 0.35 },
    { x: -2.2, bet: 0.12, biu: 0, nghieng: -0.03, ham: 1, mun: 1, doc: 1 },
    { x: -1.8, bet: 0.16, biu: 0, ham: 0.5, mun: 0.5, doc: 0.8 },
    { x: -1, bet: 0.06, biu: 0.2, mun: 0.35, doc: 0.4 },
  ],
};

export function tuTheCoc(id, k) {
  const p = nghi();
  if (id === "tho") {
    const t = k / 4;
    p.biu = 0.5 - 0.5 * cos(t);
    p.bet = 0.025 * cos(t);
    p.mun = 0.55 + 0.2 * sin(t);
    p.mat = k % 4 === 3 ? 0 : 1;
    return p;
  }
  if (id === "di") {
    // bò: chân chéo, thân lắc
    const t = k / 8;
    p.chan = [0.5, 0, 0, 0.5].map((f) => buocChan(t - f, SO_DO.truDi, SO_DO.saiDi, 2.4));
    p.y = -0.6 - 0.5 * cos(t * 2);
    p.nghieng = 0.05 * sin(t);
    p.bet = 0.03 * cos(t * 2);
    p.biu = 0.3 + 0.2 * sin(t);
    return p;
  }
  if (id === "chay") {
    // nhảy: nén -> bật -> bay -> đáp; hai chân sau cùng nhịp, chân trước đón sớm hơn
    const t = k / 6;
    p.chan = [0.9, 0, 0.9, 0].map((f) => buocChan(t - f, SO_DO.truChay, SO_DO.saiChay, 3));
    const bay = Math.max(0, -sin(t - 0.02));
    p.y = -6.4 * bay;
    for (const c of p.chan) if (!c.cham) c.y += 5 * bay;
    // vừa rời đất: chân sau duỗi thẳng ra sau, rồi mới co lại để đáp
    const duoi = Math.max(0, 1 - Math.abs(t - 0.64) / 0.16);
    for (const i of [1, 3]) {
      p.chan[i].x -= 3.4 * duoi;
      p.chan[i].y -= 2.6 * duoi;
    }
    p.bet = 0.14 * Math.max(0, sin(t + 0.12)) - 0.07 * bay;
    p.nghieng = 0.2 * Math.max(0, cos(t + 0.35)) - 0.06;
    p.biu = 0.1;
    return p;
  }
  return { ...p, ...BANG[id][k] };
}

export function xuongCoc(id, k) {
  const p = tuTheCoc(id, k);
  const c = Math.cos(p.nghieng);
  const s = Math.sin(p.nghieng);
  // thân bẹt: ép về phía đáy (y = 33), bề ngang nở bù
  const P = (u, w) => {
    const a = (u - 18) * (1 + p.bet * 0.3);
    const b = (w - 33) * (1 - p.bet);
    return [18 + p.x + a * c + b * s, 33 + p.y - a * s + b * c];
  };
  const chan = p.chan.map((f, i) => {
    const xa = i >= 2;
    const truoc = i % 2 === 0;
    const goc = truoc ? P(xa ? 25.4 : 23.4, 28.6) : P(xa ? 13 : 10.4, 28);
    const ban = [
      SO_DO.chan[i] + f.x + p.guc * (truoc ? 3.6 : -2.6),
      SO_DO.dat - f.y - (xa ? 0.7 : 0),
    ];
    // gối sau gập ra TRƯỚC-TRÊN (chữ Z), khuỷu trước gập ra sau
    const gap = truoc
      ? khop(goc[0], goc[1], ban[0], ban[1] - 1, 4, 4, 1)
      : khop(goc[0], goc[1], ban[0] - 1, ban[1] - 1.4, 6, 6, -1);
    gap[1] = Math.min(gap[1], SO_DO.dat - 1.6);
    return { goc, gap, ban, cham: f.cham };
  });
  return { p, P, chan };
}

/** Mụn độc trên lưng (toạ độ thân lúc nghỉ): x, y, bán kính. */
const MUN_DOC = [
  [8.4, 23.6, 1.7],
  [12.4, 19.8, 1.5],
  [16.6, 22.8, 1.8],
  [17.4, 17.9, 1.4],
  [21.6, 20.4, 1.4],
  [6.6, 27.8, 1.2],
];

function chanSau(v, c, toi, guc) {
  const { goc, gap, ban } = c;
  v.khoi(
    [
      [...goc, 4.2, ...gap, 2.6], // đùi mập
      [...gap, 2.2, ban[0] - 1, ban[1] - 1.4, 1.3],
      [ban[0] - 1.2, ban[1] - 0.8, 1.2, ban[0] + 3.6, ban[1] - 0.7, 0.9], // bàn dài có màng
    ],
    (x, y, s) => {
      if (y > SO_DO.dat + 0.5) return null;
      const van = Math.sin((x + y * 0.6) * 1.25 + 1) > 0.72 && y < ban[1] - 2 ? 0.16 : 0;
      return tong(DA, s * 0.84 - toi - van + (guc > 0.9 ? -0.05 : 0));
    },
    { dinh: 0.6, day: 3.4 },
  );
  for (const dx of [1.4, 3.6]) v.px(ban[0] + dx, ban[1] - 0.4, toi > 0.1 ? DA[2] : DA[5]);
}
function chanTruoc(v, c, toi) {
  const { goc, gap, ban } = c;
  v.khoi(
    [
      [...goc, 2.3, ...gap, 1.7],
      [...gap, 1.6, ban[0], ban[1] - 1.2, 1.2],
      [ban[0] - 0.6, ban[1] - 0.8, 1, ban[0] + 2.2, ban[1] - 0.7, 0.9],
    ],
    (x, y, s) => (y > SO_DO.dat + 0.5 ? null : tong(DA, s * 0.86 - toi)),
    { dinh: 0.5, day: 2.4 },
  );
  for (const dx of [0.6, 2.2]) v.px(ban[0] + dx, ban[1] - 0.4, toi > 0.1 ? DA[2] : DA[5]);
}

export function veCoc(id, k) {
  const v = new Tranh(40, 40);
  const { p, P, chan } = xuongCoc(id, k);
  const phong = 1 + Math.max(0, -p.bet) * 0.6; // hít căng thì tròn ra mọi phía
  const r = (q) => q * phong * (1 - p.bet * 0.42);
  lop(v, (t) => chanSau(t, chan[3], 0.26, p.guc), { dam: 0 });
  lop(v, (t) => chanTruoc(t, chan[2], 0.26), { dam: 0 });

  // mắt xa ló sau đỉnh đầu
  const mat = (t, u, w, R, toi) =>
    t.khoi([[...P(u, w), R]], (a, b, s) => tong(DA, s * 0.9 - toi), { dinh: 0.3, day: 2.6 });
  lop(v, (t) => mat(t, 28.4, 17.4, 2.8, 0.2), { dam: 0 });

  // bìu cổ dưới hàm, phồng theo nhịp
  lop(v, (t) =>
    t.khoi(
      [[...P(25.4, 27.4), r(3 + p.biu * 1.9), ...P(28.4, 26.8), r(2 + p.biu * 2)]],
      (a, b, s) => tong(BUNG, s * 0.86 + 0.08 + p.biu * 0.06),
      { dinh: 0.6, day: 3 },
    ),
  );

  // thân + đầu một khối: mông thấp, vai, đầu bè
  const h = p.ham * 2.6;
  lop(v, (t) => {
    if (p.ham > 0.15) {
      // khoang miệng + hàm dưới hạ xuống
      t.da([P(23, 23.6), P(32.4, 22.6), P(31.6, 24.6 + h), P(24, 26 + h * 0.5)], 0x7c1f4a);
      t.khoi(
        [[...P(23.4, 26 + h * 0.6), 1.7, ...P(30.8, 25.2 + h), 1.2]],
        (a, b, s) => tong(BUNG, s * 0.8 + 0.12),
        { dinh: 0.4, day: 1.8 },
      );
    }
    t.khoi(
      [
        [...P(10.4, 26.8), r(6.6), ...P(17, 24.2), r(7)],
        [...P(17, 24.2), r(6.8), ...P(24.4, 22.4), r(4.9)],
        [...P(24.4, 22), r(4.7), ...P(29.6, 21.9), r(2.9)],
      ],
      (a, b, s) => {
        // bụng nhạt ở dưới, vân da sần
        const [, mep] = P(18, 30.4);
        const san = (bam(Math.round(a - p.x), Math.round(b - p.y), 5) - 0.5) * 0.12;
        if (b > mep && a < 24 + p.x) return tong(BUNG, s * 0.7 + 0.2);
        return tong(DA, s * 0.86 - 0.02 + san);
      },
      { dinh: 1, day: 5.5 },
    );
  });

  lop(v, (t) => chanSau(t, chan[1], 0.02, p.guc));
  lop(v, (t) => chanTruoc(t, chan[0], 0));

  // mụn độc: gờ tối, lõi sáng theo `mun`
  for (const [u, w, R] of MUN_DOC) {
    const [mx, my] = P(u, w);
    const R1 = R * phong;
    for (let b = Math.floor(my - 3); b <= my + 3; b++)
      for (let a = Math.floor(mx - 3); a <= mx + 3; a++) {
        const d = Math.hypot(a + 0.5 - mx, b + 0.5 - my);
        if (!v.dac(a, b) || d > R1 + 0.8) continue;
        if (d > R1) v.px(a, b, tron(v.mau(a, b), p.mun > 0.7 ? MUN[0] : DA[0], 0.55));
        else {
          const l = (a + 0.5 - mx + (b + 0.5 - my)) / R1;
          const c = tong(MUN, 0.62 - l * 0.32 + (p.mun - 0.5) * 0.4);
          v.px(a, b, p.mun < 0.3 ? tron(c, DA[2], 0.62 - p.mun) : c);
        }
      }
  }
  // mắt gần: ụ lồi trên đỉnh đầu
  lop(v, (t) => mat(t, 24.6, 17, 3.5, -0.02));
  v.vien(VIEN, { sang: 0.74, khuat: 0.92 });

  // tròng mắt vàng, con ngươi ngang
  const [ex, ey] = P(25.2, 16.8).map(Math.floor);
  const [fx, fy] = P(29.6, 17.2).map(Math.floor);
  if (p.mat) {
    for (let a = -1; a <= 1; a++) {
      v.px(ex + a, ey - 1, 0xffe07a);
      v.px(ex + a, ey, 0x1a0f14);
      v.px(ex + a, ey + 1, 0xf0a82e);
    }
    v.px(ex - 1, ey, 0xf0a82e);
    v.px(fx, fy - 1, 0xe8b84a);
    v.px(fx, fy, 0x1a0f14);
  } else {
    for (let a = -1; a <= 1; a++) v.px(ex + a, ey + 1, DA[0]);
    v.px(fx, fy, DA[0]);
  }
  // khoé miệng + lỗ mũi
  if (p.ham <= 0.15) v.net([P(22.4, 24.2), P(26, 24.6), P(31, 23.4)], DA[0]);
  v.px(...P(31, 20.8), DA[0]);

  // lưỡi: phóng thẳng, đầu lưỡi dính tròn; chết thì thè xuống đất
  if (p.luoi > 0 || p.guc > 0.7) {
    const g0 = P(29.6, 24 + h * 0.3);
    const g1 =
      p.guc > 0.7
        ? [Math.min(g0[0] + 5, 35.4), SO_DO.dat - 1]
        : [Math.min(g0[0] + p.luoi, 35.4), g0[1] + (id === "danh" && k === 3 ? 3.4 : -0.4)];
    v.net([g0, g1], 0xd8487a);
    v.net(
      [
        [g0[0], g0[1] + 1],
        [g1[0], g1[1] + 1],
      ],
      0x9c2858,
    );
    v.khoi([[...g1, 1.7]], (a, b, s) => tong([0x9c2858, 0xd8487a, 0xf59ab8], s), { day: 1.6 });
  }

  // làn độc: cụm khói bán trong suốt; phun ra trước miệng, hoặc rỉ quanh thân khi chết
  if (p.doc > 0) {
    const n = Math.round(5 + p.doc * 9);
    const phun = id === "rieng" && k >= 3;
    for (let i = 0; i < n; i++) {
      const cx = phun ? 27.5 + bam(i, k, 41) * 9.5 : 6 + bam(i, k, 41) * 28;
      const cy = phun
        ? lerp(k === 3 ? 21 : 17, k === 3 ? 32 : 30, bam(i, k, 43))
        : id === "chet"
          ? SO_DO.dat - bam(i, k, 43) * 4
          : 9 + bam(i, k, 43) * 8;
      const R = 1 + bam(i, k, 45) * (phun ? 2.6 : 1.8) * p.doc;
      for (let b = -3; b <= 3; b++)
        for (let a = -3; a <= 3; a++)
          if (Math.hypot(a, b) <= R)
            v.phu(cx + a, cy + b, Math.hypot(a + 0.6, b + 0.6) < R * 0.5 ? MUN[2] : MUN[1], 0.42);
    }
  }
  const cao = Math.max(0, -p.y);
  v.bong(19 + p.x, 35.8, 14.5 - cao * 0.6 + p.guc * 2, 2, 76);
  return v.s;
}

export const COC = {
  ma: "Q-06",
  w: 40,
  h: 40,
  rieng: "Phun độc",
  chu_thich:
    "Độc Thiềm 40x40, 39 khung: thở (bìu cổ phồng), bò, nhảy, phóng lưỡi, trúng đòn, chết bẹp, phồng mình phun độc; da tím, mụn xanh sáng theo nhịp",
  ngay: "2026-12-24",
  soDo: SO_DO,
  xuong: xuongCoc,
  khungCham: 2, // lưỡi vươn dài nhất ở khung 2, khung 3 đã rút về
  dinh: { dung: 0.34, nam: 0.5 }, // cóc thấp: đỉnh mắt lúc đứng ở khoảng y = 13 / 40
  ve: veCoc,
};
