/**
 * Đảo bay (QUYET_DINH_M3 mục 104, 105; #2964): mặt đảo, mép, vách đá và bóng đổ. Hàm thuần, tất định theo (ô, seed), không đụng Phaser.
 *
 *  - Mặt đảo do CHÍNH `GroundPainter` vẽ bằng bảng nền của vùng: cùng chất đất với nền bên dưới, không thêm tệp ảnh.
 *  - Đảo sẽ đi lên được (mục 105): hình KHÔNG nói dối về chỗ đứng. Mọi ô đứng được nằm trọn trên mặt đảo; phần dư ra ngoài là một GỜ đá hẹp (tối đa `LIP_MAX` px) cho thấy đâu là mép.
 *  - Vách vẽ theo điểm 2 px (cùng cỡ điểm với cây, đá của cảnh quan), thuôn về đáy.
 *  - Bóng là hình RIÊNG để nơi dùng cho nó trôi theo đảo mà không phải vẽ lại mảnh nền.
 */
import { T, TILE } from "@tien-gioi/shared";
import { GroundPainter, h01, noise } from "./ground-paint";
import type { GroundPalette } from "./ground-palette";

/** Độ sâu vẽ của bóng: trên nền (-9,95) và vật phẳng (-7,9), DƯỚI hiệu ứng chiêu (-4,5) và cảnh báo đòn (-4). */
export const ISLAND_SHADOW_DEPTH = -7;
/** Gờ đá vượt ra ngoài ô đứng được nhiều nhất chừng này (px). */
export const LIP_MAX = 22;
/** Lề quanh mặt đảo (px): đủ chỗ cho gờ. */
const PAD = 32;
/** Trường mặt đảo từ mức này trở lên là mặt đảo; góc lồi của một ô đơn có trường 0,25 nên mọi ô đứng được đều phủ kín. */
const EDGE = 0.2;
/** Trường dưới mức này (và ngoài ô đứng được) là gờ đá: đủ dày để đọc được ở cỡ điện thoại, chưa chạm lưới ô nên vẫn uốn theo đảo. */
const LIP = 0.44;

const SHADOW_PAD = 12;

export interface IslandDef {
  /** Cỡ đảo (ô). */
  readonly w: number;
  readonly h: number;
  /** Ô nền theo hàng (`T.*`); `null` = không có đảo ở ô đó. */
  readonly tiles: readonly (number | null)[];
  /** Chỗ lên xuống: ô (x, y) và hướng ra ngoài; gờ ở đó mở, nền của ô chạy thông ra tới mép. */
  readonly gates?: readonly { x: number; y: number; dx: number; dy: number }[];
  /** Vách dày nhất (px). */
  readonly cliff: number;
  readonly seed: number;
}

export interface IslandArt {
  readonly w: number;
  readonly h: number;
  readonly data: Uint8ClampedArray;
  /** Toạ độ trong ảnh của góc trên-trái ô (0, 0). */
  readonly ox: number;
  readonly oy: number;
}

type Rgb = readonly [number, number, number];
const rgb = (c: number): Rgb => [(c >> 16) & 255, (c >> 8) & 255, c & 255];
const lerp = (a: Rgb, b: Rgb, t: number): Rgb => [
  a[0] + (b[0] - a[0]) * t,
  a[1] + (b[1] - a[1]) * t,
  a[2] + (b[2] - a[2]) * t,
];

/** Trường trơn (B-spline bậc hai) của một mặt nạ ô tại (u, v) tính bằng ô. */
function spline(on: (x: number, y: number) => boolean, u: number, v: number): number {
  const bx = Math.floor(u);
  const by = Math.floor(v);
  const fx = u - bx;
  const fy = v - by;
  const wx = [0.5 * (1 - fx) ** 2, 0, 0.5 * fx * fx];
  const wy = [0.5 * (1 - fy) ** 2, 0, 0.5 * fy * fy];
  wx[1] = 1 - wx[0]! - wx[2]!;
  wy[1] = 1 - wy[0]! - wy[2]!;
  let s = 0;
  for (let j = 0; j < 3; j++)
    for (let i = 0; i < 3; i++) if (on(bx + i - 1, by + j - 1)) s += wx[i]! * wy[j]!;
  return s;
}

const solid = (d: IslandDef) => (x: number, y: number) =>
  x >= 0 && y >= 0 && x < d.w && y < d.h && d.tiles[y * d.w + x] !== null;

/** Khối đá của vách: ô Worley cao hơn rộng. `gap` nhỏ = kẽ giữa hai khối, `lit` -1..1 = hướng sáng (trên-trái), `tone` 0..1 = đậm nhạt riêng từng khối. */
function rockCells(seed: number) {
  const CW = 26;
  const CH = 38;
  return (x: number, y: number) => {
    const u = x / CW + (noise(x / 11, y / 11, seed + 1) - 0.5) * 0.35;
    const v = y / CH + (noise(x / 11, y / 11, seed + 2) - 0.5) * 0.3;
    const cx = Math.floor(u);
    const cy = Math.floor(v);
    let d1 = 9;
    let d2 = 9;
    let lit = 0;
    let tone = 0;
    for (let j = -1; j <= 1; j++)
      for (let i = -1; i <= 1; i++) {
        const dx = u - (cx + i + 0.15 + 0.7 * h01(cx + i, cy + j, seed + 3));
        const dy = v - (cy + j + 0.15 + 0.7 * h01(cx + i, cy + j, seed + 4));
        const r = Math.hypot(dx, dy);
        if (r < d1) {
          d2 = d1;
          d1 = r;
          lit = -(dx * 1.1 + dy * 1.5);
          tone = h01(cx + i, cy + j, seed + 5);
        } else if (r < d2) d2 = r;
      }
    return { gap: d2 - d1, lit, tone };
  };
}

/** Mặt đảo và vách. */
export function paintIsland(d: IslandDef, pal: GroundPalette): IslandArt {
  const W = d.w * TILE + PAD * 2;
  const topH = d.h * TILE + PAD * 2;
  const H = topH + d.cliff + 8;
  const data = new Uint8ClampedArray(W * H * 4);
  const on = solid(d);
  const gates = d.gates ?? [];
  const open = (tx: number, ty: number) =>
    gates.some((g) => (g.x + g.dx === tx && g.y + g.dy === ty) || (g.x === tx && g.y === ty));
  const put = (x: number, y: number, c: Rgb) => {
    if (x < 0 || y < 0 || x >= W || y >= H) return;
    const i = (y * W + x) * 4;
    data[i] = c[0];
    data[i + 1] = c[1];
    data[i + 2] = c[2];
    data[i + 3] = 255;
  };
  // --- nền: ô trống mượn cỏ để bộ vẽ nền không dựng thêm ranh giới ở mép
  const m = Math.ceil(PAD / TILE) + 1;
  const gw = d.w + m * 2;
  const gh = d.h + m * 2;
  const tiles = new Array<number>(gw * gh).fill(T.Grass);
  for (let y = 0; y < d.h; y++)
    for (let x = 0; x < d.w; x++) tiles[(y + m) * gw + x + m] = d.tiles[y * d.w + x] ?? T.Grass;
  // chỗ lên xuống: đường đất chạy thông ra ngoài mép
  for (const g of gates)
    tiles[(g.y + g.dy + m) * gw + g.x + g.dx + m] = tiles[(g.y + m) * gw + g.x + m]!;
  const size = Math.max(W, topH);
  const ground = new Uint8ClampedArray(size * size * 4);
  new GroundPainter(tiles, gw, gh, d.seed, pal).paint(m * TILE - PAD, m * TILE - PAD, size, ground);
  const S = [rgb(pal.stone.light), rgb(pal.stone.base), rgb(pal.stone.dark)] as const;
  const foot = lerp(S[2], [14, 12, 30], 0.25);
  const ink = lerp(S[2], [14, 12, 30], 0.55);
  // --- mặt đảo + gờ
  const top = new Uint8Array(W * topH);
  for (let y = 0; y < topH; y++)
    for (let x = 0; x < W; x++) {
      const u = (x - PAD + 0.5) / TILE;
      const v = (y - PAD + 0.5) / TILE;
      // nhiễu chỉ CỘNG: mép lồi lõm nhưng không bao giờ ăn vào ô đứng được
      const f = spline(on, u, v);
      const n = f > 0 ? noise((x >> 1) / 9, (y >> 1) / 9, d.seed + 5) * 0.11 : 0;
      if (f + n < EDGE || f <= 0.06) continue;
      const i = y * W + x;
      // gờ bo vài px vào góc ô (vẫn là đá đặc, đứng được): cấm lấn thì mặt đảo gãy bậc thang theo lưới
      top[i] = f + n < LIP ? 2 : 1;
      if (top[i] === 1) {
        const q = (y * size + x) * 4;
        put(x, y, [ground[q]!, ground[q + 1]!, ground[q + 2]!]);
      }
    }
  const at = (x: number, y: number) =>
    x < 0 || y < 0 || x >= W || y >= topH ? 0 : top[y * W + x]!;
  for (let y = 0; y < topH; y++)
    for (let x = 0; x < W; x++) {
      if (at(x, y) !== 2) continue;
      const tx = Math.floor((x - PAD) / TILE);
      const ty = Math.floor((y - PAD) / TILE);
      const out = !at(x - 2, y) || !at(x + 2, y) || !at(x, y - 2) || !at(x, y + 2);
      const bx = x >> 1;
      const by = y >> 1;
      if (open(tx, ty)) {
        const q = (y * size + x) * 4;
        put(x, y, out ? S[0] : [ground[q]!, ground[q + 1]!, ground[q + 2]!]);
      } else if (out) put(x, y, ink);
      else {
        // gờ hai tông: cạnh ngoài sáng 2 px, chân gờ giáp mặt đảo tối 2 px, giữa là đá xếp có kẽ
        const rimOut = !at(x - 4, y) || !at(x + 4, y) || !at(x, y - 4) || !at(x, y + 4);
        const rimIn =
          at(x - 2, y) === 1 || at(x + 2, y) === 1 || at(x, y - 2) === 1 || at(x, y + 2) === 1;
        const cell = noise(bx / 3.2, by / 2.4, d.seed + 21);
        put(x, y, rimOut ? S[0] : rimIn ? foot : cell < 0.3 ? S[2] : S[1]);
      }
    }
  // --- vách: từ mép dưới của mặt đảo, thuôn hai bên, chia mặt đá đứng
  let x0 = W;
  let x1 = 0;
  for (let i = 0; i < top.length; i++)
    if (top[i]) {
      x0 = Math.min(x0, i % W);
      x1 = Math.max(x1, i % W);
    }
  const mid = (x0 + x1) / 2;
  const half = (x1 - x0) / 2 || 1;
  const rock = rockCells(d.seed + 31);
  for (let x = x0 & ~1; x <= x1; x += 2) {
    const s = Math.min(1, Math.abs(x - mid) / half);
    // đáy: vài khối lớn buông xuống, thuôn về giữa, mép vỡ nhỏ
    const lump = 0.5 + 0.5 * noise(x / 38, 0.5, d.seed + 33);
    const D = Math.max(8, d.cliff * (1 - s ** 1.4) * lump + noise(x / 6, 0.5, d.seed + 37) * 12);
    let from = -1;
    for (let y = 0; y < H; y += 2) {
      if (at(x, y) || at(x + 1, y) || at(x, y + 1) || at(x + 1, y + 1)) {
        from = y + 2;
        continue;
      }
      if (from < 0 || y - from >= D) continue;
      const t = (y - from) / D;
      const r = rock(x, y);
      let c: Rgb = r.lit > 0.35 ? S[0] : r.lit > -0.25 ? S[1] : S[2];
      c = lerp(c, S[2], r.tone * 0.45);
      if (r.gap < 0.13) c = lerp(S[2], ink, 0.6);
      // tối dần về đáy và về hai bên, một dải tối ngay dưới gờ
      c = lerp(c, ink, y - from < 6 ? 0.55 : 0.02 + t * 0.62 + (x > mid ? s * 0.25 : 0));
      if (y - from + 2 >= D) c = ink;
      for (let j = 0; j < 2; j++)
        for (let i = 0; i < 2; i++) if (!at(x + i, y + j)) put(x + i, y + j, c);
    }
  }
  return { w: W, h: H, data, ox: PAD, oy: PAD };
}

/** Bóng đổ trên mặt đất: hai nấc, mép răng cưa 2 px, màu đá sẫm của vùng (không đen, để nền tuyết không thành lỗ). */
export function paintIslandShadow(d: IslandDef, pal: GroundPalette): IslandArt {
  // chừa lề: trường của đảo hẹp tràn ra ngoài ô, sát khung thì bóng bị cắt vuông
  const W = d.w * TILE + SHADOW_PAD * 2;
  const H = d.h * TILE + SHADOW_PAD * 2;
  const data = new Uint8ClampedArray(W * H * 4);
  const on = solid(d);
  // sẫm hơn đá của vùng: để nguyên màu đá thì trên nước sáng và tuyết gần như không thấy bóng
  const c = rgb(pal.stone.dark);
  // đảo hẹp (rộng một ô) thì trường không lên tới 1: chia cho đỉnh của chính đảo để bóng không teo mất
  let top = 0;
  for (let y = 1; y < d.h * 2; y++)
    for (let x = 1; x < d.w * 2; x++) top = Math.max(top, spline(on, x / 2, y / 2));
  for (let y = 0; y < H; y += 2)
    for (let x = 0; x < W; x += 2) {
      const f =
        spline(on, (x + 1 - SHADOW_PAD) / TILE, (y + 1 - SHADOW_PAD) / TILE) / top +
        (noise((x - SHADOW_PAD) / 18, (y - SHADOW_PAD) / 18, d.seed + 61) - 0.5) * 0.24;
      const a = f > 0.84 ? 112 : f > 0.6 ? 60 : 0;
      if (!a) continue;
      for (let j = 0; j < 2; j++)
        for (let i = 0; i < 2; i++) {
          const q = ((y + j) * W + x + i) * 4;
          data[q] = c[0] >> 1;
          data[q + 1] = c[1] >> 1;
          data[q + 2] = c[2] >> 1;
          data[q + 3] = a;
        }
    }
  return { w: W, h: H, data, ox: SHADOW_PAD, oy: SHADOW_PAD };
}
