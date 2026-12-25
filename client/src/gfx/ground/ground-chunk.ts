/**
 * Dựng MỘT mảnh nền thành dữ liệu dán được (hàm thuần, không Phaser): điểm ảnh đúng độ phân giải của bậc + dấu mép nước. Dùng chung cho luồng nền (`ground-worker.ts`) và đường dự phòng trên luồng
 * chính (`GroundLayer`), nên hai đường ra đúng một hình.
 */
import { GROUND_CHUNK, GROUND_PAD, GroundPainter } from "./ground-paint";
import type { GroundPalette } from "./ground-palette";
import { waterMarks, type WaterMarks } from "./ground-waves";

/** Mỗi mảnh vẽ dư 1 px mọi phía để mép chồng nhau: camera phóng lẻ thì không lộ đường chỉ giữa hai mảnh. */
export const BLEED = 1;
export const TEX = GROUND_CHUNK + BLEED * 2;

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

export interface ChunkPixels {
  /** RGBA, cạnh `TEX` (hoặc `TEX / 2` khi nửa độ phân giải). */
  data: Uint8ClampedArray<ArrayBuffer>;
  marks: WaterMarks;
}

/** Việc dựng một mảnh, chia lát: `step(hết giờ?)` trả kết quả khi xong, `null` khi còn dở. */
export interface ChunkJob {
  step(over: () => boolean): ChunkPixels | null;
}

export function beginChunk(p: GroundPainter, cx: number, cy: number, half: boolean): ChunkJob {
  const full = new Uint8ClampedArray(TEX * TEX * 4);
  const run = p.begin(cx * GROUND_CHUNK - BLEED, cy * GROUND_CHUNK - BLEED, TEX, full);
  return {
    step(over) {
      if (!run.step(over)) return null;
      let data = full;
      if (half) {
        data = new Uint8ClampedArray((TEX / 2) ** 2 * 4);
        halve(full, TEX, data);
      }
      const marks = waterMarks(
        run.mats,
        TEX + GROUND_PAD * 2,
        GROUND_PAD + BLEED,
        cx * GROUND_CHUNK,
        cy * GROUND_CHUNK,
        GROUND_CHUNK,
      );
      return { data, marks };
    },
  };
}

/** Tin gửi cho luồng nền: một tin dựng bộ vẽ, rồi mỗi mảnh một tin. */
export type GroundAsk =
  | { init: { tiles: ArrayLike<number>; w: number; h: number; seed: number; pal: GroundPalette } }
  | { id: number; cx: number; cy: number; half: boolean };

export interface GroundReply extends ChunkPixels {
  id: number;
}

/** Bộ xử lý tin của luồng nền; `post` nhận kết quả và các vùng nhớ chuyển giao (không chép). */
export function groundServer(
  post: (msg: GroundReply, transfer: ArrayBufferLike[]) => void,
): (ask: GroundAsk) => void {
  let painter: GroundPainter | undefined;
  return (ask) => {
    if ("init" in ask) {
      const { tiles, w, h, seed, pal } = ask.init;
      painter = new GroundPainter(tiles, w, h, seed, pal);
      return;
    }
    const r = beginChunk(painter!, ask.cx, ask.cy, ask.half).step(() => false)!;
    post({ id: ask.id, ...r }, [r.data.buffer, r.marks.shore.buffer, r.marks.ripples.buffer]);
  };
}
