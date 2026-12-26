// Trang phục đợt ba mươi sáu (QUYET_DINH_M3 mục 100.4 + 102.4, #2831): y phục 159-162, mũ 112-114, áo choàng 73-74. CHỜ DUYỆT, CHƯA vào gói game. Không có hài: khuôn hài mới (HM-01, 02) còn chờ duyệt.
// Cùng dạng bảng và cùng dải màu quy ước với `trang-phuc-35.mjs`; món nào người dùng tick thì mới nối vào gói.
import { RAMP } from "./layers.mjs";
import { tranh } from "./trang-phuc-14.mjs";
import { hinhThu, hinhVat } from "./trang-phuc-15.mjs";
import { vat, vatNu } from "./trang-phuc-2.mjs";

const { MAIN, SUB, WHITE, GRIP } = RAMP;
const TAY = {
  nam: { sleeve: { len: 0.92, flare: 2 }, skirt: vat(2.2) },
  nu: { sleeve: { len: 0.94, flare: 2.6 }, skirt: vatNu(3) },
};
const AO = { collar: "cheo", belt: true, chua_mep: true, hem: true, cuff: true, ...TAY };

export const OUTFITS_TP36 = {
  // mặt khỉ con: lông màu phụ, mặt sáng hình tim, hai tai tròn lòng sẫm, miệng cười
  159: {
    ten: "Linh hầu bào",
    id: "outfit_khi_con",
    cho: "nam",
    ...AO,
    ve: hinhVat(
      [
        ".....sSS.....",
        "...sssssSS...",
        "..ssssssssS..",
        ".ssswwswwsSS.",
        "sDsswkwkwsSDS",
        "sDsswkwkwsSDS",
        "ssssswwwssSSS",
        "..swwwwwwwS..",
        ".swwwkwkwwwS.",
        ".swwwwwwwwwS.",
        ".sswkkkkkwSS.",
        "..sswwwwwSS..",
        "....sSSSS....",
      ],
      1,
    ),
  },
  // quạt xếp mở: mặt quạt màu phụ viền vàng, nan trắng toả từ chốt, tua rủ
  160: {
    ten: "Chiết phiến quần",
    id: "outfit_quat_xep",
    cho: "nu",
    ...AO,
    ve: hinhVat(
      [
        "....ggggg....",
        "..ggsswssgg..",
        ".gswsswsswSg.",
        "gssswswswsSSg",
        "gwsswswswSSwg",
        ".gwwsswsSwwg.",
        "..bbwswswbb..",
        "...bb.b.bb...",
        "....bbbbb....",
        ".....bgb.....",
        "......s......",
        ".....sSs.....",
      ],
      2,
    ),
  },
  // rắn cuộn hai vòng ngóc đầu: bụng trắng, vảy trắng trên khoanh, lưỡi sẫm
  161: {
    ten: "Linh xà bào",
    id: "outfit_ran_cuon",
    cho: "chung",
    ...AO,
    ve: hinhThu(
      [
        "..ssss.......",
        ".sskssS......",
        "ksssssS......",
        "...wsSS......",
        "...wsSS......",
        "...wwsSS.....",
        "....wwsSS..S.",
        "..sssssssSS.S",
        ".sswwsswwsSSS",
        ".DDDDDDDDDDD.",
        "ssswwssswwsSS",
        "sssssssssssSS",
        ".DDDDDDDDDDD.",
      ],
      1,
    ),
  },
  // mặt cún trắng: một bên mắt có mảng màu phụ, tai cụp, vòng cổ chuông vàng
  162: {
    ten: "Tiểu khuyển bào",
    id: "outfit_cun_con",
    cho: "chung",
    ...AO,
    ve: hinhVat(
      [
        "...wwwwwWW...",
        ".sswwwwwWsSS.",
        "ssswwwwssSSSS",
        "ssswwwwsssSSS",
        "ssswkwwskssSS",
        "ssswkwwsksSSS",
        "sD.wwwwwss.DS",
        "sD.wwkkkww.DS",
        ".s.wwwkwww.S.",
        "...wkwkwkw...",
        "...wwkkkww...",
        "....wgggw....",
        ".....gGg.....",
      ],
      1,
    ),
  },
};
/** Màu gốc (chính, phụ) khi chưa nhuộm. */
export const OUTFITS_TP36_MAU = {
  159: [0x4c7c58, 0xa06838],
  160: [0xe0a8b8, 0xd04868],
  161: [0x6c5484, 0x58a850],
  162: [0x487ca8, 0xb87840],
};

export const MU_TP36 = {
  // cái nồi: thân phình, vành và hai quai màu phụ, vung có núm
  112: {
    ten: "Kim oa mạo",
    id: "hat_cai_noi",
    cho: "nam",
    ve({ R, ngang, khoi }) {
      khoi(-1.74, -0.74, (t) => R * (1.12 + 0.12 * Math.sin(Math.PI * t)), MAIN, 50, 5);
      khoi(
        -2.36,
        -1.86,
        (t) => R * 1.14 * Math.sqrt(1 - (1 - Math.min(1, t * 0.8 + 0.2)) ** 2),
        MAIN,
        51,
        5,
        { sac: (u) => (u < -0.2 ? 0 : 1) },
      );
      khoi(-1.8, -1.8, () => R * 1.26, SUB, 52, 6);
      khoi(-2.62, -2.42, () => 1.6, SUB, 53, 6);
      // nhìn ngang quai quay ra trước mặt
      for (const s of ngang ? [0] : [-1, 1])
        khoi(-1.44, -1.04, () => 2, SUB, 54, 6, {
          lech: () => s * R * 1.4,
          sac: () => (s < 0 ? 0 : 1),
        });
    },
  },
  // hai quyển sách dày xếp lệch nhau: bìa màu chính / phụ, mép giấy trắng
  113: {
    ten: "Thư hương mạo",
    id: "hat_chong_sach",
    cho: "chung",
    ve({ R, khoi }) {
      // mỗi quyển: hai bìa hai hàng, ruột giấy hai hàng lõm vào ở mép mở, gáy sách kín bên trái
      const quyen = (v, cao, r, lech, mau, p) => {
        khoi(v, v + cao, () => R * r, mau, p, p - 45, { lech: () => lech });
        khoi(v + cao * 0.42, v + cao * 0.6, () => R * r - 1.6, WHITE, p + 3, p - 44, {
          lech: () => lech + 1.6,
          sac: (u) => (u < 0.5 ? 0 : 2),
        });
      };
      quyen(-1.56, 0.86, 1.26, 0, MAIN, 50);
      quyen(-2.42, 0.84, 1.02, 1.4, SUB, 51);
    },
  },
  // chiếc nơ lớn: hai cánh loe ra ngoài lòng sẫm, nút thắt và băng đô màu phụ
  114: {
    ten: "Đại kết mạo",
    id: "hat_no_lon",
    cho: "nu",
    ve({ R, ngang, khoi }) {
      const ngoai = ngang ? 1.02 : 1.5;
      const trong = (t) => (ngang ? 0.34 : 0.56) * Math.abs(2 * t - 1) ** 1.3;
      khoi(-1.1, -0.74, () => R * 1.12, SUB, 50, 4);
      for (const s of [-1, 1])
        khoi(-2.4, -1, (t) => (R * (ngoai - trong(t))) / 2, MAIN, s < 0 ? 51 : 52, 5, {
          lech: (t) => (s * R * (ngoai + trong(t))) / 2,
          sac: (u, t) => (u * s < -0.1 && Math.abs(t - 0.5) < 0.3 ? 2 : t < 0.4 ? 0 : 1),
        });
      khoi(-2.06, -1.34, () => R * 0.34, SUB, 53, 9);
    },
  },
};
export const MU_TP36_MAU = {
  112: [0x8894a4, 0xd89038],
  113: [0x3c68a8, 0xb84848],
  114: [0xe05878, 0xf4d8a0],
};

export const CHOANG_TP36 = {
  // hải đăng: đèn vàng toả bốn luồng sáng trắng, thân tháp khoang trắng và màu phụ trên mỏm đá
  73: {
    ten: "Hải đăng phi phong",
    id: "cloak_hai_dang",
    cho: "nam",
    dai: 0.04,
    xoe: 5.6,
    co: "dung",
    khoet: () => 0,
    ve: tranh(
      [
        "................",
        ".......gg.......",
        "WW....gggg....WW",
        "..WWwwgwwgwwWW..",
        "......gggg......",
        "..WW..bbbb..WW..",
        "WW....wwWW....WW",
        "......ssSS......",
        "......ssSS......",
        ".....wwwWWW.....",
        ".....sssSSS.....",
        "....ssssSSSS....",
        "..bbbbbbbbbbbb..",
        "ss.bbbbbbbbbb.ss",
      ],
      8,
      (_y0, _cao, day) => day - 15,
      (_a, b, cao) => [MAIN, b < cao * 0.35 ? 3 : 2],
    ),
  },
  // đàn tỳ bà: thùng gỗ hình giọt nước, dây trắng, phím và ngựa đàn vàng, dải lụa màu phụ
  74: {
    ten: "Tỳ bà phi phong",
    id: "cloak_ty_ba",
    cho: "nu",
    dai: 0.04,
    xoe: 5.6,
    co: "dung",
    khoet: () => 0,
    ve: tranh(
      [
        ".......gg.......",
        "......sbbs......",
        ".....g.bb.g.....",
        "....ssgbbgss....",
        "...ss..bb..ss...",
        "...s..gbbg..ss..",
        "..ss..bwwb...s..",
        "..s..bbwwbb..ss.",
        ".ss.bgbwwbgb..s.",
        ".s.bbbbwwbbbb.s.",
        "...bbkbwwbkbb...",
        "...bbbbwwbbbb...",
        "...bbbggggbbb...",
        "....bbbbbbbb....",
      ],
      8,
      (_y0, _cao, day) => day - 15,
      (_a, b, cao) => [MAIN, b < cao * 0.35 ? 3 : 2],
    ),
  },
};
export const CHOANG_TP36_MAU = { 73: [0x2c4470, 0xd85048], 74: [0x3c6c64, 0xe890a8] };

export const MA_OUTFIT_TP36 = Object.keys(OUTFITS_TP36);
export const MA_MU_TP36 = Object.keys(MU_TP36);
export const MA_CHOANG_TP36 = Object.keys(CHOANG_TP36);
