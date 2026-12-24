// Hào Quang Linh (Q-46), 44x42: linh thể do hào quang quanh cửa trời kết lại: lõi sáng như ngọc có gương mặt lặng, quanh là vòng hào quang mười hai nan quay chậm, dưới buông ba tua sương nắng.
// Không có chân: bốn đốm nắng quét sát đất thay bàn chân (như Kiếm Linh). Đánh (đứng xa phóng đạn CHẬM): co sáng rất rõ rồi nhả cầu nắng. Riêng: KHAI QUANG, vòng nan bung ra, cửa sáng mở trong lõi.
import { bam, tong, tron, Tranh } from "../so-sanh-opus-56/net.mjs";
import { buocChan, lerp } from "./dong-tac.mjs";
import { soKhung, theMoi, veCau } from "./xuong-nguoi.mjs";

const W = 44;
const H = 42;
const DAT = 37;
const PI = Math.PI;
const VANG = [0x7a5420, 0xb0842e, 0xdcb448, 0xf4d878, 0xfcecb0, 0xfffbe4, 0xffffff];
const TAT = [0x4a4438, 0x6e6650, 0x948a6c, 0xb8ae8c, 0xd4ccac, 0xe8e2ca, 0xf4f0e0]; // đá nguội khi tắt
const NANG = [0xe0b44c, 0xffe48c, 0xffffff];
const SO_DO = { dat: DAT, chan: [19, 24, 21, 26], saiDi: 8, saiChay: 13, truDi: 0.6, truChay: 0.5 };

function xuong(id, k0) {
  const k = k0 % soKhung(id);
  return {
    chan: SO_DO.chan.map((x, i) => {
      if (id !== "di" && id !== "chay") return { ban: [x, DAT], cham: true };
      const b =
        id === "di"
          ? buocChan(k / 8 - i / 4, SO_DO.truDi, SO_DO.saiDi, 2)
          : buocChan(k / 6 - i / 4, SO_DO.truChay, SO_DO.saiChay, 2);
      return { ban: [x + b.x, DAT - b.y], cham: b.cham };
    }),
  };
}
/** `r` bán kính lõi, `R` bán kính vòng nan, `q` góc quay vòng, `det` bề ngang vòng (1 = tròn, nhỏ = nghiêng), `gio` dải nắng bay ra sau, `mat` 0 nhắm / 1 mở, `sang` độ rực. */
function tuThe(id, k) {
  const t = k / soKhung(id);
  const s = Math.sin(t * 2 * PI);
  const c = Math.cos(t * 2 * PI);
  const nan = PI / 6;
  if (id === "tho")
    return {
      x: 22,
      y: 18 - 0.9 * s,
      r: 7.4 + 0.3 * c,
      R: 13,
      q: t * nan,
      det: 1,
      gio: 0.1 * s,
      mat: k === 3 ? 0 : 1,
      sang: 0.5 + 0.3 * c,
    };
  if (id === "di")
    return {
      x: 23,
      y: 18 - 0.9 * s,
      r: 7.4,
      R: 13,
      q: t * nan * 2,
      det: 0.86,
      gio: 0.55 + 0.1 * c,
      mat: 1,
      sang: 0.5,
    };
  if (id === "chay")
    return {
      x: 27,
      y: 19 + 0.8 * s,
      r: 7.2,
      R: 12,
      q: t * nan * 3,
      det: 0.56,
      gio: 1.2 + 0.1 * c,
      mat: 1,
      sang: 0.8,
      chay: 1,
    };
  if (id === "danh")
    return [
      { x: 21, y: 18, r: 6.8, R: 11.6, q: 0.1, det: 1, gio: 0, mat: 1, sang: 0.4 },
      { x: 19.6, y: 18, r: 5.8, R: 9.6, q: 0.3, det: 1, gio: -0.1, mat: 0, sang: 0.2, tu: 1 },
      { x: 18.6, y: 17.6, r: 5.4, R: 8.8, q: 0.6, det: 1, gio: -0.2, mat: 0, sang: 1, tu: 2 },
      { x: 19, y: 18, r: 8.6, R: 14, q: 0.9, det: 0.8, gio: 0.7, mat: 1, sang: 1, ban: 1 },
      { x: 19, y: 18, r: 7.8, R: 13.6, q: 1, det: 0.86, gio: 0.5, mat: 1, sang: 0.7, ban: 2 },
      { x: 21, y: 18, r: 7.2, R: 13, q: 1.04, det: 0.95, gio: 0.2, mat: 1, sang: 0.5 },
    ][k];
  if (id === "trung")
    return [
      {
        x: 18.6,
        y: 17.6,
        r: 7.4,
        R: 13.4,
        q: -0.3,
        det: 0.7,
        gio: -0.7,
        mat: 0,
        sang: 0,
        nut: 1,
        lech: 1.6,
      },
      {
        x: 18.4,
        y: 18.4,
        r: 7,
        R: 12.4,
        q: -0.2,
        det: 0.84,
        gio: -0.4,
        mat: 0,
        sang: 0.2,
        nut: 0.7,
        lech: 0.8,
      },
      {
        x: 20.6,
        y: 18,
        r: 7.2,
        R: 12.8,
        q: -0.08,
        det: 0.95,
        gio: -0.1,
        mat: 1,
        sang: 0.4,
        nut: 0.3,
      },
    ][k];
  const n = [0.2, 0.6, 1, 1.1, 0.6, 0.15][k];
  return {
    x: 22,
    y: 18.4 - n * 0.4,
    r: 7.4 + n,
    R: 13 + 2.2 * n,
    q: t * nan * 4,
    det: 1,
    gio: 0,
    mat: n > 0.5 ? 2 : 0,
    sang: 0.5 + n * 0.5,
    mo: n,
  };
}
const trong = (a, b) => a > 1 && b > 1 && a < W - 2 && b <= DAT;

/** Vòng hào quang: vành mảnh + mười hai nan (dài ngắn xen kẽ). `nua` 0 = nửa sau (vẽ trước lõi), 1 = nửa trước. */
function veVong(v, p, M) {
  const { x, y, R, q, det, lech = 0 } = p;
  for (let i = 0; i < 160; i++) {
    const g = (i / 160) * 2 * PI;
    const [a, b] = [x + Math.cos(g) * R * det * 0.8, y + Math.sin(g) * R * 0.8];
    for (const d of [0, 0.8])
      if (trong(a, b))
        v.px(
          a - Math.cos(g) * d,
          b - Math.sin(g) * d,
          tong(M, 0.62 - Math.sin(g) * 0.2 - Math.cos(g) * 0.12 - d * 0.16),
        );
  }
  for (let i = 0; i < 12; i++) {
    const g = q + (i / 12) * 2 * PI;
    const dai = i % 2 ? 2.4 : 4.4;
    const vang = lech * (bam(i, 6) - 0.3) * 2; // trúng đòn: nan bật lệch
    for (let j = 0; j <= dai; j += 0.5) {
      const l = R * 0.8 + j + vang;
      const day = i % 2 ? 0.4 : 1.1 * (1 - j / (dai + 0.6));
      for (let w = -day; w <= day; w += 0.5) {
        const [a, b] = [
          x + (Math.cos(g) * l - Math.sin(g) * w) * det,
          y + Math.sin(g) * l + Math.cos(g) * w,
        ];
        if (trong(a, b)) v.px(a, b, tong(M, i % 2 ? 0.45 : 0.8 - j * 0.07));
      }
    }
  }
}
function veLoi(v, p, M) {
  const { x, y, r } = p;
  v.khoi(
    [[x, y, r]],
    (a, b, s, f) => {
      const d = Math.hypot(a + 0.5 - x, b + 0.5 - y) / r;
      if (f < 1.1) return tong(M, 0.4 - (b - y) * 0.02);
      return tong(M, Math.min(0.99, s * 0.5 + 0.42 + (p.sang ?? 0) * 0.12 - d * 0.1));
    },
    { dinh: 0.3, day: 5 },
  );
}
/** Mặt: 0 nhắm (hai vệt cong), 1 mở, 2 rực trắng; hơi lệch về hướng nhìn. */
function veMat(v, p, M) {
  const [cx, cy] = [Math.round(p.x + p.r * 0.2), Math.round(p.y)];
  const nau = M === TAT ? 0x3a342a : 0x7c4c14;
  for (const e of [-3, 2]) {
    if (p.mat === 0) {
      v.px(cx + e - 1, cy, nau);
      v.px(cx + e, cy + 1, nau);
      v.px(cx + e + 1, cy, nau);
    } else {
      const c = p.mat === 2 ? 0xffffff : nau;
      for (const j of [-1, 0, 1]) v.px(cx + e, cy + j, c);
      v.px(cx + e + 1, cy, c);
      v.px(cx + e + 1, cy + 1, c);
      if (p.mat === 1) v.px(cx + e, cy - 1, 0xffffff);
      for (const i of [-1, 0, 1]) v.px(cx + e + i, cy - 3, VANG[1]);
    }
  }
  // chấm giữa trán
  v.px(cx, cy - 4, p.mat === 2 ? 0xffffff : 0xc4562c);
  v.px(cx, cy - 5, 0xc4562c);
  v.px(cx - 1, cy + 4, nau);
  v.px(cx, cy + 4, nau);
}
/** Ba tua sương nắng buông dưới vòng, bay ngược hướng đi theo `gio`; vẽ mờ dần về ngọn (sau viền) để không đọc ra thành chân. */
function veDaiNang(v, p, t) {
  for (const [i, d] of [-5, 0.4, 5.4].entries()) {
    let [a, b] = [p.x + d, p.y + p.R * 0.62];
    const dai = i === 1 ? 24 : 17;
    for (let j = 0; j < dai; j++) {
      const q = j / dai;
      const h =
        PI / 2 + p.gio * (0.4 + q * 0.8) + Math.sin((t + i * 0.33) * 2 * PI - q * 6) * 0.9 * q;
      a += Math.cos(h) * 0.7;
      b += Math.sin(h) * 0.7;
      const day = (i === 1 ? 1.7 : 1.1) * (1 - q);
      for (let w = -Math.round(day); w <= Math.round(day); w++) {
        const [m, n] = [Math.round(a + w), Math.round(b)];
        if (trong(m, n) && n < DAT && !v.s.alpha(m, n))
          v.s.set(m, n, NANG[w || q > 0.6 ? 1 : 2], Math.round((0.86 - q * 0.62) * 255));
      }
    }
  }
}
function quang(v, x, y, r, dam) {
  for (let b = Math.ceil(y - r); b <= y + r; b++)
    for (let a = Math.ceil(x - r); a <= x + r; a++) {
      const d = Math.hypot(a - x, b - y) / r;
      if (d <= 1 && trong(a, b) && !v.dac(a, b)) v.phu(a, b, NANG[1], dam * (d > 0.8 ? 0.55 : 1));
    }
}

function ve(id, k0) {
  const k = k0 % soKhung(id);
  const t = k / soKhung(id);
  const v = new Tranh(W, H);
  const { chan } = xuong(id, k);
  if (id === "chet") {
    // loé -> nan rụng -> lõi rơi -> vỡ -> mảnh nguội nằm đất
    const M = k < 2 ? VANG : k < 4 ? VANG.map((c, i) => tron(c, TAT[i], (k - 1) * 0.35)) : TAT;
    if (k < 3) {
      const p = [
        { x: 21, y: 17, r: 7.6, R: 13.2, q: 0.2, det: 0.9, gio: -0.4, mat: 0, lech: 1.4 },
        { x: 21, y: 19, r: 7.2, R: 13, q: 0.5, det: 0.8, gio: -0.2, mat: 0, lech: 2.6 },
        { x: 21.4, y: 27.6, r: 7, R: 0, q: 0, det: 1, gio: 0, mat: 0 },
      ][k];
      if (p.R) veVong(v, p, M);
      veLoi(v, p, M);
      v.vien(0x3a2408, { sang: 0.6, khuat: 0.84 });
      if (k < 2) veDaiNang(v, p, t);
      veMat(v, p, M);
      // vết nứt lan
      v.net(
        [
          [p.x - 5, p.y - 4],
          [p.x - 1, p.y - 2 + k],
          [p.x - 3, p.y + 3],
          [p.x + 1 + k, p.y + 5],
        ],
        M === TAT ? TAT[0] : VANG[0],
      );
      if (k === 2)
        for (let i = 0; i < 9; i++) {
          // nan vòng rơi lả tả
          const [a, b] = [5 + i * 4, 15 + bam(i, 2) * 18];
          v.net(
            [
              [a, b],
              [a + (bam(i, 5) - 0.5) * 5, b + 3],
            ],
            VANG[2 + (i % 3)],
          );
        }
    } else {
      const xoe = [0.7, 1, 1.06][k - 3];
      // hai nửa vỏ lõi như bát vỡ, vòng gãy nằm bẹt, mảnh nan rải quanh
      for (let i = 0; i < 90; i++) {
        const g = (i / 90) * 2 * PI;
        if (Math.sin(g * 2.5 + 1) > 0.82) continue;
        const [a, b] = [22 + Math.cos(g) * 17 * xoe, DAT - 2 + Math.sin(g) * 1.8];
        for (const j of [0, 1]) if (trong(a, b + j)) v.px(a, b + j, tong(M, 0.6 - j * 0.24));
      }
      for (const [cx, hg, r] of [
        [22 - 6.4 * xoe, -0.5, 6.8],
        [22 + 6.6 * xoe, 0.55, 6.4],
      ])
        for (let b = -r; b <= r; b += 0.5)
          for (let a = -r; a <= r; a += 0.5) {
            if (a * a + b * b > r * r) continue;
            // nửa cầu ngửa, mép vỡ răng cưa
            const u = b * Math.cos(hg) + a * Math.sin(hg);
            const rang = ((Math.floor(a + 20) % 3) - 1) * 0.9;
            if (u < -0.4 + rang) continue;
            const y = DAT - r + b + 0.6;
            if (!trong(cx + a, y)) continue;
            const trongVo = u < 1.6 + rang;
            v.px(
              cx + a,
              y,
              trongVo ? tong(M, k === 5 ? 0.2 : 0.95) : tong(M, 0.72 - a * 0.05 - (b / r) * 0.3),
            );
          }
      for (let i = 0; i < 7; i++) {
        const a = 5 + i * 5.2;
        const b = DAT - bam(i, 3) * 1.6;
        v.net(
          [
            [a, b],
            [a + 2 + bam(i, 4) * 2, b - 1],
          ],
          tong(M, 0.7),
        );
      }
      v.vien(0x2a2418, { sang: 0.6, khuat: 0.84 });
    }
    // sáng thoát lên trời
    if (k > 1)
      for (let i = 0; i < 9; i++) {
        const [a, b] = [7 + i * 3.6, 30 - (k - 2) * 7 - bam(i, 8) * 7];
        for (const j of [0, 1])
          if (trong(a, b + j) && !v.dac(Math.round(a), Math.round(b + j)))
            v.phu(a, b + j, NANG[j ? 0 : 1], 0.85 - (k - 2) * 0.17);
      }
    if (k === 2) quang(v, 21.4, 27.6, 10, 0.3);
    v.bong(22, DAT + 1, k > 2 ? 19 : 8, 1.8, 74);
    return v.s;
  }
  const p = tuThe(id, k);
  veVong(v, p, VANG);
  veLoi(v, p, VANG);
  if (p.mo) {
    // cửa sáng mở trong lõi: khung cửa vòm, hai cánh hé dần
    const m = p.mo * 3.4;
    for (let b = -6; b <= 5; b++)
      for (let a = -5; a <= 5; a++) {
        if (b < -2 && Math.hypot(a, b + 2) > 4.6) continue;
        const [i, j] = [Math.round(p.x) + a, Math.round(p.y) + b];
        const khung = Math.abs(a) === 5 || (b < -2 && Math.hypot(a, b + 2) > 3.7) || b === 5;
        v.px(i, j, khung ? VANG[1] : Math.abs(a) < m ? 0xffffff : VANG[a < 0 ? 3 : 2]);
      }
  }
  v.vien(0x4a2e0c, { sang: 0.5, khuat: 0.8 });
  veDaiNang(v, p, t);
  if (!p.mo) veMat(v, p, VANG);
  if (p.nut)
    v.net(
      [
        [p.x + 6, p.y - 5],
        [p.x + 2, p.y - 3],
        [p.x + 3, p.y + 1],
        [p.x - 1, p.y + 2 + p.nut * 3],
      ],
      VANG[0],
    );
  quang(v, p.x, p.y, 13 + p.sang * 4, 0.12 + p.sang * 0.14);
  // đốm nắng sát đất
  for (const [i, c] of chan.entries())
    if (c.cham)
      for (let j = -1; j <= 1; j++) {
        const [a, b] = [Math.round(c.ban[0]) + j, DAT];
        if (trong(a, b) && !v.dac(a, b)) v.phu(a, b, NANG[j ? 0 : 1], 0.85 - i * 0.08);
      }
  if (p.chay)
    for (const [i, y] of [9, 15, 22, 28].entries()) {
      const a0 = 2 + ((k * 4 + i * 3) % 6);
      for (let j = 0; j < 8; j++) if (!v.dac(a0 + j, y)) v.phu(a0 + j, y, NANG[1], 0.2 + j * 0.09);
    }
  if (p.tu)
    // tụ sáng: hạt nắng hút vào lõi, báo trước rõ
    for (let i = 0; i < 10; i++) {
      const g = (i / 10) * 2 * PI + p.tu * 0.3;
      const l = p.tu === 1 ? 17 : 12.6;
      for (let j = 0; j < 4; j++) {
        const [a, b] = [p.x + Math.cos(g) * (l + j), p.y + Math.sin(g) * (l + j)];
        if (trong(a, b)) v.phu(a, b, NANG[j ? 1 : 2], 0.95 - j * 0.2);
      }
    }
  if (p.ban)
    veCau(v, [p.ban === 1 ? 36.4 : 38, 18], p.ban === 1 ? 4 : 3, NANG, p.ban === 1 ? 3 : 7);
  if (p.mo > 0.5)
    for (let i = 0; i < 16; i++) {
      const g = (i / 16) * 2 * PI + t;
      for (let j = p.R + 2; j < p.R + 2 + 6 * p.mo; j++) {
        const [a, b] = [p.x + Math.cos(g) * j, p.y + Math.sin(g) * j];
        if (trong(a, b) && !v.dac(Math.round(a), Math.round(b)))
          v.phu(a, b, NANG[i % 2 ? 1 : 2], 0.8);
      }
    }
  if (id === "tho")
    for (let i = 0; i < 4; i++) {
      const g = ((t + i) / 4) * 2 * PI;
      const [a, b] = [p.x + Math.cos(g) * 17, p.y + Math.sin(g) * 15];
      if (trong(a, b))
        for (const [m, n] of [
          [0, 0],
          [1, 0],
          [-1, 0],
          [0, 1],
          [0, -1],
        ])
          v.phu(a + m, b + n, NANG[m || n ? 0 : 2], m || n ? 0.55 : 0.95);
    }
  v.bong(p.x, DAT + 1, lerp(7, 9, p.sang), 1.6, 60);
  return v.s;
}
export const HAO_QUANG_LINH = {
  ma: "Q-46",
  the: theMoi("Q-46", "Hào Quang Linh", W, H),
  w: W,
  h: H,
  rieng: "Khai quang",
  chu_thich:
    "Hào Quang Linh 44x42, 39 khung: lõi sáng có mặt, vòng mười hai nan quay, ba tua nắng; lướt nghiêng, co sáng rồi nhả cầu nắng, trúng đòn nứt, chết vỡ như bát nguội, mở cửa sáng trong lõi",
  ngay: "2026-12-24",
  soDo: SO_DO,
  xuong,
  ve,
};
