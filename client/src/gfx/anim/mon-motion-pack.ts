/**
 * GÓI quái nhiều khung (#2659 lát 2; A chốt 24/12 ở comment #2659: dùng cơ chế gói `atlas:<tên>`, KHÔNG nâng trần 256 KB / 1024 px cao, tách gói theo họ, bậc Thấp giữ đường cũ). Phần THUẦN
 * (không Phaser): khai báo gói, đọc `mon-motion.json`, kiểm đủ khung, luật theo bậc đồ hoạ. Phần Phaser ở `WorldScene` (nạp, gắn `MonMotionTracker`).
 *
 * KHÁC gói `atlas-overlay.ts` (`MONSTER_ATLAS_PACKS`: khung THAY THẾ của loài ở chương sau, trùng tên khung bí danh): gói chuyển động chứa khung MỚI `mon-<loài>-<động tác>-<số>` và KHÔNG
 * thay khung cũ; một loài có thể ở cả hai loại gói (vd Tàn Ảnh Hạt), nên đăng ký RIÊNG, khoá texture RIÊNG (`atlas-mot-<tên>`). Tệp của gói (`client/public/packs/atlas-<tên>/`):
 * `atlas.png` + `atlas.json` (khung), `mon-motion.json` (`{ "<loài>": <manifest v1> }`, xem `docs/QUAI_NHIEU_KHUNG.md`). Đóng gói bằng `client/scripts/quai-khung/dong-goi.ts` SAU khi người dùng tick hình;
 * loài chưa tick không có trong `MOTION_PACKS` và đi đường cũ.
 */
import { atlasPackId } from "../packs";
import { monFrameName, parseMonMotion, type MonAction, type MonMotionDef } from "./mon-motion";
import packList from "./mon-motion-packs.json";

export interface MotionPack {
  readonly name: string;
  readonly packId: string;
  /** Khoá texture của gói trong Phaser. */
  readonly key: string;
  readonly image: string;
  readonly json: string;
  readonly motionJson: string;
  /** Bản đồ (id phòng) cần gói; vào là xin gói. */
  readonly maps: readonly string[];
  /** Loài có khung chuyển động trong gói. */
  readonly kinds: readonly string[];
}

export function defMotionPack(
  name: string,
  maps: readonly string[],
  kinds: readonly string[],
): MotionPack {
  return {
    name,
    packId: atlasPackId(name),
    key: `atlas-mot-${name}`,
    image: `atlas-${name}/atlas.png`,
    json: `atlas-${name}/atlas.json`,
    motionJson: `atlas-${name}/mon-motion.json`,
    maps,
    kinds,
  };
}

/** Một dòng của `mon-motion-packs.json` (tệp SINH bởi `client/scripts/quai-khung/dong-goi.ts`, đừng sửa tay). */
export interface MotionPackEntry {
  readonly name: string;
  readonly maps: readonly string[];
  readonly kinds: readonly string[];
}

/**
 * Mọi gói chuyển động, đọc từ `mon-motion-packs.json` (JSON để `check:budget` chạy bằng node thuần cũng đọc được). RỖNG cho tới khi người dùng tick hình quái nhiều khung rồi chạy
 * `npm run quai-khung:dong-goi -w server` (một loài chỉ thuộc MỘT gói chuyển động; `dong-goi.test.ts` canh bảng này khớp thư mục gói trên đĩa).
 */
export const MOTION_PACKS: readonly MotionPack[] = (packList as readonly MotionPackEntry[]).map(
  (p) => defMotionPack(p.name, p.maps, p.kinds),
);

/** Danh sách gói tra cứu được (test thay bằng bảng giả). */
export interface MotionRegistry {
  packOfKind(kind: string): MotionPack | undefined;
  packsOfMap(mapId: string): MotionPack[];
  /** Mọi gói đã khai (để gỡ gói không còn cần khi đổi bản đồ). */
  all(): readonly MotionPack[];
}

export function motionRegistry(packs: readonly MotionPack[]): MotionRegistry {
  // `Map` (không phải object): id lạ như "constructor" không trùng thuộc tính của Object
  const byKind = new Map(packs.flatMap((p) => p.kinds.map((k) => [k, p] as const)));
  return {
    packOfKind: (kind) => byKind.get(kind),
    packsOfMap: (mapId) => packs.filter((p) => p.maps.includes(mapId)),
    all: () => packs,
  };
}

export const MOTION = motionRegistry(MOTION_PACKS);

/**
 * Gói chuyển động KHÔNG còn cần khi đang ở bản đồ `mapId` với các loài quái SỐNG `liveKinds` (A chốt #2744: gỡ gói bản đồ cũ khi sang bản đồ khác để bộ nhớ ca xấu nhất tính THEO BẢN ĐỒ,
 * không cộng dồn mọi bản đồ: bậc Vừa cộng dồn 84 MB > 80 MB, theo bản đồ ~49 MB; `docs/BAO_CAO_BO_NHO_QUAI_NHIEU_KHUNG.md`). Còn cần = bản đồ hiện tại khai gói đó (`pack.maps`), hoặc đang có quái thuộc gói
 * (vd trùm thế giới từ bản đồ khác tới). Texture nạp theo GÓI nên cả gói đi cùng nhau.
 */
export function motionPacksToRelease<P extends Pick<MotionPack, "maps" | "kinds">>(
  packs: readonly P[],
  mapId: string,
  liveKinds: ReadonlySet<string>,
): P[] {
  return packs.filter((p) => !p.maps.includes(mapId) && !p.kinds.some((k) => liveKinds.has(k)));
}

/** Phần của `Phaser.Scene` cần để gỡ một gói chuyển động (test dùng bản giả). */
export interface MotionReleaseScene {
  textures: { exists(key: string): boolean; remove(key: string): unknown };
  cache: { json: { exists(key: string): boolean; remove(key: string): unknown } };
}

/**
 * Gỡ texture của gói + manifest trong bộ nhớ đệm JSON (nạp lại sạch ở lần vào bản đồ cần nó). Quái đang vẽ bằng texture này PHẢI đã bị huỷ / gỡ `motion` trước (gỡ texture
 * đang dùng làm Phaser lỗi khung null). Trả `true` nếu có gỡ gì.
 */
export function releaseMotionTextures(scene: MotionReleaseScene, pack: MotionPack): boolean {
  let did = false;
  if (scene.textures.exists(pack.key)) {
    scene.textures.remove(pack.key);
    did = true;
  }
  const jk = motionJsonKey(pack);
  if (scene.cache.json.exists(jk)) {
    scene.cache.json.remove(jk);
    did = true;
  }
  return did;
}

/** Bậc đồ hoạ nào được dùng quái nhiều khung: bậc Thấp giữ đường cũ HOÀN TOÀN (không tải gói, A2). */
export function motionTierAllowed(tier: string): boolean {
  return tier !== "low";
}

/**
 * Đọc `mon-motion.json` của gói (KHÔNG tin tệp): chỉ nhận loài khai trong `kinds` của gói (khoá khác bị bỏ), mỗi loài đi qua `parseMonMotion` (hỏng thì không có mặt trong kết quả
 * = loài đó rơi về đường cũ). Rác (không phải đối tượng) -> bảng rỗng.
 */
export function readMotionJson(raw: unknown, kinds: readonly string[]): Map<string, MonMotionDef> {
  const out = new Map<string, MonMotionDef>();
  if (raw === null || typeof raw !== "object" || Array.isArray(raw)) return out;
  const obj = raw as Record<string, unknown>;
  for (const k of kinds) {
    if (!Object.prototype.hasOwnProperty.call(obj, k)) continue;
    const def = parseMonMotion(obj[k]);
    if (def) out.set(k, def);
  }
  return out;
}

/** Số khung của từng động tác loài có. */
export function motionActionFrames(def: MonMotionDef): Array<[MonAction, number]> {
  const out: Array<[MonAction, number]> = [
    ["idle", def.idle.n],
    ["walk", def.walk.n],
  ];
  if (def.run) out.push(["run", def.run.n]);
  if (def.attack) out.push(["attack", def.attack.n]);
  if (def.hurt) out.push(["hurt", def.hurt.n]);
  if (def.die) out.push(["die", def.die.n]);
  if (def.special) out.push(["special", def.special.n]);
  return out;
}

/** Atlas có ĐỦ mọi khung manifest khai (không thiếu một khung nào) không: thiếu thì loài rơi về đường cũ (không để ô trống giữa chuỗi). */
export function motionFramesComplete(
  kind: string,
  def: MonMotionDef,
  has: (frame: string) => boolean,
): boolean {
  for (const [action, n] of motionActionFrames(def))
    for (let i = 0; i < n; i++) if (!has(monFrameName(kind, action, i))) return false;
  return true;
}

/** Số khung của một loài (để ước bộ nhớ ảnh: `frames x w x h x 4` byte). */
export function motionFrameCount(def: MonMotionDef): number {
  return motionActionFrames(def).reduce((s, [, n]) => s + n, 0);
}

/** Bộ nhớ ảnh ước tính (byte, RGBA không nén) của các khung một loài. */
export function motionTextureBytes(def: MonMotionDef): number {
  return motionFrameCount(def) * def.w * def.h * 4;
}

/** Phần của `Phaser.Scene` mà bộ nạp gói chuyển động cần (test dùng bản giả). */
export interface MotionLoaderScene {
  textures: {
    exists(key: string): boolean;
    get(key: string): { has(frame: string): boolean };
    remove(key: string): unknown;
  };
  cache: { json: { get(key: string): unknown; remove(key: string): unknown } };
  load: {
    atlas(key: string, image: string, json: string): unknown;
    json(key: string, url: string): unknown;
    once(event: string, fn: () => void): unknown;
    off(event: string, fn: () => void): unknown;
    start(): unknown;
  };
}

export const motionJsonKey = (pack: MotionPack): string => `${pack.key}-motion`;

/**
 * Nạp gói chuyển động `pack` từ URL của gói (`packs().fileUrl`): atlas + `mon-motion.json`. Gọi `done(defs)` với các loài DÙNG ĐƯỢC (manifest đọc được VÀ atlas có đủ mọi khung nó khai), hoặc
 * `done(null)` khi lỗi (tệp thiếu / hỏng, không loài nào dùng được: texture dở dang bị gỡ). Loài không có mặt trong `defs` rơi về đường cũ. Không bao giờ ném lỗi; gọi lại khi đã nạp thì tính lại
 * từ texture + bộ nhớ đệm có sẵn.
 */
export function loadMotionPack(
  scene: MotionLoaderScene,
  pack: MotionPack,
  urls: { image: string; json: string; motion: string },
  done: (defs: Map<string, MonMotionDef> | null) => void,
): void {
  const jsonKey = motionJsonKey(pack);
  let finished = false;
  const finish = (defs: Map<string, MonMotionDef> | null) => {
    if (finished) return;
    finished = true;
    scene.load.off("complete", onComplete);
    done(defs);
  };
  const compute = (): Map<string, MonMotionDef> | null => {
    if (!scene.textures.exists(pack.key)) return null;
    const tex = scene.textures.get(pack.key);
    const all = readMotionJson(scene.cache.json.get(jsonKey), pack.kinds);
    const ok = new Map<string, MonMotionDef>();
    for (const [k, def] of all) if (motionFramesComplete(k, def, (f) => tex.has(f))) ok.set(k, def);
    return ok.size > 0 ? ok : null;
  };
  const onComplete = () => {
    const defs = compute();
    if (!defs && scene.textures.exists(pack.key)) scene.textures.remove(pack.key);
    finish(defs);
  };
  if (scene.textures.exists(pack.key)) {
    // đã nạp từ trước (vào lại bản đồ): tính lại từ texture + bộ nhớ đệm, KHÔNG nạp chồng cùng khoá
    finished = true;
    done(compute());
    return;
  }
  try {
    scene.load.atlas(pack.key, urls.image, urls.json);
    scene.load.json(jsonKey, urls.motion);
    scene.load.once("complete", onComplete);
    scene.load.start();
  } catch {
    finish(null);
  }
}
