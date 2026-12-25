// Trang phục đợt mười hai (QUYET_DINH_M3 mục 100.4 + 102.4, #2831): y phục 63-66, mũ 40-42, áo choàng 25-26. CHỜ DUYỆT, CHƯA vào gói game. Không có hài: khuôn hài mới (HM-01, 02) còn chờ duyệt.
// Cùng dạng bảng và cùng dải màu quy ước với `trang-phuc-11.mjs`; món nào người dùng tick thì mới nối vào gói.
import { qua } from "./do-khoi-dau.mjs";
import { PART, RAMP } from "./layers.mjs";
import { du, vat, vatNu } from "./trang-phuc-2.mjs";

const { MAIN, SUB, WHITE, GOLD, GRIP, LIP } = RAMP;
/** Đóng hình ký tự lên các mảng `parts`, góc trên trái (x0, y0). */
const dong = (L, parts, hang, B, x0, y0) =>
  qua(L, parts, (x, y, p) => {
    const m = B[hang[y - y0]?.[x - x0]];
    if (m) L.decal(x, y, m[0], p, m[1]);
  });

export const OUTFITS_TP12 = {
  // thuyền buồm lớn rẽ sóng: buồm màu phụ có nan, thân gỗ, sóng bạc đầu ở gấu
  63: {
    ten: "Viễn dương hàng bào",
    id: "outfit_vien_duong",
    cho: "nam",
    collar: "cheo",
    belt: true,
    chua_mep: true,
    hem: false,
    cuff: true,
    nam: { sleeve: { len: 0.88, flare: 1.8 }, skirt: vat(2.1) },
    nu: { sleeve: { len: 0.9, flare: 2.2 }, skirt: vatNu(2.7) },
    ve(L, S, J, { yW, bottom }) {
      const cx = Math.round(J.hipC.x);
      const cao = bottom - yW;
      qua(L, [PART.SKIRT], (x, y, p, r) => {
        if (r !== MAIN) return;
        // hai lớp sóng ở gấu, đỉnh sóng bạc
        const h = bottom - y - cao * 0.12 - Math.abs(du(x - cx, 6) - 3) * 0.8;
        if (h < 0) L.decal(x, y, h > -1.1 ? WHITE : MAIN, p, h > -1.1 ? 0 : 2);
        else L.decal(x, y, MAIN, p, h < cao * 0.3 ? 0 : 1);
      });
      const B = { s: [SUB, 0], S: [SUB, 1], w: [WHITE, 0], k: [GRIP, 3], b: [GRIP, 1], g: [GOLD, 0] }; // prettier-ignore
      const THUYEN = [
        "......kgg.....",
        "..ssssk.......",
        ".sssssksSS....",
        ".wwwwwkwwww...",
        ".sssssksSSS...",
        ".sssssksSSS...",
        "wwwwwwkwwwww..",
        "ssssssksSSSS..",
        "......k......k",
        "bbbbbbbbbbbbbb",
        ".gbbgbbgbbgbb.",
        "..bbbbbbbbbb..",
      ];
      dong(L, [PART.SKIRT], THUYEN, B, cx - 7, Math.round(bottom - cao * 0.14 - 13));
    },
  },
  // cành đào tiên trĩu quả: hai quả đào lớn má hồng, lá xanh sẫm
  64: {
    ten: "Bàn đào tiên y",
    id: "outfit_ban_dao",
    cho: "nu",
    collar: "tim",
    belt: true,
    chua_mep: true,
    hem: false,
    cuff: false,
    nam: { sleeve: { len: 0.9, flare: 2 }, skirt: vat(2.2) },
    nu: { sleeve: { len: 0.92, flare: 2.6 }, skirt: vatNu(3) },
    ve(L, S, J, { yW, bottom }) {
      const cx = Math.round(J.hipC.x);
      const cao = bottom - yW;
      qua(L, [PART.SKIRT], (x, y, p, r) => {
        if (r === MAIN) L.decal(x, y, MAIN, p, (y - yW) / cao < 0.72 ? 0 : 1);
      });
      const B = { s: [SUB, 0], S: [SUB, 1], D: [SUB, 2], l: [MAIN, 3], L: [MAIN, 2], b: [GRIP, 2], w: [WHITE, 0] }; // prettier-ignore
      const DAO = [
        "...b.lll.",
        "lllbllLl.",
        ".lLbLll..",
        "..ssDSS..",
        ".sssDSSS.",
        "swssDSSSS",
        "swsssDSSS",
        "ssssSDSSS",
        ".sssSSSS.",
        "..ssSSS..",
        "....S....",
      ];
      dong(L, [PART.SKIRT], DAO, B, cx - 8, Math.round(yW + cao * 0.54));
      dong(L, [PART.SKIRT], DAO, B, cx + 1, Math.round(yW + cao * 0.34));
    },
  },
  // chiếc ô giấy giữa màn mưa, gợn nước ở gấu
  65: {
    ten: "Yên vũ trường sam",
    id: "outfit_yen_vu",
    cho: "nu",
    collar: "cheo",
    belt: true,
    chua_mep: true,
    hem: true,
    cuff: true,
    nam: { sleeve: { len: 0.92, flare: 2.1 }, skirt: vat(2.1) },
    nu: { sleeve: { len: 0.94, flare: 2.6 }, skirt: vatNu(2.8) },
    ve(L, S, J, { yW, bottom }) {
      const cx = Math.round(J.hipC.x);
      const cao = bottom - yW;
      qua(L, [PART.SKIRT], (x, y, p, r) => {
        if (r !== MAIN) return;
        const [a, b] = [x - cx, y - Math.round(yW)];
        // sợi mưa chếch dài ba điểm
        const mua = du(a * 3 + b, 15) < 1 && du(b + a, 6) < 3;
        const nuoc = bottom - y < cao * 0.2;
        const gon = nuoc && du(b, 3) === 0 && du(a + b * 2, 7) < 4;
        L.decal(x, y, mua || gon ? WHITE : MAIN, p, mua ? 0 : gon ? 1 : nuoc ? 2 : 1);
      });
      const B = { s: [SUB, 0], S: [SUB, 1], D: [SUB, 2], k: [GRIP, 2], g: [GOLD, 0] };
      const O = [
        "......g......",
        "....ssDSS....",
        "..sssDsDSSS..",
        ".sssDssSDSSS.",
        "ssssDssSDSSSS",
        "s.ss.sk.SS.SS",
        "......k......",
        "......k......",
        "......k......",
        "......k.g....",
        ".......g.....",
      ];
      dong(L, [PART.SKIRT], O, B, cx - 6, Math.round(yW + cao * 0.34));
    },
  },
  // mèo đen ngồi trên mái ngói trước vầng trăng tròn
  66: {
    ten: "Dạ miêu thường phục",
    id: "outfit_da_mieu",
    cho: "chung",
    collar: "cheo",
    belt: true,
    chua_mep: true,
    hem: false,
    cuff: true,
    nam: { sleeve: { len: 0.9, flare: 1.9 }, skirt: vat(2.1) },
    nu: { sleeve: { len: 0.92, flare: 2.4 }, skirt: vatNu(2.8) },
    ve(L, S, J, { yW, bottom }) {
      const cx = Math.round(J.hipC.x);
      const cao = bottom - yW;
      const y0 = Math.round(yW + cao * 0.47);
      qua(L, [PART.SKIRT], (x, y, p, r) => {
        if (r !== MAIN) return;
        const mai = bottom - y - cao * 0.2;
        // mái ngói màu phụ: sóng ngói so le
        if (mai < 0) return L.decal(x, y, SUB, p, mai > -1.2 ? 0 : du(x - cx + (du(Math.round(mai), 4) < 2 ? 0 : 2), 4) === 0 ? 3 : 1); // prettier-ignore
        const e = Math.hypot(x + 0.5 - cx, y + 0.5 - y0);
        if (e < 7) return L.decal(x, y, GOLD, p, e < 5.6 ? 0 : 1);
        const sao = du((x - cx) * 7 + y * 5, 31) === 0;
        L.decal(x, y, sao ? WHITE : MAIN, p, sao ? 0 : 2);
      });
      const B = { k: [GRIP, 3], w: [WHITE, 0] };
      const MEO = [
        ".k...k...",
        ".kk.kk...",
        ".kkkkk...",
        ".kwkwk..k",
        ".kkkkk..k",
        "..kkkk..k",
        "..kkkkk.k",
        ".kkkkkk.k",
        ".kkkkkkkk",
        ".k.kkkkk.",
      ];
      dong(L, [PART.SKIRT], MEO, B, cx - 5, Math.round(bottom - cao * 0.2 - 10));
    },
  },
};
/** Màu gốc (chính, phụ) khi chưa nhuộm. */
export const OUTFITS_TP12_MAU = {
  63: [0x2c5c94, 0xc8443c],
  64: [0xa8c88c, 0xf48ca0],
  65: [0x6888a8, 0xd84c50],
  66: [0x3c3868, 0x8c4850],
};

/** Đóng hình ký tự lên mũ sau khi viền mực. */
const dongNho = (nho, hang, B, x0, y0) =>
  hang.forEach((h, j) =>
    [...h].forEach((c, i) => {
      if (B[c]) nho.push([x0 + i, y0 + j, ...B[c]]);
    }),
  );
export const MU_TP12 = {
  // bánh bao trắng nằm trong xửng tre, nếp gấp tụ ở chóp, chấm son
  40: {
    ten: "Mũ bánh bao",
    id: "hat_banh_bao",
    cho: "chung",
    ve({ R, cx, Y, khoi, vach, nho }) {
      khoi(-2.0, -1.1, (t) => R * Math.sqrt(Math.min(1, 0.12 + t * 1.5)), MAIN, 50, 5);
      khoi(-1.12, -0.72, () => R * 1.16, SUB, 52, 6);
      vach(-0.9, R * 1.14, SUB, 6.2);
      const c = Math.round(cx);
      // ba nếp gấp ngắn quanh chóp, phần dưới để trơn cho ra khối bánh
      for (const u of [-0.52, 0, 0.52]) for (const j of [0, 1]) nho.push([c + Math.round(u * R * (1 + j * 0.3)) - (u > 0 ? 1 : 0), Y(-1.66) + j, MAIN, 2]); // prettier-ignore
      for (const i of [-1, 0]) for (const j of [0, 1]) nho.push([c + i, Y(-1.95) + j, LIP, 1]);
    },
  },
  // bạch tuộc ôm đầu: đầu tròn, mắt to, xúc tu cuộn hai bên, giác hút trắng
  41: {
    ten: "Mũ bạch tuộc",
    id: "hat_bach_tuoc",
    cho: "chung",
    ve({ L, R, T, cx, ngang, sau, Y, khoi, nho }) {
      khoi(-2.1, -1.0, (t) => R * 1.02 * Math.sqrt(Math.min(1, 0.2 + t * 2)) * (t > 0.6 ? 1.12 - t * 0.2 : 1), MAIN, 50, 5); // prettier-ignore
      khoi(-1.04, -0.72, () => R * 1.12, MAIN, 52, 6);
      const c = Math.round(cx);
      // xúc tu: chìa ra khỏi vành rồi cuộn ngược lên
      const CUON = [".mm..", "m..m.", "...mm", "...mm", "mmmm.", "mmm.."];
      const y0 = Y(-0.72) - 5;
      for (const s of ngang ? [-1] : [-1, 1])
        CUON.forEach((h, j) =>
          [...h].forEach((k, i) => {
            const x = s > 0 ? c + Math.round(R) + i - 1 : c - Math.round(R) - i;
            if (k === "m" && x > 0 && x < T.w - 1) L.put(x, y0 + j, MAIN, s < 0 ? 0 : 1, 53, 4.5);
          }),
        );
      const n = Math.round(R);
      for (let i = -n + 1; i < n - 1; i++) if (du(i, 3) === 0) nho.push([c + i, Y(-0.82), WHITE, 0]); // prettier-ignore
      if (sau) return;
      const B = { w: [WHITE, 0], k: [GRIP, 3], s: [SUB, 0] };
      if (ngang) dongNho(nho, ["www", "wkk", "wkk"], B, c + Math.round(R * 0.2), Y(-1.62));
      else {
        dongNho(nho, ["www", "wkk", "wkk"], B, c - 5, Y(-1.62));
        dongNho(nho, ["www", "kkw", "kkw"], B, c + 2, Y(-1.62));
        dongNho(nho, ["ss"], B, c - 1, Y(-1.22));
      }
    },
  },
  // người tuyết: đầu tròn trắng, mũ đen con, mũi cà rốt, khăn quàng
  42: {
    ten: "Mũ người tuyết",
    id: "hat_nguoi_tuyet",
    cho: "chung",
    ve({ R, cx, ngang, sau, Y, khoi, nho }) {
      khoi(-1.92, -0.8, (t) => R * 1.14 * Math.sqrt(Math.min(1, 0.3 + t * 1.6)), MAIN, 50, 5);
      khoi(-0.84, -0.68, () => R * 1.16, SUB, 52, 6);
      khoi(-2.34, -1.96, () => R * 0.42, GRIP, 53, 5.6);
      khoi(-1.98, -1.84, () => R * 0.7, GRIP, 54, 5.8);
      const c = Math.round(cx);
      if (sau) return;
      const B = { k: [GRIP, 3], g: [GOLD, 0], G: [GOLD, 1] };
      if (ngang) dongNho(nho, ["k....", "..ggG", ".k..."], B, c + Math.round(R * 0.3), Y(-1.5));
      else dongNho(nho, ["k....k", "..gG..", "k.gG.k", ".k..k."], B, c - 3, Y(-1.54));
    },
  },
};
export const MU_TP12_MAU = {
  40: [0xf8f0e0, 0xb88448],
  41: [0xe0584c, 0xf8b0a0],
  42: [0xf0f4f8, 0xc83c44],
};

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

export const MA_OUTFIT_TP12 = Object.keys(OUTFITS_TP12);
export const MA_MU_TP12 = Object.keys(MU_TP12);
export const MA_CHOANG_TP12 = Object.keys(CHOANG_TP12);
