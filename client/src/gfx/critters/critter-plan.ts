/**
 * Sinh vật nền: chỗ ở (tất định theo hạt giống bản đồ) và cách cư xử. Thuần, không đụng Phaser.
 * Loài chạy: đi quanh chỗ ở, người chơi tới gần thì chạy ra xa. Loài bay (`fly`): giật mình thì bay vút đi, lát sau bay về. Bướm, chuồn chuồn (`flit`): bay chập chờn suốt, nghỉ ngắn.
 * Cá (`swim`): bóng lượn dưới nước, thỉnh thoảng quẫy lên; người chơi tới sát bờ thì lượn ra xa.
 */
import { T, TILE } from "@tien-gioi/shared";
import type { GameMap } from "@tien-gioi/shared";
import { CRITTER_ROWS } from "./critter-sheet";

/** Ô chia chỗ ở (px): mỗi ô nhiều nhất một con. */
export const CRITTER_CELL = 360;
/** Xác suất một ô có con vật. */
export const CRITTER_CHANCE = 0.42;
/** Bán kính thân khi né vật cản (px). */
export const CRITTER_R = 10;
/** Người chơi vào trong khoảng này thì giật mình (px). */
export const SCARE_DIST = 72;
/** Loài bay vắng mặt chừng này rồi mới về (ms), và chỉ về khi người chơi đã rời xa `RETURN_DIST`. */
export const AWAY_MS = 14_000;
export const RETURN_DIST = 200;

export interface Habit {
  /** `run` chạy trên đất, `fly` đứng dưới đất rồi vụt bay, `flit` bay chập chờn, `swim` ở dưới nước. */
  mode: "run" | "fly" | "flit" | "swim";
  /** Tốc độ đi dạo / lúc giật mình (px/s). */
  walk: number;
  flee: number;
  /** Luôn có bóng dưới chân (con trắng trên nền tuyết). */
  shade?: boolean;
  /** Chỉ ở trên cạn gần nước. */
  shore?: boolean;
}

/** Cách cư xử theo mã loài. */
export const HABITS: Readonly<Record<string, Habit>> = {
  "SV-01": { mode: "flit", walk: 34, flee: 80 },
  "SV-02": { mode: "fly", walk: 0, flee: 170 },
  "SV-03": { mode: "fly", walk: 0, flee: 160 },
  "SV-04": { mode: "run", walk: 70, flee: 210, shade: true },
  "SV-05": { mode: "run", walk: 34, flee: 120, shore: true },
  "SV-06": { mode: "run", walk: 60, flee: 220 },
  "SV-07": { mode: "flit", walk: 55, flee: 130, shore: true },
  "SV-08": { mode: "swim", walk: 16, flee: 80 },
  "SV-09": { mode: "fly", walk: 0, flee: 130, shore: true },
  "SV-10": { mode: "run", walk: 75, flee: 230 },
};

/** Hàng (trong tờ hình) của các loài sống ở bản đồ `mapId`; đấu trường, bí cảnh, id lạ thì rỗng. */
export const speciesOf = (mapId: string): number[] =>
  CRITTER_ROWS.flatMap((r, i) => ((r.maps as readonly string[]).includes(mapId) ? [i] : []));

/** Số giả ngẫu nhiên 0..1 tất định theo (x, y, s). */
export function rnd(x: number, y: number, s: number): number {
  let h = Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263) ^ Math.imul(s | 0, 1274126177);
  h = Math.imul(h ^ (h >>> 13), 1103515245);
  h = Math.imul(h ^ (h >>> 16), 2246822519);
  return ((h ^ (h >>> 15)) >>> 0) / 4294967296;
}

const free = (map: GameMap, x: number, y: number) =>
  x > TILE &&
  y > TILE &&
  x < map.worldW - TILE &&
  y < map.worldH - TILE &&
  !map.circleBlocked(x, y, CRITTER_R);

/** Đứng được: trống, ngoài trấn / vùng an toàn quanh cổng / hang trùm. */
export function canLive(map: GameMap, x: number, y: number): boolean {
  if (!free(map, x, y) || map.inSafe(x, y, 24)) return false;
  const l = map.lairPx;
  return !l || Math.hypot(x - l.x, y - l.y) > l.r;
}

/** Bơi được: cả thân nằm trong ô nước, cách bờ một chút. */
export function canSwim(map: GameMap, x: number, y: number): boolean {
  const R = CRITTER_R + 6;
  const wet = (i: number, j: number) =>
    map.tileAt(Math.floor((x + i) / TILE), Math.floor((y + j) / TILE)) === T.Water;
  return wet(0, 0) && wet(-R, 0) && wet(R, 0) && wet(0, -R) && wet(0, R);
}

const nearWater = (map: GameMap, x: number, y: number) => {
  const [tx, ty] = [Math.floor(x / TILE), Math.floor(y / TILE)];
  for (let j = -3; j <= 3; j++)
    for (let i = -3; i <= 3; i++)
      if (
        tx + i >= 0 &&
        ty + j >= 0 &&
        tx + i < map.def.w &&
        ty + j < map.def.h &&
        map.tileAt(tx + i, ty + j) === T.Water
      )
        return true;
  return false;
};

/** Đường thẳng từ (x, y) tới (tx, ty) không vướng gì (`ok`: chỗ đi được, mặc định là đất trống). */
export function clearPath(
  map: GameMap,
  x: number,
  y: number,
  tx: number,
  ty: number,
  ok: (map: GameMap, x: number, y: number) => boolean = free,
): boolean {
  const n = Math.max(1, Math.ceil(Math.hypot(tx - x, ty - y) / CRITTER_R));
  for (let i = 1; i <= n; i++)
    if (!ok(map, x + ((tx - x) * i) / n, y + ((ty - y) * i) / n)) return false;
  return true;
}

/** Khuất sau tán cây: có cây ở một hai ô ngay phía dưới (tán vẽ cao lên trên gốc). */
const hidden = (map: GameMap, x: number, y: number) =>
  [1, 2].some((j) => map.tileAt(Math.floor(x / TILE), Math.floor(y / TILE) + j) === T.Tree);

export interface Home {
  row: number;
  x: number;
  y: number;
}

/** Con vật ở ô (cx, cy), hoặc `null`. Loài bốc trúng không có chỗ hợp (cua, cá ở ô không nước) thì nhường loài kế tiếp. */
export function homeAt(map: GameMap, rows: readonly number[], cx: number, cy: number): Home | null {
  const seed = map.def.seed;
  if (!rows.length || rnd(cx, cy, seed) >= CRITTER_CHANCE) return null;
  const first = Math.floor(rnd(cx, cy, seed + 1) * rows.length);
  for (let r = 0; r < rows.length; r++) {
    const row = rows[(first + r) % rows.length]!;
    const { shore, mode } = HABITS[CRITTER_ROWS[row]!.code]!;
    const ok = mode === "swim" ? canSwim : canLive;
    for (let i = 0; i < 8; i++) {
      const x = Math.round((cx + rnd(cx, cy, seed + 2 + i * 2)) * CRITTER_CELL);
      const y = Math.round((cy + rnd(cx, cy, seed + 3 + i * 2)) * CRITTER_CELL);
      if (ok(map, x, y) && !hidden(map, x, y) && (!shore || nearWater(map, x, y)))
        return { row, x, y };
    }
  }
  return null;
}

/** Độ cao bay (px) của loài bay lúc đã đi khuất. */
const SKY = 150;
/** Thời gian bay vút đi / bay về (ms). */
const FLIGHT_MS = 1500;

/** Một con vật đang hiện. Chỗ vẽ: (x, y - z), độ mờ `alpha`, khung `frame` (0..7), `left` = quay trái. */
export class Critter {
  x: number;
  y: number;
  z = 0;
  alpha = 0;
  frame = 0;
  left: boolean;
  /** `rest` nghỉ, `walk` đi dạo, `flee` chạy trốn, `glide` cá lượn dưới nước, `up` bay đi, `away` vắng, `down` bay về. */
  state: "rest" | "walk" | "flee" | "glide" | "up" | "away" | "down" = "rest";
  /** Vẽ bóng cả khi đứng dưới đất. */
  readonly shade: boolean;
  private fled = false;
  private since: number;
  private until: number;
  private fx = 0;
  private fy = 0;
  private tx = 0;
  private ty = 0;
  private moveMs = 1;
  private n = 0;
  private readonly habit: Habit;
  private readonly id: number;

  constructor(
    private readonly map: GameMap,
    readonly home: Home,
    now: number,
  ) {
    this.x = home.x;
    this.y = home.y;
    this.id = home.x * 7919 + home.y;
    this.habit = HABITS[CRITTER_ROWS[home.row]!.code]!;
    this.shade = this.habit.shade === true;
    this.left = this.roll() < 0.5;
    this.since = now;
    this.until = now + this.roll() * 3000;
  }

  private roll(): number {
    return rnd(this.id, this.n++, 77);
  }

  private go(
    state: "walk" | "flee" | "glide" | "up" | "down",
    tx: number,
    ty: number,
    now: number,
    ms: number,
  ): void {
    this.state = state;
    [this.fx, this.fy, this.tx, this.ty] = [this.x, this.y, tx, ty];
    if (Math.abs(tx - this.x) > 1) this.left = tx < this.x;
    this.since = now;
    this.moveMs = Math.max(1, ms);
  }

  private rest(now: number): void {
    this.fled = false;
    this.state = "rest";
    this.since = now;
    this.until = now + (this.habit.mode === "flit" ? 600 : 2200) + this.roll() * 3200;
  }

  /** Chạy khỏi (px, py): thử hướng ngược lại trước rồi lệch dần hai bên; bí quá thì ngắn lại. */
  private flee(now: number, px: number, py: number): void {
    const { mode, flee } = this.habit;
    const a0 = Math.atan2(this.y - py, this.x - px);
    if (mode === "fly") {
      const a = a0 + (this.roll() - 0.5);
      const d = (flee * FLIGHT_MS) / 1000;
      return this.go(
        "up",
        this.x + Math.cos(a) * d,
        this.y + Math.sin(a) * d * 0.5,
        now,
        FLIGHT_MS,
      );
    }
    for (const d of [150, 90, 45])
      for (const t of [0, 0.5, -0.5, 1, -1, 1.5, -1.5]) {
        const x = this.x + Math.cos(a0 + t) * d;
        const y = this.y + Math.sin(a0 + t) * d;
        if (mode === "swim") {
          if (clearPath(this.map, this.x, this.y, x, y, canSwim)) {
            this.fled = true;
            return this.go("glide", x, y, now, (d / flee) * 1000);
          }
        } else if (
          canLive(this.map, x, y) &&
          (mode === "flit" || clearPath(this.map, this.x, this.y, x, y))
        )
          return this.go("flee", x, y, now, (d / flee) * 1000);
      }
  }

  /** Đi dạo quanh chỗ ở, không về phía người chơi. */
  private stroll(now: number, px: number, py: number): void {
    const { mode, walk } = this.habit;
    if (mode === "swim") return this.swim(now, walk);
    if (walk > 0)
      for (let i = 0; i < 4; i++) {
        const a = this.roll() * Math.PI * 2;
        const d = 24 + this.roll() * (mode === "flit" ? 90 : 60);
        const x = this.home.x + Math.cos(a) * d;
        const y = this.home.y + Math.sin(a) * d * 0.7;
        if (Math.hypot(x - px, y - py) < SCARE_DIST * 1.5 || !canLive(this.map, x, y)) continue;
        if (mode !== "flit" && !clearPath(this.map, this.x, this.y, x, y)) continue;
        return this.go("walk", x, y, now, (Math.hypot(x - this.x, y - this.y) / walk) * 1000);
      }
    this.left = this.roll() < 0.5;
    this.rest(now);
  }

  /** Cá: lượn một quãng ngắn, hoặc quẫy lên một lần (bốn khung `đi` chiếu đúng một lượt). */
  private swim(now: number, walk: number): void {
    const leap = this.roll() < 0.4;
    for (let i = 0; i < 6; i++) {
      const a = this.roll() * Math.PI * 2;
      const d = leap ? 26 : 20 + this.roll() * 30;
      const x = (leap ? this.x : this.home.x) + Math.cos(a) * d;
      const y = (leap ? this.y : this.home.y) + Math.sin(a) * d * (leap ? 0.3 : 0.7);
      if (!clearPath(this.map, this.x, this.y, x, y, canSwim)) continue;
      if (leap) return this.go("walk", x, y, now, CRITTER_ROWS[this.home.row]!.goMs * 4);
      return this.go("glide", x, y, now, (Math.hypot(x - this.x, y - this.y) / walk) * 1000);
    }
    this.rest(now);
  }

  step(now: number, dt: number, px: number, py: number): void {
    const { mode } = this.habit;
    const row = CRITTER_ROWS[this.home.row]!;
    const near = Math.hypot(this.x - px, this.y - py) < SCARE_DIST;
    const calm =
      this.state === "rest" ||
      (this.state === "walk" && mode !== "swim") || // cá đang quẫy thì quẫy cho xong
      (this.state === "glide" && !this.fled);
    if (near && calm) this.flee(now, px, py);
    else if (this.state === "rest" && now >= this.until) this.stroll(now, px, py);
    else if (
      this.state === "away" &&
      now >= this.until &&
      Math.hypot(this.home.x - px, this.home.y - py) > RETURN_DIST
    ) {
      const d = this.roll() < 0.5 ? -240 : 240;
      this.x = this.home.x + d;
      this.y = this.home.y - 40;
      this.go("down", this.home.x, this.home.y, now, FLIGHT_MS);
    }

    let lift = 0; // độ cao đích
    if (this.state !== "rest" && this.state !== "away") {
      const p = Math.min(1, (now - this.since) / this.moveMs);
      this.x = this.fx + (this.tx - this.fx) * p;
      this.y = this.fy + (this.ty - this.fy) * p;
      if (this.state === "up") lift = SKY * p * p;
      if (this.state === "down") lift = SKY * (1 - p) * (1 - p);
      if (p >= 1) {
        if (this.state === "up") {
          this.state = "away";
          this.until = now + AWAY_MS;
        } else this.rest(now);
      }
    }
    const moving = this.state !== "rest" && this.state !== "away";
    if (mode === "flit") {
      // bướm: cao thấp chập chờn khi bay, đáp êm khi nghỉ
      const want = moving ? 12 + 5 * Math.sin(now / 170 + this.id) : 0;
      this.z += (want - this.z) * Math.min(1, dt / 160);
    } else this.z = lift;
    const want =
      this.state === "away" ? 0 : this.state === "up" || this.state === "down" ? 1 - lift / SKY : 1;
    this.alpha += (want - this.alpha) * Math.min(1, dt / 180);
    this.frame =
      moving && this.state !== "glide"
        ? 4 + (Math.floor((now - this.since) / row.goMs) % 4)
        : Math.floor((now + this.id) / row.idleMs) % 4;
  }
}
