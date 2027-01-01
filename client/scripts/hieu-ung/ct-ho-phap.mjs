// Hiệu ứng CHIÊU TRÙM lô 7 (#2894, mục 100.4): đủ sáu chiêu của Huyết Ma Hộ Pháp, ma tướng da đỏ sừng ngà, giáp sắt, đai vàng.
// Cố ý khác bộ máu tím của Huyết Hải Lão Ma: ở đây là sắt, ngà, vàng và máu nóng. Không vẽ thân trùm / quái con, không ra ngoài tầm thật ở `BOSSES`.
import { Man, bam, cong, cung, doi, giot, mang, net, nhieu } from "./but.mjs";
import { DO, manh, the, xenLan, xenNon, xenTron } from "./ct-but.mjs";
import { HUYET_TRI_139 } from "./ct-chuan-139-lo3.mjs";

const { PI, abs, atan2, cos, floor, hypot, max, min, sin } = Math;
const TAU = PI * 2;
const le = (x) => ((x % 1) + 1) % 1;
const D = { sang: 0xf49078, vua: 0xc83c34, toi: 0x8c1c20, than: 0x5c1018, vien: 0x24060c };
const M = { trang: 0xffd8b8, sang: 0xff6a4c, vua: 0xd8202c, toi: 0x940c1c, vien: 0x3a0410 };
const NG = { sang: 0xfffcec, vua: 0xecdcb4, toi: 0xb09468, vien: 0x3c2a1c };
const S = { sang: 0xd8e0ec, vua: 0x98a2b8, toi: 0x545c74, vien: 0x181a24 };
const V = { sang: 0xfff0a0, vua: 0xf4c84c, toi: 0xa86c18 };
const bacMau = [
  [0.7, M.sang, 255],
  [0.34, M.vua, 250],
  [0, M.toi, 235],
];

/** CT-39 Phế huyết trảo: bàn tay quỷ khổng lồ xoè năm ngón phủ kín nón, bấm móng ngà xuống đất rồi co về, để lại năm rãnh rỉ máu. */
function pheHuyetTrao(k) {
  const m = new Man(154, 262);
  const [nx, ny] = [3, 131];
  const xoe = [0.5, 0.86, 1, 0.74, 0.5, 0][k];
  const mo = [1, 1, 1, 0.95, 0.5, 0.3][k];
  const ngon = [-52, -27, -2, 23, 50];
  // rãnh cào: hiện ra khi móng bắt đầu kéo về
  if (k >= 2)
    for (const [i, g0] of ngon.entries()) {
      const g = g0 * DO;
      const tu = k === 2 ? 128 : k === 3 ? 100 : 62;
      const ds = cong(
        doi(nx, ny, g, tu),
        doi(nx, ny, g + 0.05 * (i % 2 ? 1 : -1), (tu + 146) / 2),
        doi(nx, ny, g, 146),
      );
      const w = [0, 0, 2.6, 4, 3.6, 2.8][k];
      net(m, ds, (t) => 0.5 + (w + 1.4) * sin(PI * (0.12 + t * 0.8)), [[0, M.vua, 235]], mo);
      net(m, ds, (t) => 0.3 + w * sin(PI * (0.12 + t * 0.8)), [[0, M.vien, 245]], mo);
      for (let j = 0; j < 4; j++) {
        const p = ds[floor((0.15 + j * 0.22) * 48)];
        const s = (i + j) % 2 ? 1 : -1;
        giot(
          m,
          ...doi(...p, g + (s * PI) / 2, 5 + (k - 2) * 2),
          1.5 + bam(i, j),
          g + (s * PI) / 2,
          mo,
        );
      }
    }
  if (k <= 4) {
    const a = 255 * (k === 4 ? 0.42 : 1);
    const khop = (t) =>
      2.6 * max(0, 1 - abs(t - 0.5) / 0.13) - 1.5 * max(0, 1 - abs(t - 0.24) / 0.16);
    const ve = (g, dai, r) => {
      // đốt ngón: hai khúc phình ở khớp, móng ngà cong
      const [goc, gap, mui, mong] = [22, dai * 0.52, dai * 0.84, dai].map((d) =>
        doi(nx, ny, g, d * xoe),
      );
      const day = [goc, gap, mui];
      net(m, day, (t) => r + 1.5 - t * 1.6 + khop(t), [[0, D.vien, a]]);
      net(m, day, (t) => r - t * 1.6 + khop(t), [
        [0.66, D.sang, a * 0.62],
        [0.36, D.vua, a * 0.6],
        [0, D.toi, a * 0.95],
      ]);
      const ds = cong(mui, doi(...doi(nx, ny, g, dai * 0.93 * xoe), g - PI / 2, 4), mong);
      net(m, ds, (t) => (r + 0.6) * (1 - t) ** 0.7 + 0.8, [[0, NG.vien, a]]);
      net(m, ds, (t) => (r - 0.9) * (1 - t) ** 0.7 + 0.2, [
        [0.45, NG.sang, a],
        [0, NG.toi, a],
      ]);
      // nhẫn vàng ở gốc ngón
      const n = doi(nx, ny, g, 39 * xoe);
      const [p, q] = [doi(...n, g + PI / 2, r), doi(...n, g - PI / 2, r)];
      net(m, [p, q], () => 1.7, [[0, V.toi, a]]);
      net(m, [p, q], () => 0.8, [[0, V.sang, a]]);
    };
    // mu bàn tay
    mang(
      m,
      [-64, -40, -14, 10, 36, 62]
        .map((g) => doi(nx, ny, g * DO, 33 * xoe))
        .concat([
          [nx, ny + 14],
          [nx, ny - 14],
        ]),
      (x, y) => (nhieu(x * 0.16, y * 0.16, 3) > 0.55 ? D.vua : D.toi),
      D.vien,
      a,
    );
    ngon.forEach((g, i) => ve(g * DO, [128, 143, 147, 142, 120][i], [6, 6.4, 6.6, 6.2, 6.4][i]));
    // móng bập xuống: máu bắn hình quạt
    if (k === 2)
      for (let i = 0; i < 24; i++) {
        const g = (-56 + i * 4.8) * DO;
        giot(m, ...doi(nx, ny, g, 112 + bam(i, 4) * 32), 1.3 + bam(i, 5) * 1.6, g);
      }
  }
  return xenNon(m, [nx, ny], 149, PI / 3);
}

/** Dây xích sắt dọc đường `ds`: mắt dẹt xen mắt nghiêng, cách nhau 7 px; `troi` đẩy mắt xích chạy dọc dây. */
function xich(m, ds, troi, mo) {
  let [s, sau] = [0, troi];
  for (let i = 1, n = 0; i < ds.length; i++) {
    const [a, b] = [ds[i - 1], ds[i]];
    s += hypot(b[0] - a[0], b[1] - a[1]);
    if (s < sau) continue;
    sau += 6.6;
    const g = atan2(b[1] - a[1], b[0] - a[0]);
    const [p, q] = [doi(...b, g, -3.6), doi(...b, g, 3.6)];
    if (n++ % 2) {
      net(m, [p, q], () => 1.9, [[0, S.vien, 250]], mo);
      net(m, [p, q], () => 0.8, [[0, S.vua, 255]], mo);
    } else
      m.to((x, y) => {
        const [dx, dy] = [x - b[0], y - b[1]];
        const [u, v] = [dx * cos(g) + dy * sin(g), -dx * sin(g) + dy * cos(g)];
        const d = hypot(u / 4.9, v / 3.5);
        if (d > 1 || d < 0.36) return null;
        return [d > 0.8 ? S.vien : v < 0 ? S.sang : S.toi, 255 * mo];
      });
  }
}
/** CT-40 Hộ Pháp lao tới: cặp sừng ngà khổng lồ trên vành sắt đinh vàng húc tới, bốn dây xích đứt kéo lê sau lưng; hết đà sừng gãy. */
function hoPhapLao(k) {
  const m = new Man(170, 92);
  const [nx, ny] = [122, 46];
  const chay = [0.3, 0.62, 0.9, 1, 1, 0.95, 0.85, 0.75][k];
  const mo = [0.9, 1, 1, 1, 1, 0.95, 0.6, 0.28][k];
  // xích kéo lê, quất lên xuống
  for (const [i, v] of [-34, -14, 14, 34].entries()) {
    const L = 114 * chay * (i % 3 ? 1 : 0.8);
    const ds = Array.from({ length: 90 }, (_, j) => {
      const t = j / 89;
      return [nx + 2 - t * L, ny + v * (1 - t * 0.12) + sin(t * 8 + i * 1.9 - k * 1.5) * 5.5 * t];
    });
    xich(m, ds, (k * 2.3) % 6.6, mo);
    const cuoi = ds.at(-1);
    if (k >= 1) manh(m, cuoi[0] - 1, cuoi[1], 4, PI, [S.sang, S.toi, S.vien], 250 * mo);
    // tia lửa chỗ xích cà đất
    if (k >= 1 && k <= 5)
      for (let j = 0; j < 3; j++) {
        const p = ds[floor(89 * (0.35 + 0.3 * j * bam(i, k) + bam(i, j, k) * 0.05))];
        m.sao(p[0], p[1] + (v < 0 ? -5 : 5), 2, V.vua, V.sang, 250 * mo);
      }
  }
  const gay = k >= 6 ? k - 5 : 0;
  for (const s of [-1, 1]) {
    const z = [0.7, 0.9, 1, 1, 1, 1, 0.96, 0.92][k];
    const o = (x, y) => [nx + x * z + gay * 3, ny + s * (y * z + gay * 4)];
    // sừng: gốc to ở thái dương, vòng ra ngoài rồi chụm mũi về trước
    const ds = cong(o(-4, 17), o(6, 44), o(28, 40), o(43, 10), 60);
    const rong = (t) => 7.4 * (1 - t) ** 0.72 + 0.3;
    const doan = gay
      ? [ds.slice(0, 24), ds.slice(39).map(([x, y]) => [x + gay * 4, y - s * gay])]
      : [ds];
    for (const [i, d] of doan.entries()) {
      const r = (t) => rong(gay ? (i ? 0.55 + t * 0.45 : t * 0.45) : t);
      net(m, d, (t) => r(t) + 1.2, [[0, NG.vien, 250]], mo);
      net(
        m,
        d,
        r,
        [
          [0.66, NG.sang, 255],
          [0.3, NG.vua, 255],
          [0, NG.toi, 255],
        ],
        mo,
      );
      // khía ngang trên sừng, mũi nhuốm máu
      for (let j = 4; j < d.length * (gay ? 0.8 : 0.55); j += 6) {
        const g = atan2(d[j][1] - d[j - 1][1], d[j][0] - d[j - 1][0]) + PI / 2;
        const w = r(j / d.length) * 0.85;
        net(m, [doi(...d[j], g, -w), doi(...d[j], g, w)], () => 0.6, [[0, NG.toi, 240]], mo);
      }
      if (!gay || i) {
        const n = d.slice(floor(d.length * (gay ? 0.45 : 0.76)));
        net(m, n, (t) => max(0.7, 2.9 * (1 - t)), bacMau, mo);
      }
    }
  }
  // vành sắt trán, đinh vàng
  if (k <= 6) {
    const vanh = cung(nx - 10, ny, 13, 23, -PI / 2, PI / 2, 40);
    net(m, vanh, () => 5.2, [[0, S.vien, 250]], mo);
    net(
      m,
      vanh,
      () => 4,
      [
        [0.6, S.vua, 255],
        [0, S.toi, 255],
      ],
      mo,
    );
    for (const j of [6, 20, 34]) {
      const p = vanh[j];
      m.to((x, y) => {
        const d = hypot(x - p[0], y - p[1]);
        return d < 3 ? [d < 1.5 ? V.sang : d < 2.3 ? V.vua : V.toi, 255 * mo] : null;
      });
    }
  }
  // luồng ép trước trán
  if (k >= 2 && k <= 5)
    for (let i = 0; i < 2; i++) {
      const x = nx + 14 + i * 8 + (k % 2) * 3;
      net(
        m,
        cung(x - 12, ny, 12, 11 - i * 3, -1.2, 1.2, 30),
        (t) => 0.3 + 1.7 * sin(PI * t),
        bacMau,
        mo,
      );
    }
  return xenLan(m, [nx, ny], 88);
}

/** Bóng máu bay: gốc (x, y) là ngực, hướng `g`, cỡ `z`; mũ trùm, hai tay vươn trước ôm đốm hồn trắng, tà rách kéo sau. */
function bongMau(m, x, y, g, z, dap, a) {
  const [c, s] = [cos(g), sin(g)];
  const o = (u, v, n) => [x + (u * c - v * s) * z, y + (u * s + v * c) * z, ...(n ? [1] : [])];
  // tà áo: ba dải rách
  mang(
    m,
    [
      o(6, -9),
      o(-12, -11),
      o(-30, -8 + dap),
      o(-48, -12 + dap, 1),
      o(-34, -2 + dap),
      o(-58, 1 - dap, 1),
      o(-32, 5 - dap),
      o(-44, 13 + dap, 1),
      o(-14, 11),
      o(6, 9),
    ],
    (u, v) => {
      const t = -((u - x) * c + (v - y) * s) / z;
      const q = (-(u - x) * s + (v - y) * c) / z;
      if (abs(q - 4 * sin(t * 0.12)) < 1) return M.vien;
      return t > 34 ? M.toi : q < -3 ? M.sang : M.vua;
    },
    M.vien,
    a,
  );
  // hai tay
  for (const b of [-1, 1]) {
    const ds = cong(o(2, b * 8), o(13, b * 14), o(24, b * 5));
    net(m, ds, (t) => (3.2 - t) * z + 1, [[0, M.vien, a]]);
    net(m, ds, (t) => (3 - t) * z, [[0, M.vua, a]]);
    for (const q of [-0.5, 0, 0.5])
      net(m, [o(23, b * 5), doi(...o(23, b * 5), g - b * 0.5 + q, 5.5 * z)], () => 0.9, [
        [0, NG.vua, a],
      ]);
  }
  // mũ trùm nhọn sau gáy, mặt nạ ngà hai hốc mắt đen
  mang(
    m,
    [o(17, 0), o(13, -9), o(2, -11), o(-9, -6), o(-17, 0, 1), o(-9, 6), o(2, 11), o(13, 9)],
    M.toi,
    M.vien,
    a,
  );
  mang(
    m,
    [o(16, 0), o(12, -6.4), o(4, -6.6), o(-2, 0), o(4, 6.6), o(12, 6.4)],
    (u, v) => (hypot(u - x, v - y) < 7 * z ? NG.vua : NG.sang),
    M.vien,
    a,
  );
  for (const b of [-1, 1])
    net(m, [o(5.5, b * 2.4), o(9, b * 3.4)], () => 1.7 * z, [[0, M.vien, a]]);
  net(m, [o(12.4, -1.6), o(12.4, 1.6)], () => 0.8 * z, [[0, M.vien, a]]);
  // đốm hồn vừa cướp
  const h = o(27, 0);
  m.to((u, v) => {
    const d = hypot(u - h[0], v - h[1]) / z;
    return d < 5
      ? [d < 2.4 ? 0xffffff : d < 3.8 ? 0xc8f4ff : 0x5aa0c8, a * (d < 3.8 ? 1 : 0.7)]
      : null;
  });
}
/** CT-41 Huyết ảnh đoạt mệnh: sáu bóng máu trùm mũ xoáy từ quanh trùm bay ra tới mép vùng, mỗi bóng ôm một đốm hồn trắng. */
function huyetAnhVong(k) {
  const m = new Man(254, 254);
  const n = 127;
  const mo = [1, 1, 1, 0.75, 0.32][k];
  const r = [54, 72, 88, 93, 97][k];
  const z = [0.55, 0.82, 1, 1, 0.96][k];
  // hai mép vùng: vành máu trong, vệt máu mép ngoài
  for (let i = 0; i < 6; i++) {
    const g = (i * TAU) / 6 + 0.3 - k * 0.12;
    net(m, cung(n, n, 38, 38, g, g + 0.8, 20), (t) => 0.4 + 1.6 * sin(PI * t), bacMau, mo);
    if (k >= 1)
      net(
        m,
        cung(n, n, 121, 121, g + 0.35, g + 0.35 + [0, 0.35, 0.62, 0.68, 0.7][k], 30),
        (t) => 0.4 + 2 * sin(PI * t),
        bacMau,
        mo,
      );
  }
  for (let i = 0; i < 6; i++) {
    const g = (i * TAU) / 6 + 0.55 + k * 0.17;
    const [x, y] = doi(n, n, g, r);
    bongMau(m, x, y, g + 0.62, z, sin(k * 2.1 + i) * 3, 250 * mo);
    // máu nhỏ dọc đường bay
    for (let j = 0; j < 3; j++)
      giot(m, ...doi(n, n, g - 0.32 - j * 0.12, r - 8 - j * 9), 1.7 - j * 0.3, g, mo);
  }
  for (let y = 0; y < 254; y++)
    for (let x = 0; x < 254; x++) {
      const d = hypot(x + 0.5 - n, y + 0.5 - n);
      if (d < 35.5 || d > 124) m.data[(y * 254 + x) * 4 + 3] = 0;
    }
  return m;
}

/** CT-42 Huyết trì: ao máu sôi bọt, giữa ao nở một đoá sen máu tám cánh, nhuỵ vàng; cánh rụng trôi vòng quanh. */
function huyetTri(k) {
  const m = new Man(144, 144);
  const n = 72;
  const R = 67 * [0.5, 0.84, 1, 1, 1, 1, 0.95, 0.82][k];
  const mo = [0.9, 1, 1, 1, 1, 1, 0.66, 0.3][k];
  const lap = ((k + 2) % 4) / 4;
  m.to((x, y) => {
    const [dx, dy] = [x - n, y - n];
    const d = hypot(dx, dy);
    const g = atan2(dy, dx);
    const e = R * (0.96 + 0.03 * sin(g * 8)) - d;
    if (e < 0) return null;
    if (e < 1.5) return [M.vien, 240 * mo];
    if (e < 3.4) return [V.vua, 215 * mo];
    if (e < 5) return [M.toi, 200 * mo];
    const s = nhieu(dx * 0.09 + cos(lap * TAU) * 0.5, dy * 0.13 + sin(lap * TAU) * 0.5, 8);
    return [s > 0.6 ? M.toi : M.vien, 114 * mo];
  });
  // bọt máu phồng rồi vỡ
  for (let i = 0; i < 8; i++) {
    const q = le(lap + bam(i, 3));
    const [x, y] = doi(n, n, ((i + 0.5) * TAU) / 8, (47 + (i % 3) * 5) * (R / 67));
    const r = 1.5 + q * 3.4;
    m.to((u, v) => {
      const d = hypot(u - x, v - y);
      if (d > r || (q > 0.8 && d < r - 1.2)) return null;
      return [d > r - 1.1 ? M.sang : u < x && v < y ? M.trang : M.vua, 220 * mo];
    });
  }
  const no = [0, 0.45, 0.94, 1, 1.03, 0.98, 0.9, 0.7][k];
  // hai lớp cánh vẽ ở hai màn riêng rồi THAY chỗ mặt ao (không chồng thêm), để người đứng giữa ao vẫn thấy qua cánh
  const lop = [new Man(144, 144), new Man(144, 144)];
  for (const [so, dai, rong, lech, trong] of [
    [8, 53, 10, 0, 0],
    [8, 30, 7, PI / 8, 1],
  ])
    for (let i = 0; i < so && no > 0; i++) {
      const g = lech + (i * TAU) / so + 0.12 * sin(lap * TAU);
      const L = dai * no * (1 + 0.04 * sin(lap * TAU + i * 1.6));
      const w = rong * min(1, no + 0.15);
      const o = (u, v, q) => [
        n + cos(g) * u - sin(g) * v,
        n + sin(g) * u + cos(g) * v,
        ...(q ? [1] : []),
      ];
      mang(
        lop[trong],
        [
          o(6, 0),
          o(L * 0.45, -w),
          o(L * 0.78, -w * 0.72),
          o(L, 0, 1),
          o(L * 0.78, w * 0.72),
          o(L * 0.45, w),
        ],
        (x, y, e) => {
          const u = hypot(x - n, y - n) / L;
          const v = -(x - n) * sin(g) + (y - n) * cos(g);
          const a = 250;
          if (e < 1.5) return [trong ? M.toi : M.vien, trong ? a : 255];
          if (abs(v) < 0.6 && u < 0.85) return [M.toi, a];
          if (e < 2.6) return [trong ? 0xffb0a0 : 0xff4a50, a];
          // đỏ gắt hơn bảng màu vì cánh trong suốt, pha với màu đất
          return [trong ? (u > 0.6 ? 0xff5a50 : 0xf01838) : u > 0.6 ? 0xff1c38 : 0xc80024, a];
        },
      );
    }
  for (const [q, sen] of lop.entries())
    for (let i = 0; i < m.data.length; i += 4) {
      const a = sen.data[i + 3];
      if (!a) continue;
      for (let c = 0; c < 3; c++) m.data[i + c] = sen.data[i + c];
      // viền cánh ngoài đậm, cánh trong mờ vừa, cánh ngoài trong như mặt ao
      m.data[i + 3] = mo * (q ? 154 : a === 255 ? 255 : 119);
    }
  if (no > 0.6)
    m.to((x, y) => {
      const d = hypot(x - n, y - n);
      if (d > 8) return null;
      if (d > 6.8) return [V.toi, 250 * mo];
      return [floor(x) % 3 === 0 && floor(y) % 3 === 0 ? V.toi : d < 4 ? V.sang : V.vua, 250 * mo];
    });
  // cánh rụng trôi quanh ao
  if (k >= 2)
    for (let i = 0; i < 5; i++) {
      const g = (i * TAU) / 5 + (lap * TAU) / 5 + 0.4;
      manh(m, ...doi(n, n, g, 55 * (R / 67)), 5, g + 1.9, [D.sang, M.vua, M.vien], 245 * mo);
    }
  if (k === 0) giot(m, n, n - 2, 7, PI / 2);
  return xenTron(m, [n, n], 69);
}

/** CT-43 Huyết vũ phiêu linh: một giọt máu lớn rơi xuống, bật lên vương miện máu chín gai rồi đổ thành vòng gợn. */
function huyetVu(k) {
  const m = new Man(114, 114);
  const n = 57;
  const mo = [1, 1, 1, 1, 1, 0.62, 0.48, 0.28][k];
  const tia = (x, y, L, r, a) =>
    net(
      m,
      [
        [x + L * 0.22, y - L],
        [x, y],
      ],
      (t) => 0.2 + r * t,
      [
        [0.4, M.sang, a],
        [0, M.vua, a],
      ],
    );
  if (k <= 1) {
    m.to((x, y) => {
      const d = hypot((x - n) / (14 + k * 12), (y - n - 8) / (7 + k * 6));
      return d < 1 ? [M.vien, 110] : null;
    });
    // giọt lớn: bụng tròn, chỏm nhọn, đốm sáng
    const y = [26, 48][k];
    mang(
      m,
      [
        [n + 3, y - 24, 1],
        [n + 8, y - 6],
        [n + 11, y + 5],
        [n, y + 14],
        [n - 11, y + 5],
        [n - 7, y - 6],
      ],
      (u, v) =>
        hypot(u - n + 4, v - y - 1) < 3.2
          ? M.trang
          : u < n - 3 && v < y + 6
            ? M.sang
            : v > y + 8
              ? M.toi
              : M.vua,
      M.vien,
      255,
    );
    for (let i = 0; i < 9; i++)
      tia(16 + i * 10, 22 + bam(i, k) * 60 + k * 8, 13 + bam(i, 2) * 8, 1.3, 225);
  }
  // gợn máu lan tới mép vùng
  const lan = [0, 12, 38, 50, 51, 51, 51, 51][k];
  const det = [1, 0.5, 0.5, 0.52, 0.6, 1, 1, 1][k]; // còn vương miện thì gợn nằm dẹt trên đất, sụp rồi mới nở tròn
  const ty = n + [0, 8, 12, 14, 12, 0, 0, 0][k];
  if (k >= 1)
    for (const [r, w] of [
      [lan, 2.6],
      [lan - 13, 1.6],
      [lan - 25, 1],
    ])
      if (r > 6 && (r === lan || k > 4))
        for (let i = 0; i < 4; i++) {
          const g = i * 1.571 + r * 0.05;
          net(
            m,
            cung(n, ty, r, r * det, g, g + 1.32, 40),
            (t) => 0.4 + w * sin(PI * t) ** 0.6,
            bacMau,
            mo,
          );
        }
  // vương miện: vành elip dựng gai, giọt đậu trên đầu gai
  if (k >= 2 && k <= 5) {
    const cao = [0, 0, 26, 42, 25, 9][k];
    const [rx, ry] = [[0, 0, 14, 21, 30, 32][k], [0, 0, 7, 10, 12, 14][k]];
    const day = n + 10;
    const gaiMau = (i) => {
      const g = (i * TAU) / 9 + 0.17;
      const [x, y] = [n + cos(g) * rx, day + sin(g) * ry];
      const [X, Y] = [n + cos(g) * rx * 1.45, y - cao * (1 + 0.16 * sin(i * 2.3))];
      const w = min(3.6, (TAU * rx) / 9 / 3.2) * [0, 0, 1, 1, 0.8, 0.5][k];
      const ds = cong([x, y + 1], [x + cos(g) * 1.5, (y + Y) / 2 + 5], [X, Y]);
      net(m, ds, (t) => 1 + w * (1 - t) ** 4 + 1.6, [[0, M.vien, 245]], mo);
      net(
        m,
        ds,
        (t) => 0.7 + w * (1 - t) ** 4 + 0.5 * (1 - t),
        sin(g) > 0
          ? bacMau
          : [
              [0.5, M.vua, 250],
              [0, M.toi, 250],
            ],
        mo,
      );
      const bay = k >= 4 ? (k - 3) * 5 : 0;
      giot(m, X + cos(g) * bay, Y - 3 + bay * 1.6, 2.7, k >= 4 ? PI / 2 : -PI / 2, mo);
    };
    const T = Array.from({ length: 9 }, (_, i) => i).sort(
      (a, b) => sin((a * TAU) / 9 + 0.17) - sin((b * TAU) / 9 + 0.17),
    );
    T.filter((i) => sin((i * TAU) / 9 + 0.17) <= 0).forEach(gaiMau);
    m.to((x, y) => (hypot((x - n) / rx, (y - day) / ry) < 0.9 ? [M.vien, 150 * mo] : null));
    T.filter((i) => sin((i * TAU) / 9 + 0.17) > 0).forEach(gaiMau);
    // vách màng máu nửa trước, nối chân các gai; mép trên lượn võng giữa hai gai
    m.to((x, y) => {
      const u = (x - n) / (rx + 1.5);
      if (abs(u) > 1) return null;
      const g = Math.acos(u);
      const chan = day + sin(g) * ry + 3;
      const vach = cao * (0.2 + 0.16 * abs(cos(((g - 0.17) * 9) / 2)));
      if (y > chan || y < chan - vach) return null;
      if (y > chan - 1.2) return [M.vien, 245 * mo];
      return [
        y < chan - vach + 1.6 ? M.trang : u < -0.35 ? M.sang : u > 0.5 ? M.toi : M.vua,
        240 * mo,
      ];
    });
  }
  // giọt văng
  if (k >= 3)
    for (let i = 0; i < 12; i++) {
      const g = (i * TAU) / 12 + 0.2;
      giot(
        m,
        n + cos(g) * min(48, 30 + (k - 3) * 7 + bam(i, 9) * 9),
        ty + sin(g) * det * min(48, 30 + (k - 3) * 7 + bam(i, 9) * 9),
        1.9 - (k - 3) * 0.2,
        g,
        mo,
      );
    }
  return xenTron(m, [n, n], 54);
}

/** CT-44 Triệu Ngạ Quỷ: bát cơm cúng cắm đôi đũa trồi lên, cơm vơi dần như bị ai ăn; bát nứt đôi, hai đốm ma trơi xanh vọt ra hai bên. */
function trieuNgaQuy(k) {
  const m = new Man(104, 96);
  const [nx, ny] = [52, 74];
  const mo = [0.85, 1, 1, 1, 1, 0.95, 0.6, 0.28][k];
  const MT = { sang: 0xe8ffd8, vua: 0x8cf0a0, toi: 0x2c9c74, vien: 0x0c3c38 };
  // vòng tro rắc dưới đất
  net(
    m,
    cung(
      nx,
      ny + 9,
      [18, 36, 42, 43, 44, 45, 46, 46][k],
      [4, 7, 8, 8, 8, 9, 9, 9][k],
      0.4,
      TAU + 0.1,
      70,
    ),
    (t) => 1.1 + 0.9 * sin(t * 40),
    [[0, 0xb8b0a8, 225]],
    mo,
  );
  const day = [90, 82, 78, 78, 78, 78, 78, 78][k];
  const com = [0, 21, 21, 13, 5, 0, 0, 0][k];
  const nut = [0, 0, 0, 0, 0, 9, 13, 16][k];
  const mieng = day - 26;
  if (k >= 1) {
    // cơm và đũa phía sau miệng bát
    if (com > 0) {
      for (const s of [-1, 1]) {
        const ds = [
          [nx + s * 3, mieng - com + 4],
          [nx + s * 5.5, mieng - com - 27 + (k >= 3 ? 3 : 0)],
        ];
        if (k === 4) ds[1][0] += 9;
        net(m, ds, () => 1.9, [[0, M.vien, 250]], mo);
        net(m, ds, () => 0.9, [[0, V.toi, 255]], mo);
        net(m, [ds[1], [ds[1][0], ds[1][1] + 5]], () => 1, [[0, M.vua, 255]], mo);
      }
      m.to((x, y) => {
        const q = abs(x - nx) / 25;
        if (q > 1 || y > mieng + 2) return null;
        // miếng cơm bị khoét như có miệng vô hình cắn
        const can =
          k === 3
            ? 5 * max(0, sin((x - nx) * 0.42))
            : k === 4
              ? 3 * max(0, sin((x - nx) * 0.5 + 1))
              : 0;
        const t = mieng - com * (1 - q * q) ** 0.62 + can;
        if (y < t) return null;
        if (y < t + 1.3) return [NG.vien, 245 * mo];
        const hat = bam(floor(x / 2), floor(y / 2) + (floor(x / 2) % 2), 5);
        return [hat > 0.72 ? NG.vua : hat < 0.12 ? NG.toi : NG.sang, 255 * mo];
      });
    }
    // bát sắt men đỏ, vành vàng; nứt đôi thì hai nửa đổ ra
    m.to((x, y) => {
      for (const s of nut ? [-1, 1] : [0]) {
        const goc = s * nut * 0.035;
        const [dx, dy] = [x - nx - s * nut, y - day];
        const [u, v] = [dx * cos(goc) + dy * sin(goc), -dx * sin(goc) + dy * cos(goc)];
        if (v < -26 || v > 3) continue;
        const rang = 2.4 * (floor((v + 40) / 5) % 2 ? 1 : -1);
        if (s && (u - rang) * s < 0) continue;
        const t = -v / 26;
        const w = v > -2 ? 11 : 12 + 16 * max(0, t) ** 0.55;
        if (abs(u) > w) continue;
        if (abs(u) > w - 1.4 || v > 1.6 || (s && abs(u - rang) < 1.3)) return [M.vien, 255 * mo];
        if (t > 0.88) return [u < -8 ? V.sang : V.vua, 255 * mo];
        if (v > -2) return [M.toi, 255 * mo];
        // hoa văn mặt quỷ: hai mắt xếch, hàm răng
        const [a, b] = [abs(u), t * 26];
        if (hypot((a - 8) / 4.4, (b - 15 - (a - 8) * 0.35) / 2.6) < 1)
          return [a < 8 ? M.vien : V.sang, 255 * mo];
        if (b > 5 && b < 9.5 && a < 11) return [floor(a) % 4 === 3 ? M.vien : NG.vua, 255 * mo];
        return [u < -w * 0.45 ? M.sang : u > w * 0.5 ? M.toi : M.vua, 255 * mo];
      }
      return null;
    });
    // vết nứt chạy trước khi vỡ
    if (k === 4)
      net(
        m,
        [
          [nx + 1, mieng],
          [nx - 3, mieng + 7],
          [nx + 3, mieng + 13],
          [nx - 1, day],
        ],
        () => 1,
        [[0, MT.sang, 255]],
      );
  }
  // hơi cơm bị hút lên thành sợi
  if (k >= 2 && k <= 4)
    for (const s of [-1, 1])
      net(
        m,
        Array.from({ length: 30 }, (_, j) => [
          nx + s * (15 + sin(j * 0.3 + k * 1.4) * 4),
          mieng - com * 0.6 - 4 - j * 0.95,
        ]),
        (t) => 1.5 * sin(PI * t) + 0.2,
        [[0, MT.vua, 210]],
        mo,
      );
  // hai đốm ma trơi
  if (k >= 5)
    for (const s of [-1, 1]) {
      const [x, y] = [nx + s * [0, 0, 0, 0, 0, 13, 30, 38][k], [0, 0, 0, 0, 0, 36, 30, 48][k]];
      const g = atan2(y - mieng, x - nx);
      const o = (u, v, q) => [
        x + cos(g) * u - sin(g) * v,
        y + sin(g) * u + cos(g) * v,
        ...(q ? [1] : []),
      ];
      for (const [z, c] of [
        [1, MT.vien],
        [0.86, MT.toi],
        [0.66, MT.vua],
        [0.36, MT.sang],
      ])
        mang(
          m,
          [
            o(9 * z, 0),
            o(6 * z, -7 * z),
            o(-4 * z, -6 * z),
            o(-20 * z, s * 3, 1),
            o(-4 * z, 6 * z),
            o(6 * z, 7 * z),
          ],
          c,
          null,
          250 * mo,
        );
      if (k < 7)
        for (const b of [-1, 1])
          net(m, [o(3, b * 3), o(4.5, b * 3)], () => 1.1, [[0, MT.vien, 250]], mo);
    }
  if (k >= 5)
    for (let i = 0; i < 12; i++)
      manh(
        m,
        ...doi(nx, day - 14, i * 0.55 + 3.1, 16 + (k - 5) * 7 + bam(i, 3) * 9),
        2.4,
        i,
        [NG.sang, M.vua, M.vien],
        240 * mo,
      );
  return m;
}

const HP = "huyet_ma_ho_phap";
export const CT_HO_PHAP = {
  "CT-39": the(
    HP,
    "phe_huyet_trao",
    154,
    262,
    6,
    [3, 131],
    pheHuyetTrao,
    "Huyết Ma Hộ Pháp: Phế huyết trảo (cone)",
    "bàn tay quỷ năm ngón móng ngà xoè kín nón, bấm xuống rồi co về, để lại năm rãnh rỉ máu",
  ),
  "CT-40": the(
    HP,
    "lao_toi",
    170,
    92,
    8,
    [122, 46],
    hoPhapLao,
    "Huyết Ma Hộ Pháp: Hộ Pháp lao tới (charge)",
    "cặp sừng ngà trên vành sắt húc tới, bốn dây xích đứt kéo lê toé lửa, hết đà sừng gãy",
    { bam: true },
  ),
  "CT-41": the(
    HP,
    "doat_menh",
    254,
    254,
    5,
    [127, 127],
    huyetAnhVong,
    "Huyết Ma Hộ Pháp: Huyết ảnh đoạt mệnh (ring)",
    "sáu bóng máu trùm mũ xoáy từ quanh trùm ra tới mép vùng, mỗi bóng ôm một đốm hồn trắng",
    { ti_le: 2 },
  ),
  "CT-42": the(
    HP,
    "huyet_tri",
    144,
    144,
    8,
    [72, 72],
    huyetTri,
    "Huyết Ma Hộ Pháp: Huyết trì (pool)",
    "ao máu sôi bọt viền vàng, giữa ao nở đoá sen máu tám cánh, cánh rụng trôi vòng quanh",
    { pha: { lap: [2, 5] }, u: HUYET_TRI_139 },
  ),
  "CT-43": the(
    HP,
    "huyet_vu",
    114,
    114,
    8,
    [57, 57],
    huyetVu,
    "Huyết Ma Hộ Pháp: Huyết vũ phiêu linh (rain)",
    "giọt máu lớn rơi, bật lên vương miện máu chín gai rồi đổ thành vòng gợn (hình của MỘT vòng mưa)",
  ),
  "CT-44": the(
    HP,
    "goi_nga_quy",
    104,
    96,
    8,
    [52, 74],
    trieuNgaQuy,
    "Huyết Ma Hộ Pháp: Triệu Ngạ Quỷ (summon)",
    "bát cơm cúng trồi lên, cơm vơi dần như có ai ăn, bát nứt đôi, hai đốm ma trơi vọt ra",
  ),
};
