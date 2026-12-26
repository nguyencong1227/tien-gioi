// Lô ngoại hình bốn mươi mốt (QUYET_DINH_M3 mục 100.4 + 102.4, #2830): kiểu tóc 181-184, mặt 179-182, phụ kiện 163-166, ngoại hình vũ khí 168-171. CHỜ DUYỆT, CHƯA vào gói game.
// Cùng dạng bảng và bút vẽ với `lo-40.mjs`; món nào người dùng tick thì mới nối vào gói.
import { benBay, canhDau, moRaNgoai } from "./ben-mon.mjs";
import { RAMP } from "./layers.mjs";
import { dong } from "./lo-13.mjs";
import { kieu } from "./lo-14.mjs";
import { conBenChan, KIN, MAU_PK, phu } from "./lo-31.mjs";

const { LIP, MAIN, SUB, WHITE, GRIP, GOLD, STEEL } = RAMP;

const HOA_XA = [
  "..........www....",
  ".......wwwwwww...",
  "......wwwv.wwv...",
  ".kkkkk.....ggg...",
  "..sss......kkk...",
  "..swsk.gg..kkk...",
  "..swskssssssssk..",
  "..ssskssssssssSk.",
  "..ssskSSSSSSSSgg.",
  ".kkkkkkkkkkkkkkk.",
  "..kkgkkkgkkkgkk..",
  "..hhhhhhhhhhhhh..",
];
const BE_CA = [
  "....wwwwwwwww....",
  "....vv.....vv....",
  "...wssssssssSw...",
  "..wssssssssssSw..",
  ".wswsssggsssgsSw.",
  ".wssssggggsggsSw.",
  ".wsssgkgggggssSw.",
  ".wssssggggGggsSw.",
  ".wsssssGGsssGsSw.",
  "..wskssssssksSw..",
  "...wkkgkkgkkkw...",
  "..hhhhhhhhhhhhh..",
];
const SU_TU = [
  "...G..G.G.G..G...",
  "..GGGGGGGGGGGGG..",
  ".GGGssssssssSGGG.",
  "GGGsggggggggGSGGG",
  ".GGsggggggggGSGG.",
  "GGGsgkkggkkgGSGGG",
  ".GGsggwwwwggGSGG.",
  "GGGsgwwkkwwgGSGGG",
  ".GGGswwwwwwGSGGG.",
  "..GGGsswwsSSGGG..",
  "..GGGGGGGGGGGGG..",
  "..hhhhhhhhhhhhh..",
];
// nhìn sau lưng: bờm kín, không có mặt
const SU_TU_SAU = [
  "...g..g.g.g..g...",
  "..gGggGgGgGggGg..",
  ".gGGGGGGGGGGGGGg.",
  "gGGgGGGgGGGgGGGGg",
  ".gGGGGGGGGGGGGGg.",
  "gGGGgGGGgGGGgGGGg",
  ".gGGGGGGGGGGGGGg.",
  "gGGgGGGgGGGgGGGGg",
  ".gGGGGGGGGGGGGGg.",
  "..gGGGgGGGgGGGg..",
  "..gGgGgGgGgGgGg..",
  "..hhhhhhhhhhhhh..",
];
const ONG = [
  "...k..k..........",
  "....k..kwwww.....",
  "....k.kwwwwwv....",
  "....kkwwwvwwv....",
  "..kkkkkwwvwwv....",
  ".kgggkgwwvwkggk..",
  "kggggkgggkkgggkk.",
  "kgkggkkggkkgggkkk",
  "kggggkkggkkgggkk.",
  ".kssgkgggkkggkk..",
  "..kkkkkkkkkkkk...",
  "..hhhhhhhhhhhhh..",
];
export const TOC_LO_41 = {
  // đầu tàu hoả màu dây, buồng lái phía sau, bánh và đèn vàng, khói trắng
  181: { ten: "hoả xa kế", lien_khoi: true, bop_xa: 0.86, cho: "nam", dai: 1.6, rong: 1.0, mai: "vuot", mai_ben: 1.0, ...kieu(HOA_XA, -0.72) }, // prettier-ignore
  // bể kính tròn nước màu dây, cá vàng bơi bên trong
  182: { ten: "ngư hang kế", lien_khoi: true, bop_xa: 0.86, cho: "nu", dai: 2.3, rong: 1.0, mai: "ngoi", mai_ben: 1.4, ...kieu(BE_CA, -0.72) }, // prettier-ignore
  // đầu sư tử bờm vàng, mặt màu dây, mõm trắng
  183: { ten: "sư vương kế", lien_khoi: true, bop_xa: 0.86, cho: "nam", dai: 1.7, rong: 1.0, mai: "lech", mai_ben: 1.0, ...kieu(SU_TU, -0.72, SU_TU_SAU) }, // prettier-ignore
  // ong mật sọc vàng sẫm, cánh trắng, má màu dây
  184: { ten: "mật phong kế", lien_khoi: true, bop_xa: 0.86, cho: "nu", dai: 2.4, rong: 1.0, mai: "thua", mai_ben: 1.5, ...kieu(ONG, -0.72) }, // prettier-ignore
};
export const MA_TOC_LO_41 = Object.keys(TOC_LO_41).map(Number);

const giua = (c) => Math.min(...c.giua) + (c.ngang ? 0 : 0.5);
/** Khuôn mặt 179-182: cùng trường với `MAT_LO_3`. */
export const MAT_LO_41 = {
  179: {
    ten: "hồng cô diện",
    ...KIN,
    // mặt nạ cây nấm: mũ đỏ đốm trắng tới ngang mắt, thân trắng hẹp bên dưới, nền sẫm hai bên
    them(c) {
      const a = giua(c);
      phu(c, -4, c.my + 4, (x, v) => {
        const i = Math.abs(x - a);
        const dom = (v === -2 && i < 1.6) || (v === 0 && i > 2.4 && i < 4.6);
        if (v < 2) c.cham(x, v, dom ? WHITE : LIP, dom ? 0 : 1);
        else if (i < 2.6 && v > 2) c.cham(x, v, WHITE, x > a + 1 ? 1 : 0);
        else c.cham(x, v, GRIP, v === 2 && i < 2.6 ? 1 : 2);
      });
    },
  },
  180: {
    ten: "toả khổng diện",
    ...KIN,
    // mặt nạ ổ khoá: nền vàng, lỗ khoá sẫm tròn trên xoè dưới ở giữa
    them(c) {
      const a = giua(c);
      phu(c, -4, c.my + 4, (x, v) => {
        const i = Math.abs(x - a);
        const lo = Math.hypot(i, v + 0.5) < 1.8 || (v > 0 && v < c.my + 1 && i < 0.6 + v * 0.3);
        c.cham(x, v, lo ? GRIP : GOLD, lo ? 3 : x > a + 3 ? 1 : 0);
      });
    },
  },
  181: {
    ten: "cúc hoa diện",
    ...KIN,
    // mặt nạ hoa cúc: nhuỵ vàng giữa mặt, tám cánh trắng toả ra trên nền sẫm
    them(c) {
      const a = giua(c);
      phu(c, -4, c.my + 4, (x, v) => {
        const [i, u] = [Math.abs(x - a), v - 0.5];
        const r = Math.hypot(i, u);
        const canh = Math.cos(Math.atan2(u, i) * 8) > -0.35;
        c.cham(x, v, r < 1.9 ? GOLD : canh ? WHITE : GRIP, r < 1.9 ? 0 : canh ? 0 : 2);
      });
    },
  },
  182: {
    ten: "sa ngư diện",
    ...KIN,
    // mặt nạ cá mập: da xám, miệng đỏ rộng, hai hàng răng trắng so le
    them(c) {
      const a = giua(c);
      phu(c, -4, c.my + 4, (x, v) => {
        const i = Math.abs(x - a);
        const d = v - c.my;
        const le = Math.floor(i) % 2 === 0;
        const mieng = d >= -1 && d <= 1 && i < 4.6;
        const rang = mieng && ((d === -1 && le) || (d === 1 && !le));
        c.cham(
          x,
          v,
          rang ? WHITE : mieng ? LIP : d > 1 ? WHITE : STEEL,
          rang ? 0 : mieng ? 2 : d > 1 ? 1 : 2,
        );
      });
    },
  },
};
export const MA_MAT_LO_41 = Object.keys(MAT_LO_41).map(Number);

/** Phụ kiện 163-166: `ve(c)` như `PHU_KIEN_4`. */
export const PHU_KIEN_41 = {
  // sói con: tai nhọn, mõm trắng, ức màu phụ, đuôi xù
  163: {
    ten: "Tiểu lang",
    id: "acc_soi_con",
    ve: conBenChan(
      [
        "..........k..k..",
        ".........kmkkmk.",
        "kk.......kmmmmk.",
        "kmmk....kmmkmkmk",
        "kmmmk..kmmmmmwwk",
        ".kmmkkkmmmmswwk.",
        "..kkmmmmmmmsskk.",
        "...kmmmmmmsssk..",
        "...kmmkkkkmmk...",
        "...kmk...kkmk...",
        "...kk.....kk....",
      ],
      [
        "................",
        "..........k..k..",
        "k........kmkkmk.",
        "kmk......kmmmmk.",
        "kmmk....kmmkmkmk",
        ".kmmkkkkmmmmmwwk",
        "..kmmmmmmmmswwk.",
        "...kmmmmmmmssk..",
        "...kmmkkkmmsk...",
        "....kmk.kmmk....",
        "....kkk.kkk.....",
      ],
    ),
  },
  // dê con trắng sừng vàng cong, chòm râu màu chính
  164: {
    ten: "Tiểu sơn dương",
    id: "acc_de_con",
    ve: conBenChan(
      [
        "........gg......",
        ".......gg.gg....",
        "........kggkk...",
        "k......kwwwwwk..",
        "kk....kwkwwkwwk.",
        ".kkkkkkwwwwwwsk.",
        ".kwwwwwwwkwwsk..",
        ".kwwwwwwwwkmk...",
        ".kwwwwwwwk.m....",
        ".kwkkkkkwk......",
        ".kkk...kkk......",
      ],
      [
        "................",
        "........gg......",
        ".......gg.gg....",
        "........kggkk...",
        ".......kwwwwwk..",
        "kkkkkkkwkwwkwwk.",
        ".kwwwwwwwwwwwsk.",
        ".kwwwwwwwkwwsk..",
        "..kwwwwwwwkmk...",
        "...kwkkkwk.m....",
        "...kkk.kkk......",
      ],
    ),
  },
  // moóc con: ria màu phụ, hai ngà trắng dài
  165: {
    ten: "Tiểu hải tượng",
    id: "acc_mooc_con",
    ve: conBenChan(
      [
        "................",
        "......kkkkkk....",
        ".....kmmmmmmk...",
        "....kmmkmmkmk...",
        "....kmmsssssk...",
        ".k.kmmssksskssk.",
        "kmkmmmkwkkkwkkk.",
        "kmmmmmmwkkkw....",
        ".kmmmmmwmk.w....",
        "..kmmmkkmmk.....",
        "...kkkkkkkk.....",
      ],
      [
        "................",
        "................",
        "......kkkkkk....",
        ".....kmmmmmmk...",
        "k...kmmkmmkmk...",
        "mk..kmmsssssk...",
        "kmkkmmssksskssk.",
        ".kmmmmkwkkkwkkk.",
        ".kmmmmmwkkkw....",
        "..kmmmkwmmkw....",
        "...kkkkkkkk.....",
      ],
    ),
  },
  // cá chuồn: vây cánh màu phụ vỗ cạnh đầu
  166: {
    ten: "Tiểu phi ngư",
    id: "acc_ca_chuon",
    ve(c) {
      const { S, J, k, phat, cham } = c;
      const h =
        phat > 0
          ? [
              "...ksk......",
              "...kssk.....",
              "k..ksssk....",
              "kk.kssskkk..",
              "kmkkssmmmmk.",
              ".kmmmmmmkmmk",
              "kmkwwwwwwwk.",
              "kk.kkkkkkk..",
            ]
          : [
              "............",
              "k...........",
              "kk..kkkkkk..",
              "kmkkmmmmmmk.",
              ".kmmssmmkmmk",
              "kmkwssswwwk.",
              "kk.ksssskk..",
              "...ksssk....",
              "...kkkk.....",
            ];
      const x = canhDau(S, J, k, benBay(J, 1), 12);
      dong(cham, S, moRaNgoai(J, h, x), MAU_PK, x, Math.max(2, J.headAnchor.y - 5 * k), 300);
      return 0;
    },
  },
};
export const PHU_KIEN_41_MAU = {
  163: [0x8090a8, 0xd8dce8],
  164: [0xc89858, 0xe0a0a0],
  165: [0xa87860, 0xe0b898],
  166: [0x3880c8, 0x60c8d8],
};
export const MA_PHU_KIEN_41 = Object.keys(PHU_KIEN_41);

const DO = { chan: "khong", mau_chan: SUB, tua: SUB };
/** Ngoại hình vũ khí 168-171: `hinh(p)` như `KIEM_LO_3`. */
export const KIEM_LO_41 = {
  // que múc mật: cán màu phụ, đầu bầu dục màu chính khía rãnh ngang
  168: {
    ten: "Mật bổng",
    id: "ws_que_mat",
    ...DO,
    hinh({ t, s, dai }) {
      if (t < 0 || t > dai) return null;
      const [a, g] = [Math.abs(s), dai - t];
      const n = dai > 13 ? 9 : 7;
      if (g > n) return a < 1.5 ? [SUB, s < 0 ? 0 : 1] : null;
      const ranh = Math.floor(g) % 2 === 1;
      const w =
        4.6 * Math.sqrt(Math.max(0, 1 - ((g - n / 2) / (n / 2 + 0.6)) ** 2)) - (ranh ? 1.2 : 0);
      return a < w ? [MAIN, ranh ? 2 : s < 0 ? 0 : 1] : null;
    },
  },
  // đàn sáu dây: cần màu phụ, thùng hai bầu màu chính có lỗ sẫm, thùng ở phía ngoài
  169: {
    ten: "Lục huyền cầm",
    id: "ws_dan_sau_day",
    ...DO,
    hinh({ t, s, dai }) {
      if (t < 0 || t > dai) return null;
      const [a, g] = [Math.abs(s), dai - t];
      if (Math.hypot(g - 6, s) < 1.5) return [GRIP, 3];
      if (g < 1.8 && g > 0.9 && a < 1.7) return [SUB, 2];
      // thân ngắn (ô 40x52): tách hai bầu ra cho thấy eo
      const thung =
        dai <= 13
          ? Math.hypot(g - 2.6, s * 0.66) < 2.9 || Math.hypot(g - 7.6, s) < 3
          : Math.hypot(g - 3.2, s * 0.68) < 3.4 || Math.hypot(g - 7.4, s) < 3.1;
      if (thung) return [MAIN, s < 0 ? 0 : 1];
      return g > 7 && a < 1.5 ? [SUB, s < 0 ? 0 : 1] : null;
    },
  },
  // bóng đèn: đui màu phụ có ren phía tay, bầu tròn màu chính, vệt loá trắng, dây tóc sẫm
  170: {
    ten: "Minh châu đăng",
    id: "ws_bong_den",
    ...DO,
    hinh({ t, s, dai }) {
      if (t < 0 || t > dai) return null;
      const [a, g] = [Math.abs(s), dai - t];
      const bau = Math.hypot(g - 4.6, s) < 4.7 || (g > 4.6 && g < 9 && a < 4.6 - (g - 4.6) * 0.7);
      if (!bau) return g >= 9 && a < 2 ? [SUB, Math.floor(g) % 2 ? 0 : 2] : null;
      if ((g >= 5 && g < 9 && a < 0.8) || (g > 4 && g < 5 && a < 1.8)) return [GRIP, 1];
      if (Math.hypot(g - 3, s + 2) < 1.2) return [WHITE, 0];
      return [MAIN, s < 1 ? 0 : 1];
    },
  },
  // ván lướt sóng: thuôn dài, mũi nhọn, sọc trắng dọc giữa, một vạch màu phụ ngang thân
  171: {
    ten: "Đạp lãng bản",
    id: "ws_van_luot",
    ...DO,
    hinh({ t, s, dai }) {
      if (t < 0 || t > dai) return null;
      const [a, u] = [Math.abs(s), t / dai];
      const w = u < 0.5 ? 2.8 + u * 2.8 : 4.2 * Math.sqrt(Math.max(0, 1 - (u - 0.5) / 0.52));
      if (a >= w) return null;
      if (Math.abs(u - 0.5) < 0.1 && a < w - 1) return [SUB, s < 0 ? 0 : 1];
      return a < 1 ? [WHITE, 0] : [MAIN, s < 0 ? 0 : 1];
    },
  },
};
/** Màu thật (chính, phụ). */
export const KIEM_LO_41_MAU = {
  168: [0xe8a830, 0x986038],
  169: [0xd08848, 0x704030],
  170: [0xf8d860, 0x98a0b0],
  171: [0x38a8c0, 0xf0a040],
};
export const MA_KIEM_LO_41 = Object.keys(KIEM_LO_41);
