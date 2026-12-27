// Lô ngoại hình bảy (QUYET_DINH_M3 mục 100.4 + 102.4, #2830): kiểu tóc 45-48, mặt 43-46, phụ kiện 27-30, ngoại hình vũ khí 32-35. CHỜ DUYỆT, CHƯA vào gói game.
// Cùng dạng bảng và bút vẽ với `lo-6.mjs`; món nào người dùng tick thì mới nối vào gói.
import { dangNam } from "./ben-mon.mjs";
import { hai } from "./dau-moi.mjs";
import { lerp, RAMP } from "./layers.mjs";
import { cham, khoen } from "./lo-3.mjs";

const { HAIR, LIP, MAIN, SUB, GOLD, WHITE, GRIP } = RAMP;
const du = (n, m) => ((n % m) + m) % m;

export const TOC_LO_7 = {
  // tóc vuốt ngược, mỗi bên bốn lọn xếp tầng như lông cánh ưng tạt ngang ra sau, chót vàng
  45: {
    ten: "ưng dực phát",
    cho: "nam",
    dai: 1.2,
    rong: 0.75,
    mai: "vuot",
    mai_ben: 0.5,
    bui: null,
    sau(k, dir) {
      if (dir !== "right") hai((s) => canhToc(k, s, dir === "up" ? 2 : 1));
    },
    truoc(k, dir) {
      if (dir === "right") canhToc(k, -1, 4, 0.25);
      // đai trán vàng, ngọc màu phụ
      const n = Math.round(k.R * (dir === "down" ? 0.75 : 0.6));
      for (let i = -n; i < n; i++) cham(k, dir === "down" ? 0 : 0.2, -0.62, GOLD, i < 0 ? 0 : 1, 5, i, 0); // prettier-ignore
      const x = dir === "down" ? 0 : 0.62;
      for (const i of [-1, 0]) cham(k, x, -0.62, SUB, i + 1, 5.1, i, 0);
    },
  },
  // miện phẳng trên quan, chuỗi ngọc rủ trước và sau
  46: {
    ten: "bình thiên miện",
    cho: "nam",
    dai: 1.9,
    rong: 0.85,
    mai: "ngoi",
    mai_ben: 0.8,
    bui: null,
    sau(k, dir) {
      if (dir === "up") mien(k, 0, 1.45, 3, [-5, -3, -1, 0, 2, 4]);
    },
    truoc(k, dir) {
      if (dir === "down") mien(k, 0, 1.45, 4, [-8, -6, 5, 7], [-4, -2, 1, 3]);
      else mien(k, -0.05, 1.4, 4, [-8, -6, 7], [5]);
    },
  },
  // hai búi ốc hình nón vươn chéo lên hai bên, quấn hai vòng vàng
  47: {
    ten: "song loa kế",
    cho: "nu",
    dai: 1.5,
    rong: 0.7,
    mai: "ngoi",
    mai_ben: 1.1,
    bui: null,
    sau(k, dir) {
      if (dir === "up") hai((s) => oc(k, s * 0.66, s * 1.05, 3));
    },
    truoc(k, dir) {
      if (dir === "down") hai((s) => oc(k, s * 0.66, s * 1.05, 4));
      else oc(k, -0.3, -0.8, 4);
    },
  },
  // khăn sa trắng phủ từ đỉnh đầu xuống lưng, vòng vàng giữ khăn
  48: {
    ten: "nguyệt sa phủ phát",
    cho: "nu",
    dai: 1.6,
    rong: 0.75,
    mai: "ngoi",
    mai_ben: 0.9,
    bui: null,
    sau(k, dir, sway) {
      const l = sway / k.R;
      if (dir === "up") {
        sa(k, [[0, -1, 0.75], [0, -0.3, 1.12], [l * 0.4, 1.2, 1.14], [l, 2.75, 1.3]], 2); // prettier-ignore
        const n = Math.round(k.R * 0.85);
        for (let i = -n; i < n; i++) cham(k, 0, -0.62, GOLD, i < 0 ? 0 : 1, 4, i, 0);
      } else if (dir === "down") hai((s) => sa(k, [[s * 0.95, -0.7, 0.3], [s * 1.15, 0.6, 0.3], [s * 1.3 + l, 2.6, 0.34]], 1)); // prettier-ignore
      else sa(k, [[-0.45, -0.8, 0.6], [-0.75, 0.3, 0.55], [-0.95 - l * 0.5, 1.4, 0.55], [-0.98 - l, 2.7, 0.52]], 2); // prettier-ignore
    },
    truoc(k, dir) {
      // khăn trùm đỉnh đầu, chừa mái; vòng vàng có giọt ngọc
      const { R } = k;
      for (let j = -R - 2; j <= -Math.round(R * 0.68); j++)
        for (let i = -R - 1; i <= R; i++) {
          const [u, v] = [(i + 0.5) / R, j / R];
          if ((u / 1.08) ** 2 + (v / 1.22) ** 2 > 1 || (dir === "right" && u > 0.55)) continue;
          cham(k, 0, 0, WHITE, u < -0.1 ? 0 : u < 0.5 ? 1 : 2, 4, i, j);
        }
      if (dir === "right") sa(k, [[-0.6, -0.8, 0.42], [-0.72, 0.2, 0.36], [-0.85, 0.9, 0.3]], 4); // prettier-ignore
      const n = Math.round(R * (dir === "down" ? 0.8 : 0.62));
      for (let i = -n; i < n; i++) cham(k, dir === "down" ? 0 : 0.12, -0.62, GOLD, i < 0 ? 0 : 1, 5, i, 0); // prettier-ignore
      const x = dir === "down" ? 0 : 0.6;
      for (const i of dir === "down" ? [-1, 0] : [0]) cham(k, x, -0.45, SUB, i + 1, 5, i, 0);
    },
  },
};
/** Một cánh lông ở phía `s`: bốn lông xếp tầng tạt ngang ra sau, lông trên dài nhất, chót vàng; `lui` = dời gốc vào trong (nhìn ngang). */
function canhToc(k, s, d, lui = 0) {
  const { R } = k;
  const day = Math.max(2, Math.round(R * 0.32));
  for (let n = 0; n < 4; n++) {
    const [g, c] = [0.55 - lui, [1.7, 1.7, 1.6, 1.3][n] - lui * 0.7];
    const [a, b] = [Math.round(g * R), Math.round(c * R)];
    for (let i = a; i < b; i++) {
      const p = (i + 0.5 - a) / (b - a);
      // lông trên hơi vểnh, các lông dưới rủ dần
      const y = Math.round((-0.98 + (n - 1) * 0.12 * p) * R) + n * day;
      const chot = i >= b - 2;
      for (let j = 0; j < day; j++) {
        if (i === b - 1 && j) continue;
        cham(
          k,
          0,
          0,
          chot ? GOLD : HAIR,
          chot ? j : j ? 2 : n ? 0 : 1,
          d - n * 0.05,
          s > 0 ? i : -1 - i,
          y + j,
        );
      }
    }
  }
}
/** Miện: quan thấp, ván phẳng rộng `rong`, chuỗi ngọc ở các cột `ngoai` (dài) và `trong` (ngắn, không che mắt). */
function mien(k, u, rong, d, ngoai, trong = []) {
  const { R } = k;
  const w = Math.round(R * 0.62);
  for (let j = 0; j < 4; j++)
    for (let i = -w; i < w; i++)
      cham(k, u, -1.38, j === 3 ? GOLD : SUB, i < -w / 3 ? 0 : i < w / 2 ? 1 : 2, d, i, j);
  const r = Math.round(R * rong);
  for (let i = -r; i < r; i++) {
    cham(k, u, -1.72, SUB, i < 0 ? 1 : 2, d + 0.2, i, 0);
    cham(k, u, -1.72, GOLD, i < 0 ? 0 : 1, d + 0.2, i, 1);
  }
  for (const [ds, n] of [[ngoai, 8], [trong, 5]]) for (const i of ds) for (let j = 2; j < n; j++) cham(k, u, -1.72, j % 2 ? GOLD : WHITE, j % 2 ? 1 : 0, d + 0.3, i, j); // prettier-ignore
}
/** Búi ốc hình nón từ (u0, -0,9) lên (u1, -1,9), hai vòng khoen vàng quấn. */
function oc(k, u0, u1, d) {
  k.lon([[u0, -0.85, 0.58], [lerp(u0, u1, 0.5), -1.35, 0.5], [u1, -1.9, 0.26]], d); // prettier-ignore
  khoen(k, lerp(u0, u1, 0.2), -1.05, GOLD, d + 0.2, 3, 1);
  khoen(k, lerp(u0, u1, 0.65), -1.5, GOLD, d + 0.2, 2, 1);
}
/** Dải khăn sa trắng, gấu viền màu phụ. */
function sa(k, p, d) {
  k.lon(p, d, { ramp: WHITE });
  const [u, v, r] = p.at(-1);
  if (v < 2) return;
  const n = Math.max(1, Math.round(r * k.R));
  for (let i = -n; i < n; i++) cham(k, u, v, SUB, i < 0 ? 0 : 1, d + 0.1, i, 0);
}
export const MA_TOC_LO_7 = Object.keys(TOC_LO_7).map(Number);

/** Khuôn mặt 43-46: cùng trường với `MAT_LO_3`. */
export const MAT_LO_7 = {
  43: {
    ten: "sương hoa ấn",
    cho: "chung",
    may: [[-2, 2], [-3, 2], [-3, 1]], // prettier-ignore
    duoi: 0,
    mo: 1,
    moi: [[0, 0, 0]],
    // bông tuyết trắng giữa trán, hạt sương dưới hai đuôi mắt
    them(c) {
      const a = c.giua[0];
      for (const [i, j] of c.ngang ? [[0, -4], [0, -3], [0, -2], [-1, -3]] : [[0, -4], [1, -4], [-1, -3], [0, -3], [1, -3], [2, -3], [0, -2], [1, -2]]) c.cham(a + i, j, WHITE, 0); // prettier-ignore
      for (const [x, s] of c.trong) for (const [i, y] of [[3, 1], [2, 2]]) c.cham(x + s * i, c.day + y - 1, WHITE, y - 1); // prettier-ignore
    },
  },
  44: {
    ten: "thất tinh điểm",
    cho: "nam",
    may: [[-1, 3], [-2, 3], [-3, 3]], // prettier-ignore
    duoi: -1,
    mo: 1,
    moi: [[0, 0, 2], [1, 0, 2]], // prettier-ignore
    // bảy chấm sao vàng: cán gáo giữa trán, lòng gáo trên một má
    them(c) {
      const [x, s] = c.trong.at(-1);
      const d = c.day;
      for (const [i, y] of [[-3, -3], [-1, -2], [1, -3], [2, d], [0, d + 1], [1, d + 2], [0, d + 3]]) c.cham(x + s * i, y, GOLD, y < 0 ? 0 : 1); // prettier-ignore
    },
  },
  45: {
    ten: "hồ điệp trang",
    cho: "nu",
    may: [null, null, null],
    duoi: -1,
    mo: 2,
    mi_day: true,
    moi: [[0, 0, 0], [1, 0, 0]], // prettier-ignore
    // bướm đỏ đậu giữa trán (cánh trên to, cánh dưới nhỏ, thân vàng), hai vệt má hồng vểnh như đuôi cánh; trán hẹp nên không ôm quanh mắt
    them(c) {
      const [t, p] = [c.giua[0], c.giua.at(-1)];
      const canh = c.ngang ? [[t, -1]] : [[t, -1], [p, 1]]; // prettier-ignore
      for (const [x, s] of canh) {
        for (const [i, y, r] of [[1, -3, 0], [2, -3, 0], [3, -4, 2], [2, -4, 2], [3, -3, 2], [1, -2, 0], [2, -2, 2], [1, -1, 2]]) c.cham(x + s * i, y, LIP, r); // prettier-ignore
      }
      for (const x of c.giua) for (const y of [-3, -2, -1]) c.cham(x, y, GOLD, y === -3 ? 0 : 1);
      for (const [x, s] of c.trong) for (const [i, y] of [[1, 2], [2, 2], [3, 1]]) c.cham(x + s * i, c.day + y - 1, LIP, i > 2 ? 2 : 0); // prettier-ignore
    },
  },
  46: {
    ten: "bạch lăng che nhãn",
    cho: "chung",
    may: [null, null, null],
    duoi: null,
    mo: 1,
    moi: [[0, 0, 1]],
    // dải lụa trắng quấn kín hai mắt, nếp gấp xám, giữa thêu chấm vàng
    them(c) {
      for (let y = 0; y <= c.day + 1; y++) {
        const n = c.nua(y) - 0.3;
        const [a, b] = c.ngang ? [-1, n / 1.12] : [-n, n];
        for (let i = Math.ceil(a - 0.5); i + 0.5 <= b; i++) c.cham(c.ox + i, y, WHITE, y === c.day + 1 ? 2 : (i + 2 * y + 12) % 5 ? 0 : 1); // prettier-ignore
      }
      for (const x of c.giua) c.cham(x, 1, GOLD, 0);
    },
  },
};
export const MA_MAT_LO_7 = Object.keys(MAT_LO_7).map(Number);

/** Đóng hình ký tự ở (x, y). */
const dong = (cham, S, hang, B, x, y, d) =>
  hang.forEach((h, j) =>
    [...h].forEach((c, i) => {
      const [X, Y] = [Math.round(x) + i, Math.round(y) + j];
      if (B[c] && X > 0 && X < S.W - 1 && Y > 0 && Y < S.H - 1) cham(X, Y, ...B[c], d);
    }),
  );

/** Phụ kiện 27-30: `ve(c)` như `PHU_KIEN_4`. */
export const PHU_KIEN_7 = {
  // chùm lông đuôi phượng rủ sau lưng xuống gần gót, chót có mắt công
  27: {
    ten: "Phượng vĩ",
    id: "acc_phuong_vi",
    ve({ be, khep, L, S, k, hong, ngang, sau, phat, khoetThan }) {
      const d = sau ? 80 : 40;
      const [x0, y0] = [hong.x - (ngang ? 2 * k : 0), hong.y - 2 * k];
      /** Một lông: phiến lá thon ở gốc, nở ở chót, theo góc `g` so với phương thẳng đứng. */
      const long = (g, daiGoc, p, dd) => {
        const s = Math.sign(g) || 1;
        const xa = Math.sin(g) * daiGoc * khep(x0, s, 21 * k * (ngang ? 1 : be(s)), 1.5 * k);
        const dai = Math.hypot(xa, Math.cos(g) * daiGoc);
        const [dx, dy] = [xa / dai, (Math.cos(g) * daiGoc) / dai];
        for (let y = 2; y < S.ground - 1; y++)
          for (let x = 2; x < S.W - 2; x++) {
            const [a, b] = [x + 0.5 - x0, y + 0.5 - y0];
            const t = (a * dx + b * dy) / dai;
            if (t < 0 || t > 1) continue;
            const e = a * dy - b * dx + Math.sin(t * 3) * phat * 0.5;
            const w = t < 0.72 ? lerp(1.1, 2.9, t / 0.72) * k : 2.9 * k * Math.sqrt((1 - t) / 0.28);
            if (Math.abs(e) > Math.max(0.6, w)) continue;
            const mat = Math.hypot((t - 0.78) * dai, e);
            const [r, tone] = mat < 1.1 * k ? [SUB, 1] : mat < 2.2 * k ? [GOLD, 0] : Math.abs(e) < 0.5 ? [GOLD, 1] : [MAIN, e < 0 ? 0 : 1]; // prettier-ignore
            L.put(x, y, r, tone, p, d + dd);
          }
      };
      if (ngang)
        for (const [i, g] of [-1.25, -0.86, -0.5].entries()) long(g, (21 - i) * k, 71 + i, i); // prettier-ignore
      else {
        for (const s of [-1, 1]) {
          long(s * 1.3, 21 * k * be(s), 71, 0);
          long(s * 0.86, 23 * k * be(s), 72, 1);
        }
        if (sau) for (const [i, g] of [-0.4, 0.4, 0].entries()) long(g, 24 * k, 73 + i, 2 + i);
      }
      if (!sau) khoetThan(0.4 * k);
      return sau ? 60 : 260;
    },
  },
  // bốn lá bùa giấy bay quanh người, nhấp nhô so le
  28: {
    ten: "Linh phù hộ thể",
    id: "acc_linh_phu",
    ve({ S, J, k, vai, hong, ngang, phat, cham }) {
      const B = { v: [MAIN, 0], n: [MAIN, 1], r: [SUB, 0], o: [SUB, 2], k: [GRIP, 3] };
      // vạch chu sa gấp khúc: nét trang trí, không thành chữ
      const BUA = ["kkkkk", "krrrk", "kvvrk", "kvrvk", "krvvk", "kvrvk", "kvnrk", "kkkkk"];
      const nhun = phat > 0.4 ? 1 : 0;
      const { x: ax, y: ay } = J.headAnchor;
      const giua = { x: (vai.x + hong.x) / 2, y: (vai.y + hong.y) / 2 };
      for (const [u, v, n] of ngang
        ? [
            [-15, -7, 0],
            [14, -4, 1],
            [-13, 9, 1],
          ]
        : [
            [-16, -8, 0],
            [15, -8, 1],
            [-17, 7, 1],
            [16.5, 7, 0],
          ]) {
        // prettier-ignore
        const x = Math.max(1, Math.min(S.W - 6, giua.x + u * k - 2.5));
        let y = Math.max(1, Math.min(S.ground - 11, giua.y + v * k + (n ? nhun : -nhun)));
        // nằm / cúi: lá nào chạm mặt thì lùi xuống
        if (Math.abs(x + 2.5 - ax) < S.headR + 3 && Math.abs(y + 4 - ay) < S.headR + 5) y = Math.min(S.ground - 9, ay + S.headR + 2); // prettier-ignore
        dong((X, Y, ...c) => Math.hypot(X + 0.5 - ax, Y + 0.5 - ay) > S.headR * 0.9 && cham(X, Y, ...c), S, BUA, B, x, y, 300); // prettier-ignore
      }
      return 0;
    },
  },
  // hạc trắng đứng bên chân, mào đỏ, chót cánh sẫm
  29: {
    ten: "Tiên hạc tuỳ thân",
    id: "acc_tien_hac",
    ve({ S, J, k, hong, ngang, sau, phat, cham }) {
      const B = { w: [WHITE, 0], v: [WHITE, 1], m: [MAIN, 1], r: [SUB, 1], k: [GRIP, 3], G: [GOLD, 0] }; // prettier-ignore
      const CHAN = (a) => [a, a, a, a];
      const NGANG = ["....krrk...", "....kwwkk..", "....kwkGGGG", "....kmmkk..", "....kmk....", "....kmk....", "...kmwk....", "...kwwk....", "..kkwwwk...", ".kwwwwwk...", "kmwwwwvk...", "kmmmvvk....", "kmmkkk.....", ...CHAN("....k.k...."), "....kkkk..."]; // prettier-ignore
      const TRUOC = [".krrk..", ".kwwk..", ".kGGk..", ".kGmk..", "..kmk..", "..kmk..", "..kmk..", "..kwwk.", ".kwwwk.", "kwwwwwk", "kwwwwvk", "kmwwvmk", ".kkkkk.", ...CHAN("..k.k.."), ".kk.kk."]; // prettier-ignore
      const SAU = [".krrk..", ".kwwk..", ".kwwk..", ".kmmk..", "..kmk..", "..kmk..", "..kmk..", "..kwwk.", ".kwwwk.", "kwwwwwk", "kwwmwvk", "kwmmmvk", ".kmmmk.", "..kmk..", ...CHAN("..k.k..").slice(1), ".kk.kk."]; // prettier-ignore
      const h = sau ? SAU : ngang ? NGANG : TRUOC;
      const w = h[1].length;
      const s = sau ? 1 : -1;
      const nam = dangNam(J, hong, k);
      const x = ngang || nam ? hong.x - 14.5 * k - w / 2 : hong.x + s * 15 * k - w / 2;
      // cúi cổ nhấp một điểm theo nhịp: đầu + cổ hạ, thân và chân đứng yên
      const cui = phat > 0.5 ? 1 : 0;
      const X = Math.max(2, Math.min(S.W - w - 2, x));
      const Y = S.ground - 1 - h.length;
      dong(cham, S, h.slice(7), B, X, Y + 7, 300);
      dong(cham, S, h.slice(0, 7), B, X, Y + cui, 301);
      return 0;
    },
  },
  // vầng trăng khuyết lớn dựng sau vai
  30: {
    ten: "Tàn nguyệt sau vai",
    id: "acc_tan_nguyet",
    ve({ L, S, k, vai, ngang, sau, phat, khoetThan }) {
      const d = sau ? 80 : 40;
      const r = 14.5 * k;
      // sát mép ô thì cả vầng trăng dịch vào, giữ đủ hai mũi nhọn
      const cx = Math.max(r + 2, Math.min(S.W - r - 2, vai.x - (ngang ? 6 * k : 0)));
      const cy = Math.max(r + 1, vai.y - 2 * k - phat * 0.3);
      // trăng ngửa: khuyết phía trên, bụng ôm sau lưng
      for (let y = 2; y < S.H - 2; y++)
        for (let x = 2; x < S.W - 2; x++) {
          const [a, b] = [x + 0.5 - cx, y + 0.5 - cy];
          const ngoai = Math.hypot(a, b);
          const trong = Math.hypot(a, b + r * 0.42);
          if (ngoai > r || trong < r * 0.86) continue;
          const mep = ngoai > r - 1.6 * k;
          L.put(x, y, mep ? SUB : MAIN, mep ? 1 : trong < r * 0.86 + 1.6 * k ? 0 : a < 0 ? 0 : 1, 71, d); // prettier-ignore
        }
      if (!sau) khoetThan(0.4 * k);
      return sau ? 60 : 260;
    },
  },
};
export const PHU_KIEN_7_MAU = {
  27: [0xe0503c, 0x3f6fc8],
  28: [0xf2dc8c, 0xc8302c],
  29: [0x3c4458, 0xd83a34],
  30: [0xf4e6a8, 0xc89a3c],
};
export const MA_PHU_KIEN_7 = Object.keys(PHU_KIEN_7);

/** Ngoại hình vũ khí 32-35: `hinh(p)` như `KIEM_LO_3`. */
export const KIEM_LO_7 = {
  // cán dài, đầu treo đèn hoa sen thắp lửa vàng
  32: {
    ten: "Liên hoa đăng trượng",
    id: "ws_lien_dang",
    chan: "khong",
    mau_chan: GRIP,
    tua: SUB,
    hinh({ t, s, v, dai }) {
      const a = Math.abs(s);
      if (v < 0.42) return a < 1.1 ? [GRIP, s < 0 ? 1 : 2] : null;
      const x = t - dai * 0.42;
      const n = dai * 0.58;
      const p = x / n;
      // lửa ở lòng hoa, ba cánh mỗi bên xoè về mũi
      if (p > 0.38 && a < 1.5 * Math.sqrt(Math.max(0, 1 - ((p - 0.62) / 0.38) ** 2))) return [GOLD, a < 0.7 ? 0 : 1]; // prettier-ignore
      const w = p < 0.45 ? 4.6 * Math.sin((p / 0.45) * 1.57) : 4.6 - Math.max(0, p - 0.72) * 6;
      if (a > w || p > 0.72 + 0.26 * Math.abs(Math.sin(a * 0.95))) return null;
      return p < 0.14 ? [SUB, 2] : a > w - 1.1 ? [SUB, 1] : [MAIN, s < 0 ? 0 : 1];
    },
  },
  // trọng kiếm bản rộng, mũi vát tam giác, một rãnh vàng chạy giữa
  33: {
    ten: "Trấn nhạc trọng kiếm",
    id: "ws_tran_nhac",
    chan: "ngang",
    mau_chan: GOLD,
    hinh({ t, s, v }) {
      const a = Math.abs(s);
      const w = v > 0.72 ? 3.7 * Math.max(0, (1.02 - v) / 0.3) : 3.7;
      if (a > w) return null;
      if (a > w - 1.2) return [WHITE, s < 0 ? 0 : 2];
      if (a < 0.6 && v < 0.74) return [GOLD, du(t, 3) < 1 ? 2 : 0];
      return [MAIN, s < 0 ? 0 : 2];
    },
  },
  // lưỡi hình lông phượng: sống vàng, chót màu phụ, một mép xẻ ba khía
  34: {
    ten: "Phượng linh nhận",
    id: "ws_phuong_linh",
    chan: "khong",
    mau_chan: GOLD,
    tua: MAIN,
    hinh({ s, v }) {
      const e = s + 1.8 * Math.sin(v * Math.PI) - 0.6;
      const a = Math.abs(e);
      const w = 1.3 + 2.1 * Math.sin(Math.PI * Math.min(1, v * 0.95)) - Math.max(0, v - 0.85) * 5;
      if (a > w) return null;
      if (e > 1.4 && [0.36, 0.56, 0.76].some((g) => Math.abs(v - g - e * 0.03) < 0.045)) return null; // prettier-ignore
      if (a < 0.55 && v < 0.8) return [GOLD, 0];
      return v > 0.7 ? [SUB, e < 0 ? 0 : 1] : [MAIN, e < 0 ? 0 : 1];
    },
  },
  // kích: mũi nhọn thẳng, một bên lưỡi trăng, hai ngạnh trăng bám vào cán
  35: {
    ten: "Thanh nguyệt kích",
    id: "ws_nguyet_kich",
    chan: "khong",
    mau_chan: GRIP,
    tua: SUB,
    hinh({ t, s, v, dai }) {
      const a = Math.abs(s);
      // lưỡi trăng lớn đặc một bên, bụng áp vào cán, mép ngoài trắng bạc
      const x = t - dai * 0.4;
      const ngoai = Math.hypot(x, s + 1);
      if (s < -1 && ngoai < 5.6 && Math.hypot(x, s - 4.2) > 5.9) return ngoai > 4 ? [WHITE, 0] : [MAIN, x < 0 ? 0 : 1]; // prettier-ignore
      if (v < 0.62) return a < 1.1 ? [GRIP, s < 0 ? 1 : 2] : null;
      // mũi giáo thẳng nhô hẳn qua lưỡi trăng
      const w = v < 0.72 ? lerp(1.2, 2.5, (v - 0.62) / 0.1) : 2.5 * ((1.08 - v) / 0.36);
      return a > w ? null : a < 0.5 ? [WHITE, 0] : [MAIN, s < 0 ? 0 : 2];
    },
  },
};
/** Màu thật (chính, phụ). */
export const KIEM_LO_7_MAU = {
  32: [0xf2b8cc, 0xb8486e],
  33: [0x5c6480, 0x2e3140],
  34: [0xe86a34, 0x2f7fc0],
  35: [0x6fb0a4, 0xb03a3a],
};
export const MA_KIEM_LO_7 = Object.keys(KIEM_LO_7);
