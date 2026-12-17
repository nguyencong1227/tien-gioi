/**
 * Bộ chuyển đổi MỎNG `scenery.json` của gói `map:<id>` -> `SceneryCatalog` + hình tạm (L1b của #2146 / #2162, `docs/THIET_KE_CANH_DA_DANG.md` mục 12).
 *
 * KHÔNG phải bộ kiểm: client không chứa `sanitizeScenery` (~2 KiB gzip; điều kiện của A ở #2164). Tệp `scenery.json` do `client/scripts/dung-canh-quan.mjs`
 * sinh từ `docs/canh-quan/<id>.md` và được kiểm Ở TEST (`dung-canh-quan.test.ts`: `sanitizeScenery` + bộ rải + `sceneryViolations`), nên ở đây chỉ ĐỔI dạng
 * (mảng -> `Map`, chép từng trường được biết, không để khoá lạ lọt vào catalog). Mọi lỗi (tệp hỏng, sai dạng) trả `null`: bên gọi GIỮ cây mặc định.
 * Chốt chặn đầu ra không nằm ở đây mà ở `applyScenery` (chỉ thay cây khi phủ ĐÚNG số ô `T.Tree`). Không bao giờ ném lỗi.
 */
import type { SceneryCatalog, SceneryFrame, SceneryGroup, SceneryKind } from "./scenery-types";
import type { TempLook } from "./scenery-temp";

export interface SceneryPackData {
  catalog: SceneryCatalog;
  /** Hình TẠM theo id loại (chỉ `cay`): màu nhuộm + độ phóng. Bỏ khi có hình thật (L4). */
  looks: ReadonlyMap<string, TempLook>;
}

type Obj = Record<string, unknown>;
const obj = (v: unknown): Obj | null =>
  typeof v === "object" && v !== null && !Array.isArray(v) ? (v as Obj) : null;
const arr = (v: unknown): unknown[] | null => (Array.isArray(v) ? v : null);

/** Chép `k.id`: dạng `<bản đồ>.<nhóm>.<slug>`, nhóm là phần giữa. */
const groupOf = (id: string): SceneryGroup => id.split(".")[1] as SceneryGroup;

/**
 * Đổi `raw` (đối tượng JSON đã `JSON.parse`) thành dữ liệu cho bộ rải. `null` khi sai dạng ở mức cấu trúc (không phải đối tượng, `version` / `mapId` không khớp,
 * `kinds` / `frames` không đúng kiểu) hoặc có bất kỳ lỗi nào khi đổi.
 */
export function sceneryFromPackJson(raw: unknown, mapId: string): SceneryPackData | null {
  try {
    const o = obj(raw);
    if (!o || o.version !== 1 || o.mapId !== mapId) return null;
    const rawFrames = obj(o.frames);
    const rawKinds = arr(o.kinds);
    if (!rawFrames || !rawKinds) return null;

    const frames = new Map<string, SceneryFrame>();
    for (const name of Object.keys(rawFrames)) {
      const f = obj(rawFrames[name]);
      if (!f) return null;
      const fr: SceneryFrame = {
        x: f.x as number,
        y: f.y as number,
        w: f.w as number,
        h: f.h as number,
      };
      if (f.ax !== undefined) fr.ax = f.ax as number;
      if (f.ay !== undefined) fr.ay = f.ay as number;
      frames.set(name, fr);
    }

    const kinds: SceneryKind[] = [];
    for (const kv of rawKinds) {
      const k = obj(kv);
      if (!k || typeof k.id !== "string") return null;
      kinds.push({
        id: k.id,
        group: groupOf(k.id),
        blocks: k.blocks as boolean,
        w: k.w as number,
        d: k.d as number,
        height: k.height as number,
        frames: [...(k.frames as string[])],
        density: k.density as SceneryKind["density"],
        grows: [...(k.grows as SceneryKind["grows"][number][])],
        priority: k.priority as SceneryKind["priority"],
      });
    }

    const clusters = (arr(o.clusters) ?? []).map((cv) => {
      const c = obj(cv)!;
      return {
        id: c.id as string,
        members: [...(c.members as string[])],
        where: c.where as SceneryCatalog["clusters"][number]["where"],
        minSize: c.minSize as number,
        maxSize: c.maxSize as number,
      };
    });
    const far = (arr(o.far) ?? []).map((fv) => {
      const f = obj(fv)!;
      return { id: f.id as string, frame: f.frame as string, priority: f.priority as 1 | 2 | 3 };
    });
    const fx = (arr(o.fx) ?? []).map((fv) => {
      const f = obj(fv)!;
      return {
        id: f.id as string,
        particle: f.particle as string,
        priority: f.priority as 1 | 2 | 3,
      };
    });

    const looks = new Map<string, TempLook>();
    const rawLooks = obj(o.looks);
    if (rawLooks)
      for (const id of Object.keys(rawLooks)) {
        const l = obj(rawLooks[id])!;
        looks.set(id, { scale: l.scale as number, tints: [...(l.tints as number[])] });
      }

    return { catalog: { mapId, frames, kinds, clusters, far, fx }, looks };
  } catch {
    return null;
  }
}
