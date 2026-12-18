/**
 * Hình của MỘT cây cảnh quan (L4 của #2141, lát 2): thuần, không đụng Phaser (`WorldScene.createSceneryTrees` chỉ việc dựng sprite theo kết quả).
 *
 * - **Khung THẬT** (tờ cảnh quan của Dev I, bảng khung -> `scenery.json`): `kind.frames[variant]` là tên khung khác khung tạm `tg_tree`, và catalog có toạ độ khung đó.
 *   Vẽ nguyên màu (không nhuộm / không phóng thêm: hình đã vẽ đúng cỡ), neo ở GỐC THÂN (`ax` / `ay` của khung, mặc định giữa đáy) thay vì cố định `(0.5, 1)`.
 * - **Khung TẠM** (`tg_tree`, hoặc tên khung không có trong catalog): như L2: khung `tg-tree` của tileset, nhuộm + phóng theo `looks`, neo giữa đáy.
 *
 * Khung thật chưa có trong ảnh (tệp `scenery.json` mới mà ảnh tileset cũ trong bộ nhớ đệm): `frameInsideImage` sai thì bên dựng sprite ném lỗi, `applyScenery` giữ cây mặc định.
 */
import type { PlacedScenery, SceneryFrame, SceneryKind } from "./scenery-types";
import type { Occluder } from "./occlusion";
import { TEMP_FRAME_ID, type TempLook } from "./scenery-temp";

/** Tên khung trong texture Phaser cho khung thật `name` của catalog (tiền tố `sc:` không đụng `tg-tree` / khung của tileset). */
export const sceneryFrameKey = (name: string): string => `sc:${name}`;

export interface TreeSpriteSpec {
  /** `null` = hình tạm (bên dựng dùng khung `tg-tree`); khác `null` = khung thật cần có trong texture. */
  real: { key: string; rect: SceneryFrame } | null;
  /** Gốc của sprite (0..1): điểm neo = chân thân cây. */
  originX: number;
  originY: number;
  /** Hệ số phóng THÊM nhân với `TILE / VISUAL_TILE` (1 với khung thật). */
  scale: number;
  /** Màu nhuộm (chỉ hình tạm); `undefined` = không nhuộm. */
  tint?: number;
}

/** Hình của biến thể `variant` của loại `kind`. `look` là hình tạm theo loại (chỉ dùng khi khung là khung tạm). */
export function treeSpriteOf(
  kind: SceneryKind,
  variant: number,
  frames: ReadonlyMap<string, SceneryFrame>,
  look: TempLook | undefined,
): TreeSpriteSpec {
  const name = kind.frames[variant] ?? kind.frames[0];
  const rect = name !== undefined && name !== TEMP_FRAME_ID ? frames.get(name) : undefined;
  if (name !== undefined && rect) {
    return {
      real: { key: sceneryFrameKey(name), rect },
      originX: (rect.ax ?? rect.w / 2) / rect.w,
      originY: (rect.ay ?? rect.h) / rect.h,
      scale: 1,
    };
  }
  const tint = look?.tints[variant];
  return {
    real: null,
    originX: 0.5,
    originY: 1,
    scale: look?.scale ?? 1,
    ...(tint !== undefined && tint !== 0xffffff ? { tint } : {}),
  };
}

/** Khung `rect` nằm TRỌN trong ảnh `w` x `h` (Phaser không báo lỗi khi khung tràn ra ngoài: chỉ vẽ ô trống / rác). */
export function frameInsideImage(rect: SceneryFrame, w: number, h: number): boolean {
  return (
    Number.isFinite(rect.x + rect.y + rect.w + rect.h) &&
    rect.x >= 0 &&
    rect.y >= 0 &&
    rect.w > 0 &&
    rect.h > 0 &&
    rect.x + rect.w <= w &&
    rect.y + rect.h <= h
  );
}

/** Phần của `Phaser.GameObjects.Image` mà bộ mờ che người cần (để thử không cần Phaser). */
export interface ImageBox {
  x: number;
  y: number;
  originX: number;
  originY: number;
  displayWidth: number;
  displayHeight: number;
}

/**
 * Hộp che người của một sprite cây: `x` = GIỮA hình (không phải điểm neo: khung thật có thể neo lệch giữa), `baseY` = y của điểm neo (độ sâu và ngưỡng "đứng sau"), `h` = phần hình
 * PHÍA TRÊN điểm neo (phần dưới neo, nếu có, không che người đứng sau). Với neo mặc định `(0.5, 1)` cho đúng `{ x, y, displayWidth, displayHeight }` như trước.
 */
export function occluderOfImage(im: ImageBox): Occluder {
  return {
    x: im.x + (0.5 - im.originX) * im.displayWidth,
    baseY: im.y,
    w: im.displayWidth,
    h: im.displayHeight * im.originY,
  };
}

/** Sprite cây của `placed` dùng chung hình theo (loại, biến thể): bản nhớ để không dựng lại mỗi sprite (vài nghìn cây một bản đồ). */
export class TreeSpriteCache {
  private readonly byKind = new Map<SceneryKind, (TreeSpriteSpec | undefined)[]>();
  constructor(
    private readonly frames: ReadonlyMap<string, SceneryFrame>,
    private readonly looks: ReadonlyMap<string, TempLook>,
  ) {}
  get(p: PlacedScenery): TreeSpriteSpec {
    let arr = this.byKind.get(p.kind);
    if (!arr) this.byKind.set(p.kind, (arr = []));
    return (arr[p.variant] ??= treeSpriteOf(
      p.kind,
      p.variant,
      this.frames,
      this.looks.get(p.kind.id),
    ));
  }
}
