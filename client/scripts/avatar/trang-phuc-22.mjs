// Trang phục đợt hai mươi hai (QUYET_DINH_M3 mục 100.4 + 102.4, #2831): y phục 103-106, mũ 70-72, áo choàng 45-46. CHỜ DUYỆT, CHƯA vào gói game. Không có hài: khuôn hài mới (HM-01, 02) còn chờ duyệt.
// Cùng dạng bảng và cùng dải màu quy ước với `trang-phuc-21.mjs`; món nào người dùng tick thì mới nối vào gói.
import { RAMP } from "./layers.mjs";
import { dongNho } from "./trang-phuc-13.mjs";
import { tranh } from "./trang-phuc-14.mjs";
import { B, hinhVat } from "./trang-phuc-15.mjs";
import { gan } from "./trang-phuc-17.mjs";
import { du, vat, vatNu } from "./trang-phuc-2.mjs";

const { GRIP, MAIN, SUB, WHITE } = RAMP;
const TAY = {
  nam: { sleeve: { len: 0.92, flare: 2 }, skirt: vat(2.2) },
  nu: { sleeve: { len: 0.94, flare: 2.6 }, skirt: vatNu(3) },
};

export const OUTFITS_TP22 = {
  // cá ngựa mõm dài, bụng khía, đuôi cuộn
  103: {
    ten: "Hải mã bào",
    id: "outfit_ca_ngua",
    cho: "chung",
    collar: "cheo",
    belt: true,
    chua_mep: true,
    hem: true,
    cuff: true,
    ...TAY,
    ve: hinhVat(
      [
        ".....g.g.....",
        "....sssss....",
        "....sskssg...",
        "sssssssss....",
        "S.SSSssssg...",
        ".....ssss....",
        "....ggssSggg.",
        "....gGssSgG..",
        "....ggssSg...",
        ".....gssS....",
        "......ssS....",
        "..sss..sS....",
        "..s.sssS.....",
      ],
      2,
    ),
  },
  // kẹo que xoắn ốc hai màu, thắt nơ
  104: {
    ten: "Đường quả quần",
    id: "outfit_keo_que",
    cho: "nu",
    collar: "tim",
    belt: true,
    chua_mep: true,
    hem: true,
    cuff: true,
    ...TAY,
    ve: hinhVat(
      [
        "....sssss....",
        "..sswwwwwss..",
        "..swwssswwS..",
        ".swwswwwswwS.",
        ".swswwswwswS.",
        ".swswswwswwS.",
        ".swwswwswwsS.",
        "..swwsswwsS..",
        "..SswwwwsSS..",
        "....SSSSS....",
        "...gg.k.gg...",
        "...gggkggg...",
        "......k......",
      ],
      1,
      0,
      1,
    ),
  },
  // đầu ngựa vằn nhìn thẳng, bờm dựng, mõm sẫm
  105: {
    ten: "Ban mã bào",
    id: "outfit_ngua_van",
    cho: "nam",
    collar: "cheo",
    belt: true,
    chua_mep: true,
    hem: true,
    cuff: true,
    ...TAY,
    ve: hinhVat(
      [
        "..kk..k..kk..",
        ".kwwk.k.kwwk.",
        ".kwwkkkkkwwk.",
        "..kwwkkkwwk..",
        "..kkwwkwwkk..",
        "..wwwwkwwww..",
        "..wkkwwwkkw..",
        "..wkkwwwkkw..",
        "..kkwwwwwkk..",
        "...wwwwwww...",
        "...kkkkkkk...",
        "...kwkkkwk...",
        "....kkkkk....",
      ],
      2,
    ),
  },
  // rùa biển nhìn từ trên: mai vân ô, bốn vây xoè
  106: {
    ten: "Hải quy bào",
    id: "outfit_rua_bien",
    cho: "chung",
    collar: "cheo",
    belt: true,
    chua_mep: true,
    hem: false,
    cuff: true,
    ...TAY,
    ve: hinhVat(
      [
        ".....sss.....",
        ".....kSk.....",
        "ss...sss...ss",
        "sSs.bbbbb.sSs",
        ".sSbggbggbSs.",
        "..sbggbggbs..",
        "..bbbbbbbbb..",
        "..bgGbgbGgb..",
        "..bgGbgbGgb..",
        "...bbbbbbb...",
        "..ssbGgGbss..",
        ".sS..bbb..Ss.",
        "......s......",
      ],
      2,
    ),
  },
};
/** Màu gốc (chính, phụ) khi chưa nhuộm. */
export const OUTFITS_TP22_MAU = {
  103: [0x2c7c9c, 0xf08858],
  104: [0xd4ecf0, 0xf05890],
  105: [0xb0503c, 0xe8b050],
  106: [0x3468a8, 0x70c070],
};

export const MU_TP22 = {
  // chậu đất nung mọc bông hoa cúc có hai lá
  70: {
    ten: "Mũ chậu hoa",
    id: "hat_chau_hoa",
    cho: "nu",
    ve({ L, R, T, cx, Y, khoi, nho }) {
      khoi(-1.4, -0.62, (t) => R * (1.12 - 0.14 * t), SUB, 50, 5);
      khoi(-1.5, -1.24, () => R * 1.24, SUB, 52, 6);
      const c = Math.round(cx);
      const y0 = Y(-1.5);
      gan(L, T, ["MM...MM", ".MM.MM.", "..MMM.."], c - 4, y0 - 3, 49, 4);
      dongNho(nho, [".ww.ww.", "wwwwwww", ".wgggw.", "wwgggww", ".wwwww.", "..w.w.."], B, c - 4, Math.max(1, y0 - 8)); // prettier-ignore
      for (let x = 1; x < L.w - 1; x++) if (L.at(x, Y(-1.2)) === SUB) nho.push([x, Y(-1.2), SUB, 2]); // prettier-ignore
    },
  },
  // nửa vỏ trứng nứt răng cưa úp trên đầu, đốm màu
  71: {
    ten: "Mũ vỏ trứng",
    id: "hat_vo_trung",
    cho: "chung",
    ve({ L, R, cx, Y, khoi, nho }) {
      khoi(-2.06, -0.72, (t) => R * 1.16 * Math.sqrt(Math.min(1, 0.12 + t * 1.6)), WHITE, 50, 5);
      const c = Math.round(cx);
      const day = Y(-0.72);
      for (let y = 1; y <= day; y++)
        for (let x = 1; x < L.w - 1; x++) {
          if (L.at(x, y) !== WHITE) continue;
          const i = x - c;
          // mép vỡ răng cưa: chỗ hở lộ lớp trong sẫm màu
          const rang = Math.abs(du(i, 6) - 3);
          if (day - y < rang) nho.push([x, y, day - y === rang - 1 ? GRIP : SUB, day - y === rang - 1 ? 3 : 1]); // prettier-ignore
          else if (Math.abs(i) < R * 0.8 && Math.hypot(du(i + (Math.floor((y + 30) / 5) % 2) * 4, 8) - 4, du(y, 5) - 2) < 1.3) nho.push([x, y, MAIN, 0]); // prettier-ignore
        }
    },
  },
  // xương rồng: thân khía, hai nhánh cong, bông hoa trên chóp
  72: {
    ten: "Mũ xương rồng",
    id: "hat_xuong_rong",
    cho: "nam",
    ve({ L, R, T, cx, Y, khoi, nho }) {
      khoi(-2.2, -0.76, (t) => R * 0.98 * Math.sqrt(Math.min(1, 0.2 + t * 2.4)), MAIN, 50, 5);
      const c = Math.round(cx);
      const v = Math.round(R * 0.98);
      const y0 = Y(-1.7);
      gan(L, T, ["MM..", "MM..", "MM..", "MMMM", ".MMM"], c - v - 3, y0 - 1, 53, 5);
      gan(L, T, ["..MM", "..MM", "MMMM", "MMM."], c + v - 1, y0 + 1, 53, 5);
      for (let y = 1; y <= Y(-0.76); y++)
        for (let x = 1; x < L.w - 1; x++) {
          if (L.at(x, y) !== MAIN) continue;
          const i = x - c;
          if (Math.abs(i) < v - 1 && du(i, 4) === 1) nho.push([x, y, MAIN, 3]);
          else if (du(i, 4) === 3 && du(y + (i > 0 ? 1 : 0), 3) === 0) nho.push([x, y, WHITE, 0]);
        }
      dongNho(nho, [".s.s.", "ssgss", ".sss."], B, c - 3, Y(-2.2) - 1);
    },
  },
};
export const MU_TP22_MAU = {
  70: [0x58a850, 0xc87048],
  71: [0x58b4d8, 0xb8a890],
  72: [0x4c9c54, 0xf07098],
};

export const CHOANG_TP22 = {
  // trái tim đỏ có đôi cánh trắng (hình gói trong 15 hàng dưới)
  45: {
    ten: "Dực tâm phi phong",
    id: "cloak_tim_canh",
    cho: "nu",
    dai: 0.04,
    xoe: 5.4,
    co: "dung",
    khoet: () => 0,
    ve: tranh(
      [
        ".ww..........ww.",
        "wwww........wwww",
        "wwwww.ss.ss.wwwv",
        "vwwwwsssssssswvv",
        "wvwwswwssssSswvv",
        "wwvwswsssssSSvvv",
        ".wwvsssssssSSvv.",
        ".vwwsssssssSSvv.",
        "..vwvsssssSSvv..",
        "...vw.sssSS.v...",
        ".......sSS......",
        "........S.......",
        "................",
        "....g......g....",
      ],
      8,
      (_y0, _cao, day) => day - 16,
      (_a, b, cao) => [MAIN, b < cao * 0.35 ? 3 : 2],
    ),
  },
  // khiên tròn viền vàng, hai kiếm bắt chéo sau khiên
  46: {
    ten: "Thuẫn kiếm phi phong",
    id: "cloak_khien_kiem",
    cho: "nam",
    dai: 0.04,
    xoe: 5.7,
    co: "dung",
    khoet: () => 0,
    ve: tranh(
      [
        "ww............ww",
        "www..........www",
        ".www........wwv.",
        "..www.gggg.wwv..",
        "...wwggssggwv...",
        "....ggssssgG....",
        "....gssggssG....",
        "....gsggggsG....",
        "....gssggsSG....",
        "....ggssssGG....",
        "..g..ggssGG..g..",
        "..gggwgGGGvggg..",
        "...ggv....vgg...",
        "..kk.gg..gg.kk..",
        ".kk..........kk.",
      ],
      8,
      (_y0, _cao, day) => day - 16,
      (_a, b, cao) => [MAIN, b < cao * 0.35 ? 3 : 2],
    ),
  },
};
export const CHOANG_TP22_MAU = { 45: [0x7c4c90, 0xe83850], 46: [0x3c4450, 0xc03838] };

export const MA_OUTFIT_TP22 = Object.keys(OUTFITS_TP22);
export const MA_MU_TP22 = Object.keys(MU_TP22);
export const MA_CHOANG_TP22 = Object.keys(CHOANG_TP22);
