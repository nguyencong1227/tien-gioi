// Trang phục đợt mười một (QUYET_DINH_M3 mục 100.4 + 102.4, #2831): y phục 59-62, mũ 37-39, áo choàng 23-24. CHỜ DUYỆT, CHƯA vào gói game. Không có hài: khuôn hài mới (HM-01, 02) còn chờ duyệt.
// Cùng dạng bảng và cùng dải màu quy ước với `trang-phuc-10.mjs`; món nào người dùng tick thì mới nối vào gói.
import { qua } from "./do-khoi-dau.mjs";
import { PART, RAMP } from "./layers.mjs";
import { du, vat, vatNu } from "./trang-phuc-2.mjs";

const { MAIN, SUB, WHITE, GOLD, GRIP } = RAMP;
const THAN = [PART.TORSO, PART.SKIRT];
const TAY = [PART.ARM_R, PART.ARM_L];
/** Đóng hình ký tự lên các mảng `parts`, góc trên trái (x0, y0). */
const dong = (L, parts, hang, B, x0, y0) =>
  qua(L, parts, (x, y, p) => {
    const m = B[hang[y - y0]?.[x - x0]];
    if (m) L.decal(x, y, m[0], p, m[1]);
  });

export const OUTFITS_TP11 = {
  // đáy biển: nước sáng dần lên, san hô mọc từ gấu, cá vàng nhỏ và bọt khí
  59: {
    ten: "San hô hải y",
    id: "outfit_san_ho",
    cho: "nu",
    collar: "tim",
    belt: true,
    chua_mep: true,
    hem: false,
    cuff: true,
    nam: { sleeve: { len: 0.9, flare: 2 }, skirt: vat(2.2) },
    nu: { sleeve: { len: 0.92, flare: 2.6 }, skirt: vatNu(3) },
    ve(L, S, J, { yW, bottom }) {
      const cx = Math.round(J.hipC.x);
      const cao = bottom - yW;
      qua(L, [PART.SKIRT], (x, y, p, r) => {
        if (r !== MAIN) return;
        const v = (y - yW) / cao + Math.sin((x - cx) * 0.9) * 0.05;
        L.decal(x, y, MAIN, p, v < 0.3 ? 0 : v < 0.66 ? 1 : 2);
      });
      const B = {
        s: [SUB, 0],
        S: [SUB, 1],
        g: [GOLD, 0],
        G: [GOLD, 1],
        k: [GRIP, 3],
        w: [WHITE, 0],
      };
      const LON = ["..s..S...", "s.s..S.S.", "s.ss.S.S.", "sss.SSSS.", "..ssSS...", "s..sS..S.", "sssSSSSS.", "...sS....", "...sS...."]; // prettier-ignore
      const NHO = ["s..S.", "s.sS.", "sssSS", "..sS.", "..sS."];
      dong(L, [PART.SKIRT], LON, B, cx - 7, Math.round(bottom - 9));
      dong(L, [PART.SKIRT], NHO, B, cx + 3, Math.round(bottom - 5));
      const CA = ["g..gg.", "ggggkG", "g..GG."];
      dong(L, [PART.SKIRT], CA, B, cx + 1, Math.round(yW + cao * 0.36));
      for (const [u, v] of [[-5, 0.16], [-3, 0.34], [7, 0.6], [4, 0.14]]) dong(L, [PART.SKIRT], ["ww", "ww"], B, cx + u, Math.round(yW + cao * v)); // prettier-ignore
    },
  },
  // trống đồng: mặt trống có sao giữa, vành răng cưa quanh; đai hoa văn ở gấu và tay
  60: {
    ten: "Đồng cổ chiến bào",
    id: "outfit_dong_co",
    cho: "nam",
    collar: "cheo",
    belt: true,
    chua_mep: true,
    hem: true,
    cuff: true,
    nam: { sleeve: { len: 0.84, flare: 1.6 }, skirt: vat(2) },
    nu: { sleeve: { len: 0.86, flare: 1.9 }, skirt: vatNu(2.5) },
    ve(L, S, J, { yW, bottom }) {
      const cx = Math.round(J.hipC.x);
      const cao = bottom - yW;
      const y0 = Math.round(yW + cao * 0.46);
      const R = 6.9;
      const SAO = ["...g...", ".g.g.g.", "..ggg..", "ggggGGG", "..GGG..", ".G.G.G.", "...G..."];
      qua(L, [...THAN, ...TAY], (x, y, p, r) => {
        if (r !== MAIN) return;
        if (TAY.includes(p)) {
          if (du(y, 5) === 0) L.decal(x, y, GOLD, p, 1);
          return;
        }
        const [a, b] = [x - cx, y - y0];
        const e = Math.hypot(a, b);
        if (p === PART.SKIRT && e < R + 0.8) {
          // sao tám cánh trên nền sẫm, vành vàng, vành răng cưa, mép trống
          if (e < 4.3) {
            const c = SAO[y - y0 + 3]?.[x - cx + 3];
            return c && c !== "." ? L.decal(x, y, GOLD, p, c === "g" ? 0 : 1) : L.decal(x, y, GRIP, p, 3); // prettier-ignore
          }
          if (e < 5.3) return L.decal(x, y, GOLD, p, 1);
          if (e < 6.5) return L.decal(x, y, du(x + y, 2) ? SUB : GRIP, p, du(x + y, 2) ? 0 : 3);
          return L.decal(x, y, GOLD, p, a + b < 0 ? 0 : 2);
        }
        // đai răng cưa sát gấu
        const h = bottom - 3 - y;
        if (h >= 0 && h < 4)
          L.decal(x, y, h < 3 - Math.abs(du(x - cx, 6) - 3) + 0.5 ? GOLD : MAIN, p, h ? 1 : 2);
      });
    },
  },
  // đêm tuyết: ba cây tùng phủ tuyết, bông tuyết rơi, nền tuyết trắng ở gấu
  61: {
    ten: "Tuyết tùng trường sam",
    id: "outfit_tuyet_tung",
    cho: "chung",
    collar: "cheo",
    belt: true,
    chua_mep: true,
    hem: false,
    cuff: true,
    nam: { sleeve: { len: 0.92, flare: 2.1 }, skirt: vat(2.1) },
    nu: { sleeve: { len: 0.94, flare: 2.6 }, skirt: vatNu(2.8) },
    ve(L, S, J, { yW, bottom }) {
      const cx = Math.round(J.hipC.x);
      const cao = bottom - yW;
      const TUNG = [[0.5, 0.14, 3], [-6, 0.5, 1], [7, 0.44, 1]]; // prettier-ignore
      qua(L, [PART.SKIRT], (x, y, p, r) => {
        if (r !== MAIN) return;
        const a = x + 0.5 - cx;
        const dat = cao * 0.17 + Math.sin(a * 0.55) * 1.1;
        if (bottom - y < dat) return L.decal(x, y, WHITE, p, bottom - y < dat - 2 ? 1 : 0);
        for (const [u, v, n] of TUNG) {
          const j = y - Math.round(yW + cao * v);
          if (j < 0) continue;
          const tang = Math.floor(j / 4);
          if (tang >= n) {
            if (Math.abs(a - u) < 1) return L.decal(x, y, GRIP, p, 2);
            continue;
          }
          // mỗi tầng lá loe dần, mép tầng đọng tuyết
          const w = 0.7 + tang * 0.9 + du(j, 4) * 0.95;
          const e = a - u;
          if (Math.abs(e) > w) continue;
          const tuyet = du(j, 4) === 3 ? e < w * 0.3 : j === 0;
          return L.decal(x, y, tuyet ? WHITE : SUB, p, tuyet ? 0 : e < 0 ? 0 : 1);
        }
        L.decal(x, y, du((x - cx) * 5 + y * 7, 23) ? MAIN : WHITE, p, du((x - cx) * 5 + y * 7, 23) ? 2 : 0); // prettier-ignore
      });
    },
  },
  // rừng nấm: ba cây nấm mũ chấm trắng mọc từ thảm cỏ, bào tử vàng bay
  62: {
    ten: "Linh cô lâm y",
    id: "outfit_linh_co",
    cho: "nu",
    collar: "tron",
    belt: true,
    chua_mep: true,
    hem: false,
    cuff: true,
    nam: { sleeve: { len: 0.9, flare: 2 }, skirt: vat(2.2) },
    nu: { sleeve: { len: 0.9, flare: 2.4 }, skirt: vatNu(2.9) },
    ve(L, S, J, { yW, bottom }) {
      const cx = Math.round(J.hipC.x);
      const cao = bottom - yW;
      const NAM = [[-1, 0.56, 4.8], [-7, 0.8, 3], [6, 0.8, 3.2]]; // prettier-ignore
      qua(L, [PART.SKIRT], (x, y, p, r) => {
        if (r !== MAIN) return;
        const [a, b] = [x + 0.5 - cx, y + 0.5];
        for (const [u, v, R] of NAM) {
          const [i, j] = [a - u, b - (yW + cao * v)];
          // mũ nấm nửa bầu dục, vành dưới sẫm, chấm trắng
          if (j > -R * 0.95 && j < 1 && Math.hypot(i / R, Math.min(0, j) / (R * 0.95)) < 1) {
            const cham = Math.hypot(i + R * 0.35, j + R * 0.35) < 1.1 || Math.hypot(i - R * 0.45, j + R * 0.4) < 0.9; // prettier-ignore
            return cham
              ? L.decal(x, y, WHITE, p, 0)
              : L.decal(x, y, SUB, p, j > 0 ? 2 : i < 0 ? 0 : 1);
          }
          if (j >= 1 && Math.abs(i) < R * 0.24) return L.decal(x, y, WHITE, p, i < 0 ? 0 : 1);
        }
        const co = 2 + du((x - cx) * 5 + 60, 7) * 0.55;
        if (bottom - y < co) return L.decal(x, y, MAIN, p, 0);
        if (du((x - cx) * 7 + y * 4, 29) === 0) L.decal(x, y, GOLD, p, 0);
      });
    },
  },
};
/** Màu gốc (chính, phụ) khi chưa nhuộm. */
export const OUTFITS_TP11_MAU = {
  59: [0x2c88a4, 0xf07c84],
  60: [0x7c3c2c, 0x5c9c84],
  61: [0x34507c, 0x3c8464],
  62: [0x4c7444, 0xd8443c],
};

/** Đóng hình ký tự lên mũ sau khi viền mực. */
const dongNho = (nho, hang, B, x0, y0) =>
  hang.forEach((h, j) =>
    [...h].forEach((c, i) => {
      if (B[c]) nho.push([x0 + i, y0 + j, ...B[c]]);
    }),
  );
export const MU_TP11 = {
  // đầu gà trống: mào đỏ ba chóp, mắt tròn, mỏ vàng chìa trước trán, tích đỏ
  37: {
    ten: "Mũ gà trống",
    id: "hat_ga_trong",
    cho: "chung",
    ve({ L, R, cx, ngang, sau, Y, khoi, nho }) {
      khoi(-1.86, -0.72, (t) => R * 1.12 * Math.sqrt(Math.min(1, 0.4 + t * 1.3)), MAIN, 50, 5);
      // mào: nhìn thẳng / sau thấy hẹp, nhìn ngang ba chóp xoè dọc sống đầu
      const y0 = Y(-1.84);
      const n = ngang ? Math.round(R * 0.8) : 2;
      for (let i = -n; i < n; i++) {
        const h = ngang
          ? [0, 1, 2, 1, 2, 3, 2, 3, 2, 1, 1, 0][Math.floor(((i + n) * 12) / (2 * n))]
          : i === -2 || i === 1
            ? 1
            : 3;
        for (let j = 0; j < h + 1; j++)
          L.put(Math.round(cx) + i, y0 - j, SUB, i < 0 ? 0 : 1, 53, 5.6);
      }
      const B = {
        w: [WHITE, 0],
        k: [GRIP, 3],
        g: [GOLD, 0],
        G: [GOLD, 1],
        s: [SUB, 0],
        S: [SUB, 1],
      };
      const c = Math.round(cx);
      if (sau) return;
      if (ngang)
        dongNho(nho, ["kk....", "kk.gg.", "...gGG", "...sS.", "...sS."], B, c + Math.round(R * 0.2), Y(-1.4)); // prettier-ignore
      else
        dongNho(
          nho,
          ["kk....kk", "kk.gG.kk", "..ggGG..", "...gG...", "..sS.sS."],
          B,
          c - 4,
          Y(-1.4),
        );
    },
  },
  // ấm trà sứ: thân bầu, nắp có núm, vòi một bên, quai một bên, hoa lam giữa thân
  38: {
    ten: "Mũ ấm trà",
    id: "hat_am_tra",
    cho: "chung",
    ve({ L, R, T, cx, sau, Y, khoi, vach, nho }) {
      khoi(
        -1.86,
        -0.72,
        (t) => R * (0.52 + 0.5 * Math.sin(Math.PI * (0.12 + t * 0.7))),
        MAIN,
        50,
        5,
      );
      khoi(-2.1, -1.86, (t) => R * (0.3 + t * 0.35), SUB, 53, 5.4);
      khoi(-2.4, -2.1, () => 1.4, GOLD, 54, 5.6);
      vach(-0.72, R * 0.76, SUB, 6);
      // vòi và quai đổi bên khi nhìn sau; nhìn ngang vòi ở phía trước
      const s = sau ? -1 : 1;
      const put = (u, y, ramp, tone, part) => {
        const x = Math.floor(cx + u);
        if (x > 0 && x < T.w - 1) L.put(x, y, ramp, tone, part, 4.6);
      };
      const g = R * 0.92;
      // vòi cong vểnh lên
      const [ya, yb] = [Y(-1.8), Y(-0.98)];
      for (let y = ya; y <= yb; y++) {
        const t = (yb - y) / (yb - ya);
        for (let i = 0; i < 3; i++)
          put(s * (g + t * R * 0.5 + i - 0.6), y, y === ya ? SUB : MAIN, i ? 1 : 0, 51);
      }
      // quai: vòng nửa rỗng
      for (let a = -1.5; a <= 1.5; a += 0.06)
        for (const e of [0, 1]) put(-s * (g + Math.cos(a) * (R * 0.42 + e) - 0.4), Math.round((ya + yb) / 2 + Math.sin(a) * (R * 0.42 + e)), SUB, e, 52); // prettier-ignore
      const B = { s: [SUB, 0], S: [SUB, 1], g: [GOLD, 0] };
      dongNho(nho, ["..s..", "s.s.S", ".sgS.", "s.S.S"], B, Math.round(cx) - 3, Y(-1.5));
    },
  },
  // cá mập ngoạm đầu: vây lưng, mắt nhỏ hai bên, bụng trắng, hàng răng nhọn quanh trán
  39: {
    ten: "Mũ cá mập",
    id: "hat_ca_map",
    cho: "chung",
    ve({ L, R, cx, ngang, sau, Y, khoi, nho }) {
      khoi(-1.9, -0.7, (t) => R * 1.18 * Math.sqrt(Math.min(1, 0.3 + t * 1.4)), MAIN, 50, 5);
      const c = Math.round(cx);
      // vây lưng: nhìn ngang là tam giác ngả sau, nhìn thẳng chỉ là sống mỏng
      const y0 = Y(-1.74);
      const h = Math.round(R * 0.72);
      for (let j = 0; j < h; j++) {
        const w = ngang ? (h - j) * 1.15 : j < h - 1 ? 2 : 1;
        for (let i = 0; i < w; i++) L.put(ngang ? c - Math.round(R * 0.5) - Math.round(j * 0.35) + i : c - Math.floor(w / 2) + i, y0 - j, MAIN, i ? 2 : 1, 53, 5.6); // prettier-ignore
      }
      // vây ngực chìa hai bên
      for (const s of ngang ? [] : [-1, 1])
        for (let i = 0; i < R * 0.5; i++)
          for (let j = 0; j < 3 - i * 0.4; j++) L.put(Math.round(cx + s * (R * 1.1 + i) - (s < 0 ? 1 : 0)), Y(-1.1) + j + i, MAIN, s < 0 ? 1 : 2, 51, 4.8); // prettier-ignore
      // lợi đỏ rồi răng trắng nhọn; nhìn sau chỉ thấy lưng
      const n = Math.round(R * 1.12);
      if (sau) {
        for (let i = -n + 2; i < n - 2; i++) if (du(i, 4) < 2) nho.push([c + i, Y(-0.95), MAIN, 3]);
        return;
      }
      const tu = ngang ? -Math.round(R * 0.1) : -n;
      for (let i = tu; i < n; i++) {
        nho.push([c + i, Y(-0.98), SUB, i < 0 ? 0 : 1]);
        nho.push([c + i, Y(-0.98) + 1, WHITE, 0]);
        if (du(i, 3) !== 2) nho.push([c + i, Y(-0.98) + 2, WHITE, du(i, 3)]);
      }
      for (const i of ngang ? [Math.round(R * 0.3)] : [-Math.round(R * 0.66) - 1, Math.round(R * 0.66) - 1])
        for (const [a, b, r, t] of [[0, 0, WHITE, 0], [1, 0, GRIP, 3], [0, 1, GRIP, 3], [1, 1, GRIP, 3]]) nho.push([c + i + a, Y(-1.42) + b, r, t]); // prettier-ignore
    },
  },
};
export const MU_TP11_MAU = {
  37: [0xf4ecd8, 0xd83430],
  38: [0xe8f0f4, 0x3468b8],
  39: [0x6c8ca8, 0xc84450],
};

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

export const MA_OUTFIT_TP11 = Object.keys(OUTFITS_TP11);
export const MA_MU_TP11 = Object.keys(MU_TP11);
export const MA_CHOANG_TP11 = Object.keys(CHOANG_TP11);
