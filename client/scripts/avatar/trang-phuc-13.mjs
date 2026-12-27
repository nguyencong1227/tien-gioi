// Trang phục đợt mười ba (QUYET_DINH_M3 mục 100.4 + 102.4, #2831): y phục 67-70, mũ 43-45, áo choàng 27-28. CHỜ DUYỆT, CHƯA vào gói game. Không có hài: khuôn hài mới (HM-01, 02) còn chờ duyệt.
// Cùng dạng bảng và cùng dải màu quy ước với `trang-phuc-12.mjs`; món nào người dùng tick thì mới nối vào gói.
import { qua } from "./do-khoi-dau.mjs";
import { PART, RAMP } from "./layers.mjs";
import { du } from "./trang-phuc-2.mjs";

const { MAIN, SUB, WHITE, GOLD, GRIP } = RAMP;
/** Đóng hình ký tự lên các mảng `parts`, góc trên trái (x0, y0). */
export const dong = (L, parts, hang, B, x0, y0) =>
  qua(L, parts, (x, y, p) => {
    const m = B[hang[y - y0]?.[x - x0]];
    if (m) L.decal(x, y, m[0], p, m[1]);
  });

/** Đóng hình ký tự lên mũ sau khi viền mực. */
export const dongNho = (nho, hang, B, x0, y0) =>
  hang.forEach((h, j) =>
    [...h].forEach((c, i) => {
      if (B[c]) nho.push([x0 + i, y0 + j, ...B[c]]);
    }),
  );

export const CHOANG_TP13 = {
  // núi lửa phun ở nửa dưới lưng: thân núi đá sẫm nổi trên trời chiều, miệng rực, dòng nham uốn giữa sườn, khói xám hai bên
  27: {
    ten: "Hoả sơn phi phong",
    id: "cloak_hoa_son",
    cho: "nam",
    dai: 0.04,
    xoe: 5.2,
    co: "dung",
    khoet: () => 0,
    ve(L, S, J, { rows, vai, day }) {
      const cx = Math.round(vai.x) - (J.dir === "right" ? 5 : 0);
      const y0 = Math.round(vai.y) + 3;
      const cao = day - y0;
      const yd = Math.round(day - cao * 0.5); // miệng núi
      for (const [y, lo, hi] of rows)
        for (let x = lo; x <= hi; x++) {
          if (y < y0) continue;
          const [a, b] = [x + 0.5 - cx, y - yd];
          let [m, tone] = [MAIN, b < -cao * 0.2 ? 1 : 0];
          // khói xám bốc từ miệng núi, lên cao thì dạt sang một bên và phình to
          for (const [u, v, k] of [
            [0.5, -2, 2],
            [3, -4, 2.8],
            [7.6, -5.4, 3.2],
          ])
            if (Math.hypot(a - u, b - v) < k) [m, tone] = [WHITE, b - v < 0.6 ? 0 : 2];
          // MỘT khối núi liền, đỉnh ở giữa lưng, sườn trái hứng sáng
          if (b >= 0 && Math.abs(a) < 2.4 + b * 0.9) {
            [m, tone] = [GRIP, a < -0.6 - b * 0.35 ? 1 : a < 1 + b * 0.3 ? 2 : 3];
            // miệng núi đỏ rực và một vệt nham gãy khúc chảy xuống sườn
            const khuc = [0, 1, 2, 1, 0, -1, -2, -1][Math.floor(b / 1.5) % 8];
            if (b < 2 && Math.abs(a) < 1.6) [m, tone] = [b < 1 ? GOLD : SUB, 0];
            else if (Math.abs(a - khuc) < 1.05) [m, tone] = [SUB, b < cao * 0.25 ? 0 : 1];
          }
          L.decal(x, y, m, PART.CHOANG, tone);
        }
    },
  },
  // thiên nga trắng bơi trên hồ, cổ cong chữ S, bóng nước và cỏ lau hai bên
  28: {
    ten: "Thiên nga phi phong",
    id: "cloak_thien_nga",
    cho: "nu",
    dai: 0.04,
    xoe: 5.4,
    co: "dung",
    khoet: () => 0,
    ve(L, S, J, { rows, vai, day }) {
      const cx = Math.round(vai.x) - (J.dir === "right" ? 5 : 0);
      const y0 = Math.round(vai.y) + 3;
      const cao = day - y0;
      const B = { w: [WHITE, 0], W: [WHITE, 1], v: [WHITE, 2], g: [GOLD, 1], k: [GRIP, 3] };
      const NGA = [
        "...www........",
        "..wwkww.......",
        ".ggwwww.......",
        "....wWw.......",
        "...wwW.....ww.",
        "..wwW...wwwww.",
        "..wwW.wwwwwWww",
        "..wwwwwwwWWWw.",
        "..wwwwwwWWWWv.",
        "...wwwWWWWvv..",
        "....vvvvvv....",
      ];
      const nuoc = Math.round(day - cao * 0.2);
      const [rx, ry] = [cx - 7, nuoc - 9];
      for (const [y, lo, hi] of rows)
        for (let x = lo; x <= hi; x++) {
          if (y < y0) continue;
          let [m, tone] = [MAIN, y < y0 + cao * 0.4 ? 1 : 0];
          if (y >= nuoc) {
            [m, tone] = [SUB, 1];
            if (du(y - nuoc, 2) === 1 && du(x - cx + y * 2, 7) < 4) [m, tone] = [WHITE, 1];
          }
          const c = B[NGA[y - ry]?.[x - rx]];
          if (c) [m, tone] = c;
          L.decal(x, y, m, PART.CHOANG, tone);
        }
    },
  },
};
export const CHOANG_TP13_MAU = { 27: [0x7c5c90, 0xe8542c], 28: [0xb8a8e0, 0x4c84b8] };
export const MA_CHOANG_TP13 = Object.keys(CHOANG_TP13);
