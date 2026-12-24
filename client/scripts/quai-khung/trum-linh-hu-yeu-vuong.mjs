// Linh Hư Yêu Vương (T-04), 72x72: TRÙM bí cảnh. Yêu thú tím mình thon chân cao, cặp sừng ngà cong lưỡi liềm, gai lưng tím sậm, vằn yêu văn phát sáng, bờm và chót đuôi cháy lửa hư.
// Đánh: thu mình rồi lao tới quào, để lại ba vệt vuốt (Truy kích kẻ đứng xa). Động tác riêng: VÒNG NỔ YÊU KHÍ, hút khí vào giữa hai sừng rồi nổ thành vành lan ra quanh mình.
import { bam, tong } from "../so-sanh-opus-56/net.mjs";
import { lop } from "./bon-chan.mjs";
import { gai, giuKhung, veThu } from "./trum-thu.mjs";

const TIM = [0x160a2c, 0x2a1450, 0x43207a, 0x6032a4, 0x8450cc, 0xb084ec];
const NGA = [0x5c4c74, 0x948aa8, 0xcac0d4, 0xf0e8f0, 0xffffff];
const GAI = [0x1c0c38, 0x3a1c68, 0x5c30a0, 0xa06ce4];
const LUA = [0x7430d8, 0xb068fc, 0xe0b4ff, 0xffffff];
const NGU = [NGA[1], NGA[2], NGA[4]];
const DAT = 62;

/** Lửa hư: lưỡi lửa cong từ gốc `o`, hướng `g`; uốn theo `uon`. */
function lua(v, o, g, dai, r, uon, M) {
  const giu = giuKhung(v, DAT);
  const n = Math.max(3, Math.round(dai / 1.3));
  let [a, b] = o;
  let h = g;
  for (let i = 0; i < n; i++) {
    const t = i / n;
    const q = r * (1 - t) ** 0.8;
    for (let y = -Math.ceil(q); y <= q; y++)
      for (let x = -Math.ceil(q); x <= q; x++) {
        const d = Math.hypot(x, y);
        if (d > q) continue;
        const c = giu([a + x, b + y]).map(Math.floor);
        v.px(...c, d < q * 0.5 ? M[1] : M[0]);
      }
    a += Math.cos(h) * 1.3;
    b += Math.sin(h) * 1.3;
    h += uon;
  }
}

/** Sừng lưỡi liềm: mọc ở đỉnh sọ, ngả ra sau rồi vút lên; có khía đốt. */
function sung(v, x, goc, dai, toi, nga) {
  const giu = giuKhung(v, DAT);
  const nam = x.p.nam ?? 0;
  const n = 9;
  let h = -x.gocDau - nga - nam * (toi ? 1.25 : 0.45);
  let [a, b] = x.D(...goc);
  const d = [];
  for (let i = 0; i <= n; i++) {
    const r = 2 * (1 - i / (n + 0.6)) ** 0.8 + 0.3;
    d.push([...giu([a, b]), r]);
    a += (Math.cos(h) * dai) / n;
    b += (Math.sin(h) * dai) / n;
    h += (i < 4 ? 0.05 : 0.3) * (1 - nam * 0.7);
  }
  lop(v, (t) =>
    t.khoi(
      d.slice(1).map((q, i) => [...d[i], ...q]),
      (p, q, s) => {
        const xa = Math.hypot(p - d[0][0], q - d[0][1]);
        return tong(NGA, s * 0.95 - toi - (xa < dai * 0.6 && Math.floor(xa / 1.5) % 2 ? 0.2 : 0));
      },
      { dinh: 0.6, day: 3 },
    ),
  );
  return d.at(-1);
}

/** Nửa vành nổ: `truoc` = nửa gần người xem. */
function vanh(v, k, truoc) {
  const rx = [0, 0, 0, 20, 31, 33][k];
  if (!rx) return;
  const ry = rx * 0.3;
  const day = [0, 0, 0, 3, 2, 1][k];
  for (let i = 0; i < 150; i++) {
    const g = (truoc ? 0 : Math.PI) + (Math.PI * i) / 150;
    if (k === 5 && bam(i >> 3, 71) < 0.55) continue;
    const a = (k === 3 ? 32 : 36) + Math.cos(g) * rx;
    const b = DAT - 10.4 + Math.sin(g) * ry;
    const cao = day + bam(i >> 1, k, 72) * (k === 4 ? 6 : 4) * (k === 5 ? 0.4 : 1);
    for (let j = 0; j < cao; j++)
      if (a > 2 && a < v.w - 3)
        v.phu(
          a,
          b - j,
          LUA[j < 1 ? 3 : j < 3 ? 2 : 1],
          (k === 5 ? 0.7 : 1) * (1 - (j / cao) * 0.7),
        );
  }
}

const loai = {
  w: 72,
  h: 72,
  R: TIM,
  B: [0x34205c, 0x5c4090, 0x9070c0, 0xc4a8e4],
  vuot: [0xe4d8f0, 0xffffff],
  vien: 0x0c0418,
  mat: [0xe08810, 0xffe050, 0x301000],
  may: 0x160a2c,
  mui: 0x140a20,
  hong: 0x581048,
  luoi: 0xd85c9c,
  tat: { cao: 2.2, R: [0x6c5c88, 0xa498b8, 0xd4c8e0, 0xf4ecf8, 0xffffff] },
  rChan: [3.8, 4.9, 2.1],
  than: { hong: 6.2, lung: 5.3, nguc: 7.4, u: 5, uCao: 2.6, co: 5.6, gay: 4.8, bung: 4.2 },
  duoi: { dai: [4, 4, 4, 3.6, 3], goc: 0.1, cong: -0.34, r: [2.2, 1.2], le: 4 },
  dau: {
    to: 0.98,
    mom: 7.4,
    momR: 3.4,
    ha: 2.8,
  },
  bong: 21,
  soDo: {
    co_the: 1.5,
    dat: DAT,
    hong: [21.4, 40],
    vai: [40, 37.6],
    dui: [11.6, 11.4],
    tay: [11.6, 11.2],
    ban: [5, 3.4],
    co: [14, 0.7],
    chan: [40, 17, 46, 24],
    saiDi: 13,
    saiChay: 18,
    nhac: 4.6,
    dauSan: 53,
    haToiDa: 14.6,
    danh: (k, chan) =>
      [
        { x: -3, y: 4, co: -1.4, co_: -0.3, dau: 0.1, duoi: 0.3, chan: chan([0, 0, 0, 0]) },
        {
          x: -5,
          y: 5,
          nghieng: 0.1,
          co: -2,
          co_: -0.36,
          ham: 0.5,
          duoi: 0.6,
          chan: chan([-2, 1, -3, 1]),
        },
        {
          x: 2,
          y: 0.6,
          nghieng: 0.32,
          co: 1.4,
          co_: -0.1,
          ham: 1,
          vuot: 1,
          duoi: -0.2,
          chan: chan([5, -3, 4, -2], [19, 0, 13, 0], [-0.7, 0.3, -0.5, 0.3]),
        },
        {
          x: 4,
          y: 1.6,
          nghieng: -0.06,
          co: 1.6,
          co_: -0.3,
          ham: 0.9,
          vuot: 1,
          duoi: 0.5,
          quao: 1,
          chan: chan([5, -4, 3, -3], [2, 0, 0, 0]),
        },
        { x: 3, y: 2.4, co: 0.6, co_: -0.24, ham: 0.5, quao: 2, chan: chan([4, -3, 2, -2]) },
        { x: 1, y: 1, co_: -0.08, chan: chan([1.4, -1, 0.6, -0.6]) },
      ][k],
    rieng: (k, chan) => {
      const n = [0.4, 0.9, 1, 0, 0, 0][k];
      const no = [0, 0, 0, 1, 0.8, 0.3][k];
      return {
        y: 4 * n + 1.4 * no,
        gu: 1.6 * n,
        nghieng: 0.12 * no,
        co_: -0.4 * n + 0.2 * no,
        dau: -0.1 * n + 0.3 * no,
        ham: [0, 0.1, 0.3, 1, 1, 0.2][k],
        tho: n - no,
        duoi: 0.6 * no - 0.3 * n,
        xoe: no,
        no: k,
        chan: chan([-1 * n + 2 * no, n - 2 * no, -1 * n + 2 * no, n - 2 * no]),
      };
    },
  },
  // tàn yêu khí bay lên sau lưng; lúc nổ: nửa vành phía xa
  nen(v, x, k, id) {
    if (id === "rieng") vanh(v, k, false);
    if (id === "chet" && k > 2) return;
    for (let i = 0; i < 7; i++) {
      const t = (x.pha + bam(i, 73)) % 1;
      const a = 8 + bam(i, 74) * 50 + Math.sin(t * 6 + i) * 1.6;
      const b = DAT - 3 - t * 34;
      v.phu(a, b, LUA[2], 0.9 * (1 - t));
      v.phu(a + 1, b, LUA[1], 0.6 * (1 - t));
      v.phu(a, b + 1, LUA[0], 0.6 * (1 - t));
    }
  },
  truocThan(v, x) {
    // chót đuôi: ngù lông trắng ngà có lửa hư
    const d = x.dotDuoi;
    const [a, b] = [d.at(-2), d.at(-1)];
    const g = Math.atan2(b[1] - a[1], b[0] - a[0]);
    const lay = 0.05 * Math.sin(x.pha * 2 * Math.PI);
    const co = (x.p.nam ?? 0) > 0.5 ? 0.7 : 1;
    lua(v, [b[0] - Math.cos(g), b[1] - Math.sin(g)], g + 0.35, 13 * co, 3, -0.09 + lay, NGU);
    lua(v, b, g + 0.2, 8 * co, 1.7, -0.09 + lay, NGU.slice(1));
  },
  lung(v, x) {
    const nam = x.p.nam ?? 0;
    // yêu văn: ba vằn lưỡi liềm phát sáng trên sườn, sáng theo nhịp thở, bừng lên khi nổ
    if (nam < 0.5)
      for (const [i, t] of [0.3, 0.46, 0.62].entries()) {
        const s = x.song(t);
        const [ux, uy] = [-Math.cos(s.g), -Math.sin(s.g)];
        const Q = (l, w) => [s.o[0] + ux * l + uy * w, s.o[1] + uy * l - ux * w];
        const sang = (x.p.xoe ?? 0) > 0.5 || (Math.round(x.pha * 4) + i) % 4 === 0;
        const vach = (d) => [Q(2, d - 2.4), Q(4.6, d), Q(7.4, d), Q(9.8, d - 2.4)];
        v.net(vach(1.1), TIM[0]);
        v.net(vach(-1), LUA[sang ? 1 : 0]);
        v.net(vach(0), LUA[sang ? 3 : 2]);
      }
    // gai lưng cong ngả sau, mọc từ hông tới gáy
    const co = nam > 0.5 ? 0.5 : 1 + (x.p.xoe ?? 0) * 0.4;
    for (let i = 0; i < 6; i++) {
      const s = x.song(0.02 + i * 0.1);
      gai(v, DAT, [s.o[0], s.o[1] + 1.4], s.g - 0.5, (5.4 + (i % 2) * 2 + i * 0.4) * co, 1.8, GAI);
    }
  },
  sauDau(v, x) {
    const { p } = x;
    const nam = p.nam ?? 0;
    x.chopXa = sung(v, x, [2.6, -5], 15, 0.3, 1.75);
    // bờm lửa hư chạy từ gáy xuống vai, hắt ra sau
    const manh = (nam > 0.5 ? 0.45 : 1) * (1 + (p.xoe ?? 0) * 0.5);
    const nhip = (i) => Math.sin(x.pha * 2 * Math.PI + i * 1.9);
    for (const [M, l0, r, n] of [
      [[LUA[0], LUA[1]], 12, 2.4, 5],
      [[LUA[1], LUA[2]], 7, 1.6, 4],
    ])
      for (let i = 0; i < n; i++) {
        const s = x.song(0.98 - i * 0.09);
        lua(v, [s.o[0], s.o[1] + 1.4], s.g - 0.95, (l0 + 2 * nhip(i)) * manh, r, 0.09, M);
      }
  },
  trenDau(v, x) {
    const { D, p } = x;
    // tai nhọn sau gốc sừng
    gai(v, DAT, D(-4.4, -2.6), -x.gocDau - 2.75, 6.4, 1.9, [TIM[1], TIM[2], TIM[4], TIM[5]]);
    x.chop = sung(v, x, [-1.6, -4.6], 20, 0, 2.62);
    // ấn yêu trên trán
    const o = D(3.2, -4.2).map(Math.floor);
    v.px(...o, LUA[p.no > 1 ? 3 : 2]);
    v.px(o[0], o[1] - 1, LUA[1]);
    // râu cằm
    if (!(p.nam > 0.5)) gai(v, DAT, x.H(3, 6.4), Math.PI / 2 + 0.4, 5, 1.3, GAI);
  },
  sau(v, x, k, id) {
    const { p, D } = x;
    const giu = giuKhung(v, DAT);
    if (id === "rieng") {
      const t = [0.35, 0.75, 1, 0.5, 0, 0][k];
      const o = giu(D(-3, -14));
      if (t) {
        // cầu yêu khí tụ giữa hai sừng + khí bị hút vào
        const r = 4.6 * t;
        for (let y = -7; y <= 7; y++)
          for (let q = -7; q <= 7; q++) {
            const d = Math.hypot(q, y);
            if (d < r + 1.6)
              v.phu(
                ...giu([o[0] + q, o[1] + y]),
                LUA[d < r * 0.4 ? 3 : d < r * 0.75 ? 2 : 1],
                d < r ? 1 : 0.45,
              );
          }
        if (k < 3)
          for (let i = 0; i < 12; i++) {
            const g = (i / 12) * 2 * Math.PI + k * 0.5;
            const l = 17 - k * 4 + bam(i, 75) * 4;
            for (let j = 0; j < 4; j++) {
              const [a, b] = [
                o[0] + Math.cos(g - j * 0.07) * (l + j),
                o[1] + Math.sin(g - j * 0.07) * (l + j),
              ];
              if (a > 2 && a < v.w - 3 && b > 2) v.phu(a, b, LUA[j ? 1 : 3], 0.9 - j * 0.22);
            }
          }
      }
      vanh(v, k, true);
    }
    if (p.quao)
      // ba vệt vuốt chém chéo trước mặt
      for (let i = 0; i < 3; i++)
        for (let j = 0; j <= 22; j++) {
          const t = j / 22;
          if (p.quao === 2 && (t < 0.45 || j % 3 === 0)) continue;
          const a = 57 + i * 4 + Math.sin(t * Math.PI) * 5 - t * 5;
          const b = 28 + i * 1.4 + t * 27;
          const day = Math.sin(t * Math.PI) * (p.quao === 1 ? 1.9 : 1);
          for (let q = 0; q <= day; q++)
            if (a + q < v.w - 2) v.phu(a + q, b, LUA[q ? 1 : 3], p.quao === 1 ? 1 : 0.6);
        }
  },
};

export const LINH_HU_YEU_VUONG = {
  ma: "T-04",
  w: 72,
  h: 72,
  rieng: "Vòng nổ yêu khí",
  chu_thich:
    "Linh Hư Yêu Vương 72x72, 39 khung: thở, đi, chạy, lao tới quào, trúng đòn, chết gục, tụ khí giữa hai sừng rồi nổ thành vành; yêu thú tím thon, sừng ngà lưỡi liềm, bờm lửa hư, chân trắng",
  ngay: "2026-12-24",
  soDo: loai.soDo,
  ve: (id, k) => veThu(loai, id, k),
};
