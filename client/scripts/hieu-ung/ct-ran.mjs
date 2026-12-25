// HIỆU ỨNG CHIÊU TRÙM, lô 1 (#2894, mục 100.4): hai trùm rắn, Xích Mãng và Thanh Xà. Mỗi chiêu một hàm vẽ riêng, tất định.
// Vẽ đúng 1:1 với tầm thật của `shape` ở `shared/src/bosses.ts`: không điểm nào ra ngoài vùng trúng (test canh), vùng rộng để trong
// cho người chơi còn thấy đất, chỉ đặc ở chỗ đòn đang quét qua.
// `neo` = chỗ trùm đứng (nón, lao) hoặc tâm vùng (vũng, chỗ quái con chui ra); hình quay mặt sang phải, game xoay theo hướng đòn.
import { Man, bam, cong, cung, doi, em, gay, kep, mang, net, nhieu } from "./but.mjs";

const { PI, abs, atan2, cos, floor, hypot, max, min, sin } = Math;
const TAU = PI * 2;
const DO = Math.PI / 180;
/** Vảy Xích Mãng (đỏ, viền vàng kim) và Thanh Xà (lục), theo màu thân ở bản U của T-01 / T-05. */
const XICH = {
  vien: 0x3c0a10,
  toi: 0x8e1420,
  than: 0xd8301e,
  sang: 0xff7a3a,
  kim: 0xffd04a,
  bung: 0xffe6a8,
};
const THANH = {
  vien: 0x06281c,
  toi: 0x0e6a44,
  than: 0x26b46a,
  sang: 0x8cf09c,
  kim: 0xe8ff9a,
  bung: 0xf6ffd8,
};
const DAT = [0xc8a070, 0x7a5232, 0x38220f];

/**
 * Thân rắn bằng khí dọc đường `ds`: `rong(t)` nửa bề rộng, vảy lợp chéo, sống lưng vàng, bụng sáng ở mép `n < 0`.
 * `troi` = quãng vảy trôi dọc thân (px), `mo(t)` hệ số alpha.
 */
function thanRan(m, ds, rong, P, { troi = 0, mo = () => 1, vay = 7 } = {}) {
  const dai = [0];
  for (let i = 1; i < ds.length; i++)
    dai.push(dai[i - 1] + hypot(ds[i][0] - ds[i - 1][0], ds[i][1] - ds[i - 1][1]));
  const L = dai.at(-1) || 1;
  m.to((x, y) => {
    let [e, u, n] = [1e9, 0, 0];
    for (let i = 1; i < ds.length; i++) {
      const [ax, ay] = ds[i - 1];
      const [dx, dy] = [ds[i][0] - ax, ds[i][1] - ay];
      const l2 = dx * dx + dy * dy || 1;
      const t = kep(((x - ax) * dx + (y - ay) * dy) / l2);
      const d = hypot(x - ax - dx * t, y - ay - dy * t);
      if (d < e) {
        e = d;
        u = dai[i - 1] + t * (dai[i] - dai[i - 1]);
        n = Math.sign(dx * (y - ay) - dy * (x - ax)) * d;
      }
    }
    const t = u / L;
    const r = rong(t);
    const a = 255 * mo(t);
    if (e > r || a <= 0) return null;
    if (e > r - 1.2) return [P.vien, a];
    const q = n / r; // -1 mép bụng .. 1 mép tối
    if (r > 4 && q < -0.52) return [floor((u + troi) / 4) % 2 ? P.bung : P.kim, a];
    // vảy lợp: lưới chéo, mép vảy tối, đầu vảy sáng
    const c1 = (((u + troi + n * 0.9) / vay) % 1) + 1;
    const c2 = (((u + troi - n * 0.9) / vay) % 1) + 1;
    const [f1, f2] = [c1 % 1, c2 % 1];
    if (r > 3.5 && (f1 < 0.16 || f2 < 0.16)) return [P.toi, a];
    if (abs(q - 0.05) < 0.16 && f1 > 0.45) return [P.kim, a];
    return [q > 0.5 ? P.toi : f1 + f2 > 1.35 && q < 0.35 ? P.sang : P.than, a];
  });
}
/** Mảnh nhỏ hình thoi dài `r`, quay `g`: vảy bong, đá vụn. */
const manh = (m, x, y, r, g, C, a = 255) =>
  mang(
    m,
    [
      [...doi(x, y, g, r), 1],
      doi(x, y, g + PI / 2, r * 0.55),
      [...doi(x, y, g + PI, r * 0.8), 1],
      doi(x, y, g - PI / 2, r * 0.55),
    ],
    (_u, v) => (v < y ? C[0] : C[1]),
    r > 2.6 ? C[2] : null,
    a,
  );
/** Cụm bụi tròn mềm, `a` thấp để không che. */
const bui = (m, x, y, r, a, c = 0xd8bc90) =>
  m.to((u, v) => {
    const d = hypot(u - x, v - y) / r + nhieu(u * 0.3, v * 0.3, 5) * 0.5 - 0.25;
    return d < 1 ? [d < 0.5 ? 0xf0dcb8 : c, a * (d < 0.62 ? 1 : 0.6)] : null;
  });

/** Xén vài điểm lấn ra ngoài NÓN của chiêu (bán kính `R`, nửa góc `nua`); sát gốc thì tha vì nằm dưới thân trùm. */
function xenNon(m, [nx, ny], R, nua) {
  for (let y = 0; y < m.h; y++)
    for (let x = 0; x < m.w; x++) {
      const [dx, dy] = [x + 0.5 - nx, y + 0.5 - ny];
      const r = hypot(dx, dy);
      if (r > R || (r > 24 && abs(atan2(dy, dx)) > nua)) m.data[(y * m.w + x) * 4 + 3] = 0;
    }
  return m;
}
/** Xén vài điểm lấn ra ngoài ĐƯỜNG LAO rộng `w`, đầu tròn quanh chỗ trùm. */
function xenLan(m, [nx, ny], w) {
  for (let y = 0; y < m.h; y++)
    for (let x = 0; x < m.w; x++) {
      const [dx, dy] = [x + 0.5 - nx, y + 0.5 - ny];
      if (abs(dy) > w / 2 || (dx > 0 && hypot(dx, dy) > w / 2)) m.data[(y * m.w + x) * 4 + 3] = 0;
    }
  return m;
}

/** CT-01 Quất đuôi (Xích Mãng): cái đuôi vảy đỏ khổng lồ bằng khí quật hết nửa vòng, chót đuôi cày mặt đất thành rãnh nứt, vảy vàng bắn tung. */
function quatDuoiXich(k) {
  const m = new Man(156, 262);
  const [nx, ny] = [4, 131];
  const goc = [-34, -4, 34, 53, 55, 55][k] * DO;
  const chot = [-54, -40, 4, 51, 54, 54][k] * DO;
  const R = [104, 134, 141, 139, 139, 139][k];
  const mo = [0.7, 1, 1, 1, 0.42, 0][k];
  // rãnh đất do chót đuôi cày: đi tới đâu nứt tới đó
  const het = chot / DO;
  const D = [];
  for (let g = -52; g <= het; g += 2)
    D.push(doi(nx, ny, g * DO, 130 + (bam(g, 3) - 0.5) * 8 - abs(g) * 0.05));
  const nguoi = [1, 1, 1, 0.95, 0.8, 0.4][k];
  if (D.length > 3) {
    net(
      m,
      D,
      (t) => 1.2 + sin(t * PI) * 4.6,
      [
        [0.6, DAT[2], 235],
        [0.2, DAT[1], 215],
        [0, DAT[0], 130],
      ],
      nguoi,
    );
    net(m, D, (t) => sin(t * PI) * 1.5, [[0, k < 4 ? 0xffb040 : 0xa83818, 235]], nguoi);
    for (let i = 2; i < D.length - 2; i += 5) {
      const [x, y] = D[i];
      const g = atan2(y - ny, x - nx) + (i % 2 ? PI : 0) + (bam(i, 8) - 0.5);
      net(
        m,
        gay([x, y], doi(x, y, g, i % 2 ? 22 : 13), 4, 2.6, i),
        (t) => 1.6 * (1 - t) + 0.3,
        [[0, DAT[2], 225]],
        nguoi,
      );
    }
  }
  // vệt quét: các sợi khí mảnh trải sau đuôi, để trong
  if (k < 4) {
    const dau = [-57, -56, -46, -8][k] * DO;
    m.to((x, y) => {
      const [r, g] = [hypot(x - nx, y - ny), atan2(y - ny, x - nx)];
      const c = goc + (chot - goc) * (r / R) ** 1.6;
      if (r < 30 || r > R + 2 || g > c || g < dau) return null;
      const q = (g - dau) / (c - dau || 1);
      const s = nhieu(r * 0.42, g * 1.6, 11);
      if (s < 0.72 - q * 0.36) return null;
      return [s > 0.72 ? 0xffd880 : 0xff6a38, 30 + 110 * q * q];
    });
  }
  // cái đuôi
  if (mo > 0) {
    const ds = Array.from({ length: 40 }, (_, i) => {
      const t = i / 39;
      return doi(nx, ny, goc + (chot - goc) * t ** 1.6, 12 + t * (R - 12));
    });
    thanRan(m, ds, (t) => 14.5 * (1 - t) ** 0.62 + 2.4, XICH, {
      vay: 8,
      mo: (t) => mo * em(0.05, 0.2, t) * (k === 4 ? kep(1.3 - t) : 1),
    });
    // chùm gai vàng ở chót
    const [tx, ty] = ds.at(-1);
    const g = atan2(ty - ds.at(-4)[1], tx - ds.at(-4)[0]);
    for (const [l, d] of [
      [-0.7, 12],
      [0.7, 12],
      [0, 9],
    ])
      mang(
        m,
        [
          doi(tx, ty, g + PI / 2, 2.4),
          [...doi(tx, ty, g + l, k === 3 ? 7 : d), 1],
          doi(tx, ty, g - PI / 2, 2.4),
        ],
        XICH.kim,
        XICH.vien,
        255 * mo,
      );
  }
  // đập xuống cuối đường: đất đá, vảy vàng hất ngược lên trong nón
  if (k >= 3) {
    const [bx, by] = doi(nx, ny, 48 * DO, 118);
    const q = k - 3;
    for (let i = 0; i < 6; i++)
      bui(
        m,
        bx + (bam(i, 1) - 0.62) * 54,
        by - 4 - bam(i, 2) * (22 + q * 16),
        9 + q * 2 - i * 0.5,
        [120, 80, 34][q],
      );
  }
  if (k >= 1)
    for (let i = 0; i < 26; i++) {
      const g0 = -50 + i * 4;
      const tuoi = k - (1 + (g0 + 50) / 45);
      if (tuoi < 0 || tuoi > 2.8) continue;
      const g = (g0 - 6 * tuoi) * DO;
      const r = 124 - tuoi * (8 + bam(i, 4) * 26) + bam(i, 5) * 10;
      const [x, y] = doi(nx, ny, g, r);
      manh(
        m,
        x,
        y - 4 * tuoi,
        [4.4, 3.4, 2.4][min(2, floor(tuoi))],
        i + tuoi,
        i % 3 ? DAT : [XICH.kim, XICH.than, XICH.vien],
        tuoi > 1.9 ? 170 : 255,
      );
    }
  return xenNon(m, [nx, ny], 150, 60 * DO);
}

/** CT-02 Phun độc bủa vũng (Xích Mãng): hai giọt nọc hình răng nanh cắm xuống, vũng độc lục sẫm trào ra từ hai lỗ nanh, sủi bọt, hơi độc uốn như rắn. */
function phunDocBuaVung(k) {
  const m = new Man(144, 144);
  const [cx, cy] = [72, 72];
  const lap = (k + 2) % 4; // khung 2-5 là vòng lặp khép kín
  const LO = [
    [cx - 15, cy + 5],
    [cx + 14, cy - 7],
  ];
  const co = [0.2, 0.78, 1, 1, 1, 1, 0.84, 0.6][k];
  const mo = [0.9, 1, 1, 1, 1, 1, 0.75, 0.34][k];
  // vũng: mép loang không đều, ruột để trong, mép đậm
  const bien = (g) =>
    co *
    (60 +
      sin(g * 2 + 0.6) * 2 +
      sin(g * 7 + 2) * 1.8 +
      sin(g * 11 + 1) * 1.6 +
      sin(g * 4 + (lap * TAU) / 4) * 1.1);
  m.to((x, y) => {
    const [r, g] = [hypot(x - cx, y - cy), atan2(y - cy, x - cx)];
    const b = bien(g);
    if (r > b) return null;
    const e = b - r;
    if (e < 1.6) return [0x173c0c, 215 * mo];
    if (e < 3.4) return [0xc8f44a, 205 * mo];
    if (e < 7) return [0x5aa81c, 160 * mo];
    // vân nọc xoáy chậm quanh hai lỗ nanh, một vòng lặp = một bước vân
    let v = 0;
    for (const [i, [lx, ly]] of LO.entries())
      v += sin(hypot(x - lx, y - ly) * 0.42 - (lap * TAU) / 4 + (i ? 2 : 0));
    return [v > 1.2 ? 0xc4f040 : v > 0.2 ? 0x4c8a14 : 0x1c3a0a, (v > 1.2 ? 120 : 112) * mo];
  });
  // hai giọt nọc hình nanh rơi xuống (chỉ lúc chạm đất)
  if (k <= 1)
    for (const [lx, ly] of LO) {
      const c = [30, 14][k];
      mang(
        m,
        [
          [lx + 3, ly + 3, 1],
          [lx - 3, ly - c * 0.5 - 2],
          [lx - 8, ly - c - 11, 1],
          [lx - 1, ly - c - 14],
          [lx + 7, ly - c - 10, 1],
          [lx + 6, ly - c * 0.5 - 2],
        ],
        (x) => (x < lx ? 0xf4ffc0 : 0x9ce034),
        0x24520e,
      );
      for (let i = 0; i < 9; i++) {
        const g = -PI * (0.08 + (i / 8) * 0.84);
        const a = doi(lx, ly, g, [5, 15][k]);
        net(m, [a, doi(lx, ly, g, [13, 27][k] + bam(i, 3) * 6)], (t) => 0.5 + t * 1.7, [
          [0.5, 0xe4ff80, 245],
          [0, 0x4f9c1c, 225],
        ]);
      }
    }
  // hai lỗ nanh: hố tối có gờ sáng, nọc trào
  if (k >= 1)
    for (const [lx, ly] of LO)
      m.to((x, y) => {
        const d = hypot(x - lx, (y - ly) * 1.5);
        if (d > 8.5) return null;
        return d < 4.4
          ? [0x0c2408, 225 * mo]
          : d < 6.4
            ? [0xe4ff80, 215 * mo]
            : [0x24520e, 190 * mo];
      });
  // bọt: phồng dần rồi vỡ, mỗi bọt lệch pha
  if (k >= 1 && k <= 6)
    for (let i = 0; i < 13; i++) {
      const g = i * 2.4;
      const [x, y] = doi(cx, cy, g, (17 + ((i * 11) % 32)) * co);
      const p = (lap + i) % 4;
      if (p === 3) {
        for (let j = 0; j < 5; j++) {
          const [u, v] = doi(x, y, j * 1.26 + i, 5.5);
          m.phu(u, v, 0xe4ff80, 230 * mo);
          m.phu(u, v + 1, 0x5aa81c, 200 * mo);
        }
        continue;
      }
      const r = 1.8 + p * 1.25 + (i % 3) * 0.4;
      m.to((u, v) => {
        const d = hypot(u - x, v - y);
        if (d > r) return null;
        if (d > r - 1.1) return [0x24520e, 215 * mo];
        return u - x < -r * 0.2 && v - y < -r * 0.2 ? [0xf8ffd8, 235 * mo] : [0x9ce034, 135 * mo];
      });
    }
  // hơi độc: năm sợi uốn như rắn con bò lên, đầu sợi loe
  if (k >= 2 && k <= 6)
    for (let i = 0; i < 5; i++) {
      const [x0, y0] = [cx - 40 + i * 20, cy + [2, 24, 12, 28, 0][i]];
      const ds = Array.from({ length: 22 }, (_, j) => [
        x0 + sin(j * 0.42 - (lap * TAU) / 4 + i) * (1.5 + j * 0.16),
        y0 - j * 1.45,
      ]);
      net(
        m,
        ds,
        (t) => 0.5 + sin(t * PI) * 1.4 + (t > 0.86 ? 1 : 0),
        [
          [0.55, 0xe0ff9c, 190],
          [0, 0x7cc83c, 120],
        ],
        mo,
      );
    }
  return m;
}

/** CT-03 Cuộn mình lao tới (Xích Mãng): thân rắn cuộn tròn như bánh xe vảy lăn ầm ầm, ủi đất thành hai luống, đâm cuối đường thì vảy vàng nổ tung. */
function cuonMinhLaoToi(k) {
  const m = new Man(158, 92);
  const [nx, ny] = [112, 46];
  const chay = [0, 0.35, 0.75, 1, 1, 0.9, 0.7, 0.45][k];
  const mo = [1, 1, 1, 1, 1, 1, 0.7, 0.36][k];
  // hai luống đất bị cày phía sau
  if (chay)
    for (const s of [-1, 1]) {
      const ds = Array.from({ length: 34 }, (_, i) => {
        const x = nx - 4 - i * 3.05 * chay;
        return [x, ny + s * (25 + (nhieu(i * 0.5, s * 3, 2) - 0.5) * 7)];
      });
      net(
        m,
        ds,
        (t) => 5.2 * (1 - t * 0.75),
        [
          [0.62, DAT[2], 220],
          [0.25, DAT[1], 205],
          [0, DAT[0], 135],
        ],
        mo,
      );
      net(m, ds, (t) => 1.5 * (1 - t), [[0, 0xff8a30, 220]], k < 6 ? 1 : 0.4);
    }
  // vệt gió nóng giữa hai luống, mảnh và trong
  if (k >= 1 && k <= 5)
    for (let i = 0; i < 7; i++) {
      const y = ny - 17 + i * 5.6;
      const x1 = nx - 34 - bam(i, k) * 12;
      net(
        m,
        [
          [x1, y],
          [max(6, x1 - 62 * chay * (0.5 + bam(i, k, 2) * 0.5)), y],
        ],
        (t) => 1.5 * (1 - t) + 0.3,
        [
          [0.5, 0xffe08a, 150],
          [0, 0xff6a38, 100],
        ],
      );
    }
  // bánh xe vảy: thân cuộn hai vòng, đuôi lòi ra ngoài; ruột rỗng để còn thấy trùm
  if (k <= 5) {
    const quay = [0, 0.9, 2.1, 3.4, 4.7, 5.9][k];
    const R = [20, 27, 29, 29, 29, 30][k];
    const ds = Array.from({ length: 96 }, (_, i) => {
      const t = i / 95;
      return doi(nx, ny, quay + t * TAU * 1.9, R * (0.5 + t * 0.62 + em(0.93, 1, t) * 0.1));
    });
    thanRan(m, ds, (t) => 3 + em(0, 0.4, t) * 3.6 - em(0.7, 1, t) * 5.2, XICH, {
      vay: 6,
      mo: () => [0.75, 1, 1, 1, 1, 0.8][k],
    });
    // cung sáng theo chiều lăn
    if (k)
      for (const s of [0, PI])
        net(m, cung(nx, ny, R + 7, R + 7, quay + s, quay + s + 1.1, 20), (t) => sin(t * PI) * 1.9, [
          [0.4, 0xfff4c0, 250],
          [0, XICH.kim, 220],
        ]);
  }
  // sóng đất bị ủi trước mũi
  if (k >= 1 && k <= 5) {
    const r = [0, 34, 37, 38, 37, 38][k];
    net(m, cung(nx, ny, r, r, -1.05, 1.05, 30), (t) => sin(t * PI) * 2.2 + 0.4, [
      [0.55, 0xffe6b0, 240],
      [0, DAT[0], 200],
    ]);
    for (let i = 0; i < 9; i++) {
      const [x, y] = doi(
        nx,
        ny,
        -1.2 + i * 0.3 + (bam(i, k) - 0.5) * 0.2,
        r - 1 - bam(i, k, 7) * 7,
      );
      manh(m, x, y, 2.2 + bam(i, k, 4) * 1.6, i * 2 + k, DAT);
    }
  }
  // đâm cuối đường: vành vảy vàng toả ra
  if (k >= 5) {
    const q = k - 5;
    for (let i = 0; i < 20; i++) {
      const g = (i / 20) * TAU + bam(i, 9) * 0.25;
      const [x, y] = doi(nx, ny, g, [21, 29, 34][q] + bam(i, 6) * 3);
      manh(
        m,
        x,
        y,
        [5, 4, 2.6][q],
        g,
        i % 2 ? [XICH.kim, 0xe08a20, XICH.vien] : [XICH.sang, XICH.than, XICH.vien],
        [255, 235, 130][q],
      );
    }
    for (let i = 0; i < 5; i++)
      bui(m, nx - 12 + i * 8, ny + sin(i * 2) * 18, 10 + q * 1.5, [70, 80, 40][q]);
  }
  return xenLan(m, [nx, ny], 80);
}

/** CT-04 Gọi rắn con (Xích Mãng): đất nứt thành ổ, trứng rắn vỏ da đội đất trồi lên, nứt vàng, vỏ bật tung cho rắn con chui ra (rắn con do quái thật vẽ). */
function goiRanCon(k) {
  const m = new Man(84, 84);
  const [nx, ny] = [42, 58];
  const mo = [1, 1, 1, 1, 1, 0.95, 0.7, 0.34][k];
  // ổ: vòng đất đùn + vết nứt sáng
  const co = [0.55, 0.9, 1, 1, 1, 1, 1, 1][k];
  for (let i = 0; i < 7; i++) {
    const g = i * 0.9 + 0.3;
    const a = [nx + cos(g) * 10, ny + sin(g) * 5];
    const b = [nx + cos(g) * 31 * co, ny + sin(g) * 16 * co];
    net(m, gay(a, b, 4, 2.4, i), (t) => 1.9 * (1 - t) + 0.4, [[0, DAT[2], 230]], mo);
    if (k < 6) net(m, gay(a, b, 4, 2.4, i), (t) => 0.9 * (1 - t), [[0, 0xffa030, 240]], mo);
  }
  net(
    m,
    cung(nx, ny + 1, 19 * co, 9 * co, 0, TAU, 60),
    (t) => 2.4 + nhieu(t * 16, 1) * 2.2,
    [
      [0.6, 0x96683e, 240],
      [0.25, DAT[1], 235],
      [0, DAT[2], 215],
    ],
    mo,
  );
  for (let i = 0; i < 16; i++) {
    const g = i * 0.393;
    const [x, y] = [
      nx + cos(g) * (20 + bam(i, 3) * 4) * co,
      ny + 1 + sin(g) * (10 + bam(i, 4) * 2) * co,
    ];
    manh(m, x, y, 2 + bam(i, 5) * 1.8, i * 1.9, DAT, 255 * mo);
  }
  // quả trứng trồi dần; từ khung 3 nắp bật lên, hai mảnh dưới xoè ra
  const cao = [0, 13, 26, 27, 25, 20, 12, 7][k];
  const vo = (x, y) =>
    nhieu(x * 0.28, y * 0.28, 4) > 0.62
      ? 0xc03a22
      : x < nx - 4
        ? 0xfff2cc
        : x > nx + 6
          ? 0xc89458
          : 0xf0cf90;
  if (k >= 1 && k <= 2) {
    mang(
      m,
      [
        [nx - 11, ny + 2],
        [nx - 11.5, ny - cao * 0.55],
        [nx, ny - cao - 4],
        [nx + 11.5, ny - cao * 0.55],
        [nx + 11, ny + 2],
        [nx, ny + 5],
      ],
      vo,
      0x4a1c10,
    );
    if (k === 2)
      for (const [a, b] of [
        [
          [nx - 9, ny - 15],
          [nx + 9, ny - 19],
        ],
        [
          [nx + 1, ny - 18],
          [nx - 3, ny - 5],
        ],
      ])
        net(m, gay(a, b, 5, 3, 7), () => 1.3, [
          [0.4, 0xffffe0, 255],
          [0, 0xffb030, 255],
        ]);
  }
  if (k >= 3) {
    const q = k - 3;
    // hào quang trào từ ruột trứng
    if (q < 3)
      for (let i = 0; i < 9; i++) {
        const g = -PI / 2 + (i - 4) * 0.2;
        const L = [40, 46, 34][q] * (1 - abs(i - 4) * 0.09);
        net(
          m,
          [[nx + (i - 4) * 1.8, ny - 7], doi(nx + (i - 4) * 1.8, ny - 7, g, L)],
          (t) => 2.6 * (1 - t),
          [
            [0.55, 0xfff6c8, 215],
            [0, 0xffa838, 120],
          ],
          [1, 0.75, 0.4][q],
        );
      }
    // vỏ dưới: hai mảnh răng cưa ngả sang hai bên
    for (const s of [-1, 1]) {
      const nga = [1, 5, 8, 9, 10][q];
      mang(
        m,
        [
          [nx + s * 1, ny + 4],
          [nx + s * (10 + nga * 0.7), ny + 3],
          [nx + s * (12 + nga), ny - 9 + nga * 0.6, 1],
          [nx + s * (8 + nga * 0.8), ny - 6, 1],
          [nx + s * (6 + nga * 0.8), ny - 11 + nga * 0.6, 1],
          [nx + s * 3, ny - 3, 1],
        ],
        vo,
        0x4a1c10,
        255 * mo,
      );
    }
    // nắp vỏ và mảnh vụn văng
    for (let i = 0; i < 10; i++) {
      const g = -PI / 2 + (i - 4.5) * 0.3;
      const r = 17 + q * (6 + bam(i, 2) * 3);
      const [x, y] = [nx + cos(g) * r * 1.05, ny - 9 + sin(g) * r + q * q * 1.6];
      if (y < ny + 8)
        manh(
          m,
          x,
          y,
          max(1.6, 5 - q * 0.8 - (i % 3)),
          g + q,
          [0xfff2cc, 0xd8a468, 0x4a1c10],
          255 * mo,
        );
    }
    // khói uốn hình rắn bốc lên
    if (q >= 1)
      for (const s of [-1, 1]) {
        const ds = Array.from({ length: 20 }, (_, i) => [
          nx + s * (7 + sin(i * 0.5 + q * 1.3) * 3),
          ny - 6 - i * (0.9 + q * 0.2),
        ]);
        net(
          m,
          ds,
          (t) => 0.6 + t * 1.8,
          [
            [0.4, 0xffd8a0, 150],
            [0, 0xd86038, 95],
          ],
          mo,
        );
      }
  }
  return m;
}

/** CT-05 Quật đuôi (Thanh Xà): đuôi mảnh như roi trúc vụt NGƯỢC từ dưới lên, để lại ba vầng lưỡi liềm lục so le, lá trúc và cỏ đứt bay. */
function quatDuoiThanh(k) {
  const m = new Man(146, 246);
  const [nx, ny] = [4, 123];
  const chot = [56, 26, -22, -55, -58, -58][k];
  const mo = [1, 1, 1, 1, 0.62, 0.28][k];
  // ba vầng lưỡi liềm: vầng ngoài đi trước, vầng trong theo sau
  for (const [i, [r, day]] of [
    [134, 7.5],
    [103, 5.6],
    [74, 4],
  ].entries()) {
    const dau = min(57, chot + i * 9);
    const cuoi = min(57, [57, 57, 42, 14, -8, -24][k] + i * 5);
    if (cuoi - dau < 3) continue;
    const ds = cung(nx, ny, r, r, cuoi * DO, dau * DO, 60);
    // lưỡi dày về phía đầu vụt, đuôi vệt thuôn
    net(
      m,
      ds,
      (t) => day * sin(PI * t ** 1.7) ** 0.8 + 0.2,
      [
        [0.9, 0xf6ffd8, 250],
        [0.66, THANH.sang, 235],
        [0.34, THANH.than, 200],
        [0, THANH.toi, 130],
      ],
      mo * (1 - i * 0.12),
    );
  }
  // roi đuôi
  if (k <= 3) {
    const goc = [30, -8, -46, -56][k];
    const ds = Array.from({ length: 36 }, (_, i) => {
      const t = i / 35;
      return doi(nx, ny, (goc + (chot - goc) * t ** 1.5) * DO, 10 + t * 124);
    });
    thanRan(m, ds, (t) => 8 * (1 - t) ** 0.7 + 1.5, THANH, {
      vay: 6,
      mo: (t) => [0.85, 1, 1, 0.6][k] * em(0, 0.12, t),
    });
  }
  // cỏ bị xén: túm ngọn cỏ dọc đường quật, ngả theo chiều vụt
  for (let i = 0; i < 15; i++) {
    const g0 = 52 - i * 7.4;
    if (g0 < chot) continue;
    const [x, y] = doi(nx, ny, g0 * DO, 112 + bam(i, 1) * 14);
    for (let j = -1; j <= 1; j++)
      net(
        m,
        [
          [x + j * 2, y],
          [x + j * 3.4 - 2, y - 5 - bam(i, j + 5) * 3],
        ],
        (t) => 1.1 * (1 - t) + 0.3,
        [[0, j ? 0x2c7a34 : 0x6cc84c, 225]],
        mo,
      );
  }
  // lá trúc bay theo gió roi
  for (let i = 0; i < 22; i++) {
    const g0 = 50 - i * 4.8;
    const tuoi = k - (50 - g0) / 36;
    if (tuoi < 0.1 || tuoi > 3.6) continue;
    const [x, y] = doi(nx, ny, (g0 - tuoi * 5) * DO, 62 + ((i * 29) % 62) - tuoi * 3);
    const g = i * 1.7 + tuoi * 1.1;
    const L = 5.5 - tuoi * 0.6;
    mang(
      m,
      [
        [...doi(x, y, g, L), 1],
        doi(x, y, g + PI / 2, 1.7),
        [...doi(x, y, g + PI, L), 1],
        doi(x, y, g - PI / 2, 1.7),
      ],
      (_u, v) => (v < y ? THANH.sang : THANH.than),
      THANH.vien,
      tuoi > 2.6 ? 150 : 250,
      0.8,
    );
  }
  return xenNon(m, [nx, ny], 140, 60 * DO);
}

/** CT-06 Xà xung lao tới (Thanh Xà): đầu rắn lục bằng khí há nanh phóng thẳng, thân khí uốn sóng phía sau; cuối đường hai nanh khép lại cắn phập. */
function xaXungLaoToi(k) {
  const m = new Man(156, 84);
  const [nx, ny] = [114, 42];
  const mo = [0.8, 1, 1, 1, 1, 1, 0.7, 0.34][k];
  const dai = [16, 48, 84, 100, 100, 88, 64, 40][k];
  const song = (x) => sin((nx - x) * 0.085 + k * 1.5) * (7 + (nx - x) * 0.13);
  // vệt trườn: cỏ rạp thành đường sóng, hai mép sáng, giữa để trong
  const L = Array.from({ length: 46 }, (_, i) => {
    const x = nx - 8 - (i / 45) * dai;
    return [x, ny + song(x)];
  });
  const lui = k >= 6 ? 0.8 : 1;
  for (const s of [-1, 1])
    net(
      m,
      L.map(([x, y], i) => [x, y + s * 9 * (1 - i / 52)]),
      (t) => 2.1 * (1 - t) + 0.5,
      [
        [0.55, THANH.sang, 220],
        [0, THANH.toi, 150],
      ],
      mo * lui,
    );
  // thân khí: vảy hiện rõ gần đầu rồi tan
  if (k <= 5)
    thanRan(m, L, (t) => 7 * (1 - t * 0.8), THANH, {
      vay: 6,
      troi: k * 3,
      mo: (t) => 0.72 * (1 - t) ** 1.3 * mo,
    });
  // đầu rắn nhìn từ trên: tam giác hổ mang, mắt vàng hai bên, lưỡi chẻ, nanh
  const ha = [0.25, 0.7, 1, 1, 1, 0, 0, 0][k];
  if (k <= 5) {
    const q = [0.7, 0.95, 1, 1, 1, 1][k];
    const X = (u) => nx + u * q;
    const Y = (v) => ny + v * q;
    // sọ: nối hai nửa hàm ở gáy
    mang(
      m,
      [
        [X(-17), Y(-6)],
        [X(-9), Y(-14)],
        [X(3), Y(-12)],
        [X(10), Y(0)],
        [X(3), Y(12)],
        [X(-9), Y(14)],
        [X(-17), Y(6)],
      ],
      (_x, y) => (abs(y - ny) < 2 ? THANH.kim : 0x1a7a4c),
      THANH.vien,
      [170, 215, 235, 235, 235, 235][k],
    );
    for (const s of [-1, 1]) {
      // nửa hàm: há thì tách khỏi trục giữa
      const t = ha * 4.5;
      mang(
        m,
        [
          [X(-12), Y(s * 1)],
          [X(-15), Y(s * 11)],
          [X(-3), Y(s * 17)],
          [X(13), Y(s * (13 + t * 0.5))],
          [X(29), Y(s * (5 + t)), 1],
          [X(14), Y(s * (2 + t * 0.7))],
          [X(4), Y(s * 0.5)],
        ],
        (x, y, e) =>
          e < 2.6
            ? THANH.than
            : (floor((x + y * s) / 5) + floor((x - y * s) / 5)) % 2
              ? THANH.sang
              : 0x48d080,
        THANH.vien,
        [170, 215, 235, 235, 235, 235][k],
        1.4,
      );
      // mắt
      m.to((x, y) => {
        const d = hypot((x - X(8)) * 0.7, y - Y(s * (10 + t * 0.4)));
        return d < 2.6 ? [abs(y - Y(s * (10 + t * 0.4))) < 0.8 ? 0x201000 : 0xffd83a, 255] : null;
      });
      // nanh
      if (ha > 0.5)
        net(
          m,
          cong([X(21), Y(s * (5 + t))], [X(30), Y(s * (6 + t))], [X(31), Y(s * 5)]),
          (u) => 2.3 * (1 - u) + 0.3,
          [
            [0.4, 0xffffff, 255],
            [0, 0xd8e8b0, 255],
          ],
        );
    }
    // lưỡi chẻ
    if (k >= 1 && k <= 4) {
      const lx = X(18 + (k % 2) * 4);
      net(
        m,
        [
          [X(4), ny],
          [lx, ny],
        ],
        () => 1,
        [[0, 0xff3c50, 255]],
      );
      for (const s of [-1, 1])
        net(
          m,
          [
            [lx, ny],
            [lx + 6, ny + s * 3],
          ],
          () => 0.8,
          [[0, 0xff3c50, 255]],
        );
    }
  }
  // cú cắn: hai cặp nanh khép, vòng nứt + giọt nọc
  if (k >= 5) {
    const q = k - 5;
    for (const s of [-1, 1])
      for (const d of [0, 13])
        net(
          m,
          cong(
            [nx + 2 + d, ny + s * [27, 25, 24][q]],
            [nx + 21 + d, ny + s * 20],
            [nx + 12 + d, ny + s * [1, 4, 8][q]],
          ),
          (t) => 2.7 * (1 - t) ** 0.7 + 0.3,
          [
            [0.5, 0xffffff, 250],
            [0, THANH.sang, 220],
          ],
          [1, 0.8, 0.45][q],
        );
    for (let i = 0; i < 16; i++) {
      const [x, y] = doi(nx + 6, ny, i * 0.393, [17, 25, 30][q] + bam(i, 2) * 3);
      if (hypot(x - nx, y - ny) < 37)
        manh(
          m,
          x,
          y,
          [3.6, 3, 2][q],
          i * 0.393,
          [THANH.kim, THANH.than, THANH.vien],
          [255, 220, 130][q],
        );
    }
  }
  return xenLan(m, [nx, ny], 76);
}

const NGAY = "2026-12-25";
/** `boss` + `chieu` trỏ vào `BOSSES`; tên thẻ là `<Trùm>: <chiêu> (<hình>)`. `bam` = hình đi theo trùm lúc lao, còn lại đứng yên trên đất. */
const the = (boss, chieu, w, h, so_khung, neo, ve, ten, y, them = {}) => ({
  boss,
  chieu,
  w,
  h,
  so_khung,
  neo,
  ve,
  ten,
  ngay: NGAY,
  chu_thich: `${ten}: VẼ RIÊNG: ${y}`,
  ...them,
});
export const CT_RAN = {
  "CT-01": the(
    "mang",
    "quat_duoi",
    156,
    262,
    6,
    [4, 131],
    quatDuoiXich,
    "Xích Mãng: Quất đuôi (cone)",
    "đuôi vảy đỏ khổng lồ quật nửa vòng, chót đuôi cày đất thành rãnh nứt, vảy vàng bắn tung",
  ),
  "CT-02": the(
    "mang",
    "phun_doc",
    144,
    144,
    8,
    [72, 72],
    phunDocBuaVung,
    "Xích Mãng: Phun độc bủa vũng (pool)",
    "hai giọt nọc hình nanh cắm xuống, vũng độc trào từ hai lỗ nanh, sủi bọt, hơi độc uốn như rắn",
    { pha: { lap: [2, 5] } },
  ),
  "CT-03": the(
    "mang",
    "cuon_minh",
    158,
    92,
    8,
    [112, 46],
    cuonMinhLaoToi,
    "Xích Mãng: Cuộn mình lao tới (charge)",
    "thân cuộn thành bánh xe vảy lăn ầm ầm, ủi đất thành hai luống, cuối đường vảy vàng nổ tung",
    { bam: true },
  ),
  "CT-04": the(
    "mang",
    "goi_ran_con",
    84,
    84,
    8,
    [42, 58],
    goiRanCon,
    "Xích Mãng: Gọi rắn con (summon)",
    "đất nứt thành ổ, trứng rắn đội đất trồi lên, nứt sáng rồi bật vỏ (hiện ở chỗ từng rắn con chui ra)",
  ),
  "CT-05": the(
    "thanh_xa",
    "quat_duoi",
    146,
    246,
    6,
    [4, 123],
    quatDuoiThanh,
    "Thanh Xà: Quật đuôi (cone)",
    "đuôi mảnh như roi trúc vụt ngược từ dưới lên, ba vầng lưỡi liềm lục so le, lá trúc và cỏ đứt bay",
  ),
  "CT-06": the(
    "thanh_xa",
    "xau_xa",
    156,
    84,
    8,
    [114, 42],
    xaXungLaoToi,
    "Thanh Xà: Xà xung lao tới (charge)",
    "đầu rắn lục bằng khí há nanh phóng thẳng, thân uốn sóng phía sau, cuối đường hai nanh cắn phập",
    { bam: true },
  ),
};
