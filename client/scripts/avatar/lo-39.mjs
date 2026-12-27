// Lô ngoại hình ba mươi chín (QUYET_DINH_M3 mục 100.4 + 102.4, #2830): kiểu tóc 173-176, mặt 171-174, phụ kiện 155-158, ngoại hình vũ khí 160-163. CHỜ DUYỆT, CHƯA vào gói game.
// Cùng dạng bảng và bút vẽ với `lo-38.mjs`; món nào người dùng tick thì mới nối vào gói.
import { benBay, canhDau, moRaNgoai } from "./ben-mon.mjs";
import { RAMP } from "./layers.mjs";
import { dong } from "./lo-13.mjs";
import { kieu } from "./lo-14.mjs";
import { conBenChan, KIN, MAU_PK, phu } from "./lo-31.mjs";

const { MAIN, SUB, GOLD, WHITE, GRIP, STEEL } = RAMP;

const SUSHI = [
  "....ssskkksSS....",
  "..sswsskkkswsSS..",
  "..swsswkkkwsswS..",
  "..ssssskkkssssS..",
  "..wwwwwkkkwwwvv..",
  "..wwwwwkkkwwwwv..",
  "...wwwwkkkwwwv...",
  "..hhhhhhhhhhhhh..",
];
const DAU_BO = [
  "...gg.......GG...",
  "...ggwwwwwwwGG...",
  "..kkwwwwwkkkkvv..",
  ".kkwwkwwwkkwkvvv.",
  "..kwwkwwwkkwkvv..",
  "....wwwwwwkkv....",
  "...sssssssssSS...",
  "...sskssssskSS...",
  "....ssssssssS....",
  "..hhhhhhhhhhhhh..",
];
// nhìn sau lưng: gáy trắng còn mảng đen
const DAU_BO_SAU = [
  "...gg.......GG...",
  "...ggwwwwwwwGG...",
  "..kkwwwwwkkkkvv..",
  ".kkwwwwwwkkkkvvv.",
  "..kwwwwwwkkkkvv..",
  "....wwwwwwkkv....",
  "....wwwwwwwvv....",
  "....wwwwwwwvv....",
  "....wwwwwwvvv....",
  "..hhhhhhhhhhhhh..",
];
const KEO_GOI = [
  "......sssss......",
  ".s...sswwssS...S.",
  ".ss.sswwsswwS.SS.",
  ".sssswwsswwsSSSS.",
  ".sssswsswwssSSSS.",
  ".ss.ssswwsswS.SS.",
  ".s...swwsswS...S.",
  "......wsssS......",
  "..hhhhhhhhhhhhh..",
];
const NGUOI_MAY = [
  "........g........",
  "........k........",
  "...sssssssssSS...",
  "...swwwssswwwS...",
  ".ggswkwssswkwSGG.",
  ".ggswwwssswwwSGG.",
  "...sssssssssSS...",
  "...skwkwkwkwkS...",
  "...skwkwkwkwkS...",
  "....sssssssSS....",
  "..hhhhhhhhhhhhh..",
];
const NGUOI_MAY_SAU = [
  "........g........",
  "........k........",
  "...sssssssssSS...",
  "...sssssssssSS...",
  ".ggsssssssssSSGG.",
  ".ggsskkkkkssSSGG.",
  "...sssssssssSS...",
  "...sskkkkkssSS...",
  "...sssssssssSS...",
  "....sssssssSS....",
  "..hhhhhhhhhhhhh..",
];
export const TOC_LO_39 = {
  // miếng sushi: cá màu dây vân trắng, cơm trắng, đai rong biển sẫm
  173: { ten: "thọ ty kế", lien_khoi: true, bop_xa: 0.86, cho: "nu", dai: 2.1, rong: 1.0, mai: "thua", mai_ben: 1.3, ...kieu(SUSHI, -0.72) }, // prettier-ignore
  // đầu bò sữa: sừng vàng, mảng đen một bên mắt, mõm màu dây
  174: { ten: "nhũ ngưu kế", lien_khoi: true, bop_xa: 0.86, cho: "nam", dai: 1.6, rong: 1.0, mai: "vuot", mai_ben: 1.0, ...kieu(DAU_BO, -0.72, DAU_BO_SAU) }, // prettier-ignore
  // viên kẹo gói màu dây sọc trắng xoắn, hai đầu giấy xoè
  175: { ten: "đường quả kế", lien_khoi: true, bop_xa: 0.86, cho: "nu", dai: 2.2, rong: 1.0, mai: "ngoi", mai_ben: 1.4, ...kieu(KEO_GOI, -0.72) }, // prettier-ignore
  // đầu người máy trắng: ăng ten vàng, mắt màu dây viền sẫm, miệng lưới, tai ốc vàng
  176: { ten: "cơ quan kế", lien_khoi: true, bop_xa: 0.86, cho: "nam", dai: 1.7, rong: 1.0, mai: "lech", mai_ben: 1.0, ...kieu(NGUOI_MAY, -0.72, NGUOI_MAY_SAU) }, // prettier-ignore
};
export const MA_TOC_LO_39 = Object.keys(TOC_LO_39).map(Number);

// hàng dưới cùng còn thấy của mặt nạ: mặt 40x52 ngắn hơn một hàng
const cam = (c) => c.my + (c.nua(c.my + 2) > 1 ? 2 : 1);
const du = (a, b) => ((a % b) + b) % b;
/** Khuôn mặt 171-174: cùng trường với `MAT_LO_3`. */
export const MAT_LO_39 = {
  171: {
    ten: "tri võng diện",
    ...KIN,
    // mặt nạ mạng nhện: nền sẫm, tơ trắng toả từ góc trán, các vòng tơ cách đều
    them(c) {
      const a = Math.min(...c.giua) + (c.ngang ? 0 : 0.5);
      phu(c, -4, c.my + 4, (x, v) => {
        // tâm mạng ở góc trán bên trái: ba tia và các vòng cách nhau ba điểm
        const [i, j] = [x - Math.floor(a) + 5, v + 4];
        const to = i === 0 || j === 0 || i === j || du(Math.round(Math.hypot(i, j)), 3) === 0;
        c.cham(x, v, to ? WHITE : GRIP, to ? 0 : 3);
      });
    },
  },
  172: {
    ten: "đản diện",
    ...KIN,
    // mặt nạ trứng ốp la: lòng trắng, lòng đỏ vàng tròn lệch một bên mặt có đốm sáng, mép rán vàng sẫm
    them(c) {
      const a = Math.min(...c.giua) + (c.ngang ? 0 : 0.5);
      const o = c.my / 2 - 0.5;
      const b = a - (c.ngang ? 0 : 2);
      phu(c, -4, c.my + 4, (x, v) => {
        const r = Math.hypot(x - b, v - o);
        if (r < 3.1)
          return c.cham(x, v, v === -1 && x < b && x > b - 2 ? WHITE : GOLD, x > b + 1 ? 1 : 0);
        const mep = v >= cam(c) + (du(x, 3) ? 0 : 1);
        c.cham(x, v, mep ? GOLD : WHITE, mep ? 2 : x > a + 3 ? 1 : 0);
      });
    },
  },
  173: {
    ten: "hải lãng diện",
    ...KIN,
    // mặt nạ sóng biển: nền thép xanh, ba ngọn sóng trắng lượn ngang
    them(c) {
      const a = Math.min(...c.giua) + (c.ngang ? 0 : 0.5);
      phu(c, -4, c.my + 4, (x, v) => {
        const k = du(v + 2 + [0, 1, 2, 2, 1, 0][du(Math.floor(x - a), 6)], 5);
        c.cham(x, v, k ? STEEL : WHITE, k ? (k < 2 ? 3 : 2) : 0);
      });
    },
  },
  174: {
    ten: "tinh dạ diện",
    ...KIN,
    // mặt nạ đêm sao: nền sẫm, ngôi sao vàng bốn cánh giữa trán, sao nhỏ trắng và vàng hai má
    them(c) {
      const a = Math.min(...c.giua) + (c.ngang ? 0 : 0.5);
      phu(c, -4, c.my + 4, (x, v) => {
        const i = Math.abs(x - a);
        const to = (i < 0.8 && v >= -4 && v <= -1) || (i < 2 && v >= -3 && v <= -2);
        const nho = (i > 3 && i < 4 && v === c.my - 1) || (i < 0.8 && v === cam(c));
        const cham = i > 1.9 && i < 3 && v === cam(c) - 1;
        c.cham(x, v, to || nho ? GOLD : cham ? WHITE : GRIP, to || nho || cham ? 0 : 2);
      });
    },
  },
};
export const MA_MAT_LO_39 = Object.keys(MAT_LO_39).map(Number);

/** Phụ kiện 155-158: `ve(c)` như `PHU_KIEN_4`. */
export const PHU_KIEN_39 = {
  // trâu con sừng trắng cong, mõm màu phụ
  155: {
    ten: "Tiểu thuỷ ngưu",
    id: "acc_trau_con",
    ve: conBenChan(
      [
        "....k.......k...",
        "...kwk.....kwk..",
        "...kwwkkkkkwwk..",
        "....kwwwmwwwk...",
        ".kkkkkkmmmkkk...",
        "kmmmmkkmkmkmk...",
        "kmmmmmkmmmmmk...",
        "kkmmmmmksssk....",
        "k.kmmmmksksk....",
        "..kmmmmmkkk.....",
        "..kmkkkmk.......",
        "..kkk..kkk......",
      ],
      [
        "................",
        "....k.......k...",
        "...kwk.....kwk..",
        "...kwwkkkkkwwk..",
        ".kkkkwwwmwwwk...",
        "kmmmmkkmmmkkk...",
        "kmmmmkkmkmkmk...",
        "kkmmmmkmmmmmk...",
        "k.kmmmmksssk....",
        "..kmmmmksksk....",
        "...kmkkmkkk.....",
        "...kkkkkk.......",
      ],
    ),
  },
  // gấu mèo đuôi khoang, mặt nạ màu phụ quanh mắt
  156: {
    ten: "Tiểu hoán hùng",
    id: "acc_gau_meo",
    ve: conBenChan(
      [
        ".........kk...kk",
        ".kkk.....kmkkkmk",
        "kmmmk....kmmmmmk",
        "kSSSk....kSSSSSk",
        "kmmmkkkkkkSwSwSk",
        "kSSSmmmmmkmwkwmk",
        ".kmmmmmmmmkwwwk.",
        "..kmmmmmmmmkkk..",
        "..kmkkmkkmmk....",
        "..kkkkkk.kkk....",
      ],
      [
        "................",
        ".kkk.....kk...kk",
        "kmmmk....kmkkkmk",
        "kSSSk....kmmmmmk",
        "kmmmk....kSSSSSk",
        "kSSSmkkkkkSwSwSk",
        ".kmmmmmmmkmwkwmk",
        "..kmmmmmmmkwwwk.",
        "...kmkkmkmmkkk..",
        "...kkkkkkkkk....",
      ],
    ),
  },
  // tê tê vảy xen hai màu, đuôi dài, mõm nhọn
  157: {
    ten: "Tiểu xuyên sơn giáp",
    id: "acc_te_te",
    ve: conBenChan(
      [
        "......kkkkk.....",
        "....kksmsmskk...",
        "...kmsmsmsmsmk..",
        "..kmsmsmsmsmmmkk",
        ".kmsmsmsmsmmkmmk",
        "kmsmskknkkknkkk.",
        "ksmkk.knk.knk...",
        ".kkk..kkk.kkk...",
      ],
      [
        "................",
        "......kkkkk.....",
        "....kksmsmskk...",
        "...kmsmsmsmsmk..",
        "..kmsmsmsmsmmmkk",
        "kkmsmsmsmsmmkmmk",
        "kmsmskknkknkkkk.",
        ".kkkk.kkkkkk....",
      ],
    ),
  },
  // quạ con mỏ vàng vỗ cánh cạnh đầu
  158: {
    ten: "Tiểu ô nha",
    id: "acc_qua_con",
    ve(c) {
      const { S, J, k, phat, cham } = c;
      const h =
        phat > 0
          ? [
              "..kk........",
              ".knnk.......",
              ".knnnk.kkk..",
              "..knnnkmmmk.",
              "kkknnnmmwmgg",
              "kmmnnnnmmmg.",
              ".kkknnnnmk..",
              "....kkkkk...",
              "............",
            ]
          : [
              "............",
              "............",
              ".......kkk..",
              "......kmmmk.",
              "kkkkkkmmwmgg",
              "kmmmmnnmmmg.",
              ".kknnnnnmk..",
              "..knnnnkk...",
              "..kkkkk.....",
            ];
      const x = canhDau(S, J, k, benBay(J, 1), 12);
      dong(cham, S, moRaNgoai(J, h, x), MAU_PK, x, Math.max(2, J.headAnchor.y - 5 * k), 300);
      return 0;
    },
  },
};
export const PHU_KIEN_39_MAU = {
  155: [0x68687c, 0xd8a090],
  156: [0xa89c94, 0x4c3c48],
  157: [0xd8a860, 0x986030],
  158: [0x505078, 0xe0a030],
};
export const MA_PHU_KIEN_39 = Object.keys(PHU_KIEN_39);

const DO = { chan: "khong", mau_chan: SUB, tua: SUB };
/** Ngoại hình vũ khí 160-163: `hinh(p)` như `KIEM_LO_3`. */
export const KIEM_LO_39 = {
  // chìa khoá: vòng tròn rỗng phía tay, thân thẳng, hai răng ở đầu một bên (thân ngắn thì chỉ còn răng ngoài, răng trong dính vào vòng)
  160: {
    ten: "Kim thược",
    id: "ws_chia_khoa",
    ...DO,
    hinh({ t, s, dai }) {
      if (t < 0 || t > dai) return null;
      const r = Math.hypot(t - 3, s);
      if (r < 3.7 && t < 6) return r > 1.3 ? [MAIN, s < 0 ? 0 : 1] : null;
      if (Math.abs(s) < 1.5) return [MAIN, s < 0 ? 0 : 1];
      const g = dai - t;
      return s > 0 && s < 5.2 && (g < 2.6 || (dai > 13 && g > 4.4 && g < 7)) ? [MAIN, 0] : null;
    },
  },
  // mái chèo: cán màu phụ, bản chèo dẹt bo tròn có sống giữa
  161: {
    ten: "Mộc tưởng",
    id: "ws_mai_cheo",
    ...DO,
    hinh({ t, s, dai }) {
      if (t < 0 || t > dai) return null;
      const a = Math.abs(s);
      const g = (t - dai * 0.3) / (dai * 0.7);
      if (g < 0) return a < 1.5 ? [SUB, s < 0 ? 0 : 1] : null;
      const w = g < 0.4 ? 1.5 + g * 4.6 : g > 0.8 ? 3.4 - (g - 0.8) * 8 : 3.4;
      if (a > w) return null;
      return a < 0.6 && g < 0.6 ? [SUB, 1] : [MAIN, s < 0 ? 0 : 1];
    },
  },
  // bông hồng: cành màu chính một lá, hoa màu phụ cánh cuộn
  162: {
    ten: "Mân côi",
    id: "ws_hoa_hong",
    ...DO,
    hinh({ t, s, dai }) {
      if (t < 0 || t > dai) return null;
      const a = Math.abs(s);
      const g = t - (dai - 6.6);
      // hoa nhìn nghiêng: đài hẹp phía cành, cánh nở rộng dần, chụm lại ở mép trên, lõi cuộn sẫm
      if (g >= 0) {
        if (a > Math.min(4.4, 2 + g * 0.9) - (g > 5.4 ? 1.2 : 0)) return null;
        const cuon = (a < 0.6 && g > 3) || Math.abs(g - 2.4 - a * 0.9) < 0.5;
        return [SUB, cuon ? 2 : s < 0 ? 0 : 1];
      }
      if (a < 1.4) return [MAIN, s < 0 ? 0 : 1];
      const la = Math.hypot((t - dai * 0.16) * 0.9, (s - 2.9) * 0.7);
      return la < 1.5 ? [MAIN, 0] : null;
    },
  },
  // nam châm chữ U: thân màu chính, hai đầu cực trắng
  163: {
    ten: "Từ thạch",
    id: "ws_nam_cham",
    ...DO,
    hinh({ t, s, dai }) {
      if (t < 0 || t > dai) return null;
      const a = Math.abs(s);
      if (a > 5 || a > 2.4 + t * 1.1) return null;
      if (t > 4.4 && a < 2) return null;
      return t > dai * 0.74
        ? [WHITE, s < 0 ? 0 : 1]
        : [MAIN, s < -3.4 || (s > 0 && s < 3.4) ? 0 : 1];
    },
  },
};
/** Màu thật (chính, phụ). */
export const KIEM_LO_39_MAU = {
  160: [0xf0c040, 0x986020],
  161: [0xd8a060, 0x885030],
  162: [0x50a050, 0xe03850],
  163: [0xe04040, 0x808090],
};
export const MA_KIEM_LO_39 = Object.keys(KIEM_LO_39);
