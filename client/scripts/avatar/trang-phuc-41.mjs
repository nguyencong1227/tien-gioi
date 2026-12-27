// Trang phục đợt bốn mươi mốt (QUYET_DINH_M3 mục 100.4 + 102.4, #2831): y phục 179-182, mũ 127-129, áo choàng 83-84. CHỜ DUYỆT, CHƯA vào gói game. Không có hài: khuôn hài mới (HM-01, 02) còn chờ duyệt.
// Cùng dạng bảng và cùng dải màu quy ước với `trang-phuc-40.mjs`; món nào người dùng tick thì mới nối vào gói.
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

// lục địa trên quả địa cầu (MU-129), cột 5 là giữa
const DAT = ["..ss...", ".sss..ss", "..ss.sss", "...s.ss."];

export const OUTFITS_TP41 = {
  // tên lửa trắng: mũi và cánh màu phụ, cửa tròn sẫm, lửa vàng dưới đuôi
  179: {
    ten: "Phi hoả bào",
    id: "outfit_ten_lua",
    cho: "nam",
    ...AO,
    ve: hinhVat(
      [
        "......s......",
        ".....sss.....",
        "....sssSS....",
        "....wwwWW....",
        "....wkkkW....",
        "....wkwkW....",
        "....wkkkW....",
        "....wwwWW....",
        "..sswwwWWSS..",
        ".ssswwwWWSSS.",
        ".ss.sssSS.SS.",
        ".....ggg.....",
        "......g......",
      ],
      1,
    ),
  },
  // bánh vòng: kem màu phụ rắc cốm trắng vàng, viền bánh vàng ở đáy
  180: {
    ten: "Điềm hoàn quần",
    id: "outfit_banh_vong",
    cho: "nu",
    ...AO,
    ve: hinhVat(
      [
        "....sssss....",
        "..sswsssgSS..",
        ".sssssssssSS.",
        ".swsssssswSS.",
        "sssss...ssgSS",
        "sgss.....ssSS",
        "ssss.....wsSS",
        "swss.....ssSS",
        "sssss...sssSS",
        ".sssgssswsSS.",
        ".gssssssssSG.",
        "..ggsswssGG..",
        "....gGGGG....",
      ],
      1,
    ),
  },
  // đầu heo con màu phụ: tai vểnh, mõm trắng hai lỗ mũi, nơ vàng
  181: {
    ten: "Hồng trư bào",
    id: "outfit_heo_con",
    cho: "chung",
    ...AO,
    ve: hinhVat(
      [
        ".ss.......SS.",
        ".sss.....SSS.",
        ".ssssssssSSS.",
        "..sssssssSS..",
        ".sssssssssSS.",
        ".skkssssskkS.",
        ".skkssssskkS.",
        ".ssswwwwwsSS.",
        ".sswwkwkwwSS.",
        ".sswwkwkwwSS.",
        "..sswwwwwSS..",
        "...sssssSS...",
        "....ggkgG....",
      ],
      1,
    ),
  },
  // tàu ngầm vàng: tháp màu phụ, kính tiềm vọng, ba cửa tròn, bọt trắng
  182: {
    ten: "Tiềm thuỷ bào",
    id: "outfit_tau_ngam",
    cho: "nam",
    ...AO,
    ve: hinhVat(
      [
        "....kk.......",
        ".....k.......",
        ".....k.......",
        "...sssS......",
        "...sssS......",
        "..ggggggggG.s",
        ".gggggggggGGs",
        "ggwkgwkgwkgGs",
        "ggkkgkkgkkgGs",
        ".gggggggggGGs",
        "..GGGGGGGGG.s",
        "w...w....w...",
        "..w....w...w.",
      ],
      1,
    ),
  },
};
/** Màu gốc (chính, phụ) khi chưa nhuộm. */
export const OUTFITS_TP41_MAU = {
  179: [0x404878, 0xe05848],
  180: [0xa07858, 0xf088a8],
  181: [0x70a0a8, 0xf0a0a8],
  182: [0x3878a0, 0xd86048],
};

export const MU_TP41 = {
  // bóng đèn: bầu tròn màu chính có vệt loá trắng, dây tóc sẫm, đui ren và đế màu phụ
  127: {
    ten: "Minh đăng mạo",
    id: "hat_bong_den",
    cho: "nam",
    ve({ R, cx, Y, sau, khoi, nho }) {
      khoi(
        -2.56,
        -1.42,
        (t) => R * 0.84 * Math.sqrt(Math.max(0.2, 1 - ((t - 0.46) / 0.62) ** 2)),
        MAIN,
        50,
        5,
        { sac: (u) => (u > 0.5 ? 1 : 0) },
      );
      khoi(-1.42, -0.96, () => R * 0.56, SUB, 51, 6, { sac: (_u, _t, _x, y) => (y % 2 ? 2 : 0) });
      khoi(-0.96, -0.72, () => R * 1.12, SUB, 52, 6.5, { sac: (u) => (u > 0.4 ? 1 : 0) });
      const x = Math.round(cx);
      for (let y = Y(-1.42) - 3; y < Y(-1.42); y++)
        for (const i of [-1, 0]) nho.push([x + i, y, GRIP, 1]);
      const s = sau ? 1 : -1;
      for (const j of [0, 1])
        nho.push([Math.round(cx + s * R * 0.5) - (sau ? 1 : 0), Y(-2.3) + j, WHITE, 0]);
    },
  },
  // vỏ sò: mặt vỏ xoè nan màu chính, viên ngọc trắng trước gốc nan, đế màu phụ
  128: {
    ten: "Trân bối mạo",
    id: "hat_vo_so",
    cho: "nu",
    ve({ R, cx, Y, khoi, nho }) {
      khoi(
        -2.5,
        -1.0,
        (t) =>
          R *
          (t < 0.42
            ? 1.34 * Math.sqrt(1 - ((0.42 - t) / 0.42) ** 2 * 0.86)
            : 1.34 - 1.5 * (t - 0.42)),
        MAIN,
        50,
        5,
        { sac: (u) => (Math.floor((u + 1) * 3.5) % 2 ? 2 : 0) },
      );
      khoi(-0.98, -0.72, () => R * 1.14, SUB, 51, 6, { sac: (u) => (u > 0.4 ? 1 : 0) });
      const x = Math.round(cx);
      for (let j = 0; j < 4; j++)
        for (const i of [-2, -1, 0, 1])
          if ((j % 3 && i > -3) || Math.abs(i + 0.5) < 1)
            nho.push([x + i, Y(-1.0) - 3 + j, WHITE, i > 0 || j > 2 ? 1 : 0]);
    },
  },
  // quả địa cầu: cầu màu chính, lục địa màu phụ, trục và đế vàng
  129: {
    ten: "Địa cầu mạo",
    id: "hat_dia_cau",
    cho: "chung",
    ve({ R, cx, Y, sau, khoi, nho }) {
      const s = sau ? -1 : 1;
      khoi(
        -2.36,
        -1.0,
        (t) => R * 0.86 * Math.sqrt(Math.max(0.1, 1 - (1 - 2 * t) ** 2 * 0.82)),
        MAIN,
        50,
        5,
        { sac: (u) => (u > 0.55 ? 2 : u > 0 ? 1 : 0) },
      );
      khoi(-2.52, -2.36, () => R * 0.2, GOLD, 51, 6);
      khoi(-0.98, -0.72, () => R * 1.12, GOLD, 52, 6, { sac: (u) => (u > 0.4 ? 1 : 0) });
      DAT.forEach((h, j) =>
        [...h].forEach((c, i) => {
          if (c === "s")
            nho.push([
              Math.round(cx) - (sau ? 1 : 0) + s * (i - 5),
              Y(-2.24) + 2 + j,
              SUB,
              i > 6 ? 1 : 0,
            ]);
        }),
      );
    },
  },
};
export const MU_TP41_MAU = {
  127: [0xf8d858, 0x8890a0],
  128: [0xf0a0b0, 0xe8c070],
  129: [0x4890d0, 0x60b060],
};

export const CHOANG_TP41 = {
  // nhện đen lớn thả mình từ sợi tơ trắng, vân màu phụ trên lưng, mắt trắng, nanh vàng
  83: {
    ten: "Tri thù phi phong",
    id: "cloak_nhen",
    cho: "nam",
    dai: 0.04,
    xoe: 5.6,
    co: "dung",
    khoet: () => 0,
    ve: tranh(
      [
        ".......ww.......",
        ".......ww.......",
        "..k....ww....k..",
        ".k.k..kkkk..k.k.",
        "k..kkkkkkkkkk..k",
        "k...kkksskkk...k",
        "..kkkkksskkkkk..",
        ".k..kkkkkkkk..k.",
        "k..kkkksskkkk..k",
        "k.k.kkkkkkkk.k.k",
        "..k..kkkkkk..k..",
        ".k...kwkkwk...k.",
        ".k....kkkk....k.",
        "......g..g......",
        "................",
      ],
      8,
      (_y0, _cao, day) => day - 15,
      (_a, b, cao) => [MAIN, b < cao * 0.35 ? 3 : 2],
    ),
  },
  // nhà nấm: mái màu phụ đốm trắng, tường trắng, cửa sẫm, cửa sổ và thềm vàng
  84: {
    ten: "Cô ốc phi phong",
    id: "cloak_nha_nam",
    cho: "nu",
    dai: 0.04,
    xoe: 5.6,
    co: "dung",
    khoet: () => 0,
    ve: tranh(
      [
        ".....ssssss.....",
        "...ssswwsssSS...",
        "..swwsssssssSS..",
        ".sswwssswwsssSS.",
        ".ssssssswwsssSS.",
        "sswwssssssswwsSS",
        "sswwssssssswwsSS",
        "ssssssssssssssSS",
        "...wwwwwwwwWW...",
        "...wggwwkkwwW...",
        "...wggwkkkkwW...",
        "...wwwwkkgkwW...",
        "...wwwwkkkkwW...",
        "...wwwwkkkkwW...",
        "..gggggggggggG..",
      ],
      8,
      (_y0, _cao, day) => day - 15,
      (_a, b, cao) => [MAIN, b < cao * 0.35 ? 3 : 2],
    ),
  },
};
export const CHOANG_TP41_MAU = { 83: [0xa098b8, 0xe05050], 84: [0x509078, 0xe06050] };

export const MA_OUTFIT_TP41 = Object.keys(OUTFITS_TP41);
export const MA_MU_TP41 = Object.keys(MU_TP41);
export const MA_CHOANG_TP41 = Object.keys(CHOANG_TP41);
