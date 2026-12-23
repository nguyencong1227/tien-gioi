// Ba trùm yêu tộc bậc Hóa Thần (lô 1, #2378): Đại Thánh Viên (T-26), Thính Pháp Viên Vương (T-27), Bạch Sát Hổ Vương (T-28). `veTrum` ở `trum.mjs`
// gọi vào đây. Khung MỚI, CHỜ DUYỆT: game vẫn mượn khung Hắc Hổ qua `art`.
// Chi, thân dựng bằng khối có viền riêng (`chi`, `khoiV`) nên tay / chân tách được khỏi thân cùng màu lông.
import { bac, sang, thang } from "../so-sanh-opus/ve.mjs";

const kep = (t) => Math.max(0, Math.min(1, t));
const bam = (x, y) =>
  ((((x + 11) * 73856093) ^ ((y + 7) * 19349663) ^ ((x * y + 3) * 83492791)) >>> 0) % 100;

/** Bộ cọ của một khung: khối / chi có viền trong màu `R[0]`, `long` = độ gợn lông (0 = da trơn). */
export function co(v) {
  const to = (R, l, x, y, long) => {
    const h = bam(x, y);
    const g = long ? (h < 22 ? -long : h > 82 ? long : 0) : 0;
    return bac(R, kep(l + g), x, y);
  };
  /** Chi thuôn từ (x0, y0) bán kính r0 tới (x1, y1) bán kính r1. */
  const chi = (x0, y0, r0, x1, y1, r1, R, { lech = 0, long = 0.12, vien = true } = {}) => {
    const dx = x1 - x0;
    const dy = y1 - y0;
    const l2 = dx * dx + dy * dy || 1;
    const m = Math.max(r0, r1) + 2;
    const quet = (them, fn) => {
      for (let y = Math.floor(Math.min(y0, y1) - m); y <= Math.max(y0, y1) + m; y++)
        for (let x = Math.floor(Math.min(x0, x1) - m); x <= Math.max(x0, x1) + m; x++) {
          const t = kep(((x - x0) * dx + (y - y0) * dy) / l2);
          const r = r0 + (r1 - r0) * t + them;
          const nx = (x - x0 - dx * t) / r;
          const ny = (y - y0 - dy * t) / r;
          if (nx * nx + ny * ny <= 1) fn(x, y, nx, ny);
        }
    };
    if (vien) quet(0.9, (x, y) => v.px(x, y, R[0]));
    quet(0, (x, y, nx, ny) => v.px(x, y, to(R, sang(nx, ny) + lech, x, y, long)));
  };
  /** Khối elip có viền trong. */
  const khoiV = (cx, cy, rx, ry, R, { lech = 0, long = 0.12, vien = true } = {}) => {
    if (vien) v.elip(cx, cy, rx + 0.9, ry + 0.9, () => R[0]);
    v.elip(cx, cy, rx, ry, (x, y, nx, ny) => to(R, sang(nx, ny) + lech, x, y, long));
  };
  /** Chòm lông nhọn từ gốc (x, y) dài (dx, dy), bề rộng gốc w. */
  const chom = (x, y, dx, dy, w, c) => {
    const l = Math.hypot(dx, dy) || 1;
    const px = (-dy / l) * (w / 2);
    const py = (dx / l) * (w / 2);
    v.da(
      [
        [x + px, y + py],
        [x + dx, y + dy],
        [x - px, y - py],
      ],
      c,
    );
  };
  return { chi, khoiV, chom };
}

/** T-26: vượn già rêu bám, chống hai nắm tay, chữ kinh hoá thành đốm sáng bay quanh. 80x72, chân ~ hàng 66. */
export function veDaiThanhVien(v, p, nhip) {
  const { chi, khoiV, chom } = co(v);
  const L = thang(p.giap, 5, { toi: 0x1a100c, sang: 0xc09a70, cao: 0.62 });
  const X = [L[0], L[0], L[1], L[2], L[3]]; // chi phía xa: tối một bậc
  const D = thang(0xb88a68, 4, { toi: 0x4a2c20, sang: 0xf0c8a0 }); // da mặt, ngực, tay
  const R = thang(0x5f8a3c, 4, { toi: 0x22381a, sang: 0xb0d470 }); // rêu
  const b = nhip ? 1 : 0;
  v.bong(39, 65, 31, 3.4, 90);
  // chân sau: ngồi xổm, đầu gối gập
  chi(20, 47 + b, 8, 13, 57, 6, X);
  khoiV(15, 63, 6.5, 2.6, D, { long: 0, lech: -0.12 });
  // tay xa chống đất
  chi(53, 32 + b, 7, 61, 46, 5.5, X);
  chi(61, 46, 5.5, 63 + b * 2, 58, 5, X);
  khoiV(64 + b * 2, 62, 5.2, 3.6, D, { long: 0, lech: -0.12 });
  // thân: hông thấp, lưng u cao
  khoiV(27, 45 + b, 15, 14, L, { lech: -0.05 });
  khoiV(39, 33 + b, 19, 15.5, L);
  khoiV(46, 38 + b, 9.5, 9, D, { long: 0, lech: -0.05, vien: false }); // ngực da
  v.net(46, 32 + b, 46, 44 + b, D[1]);
  v.net(40, 39 + b, 52, 39 + b, D[1]);
  // chân gần
  chi(27, 50 + b, 8.5, 29, 57, 6.5, L);
  khoiV(31, 63, 7.4, 3, D, { long: 0 });
  for (const x of [28, 32, 36]) v.px(x, 64, D[0]);
  // tay gần: vai to, cẳng tay to hơn bắp, nắm đấm chống đất
  chi(33, 31 + b, 9, 43, 45 + b, 6.5, L);
  chi(43, 45 + b, 7, 46 - b * 2, 57, 7, L);
  khoiV(47 - b * 2, 62, 6.6, 4, D, { long: 0 });
  for (const x of [44, 47, 50]) v.net(x - b * 2, 61, x - b * 2, 64, D[0]);
  // chòm lông khuỷu tay, sống lưng
  for (const [x, y, dx, dy] of [
    [38, 47, -4, 6],
    [41, 51, -3, 6],
    [14, 42, -4, 5],
    [16, 49, -4, 4],
  ])
    chom(x, y + b, dx, dy, 5, L[1]);
  // rêu phủ vai + lưng: mảng dày ở mép trên, rủ xuống so le
  for (let x = 20; x <= 45; x++) {
    let y0 = 0;
    while (y0 < 60 && v.s.alpha(x, y0) !== 255) y0++;
    const day = 4 + ((x * 7) % 5) - Math.abs(x - 32) * 0.12;
    for (let k = x % 5 < 2 ? -1 : 0; k < day; k++)
      v.px(x, y0 + k, k < 1.2 ? R[3] : k < day * 0.6 ? R[2] : R[1]);
  }
  // mầm cây trên lưng, hai lá
  v.net(26, 20 + b, 25, 13 + b, 0x6a4a2a);
  chom(25, 14 + b, -6, -3, 4, R[2]);
  chom(25, 14 + b, 5, -5, 4, R[3]);
  // đầu: cúi về trước, sọ cao, mõm nhô, mày rậm bạc
  khoiV(57, 24 + b, 11, 10.5, L, { lech: 0.05 });
  chom(52, 15 + b, -3, -6, 6, L[2]);
  chom(56, 14 + b, 0, -7, 6, L[3]);
  chom(60, 15 + b, 3, -5, 5, L[2]);
  khoiV(48, 24 + b, 3.2, 4, D, { long: 0 }); // tai
  v.px(48, 24 + b, D[0]);
  khoiV(60, 25 + b, 7.6, 7.4, D, { long: 0, vien: false });
  khoiV(63, 29.5 + b, 6.4, 4.8, D, { long: 0, lech: 0.12 }); // mõm
  v.net(59, 31 + b, 67, 31 + b, D[0]);
  v.px(62, 27 + b, D[0]);
  v.px(65, 27 + b, D[0]);
  // hốc mắt tối, mắt sáng
  v.chunhat(56, 22 + b, 59, 24 + b, () => D[0]);
  v.chunhat(63, 22 + b, 66, 24 + b, () => D[0]);
  v.chunhat(57, 23 + b, 58, 23 + b, () => p.mat);
  v.chunhat(64, 23 + b, 65, 23 + b, () => p.mat);
  // mày bạc
  v.da(
    [
      [53, 20 + b],
      [60, 21.5 + b],
      [60, 23 + b],
      [54, 22 + b],
    ],
    0xd8d2c0,
  );
  v.da(
    [
      [62, 21.5 + b],
      [68, 19.5 + b],
      [68, 21.5 + b],
      [62, 23 + b],
    ],
    0xd8d2c0,
  );
  // râu quai hàm bạc
  const RAU = thang(0xb4ae9c, 4, { toi: 0x5a5448, sang: 0xfffaf0 });
  const dai = nhip ? 1 : 0;
  v.da(
    [
      [50, 27 + b],
      [54, 31 + b],
      [58, 34 + b],
      [67, 34 + b],
      [69, 31 + b],
      [68, 38 + b],
      [65 + dai, 42 + b],
      [63 + dai, 48 + b],
      [60, 43 + b],
      [57, 45 + b],
      [55, 39 + b],
      [51, 36 + b],
    ],
    (x, y) => {
      const soi = (((x + (y >> 2)) % 4) + 4) % 4;
      return bac(
        RAU,
        kep(0.72 - (y - b - 34) * 0.02 - (soi === 0 ? 0.4 : 0) + (x > 62 ? -0.05 : 0.06)),
        x,
        y,
      );
    },
  );
  v.chunhat(59, 32 + b, 59, 33 + b, () => 0xfffaf0); // nanh dưới
  v.chunhat(66, 32 + b, 66, 33 + b, () => 0xfffaf0);
  // chữ kinh hoá đốm sáng: quầng + tâm, bay vòng quanh đầu
  const DOM = nhip
    ? [
        [74, 14],
        [70, 6],
        [46, 6],
        [8, 28],
        [75, 38],
      ]
    : [
        [73, 20],
        [72, 9],
        [49, 4],
        [7, 34],
        [76, 44],
      ];
  for (const [x, y] of DOM) {
    for (let dy = -3; dy <= 3; dy++)
      for (let dx = -3; dx <= 3; dx++) {
        const d = Math.hypot(dx, dy);
        if (d <= 3) v.hoa(x + dx, y + dy, p.hon, Math.round(150 * (1 - d / 3.6)));
      }
    v.px(x, y, 0xfffbe0);
  }
}

/** T-27: vượn trắng xám khoác áo tăng hở vai, chuỗi hạt lớn, vòng kim thân sau lưng, một tay dựng chưởng. 88x80, chân ~ hàng 74. */
export function veThinhPhapVienVuong(v, p, nhip) {
  const { chi, khoiV, chom } = co(v);
  const L = thang(p.giap, 5, { toi: 0x3a3840, sang: 0xffffff, cao: 0.6 });
  const D = thang(0xb07c62, 4, { toi: 0x44281e, sang: 0xecc09c });
  const A = thang(0xd07a28, 5, { toi: 0x5a2410, sang: 0xffc060, cao: 0.6 }); // áo tăng
  const G = thang(p.kiem, 4, { toi: 0x6a4210, sang: 0xfff4c0 });
  const N = thang(0x7a3a22, 4, { toi: 0x2a100a, sang: 0xd88a58 }); // hạt gỗ
  const b = nhip ? 1 : 0;
  v.bong(44, 73, 28, 3.6, 95);
  // vòng kim thân: hai vành + tia ngắn, xoay theo nhịp
  for (let a = 0; a < 360; a += 0.8) {
    const t = (a * Math.PI) / 180;
    for (const [r, al] of [
      [29, 235],
      [28, 200],
      [27, 90],
      [30, 90],
      [24, 120],
    ])
      v.hoa(44 + Math.cos(t) * r, 33 + Math.sin(t) * r, r > 27 ? p.hon : p.kiem, al);
  }
  for (let i = 0; i < 16; i++) {
    const t = ((i + (nhip ? 0.5 : 0)) / 16) * Math.PI * 2;
    const c = Math.cos(t);
    const s = Math.sin(t);
    const l = i % 2 ? 1.5 : 3;
    for (let r = 24.5; r < 24.5 + l; r += 0.5) v.px(44 + c * r, 33 + s * r, G[2]);
  }
  // chân: đứng tấn rộng
  chi(35, 53, 8, 27, 63, 6.5, L, { lech: -0.05 });
  chi(53, 53, 8, 61, 63, 6.5, L, { lech: -0.12 });
  chi(27, 63, 6, 26, 68, 5, L, { lech: -0.05 });
  chi(61, 63, 6, 62, 68, 5, L, { lech: -0.12 });
  khoiV(24, 71.5, 7, 2.8, D, { long: 0 });
  khoiV(64, 71.5, 7, 2.8, D, { long: 0, lech: -0.08 });
  for (const x of [20, 23, 26, 62, 65, 68]) v.px(x, 72, D[0]);
  // tay trái màn hình (tay hạ): nắm đấm ngang hông
  const t = nhip ? 4 : 0; // nhịp 2 co tay lên thủ quyền
  chi(26, 32 + b, 8.5, 16 - t / 2, 43 + b - t / 2, 7, L);
  chi(16 - t / 2, 43 + b - t / 2, 7, 20, 54 + b - t, 6.4, L);
  khoiV(21, 57 + b - t, 6, 5, D, { long: 0 });
  for (const y of [55, 57, 59]) v.net(22, y + b - t, 26, y + b - t, D[0]);
  // thân
  khoiV(44, 45 + b, 15, 13, L);
  khoiV(44, 33 + b, 20, 13.5, L);
  // ngực hở bên trái màn hình
  khoiV(36, 34 + b, 7, 6.5, D, { long: 0, vien: false });
  v.net(31, 40 + b, 41, 40 + b, D[1]);
  // áo tăng: từ vai phải màn hình chéo xuống hông trái, nếp theo đường chéo
  const nepAo = (x, y) => {
    const u = x * 0.62 + (y - b) * 0.78;
    const n = ((u % 7) + 7) % 7;
    const l = 0.62 - (x - 44) * 0.012 - (y - 40) * 0.008 + (n < 1.3 ? -0.34 : n < 2.6 ? 0.2 : 0);
    return bac(A, kep(l), x, y);
  };
  v.da(
    [
      [50, 20 + b],
      [64, 25 + b],
      [65, 38 + b],
      [61, 52 + b],
      [27, 52 + b],
      [28, 45 + b],
      [42, 36 + b],
    ],
    nepAo,
  );
  // mép áo viền vàng
  for (const o of [0, 1]) {
    v.net(49, 20 + b + o, 41, 36 + b + o, o ? G[1] : G[3]);
    v.net(41, 36 + b + o, 27, 45 + b + o, o ? G[1] : G[3]);
  }
  // vạt dưới: xoè giữa hai chân, đung đưa theo nhịp
  const lac = nhip ? 2 : -1;
  v.da(
    [
      [28, 51 + b],
      [61, 51 + b],
      [59 + lac, 64],
      [52 + lac, 62],
      [45 + lac, 67],
      [37 + lac, 63],
      [29 + lac, 65],
    ],
    (x, y) => {
      const u = x - lac * ((y - 51) / 14);
      const n = ((u % 8) + 8) % 8;
      return bac(A, kep(0.5 - (y - 52) * 0.012 + (n < 1.5 ? -0.36 : n < 3.5 ? 0.18 : 0)), x, y);
    },
  );
  // đai vàng
  v.chunhat(28, 50 + b, 60, 53 + b, (x, y) =>
    y === 50 + b ? G[3] : y === 53 + b ? G[0] : G[(x >> 2) % 2 ? 2 : 1],
  );
  // tay phải màn hình: dựng chưởng trước ngực, tay áo rộng
  chi(62, 32 + b, 8.5, 71, 44 + b, 7, A, { long: 0, lech: -0.05 });
  chi(71, 44 + b, 6.4, 66, 34 + b, 5.4, L);
  v.net(66, 48 + b, 76, 46 + b, G[2]);
  // bàn tay chưởng: bốn ngón khép + ngón cái
  khoiV(65, 28 + b, 5, 5, D, { long: 0 });
  for (const [x, h] of [
    [61, 7],
    [63.6, 9.5],
    [66.2, 11],
    [68.8, 8.5],
  ])
    chi(x, 26 + b, 1.2, x, 26 - h + b, 1.1, D, { long: 0, lech: 0.12 });
  chi(60.5, 30 + b, 1.4, 58, 26 + b, 1.2, D, { long: 0 });
  // chuỗi hạt lớn quanh cổ
  for (let i = 0; i <= 8; i++) {
    const t = Math.PI * (0.02 + (i / 8) * 0.96);
    const x = 44 + Math.cos(t) * 15.5;
    const y = 27 + b + Math.sin(t) * 15;
    if (i === 4) khoiV(x, y + 0.5, 3.4, 3.4, G, { long: 0 });
    else {
      khoiV(x, y, 2.3, 2.3, N, { long: 0 });
      v.px(x - 1, y - 1, 0xf0b080);
    }
  }
  // đầu: tròn, lông trắng, mặt da hình tim, vòng kim cô
  khoiV(33.5, 19 + b, 3.4, 4, D, { long: 0 });
  khoiV(54.5, 19 + b, 3.4, 4, D, { long: 0, lech: -0.1 });
  khoiV(44, 17 + b, 11, 11, L, { lech: 0.05 });
  for (const [x, dx, dy, c] of [
    [34, -4, 6, L[2]],
    [36, -2, 8, L[3]],
    [54, 4, 6, L[1]],
    [52, 2, 8, L[2]],
  ])
    chom(x, 21 + b, dx, dy, 5, c);
  khoiV(40, 17.5 + b, 4.6, 4.6, D, { long: 0, vien: false });
  khoiV(48, 17.5 + b, 4.6, 4.6, D, { long: 0, vien: false });
  khoiV(44, 23 + b, 6.8, 4.8, D, { long: 0, lech: 0.1 });
  v.net(40, 25 + b, 48, 25 + b, D[0]);
  v.px(39, 24 + b, D[0]);
  v.px(49, 24 + b, D[0]);
  v.px(42, 21 + b, D[0]);
  v.px(46, 21 + b, D[0]);
  // mắt nhắm hờ: mi tối, khe sáng
  for (const x of [38, 47]) {
    v.chunhat(x, 16 + b, x + 3, 18 + b, () => D[0]);
    v.chunhat(x + 1, 17 + b, x + 2, 17 + b, () => p.mat);
  }
  v.net(36, 14 + b, 42, 15.5 + b, L[4]);
  v.net(52, 14 + b, 46, 15.5 + b, L[3]);
  // vòng kim cô + ấn giữa trán
  for (let x = 34; x <= 54; x++) {
    const y = Math.round(11.5 + b - Math.sqrt(Math.max(0, 1 - ((x - 44) / 11) ** 2)) * -1.6);
    v.px(x, y, x < 46 ? G[3] : G[2]);
    v.px(x, y + 1, G[0]);
  }
  khoiV(44, 12.5 + b, 1.8, 1.8, G, { long: 0 });
}

/** T-28: hổ trắng vằn đen bước sang phải, vết máu Bạch Hổ trên trán, cỏ sắc như dao dưới chân. 88x80, chân ~ hàng 72. */
export function veBachSatHoVuong(v, p, nhip) {
  const { chi, khoiV, chom } = co(v);
  const L = thang(p.giap, 5, { toi: 0x4a5468, sang: 0xffffff, cao: 0.6 });
  const X = [L[0], L[0], L[1], L[1], L[2]];
  const V = 0x20222e;
  const b = nhip ? 1 : 0;
  const s = nhip ? 3 : -2;
  v.bong(43, 72, 35, 3.6, 95);
  // cỏ dao phía sau
  const co1 = (x, h, ng, c) => {
    chom(x, 73, ng, -h, 2.6, c);
    v.net(x, 73, x + ng, 73 - h, 0xf4fbff);
  };
  for (const [x, h, ng] of [
    [8, 10, -2],
    [13, 14, 1],
    [36, 9, -1],
    [44, 11, 2],
    [76, 13, 2],
    [79, 9, 2],
  ])
    co1(x, h, ng + (nhip ? 1 : 0), 0x7f9ab4);
  // đuôi: vòng lên, chóp đen
  const D0 = [
    [14, 36],
    [6, 30],
    [5, 20],
    [11 + s * 0.6, 12],
  ];
  for (let i = 0; i < 3; i++)
    chi(D0[i][0], D0[i][1] + b, 3 - i * 0.3, D0[i + 1][0], D0[i + 1][1] + b, 2.7 - i * 0.3, L);
  khoiV(D0[3][0], D0[3][1] + b, 2.8, 3, [V, V, 0x343848, 0x4a5064], { long: 0 });
  for (const [x, y] of [
    [8, 32],
    [5, 26],
    [6, 19],
  ])
    for (let i = -3; i <= 3; i++)
      if (v.s.alpha(x + i, y + b) === 255) {
        v.px(x + i, y + b, V);
        v.px(x + i, y + 1 + b, V);
      }
  // chân: gối, cổ, bàn có vuốt
  const chan = (x, y, gx, gy, cx, R, to) => {
    chi(x, y + b, to, gx, gy, to * 0.68, R);
    chi(gx, gy, to * 0.68, cx, 67, to * 0.58, R);
    khoiV(cx + 2, 70, to * 0.8, 2.8, R, { lech: 0.08 });
    for (const k of [0, 2, 4]) v.px(cx + 1 + k, 72, 0x30343f);
  };
  chan(26, 45, 24 + s, 57, 21 + s * 1.6, X, 8);
  chan(56, 44, 59 - s, 57, 60 - s * 1.6, X, 7.5);
  // thân: hông, bụng thóp, vai u
  khoiV(25, 38 + b, 14, 12.5, L);
  khoiV(40, 38 + b, 17, 10.5, L, { vien: false });
  khoiV(54, 35 + b, 15, 14.5, L);
  khoiV(40, 46 + b, 13, 3.4, L, { vien: false, lech: 0.1 });
  chan(22, 44, 17 - s, 57, 14 - s * 1.6, L, 8.5);
  chan(52, 45, 53 + s, 58, 51 + s * 1.6, L, 8);
  // vằn: vệt nhọn hai đầu, cong theo thân
  const van = (x0, y0, xm, ym, x1, y1, day) => {
    for (let t = 0; t <= 1; t += 0.02) {
      const q = 1 - t;
      const x = q * q * x0 + 2 * q * t * xm + t * t * x1;
      const y = q * q * y0 + 2 * q * t * ym + t * t * y1;
      const r = (day / 2) * Math.sin(Math.PI * (0.15 + t * 0.85));
      for (let k = -r; k <= r; k += 0.5) {
        const xx = Math.round(x + k);
        const yy = Math.round(y);
        if (v.s.alpha(xx, yy) === 255) v.px(xx, yy, V);
      }
    }
  };
  for (const a of [
    [18, 27, 13, 34, 17, 42, 3],
    [25, 25, 21, 33, 26, 41, 3.2],
    [33, 27, 29, 34, 33, 42, 3],
    [41, 27, 37, 34, 41, 41, 3],
    [49, 21, 44, 30, 47, 40, 3.4],
    [57, 21, 52, 30, 54, 39, 3.2],
    [34, 49, 36, 45, 40, 44, 2],
    [58, 46, 56, 42, 59, 38, 2.4],
  ])
    van(a[0], a[1] + b, a[2], a[3] + b, a[4], a[5] + b, a[6]);
  for (const [x, y] of [
    [21, 50],
    [18 - s, 55],
    [15 - s, 61],
    [52, 51],
    [53 + s, 56],
    [52 + s, 62],
  ])
    van(x - 5, y, x, y + 2, x + 3, y, 2.2);
  // bờm má + đầu
  const hy = b * 1.5;
  for (const [x, y, dx, dy, c] of [
    [58, 18, -7, 3, L[2]],
    [57, 25, -8, 5, L[2]],
    [59, 32, -6, 7, L[1]],
    [64, 36, -3, 8, L[2]],
    [69, 37, 1, 7, L[3]],
  ])
    chom(x, y + hy, dx, dy, 7, c);
  for (const [x, dx] of [
    [60, -2],
    [72, 2],
  ]) {
    chom(x, 17 + hy, dx, -8, 8, V);
    chom(x, 17 + hy, dx * 0.7, -5.5, 4.6, 0xd8a0a8);
  }
  khoiV(66, 24 + hy, 11.5, 10.5, L, { lech: 0.06 });
  khoiV(71, 30 + hy, 8, 6, L, { lech: 0.14, long: 0 });
  // mồm hé: lòng đỏ + nanh
  v.da(
    [
      [66, 32 + hy],
      [78, 31 + hy],
      [76, 37 + hy],
      [68, 37 + hy],
    ],
    0x6a1420,
  );
  v.da(
    [
      [67, 36 + hy],
      [77, 36 + hy],
      [75, 39 + hy],
      [69, 39 + hy],
    ],
    (x, y) => bac(L, 0.6, x, y),
  );
  for (const x of [68, 75]) chom(x, 32 + hy, 0, 5, 2.4, 0xfffdf0);
  v.da(
    [
      [72, 26 + hy],
      [78, 26 + hy],
      [75, 29.5 + hy],
    ],
    0xc86878,
  ); // mũi
  // mắt
  for (const x of [63, 72]) {
    v.chunhat(x, 21 + hy, x + 4, 24 + hy, () => V);
    v.chunhat(x + 1, 22 + hy, x + 3, 23 + hy, () => p.mat);
    v.px(x + (x < 66 ? 3 : 1), 23 + hy, 0x0a2030);
  }
  // vằn mặt + giọt máu Bạch Hổ giữa trán
  for (const [x0, y0, x1, y1] of [
    [56, 21, 60, 23],
    [56, 27, 61, 28],
    [58, 32, 62, 31],
    [63, 15, 65, 17],
    [72, 15, 70, 17],
  ]) {
    v.net(x0, y0 + hy, x1, y1 + hy, V);
    v.net(x0, y0 + 1 + hy, x1 - 1, y1 + hy, V);
  }
  // mày xếch đè mí trên: ánh nhìn dữ
  v.da(
    [
      [60, 17.5 + hy],
      [68, 21.5 + hy],
      [68, 23 + hy],
      [60, 20 + hy],
    ],
    V,
  );
  v.da(
    [
      [78, 17.5 + hy],
      [71, 21.5 + hy],
      [71, 23 + hy],
      [78, 20 + hy],
    ],
    V,
  );
  v.da(
    [
      [69.5, 12 + hy],
      [71.4, 17 + hy],
      [69.5, 19.8 + hy],
      [67.6, 17 + hy],
    ],
    p.hon,
  );
  v.px(69, 16 + hy, 0xff9a8a);
  // nếp nhăn mõm
  v.net(68, 26 + hy, 70, 28 + hy, L[1]);
  v.net(80 - 1, 26 + hy, 78, 28 + hy, L[1]);
  // cỏ dao phía trước (che bàn chân một phần)
  for (const [x, h, ng] of [
    [6, 7, -2],
    [28, 7, 1],
    [33, 5, 2],
    [66, 8, -1],
    [71, 6, 2],
  ])
    co1(x, h, ng - (nhip ? 1 : 0), 0xa8c0d8);
  // sát khí: vệt lưỡi dao bạc bay ngang lưng
  for (const [x, y, l] of nhip
    ? [
        [20, 14, 12],
        [38, 9, 9],
        [80, 48, 6],
      ]
    : [
        [24, 11, 12],
        [35, 16, 9],
        [78, 53, 6],
      ])
    for (let i = 0; i < l; i++) {
      v.hoa(x + i, y - i * 0.35, 0xe8f6ff, Math.round(230 * Math.sin((Math.PI * (i + 0.5)) / l)));
      v.hoa(
        x + i,
        y + 1 - i * 0.35,
        0x9ac0e0,
        Math.round(120 * Math.sin((Math.PI * (i + 0.5)) / l)),
      );
    }
}

/** T-29: gấu khổng lồ đứng thẳng, vết thệ ấn Tuyết Bằng (chim xoè cánh) khắc trên ngực, vai mọc đá phủ tuyết. 96x88, chân ~ hàng 82. */
export function veUHungVuong(v, p, nhip) {
  const { chi, khoiV, chom } = co(v);
  const L = thang(p.giap, 5, { toi: 0x140c08, sang: 0xb08a60, cao: 0.6 });
  const M = thang(0xa8845c, 4, { toi: 0x3c2818, sang: 0xf0d4a8 }); // mõm, gan bàn chân
  const A = thang(0x7c8088, 4, { toi: 0x26282e, sang: 0xc8ccd0 }); // đá vai
  const VUOT = 0xe8dcc0;
  const b = nhip ? 1 : 0;
  v.bong(48, 82, 34, 3.8, 95);
  // chân trụ ngắn, dày
  for (const [x, cx, lech] of [
    [35, 30, -0.04],
    [61, 66, -0.14],
  ]) {
    chi(x, 62, 12, cx, 71.5, 9.5, L, { lech });
    khoiV(cx, 79, 11, 3.4, L, { lech });
    for (const k of [-8, -4, 0, 4, 8]) chom(cx + k, 80, 0, 4, 3, VUOT);
  }
  // tay bên phải màn hình: buông, vuốt chĩa xuống
  chi(70, 36 + b, 11, 81, 50 + b, 9, L, { lech: -0.1 });
  chi(81, 50 + b, 9, 80, 61 + b, 8, L, { lech: -0.1 });
  khoiV(80, 65 + b, 8.5, 6, L, { lech: -0.06 });
  for (const k of [-6, -2, 2, 6]) chom(80 + k, 69 + b, -1, 7, 3.2, VUOT);
  // thân: bụng phệ, ngực rộng
  khoiV(48, 55 + b, 24, 18, L, { lech: -0.03 });
  khoiV(48, 39 + b, 26, 17, L);
  khoiV(48, 58 + b, 14, 12, M, { lech: -0.28, vien: false }); // bụng lông nhạt
  for (const [x, y, dx] of [
    [36, 66, -2],
    [42, 69, -1],
    [48, 70, 0],
    [54, 69, 1],
    [60, 66, 2],
  ])
    chom(x, y + b, dx, 6, 6, L[2]);
  // tay bên trái màn hình: nhịp 1 co ngang hông, nhịp 2 giơ cao sắp giáng chưởng
  const tay = nhip ? { k: [11, 31], c: [12, 20], h: -1 } : { k: [15, 50], c: [16, 60], h: 1 };
  chi(26, 36 + b, 11, tay.k[0], tay.k[1], 9, L, { lech: 0.03 });
  chi(tay.k[0], tay.k[1], 9, tay.c[0], tay.c[1], 8, L, { lech: 0.03 });
  const by = tay.c[1] + tay.h * 4;
  khoiV(tay.c[0], by, 8.5, 6.5, L, { lech: 0.05 });
  if (nhip) {
    khoiV(tay.c[0] + 0.5, by + 1, 4, 3, M, { long: 0, vien: false }); // gan bàn tay
    for (const k of [-5, -2, 1, 4])
      khoiV(tay.c[0] + k + 0.5, by - 3.4, 1.2, 1.2, M, { long: 0, vien: false });
  }
  for (const k of [-6, -2, 2, 6]) chom(tay.c[0] + k, by + tay.h * 4, 0, tay.h * 6.5, 3.2, VUOT);
  // đá mọc trên hai vai, đỉnh phủ tuyết
  for (const [x, y, dx, h, w] of [
    [22, 32, -7, 14, 9],
    [29, 27, -5, 15, 10],
    [67, 27, 5, 15, 10],
    [74, 32, 7, 14, 9],
  ]) {
    chom(x, y + b, dx, -h, w + 2, A[0]);
    chom(x, y + b, dx, -h + 1.5, w, x < 48 ? A[2] : A[1]);
    chom(x - 1.5, y + b, dx, -h + 3, w * 0.4, x < 48 ? A[3] : A[2]);
    chom(x + dx * 0.6, y - h * 0.6 + b, dx * 0.4, -h * 0.4, w * 0.5, 0xf2f8ff);
  }
  // THỆ ẤN Tuyết Bằng: bóng chim xoè cánh khắc trên ngực, mép sẹo tối, lòng sáng băng (đậm dần về đầu cánh)
  const cy = 43 + b;
  const nua = [
    [48, cy - 2],
    [44, cy - 2],
    [38, cy - 7],
    [30, cy - 8],
    [33, cy - 4],
    [31, cy - 3],
    [35, cy + 0],
    [34, cy + 1.5],
    [39, cy + 3],
    [44, cy + 4],
    [46, cy + 6],
    [43, cy + 11],
    [48, cy + 9],
  ];
  const chim = [...nua, ...nua.map(([x, y]) => [96 - x, y]).reverse()];
  for (const [ox, oy] of [
    [-1, 0],
    [1, 0],
    [0, -1],
    [0, 1],
  ])
    v.da(
      chim.map(([x, y]) => [x + ox, y + oy]),
      L[0],
    );
  // hoà một phần vào lông để ra vết khắc, không phải hình dán; rãnh lông cánh để trống thành sẹo tối
  v.da(chim, (x, y) => {
    const u = Math.abs(x + 0.5 - 48);
    if (u > 4 && (Math.round(u * 0.5 + (y - cy) * 1.2) & 3) === 0) return L[0];
    v.hoa(x, y, p.hon, u < 2 ? 225 : 150 + Math.round(u * 3));
    return null;
  });
  v.elip(48, cy - 4, 2.9, 3.3, () => L[0]); // đầu chim ngoảnh phải
  v.elip(48, cy - 4, 2, 2.4, () => p.hon);
  chom(49.5, cy - 4, 3.5, 1, 2.4, p.hon);
  // đầu: to, tai tròn, trán rộng, mõm vuông
  for (const x of [36, 60]) {
    khoiV(x, 12 + b, 5, 5, L, { lech: x < 48 ? 0.05 : -0.08 });
    khoiV(x, 13 + b, 2.6, 2.6, M, { lech: -0.3, long: 0, vien: false });
  }
  khoiV(48, 20 + b, 15.5, 12.5, L, { lech: 0.05 });
  for (const [x, dx, c] of [
    [34, -4, L[2]],
    [38, -3, L[1]],
    [58, 3, L[1]],
    [62, 4, L[1]],
  ])
    chom(x, 26 + b, dx, 7, 6, c);
  khoiV(48, 25 + b, 8.5, 7, M, { long: 0 });
  v.elip(48, 21.5 + b, 3.8, 2.4, () => 0x18100c); // mũi
  v.px(46, 20 + b, 0x6a5a54);
  v.net(48, 24 + b, 48, 26 + b, M[0]);
  // miệng gầm: nhịp 2 há rộng
  const ha = nhip ? 4 : 2;
  v.da(
    [
      [42, 27 + b],
      [54, 27 + b],
      [53, 27 + ha + b],
      [43, 27 + ha + b],
    ],
    0x5a1218,
  );
  for (const x of [43.5, 52.5]) chom(x, 27 + b, 0, 4, 2.6, 0xfff6e0);
  // mắt hổ phách dưới mày sụp
  for (const x of [39, 54]) {
    v.chunhat(x, 17 + b, x + 3, 19 + b, () => L[0]);
    v.chunhat(x + 1, 18 + b, x + 2, 18 + b, () => p.mat);
  }
  v.net(37, 14 + b, 43, 17 + b, L[0]);
  v.net(59, 14 + b, 53, 17 + b, L[0]);
  // sẹo cũ chéo qua trán
  v.net(50, 9 + b, 55, 15 + b, M[2]);
}
