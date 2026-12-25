/**
 * Nước động của nền tự nhiên (#2886): bọt sóng vỗ vào đúng bờ ĐÃ VẼ (lấy từ mặt nạ của từng mảnh nền, không theo ô) và lăn tăn ở chỗ nước sâu.
 * Một `Graphics` vẽ nét, không thêm texture. Hình thuần tuý: không đọc, không đổi va chạm.
 */
import type Phaser from "phaser";
import { Mat } from "./ground-paint";

/** Trên nền (`GROUND_DEPTH` -9.95), dưới cỏ / đá / cây (-9). */
export const WAVE_DEPTH = -9.9;
/** Nhịp vẽ lại: sóng trôi vài px mỗi giây nên không cần mỗi khung. */
export const WAVE_STEP_MS = 90;
/** Trần số nét mỗi lần vẽ, phòng bản đồ toàn hồ nhỏ. */
export const WAVE_MAX_LINES = 1800;
/** Cạnh lưới dò bờ (px). */
const CELL = 8;
/** Một đợt sóng (ms), bọt đi từ `FAR` px ngoài nước vào `NEAR` px sát bờ. */
const PERIOD = 4200;
const FAR = 15;
const NEAR = 2.5;
/** Số mức độ đậm: các nét cùng mức vẽ chung một kiểu bút. */
const LEVELS = 6;

export interface WaterMarks {
  /** Mỗi đoạn bờ 8 số: x1, y1, pháp tuyến 1 (hướng RA nước), x2, y2, pháp tuyến 2. Hai đoạn kề nhau chung đúng một đầu mút. */
  shore: Float32Array;
  /** Mỗi vệt lăn tăn 3 số: x, y, pha 0..1. */
  ripples: Float32Array;
}

const hash = (x: number, y: number) => {
  let h = Math.imul(x, 374761393) ^ Math.imul(y, 668265263);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
};

/**
 * Dò bờ của một mảnh từ mặt nạ loại nền `mats` (cạnh `S`; điểm (`pad`, `pad`) là toạ độ thế giới (`wx`, `wy`), bội của 8) rộng `size` px. Cần `pad` >= 12.
 * Lưới neo theo thế giới nên bờ của hai mảnh kề nhau nối liền.
 */
export function waterMarks(
  mats: Uint8Array,
  S: number,
  pad: number,
  wx: number,
  wy: number,
  size: number,
): WaterMarks {
  const n = size / CELL;
  const W = n + 3; // góc lưới -1 .. n + 1
  const wet = new Float32Array(W * W);
  const R = CELL / 2;
  for (let j = 0; j < W; j++)
    for (let i = 0; i < W; i++) {
      const cx = pad + (i - 1) * CELL;
      const cy = pad + (j - 1) * CELL;
      let s = 0;
      for (let y = cy - R; y < cy + R; y++)
        for (let x = cx - R; x < cx + R; x++) if ((mats[y * S + x]! & 7) === Mat.Water) s++;
      // ngưỡng lệch nửa bậc đếm: không góc nào bằng đúng 0, bờ không đi qua góc lưới
      wet[j * W + i] = (s - 0.5) / (CELL * CELL) - 0.5;
    }
  const shore: number[] = [];
  /** Điểm cắt bờ trên cạnh từ góc a tới góc b (chỉ số trong `wet`), kèm pháp tuyến nội suy. */
  const cut = (a: number, b: number) => {
    const t = wet[a]! / (wet[a]! - wet[b]!);
    const at = (f: (k: number) => number) => f(a) + (f(b) - f(a)) * t;
    const nx = at((k) => wet[k + 1]! - wet[k - 1]!);
    const ny = at((k) => wet[k + W]! - wet[k - W]!);
    const len = Math.hypot(nx, ny) || 1;
    shore.push(
      wx + (at((k) => k % W) - 1) * CELL,
      wy + (at((k) => Math.floor(k / W)) - 1) * CELL,
      nx / len,
      ny / len,
    );
  };
  for (let j = 1; j <= n; j++)
    for (let i = 1; i <= n; i++) {
      const a = j * W + i;
      // bốn cạnh của ô theo vòng; bờ cắt hai cạnh (hoặc bốn: nối từng cặp)
      const ring: [number, number][] = [
        [a, a + 1],
        [a + 1, a + W + 1],
        [a + W, a + W + 1],
        [a, a + W],
      ];
      for (const [p, q] of ring) if (wet[p]! > 0 !== wet[q]! > 0) cut(p, q);
    }

  const ripples: number[] = [];
  const G = 32;
  for (let y = 0; y < size; y += G)
    for (let x = 0; x < size; x += G) {
      const gx = (wx + x) / G;
      const gy = (wy + y) / G;
      if (hash(gx + 7, gy) > 0.55) continue;
      const px = x + 4 + Math.floor(hash(gx, gy + 3) * (G - 8));
      const py = y + 4 + Math.floor(hash(gx + 5, gy + 9) * (G - 8));
      const dry = [-12, -6, 0, 6, 12].some(
        (d) =>
          (mats[(pad + py) * S + pad + px + d]! & 7) !== Mat.Water ||
          (mats[(pad + py + d) * S + pad + px]! & 7) !== Mat.Water,
      );
      if (!dry) ripples.push(wx + px, wy + py, hash(gx + 11, gy + 13));
    }
  return { shore: new Float32Array(shore), ripples: new Float32Array(ripples) };
}

/** Lệch pha mượt theo chỗ: sóng tới từng quãng bờ một lúc khác nhau. */
const lag = (x: number, y: number) =>
  0.45 * Math.sin(x / 91 + y / 67) + 0.35 * Math.sin(x / 47 - y / 73);

/** Bọt tại điểm bờ (x, y) lúc `t` ms, đợt `k` (0 / 1): cách bờ `d` px, độ đậm `a` 0..1 (0 lúc bắt đầu và lúc tan). */
export function foamAt(x: number, y: number, t: number, k: number): { d: number; a: number } {
  const p = t / PERIOD + lag(x, y) + k / 2;
  const c = p - Math.floor(p);
  const e = 1 - (1 - c) * (1 - c); // vào bờ thì chậm lại
  // mỗi đợt chỉ phủ vài quãng bờ
  const patch = 0.55 + 0.45 * Math.sin(x / 38 + y / 29 + (Math.floor(p) + k) * 2.4);
  return { d: FAR + (NEAR - FAR) * e, a: Math.sin(Math.PI * c) ** 0.8 * patch };
}

export class GroundWaves {
  private readonly g: Phaser.GameObjects.Graphics;
  private drawnAt = -Infinity;
  /** Số nét của lần vẽ gần nhất (test / đo). */
  lines = 0;

  constructor(
    scene: Phaser.Scene,
    private readonly foam: number,
  ) {
    this.g = scene.add.graphics().setDepth(WAVE_DEPTH);
  }

  /** Vẽ lại nếu tới nhịp. `marks`: vết nước của các mảnh trong khung nhìn `view`; nét ngoài khung thì bỏ. */
  draw(
    now: number,
    view: { x: number; y: number; width: number; height: number },
    marks: () => Iterable<WaterMarks>,
  ): void {
    if (now - this.drawnAt < WAVE_STEP_MS && now >= this.drawnAt) return;
    this.drawnAt = now;
    const by: number[][] = Array.from({ length: LEVELS }, () => []);
    let left = WAVE_MAX_LINES;
    const M = 24;
    const out = (x: number, y: number) =>
      x < view.x - M ||
      y < view.y - M ||
      x > view.x + view.width + M ||
      y > view.y + view.height + M;
    const put = (a: number, x1: number, y1: number, x2: number, y2: number) => {
      const q = Math.min(LEVELS - 1, Math.floor(a * LEVELS));
      if (a < 0.08 || left <= 0) return;
      left--;
      by[q]!.push(x1, y1, x2, y2);
    };
    for (const { shore, ripples } of marks()) {
      for (let i = 0; i < shore.length; i += 8) {
        const x1 = shore[i]!;
        const y1 = shore[i + 1]!;
        if (out(x1, y1)) continue;
        const x2 = shore[i + 4]!;
        const y2 = shore[i + 5]!;
        for (let k = 0; k < 2; k++) {
          const p = foamAt(x1, y1, now, k);
          const q = foamAt(x2, y2, now, k);
          if (Math.abs(p.d - q.d) > 5) continue; // hai đầu ở hai đợt khác nhau
          put(
            ((p.a + q.a) / 2) * 0.75,
            x1 + shore[i + 2]! * p.d,
            y1 + shore[i + 3]! * p.d,
            x2 + shore[i + 6]! * q.d,
            y2 + shore[i + 7]! * q.d,
          );
        }
      }
      for (let i = 0; i < ripples.length; i += 3) {
        if (out(ripples[i]!, ripples[i + 1]!)) continue;
        const c = (now / 3600 + ripples[i + 2]!) % 1;
        const a = Math.sin(Math.PI * c) ** 2 * 0.4;
        const w = 3 + 5 * c;
        const x = ripples[i]! + c * 6 - 3;
        put(a, x - w, ripples[i + 1]!, x + w, ripples[i + 1]!);
      }
    }
    this.g.clear();
    by.forEach((v, q) => {
      if (v.length === 0) return;
      this.g.lineStyle(1.6, this.foam, (q + 0.5) / LEVELS);
      this.g.beginPath();
      for (let i = 0; i < v.length; i += 4) {
        this.g.moveTo(v[i]!, v[i + 1]!);
        this.g.lineTo(v[i + 2]!, v[i + 3]!);
      }
      this.g.strokePath();
    });
    this.lines = WAVE_MAX_LINES - left;
  }

  destroy(): void {
    this.g.destroy();
  }
}
