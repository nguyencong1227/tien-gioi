/**
 * Kiểm `scenery.json` của gói `map:<id>` (`docs/THIET_KE_CANH_DA_DANG.md` mục 2.2). Tệp đến từ máy chủ web nên KHÔNG TIN (mẫu `sanitizeVisualMap`): sai BẤT KỲ điều nào là bỏ CẢ tệp
 * (cảnh vẽ như hiện nay), trả lý do đầu tiên để chẩn đoán. Thuần, không bao giờ ném lỗi.
 */
import {
  CLUSTER_WHERE,
  DENSITIES,
  FOOTPRINTS,
  GROWS,
  SCENERY_GROUPS,
  type ClusterDef,
  type ClusterWhere,
  type FarDef,
  type FxDef,
  type Grow,
  type Priority,
  type SceneryCatalog,
  type SceneryFrame,
  type SceneryGroup,
  type SceneryKind,
  type SceneryLimits,
} from "./scenery-types";

export type SceneryParse = { ok: true; catalog: SceneryCatalog } | { ok: false; error: string };

const isObj = (v: unknown): v is Record<string, unknown> =>
  typeof v === "object" && v !== null && !Array.isArray(v);
const isInt = (v: unknown, lo: number, hi: number): v is number =>
  typeof v === "number" && Number.isInteger(v) && v >= lo && v <= hi;
const SLUG = /^[a-z0-9_]+$/;
const MAX_CLUSTERS = 16;
const MAX_FAR = 4;
const MAX_FX = 4;
const MAX_MEMBERS = 8;

const bad = (error: string): SceneryParse => ({ ok: false, error });

/** Id `<mapId>.<nhóm>.<slug>`: trả nhóm (hoặc `null` nếu sai dạng / sai bản đồ). */
function idGroup(id: unknown, mapId: string): string | null {
  if (typeof id !== "string") return null;
  const parts = id.split(".");
  if (parts.length !== 3 || parts[0] !== mapId || !SLUG.test(parts[2]!)) return null;
  return parts[1]!;
}

function parsePriority(v: unknown): Priority | null {
  return v === 1 || v === 2 || v === 3 ? v : null;
}

/**
 * Đọc `raw` (đối tượng JSON): `{ version: 1, mapId, frames: { <tên>: { x, y, w, h, ax?, ay? } }, kinds: [...], clusters: [...], far: [...], fx: [...] }`.
 * `expectMapId` = bản đồ đang chơi (tệp của bản đồ khác bị bỏ), `limits` = cỡ ảnh tileset đã nối dài + trần số loại / khung.
 */
export function sanitizeScenery(
  raw: unknown,
  expectMapId: string,
  limits: SceneryLimits,
): SceneryParse {
  if (!isObj(raw)) return bad("không phải đối tượng");
  if (raw.version !== 1) return bad("version phải là 1");
  if (raw.mapId !== expectMapId)
    return bad(`mapId ${String(raw.mapId)} khác bản đồ ${expectMapId}`);

  // ---- khung hình
  if (!isObj(raw.frames)) return bad("frames không phải đối tượng");
  const frames = new Map<string, SceneryFrame>();
  for (const name of Object.keys(raw.frames)) {
    if (frames.size >= limits.maxFrames) return bad(`quá ${limits.maxFrames} khung`);
    const f = raw.frames[name];
    if (!SLUG.test(name)) return bad(`tên khung "${name}" sai dạng`);
    if (!isObj(f)) return bad(`khung ${name} không phải đối tượng`);
    if (!isInt(f.w, 1, 256) || !isInt(f.h, 1, 256))
      return bad(`khung ${name}: w / h phải nguyên 1..256`);
    if (!isInt(f.x, 0, limits.imageW) || !isInt(f.y, 0, limits.imageH))
      return bad(`khung ${name}: x / y ngoài ảnh`);
    if (f.x + f.w > limits.imageW || f.y + f.h > limits.imageH)
      return bad(`khung ${name} tràn ra ngoài ảnh ${limits.imageW}x${limits.imageH}`);
    const fr: SceneryFrame = { x: f.x, y: f.y, w: f.w, h: f.h };
    if (f.ax !== undefined) {
      if (!isInt(f.ax, 0, f.w)) return bad(`khung ${name}: ax ngoài khung`);
      fr.ax = f.ax;
    }
    if (f.ay !== undefined) {
      if (!isInt(f.ay, 0, f.h)) return bad(`khung ${name}: ay ngoài khung`);
      fr.ay = f.ay;
    }
    if (f.cells !== undefined) {
      // cảnh chặn nhiều ô (lát 3b-3): mỗi phần tử `hàng * 22 + cột` của ảnh đã nối, dài đúng (w / 16) x (h / 16), khung chia hết 16
      const n = (f.w / 16) * (f.h / 16);
      if (
        f.w % 16 !== 0 ||
        f.h % 16 !== 0 ||
        !Array.isArray(f.cells) ||
        f.cells.length !== n ||
        !f.cells.every((c) => isInt(c, 0, 65535))
      )
        return bad(`khung ${name}: cells phải là ${n} số nguyên 0..65535 (khung chia hết 16)`);
      fr.cells = [...(f.cells as number[])];
    }
    frames.set(name, fr);
  }

  // ---- loại (cây / thảm / cảnh)
  if (!Array.isArray(raw.kinds)) return bad("kinds không phải mảng");
  if (raw.kinds.length > limits.maxKinds) return bad(`quá ${limits.maxKinds} loại`);
  const kinds: SceneryKind[] = [];
  const kindIds = new Set<string>();
  for (const k of raw.kinds) {
    if (!isObj(k)) return bad("một loại không phải đối tượng");
    const group = idGroup(k.id, expectMapId);
    if (group === null || !(SCENERY_GROUPS as readonly string[]).includes(group))
      return bad(`id loại "${String(k.id)}" sai dạng <bản đồ>.<cay|tham|canh>.<slug>`);
    const id = k.id as string;
    if (kindIds.has(id)) return bad(`trùng id ${id}`);
    kindIds.add(id);
    if (typeof k.blocks !== "boolean") return bad(`${id}: blocks phải là boolean`);
    if (group === "tham" && k.blocks) return bad(`${id}: thảm thực vật không bao giờ chặn`);
    // `canh` chặn thì nằm trên T.Rock, `cay` chặn thì nằm trên T.Tree; `cay` không chặn là vô nghĩa (cây là vật chặn)
    if (group === "cay" && !k.blocks) return bad(`${id}: cây phải là vật chặn`);
    if (!isInt(k.w, 1, 3) || !isInt(k.d, 1, 3)) return bad(`${id}: chân w / d phải nguyên 1..3`);
    if (!FOOTPRINTS.some(([w, d]) => w === k.w && d === k.d))
      return bad(`${id}: chân ${k.w}x${k.d} không thuộc 1x1 / 2x1 / 1x2 / 2x2 / 3x3`);
    if (group === "tham" && (k.w !== 1 || k.d !== 1)) return bad(`${id}: thảm thực vật chỉ 1x1`);
    if (!isInt(k.height, 1, 8)) return bad(`${id}: height phải nguyên 1..8`);
    if (k.height < k.d) return bad(`${id}: height ${k.height} nhỏ hơn chiều sâu chân ${k.d}`);
    // vật cao >= 3 mà đi xuyên qua được làm người biến mất giữa tán (mục 2.1): phải chặn
    if (!k.blocks && k.height >= 3) return bad(`${id}: vật không chặn cao ${k.height} >= 3 bị cấm`);
    if (group === "tham" && k.height !== 1) return bad(`${id}: thảm thực vật cao 1`);
    const shapes = k.shapes ?? 1;
    if (!isInt(shapes, 1, 4)) return bad(`${id}: shapes phải nguyên 1..4`);
    if (
      !Array.isArray(k.frames) ||
      k.frames.length < 1 ||
      k.frames.length > 4 * shapes ||
      k.frames.length % shapes !== 0
    )
      return bad(`${id}: frames phải là mảng 1..4 tên khung (nhân số dáng ${shapes})`);
    if (k.free !== undefined && (k.free !== true || k.blocks || group !== "canh"))
      return bad(`${id}: free chỉ dùng cho cảnh không chặn`);
    for (const f of k.frames)
      if (typeof f !== "string" || !frames.has(f))
        return bad(`${id}: khung "${String(f)}" không có trong frames`);
    if (!(DENSITIES as readonly unknown[]).includes(k.density)) return bad(`${id}: density sai`);
    if (!Array.isArray(k.grows) || k.grows.length < 1 || k.grows.length > GROWS.length)
      return bad(`${id}: grows phải là mảng không rỗng`);
    const growSeen = new Set<unknown>();
    for (const g of k.grows) {
      if (!(GROWS as readonly unknown[]).includes(g)) return bad(`${id}: grows "${String(g)}" sai`);
      if (growSeen.has(g)) return bad(`${id}: grows trùng "${String(g)}"`);
      growSeen.add(g);
    }
    const priority = parsePriority(k.priority);
    if (priority === null) return bad(`${id}: priority phải là 1, 2 hoặc 3`);
    kinds.push({
      id,
      group: group as SceneryGroup,
      blocks: k.blocks,
      w: k.w,
      d: k.d,
      height: k.height,
      frames: [...(k.frames as string[])],
      density: k.density as SceneryKind["density"],
      grows: [...(k.grows as Grow[])],
      priority,
      ...(shapes > 1 ? { shapes } : {}),
      ...(k.free === true ? { free: true } : {}),
    });
  }

  // ---- khóm cỏ cao + xê dịch (bản đồ vẽ riêng)
  const tall: unknown = raw.tall;
  if (
    tall !== undefined &&
    (!Array.isArray(tall) ||
      tall.length < 1 ||
      tall.length > 16 ||
      !tall.every((f) => typeof f === "string" && frames.has(f)))
  )
    return bad("tall phải là mảng 1..16 tên khung có trong frames");
  if (raw.jitter !== undefined && typeof raw.jitter !== "boolean")
    return bad("jitter phải là boolean");
  if (raw.noFlip !== undefined && typeof raw.noFlip !== "boolean")
    return bad("noFlip phải là boolean");

  // ---- cụm
  const clusterList: unknown = raw.clusters ?? [];
  if (!Array.isArray(clusterList) || clusterList.length > MAX_CLUSTERS)
    return bad(`clusters phải là mảng <= ${MAX_CLUSTERS}`);
  const clusters: ClusterDef[] = [];
  const clusterIds = new Set<string>();
  for (const c of clusterList) {
    if (!isObj(c)) return bad("một cụm không phải đối tượng");
    if (idGroup(c.id, expectMapId) !== "cum")
      return bad(`id cụm "${String(c.id)}" sai dạng <bản đồ>.cum.<slug>`);
    const id = c.id as string;
    if (clusterIds.has(id)) return bad(`trùng id cụm ${id}`);
    clusterIds.add(id);
    if (!Array.isArray(c.members) || c.members.length < 1 || c.members.length > MAX_MEMBERS)
      return bad(`${id}: members phải là mảng 1..${MAX_MEMBERS}`);
    for (const m of c.members)
      if (typeof m !== "string" || !kindIds.has(m))
        return bad(`${id}: thành viên "${String(m)}" không phải loại của bản đồ`);
    if (!(CLUSTER_WHERE as readonly unknown[]).includes(c.where)) return bad(`${id}: where sai`);
    if (!isInt(c.minSize, 1, 24) || !isInt(c.maxSize, 1, 24) || c.minSize > c.maxSize)
      return bad(`${id}: minSize / maxSize phải nguyên 1..24 và minSize <= maxSize`);
    clusters.push({
      id,
      members: [...(c.members as string[])],
      where: c.where as ClusterWhere,
      minSize: c.minSize,
      maxSize: c.maxSize,
    });
  }

  // ---- lớp xa + hiệu ứng
  const far: FarDef[] = [];
  const farList: unknown = raw.far ?? [];
  if (!Array.isArray(farList) || farList.length > MAX_FAR)
    return bad(`far phải là mảng <= ${MAX_FAR}`);
  for (const f of farList) {
    if (!isObj(f)) return bad("một lớp xa không phải đối tượng");
    if (idGroup(f.id, expectMapId) !== "xa")
      return bad(`id lớp xa "${String(f.id)}" sai dạng <bản đồ>.xa.<slug>`);
    if (typeof f.frame !== "string" || !frames.has(f.frame))
      return bad(`${String(f.id)}: khung "${String(f.frame)}" không có`);
    const priority = parsePriority(f.priority);
    if (priority === null) return bad(`${String(f.id)}: priority sai`);
    far.push({ id: f.id as string, frame: f.frame, priority });
  }
  const fx: FxDef[] = [];
  const fxList: unknown = raw.fx ?? [];
  if (!Array.isArray(fxList) || fxList.length > MAX_FX) return bad(`fx phải là mảng <= ${MAX_FX}`);
  for (const f of fxList) {
    if (!isObj(f)) return bad("một hiệu ứng không phải đối tượng");
    if (idGroup(f.id, expectMapId) !== "fx")
      return bad(`id hiệu ứng "${String(f.id)}" sai dạng <bản đồ>.fx.<slug>`);
    if (typeof f.particle !== "string" || !SLUG.test(f.particle))
      return bad(`${String(f.id)}: particle sai`);
    const priority = parsePriority(f.priority);
    if (priority === null) return bad(`${String(f.id)}: priority sai`);
    fx.push({ id: f.id as string, particle: f.particle, priority });
  }

  return {
    ok: true,
    catalog: {
      mapId: expectMapId,
      frames,
      kinds,
      clusters,
      far,
      fx,
      ...(tall !== undefined ? { tall: [...(tall as string[])] } : {}),
      ...(raw.jitter === true ? { jitter: true } : {}),
      ...(raw.noFlip === true ? { noFlip: true } : {}),
    },
  };
}
