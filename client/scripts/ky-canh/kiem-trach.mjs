// Kỳ cảnh Kiếm Trạch (QUYET_DINH_M3 mục 104.3; #2964): kiếm khổng lồ cắm đất, rừng kiếm gãy, kiếm bay lượn vòng, vết chém còn phát sáng.
// Vẽ ở nửa cỡ (1 điểm = 2 px trong game). Bố cục ở `bo-cuc-kiem-trach.ts`.
import { Tranh, bam, tron } from "../canh-quan/net.mjs";
import { hop, may, vien } from "./net-chung.mjs";

const THEP = [0x1c232d, 0x36404c, 0x586472, 0x83909d, 0xb4c0c9, 0xe9f0f3];
const DONG = [0x33261c, 0x5d4730, 0x8a6d45, 0xb8975f, 0xe3cb93];
const DA = [0x24262b, 0x3b3e45, 0x565a62, 0x777c85, 0x9a9fa7];
const SANG = [0x2a6c8c, 0x57b4d6, 0xa5e9fa, 0xffffff];
const GI = 0x6d4a3a;

/**
 * Một thanh kiếm bất kỳ hướng: `mx, my` mũi, `goc` hướng từ mũi về chuôi (rad, 0 = sang phải), `L` dài lưỡi, `r` nửa bề rộng lưỡi.
 * `gay`: 0 = nguyên; 0..1 = lưỡi gãy, chỉ còn phần từ mũi tới tỉ lệ đó (không chuôi). `sang` 0..1 = chữ khắc sáng. `tuNgon`: bỏ phần mũi ngắn hơn chừng này (đã cắm xuống đất).
 */
function kiem(
  t,
  mx,
  my,
  goc,
  L,
  r,
  { gay = 0, sang = -1, seed = 1, chuoi = 0.26, gi = 0.12 } = {},
) {
  const cx = Math.cos(goc);
  const cy = Math.sin(goc);
  const dai = gay ? L * gay : L;
  const G = Math.max(2, r * 0.8); // bề dày chắn tay
  const C = L * chuoi; // chuôi
  for (let y = 0; y < t.h; y++)
    for (let x = 0; x < t.w; x++) {
      const dx = x + 0.5 - mx;
      const dy = y + 0.5 - my;
      const u = dx * cx + dy * cy;
      const v = -dx * cy + dy * cx;
      const av = Math.abs(v);
      // sáng từ trên-trái: mặt lưỡi nào quay về hướng đó thì sáng
      const mat = (v > 0 ? -cy : cy) * -0.52 + (v > 0 ? cx : -cx) * -0.66 > 0 ? 1 : 0;
      if (u >= 0 && u < dai) {
        const mui = Math.min(1, u / (r * 3.2));
        let w = r * mui ** 0.75 * (0.9 + 0.1 * (u / L));
        // mẻ lưỡi
        const me = bam(Math.floor(u / 5), v > 0 ? 1 : 0, seed);
        if (me > 0.86 && r > 3) w -= 1.4;
        if (gay && u > dai - r * 1.6) {
          const n = bam(Math.floor((v + 40) / 1.6), 3, seed) * r * 1.5;
          if (u > dai - n) continue;
        }
        if (av > w) continue;
        let c = THEP[mat ? 4 : 2];
        if (av > w - 1) c = THEP[mat ? 5 : 3];
        else if (av < Math.max(0.6, r * 0.24)) c = THEP[1];
        else if (bam(Math.floor(u / 3), Math.floor(v / 2), seed + 5) > 1 - gi)
          c = tron(c, GI, 0.55);
        // chữ khắc: nét ngắn dọc rãnh, không phải chữ thật
        if (sang >= 0 && av < r * 0.42 && u > r * 5 && u < L * 0.94) {
          const o = Math.floor(u / (r * 1.7));
          const k = (u / (r * 1.7) - o) * 5;
          const q = Math.floor(((v + r * 0.42) / (r * 0.84)) * 4);
          if (k > 0.6 && k < 4.2 && bam(o, Math.floor(k) * 5 + q, seed + 9) > 0.45)
            c = tron(
              SANG[1],
              SANG[3],
              Math.max(0, Math.min(1, sang + bam(o, 2, seed) * 0.4 - 0.2)),
            );
        }
        t.px(x, y, c);
        continue;
      }
      if (gay) continue;
      if (u >= L && u < L + G) {
        // chắn tay: hai cánh cong về phía lưỡi
        const w = r * 2.5;
        if (av < w) t.px(x, y, av > w - 1.2 ? DONG[4] : DONG[mat ? 3 : 1 + Number(av < r)]);
      } else if (u >= L - r * 0.9 && u < L && av > r * 1.55 && av < r * 2.5)
        t.px(x, y, DONG[mat ? 3 : 2]);
      else if (u >= L + G && u < L + G + C) {
        const w = r * 0.55;
        const q = Math.floor((u - L - G + v * 0.8) / Math.max(1.5, r * 0.5));
        if (av < Math.max(0.8, w)) t.px(x, y, q % 2 ? 0x2c3c52 : mat ? 0x5c7695 : 0x41566f);
      } else if (u >= L + G + C) {
        const d = Math.hypot(u - (L + G + C + r * 0.8), v);
        if (d < r * 1.05 && d > r * 0.4) t.px(x, y, DONG[mat ? 4 : 2]);
      }
    }
  return t;
}

/** Ụ đá vỡ quanh chỗ kiếm cắm xuống: tảng to ở giữa, nhỏ dần ra mép, mặt trên bắt sáng. */
function u(t, cx, cy, rx, ry, seed) {
  const n = Math.max(3, Math.round(rx / 4.5));
  const tang = [];
  for (let i = 0; i < n * 2; i++) {
    const sau = i < n;
    const a = ((i % n) + 0.5) / n - 0.5 + (bam(i, seed) - 0.5) * 0.12;
    const r = ry * (0.62 - Math.abs(a) * 0.55 + bam(i, seed, 2) * 0.16) * (sau ? 1 : 0.8);
    tang.push([
      cx + a * 2 * rx * (sau ? 0.82 : 1),
      cy - r * 0.55 - (sau ? ry * 0.28 : 0),
      Math.max(1.8, r),
      i,
    ]);
  }
  for (const [x, y, r, i] of tang) {
    // đa giác lệch: đỉnh, hai vai, chân
    const h = (k) => 0.75 + 0.5 * bam(i, seed, k);
    const D = [
      [x - r * 1.25 * h(4), y + r * 0.7],
      [x - r * 0.95 * h(5), y - r * 0.35],
      [x - r * 0.2, y - r * 1.05 * h(6)],
      [x + r * 0.7 * h(7), y - r * 0.75],
      [x + r * 1.2 * h(8), y + r * 0.1],
      [x + r * 1.1, y + r * 0.7],
    ];
    const gay = x + (bam(i, seed, 9) - 0.35) * r * 0.8;
    t.da(D, (px, py) => {
      const tren = py < y - r * 0.28 + (px - x) * 0.18;
      if (Math.abs(px - gay - (py - y) * 0.35) < 0.6 && !tren) return DA[0];
      if (py > y + r * 0.45) return DA[1];
      return DA[tren ? (px < gay + r * 0.3 ? 4 : 3) : px < gay ? 2 : 1];
    });
  }
}

/** Xích căng từ (x0, y0) xuống cọc (x1, y1), hơi võng. */
function xich(t, x0, y0, x1, y1) {
  const n = Math.floor(Math.hypot(x1 - x0, y1 - y0) / 4);
  for (let i = 0; i <= n; i++) {
    const s = i / n;
    const x = Math.round(x0 + (x1 - x0) * s);
    const y = Math.round(y0 + (y1 - y0) * s + Math.sin(s * Math.PI) * 9);
    if (i % 2)
      for (let k = -1; k <= 1; k++) t.px(x + (x1 > x0 ? k : -k), y + k, THEP[4 - (k > 0 ? 2 : 0)]);
    else
      for (let b = -2; b <= 2; b++)
        for (let a = -2; a <= 2; a++) {
          const r = Math.hypot(a, b);
          if (r < 2.7 && r > 1.1) t.px(x + a, y + b, THEP[a + b < 0 ? 4 : 2]);
        }
  }
  hop(t, x1 - 2, y1 - 4, x1 + 2, y1 + 4, (x, y) => (y < y1 - 2 ? DONG[4] : DONG[x < x1 ? 3 : 1]));
}

/** Kiếm khổng lồ của chiến trường Đoạn Thiên: lưỡi dài, chắn tay dang cánh, bốn xích trấn; `sang` = nhịp của linh văn trên lưỡi. */
function kiemLon(sang) {
  const t = new Tranh(124, 218);
  const cx = 62;
  const day = 204;
  const V = 58; // vai lưỡi (dưới chắn tay)
  xich(t, cx - 4, 92, 12, 200);
  xich(t, cx + 4, 92, 112, 200);
  // lưỡi: rộng ở vai, thắt nhẹ, rồi vào đá
  for (let y = V; y < day; y++) {
    const s = (y - V) / (day - V);
    const r =
      10.5 - Math.sin(Math.min(1, s * 1.6) * Math.PI) * 1.4 + (s > 0.75 ? (0.75 - s) * 6 : 0);
    for (let x = Math.floor(cx - r); x <= cx + r; x++) {
      const v = x + 0.5 - cx;
      const av = Math.abs(v);
      if (av > r) continue;
      if (av > r - 1.6 && bam(y >> 2, v > 0 ? 1 : 0, 7) > 0.88) continue; // mẻ
      let c = v < 0 ? THEP[4] : THEP[2];
      if (av > r - 1.2) c = v < 0 ? THEP[5] : THEP[3];
      else if (av > r - 3) c = v < 0 ? THEP[3] : THEP[1];
      if (av < 3.2) c = av > 2.2 ? (v < 0 ? THEP[1] : THEP[4]) : THEP[0];
      else if (bam(x >> 1, y >> 2, 3) > 0.93) c = tron(c, GI, 0.5);
      if ((y - V) % 1 === 0 && (x + y * 2) % 41 === 0 && av > 3) c = THEP[1]; // vết xước chéo
      t.px(x, y, c);
    }
  }
  // linh văn trong rãnh: thoi và vạch xen kẽ, sáng lan từ trên xuống
  for (let k = 0; k < 13; k++) {
    const y0 = V + 10 + k * 9;
    const g = Math.max(0, Math.min(1, 0.15 + sang * 0.85 - Math.abs(k / 12 - sang) * 0.5));
    const c = tron(SANG[0], SANG[2], g);
    for (let b = -2; b <= 2; b++)
      for (let a = -2; a <= 1; a++)
        if (Math.abs(a + 0.5) + Math.abs(b) < 2.6)
          t.px(cx + a, y0 + b, b === 0 ? tron(c, SANG[3], g) : c);
    for (let b = 4; b <= 5; b++) t.px(cx - 1 + (k % 2), y0 + b, tron(SANG[0], SANG[1], g));
  }
  // chắn tay: hai cánh cong xuống, ngọc ở giữa
  for (let x = cx - 34; x <= cx + 34; x++) {
    const d = Math.abs(x + 0.5 - cx) / 34;
    const yT = V - 10 + 11 * d ** 1.7;
    const yD = V + 2 + 12 * d ** 1.4 - 9 * d ** 4;
    for (let y = Math.floor(yT); y <= yD; y++) {
      const q = (y - yT) / Math.max(1, yD - yT);
      let c = DONG[q < 0.16 ? 4 : q < 0.5 ? 3 : q < 0.8 ? 2 : 1];
      if (Math.floor(d * 34 + y * 0.6) % 6 === 0 && d > 0.25) c = DONG[1]; // lông cánh
      t.px(x, y, c);
    }
  }
  t.khoi([[cx, V - 3, 5.4]], (x, y, s) =>
    s > 0.75 ? 0xffffff : tron(SANG[0], SANG[2], s * 0.6 + sang * 0.4),
  );
  // chuôi quấn dây, đốc kiếm vòng khuyên
  for (let y = 14; y < V - 9; y++)
    for (let x = cx - 5; x <= cx + 4; x++) {
      const v = x + 0.5 - cx;
      const q = (((y + Math.abs(v)) % 7) + 7) % 7;
      t.px(x, y, q < 1.2 ? DONG[3] : v < -2 ? 0x5c7695 : v < 2 ? 0x41566f : 0x26364a);
    }
  for (let y = 0; y < 18; y++)
    for (let x = cx - 9; x <= cx + 9; x++) {
      const r = Math.hypot(x + 0.5 - cx, y + 0.5 - 9);
      if (r < 8.6 && r > 4.6) t.px(x, y, DONG[x + y < cx + 7 ? 4 : x + y < cx + 14 ? 3 : 1]);
    }
  // tua lụa rách
  for (let i = 0; i < 46; i++) {
    const y = 17 + Math.sin(i * 0.2) * 5 + i * 0.32;
    for (let k = 0; k < 6 - i / 11; k++)
      if (bam(i, k, 4) > (i > 34 ? 0.5 : 0.04))
        t.px(cx + 5 + i, y + k, [0xd6e1e8, 0x9fb1be, 0x9fb1be, 0x74879a, 0x55677a, 0x55677a][k]);
  }
  u(t, cx, 210, 46, 26, 3);
  return vien(t, 0x0e1218);
}

/** Kiếm vừa cắm đất, nhiều dáng. */
function kiemCam(w, h, goc, L, r, o = {}) {
  const t = new Tranh(w, h);
  const mx = w / 2 - Math.cos(goc) * L * 0.42;
  kiem(t, mx, h - 3, goc, L, r, o);
  u(t, mx, h - 5, r * 3 + 3, r * 1.4 + 3, o.seed ?? 1);
  return vien(t, 0x0e1218);
}

/** Kiếm bay: 16 hướng, có vệt sáng kéo sau. Khung thứ i bay theo hướng i * 22,5 độ. */
function kiemBay(i) {
  const t = new Tranh(44, 44);
  const g = (i * Math.PI) / 8;
  const mx = 22 + Math.cos(g) * 17;
  const my = 22 + Math.sin(g) * 17;
  for (let k = 0; k < 40; k++) {
    const d = 18 + k * 0.52;
    const x = mx - Math.cos(g) * d;
    const y = my - Math.sin(g) * d;
    for (const e of [-1, 0, 1])
      if (Math.abs(e) < 1.6 - k / 26)
        t.phu(x - Math.sin(g) * e, y + Math.cos(g) * e, SANG[2], 0.85 * (1 - k / 40));
  }
  kiem(t, mx, my, g + Math.PI, 17, 2, { seed: 5, chuoi: 0.3, gi: 0 });
  for (let k = 3; k < 15; k++)
    t.px(mx - Math.cos(g) * k, my - Math.sin(g) * k, k % 4 ? SANG[2] : SANG[3]);
  return vien(t, 0x1d3c50);
}

/** Vết chém xé đất: rãnh sâu hai mép vỡ, lòng còn sáng. `pha` 0..1. */
function vetChem(w, h, pha, seed) {
  const t = new Tranh(w, h);
  const truc = (x) => h * 0.78 - (x / w) * h * 0.56 + Math.sin(x * 0.05 + seed) * 1.2;
  for (let x = 2; x < w - 2; x++) {
    const s = x / w;
    const r = Math.sin(Math.PI * s ** 0.8) ** 0.8 * h * 0.15 * (0.8 + 0.4 * bam(x >> 2, seed));
    const m = truc(x);
    for (let y = Math.floor(m - r - 4); y <= m + r + 4; y++) {
      const d = Math.abs(y + 0.5 - m);
      if (d < r * 0.34) t.px(x, y, tron(SANG[1], SANG[3], 0.35 + 0.5 * pha * (1 - d / r)));
      else if (d < r * 0.62) t.px(x, y, tron(SANG[0], SANG[1], pha * 0.6));
      else if (d < r) t.px(x, y, y < m ? 0x15181d : 0x22272e);
      else if (d < r + 1 + bam(x >> 1, seed, 2) * 2.4) t.px(x, y, y < m ? DA[2] : DA[4]);
      else if (d < r + 4 && bam(x, y, seed) > 0.86) t.px(x, y, DA[3]); // sỏi văng
    }
    // nhánh nứt
    if (x % 23 === 11 && r > 2) {
      const h1 = bam(x, seed) > 0.5 ? 1 : -1;
      const dai = 4 + bam(x, seed, 5) * 7;
      for (let k = 0; k < dai; k++)
        t.px(x + k * 0.8, m + h1 * (r + k * 0.6), k < dai / 2 ? 0x15181d : DA[1]);
    }
  }
  return t;
}

/** Trận đồ kiếm trên Kiếm Đài: vòng đá, tám mũi kiếm chụm vào tâm, `pha` 0..3 chạy vòng. */
function kiemTran(pha) {
  const W = 76;
  const H = 50;
  const t = new Tranh(W, H);
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      const dx = (x + 0.5 - W / 2) / (W / 2 - 1);
      const dy = (y + 0.5 - H / 2) / (H / 2 - 1);
      const r = Math.hypot(dx, dy);
      if (r > 1) continue;
      const g = ((Math.atan2(dy, dx) / (Math.PI * 2) + 1) % 1) * 8;
      const o = Math.floor(g + 0.5) % 8;
      const l = Math.abs(g - Math.round(g));
      let c = r > 0.94 ? DA[0] : r > 0.84 ? DA[4] : r > 0.8 ? DA[0] : DA[2];
      if (r > 0.84 && r <= 0.94 && l > 0.44) c = DA[1];
      if (r <= 0.8 && r > 0.22 && l * r < 0.075 * Math.min(1, (r - 0.2) * 4))
        c = (o - pha * 2 + 16) % 8 < 2 ? SANG[3] : (o - pha * 2 + 16) % 8 < 4 ? SANG[2] : THEP[4];
      else if (r <= 0.8 && Math.abs(r - 0.5) < 0.035) c = SANG[0];
      if (r < 0.2) c = r < 0.1 ? SANG[3] : SANG[1];
      t.px(x, y, c);
    }
  return t;
}

/** Vòng gợn nước quanh kiếm chìm: 3 khung lan rộng. */
function gon(i) {
  const t = new Tranh(60, 26);
  for (const [k, a] of [
    [i / 3, 1 - i / 3],
    [(i + 1.5) / 3, 1 - (i + 1.5) / 3],
  ]) {
    if (a <= 0) continue;
    const rx = 11 + 17 * k;
    for (let g = 0; g < 200; g++) {
      const p = (g / 200) * Math.PI * 2;
      if (bam(g >> 3, i, 3) > 0.82) continue;
      t.px(30 + Math.cos(p) * rx, 13 + Math.sin(p) * rx * 0.4, 0xdbeaf0, Math.round(170 * a));
    }
  }
  return t;
}

const D = -Math.PI / 2;
export const VAT = {
  kiem_lon: { khung: [0, 0.5, 1].map(kiemLon), neo: [62, 208] },
  kiem_a: { khung: [kiemCam(54, 92, D + 0.22, 58, 5, { seed: 11 })], neo: [21, 88] },
  kiem_b: { khung: [kiemCam(58, 78, D - 0.34, 48, 4.4, { seed: 23 })], neo: [35, 74] },
  kiem_c: { khung: [kiemCam(40, 64, D + 0.08, 42, 3.6, { seed: 31 })], neo: [19, 60] },
  gay_a: { khung: [kiemCam(40, 56, D - 0.15, 74, 6, { gay: 0.62, seed: 41 })], neo: [24, 52] },
  gay_b: { khung: [kiemCam(44, 44, D + 0.42, 56, 4.6, { gay: 0.6, seed: 53 })], neo: [12, 40] },
  gay_c: { khung: [kiemCam(26, 32, D + 0.1, 40, 3.4, { gay: 0.55, seed: 67 })], neo: [12, 28] },
  kiem_bay: { khung: Array.from({ length: 16 }, (_, i) => kiemBay(i)), neo: [22, 22] },
  chem_lon: { khung: [0, 0.5, 1].map((p) => vetChem(196, 56, p, 2)), neo: [98, 28] },
  chem_nho: { khung: [0, 0.5, 1].map((p) => vetChem(112, 34, p, 8)), neo: [56, 17] },
  tran: { khung: [0, 1, 2, 3].map(kiemTran), neo: [38, 25] },
  gon: { khung: [0, 1, 2].map(gon), neo: [30, 13] },
  suong: {
    khung: [
      may(
        92,
        24,
        [
          [14, 17, 7, 78, 17, 6],
          [30, 12, 9],
          [46, 10, 10],
          [62, 12, 9],
        ],
        0.42,
        [0x7d858f, 0x969ea8, 0xaeb6bf, 0xc6cdd4],
      ),
    ],
    neo: [46, 14],
  },
};
