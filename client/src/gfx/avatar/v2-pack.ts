// Gói hình nhân vật PHIÊN BẢN 2 (tám hướng + động tác ra chiêu mới; N sinh, `client/public/assets/avatar-v2/<cỡ>/`, #2985) sống CẠNH gói bản 1: phần THUẦN (không Phaser, không DOM) của việc chọn gói theo
// từng ngoại hình (#2987, mục 108). Quy tắc: một ngoại hình dùng gói v2 CHỈ KHI mọi tờ lớp nó cần đều CÓ trong v2 (bảng kê `manifest.json`), nếu không thì dùng gói bản 1 y nguyên: người chơi
// không bao giờ mất hình vì v2 còn thiếu món (gói v2 được sinh theo lô, mỗi lô thêm món).
//
// Cách xét "đủ tờ" KHÔNG liệt kê từng lớp: dựng `AvatarArtManifest` của v2 từ bảng kê rồi so TÊN TỆP mà `layerFilesOf` chọn cho cùng ngoại hình ở hai bảng kê (`eligibleForV2`). Mã nào chưa có hình ở v2 thì
// `artCode` quy về mặc định nên tên tệp LỆCH bản 1 -> không đủ. Nhờ vậy mọi luật chọn của bản 1 (y phục theo bậc, ngoại trang, vũ khí theo món, pháp bào theo tên...) tự áp cho cả hai gói.
import type { AvatarState } from "@tien-gioi/shared";
import {
  OUTFIT_BAC,
  layerFilesOf,
  type AvatarArtManifest,
  type AvatarLookSpec,
} from "./look-assets";

/** Thư mục gốc gói v2 trên máy chủ tĩnh (có `/` cuối); tệp ở `<gốc><cỡ>/...`. */
export const AVATAR_V2_BASE_URL = "/assets/avatar-v2/";

/** Tiền tố khoá ngoại hình của gói v2: `avatarLookKey` chỉ phụ thuộc cỡ + tên tệp nên khoá v1 và v2 của cùng hình sẽ TRÙNG nếu không đánh dấu (hai gói là hai kho, hai bảng neo). */
export const V2_KEY_PREFIX = "v2:";
export const isV2Key = (k: string): boolean => k.startsWith(V2_KEY_PREFIX);
export const stripV2Key = (k: string): string => (isV2Key(k) ? k.slice(V2_KEY_PREFIX.length) : k);

/** Kết quả đọc `manifest.json` của gói v2. */
export interface V2Manifest {
  /** Bảng kê dạng bản 1 (chỉ các mã ĐỦ tờ): đưa cho `AvatarLayerStore` của v2 và cho `layerFilesOf`. */
  manifest: AvatarArtManifest;
  /** Nhóm tờ lưới khung CÓ trong gói (`nhom` của bảng kê): bảng neo có thể khai nhiều nhóm hơn (vd `chieu_cao` khai sẵn mà gói chưa có tờ). */
  groups: ReadonlySet<string>;
}

const isObj = (v: unknown): v is Record<string, unknown> =>
  v !== null && typeof v === "object" && !Array.isArray(v);
const GROUP_RE = /^[a-z][a-z0-9_]{0,23}$/;
const ID_RE = /^[a-z][a-z0-9_]{0,39}$/;
const MAX_CODES = 512;

/** Danh sách mã số (bảng kê ghi chuỗi `"1"`, `"12"`): chỉ nhận số nguyên không âm, bỏ trùng, giữ thứ tự; không phải mảng thì rỗng. */
function codes(v: unknown): number[] {
  if (!Array.isArray(v)) return [];
  const out: number[] = [];
  for (const x of v.slice(0, MAX_CODES)) {
    const n =
      typeof x === "number" ? x : typeof x === "string" && /^\d{1,4}$/.test(x) ? Number(x) : NaN;
    if (Number.isInteger(n) && n >= 0 && !out.includes(n)) out.push(n);
  }
  return out;
}
function ids(v: unknown): string[] {
  if (!Array.isArray(v)) return [];
  const out: string[] = [];
  for (const x of v.slice(0, MAX_CODES))
    if (typeof x === "string" && ID_RE.test(x) && !out.includes(x)) out.push(x);
  return out;
}

/**
 * Danh sách TRỘN số và chữ (gói v2 lô 3 ghi chung mã ngoại trang dạng số `"3"` và id món dạng chữ `"bao_hao_quang"` trong cùng một mục `outfit` / `weapon`): tách thành số (mã ngoại trang) và chữ (id).
 * Mỗi phần lọc như `codes` / `ids`.
 */
function mixed(v: unknown): { nums: number[]; names: string[] } {
  return { nums: codes(v), names: ids(v) };
}

/**
 * Đọc `manifest.json` của gói v2 (`{ phien_ban: 2, nhom: [...], mon: { lớp: [mã...] } }`). Dữ liệu từ mạng không tin: sai bản / thiếu nhóm gốc `co_ban` / thiếu thân, tóc, mặt, hài, kiếm, y phục
 * (không dựng nổi một ngoại hình tối thiểu) thì `null` (client ở lại gói bản 1); phần còn lại lọc từng mục. `v1` chỉ để lấy cỡ khung.
 */
export function parseV2Manifest(raw: unknown, v1: AvatarArtManifest): V2Manifest | null {
  if (!isObj(raw) || raw.phien_ban !== 2 || !Array.isArray(raw.nhom) || !isObj(raw.mon))
    return null;
  const nhom = raw.nhom.filter((g): g is string => typeof g === "string" && GROUP_RE.test(g));
  if (!nhom.includes("co_ban") || nhom.length > 8) return null;
  const mon = raw.mon;
  const body = ids(mon.body);
  const outfitAll = mixed(mon.outfit);
  const weaponAll = mixed(mon.weapon);
  const hair = codes(mon.hair);
  const face = codes(mon.face);
  const boots = codes(mon.boots);
  // `outfit` trộn ba loại: id y phục THEO BẬC (`OUTFIT_BAC`), id pháp bào theo TÊN món (chữ khác), mã y phục NGOẠI TRANG (số). `weapon` trộn mã kiếm ngoại trang (số) và id vũ khí trang bị (chữ).
  const bacSet = new Set<string>(OUTFIT_BAC);
  const outfits = [...v1.outfits, ...OUTFIT_BAC].filter(
    (id, i, a) => a.indexOf(id) === i && outfitAll.names.includes(id),
  );
  const outfitItems = outfitAll.names.filter((id) => !bacSet.has(id));
  if (!body.includes("nam") || !body.includes("nu")) return null;
  if (!outfits.length || !hair.length || !face.length || !boots.length || !weaponAll.nums.length)
    return null;
  return {
    manifest: {
      size: v1.size,
      hair,
      face,
      boots,
      weapon: weaponAll.nums,
      ...(weaponAll.names.length ? { weaponItems: weaponAll.names } : {}),
      outfits,
      ...(outfitAll.nums.length ? { outfitCodes: outfitAll.nums } : {}),
      ...(outfitItems.length ? { outfitItems } : {}),
      hat: codes(mon.hat),
      accessory: codes(mon.accessory),
      cloak: codes(mon.cloak),
      states: [], // trạng thái có hình suy từ BẢNG NEO (`AvatarSystem`), không từ bảng kê
    },
    groups: new Set(nhom),
  };
}

/**
 * Ngoại hình này có dùng được gói v2 không: tên tệp lớp (nhóm gốc) mà v2 chọn phải Y HỆT tên bản 1 chọn (`layerFilesOf`), cho MỌI lớp. Lớp có ở bản này mà vắng ở bản kia (vd mũ / phụ kiện / áo
 * choàng mã chưa có ở v2) cũng là lệch.
 */
export function eligibleForV2(
  spec: AvatarLookSpec,
  v1: AvatarArtManifest,
  v2: AvatarArtManifest,
): boolean {
  const a = layerFilesOf(spec, v1) as unknown as Record<string, string | undefined>;
  const b = layerFilesOf(spec, v2) as unknown as Record<string, string | undefined>;
  for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) if (a[k] !== b[k]) return false;
  return true;
}

/**
 * Trạng thái hoạt ảnh gói v2 DÙNG ĐƯỢC: hoạt ảnh của bảng neo mà nhóm tờ của nó có trong gói (`groups`). Bảng neo có thể khai nhóm chưa có tờ (`chieu_cao`): trạng thái thuộc nhóm đó bị loại, để
 * `avatarStateFor` lùi về bậc thường thay vì hỏi tệp không tồn tại.
 */
export function v2States(
  anims: ReadonlyMap<string, { group: string | null }>,
  groups: ReadonlySet<string>,
): ReadonlySet<AvatarState> {
  const out = new Set<AvatarState>();
  for (const [name, a] of anims)
    if (a.group === null || groups.has(a.group)) out.add(name as AvatarState);
  return out;
}
