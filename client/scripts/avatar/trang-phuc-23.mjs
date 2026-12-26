// Trang phục đợt hai mươi ba (QUYET_DINH_M3 mục 100.4 + 102.4, #2831): y phục 107-110, mũ 73-75, áo choàng 47-48. CHỜ DUYỆT, CHƯA vào gói game. Không có hài: khuôn hài mới (HM-01, 02) còn chờ duyệt.
// Cùng dạng bảng và cùng dải màu quy ước với `trang-phuc-22.mjs`; món nào người dùng tick thì mới nối vào gói.
import { RAMP } from "./layers.mjs";
import { dongNho } from "./trang-phuc-13.mjs";
import { tranh } from "./trang-phuc-14.mjs";
import { B, hinhVat } from "./trang-phuc-15.mjs";
import { gan } from "./trang-phuc-17.mjs";
import { du, vat, vatNu } from "./trang-phuc-2.mjs";

const { GOLD, MAIN, SUB, WHITE } = RAMP;
const TAY = {
  nam: { sleeve: { len: 0.92, flare: 2 }, skirt: vat(2.2) },
  nu: { sleeve: { len: 0.94, flare: 2.6 }, skirt: vatNu(3) },
};

export const OUTFITS_TP23 = {
  // hươu cao cổ đứng nghiêng, cổ dài, chân cao, thân đốm nâu
  107: {
    ten: "Trường cảnh lộc bào",
    id: "outfit_huou_cao_co",
    cho: "chung",
    collar: "cheo",
    belt: true,
    chua_mep: true,
    hem: true,
    cuff: true,
    ...TAY,
    ve: hinhVat(
      [
        "...b.b.......",
        "..gggg.......",
        "ggggkgg......",
        "gG..ggg......",
        "....bgg......",
        "....ggb......",
        "....bgg......",
        "....ggbgggg..",
        "....gbggbggb.",
        "....ggbggbg.b",
        "....g.ggg.g.b",
        "....g.g.g.g..",
        "....g.g.g.g..",
        "....b.b.b.b..",
      ],
      2,
    ),
  },
  // chuồn chuồn nhìn từ trên: bốn cánh trong, đuôi dài có đốt
  108: {
    ten: "Tinh đình quần",
    id: "outfit_chuon_chuon",
    cho: "nu",
    collar: "tim",
    belt: true,
    chua_mep: true,
    hem: true,
    cuff: true,
    ...TAY,
    ve: hinhVat(
      [
        "....ksssk....",
        "....kssSk....",
        ".www.sSs.www.",
        "wwwwwsSswwwwv",
        ".vwwwsSswwwv.",
        "......S......",
        ".wwwwsSswwwv.",
        "wwwwwsSswwwwv",
        ".vww..S..wvv.",
        "......s......",
        "......S......",
        "......s......",
        "......k......",
      ],
      2,
    ),
  },
  // đàn tỳ bà: thùng gỗ giọt nước, dây trắng, trục đàn hai bên
  109: {
    ten: "Tỳ bà bào",
    id: "outfit_ty_ba",
    cho: "nam",
    collar: "cheo",
    belt: true,
    chua_mep: true,
    hem: true,
    cuff: true,
    ...TAY,
    ve: hinhVat(
      [
        ".....kkk.....",
        "...gkkbkkg...",
        ".....kbk.....",
        "...gkkbkkg...",
        ".....kbk.....",
        ".....wsw.....",
        "....swswS....",
        "....swswS....",
        "...sswswsS...",
        "..ssswswssS..",
        "..skswswskS..",
        "..ssswswssS..",
        "..ssgggggsS..",
        "...sssssSS...",
        "....SSSSS....",
      ],
      2,
    ),
  },
  // đèn bí ngô cười: mắt tam giác và miệng răng cưa sáng vàng
  110: {
    ten: "Nam qua đăng bào",
    id: "outfit_den_bi_ngo",
    cho: "chung",
    collar: "cheo",
    belt: true,
    chua_mep: true,
    hem: true,
    cuff: true,
    ...TAY,
    ve: hinhVat(
      [
        "......bb.....",
        ".....bb......",
        "..sSSbbSSsS..",
        ".sSSDSSSDSsS.",
        "sSkkSDSDSkkSD",
        "SkggkSDSkggkD",
        "SSDSSkkSSSDSD",
        "SkSSSSSSSSSkD",
        "SkgkgkgkgkgkD",
        ".SkgggggggkD.",
        "..SSkkkkkDD..",
        "...DDDSDDD...",
      ],
      2,
    ),
  },
};
/** Màu gốc (chính, phụ) khi chưa nhuộm. */
export const OUTFITS_TP23_MAU = {
  107: [0x3c8c68, 0xe8a84c],
  108: [0x7c60b0, 0x38c0b8],
  109: [0x34507c, 0xd08848],
  110: [0x4c3c68, 0xe87420],
};

export const MU_TP23 = {
  // kỳ lân trắng: sừng vàng xoắn giữa trán, bờm hồng phủ đỉnh và gáy
  73: {
    ten: "Mũ kỳ lân",
    id: "hat_ky_lan",
    cho: "nu",
    ve({ L, R, T, cx, ngang, sau, Y, khoi, nho }) {
      khoi(-1.86, -0.74, (t) => R * 1.12 * Math.sqrt(Math.min(1, 0.42 + t * 1.6)), WHITE, 50, 5);
      const c = Math.round(cx);
      const v = Math.round(R);
      const t0 = Y(-1.86);
      // tai nhỏ lòng hồng
      const TAI = ["w..", "ws.", "wsw", "www"];
      if (ngang) gan(L, T, TAI, c - 3, t0 - 2, 49, 4);
      else for (const s of [-1, 1]) gan(L, T, TAI, s < 0 ? c - v + 1 : c + v - 4, t0 - 2, 49, 4, s > 0); // prettier-ignore
      // sừng
      dongNho(nho, [".g", "gg", "Gg", "gG", "Gg"], B, ngang ? c + 2 : c - 1, Math.max(1, t0 - 4));
      // bờm: gáy phủ cả dải, phía trước chỉ có mái
      for (let y = t0; y <= Y(-0.74); y++)
        for (let x = 1; x < T.w - 1; x++) {
          if (L.at(x, y) !== WHITE) continue;
          const i = x - c;
          const j = y - t0;
          const bom = sau
            ? Math.abs(i) < 4
            : ngang
              ? i < -1 - j * 0.5 && i > -v
              : j < 3 && Math.abs(i) < 5 - j;
          if (bom) nho.push([x, y, SUB, du(i + (j >> 1), 3) === 0 ? 1 : 0]);
        }
      if (sau) return;
      if (ngang) dongNho(nho, ["k", "k"], B, c + 3, Y(-1.3));
      else dongNho(nho, ["k....k", "k....k"], B, c - 3, Y(-1.3));
    },
  },
  // cây thông hai tầng phủ tuyết, quả châu, sao vàng
  74: {
    ten: "Mũ cây thông",
    id: "hat_cay_thong",
    cho: "chung",
    ve({ L, R, T, cx, Y, khoi, nho }) {
      khoi(-2.24, -1.4, (t) => R * (0.14 + 0.72 * t), MAIN, 50, 5);
      khoi(-1.44, -0.72, (t) => R * (0.62 + 0.64 * t), MAIN, 50, 5);
      const c = Math.round(cx);
      // tuyết đọng ở chót cành, bóng dưới tầng trên
      for (const v of [-1.4, -0.72])
        for (let x = 1; x < T.w - 1; x++) {
          const y = Y(v) - 1;
          if (L.at(x, y) !== MAIN) continue;
          const k = du(x - c, 4);
          if (k < 2) nho.push([x, y, WHITE, 0]);
          if (k === 0) nho.push([x, y - 1, WHITE, 0]);
          if (v < -1 && L.at(x, y + 1) === MAIN) nho.push([x, y + 1, MAIN, 3]);
        }
      // quả châu so le
      for (const [i, v, r] of [
        [0, -1.72, SUB],
        [-5, -1.1, GOLD],
        [-1, -1.02, SUB],
        [4, -1.12, GOLD],
      ])
        // prettier-ignore
        nho.push([c + i, Y(v), r, 0], [c + i - 1, Y(v), r, 0]);
      dongNho(nho, ["..g..", "ggggg", ".ggg.", ".g.g."], B, c - 3, Math.max(1, Y(-2.24) - 3));
    },
  },
  // núi lửa: sườn đá, dung nham chảy từ miệng, khói trắng
  75: {
    ten: "Mũ hoả sơn",
    id: "hat_hoa_son",
    cho: "nam",
    ve({ L, R, T, cx, Y, khoi, nho }) {
      khoi(-1.9, -0.72, (t) => R * (0.5 + 0.72 * t), MAIN, 50, 5);
      const c = Math.round(cx);
      const t0 = Y(-1.86);
      gan(L, T, ["..ww.w.", ".wwwww.", "wwWwwwW", ".WWwWW."], c - 3, Math.max(1, t0 - 4), 49, 4);
      for (let y = t0; y <= Y(-0.72); y++)
        for (let x = 1; x < T.w - 1; x++) {
          if (L.at(x, y) !== MAIN) continue;
          const i = x - c;
          const j = y - t0;
          // miệng nóng sáng, ba dòng dung nham mảnh dài ngắn khác nhau chảy loe theo sườn
          const k = Math.floor(i / (1 + j * 0.05));
          const chay = { 0: 9, "-1": 6, 3: 5, "-4": 7 }[k] ?? 0;
          if (j < 1) nho.push([x, y, GOLD, 0]);
          else if (j < chay) nho.push([x, y, ...(k === 0 && j < 5 ? [GOLD, 1] : [SUB, 1])]);
          else if (du(i * 5 + j * 3, 7) < 2) nho.push([x, y, MAIN, 3]);
        }
    },
  },
};
export const MU_TP23_MAU = {
  73: [0xb8c8e8, 0xf078a8],
  74: [0x3c8c50, 0xe04848],
  75: [0x745448, 0xf05820],
};

export const CHOANG_TP23 = {
  // nơ lụa lớn hai quai, nút giữa, đuôi nơ buông
  47: {
    ten: "Đại kết phi phong",
    id: "cloak_no_lua",
    cho: "nu",
    dai: 0.04,
    xoe: 5.9,
    co: "dung",
    khoet: () => 0,
    ve: tranh(
      [
        "..sss......sss..",
        ".ssssss..ssssss.",
        "sswwssSssSsswwss",
        "sswwwsSssSswwwss",
        "ssswssDssDsswsss",
        "SssssSDssDSssssS",
        ".SSSSSsDDsSSSSS.",
        "..SSS.ssss.SSS..",
        ".....sss.sss....",
        "....sssS.Ssss...",
        "....ssS...Sss...",
        "...sssS...Ssss..",
        "...ssS.....Sss..",
        "..gsS.......Ssg.",
      ],
      8,
      (_y0, _cao, day) => day - 16,
      (_a, b, cao) => [MAIN, b < cao * 0.35 ? 3 : 2],
    ),
  },
  // mây dông phóng một tia sét lớn, hai tia nhỏ
  48: {
    ten: "Lôi vân phi phong",
    id: "cloak_may_set",
    cho: "nam",
    dai: 0.04,
    xoe: 6.1,
    co: "dung",
    khoet: () => 0,
    ve: tranh(
      [
        "......wwww......",
        "...wwwwwwsww....",
        "..wwwwwwwwwwsw..",
        ".wwswwwwswwwwss.",
        ".wsssswwsssswsS.",
        "..SSssSSsssSSS..",
        ".......gggg.....",
        ".g....gggG...g..",
        ".gg..gggG...gg..",
        "..g..gggggg.g...",
        ".g......ggG..g..",
        ".......ggG......",
        "......ggG.......",
        "......gG........",
        ".....g..........",
      ],
      8,
      (_y0, _cao, day) => day - 16,
      (_a, b, cao) => [MAIN, b < cao * 0.35 ? 3 : 2],
    ),
  },
};
export const CHOANG_TP23_MAU = { 47: [0x4c3c78, 0xf080a8], 48: [0x303c5c, 0x98a4c8] };

export const MA_OUTFIT_TP23 = Object.keys(OUTFITS_TP23);
export const MA_MU_TP23 = Object.keys(MU_TP23);
export const MA_CHOANG_TP23 = Object.keys(CHOANG_TP23);
