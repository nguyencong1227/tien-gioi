/**
 * Lớp nền tự nhiên của cảnh (mục 100): các mảnh `GROUND_CHUNK` px quanh camera, mỗi mảnh một canvas texture vẽ bằng `GroundPainter`. Nằm NGAY TRÊN lớp ô nền cũ (chỗ mảnh chưa vẽ xong vẫn thấy nền cũ),
 * dưới lớp cỏ cao / đá / cây. Thu hồi mảnh xa nhất nên bộ nhớ có trần, không tăng gói tải.
 * Mảnh được vẽ ở LUỒNG NỀN (`ground-worker.ts`), luồng chính chỉ dán hình; trình duyệt không có / luồng nền lỗi thì tự vẽ rải theo khung (ngân sách ms) trên luồng chính như trước.
 */
import type Phaser from "phaser";
import type { GameMap } from "@tien-gioi/shared";
import {
  BLEED,
  TEX,
  beginChunk,
  type ChunkJob,
  type ChunkPixels,
  type GroundAsk,
  type GroundReply,
} from "./ground-chunk";
import { GROUND_CHUNK, GroundPainter } from "./ground-paint";
import type { GroundPalette } from "./ground-palette";
import { GroundWaves, type WaterMarks } from "./ground-waves";

/** Độ sâu: trên lớp ô nền (-10), dưới lớp trang trí (-9). */
export const GROUND_DEPTH = -9.95;
/** Ngân sách mỗi khung khi mọi mảnh trong khung nhìn đã có (chỉ vẽ trước vành ngoài) / khi còn thiếu mảnh đang nhìn thấy. */
export const GROUND_BUDGET_MS = 2;
export const GROUND_BUDGET_URGENT_MS = 8;
/** Số mảnh nhờ luồng nền cùng lúc: một đang vẽ, một chờ sẵn. Nhiều hơn thì đổi hướng đi phải chờ hết các mảnh cũ. */
export const GROUND_ASK_MAX = 2;

export interface ChunkRef {
  cx: number;
  cy: number;
  /** Đang nằm trong khung nhìn (không chỉ ở vành vẽ trước). */
  seen: boolean;
}

/** Số mảnh vẽ thêm ngoài mỗi biên bản đồ (mục 149.2): phủ hết dải còn nhìn thấy qua sương (`BAND` của `ngoai-bien`). */
export const GROUND_OUT = 2;

/** Các mảnh cần có cho khung nhìn (px thế giới), thêm vành `ring` mảnh, tối đa `out` mảnh ngoài biên; trong khung nhìn trước, rồi gần tâm trước. */
export function wantedChunks(
  view: { x: number; y: number; width: number; height: number },
  worldW: number,
  worldH: number,
  ring = 1,
  out = 0,
): ChunkRef[] {
  const C = GROUND_CHUNK;
  const maxX = Math.ceil(worldW / C) - 1 + out;
  const maxY = Math.ceil(worldH / C) - 1 + out;
  const x0 = Math.floor(view.x / C);
  const y0 = Math.floor(view.y / C);
  const x1 = Math.ceil((view.x + view.width) / C) - 1;
  const y1 = Math.ceil((view.y + view.height) / C) - 1;
  const mx = (view.x + view.width / 2) / C - 0.5;
  const my = (view.y + view.height / 2) / C - 0.5;
  const list: ChunkRef[] = [];
  for (let cy = Math.max(0 - out, y0 - ring); cy <= Math.min(maxY, y1 + ring); cy++)
    for (let cx = Math.max(0 - out, x0 - ring); cx <= Math.min(maxX, x1 + ring); cx++)
      list.push({ cx, cy, seen: cx >= x0 && cx <= x1 && cy >= y0 && cy <= y1 });
  const far = (c: ChunkRef) => (c.cx - mx) ** 2 + (c.cy - my) ** 2;
  return list.sort((a, b) => Number(b.seen) - Number(a.seen) || far(a) - far(b));
}

/** Bộ nhớ đồ hoạ của một mảnh (byte RGBA): bậc Thấp và Vừa giữ nửa độ phân giải nên chỉ còn một phần tư. */
export const groundChunkBytes = (half: boolean): number => (half ? TEX / 2 : TEX) ** 2 * 4;

/** Mảnh cách khung nhìn quá chừng này (px) thì ẩn: Phaser không tự loại hình ngoài màn, mỗi mảnh một texture nên mỗi mảnh thừa là một lần gọi vẽ. Phải lớn hơn quãng camera đi trong một khung. */
export const GROUND_SHOW_PAD = 64;

/** Số mảnh dư giữ lại ngoài khung nhìn + vành: trần số texture = số mảnh cần + chừng này (`recycle`). */
export const GROUND_SPARE = 6;

/** Phần của `Worker` mà lớp nền dùng (test thay bằng luồng giả). */
export interface GroundThread {
  postMessage(msg: GroundAsk): void;
  terminate(): void;
  onmessage: ((e: MessageEvent<GroundReply>) => void) | null;
  onerror: ((e: ErrorEvent) => void) | null;
  onmessageerror: ((e: MessageEvent) => void) | null;
}

interface Chunk {
  tex: Phaser.Textures.CanvasTexture;
  im: Phaser.GameObjects.Image;
  marks: WaterMarks;
  cx: number;
  cy: number;
}

/**
 * Phaser chép sẵn cả canvas vào heap JS lúc tạo `CanvasTexture` (`imageData` / `data` / `pixels` / `buffer`, cho `getPixel`): ~260 KB mỗi mảnh ở bậc Cao, hơn 40 mảnh là ~10 MB không ai đọc
 * (#3373). Lớp nền chỉ ghi bằng `putImageData` rồi `refresh()` (tải thẳng canvas lên GPU) nên bỏ bản chép. Sau đó KHÔNG gọi `getPixel` / `getPixels` của texture này.
 */
function dropPixelCopy(tex: Phaser.Textures.CanvasTexture): void {
  tex.imageData = tex.data = tex.pixels = tex.buffer = null as never;
}

let serial = 0;

export class GroundLayer {
  /** Bộ vẽ trên luồng chính, chỉ dựng khi không dùng được luồng nền. */
  private painter?: GroundPainter;
  private thread?: GroundThread;
  /** Mảnh đã nhờ luồng nền (khoá -> số thứ tự); trả lời không có trong đây là của lượt đã bỏ. */
  private readonly asked = new Map<string, number>();
  private readonly ready = new Map<string, ChunkPixels>();
  private askId = 0;
  private readonly chunks = new Map<string, Chunk>();
  private job?: { key: string; run: ChunkJob };
  private readonly id = ++serial;
  private made = 0;
  private waves?: GroundWaves;
  /** Cửa sổ mảnh của lần `step` gần nhất đã đủ mảnh: còn nguyên thì không có gì để làm. */
  private settled = "";
  private idle = false;
  /** Số mảnh trong khung nhìn còn thiếu ở lần `step` gần nhất (script chụp / kiểm chờ về 0). */
  missing = -1;

  constructor(
    private readonly scene: Phaser.Scene,
    private readonly map: GameMap,
    private readonly pal: GroundPalette,
    /** Bậc Thấp và Vừa: texture nửa độ phân giải (hình mềm hơn, bộ nhớ còn 1/4). */
    private half = false,
    spawn: (() => GroundThread) | null = null,
  ) {
    if (spawn) this.start(spawn);
  }

  private start(spawn: () => GroundThread): void {
    const { w, h, seed } = this.map.def;
    try {
      const t = spawn();
      t.onmessage = ({ data }) => {
        for (const [key, id] of this.asked)
          if (id === data.id) {
            this.asked.delete(key);
            this.ready.set(key, data);
          }
      };
      t.onerror = t.onmessageerror = () => this.stopThread();
      t.postMessage({ init: { tiles: this.map.tiles, w, h, seed, pal: this.pal } });
      this.thread = t;
    } catch {
      this.thread = undefined; // trình duyệt chặn luồng nền: vẽ trên luồng chính
    }
  }

  private stopThread(): void {
    this.thread?.terminate();
    this.thread = undefined;
    this.asked.clear();
    this.ready.clear();
  }

  /** Đang vẽ ở luồng nền hay trên luồng chính (script đo). */
  get threaded(): boolean {
    return this.thread !== undefined;
  }

  /** Người chơi đổi bậc đồ hoạ giữa chừng: khác độ phân giải thì bỏ hết mảnh, `step` vẽ lại dần (trong lúc đó thấy lớp ô nền cũ). */
  setHalf(half: boolean): void {
    if (half === this.half) return;
    this.clear();
    this.half = half;
  }

  get count(): number {
    return this.chunks.size;
  }

  step(now: () => number = () => performance.now()): void {
    const cam = this.scene.cameras.main;
    const v = cam.worldView;
    const C = GROUND_CHUNK;
    const P = GROUND_SHOW_PAD;
    const x1 = v.x + v.width;
    const y1 = v.y + v.height;
    const edge = (n: number) => Math.floor(n / C);
    const at = `${edge(v.x)},${edge(v.y)},${Math.ceil(x1 / C)},${Math.ceil(y1 / C)},${edge(v.x - P)},${edge(v.y - P)},${edge(x1 + P)},${edge(y1 + P)}`;
    if (at === this.settled) return;
    this.fill(now);
    this.show(edge(v.x - P), edge(v.y - P), edge(x1 + P), edge(y1 + P));
    if (this.idle) this.settled = at;
  }

  /** Chỉ vẽ mảnh ở trong hoặc sát khung nhìn. */
  private show(x0: number, y0: number, x1: number, y1: number): void {
    for (const c of this.chunks.values())
      c.im.setVisible(c.cx >= x0 && c.cx <= x1 && c.cy >= y0 && c.cy <= y1);
  }

  private fill(now: () => number): void {
    const cam = this.scene.cameras.main;
    const want = wantedChunks(cam.worldView, this.map.worldW, this.map.worldH, 1, GROUND_OUT);
    const todo = want.filter((c) => !this.chunks.has(`${c.cx},${c.cy}`));
    this.missing = todo.reduce((n, c) => n + Number(c.seen), 0);
    this.idle = todo.length === 0;
    if (this.idle) return;
    if (this.thread) return this.stepThread(this.thread, want, todo);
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
        const { w, h, seed } = this.map.def;
        this.painter ??= new GroundPainter(this.map.tiles, w, h, seed, this.pal);
        this.job = { key, run: beginChunk(this.painter, c.cx, c.cy, this.half) };
      }
      const job = this.job;
      const done = job.run.step(over);
      if (!done) return;
      this.job = undefined;
      this.place(job.key, done, want);
      if (over()) return;
    }
  }

  /** Mỗi khung dán tối đa MỘT mảnh đã xong (mảnh đang nhìn thấy trước) rồi nhờ tiếp mảnh cần nhất. */
  private stepThread(thread: GroundThread, want: ChunkRef[], todo: ChunkRef[]): void {
    const keys = todo.map((c) => `${c.cx},${c.cy}`);
    for (const key of this.ready.keys()) if (!keys.includes(key)) this.ready.delete(key);
    const next = keys.find((k) => this.ready.has(k));
    if (next !== undefined) {
      const px = this.ready.get(next)!;
      this.ready.delete(next);
      this.place(next, px, want);
    }
    for (const [i, key] of keys.entries()) {
      if (this.asked.size >= GROUND_ASK_MAX) return;
      if (key === next || this.asked.has(key) || this.ready.has(key)) continue;
      const id = ++this.askId;
      this.asked.set(key, id);
      thread.postMessage({ id, cx: todo[i]!.cx, cy: todo[i]!.cy, half: this.half });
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

  private place(key: string, { data, marks }: ChunkPixels, want: ChunkRef[]): void {
    const old = this.recycle(want);
    const px = this.half ? TEX / 2 : TEX;
    const tex =
      old?.tex ?? this.scene.textures.createCanvas(`ground:${this.id}:${this.made++}`, px, px);
    if (!tex) return;
    if (!old) dropPixelCopy(tex);
    tex.context.putImageData(new ImageData(data, px, px), 0, 0);
    tex.refresh();
    const [cx, cy] = key.split(",").map(Number) as [number, number];
    const x = cx * GROUND_CHUNK - BLEED;
    const y = cy * GROUND_CHUNK - BLEED;
    const im =
      old?.im ?? this.scene.add.image(x, y, tex.key).setOrigin(0, 0).setDepth(GROUND_DEPTH);
    im.setPosition(x, y).setScale(TEX / px);
    this.chunks.set(key, { tex, im, marks, cx, cy });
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
    this.stopThread();
    this.clear();
  }

  private clear(): void {
    this.waves?.destroy();
    this.waves = undefined;
    for (const c of this.chunks.values()) {
      c.im.destroy();
      this.scene.textures.remove(c.tex.key);
    }
    this.chunks.clear();
    this.settled = "";
    this.asked.clear();
    this.ready.clear();
    this.job = undefined;
  }
}
