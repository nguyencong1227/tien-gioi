// Hắc Hổ (Q-03), 48x48, bảy động tác. Hổ đen vằn vàng kim: vai u, thân nặng, đầu tròn mõm ngắn, đuôi dài có khoang.
// Đòn đánh riêng: chồm lên TÁT bằng vuốt trước (không cắn như sói). Động tác riêng: RÌNH rồi VỒ.
import { tong, Tranh } from "../so-sanh-opus-56/net.mjs";
import { he, lop, xuong } from "./bon-chan.mjs";

const R = [0x0e1019, 0x1a1d2a, 0x2a2e3f, 0x3e4458, 0x5a6176, 0x828a9c, 0xb4bac4];
const VANG = [0x6e4416, 0xa8701f, 0xdc9c30, 0xffd262];
const VIEN = 0x06070d;

export const SO_DO = {
  co_the: 1.2,
  dat: 40.4,
  hong: [17.4, 26],
  vai: [31.8, 25],
  dui: [6.6, 6],
  tay: [6.2, 5.4],
  ban: [3.8, 2.4],
  co: [6.6, 0.52],
  chan: [33.4, 16, 29.8, 19.4],
  saiDi: 8.4,
  saiChay: 13,
  nhac: 2.8,
  // tát: hạ mình nhấc vuốt -> chồm cao -> bổ vuốt xuống trước mặt -> vuốt quét sát đất -> thu về
  danh(k, chan) {
    return [
      {
        x: -0.8,
        y: 1.4,
        nghieng: 0.04,
        co: -0.8,
        co_: -0.12,
        ham: 0.2,
        tai: 0.7,
        duoi: 0.3,
        chan: chan([1.4, 0, 0, 0.4], [2.6, 0, 0, 0], [0.3, 0, 0, 0]),
      },
      {
        x: -1.2,
        y: 0.4,
        nghieng: 0.3,
        co: -0.6,
        co_: 0.02,
        dau: -0.12,
        ham: 0.7,
        tai: 1,
        duoi: 0.7,
        chan: chan([1.6, 0.6, 0.6, 1], [12, 0, 3.4, 0], [-1.5, 0, 0.5, 0]),
      },
      {
        x: 0.4,
        y: 0,
        nghieng: 0.2,
        co: 0.5,
        co_: -0.1,
        dau: -0.1,
        ham: 1,
        tai: 1,
        duoi: 0.5,
        vuot: 1,
        chan: chan([7.6, -1, 1, -0.4], [8.6, 0, 1.4, 0], [-1.2, 0.4, 0, 0.2]),
      },
      {
        x: 1,
        y: 1.2,
        nghieng: -0.08,
        co: 0.8,
        co_: -0.3,
        dau: -0.02,
        ham: 0.8,
        tai: 1,
        duoi: 0.2,
        vuot: 2,
        chan: chan([6.4, -1.4, 0.4, -0.8], [1, 0, 0, 0], [-0.4, 0.5, 0, 0.3]),
      },
      {
        x: 0.6,
        y: 2,
        nghieng: -0.1,
        co_: -0.3,
        ham: 0.4,
        tai: 0.8,
        duoi: 0,
        chan: chan([2.4, -0.4, 0, 0]),
      },
      { x: 0.2, y: 0.8, nghieng: -0.02, co_: -0.1, ham: 0.1, tai: 0.3, chan: chan([0.6, 0, 0, 0]) },
    ][k];
  },
  // rình: ép bụng sát đất, mông lắc, rồi phóng người vồ, đáp xuống
  rieng(k, chan) {
    return [
      {
        y: 3.6,
        nghieng: -0.05,
        co_: -0.3,
        dau: 0.1,
        tai: 0.5,
        duoi: -0.3,
        duoiCong: 0.6,
        chan: chan([1.4, 0, -0.6, 0.4]),
      },
      {
        x: -0.6,
        y: 5.4,
        nghieng: -0.1,
        co_: -0.34,
        dau: 0.2,
        tai: 1,
        duoi: 0.1,
        duoiCong: -0.6,
        chan: chan([2.4, 0.4, 1, 1]),
      },
      {
        x: -1,
        y: 5.2,
        nghieng: -0.14,
        co: -1,
        co_: -0.3,
        dau: 0.2,
        tai: 1,
        duoi: 0.4,
        duoiCong: 1,
        chan: chan([2.2, 0.8, 0.8, 1.4]),
      },
      {
        x: 0.6,
        y: -3,
        nghieng: 0.24,
        co: 1,
        co_: -0.24,
        dau: 0,
        ham: 1,
        tai: 1,
        duoi: 0.2,
        vuot: 3,
        chan: chan([6, -2.6, 4.6, -1.4], [8.4, 1.6, 6.8, 1], [-1.2, 0.9, -1, 0.8]),
      },
      {
        x: 1,
        y: 0.6,
        nghieng: -0.2,
        co: 0.6,
        co_: -0.16,
        dau: 0.1,
        ham: 0.7,
        tai: 1,
        duoi: 0.5,
        chan: chan([3, -1, 1.6, 0], [0, 4, 0, 3], [0, 0.9, 0, 0.8]),
      },
      {
        x: 0.2,
        y: 2.4,
        nghieng: -0.06,
        co: -0.6,
        co_: -0.2,
        ham: 0.2,
        tai: 0.5,
        duoi: 0,
        chan: chan([0.8, 0.6, 0, 1]),
      },
    ][k];
  },
};

function chan(v, c, truoc, toi, vuot) {
  const r = truoc ? 2.9 : 3.9;
  const q = Math.cos(c.g);
  const z = Math.sin(c.g);
  v.khoi(
    [
      [...c.goc, r, ...c.gap, r * 0.64],
      [...c.gap, r * 0.62, ...c.co, 1.5],
      [...c.co, 1.5, c.ban[0], c.ban[1] - 0.9, 1.4],
      [c.ban[0], c.ban[1] - 0.9, 1.5, c.ban[0] + 1.9 * q, c.ban[1] - 0.8 + z * 1.6, 1.25],
    ],
    (x, y, s) => {
      // khoang vàng vắt ngang ống chân, đặt theo quãng gối -> cổ chân nên đi theo chân
      const dx = c.co[0] - c.gap[0];
      const dy = c.co[1] - c.gap[1];
      const t = ((x + 0.5 - c.gap[0]) * dx + (y + 0.5 - c.gap[1]) * dy) / (dx * dx + dy * dy || 1);
      if (toi < 0.2 && s > 0.35 && ((t > 0.02 && t < 0.24) || (t > 0.58 && t < 0.8)))
        return tong(VANG, s * 0.8 - 0.05);
      return tong(R, s * 0.72 - toi + (y > c.ban[1] - 2.2 ? 0.12 : 0));
    },
    { dinh: 0.5, day: 3.4 },
  );
  if (vuot)
    for (const d of [-0.6, 0.8]) {
      const mx = c.ban[0] + 3.1 * q - z * d;
      const my = c.ban[1] - 0.8 + z * 2.8 + q * d;
      v.px(Math.floor(mx), Math.floor(my), 0xf4eeda);
    }
}

export function veHo(id, k) {
  const v = new Tranh(48, 48);
  const x = xuong(id, k, SO_DO);
  const { p, hong, vai, lung, dau } = x;
  const nam = p.nam ?? 0;
  lop(v, (t) => chan(t, x.chan[3], false, 0.24), { dam: 0 });
  lop(v, (t) => chan(t, x.chan[2], true, 0.24, p.vuot === 3), { dam: 0 });

  // đuôi dài mảnh cong chữ S, khoang vàng, chóp đen
  const g = Math.PI + 0.75 - p.duoi * 0.8 - p.nghieng;
  const kep = (y, r) => Math.min(y, SO_DO.dat - r);
  const dot = [[hong[0] - 3.6, hong[1] - 2.6]];
  let h = g;
  for (let i = 0; i < 6; i++) {
    const [a, b] = dot[i];
    dot.push([Math.max(3.4, a + Math.cos(h) * 2.6), kep(b - Math.sin(h) * 2.6, 1.4)]);
    h += (i < 1 ? 0.25 : i < 3 ? -0.55 : -0.7) + p.duoiCong * (i < 3 ? -0.12 : 0.22);
  }
  lop(v, (t) => {
    t.khoi(
      dot.slice(1).map((q, i) => [...dot[i], 1.75 - i * 0.07, ...q, 1.7 - i * 0.07]),
      (a, b, s) => {
        let gan = 0;
        let d0 = 1e9;
        dot.forEach(([m, n], i) => {
          const d = Math.hypot(a + 0.5 - m, b + 0.5 - n);
          if (d < d0) [d0, gan] = [d, i];
        });
        return gan === 6 ? tong(R, s * 0.35) : gan % 2 ? tong(VANG, s * 0.85) : tong(R, s * 0.7);
      },
      { dinh: 0.4, day: 2 },
    );
  });

  // thân: vai u cao hơn lưng, ngực sâu, bụng nhạt; vằn vàng lượn từ sống lưng xuống sườn, thon dần, gắn theo thân
  const ngang = Math.atan2(vai[1] - hong[1], vai[0] - hong[0]);
  const dai = Math.hypot(vai[0] - hong[0], vai[1] - hong[1]);
  const than = (a, b, s) => {
    const dx = a + 0.5 - hong[0];
    const dy = b + 0.5 - hong[1];
    const u = ((dx * Math.cos(ngang) + dy * Math.sin(ngang)) * 14.6) / dai;
    const w = -dx * Math.sin(ngang) + dy * Math.cos(ngang);
    const lech = u + Math.sin((w + 6) * 0.55) * 1.1 + 4;
    const i = Math.floor(lech / 3.4);
    const f = lech / 3.4 - i;
    const het = i % 2 ? 1.2 : 3.4; // vằn dài xen vằn ngắn
    const rong = 0.4 * (1 - Math.max(0, w + 1.5) / (het + 3));
    if (w > -5.6 && w < het && f < rong && u < 19)
      return tong(VANG, s * 0.95 - (w > 1.4 ? 0.12 : 0));
    return tong(R, s * 0.74 + (w < -2.6 ? 0.04 : w > 3.6 ? 0.22 : 0));
  };
  const nguc = 6.3 + p.tho * 0.5;
  lop(v, (t) =>
    t.khoi(
      [
        [hong[0], hong[1], 5.5, lung[0], lung[1] + 0.3, 4.9],
        [lung[0], lung[1] + 0.3, 4.9, vai[0] - 0.6, vai[1] + 0.4, nguc],
        [vai[0] - 1.4, vai[1] - 2.6, 4.6],
        [vai[0] + 0.6, vai[1] - 0.8, 5.4, dau[0] - 1.6, dau[1] + 0.8, 4.4],
      ],
      than,
      { dinh: 0.8, day: 6 },
    ),
  );
  lop(v, (t) => chan(t, x.chan[1], false, 0.02));
  lop(v, (t) => chan(t, x.chan[0], true, 0.02, p.vuot));

  // đầu tròn, má lông, mõm ngắn vuông
  const D = he(dau, x.gocDau);
  const tai = (dx, mau, long) => {
    const cup = p.tai;
    const [tx, ty] = [-1.6 + dx - cup * 1.4, -4.6 + cup * 1.3];
    v.khoi([[...D(tx, ty), 1.9]], (a, b, s) => tong(R, s * 0.6 + mau), { dinh: 0.3, day: 2 });
    if (long && cup < 0.8) v.px(...D(tx + 0.1, ty).map(Math.floor), VANG[1]);
  };
  tai(3.8, -0.1, false);
  lop(v, (t) => {
    const hh = p.ham * 0.72;
    const H = (a, b) =>
      D(
        0.6 + (a - 0.6) * Math.cos(hh) - (b - 2) * Math.sin(hh),
        2 + (a - 0.6) * Math.sin(hh) + (b - 2) * Math.cos(hh),
      );
    t.khoi([[...H(0.6, 2.8), 1.8, ...H(4.4, 2.8), 1.15]], (a, b, s) => tong(R, s * 0.6 + 0.26), {
      dinh: 0.4,
      day: 2,
    });
    if (p.ham > 0.3) t.da([D(1, 1.6), D(5.4, 1.8), H(4.6, 2.2), H(1, 2.4)], 0x8a2430);
    t.khoi(
      [
        [...D(-0.4, -0.4), 4.5],
        [...D(-1.8, 2), 3.2],
        [...D(2.4, 0.9), 2.3, ...D(4.6, 1.1), 1.9],
      ],
      (a, b, s) => {
        const ax = a + 0.5 - dau[0];
        const ay = b + 0.5 - dau[1];
        const c = Math.cos(x.gocDau);
        const n = Math.sin(x.gocDau);
        const m = ax * c - ay * n;
        const w = ax * n + ay * c;
        // vằn trán + vằn má
        if (w < -1.9 && m > -2.6 && m < 2.8 && Math.floor(m + 3) % 2 === 0) return tong(VANG, s);
        if (m < -1.8 && w > 0 && Math.floor(w + 10) % 3 === 0) return tong(VANG, s * 0.9);
        return tong(R, s * 0.72 + (w > 0.8 && m > 1.6 ? 0.34 : w > 2 ? 0.2 : 0.02));
      },
      { dinh: 0.6, day: 4 },
    );
  });
  tai(-0.6, 0.12, true);
  v.vien(VIEN, { sang: 0.7, khuat: 0.92 });

  const cham = (a, b, c) => v.px(...D(a, b).map(Math.floor), c);
  if (p.mat) {
    cham(1.4, -1.4, R[0]);
    cham(2.5, -1.2, R[0]);
    cham(2.7, -0.2, 0x1a0e06);
    cham(1.7, -0.3, 0xffc428);
  } else {
    cham(1.5, -0.2, VANG[2]);
    cham(2.5, 0, VANG[2]);
  }
  cham(5.6, 0.1, 0xd0786a);
  cham(5.5, 1.1, 0x0a0a10);
  if (p.ham > 0.3) {
    cham(5.2, 2.6, 0xfaf4e4);
    if (p.ham > 0.6) cham(5.2, 3.5, 0xfaf4e4);
    cham(3.4, 2.6, 0xfaf4e4);
  } else {
    cham(4.8, 2.4, R[0]);
    cham(3.8, 2.6, R[0]);
  }
  // vệt vuốt cong theo đường tát
  if (p.vuot === 1 || p.vuot === 2) {
    const b = x.chan[0].ban;
    for (let i = 0; i < 9; i++) {
      const t = i / 8;
      for (const o of [0, 2.4]) {
        const vx = b[0] + 2.6 + Math.sin(t * 1.5) * 2.2 - o * 0.7;
        const vy = b[1] - 1 - (1 - t) * (p.vuot === 1 ? 8 : 11);
        if (vx < v.w - 1.5 && vy > 1) v.phu(vx, vy, 0xfff0c0, 0.25 + t * 0.5);
      }
    }
  }
  const cao = x.chan.filter((c) => !c.cham).length;
  v.bong((hong[0] + vai[0]) / 2 + 0.6, 41.4, 16.5 - cao * 1.1 + nam * 2, 2.3, 80);
  return v.s;
}

export const HO = {
  ma: "Q-03",
  w: 48,
  h: 48,
  rieng: "Rình rồi vồ",
  chu_thich:
    "Hắc Hổ 48x48, 39 khung: thở, đi, chạy, chồm tát vuốt, trúng đòn, chết, ép bụng rình rồi vồ; hổ đen vằn vàng kim, vai u, đầu tròn, đuôi dài có khoang",
  ngay: "2026-12-24",
  soDo: SO_DO,
  ve: veHo,
};
