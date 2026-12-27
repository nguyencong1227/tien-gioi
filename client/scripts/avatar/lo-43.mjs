// Lô ngoại hình bốn mươi ba (QUYET_DINH_M3 mục 100.4 + 102.4, #2830): kiểu tóc 189-192, mặt 187-190, phụ kiện 171-174, ngoại hình vũ khí 176-179. CHỜ DUYỆT, CHƯA vào gói game.
// Cùng dạng bảng và bút vẽ với `lo-42.mjs`; món nào người dùng tick thì mới nối vào gói.
import { benBay, canhDau, moRaNgoai } from "./ben-mon.mjs";
import { RAMP } from "./layers.mjs";
import { dong } from "./lo-13.mjs";
import { kieu, kieuQuay } from "./lo-14.mjs";
import { conBenChan, KIN, MAU_PK, phu } from "./lo-31.mjs";

const { LIP, MAIN, SUB, WHITE, GRIP, GOLD, STEEL } = RAMP;

const XE_BUYT = [
  "..sssssssssssSS..",
  "..sskgggggggkSS..",
  "..sssssssssssSS..",
  "..skkkkkkkkkkkS..",
  "kkskwwwwwwwwwkSkk",
  "k.skwwwwwwwwwkS.k",
  "..skwwwwwwkwwkS..",
  "..skkkkkkkkkkkS..",
  "..sggsssssssggS..",
  "..sggskkkkksggS..",
  "..wwwwwwwwwwwww..",
  "..kkkkssssskkkk..",
  "..hhhhhhhhhhhhh..",
];
// nhìn sau lưng: một kính liền, hai đèn đỏ, biển vàng
const XE_BUYT_SAU = [
  "..sssssssssssSS..",
  "..sssssssssssSS..",
  "..skkkkkkkkkkkS..",
  "..skwwwwwwwwwkS..",
  "..skwwwwwwwwwkS..",
  "..skkkkkkkkkkkS..",
  "..sssssssssssSS..",
  "..sllsskkkssllS..",
  "..sllsssssssllS..",
  "..ssssgggggssSS..",
  "..wwwwwwwwwwwww..",
  "..kkkkssssskkkk..",
  "..hhhhhhhhhhhhh..",
];
const HUOU_CAO = [
  "....kk.....kk....",
  "....gg.....gg....",
  ".....gg...gg.....",
  ".gg.ggggggggG.GG.",
  ".ggggssggggssGGG.",
  "...ggssggggssG...",
  "...gkkgggggkkG...",
  "...gkkgsssgkkG...",
  "...gggssssSggG...",
  "....gwwwwwwwG....",
  "..wwwwkwwwkwwww..",
  "..wwwwwwwwwwwww..",
  "..hhhhhhhhhhhhh..",
];
// nhìn sau lưng: gáy vàng đốm màu dây
const HUOU_CAO_SAU = [
  "....kk.....kk....",
  "....gg.....gg....",
  ".....gg...gg.....",
  ".gg.ggggggggG.GG.",
  ".gggggsssgggGGGG.",
  "...gsggsggsssG...",
  "...gssggggsssG...",
  "...ggggssgggGG...",
  "...gssgssggssG...",
  "...gssgggggssG...",
  "...gggggssgggG...",
  "..gggssgssgggGG..",
  "..hhhhhhhhhhhhh..",
];
const KHUNG_LONG = [
  ".....ssssss......",
  "...ssssssssS.g...",
  ".sswwksssssSSgg..",
  ".sswkksssssSSS.g.",
  "sssssssssssSSSgg.",
  "sssssssssssSSSSgg",
  "wlwlwlwssssSSSSg.",
  ".lllllllsssSSSSgg",
  ".sssssssssSSSSSg.",
  "...ssssssssSSSSgg",
  "..sssssssssSSSS..",
  "..hhhhhhhhhhhhh..",
];
// nhìn sau lưng: hàng gai vàng dọc gáy, còn chót mõm
const KHUNG_LONG_SAU = [
  "......sssss......",
  "....ssssggsSS....",
  "...ssssssgssSS...",
  ".ssssssggggsSS...",
  ".sssssssggsssSS..",
  ".ssssssggggssSS..",
  "...sssssggsssSS..",
  "..sssssggggssSS..",
  "...sssssggssSS...",
  "..ssssggggssSSS..",
  "..sssssggssssSS..",
  "..hhhhhhhhhhhhh..",
];
const LAT_DAT = [
  "......sssss......",
  "....sssssssss....",
  "...ssshhhhhssS...",
  "...sswwwwwwwSS...",
  "...sswkwwwkwSS...",
  "...sswwwwwwwSS...",
  "...sslwwwwwlSS...",
  "....sssggsssS....",
  "...sswwwlwwwsS...",
  "..ssswwlglwwssS..",
  "..sssswwlwwsssS..",
  "..gggggggggggGG..",
  "..hhhhhhhhhhhhh..",
];
// nhìn sau lưng: khăn chấm vàng
const LAT_DAT_SAU = [
  "......sssss......",
  "....sssssssss....",
  "...sssssssssSS...",
  "...ssgsssssgSS...",
  "...sssssgsssSS...",
  "...ssgsssssgSS...",
  "...gggggggggGG...",
  "....sssssssSS....",
  "...sssssssssSS...",
  "..ssssssssssSSS..",
  "..ssssssssssSSS..",
  "..gggggggggggGG..",
  "..hhhhhhhhhhhhh..",
];
export const TOC_LO_43 = {
  // xe buýt màu dây nhìn thẳng: bảng tuyến vàng, kính lớn trắng có cần gạt, hai đèn vàng, gương hai bên
  189: { ten: "công xa kế", lien_khoi: true, bop_xa: 0.86, cho: "nam", dai: 1.6, rong: 1.0, mai: "vuot", mai_ben: 1.0, ...kieu(XE_BUYT, -0.72, XE_BUYT_SAU) }, // prettier-ignore
  // đầu hươu cao cổ vàng đốm màu dây, sừng chót sẫm, mõm trắng
  190: { ten: "trường cảnh lộc kế", lien_khoi: true, bop_xa: 0.86, cho: "nu", dai: 2.2, rong: 1.0, mai: "lech", mai_ben: 1.4, ...kieu(HUOU_CAO, -0.72, HUOU_CAO_SAU) }, // prettier-ignore
  // khủng long màu dây nhìn nghiêng, gai vàng, răng trắng, miệng đỏ
  191: { ten: "cổ long kế", lien_khoi: true, bop_xa: 0.86, cho: "nam", dai: 1.7, rong: 1.0, mai: "lech", mai_ben: 1.0, ...kieuQuay(KHUNG_LONG, -0.72, KHUNG_LONG_SAU, "trai") }, // prettier-ignore
  // búp bê lật đật khăn màu dây, mặt trắng, nơ và đế vàng
  192: { ten: "bất đảo oa kế", lien_khoi: true, bop_xa: 0.86, cho: "nu", dai: 2.4, rong: 1.0, mai: "thua", mai_ben: 1.5, ...kieu(LAT_DAT, -0.72, LAT_DAT_SAU) }, // prettier-ignore
};
export const MA_TOC_LO_43 = Object.keys(TOC_LO_43).map(Number);

const giua = (c) => Math.min(...c.giua) + (c.ngang ? 0 : 0.5);
/** Khuôn mặt 187-190: cùng trường với `MAT_LO_3`. */
export const MAT_LO_43 = {
  187: {
    ten: "hí bằng diện",
    ...KIN,
    // mặt nạ rạp xiếc: sọc dọc đỏ trắng đối xứng, diềm vàng răng cưa ở trán
    them(c) {
      const a = giua(c);
      phu(c, -4, c.my + 4, (x, v) => {
        const le = Math.floor((Math.abs(x - a) + 0.5) / 2) % 2;
        if (v < -2 || (v === -2 && le)) return c.cham(x, v, GOLD, v < -2 ? 0 : 1);
        c.cham(x, v, le ? WHITE : LIP, le ? 0 : 1);
      });
    },
  },
  188: {
    ten: "nhạn trận diện",
    ...KIN,
    // mặt nạ chữ V: từng cặp vạch vàng xếp chồng trên nền đỏ, mũi nhọn chúc xuống giữa mặt
    them(c) {
      const a = giua(c);
      phu(c, -4, c.my + 4, (x, v) => {
        const k = (v + Math.floor(Math.abs(x - a)) + 40) % 4;
        c.cham(x, v, k < 2 ? GOLD : LIP, k < 2 ? k : 1);
      });
    },
  },
  189: {
    ten: "thụ hùng diện",
    ...KIN,
    // mặt nạ gấu túi: lông xám nhạt, mũi sẫm to dựng giữa mặt, cằm trắng
    them(c) {
      const a = giua(c);
      phu(c, -4, c.my + 4, (x, v) => {
        const i = Math.abs(x - a);
        const mui = v > 0 && v < c.my + 1 && i < (v < 2 ? 1 : 2);
        const [r, m] = mui
          ? [GRIP, v < 2 ? 2 : 3]
          : v > c.my && i < 4
            ? [WHITE, 0]
            : [STEEL, i > 3 ? 2 : 1];
        c.cham(x, v, r, m);
      });
    },
  },
  190: {
    ten: "tiếu kiểm diện",
    ...KIN,
    // mặt nạ mặt cười: nền vàng, má đỏ, miệng cười sẫm cong lên hai khoé
    them(c) {
      const a = giua(c);
      phu(c, -4, c.my + 4, (x, v) => {
        const i = Math.abs(x - a);
        const cuoi = (v === c.my - 1 && i > 2 && i < 4) || (v === c.my && i < 3);
        const ma = v === c.my - 2 && i > 3;
        c.cham(x, v, cuoi ? GRIP : ma ? LIP : GOLD, cuoi ? 3 : ma ? 0 : i > 4 ? 1 : 0);
      });
    },
  },
};
export const MA_MAT_LO_43 = Object.keys(MAT_LO_43).map(Number);

/** Phụ kiện 171-174: `ve(c)` như `PHU_KIEN_4`. */
export const PHU_KIEN_43 = {
  // cầy đất đứng thẳng ngóng: quầng mắt sẫm, bụng trắng, chót đuôi màu phụ
  171: {
    ten: "Tiểu cầy đất",
    id: "acc_cay_dat",
    ve: conBenChan(
      [
        "..........kkkk..",
        ".........kmmmmk.",
        ".........kmkkmmk",
        ".........kmmmwwk",
        "..........kmwwk.",
        ".........kmmwwk.",
        "kk.......kmmkmk.",
        "kssk.....kmmwwk.",
        ".kmmkk..kmmmwwk.",
        "..kkmmkkkmmmwk..",
        "....kkkkkkkkkkk.",
      ],
      [
        "................",
        "..........kkkk..",
        ".........kmmmmk.",
        ".........kmkkmmk",
        ".........kmmmwwk",
        "..........kmwwk.",
        ".........kmmkmk.",
        ".kkk.....kmmwwk.",
        ".ksskk..kmmmwwk.",
        "..kkmmkkkmmmwk..",
        "....kkkkkkkkkkk.",
      ],
    ),
  },
  // kỳ giông sáu mang tua màu phụ, đầu to, đuôi vây
  172: {
    ten: "Tiểu kỳ giông",
    id: "acc_ky_giong",
    ve: conBenChan(
      [
        "................",
        "........S..S..S.",
        ".......S.SS.SS..",
        "........SSSkkkk.",
        "k.....SSSSkmmmmk",
        "kkk....SSkmmkmmk",
        "ksskkkkkkmmmmmmk",
        "kssmmmmmmmmmsskk",
        ".kkmmmmmmmmmkkk.",
        "...kmkkkkkmk....",
        "...kk....kk.....",
      ],
      [
        "................",
        "................",
        ".......S..S..S..",
        ".......SSSSkkkk.",
        "kk....S.SSkmmmmk",
        "kskk...SSkmmkmmk",
        "ksskkkkkkmmmmmmk",
        ".ksmmmmmmmmmsskk",
        "..kmmmmmmmmmkkk.",
        "...kkmkkkkmk....",
        ".....kk..kk.....",
      ],
    ),
  },
  // lạc đà không bướu lông xù màu chính, mặt màu phụ
  173: {
    ten: "Tiểu dương đà",
    id: "acc_duong_da",
    ve: conBenChan(
      [
        "..........k.k...",
        "..........kmkmk.",
        ".........kmmmmk.",
        ".........kmkssk.",
        "..kkkkkk.kmsssk.",
        ".kmmwmmmkkmmkk..",
        "kmmmmmwmmmmmk...",
        "kmwmmmmmmwmk....",
        ".kmmmmwmmmmk....",
        "..kskkkkkksk....",
        "..kkk....kkk....",
      ],
      [
        "................",
        "..........k.k...",
        "..........kmkmk.",
        ".........kmmmmk.",
        ".........kmkssk.",
        "..kkkkkk.kmsssk.",
        ".kmmwmmmkkmmkk..",
        "kmmmmmwmmmmmk...",
        "kmwmmmmmmwmk....",
        ".kmmmmwmmmmk....",
        "...kskkkksk.....",
      ],
    ),
  },
  // hải âu mình trắng, cánh màu chính chót sẫm vỗ cạnh đầu, mỏ vàng
  174: {
    ten: "Tiểu hải âu",
    id: "acc_hai_au",
    ve(c) {
      const { S, J, k, phat, cham } = c;
      const h =
        phat > 0
          ? [
              "kk..........",
              "kmkk........",
              "kmmmk.kkk...",
              ".kmmmkwwwk..",
              ".kwmmmwwkwgg",
              "kkwwmmwwwwg.",
              "kwwwwwwwwk..",
              ".kkkkwwkk...",
              ".....ss.....",
            ]
          : [
              "............",
              "......kkk...",
              "kkkkkkwwwk..",
              "kwwmmmwwkwgg",
              ".kwmmmmwwwg.",
              "..kmmmmwwk..",
              "..kmmmkkk...",
              "..kmmkss....",
              "...kk.......",
            ];
      const x = canhDau(S, J, k, benBay(J, 1), 12);
      dong(cham, S, moRaNgoai(J, h, x), MAU_PK, x, Math.max(2, J.headAnchor.y - 5 * k), 300);
      return 0;
    },
  },
};
export const PHU_KIEN_43_MAU = {
  171: [0xc89860, 0x5c4438],
  172: [0xf4b8c8, 0xe05878],
  173: [0xf0e4d0, 0xb88860],
  174: [0x90a4b8, 0xf09040],
};
export const MA_PHU_KIEN_43 = Object.keys(PHU_KIEN_43);

const DO = { chan: "khong", mau_chan: SUB, tua: SUB };
/** Ngoại hình vũ khí 176-179: `hinh(p)` như `KIEM_LO_3`. */
export const KIEM_LO_43 = {
  // con lăn sơn: trục lăn màu chính nằm ngang, càng thép gập một bên, tay cầm màu phụ
  176: {
    ten: "Cổn tất bổng",
    id: "ws_con_lan",
    ...DO,
    hinh({ t, s, dai }) {
      if (t < 0 || t > dai) return null;
      const g = dai - t;
      const n = dai > 13 ? 4.6 : 3.8;
      if (g < n && Math.abs(s) < 5)
        return s < -4 || s > 4 ? [WHITE, 1] : [MAIN, g < 1.4 ? 0 : g < n - 1.2 ? 1 : 2];
      if (s >= 5 && s < 6.4 && g > 1.4 && g < n + 3) return [STEEL, 1];
      if (s > -1 && s < 6.4 && g >= n + 1.6 && g < n + 3) return [STEEL, 1];
      if (g < n + 3) return null;
      return Math.abs(s) < 1.4 && g > n + 3.6
        ? [SUB, s < 0 ? 0 : 1]
        : Math.abs(s) < 1
          ? [STEEL, 1]
          : null;
    },
  },
  // biển cấm: đĩa tròn màu chính viền trắng, vạch trắng nằm ngang, cột màu phụ
  177: {
    ten: "Cấm lộ bài",
    id: "ws_bien_cam",
    ...DO,
    hinh({ t, s, dai }) {
      if (t < 0 || t > dai) return null;
      const g = dai - t;
      const r = dai > 13 ? 5.6 : 4.8;
      const b = Math.hypot(g - r, s);
      if (b < r)
        return b > r - 1.5 || (Math.abs(g - r) < 1 && Math.abs(s) < r - 2.4)
          ? [WHITE, 0]
          : [MAIN, s < 0 ? 0 : 1];
      return g > r && Math.abs(s) < 1 ? [SUB, s < 0 ? 0 : 1] : null;
    },
  },
  // cành dương xỉ: cuống màu phụ, phiến lá màu chính mép răng cưa nhọn dần về chót, gân tối xiên
  178: {
    ten: "Quyết diệp",
    id: "ws_duong_xi",
    ...DO,
    hinh({ t, s, dai }) {
      if (t < 0 || t > dai) return null;
      const [g, a] = [dai - t, Math.abs(s)];
      if (a < 0.8 && g > 1.5) return [SUB, s < 0 ? 0 : 1];
      // phiến lá liền, mép răng cưa, gân là sắc tối: khe hở giữa các lá sẽ bị viền sẫm lấp
      const n = dai * 0.78;
      if (g > n) return null;
      const u = (g + a * 0.3 + 0.2) % 4;
      const w = Math.min(1.8 + g * 0.62, (n - g) * 1.4 + 1, 5.6) - (u > 2.8 ? 1 : 0);
      return a < w ? [MAIN, u > 2.8 ? 2 : s < 0 ? 0 : 1] : null;
    },
  },
  // thanh sô-cô-la: ô vuông màu chính, giấy bạc răng cưa, vỏ màu phụ có đai trắng
  179: {
    ten: "Khả khả bản",
    id: "ws_so_co_la",
    ...DO,
    hinh({ t, s, dai }) {
      if (t < 0 || t > dai) return null;
      const [g, a] = [dai - t, Math.abs(s)];
      const n = dai * 0.46;
      if (t < 2.4) return a < 1.2 ? [SUB, 2] : null;
      if (a >= 3.8) return null;
      if (g < n) return a < 0.6 || g % 3 > 2 ? [MAIN, 3] : [MAIN, s < 0 ? 0 : 1];
      if (g < n + 1.6 + (Math.floor(s + 8) % 2)) return [STEEL, 0];
      return g > n + 2.7 && g < n + 4 ? [WHITE, 0] : [SUB, s < 0 ? 0 : 1];
    },
  },
};
/** Màu thật (chính, phụ). */
export const KIEM_LO_43_MAU = {
  176: [0xe86850, 0x3878b0],
  177: [0xe04040, 0x8890a0],
  178: [0x70c058, 0x7c6038],
  179: [0xa86840, 0xc83848],
};
export const MA_KIEM_LO_43 = Object.keys(KIEM_LO_43);
