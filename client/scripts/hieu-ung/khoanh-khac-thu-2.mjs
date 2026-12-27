// KHOẢNH KHẮC CỦA TRÙM, HỌ THÚ phần 2 (#2900 lô 3): họ Hồ (Ngọc Diện Hồ Cơ, Vạn Tướng Hồ Vương) và họ Viên (Đại Thánh Viên, Thính Pháp Viên Vương).
// Mỗi khoảnh khắc một hàm vẽ riêng; quy ước khung / neo ở `kk-but.mjs`. CHỜ DUYỆT: chỉ ra trang duyệt. Tất định.
import { bam, cong, doi, gay, kep, khuc, mang, moTren, net, nhieu } from "./but.mjs";
import { daVun, moi, muc, NEO, nut } from "./kk-but.mjs";

const { PI, sin, cos, max, min, floor, hypot, abs, atan2 } = Math;
const TAU = PI * 2;
const [CX, CY] = NEO;

// ───────────────────────────── HỌ HỒ ─────────────────────────────
/** Hồ hoả: ngọn lửa hồng lõi trắng, đáy tròn, ngọn cong theo `nga`; cỡ `z`. */
function hoHoa(m, x, y, z, nga, a = 1) {
  if (z < 0.2 || a <= 0) return;
  const lua = (q, c, al) =>
    mang(
      m,
      [
        [x, y + 6 * z * q],
        [x + 5.5 * z * q, y + 1 * z * q],
        [x + 3 * z * q + nga * 0.4, y - 6 * z * q],
        [x + nga, y - 15 * z * q, 1],
        [x - 2.6 * z * q + nga * 0.3, y - 6 * z * q],
        [x - 5.5 * z * q, y + 1 * z * q],
      ],
      c,
      null,
      al * a,
    );
  lua(1.25, 0xe85aa8, 120);
  lua(1, 0xf07cc0, 235);
  lua(0.68, 0xffc0e4, 245);
  lua(0.36, 0xffffff, 255);
}
/** Cánh hoa đào: hai thuỳ, quay `g`, nghiêng `lat`. */
function canhHoa(m, x, y, s, g, lat, a = 255, C = [0xffd4e8, 0xf08cbc]) {
  const d = (u, v) => [
    x + cos(g) * u * s - sin(g) * v * s * lat,
    y + sin(g) * u * s + cos(g) * v * s * lat,
  ];
  mang(
    m,
    [
      [...d(-1, 0), 1],
      d(-0.2, -0.75),
      [...d(0.95, -0.4), 1],
      [...d(0.6, 0), 1],
      [...d(0.95, 0.4), 1],
      d(-0.2, 0.75),
    ],
    (u, v) => ((v - y) * cos(g) - (u - x) * sin(g) < 0 ? C[0] : C[1]),
    null,
    a,
  );
}

/** KT-13 Họ Hồ xuất hiện: chín đốm hồ hoả thắp lần lượt thành vòng, hai dải lụa hồng xoắn quanh chỗ trùm thành màn rồi bung ra, hoa rơi. */
function hoHien(k) {
  const m = moi();
  const mo = [1, 1, 1, 1, 1, 1, 0.8, 0.38][k];
  const R = [58, 56, 50, 40, 34, 46, 58, 64][k];
  // sương hồng sát đất
  m.to((x, y) => {
    const d = hypot((x - CX) / 62, (y - CY) / 21);
    const c = nhieu(x / 10 + k * 0.9, y / 5, 7) * 0.7 + nhieu(x / 5 - k, y / 3, 8) * 0.3;
    const t = [0.3, 0.6, 0.85, 1, 1, 0.8, 0.55, 0.3][k];
    if (d > 1 || c < 0.72 - t * 0.42 + d * d * 0.35) return null;
    return [c > 0.62 ? 0xffe0f0 : 0xf0a8cc, 105 * t];
  });
  // vòng hồ hoả: phía sau vẽ trước
  const so = [2, 5, 9, 9, 9, 9, 9, 9][k];
  const L = Array.from({ length: so }, (_, i) => (i / 9) * TAU + k * 0.42 - 1.2).sort(
    (a, b) => sin(a) - sin(b),
  );
  const dom = (truoc) => {
    for (const g of L)
      if (sin(g) >= 0 === truoc) {
        const y = CY - 14 + sin(g) * R * 0.38 - (k >= 5 ? (k - 4) * 9 : 0);
        hoHoa(
          m,
          CX + cos(g) * R,
          y,
          (0.85 + sin(g) * 0.25) * (k >= 6 ? 0.8 : 1),
          -cos(g + PI / 2) * 5,
          mo,
        );
      }
  };
  dom(false);
  // hai dải lụa: dựng lên (2-4) rồi bung ra (5-6)
  const dung = [0, 0.18, 0.6, 1, 1, 1, 1, 0][k];
  const rutDuoi = [0, 0, 0, 0, 0.12, 0.42, 0.74, 1][k];
  const loe = [0, 24, 24, 23, 24, 34, 46, 0][k];
  if (dung) {
    const V = [];
    for (const s of [0, PI])
      for (let i = 0; i < 300; i++) {
        const t = i / 299;
        if (t > dung || t < rutDuoi) continue;
        const g = s + t * TAU * 1.6 + k * 0.5;
        V.push([CX + cos(g) * loe * (1 - t * 0.25), CY - 2 - t * 96 + sin(g) * 8, sin(g), t, g]);
      }
    V.sort((a, b) => a[2] - b[2]);
    for (const [x, y, sau, t, g] of V) {
      const h = 15 * (1 - abs(t - 0.5) * 0.9);
      const sang = 0.5 + 0.5 * sin(g * 2 + 0.6);
      for (let v = -h / 2; v <= h / 2; v += 1) {
        const mep = abs(v) > h / 2 - 1.2;
        const c = mep
          ? 0xffe9b0
          : sau < -0.2
            ? 0xb84c84
            : sang > 0.66
              ? 0xffd0e4
              : sang > 0.3
                ? 0xf490bc
                : 0xdc64a0;
        m.phu(x, y + v, c, (sau < -0.2 ? 200 : 235) * mo);
      }
    }
  }
  dom(true);
  // cánh hoa
  if (k >= 3)
    for (let i = 0; i < 26; i++) {
      const t = (k - 3) / 5 + bam(i, 101) * 0.2;
      const g = bam(i, 102) * TAU;
      const r = 14 + t * 50 * (0.5 + bam(i, 103) * 0.6);
      canhHoa(
        m,
        CX + cos(g) * r,
        CY - 58 + sin(g) * r * 0.7 + t * t * 26,
        2.6 + bam(i, 104) * 1.6,
        i + k * 0.8,
        0.35 + 0.65 * abs(sin(i + k)),
        245 * mo,
      );
    }
  return m;
}

/** KT-14 Họ Hồ chuyển pha: CỬU VĨ. Chín đuôi lớn mọc xoè như quạt sau lưng trùm, chót đuôi bén lửa, rồi cả quạt quật xuống thành vòng gió hoa. */
function hoPha(k) {
  const m = moi();
  const mo = [0.85, 1, 1, 1, 1, 0.88, 0.45, 0.14][k];
  const quat = [0, 0, 0, 0, 0.08, 0.32, 0.62, 0.8][k]; // độ đổ xuống
  const thu = [2, 4, 3, 5, 1, 6, 0, 7, 8]; // thứ tự vẽ xen kẽ cho chồng lớp
  const goc = [CX, CY - 16];
  for (const i of thu) {
    const u = (i - 4) / 4;
    const moc = kep([0.3, 0.75, 1.15, 1.5, 1.5, 1.5, 1.5, 1.5][k] - abs(u) * 0.5);
    if (moc <= 0.08) continue;
    const g = -PI / 2 + u * (1.32 + quat * 0.75);
    const L = (82 - abs(u) * 10 - quat * 14) * moc;
    const cong2 = u * 16 + sin(k * 1.1 + i) * 4;
    const T = cong(
      goc,
      doi(...doi(...goc, g, L * 0.4), g - PI / 2, cong2 * 0.5),
      doi(...doi(...goc, g, L * 0.78), g - PI / 2, cong2),
      doi(...goc, g + u * 0.16, L),
      70,
    );
    const r = (t) =>
      1.6 +
      sin(PI * min(1, t * 0.86 + 0.04)) ** 1.2 * 8.4 * moc * (t > 0.86 ? 1 - (t - 0.86) * 5.6 : 1);
    net(m, T, (t) => r(t) + 1.2, [[0, 0x8a4418, 235]], mo);
    net(
      m,
      T,
      r,
      [
        [0.72, 0xffe4a0, 240],
        [0.36, 0xf4b450, 240],
        [0, 0xcc7c2c, 240],
      ],
      mo,
    );
    net(
      m,
      khuc(T, 0.72, 1),
      (t) => r(0.72 + t * 0.28) * 0.98,
      [
        [0.5, 0xffffff, 250],
        [0, 0xe8ecf4, 245],
      ],
      mo,
    ); // chót bạc
    // lông: sợi tối dọc đuôi
    for (const q of [-0.45, 0.4])
      net(
        m,
        khuc(T, 0.2, 0.7).map(([x, y], j) => doi(x, y, g + PI / 2, q * r(0.2 + j * 0.014))),
        () => 0.55,
        [[0, 0xb06820, 190]],
        mo,
      );
    if (k >= 3 && k <= 6) {
      const [x, y] = T.at(-1);
      hoHoa(m, x, min(y, CY + 6), 0.75 * (k === 3 ? 0.6 : 1), sin(k + i) * 4, mo);
    }
  }
  // vòng gió: cung lụa gió trên đất + hoa bị cuốn
  if (k >= 4) {
    const R = [28, 46, 59, 66][k - 4];
    for (let i = 0; i < 7; i++) {
      const g = (i / 7) * TAU + k * 0.7;
      const ds = Array.from({ length: 30 }, (_, j) => {
        const t = j / 29;
        const rr = R * (0.82 + t * 0.18);
        return [CX + cos(g + t * 1.1) * rr, CY + sin(g + t * 1.1) * rr * 0.4];
      });
      net(
        m,
        ds,
        (t) => 2.8 * sin(PI * t) * (1 - (k - 4) * 0.12) + 0.2,
        [
          [0.5, 0xffffff, 245],
          [0, 0xffc478, 220],
        ],
        mo,
      );
    }
    for (let i = 0; i < 18; i++) {
      const g = (i / 18) * TAU + k * 0.5;
      canhHoa(
        m,
        CX + cos(g) * R * 0.94,
        CY - 6 - bam(i, 111) * 16 + sin(g) * R * 0.4,
        3,
        g + 1.2,
        0.6,
        245 * mo,
        [0xffe8b8, 0xf0a840],
      );
    }
  }
  return m;
}

/** KT-15 Họ Hồ gục: mặt nạ hồ trắng rời khỏi thân bay lên, nứt đôi rồi rơi; thân trùm tan thành luồng hoa đào bị gió cuốn đi. */
function hoGuc(k) {
  const m = moi();
  const mo = [1, 1, 1, 1, 1, 1, 0.85, 0.42][k];
  // luồng hoa: xoáy từ chỗ thân bay chếch lên phải
  const dai = [0.15, 0.4, 0.65, 0.88, 1, 1, 1, 1][k];
  for (let i = 0; i < 78; i++) {
    const t = bam(i, 121) * 0.96;
    if (t > dai || t < (k - 4) * 0.24) continue;
    const g = t * 7 + k * 0.75 + bam(i, 122) * 1.6;
    const r = 7 + t * 17 + bam(i, 123) * 9;
    const x = CX - 24 + t * 72 + cos(g) * r * 0.8;
    const y = CY - 6 - t * 92 + sin(g) * r * 0.7;
    canhHoa(
      m,
      x,
      y,
      2.4 + bam(i, 124) * 2.2,
      i + k * 0.9,
      0.3 + 0.7 * abs(sin(i * 1.3 + k)),
      245 * mo * (sin(g) > -0.3 ? 1 : 0.7),
      i % 4 ? [0xffd4e8, 0xf08cbc] : [0xffffff, 0xf8c0d8],
    );
  }
  // thảm cánh hoa rụng
  for (let i = 0; i < 30; i++) {
    if (bam(i, 125) > (k + 1) / 6) continue;
    const g = bam(i, 126) * TAU;
    const r = bam(i, 127) ** 0.5 * 54;
    canhHoa(
      m,
      CX + cos(g) * r,
      CY + 2 + sin(g) * r * 0.32,
      2.6,
      i,
      0.5,
      215 * mo,
      i % 3 ? [0xf8b8d4, 0xd87ca8] : [0xffe4f0, 0xf0a4c8],
    );
  }
  // mặt nạ
  const y0 = [CY - 50, CY - 66, CY - 78, CY - 80, CY - 78, CY - 62, CY - 36, CY - 10][k];
  const ho = [0, 0, 0, 0, 3, 11, 19, 25][k];
  const quay = [0, 0, 0, 0, 0.12, 0.5, 1, 1.45][k];
  const z = 0.92;
  for (const s of [-1, 1]) {
    const p = (u, v, n) => {
      const [a, b] = [s * u * z, v * z];
      const r = [
        CX + s * ho + a * cos(s * quay) - b * sin(s * quay),
        y0 + a * sin(s * quay) + b * cos(s * quay),
      ];
      return n ? [...r, 1] : r;
    };
    const mep =
      k >= 4
        ? [
            [0, -12, 1],
            [3, -5, 1],
            [-1, 1, 1],
            [3, 8, 1],
            [0, 15, 1],
            [1, 22, 1],
          ]
        : [
            [0, -12, 1],
            [0, 22, 1],
          ];
    mang(
      m,
      [
        ...mep.map(([u, v, n]) => p(u, v, n)),
        p(7, 17),
        p(13, 8),
        p(19, 2, 1),
        p(20, -8),
        p(21, -29, 1),
        p(10, -14, 1),
      ],
      (x, y) =>
        y < y0 - 12 * z && ho < 4 && abs(x - CX) > 13 ? 0xf0a0b8 : s < 0 ? 0xffffff : 0xe4e0ee,
      0x6c3c58,
      250 * mo,
    );
    mang(m, [p(4, 3, 1), p(9, -3), p(16, -6, 1), p(11, 3)], 0xc8203c, 0x5c1028, 255 * mo, 0.8); // khe mắt
    net(m, [p(8, 8), p(14, 5)], () => 0.8, [[0, 0xe05070, 235]], mo); // vệt má
    net(m, [p(9, 12), p(13, 10)], () => 0.8, [[0, 0xe05070, 235]], mo);
    if (s > 0 || k < 4) net(m, [p(3, -11), p(5, -17)], () => 1, [[0, 0xe8a838, 250]], mo); // hoa văn trán
    net(m, [p(1, 12), p(4, 14)], () => 0.9, [[0, 0x4c1c34, 250]], mo);
  }
  if (k === 2 || k === 3)
    net(m, khuc(gay([CX, y0 - 12], [CX, y0 + 21], 7, 3.5, 4), 0, k === 2 ? 0.5 : 1), () => 0.9, [
      [0, 0x7c1838, 255],
    ]);
  if (k === 4)
    for (let i = 0; i < 10; i++)
      net(
        m,
        [
          doi(CX, y0, (i / 10) * TAU + 0.2, 25),
          doi(CX, y0, (i / 10) * TAU + 0.2, 31 + (i % 2) * 6),
        ],
        (t) => 1.7 * (1 - t) + 0.2,
        [[0, 0xffffff, 245]],
      );
  return m;
}

// ───────────────────────────── HỌ VIÊN ─────────────────────────────
const DA = [0xc4b8a0, 0x94886f, 0x625848, 0x2c2620];

/** Tảng đá tròn lởm chởm tâm (x, y) bán kính `r`; `nut` 0..1 độ sáng vết nứt vàng. */
function tang(m, x, y, r, vet, a = 255) {
  const P = Array.from({ length: 13 }, (_, i) => {
    const g = (i / 13) * TAU + 0.2;
    return [...doi(x, y, g, r * (0.9 + bam(i, 131) * 0.17)), 1];
  });
  mang(
    m,
    P,
    (u, v) => {
      const [i, j] = [(u - x) / r, (v - y) / r];
      const o =
        i * 0.55 +
        j * 0.8 +
        (bam(floor((u - x) / 9 + 40), floor((v - y) / 8 + 40), 9) - 0.5) * 0.55;
      if (j < -0.62 + 0.14 * sin(i * 9))
        return bam(floor(u), floor(v), 3) > 0.7 ? 0xa8d468 : 0x6c9c44; // rêu
      return o < -0.32 ? DA[0] : o < 0.3 ? DA[1] : DA[2];
    },
    DA[3],
    a,
    1.4,
  );
  if (vet > 0)
    for (let i = 0; i < 6; i++) {
      const ds = gay([x, y], doi(x, y, i * 1.05 + 0.4, r * 0.9 * min(1, vet * 1.2)), 5, 6, i + 3);
      net(m, ds, (t) => 2.6 * (1 - t) + 0.6, [[0, 0xe89020, 255]], a / 255);
      net(m, ds, (t) => 1.4 * (1 - t) + 0.3, [[0, 0xfff4b0, 255]], a / 255);
    }
}

/** KT-16 Họ Viên xuất hiện: tảng đá rêu từ trời giáng xuống lún đất, vết nứt vàng lan khắp, nổ tung thành mảnh để lộ trùm bên trong. */
function vienHien(k) {
  const m = moi();
  const mo = [1, 1, 1, 1, 1, 1, 0.8, 0.38][k];
  const y = [22, 60, CY - 30, CY - 30, CY - 30][k];
  // bóng đổ lớn dần rồi hố lún
  const b = [20, 32, 44, 46, 48, 50, 50, 48][k];
  m.to((u, v) => {
    const d = hypot((u - CX) / b, (v - CY) / (b * 0.34));
    return d > 1 ? null : [0x241c18, (k < 2 ? 95 : 130) * mo * min(1, (1 - d) * 4)];
  });
  if (k >= 2)
    nut(
      m,
      12,
      [0, 0, 52, 64, 68, 68, 68, 68][k],
      21,
      k >= 3 && k <= 5 ? 0xffc850 : null,
      0x3c2c20,
      mo,
    );
  if (k <= 4) {
    // vệt rơi
    if (k <= 1)
      for (let i = 0; i < 7; i++) {
        const x = CX + (i - 3) * 9;
        const t = y - 26 + abs(i - 3) * 5;
        net(
          m,
          [
            [x, max(3, t - 26)],
            [x, max(4, t)],
          ],
          (q) => 0.4 + q * 1.7,
          [[0, 0xf4ead0, 190]],
          mo,
        );
      }
    if (k < 4) tang(m, CX, y, [20, 27, 37, 37][k], [0, 0, 0.25, 1][k]);
  }
  // bụi hai bên lúc chạm đất
  if (k >= 2 && k <= 6) {
    const R = [40, 52, 58, 62, 64][k - 2];
    m.to((x, v) => {
      const [i, j] = [(x - CX) / R, (v - CY + 4) / (R * 0.42)];
      const d = abs(hypot(i, j) - 0.9) / [0.34, 0.3, 0.26, 0.22, 0.16][k - 2];
      const c = nhieu(x / 7, v / 5 + k, 13);
      return d > 1 || c < 0.3 + d * 0.45 ? null : [c > 0.62 ? 0xf0e4cc : 0xc4b090, 165 * mo];
    });
  }
  // nổ: mảnh đá lớn văng, tia vàng
  if (k >= 4) {
    const t = k - 3;
    if (k === 4)
      m.to((x, v) => {
        const g = atan2(v - CY + 30, x - CX);
        const o = ((g / TAU + 1) * 17) % 17;
        const tia = abs((o % 1) - 0.5) * 2;
        const d = hypot(x - CX, v - CY + 30) / (40 + (8 + bam(floor(o), 135) * 22) * tia ** 2);
        return d > 1
          ? null
          : d < 0.45
            ? [0xffffff, 215]
            : d < 0.75
              ? [0xffe88c, 185]
              : [0xffb83c, 130];
      });
    for (let i = 0; i < 15; i++) {
      const g = (i / 15) * TAU + bam(i, 132) * 0.4;
      const r = 26 + t * 10.5 * (0.5 + bam(i, 133) * 0.6);
      const [x, v] = [CX + cos(g) * r, min(CY + 14, CY - 34 + sin(g) * r * 0.85 + t * t * 2.7)];
      const s = 4.5 + bam(i, 134) * 5.5 - t * 0.5;
      const w = i + t * 0.7;
      mang(
        m,
        [0, 1.3, 2.5, 3.9, 5.1].map((o) => [
          ...doi(x, v, w + o, s * (0.8 + bam(i, o * 10) * 0.3)),
          1,
        ]),
        (u, q) => (q < v - s * 0.2 ? DA[0] : u < x + s * 0.2 ? DA[1] : DA[2]),
        DA[3],
        250 * mo,
        0.9,
      );
    }
    daVun(m, 14, t / 5, 52, 50, [DA[0], DA[2]], mo);
  }
  return m;
}

/** Cánh tay vượn vàng trong mờ thò xuống từ (x, đỉnh) nắm đấm tại (x, y); `s` phía. */
function canhTay(m, x, y, s, a) {
  const V = [0xfff4c0, 0xffd058, 0xd89028, 0x7c4410];
  net(
    m,
    cong([x + s * 15, y - 60], [x + s * 21, y - 42], [x + s * 5, y - 24], [x, y - 8]),
    (t) => 8 + sin(PI * t) * 3.5,
    [
      [0.7, V[0], 150],
      [0.35, V[1], 140],
      [0, V[2], 150],
    ],
    a,
  );
  for (let i = 0; i < 6; i++)
    net(
      m,
      cong(
        [x + s * (17 - i * 2), y - 52 + i * 7],
        [x + s * (22 - i * 2), y - 48 + i * 7],
        [x + s * (25 - i * 3), y - 41 + i * 7],
      ),
      (t) => 1.6 * (1 - t) + 0.3,
      [[0, V[1], 215]],
      a,
    ); // lông tay
  const p = (u, v, n) => (n ? [x + s * u, y + v, 1] : [x + s * u, y + v]);
  mang(
    m,
    [p(-15, -9), p(-8, -14), p(8, -14), p(15, -8), p(15, 5), p(10, 10), p(-11, 10), p(-16, 4)],
    (_u, v) => (v < y - 8 ? V[0] : v < y + 3 ? V[1] : V[2]),
    V[3],
    240 * a,
    1.3,
  );
  for (const u of [-7.5, 0, 7.5]) net(m, [p(u, -3), p(u, 9)], () => 0.8, [[0, V[3], 235]], a);
  net(m, cong(p(-14, -3), p(-2, -7), p(14, -3)), () => 0.8, [[0, V[3], 215]], a);
}

/** KT-17 Họ Viên chuyển pha: CỰ TÍ GIÁNG. Hai cánh tay vượn vàng khổng lồ dựng hai bên trùm, giáng nắm đấm xuống đất, măng đá trồi vòng quanh. */
function vienPha(k) {
  const m = moi();
  const mo = [0.6, 0.95, 1, 1, 1, 1, 0.7, 0.3][k];
  const y = [72, 58, 50, CY - 4, CY - 2, CY - 2, CY - 2, CY][k];
  if (k >= 3)
    nut(m, 9, [0, 0, 0, 44, 62, 68, 68, 68][k], 33, k <= 5 ? 0xffd860 : null, 0x40301c, mo);
  // măng đá trồi vòng: hàng sau trước, hàng trước sau
  const moc = [0, 0, 0, 0.2, 0.85, 1, 0.72, 0.4][k];
  const mang2 = (truoc) => {
    for (let i = 0; i < 12; i++) {
      const g = (i / 12) * TAU + 0.26;
      if (sin(g) >= 0 !== truoc || !moc) continue;
      const [x, v] = [CX + cos(g) * 57, CY + sin(g) * 21];
      const h = (truoc ? 24 : 40) * (0.7 + bam(i, 141) * 0.5) * moc;
      const n = cos(g) * 6 * moc;
      mang(
        m,
        [
          [x - 6, v + 2, 1],
          [x - 3 + n * 0.5, v - h * 0.55, 1],
          [x + n, v - h, 1],
          [x + 3 + n * 0.5, v - h * 0.5, 1],
          [x + 7, v + 2, 1],
        ],
        (u, q) => (q > v - 1 ? DA[2] : u < x + n * 0.5 ? DA[0] : DA[1]),
        DA[3],
        250 * mo,
        1,
      );
    }
  };
  mang2(false);
  const an = [1, 1, 1, 1, 0.9, 0.6, 0.2, 0][k];
  if (an) for (const s of [-1, 1]) canhTay(m, CX + s * (k < 3 ? 46 : 43), y, s, an * mo);
  // vệt giáng
  if (k === 3)
    for (const s of [-1, 1])
      for (let i = 0; i < 5; i++)
        net(
          m,
          [
            [CX + s * 43 + (i - 2) * 7, 34 + abs(i - 2) * 6],
            [CX + s * 43 + (i - 2) * 7, 74],
          ],
          (t) => 0.3 + t * 1.6,
          [[0, 0xfff4c8, 220]],
        );
  // chớp ở hai nắm đấm
  if (k === 3 || k === 4)
    for (const s of [-1, 1])
      for (let i = 0; i < 9; i++) {
        const g = PI + (i / 8) * PI;
        const q = k === 3 ? 0 : 7;
        net(
          m,
          [doi(CX + s * 43, CY + 6, g, 17 + q), doi(CX + s * 43, CY + 6, g, 25 + q + (i % 2) * 6)],
          (t) => 2 * (1 - t) + 0.2,
          [
            [0.4, 0xffffff, 250],
            [0, 0xffd058, 235],
          ],
        );
      }
  mang2(true);
  if (k >= 4) daVun(m, 16, (k - 3) / 5, 44, 72, [DA[0], DA[2]], mo);
  return moTren(m, 16);
}

/** KT-18 Họ Viên gục: HOÁ BỒ ĐỀ. Chuỗi hạt đứt lăn ra, từ xác trùm mọc lên cây cổ thụ, tán xanh hoá vàng rồi lá rụng theo gió. */
function vienGuc(k) {
  const m = moi();
  const mo = [1, 1, 1, 1, 1, 1, 0.85, 0.42][k];
  const moc = [0.08, 0.3, 0.6, 0.88, 1, 1, 1, 1][k];
  // cỏ non quanh gốc
  for (let i = 0; i < 26; i++) {
    const g = (i / 26) * TAU;
    const R = 20 + moc * 28;
    const [x, y] = [CX + cos(g) * R * (0.8 + bam(i, 151) * 0.25), CY + 1 + sin(g) * R * 0.36];
    net(
      m,
      [
        [x, y],
        [x + (bam(i, 152) - 0.5) * 6, y - 4 - bam(i, 153) * 5],
      ],
      (t) => 1.4 * (1 - t) + 0.3,
      [[0, i % 2 ? 0x8cc454 : 0x5c9440, 240]],
      mo * (k >= 6 ? 0.8 : 1),
    );
  }
  // thân cây và cành: thân xoắn, năm cành
  const than = cong([CX, CY], [CX - 8, CY - 24], [CX + 8, CY - 44], [CX, CY - 66]);
  const go = [
    [0.7, 0xb88c58, 250],
    [0.35, 0x8a6038, 250],
    [0, 0x543820, 250],
  ];
  const at = khuc(than, 0, moc);
  for (const s of [-1, 1])
    if (k >= 1)
      net(
        m,
        cong([CX, CY - 6], [CX + s * 8, CY - 2], [CX + s * 17 * moc, CY + 4]),
        (t) => 3.6 * (1 - t) + 0.5,
        go,
        mo,
      ); // rễ
  net(m, at, (t) => (6.4 - t * 3.2) * (0.35 + moc * 0.65), go, mo);
  const CANH = [
    [0.45, -30, -62],
    [0.5, 31, -66],
    [0.68, -20, -82],
    [0.72, 22, -85],
    [0.95, 0, -94],
  ];
  const dau = CANH.map(([t, dx, dy], i) => {
    const goc = than[floor(t * 48)];
    const m2 = kep((moc - t * 0.8) / 0.2);
    const ds = khuc(cong(goc, [CX + dx * 0.45, goc[1] - 6], [CX + dx, CY + dy]), 0, m2);
    if (m2 > 0.05) net(m, ds, (u) => 3 * (1 - u) + 0.7, go, mo);
    return [ds.at(-1) ?? goc, m2, i];
  });
  // tán lá: cụm lá tròn, xanh -> vàng -> thưa
  const vang = [0, 0, 0, 0.2, 0.6, 1, 1, 1][k];
  const thua = [0, 0, 0, 0, 0, 0.3, 0.68, 0.92][k];
  for (const [[x, y], q, i] of dau) {
    if (q < 0.25) continue;
    const r = 19 * q * (i === 4 ? 1.05 : 1);
    m.to((u, v) => {
      const d = hypot(u - x, (v - y) * 1.15) / (r * (0.84 + 0.2 * nhieu(u / 4, v / 4, i + 20)));
      if (d > 1) return null;
      const o = bam(floor(u / 2.5), floor(v / 2.5), 30 + i);
      if (o < thua) return null;
      const s = (v - y) / r + (o - 0.5) * 0.9;
      const c =
        s < -0.3 ? [0xb4e070, 0xffe88c] : s < 0.35 ? [0x6cac48, 0xf0b83c] : [0x3c7438, 0xb87820];
      return [bam(floor(u / 2.5), floor(v / 2.5), 60 + i) < vang ? c[1] : c[0], 245 * mo];
    });
  }
  // lá rụng xoay
  if (k >= 4)
    for (let i = 0; i < 34; i++) {
      const t = (k - 4) / 3 - bam(i, 154) * 0.45 + 0.12;
      if (t <= 0) continue;
      const x = CX + (bam(i, 155) - 0.5) * 92 + sin(t * 7 + i) * 7;
      const y = min(CY + 14, CY - 88 + bam(i, 156) * 36 + t * 78);
      const [g, s] = [i + t * 5, 3.4];
      mang(
        m,
        [
          [...doi(x, y, g, -s), 1],
          doi(x, y, g + PI / 2, s * 0.6 * abs(sin(i + k))),
          [...doi(x, y, g, s * 1.25), 1],
          doi(x, y, g - PI / 2, s * 0.6 * abs(sin(i + k)) + 0.5),
        ],
        i % 3 ? 0xf4c048 : 0xfff0a0,
        null,
        245 * mo,
      );
    }
  // chuỗi hạt đứt lăn
  for (let i = 0; i < 12; i++) {
    const t = kep((k + 1) / 5);
    const g = (i / 12) * TAU + 0.3;
    const R = 10 + t * 48 * (0.7 + bam(i, 157) * 0.35);
    const [x, y] = [
      CX + cos(g) * R,
      CY + 4 + sin(g) * R * 0.36 - abs(sin(t * PI * 2 + i)) * 12 * (1 - t),
    ];
    m.to((u, v) => {
      const d = hypot(u - x, v - y);
      return d > 3.2 ? null : [d > 2.3 ? 0x40180c : u < x && v < y ? 0xf0a868 : 0xa84c20, 250 * mo];
    });
  }
  return m;
}

export const KHOANH_KHAC_THU_2 = {
  "KT-13": muc(
    "Họ Hồ: xuất hiện",
    hoHien,
    "Chín đốm hồ hoả thắp thành vòng, hai dải lụa hồng xoắn quanh chỗ trùm rồi bung ra, hoa rơi. Hiện nay lúc này không có hiệu ứng nào.",
  ),
  "KT-14": muc(
    "Họ Hồ: chuyển pha",
    hoPha,
    "Cửu vĩ: chín đuôi lớn xoè như quạt sau lưng, chót đuôi bén lửa, rồi quật xuống. Vẽ SAU LƯNG trùm. Hiện nay chỉ có rung khung hình và thanh máu chớp.",
    "sau",
  ),
  "KT-15": muc(
    "Họ Hồ: gục",
    hoGuc,
    "Mặt nạ hồ trắng bay lên, nứt đôi rồi rơi, thân trùm tan thành luồng hoa đào. Hiện nay là 20 hạt tròn đổi màu theo loài.",
  ),
  "KT-16": muc(
    "Họ Viên: xuất hiện",
    vienHien,
    "Tảng đá rêu từ trời giáng xuống lún đất, vết nứt vàng lan khắp rồi nổ tung để lộ trùm. Hiện nay lúc này không có hiệu ứng nào.",
  ),
  "KT-17": muc(
    "Họ Viên: chuyển pha",
    vienPha,
    "Hai cánh tay vượn vàng khổng lồ dựng hai bên, giáng nắm đấm xuống đất, măng đá trồi vòng quanh. Hiện nay chỉ có rung khung hình và thanh máu chớp.",
  ),
  "KT-18": muc(
    "Họ Viên: gục",
    vienGuc,
    "Chuỗi hạt đứt lăn ra, từ xác trùm mọc lên cây bồ đề, tán xanh hoá vàng rồi rụng lá. Hiện nay là 20 hạt tròn đổi màu theo loài.",
  ),
};
