// Lô ngoại hình bốn mươi hai (QUYET_DINH_M3 mục 100.4 + 102.4, #2830): kiểu tóc 185-188, mặt 183-186, phụ kiện 167-170, ngoại hình vũ khí 172-175. CHỜ DUYỆT, CHƯA vào gói game.
// Cùng dạng bảng và bút vẽ với `lo-41.mjs`; món nào người dùng tick thì mới nối vào gói.
import { benBay, canhDau, moRaNgoai } from "./ben-mon.mjs";
import { RAMP } from "./layers.mjs";
import { dong } from "./lo-13.mjs";
import { kieu, kieuQuay } from "./lo-14.mjs";
import { conBenChan, KIN, MAU_PK, phu } from "./lo-31.mjs";

const { LIP, MAIN, SUB, WHITE, GRIP, GOLD, STEEL } = RAMP;

const TI_VI = [
  "...k.......k.....",
  "....k.....k......",
  ".....kk.kk.......",
  "..ggggggggggggg..",
  ".ggkkkkkkkkkgggG.",
  ".gkssssssssskgkG.",
  ".gkswwsssssSkggG.",
  ".gkswsssssSSkgkG.",
  ".gksssssssSSkggG.",
  ".gkssssssSSSkgGG.",
  ".ggkkkkkkkkkgGGG.",
  "..hhhhhhhhhhhhh..",
];
// nhìn sau lưng: nắp lưng có khe thoát nhiệt
const TI_VI_SAU = [
  "...k.......k.....",
  "....k.....k......",
  ".....kk.kk.......",
  "..ggggggggggggg..",
  ".gggggggggggggGG.",
  ".gGsssssssssssGG.",
  ".gGskkkkkkkkksGG.",
  ".gGsssssssssssGG.",
  ".gGskkkkkkkkksGG.",
  ".gGsssssssssssGG.",
  ".gGGGGGGGGGGGGGG.",
  "..hhhhhhhhhhhhh..",
];
const NHIM = [
  "......s..s..s....",
  "....s.ss.ss.ss...",
  "...ssssSssSssS.s.",
  "....sSssSssSssSs.",
  "..wwwSssSssSssSSs",
  ".wwwwwSssSssSssS.",
  ".wwkwwsSssSssSsSs",
  "kwwkwwwssSssSsSS.",
  "kkwwwwwsSssSssSSs",
  ".wwggwwwssSssSSS.",
  "..wwwwwwwsSssSSs.",
  "..hhhhhhhhhhhhh..",
];
// nhìn sau lưng: gai phủ kín gáy, còn chót mũi
const NHIM_SAU = [
  "......s..s..s....",
  "....s.ss.ss.ss...",
  "...ssssSssSssS.s.",
  "...ssSssSssSssSs.",
  "..sssSssSssSssSSs",
  ".wsSssSssSssSssS.",
  ".wssSssSssSssSsSs",
  "kwwsSssSssSssSSS.",
  "kkwssSssSssSssSSs",
  ".wwsssSssSssSSSS.",
  "..wssSssSssSssSs.",
  "..hhhhhhhhhhhhh..",
];
const CUN = [
  "....ggggggggg....",
  "..gggggggggggGg..",
  ".ssSggggggggGSss.",
  "sssSggggggggGSsss",
  "ssSSgkkgggkkGSSss",
  "ssSSgkkgggkkGSSss",
  "ssSSggwkkkwgGSSss",
  "ssS.gwwwkwwwG.Sss",
  ".S..gwwkwkwwG..S.",
  "....ggwwwwwgG....",
  "..gggggwwwgggGG..",
  "..hhhhhhhhhhhhh..",
];
// nhìn sau lưng: gáy vàng, hai tai rủ
const CUN_SAU = [
  "....ggggggggg....",
  "..gggggggggggGg..",
  ".ssSggggggggGSss.",
  "sssSggggggggGSsss",
  "ssSSggggggggGSSss",
  "ssSSgggggggGGSSss",
  "ssSSggggggggGSSss",
  "ssS.gggggggGG.Sss",
  ".S..ggggggggG..S.",
  "....gggggggGG....",
  "..ggggggggGGGGG..",
  "..hhhhhhhhhhhhh..",
];
const DEN = [
  "....kkklllkkk....",
  "....kklwlllkk....",
  "....kkklllkkk....",
  "....kkkkkkkkk....",
  "....kkkgggkkk....",
  "....kkgwgggkk....",
  "....kkkgGGkkk....",
  "....kkkkkkkkk....",
  "....kkkssskkk....",
  "....kkswssskk....",
  "....kkksSSkkk....",
  "..kkkkkkkkkkkkk..",
  "..hhhhhhhhhhhhh..",
];
// nhìn sau lưng: hộp kín, hai đai màu dây
const DEN_SAU = [
  "....kkkkkkkkk....",
  "....ksssssssk....",
  "....kkkkkkkkk....",
  "....kkkkkkkkk....",
  "....kkkggGkkk....",
  "....kkkggGkkk....",
  "....kkkggGkkk....",
  "....kkkkkkkkk....",
  "....kkkkkkkkk....",
  "....ksssssssk....",
  "....kkkkkkkkk....",
  "..kkkkkkkkkkkkk..",
  "..hhhhhhhhhhhhh..",
];
export const TOC_LO_42 = {
  // ti vi cổ vỏ vàng, màn hình màu dây, hai cần ăng ten
  185: { ten: "huyễn kính kế", lien_khoi: true, bop_xa: 0.86, cho: "nam", dai: 1.6, rong: 1.0, mai: "vuot", mai_ben: 1.0, ...kieu(TI_VI, -0.72, TI_VI_SAU) }, // prettier-ignore
  // nhím con gai màu dây, mặt trắng, má vàng
  186: { ten: "thích vị kế", lien_khoi: true, bop_xa: 0.86, cho: "nu", dai: 2.2, rong: 1.0, mai: "lech", mai_ben: 1.4, ...kieuQuay(NHIM, -0.72, NHIM_SAU, "trai") }, // prettier-ignore
  // đầu cún lông vàng, tai rủ màu dây, mõm trắng
  187: { ten: "linh khuyển kế", lien_khoi: true, bop_xa: 0.86, cho: "nam", dai: 1.7, rong: 1.0, mai: "lech", mai_ben: 1.0, ...kieu(CUN, -0.72, CUN_SAU) }, // prettier-ignore
  // đèn tín hiệu: đỏ, vàng, màu dây trong hộp sẫm
  188: { ten: "tam sắc đăng kế", lien_khoi: true, bop_xa: 0.86, cho: "nu", dai: 2.4, rong: 1.0, mai: "thua", mai_ben: 1.5, ...kieu(DEN, -0.72, DEN_SAU) }, // prettier-ignore
};
export const MA_TOC_LO_42 = Object.keys(TOC_LO_42).map(Number);

const giua = (c) => Math.min(...c.giua) + (c.ngang ? 0 : 0.5);
/** Khuôn mặt 183-186: cùng trường với `MAT_LO_3`. */
export const MAT_LO_42 = {
  183: {
    ten: "tiễn đích diện",
    ...KIN,
    // mặt nạ bia ngắm: vòng đỏ trắng đồng tâm, hồng tâm vàng giữa mặt
    them(c) {
      const a = giua(c);
      phu(c, -4, c.my + 4, (x, v) => {
        const r = Math.hypot(x - a, v - 1.5);
        const vong = Math.floor(r / 1.6);
        c.cham(x, v, vong === 0 ? GOLD : vong % 2 ? LIP : WHITE, vong % 2 ? 1 : 0);
      });
    },
  },
  184: {
    ten: "tứ sắc diện",
    ...KIN,
    // mặt nạ bốn mảnh vá: đỏ vàng ở trên, trắng đỏ ở dưới; đường khâu sẫm chữ thập
    them(c) {
      const a = Math.min(...c.giua);
      phu(c, -4, c.my + 4, (x, v) => {
        const [tr, du] = [x < a, v > 3];
        if (x === a || v === 3) return c.cham(x, v, GRIP, (x + v) % 2 ? 2 : 1);
        const r = du ? (tr ? WHITE : LIP) : tr ? LIP : GOLD;
        c.cham(x, v, r, r === LIP ? 1 : 0);
      });
    },
  },
  185: {
    ten: "phong sào diện",
    ...KIN,
    // mặt nạ tổ ong: ô vàng so le, vách sẫm
    them(c) {
      const a = Math.min(...c.giua);
      phu(c, -4, c.my + 4, (x, v) => {
        const h = Math.floor((v + 40) / 3);
        const cot = (x - a + (h % 2) * 2 + 40) % 4;
        const vach = (v + 40) % 3 === 0 ? cot !== 2 : cot === 0;
        c.cham(x, v, vach ? GRIP : GOLD, vach ? 1 : cot === 3 ? 1 : 0);
      });
    },
  },
  186: {
    ten: "hoán hùng diện",
    ...KIN,
    // mặt nạ gấu mèo: lông xám, mày trắng, mảng sẫm quanh hai mắt, mõm trắng mũi sẫm
    them(c) {
      const a = giua(c);
      phu(c, -4, c.my + 4, (x, v) => {
        const i = Math.abs(x - a);
        const mui = v >= c.my - 1 && v <= c.my && i < 1.1;
        const [r, m] = mui
          ? [GRIP, 3]
          : v === -2 && i > 1
            ? [WHITE, 0]
            : v > -2 && v < 3 && i > 1
              ? [GRIP, 2]
              : v >= 3 && i < 3.6
                ? [WHITE, 0]
                : [STEEL, 2];
        c.cham(x, v, r, m);
      });
    },
  },
};
export const MA_MAT_LO_42 = Object.keys(MAT_LO_42).map(Number);

/** Phụ kiện 167-170: `ve(c)` như `PHU_KIEN_4`. */
export const PHU_KIEN_42 = {
  // ốc mượn hồn: vỏ tròn cuộn xoáy màu phụ, mình và càng màu chính, mắt cuống trắng
  167: {
    ten: "Tiểu ký cư",
    id: "acc_oc_muon_hon",
    ve: conBenChan(
      [
        "................",
        "...kkkkk........",
        "..ksssssk..k..k.",
        ".ksskkkssk.w..w.",
        ".kskssSksk.k..k.",
        ".ksksksSskkmkkmk",
        ".kskSkkSskmmmmmk",
        ".kSskSSSskmmkmk.",
        "..kSSSSSkkmmkkmk",
        "...kkkkkkmkmkkmk",
        "........kk.kk.k.",
      ],
      [
        "................",
        "................",
        "...kkkkk........",
        "..ksssssk..k..k.",
        ".ksskkkssk.w..w.",
        ".kskssSksk.k..k.",
        ".ksksksSskkmkkmk",
        ".kskSkkSskmmmmmk",
        ".kSskSSSskmmkmk.",
        "..kSSSSSkkmkmkmk",
        "...kkkkkkkk.kkk.",
      ],
    ),
  },
  // báo con lông màu chính đốm sẫm, mõm trắng
  168: {
    ten: "Tiểu báo",
    id: "acc_bao_con",
    ve: conBenChan(
      [
        "..........k..k..",
        ".........kmkkmk.",
        "k........kmmmmk.",
        "mk......kmkmmkmk",
        "kmk..kkkkmmmwwwk",
        ".kmkkmmkmmmmwkwk",
        "..kmmkmmmkmmkkk.",
        "..kmkmmkmmmmk...",
        "..kmmkkkkmkmk...",
        "..kmk...kmkmk...",
        "..kk....kk.kk...",
      ],
      [
        "................",
        "..........k..k..",
        ".........kmkkmk.",
        ".........kmmmmk.",
        "kk......kmkmmkmk",
        "kmk..kkkkmmmwwwk",
        ".kmkkmmkmmmmwkwk",
        "..kmmkmmmkmmkkk.",
        "..kmkmmkmmmmk...",
        "...kmkkkkmkmk...",
        "...kkk..kkkk....",
      ],
    ),
  },
  // nai sừng tấm con: gạc bè màu phụ, mõm trắng
  169: {
    ten: "Tiểu đà lộc",
    id: "acc_nai_sung_tam",
    ve: conBenChan(
      [
        "......s.s.s.s.s.",
        "......ssss.ssss.",
        ".......ssskkss..",
        "........kkmmk...",
        "kkkkkkkkkmkmmkk.",
        "kmmmmmmmmmmmmmmk",
        "kmmmmmmmmkmmwwkk",
        "kmmmmmmmk.kwwk..",
        "kmkkkkkmk..kk...",
        "kmk...kmk.......",
        "kkk...kkk.......",
      ],
      [
        "................",
        "......s.s.s.s.s.",
        "......ssss.ssss.",
        ".......ssskkss..",
        "kkkkkkkkkkmmk...",
        "kmmmmmmmmmkmmkk.",
        "kmmmmmmmmmmmmmmk",
        "kmmmmmmmmkmmwwkk",
        ".kmkkkkmk.kwwk..",
        ".kmk..kmk..kk...",
        ".kkk..kkk.......",
      ],
    ),
  },
  // dực long: mào dài, cánh da màu phụ vỗ cạnh đầu
  170: {
    ten: "Tiểu dực long",
    id: "acc_duc_long",
    ve(c) {
      const { S, J, k, phat, cham } = c;
      const h =
        phat > 0
          ? [
              "k..k........",
              "sk.sk..kk...",
              "ssksskkmmk..",
              "ksssskmmkmkk",
              ".ksssmmmmggg",
              "..ksmmmkkkk.",
              "...kwwk.....",
              "....kk......",
            ]
          : [
              "............",
              ".......kk...",
              "...kkkkmmk..",
              "..kssmmmkmkk",
              ".kssssmmmggg",
              "kssskwmkkkk.",
              "sskskkk.....",
              "sk.sk.......",
              "k..k........",
            ];
      const x = canhDau(S, J, k, benBay(J, 1), 12);
      dong(cham, S, moRaNgoai(J, h, x), MAU_PK, x, Math.max(2, J.headAnchor.y - 5 * k), 300);
      return 0;
    },
  },
};
export const PHU_KIEN_42_MAU = {
  167: [0xe07048, 0xc8a878],
  168: [0xe8b050, 0xf0e0c0],
  169: [0x986040, 0xe0c088],
  170: [0x58a070, 0xc87858],
};
export const MA_PHU_KIEN_42 = Object.keys(PHU_KIEN_42);

const DO = { chan: "khong", mau_chan: SUB, tua: SUB };
/** Ngoại hình vũ khí 172-175: `hinh(p)` như `KIEM_LO_3`. */
export const KIEM_LO_42 = {
  // xẻng lật: bản dẹt màu chính có ba khe sẫm, cổ mảnh, tay cầm màu phụ
  172: {
    ten: "Phiên thiết sạn",
    id: "ws_xeng_lat",
    ...DO,
    hinh({ t, s, dai }) {
      if (t < 0 || t > dai) return null;
      const [a, g] = [Math.abs(s), dai - t];
      const n = dai > 13 ? 8 : 6.5;
      if (g > n) return a < 1 ? [g < n + 3 ? MAIN : SUB, s < 0 ? 0 : 2] : null;
      if (a >= (g < 1 ? 3 : g > n - 1.5 ? 2.4 : 3.9)) return null;
      const khe = g > 1.6 && g < n - 2 && (a < 0.6 || (a > 1.6 && a < 2.6));
      return khe ? [GRIP, 3] : [MAIN, s < 0 ? 0 : 1];
    },
  },
  // gậy đánh cầu: cán màu phụ, đầu gậy màu chính chìa một bên, vạch trắng ở mặt đánh
  173: {
    ten: "Kích cầu trượng",
    id: "ws_gay_cau",
    ...DO,
    hinh({ t, s, dai }) {
      if (t < 0 || t > dai) return null;
      const g = dai - t;
      const w = s > 0 ? 6 - Math.max(0, g - 1.5) * 1.1 : 1.4;
      if (g < 4.4 && Math.abs(s) < w)
        return g < (dai > 13 ? 2.2 : 1.2) ? [WHITE, 0] : [MAIN, s > 3 ? 1 : 0];
      return Math.abs(s) < 1 ? [SUB, s < 0 ? 0 : 1] : null;
    },
  },
  // tù và: sừng cong loe dần, hai đai màu phụ, miệng loa sẫm
  174: {
    ten: "Giác hiệu",
    id: "ws_tu_va",
    ...DO,
    hinh({ t, s, dai }) {
      if (t < 0 || t > dai) return null;
      const u = t / dai;
      const d = s + 3.4 * Math.sin(Math.PI * u) - 1.6 * u;
      const w = 1 + u * u * 3;
      if (Math.abs(d) >= w) return null;
      if (dai - t < 1.6) return Math.abs(d) < w - 1 ? [GRIP, 3] : [SUB, 0];
      if (Math.abs(u - 0.35) < 0.05 || Math.abs(u - 0.68) < 0.05) return [SUB, d < 0 ? 0 : 1];
      return [MAIN, d < -w / 6 ? 0 : d < w / 6 ? 1 : 2];
    },
  },
  // trượng trăng khuyết: vành trăng màu chính mở một bên, ngọc trắng ở cổ, cán màu phụ
  175: {
    ten: "Tàn nguyệt trượng",
    id: "ws_trang_khuyet",
    ...DO,
    hinh({ t, s, dai }) {
      if (t < 0 || t > dai) return null;
      const g = dai - t;
      const r = dai > 13 ? 5 : 4.4;
      if (Math.hypot(g - r, s) < r)
        return Math.hypot(g - r + 0.4, s - 2.4) < r - 1.4 ? null : [MAIN, s < -2 ? 0 : 1];
      if (g > 2 * r - 1 && g < 2 * r + 1.4 && Math.abs(s) < 1.8) return [WHITE, s < 0 ? 0 : 1];
      return g > 2 * r && Math.abs(s) < 1 ? [SUB, s < 0 ? 0 : 1] : null;
    },
  },
};
/** Màu thật (chính, phụ). */
export const KIEM_LO_42_MAU = {
  172: [0xa8b0c0, 0x904838],
  173: [0xc04848, 0x707888],
  174: [0xd8c098, 0xc88830],
  175: [0xf0d060, 0x6858a0],
};
export const MA_KIEM_LO_42 = Object.keys(KIEM_LO_42);
