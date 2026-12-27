// Trang phục đợt mười lăm (QUYET_DINH_M3 mục 100.4 + 102.4, #2831): y phục 75-78, mũ 49-51, áo choàng 31-32. CHỜ DUYỆT, CHƯA vào gói game. Không có hài: khuôn hài mới (HM-01, 02) còn chờ duyệt.
// Cùng dạng bảng và cùng dải màu quy ước với `trang-phuc-14.mjs`; món nào người dùng tick thì mới nối vào gói.
import { qua } from "./do-khoi-dau.mjs";
import { PART, RAMP } from "./layers.mjs";
import { dong } from "./trang-phuc-13.mjs";
import { tranh } from "./trang-phuc-14.mjs";
import { du } from "./trang-phuc-2.mjs";

const { MAIN, SUB, WHITE, GOLD, GRIP } = RAMP;
/** Bảng ký tự chung: m M d màu chính, s S D màu phụ sáng dần tối, w W v trắng, g G vàng, k mực. */
export const B = { m: [MAIN, 0], M: [MAIN, 1], d: [MAIN, 3], s: [SUB, 0], S: [SUB, 1], D: [SUB, 2], w: [WHITE, 0], W: [WHITE, 1], v: [WHITE, 2], g: [GOLD, 0], G: [GOLD, 1], k: [GRIP, 3], b: [GRIP, 1] }; // prettier-ignore

/** Vạt áo nền phẳng (nửa trên sắc `a`, nửa dưới sắc `b`) có một hình ký tự giữa vạt, đáy hình cách gấu `cach` điểm. */
export const hinhVat = (hinh, cach, a = 1, b = 2, thu = false) =>
  function ve(L, S, J, { yW, bottom }) {
    const giua = yW + (bottom - yW) * 0.45;
    qua(L, [PART.SKIRT], (x, y, p, r) => {
      if (r === MAIN) L.decal(x, y, MAIN, p, y < giua ? a : b);
    });
    const y0 = Math.round(bottom - cach) - hinh.length + 1;
    const x0 = Math.round(J.hipC.x) - Math.floor(hinh[0].length / 2);
    if (!thu) return dong(L, [PART.SKIRT], hinh, B, x0, y0);
    const lat = (J.cheo ?? J.dir).endsWith("right");
    const h = lat ? hinh.map((r) => [...r].reverse().join("")) : hinh;
    dong(L, [PART.SKIRT], h, B, x0 + lui(L, h, x0, y0, lat ? 1 : -1), y0);
  };
/** Con vật nhìn nghiêng (hình vẽ đầu quay TRÁI): hướng ngang và chéo thì lật cho đầu quay theo hướng đi; vạt hẹp thì lùi vào để không mất đầu. */
export const hinhThu = (hinh, cach) => hinhVat(hinh, cach, 1, 2, true);
/** Số cột phải lùi để đầu con vật (bốn cột ngoài phía `s`) nằm trong vạt áo, tối đa ba (hơn nữa thì mất phần thân). */
const lui = (L, h, x0, y0, s) => {
  const mep = {};
  qua(L, [PART.SKIRT], (x, y) => {
    mep[y] = mep[y] === undefined ? x : s > 0 ? Math.max(mep[y], x) : Math.min(mep[y], x);
  });
  let n = 0;
  h.forEach((r, j) => {
    const i = s > 0 ? r.trimEnd().replace(/\.+$/, "").length - 1 : r.search(/[^.]/);
    if (mep[y0 + j] === undefined || (s > 0 ? i < r.length - 4 : i > 3)) return;
    n = Math.max(n, (x0 + i - mep[y0 + j]) * s);
  });
  return -s * Math.min(3, n);
};

export const CHOANG_TP15 = {
  // đầu lâu trắng lớn, gấu viền đỏ
  31: {
    ten: "Khô lâu phi phong",
    id: "cloak_kho_lau",
    cho: "nam",
    dai: 0.04,
    xoe: 5.2,
    co: "dung",
    khoet: () => 0,
    ve: tranh(
      [
        "....wwwwwwww....",
        "..wwwwwwwwwwww..",
        ".wwwwwwwwwwwwWW.",
        ".wwwwwwwwwwwwWW.",
        ".wwkkkwwwwkkkWv.",
        ".wkkkkkwwkkkkkv.",
        ".wkskkkwwkskkkv.",
        ".wkkkkkwwkkkkkv.",
        ".wwkkkwkkwkkkWv.",
        "..wwwwwkkwwwWv..",
        "...wwwwwwwwWv...",
        "...wkwwkwwkWv...",
        "...wkwwkwwkWv...",
        "....wwwwwwWv....",
      ],
      8,
      (_y0, _cao, day) => day - 17,
      // viền máu ở gấu: nhìn trước chỉ thấy hai mép choàng nên cần nét riêng
      (_a, b, cao) => (b > cao - 3 ? [SUB, 1] : [MAIN, b < cao * 0.35 ? 1 : 2]),
    ),
  },
  // mèo đen ngồi trên trăng khuyết
  32: {
    ten: "Nguyệt miêu phi phong",
    id: "cloak_nguyet_mieu",
    cho: "nu",
    dai: 0.04,
    xoe: 5.4,
    co: "dung",
    khoet: () => 0,
    ve: tranh(
      [
        "......w...w..gg.",
        ".....wkw.wkw..gg",
        ".....wkkkkkw..gg",
        "..w..wkgkgkw...g",
        "g....wkkkkkw...g",
        "gg....wkkkw...gg",
        "gg....kkkkk...gg",
        "ggg..kkkkkkk.ggG",
        "gggg.kkkkkkkgggG",
        ".ggggkkkkkkggGG.",
        ".gggggkggggggGG.",
        "..gggkggggggGG..",
        "...ggkkggGGGG...",
        ".....gkGGGG.....",
      ],
      8,
      (_y0, _cao, day) => day - 15,
      (a, b, cao) => (du(a * 7 + b * 5, 43) === 0 ? [WHITE, 0] : [MAIN, b < cao * 0.35 ? 2 : 1]),
    ),
  },
};
export const CHOANG_TP15_MAU = { 31: [0x302c3c, 0xc83848], 32: [0x4858a8, 0xb8b0f0] };
export const MA_CHOANG_TP15 = Object.keys(CHOANG_TP15);
