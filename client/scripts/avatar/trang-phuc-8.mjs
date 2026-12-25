// Trang phục đợt tám (QUYET_DINH_M3 mục 100.4 + 102.4, #2831): y phục 47-50, mũ 28-30, áo choàng 17-18. CHỜ DUYỆT, CHƯA vào gói game. Không có hài: khuôn hài mới (HM-01, 02) còn chờ duyệt.
// Cùng dạng bảng và cùng dải màu quy ước với `trang-phuc-7.mjs`; món nào người dùng tick thì mới nối vào gói.
import { qua } from "./do-khoi-dau.mjs";
import { lerp, PART, RAMP } from "./layers.mjs";
import { du, vat, vatNu } from "./trang-phuc-2.mjs";

const { MAIN, SUB, WHITE, GOLD } = RAMP;
const THAN = [PART.TORSO, PART.SKIRT];
const TAY = [PART.ARM_R, PART.ARM_L];

export const OUTFITS_TP8 = {
  // mặt trời vàng ở vạt, tia sáng toả khắp áo
  47: {
    ten: "Xích nhật chiến bào",
    id: "outfit_xich_nhat",
    cho: "nam",
    collar: "cheo",
    belt: true,
    chua_mep: true,
    hem: true,
    cuff: true,
    nam: { sleeve: { len: 0.88, flare: 1.8 }, skirt: vat(2) },
    nu: { sleeve: { len: 0.9, flare: 2 }, skirt: vatNu(2.5) },
    ve(L, S, J, { yW, bottom }) {
      const cx = J.hipC.x;
      const cy = lerp(yW, bottom, 0.5);
      qua(L, [...THAN, ...TAY], (x, y, p, r) => {
        if (r !== MAIN) return;
        if (p !== PART.TORSO && p !== PART.SKIRT) {
          // tay áo: nền đỏ, vạch tia thưa
          if (du(x + y, 5) === 0) L.decal(x, y, SUB, p, 1);
          return;
        }
        const [a, b] = [x + 0.5 - cx, y + 0.5 - cy];
        const e = Math.hypot(a, b);
        // tia rẽ quạt từ mặt trời: mười sáu múi xen kẽ hai màu
        const mui = Math.floor(((Math.atan2(b, a) + Math.PI) / Math.PI) * 8 + 0.5);
        if (p === PART.SKIRT && e < 3.4) L.decal(x, y, GOLD, p, a + b < -1 ? 0 : 1);
        else if (p === PART.SKIRT && e < 4.5) L.decal(x, y, MAIN, p, 3);
        else if (mui & 1) L.decal(x, y, SUB, p, a < 0 ? 0 : 1);
      });
    },
  },
  // biển mây: nền chuyển sẫm dần xuống, ba dải mây trắng cuộn ở vạt và cửa tay
  48: {
    ten: "Vân hải tiên y",
    id: "outfit_van_hai",
    cho: "nu",
    collar: "tim",
    belt: true,
    chua_mep: true,
    hem: false,
    cuff: false,
    nam: { sleeve: { len: 0.92, flare: 2.4 }, skirt: vat(2.2) },
    nu: { sleeve: { len: 0.94, flare: 3 }, skirt: vatNu(3) },
    ve(L, S, J, { yW, bottom }) {
      const cx = Math.round(J.hipC.x);
      qua(L, [...THAN, ...TAY], (x, y, p, r) => {
        if (r !== MAIN) return;
        const v = (y - J.shC.y) / (bottom - J.shC.y);
        const n = v * 4 + (du(x, 6) < 3 ? 0.18 : 0);
        L.decal(x, y, n > 2.4 ? SUB : MAIN, p, n > 3.2 ? 1 : n > 2.4 ? 0 : n > 1.4 ? 1 : 0);
      });
      /** Dải mây: hàng cụm tròn đỉnh ở `y0`, dày `day` hàng, lệch `x0`. */
      const may = (parts, x0, y0, day, W) =>
        qua(L, parts, (x, y, p) => {
          const i = du(x - x0 + 60, W) - (W - 1) / 2;
          const dinh = y0 + (1 - Math.sqrt(Math.max(0, 1 - (i / (W / 2)) ** 2))) * 3;
          if (y < dinh || y > y0 + day) return;
          L.decal(x, y, WHITE, p, y < dinh + 1.2 ? 0 : i > 1 ? 2 : 1);
        });
      const cao = bottom - yW;
      may([PART.SKIRT], cx, yW + cao * 0.42, 3, 9);
      may([PART.SKIRT], cx + 4, bottom - 5, 6, 8);
      for (const [P, A] of [[PART.ARM_R, J.armR], [PART.ARM_L, J.armL]]) may([P], Math.round(A.hand.x), A.hand.y - 3, 9, 6); // prettier-ignore
    },
  },
  // da bạch hổ: nền trắng, vằn đen vát nhọn hai bên hông và tay, viền lông ở vai
  49: {
    ten: "Bạch hổ chiến y",
    id: "outfit_bach_ho",
    cho: "nam",
    collar: "tron",
    belt: true,
    chua_mep: true,
    hem: false,
    cuff: false,
    nam: { sleeve: { len: 0.6, flare: 1.2 }, skirt: { len: 0.9, flare: 2.1 } },
    nu: { sleeve: { len: 0.62, flare: 1.3 }, skirt: { len: 0.9, flare: 2.5 } },
    ve(L, S, J, { yW, bottom }) {
      const cx = J.hipC.x;
      const van = (parts, goc, nua) =>
        qua(L, parts, (x, y, p, r) => {
          if (r !== MAIN) return;
          const a = x + 0.5 - goc;
          const e = Math.abs(a) / nua;
          // vằn chữ V thoải: dày ở mép ngoài, nhọn dần vào giữa, hai bên so le
          const h = du(y - yW + 60 + Math.abs(a) * 0.45 + (a > 0 ? 2.5 : 0), 5);
          if (e > 0.22 && h < 0.7 + e * 1.7) L.decal(x, y, SUB, p, a < 0 ? 1 : 2);
          else L.decal(x, y, MAIN, p, e < 0.3 ? 0 : a > 0 ? 1 : 0);
        });
      van(THAN, cx, 7);
      van([PART.ARM_R], J.armR.elbow.x + 3, 4);
      van([PART.ARM_L], J.armL.elbow.x - 3, 4);
      // gấu tua lông so le
      qua(L, [PART.SKIRT], (x, y, p) => {
        const h = bottom - y;
        if (h < 2 + du(x, 2)) L.decal(x, y, WHITE, p, h ? 1 : 2);
      });
    },
  },
  // đạo bào treo các lá bùa vàng dọc vạt và tay, vạch chu sa gấp khúc
  50: {
    ten: "Linh phù đạo bào",
    id: "outfit_linh_phu",
    cho: "chung",
    collar: "cheo",
    belt: true,
    chua_mep: true,
    hem: false,
    cuff: false,
    nam: { sleeve: { len: 0.92, flare: 2.3 }, skirt: vat(2) },
    nu: { sleeve: { len: 0.92, flare: 2.5 }, skirt: vatNu(2.6) },
    ve(L, S, J, { yW, bottom }) {
      const cx = Math.round(J.hipC.x);
      const cao = bottom - yW;
      qua(L, [...THAN, ...TAY], (x, y, p, r) => {
        if (r === MAIN && y > J.shC.y + 1) L.decal(x, y, MAIN, p, x < cx - 3 ? 1 : 2);
      });
      /** Lá bùa rộng 4, từ `y0` dài `n` hàng, giữa ở `x0`; đầu lá viền đỏ. */
      const bua = (parts, x0, y0, n) =>
        qua(L, parts, (x, y, p) => {
          const [i, j] = [x - x0 + 2, y - y0];
          if (i < 0 || i > 3 || j < 0 || j > n) return;
          const son = j === 0 || (j > 1 && j < n - 1 && i === [1, 2, 2, 1][j & 3]);
          L.decal(x, y, son ? SUB : GOLD, p, son ? 1 : i === 3 || j === n ? 1 : 0);
        });
      const y1 = Math.round(yW + 2);
      for (const [u, k] of [[-6, 0.62], [0, 0.8], [6, 0.62]]) bua([PART.SKIRT], cx + u, y1, Math.round(cao * k)); // prettier-ignore
      for (const [P, A] of [[PART.ARM_R, J.armR], [PART.ARM_L, J.armL]]) bua([P], Math.round((A.elbow.x + A.hand.x) / 2), Math.round(A.elbow.y) - 1, 6); // prettier-ignore
    },
  },
};
/** Màu gốc (chính, phụ) khi chưa nhuộm. */
export const OUTFITS_TP8_MAU = {
  47: [0xb8322c, 0xe88a34],
  48: [0xf4c4d0, 0x7c8cd8],
  49: [0xf0eee8, 0x2e3038],
  50: [0x4a4668, 0xc83a30],
};

export const MU_TP8 = {
  // mũ bí: quả bí nhiều múi úp đầu, cuống cong, một lá và tua cuốn
  28: {
    ten: "Mũ bí vàng",
    id: "hat_bi_vang",
    cho: "chung",
    ve({ L, R, T, cx, ngang, cheo, Y, nho }) {
      const [y0, y1] = [Y(-1.78), Y(-0.66)];
      const vanh = R * 1.36;
      for (let y = y0; y <= y1; y++) {
        const t = (y - y0) / (y1 - y0);
        const hw = vanh * Math.sqrt(1 - Math.abs(t * 1.5 - 0.85) ** 2.4 * 0.55);
        for (let x = Math.floor(cx - hw); x < Math.ceil(cx + hw); x++) {
          const e = (x + 0.5 - cx) / hw;
          if (Math.abs(e) > 1 || x < 1 || x > T.w - 2) continue;
          // năm múi: khe sẫm hẹp dần về hai bên như quả tròn
          const m = (Math.asin(e) / Math.PI) * 5 + (cheo ? 0.85 : 0.5);
          const f = m - Math.floor(m);
          L.put(x, y, MAIN, f < 0.16 || f > 0.9 ? 3 : f < 0.5 && e < 0.4 ? 0 : e > 0.5 ? 2 : 1, 50, 6); // prettier-ignore
        }
      }
      // cuống dày ba điểm cong sang một bên, lá màu phụ
      const c = Math.round(cx) - (ngang ? 1 : 0);
      for (let j = 0; j < 4; j++) for (let i = -1; i <= 1; i++) if (y0 - 1 - j > 0) L.put(c + i + (j > 1 ? 1 : 0), y0 - j, SUB, i < 0 ? 0 : i > 0 ? 2 : 1, 51, 7); // prettier-ignore
      for (const [i, j, t] of [[2, 0, 0], [3, 0, 0], [4, 0, 1], [2, 1, 1], [3, 1, 1], [4, 1, 1], [5, 1, 2], [3, 2, 2], [4, 2, 2]]) nho.push([c + i, y0 + j, SUB, t]); // prettier-ignore
    },
  },
  // mũ ếch: vòm xanh ôm đầu, hai mắt lồi trên đỉnh, miệng cười rộng
  29: {
    ten: "Mũ ếch xanh",
    id: "hat_ech",
    cho: "chung",
    ve({ L, R, T, cx, ngang, sau, Y, nho }) {
      const [y0, y1] = [Y(-1.72), Y(-0.6)];
      const vanh = R * 1.24;
      for (let y = y0; y <= y1; y++) {
        const t = (y - y0) / (y1 - y0);
        const hw = vanh * Math.sqrt(1 - (1 - t) ** 2 * 0.8);
        for (let x = Math.floor(cx - hw); x < Math.ceil(cx + hw); x++) {
          const e = x + 0.5 - cx;
          if (Math.abs(e) <= hw && x > 0 && x < T.w - 1) L.put(x, y, t > 0.72 ? SUB : MAIN, e < -hw * 0.35 ? 0 : e > hw * 0.5 ? 2 : 1, 50, 5); // prettier-ignore
        }
      }
      for (const s of ngang ? [0.35] : [-1, 1]) {
        const [mx, my, r] = [cx + s * R * 0.72, T.oy - R * 1.72, R * 0.46];
        for (let y = Math.floor(my - r); y <= my + r; y++)
          for (let x = Math.floor(mx - r); x <= mx + r; x++)
            if (Math.hypot(x + 0.5 - mx, y + 0.5 - my) <= r && x > 0 && x < T.w - 1 && y > 0) L.put(x, y, MAIN, x + 0.5 < mx ? 0 : 1, 51, 6); // prettier-ignore
        if (sau) continue;
        const [x, y] = [Math.round(mx) - 1, Math.round(my) - 1];
        for (const [i, j] of [[0, 0], [1, 0], [0, 1], [1, 1]]) nho.push([x + i, y + j, i + j ? RAMP.GRIP : WHITE, i + j ? 3 : 0]); // prettier-ignore
      }
      if (sau) return;
      // miệng cong ở ranh giới hai màu, hai má hồng vàng
      const c = Math.round(cx) + (ngang ? 3 : 0);
      const ym = Y(-0.94);
      for (let i = -4; i < 4; i++) nho.push([c + i, ym - (i < -3 || i > 2 ? 1 : 0), RAMP.GRIP, 3]);
    },
  },
  // quan lửa: ba ngọn lửa liếm lên từ vòng vàng, lõi sáng
  30: {
    ten: "Liệt diễm quan",
    id: "hat_liet_diem",
    cho: "chung",
    ve({ L, R, T, cx, ngang, sau, cheo, Y, vach, ngoc }) {
      const y1 = Y(-0.72);
      // hình đóng sẵn: ba ngọn lửa tách nhau, lõi cam vàng (tính từng ngọn bằng công thức thì viền mực nuốt mất chót)
      const LUA = [
        "......mm.......",
        "..m...mmm...m..",
        "..mm..mssm..mm.",
        ".mmmm.mssmm.mmm",
        ".mssmmmsgsmmssm",
        ".msgsmssggsmsgm",
        ".msggsssggssggm",
        "..sgggsggggggs.",
        "..sggggggggggs.",
      ];
      const B = { m: MAIN, s: SUB, g: GOLD };
      const x0 = Math.round(cx) - (ngang ? 8 : 7);
      LUA.forEach((h, j) =>
        [...h].forEach((c, i) => {
          const [x, y] = [x0 + i, y1 - LUA.length + 1 + j];
          if (B[c] && x > 0 && x < T.w - 1 && y > 0) L.put(x, y, B[c], c === "m" ? 1 : 0, 50, 5);
        }),
      );
      vach(-0.7, R * 1.04, GOLD, 8);
      if (!sau) ngoc(Math.round(cx + (ngang ? R * 0.62 : cheo ? R * 0.45 : 0)) - 1, Y(-0.8), 9);
    },
  },
};
export const MU_TP8_MAU = {
  28: [0xe88a30, 0x5c9440],
  29: [0x6cb84a, 0xe6eeb0],
  30: [0xe8502c, 0xf8a83c],
};

export const CHOANG_TP8 = {
  // cành anh đào vắt chéo, bông hồng năm cánh, cánh rơi gần gấu
  17: {
    ten: "Anh đào phi phong",
    id: "cloak_anh_dao",
    cho: "nu",
    dai: 0.05,
    xoe: 5,
    co: "dung",
    khoet: () => 0,
    ve(L, S, J, { rows, vai, day }) {
      const cx = Math.round(vai.x);
      const y0 = Math.round(vai.y) + 3;
      const cao = day - y0;
      const ngang = J.dir === "right";
      for (const [y, lo, hi] of rows)
        for (let x = lo; x <= hi; x++) {
          if (y < y0) continue;
          L.decal(x, y, day - y < 2 ? SUB : MAIN, PART.CHOANG, day - y < 2 ? 1 : x < cx - 5 ? 0 : 1); // prettier-ignore
        }
      const trong = (x, y) => rows.some(([b, lo, hi]) => b === y && x > lo && x < hi);
      const cham = (x, y, r, t) => trong(x, y) && y < day - 2 && L.decal(x, y, r, PART.CHOANG, t);
      const lx = ngang ? -5 : 0;
      // cành chính từ góc dưới trái vươn lên phải, một nhánh phụ
      for (let i = 0; i <= 14; i++) {
        const [x, y] = [cx + lx - 7 + i, Math.round(y0 + cao * 0.74 - i * cao * 0.042)];
        cham(x, y, RAMP.GRIP, 1);
        cham(x, y + 1, RAMP.GRIP, 2);
        if (i > 5 && i < 11) cham(x - 2, y - (i - 5), RAMP.GRIP, 1);
      }
      const hoa = (u, v) => {
        const [x, y] = [cx + lx + u, Math.round(y0 + cao * v)];
        for (const [i, j, r, t] of [[0, -2, SUB, 0], [1, -2, SUB, 0], [-1, -1, SUB, 0], [2, -1, SUB, 1], [-1, 0, SUB, 0], [2, 0, SUB, 1], [0, 1, SUB, 1], [1, 1, SUB, 2], [0, -1, WHITE, 0], [1, 0, WHITE, 0], [1, -1, GOLD, 0], [0, 0, GOLD, 1]]) cham(x + i, y + j, r, t); // prettier-ignore
      };
      for (const [u, v] of [[-6, 0.6], [-1, 0.5], [5, 0.24], [1, 0.22], [4, 0.48]]) hoa(u, v); // prettier-ignore
      for (const [u, v] of [[-3, 0.84], [3, 0.72], [6, 0.86], [-6, 0.28], [0, 0.9]]) for (const i of [0, 1]) cham(cx + lx + u + i, Math.round(y0 + cao * v), SUB, i); // prettier-ignore
    },
  },
  // thổ cẩm: các băng hoa văn hình thoi và gấp khúc, gấu tua chỉ
  18: {
    ten: "Thổ cẩm phi phong",
    id: "cloak_tho_cam",
    cho: "chung",
    dai: 0.02,
    xoe: 5,
    co: "dung",
    khoet: () => 0,
    ve(L, S, J, { rows, vai, day }) {
      const cx = Math.round(vai.x);
      const y0 = Math.round(vai.y) + 3;
      for (const [y, lo, hi] of rows)
        for (let x = lo; x <= hi; x++) {
          if (y < y0) continue;
          const j = du(y - y0, 13);
          const i = du(x - cx + 60, 8) - 3.5;
          const a = Math.abs(i);
          let [r, t] = [MAIN, x < cx - 5 ? 0 : 1];
          if (day - y < 3) [r, t] = du(x, 2) ? [GOLD, 1] : [MAIN, 3];
          else if (j === 0 || j === 8) [r, t] = [GOLD, 0];
          else if (j < 8) {
            // băng hình thoi: lõi trắng, vành màu phụ
            const e = a + Math.abs(j - 4) * 1.15;
            if (e < 1.4) [r, t] = [WHITE, 0];
            else if (e < 3.7) [r, t] = [SUB, i < 0 ? 0 : 1];
          } else if (Math.abs(j - 9 - Math.min(3, a)) < 1) [r, t] = [SUB, 0]; // gấp khúc
          L.decal(x, y, r, PART.CHOANG, t);
        }
    },
  },
};
export const CHOANG_TP8_MAU = { 17: [0xf4ecf0, 0xe87c9c], 18: [0x8c2f38, 0x3aa09a] };

export const MA_OUTFIT_TP8 = Object.keys(OUTFITS_TP8);
export const MA_MU_TP8 = Object.keys(MU_TP8);
export const MA_CHOANG_TP8 = Object.keys(CHOANG_TP8);
