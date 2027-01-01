// Hiệu ứng CHIÊU TRÙM lô 21 (#3552): năm chiêu của Phúc Hải Giao (thân ngọc bích, vây buồm hổ phách, bụng ngà, băng hình vảy).
// Bốn chiêu trùng tên với các trùm giao khác nên khác hẳn dáng: đàn cá chuồn, vây xoè thành vành, vỏ ốc anh vũ, dải vảy xoắn.
import { Man, bam, cung, doi, em, mang, net, nhieu } from "./but.mjs";
import { manh, the, xenTron } from "./ct-but.mjs";
import { LONG_TUC_HAI_139 } from "./ct-chuan-139-lo5.mjs";

const { PI, abs, atan2, cos, exp, floor, hypot, log, max, min, sin } = Math;
const TAU = PI * 2;
const G = { sang: 0xb4ecd0, vua: 0x5cb898, than: 0x2c7c6c, toi: 0x184c4c, vien: 0x08201c };
const A = { sang: 0xffdc90, vua: 0xf0a044, than: 0xb8641c, toi: 0x6c3410, vien: 0x2c1408 };
const N = { bot: 0xffffff, sang: 0xc8f0f4, vua: 0x64b8c8, than: 0x2c7c98, toi: 0x184860 };
const NGA = 0xf0e8d0;
const du = (a, b) => ((a % b) + b) % b;

/** Cá chuồn nhìn từ trên, bơi về hướng `g`, dài `d`; `xoe` 0..1 là độ mở của đôi vây buồm. */
function caChuon(m, x, y, g, d, xoe, a) {
  const R = (u, v) => [x + (u * cos(g) - v * sin(g)) * d, y + (u * sin(g) + v * cos(g)) * d];
  for (const s of [-1, 1]) {
    const V = (u, v) => R(u, s * v * (0.25 + 0.75 * xoe));
    mang(
      m,
      [[...V(0.2, 0.05), 1], V(0.12, 0.34), [...V(-0.12, 0.52), 1], [...V(-0.16, 0.36), 1], [...V(-0.26, 0.32), 1], [...V(-0.24, 0.18), 1], [...V(-0.12, 0.05), 1]], // prettier-ignore
      (p, q) => (du(atan2(q - y, p - x) * 5.5, 1) < 0.3 ? A.than : hypot(p - x, q - y) > d * 0.3 ? A.sang : A.vua), // prettier-ignore
      A.vien,
      a,
      0.9,
    );
    mang(m, [[...R(-0.4, 0), 1], [...R(-0.62, s * 0.17), 1], R(-0.5, s * 0.03)], A.vua, A.vien, a, 0.7); // prettier-ignore
  }
  mang(
    m,
    [[...R(0.5, 0), 1], R(0.26, 0.1), R(-0.1, 0.085), [...R(-0.46, 0.02), 1], [...R(-0.46, -0.02), 1], R(-0.1, -0.085), R(0.26, -0.1)], // prettier-ignore
    (p, q) => {
      const n = -(p - x) * sin(g) + (q - y) * cos(g);
      return abs(n) < 0.7 ? G.sang : n < 0 ? G.vua : G.than;
    },
    G.vien,
    a,
    0.9,
  );
}

/** CT-134 Hàn Triều Phúc Hải: đàn cá chuồn ngọc xếp mũi tên rẽ triều lao dọc đường, vây hổ phách xoè, tới cuối đường thì lặn, nước toé (nửa cỡ). */
function danChuon(k) {
  const m = new Man(256, 62);
  const [nx, ny] = [2, 31];
  const X = 58 + k * 50; // mũi đàn nếu đường dài vô tận
  const mo = [1, 1, 1, 1, 1, 0.8, 0.5, 0.2][k];
  const DAN = [[0, 0], [23, -9], [23, 9], [48, -16.5], [48, 0], [48, 16.5], [73, -9], [73, 9]]; // prettier-ignore
  // nước triều: lưỡi sóng hình mũi tên, thân trong
  m.to((x, y) => {
    const e = abs(y - ny);
    const mep = min(250, X + 6 - e * 0.95 + 2 * sin(e * 0.9 + k));
    if (x < nx || x > mep || e > 26.5 + 1.5 * sin(x * 0.17 + k)) return null;
    if (x > mep - 2 && X < 256) return [N.bot, 240 * mo];
    const s = nhieu(x * 0.05 - k * 0.8, y * 0.22, 5);
    return [
      s > 0.66 ? N.sang : s > 0.4 ? N.vua : N.than,
      100 * mo * (1 - 0.5 * em(60, 170, X - x)),
    ];
  });
  for (const [i, [lui, lech]] of DAN.entries()) {
    const x = X - 12 - lui;
    const y = ny + lech + sin(k * 1.7 + i * 2);
    // hai vệt rẽ nước sau mỗi con
    for (const s of [-1, 1]) {
      const v = [];
      for (let u = max(nx, x - 52); u < min(x - 8, 250); u += 2)
        v.push([u, y + s * (1 + (x - u) * 0.075)]);
      net(m, v, (t) => 0.3 + t * 0.8, [[0, N.bot, 215]], mo);
    }
    if (x - 14 < nx) continue;
    if (x < 236)
      caChuon(m, x, y, 0.05 * sin(k * 2 + i), 22, 0.72 + 0.28 * sin(k * 1.4 + i * 1.3), 255 * mo);
    else {
      // lặn: vòng nước toé ở chỗ chui xuống
      const q = (x - 236) / 50;
      const r = 3 + q * 5;
      if (q < 2.4) {
        const [a, b] = [240 - 10 * bam(i, 2), ny + lech * 0.8];
        net(m, cung(a, b, r * 0.75, r, 0, TAU, 30), () => 1.1, [[0, N.bot, 245]], mo);
        for (let j = 0; j < 5; j++)
          m.sao(
            ...doi(a - 3, b, PI + (j - 2) * 0.5, r + 4 + 3 * bam(i, j)),
            1,
            N.sang,
            N.bot,
            250 * mo,
          );
      }
    }
  }
  for (let y = 0; y < 62; y++)
    for (let x = 0; x < 256; x++)
      if (abs(y + 0.5 - ny) > 29.4 || x > 251) m.data[(y * 256 + x) * 4 + 3] = 0;
  return m;
}

/** CT-135 Long Tức Phúc Hải: vây buồm hổ phách xoè từ đỉnh sang hai bên tới khép thành một vành quạt kín, gốc lợp vảy ngọc, rồi rách tan (nửa cỡ). */
function vayVanh(k) {
  const m = new Man(242, 242);
  const n = 121;
  const mo = [1, 1, 1, 0.62, 0.24][k];
  const mo2 = [0.3, 0.7, 1, 1, 1][k] * PI; // nửa góc đã xoè, tính từ đỉnh
  const SO = 20;
  const goc = (x, y) => atan2(x - n, -(y - n)); // 0 ở đỉnh
  m.to((x, y) => {
    const r = hypot(x - n, y - n);
    const g = goc(x, y);
    if (abs(g) > mo2 || r < 36 || r > 119) return null;
    const p = du((g / TAU) * SO + 0.5, 1); // 0.5 là giữa gân
    const xa = abs(p - 0.5) * 2; // 0 ở gân, 1 giữa hai gân
    const mep = 118 - 13 * xa ** 1.6 - (k >= 3 ? 16 * nhieu(g * 9, k, 3) : 0);
    if (r > mep) return null;
    if (r < 50) {
      // gốc vây: hai hàng vảy ngọc
      const h = r < 43 ? 0 : 1;
      const v = abs(du((g / TAU) * 40 + h / 2, 1) - 0.5) * 2;
      const q = (r - 36 - h * 7) / 7;
      if (q > 1 - 0.45 * v * v - 0.16) return [G.vien, 240 * mo];
      return [q < 0.35 ? G.than : G.vua, 235 * mo];
    }
    if (r > mep - 1.6) return [A.vien, 240 * mo];
    if (r > mep - 4) return [A.sang, 245 * mo];
    // lỗ rách khi tan
    if (k >= 3 && nhieu(x * 0.09, y * 0.09, 31) > 0.6) return null;
    const soc = du(r - 9 * xa + k * 3, 17) < 2.2; // vằn ngang theo nếp
    if (soc) return [A.than, 118 * mo];
    return [p < 0.5 ? A.vua : A.sang, 114 * mo];
  });
  for (let i = 0; i < SO; i++) {
    const g = du((i / SO) * TAU + PI, TAU) - PI;
    if (abs(g) > mo2 + 0.01) continue;
    const h = g - PI / 2;
    const P = [doi(n, n, h, 49), doi(n, n, h, 118)];
    net(m, P, (t) => 2.6 - t * 1.4, [[0, A.vien, 245]], mo);
    net(m, P, (t) => 1.6 - t * 0.9, [[0, A.than, 255]], mo);
    net(m, P, () => 0.6, [[0, NGA, 255]], mo);
  }
  // hai mép đang xoè có gờ sáng, nước văng theo
  if (k < 2)
    for (const s of [-1, 1]) {
      const h = s * mo2 - PI / 2;
      net(m, [doi(n, n, h, 37), doi(n, n, h, 116)], (t) => 3.2 - t * 1.6, [[0.5, N.bot, 255], [0, G.vua, 255]]); // prettier-ignore
      for (let i = 0; i < 12; i++)
        m.sao(...doi(n, n, h + s * (0.05 + 0.3 * bam(i, 1)), 42 + 70 * bam(i, 2)), 1 + (i % 2), N.sang, N.bot, 245); // prettier-ignore
    }
  if (k >= 2)
    for (let i = 0; i < 22; i++) {
      const p = doi(n, n, i * 2.4, 56 + 54 * bam(i, 4));
      if (i % 2) manh(m, ...p, 3.4, i, [A.sang, A.vua, A.vien], 255 * mo);
      else m.sao(...p, 2, N.sang, N.bot, 245 * mo);
    }
  for (let y = 0; y < 242; y++)
    for (let x = 0; x < 242; x++) {
      const d = hypot(x + 0.5 - n, y + 0.5 - n);
      if (d < 35.5 || d > 119.4) m.data[(y * 242 + x) * 4 + 3] = 0;
    }
  return m;
}

/** CT-136 Giao Long Ngâm: vỏ ốc anh vũ lớn cuộn quanh thân, vách ngăn sáng dần từ lòng ra miệng ốc, tiếng ngâm phả ra thành cung. */
function ocAnhVu(k) {
  const m = new Man(204, 204);
  const n = 102;
  const R = [46, 78, 97, 97, 97, 97][k];
  const mo = [1, 1, 1, 0.8, 0.5, 0.2][k];
  const g0 = -0.5 + [-1.5, -0.6, 0, 0.12, 0.2, 0.26][k]; // miệng ốc
  const b = log(2.7) / TAU;
  const BUOC = PI / 7;
  const sangToi = [3, 7, 14, 30, 40, 40][k]; // số vách tính từ lòng đã sáng
  m.to((x, y) => {
    const r = hypot(x - n, y - n);
    if (r < 9 || r > R) return null;
    const quet = du(g0 - atan2(y - n, x - n), TAU);
    const u = log(R / r) / b - quet;
    if (u < 0) {
      // nước rung mờ ngoài vỏ ốc, phủ kín tới rìa vùng trúng
      if (r > R - 1.6) return [N.sang, 110 * mo];
      const s = nhieu(x * 0.07, y * 0.07 + k * 0.5, 19);
      return [s > 0.56 ? N.sang : N.vua, (s > 0.56 ? 84 : 66) * mo];
    }
    const v = floor(u / TAU);
    const f = u / TAU - v; // 0 mép ngoài, 1 mép trong của vòng ốc
    const phi = quet + v * TAU;
    const day = 1.7 / (r * b * TAU); // một nét dày theo px
    if (f < day) return [G.vien, 250 * mo];
    if (f < day * 2.6) return [v ? G.sang : NGA, 250 * mo];
    const o = (phi + 0.55 * sin(PI * f)) / BUOC;
    const i = floor(o);
    if (phi < 0.5 && k >= 1) return [G.toi, (150 - 60 * f) * mo]; // lòng miệng ốc
    if (du(o, 1) * BUOC * r < 1.9) return [A.vien, 235 * mo];
    if (du(o, 1) * BUOC * r < 3.8) return [A.sang, 235 * mo];
    const sang = abs(i - (28 - sangToi)) < 2;
    if (sang) return [f < 0.5 ? NGA : A.sang, 200 * mo];
    return [i % 2 ? (f < 0.45 ? A.vua : A.than) : f < 0.45 ? G.vua : G.than, 116 * mo];
  });
  // tiếng ngâm: các cung gợn toả ra khắp phía đối diện vỏ ốc, đứt quãng
  for (let j = 0; j < 4; j++) {
    const r = min(97, (58 + j * 13 + k * 2) * (R / 97));
    const d = g0 + 0.16;
    const P = cung(n, n, r, r, d, d + [2.9, 2.1, 1.7, 2.5][j], 70).map(([x, y], i) =>
      doi(x, y, atan2(y - n, x - n), 1.5 * sin(i * 0.55 + k * 2 + j)),
    );
    // chỉ vẽ phần nằm NGOÀI vỏ ốc
    const Q = P.filter(([x, y]) => hypot(x - n, y - n) > R * exp(-b * du(g0 - atan2(y - n, x - n), TAU)) + 4); // prettier-ignore
    net(
      m,
      Q,
      (t) => 0.5 + 1.7 * sin(PI * t),
      [
        [0.7, N.bot, 245],
        [0, N.vua, 215],
      ],
      mo,
    );
  }
  if (k >= 2)
    for (let i = 0; i < 16; i++) {
      const [x, y] = doi(n, n, g0 + 0.2 + bam(i, 1) * 3, 56 + bam(i, 2) * 38);
      const r = 1.6 + 1.8 * bam(i, 3);
      net(m, cung(x, y, r, r, 0, TAU, 14), () => 0.6, [[0, i % 3 ? N.sang : A.sang, 245]], mo);
    }
  return xenTron(m, [n, n], 99);
}

/** CT-137 Cổ Lân Hộ Thể: MỘT dải vảy cổ lợp mí cuốn xoắn ốc từ đuôi lên đầu, nửa sau lưng tối, nửa trước sáng, trôi dần lên. */
function daiVay(k) {
  const m = new Man(118, 118);
  const t = du(k - 2, 4) / 4;
  const mo = [1, 1, 1, 1, 1, 1, 0.66, 0.26][k];
  const toi = [0.2, 0.62, 2, 2, 2, 2, 2, 2][k];
  const SO = 46;
  const V = [];
  for (let i = 0; i < SO; i++) {
    const s = (i + t) / SO;
    if (s > toi) continue;
    const a = s * TAU * 2.1 + 0.2;
    const no = sin(PI * min(1, s * 1.04)) ** 0.5;
    const roi = k >= 6 && bam(i, 3) > 0.45 ? (k - 5) * 9 : 0;
    V.push({ s, a, x: 59 + 48 * (0.72 + 0.28 * sin(PI * s)) * cos(a), y: 86 - s * 72 + 10 * sin(a) + roi, r: 9.5 * no, i }); // prettier-ignore
  }
  V.sort((p, q) => sin(p.a) - sin(q.a) || p.s - q.s);
  for (const v of V) {
    const truoc = sin(v.a) > -0.15;
    const r = v.r * (0.82 + 0.18 * sin(v.a));
    if (r < 1.5) continue;
    const w = r * (0.42 + 0.4 * abs(sin(v.a))); // nhìn nghiêng ở hai bên thì hẹp lại
    const sang = du(v.s * 2 - t, 1) < 0.16;
    mang(
      m,
      [[v.x - w, v.y - r * 0.75, 1], [v.x + w, v.y - r * 0.75, 1], [v.x + w, v.y + r * 0.15], [v.x, v.y + r, 1], [v.x - w, v.y + r * 0.15]], // prettier-ignore
      (x, y) => {
        const d = (y - v.y) / r + 0.55 * ((x - v.x) / w) ** 2;
        if (d > 0.42) return truoc ? A.sang : A.than;
        if (abs(x - v.x) < 0.7) return truoc ? G.sang : G.than;
        if (sang && truoc) return d < 0 ? N.bot : G.sang;
        return truoc ? (x < v.x ? G.vua : G.than) : G.toi;
      },
      G.vien,
      (truoc ? 255 : 175) * mo,
      0.9,
    );
  }
  return m;
}

/** CT-138 Băng Lân Phong Hải: mặt biển đông thành vảy băng lợp mí lan từ thân trùm ra, mỗi vảy loé trắng lúc vừa đông, mép dựng vây băng, rồi vỡ (nửa cỡ). */
function bangLan(k) {
  const m = new Man(184, 184);
  const n = 92;
  const F = [24, 47, 70, 90, 90, 90, 90, 90][k];
  const truoc = [0, 24, 47, 70, 90, 90, 90, 90][k];
  const mo = [1, 1, 1, 1, 1, 0.82, 0.5, 0.2][k];
  const q = 15;
  const vo = [0, 0, 0, 0, 0, 0.25, 0.5, 0.62][k];
  m.to((x, y) => {
    const d = hypot(x - n, y - n);
    if (d > 90) return null;
    // vảy sóng: hàng dưới đè hàng trên, tìm hàng thấp nhất chứa điểm
    for (let j = floor((y + q) / (q / 2)) + 1; j >= 0; j--) {
      const cy = j * (q / 2);
      const le = j % 2 ? q : 0;
      const i = Math.round((x - 1 - le) / (2 * q));
      const cx = 1 + le + i * 2 * q;
      const e = hypot(x - cx, y - cy);
      if (e > q || y > cy + 1) continue;
      const D = hypot(cx - n, cy - q / 2 - n) + 5 * (bam(i, j) - 0.5);
      if (D > F || bam(i + 40, j, 7) < vo) return null;
      const moi = D > truoc;
      if (e > q - 1.4) return [moi ? N.than : G.toi, (moi ? 225 : 118) * mo];
      if (e > q - 2.7) return [N.bot, (moi ? 245 : 155) * mo];
      if (moi) return e > q * 0.79 ? [N.sang, 225] : [N.bot, 118];
      if (e > q * 0.42 && e < q * 0.42 + 1.3) return [N.sang, 118 * mo];
      const t = bam(i, j, 3);
      return [t > 0.7 ? G.vua : t > 0.35 ? N.vua : N.than, 108 * mo];
    }
    return null;
  });
  // vây băng dựng ở mép vùng, chĩa ra ngoài, lớn nhỏ xen kẽ
  if (k >= 3 && k <= 6)
    for (let i = 0; i < 20; i++) {
      const g = (i / 20) * TAU + 0.08;
      const L = (i % 2 ? 14 : 21) * [0, 0, 0, 0.7, 1, 1, 0.8][k];
      const p = doi(n, n, g, 88 - L);
      if (k >= 5 && bam(i, 9) < vo) {
        manh(m, ...p, 3, g + i, [N.bot, N.vua, G.vien], 255 * mo);
        continue;
      }
      mang(
        m,
        [[...doi(...p, g + PI / 2, 5), 1], [...doi(...p, g, L), 1], [...doi(...p, g - PI / 2, 5), 1]], // prettier-ignore
        (x, y) => (-(x - p[0]) * sin(g) + (y - p[1]) * cos(g) < 0 ? N.bot : N.vua),
        G.vien,
        255 * mo,
        0.9,
      );
    }
  if (k >= 4)
    for (let i = 0; i < 20; i++) {
      const p = doi(n, n, i * 2.4, 18 + 62 * bam(i, 6));
      if (i % 2) manh(m, p[0], p[1] - (k - 4) * 3, 2.8, i + k, [N.bot, N.vua, G.vien], 255 * mo);
      else m.sao(...p, 1, N.sang, N.bot, 250 * mo);
    }
  return xenTron(m, [n, n], 89.4);
}

const PH = "phuc_hai_giao";
const TEN = "Phúc Hải Giao";
export const CT_PHUC_HAI = {
  "CT-134": the(PH, "han_trieu", 256, 62, 8, [2, 31], danChuon, `${TEN}: Hàn Triều Phúc Hải (line)`, "đàn cá chuồn ngọc xếp mũi tên rẽ triều lao dọc đường, vây hổ phách xoè, tới cuối thì lặn, nước toé (vẽ nửa cỡ)", { ti_le: 2 }), // prettier-ignore
  "CT-135": the(PH, "long_tuc", 242, 242, 5, [121, 121], vayVanh, `${TEN}: Long Tức Phúc Hải (ring)`, "vây buồm hổ phách xoè từ đỉnh sang hai bên tới khép thành vành quạt kín, gốc lợp vảy ngọc, rồi rách tan (vẽ nửa cỡ)", { ti_le: 2, u: LONG_TUC_HAI_139 }), // prettier-ignore
  "CT-136": the(PH, "long_ngam", 204, 204, 6, [102, 102], ocAnhVu, `${TEN}: Giao Long Ngâm (circleAt)`, "vỏ ốc anh vũ lớn cuộn quanh thân, vách ngăn sáng dần từ lòng ra miệng ốc, tiếng ngâm phả thành cung"), // prettier-ignore
  "CT-137": the(PH, "co_lan", 118, 118, 8, [59, 62], daiVay, `${TEN}: Cổ Lân Hộ Thể (buff)`, "một dải vảy cổ lợp mí cuốn xoắn ốc quanh thân từ đuôi lên đầu, ánh sáng trôi dọc dải, hết thì vảy rụng", { bam: true, pha: { lap: [2, 5] } }), // prettier-ignore
  "CT-138": the(PH, "bang_lan", 184, 184, 8, [92, 92], bangLan, `${TEN}: Băng Lân Phong Hải (circleAt)`, "mặt biển đông thành vảy băng lợp mí lan từ thân ra, vảy vừa đông loé trắng, mép dựng vây băng rồi vỡ (vẽ nửa cỡ)", { ti_le: 2 }), // prettier-ignore
};
