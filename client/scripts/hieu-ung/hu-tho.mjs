// HIỆU ỨNG RIÊNG TỪNG CHIÊU, HỆ THỔ (QUYET_DINH_M3 mục 96.2, #2380). Quy ước như `hu-kim.mjs`: mỗi chiêu một hàm vẽ, một bố cục, một nhịp,
// một bảng màu, lấy ý từ tên và mô tả chiêu trong `shared/`; cỡ khung theo TẦM THẬT. Chiêu quạt: `neo` = chỗ người dùng, hướng PHẢI;
// chiêu giáng xuống đất (ground): `neo` = tâm vùng trúng.
import { bam, cong, cung, kep, Man, nhieu, Truong } from "./but.mjs";

const { PI, cos, sin, hypot, max, min, floor, abs, round } = Math;
const VANG = 0.618034;
const doi = (x, y, g, r) => [x + cos(g) * r, y + sin(g) * r];
/** Một nét thuôn đổ thẳng ra màn. */
const net = (m, ds, rong, bac, mo = 1, gia = undefined) => {
  if (ds.length > 1 && mo > 0) m.do(new Truong(m.w, m.h).net(ds, rong, gia), bac, mo);
};
const khuc = (ds, a, b) =>
  ds.slice(floor(kep(a) * (ds.length - 1)), floor(kep(b) * (ds.length - 1)) + 1);
// bảng đá: từ tối tới sáng
const DAT = [0x3c2c20, 0x64492f, 0x8c6c48, 0xb4946a, 0xdcc49c];
const HOA_CUONG = [0x2c3038, 0x484e5a, 0x6a727e, 0x949ca4, 0xc8ccd0];
const VIEN = 0x1c1614;

/** Hòn đá đẽo mặt: `r` cỡ, `hat` dáng, `P` năm màu tối -> sáng, `xoay` góc lăn, `det` dẹt dọc. Sáng từ trên trái. */
function da(m, x, y, r, hat, P, { a = 255, xoay = 0, det = 1 } = {}) {
  const n = 7;
  const V = Array.from({ length: n }, (_, i) => {
    const g = xoay + ((i + (bam(hat, i) - 0.5) * 0.6) / n) * PI * 2;
    const rr = r * (0.78 + 0.3 * bam(hat, i, 2));
    return [cos(g) * rr, sin(g) * rr * det];
  });
  const C = [-0.16 * r, -0.24 * r * det];
  const mau = V.map((p, i) => {
    const q = V[(i + 1) % n];
    const [dx, dy] = [p[0] + q[0], (p[1] + q[1]) / det];
    const l = (-dx * 0.5 - dy * 0.86) / (hypot(dx, dy) || 1);
    return P[kep(round(1.9 + l * 2 + (bam(hat, i, 7) - 0.5) * 0.9), 0, 4)];
  });
  const vien = 1.15 / r;
  for (let j = floor(y - r * 1.1); j <= y + r * 1.1; j++)
    for (let i = floor(x - r * 1.1); i <= x + r * 1.1; i++) {
      const px = i + 0.5 - x;
      const py = j + 0.5 - y;
      for (let k = 0; k < n; k++) {
        const [A, B] = [V[k], V[(k + 1) % n]];
        const D = (A[0] - C[0]) * (B[1] - C[1]) - (B[0] - C[0]) * (A[1] - C[1]);
        const u = ((px - C[0]) * (B[1] - C[1]) - (B[0] - C[0]) * (py - C[1])) / D;
        const v = ((A[0] - C[0]) * (py - C[1]) - (px - C[0]) * (A[1] - C[1])) / D;
        if (u < 0 || v < 0 || u + v > 1) continue;
        m.phu(i, j, r > 2.4 && 1 - u - v < vien ? VIEN : mau[k], a);
        break;
      }
    }
}
/** Vết nứt gãy khúc từ (x, y) theo hướng `g`, dài `L`. */
function nut(x, y, g, L, hat, buoc = 7) {
  const ds = [[x, y]];
  for (let i = 1; i <= L / buoc; i++)
    ds.push(
      doi(
        ...ds.at(-1),
        g + (i % 2 ? 1 : -1) * (0.25 + bam(hat, i) * 0.5),
        buoc * (0.8 + bam(hat, i, 3) * 0.4),
      ),
    );
  return ds;
}
/** Vết nứt đất: khe đen, mép sáng phía trên. */
function kheDat(m, ds, r, mo = 1, long = 0x140e0c) {
  net(
    m,
    ds.map(([x, y]) => [x - 0.8, y - 1.2]),
    (t) => r * (1 - t * 0.85) + 0.7,
    [[0, DAT[3], 230]],
    mo,
  );
  net(m, ds, (t) => r * (1 - t * 0.85) + 0.4, [[0, long, 250]], mo);
}
/** Bụi: danh sách cụm `[x, y, r]`, mép rách theo nhiễu. */
function bui(m, cum, M, mo, hat = 0) {
  const T = new Truong(m.w, m.h);
  cum.forEach(([x, y, r], i) => {
    if (r <= 0.6) return;
    T.cham(x, y, r, 1);
    for (let j = 0; j < 5; j++)
      T.cham(...doi(x, y, j * 1.257 + i, r * 0.7), r * (0.4 + bam(i, j, hat) * 0.3), 0.75);
  });
  T.nhan((x, y) => 0.55 + nhieu(x / 5, y / 5, hat) * 0.75);
  m.do(
    T,
    [
      [0.72, M[0], 215],
      [0.42, M[1], 190],
      [0.18, M[2], 130],
    ],
    mo,
  );
}
const BUI = [0xf0dcb4, 0xc8a878, 0x94744c];
/** Điểm nằm trong đa giác. */
function trong(P, x, y) {
  let c = false;
  for (let i = 0, j = P.length - 1; i < P.length; j = i++)
    if (
      P[i][1] > y !== P[j][1] > y &&
      x < ((P[j][0] - P[i][0]) * (y - P[i][1])) / (P[j][1] - P[i][1]) + P[i][0]
    )
      c = !c;
  return c;
}

/** HU-28 Bôn Thạch Quyền: tảng ĐÁ LĂN như lở sườn núi, nảy hai nhịp, kéo theo đá con và vệt bụi; chạm đích thì nứt đôi rồi vỡ. */
function bonThachQuyen(k) {
  const m = new Man(104, 136);
  const oy = 68;
  const X = [27, 37, 50, 64, 70, 72, 72, 72][k];
  const nay = [0, 9, 1, 8, 0, 0, 0, 0][k];
  const mo = [1, 1, 1, 1, 1, 1, 0.8, 0.4][k];
  // vệt lăn hằn trên đất + bụi cuộn phía sau
  if (k < 7)
    for (const d of [-9, 0, 9])
      net(
        m,
        [
          [8, oy + 16 + d * 0.4],
          [X - 6, oy + 16 + d],
        ],
        (t) => 0.4 + t * 1.5,
        [[0, 0x54402c, 190]],
        mo * 0.8,
      );
  const cum = [];
  for (let i = 0; i < 13; i++) {
    const t = (i * VANG) % 1;
    const tuoi = kep((X - 8 - t * X) / 60);
    cum.push([
      8 + t * (X - 12),
      oy + 14 + (bam(i, 2) - 0.5) * 26 - tuoi * 10,
      (3 + 6 * tuoi) * (k < 6 ? 1 : 0.6),
    ]);
  }
  bui(m, cum, BUI, mo * 0.75, 3);
  // đá con hai bên quạt, mỗi hòn một nhịp nảy
  for (let i = 0; i < 8; i++) {
    const g = [-0.72, 0.68, -0.45, 0.42, -0.6, 0.55, -0.25, 0.8][i];
    const r = min(38 + bam(i, 5) * 38, (k + 0.4 - (i % 3) * 0.35) * 21);
    if (r < 12) continue;
    const [x, y] = doi(4, oy + 4, g, r);
    const h = k < 5 ? abs(sin(k * 1.4 + i * 2)) * 9 : 0;
    m.do(new Truong(m.w, m.h).cham(x, y + 5, 4.5, 1), [[0.2, 0x201810, 90]], mo);
    da(m, x, y - h, 4 + bam(i, 6) * 4, i + 20, i % 3 ? DAT : HOA_CUONG, {
      xoay: k * 1.1 + i,
      a: 255 * mo,
    });
  }
  if (k < 5) {
    // bóng đổ + tảng lớn xoay
    m.to((x, y) => {
      const d = ((x - X) / (21 - nay * 0.4)) ** 2 + ((y - oy - 21) / 5) ** 2;
      return d < 1 ? [0x181210, 120] : null;
    });
    da(m, X, oy - nay, 23, 4, DAT, { xoay: k * 0.95 });
    for (const [a, b, L] of [
      [0.4, 6, 11],
      [2.5, 9, 9],
      [4.3, 5, 13],
    ])
      net(m, nut(...doi(X, oy - nay, a + k * 0.95, b), a + k * 0.95 + 0.8, L, b, 4), () => 0.8, [
        [0, DAT[0], 255],
      ]);
    // rêu bám
    for (let i = 0; i < 16; i++)
      m.phu(
        ...doi(X, oy - nay, k * 0.95 + 5.2 + bam(i, 8) * 1.1, 11 + bam(i, 9) * 8),
        i % 2 ? 0x7c9040 : 0x5c7030,
        255,
      );
  }
  // va chạm: tia gãy trắng kiểu xương nứt
  if (k === 4 || k === 5) {
    for (let i = 0; i < 7; i++) {
      const g = -1.05 + i * 0.35 + (bam(i, 13) - 0.5) * 0.2;
      const a = doi(X, oy, g, 22);
      const L = 10 + bam(i, 14) * 9;
      const b = doi(...doi(...a, g, L * 0.45), g + PI / 2, i % 2 ? 3 : -3);
      net(
        m,
        [a, b, doi(...a, g, L * 0.5), doi(...a, g, L)].map(([x, y]) => [min(x, 101), y]),
        (t) => (2.3 * (1 - t) + 0.3) * (k === 4 ? 1 : 0.55),
        [
          [0.5, 0xffffff, 255],
          [0, 0xffe0a0, 245],
        ],
      );
    }
    if (k === 4) kheDat(m, nut(X - 3, oy - 19, 1.45, 40, 71, 6), 2.2);
  }
  // vỡ: mảnh lớn tách ra, rơi xuống
  if (k >= 5)
    for (let i = 0; i < 9; i++) {
      const g = i * 2.4 + 0.5;
      const r = [9, 19, 25][k - 5] * (0.6 + bam(i, 11) * 0.6);
      const [x, y] = doi(X - 2, oy, g, r);
      da(m, x, y + (k - 5) * 5, [12, 8.5, 6][k - 5] * (0.65 + bam(i, 12) * 0.45), i + 40, DAT, {
        xoay: g + k,
        a: 255 * mo,
      });
    }
  return m;
}

/** HU-29 Trọng Nhạc Trảm: TRỌNG KIẾM sắt đen không lưỡi bổ xuống, trên sống kiếm đội bóng NÚI; đất hai bên bị ép dựng thành phiến, sóng tê lan ra. */
function trongNhacTram(k) {
  const m = new Man(116, 188);
  const [ox, oy] = [6, 94];
  const g = [-1.02, -0.9, -0.5, 0, 0, 0, 0, 0][k];
  const mo = [1, 1, 1, 1, 1, 0.75, 0.3, 0][k];
  const rung = k === 4 ? 1.5 : 0;
  // đất nứt dọc đường kiếm, phiến đá bị bẩy lên hai bên
  if (k >= 3) {
    const f = [1, 1, 1, 0.85, 0.5][k - 3];
    kheDat(m, nut(ox + 14, oy + 3, 0, 82, 5, 9), 5.5, f);
    const cao = [0.55, 1, 1, 0.85, 0.6][k - 3];
    for (let i = 0; i < 8; i++) {
      const h = i % 2 ? 1 : -1;
      const t = floor(i / 2) / 3;
      const x = ox + 24 + t * 62;
      const y = oy + 2 + h * (12 + t * 38 * (0.75 + bam(i, 3) * 0.3));
      const L = (15 + t * 9 + bam(i, 4) * 7) * cao;
      // phiến đất nhọn bị bẩy ngược: hai mặt (sáng / khuất) gặp nhau ở sống, ngả ra ngoài
      const dinh = [x + 7 + bam(i, 5) * 5, y - L * 1.25];
      const [A, S, C] = [
        [x - 9, y + 3],
        [x + 1 + bam(i, 6) * 3, y + 6],
        [x + 10, y + 2],
      ];
      m.to((a, b) => {
        const trai = trong([A, S, dinh], a, b);
        const phai = !trai && trong([S, C, dinh], a, b);
        if (!trai && !phai)
          return trong([A, S, dinh], a - 1, b) ||
            trong([S, C, dinh], a - 1, b) ||
            trong([A, C, dinh], a + 1, b)
            ? [VIEN, 250 * f]
            : null;
        const q = nhieu(a / 3, b / 5, i);
        return [trai ? (q > 0.6 ? DAT[4] : DAT[3]) : q > 0.62 ? DAT[2] : DAT[1], 255 * f];
      });
    }
  }
  // sóng tê: cung gợn răng cưa chạy ra trước
  if (k >= 3 && k < 7)
    for (let i = 0; i < 3; i++) {
      const r = 34 + (k - 3) * 18 + i * 15;
      if (r > 97) continue;
      const ds = Array.from({ length: 60 }, (_, j) => {
        const a = -0.86 + (j / 59) * 1.72;
        return doi(ox, oy, a, r);
      });
      for (const [a, b] of [
        [0, 0.28],
        [0.36, 0.64],
        [0.72, 1],
      ])
        net(
          m,
          khuc(ds, a, b),
          (t) => 1.7 * sin(PI * t) + 0.3,
          [[0, 0xfff0c8, 225]],
          1 - (k - 3) * 0.22,
        );
    }
  if (mo) {
    // bóng núi đội trên kiếm: ba lớp đỉnh, dính vào sống kiếm và đổ theo nó
    if (k < 5) {
      const am = [0.5, 0.8, 1, 0.75, 0.35][k];
      const dinh = (u, l) =>
        38 * (1 - l * 0.24) * max(0, 1 - abs(((u + l * 9) % 30) - 15) / 16) ** 0.8 +
        nhieu(u / 4, l, 9) * 6 +
        5;
      m.to((x, y) => {
        const [dx, dy] = [x - ox, y - oy];
        const u = dx * cos(g) + dy * sin(g);
        const v = dx * sin(g) - dy * cos(g); // dương = phía trên sống kiếm (ngược chiều chém)
        if (u < 22 || u > 94 || v < 6) return null;
        const bien = min(1, (u - 22) / 12, (94 - u) / 12);
        for (const [l, c] of [
          [0, 0x54606c],
          [1, 0x7c8c98],
          [2, 0xa8b8c0],
        ]) {
          const c0 = 6 + dinh(u, l) * bien;
          if (v < c0) return [v > 25 + nhieu(u / 3, l, 10) * 7 ? 0xf0f4f4 : c, 225 * am];
        }
        return null;
      });
    }
    // trọng kiếm: bản rộng, đầu bằng, không mài
    m.to((x, y) => {
      const [dx, dy] = [x - ox, y - oy - (k % 2 ? rung : -rung)];
      const u = dx * cos(g) + dy * sin(g);
      const v = -dx * sin(g) + dy * cos(g);
      const e = abs(v);
      if (u < 0 || u > 96) return null;
      if (u < 15) return e < 2.4 ? [floor(u / 2.5) % 2 ? 0x6c4028 : 0x40241c, 255 * mo] : null;
      if (u < 20) return e < 11 ? [v < -3 ? 0xc89850 : 0x7c5428, 255 * mo] : null;
      const r = 8.5 - (u > 91 ? (u - 91) * 0.7 : 0);
      if (e > r) return null;
      if (e > r - 1.2 || u > 94.6) return [0x0c0e14, 255 * mo];
      const c = v < -5 ? 0x9098a8 : v < -2.5 ? 0x5c6474 : v < 3 ? 0x3c4250 : 0x262a36;
      return [nhieu(u / 3, v / 2, 6) > 0.8 ? 0x7c4c34 : c, 255 * mo]; // lấm tấm gỉ
    });
  }
  // vệt đè gió khi bổ
  if (k === 2 || k === 3)
    for (let i = 0; i < 5; i++)
      net(
        m,
        cung(ox, oy, 52 + i * 10, 52 + i * 10, g - 0.75, g - 0.18, 30),
        (t) => 0.4 + t * 1.6,
        [[0, 0xe8e4d8, 170]],
        1 - i * 0.1,
      );
  if (k >= 3) {
    const n = Array.from({ length: 12 }, (_, i) => {
      const t = (i * VANG) % 1;
      const h = i % 2 ? 1 : -1;
      return [
        ox + 20 + t * 74,
        oy + h * (9 + (k - 3) * 7 * (0.4 + t)) - (k - 3) * 2,
        7 - abs(k - 5) * 1.6,
      ];
    });
    bui(m, n, BUI, [0.9, 0.9, 0.75, 0.55, 0.35][k - 3], 8);
  }
  return m;
}

/** HU-30 Cửu Cung Khốn Sát: chín BIA ĐÁ cắm theo cửu cung (chấm sáng 1..9 như Lạc Thư), vách đất dựng nối nhau nhốt lại, rồi lún xuống. */
function cuuCungKhonSat(k) {
  const m = new Man(224, 224);
  const c = 112;
  const B = 60; // bước lưới
  const LAC_THU = [4, 9, 2, 3, 5, 7, 8, 1, 6];
  const bia = LAC_THU.map((so, i) => ({
    so,
    x: c + ((i % 3) - 1) * B,
    y: c + 8 + (floor(i / 3) - 1) * B,
  }));
  const chim = [0, 0, 0, 0, 0, 0, 0, 0.45, 0.85][k];
  const mo = [1, 1, 1, 1, 1, 1, 1, 0.85, 0.4][k];
  // trận đồ trên đất: khung cửu cung + đường nối theo thứ tự 1..9
  const theoSo = [...bia].sort((a, b) => a.so - b.so);
  const kin = [0.35, 0.8, 1, 1, 1, 1, 1, 1, 1][k];
  const nho = [];
  for (let i = 0; i < 8; i++)
    for (let j = 0; j < 20; j++)
      nho.push([
        theoSo[i].x + ((theoSo[i + 1].x - theoSo[i].x) * j) / 20,
        theoSo[i].y + ((theoSo[i + 1].y - theoSo[i].y) * j) / 20,
      ]);
  net(
    m,
    khuc(nho, 0, kin),
    () => 1.2,
    [
      [0.5, 0xffe08c, 235],
      [0, 0xc07830, 180],
    ],
    k < 6 ? 0.85 : 0.4 * mo,
  );
  for (const r of [98, 102])
    net(
      m,
      cung(c, c + 6, r, r, -PI / 2, -PI / 2 + PI * 2 * kin, 200),
      () => 0.8,
      [[0, 0xc89048, 200]],
      mo * 0.8,
    );
  // vách đất nối các bia: mỗi vách một khung mọc, vẽ xen kẽ theo hàng để đúng trước sau
  const vach = [];
  for (let i = 0; i < 9; i++) {
    if (i % 3 < 2) vach.push([bia[i], bia[i + 1], i]);
    if (i < 6) vach.push([bia[i], bia[i + 3], i + 10]);
  }
  const ve = [];
  for (const [p, q, i] of vach) {
    const moc = kep((k - 2.2 - bam(i, 2) * 1.4) / 1.4) * (1 - chim);
    if (moc > 0.02)
      ve.push([max(p.y, q.y) - 0.5 - (p.x === q.x ? B / 2 : 0), () => tuong(p, q, i, moc)]);
  }
  for (const b of bia) {
    const moc = kep((k + 1.1 - b.so * 0.32) / 0.8) * (1 - chim);
    if (moc > 0.02) ve.push([b.y, () => tru(b, moc)]);
  }
  function tuong(p, q, i, moc) {
    const n = 60;
    for (let j = 0; j <= n; j++) {
      const t = j / n;
      const x = p.x + (q.x - p.x) * t;
      const y = p.y + (q.y - p.y) * t;
      const cao = (12 + nhieu(t * 9, i, 4) * 7) * moc;
      const day = p.x === q.x ? 5 : 1; // vách dọc nhìn thấy mặt trên dày hơn
      for (let u = -day; u <= day; u++)
        for (let v = 0; v <= cao; v++) {
          const s = nhieu((x + u) / 5, (y - v) / 3, i + 3);
          m.phu(
            x + u,
            y - v,
            v > cao - 2
              ? s > 0.62
                ? DAT[3]
                : DAT[4]
              : v > cao - 4
                ? DAT[3]
                : s > 0.62
                  ? DAT[2]
                  : s < 0.25
                    ? DAT[0]
                    : DAT[1],
            255 * mo,
          );
        }
    }
  }
  function tru(b, moc) {
    const cao = 38 * moc;
    const r = 9;
    m.to((x, y) => {
      const d = ((x - b.x - 3) / 15) ** 2 + ((y - b.y - 1) / 5) ** 2;
      return d < 1 ? [0x181210, 120 * mo] : null;
    });
    for (let u = -r; u <= r; u++)
      for (let v = 0; v <= cao; v++) {
        const mep = r - max(0, v - (cao - 6)) * 0.55; // đầu bia vát
        if (abs(u) > mep) continue;
        const s = nhieu((b.x + u) / 4, v / 5, b.so);
        const mau =
          abs(u) > mep - 1.2 || v >= cao - 0.8
            ? VIEN
            : u > 4
              ? HOA_CUONG[1]
              : v > cao - 6
                ? HOA_CUONG[4]
                : s > 0.62
                  ? HOA_CUONG[3]
                  : HOA_CUONG[2];
        m.phu(b.x + u, b.y - v, mau, 255 * mo);
      }
    // số chấm của cung: 1..9, xếp hàng ba
    if (moc > 0.75)
      for (let i = 0; i < b.so; i++) {
        const x = b.x - 5 + (i % 3) * 4;
        const y = b.y - cao + 8 + floor(i / 3) * 4;
        for (const [a, d] of [
          [0, 0],
          [1, 0],
          [0, 1],
          [1, 1],
        ])
          m.phu(x + a, y + d, k >= 4 && k < 7 ? 0xffffe0 : 0xffc850, 255 * mo);
      }
  }
  ve.sort((a, b) => a[0] - b[0]).forEach(([, f]) => f());
  // bụi chân bia khi cắm; vụn đất khi lún
  const cum = [];
  for (const b of bia) {
    const t = k + 1.1 - b.so * 0.32;
    if (t > 0 && t < 2)
      for (const h of [-1, 1]) cum.push([b.x + h * (8 + t * 5), b.y + 2, 6.5 - t * 2]);
    if (k >= 7) cum.push([b.x, b.y - 2, 8], [b.x + B * 0.45 * (b.x > c ? -1 : 1), b.y + 2, 6]);
  }
  bui(m, cum, BUI, k === 8 ? 0.45 : 0.9, 12);
  return m;
}

/** HU-31 Vân Thạch Trận: vòng phiến đá VÂN MÂY trắng dựng quanh địch, trượt khép vào giữa, đập một cú rồi vỡ, mảnh giáp văng ra. */
function vanThachTran(k) {
  const m = new Man(244, 244);
  const c = 122;
  const V = [0x4c5068, 0x8088a0, 0xb0b8c8, 0xdce0e8, 0xffffff];
  const R = [104, 104, 84, 58, 32, 0, 0, 0][k];
  const moc = [0.4, 1, 1, 1, 1, 0, 0, 0][k];
  // bẫy đất: vòng bùn xoáy giữ chân ở giữa
  const xoay = k * 0.5;
  if (k < 7)
    for (let i = 0; i < 4; i++)
      net(
        m,
        Array.from({ length: 50 }, (_, j) => {
          const t = j / 49;
          return doi(c, c, xoay + (i * PI) / 2 + t * 3, 8 + t * 32 * min(1, 0.5 + k * 0.25));
        }),
        (t) => 3.4 * sin(PI * t) + 0.4,
        [
          [0.6, 0x9c7850, 230],
          [0.2, 0x6c4c30, 225],
          [0, 0x44301f, 200],
        ],
        [0.6, 0.9, 1, 1, 0.6, 0.5, 0.25][k],
      );
  // vệt trượt trên đất
  if (k >= 2)
    for (let i = 0; i < 10; i++) {
      const g = (i / 10) * PI * 2 + 0.31;
      for (const h of [-0.07, 0.07])
        net(
          m,
          [doi(c, c, g + h, 100), doi(c, c, g + h, max(34, R + 6))],
          (t) => 0.5 + t * 1.2,
          [[0, 0x6c5438, 200]],
          [0, 0, 1, 1, 0.8, 0.6, 0.4, 0.2][k],
        );
    }
  // mười phiến: vẽ từ sau (trên) ra trước (dưới)
  if (R) {
    const ds = Array.from({ length: 10 }, (_, i) => (i / 10) * PI * 2 + 0.31).sort(
      (a, b) => sin(a) - sin(b),
    );
    for (const [i, g] of ds.entries()) {
      const [x, y] = [c + cos(g) * R, c + 16 + sin(g) * R * 0.88];
      const cao = 40 * moc * (0.88 + bam(i, 4) * 0.24);
      const r = 11;
      const nga = cos(g) * [0, 0, 0.08, 0.12, 0.3][k]; // đổ nghiêng vào giữa
      for (let v = 0; v <= cao; v += 0.7)
        for (let u = -r; u <= r + 4; u += 0.7) {
          const mep = r - (v > cao - 7 ? ((v - cao + 7) / 7) ** 2 * 7 : 0);
          if (u < -mep || u > mep + 4) continue;
          const canh = u > mep;
          const vien = u < -mep + 1.2 || v > cao - 1.4 || u > mep + 3;
          // vân mây cuộn: dải theo nhiễu uốn
          const s = sin(u * 0.45 + v * 0.22 + nhieu(u / 5 + i * 7, v / 7, 15) * 9);
          m.phu(
            x + u - 2 - nga * v,
            y - v,
            vien
              ? V[0]
              : canh
                ? V[1]
                : s > 0.55
                  ? V[4]
                  : s > -0.35
                    ? V[3]
                    : s > -0.8
                      ? V[2]
                      : 0x88a0c0,
            255,
          );
        }
    }
  }
  // cú đập: vòng chấn vàng nhạt + tia
  if (k === 4 || k === 5) {
    const r = k === 4 ? 56 : 78;
    net(m, cung(c, c, r, r * 0.8, 0, PI * 2, 160), () => (k === 4 ? 3 : 1.6), [
      [0.5, 0xffffff, 245],
      [0, 0xffe4a0, 210],
    ]);
    for (let i = 0; i < 16; i++) {
      const g = (i / 16) * PI * 2 + 0.1;
      net(
        m,
        [doi(c, c, g, r + 6), doi(c, c, g, r + 18 + bam(i, 8) * 16)],
        (t) => 2.4 * (1 - t) + 0.2,
        [
          [0.4, 0xffffff, 250],
          [0, 0xffd070, 220],
        ],
        k === 4 ? 1 : 0.6,
      );
    }
  }
  // vỡ: mảnh vân thạch trắng + mảnh giáp đồng cong văng
  if (k >= 5) {
    const q = [0.45, 0.78, 1][k - 5];
    const mo = [1, 0.95, 0.5][k - 5];
    for (let i = 0; i < 34; i++) {
      const g = i * 2.39996;
      const r = (14 + Math.sqrt((i + 1) / 34) * 88) * q;
      const [x, y] = doi(c, c, g, r);
      const cao = sin(PI * q) * 14 * bam(i, 21);
      if (i % 4)
        da(m, x, y - cao, (9 - (k - 5) * 1.8) * (0.55 + bam(i, 22) * 0.6), i + 90, V, {
          xoay: g + k,
          a: 255 * mo,
        });
      else {
        const gg = g + k * 1.3;
        net(
          m,
          cong(doi(x, y - cao, gg, -7), doi(x, y - cao, gg + PI / 2, 6), doi(x, y - cao, gg, 7)),
          (t) => 3.4 * sin(PI * t) + 0.6,
          [
            [0.65, 0xffd888, 255],
            [0.3, 0xc07830, 255],
            [0, 0x5c3014, 240],
          ],
          mo,
        );
      }
    }
    bui(
      m,
      Array.from({ length: 12 }, (_, i) => [...doi(c, c, i * 0.52, 74 * q), 11 - (k - 5) * 2]),
      [0xf4f0e8, 0xc8c4c0, 0x9c948c],
      0.6 * mo,
      17,
    );
  }
  return m;
}

/** HU-32 Bàn Thạch Hộ Thể: mảnh đá bay lên GHÉP thành lớp da đá ôm quanh người (mặt để hở); đao chém vào toé lửa, gãy mũi; rồi rơi rụng. */
function banThachHoThe(k) {
  const m = new Man(104, 124);
  const [ox, oy] = [52, 100];
  // các mảnh: vị trí khi ghép quanh thân (hai vai, hai sườn, hai tay, hai chân, vành đầu)
  const G = [
    [-10, -53, 7],
    [10, -53, 7],
    [0, -58, 8],
    [-9, -5, 9],
    [9, -5, 9],
    [-24, -14, 8.5],
    [24, -14, 8.5],
    [-9, -18, 9],
    [9, -18, 9],
    [-23, -26, 9.5],
    [23, -26, 9.5],
    [-7, -31, 9.5],
    [7, -31, 9.5],
    [-19, -40, 12],
    [19, -40, 12],
    [-15, -50, 5],
    [15, -50, 5],
  ];
  const ghep = [0.12, 0.6, 1, 1, 1, 1, 0.55, 0.1][k];
  const mo = [1, 1, 1, 1, 1, 1, 0.95, 0.42][k];
  net(
    m,
    cung(ox, oy + 2, 34, 10, 0, PI * 2),
    () => 1.2,
    [[0, 0x7c6444, 200]],
    k > 5 ? 0.5 * mo : 0.9,
  );
  G.forEach(([x, y, r], i) => {
    const h = x < 0 ? -1 : 1;
    // chưa ghép: nằm dưới đất toả ra; rã: rơi thẳng xuống
    const x0 = k < 3 ? x + h * (16 - (i % 5) * 3) : x + h * (i % 4) * 3;
    const y0 = 4 - (i % 3) * 3;
    const xx = kep(ox + x0 + (x - x0) * ghep, 8, 96);
    const yy = oy + y0 + (y - y0) * ghep;
    da(m, xx, yy, r * (ghep < 0.2 ? 0.75 : 1.06), i + 130, HOA_CUONG, {
      xoay: (1 - ghep) * (3 + i),
      a: 255 * mo,
    });
    // khe giữa các mảnh ánh hổ phách khi vận công
    if (k >= 2 && k < 6 && i % 2 === 0)
      net(m, nut(xx - 3, yy - 3, 0.9, 9, i, 4), () => 0.8, [
        [0, [0xffe08c, 0xffb040, 0xffb040, 0xffe08c][k - 2], 255],
      ]);
  });
  // hai nhát đao: khung 3 từ phải, khung 4 từ trái; lưỡi mẻ, lửa toé
  if (k === 3 || k === 4) {
    const h = k === 3 ? 1 : -1;
    const [x, y] = [ox + h * 27, oy - (k === 3 ? 40 : 22)];
    const g = k === 3 ? PI - 0.7 : -0.45;
    const lui = doi(x, y, g + PI, 3);
    // đao thép: thân cong ngắn, đầu gãy
    net(m, cong(lui, doi(...lui, g + PI + 0.12, 15), doi(...lui, g + PI - 0.05, 25)), () => 2.8, [
      [0.6, 0xf4fafc, 255],
      [0.25, 0x9cacbc, 255],
      [0, 0x3c4858, 255],
    ]);
    for (let i = 0; i < 15; i++) {
      const gg = g + PI + (i / 14 - 0.5) * 3.6;
      net(m, [doi(x, y, gg, 3), doi(x, y, gg, 8 + bam(i, k) * 12)], (t) => 1.7 * (1 - t) + 0.2, [
        [0.4, 0xfffbe0, 255],
        [0, 0xffa030, 245],
      ]);
    }
    m.do(new Truong(m.w, m.h).cham(x, y, 6, 1), [
      [0.35, 0xffffff, 255],
      [0, 0xffd060, 240],
    ]);
  }
  // mảnh lưỡi gãy xoay rơi
  if (k === 4 || k === 5) {
    const [x, y] = [ox + 40 - (k - 4) * 2, oy - 40 + (k - 4) * 26];
    net(m, [doi(x, y, k * 1.9, -4), doi(x, y, k * 1.9, 4)], (t) => 2.3 * (1 - t) + 0.4, [
      [0.4, 0xf4fafc, 255],
      [0, 0x8494a4, 255],
    ]);
  }
  if (k <= 1 || k >= 6)
    bui(
      m,
      Array.from({ length: 9 }, (_, i) => [ox - 36 + i * 9, oy + 3 - (i % 3) * 3, k === 7 ? 4 : 6]),
      BUI,
      k === 7 ? 0.35 : 0.7,
      21,
    );
  return m;
}

/** HU-33 Liệt Địa Nhất Quyền: NẮM ĐẤM đá khổng lồ nện từ trên xuống, đất nứt toả ba trượng, rồi khí lực bị HÚT ngược về nắm tay. */
function lietDiaNhatQuyen(k) {
  const m = new Man(184, 184);
  const c = 92;
  const cy = 104;
  const roi = [-62, -30, 0, 0, 0, 0, 0, 0, 0][k];
  const mo = [0.75, 1, 1, 1, 1, 1, 0.8, 0.4, 0][k];
  const no = [0, 0, 0.55, 1, 1, 1, 1, 1, 1][k];
  const tan = [0, 0, 1, 1, 1, 0.95, 0.85, 0.65, 0.35][k];
  // bóng đổ lớn dần
  m.to((x, y) => {
    const r = [14, 24, 32, 32, 32, 30, 28, 24, 0][k];
    const d = ((x - c) / r) ** 2 + ((y - cy - 14) / (r * 0.4)) ** 2;
    return r && d < 1 ? [0x140e0c, 130] : null;
  });
  if (no) {
    // chín nhánh nứt chính, mỗi nhánh rẽ đôi
    for (let i = 0; i < 7; i++) {
      const g = (i / 7) * PI * 2 + 0.2 + (bam(i, 2) - 0.5) * 0.3;
      const ds = nut(...doi(c, cy - 8, g, 14), g, 58 * no, i + 200, 8);
      kheDat(m, ds, 4.2, tan);
      if (no === 1)
        for (const h of [-1, 1])
          kheDat(
            m,
            nut(...ds[floor(ds.length * 0.5)], g + h * 0.8, 20 + bam(i, h + 3) * 10, i * 3 + h, 6),
            2,
            tan,
          );
    }
    // phiến đất bật lên quanh hố
    const cao = [0, 0, 12, 7, 3, 0, 0, 0, 0][k];
    for (let i = 0; i < 11; i++) {
      const g = (i / 11) * PI * 2 + 0.1;
      const r = 30 + (i % 3) * 12 + (k > 2 ? 5 : 0);
      const [x, y] = doi(c, cy - 6, g, r * 0.95);
      da(m, x, y - cao * (0.5 + bam(i, 6)), 5 + bam(i, 5) * 4.5, i + 230, DAT, {
        det: 0.75,
        a: 255 * tan,
      });
    }
  }
  if (k === 2) {
    for (let i = 0; i < 20; i++) {
      const g = (i / 20) * PI * 2;
      net(m, [doi(c, cy, g, 34), doi(c, cy, g, 48 + bam(i, 8) * 28)], (t) => 3 * (1 - t) + 0.2, [
        [0.5, 0xffffff, 250],
        [0, 0xffdc90, 230],
      ]);
    }
  }
  // khí lực dồn về: vệt vàng xoắn vào tâm, càng về càng sáng
  if (k >= 4 && k < 8)
    for (let i = 0; i < 12; i++) {
      const g = (i / 12) * PI * 2 + k * 0.4;
      const R = [82, 62, 44, 34][k - 4];
      net(
        m,
        Array.from({ length: 24 }, (_, j) => {
          const t = j / 23;
          return doi(c, cy - 10, g + t * 0.7, R - t * R * 0.42);
        }),
        (t) => 0.4 + 2 * t,
        [
          [0.6, 0xfff8d0, 250],
          [0, 0xf0b040, 220],
        ],
        k === 7 ? 0.45 : 1,
      );
    }
  // nắm đấm nhìn từ trên trước: cổ tay dựng lên, bốn khớp ngón phía dưới, ngón cái vắt ngang
  if (mo) {
    const y0 = cy + roi - 8;
    const sang = [0, 0, 0, 0, 0.2, 0.55, 1, 0.7, 0][k];
    const ve = (a, b, rx, ry, nen, goc = 0) =>
      m.to((x, y) => {
        const [p, q] = [x - c - a, y - y0 - b];
        const u = (p * cos(goc) + q * sin(goc)) / rx;
        const v = (-p * sin(goc) + q * cos(goc)) / ry;
        const d = abs(u) ** 3 + abs(v) ** 3;
        if (d > 1 || y < 3) return null;
        if (d > 1 - 3.2 / min(rx, ry)) return [VIEN, 255 * mo];
        const l = nen - u * 0.9 - v * 0.9 + (nhieu(x / 5, y / 5, 31) - 0.5) * 1.2;
        return [HOA_CUONG[kep(floor(l), 0, 4)], 255 * mo];
      });
    // cẳng tay: thuôn, tan dần lên trên, quấn băng vải ở cổ tay
    m.to((x, y) => {
      const v = y - y0;
      const r = 11.5 + max(0, -v - 34) * 0.12;
      const u = (x - c) / r;
      if (v < -80 || v > -20 || abs(u) > 1 || y < 3) return null;
      if (nhieu(x / 4, y / 4, 35) < kep((-v - 52) / 26)) return null;
      if (abs(u) > 1 - 1.4 / r) return [VIEN, 255 * mo];
      if (v > -42 && v < -25)
        return [floor((v + u * 3) / 3.4) % 2 ? 0xd8b078 : u > 0.4 ? 0x7c5030 : 0xac7c48, 255 * mo];
      return [
        HOA_CUONG[kep(floor(2.7 - u * 1.5 + (nhieu(x / 5, y / 6, 36) - 0.5) * 1.4), 0, 4)],
        255 * mo,
      ];
    });
    ve(0, -12, 25, 17, 2.6); // mu bàn tay
    for (const [i, a] of [-18.5, -6.5, 5.5, 17.5].entries()) {
      const xuong = [0, 2.5, 2, -1][i];
      ve(a, 7 + xuong, 7.2, 14, 3 - i * 0.2); // ngón gập
      ve(a, -2.5 + xuong, 6.4, 5.6, 4.1 - i * 0.2); // khớp ngón nhô
      net(
        m,
        [
          [c + a - 4, y0 + 11 + xuong],
          [c + a + 4, y0 + 11 + xuong],
        ],
        () => 0.8,
        [[0, HOA_CUONG[0], 255]],
        mo,
      );
    }
    ve(-13, 15, 15, 6, 3.7, 0.24); // ngón cái vắt chéo phía trước
    // gân nứt trên tay sáng dần khi khí lực dồn lại
    if (sang)
      for (const [a, b, g, L] of [
        [-8, -40, 1.4, 34],
        [8, -30, 1.9, 24],
        [-16, 2, 1.2, 14],
        [16, 0, 1.8, 14],
      ])
        net(
          m,
          nut(c + a, y0 + b, g, L, a + 50, 6),
          () => 0.9 + sang * 0.7,
          [
            [0.5, sang > 0.6 ? 0xffffe0 : 0xffd060, 255],
            [0, 0xf09030, 240],
          ],
          mo * (0.4 + sang * 0.6),
        );
    if (k < 2)
      for (let i = 0; i < 6; i++)
        net(
          m,
          [
            [c - 25 + i * 10, max(4, y0 - 74 - bam(i, k) * 10)],
            [c - 25 + i * 10, max(8, y0 - 34 - abs(i - 2.5) * 5)],
          ],
          (t) => 0.4 + t * 1.2,
          [[0, 0xf0ecdc, 190]],
        );
  }
  if (k >= 2)
    bui(
      m,
      Array.from({ length: 16 }, (_, i) => {
        const r = [34, 50, 62, 68, 72, 74, 76][k - 2];
        return [
          ...doi(c, cy - 4, (i / 16) * PI * 2, r * (0.85 + bam(i, 9) * 0.25)),
          [10, 8, 6, 5, 4, 3, 2][k - 2],
        ];
      }),
      BUI,
      [0.95, 0.8, 0.6, 0.45, 0.35, 0.3, 0.2][k - 2],
      33,
    );
  return m;
}

/** HU-34 Phân Nhạc Trảm: cả NGỌN ĐỒI có tùng hiện ra, một vệt kiếm chẻ dọc từ đỉnh, hai nửa trượt rời rồi sụp thành đá lở hai bên. */
function phanNhacTram(k) {
  const m = new Man(124, 212);
  const [cx, day] = [66, 186]; // chân đồi
  const tach = [0, 0, 0, 4, 7, 9, 0, 0, 0][k];
  const nga = [0, 0, 0, 0.02, 0.05, 0.08, 0, 0, 0][k];
  const lun = [0, 0, 0, 0, 5, 24, 0, 0, 0][k];
  const mo = [0.55, 1, 1, 1, 1, 0.9, 0, 0, 0][k];
  const len = [0.45, 1, 1, 1, 1, 1, 0, 0, 0][k]; // đồi trồi lên
  const CAO = 158;
  // nửa rộng của đồi tại độ cao h (0 chân .. CAO đỉnh), mép lởm chởm
  const nua = (h, b) => (1 - (h / CAO) ** 1.25) * 42 + 3 + (nhieu(h / 9, b, 41) - 0.5) * 9;
  /** Màu đồi tại (u lệch trục, h độ cao); null nếu ngoài. */
  const doiNui = (u, h) => {
    if (h < 0 || h > CAO) return null;
    const b = u < 0 ? 0 : 1;
    const r = nua(h, b);
    if (abs(u) > r) return null;
    if (abs(u) > r - 1.4 || h > CAO - 1.5) return VIEN;
    // sườn: mặt trái sáng, phải tối, sống núi gãy khúc, rêu ở bậc
    const song = (nhieu(h / 13, 3, 42) - 0.5) * 22 + 6;
    const s = (u < song ? 3 : 1.4) + (nhieu(u / 7 + h / 18, h / 8, 43) - 0.5) * 2.6;
    if (h < CAO * 0.8 && nhieu(u / 9, h / 5, 44) > 0.68) return u < song ? 0x7c9444 : 0x4c6430;
    return DAT[kep(floor(s), 0, 4)];
  };
  if (mo)
    for (const b of [0, 1]) {
      const h = b ? 1 : -1;
      const goc = [cx + h * 40, day]; // bản lề: chân ngoài mỗi nửa
      const [cs, sn] = [cos(-h * nga), sin(-h * nga)];
      m.to((x, y) => {
        const [dx, dy] = [x - goc[0] - h * tach, y - goc[1] - lun];
        const u = dx * cs - dy * sn + h * 40;
        const v = -(dx * sn + dy * cs) + (1 - len) * CAO;
        if (y > day + 1 || (tach && (b ? u < 0 : u > 0)) || (b ? u < 0 : u >= 0)) return null;
        const c = doiNui(u, v);
        if (c === null) return null;
        // mặt cắt còn nóng
        if (k >= 3 && abs(u) < 3.2) return [abs(u) < 1.5 ? 0xfff4c8 : 0xe89838, 255 * mo];
        return [c, 255 * mo];
      });
      // tùng mọc trên sườn, nghiêng theo nửa đồi
      if (len === 1 && k < 5)
        for (const [u, v] of [
          [16, 124],
          [23, 78],
          [31, 42],
        ]) {
          const [a, d] = [h * u - h * 40, v];
          const X = goc[0] + h * tach + a * cs - d * -sn * -1;
          const Y = goc[1] + lun - d * cs - a * sn;
          net(
            m,
            [
              [X, Y],
              [X + 1, Y - 9],
            ],
            () => 1,
            [[0, 0x4c3020, 255]],
            mo,
          );
          for (let i = 0; i < 3; i++)
            net(
              m,
              [
                [X - 7 + i * 1.8, Y - 6 - i * 4],
                [X + 8 - i * 1.8, Y - 6 - i * 4],
              ],
              (t) => 2.4 * sin(PI * t) + 0.4,
              [
                [0.5, 0x5c8c4c, 255],
                [0, 0x244428, 255],
              ],
              mo,
            );
        }
    }
  // vệt kiếm: bổ từ đỉnh xuống chân, loé rồi mảnh dần
  if (k >= 1 && k < 5) {
    const d = [0, 0.3, 1, 1, 1][k];
    net(
      m,
      [
        [cx, 8],
        [cx, 8 + (day - 6) * d],
      ],
      (t) => [0, 3.4, 5.4, 2.6, 1.2][k] * sin(PI * min(1, t * 0.92 + 0.08)) + 0.4,
      [
        [0.55, 0xffffff, 255],
        [0.2, 0xffeca8, 245],
        [0, 0xe8a840, 200],
      ],
      k === 4 ? 0.6 : 1,
    );
    if (k === 2)
      for (let i = 0; i < 9; i++) {
        const y = 24 + i * 17 + bam(i, 45) * 9;
        const h = i % 2 ? 1 : -1;
        const L = 12 + bam(i, 46) * 20;
        net(
          m,
          [
            [cx + h * 4, y],
            [cx + h * (4 + L), y + L * (0.5 + bam(i, 7) * 0.8)],
          ],
          (t) => 2.4 * (1 - t) + 0.2,
          [
            [0.4, 0xffffff, 250],
            [0, 0xffd880, 220],
          ],
        );
      }
  }
  // đá lở: tuôn hai bên rồi nằm lại, tan
  if (k >= 4) {
    const q = [0.3, 0.6, 0.85, 0.96, 1][k - 4];
    const am = [1, 1, 1, 0.75, 0.32][k - 4];
    for (let i = 0; i < 40; i++) {
      const h = i % 2 ? 1 : -1;
      const t = (i * VANG) % 1;
      const x = cx + h * (9 + t * 36 * (0.5 + q * 0.6)) + (bam(i, 47) - 0.5) * 8;
      const y1 = day - 6 - (1 - t) * 52 * (1 - (q - 0.6) * 0.5) * bam(i, 48);
      const y0 = 40 + bam(i, 50) * 90;
      const y = y0 + (y1 - y0) * q ** 1.4;
      if (k === 4 && i > 22) continue;
      da(
        m,
        kep(x, 9, 114),
        min(y, day),
        (4 + bam(i, 49) * 6.5) * (k >= 7 ? 0.85 : 1),
        i + 300,
        i % 4 ? DAT : HOA_CUONG,
        {
          xoay: i + k,
          a: 255 * am,
        },
      );
    }
    bui(
      m,
      Array.from({ length: 15 }, (_, i) => [
        12 + ((i * VANG) % 1) * 100,
        day - 4 - bam(i, 51) * (k === 5 || k === 6 ? 62 : 26),
        [7, 11, 12, 9, 6][k - 4],
      ]),
      BUI,
      [0.6, 0.85, 0.85, 0.55, 0.25][k - 4],
      52,
    );
  }
  return m;
}

/** HU-35 Thiết Sa Chưởng: chảo CÁT SẮT nung đỏ hắt ra thành luồng hạt, tấm GIÁP phía trước lõm dần hình bàn tay rồi cong gãy; cát nguội thành đen. */
function thietSaChuong(k) {
  const m = new Man(112, 128);
  const [ox, oy] = [4, 64];
  const N = [0xfff0c0, 0xffb040, 0xf05c20, 0xa42c1c, 0x4c2420, 0x24242c]; // hạt: nóng -> nguội
  // chảo gang nghiêng ở tay
  const mc = [1, 1, 0.8, 0.4, 0, 0, 0, 0][k];
  if (mc) {
    const ng = [0, 0.5, 0.85, 0.95][k];
    m.to((x, y) => {
      const [dx, dy] = [x - ox - 14, y - oy - 2];
      const u = dx * cos(ng) + dy * sin(ng);
      const v = -dx * sin(ng) + dy * cos(ng);
      if (v > -2 && v < 11 && abs(u) < 14 * Math.sqrt(1 - (max(0, v) / 11.5) ** 2))
        return [v < 0.4 ? 0x7c8088 : u < -6 ? 0x545860 : v > 8 ? 0x14161c : 0x30343c, 255 * mc];
      if (v <= -2 && (u / 12.5) ** 2 + ((v + 2) / 4.5) ** 2 < 1)
        return [N[floor(bam(floor(x), floor(y), k) * 3.4)], 255 * mc];
      return null;
    });
  }
  // luồng hạt trong quạt hẹp
  if (k >= 1)
    for (let i = 0; i < 420; i++) {
      const g = (((i * VANG) % 1) - 0.5) * 1.14 * (0.75 + bam(i, 2) * 0.25);
      const v = 0.55 + bam(i, 3) * 0.65;
      const r = 16 + min(74, (k - 0.7) * 34 * v);
      if (k < 3 && bam(i, 4) > 0.72) continue;
      const roi = max(0, k - 3) * (1 + bam(i, 5) * 2.4);
      const [x, y] = doi(ox, oy, g, k >= 3 && i % 5 ? min(r, 52) - (k - 3) * 7 * bam(i, 8) : r);
      if (k >= 5 && bam(i, 6) < (k - 4) * 0.27) continue;
      const nguoi = kep(floor((k - 1) * 0.75 + bam(i, 7) * 1.8), 0, 5);
      const a = k === 7 ? 170 : 255;
      m.phu(x, y + roi, N[nguoi], a);
      if (i % 2) m.phu(x + 1, y + roi, N[min(5, nguoi + 1)], a);
      if (k < 4 && i % 3 === 0) m.phu(x - 2 * cos(g), y - 2 * sin(g), N[min(5, nguoi + 2)], 170);
    }
  // tấm giáp trụ: ngực giáp thép viền đồng, đinh tán; lõm hình bàn tay
  const mg = [0, 0.45, 1, 1, 1, 1, 0.75, 0.32][k];
  if (mg) {
    const cx = 78 + (k >= 3 ? 3 : 0);
    const gay = [0, 0, 0, 0, 0, 5, 9, 12][k];
    const lom = [0, 0, 0, 0.7, 1, 1, 1, 1][k];
    const T = new Truong(m.w, m.h);
    if (lom) {
      T.cham(cx - 1, oy + 6, 11, 1);
      for (const [a, b, L] of [
        [-8, -2, 15],
        [-3, -5, 20],
        [3, -5, 19],
        [8, -2, 14],
      ])
        T.net(
          [
            [cx + a * 0.7, oy + b + 4],
            [cx + a * 1.25, oy + b - L],
          ],
          () => 3,
          () => 0.9,
        );
      T.net(
        [
          [cx - 6, oy + 9],
          [cx - 17, oy - 1],
        ],
        () => 3.2,
        () => 0.9,
      );
    }
    for (const h of [-1, 1])
      m.to((x0, y0) => {
        // hai nửa giáp gãy lệch nhau ở đường giữa
        const y = y0 - h * gay * 0.5;
        const x = x0 - gay * 0.35 * h;
        const v = y - oy;
        if (h < 0 ? v >= 3 + sin(x * 0.7) * 2.2 : v < 3 + sin(x * 0.7) * 2.2) return null;
        const r = 23 - max(0, v - 4) * 0.22 - max(0, -v - 24) * 0.7;
        if (abs(v) > 38 || abs(x - cx) > r || (v < -28 && abs(x - cx) < 9 + (v + 28) * -0.1))
          return null;
        const u = (x - cx) / r;
        if (abs(u) > 1 - 1.4 / r || abs(v) > 36.6) return [0x20242c, 255 * mg];
        if (abs(u) > 1 - 4.6 / r || abs(v) > 33.5) return [u < 0 ? 0xf0c068 : 0xa06c2c, 255 * mg];
        const f = lom ? T.f[floor(y) * m.w + floor(x)] || 0 : 0;
        if (f > 0) {
          const nong = [0, 0, 0, 0, 1, 2, 3, 4][k];
          return [f < 0.3 ? 0x1c1c24 : f > 0.75 ? N[nong] : N[min(5, nong + 1)], 255 * mg];
        }
        const s = 2.6 - u * 1.8 - v * 0.012 + (abs((v + 60) % 12) < 1.2 ? -1.4 : 0);
        return [[0x3c4450, 0x5c6874, 0x8894a0, 0xb8c4cc, 0xe4ecf0][kep(floor(s), 0, 4)], 255 * mg];
      });
    if (k === 3)
      for (let i = 0; i < 14; i++) {
        const g = (i / 14) * PI * 2;
        net(
          m,
          [doi(cx, oy, g, 27), doi(cx, oy, g, 33 + bam(i, 9) * 12)].map(([x, y]) => [
            min(x, 109),
            y,
          ]),
          (t) => 2 * (1 - t) + 0.2,
          [
            [0.4, 0xffffff, 255],
            [0, 0xffc050, 235],
          ],
        );
      }
  }
  return m;
}

/** HU-36 Chướng Vụ Phong Lâm: NĂM luồng chướng khí năm màu gom vào lòng tay, vung ra thành màn sương vàng nuốt bóng cây khô; cuối chiêu sương dội ngược về. */
function chuongVuPhongLam(k) {
  const m = new Man(148, 232);
  const [ox, oy] = [8, 116];
  const NAM = [
    [0x5c8c3c, 0xa8d060], // đầm lầy
    [0x6c7078, 0xb8c0c4], // núi đá
    [0x4c4c94, 0x9c9ce8], // hang sâu
    [0x207060, 0x58c8a4], // rừng già
    [0x8c6c9c, 0xe0c8ec], // bãi tha ma
  ];
  // năm luồng từ năm hướng cuộn về lòng tay
  if (k < 3)
    NAM.forEach(([t, s], i) => {
      const g = (i - 2) * 0.62;
      const R = 88 - i * 3;
      const ds = Array.from({ length: 60 }, (_, j) => {
        const q = j / 59;
        const r = 10 + (1 - q) * R;
        return doi(ox + 8, oy, g + sin(q * 5 + i) * 0.16 + (1 - q) * 0.25, r);
      });
      net(m, khuc(ds, [0, 0.25, 0.62][k], [0.55, 1, 1][k]), (q) => 4.6 * sin(PI * q) ** 0.7 + 0.5, [
        [0.62, s, 235],
        [0.2, t, 225],
        [0, t, 150],
      ]);
    });
  if (k >= 1 && k < 4) {
    // cầu khí ở lòng tay: năm màu lốm đốm ngả dần sang vàng
    const r = [0, 8, 13, 9][k];
    m.to((x, y) => {
      const d = hypot(x - ox - 9, y - oy) / r;
      if (d > 1) return null;
      const n = nhieu(x / 3 + k, y / 3, 61);
      return [
        k === 3 || n > 0.55 ? (d < 0.5 ? 0xfff4b0 : 0xe8bc40) : NAM[floor(n * 9) % 5][1],
        245,
      ];
    });
  }
  if (k >= 3) {
    const R = [46, 84, 114, 128, 126, 120][k - 3];

    const mo = [1, 1, 1, 0.92, 0.7, 0.36][k - 3];
    const doiNguoc = k >= 7;
    // màn sương = các DẢI ngang mỏng xếp lớp trôi về trước, cây khô xen giữa theo hàng nên bị sương che chân
    const lop = [];
    for (let i = 0; i < 13; i++) {
      const dy = -90 + i * 15 + (bam(i, 66) - 0.5) * 5;
      const x0 = abs(dy) / 1.38 + 5;
      const x1 = Math.sqrt(max(0, (R - 6) ** 2 - dy * dy)) * (0.86 + bam(i, k >> 1, 67) * 0.14);
      if (x1 - x0 < 16) continue;
      // khí dội ngược: dải co dần về phía người vung và đứt quãng
      const lui = doiNguoc ? (k - 6) * 0.3 : 0;
      lop.push([oy + dy, ox + x0, ox + x1 - (x1 - x0) * lui * (0.5 + bam(i, 68)), i]);
    }
    for (const [i, [x, y, c]] of [
      [56, 92, 40],
      [74, 146, 46],
      [96, 76, 48],
      [104, 132, 54],
      [118, 184, 44],
      [84, 192, 38],
      [122, 108, 42],
    ].entries())
      if (hypot(x - ox, y - oy) < R - 6 && k < 8) lop.push([y + 3, x, -c, i]);
    lop.sort((p, q) => p[0] - q[0]);
    const L = new Man(m.w, m.h);
    for (const [y, x, to, i] of lop) {
      if (to < 0) {
        const than = cong([x, y], [x + 3, y + to * 0.5], [x - 1 + (i % 3), y + to], undefined, 20);
        const T = new Truong(m.w, m.h).net(than, (t) => 3.2 - 2.2 * t);
        for (let j = 0; j < 6; j++) {
          const p = than[6 + j * 2];
          const h = j % 2 ? 1 : -1;
          const e = doi(...p, -PI / 2 + h * (0.75 + bam(i, j) * 0.4), 14 - j * 1.2);
          T.net([p, e, doi(...e, -PI / 2 + h * 0.2, 6)], (t) => 1.5 - t * 0.8);
        }
        L.do(T, [[0, 0x3c2c1c, 255]]);
        // vài lá phong úa còn sót
        for (let j = 0; j < 7; j++) {
          const p = doi(...than[14], bam(i, j + 20) * -PI, 6 + bam(i, j + 30) * 10);
          for (const [a, b] of [
            [0, 0],
            [1, 0],
            [0, 1],
          ])
            L.phu(p[0] + a, p[1] + b, j % 2 ? 0xd85428 : 0xf08c30);
        }
        continue;
      }
      // dải sương: dày giữa, vuốt hai đầu, lưng gợn cụm, đáy phẳng; khe hở chạy theo khung
      const [a, b] = [x, to];
      for (let px = floor(a); px <= b; px++) {
        const t = (px - a) / (b - a);
        const ho = nhieu((px - k * 6) / 17, i * 5, 71);
        if (ho < 0.22) continue;
        const day = sin(PI * t ** 0.75) ** 0.6 * kep((ho - 0.18) / 0.22);
        const gon = nhieu((px - k * 9) / 11, i * 3, 70);
        const tren = (2 + 7.5 * gon) * day;
        const duoi = 2.4 * day;
        const yy = y + sin(px / 19 + i * 2 + k * 0.5) * 2.2;
        for (let q = -tren; q <= duoi; q++)
          L.phu(
            px,
            yy + q,
            q < -tren + 1.6 ? 0xfff6bc : q < -tren * 0.35 ? 0xf0cc60 : q < 1 ? 0xd8a438 : 0x9c7428,
          );
      }
    }
    m.to((x, y) => {
      const i = (floor(y) * m.w + floor(x)) * 4;
      return L.data[i + 3]
        ? [(L.data[i] << 16) | (L.data[i + 1] << 8) | L.data[i + 2], 215 * mo]
        : null;
    });
    // sợi năm màu còn vương trong sương
    if (k < 7)
      NAM.forEach(([, s], i) => {
        const g = (i - 2) * 0.36;
        const ds = Array.from({ length: 40 }, (_, j) => {
          const t = j / 39;
          return doi(ox, oy, g + sin(t * 8 - k + i) * 0.09, R * (0.35 + t * 0.5));
        });
        net(m, ds, (t) => 1.7 * sin(PI * t) + 0.2, [[0, s, 215]], mo * 0.9);
      });
    // khí dội ngược: móc câu tím sẫm cuộn về người vung
    if (k >= 6)
      for (let i = 0; i < 4; i++) {
        const y0 = oy + (i - 1.5) * 30;
        const q = [0.55, 0.85, 1][k - 6];
        const ds = cong(
          [74, y0 * 1.1 - oy * 0.1],
          [50, y0 + (i < 2 ? -12 : 12)],
          [ox + 10, oy + (i - 1.5) * 5],
        );
        net(
          m,
          khuc(ds, q - 0.5, q),
          (t) => 0.4 + 2.5 * t,
          [
            [0.5, 0xc070d8, 235],
            [0, 0x542c6c, 220],
          ],
          k === 8 ? 0.45 : 0.9,
        );
      }
  }
  return m;
}

/** HU-37 Phá Sơn Nhất Kích: gồng rất lâu (bóng đổ phình, sỏi lơ lửng), rồi cả NGỌN NÚI LỘN NGƯỢC cắm xuống, đất toác thành một khe dài. */
function phaSonNhatKich(k) {
  const m = new Man(224, 224);
  const c = 112;
  const cy = 128;
  const mo = [1, 1, 1, 1, 1, 0.95, 0, 0, 0][k];
  // khe nứt chính chạy ngang suốt vùng, mở rộng dần, đáy đỏ âm ỉ
  if (k >= 3) {
    const f = [0.6, 1, 1, 1, 0.8, 0.4][k - 3];
    const L = [50, 92, 98, 98, 98, 98][k - 3];
    const trai = nut(c, cy, PI, L, 81, 11);
    const phai = nut(c, cy, 0, L, 82, 11);
    const khe = [...trai.reverse(), ...phai.slice(1)];
    const r = [3, 6, 8, 10, 10, 9][k - 3];
    const rong = (t) => r * sin(PI * t) ** 0.7 + 0.5;
    net(
      m,
      khe.map(([x, y]) => [x, y - 2.5]),
      rong,
      [[0, DAT[3], 255]],
      f,
    );
    net(
      m,
      khe.map(([x, y]) => [x, y + 1.5]),
      rong,
      [[0, DAT[1], 255]],
      f,
    );
    net(
      m,
      khe,
      (t) => rong(t) * 0.86,
      [
        [0.75, k >= 5 && k < 8 ? 0x8c3818 : 0x1c100c, 255],
        [0, 0x140c0a, 255],
      ],
      f,
    );
    for (let i = 0; i < 12; i++) {
      const [x, y] = khe[1 + floor(i * 1.3)] ?? khe[3];
      const h = i % 2 ? 1 : -1;
      kheDat(m, nut(x, y, h * (1.1 + bam(i, 3) * 0.8), 20 + bam(i, 4) * 34, i + 84, 7), 2.6, f);
    }
  }
  // lúc gồng: bóng đổ phình dần, vòng khí ép xuống, sỏi lơ lửng
  if (k < 3) {
    const r = [22, 42, 66][k];
    m.to((x, y) => {
      const d = ((x - c) / r) ** 2 + ((y - cy) / (r * 0.42)) ** 2;
      return d < 1 ? [0x120e0e, d < 0.6 ? 150 : 95] : null;
    });
    for (let i = 0; i < 3; i++) {
      const q = 100 - i * 22 - k * 9;
      net(
        m,
        cung(c, cy, q, q * 0.42, 0, PI * 2, 140),
        () => 1,
        [[0, 0xf0c878, 210]],
        0.5 + k * 0.2,
      );
    }
    for (let i = 0; i < 18; i++) {
      const [x, y] = [c + cos(i * 2.4) * (24 + i * 4), cy + sin(i * 2.4) * (10 + i * 1.7)];
      const h = (k + 0.4) * (7 + bam(i, 91) * 11);
      m.phu(x, y, 0x181210, 150);
      da(m, x, y - h, 2.6 + bam(i, 92) * 3, i + 400, DAT, { xoay: k + i });
    }
  }
  // núi lộn ngược: đáy phẳng ở trên, mũi chúc xuống
  const mui = [0, 18, 74, cy + 8, cy + 10, cy + 12, 0, 0, 0][k];
  if (mui && mo) {
    const CAO = 118;
    const vo = k === 5 ? 1 : 0;
    m.to((x, y) => {
      const h = mui - y; // 0 ở mũi, tăng lên trên
      if (h < 0 || h > CAO || y < 5) return null;
      if (k >= 3 && y > cy + 1 + sin(x) * 1.5) return null; // cắm vào đất
      const u = x - c;
      const b = u < 0 ? 0 : 1;
      const r = (h / CAO) ** 0.8 * 58 + 1.5 + (nhieu(h / 8, b, 95) - 0.5) * 11 * min(1, h / 20);
      if (abs(u) > r) return null;
      if (vo && nhieu(x / 13, y / 13, 97) > 0.62) return null; // đang vỡ
      if (abs(u) > r - 1.6 || y < 6.5) return [VIEN, 255 * mo];
      const song = (nhieu(h / 15, 5, 96) - 0.5) * 26 - 4;
      const s = (u < song ? 3.2 : 1.5) + (nhieu(u / 8 - h / 16, h / 9, 98) - 0.5) * 2.8;
      // chân núi (nay ở trên) còn cỏ và rễ
      if (h > CAO - 12 + nhieu(x / 5, 1, 99) * 9)
        return u < song ? [0x84a04c, 255 * mo] : [0x50703a, 255 * mo];
      return [HOA_CUONG[kep(floor(s), 0, 4)], 255 * mo];
    });
    if (k >= 4)
      for (let i = 0; i < 5; i++)
        net(
          m,
          nut(c + (i - 2) * 7, cy - 6, -PI / 2 + (i - 2) * 0.2, 66 + (i % 2) * 24, i + 101, 9),
          (t) => 2 - t * 1.2,
          [[0, k === 4 ? 0xffe8a0 : 0x181014, 255]],
        );
    // vệt rơi
    if (k < 4)
      for (let i = 0; i < 8; i++) {
        const x = c + (i - 3.5) * 20;
        const y1 = kep(mui - 118 * (abs(x - c) / 60) ** 1.25 - 4, 8, 200);
        if (y1 > 34)
          net(
            m,
            [
              [x, max(4, y1 - 52)],
              [x, y1],
            ],
            (t) => 0.4 + 1.6 * t,
            [[0, 0xf4ecd8, 200]],
            k === 3 ? 0.6 : 0.9,
          );
      }
  }
  // chấn: vành đất hất lên + tia sáng
  if (k === 3 || k === 4) {
    const r = k === 3 ? 52 : 84;
    net(m, cung(c, cy, r, r * 0.45, 0, PI * 2, 150), () => (k === 3 ? 4.4 : 2.4), [
      [0.5, 0xffffff, 245],
      [0, 0xffd888, 215],
    ]);
  }
  // đá vụn văng rồi nằm lại
  if (k >= 3) {
    const q = [0.4, 0.7, 0.88, 0.97, 1, 1][k - 3];
    const am = [1, 1, 1, 1, 0.75, 0.34][k - 3];
    for (let i = 0; i < 23; i++) {
      const g = i * 2.39996;
      const r = (30 + Math.sqrt(i / 23) * 74) * q;
      const x = c + cos(g) * r;
      const y = cy + sin(g) * r * 0.46;
      const h = [26, 34, 16, 0, 0, 0][k - 3] * bam(i, 111);
      const to = k >= 6 ? 1.25 : 1;
      da(m, x, y - h, (3.4 + bam(i, 112) * 5.6) * to, i + 440, i % 3 ? HOA_CUONG : DAT, {
        xoay: g + min(k, 6),
        a: 255 * am,
      });
    }
    bui(
      m,
      Array.from({ length: 14 }, (_, i) => {
        const g = (i / 14) * PI * 2;
        const r = [54, 78, 88, 90, 90, 90][k - 3] * (0.85 + bam(i, 113) * 0.2);
        return [c + cos(g) * r, cy + sin(g) * r * 0.55 - (k - 3) * 2, [10, 11, 10, 7, 5, 4][k - 3]];
      }),
      BUI,
      [0.95, 0.9, 0.75, 0.55, 0.35, 0.2][k - 3],
      115,
    );
  }
  return m;
}

export const HU_THO = {
  "HU-28": {
    w: 104,
    h: 136,
    so_khung: 8,
    neo: [4, 68],
    ve: bonThachQuyen,
    chu_thich:
      "Bôn Thạch Quyền (Thổ, cone): VẼ RIÊNG: tảng đá lớn lăn nảy như lở sườn núi, kéo đá con và vệt bụi, chạm đích thì nứt đôi rồi vỡ",
  },
  "HU-29": {
    w: 116,
    h: 188,
    so_khung: 8,
    neo: [6, 94],
    ve: trongNhacTram,
    chu_thich:
      "Trọng Nhạc Trảm (Thổ, cone): VẼ RIÊNG: trọng kiếm sắt đen đội bóng núi bổ xuống, đất hai bên bị ép dựng thành phiến, sóng tê lan ra",
  },
  "HU-30": {
    w: 224,
    h: 224,
    so_khung: 9,
    neo: [112, 112],
    ve: cuuCungKhonSat,
    chu_thich:
      "Cửu Cung Khốn Sát (Thổ, ground): VẼ RIÊNG: chín bia đá cắm theo cửu cung, chấm sáng 1 tới 9, vách đất nối nhau nhốt lại rồi lún xuống",
  },
  "HU-31": {
    w: 244,
    h: 244,
    so_khung: 8,
    neo: [122, 122],
    ve: vanThachTran,
    chu_thich:
      "Vân Thạch Trận (Thổ, ground): VẼ RIÊNG: mười phiến đá vân mây dựng thành vòng, trượt khép vào giữa đập một cú rồi vỡ, mảnh giáp văng",
  },
  "HU-32": {
    w: 104,
    h: 124,
    so_khung: 8,
    neo: [52, 100],
    ve: banThachHoThe,
    chu_thich:
      "Bàn Thạch Hộ Thể (Thổ, self): VẼ RIÊNG: mảnh đá bay lên ghép thành lớp da đá quanh người, đao chém vào toé lửa gãy mũi, rồi rơi rụng",
  },
  "HU-33": {
    w: 184,
    h: 184,
    so_khung: 9,
    neo: [92, 92],
    ve: lietDiaNhatQuyen,
    chu_thich:
      "Liệt Địa Nhất Quyền (Thổ, ground): VẼ RIÊNG: nắm đấm đá nện xuống, đất nứt toả ra, khí lực vàng bị hút ngược về nắm tay",
  },
  "HU-34": {
    w: 124,
    h: 212,
    so_khung: 9,
    neo: [6, 106],
    dung: true,
    ve: phanNhacTram,
    chu_thich:
      "Phân Nhạc Trảm (Thổ, cone): VẼ RIÊNG: ngọn đồi có tùng bị một vệt kiếm chẻ dọc từ đỉnh, hai nửa trượt rời rồi sụp thành đá lở",
  },
  "HU-35": {
    w: 112,
    h: 128,
    so_khung: 8,
    neo: [4, 64],
    dung: true,
    ve: thietSaChuong,
    chu_thich:
      "Thiết Sa Chưởng (Thổ, cone): VẼ RIÊNG: chảo cát sắt nung đỏ hắt thành luồng hạt, tấm giáp lõm hình bàn tay rồi gãy, cát nguội thành đen",
  },
  "HU-36": {
    w: 148,
    h: 232,
    so_khung: 9,
    neo: [8, 116],
    dung: true,
    ve: chuongVuPhongLam,
    chu_thich:
      "Chướng Vụ Phong Lâm (Thổ, cone): VẼ RIÊNG: năm luồng chướng khí năm màu gom vào tay, vung thành sương vàng nuốt rừng khô, rồi dội ngược",
  },
  "HU-37": {
    w: 224,
    h: 224,
    so_khung: 9,
    neo: [112, 128],
    ve: phaSonNhatKich,
    chu_thich:
      "Phá Sơn Nhất Kích (Thổ, ground): VẼ RIÊNG: gồng lâu, bóng đổ phình, sỏi lơ lửng, rồi ngọn núi lộn ngược cắm xuống, đất toác khe dài",
  },
};
