// HỔ TỘC TỰ LÀM (Liệt Hổ Hoang, #2556: Q-68..74). CHỜ DUYỆT: chỉ ra trang duyệt; game vẫn mượn khung Hắc Hổ đổi màu qua `art`
// (`shared/src/game.ts`) cho tới khi người dùng tick T. Giữ ĐÚNG cỡ khung 48x48 và đường chân của Hắc Hổ, quay sang PHẢI, hai nhịp.
// Mỗi loài một TƯ THẾ và một nét riêng theo lời kể; số mã theo thứ tự trong `MONSTERS` (đúng cách `ma-co-dinh.py` cấp số).
import { bac, mix, thang, Ve } from "../so-sanh-opus/ve.mjs";
import { co } from "./trum-vien-ho.mjs";

export const HO_NGAY = "2026-12-24";
const khung = { w: 48, h: 48, muon: "ho" };
/** `muon` / `nhuom`: hình đang mượn trong game (khớp `art` của `shared/src/game.ts`, test canh) để dựng ô "hiện tại" ở trang duyệt. */
export const HO_TU_LAM = {
  ho_au: {
    ...khung,
    ma: "Q-68",
    ten: "Hổ Ấu",
    nhuom: 0xd8b060,
    long: 0xdca044,
    van: 0x9a6428,
    mat: 0x70d8b0,
    chu_thich:
      "Hổ Ấu 48x48 x2 nhịp: hổ con đầu to chân ngắn, vằn còn mờ, thiếu một răng nanh, nhịp 2 chồm hai chân trước, đuôi dựng",
  },
  bach_van_thieu_ho: {
    ...khung,
    ma: "Q-69",
    ten: "Bạch Văn Thiếu Hổ",
    nhuom: 0xe8e4da,
    long: 0xdcdde0,
    van: 0x2a2c3a,
    mat: 0x50b0f0,
    chu_thich:
      "Bạch Văn Thiếu Hổ 48x48 x2 nhịp: hổ trắng choai mảnh dẻ ép sát đất rình mồi sau bụi cỏ, mông nhổm, đuôi ngoắc theo nhịp",
  },
  ho_van: {
    ...khung,
    ma: "Q-70",
    ten: "Ban Văn Hổ",
    nhuom: 0xc98a2a,
    long: 0xd88828,
    van: 0x24181c,
    mat: 0xe0f060,
    chu_thich:
      "Ban Văn Hổ 48x48 x2 nhịp: hổ vàng cam vằn đen dày sải bước giữa lau sậy, bông lau đung đưa che một phần chân",
  },
  ho_kim_cuong: {
    ...khung,
    ma: "Q-71",
    ten: "Kim Trảo Hổ",
    nhuom: 0xe0a020,
    long: 0xb87020,
    van: 0x3a1c18,
    mat: 0xffe060,
    chu_thich:
      "Kim Trảo Hổ 48x48 x2 nhịp: hổ đứng chồm giơ bộ vuốt vàng dài, há miệng gầm, lá rụng bay NGƯỢC lên quanh đầu",
  },
  bach_van_manh_ho: {
    ...khung,
    ma: "Q-72",
    ten: "Bạch Văn Mãnh Hổ",
    nhuom: 0xf4f0e8,
    long: 0xe8e8ea,
    van: 0x262a3a,
    mat: 0x60c8ff,
    chu_thich:
      "Bạch Văn Mãnh Hổ 48x48 x2 nhịp: hổ trắng to như trâu, vai u, cổ bờm dày, một vằn ngang đậm giữa trán, bước nặng tung bụi",
  },
  ho_liet_vuong: {
    ...khung,
    ma: "Q-73",
    ten: "Liệt Hổ Tướng",
    nhuom: 0xb0401a,
    long: 0xb8481e,
    van: 0x24100e,
    mat: 0xffc030,
    chu_thich:
      "Liệt Hổ Tướng 48x48 x2 nhịp: hổ đỏ ngồi thẳng như tướng, miệng ngậm kín, vết đao cũ chéo trán qua mắt, khăn choàng rách sau vai",
  },
  bach_ngach_ho: {
    ...khung,
    ma: "Q-74",
    ten: "Bạch Ngạch Hổ",
    nhuom: 0xcfc7b0,
    long: 0x8c8070,
    van: 0x201c20,
    mat: 0xb0ff80,
    chu_thich:
      "Bạch Ngạch Hổ 48x48 x2 nhịp: hổ xám nâu cúi đầu rón bước, trán trắng có vằn nhọn xếp tầng, đom đóm tắt dần quanh chân",
  },
};

/** Vẽ một khung (nhịp `buoc` 0 / 1) của loài `id`; trả `{ w, h, data }` RGBA. */
export function veHo(id, buoc) {
  const p = HO_TU_LAM[id];
  if (!p) throw new Error(`veHo: không có loài '${id}'`);
  const v = new Ve(p.w, p.h);
  const { chi, khoiV, chom } = co(v);
  const nhip = buoc % 2 === 1;
  const b = nhip ? 1 : 0;
  const L = thang(p.long, 5, { toi: 0x1c1420, sang: 0xfffaec, cao: 0.6 });
  const X = [L[0], L[0], L[1], L[1], L[2]]; // chi phía xa
  const B = thang(mix(p.long, 0xfff4e0, 0.72), 4, { toi: 0x4a3a3c, sang: 0xffffff }); // bụng, má, mõm
  const V = p.van;
  const tron = { long: 0, vien: false };

  /** Vằn nhọn hai đầu, cong; chỉ đè lên điểm đã đặc. */
  const van = (x0, y0, xm, ym, x1, y1, day = 1.8, c = V) => {
    for (let t = 0; t <= 1; t += 0.03) {
      const q = 1 - t;
      const x = q * q * x0 + 2 * q * t * xm + t * t * x1;
      const y = q * q * y0 + 2 * q * t * ym + t * t * y1;
      const r = (day / 2) * Math.sin(Math.PI * (0.15 + t * 0.85));
      for (let k = -r; k <= r; k += 0.5) {
        const xx = Math.round(x + k);
        const yy = Math.round(y);
        if (v.s.alpha(xx, yy) === 255) v.px(xx, yy, c);
      }
    }
  };
  /** Đuôi qua các điểm, khoang vằn cách đều, chóp sẫm. */
  const duoi = (pts, r = 1.6) => {
    for (let i = 0; i + 1 < pts.length; i++) {
      chi(...pts[i], r, ...pts[i + 1], r, L, { long: 0 });
      if (i) khoiV(...pts[i], r * 0.95, r * 0.7, [V, V, V], tron);
    }
    khoiV(...pts.at(-1), r + 0.3, r + 0.3, [V, V, mix(V, 0xffffff, 0.15)], tron);
  };
  /** Chân ba khúc: hông (x, y) -> gối (gx, gy) -> bàn (cx, cy). */
  const chan = (x, y, r, gx, gy, cx, cy, R, vuot = 0xf0e8d8) => {
    chi(x, y, r, gx, gy, r * 0.66, R);
    chi(gx, gy, r * 0.66, cx, cy - 1.5, r * 0.56, R);
    khoiV(cx + 1, cy, r * 0.78, 1.7, R, { long: 0, lech: 0.12 });
    if (R === L) for (const k of [0, 2]) v.px(cx + 1 + k, cy + 1, vuot);
  };
  /**
   * Đầu hổ quay phải ba phần tư: má bờm, tai tròn, mõm trắng, mũi hồng, hai mắt.
   * `mieng`: 0 ngậm, > 0 há (cao tính bằng điểm); `tai` = độ cụp.
   */
  const dau = (x, y, r, { mieng = 0, tai = 0, bom = 1, nanh = 2, hien = false } = {}) => {
    for (const [ax, ay, dx, dy, c] of [
      [-0.75, -0.1, -0.55, 0.3, L[2]],
      [-0.75, 0.35, -0.5, 0.55, B[1]],
      [-0.4, 0.7, -0.3, 0.6, B[2]],
    ])
      chom(x + ax * r, y + ay * r, dx * r * bom, dy * r * bom, r * 0.7, c);
    for (const [ex, c] of [
      [-0.62, L[2]],
      [0.52, L[1]],
    ]) {
      khoiV(x + ex * r, y - r * (0.82 - tai), r * 0.34, r * 0.36, [L[0], c, L[3]], { long: 0 });
      v.px(x + ex * r, y - r * (0.8 - tai), 0xd89098);
    }
    khoiV(x, y, r, r * 0.92, L, { lech: 0.06 });
    khoiV(x - r * 0.35, y + r * 0.48, r * 0.5, r * 0.4, B, tron); // má
    if (mieng) {
      const my = Math.round(y + r * 0.62);
      v.da(
        [
          [x + r * 0.05, my - 1],
          [x + r * 1.05, my - 1],
          [x + r * 0.9, my + mieng],
          [x + r * 0.25, my + mieng],
        ],
        0x6a1420,
      );
      khoiV(x + r * 0.55, my + mieng + 0.6, r * 0.42, 1.2, B, tron); // hàm dưới
    }
    khoiV(x + r * 0.55, y + r * 0.38, r * 0.56, r * 0.36, B, { ...tron, lech: 0.15 }); // mõm
    const mx = Math.round(x + r * 0.72);
    const mu = Math.round(y + r * 0.18);
    v.chunhat(mx, mu, mx + 1, mu, () => 0xc86070);
    if (mieng) {
      const ny = Math.round(y + r * 0.72);
      for (let k = 0; k < nanh; k++) {
        const nx = Math.round(x + r * (k ? 0.22 : 0.9));
        v.chunhat(nx, ny, nx, ny + 1, () => 0xfffdf0);
      }
    } else v.net(x + r * 0.25, y + r * 0.68, x + r * 0.95, y + r * 0.62, L[0]);
    for (const ex of [-0.12, 0.52]) {
      const ix = Math.round(x + ex * r);
      const iy = Math.round(y - r * 0.12);
      const toi = mix(V, 0x000000, 0.4);
      // mắt 2x2 có con ngươi, mày xếch về phía mũi (hổ con: mày ngang, mắt tròn)
      v.chunhat(ix - 1, iy - 1, ix + 1, iy + 1, () => toi);
      v.chunhat(ix, iy - 1, ix + 1, iy, () => p.mat);
      v.px(ix + 1, iy, toi);
      const xa = ex > 0;
      if (hien) v.net(ix - 1, iy - 2, ix + 1, iy - 2, V);
      else v.net(ix - 1, iy - (xa ? 1 : 3), ix + 1, iy - (xa ? 3 : 1), V);
    }
  };
  /** Vằn má + (`tran`) hai vằn ngắn trên trán. */
  const vanMat = (x, y, r, tran = true) => {
    van(x - r * 0.95, y - r * 0.1, x - r * 0.7, y, x - r * 0.45, y - r * 0.05, 1.4);
    van(x - r * 0.9, y + r * 0.35, x - r * 0.7, y + r * 0.4, x - r * 0.45, y + r * 0.3, 1.4);
    if (tran)
      for (const k of [-0.18, 0.2])
        van(x + k * r, y - r * 0.9, x + k * r, y - r * 0.6, x + k * r * 0.7, y - r * 0.4, 1.4);
  };

  if (id === "ho_au") {
    v.bong(23, 43, 14, 2, 85);
    const d = nhip ? 3 : 0; // chồm trước
    duoi(
      nhip
        ? [
            [11, 30],
            [7, 24],
            [8, 17],
            [11, 13],
          ]
        : [
            [11, 32],
            [6, 28],
            [5, 21],
            [8, 17],
          ],
      1.5,
    );
    chan(15, 34, 3.6, 13, 38, 12, 42, X);
    chan(27, 33 - d, 3, 30 + d, 38 - d * 1.5, 31 + d, 42 - d * 2, X);
    khoiV(16, 32, 6.6, 6.2, L);
    khoiV(23, 31 - d * 0.6, 8, 6.4, L, { vien: false });
    khoiV(22, 35 - d * 0.5, 6, 2.4, B, tron);
    chan(17, 34, 4, 17, 38, 16, 42, L);
    chan(25, 33 - d, 3.4, 26 + d, 38 - d * 1.5, 26 + d * 1.6, 42 - d * 2, L);
    for (const x of [13, 17, 21]) van(x, 25 - (x > 18 ? d * 0.5 : 0), x - 2, 29, x, 33, 1.7);
    dau(30, 21 - d * 0.7, 9.6, { mieng: nhip ? 3 : 2, bom: 0.6, nanh: 1, hien: true });
    vanMat(30, 21 - d * 0.7, 9.6);
  }

  if (id === "bach_van_thieu_ho") {
    const C = thang(0x7a9a58, 4, { toi: 0x24381c, sang: 0xd8f0a0 });
    v.bong(23, 43, 18, 2, 85);
    // đuôi ngoắc cao: trái / phải theo nhịp
    duoi(
      nhip
        ? [
            [9, 28],
            [5, 22],
            [7, 15],
            [12, 12],
          ]
        : [
            [9, 28],
            [5.5, 23],
            [4.8, 16],
            [4.6, 10],
          ],
      1.4,
    );
    chan(13, 32, 4, 9, 37, 12, 42, X);
    khoiV(13, 29 - b, 7.2, 6.8, L); // mông nhổm
    chi(14, 30 - b, 5.4, 28, 34, 4.6, L);
    khoiV(28, 34.5, 6, 5, L, { vien: false });
    khoiV(21, 37, 8, 1.8, B, tron);
    chan(15, 32, 4.4, 10, 38, 14, 42, L);
    // chân trước duỗi sát đất
    chi(29, 37, 2.8, 38, 41, 2, L);
    khoiV(39.5, 42, 2.8, 1.6, L, { long: 0, lech: 0.12 });
    chi(26, 37, 2.8, 31 + b * 2, 41.4, 2, L);
    khoiV(33 + b * 2, 42, 2.8, 1.6, L, { long: 0, lech: 0.12 });
    for (const [x, y] of [
      [9, 24],
      [13, 22.5],
      [17, 25],
      [21, 27.5],
      [25, 29],
    ])
      van(x, y - b * 0.6, x - 2.4, y + 5, x + 0.4, y + 9, 1.8);
    dau(34, 29 + b, 7.4, { tai: 0.12, bom: 0.8 });
    vanMat(34, 29 + b, 7.4);
    // bụi cỏ trước mặt
    for (const [x, h, n] of [
      [21, 7, -1],
      [24, 10, 1],
      [27, 6, -2],
      [40, 10, 1],
      [42, 13, 0],
      [44, 8, 0],
    ])
      chom(x, 44, n + (nhip ? 1 : -0.5), -h, 2.6, C[(x % 3) + 1]);
  }

  if (id === "ho_van") {
    const C = thang(0xb8a860, 4, { toi: 0x4c4020, sang: 0xf8ecb0 });
    const lau = (x, h, n) => {
      const g = n + (nhip ? 1.5 : -0.5);
      v.net(x, 43, x + g, 43 - h, C[1]);
      chi(x + g, 43 - h, 1.3, x + g * 1.5, 38 - h, 0.7, [C[2], C[2], C[3], 0xfff4d8], tron);
    };
    v.bong(23, 43, 18, 2, 85);
    for (const [x, h, n] of [
      [5, 24, 0.6],
      [15, 27, 1],
      [21, 25, 1],
    ])
      lau(x, h, n);
    const s = nhip ? 3 : -2;
    duoi(
      [
        [8, 26 + b],
        [5.2, 30 + b],
        [5, 35],
        [7 + b, 38],
      ],
      1.6,
    );
    chan(14, 29 + b, 4.4, 14 + s, 36, 11 + s * 1.5, 42, X);
    chan(29, 29 + b, 4, 32 - s, 36, 32 - s * 1.5, 42, X);
    khoiV(14, 26 + b, 7.6, 7, L);
    khoiV(21, 26 + b, 9, 6, L, { vien: false });
    khoiV(28, 25 + b, 7.8, 7.4, L);
    khoiV(21, 30.5 + b, 8, 2, B, tron);
    chan(13, 29 + b, 5, 11 - s, 36, 11 - s * 1.5, 42, L);
    chan(28, 29 + b, 4.4, 28 + s, 36, 28 + s * 1.5, 42, L);
    for (const x of [9, 13, 17, 21, 25, 29]) van(x, 18 + b, x - 2.6, 24 + b, x + 0.4, 31 + b, 2.3);
    for (const [x, y] of [
      [11 - s, 34],
      [11 - s * 1.3, 38],
      [28 + s, 34],
      [28 + s * 1.3, 38],
    ])
      van(x - 3, y, x, y + 1, x + 3, y, 1.4);
    dau(36, 20 + b, 7.8);
    vanMat(36, 20 + b, 7.8);
    for (const [x, h, n] of [
      [8, 15, -0.6],
      [38, 10, 0.5],
      [43, 21, 0],
    ])
      lau(x, h, n);
  }

  if (id === "ho_kim_cuong") {
    const K = [0xb87010, 0xffc830, 0xfff4b0];
    v.bong(20, 43, 13, 2, 85);
    duoi(
      [
        [11, 37],
        [6, 37 - b],
        [5, 31 - b],
        [7, 26 - b * 2],
      ],
      1.6,
    );
    chan(20, 34, 4.6, 26, 37, 23, 42, X, K[1]);
    // tay xa giơ
    chi(27, 21, 3.4, 35, 23 + b, 2.4, X);
    khoiV(36, 23 + b, 2.6, 2.3, X, { long: 0 });
    khoiV(16, 33, 7.4, 7.2, L);
    khoiV(20.5, 27, 7.6, 8.6, L, { vien: false });
    khoiV(25, 27, 3.8, 7.6, B, tron);
    chan(14, 35, 5.2, 19, 38, 15, 42, L, K[1]);
    for (const [x, y] of [
      [13, 22],
      [11.5, 26],
      [10, 30],
      [9.5, 34.5],
    ])
      van(x, y, x + 4, y + 3.4, x + 9, y + 1.6, 2);
    const hy = 17 - b * 0.5;
    dau(26, hy, 7.4, { mieng: nhip ? 5 : 3, tai: 0.1 });
    vanMat(26, hy, 7.4);
    // tay gần: nhịp 1 giơ cao, nhịp 2 bổ xuống
    const [tx, ty] = nhip ? [38, 34] : [39, 18];
    chi(20, 26, 4, 30, nhip ? 31 : 28, 3, L);
    chi(30, nhip ? 31 : 28, 3, tx, ty, 2.6, L);
    van(27, nhip ? 28 : 25, 30, nhip ? 31 : 28, 30, nhip ? 34 : 31, 1.6);
    khoiV(tx, ty, 3, 2.8, L, { long: 0, lech: 0.1 });
    for (const k of [-3, 0, 3]) {
      const [x0, y0, dx, dy] = nhip
        ? [tx + 1.4 + k * 0.75, ty + 1.4 - k * 0.75, 3.4 + k * 0.4, 4.6 - k * 0.3]
        : [tx + k * 0.85, ty - 1.4 + Math.abs(k) * 0.3, 1 + k * 0.6, -6 + Math.abs(k) * 0.4];
      chom(x0, y0, dx, dy, 2.2, K[1]);
      v.px(x0 + dx * 0.5, y0 + dy * 0.5, K[2]);
      v.px(x0 + dx * 0.1, y0 + dy * 0.1, K[0]);
    }
    for (const [x, y] of [
      [36, 25 + b],
      [38, 24.5 + b],
    ])
      chom(x, y, 3, 2.6, 2, K[1]);
    // lá bay ngược
    for (const [x, y, c] of [
      [8, 22, 0x8cc048],
      [5, 14, 0xd88830],
      [12, 11, 0x6ca038],
      [42, 30, 0xd88830],
      [31, 10, 0xd88830],
      [42, 12, 0x8cc048],
    ]) {
      const yy = y - (nhip ? 3 : 0);
      const xx = x + (nhip ? 1 : 0);
      v.chunhat(xx, yy, xx + 1, yy, () => c);
      v.px(xx + (nhip ? 0 : 1), yy - 1, c);
      v.px(xx + (nhip ? 2 : -1), yy + (nhip ? 0 : 1), mix(c, 0x201808, 0.4));
    }
  }

  if (id === "bach_van_manh_ho") {
    v.bong(23, 43, 20, 2.4, 95);
    const s = nhip ? 2 : -1.5;
    duoi(
      [
        [7, 24 + b],
        [5.2, 29 + b],
        [5, 34],
        [7.5 - b, 37],
      ],
      1.8,
    );
    chan(13, 29 + b, 5.6, 14 + s, 36, 13 + s, 42, X);
    chan(29, 29 + b, 5.4, 33 - s, 36, 33 - s, 42, X);
    khoiV(13, 24 + b, 8.6, 8.6, L);
    khoiV(20, 25 + b, 11, 8.2, L, { vien: false });
    khoiV(26, 20 + b, 10.4, 10.6, L);
    khoiV(20, 31.5 + b, 10, 2.8, B, tron);
    chan(12, 29 + b, 6.4, 9 - s, 36, 9 - s, 42, L);
    chan(27, 29 + b, 6.2, 26 + s, 36, 26 + s, 42, L);
    for (const [x, y] of [
      [7, 18],
      [12, 16],
      [17, 15.5],
      [22, 11],
      [27, 11],
    ])
      van(x, y + b, x - 3, y + 7 + b, x + 0.6, y + 15 + b, 2.6);
    for (const [x, y] of [
      [9 - s, 35],
      [9 - s, 38.4],
      [26 + s, 35],
      [26 + s, 38.4],
    ])
      van(x - 4, y, x, y + 1.4, x + 4, y, 1.6);
    // bờm cổ dày
    for (const [x, y, dx, dy, c] of [
      [29, 12, -5, -1, L[2]],
      [28, 18, -6, 2, L[1]],
      [29, 24, -5, 5, L[2]],
      [33, 28, -2, 7, B[2]],
      [38, 28, 1, 6, B[1]],
    ])
      chom(x, y + b, dx, dy, 6, c);
    const hy = 19 + b;
    dau(36, hy, 8.8, { mieng: nhip ? 3 : 0 });
    vanMat(36, hy, 8.8);
    // vằn ngang đậm giữa trán: đang tụ lại thành nét
    van(31.5, hy - 5.5, 36.5, hy - 3, 42, hy - 5.5, 2.6);
    // bụi dưới bàn chân
    for (const [x, y, r] of nhip
      ? [
          [33, 43, 2.4],
          [4, 42, 1.6],
          [37, 42, 1.4],
        ]
      : [
          [21, 43, 2.4],
          [40, 43, 1.8],
          [18, 42, 1.4],
        ])
      for (let j = -3; j <= 1; j++)
        for (let i = -4; i <= 4; i++)
          if (Math.hypot(i, j * 1.4) <= r) v.hoa(x + i, y + j, 0xd8ccb0, 150);
  }

  if (id === "ho_liet_vuong") {
    const K = thang(0x3c4a6c, 4, { toi: 0x10141f, sang: 0xa8b8dc });
    v.bong(21, 43, 16, 2.2, 90);
    // đuôi quét đất phía sau
    duoi(
      nhip
        ? [
            [10, 40],
            [6, 39],
            [5, 34],
            [7, 30],
          ]
        : [
            [10, 40],
            [6, 40],
            [5, 36],
            [5, 31],
          ],
      1.6,
    );
    // khăn choàng rách bay sau vai
    const g = nhip ? 2 : 0;
    v.da(
      [
        [24, 16],
        [12, 20],
        [5 - g * 0.5, 27 - g],
        [8, 27.5 - g],
        [6, 32 - g],
        [11, 30],
        [11, 35],
        [18, 30],
        [27, 24],
      ],
      (x, y) => bac(K, 0.75 - (y - 16) * 0.03 + ((x + y) % 6 === 0 ? -0.3 : 0), x, y),
    );
    chan(30, 31, 3.6, 32, 37, 32, 42, X);
    khoiV(16, 35, 8, 7.4, L); // hông ngồi
    chi(17, 33, 6.4, 25, 23, 7, L);
    khoiV(27, 28, 4.6, 7.4, B, tron);
    khoiV(17, 38, 6, 4.4, L); // đùi gập
    khoiV(21, 42, 4.4, 1.7, L, { long: 0, lech: 0.12 });
    for (const x of [22, 24]) v.px(x, 43, 0xf0e8d8);
    chan(26, 29, 4.2, 27, 36, 27, 42, L);
    for (const [x, y] of [
      [10, 33],
      [13, 30],
      [16.5, 27],
    ])
      van(x, y, x + 1, y + 5, x + 5, y + 7, 2.1);
    for (const y of [32, 36]) van(23, y, 27, y + 1.4, 30, y, 1.5);
    van(14, 38, 17, 40, 21, 38, 1.6);
    // khăn vắt ngang vai + khuy đồng
    chi(18, 23, 2.4, 31, 26, 2, K, { long: 0 });
    khoiV(30, 26, 1.7, 1.7, [0x6a4010, 0xe0a840, 0xfff0b0], { long: 0 });
    const hy = 16 + b;
    dau(31, hy, 8, { bom: 1.1 });
    vanMat(31, hy, 8, false);
    // vết đao cũ: chéo từ trán xuống qua mắt xa, da hồng nhạt viền sẫm
    for (let i = 0; i <= 8; i++) {
      const x = 28 + i;
      const y = Math.round(hy - 6 + i * 0.95);
      v.px(x, y, 0xffe4d4);
      v.px(x - 1, y, 0xf0a890);
      v.px(x - 1, y + 1, 0x4a1410);
    }
  }

  if (id === "bach_ngach_ho") {
    v.bong(23, 43, 19, 2.2, 95);
    const s = nhip ? 2.5 : -2;
    duoi(
      [
        [8, 25 + b],
        [5.2, 21 + b],
        [5.2, 15 + b],
        [8 + b * 2, 11 + b],
      ],
      1.8,
    );
    chan(13, 29 + b, 5, 13 + s, 36, 11 + s * 1.4, 42, X);
    chan(29, 28 + b, 4.8, 33 - s, 35, 34 - s * 1.4, 42, X);
    khoiV(13, 25 + b, 8, 7.6, L);
    khoiV(20, 25 + b, 10, 6.8, L, { vien: false });
    khoiV(27, 21 + b, 8.8, 8.8, L); // vai nhô cao hơn đầu
    khoiV(20, 30.5 + b, 9, 2.2, B, tron);
    chan(12, 29 + b, 5.6, 9 - s, 36, 10 - s * 1.4, 42, L);
    chan(27, 28 + b, 5.2, 27 + s, 36, 28 + s * 1.4, 42, L);
    for (const [x, y] of [
      [8, 18],
      [12, 17],
      [16, 17.5],
      [20, 15.5],
      [24, 12.5],
      [28, 12],
    ])
      van(x, y + b, x - 2.6, y + 6 + b, x + 0.4, y + 13 + b, 2.2);
    for (const [x, y] of [
      [9 - s, 35],
      [10 - s * 1.3, 38.6],
      [27 + s, 35],
      [28 + s * 1.3, 38.6],
    ])
      van(x - 4, y, x, y + 1.2, x + 4, y, 1.5);
    const hy = 25 + b;
    dau(37, hy, 8, { tai: 0.08 });
    vanMat(37, hy, 8, false);
    // trán TRẮNG, vằn chữ V xếp tầng (hoa văn, tránh mọi nét ghép thành chữ Hán)
    khoiV(38, hy - 4.6, 5, 2.9, [0xd8d4c8, 0xf4f2ea, 0xffffff], tron);
    for (const [dy, r] of [
      [-5, 3],
      [-2, 2],
    ]) {
      v.net(38 - r, hy + dy - r, 38, hy + dy, V);
      v.net(38, hy + dy, 38 + r, hy + dy - r, V);
    }
    // đom đóm: nhịp 1 còn sáng, nhịp 2 tắt
    for (const [x, y] of [
      [19, 38],
      [41, 38],
      [43, 12],
      [15, 8],
    ]) {
      if (nhip) v.hoa(x, y, 0xa0b860, 120);
      else v.px(x, y, 0xe8ff90);
      if (!nhip)
        for (const [i, j] of [
          [1, 0],
          [-1, 0],
          [0, 1],
          [0, -1],
        ])
          v.hoa(x + i, y + j, 0xb0e050, 110);
    }
  }

  // nâng hình lên cho hàng chân gần khung đang mượn (~39) để bóng / thanh máu trong game không lệch
  const nang = 4;
  const d = v.s.data;
  d.copyWithin(0, nang * p.w * 4);
  d.fill(0, (p.h - nang) * p.w * 4);
  v.vien(mix(p.long, 0x08040c, 0.86), { dam: 0.8 });
  return { w: v.w, h: v.h, data: v.s.data };
}
