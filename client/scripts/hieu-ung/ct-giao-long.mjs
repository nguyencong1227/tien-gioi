// Hiệu ứng CHIÊU TRÙM lô 8 (#2894, mục 100.4): bốn chiêu của Trầm Uyên Lão Giao (đá cổ, rêu, dấu khắc sáng) và bốn chiêu của Long Huyết Giao Vương (long huyết, vảy vàng, san hô máu).
// Hai trùm trùng tên ba chiêu nên cố ý khác hẳn dáng. Không vẽ thân trùm, không ra ngoài tầm thật ở `BOSSES`.
import { LONG_TUC_MOI, SONG_GIAO_MOI } from "./ct-rong-ran-2.mjs";
import { Man, bam, cong, cung, doi, giot, mang, net, nhieu } from "./but.mjs";
import { DO, bui, manh, the, thanRan, xenLan, xenNon, xenTron } from "./ct-but.mjs";
import { LONG_NGAM_DA_139, LONG_NGAM_HUYET_139 } from "./ct-chuan-139-lo2.mjs";

const { PI, abs, atan2, cos, floor, hypot, max, min, sin } = Math;
const TAU = PI * 2;
const le = (x) => ((x % 1) + 1) % 1;
const DA = { sang: 0xb4beb8, vua: 0x7c8a88, toi: 0x4c5a5e, than: 0x303c44, vien: 0x141c22 };
const REU = [0x8cb85c, 0x4c7c40];
const NG = { trang: 0xf0fff4, sang: 0x8cf4d0, vua: 0x34b89c, toi: 0x146058 };
const SU = { trang: 0xffffff, sang: 0xd4f0f0, vua: 0x90c4cc, toi: 0x4c7c90, vien: 0x183444 };
const H = { trang: 0xffe4c8, sang: 0xff7058, vua: 0xc82440, toi: 0x80142c, vien: 0x2c0618 };
const V = { trang: 0xfffbd8, sang: 0xffdc6c, vua: 0xe0a028, toi: 0x8c5414 };

// ---------- Trầm Uyên Lão Giao ----------
/** Phiến đá cổ góc cạnh: `P` các đỉnh, mặt trên sáng, rêu bám mép, viền sẫm. */
function phienDa(m, P, a, hat = 0) {
  const cy = P.reduce((s, p) => s + p[1], 0) / P.length;
  mang(
    m,
    P.map(([x, y]) => [x, y, 1]),
    (x, y, e) => {
      const n = nhieu(x * 0.3 + hat * 7, y * 0.3, 4);
      if (e < 3.6 && n > 0.56) return REU[n > 0.7 ? 0 : 1];
      if (y > cy + 5) return DA.toi;
      return n > 0.62 ? DA.vua : y < cy - 3 ? DA.sang : DA.vua;
    },
    DA.vien,
    a,
  );
}
/** CT-45 Mãnh Phác: ba phiến đá cổ khắc dấu ghép thành mũi húc, đá lát hai bên bị hất dựng lên dọc đường; hết đà mũi đá vỡ. */
function manhPhac(k) {
  const m = new Man(170, 92);
  const [nx, ny] = [122, 46];
  const chay = [0.26, 0.58, 0.88, 1, 1, 1, 0.95, 0.9][k];
  const mo = [0.9, 1, 1, 1, 1, 0.95, 0.6, 0.28][k];
  // khe nứt giữa đường, ánh ngọc rỉ ra
  const khe = Array.from({ length: 13 }, (_, i) => [
    nx - 4 - i * 9.4 * chay,
    ny + (i % 2 ? 1 : -1) * (1.6 + bam(i, 2) * 3),
  ]);
  net(m, khe, (t) => 3.4 * (1 - t) + 0.7, [[0, DA.vien, 235]], mo);
  net(m, khe, (t) => 1.7 * (1 - t) + 0.2, [[0, NG.vua, 240]], mo);
  // đá lát bật dựng: càng gần trùm càng nghiêng cao
  for (let i = 0; i < 7; i++)
    for (const s of [-1, 1]) {
      const x = nx - 14 - i * 15.4 - (s > 0 ? 5 : 0);
      if (nx - x > 116 * chay) continue;
      const cao =
        max(0.25, 1 - i * 0.12 - (k >= 5 ? (k - 4) * 0.2 : 0)) * (0.85 + bam(i, s + 3) * 0.3);
      const y = ny + s * 31;
      const [w, h] = [6.4, 11 * cao];
      const ng = -5 * cao;
      phienDa(
        m,
        [
          [x - w, y + 6],
          [x - w + ng, y + 6 - h * 1.35],
          [x + w + ng, y + 4 - h * 1.35],
          [x + w, y + 5],
        ],
        250 * mo,
        i,
      );
      if (k >= 1 && i < 3) bui(m, x + 4, y + 5, 5.5, 130 * mo, 0x9ca89c);
    }
  // mũi húc
  const vo = k >= 6 ? (k - 5) * 7 : 0;
  const z = [0.72, 0.9, 1, 1, 1, 1, 0.9, 0.8][k];
  const rung = k % 2;
  const o = (x, y, dx = 0, dy = 0) => [nx + (x + dx * vo) * z + rung, ny + (y + dy * vo) * z];
  for (const s of [-1, 1]) {
    const d = [-0.4, s * 0.8];
    phienDa(
      m,
      [
        o(-14, s * 42, ...d),
        o(-6, s * 24, ...d),
        o(16, s * 11, ...d),
        o(28, s * 15, ...d),
        o(12, s * 33, ...d),
      ],
      255 * mo,
      s + 5,
    );
    // dấu khắc: vòng xoắn và ba vạch
    const c = o(8, s * 23, ...d);
    net(
      m,
      Array.from({ length: 26 }, (_, i) => doi(...c, i * 0.42 + s, 0.4 + i * 0.22)),
      () => 0.7,
      [[0, k % 2 ? NG.trang : NG.sang, 255]],
      mo,
    );
    for (let i = 0; i < 3; i++) {
      const p = o(-6 + i * 2.6, s * (30 + i * 1.4), ...d);
      net(m, [p, [p[0] - 2, p[1] + s * 5]], () => 0.6, [[0, NG.sang, 250]], mo);
    }
  }
  phienDa(
    m,
    [o(43, 0, 0.8), o(28, -12, 0.8), o(15, -8, 0.8), o(20, 0, 0.8), o(15, 8, 0.8), o(28, 12, 0.8)],
    255 * mo,
    9,
  );
  net(m, [o(38, 0, 0.8), o(24, 0, 0.8)], () => 0.8, [[0, NG.trang, 255]], mo);
  for (const s of [-1, 1])
    net(m, [o(33, s * 2, 0.8), o(27, s * 7, 0.8)], () => 0.6, [[0, NG.sang, 255]], mo);
  if (vo)
    for (let i = 0; i < 14; i++)
      manh(
        m,
        ...doi(nx + 16, ny, i * 0.47 - 1.2, 14 + bam(i, 7) * 15 + vo * 0.4),
        3.6,
        i * 1.3,
        [DA.sang, DA.toi, DA.vien],
        250 * mo,
      );
  return xenLan(m, [nx, ny], 88);
}

/** CT-46 Hàn Giao Thổ Tức: hơi thở già phun ra bảy dải râu sương, đầu dải cuộn xoắn như mây chạm; sương muối rơi lại trên đất. */
function hanGiaoThoTuc(k) {
  const m = new Man(154, 262);
  const [nx, ny] = [3, 131];
  const dai = [0.36, 0.72, 1, 1, 1, 1][k];
  const mo = [0.95, 1, 1, 0.62, 0.48, 0.26][k];
  // nền sương mỏng
  m.to((x, y) => {
    const [dx, dy] = [x - nx, y - ny];
    const r = hypot(dx, dy);
    const g = abs(atan2(dy, dx));
    if (r > 147 * dai || g > PI / 3) return null;
    const s = nhieu(r * 0.045 - k * 0.55, atan2(dy, dx) * 5, 6);
    return s > 0.55 ? [s > 0.7 ? SU.sang : SU.vua, (s > 0.7 ? 120 : 86) * mo] : null;
  });
  const ds = [-51, -34, -17, 0, 17, 34, 51].map((g0, i) => {
    const g = g0 * DO;
    const s = g0 === 0 ? (k % 2 ? 1 : 1) : g0 < 0 ? 1 : -1; // cuộn vào trong nón
    const xa = (i % 2 ? 96 : 128) * dai;
    const L = [];
    for (let j = 0; j <= 30; j++) {
      const t = j / 30;
      L.push(doi(nx, ny, g + sin(t * 5 + i * 1.7 - k * 0.9) * 0.045 * t, 16 + (xa - 16) * t));
    }
    const p = L.at(-1);
    const R = (i % 2 ? 11 : 13) * (0.55 + 0.45 * dai);
    const c = doi(...p, g + (s * PI) / 2, R);
    const xoay = [3.4, 5.6, 8, 8.8, 9.4, 9.8][k];
    for (let j = 1; j <= 46; j++) {
      const t = (j / 46) * xoay;
      L.push(doi(...c, g - (s * PI) / 2 + s * t, R * max(0.12, 1 - t / 11)));
    }
    return L;
  });
  for (const [i, L] of ds.entries()) {
    const w = (i % 2 ? 2.2 : 2.8) * [1, 1, 1, 0.85, 0.7, 0.6][k];
    const r = (t) => w * (0.45 + 0.85 * sin(PI * min(1, 0.12 + t * 0.95)));
    net(m, L, (t) => r(t) + 1.1, [[0, SU.vien, 235]], mo);
    net(
      m,
      L,
      r,
      [
        [0.86, SU.trang, 255],
        [0.52, SU.sang, 255],
        [0, SU.vua, 250],
      ],
      mo,
    );
  }
  // hạt sương muối sáu cạnh rơi lại
  if (k >= 2)
    for (let i = 0; i < 22; i++) {
      const g = (-54 + bam(i, 1) * 108) * DO;
      const [x, y] = doi(nx, ny, g, 45 + bam(i, 2) * 96);
      m.sao(x, y, 2, SU.vua, SU.trang, 245 * mo);
    }
  return xenNon(m, [nx, ny], 149, PI / 3);
}

/** CT-47 Hàn Triều Phúc Hải (Lão Giao): MỘT con sóng bạc đầu uốn cong đè tới, vuốt bọt chồm về trước, cuốn phiến đá và rong; để lại vệt nước. */
function hanTrieuDa(k) {
  const m = new Man(250, 60);
  const [nx, ny] = [2, 30];
  const X = [18, 62, 108, 154, 198, 224, 224, 224][k];
  const mo = [0.95, 1, 1, 1, 1, 0.9, 0.62, 0.28][k];
  // vệt nước đã tràn qua (chính là vùng nguy hiểm nên phải thấy được trên cỏ sáng): lõi xanh trầm, hai mép bọt trắng, gợn dài bên trong
  m.to((x, y) => {
    const dy = y - ny;
    const gan = max(0, 1 - (X - x) / (k <= 5 ? 150 : 260));
    if (x < nx || !gan) return null;
    if (x > X - (k > 5 ? 16 * nhieu(4, y * 0.17, 9) + dy * dy * 0.03 : 0)) return null;
    const mep = 25.5 - 9 * nhieu(x * 0.09, dy > 0 ? 3 : 8, 5) - (1 - gan) * 5;
    if (abs(dy) > mep) return null;
    const dam = (0.45 + 0.55 * gan) * min(1, gan * 5);
    if (abs(dy) > mep - 1) return [SU.toi, 205 * mo * dam];
    if (abs(dy) > mep - 3.4) return [SU.trang, 228 * mo * dam];
    const s = nhieu(x * 0.05 - k * 0.3, y * 0.28, 2);
    if (s > 0.64) return [SU.sang, 190 * mo * dam];
    return [s > 0.46 ? 0x3c84a8 : 0x28648c, 160 * mo * dam];
  });
  // rong rách và đá vụn nằm lại
  for (let i = 0; i < 9; i++) {
    const x = 14 + i * 25 + bam(i, 1) * 8;
    if (x > X - 16) continue;
    const y = ny + (bam(i, 2) - 0.5) * 38;
    if (i % 3 === 0) manh(m, x, y, 5, bam(i, 3) * 6, [DA.sang, DA.toi, DA.vien], 245 * mo);
    else {
      const ds = Array.from({ length: 16 }, (_, j) => [
        x - 7 + j,
        y + sin(j * 0.75 + i + k * 0.5) * 2.4,
      ]);
      net(m, ds, (t) => 1.7 * sin(PI * t) + 0.4, [[0, REU[i % 2], 240]], mo);
    }
  }
  if (k <= 5) {
    const day = [14, 22, 27, 28, 25, 13][k];
    // thân sóng: lưỡi liềm lồi về trước, bụng tối, lưng nhiều lớp nước
    m.to((x, y) => {
      const v = (y - ny) / 27;
      if (abs(v) > 1) return null;
      const truoc = X + 13 * (1 - v * v);
      const sau = truoc - day * (1 - abs(v) ** 3 * 0.5) - 3;
      if (x > truoc || x < sau) return null;
      const t = (truoc - x) / (truoc - sau);
      if (t > 0.93 || abs(v) > 0.96) return [SU.vien, 250 * mo];
      const lop = le(t * 3.2 + sin(y * 0.35) * 0.12);
      return [t < 0.2 ? SU.sang : lop < 0.2 ? SU.sang : lop < 0.62 ? 0x3c7c94 : 0x245468, 250 * mo];
    });
    // vuốt bọt: năm móc lớn quặp về giữa, chồm qua mặt trước; bọt lấm tấm quanh gốc móc
    for (let i = 0; i < 15; i++) {
      const v = (i - 7) / 7.4;
      m.to((x, y) => {
        const d = hypot(x - X - 13 * (1 - v * v) + 2, y - ny - v * 26);
        return d < 2.6 + bam(i, k) ? [d < 1.7 ? SU.trang : SU.sang, 255 * mo] : null;
      });
    }
    for (const v of [-0.82, -0.42, 0, 0.42, 0.82]) {
      const [x, y] = [X + 13 * (1 - v * v) - 3, ny + v * 26];
      const L = (v === 0 ? 15 : abs(v) < 0.6 ? 14 : 11) * (k === 0 ? 0.6 : k === 5 ? 1.2 : 1);
      const s = v <= 0 ? 1 : -1;
      const c = cong(
        [x - 5, y - s * 3],
        [x + L * 0.6, y - s * 5],
        [x + L * 1.15, y + s * 1],
        [x + L * 0.55, y + s * 5.5],
        30,
      );
      net(m, c, (t) => 3.4 * (1 - t) ** 0.8 + 1.3, [[0, SU.vien, 250]], mo);
      net(
        m,
        c,
        (t) => 2.5 * (1 - t) ** 0.8 + 0.4,
        [
          [0.45, SU.trang, 255],
          [0, SU.sang, 255],
        ],
        mo,
      );
      m.phu(x + L + 3 + bam(k, y) * 3, y + (bam(y, k, 2) - 0.5) * 8, SU.trang, 240 * mo);
    }
    // phiến đá bị cuốn trong lòng sóng
    for (const [i, v] of [-0.5, 0.1, 0.62].entries()) {
      const [x, y] = [X + 1 + 13 * (1 - v * v) - 9, ny + v * 27];
      const g = k * 1.1 + i * 2;
      phienDa(
        m,
        [0, 1, 2, 3].map((j) => doi(x, y, g + j * 1.57 + (j % 2) * 0.35, 5)),
        255 * mo,
        i,
      );
    }
  }
  if (k >= 5)
    for (let i = 0; i < 12; i++) {
      const [x, y] = doi(X + 3, ny, -1.25 + i * 0.227, 10 + (k - 5) * 4 + bam(i, 4) * 7);
      m.sao(x, y, 1, SU.vua, SU.trang, 245 * mo);
    }
  for (let y = 0; y < 60; y++)
    for (let x = 0; x < 250; x++)
      if (abs(y + 0.5 - ny) > 27.4 || x > 247) m.data[(y * 250 + x) * 4 + 3] = 0;
  return m;
}

/** CT-48 Giao Long Ngâm (Lão Giao): nền đá cổ ba vòng phiến khắc dấu hiện quanh thân; tiếng ngâm đẩy từng vòng nảy lên, từ trong ra ngoài. */
function longNgamDa(k) {
  const m = new Man(204, 204);
  const n = 102;
  const mo = [0.9, 1, 1, 1, 0.62, 0.28][k];
  const vong = [
    [21, 41, 6, 0.2],
    [45, 68, 10, 0.55],
    [72, 98, 14, 0.1],
  ];
  const phien = (x, y, i) => {
    const [r0, r1, so, lech] = vong[i];
    const [dx, dy] = [x - n, y - n];
    const r = hypot(dx, dy);
    if (r < r0 || r > r1) return null;
    const q = le((atan2(dy, dx) + lech) / TAU) * so;
    const j = floor(q);
    const giua = (r0 + r1) / 2;
    const u = ((q - j - 0.5) * TAU * giua) / so; // dọc cung
    const rong = (TAU * giua) / so;
    const e = min(r - r0, r1 - r, ((0.5 - abs(q - j - 0.5)) * TAU * r) / so - 1.4);
    if (e < 0) return null;
    // góc phiến sứt
    if (bam(j, i, 3) > 0.45 && r1 - r + rong / 2 - abs(u) < 5) return null;
    return { e, u, v: r - giua, j, r };
  };
  const dau = ({ u, v, j }, i) => {
    const t = floor(bam(j, i, 9) * 4);
    const d = hypot(u, v);
    if (t === 0) return abs(d - 6) < 0.9 || d < 1.8;
    if (t === 1) return abs(v) < 6 && [-5, 0, 5].some((c) => abs(u - c) < 0.9);
    if (t === 2) return abs(u) < 8 && [-4, 1].some((c) => abs(v - c - abs(u) * 0.45) < 0.9);
    return abs(u) < 9 && [-3.5, 3.5].some((c) => abs(v - c - 1.8 * sin(u * 0.75)) < 0.9);
  };
  for (const i of [0, 1, 2]) {
    if (i > k) continue;
    const nay = k >= 1 && k <= 3 && k - 1 === i ? 6 : 0;
    const sang = nay || (k === 0 && i === 0);
    // nảy so le: phiến chẵn bật lên, phiến lẻ nằm yên
    const bat = (x, y) => {
      const p = phien(x, y, i);
      return p && p.j % 2 === 0 ? p : null;
    };
    m.to((x, y) => {
      const len = nay ? bat(x, y + nay) : null;
      const p = len ?? phien(x, y, i);
      const canh = nay && !len && [1, 2, 3, 4, 5, 6].some((c) => bat(x, y + nay - c));
      if (!p || canh || (nay && !len && p.j % 2 === 0)) {
        return canh ? [DA.vien, 245 * mo] : null; // cạnh dày của phiến đang bật
      }
      if (p.e < 1.2) return [DA.vien, (len || sang ? 235 : 118) * mo];
      if (dau(p, i)) return [sang ? NG.trang : NG.vua, (sang ? 255 : 118) * mo];
      const h = nhieu(x * 0.2, y * 0.2, 5 + i);
      const a = (len ? 205 : 116) * mo;
      if (sang && (len || !nay) && p.e < 2.6) return [NG.sang, 240 * mo];
      if (p.e < 4.5 && h > 0.6) return [REU[1], a];
      return [h > 0.6 ? DA.sang : h > 0.36 ? DA.vua : DA.toi, a];
    });
    // bụi bật quanh vòng đang nảy
    if (nay)
      for (let j = 0; j < 10 + i * 5; j++) {
        const g = (j * TAU) / (10 + i * 5) + 0.1;
        const [x, y] = doi(n, n, g, min(93, vong[i][1] + 2));
        manh(m, x, y - 5 - bam(j, 5) * 5, 2.6, j, [DA.sang, DA.toi, DA.vien], 245);
      }
  }
  return xenTron(m, [n, n], 99);
}

// ---------- Long Huyết Giao Vương ----------
/** Đầu giao nhìn từ trên: mõm tại (x, y), hướng `g`, cỡ `z`; hai mầm sừng ngà, râu vàng, bờm lửa. `C` bộ màu. */
function dauGiao(m, x, y, g, z, C, a) {
  const [c, s] = [cos(g), sin(g)];
  const o = (u, v, q) => [x + (u * c - v * s) * z, y + (u * s + v * c) * z, ...(q ? [1] : [])];
  for (const b of [-1, 1]) {
    // bờm lửa ba lưỡi
    for (const [u, v, d] of [
      [-16, 6, 13],
      [-20, 3, 15],
      [-13, 9, 9],
    ])
      net(
        m,
        cong(o(u, b * v), o(u - d * 0.5, b * (v + 4)), o(u - d, b * (v + 1)), undefined, 20),
        (t) => 2.6 * z * (1 - t) + 0.3,
        [
          [0.5, C.bom[0], a],
          [0, C.bom[1], a],
        ],
      );
    const rau = cong(o(-3, b * 4), o(2, b * 12), o(-10, b * 15), undefined, 24);
    net(m, rau, (t) => 1.1 * (1 - t) + 0.4, [[0, V.sang, a]]);
  }
  mang(
    m,
    [
      o(0, 0),
      o(-3, -4),
      o(-9, -4.6),
      o(-14, -8),
      o(-21, -6),
      o(-23, 0),
      o(-21, 6),
      o(-14, 8),
      o(-9, 4.6),
      o(-3, 4),
    ],
    (px, py) => {
      const v = (-(px - x) * s + (py - y) * c) / z;
      return abs(v) < 1.3 ? C.sang : v > 3.6 ? C.toi : C.vua;
    },
    C.vien,
    a,
    1.2,
  );
  for (const b of [-1, 1]) {
    net(m, [o(-15, b * 5), o(-21, b * 9)], (t) => (2.6 - t * 1.6) * z + 0.5, [[0, C.vien, a]]);
    net(m, [o(-15, b * 5), o(-21, b * 9)], (t) => (1.8 - t * 1.3) * z, [[0, V.trang, a]]);
    const mat = o(-10.5, b * 3.4);
    m.sao(...mat, 1, V.sang, V.trang, a);
    m.phu(...o(-1.6, b * 1.5), C.vien, a);
  }
}
const MAU = { sang: H.sang, vua: H.vua, toi: H.toi, vien: H.vien, bom: [V.sang, H.sang] };
const NUOC = {
  sang: 0xc8f0ff,
  vua: 0x4c94d8,
  toi: 0x28509c,
  vien: 0x101c48,
  bom: [0xffffff, 0x90c8f4],
};

/** CT-49 Hàn Triều Phúc Hải (Giao Vương): hai con giao, một nước một máu, bện nhau như thừng lao thẳng; cuối đường nổ thành hoa nước đỏ. */
/** `giaoMoi(m, k, {X, duoi, mo})`: bản U thay hai con giao (`ct-rong-ran-2.mjs`); bỏ trống là bản T. */
function songGiaoBen(k, giaoMoi = null) {
  const m = new Man(254, 60);
  const [nx, ny] = [2, 30];
  const X = [30, 78, 122, 186, 236, 236, 236, 236][k];
  const mo = [0.95, 1, 1, 1, 1, 0.85, 0.55, 0.26][k];
  const duoi = [2, 2, 10, 82, 146, 176, 200, 220][k];
  const w = (x) => min(1, (x - nx) / 26);
  const pha = (x) => x * 0.072 - k * 0.6;
  // rãnh nước hai màu để lại
  for (const s of [-1, 1]) {
    const L = Array.from({ length: 60 }, (_, i) => {
      const x = nx + ((X - 8 - nx) * i) / 59;
      return [x, ny + s * (22 + 1.8 * sin(x * 0.16 + s))];
    });
    net(m, L, (t) => 0.6 + 1.7 * sin(PI * t), [[0, s < 0 ? NUOC.vua : H.vua, 190]], mo);
  }
  if (giaoMoi) giaoMoi(m, k, { X, duoi, mo });
  else if (k <= 5) {
    const N = 90;
    const than = (s) =>
      Array.from({ length: N + 1 }, (_, i) => {
        const x = duoi + ((X - 14 - duoi) * i) / N;
        return [x, ny + s * 15.5 * w(x) * sin(pha(x)), s * cos(pha(x)), i / N];
      });
    const hai = [than(1), than(-1)];
    // vẽ từng khúc theo chiều sâu để hai thân bện qua nhau
    for (const tren of [false, true])
      for (const [q, C] of [NUOC, MAU].entries()) {
        let doan = [];
        const xa = () => {
          if (doan.length > 1) {
            const r = (t) => {
              const u = doan[min(doan.length - 1, floor(t * doan.length))][3];
              return 1.4 + 4.6 * min(1, u * 2.4);
            };
            const d = doan.map(([x, y]) => [x, y]);
            net(m, d, (t) => r(t) + 1.2, [[0, C.vien, 245]], mo);
            net(
              m,
              d,
              r,
              [
                [0.7, C.sang, 250],
                [0.25, C.vua, 250],
                [0, C.toi, 250],
              ],
              mo,
            );
            // vảy: vạch ngang
            for (let j = 2; j < d.length - 1; j += 3) {
              const g = atan2(d[j][1] - d[j - 1][1], d[j][0] - d[j - 1][0]) + PI / 2;
              const e = r(j / d.length) * 0.7;
              net(
                m,
                [doi(...d[j], g, -e), doi(...doi(...d[j], g, e), g - PI / 2, 1.5)],
                () => 0.5,
                [[0, C.toi, 220]],
                mo,
              );
            }
          }
          doan = [];
        };
        for (const p of hai[q]) {
          if (p[2] > 0 !== tren) xa();
          else doan.push(p);
        }
        xa();
      }
    if (k <= 4)
      for (const [q, s] of [1, -1].entries()) {
        const d = hai[q];
        const g = atan2(d[N][1] - d[N - 4][1], d[N][0] - d[N - 4][0]) * 0.5;
        dauGiao(
          m,
          d[N][0] + 13,
          max(ny - 13, min(ny + 13, d[N][1] + s * 2)),
          g,
          0.8,
          q ? MAU : NUOC,
          255 * mo,
        );
      }
  }
  if (k >= 5)
    for (let i = 0; i < 26; i++) {
      const g = (i / 26) * TAU;
      const r = 7 + (k - 5) * 6 + bam(i, 3) * 8;
      const [x, y] = [X - 10 + cos(g) * r * 1.3, ny + sin(g) * min(24, r)];
      giot(
        m,
        x,
        y,
        2.4 - (k - 5) * 0.4,
        g,
        mo,
        i % 2 ? [H.trang, H.sang, H.toi] : [0xffffff, NUOC.sang, NUOC.toi],
      );
    }
  for (let y = 0; y < 60; y++)
    for (let x = 0; x < 254; x++) if (abs(y + 0.5 - ny) > 27.4) m.data[(y * 254 + x) * 4 + 3] = 0;
  return m;
}

/** Xén mọi điểm ra ngoài vành trúng của CT-50. */
function xenVanh(m, n) {
  for (let y = 0; y < 244; y++)
    for (let x = 0; x < 244; x++) {
      const d = hypot(x + 0.5 - n, y + 0.5 - n);
      if (d < 35.5 || d > 119.5) m.data[(y * 244 + x) * 4 + 3] = 0;
    }
  return m;
}

/** CT-50 Long Tức Phúc Hải: con giao máu khổng lồ bơi quấn quanh vành vùng, xoáy từ trong ra ngoài, kéo theo sóng bọt; lòng vòng để trống. */
/** `longMoi(m, k, {quay, sai, mo})`: bản U thay con giao (`ct-rong-ran-2.mjs`); bỏ trống là bản T. */
function longTuc(k, longMoi = null) {
  const m = new Man(244, 244);
  const n = 122;
  const mo = [1, 1, 1, 0.72, 0.3][k];
  const quay = [0.2, 1.5, 2.8, 3.7, 4.3][k];
  const sai = [2.3, 3.9, 5.2, 5.5, 5.6][k];
  const [rd, rt] = [[62, 78, 90, 96, 99][k], [44, 46, 50, 56, 62][k]];
  // sóng bọt mép ngoài
  for (let i = 0; i < 9; i++) {
    const g = quay - i * 0.62 - 0.1;
    if (i * 0.62 > sai + 0.4) continue;
    const r = min(117, rd + 19 - i * 0.6);
    const L = cung(n, n, r, r, g - 0.46, g, 24);
    net(
      m,
      L,
      (t) => 0.5 + 2.1 * t,
      [
        [0.4, 0xffffff, 245],
        [0, NUOC.vua, 225],
      ],
      mo,
    );
    const mui = L.at(-1);
    net(
      m,
      cong(mui, doi(...mui, g + PI / 2, 5), doi(...mui, g + PI + 0.5, 6), undefined, 12),
      (t) => 1.9 * (1 - t) + 0.4,
      [[0, 0xffffff, 240]],
      mo,
    );
  }
  if (longMoi) return xenVanh(longMoi(m, k, { quay, sai, mo }), n);
  const N = 84;
  const than = Array.from({ length: N + 1 }, (_, i) => {
    const t = i / N; // 0 đuôi .. 1 đầu
    const g = quay - sai * (1 - t);
    return doi(n, n, g, rt + (rd - rt) * t + 3.4 * sin(t * 17 - k) * (1 - t * 0.6));
  });
  thanRan(
    m,
    than,
    (t) => 1.5 + 9.5 * min(1, t * 1.9) * (t > 0.92 ? 1 - (t - 0.92) * 3 : 1),
    { vien: H.vien, toi: H.toi, than: H.vua, sang: H.sang, kim: V.sang, bung: V.vua },
    { troi: k * 5, mo: () => 0.62 * mo, vay: 8 },
  );
  // bờm lửa chạy dọc sống lưng, mỗi khóm một lưỡi
  for (let i = 10; i < N - 4; i += 5) {
    const [a, b] = [than[i], than[i + 1]];
    const g = atan2(b[1] - a[1], b[0] - a[0]);
    const goc = doi(...a, g - PI / 2, 5.5);
    const L = 6 + 3 * sin(i + k * 2);
    net(
      m,
      cong(
        goc,
        doi(...goc, g - PI / 2, L * 0.7),
        doi(...goc, g + PI + 0.55, L * 1.35),
        undefined,
        16,
      ),
      (t) => 2.7 * (1 - t) + 0.3,
      [
        [0.55, V.sang, 250],
        [0, H.sang, 240],
      ],
      mo,
    );
  }
  const [p, q] = [than[N], than[N - 3]];
  const g = atan2(p[1] - q[1], p[0] - q[0]);
  dauGiao(m, ...doi(...p, g, 17), g, 1.25, MAU, 255 * mo);
  return xenVanh(m, n);
}

/** CT-51 Giao Long Ngâm (Giao Vương): tiếng ngâm rung thành ba vòng sóng, mỗi vòng hai sợi máu và vàng bện ngược pha, hạt ngọc ở chỗ giao. */
function longNgamSong(k) {
  const m = new Man(204, 204);
  const n = 102;
  const mo = [1, 1, 1, 1, 0.6, 0.26][k];
  const R = [25, 48, 70, 84, 86, 86][k];
  const SO = 8;
  for (const i of [2, 1, 0]) {
    const r = R - i * 25;
    if (r < 18) continue;
    const bd = min(11, r * 0.2) * (1 - i * 0.12);
    const pha = (i * PI) / SO + k * 0.11;
    const soi = (s) =>
      Array.from({ length: 181 }, (_, j) => {
        const g = (j / 180) * TAU;
        return doi(n, n, g, r + s * bd * sin((g - pha) * SO));
      });
    const day = [2.8, 2.2, 1.7][i];
    const nhat = mo * [1, 0.45, 0.4][i]; // vòng đã qua nhạt dần
    for (const [q, s] of [-1, 1].entries()) {
      const L = soi(s);
      net(m, L, () => day + 1.1, [[0, H.vien, 235]], nhat);
      net(
        m,
        L,
        () => day,
        q
          ? [
              [0.6, V.trang, 255],
              [0.25, V.sang, 255],
              [0, V.vua, 250],
            ]
          : [
              [0.6, H.sang, 255],
              [0, H.vua, 250],
            ],
        nhat,
      );
    }
    // hạt ngọc ở chỗ hai sợi giao, cách một chỗ một hạt
    for (let j = 0; j < SO; j++) {
      const [x, y] = doi(n, n, pha + (j * TAU) / SO, r);
      const z = 4.2 - i * 0.8;
      m.to((u, v) => {
        const d = hypot(u - x, v - y);
        if (d > z) return null;
        return [d > z - 1.1 ? H.vien : u < x && v < y ? 0xffffff : 0xffb8a8, 255 * nhat];
      });
    }
  }
  // tia rung ngắn trước vòng ngoài cùng
  if (k <= 3)
    for (let j = 0; j < SO * 2; j++) {
      const g = ((j + 0.5) * TAU) / (SO * 2) + k * 0.11;
      const a = R + 9;
      if (j % 2 === 0 && a < 95)
        net(m, [doi(n, n, g, a), doi(n, n, g, min(98, a + 8))], (t) => 1.5 * (1 - t) + 0.3, [
          [0, H.sang, 240],
        ]);
    }
  return xenTron(m, [n, n], 99);
}

/** CT-52 Yêu Huyết Tái Sinh (Giao Vương): san hô máu mọc hai bên thân, máu sáng chạy từ gốc lên nhánh, đầu nhánh kết nụ vàng; đầy thì vỡ thành bụi vàng. */
function sanHoMau(k) {
  const m = new Man(120, 120);
  const [nx, day] = [60, 108];
  const moc = [0.34, 0.74, 1, 1, 1, 1, 1, 1][k];
  const mo = [0.95, 1, 1, 1, 1, 1, 0.8, 0.34][k];
  const lap = ((k + 2) % 4) / 4;
  const canh = [];
  const nu = [];
  const nhanh = (p, g, L, r, t0, s, cap) => {
    // mỗi nhánh cong dần vào trong, đẻ hai nhánh con
    const q = doi(...p, g, L);
    const giua = doi((p[0] + q[0]) / 2, (p[1] + q[1]) / 2, g + (s * PI) / 2, -L * 0.12);
    canh.push({ ds: cong(p, giua, q, undefined, 18), r, t0, t1: t0 + 0.25, cap });
    if (cap === 3) {
      nu.push([...q, t0 + 0.25]);
      return;
    }
    const h = bam(floor(p[0]), cap, floor(p[1]));
    nhanh(q, g + s * (0.3 + h * 0.14), L * 0.88, r * 0.72, t0 + 0.25, s, cap + 1);
    nhanh(q, g - s * (0.32 + h * 0.26), L * 0.5, r * 0.6, t0 + 0.25, s, cap + 1);
  };
  for (const s of [-1, 1]) {
    nhanh([nx + s * 29, day], -PI / 2 + s * 0.16, 27, 5, 0, -s, 0);
    nhanh([nx + s * 21, day + 3], -PI / 2 - s * 0.1, 13, 3, 0, s, 1);
  }
  // vũng máu dưới gốc
  if (k <= 6)
    for (const s of [-1, 1])
      m.to((x, y) => {
        const d =
          hypot((x - nx - s * 32) / 17, (y - day - 2) / 5) +
          (nhieu(x * 0.3, y * 0.5, 3) - 0.5) * 0.3;
        return d < 1 ? [d > 0.78 ? H.vien : d > 0.5 ? H.toi : H.vua, 215 * mo] : null;
      });
  if (k <= 5) {
    const phan = (c) => max(0, min(1, (moc - c.t0) / (c.t1 - c.t0)));
    for (const lop of [0, 1])
      for (const c of canh) {
        const f = phan(c);
        if (f <= 0) continue;
        const d = c.ds.slice(0, max(2, floor(f * 18) + 1));
        const r = (t) => c.r * (1 - t * 0.28);
        if (!lop) net(m, d, (t) => r(t) + 1.3, [[0, H.vien, 250]]);
        else {
          net(m, d, r, [
            [0.72, H.sang, 255],
            [0.22, H.vua, 255],
            [0, H.toi, 255],
          ]);
          // mạch sáng chạy lên
          const q = le(lap * 1 - c.cap * 0.25);
          if (k >= 1 && q < 0.6) {
            const i = floor((q / 0.6) * (d.length - 4));
            if (i >= 0 && d.length > 5)
              net(m, d.slice(i, i + 5), () => max(0.8, c.r * 0.42), [[0, V.trang, 255]]);
          }
        }
      }
    for (const [i, [x, y, t]] of nu.entries()) {
      if (moc < t) continue;
      const r = 2.7 + 0.8 * sin(lap * TAU + i * 1.7) + (k === 5 ? 0.8 : 0);
      m.to((u, v) => {
        const d = hypot(u - x, v - y);
        if (d > r + 1) return null;
        return [d > r ? V.toi : u < x && v < y ? V.trang : V.sang, 255];
      });
      // hạt sáng trôi từ nụ vào thân
      if (k >= 2) {
        const q = le(lap + i * 0.31);
        m.sao(x + (nx - x) * q, y + (66 - y) * q, 1, V.vua, V.trang, 250 * (1 - q * 0.6));
      }
    }
  } else
    for (const [j, c] of canh.entries())
      for (let i = 0; i < (c.cap < 2 ? 5 : 3); i++) {
        const p = c.ds[3 + i * (c.cap < 2 ? 3 : 5)];
        const roi = (k - 5) * (4 + bam(i, j) * 9);
        const x = p[0] + (bam(i, j, 2) - 0.5) * (k - 5) * 12;
        if (k === 6 || (i + j) % 2)
          manh(
            m,
            x,
            min(day + 2, p[1] + roi),
            c.cap < 2 ? 4 : 2.6,
            i * 2 + j,
            (i + j) % 3 ? [H.sang, H.vua, H.vien] : [V.trang, V.vua, V.toi],
            250 * mo,
          );
      }
  return m;
}

const LG = "tram_uyen_lao_giao";
const GV = "long_huyet_giao_vuong";
export const CT_GIAO_LONG = {
  "CT-45": the(
    LG,
    "manh_phac",
    170,
    92,
    8,
    [122, 46],
    manhPhac,
    "Trầm Uyên Lão Giao: Mãnh Phác (charge)",
    "ba phiến đá cổ khắc dấu ghép thành mũi húc, đá lát hai bên bật dựng dọc đường, hết đà mũi đá vỡ",
    { bam: true },
  ),
  "CT-46": the(
    LG,
    "tho_tuc",
    154,
    262,
    6,
    [3, 131],
    hanGiaoThoTuc,
    "Trầm Uyên Lão Giao: Hàn Giao Thổ Tức (cone)",
    "bảy dải râu sương phun ra, đầu dải cuộn xoắn như mây chạm, sương muối rơi lại",
  ),
  "CT-47": the(
    LG,
    "han_trieu",
    250,
    60,
    8,
    [2, 30],
    hanTrieuDa,
    "Trầm Uyên Lão Giao: Hàn Triều Phúc Hải (line)",
    "một con sóng bạc đầu chồm vuốt bọt, cuốn phiến đá và rong, để lại vệt nước (vẽ nửa cỡ)",
    { ti_le: 2 },
  ),
  "CT-48": the(
    LG,
    "long_ngam",
    204,
    204,
    6,
    [102, 102],
    longNgamDa,
    "Trầm Uyên Lão Giao: Giao Long Ngâm (circleAt)",
    "ba vòng phiến đá khắc dấu hiện quanh thân, tiếng ngâm đẩy từng vòng nảy lên từ trong ra ngoài",
    { u: LONG_NGAM_DA_139 },
  ),
  "CT-49": the(
    GV,
    "han_trieu",
    254,
    60,
    8,
    [2, 30],
    songGiaoBen,
    "Long Huyết Giao Vương: Hàn Triều Phúc Hải (line)",
    "hai con giao, một nước một máu, bện nhau như thừng lao thẳng, cuối đường nổ tung (vẽ nửa cỡ)",
    { ti_le: 2, u: SONG_GIAO_MOI((k, giao) => songGiaoBen(k, giao)) },
  ),
  "CT-50": the(
    GV,
    "long_tuc",
    244,
    244,
    5,
    [122, 122],
    longTuc,
    "Long Huyết Giao Vương: Long Tức Phúc Hải (ring)",
    "con giao máu khổng lồ bơi quấn quanh vành vùng kéo theo sóng bọt, lòng vòng để trống",
    { ti_le: 2, u: LONG_TUC_MOI((k, long) => longTuc(k, long)) },
  ),
  "CT-51": the(
    GV,
    "long_ngam",
    204,
    204,
    6,
    [102, 102],
    longNgamSong,
    "Long Huyết Giao Vương: Giao Long Ngâm (circleAt)",
    "tiếng ngâm rung thành ba vòng sóng, mỗi vòng hai sợi máu và vàng bện ngược pha, hạt ngọc ở chỗ giao",
    { u: LONG_NGAM_HUYET_139 },
  ),
  "CT-52": the(
    GV,
    "yeu_huyet_tai_sinh",
    120,
    120,
    8,
    [60, 66],
    sanHoMau,
    "Long Huyết Giao Vương: Yêu Huyết Tái Sinh (heal)",
    "san hô máu mọc hai bên thân, máu sáng chạy lên nhánh kết nụ vàng, đầy thì vỡ thành bụi vàng",
    { pha: { lap: [2, 5] } },
  ),
};
