// Trang phục đợt ba mươi tám (QUYET_DINH_M3 mục 100.4 + 102.4, #2831): y phục 167-170, mũ 118-120, áo choàng 77-78. CHỜ DUYỆT, CHƯA vào gói game. Không có hài: khuôn hài mới (HM-01, 02) còn chờ duyệt.
// Cùng dạng bảng và cùng dải màu quy ước với `trang-phuc-37.mjs`; món nào người dùng tick thì mới nối vào gói.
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

export const OUTFITS_TP38 = {
  // mặt dê con trắng: hai sừng vàng cong ra ngoài, tai cụp và mõm màu phụ, chòm râu trắng
  167: {
    ten: "Sơn dương bào",
    id: "outfit_de_con",
    cho: "nam",
    ...AO,
    ve: hinhVat(
      [
        ".gG.......gG.",
        "ggG.......ggG",
        "gG.........gG",
        "ggG.wwwww.ggG",
        ".gGwwwwwwWgG.",
        ".sswwwwwwWSS.",
        "sssWkwwwkWSSS",
        ".s.wkwwwkW.S.",
        "...wwwwwwW...",
        "....ssssS....",
        "....sksks....",
        "....ssssS....",
        ".....wwW.....",
        "......w......",
      ],
      1,
    ),
  },
  // con trai mở vỏ khía rãnh màu phụ, viên ngọc trắng to nằm trên lòng vỏ sẫm
  168: {
    ten: "Minh châu quần",
    id: "outfit_trai_ngoc",
    cho: "nu",
    ...AO,
    ve: hinhVat(
      [
        "....sSsSs....",
        "..ssSssSssS..",
        ".sSssSssSssS.",
        "ssSssSssSssSS",
        "skkkkkkkkkkkS",
        ".kkkkwwwkkkk.",
        ".kkkwwwwWkkk.",
        ".kkkwwwwWkkk.",
        "sskkkwWWkkkSS",
        "ssSkkkkkkkSSS",
        ".sSssSssSssS.",
        "..ssSssSssS..",
        "....sSsSs....",
      ],
      1,
    ),
  },
  // bát mì trắng vành màu phụ: sợi mì vàng, đôi đũa trắng cắm chéo
  169: {
    ten: "Thang miến bào",
    id: "outfit_bat_mi",
    cho: "chung",
    ...AO,
    ve: hinhVat(
      [
        ".........w.w.",
        "........w.w..",
        "...ggg.w.w...",
        "..gGgGgwgwg..",
        ".gGgGgwgwggG.",
        "gGgGgGgGgGgGG",
        "sssssssssSSSS",
        "wwwwwwwwwwWWW",
        "wsswsswssWSSW",
        ".wwwwwwwwWWW.",
        "..wwwwwwWWW..",
        "...ssssSSS...",
      ],
      1,
    ),
  },
  // nửa quả bơ: vỏ màu phụ, ruột vàng nhạt, hột tròn nâu có vệt sáng
  170: {
    ten: "Ngạc lê bào",
    id: "outfit_qua_bo",
    cho: "chung",
    ...AO,
    ve: hinhVat(
      [
        ".....sss.....",
        "....sgggS....",
        "....sgggS....",
        "...sggggGS...",
        "..sgggggGGS..",
        "..sggbbbgGS..",
        ".sggbwbbbgGS.",
        ".sggbbbbbgGS.",
        ".sggbbbbbgGS.",
        ".sgggbbbgGGS.",
        "..sggggggGS..",
        "...sSSSSSS...",
      ],
      1,
    ),
  },
};
/** Màu gốc (chính, phụ) khi chưa nhuộm. */
export const OUTFITS_TP38_MAU = {
  167: [0x487858, 0xc88848],
  168: [0x6888c0, 0xf0a0b8],
  169: [0xb85040, 0x3868b0],
  170: [0x7c5c98, 0x589848],
};

export const MU_TP38 = {
  // ống chỉ: hai đĩa gỗ màu phụ kẹp cuộn chỉ màu chính quấn từng vòng, đầu chỉ thả một bên
  118: {
    ten: "Ti tuyến mạo",
    id: "hat_ong_chi",
    cho: "nu",
    ve({ R, cx, Y, khoi, nho }) {
      const y0 = Y(-1.96);
      khoi(-1.96, -1.06, (t) => R * (0.7 + 0.2 * Math.sin(Math.PI * t)), MAIN, 50, 5, {
        sac: (u, _t, _x, y) => ((y - y0) % 2 ? (u > 0.4 ? 1 : 0) : 2),
      });
      khoi(-2.42, -2.02, () => R * 1.16, SUB, 51, 6);
      khoi(-1.0, -0.66, () => R * 1.26, SUB, 52, 6);
      // đầu chỉ vàng thả qua đĩa dưới
      for (let y = Y(-1.3); y <= Y(-0.72); y++) nho.push([Math.round(cx + R * 0.24), y, GOLD, 0]);
    },
  },
  // cuộn len: quả cầu màu chính vân sợi chéo hai chiều, hai que đan vàng cắm chéo phía sau
  119: {
    ten: "Nhung cầu mạo",
    id: "hat_cuon_len",
    cho: "chung",
    ve({ R, khoi, cheo }) {
      khoi(-1.9, -0.72, (t) => R * 1.26 * Math.sqrt(1 - ((t - 0.58) / 0.72) ** 2), MAIN, 50, 5, {
        sac: (u, t, x, y) => ((u + t < 0.8 ? x + y : x - y + 400) % 4 < 1 ? 3 : u < -0.1 ? 0 : 1),
      });
      // hai que đan cắm phía sau cuộn, ló đầu vàng nghiêng ra hai bên; góc chéo thì hai que chụm lại một điểm
      for (const b of [-1, 1]) {
        const x = R * (cheo ? 0.32 : 0.46);
        khoi(-2.42, -1.7, () => 1.5, GOLD, b < 0 ? 51 : 52, 4, {
          lech: (t) => b * (x + 3 * (1 - t)),
          sac: () => 0,
        });
      }
    },
  },
  // tổ chim: vành rơm vàng đan que, quả trứng trắng đốm giữa hai quả màu phụ ló lên
  120: {
    ten: "Điểu sào mạo",
    id: "hat_to_chim",
    cho: "nam",
    ve({ R, cx, Y, khoi, nho }) {
      for (const [i, v] of [
        [-0.62, -2.06],
        [0.62, -2.06],
        [0, -2.3],
      ])
        khoi(
          v,
          -1.36,
          (t) => R * 0.42 * Math.sqrt(1 - (1 - Math.min(1, t * 1.1 + 0.3)) ** 2),
          i ? SUB : WHITE,
          i ? 51 : 53,
          i ? 4 : 5,
          { lech: () => R * i, sac: (u) => (u < 0.2 ? 0 : 1) },
        );
      khoi(-1.38, -0.76, (t) => R * (1.3 - 0.22 * t * t), MAIN, 52, 6, {
        sac: (u, _t, x, y) =>
          (x + 2 * y) % 5 === 0 ? 3 : (x - y + 400) % 4 === 0 ? 0 : u > 0.4 ? 2 : 1,
      });
      for (const [i, v] of [
        [-0.12, -1.66],
        [0.02, -1.9],
      ])
        nho.push([Math.round(cx + R * i), Y(v), SUB, 1]);
    },
  },
};
export const MU_TP38_MAU = {
  118: [0xe85878, 0xb88050],
  119: [0x58a0c8, 0xf0c050],
  120: [0xc89850, 0x5890a0],
};

export const CHOANG_TP38 = {
  // bánh lái tàu bằng gỗ: tám tay cầm, trục vàng viền màu phụ
  77: {
    ten: "Đà luân phi phong",
    id: "cloak_banh_lai",
    cho: "nam",
    dai: 0.04,
    xoe: 5.6,
    co: "dung",
    khoet: () => 0,
    ve: tranh(
      [
        ".......bb.......",
        "..b....bb....b..",
        "...b.bbbbbb.b...",
        "....bbbbbbbb....",
        "...bbb.bb.bbb...",
        "..bb.b.bb.b.bb..",
        "..bb..bssb..bb..",
        "bbbbbbsggDbbbbbb",
        "bbbbbbsgGDbbbbbb",
        "..bb..bDDb..bb..",
        "..bb.b.bb.b.bb..",
        "...bbb.bb.bbb...",
        "....bbbbbbbb....",
        "...b.bbbbbb.b...",
        "..b....bb....b..",
      ],
      8,
      (_y0, _cao, day) => day - 15,
      (_a, b, cao) => [MAIN, b < cao * 0.35 ? 3 : 2],
    ),
  },
  // phong thư trắng gấp nắp chữ V, dấu sáp hình trái tim màu phụ, dây buộc vàng
  78: {
    ten: "Hồng nhạn phi phong",
    id: "cloak_phong_thu",
    cho: "nu",
    dai: 0.04,
    xoe: 5.6,
    co: "dung",
    khoet: () => 0,
    ve: tranh(
      [
        ".vvvvvvvvvvvvvv.",
        ".wvwwwwwwwwwwvv.",
        ".wwvwwwwwwwwvwv.",
        ".wwwvwwwwwwvwwv.",
        ".wwwwvsswSSwwwv.",
        ".wwwwssssSSSwwv.",
        ".ggggssssSSSGGG.",
        ".wwwwwsssSSwwwv.",
        ".wwwwwwsSSwwwwv.",
        ".wwwwwwwSwwwwwv.",
        ".wwwwwwwwwwwwwv.",
        ".vvvvvvvvvvvvvv.",
      ],
      8,
      (_y0, _cao, day) => day - 15,
      (_a, b, cao) => [MAIN, b < cao * 0.35 ? 3 : 2],
    ),
  },
};
export const CHOANG_TP38_MAU = { 77: [0x2c6088, 0xd85840], 78: [0x6078b0, 0xe84868] };

export const MA_OUTFIT_TP38 = Object.keys(OUTFITS_TP38);
export const MA_MU_TP38 = Object.keys(MU_TP38);
export const MA_CHOANG_TP38 = Object.keys(CHOANG_TP38);
