// Mũ góc CHÉO cho mọi mã (#2985, #2986, mục 108): dựng lại từ nét của chính mũ đó. Thân mũ tròn quanh trục đầu nên giữ nguyên; đồ GẮN trên mũ (ngọc trán, cánh, tai, trâm, chuỗi)
// tách theo bộ phận rồi dời theo chỗ của nó khi đầu xoay 45 độ. Mũ có khe mặt, vạt má hay hình chỉ có một bên thì tự vẽ theo tham số `cheo` trong hàm `ve`.
// Mặt quay về bên PHẢI màn hình ở cả hai góc, nên phía gáy luôn là bên trái. Bên GẦN: chéo trước = trái, chéo sau = phải.
import { headHalf, Layer, RAMP } from "./layers.mjs";

const C45 = Math.SQRT1_2;
/**
 * Cách chiếu từng bộ phận: `p[số bộ phận]` và `nho` (chi tiết đặt sau viền mực). Không khai = giữ nguyên.
 * "doi" = dời từng mảng theo mặt cầu; "co" = thu bề ngang (cánh, sừng chìa hai bên); số = dời cả cụm bấy nhiêu bán kính; "bo" = không vẽ.
 * `nho` có thể là hàm `(x, y, dải, { u, v, sau })` trả về một trong các cách trên. `duoi` = nhìn chéo trước còn thấy dải buông sau gáy (lấy từ hướng nhìn ngang).
 */
export const CHEO_MU = {
  1: { p: { 53: "doi" }, nho: "co" },
  2: { p: { 55: "doi" } },
  3: { p: { 53: "doi" } },
  4: { p: { 53: "doi", 57: "co" } },
  6: { p: { 53: "doi" }, nho: (x, y, r, { v, sau }) => (v < -0.95 ? (sau ? -0.3 : 0.3) : "doi") },
  9: { nho: (x, y, r, { u }) => (Math.abs(u) > 1.02 ? "co" : "giu") },
  10: { p: { 50: "co" } },
  13: { nho: "doi", duoi: true },
  14: { p: { 52: "doi" }, nho: "doi", duoi: true },
  15: { p: { 53: "co" }, nho: (x, y, r, { v }) => (v < -0.86 ? "doi" : "giu") },
  17: { nho: (x, y, r) => (r === RAMP.WHITE ? "doi" : "giu") },
  18: { p: { 51: "co" }, nho: (x, y, r, { sau }) => (sau ? -0.4 : 0.42) },
  19: { duoi: true },
  20: { nho: (x, y, r, { u, sau }) => (Math.abs(u) > 0.72 ? "doi" : sau ? -0.45 : 0.5) },
  21: { p: { 53: "doi", 55: "co" } },
  26: { p: { 51: "co" }, nho: 0.3 },
  27: { nho: (x, y, r, { u }) => (Math.abs(u) < 0.4 ? 0.45 : "giu") },
  28: { nho: 0.3 },
  29: { nho: (x, y, r, { v }) => (v < -1.2 ? "giu" : 0.4) },
  31: { p: { 53: "co" } },
  32: { p: { 51: "co" } },
  33: { p: { 54: 0.3 }, nho: 0.3 },
  34: { p: { 51: "co", 53: 0.12 }, nho: (x, y, r, { sau }) => (sau ? -0.35 : 0.2) },
  36: { p: { 54: "co" } },
  37: { p: { 53: 0.2 }, nho: 0.35 },
  38: { p: { 51: "co", 52: "co" }, nho: (x, y, r, { sau }) => (sau ? -0.3 : 0.3) },
  39: { p: { 51: "co" }, nho: (x, y, r, { v }) => (v < -1.05 ? 0.25 : "giu") },
  40: { nho: (x, y, r, { sau }) => (sau ? -0.2 : 0.2) },
  41: { p: { 53: "co" }, nho: (x, y, r, { v }) => (v < -1.05 ? 0.3 : "giu") },
  42: { p: { 53: 0.12 }, nho: (x, y, r, { v, sau }) => (v < -1.7 ? 0.12 : sau ? "giu" : 0.35) },
  43: { p: { 53: "co" }, nho: (x, y, r, { v, sau }) => (sau ? -0.3 : v > -1.34 ? 0.45 : 0.15) },
  44: { nho: (x, y, r, { sau }) => (sau ? -0.15 : 0.15) },
  45: { nho: (x, y, r, { v, sau }) => (v < -1.02 ? 0.32 : sau ? -0.15 : "giu") },
  46: { p: { 53: 0.15 }, nho: (x, y, r, { v }) => (v > -1.3 && v < -0.86 ? 0.35 : "giu") },
  47: { p: { 55: 0.15 } },
  48: { nho: (x, y, r, { v, sau }) => (v > -0.86 ? "giu" : sau ? -0.2 : 0.3) },
  49: { p: { 53: 0.18 }, nho: (x, y, r, { sau }) => (sau ? "giu" : 0.35) },
  50: { p: { 53: 0.12 }, nho: (x, y, r, { sau }) => (sau ? "giu" : 0.3) },
  51: {
    nho: (x, y, r, { v, sau }) =>
      v < -1 && r === RAMP.GRIP ? 0.35 : r === RAMP.WHITE || !sau ? "giu" : -0.2,
  },
  52: { p: { 53: 0.12 }, nho: (x, y, r, { sau }) => (sau ? "giu" : 0.35) },
  53: { p: { 53: 0.12 }, nho: "giu" },
  54: { p: { 53: 0.14 }, nho: (x, y, r, { v, sau }) => (!sau && v < -0.95 ? 0.35 : "giu") },
  55: { p: { 53: 0.12 }, nho: (x, y, r, { sau }) => (sau ? "giu" : 0.35) },
  56: { p: { 53: 0.12 }, nho: 0.3 },
  57: { p: { 53: 0.12 }, nho: (x, y, r, { sau }) => (sau ? "giu" : 0.35) },
  58: { p: { 53: 0.12 }, nho: 0.35 },
  59: { nho: 0.2 },
  60: { p: { 53: 0.12 }, nho: (x, y, r, { sau }) => (sau ? "giu" : 0.35) },
  61: { nho: (x, y, r) => (r === RAMP.SUB ? "giu" : 0.15) },
  62: { nho: (x, y, r) => (r === RAMP.MAIN ? 0.2 : "giu") },
  63: { p: { 53: 0.12 }, nho: (x, y, r) => (r === RAMP.MAIN ? "giu" : 0.35) },
  64: { nho: (x, y, r, { sau }) => (r === RAMP.GRIP ? (sau ? -0.15 : 0.15) : "giu") },
  65: {
    nho: (x, y, r, { u, sau }) => (r === RAMP.SUB || Math.abs(u) > 0.85 ? "giu" : sau ? -0.2 : 0.2),
  },
  66: { p: { 53: 0.12 }, nho: (x, y, r) => (r === RAMP.WHITE || r === RAMP.GRIP ? 0.35 : "giu") },
  67: { nho: (x, y, r) => (r === RAMP.WHITE ? 0.3 : "giu") },
  68: { p: { 53: 0.12 }, nho: (x, y, r) => (r === RAMP.SUB ? "giu" : 0.35) },
  69: { p: { 53: 0.12 }, nho: 0.35 },
  70: { p: { 49: 0.12 }, nho: (x, y, r) => (r === RAMP.WHITE || r === RAMP.GOLD ? 0.3 : "giu") },
  71: { nho: (x, y, r) => (r === RAMP.MAIN ? 0.3 : "giu") },
  72: { p: { 53: 0.12 }, nho: 0.2 },
  73: { p: { 49: "co", 53: 0.3 }, nho: (x, y, r, { sau }) => (sau ? -0.2 : 0.3) },
  74: { p: { 53: 0.12 }, nho: (x, y, r) => (r === RAMP.GOLD || r === RAMP.SUB ? 0.25 : "giu") },
  75: { p: { 49: 0.12 }, nho: (x, y, r) => (r === RAMP.MAIN ? "giu" : 0.2) },
  76: { nho: (x, y, r) => (r === RAMP.WHITE ? 0.25 : "giu") },
  77: { p: { 49: 0.12 }, nho: (x, y, r) => (r === RAMP.SUB ? 0.25 : "giu") },
  78: { p: { 49: "co" }, nho: (x, y, r, { sau }) => (sau ? -0.2 : 0.3) },
  // mắt bên xa dời ít hơn vòi: dời bằng nhau thì đè lên viền tai
  79: {
    p: { 49: "co" },
    nho: (x, y, r, { u, sau }) => (sau ? -0.2 : r === RAMP.GRIP && u > 0 ? 0.12 : 0.3),
  },
  80: { p: { 49: "co" }, nho: (x, y, r) => (r === RAMP.WHITE ? 0.25 : "giu") },
  81: { nho: (x, y, r, { sau }) => (sau ? -0.2 : 0.3) },
  82: {
    p: { 49: "co" },
    nho: (x, y, r, { u, sau }) => (sau ? -0.2 : r === RAMP.GRIP && u > 0 ? 0.2 : 0.3),
  },
  83: {
    nho: (x, y, r, { sau }) => (r === RAMP.GOLD ? 0.35 : sau && r === RAMP.MAIN ? -0.2 : "giu"),
  },
  84: {
    // hạt vàng một nhóm riêng (0.35) để vẽ sau vành trắng
    nho: (x, y, r, { sau }) =>
      r === RAMP.WHITE ? "giu" : r === RAMP.GOLD ? 0.35 : sau ? -0.2 : 0.3,
  },
  85: {
    nho: (x, y, r, { u, sau }) =>
      sau && r === RAMP.GRIP && u > 0 ? -0.12 : !sau && r === RAMP.SUB ? 0.12 : "giu",
  },
  86: { p: { 49: -0.2 }, nho: (x, y, r, { sau }) => (sau ? "giu" : 0.3) },
  87: { nho: (x, y, r) => (r === RAMP.SUB ? "giu" : 0.12) },
  88: { nho: (x, y, r, { sau }) => (sau ? -0.2 : 0.2) },
  89: { nho: (x, y, r) => (r === RAMP.WHITE ? 0.12 : "giu") },
  90: { p: { 53: 0.3 }, nho: (x, y, r, { sau }) => (sau ? -0.14 : 0.14) },
  91: { nho: (x, y, r, { sau }) => (sau ? 0.14 : -0.14) },
  92: {
    p: { 53: 0.14 },
    nho: (x, y, r, { sau }) => (r === RAMP.GRIP || r === RAMP.WHITE ? "giu" : sau ? -0.2 : 0.2),
  },
  // hai sọc mép đứng yên (dời thì đè lên viền hộp), chỉ sọc giữa và hạt bơ lệch theo mặt
  93: {
    nho: (x, y, r, { u, sau }) =>
      r === RAMP.MAIN && Math.abs(u) > 0.35 ? "giu" : sau ? -0.14 : 0.14,
  },
  94: { p: { 51: "co" }, nho: (x, y, r, { sau }) => (sau ? -0.14 : 0.14) },
  95: { p: { 51: "doi" }, nho: (x, y, r, { sau }) => (sau ? -0.2 : 0.2) },
  96: { nho: (x, y, r, { sau }) => (sau ? 0.14 : -0.14) },
  97: { nho: (x, y, r, { sau }) => (sau ? -0.3 : 0.4) },
  98: { p: { 53: "doi" }, nho: "giu" },
  99: { nho: (x, y, r, { sau }) => (sau ? -0.12 : 0.12) },
  // nút đỉnh (hai điểm trên cùng, y < 6) đứng yên, chỉ huy hiệu và khoá sau dời
  100: { p: { 52: "doi" }, nho: (x, y, r, { sau }) => (y < 6 ? "giu" : sau ? -0.3 : 0.4) },
  101: { nho: (x, y, r, { sau }) => (sau ? -0.2 : 0.2) },
  102: { nho: (x, y, r, { sau }) => (r === RAMP.SUB ? "giu" : sau ? -0.2 : 0.2) },
  103: { p: { 53: "co" }, nho: (x, y, r, { sau }) => (sau ? "giu" : 0.35) },
  104: { nho: (x, y, r, { sau }) => (sau ? -0.2 : 0.2) },
  105: { p: { 50: 0.15 }, nho: (x, y, r, { sau }) => (sau ? "giu" : 0.3) },
  // cửa lều dời theo mặt; cờ cắm trên chóp chỉ nhích một điểm về phía quay
  106: { p: { 53: 0.3 }, nho: (x, y, r, { sau }) => (sau ? -0.14 : 0.14) },
  107: { nho: (x, y, r, { sau }) => (sau ? -0.3 : 0.35) },
  108: { nho: (x, y, r, { sau }) => (sau ? -0.14 : 0.14) },
  109: { p: { 53: 0.14 } },
  110: { nho: (x, y, r, { sau }) => (sau ? -0.16 : 0.16) },
  111: { nho: 0.2 },
  112: { p: { 54: "co" } },
  113: { p: { 53: -0.14, 54: -0.14 } },
  114: { p: { 51: "co", 52: "co" } },
  115: { nho: (x, y, r, { sau }) => (sau ? -0.16 : 0.16) },
  116: { nho: (x, y, r, { sau }) => (sau ? -0.16 : 0.16) },
  117: { nho: (x, y, r, { sau }) => (sau ? -0.16 : 0.16) },
  118: { nho: (x, y, r, { sau }) => (sau ? -0.16 : 0.16) },
  120: { nho: (x, y, r, { sau }) => (sau ? -0.16 : 0.16) },
  121: { nho: (x, y, r, { sau }) => (sau ? -0.16 : 0.16) },
  122: { nho: (x, y, r, { u, sau }) => (Math.abs(u) > 0.9 ? "giu" : sau ? -0.16 : 0.16) },
  // quai cốc giữ nguyên: thu lại thì chỉ còn một vạch sẫm
  123: { nho: (x, y, r, { sau }) => (r === RAMP.GRIP ? "giu" : sau ? -0.16 : 0.16) },
  124: { nho: (x, y, r, { sau }) => (sau ? -0.16 : 0.16) },
  125: { nho: (x, y, r, { u, sau }) => (Math.abs(u) > 0.9 ? "giu" : sau ? -0.16 : 0.16) },
  126: { nho: (x, y, r, { sau }) => (sau ? -0.16 : 0.16) },
  127: { nho: (x, y, r, { sau }) => (sau ? -0.16 : 0.16) },
  128: { nho: (x, y, r, { sau }) => (sau ? -0.16 : 0.16) },
  129: { nho: (x, y, r, { sau }) => (sau ? -0.16 : 0.16) },
  130: { nho: (x, y, r, { sau }) => (sau ? -0.16 : 0.16) },
  131: {
    nho: (x, y, r, { v, sau }) => (r === RAMP.WHITE && v > -1.3 ? "giu" : sau ? -0.16 : 0.16),
  },
  132: { nho: (x, y, r, { v, sau }) => (r === RAMP.SUB || v < -1.4 ? "giu" : sau ? -0.16 : 0.16) },
  133: {
    nho: (x, y, r, { v, sau }) => (v < -1.7 ? "giu" : sau ? -0.16 : 0.16),
  },
  // chùm tai trên đỉnh và ăng-ten đứng yên, chỉ vảy và màn hình dời
  134: { nho: (x, y, r, { v, sau }) => (v < -1.6 ? "giu" : sau ? -0.16 : 0.16) },
  135: { nho: (x, y, r, { v, sau }) => (v < -1.6 ? "giu" : sau ? -0.16 : 0.16) },
  // cột ô ngoài cùng phía đi giữ nguyên nên hẹp lại, ô màu không thò khỏi khối
  136: { nho: (x, y, r, { u, sau }) => ((sau ? -u : u) > 0.74 ? "giu" : sau ? -0.16 : 0.16) },
  137: { nho: (x, y, r, { sau }) => (sau ? -0.16 : 0.16) },
  // đầu đường ngang phía đi giữ nguyên, không thò khỏi quả bóng
  138: { nho: (x, y, r, { u, sau }) => ((sau ? -u : u) > 0.74 ? "giu" : sau ? -0.16 : 0.16) },
  // cầu vồng thu bề ngang theo góc, hai chân vẫn đứng trên mây
  139: { nho: (x, y, r, { u }) => (Math.abs(u) < 0.2 ? 0 : -0.16 * Math.sign(u)) },
  140: { nho: (x, y, r, { sau }) => (sau ? -0.16 : 0.16) },
  // vành lá răng cưa đứng yên, chỉ ngấn dời
  141: { nho: (x, y, r, { v, sau }) => (r === RAMP.SUB || v < -1.7 ? "giu" : sau ? -0.16 : 0.16) },
};

/** Lớp ghi riêng từng bộ phận, để phần bị che vẫn còn nguyên khi dời. */
export class LopTach extends Layer {
  constructor(w, h) {
    super(w, h);
    this.bo = new Map();
  }
  put(x, y, ramp, tone, part, depth) {
    if (!this.bo.has(part)) this.bo.set(part, new Layer(this.w, this.h));
    this.bo.get(part).put(x, y, ramp, tone, part, depth);
    super.put(x, y, ramp, tone, part, depth);
  }
}

const diemCua = (G) => {
  const ra = [];
  G.ramp.forEach((r, i) => {
    if (r >= 0) ra.push([i % G.w, Math.floor(i / G.w), r, G.tone[i], G.part[i], G.depth[i]]);
  });
  return ra;
};
/** Tách các điểm thành từng mảng liền (tám hướng). */
function mangLien(ds) {
  const con = new Map(ds.map((d) => [d[0] + d[1] * 1000, d]));
  const ra = [];
  for (const k of [...con.keys()]) {
    if (!con.has(k)) continue;
    const q = [con.get(k)];
    con.delete(k);
    for (const [x, y] of q)
      for (const dy of [-1, 0, 1])
        for (const dx of [-1, 0, 1]) {
          const n = x + dx + (y + dy) * 1000;
          if (!con.has(n)) continue;
          q.push(con.get(n));
          con.delete(n);
        }
    ra.push(q);
  }
  return ra;
}

const KE = [
  [-1, 0],
  [1, 0],
  [0, -1],
  [0, 1],
];
/** Điểm trống lẻ bị vây kín bốn phía bởi thân mũ `L` (chưa viền) cộng chi tiết `nho`: nhìn xuyên ra nền. */
export function diemHo(L, nho) {
  const co = new Set(nho.map(([x, y]) => y * L.w + x));
  const kin = (x, y) => L.at(x, y) >= 0 || (L.in(x, y) && co.has(y * L.w + x));
  const ra = [];
  for (let y = 1; y < L.h - 1; y++)
    for (let x = 1; x < L.w - 1; x++)
      if (!kin(x, y) && KE.every(([a, b]) => kin(x + a, y + b))) ra.push([x, y]);
  return ra;
}
/** Lấp điểm hở sinh ra khi các bộ phận dời lệch nhau: kéo dài phần thân mũ nằm phía SAU nhất ở kế bên. */
export function lapHo(L, ho) {
  for (const [x, y] of ho) {
    const ke = KE.map(([a, b]) => (y + b) * L.w + x + a).filter((i) => L.ramp[i] >= 0);
    if (!ke.length) continue; // chỉ kề chi tiết rời, không có thân mũ để kéo
    const i = ke.reduce((a, b) => (L.depth[b] < L.depth[a] ? b : a));
    L.put(x, y, L.ramp[i], L.tone[i], L.part[i], L.depth[i]);
  }
}

/** Ghép lại mũ đã vẽ ở `G` (nét nhìn thẳng hoặc sau lưng) và chi tiết `nho` thành góc chéo: trả `[lớp, chi tiết]`. */
export function chieuMu(G, nho, { R, T, ma, sau, nhoNgang }) {
  const cach = CHEO_MU[parseInt(ma, 10)] ?? {};
  const L = new Layer(T.w, T.h);
  const s = sau ? -1 : 1;
  const gan = -s;
  /** Đưa một nhóm điểm sang chỗ mới; `dat(x, y, điểm, xa)`. */
  const chieu = (ds, kieu, dat) => {
    if (kieu === "bo") return;
    if (kieu === undefined || kieu === "giu") {
      for (const d of ds) dat(d[0], d[1], d, 0);
      return;
    }
    if (typeof kieu === "number") {
      for (const d of ds) dat(d[0] + Math.round(kieu * R), d[1], d, 0);
      return;
    }
    if (kieu === "co") {
      const tra = new Map(ds.map((d) => [d[0] + d[1] * 1000, d]));
      for (const y of new Set(ds.map((d) => d[1])))
        for (let x = 0; x < T.w; x++) {
          const u = x + 0.5 - T.ox;
          const d = tra.get(Math.floor(T.ox + u / 0.78) + y * 1000);
          if (d) dat(x, y, d, Math.sign(u) === gan ? 1 : -1);
        }
      return;
    }
    for (const m of mangLien(ds)) {
      const X = m.map((d) => d[0]);
      const Y = m.map((d) => d[1]);
      const nua = (Math.max(...X) + 1 - Math.min(...X)) / 2 / R;
      const u = (Math.max(...X) + 1 + Math.min(...X) - 2 * T.ox) / 2 / R;
      const v = (Math.max(...Y) + 1 + Math.min(...Y) - 2 * T.oy) / 2 / R;
      const ben = Math.abs(u) >= 0.7;
      let x;
      if (ben) x = u * (Math.sign(u) === gan ? 0.7 : 0.9);
      else {
        x = (u + s * Math.sqrt(1 - u * u)) * C45;
        // mảng to không chìa khỏi mép mũ
        const tran = Math.max(0, 1.02 - nua);
        x = Math.max(-tran, Math.min(tran, x));
      }
      const xa = ben ? (Math.sign(u) === gan ? 1 : -1) : 0;
      const dx = Math.round((x - u) * R);
      for (const d of m) dat(d[0] + dx, d[1], d, v < -0.9 && xa < 0 ? -0.4 : xa);
    }
  };
  for (const [part, lop] of G.bo)
    chieu(diemCua(lop), cach.p?.[part], (x, y, [, , r, t, p, d], xa) => {
      // bên xa của đồ rủ dưới vành mũ nằm khuất sau má
      const v = y + 0.5 - T.oy;
      if (xa < 0 && v > -R * 0.6 && Math.abs(x + 0.5 - T.ox) < headHalf(R, v)) return;
      L.put(x, y, r, t, p, d + (xa > 0 ? 3 : xa < 0 ? -4 : 0));
    });
  const ra = [];
  const dat = (x, y, [, , r, t], xa) => {
    const v = y + 0.5 - T.oy;
    if (x < 1 || x > T.w - 2) return;
    if (xa < 0 && (L.at(x, y) >= 0 || Math.abs(x + 0.5 - T.ox) < headHalf(R, v))) return;
    ra.push([x, y, r, t]);
  };
  const nhom = new Map();
  for (const d of nho) {
    const o = { u: (d[0] + 0.5 - T.ox) / R, v: (d[1] + 0.5 - T.oy) / R, sau };
    const k = typeof cach.nho === "function" ? cach.nho(d[0], d[1], d[2], o) : cach.nho;
    if (!nhom.has(k)) nhom.set(k, []);
    nhom.get(k).push(d);
  }
  for (const [k, ds] of nhom) {
    // điểm đặt sau đè điểm đặt trước cùng chỗ
    const cuoi = new Map(ds.map((d) => [d[0] + d[1] * 1000, d]));
    chieu([...cuoi.values()], k, dat);
  }
  if (cach.duoi && !sau) {
    // dải buông sau gáy: chỉ phần nằm ngoài đầu, kéo vào gần trục hơn hướng nhìn ngang
    for (const d of nhoNgang) {
      const u = d[0] + 0.5 - T.ox;
      const v = d[1] + 0.5 - T.oy;
      if (u < -R * 0.7 && v > -R * 0.85) dat(d[0] + 1, d[1], d, -1);
    }
  }
  return [L, ra];
}
