// NPC-47..57 (#2902 lô 3: ải Tiểu Phong ở Kiếm Trạch, ải Vọng Quan ở U Hồn Điện), ĐÃ DUYỆT và ĐÃ VÀO GAME (mục 106.1): được trải vào `NPC_CHO_DUYET` (`an-gia.mjs`),
// bảng mà `gen-assets.mjs` dùng dựng khung atlas. Khuôn vẽ, ý nghĩa `ve` / `K` / `P` như `an-gia.mjs`; động tác ở `dong-tac-kiem-trach.mjs`. Khung 36x42, nét đặc trong x 2..33, y 2..39.
import { cham, dauTroc } from "./ben-do.mjs";
import { canhTay, diem, lech } from "./dong-tac-npc.mjs";
import { tayPhai, theo } from "./uy-van.mjs";

const VANG = 0xc9a24a;
const GO = 0x5c3d24;
const GO_S = 0x94683e;
const THEP = { sang: 0xf0f6fa, vua: 0xb8c6d2, toi: 0x74828f };

/** Lưỡi kiếm thẳng từ `(x, y)` theo `goc`, dài `dai`; `gay` = đầu gãy vát (không mũi). `mau` = [sáng, vừa]. */
const luoi = (s, K, x, y, goc, dai, gay, mau = [THEP.sang, THEP.vua], w = 1.5) => {
  const o = (u, v) => diem(x, y, goc, u, v);
  const cuoi = gay ? [o(dai + 1.6, -w), o(dai - 1.4, w)] : [o(dai - 3, -w), o(dai - 3, w)];
  K.quad(s, ...o(0, -w), ...cuoi[0], ...cuoi[1], ...o(0, w), mau[1]);
  if (!gay) s.tri(...cuoi[0], ...cuoi[1], ...o(dai, 0), mau[1]);
  s.line(...o(0, -w * 0.4), ...o(dai - 1.4, -w * 0.4), mau[0], 1);
};
/** Chuôi kiếm: chắn tay ngang + cán quấn vải, nằm phía sau lưỡi. */
const chuoi = (s, x, y, goc, vai, chan = VANG) => {
  const o = (u, v) => diem(x, y, goc, u, v);
  s.line(...o(-6, 0), ...o(0, 0), vai, 2);
  s.line(...o(0, -3), ...o(0, 3), chan, 1.6);
  s.circle(...o(-6.4, 0), 1.2, chan);
};

/** Khăn quấn đầu nhiều nếp, đuôi khăn buông bên trái. */
const khanQuan = (s, c, d, l) => {
  s.erase(14, 0, 9, 4);
  s.ellipse(18, 7, 8, 4.8, c);
  s.ellipse(22, 7.6, 4, 3.8, d);
  s.line(11, 9, 22, 3.4, l, 1.2);
  s.line(12, 10.4, 25, 5.6, d, 1);
  s.line(11, 6.4, 17, 3, d, 0.9);
  s.tri(11, 8, 8, 15, 11.6, 14, c);
  s.line(10, 11, 9.4, 14, d, 0.8);
};

/** Túi độc bọ cạp (hai thuỳ + cuống) đang hơ, màu theo số lượt đã hơ. */
const NANG = [
  [0x8a4ad0, 0xc89cf8],
  [0xa85a9c, 0xe0a8d0],
  [0xc87848, 0xf4bc88],
  [0xe0a83c, 0xffe8a0],
];

/** Bia đá đứng: đỉnh sứt, mặt sáng trái, các vạch khắc (không phải chữ) sáng tới `sang` hàng. */
const bia = (s, K, x, y, w, h, hang, sang, mau) => {
  K.quad(s, x, y + 2, x + w * 0.7, y, x + w, y + h, x, y + h, 0x8a8a7c);
  K.quad(s, x + w * 0.7, y, x + w, y + 3, x + w, y + h, x + w * 0.6, y + h, 0x74746a);
  s.line(x, y + 2, x + w * 0.7, y, 0xc4c4b0, 1);
  s.rect(x, y + 3, 1, h - 3, 0xb0b09c);
  for (let i = 0; i < hang; i++)
    for (let j = 0; j < 3 - (i % 2); j++)
      s.rect(x + 2 + j * 2, y + 5 + i * 3, 1, 2, i < sang ? mau : 0x4c4a40);
};

/** Đuôi bọ cạp: các đốt tròn nhỏ dần theo đường cong bốn điểm, chóp có túi độc + gai chỉ hướng `gai`. */
const duoi = (s, [a, b, c, d], gai) => {
  const n = 9;
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    const e = 1 - t;
    const q = (k) => e ** 3 * a[k] + 3 * e * e * t * b[k] + 3 * e * t * t * c[k] + t ** 3 * d[k];
    const r = 3 - t * 1.2;
    s.circle(q(0), q(1), r, i % 2 ? 0x7a5c34 : 0xa88450);
    s.circle(q(0) - 0.7, q(1) - 0.7, r * 0.45, 0xdcbc80);
  }
  s.circle(...d, 2.5, 0x6a3a5c);
  s.circle(d[0] - 0.6, d[1] - 0.8, 1, 0xb878a8);
  s.tri(...diem(...d, gai, 1, -1.6), ...diem(...d, gai, 1, 1.6), ...diem(...d, gai, 6), 0xf4e4b0);
};

export const NPC_KIEM_TRACH = {
  // Sa Lão Thiết: lò than sa mạc, hơ túi độc bọ cạp ba lượt cho bớt độc rồi mới rèn
  tho_ren_vong_quan: {
    ma: "NPC-47",
    ten: "Sa Lão Thiết — Thợ rèn Vọng Quan",
    robe: 0x9a5a32,
    trim: 0xe8d49a,
    hair: 0xc8b898,
    skin: 0xd09a66,
    prop: "kim_nang",
    apron: 0x4a3426,
    beard: "short",
    chu_thich:
      "thợ rèn sa mạc 36x42: khăn quấn trắng ngà sọc đỏ, kính gió đẩy lên trán, râu cát ngắn, tạp dề da; tay phải cầm kìm kẹp túi độc bọ cạp tím trên chậu than, búa giắt đai; cùng phong cách NPC-01",
    ve: {
      sau(s, K, P) {
        s.ellipse(29, 30, 5.6, 4.6 + (P.rieng?.lua ?? 0), 0xff7a2a, 70);
      },
      than(s, K, P) {
        const { tay, ha = 0, luot = 0, lua = 0, khoi = 0 } = P.rieng ?? {};
        // búa giắt đai
        s.line(13.4, 27, 13.4, 34, GO_S, 1.4);
        s.rect(11, 28, 5, 3, 0x6e737b);
        s.rect(11, 28, 5, 1, 0xb4bac2);
        // chậu than ba chân
        s.tri(26, 32, 30, 32, 27.4, 29.4 - lua, 0xff8a2a);
        s.tri(28, 32, 33, 32, 31, 28.6 - lua, 0xff8a2a);
        s.tri(28, 32, 31, 32, 29.4, 30 - lua * 0.7, 0xffe07a);
        K.quad(s, 25, 32, 33, 32, 31.6, 36, 27, 36, 0x4a423c);
        s.rect(25, 32, 8, 1, 0x7a6c60);
        cham(s, [
          [27, 33, 0xff9a3a],
          [30, 33, 0xffd65a],
          [32, 33, 0xff9a3a],
        ]);
        s.rect(27, 36, 1, 2, 0x2f2a26);
        s.rect(31, 36, 1, 2, 0x2f2a26);
        // kìm từ tay phải ra, túi độc ở mỏ kìm
        const p = tay ? s : theo(s, P, "tayP");
        const [x, y] = [27, 23 + ha];
        p.line(x, y, 31.6, y - 0.6, 0x4a5058, 1);
        p.line(x, y + 1.6, 31.6, y + 1.4, 0x8a929c, 1);
        const [c, l] = NANG[luot];
        p.ellipse(30.4, y + 1.4, 1.9, 2.3, c);
        p.ellipse(32, y + 1.6, 1.4, 1.9, c);
        p.set(30, Math.round(y), l);
        p.set(30, Math.round(y) + 1, l);
        if (tay) canhTay(s, K, [25.4, 21.6], [24.6, 25.4], [x, y + 0.8], { toi: true });
        else tayPhai(p, K, x, y + 0.8);
        // hơi độc bay lên, nhạt dần qua từng lượt
        for (let i = 0; i < khoi; i++)
          s.circle(31 - (i % 2) * 2, 18 - i * 3.4, 1.7 - i * 0.2, c, 150);
      },
      dau(s, K) {
        khanQuan(s, 0xeee6d2, 0xb4a68a, 0xffffff);
        s.line(12, 7.4, 23, 3.4, 0xb8442c, 1);
        // kính gió đẩy lên trán
        s.rect(12, 9, 12, 1, 0x3a2c28);
        for (const x of [15.4, 20.6]) {
          s.circle(x, 9, 2, 0x8a5f24);
          s.circle(x, 9, 1.2, 0x7ad0d8);
          s.set(Math.round(x) - 1, 8, 0xeafcff);
        }
        s.set(12, 11, K.SKIN);
      },
    },
  },
  // Đoạn Lão Thiết: rèn lại kiếm gãy của liên quân; đầu trọc bịt một mắt, lò cháy trắng, thùng tôi
  tho_ren_tieu_phong_quan: {
    ma: "NPC-48",
    ten: "Đoạn Lão Thiết — Thợ rèn Tiểu Phong Quan",
    robe: 0x6a7480,
    trim: 0xcfd8e4,
    hair: 0xe4e6e8,
    skin: 0xc48e60,
    prop: "kiem_gay",
    apron: 0x3e3a40,
    beard: "fork",
    chu_thich:
      "thợ rèn kiếm gãy 36x42: đầu trọc sạm, bịt một mắt, râu bạc chẻ đôi, tạp dề sẫm; tay phải cầm kiếm gãy chúc xuống thùng tôi, đầu gãy nung trắng, tay trái cầm búa; cùng phong cách NPC-01",
    ve: {
      than(s, K, P) {
        const { tay, ha = 0, mau = 0 } = P.rieng ?? {};
        const y = 20 + ha;
        // kiếm vẽ trước, thùng che phần nhúng
        // nhúng sâu thì phần dưới mặt nước đã khuất sau thùng: cắt ở đáy thùng
        const dai = Math.min(13, 35 - y);
        luoi(s, K, 30, y, 90, dai, true, [THEP.sang, 0x9aaab8]);
        const dau = [
          [0xffffff, 0xffd87a],
          [0xffffff, 0xfff4c0],
          [0xa8e0f8, 0x5a9ac8],
          [0xffb060, 0xd86a2a],
        ][mau];
        const o = (u, v) => diem(30, y, 90, u, v);
        K.quad(s, ...o(7, -1.5), ...o(dai + 1.6, -1.5), ...o(dai - 1.4, 1.5), ...o(7, 1.5), dau[1]);
        s.line(...o(7, -0.6), ...o(dai - 0.6, -0.6), dau[0], 1);
        chuoi(s, 30, y, 90, 0x5a2c28, 0x8a94a0);
        // thùng tôi: ván gỗ, đai sắt, mặt nước
        K.quad(s, 26, 31, 33, 31, 32.4, 37, 27, 37, 0x7a5230);
        for (const x of [28, 31]) s.rect(x, 32, 1, 4, 0x4a3018);
        s.rect(26, 31, 7, 1, mau === 2 ? 0xc8f0fc : 0x5a9ab8);
        s.rect(26, 34, 7, 1, 0x9aa4ae);
        if (tay) canhTay(s, K, [25.4, 21.6], [25.6, 25], [29.4, y - 3], { toi: true, tran: true });
        else {
          s.line(26, 25, 29, y - 1.6, K.SKIN, 2.6);
          s.circle(29.6, y - 2.6, 1.8, K.SKIN);
          s.set(30, y - 2, K.SKIN_D);
        }
        // búa trong tay trái
        const t = theo(s, P, "tayT");
        t.line(10, 31, 5, 31, GO_S, 1.6);
        t.rect(3, 28, 4, 6, 0x6e737b);
        t.rect(3, 28, 1, 6, 0xb4bac2);
        t.circle(10, 31, 1.6, K.SKIN);
      },
      dau(s, K) {
        dauTroc(s, K, 0xecc090);
        // sẹo trên đỉnh
        s.line(20, 6.4, 22, 9.4, 0x945c3c, 0.8);
      },
      cuoi(s, K, P) {
        // băng bịt mắt phải + dây chéo đầu
        const d = lech(s, ...(P.dau ?? [0, 0]));
        d.line(12, 9, 24, 13.4, 0x241c18, 1);
        d.rect(19, 12, 4, 3, 0x241c18);
        d.set(20, 12, 0x5a4a44);
        // hơi nước phủ trước mọi thứ
        for (const [x, y, r] of P.rieng?.hoi ?? []) s.circle(x, y, r, 0xeef6fa, 185);
      },
    },
  },
  // Chu Kiếm: quan thủ ải; hai tay chống kiếm thẳng trước người, áo choàng xanh thép
  quan_thu_tieu_phong: {
    ma: "NPC-49",
    ten: "Chu Kiếm — Quan thủ ải Tiểu Phong",
    robe: 0x3a4a5a,
    trim: 0xc8d0dc,
    hair: 0x8a9098,
    skin: 0xd4a070,
    prop: "kiem_chong",
    head: "helm",
    plume: 0xc03030,
    armor: 0x5a6a7c,
    giauTay: true,
    beard: "goatee",
    chu_thich:
      "quan thủ ải 36x42: mũ sắt chùm lông đỏ, râu dê xám, giáp ngực thép, áo choàng xanh thép xoè hai bên; hai tay chống kiếm thẳng cắm đất trước người, tua đỏ ở chuôi; cùng phong cách NPC-01",
    ve: {
      sau(s) {
        K_CHOANG(s);
      },
      than(s, K, P) {
        for (const [x, c] of [
          [10.6, 0x8a9cb0],
          [25.4, 0x4c5a6a],
        ]) {
          s.ellipse(x, 20.6, 3.2, 2.2, c);
          s.rect(Math.round(x) - 2, 19, 4, 1, 0xc8d4e0);
        }
        if (P.rieng?.kiem) return;
        luoi(s, K, 18.5, 27, 90, 11, false);
        chuoi(s, 18.5, 27, 90, 0x7a2424);
        s.line(20, 21, 21, 25, 0xd84040, 1);
        for (const [vx, dx] of [
          [10.6, 16.6],
          [25.6, 20.4],
        ])
          s.line(vx, 27, dx, 23.4, vx < 18 ? K.robe : K.robeD, 3.4);
        s.ellipse(15.2, 24, 1.4, 1.8, K.trim);
        s.ellipse(21.8, 24, 1.4, 1.8, K.trimD);
        s.circle(17.4, 22.8, 1.6, K.SKIN);
        s.circle(19.6, 23.6, 1.6, K.SKIN);
      },
      cuoi(s, K, P) {
        const { kiem, vet } = P.rieng ?? {};
        if (!kiem) return;
        const [x, y, goc] = kiem;
        const o = (u, v) => diem(x, y, goc, u, v);
        luoi(s, K, x, y, goc, 17, false);
        chuoi(s, x, y, goc, 0x7a2424);
        if (vet !== undefined) {
          // vệt sáng chạy từ chắn tay lên mũi
          s.line(...o(vet, 0), ...o(vet + 3, 0), 0xffffff, 2.6);
          s.line(...o(vet + 1.5, -3), ...o(vet + 1.5, 3), 0x9ce8ff, 1);
        }
        canhTay(s, K, [11, 21.8], [12, 27], o(-5, 0));
        canhTay(s, K, [25.4, 21.8], [26, 26.6], o(-2.4, 0), { toi: true });
      },
    },
  },
  // Mạc Quy: nhặt kiếm gãy ba mươi năm, ghép lại cho nằm yên; bó kiếm gãy sau lưng
  kiem_nhan_gia: {
    ma: "NPC-50",
    ten: "Mạc Quy — Kiếm nô già",
    robe: 0x58584a,
    trim: 0xa8946a,
    hair: 0xe0e0d8,
    skin: 0xc8a078,
    prop: "manh_kiem",
    giauTay: true,
    chu_thich:
      "kiếm nô già 36x42: tóc bạc rối dựng, râu dài, áo thô xám rêu vá vai; sau lưng cõng bó kiếm gãy xoè quạt buộc vải đỏ, hai tay cầm hai mảnh của một thanh kiếm; cùng phong cách NPC-01",
    ve: {
      sau(s, K) {
        // bó kiếm gãy xoè sau vai: ba cái chuôi, hai cái lưỡi cụt
        for (const [g, d, c] of [
          [-156, 16, 0],
          [-128, 23, 1],
          [-52, 23, 0],
          [-26, 16, 1],
        ]) {
          luoi(s, K, 18, 24, g, d, true, [THEP.sang, c ? 0x94a4b4 : 0x74828f], 1.4);
          if (c) continue;
          const o = (u, v) => diem(18, 24, g, u, v);
          s.line(...o(d - 5, -2.6), ...o(d - 5, 2.6), VANG, 1.4);
          s.line(...o(d - 4, 0), ...o(d, 0), 0x5a2c28, 2);
        }
      },
      than(s, K, P) {
        // dây buộc bó kiếm chéo ngực, miếng vá
        s.line(12, 20, 24, 27, 0xa8322c, 1.6);
        s.line(12, 19.4, 24, 26.4, 0xd85a4a, 0.7);
        s.rect(10, 22, 3, 3, 0x7c7a5c);
        const { ho = 6, sang = 0, ray = 0 } = P.rieng ?? {};
        const y = 30 + ray;
        // mảnh có chuôi (trái) và mảnh lưỡi (phải): khớp nhau khi `ho` = 0
        const xt = 18.6 - ho / 2;
        const xp = 18.6 + ho / 2;
        if (sang) s.ellipse(19.6, y, 7 + sang, 2.4 + sang * 0.6, 0xa8f0ff, 40 + sang * 15);
        luoi(s, K, xt - 6, y, 0, 6, true, undefined, 1.8);
        chuoi(s, xt - 6, y, 0, 0x5a2c28);
        K.quad(s, xp + 1.6, y - 1.8, xp + 9, y - 1.8, xp + 7, y + 1.8, xp - 1.4, y + 1.8, THEP.vua);
        s.line(xp + 1, y - 0.8, xp + 7.6, y - 0.8, THEP.sang, 1);
        if (sang) {
          s.line(20, y - 3 - sang, 17.6, y + 3 + sang, 0xffffff, 1);
          if (sang > 1) s.rect(12, y - 1, 13, 1, 0xdcfcff);
        }
        for (const [vx, dx, c, d] of [
          [10.6, xt - 9, K.robe, K.trim],
          [25.6, xp + 7, K.robeD, K.trimD],
        ]) {
          s.line(vx, 26, dx + (dx < 18 ? -0.4 : 0.8), y - 1.6, c, 3.4);
          s.circle(dx, y - 0.6, 1.7, K.SKIN);
          s.rect(Math.round(dx) - 1, Math.round(y) - 4, 3, 1, d);
        }
      },
      dau(s) {
        // tóc rối: chỏm dựng lởm chởm, hai mớ xoè hai bên
        s.erase(14, 0, 9, 4);
        s.ellipse(18, 7.6, 7.4, 4.2, 0xe0e0d8);
        for (const [x, y] of [
          [11, 3.4],
          [15, 2.2],
          [19.4, 2.4],
          [24, 3],
        ])
          s.tri(x, y, 14, 7, 21, 7, 0xe0e0d8);
        s.tri(12, 8, 7.4, 13, 12, 16, 0xe0e0d8);
        s.tri(12, 11, 8, 18, 12.6, 19, 0xe0e0d8);
        s.tri(24, 8, 28.4, 13, 24, 16, 0xb4b4aa);
        s.tri(24, 11, 27.6, 18, 23.4, 19, 0xb4b4aa);
        s.line(15, 4.6, 14, 8, 0xb4b4aa, 0.8);
        s.line(20, 4.6, 21.4, 8, 0xb4b4aa, 0.8);
      },
    },
  },
  // Vô Ngôn: chú tiểu quét sân bên tàn bia, sư phụ dặn quét mà đừng đọc
  sa_di_giu_bia: {
    ma: "NPC-51",
    ten: "Vô Ngôn — Sa di giữ bia",
    robe: 0x9a9a90,
    trim: 0xe4e0d0,
    hair: 0x6a5a48,
    skin: 0xf0cfa8,
    prop: "choi_tre",
    giauTay: true,
    beard: "clean",
    chu_thich:
      "chú tiểu 36x42: đầu trọc trẻ, má hồng, áo xám tro vạt chéo, chuỗi hạt nhỏ đeo cổ; hai tay cầm chổi tre dài dựng bên phải, tàn bia năm hàng vạch sau vai trái, hàng cuối bị đục; cùng phong cách NPC-01",
    ve: {
      sau(s, K, P) {
        bia(s, K, 2, 15, 9, 22, 4, P.rieng?.net ?? 0, 0xffe08a);
        // hàng cuối bị đục
        s.rect(4, 32, 5, 2, 0xc4c4b0);
        s.set(5, 32, 0x4c4a40);
        s.set(8, 33, 0x4c4a40);
      },
      than(s, K, P) {
        // vạt chéo + chuỗi hạt
        s.line(14.6, 19, 21, 27, 0x5c5c54, 1);
        for (const [x, y] of [
          [14, 20],
          [15, 22],
          [17, 23],
          [19, 23],
          [21, 22],
          [22, 20],
        ])
          s.set(x, y, 0x8a4a2c);
        const { goc = 96, cat = [] } = P.rieng ?? {};
        // chổi: chốt ở ngang ngực, đầu chổi quét sát đất
        const [px, py] = [27, 16];
        const o = (u, v) => diem(px, py, goc, u, v);
        s.line(...o(-10, 0), ...o(15, 0), GO, 2);
        s.line(...o(-9.6, -0.6), ...o(14, -0.6), 0xc49c5c, 0.8);
        // đầu chổi cắt phẳng ở mặt đất
        const [bx, by] = o(14, 0);
        const lan = Math.cos((goc * Math.PI) / 180) * 5;
        K.quad(s, bx - 1.4, by, bx + 1.4, by, bx + 3.6 + lan, 37, bx - 3.6 + lan, 37, 0xb08a48);
        for (const v of [-2.4, 0, 2.4]) s.line(bx + v * 0.4, by, bx + v + lan, 37, 0xe4c47c, 0.7);
        s.line(bx - 1.6, by + 1, bx + 1.6, by + 1, 0xa8322c, 1);
        // hai tay nắm cán
        const [t1, t2] = [o(5, 0), o(10.5, 0)];
        s.line(25, 22, ...t1, K.robeD, 3.4);
        s.circle(...t1, 1.6, K.SKIN);
        s.line(11.6, 24, 17, 28, K.robe, 3.6);
        s.line(17, 28, t2[0] - 1, t2[1], K.robe, 3.2);
        s.circle(t2[0] - 2.6, t2[1] + 0.2, 1.7, K.trim);
        s.circle(...t2, 1.6, K.SKIN);
        cham(
          s,
          cat.map(([x, y], i) => [x, y, i % 2 ? 0xd8c08c : 0xf4e4b8]),
        );
      },
      dau(s, K) {
        dauTroc(s, K, 0xfff0d8);
        s.set(13, 16, 0xf0a090);
        s.set(23, 16, 0xf0a090);
      },
    },
  },
  // Hạ Tòng: đội tuần sáu người mà sáng ra thiếu một; giá treo sáu lệnh bài, đao ngắn bên hông
  doi_truong_tuan_tieu_phong: {
    ma: "NPC-52",
    ten: "Hạ Tòng — Đội trưởng tuần ải",
    robe: 0x4a5a66,
    trim: 0xa8b0b8,
    hair: 0x2b2623,
    skin: 0xd4a070,
    prop: "lenh_bai",
    armor: 0x7a4e30,
    giauTay: true,
    beard: "short",
    chu_thich:
      "đội trưởng tuần 36x42: băng trán lam, đuôi tóc đen, râu ngắn, giáp da nâu; tay trái giơ giá gỗ treo sáu lệnh bài, đao cong giắt hông phải, lệnh cuối không có người nhận; cùng phong cách NPC-01",
    ve: {
      sau(s) {
        // đao cong trong vỏ chéo hông phải
        s.line(23, 27, 31.6, 33, 0x2f2a34, 3);
        s.line(23, 26.4, 31, 32, 0x5c5468, 1);
        s.rect(30, 32, 3, 2, VANG);
      },
      than(s, K, P) {
        // chuôi đao thò trước
        s.line(23, 27, 20, 24.6, 0x8a2c28, 2);
        s.line(24, 25.4, 22.2, 28.2, VANG, 1.4);
        const { sang = 0, thieu = 0, tay, khuyu, lac = 0 } = P.rieng ?? {};
        const t = theo(s, P, "tayT");
        // giá gỗ: xà ngang, sáu lệnh bài hai hàng
        t.rect(2, 20, 12, 2, GO);
        t.rect(2, 20, 12, 1, GO_S);
        t.rect(2, 28, 12, 1, GO);
        t.rect(8, 18, 1, 14, GO);
        for (let i = 0; i < 6; i++) {
          const x = 3 + (i % 3) * 4 + (i % 2 ? lac : 0);
          const y = 22 + Math.floor(i / 3) * 7;
          const c = i === 5 ? (thieu ? 0xc03030 : 0x4c4a4c) : i < sang ? 0xffe08a : 0xb08a50;
          t.rect(x, y, 3, 5, c);
          t.rect(x + 1, y + 1, 1, 3, i === 5 ? 0x241c18 : 0x6a4a28);
        }
        t.ellipse(10, 33.4, 2.4, 1.5, K.trim);
        t.circle(8.6, 32.6, 1.7, K.SKIN);
        if (tay) canhTay(s, K, [25.4, 21.8], khuyu, tay, { toi: true });
        else {
          s.ellipse(25.8, 28.2, 2.4, 1.4, K.trimD);
          s.circle(24.4, 28.4, 1.6, K.SKIN);
        }
      },
      dau(s) {
        // đuôi tóc cao + băng trán lam
        s.erase(14, 0, 9, 4);
        s.ellipse(18, 7.4, 6.8, 3.8, 0x2b2623);
        s.line(20, 5, 26, 3.6, 0x2b2623, 3);
        s.line(26, 4, 28.6, 12, 0x2b2623, 2.6);
        s.line(26.4, 5, 28, 11, 0x5a4e4a, 0.8);
        s.rect(20, 3, 2, 3, 0xc03030);
        s.rect(11, 9, 14, 2, 0x3a7aa0);
        s.rect(12, 9, 8, 1, 0x7ac0e0);
        s.rect(17, 8, 3, 3, 0xc8d4dc);
      },
    },
  },
  // Phương Hộ: quan úy giữ cho người sống khỏi vào; mũ sắt lông vàng, khăn cát, cờ hiệu báo cát độc
  quan_uy_vong_quan: {
    ma: "NPC-53",
    ten: "Phương Hộ — Quan úy ải Vọng Quan",
    robe: 0x7a6a4a,
    trim: 0xe0c878,
    hair: 0x3a3028,
    skin: 0xc89060,
    prop: "co_hieu",
    head: "helm",
    plume: 0xe0a838,
    beard: "fork",
    chu_thich:
      "quan úy sa mạc 36x42: mũ sắt chùm lông vàng, râu đen chẻ đôi, khăn cát quấn cổ, giáp vảy đồng; tay phải cầm cờ hiệu tam giác vàng sọc tím báo cát độc, tay trái chống đao; cùng phong cách NPC-01",
    ve: {
      sau(s, K, P) {
        for (const [x, y] of P.rieng?.cat ?? []) {
          s.rect(x, y, 3, 1, 0xb070d0, 190);
          s.rect(x + 2, y + 1, 2, 1, 0xd8a8f0, 150);
        }
      },
      than(s, K, P) {
        // giáp vảy đồng
        K.quad(s, 13.6, 20, 22.4, 20, 23, 26, 13, 26, 0x9a6a34);
        for (let y = 21; y < 26; y += 2)
          for (let x = 13 + ((y >> 1) % 2); x < 23; x += 2) {
            s.set(x, y, 0xe0b060);
            s.set(x, y + 1, 0x6a4420);
          }
        // khăn cát quấn cổ, đuôi buông trái
        s.ellipse(18, 19.6, 8, 2.2, 0xd8c090);
        s.line(11, 20.6, 25, 20.6, 0xa88c5c, 0.9);
        s.tri(10, 20, 14, 20, 10.4, 28, 0xd8c090);
        // đao chống bên trái
        const t = theo(s, P, "tayT");
        t.line(7, 31, 6.2, 35, THEP.vua, 2.4);
        t.line(6.4, 31, 5.8, 34.4, THEP.sang, 0.9);
        t.line(4.4, 31, 10, 31.4, VANG, 1.4);
        t.line(7.4, 27, 7, 31, 0x5a2c28, 2);
        t.circle(8, 28.8, 1.7, K.SKIN);
        if (!P.rieng?.co) coHieu(s, K, 28, 27, -84, 0);
        if (!P.rieng?.co) tayPhai(theo(s, P, "tayP"), K, 28, 27);
      },
      cuoi(s, K, P) {
        const { co, khuyu } = P.rieng ?? {};
        if (!co) return;
        coHieu(s, K, ...co);
        canhTay(s, K, [25.4, 21.8], khuyu, [co[0], co[1]], { toi: true });
      },
    },
  },
  // Bằng Thất: thiếu chủ Bằng tộc, đêm nghe Hoàng nói trong đầu; mào lông chim, áo choàng lông vũ, cung
  bang_that: {
    ma: "NPC-54",
    ten: "Bằng Thất — Thiếu chủ Bằng tộc",
    robe: 0x2a3458,
    trim: 0xe0b040,
    hair: 0x1c1c2a,
    skin: 0xeccaa4,
    prop: "cung_bang",
    giauTay: true,
    beard: "clean",
    chu_thich:
      "thiếu chủ Bằng tộc 36x42: thanh niên tóc đen, mào ba lông chim lam viền vàng, vai choàng lông vũ xanh đêm; tay trái cầm cung lớn cánh chim, ống tên sau vai phải; cùng phong cách NPC-01",
    ve: {
      sau(s, K, P) {
        // bóng cánh Hoàng xoè sau lưng khi hồn nhập (`canh` 0..1), mỗi điểm chỉ tô một lần
        const c = P.rieng?.canh ?? 0;
        if (c) {
          const da = new Set();
          for (const d of [-1, 1])
            for (let i = 6; i >= 0; i--) {
              // lông dài nhất chếch lên ngoài, ngắn dần xuống dưới; xoè ra theo `c`
              const g = -90 + d * (38 + i * 15 * c);
              const dai = (25 - i * 2.1) * (0.6 + 0.4 * c);
              for (let u = 1; u < dai; u += 0.5)
                for (let v = -2.5; v <= 2.5; v += 0.5) {
                  if (Math.abs(v) > 2.6 * Math.sin(Math.PI * (0.25 + (0.72 * u) / dai)) + 0.2)
                    continue;
                  const [x, y] = diem(18 + d * 6, 20, g, u, v).map(Math.round);
                  if (y < -5 || da.has(y * 99 + x)) continue;
                  da.add(y * 99 + x);
                  s.set(x, y, u > dai - 5 ? 0xfff0a8 : i % 2 ? 0xf0b83c : 0xc87c20, 110 + 130 * c);
                }
            }
        }
        // ống tên sau vai phải
        s.line(24, 26, 29, 14, 0x5a3a28, 4);
        s.line(23.4, 25, 28, 14, 0x94683e, 1);
        for (const [x, y] of [
          [27, 10],
          [30, 9],
          [32, 12],
        ]) {
          s.line(29, 15, x, y, 0xd8d0b8, 0.8);
          s.tri(x - 1, y - 1, x + 1.4, y - 2, x + 0.6, y + 2, 0x5a8ad8);
        }
      },
      than(s, K, P) {
        // vai choàng lông vũ ba tầng
        for (const [y, x0, x1, c, l] of [
          [25, 8, 28, 0x1c2444, 0x3c5088],
          [22, 8, 28, 0x283460, 0x5470b0],
          [19, 10, 26, 0x3a4c80, 0x7c9cd8],
        ])
          for (let x = x0; x < x1; x += 3) {
            if (y > 19 && x > 13 && x < 21) continue;
            s.tri(x, y, x + 3.4, y, x + 1.6, y + 5, c);
            s.set(x + 1, y + 1, l);
            s.set(x + 1, y + 2, l);
          }
        s.line(13, 19, 23, 19, VANG, 1);
        // cung cánh chim bên trái
        const t = theo(s, P, "tayT");
        const da = 3.4;
        for (let y = 10; y <= 36; y++) {
          const x = 7.4 - da * Math.sin((Math.PI * (y - 10)) / 26);
          t.rect(Math.round(x), y, 2, 1, y % 6 === 0 ? 0xe0b040 : 0x4a5a94);
        }
        t.line(8.4, 10, 8.4, 36, 0xf4ecd0, 0.7);
        t.tri(7, 11, 10, 9, 5, 7, 0xe0b040);
        t.tri(7, 35, 10, 37, 5, 38, 0xe0b040);
        t.line(9.6, 25, 6, 24, K.robe, 3);
        t.circle(5.4, 23.6, 1.7, K.SKIN);
        const p = theo(s, P, "tayP");
        p.ellipse(25.8, 28.2, 2.4, 1.4, K.trimD);
        p.circle(25.8, 29.8, 1.4, K.SKIN);
      },
      dau(s) {
        // tóc đen dài chải ngược + mào ba lông
        s.erase(14, 0, 9, 4);
        s.ellipse(18, 7.6, 7, 4, 0x1c1c2a);
        s.rect(11, 9, 2, 9, 0x1c1c2a);
        s.rect(23, 9, 2, 9, 0x12121c);
        s.line(14, 5.6, 18, 4.8, 0x4c4c6c, 1);
        for (const [x, y, c] of [
          [11.4, 3, 0x3a5ab0],
          [17.4, 1.8, 0x5a8ae0],
          [23.6, 2.8, 0x3a5ab0],
        ]) {
          s.line(18, 8, x, y + 1, VANG, 2.4);
          s.line(18, 7.4, x, y + 1, c, 1.4);
        }
        s.rect(13, 9, 10, 1, VANG);
        s.rect(17, 8, 2, 2, 0x8ff0ff);
      },
      cuoi(s, K, P) {
        const { mat = 0 } = P.rieng ?? {};
        if (!mat || P.nham) return;
        const d = lech(s, ...(P.dau ?? [0, 0]));
        for (const x of [15, 20]) {
          d.rect(x, 13, 2, 2, 0xffd030);
          d.set(x, 13, 0xffffff);
          if (mat > 1) d.rect(x === 15 ? 13 : 22, 13, 2, 1, 0xffe890);
        }
      },
    },
  },
  // Hồ Tam Chỉ: kẻ trộm mộ lấy bia chứ không lấy vàng; áo trùm sẫm, khăn che mặt, xẻng, bọc bia trong áo
  tho_mo_ho_tam_chi: {
    ma: "NPC-55",
    ten: "Hồ Tam Chỉ — Kẻ trộm mộ",
    robe: 0x44403c,
    trim: 0x9a7a48,
    hair: 0x241c18,
    skin: 0xd8a880,
    prop: "xeng",
    head: "hood",
    beard: "clean",
    chu_thich:
      "kẻ trộm mộ 36x42: áo trùm sẫm vá víu, khăn nâu che nửa mặt chỉ lộ mắt, cuộn dây thừng vắt vai, mảnh bia gói vải giấu trong áo; tay phải chống xẻng, đống cát dưới chân; cùng phong cách NPC-01",
    ve: {
      than(s, K, P) {
        // cuộn thừng vắt chéo vai
        for (const [d, c] of [
          [0, 0xb08a50],
          [1.6, 0xd8b474],
          [3, 0x8a6a38],
        ])
          s.line(11 + d, 20, 22 + d, 33, c, 1.2);
        // bọc bia trong ngực áo, góc đá thò ra
        K.quad(s, 11, 26, 18, 25, 18.6, 32, 12, 33, 0xc8b488);
        s.line(12, 29, 18, 27.6, 0x8a7450, 1);
        s.tri(13, 26, 17, 25.4, 15.4, 22.4, 0x8c948c);
        s.set(15, 24, 0xc4ccc0);
        // đống cát
        const { xeng, dong = 0, cat = [] } = P.rieng ?? {};
        s.tri(25, 37.4, 33, 37.4, 29.6, 34 - dong, 0xd0ac68);
        s.tri(25, 37.4, 29.6, 37.4, 29, 34.4 - dong, 0xecd090);
        if (!xeng) {
          const p = theo(s, P, "tayP");
          xengVe(s, K, 29.6, 25, 90);
          tayPhai(p, K, 29.6, 26);
        } else xengVe(s, K, ...xeng);
        cham(
          s,
          cat.map(([x, y], i) => [x, y, i % 2 ? 0xd0ac68 : 0xf4dca0]),
        );
      },
      cuoi(s, K, P) {
        // khăn che mặt: hai góc dưới gãy, mắt lộ
        const d = lech(s, ...(P.dau ?? [0, 0]));
        K.quad(d, 13, 15.4, 23, 15.4, 21.6, 20, 14.4, 20, 0x8a5a34);
        d.line(13, 15.6, 23, 15.6, 0xb88050, 1);
        d.line(17, 17, 15.6, 19.6, 0x5c3a20, 0.8);
        const { xeng, khuyu } = P.rieng ?? {};
        if (!xeng) return;
        const [x, y, g] = xeng;
        canhTay(s, K, [11, 21.8], khuyu[0], diem(x, y, g, 5));
        canhTay(s, K, [25.4, 21.8], khuyu[1], diem(x, y, g, -3), { toi: true });
      },
    },
  },
  // Mạc Thanh: lái buôn lạc ba ngày giữa cát, chỉ còn một bầu nước
  lai_buon_vong_quan: {
    ma: "NPC-56",
    ten: "Mạc Thanh — Lái buôn cạn nước",
    robe: 0x2f7a78,
    trim: 0xe8c25a,
    hair: 0x241c18,
    skin: 0xc8905c,
    prop: "bau_nuoc",
    head: "shawl",
    shawl: 0x3a5a9a,
    beard: "mustache",
    chu_thich:
      "lái buôn sa mạc 36x42: khăn trùm chàm phủ vai có vòng dây vàng, ria mép, áo ngọc lam, túi vải sọc đeo hông trái, chuông lạc đà; tay phải xách bầu nước da to nút gỗ; cùng phong cách NPC-01",
    ve: {
      than(s, K, P) {
        // túi vải sọc hông trái
        s.line(24, 20, 12, 29, 0x7a4a2a, 1.4);
        K.quad(s, 5, 30, 14, 29, 14, 36, 6, 36, 0xc85a3a);
        for (const x of [7, 10, 13]) s.rect(x, 30, 1, 6, 0xf0d080);
        s.rect(5, 29, 9, 2, 0x8a3a28);
        // chuông lạc đà ở đai
        s.circle(20.6, 29.6, 1.7, 0xe8c25a);
        s.set(20, 29, 0xfff4c0);
        s.set(21, 31, 0x7a5a1c);
        if (!P.rieng?.bau) {
          const p = theo(s, P, "tayP");
          p.line(29, 24, 29, 27, 0x7a4a2a, 1.2);
          bauNuoc(p, 29.4, 31, -90);
          tayPhai(p, K, 29, 24.6);
        }
      },
      cuoi(s, K, P) {
        const d = lech(s, ...(P.dau ?? [0, 0]));
        // vòng dây vàng giữ khăn
        d.rect(12, 8, 12, 1, 0xe8c25a);
        d.rect(12, 9, 12, 1, 0x9a7424);
        const { bau, khuyu, giot } = P.rieng ?? {};
        if (!bau) return;
        const [x, y, g] = bau;
        bauNuoc(s, x, y, g);
        canhTay(s, K, [25.4, 21.8], khuyu, diem(x, y, g, -1, 2), { toi: true });
        if (giot) {
          s.rect(giot[0], giot[1], 1, 2, 0x5ac8f0);
          s.set(giot[0], giot[1] + 1, 0xe8fcff);
        }
      },
    },
  },
  // Thạch Thủ: Hạt tộc hoá hình giữ bia ba nghìn năm; da xám đá, đuôi bọ cạp uốn sau vai
  thu_bia_hat: {
    ma: "NPC-57",
    ten: "Thạch Thủ — Lão giữ bia Hạt tộc",
    robe: 0xa89870,
    trim: 0x6a5a3a,
    hair: 0xd8c8a4,
    skin: 0xa8a090,
    prop: "bia_hat",
    giauTay: true,
    chu_thich:
      "lão Hạt tộc 36x42: da xám đá nứt, tóc râu màu cát, vai mọc phiến giáp; đuôi bọ cạp chín đốt uốn qua vai phải, gai độc chĩa xuống; tay phải tựa bia đá khắc vạch; cùng phong cách NPC-01",
    ve: {
      sau(s, K, P) {
        const { duoi: d } = P.rieng ?? {};
        if (d) return;
        duoi(
          s,
          [
            [22, 24],
            [33, 20],
            [33, 5],
            [27, 6.4],
          ],
          150,
        );
      },
      than(s, K, P) {
        // phiến giáp vai
        for (const [x, c, l] of [
          [9.6, 0x8a7448, 0xd0b478],
          [26.4, 0x6a5834, 0x9a8250],
        ]) {
          s.ellipse(x, 21, 3.6, 2.6, c);
          s.ellipse(x, 20.4, 2.4, 1.2, l);
          s.tri(x - 2, 19.6, x + 2, 19.6, x + (x < 18 ? -1.6 : 1.6), 16.6, l);
        }
        // tay trái buông: móng đá
        const t = theo(s, P, "tayT");
        t.ellipse(10.2, 29.4, 2.6, 1.4, K.trim);
        t.circle(10.2, 31, 1.6, K.SKIN);
        t.tri(9, 32, 11.4, 32, 9.6, 34.4, 0x6c6658);
        const { net = 0, tia = [] } = P.rieng ?? {};
        bia(s, K, 24, 23, 9, 14, 3, net, 0xffc060);
        s.ellipse(24.6, 25, 2.4, 1.6, K.trimD);
        s.circle(25.6, 24, 1.8, K.SKIN);
        cham(
          s,
          tia.map(([x, y]) => [x, y, 0xffe8a0]),
        );
      },
      dau(s) {
        // tóc cát ngắn dựng thành gai, hai sừng càng nhỏ
        s.erase(14, 0, 9, 4);
        s.ellipse(18, 7.8, 7, 4, 0xd8c8a4);
        for (const x of [12.6, 16, 19.6]) s.tri(x, 6, x + 3.4, 6, x + 1.6, 2.6, 0xd8c8a4);
        s.line(21, 6, 23.6, 9, 0xa89468, 1);
        s.rect(13, 9, 10, 1, 0x7a5c34);
      },
      cuoi(s, K, P) {
        // vết nứt đá trên má, mắt hổ phách
        const d = lech(s, ...(P.dau ?? [0, 0]));
        d.line(22, 10.6, 23, 13.4, 0x6c6658, 0.8);
        if (!P.nham) for (const x of [16, 21]) d.set(x, 14, 0xffb030);
        const { duoi: q, gai } = P.rieng ?? {};
        if (q) duoi(s, q, gai);
      },
    },
  },
};

/** Áo choàng xanh thép xoè hai bên của Chu Kiếm. */
function K_CHOANG(s) {
  s.tri(11, 18, 4, 36, 14, 36, 0x24507a);
  s.tri(25, 18, 32, 36, 22, 36, 0x1a3a5a);
  s.line(10, 21, 5, 35, 0x4c84b8, 1);
  s.line(8, 30, 8, 35, 0x1a3a5a, 1);
  s.line(28, 28, 29, 35, 0x102840, 1);
}
/** Cờ hiệu tam giác: cán qua `(x, y)` hướng `goc` (đầu cờ ở xa), lá cờ bay lệch `gio` px theo chiều ngang (âm = sang trái). */
function coHieu(s, K, x, y, goc, gio) {
  const o = (u, v = 0) => diem(x, y, goc, u, v);
  s.line(...o(-10), ...o(22), GO, 1.8);
  s.line(...o(-9, -0.6), ...o(21, -0.6), GO_S, 0.8);
  const [a, b] = [o(21), o(11)];
  if (!gio) {
    // lặng gió: lá cờ rủ dọc cán
    K.quad(s, a[0], a[1], a[0] + 3, a[1] + 2, b[0] + 3.4, b[1] + 2, b[0] + 0.6, b[1], 0xe8b838);
    s.line(a[0] + 2, a[1] + 2.4, b[0] + 2.4, b[1] + 1, 0x8a4ab0, 1.2);
  } else {
    const dinh = [(a[0] + b[0]) / 2 + gio, (a[1] + b[1]) / 2 + 1.6];
    s.tri(...a, ...b, ...dinh, 0xe8b838);
    s.line((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, ...dinh, 0x8a4ab0, 1.8);
    s.line(...a, a[0] + gio * 0.7, a[1] + (dinh[1] - a[1]) * 0.7, 0xfff0a0, 0.8);
  }
  s.circle(...o(22.4), 1.2, 0xe0e8ee);
}
/** Xẻng: tay nắm ở `(x, y)`, lưỡi ở đầu theo `goc`. */
function xengVe(s, K, x, y, g) {
  const o = (u, v = 0) => diem(x, y, g, u, v);
  s.line(...o(-14), ...o(6), GO, 2);
  s.line(...o(-13, 0.6), ...o(6, 0.6), GO_S, 0.8);
  s.line(...o(-14, -2.4), ...o(-14, 2.4), GO_S, 1.6);
  K.quad(s, ...o(5, -2.8), ...o(5, 2.8), ...o(10, 2.6), ...o(10, -2.6), 0x8a949e);
  s.tri(...o(10, -2.6), ...o(10, 2.6), ...o(12.6, 0), 0x8a949e);
  s.line(...o(5.6, 1.4), ...o(10, 1.4), 0xdce6ec, 1);
}
/** Bầu nước da: thân ở `(x, y)`, miệng chỉ hướng `g`. */
function bauNuoc(s, x, y, g) {
  const o = (u, v = 0) => diem(x, y, g, u, v);
  s.line(...o(2), ...o(6), 0x6a4426, 2.4);
  s.line(...o(5.6, -1.6), ...o(5.6, 1.6), 0xe8c25a, 1.4);
  s.circle(x, y, 4, 0xa8683a);
  s.circle(...o(-0.6, -0.8), 2.6, 0xc88a50);
  s.circle(...o(0.4, -1.6), 1, 0xf0c088);
  s.line(...o(0, -4), ...o(0, 4), 0x7a4020, 1);
}
