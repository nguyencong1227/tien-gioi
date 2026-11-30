/**
 * Atlas Hóa Thần: hình RIÊNG của quái Hóa Thần (Lang Hoang, Uy Vân Kinh) tách khỏi atlas chính (`atlas.png`, đã ~1872 / 2048 px cao; A chốt 29/11/2026).
 *
 * - **Gói tải theo nhu cầu** `atlas:hoa_than` (`client/public/packs/atlas-hoa_than/`, `gfx/packs.ts`): KHÔNG precache, tải khi vào bản đồ Hóa Thần (`HOA_THAN_MAPS`, theo
 *   `mapId` của phòng) hoặc khi state có quái thuộc gói (`HOA_THAN_KINDS`, vd trùm thế giới sinh ở bản đồ khác).
 * - **Client chạy đủ khi thiếu gói** (chưa tải xong, mạng lỗi, không có gói, bản APK): atlas CHÍNH vẫn có khung BÍ DANH cùng tên (`mon-lang_vuong-0`... trỏ tới ô của loài mượn,
 *   không tốn điểm ảnh) nên quái luôn có hình; gói về thì sprite đang sống đổi sang khung riêng, hoạt ảnh dựng lại (`registerHoaThanAnimations`).
 * - Khung trong gói đặt tên Y HỆT khung bí danh cùng loài (`mon-<loài>`, `-0`, `-1`, `-atk-0`...): `monAtlasKey` chọn atlas có khung riêng, không thì atlas chính.
 *
 * Phần THUẦN (danh sách, chọn khoá) test được không cần Phaser; phần Phaser (`loadHoaThanAtlas`, `registerHoaThanAnimations`) chỉ dùng `scene.load` / `scene.textures` / `scene.anims`.
 */

import { MON_ONE_SHOT, monAnimKey } from "./anim/mon-anim";
import { atlasPackId } from "./packs";

export const HOA_THAN_PACK_ID = atlasPackId("hoa_than");
/** Khoá texture của atlas Hóa Thần trong Phaser (atlas chính là `ATLAS_KEY` ở `textures.ts`). */
export const HOA_THAN_ATLAS_KEY = "atlas-hoa-than";
/** Tệp của gói (đường dẫn tương đối trong `/packs/`; `packs().fileUrl` đổi thành URL có băm). */
export const HOA_THAN_ATLAS_IMAGE = "atlas-hoa_than/atlas.png";
export const HOA_THAN_ATLAS_JSON = "atlas-hoa_than/atlas.json";

/** Bản đồ (id phòng) cần gói: vào là xin gói. Thêm bản đồ Hóa Thần mới thì thêm ở đây (test `atlas-overlay.test.ts` canh id có thật). */
export const HOA_THAN_MAPS: readonly string[] = ["lang_hoang", "uy_van"];
/** Loài có khung riêng trong gói (test canh gói có ĐỦ mười khung mỗi loài và atlas chính có khung bí danh cùng tên). */
export const HOA_THAN_KINDS: readonly string[] = [
  // Lang Hoang (chương 5): hai trùm sói
  "lang_vuong",
  "thien_lang_vuong",
  // Uy Vân Kinh (chương 6): sáu quái thường + hai trùm Huyết Sát
  "luyen_huyet_de_tu",
  "nga_quy",
  "cuong_thi",
  "huyet_mi",
  "huyet_anh",
  "huyet_sat_chan_truyen",
  "huyet_ma_ho_phap",
  "huyet_hai_lao_ma",
  // Triều Khư (chương 7): ba loài Giao (bản đồ `trieu_khu` thêm vào `HOA_THAN_MAPS` khi A đăng ký, #1663 lát 7-D)
  "han_giao_au",
  "huyen_bang_giao",
  "han_giao_ho_ve",
  // ... và ba hồn nước hệ âm
  "nich_hon",
  "thuy_thi",
  "hai_u_linh",
];

const KIND_SET: ReadonlySet<string> = new Set(HOA_THAN_KINDS);
const MAP_SET: ReadonlySet<string> = new Set(HOA_THAN_MAPS);

export const mapNeedsHoaThan = (mapId: string): boolean => MAP_SET.has(mapId);
export const kindInHoaThan = (kind: string): boolean => KIND_SET.has(kind);

/** Phần của `Phaser.Textures.TextureManager` mà `monAtlasKey` cần (test dùng bản giả). */
export interface FrameLookup {
  exists(key: string): boolean;
  get(key: string): { has(frame: string): boolean };
}

/**
 * Khoá atlas chứa khung `frame` của quái `kind`: atlas Hóa Thần khi loài thuộc gói, gói đã nạp VÀ có đúng khung đó; không thì atlas chính `mainKey`.
 * Kiểm theo TỪNG khung (không chỉ theo loài) nên gói thiếu / hỏng một khung thì khung đó vẫn rơi về atlas chính, không ô trống.
 */
export function monAtlasKey(
  textures: FrameLookup,
  mainKey: string,
  kind: string,
  frame: string,
): string {
  if (
    kindInHoaThan(kind) &&
    textures.exists(HOA_THAN_ATLAS_KEY) &&
    textures.get(HOA_THAN_ATLAS_KEY).has(frame)
  )
    return HOA_THAN_ATLAS_KEY;
  return mainKey;
}

/** Phần của `Phaser.Scene` mà bộ nạp cần. */
export interface AtlasLoaderScene {
  textures: FrameLookup & { remove(key: string): unknown };
  load: {
    atlas(key: string, image: string, json: string): unknown;
    once(event: string, fn: () => void): unknown;
    off(event: string, fn: () => void): unknown;
    start(): unknown;
  };
}

/**
 * Nạp atlas Hóa Thần từ URL của gói (`packs().fileUrl`), gọi `done(true)` khi texture có mặt và có khung của MỌI loài trong gói, `done(false)` khi lỗi (tệp hỏng, thiếu khung): khi đó xoá
 * texture dở dang và client giữ khung bí danh ở atlas chính. Gọi lại khi đã có texture thì `done(true)` ngay. Không bao giờ ném lỗi.
 */
export function loadHoaThanAtlas(
  scene: AtlasLoaderScene,
  imageUrl: string,
  jsonUrl: string,
  done: (ok: boolean) => void,
): void {
  if (scene.textures.exists(HOA_THAN_ATLAS_KEY)) {
    done(true);
    return;
  }
  let finished = false;
  const finish = (ok: boolean) => {
    if (finished) return;
    finished = true;
    scene.load.off("complete", onComplete);
    done(ok);
  };
  const onComplete = () => {
    if (!scene.textures.exists(HOA_THAN_ATLAS_KEY)) return finish(false);
    const tex = scene.textures.get(HOA_THAN_ATLAS_KEY);
    if (!HOA_THAN_KINDS.every((k) => tex.has(`mon-${k}-0`))) {
      scene.textures.remove(HOA_THAN_ATLAS_KEY);
      return finish(false);
    }
    finish(true);
  };
  try {
    scene.load.atlas(HOA_THAN_ATLAS_KEY, imageUrl, jsonUrl);
    scene.load.once("complete", onComplete);
    scene.load.start();
  } catch {
    finish(false);
  }
}

/** Phần của `Phaser.Animations.AnimationManager` mà `registerHoaThanAnimations` cần. */
export interface AnimsLike {
  exists(key: string): boolean;
  remove(key: string): unknown;
  create(cfg: {
    key: string;
    frames: Array<{ key: string; frame: string }>;
    frameRate: number;
    repeat: number;
  }): unknown;
}

/**
 * Dựng lại hoạt ảnh (đi, đánh, bị đánh, gục) của MỌI loài trong gói từ khung RIÊNG: gỡ hoạt ảnh cũ (khung bí danh của atlas chính) rồi tạo mới cùng khoá `mon-<loài>-<trạng thái>`.
 * Sprite đang phát hoạt ảnh cũ bị Phaser dừng khi gỡ (`globalRemove`); nơi gọi đặt lại trạng thái hoạt ảnh của thực thể để lần cập nhật kế phát hoạt ảnh mới.
 * Loài thiếu khung nào trong gói thì giữ nguyên hoạt ảnh cũ ở khung đó. Trả danh sách khoá đã dựng lại.
 */
export function registerHoaThanAnimations(anims: AnimsLike, textures: FrameLookup): string[] {
  const done: string[] = [];
  if (!textures.exists(HOA_THAN_ATLAS_KEY)) return done;
  const tex = textures.get(HOA_THAN_ATLAS_KEY);
  const rebuild = (key: string, names: string[], kind: string, fps: number, repeat: number) => {
    if (!names.every((n) => tex.has(`mon-${kind}-${n}`))) return;
    if (anims.exists(key)) anims.remove(key);
    anims.create({
      key,
      frames: names.map((n) => ({ key: HOA_THAN_ATLAS_KEY, frame: `mon-${kind}-${n}` })),
      frameRate: fps,
      repeat,
    });
    done.push(key);
  };
  for (const kind of HOA_THAN_KINDS) {
    rebuild(`mon-${kind}-move`, ["0", "1"], kind, 4, -1);
    for (const state of Object.keys(MON_ONE_SHOT) as Array<keyof typeof MON_ONE_SHOT>) {
      const { frames, fps } = MON_ONE_SHOT[state];
      rebuild(monAnimKey(kind, state), [...frames], kind, fps, 0);
    }
  }
  return done;
}
