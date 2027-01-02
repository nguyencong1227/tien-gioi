// VẬT ĐỂ BAY ngoài phi kiếm (QUYET_DINH_M3 mục 147, 148), MẪU chờ duyệt, CHƯA nối vào game: hồ lô (đứng), đài sen (ngồi), bạch hạc (cưỡi).
// Mỗi vật là một khối dựng trong không gian ba chiều rồi chiếu xuống từng hướng, nên năm hướng luôn khớp nhau và vật mới chỉ cần một hàm dựng. Người lấy từ `ngu-kiem.mjs` (đứng) và `ngoi-vat.mjs` (ngồi, cưỡi).
import { TO_TAY, tuTheNgoi } from "./ngoi-vat.mjs";
import { tuTheNguKiem } from "./ngu-kiem.mjs";
import { Surface } from "./surface.mjs";

const { PI, sin, cos, hypot, max, min, abs, round, floor, sqrt } = Math;
const kep = (v, a = 0, b = 1) => min(b, max(a, v));
const tron = (a, b, t) => a + (b - a) * t;

/** Máy quay nhìn chếch: trục sâu mặt đất co còn `K`, chiều cao co còn `C`. */
const K = 0.55;
const C = 0.84;
/** Hướng mặt trên mặt đất [ngang màn hình, về phía người xem]. */
const MAT = {
  down: [0, 1],
  up: [0, -1],
  right: [1, 0],
  down_right: [0.77, 0.64],
  up_right: [0.77, -0.64],
};
const DEN = [-0.46, 0.5, 0.73]; // đèn: trái, phía người xem, trên cao
/** Ô vuông chứa vật, chỗ ngồi (mặt trên của vật) ở chính giữa. */
export const O_VAT = 96;
/** Chất: dải màu từ sáng tới tối, màu viền, `trong` = ánh sáng xuyên qua nên mặt khuất vẫn sáng chừng ấy. */
const chat = (dai, vien, trong = 0) => ({ dai, vien, trong });

/** Khối đang dựng: toạ độ riêng của vật là [trước, phải, cao], gốc ở giữa mặt trên. */
class Khoi {
  constructor(F, to) {
    const n = O_VAT * O_VAT;
    Object.assign(this, { to, F });
    this.sau = new Float32Array(n).fill(-1e9);
    this.mau = new Int32Array(n).fill(-1);
    this.vien = new Int32Array(n);
    this.toi = new Int32Array(n);
    this.truoc = new Uint8Array(n);
    this.ma = new Int16Array(n); // phần nào của vật: hai phần khác nhau đè lên nhau thì có nét ngăn
    this.phan = 0;
  }
  /** Một điểm trên mặt khối, pháp tuyến `N`; `che` = được phép nằm TRÊN người khi ở phía người xem. */
  cham(p, N, c, che = false, toi = 0) {
    // chạy hàng trăm nghìn lần mỗi hình: viết bằng số rời, không tạo mảng
    const [fx, fy] = this.F;
    const x = (p[0] * fx - p[1] * fy) * this.to;
    const y = (p[0] * fy + p[1] * fx) * this.to;
    const z = p[2] * this.to;
    const X = floor(O_VAT / 2 + x);
    const Y = floor(O_VAT / 2 + y * K - z * C);
    if (X < 1 || Y < 1 || X >= O_VAT - 1 || Y >= O_VAT - 1) return;
    const i = Y * O_VAT + X;
    const s = y * C + z * K;
    if (s <= this.sau[i]) return;
    this.sau[i] = s;
    const nx = N[0] * fx - N[1] * fy;
    const ny = N[0] * fy + N[1] * fx;
    // mặt mỏng: luôn lấy mặt quay về người xem
    const h = (ny * C + N[2] * K < 0 ? -1 : 1) / (hypot(nx, ny, N[2]) || 1);
    const sang = (nx * DEN[0] + ny * DEN[1] + N[2] * DEN[2]) * h + c.trong;
    const bac = sang > 0.86 ? 0 : sang > 0.5 ? 1 : sang > 0.12 ? 2 : 3;
    this.mau[i] = c.dai[min(c.dai.length - 1, bac + toi)];
    this.vien[i] = c.vien;
    this.toi[i] = c.dai[c.dai.length - 1];
    this.ma[i] = this.phan;
    this.truoc[i] = che && y > 6 * this.to ? 1 : 0;
  }
  /** Mặt cong `ham(u, v)` với u, v trong [0, 1]; trả `null` là lỗ. `kieu(u, v)` = [chất, tối thêm]. */
  mat(ham, [nu, nv], kieu, che) {
    const e = 1e-3;
    for (let i = 0; i <= nu; i++)
      for (let j = 0; j <= nv; j++) {
        const [u, v] = [i / nu, j / nv];
        const p = ham(u, v);
        if (!p) continue;
        const [a, b] = [u > 0.5 ? -e : e, v > 0.5 ? -e : e];
        const A = ham(u + a, v) ?? p;
        const B = ham(u, v + b) ?? p;
        const du = p.map((q, k) => (A[k] - q) / a);
        const dv = p.map((q, k) => (B[k] - q) / b);
        const N = [du[1] * dv[2] - du[2] * dv[1], du[2] * dv[0] - du[0] * dv[2], du[0] * dv[1] - du[1] * dv[0]]; // prettier-ignore
        const [c, toi = 0] = kieu(u, v);
        this.cham(p, hypot(...N) ? N : [0, 0, 1], c, che, toi);
      }
  }
  /** Ống dọc theo đường `duong(t)` bán kính `r(t)`. */
  ong(duong, r, c, che, n = 60) {
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      const [tam, R] = [duong(t), r(t)];
      const m = max(6, round(R * 7));
      for (let a = 0; a <= m; a++)
        for (let b = 0; b <= m * 2; b++) {
          const [th, ph] = [(PI * a) / m, (PI * b) / m];
          const N = [sin(th) * cos(ph), sin(th) * sin(ph), cos(th)];
          this.cham(tam.map((q, k) => q + N[k] * R), N, typeof c === "function" ? c(t) : c, che); // prettier-ignore
        }
    }
  }
  /** Hai lớp hình: `duoi` vẽ dưới người, `tren` đè lên người. Viền ngoài và nếp giữa hai phần lệch sâu đều tô màu tối. */
  xong() {
    const [duoi, tren] = [new Surface(O_VAT, O_VAT), new Surface(O_VAT, O_VAT)];
    const KE = [-1, 1, -O_VAT, O_VAT];
    for (let y = 1; y < O_VAT - 1; y++)
      for (let x = 1; x < O_VAT - 1; x++) {
        const i = y * O_VAT + x;
        if (this.mau[i] >= 0) {
          const nep = KE.some(
            (k) =>
              this.mau[i + k] >= 0 &&
              this.sau[i + k] - this.sau[i] > (this.ma[i + k] === this.ma[i] ? 3.2 : 0.2),
          );
          const mau = nep ? this.vien[i] : this.mau[i];
          duoi.set(x, y, mau);
          // mép của phần đè lên người: tô màu tối cho tách khỏi áo
          if (this.truoc[i]) tren.set(x, y, KE.some((k) => !this.truoc[i + k] && this.mau[i + k] >= 0) ? this.toi[i] : mau); // prettier-ignore
          continue;
        }
        const k = KE.find((q) => this.mau[i + q] >= 0);
        if (k === undefined) continue;
        duoi.set(x, y, this.vien[i + k]);
        if (KE.some((q) => this.truoc[i + q])) tren.set(x, y, this.vien[i + k]);
      }
    return { duoi, tren };
  }
}

// ---- Hồ lô: bầu lớn phía trước để đứng, miệng quay về sau phun khí ----
const VO = chat([0xffe08a, 0xf0a63c, 0xc8742a, 0x8c4620], 0x4a2018);
const HOA = chat([0xfff6c8, 0xffe48c, 0xe0b050, 0xa87830], 0x4a2018);
const LUA = chat([0xff8a78, 0xe0404a, 0xa82440, 0x6c1434], 0x3a0c20);
const NGOC = chat([0xc8fff0, 0x6cdcc0, 0x34a08c, 0x1c6460], 0x103c40);
function hoLo(o, a, t) {
  const bau = (f, c, d, R) => R * sqrt(max(0, 1 - ((f - c) / d) ** 2));
  const r = (f) => max(bau(f, 3, 13, 9.5), bau(f, -14, 7.5, 6.4), f < -6 && f > -12 ? 4 : 0, f < -17 ? 2.3 : 0, f < -25 ? 3 : 0); // prettier-ignore
  const truc = (f) => -9.5 + (f < -5 ? (-5 - f) * 0.17 : 0);
  const [dau, duoi] = [15.9, -27.5];
  o.mat(
    (u, v) => {
      const f = tron(dau, duoi, u);
      const R = r(f) + (f < -7.4 && f > -10.6 ? 0.9 : 0);
      return [f, R * cos(v * 2 * PI), truc(f) + R * sin(v * 2 * PI)];
    },
    [150, 190],
    (u, v) => {
      const f = tron(dau, duoi, u);
      const cao = r(f) * sin(v * 2 * PI);
      if (f < -7.4 && f > -10.6) return [LUA];
      if (f < -24) return [NGOC];
      // vòng mây vàng hai bên bầu
      const q = hypot(f - 3, cao);
      if (abs(cos(v * 2 * PI)) > 0.55 && ((q > 3.6 && q < 4.9) || q < 1.5)) return [HOA];
      return [VO];
    },
  );
  // dải lụa buộc eo, hai đuôi bay về sau
  for (const b of [-1, 1]) {
    const dai = a ? 15 : 8;
    o.ong((k) => [-9 - k * dai, b * (4.6 + k * 3) + sin(t + k * 5 + b) * 1.4 * k, -8 - k * (a ? 2 : 6) + cos(t + k * 5) * 1.5 * k], (k) => 1.25 - k * 0.5, LUA); // prettier-ignore
  }
}

// ---- Đài sen: ba vòng cánh, gương sen làm mặt ngồi ----
const CANH = chat([0xffffff, 0xffd4e4, 0xf394b8, 0xc45c90], 0x8c3468, 0.42);
const CHOT = chat([0xffc0d8, 0xf478a8, 0xd44c88, 0x983064], 0x8c3468, 0.3);
const GUONG = chat([0xfff0a0, 0xf0d060, 0xc8a040, 0x8c6c2c], 0x5c4420);
const LA = chat([0xb8f0a0, 0x6cc878, 0x3c9460, 0x245c48], 0x14383c);
function daiSen(o, a, t, { no = 1 } = {}) {
  o.mat((u, v) => [13 * u * cos(v * 2 * PI), 13 * u * sin(v * 2 * PI), -0.4], [45, 200], (u, v) => [GUONG, u > 0.86 || (abs(u - 0.66) < 0.07 && sin(v * 20 * PI) > 0.6) ? 1 : 0]); // prettier-ignore
  const tho = sin(t) * 0.06;
  // [số cánh, lệch, chân, dài, nửa rộng, góc mở, uốn, chất]
  const vong = [
    [8, 0.5, 11.5, 9, 5.2, 0.42, 0.5, CANH],
    [8, 0, 11, 13, 5.8, -0.02, 0.55, CANH],
    [8, 0.5, 9, 12, 4.6, -0.5, 0.35, LA],
  ];
  for (const [n, lech, chan, dai, rong, mo, uon, c] of vong)
    for (let i = 0; i < n; i++) {
      o.phan++;
      const g = ((i + lech) / n) * 2 * PI + PI / 16;
      o.mat(
        (u, v) => {
          // búp cánh: nở rộng ở giữa rồi nhọn đầu, mép hơi khum, cong dần lên
          const goc = mo + tho + uon * u + (1 - no) * 0.9;
          const d = chan + dai * u * cos(goc);
          const b = rong * (u < 0.45 ? 0.72 + 0.28 * sin((u / 0.45) * (PI / 2)) : sqrt(max(0, 1 - ((u - 0.45) / 0.55) ** 1.7))); // prettier-ignore
          const k = v * 2 - 1;
          const s = k * b;
          const z = -4 + (c === LA ? -2.4 : 0) + dai * u * sin(goc) + k * k * 1.2;
          return [d * cos(g) - s * sin(g), d * sin(g) + s * cos(g), z];
        },
        [44, 36],
        (u, v) => [c === CANH && u > 0.66 ? CHOT : c, abs(v - 0.5) < 0.06 && u < 0.66 && u > 0.15 ? 1 : 0], // prettier-ignore
        c !== LA,
      );
    }
}

// ---- Bạch hạc: thân trắng, đầu cánh và đuôi đen, đỉnh đầu đỏ ----
const LONG = chat([0xffffff, 0xeaf2fa, 0xb8cce0, 0x8098b8], 0x38486c);
const MUC = chat([0x6c7c9c, 0x3c4868, 0x283050, 0x1c2038], 0x101428);
const DO = chat([0xff8c7c, 0xe83c40, 0xb42038, 0x7c142c], 0x480c20);
const MO = chat([0xe8e0b0, 0xb8b078, 0x7c7c54, 0x54583c], 0x2c3028);
const CHAN = chat([0x8c94a0, 0x5c6474, 0x3c4454, 0x282c3c], 0x181c28);
function bachHac(o, a, t, { xep = 0, nam = 0 } = {}) {
  // thân giọt nước: ngực đầy, thon về đuôi
  const r = (f) => 7.2 * sqrt(max(0, 1 - ((f - 1) / (f > 1 ? 12 : 17)) ** 2));
  o.mat(
    (u, v) => {
      const f = tron(13, -16, u);
      return [f, r(f) * cos(v * 2 * PI), -7 + r(f) * 0.96 * sin(v * 2 * PI)];
    },
    [90, 130],
    () => [LONG],
  );
  // đuôi đen xoè
  for (let i = -2; i <= 2; i++)
    o.ong((k) => [-10 - k * 11, i * (1.2 + k * 1.7), -5.4 - k * 2 - abs(i) * 0.5], (k) => 2 - k * 1.1, MUC, false, 24); // prettier-ignore
  // cổ chữ S vươn tới, đầu hơi cúi
  const nhip = a ? sin(t + 0.6) * 0.8 : sin(t) * 0.5;
  const G = nam || xep > 0.5 ? [[10, -6], [19, -3], [14, 9], [18, 15]] : [[10, -6], [20, -6], [18, 7], [27, 8]]; // prettier-ignore
  const co = (k) => {
    const w = [(1 - k) ** 3, 3 * k * (1 - k) ** 2, 3 * k * k * (1 - k), k ** 3];
    return [0, 1].map((j) => w.reduce((s, q, i) => s + q * G[i][j], 0));
  };
  o.ong((k) => { const [f, z] = co(k); return [f, 0, z + nhip * k]; }, (k) => 3.6 - 1.7 * k ** 0.6, (k) => (k > 0.42 && k < 0.86 ? MUC : LONG), true); // prettier-ignore
  const [df, dz] = [G[3][0], G[3][1] + nhip];
  o.ong(
    (k) => [df + k * 3, 0, dz + 0.4 - k * 0.5],
    (k) => 2.7 - k * 0.6,
    LONG,
    true,
    12,
  );
  o.ong(
    (k) => [df - 0.4 + k * 2.2, 0, dz + 2.2],
    () => 1.3,
    DO,
    true,
    8,
  );
  o.ong(
    (k) => [df + 4.4 + k * 7, 0, dz - 0.4 - k * 1.6],
    (k) => 1.1 - k * 0.6,
    MO,
    true,
    20,
  );
  // chân duỗi thẳng ra sau khi bay, gập dưới bụng khi nằm
  if (!nam)
    for (const b of [-1, 1])
      o.ong(
        (k) => [-9 - k * 17, b * 2, -11 - k * 0.5 + nhip * k],
        () => 0.85,
        CHAN,
        false,
        30,
      );
  // cánh: vai -> khuỷu -> đầu cánh; đập thì đầu cánh trễ hơn vai
  const vai = a ? sin(t) * 0.42 + 0.16 : sin(t) * 0.2 + 0.02;
  const ngon = a ? sin(t - 0.9) * 0.6 + 0.05 : sin(t - 0.9) * 0.3;
  const gap = xep * 1.32;
  const L = 27 * (1 - 0.34 * xep);
  for (const b of [-1, 1])
    o.mat(
      (u, v) => {
        // mép sau xẻ theo lông, đầu cánh xẻ sâu
        const long = abs(sin(u * PI * 7));
        const rong = (12.5 - 4.5 * u) * (u < 0.1 ? 0.75 + u * 2.5 : 1);
        if (v > 0.8 + 0.2 * long * (u > 0.55 ? 1.2 : 0.8) || (u > 0.93 && v > 0.55)) return null;
        const s = L * u;
        const cao = L * (min(u, 0.45) * sin(vai) + max(0, u - 0.45) * sin(ngon + vai * 0.4));
        const ra = s * (1 - 0.13 * abs(vai) - 0.12 * abs(ngon));
        const truoc = 7 - v * rong + 2.6 * sin(PI * u) - u * u * 5;
        return [
          truoc * (1 - xep * 0.55) - ra * sin(gap),
          b * (4.6 + ra * cos(gap) + xep * (1.6 + v * 2)),
          -3.4 + cao * (1 - xep) - xep * (v * 5.5 - 1.5),
        ];
      },
      [110, 50],
      (u, v) => [u > 0.72 || (v > 0.66 && u > 0.1) ? MUC : LONG, abs(sin(u * PI * 7)) < 0.2 && v > 0.3 ? 1 : 0],
      true,
    ); // prettier-ignore
}

/**
 * Các vật: `dang` = tư thế người (`dung` lấy của ngự kiếm, còn lại là dáng của `ngoi-vat.mjs`), `day` = bề dày của vật (px màn hình) để lúc ở dưới đất vật không lún xuống,
 * `xoay` = hướng vẽ khác hướng bay (hồ lô nhìn thẳng chỉ còn một quả tròn nên đặt chếch cho thấy eo và miệng), `len` = nhấc hình vật lên bấy nhiêu px để người ngồi giữa mặt vật chứ không ở mép trong, `ve(khối, đang bay tới?, pha, thêm)`.
 */
export const NGU_VAT = {
  ho_lo: { ten: "hồ lô", dang: "dung", day: 15, xoay: { down: [0.57, 0.82] }, ve: hoLo },
  dai_sen: { ten: "đài sen", dang: "thien", day: 11, len: 4, ve: daiSen },
  bach_hac: { ten: "bạch hạc", dang: "cuoi", day: 12, ve: bachHac },
};

/** Hình của vật nhìn từ `dir`: `{duoi, tren}`, hai ô `O_VAT` có mặt ngồi ở giữa. `pha` theo radian. */
export function hinhVat(ma, dir, { bay = false, pha = 0, to = 1, ...them } = {}) {
  const o = new Khoi(NGU_VAT[ma].xoay?.[dir] ?? MAT[dir], to);
  NGU_VAT[ma].ve(o, bay ? 1 : 0, pha, them);
  return o.xong();
}

/** Tư thế người khung `f` khi ngự vật `ma`; cùng dạng với `tuTheNgoi` (có `vatBay`, không cầm kiếm). Nâng người và vật cho vừa bề dày của vật. */
export function tuTheNguVat(ma, a, f, dir) {
  const { dang, day } = NGU_VAT[ma];
  const lap = a === "bay" || a === "lo_lung";
  let p;
  if (dang === "dung") {
    const { kiemBay: k, ...q } = tuTheNguKiem(a, f, dir);
    delete q.kiem;
    const vatBay = k ? { toi: k.toi, ben: k.ben, cao: k.cao, to: k.to } : a === "dap" && f === 9 ? null : { tay: true, to: TO_TAY }; // prettier-ignore
    p = { ...q, tayKhong: true, vatBay };
  } else p = tuTheNgoi(dang, a, f, dir);
  // vật to hơn phi kiếm nhiều: lúc lượn ngang tầm chân phải ở xa và nhỏ hơn, và người bật lên ngay khi vật trườn tới, không để vật mọc xuyên qua chân
  if ((a === "cat_canh" && f === 3) || (a === "dap" && f === 5)) p.vatBay = { ...p.vatBay, toi: 21, ben: 4, to: 0.6 }; // prettier-ignore
  if (a === "cat_canh" && f === 4) {
    p.vatBay = { ...p.vatBay, to: 0.85 };
    p.doi = { ...p.doi, cao: day + 3 };
  }
  const v = p.vatBay;
  if (!v || v.tay || lap || dang === "cuoi") return p;
  // dưới đất mặt vật đã cao `day`; lên tới độ cao bay thì hết nâng
  const nang = (c) => (c >= 24 ? c : day + (max(0, c - 3) * (24 - day)) / 21);
  const cao = round(v.toi > 5 ? max(v.cao, day * v.to) : nang(v.cao));
  const tren = a === "cat_canh" ? f >= 5 : f <= 4; // chân đã rời đất
  if (tren) p.doi = { ...p.doi, cao: p.doi.cao + cao - v.cao };
  p.vatBay = { ...v, cao };
  return p;
}
/** Hạc xếp cánh nằm phục dưới đất, sải dần khi cất cánh. */
export function dangHac(a, f) {
  if (a === "cat_canh") return { xep: f < 7 ? 1 : kep((10 - f) / 4), nam: f < 9 };
  if (a === "dap") return { xep: kep((f - 1) / 2), nam: f > 1 };
  return {};
}
