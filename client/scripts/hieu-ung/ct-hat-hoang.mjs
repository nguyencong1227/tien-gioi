// Hiệu ứng CHIÊU TRÙM lô 10 (#2894, mục 100.4): bốn chiêu của Hạt Hoàng Thủ Lăng (giáp hắc diệu thạch, vàng tuỳ táng, nọc xanh ngọc, cát mộ).
// "Độc Vĩ Châm" và "Hoàng Sa Phong Bạo" trùng tên với Tử Sa Hạt Vương (CT-57, CT-59) nên cố ý khác hẳn dáng. Không vẽ thân trùm.
import { Man, bam, cong, cung, doi, giot, mang, net } from "./but.mjs";
import { DO, bui, manh, the, xenNon, xenTron } from "./ct-but.mjs";

const { PI, abs, atan2, cos, hypot, max, min, sin } = Math;
const TAU = PI * 2;
const H = { sang: 0x8c9cc8, vua: 0x48547c, than: 0x283050, toi: 0x161a30, vien: 0x080a16 };
const V = { trang: 0xfff8d0, sang: 0xffd860, vua: 0xd89820, toi: 0x7c4a10 };
const D = { trang: 0xe4fff4, sang: 0x60f4c4, vua: 0x18b08c, toi: 0x0c5c54, vien: 0x062c2c };
const S = { trang: 0xf8ecd0, sang: 0xdcc498, vua: 0xac8c60, toi: 0x6c5038, vien: 0x342418 };

/** Kim độc: mũi tại (x, y), hướng `g`; thân hắc diệu thạch, khuyên vàng, bầu nọc ở đuôi. */
function kim(m, x, y, g, L, a) {
  const q = (u, v) => doi(...doi(x, y, g, -u), g + PI / 2, v);
  mang(
    m,
    [
      [...q(0, 0), 1],
      q(L * 0.3, 2.6),
      q(L * 0.72, 3.4),
      q(L, 1.6),
      q(L, -1.6),
      q(L * 0.72, -3.4),
      q(L * 0.3, -2.6),
    ],
    (u, v) => (-(u - x) * sin(g) + (v - y) * cos(g) < 0 ? H.sang : H.than),
    H.vien,
    a,
    1,
  );
  net(m, [q(L * 0.62, -3.6), q(L * 0.62, 3.6)], () => 1.1, [[0, V.sang, 255]], a / 255);
  const b = q(L + 2, 0);
  m.to((u, v) => {
    const d = hypot(u - b[0], v - b[1]);
    return d > 4.4 ? null : [d > 3.4 ? D.vien : v < b[1] - 0.6 ? D.trang : D.sang, a];
  });
}

/** CT-60 Độc Vĩ Châm: chín kim độc bắn xoè như nan quạt, cắm thành vành cung, chỉ nọc giăng nối các kim rồi cùng vỡ. */
function chinKim(k) {
  const m = new Man(154, 262);
  const [nx, ny] = [3, 131];
  const mui = [44, 96, 142, 144, 144, 144][k];
  const mo = [1, 1, 1, 1, 0.8, 0.34][k];
  for (let i = 0; i < 9; i++) {
    const g = (-50 + i * 12.5) * DO;
    // vệt bay: chỉ nọc kéo từ gốc
    if (k <= 3)
      net(
        m,
        [doi(nx, ny, g, k === 3 ? 60 : 16), doi(nx, ny, g, mui - 30)],
        (t) => 0.3 + 1.7 * t,
        [
          [0.6, D.sang, 200],
          [0, D.vua, 150],
        ],
        k === 3 ? 0.6 : 1,
      );
    if (k <= 3) kim(m, ...doi(nx, ny, g, mui), g, [22, 26, 26, 26][k], 255);
    // chỗ cắm: nọc bắn thành sao lệch
    if (k >= 2)
      for (let j = 0; j < 5; j++) {
        const h = g + PI + (j - 2) * 0.62;
        const L = [0, 0, 8, 13, 20, 24][k] * (0.7 + bam(i, j) * 0.4);
        net(
          m,
          [doi(nx, ny, g, 134), doi(...doi(nx, ny, g, 134), h, L)],
          (t) => 2.4 * (1 - t) + 0.4,
          [
            [0.62, D.trang, 250],
            [0.3, D.sang, 245],
            [0, D.toi, 235],
          ],
          mo,
        );
      }
    // vỡ kim: mảnh giáp và giọt nọc
    if (k >= 4)
      for (let j = 0; j < 3; j++) {
        const h = g + (bam(i, j + 9) - 0.5) * 0.2;
        const r = 112 - j * 25 - (k - 4) * 9;
        if (j % 2) giot(m, ...doi(nx, ny, h, r), 2.2, h + PI, mo, [D.trang, D.sang, D.toi]);
        else manh(m, ...doi(nx, ny, h, r), 4.4, i + j, [H.sang, H.than, H.vien], 255 * mo);
      }
  }
  // chỉ nọc võng nối hai kim liền nhau
  if (k >= 3 && k <= 4)
    for (let i = 0; i < 8; i++) {
      const g = (-50 + i * 12.5) * DO;
      const h = g + 12.5 * DO;
      net(
        m,
        cong(
          doi(nx, ny, g, 122),
          doi(nx, ny, (g + h) / 2, k === 3 ? 98 : 84),
          doi(nx, ny, h, 122),
          undefined,
          20,
        ),
        () => (k === 3 ? 1.3 : 0.8),
        [
          [0.6, D.trang, 245],
          [0, D.sang, 220],
        ],
        mo,
      );
    }
  return xenNon(m, [nx, ny], 149, PI / 3);
}

/** Bia mộ hắc diệu thạch dựng đứng: trán bia nhọn mạ vàng, giữa bia một khe nọc sáng dần. `cao` 0..1 phần đã trồi. */
function bia(m, x, y, z, cao, sang, a) {
  const [w, h] = [5.6 * z, 21 * z * cao];
  const day = y + 10 * z;
  if (h < 3) return;
  mang(
    m,
    [
      [x - w, day, 1],
      [x - w, day - h * 0.78, 1],
      [x, day - h, 1],
      [x + w, day - h * 0.78, 1],
      [x + w, day, 1],
    ],
    (u, v) => {
      const t = (day - v) / (21 * z);
      if (cao > 0.7 && t > 0.68 && t < 0.77) return V.sang;
      if (abs(u - x) < 1.1 && t > 0.14 && t < 0.58) return sang > 0.5 ? D.trang : D.vua;
      return u < x - w * 0.35 ? H.sang : u < x + w * 0.4 ? H.vua : H.than;
    },
    H.vien,
    a,
    1,
  );
  // cát đùn ở chân bia
  net(m, [[x - w - 2.5, day], [x + w + 2.5, day]], () => 1.7, [[0, S.sang, 240]], a / 255); // prettier-ignore
}

/** CT-61 Phong Lăng Độc Vực: mười tám tấm bia mộ trồi lên thành hai vòng, gió cát trộn nọc xoáy len giữa hai hàng bia. */
function lang(k) {
  const m = new Man(258, 258);
  const n = 129;
  const mo = [1, 1, 1, 0.85, 0.34][k];
  const tr = 37;
  const ng = [78, 112, 126, 126, 126][k];
  m.to((x, y) => {
    const d = hypot(x - n, y - n);
    const g = atan2(y - n, x - n);
    if (d < tr + 2 * sin(g * 6 + k) || d > ng - 2 + 1.6 * sin(g * 11 - k)) return null;
    return [d > ng - 5 ? S.sang : d < tr + 4 ? S.sang : S.toi, (d > ng - 5 ? 120 : 58) * mo];
  });
  // dải gió xoáy từ trong ra: cát nâu, sống sáng, xen dải nọc
  for (let i = 0; i < 10; i++) {
    const g0 = (i / 10) * TAU + k * 0.42;
    const nocMau = i % 2;
    const L = Array.from({ length: 61 }, (_, j) => {
      const t = j / 60;
      return doi(n, n, g0 + t * 1.75, 44 + (ng - 50) * t);
    });
    const rong = (t) => 0.6 + 4.6 * sin(PI * min(1, t * 1.02)) ** 1.3;
    net(m, L, rong, [[0, nocMau ? D.toi : S.vua, 118]], mo);
    net(
      m,
      L.slice(8, 54),
      (t) => 0.3 + 1.6 * sin(PI * t),
      [
        [0.6, nocMau ? D.trang : S.trang, 240],
        [0, nocMau ? D.sang : S.sang, 215],
      ],
      mo,
    );
  }
  // bia: vòng trong trồi trước, vòng ngoài sau; vẽ từ xa tới gần
  const ds = [];
  for (let i = 0; i < 6; i++)
    ds.push([...doi(n, n, (i / 6) * TAU + 0.52, 57), 0.86, [0.7, 1, 1, 1, 1][k]]);
  for (let i = 0; i < 12; i++)
    ds.push([...doi(n, n, (i / 12) * TAU + 0.26, 112), 1, [0, 0.62, 1, 1, 1][k]]);
  ds.sort((a, b) => a[1] - b[1]);
  for (const [x, y, z, cao] of ds) bia(m, x, y, z, cao, k >= 2 ? 1 : 0, 255 * mo);
  // khe bia toả nọc
  if (k === 3) for (const [x, y] of ds) m.sao(x, y - 2, 4, D.sang, D.trang, 250);
  for (let y = 0; y < 258; y++)
    for (let x = 0; x < 258; x++) {
      const d = hypot(x + 0.5 - n, y + 0.5 - n);
      if (d < 35.5 || d > 127.5) m.data[(y * 258 + x) * 4 + 3] = 0;
    }
  return m;
}

/** Hộp chữ nhật vát sáu cạnh kiểu áo quan nhìn từ trên, xoay `g`. */
const quan = (x, y, g, w, h) => {
  const q = (u, v) => [x + u * cos(g) - v * sin(g), y + u * sin(g) + v * cos(g), 1];
  return [
    q(-w * 0.62, -h),
    q(w * 0.62, -h),
    q(w, -h * 0.45),
    q(w * 0.7, h),
    q(-w * 0.7, h),
    q(-w, -h * 0.45),
  ];
};
/** CT-62 Hoàng Sa Phong Bạo: áo quan vàng giữa trận bật nắp, năm cánh bão cát cuốn vàng tuỳ táng vào lòng, rồi nọc phụt lên. */
function aoQuan(k) {
  const m = new Man(222, 222);
  const n = 111;
  const mo = [0.85, 1, 1, 1, 0.78, 0.32][k];
  const R = 108;
  m.to((x, y) => {
    const d = hypot(x - n, y - n) / (R - 3 + 2.5 * sin(atan2(y - n, x - n) * 7 + k));
    return d < 1 ? [d < 0.34 ? S.vien : d < 0.7 ? S.toi : S.vua, 62 * mo] : null;
  });
  // năm cánh bão cong vào tâm; mỗi cánh nhiều sợi cát
  for (let i = 0; i < 5; i++)
    for (let j = 0; j < 4; j++) {
      const g0 = (i / 5) * TAU - k * 0.5 + j * 0.13;
      const L = Array.from({ length: 61 }, (_, q) => {
        const t = q / 60;
        return doi(n, n, g0 - t * 2.3, (R - 3 - j * 4) * (1 - t) + 22 * t);
      });
      net(
        m,
        L,
        (t) => [3.6, 2.6, 2, 1.4][j] * min(1, t * 5 + 0.2) * (1 - t * 0.45),
        j === 0
          ? [
              [0.7, S.trang, 235],
              [0, S.sang, 150],
            ]
          : [[0, [0, S.vua, S.sang, S.toi][j], [0, 150, 200, 130][j]]],
        mo * (k === 0 ? 0.8 : 1),
      );
    }
  // vàng tuỳ táng bị cuốn vào
  if (k <= 3)
    for (let i = 0; i < 15; i++) {
      const t = (bam(i, 3) + k * 0.23) % 1;
      const p = doi(n, n, i * 0.419 - t * 1.9, 98 - t * 68);
      manh(m, ...p, 3.8, i + k, [V.trang, V.vua, V.toi], 255 * mo);
    }
  // áo quan: thành vàng, lòng tối có nọc
  const g = -0.32;
  const a = 255 * mo;
  const z = k === 0 ? 0.86 : 1;
  mang(m, quan(n, n, g, 17 * z, 29 * z), (_x, _y, e) => (e < 3 ? V.sang : V.vua), V.toi, a, 1.3);
  mang(
    m,
    quan(n, n, g, 12.5 * z, 24 * z),
    (x, y) => (hypot(x - n, (y - n) * 0.6) < 2 + k * 2.4 ? D.sang : D.vien),
    H.vien,
    a,
  );
  // nắp: đóng -> trượt lệch -> bật văng
  const [lx, ly, lg, la] = [
    [0, 0, 0, 255],
    [5, 3, 0.1, 255],
    [17, 8, 0.35, 255],
    [25, 11, 0.6, 255],
    [30, 14, 0.9, 190],
    [30, 14, 0.9, 70],
  ][k];
  const [cx, cy] = [n + lx, n + ly];
  mang(
    m,
    quan(cx, cy, g + lg, 14.5 * z, 26 * z),
    (x, y, e) => {
      const [u, v] = [
        (x - cx) * cos(g + lg) + (y - cy) * sin(g + lg),
        -(x - cx) * sin(g + lg) + (y - cy) * cos(g + lg),
      ];
      // bọ cạp dập nổi: thân bầu, đôi càng chĩa lên, ba đôi chân, đuôi vòng ở dưới
      const than = hypot(u / 3.6, (v + 3) / 7) < 1;
      const cang = abs(hypot(abs(u) - 6, v + 15) - 3.2) < 0.95 && v < -13;
      const tay = abs(abs(u) - 4.5 + (v + 11) * 0.5) < 0.9 && v > -14 && v < -7;
      const chan = abs(u) < 8.5 && abs(u) > 3 && abs(v + 3 - abs(u) * 0.4) % 4 < 1.2 && abs(v) < 8;
      const vong = abs(hypot(u - 2.6, v - 9.5) - 5) < 1.1 && (u < 2.6 || v > 9);
      if (than || cang || tay || chan || vong) return V.trang;
      return e < 2.4 ? V.sang : u < 0 ? H.vua : H.than;
    },
    H.vien,
    la,
    1.2,
  );
  // nọc phụt trong bán kính nổ (70 px = 35 px nửa cỡ)
  if (k >= 4)
    for (let i = 0; i < 12; i++) {
      const h = (i / 12) * TAU + 0.1;
      const L = (i % 2 ? 26 : 34) - (k - 4) * 1.5;
      net(
        m,
        [doi(n, n, h, 3 + (k - 4) * 9), doi(n, n, h, L)],
        (t) => 4 * (1 - t) + 0.6,
        [
          [0.6, D.trang, 255],
          [0.28, D.sang, 250],
          [0, D.toi, 240],
        ],
        k === 4 ? 1 : 0.42,
      );
    }
  return xenTron(m, [n, n], 109);
}

/** CT-63 Sa Giáp Hộ Thân: hai dải đốt giáp cát mọc từ đất hai bên thân, chụm ngọn trên đầu thành vòm nhọn, đốt trôi dần lên. */
function vongGiap(k) {
  const m = new Man(116, 116);
  const [nx, ny] = [58, 60];
  const mo = [1, 1, 1, 1, 1, 1, 0.72, 0.3][k];
  const moc = [0.42, 0.78, 1, 1, 1, 1, 1, 1][k];
  const vo = k >= 6 ? (k - 5) * 2 : 0;
  // vòng cát chạy quanh chân
  net(m, cung(nx, ny + 42, 26, 7, 0, TAU), () => 2, [[0, S.vua, 150]], mo);
  net(
    m,
    cung(nx, ny + 42, 26, 7, k * (TAU / 8), k * (TAU / 8) + 4, 50),
    (t) => 0.4 + 1.2 * t,
    [[0, S.trang, 240]],
    mo,
  );
  const SO = 10;
  for (const s of [-1, 1]) {
    const duong = (t) => {
      const u = 1 - t;
      const X = [40, 52, 34, 3];
      const Y = [103, 62, 34, 10];
      const w = [u ** 3, 3 * u * u * t, 3 * u * t * t, t ** 3];
      const c = (P) => w.reduce((a, b, i) => a + b * P[i], 0);
      return [nx + s * (c(X) + vo), c(Y)];
    };
    for (let i = SO; i >= -1; i--) {
      const t0 = (i + (((k - 2) / 4) % 1)) / SO;
      const t1 = t0 + 1 / SO;
      if (t0 < -0.02 || t1 > 1.02 || t1 > moc + 0.05) continue;
      const [x, y] = duong(max(0, t0));
      const [u, v] = duong(min(1, t1));
      const h = atan2(v - y, u - x);
      const tg = (t0 + t1) / 2;
      const r = 3 + 6.2 * sin(PI * min(1, max(0, tg * 0.9 + 0.08)));
      const [cx, cy] = [(x + u) / 2, (y + v) / 2];
      const d = hypot(u - x, v - y) * 0.6;
      // đốt giáp hình lưỡi lợp, mép trước vàng
      mang(
        m,
        [
          doi(...doi(cx, cy, h, -d), h + PI / 2, r * 0.66),
          doi(...doi(cx, cy, h, d * 0.55), h + PI / 2, r),
          doi(cx, cy, h, d),
          doi(...doi(cx, cy, h, d * 0.55), h - PI / 2, r),
          doi(...doi(cx, cy, h, -d), h - PI / 2, r * 0.66),
        ],
        (p, q) => {
          const dai = ((p - cx) * cos(h) + (q - cy) * sin(h)) / d;
          const ngoai = ((p - nx) * s - (cx - nx) * s) / r;
          if (dai > 0.42) return V.sang;
          return ngoai > 0.35 ? S.trang : ngoai > -0.3 ? S.sang : S.vua;
        },
        S.vien,
        255 * mo,
        1,
      );
    }
    // cát rơi khỏi mép đốt
    for (let i = 0; i < 5; i++) {
      const q = (bam(i, s + 4) + (k % 4) / 4) % 1;
      m.sao(nx + s * (30 + i * 4), 40 + q * 52, 1, S.sang, S.trang, 235 * mo);
    }
  }
  if (k >= 6)
    for (let i = 0; i < 6; i++)
      bui(m, nx + (i - 2.5) * 14, 92 + (i % 2) * 6, 7 + k - 6, 110 * mo, S.vua);
  return m;
}

const HH = "hat_hoang_thu_lang";
export const CT_HAT_HOANG = {
  "CT-60": the(
    HH,
    "doc_vi_cham",
    154,
    262,
    6,
    [3, 131],
    chinKim,
    "Hạt Hoàng Thủ Lăng: Độc Vĩ Châm (cone)",
    "chín kim hắc diệu thạch bắn xoè như nan quạt, cắm thành vành cung, chỉ nọc giăng nối rồi cùng vỡ",
  ),
  "CT-61": the(
    HH,
    "phong_lang",
    258,
    258,
    5,
    [129, 129],
    lang,
    "Hạt Hoàng Thủ Lăng: Phong Lăng Độc Vực (ring)",
    "mười tám bia mộ trồi thành hai vòng, gió cát trộn nọc xoáy len giữa hai hàng bia (vẽ nửa cỡ)",
    { ti_le: 2 },
  ),
  "CT-62": the(
    HH,
    "phong_bao",
    222,
    222,
    6,
    [111, 111],
    aoQuan,
    "Hạt Hoàng Thủ Lăng: Hoàng Sa Phong Bạo (pull)",
    "áo quan vàng bật nắp, năm cánh bão cát cuốn vàng tuỳ táng vào lòng rồi nọc phụt lên (vẽ nửa cỡ)",
    { ti_le: 2 },
  ),
  "CT-63": the(
    HH,
    "sa_giap",
    116,
    116,
    8,
    [58, 60],
    vongGiap,
    "Hạt Hoàng Thủ Lăng: Sa Giáp Hộ Thân (buff)",
    "hai dải đốt giáp cát mọc từ đất hai bên thân, chụm ngọn trên đầu thành vòm nhọn, đốt trôi dần lên, mép đốt viền vàng",
    { bam: true, pha: { lap: [2, 5] } },
  ),
};
