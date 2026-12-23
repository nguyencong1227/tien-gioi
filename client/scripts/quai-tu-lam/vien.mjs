// VIÊN TỘC TỰ LÀM (Linh Viên Sơn, #2556: Q-75..81). CHỜ DUYỆT: chỉ ra trang duyệt; game vẫn mượn khung Hôi Lang / Hắc Hổ đổi màu qua `art`
// (`shared/src/game.ts`) cho tới khi người dùng tick T. Giữ ĐÚNG cỡ khung và đường chân của hình đang mượn (lang 40x40, ho 48x48), quay sang PHẢI, hai nhịp.
// Mỗi loài một DÁNG và một vật riêng theo lời kể; số mã theo thứ tự trong `MONSTERS` (đúng cách `ma-co-dinh.py` cấp số).
import { bac, mix, thang, Ve } from "../so-sanh-opus/ve.mjs";
import { co } from "./trum-vien-ho.mjs";

export const VIEN_NGAY = "2026-12-24";
/** `muon` / `nhuom`: hình đang mượn trong game (khớp `art` của `shared/src/game.ts`, test canh) để dựng ô "hiện tại" ở trang duyệt. */
export const VIEN_TU_LAM = {
  da_vien: {
    ma: "Q-75",
    ten: "Dã Viên",
    w: 40,
    h: 40,
    muon: "lang",
    nhuom: 0x8a6a4a,
    long: 0x8a6442,
    mat: 0xffe070,
    chu_thich:
      "Dã Viên 40x40 x2 nhịp: vượn hoang nhỏ chạy bốn chân, đuôi dài cong móc câu, vác túi vải giật được, tay cầm hòn đá",
  },
  vien_con: {
    ma: "Q-76",
    ten: "Bạch Viên",
    w: 40,
    h: 40,
    muon: "lang",
    nhuom: 0xe6e2d4,
    long: 0xe0dccc,
    mat: 0x5a3010,
    chu_thich:
      "Bạch Viên 40x40 x2 nhịp: vượn trắng con ngồi xếp bằng trên phiến đá, tay lần chuỗi quả rừng đỏ, nhịp 2 mở miệng nhại kinh",
  },
  vien_linh: {
    ma: "Q-77",
    ten: "Linh Viên",
    w: 40,
    h: 40,
    muon: "lang",
    nhuom: 0x6a8a5a,
    long: 0x5c7a4c,
    mat: 0xd8ff90,
    chu_thich:
      "Linh Viên 40x40 x2 nhịp: vượn lông xanh rêu đứng hai chân, vòng lá trên đầu, nâng quả cầu linh khí xanh, nhịp 2 cầu lớn lên",
  },
  thong_ty_vien: {
    ma: "Q-78",
    ten: "Thông Tý Viên",
    w: 40,
    h: 40,
    muon: "lang",
    nhuom: 0xb08a3a,
    long: 0xa87c30,
    mat: 0xffe050,
    chu_thich:
      "Thông Tý Viên 40x40 x2 nhịp: vượn vàng nâu thân nhỏ, hai tay dài chạm đất đung đưa ngược nhịp, ấn đồng vuông đeo trước ngực",
  },
  vien_tinh_anh: {
    ma: "Q-79",
    ten: "Kim Cương Viên",
    w: 48,
    h: 48,
    muon: "ho",
    nhuom: 0xb87333,
    long: 0xb06a30,
    mat: 0xff5030,
    chu_thich:
      "Kim Cương Viên 48x48 x2 nhịp: vượn đồng vai rộng chống nắm đấm, da kim loại bóng, hai hàng sẹo hương đốt trên lưng, đai sắt đinh tán",
  },
  thinh_kinh_bach_vien: {
    ma: "Q-80",
    ten: "Thính Kinh Bạch Viên",
    w: 48,
    h: 48,
    muon: "ho",
    nhuom: 0xf2efe4,
    long: 0xeae6d8,
    mat: 0x3060a0,
    chu_thich:
      "Thính Kinh Bạch Viên 48x48 x2 nhịp: vượn trắng già đứng, khăn cam vắt vai, mở cuộn kinh trước ngực, nhịp 2 giơ ngón tay giảng",
  },
  bach_mi_vien_ton: {
    ma: "Q-81",
    ten: "Bạch Mi Viên Tôn",
    w: 48,
    h: 48,
    muon: "ho",
    nhuom: 0xbfc4cc,
    long: 0x767e8c,
    mat: 0xffd040,
    chu_thich:
      "Bạch Mi Viên Tôn 48x48 x2 nhịp: vượn xám bạc lưng còng, lông mày trắng dài chấm vai bay theo nhịp, móng dài cào vách đá toé mảnh vụn",
  },
};

/** Vẽ một khung (nhịp `buoc` 0 / 1) của loài `id`; trả `{ w, h, data }` RGBA. */
export function veVien(id, buoc) {
  const p = VIEN_TU_LAM[id];
  if (!p) throw new Error(`veVien: không có loài '${id}'`);
  const v = new Ve(p.w, p.h);
  const { chi, khoiV, chom } = co(v);
  const nhip = buoc % 2 === 1;
  const b = nhip ? 1 : 0;
  const L = thang(p.long, 5, { toi: 0x1c1214, sang: 0xfff6e0, cao: 0.5 });
  const X = [L[0], L[0], L[1], L[2], L[3]]; // chi phía xa
  const D = thang(0xc08c68, 4, { toi: 0x4c2c22, sang: 0xf8d4b0 }); // da
  const da = { long: 0 };
  /** Đầu vượn quay phải: tai, sọ, mặt da, mõm, hai mắt. */
  const dau = (x, y, r, { ha = 0, mau = L } = {}) => {
    khoiV(x - r * 0.85, y + 0.5, r * 0.36, r * 0.42, D, da);
    khoiV(x, y, r, r * 0.95, mau, { lech: 0.05 });
    khoiV(x + r * 0.32, y + r * 0.12, r * 0.66, r * 0.6, D, { long: 0, vien: false, lech: 0.05 });
    khoiV(x + r * 0.45, y + r * 0.55, r * 0.58, r * 0.38, D, { long: 0, vien: false, lech: 0.15 });
    const my = Math.round(y + r * 0.62);
    v.net(x + r * 0.15, my, x + r * 0.8, my, D[0]);
    if (ha)
      v.chunhat(Math.round(x + r * 0.3), my, Math.round(x + r * 0.7), my + ha, () => 0x5a1a1c);
    for (const ex of [x + r * 0.02, x + r * 0.62]) {
      const ix = Math.round(ex);
      const iy = Math.round(y);
      v.chunhat(ix, iy - 1, ix + 1, iy, () => D[0]);
      v.px(ix + 1, iy, p.mat);
    }
  };
  const net2 = (pts, day, R) => {
    for (let i = 0; i + 1 < pts.length; i++)
      chi(...pts[i], day, ...pts[i + 1], day, R, { long: 0 });
  };

  if (id === "da_vien") {
    v.bong(20, 36, 14, 1.8, 85);
    net2(
      nhip
        ? [
            [8, 24],
            [4, 19],
            [4, 13],
            [7, 10],
            [10, 12],
          ]
        : [
            [8, 24],
            [5, 20],
            [4, 14],
            [7, 10.5],
            [10, 12],
          ],
      1.1,
      L,
    );
    const s = nhip ? 3 : -1;
    chi(13, 26, 3.4, 10 + s, 34, 2, X);
    chi(25, 25, 2.8, 29 - s, 34, 1.8, X);
    khoiV(18, 23 + b, 9.5, 6.2, L);
    chi(12, 27, 3.6, 12 - s, 34.5, 2.2, L);
    chi(24, 25, 3, 26 + s, 34.5, 2, L);
    for (const x of [11 + s, 13 - s, 30 - s, 27 + s]) khoiV(x, 35, 2.2, 1.2, D, da);
    // túi vải giật được trên lưng, dây chéo
    const T = thang(0x4a6a9a, 4, { toi: 0x141c30, sang: 0xb0c8e8 });
    khoiV(15, 15.5 + b, 5, 4.4, T, da);
    chom(15, 12 + b, -2, -4, 3.4, T[3]);
    chom(15, 12 + b, 2.5, -3.5, 3, T[2]);
    v.net(12, 13 + b, 18, 13 + b, 0xd8b860);
    v.net(19, 18 + b, 24, 25 + b, T[1]);
    dau(27, 17 + b, 6.6);
    chom(28, 12 + b, 4, -3.5, 5, L[3]);
    // hòn đá trong tay trước
    khoiV(28 + s, 32.5, 2.4, 2, thang(0x8c9094, 4, { toi: 0x2c3034, sang: 0xe8ecf0 }), da);
  }

  if (id === "vien_con") {
    const Q = thang(0xd03028, 4, { toi: 0x4c0c14, sang: 0xffa088 });
    const S = thang(0x7c847c, 4, { toi: 0x282e2c, sang: 0xc8d0c4 });
    v.bong(20, 36, 15, 1.8, 85);
    // phiến đá
    khoiV(20, 33.5, 13, 3.2, S, { long: 0.1 });
    // đuôi vòng bên trái
    net2(
      [
        [10, 29],
        [6, 27 - b],
        [5, 22 - b],
        [8, 20 - b],
      ],
      1.1,
      L,
    );
    khoiV(19, 23, 7.2, 7.2, L);
    khoiV(21, 24, 4, 4.4, D, { long: 0, vien: false, lech: 0.08 });
    // chân xếp bằng
    chi(13, 29.5, 2.8, 24, 31, 2.3, L);
    chi(27, 29.5, 2.8, 16, 31, 2.3, L);
    khoiV(25.5, 31, 2.2, 1.4, D, da);
    khoiV(14.5, 31, 2.2, 1.4, D, da);
    // hai tay chụm trước ngực
    chi(13, 20, 2.6, 16, 26, 2.2, L);
    chi(26, 20, 2.6, 27, 25, 2.2, L);
    khoiV(18.5, 26, 1.9, 1.6, D, da);
    khoiV(26, 25.5, 1.9, 1.6, D, da);
    // chuỗi quả rừng vắt qua hai tay, trượt theo nhịp
    for (let i = 0; i <= 5; i++) {
      const t = (i + (nhip ? 0.5 : 0)) / 5.5;
      const x = 18.5 + t * 8;
      const y = 26.5 + Math.sin(t * Math.PI) * 3.6;
      v.chunhat(Math.round(x), Math.round(y), Math.round(x) + 1, Math.round(y) + 1, (xx, yy) =>
        xx === Math.round(x) && yy === Math.round(y) ? Q[3] : Q[1],
      );
    }
    dau(20, 13 + b, 7.4, { ha: nhip ? 2 : 0 });
    chom(19, 7.5 + b, -3.5, -2, 4, L[3]);
  }

  if (id === "vien_linh") {
    const La = thang(0x6fbf4a, 4, { toi: 0x1c4018, sang: 0xe0ffb0 });
    v.bong(19, 36, 11, 1.8, 85);
    net2(
      [
        [13, 28],
        [7, 29 - b],
        [4, 25 - b],
        [6, 21 - b],
      ],
      1.1,
      L,
    );
    const s = nhip ? 1.5 : -1.5;
    chi(15, 28, 3, 13 - s, 34, 2.1, X);
    chi(21, 28, 3, 23 + s, 34, 2.1, L);
    khoiV(14 - s, 35, 2.6, 1.3, D, da);
    khoiV(24 + s, 35, 2.6, 1.3, D, da);
    chi(13, 19, 2.6, 9, 25, 2.1, X);
    khoiV(9, 26.5, 1.9, 1.7, D, da);
    khoiV(18, 23, 6.6, 7.2, L);
    khoiV(20, 24, 3.6, 4.6, D, { long: 0, vien: false });
    // váy lá
    for (let i = 0; i < 6; i++) chom(12.5 + i * 2.3, 27, (i - 2.5) * 0.5, 4.6, 3, La[1 + (i % 2)]);
    // tay phải nâng cầu linh khí
    chi(23, 20, 2.5, 29, 22 - b, 2.1, L);
    khoiV(31, 21.5 - b, 2.1, 1.5, D, da);
    const r = nhip ? 4.6 : 3.4;
    for (let y = -7; y <= 7; y++)
      for (let x = -7; x <= 7; x++) {
        const d = Math.hypot(x, y);
        if (d > r + 1.6 || 32 + x > 38) continue;
        const k = d / r;
        if (k <= 0.45) v.px(32 + x, 14 + y, 0xf4ffd8);
        else if (k <= 1) v.px(32 + x, 14 + y, bac(La, 1.15 - k * 0.6, x + 32, y + 14));
        else v.hoa(32 + x, 14 + y, 0xa0f070, 110);
      }
    dau(18, 13.5 + b, 6.8);
    // vòng lá quanh trán
    for (const [x, y, dx, dy, c] of [
      [12.5, 9, -3, -3, La[1]],
      [15, 7, -1.5, -4, La[2]],
      [18.5, 6.4, 0.5, -4.5, La[3]],
      [22, 7.2, 2.5, -3.5, La[2]],
    ])
      chom(x, y + 2 + b, dx, dy * 0.62, 3.6, c);
    v.net(12, 10 + b, 24, 10 + b, La[1]);
  }

  if (id === "thong_ty_vien") {
    const A = thang(0xc08a40, 4, { toi: 0x3c2410, sang: 0xffe8a0 });
    v.bong(20, 36, 15, 1.8, 85);
    const s = nhip ? 2.5 : -2.5;
    // tay xa
    chi(26, 15 + b, 2.6, 33, 23, 2, X);
    chi(33, 23, 2, 32 - s, 32.5, 1.9, X);
    khoiV(32.5 - s, 34, 2.6, 1.9, D, { long: 0, lech: -0.1 });
    // chân ngắn
    chi(16, 27, 2.8, 14, 33, 2.1, X);
    chi(23, 27, 2.8, 24, 33, 2.1, L);
    khoiV(14, 35, 2.7, 1.3, D, da);
    khoiV(25, 35, 2.7, 1.3, D, da);
    khoiV(20, 21 + b, 6.6, 7.6, L);
    khoiV(22, 22 + b, 3.8, 5, D, { long: 0, vien: false });
    // tay gần: dài gấp đôi thân, khuỷu gập ra sau
    chi(14, 15 + b, 2.8, 6.5, 23, 2.2, L);
    chi(6.5, 23, 2.2, 8 + s, 32.5, 2.1, L);
    khoiV(8.5 + s, 34, 2.8, 2, D, da);
    dau(21, 11.5 + b, 6.4);
    // ấn đồng: dây đỏ, khối vuông có núm, mặt khắc vạch
    v.net(16, 15 + b, 21, 20 + b, 0xb02820);
    v.net(27, 15 + b, 23, 20 + b, 0xb02820);
    v.chunhat(19, 20 + b, 25, 26 + b, (x, y) =>
      x === 19 || x === 25 || y === 20 + b || y === 26 + b ? A[0] : y < 23 + b ? A[3] : A[2],
    );
    // mặt khắc hình thoi rỗng (hoa văn, không có dạng chữ)
    for (const [x, y] of [
      [22, 22],
      [21, 23],
      [23, 23],
      [22, 24],
    ])
      v.px(x, y + b, A[1]);
  }

  if (id === "vien_tinh_anh") {
    const K = thang(p.long, 5, { toi: 0x24100c, sang: 0xffe8b0, cao: 0.85 }); // đồng bóng
    const KX = [K[0], K[0], K[1], K[2], K[2]];
    const kl = { long: 0 };
    const S = thang(0x6a7078, 4, { toi: 0x1c2026, sang: 0xd0d8e0 });
    v.bong(24, 43, 19, 2.2, 90);
    const s = nhip ? 2 : -1;
    chi(13, 30, 5, 10 + s, 39, 3.6, KX, kl);
    chi(33, 24 + b, 4.4, 39 - s, 37, 3.6, KX, kl);
    khoiV(39.5 - s, 40.5, 3.8, 2.7, KX, kl);
    khoiV(16, 28 + b, 9.4, 8.4, K, kl);
    khoiV(24, 21 + b, 12, 9.6, K, kl);
    chi(17, 32, 5, 18 - s, 39, 3.8, K, kl);
    khoiV(10.5 + s, 41.5, 4.2, 1.9, K, kl);
    khoiV(19.5 - s, 41.5, 4.6, 2, K, kl);
    // đai sắt đinh tán
    for (let x = 8; x <= 22; x++) {
      const y = Math.round(31 + b + (x - 8) * 0.12);
      if (v.s.alpha(x, y) !== 255) continue;
      v.px(x, y - 1, S[3]);
      v.px(x, y, x % 4 === 0 ? 0xffe8b0 : S[2]);
      v.px(x, y + 1, S[0]);
    }
    // tay gần
    chi(24, 20 + b, 5.6, 28, 30, 4.4, K, kl);
    chi(28, 30, 4.4, 29 + s, 37, 4.4, K, kl);
    khoiV(29.5 + s, 40, 4.6, 3, K, kl);
    for (const x of [27, 29.5, 32]) v.net(x + s, 39, x + s, 41, K[0]);
    // vệt sáng kim loại trên vai, cẳng tay
    v.net(19, 15 + b, 22, 13.5 + b, 0xfff8e0);
    v.net(26, 28, 26 + s * 0.4, 33, 0xfff0c8);
    // sẹo hương đốt: hai hàng ba chấm trên lưng
    for (const [x, y] of [
      [15, 20],
      [18, 17],
      [21, 14.5],
      [17, 24],
      [20, 21],
      [23, 18.5],
    ]) {
      v.px(x, y + b, 0x4a1810);
      v.px(x + 1, y + b, 0xffd8a8);
    }
    dau(35, 14 + b, 7.4, { mau: K });
    khoiV(33.5, 9 + b, 4.4, 2.6, K, { long: 0, vien: false, lech: 0.1 }); // sọ nhô
    v.net(33, 12 + b, 41, 12 + b, K[0]); // gờ mày
  }

  if (id === "thinh_kinh_bach_vien") {
    const A = thang(0xd8782c, 4, { toi: 0x5c2410, sang: 0xffc878 });
    const G = thang(0xe8d4a0, 4, { toi: 0x6a5430, sang: 0xfffbe8 });
    v.bong(23, 43, 14, 2, 90);
    net2(
      [
        [14, 36],
        [7, 37 - b],
        [4, 32 - b],
        [6, 27 - b],
      ],
      1.4,
      L,
    );
    const s = nhip ? 1 : -1;
    chi(18, 34, 3.8, 16 - s, 40.5, 2.8, X);
    chi(27, 34, 3.8, 29 + s, 40.5, 2.8, L);
    khoiV(16.5 - s, 42, 3.6, 1.6, D, da);
    khoiV(30 + s, 42, 3.6, 1.6, D, da);
    khoiV(22, 28 + b, 9, 9.6, L);
    // khăn cam vắt vai: dải chéo + hai tua
    v.da(
      [
        [13, 20 + b],
        [19, 18 + b],
        [32, 31 + b],
        [29, 36 + b],
        [24, 34 + b],
      ],
      (x, y) => bac(A, 0.62 - (x - 22) * 0.02 + ((x - y + 60) % 5 === 0 ? -0.35 : 0), x, y),
    );
    chi(13, 22 + b, 3.2, 12, 30 + b, 2.6, L);
    chi(12, 30 + b, 2.6, 19, 32 + b, 2.3, L);
    // đầu khăn rủ dưới cuộn kinh, lay theo nhịp
    v.da(
      [
        [24, 35 + b],
        [30, 35 + b],
        [30 - s, 41],
        [27 - s, 39.5],
        [24 - s, 41.5],
      ],
      (x, y) => bac(A, 0.7 - (y - 35) * 0.05 - (x > 28 ? 0.2 : 0), x, y),
    );
    // cuộn kinh mở: hai trục gỗ, giấy ngà, các vạch mực (không phải chữ)
    v.chunhat(20, 27 + b, 35, 35 + b, (x, y) =>
      y === 35 + b ? G[1] : (x + y) % 9 === 0 ? G[2] : G[3],
    );
    for (let x = 23; x <= 33; x += 2)
      for (let y = 29; y <= 33; y++) if ((x * 3 + y) % 4) v.px(x, y + b, 0x4a3a30);
    for (const x of [19, 35]) {
      v.chunhat(x, 25 + b, x + 1, 37 + b, (xx) => (xx === x ? 0xb05a30 : 0x6a2c18));
      v.px(x, 25 + b, 0xf0c860);
      v.px(x, 37 + b, 0xf0c860);
    }
    khoiV(19, 32 + b, 2.2, 2, D, da);
    // tay phải: nhịp 1 giữ cuộn, nhịp 2 giơ ngón tay giảng
    if (nhip) {
      chi(30, 22 + b, 3, 37, 24, 2.5, L);
      chi(37, 24, 2.4, 39, 17, 2.1, L);
      khoiV(39, 14.5, 2.3, 2.1, D, da);
      chi(39, 13, 0.8, 39, 8.5, 0.7, D, da);
    } else {
      chi(30, 22, 3, 38, 27, 2.5, L);
      khoiV(37.5, 30.5, 2.2, 2, D, da);
    }
    dau(23, 14.5 + b, 8, { ha: nhip ? 2 : 0 });
    // chòm bạc trên đầu + râu cằm
    chom(17, 19 + b, -2.5, 6, 5, L[2]);
    chom(24, 8 + b, 3.5, -2, 5, L[4]);
    chom(26.5, 22 + b, 0.5, 5, 5, L[3]);
    chom(24, 21.5 + b, -1, 4, 3.4, L[2]);
  }

  if (id === "bach_mi_vien_ton") {
    const S = thang(0x7a8078, 4, { toi: 0x242a28, sang: 0xc8d0c8 });
    const M = 0xf6f8ff;
    v.bong(23, 43, 18, 2.2, 90);
    // tay xa giơ cào
    const s = nhip ? 1 : -1;
    // chân
    chi(15, 33, 4.4, 12, 40, 3.2, X);
    khoiV(12.5, 42, 4, 1.7, D, { long: 0, lech: -0.1 });
    // lưng còng cao
    khoiV(18, 28 + b, 10.4, 9.4, L);
    khoiV(23, 22 + b, 10.6, 9, L);
    chi(20, 34, 4.4, 22, 40, 3.2, L);
    khoiV(23, 42, 4.2, 1.7, D, da);
    // sống lưng lông dựng
    for (const [x, y] of [
      [8, 24],
      [10, 19],
      [14, 15.5],
      [19, 13],
    ])
      chom(x, y + 1 + b, -3, 1, 4.5, L[1]);
    // vách đá nhỏ bên phải với vết cào
    v.da(
      [
        [37, 43],
        [38, 30],
        [41, 26],
        [45, 29],
        [46, 43],
      ],
      (x, y) => bac(S, 0.7 - (x - 38) * 0.06 - (y - 30) * 0.015, x, y),
    );
    for (const [x, y] of [
      [40, 31],
      [42, 32],
      [44, 33],
    ])
      v.net(x, y, x - 1.5, y + (nhip ? 7 : 4), S[0]);
    // tay gần vung cào: nhịp 1 trên cao, nhịp 2 kéo xuống
    const ty = nhip ? 36 : 29;
    chi(23, 24 + b, 4.6, 29, 31 + b, 3.6, L);
    chi(29, 31 + b, 3.6, 35, ty - 1, 3, L);
    khoiV(37, ty, 3, 2.6, D, da);
    for (const k of [-2, 0, 2]) chom(38.5, ty + k, 5, 0.8 + s * 0.6, 1.8, M);
    if (nhip)
      for (const [x, y] of [
        [43, 25],
        [39, 24],
        [44, 22],
      ])
        v.chunhat(x, y, x + 1, y, () => S[2]);
    dau(30, 16 + b, 7.8);
    chom(28, 10 + b, -5, -2.5, 5, L[2]);
    // LÔNG MÀY BẠC dài chấm vai: hai dải cong từ trên mắt rủ xuống, bay theo nhịp
    for (const [x0, hx] of [
      [29, -1],
      [36, 1],
    ])
      for (let t = 0; t <= 1; t += 0.03) {
        const x = x0 + hx * Math.sin(t * 2.6) * 4.2 + (nhip ? -t * 2.4 : 0);
        const y = 13.5 + b + t * t * 13;
        v.px(x, y, M);
        if (t < 0.8) v.px(x - hx, y, 0xc4ccdc);
        if (t < 0.45) v.px(x, y + 1, 0xdce2f0);
      }
    // râu cằm ngắn
    chom(33.5, 23 + b, 0.5, 5, 4, 0xdce2f0);
  }

  // nâng hình lên cho hàng chân gần khung đang mượn (lang ~33, ho ~39) để bóng / thanh máu trong game không lệch
  const nang = p.w === 40 ? 3 : 4;
  const d = v.s.data;
  d.copyWithin(0, nang * p.w * 4);
  d.fill(0, (p.h - nang) * p.w * 4);
  v.vien(mix(p.long, 0x08040c, 0.86), { dam: 0.8 });
  return { w: v.w, h: v.h, data: v.s.data };
}
