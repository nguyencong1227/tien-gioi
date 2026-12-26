// Trang phục đợt mười chín (QUYET_DINH_M3 mục 100.4 + 102.4, #2831): y phục 91-94, mũ 61-63, áo choàng 39-40. CHỜ DUYỆT, CHƯA vào gói game. Không có hài: khuôn hài mới (HM-01, 02) còn chờ duyệt.
// Cùng dạng bảng và cùng dải màu quy ước với `trang-phuc-18.mjs`; món nào người dùng tick thì mới nối vào gói.
import { RAMP } from "./layers.mjs";
import { dongNho } from "./trang-phuc-13.mjs";
import { tranh } from "./trang-phuc-14.mjs";
import { B, hinhVat } from "./trang-phuc-15.mjs";
import { gan } from "./trang-phuc-17.mjs";
import { du, vat, vatNu } from "./trang-phuc-2.mjs";

const { GRIP, MAIN, SUB, WHITE } = RAMP;

export const OUTFITS_TP19 = {
  // ốc sên bò sang phải, vỏ xoắn viền sẫm
  91: {
    ten: "Oa ngưu bào",
    id: "outfit_oc_sen",
    cho: "chung",
    collar: "cheo",
    belt: true,
    chua_mep: true,
    hem: false,
    cuff: true,
    nam: { sleeve: { len: 0.92, flare: 2 }, skirt: vat(2.2) },
    nu: { sleeve: { len: 0.94, flare: 2.6 }, skirt: vatNu(3) },
    ve: hinhVat(
      [
        ".........k..k",
        "...ssss...k.k",
        "..skkkks..ggg",
        ".sksssSks.gkg",
        ".skskkSks.ggg",
        ".skskSSkSggg.",
        ".sSkkkkSSggg.",
        "..SSSSSSgggG.",
        ".gggggggggG..",
        "gggggggggG...",
      ],
      2,
    ),
  },
  // chùm nho nhọn dưới, hai lá sẫm
  92: {
    ten: "Bồ đào quần",
    id: "outfit_nho",
    cho: "nu",
    collar: "tim",
    belt: true,
    chua_mep: true,
    hem: false,
    cuff: true,
    nam: { sleeve: { len: 0.92, flare: 2 }, skirt: vat(2.2) },
    nu: { sleeve: { len: 0.94, flare: 2.6 }, skirt: vatNu(3) },
    ve: hinhVat(
      [
        "......kk.....",
        "...dd.k.ddd..",
        "..dddddddddd.",
        "...ddd.d.dd..",
        ".wsDssDwsDss.",
        ".ssDssDssDss.",
        "..DssDwsDssD.",
        "...ssDssDss..",
        "...DwsDssD...",
        "....ssDss....",
        ".....ssD.....",
        ".....ss......",
      ],
      2,
    ),
  },
  // cối xay gió bốn cánh
  93: {
    ten: "Phong xa bào",
    id: "outfit_coi_xay",
    cho: "chung",
    collar: "cheo",
    belt: true,
    chua_mep: true,
    hem: true,
    cuff: false,
    nam: { sleeve: { len: 0.92, flare: 2 }, skirt: vat(2.2) },
    nu: { sleeve: { len: 0.94, flare: 2.6 }, skirt: vatNu(3) },
    ve: hinhVat(
      [
        "gg.........gg",
        "ggg.......ggg",
        ".gGg.sss.gGg.",
        "..gGgsssgGg..",
        "...gGkkkGg...",
        "....gkgkg....",
        "...gGkkkGg...",
        "..gGgwwwgGg..",
        ".gGg.wkw.gGg.",
        "ggg..www..ggg",
        "gg..wwwww..gg",
        "....wwkwW....",
        "...wwwkwWW...",
      ],
      2,
    ),
  },
  // đầu hươu nhìn thẳng, gạc vàng
  94: {
    ten: "Lộc giác bào",
    id: "outfit_huou",
    cho: "nam",
    collar: "cheo",
    belt: true,
    chua_mep: true,
    hem: true,
    cuff: true,
    nam: { sleeve: { len: 0.92, flare: 2 }, skirt: vat(2.2) },
    nu: { sleeve: { len: 0.94, flare: 2.6 }, skirt: vatNu(3) },
    ve: hinhVat(
      [
        "g..g.....g..g",
        "gg.gg...gg.gg",
        ".ggg.....ggg.",
        "...gg...gg...",
        ".ss.gsssg.ss.",
        "..sssssssss..",
        "...sssssss...",
        "...skssSkS...",
        "....sssSS....",
        "....sssSS....",
        ".....wwW.....",
        ".....kkk.....",
        "......W......",
      ],
      2,
    ),
  },
};
/** Màu gốc (chính, phụ) khi chưa nhuộm. */
export const OUTFITS_TP19_MAU = {
  91: [0x6c9c5c, 0xb8604c],
  92: [0xc0cc90, 0x8c4cb8],
  93: [0x4c88b0, 0xd86848],
  94: [0x3c6854, 0xc08450],
};

export const MU_TP19 = {
  // trứng ốp la: lòng trắng mỏng loang rộng, mép cháy cạnh, lòng đỏ tròn nhô trên đỉnh
  61: {
    ten: "Mũ trứng ốp la",
    id: "hat_op_la",
    cho: "nu",
    ve({ L, R, cx, Y, khoi, nho }) {
      khoi(-1.44, -0.76, (t) => R * 1.32 * Math.sqrt(Math.min(1, 0.45 + t * 2.2)), WHITE, 50, 5);
      const c = Math.round(cx);
      const day = Y(-0.76);
      // mép dưới cháy cạnh lượn sóng
      for (let x = 1; x < L.w - 1; x++)
        for (let y = day - 1; y <= day; y++)
          if (L.at(x, y) === WHITE && y >= day - [0, 0, 1, 1, 0][du(x - c, 5)]) nho.push([x, y, SUB, 0]); // prettier-ignore
      dongNho(
        nho,
        ["..mmmm..", ".mwwmmm.", "mmwmmmmM", "mmmmmmMM", ".mmmmMM."],
        B,
        c - 4,
        Y(-1.44) - 2,
      );
    },
  },
  // nửa quả dưa hấu úp ngược: vỏ sọc, vành cùi trắng rồi ruột đỏ
  62: {
    ten: "Mũ dưa hấu",
    id: "hat_dua_hau",
    cho: "chung",
    ve({ L, R, cx, Y, khoi, nho }) {
      khoi(-1.86, -0.74, (t) => R * 1.14 * Math.sqrt(Math.min(1, 0.3 + t * 1.7)), MAIN, 50, 5);
      const c = Math.round(cx);
      const [t0, day] = [Y(-1.86), Y(-0.74)];
      for (let y = t0; y <= day; y++)
        for (let x = 1; x < L.w - 1; x++) {
          if (L.at(x, y) !== MAIN) continue;
          const i = x - c;
          if (y === day) nho.push([x, y, ...(du(i, 4) === 1 ? [GRIP, 3] : [SUB, 0])]);
          else if (y === day - 1) nho.push([x, y, WHITE, 0]);
          // sọc toả từ cuống, càng xuống càng xa nhau, mép gợn
          else {
            const u = i / (0.45 + (0.55 * (y - t0)) / (day - t0)) + (y % 2 ? 0.7 : 0);
            if (du(Math.round(u), 5) < 2) nho.push([x, y, MAIN, 3]);
          }
        }
      dongNho(nho, ["k.", "kk"], B, c - 1, t0 - 1);
    },
  },
  // nhím con: gai dựng tua tủa, mặt sáng phía trước
  63: {
    ten: "Mũ nhím",
    id: "hat_nhim",
    cho: "nam",
    ve({ L, R, T, cx, ngang, sau, Y, khoi, nho }) {
      khoi(-1.8, -0.76, (t) => R * 1.1 * Math.sqrt(Math.min(1, 0.42 + t * 1.6)), MAIN, 50, 5);
      const c = Math.round(cx);
      const v = Math.round(R);
      const t0 = Y(-1.8);
      // gai chìa ra khỏi viền
      for (const [x, y, h] of [
        [c - 5, t0 - 1, ["m..", "Mm."]],
        [c - 2, t0 - 2, [".m.", ".mM"]],
        [c + 1, t0 - 2, [".m.", ".mM"]],
        [c + 4, t0 - 1, [".m", "mM"]],
        [c - v - 3, t0 + 3, ["mm.", ".Mm"]],
        [c - v - 2, t0 + 6, ["mm", ".M"]],
        ...(ngang ? [] : [[c + v, t0 + 3, [".mm", "mM."]], [c + v, t0 + 6, ["mm", "M."]]]), // prettier-ignore
      ])
        gan(L, T, h, x, y, 53, 5.6);
      for (let y = t0; y <= Y(-0.76); y++)
        for (let x = 1; x < L.w - 1; x++)
          if (L.at(x, y) === MAIN) {
            const q = du(x - c + (du(y, 4) < 2 ? 0 : 2), 4);
            if (q === 0) nho.push([x, y, MAIN, 3]);
            else if (q === 1 && du(y, 4) === 0) nho.push([x, y, SUB, 0]);
          }
      if (sau) return;
      if (ngang) dongNho(nho, [".sss.", "ssks.", "ssssk", "ssss."], B, c + v - 4, Y(-1.36));
      else dongNho(nho, ["..ssss..", ".ssssss.", "ssksskss", "ssskksss", ".ssssss."], B, c - 4, Y(-1.42)); // prettier-ignore
    },
  },
};
export const MU_TP19_MAU = {
  61: [0xf8b830, 0xd8a060],
  62: [0x58b058, 0xe84c58],
  63: [0x80583c, 0xf0d0a0],
};

export const CHOANG_TP19 = {
  // sao băng vàng kéo đuôi sáng chéo trời đêm (hình gói trong 13 hàng dưới, trên nữa là tóc dài che)
  39: {
    ten: "Lưu tinh phi phong",
    id: "cloak_luu_tinh",
    cho: "nu",
    dai: 0.04,
    xoe: 5.4,
    co: "dung",
    khoet: () => 0,
    ve: tranh(
      [
        "..............ss",
        "...........sssws",
        ".w.......ssswws.",
        ".......sssswws..",
        "....g..sswwwss..",
        "....g.sswwwss...",
        "...ggGsswws.....",
        "gggggGGGws......",
        ".gggggGGs.......",
        "..ggggGs........",
        "..gggGGG.....w..",
        ".ggG..gGG.......",
        ".g......G.......",
      ],
      8,
      (_y0, _cao, day) => day - 15,
      (a, b, cao) => (du(a * 5 + b * 7, 47) === 0 ? [WHITE, 2] : [MAIN, b < cao * 0.35 ? 3 : 2]), // prettier-ignore
    ),
  },
  // mỏ neo vàng quấn dây trên sóng
  40: {
    ten: "Thiết miêu phi phong",
    id: "cloak_mo_neo",
    cho: "nam",
    dai: 0.04,
    xoe: 5.2,
    co: "dung",
    khoet: () => 0,
    ve: tranh(
      [
        "......gggG......",
        "......g..G......",
        "......gggG......",
        "...gggggGGGGG...",
        ".......gG.ss....",
        ".g.....sss....g.",
        "ggg.sssgG....ggG",
        ".gg..ssgG....gG.",
        ".ggg...sss..ggG.",
        "..gggg.gG.gggG..",
        "....gggggGGG....",
        "w..w..gggG.w...w",
        "wwwww.wgGw.wwwww",
      ],
      8,
      (_y0, _cao, day) => day - 14,
      (_a, b, cao) => [MAIN, b < cao * 0.35 ? 3 : 2],
    ),
  },
};
export const CHOANG_TP19_MAU = { 39: [0x3c3884, 0xf898b8], 40: [0x2c4c80, 0xe0a878] };

export const MA_OUTFIT_TP19 = Object.keys(OUTFITS_TP19);
export const MA_MU_TP19 = Object.keys(MU_TP19);
export const MA_CHOANG_TP19 = Object.keys(CHOANG_TP19);
