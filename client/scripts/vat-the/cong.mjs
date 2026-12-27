// CỔNG DỊCH CHUYỂN theo vùng (#2941 lô 1): sáu dáng cổng, mỗi dáng một chất liệu và một bóng dáng riêng, khung 104x112, neo ở chân cổng (52, 100).
// Xoáy ở giữa quay liên tục; phần đá / gỗ / băng đứng yên từng điểm để cổng không rung. Chỉ lên trang duyệt.
import { bam, cong, doi, mang, net, nhieu } from "../hieu-ung/but.mjs";
import { bac, bong, da, dom, khuc, lua, moi, N, TAU, vien, xoay } from "./vt-but.mjs";

const { PI, sin, cos, abs, max, min, floor, hypot, atan2 } = Math;
export const RONG = 104;
export const CAO = 112;
export const NEO = [52, 100];
const [X, Y] = NEO;
const VIEN = 0x1c1a22;

/** Tảng đá thấp ở chân cổng. */
function tang(n, x, y, r, C, hat) {
  mang(
    n,
    [
      [x - r, y + 1, 1],
      [x - r * 0.8, y - r * 0.5],
      [x - r * 0.1, y - r * 0.78, 1],
      [x + r * 0.75, y - r * 0.45],
      [x + r, y + 1, 1],
    ],
    (u, v) => da(C, 0.42 + (x - u) / (r * 3.4) + (y - v) / (r * 2.2), u, v, hat),
  );
}

/** VT-01: vòng nguyệt môn ghép từ mười hai khối đá, rêu phủ nửa trên, tám viên ngọc trên vành sáng đuổi nhau. */
function daReu(k) {
  const m = moi(RONG, CAO);
  bong(m, X, Y + 2, 42, 7);
  const [cy, R, r] = [55, 40, 28];
  xoay(m, X, cy, r + 1, r + 1, k, [0xf6fff0, 0xa8f0c4, 0x4cc09c, 0x20808c, 0x123c5c]);
  const DA = [0xd8d2ba, 0xb4ab92, 0x8c846f, 0x665f52, 0x474239];
  const REU = [0xb0cc6c, 0x7ca44c, 0x4e7c38];
  const n = moi(RONG, CAO);
  n.to((x, y) => {
    const d = hypot(x - X, y - cy);
    if (d > R || d < r) return null;
    const g = atan2(y - cy, x - X);
    const khoi = ((g / TAU) * 12 + 12.5) % 1;
    const mach = min(khoi, 1 - khoi) * (TAU / 12) * d;
    if (mach < 0.75) return [DA[4], 255];
    const q = (d - r) / (R - r);
    const nghieng = (-(cos(g) * 0.45) - sin(g) * 0.75) * (q > 0.62 ? 1 : q < 0.26 ? -1 : 0.25);
    const so = floor((g / TAU) * 12 + 12.5);
    const reu = nhieu(x / 5, y / 4, 11) + (cy - 14 - y) / 60;
    if (reu > 0.66 && q > 0.3) return [bac(REU, 0.5 + nghieng * 0.5), 255];
    return [da(DA, 0.52 + nghieng * 0.4 + (bam(so, 12) - 0.5) * 0.16, x, y, 13), 255];
  });
  // bệ hai bậc
  for (const [y0, w, h] of [
    [Y - 8, 26, 6],
    [Y - 3, 34, 6],
  ])
    n.to((x, y) =>
      abs(x - X) > w || y < y0 || y > y0 + h
        ? null
        : [
            y < y0 + 1.6
              ? DA[0]
              : abs(((x + (h + y0)) % 13) - 6) < 0.6
                ? DA[4]
                : da(DA, 0.45, x, y, 14),
            255,
          ],
    );
  tang(n, 13, Y + 2, 8, DA, 15);
  tang(n, 93, Y + 1, 6, DA, 16);
  vien(m, n, VIEN);
  // dây leo rủ từ vành trên
  for (const [x, L] of [
    [30, 15],
    [36, 9],
    [70, 12],
  ]) {
    const y0 = cy - Math.sqrt(max(0, (r + 3) ** 2 - (x - X) ** 2));
    const dua = sin((k / N) * TAU + x) * 1.3;
    net(m, cong([x, y0], [x, y0 + L / 2], [x + dua, y0 + L]), () => 0.8, [[0, REU[2], 255]]);
    for (let i = 1; i <= 3; i++)
      m.phu(x + (i % 2 ? 1 : -1) + (dua * i) / 3, y0 + (L * i) / 3, REU[0], 255);
  }
  for (let i = 0; i < 8; i++) {
    const [x, y] = doi(X, cy, (i / 8) * TAU + PI / 8, (R + r) / 2);
    const sang = i === k || i === (k + 4) % 8;
    m.sao(x, y, sang ? 2 : 1, sang ? 0xa8f0c4 : 0x3c9c84, sang ? 0xffffff : 0x9ce4c0);
  }
  dom(m, k, 7, X, Y - 6, 26, 62, 0x84e8b8, 0xf4fff0, 17);
  return m;
}

/** VT-02: hai thân cổ thụ bám rễ hai bên, ngọn quấn vào nhau thành vòm; nấm phát sáng, màn sương tím trong lòng cổng. */
function coThu(k) {
  const m = moi(RONG, CAO);
  bong(m, X, Y + 2, 44, 7);
  xoay(m, X, 62, 25, 34, k, [0xfff4ff, 0xd8b0f8, 0x9068d0, 0x50408c, 0x241c4c], 2, 11);
  const GO = [0xa88c68, 0x80664a, 0x5c4836, 0x403228, 0x2a221e];
  const n = moi(RONG, CAO);
  const vo = (t, e, x, y) => {
    const van = sin(e * 7 + nhieu(x / 9, y / 9, 21) * 9 + t * 3);
    return bac(
      GO,
      max(0.01, min(0.99, 0.5 - e * 0.36 + (van > 0.55 ? -0.2 : van < -0.6 ? 0.14 : 0))),
    );
  };
  // rễ
  for (const [a, b, c] of [
    [
      [20, 84],
      [12, 96],
      [3, 101],
    ],
    [
      [22, 86],
      [24, 98],
      [33, 104],
    ],
    [
      [84, 84],
      [92, 95],
      [101, 100],
    ],
    [
      [82, 86],
      [80, 98],
      [71, 104],
    ],
  ])
    khuc(n, cong(a, b, c, undefined, 24), (t) => 4.6 * (1 - t) + 1, vo);
  khuc(n, cong([85, 97], [97, 52], [84, 12], [42, 15], 60), (t) => 8 - t * 5.2, vo);
  khuc(n, cong([19, 97], [6, 54], [16, 8], [66, 9], 60), (t) => 8.6 - t * 6, vo);
  // nhánh con
  for (const [a, b, c] of [
    [
      [13, 46],
      [6, 38],
      [5, 27],
    ],
    [
      [92, 44],
      [99, 36],
      [98, 26],
    ],
    [
      [62, 9],
      [70, 5],
      [77, 7],
    ],
    [
      [34, 17],
      [30, 8],
      [33, 5],
    ],
  ])
    khuc(n, cong(a, b, c, undefined, 20), (t) => 2.6 * (1 - t) + 0.7, vo);
  vien(m, n, VIEN);
  // lá thưa bám ngọn
  const LA = [0x9cb468, 0x6c8c4c, 0x44643c];
  for (let i = 0; i < 40; i++) {
    const [gx, gy] = [
      [5, 27],
      [98, 26],
      [77, 7],
      [33, 4],
      [54, 10],
    ][i % 5];
    const [x, y] = [gx + (bam(i, 22) - 0.5) * 17, gy + (bam(i, 23) - 0.4) * 10];
    if (x < 4 || x > RONG - 5 || y < 4) continue;
    mang(
      m,
      [
        [x - 2.6, y, 1],
        [x, y - 1.6],
        [x + 2.6, y + 0.6, 1],
        [x, y + 1.7],
      ],
      LA[i % 3],
    );
  }
  // nấm sáng nhấp nháy trên thân
  for (const [i, [x, y]] of [
    [10, 72],
    [15, 60],
    [93, 68],
    [90, 80],
    [22, 90],
  ].entries()) {
    const s = 0.5 + 0.5 * sin((k / N) * TAU + i * 1.7);
    m.to((u, v) => {
      const d = hypot(u - x, (v - y) * 1.3);
      return d < 6 && d > 3 ? [0xc090f8, 20 + 50 * s] : null;
    });
    mang(
      m,
      [
        [x - 3.4, y + 0.6, 1],
        [x, y - 3],
        [x + 3.4, y + 0.6, 1],
      ],
      s > 0.5 ? 0xf0d4ff : 0xc8a0f0,
    );
    net(
      m,
      [
        [x, y + 1],
        [x, y + 3],
      ],
      () => 0.8,
      [[0, 0xe8dcec, 255]],
    );
  }
  dom(m, k, 8, X, Y - 4, 30, 60, 0xb890f0, 0xfff4ff, 24);
  return m;
}

/** VT-03: vòm tinh thể băng mọc toả ra, mỗi tinh thể hai mặt sáng / tối; ánh lấp lánh chạy dọc vòm, hơi lạnh bò sát đất. */
function bangTinh(k) {
  const m = moi(RONG, CAO);
  bong(m, X, Y + 2, 43, 7, 70);
  xoay(m, X, 63, 24, 34, k, [0xffffff, 0xc8f4ff, 0x6cc4f0, 0x3078c4, 0x183c80], 6, 4);
  const BANG = [0xf4fdff, 0xc0ecfc, 0x84c4e8, 0x4c8cc4, 0x2c5c94];
  const n = moi(RONG, CAO);
  const G = Array.from({ length: 17 }, (_, i) => i).sort((a, b) => (a % 2) - (b % 2) || a - b);
  const dinh = [];
  for (const i of G) {
    const g = PI * (1.25 - (i / 16) * 1.5) * -1;
    const L = i % 2 ? 13 + bam(i, 31) * 5 : 20 + bam(i, 31) * 8 - abs(i - 8) * 0.7;
    const [bx, by] = [X + cos(g) * 23, 66 + sin(g) * 34];
    const huong = atan2(by - 74, (bx - X) * 1.5);
    const [tx, ty] = doi(bx, by, huong, min(L, by - 4));
    const r = i % 2 ? 4.2 : 6.2;
    const canh = (t, s) => [
      bx + (tx - bx) * t - sin(huong) * r * s,
      by + (ty - by) * t + cos(huong) * r * s,
      1,
    ];
    dinh.push([i, tx, ty]);
    const mot = moi(RONG, CAO);
    mang(
      mot,
      [canh(-0.28, 0.6), canh(0.62, 1), [tx, ty, 1], canh(0.62, -1), canh(-0.28, -0.6)],
      (u, v) => {
        const q = (-(u - bx) * sin(huong) + (v - by) * cos(huong)) / r;
        const t = ((u - bx) * cos(huong) + (v - by) * sin(huong)) / L;
        const trai = q * (cos(huong) >= 0 ? 1 : -1) < 0 === cos(huong) >= 0;
        if (abs(q) < 0.13) return BANG[0];
        return t > 0.62 ? (trai ? BANG[0] : BANG[2]) : trai ? BANG[1] : BANG[3];
      },
    );
    vien(n, mot, BANG[4]);
  }
  // gò tuyết ở chân
  for (const [x, r] of [
    [17, 13],
    [87, 13],
    [33, 8],
    [72, 8],
    [52, 13],
  ])
    mang(
      n,
      [
        [x - r, Y + 2, 1],
        [x - r * 0.6, Y - r * 0.4],
        [x + r * 0.1, Y - r * 0.6],
        [x + r * 0.7, Y - r * 0.3],
        [x + r, Y + 2, 1],
      ],
      (u, v) => (v < Y - r * 0.24 + (u - x) * 0.12 ? 0xffffff : v < Y ? 0xdceef8 : 0xa8c8e0),
    );
  vien(m, n, 0x1c3458);
  // ánh chạy dọc vòm
  for (const [i, x, y] of dinh)
    if (i % 8 === k && !(i % 2)) m.sao(x, y + 3, 3, 0xe8fcff, 0xffffff);
    else if (i % 8 === k) m.sao(x, y + 2, 2, 0xe8fcff, 0xffffff);
  // hơi lạnh trôi sát đất
  for (let i = 0; i < 6; i++) {
    const t = (i / 6 + k / N) % 1;
    const s = i % 2 ? 1 : -1;
    const x = X + s * (6 + t * 36);
    net(
      m,
      cong([x - 9, Y + 1 + (i % 3)], [x, Y - 2 + (i % 3)], [x + 9, Y + 1 + (i % 3)]),
      (q) => 1.7 * sin(PI * q),
      [[0, 0xe4f6ff, 150]],
      sin(PI * t),
    );
  }
  dom(m, k, 7, X, Y - 8, 30, 66, 0xb4e8fc, 0xffffff, 33);
  return m;
}

/** VT-04: hai trụ sa thạch chạm hoa văn khối, xà ngang vỡ ba mảnh LƠ LỬNG bập bềnh; cát vàng chảy từ khe xuống. */
function saThach(k) {
  const m = moi(RONG, CAO);
  bong(m, X, Y + 2, 44, 7);
  xoay(m, X, 63, 23, 35, k, [0xfffce4, 0xffdc84, 0xe89c40, 0xa85c30, 0x583028], 4, 9);
  const CAT = [0xf4dca8, 0xd8b47c, 0xb48c58, 0x8c6840, 0x644830];
  const n = moi(RONG, CAO);
  for (const s of [-1, 1]) {
    const tam = X + s * 34;
    const nua = (y) => 8.5 + ((y - 22) / 80) * 3.5;
    const dinh = s < 0 ? 22 : 29; // trụ phải gãy thấp hơn
    n.to((x, y) => {
      const q = (x - tam) / nua(y);
      const cao = dinh + (s > 0 ? nhieu(x / 3, 3, 41) * 7 : 0);
      if (abs(q) > 1 || y < cao || y > Y + 2) return null;
      const tang_ = (y - 24) % 15;
      if (tang_ < 1) return [CAT[4], 255];
      const nut_ = abs(x - tam - (nhieu(y / 6, s + 2, 42) - 0.5) * 13 - 2);
      if (nut_ < 0.6 && y > 40 && y < 84) return [CAT[4], 255];
      // hoa văn khối thoi mỗi tầng thứ hai
      const thoi = abs(x - tam) / 5 + abs(((y - 24) % 30) - 22.5) / 5;
      if (thoi < 1 && thoi > 0.55) return [CAT[0], 255];
      if (thoi <= 0.55) return [CAT[3], 255];
      return [da(CAT, 0.52 - q * 0.42 + (tang_ < 2.6 ? 0.16 : 0), x, y, 43), 255];
    });
    // bệ
    n.to((x, y) =>
      abs(x - tam) > 14 || y < Y - 7 || y > Y + 3
        ? null
        : [y < Y - 5 ? CAT[0] : da(CAT, 0.5 - (x - tam) / 40, x, y, 44), 255],
    );
  }
  // xà vỡ lơ lửng
  for (const [i, [x, y, w, h, g]] of [
    [24, 15, 15, 5.5, -0.06],
    [53, 11, 11, 5.5, 0.08],
    [79, 17, 9, 5, 0.24],
  ].entries()) {
    const yy = y + Math.round(sin((k / N) * TAU + i * 2.1) * 1.6);
    const d = (u, v) => [x + u * cos(g) - v * sin(g), yy + u * sin(g) + v * cos(g), 1];
    mang(
      n,
      [d(-w, -h), d(w - 2, -h), d(w, -h * 0.1), d(w - 3, h), d(-w + 2, h), d(-w - 1, h * 0.2)],
      (u, v) => {
        const p = -(u - x) * sin(g) + (v - yy) * cos(g);
        return p < -h * 0.55
          ? CAT[0]
          : abs(p - h * 0.2) < 0.6
            ? CAT[4]
            : da(CAT, 0.5 - p / 16, u, v, 45 + i);
      },
    );
  }
  vien(m, n, 0x2c1e18);
  // cát chảy khép vòng
  for (const [x, y0, y1] of [
    [33, 21, 60],
    [60, 16, 44],
    [72, 24, 70],
  ])
    for (let i = 0; i < 9; i++) {
      const t = (i / 9 + k / N) % 1;
      m.phu(
        x + (bam(i, x) - 0.5) * 2.4,
        y0 + (y1 - y0) * t * t,
        i % 3 ? 0xffdc84 : 0xfff4cc,
        235 * (1 - t * 0.7),
      );
    }
  // hai đụn cát ở chân
  for (const [x, r] of [
    [30, 12],
    [75, 10],
  ])
    mang(
      m,
      [
        [x - r, Y + 3, 1],
        [x, Y - 3],
        [x + r, Y + 3, 1],
      ],
      (u) => (u < x ? 0xf0d498 : 0xc8a068),
    );
  dom(m, k, 7, X, Y - 6, 26, 58, 0xffc860, 0xfffce4, 46);
  return m;
}

/** VT-05: hai ngà xương khổng lồ cong chụm đầu, xích sắt giăng ngang, lửa ma xanh cháy ở khe hở giữa hai mũi và trên hai chén đá. */
function uMinh(k) {
  const m = moi(RONG, CAO);
  bong(m, X, Y + 2, 44, 7, 110);
  xoay(m, X, 63, 24, 33, k, [0xe8fff4, 0x70f0c4, 0x2c9c94, 0x1c4c64, 0x0c1c34], -2, -13);
  const XUONG = [0xf4ecd4, 0xd4c8a8, 0xa89c80, 0x786c5c, 0x4c443e];
  const n = moi(RONG, CAO);
  for (const s of [-1, 1]) {
    const ds = cong([X + s * 32, Y - 4], [X + s * 50, 58], [X + s * 34, 20], [X + s * 6, 17], 60);
    khuc(
      n,
      ds,
      (t) => 8.4 * (1 - t) ** 0.7 + 0.5,
      (t, e, x, y) => {
        if (abs(((t * 11) % 1) - 0.5) < 0.05 && t < 0.86) return XUONG[4];
        return da(XUONG, 0.56 - e * 0.42, x, y, 51, 0.24);
      },
    );
    // gai trên lưng ngà
    for (const t of [0.3, 0.47, 0.64]) {
      const [x, y] = ds[floor(t * 60)];
      const g = atan2(y - 66, x - X);
      const r = 8.4 * (1 - t) ** 0.7;
      const [gx, gy] = doi(x, y, g, r + 7 - t * 3);
      mang(
        n,
        [
          [...doi(x, y, g + 0.7, r), 1],
          [min(RONG - 4, max(3, gx)), gy - 2, 1],
          [...doi(x, y, g - 0.7, r), 1],
        ],
        s < 0 ? XUONG[1] : XUONG[3],
      );
    }
    // chén đá
    mang(
      n,
      [
        [X + s * 21 - 7, Y - 5, 1],
        [X + s * 21 + 7, Y - 5, 1],
        [X + s * 21 + 4, Y + 1],
        [X + s * 21 + 5, Y + 4, 1],
        [X + s * 21 - 5, Y + 4, 1],
        [X + s * 21 - 4, Y + 1],
      ],
      (u, v) => (v < Y - 3.4 ? 0x8c8494 : u < X + s * 21 ? 0x645c70 : 0x443c50),
    );
  }
  vien(m, n, VIEN);
  // xích võng ngang, mắt xích xen kẽ
  const dua = sin((k / N) * TAU);
  for (const [i, [x, y]] of cong([17, 42], [X, 58 + dua], [87, 42], undefined, 24).entries())
    if (i % 2)
      m.to((u, v) => {
        const d = hypot((u - x) / 2.4, (v - y) / 1.7);
        return d > 1.25 || d < 0.45 ? null : [d > 1 ? VIEN : v < y ? 0xb0acc0 : 0x6c6880, 255];
      });
    else m.to((u, v) => (abs(u - x) < 2 && abs(v - y) < 1 ? [0x545064, 255] : null));
  const LUA = [0xf4fff4, 0x70f0c4, 0x1c9c8c];
  lua(m, X, 25, 20, k, LUA);
  lua(m, X - 21, Y - 5, 13, k, LUA, 2.1);
  lua(m, X + 21, Y - 5, 13, k, LUA, 4.2);
  dom(m, k, 7, X, Y - 10, 34, 64, 0x58d8b0, 0xe8fff4, 52);
  return m;
}

/** VT-06: hai thanh cự kiếm cắm chéo xuống đất, chuôi bắt nhau trên đỉnh; dây tua đỏ bay, kiếm quang chạy dọc lưỡi, kiếm gãy quanh chân. */
function kiemMon(k) {
  const m = moi(RONG, CAO);
  bong(m, X, Y + 2, 44, 7);
  xoay(m, X, 71, 19, 29, k, [0xffffff, 0xd4e4ff, 0x84a4e0, 0x4c60a8, 0x242c5c], -5, -5);
  const THEP = { sang: 0xe4ecf4, giua: 0xffffff, toi: 0x8494ac, chan: 0xd8a848, chuoi: 0x6c2c30 };
  const A = [-1, 1].map((s) => {
    const [mui, duoi] = [
      [X + s * 38, Y + 3],
      [X - s * 13, 5],
    ];
    const g = atan2(mui[1] - duoi[1], mui[0] - duoi[0]);
    return { s, mui, duoi, g, L: hypot(mui[0] - duoi[0], mui[1] - duoi[1]) };
  });
  for (const { mui, g, L } of A) {
    const n = moi(RONG, CAO);
    n.kiem(...mui, g, L, 5, THEP);
    vien(m, n, VIEN);
    // kiếm quang chạy từ chắn tay xuống mũi
    const t = 0.72 - (k / N) * 0.62;
    const [a, b] = [doi(...mui, g + PI, L * t), doi(...mui, g + PI, L * (t + 0.1))];
    net(
      m,
      [a, b],
      (q) => 2.6 * sin(PI * q) + 0.5,
      [
        [0.3, 0xffffff, 255],
        [0, 0xb4d4ff, 220],
      ],
      min(1, (N - k) / 2),
    );
  }
  // tua đỏ ở chuôi
  for (const { s, duoi, g } of A) {
    const [x, y] = doi(...duoi, g, 2);
    const v = sin((k / N) * TAU + s) * 3;
    net(m, cong([x, y], [x - s * 8, y + 2 + v], [x - s * 14, y + 11 - v]), (q) => 1.9 - q * 0.9, [
      [0.5, 0xf06058, 255],
      [0, 0xa82c38, 255],
    ]);
  }
  // ụ đất và kiếm gãy
  const DAT = [0xa8a4a0, 0x84807e, 0x605c5c, 0x444044];
  const n = moi(RONG, CAO);
  for (const [i, [x, r]] of [
    [13, 11],
    [91, 11],
    [30, 6],
    [76, 6],
  ].entries())
    tang(n, x, Y + 3, r, DAT, 61 + i);
  vien(m, n, VIEN);
  for (const [x, y, g, L] of [
    [24, Y + 3, 1.25, 24],
    [80, Y + 3, 1.9, 20],
  ]) {
    const q = moi(RONG, CAO);
    q.kiem(x, y, g, L, 1.7, THEP);
    vien(m, q, VIEN);
  }
  dom(m, k, 7, X, Y - 6, 28, 60, 0xa4c4ff, 0xffffff, 65);
  return m;
}

/** Tên hiện của các vùng dùng cổng (khớp `MapDef.name`, test canh). */
export const TEN_VUNG = {
  lac_ha: "Lạc Hà Trấn",
  hac_phong: "Hắc Phong Cốc",
  am_suong: "Âm Sương Trạch",
  han_van: "Hàn Vân Lĩnh",
  lang_hoang: "Lang Hoang",
  uy_van: "Uy Vân Kinh",
  trieu_khu: "Triều Khư",
  u_hon_dien: "U Hồn Điện",
  kiem_trach: "Kiếm Trạch",
  thien_mon_ha: "Thiên Môn Hạ",
  ho_lam_hai: "Hồ Lâm Hải",
  ma_xa_hoang: "Ma Xà Hoang",
  u_hung_linh: "U Hùng Lĩnh",
  liet_ho_hoang: "Liệt Hổ Hoang",
  linh_vien_son: "Linh Viên Sơn",
};

export const CONG = {
  "VT-01": {
    ten: "nguyệt môn đá rêu",
    ve: daReu,
    vung: ["lac_ha", "trieu_khu", "ho_lam_hai", "linh_vien_son"],
    ta: "Vòng đá ghép phủ rêu, xoáy ngọc lục, ngọc trên vành sáng đuổi nhau.",
  },
  "VT-02": {
    ten: "cổ thụ quấn vòm",
    ve: coThu,
    vung: ["hac_phong", "am_suong", "ma_xa_hoang"],
    ta: "Hai thân cổ thụ quấn thành vòm, nấm phát sáng, xoáy tím.",
  },
  "VT-03": {
    ten: "vòm băng tinh",
    ve: bangTinh,
    vung: ["han_van", "thien_mon_ha", "u_hung_linh"],
    ta: "Vòm tinh thể băng, ánh chạy dọc vòm, hơi lạnh bò sát đất.",
  },
  "VT-04": {
    ten: "trụ sa thạch vỡ",
    ve: saThach,
    vung: ["lang_hoang", "uy_van", "liet_ho_hoang"],
    ta: "Hai trụ sa thạch, xà vỡ lơ lửng bập bềnh, cát vàng chảy.",
  },
  "VT-05": {
    ten: "ngà xương u minh",
    ve: uMinh,
    vung: ["u_hon_dien"],
    ta: "Hai ngà xương chụm đầu, xích sắt, lửa ma xanh.",
  },
  "VT-06": {
    ten: "song kiếm môn",
    ve: kiemMon,
    vung: ["kiem_trach"],
    ta: "Hai cự kiếm bắt chéo, kiếm quang chạy dọc lưỡi, tua đỏ bay.",
  },
};

/** Cổng ĐANG có trong game (`client/src/textures.ts`, khoá `portal`, 48x48; game xoay cả hình 6 giây một vòng): để so trên thẻ. */
export function congHienTai() {
  const m = moi(48, 48);
  bong(m, 24, 44, 17, 5, 64);
  for (const [R, c, a] of [
    [20, 0x3a1c71, 178],
    [15, 0x4a90e2, 217],
    [8, 0xa8ff78, 230],
  ])
    m.to((x, y) => (hypot(x - 24, y - 24) <= R ? [c, a] : null));
  return m.to((x, y) => (abs(hypot(x - 24, y - 24) - 20) <= 1 ? [0xffffff, 242] : null));
}
