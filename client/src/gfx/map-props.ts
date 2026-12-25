/**
 * Hình của VẬT ĐẶT TAY (`MapDef.props`, #2663): lư tranh, cửa thất, trận đồ, khe đá... Vùng chặn là dữ liệu ở `shared/` nên có sẵn; ở đây chỉ lo phần nhìn.
 *
 * Tờ hình nằm trong gói `map:<vùng>` (`props.png` + `props.json`). Tệp đến từ máy chủ web nên coi như không tin: loại nào sai thì bỏ loại đó, thiếu cả tờ thì không vẽ gì, game vẫn chạy.
 * Cỡ trên màn hình lấy từ `PROP_KINDS` chứ không từ ảnh, nên hình luôn khớp vùng chặn. Vật cùng loại dùng đúng một hình: máy khách không có gì để lộ chỗ nào đang mở.
 */
import { PROP_KINDS, type PropDef, type PropKindId } from "@tien-gioi/shared";
import { frameInsideImage } from "./scenery/scenery-sprite";

export interface PropRectPx {
  x: number;
  y: number;
  w: number;
  h: number;
}
export interface PropArt {
  /** Hình chính, neo giữa cạnh đáy. */
  frame: PropRectPx;
  /** Hình phụ nằm trên đất trước vật: giữa cạnh TRÊN đặt tại điểm neo. */
  ground?: PropRectPx;
  /** Hình chính cũng nằm trên đất (trận đồ): không bao giờ che người. */
  flat: boolean;
}
export interface PropSheet {
  kinds: ReadonlyMap<PropKindId, PropArt>;
  /** Cảnh xếp sẵn của vùng ẩn, thay cây / đá mặc định (tính lúc dựng hình: client/scripts/canh-quan/xep-han-mai-lu.ts). */
  dress?: Dressing;
}
export interface Dressing {
  /** `flat`: nằm trên đất (sàn băng), dưới cả trận đồ. */
  rects: readonly (PropRectPx & { flat?: boolean })[];
  /** Mỗi vật: `[khung, x, y, màu nhuộm, ô x, ô y, rộng, sâu]`; `x, y` là giữa cạnh đáy (px), bốn số sau là ô chặn nó phủ (0 = không phủ). */
  at: readonly (readonly number[])[];
}

/** Trên lớp ô và lớp nước (-8), dưới mọi thực thể: cùng mức với cảnh không chặn của `WorldScene.createSceneryTrees`. */
export const PROP_FLAT_DEPTH = -7.9;

/** Sàn của cảnh xếp sẵn: trên lớp nước, dưới trận đồ. */
export const DRESS_FLOOR_DEPTH = -7.95;

export const propTextureKey = (mapId: string): string => `map-props:${mapId}`;

/** Gói chứa tờ vật của bản đồ: luôn là gói của CHÍNH nó, kể cả khi nền mượn của vùng khác (`mapArtId`). */
export const propPackId = (mapId: string): string => `map:${mapId}`;

/** Tên tệp trong gói (tương đối với `/packs/`); id lạ thì `null`. */
export function propPackPaths(mapId: string): { json: string; image: string } | null {
  if (!/^[a-z0-9_]{1,40}$/.test(mapId)) return null;
  return { json: `map-${mapId}/props.json`, image: `map-${mapId}/props.png` };
}

function rectOf(v: unknown): PropRectPx | undefined {
  if (!v || typeof v !== "object") return undefined;
  const { x, y, w, h } = v as Record<string, unknown>;
  const ok = [x, y, w, h].every((n) => Number.isInteger(n) && (n as number) >= 0);
  return ok && (w as number) > 0 && (h as number) > 0 ? ({ x, y, w, h } as PropRectPx) : undefined;
}

/** Sai một dòng là bỏ cả bộ: ô chặn không được trống hình. */
function dressOf(v: unknown): Dressing | undefined {
  const { rects, at } = (v ?? {}) as { rects?: unknown; at?: unknown };
  if (!Array.isArray(rects) || !Array.isArray(at) || at.length === 0) return undefined;
  const ok =
    rects.every(rectOf) &&
    at.every(
      (a) =>
        Array.isArray(a) &&
        a.length === 8 &&
        a.every((n) => Number.isInteger(n) && n >= 0) &&
        a[0] < rects.length &&
        a[6] <= 4 &&
        a[7] <= 4,
    );
  return ok ? { rects, at } : undefined;
}

/** Đọc `props.json` (`{ kinds: { <loại>: { frame, ground?, flat? } }, dress? }`). Không bao giờ ném lỗi. */
export function propSheetFromJson(raw: unknown): PropSheet {
  const out = new Map<PropKindId, PropArt>();
  const file = raw as { kinds?: unknown; dress?: unknown } | null | undefined;
  const dress = dressOf(file?.dress);
  const sheet = { kinds: out, ...(dress ? { dress } : {}) };
  const kinds = file?.kinds;
  if (!kinds || typeof kinds !== "object") return sheet;
  for (const id of Object.keys(PROP_KINDS) as PropKindId[]) {
    if (!Object.hasOwn(kinds, id)) continue;
    const k = (kinds as Record<string, Record<string, unknown> | null>)[id];
    const frame = rectOf(k?.frame);
    if (!frame) continue;
    const ground = rectOf(k?.ground);
    out.set(id, { frame, ...(ground ? { ground } : {}), flat: k?.flat === true });
  }
  return sheet;
}

export interface PropSprite {
  /** Tên khung thêm vào texture của tờ. */
  name: string;
  rect: PropRectPx;
  x: number;
  y: number;
  originY: 0 | 1;
  scale: number;
  depth: number;
  /** Đứng thẳng: che được người nên vào bộ mờ và bộ xếp đồ rơi. */
  standing: boolean;
}

/** Danh sách sprite cần dựng. Loại không có hình, hoặc khung nằm ngoài ảnh, thì bỏ qua. */
export function planMapProps(
  props: readonly PropDef[],
  sheet: PropSheet,
  image: { width: number; height: number },
): PropSprite[] {
  const out: PropSprite[] = [];
  for (const p of props) {
    const art = sheet.kinds.get(p.kind);
    if (!art || !frameInsideImage(art.frame, image.width, image.height)) continue;
    const scale = PROP_KINDS[p.kind].w / art.frame.w;
    if (art.ground && frameInsideImage(art.ground, image.width, image.height))
      out.push({
        name: `prop:${p.kind}:ground`,
        rect: art.ground,
        x: p.x,
        y: p.y,
        originY: 0,
        scale,
        depth: PROP_FLAT_DEPTH,
        standing: false,
      });
    out.push({
      name: `prop:${p.kind}`,
      rect: art.frame,
      x: p.x,
      y: p.y,
      originY: 1,
      scale,
      depth: art.flat ? PROP_FLAT_DEPTH : p.y,
      standing: !art.flat,
    });
  }
  return out;
}
