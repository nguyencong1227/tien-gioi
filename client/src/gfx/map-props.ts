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
  /** Hình xếp cảnh của vùng ẩn (`hidden-dressing.ts`): tên -> các khung. */
  frames: ReadonlyMap<string, readonly PropRectPx[]>;
}

/** Trên lớp ô và lớp nước (-8), dưới mọi thực thể: cùng mức với cảnh không chặn của `WorldScene.createSceneryTrees`. */
export const PROP_FLAT_DEPTH = -7.9;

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

/** Đọc `props.json` (`{ kinds: { <loại>: { frame, ground?, flat? } }, frames?: { <tên>: [khung] } }`). Không bao giờ ném lỗi. */
export function propSheetFromJson(raw: unknown): PropSheet {
  const out = new Map<PropKindId, PropArt>();
  const frames = new Map<string, readonly PropRectPx[]>();
  const sheet = { kinds: out, frames };
  const file = raw as { kinds?: unknown; frames?: unknown } | null | undefined;
  if (file?.frames && typeof file.frames === "object")
    for (const [name, list] of Object.entries(file.frames)) {
      const rects = Array.isArray(list) ? list.map(rectOf) : [];
      if (rects.length > 0 && rects.every((r) => r !== undefined)) frames.set(name, rects);
    }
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
