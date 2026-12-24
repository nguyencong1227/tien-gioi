// Âm Tướng (Q-41), 51x63: đội trưởng âm binh CƯỠI NGỰA XƯƠNG dẫn đội tuần đêm, một tay giơ lệnh bài đồng, một tay cầm đại đao cán dài.
// Ngựa đi bằng xương bốn chân của `bon-chan.mjs`; người ngồi yên có khớp riêng (hông theo lưng ngựa, thân ngả theo nhịp phi).
// Đánh: ngựa chồm hai chân trước, đáp xuống cùng lúc đại đao bổ. Động tác riêng: ĐIỂM BINH, giơ lệnh bài gọi hồn lửa quây tròn.
import { bam, tong, Tranh } from "../so-sanh-opus-56/net.mjs";
import { he, lop, xuong } from "./bon-chan.mjs";
import { DONG_TAC, khop, lerp } from "./dong-tac.mjs";
import { giapLa, matLua, veVuKhi } from "./giap.mjs";
import { theMoi, vetCao, veDai } from "./xuong-nguoi.mjs";

const W = 51;
const H = 63;
const TIM = [0x1a1130, 0x30215a, 0x4a3686, 0x6a51ac, 0x8d76ca, 0xb4a1e4, 0xdccffa];
const TOI = [0x120c20, 0x1c1332, 0x2a1d48, 0x3a2a62, 0x4c3a7c];
const COT = [0x40384c, 0x6c627a, 0x9c92a8, 0xc8c0ce, 0xe8e3ec, 0xffffff];
const VANG = [0x70430e, 0xb87a1c, 0xeab444, 0xffeaa0];
const HON = [0x5a30a8, 0x9c5cf0, 0xd8a4ff, 0xffffff];
const SAT = [0x4c5064, 0x868ca4, 0xbcc4d8, 0xffffff];

const SO_DO = {
  dat: 57,
  hong: [14.6, 40.4],
  vai: [31.4, 39.6],
  dui: [7.6, 7.2],
  tay: [7.4, 6.8],
  co: [10.6, 0.92],
  ban: [3, 2.6],
  chan: [32.6, 13, 35, 15.6],
  co_the: 1.1,
  haToiDa: 11.2,
  haThem: 2.2,
  saiDi: 11,
  saiChay: 13.4,
  nhac: 3.8,
  danh: (k, chan) =>
    [
      { x: -1, y: 1.4, nghieng: 0.05, co_: 0.14, dau: -0.2, chan: chan([0, 0, 0, 0]) },
      {
        x: -1.6,
        y: 0.4,
        nghieng: 0.3,
        co_: 0.02,
        dau: -0.24,
        ham: 0.7,
        duoi: 0.3,
        chan: chan([3, 0.6, 4.4, 0.4], [7, 0, 5, 0], [-0.8, 0, -0.6, 0]),
      },
      {
        x: -0.6,
        y: -1,
        nghieng: 0.36,
        co_: -0.1,
        dau: -0.2,
        ham: 1,
        duoi: 0.5,
        chan: chan([4.4, 0, 5, 0.4], [9, 0, 6.6, 0], [-0.9, 0.3, -0.7, 0.3]),
      },
      {
        x: -0.8,
        y: 1.8,
        nghieng: -0.08,
        co_: -0.36,
        dau: 0,
        ham: 0.5,
        duoi: 0.4,
        chan: chan([4, -2, 2.6, -1.4]),
      },
      {
        x: -0.8,
        y: 2.4,
        nghieng: -0.1,
        co_: -0.4,
        dau: -0.05,
        ham: 0.3,
        chan: chan([3.6, -1.6, 2.2, -1]),
      },
      { x: 0, y: 0.8, nghieng: -0.02, co_: -0.1, chan: chan([1, -0.4, 0.6, -0.2]) },
    ][k],
  rieng: (k, chan) => {
    const n = [0.2, 0.6, 1, 1, 0.7, 0.2][k];
    // cào móng trước xuống đất trong lúc chủ giơ lệnh bài
    return {
      y: 0.6 * n,
      nghieng: 0.03 * n,
      co_: 0.12 * n - (k % 2) * 0.06,
      dau: -0.3 * n,
      ham: k === 2 || k === 3 ? 0.8 : 0.1,
      duoi: 0.2 * n,
      chan: chan(
        [[1, 3, 2.4, -0.6, 2, 0.4][k], 0, 0, 0],
        [[1.4, 5, 3.4, 0, 2, 0][k], 0, 0, 0],
        [[0, -0.8, -0.4, 0.3, -0.2, 0][k], 0, 0, 0],
      ),
    };
  },
};

// phi nước đại và lúc quỵ thì cổ vươn dài: lùi cả ngựa 1,8 px cho mõm không chạm mép khung (mọi khung như nhau nên chân vẫn bám đất)
const lui = (a) => a.map((q) => (Array.isArray(q) ? [q[0] - 1.8, q[1]] : q - 1.8));
const SO_LUI = {
  ...SO_DO,
  hong: lui([SO_DO.hong])[0],
  vai: lui([SO_DO.vai])[0],
  chan: lui(SO_DO.chan),
};
const khungXuong = (id, k) => xuong(id, k, id === "chay" || id === "chet" ? SO_LUI : SO_DO);

/**
 * Tư thế người cưỡi: `than` góc thân (PI/2 = thẳng đứng, nhỏ hơn = chúi trước), `g` / `x` tay gần / xa tính từ vai, `vk` góc đại đao, `bai` độ sáng lệnh bài,
 * `roi` = lún khỏi yên lúc chết.
 */
function nguoi(id, k) {
  const t = k / DONG_TAC.find((d) => d.id === id).khung;
  const s = Math.sin(t * 2 * Math.PI);
  const s2 = Math.sin(t * 4 * Math.PI);
  if (id === "tho")
    return {
      than: 1.55 + 0.02 * s,
      g: [2.4, 8 - 0.4 * s],
      x: [8, -1.4 + 0.5 * s],
      vk: -2.12,
      bai: 0.2 + 0.1 * s,
    };
  if (id === "di")
    return {
      than: 1.53 + 0.05 * s2,
      g: [2.2, 8 - 0.5 * s2],
      x: [8, -1.4 - 0.7 * s2],
      vk: -2.12 + 0.04 * s2,
      bai: 0.2,
    };
  if (id === "chay")
    return {
      than: 1.22 + 0.06 * s,
      g: [-3.6, 6.4 + 0.8 * s],
      x: [9.4, 5 + 0.6 * s],
      vk: -2.74 + 0.05 * s,
      bai: 0.3,
    };
  if (id === "danh")
    return [
      { than: 1.6, g: [-1, 7], x: [8.6, 5], vk: -2.3, bai: 0.2 },
      { than: 1.74, g: [-4.6, -3.4], x: [8.6, 6], vk: -2.5, bai: 0.3 },
      { than: 1.7, g: [-1, -7.4], x: [8.6, 6.4], vk: -2.1, bai: 0.4 },
      { than: 1.06, g: [6.4, 5], x: [0, 8], vk: 0.62, bai: 0.2 },
      { than: 1.0, g: [4.6, 7], x: [0, 8], vk: 0.95, bai: 0.2 },
      { than: 1.36, g: [3, 8], x: [8, 5], vk: 1.3, bai: 0.2 },
    ][k];
  if (id === "trung")
    return [
      { than: 1.98, g: [-3, 6], x: [9, 5], vk: -2.5, bai: 0, dau: 0.35 },
      { than: 1.8, g: [-1, 7.4], x: [9, 5.6], vk: -2.3, bai: 0, dau: -0.2 },
      { than: 1.62, g: [2, 8], x: [8.6, 2], vk: -2.16, bai: 0.1 },
    ][k];
  if (id === "chet")
    return [
      { than: 1.95, g: [-4, 5], x: [9, 4], vk: -2.5, bai: 0, dau: 0.4 },
      { than: 1.3, g: [5, 7], x: [8, 7], vk: 0.9, bai: 0 },
      { than: 0.8, g: [4, 7], x: [6, 8], vk: 0.4, bai: 0, dau: -0.2 },
      { than: 0.42, g: [4, 7.6], x: [6, 5], vk: 9, bai: 0, dau: -0.3, roi: 1 },
      { than: 0.22, g: [2.4, 8], x: [6, 5], vk: 9, bai: 0, dau: -0.4, roi: 2 },
      { than: 0.16, g: [2, 8.2], x: [6, 5], vk: 9, bai: 0, dau: -0.46, roi: 2.6 },
    ][k];
  const n = [0.3, 0.7, 1, 1, 0.6, 0.25][k];
  return {
    than: 1.56 + 0.1 * n,
    g: [2.2, 8],
    x: [lerp(8, 6.4, n), lerp(-1.4, -8.4, n)],
    vk: -2.12,
    bai: n,
    dau: 0.12 * n,
  };
}

/** Ngọn lửa hồn: hàng điểm từ `goc` theo hướng `h`, uốn theo pha `f` (0..1, số nguyên chu kì để khép vòng). */
function lua(v, [x, y], h, dai, f, dam = 1) {
  for (let i = 0; i <= dai; i += 0.5) {
    const q = i / dai;
    const l = Math.sin(f * 2 * Math.PI + q * 4) * 1.2 * q;
    const [a, b] = [x + Math.cos(h) * i - Math.sin(h) * l, y + Math.sin(h) * i + Math.cos(h) * l];
    if (a < 1.5 || b < 1.5 || a > W - 2.5 || b > SO_DO.dat) continue;
    const c = HON[q < 0.25 ? 2 : q < 0.65 ? 1 : 0];
    if (q < 0.55 && dam > 0.6) {
      v.px(a, b, c);
      v.px(a, b + 1, HON[q < 0.3 ? 1 : 0]);
    } else v.phu(a, b, c, (1 - q * 0.6) * dam);
  }
}

function veChanNgua(v, c, toi, truoc) {
  const r = truoc ? 2.1 : 2.6;
  v.khoi(
    [
      [...c.goc, r, ...c.gap, 1.25],
      [...c.gap, 1.5, c.gap[0], c.gap[1], 1.5],
      [...c.gap, 1.1, ...c.co, 1],
    ],
    (x, y, s) => tong(COT, s * 0.86 - toi),
    { dinh: 0.35, day: 2 },
  );
  v.khoi(
    [[...c.co, 1.1, c.ban[0] + 0.5, c.ban[1] - 1.2, 1.8]],
    (x, y, s) => tong(TOI, s - toi + 0.1),
    {
      dinh: 0.3,
      day: 2,
    },
  );
  // đầu gối, cổ chân: mấu xương sáng, khe khớp tối
  for (const [a, b] of [c.gap, c.co]) {
    v.px(a, b, toi ? COT[2] : COT[5]);
    v.px(a + 1, b, toi ? COT[1] : COT[4]);
    v.px(a, b + 1.6, COT[0]);
    v.px(a + 1, b + 1.6, COT[0]);
  }
}

function veDauNgua(v, x, tat) {
  const D = he(x.dau, x.gocDau);
  const ha = x.p.ham * 0.32;
  lop(v, (t) => {
    // hàm dưới xoay quanh góc hàm
    const J = he(D(0.4, 2.4), x.gocDau - ha);
    t.khoi([[...J(0, 0), 1.3, ...J(6, 2.6), 0.9]], (a, b, s) => tong(COT, s * 0.7), {
      dinh: 0.3,
      day: 1.6,
    });
  });
  lop(v, (t) =>
    t.khoi(
      [
        [...D(0, -0.2), 3.1, ...D(3, 1), 2.4],
        [...D(3, 1), 2.4, ...D(8, 3.2), 1.6],
      ],
      (a, b, s) => tong(COT, s * 0.92 + 0.04),
      { dinh: 0.4, day: 2.8 },
    ),
  );
  // mặt nạ đồng trên trán, tai xương
  v.net([D(1.2, -2.6), D(4.6, -0.8), D(7.4, 0.8)], VANG[2]);
  v.net([D(1.6, -1.8), D(4.4, -0.2)], VANG[1]);
  v.net([D(-1, -2.6), D(-1.6, -5.4)], COT[3]);
  v.net([D(0.2, -2.8), D(0, -5)], COT[2]);
  v.px(...D(8.4, 2.6), COT[0]);
  for (const e of [4.6, 6, 7.4]) v.px(...D(e, 4 + (e - 4.6) * 0.2), COT[0]);
  const [a, b] = D(2, -0.1).map(Math.floor);
  v.px(a, b, TOI[0]);
  v.px(a + 1, b, tat ? TOI[0] : HON[3]);
  v.px(a, b + 1, tat ? TOI[0] : HON[1]);
  v.px(a + 1, b + 1, tat ? TOI[0] : HON[2]);
}

const DAO = (i, j, dai) => {
  // đại đao: cán đen khoen đồng, lưỡi cong bản rộng một phía (j < 0 là sống)
  const q = dai - i;
  if (q < 12) {
    const cong = (1 - q / 12) ** 2 * 2;
    const m = Math.min(3.1, q * 0.9 + 0.3, (12 - q) * 1.4 + 0.8);
    const u = j + cong;
    if (u < -0.8 || u > m) return null;
    return SAT[u < 0 ? 0 : u > m - 0.8 ? 3 : u > m * 0.45 ? 2 : 1];
  }
  if (q < 14) return Math.abs(j) < 1.5 ? VANG[j < 0 ? 2 : 1] : null;
  if (Math.abs(j) > 0.6) return null;
  return Math.round(i) % 8 === 0 ? VANG[1] : TOI[2];
};

function ve(id, k0) {
  const n = DONG_TAC.find((d) => d.id === id).khung;
  const k = k0 % n;
  const f = k / n;
  const v = new Tranh(W, H);
  const x = khungXuong(id, k);
  const N = nguoi(id, k);
  const chet = id === "chet" ? k : 0;
  const tat = chet > 2;
  const { hong, vai, lung, chan } = x;
  const nga = Math.atan2(hong[1] - vai[1], vai[0] - hong[0]);
  // hệ thân ngựa: u dọc lưng (0 = giữa), w xuống bụng
  const G = [(hong[0] + vai[0]) / 2, (hong[1] + vai[1]) / 2 - (lung[1] < hong[1] ? 0.4 : 0)];
  const T = he(G, nga);

  // đuôi lửa hồn
  if (!tat)
    for (const [i, h] of [2.5, 2.8, 2.2].entries())
      lua(
        v,
        T(-12, -2 + i),
        h + x.p.duoi * 0.4 + (id === "chay" ? 0.35 : 0) * -1 + 0.1,
        10 - i * 2,
        f + i * 0.33,
      );
  lop(v, (t) => veChanNgua(t, chan[2], 0.26, true), { dam: 0.3 });
  lop(v, (t) => veChanNgua(t, chan[3], 0.26, false), { dam: 0.3 });

  // cổ: chuỗi đốt sống
  const goc = T(9.4, -1.6);
  lop(v, (t) =>
    t.khoi(
      [[...goc, 4.2, ...x.dau, 2.6]],
      (a, b, s) => {
        const d = Math.hypot(a - goc[0], b - goc[1]);
        return Math.floor(d / 1.6) % 2 ? tong(COT, s * 0.85) : tong(COT, s * 0.55 - 0.05);
      },
      { dinh: 0.4, day: 3 },
    ),
  );
  // mình: khối hồn tối, xương sườn trắng vòng bên ngoài
  lop(v, (t) =>
    t.khoi(
      [
        [...T(-8.4, 0.4), 5, ...T(0, 0.8), 4.6],
        [...T(0, 0.8), 4.6, ...T(8.4, 0.8), 5.4],
      ],
      (a, b, s) => tong(TOI, s * 0.9),
      { dinh: 0.9, day: 4 },
    ),
  );
  for (let i = 0; i < 7; i++) {
    const u = -5.4 + i * 2.5;
    const cao = 4.6 + Math.sin((i / 6) * Math.PI) * 0.8 + (i > 3 ? 0.8 : 0);
    v.net(
      [T(u + 0.4, -3.4), T(u + 1.1, 0.4), T(u + 0.5, cao)],
      (d, q) => COT[d === 0 ? 4 : q > 0.6 ? 2 : 3],
    );
  }
  v.net([T(-11, -3.4), T(-4, -4), T(4, -4), T(11, -3.4)], COT[4]);
  // xương chậu + bả vai
  lop(v, (t) =>
    t.khoi([[...T(-9.4, -0.6), 3.2, ...T(-8, 2.4), 2.2]], (a, b, s) => tong(COT, s * 0.86), {
      dinh: 0.4,
      day: 2.6,
    }),
  );
  lop(v, (t) =>
    t.khoi([[...T(8.6, -1.8), 2.6, ...T(9.4, 3), 2]], (a, b, s) => tong(COT, s * 0.88), {
      dinh: 0.4,
      day: 2.4,
    }),
  );
  lop(v, (t) => veChanNgua(t, chan[1], 0, false));
  lop(v, (t) => veChanNgua(t, chan[0], 0, true));

  // bờm lửa rồi đầu
  if (!tat)
    for (let i = 0; i < 5; i++) {
      const q = 0.2 + i * 0.19;
      const p = [lerp(goc[0], x.dau[0], q) - 2, lerp(goc[1], x.dau[1], q) - 2];
      lua(v, p, Math.PI + 0.75 - (id === "chay" ? 0.45 : 0), 7 + (i % 2) * 2, f + i * 0.2);
    }
  veDauNgua(v, x, tat);

  // áo yên: vải tím viền đồng rủ hai bên sườn
  const U = (u, w) => T(u, w);
  const phat = Math.sin(f * 2 * Math.PI) * (id === "chay" || id === "di" ? 0.7 : 0.3);
  lop(v, (t) => {
    t.da([U(-5.6, -5), U(5, -5), U(4.6, -1.4), U(0, 0.4 + phat), U(-5.8 - phat, -1)], (a, b) => {
      const nep = Math.sin(a * 1.3 + b * 0.4) * 0.12;
      return tong(TIM, 0.42 + nep);
    });
    t.net([U(4.4, -1.4), U(0, 0.2 + phat), U(-5.6 - phat, -1.2)], VANG[2]);
  });

  // ---- người cưỡi ----
  const yen = T(-1.4, -5.6 + (N.roi ?? 0));
  const goc1 = N.than + nga * 0.35;
  const V = [yen[0] + Math.cos(goc1) * 10.4, yen[1] - Math.sin(goc1) * 10.4];
  const B = he([(yen[0] + V[0]) / 2, (yen[1] + V[1]) / 2], goc1);
  const gd = (N.dau ?? 0) + (goc1 - Math.PI / 2) * 0.45;
  const S = [V[0] + Math.cos(goc1 - 0.12) * 6.2, V[1] - Math.sin(goc1 - 0.12) * 6.2];
  const tay = ([dx, dy], lx) => {
    const g = [V[0] + lx, V[1] + 1];
    const d = Math.hypot(dx, dy);
    const m = Math.min(1, 10.8 / d);
    const ban = [g[0] + dx * m, Math.min(SO_DO.dat - 1.4, Math.max(5, g[1] + dy * m))];
    return { goc: g, gap: khop(...g, ...ban, 5.6, 5.6, 1), ban };
  };
  // áo choàng
  const gio = id === "chay" ? 1 : id === "di" ? 0.4 : 0;
  if (!tat)
    veDai(
      v,
      [V[0] - 3, V[1] + 1],
      [4.4, 4.4, 4.2, 4],
      lerp(2.0, 2.7, gio),
      lerp(1.75, 2.9, gio) + 0.16 * Math.sin(f * 2 * Math.PI),
      [2.6, 2.2],
      [TIM[0], TIM[1], 0x3e2c74, TIM[2]],
      SO_DO.dat - 6,
    );
  // tay xa + lệnh bài
  const X = tay(N.x, 2);
  const veTay = (c, toi) =>
    lop(v, (t) => {
      t.khoi([[...c.goc, 2.5, ...c.gap, 2]], (a, b, s) => tong(TIM, s * 0.85 - toi), {
        dinh: 0.4,
        day: 2.4,
      });
      t.khoi([[...c.gap, 1.9, ...c.ban, 1.6]], (a, b, s) => tong(TOI, s + 0.1 - toi), {
        dinh: 0.4,
        day: 2,
      });
      t.khoi([[...c.ban, 1.6]], (a, b, s) => tong(COT, s * 0.8 - toi), { dinh: 0.4, day: 1.6 });
    });
  veTay(X, 0.2);
  if (chet < 3) {
    const [a, b] = [Math.round(X.ban[0]), Math.round(X.ban[1])];
    lop(v, (t) => {
      for (let j = -9; j <= 0; j++)
        for (let i = -2; i <= 3; i++) {
          if ((j === -9 || j === 0) && (i === -2 || i === 3)) continue;
          const mep = j === -9 || j === 0 || i === -2 || i === 3;
          t.px(a + i, b + j - 1, mep ? VANG[i < 1 && j < -4 ? 3 : 2] : VANG[1]);
        }
    });
    // chữ trên lệnh bài chỉ là ba vạch khắc, sáng theo `bai`
    const c = N.bai > 0.55 ? HON[3] : N.bai > 0.15 ? HON[2] : HON[1];
    for (const j of [-8, -6, -4])
      for (const i of j === -6 ? [0, 1] : [-1, 0, 1, 2]) v.px(a + i, b + j, c);
  }
  // tay gần + đại đao: vác vai thì lưỡi nằm SAU đầu, còn lại nằm trước ngựa
  const Q = tay(N.g, -1);
  const khoac = N.vk < -2;
  const dao = () => veVuKhi(v, Q.ban, N.vk, 13, 20, 3.4, SO_DO.dat, (i, j) => DAO(i, j, 20));
  if (khoac)
    lop(v, (t) => veVuKhi(t, Q.ban, N.vk, 13, 20, 3.4, SO_DO.dat, (i, j) => DAO(i, j, 20)));
  // thân giáp lá
  const la = giapLa(TIM, 2.6);
  lop(v, (t) =>
    t.khoi(
      [
        [...yen, 4.2, ...B(0, 0.2), 4],
        [...B(0, 0.2), 4, ...V, 4.7],
      ],
      (a, b, s) => {
        const [dx, dy] = [a + 0.5 - (yen[0] + V[0]) / 2, b + 0.5 - (yen[1] + V[1]) / 2];
        const u = dx * Math.cos(goc1) - dy * Math.sin(goc1);
        const w = dx * Math.sin(goc1) + dy * Math.cos(goc1);
        if (u < -2 && u > -4) return VANG[w > 1 ? 2 : 1];
        return la(u, w, s);
      },
      { dinh: 0.8, day: 4 },
    ),
  );
  if (!tat) {
    for (const [u, w, c] of [
      [2, 1.6, HON[3]],
      [2, 2.6, HON[2]],
      [1, 1.6, HON[1]],
      [3, 1.6, HON[1]],
    ])
      v.px(...B(u, w), c);
  }
  // chân gần: giáp đùi + ủng trong bàn đạp
  const hg = [yen[0] + 0.6, yen[1] + 1.6];
  const bd = T(3.4 - (N.roi ?? 0), 5.6);
  bd[1] = Math.min(bd[1], SO_DO.dat - 1.6);
  const goi = khop(...hg, ...bd, 6.6, 6.4, -1);
  goi[1] = Math.min(goi[1], SO_DO.dat - 2.4);
  lop(v, (t) => {
    t.khoi([[...hg, 3, ...goi, 2.4]], (a, b, s) => tong(TIM, s * 0.92), { dinh: 0.4, day: 2.8 });
    t.khoi([[...goi, 2, ...bd, 1.6]], (a, b, s) => tong(TOI, s + 0.12), { dinh: 0.4, day: 2 });
    t.khoi(
      [[bd[0] - 0.4, bd[1], 1.5, bd[0] + 2.4, bd[1] + 0.2, 1.2]],
      (a, b, s) => tong(VANG, s * 0.7),
      {
        dinh: 0.4,
        day: 1.6,
      },
    );
  });
  // đầu: mũ tím vành đồng, sừng trăng khuyết, tấm che gáy
  const D = he(S, gd);
  lop(v, (t) => {
    t.khoi([[...D(-2.2, 2.4), 2.6, ...D(-1.6, 0), 3]], (a, b, s) => tong(TIM, s * 0.6), {
      dinh: 0.4,
      day: 2.4,
    });
    t.khoi([[...D(0, 0), 4.5]], (a, b, s) => tong(TIM, s * 0.98), { dinh: 0.4, day: 3.6 });
  });
  v.da([D(-0.6, 0), D(4.6, 0), D(4.2, 3.4), D(0.4, 3.6)], 0x0c0716);
  v.net([D(1, 3.6), D(4, 3.2)], TIM[4]);
  v.net([D(-4, -0.8), D(0, -1), D(4.6, -1)], VANG[2]);
  v.net([D(-4, 0), D(-1, 0)], VANG[0]);
  for (const [m, c] of [
    [0, VANG[2]],
    [0.8, VANG[1]],
  ]) {
    v.net([D(2.4, -2 + m), D(4.6, -4.2 + m), D(5, -7)], c);
    v.net([D(1, -2.6 + m), D(-2.6, -5 + m), D(-3.4, -8.4)], c);
  }
  v.px(...D(1.8, -2.4), VANG[3]);
  v.px(...D(5, -7), VANG[3]);
  v.px(...D(-3.4, -8.4), VANG[3]);
  if (!khoac && !tat) dao();
  else if (tat)
    veVuKhi(v, [22, SO_DO.dat - 0.4], 0, 14, 20, 3.4, SO_DO.dat, (i, j) => DAO(i, -j * 1.4, 20));
  veTay(Q, 0);
  lop(v, (t) =>
    t.khoi([[V[0] - 1.6, V[1] + 1.2, 3]], (a, b, s, m) => (m < 0.8 ? VANG[2] : tong(TIM, s)), {
      dinh: 0.4,
      day: 2.8,
    }),
  );
  v.vien(0x0b0716, { sang: 0.76, khuat: 0.92 });
  if (!tat) {
    matLua(v, D, 4.5, [HON[0], HON[1], HON[3]], {
      y: 0.3,
      x: [0.12, 0.62],
      chay: id === "rieng" || id === "danh" ? 2 : 1,
    });
    // lửa hồn ở móng chân chạm đất
    for (const [i, c] of chan.entries())
      if (c.cham)
        for (let j = 0; j < 3; j++)
          v.phu(c.ban[0] - 1 + j * 1.4, SO_DO.dat - 1 - ((k + i + j) % 3), HON[1 + (j % 2)], 0.6);
  }
  if (id === "danh" && k === 3)
    vetCao(v, [Q.ban[0] - 10, Q.ban[1] + 2], 24, -1.25, 0.25, [HON[1], HON[3]], 4);
  if (id === "danh" && k === 4)
    for (let i = 0; i < 9; i++) {
      const [a, b] = [36 + i * 1.4, SO_DO.dat - 1 - bam(i, 3) * 6];
      if (a < W - 2) v.phu(a, b, HON[1 + (i % 2)], 0.8);
    }
  if (id === "rieng") {
    // lửa hồn quây quanh lệnh bài + sóng lệnh toả ra
    const [cx, cy] = [X.ban[0] + 0.5, X.ban[1] - 5];
    const r = 4 + k * 2.6;
    for (let i = 0; i < 48; i++) {
      const g = (i / 48) * 2 * Math.PI;
      const [a, b] = [cx + Math.cos(g) * r, cy + Math.sin(g) * r];
      if (a > 1 && b > 1 && a < W - 2 && b < SO_DO.dat && !v.dac(Math.round(a), Math.round(b)))
        v.phu(a, b, HON[2], (1 - k / 7) * 0.95);
    }
    // năm đốm ma trơi trồi từ đất, bay lên theo lệnh
    for (const [i, a] of [4, 12, 24, 38, 46].entries()) {
      const b = SO_DO.dat - 2 - ((k * 3.4 + i * 5) % 17);
      if (N.bai < 0.5) continue;
      for (const [dx, dy, c] of [
        [0, 0, 3],
        [1, 0, 2],
        [0, 1, 2],
        [1, 1, 1],
        [-1, 0, 1],
        [0, -1, 2],
        [k % 2, -2, 1],
        [1 - (k % 2), -3, 0],
      ])
        v.px(a + dx, b + dy, HON[c]);
    }
  }
  if (id === "chet" && k > 1)
    // hồn thoát lên
    for (let i = 0; i < 9; i++) {
      const [a, b] = [12 + bam(i, 7) * 28, 44 - (k - 1) * 6 - bam(i, 9) * 9];
      if (b > 2) {
        v.phu(a, b, HON[1], 0.75 - k * 0.09);
        v.phu(a, b + 1, HON[0], 0.6 - k * 0.08);
        v.phu(a + 1, b, HON[2], 0.6 - k * 0.08);
      }
    }
  const xs = chan.map((c) => c.ban[0]);
  const [a, b] = [Math.min(...xs, tat ? 14 : 99), Math.max(...xs)];
  v.bong((a + b) / 2 + 0.6, SO_DO.dat + 0.9, Math.min((b - a) / 2 + 6, W / 2 - 2), 2.2, 78);
  return v.s;
}

export const AM_TUONG = {
  ma: "Q-41",
  the: theMoi("Q-41", "Âm Tướng", W, H),
  w: W,
  h: H,
  rieng: "Điểm binh",
  chu_thich:
    "Âm Tướng 51x63, 39 khung: cưỡi ngựa xương bờm lửa hồn, đi, phi, ngựa chồm rồi bổ đại đao, trúng đòn, ngựa quỵ tướng gục, giơ lệnh bài gọi hồn; giáp tím, sừng đồng",
  ngay: "2026-12-24",
  soDo: SO_DO,
  xuong: khungXuong,
  ve,
};
