// Trang phục đợt mười hai (QUYET_DINH_M3 mục 100.4 + 102.4, #2831): y phục 63-66, mũ 40-42, áo choàng 25-26. CHỜ DUYỆT, CHƯA vào gói game. Không có hài: khuôn hài mới (HM-01, 02) còn chờ duyệt.
// Cùng dạng bảng và cùng dải màu quy ước với `trang-phuc-11.mjs`; món nào người dùng tick thì mới nối vào gói.
import { PART, RAMP } from "./layers.mjs";
import { du } from "./trang-phuc-2.mjs";

const { MAIN, SUB, WHITE, GOLD, GRIP } = RAMP;

export const CHOANG_TP12 = {
  // đại bàng vàng đầu trắng dang cánh ở nửa dưới lưng, dãy núi màu phụ ở gấu
  25: {
    ten: "Kim bằng phi phong",
    id: "cloak_kim_bang",
    cho: "nam",
    dai: 0.04,
    xoe: 5.2,
    co: "dung",
    khoet: () => 0,
    ve(L, S, J, { rows, vai, day }) {
      const cx = Math.round(vai.x) - (J.dir === "right" ? 5 : 0);
      const y0 = Math.round(vai.y) + 3;
      const cao = day - y0;
      const B = { g: [GOLD, 0], G: [GOLD, 1], D: [GOLD, 2], h: [WHITE, 0], H: [WHITE, 1], k: [GRIP, 3] }; // prettier-ignore
      const CHIM = [
        "g......hhh.......G",
        "gg....hhkhDD....GG",
        "ggg...hhhhD....GGG",
        "gggg...hhh....GGGG",
        ".gggg.gggGG.GGGGG.",
        ".ggggggggGGGGGGGG.",
        "..gDggggggGGGGDG..",
        "...D.ggggGGG.D....",
        ".....DggGGD.......",
        "......gGgGg.......",
        ".....g.gG.G.......",
      ];
      const [rx, ry] = [cx - 9, Math.round(y0 + cao * 0.43)];
      for (const [y, lo, hi] of rows)
        for (let x = lo; x <= hi; x++) {
          if (y < y0) continue;
          let [m, tone] = [MAIN, y < ry - 1 ? 1 : 2];
          const nui = day - y - 1 - Math.abs(du(x - cx, 8) - 4) * 1.1;
          if (nui < 0) [m, tone] = [SUB, nui > -1.1 ? 0 : 1];
          const c = B[CHIM[y - ry]?.[x - rx]];
          if (c) [m, tone] = c;
          L.decal(x, y, m, PART.CHOANG, tone);
        }
    },
  },
  // cầu vồng bắc qua nền trời, hai chân cầu tì lên mây trắng
  26: {
    ten: "Hồng kiều phi phong",
    id: "cloak_hong_kieu",
    cho: "nu",
    dai: 0.04,
    xoe: 5.4,
    co: "dung",
    khoet: () => 0,
    ve(L, S, J, { rows, vai, day }) {
      const cx = Math.round(vai.x) - (J.dir === "right" ? 5 : 0);
      const y0 = Math.round(vai.y) + 3;
      const cao = day - y0;
      const yc = day - 3;
      const MAY = [[-8, -2.5, 3], [-5, -1, 2.6], [-10.5, -0.5, 2.6], [8, -2.5, 3], [5, -1, 2.6], [10.5, -0.5, 2.6]]; // prettier-ignore
      const DAI = [[SUB, 1], [SUB, 0], [GOLD, 1], [GOLD, 0], [WHITE, 0]]; // prettier-ignore
      const Ro = Math.min(11, cao * 0.5);
      for (const [y, lo, hi] of rows)
        for (let x = lo; x <= hi; x++) {
          if (y < y0) continue;
          const [a, b] = [x + 0.5 - cx, y + 0.5 - yc];
          let [m, tone] = [MAIN, (y - y0) / cao < 0.45 ? 2 : 1];
          const k = Math.floor(Ro - Math.hypot(a, b));
          if (b < 0 && k >= 0 && k < 5) [m, tone] = DAI[k];
          for (const [u, v, r] of MAY) {
            const e = Math.hypot(a - u, b - v);
            if (e < r) [m, tone] = [WHITE, b - v < 0.6 ? 0 : 1];
          }
          // nhìn từ trước chỉ lộ hai mảnh vạt hẹp: các dải màu chạy dọc theo mép ngoài, đỏ ở ngoài cùng, chân tì lên mây
          if (J.dir === "down") {
            const mep = Math.min(x - lo, hi - x);
            const t = (y - y0) / cao;
            [m, tone] = t < 0.42 ? [MAIN, 1] : day - y < 3 ? [WHITE, 0] : DAI[Math.min(4, mep)];
          }
          L.decal(x, y, m, PART.CHOANG, tone);
        }
    },
  },
};
export const CHOANG_TP12_MAU = { 25: [0x24485c, 0x6c8c94], 26: [0x5894c8, 0xf0686c] };
export const MA_CHOANG_TP12 = Object.keys(CHOANG_TP12);
