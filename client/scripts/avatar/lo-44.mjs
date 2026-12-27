// Lô ngoại hình bốn mươi bốn (QUYET_DINH_M3 mục 100.4 + 102.4, #2830): kiểu tóc 193-196, mặt 191-194, phụ kiện 175-178, ngoại hình vũ khí 180-183. CHỜ DUYỆT, CHƯA vào gói game.
// Cùng dạng bảng và bút vẽ với `lo-43.mjs`; món nào người dùng tick thì mới nối vào gói.
import { benBay, canhDau, moRaNgoai } from "./ben-mon.mjs";
import { RAMP } from "./layers.mjs";
import { dong } from "./lo-13.mjs";
import { kieu } from "./lo-14.mjs";
import { conBenChan, KIN, MAU_PK, phu } from "./lo-31.mjs";

const { LIP, MAIN, SUB, WHITE, GRIP, GOLD, STEEL } = RAMP;

const GA_TRONG = [
  "......l.l.l......",
  ".....lllllll.....",
  "......lllll......",
  ".....wwwwwww.....",
  "....wwwwwwwww....",
  "...wwkwwwwwkww...",
  "...wwkwgggwkww...",
  "...wwwgggggwww...",
  "...wwwwGGGwwww...",
  "...wwwllwllwww...",
  "..wwwwllwllwwww..",
  "..sssssssssssSS..",
  "..hhhhhhhhhhhhh..",
];
// nhìn sau lưng: mào chạy xuống gáy, lông trắng điểm màu dây
const GA_TRONG_SAU = [
  "......l.l.l......",
  ".....lllllll.....",
  "......lllll......",
  ".....wwwlwww.....",
  "....wwwwlwwww....",
  "...wwwwwwwwwww...",
  "...wwswwswwsww...",
  "...wwwwwwwwwww...",
  "...wswwswwswww...",
  "...wwwwwwwwwww...",
  "..wwwswwswwswww..",
  "..sssssssssssSS..",
  "..hhhhhhhhhhhhh..",
];
const HA_MA = [
  "...ss.......SS...",
  "...sssssssssSS...",
  "....ssssssssS....",
  "...sskkssskksS...",
  "...sskkssskksS...",
  "...SSSSSSSSSSS...",
  "..sssssssssssSS..",
  ".ssssssssssssSSS.",
  ".ssskkssssskksSS.",
  ".ssssssssssssSSS.",
  ".sskkkkkkkkkkkSS.",
  "..sswwkkkkkwwSS..",
  "..hhhhhhhhhhhhh..",
];
// nhìn sau lưng: hai nếp gáy
const HA_MA_SAU = [
  "...ss.......SS...",
  "...sssssssssSS...",
  "....ssssssssS....",
  "...ssssssssssS...",
  "...ssssssssssS...",
  "..sssssssssssSS..",
  "..ssSSSSSSSSSSS..",
  ".ssssssssssssSSS.",
  ".ssssssssssssSSS.",
  ".sssSSSSSSSSSSSS.",
  ".ssssssssssssSSS.",
  "..sssssssssssSS..",
  "..hhhhhhhhhhhhh..",
];
const HOM_THU = [
  "....sssssssss....",
  "...sssssssssSS...",
  "..sssssssssssSS..",
  "..sskkkkkkkkkSS..",
  "..sswwwwwwwwwSS..",
  "..sswwwwlwwwwSS..",
  "..sswwwwwwwwwSS..",
  "..sssssssssssSS..",
  "..ssgggggggggSS..",
  "..ssgkkgkkgkkSS..",
  "..ssgggggggggSS..",
  "..sssssssssssSS..",
  "..hhhhhhhhhhhhh..",
];
// nhìn sau lưng: cửa hòm có ổ khoá vàng
const HOM_THU_SAU = [
  "....sssssssss....",
  "...sssssssssSS...",
  "..sssssssssssSS..",
  "..sSSSSSSSSSSSS..",
  "..sSssssssssSSS..",
  "..sSssssssssSSS..",
  "..sSssssggssSSS..",
  "..sSssssgkssSSS..",
  "..sSssssssssSSS..",
  "..sSssssssssSSS..",
  "..sSSSSSSSSSSSS..",
  "..sssssssssssSS..",
  "..hhhhhhhhhhhhh..",
];
const HOP_SUA = [
  ".....wwwwwww.....",
  ".....sssssss.....",
  "....swwwwwwwS....",
  "...swwwwwwwwwS...",
  "..sssssssssssSS..",
  "..wwwwwwwwwwwww..",
  "..wwwkwwwwwkwww..",
  "..wwlwwkkkwwlww..",
  "..wwwwwwwwwwwww..",
  "..swwwswwwswwws..",
  "..sssssssssssSS..",
  "..sssssssssssSS..",
  "..hhhhhhhhhhhhh..",
];
// nhìn sau lưng: giọt sữa màu dây
const HOP_SUA_SAU = [
  ".....wwwwwww.....",
  ".....sssssss.....",
  "....swwwwwwwS....",
  "...swwwwwwwwwS...",
  "..sssssssssssSS..",
  "..wwwwwwswwwwww..",
  "..wwwwwssswwwww..",
  "..wwwwwssswwwww..",
  "..wwwwwwwwwwwww..",
  "..swwwswwwswwws..",
  "..sssssssssssSS..",
  "..sssssssssssSS..",
  "..hhhhhhhhhhhhh..",
];
export const TOC_LO_44 = {
  // đầu gà trống trắng nhìn thẳng: mào và yếm đỏ, mỏ vàng, khoang cổ màu dây
  193: { ten: "hùng kê kế", lien_khoi: true, bop_xa: 0.86, cho: "nam", dai: 1.6, rong: 1.0, mai: "vuot", mai_ben: 1.0, ...kieu(GA_TRONG, -0.72, GA_TRONG_SAU) }, // prettier-ignore
  // đầu hà mã màu dây: tai nhỏ, mõm bè hai lỗ mũi, miệng sẫm hai răng trắng
  194: { ten: "hà mã kế", lien_khoi: true, bop_xa: 0.86, cho: "nu", dai: 2.2, rong: 1.0, mai: "lech", mai_ben: 1.4, ...kieu(HA_MA, -0.72, HA_MA_SAU) }, // prettier-ignore
  // hòm thư màu dây: khe sẫm nhả phong thư trắng dấu sáp đỏ, bảng vàng
  195: { ten: "thư hàm kế", lien_khoi: true, bop_xa: 0.86, cho: "nam", dai: 1.7, rong: 1.0, mai: "lech", mai_ben: 1.0, ...kieu(HOM_THU, -0.72, HOM_THU_SAU) }, // prettier-ignore
  // bình sữa sứ trắng gờ màu dây, mặt cười má đỏ, sóng sữa ở đáy
  196: { ten: "nhũ bình kế", lien_khoi: true, bop_xa: 0.86, cho: "nu", dai: 2.4, rong: 1.0, mai: "thua", mai_ben: 1.5, ...kieu(HOP_SUA, -0.72, HOP_SUA_SAU) }, // prettier-ignore
};
export const MA_TOC_LO_44 = Object.keys(TOC_LO_44).map(Number);

const giua = (c) => Math.min(...c.giua) + (c.ngang ? 0 : 0.5);
/** Khuôn mặt 191-194: cùng trường với `MAT_LO_3`. */
export const MAT_LO_44 = {
  191: {
    ten: "đô vật diện",
    ...KIN,
    // mặt nạ đô vật: nền đỏ, viền trắng quanh mắt và miệng, dải vàng dọc trán
    them(c) {
      const a = giua(c);
      phu(c, -4, c.my + 4, (x, v) => {
        const i = Math.abs(x - a);
        const mat = v > -2 && v < c.day + 2 && i > 1 && i < 5;
        const mieng = v >= c.my - 1 && v <= c.my + 1 && i < 3;
        const [r, m] =
          i < 1 && v < c.my - 1
            ? [GOLD, 0]
            : mieng
              ? v === c.my && i < 2
                ? [GRIP, 3]
                : [WHITE, 0]
              : mat
                ? [WHITE, 0]
                : [LIP, i > 3 ? 2 : 1];
        c.cham(x, v, r, m);
      });
    },
  },
  192: {
    ten: "phương cách diện",
    ...KIN,
    // mặt nạ khăn ca rô: ô đỏ đậm chỗ hai sọc cắt nhau, hồng nhạt chỗ một sọc, trắng chỗ không sọc
    them(c) {
      const a = giua(c);
      phu(c, -4, c.my + 4, (x, v) => {
        const [d, n] = [
          Math.floor((Math.abs(x - a) + 0.5) / 2) % 2 === 0,
          Math.floor((v + 40) / 2) % 2 === 0,
        ];
        c.cham(x, v, d || n ? LIP : WHITE, d && n ? 2 : 0);
      });
    },
  },
  193: {
    ten: "thuỷ thủ diện",
    ...KIN,
    // mặt nạ sọc ngang thuỷ thủ: hai hàng trắng một hàng thép, mỏ neo nhỏ vàng giữa trán
    them(c) {
      const a = giua(c);
      phu(c, -4, c.my + 4, (x, v) => {
        const i = Math.abs(x - a);
        const neo = (v > -5 && v < -1 && i < 1) || (v === -2 && i < 3);
        c.cham(
          x,
          v,
          neo ? GOLD : (v + 40) % 3 === 0 ? STEEL : WHITE,
          neo ? 0 : (v + 40) % 3 === 0 ? 2 : 0,
        );
      });
    },
  },
  194: {
    ten: "xích hồ diện",
    ...KIN,
    // mặt nạ cáo lửa: lông đỏ, hai má trắng xoè từ mũi ra, chót mũi sẫm
    them(c) {
      const a = giua(c);
      phu(c, -4, c.my + 4, (x, v) => {
        const i = Math.abs(x - a);
        const mui = v >= c.my - 1 && v <= c.my && i < (v < c.my ? 2 : 1);
        const ma = v > c.my - 3 && i > (c.my + 1 - v) * 0.9;
        c.cham(x, v, mui ? GRIP : ma ? WHITE : LIP, mui ? 3 : ma ? 0 : i > 3 ? 2 : 1);
      });
    },
  },
};
export const MA_MAT_LO_44 = Object.keys(MAT_LO_44).map(Number);

/** Phụ kiện 175-178: `ve(c)` như `PHU_KIEN_4`. */
export const PHU_KIEN_44 = {
  // rái cá mình dài, ức trắng, ngậm con cá màu phụ
  175: {
    ten: "Tiểu rái cá",
    id: "acc_rai_ca",
    ve: conBenChan(
      [
        "..........kkkk..",
        ".........kmmmmk.",
        ".........kmmkmmk",
        ".........kmwwwwk",
        "..kkkkkkkkmwwsSs",
        ".kmmmmmmmmmwkss.",
        "kmmmmmmmmmmwk...",
        "kmkmmwwwwwmmk...",
        "kk.kmmkkkmmk....",
        "...kkk..kkk.....",
      ],
      [
        "..........kkkk..",
        ".........kmmmmk.",
        ".........kmmkmmk",
        ".........kmwwwwk",
        "kk.kkkkkkkmwwsSs",
        "kmkmmmmmmmmwkss.",
        "kmmmmmmmmmmwk...",
        ".kkmmwwwwwmmk...",
        "....kmmkmmk.....",
        "....kkk.kkk.....",
      ],
    ),
  },
  // gà tây xoè đuôi quạt màu phụ chót vàng, yếm màu phụ
  176: {
    ten: "Tiểu gà tây",
    id: "acc_ga_tay",
    ve: conBenChan(
      [
        "...g.g.g......",
        ".g.sgsgs.kkk..",
        "..gssssskmmmk.",
        ".gsssSssskmkmk",
        "..ssSSSskkmmgg",
        ".gssSSSskmmsk.",
        "..ssSkkkkmmsk.",
        "..kkkmmmmmmk..",
        "...kmmmmmmk...",
        "....kkkkkk....",
        ".....g..g.....",
        ".....k..k.....",
      ],
      [
        "..............",
        "...g.g.g......",
        ".g.sgsgs.kkk..",
        "..gssssskmmmk.",
        ".gsssSssskmkmk",
        "..ssSSSskkmmgg",
        ".gssSSSskmmsk.",
        "..ssSkkkkmmsk.",
        "...kmmmmmmk...",
        "....kkkkkk....",
        "....g....g....",
        "....k....k....",
      ],
    ),
  },
  // linh dương sừng dài sẫm, bụng và đuôi trắng, móng màu phụ
  177: {
    ten: "Tiểu linh dương",
    id: "acc_linh_duong",
    ve: conBenChan(
      [
        "..........k..k..",
        ".........k..k...",
        ".........k..k...",
        "..........kkkk..",
        ".........kmmkmk.",
        ".........kmswwk.",
        ".w.kkkkkkkmmkk..",
        "..kmmmmmmmmmk...",
        "..kmmmmmmmmwk...",
        "..kmwwwwwwwwk...",
        "..kmkkkkkkkmk...",
        "..ksk.....ksk...",
        "..kkk.....kkk...",
      ],
      [
        "................",
        "..........k..k..",
        ".........k..k...",
        ".........k..k...",
        "..........kkkk..",
        ".........kmmkmk.",
        ".........kmswwk.",
        ".w.kkkkkkkmmkk..",
        "..kmmmmmmmmmk...",
        "..kmwwwwwwwwk...",
        "..kkmkkkkmkk....",
        "...ksk..ksk.....",
        "...kkk..kkk.....",
      ],
    ),
  },
  // cá đuối nhìn từ trên: hai vây rộng khép mở, hai mắt trắng, đốm, râu và đuôi màu phụ
  178: {
    ten: "Tiểu cá đuối",
    id: "acc_ca_duoi",
    ve(c) {
      const { S, J, k, phat, cham } = c;
      const h =
        phat > 0
          ? [
              "..kk........",
              "..kmkk......",
              "...kmmkkk...",
              "...kmsmmwks.",
              "ssskmmsmmmk.",
              "...kmsmmwks.",
              "...kmmkkk...",
              "..kmkk......",
              "..kk........",
            ]
          : [
              "............",
              "............",
              "..kkkkkkk...",
              "..kmsmmmwks.",
              "sskmmsmmmmk.",
              "..kmsmmmwks.",
              "..kkkkkkk...",
              "............",
              "............",
            ];
      const x = canhDau(S, J, k, benBay(J, 1), 12);
      dong(cham, S, moRaNgoai(J, h, x), MAU_PK, x, Math.max(2, J.headAnchor.y - 5 * k), 300);
      return 0;
    },
  },
};
export const PHU_KIEN_44_MAU = {
  175: [0x9c6c48, 0x68a8d8],
  176: [0x8c5838, 0xd05038],
  177: [0xd8a058, 0x5c4438],
  178: [0x5880b8, 0x384868],
};
export const MA_PHU_KIEN_44 = Object.keys(PHU_KIEN_44);

const DO = { chan: "khong", mau_chan: SUB, tua: SUB };
/** Ngoại hình vũ khí 180-183: `hinh(p)` như `KIEM_LO_3`. */
export const KIEM_LO_44 = {
  // vỉ đập ruồi: mặt vỉ vuông đục lỗ màu chính, cần thép, tay cầm màu phụ
  180: {
    ten: "Phách dăng phách",
    id: "ws_vi_dap",
    ...DO,
    hinh({ t, s, dai }) {
      if (t < 0 || t > dai) return null;
      const [g, a] = [dai - t, Math.abs(s)];
      const n = dai > 13 ? 8 : 6.6;
      if (g < n)
        return a >= 4.4 - (g < 1 ? 1 : 0)
          ? null
          : g > 1 && g < n - 1 && a < 3.4 && Math.floor(g) % 2 && Math.floor(a) % 2 === 0
            ? [MAIN, 3]
            : [MAIN, s < 0 ? 0 : 1];
      if (t < dai * 0.26) return a < 1.4 ? [SUB, s < 0 ? 0 : 1] : null;
      return a < 1 ? [STEEL, s < 0 ? 0 : 1] : null;
    },
  },
  // dao rọc giấy: lưỡi thép vát chéo có vạch bẻ, vỏ màu chính, nút đẩy màu phụ
  181: {
    ten: "Tài chỉ đao",
    id: "ws_dao_roc",
    ...DO,
    hinh({ t, s, dai }) {
      if (t < 0 || t > dai) return null;
      const g = dai - t;
      const n = dai * 0.5;
      if (g < n)
        return Math.abs(s) >= 2.6 || g < (s + 2.6) * 0.9
          ? null
          : (g - s * 0.9 + 20) % 3.6 < 1
            ? [STEEL, 2]
            : [STEEL, 0];
      if (Math.abs(s) >= 3) return null;
      if (Math.abs(s) < 1.4 && g > n + 1.4 && g < n + 4) return [SUB, s < 0 ? 0 : 1];
      return [MAIN, t < 1.6 ? 2 : s < 0 ? 0 : 1];
    },
  },
  // búa nhổ đinh: đầu thép một bên mặt búa, một bên ngạnh cong nhọn, cán màu chính, tay nắm màu phụ
  182: {
    ten: "Dương giác chuỳ",
    id: "ws_bua_dinh",
    ...DO,
    hinh({ t, s, dai }) {
      if (t < 0 || t > dai) return null;
      const g = dai - t;
      if (s >= 1 && s < 6)
        return g > (s > 3.6 ? 0.4 : 1.4) && g < (s > 3.6 ? 5.4 : 4.4)
          ? [STEEL, s > 3.6 ? 0 : 1]
          : null;
      if (s < -1 && s > -6.4)
        return g > 0.9 + (s + 1) ** 2 * 0.1 && g < 4.4 + (s + 1) ** 2 * 0.06 ? [STEEL, 0] : null;
      if (Math.abs(s) > 1.4) return null;
      if (g < 5.4) return g > 0.6 ? [STEEL, 1] : null;
      return t < dai * 0.4 ? [SUB, s < 0 ? 0 : 1] : [MAIN, s < 0 ? 0 : 1];
    },
  },
  // cờ đích ca rô: cán màu phụ, lá cờ ô vuông màu chính xen trắng
  183: {
    ten: "Kỳ cách kỳ",
    id: "ws_co_dich",
    ...DO,
    hinh({ t, s, dai }) {
      if (t < 0 || t > dai) return null;
      const g = dai - t;
      if (Math.abs(s) < 1) return [SUB, s < 0 ? 0 : 1];
      if (s < 1 || s >= 7 || g < 1 || g >= 9) return null;
      return (Math.floor((s - 1) / 2) + Math.floor((g - 1) / 2)) % 2 ? [WHITE, 0] : [MAIN, 1];
    },
  },
};
/** Màu thật (chính, phụ). */
export const KIEM_LO_44_MAU = {
  180: [0xe05878, 0x3c78b8],
  181: [0xf0b838, 0x404858],
  182: [0xc08850, 0xc83c3c],
  183: [0x484858, 0xb88848],
};
export const MA_KIEM_LO_44 = Object.keys(KIEM_LO_44);
