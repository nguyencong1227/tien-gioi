// HÌNH BÁO TRƯỚC ĐÒN (#2942 lô 3): bốn DÁNG vùng `warn` (tròn, vành khuyên, quạt, đường). Vẽ theo KHOẢNG CÁCH tới ranh giới nên đúng ở MỌI kích thước máy chủ gửi:
// không điểm nào nằm ngoài vùng trúng, nét viền chạy đúng ranh giới. Giữ quy ước của game: đỏ cam = sắp trúng đòn (không đổi theo hệ), phần tô lớn dần, đầy là đòn đáp.
import { bam, nhieu } from "../hieu-ung/but.mjs";
import { moi, TAU } from "./vt-but.mjs";

const { PI, sin, cos, abs, max, min, floor, hypot, atan2 } = Math;
/** Số khung gồng; sau đó là `NB_DAP` khung đòn đáp rồi tắt. */
export const NB_GONG = 8;
export const NB_DAP = 3;
const SANG = 0xffe9b8;
const VANG = 0xffb040;
const CAM = 0xff6a30;
const DO = 0xd82a20;
const SAM = 0x4a0c12;
/** Mép trong của vành khuyên = ranh giới CHỖ AN TOÀN: xanh ngọc, khác hẳn mép nguy hiểm. */
export const NGOC = 0x8ff0d0;

/** Lề quanh vùng (ảnh trên trang duyệt không được chạm mép). */
const LE = 4;
/** Kích thước ô và gốc toạ độ của một vùng (hướng sang phải). */
export function khungVung(v) {
  if (v.hinh === "tron")
    return { w: v.r * 2 + LE * 2, h: v.r * 2 + LE * 2, o: [v.r + LE, v.r + LE] };
  if (v.hinh === "duong")
    return { w: v.r + v.w + LE * 2, h: v.w + LE * 2, o: [v.w / 2 + LE, v.w / 2 + LE] };
  const n = Math.ceil(sin(v.arc / 2) * v.r);
  return { w: v.r + LE * 2, h: n * 2 + LE * 2, o: [LE, n + LE] };
}

/**
 * Điểm (x, y) so với vùng: `d` = khoảng cách vào trong tới ranh giới gần nhất (âm = ngoài), `q` = 0..1 theo chiều phần tô lớn dần, `s` = quãng dọc theo ranh giới gần nhất (px),
 * `an` = ranh giới gần nhất là mép chỗ an toàn.
 */
export function doVung(v, x, y) {
  const r = hypot(x, y);
  const g = atan2(y, x);
  if (v.hinh === "duong") {
    // máy chủ tính trúng theo khoảng cách tới ĐOẠN dài `r` nên vùng thật là viên thuốc: hai đầu tròn, ló ra ngoài hai đầu mút nửa bề rộng
    const cuoi = x > v.r;
    const xa = hypot(x < 0 ? x : cuoi ? x - v.r : 0, y);
    const s = x < 0 || cuoi ? atan2(y, cuoi ? x - v.r : -x) * (v.w / 2) : x;
    return { d: v.w / 2 - xa, q: (x + v.w / 2) / (v.r + v.w), s, r, g, an: false };
  }
  const ngoai = v.r - r;
  if (v.hinh === "tron") {
    if (!v.r0) return { d: ngoai, q: r / v.r, s: g * v.r, r, g, an: false };
    const trong = r - v.r0;
    const an = trong < ngoai;
    return { d: min(ngoai, trong), q: trong / (v.r - v.r0), s: g * (an ? v.r0 : v.r), r, g, an };
  }
  const lech = v.arc / 2 - abs(g);
  const canh = lech >= PI / 2 ? r : r * sin(lech);
  return { d: min(ngoai, canh), q: r / v.r, s: ngoai < canh ? g * v.r : r, r, g, an: false };
}

/** Khe nứt của vùng tròn, đơn vị = bán kính vùng: `[x0, y0, x1, y1, nửa rộng đầu, nửa rộng cuối (px)]`. */
const KHE = (() => {
  const ra = [];
  const di = (x, y, g, dai, doan, r0, hat, nhanh) => {
    for (let i = 0; i < doan; i++) {
      const e = g + (bam(hat, i, 1) - 0.5) * 1.1;
      const [u, t] = [x + cos(e) * (dai / doan), y + sin(e) * (dai / doan)];
      ra.push([x, y, u, t, r0 * (1 - i / doan) + 0.7, r0 * (1 - (i + 1) / doan) + 0.7]);
      if (nhanh && i && i < doan - 1)
        di(u, t, g + (i % 2 ? 0.75 : -0.75), dai * 0.3, 2, r0 * 0.4, hat * 7 + i, false);
      [x, y] = [u, t];
    }
  };
  for (let i = 0; i < 7; i++)
    di(0, 0, (i / 7) * TAU + (bam(i, 3) - 0.5) * 0.4, 0.8 + 0.12 * bam(i, 4), 5, 2.6, i + 11, true);
  return ra;
})();

/**
 * Khe nứt cho shader trong game (`client/src/gfx/fx/warn-art.ts`): ảnh `n` x `n` phủ [-r, r], R = khoảng cách tới khe đậm nhất (0,06 r = 255), G = nửa bề rộng khe tại đó (4 px = 255).
 * Khe nào đậm nhất tuỳ cỡ vùng (bề rộng tính bằng px, khoảng cách theo r): chọn ở r = 150, cỡ hay gặp nhất.
 */
export function anhNut(n = 256) {
  const m = moi(n, n);
  return m.to((u, t) => {
    const [x, y] = [(u / n) * 2 - 1, (t / n) * 2 - 1];
    let [b, xa, rong] = [-1e9, 1, 1];
    for (const [ax, ay, bx, by, ra, rb] of KHE) {
      const [px, py, dx, dy] = [x - ax, y - ay, bx - ax, by - ay];
      const s = max(0, min(1, (px * dx + py * dy) / (dx * dx + dy * dy)));
      const [d, w] = [hypot(px - s * dx, py - s * dy), ra + (rb - ra) * s];
      if (1 - (d * 150) / w > b) [b, xa, rong] = [1 - (d * 150) / w, d, w];
    }
    const g = Math.round((rong / 4) * 255);
    return [(Math.round(min(1, xa / 0.06) * 255) << 16) | (g << 8), 255];
  });
}

/** Khe nứt đứng yên giữa các khung: tính một lần cho mỗi vùng. */
const NHO = new WeakMap();

/** Nét riêng của từng dáng trong lòng vùng, 0..1. Mọi nét đi theo CHIỀU đòn tới: nứt toả ra, lửa cuốn vòng, vết cào, mũi tên. */
const NET = {
  // đất nứt toả từ tâm: khe gấp khúc có nhánh, thuôn dần ra ngoài, chỗ nào phần tô đã tới thì khe rực lên
  nut(v, x, y) {
    if (!NHO.has(v)) NHO.set(v, new Map());
    const [nho, khoa] = [NHO.get(v), x * 4096 + y];
    if (nho.has(khoa)) return nho.get(khoa);
    let b = 0;
    for (const [ax, ay, bx, by, ra, rb] of KHE) {
      const [px, py, dx, dy] = [x - ax * v.r, y - ay * v.r, (bx - ax) * v.r, (by - ay) * v.r];
      const t = max(0, min(1, (px * dx + py * dy) / (dx * dx + dy * dy)));
      b = max(b, 1 - hypot(px - t * dx, py - t * dy) / (ra + (rb - ra) * t));
    }
    nho.set(khoa, b);
    return b;
  },
  // lửa cuốn quanh vành: dải cong đuổi nhau, quay đúng một bước dải sau một vòng khung
  cuon(v, x, y, m, k) {
    const n = 10;
    const t = (m.g / TAU) * n - m.q * 1.5 + k / NB_GONG;
    const f = t - floor(t);
    return f < 0.4 ? sin((f / 0.4) * PI) * 0.95 : 0;
  },
  // năm vết cào từ con quái quét ra, thuôn hai đầu
  cao(v, x, y, m) {
    const n = 5;
    const t = (m.g / v.arc + 0.5) * n;
    const i = floor(t);
    if (i < 0 || i >= n || m.q < 0.14) return 0;
    const xa = abs(t - i - 0.5 + (nhieu(m.r / 16, i, 8) - 0.5) * 0.24) * (v.arc / n) * m.r;
    return max(0, 1 - xa / max(0.6, 5 * sin(PI * min(1, (m.q - 0.14) / 0.8)) ** 0.8));
  },
  // mũi tên nối nhau chạy về phía đòn lao tới
  mui(v, x, y, m, k) {
    const buoc = 32;
    const t = (x + abs(y) * 0.8 - (k / NB_GONG) * buoc) / buoc;
    const f = t - floor(t);
    return m.d > 9 && f < 0.3 ? 1 - f * 1.6 : 0;
  },
};

/**
 * Một khung của vùng `v` ở tiến độ `p` 0..1 (`dap` = 1.. : khung sau khi đòn đáp). `k` = khung hoạt hình (nét chạy, răng lửa nhấp nháy).
 */
export function veVung(v, p, k, dap = 0) {
  const { w, h, o } = khungVung(v);
  const m = moi(w, h);
  const tat = dap ? 1 - (dap - 1) / NB_DAP : 1;
  m.to((u, t) => {
    const [x, y] = [u - o[0], t - o[1]];
    const a = doVung(v, x, y);
    if (a.d < 0) return null;
    // ranh giới thật: một nét sáng kèm nét sẫm phía trong, đọc được trên cỏ, cát lẫn tuyết
    if (a.d < (a.an ? 2.6 : 1.6))
      return [a.an ? NGOC : dap ? SANG : p > 0.8 ? SANG : VANG, 255 * tat];
    if (a.d < (a.an ? 4 : 2.8)) return [SAM, 215 * tat];
    const trong = a.q <= p;
    // răng lửa mọc từ ranh giới vào trong, cao dần theo tiến độ; mép an toàn không có răng
    const rang = a.an
      ? 0
      : (3 + 6 * p) * (0.35 + 0.65 * abs(sin(a.s * 0.21 + sin(a.s * 0.047) * 2)));
    const lay = 0.8 + 0.2 * sin((k / NB_GONG) * TAU + a.s * 0.13);
    if (a.d < 2.8 + rang * lay) return [a.d < 2.8 + rang * lay * 0.45 ? VANG : CAM, 225 * tat];
    const n = NET[v.net](v, x, y, a, k);
    if (dap) {
      if (n > 0.35) return [SANG, 255 * tat];
      return [dap === 1 ? VANG : CAM, 190 * tat * tat];
    }
    // đầu phần tô: một gờ sáng để thấy rõ còn bao lâu nữa thì đầy
    const dau = (p - a.q) * (v.r - (v.r0 ?? 0));
    if (trong && dau < 2.2) return [SANG, 235];
    if (trong && dau < 5) return [CAM, 190];
    if (n > 0.55) return [trong ? (p > 0.8 ? SANG : VANG) : DO, trong ? 235 : 120];
    if (n > 0.2) return [trong ? CAM : DO, trong ? 190 : 80];
    return trong ? [DO, 92 + 58 * p] : [DO, 40];
  });
  return m;
}

/** Hình đang có trong game, cùng vùng, lúc gồng được 60%: tô đỏ mờ + một nét viền (`telegraph-layer.ts`). */
export function vungHienTai(v) {
  const { w, h, o } = khungVung(v);
  return moi(w, h).to((u, t) => {
    const [x, y] = [u - o[0], t - o[1]];
    const a = doVung(v, x, y);
    // game đang vẽ đường lao là hình CHỮ NHẬT, thiếu hai đầu tròn
    if (v.hinh === "duong") Object.assign(a, { d: min(v.w / 2 - abs(y), x, v.r - x), q: x / v.r });
    if (a.d < 0) return null;
    if (a.d < 2) return [0xffb090, 200];
    return a.q <= 0.6 ? [0xff4030, 75] : null;
  });
}

const DANG = {
  "BD-01": {
    ten: "tròn (đập đất)",
    ta: "Đất nứt toả từ chân quái, khe rực dần tới viền. Viền sáng là ranh giới thật.",
    vung: { hinh: "tron", r: 90, net: "nut" },
  },
  "BD-02": {
    ten: "vành khuyên",
    ta: "Lửa cuốn quanh vành. Mép trong màu ngọc: đứng trong đó là an toàn.",
    vung: { hinh: "tron", r: 100, r0: 60, net: "cuon" },
  },
  "BD-03": {
    ten: "quạt",
    ta: "Năm vết cào quét ra từ con quái, sáng dần theo phần tô.",
    vung: { hinh: "quat", r: 100, arc: 1.5, net: "cao" },
  },
  "BD-04": {
    ten: "đường lao",
    ta: "Mũi tên chạy theo hướng quái sắp lao tới. Hai đầu tròn vì máy chủ tính trúng cả phần đó.",
    vung: { hinh: "duong", r: 200, w: 60, net: "mui" },
  },
};
/** Vùng mẫu của từng thẻ (test đo lại hình học). */
export const VUNG_MAU = Object.fromEntries(Object.entries(DANG).map(([ma, d]) => [ma, d.vung]));

export const BAO_TRUOC = Object.fromEntries(
  Object.entries(DANG).map(([ma, { ten, ta, vung }]) => {
    const { w, h, o } = khungVung(vung);
    return [
      ma,
      {
        ten: `Báo trước đòn: ${ten}`,
        chu_thich: `${ta} Vùng trúng không đổi; trong game co giãn theo đúng cỡ của từng đòn.`,
        w,
        h,
        neo: o,
        ve: (k) =>
          k < NB_GONG
            ? veVung(vung, (k + 1) / NB_GONG, k)
            : veVung(vung, 1, k - NB_GONG, k - NB_GONG + 1),
        dong_tac: [
          { ten: "gồng", khung: NB_GONG, ms: 140, lap: false },
          { ten: "đòn đáp", khung: NB_DAP, ms: 60, lap: false },
        ],
        hien_tai: {
          ve: () => vungHienTai(vung),
          w,
          h,
          chu_thich: "Vùng đỏ mờ lớn dần, một nét viền.",
        },
      },
    ];
  }),
);
