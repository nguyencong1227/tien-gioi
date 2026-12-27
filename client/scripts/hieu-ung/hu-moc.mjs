// HIỆU ỨNG RIÊNG TỪNG CHIÊU, HỆ MỘC (QUYET_DINH_M3 mục 96.2, #2380). Quy ước như `hu-kim.mjs`: mỗi chiêu một hàm vẽ, một bố cục, một nhịp,
// một bảng màu, lấy ý từ tên và mô tả chiêu trong `shared/`; cỡ khung theo TẦM THẬT (1 điểm ảnh = 1 px thế giới), `neo` = chỗ người dùng, hướng PHẢI.
import { TRIEN_XA_MOI } from "./hu-rong-ran.mjs";
import { bam, cong, em, kep, Man, nhieu, Truong } from "./but.mjs";

const { PI, cos, sin, hypot, atan2, max, min, floor, abs } = Math;
const doi = (x, y, g, r) => [x + cos(g) * r, y + sin(g) * r];
/** Một nét thuôn đổ thẳng ra màn. */
const net = (m, ds, rong, bac, mo = 1, gia = undefined) => {
  if (ds.length > 1 && mo > 0) m.do(new Truong(m.w, m.h).net(ds, rong, gia), bac, mo);
};
/** Phiến lá: cuống tại (x, y), hướng `g`, dài `L`, nửa rộng `r`; `M` = [mặt sáng, mặt tối, gân]. */
function la(m, x, y, g, L, r, M, a = 255) {
  for (let u = 0; u <= L; u += 0.6) {
    const e = r * sin(PI * (u / L) ** 0.75);
    for (let n = -e; n <= e; n += 0.6)
      m.phu(
        x + cos(g) * u - sin(g) * n,
        y + sin(g) * u + cos(g) * n,
        abs(n) < 0.4 && e > 1 ? M[2] : n < 0 ? M[0] : M[1],
        a,
      );
  }
}

/** HU-10 Thanh Tùng Phi Châm: cành tùng rung ở tay, từng loạt LÁ KIM bay ghim dọc đường, nhựa xanh bám lại rồi nhỏ giọt. */
function thanhTungPhiCham(k) {
  const m = new Man(256, 64);
  const [ox, oy] = [6, 32];
  const K = { l: 0xf2ffd8, s: 0xa8e070, g: 0x4c9c48, t: 0x1c5434, v: 0x0c2c24 };
  const N = { l: 0xe8fff4, s: 0x7cf0c0, g: 0x2cb890, t: 0x0c6c60 };
  // cành tùng: cành nâu ngắn, ba chùm lá kim toả, bật ra ở khung 0-2
  if (k < 4) {
    const mo = [1, 1, 0.7, 0.3][k];
    const bat = [0, 5, 3, 1][k];
    net(
      m,
      cong([ox, oy + 9], [ox + 8, oy + 3], [ox + 24 + bat, oy - 5]),
      (t) => 2 - t,
      [
        [0.5, 0xa87448, 255],
        [0, 0x4c2c1c, 255],
      ],
      mo,
    );
    for (const [q, r] of [
      [0.35, 11],
      [0.7, 13],
      [1, 15],
    ])
      for (let i = 0; i < 13; i++) {
        const g = -PI * 0.95 + (i / 12) * PI * 1.5 + bam(i, r) * 0.2;
        const goc = [ox + (18 + bat) * q + 4, oy + 7 - 12 * q];
        net(
          m,
          [goc, doi(...goc, g, r * (0.7 + bam(i, r, 2) * 0.4))],
          () => 0.75,
          [[0, i % 3 ? K.g : K.s, 255]],
          mo,
        );
      }
  }
  // 34 lá kim, ba loạt; mỗi lá có đích riêng, tới nơi thì ghim lại (nghiêng) và nhựa loang
  for (let i = 0; i < 34; i++) {
    const lo = i % 3;
    const dich = 64 + ((i * 47) % 174) + bam(i, 5) * 8;
    const y0 = oy + (bam(i, 6) - 0.5) * 22;
    const di = (k - 0.35 - lo * 0.7) * 92 + bam(i, 7) * 26;
    if (di < 10) continue;
    const toi = di >= dich - ox;
    const x = toi ? dich : ox + di;
    const g = toi ? 0.45 + (bam(i, 8) - 0.5) * 0.7 : (bam(i, 9) - 0.5) * 0.12;
    const cu = max(0, (di - dich + ox) / 92); // số khung đã ghim
    const mo = kep(1.25 - cu * 0.24) * (k === 6 ? 0.45 : 1);
    const L = 17 + bam(i, 10) * 6;
    if (!toi)
      net(
        m,
        [
          [x - L - 26, y0],
          [x - L, y0],
        ],
        (t) => 0.8 * t,
        [[0, K.s, 110]],
      );
    else {
      // nhựa: vũng bám loang, hai giọt chảy xuống
      const r = min(6.5, 2 + cu * 1.8);
      const T = new Truong(m.w, m.h).cham(x, y0, r, 1).cham(x - r * 0.7, y0 + 1.6, r * 0.6, 0.9);
      T.net(
        [
          [x, y0],
          [x + 0.6, y0 + min(9, cu * 3.4)],
        ],
        (t) => 1.5 - t * 0.4,
      );
      m.do(
        T,
        [
          [0.72, N.s, 235],
          [0.3, N.g, 210],
          [0, N.t, 170],
        ],
        mo,
      );
      m.phu(x - 1.5, y0 - 1.5, N.l, 255 * mo);
    }
    const duoi = doi(x, y0, g + PI, L);
    net(m, [duoi, [x, y0]], (t) => 1.5 - t * 0.75, [[0, K.v, 255]], mo);
    net(
      m,
      [doi(...duoi, g, 1), [x, y0 - 0.4]],
      () => 0.76,
      [
        [0.5, i % 4 ? K.s : K.l, 255],
        [0, K.g, 255],
      ],
      mo,
    );
    if (toi && cu < 0.55) m.sao(x, y0, 3, K.s, K.l);
  }
  return m;
}

/** HU-11 Triền Xà Tỏa Hầu: cánh tay hoá RẮN LỤC uốn ra, quấn ba vòng quanh cổ địch, siết hẹp lại rồi tróc vảy tan. */
function trienXaToaHau(k) {
  const m = new Man(112, 144);
  const [ox, oy] = [4, 72];
  const R = { v: 0x0c2414, t: 0x1c6430, g: 0x3cb048, s: 0x9cec60, b: 0xf0f4b0 };
  const cx = 72;
  const cy = 70;
  const siet = [21, 21, 21, 20, 14.5, 12, 12, 12][k];
  const lac = sin(k * 1.7) * 3;
  // đường thân: tay uốn sóng -> ba vòng quấn từ dưới lên -> đầu ngóc
  const ds = [];
  for (let i = 0; i <= 180; i++) {
    const t = i / 180;
    ds.push([
      ox + (cx - siet - ox) * t,
      oy + sin(t * PI * 2.2 + k * 0.9) * 13 * sin(PI * t) + t * 9,
      1,
    ]);
  }
  for (let i = 1; i <= 640; i++) {
    const g = PI - (i / 640) * PI * 5.3;
    ds.push([
      cx + cos(g) * siet,
      cy + 11 - (i / 640) * 24 + sin(g) * siet * 0.36,
      sin(g) > 0 ? 2 : 0,
    ]);
  }
  const cuoi = ds.at(-1);
  for (let i = 1; i <= 78; i++) {
    const t = i / 78;
    ds.push([cuoi[0] - t * 7 + sin(t * 3) * 6, cuoi[1] - t * 17 + lac * t, 2]);
  }
  const n = floor(ds.length * [0.16, 0.3, 0.62, 1, 1, 1, 1, 1][k]);
  const mo = [1, 1, 1, 1, 1, 1, 0.55, 0][k];
  const doan = ds.slice(0, n);
  const ro = k === 6 ? 0.5 : 0; // tróc vảy
  const day = (i) => 6.2 * min(1, 0.72 + i / 270) * (i > n - 48 ? 0.62 + ((n - i) / 48) * 0.38 : 1);
  if (mo)
    for (const lop of [0, 1, 2])
      for (const vien of [1, 0])
        for (let i = 1; i < n; i++) {
          const [x, y, l] = doan[i];
          if (l !== lop) continue;
          const g = atan2(y - doan[i - 1][1], x - doan[i - 1][0]);
          const r = day(i) + vien;
          for (let e = -r; e <= r; e += 0.5) {
            const px = x - sin(g) * e;
            const py = y + cos(g) * e;
            if (ro && nhieu(px / 3, py / 3, 4) < ro) continue;
            const u = e / r;
            const thoi = abs(((i / 42) % 1) - 0.5) * 2 + abs(u + 0.15) * 1.1;
            const c = vien
              ? R.v
              : u > 0.55
                ? R.b
                : thoi < 0.62
                  ? R.t
                  : u < -0.25 && u > -0.75
                    ? R.s
                    : R.g;
            m.phu(px, py, l === 0 && !vien ? (c === R.s ? R.g : R.t) : c, 255 * mo);
          }
        }
  // đầu rắn: tam giác dẹt, mắt vàng, lưỡi chẻ
  if (mo && k < 7) {
    const [x, y] = doan.at(-1);
    const g = k < 2 ? atan2(y - doan.at(-24)[1], x - doan.at(-24)[0]) : k === 2 ? -0.4 : 0.25;
    const P = (u, e) => [x + cos(g) * u - sin(g) * e, y + sin(g) * u + cos(g) * e];
    const ha = k === 4 || k === 1 ? 1 : 0;
    for (const [them, dau] of [
      [1, true],
      [0, false],
    ])
      for (let u = -5 - them; u <= 11 + them; u += 0.5) {
        const r = (u < 3 ? 5 + (u + 5) * 0.32 : 7.6 - (u - 3) * 0.56) + them;
        for (let e = -r; e <= r; e += 0.5) {
          if (ha && u > 3 && abs(e - 0.8) < (u - 3) * 0.3) {
            if (!dau) m.phu(...P(u, e), 0xb02c40, 255 * mo);
            continue;
          }
          m.phu(...P(u, e), dau ? R.v : e > r * 0.45 ? R.b : e < -r * 0.3 ? R.s : R.g, 255 * mo);
        }
      }
    for (const e of [-3.6, 1.2]) {
      m.phu(...P(3, e), 0xffe840, 255 * mo);
      m.phu(...P(4, e), 0xffe840, 255 * mo);
      m.phu(...P(4, e + 0.8), 0x200808, 255 * mo);
    }
    if (k % 2 === 0 || k === 3)
      for (const c of [-0.5, 0.5])
        net(m, [P(11, 0), P(15, 0), P(19, c * 6)], () => 0.75, [[0, 0xe83858, 255]], mo);
  }
  // lực siết: ba cặp nét cong ép vào hai bên cổ + chớp ở khung 4
  if (k === 4 || k === 5)
    for (const h of [-1, 1])
      for (let i = 0; i < 3; i++) {
        const x = cx + h * (siet + 13 + (k - 4) * 3);
        const y = cy - 12 + i * 11;
        net(
          m,
          [
            [x + h * 11, y - 3],
            [x, y],
            [x + h * 11, y + 3],
          ],
          (t) => 1.7 * sin(PI * t) + 0.5,
          [
            [0.4, 0xfbffe0, 255],
            [0, R.s, 230],
          ],
          k === 5 ? 0.7 : 1,
        );
      }
  // vảy tróc rơi
  if (k >= 5)
    for (let i = 0; i < [16, 34, 26][k - 5]; i++) {
      const [x0, y0] = ds[floor(bam(i, 51) * (ds.length - 1))];
      const x = x0 + (bam(i, 52) - 0.5) * 10 * (k - 4);
      const y = y0 + bam(i, 53) * 11 * (k - 5);
      const c = [R.g, R.s, R.t][i % 3];
      for (const [a, b] of [
        [0, 0],
        [1, 0],
        [0, 1],
        [1, 1],
        [0, 2],
      ])
        m.phu(x + a, y + b, b === 2 ? R.t : c, k === 7 ? 150 : 235);
    }
  return m;
}

/** HU-12 Hắc Sa Chưởng: cát sắt đen cuộn lại đúc thành BÀN TAY dựng, in xuống, vân tay rỉ độc lục, rồi rã ra từng dòng cát. */
function hacSaChuong(k) {
  const m = new Man(112, 152);
  const [ox, oy] = [4, 76];
  const S = [0x08080c, 0x16161e, 0x2a2a36, 0x484856, 0x7c7c8c];
  const D = { l: 0xf0ffb0, s: 0xa8f040, g: 0x4ca01c, t: 0x1c4c10 };
  const cx = [26, 38, 52, 64, 64, 64, 64, 64][k];
  const co = [0.5, 0.74, 0.92, 1.03, 1, 1, 1, 1][k];
  const tay = (T, them = 0) => {
    const P = (a, b) => [cx + a * co, oy + b * co];
    T.net([P(-3, 24), P(0, 10)], () => (13 + them) * co).net(
      [P(1, 16), P(1, 2)],
      () => (15 + them) * co,
    );
    for (const [x0, x1, y1, r] of [
      [-11, -23, -27, 4.6],
      [-4, -8, -40, 4.9],
      [5, 10, -37, 4.8],
      [12, 26, -24, 4.2],
    ])
      T.net([P(x0, -4), P(x1, y1)], (t) => (r + them) * co * (1 - t * 0.16));
    T.net([P(-9, 16), P(-23, 9), P(-32, -2)], (t) => (6 + them) * co * (1 - t * 0.25));
    return T;
  };
  // vòi cát từ tay người cuốn ra
  if (k < 4)
    for (let i = 0; i < 240; i++) {
      const t = (i * 0.618034) % 1;
      const x = ox + 4 + t * (cx - ox);
      const y = oy + sin(t * 7 + k * 1.6 + (i % 3) * 2.1) * (4 + t * 15) + (bam(i, 2) - 0.5) * 5;
      m.phu(x, y, S[1 + (i % 4)], 240);
      m.phu(x + 1, y, S[i % 3], 200);
    }
  // ấn độc: quầng lục viền quanh bàn tay sau cú in
  const ra = [0, 0, 0, 0, 0.12, 0.36, 0.62, 0.86][k];
  if (k >= 3 && k < 7) {
    const V = tay(new Truong(m.w, m.h), 3.4);
    V.nhan((x, y) => (nhieu(x / 5, y / 5, 7) > ra * 0.8 ? 1 : 0));
    m.do(
      V,
      [
        [0.12, D.g, 210],
        [0, D.t, 160],
      ],
      [1, 0.95, 0.75, 0.45][k - 3],
    );
  }
  // bàn tay cát: hạt lấm tấm sáng tối theo băm
  const T = tay(new Truong(m.w, m.h));
  m.to((x, y) => {
    const f = T.f[floor(y) * m.w + floor(x)];
    if (f <= 0) return null;
    if (k < 2 && bam(floor(x), floor(y), k) < 0.34 - k * 0.2) return null;
    if (ra && nhieu(x / 6, y / 4, 11) * 0.8 + bam(floor(x), floor(y), 3) * 0.2 < ra) return null;
    const h = bam(floor(x), floor(y), 9);
    const l = f * 2.2 + h * 1.7 - (x - cx) * 0.02 - (y - oy) * 0.012;
    return [S[floor(kep(l, 0, 4.99))], k === 7 ? 170 : 255];
  });
  // đường chỉ tay rỉ độc sáng lên
  if (k >= 3 && k < 7) {
    const P = (a, b) => [cx + a * co, oy + b * co];
    const bac = [
      [0.5, k === 3 ? D.l : D.s, 255],
      [0, D.g, 235],
    ];
    const mo = [1, 1, 0.85, 0.5][k - 3];
    net(m, cong(P(-13, 4), P(-2, 8), P(14, 2)), (t) => 1.5 * sin(PI * t) + 0.5, bac, mo);
    net(m, cong(P(-12, 9), P(4, 10), P(9, 26)), (t) => 1.6 * sin(PI * t) + 0.5, bac, mo);
    net(m, cong(P(-14, 5), P(-8, 14), P(-5, 28)), (t) => 1.5 * sin(PI * t) + 0.5, bac, mo);
    for (const [a, b] of [
      [-23, -25],
      [-8, -37],
      [10, -34],
      [26, -21],
      [-31, -1],
    ])
      m.sao(...P(a, b), 2, D.s, D.l, 255 * mo);
  }
  // chấn động lúc in: vòng nét ngắn
  if (k === 3)
    for (let i = 0; i < 18; i++) {
      const g = (i / 18) * PI * 2 + 0.1;
      const e = 1 - 0.28 * abs(cos(g));
      net(
        m,
        [doi(cx, oy - 2, g, 50 * e), doi(cx, oy - 2, g, (58 + bam(i, 4) * 10) * e)],
        (t) => 1.8 * (1 - t),
        [
          [0.4, D.s, 255],
          [0, S[2], 255],
        ],
      );
    }
  // cát chảy: từng dòng rơi thẳng
  if (k >= 4)
    for (let i = 0; i < 26; i++) {
      const x = cx - 28 + bam(i, 14) * 54;
      const y0 = oy - 20 + bam(i, 15) * 46;
      const L = (k - 3) * (5 + bam(i, 16) * 7);
      for (let j = 0; j < L; j++)
        if (bam(i, j, k) > 0.4)
          m.phu(
            x + (bam(j, i) > 0.8 ? 1 : 0),
            min(146 - (i % 7), y0 + j + (k - 4) * 9),
            S[1 + ((i + j) % 4)],
            k === 7 ? 130 : 235,
          );
    }
  return m;
}

/** HU-13 Thiềm Tô Liệu Thương: CÓC linh ngồi dưới chân phồng má, phun hai dải nhựa trắng xoắn quanh người; chỗ bôi xèo khói cam rồi liền da. */
function thiemToLieuThuong(k) {
  const m = new Man(88, 108);
  const [ox, oy] = [44, 84];
  const C = { v: 0x241c10, t: 0x4c4420, g: 0x847c34, s: 0xbcb858, b: 0xe8e0a0 };
  const T = { l: 0xffffff, s: 0xf0f4e0, g: 0xc8d4b4, t: 0x8c9c80 };
  const len = [0, 0.12, 0.42, 0.78, 1, 1, 1, 1][k];
  const tan = [0, 0, 0, 0, 0, 0.3, 0.55, 0.8][k];
  // hai dải nhựa xoắn ngược nhau quanh người, nửa sau nhạt
  for (const truoc of [false, true])
    for (const b of [0, 1])
      if (len) {
        const F = new Truong(m.w, m.h);
        for (let i = 0; i <= 150 * len; i++) {
          const t = i / 150;
          const g = b * PI + t * PI * 3.2 + k * 0.25;
          if (sin(g) > 0 !== truoc) continue;
          F.cham(
            ox + cos(g) * (27 - t * 5),
            oy - 2 - t * 66 + sin(g) * 5,
            3.4 - t * 1.1 + sin(i * 0.5) * 0.5,
            1,
          );
        }
        F.nhan((x, y) => (nhieu(x / 4, y / 4, 3) >= tan ? 1 : 0));
        m.do(
          F,
          [
            [0.8, T.l, 250],
            [0.45, T.s, 245],
            [0.2, T.g, 240],
            [0, truoc ? T.t : T.g, truoc ? 230 : 150],
          ],
          truoc ? 1 : 0.55,
        );
      }
  // chỗ nhựa chạm vết thương: xèo cam, khói mảnh
  if (k >= 3 && k < 7)
    for (let i = 0; i < 5; i++) {
      const x = ox + [-15, 14, -11, 17, 3][i];
      const y = oy - [48, 38, 24, 56, 62][i];
      const nay = (k + i) % 3;
      m.sao(x, y, 2 + nay, nay ? 0xff9a3c : 0xffd078, 0xfff4d0, [255, 255, 200, 130][k - 3]);
      net(
        m,
        cong([x, y - 2], [x + 4, y - 6 - nay * 2], [x - 3, y - 12 - nay * 3]),
        (t) => 1.1 * (1 - t) + 0.3,
        [[0, 0xffe0c0, 150]],
      );
    }
  // da liền: chấm lục lấp lánh bay lên ở cuối chiêu
  if (k >= 4)
    for (let i = 0; i < 12; i++) {
      const y = oy - 8 - ((bam(i, 5) * 58 + (k - 4) * 7) % 66);
      m.sao(ox + (bam(i, 6) - 0.5) * 52, y, i % 3 ? 1 : 2, 0x7ce878, 0xe8ffd8, k === 7 ? 170 : 240);
    }
  // con cóc: thân bè, hai mắt lồi, má phồng theo nhịp, mụn cóc rỉ nhựa
  const mo = [0.75, 1, 1, 1, 1, 0.9, 0.5, 0.15][k];
  const ma = [0, 1, 0.35, 1, 0.35, 0.7, 0, 0][k];
  const cy = oy + 9;
  const F = new Truong(m.w, m.h);
  for (const h of [-1, 1]) {
    F.cham(ox + h * 14, cy + 5, 7.5, 1); // đùi
    F.net(
      [
        [ox + h * 9, cy + 6],
        [ox + h * 13, cy + 11],
        [ox + h * 18, cy + 11],
      ],
      () => 2.2,
    );
    F.cham(ox + h * 8, cy - 9, 5, 1); // mắt lồi
    if (ma) F.cham(ox + h * 10, cy + 2, 6 + ma * 4, 1);
  }
  F.net(
    [
      [ox - 7, cy],
      [ox + 7, cy],
    ],
    () => 10.5,
  );
  m.to((x, y) => {
    const f = F.f[floor(y) * m.w + floor(x)];
    if (f <= 0) return null;
    const mun = bam(floor(x / 3), floor(y / 3), 6) > 0.83 && y < cy + 3;
    const l = f * 0.9 - (y - cy) * 0.035 - (x - ox) * 0.012;
    const c =
      f < 0.16
        ? C.v
        : mun
          ? T.s
          : y > cy + 4 && abs(x - ox) < 9
            ? C.b
            : l > 0.95
              ? C.s
              : l > 0.5
                ? C.g
                : C.t;
    return [c, 255 * mo];
  });
  for (const h of [-1, 1]) {
    for (let a = -2; a <= 2; a++)
      for (let b = -2; b <= 1; b++)
        if (abs(a) + abs(b) < 4)
          m.phu(ox + h * 8 + a, cy - 9 + b, abs(a) < 2 && b === -1 ? 0x180c08 : 0xffc838, 255 * mo);
    for (let i = 0; i < 3; i++) m.phu(ox + h * (17 + i * 2 - 2), cy + 12, C.b, 255 * mo);
  }
  net(m, cong([ox - 9, cy - 1], [ox, cy + 3], [ox + 9, cy - 1]), () => 0.8, [[0, C.v, 255]], mo);
  return m;
}

/** HU-14 Đoạn Trường Chỉ: ngón tay điểm ra sợi khí độc lục tím XOẮN như ruột, thắt nút dần rồi ĐỨT đôi, hai đầu quăn lại; hoa cỏ ngón vàng rụng. */
function doanTruongChi(k) {
  const m = new Man(256, 64);
  const [ox, oy] = [6, 32];
  const X = { l: 0xf4ffd0, s: 0xb8f048, g: 0x58b028, t: 0x245c20 };
  const T = { s: 0xe078e8, g: 0x9838b0, t: 0x481860 };
  const dau = [34, 128, 240, 240, 240, 240, 240][k];
  const xoan = [0, 0.15, 0.4, 0.8, 1, 1, 1][k];
  const dut = [0, 0, 0, 0, 0, 1, 2][k];
  const mo = [1, 1, 1, 1, 1, 0.9, 0.45][k];
  // bàn tay điểm: ngón trỏ duỗi, đốm tinh cỏ nén ở đầu ngón
  if (k < 3) {
    const a = [1, 0.8, 0.35][k];
    net(
      m,
      [
        [ox - 2, oy + 3],
        [ox + 9, oy + 1],
      ],
      () => 5.4,
      [
        [0.3, 0xc8e8a0, 230],
        [0, X.t, 230],
      ],
      a,
    );
    net(
      m,
      [
        [ox + 8, oy],
        [ox + 23, oy],
      ],
      (t) => 2.8 - t,
      [
        [0.35, 0xe8ffc8, 240],
        [0, X.t, 240],
      ],
      a,
    );
    net(
      m,
      [
        [ox + 7, oy + 5],
        [ox + 13, oy + 7],
        [ox + 8, oy + 8],
      ],
      () => 2,
      [
        [0.3, 0xc8e8a0, 230],
        [0, X.t, 230],
      ],
      a,
    );
    if (k === 0)
      for (let i = 0; i < 10; i++) {
        const g = (i / 10) * PI * 2;
        net(m, [doi(ox + 27, oy, g, 6), doi(ox + 27, oy, g + 0.5, 14)], (t) => 1.3 * (1 - t), [
          [0, i % 2 ? X.s : T.s, 230],
        ]);
      }
  }
  // hai sợi xoắn ngược pha; biên độ phình thành khúc ruột theo từng nút thắt
  const bien = (x) => {
    const u = (x - 30) / 42;
    const khuc = abs(sin(PI * u)) ** (1 - xoan * 0.45);
    return (1.4 + xoan * 13 * khuc) * em(26, 50, x) * em(248, 226, x);
  };
  const soi = (pha, B, r) => {
    const doan = [];
    for (let x = ox + 24; x <= dau; x += 1) {
      if (dut && abs(x - 142) < 14 + dut * 12) continue;
      doan.push([x, oy + sin((x / 42) * PI * 2 * (1 + xoan * 0.5) + pha + k * 0.8) * bien(x)]);
    }
    const cat = dut ? doan.findIndex(([x]) => x > 142) : doan.length;
    for (const ds of [doan.slice(0, cat), doan.slice(cat)])
      if (ds.length > 3) {
        const F = new Truong(m.w, m.h).net(ds, () => r);
        if (k === 6) F.nhan((x, y) => (nhieu(x / 5, y / 4, 2) > 0.52 ? 1 : 0));
        m.do(F, B, mo);
      }
  };
  soi(
    PI,
    [
      [0.85, T.s, 255],
      [0.3, T.g, 255],
      [0, T.t, 255],
    ],
    2.1,
  );
  soi(
    0,
    [
      [0.92, X.l, 255],
      [0.66, X.s, 255],
      [0.25, X.g, 255],
      [0, X.t, 255],
    ],
    2.5,
  );
  // nút thắt: vòng siết sáng ở chỗ hai sợi chụm
  if (k >= 3 && k < 6)
    for (let i = 1; i <= 5; i++) {
      const x = 30 + i * 42;
      if (x > 236 || (dut && abs(x - 142) < 30)) continue;
      for (const e of [-3, 0, 3])
        net(
          m,
          [
            [x + e, oy - 5],
            [x + e + 1.4, oy],
            [x + e, oy + 5],
          ],
          () => 1.1,
          [
            [0.4, X.l, 255],
            [0, T.g, 255],
          ],
        );
      if (k === 4) m.sao(x, oy, 4, T.s, X.l);
    }
  // chỗ đứt: hai đầu quăn ốc + giọt độc bắn
  if (dut) {
    for (const h of [-1, 1]) {
      const [cx, cy] = [142 + h * (22 + dut * 12), oy - h * 3];
      net(
        m,
        Array.from({ length: 40 }, (_, i) =>
          doi(cx, cy, (i / 40) * PI * 3.4 * h + (h < 0 ? 0 : PI), 9 * (1 - i / 46)),
        ),
        (t) => 2.4 * (1 - t * 0.6),
        [
          [0.45, X.s, 255],
          [0, X.t, 255],
        ],
        mo,
      );
    }
    for (let i = 0; i < 20; i++) {
      const g = bam(i, 61) * PI * 2;
      const r = (dut * 9 + 3) * (0.4 + bam(i, 62));
      const [x, y] = doi(142, oy, g, r);
      m.phu(x, y, i % 2 ? X.s : T.s, 255 * mo);
      m.phu(x + 1, y, i % 2 ? X.g : T.g, 255 * mo);
    }
  }
  // hoa cỏ ngón: năm cánh vàng nhỏ, lác đác dọc đường
  if (k >= 1)
    for (let i = 0; i < 9; i++) {
      const x = 44 + i * 23 + bam(i, 63) * 8;
      if (x > dau) continue;
      const y = oy + (i % 2 ? 1 : -1) * (14 + bam(i, 64) * 6) + (k - 2) * 1.2;
      if (y < 5 || y > 58) continue;
      for (let c = 0; c < 5; c++) {
        const [a, b] = doi(x, y, (c / 5) * PI * 2 + i + k * 0.3, 2.3);
        m.phu(a, b, 0xffd838, 250 * mo);
        m.phu(...doi(x, y, (c / 5) * PI * 2 + i + k * 0.3, 3.2), 0xe8a020, 220 * mo);
      }
      m.phu(x, y, 0x8c4c10, 255 * mo);
    }
  return m;
}

/** HU-15 Khô Mộc Phùng Xuân: hai CÀNH KHÔ xám vươn từ đất khép thành vòm quanh người, vỏ nứt, đâm chồi, nở hoa hồng phấn, rồi cánh rụng. */
function khoMocPhungXuan(k) {
  const m = new Man(112, 116);
  const [ox, oy] = [56, 98];
  const G =
    k < 4 ? { v: 0x2c2624, t: 0x5c5048, s: 0x9c8c7c } : { v: 0x2c1c14, t: 0x744c30, s: 0xb88858 };
  const moc = [0.3, 0.7, 1, 1, 1, 1, 1, 1, 1][k];
  const no = [0, 0, 0, 0.2, 0.55, 1, 1, 0.7, 0.3][k];
  const mo = [1, 1, 1, 1, 1, 1, 0.9, 0.55, 0.18][k];
  // sinh khí: đốm lục non bay lên trong vòm
  if (k >= 3)
    for (let i = 0; i < 14; i++) {
      const y = oy - 4 - ((bam(i, 71) * 62 + k * 9) % 66);
      m.sao(ox + (bam(i, 72) - 0.5) * 46, y, 1 + (i % 3 === 0), 0xa8f070, 0xf4ffd8, 235 * mo);
    }
  const nhanh = [];
  for (const h of [-1, 1]) {
    const than = cong(
      [ox + h * 30, oy + 4],
      [ox + h * 47, oy - 34],
      [ox + h * 38, oy - 78],
      [ox + h * 5, oy - 84 - h * 3],
      80,
    );
    nhanh.push([than, 4.6, 1.2, 0]);
    for (const [t0, g, L] of [
      [0.24, -PI / 2 + h * 0.75, 15],
      [0.42, -PI / 2 + h * 0.95, 14],
      [0.5, -PI / 2 - h * 0.7, 13],
      [0.66, -PI / 2 + h * 0.4, 14],
      [0.8, -PI / 2 - h * 0.1, 11],
    ]) {
      const a = than[floor(80 * t0)];
      const b = doi(...a, g, L * 0.55);
      nhanh.push([[a, b, doi(...b, g - h * 0.5, L * 0.5)], 2.2, 0.8, t0]);
    }
  }
  for (const [ds, r0, r1, t0] of nhanh) {
    const q = kep((moc - t0 * 0.8) / (1 - t0 * 0.8));
    const doan = ds.length > 3 ? ds.slice(0, floor(ds.length * q)) : q > 0.6 ? ds : [];
    if (doan.length < 2) continue;
    net(m, doan, (t) => r0 + (r1 - r0) * t + 0.9, [[0, G.v, 255]], mo);
    net(m, doan, (t) => r0 + (r1 - r0) * t, [[0, G.t, 255]], mo);
    net(
      m,
      doan.map(([x, y]) => [x - 1, y - 0.6]),
      (t) => (r0 + (r1 - r0) * t) * 0.45,
      [[0, G.s, 255]],
      mo,
    );
    // vỏ nứt
    if (r0 > 3)
      for (let i = 4; i < doan.length - 6; i += 7)
        m.phu(doan[i][0] + (i % 3) - 1, doan[i][1], G.v, 255 * mo);
  }
  // chồi, lá non rồi hoa năm cánh ở đầu cành và dọc thân
  if (no) {
    const cho = nhanh.flatMap(([ds], i) =>
      (ds.length > 3 ? [ds[34], ds[50], ds[64], ds[78]] : [ds[2], ds[1]]).map((p, j) => [
        ...p,
        i * 5 + j,
      ]),
    );
    for (const [x, y, i] of cho) {
      if (bam(i, 81) > 0.25 + no * 0.9) continue;
      const g = bam(i, 82) * PI * 2;
      la(m, x, y, g, 3 + no * 5, 1 + no * 1.3, [0xc8f470, 0x68b838, 0x3c7c24], 255 * mo);
      if (no < 0.5 || i % 3 === 0) continue;
      const r = 1.6 + no * 2.2;
      for (let c = 0; c < 5; c++) {
        const [a, b] = doi(x, y, (c / 5) * PI * 2 + g, r);
        const H = new Truong(m.w, m.h).cham(a, b, r * 0.95, 1);
        m.do(
          H,
          [
            [0.5, 0xfff0f4, 255],
            [0.15, 0xffb0c8, 255],
            [0, 0xe07098, 255],
          ],
          mo,
        );
      }
      m.phu(x, y, 0xffe060, 255 * mo);
      m.phu(x + 1, y, 0xe09830, 255 * mo);
    }
  }
  // cánh hoa rơi
  if (k >= 5)
    for (let i = 0; i < 26; i++) {
      const y = 16 + bam(i, 91) * 50 + (k - 5) * (7 + bam(i, 92) * 5);
      const x = 8 + bam(i, 93) * 86 + sin(k + i) * 4;
      if (y > 106) continue;
      m.phu(x, y, 0xffc0d4, k === 8 ? 190 : 250);
      m.phu(x + 1, y + (i % 2), i % 3 ? 0xffe4ec : 0xe888a8, k === 8 ? 150 : 240);
    }
  // cỏ non quanh gốc
  if (k >= 2)
    for (let i = 0; i < 16; i++) {
      const x = ox - 38 + i * 5 + bam(i, 95) * 3;
      const c = (2 + bam(i, 96) * 4) * min(1, (k - 1) / 3);
      net(
        m,
        [
          [x, oy + 6],
          [x + (bam(i, 97) - 0.5) * 4, oy + 6 - c],
        ],
        () => 0.8,
        [[0, i % 2 ? 0x8cd848 : 0x4c9c30, 255]],
        mo,
      );
    }
  return m;
}

/** HU-16 Mạn Đà Hoa Vũ: phất ống TAY ÁO lụa, vạt hoa mạn đà la trắng (loa năm cánh nhọn) bung quạt, cánh rơi như tuyết, hương tím nhạt. */
function manDaHoaVu(k) {
  const m = new Man(116, 192);
  const [ox, oy] = [6, 96];
  const H = { l: 0xffffff, s: 0xf0ecff, g: 0xc4b8ec, t: 0x7c6cb4, v: 0x44346c };
  const A = 1.1;
  // hương: làn tím mỏng lan theo quạt
  const lan = [0, 34, 62, 82, 92, 96, 98, 98][k];
  if (k)
    m.to((x, y) => {
      const r = hypot(x - ox, y - oy);
      const g = atan2(y - oy, x - ox);
      if (r > lan || r < 14 || abs(g) > A - 0.04) return null;
      const n = nhieu(x / 13 - k * 0.5, y / 9, 2) * 0.7 + nhieu(x / 5, y / 5, 8) * 0.3;
      const nguong = [0, 0.44, 0.42, 0.42, 0.46, 0.52, 0.6, 0.7][k];
      return n > nguong ? [n > nguong + 0.14 ? 0xe4c0ff : 0xb88cf0, 105] : null;
    });
  // tay áo: dải lụa rộng quét từ trên xuống, gấp nếp
  if (k < 4) {
    const g1 = [-0.95, -0.1, 0.75, 1][k];
    const mo = [1, 1, 0.75, 0.3][k];
    for (let i = 0; i < 9; i++) {
      const g = g1 - i * 0.075 * (k ? 1 : 0.6);
      const L = 40 + sin(i * 1.1) * 5 - i * 1.2;
      net(
        m,
        cong([ox, oy], doi(ox, oy, g - 0.45, L * 0.55), doi(ox, oy, g, L)),
        (t) => 1.2 + 3.6 * t,
        [
          [0.5, i % 3 === 0 ? H.g : H.l, 245],
          [0.2, H.s, 240],
          [0, H.t, 220],
        ],
        mo,
      );
    }
    net(
      m,
      Array.from({ length: 9 }, (_, i) =>
        doi(ox, oy, g1 - i * 0.075 * (k ? 1 : 0.6), 41 + sin(i * 1.1) * 5 - i * 1.2),
      ),
      () => 1.4,
      [[0, 0x60a870, 255]],
      mo,
    );
  }
  // hoa: loa năm thuỳ có mũi nhọn, họng lục, gân tím; bay ra rồi xoay chậm lại, nhỏ dần khi tàn
  const hoa = (x, y, r, g, a) => {
    for (let j = floor(y - r); j <= y + r; j++)
      for (let i = floor(x - r); i <= x + r; i++) {
        const dx = i + 0.5 - x;
        const dy = j + 0.5 - y;
        const d = hypot(dx, dy) / r;
        const w = ((((atan2(dy, dx) - g) / (PI * 0.4)) % 1) + 1) % 1; // 0 = mũi cánh
        const e = min(w, 1 - w) * 2; // 0 mũi .. 1 khe
        const bien = 0.62 + 0.38 * (1 - e) ** 2.4;
        if (d > bien) continue;
        const c =
          d > bien - 0.16
            ? H.g
            : d < 0.17
              ? 0x4c9850
              : d < 0.3
                ? 0xc0e8a0
                : e < 0.16
                  ? H.g
                  : e > 0.8
                    ? H.t
                    : e < 0.5
                      ? H.l
                      : H.s;
        m.phu(i, j, c, a);
      }
  };
  for (let i = 0; i < 15; i++) {
    const g = -A * 0.88 + (((i * 7) % 15) * (A * 1.76)) / 14;
    const nay = [0, 0, 0, 0.4, 0.8, 1.1, 1.3, 1.5][k] * (i % 3);
    const r =
      min(1, (k - 0.5 - (i % 3) * 0.5) / 2.6) *
      [46, 88, 64, 78, 40, 94, 56, 84, 70, 48, 92, 60, 80, 38, 72][i];
    if (r < 12) continue;
    const [x, y] = doi(ox, oy, g * (0.9 + bam(i, 34) * 0.1), r);
    const co = (8 + ((i * 5) % 7) * 0.95) * [0, 0.6, 0.85, 1, 1, 1, 0.8, 0.5][k];
    hoa(
      min(x, 99),
      kep(y + nay * 2, 18, 174),
      co,
      i + k * 0.35,
      [0, 255, 255, 255, 255, 255, 190, 80][k],
    );
  }
  // cánh rời như tuyết
  for (let i = 0; i < [0, 8, 30, 52, 60, 56, 44, 28][k]; i++) {
    const g = (bam(i, 41) - 0.5) * 2 * A;
    const r = 16 + bam(i, 42) * min(lan, 90);
    const x = ox + cos(g) * r + sin(k + i) * 2;
    const y = oy + sin(g) * r + max(0, k - 3) * bam(i, 43) * 7;
    if (x > 110 || y > 184 || y < 5) continue;
    const a = k === 7 ? 130 : 245;
    m.phu(x, y, H.l, a);
    m.phu(x + 1, y + (i % 2), i % 3 ? H.s : H.g, a);
    if (i % 2) m.phu(x + 2, y, H.t, a * 0.8);
  }
  return m;
}

/** HU-17 Mê Hồn Hương: ba làn KHÓI HƯƠNG hồng uốn lượn, đầu cuộn xoắn ốc như mây; bông hợp hoan (chùm tơ hồng) nở trong khói. */
function meHonHuong(k) {
  const m = new Man(116, 164);
  const [ox, oy] = [6, 82];
  const P = { l: 0xfff4f0, s: 0xffc8d8, g: 0xf07ca8, t: 0xa84890, v: 0x5c2c70 };
  const di = [0.18, 0.45, 0.75, 1, 1, 1, 1, 1][k];
  const tan = [0, 0, 0, 0, 0.12, 0.34, 0.54, 0.7][k];
  const mo = [1, 1, 1, 1, 0.95, 0.85, 0.65, 0.4][k];
  const ro = (x, y) => (nhieu(x / 6 - k * 0.4, y / 5, 13) >= tan ? 1 : 0);
  [
    [-0.72, 1, 80, 13],
    [0.02, -1, 74, 11],
    [0.74, 1, 80, 13],
  ].forEach(([g, h, L, R], j) => {
    const T = doi(ox, oy, g, L * 0.98);
    const ds = [];
    for (let i = 0; i <= 70; i++) {
      const t = i / 70;
      const [x, y] = doi(ox, oy, g, L * t);
      const e = sin(t * PI * 2.1 + k * 0.5 + j) * 11 * sin(PI * t) * h;
      ds.push([x - sin(g) * e, y + cos(g) * e]);
    }
    // đầu cuộn xoắn ốc hai vòng
    const tam = [min(T[0], 98) - 2, T[1] - h * R * 0.6];
    const g0 = atan2(ds.at(-1)[1] - tam[1], ds.at(-1)[0] - tam[0]);
    const r0 = hypot(ds.at(-1)[1] - tam[1], ds.at(-1)[0] - tam[0]);
    for (let i = 1; i <= 80; i++)
      ds.push(
        doi(
          ...tam,
          g0 - h * (i / 80) * PI * 3.6,
          (r0 + (R - r0) * em(0, 0.2, i / 80)) * (1 - (i / 80) * 0.82),
        ),
      );
    const doan = ds.slice(0, floor(ds.length * di));
    const F = new Truong(m.w, m.h).net(
      doan,
      (t) => 2.2 + 5 * sin(PI * min(1, t * 1.15)) ** 0.8 * (1 - t * 0.45),
    );
    m.do(
      F.nhan(ro),
      [
        [0.9, P.l, 215],
        [0.66, P.s, 200],
        [0.36, P.g, 170],
        [0, P.t, 105],
      ],
      mo,
    );
  });
  // bông hợp hoan: chùm tơ toả nửa vòng, gốc trắng ngọn hồng, đầu tơ chấm vàng
  [
    [40, 82, 0.4],
    [58, 40, 0],
    [60, 124, 0.2],
    [86, 82, 0.6],
    [34, 56, 0.8],
    [36, 110, 0.7],
  ].forEach(([x, y, tre], j) => {
    const no = kep((k - 1 - tre * 2) / 2.4);
    if (!no || (k === 7 && j % 2)) return;
    const r = 13 * no;
    const y1 = y - max(0, k - 4) * 1.5;
    const a = kep(1.15 - tan * 0.95);
    la(m, x, y1, PI / 2 + 0.7, 9, 1.8, [0x9cd868, 0x4c9048, 0x2c6030], 255 * a);
    la(m, x, y1, PI / 2 - 0.7, 9, 1.8, [0x9cd868, 0x4c9048, 0x2c6030], 255 * a);
    for (let i = 0; i < 25; i++) {
      const g = -PI - 0.25 + (i / 24) * (PI + 0.5);
      const L = r * (0.82 + bam(i, j, 21) * 0.26);
      const b = doi(x, y1, g + sin(k + i) * 0.05, L);
      net(
        m,
        [[x, y1], b],
        () => 0.76,
        [
          [0.6, P.g, 255],
          [0.3, P.s, 255],
          [0, P.l, 255],
        ],
        a,
        (t) => 0.2 + t * 0.8,
      );
      m.phu(...b, 0xffe48c, 255 * a);
    }
    m.phu(x, y1, 0xffffff, 255 * a);
  });
  // phấn hương lơ lửng
  for (let i = 0; i < [4, 10, 18, 24, 26, 24, 18, 10][k]; i++) {
    const g = (bam(i, 25) - 0.5) * 1.8;
    const [x, y] = doi(ox, oy, g, 18 + bam(i, 26) * 78 * di);
    m.sao(min(108, x), y - k * 1.2, i % 4 ? 0 : 2, P.s, i % 2 ? 0xffe8a0 : P.l, 240 * mo);
  }
  return m;
}

/** HU-18 Độc Đằng Phục: lá khô phủ mầm độc; dẫm phải thì đất nứt, bảy DÂY LEO gai bật dậy quất vào giữa, siết thành lồng, rồi héo. */
function docDangPhuc(k) {
  const m = new Man(176, 176);
  const [cx, cy] = [88, 88];
  const D =
    k < 7
      ? { v: 0x14240c, t: 0x2c5c1c, g: 0x5c9c2c, s: 0xb0e058 }
      : { v: 0x20180c, t: 0x544420, g: 0x847034, s: 0xb8a464 };
  const L = [
    [0xc88c44, 0x8c5424, 0x4c2c14],
    [0xa87038, 0x6c401c, 0x3c2010],
    [0xd8a858, 0x9c6c30, 0x543418],
  ];
  const mo = [1, 1, 1, 1, 1, 1, 1, 0.7, 0.24][k];
  // bật dậy: tầm vươn và độ cụp của dây
  const vuon = [0, 0, 0.4, 0.85, 1, 1, 1, 0.95, 0.85][k];
  const cup = [0, 0, 0, 0.15, 0.6, 1, 1, 0.9, 0.7][k];
  // đất nứt toả từ tâm
  if (k >= 1 && k < 8)
    for (let i = 0; i < 9; i++) {
      const g = (i / 9) * PI * 2 + 0.2;
      const R = [0, 16, 46, 66, 70, 70, 66, 50][k];
      const ds = [[cx, cy]];
      for (let j = 1; j <= 7; j++)
        ds.push(doi(cx, cy, g + (bam(i, j, 2) - 0.5) * 0.36, (R * j) / 7));
      net(
        m,
        ds,
        (t) => 2.6 * (1 - t) + 0.5,
        [
          [0.4, k > 1 && k < 7 ? 0x8cd038 : 0x1c140c, 235],
          [0, 0x1c140c, 220],
        ],
        mo,
      );
    }
  // lá khô: phủ kín ở khung 0, rung ở khung 1, bị hất tung ra vành ngoài
  const hat = [0, 0.05, 0.4, 0.8, 1, 1.08, 1.12, 1.14, 1.15][k];
  for (let i = 0; i < 54; i++) {
    const g = i * 2.4;
    const r0 = 4 + Math.sqrt(i / 54) * 34;
    const r = r0 + hat * (22 + bam(i, 3) * 16);
    const cao = sin(PI * kep(hat)) * (8 + bam(i, 4) * 16);
    const [x, y] = doi(cx, cy, g + hat * 0.2, r);
    la(
      m,
      x,
      y - cao,
      bam(i, 5) * 6.3 + k * (k < 2 ? 0.12 : 0.5) * (k > 5 ? 0.2 : 1),
      9 + bam(i, 6) * 4,
      2.9,
      L[i % 3],
      255 * mo * (k === 8 ? 0.7 : 1),
    );
  }
  // mầm độc nhú giữa lá
  if (k < 2) {
    m.sao(cx, cy, 3 + k * 3, 0x98e040, 0xf4ffc0);
    for (const h of [-1, 1])
      la(m, cx, cy, -PI / 2 + h * (0.9 - k * 0.3), 8 + k * 4, 2.4, [D.s, D.g, D.v]);
  }
  // dây leo: thân cong, gai hai bên, lá độc; đầu dây cụp ngược vào tâm
  if (k >= 2)
    for (let i = 0; i < 7; i++) {
      const g = (i / 7) * PI * 2 + 0.2 + sin(i * 3) * 0.1;
      const R = (66 + bam(i, 7) * 9) * vuon;
      const h = 1; // mọi dây cụp cùng chiều: chong chóng siết vào tâm
      const goc = doi(cx, cy, g, 9);
      const khuyu = doi(cx, cy, g + h * 0.22, R * 0.85);
      const ngoai = doi(cx, cy, g + h * (0.3 + cup * 0.45), R * 1.02);
      const dau = doi(cx, cy, g + h * (0.35 + cup * 1.15), R * (1 - cup * 0.68));
      const ds = cong(goc, khuyu, ngoai, dau, 60);
      net(m, ds, (t) => 4.8 - t * 3.2, [[0, D.v, 255]], mo);
      net(
        m,
        ds,
        (t) => 3.7 - t * 2.8,
        [
          [0.45, D.g, 255],
          [0, D.t, 255],
        ],
        mo,
      );
      net(
        m,
        ds.map(([x, y]) => [x - 0.9, y - 1.1]),
        (t) => 1.6 - t,
        [[0, D.s, 255]],
        mo,
      );
      for (let j = 7; j < 58; j += vuon < 0.6 ? 16 : 6) {
        const [x, y] = ds[j];
        const w = atan2(ds[j + 1][1] - y, ds[j + 1][0] - x) + (j % 12 === 7 ? 1 : -1) * 1.9;
        net(
          m,
          [doi(x, y, w, 2.4), doi(x, y, w, 8 - j * 0.05)],
          (t) => 1.7 * (1 - t),
          [
            [0.3, 0xf0e8c0, 255],
            [0, D.v, 255],
          ],
          mo,
        );
        if (k >= 4 && j % 18 === 13) la(m, x, y, w + PI, 11, 3.6, [D.s, D.t, D.v], 255 * mo);
      }
    }
  // siết: giọt độc tím lục bắn ở tâm + vòng thắt
  if (k === 5 || k === 6)
    for (let i = 0; i < 22; i++) {
      const [x, y] = doi(cx, cy, bam(i, 8) * PI * 2, (6 + bam(i, 9) * 20) * (k - 4) ** 0.6);
      const F = new Truong(m.w, m.h).cham(x, y, 1.6 + bam(i, 10) * 2, 1);
      m.do(
        F,
        [
          [0.5, 0xf0c8ff, 255],
          [0.1, 0xb050d8, 255],
          [0, 0x5c2080, 255],
        ],
        k === 5 ? 1 : 0.75,
      );
    }
  if (k === 5)
    for (let i = 0; i < 10; i++) {
      const g = (i / 10) * PI * 2;
      net(m, [doi(cx, cy, g, 33), doi(cx, cy, g, 22)], (t) => 1.8 * t, [
        [0.4, 0xfaffd8, 255],
        [0, D.s, 240],
      ]);
    }
  return m;
}

/** Mã trang duyệt -> cỡ khung, số khung, neo, hàm vẽ, chú thích (hiện ở thẻ; tối đa 200 ký tự). */
export const HU_MOC = {
  "HU-10": {
    w: 256,
    h: 64,
    so_khung: 7,
    neo: [6, 32],
    ve: thanhTungPhiCham,
    chu_thich:
      "Thanh Tùng Phi Châm (Mộc, line): VẼ RIÊNG, 7 khung: cành tùng bật, ba loạt lá kim bay ghim dọc đường, nhựa xanh loang và nhỏ giọt",
  },
  "HU-11": {
    w: 112,
    h: 144,
    so_khung: 8,
    neo: [4, 72],
    dung: true,
    ve: trienXaToaHau,
    u: TRIEN_XA_MOI,
    chu_thich:
      "Triền Xà Tỏa Hầu (Mộc, cone): VẼ RIÊNG, 8 khung: cánh tay hoá rắn lục uốn ra, quấn ba vòng, siết hẹp lại, tróc vảy tan",
  },
  "HU-12": {
    w: 112,
    h: 152,
    so_khung: 8,
    neo: [4, 76],
    ve: hacSaChuong,
    chu_thich:
      "Hắc Sa Chưởng (Mộc, cone): VẼ RIÊNG, 8 khung: cát sắt đen đúc thành bàn tay, in xuống, chỉ tay rỉ độc lục, rã thành dòng cát",
  },
  "HU-13": {
    w: 88,
    h: 108,
    so_khung: 8,
    neo: [44, 84],
    ve: thiemToLieuThuong,
    chu_thich:
      "Thiềm Tô Liệu Thương (Mộc, self): VẼ RIÊNG, 8 khung: cóc linh phồng má phun hai dải nhựa trắng xoắn quanh người, xèo khói cam rồi liền da",
  },
  "HU-14": {
    w: 256,
    h: 64,
    so_khung: 7,
    neo: [6, 32],
    ve: doanTruongChi,
    chu_thich:
      "Đoạn Trường Chỉ (Mộc, line): VẼ RIÊNG, 7 khung: ngón tay điểm ra hai sợi khí độc xoắn như ruột, thắt nút rồi đứt đôi, hoa cỏ ngón vàng",
  },
  "HU-15": {
    w: 112,
    h: 116,
    so_khung: 9,
    neo: [56, 98],
    ve: khoMocPhungXuan,
    chu_thich:
      "Khô Mộc Phùng Xuân (Mộc, self): VẼ RIÊNG, 9 khung: hai cành khô khép vòm quanh người, đâm chồi, nở hoa hồng phấn, cánh rụng",
  },
  "HU-16": {
    w: 116,
    h: 192,
    so_khung: 8,
    neo: [6, 96],
    ve: manDaHoaVu,
    chu_thich:
      "Mạn Đà Hoa Vũ (Mộc, cone): VẼ RIÊNG, 8 khung: phất tay áo lụa, vạt hoa mạn đà la trắng bung quạt, cánh rơi như tuyết, hương tím nhạt",
  },
  "HU-17": {
    w: 116,
    h: 164,
    so_khung: 8,
    neo: [6, 82],
    ve: meHonHuong,
    chu_thich:
      "Mê Hồn Hương (Mộc, cone): VẼ RIÊNG, 8 khung: ba làn khói hương hồng uốn lượn cuộn đầu, bông hợp hoan tơ hồng nở trong khói",
  },
  "HU-18": {
    w: 176,
    h: 176,
    so_khung: 9,
    neo: [88, 88],
    pha: { lap: [0, 0] },
    ve: docDangPhuc,
    chu_thich:
      "Độc Đằng Phục (Mộc, trap): VẼ RIÊNG, 9 khung: lá khô phủ mầm độc, đất nứt, bảy dây leo gai bật dậy cụp vào giữa siết lại, rồi héo",
  },
};
