// Trang phục đợt mười sáu (QUYET_DINH_M3 mục 100.4 + 102.4, #2831): y phục 79-82, mũ 52-54, áo choàng 33-34. CHỜ DUYỆT, CHƯA vào gói game. Không có hài: khuôn hài mới (HM-01, 02) còn chờ duyệt.
// Cùng dạng bảng và cùng dải màu quy ước với `trang-phuc-15.mjs`; món nào người dùng tick thì mới nối vào gói.
import { RAMP } from "./layers.mjs";
import { dongNho } from "./trang-phuc-13.mjs";
import { tranh } from "./trang-phuc-14.mjs";
import { B, hinhVat } from "./trang-phuc-15.mjs";
import { du, vat, vatNu } from "./trang-phuc-2.mjs";

const { MAIN, WHITE } = RAMP;

export const OUTFITS_TP16 = {
  // gấu trúc nhìn thẳng, khóm trúc dưới cằm
  79: {
    ten: "Hùng miêu trúc y",
    id: "outfit_hung_mieu",
    cho: "chung",
    collar: "cheo",
    belt: true,
    chua_mep: true,
    hem: true,
    cuff: true,
    nam: { sleeve: { len: 0.92, flare: 2 }, skirt: vat(2.2) },
    nu: { sleeve: { len: 0.94, flare: 2.5 }, skirt: vatNu(2.8) },
    ve: hinhVat(
      [
        "kk.........kk",
        "kkkwwwwwwwkkk",
        ".kwwwwwwwwwk.",
        ".wwwwwwwwwwW.",
        ".wkkwwwwwkkW.",
        "wkkkkwwwkkkkW",
        "wkwkkwwwkkwkW",
        "wkkkwwkwwkkkW",
        ".wwwwkkkwwWW.",
        "s.wwwwkwwWW.s",
        "ss.wwwwwWW.ss",
        "sSssSsssSssSs",
        ".s.sS.s.Ss.s.",
      ],
      1,
    ),
  },
  // bò sữa: một mảng đen trùm nửa mặt
  80: {
    ten: "Nhũ ngưu thường phục",
    id: "outfit_nhu_nguu",
    cho: "nam",
    collar: "cheo",
    belt: true,
    chua_mep: true,
    hem: true,
    cuff: true,
    nam: { sleeve: { len: 0.9, flare: 1.9 }, skirt: vat(2.2) },
    nu: { sleeve: { len: 0.92, flare: 2.4 }, skirt: vatNu(2.8) },
    ve: hinhVat(
      [
        "g...........g",
        "gg.kkwwwww.gG",
        ".ggkkkwwwwGG.",
        "kkkkkkkwwwwww",
        ".kkkkkkwwwwW.",
        "..kwkkwwwkw..",
        "..kkkkwwwkw..",
        "..kkkwwwwwW..",
        "..wsssssssW..",
        "..ssksssksS..",
        "..sssssssSS..",
        "...sSSSSSS...",
      ],
      2,
    ),
  },
  // cá voi phun nước trên sóng
  81: {
    ten: "Lam kình hải y",
    id: "outfit_lam_kinh",
    cho: "nu",
    collar: "tim",
    belt: true,
    chua_mep: true,
    hem: false,
    cuff: false,
    nam: { sleeve: { len: 0.9, flare: 2 }, skirt: vat(2.2) },
    nu: { sleeve: { len: 0.94, flare: 2.8 }, skirt: vatNu(3) },
    ve: hinhVat(
      [
        "..w...w......",
        ".w.w.w.w..s.s",
        "....w.....sss",
        "..sssss....S.",
        ".ssssssss..S.",
        "ssssssssssSS.",
        "sskssssssSSS.",
        "ssssssssSSSS.",
        "wwwwwwwSSSS..",
        ".wvwvwwSSS...",
        "...www.......",
        "ww..ww..ww..w",
        "wwwwwwwwwwwww",
      ],
      1,
    ),
  },
  // xương rồng nở hoa giữa cát
  82: {
    ten: "Tiên nhân chưởng sa y",
    id: "outfit_xuong_rong",
    cho: "nam",
    collar: "cheo",
    belt: true,
    chua_mep: true,
    hem: false,
    cuff: true,
    nam: { sleeve: { len: 0.92, flare: 2 }, skirt: vat(2.2) },
    nu: { sleeve: { len: 0.92, flare: 2.5 }, skirt: vatNu(2.8) },
    ve: hinhVat(
      [
        ".....w.w.....",
        "....wwgww....",
        ".....sss.....",
        ".....ssS..ss.",
        ".ss..swS..sS.",
        ".sS..ssS..sS.",
        ".sS..ssSsssS.",
        ".sssssSSSSS..",
        "..SSSssS.....",
        ".....swS.....",
        ".....ssS.....",
        "ggggGssSGgggg",
        "gGgggGGggGggG",
        "GGGgGGGGGGgGG",
      ],
      0,
    ),
  },
};
/** Màu gốc (chính, phụ) khi chưa nhuộm. */
export const OUTFITS_TP16_MAU = {
  79: [0x3c6448, 0x90cc58],
  80: [0x486c94, 0xf0a0a8],
  81: [0x24487c, 0x60b4ec],
  82: [0xc8603c, 0x48a058],
};

export const MU_TP16 = {
  // cún con: hai tai nâu cụp dài hai bên, mõm trắng
  52: {
    ten: "Mũ cún con",
    id: "hat_cun_con",
    cho: "chung",
    ve({ L, R, T, cx, ngang, sau, Y, khoi, nho }) {
      khoi(-1.92, -0.74, (t) => R * 1.12 * Math.sqrt(Math.min(1, 0.42 + t * 1.6)), MAIN, 50, 5);
      const c = Math.round(cx);
      const v = Math.round(R);
      const t0 = Y(-1.92);
      // tai rủ: gốc ở đỉnh, chót tròn chùng xuống ngang thái dương
      const TAI = [".SS.", "sSSS", "sSSS", "sSSS", "sSSS", "sSSS", "sSSS", "SSSS", ".SS."];
      for (const s of [-1, 1]) {
        if (ngang && s > 0) continue;
        TAI.forEach((h, j) =>
          [...(s > 0 ? [...h].reverse().join("") : h)].forEach((q, i) => {
            const x = (ngang ? c - 4 : s < 0 ? c - v - 2 : c + v - 2) + i;
            const y = t0 + 1 + j;
            if (B[q] && y > 0 && x > 0 && x < T.w - 1) L.put(x, y, ...B[q], 53, 5.6);
          }),
        );
      }
      if (sau) return;
      if (ngang) {
        ["ww", "wk", "ww"].forEach((h, j) => [...h].forEach((q, i) => L.put(c + v + i, Y(-1.3) + j, ...B[q], 54, 6))); // prettier-ignore
        dongNho(nho, ["k", "k"], B, c + v - 4, Y(-1.5));
      } else dongNho(nho, ["k......k", "k..kk..k", "..wkkw..", "...ww..."], B, c - 4, Y(-1.5));
    },
  },
  // quả dứa khía ô chéo, chỏm lá dựng
  53: {
    ten: "Mũ dứa",
    id: "hat_dua",
    cho: "nu",
    ve({ L, R, cx, Y, khoi, nho, T }) {
      khoi(-1.86, -0.74, (t) => R * 1.12 * Math.sqrt(Math.min(1, 0.4 + t * 1.7)), MAIN, 50, 5);
      const c = Math.round(cx);
      const t0 = Y(-1.86);
      for (let y = t0; y < Y(-0.74); y++)
        for (let x = 1; x < T.w - 1; x++) {
          if (L.at(x, y) !== MAIN) continue;
          if (du(x - c + y, 4) === 0 || du(x - c - y, 4) === 0) nho.push([x, y, MAIN, 2]);
        }
      const LA = ["s...s...s", "ss.sss.sS", ".sssssSS.", "..ssSSS.."];
      LA.forEach((h, j) =>
        [...h].forEach((q, i) => {
          if (B[q] && t0 - 3 + j > 0) L.put(c - 4 + i, t0 - 3 + j, ...B[q], 53, 5.4);
        }),
      );
    },
  },
  // khủng long con: gai cam dọc sống đầu
  54: {
    ten: "Mũ khủng long",
    id: "hat_khung_long",
    cho: "nam",
    ve({ L, R, T, cx, ngang, sau, Y, khoi, nho }) {
      khoi(-1.86, -0.78, (t) => R * 1.16 * Math.sqrt(Math.min(1, 0.4 + t * 1.6)), MAIN, 50, 5);
      const c = Math.round(cx);
      const v = Math.round(R);
      const t0 = Y(-1.86);
      const gai = (x, y, h, d) => h.forEach((r, j) => [...r].forEach((q, i) => { if (B[q] && y + j > 0 && x + i > 0 && x + i < T.w - 1) L.put(x + i, y + j, ...B[q], 53, d); })); // prettier-ignore
      if (ngang) {
        // nhìn nghiêng: ba gai nối nhau từ trán ra sau gáy
        gai(c - 1, t0 - 3, ["..s..", ".sss.", "sssSS", "sssSS"], 5.4);
        gai(c - v, t0 - 1, [".s...", "sss..", ".sssS", "..sSS"], 5.4);
        gai(c - v - 2, t0 + 4, ["s...", "sss.", "ssSS", ".SS."], 5.4);
      } else {
        gai(c - 3, t0 - 3, ["..ss..", ".ssss.", "ssssSS", "sssSSS"], sau ? 5.4 : 4.8);
        // sau lưng: hai gai nữa chạy xuống gáy
        if (sau) for (const y of [2, 5]) gai(c - 2, t0 + y, [".ss.", "ssSS", "SSSS"], 5.4);
      }
      if (!sau) {
        if (ngang) dongNho(nho, ["wk", "wk"], B, c + v - 5, Y(-1.5));
        else dongNho(nho, ["wk....kw", "wk....kw", "...kk..."], B, c - 4, Y(-1.52));
        const y = Y(-0.84);
        for (let x = 1; x < T.w - 1; x++)
          if (L.at(x, y) === MAIN && (!ngang || x > c) && du(x - c, 3) !== 2)
            nho.push([x, y, WHITE, 0]);
      }
    },
  },
};
export const MU_TP16_MAU = {
  52: [0xe8b878, 0x8c5430],
  53: [0xf0b838, 0x4ca048],
  54: [0x60b860, 0xf08038],
};

/** Cá chép bơi lên; con kia là hình này lật dọc. */
const CA = [
  "..sss..",
  ".sssSS.",
  ".kssSk.",
  "wwwwwww",
  "wsswSSw",
  ".ssSSS.",
  ".wwwWW.",
  ".sswSS.",
  "..sSS..",
  "..wwW..",
  "...S...",
  "..sSS..",
  ".ss.SS.",
];
const HAI_CA = Array.from(
  { length: 15 },
  (_, y) => `${CA[y] ?? "......."}.${CA[14 - y] ?? "......."}`,
);
export const CHOANG_TP16 = {
  // hai cá chép bơi ngược chiều
  33: {
    ten: "Song lý phi phong",
    id: "cloak_song_ly",
    cho: "nu",
    dai: 0.04,
    xoe: 5.4,
    co: "dung",
    khoet: () => 0,
    ve: tranh(
      HAI_CA,
      7,
      (_y0, _cao, day) => day - 16,
      // gợn nước: vạch sáng ngắn so le
      (a, b, cao) => (du(b, 5) === 0 && du(a + b * 2, 11) < 3 ? [MAIN, 0] : [MAIN, b < cao * 0.35 ? 2 : 1]), // prettier-ignore
    ),
  },
  // cây phong đỏ
  34: {
    ten: "Xích phong phi phong",
    id: "cloak_xich_phong",
    cho: "nam",
    dai: 0.04,
    xoe: 5.2,
    co: "dung",
    khoet: () => 0,
    ve: tranh(
      [
        ".....ssss.......",
        "...ssssssss.....",
        "..sswsssssSSs...",
        ".sssssssswsSSSs.",
        ".ssssSssssssSSS.",
        "sswsSSssssSSssSS",
        ".ssSSbsSSSbSSSS.",
        "..SSSbbSSbbSSS..",
        ".....SbbbbS.....",
        "..s....bbb...s..",
        ".......bbb......",
        "....s..bbb..s...",
        ".......bbbb.....",
        ".ss..bbbbbbb.ss.",
        "sssSssssSsssssSs",
      ],
      8,
      (_y0, _cao, day) => day - 17,
      (a, b, cao) => (du(a * 5 + b * 7, 37) === 0 ? [RAMP.SUB, 0] : [MAIN, b < cao * 0.35 ? 1 : 0]),
    ),
  },
};
export const CHOANG_TP16_MAU = { 33: [0x2c78a8, 0xe85030], 34: [0x6888a8, 0xe85030] };

export const MA_OUTFIT_TP16 = Object.keys(OUTFITS_TP16);
export const MA_MU_TP16 = Object.keys(MU_TP16);
export const MA_CHOANG_TP16 = Object.keys(CHOANG_TP16);
