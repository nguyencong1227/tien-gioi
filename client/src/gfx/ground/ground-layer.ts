/**
 * Lớp nền tự nhiên của cảnh (mục 100): các mảnh `GROUND_CHUNK` px quanh camera, mỗi mảnh một canvas texture vẽ bằng `GroundPainter`. Nằm NGAY TRÊN lớp ô nền cũ (chỗ mảnh chưa vẽ xong vẫn thấy nền cũ),
 * dưới lớp cỏ cao / đá / cây. Vẽ rải theo khung (ngân sách ms) và thu hồi mảnh xa nhất nên bộ nhớ có trần, không tăng gói tải.
 */
import type Phaser from "phaser";
import type { GameMap } from "@tien-gioi/shared";
import { GROUND_CHUNK, GROUND_PAD, GroundPainter, type GroundJob } from "./ground-paint";
import type { GroundPalette } from "./ground-palette";
import { GroundWaves, waterMarks, type WaterMarks } from "./ground-waves";

/** Độ sâu: trên lớp ô nền (-10), dưới lớp trang trí (-9). */
export const GROUND_DEPTH = -9.95;
/** Ngân sách mỗi khung khi mọi mảnh trong khung nhìn đã có (chỉ vẽ trước vành ngoài) / khi còn thiếu mảnh đang nhìn thấy. */
export const GROUND_BUDGET_MS = 2;
export const GROUND_BUDGET_URGENT_MS = 8;

export interface ChunkRef {
  cx: number;
  cy: number;
  /** Đang nằm trong khung nhìn (không chỉ ở vành vẽ trước). */
  seen: boolean;
}

/** Các mảnh cần có cho khung nhìn (px thế giới), thêm vành `ring` mảnh; trong khung nhìn trước, rồi gần tâm trước. */
export function wantedChunks(
  view: { x: number; y: number; width: number; height: number },
  worldW: number,
  worldH: number,
  ring = 1,
): ChunkRef[] {
  const C = GROUND_CHUNK;
  const maxX = Math.ceil(worldW / C) - 1;
  const maxY = Math.ceil(worldH / C) - 1;
  const x0 = Math.floor(view.x / C);
  const y0 = Math.floor(view.y / C);
  const x1 = Math.ceil((view.x + view.width) / C) - 1;
  const y1 = Math.ceil((view.y + view.height) / C) - 1;
  const mx = (view.x + view.width / 2) / C - 0.5;
  const my = (view.y + view.height / 2) / C - 0.5;
  const out: ChunkRef[] = [];
  for (let cy = Math.max(0, y0 - ring); cy <= Math.min(maxY, y1 + ring); cy++)
    for (let cx = Math.max(0, x0 - ring); cx <= Math.min(maxX, x1 + ring); cx++)
      out.push({ cx, cy, seen: cx >= x0 && cx <= x1 && cy >= y0 && cy <= y1 });
  const far = (c: ChunkRef) => (c.cx - mx) ** 2 + (c.cy - my) ** 2;
  return out.sort((a, b) => Number(b.seen) - Number(a.seen) || far(a) - far(b));
}

/** Mỗi mảnh vẽ dư 1 px mọi phía để mép chồng nhau: camera phóng lẻ thì không lộ đường chỉ giữa hai mảnh. */
const BLEED = 1;
const TEX = GROUND_CHUNK + BLEED * 2;

/** Bộ nhớ đồ hoạ của một mảnh (byte RGBA): bậc Thấp và Vừa giữ nửa độ phân giải nên chỉ còn một phần tư. */
export const groundChunkBytes = (half: boolean): number => (half ? TEX / 2 : TEX) ** 2 * 4;

/** Thu nhỏ một nửa mỗi chiều (trung bình 2 x 2). `size` chẵn. */
export function halve(src: Uint8ClampedArray, size: number, out: Uint8ClampedArray): void {
  const n = size / 2;
  for (let y = 0; y < n; y++)
    for (let x = 0; x < n; x++)
      for (let c = 0; c < 4; c++) {
        const i = (y * 2 * size + x * 2) * 4 + c;
        out[(y * n + x) * 4 + c] =
          (src[i]! + src[i + 4]! + src[i + size * 4]! + src[i + size * 4 + 4]!) / 4;
      }
}

/** Số mảnh dư giữ lại ngoài khung nhìn + vành: trần số texture = số mảnh cần + chừng này (`recycle`). */
export const GROUND_SPARE = 6;

interface Chunk {
  tex: Phaser.Textures.CanvasTexture;
  im: Phaser.GameObjects.Image;
  marks: WaterMarks;
}

let serial = 0;

export class GroundLayer {
  private readonly painter: GroundPainter;
  private readonly chunks = new Map<string, Chunk>();
  private job?: { key: string; cx: number; cy: number; data: ImageData; run: GroundJob };
  private readonly id = ++serial;
  private made = 0;
  private waves?: GroundWaves;
  /** Số mảnh trong khung nhìn còn thiếu ở lần `step` gần nhất (script chụp / kiểm chờ về 0). */
  missing = -1;

  constructor(
    private readonly scene: Phaser.Scene,
    private readonly map: GameMap,
    private readonly pal: GroundPalette,
    /** Bậc Thấp và Vừa: texture nửa độ phân giải (hình mềm hơn, bộ nhớ còn 1/4). */
    private half = false,
  ) {
    const { w, h, seed } = map.def;
    this.painter = new GroundPainter(map.tiles, w, h, seed, pal);
  }

  /** Người chơi đổi bậc đồ hoạ giữa chừng: khác độ phân giải thì bỏ hết mảnh, `step` vẽ lại dần (trong lúc đó thấy lớp ô nền cũ). */
  setHalf(half: boolean): void {
    if (half === this.half) return;
    this.destroy();
    this.half = half;
  }

  get count(): number {
    return this.chunks.size;
  }

  step(now: () => number = () => performance.now()): void {
    const cam = this.scene.cameras.main;
    const want = wantedChunks(cam.worldView, this.map.worldW, this.map.worldH);
    const todo = want.filter((c) => !this.chunks.has(`${c.cx},${c.cy}`));
    this.missing = todo.reduce((n, c) => n + Number(c.seen), 0);
    if (todo.length === 0) return;
    const end = now() + (this.missing > 0 ? GROUND_BUDGET_URGENT_MS : GROUND_BUDGET_MS);
    const over = () => now() >= end;
    for (const c of todo) {
      const key = `${c.cx},${c.cy}`;
      // vừa xong ở lượt trước của chính vòng này (mảnh dở được làm nốt trước mảnh đứng đầu): vẽ lại là bỏ rơi hình cũ
      if (this.chunks.has(key)) continue;
      // mảnh dở dang nay ở xa: bỏ, làm mảnh đang cần
      if (
        !this.job ||
        (this.job.key !== key && (c.seen || !todo.some((t) => `${t.cx},${t.cy}` === this.job!.key)))
      ) {
        const data = new ImageData(TEX, TEX);
        const run = this.painter.begin(
          c.cx * GROUND_CHUNK - BLEED,
          c.cy * GROUND_CHUNK - BLEED,
          TEX,
          data.data,
        );
        this.job = { key, cx: c.cx, cy: c.cy, data, run };
      }
      const job = this.job;
      if (!job.run.step(over)) return;
      this.job = undefined;
      this.place(job, want);
      if (over()) return;
    }
  }

  /** Nước động (#2886): gọi mỗi khung, `on` = `wavesWanted`. Nước đóng băng thì đứng yên. */
  stepWaves(now: number, on: boolean): void {
    if (!on || this.pal.ice) {
      this.waves?.destroy();
      this.waves = undefined;
      return;
    }
    this.waves ??= new GroundWaves(this.scene, this.pal.water.foam);
    this.waves.draw(now, this.scene.cameras.main.worldView, () => this.seenMarks());
  }

  /** Số nét nước động đang vẽ (script đo). */
  get waveLines(): number {
    return this.waves?.lines ?? 0;
  }

  private *seenMarks(): Iterable<WaterMarks> {
    const v = this.scene.cameras.main.worldView;
    for (const c of wantedChunks(v, this.map.worldW, this.map.worldH, 0)) {
      const m = this.chunks.get(`${c.cx},${c.cy}`)?.marks;
      if (m) yield m;
    }
  }

  private place(
    job: { key: string; cx: number; cy: number; data: ImageData; run: GroundJob },
    want: ChunkRef[],
  ): void {
    const old = this.recycle(want);
    const px = this.half ? TEX / 2 : TEX;
    const tex =
      old?.tex ?? this.scene.textures.createCanvas(`ground:${this.id}:${this.made++}`, px, px);
    if (!tex) return;
    let data = job.data;
    if (this.half) {
      data = new ImageData(px, px);
      halve(job.data.data, TEX, data.data);
    }
    tex.context.putImageData(data, 0, 0);
    tex.refresh();
    const x = job.cx * GROUND_CHUNK - BLEED;
    const y = job.cy * GROUND_CHUNK - BLEED;
    const im =
      old?.im ?? this.scene.add.image(x, y, tex.key).setOrigin(0, 0).setDepth(GROUND_DEPTH);
    im.setPosition(x, y).setScale(TEX / px);
    const marks = waterMarks(
      job.run.mats,
      TEX + GROUND_PAD * 2,
      GROUND_PAD + BLEED,
      job.cx * GROUND_CHUNK,
      job.cy * GROUND_CHUNK,
      GROUND_CHUNK,
    );
    this.chunks.set(job.key, { tex, im, marks });
  }

  /** Lấy lại một mảnh không còn cần khi đã đủ dùng (khung nhìn + vành + một hàng dư), để số texture có trần. */
  private recycle(want: ChunkRef[]): Chunk | null {
    if (this.chunks.size < want.length + GROUND_SPARE) return null;
    const keep = new Set(want.map((c) => `${c.cx},${c.cy}`));
    for (const [key, c] of this.chunks)
      if (!keep.has(key)) {
        this.chunks.delete(key);
        return c;
      }
    return null;
  }

  destroy(): void {
    this.waves?.destroy();
    this.waves = undefined;
    for (const c of this.chunks.values()) {
      c.im.destroy();
      this.scene.textures.remove(c.tex.key);
    }
    this.chunks.clear();
    this.job = undefined;
  }
}
