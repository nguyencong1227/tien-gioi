// HIỆU ỨNG RIÊNG TỪNG CHIÊU, 35 chiêu còn thiếu, LÔ 6 = lô cuối (#2870): một chiêu Đại Thừa + bốn chiêu Độ Kiếp, HU-124 .. HU-128.
// Quy ước như `hu-luyen-hu.mjs`: không vẽ thân người trúng đòn, nền phủ rộng để trong, mỗi tờ <= 64 KiB. Tất định.
// HU-125 tầm thật 140 px vẽ ở 0,85 tầm cho vừa trần 0,8 MB, game phóng lên.
import { LOI_KIEP_MOI } from "./hu-rong-ran-2.mjs";
import {
  bac3,
  bam,
  cong,
  cung,
  doi,
  gay,
  kep,
  khuc,
  Man,
  mang,
  net,
  nhieu,
  Truong,
} from "./but.mjs";
import { muc, nac } from "./hu-luyen-hu.mjs";

const { PI, cos, sin, hypot, max, min, floor, abs, atan2 } = Math;
const TAU = PI * 2;

/** HU-124 Vọng Xuyên Hư Mộ (khung 2..5 lặp): NẤM MỘ hư không TÁCH ĐÔI sang hai bên địch, từ khe tuôn ra DÒNG VỌNG XUYÊN xám bạc uốn khúc qua vùng; đèn hoa đăng trôi theo dòng, hồn khí bốc lên. */
function vongXuyenHuMo(k) {
  const m = new Man(160, 156);
  const [cx, cy, RX, RY] = [80, 114, 70, 36];
  const lan = [0.4, 0.75, 1, 1, 1, 1, 1, 1][k];
  const mo = [0.9, 1, 1, 1, 1, 1, 0.74, 0.33][k];
  const q = ((k + 2) % 4) / 4;
  // đất hư không: tối, trong, lấm sao mờ
  m.to((x, y) => {
    const [u, v] = [(x - cx) / (RX * lan), (y - cy) / (RY * lan)];
    const g = atan2(v, u);
    const d = hypot(u, v) / (0.93 + 0.07 * sin(g * 7 + 1));
    if (d > 1) return null;
    if (d > 0.955) return [0xd4c8fc, 225 * mo];
    if (bam(floor(x), floor(y), 6) > 0.988) return [0xf0f4ff, 190 * mo];
    return [nhieu(x / 13, y / 7, 3) > 0.52 ? 0x483c78 : 0x241c4c, 92 * mo];
  });
  // dòng Vọng Xuyên: từ khe mộ uốn chữ S ra mép trước
  const S = cong([cx, cy - 30], [cx + 78, cy - 12], [cx - 84, cy + 6], [cx + 26, cy + 24], 120);
  const dai = [0.12, 0.6, 1, 1, 1, 1, 1, 1][k];
  const song = khuc(S, 0, dai);
  const rong = (t) => 4 + t * 7 - max(0, t - 0.86) * 40;
  net(m, song, (t) => rong(t) + 1.6, [[0, 0xe8ecf8, 62]], mo);
  net(m, song, rong, [[0, 0x8c98c8, 60]], mo);
  for (let i = 0; i < 12; i++) {
    // gợn nước chảy xuôi, mỗi vòng lặp đi một khoảng
    const t = (i + q) / 12;
    if (t + 0.05 > dai) continue;
    const o = (bam(i, 2) - 0.5) * rong(t) * 1.1;
    const ds = khuc(S, t, t + 0.055).map(([x, y]) => [x, y + o * 0.6]);
    net(m, ds, (s) => 1.1 * sin(PI * s) + 0.2, [[0, 0xf4f8ff, 225 * min(1, t * 8)]], mo);
  }
  // nấm mộ: gò tròn trong mờ nứt đôi, bia đá nghiêng, khe sáng
  const mo2 = [0.35, 0.8, 1, 1, 1, 1, 0.9, 0.7][k];
  const tach = [3, 11, 17, 17, 17, 17, 17, 17][k];
  const [gx, gy] = [cx, cy - 22];
  // ánh sáng trong khe: trong suốt, loe lên
  m.to((x, y) => {
    const t = (gy + 6 - y) / 52;
    if (t < 0 || t > mo2 || abs(x - gx) > tach + t * 7) return null;
    return [((x * 3 + y + k * 5) | 0) % 9 < 2 ? 0xf4f0ff : 0xb8a4f0, nac(72 * (1 - t), 12) * mo];
  });
  for (const s of [-1, 1]) {
    const h = 44 * mo2;
    const n = gx + s * tach;
    mang(
      m,
      [
        [n, gy + 5, 1],
        [n + s * 3, gy - h * 0.3, 1],
        [n - s * 2, gy - h * 0.62, 1],
        [n + s * 3, gy - h, 1],
        [n + s * 17, gy - h * 0.84],
        [n + s * 33, gy - h * 0.4],
        [n + s * 40, gy + 5, 1],
        [n + s * 20, gy + 9],
      ],
      (x, y, e) => {
        if (e < 1.3) return abs(x - gx) < tach + 5 ? 0xffffff : 0xe4e8f8;
        const v = floor((y + 120 - abs(x - n) * 0.25) / 7);
        if ((y + 120 - abs(x - n) * 0.25) % 7 < 1 || (abs(x - gx) + (v % 2 ? 6 : 0)) % 12 < 1)
          return 0x2c2c4c;
        return abs(x - gx) < tach + 11 ? 0xb8b4e4 : s < 0 ? 0x9098bc : 0x646c94;
      },
      null,
      236 * mo,
    );
    // bia đá hai bên, viên hồn lửa trên đỉnh
    const b = gx + s * (tach + 31);
    const c = gy - 30 * mo2;
    mang(
      m,
      [
        [b - 5, gy + 2, 1],
        [b - 4 + s * 2, c, 1],
        [b + s * 2, c - 5],
        [b + 5 + s * 2, c, 1],
        [b + 5, gy + 2, 1],
      ],
      (x, y) =>
        abs(x - b - s) < 1.2 && y > c + 4 && y < gy - 5
          ? 0x9c7cf0
          : x < b + s
            ? 0xd8dcec
            : 0x8c94ac,
      0x24263c,
      245 * mo,
    );
    if (k >= 1)
      mang(
        m,
        [
          [b + s * 2 - 3, c - 8],
          [b + s * 2 + sin(q * TAU) * 2, c - 19, 1],
          [b + s * 2 + 3, c - 8],
          [b + s * 2, c - 5],
        ],
        (_x, y) => (y > c - 11 ? 0xffffff : 0xb8a4f0),
        null,
        240 * mo,
      );
  }
  // hoa đăng: sáu ngọn trôi đều, sau một vòng lặp ngọn này tới chỗ ngọn kế
  if (k >= 1)
    for (let i = 0; i < 6; i++) {
      const t = 0.08 + ((i + q) / 6) * 0.9;
      if (t > dai) continue;
      const [x, y] = S[floor(t * 120)];
      const z = 0.8 + t * 0.55;
      const a = 255 * mo * min(1, (t - 0.06) * 14, (1.0 - t) * 12);
      for (let c = -1; c <= 1; c++)
        mang(
          m,
          [
            [x + (c * 3 - 2.4) * z, y, 1],
            [x + c * 4.6 * z, y - 5 * z, 1],
            [x + (c * 3 + 2.4) * z, y, 1],
            [x, y + 2.4 * z],
          ],
          c ? 0xe87c9c : 0xffc0d0,
          null,
          a,
        );
      m.do(
        new Truong(m.w, m.h).cham(x, y - 5 * z, 3.2 * z, 1),
        [
          [0.5, 0xfffbd8, 255],
          [0, 0xffb040, 225],
        ],
        a / 255,
      );
    }
  // hồn khí bốc lên quanh vùng
  if (k >= 1)
    for (let i = 0; i < 14; i++) {
      const t = (q + bam(i, 21)) % 1;
      const g = bam(i, 22) * TAU;
      const [x, y] = [cx + cos(g) * RX * 0.84 * lan, cy + sin(g) * RY * 0.84 * lan - t * 34];
      net(
        m,
        [
          [x + sin(t * 6 + i) * 3, y - 7],
          [x + sin(t * 6 + i + 1) * 2, y - 3],
          [x, y],
        ],
        (s) => 0.3 + s * 1.7,
        [
          [0.4, 0xffffff, 235],
          [0, 0xb8a4f0, 200],
        ],
        mo * sin(PI * t),
      );
    }
  return m;
}

/** HU-125 Xích Phong Ấn Tỏa: PHONG ẤN đỏ vỡ ra trước mặt, một sợi XÍCH LỬA quất chữ S tới địch, quấn ba vòng rồi GIẬT về; chỗ quấn để lại dấu ấn thoi lửa lòng rỗng. */
function xichPhongAnToa(k) {
  const m = new Man(134, 148);
  const [nx, ny] = [6, 74];
  const mo = [1, 1, 1, 1, 1, 1, 0.8, 0.35][k];
  const [px, py] = [32, ny];
  // phong ấn: vòng tròn + tam giác, nứt dần
  const an = [1, 1, 0.9, 0.8, 0.7, 0.55, 0.35, 0.2][k];
  const vo = max(0, k - 1) * 1.6;
  for (let i = 0; i < 6; i++) {
    const g = (i / 6) * TAU + 0.26;
    const [dx, dy] = doi(0, 0, g + 0.4, vo);
    net(
      m,
      cung(px + dx * 0.4, py + dy, 7, 21, g, g + 0.86, 24),
      () => 1.7,
      [
        [0.4, 0xffd078, 255],
        [0, 0xd82818, 245],
      ],
      mo * an,
    );
    net(
      m,
      cung(px + dx * 0.4, py + dy, 4.6, 14, g + 0.2, g + 0.9, 16),
      () => 0.7,
      [[0, 0xff7c48, 235]],
      mo * an,
    );
  }
  // sợi xích: đường quất đổi theo khung
  const X = [44, 84, 109, 109, 90, 82, 82, 82][k]; // chỗ quấn
  const bien = [6, 40, 24, 9, 2, 1, 4, 8][k]; // biên độ quất
  const ds = Array.from({ length: 101 }, (_, i) => {
    const t = i / 100;
    return [
      px + (X - px) * t,
      py + sin(t * TAU * 1.15 - k * 0.5) * bien * sin(PI * min(1, t * 1.05)),
    ];
  });
  const matXich = (P, a, dam = 1) => {
    // mắt xích xen kẽ: mắt nằm (vòng bầu dục) và mắt đứng (vạch)
    let s = 0;
    let i = 0;
    let n = 0;
    while (i < P.length - 1) {
      const p = P[i];
      while (i < P.length - 1 && s < 6.2) {
        s += hypot(P[i + 1][0] - P[i][0], P[i + 1][1] - P[i][1]);
        i++;
      }
      s = 0;
      const r = P[i];
      const g = atan2(r[1] - p[1], r[0] - p[0]);
      const c = [(p[0] + r[0]) / 2, (p[1] + r[1]) / 2];
      if (n++ % 2) {
        net(
          m,
          [doi(c[0], c[1], g, -4), doi(c[0], c[1], g, 4)],
          () => 1.9 * dam,
          [
            [0.5, 0xffe8a0, 255],
            [0.15, 0xf04c24, 255],
            [0, 0x5c0c10, 250],
          ],
          a,
        );
      } else {
        const V = Array.from({ length: 19 }, (_, j) => {
          const h = (j / 18) * TAU;
          const [u, v] = [cos(h) * 4.8, sin(h) * 3 * dam];
          return [c[0] + u * cos(g) - v * sin(g), c[1] + u * sin(g) + v * cos(g)];
        });
        net(m, V, () => 1.5, [[0, 0x5c0c10, 250]], a);
        net(
          m,
          V,
          () => 0.8,
          [
            [0.4, 0xffb858, 255],
            [0, 0xe03820, 255],
          ],
          a,
        );
      }
    }
  };
  if (k <= 5) {
    // lửa liếm dọc xích
    for (let i = 4; i < 100; i += 7) {
      const [x, y] = ds[i];
      const h = 5 + bam(i, k) * 7;
      mang(
        m,
        [
          [x - 2.4, y + 1],
          [x - 1 - bam(k, i) * 4, y - h, 1],
          [x + 2.6, y + 1],
        ],
        [0xff7c1c, 190],
        null,
        255 * mo,
      );
    }
    matXich(ds, mo);
  } else
    // đứt rơi thành từng khúc
    for (let i = 0; i < 5; i++)
      matXich(
        khuc(ds, i * 0.2 + 0.02, i * 0.2 + 0.13).map(([x, y]) => [
          x,
          y + (k - 5) * (5 + bam(i, 3) * 7),
        ]),
        mo,
      );
  // mũi móc lúc đang bay
  if (k <= 1) {
    const [e, f] = [ds[100], ds[94]];
    const g = atan2(e[1] - f[1], e[0] - f[0]);
    mang(
      m,
      [
        [...doi(e[0], e[1], g, 13), 1],
        [...doi(e[0], e[1], g + 2.2, 7), 1],
        doi(e[0], e[1], g, 1),
        [...doi(e[0], e[1], g - 2.2, 7), 1],
      ],
      (_x, y) => (y < e[1] ? 0xffe8a0 : 0xf04c24),
      0x5c0c10,
      255,
    );
  }
  // quấn ba vòng quanh địch: vòng rỗng, chừa thân; nửa sau trước
  if (k >= 2 && k <= 5) {
    const r = [0, 0, 18, 17, 17, 17][k];
    const dam = k === 5 ? 0.36 : 1; // in ấn xong thì xích mờ đi, để lộ địch
    for (const [i, v] of [-17, 0, 17].entries()) {
      const nua = (a, b) => matXich(cung(X, ny + v + (i - 1), r, 5, a, b, 60), mo * dam, 0.72);
      if (k > 2 || i === 1) {
        nua(PI + 0.1, TAU - 0.1);
        nua(0.1, PI - 0.1);
      } else nua(0.3, PI);
    }
  }
  // giật về: vệt gió
  if (k === 4)
    for (let i = 0; i < 7; i++) {
      const y = ny + (i - 3) * 9;
      net(
        m,
        [
          [X + 34 - abs(i - 3) * 3, y],
          [X + 14, y],
        ],
        (t) => 0.3 + t * 1.4,
        [
          [0.4, 0xffffff, 235],
          [0, 0xff9c58, 215],
        ],
        mo,
      );
    }
  // dấu ấn in lại: vòng tròn lồng THOI, lòng rỗng chừa thân, bốn góc bốn ngọn lửa (hình học, không phải chữ)
  if (k >= 4) {
    const a = mo * [0, 0, 0, 0, 0.8, 1, 1, 1][k];
    const z = [0, 0, 0, 0, 38, 31, 31, 33][k];
    const nung = [
      [0.5, k <= 5 ? 0xffe8a0 : 0xff7c48, 255],
      [0, 0xd82818, 240],
    ];
    const V = (r) => [0, 1, 2, 3, 4].map((i) => doi(X, ny, (i * PI) / 2, r));
    net(m, V(z), () => 2, nung, a);
    net(m, V(z - 6), () => 0.8, nung, a);
    net(m, cung(X, ny, z * 0.9, z * 0.9, 0, TAU, 90), () => 1.1, nung, a);
    for (let i = 0; i < 8; i++) {
      const g = (i * PI) / 4;
      const [x, y] = doi(X, ny, g, z * (i % 2 ? 0.98 : 1.06));
      const l = i % 2 ? 7 : 10;
      mang(
        m,
        [
          [...doi(x, y, g - PI / 2, 3), 1],
          [...doi(x, y, g + 0.15, l), 1],
          [...doi(x, y, g + PI / 2, 3), 1],
        ],
        i % 2 ? 0xff9c38 : 0xffe078,
        0xb81c14,
        250 * a,
      );
    }
  }
  // mảnh ấn vỡ + tàn lửa
  for (let i = 0; i < 6 + k * 3; i++) {
    const g = (bam(i, 31) - 0.5) * 1.5;
    const [x, y] = doi(nx + 18, ny, g, 14 + bam(i, 32) * min(92, 24 + k * 22));
    if (x < 128) m.sao(x, y - k, i % 4 ? 1 : 2, 0xff7c1c, 0xfff0a0, 235 * mo);
  }
  return m;
}

/** HU-126 Hào Quang Chiếu Thế (khung 2..5 lặp): CỔNG TRỜI mở trên mây phía sau, rải xuống các cột sáng trong; dưới đất nở vầng HÀO QUANG mười hai cánh xoay, vòng sáng nhỏ bay lên. */
function haoQuangChieuThe(k) {
  const m = new Man(164, 152);
  const [cx, cy, RX, RY] = [82, 112, 74, 35];
  const lan = [0.3, 0.72, 1, 1, 1, 1, 1, 1][k];
  const mo = [0.9, 1, 1, 1, 1, 1, 0.74, 0.32][k];
  const q = ((k + 2) % 4) / 4;
  // vầng sáng: cánh sen dài xen tia, xoay đúng một cánh mỗi vòng lặp
  m.to((x, y) => {
    const [u, v] = [(x - cx) / (RX * lan), (y - cy) / (RY * lan)];
    const d = hypot(u, v);
    if (d > 1) return null;
    const c = ((atan2(v, u) / TAU) * 12 + q + 24) % 1;
    const canh = 0.97 - abs(c - 0.5) * 0.62; // mép cánh nhọn
    if (d > canh) return d > canh + 0.05 || d > 0.985 ? null : [0xfff8d8, 230 * mo];
    if (d > canh - 0.045) return [0xe8b040, 215 * mo];
    if (abs(d - 0.34) < 0.02 || abs(d - 0.27) < 0.012) return [0xfff8d8, 220 * mo];
    if (d < 0.27) return [0xffffff, 96 * mo];
    return [
      abs(c - 0.5) < 0.06 ? 0xffffff : c < 0.5 ? 0xffe8a0 : 0xf4cc68,
      (abs(c - 0.5) < 0.06 ? 150 : 100) * mo,
    ];
  });
  // cột sáng từ cổng xuống: năm cột trong, đậm nhạt luân phiên theo vòng lặp
  const cot = [0, 0.6, 1, 1, 1, 1, 0.7, 0.4][k];
  if (cot)
    m.to((x, y) => {
      if (y < 34 || y > cy + 4) return null;
      const t = (y - 34) / (cy - 30);
      const w = 15 + t * 47;
      const u = (x - cx) / w;
      if (abs(u) > 1) return null;
      const n = (u + 1) * 3.5;
      const o = n % 1;
      if (o > 0.62) return null;
      const s = 0.62 + 0.38 * sin(q * TAU + floor(n) * 1.8);
      return [
        o < 0.1 || o > 0.52 ? 0xffffff : 0xfff0b8,
        nac(92 * s * cot * (1 - t * 0.45), 12) * mo,
      ];
    });
  // cổng trời: hai trụ, mái cong hai tầng, cánh cửa sáng, mây đỡ
  const hien = [0.35, 0.8, 1, 1, 1, 1, 0.9, 0.8][k];
  const a = 250 * mo * hien;
  const G = 46;
  m.to((x, y) =>
    abs(x - cx) < 13 && y > 21 && y < G - 1
      ? [abs(x - cx) < 5 + sin(q * TAU) ? 0xffffff : 0xfff0b8, 235 * mo * hien]
      : null,
  );
  for (const s of [-1, 1]) {
    mang(
      m,
      [
        [cx + s * 13, 20, 1],
        [cx + s * 19, 20, 1],
        [cx + s * 20, G, 1],
        [cx + s * 12, G, 1],
      ],
      (x) => (x < cx + s * 16 ? 0xffffff : 0xe4d4a4),
      0xa87828,
      a,
    );
    mang(
      m,
      [
        [cx + s * 24, 27, 1],
        [cx + s * 28, 27, 1],
        [cx + s * 29, G, 1],
        [cx + s * 23, G, 1],
      ],
      (x) => (x < cx + s * 26 ? 0xfff8e4 : 0xd8c48c),
      0xa87828,
      a,
    );
  }
  mang(
    m,
    [
      [cx - 36, 25, 1],
      [cx - 26, 22],
      [cx - 20, 17, 1],
      [cx + 20, 17, 1],
      [cx + 26, 22],
      [cx + 36, 25, 1],
      [cx + 30, 28, 1],
      [cx - 30, 28, 1],
    ],
    (_x, y) => (y < 21 ? 0xffe078 : y < 25 ? 0xe8b040 : 0xb87c28),
    0x7c5018,
    a,
  );
  mang(
    m,
    [
      [cx - 25, 15, 1],
      [cx - 14, 12],
      [cx - 8, 6, 1],
      [cx + 8, 6, 1],
      [cx + 14, 12],
      [cx + 25, 15, 1],
      [cx + 20, 18, 1],
      [cx - 20, 18, 1],
    ],
    (_x, y) => (y < 10 ? 0xffe078 : y < 14 ? 0xe8b040 : 0xb87c28),
    0x7c5018,
    a,
  );
  for (const [to, ds] of [
    [1.6, [[0, 0xb8904c, 245]]],
    [0, [[0, 0xf0dcb0, 245]]],
    [-1.8, [[0, 0xffffff, 245]]],
  ])
    for (let i = 0; i < 11; i++) {
      const x = cx + (i - 5) * 9.4 + sin(q * TAU + i) * 1.2;
      const r = 8.6 - abs(i - 5) * 0.75 + bam(i, 5) * 2;
      m.do(
        new Truong(m.w, m.h).cham(x, G + 3 - (i % 2) * 3 + (to < 0 ? -1.4 : 0), max(1, r + to), 1),
        ds,
        mo * hien,
      );
    }
  // vòng sáng nhỏ bay lên + lông vũ rơi
  if (k >= 1) {
    for (let i = 0; i < 5; i++) {
      const t = (q + i / 5 + bam(i, 41) * 0.1) % 1;
      const x = cx + (i - 2) * 27 * lan;
      net(
        m,
        cung(x, cy - 2 - t * 40, 7 - t * 3, 2.6 - t, 0, TAU, 30),
        () => 0.8,
        [[0, 0xfffbe0, 235]],
        mo * sin(PI * t),
      );
    }
    for (let i = 0; i < 14; i++) {
      const t = (q + bam(i, 51)) % 1;
      const x = cx + (bam(i, 52) - 0.5) * 124 * lan + sin(t * 5 + i) * 4;
      m.sao(
        x,
        58 + bam(i, 53) * 26 + t * 34,
        i % 3 ? 1 : 2,
        0xffe078,
        0xffffff,
        235 * mo * sin(PI * t),
      );
    }
  }
  return m;
}

/** HU-127 Lôi Kiếp Giáng Thế: đất hiện dấu tròn; một LÔI LONG tím trắng uốn mình lao từ trời xuống đúng dấu; đất nứt thành MẠNG NHỆN phát sáng, thân rồng tan thành sét vụn. */
/** `rongMoi(m, k)`: bản U thay con rồng (`hu-rong-ran-2.mjs`); bỏ trống là bản T. */
function loiKiepGiangThe(k, rongMoi = null) {
  const m = new Man(146, 168);
  const [cx, cy, RX, RY] = [73, 130, 64, 31];
  const mo = [1, 1, 1, 1, 1, 0.95, 0.7, 0.32][k];
  // dấu ngắm: vòng khép dần
  if (k <= 2)
    for (const r of [1 - k * 0.2, 0.62 - k * 0.12])
      for (let i = 0; i < 8; i++) {
        const g = (i / 8) * TAU + k * 0.2;
        net(m, cung(cx, cy, RX * r, RY * r, g, g + 0.5, 14), () => 1.1, [[0, 0xb484ff, 235]]);
      }
  // mạng nhện: mười hai khe toả + bốn vành gãy, loang ra từ tâm
  const lan = [0, 0, 0, 0.6, 1, 1, 1, 1][k];
  if (lan) {
    const goc = (i) => (i / 11) * TAU + 0.13 + (bam(i % 11, 1) - 0.5) * 0.34;
    const xa = (i) => 0.62 + 0.38 * bam(i % 11, 17); // khe dài ngắn khác nhau
    const D = (i, r) => [
      cx + cos(goc(i)) * RX * r * xa(i) * lan,
      cy + sin(goc(i)) * RY * r * xa(i) * lan,
    ];
    const sang = k <= 5;
    const ve = (P, w) => {
      net(m, P, (t) => w * (1.15 - t) + 1.2, [[0, 0x140c28, 215]], mo);
      net(
        m,
        P,
        (t) => w * (1.15 - t) + 0.2,
        [
          [0.4, sang ? 0xffffff : 0xb484ff, 245],
          [0, sang ? 0xb484ff : 0x5c34a0, 235],
        ],
        mo,
      );
    };
    m.to((x, y) => (hypot((x - cx) / 27, (y - cy) / 13) < lan ? [0x5c34a0, 112 * mo] : null));
    for (let i = 0; i < 11; i++) {
      ve(gay(D(i, 0.22), D(i, 1), 6, 2.6, i + 3), 1.5);
      const [a, b] = [D(i, 0.62), D(i, 1)];
      ve(
        gay(
          a,
          [b[0] + (bam(i, 18) - 0.5) * 26, (a[1] + b[1]) / 2 + (bam(i, 19) - 0.5) * 14],
          4,
          2,
          i + 9,
        ),
        0.7,
      );
      if (bam(i, 20) > 0.25) ve([D(i, 0.42), D(i + 1, 0.42)], 0.4);
      if (bam(i, 21) > 0.35) ve([D(i, 0.74), D(i + 1, 0.74)], 0.4);
    }
    // phiến đất bị hất ở mép
    if (k >= 3 && k <= 6)
      for (let i = 0; i < 9; i++) {
        const g = (i / 9) * TAU + 0.4;
        const h = [0, 0, 0, 9, 15, 9, 2][k] * (0.6 + bam(i, 8) * 0.6);
        const [x, y] = [
          cx + cos(g) * RX * 0.82 * max(0.7, lan),
          cy + sin(g) * RY * 0.86 * max(0.7, lan) - h,
        ];
        const z = 3 + bam(i, 9) * 2;
        mang(
          m,
          [
            [x - z, y, 1],
            [x - z * 0.3, y - z * 0.8, 1],
            [x + z, y - 0.8, 1],
            [x + z * 0.2, y + z, 1],
          ],
          (_x, v) => (v < y ? 0x9c8cb0 : 0x4c3c64),
          0x1c1430,
          250 * mo,
        );
      }
  }
  // LÔI LONG: thân sin co dần từ trời xuống; đầu ở cuối đường
  const toi = [0, 0.36, 0.7, 1, 0, 0, 0, 0][k];
  const duoi = [0, 0, 0.02, 0.2, 1, 1, 1, 1][k];
  if (rongMoi) rongMoi(m, k);
  else if (toi) {
    const T = Array.from({ length: 141 }, (_, i) => {
      const t = i / 140;
      return [
        cx + sin(t * TAU * 1.35 + 0.5) * 46 * (1 - t) ** 0.55 * (0.45 + t),
        9 + t * (cy - 21),
      ];
    });
    const P = khuc(T, duoi, toi);
    const w = (t) => 1.4 + 6 * sin(PI * min(0.72, t * 0.62 + 0.1));
    // bờm lưng + tua sét, vẽ trước để thân đè lên chân bờm
    const huong = (i) =>
      atan2(
        P[min(i + 3, P.length - 1)][1] - P[max(i - 3, 0)][1],
        P[min(i + 3, P.length - 1)][0] - P[max(i - 3, 0)][0],
      );
    for (let i = 4; i < P.length - 5; i += 5) {
      const [x, y] = P[i];
      const g = huong(i);
      const b = w(i / P.length);
      mang(
        m,
        [
          [...doi(x, y, g - PI / 2 + 0.7, b), 1],
          [...doi(x, y, g - PI / 2 - 0.75, b + 9), 1],
          [...doi(x, y, g - PI / 2 - 0.5, b * 0.8), 1],
        ],
        0xffe884,
        0x7c3cd8,
        250 * mo,
      );
      if (i % 3 === 0)
        net(
          m,
          gay(doi(x, y, g + PI / 2, b), doi(x, y, g + PI / 2 + 0.5, b + 14), 4, 3, i + k),
          () => 0.8,
          [[0, 0xdcc8ff, 235]],
          mo,
        );
    }
    net(m, P, (t) => w(t) + 1.4, [[0, 0x34187c, 255]], mo);
    net(m, P, w, [[0, 0x8c54ec, 255]], mo);
    // bụng sáng lệch một bên + vảy vạch ngang
    net(
      m,
      P.map(([x, y], i) => doi(x, y, huong(i) + PI / 2, w(i / P.length) * 0.42)),
      (t) => w(t) * 0.5,
      [
        [0.3, 0xffffff, 255],
        [0, 0xdcc8ff, 255],
      ],
      mo,
    );
    for (let i = 3; i < P.length - 3; i += 4) {
      const g = huong(i);
      const b = w(i / P.length);
      net(
        m,
        [
          doi(...P[i], g - PI / 2, b * 0.9),
          doi(P[i][0], P[i][1], g, 1.6),
          doi(...P[i], g + PI / 2, b * 0.8),
        ],
        () => 0.5,
        [[0, 0x5c28b8, 235]],
        mo,
      );
    }
    // hai cặp móng
    for (const t of [0.34, 0.68]) {
      const i = floor(t * (P.length - 1));
      const g = huong(i);
      for (const s of [-1, 1]) {
        const a = doi(...P[i], g + s * 1.5, w(t));
        const b = doi(a[0], a[1], g + s * 1.2, 9);
        net(
          m,
          [a, b],
          () => 2.2,
          [
            [0.3, 0xb484ff, 255],
            [0, 0x34187c, 255],
          ],
          mo,
        );
        for (const v of [-0.6, 0, 0.6])
          net(
            m,
            [b, doi(b[0], b[1], g + s * 0.6 + v, 6)],
            (c) => 1.3 * (1 - c) + 0.3,
            [[0, 0xffe884, 255]],
            mo,
          );
      }
    }
    // đầu rồng nhìn nghiêng: bờm, sừng nai, hai hàm há, râu dài
    if (k <= 3) {
      const e = P[P.length - 1];
      const g = huong(P.length - 4);
      const L = cos(g) < 0 ? -1 : 1; // lưng luôn quay lên
      const Q = (u, v, n) => [
        e[0] + (u * cos(g) - L * v * sin(g)) * 1.15,
        e[1] + (u * sin(g) + L * v * cos(g)) * 1.15,
        n,
      ];
      const D = (...A) => A.map(([u, v]) => Q(u, v).slice(0, 2));
      for (let i = 0; i < 6; i++) {
        const v = -9 + i * 3.6;
        mang(
          m,
          [Q(-2, v - 2.5, 1), Q(-17 - bam(i, 24) * 6, v * 1.7 + 1, 1), Q(-2, v + 2.5, 1)],
          i % 2 ? 0xffe884 : 0xdcc8ff,
          0x34187c,
          250,
        );
      }
      for (const o of [0, 5]) {
        net(
          m,
          cong(...D([-1 + o, -7], [-9 + o, -12], [-15 + o, -21])),
          (t) => 2.1 * (1 - t) + 0.5,
          [
            [0.3, 0xffffff, 255],
            [0, 0xe8b040, 255],
          ],
        );
        net(m, D([-9 + o, -13], [-4 + o, -19]), () => 0.9, [[0, 0xffe884, 255]]);
      }
      mang(
        m,
        [Q(-5, 2, 1), Q(4, 3), Q(13, 10), Q(17, 11, 1), Q(12, 14), Q(1, 10), Q(-6, 7)],
        0xb484ff,
        0x34187c,
        255,
      );
      mang(
        m,
        [Q(-7, -7), Q(3, -9), Q(9, -5), Q(18, -5), Q(22, -2, 1), Q(20, 2, 1), Q(8, 3), Q(-5, 5)],
        (_x, _y, d) => (d < 2.2 ? 0xb484ff : 0xf4ecff),
        0x34187c,
        255,
      );
      for (const u of [10, 14, 18])
        mang(m, [Q(u, 1.5, 1), Q(u + 1.2, 6, 1), Q(u + 2.4, 1.5, 1)], 0xffffff, null, 255);
      for (const v of [-2, 3])
        net(
          m,
          cong(...D([19, v], [27, v - 11], [9, v - 18 + v * 9])),
          (t) => 1.1 * (1 - t) + 0.35,
          [[0, 0xffe884, 250]],
        );
      m.sao(...D([5, -3.4])[0], 1, 0xff5c20, 0xfff0a0, 255);
    }
  }
  // chạm đất: chớp sao rộng thấp + vành chấn động
  if (k === 3)
    for (let i = 0; i < 16; i++) {
      const g = (i / 16) * TAU;
      const R = 30 + bam(i, 12) * 26;
      net(
        m,
        [
          [cx + cos(g) * 16, cy + sin(g) * 8],
          [cx + cos(g) * R, cy + sin(g) * R * 0.5],
        ],
        (t) => 2.8 * (1 - t) + 0.3,
        bac3(0xffffff, 0xdcc8ff, 0x9c6cf4, 255, 240),
      );
    }
  if (k === 4) net(m, cung(cx, cy, RX, RY, 0, TAU, 110), () => 1.3, [[0, 0xf4ecff, 235]], mo);
  // thân rồng tan thành bốn cột sét hai bên, chừa giữa
  if (k === 4 || k === 5)
    for (const [i, x] of [-52, -29, 29, 52].entries()) {
      const P = gay(
        [cx + x * 0.8, k === 4 ? 26 + (i % 2) * 16 : 74],
        [cx + x, cy + (abs(x) < 40 ? 13 : 2)],
        9,
        6,
        i + k * 3,
      );
      net(m, P, (t) => 2.6 + t, [[0, 0x5c28b8, 200]], mo);
      net(
        m,
        P,
        (t) => 0.8 + t,
        [
          [0.4, 0xffffff, 255],
          [0, 0xdcc8ff, 250],
        ],
        mo,
      );
    }
  // sét vụn bò trên khe
  if (k >= 4)
    for (let i = 0; i < [0, 0, 0, 0, 12, 10, 6, 3][k]; i++) {
      const g = bam(i, k, 13) * TAU;
      const r = 0.4 + bam(i, k, 14) * 0.5;
      const [x, y] = [cx + cos(g) * RX * r, cy + sin(g) * RY * r];
      net(
        m,
        gay([x, y], [x + (bam(i, 15) - 0.5) * 16, y - 9 - bam(i, k) * 14], 4, 3.4, i + k),
        (t) => 1.3 * (1 - t) + 0.3,
        [
          [0.4, 0xffffff, 255],
          [0, 0xb484ff, 240],
        ],
        mo,
      );
    }
  return m;
}

/** HU-128 Minh Không Diệt Hồn: đất rách thành CON MẮT hố hồn, mí là răng đá chĩa vào; lòng hố sáng rực HÚT hồn từ bốn phía xoáy vào, phụt cột sáng trong rồi mí SẬP lại thành một vạch. */
function minhKhongDietHon(k) {
  const m = new Man(150, 164);
  const [cx, cy, RX, RY] = [75, 124, 66, 30];
  const mo = [1, 1, 1, 1, 1, 1, 0.85, 0.36][k];
  const mat = [0.08, 0.5, 1, 1, 0.9, 0.55, 0.1, 0.03][k]; // độ mở mí
  const dai = [0.5, 0.85, 1, 1, 1, 1, 1, 1][k];
  const mi = (x) => RY * mat * max(0, 1 - ((x - cx) / (RX * dai)) ** 2) ** 0.8;
  // vết nứt hai khoé + quanh mắt
  for (let i = 0; i < 10; i++) {
    const s = i % 2 ? 1 : -1;
    const v = (floor(i / 2) - 2) / 2;
    const a = [cx + s * RX * dai * (0.9 - abs(v) * 0.36), cy + v * RY * 0.7 * mat];
    const b = [cx + s * (RX * dai + 2 - abs(v) * 14), cy + v * (RY + 3)];
    net(m, gay(a, b, 5, 2.4, i + 2), (t) => 1.6 * (1 - t) + 0.4, [[0, 0x1c1828, 235]], mo);
    net(m, gay(a, b, 5, 2.4, i + 2), (t) => 0.7 * (1 - t) + 0.2, [[0, 0xe4f0ff, 230]], mo);
  }
  // lòng hố: mống mắt sáng, nan toả xoáy vào con ngươi trắng
  m.to((x, y) => {
    const h = mi(x);
    if (abs(y - cy) > h || h < 0.6) return null;
    const [u, v] = [(x - cx) / RX, (y - cy) / RY];
    const d = hypot(u * 1.5, v);
    const vien = h - abs(y - cy) < 1.7;
    if (vien) return [0xffffff, 245 * mo];
    if (d < 0.2) return [0xffffff, 150 * mo];
    if (abs(d - 0.24) < 0.03 || abs(d - 0.74) < 0.025) return [0xffffff, 205 * mo];
    const nan = sin(atan2(v, u * 1.5) * 16 + d * 7 + k * 1.3);
    if (d < 0.74)
      return [
        nan > 0.35 ? 0xf0fbff : nan > -0.4 ? 0x9cd4e8 : 0x5c8cc0,
        (nan > 0.35 ? 140 : 108) * mo,
      ];
    return [0x24304c, 112 * mo];
  });
  // cột diệt hồn: khung 3-4, trong, hai mép sáng
  if (k >= 2 && k <= 5) {
    const w = [0, 0, 19, 27, 24, 20][k];
    m.to((x, y) => {
      if (y > cy || y < 9) return null;
      const u =
        abs(x - cx) /
        (w * (0.8 + 0.2 * (y / cy) + 0.5 * max(0, y / cy - 0.72)) + sin(y * 0.16 + k * 2) * 1.3);
      if (u > 1) return null;
      const tan = min(1, (y - 9) / 26);
      return u > 0.88
        ? [0xffffff, nac(225 * tan * (k === 5 ? 0.6 : 1)) * mo]
        : [
            sin(y * 0.3 - k * 2 + u * 2) > 0.7 ? 0xffffff : 0xc8ecf8,
            nac((y > cy - mi(x) ? 33 : 88) * tan, 11) * mo,
          ];
    });
  }
  // hồn bị hút: đuôi dài xoáy từ ngoài vào tâm
  if (k >= 1 && k <= 5)
    for (let i = 0; i < 9; i++) {
      const g0 = (i / 9) * TAU;
      const p = kep((k - 1) * 0.13 + bam(i, 3) * 0.1);
      const D = Array.from({ length: 50 }, (_, j) => {
        const t = j / 49;
        const g = g0 + t * 2.6;
        const r = 1 - t * 0.86;
        return [
          cx + cos(g) * 68 * r,
          cy - 44 * sin(PI * t) * (0.5 + bam(i, 4) * 0.7) + sin(g) * 29 * r,
        ];
      });
      const ds = khuc(D, p, p + 0.34);
      if (ds.length < 4) continue;
      net(
        m,
        ds,
        (t) => 0.4 + t * 2.7,
        [
          [0.5, 0xffffff, 245],
          [0.15, 0xb4dcf0, 230],
          [0, 0x5c8cc0, 200],
        ],
        mo,
      );
      const e = ds[ds.length - 1];
      for (const o of [-1, 1.4]) m.phu(e[0] + o, e[1] - 0.6, 0x1c1828, 255 * mo);
    }
  // mí = răng đá: hàng trên + hàng dưới chĩa vào, sập theo mí
  const N = 11;
  for (const s of [-1, 1])
    for (let i = 0; i < N; i++) {
      const u = ((i + 0.5) / N - 0.5) * 1.84;
      const x = cx + u * RX * dai;
      const y = cy + s * mi(x);
      const h =
        (9 + bam(i, s + 5) * 6) *
        (s < 0 ? 0.34 + abs(u) * 0.95 : 1 - abs(u) * 0.35) *
        [0.3, 0.8, 1, 1, 1, 1, 0.75, 0.6][k];
      const w = 5.2 * dai;
      // gốc răng ở ngoài mí, mũi chĩa lên (hàng trên) / vào trong (hàng dưới)
      const P =
        s < 0
          ? [
              [x - w, y + 1, 1],
              [x - w * 0.5, y - h * 0.6],
              [x + u * 7, y - h * 1.5, 1],
              [x + w * 0.7, y - h * 0.5],
              [x + w, y + 1, 1],
            ]
          : [
              [x - w, y + 3, 1],
              [x - w * 0.4, y - h * 0.5],
              [x - u * 5, y - h, 1],
              [x + w * 0.5, y - h * 0.4],
              [x + w, y + 3, 1],
            ];
      mang(
        m,
        P,
        (px, py) => (px < x - 0.6 ? 0xb8bccc : py < y - h * 0.3 ? 0x7c8098 : 0x545870),
        0x1c1828,
        250 * mo,
      );
    }
  // sập: vạch sáng ngang + tia phụt
  if (k === 6) {
    net(
      m,
      [
        [cx - RX - 3, cy],
        [cx + RX + 3, cy],
      ],
      (t) => 3.4 * sin(PI * t) + 0.3,
      bac3(0xffffff, 0xd4f4ff, 0x7cb4d8, 255, 230),
    );
    for (let i = 0; i < 9; i++) {
      const x = cx + (i - 4) * 12;
      net(
        m,
        [
          [x, cy - 6],
          [x + (i - 4) * 1.6, cy - 20 - bam(i, 7) * 16],
        ],
        (t) => 1.5 * (1 - t) + 0.3,
        [[0, 0xe4f8ff, 235]],
      );
    }
  }
  // tro hồn rơi sau khi sập
  if (k >= 4)
    for (let i = 0; i < 16; i++)
      m.sao(
        cx + (bam(i, 61) - 0.5) * 106,
        cy - 84 + bam(i, 62) * 60 + (k - 4) * 12,
        i % 4 ? 0 : 1,
        0x9cd4e8,
        0xffffff,
        230 * mo,
      );
  return m;
}

export const HU_DO_KIEP = {
  "HU-124": muc(
    160,
    156,
    [80, 114],
    vongXuyenHuMo,
    "Vọng Xuyên Hư Mộ (Vô sắc, zone)",
    ", khung 2-5 lặp: nấm mộ hư không tách đôi hai bên, dòng Vọng Xuyên xám bạc uốn qua vùng, hoa đăng trôi theo dòng, hồn khí bốc lên",
    { pha: { lap: [2, 5] } },
  ),
  "HU-125": muc(
    134,
    148,
    [6, 74],
    xichPhongAnToa,
    "Xích Phong Ấn Tỏa (Hỏa, cone)",
    ": phong ấn đỏ vỡ ra, một sợi xích lửa quất tới địch, quấn ba vòng rồi giật về, để lại dấu ấn thoi lửa đỏ rực",
  ),
  "HU-126": muc(
    164,
    152,
    [82, 112],
    haoQuangChieuThe,
    "Hào Quang Chiếu Thế (Kim, zone)",
    ", khung 2-5 lặp: cổng trời mở trên mây rải cột sáng trong, dưới đất nở vầng hào quang mười hai cánh xoay",
    { pha: { lap: [2, 5] } },
  ),
  "HU-127": muc(
    146,
    168,
    [73, 130],
    loiKiepGiangThe,
    "Lôi Kiếp Giáng Thế (Lôi, ground)",
    ": lôi long tím trắng uốn mình lao từ trời xuống đúng dấu, đất nứt thành mạng nhện phát sáng",
    { u: LOI_KIEP_MOI((k, rong) => loiKiepGiangThe(k, rong)) },
  ),
  "HU-128": muc(
    150,
    164,
    [75, 124],
    minhKhongDietHon,
    "Minh Không Diệt Hồn (Vô sắc, ground)",
    ": đất rách thành con mắt hố hồn sáng rực, hút hồn bốn phía xoáy vào, phụt cột sáng rồi răng đá sập lại",
  ),
};
