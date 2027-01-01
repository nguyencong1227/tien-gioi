// Hiệu ứng CHIÊU TRÙM lô 6 (#2894, mục 100.4): bốn chiêu còn lại của Thiên Lang Vương (máu + trăng) và bốn chiêu của Huyết Hải Lão Ma (máu + âm).
// Không vẽ thân trùm / quái con; hình xuất phát từ điểm neo, không ra ngoài tầm thật của chiêu ở `BOSSES`.
import { Man, bam, cong, cung, doi, gay, giot, mang, net, nhieu } from "./but.mjs";
import { manh, the, xenLan, xenTron } from "./ct-but.mjs";
import { VUNG_NGUYET_139 } from "./ct-chuan-139-lo3.mjs";

const { PI, abs, atan2, cos, floor, hypot, max, min, sin, sqrt } = Math;
const TAU = PI * 2;
/** Phần lẻ luôn dương. */
const le = (x) => ((x % 1) + 1) % 1;
const H = {
  trang: 0xffe8dc,
  sang: 0xff6e5c,
  vua: 0xd42038,
  toi: 0x8c1028,
  than: 0x4a0818,
  vien: 0x22040e,
};
const N = {
  trang: 0xffffff,
  sang: 0xdcecff,
  vua: 0x90b8ec,
  toi: 0x4c68ac,
  vien: 0x1a2248,
};
const A = { sang: 0xe8c0ff, vua: 0xa860d8, toi: 0x5a2a90, vien: 0x1c0a34 };
const bacMau = [
  [0.7, H.sang, 255],
  [0.34, H.vua, 250],
  [0, H.than, 235],
];

// ---------- Thiên Lang Vương ----------
/** CT-31 Vũng huyết nguyệt: giọt máu rơi, vũng loang; đáy vũng soi vầng trăng khuyết đỏ bị sóng cắt lát, gợn tròn lan ra mãi. */
function vungNguyet(k) {
  const m = new Man(144, 144);
  const n = 72;
  const R = 67 * [0.3, 0.74, 1, 1, 1, 1, 0.94, 0.8][k];
  const mo = [1, 1, 1, 1, 1, 1, 0.66, 0.3][k];
  const lap = ((k + 2) % 4) / 4;
  m.to((x, y) => {
    const [dx, dy] = [x - n, y - n];
    const d = hypot(dx, dy);
    const g = atan2(dy, dx);
    const e = R * (0.945 + 0.035 * sin(g * 5 + 0.6) + 0.02 * sin(g * 9 + 2)) - d;
    if (e < 0) return null;
    if (e < 1.4) return [H.vien, 240 * mo];
    if (e < 4) return [g > -2.6 && g < -0.4 ? H.sang : H.vua, 225 * mo];
    if (e < 6.5) return [H.toi, 190 * mo];
    // trăng soi: mỗi lát ngang lệch theo sóng
    const lat = floor(dy / 4);
    const u = dx + sin(lat * 1.3 + lap * TAU) * (1.2 + abs(lat) * 0.32);
    const z = R / 67;
    const trong = hypot(u, dy) < 41 * z;
    const khuyet = hypot(u - 15 * z, dy + 7 * z) < 35 * z;
    if (trong && !khuyet) {
      if (le(dy / 4) < 0.2) return [H.toi, 150 * mo];
      const f = 41 * z - hypot(u, dy);
      return [f < 3.5 ? H.trang : nhieu(u * 0.17, dy * 0.17, 4) > 0.62 ? H.vua : H.sang, 156 * mo];
    }
    // gợn lan từ tâm ra
    const s = le(d / 20 - lap);
    if (s < 0.09 && nhieu(g * 3 + floor(d / 20 - lap), 1, 6) > 0.33) return [H.vua, 150 * mo];
    if (trong) return [H.vien, 118 * mo];
    return [nhieu(x * 0.08, y * 0.11, 3) > 0.56 ? H.toi : H.than, 112 * mo];
  });
  if (k === 0) giot(m, n, n - 3, 8, PI / 2);
  if (k === 1)
    for (let i = 0; i < 11; i++) {
      const g = (i / 11) * TAU + 0.2;
      giot(m, ...doi(n, n, g, 44 + bam(i, 1) * 15), 2 + bam(i, 2) * 1.6, g);
    }
  // giọt nảy ở mép: nhảy theo gợn
  if (k >= 2 && k <= 5)
    for (let i = 0; i < 6; i++) {
      const q = le(lap + i * 0.37);
      const [x, y] = doi(n, n, i * 1.05 + 0.4, 52);
      const cao = sin(PI * q) * 9;
      if (cao > 2) giot(m, x, y - cao, 2, q < 0.5 ? -PI / 2 : PI / 2);
    }
  return xenTron(m, [n, n], 70);
}

/** Một vuốt trăng cong: `a` gốc, `b` mũi, nửa rộng `r`; bụng sáng, sống xanh, viền chàm. */
function vuotTrang(m, a, b, phinh, r, mo) {
  const g = atan2(b[1] - a[1], b[0] - a[0]);
  const giua = doi((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, g + PI / 2, phinh);
  const ds = cong(a, giua, b, undefined, 50);
  net(
    m,
    ds,
    (t) => 0.6 + (r + 1.2) * sin(PI * min(1, 0.2 + t * 0.8)) ** 0.8,
    [[0, N.vien, 235]],
    mo,
  );
  net(
    m,
    ds,
    (t) => max(0.2, r * sin(PI * min(1, 0.2 + t * 0.8)) ** 0.8),
    [
      [0.42, N.trang, 255],
      [0.2, N.sang, 255],
      [0, N.vua, 250],
    ],
    mo,
  );
  return ds;
}
/** CT-32 Mưa vuốt trăng: bóng đổ dưới đất, ba vuốt trăng xé trời rơi chéo, rạch ba khe sáng dài; khe toác tối, mảnh trăng văng rồi tan. */
function muaVuot(k) {
  const m = new Man(114, 114);
  const n = 57;
  const mo = [0.9, 1, 1, 1, 1, 0.9, 0.62, 0.3][k];
  const g = 2.05; // hướng vuốt: từ trên phải xuống dưới trái
  // bóng / quầng trăng dưới đất
  if (k <= 1)
    m.to((x, y) => {
      const d = hypot((x - n) / (16 + k * 9), (y - n - 4) / (8 + k * 5));
      return d < 1 ? [N.vien, 105] : null;
    });
  // vành trăng mảnh báo mép vùng, đứt ba chỗ
  if (k >= 2)
    for (let i = 0; i < 3; i++) {
      const g0 = g + PI / 2 + (i * TAU) / 3 + k * 0.05;
      net(
        m,
        cung(n, n, 51, 51, g0 - 0.78, g0 + 0.78),
        (t) => 0.3 + [0, 0, 1.4, 2.6, 2.2, 1.6, 1.2, 0.9][k] * sin(PI * t),
        [
          [0.5, N.trang, 245],
          [0, N.vua, 215],
        ],
        mo,
      );
    }
  for (const [i, lech] of [-19, 0, 19].entries()) {
    const tam = doi(n, n, g + PI / 2, lech);
    const nua = [15, 24, 36, 43, 43, 43, 43, 43][k] - abs(lech) * (k >= 2 ? 0.32 : 0.12);
    const len = [-27, -10, 0, 0, 0, 0, 0, 0][k];
    const c = doi(...tam, g, len + (k < 2 ? -abs(lech) * 0.12 : 0));
    const [a, b] = [doi(...c, g, -nua), doi(...c, g, nua)];
    if (k <= 1) {
      vuotTrang(m, a, b, 7, 3.4 + k, mo);
      // đuôi gió
      for (const s of [-2.5, 2.5]) {
        const q = doi(...a, g + PI / 2, s);
        net(m, [doi(...q, g, -9), q], (t) => 0.2 + t * 0.7, [[0, N.vua, 190]], mo);
      }
    } else if (k <= 3) vuotTrang(m, a, b, 9, k === 2 ? 4.4 : 3.6, mo);
    else {
      const ds = cong(a, doi(...c, g + PI / 2, 9), b, undefined, 50);
      const r = [0, 0, 0, 0, 3.6, 3, 2.4, 2][k];
      net(
        m,
        ds,
        (t) => 0.4 + (r + 1.3) * sin(PI * t) ** 0.7,
        [[0, k < 6 ? N.vua : N.toi, 240]],
        mo,
      );
      net(m, ds, (t) => 0.2 + r * sin(PI * t) ** 0.7, [[0, N.vien, 245]], mo);
      if (k < 6)
        for (let j = 0; j < 5; j++) {
          const p = ds[floor((0.12 + j * 0.18 + bam(i, j, k) * 0.06) * 50)];
          m.sao(p[0], p[1], 1, N.sang, N.trang, 240 * mo);
        }
    }
    // mảnh trăng văng hai bên khe
    if (k >= 3)
      for (let j = 0; j < 5; j++) {
        const q = 0.12 + j * 0.19;
        const s = (i + j) % 2 ? 1 : -1;
        const [x, y] = doi(
          a[0] + (b[0] - a[0]) * q,
          a[1] + (b[1] - a[1]) * q,
          g + (s * PI) / 2,
          5 + (k - 2) * 2.1 * (0.5 + bam(i, j, 8)),
        );
        manh(m, x, y, 3.3 - (k - 3) * 0.4, g + bam(i, j) * 3, [N.trang, N.vua, N.vien], 250 * mo);
      }
  }
  return xenTron(m, [n, n], 55);
}

/** CT-33 Triệu Ngân Nguyệt Lang: trăng bạc mọc khỏi làn sương sát đất, ba vết vuốt xé trăng thành bốn lát trượt lệch nhau, hai vệt bạc phóng ra hai bên. */
function trieuNganNguyet(k) {
  const m = new Man(104, 96);
  const [nx, ny] = [52, 74];
  const mo = [0.8, 1, 1, 1, 1, 0.95, 0.6, 0.28][k];
  // sương sát đất
  const suong = (truoc) =>
    m.to((x, y) => {
      const [u, v] = [(x - nx) / [26, 38, 44, 46, 46, 48, 49, 50][k], (y - ny - 8) / 6.5];
      const d = hypot(u, v) + (nhieu(x * 0.13 + k * 0.7, y * 0.2, 7) - 0.5) * 0.6;
      if (d > 1 || v > 0 !== truoc) return null;
      return [d < 0.45 ? N.sang : d < 0.75 ? N.vua : N.toi, (d < 0.75 ? 190 : 130) * mo];
    });
  suong(false);
  const cy = [82, 68, 43, 42, 42, 42, 42, 42][k];
  const R = 31;
  const g = 1.92;
  const [ux, uy] = [cos(g), sin(g)];
  const xe = [0, 0, 0, 0, 4, 9, 13, 16][k];
  const mau = (x, y) => {
    const d = hypot(x - nx, y - cy);
    if (d > R) return null;
    if (d > R - 1.5) return N.vien;
    if (d > R - 4 && x < nx + 6) return N.trang;
    // biển trăng: ba vùng lõm cố định
    for (const [a, b, r] of [
      [-9, -8, 7.5],
      [9, 3, 6],
      [-4, 13, 5],
    ]) {
      const e = hypot(x - nx - a, y - cy - b) + nhieu(x * 0.3, y * 0.3, 2) * 2.4;
      if (e < r) return N.vua;
      if (e < r + 1.1) return N.toi;
    }
    return (x - nx) * 0.7 + (y - cy) > 17 ? N.vua : N.sang;
  };
  const lat = (n) => (n < -12 ? 0 : n < 0 ? 1 : n < 12 ? 2 : 3);
  if (k >= 1 && k <= 6)
    m.to((x, y) => {
      if (k <= 2 && y > ny + 4) return null;
      for (let i = 0; i < 4; i++) {
        const doc = (i % 2 ? 1 : -1) * xe * 0.8;
        const ngang = (i - 1.5) * xe * 0.42;
        const [X, Y] = [x - ux * doc + uy * ngang, y - uy * doc - ux * ngang];
        if (k > 3 && lat(-(X - nx) * uy + (Y - cy) * ux) !== i) continue;
        const c = mau(X, Y);
        if (c === null) continue;
        if (k === 6 && nhieu(x * 0.28, y * 0.28, 11) > 0.5) return null;
        return [c, 250 * mo];
      }
      return null;
    });
  // ba vết vuốt
  if (k === 3 || k === 4)
    for (const n of [-12, 0, 12]) {
      const c = [nx - uy * n, cy + ux * n];
      const L = k === 3 ? 38 - abs(n) * 0.5 : 34;
      net(
        m,
        cong(doi(...c, g, -L), doi(...c, g + PI / 2, 3), doi(...c, g, min(L, 34)), undefined, 40),
        (t) => 0.4 + (k === 3 ? 2.6 : 1.3) * sin(PI * t),
        [
          [0.5, N.trang, 255],
          [0, k === 3 ? N.vien : N.vua, 240],
        ],
      );
    }
  // hai vệt bạc phóng ra
  if (k >= 5)
    for (const s of [-1, 1])
      for (let j = 0; j < 3; j++) {
        const xa = [0, 0, 0, 0, 0, 33, 43, 46][k] - j * 5;
        net(
          m,
          cong(
            [nx + s * 7, cy + 6 + j * 5],
            [nx + s * xa * 0.7, cy - 6 + j * 7],
            [nx + s * xa, ny + 1 + j * 3],
            undefined,
            40,
          ),
          (t) => 0.2 + t * (2.3 - j * 0.5),
          [
            [0.5, N.trang, 250],
            [0, N.vua, 215],
          ],
          mo,
        );
      }
  if (k >= 6)
    for (let i = 0; i < 16; i++) {
      const [x, y] = doi(nx, cy, i * 2.4, 14 + bam(i, 3) * 22);
      manh(m, x, y + (k - 6) * 5, 2.6, i, [N.trang, N.vua, N.vien], 240 * mo);
    }
  suong(true);
  return m;
}

/** CT-34 Yêu huyết tái sinh (Thiên Lang Vương): hai dải máu xoắn ốc quanh thân dâng lên, rót vào vầng trăng trên đầu; trăng đầy thì loé bạc. */
function huyetDangNguyet(k) {
  const m = new Man(116, 120);
  const nx = 58;
  const mo = [0.85, 1, 1, 1, 1, 1, 0.9, 0.36][k];
  const cao = [0.32, 0.75, 1, 1, 1, 1, 1, 1][k];
  const tu = [0, 0, 0, 0, 0, 0, 0.52, 0.86][k]; // chân dải đã rút lên tới đâu
  const lap = ((k + 2) % 4) / 4;
  const diem = (t, s) => {
    const f = t * TAU * 1.15 - lap * PI + (s ? PI : 0);
    const r = 45 * (1 - t ** 5 * 0.85);
    return [nx + cos(f) * r, 105 - t * 82 + sin(f) * 8 * (1 - t), sin(f)];
  };
  // vũng dưới chân
  if (k <= 6)
    for (const [r, c] of [
      [48, H.toi],
      [40, H.vua],
    ])
      net(
        m,
        cung(nx, 106, r * (0.6 + cao * 0.4), r * 0.2, 0.2 + lap * 0.8, PI * 1.9 + lap * 0.8),
        (t) => 0.5 + 1.2 * sin(PI * t),
        [[0, c, 215]],
        mo * (k === 6 ? 0.5 : 1),
      );
  for (const truoc of [false, true])
    for (const s of [0, 1]) {
      let doan = [];
      const xa = () => {
        if (doan.length > 2)
          net(
            m,
            doan.map(([p]) => p),
            (t) => doan[min(doan.length - 1, floor(t * doan.length))][1],
            truoc
              ? bacMau
              : [
                  [0.4, H.toi, 235],
                  [0, H.vien, 220],
                ],
            mo,
          );
        doan = [];
      };
      for (let j = 0; j <= 110; j++) {
        const t = j / 110;
        const [x, y, z] = diem(t, s);
        if (t < tu || t > cao || z > 0 !== truoc) {
          xa();
          continue;
        }
        doan.push([[x, y], (truoc ? 3.6 : 2.4) * (0.55 + 0.45 * sin(t * 22 - lap * TAU)) + 0.9]);
      }
      xa();
    }
  // giọt máu bay lên quanh thân
  if (k >= 1 && k <= 6)
    for (let i = 0; i < 9; i++) {
      const q = le(bam(i, 5) + lap);
      const x = nx + (i % 2 ? 1 : -1) * (22 + bam(i, 6) * 28) * (1 - q * 0.6);
      giot(m, x, 98 - q * 66, 1.5 + bam(i, 7), -PI / 2, mo);
    }
  // vầng trăng trên đầu: máu dâng trong lòng trăng
  const [tx, ty, R] = [nx, 15, k === 6 ? 13.5 : 12];
  const day = [0, 0.12, 0.45, 0.52, 0.6, 0.67, 1, 1][k];
  if (k >= 1)
    m.to((x, y) => {
      const d = hypot(x - tx, y - ty);
      if (d > R) return null;
      if (d > R - 1.3) return [k >= 6 ? N.trang : N.vien, 250 * mo];
      const muc = ty + R - day * 2 * R + sin(x * 0.7 + k * 1.6) * (day < 1 ? 1 : 0);
      if (k >= 6) return [d < 5 ? H.trang : d < 9 ? N.sang : H.sang, 250 * mo];
      if (y > muc) return [y < muc + 1.4 ? H.sang : H.vua, 250 * mo];
      return [hypot(x - tx - 5, y - ty + 3) < R - 2.5 ? N.toi : N.sang, 235 * mo];
    });
  if (k >= 6)
    for (let i = 0; i < 12; i++) {
      const g = (i / 12) * TAU;
      const [a, b] = k === 6 ? [15, i % 2 ? 21 : 26] : [20, 25];
      const [p, q] = [doi(tx, ty, g, a), doi(tx, ty, g, b)];
      if (min(p[1], q[1]) > 2)
        net(m, [p, q], (t) => 1.3 * (1 - t) + 0.2, [[0, i % 2 ? H.sang : N.trang, 245]], mo);
    }
  return m;
}

// ---------- Huyết Hải Lão Ma ----------
const X = { sang: 0xfff4e4, vua: 0xe2c4a8, toi: 0x9c6a5c };
/** Đầu lâu nhìn nghiêng, mặt quay phải, tâm sọ (x, y), hàm há `ha` (rad): xương trắng, máu chảy từ đỉnh sọ xuống. */
function dauLau(m, x, y, z, ha, a) {
  const o = (p, q, n) => [x + p * z, y + q * z, ...(n ? [1] : [])];
  // hàm dưới quay quanh khớp (-4, 7)
  const h = (p, q, n) => {
    const [r, g] = [hypot(p + 4, q - 7), atan2(q - 7, p + 4) + ha];
    return o(-4 + cos(g) * r, 7 + sin(g) * r, n);
  };
  mang(
    m,
    [
      h(-8, 4, 1),
      h(-2, 4),
      h(1, 12),
      h(10, 13),
      h(20, 11, 1),
      h(22, 16),
      h(17, 20),
      h(4, 19),
      h(-5, 14),
    ],
    (u, v) => (v > y + 14 * z ? X.toi : X.vua),
    H.vien,
    a,
  );
  for (let i = 0; i < 4; i++) {
    const [p, q] = [h(8 + i * 3.4, 8.6), h(8 + i * 3.4, 12.6)];
    net(m, [p, q], () => 1.5, [[0, H.vien, a]]);
    net(m, [p, q], () => 0.8, [[0, X.sang, a]]);
  }
  mang(
    m,
    [
      o(-21, -5),
      o(-17, -17),
      o(-4, -23),
      o(9, -20),
      o(16, -12),
      o(17, -7, 1),
      o(19, -1),
      o(23, 5, 1),
      o(22, 9),
      o(9, 9, 1),
      o(5, 4),
      o(-3, 6, 1),
      o(-7, 10),
      o(-15, 7),
    ],
    (u, v) => {
      const [p, q] = [(u - x) / z, (v - y) / z];
      // máu chảy thành dòng từ đỉnh sọ
      const dong = -15 + 9 * nhieu(p * 0.42 + 9, 0.5, 3) + 7 * max(0, sin(p * 0.95 + 0.6)) ** 3;
      if (q < dong) return q < dong - 7 && p > -10 ? H.sang : H.vua;
      return p < -12 || q > 6 ? X.toi : q < -4 && p < 4 ? X.sang : X.vua;
    },
    H.vien,
    a,
  );
  for (let i = 0; i < 4; i++) {
    const [p, q] = [o(10.4 + i * 3.5, 8.4), o(10.6 + i * 3.5, 12.6)];
    net(m, [p, q], () => 1.6, [[0, H.vien, a]]);
    net(m, [p, q], () => 0.8, [[0, X.sang, a]]);
  }
  // hốc mắt to có lửa đỏ, hốc mũi, gò má
  mang(m, [o(2, -5), o(5, -10), o(11, -10), o(14, -6), o(12, 0), o(6, 1)], H.vien, null, a);
  m.to((u, v) => {
    const d = hypot(u - x - 9 * z, v - y + 4.5 * z);
    return d < 1.4 ? [H.trang, a] : d < 2.9 ? [H.sang, a] : null;
  });
  mang(m, [o(16.5, -1, 1), o(19.5, 4), o(16, 4)], H.vien, null, a);
  net(m, [o(-6, 1), o(0, 3.4), o(5, 3.6)], () => 0.6, [[0, X.toi, a]]);
}
/** CT-35 Huyết ảnh đoạt mệnh: đầu lâu vấy máu há hàm lao tới, sáu dải máu bị kéo dài sau gáy; hết đà thì sọ vỡ thành giọt. */
function huyetAnh(k) {
  const m = new Man(170, 88);
  const [nx, ny] = [122, 44];
  const chay = [0.28, 0.6, 0.88, 1, 1, 0.96, 0.85, 0.7][k];
  const mo = [0.85, 1, 1, 1, 1, 0.95, 0.6, 0.28][k];
  for (const [i, v] of [-36, -23, -9, 8, 22, 35].entries()) {
    const L = 116 * chay * (0.72 + bam(i, 2) * 0.28);
    const g = k >= 6 ? 14 : 0;
    const ds = Array.from({ length: 50 }, (_, j) => {
      const t = j / 49;
      const u = min(1, t * 3.2);
      return [
        nx + 6 - g - abs(v) * 0.28 - t * L,
        ny + v * (0.5 + 0.5 * sqrt(u)) + sin(t * 9 + i * 2 - k * 1.57) * 3.2 * t,
      ];
    });
    net(m, ds, (t) => (3.9 - abs(v) * 0.028) * (1 - t) ** 0.8 + 0.3, bacMau, mo);
  }
  // giọt máu rớt lại
  for (let i = 0; i < 12; i++) {
    const q = le(bam(i, 4) + k * 0.23);
    if (q > chay) continue;
    giot(m, nx - 22 - q * 88, ny + (bam(i, 5) - 0.5) * 64, 1.4 + bam(i, 6) * 1.3, 0, mo);
  }
  if (k <= 5) {
    const z = [0.8, 0.95, 1, 1, 1, 1][k];
    dauLau(m, nx + 12, ny - 4, z, [0.05, 0.3, 0.5, 0.36, 0.5, 0.02][k], 255 * mo);
    if (k === 5)
      for (const g of [-2, -0.9, 0.3, 1.5])
        net(m, gay([nx + 12, ny - 5], doi(nx + 12, ny - 5, g, 22), 5, 4, floor(g * 9)), () => 0.9, [
          [0, H.vien, 250],
        ]);
  } else
    for (let i = 0; i < 26; i++) {
      const g = (i / 26) * TAU;
      const r = (k === 6 ? 15 : 24) + bam(i, 9) * 14;
      giot(m, ...doi(nx + 2, ny, g, min(r, 37)), 2.6 - (k - 6) * 0.8 + bam(i, 8), g, mo);
    }
  return xenLan(m, [nx, ny], 85);
}

/** CT-36 Thần thức trấn áp: quanh trùm mở ra một con mắt khổng lồ (khoảng trống giữa vành là con ngươi), mi toả gai uy áp ra tận mép. */
function thanThuc(k) {
  const m = new Man(234, 234);
  const n = 117;
  const mo = [1, 1, 1, 0.95, 0.6, 0.26][k];
  const mi = [9, 36, 66, 68, 58, 46][k]; // nửa độ mở của mắt
  const X = [92, 102, 109, 110, 110, 110][k];
  const cao = (x) => mi * max(0, 1 - (x / X) ** 2) ** 0.8;
  // tròng mắt: thớ toả, chỉ thấy phần lọt giữa hai mi
  m.to((x, y) => {
    const [dx, dy] = [x - n, y - n];
    const d = hypot(dx, dy);
    if (abs(dx) > X || abs(dy) > cao(dx) - 1 || d > 57) return null;
    const g = atan2(dy, dx);
    if (d > 55) return [A.vien, 245 * mo];
    if (d < 34) return [A.vien, 245 * mo];
    const tho = nhieu(((g + PI) / TAU) * 46, d * 0.06 + k * 0.4, 5);
    if (d < 37 + tho * 4) return [H.trang, 245 * mo];
    return [tho > 0.66 ? H.sang : tho > 0.42 ? H.vua : d > 50 ? H.than : H.toi, 235 * mo];
  });
  for (const s of [-1, 1]) {
    const ds = Array.from({ length: 81 }, (_, i) => {
      const x = -X + (i / 80) * X * 2;
      return [n + x, n + s * cao(x)];
    });
    net(
      m,
      ds,
      (t) => 0.8 + 4.6 * sin(PI * t) ** 0.6,
      [
        [0.55, A.sang, 255],
        [0.28, A.vua, 250],
        [0, A.vien, 235],
      ],
      mo,
    );
    // gân máu trong lòng trắng
    if (k >= 1)
      for (const b of [-1, 1]) {
        const goc = [n + b * (X - 6), n + s * 1.5];
        net(
          m,
          gay(goc, [n + b * 62, n + s * min(16, mi * 0.3)], 6, 5, 7 + b + s),
          (t) => 1.3 * (1 - t) + 0.4,
          [[0, H.vua, 225]],
          mo,
        );
      }
    // gai uy áp mọc từ mi ra tới mép vùng
    for (let i = 0; i < 13; i++) {
      const x = -84 + i * 14;
      const g = atan2(s * (cao(x) + 26), x);
      const p = [n + x, n + s * (cao(x) + 7)];
      const r0 = hypot(p[0] - n, p[1] - n);
      const xa = [0.25, 0.6, 0.9, 1, 1, 1][k] * (i % 2 ? 0.72 : 1);
      const L = (113 - r0) * xa;
      if (L < 4) continue;
      const ngoai = k >= 4 ? 0.35 : 0;
      net(
        m,
        [doi(...p, g, L * ngoai), doi(...p, g, L)],
        (t) => 0.3 + (i % 2 ? 1.8 : 2.8) * (1 - t),
        [
          [0.6, A.sang, 250],
          [0, i % 2 ? H.vua : A.vua, 225],
        ],
        mo,
      );
    }
  }
  // khoảng trống con ngươi và mép vùng
  for (let y = 0; y < 234; y++)
    for (let x = 0; x < 234; x++) {
      const d = hypot(x + 0.5 - n, y + 0.5 - n);
      if (d < 30.5 || d > 115) m.data[(y * 234 + x) * 4 + 3] = 0;
    }
  return m;
}

/** Bàn tay xương máu thò lên từ (x, y), cỡ `z`, nghiêng `ng`; `nam` 0 xoè .. 1 co quắp; `len` 0..1 đã trồi bao nhiêu. */
function tayMau(m, x, y, z, ng, nam, len, a) {
  const g = -PI / 2 + ng;
  const co = doi(x, y, g, 13 * z * len);
  const ngon = [-0.95, -0.38, 0.02, 0.4, 0.8].map((q, i) => {
    const goc = doi(...co, g + q * 1.3, 2.6 * z);
    const gap = doi(...goc, g + q * (1 - nam * 0.3), [4, 6, 6.6, 6, 5][i] * z * len);
    const mui = doi(
      ...gap,
      g + q * 0.4 - (q > 0 ? 1 : -1) * nam * 1.9,
      [4, 5.2, 5.6, 5, 4.4][i] * z * len,
    );
    return [goc, gap, mui];
  });
  for (const [r, c] of [
    [1.15, H.vien],
    [0, null],
  ]) {
    const v = (ds, w) =>
      net(
        m,
        ds,
        (t) => w * (1 - t * 0.45) * z + r,
        c === null
          ? [
              [0.55, H.sang, a],
              [0, H.vua, a],
            ]
          : [[0, c, a]],
      );
    v([[x, y], co], 2.5);
    v([doi(...co, g, -1.5), doi(...co, g, 2.4 * z)], 3.6);
    for (const f of ngon) v(f, 1.15);
  }
}
/** CT-37 Vũng huyết tế: vũng máu đen xoáy hai cánh, bảy bàn tay máu lần lượt trồi lên cào cấu, rồi chìm xuống. */
function vungHuyetTe(k) {
  const m = new Man(144, 144);
  const n = 72;
  const R = 67 * [0.42, 0.8, 1, 1, 1, 1, 0.92, 0.74][k];
  const mo = [0.9, 1, 1, 1, 1, 1, 0.68, 0.3][k];
  const lap = ((k + 2) % 4) / 4;
  m.to((x, y) => {
    const [dx, dy] = [x - n, y - n];
    const d = hypot(dx, dy);
    const g = atan2(dy, dx);
    // mép vũng toé thành lưỡi nhọn không đều
    const luoi = abs(sin(g * 5.5 + 0.8)) ** 3 * 0.13 + abs(sin(g * 3.5 + 2)) ** 5 * 0.07;
    const e = R * (0.8 + luoi) - d;
    if (e < 0) return null;
    if (e < 1.5) return [A.vien, 240 * mo];
    if (e < 3.6) return [H.vua, 220 * mo];
    const xoay = le((g * 2) / TAU + d * 0.021 - lap);
    if (d > 7 && xoay < 0.13) return [H.vua, 152 * mo];
    if (d > 7 && xoay < 0.2) return [H.sang, 140 * mo];
    if (d < 7) return [A.vien, 156 * mo];
    return [xoay > 0.6 ? A.vien : H.than, 116 * mo];
  });
  if (k >= 1 && k <= 6) {
    const T = [
      [-19, -40],
      [23, -37],
      [-49, -12],
      [47, -6],
      [-34, 26],
      [36, 32],
      [2, 50],
    ];
    for (const [i, [x, y]] of T.entries()) {
      const nhip = 0.5 + 0.5 * sin(lap * TAU + i * 2.3);
      const len = k === 1 ? 0.5 : k === 6 ? 0.45 : 0.86 + 0.14 * nhip;
      const [X, Y] = [n + x * (R / 67), n + y * (R / 67) + 6];
      // gợn quanh cổ tay
      net(m, cung(X, Y, 6.5, 2.6, 0, TAU, 30), () => 0.8, [[0, H.sang, 215]], mo);
      tayMau(m, X, Y, 1, x * 0.006 + (nhip - 0.5) * 0.3, nhip, len, 250 * mo);
    }
  }
  return xenTron(m, [n, n], 70);
}

/** Ngọn lửa máu lõi tím: gốc (x, y), cao `h`, ngọn lệch `cg`. */
function luaMau(m, x, y, h, cg, a) {
  for (const [q, c] of [
    [1, H.than],
    [0.84, H.vua],
    [0.56, H.sang],
    [0.3, A.sang],
  ]) {
    const w = h * 0.3 * q;
    mang(
      m,
      [
        [x, y + 0.6],
        [x - w, y - h * 0.24 * q],
        [x - w * 0.45 + cg * 0.4, y - h * 0.62 * q],
        [x + cg, y - h * q, 1],
        [x + w * 0.6 + cg * 0.3, y - h * 0.55 * q],
        [x + w, y - h * 0.22 * q],
      ],
      c,
      null,
      a,
    );
  }
}
/** CT-38 Huyết tế: năm ngọn nến máu dựng quanh thân, rãnh máu dưới đất chảy dồn từ nến vào giữa; xong lễ lửa phụt cao rồi tắt, còn khói. */
function huyetTe(k) {
  const m = new Man(120, 116);
  const [nx, ny] = [60, 74];
  const mo = [0.9, 1, 1, 1, 1, 1, 1, 0.42][k];
  const lap = ((k + 2) % 4) / 4;
  const nen = Array.from({ length: 5 }, (_, i) => {
    const g = PI / 2 + (i * TAU) / 5;
    return [nx + cos(g) * 47, ny + sin(g) * 28, i];
  }).sort((a, b) => a[1] - b[1]);
  // rãnh máu: vòng nối các nến và năm rãnh chạy vào
  const ra = [0.3, 1, 1, 1, 1, 1, 1, 1][k];
  net(m, cung(nx, ny, 47, 28, PI / 2, PI / 2 + TAU * ra, 90), () => 1.7, [[0, H.than, 235]], mo);
  if (k >= 1) net(m, cung(nx, ny, 47, 28, 0, TAU, 90), () => 0.6, [[0, H.vua, 240]], mo);
  if (k >= 1)
    for (const [x, y, i] of nen) {
      const ds = cong(
        [x, y],
        [(x + nx) / 2 + (y - ny) * 0.3, (y + ny) / 2 - (x - nx) * 0.14],
        [nx + (x - nx) * 0.2, ny + (y - ny) * 0.2],
        undefined,
        40,
      );
      net(m, ds, (t) => 2 - t * 0.9, [[0, H.than, 230]], mo);
      for (let j = 0; j < 3; j++) {
        const q = le((j + lap) / 3 + i * 0.07);
        const [a, b] = [ds[floor(q * 34)], ds[floor(q * 34) + 5]];
        net(m, [a, b], (t) => 0.5 + t * 1.1, [[0, k === 6 ? H.trang : H.sang, 250]], mo);
      }
    }
  for (const [x, y, i] of nen) {
    const cao = [6, 14, 14, 14, 14, 13, 11, 8][k] + (i % 2) * 2;
    // thân nến: sáp chảy, chân loe
    m.to((u, v) => {
      const [dx, t] = [u - x, (y + 3 - v) / (cao + 3)];
      if (t < 0 || t > 1) return null;
      const w =
        4.1 +
        (t < 0.22 ? 2.4 * (1 - t / 0.22) : 0) +
        (nhieu(u * 0.9, i * 7, 3) > 0.55 && t < 0.72 ? 0.8 : 0);
      if (abs(dx) > w) return null;
      if (abs(dx) > w - 1.1 || t < 0.07) return [H.vien, 255 * mo];
      if (t > 0.88) return [H.trang, 255 * mo];
      return [dx < -1.4 ? H.sang : dx < 1.6 ? H.vua : H.toi, 255 * mo];
    });
    const dinh = y - cao;
    if (k >= 1 && k <= 6) {
      const h = k === 1 ? 9 : k === 6 ? 31 : 15 + 3 * sin(lap * TAU + i * 1.9);
      luaMau(m, x, dinh, h, sin(lap * TAU + i * 2.6) * 2.6 + (k === 6 ? (nx - x) * 0.12 : 0), 250);
    }
    if (k === 7)
      net(
        m,
        Array.from({ length: 24 }, (_, j) => [
          x + sin(j * 0.42 + i) * (1 + j * 0.13),
          dinh - j * 1.05,
        ]),
        (t) => 1.6 * (1 - t) + 0.4,
        [[0, 0x6a5058, 220]],
        mo,
      );
  }
  return m;
}

export const CT_HUYET = {
  "CT-31": the(
    "thien_lang_vuong",
    "vung_huyet",
    144,
    144,
    8,
    [72, 72],
    vungNguyet,
    "Thiên Lang Vương: Vũng huyết nguyệt (pool)",
    "giọt máu rơi loang thành vũng, đáy vũng soi vầng trăng khuyết đỏ bị sóng cắt lát, gợn tròn lan mãi",
    { pha: { lap: [2, 5] }, u: VUNG_NGUYET_139 },
  ),
  "CT-32": the(
    "thien_lang_vuong",
    "mua_vuot",
    114,
    114,
    8,
    [57, 57],
    muaVuot,
    "Thiên Lang Vương: Mưa vuốt trăng (rain)",
    "ba vuốt trăng rơi chéo rạch ba khe sáng, khe toác tối, mảnh trăng văng (hình của MỘT vòng mưa)",
  ),
  "CT-33": the(
    "thien_lang_vuong",
    "goi_ngan_nguyet",
    104,
    96,
    8,
    [52, 74],
    trieuNganNguyet,
    "Thiên Lang Vương: Triệu Ngân Nguyệt Lang (summon)",
    "trăng bạc mọc khỏi sương, ba vết vuốt xé trăng thành bốn lát, hai vệt bạc phóng ra",
  ),
  "CT-34": the(
    "thien_lang_vuong",
    "yeu_huyet_tai_sinh",
    116,
    120,
    8,
    [58, 66],
    huyetDangNguyet,
    "Thiên Lang Vương: Yêu huyết tái sinh (heal)",
    "hai dải máu xoắn quanh thân dâng lên, rót đầy vầng trăng trên đầu, trăng đầy thì loé",
    { pha: { lap: [2, 5] } },
  ),
  "CT-35": the(
    "huyet_hai_lao_ma",
    "doat_menh",
    170,
    88,
    8,
    [122, 44],
    huyetAnh,
    "Huyết Hải Lão Ma: Huyết ảnh đoạt mệnh (charge)",
    "đầu lâu vấy máu há hàm lao tới, sáu dải máu kéo dài sau gáy, hết đà sọ vỡ thành giọt",
    { bam: true },
  ),
  "CT-36": the(
    "huyet_hai_lao_ma",
    "than_thuc",
    234,
    234,
    6,
    [117, 117],
    thanThuc,
    "Huyết Hải Lão Ma: Thần thức trấn áp (ring)",
    "con mắt khổng lồ mở ra quanh trùm (khoảng trống giữa là con ngươi), gai uy áp toả tới mép vùng",
    { ti_le: 2 },
  ),
  "CT-37": the(
    "huyet_hai_lao_ma",
    "huyet_te",
    144,
    144,
    8,
    [72, 72],
    vungHuyetTe,
    "Huyết Hải Lão Ma: Vũng huyết tế (pool)",
    "vũng máu đen xoáy hai cánh, bảy bàn tay máu trồi lên cào cấu rồi chìm xuống",
    { pha: { lap: [2, 5] } },
  ),
  "CT-38": the(
    "huyet_hai_lao_ma",
    "huyet_te_hoi",
    120,
    116,
    8,
    [60, 74],
    huyetTe,
    "Huyết Hải Lão Ma: Huyết tế (heal)",
    "năm ngọn nến máu quanh thân, rãnh máu chảy dồn vào giữa, xong lễ lửa phụt cao rồi tắt",
    { pha: { lap: [2, 5] } },
  ),
};
