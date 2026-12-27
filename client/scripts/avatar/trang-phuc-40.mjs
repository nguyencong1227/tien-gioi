// Trang phục đợt bốn mươi (QUYET_DINH_M3 mục 100.4 + 102.4, #2831): y phục 175-178, mũ 124-126, áo choàng 81-82. CHỜ DUYỆT, CHƯA vào gói game. Không có hài: khuôn hài mới (HM-01, 02) còn chờ duyệt.
// Cùng dạng bảng và cùng dải màu quy ước với `trang-phuc-39.mjs`; món nào người dùng tick thì mới nối vào gói.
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

export const OUTFITS_TP40 = {
  // bánh kem ba tầng: nến trắng lửa vàng, kem màu phụ chảy, đĩa vàng
  175: {
    ten: "Khánh đản quần",
    id: "outfit_banh_kem",
    cho: "nu",
    ...AO,
    ve: hinhVat(
      [
        "......g......",
        "......w......",
        "....sssSS....",
        "....swsWS....",
        "....wwwWW....",
        "..sssssssSS..",
        "..swswswsWS..",
        "..wwwwwwwWW..",
        ".ssssssssSSS.",
        ".swswswswSWS.",
        ".wwgwwgwwGWW.",
        ".wwwwwwwwWWW.",
        "ggggggggGGGGG",
      ],
      1,
    ),
  },
  // đầu người máy màu phụ: ăng ten và tai vàng, kính sẫm hai mắt sáng, miệng một vạch trắng
  176: {
    ten: "Cơ quan bào",
    id: "outfit_nguoi_may",
    cho: "nam",
    ...AO,
    ve: hinhVat(
      [
        "......g......",
        "......k......",
        "..sssssssSS..",
        ".ssssssssSSS.",
        "gskkkkkkkkkSG",
        "gskwwkkkwwkSG",
        "gskwwkkkwwkSG",
        ".skkkkkkkkkS.",
        ".ssssssssSSS.",
        ".sswwwwwwwSS.",
        ".ssssssssSSS.",
        "..sssssssSS..",
      ],
      1,
    ),
  },
  // đầu thỏ trắng: tai dài lòng màu phụ, má màu phụ, nơ vàng dưới cằm
  177: {
    ten: "Bạch thố bào",
    id: "outfit_tho_trang",
    cho: "nu",
    ...AO,
    ve: hinhVat(
      [
        "..ww.....WW..",
        "..wsw...wsW..",
        "..wsw...wsW..",
        "..wsw...wsW..",
        "..wwwwwwwWW..",
        ".wwkwwwwwkWW.",
        ".wwkwwwwwkWW.",
        ".wsswwswwssW.",
        "..wwkwwwkWW..",
        "...wwkkkWW...",
        "....gg.gG....",
        "....ggkgG....",
        "....gg.gG....",
      ],
      1,
    ),
  },
  // vịt vàng bơi: mỏ màu phụ, cánh sáng trắng, hai lớp sóng
  178: {
    ten: "Hoàng áp bào",
    id: "outfit_vit_vang",
    cho: "chung",
    ...AO,
    ve: hinhVat(
      [
        "...gggg......",
        "..ggggGG.....",
        "..gkggGG.....",
        "ssggggGG.....",
        ".ssgggGG...g.",
        "...gggG..ggG.",
        "..gggggggggG.",
        ".gggwwwwggGG.",
        ".ggggwwwwgGG.",
        "..ggggggGGG..",
        "ww.wwww.wwww.",
        "wwwwwwwwwwwww",
        ".WW.WWWW.WWW.",
      ],
      1,
    ),
  },
};
/** Màu gốc (chính, phụ) khi chưa nhuộm. */
export const OUTFITS_TP40_MAU = {
  175: [0x7890c0, 0xf080a0],
  176: [0x40506c, 0x68b0c0],
  177: [0x78a878, 0xf0a0b0],
  178: [0x3878b0, 0xf08838],
};

export const MU_TP40 = {
  // mũ hề: chỏm nửa màu chính nửa màu phụ, hai tai mềm rủ ra hai bên, chuông vàng ở chót, băng mũ trắng có chấm
  124: {
    ten: "Sửu giác mạo",
    id: "hat_mu_he",
    cho: "chung",
    ve({ R, cx, Y, sau, khoi, nho }) {
      for (const i of [-1, 1]) {
        // nhìn sau lưng thì hai màu đổi bên
        const ramp = i < 0 !== Boolean(sau) ? MAIN : SUB;
        khoi(-2.16, -1.0, (t) => R * (0.2 + 0.33 * Math.sqrt(t)), ramp, 50 + i, 5, {
          lech: (t) => i * R * (0.2 + 0.33 * Math.sqrt(t)),
          sac: (u) => (u * i > 0.3 ? 1 : 0),
        });
        khoi(-2.3, -1.52, (t) => R * (0.36 - 0.06 * t), ramp, 53 + i, 6, {
          lech: (t) => i * R * (0.5 + 0.72 * t * t),
          sac: (u, t) => (t > 0.7 || u * i < -0.3 ? 2 : 1),
        });
        khoi(-1.5, -1.12, () => R * 0.26, GOLD, 56 + i, 7, {
          lech: () => i * R * 1.14,
          sac: (u) => (u > 0.2 ? 1 : 0),
        });
      }
      khoi(-1.04, -0.72, () => R * 1.1, WHITE, 58, 6.5, { sac: () => 0 });
      for (const i of [-2, -1, 0, 1, 2])
        nho.push([Math.round(cx + R * i * 0.4 - 0.5), Y(-0.9), i % 2 ? SUB : MAIN, 1]);
    },
  },
  // đĩa bay: vòm kính trắng, thân dẹt màu chính bè ngang, đèn vàng quanh vành, bụng màu phụ
  125: {
    ten: "Phi điệp mạo",
    id: "hat_dia_bay",
    cho: "nam",
    ve({ R, cx, Y, khoi, nho }) {
      khoi(-2.34, -1.6, (t) => R * 0.74 * Math.sqrt(Math.min(1, 0.3 + t)), WHITE, 50, 5, {
        sac: (u) => (u > 0.45 ? 2 : u > -0.1 ? 1 : 0),
      });
      khoi(
        -1.66,
        -1.1,
        (t) => R * (0.96 + 0.52 * Math.sin(Math.PI * Math.min(1, 0.1 + t * 0.8))),
        MAIN,
        51,
        6,
        { sac: (u, t) => (t < 0.3 ? 0 : t > 0.75 || u > 0.6 ? 2 : 1) },
      );
      khoi(-1.08, -0.72, () => R * 1.04, SUB, 52, 5.5);
      for (const i of [-1, -0.5, 0, 0.5, 1])
        nho.push([Math.round(cx + R * i - 0.5), Y(-1.36), GOLD, 0]);
    },
  },
  // cây nến: thân màu chính, sáp trắng chảy so le, ngọn lửa vàng, đĩa nến màu phụ
  126: {
    ten: "Chúc quang mạo",
    id: "hat_cay_nen",
    cho: "nu",
    ve({ R, cx, Y, sau, khoi, nho }) {
      const s = sau ? -1 : 1;
      khoi(-1.96, -0.98, () => R * 0.76, MAIN, 50, 5);
      khoi(-1.98, -1.84, () => R * 0.8, WHITE, 51, 6, { sac: (u) => (u > 0.4 ? 1 : 0) });
      for (const [i, v] of [
        [-0.42, -1.3],
        [0.2, -1.5],
      ])
        for (let y = Y(-1.84) + 1; y <= Y(v); y++)
          for (const j of [0, 1])
            nho.push([Math.round(cx + s * R * i) + s * j - (sau ? 1 : 0), y, WHITE, j]);
      khoi(
        -2.5,
        -1.98,
        (t) => R * (0.12 + 0.32 * Math.sin(Math.PI * Math.min(1, t * 0.8))),
        GOLD,
        52,
        6,
        { sac: (u) => (u > 0.3 ? 1 : 0) },
      );
      khoi(-0.98, -0.74, () => R * 1.3, SUB, 53, 6);
    },
  },
};
export const MU_TP40_MAU = {
  124: [0x8058b0, 0xe05868],
  125: [0x8898b8, 0x40a0a0],
  126: [0xd04858, 0xb07838],
};

export const CHOANG_TP40 = {
  // đồng hồ cát khung vàng, thành kính trắng, cát màu phụ chảy xuống
  81: {
    ten: "Sa lậu phi phong",
    id: "cloak_dong_ho_cat",
    cho: "nam",
    dai: 0.04,
    xoe: 5.6,
    co: "dung",
    khoet: () => 0,
    ve: tranh(
      [
        ".gggggggggggggg.",
        "..GGGGGGGGGGGG..",
        "...w........w...",
        "...wssssssssw...",
        "...wssssssssw...",
        "....wsssssSw....",
        ".....wsssSw.....",
        "......wssw......",
        "......w.sw......",
        ".....w..s.w.....",
        "....w...s..w....",
        "...w..ssssS.w...",
        "...wssssssSSw...",
        "..GGGGGGGGGGGG..",
        ".gggggggggggggg.",
      ],
      8,
      (_y0, _cao, day) => day - 15,
      (_a, b, cao) => [MAIN, b < cao * 0.35 ? 3 : 2],
    ),
  },
  // mặt gấu trúc: tai và quầng mắt sẫm, má màu phụ, nơ vàng
  82: {
    ten: "Hùng miêu phi phong",
    id: "cloak_gau_truc",
    cho: "nu",
    dai: 0.04,
    xoe: 5.6,
    co: "dung",
    khoet: () => 0,
    ve: tranh(
      [
        "..kk........kk..",
        ".kkkk......kkkk.",
        ".kkkwwwwwwwwkkk.",
        "..kwwwwwwwwwwk..",
        "..wwwwwwwwwwwW..",
        ".wwwkkwwwwkkwwW.",
        ".wwkkkwwwwkkkwW.",
        ".wwkwkwwwwkwkwW.",
        ".wwkkwwwwwwkkwW.",
        ".wsswwwkkwwwssW.",
        "..wwwkwwwwkwwW..",
        "..WwwwkkkkwwWW..",
        "....WWWWWWWW....",
        "...ggg.gg.ggg...",
        "...ggg....ggg...",
      ],
      8,
      (_y0, _cao, day) => day - 15,
      (_a, b, cao) => [MAIN, b < cao * 0.35 ? 3 : 2],
    ),
  },
};
export const CHOANG_TP40_MAU = { 81: [0x385070, 0xe8a058], 82: [0x589070, 0xf0a0b0] };

export const MA_OUTFIT_TP40 = Object.keys(OUTFITS_TP40);
export const MA_MU_TP40 = Object.keys(MU_TP40);
export const MA_CHOANG_TP40 = Object.keys(CHOANG_TP40);
