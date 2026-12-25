// Trang phục đợt mười ba (QUYET_DINH_M3 mục 100.4 + 102.4, #2831): y phục 67-70, mũ 43-45, áo choàng 27-28. CHỜ DUYỆT, CHƯA vào gói game. Không có hài: khuôn hài mới (HM-01, 02) còn chờ duyệt.
// Cùng dạng bảng và cùng dải màu quy ước với `trang-phuc-12.mjs`; món nào người dùng tick thì mới nối vào gói.
import { qua } from "./do-khoi-dau.mjs";
import { PART, RAMP } from "./layers.mjs";
import { du, vat, vatNu } from "./trang-phuc-2.mjs";

const { MAIN, SUB, WHITE, GOLD, GRIP } = RAMP;
/** Đóng hình ký tự lên các mảng `parts`, góc trên trái (x0, y0). */
const dong = (L, parts, hang, B, x0, y0) =>
  qua(L, parts, (x, y, p) => {
    const m = B[hang[y - y0]?.[x - x0]];
    if (m) L.decal(x, y, m[0], p, m[1]);
  });

export const OUTFITS_TP13 = {
  // lò luyện đan ba chân: thân lò màu phụ, đai và tai lò vàng, lửa cháy dưới đáy, khói trắng cuộn lên
  67: {
    ten: "Đan lô đạo bào",
    id: "outfit_dan_lo",
    cho: "nam",
    collar: "cheo",
    belt: true,
    chua_mep: true,
    hem: true,
    cuff: true,
    nam: { sleeve: { len: 0.92, flare: 2.2 }, skirt: vat(2.2) },
    nu: { sleeve: { len: 0.94, flare: 2.6 }, skirt: vatNu(2.8) },
    ve(L, S, J, { yW, bottom }) {
      const cx = Math.round(J.hipC.x);
      const cao = bottom - yW;
      qua(L, [PART.SKIRT], (x, y, p, r) => {
        if (r === MAIN) L.decal(x, y, MAIN, p, (y - yW) / cao < 0.45 ? 1 : 2);
      });
      const B = { s: [SUB, 0], S: [SUB, 1], D: [SUB, 2], g: [GOLD, 0], G: [GOLD, 1], w: [WHITE, 0], W: [WHITE, 1], k: [GRIP, 3] }; // prettier-ignore
      const LO = [
        ".....ww.......",
        "....w..W......",
        ".......w......",
        ".....ww.......",
        "......gG......",
        "....ssSSDD....",
        "gg.gggggGGG.GG",
        "g.sssssSSSDD.G",
        "ggsswssSSSDDGG",
        "..sssssSSSDD..",
        "...gggggGGG...",
        "...DD.gg.DD...",
        "...D.gwwg.D...",
        "..DD.gwwg.DD..",
      ];
      dong(L, [PART.SKIRT], LO, B, cx - 7, Math.round(bottom - 17));
    },
  },
  // liễu rủ từ đai xuống, một con én đen ức vàng, đuôi chẻ chao dưới tán
  68: {
    ten: "Liễu yến xuân sam",
    id: "outfit_lieu_yen",
    cho: "nu",
    collar: "tim",
    belt: true,
    chua_mep: true,
    hem: true,
    cuff: true,
    nam: { sleeve: { len: 0.9, flare: 2 }, skirt: vat(2.2) },
    nu: { sleeve: { len: 0.94, flare: 2.8 }, skirt: vatNu(3) },
    ve(L, S, J, { yW, bottom }) {
      const cx = Math.round(J.hipC.x);
      const cao = bottom - yW;
      const DAI = [0.72, 0.4, 0.56, 0.34, 0.8, 0.46];
      qua(L, [PART.SKIRT], (x, y, p, r) => {
        if (r !== MAIN) return;
        const [a, b] = [x - cx + 12, y - Math.round(yW)];
        const nhanh = Math.floor(a / 4);
        const con = DAI[du(nhanh, 6)] * cao - b;
        const cot = du(a, 4);
        // mỗi nhành một sống lá sẫm, lá chẽ so le hai bên
        if (con > 0 && cot === 1) return L.decal(x, y, SUB, p, 1);
        if (con > 1 && cot === (du(b, 4) < 2 ? 0 : 2) && du(b, 2) === 0)
          return L.decal(x, y, SUB, p, 0);
        L.decal(x, y, MAIN, p, (y - yW) / cao < 0.7 ? 0 : 1);
      });
      const B = { k: [GRIP, 3], g: [GOLD, 0] };
      const EN = [
        "k...kkk...k",
        "kkk.kgk.kkk",
        ".kkkkkkkkk.",
        "...kkkkk...",
        "....kkk....",
        "....k.k....",
        "...k...k...",
      ];
      dong(L, [PART.SKIRT], EN, B, cx - 6, Math.round(yW + cao * 0.46));
    },
  },
  // sứa phát sáng trôi trong nước sâu: dù tròn viền trắng, tua uốn lượn, bọt khí
  69: {
    ten: "Thuỷ mẫu vũ y",
    id: "outfit_thuy_mau",
    cho: "nu",
    collar: "tim",
    belt: true,
    chua_mep: true,
    hem: false,
    cuff: false,
    nam: { sleeve: { len: 0.9, flare: 2 }, skirt: vat(2.2) },
    nu: { sleeve: { len: 0.94, flare: 2.8 }, skirt: vatNu(3) },
    ve(L, S, J, { yW, bottom }) {
      const cx = Math.round(J.hipC.x);
      const cao = bottom - yW;
      qua(L, [PART.SKIRT], (x, y, p, r) => {
        if (r !== MAIN) return;
        const t = (y - yW) / cao;
        const bot = du((x - cx) * 5 + (y - Math.round(yW)) * 3, 37) === 0;
        L.decal(x, y, bot ? WHITE : MAIN, p, bot ? 1 : t < 0.35 ? 1 : 2);
      });
      const B = { s: [SUB, 0], S: [SUB, 1], w: [WHITE, 0], W: [WHITE, 1] };
      const TO = [
        "...ssss...",
        ".sswwssSS.",
        "sswsssssSS",
        "sssssssSSS",
        "wWwWwWwWwW",
        ".s.w..w.S.",
        ".s.w..w.S.",
        "s.w..w.S..",
        "s.w..w.S..",
        ".s.w..w.S.",
        ".s....w...",
      ];
      const NHO = [".sss.", "swssS", "wWwWw", "s.w.S", ".s.S.", "s.w.."];
      dong(L, [PART.SKIRT], TO, B, cx - 3, Math.round(yW + cao * 0.3));
      dong(L, [PART.SKIRT], NHO, B, cx - 9, Math.round(yW + cao * 0.62));
    },
  },
  // sóc đuôi xù ngồi trên cành, ôm hạt dẻ
  70: {
    ten: "Tùng thử thu sam",
    id: "outfit_tung_thu",
    cho: "chung",
    collar: "cheo",
    belt: true,
    chua_mep: true,
    hem: true,
    cuff: false,
    nam: { sleeve: { len: 0.9, flare: 1.9 }, skirt: vat(2.1) },
    nu: { sleeve: { len: 0.92, flare: 2.4 }, skirt: vatNu(2.8) },
    ve(L, S, J, { yW, bottom }) {
      const cx = Math.round(J.hipC.x);
      const cao = bottom - yW;
      qua(L, [PART.SKIRT], (x, y, p, r) => {
        if (r === MAIN) L.decal(x, y, MAIN, p, (y - yW) / cao < 0.4 ? 1 : 2);
      });
      const B = { s: [SUB, 0], S: [SUB, 1], D: [SUB, 2], w: [WHITE, 0], k: [GRIP, 3], b: [GRIP, 1], g: [GOLD, 1] }; // prettier-ignore
      const SOC = [
        "..ssss........",
        ".ssssss..s..s.",
        "sssDDsS..ssss.",
        "ssD..sS.sskssk",
        "ssS..S..ssssww",
        "sssS....SssSw.",
        ".sssS..sssgg..",
        "..sssS.sswggb.",
        "...ssSSsswwb..",
        "....SSSsssss..",
        "bbbbbbbbbbbbbb",
        ".kkkkkkkkkkkk.",
      ];
      dong(L, [PART.SKIRT], SOC, B, cx - 7, Math.round(bottom - 15));
    },
  },
};
/** Màu gốc (chính, phụ) khi chưa nhuộm. */
export const OUTFITS_TP13_MAU = {
  67: [0x4c3c74, 0x4c9c8c],
  68: [0xd8ecf0, 0x5c9c50],
  69: [0x2c5090, 0xf09cd0],
  70: [0x4c7058, 0xe88838],
};

/** Đóng hình ký tự lên mũ sau khi viền mực. */
const dongNho = (nho, hang, B, x0, y0) =>
  hang.forEach((h, j) =>
    [...h].forEach((c, i) => {
      if (B[c]) nho.push([x0 + i, y0 + j, ...B[c]]);
    }),
  );
export const MU_TP13 = {
  // rùa con úp trên đầu: mai có vân ô, viền mai sáng, đầu thò ra trước, chân hai bên
  43: {
    ten: "Mũ rùa con",
    id: "hat_rua_con",
    cho: "chung",
    ve({ L, R, T, cx, ngang, sau, Y, khoi, nho }) {
      khoi(-2.05, -1.1, (t) => R * 1.12 * Math.sqrt(Math.min(1, 0.15 + t * 1.3)), SUB, 50, 5);
      khoi(-1.12, -0.86, () => R * 1.24, MAIN, 52, 6);
      const c = Math.round(cx);
      const v = Math.round(R);
      // vân mai: một ô giữa, nan toả ra
      const o = Math.round(R * 0.4);
      const [t0, t1] = [Y(-1.82), Y(-1.36)];
      for (let i = -o; i < o; i++) nho.push([c + i, t0, SUB, 3], [c + i, t1, SUB, 3]);
      for (let y = t0 + 1; y < t1; y++) nho.push([c - o - 1, y, SUB, 3], [c + o, y, SUB, 3]);
      for (const k of [1, 2]) nho.push([c - o - 1 - k, t1 + k, SUB, 3], [c + o + k, t1 + k, SUB, 3]); // prettier-ignore
      const chan = (x0) => {
        for (let j = 0; j < 3; j++)
          for (let i = 0; i < 3; i++) {
            const x = x0 + i;
            if (x > 0 && x < T.w - 1) L.put(x, Y(-0.9) + j, MAIN, 1, 53, 4.5);
          }
      };
      if (ngang) chan(c - v + 1);
      else for (const s of [-1, 1]) chan(s < 0 ? c - v - 1 : c + v - 2);
      if (sau) {
        // đuôi con ở sau
        dongNho(nho, ["mm", "mm", ".m"], { m: [MAIN, 1] }, c - 1, Y(-0.9));
        return;
      }
      const B = { m: [MAIN, 0], M: [MAIN, 1], d: [MAIN, 3], k: [GRIP, 3], w: [WHITE, 0] };
      if (ngang) dongNho(nho, [".dddd.", "dmmmmd", "dmmkMd", "dmmmMd", ".dddd."], B, c + v - 4, Y(-1.36)); // prettier-ignore
      else dongNho(nho, [".dddddd.", "dmmmmmmd", "dmkmmkMd", "dmmddMMd", ".dddddd."], B, c - 4, Y(-1.3)); // prettier-ignore
    },
  },
  // dâu tây: thân đỏ tròn chấm hạt vàng, đài lá xanh ở chóp
  44: {
    ten: "Mũ dâu tây",
    id: "hat_dau_tay",
    cho: "nu",
    ve({ R, cx, Y, khoi, nho }) {
      khoi(
        -2.0,
        -0.78,
        (t) => R * 1.18 * Math.sqrt(Math.min(1, 0.4 + t * 1.6)) * (t > 0.6 ? 1.18 - t * 0.3 : 1),
        MAIN,
        50,
        5,
      );
      khoi(-2.06, -1.86, () => R * 0.55, SUB, 52, 6);
      khoi(-2.32, -2.02, () => R * 0.16, SUB, 53, 6.2);
      const c = Math.round(cx);
      const n = Math.round(R * 0.6);
      // răng cưa của đài lá buông xuống thân quả
      for (let i = -n; i < n; i++) {
        const k = du(i + n, 4);
        if (k === 1 || k === 2) nho.push([c + i, Y(-1.86), SUB, 0]);
        if (k === 1) nho.push([c + i, Y(-1.86) + 1, SUB, 1]);
      }
      // hạt so le từng hàng
      [-1.42, -1.14, -0.92].forEach((v, j) => {
        for (let i = -Math.round(R); i < Math.round(R); i++)
          if (du(i + (j % 2) * 2, 4) === 1) nho.push([c + i, Y(v), GOLD, 0]);
      });
    },
  },
  // chim cánh cụt: đầu sẫm, hai mảng mặt trắng, mỏ vàng, khăn len màu phụ
  45: {
    ten: "Mũ chim cánh cụt",
    id: "hat_canh_cut",
    cho: "chung",
    ve({ L, R, T, cx, ngang, sau, Y, khoi, nho }) {
      khoi(-2.1, -0.92, (t) => R * 1.12 * Math.sqrt(Math.min(1, 0.24 + t * 1.7)), MAIN, 50, 5);
      khoi(-0.96, -0.7, () => R * 1.18, SUB, 52, 6);
      const c = Math.round(cx);
      // chỏm lông con trên đỉnh
      for (const [i, j] of [[0, 0], [0, 1], [-1, 1]]) if (Y(-2.1) - 2 + j > 0) L.put(c + i, Y(-2.1) - 2 + j, MAIN, 1, 53, 4.6); // prettier-ignore
      // sọc khăn len
      for (let x = 1; x < T.w - 1; x++) if (du(x - c, 4) === 0 && Math.abs(x - c) < R * 1.1) nho.push([x, Y(-0.84), WHITE, 0]); // prettier-ignore
      if (sau) return;
      const B = { w: [WHITE, 0], W: [WHITE, 1], k: [GRIP, 3], g: [GOLD, 0], G: [GOLD, 1] };
      if (ngang)
        dongNho(nho, [".ww..", "wkww.", "wwwgg", ".wwG."], B, c + Math.round(R * 0.25), Y(-1.66)); // prettier-ignore
      else dongNho(nho, [".ww..ww.", "wkw..wkw", "wwwggwww", ".wwGGww."], B, c - 4, Y(-1.66));
    },
  },
};
export const MU_TP13_MAU = {
  43: [0x8cc860, 0x8c6838],
  44: [0xe84454, 0x58a848],
  45: [0x34406c, 0xe0604c],
};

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
      const yd = Math.round(day - cao * 0.36); // miệng núi
      for (const [y, lo, hi] of rows)
        for (let x = lo; x <= hi; x++) {
          if (y < y0) continue;
          const [a, b] = [x + 0.5 - cx, y - yd];
          const e = Math.abs(a);
          let [m, tone] = [MAIN, b < -cao * 0.26 ? 2 : b < 0 ? 1 : 0];
          // cụm khói xám cuộn hai bên cột lửa, tàn lửa rải ngoài
          for (const [u, v, k] of [
            [-5, -3, 2.6],
            [5, -4, 2.8],
            [-8, -5, 2.2],
            [8.5, -6.5, 2.2],
          ]) {
            const d = Math.hypot(a - u, b - v);
            if (d < k) [m, tone] = [WHITE, b - v < -0.4 ? 2 : 3];
          }
          if (b > -4 && b < 6 && e > 7 && du((x - cx) * 5 + y * 3, 17) === 0) [m, tone] = [GOLD, 1];
          // cột lửa hẹp ở chân, toè ở ngọn
          if (b < 0 && b >= -5 && e < 2.2 - b * 0.35) [m, tone] = e < 1.6 ? [GOLD, 0] : [SUB, 0];
          // thân núi đá sẫm, sườn dốc rồi choãi ở chân
          if (b >= 0 && e < 2.6 + b * 0.85) {
            [m, tone] = [GRIP, a < -1 - b * 0.3 ? 2 : 3];
            const suoi = Math.abs(a - Math.round(Math.sin(b * 0.9)) - 0.5) < 1.1;
            if (b < 1) [m, tone] = [GOLD, 0];
            else if (suoi) [m, tone] = b < 4 ? [GOLD, 1] : [SUB, b < 7 ? 0 : 1];
            // hai vệt nham ngắn tràn khỏi miệng
            else if (b < 4 && e > 1.5 + b * 0.3 && e < 3 + b * 0.3) [m, tone] = [SUB, 0];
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

export const MA_OUTFIT_TP13 = Object.keys(OUTFITS_TP13);
export const MA_MU_TP13 = Object.keys(MU_TP13);
export const MA_CHOANG_TP13 = Object.keys(CHOANG_TP13);
