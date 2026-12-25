// Trang phục đợt bảy (QUYET_DINH_M3 mục 100.4 + 102.4, #2831): y phục 43-46, mũ 25-27, áo choàng 15-16. CHỜ DUYỆT, CHƯA vào gói game. Không có hài: khuôn hài gọn (mục 106) còn chờ duyệt.
// Cùng dạng bảng và cùng dải màu quy ước với `trang-phuc-6.mjs`; món nào người dùng tick thì mới nối vào gói.
import { qua, quan } from "./do-khoi-dau.mjs";
import { lerp, PART, RAMP } from "./layers.mjs";
import { dau, du, vat, vatNu } from "./trang-phuc-2.mjs";

const { MAIN, SUB, WHITE, GOLD } = RAMP;
const THAN = [PART.TORSO, PART.SKIRT];
const TAY = [PART.ARM_R, PART.ARM_L];
/** Số giả ngẫu nhiên 0..n-1 của ô (i, j): cố định, không lật theo khung. */
const bam = (i, j, n) => du(i * 7 + j * 13 + i * j * 5 + (i ^ (j * 3)), n);

export const OUTFITS_TP7 = {
  // giáp đá đen nứt, dung nham rực trong khe
  43: {
    ten: "Dung nham chiến giáp",
    id: "outfit_dung_nham",
    cho: "nam",
    collar: "tron",
    belt: true,
    chua_mep: true,
    hem: false,
    cuff: false,
    nam: { sleeve: { len: 0.56, flare: 1 }, skirt: { len: 0.94, flare: 2 } },
    nu: { sleeve: { len: 0.6, flare: 1.1 }, skirt: { len: 0.94, flare: 2.3 } },
    ve(L, S, J, { yW, bottom }) {
      const [cx, C] = [Math.round(J.hipC.x), 8];
      quan(L, S, J);
      qua(L, [...THAN, ...TAY], (x, y, p, r) => {
        if (r !== MAIN) return;
        // mảnh đá = ô Voronoi quanh tâm lệch; điểm gần cách đều hai tâm là khe nứt
        const [a, b] = [x - cx + 60, y - yW + 60];
        const [i0, j0] = [Math.floor(a / C), Math.floor(b / C)];
        let [m1, m2, o] = [99, 99, 0];
        for (const i of [i0 - 1, i0, i0 + 1])
          for (const j of [j0 - 1, j0, j0 + 1]) {
            const e = Math.hypot(a - (i + 0.5) * C - bam(i, j, 7) + 3, b - (j + 0.5) * C - bam(j, i, 7) + 3); // prettier-ignore
            if (e < m1) [m1, m2, o] = [e, m1, bam(i, j, 3)];
            else if (e < m2) m2 = e;
          }
        const khe = m2 - m1;
        if (khe < 1) L.decal(x, y, khe < 0.22 ? GOLD : SUB, p, khe < 0.22 ? 0 : 1);
        else L.decal(x, y, MAIN, p, khe < 2 ? 3 : 1 + (o & 1));
      });
      // gấu giáp nung đỏ
      qua(L, [PART.SKIRT], (x, y, p) => {
        if (bottom - y < 2) L.decal(x, y, SUB, p, bottom - y ? 0 : 2);
      });
    },
  },
  // chùm tử đằng rủ từ thắt lưng xuống vạt, chùm nhỏ trên vai
  44: {
    ten: "Tử đằng hoa y",
    id: "outfit_tu_dang",
    cho: "nu",
    collar: "tim",
    belt: true,
    chua_mep: true,
    hem: true,
    cuff: true,
    nam: { sleeve: { len: 0.9, flare: 2.2 }, skirt: vat(2) },
    nu: { sleeve: { len: 0.92, flare: 2.7 }, skirt: vatNu(2.9) },
    ve(L, S, J, { yW, bottom }) {
      const cx = Math.round(J.hipC.x);
      const c = Math.round(J.shC.x);
      const y0 = Math.round(J.shC.y);
      /** Chùm hoa rủ từ hàng `dinh`, cách nhau 8 cột, dài `n(o)` hàng, thon dần. */
      const chum = (parts, goc, dinh, n) =>
        qua(L, parts, (x, y, p, r) => {
          if (r !== MAIN) return;
          const o = Math.floor((x - goc + 60) / 8);
          const i = du(x - goc + 60, 8) - 3.5;
          const v = (y - dinh) / n(o);
          if (v < 0 || v > 1 || Math.abs(i) > 3.2 * (1 - v) ** 0.7 + 0.3) return;
          // chùm khối: trái sáng phải tối, hở lưa thưa thành từng bông, điểm cánh trắng
          const k = du(x * 3 + y * 5, 7);
          if (k === 0 && v < 0.75) L.decal(x, y, WHITE, p, 0);
          else L.decal(x, y, SUB, p, v > 0.8 || i > 1.4 || k === 3 ? 2 : i < -0.6 ? 0 : 1);
        });
      const cao = bottom - yW;
      chum([PART.SKIRT], cx + 4, yW + 2, (o) => cao * (du(o, 2) ? 0.82 : 0.55));
      chum([PART.TORSO, ...TAY], c + 4, y0, () => 6);
    },
  },
  // áo lông quạ xếp lớp, mép lông ánh xanh, ngọc cài cổ
  45: {
    ten: "Huyền nha vũ bào",
    id: "outfit_huyen_nha",
    cho: "nam",
    collar: "cheo",
    belt: true,
    chua_mep: true,
    hem: false,
    cuff: false,
    nam: { sleeve: { len: 0.92, flare: 2.6 }, skirt: vat(2.2) },
    nu: { sleeve: { len: 0.92, flare: 2.8 }, skirt: vatNu(2.7) },
    ve(L, S, J, { yW, bottom }) {
      const cx = Math.round(J.hipC.x);
      const [W, H] = [8, 6];
      qua(L, [...THAN, ...TAY], (x, y, p, r) => {
        if (r !== MAIN || (p === PART.TORSO && y < J.shC.y + 2)) return;
        // lông hàng trên đè hàng dưới, chót nhọn viền ánh xanh
        const h = Math.floor((y - yW + 50) / H);
        for (const k of [h - 1, h]) {
          const a = du(x - cx + 64 + (k & 1 ? 4 : 0), W) - 3.5;
          const v = (y - yW + 50 - k * H) / (H * 1.7);
          const w = v < 0.45 ? 4 : 4 * (1 - (v - 0.45) / 0.55);
          if (v > 1 || Math.abs(a) > w) continue;
          if (v > 0.5 && Math.abs(a) > w - 1.1) L.decal(x, y, SUB, p, a < 0 ? 0 : 1);
          else L.decal(x, y, MAIN, p, v < 0.35 ? 3 : a < 0 ? 1 : 2);
          return;
        }
        L.decal(x, y, MAIN, p, 3);
      });
      // gấu: chót lông trắng bạc so le
      qua(L, [PART.SKIRT], (x, y, p) => {
        const h = bottom - y;
        const n = [4, 2, 0, 0, 2, 4][du(x - cx, 6)];
        if (h < n) L.decal(x, y, MAIN, p, 3);
        else if (h === n) L.decal(x, y, WHITE, p, 1);
      });
      if (J.dir !== "up") dau(L, Math.round(J.shC.x) + (J.dir === "right" ? 2 : -1), Math.round(J.shC.y) + 4, ["Gg", "sd"], { G: [GOLD, 0], g: [GOLD, 1], s: [SUB, 0], d: [SUB, 2] }, [PART.TORSO]); // prettier-ignore
    },
  },
  // áo ghép phiến ngọc vuông, khâu chỉ vàng, nút vàng ở góc phiến
  46: {
    ten: "Kim lũ ngọc y",
    id: "outfit_kim_lu",
    cho: "chung",
    collar: "tron",
    belt: true,
    chua_mep: true,
    hem: false,
    cuff: false,
    nam: { sleeve: { len: 0.88, flare: 1.5 }, skirt: vat(1.7) },
    nu: { sleeve: { len: 0.9, flare: 1.7 }, skirt: vatNu(2.3) },
    ve(L, S, J, { yW, bottom }) {
      const cx = Math.round(J.hipC.x);
      qua(L, [...THAN, ...TAY], (x, y, p, r) => {
        if (r !== MAIN) return;
        const [a, b] = [x - cx + 62, y - yW + 60];
        const [i, j] = [du(a, 5), du(b, 5)];
        if (i === 4 || j === 4) {
          if (i === 4 && j === 4) L.decal(x, y, GOLD, p, 0);
          else L.decal(x, y, i === 4 && j % 2 ? GOLD : SUB, p, i === 4 && j % 2 ? 1 : 2);
          return;
        }
        // mỗi phiến một độ xanh, góc trên-trái bóng sáng
        const t = bam(Math.floor(a / 5), Math.floor(b / 5), 4);
        if (i === 0 && j === 0) L.decal(x, y, WHITE, p, 0);
        else L.decal(x, y, t === 3 ? SUB : MAIN, p, t === 3 ? 0 : i + j > 4 ? Math.min(2, t + 1) : t); // prettier-ignore
      });
      qua(L, [PART.SKIRT], (x, y, p) => {
        const h = bottom - y;
        if (h < 2) L.decal(x, y, GOLD, p, h ? 0 : 2);
      });
    },
  },
};
/** Màu gốc (chính, phụ) khi chưa nhuộm. */
export const OUTFITS_TP7_MAU = {
  43: [0x4a4046, 0xe8602c],
  44: [0xf2eef8, 0x8f5cc8],
  45: [0x2e3142, 0x4a7ab8],
  46: [0x9ad8b4, 0x4f927c],
};

export const MU_TP7 = {
  // chùm tinh thể băng mọc quanh đầu, cao nhất ở giữa
  25: {
    ten: "Băng tinh quan",
    id: "hat_bang_tinh",
    cho: "chung",
    ve({ L, R, T, cx, ngang, sau, cheo, Y, vach, ngoc }) {
      const y1 = Y(-0.72);
      const GAI = ngang ? [[-0.75, -0.35, 1.05, 2], [-0.05, 0.02, 1.55, 2.2], [0.42, 0.12, 1.2, 2]] : [[-0.88, -0.42, 0.95, 1.9], [0.88, 0.42, 0.95, 1.9], [-0.48, -0.2, 1.3, 2.1], [0.48, 0.2, 1.3, 2.1], [0, 0, 1.6, 2.4]]; // prettier-ignore
      GAI.forEach(([u, nghieng, cao, w], n) => {
        const h = Math.min(cao * R, y1 - 2);
        for (let j = 0; j <= h; j++) {
          const t = j / h;
          const x0 = cx + u * R + nghieng * R * t;
          // lăng trụ: cạnh song song rồi vát nhọn ở 40 % trên
          const hw = t < 0.6 ? w : (w * (1 - t)) / 0.4;
          for (let x = Math.floor(x0 - hw); x < Math.ceil(x0 + hw); x++) {
            const e = x + 0.5 - x0;
            if (Math.abs(e) > Math.max(0.5, hw) || x < 1 || x > T.w - 2) continue;
            L.put(x, y1 - j, e < -hw * 0.2 ? WHITE : e < hw * 0.4 ? MAIN : SUB, e < -hw * 0.2 ? 0 : e < hw * 0.4 ? 0 : 1, 50 + n, 5 + n * 0.1); // prettier-ignore
          }
        }
      });
      vach(-0.7, R * 1.04, SUB, 8);
      if (!sau) ngoc(Math.round(cx + (ngang ? R * 0.62 : cheo ? R * 0.45 : 0)) - 1, Y(-0.8), 9);
    },
  },
  // mũ gấu trúc tròn: tai đen, quầng mắt đen, mũi nhỏ
  26: {
    ten: "Mũ gấu trúc",
    id: "hat_gau_truc",
    cho: "chung",
    ve({ L, R, T, cx, ngang, sau, Y, nho }) {
      const [y0, y1] = [Y(-1.95), Y(-0.6)];
      const vanh = R * 1.22;
      // tai tròn ở sau vòm
      for (const [u, v] of ngang
        ? [[-0.55, -1.72]]
        : [
            [-0.9, -1.72],
            [0.9, -1.72],
          ]) {
        // prettier-ignore
        const [ax, ay, r] = [cx + u * R, T.oy + v * R, R * 0.46];
        for (let y = Math.floor(ay - r); y <= ay + r; y++)
          for (let x = Math.floor(ax - r); x <= ax + r; x++)
            if (Math.hypot(x + 0.5 - ax, y + 0.5 - ay) <= r && x > 0 && x < T.w - 1 && y > 0) L.put(x, y, SUB, x + 0.5 < ax ? 1 : 2, 51, ngang ? 6 : 4.6); // prettier-ignore
      }
      for (let y = y0; y <= y1; y++) {
        const t = (y - y0) / (y1 - y0);
        const hw = vanh * Math.sqrt(1 - (1 - t) ** 2 * 0.86);
        for (let x = Math.floor(cx - hw); x < Math.ceil(cx + hw); x++) {
          const e = x + 0.5 - cx;
          if (Math.abs(e) > hw || x < 1 || x > T.w - 2) continue;
          L.put(x, y, MAIN, e < -hw * 0.4 ? 0 : e > hw * 0.5 ? 2 : t < 0.5 ? 0 : 1, 50, 5);
        }
      }
      if (sau) return;
      // mặt gấu trên vành mũ: quầng mắt nghiêng ra ngoài, đốm sáng, mũi
      const c = Math.round(cx) + (ngang ? Math.round(R * 0.45) : 0);
      const ym = Y(-1.32);
      const mat = (x, s) => {
        for (const [i, j] of [[0, 0], [1, 0], [0, 1], [1, 1], [2, 1], [1, 2], [2, 2]]) nho.push([x + s * i, ym + j, SUB, 2]); // prettier-ignore
        nho.push([x + s, ym + 1, WHITE, 0]);
      };
      if (ngang) mat(c - 1, -1);
      else {
        mat(c - 3, -1);
        mat(c + 2, 1);
      }
      for (const [i, j] of ngang ? [[1, 2], [2, 2]] : [[-1, 2], [0, 2]]) nho.push([c + i, ym + j, SUB, 3]); // prettier-ignore
    },
  },
  // mũ bảo tháp hai tầng mái cong, chóp vàng, chuông treo đầu mái
  27: {
    ten: "Bảo tháp quan",
    id: "hat_bao_thap",
    cho: "nam",
    ve({ L, R, T, cx, ngang, Y, khoi, nho }) {
      khoi(-1.05, -0.66, () => R * 0.98, SUB, 50, 5);
      khoi(-1.72, -1.4, () => R * 0.52, SUB, 51, 5.2);
      /** Tầng mái: rộng dần xuống, hàng cuối hai đầu hất lên. */
      const mai = (v, hw, cao, p) => {
        const y = Y(v);
        for (let j = 0; j < cao; j++) {
          const w = lerp(hw * 0.45, hw, j / (cao - 1));
          for (let x = Math.floor(cx - w); x < Math.ceil(cx + w); x++) {
            const e = x + 0.5 - cx;
            if (Math.abs(e) <= w && x > 0 && x < T.w - 1) L.put(x, y + j, MAIN, du(x, 2) ? (e < 0 ? 0 : 1) : 2, p, 6); // prettier-ignore
          }
        }
        for (const s of [-1, 1]) {
          const x = Math.round(cx + s * hw) - (s < 0 ? 0 : 1);
          for (const [i, j] of [[0, cao - 2], [1, cao - 2], [1, cao - 3]]) if (x + s * i > 0 && x + s * i < T.w - 1) L.put(x + s * i, y + j, GOLD, s < 0 ? 0 : 1, p + 2, 7); // prettier-ignore
          nho.push([x, y + cao, GOLD, 1]);
        }
      };
      mai(-1.4, R * 1.3, 3, 52);
      mai(-2, R * 0.85, 3, 53);
      const c = Math.round(cx);
      for (const [i, t] of [[-1, 0], [0, 1]]) for (const j of [1, 2]) L.put(c + i, Y(-2) - j, GOLD, t, 56, 7); // prettier-ignore
      // cửa tháp sáng đèn
      for (const i of ngang ? [1, 2] : [-1, 0]) for (const j of [0, 1]) nho.push([c + i, Y(-0.98) + j, GOLD, j]); // prettier-ignore
    },
  },
};
export const MU_TP7_MAU = {
  25: [0xa4dcf6, 0x5a9ae0],
  26: [0xf4f2ee, 0x2c2c38],
  27: [0xb8382e, 0x7a4a30],
};

export const CHOANG_TP7 = {
  // trời đêm chàm sẫm, bốn ngôi sao sáng tám cánh, sao bụi, trăng khuyết vàng, gấu tím
  15: {
    ten: "Tinh không phi phong",
    id: "cloak_tinh_khong",
    cho: "chung",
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
          const v = (y - y0) / cao;
          const a = x - cx;
          // nền chàm sẫm đều, ánh tím mờ thưa, sao bụi trắng
          const k = bam(x, y, 23);
          if (day - y < 2) L.decal(x, y, SUB, PART.CHOANG, day - y ? 0 : 2);
          else if (k === 5) L.decal(x, y, WHITE, PART.CHOANG, 1);
          else if (k === 11 && v > 0.3) L.decal(x, y, SUB, PART.CHOANG, 2);
          else L.decal(x, y, MAIN, PART.CHOANG, a < -4 && v > 0.4 ? 1 : 2);
        }
      // sao lớn: lòng trắng, bốn tia dài; trăng khuyết vàng gần vai
      const trong = (x, y) => rows.some(([b, lo, hi]) => b === y && x > lo && x < hi);
      const cham = (x, y, r, t) => trong(x, y) && y < day - 2 && L.decal(x, y, r, PART.CHOANG, t);
      const sao = (u, v, n) => {
        const [x, y] = [cx + u, Math.round(y0 + v * cao)];
        for (let i = -n; i <= n; i++) for (const [p, q] of [[i, 0], [0, i]]) cham(x + p, y + q, Math.abs(i) === n && n > 1 ? GOLD : WHITE, 0); // prettier-ignore
      };
      for (const [u, v, n] of ngang ? [[-5, 0.36, 2], [-3, 0.7, 2], [-7, 0.86, 1]] : [[4, 0.22, 1], [5, 0.52, 2], [-5, 0.6, 2], [0, 0.8, 2], [-7, 0.86, 1], [7, 0.8, 1]]) sao(u, v, n); // prettier-ignore
      if (ngang) return;
      const [mx, my] = [cx - 3, Math.round(y0 + 0.27 * cao)];
      for (let j = -3; j <= 3; j++)
        for (let i = -3; i <= 3; i++)
          if (Math.hypot(i, j) <= 3.2 && Math.hypot(i - 1.6, j + 0.8) > 2.7) cham(mx + i, my + j, GOLD, i < -1 ? 0 : 1); // prettier-ignore
    },
  },
  // mặt nước xanh, một con cá chép lớn uốn mình bơi ngược, đuôi xoè, gấu bọt sóng
  16: {
    ten: "Cẩm lý phi phong",
    id: "cloak_cam_ly",
    cho: "nu",
    dai: 0.04,
    xoe: 5,
    co: "dung",
    khoet: (u) => (1 - Math.abs(Math.sin(u * Math.PI * 4))) * 3,
    ve(L, S, J, { rows, vai, day }) {
      const cx = Math.round(vai.x);
      const y0 = Math.round(vai.y) + 3;
      const cao = day - y0;
      const ngang = J.dir === "right";
      for (const [y, lo, hi] of rows)
        for (let x = lo; x <= hi; x++) {
          if (y < y0) continue;
          // mặt nước phẳng, vài gợn cung thưa
          const i = du(x - cx + (Math.floor((y - y0) / 7) & 1 ? 6 : 0), 12) - 5.5;
          const gon = Math.abs(i) < 3.6 && du(y - y0, 7) === Math.round((i * i) / 6);
          let [r, t] = gon ? [WHITE, 2] : [MAIN, x < cx - 5 ? 0 : 1];
          if (day - y < 3) [r, t] = [WHITE, day - y === 2 ? 1 : 0];
          // cá chép lớn uốn cong bơi ngược lên: đầu trắng mắt đen, lưng cam vảy ngói, vây ngực xoè, đuôi xoè hai thuỳ gần gấu
          const v = ((y - y0) / cao - 0.12) / 0.78;
          if (v >= 0 && v <= 1) {
            const a = x + 0.5 - cx + (ngang ? 4 : 0) - Math.sin(v * 5.6 - 0.5) * 2.4 + 0.8;
            const e = Math.abs(a);
            const than = v < 0.68;
            const w = than
              ? 4.2 * Math.sin(Math.PI * (0.05 + v * 1.25)) ** 0.7
              : 1 + (v - 0.68) * 19;
            const vay = v > 0.26 && v < 0.42 && e < w + 3.4 - (v - 0.26) * 16;
            const thuy = v > 0.82 && e < (v - 0.82) * 20;
            if ((e <= w || vay) && !thuy) {
              if (e > w) [r, t] = [WHITE, 0];
              else if (!than) [r, t] = [SUB, du(Math.floor(e), 2)];
              else if (v < 0.22) [r, t] = e > 1.6 && e < 2.7 && v > 0.1 && v < 0.17 ? [MAIN, 3] : [WHITE, e < 1 ? 1 : 0]; // prettier-ignore
              else if (e > w - 1) [r, t] = [SUB, 2];
              else [r, t] = du(y, 2) === 0 && du(x + (Math.floor(y / 2) & 1) * 2, 4) < 1 ? [WHITE, 0] : [SUB, a < 0 ? 0 : 1]; // prettier-ignore
            } else if (e <= w + 1 && !thuy) [r, t] = [MAIN, 3];
          }
          L.decal(x, y, r, PART.CHOANG, t);
        }
    },
  },
};
export const CHOANG_TP7_MAU = { 15: [0x28305c, 0x7c62d0], 16: [0x2f86a4, 0xee5a30] };

export const MA_OUTFIT_TP7 = Object.keys(OUTFITS_TP7);
export const MA_MU_TP7 = Object.keys(MU_TP7);
export const MA_CHOANG_TP7 = Object.keys(CHOANG_TP7);
