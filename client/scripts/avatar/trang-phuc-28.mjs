// Trang phục đợt hai mươi tám (QUYET_DINH_M3 mục 100.4 + 102.4, #2831): y phục 127-130, mũ 88-90, áo choàng 57-58. CHỜ DUYỆT, CHƯA vào gói game. Không có hài: khuôn hài mới (HM-01, 02) còn chờ duyệt.
// Cùng dạng bảng và cùng dải màu quy ước với `trang-phuc-27.mjs`; món nào người dùng tick thì mới nối vào gói.
import { RAMP } from "./layers.mjs";
import { tranh } from "./trang-phuc-14.mjs";
import { hinhVat } from "./trang-phuc-15.mjs";
import { gan } from "./trang-phuc-17.mjs";
import { vat, vatNu } from "./trang-phuc-2.mjs";

const { MAIN, SUB, WHITE } = RAMP;
const TAY = {
  nam: { sleeve: { len: 0.92, flare: 2 }, skirt: vat(2.2) },
  nu: { sleeve: { len: 0.94, flare: 2.6 }, skirt: vatNu(3) },
};
const AO = { collar: "cheo", belt: true, chua_mep: true, hem: true, cuff: true, ...TAY };

export const OUTFITS_TP28 = {
  // cây cung gỗ giương hết dây, mũi tên vàng lắp ngang
  127: {
    ten: "Cung tiễn bào",
    id: "outfit_cung_ten",
    cho: "nam",
    ...AO,
    ve: hinhVat(
      [
        ".....ggG.....",
        ".....wbggG...",
        "....w..bggG..",
        "...w.....bgG.",
        "..w......bgG.",
        ".w........gwG",
        "sssssssssssww",
        ".w........gwG",
        "..w......bgG.",
        "...w.....bgG.",
        "....w..bggG..",
        ".....wbggG...",
        ".....ggG.....",
      ],
      2,
    ),
  },
  // bánh trung thu nướng vàng: mép răng cua, giữa in hoa, cắt một miếng lộ lòng đỏ
  128: {
    ten: "Nguyệt bính bào",
    id: "outfit_banh_trung_thu",
    cho: "chung",
    ...AO,
    ve: hinhVat(
      [
        "..gg.ggg.gg..",
        ".gggggggggGG.",
        "gggbgggggbgGG",
        ".ggggbbbggGG.",
        "gggbbgggbbgGG",
        ".ggbggsggbgG.",
        "gggbbgggbkkkk",
        ".gggGbbbkksSk",
        "gggbggGkbsssk",
        ".ggggggkbssSk",
        "gGGGGGGkbbbk.",
        ".GG.GGG.kkk..",
      ],
      2,
    ),
  },
  // chim công xoè đuôi: thân ở giữa, mỗi lông một mắt vàng
  129: {
    ten: "Khai bình quần",
    id: "outfit_chim_cong",
    cho: "nu",
    ...AO,
    collar: "tim",
    ve: hinhVat(
      [
        "....Sg.gS....",
        "..SgSSSSSgS..",
        ".SSSSgSgSSSS.",
        "SgSSSdmdSSSgS",
        ".SSDdmmmdDSS.",
        "gSSSdmwmggSSg",
        "SSDSSdmdSSDSS",
        ".SSDSdmdSDSS.",
        "SgSDdmmmdDSgS",
        ".SSSdmmmdSSS.",
        "..SDdmmmdDS..",
        "....dmmmd....",
        ".....g.g.....",
      ],
      1,
    ),
  },
  // hồ lô: bầu nhỏ trên, bầu lớn dưới, dải lụa vàng thắt eo có đuôi
  130: {
    ten: "Hồ lô bào",
    id: "outfit_ho_lo",
    cho: "chung",
    ...AO,
    ve: hinhVat(
      [
        "......bb.....",
        "......kb.....",
        ".....ssS.....",
        "....wssSD....",
        "....wssSD....",
        ".....ssD.....",
        "..kggggggGk..",
        "....gsSDkG.G.",
        "...gsssSSDG..",
        "..swssssSSD..",
        "..swssssSSD..",
        "..ssssssSSD..",
        "...sssSSDD...",
      ],
      2,
    ),
  },
};
/** Màu gốc (chính, phụ) khi chưa nhuộm. */
export const OUTFITS_TP28_MAU = {
  127: [0x3c6c4c, 0xd84848],
  128: [0x5c3c78, 0xd85848],
  129: [0x34487c, 0x30b898],
  130: [0x3c7858, 0xe05030],
};

export const MU_TP28 = {
  // mũ ảo thuật: ống cao loe nhẹ lên trên, băng màu phụ, vành rộng cong
  88: {
    ten: "Mũ ảo thuật",
    id: "hat_ao_thuat",
    cho: "chung",
    ve({ cx, R, Y, khoi, L, nho, ngang }) {
      // nhìn ngang ống đều: loe ra thì hàng đỉnh nhô một điểm về sau gáy
      khoi(-2.3, -1.0, (t) => R * (ngang ? 0.8 : 0.86 - 0.12 * t), MAIN, 52, 5, { sac: (u) => (u < -0.55 ? 0 : u > 0.5 ? 2 : 1) }); // prettier-ignore
      khoi(-1.3, -0.98, () => R * 0.78, SUB, 51, 5.4, { sac: (u) => (u > 0.4 ? 1 : 0) });
      khoi(-1.0, -0.72, (t) => R * (1.42 - 0.2 * t), MAIN, 50, 6, { sac: (u, t) => (t < 0.5 ? 0 : u > 0.5 ? 3 : 2) }); // prettier-ignore
      // mặt trên ống: vành sáng
      const y = Math.max(1, Y(-2.3));
      for (let x = Math.round(cx - R * 0.4); x < cx + R * 0.4; x++)
        if (L.at(x, y) === MAIN) nho.push([x, y, MAIN, 0]);
    },
  },
  // mũ len: chỏm kẻ sọc hai màu, gấu trắng gập có gân, chùm bông trên chóp
  89: {
    ten: "Mũ len chóp bông",
    id: "hat_mu_len",
    cho: "nu",
    ve({ L, R, T, cx, Y, khoi, nho }) {
      khoi(-2.2, -1.0, (t) => R * (0.42 + 0.68 * Math.sin((Math.PI / 2) * Math.min(1, t * 1.3))), MAIN, 52, 5); // prettier-ignore
      khoi(-1.14, -0.66, () => R * 1.12, WHITE, 50, 6);
      const c = Math.round(cx);
      const [t0, noi, day] = [Math.max(4, Y(-2.2)), Y(-1.14), Y(-0.66)];
      for (let y = t0; y <= day; y++)
        for (let x = 1; x < T.w - 1; x++) {
          const r = L.at(x, y);
          // sọc ngang màu phụ, gân dọc của gấu len (chừa hai mép: góc chéo dời một điểm)
          if (r === MAIN && y < noi && (noi - y) % 4 === 2)
            nho.push([x, y, SUB, x > c + 3 ? 1 : 0]);
          else if (r === WHITE && (x - c + 30) % 3 === 0 && Math.abs(x + 0.5 - cx) < R * 1.12 - 2)
            nho.push([x, y, WHITE, 2]);
        }
      gan(L, T, [".www.", "wwwwW", "wwwWW", ".WWW."], c - 2, t0 - 3, 53, 6.4);
    },
  },
  // mũ thợ mỏ: chỏm vàng cứng có gờ giữa, vành ngắn, đèn tròn sáng trước trán
  90: {
    ten: "Mũ thợ mỏ",
    id: "hat_tho_mo",
    cho: "nam",
    ve({ L, R, T, cx, ngang, sau, Y, khoi, nho }) {
      khoi(-1.86, -0.9, (t) => R * (0.5 + 0.62 * Math.sin((Math.PI / 2) * Math.min(1, t * 1.4))), MAIN, 52, 5); // prettier-ignore
      khoi(-0.96, -0.7, () => R * 1.26, MAIN, 50, 6, { sac: () => 2 });
      const c = Math.round(cx);
      const [t0, vanh] = [Math.max(1, Y(-1.86)), Y(-0.96)];
      // gờ nổi chạy từ trước ra sau: nhìn thẳng là vệt dọc, dừng trên đèn
      if (!ngang)
        for (let y = t0; y < (sau ? vanh : Y(-1.5)); y++) {
          nho.push([c - 1, y, MAIN, 0], [c, y, MAIN, 0], [c + 1, y, MAIN, 3]);
        }
      if (sau) return;
      const x = ngang ? c + Math.round(R * 0.62) : c - 2;
      gan(L, T, [".kk.", "kwwk", "kwWk", ".kk."], x, Y(-1.5), 53, 6.6);
    },
  },
};
export const MU_TP28_MAU = {
  88: [0x38304c, 0xd83c50],
  89: [0xe04c5c, 0xf8d8a0],
  90: [0xf0b828, 0x505868],
};

export const CHOANG_TP28 = {
  // đàn hạc vàng: khung cong, trụ bên trái có ngọc, dây trắng
  57: {
    ten: "Không hầu phi phong",
    id: "cloak_dan_hac",
    cho: "nu",
    dai: 0.04,
    xoe: 5.4,
    co: "dung",
    khoet: () => 0,
    ve: tranh(
      [
        "...ggg..........",
        "..gGGgg.....ggG.",
        "..gs..ggg.gggGG.",
        "..gG.w.ggggG.gG.",
        "..gG.w.w..w.wgG.",
        "..gG.w.w..w.wgG.",
        "..gG.w.w..w.gG..",
        "..gs.w.w..w.gG..",
        "..gG.w.w..wgG...",
        "..gG.w.w.wgG....",
        "..gG.w.w.gG.....",
        "..gG.w.wgG......",
        "..gGwwggG.......",
        "..ggggGG........",
        ".gggGG..........",
      ],
      8,
      (_y0, _cao, day) => day - 16,
      (_a, b, cao) => [MAIN, b < cao * 0.35 ? 3 : 2],
    ),
  },
  // mắt thần: mí vàng, lòng trắng, tròng màu phụ, tia toả trên dưới
  58: {
    ten: "Thiên nhãn phi phong",
    id: "cloak_thien_nhan",
    cho: "nam",
    dai: 0.04,
    xoe: 5.6,
    co: "dung",
    khoet: () => 0,
    ve: tranh(
      [
        ".......gG.......",
        "..g....gG....g..",
        "...g...gG...g...",
        "....g......g....",
        ".....gggggG.....",
        "...gggwwwWggG...",
        "..ggwwssSSwWgG..",
        ".ggwwssksSSwWgG.",
        "ggwwwsskkSSwwWgG",
        ".ggwwsSkkSSwWgG.",
        "..ggwwSSSSwWgG..",
        "...gggwwwWggG...",
        ".....gGGGGG.....",
        "....g......g....",
        "...g...gG...g...",
      ],
      8,
      (_y0, _cao, day) => day - 16,
      (_a, b, cao) => [MAIN, b < cao * 0.35 ? 3 : 2],
    ),
  },
};
export const CHOANG_TP28_MAU = { 57: [0x7c3c78, 0x70d0e8], 58: [0x342c5c, 0x40b0d8] };

export const MA_OUTFIT_TP28 = Object.keys(OUTFITS_TP28);
export const MA_MU_TP28 = Object.keys(MU_TP28);
export const MA_CHOANG_TP28 = Object.keys(CHOANG_TP28);
