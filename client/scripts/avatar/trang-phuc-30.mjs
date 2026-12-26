// Trang phục đợt ba mươi (QUYET_DINH_M3 mục 100.4 + 102.4, #2831): y phục 135-138, mũ 94-96, áo choàng 61-62. CHỜ DUYỆT, CHƯA vào gói game. Không có hài: khuôn hài mới (HM-01, 02) còn chờ duyệt.
// Cùng dạng bảng và cùng dải màu quy ước với `trang-phuc-29.mjs`; món nào người dùng tick thì mới nối vào gói.
import { RAMP } from "./layers.mjs";
import { dongNho } from "./trang-phuc-13.mjs";
import { tranh } from "./trang-phuc-14.mjs";
import { B, hinhVat } from "./trang-phuc-15.mjs";
import { gan } from "./trang-phuc-17.mjs";
import { vat, vatNu } from "./trang-phuc-2.mjs";

const { MAIN, SUB, WHITE, GOLD } = RAMP;
const TAY = {
  nam: { sleeve: { len: 0.92, flare: 2 }, skirt: vat(2.2) },
  nu: { sleeve: { len: 0.94, flare: 2.6 }, skirt: vatNu(3) },
};
const AO = { collar: "cheo", belt: true, chua_mep: true, hem: true, cuff: true, ...TAY };

export const OUTFITS_TP30 = {
  // bánh chưng: khối vuông gói lá xanh, hai lạt dọc hai lạt ngang, nút lạt trên đỉnh
  135: {
    ten: "Chưng bính bào",
    id: "outfit_banh_chung",
    cho: "chung",
    ...AO,
    ve: hinhVat(
      [
        "....gg.gG....",
        ".....gGG.....",
        ".sssgsssgssS.",
        ".ssSgsssgsSS.",
        ".sSsgssSgSsD.",
        ".ggggggggggG.",
        ".sssgssSgssD.",
        ".ssSgsSsgsSD.",
        ".sSsgSssgSsD.",
        ".ggggggggggG.",
        ".ssSgssSgsSD.",
        ".sSSgSSSgSSD.",
        ".SDDgDDDgDDD.",
      ],
      2,
    ),
  },
  // nhân sâm hoá hình: củ vàng có mắt, hai tay hai chân rễ, chùm lá trên đầu
  136: {
    ten: "Nhân sâm bào",
    id: "outfit_nhan_sam",
    cho: "chung",
    ...AO,
    ve: hinhVat(
      [
        "..ss..s..SS..",
        ".ssssssSSSSS.",
        "..SS.sSD.DD..",
        "......S......",
        "....ggggG....",
        "...ggggggG...",
        "...gkgggkG...",
        "...gggkggG...",
        "g...ggggG...G",
        "ggggggggGGGGG",
        "...gGgggGG...",
        "...ggggGGG...",
        "..ggG...GGG..",
        ".gG.......GG.",
      ],
      1,
    ),
  },
  // quả ớt lớn: thân đỏ cong, chót nhọn, mũ cuống nâu, cuống vàng
  137: {
    ten: "Hồng tiêu quần",
    id: "outfit_qua_ot",
    cho: "nu",
    ...AO,
    ve: hinhVat(
      [
        ".........gG..",
        "........gG...",
        ".....bbgGbb..",
        ".....bbbbbb..",
        ".....ssSSSD..",
        "....swsSSSD..",
        "....swsSSDD..",
        "....swSSSD...",
        "...sswSSSD...",
        "...ssSSSD....",
        "..ssSSSD.....",
        "sssSSDD......",
        ".SSDD........",
      ],
      4,
    ),
  },
  // kiếm cắm trong đá: chuôi vàng, lưỡi trắng, tảng đá nứt màu phụ
  138: {
    ten: "Thạch kiếm bào",
    id: "outfit_thach_kiem",
    cho: "nam",
    ...AO,
    ve: hinhVat(
      [
        "......g......",
        ".....gGg.....",
        "......b......",
        "......b......",
        "..ggggggGGG..",
        "..G..wwv..G..",
        ".....wwv.....",
        ".....wwv.....",
        ".....wwv.....",
        "...kkwwvkk...",
        "..kssskSSSk..",
        ".kssSSkSSDDk.",
        ".ksSSSSSDDDk.",
        "..kkkkkkkkk..",
      ],
      1,
    ),
  },
};
/** Màu gốc (chính, phụ) khi chưa nhuộm. */
export const OUTFITS_TP30_MAU = {
  135: [0x8c3038, 0x48a050],
  136: [0x2c4c5c, 0x58b858],
  137: [0x48386c, 0xe84438],
  138: [0x34406c, 0x98a4b4],
};

export const MU_TP30 = {
  // ốc sên: vỏ tròn có đường xoắn ngự trên đầu, thân mềm ôm quanh trán, hai cuống mắt
  94: {
    ten: "Mũ ốc sên",
    id: "hat_oc_sen",
    cho: "chung",
    ve({ L, R, T, cx, ngang, sau, Y, khoi, nho }) {
      khoi(-1.08, -0.74, () => R * 1.14, SUB, 50, 6);
      khoi(-2.1, -1.08, (t) => R * 0.98 * Math.sin((Math.PI / 2) * Math.min(1, 0.45 + t * 1.1)), MAIN, 52, 5); // prettier-ignore
      const c = Math.round(cx);
      dongNho(nho, [".dddd.", "d....d", "d.dd.d", "d.d..d", "d.dddd"], B, c - 3, Y(-2.1) + 1);
      if (sau) return;
      const mat = (x, lat) =>
        gan(L, T, ["wk.", "ww.", ".ss", ".sS", "..S"], x, Y(-1.08) - 5, 51, 6.6, lat);
      if (ngang) mat(c + Math.round(R * 0.75), true);
      else {
        mat(c - Math.round(R) - 3, false);
        mat(c + Math.round(R), true);
      }
    },
  },
  // mũ trụ sừng bò: chỏm thép, sống và vành vàng, hai sừng trắng cong lên
  95: {
    ten: "Mũ trụ sừng bò",
    id: "hat_sung_bo",
    cho: "nam",
    ve({ L, R, T, cx, ngang, sau, Y, khoi, nho }) {
      khoi(-1.92, -0.96, (t) => R * (0.5 + 0.58 * Math.sin((Math.PI / 2) * Math.min(1, t * 1.4))), MAIN, 52, 5); // prettier-ignore
      khoi(-1.0, -0.74, () => R * 1.14, GOLD, 50, 6);
      const c = Math.round(cx);
      const y = Y(-1.2);
      if (ngang)
        gan(L, T, ["w....", "ww...", "wwW..", ".wwW.", ".wwWW", "..wWW"], c - 2, y - 5, 53, 6.6);
      else {
        for (let k = Y(-1.92) + 1; k < Y(-1); k++) nho.push([c - 1, k, GOLD, 0], [c, k, GOLD, 1]);
        const sung = ["ww...", "ww...", "wwW..", "wwWW.", "wwwWW", ".wwWW"];
        gan(L, T, sung, c - Math.round(R) - 5, y - 5, 51, 4.6);
        gan(L, T, sung, c + Math.round(R), y - 5, 51, 4.6, true);
      }
      if (!sau) for (const s of ngang ? [0.6] : [-0.6, 0.6]) nho.push([Math.floor(cx + s * R), Y(-0.86), WHITE, 0]); // prettier-ignore
    },
  },
  // mũ nồi: chỏm dẹt phồng, cuống nhỏ trên đỉnh, nơ màu phụ một bên
  96: {
    ten: "Mũ nồi cài nơ",
    id: "hat_mu_noi",
    cho: "nu",
    ve({ L, R, T, cx, ngang, sau, Y, khoi, nho }) {
      khoi(-1.0, -0.76, () => R * 1.04, MAIN, 50, 6, { sac: () => 3 });
      khoi(-1.76, -1.0, (t) => R * 1.36 * Math.sqrt(Math.sin(Math.PI * (0.16 + 0.6 * t))), MAIN, 52, 5); // prettier-ignore
      const c = Math.round(cx);
      gan(L, T, ["mM", "mM"], c - 1, Y(-1.76) - 2, 52, 5);
      const no = ["ss...ss", "sSsgsSS", "sSSGSSD", "SS...SD"];
      const hinhNo = [];
      dongNho(hinhNo, no, B, sau ? c - R : ngang ? c - 2 : c + R - 7, Y(-1.0) - (T.w < 26 ? 2 : 3));
      // chừa mép chỏm cho viền mực
      nho.push(...hinhNo.filter(([x, y]) => L.at(x - 1, y) >= 0 && L.at(x + 1, y) >= 0));
    },
  },
};
export const MU_TP30_MAU = {
  94: [0xc87848, 0xe8d090],
  95: [0x8c98b0, 0xc84840],
  96: [0xd04860, 0xf8ecc8],
};

export const CHOANG_TP30 = {
  // đôi cánh lông vũ xoè hai bên, khoá vàng ở giữa
  61: {
    ten: "Vũ dực phi phong",
    id: "cloak_vu_duc",
    cho: "nu",
    dai: 0.04,
    xoe: 5.5,
    co: "dung",
    khoet: () => 0,
    ve: tranh(
      [
        "..www......wwW..",
        ".wwwww....wwwwW.",
        "wwwwwww..wwwwwwW",
        "wwvwwwwggwwwvwwW",
        "wwwvwwwgGwwvwwWW",
        "wvwwvwwGGwvwwvWW",
        ".wwvwwvssvwwvwW.",
        ".wvwwvw.SwvwwvW.",
        "..wwvww..wwvwW..",
        "..wvwwv..vwwvW..",
        "...wwv....vwW...",
        "...wv......vW...",
        "....v......v....",
      ],
      8,
      (_y0, _cao, day) => day - 15,
      (_a, b, cao) => [MAIN, b < cao * 0.35 ? 3 : 2],
    ),
  },
  // cổng trời: hai tầng mái vàng cong đầu đao, cột màu phụ, cửa tối, mây trắng dưới chân
  62: {
    ten: "Thiên môn phi phong",
    id: "cloak_thien_mon",
    cho: "nam",
    dai: 0.04,
    xoe: 5.7,
    co: "dung",
    khoet: () => 0,
    ve: tranh(
      [
        "......gggG......",
        "...g.ggggGG.G...",
        "...ggggggGGGG...",
        "....sSsSsSsD....",
        "g.....gggG.....G",
        "gg.ggggggGGGG.GG",
        ".gggggggGGGGGGG.",
        "...sSsSsSsSsD...",
        "...sSkkkkkksD...",
        "...sSkkkkkksD...",
        "...sSkkkkkksD...",
        "...sSkkwwkksD...",
        "..wwwkwwwWkwWW..",
        ".wwwwwwwWWwwWWW.",
        "..wwWWwwWWWwWW..",
      ],
      8,
      (_y0, _cao, day) => day - 16,
      (_a, b, cao) => [MAIN, b < cao * 0.35 ? 3 : 2],
    ),
  },
};
export const CHOANG_TP30_MAU = { 61: [0x5c4488, 0xe88cb0], 62: [0x24406c, 0xc84838] };

export const MA_OUTFIT_TP30 = Object.keys(OUTFITS_TP30);
export const MA_MU_TP30 = Object.keys(MU_TP30);
export const MA_CHOANG_TP30 = Object.keys(CHOANG_TP30);
