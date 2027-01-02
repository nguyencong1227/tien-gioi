// NPC-29..36 (#2902 lô 1: sáu ẩn giả, sứ giả Huyền Vũ, thủ môn Vô Nhai), ĐÃ DUYỆT (người dùng tick 25/12/2026 19:12, mục 106.1) và ĐÃ VÀO GAME: `gen-assets.mjs` dựng khung `npc-<id>` trong atlas từ bảng này (`NPC_TU_LAM[id] || NPC_CHO_DUYET[id]`);
// tên `NPC_CHO_DUYET` giữ nguyên cho thẻ duyệt / test, KHÔNG trải vào `NPC_TU_LAM` (bảng đó còn dùng cho thẻ "trước | sau"). Khuôn vẽ như `uy-van.mjs`: thân, tay áo, mặt, râu do `drawNpcSpriteTuLam` lo,
// ở đây là cấu hình + nét riêng; `P.rieng` là động tác (`dong-tac-an-gia.mjs`), thiếu thì ra hình một khung.
// `muon` = id của NPC mà game đang mượn hình. Khung 36x42, mọi nét đặc nằm trong x 2..33, y 2..39.
import { NPC_BEN_DO } from "./ben-do.mjs";
import { canhTay, diem, lech } from "./dong-tac-npc.mjs";
import { NPC_KIEM_TRACH } from "./kiem-trach.mjs";
import { NPC_SU_GIA } from "./su-gia.mjs";
import { tayPhai, theo } from "./uy-van.mjs";
import { NPC_YEU_TOC } from "./yeu-toc.mjs";

const VANG = 0xc9a24a;
const GO = 0x5c3d24;
const GO_S = 0x94683e;

/** Hạt sáng rời: [x, y, màu] */
const cham = (s, ds) => {
  for (const [x, y, c] of ds) s.set(Math.round(x), Math.round(y), c);
};

/** Vồ gỗ của người khắc đá: cán theo `goc`, đầu vồ vuông góc. */
const vo = (s, K, tay, goc) => {
  const o = (u, w) => diem(...tay, goc, u, w);
  s.line(...o(-1.6, 0), ...o(6, 0), GO_S, 1.4);
  s.line(...o(7, -2.6), ...o(7, 2.6), 0x7a5230, 3.6);
  s.line(...o(8, -2.2), ...o(8, 1.4), 0xc08a54, 1);
  s.circle(...tay, 1.7, K.SKIN);
};

/** Hình lục giác nằm ngang quanh (x, y), cạnh `r`: sáu đỉnh. */
const lucGiac = (x, y, r) => [0, 60, 120, 180, 240, 300].map((g) => diem(x, y, g, r));
const vienLuc = (s, x, y, r, c, day, a) => {
  const d = lucGiac(x, y, r);
  d.forEach((p, i) => s.line(...p, ...d[(i + 1) % 6], c, day, a));
};

export const NPC_CHO_DUYET = {
  // Đỗ Tang: mỗi ngày khắc một vạch lên vách đá, chờ con gái bị cướp; tóc bạc xoã, khăn vải thô, vồ gỗ + đục sắt
  an_gia_van_mong: {
    ma: "NPC-29",
    ten: "Đỗ Tang — Ẩn giả Vân Mộng",
    robe: 0x8a8a7a,
    trim: 0xcfc9a8,
    hair: 0xe8e4da,
    prop: "khac_vach",
    chu_thich:
      "ẩn giả khắc vách 36x42: tóc bạc xoã, khăn vải thô buộc trán, râu dài; tay phải tì đục sắt vào phiến đá đầy vạch đếm ngày, tay trái cầm vồ gỗ; cùng phong cách NPC-01",
    ve: {
      sau(s, K, P) {
        // phiến đá: mặt sáng bên trái, đỉnh sứt, rêu ở chân
        K.quad(s, 25, 14, 30, 11, 30, 38, 24, 38, 0x7d8474);
        K.quad(s, 30, 11, 33, 14, 33, 38, 30, 38, 0x7d8474);
        s.line(25, 14, 30, 11, 0xb4baa6, 1);
        s.line(30, 11, 33, 14, 0x9aa08c, 1);
        s.rect(33, 15, 1, 23, 0x565c50);
        for (const [x, y] of [
          [26, 37],
          [28, 36],
          [29, 37],
          [32, 36],
          [33, 37],
        ])
          s.rect(x, y, 1, 2, 0x5c8a4a);
        // vạch đếm ngày: hàng vạch đứng rời nhau (không phải chữ)
        const { vach = 0 } = P.rieng ?? {};
        for (const y of [15, 19, 31]) for (const x of [28, 30, 32]) s.rect(x, y, 1, 3, 0xe6e2cc);
        s.rect(32, 24, 1, 3, 0xe6e2cc);
        if (vach) s.rect(30, 27 - vach, 1, vach, 0xfffbe6);
      },
      than(s, K, P) {
        const { tay, khuyu, goc, vun = 0 } = P.rieng ?? {};
        const p = theo(s, P, "tayP");
        // đục sắt: đuôi đục trước ngực, mũi tì vào đá
        p.line(23.4, 27.6, 29, 25.4, 0x5a626c, 2);
        p.line(23.4, 27, 28.6, 25, 0xc4ced8, 0.8);
        tayPhai(p, K, 26.6, 26.8);
        if (tay) {
          canhTay(s, K, [11, 21.6], khuyu, tay);
          vo(s, K, tay, goc);
        } else vo(theo(s, P, "tayT"), K, [10.2, 30], 152);
        cham(
          s,
          [
            [],
            [
              [28, 22, 0xfff6d0],
              [31, 21, 0xffe08a],
              [27, 24, 0xe6e2cc],
            ],
            [
              [26, 20, 0xe6e2cc],
              [32, 19, 0xe6e2cc],
              [29, 30, 0xe6e2cc],
            ],
            [
              [27, 32, 0xe6e2cc],
              [31, 34, 0xe6e2cc],
            ],
          ][vun],
        );
      },
      dau(s, K) {
        // tóc bạc xoã hai bên, lọn lệch; khăn vải thô buộc trán
        s.erase(14, 0, 9, 4);
        s.ellipse(18, 7.6, 7.2, 4, 0xe8e4da);
        s.tri(11, 8, 9, 22, 13, 20, 0xe8e4da);
        s.tri(25, 8, 27, 21, 23, 19, 0xbab6ac);
        s.line(10.4, 13, 10, 20, 0xbab6ac, 0.8);
        s.line(15, 5, 13, 8, 0xbab6ac, 0.8);
        s.line(20, 4.6, 22, 8, 0xbab6ac, 0.8);
        s.rect(12, 9, 12, 2, 0x7a5c42);
        s.rect(12, 9, 9, 1, 0xa88460);
        s.tri(12, 9, 8, 10, 10, 13, 0x7a5c42);
        s.set(12, 11, K.SKIN);
      },
    },
  },
  // Dạ Giang: ngồi bến hồ nghe đàn cổ không người gảy; tóc buộc nửa đầu buông một bên vai, chuỗi hạt, hoa đăng sen dưới chân
  an_gia_ho_dan: {
    ma: "NPC-30",
    ten: "Dạ Giang — Người nghe đàn hồ",
    robe: 0x5a7a8a,
    trim: 0xd9e7ec,
    hair: 0xe8e4da,
    prop: "hoa_dang",
    beard: "goatee",
    chu_thich:
      "người nghe đàn hồ 36x42: tóc bạc buộc nửa đầu buông một bên vai, râu dê, áo lam nước; tay trái cầm chuỗi hạt, hoa đăng sen sáng dưới chân, vòng nước lan; cùng phong cách NPC-01",
    ve: {
      sau(s, K, P) {
        const { vong = [0.5], sang = 1 } = P.rieng ?? {};
        // vòng nước quanh hoa đăng: nét mờ, dẹt theo mặt đất
        for (const v of vong) {
          const r = 3 + 11 * v;
          // mỗi điểm chỉ tô MỘT lần: tô chồng thì cộng độ đục thành 255 và bị viền mực
          const da = new Set();
          for (let g = 0; g < 360; g += 6) {
            const goc = (g * Math.PI) / 180;
            const [x, y] = [28 + r * Math.cos(goc), 37.4 + r * 0.24 * Math.sin(goc)].map(
              Math.round,
            );
            if (x < 2 || x > 34 || y > 40 || da.has(y * 36 + x)) continue;
            da.add(y * 36 + x);
            s.set(x, y, 0xc8f4ff, 200 * (1 - v) + 30);
          }
        }
        s.ellipse(29, 32, 5.4 * sang, 5.6 * sang, 0x8fe8ff, 60);
      },
      than(s, K, P) {
        // khăn vai lam sẫm vắt chéo
        K.quad(s, 11, 19, 25, 19, 25, 22, 12, 23, 0x3c5a70);
        s.line(11, 19.4, 25, 19.4, 0x7ea4b8, 1);
        const t = theo(s, P, "tayT");
        // chuỗi hạt rủ từ tay trái
        const dua = P.rieng?.hat ?? 0;
        t.line(9.4, 31, 6 + dua, 35, 0x6a3f20, 1);
        t.line(10.6, 31, 11 + dua, 35, 0x6a3f20, 1);
        for (const [x, y] of [
          [7, 32],
          [5, 33],
          [11, 31],
          [11, 33],
          [8, 35],
        ])
          t.rect(x + (y > 32 ? dua : 0), y, 2, 2, 0xd88a3c);
        t.rect(8 + dua, 35, 1, 1, 0xffd08a);
        // hoa đăng: cánh sen hồng ôm ngọn sáng
        s.tri(25, 33, 29, 37.6, 28, 37.6, 0xe88aa8);
        s.tri(33, 33, 30, 37.6, 29, 37.6, 0xb85a80);
        s.tri(27, 31.4, 26.6, 37, 30, 37, 0xf4b4c8);
        s.tri(32, 31.4, 29, 37, 31.8, 37, 0xd87898);
        s.tri(29.4, 30, 27.8, 37, 31, 37, 0xffe6ee);
        s.rect(29, 32, 1, 3, 0xfff6c0);
        s.rect(26, 37, 7, 1, 0x4f8a5a);
        // giọt đàn: chấm sáng bay từ mặt nước lên tai
        for (const [x, y] of P.rieng?.not ?? []) {
          s.circle(x, y, 2.4, 0x8fe8ff, 130);
          s.rect(x, y - 1, 1, 3, 0xf4feff, 250);
          s.rect(x - 1, y, 3, 1, 0xf4feff, 250);
        }
        if (P.rieng?.tay) return;
        tayPhai(theo(s, P, "tayP"), K, 26.4, 29);
      },
      dau(s) {
        // nửa trên buộc bằng dải lam, nửa dưới buông trước vai trái
        s.ellipse(18, 7.8, 6.8, 3.8, 0xe8e4da);
        s.erase(14, 0, 9, 3);
        s.circle(18.4, 4.6, 2.2, 0xe8e4da);
        s.rect(16, 6, 5, 1, 0x3f78a0);
        s.tri(20, 6, 26, 8, 24, 10, 0x3f78a0);
        s.rect(10, 9, 3, 9, 0xe8e4da);
        s.tri(9, 17, 13, 17, 10.4, 27, 0xe8e4da);
        s.line(11, 11, 10.6, 24, 0xb4b0a8, 0.8);
        s.rect(24, 10, 1, 6, 0xb4b0a8);
      },
      cuoi(s, K, P) {
        const { tay, khuyu } = P.rieng ?? {};
        if (!tay) return;
        // tay phải khum sau tai
        canhTay(s, K, [25.4, 21.8], khuyu, tay, { toi: true });
        s.line(tay[0], tay[1], tay[0] + 0.6, tay[1] - 2.6, K.SKIN, 1.6);
      },
    },
  },
  // Sương Canh: giữ đài canh trên gò băng, chân sưng tím quấn vải, tay đặt lên đao; sào lửa hiệu
  an_gia_suong_canh: {
    ma: "NPC-31",
    ten: "Sương Canh — Lão canh biên",
    robe: 0x7a8a9a,
    trim: 0xc9d4de,
    hair: 0xe8e4da,
    prop: "lua_hieu",
    giauTay: true,
    beard: "short",
    chu_thich:
      "lão canh biên 36x42: mũ da viền lông trùm kín, râu bạc ngắn, chân sưng quấn vải; tay trái đặt lên chuôi đao, tay phải giữ sào lửa hiệu có giỏ sắt; cùng phong cách NPC-01",
    ve: {
      sau(s, K, P) {
        const { cao = 0, lua = 1 } = P.rieng ?? {};
        s.ellipse(30, 8 + cao, 5, 6.4 * lua, 0xff9a3a, 64);
      },
      than(s, K, P) {
        // áo choàng lông: cổ lông trắng xù, vạt lam sẫm hai bên
        K.quad(s, 9, 20, 14, 20, 12, 34, 7, 34, 0x4c5c70);
        K.quad(s, 22, 20, 27, 20, 29, 34, 24, 34, 0x3a4858);
        for (const [x, y, r] of [
          [10, 20, 2.4],
          [13.4, 21, 2.4],
          [18, 21.6, 2.4],
          [22.6, 21, 2.4],
          [26, 20, 2.4],
        ])
          s.circle(x, y, r, 0xdfe6ea);
        for (const [x, y] of [
          [10, 22],
          [14, 23],
          [19, 24],
          [23, 23],
          [27, 21],
        ])
          s.rect(x, y, 2, 1, 0xa4b0ba);
        // chân phải sưng quấn vải: bọng to, dải vải so le
        s.ellipse(21, 35.6, 3.2, 2.6, 0xd8ccb4);
        s.line(18.6, 35, 23, 34, 0x9a7a94, 0.8);
        s.line(18.6, 37, 23.4, 36, 0x9a7a94, 0.8);
        // đao đeo hông trái, tay đặt lên chuôi
        s.line(11, 28.4, 4, 36, 0x3a2c28, 3);
        s.line(10.4, 28, 3.6, 35.4, 0x7a5c48, 0.8);
        s.line(4.8, 35, 3.6, 36.4, VANG, 2);
        s.line(10, 26.4, 13, 29.4, VANG, 1.4);
        s.line(12, 27.6, 15, 24.6, 0x6a2c28, 2);
        const t = theo(s, P, "tayT");
        t.ellipse(10.8, 26, 2.4, 1.6, K.trim);
        t.circle(13.4, 26, 1.8, K.SKIN);
        t.set(14, 27, K.SKIN_D);
        // sào lửa hiệu: giỏ sắt đựng than, lửa bốc theo nhịp
        const { cao = 0, lua = 1, lay = 0, tia = [] } = P.rieng ?? {};
        const g = lech(s, 0, cao);
        g.line(30, 14, 30, 36.6 - cao, GO, 2);
        g.rect(29, 14, 1, 22 - cao, GO_S);
        const ngon = (x, y) => [x + lay, 11 - (11 - y) * lua];
        g.tri(26.4, 11, 31, 11, ...ngon(27.6, 4.4), 0xe8542a);
        g.tri(29, 11, 33.6, 11, ...ngon(32, 5.4), 0xe8542a);
        g.tri(27, 11, 33, 11, ...ngon(30, 2.4), 0xff8a2a);
        g.tri(28.4, 11, 31.8, 11, ...ngon(30, 5.4), 0xffe08a);
        g.rect(27, 10, 7, 1, 0x7c8894);
        g.rect(27, 11, 7, 2, 0x3a3f48);
        for (const x of [28, 30, 32]) g.set(x, 11, 0xffb04a);
        g.rect(28, 13, 5, 1, 0x5a626c);
        tayPhai(lech(s, 0, Math.round(cao / 2)), K, 29.6, 26.4);
        cham(s, tia);
      },
      dau(s, K) {
        // mũ da trùm kín: vành lông trắng bao quanh mặt, sương đọng ở chóp
        s.erase(13, 0, 11, 5);
        s.ellipse(18, 10.4, 9, 7.6, 0x5a6c80);
        s.ellipse(15.4, 5.6, 4.2, 1.8, 0x8a9cb0);
        s.ellipse(18, 12.4, 7.6, 6.8, 0xeef2f4);
        s.rect(23, 9, 2, 8, 0xc0ccd4);
        s.circle(18, 13.4, 5.4, K.SKIN);
        s.rect(16, 3, 4, 1, 0xf4fafe);
        cham(s, [
          [12, 6, 0xf4fafe],
          [23, 5, 0xf4fafe],
        ]);
      },
    },
  },
  // Tro Viễn: ôm bình sứ bịt sáp đỏ đựng tro của vợ ra bến nước; khăn tang trắng, tay nải sau lưng
  an_gia_binh_tro: {
    ma: "NPC-32",
    ten: "Tro Viễn — Người mang tro",
    robe: 0x9a8a7a,
    trim: 0xe0d6c4,
    hair: 0xc4c0b8,
    prop: "binh_tro",
    giauTay: true,
    beard: "short",
    chu_thich:
      "người mang tro 36x42: khăn tang trắng buông hai dải, râu xám ngắn, tay nải sau lưng; hai tay ôm bình sứ trắng vẽ sóng lam, nắp bịt sáp đỏ; cùng phong cách NPC-01",
    ve: {
      sau(s) {
        // tay nải vải nâu đeo lưng, nút thắt nhô bên trái
        s.ellipse(8.4, 21, 5.4, 5, 0x7a5a48);
        s.ellipse(7, 19, 3, 2, 0xa07c62);
        s.line(4, 23, 9, 25, 0x5a4032, 1);
      },
      than(s, K, P) {
        s.line(12, 20, 23, 25, 0x7a5a48, 1.8);
        const { tay, khuyu, tro = [] } = P.rieng ?? {};
        const b = theo(s, P, "tayT");
        // bình sứ: bụng tròn, cổ thắt, nắp vải bịt sáp đỏ
        b.ellipse(18, 31, 6, 4.9, 0xf4f4ee);
        b.ellipse(21.6, 31.4, 2.4, 3.8, 0xc4ccd0);
        for (let x = 13; x <= 22; x++) b.rect(x, 31 + (x % 4 < 2 ? 0 : 1), 1, 1, 0x4a7ab0);
        b.set(14, 29, 0xffffff);
        b.rect(14, 24, 8, 3, 0xc8322c);
        b.rect(14, 24, 6, 1, 0xf07a64);
        b.rect(20, 25, 2, 2, 0x8c1c20);
        b.set(15, 27, 0xc8322c);
        b.set(18, 27, 0xc8322c);
        b.set(20, 27, 0x8c1c20);
        // tay trái đỡ đáy bình
        b.ellipse(10.8, 31.4, 2.4, 2, K.trim);
        b.circle(13, 33.4, 1.8, K.SKIN);
        if (tay) {
          canhTay(s, K, [25.4, 21.8], khuyu, tay, { toi: true });
        } else {
          b.ellipse(25.8, 31.2, 2.4, 2, K.trimD);
          b.circle(23.6, 33.4, 1.8, K.SKIN);
        }
        // tro bay theo gió: bụi xám mờ, vài hạt sáng
        for (const [x, y, r] of tro) {
          s.circle(x, y, r, 0xd8d4cc, 110);
          s.set(Math.round(x), Math.round(y), 0xf4f0e6, 240);
        }
      },
      dau(s) {
        // khăn tang: dải trắng ngang trán, nút sau tai, hai dải dài bên phải
        s.rect(12, 8, 12, 3, 0xf6f4ec);
        s.rect(19, 10, 5, 1, 0xc8c6bc);
        s.tri(24, 8.6, 29, 10, 26, 20, 0xf6f4ec);
        s.tri(24, 9.6, 26.6, 12, 24.6, 22, 0xc8c6bc);
      },
    },
  },
  // Úy Trì Hàn: trưởng lão tuần biên Huyền Vũ Môn; mai rùa sau lưng, rắn quấn vai (rùa và rắn là Huyền Vũ), lệnh bài lục giác
  uy_tri_han: {
    ma: "NPC-33",
    ten: "Úy Trì Hàn — Sứ giả Huyền Vũ",
    muon: "quan_uy_vong_quan",
    robe: 0x3a6a7a,
    trim: 0xbfd8d4,
    hair: 0x8c969a,
    skin: 0xe2c09a,
    prop: "huyen_vu",
    beard: "fork",
    chu_thich:
      "sứ giả Huyền Vũ 36x42: khiên mai rùa to sau lưng có ô lục giác, rắn lục ngóc đầu trên vai, kim quan đen, râu chẻ đôi; tay phải cầm lệnh bài lục giác; cùng phong cách NPC-01",
    ve: {
      sau(s, K, P) {
        // mai rùa: vành sáng, lòng sẫm, ô lục giác
        s.ellipse(18, 24, 15.4, 11.4, 0xb09a5c);
        s.ellipse(18, 24, 13.4, 9.8, 0x2f5040);
        for (let g = 0; g < 360; g += 24) {
          const [c, n] = [Math.cos((g * Math.PI) / 180), Math.sin((g * Math.PI) / 180)];
          s.line(18 + 13.6 * c, 24 + 10 * n, 18 + 15.2 * c, 24 + 11.2 * n, 0x6a5a34, 0.9);
        }
        for (const [x, y] of [
          [6.4, 24],
          [29.6, 24],
        ]) {
          s.ellipse(x, y, 2.6, 5, 0x5c9068);
          s.ellipse(x - 0.6, y - 1.4, 1.2, 2.4, 0x94c890);
        }
        s.line(8, 31, 11, 34, 0x5c9068, 1.6);
        s.line(28, 31, 25, 34, 0x5c9068, 1.6);
        // rắn: thân vòng qua vai trái, cổ ngóc, đầu quay ra ngoài
        const { ran = [0, 0] } = P.rieng ?? {};
        const [dx, dy] = ran;
        s.line(12, 21, 6, 19, 0x2f8a5a, 3);
        s.line(6, 19, 7.4 + dx / 2, 13 + dy / 2, 0x2f8a5a, 3);
        s.line(7.4 + dx / 2, 13 + dy / 2, 6 + dx, 9 + dy, 0x2f8a5a, 2.8);
        s.line(6, 18, 6.6 + dx / 2, 13 + dy / 2, 0x8fe0a0, 0.8);
        s.ellipse(5.4 + dx, 8 + dy, 2.8, 1.8, 0x3aa66c);
        s.rect(Math.round(4 + dx), 7 + dy, 2, 1, 0xa8f0b8);
        s.set(5 + dx, 8 + dy, 0xffe04a);
        if (P.rieng?.luoi) s.rect(2, 9 + dy, 1, 1, 0xe04a4a);
      },
      than(s, K, P) {
        // giáp vai đen viền đồng, nẹp giáp ngực
        for (const [x, c, d] of [
          [10, 0x2c3a44, 0x6a8290],
          [26, 0x202a32, 0x4a5e6a],
        ]) {
          s.ellipse(x, 20.4, 3.6, 2.6, c);
          s.rect(x - 2, 18, 4, 1, d);
          s.rect(x - 3, 22, 6, 1, 0xb08a4a);
        }
        vienLuc(s, 18, 23.6, 2.6, 0xb08a4a, 0.8);
        const p = theo(s, P, "tayP");
        // lệnh bài lục giác treo dây
        p.line(28.6, 28, 28.6, 31, 0xc8323a, 0.8);
        K.quad(p, 26, 31, 31, 31, 32, 33, 25, 33, 0x26323a);
        K.quad(p, 25, 33, 32, 33, 31, 36, 26, 36, 0x26323a);
        p.rect(26, 31, 5, 1, 0xd8b45a);
        p.rect(28, 33, 1, 2, 0x7fe0d0);
        tayPhai(p, K, 28.4, 27.4);
      },
      dau(s) {
        // kim quan đen: thân bậc, viền đồng, ngọc lục
        s.erase(13, 0, 11, 5);
        s.rect(13, 5, 10, 4, 0x222c34);
        s.rect(15, 2, 6, 3, 0x222c34);
        s.rect(15, 2, 6, 1, 0xd8b45a);
        s.rect(13, 5, 10, 1, 0x5a707c);
        s.rect(12, 9, 12, 1, 0xd8b45a);
        s.rect(20, 9, 4, 1, 0x8a6a24);
        s.rect(17, 6, 2, 2, 0x7fe0d0);
        s.set(17, 6, 0xeafffa);
      },
      cuoi(s, K, P) {
        const { tay, khuyu, khien = 0, mo = 1 } = P.rieng ?? {};
        if (!tay) return;
        canhTay(s, K, [11, 21.8], khuyu, tay);
        if (!khien) return;
        // thuẫn ánh sáng: ô lục giác lớn, sáu ô con; bán trong để vẫn thấy người
        const [x, y, r] = [12.6, 26, 9.6 * khien];
        const d = lucGiac(x, y, r);
        d.forEach((p, i) => s.tri(x, y, ...p, ...d[(i + 1) % 6], 0x5ad8d8, 70 * mo));
        vienLuc(s, x, y, r, 0xc8fff4, 1.2, 235 * mo);
        vienLuc(s, x, y, r * 0.5, 0x9cf4ec, 0.8, 200 * mo);
        d.forEach((p, i) => s.line(...diem(x, y, i * 60, r * 0.5), ...p, 0x9cf4ec, 0.8, 170 * mo));
      },
    },
  },
  // Thành Xa: ngắm thành ảo dựng lên giữa trưa sa mạc; khăn quấn đầu, da sạm, gậy đầu cong, bầu da nước
  an_gia_thanh_xa: {
    ma: "NPC-34",
    ten: "Thành Xa — Lão ngắm thành",
    robe: 0x9a7a9a,
    trim: 0xf0dcb0,
    hair: 0xa8a09a,
    skin: 0xc8966c,
    prop: "thanh_ao",
    beard: "short",
    chu_thich:
      "lão ngắm thành 36x42: khăn quấn đầu màu cát buông đuôi trước vai, da sạm nắng, râu xám ngắn, áo tím nhạt; gậy ngắn đầu cong bên phải, bầu da nước đeo hông; cùng phong cách NPC-01",
    ve: {
      than(s, K, P) {
        // khăn choàng sọc cát phủ vai trái xuống chéo
        K.quad(s, 11, 19, 25, 19, 19, 25, 11, 23, 0xe0c48c);
        s.line(12, 21.4, 21, 21.4, 0xa8583c, 0.9);
        s.line(12, 23, 19, 23.4, 0xa8583c, 0.9);
        // bầu da nước
        s.line(13, 27, 12.4, 30, GO, 0.9);
        s.ellipse(13, 32, 2.6, 2.8, 0x8a5a34);
        s.ellipse(12.2, 31, 1.1, 1.3, 0xc08a54);
        s.rect(12, 28, 2, 1, 0x3a2820);
        const p = theo(s, P, "tayP");
        // gậy ngắn đầu cong
        s.line(30, 22, 30, 37, GO, 2);
        s.rect(29, 23, 1, 14, GO_S);
        s.line(30, 22, 28, 19.6, GO, 2);
        s.line(28, 19.6, 25.6, 20.4, GO_S, 1.6);
        tayPhai(p, K, 29.6, 26.4);
      },
      dau(s) {
        // khăn quấn: ba vòng chéo sáng tối, đuôi khăn buông trước vai trái
        s.erase(13, 0, 11, 5);
        s.ellipse(18, 7, 8, 4.6, 0xe8d09a);
        s.ellipse(21, 7.6, 5, 3.6, 0xc4a468);
        s.line(11, 9.4, 21, 3.4, 0xfff0c8, 1);
        s.line(13, 10, 25, 5, 0xa8884c, 0.9);
        s.line(17, 10.4, 25.6, 8, 0xa8884c, 0.9);
        s.circle(18, 5.6, 1.4, 0xa8583c);
        s.set(18, 5, 0xffb48a);
        s.tri(12, 9, 8, 12, 11, 25, 0xe8d09a);
        s.tri(12, 9, 13, 14, 11, 25, 0xc4a468);
      },
      cuoi(s, K, P) {
        const { tay, khuyu, thanh = 0, lay = 0 } = P.rieng ?? {};
        if (thanh) {
          // thành ảo: ba lầu trên tường thành, màu nắng, chân tan vào hơi nóng, chập chờn theo hàng (nằm ở phần ô nới thêm bên phải)
          // m = mái, t = tường, o = cổng, . = trống
          const L = [
            "......m......",
            "....mmmmm....",
            ".....ttt.....",
            "...mmmmmmm...",
            ".m...ttt...m.",
            "mmm..tot..mmm",
            ".t...ttt...t.",
            "ttttttttttttt",
            "tttttooottttt",
            "tttttooottttt",
            "tttttooottttt",
            ".ttt.ttt.ttt.",
            "..t...t...t..",
          ];
          L.forEach((h, y) => {
            const dx = y % 4 === lay ? 1 : 0;
            [...h].forEach((c, x) => {
              if (c === ".") return;
              const mau = { m: 0xc0607a, t: 0xffe0a8, o: 0x7a4468 }[c];
              s.set(34 + x + dx, 5 + y, mau, thanh * (y > 10 ? 120 : 245));
            });
          });
        }
        if (!tay) return;
        // tay trái che nắng ngang mày
        canhTay(s, K, [11, 21.6], khuyu, tay);
        s.line(tay[0], tay[1], tay[0] + 4.6, tay[1] - 0.8, K.SKIN, 1.8);
        s.rect(Math.round(tay[0]) + 1, Math.round(tay[1]) + 1, 4, 1, K.SKIN_D);
      },
    },
  },
  // Tầm Thủy: đuổi theo ốc đảo biết đi bốn trăm đêm; lá sen đội đầu, que dò nước chữ Y, bầu da
  an_gia_tam_thuy: {
    ma: "NPC-35",
    ten: "Tầm Thủy — Người tìm nước",
    robe: 0x5a8a8a,
    trim: 0xe8dcae,
    hair: 0x4a3a30,
    skin: 0xd4a478,
    prop: "do_nuoc",
    beard: "mustache",
    chu_thich:
      "người tìm nước 36x42: lá sen to đội đầu che nắng, ria mép, áo lam ngọc bạc màu; tay phải cầm que dò nước chạc đôi, bầu nước da và cuộn dây đeo hông; cùng phong cách NPC-01",
    ve: {
      sau(s, K, P) {
        const { nuoc = 0 } = P.rieng ?? {};
        if (nuoc) s.ellipse(30, 38, 3 + 2 * Math.min(1, nuoc), 1.6, 0x4ab8e0, 210);
      },
      than(s, K, P) {
        // khăn cổ màu cát, cuộn dây thừng
        s.ellipse(18, 20.6, 6.4, 2.4, 0xd8b478);
        s.line(13, 21.6, 23, 21.6, 0x9a7a48, 0.8);
        for (const r of [3.4, 1.9]) {
          s.ellipse(13, 31, r, r, r > 2 ? 0xc4a064 : 0x5a8a8a);
        }
        s.line(10.4, 29.4, 15, 33, 0x8a6a3a, 0.8);
        // que dò: chạc đôi mở lên, thân chỉ xuống đất
        const { run = 0, ha = 0, nuoc = 0, sen = 0 } = P.rieng ?? {};
        const mui = [30 + run, 34 + ha];
        const q = theo(s, P, "tayP");
        q.line(26.6, 17.6, 30, 24.6, 0xc08a54, 1.6);
        q.line(33, 17.6, 30, 24.6, 0x8a5f38, 1.6);
        s.line(30, 24.6, ...mui, 0xc08a54, 1.8);
        s.circle(...mui, 1.1, 0xf0d8a0);
        tayPhai(q, K, 29.6, 27.4);
        if (nuoc > 1) {
          // mạch nước phụt lên quanh đầu que
          const h = nuoc * 3;
          for (const x of [28, 33]) {
            s.line(30.4, 35.8, x, 35.8 - h, 0x5ac8f0, 1.2);
            s.set(x, Math.round(36 - h), 0xe8fcff);
          }
        }
        if (sen) {
          // búp sen nhú ở vệt nước
          s.line(25.6, 36, 25.6, 36 - sen, 0x3f8a4a, 1);
          s.ellipse(25.6, 35.6 - sen, 1.5, 1.9, 0xf08ab0);
          s.set(25, Math.round(35 - sen), 0xffd4e2);
        }
      },
      dau(s, K, P) {
        // lá sen úp: mép lượn, gân toả, cuống cong
        const d = P.rieng?.la ?? 0;
        s.erase(12, 0, 13, 6);
        s.ellipse(18, 7.6, 11.6, 3.8, 0x5aa052);
        s.ellipse(15.6, 6, 7.4, 2.4, 0x7cc468);
        s.ellipse(23, 8.6, 6, 2.4, 0x3f7a40);
        for (const [x, y] of [
          [7, 9],
          [12, 11],
          [18, 11],
          [24, 11],
          [29, 8],
        ])
          s.line(18, 5.4, x, y, 0x2f6a3a, 0.8);
        s.tri(7, 8, 11, 10, 7.6, 12.4 + d, 0x5aa052);
        s.tri(25, 10, 29.4, 8, 28.4, 12.6 - d, 0x3f7a40);
        s.line(18, 5.4, 19.6, 2.6, 0x7cc468, 1.4);
        s.set(12, 6, 0xd4f4c0);
        s.set(14, 5, 0xd4f4c0);
      },
    },
  },
  // Diêu Không: giữ tháp bốn mươi tầng dưới vực; tóc xoã đen, vành sắt trên trán, trượng chìa khoá, tháp con nổi trên tay
  vo_nhai: {
    ma: "NPC-36",
    ten: "Diêu Không — Thủ Môn Vô Nhai",
    muon: "thu_mon",
    robe: 0x4a6a5c,
    trim: 0xa8d8c0,
    hair: 0x26302e,
    skin: 0xdcdccc,
    prop: "chia_khoa",
    giauTay: true,
    beard: "clean",
    chu_thich:
      "thủ môn Vô Nhai 36x42: mặt xanh xao, tóc đen xoã, vành sắt nạm ngọc trên trán, xích quấn ngực; tay phải chống chìa khoá sắt cao bằng người, tháp con nổi trên tay trái; cùng phong cách NPC-01",
    ve: {
      sau(s, K, P) {
        const { noi = 0, den = 0 } = P.rieng ?? {};
        s.ellipse(6.6, 22 + noi, 4.6, 8, 0x7af0c0, 34 + den * 12);
      },
      than(s, K, P) {
        // xích sắt chéo ngực
        for (let i = 0; i <= 6; i++) {
          s.set(13 + Math.round(i * 1.6), 20 + i, i % 2 ? 0xc4ced8 : 0x6a7480);
          s.set(23 - Math.round(i * 1.6), 20 + i, i % 2 ? 0xa4aeb8 : 0x505a64);
        }
        // chìa khoá sắt: vòng rỗng trên đỉnh, thân dài, răng khoá gần đất
        const c = lech(s, 0, P.rieng?.chia ?? 0);
        c.ring(29.6, 6.4, 3.4, 1.8, 0x9aa8b0);
        c.rect(28, 3, 2, 1, 0xe0ecf0);
        c.rect(29, 10, 2, 27, 0x7c8a92);
        c.rect(29, 10, 1, 27, 0xc0ccd2);
        c.rect(28, 10, 4, 1, 0xc9a24a);
        c.rect(31, 31, 3, 2, 0x7c8a92);
        c.rect(31, 35, 3, 1, 0x7c8a92);
        c.rect(31, 31, 3, 1, 0xc0ccd2);
        tayPhai(c, K, 29.6, 26.4);
        // tay trái ngửa, tháp con nổi trên lòng bàn tay
        const t = theo(s, P, "tayT");
        t.ellipse(9.4, 29.4, 2.4, 1.6, K.trim);
        t.line(9.4, 31.4, 5, 31.6, K.SKIN, 2);
        const { noi = 0, den = 0, hon = [] } = P.rieng ?? {};
        const h = lech(s, 0, noi);
        for (const [i, [w, y]] of [
          [7, 26],
          [6, 22],
          [5, 18],
          [4, 14],
        ].entries()) {
          const x = Math.round(6.6 - w / 2);
          h.rect(x, y + 1, w - 1, 3, 0x5a6e68);
          h.rect(x, y + 1, 1, 3, 0x8ea69c);
          h.rect(x - (i < 3 ? 1 : 0), y, w + (i < 3 ? 1 : 0), 1, 0x2c5a4a);
          h.set(x - (i < 3 ? 1 : 0), y, 0x6ac0a0);
          h.rect(6, y + 2, 1, 1, den > i ? 0xfff2a0 : 0x24302c);
        }
        h.rect(6, 12, 1, 2, 0xc9a24a);
        // hồn hoả lượn quanh tháp
        for (const [x, y] of hon) {
          s.circle(x, y, 1.8, 0x7af0c0, 120);
          s.set(Math.round(x), Math.round(y), 0xeafff4, 250);
        }
      },
      dau(s) {
        // tóc đen xoã thẳng quá vai, rẽ ngôi giữa; vành sắt nạm ngọc lục
        s.erase(14, 0, 9, 4);
        s.ellipse(18, 7.8, 7.4, 4.4, 0x26302e);
        s.rect(10, 8, 3, 15, 0x26302e);
        s.rect(23, 8, 3, 15, 0x1a2220);
        s.rect(11, 9, 1, 13, 0x4a5e58);
        s.tri(10, 23, 13, 23, 11, 26, 0x26302e);
        s.tri(23, 23, 26, 23, 25, 26, 0x1a2220);
        s.line(14, 5.6, 17, 4.4, 0x5c726a, 1);
        s.rect(12, 9, 12, 1, 0xb4c0c4);
        s.rect(20, 9, 4, 1, 0x7c888c);
        s.rect(17, 8, 2, 3, 0x4ae0a0);
        s.set(17, 8, 0xe0fff0);
      },
    },
  },
  // NPC-37..46: `ben-do.mjs`
  ...NPC_BEN_DO,
  ...NPC_KIEM_TRACH,
  ...NPC_YEU_TOC,
  ...NPC_SU_GIA,
};
