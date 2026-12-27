// HIỆU ỨNG RIÊNG TỪNG CHIÊU, 35 chiêu còn thiếu, LÔ 1 (#2870): sáu chiêu Luyện Khí + Trúc Cơ, HU-94 .. HU-99. Quy ước như `hu-kim.mjs`:
// mỗi chiêu một hàm vẽ, một bố cục, một nhịp, lấy ý từ tên và mô tả chiêu trong `shared/`; chiêu `self`: `neo` = chân người dùng, lòng
// phải trong để còn thấy người; chiêu `cone`: `neo` = chỗ người dùng, hướng PHẢI, cỡ khung theo TẦM THẬT.
// Các mã này không có trong `duyet.json` nên khai thêm `ten` (= `doi_tuong` ở manifest) để trang duyệt có thẻ. Tất định.
import {
  bam,
  cong,
  cung,
  dan,
  doi,
  em,
  gay,
  kep,
  khuc,
  Man,
  mang,
  net,
  nhieu,
  Truong,
} from "./but.mjs";

const { PI, cos, sin, hypot, max, min, floor, abs, atan2 } = Math;
const TAU = PI * 2;

/** HU-94 Âm Hàn Quyết: "như cá gặp nước": ĐÔI CÁ BĂNG (một trắng một chàm) đuổi nhau bơi vòng quanh người từ chân lên, vệt nước đóng sương. */
function amHanQuyet(k) {
  const m = new Man(108, 128);
  const [cx, dat] = [54, 114];
  const mo = [1, 1, 1, 1, 1, 1, 0.8, 0.4][k];
  // mặt nước dưới chân kết sương: vòng gợn + nhánh băng mọc ra
  const R = [16, 28, 38, 42, 44, 45, 45, 45][k];
  m.to((x, y) => {
    const d = hypot((x - cx) / R, (y - dat) / (R * 0.24));
    if (d > 1) return null;
    const v = (d * 3.2 - k * 0.45 + 9) % 1;
    return v < 0.2 ? [0xe8faff, 190 * mo] : [0x5cb4e4, (k < 6 ? 78 : 50) * mo];
  });
  if (k >= 2)
    for (let i = 0; i < 12; i++) {
      const g = (i / 12) * TAU + 0.2;
      const L = (5 + bam(i, 1) * 5) * min(1, (k - 1) / 2);
      const a = [cx + cos(g) * R * 0.9, dat + sin(g) * R * 0.21];
      const b = [a[0] + cos(g) * L, a[1] + sin(g) * L * 0.3 - L * 0.75];
      net(
        m,
        [a, b],
        (t) => 1.5 * (1 - t) + 0.4,
        [
          [0.45, 0xffffff, 255],
          [0, 0x6cc0ec, 235],
        ],
        mo,
      );
    }
  // đường bơi xoắn ốc: s = góc, càng về sau càng lên cao
  const P = (g, lech) => {
    const cao = dat - 10 - kep((g - 1) / 7.4) * 74 + lech;
    return [cx + cos(g) * 39, cao + sin(g) * 11, sin(g)];
  };
  const G = [1.6, 2.7, 3.8, 4.9, 6, 7.1, 8.1, 8.8][k];
  const ca = (pha, C, lech) => {
    const dau = G + pha;
    if (k === 7) return [];
    const than = Array.from({ length: 26 }, (_, i) => P(dau - 1.02 + (i / 25) * 1.02, lech));
    const vet = Array.from({ length: 30 }, (_, i) => P(dau - 2.5 + (i / 29) * 1.5, lech));
    return [{ than, vet, C, truoc: than[17][2] > 0 }];
  };
  const TRANG = { vien: 0x1c4c84, sang: 0xffffff, giua: 0xd0f0ff, toi: 0x84c8ec, dom: 0x2c78c4 };
  const CHAM = { vien: 0x0c1c48, sang: 0x7cb0f4, giua: 0x3464bc, toi: 0x1c3c88, dom: 0xe8f8ff };
  const DS = [...ca(0, TRANG, 0), ...ca(PI, CHAM, k < 6 ? 8 : 4)];
  const ve = ({ than, vet, C, truoc }) => {
    const n = new Man(m.w, m.h);
    const a = truoc ? 1 : 0.62;
    net(n, vet, (t) => 0.4 + t * 3, [
      [0.6, 0xf4fdff, 200],
      [0.25, 0x9cdcf8, 150],
      [0, 0x5cb4e4, 80],
    ]);
    const rong = (t) =>
      6.6 *
      (t < 0.66 ? 0.2 + 0.8 * sin((PI / 2) * (t / 0.66)) : (1 - ((t - 0.66) / 0.4) ** 2) ** 0.5);
    // vây đuôi xoè hai thuỳ
    const [d0, d1] = [than[0], than[3]];
    const g = atan2(d0[1] - d1[1], d0[0] - d1[0]);
    for (const s of [-1, 1])
      mang(
        n,
        [
          [...d0, 1].slice(0, 2),
          doi(d0[0], d0[1], g + s * 0.75, 8),
          [...doi(d0[0], d0[1], g + s * 0.42, 14), 1],
          doi(d0[0], d0[1], g + s * 0.08, 7),
        ],
        (x, y, e) => (e < 2 ? C.toi : C.giua),
        C.vien,
        225,
      );
    // vây ngực + vây lưng
    const [q0, q1] = [than[15], than[17]];
    const h = atan2(q1[1] - q0[1], q1[0] - q0[0]);
    for (const s of [-1, 1])
      mang(
        n,
        [
          doi(q0[0], q0[1], h + s * 1.4, 4),
          doi(q0[0], q0[1], h + s * 2, 12),
          doi(q0[0], q0[1], h + s * 2.7, 10),
        ],
        C.giua,
        C.vien,
        215,
      );
    net(n, than, (t) => rong(t) + 1.1, [[0, C.vien, 255]]);
    net(n, than, rong, [
      [0.62, C.sang, 255],
      [0.3, C.giua, 255],
      [0, C.toi, 255],
    ]);
    for (const i of [6, 11, 15])
      n.do(new Truong(m.w, m.h).cham(than[i][0], than[i][1] - 1, 2.6 - (i === 6 ? 0.9 : 0), 1), [
        [0.12, C.dom, 235],
      ]);
    const mat = than[22];
    n.phu(mat[0], mat[1] - 1.5, C.vien);
    n.phu(mat[0] + 1, mat[1] - 1.5, C.vien);
    dan(m, n, () => a * mo);
  };
  for (const c of DS.filter((q) => !q.truoc)) ve(c);
  for (const c of DS.filter((q) => q.truoc)) ve(c);
  // bụi tuyết bay lên theo vòng bơi
  for (let i = 0; i < 6 + k * 3; i++) {
    const [x, y] = [cx - 44 + bam(i, 3) * 88, dat - 6 - ((bam(i, 5) * 90 + k * 7) % 96)];
    if (abs(x - cx) > 14 || y < 40)
      m.sao(x, y, bam(i, 8) > 0.7 ? 2 : 1, 0xa8e4ff, 0xffffff, 235 * mo);
  }
  return m;
}

/** Một chiếc lá: tâm (x, y), hướng `g` (đầu nhọn), dài `L`, nửa rộng `W`, cong `b`. */
export function chiecLa(m, x, y, g, L, W, b, C, mo = 1) {
  const [c, s] = [cos(g), sin(g)];
  m.to((px, py) => {
    const u = ((px - x) * c + (py - y) * s) / L + 0.5;
    if (u < 0 || u > 1) return null;
    const v = -(px - x) * s + (py - y) * c - b * (4 * (u - 0.5) ** 2 - 1);
    const w = W * sin(PI * u ** 0.82) ** 0.85;
    const e = abs(v);
    if (e > w) return null;
    if (w - e < 1.1) return [C[3], 255 * mo];
    if (e < 0.75 && L > 24) return [C[0], 255 * mo];
    const gan = (u * L + e * 1.1) % (L > 40 ? 9 : 5);
    if (L > 24 && gan < 1.05) return [v < 0 ? C[0] : C[1], 225 * mo];
    return [v < 0 ? C[1] : C[2], 250 * mo];
  });
}

/** HU-95 Ngự Phong Quyết: "bước chân nhẹ như lá bay": một CHIẾC LÁ LỚN theo gió lượn tới, đỡ dưới gót rồi nâng lên; gió cuộn vòng đẩy lưng. */
function nguPhongQuyet(k) {
  const m = new Man(128, 120);
  const [cx, dat] = [64, 106];
  const mo = [1, 1, 1, 1, 1, 0.95, 0.75, 0.42][k];
  const LA = [0xe4f8a0, 0x9cd454, 0x5ca43c, 0x24602c];
  // gió: dải mảnh từ sau lưng tới, cuối dải cuộn ốc
  const gio = (x0, y0, dai, r, dao, pha, a) => {
    const thang = cong([x0, y0], [x0 + dai * 0.35, y0 - 6 * dao], [x0 + dai, y0 + 2 * dao]);
    const cuon = Array.from({ length: 34 }, (_, i) => {
      const t = i / 33;
      const q = r * (1 - t * 0.72);
      const g = dao * (PI / 2 - t * 5);
      return [x0 + dai + cos(g) * q, y0 + 2 * dao - dao * r + sin(g) * q];
    });
    const ds = [...thang, ...cuon];
    const [a0, a1] = [kep(pha - 1), kep(pha)];
    if (a1 - a0 < 0.12) return;
    net(
      m,
      khuc(ds, a0, a1),
      (t) => 0.7 + sin(PI * t) * 1.7,
      [
        [0.45, 0xffffff, 245],
        [0, 0x8ce0c8, 200],
      ],
      a * mo,
    );
  };
  if (k >= 1 && k <= 6) {
    const p = k / 2.6;
    gio(4, 60, 34, 10, 1, p, 1);
    gio(3, 84, 28, 8, -1, p - 0.2, 1);
    gio(78, 44, 30, 9, 1, p - 0.4, 1);
    gio(82, 76, 28, 8, -1, p - 0.6, 1);
  }
  // lá lớn: từ trái trên lượn xuống, luồn dưới gót, nâng lên rồi rã
  const Q = [
    [24, 34, 0.9, 34, 7, 3],
    [34, 76, 0.55, 58, 12, 6],
    [cx, dat - 1, 0.04, 92, 13, 7],
    [cx + 1, dat - 6, -0.1, 98, 14, 9],
    [cx + 2, dat - 11, -0.04, 98, 14, 10],
    [cx, dat - 8, 0.06, 98, 14, 9],
  ][k];
  if (Q) {
    if (k >= 2)
      m.to((x, y) => {
        const d = hypot((x - cx) / 44, (y - dat - 6) / 5);
        return d < 1 ? [0x1c4028, 60 * (1 - d * 0.5)] : null;
      });
    chiecLa(m, ...Q, LA, mo);
    const cuong = doi(Q[0], Q[1], Q[2] + PI, Q[3] / 2);

    net(
      m,
      [cuong, doi(cuong[0], cuong[1], Q[2] + PI - 0.5, 8)],
      (t) => 1.6 - t,
      [
        [0.4, LA[1], 255],
        [0, LA[3], 255],
      ],
      mo,
    );
  }
  // lá con: bay theo gió; lúc lá lớn rã thì nhiều hẳn lên
  const so = [2, 4, 5, 7, 8, 9, 26, 15][k];
  for (let i = 0; i < so; i++) {
    const ra = k >= 6;
    const x = ra ? cx - 48 + bam(i, 2) * 96 + (k - 6) * 6 : 12 + ((bam(i, 3) * 100 + k * 17) % 104);
    const y = ra
      ? dat - 6 - bam(i, 4) * 22 - (k - 6) * (8 + bam(i, 6) * 18)
      : 22 + bam(i, 5) * 70 + sin(k + i) * 5;
    if (!ra && abs(x - cx) < 15 && y > 46) continue;
    chiecLa(m, x, y, bam(i, 7) * 6 + k * 0.7, 7 + bam(i, 9) * 4, 2.4, 0, LA, mo);
  }
  return m;
}

/** HU-96 Phong Nguyệt Quyết: tờ thiếp mời uống rượu ngắm trăng: VẦNG TRĂNG tròn dần sau lưng, bình rượu nghiêng rót ánh trăng xuống chân, hoa mai theo gió. */
function phongNguyetQuyet(k) {
  const m = new Man(116, 132);
  const [cx, dat] = [54, 118];
  const mo = [0.75, 1, 1, 1, 1, 1, 0.75, 0.34][k];
  const [tx, ty, R] = [42, 42, 32];
  const lech = [30, 46, 66, 90, 90, 90, 90, 90][k]; // tâm bóng che dời ra: khuyết -> tròn
  m.to((x, y) => {
    const d = hypot(x - tx, y - ty);
    const g = d - R;
    if (g > 0 && g < 9 && k >= 2) return g % 4 < 1.1 ? [0xfff0b0, (92 - g * 8) * mo] : null;
    if (
      g > 0 ||
      hypot(x - tx + lech * 0.9 - 8, y - ty + lech * 0.16) < R - 2 + (lech < 60 ? 0 : -60)
    )
      return null;
    if (g > -1.5) return [0xfffbe0, 245 * mo];
    const v = nhieu(x / 9, y / 9, 4) * 0.6 + nhieu(x / 4, y / 4, 7) * 0.4;
    // chỗ đầu và vai người: nhạt để còn thấy mặt
    const nguoi = kep((hypot((x - cx) / 15, (y - 86) / 26) - 0.75) * 3);
    return [
      v > 0.6 ? 0xe4c878 : v > 0.5 ? 0xf4e09c : 0xfff2c0,
      (g > -7 ? 205 : 165) * mo * (0.3 + 0.7 * nguoi),
    ];
  });
  // mây ngang vắt qua chân trăng
  for (const [i, y, x0, L] of [
    [0, 58, 2, 36],
    [1, 72, 62, 48],
    [2, 34, 60, 40],
  ]) {
    const dx = k * 2.4 * (i % 2 ? -1 : 1);
    net(
      m,
      cong([x0 + dx, y], [x0 + L * 0.5 + dx, y - 4], [x0 + L + dx, y + 1]),
      (t) => 0.5 + sin(PI * t) * 2.6,
      [
        [0.5, 0xffffff, 215],
        [0, 0xb8c8ec, 165],
      ],
      k >= 1 ? mo : 0,
    );
  }
  // vũng trăng dưới chân: gợn khi rượu chạm tới
  if (k >= 3)
    m.to((x, y) => {
      const r = [0, 0, 0, 0.45, 0.8, 1, 1, 1][k];
      const d = hypot((x - cx) / (42 * r), (y - dat) / (9 * r));
      if (d > 1) return null;
      const v = (d * 3 - k * 0.4 + 6) % 1;
      return [v < 0.22 ? 0xfffbe0 : 0xc8b8f0, (v < 0.22 ? 225 : 95) * mo];
    });
  // bình rượu men ngọc nghiêng dần, dòng rượu sáng rót xuống
  const ng = [0, -0.1, -0.7, -1.25, -1.4, -1.25, -0.4, 0][k];
  const [bx, by] = [94, 60 + [6, 2, 0, 0, 0, 0, 2, 4][k]];
  const T = (u, v, q) => [bx + u * cos(ng) - v * sin(ng), by + u * sin(ng) + v * cos(ng), q];
  if (k >= 3 && k <= 5) {
    const mieng = T(0, -20);
    const ds = cong(mieng, [mieng[0] - 8, mieng[1] + 4], [mieng[0] - 10, dat - 2]);
    net(
      m,
      ds,
      (t) => 1.5 + sin(t * 14 + k * 2) * 0.45,
      [
        [0.45, 0xffffff, 255],
        [0, 0xf0d888, 220],
      ],
      mo,
    );
    for (let i = 0; i < 5; i++)
      m.sao(mieng[0] - 18 + i * 4, dat - 5 - bam(i, k) * 9, 1, 0xfff0b0, 0xffffff, 240 * mo);
  }
  mang(
    m,
    [
      T(-3, -20, 1),
      T(3, -20, 1),
      T(3, -12),
      T(9, -4),
      T(10, 6),
      T(6, 13, 1),
      T(-6, 13, 1),
      T(-10, 6),
      T(-9, -4),
      T(-3, -12),
    ],
    (x, y) => {
      const u = (x - bx) * cos(ng) + (y - by) * sin(ng);
      const v = -(x - bx) * sin(ng) + (y - by) * cos(ng);
      if (v > -1 && v < 1.4) return 0x3c7ca4;
      return u < -4 ? 0xf0fff8 : u < 4 ? 0xb0e4d4 : 0x70b4a8;
    },
    0x285060,
    255 * mo,
  );
  net(m, [T(-4, -11), T(4, -11)], () => 1.3, [[0, 0xd03c4c, 255]], mo);
  net(m, cong(T(4, -11), T(9, -8), T(8, -1)), () => 0.7, [[0, 0xd03c4c, 255]], mo);
  // hoa mai bay chéo theo gió
  for (let i = 0; i < 6 + min(k, 5) * 2; i++) {
    const x = 6 + ((bam(i, 11) * 104 + k * 11) % 104);
    const y = 12 + ((bam(i, 12) * 100 + k * 8) % 100);
    if (abs(x - cx) < 13 && y > 62) continue;
    const g = bam(i, 13) * 6 + k;
    if (i % 4 === 0)
      for (let q = 0; q < 5; q++)
        m.do(
          new Truong(m.w, m.h).cham(...doi(x, y, g + (q * TAU) / 5, 2.3), 2, 1),
          [
            [0.4, 0xffe4ec, 255],
            [0, 0xf08cac, 235],
          ],
          mo,
        );
    else
      net(
        m,
        [[x, y], doi(x, y, g, 3.4)],
        (t) => 0.7 + sin(PI * t) * 1.2,
        [
          [0.5, 0xffe4ec, 255],
          [0, 0xf08cac, 235],
        ],
        mo,
      );
    if (i % 4 === 0) m.phu(x, y, 0xffd858, 255 * mo);
  }
  return m;
}

/** HU-97 Băng Cơ Hộ Thể: "dập lửa trong lòng cho nguội": ngọn LỬA giữa ngực lụi thành khói, lớp DA BĂNG ghép mảnh phủ từ ngực ra; kiếm chém trượt, lưỡi kiếm đóng sương. */
function bangCoHoThe(k) {
  const m = new Man(116, 116);
  const [cx, dat] = [50, 104];
  const mo = [1, 1, 1, 1, 1, 1, 0.8, 0.4][k];
  const [nx, ny] = [cx, dat - 26];
  // lòng lửa -> khói
  if (k <= 2) {
    const c = [1, 0.62, 0.2][k];
    const lua = (r, h, C) =>
      mang(
        m,
        [
          [nx, ny + 9 * c],
          [nx + r * c, ny + 3],
          [nx + r * 0.7 * c, ny - h * 0.4 * c],
          [nx + (k ? -2 : 3), ny - h * c, 1],
          [nx - r * 0.8 * c, ny - h * 0.35 * c],
          [nx - r * c, ny + 3],
        ],
        C,
        null,
        245,
      );
    lua(10, 24, k ? 0x9c3c5c : 0xe0401c);
    lua(7, 17, k ? 0xe07448 : 0xff9028);
    lua(4, 10, k ? 0xbce4ff : 0xfff0a0);
  }
  if (k >= 1 && k <= 4) {
    const y0 = ny - 8 - (k - 1) * 12;
    const khoi = Array.from({ length: 40 }, (_, i) => [
      nx + sin(i * 0.2 + k * 1.3) * (2 + i * 0.14),
      y0 - i * 0.95,
    ]);
    net(
      m,
      khoi,
      (t) => 0.6 + 2.6 * sin(PI * min(1, t + 0.12)),
      [
        [0.45, 0xe4ecf4, 200],
        [0, 0x98a8c0, 130],
      ],
      1 - (k - 1) * 0.2,
    );
  }
  // da băng: dáng người áo dài, ghép bằng mảnh đa giác (ô gần nhất), mọc lan từ ngực
  const lan = [0, 16, 34, 70, 70, 70, 70, 70][k];
  const vo = k >= 6 ? k - 5 : 0;
  const n = new Man(m.w, m.h);
  const O = 7.4;
  const gan = (x, y) => {
    let [a, b, id, px, py] = [1e9, 1e9, 0, 0, 0];
    const [i0, j0] = [floor(x / O), floor(y / O)];
    for (let j = j0 - 1; j <= j0 + 1; j++)
      for (let i = i0 - 1; i <= i0 + 1; i++) {
        const [u, v] = [(i + 0.15 + bam(i, j, 1) * 0.7) * O, (j + 0.15 + bam(i, j, 2) * 0.7) * O];
        const d = hypot(x - u, y - v);
        if (d < a) [b, a, id, px, py] = [a, d, i * 57 + j, u, v];
        else if (d < b) b = d;
      }
    return { khe: b - a, id, px, py };
  };
  mang(
    n,
    [
      [cx + 4, dat - 63],
      [cx + 4, dat - 57, 1],
      [cx + 11, dat - 52],
      [cx + 11, dat - 43],
      [cx + 5, dat - 37, 1],
      [cx + 14, dat - 33],
      [cx + 20, dat - 22],
      [cx + 25, dat - 9, 1],
      [cx + 14, dat - 11, 1],
      [cx + 11, dat - 17, 1],
      [cx + 14, dat - 4],
      [cx + 19, dat + 2, 1],
      [cx, dat - 1],
      [cx - 19, dat + 2, 1],
      [cx - 14, dat - 4],
      [cx - 11, dat - 17, 1],
      [cx - 14, dat - 11, 1],
      [cx - 25, dat - 9, 1],
      [cx - 20, dat - 22],
      [cx - 14, dat - 33],
      [cx - 5, dat - 37, 1],
      [cx - 11, dat - 43],
      [cx - 11, dat - 52],
      [cx - 4, dat - 57, 1],
      [cx - 4, dat - 63],
    ],
    (x, y, e) => {
      const { khe, id, px, py } = gan(x, y);
      if (hypot(px - nx, (py - ny) * 0.85) > lan) return null;
      if (vo && bam(id, 9) < vo * 0.42) return null;
      const nut = khe < 1.15;
      if (e < 2) return [0xffffff, 250];
      if (nut) return [vo ? 0x2c6cac : 0xf0fcff, 225];
      const q = bam(id, 4);
      const c = q > 0.72 ? 0xf4fdff : q > 0.4 ? 0xb4e6fc : 0x6cbce8;
      return [c, e < 7 ? 190 : 82];
    },
    null,
  );
  dan(m, n, () => mo);
  // kiếm: chém tới (3), trượt dọc vai xuống (4), văng ra (5); sương lan từ mũi về chuôi
  const K = [null, null, null, [73, 60, 2.45], [80, 88, 1.95], [88, 98, 1.2]][k];
  if (K) {
    const [x, y, g] = K;
    m.kiem(x, y, g, 48, 3, {
      sang: 0xf0f4f8,
      giua: 0xffffff,
      toi: 0x8c98ac,
      chan: 0xc89c40,
      chuoi: 0x6c2c2c,
    });
    const dai = [12, 25, 35][k - 3];
    for (let i = 0; i < dai; i += 2) {
      const [a, b] = doi(x, y, g + PI, i);
      const e = bam(i, 6) > 0.5 ? 1 : -1;
      net(m, [[a, b], doi(a, b, g + PI / 2, e * (4 + bam(i, 7) * 3))], (t) => 1.7 * (1 - t) + 0.4, [
        [0.4, 0xffffff, 255],
        [0, 0x7cc8f0, 240],
      ]);
    }
    if (k < 5) {
      const [vx, vy] = k === 3 ? [70, 66] : [73, 86];
      for (let i = 0; i < 9; i++) {
        const h = -1.5 + i * 0.36;
        net(m, [doi(vx, vy, h, 4), doi(vx, vy, h, 9 + bam(i, k) * 8)], (t) => 1.3 * (1 - t) + 0.3, [
          [0.4, 0xffffff, 255],
          [0, 0x8cd4f8, 235],
        ]);
      }
    }
  }
  // mảnh băng rơi khi lớp da tan
  if (k >= 5)
    for (let i = 0; i < 16; i++) {
      const s = i % 2 ? 1 : -1;
      const x = cx + s * (14 + bam(i, 1) * 14 + (k - 5) * 4);
      const y = dat - 46 + bam(i, 2) * 34 + (k - 5) ** 2 * 5;
      if (y < dat + 4)
        mang(
          m,
          [
            [x, y - 3.4, 1],
            [x + 2.6, y, 1],
            [x, y + 3, 1],
            [x - 2, y, 1],
          ],
          0xd8f4ff,
          0x5cacdc,
          245 * mo,
        );
    }
  return m;
}

/** HU-98 Hàn Phách Tỏa Âm: MA NIỆM (đốm lửa tím có sừng) cháy trong tay, nổ thành trận SƯƠNG ÂM cuộn đầu xoáy toả quạt; đầu sương hoá mũi băng cắm tua tủa. */
function hanPhachToaAm(k) {
  const m = new Man(104, 168);
  const [nx, ny] = [8, 84];
  const mo = [1, 1, 1, 1, 1, 0.95, 0.65, 0.36][k];
  const r = [0, 24, 46, 66, 76, 80, 84, 86][k];
  const GOC = 0.86;
  if (k >= 1) {
    // thân sương: đặc ở đầu, loãng về gốc, có vân chảy
    m.to((x, y) => {
      const d = hypot(x - nx, y - ny);
      const g = atan2(y - ny, x - nx);
      if (d > r - 4 || abs(g) > GOC * (0.94 + nhieu(d / 9, k, 3) * 0.1)) return null;
      const v = nhieu(d / 13 - k * 0.7, g * 6, 5) * 0.65 + nhieu(d / 5 - k, g * 14, 6) * 0.35;
      const nen = d / r;
      if (v < 0.36 + (k >= 5 ? (k - 4) * 0.11 : 0) + (1 - nen) * 0.12) return null;
      return [
        v > 0.62 ? 0xeafaff : v > 0.5 ? 0xa8d4f0 : 0x7484c8,
        (k <= 5 ? 56 + nen * 62 : 70 + nen * 135) * mo,
      ];
    });
    // bờ sương ở mặt trước: nhiều cụm to nhỏ GỘP LIỀN một khối (viền chỉ ở mép ngoài), bốn cụm lớn có vòng xoáy
    if (k <= 5) {
      const lon = min(1, 0.42 + r / 130);
      const cum = Array.from({ length: 19 }, (_, i) => {
        const hang = i < 9 ? 0 : 1; // hàng ngoài 9 cụm, hàng trong 10 cụm lấp khe
        const g = hang ? ((i - 9) / 4.5 - 1) * GOC * 0.96 : (i / 4 - 1) * GOC * 0.9;
        const to = hang ? 6 + bam(i, 2) * 4 : i % 2 ? 13 + bam(i, 2) * 3 : 7.5 + bam(i, 2) * 3;
        return [
          ...doi(nx, ny, g, r - 9 - hang * (9 + bam(i, 5) * 6) * lon + (bam(i, 3) - 0.5) * 7 * lon),
          to * lon,
        ];
      });
      m.to((x, y) => {
        let [sau, u, v, q, id] = [-99, 0, 0, 1, 0];
        for (let i = 0; i < cum.length; i++) {
          const s = cum[i][2] - hypot(x - cum[i][0], y - cum[i][1]);
          if (s > sau) [sau, u, v, q, id] = [s, x - cum[i][0], y - cum[i][1], cum[i][2], i];
        }
        if (sau < 0) return null;
        if (sau < 1.2) return [0x48649c, 240 * mo];
        const d = q - sau;
        if (id < 9 && id % 2) {
          const xoay = (atan2(v, u) + d * 0.5 + k * 0.8 + id + 40) % TAU;
          if (xoay < 0.8 && d > 1.5 && d < q * 0.78) return [0x7c74c4, 235 * mo];
        }
        const sang = (-v * 0.8 + u * 0.35) / q + (nhieu(x / 5, y / 5, 8) - 0.5) * 0.5;
        return [sang > 0.25 ? 0xffffff : sang > -0.3 ? 0xd4eefc : 0x9cc4e8, 245 * mo];
      });
    }
    // mũi băng cắm ra từ mặt sương
    if (k >= 3)
      for (let i = 0; i < 13; i++) {
        const g = (i / 6 - 1) * GOC * 0.96;
        const L = (9 + bam(i, 4) * 10) * [0, 0, 0, 0.55, 1, 1, 0.9, 0.7][k];
        const goc = min(r - 6, 70 + bam(i, 8) * 5);
        const [a, b] = [doi(nx, ny, g - 0.05, goc), doi(nx, ny, g + 0.05, goc)];
        if (k >= 6 && bam(i, k) < 0.35 * (k - 5)) continue;
        mang(
          m,
          [
            [...a, 1],
            [...doi(nx, ny, g, min(94, goc + L)), 1],
            [...b, 1],
          ],
          (_x, y) => (y < (a[1] + b[1]) / 2 ? 0xffffff : 0x8cd0f4),
          0x346cac,
          250 * mo,
        );
      }
  }
  // ma niệm: đốm lửa tím hai sừng, mắt trắng; cháy to rồi vỡ
  if (k <= 2) {
    const [x, y, c] = [
      [22, 84, 1],
      [20, 84, 1.25],
      [17, 84, 0.7],
    ][k];
    const n = new Man(m.w, m.h);
    mang(
      n,
      [
        [x, y + 11 * c],
        [x + 9 * c, y + 5 * c],
        [x + 8 * c, y - 5 * c],
        [x + 11 * c, y - 16 * c, 1],
        [x + 3 * c, y - 9 * c],
        [x, y - 13 * c],
        [x - 3 * c, y - 9 * c],
        [x - 11 * c, y - 16 * c, 1],
        [x - 8 * c, y - 5 * c],
        [x - 9 * c, y + 5 * c],
      ],
      (_u, v, e) => (e < 2.6 ? 0xa84ce0 : v > y + 3 ? 0x7428b0 : 0x481878),
      0x200838,
    );
    for (const s of [-1, 1]) {
      n.phu(x + s * 3.4 * c, y - 1, 0xffffff);
      n.phu(x + s * 3.4 * c + s, y - 2, 0xc4f0ff);
    }
    net(
      n,
      [
        [x - 3 * c, y + 4 * c],
        [x, y + 5.5 * c],
        [x + 3 * c, y + 4 * c],
      ],
      () => 0.8,
      [[0, 0xc4f0ff, 255]],
    );
    dan(m, n, () => (k === 2 ? 0.55 : 1));
    for (let i = 0; i < 7; i++)
      m.sao(x - 9 + bam(i, k) * 20, y - 14 - bam(i, 7) * 14, 1, 0xb868f0, 0xf0d4ff, 240);
  }
  for (let i = 0; i < k * 4; i++) {
    const [x, y] = doi(nx, ny, (bam(i, 21) * 2 - 1) * GOC * 0.85, 14 + bam(i, 22) * max(4, r - 18));
    m.sao(x, y, bam(i, 23) > 0.75 ? 2 : 1, 0x9cdcf8, 0xffffff, 235 * mo);
  }
  return m;
}

/** HU-99 Hàn Tỏa Câu Hồn: XÍCH BĂNG có móc phóng ra, quấn ba vòng quanh người trúng rồi siết; màng sương trong bò từ chân lên, HỒN bị móc kéo lìa về phía mình; xích giòn vỡ. */
function hanToaCauHon(k) {
  const m = new Man(116, 124);
  const [nx, ny] = [6, 66];
  const mo = [1, 1, 1, 1, 1, 1, 0.8, 0.4][k];
  const [hx, hy] = [80, 66];
  // KHÔNG vẽ thân kẻ trúng: mục tiêu thật (quái hay người) phải hiện qua. Chỉ phủ màng sương trong, bò từ chân lên, mép đóng tinh thể.
  const rxQuan = [0, 0, 19, 19, 16, 16, 16, 16][k];
  const vongs = [0, 0, 1, 3, 3, 3, 0, 0][k];
  const Y = [12, -2, 24];
  const mangSuong = (x, a) => {
    const lanh = [0, 0, 0.2, 0.48, 0.8, 1, 1, 1][k];
    const [rx, ry, cy] = [17, 37, hy + 1];
    const dinh = cy + ry - lanh * ry * 2;
    m.to((u, v) => {
      const d = hypot((u - x) / rx, (v - cy) / ry);
      const bo = dinh + (nhieu(u / 3.5, 3, 2) - 0.5) * 10;
      if (d > 0.86 + nhieu(u / 3, v / 3, 6) * 0.3 || v < bo) return null;
      const hoa = nhieu(u / 3.2, v / 4.5, 5) * 0.65 + nhieu(u / 1.6, v / 1.6, 9) * 0.35;
      if (v < bo + 2.5 && lanh < 1) return [0xe8fbff, 150 * a];
      return hoa > 0.6 ? [0xe8fbff, 135 * a] : [0x90d0f8, 58 * a];
    });
    // nhũ băng rủ từ các vòng xích
    if (vongs === 3)
      for (let i = 0; i < 12; i++) {
        const g = ((i % 4) + 0.6) * (PI / 4.4);
        const p = [x + cos(g) * rxQuan, hy + Y[i % 3] + sin(g) * 5 + 2];
        net(
          m,
          [p, [p[0], p[1] + (3 + bam(i, 14) * 5) * lanh]],
          (t) => 1.5 * (1 - t) + 0.3,
          [
            [0.4, 0xffffff, 250],
            [0, 0x7cc8f4, 235],
          ],
          a,
        );
      }
  };
  /** Hồn mờ trong suốt: đầu tròn, thân khói thuôn dần xuống. */
  const hon = (x, y, a) => {
    const n = new Man(m.w, m.h);
    const mau = (_u, _v, e) => (e < 2.6 ? [0xe4f6ff, 200] : [0xb0dcff, 95]);
    const vien = 0x7cb8f0;
    const than = [
      [x - 6, y - 13],
      [x + 6, y - 13],
      [x + 13, y - 3],
      [x + 15, y + 12],
      [x + 9, y + 14],
      [x + 8, y + 32, 1],
      [x - 8, y + 32, 1],
      [x - 9, y + 14],
      [x - 15, y + 12],
      [x - 13, y - 3],
    ];
    const dau = [
      [x, y - 32],
      [x + 9, y - 27],
      [x + 9, y - 17],
      [x, y - 11],
      [x - 9, y - 17],
      [x - 9, y - 27],
    ];
    mang(n, than, mau, vien);
    mang(n, dau, mau, vien);
    for (const q of [-1, 1]) for (const e of [0, 1]) n.phu(x + q * 3.5, y - 22 + e, 0x2c5c9c);
    n.do(new Truong(m.w, m.h).cham(x, y - 15.5, 2, 1), [[0, 0x2c5c9c, 255]]);
    dan(m, n, (_u, v) => a * kep((y + 30 - v) / 26));
  };
  // xích: mắt xích xen kẽ (vòng nằm / vòng nghiêng) rải đều theo độ dài
  const xich = (ds, a, b0 = 0) => {
    let [du, i] = [b0, 0];
    for (let q = 1; q < ds.length; q++) {
      const [p0, p1] = [ds[q - 1], ds[q]];
      const L = hypot(p1[0] - p0[0], p1[1] - p0[1]);
      du += L;
      while (du >= 6.4) {
        du -= 6.4;
        i++;
        const g = atan2(p1[1] - p0[1], p1[0] - p0[0]);
        const [x, y] = [p1[0] - cos(g) * du, p1[1] - sin(g) * du];
        if (i % 2) {
          const vong = Array.from({ length: 19 }, (_, j) => {
            const [u, v] = [cos((j / 18) * TAU) * 4.6, sin((j / 18) * TAU) * 2.7];
            return [x + u * cos(g) - v * sin(g), y + u * sin(g) + v * cos(g)];
          });
          net(m, vong, () => 1.9, [[0, 0x1c4884, 255]], a);
          net(m, vong, () => 1, [[0, 0xbceaff, 255]], a);
        } else {
          net(m, [doi(x, y, g, -4), doi(x, y, g, 4)], () => 1.9, [[0, 0x1c4884, 255]], a);
          net(m, [doi(x, y, g, -3.4), doi(x, y, g, 3.4)], () => 1, [[0, 0xffffff, 255]], a);
        }
      }
    }
  };
  const moc = (x, y, g) => {
    const ds = [
      doi(x, y, g, -4),
      doi(x, y, g, 5),
      ...Array.from({ length: 16 }, (_, i) => {
        const [u, v] = [5 + sin(i * 0.25) * 8, 8 - cos(i * 0.25) * 8];
        return [x + u * cos(g) - v * sin(g), y + u * sin(g) + v * cos(g)];
      }),
    ];
    net(m, ds, (t) => 3.1 - t * 1.6, [[0, 0x1c4884, 255]]);
    net(m, ds, (t) => 2.1 - t * 1.6, [
      [0.4, 0xffffff, 255],
      [0, 0x94d8f8, 255],
    ]);
  };
  const keo = [0, 0, 0, 0, 0, 1, 0, 0][k] * 3;
  const rx = rxQuan;
  if (k >= 2) {
    // nửa vòng sau (mờ), màng sương, rồi nửa vòng trước: lòng vòng quấn để trống
    for (let i = 0; i < vongs; i++) xich(cung(hx - keo, hy + Y[i], rx, 5, PI, TAU), 0.55 * mo);
    mangSuong(hx - keo, mo * (k >= 6 ? 0.8 : 1));
    for (let i = 0; i < vongs; i++) xich(cung(hx - keo, hy + Y[i], rx, 5, 0, PI), mo, 3);
  }
  if (k <= 5) {
    const xa = [34, 60, hx - rx, hx - rx, hx - rx, hx - rx - keo][k];
    const vong = [7, 5, 4, 3, 0, 0][k];
    const ds = cong(
      [nx, ny + 6],
      [nx + (xa - nx) * 0.3, ny + 6 - vong * 2.6],
      [nx + (xa - nx) * 0.7, ny + 6 + vong * 3],
      [xa, ny + 10],
    );
    xich(ds, 1);
    if (k <= 1) moc(xa + 2, ny + 10, 0);
  }
  // hồn bị móc lìa khỏi xác, trôi về phía người dùng
  if (k >= 4 && k <= 6) {
    const x = hx - [0, 0, 0, 0, 13, 36, 45][k];
    const y = hy - [0, 0, 0, 0, 11, 24, 28][k]; // hồn nhẹ, vừa bị kéo vừa bốc lên
    hon(x, y, [0, 0, 0, 0, 0.75, 0.95, 0.5][k]);
    if (k < 6) {
      xich(cong([x - 16, ny + 8], [x - 19, y + 12], [x - 5, y + 2]), 1); // nhánh xích nối từ dây chính lên móc
      moc(x - 3, y + 3, 0.25);
    }
  }
  // siết: tia lạnh; vỡ: mắt xích gãy văng ra
  if (k === 4)
    for (let i = 0; i < 12; i++) {
      const g = (i / 12) * TAU;
      net(
        m,
        gay(doi(hx, hy + 8, g, 23), doi(hx, hy + 8, g, 29 + bam(i, 2) * 4), 3, 1.5, i),
        (t) => 1.3 * (1 - t) + 0.4,
        [
          [0.4, 0xffffff, 255],
          [0, 0x7cc8f4, 230],
        ],
      );
    }
  if (k >= 6)
    for (let i = 0; i < 24; i++) {
      const g = bam(i, 1) * TAU;
      const d = 8 + bam(i, 2) * 16 + (k - 6) * 9;
      const t =
        i < 9
          ? [14 + i * 6, ny + 8 + (k - 6) * 14 + bam(i, 3) * 8]
          : doi(hx, hy + 10 + (k - 6) * 9, g, d);
      if (t[0] > 110 || t[1] > 118) continue;
      const h = bam(i, 4) * PI;
      net(m, cung(t[0], t[1], 3.6, 2.6, h, h + 3.6, 14), () => 1.6, [[0, 0x1c4884, 255]], mo);
      net(m, cung(t[0], t[1], 3.6, 2.6, h, h + 3.6, 14), () => 0.85, [[0, 0xcceeff, 255]], mo);
    }
  // hơi lạnh dưới chân
  if (k >= 3)
    m.to((x, y) => {
      const d = hypot((x - hx) / 28, (y - hy - 36) / 6);
      return d < 1 && nhieu(x / 6 - k, y / 3, 9) > 0.35 + d * 0.25
        ? [0xd4f2ff, 170 * mo * em(1.1, 0.4, d)]
        : null;
    });
  return m;
}

const NGAY = "2026-12-25";
export const HU_NHAP_MON = {
  "HU-94": {
    w: 108,
    h: 128,
    so_khung: 8,
    ngay: NGAY,
    neo: [54, 114],
    ve: amHanQuyet,
    ten: "Âm Hàn Quyết (Băng, self)",
    chu_thich:
      "Âm Hàn Quyết (Băng, self): VẼ RIÊNG: đôi cá băng một trắng một chàm đuổi nhau bơi vòng quanh người từ chân lên, mặt nước dưới chân kết sương",
  },
  "HU-95": {
    w: 128,
    h: 120,
    so_khung: 8,
    ngay: NGAY,
    neo: [64, 106],
    ve: nguPhongQuyet,
    ten: "Ngự Phong Quyết (Phong, self)",
    chu_thich:
      "Ngự Phong Quyết (Phong, self): VẼ RIÊNG: chiếc lá lớn theo gió lượn tới đỡ dưới gót rồi nâng lên, gió cuộn vòng đẩy lưng, lá rã thành đàn lá con",
  },
  "HU-96": {
    w: 116,
    h: 132,
    so_khung: 8,
    ngay: NGAY,
    neo: [54, 118],
    ve: phongNguyetQuyet,
    ten: "Phong Nguyệt Quyết (Phong, self)",
    chu_thich:
      "Phong Nguyệt Quyết (Phong, self): VẼ RIÊNG: vầng trăng tròn dần sau lưng, bình rượu men ngọc nghiêng rót ánh trăng xuống chân, hoa mai theo gió",
  },
  "HU-97": {
    w: 116,
    h: 116,
    so_khung: 8,
    ngay: NGAY,
    neo: [50, 104],
    ve: bangCoHoThe,
    ten: "Băng Cơ Hộ Thể (Băng, self)",
    chu_thich:
      "Băng Cơ Hộ Thể (Băng, self): VẼ RIÊNG: ngọn lửa giữa ngực lụi thành khói, da băng ghép mảnh phủ từ ngực ra; kiếm chém trượt, lưỡi kiếm đóng sương",
  },
  "HU-98": {
    w: 104,
    h: 168,
    so_khung: 8,
    ngay: NGAY,
    neo: [8, 84],
    ve: hanPhachToaAm,
    ten: "Hàn Phách Tỏa Âm (Băng, cone)",
    chu_thich:
      "Hàn Phách Tỏa Âm (Băng, cone): VẼ RIÊNG: ma niệm hai sừng cháy trong tay, nổ thành trận sương âm cuộn đầu toả quạt, mặt sương cắm tua tủa mũi băng",
  },
  "HU-99": {
    w: 116,
    h: 124,
    so_khung: 8,
    ngay: NGAY,
    neo: [6, 66],
    ve: hanToaCauHon,
    ten: "Hàn Tỏa Câu Hồn (Băng, cone)",
    chu_thich:
      "Hàn Tỏa Câu Hồn (Băng, cone): VẼ RIÊNG: xích băng có móc phóng ra quấn ba vòng rồi siết, màng sương trong suốt bò từ chân lên, hồn mờ bị móc lìa ra",
  },
};
