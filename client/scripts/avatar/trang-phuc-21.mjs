// Trang phục đợt hai mươi mốt (QUYET_DINH_M3 mục 100.4 + 102.4, #2831): y phục 99-102, mũ 67-69, áo choàng 43-44. CHỜ DUYỆT, CHƯA vào gói game. Không có hài: khuôn hài mới (HM-01, 02) còn chờ duyệt.
// Cùng dạng bảng và cùng dải màu quy ước với `trang-phuc-20.mjs`; món nào người dùng tick thì mới nối vào gói.
import { RAMP } from "./layers.mjs";
import { dongNho } from "./trang-phuc-13.mjs";
import { tranh } from "./trang-phuc-14.mjs";
import { B, hinhVat } from "./trang-phuc-15.mjs";
import { gan } from "./trang-phuc-17.mjs";
import { du, vat, vatNu } from "./trang-phuc-2.mjs";

const { MAIN, SUB, WHITE } = RAMP;

export const OUTFITS_TP21 = {
  // chim cánh cụt đứng trên băng, bụng trắng, mỏ chân vàng
  99: {
    ten: "Xí nga băng bào",
    id: "outfit_canh_cut",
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
        "....kkkkk....",
        "...kkkkkkk...",
        "...kwwkwwk...",
        "...kwkwkwk...",
        "...kwgggwk...",
        "..kksssssSk..",
        ".kkkwwSwwkkk.",
        ".kkwwwwwwwkk.",
        ".kkwwwwwwvkk.",
        "...kwwwwvk...",
        "...kkwwvkk...",
        ".wwgggwgggww.",
        "wwwwwwwwwwwww",
      ],
      1,
    ),
  },
  // đồng hồ cát khung vàng, cát chảy
  100: {
    ten: "Lưu sa bào",
    id: "outfit_dong_ho_cat",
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
        "..ggggggggG..",
        "..GGGGGGGGG..",
        "...wwwwwww...",
        "...wsssssv...",
        "...wsssssv...",
        "....wsssv....",
        ".....wsv.....",
        "....wwsvv....",
        "...wwwswwv...",
        "...wwsssvv...",
        "...wsssssv...",
        "..ggggggggG..",
        "..GGGGGGGGG..",
      ],
      2,
    ),
  },
  // cây dừa trên cồn cát, mặt trời
  101: {
    ten: "Gia tử hải bào",
    id: "outfit_cay_dua",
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
        "...sss.sss...",
        "..sssSsSsss..",
        ".ssSSssSSsSs.",
        ".sS.sbbbs.SS.",
        ".S.sSkbkSs.S.",
        "...S..bb.S...",
        "......bb.....",
        ".....bb......",
        ".....bb......",
        ".....bb......",
        "...ggbbgg....",
        ".ggggggggGG..",
        "ggggggggGGGGG",
      ],
      0,
    ),
  },
  // chuông vàng thắt nơ
  102: {
    ten: "Kim linh quần",
    id: "outfit_chuong_vang",
    cho: "nu",
    collar: "tim",
    belt: true,
    chua_mep: true,
    hem: true,
    cuff: true,
    nam: { sleeve: { len: 0.92, flare: 2 }, skirt: vat(2.2) },
    nu: { sleeve: { len: 0.94, flare: 2.6 }, skirt: vatNu(3) },
    ve: hinhVat(
      [
        "..sss...sss..",
        "..ssSs.sSss..",
        "..sssSsSsss..",
        "...ss.S.ss...",
        "....ggggG....",
        "...gwggggG...",
        "...gwggggG...",
        "...gwggggG...",
        "..ggwggggGG..",
        "..gggggggGG..",
        ".kkkkkkkkkkk.",
        ".....ggG.....",
        "......G......",
      ],
      2,
      0,
      1,
    ),
  },
};
/** Màu gốc (chính, phụ) khi chưa nhuộm. */
export const OUTFITS_TP21_MAU = {
  99: [0x4888c0, 0xe85048],
  100: [0x4c4478, 0xf0a048],
  101: [0x58b0cc, 0x3c9450],
  102: [0xf0d8dc, 0xd83c50],
};

export const MU_TP21 = {
  // mũ đầu bếp: thân trụ trắng, chóp phồng nhiều múi, đai màu
  67: {
    ten: "Mũ đầu bếp",
    id: "hat_dau_bep",
    cho: "chung",
    ve({ L, R, cx, Y, khoi, nho }) {
      khoi(-2.4, -1.5, (t) => R * 1.26 * Math.sqrt(Math.sin(Math.min(1, 0.12 + t * 0.7) * Math.PI)), WHITE, 52, 6); // prettier-ignore
      khoi(-1.6, -0.76, () => R * 0.98, WHITE, 50, 5);
      const c = Math.round(cx);
      const day = Y(-0.76);
      const eo = Y(-1.54);
      for (let y = 1; y <= day; y++)
        for (let x = 1; x < L.w - 1; x++) {
          if (L.at(x, y) !== WHITE) continue;
          const i = x - c;
          // đai màu ở vành, nếp gấp trên chóp phồng, khe giữa chóp và thân
          if (y >= day - 1) nho.push([x, y, MAIN, y === day ? 2 : 0]);
          else if (y === eo && Math.abs(i) < R * 0.9) nho.push([x, y, WHITE, 3]);
          else if (y < eo && y > eo - 5 && Math.abs(i) < R * 0.9 && du(i, 4) === 0)
            nho.push([x, y, WHITE, 2]);
        }
    },
  },
  // mũ phù thuỷ: vành rộng, chóp nhọn gập sang bên, đai khoá vàng, sao
  68: {
    ten: "Mũ phù thuỷ",
    id: "hat_phu_thuy",
    cho: "nu",
    ve({ L, R, T, cx, ngang, sau, Y, khoi, nho }) {
      khoi(-2.16, -0.9, (t) => R * (0.3 + 0.74 * t), MAIN, 52, 6);
      khoi(-1.0, -0.74, () => R * 1.62, MAIN, 50, 5);
      const c = Math.round(cx);
      const dinh = Y(-2.16);
      // chóp gập xuống
      gan(L, T, [".MMM.", "MMMMM", "MM.MM", "...gG"], c - 1, dinh - 2, 53, 5);
      const day = Y(-1.0);
      for (let x = 1; x < L.w - 1; x++)
        for (const j of [1, 2]) if (L.at(x, day - j) === MAIN) nho.push([x, day - j, SUB, j === 1 ? 2 : 0]); // prettier-ignore
      if (sau) return;
      dongNho(nho, ["ggg", "gkg", "ggg"], B, ngang ? c + 1 : c - 2, day - 3);
    },
  },
  // cua đỏ ngồi trên đầu: hai càng giơ, mắt to
  69: {
    ten: "Mũ cua đỏ",
    id: "hat_cua",
    cho: "nam",
    ve({ L, R, T, cx, ngang, sau, Y, khoi, nho }) {
      khoi(-1.66, -0.78, (t) => R * 1.24 * Math.sqrt(Math.sin(Math.min(1, 0.16 + t * 0.6) * Math.PI)), MAIN, 50, 5); // prettier-ignore
      const c = Math.round(cx);
      const v = Math.round(R * 1.24);
      const y0 = Y(-1.66);
      // càng hai bên
      gan(L, T, [".MM...", "MMM.MM", "MMMMMM", "MMMMMM", ".MMMM.", "..MM.."], c - v - 2, y0 - 4, 53, 5); // prettier-ignore
      gan(L, T, ["...MM.", "MM.MMM", "MMMMMM", "MMMMMM", ".MMMM.", "..MM.."], c + v - 4, y0 - 4, 53, 5); // prettier-ignore
      if (sau) return;
      // mắt to nằm trên mai
      const m = ngang ? c : c - 4;
      dongNho(nho, ["www.www", "wkw.wkw", "www.www"], B, m, y0 + 1);
    },
  },
};
export const MU_TP21_MAU = {
  67: [0xe05848, 0xf0f0f0],
  68: [0x6444a0, 0xe08838],
  69: [0xe04c38, 0xf0e0c0],
};

export const CHOANG_TP21 = {
  // lâu đài ba tháp nhọn trước vầng trăng (hình gói trong 15 hàng dưới)
  43: {
    ten: "Nguyệt bảo phi phong",
    id: "cloak_lau_dai",
    cho: "nu",
    dai: 0.04,
    xoe: 5.4,
    co: "dung",
    khoet: () => 0,
    ve: tranh(
      [
        "......ggDg......",
        "....gggsDggG....",
        "...ggggsDDggG...",
        "..gDgggsDDggDG..",
        "..gDggssDDDgDG..",
        ".gsDDgwwwvgsDDG.",
        ".gsDDgwkwvgsDDG.",
        "gssDDDwwwvssDDDG",
        "gwwwvgwwwvgwwwvG",
        "gwwwvgwwwvgwwwvG",
        ".wwwvkwkwvkwwwv.",
        ".wwwwwwwwwwwwwv.",
        ".wwWwwwbbwwWwvv.",
        ".wwwwWwbbwwwwvv.",
        "ddddddDbbDdddddd",
      ],
      8,
      (_y0, _cao, day) => day - 15,
      (a, b) => (du(a * 5 + b * 7, 41) === 0 ? [WHITE, 0] : [MAIN, 3]), // prettier-ignore
    ),
  },
  // đầu sói trắng nhìn thẳng, mắt vàng
  44: {
    ten: "Bạch lang phi phong",
    id: "cloak_dau_soi",
    cho: "nam",
    dai: 0.04,
    xoe: 5.2,
    co: "dung",
    khoet: () => 0,
    ve: tranh(
      [
        "..w..........w..",
        "..ww........ww..",
        "..wsw......wsv..",
        "..wssw....wssv..",
        "..wsswwWWwwssv..",
        "..wwwwwWWwwwwv..",
        ".wwwwwwWWwwwwwv.",
        ".wwkkwwWWwwkkwv.",
        ".wwkggkWWkggkwv.",
        "wwwwkkkwwkkkwwvv",
        ".wwwwwwwwwwwwvv.",
        "..wwvwwkkwwvwv..",
        "...wvwwkkwwvv...",
        "....wwkwwkwv....",
        "......wwww......",
      ],
      8,
      (_y0, _cao, day) => day - 16,
      (_a, b, cao) => [MAIN, b < cao * 0.35 ? 3 : 2],
    ),
  },
};
export const CHOANG_TP21_MAU = { 43: [0x3c4890, 0xe06890], 44: [0x344458, 0x90a8c0] };

export const MA_OUTFIT_TP21 = Object.keys(OUTFITS_TP21);
export const MA_MU_TP21 = Object.keys(MU_TP21);
export const MA_CHOANG_TP21 = Object.keys(CHOANG_TP21);
