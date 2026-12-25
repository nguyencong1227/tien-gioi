/**
 * Lớp nền tự nhiên của cảnh (mục 100): các mảnh `GROUND_CHUNK` px quanh camera, mỗi mảnh một canvas texture vẽ bằng `GroundPainter`. Nằm NGAY TRÊN lớp ô nền cũ (chỗ mảnh chưa vẽ xong vẫn thấy nền cũ),
 * dưới lớp cỏ cao / đá / cây. Vẽ rải theo khung (ngân sách ms) và thu hồi mảnh xa nhất nên bộ nhớ có trần, không tăng gói tải.
 */
import type Phaser from "phaser";
import type { GameMap } from "@tien-gioi/shared";
import { GROUND_CHUNK, GroundPainter, type GroundJob } from "./ground-paint";
import { GROUND_PALETTES, type GroundPalette } from "./ground-palette";

/** Độ sâu: trên lớp ô nền (-10), dưới lớp trang trí (-9). */
export const GROUND_DEPTH = -9.95;
/** Ngân sách mỗi khung khi mọi mảnh trong khung nhìn đã có (chỉ vẽ trước vành ngoài) / khi còn thiếu mảnh đang nhìn thấy. */
export const GROUND_BUDGET_MS = 2;
export const GROUND_BUDGET_URGENT_MS = 8;

/** Bản đồ người dùng ĐÃ DUYỆT nền tự nhiên: đường người chơi vẽ nền này. Duyệt bản đồ nào thì thêm id vào đây. */
export const GROUND_APPROVED_MAPS: readonly string[] = [];

/** Bảng màu nền tự nhiên của vùng nếu được vẽ: `?diahinh=1` xem mọi vùng đã làm, `?diahinh=0` tắt, còn lại chỉ vùng đã duyệt. */
export function groundPaletteFor(search: string, artId: string): GroundPalette | null {
  const pal = Object.prototype.hasOwnProperty.call(GROUND_PALETTES, artId)
    ? GROUND_PALETTES[artId]!
    : null;
  if (!pal) return null;
  const v = new URLSearchParams(search).get("diahinh");
  if (v === "0") return null;
  return v === "1" || GROUND_APPROVED_MAPS.includes(artId) ? pal : null;
}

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

/** Bộ nhớ đồ hoạ của một mảnh (byte RGBA): bậc Thấp giữ nửa độ phân giải nên chỉ còn một phần tư. */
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

interface Chunk {
  tex: Phaser.Textures.CanvasTexture;
  im: Phaser.GameObjects.Image;
}

let serial = 0;

export class GroundLayer {
  private readonly painter: GroundPainter;
  private readonly chunks = new Map<string, Chunk>();
  private job?: { key: string; cx: number; cy: number; data: ImageData; run: GroundJob };
  private readonly id = ++serial;
  private made = 0;
  /** Số mảnh trong khung nhìn còn thiếu ở lần `step` gần nhất (script chụp / kiểm chờ về 0). */
  missing = -1;

  constructor(
    private readonly scene: Phaser.Scene,
    private readonly map: GameMap,
    pal: GroundPalette,
    /** Bậc Thấp: texture nửa độ phân giải (hình mềm hơn, bộ nhớ còn 1/4). */
    private readonly half = false,
  ) {
    const { w, h, seed } = map.def;
    this.painter = new GroundPainter(map.tiles, w, h, seed, pal);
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

  private place(
    job: { key: string; cx: number; cy: number; data: ImageData },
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
    this.chunks.set(job.key, { tex, im });
  }

  /** Lấy lại một mảnh không còn cần khi đã đủ dùng (khung nhìn + vành + một hàng dư), để số texture có trần. */
  private recycle(want: ChunkRef[]): Chunk | null {
    if (this.chunks.size < want.length + 6) return null;
    const keep = new Set(want.map((c) => `${c.cx},${c.cy}`));
    for (const [key, c] of this.chunks)
      if (!keep.has(key)) {
        this.chunks.delete(key);
        return c;
      }
    return null;
  }

  destroy(): void {
    for (const c of this.chunks.values()) {
      c.im.destroy();
      this.scene.textures.remove(c.tex.key);
    }
    this.chunks.clear();
    this.job = undefined;
  }
}
