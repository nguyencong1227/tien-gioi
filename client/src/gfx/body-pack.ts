/**
 * Gói thân người chơi Xianxia (`atlas:than_xianxia`, NV-01 / NV-02, `docs/THIET_KE_THAN_XIANXIA.md`): thân NỮ (heroine) vẽ riêng, tải theo nhu cầu, KHÔNG nằm trong atlas chính.
 * Dựng bằng `client/scripts/art/dung-than-xianxia.py` từ Xianxia Pixel Pack (willYEE, CC0): người cao ~46 px (chibi cũ 40 px), nhìn NGANG.
 *
 * - **Khung** đặt tên `<bộ>-<trạng thái>-<hướng>-<số>` (`me-nu-walk-right-2`) với hướng nướng sẵn `left` / `right` (lật gương đã nướng vì `WorldScene` không lật khi có hoạt ảnh); gục không hướng `<bộ>-die-<số>`.
 *   `me-*` và `other-*` dùng chung ô ảnh trong atlas (hai tên, một ô).
 * - **Hoạt ảnh** đăng ký với khoá y như bộ chibi (`<bộ>-<trạng thái>-<down|up|left|right>`, `<bộ>-die`) để `playerAnimKey` không phải đổi: lên / xuống dùng chung khung ngang (xuống = phải, lên = trái;
 *   người dùng đã biết ở bảng duyệt từng phần cũ, A đồng ý).
 * - **Client chạy đủ khi thiếu gói** (chưa tải xong, mạng lỗi, bản APK): không có hoạt ảnh `<bộ>-idle-down` thì `playerLook` (`gender-pick.ts`) lùi về dáng chibi cũ; gói về thì dựng hoạt ảnh và làm mới ngoại hình mọi người chơi.
 * - Tải MỘT lần lúc vào phòng bất kể giới tính của mình (người Nữ vào sau không bị nhấp nháy đổi hình: A, 1/12).
 *
 * Phần THUẦN (tên khung, khoá hoạt ảnh, độ lệch) test được không cần Phaser; phần Phaser (`loadBodyAtlas`, `registerBodyAnimations`) chỉ dùng `scene.load` / `scene.textures` / `scene.anims`.
 */
import { PLAYER_DIE_FPS, PLAYER_HURT_FPS, type PlayerDir } from "./anim/player-anim";
import { atlasPackId } from "./packs";

export interface BodyPack {
  readonly name: string;
  readonly packId: string;
  /** Khoá texture của gói trong Phaser. */
  readonly key: string;
  /** Tệp của gói (đường dẫn tương đối trong `/packs/`). */
  readonly image: string;
  readonly json: string;
  /** Bộ (tiền tố khung / hoạt ảnh) có trong gói. */
  readonly personas: readonly string[];
}

/** Gói thân NỮ Xianxia (lát 1, NV-02): luôn được xin lúc vào phòng. */
export const THAN_XIANXIA_PACK: BodyPack = {
  name: "than_xianxia",
  packId: atlasPackId("than_xianxia"),
  key: "atlas-than-xianxia",
  image: "atlas-than_xianxia/atlas.png",
  json: "atlas-than_xianxia/atlas.json",
  personas: ["me-nu", "other-nu"],
};

/**
 * Gói thân NAM Xianxia (lát 2, NV-01 phương án C). Đổi hình của MỌI người chơi nam, nên chỉ được xin và dùng khi cờ thân nam bật (`xianxiaMaleEnabled`): MẶC ĐỊNH TẮT cho tới khi người dùng đồng ý
 * (A, 1/12: "lát 2 KHÔNG bật khi chưa có tick của người dùng"). Gói tách riêng với gói nữ để người chơi khi cờ tắt không tải thêm byte nào.
 */
export const THAN_XIANXIA_NAM_PACK: BodyPack = {
  name: "than_xianxia_nam",
  packId: atlasPackId("than_xianxia_nam"),
  key: "atlas-than-xianxia-nam",
  image: "atlas-than_xianxia_nam/atlas.png",
  json: "atlas-than_xianxia_nam/atlas.json",
  personas: ["me-nam", "other-nam"],
};

/** Áo có bản vẽ Xianxia (NV-03): id trang bị (`shared/src/items.ts`, ô `robe`), khớp `ROBES` của `dung-than-xianxia.py`. */
export const XIANXIA_ROBE_IDS: readonly string[] = ["tho_nhung_bao", "hac_ho_bao", "xich_lan_bao"];

/**
 * Gói ÁO của thân NỮ (NV-03: thổ nhung / hắc hổ / xích lân đổi màu + hoạ tiết + viền theo tên trang bị): mỗi áo một bộ `robe-<id>-nu` đủ 28 khung như thân. TẢI LƯỜI: chỉ xin khi có người chơi nữ
 * mặc áo có bản vẽ (`robePackFor`), không xin lúc vào phòng; về thì làm mới ngoại hình. Chưa về thì người đó mặc thân nữ gốc (không nhuộm), không treo.
 */
export const AO_XIANXIA_PACK: BodyPack = {
  name: "ao_xianxia",
  packId: atlasPackId("ao_xianxia"),
  key: "atlas-ao-xianxia",
  image: "atlas-ao_xianxia/atlas.png",
  json: "atlas-ao_xianxia/atlas.json",
  personas: XIANXIA_ROBE_IDS.map((id) => `robe-${id}-nu`),
};

/**
 * Gói ÁO của thân NAM (NV-03, cùng ba áo như thân nữ nhưng trên thân swordsman: `robe-<id>-nam`). Cũng TẢI LƯỜI, và chỉ được xin khi cờ thân nam bật (`robePackFor(..., maleOn)`): cờ tắt thì người nam
 * vẫn là chibi, không có thân Xianxia để mặc áo lên, nên không tải thêm byte nào.
 */
export const AO_XIANXIA_NAM_PACK: BodyPack = {
  name: "ao_xianxia_nam",
  packId: atlasPackId("ao_xianxia_nam"),
  key: "atlas-ao-xianxia-nam",
  image: "atlas-ao_xianxia_nam/atlas.png",
  json: "atlas-ao_xianxia_nam/atlas.json",
  personas: XIANXIA_ROBE_IDS.map((id) => `robe-${id}-nam`),
};

/**
 * CHÍN áo còn lại của thân NỮ (nit A ở review #1792: áo chưa có bản vẽ thì người nữ hiện thân gốc ĐỎ không nhuộm, mất dấu hiệu áo cao cấp; nhân màu lên nền đỏ không ra xanh / lục nên phải VẼ):
 * ba gói tải lười, mỗi gói ba áo theo bậc cảnh giới (Kim Đan / Nguyên Anh - Luyện Hư / Hợp Thể - Độ Kiếp), khớp `ROBE_GROUPS` của `dung-than-xianxia.py`. Thân NAM chưa có (còn sau cờ `?than_nam`).
 */
export const XIANXIA_ROBE_GROUPS_NU: readonly { name: string; robes: readonly string[] }[] = [
  { name: "ao_xianxia_2", robes: ["suong_ho_bao", "quy_giap_bao", "giao_lan_bao"] },
  { name: "ao_xianxia_3", robes: ["han_lang_bao", "bao_huyet_nguyet", "bao_lan_giao"] },
  { name: "ao_xianxia_4", robes: ["bao_sa_giap", "bao_khoi_giap", "bao_hao_quang"] },
];

/** Gói áo nữ của một nhóm ở `XIANXIA_ROBE_GROUPS_NU` (cùng khuôn với `AO_XIANXIA_PACK`: `robe-<id>-nu`, khoá `atlas-<tên với dấu gạch ngang>`). */
function aoPackNu(g: { name: string; robes: readonly string[] }): BodyPack {
  return {
    name: g.name,
    packId: atlasPackId(g.name),
    key: `atlas-${g.name.replace(/_/g, "-")}`,
    image: `atlas-${g.name}/atlas.png`,
    json: `atlas-${g.name}/atlas.json`,
    personas: g.robes.map((id) => `robe-${id}-nu`),
  };
}
export const AO_XIANXIA_NU_THEM: readonly BodyPack[] = XIANXIA_ROBE_GROUPS_NU.map(aoPackNu);

/** Mọi gói thân Xianxia. */
export const BODY_PACKS: readonly BodyPack[] = [
  THAN_XIANXIA_PACK,
  THAN_XIANXIA_NAM_PACK,
  AO_XIANXIA_PACK,
  AO_XIANXIA_NAM_PACK,
  ...AO_XIANXIA_NU_THEM,
];

/** Áo -> gói áo của thân NỮ (mười hai áo). `Map` (không phải đối tượng) nên `robe` lạ như "constructor" không lọt. */
const ROBE_PACK_NU: ReadonlyMap<string, BodyPack> = new Map<string, BodyPack>([
  ...XIANXIA_ROBE_IDS.map((id) => [id, AO_XIANXIA_PACK] as const),
  ...XIANXIA_ROBE_GROUPS_NU.flatMap((g, i) =>
    g.robes.map((id) => [id, AO_XIANXIA_NU_THEM[i]] as const),
  ),
]);

/**
 * Gói áo cần xin cho một người chơi `gender` mặc `robe` (hoặc `undefined`): chỉ áo có bản vẽ; thân nữ luôn, thân nam chỉ khi cờ thân nam bật (`maleOn`). `robe` lạ ("constructor"...) không lọt.
 */
export function robePackFor(robe: string, gender: string, maleOn = false): BodyPack | undefined {
  if (gender === "nu") return ROBE_PACK_NU.get(robe);
  return gender === "nam" && maleOn && XIANXIA_ROBE_IDS.includes(robe)
    ? AO_XIANXIA_NAM_PACK
    : undefined;
}

/** Giá trị MẶC ĐỊNH của cờ thân nam Xianxia. Đổi sang `true` MỘT dòng này khi người dùng nhắn đồng ý đổi thân nam (questions.md, B 1/12). */
export const XIANXIA_MALE_DEFAULT = false;

/**
 * Cờ thân nam Xianxia từ địa chỉ trang (`?than_nam=1` / `on` / `true` bật, `0` / `off` / `false` tắt; không có thì `XIANXIA_MALE_DEFAULT`). Chỉ trong địa chỉ, KHÔNG nhớ vào localStorage (khỏi kẹt cờ ở máy người chơi;
 * như `?social=` ở `social-tabs.ts`). Dùng để người dùng xem thử trước khi quyết.
 */
export function xianxiaMaleEnabled(search: string): boolean {
  const v = new URLSearchParams(search).get("than_nam");
  if (v === "1" || v === "on" || v === "true") return true;
  if (v === "0" || v === "off" || v === "false") return false;
  return XIANXIA_MALE_DEFAULT;
}

/** Các gói cần xin lúc vào phòng: thân nữ luôn có; thân nam chỉ khi cờ bật. Gói ÁO không xin ở đây (tải lười, `robePackFor`). */
export function bodyPacksWanted(maleOn: boolean): BodyPack[] {
  return maleOn ? [THAN_XIANXIA_PACK, THAN_XIANXIA_NAM_PACK] : [THAN_XIANXIA_PACK];
}

/** Hướng nướng sẵn trong gói. */
export type BakedDir = "left" | "right";
export type BodyState = "idle" | "walk" | "slash" | "hurt";

/** Số khung mỗi trạng thái trong gói (khớp `ANIMS` của `dung-than-xianxia.py`: idle 2, walk 4, chém 4, bị đánh 2; gục 4). */
export const BODY_FRAMES: Readonly<Record<BodyState, number>> = {
  idle: 2,
  walk: 4,
  slash: 4,
  hurt: 2,
};
export const BODY_DIE_FRAMES = 4;

/** Tốc độ (khung / giây): đứng thở chậm, đi theo nhịp gói (10), chém nhanh (cùng ~0,22 s như chibi 3 khung x 14), bị đánh cùng thời lượng chibi (số khung x `PLAYER_HURT_FPS`). */
export const BODY_FPS: Readonly<Record<BodyState, number>> = {
  idle: 3,
  walk: 10,
  slash: 18,
  hurt: BODY_FRAMES.hurt * PLAYER_HURT_FPS,
};

/** Hướng của game -> hướng nướng sẵn: lên / xuống dùng chung khung ngang (xuống = phải, lên = trái). */
export const BAKED_OF_DIR: Readonly<Record<PlayerDir, BakedDir>> = {
  right: "right",
  down: "right",
  left: "left",
  up: "left",
};

/** Chiều cao ô, chân sát đáy ô (khớp `dung-than-xianxia.py --cao 46`: ô cao 52). */
export const BODY_CELL_H = 52;
/** Chân của chibi cũ: sprite 40 px đặt giữa tại y = -12 nên chân ở y = +8; thân mới cao hơn thì dời lên để chân vẫn chạm bóng. */
export const BODY_FOOT_Y = 8;
/** Phần cao thêm trên đầu so với chibi (đỉnh đầu chibi -32; thân mới -38): thanh máu dời lên chừng này để khỏi đè mặt. */
export const BODY_EXTRA_H = 6;

/** Tên khung trong atlas của gói (xem phần đầu tệp). */
export function bodyFrameName(persona: string, state: BodyState, dir: BakedDir, i: number): string {
  return `${persona}-${state}-${dir}-${i}`;
}
export function bodyDieFrameName(persona: string, i: number): string {
  return `${persona}-die-${i}`;
}

/** MỌI tên khung một bộ phải có trong atlas của gói (test canh gói đủ khung). */
export function bodyFrameNames(persona: string): string[] {
  const names: string[] = [];
  for (const state of Object.keys(BODY_FRAMES) as BodyState[]) {
    for (const dir of ["right", "left"] as const) {
      for (let i = 0; i < BODY_FRAMES[state]; i++)
        names.push(bodyFrameName(persona, state, dir, i));
    }
  }
  for (let i = 0; i < BODY_DIE_FRAMES; i++) names.push(bodyDieFrameName(persona, i));
  return names;
}

/** Gói chứa bộ `prefix` (hoặc `undefined` khi là bộ chibi cũ). So khớp CHÍNH XÁC: id lạ như "constructor" không lọt. */
export function packOfPersona(prefix: string): BodyPack | undefined {
  return BODY_PACKS.find((p) => p.personas.includes(prefix));
}

/** Bộ thuộc một gói thân Xianxia (để biết sprite đang dùng thân cao hơn chibi). */
export function isBodyPersona(prefix: string): boolean {
  return packOfPersona(prefix) !== undefined;
}

/** Độ lệch riêng của thân Xianxia so với chibi: `baseY` = y của sprite trong root (giữa ô), `extraH` = phần cao thêm trên đầu. `undefined` = bộ chibi cũ (giữ -12, không thêm). */
export function bodyOffsets(prefix: string): { baseY: number; extraH: number } | undefined {
  if (!isBodyPersona(prefix)) return undefined;
  return { baseY: BODY_FOOT_Y - BODY_CELL_H / 2, extraH: BODY_EXTRA_H };
}

/** Khoá + khung + tốc độ + lặp của MỌI hoạt ảnh một bộ (lên / xuống trỏ tới khung ngang). */
export interface BodyAnimSpec {
  key: string;
  frames: string[];
  frameRate: number;
  repeat: number;
}

export function bodyAnimSpecs(persona: string): BodyAnimSpec[] {
  const specs: BodyAnimSpec[] = [];
  for (const state of Object.keys(BODY_FRAMES) as BodyState[]) {
    for (const dir of ["down", "up", "left", "right"] as const) {
      const baked = BAKED_OF_DIR[dir];
      specs.push({
        key: `${persona}-${state}-${dir}`,
        frames: Array.from({ length: BODY_FRAMES[state] }, (_, i) =>
          bodyFrameName(persona, state, baked, i),
        ),
        frameRate: BODY_FPS[state],
        // đứng và đi lặp; chém và bị đánh chạy một lần (như chibi)
        repeat: state === "idle" || state === "walk" ? -1 : 0,
      });
    }
  }
  specs.push({
    key: `${persona}-die`,
    frames: Array.from({ length: BODY_DIE_FRAMES }, (_, i) => bodyDieFrameName(persona, i)),
    frameRate: PLAYER_DIE_FPS,
    repeat: 0,
  });
  return specs;
}

/** Phần của `Phaser.Textures.TextureManager` mà bộ nạp cần (test dùng bản giả). */
export interface BodyFrameLookup {
  exists(key: string): boolean;
  get(key: string): { has(frame: string): boolean };
  remove(key: string): unknown;
}

/** Phần của `Phaser.Scene` mà bộ nạp cần. */
export interface BodyLoaderScene {
  textures: BodyFrameLookup;
  load: {
    atlas(key: string, image: string, json: string): unknown;
    once(event: string, fn: () => void): unknown;
    off(event: string, fn: () => void): unknown;
    start(): unknown;
  };
}

/**
 * Nạp atlas của gói từ URL của gói (`packs().fileUrl`), gọi `done(true)` khi texture có mặt VÀ có đủ khung của MỌI bộ trong gói, `done(false)` khi lỗi (tệp hỏng, thiếu khung): khi đó xoá texture dở dang
 * và client giữ dáng chibi cũ. Gọi lại khi đã có texture thì `done(true)` ngay. Không bao giờ ném lỗi.
 */
export function loadBodyAtlas(
  scene: BodyLoaderScene,
  pack: BodyPack,
  imageUrl: string,
  jsonUrl: string,
  done: (ok: boolean) => void,
): void {
  if (scene.textures.exists(pack.key)) {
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
    if (!scene.textures.exists(pack.key)) return finish(false);
    const tex = scene.textures.get(pack.key);
    if (!pack.personas.every((p) => bodyFrameNames(p).every((n) => tex.has(n)))) {
      scene.textures.remove(pack.key);
      return finish(false);
    }
    finish(true);
  };
  try {
    scene.load.atlas(pack.key, imageUrl, jsonUrl);
    scene.load.once("complete", onComplete);
    scene.load.start();
  } catch {
    finish(false);
  }
}

/** Phần của `Phaser.Animations.AnimationManager` mà `registerBodyAnimations` cần. */
export interface BodyAnimsLike {
  exists(key: string): boolean;
  create(cfg: {
    key: string;
    frames: Array<{ key: string; frame: string }>;
    frameRate: number;
    repeat: number;
  }): unknown;
}

/** Dựng hoạt ảnh của MỌI bộ trong gói (bỏ qua khoá đã có). Trả danh sách khoá đã tạo. Gói chưa nạp thì không tạo gì. */
export function registerBodyAnimations(
  anims: BodyAnimsLike,
  textures: Pick<BodyFrameLookup, "exists" | "get">,
  pack: BodyPack,
): string[] {
  const created: string[] = [];
  if (!textures.exists(pack.key)) return created;
  const tex = textures.get(pack.key);
  for (const persona of pack.personas) {
    for (const spec of bodyAnimSpecs(persona)) {
      if (anims.exists(spec.key) || !spec.frames.every((f) => tex.has(f))) continue;
      anims.create({
        key: spec.key,
        frames: spec.frames.map((frame) => ({ key: pack.key, frame })),
        frameRate: spec.frameRate,
        repeat: spec.repeat,
      });
      created.push(spec.key);
    }
  }
  return created;
}
