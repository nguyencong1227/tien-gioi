// Trang phục đợt bốn mươi bốn (QUYET_DINH_M3 mục 100.4 + 102.4, #2831): y phục 191-194, mũ 136-138, áo choàng 89-90. CHỜ DUYỆT, CHƯA vào gói game. Không có hài: khuôn hài mới (HM-01, 02) còn chờ duyệt.
// Cùng dạng bảng và cùng dải màu quy ước với `trang-phuc-43.mjs`; món nào người dùng tick thì mới nối vào gói.
import { RAMP } from "./layers.mjs";
import { tranh } from "./trang-phuc-14.mjs";
import { hinhVat } from "./trang-phuc-15.mjs";
import { vat, vatNu } from "./trang-phuc-2.mjs";

const { GOLD, GRIP, MAIN, SUB, WHITE } = RAMP;
const TAY = {
  nam: { sleeve: { len: 0.92, flare: 2 }, skirt: vat(2.2) },
  nu: { sleeve: { len: 0.94, flare: 2.6 }, skirt: vatNu(3) },
};
const AO = { collar: "cheo", belt: true, chua_mep: true, hem: true, cuff: true, ...TAY };

// thứ tự ô màu trước / sau (MU-136), trái tim và vệt loá (MU-137), đường nối bóng rổ (MU-138)
const O_TRUOC = ["mws", "sgm", "wmg"];
const O_SAU = ["gsw", "wms", "smg"];
const TIM = ["ww.ww", "wwwww", ".www.", "..w.."];
const LOA = [".....", ".ww..", "w....", "....."];
const NOI = [
  ".....k.....",
  ".k...k...k.",
  "..k..k..k..",
  "..k..k..k..",
  "kkkkkkkkkkk",
  "..k..k..k..",
  "..k..k..k..",
  ".k...k...k.",
];
const NOI_NHO = NOI.filter((_h, i) => i !== 3);

export const OUTFITS_TP44 = {
  // ti vi cổ: thùng màu phụ, hai râu vàng, màn hình tối có tam giác phát trắng, hai núm vàng
  191: {
    ten: "Quang ảnh bào",
    id: "outfit_ti_vi",
    cho: "nam",
    ...AO,
    ve: hinhVat(
      [
        "..g.......g..",
        "...g.....g...",
        "....g...g....",
        ".sssssssssSS.",
        "sskkkkkkkssSS",
        "skkwkkkkkksgS",
        "skkwwwkkkkssS",
        "skkwwwwwkksgS",
        "skkwwwkkkkssS",
        "skkwkkkkkkskS",
        "sskkkkkkksskS",
        ".sssssssssSS.",
        "..kk.....kk..",
      ],
      1,
    ),
  },
  // gấu bông nhìn thẳng: tai lòng trắng, mõm trắng, nơ vàng dưới cổ
  192: {
    ten: "Nhung hùng quần",
    id: "outfit_gau_bong",
    cho: "nu",
    ...AO,
    ve: hinhVat(
      [
        ".sss.....SSS.",
        "sswws...swwSS",
        "sswsssssssWSS",
        ".sssssssssSS.",
        ".sskkssskkSS.",
        ".sskkssskkSS.",
        ".ssswwwwwSSS.",
        "..swwkkkwwS..",
        "..swwwkwwwS..",
        "...swwwwwS...",
        "..ggg.g.ggG..",
        "..gggggggGG..",
        "..ggg.g.ggG..",
      ],
      1,
    ),
  },
  // ổ khoá: càng trắng, thân màu phụ đinh vàng, lỗ khoá sẫm viền vàng
  193: {
    ten: "Kim toả bào",
    id: "outfit_o_khoa",
    cho: "chung",
    ...AO,
    ve: hinhVat(
      [
        "....wwwww....",
        "...wwwwwww...",
        "..www...wWW..",
        "..ww.....WW..",
        "..ww.....WW..",
        ".gssssssssSg.",
        ".sssssssssSS.",
        ".ssssgggssSS.",
        ".sssgkkkgsSS.",
        ".sssgkkkgsSS.",
        ".ssssgkgssSS.",
        ".ssssgkgssSS.",
        ".gssssssssSg.",
      ],
      1,
    ),
  },
  // que kem cắn một góc: vỏ màu phụ chảy trên kem trắng, vụn vàng, que gỗ vàng
  194: {
    ten: "Băng côn bào",
    id: "outfit_que_kem",
    cho: "chung",
    ...AO,
    ve: hinhVat(
      [
        "...sssss.....",
        "..ssssss.....",
        "..swwsssssS..",
        "..swsssssSS..",
        "..sssgsssSS..",
        "..sssssgsSS..",
        "..sgsssssSS..",
        "..wwswwwsww..",
        "..wwwwwwwWW..",
        "..wwwwwwwWW..",
        ".....ggG.....",
        ".....ggG.....",
        ".....ggG.....",
      ],
      1,
    ),
  },
};
/** Màu gốc (chính, phụ) khi chưa nhuộm. */
export const OUTFITS_TP44_MAU = {
  191: [0x508078, 0xa85838],
  192: [0xd890a8, 0x9c6840],
  193: [0x6870a8, 0xb84848],
  194: [0x68a8c0, 0x7c4830],
};

export const MU_TP44 = {
  // khối lập phương xoay màu: khối sẫm, ba hàng ba cột ô màu; nhìn sau đổi thứ tự ô
  136: {
    ten: "Huyền phương mạo",
    id: "hat_ru_bich",
    cho: "nam",
    ve({ R, cx, Y, sau, khoi, nho }) {
      const x = Math.round(cx - 0.5);
      khoi(R > 6 ? -2.48 : -2.42, -0.72, () => R * 1.1, GRIP, 50, 5, {
        lech: () => x - cx,
        sac: () => 3,
      });
      const y = Y(-0.72) - 8;
      const o = sau ? O_SAU : O_TRUOC;
      for (let j = 0; j < 8; j++)
        for (let i = 0; i < 11; i++) {
          const c = i % 4 === 3 || j % 3 === 2 ? "k" : o[Math.floor(j / 3)][Math.floor(i / 4)];
          nho.push([
            x - 5 + i,
            y + j,
            { k: GRIP, m: MAIN, s: SUB, w: WHITE, g: GOLD }[c],
            c === "k" ? 3 : 0,
          ]);
        }
    },
  },
  // bánh hạnh nhân kẹp kem: hai vỏ màu chính, viền chân bánh, kem màu phụ ở giữa, trái tim trắng phía trước; nhìn sau chỉ có vệt loá
  137: {
    ten: "Hạnh nhân bính mạo",
    id: "hat_macaron",
    cho: "nu",
    ve({ R, cx, Y, ngang, sau, khoi, nho }) {
      const x = Math.round(cx - 0.5);
      const o = { lech: () => x - cx };
      khoi(
        -2.3,
        -1.46,
        (t) => R * 1.14 * Math.sqrt(Math.max(0.3, 1 - ((t - 1) / 1.1) ** 2)),
        MAIN,
        50,
        5,
        o,
      );
      khoi(-1.44, -1.14, () => R * 1.04, SUB, 49, 4, o);
      khoi(-1.12, -0.72, (t) => R * (1.14 - 0.12 * t * t), MAIN, 50, 5, o);
      const h = sau ? LOA : TIM;
      const g = x + (ngang ? 1 : 0);
      h.forEach((r, j) =>
        [...r].forEach((c, i) => {
          if (c !== ".") nho.push([g - 2 + i, Y(-1.46) - 3 - (sau ? 1 : 0) + j, WHITE, 0]);
        }),
      );
    },
  },
  // quả bóng rổ: cầu màu chính, đường nối sẫm cong hai bên, đai màu phụ ôm trán
  138: {
    ten: "Lam cầu mạo",
    id: "hat_bong_ro",
    cho: "chung",
    ve({ R, cx, Y, ngang, khoi, nho }) {
      const x = Math.round(cx - 0.5);
      khoi(
        -2.4,
        -0.98,
        (t) => R * 1.14 * Math.sqrt(Math.max(0.2, 1 - ((t - 0.56) / 0.62) ** 2)),
        MAIN,
        50,
        5,
        { lech: () => x - cx },
      );
      khoi(-0.96, -0.72, () => R * 1.12, SUB, 51, 6, { lech: () => x - cx });
      const g = x + (ngang ? 1 : 0);
      // cỡ nhỏ thấp hơn một hàng
      const noi = R > 6 ? NOI : NOI_NHO;
      noi.forEach((r, j) =>
        [...r].forEach((c, i) => {
          if (c !== ".") nho.push([g - 5 + i, Y(-0.98) - noi.length + j, GRIP, 3]);
        }),
      );
    },
  },
};
export const MU_TP44_MAU = {
  136: [0xd84040, 0x3878d0],
  137: [0xf0a0b8, 0xf8e8c8],
  138: [0xe08038, 0x3c5080],
};

export const CHOANG_TP44 = {
  // cúp vàng hai quai: miệng rộng có vệt loá trắng, hình thoi màu phụ, đế màu phụ gắn bảng trắng
  89: {
    ten: "Kim bôi phi phong",
    id: "cloak_cup_vang",
    cho: "nam",
    dai: 0.04,
    xoe: 5.6,
    co: "dung",
    khoet: () => 0,
    ve: tranh(
      [
        "................",
        "...gggggggggg...",
        ".gggggwgggggggG.",
        ".g.ggwwgggggg.G.",
        ".g.ggwgssggGg.G.",
        ".gggggssssgGggG.",
        "...ggggssggGg...",
        "....gggggggG....",
        ".....gggggG.....",
        ".......gg.......",
        ".......gg.......",
        ".....gggggg.....",
        "....sssssssS....",
        "....swwwwwwS....",
        "....sssssssS....",
      ],
      8,
      (_y0, _cao, day) => day - 15,
      (_a, b, cao) => [MAIN, b < cao * 0.35 ? 3 : 2],
    ),
  },
  // cây thông ba tầng màu phụ: sao vàng, quả châu vàng và trắng, gốc sẫm
  90: {
    ten: "Tùng quang phi phong",
    id: "cloak_cay_thong",
    cho: "nu",
    dai: 0.04,
    xoe: 5.6,
    co: "dung",
    khoet: () => 0,
    ve: tranh(
      [
        ".......gg.......",
        "......gggg......",
        ".......sS.......",
        "......ssSS......",
        ".....swsSSS.....",
        "....ssssSgSS....",
        "......ssSS......",
        ".....gsSSSS.....",
        "....ssgswSSS....",
        "...ssssgwSSSS...",
        "....ssssSSSS....",
        "...wsssgSSgSS...",
        "..ssgssSSwSSSS..",
        ".......kk.......",
        "......kkkk......",
      ],
      8,
      (_y0, _cao, day) => day - 15,
      (_a, b, cao) => [MAIN, b < cao * 0.35 ? 3 : 2],
    ),
  },
};
export const CHOANG_TP44_MAU = { 89: [0x384878, 0xb83040], 90: [0xb84050, 0x3c8850] };

export const MA_OUTFIT_TP44 = Object.keys(OUTFITS_TP44);
export const MA_MU_TP44 = Object.keys(MU_TP44);
export const MA_CHOANG_TP44 = Object.keys(CHOANG_TP44);
