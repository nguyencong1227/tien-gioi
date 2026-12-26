// Trang phục đợt ba mươi bảy (QUYET_DINH_M3 mục 100.4 + 102.4, #2831): y phục 163-166, mũ 115-117, áo choàng 75-76. CHỜ DUYỆT, CHƯA vào gói game. Không có hài: khuôn hài mới (HM-01, 02) còn chờ duyệt.
// Cùng dạng bảng và cùng dải màu quy ước với `trang-phuc-36.mjs`; món nào người dùng tick thì mới nối vào gói.
import { RAMP } from "./layers.mjs";
import { tranh } from "./trang-phuc-14.mjs";
import { hinhVat } from "./trang-phuc-15.mjs";
import { vat, vatNu } from "./trang-phuc-2.mjs";

const { GOLD, MAIN, SUB, WHITE } = RAMP;
const TAY = {
  nam: { sleeve: { len: 0.92, flare: 2 }, skirt: vat(2.2) },
  nu: { sleeve: { len: 0.94, flare: 2.6 }, skirt: vatNu(3) },
};
const AO = { collar: "cheo", belt: true, chua_mep: true, hem: true, cuff: true, ...TAY };

export const OUTFITS_TP37 = {
  // mặt chuột con: tai tròn rất to lòng vàng nhạt, mõm nhọn trắng, ria trắng hai bên
  163: {
    ten: "Linh thử bào",
    id: "outfit_chuot_con",
    cho: "nam",
    ...AO,
    ve: hinhVat(
      [
        "..sss...SSS..",
        ".sggGs.SggGS.",
        ".sgggs.SgggS.",
        ".sggGsssggGS.",
        "..sssssssSS..",
        "...sksssks...",
        "...sksssks...",
        ".w.sssssSS.w.",
        "w.wsswkwSSw.w",
        "....wwkww....",
        ".....wkw.....",
        "......w......",
      ],
      1,
    ),
  },
  // kem ốc quế: viên màu phụ chồng viên trắng rắc hạt, ốc quế vàng ô chéo nhọn đáy
  164: {
    ten: "Băng cao quần",
    id: "outfit_kem_oc_que",
    cho: "nu",
    ...AO,
    ve: hinhVat(
      [
        ".....sss.....",
        "....swsssS...",
        "...swssssSS..",
        "...ssssssSS..",
        "..wwwwwwwwW..",
        ".wwswwwgwwWW.",
        ".wwwwswwwsWW.",
        ".wgwwwwwswWW.",
        "..gbgbgbgbg..",
        "...gbgbgbg...",
        "....gbgbg....",
        ".....gbg.....",
        "......g......",
      ],
      1,
    ),
  },
  // gà con vàng ló khỏi vỏ trứng trắng răng cưa, mỏ và đốm vỏ màu phụ
  165: {
    ten: "Sồ kê bào",
    id: "outfit_ga_con",
    cho: "chung",
    ...AO,
    ve: hinhVat(
      [
        ".....ggg.....",
        "...ggggggG...",
        "..gggggggGG..",
        "..gkgggggkG..",
        "..gkgsssgkG..",
        ".ggggSSSgggG.",
        ".gggggggggGG.",
        "w.wgggwgggW.W",
        "wwwwgwwwgWWWW",
        "wwwwwwwwwWWWW",
        "wwsswwwwwWWWW",
        ".wsswwwssWWW.",
        "..wwwwwssWW..",
        "...wwwwwWW...",
      ],
      1,
    ),
  },
  // hộp quà trắng: nắp chìa, ruy băng chữ thập và nơ hai quai màu phụ, nút vàng
  166: {
    ten: "Lễ hạp bào",
    id: "outfit_hop_qua",
    cho: "chung",
    ...AO,
    ve: hinhVat(
      [
        ".sss.....SSS.",
        "ssDss...SSDSS",
        "sDDDss.SSDDDS",
        ".ssDssgsSDSS.",
        "...sssgsSS...",
        "wwwwwssSWWWWW",
        "wwwwwssSWWWWW",
        ".vvvvssSvvvv.",
        ".wwwwssSWWWW.",
        ".ssssssSSSSS.",
        ".wwwwssSWWWW.",
        ".wwwwssSWWWW.",
      ],
      1,
    ),
  },
};
/** Màu gốc (chính, phụ) khi chưa nhuộm. */
export const OUTFITS_TP37_MAU = {
  163: [0x3c6890, 0xa8a0b0],
  164: [0x68b8b0, 0xe86890],
  165: [0x4c9068, 0xf07838],
  166: [0x5868a8, 0xd84050],
};

export const MU_TP37 = {
  // cái trống: tang phình màu chính, mặt da trắng, hai vành màu phụ, ba đinh vàng trên tang
  115: {
    ten: "Chiến cổ mạo",
    id: "hat_cai_trong",
    cho: "nam",
    ve({ R, cx, Y, khoi, nho }) {
      khoi(-1.84, -0.78, (t) => R * (1.12 + 0.12 * Math.sin(Math.PI * t)), MAIN, 50, 5);
      khoi(
        -2.42,
        -1.94,
        (t) => R * 1.14 * Math.sqrt(1 - (1 - Math.min(1, t * 0.6 + 0.4)) ** 2),
        WHITE,
        51,
        5,
        { sac: (u) => (u < 0.3 ? 0 : 1) },
      );
      khoi(-1.86, -1.86, () => R * 1.24, SUB, 52, 6);
      khoi(-0.82, -0.82, () => R * 1.24, SUB, 53, 6);
      // ba đinh vàng vuông trên tang: chi tiết rời, không viền, dời riêng ở góc chéo
      for (const i of [-0.62, 0, 0.62])
        for (const a of [0, 1])
          for (const b of [0, 1])
            nho.push([Math.round(cx + R * i) - 1 + a, Y(-1.42) + b, GOLD, a && b ? 1 : 0]);
    },
  },
  // hũ mật ong: hũ tròn màu chính, vành miệng màu phụ, mật vàng phủ miệng chảy hai giọt
  116: {
    ten: "Mật quán mạo",
    id: "hat_hu_mat",
    cho: "chung",
    ve({ R, cx, Y, khoi, nho }) {
      khoi(
        -1.8,
        -0.74,
        (t) => R * (0.96 + 0.3 * Math.sin(Math.PI * Math.min(1, t * 0.9 + 0.1))),
        MAIN,
        50,
        5,
      );
      khoi(-1.7, -1.7, () => R * 1.12, SUB, 52, 6);
      khoi(
        -2.34,
        -1.86,
        (t) => R * 0.98 * Math.sqrt(1 - (1 - Math.min(1, t * 0.7 + 0.3)) ** 2),
        GOLD,
        51,
        6,
        { sac: (u) => (u < 0 ? 0 : 1) },
      );
      // giọt là chi tiết rời, không viền, dời riêng ở góc chéo
      for (const [x, v] of [
        [-0.56, -1.24],
        [0.4, -1.5],
      ])
        for (let y = Y(-1.86); y <= Y(v); y++)
          for (const i of [0, 1, 2])
            nho.push([Math.round(cx + R * x) - 1 + i, y, GOLD, i > 1 ? 1 : 0]);
    },
  },
  // bánh flan: thân thang màu chính, nước đường màu phụ phủ đỉnh chảy xuống, chóp kem, đĩa trắng
  117: {
    ten: "Bố đinh mạo",
    id: "hat_banh_flan",
    cho: "nu",
    ve({ R, cx, Y, khoi, nho }) {
      khoi(-1.76, -0.86, (t) => R * (0.96 + 0.26 * t), MAIN, 50, 5);
      khoi(-0.9, -0.74, () => R * 1.38, WHITE, 52, 6);
      khoi(-1.94, -1.62, (t) => R * (0.86 + 0.1 * t), SUB, 51, 6);
      for (const [x, v] of [
        [-0.56, -1.14],
        [0.56, -1.34],
      ])
        for (let y = Y(-1.66); y <= Y(v); y++)
          for (const i of [0, 1]) nho.push([Math.round(cx + R * x) - 1 + i, y, SUB, i]);
      khoi(-2.42, -1.98, (t) => R * (0.24 + 0.3 * t), WHITE, 53, 7, {
        sac: (u) => (u < 0.2 ? 0 : 1),
      });
    },
  },
};
export const MU_TP37_MAU = {
  115: [0xc04838, 0x5c3c28],
  116: [0xa86838, 0x3c78a8],
  117: [0xf8d878, 0xa85020],
};

export const CHOANG_TP37 = {
  // đầu hươu đực: đôi sừng nhiều nhánh màu phụ, mặt nâu, sống mũi trắng
  75: {
    ten: "Hùng lộc phi phong",
    id: "cloak_huou_dau_dan",
    cho: "nam",
    dai: 0.04,
    xoe: 5.6,
    co: "dung",
    khoet: () => 0,
    ve: tranh(
      [
        "ss..s......S..SS",
        ".s..s......S..S.",
        ".ss.s......S.SS.",
        "..sss......SSS..",
        "...sss....SSS...",
        "....sssbbSSS....",
        ".bb..bbbbbb..bb.",
        "..bbbbbbbbbbbb..",
        "....bkbbbbkb....",
        "....bkbwwbkb....",
        ".....bbwwbb.....",
        ".....bbwwbb.....",
        ".....bwwwwb.....",
        ".....bwkkwb.....",
        "......wwww......",
      ],
      8,
      (_y0, _cao, day) => day - 15,
      (_a, b, cao) => [MAIN, b < cao * 0.35 ? 3 : 2],
    ),
  },
  // bình sứ trắng hoạ tiết màu phụ cắm cành mai: cành gỗ, hoa màu phụ nhuỵ vàng
  76: {
    ten: "Bình mai phi phong",
    id: "cloak_binh_hoa",
    cho: "nu",
    dai: 0.04,
    xoe: 5.6,
    co: "dung",
    khoet: () => 0,
    ve: tranh(
      [
        "..s......s......",
        ".sgs....sgs.....",
        "..sb....bs..s...",
        "...bb...b..sgs..",
        "..s.bb.bb..bs...",
        ".sgs.bbbb.bb....",
        "..sbb.bbbbb.....",
        ".....wwwwWW.....",
        "......wwWW......",
        ".....wwwwWW.....",
        "....wwsswwWW....",
        "....wsssswWW....",
        "....wwsswwWW....",
        ".....wwwwWW.....",
        "......ssSS......",
      ],
      8,
      (_y0, _cao, day) => day - 15,
      (_a, b, cao) => [MAIN, b < cao * 0.35 ? 3 : 2],
    ),
  },
};
export const CHOANG_TP37_MAU = { 75: [0x2c5848, 0xe0c890], 76: [0x5c88b0, 0xf090b0] };

export const MA_OUTFIT_TP37 = Object.keys(OUTFITS_TP37);
export const MA_MU_TP37 = Object.keys(MU_TP37);
export const MA_CHOANG_TP37 = Object.keys(CHOANG_TP37);
