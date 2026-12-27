// Trang phục đợt mười sáu (QUYET_DINH_M3 mục 100.4 + 102.4, #2831): y phục 79-82, mũ 52-54, áo choàng 33-34. CHỜ DUYỆT, CHƯA vào gói game. Không có hài: khuôn hài mới (HM-01, 02) còn chờ duyệt.
// Cùng dạng bảng và cùng dải màu quy ước với `trang-phuc-15.mjs`; món nào người dùng tick thì mới nối vào gói.
import { RAMP } from "./layers.mjs";
import { tranh } from "./trang-phuc-14.mjs";
import { du } from "./trang-phuc-2.mjs";

const { MAIN } = RAMP;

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
export const MA_CHOANG_TP16 = Object.keys(CHOANG_TP16);
