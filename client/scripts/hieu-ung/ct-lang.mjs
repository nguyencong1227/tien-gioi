// HIỆU ỨNG CHIÊU TRÙM, lô 5 (#2894, mục 100.4): Lang Vương (sói lửa) và Thiên Lang Vương (sói trăng, phong).
// Hai trùm có bộ chiêu cùng khuôn (nón, lao, vòng) nên mỗi chiêu một ý riêng: vuốt lửa / hàm gió, dấu chân cháy / trăng khuyết, sóng âm / tám pha trăng.
// Không vẽ thân trùm.
import { Man, bam, cong, cung, doi, em, gay, giot, mang, net, nhieu } from "./but.mjs";
import { DO, manh, the, xenLan, xenNon } from "./ct-but.mjs";
import { LANG_KHIEU_139 } from "./ct-chuan-139-lo2.mjs";

const { PI, abs, atan2, cos, hypot, max, min, sin, sqrt } = Math;
const TAU = PI * 2;
const L = {
  trang: 0xfff6cc,
  vang: 0xffc648,
  cam: 0xf87420,
  do: 0xb82a10,
  toi: 0x5a1008,
  than: 0x24100c,
};
const G = {
  trang: 0xffffff,
  sang: 0xdcecff,
  vua: 0x90b8ec,
  toi: 0x4c68ac,
  vien: 0x1a2248,
};
const bacLua = [
  [0.72, L.trang, 255],
  [0.46, L.vang, 250],
  [0.22, L.cam, 235],
  [0, L.do, 190],
];

/** Lưỡi lửa gốc (x, y), cao `h`, nửa rộng `w`, hướng `g`, ngọn cong lệch `cg`. */
function luoiLua(m, x, y, h, w, g, cg, a = 255) {
  for (const [q, c] of [
    [1, L.do],
    [0.74, L.cam],
    [0.46, L.vang],
  ]) {
    const o = (u, v) => {
      const [X, Y] = doi(x, y, g, u);
      return doi(X, Y, g + PI / 2, v);
    };
    mang(
      m,
      [
        o(-w * 0.35 * q, 0),
        o(h * 0.22 * q, -w * q),
        o(h * 0.6 * q, -w * 0.45 * q + cg * 0.5),
        [...o(h * q, cg), 1],
        o(h * 0.5 * q, w * 0.6 * q + cg * 0.3),
        o(h * 0.18 * q, w * q),
      ],
      c,
      null,
      a,
    );
  }
}

// ---------- Lang Vương ----------
/** Vết cào cong qua (cx, cy) hướng `g`, phình `phinh` px, dài tối đa mà vẫn nằm trong nón; đầu đường là chỗ vuốt cắm vào. */
function vetCao([nx, ny], cx, cy, g, phinh, R, nua) {
  const trong = (x, y) => {
    const [dx, dy] = [x - nx, y - ny];
    return hypot(dx, dy) < R - 7 && abs(atan2(dy, dx)) < nua - 0.08;
  };
  const cuoi = (s) => {
    let r = 0;
    while (r < 130 && trong(...doi(cx, cy, g, s * (r + 2)))) r += 2;
    return doi(cx, cy, g, s * r);
  };
  const [a, b] = [cuoi(-1), cuoi(1)];
  return cong(a, doi((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, g + PI / 2, phinh), b, undefined, 60);
}
/** CT-25 Xé nát: vuốt phải quật xuống bốn vệt cong, vuốt trái hất ngược lên ba vệt; vết rách toác miệng, lửa phừng dọc mép, sau cùng còn rãnh than. */
function xeNatLua(k) {
  const m = new Man(154, 262);
  const neo = [3, 131];
  const mo = [1, 1, 1, 1, 0.72, 0.34][k];
  const VET = [
    ...[34, 60, 88, 117].map((x, i) => [
      0,
      x,
      [-14, -20, -14, 4][i],
      74 * DO,
      -26,
      [0.8, 1, 0.95, 0.7][i],
    ]),
    ...[52, 84, 113].map((x, i) => [2, x, [22, 26, 14][i], -58 * DO, -22, [0.8, 1, 0.75][i]]),
  ];
  for (const [i, [tre, x, y, g, phinh, to]] of VET.entries()) {
    const tuoi = k - tre + (tre ? 1 : 0); // lượt hai bắt đầu ở khung 1
    if (tuoi < 0) continue;
    const ds = vetCao(neo, neo[0] + x, neo[1] + y, g, phinh, 150, 60 * DO);
    const doan = ds.slice(0, max(4, Math.floor(ds.length * [0.62, 1, 1, 1, 1, 1][tuoi])));
    // chỗ cắm to, đuôi vuốt dài nhọn
    const dang = (q) => sin(PI * min(1, 0.09 + q * 0.91) ** 0.62) ** 0.85;
    const day = [3.4, 5.2, 4.4, 2.4, 2.3, 2.1][tuoi] * to;
    if (tuoi <= 1) net(m, doan, (q) => max(0.2, day * dang(q)), bacLua, mo);
    else
      net(
        m,
        doan,
        (q) => max(0.2, day * dang(q)),
        [
          [0.5, L.than, 235],
          [0.28, L.toi, 230],
          [0, tuoi < 4 ? L.cam : L.do, 215],
        ],
        mo,
      );
    // lửa phừng dọc mép vết rách: lưỡi to ở giữa, nhỏ dần hai đầu
    if (tuoi === 2 || tuoi === 3)
      for (let j = 0; j < 9; j++) {
        const q = 0.08 + j * 0.095 + bam(i, j, 2) * 0.05;
        const p = doan[Math.floor(q * (doan.length - 1))];
        const h = [0, 0, 18, 6][tuoi] * to * dang(q) * (0.45 + bam(i, j, 5 + k) * 0.85);
        if (h < 4) continue;
        luoiLua(
          m,
          p[0],
          p[1] + 1,
          h,
          2 + h * 0.17,
          -PI / 2 + 0.25,
          (bam(j, i, k) - 0.5) * 6,
          240 * mo,
        );
      }
  }
  // tàn lửa bay lên
  if (k >= 2)
    for (let i = 0; i < 30; i++) {
      const [x, y] = doi(neo[0], neo[1], (bam(i, 31) - 0.5) * 1.8, 40 + bam(i, 32) * 98);
      m.phu(x, y - (k - 1) * 4, i % 3 ? L.cam : L.vang, 240 * mo);
      if (i % 2) m.phu(x, y - (k - 1) * 4 + 1, L.do, 200 * mo);
    }
  return xenNon(m, neo, 150, 60 * DO);
}

/** Dấu chân sói cháy, tâm (x, y), cỡ `z`, mũi hướng sang phải; `nong` 1 = rực .. 0 = than: đệm hình tim, bốn ngón, bốn vuốt nhọn. */
function dauChan(m, x, y, z, nong, a) {
  const [c, v] = nong > 0.6 ? [L.trang, L.cam] : nong > 0.3 ? [L.vang, L.do] : [L.do, L.than];
  const o = (p, q, n) => [x + p * z, y + q * z, ...(n ? [1] : [])];
  mang(
    m,
    [
      o(1, 0),
      o(-1, -3.6),
      o(-5, -4.4),
      o(-6.4, -1.6),
      o(-5, 0),
      o(-6.4, 1.6),
      o(-5, 4.4),
      o(-1, 3.6),
    ],
    c,
    v,
    a,
  );
  for (const [p, q, g] of [
    [1.4, -6.2, -0.4],
    [5.4, -2.5, -0.1],
    [5.4, 2.5, 0.1],
    [1.4, 6.2, 0.4],
  ]) {
    const u = (r, s, n) => [
      ...doi(...doi(...o(p, q), g, r * z), g + PI / 2, s * z),
      ...(n ? [1] : []),
    ];
    mang(m, [u(-2, 0), u(-0.4, -1.7), u(2, -1), u(2, 1), u(-0.4, 1.7)], c, v, a, 0.8);
    mang(m, [u(2.6, -0.8, 1), u(5.4, 0, 1), u(2.6, 0.8, 1)], v, null, a);
  }
}
/** CT-26 Lang Vương lao tới: bờm lửa rẽ hai bên thành mũi nhọn quanh thân, sau lưng từng cặp dấu chân sói cháy rực rồi nguội. */
function laoLua(k) {
  const m = new Man(170, 92);
  const [nx, ny] = [122, 46];
  const chay = [0.3, 0.62, 0.9, 1, 1, 0.95, 0.85, 0.7][k];
  const mo = [0.9, 1, 1, 1, 1, 0.85, 0.6, 0.3][k];
  // dấu chân: bước đều, trôi lùi theo khung, càng xa càng nguội
  for (let i = 0; i < 6; i++) {
    const x = nx - 40 - i * 19 - (k % 2) * 9;
    if (nx - x > 116 * chay || x < 14) continue;
    dauChan(m, x, ny + (i % 2 ? 19 : -19), 1.35, k >= 6 ? 0.1 : 1 - (nx - x - 24) / 100, 240 * mo);
  }
  // vệt cháy giữa đường
  for (const v of [-6, 5])
    net(
      m,
      Array.from({ length: 20 }, (_, j) => [
        nx - 26 - (j / 19) * 86 * chay,
        ny + v + (nhieu(j * 0.5 + k, v, 3) - 0.5) * 6,
      ]),
      (t) => 1.7 * (1 - t),
      [
        [0.5, L.vang, 220],
        [0, L.do, 170],
      ],
      mo * (k >= 6 ? 0.5 : 1),
    );
  if (k <= 5) {
    // bờm lửa: lưỡi lửa mọc từ vòng quanh thân, tất cả ngả về sau
    const co = [0.7, 0.9, 1, 1, 1, 0.75][k];
    for (const s of [-1, 1])
      for (let i = 7; i >= 0; i--) {
        const g = s * (0.16 + i * 0.27);
        const [x, y] = [nx + cos(g) * 30, ny + sin(g) * 28];
        const huong = PI - s * (0.62 - i * 0.05) + sin(k * 2.1 + i) * 0.1;
        const h = (15 + i * 2.6 + bam(i, k, s + 2) * 6) * co;
        luoiLua(m, x, y, h, 4.6 * co, huong, 3 * s * sin(k * 1.7 + i), 250 * mo);
      }
    // mũi lửa phía trước: hai lưỡi khép thành mõm
    for (const s of [-1, 1])
      net(
        m,
        cong([nx + 41 * co, ny + s], [nx + 36, ny + s * 13], [nx + 20, ny + s * 31]),
        (t) => (1.2 + 3.4 * sin(PI * (0.15 + t * 0.8))) * co,
        bacLua,
        mo,
      );
  }
  if (k >= 5)
    for (let i = 0; i < 26; i++) {
      const [x, y] = doi(nx, ny, i * 2.4, [22, 31, 37][k - 5] * (0.5 + bam(i, 8) * 0.5));
      manh(m, x, y, [3.4, 2.6, 1.8][k - 5], i, [L.vang, L.cam, L.toi], 250 * mo);
    }
  return xenLan(m, [nx, ny], 85);
}

/** CT-27 Tiếng hú: sóng âm toả sáu hướng, mỗi hướng ba vành cung lồng nhau run theo tiếng hú, cuốn theo lông và lá. */
function tiengHu(k) {
  const m = new Man(224, 224);
  const [nx, ny] = [112, 112];
  const P = { trang: 0xf6fff0, sang: 0xb4ecc0, vua: 0x58b48c, toi: 0x1c5c54 };
  const mo = [1, 1, 1, 0.95, 0.62, 0.26][k];
  const dau = [50, 72, 92, 104, 108, 109][k];
  for (let h = 0; h < 6; h++) {
    const g0 = h * (TAU / 6) - PI / 2;
    for (let c = 0; c < 3; c++) {
      const R = dau - c * (12 + k);
      if (R < 34) continue;
      const nua = [0.43, 0.33, 0.23][c];
      const ds = Array.from({ length: 41 }, (_, j) => {
        const t = j / 20 - 1;
        // run: biên độ lớn ở giữa cung, đổi pha mỗi khung
        const run = sin(j * 1.25 + k * 2 + c) * 1.8 * (1 - t * t);
        return doi(nx, ny, g0 + t * nua, R + run - abs(t) ** 3 * 5);
      });
      const day = [3.6, 2.7, 2][c] * [0.9, 1, 1, 0.9, 0.7, 0.6][k];
      net(
        m,
        ds,
        (t) => 0.3 + day * sin(PI * t),
        [
          [0.6, P.trang, 255],
          [0.28, P.sang, 245],
          [0, P.vua, 205],
        ],
        mo * [1, 0.92, 0.8][c],
      );
      // bụng sóng: viền sẫm phía trong
      net(
        m,
        ds
          .map(([x, y]) => doi(nx, ny, atan2(y - ny, x - nx), hypot(x - nx, y - ny) - day - 0.6))
          .slice(5, 36),
        () => 0.7,
        [[0, P.toi, 190]],
        mo,
      );
    }
    // tia hú mảnh giữa hai hướng
    const g = g0 + TAU / 12;
    net(
      m,
      gay(doi(nx, ny, g, max(33, dau - 34)), doi(nx, ny, g, dau - 4), 5, 2.4, h + k),
      (t) => 1.3 * sin(PI * t),
      [[0, P.sang, 220]],
      mo,
    );
  }
  // lông, lá bị cuốn
  for (let i = 0; i < 34; i++) {
    const r = 34 + (dau - 36) * (0.25 + bam(i, 3) * 0.75);
    const [x, y] = doi(nx, ny, i * 2.4 + k * 0.12, r);
    manh(
      m,
      x,
      y,
      2.6,
      i + k * 0.8,
      i % 3 ? [P.sang, P.vua, P.toi] : [0xe8c888, 0x9c7844, 0x3c2814],
      235 * mo,
    );
  }
  return xenVanh(m, [nx, ny], 30, 110);
}
/** Xén ngoài vành khuyên [r0, r1]. */
function xenVanh(m, [nx, ny], r0, r1) {
  for (let y = 0; y < m.h; y++)
    for (let x = 0; x < m.w; x++) {
      const r = hypot(x + 0.5 - nx, y + 0.5 - ny);
      if (r < r0 || r > r1) m.data[(y * m.w + x) * 4 + 3] = 0;
    }
  return m;
}

// ---------- Thiên Lang Vương ----------
/** CT-28 Xé nát: hai hàm răng nanh bằng gió từ hai mép nón khép vào nhau, cắn phập ở giữa rồi vỡ thành lưỡi gió. */
function hamGio(k) {
  const m = new Man(154, 262);
  const neo = [3, 131];
  const [nx, ny] = neo;
  const mo = [0.85, 1, 1, 1, 0.72, 0.34][k];
  const mo_ham = [52, 38, 20, 11, 15, 22][k] * DO; // góc há của mỗi hàm
  for (const s of [-1, 1]) {
    // lợi: dải gió cong, dày ở giữa
    const loi = (t, r2 = 0) => {
      const r = 30 + t * 113;
      return doi(nx, ny, s * (mo_ham + 0.1 * sin(PI * t)), r + r2);
    };
    if (k <= 3) {
      for (let i = 0; i < 6; i++) {
        const t = 0.1 + i * 0.165 + (s > 0 ? 0.045 : 0);
        const [x, y] = loi(t);
        const dai =
          (13 + 26 * sin(PI * (0.2 + t * 0.7))) * [0.7, 0.95, 1, 1][k] * (i % 5 === 3 ? 1.25 : 1);
        const g = s * mo_ham - s * (PI / 2) + s * 0.16;
        const w = 5.4 + dai * 0.1;
        const doc = s * mo_ham;
        const [a, b] = [doi(x, y, doc, -w), doi(x, y, doc, w)];
        const mui = doi(x, y, g, dai);
        const lung = doi(...doi(x, y, g, dai * 0.5), doc, w * 0.75);
        const bung = doi(...doi(x, y, g, dai * 0.5), doc, -w * 0.45);
        mang(
          m,
          [[...a, 1], bung, [...mui, 1], lung, [...b, 1]],
          (u, v) => {
            // mặt sáng phía trong, mặt tối phía ngoài
            const n = (u - x) * cos(doc) + (v - y) * sin(doc);
            return n < -w * 0.2 ? G.trang : n < w * 0.35 ? G.sang : G.vua;
          },
          G.vien,
          255 * mo,
          1,
        );
      }
      const ds = Array.from({ length: 40 }, (_, j) => loi(-0.12 + (j / 39) * 1.13));
      net(
        m,
        ds,
        (t) => 0.6 + 4.6 * sin(PI * t) ** 0.8,
        [
          [0.55, G.vua, 250],
          [0.2, G.toi, 240],
          [0, G.vien, 225],
        ],
        mo,
      );
      // sợi gió chảy ngược theo lợi
      for (let j = 0; j < 3; j++)
        net(
          m,
          ds.slice(4 + j * 11, 13 + j * 11).map(([x, y]) => [x, y + s * (4 + j + k)]),
          (t) => 1.3 * sin(PI * t),
          [[0, G.sang, 210]],
          mo,
        );
    } else {
      // hàm vỡ: từng lưỡi gió cong bay ra
      for (let i = 0; i < 6; i++) {
        const [x, y] = loi(0.08 + i * 0.17, (k - 4) * 4);
        const g = s * (0.35 + bam(i, s + 3) * 0.7);
        net(
          m,
          cong(doi(x, y, g, -13), doi(x, y, g + PI / 2, s * -7), doi(x, y, g, 13)),
          (t) => [3, 2.2][k - 4] * sin(PI * t),
          [
            [0.5, G.trang, 250],
            [0, G.vua, 220],
          ],
          mo,
        );
      }
    }
  }
  // cú cắn: vệt sáng gãy khúc giữa hai hàm
  if (k === 3 || k === 4)
    net(
      m,
      gay([nx + 30, ny], [nx + 142, ny], 9, k === 3 ? 9 : 5, 4),
      (t) => (k === 3 ? 3.4 : 1.8) * sin(PI * (0.1 + t * 0.85)),
      [
        [0.4, G.trang, 255],
        [0, G.vua, 225],
      ],
      mo,
    );
  if (k >= 3)
    for (let i = 0; i < 24; i++) {
      const [x, y] = doi(
        nx + 34 + i * 4.4,
        ny,
        (i % 2 ? 1 : -1) * (0.7 + bam(i, 2) * 0.9),
        (k - 2) * 11 * (0.4 + bam(i, 6) * 0.8),
      );
      manh(m, x, y, [3.4, 2.8, 2][k - 3], i, [G.trang, G.vua, G.vien], 245 * mo);
    }
  return xenNon(m, neo, 150, 60 * DO);
}

/** Trăng lưỡi liềm quay mặt lồi sang phải: vòng ngoài tâm (x, y) bán kính `R`, khoét vòng trong lệch trái `day`. */
function liem(m, x, y, R, day, mau, a) {
  m.to((u, v) => {
    const d = hypot(u - x, v - y);
    if (d > R) return null;
    const t = hypot(u - x + day, v - y) - (R - day * 0.18);
    if (t < 0) return null;
    const c = mau(u, v, R - d, t);
    return c === null ? null : [c, a];
  });
}
/** CT-29 Phệ nguyệt: lưỡi liềm trăng lao đầu, mép trong bị cắn ba miếng nham nhở, kéo theo bóng trăng gầy dần và giọt máu. */
function pheNguyet(k) {
  const m = new Man(170, 94);
  const [nx, ny] = [122, 47];
  const chay = [0.25, 0.55, 0.85, 1, 1, 0.95, 0.85, 0.7][k];
  const mo = [0.85, 1, 1, 1, 1, 0.9, 0.6, 0.3][k];
  // bóng trăng phía sau: gầy và mờ dần, trôi lùi
  for (let i = 4; i >= 1; i--) {
    const x = nx - i * 25 - (k % 2) * 9;
    if (nx - x > 108 * chay + 6 || x < 40) continue;
    const R = 40 - i * 3.4;
    liem(
      m,
      x + 2,
      ny,
      R,
      11 - i * 1.7,
      (_u, _v, e) => (e < 1.2 ? G.sang : i > 2 ? G.toi : G.vua),
      (215 - i * 34) * mo,
    );
  }
  // hai vệt gió ở mép đường lao
  for (const s of [-1, 1])
    net(
      m,
      Array.from({ length: 24 }, (_, j) => [
        nx + 4 - (j / 23) * 112 * chay,
        ny + s * (40 + sin(j * 0.6 + k) * 2.2),
      ]),
      (t) => 1.9 * (1 - t) + 0.2,
      [
        [0.5, G.trang, 240],
        [0, G.vua, 200],
      ],
      mo,
    );
  if (k <= 5) {
    const co = [0.8, 0.95, 1, 1, 1, 1][k];
    // miếng cắn: mỗi miếng ba khía răng
    const can = [
      [-24, 7],
      [-1, 9],
      [22, 7.5],
    ].slice(0, [0, 1, 2, 3, 3, 3][k]);
    liem(
      m,
      nx,
      ny,
      43.5 * co,
      21,
      (u, v, e, t) => {
        for (const [yy, r] of can) {
          const xx = nx - 21 + sqrt(max(0, 40 ** 2 - yy ** 2));
          const g = atan2(v - ny - yy, u - xx);
          const rr = r * (0.82 + 0.18 * cos(g * 7));
          const d = hypot(u - xx, v - ny - yy);
          if (d < rr) return null;
          if (d < rr + 1.3) return 0xb01c38;
        }
        if (e < 1.3 || t < 1) return G.vien;
        if (nhieu(u * 0.16, v * 0.16, 9) > 0.7) return G.vua; // vết lõm
        return e < 5 ? G.trang : e < 11 ? G.sang : G.vua;
      },
      (k === 5 ? 200 : 255) * mo,
    );
    if (k === 5)
      for (const [i, g] of [-0.9, -0.2, 0.55, 1.1].entries())
        net(m, gay(doi(nx, ny, g, 26), doi(nx, ny, g + 0.1, 43), 4, 2.4, i), () => 1, [
          [0, G.vien, 255],
        ]);
    // máu nhỏ từ miếng cắn, văng về sau
    for (const [i, [yy]] of can.entries())
      for (let j = 0; j < 3; j++) {
        const q = (j / 3 + k * 0.31 + i * 0.2) % 1;
        giot(m, nx + 8 - q * 52, ny + yy * (1 - q * 0.1), 2.7 - q * 1.3, PI, mo);
      }
  } else {
    // trăng vỡ: mảnh liềm nhỏ và bụi trăng
    const q = k - 6;
    for (let i = 0; i < 22; i++) {
      const g = -1.5 + (i / 21) * 3;
      const [x, y] = doi(nx, ny, g, 24 + bam(i, 4) * [13, 17][q]);
      manh(
        m,
        x,
        y,
        [5, 3.2][q] * (0.6 + bam(i, 7) * 0.6),
        g + i,
        [G.trang, G.vua, G.vien],
        250 * mo,
      );
    }
  }
  return xenLan(m, [nx, ny], 90);
}

/** Mặt trăng ở pha `p` (0 trăng non .. 0,5 tròn .. 1), có vết lõm và quầng mảnh. */
function trang(m, x, y, r, p, a) {
  m.to((u, v) => {
    const [dx, dy] = [(u - x) / r, (v - y) / r];
    const d = hypot(dx, dy);
    if (d > 1.32) return null;
    if (d > 1) return d > 1.14 ? [G.vua, a * 0.45] : [G.vien, a];
    const mep = sqrt(max(0, 1 - dy * dy));
    const sang = p < 0.5 ? dx > cos(p * TAU) * mep : dx < -cos(p * TAU) * mep;
    if (!sang) return [d > 0.82 ? G.toi : 0x2a3670, a * 0.95];
    const lom = nhieu(u * 0.42 + 3, v * 0.42, 8) > 0.66;
    return [lom ? G.vua : dx + dy < -0.2 ? G.trang : G.sang, a];
  });
}
/** CT-30 Thiên Lang Khiếu: tám pha trăng từ non tới tròn rồi tàn bật ra thành vòng lớn, nối nhau bằng vành gió mảnh; ngoài cùng vỡ thành bụi trăng. */
function langKhieu(k) {
  const m = new Man(254, 254);
  const [nx, ny] = [127, 127];
  const mo = [1, 1, 1, 0.8, 0.34][k];
  const R = [54, 82, 104, 110, 112][k];
  const quay = -PI / 2 + k * 0.16;
  // vành gió: hai sợi bện nhau, đứt ở chỗ có trăng
  for (const s of [-1, 1])
    for (let i = 0; i < 8; i++) {
      const g = quay + (i / 8) * TAU;
      const ds = Array.from({ length: 25 }, (_, j) => {
        const t = j / 24;
        return doi(nx, ny, g + 0.17 + t * (TAU / 8 - 0.34), R + s * 4.5 * sin(PI * t * 2));
      });
      net(
        m,
        ds,
        (t) => 0.4 + 1.5 * sin(PI * t),
        [
          [0.5, G.trang, 250],
          [0, s > 0 ? G.vua : G.toi, 225],
        ],
        mo,
      );
    }
  // vệt kéo về tâm sau mỗi mặt trăng
  for (let i = 0; i < 8; i++) {
    const g = quay + (i / 8) * TAU;
    for (const v of [-0.11, 0, 0.11])
      net(
        m,
        cung(nx, ny, 1, 1, 0, 1, 1).map((_, j) =>
          doi(
            nx,
            ny,
            g + v * (j ? 1 : 0.6) - (1 - j) * 0.2,
            j ? R - 10 : max(37, R - (v ? 30 : 42)),
          ),
        ),
        (t) => 0.2 + t * (v ? 1 : 1.7),
        [[0, v ? G.vua : G.sang, 220]],
        mo * (k >= 3 ? 0.55 : 1),
      );
    const p = (i + 0.35) / 8;
    if (k <= 3) trang(m, ...doi(nx, ny, g, R), [8.5, 11, 12, 11.4][k], p, 255 * mo);
    if (k >= 3)
      for (let j = 0; j < 7; j++) {
        const [x, y] = doi(
          ...doi(nx, ny, g, R),
          j * 0.9 + i,
          (k - 2) * 6.5 * (0.6 + bam(i, j) * 0.5),
        );
        manh(m, x, y, [3, 2.6][k - 3], i + j, [G.trang, G.vua, G.vien], 245 * mo);
      }
  }
  // sao choáng lấp lánh giữa các mặt trăng
  if (k >= 1)
    for (let i = 0; i < 8; i++) {
      const [x, y] = doi(nx, ny, quay + ((i + 0.5) / 8) * TAU, R - 14 - (i % 2) * 8);
      if (hypot(x - nx, y - ny) > 40)
        m.sao(x, y, i % 2 ? 2 : 4, G.vua, G.trang, 250 * mo * em(0, 1, 0.6 + 0.4 * sin(i + k * 2)));
    }
  return xenVanh(m, [nx, ny], 35, 125);
}

export const CT_LANG = {
  "CT-25": the(
    "lang_vuong",
    "xe_nat",
    154,
    262,
    6,
    [3, 131],
    xeNatLua,
    "Lang Vương: Xé nát (cone)",
    "bốn vệt vuốt cháy trắng quật xuống, ba vệt hất ngược lên, lửa phừng dọc mép, sau cùng còn rãnh than",
  ),
  "CT-26": the(
    "lang_vuong",
    "lao_toi",
    170,
    92,
    8,
    [122, 46],
    laoLua,
    "Lang Vương: Lang Vương lao tới (charge)",
    "bờm lửa rẽ thành mũi nhọn quanh thân, sau lưng dấu chân sói cháy rực rồi nguội dần",
    { bam: true },
  ),
  "CT-27": the(
    "lang_vuong",
    "tieng_hu",
    224,
    224,
    6,
    [112, 112],
    tiengHu,
    "Lang Vương: Tiếng hú Lang Lĩnh (ring)",
    "sóng âm toả sáu hướng, mỗi hướng ba cung lồng nhau run theo tiếng hú, cuốn lông và lá (vẽ nửa cỡ)",
    { ti_le: 2 },
  ),
  "CT-28": the(
    "thien_lang_vuong",
    "xe_nat",
    154,
    262,
    6,
    [3, 131],
    hamGio,
    "Thiên Lang Vương: Xé nát (cone)",
    "hai hàm nanh bằng gió từ hai mép nón khép lại, cắn phập ở giữa rồi vỡ thành lưỡi gió",
  ),
  "CT-29": the(
    "thien_lang_vuong",
    "phe_nguyet",
    170,
    94,
    8,
    [122, 47],
    pheNguyet,
    "Thiên Lang Vương: Phệ nguyệt (charge)",
    "lưỡi liềm trăng lao đầu, mép trong bị cắn nham nhở nhỏ máu, kéo theo bóng trăng gầy dần",
    { bam: true },
  ),
  "CT-30": the(
    "thien_lang_vuong",
    "lang_khieu",
    254,
    254,
    5,
    [127, 127],
    langKhieu,
    "Thiên Lang Vương: Thiên Lang Khiếu (ring)",
    "tám pha trăng bật ra thành vòng lớn, nối bằng vành gió, rồi vỡ thành bụi trăng (vẽ nửa cỡ)",
    { ti_le: 2, u: LANG_KHIEU_139 },
  ),
};
