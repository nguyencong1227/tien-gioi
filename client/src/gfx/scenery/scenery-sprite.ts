/**
 * Hình của MỘT cây cảnh quan (L4 của #2141, lát 2): thuần, không đụng Phaser (`WorldScene.createSceneryTrees` chỉ việc dựng sprite theo kết quả).
 *
 * - **Khung THẬT** (tờ cảnh quan của Dev I, bảng khung -> `scenery.json`): `kind.frames[variant]` là tên khung khác khung tạm `tg_tree`, và catalog có toạ độ khung đó.
 *   Vẽ nguyên màu (không nhuộm / không phóng thêm: hình đã vẽ đúng cỡ), neo ở GỐC THÂN (`ax` / `ay` của khung, mặc định giữa đáy) thay vì cố định `(0.5, 1)`.
 * - **Khung TẠM** (`tg_tree`, hoặc tên khung không có trong catalog): như L2: khung `tg-tree` của tileset, nhuộm + phóng theo `looks`, neo giữa đáy.
 *
 * Khung thật chưa có trong ảnh (tệp `scenery.json` mới mà ảnh tileset cũ trong bộ nhớ đệm): `frameInsideImage` sai thì bên dựng sprite ném lỗi, `applyScenery` giữ cây mặc định.
 */
import type { PlacedScenery, SceneryFrame, SceneryKind, ScenerySet } from "./scenery-types";
import type { Occluder } from "./occlusion";
import { hash01 } from "../map-decor";
import { VISUAL_TREE_BASE_INSET } from "../map-visual";
import { TEMP_FRAME_ID, type TempLook } from "./scenery-temp";

/** Tên khung trong texture Phaser cho khung thật `name` của catalog (tiền tố `sc:` không đụng `tg-tree` / khung của tileset). */
export const sceneryFrameKey = (name: string): string => `sc:${name}`;

export interface TreeSpriteSpec {
  /** `null` = hình tạm (bên dựng dùng khung `tg-tree`); khác `null` = khung thật cần có trong texture. */
  real: { key: string; rect: SceneryFrame } | null;
  /** Gốc của sprite (0..1): điểm neo = chân thân cây (cảnh: giữa đáy khuôn chân). Khi LẬT ngang dùng `spriteOriginX`. */
  originX: number;
  originY: number;
  /** Lùi gốc lên khỏi đáy khuôn chân (px thế giới): cây 3 px (gốc nằm trong ô, `VISUAL_TREE_BASE_INSET`), cảnh 0 (khung vẽ đúng 16 px mỗi ô chân, đáy khớp đáy ô). */
  baseInset: number;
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
  const baseInset = kind.group === "cay" ? VISUAL_TREE_BASE_INSET : 0;
  if (name !== undefined && rect) {
    return {
      real: { key: sceneryFrameKey(name), rect },
      originX: (rect.ax ?? rect.w / 2) / rect.w,
      originY: (rect.ay ?? rect.h) / rect.h,
      baseInset,
      scale: 1,
    };
  }
  const tint = look?.tints[variant];
  return {
    real: null,
    originX: 0.5,
    originY: 1,
    baseInset,
    scale: look?.scale ?? 1,
    ...(tint !== undefined && tint !== 0xffffff ? { tint } : {}),
  };
}

/**
 * Gốc ngang của sprite khi `flip` (lật ngang): Phaser lật nội dung TRONG hộp của sprite nên điểm neo `ax` nhảy sang `w - ax`; bù bằng `1 - originX` để gốc thân vẫn đứng đúng ô chân
 * (neo giữa `0.5` thì không đổi). Nit của A ở #2245: khung có `ax` lệch giữa (cây nghiêng, cổ thụ có rễ một bên) sẽ đứng lệch `w - 2 * ax` px nếu không bù.
 */
export const spriteOriginX = (originX: number, flip: boolean): number =>
  flip ? 1 - originX : originX;

/** Cảnh CHẶN (đá nền 1x1 Cao 1, đá tảng...): đứng trên ô `T.Rock`, thay hình ô đá mặc định (GID 622 ở lớp `decor`). */
export const isBlockingScene = (p: PlacedScenery): boolean =>
  p.kind.group === "canh" && p.kind.blocks;

/** Mọi cảnh chặn đã rải: vật cao >= 2 ô ở `objects`, đá nền Cao 1 ở `floor` (cùng phủ ô `T.Rock`, cùng vẽ bằng sprite). Thứ tự: `objects` trước, rồi `floor`. */
export function blockingScenes(set: ScenerySet): PlacedScenery[] {
  const out: PlacedScenery[] = [];
  for (const p of set.objects) if (isBlockingScene(p)) out.push(p);
  for (const p of set.floor) if (isBlockingScene(p)) out.push(p);
  return out;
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

/** Xê dịch hình (px thế giới) của cây 1x1: ngang -6..6, lên 0..8, luôn chẵn, tất định theo ô. Vật khác và cây nhiều ô: `[0, 0]`. */
export function treeJitter(p: PlacedScenery): readonly [number, number] {
  if (p.kind.group !== "cay" || p.kind.w !== 1 || p.kind.d !== 1) return [0, 0];
  return [
    (Math.floor(hash01(p.x, p.y, 1, 0x73) * 7) - 3) * 2,
    0 - Math.floor(hash01(p.x, p.y, 2, 0x73) * 5) * 2,
  ];
}
