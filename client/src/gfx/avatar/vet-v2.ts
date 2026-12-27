// Vệt của hình ghép gói v2 (#2987 mục 4; thiết kế `docs/art/NGOAI_HINH_LOP.md` mục `vet`): MỖI khung của bảng neo v2 tự khai vệt của nó `vet: [tờ, cột, dx, dy]` (`AnchorFrame.trail`), thay cho
// cách bản 1 (tra `fxDrawOf(tờ <hoạt ảnh>, hướng, CHỈ SỐ KHUNG THÂN)`): thân v2 có 7-10 khung còn tờ vệt cũ chỉ 4-5 cột, nên chỉ số khung không còn ứng với cột vệt.
//  - Tờ `slash` / `cast_*` (đang trong game, `avatar-fx/`): hàng theo hướng vẽ của khung (`down`, `right`, `up`; `left` = lật `right`), đọc bằng `fxDrawOf` với `cột` thay cho chỉ số khung.
//  - Tờ MỚI `<đòn>-len` (hàng `up, up_right, down_right`, lề 20 x 26) và `<đòn>-cheo` (hàng `down_right, up_right`, lề 10 x 10) ở `avatar-v2-fx/`: CHỈ có PNG, không có JSON; hình học suy từ tên tờ
//    (cỡ ô = cỡ khung thân + 2 lề; số cột = bề rộng tờ / bề rộng ô) và KIỂM với bề rộng / chiều cao thật của ảnh.
//  - Hướng chéo trái (`down_left`, `up_left`) = lật hàng phải; `dx` đổi dấu khi lật (cả ô vệt lật quanh tâm khung thân).
// Thuần (không Phaser, không DOM): việc tải đi qua hàm TIÊM VÀO như `fx-trail.ts`. Thiếu / hỏng tờ nào thì KHÔNG vẽ vệt đó (thân vẫn hiện), thử tải lại sau `retryMs`.
import type { AvatarDir } from "@tien-gioi/shared";
import type { AvatarAnchors, BakedDir } from "./anchors";
import type { RawImage } from "./compose";
import { bakedRowOf8, isDiagonal8, type Dir8 } from "./dir8";
import type { Rgb } from "./dye";
import { fxDrawOf, type FxDraw, type FxSheet } from "./fx-sheet";
import type { FxTrailStore } from "./fx-trail";

/** Thư mục gốc các tờ vệt MỚI của gói v2 (có `/` cuối): tệp ở `<gốc><cỡ>/<tờ>.png` (không có JSON). Không nằm trong gói tải trước (`stamp-sw.mjs` bỏ qua). */
export const VET_V2_BASE_URL = "/assets/avatar-v2-fx/";

/** Ba sắc QUY ƯỚC của mọi tờ vệt (sáng, giữa, tối; dải trắng bạc): tờ mới dùng đúng ba sắc của `slash.json` / `cast_*.json` nên nhuộm theo hệ như tờ cũ. */
export const VET_V2_TINTS: readonly [Rgb, Rgb, Rgb] = [0xffffff, 0xe6e8ee, 0xb8bcc8];

/** Họ tờ vệt mới: thứ tự HÀNG của tờ và lề mỗi phía (px) của ô vệt so với khung thân. */
interface VetFamily {
  dirs: readonly BakedDir[];
  margin: { x: number; y: number };
}
const LEN: VetFamily = { dirs: ["up", "up_right", "down_right"], margin: { x: 20, y: 26 } };
const CHEO: VetFamily = { dirs: ["down_right", "up_right"], margin: { x: 10, y: 10 } };

/** Sáu tờ vệt mới có trong gói (`goi-v2-du.mjs --vet`); tên khác KHÔNG đi tải (tên đến từ bảng neo, không tin). */
export const VET_V2_SHEETS: readonly string[] = [
  "slash-len",
  "cast_sweep-len",
  "cast_thrust-cheo",
  "cast_slam-cheo",
  "cast_raise-cheo",
  "cast_channel-cheo",
];
const SHEET_SET: ReadonlySet<string> = new Set(VET_V2_SHEETS);

/** Họ của tờ mới `name`, hoặc `null` (tờ cũ `slash` / `cast_*`, tên lạ): dựa vào đuôi `-len` / `-cheo` VÀ danh sách `VET_V2_SHEETS`. */
export function vetFamilyOf(name: string): VetFamily | null {
  if (!SHEET_SET.has(name)) return null;
  return name.endsWith("-len") ? LEN : name.endsWith("-cheo") ? CHEO : null;
}

/** Cỡ khung thân từ tên thư mục cỡ (`40x52`): chặt chẽ, sai dạng thì `null`. */
export function bodyOfSize(size: string): { w: number; h: number } | null {
  const m = /^([1-9]\d{0,2})x([1-9]\d{0,2})$/.exec(size);
  return m ? { w: Number(m[1]), h: Number(m[2]) } : null;
}

/** Cỡ ô vệt và số cột / hàng của tờ mới `name` ở khung thân `body`; `null` khi tờ lạ. */
export function vetCellOf(
  name: string,
  body: { w: number; h: number },
): { cell: { w: number; h: number }; margin: { x: number; y: number }; rows: number } | null {
  const f = vetFamilyOf(name);
  if (!f) return null;
  return {
    cell: { w: body.w + 2 * f.margin.x, h: body.h + 2 * f.margin.y },
    margin: f.margin,
    rows: f.dirs.length,
  };
}

export interface VetPlainStoreOptions {
  /** Thư mục gốc (có `/` cuối), vd `VET_V2_BASE_URL`. */
  baseUrl: string;
  /** Thư mục cỡ khung (`40x52`). */
  size: string;
  decode: (url: string) => Promise<RawImage | null>;
  /** Chờ bao lâu (ms) trước khi thử tải lại một tờ đã lỗi (mặc định 30 000). */
  retryMs?: number;
  clock?: () => number;
}

type Slot =
  { state: "loading" } | { state: "ready"; value: VetReady } | { state: "failed"; at: number };

/** Kho tải LƯỜI các tờ vệt mới (chỉ PNG): `get` trả ảnh khi ĐÃ nạp và khớp hình học, chưa thì bắt đầu nạp (một lần) và trả `null`. */
export class VetPlainStore {
  private readonly slots = new Map<string, Slot>();
  private readonly retryMs: number;
  private readonly clock: () => number;
  private readonly body: { w: number; h: number } | null;

  constructor(private readonly o: VetPlainStoreOptions) {
    this.retryMs = o.retryMs ?? 30_000;
    this.clock = o.clock ?? (() => Date.now());
    this.body = bodyOfSize(o.size);
  }

  /** Ảnh của tờ `name` nếu ĐÃ nạp xong và khớp hình học; chưa thì bắt đầu nạp (một lần) và trả `null`; lỗi thì thử lại sau `retryMs`. */
  get(name: string): RawImage | null {
    return this.ready(name)?.image ?? null;
  }

  /** Như `get` nhưng trả cả hình học đã dựng SẴN (`VetReady`, dựng một lần lúc nạp xong: vòng nóng của cảnh không cấp object mới). */
  ready(name: string): VetReady | null {
    if (!this.body || !vetFamilyOf(name)) return null;
    const slot = this.slots.get(name);
    if (slot?.state === "ready") return slot.value;
    if (slot?.state === "loading") return null;
    if (slot?.state === "failed" && this.clock() - slot.at < this.retryMs) return null;
    this.slots.set(name, { state: "loading" });
    void this.load(name, this.body);
    return null;
  }

  private async load(name: string, body: { w: number; h: number }): Promise<void> {
    try {
      const image = await this.o.decode(`${this.o.baseUrl}${this.o.size}/${name}.png`);
      const g = vetCellOf(name, body);
      // hình học phải khớp: bề rộng chia hết cho ô (>= 1 cột) và đúng bằng số hàng của họ tờ x chiều cao ô
      const ok =
        image !== null &&
        g !== null &&
        image.w >= g.cell.w &&
        image.w % g.cell.w === 0 &&
        image.h === g.rows * g.cell.h;
      this.slots.set(
        name,
        ok
          ? {
              state: "ready",
              value: {
                sheet: { body, cell: g.cell, margin: g.margin, tints: VET_V2_TINTS },
                image,
              },
            }
          : { state: "failed", at: this.clock() },
      );
    } catch {
      this.slots.set(name, { state: "failed", at: this.clock() });
    }
  }
}

/** Phần của một tờ mà cảnh cần để đặt và nhuộm vệt (tờ cũ `FxSheet` có đủ; tờ mới tự dựng). */
export type VetGeom = Pick<FxSheet, "body" | "cell" | "margin" | "tints">;
export interface VetReady {
  sheet: VetGeom;
  image: RawImage;
}

/** Một vệt cần vẽ ở khung thân này. */
export interface VetFrame {
  /** Tên tờ (làm khoá texture: `avatar-fx-<tờ>[-<hệ>]`). */
  sheet: string;
  /** Ô cắt trong tờ + lề + lật (cùng dạng `fxDrawOf`). */
  draw: FxDraw;
  ready: VetReady;
  /** Dời thêm (px khung thân, hướng nhìn sang phải): ĐÃ đổi dấu `dx` khi hình lật. */
  dx: number;
  dy: number;
}

/**
 * Vệt của khung thân `idx` (0..) hoạt ảnh `anim` hướng `dir` (bốn hoặc tám phía) theo `vet` của bảng neo v2 `a`, hoặc `null` khi KHÔNG có gì để vẽ (khung không khai vệt, tờ chưa nạp / hỏng,
 * cột / hàng ngoài tờ, tờ lạ). Thiếu kho (`undefined`) coi như chưa nạp.
 */
export function vetFrameV2(
  stores: { old?: FxTrailStore; plain?: VetPlainStore },
  a: AvatarAnchors,
  dir: AvatarDir | Dir8,
  anim: string,
  idx: number,
): VetFrame | null {
  const { row, flip } = bakedRowOf8(dir);
  const t = a.frames.get(row)?.get(anim)?.[idx]?.trail;
  if (!t || !Number.isInteger(t.col) || t.col < 0) return null;
  const family = vetFamilyOf(t.sheet);
  if (family) {
    const ready = stores.plain?.ready(t.sheet) ?? null;
    if (!ready) return null;
    const hit = memoGet(t, ready, flip);
    if (hit) return hit;
    const { cell, margin } = ready.sheet;
    const r = family.dirs.indexOf(row);
    if (r < 0 || (t.col + 1) * cell.w > ready.image.w) return null;
    return memoSet(t, ready, flip, {
      sheet: t.sheet,
      draw: {
        sx: t.col * cell.w,
        sy: r * cell.h,
        sw: cell.w,
        sh: cell.h,
        ox: -margin.x,
        oy: -margin.y,
        flipX: flip,
      },
      ready,
      dx: flip ? 0 - t.dx : t.dx, // `0 - x` (không phải `-x`): dx = 0 thì ra 0, không ra -0
      dy: t.dy,
    });
  }
  // tờ cũ (`slash`, `cast_*`): chỉ có hàng `down` / `right` / `up`; hướng chéo mà trỏ vào tờ cũ là gói sai => không vẽ
  if (!stores.old || isDiagonal8(dir)) return null;
  const ready = stores.old.get(t.sheet); // danh sách trắng tên tờ nằm ở `FxTrailStore.get`; tờ chưa nạp thì bắt đầu nạp và trả null
  if (!ready) return null;
  const hit = memoGet(t, ready, flip);
  if (hit) return hit;
  const draw = fxDrawOf(ready.sheet, dir, t.col);
  if (!draw) return null;
  return memoSet(t, ready, flip, {
    sheet: t.sheet,
    draw,
    ready,
    dx: flip ? 0 - t.dx : t.dx,
    dy: t.dy,
  });
}

/**
 * Bộ nhớ đệm VẬT NHẬN DẠNG theo khai `vet` của khung (đối tượng `trail` của bảng neo, sống suốt phiên): cùng một khung, cùng tờ đã nạp (`ready`), cùng chiều lật thì trả lại ĐÚNG đối tượng
 * đã dựng, nên vòng nóng của cảnh (mỗi khung hình, mỗi người đang ra đòn) không cấp object mới. Tờ nạp lại (`ready` khác) thì dựng lại.
 */
const memo = new WeakMap<
  object,
  { ready: VetReady; byFlip: [VetFrame | undefined, VetFrame | undefined] }
>();
function memoGet(t: object, ready: VetReady, flip: boolean): VetFrame | undefined {
  const m = memo.get(t);
  return m && m.ready === ready ? m.byFlip[flip ? 1 : 0] : undefined;
}
function memoSet(t: object, ready: VetReady, flip: boolean, v: VetFrame): VetFrame {
  let m = memo.get(t);
  if (!m || m.ready !== ready) {
    m = { ready, byFlip: [undefined, undefined] };
    memo.set(t, m);
  }
  m.byFlip[flip ? 1 : 0] = v;
  return v;
}
