// Trang phục đợt mười một (QUYET_DINH_M3 mục 100.4 + 102.4, #2831): y phục 59-62, mũ 37-39, áo choàng 23-24. CHỜ DUYỆT, CHƯA vào gói game. Không có hài: khuôn hài mới (HM-01, 02) còn chờ duyệt.
// Cùng dạng bảng và cùng dải màu quy ước với `trang-phuc-10.mjs`; món nào người dùng tick thì mới nối vào gói.
import { PART, RAMP } from "./layers.mjs";
import { du } from "./trang-phuc-2.mjs";

const { MAIN, SUB, WHITE, GOLD, GRIP } = RAMP;

export const CHOANG_TP11 = {
  // rồng vàng uốn khúc ở nửa dưới lưng (tóc dài che nửa trên), mây lửa ở gấu
  23: {
    ten: "Kim long phi phong",
    id: "cloak_kim_long",
    cho: "nam",
    dai: 0.04,
    xoe: 5.2,
    co: "dung",
    khoet: () => 0,
    ve(L, S, J, { rows, vai, day }) {
      const cx = Math.round(vai.x) - (J.dir === "right" ? 5 : 0);
      const y0 = Math.round(vai.y) + 3;
      const cao = day - y0;
      const B = { g: [GOLD, 0], G: [GOLD, 1], D: [GOLD, 2], h: [WHITE, 0], k: [GRIP, 3], s: [SUB, 0], S: [SUB, 1] }; // prettier-ignore
      const LONG = [
        "h.....h..h.........",
        "h....hh.hh.........",
        "hh.gggggg....ggg...",
        "ggggkgggGG..gGDGg.s",
        "gkgggggGGG.gG...Ggs",
        ".hkhkhgGGDgGD...DGG",
        "..kkkkgGGGGD.....G.",
        ".ggggggGDGD........",
        "......g...g........",
      ];
      const [rx, ry] = [cx - 9, Math.round(y0 + cao * 0.5)];
      for (const [y, lo, hi] of rows)
        for (let x = lo; x <= hi; x++) {
          if (y < y0) continue;
          let [m, tone] = [MAIN, y < ry - 1 ? 1 : 2];
          const lua = day - y - 0.6 - Math.abs(du(x - cx, 6) - 3) * 0.7;
          if (lua < 0) [m, tone] = [SUB, lua < -1.6 ? 1 : 0];
          const c = B[LONG[y - ry]?.[x - rx]];
          if (c) [m, tone] = c;
          L.decal(x, y, m, PART.CHOANG, tone);
        }
    },
  },
  // ao sen: hai bông sen nở, nụ, lá sen tròn, gợn nước ở gấu
  24: {
    ten: "Hà đường phi phong",
    id: "cloak_ha_duong",
    cho: "nu",
    dai: 0.04,
    xoe: 5.4,
    co: "dung",
    khoet: () => 0,
    ve(L, S, J, { rows, vai, day }) {
      const cx = Math.round(vai.x) - (J.dir === "right" ? 5 : 0);
      const y0 = Math.round(vai.y) + 3;
      const cao = day - y0;
      const B = { s: [SUB, 0], S: [SUB, 1], d: [SUB, 2], w: [WHITE, 0], g: [GOLD, 0] };
      const SEN = ["....ws....", "..s.ws.S..", ".wsswsSSs.", "wsswwsSSsS", ".sswggSSS.", "..dssSSd.."]; // prettier-ignore
      const NU = [".w..", "wsS.", "wsS.", ".sS."];
      const HOA = [[SEN, -8, 0.46], [SEN, 0, 0.66], [NU, 5, 0.4]]; // prettier-ignore
      const LA = [[-5, 0.82, 4.6], [6, 0.9, 4], [7, 0.62, 3], [-9, 0.68, 3]]; // prettier-ignore
      for (const [y, lo, hi] of rows)
        for (let x = lo; x <= hi; x++) {
          if (y < y0) continue;
          const v = (y - y0) / cao;
          let [m, tone] = [MAIN, 2];
          if (v > 0.5 && du(y * 3 + Math.round(Math.sin(x * 0.7) * 2), 9) === 0) [m, tone] = [MAIN, 1]; // prettier-ignore
          // lá sen dẹt, gân toả, khuyết một khe
          for (const [u, t, r] of LA) {
            const [a, b] = [x + 0.5 - cx - u, (y + 0.5 - y0 - cao * t) * 1.7];
            const e = Math.hypot(a, b);
            if (e < r) [m, tone] = e > r - 1 || (Math.abs(b) < 0.9 && a > 0) ? [MAIN, 1] : [MAIN, 0]; // prettier-ignore
          }
          for (const [h, u, t] of HOA) {
            const c = B[h[y - Math.round(y0 + cao * t)]?.[x - cx - u]];
            if (c) [m, tone] = c;
          }
          L.decal(x, y, m, PART.CHOANG, tone);
        }
    },
  },
};
export const CHOANG_TP11_MAU = { 23: [0x7c2430, 0xf08038], 24: [0x2c7480, 0xf08cb0] };
export const MA_CHOANG_TP11 = Object.keys(CHOANG_TP11);
