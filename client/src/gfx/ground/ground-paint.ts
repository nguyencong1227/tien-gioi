/**
 * Nền bản đồ TỰ NHIÊN (QUYET_DINH_M3 mục 100 điểm 2): thay lối ghép ô vuông bo góc bằng cách tính màu TỪNG ĐIỂM ẢNH theo toạ độ bản đồ. Hàm thuần, tất định theo (bản đồ, seed), không đụng Phaser.
 *
 *  - Ranh giới: mỗi loại nền là một trường trơn (B-spline bậc hai của ô có / không, tổng các loại luôn = 1), lấy mẫu ở toạ độ đã XÊ DỊCH bằng nhiễu hai tầng nên bờ nước, mép đường uốn lượn, rộng
 *    hẹp thay đổi, không còn thấy lưới ô. Biên lệch khỏi ô logic tối đa khoảng nửa ô; VA CHẠM KHÔNG ĐỔI (vẫn theo ô logic của `shared`).
 *  - Chuyển tiếp có lớp: cỏ thưa dần sang đất, đất / cát ẩm sát nước, bờ nông sang sâu, sỏi ở mép, đá lát mòn vỡ có rêu ở kẽ.
 *  - Nền không lặp hoạ tiết: mảng đậm nhạt lớn (hàng chục ô) + khóm cỏ / sỏi rải theo băm toạ độ.
 *
 * Cảnh vẽ theo MẢNH (`GroundPainter.paint`), mỗi mảnh `GROUND_CHUNK` điểm ảnh; hai mảnh kề nhau khớp tuyệt đối vì mọi thứ chỉ phụ thuộc toạ độ bản đồ.
 */
import { mirror } from "./ground-mirror";
import { TILE, TILE_CODE as T } from "./ground-tile";
import type { GroundPalette } from "./ground-palette";

/** Cạnh một mảnh nền (px thế giới, 1 điểm ảnh = 1 px thế giới). */
export const GROUND_CHUNK = 256;
/** Lề vẽ dư quanh mảnh: khóm cỏ / sỏi có gốc ngoài mảnh vẫn thò được vào trong. */
export const GROUND_PAD = 12;
const PAD = GROUND_PAD;
/** Bước lưới của các nhiễu tần số thấp (px), nội suy tuyến tính ở giữa. */
const STEP = 4;

export enum Mat {
  Grass = 0,
  Dirt = 1,
  Sand = 2,
  Stone = 3,
  Water = 4,
}

const matOf = (t: number): Mat =>
  t === T.Dirt
    ? Mat.Dirt
    : t === T.Sand
      ? Mat.Sand
      : t === T.Stone
        ? Mat.Stone
        : t === T.Water
          ? Mat.Water
          : Mat.Grass;

/** Băm nguyên 32 bit của (x, y, k). */
export function hash(x: number, y: number, k: number): number {
  let h = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(k, 1274126177);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  h = Math.imul(h ^ (h >>> 16), 2246822519);
  return (h ^ (h >>> 13)) >>> 0;
}
export const h01 = (x: number, y: number, k: number) => hash(x, y, k) / 4294967296;

/** Nhiễu giá trị trơn 0..1, bước sóng 1 đơn vị. */
export function noise(x: number, y: number, k: number): number {
  const xi = Math.floor(x);
  const yi = Math.floor(y);
  let fx = x - xi;
  let fy = y - yi;
  fx = fx * fx * (3 - 2 * fx);
  fy = fy * fy * (3 - 2 * fy);
  const a = h01(xi, yi, k);
  const b = h01(xi + 1, yi, k);
  const c = h01(xi, yi + 1, k);
  const d = h01(xi + 1, yi + 1, k);
  return a + (b - a) * fx + (c - a + (a - b - c + d) * fx) * fy;
}
/** Hai tầng nhiễu, -1..1. */
const fbm = (x: number, y: number, k: number) =>
  (noise(x, y, k) * 0.66 + noise(x * 2.13 + 7.7, y * 2.13 + 3.1, k + 1) * 0.34) * 2 - 1;

const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);
const smooth = (a: number, b: number, v: number) => {
  const t = clamp01((v - a) / (b - a));
  return t * t * (3 - 2 * t);
};

/** Phần cộng vào trường `s` (0..1) của cát / đá lát để uốn mép theo nhiễu `n`. */
const bend = (s: number, n: number) => s * Math.max(-0.5, n * (1 - s) ** 2);

/** Cạnh bảng nhiễu mịn lát kín (dùng thẳng theo điểm ảnh, rẻ). */
const FINE = 256;
/** Bảng nhiễu mịn đã làm mềm 3 x 3, -1..1 (hạt cỡ 2 px). */
function fineTable(seed: number): Float32Array {
  const raw = new Float32Array(FINE * FINE);
  for (let i = 0; i < raw.length; i++) raw[i] = h01(i & 255, i >> 8, seed);
  const out = new Float32Array(FINE * FINE);
  for (let y = 0; y < FINE; y++)
    for (let x = 0; x < FINE; x++) {
      let s = 0;
      for (let j = -1; j <= 1; j++)
        for (let i = -1; i <= 1; i++)
          s += raw[((y + j) & 255) * FINE + ((x + i) & 255)]! * (i && j ? 1 : i || j ? 2 : 4);
      out[y * FINE + x] = Math.max(-1, Math.min(1, (s / 16 - 0.5) * 4.2));
    }
  return out;
}

type Rgb = readonly [number, number, number];
const rgb = (c: number): Rgb => [(c >> 16) & 255, (c >> 8) & 255, c & 255];

/** Các nhiễu tần số thấp tính trên lưới `STEP`. */
const LOW = 7;

interface LowFields {
  f: Float32Array;
  n: number;
  gx: number;
  gy: number;
}

/** Việc vẽ một mảnh nền, chia lát. */
export interface GroundJob {
  step(over: () => boolean): boolean;
  /** Loại nền từng điểm ảnh, vùng (`size` + 2 x `GROUND_PAD`)²; chỉ đủ sau khi `step` trả `true`. */
  readonly mats: Uint8Array;
}

export class GroundPainter {
  private readonly mat: Uint8Array;
  private readonly rock: Uint8Array;
  /** Khoảng cách (ô) tới bờ: dương trong nước, âm trên cạn, kẹp -3..6. */
  private readonly depth: Float32Array;
  /** Cờ theo ô, xét vòng 5 x 5: 1 = có loại nền khác (cần tính ranh giới), 2 = có đá, 4 = có đường. */
  private readonly mixed: Uint8Array;
  /** Phần bù cho ô nước của vũng 1-2 ô (`puddles`), 0 ở mọi ô khác. */
  private readonly puddle: Float32Array;
  private readonly fine: Float32Array;
  private readonly seed: number;

  constructor(
    tiles: ArrayLike<number>,
    readonly w: number,
    readonly h: number,
    seed: number,
    private readonly pal: GroundPalette,
  ) {
    const n = w * h;
    this.seed = seed & 0xffff;
    this.mat = new Uint8Array(n);
    this.rock = new Uint8Array(n);
    for (let i = 0; i < n; i++) {
      this.mat[i] = matOf(tiles[i]!);
      this.rock[i] = tiles[i] === T.Rock ? 1 : 0;
    }
    this.depth = this.shoreDistance();
    this.puddle = this.puddles();
    this.mixed = new Uint8Array(n);
    for (let y = 0; y < h; y++)
      for (let x = 0; x < w; x++) {
        const m = this.at(x, y);
        let mix = 0;
        for (let j = -2; j <= 2; j++)
          for (let i = -2; i <= 2; i++) {
            const o = this.at(x + i, y + j);
            if (o !== m) mix |= 1;
            if (o === Mat.Dirt) mix |= 4;
            if (this.rock[mirror(y + j, h) * w + mirror(x + i, w)]) mix |= 2;
          }
        this.mixed[y * w + x] = mix;
      }
    this.fine = fineTable(this.seed + 91);
  }

  private at(x: number, y: number): Mat {
    return this.mat[mirror(y, this.h) * this.w + mirror(x, this.w)]!;
  }

  /**
   * Vũng nước chỉ 1-2 ô (#3910): làm mượt B-spline ăn gần hết vũng, còn một đốm mờ giữa chỗ vẫn chặn đường. Bù trọng số để mép nước ra lại cỡ ô thật.
   * Vũng từ 3 ô trở lên tự đủ rộng nên không đụng.
   */
  private puddles(): Float32Array {
    const { w, h, mat } = this;
    const out = new Float32Array(w * h);
    const wetBy = (i: number): number[] => {
      const x = i % w;
      const list = [x > 0 ? i - 1 : -1, x < w - 1 ? i + 1 : -1, i - w, i + w];
      return list.filter((j) => j >= 0 && j < w * h && mat[j] === Mat.Water);
    };
    for (let i = 0; i < out.length; i++) {
      if (mat[i] !== Mat.Water) continue;
      const near = wetBy(i);
      if (near.length === 0) out[i] = 0.5;
      else if (near.length === 1 && wetBy(near[0]!).length === 1) out[i] = 0.25;
    }
    return out;
  }

  /** Khoảng cách tới bờ bằng loang hai chiều (chamfer), đủ mịn sau khi nội suy B-spline. */
  private shoreDistance(): Float32Array {
    const { w, h } = this;
    const run = (inside: (m: number) => boolean) => {
      const d = new Float32Array(w * h);
      for (let i = 0; i < d.length; i++) d[i] = inside(this.mat[i]!) ? 99 : 0;
      const relax = (x: number, y: number, dx: number, dy: number, c: number) => {
        const nx = x + dx;
        const ny = y + dy;
        if (nx < 0 || ny < 0 || nx >= w || ny >= h) return;
        const v = d[ny * w + nx]! + c;
        if (v < d[y * w + x]!) d[y * w + x] = v;
      };
      for (let y = 0; y < h; y++)
        for (let x = 0; x < w; x++) {
          relax(x, y, -1, 0, 1);
          relax(x, y, 0, -1, 1);
          relax(x, y, -1, -1, 1.41);
          relax(x, y, 1, -1, 1.41);
        }
      for (let y = h - 1; y >= 0; y--)
        for (let x = w - 1; x >= 0; x--) {
          relax(x, y, 1, 0, 1);
          relax(x, y, 0, 1, 1);
          relax(x, y, 1, 1, 1.41);
          relax(x, y, -1, 1, 1.41);
        }
      return d;
    };
    const wet = run((m) => m === Mat.Water);
    const dry = run((m) => m !== Mat.Water);
    const out = new Float32Array(w * h);
    for (let i = 0; i < out.length; i++)
      out[i] = wet[i]! > 0 ? Math.min(6, wet[i]! - 0.5) : -Math.min(3, dry[i]! - 0.5);
    return out;
  }

  /** Vẽ trọn vùng `size` x `size` px từ góc (ox, oy) của thế giới vào `out` (RGBA). Ngoài bản đồ thì kéo dài ô mép. */
  paint(ox: number, oy: number, size: number, out: Uint8ClampedArray): void {
    this.begin(ox, oy, size, out).step(() => false);
  }

  /** Như `paint` nhưng làm từng lát: `step(hết giờ?)` trả `true` khi mảnh xong. Cảnh gọi mỗi khung vài ms nên không giật. */
  begin(ox: number, oy: number, size: number, out: Uint8ClampedArray): GroundJob {
    const S = size + PAD * 2;
    const x0 = ox - PAD;
    const y0 = oy - PAD;
    const img = new Float32Array(S * S * 3);
    const mats = new Uint8Array(S * S);
    const low = this.lowFields(x0, y0, S);
    let lowRow = 0;
    let row = 0;
    const step = (over: () => boolean): boolean => {
      while (lowRow < low.n) {
        this.lowRow(low, lowRow++);
        if (over()) return false;
      }
      while (row < S) {
        const to = Math.min(S, row + 8);
        this.base(x0, y0, S, img, mats, low, row, to);
        row = to;
        if (over()) return false;
      }
      this.stamps(x0, y0, S, img, mats);
      for (let y = 0; y < size; y++) {
        let s = ((y + PAD) * S + PAD) * 3;
        let d = y * size * 4;
        for (let x = 0; x < size; x++, s += 3, d += 4) {
          out[d] = img[s]!;
          out[d + 1] = img[s + 1]!;
          out[d + 2] = img[s + 2]!;
          out[d + 3] = 255;
        }
      }
      return true;
    };
    return { step, mats };
  }

  /** Loại nền ĐƯỢC VẼ ở từng điểm ảnh của vùng (test đo độ lệch giữa hình và ô logic). */
  materials(ox: number, oy: number, size: number): Uint8Array {
    const low = this.lowFields(ox, oy, size);
    for (let j = 0; j < low.n; j++) this.lowRow(low, j);
    const mats = new Uint8Array(size * size);
    this.base(ox, oy, size, new Float32Array(size * size * 3), mats, low, 0, size);
    return mats.map((m) => m & 7);
  }

  /** Các nhiễu tần số thấp của vùng, trên lưới `STEP` neo theo thế giới (để hai mảnh kề nhau khớp). */
  private lowFields(x0: number, y0: number, S: number): LowFields {
    const gx = Math.floor(x0 / STEP);
    const gy = Math.floor(y0 / STEP);
    const n = Math.ceil(S / STEP) + 2;
    return { f: new Float32Array(n * n * LOW), n, gx, gy };
  }

  private lowRow({ f, n, gx, gy }: LowFields, j: number): void {
    const k = this.seed;
    for (let i = 0; i < n; i++) {
      const u = ((gx + i) * STEP) / TILE;
      const v = ((gy + j) * STEP) / TILE;
      const o = (j * n + i) * LOW;
      // xê dịch chung: sóng dài (~4 ô) + sóng ngắn (~1 ô)
      f[o] = fbm(u / 3.7, v / 3.7, k + 1) * 0.42 + fbm(u / 0.9, v / 0.9, k + 3) * 0.16;
      f[o + 1] = fbm(u / 3.7, v / 3.7, k + 5) * 0.42 + fbm(u / 0.9, v / 0.9, k + 7) * 0.16;
      f[o + 2] = fbm(u / 2.3, v / 2.3, k + 9); // rộng / hẹp
      f[o + 3] = fbm(u / 11, v / 11, k + 11); // mảng lớn
      f[o + 4] = fbm(u / 2.9, v / 2.9, k + 13); // mảng vừa
      f[o + 5] = fbm(u / 0.55, v / 0.55, k + 15); // mảng nhỏ
      f[o + 6] = fbm(u / 6.1, v / 6.1, k + 17) * 0.5; // đường mòn tự lượn thêm
    }
  }

  private base(
    x0: number,
    y0: number,
    S: number,
    img: Float32Array,
    mats: Uint8Array,
    low: LowFields,
    from: number,
    to: number,
  ): void {
    const { f, n, gx, gy } = low;
    const { w, h, mat, rock, depth, fine, puddle } = this;
    const L = new Float32Array(LOW);
    const wt = new Float32Array(5);
    const P = this.pal;
    const top = P.ground ?? "co";
    const ice = P.ice === true;
    const cG = rgb(P.grass.base);
    const cGd = rgb(P.grass.dark);
    const cGl = rgb(P.grass.light);
    const cGa = rgb(P.grass.alt);
    const cD = rgb(P.dirt.base);
    const cDd = rgb(P.dirt.dark);
    const cDl = rgb(P.dirt.light);
    const cS = rgb(P.sand.base);
    const cSd = rgb(P.sand.dark);
    const cSl = rgb(P.sand.light);
    const cR = rgb(P.stone.base);
    const cRd = rgb(P.stone.dark);
    const cRl = rgb(P.stone.light);
    const cW = rgb(P.water.base);
    const cWs = rgb(P.water.shallow);
    const cWd = rgb(P.water.deep);
    const cWf = rgb(P.water.foam);
    let r = 0;
    let g = 0;
    let b = 0;
    const set = (c: Rgb) => {
      r = c[0];
      g = c[1];
      b = c[2];
    };
    const mix = (c: Rgb, t: number) => {
      r += (c[0] - r) * t;
      g += (c[1] - g) * t;
      b += (c[2] - b) * t;
    };
    for (let py = from; py < to; py++) {
      const Y = y0 + py;
      const v = (Y + 0.5) / TILE;
      const gyf = Y / STEP - gy;
      const j0 = Math.floor(gyf);
      const ty = gyf - j0;
      for (let px = 0; px < S; px++) {
        const X = x0 + px;
        const u = (X + 0.5) / TILE;
        const gxf = X / STEP - gx;
        const i0 = Math.floor(gxf);
        const tx = gxf - i0;
        const a = (j0 * n + i0) * LOW;
        const c = a + n * LOW;
        for (let q = 0; q < LOW; q++) {
          const top = f[a + q]! + (f[a + LOW + q]! - f[a + q]!) * tx;
          const bot = f[c + q]! + (f[c + LOW + q]! - f[c + q]!) * tx;
          L[q] = top + (bot - top) * ty;
        }
        const f1 = fine[((Y & 255) << 8) | (X & 255)]!;
        const f2 = fine[(((Y >> 1) & 255) << 8) | ((X >> 1) & 255)]!;
        const cxT = mirror(Math.floor(u), w);
        const cyT = mirror(Math.floor(v), h);
        let kind: Mat = mat[cyT * w + cxT]!;
        let m = 1; // cách ranh giới, tính theo trường (1 ~ một nửa ô)
        let near: Mat = kind; // loại kề bên
        let shore = kind === Mat.Water ? -9 : 9; // cách mép nước (ô): dương = trên cạn, âm = dưới nước
        let rk = 0;
        // --- trường các loại nền tại toạ độ đã xê dịch
        const su = u + L[0]!;
        const sv = v + L[1]!;
        const bx = Math.floor(su);
        const by = Math.floor(sv);
        const fx = su - bx;
        const fy = sv - by;
        const wx0 = 0.5 * (1 - fx) * (1 - fx);
        const wx2 = 0.5 * fx * fx;
        const wx1 = 1 - wx0 - wx2;
        const wy0 = 0.5 * (1 - fy) * (1 - fy);
        const wy2 = 0.5 * fy * fy;
        const wy1 = 1 - wy0 - wy2;
        const flags = this.mixed[cyT * w + cxT]!;
        const isMixed = (flags & 1) !== 0;
        const big = L[3]!;
        const mid = L[4]!;
        const small = L[5]!;
        let dep = 0;
        let pud = 0;
        wt.fill(0);
        if (flags !== 0 || kind === Mat.Water)
          for (let j = 0; j < 3; j++) {
            const wy = j === 0 ? wy0 : j === 1 ? wy1 : wy2;
            const yy = mirror(by + j - 1, h);
            for (let i = 0; i < 3; i++) {
              const xx = mirror(bx + i - 1, w);
              const id = yy * w + xx;
              const ww = wy * (i === 0 ? wx0 : i === 1 ? wx1 : wx2);
              wt[mat[id]!]! += ww;
              dep += depth[id]! * ww;
              // đất quanh tảng đá chỉ có trong bản đồ: ngoài biên đá đứng chỗ khác (`ngoai-bien.ts`)
              if (xx === bx + i - 1 && yy === by + j - 1) rk += rock[id]! * ww;
              pud += puddle[id]! * ww;
            }
          }
        if (isMixed) {
          // mép nước: thêm rộng hẹp + răng nhỏ
          const wet = wt[Mat.Water]! + pud - 0.5 + L[2]! * 0.13 + L[5]! * 0.085 + f2 * 0.02;
          shore = -wet;
          if (wet > 0) {
            kind = Mat.Water;
            m = wet * 2;
          } else {
            // đường mòn tự lượn thêm một chút so với các nền khác
            let dirt = wt[Mat.Dirt]!;
            if ((flags & 4) !== 0) {
              const du = su + L[6]! * 1.5;
              const dv = sv - L[6]! * 1.5;
              dirt = Math.max(this.spline(du, dv, Mat.Dirt), dirt * 0.55);
            }
            const jag = f2 * 0.05 + f1 * 0.035;
            const vG = wt[Mat.Grass]!;
            const vD = dirt + L[2]! * 0.13 + jag;
            // răng của cát và đá lát phải KHÁC của đường: cộng cùng `jag` thì đường / cát / đá so với nhau bị triệt tiêu, mép trơn như cắt (#3970)
            // `wob` uốn dáng mép cho hết cung tròn: chỉ tác dụng ngay tại mép, và bớt không quá nửa phần sẵn có (bớt nữa thì dải hẹp bị đứt, mép cát lẫn vụn đất)
            const s = wt[Mat.Sand]!;
            const t = wt[Mat.Stone]!;
            const wob = mid * 4.4 + small * 5.2;
            const vS = s + wt[Mat.Water]! * 0.6 - L[2]! * 0.1 + small * 0.06 - jag + bend(s, -wob);
            const vR = t + small * 0.07 + f1 * 0.06 - f2 * 0.03 + bend(t, wob);
            let best = vG;
            let second = -9;
            kind = Mat.Grass;
            near = Mat.Grass;
            if (vD > best) {
              second = best;
              near = kind;
              best = vD;
              kind = Mat.Dirt;
            } else if (vD > second) {
              second = vD;
              near = Mat.Dirt;
            }
            if (vS > best) {
              second = best;
              near = kind;
              best = vS;
              kind = Mat.Sand;
            } else if (vS > second) {
              second = vS;
              near = Mat.Sand;
            }
            if (vR > best) {
              second = best;
              near = kind;
              best = vR;
              kind = Mat.Stone;
            } else if (vR > second) {
              second = vR;
              near = Mat.Stone;
            }
            m = best - second;
          }
        }
        // --- màu
        if (kind === Mat.Water) {
          // độ sâu: sát bờ theo chính đường bờ đã uốn, ra xa theo khoảng cách tới bờ
          let d = dep;
          if (isMixed) {
            const t = smooth(0.18, 0.5, -shore);
            d = -shore * 2.4 * (1 - t) + Math.max(dep, 1) * t;
          }
          const dd = Math.max(
            0,
            d * (1 + mid * 0.45) + (small * 0.14 + mid * 0.2) * clamp01(d * 2),
          );
          set(cWs);
          mix(cW, smooth(0.25, 1.35, dd));
          mix(cWd, smooth(1.2, 4.4, dd + big * 0.9) * 0.9);
          // đáy nông: cát / bùn lộ dần qua nước trong
          const bed = 1 - smooth(0, 0.62, dd + f2 * 0.05);
          if (bed > 0) mix(cSd, bed * 0.72);
          // gợn: vệt ngang dài ngắn khác nhau
          const rip = ice
            ? 0
            : fine[(((Y + ((small * 5) | 0)) & 255) << 8) | (((X >> 3) + (Y >> 2) * 37) & 255)]! *
                0.7 +
              mid * 0.35;
          if (rip > 0.52) mix(cWs, Math.min(0.42, (rip - 0.52) * 1.3));
          else if (rip < -0.55) mix(cWd, Math.min(0.25, (-rip - 0.55) * 0.9));
          if (ice) {
            // mặt băng: vết nứt gãy khúc ở cạnh các mảng băng lớn (đứt quãng), tuyết mỏng dạt thành vệt
            const q = this.slab(X * 0.17 + small * 0.35, Y * 0.17 + mid * 0.4);
            if (q.edge < 0.11 && q.tone > 0.3) mix(cWf, 0.7);
            else if (q.edge < 0.3 && q.tone > 0.3) mix(q.lit ? cWf : cWd, 0.16);
            mix(cWf, smooth(0.2, 0.75, mid * 0.8 + small * 0.35 + f2 * 0.12) * 0.55);
            if (f1 > 0.62) mix(cWf, 0.3);
          }
          // bọt sát bờ: mảnh, đứt quãng, chỗ có chỗ không
          const foam = -shore * 32;
          const lap = mid * 0.7 + small * 0.6;
          if (foam < 1.1 + lap * 1.5) mix(cWf, clamp01(0.3 + lap * 0.5));
          else if (lap > 0.12 && Math.abs(foam - 5 - small * 4 - mid * 3) < 0.6)
            mix(cWf, Math.min(0.34, lap * 0.7));
        } else {
          if (kind === Mat.Grass) {
            set(cG);
            const t = big * 0.75 + mid * 0.5 + small * 0.22;
            if (t > 0) mix(cGl, Math.min(0.62, t * 0.62));
            else mix(cGd, Math.min(0.7, -t * 0.72));
            mix(cGa, smooth(0.05, 0.75, mid * 0.7 - big * 0.55 + small * 0.2) * 0.55);
            const e = f1 * 0.6 + f2 * 0.6;
            const grain = top === "tro" ? 0.5 : 1;
            if (e > 0) mix(cGl, e * 0.2 * grain);
            else mix(cGd, -e * 0.3 * grain);
            if (top !== "co") this.topping(top, X, Y, L, f1, f2, mix, cGd, cGl);
            // cỏ thưa dần: lộ đất / cát theo hạt nhiễu khi gần mép
            if (near !== Mat.Grass && m < 0.62) {
              const under = near === Mat.Sand ? cS : cDd;
              const bare = (0.62 - m) * 1.25 + f2 * 0.5 + small * 0.3 + mid * 0.15;
              if (bare > 0.3) mix(under, Math.min(0.82, (bare - 0.3) * 1.5));
            }
          } else if (kind === Mat.Dirt) {
            set(cD);
            const t = mid * 0.6 + small * 0.5 + big * 0.3;
            if (t > 0) mix(cDl, Math.min(0.6, t * 0.6));
            else mix(cDd, Math.min(0.6, -t * 0.6));
            // giữa lối đi bị giẫm nhẵn, sáng hơn
            mix(cDl, smooth(0.35, 0.9, m) * 0.28);
            if (f1 > 0.35) mix(cDl, (f1 - 0.35) * 0.45);
            else if (f1 < -0.3) mix(cDd, (-f1 - 0.3) * 0.6);
            if (near === Mat.Grass && m < 0.3) mix(cDd, (0.3 - m) * 1.5);
            // cát vương lên mép đường, thưa dần
            else if (near === Mat.Sand && m < 0.4)
              mix(cS, clamp01((0.4 - m) * 1.4 + f2 * 0.5 - 0.1));
          } else if (kind === Mat.Sand) {
            set(cS);
            const t = mid * 0.55 + small * 0.4 + big * 0.4;
            if (t > 0) mix(cSl, Math.min(0.6, t * 0.7));
            else mix(cSd, Math.min(0.5, -t * 0.6));
            // gợn cát thoai thoải
            const wv = Math.sin((Y + mid * 26 + small * 9 + X * 0.18) * 0.62);
            if (wv > 0.55) mix(cSd, (wv - 0.55) * 0.42 * clamp01(0.6 + big));
            if (f1 > 0.4) mix(cSl, (f1 - 0.4) * 0.6);
            else if (f1 < -0.42) mix(cSd, (-f1 - 0.42) * 0.8);
          } else {
            // đá lát cũ: viên không đều (ô Voronoi méo), kẽ mọc rêu, mép vỡ
            const q = this.slab(X + small * 2.2, Y + mid * 2.2);
            const gone = q.id < 0.09 + (m < 0.45 ? (0.45 - m) * 1.5 : 0) + Math.max(0, -mid) * 0.12;
            if (gone) {
              set(cD);
              mix(cDd, 0.25 + f2 * 0.25);
              mix(cGd, clamp01(0.35 + small * 0.6 + f1 * 0.3));
            } else if (q.edge < 1.25 + f2 * 0.5) {
              set(cRd);
              mix(cGd, clamp01(0.25 + mid * 0.6 + small * 0.4));
            } else {
              set(cR);
              const tone = q.tone * 1.5 - 0.75 + small * 0.25;
              if (tone > 0) mix(cRl, Math.min(0.65, tone * 0.7));
              else mix(cRd, Math.min(0.4, -tone * 0.45));
              if (q.edge < 2.6) mix(q.lit ? cRl : cRd, 0.35);
              if (f1 < -0.45) mix(cRd, 0.3);
              mix(cGd, smooth(0.25, 0.8, mid * 0.7 + small * 0.5 + f2 * 0.2) * 0.45);
            }
          }
          // chân núi đá: nền sỏi xám dần
          if (rk > 0.04 && kind !== Mat.Stone) {
            const k = smooth(0.1, 0.85, rk + small * 0.2 + mid * 0.2 + f2 * 0.16);
            mix(cDd, k * 0.55);
            mix(cR, k * 0.3 + (f1 > 0.3 ? k * 0.15 : 0));
          }
          // ẩm sát nước
          if (shore < 0.5) {
            const damp = 1 - smooth(0.02, 0.36, shore + small * 0.05 + mid * 0.06);
            const s = 1 - damp * 0.27;
            r *= s;
            g *= s * (1 + damp * 0.02);
            b *= s * (1 + damp * 0.05);
          }
        }
        const o = (py * S + px) * 3;
        img[o] = r;
        img[o + 1] = g;
        img[o + 2] = b;
        // loại + "gần mép" cho lớp rải vật nhỏ
        mats[py * S + px] =
          kind |
          (m < 0.4 && near !== kind ? 8 : 0) |
          (shore < 0.3 && kind !== Mat.Water ? 16 : 0) |
          (rk > 0.3 ? 32 : 0) |
          (kind === Mat.Water && dep < 1.2 ? 64 : 0);
      }
    }
  }

  /** Vân riêng của mặt nền không phải cỏ (tuyết, cồn cát, đất nứt, tro), tô chồng lên mảng đậm nhạt chung. */
  private topping(
    top: string,
    X: number,
    Y: number,
    L: Float32Array,
    f1: number,
    f2: number,
    mix: (c: Rgb, t: number) => void,
    dark: Rgb,
    light: Rgb,
  ): void {
    const mid = L[4]!;
    const small = L[5]!;
    if (top === "tuyet" || top === "cat") {
      // gờ gió: sóng dài uốn theo nhiễu, sườn khuất tối, sống gờ sáng; chỗ rõ chỗ lặng
      const len = top === "tuyet" ? 0.115 : 0.3;
      const w = (Y + X * 0.22 + mid * 34 + L[2]! * 20 + small * 3) * len;
      const s = Math.sin(w);
      let amp = clamp01(0.35 + L[3]! * 0.9 + mid * 0.3);
      // cát: gợn nhỏ hiện thành từng đám giữa mặt cát phẳng, mờ hơn tuyết
      if (top === "cat") amp *= clamp01(0.25 + L[2]! * 1.1 + small * 0.7) * 0.8;
      if (s > 0.55) mix(light, (s - 0.55) * 1.5 * amp);
      else if (s < -0.35) mix(dark, (-s - 0.35) * 0.55 * amp);
      if (top === "tuyet" && f1 > 0.66 && f2 > 0.62) mix(light, 0.9); // tinh thể lấp lánh
    } else if (top === "nut") {
      const q = this.slab(X * 0.62 + small * 3, Y * 0.62 + mid * 5);
      if (q.edge < 0.5 + f2 * 0.4 && mid + small * 0.4 > -0.25) mix(dark, 0.75);
      else if (q.edge < 1.3 && q.lit) mix(light, 0.22);
    } else {
      // tro: vệt tro dạt mềm theo gió, lấm tấm vụn sắt thưa, chỗ cháy sẫm
      const drift = Math.sin((Y * 0.8 - X * 0.35 + mid * 40 + small * 8) * 0.11);
      if (drift > 0.3) mix(light, (drift - 0.3) * 0.34 * clamp01(0.5 + L[2]!));
      mix(dark, smooth(0.15, 0.8, -mid * 0.8 + small * 0.3) * 0.4);
      if (f1 < -0.72 && f2 < 0) mix(dark, 0.55);
      else if (f1 > 0.8 && f2 > 0.3) mix(light, 0.7);
    }
  }

  /** Trọng số B-spline của MỘT loại nền tại (u, v) ô. */
  private spline(u: number, v: number, want: Mat): number {
    const bx = Math.floor(u);
    const by = Math.floor(v);
    const fx = u - bx;
    const fy = v - by;
    let s = 0;
    for (let j = 0; j < 3; j++) {
      const wy = j === 0 ? 0.5 * (1 - fy) * (1 - fy) : j === 2 ? 0.5 * fy * fy : 0.5 + fy - fy * fy;
      for (let i = 0; i < 3; i++) {
        if (this.at(bx + i - 1, by + j - 1) !== want) continue;
        s +=
          wy * (i === 0 ? 0.5 * (1 - fx) * (1 - fx) : i === 2 ? 0.5 * fx * fx : 0.5 + fx - fx * fx);
      }
    }
    return s;
  }

  private readonly slabOut = { id: 0, tone: 0, edge: 0, lit: false };
  /** Viên đá chứa điểm (X, Y): băm của viên, cách kẽ gần nhất (px), mép sáng (trên trái) hay tối. */
  private slab(X: number, Y: number) {
    const CW = 17;
    const CH = 13;
    const cy = Math.floor(Y / CH);
    let d1 = 1e9;
    let d2 = 1e9;
    let ax = 0;
    let ay = 0;
    let bx = 0;
    let by = 0;
    let id = 0;
    let tone = 0;
    for (let j = cy - 1; j <= cy + 1; j++) {
      const off = (j & 1) * CW * 0.5;
      const cx = Math.floor((X - off) / CW);
      for (let i = cx - 1; i <= cx + 1; i++) {
        const h1 = hash(i, j, this.seed + 21);
        const qx = (i + 0.5 + ((h1 & 255) / 255 - 0.5) * 0.62) * CW + off;
        const qy = (j + 0.5 + (((h1 >> 8) & 255) / 255 - 0.5) * 0.55) * CH;
        const dx = X - qx;
        const dy = (Y - qy) * 1.2;
        const d = dx * dx + dy * dy;
        if (d < d1) {
          d2 = d1;
          bx = ax;
          by = ay;
          d1 = d;
          ax = qx;
          ay = qy;
          id = ((h1 >> 16) & 255) / 255;
          tone = (h1 >>> 24) / 255;
        } else if (d < d2) {
          d2 = d;
          bx = qx;
          by = qy;
        }
      }
    }
    const len = Math.hypot(bx - ax, (by - ay) * 1.2) || 1;
    const o = this.slabOut;
    o.edge = (d2 - d1) / (2 * len);
    o.id = id;
    o.tone = tone;
    o.lit = by - ay + (bx - ax) * 0.6 < 0;
    return o;
  }

  /** Rải khóm cỏ, sỏi, lá: mỗi ô lưới nhỏ tối đa một vật, gốc theo băm toạ độ (hai mảnh kề nhau thấy cùng một vật). */
  private stamps(x0: number, y0: number, S: number, img: Float32Array, mats: Uint8Array): void {
    const C = 9;
    const P = this.pal;
    const k = this.seed + 40;
    const put = (x: number, y: number, c: Rgb, t: number) => {
      if (x < 0 || y < 0 || x >= S || y >= S) return;
      const o = (y * S + x) * 3;
      img[o]! += (c[0] - img[o]!) * t;
      img[o + 1]! += (c[1] - img[o + 1]!) * t;
      img[o + 2]! += (c[2] - img[o + 2]!) * t;
    };
    const cBd = rgb(P.grass.blade);
    const cBl = rgb(P.grass.tip);
    const cGd = rgb(P.grass.dark);
    const cFl = P.grass.specks.map(rgb);
    const cSt = rgb(P.pebble.base);
    const cStl = rgb(P.pebble.light);
    const cStd = rgb(P.pebble.dark);
    const gy0 = Math.floor(y0 / C);
    const gx0 = Math.floor(x0 / C);
    const gn = Math.ceil(S / C) + 1;
    for (let j = 0; j < gn; j++)
      for (let i = 0; i < gn; i++) {
        const gx = gx0 + i;
        const gy = gy0 + j;
        const h1 = hash(gx, gy, k);
        const px = gx * C + (h1 % C) - x0;
        const py = gy * C + ((h1 >> 6) % C) - y0;
        if (px < 0 || py < 0 || px >= S || py >= S) continue;
        const mm = mats[py * S + px]!;
        const kind = mm & 7;
        const roll = ((h1 >> 12) & 1023) / 1023;
        const h2 = hash(gx, gy, k + 1);
        const edge = (mm & 8) !== 0;
        const wetSide = (mm & 16) !== 0;
        const rocky = (mm & 32) !== 0;
        // mảng cỏ rậm / thưa cỡ vài ô, để khóm cỏ không rải đều như gieo lưới
        const lush = noise((gx * C) / 90, (gy * C) / 90, k + 2);
        if (kind === Mat.Grass && !rocky) {
          const p = P.grass.density * (0.2 + lush * 1.25) + (edge ? 0.25 : 0);
          if (roll < p) {
            const blades = 3 + (h2 % 4);
            const tall = 3 + ((h2 >> 3) % 3) + (edge ? 1 : 0);
            for (let q = 0; q < blades; q++) {
              const hx = px + q * 2 - blades + ((h2 >> (6 + q)) & 1);
              const len = tall - Math.abs(q - (blades >> 1)) + ((h2 >> (12 + q)) & 1);
              const lean = (q - blades / 2) * 0.32 + P.grass.lean;
              for (let e = 0; e < len; e++)
                put(
                  Math.round(hx + lean * e),
                  py - e,
                  e >= len - 1 ? cBl : cBd,
                  e >= len - 1 ? 0.62 : 0.55,
                );
            }
            for (let q = -2; q <= 2; q++) put(px + q, py + 1, cGd, 0.4);
          } else if (roll > 0.985 && cFl.length > 0 && lush > 0.45) {
            const c = cFl[h2 % cFl.length]!;
            put(px, py, c, 0.85);
            put(px + 1, py, c, 0.7);
            put(px, py - 1, c, 0.7);
            put(px, py + 1, cGd, 0.5);
          }
        }
        // sỏi: nhiều ở chân núi, mép nước; thưa trên đường
        const pPeb = rocky
          ? 0.42
          : wetSide
            ? 0.3
            : kind === Mat.Dirt
              ? edge
                ? 0.2
                : 0.08
              : kind === Mat.Sand
                ? 0.05
                : kind === Mat.Water && (mm & 64) !== 0
                  ? 0.03
                  : 0;
        if (roll > 1 - pPeb && kind !== Mat.Stone) {
          const rx = 1 + (h2 % (rocky || wetSide ? 4 : 2));
          const ry = Math.max(1, rx - 1 - ((h2 >> 4) & 1));
          const under = kind === Mat.Water ? 0.45 : 0.9;
          for (let e = -ry; e <= ry + 1; e++)
            for (let q = -rx; q <= rx; q++) {
              const inb = (q * q) / (rx * rx + 0.6) + (e * e) / (ry * ry + 0.6) <= 1;
              if (inb)
                put(
                  px + q,
                  py + e,
                  e < 0 && q <= 0 ? cStl : e >= ry || q >= rx ? cStd : cSt,
                  under,
                );
              else if (
                e > 0 &&
                (q * q) / (rx * rx + 0.6) + ((e - 1) * (e - 1)) / (ry * ry + 0.6) <= 1
              )
                put(px + q, py + e, cStd, under * 0.45); // bóng
            }
        }
      }
  }
}
