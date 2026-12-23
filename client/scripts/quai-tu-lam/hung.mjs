// HÙNG TỘC TỰ LÀM (U Hùng Lĩnh, #2556: Q-61..67). CHỜ DUYỆT: chỉ ra trang duyệt; game vẫn mượn khung Hắc Hổ đổi màu qua `art`
// (`shared/src/game.ts`) cho tới khi người dùng tick T. Giữ ĐÚNG cỡ khung 48x48 và đường chân của Hắc Hổ, quay sang PHẢI, hai nhịp.
// Mỗi loài một TƯ THẾ và một vật riêng theo lời kể; số mã theo thứ tự trong `MONSTERS` (đúng cách `ma-co-dinh.py` cấp số).
import { bac, mix, thang, Ve } from "../so-sanh-opus/ve.mjs";
import { co } from "./trum-vien-ho.mjs";

export const HUNG_NGAY = "2026-12-24";
const khung = { w: 48, h: 48, muon: "ho" };
/** `muon` / `nhuom`: hình đang mượn trong game (khớp `art` của `shared/src/game.ts`, test canh) để dựng ô "hiện tại" ở trang duyệt. */
export const HUNG_TU_LAM = {
  hung_au: {
    ...khung,
    ma: "Q-61",
    ten: "Hùng Ấu",
    nhuom: 0xe8e8e0,
    long: 0x4a4250,
    mat: 0xffd080,
    chu_thich:
      "Hùng Ấu 48x48 x2 nhịp: gấu non lông đen xù ngồi bệt, chỏm tuyết trên đầu, nhịp 2 há miệng gầm và vung chân trước cào",
  },
  hung_non: {
    ...khung,
    ma: "Q-62",
    ten: "Hắc Hùng",
    nhuom: 0x2a2a2a,
    long: 0x3c3844,
    mat: 0xff9040,
    chu_thich:
      "Hắc Hùng 48x48 x2 nhịp: gấu đen đứng thẳng hai chân, khoang lông trắng trước ngực, thở ra luồng khói lớn dần ở nhịp 2",
  },
  thiet_bi_hung: {
    ...khung,
    ma: "Q-63",
    ten: "Thiết Bì Hùng",
    nhuom: 0x8a8a88,
    long: 0x6c6460,
    mat: 0xff6040,
    chu_thich:
      "Thiết Bì Hùng 48x48 x2 nhịp: gấu xám bốn chân, lưng da sắt xếp lớp có đinh tán, tia lửa toé trên lưng ở nhịp 2",
  },
  ban_son_hung: {
    ...khung,
    ma: "Q-64",
    ten: "Bàn Sơn Hùng",
    nhuom: 0x7a7870,
    long: 0x7c5c40,
    mat: 0xffd050,
    chu_thich:
      "Bàn Sơn Hùng 48x48 x2 nhịp: gấu nâu to nhấc tảng đá phủ rêu qua đầu, nhịp 2 hạ gối lấy đà, vụn đá rơi",
  },
  kim_boi_hung: {
    ...khung,
    ma: "Q-65",
    ten: "Kim Bối Hùng",
    nhuom: 0xb8863a,
    long: 0x5a3c2c,
    mat: 0xffe080,
    chu_thich:
      "Kim Bối Hùng 48x48 x2 nhịp: gấu nâu sẫm, lưng dựng lông cứng ánh vàng, một thanh phi kiếm gãy còn cắm, ánh kim chạy dọc lưng",
  },
  thai_nhac_hung: {
    ...khung,
    ma: "Q-66",
    ten: "Thái Nhạc Hùng",
    nhuom: 0x5a6a4a,
    long: 0x5c5a50,
    mat: 0x90f0ff,
    chu_thich:
      "Thái Nhạc Hùng 48x48 x2 nhịp: gấu nằm phục như ngọn núi, rêu và ba cây thông mọc trên lưng, nhịp 1 ngủ, nhịp 2 mở mắt, đá lăn",
  },
  hung_u_lanh: {
    ...khung,
    ma: "Q-67",
    ten: "U Lĩnh Hùng",
    nhuom: 0x6a5a4a,
    long: 0x566070,
    mat: 0x80e8ff,
    chu_thich:
      "U Lĩnh Hùng 48x48 x2 nhịp: gấu xanh xám chồm trên gờ đá, vuốt băng ghim vào đá nứt, dây thề đỏ quấn cổ bay theo nhịp",
  },
};

/** Vẽ một khung (nhịp `buoc` 0 / 1) của loài `id`; trả `{ w, h, data }` RGBA. */
export function veHung(id, buoc) {
  const p = HUNG_TU_LAM[id];
  if (!p) throw new Error(`veHung: không có loài '${id}'`);
  const v = new Ve(p.w, p.h);
  const { chi, khoiV, chom } = co(v);
  const nhip = buoc % 2 === 1;
  const b = nhip ? 1 : 0;
  const L = thang(p.long, 5, { toi: 0x120e16, sang: 0xfff0dc, cao: 0.5 });
  const X = [L[0], L[0], L[1], L[1], L[2]]; // chi phía xa
  const M = thang(mix(p.long, 0xd8b48c, 0.72), 4, { toi: 0x3a2820, sang: 0xfff0d8 }); // mõm, tai trong
  const DA = thang(0x7c8084, 4, { toi: 0x26282e, sang: 0xd4d8dc }); // đá
  const tron = { long: 0, vien: false };
  const VUOT = 0xf0e4c8;

  /** Bàn chân bẹt + vuốt. */
  const ban = (x, y, r, R, vuot = VUOT) => {
    khoiV(x, y - 0.6, r, 1.9, R, { long: 0, lech: 0.05 });
    if (R === L) for (const k of [-1, 1, 3]) v.px(x + k + r * 0.3, y + 0.6, vuot);
  };
  const chan = (x, y, r, cx, cy, R, vuot) => {
    chi(x, y, r, cx, cy - r * 0.82 - 0.6, r * 0.82, R);
    ban(cx + 1, cy, r * 1.02, R, vuot);
  };
  /** Đầu gấu quay phải ba phần tư: tai tròn nhỏ, trán rộng, mõm dài vuông, mũi đen to. `ha` = độ há miệng, `nham` = nhắm mắt. */
  const dau = (x, y, r, { ha = 0, nham = false } = {}) => {
    for (const [ex, l] of [
      [-0.68, 0.05],
      [0.42, -0.12],
    ]) {
      khoiV(x + ex * r, y - r * 0.74, r * 0.3, r * 0.3, L, { long: 0, lech: l });
      v.px(x + ex * r, y - r * 0.7, M[1]);
    }
    khoiV(x, y, r, r * 0.88, L, { lech: 0.05 });
    if (ha) {
      const my = Math.round(y + r * 0.62);
      v.da(
        [
          [x + r * 0.3, my - 1],
          [x + r * 1.15, my - 1],
          [x + r * 1.0, my + ha],
          [x + r * 0.4, my + ha],
        ],
        0x6a1420,
      );
      khoiV(x + r * 0.68, my + ha + 0.4, r * 0.4, 1.1, M, tron);
    }
    khoiV(x + r * 0.68, y + r * 0.3, r * 0.56, r * 0.4, M, { ...tron, lech: 0.08 });
    const mx = Math.round(x + r * 0.96);
    const my = Math.round(y + r * 0.08);
    v.chunhat(mx - 1, my, mx + 1, my + 1, () => 0x18121a);
    v.px(mx - 1, my, 0x7a7080);
    if (ha) {
      const ny = Math.round(y + r * 0.7);
      for (const k of [0.45, 1.0])
        v.chunhat(Math.round(x + k * r), ny, Math.round(x + k * r), ny + 1, () => 0xfffdf0);
    } else v.net(x + r * 0.42, y + r * 0.6, x + r * 1.05, y + r * 0.56, L[0]);
    for (const ex of [-0.05, 0.55]) {
      const ix = Math.round(x + ex * r);
      const iy = Math.round(y - r * 0.18);
      if (nham) {
        v.net(ix - 1, iy, ix + 1, iy, L[0]);
        continue;
      }
      v.chunhat(ix - 1, iy - 1, ix + 1, iy, () => L[0]);
      v.px(ix, iy, p.mat);
      v.px(ix + 1, iy, p.mat);
    }
  };
  /** Thân gấu bốn chân: hông tròn, bụng, vai u; `s` = biên độ bước. */
  const bonChan = (s, vuot) => {
    chan(14, 31 + b, 5, 15 + s, 42, X);
    chan(29, 31 + b, 5, 33 - s, 42, X);
    khoiV(14, 27 + b, 9.4, 9, L);
    khoiV(21, 28 + b, 11, 8.6, L, { vien: false });
    khoiV(28, 24 + b, 9.6, 10, L);
    chan(12, 32 + b, 5.8, 9 - s, 42, L, vuot);
    chan(27, 32 + b, 5.6, 27 + s, 42, L, vuot);
  };

  if (id === "hung_au") {
    v.bong(23, 43, 14, 2, 85);
    khoiV(21, 32, 10, 9.6, L);
    khoiV(24, 33, 5, 5.6, M, { ...tron, lech: -0.22 });
    // hai chân duỗi trước, gan bàn chân nhạt
    for (const [x, R] of [
      [30, X],
      [17, L],
    ]) {
      chi(x - 3, 38, 3.8, x + 2, 40, 3.4, R);
      khoiV(x + 3.5, 39.5, 2.8, 3.2, R, { long: 0 });
      khoiV(x + 4, 40, 1.5, 1.8, M, tron);
    }
    // lông xù quanh thân
    for (const [x, y, dx, dy, c] of [
      [12, 27, -4, -1, L[1]],
      [11.5, 32, -4, 1, L[1]],
      [13, 37, -4, 2, L[0]],
      [16, 23, -4, -2, L[2]],
    ])
      chom(x, y, dx, dy, 4.4, c);
    // tay xa chống, tay gần vung cào
    chi(28, 30, 3, 32, 35, 2.6, X);
    dau(24, 18 + b, 9.6, { ha: nhip ? 4 : 0 });
    for (const [x, y, dx, dy, c] of [
      [15.5, 17, -4, 0, L[2]],
      [16, 22, -4, 2, L[1]],
      [18, 25, -2, 3.4, L[1]],
      [23, 10.5, -1, -3, L[3]],
    ])
      chom(x, y + b, dx, dy, 4.6, c);
    const [tx, ty] = nhip ? [38.5, 31] : [29, 35];
    chi(17, 28, 3.6, tx - 2, ty, 2.8, L);
    khoiV(tx, ty, 3, 2.7, L, { long: 0, lech: 0.12 });
    for (const k of [-2, 0, 2]) chom(tx + 1.8, ty + k, 3.4, nhip ? -1.6 : 1.4, 1.8, VUOT);
    // chỏm tuyết trên đầu
    for (const [x, y, rx, ry] of [
      [21, 9.4, 4.4, 1.9],
      [25, 10, 3, 1.5],
    ])
      khoiV(x, y + b, rx, ry, [0xa8c0dc, 0xe4f0fc, 0xffffff], tron);
  }

  if (id === "hung_non") {
    v.bong(20, 43, 13, 2, 90);
    chan(25, 34, 5.2, 27, 42, X);
    chi(27, 21 + b, 4.2, 34, 28 + b, 3.4, X);
    khoiV(35, 30 + b, 3.4, 3, X, { long: 0 });
    khoiV(18, 31 + b * 0.5, 10.4, 10, L);
    khoiV(19, 23 + b, 9.6, 8.6, L, { vien: false });
    khoiV(23, 31 + b, 5, 6.6, L, { ...tron, lech: 0.14 });
    chan(16, 36, 6, 15, 42, L);
    // khoang ngực trắng hình liềm
    for (let t = 0; t <= 1; t += 0.04) {
      const x = 18 + t * 11;
      const y = 25 + b + Math.sin(t * Math.PI) * 4;
      v.px(x, y, 0xf4ecdc);
      v.px(x, y + 1, 0xd8c8b0);
    }
    // tay gần buông trước bụng, vuốt dài
    chi(13, 22 + b, 5, 14, 31 + b, 4, L);
    chi(14, 31 + b, 4, 20, 34 + b, 3.4, L);
    khoiV(21.5, 34.5 + b, 3.6, 3.1, L, { long: 0, lech: 0.1 });
    for (const k of [-2, 0, 2]) v.net(22 + k, 36 + b, 22 + k, 38 + b, VUOT);
    for (const k of [-1.6, 0.8]) chom(35.5 + k, 32 + b, 1, 3.6, 1.8, mix(VUOT, 0x40343c, 0.35));
    dau(24, 15.6 + b, 7.8, { ha: 1.6 });
    // khói thở: cụm tròn bán trong suốt, nhịp 2 xa và to hơn
    for (const [x, y, r, a] of nhip
      ? [
          [37, 19, 2.4, 190],
          [40.5, 16, 3, 160],
          [43, 12, 2.4, 110],
        ]
      : [
          [36, 19, 1.6, 200],
          [38.6, 17.6, 1.8, 150],
        ])
      for (let j = -4; j <= 4; j++)
        for (let i = -4; i <= 4; i++)
          if (Math.hypot(i, j) <= r && x + i < 46) v.hoa(x + i, y + j, 0xe8f0fa, a);
  }

  if (id === "thiet_bi_hung") {
    const S = thang(0x7e8894, 5, { toi: 0x181c26, sang: 0xf4faff, cao: 0.8 });
    v.bong(23, 43, 19, 2.3, 95);
    bonChan(nhip ? 1.5 : -1.5);
    // năm tấm da sắt chồng mép nhau từ hông lên vai
    for (const [x, y, h] of [
      [8, 21, 11],
      [13, 18.6, 13],
      [18, 17.4, 13.4],
      [23.4, 14.6, 14],
      [29, 13.4, 13],
    ]) {
      const y0 = y + b;
      v.da(
        [
          [x - 3.6, y0 + 2],
          [x + 0.5, y0 - 1.6],
          [x + 4.4, y0],
          [x + 4, y0 + h],
          [x + 0.4, y0 + h + 2.4],
          [x - 3.4, y0 + h - 0.6],
        ],
        (xx, yy) =>
          xx <= x - 2.6
            ? S[0]
            : bac(S, 0.95 - ((yy - y0) / h) * 0.75 - (xx > x + 2 ? 0.15 : 0), xx, yy),
      );
      for (const k of [0.25, 0.75]) {
        v.px(x + 1, y0 + h * k, S[4]);
        v.px(x + 1, y0 + h * k + 1, S[0]);
      }
    }
    dau(36, 22 + b, 8);
    // chỏm sắt trên trán
    v.da(
      [
        [31, 17.6 + b],
        [34, 14.6 + b],
        [39, 15 + b],
        [40, 18.6 + b],
        [35, 19 + b],
      ],
      (x, y) => bac(S, 0.85 - (y - 15 - b) * 0.13, x, y),
    );
    if (nhip)
      for (const [dx, dy, c] of [
        [0, 0, 0xffffff],
        [1, 0, 0xffffff],
        [-3, -3, 0xffc040],
        [3, -4, 0xffe080],
        [6, -2, 0xffc040],
        [-5, 0, 0xff8020],
        [1, -6, 0xffe080],
        [-1, -2, 0xffe080],
        [4, -1, 0xffe080],
      ])
        v.px(17 + dx, 14 + dy, c);
  }

  if (id === "ban_son_hung") {
    const R = thang(0x6c9040, 4, { toi: 0x243818, sang: 0xc0dc78 });
    const h = nhip ? 2 : 0; // hạ gối
    v.bong(23, 43, 16, 2.3, 95);
    chan(28, 35 + h * 0.5, 5.4, 32, 42, X);
    // tay xa đỡ đá
    chi(30, 24 + h, 4.2, 37, 19 + h, 3.6, X);
    chi(37, 19 + h, 3.6, 35, 13 + h, 3.2, X);
    khoiV(22, 31 + h, 11.4, 9.6, L);
    khoiV(26, 33 + h, 5.6, 5.6, M, { ...tron, lech: -0.14 });
    chan(16, 36 + h * 0.5, 6.4, 13, 42, L);
    dau(26, 22.5 + h, 8, { ha: nhip ? 2 : 0 });
    // tảng đá trên đầu: đa giác nhiều mặt
    const y0 = h + 1.4;
    v.da(
      [
        [6, 9 + y0],
        [10, 5.4 + y0],
        [22, 4.6 + y0],
        [34, 5 + y0],
        [41, 8.6 + y0],
        [39, 13 + y0],
        [28, 15 + y0],
        [13, 14.4 + y0],
      ],
      (x, y) =>
        bac(
          DA,
          0.95 -
            (y - 4.6 - y0) * 0.075 -
            (x > 30 ? 0.16 : 0) -
            (x + y * 2 > 58 + y0 * 2 ? 0.14 : 0),
          x,
          y,
        ),
    );
    v.net(16, 8 + y0, 20, 11 + y0, DA[0]);
    v.net(20, 11 + y0, 18, 14 + y0, DA[0]);
    v.net(31, 7 + y0, 33, 11 + y0, DA[0]);
    for (let x = 9; x <= 37; x++) {
      let y = 0;
      while (y < 20 && v.s.alpha(x, y) !== 255) y++;
      const n = 1 + ((x * 5) % 7 > 3 ? 1 : 0) + ((x * 3) % 11 === 0 ? 2 : 0);
      for (let k = 0; k < n; k++) v.px(x, y + k, k ? R[1] : R[3 - (x % 2)]);
    }
    // tay gần đỡ đá, vuốt bấu mép
    chi(14, 27 + h, 5, 8, 21 + h, 4, L);
    chi(8, 21 + h, 4, 11.5, 16.6 + h, 3.4, L);
    khoiV(12, 14.8 + h, 3.6, 2.6, L, { long: 0, lech: 0.1 });
    for (const k of [-2.4, 0, 2.4]) v.net(12 + k, 12.6 + h, 12 + k, 13.6 + h, VUOT);
    // vụn đá rơi
    for (const [x, y] of nhip
      ? [
          [42, 22],
          [5, 33],
          [44, 34],
        ]
      : [
          [42, 17],
          [4, 26],
        ])
      v.chunhat(x, y, x + 1, y + 1, (xx, yy) => (xx === x && yy === y ? DA[3] : DA[1]));
  }

  if (id === "kim_boi_hung") {
    const G = thang(0xd89c30, 5, { toi: 0x4c2408, sang: 0xfff8c8, cao: 0.85 });
    v.bong(23, 43, 19, 2.3, 95);
    bonChan(nhip ? 1.5 : -1.5);
    // ba hàng lông cứng lưng: hàng ngoài dựng, hàng trong ép xuôi về sau; ánh sáng chạy từ hông lên vai theo nhịp
    const sang = nhip ? 27 : 12;
    for (const [n, w, dai] of [
      [0, 3.6, 8],
      [1, 3.8, 7.5],
      [2, 4, 7],
    ])
      for (let i = 0; i < 9; i++) {
        const x = 7 + i * 3.4 + n * 0.8;
        const lung = 21 - Math.sin(((x - 5) / 32) * Math.PI) * 6 - (x > 22 ? 2.6 : 0);
        const y = lung + 2 + n * 4 + b;
        const g = Math.max(0, 1 - Math.abs(x - sang) / 7);
        const c = G[Math.min(4, Math.round(1 + (n === 0 ? 0.9 : 0.4) + g * 2.1 + (i % 2) * 0.4))];
        chom(x + 1, y + 1, -4.4, -dai + n * 3.4, w + 1, G[0]);
        chom(x + 1, y, -4, -dai + n * 3.4 + 0.8, w, c);
      }
    dau(36, 23 + b, 8, { ha: nhip ? 3 : 0 });
    // phi kiếm gãy cắm lưng
    v.net(17, 17 + b, 13, 7 + b, 0xc8d8e8);
    v.net(18, 17 + b, 14, 7 + b, 0x6c8098);
    v.net(11, 8 + b, 16, 6 + b, 0x8a5a28);
    v.px(13, 6 + b, 0xb02828);
  }

  if (id === "thai_nhac_hung") {
    const R = thang(0x58803c, 4, { toi: 0x1c3018, sang: 0xb4d878 });
    const T = thang(0x2f6a48, 4, { toi: 0x0c2820, sang: 0x90d0a0 });
    v.bong(23, 43, 21, 2.3, 100);
    khoiV(12, 34, 8.6, 8, L); // mông
    khoiV(20, 30 - b * 0.6, 14.4, 12, L);
    khoiV(14, 39.4, 6, 3.2, L); // chân sau gập
    ban(17, 42, 4.6, L);
    // đá lộ trên sườn
    for (const [x, y, rx, ry] of [
      [11, 27, 3.4, 2.4],
      [22, 33, 3.6, 2.2],
      [28, 25, 2.6, 2],
    ])
      khoiV(x, y - b * 0.6, rx, ry, DA, { long: 0 });
    // rêu phủ sống lưng, rủ so le
    for (let x = 5; x <= 33; x++) {
      let y = 0;
      while (y < 40 && v.s.alpha(x, y) !== 255) y++;
      const n = 3 + ((x * 7) % 5) - Math.abs(x - 19) * 0.08;
      for (let k = x % 4 ? 0 : -1; k < n; k++)
        v.px(x, y + k, k < 1 ? R[3] : k < n * 0.6 ? R[2] : R[1]);
    }
    // ba cây thông: thân + ba tầng lá
    const cay = (x, y, k) => {
      v.net(x, y, x, y - 3 * k, 0x5a3a24);
      for (let t = 0; t < 3; t++) {
        const yy = y - 2 * k - t * 3 * k;
        const r = (3.6 - t * 0.9) * k;
        v.da(
          [
            [x + 0.5 - r, yy],
            [x + 0.5, yy - 4.4 * k],
            [x + 0.5 + r, yy],
          ],
          (xx) => (xx < x ? T[2 + (t === 2 ? 1 : 0)] : T[1]),
        );
      }
    };
    cay(10, 24 - b * 0.6, 0.86);
    cay(26, 20 - b * 0.6, 0.8);
    cay(18, 19.6 - b * 0.6, 1);
    // đầu gối lên hai chân trước
    chi(30, 37.6, 4.4, 39, 39.4, 3, L);
    ban(41, 42, 3.8, L);
    dau(35, 33 - b * 1.6, 8.4, { nham: !nhip });
    if (nhip)
      for (const [x, y, r] of [
        [4, 24, 1.6],
        [43, 18, 1.4],
        [39, 12, 1.2],
      ])
        v.elip(x + 0.5, y + 0.5, r + 0.4, r, (xx, yy, nx, ny) => (nx + ny < 0 ? DA[3] : DA[1]));
    else
      for (const [x, y] of [
        [41, 24],
        [43, 20],
      ])
        for (let i = 0; i < 3; i++) {
          v.hoa(x + i - 1, y, 0xd8e8f0, 170);
          if (i === 1) v.hoa(x + i - 1, y + 1, 0xd8e8f0, 90);
        }
  }

  if (id === "hung_u_lanh") {
    const I = thang(0x78c8f0, 4, { toi: 0x1c4878, sang: 0xffffff });
    const DO = thang(0xc03034, 4, { toi: 0x480c18, sang: 0xffa890 });
    const d = nhip ? 2 : 0;
    v.bong(20, 43, 17, 2.2, 90);
    // gờ đá bên phải
    v.da(
      [
        [27, 44],
        [29, 38],
        [33, 34],
        [44, 33],
        [45.5, 37],
        [45.5, 44],
      ],
      (x, y) => bac(DA, 0.95 - (y - 33) * 0.08 - (x > 40 ? 0.15 : 0), x, y),
    );
    chan(17, 33, 4.8, 20, 42, X);
    chi(31, 24 + d * 0.5, 4.2, 39, 31, 3.4, X);
    khoiV(40, 32, 3.2, 2.4, X, { long: 0 });
    khoiV(14, 30 + d * 0.4, 9, 8.8, L);
    chi(15, 28 + d * 0.4, 8, 26, 20 + d * 0.6, 8.6, L);
    chan(12, 34, 6, 9, 42, L);
    // lông gáy băng giá
    for (const [x, y] of [
      [8, 23],
      [12, 19],
      [16, 15.6],
      [20, 12.6],
    ])
      chom(x, y + d * 0.5, -4, -4, 5, I[2]);
    chi(27, 24 + d * 0.5, 5.2, 33, 32, 4, L);
    khoiV(34, 34, 4, 2.8, L, { long: 0, lech: 0.1 });
    // vuốt băng ghim vào đá + vết nứt sáng
    for (const [x, y] of [
      [32, 35.6],
      [35, 36],
      [38, 35.4],
      [41, 33.4],
      [43, 33],
    ])
      chom(x, y, 0.8, 4.4, 2.2, I[3]);
    for (const [x, y, x1, y1] of [
      [33, 40, 31, 43],
      [36, 40, 37, 43],
      [42, 37, 44, 41],
    ])
      v.net(x, y, x1, y1, nhip ? I[2] : DA[0]);
    dau(33, 16 + d, 8.4, { ha: nhip ? 3 : 1.6 });
    // dây thề đỏ quấn cổ, hai đuôi bay về sau
    chi(23, 14 + d, 1.3, 27, 25 + d, 1.3, DO, { long: 0 });
    khoiV(23.6, 17 + d, 2, 2, DO, { long: 0 });
    for (const [ex, ey] of nhip
      ? [
          [13, 11],
          [14, 18],
        ]
      : [
          [15, 21],
          [18, 25],
        ])
      chi(23, 17 + d, 1.1, ex, ey + d, 0.7, DO, { long: 0 });
  }

  // nâng hình lên cho hàng chân gần khung đang mượn (~39) để bóng / thanh máu trong game không lệch
  const nang = 4;
  const d = v.s.data;
  d.copyWithin(0, nang * p.w * 4);
  d.fill(0, (p.h - nang) * p.w * 4);
  v.vien(mix(p.long, 0x08040c, 0.86), { dam: 0.8 });
  return { w: v.w, h: v.h, data: v.s.data };
}
