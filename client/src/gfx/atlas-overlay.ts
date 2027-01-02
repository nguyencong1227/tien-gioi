/**
 * Atlas quái vẽ RIÊNG, mỗi nhóm bản đồ một GÓI tải theo nhu cầu, tách khỏi atlas chính (`atlas.png`, đã ~1872 / 2048 px cao; A chốt 29/11/2026). Hiện có bốn gói:
 * `atlas:hoa_than` (quái Hóa Thần: Lang Hoang + Uy Vân Kinh), `atlas:luyen_hu` (quái Luyện Hư: Triều Khư, chương 7) `atlas:hop_the` (Hạt tộc Hợp Thể: U Hồn Điện, chương 8) và `atlas:dai_thua` (lính khôi lỗi / âm binh Đại Thừa: Kiếm Trạch, chương 9).
 * Tách theo chương để người chơi KHÔNG tải hình của bản đồ chưa tới (gói gộp đã 123 KB ở 16 loài, trần 256 KB / 1024 px cao mỗi gói).
 *
 * - **Gói tải theo nhu cầu** `atlas:<tên>` (`client/public/packs/atlas-<tên>/`, `gfx/packs.ts`): KHÔNG precache, tải khi vào bản đồ của gói (`maps`, theo `mapId` của phòng)
 *   hoặc khi state có quái thuộc gói (`kinds`, vd trùm thế giới sinh ở bản đồ khác).
 * - **Gỡ theo bản đồ** (`WorldScene.releaseMonsterPacks`): sang bản đồ không khai gói và không có quái thuộc gói thì gỡ texture (`releaseMonsterAtlas`), nên bộ nhớ hình không cộng dồn mọi bản đồ đã qua.
 * - **Client chạy đủ khi thiếu gói** (chưa tải xong, mạng lỗi, không có gói, bản APK): atlas CHÍNH vẫn có khung BÍ DANH cùng tên (`mon-lang_vuong-0`... trỏ tới ô của loài mượn,
 *   không tốn điểm ảnh) nên quái luôn có hình; gói về thì sprite đang sống đổi sang khung riêng, hoạt ảnh dựng lại (`registerMonsterAnimations`).
 * - Khung trong gói đặt tên Y HỆT khung bí danh cùng loài (`mon-<loài>`, `-0`, `-1`, `-atk-0`...): `monAtlasKey` chọn atlas có khung riêng, không thì atlas chính.
 *
 * Phần THUẦN (danh sách, chọn khoá) test được không cần Phaser; phần Phaser (`loadMonsterAtlas`, `registerMonsterAnimations`) chỉ dùng `scene.load` / `scene.textures` / `scene.anims`.
 */

import { MON_ONE_SHOT, monAnimKey } from "./anim/mon-anim";
import motionPackList from "./anim/mon-motion-packs.json";
import { atlasPackId } from "./packs";

/** Một gói atlas quái: tên (đuôi `atlas:<tên>`), khoá texture trong Phaser, tệp trong `/packs/`, bản đồ cần gói và loài có khung riêng trong gói. */
export interface MonsterAtlasPack {
  readonly name: string;
  readonly packId: string;
  /** Khoá texture của gói trong Phaser (atlas chính là `ATLAS_KEY` ở `textures.ts`). */
  readonly key: string;
  /** Tệp của gói (đường dẫn tương đối trong `/packs/`; `packs().fileUrl` đổi thành URL có băm). */
  readonly image: string;
  readonly json: string;
  /** Bản đồ (id phòng) cần gói: vào là xin gói (test `atlas-overlay.test.ts` canh id có thật). */
  readonly maps: readonly string[];
  /** Loài có khung riêng trong gói (test canh gói có ĐỦ mười khung mỗi loài và atlas chính có khung bí danh cùng tên). */
  readonly kinds: readonly string[];
  /** Chỉ bậc Thấp xin gói (xem `LOW_ATLAS_PACKS`). */
  readonly lowOnly?: boolean;
}

function defPack(
  name: string,
  key: string,
  maps: readonly string[],
  kinds: readonly string[],
): MonsterAtlasPack {
  return {
    name,
    packId: atlasPackId(name),
    key,
    image: `atlas-${name}/atlas.png`,
    json: `atlas-${name}/atlas.json`,
    maps,
    kinds,
  };
}

/** Quái Hóa Thần: Lang Hoang (chương 5) + Uy Vân Kinh (chương 6). Thêm bản đồ Hóa Thần mới thì thêm vào `maps`. */
export const HOA_THAN_PACK = defPack(
  "hoa_than",
  "atlas-hoa-than",
  ["lang_hoang", "uy_van"],
  [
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
  ],
);

/**
 * Quái + trùm Luyện Hư: Triều Khư (chương 7: sáu quái thường + ba trùm Giao). `maps` = `trieu_khu` (bản đồ đăng ký ở #1663 lát 7-D): vào Triều Khư là xin gói ngay, ngoài ra gói được xin khi state có quái thuộc gói (vd trùm thế giới sinh ở bản đồ khác).
 * Thêm loài thì thêm vào `kinds` + `MONSTER_PACKS` ở `gen-assets.mjs`.
 */
export const LUYEN_HU_PACK = defPack(
  "luyen_hu",
  "atlas-luyen-hu",
  ["trieu_khu"],
  [
    "han_giao_au",
    "huyen_bang_giao",
    "han_giao_ho_ve",
    "nich_hon",
    "thuy_thi",
    "hai_u_linh",
    // ba trùm Giao (lát 7-A2)
    "giao_hoang",
    "long_huyet_giao_vuong",
    "tram_uyen_lao_giao",
  ],
);

/**
 * Hạt tộc Hợp Thể: U Hồn Điện (chương 8: sáu quái thường + hai trùm Hạt, #1663 lát 8-A). `maps` = `u_hon_dien` (đăng ký ở #1663 lát 7-D).
 * Thêm loài thì thêm vào `kinds` + `HAT_TOC` / `MONSTER_PACKS` ở `gen-assets.mjs`.
 */
export const HOP_THE_PACK = defPack(
  "hop_the",
  "atlas-hop-the",
  ["u_hon_dien"],
  [
    "sa_hat",
    "me_hat_ve",
    "thiet_giap_hat",
    "huyet_vi_hat",
    "cuu_tiet_hat",
    "thien_doc_hat",
    // hai trùm Hạt: Tử Sa Hạt Vương (trùm nhỏ), Hạt Hoàng Thủ Lăng (trùm chương)
    "tu_sa_hat_vuong",
    "hat_hoang_thu_lang",
  ],
);

/**
 * Quái Đại Thừa của Kiếm Trạch (chương 9; #1703 lát 9-A1, hình riêng của B ở #1701 / #1459): sáu quái thường + bốn trùm (lát 9-A2). `maps` = `kiem_trach` (bản đồ đăng ký ở #1718, A): vào Kiếm Trạch là xin gói ngay, ngoài ra gói được xin khi state có quái thuộc `kinds`. (Bản đầu `maps` rỗng vì bản đồ chưa đăng ký; A đổi ở PR nhỏ ngay sau #1718 để CI main khỏi đỏ.)
 * Thêm loài thì thêm vào `kinds` + `KHOI_BINH` / `KIEM_LINH` / `MONSTER_PACKS` ở `gen-assets.mjs`.
 */
export const DAI_THUA_PACK = defPack(
  "dai_thua",
  "atlas-dai-thua",
  ["kiem_trach"],
  [
    "am_binh",
    "co_chien_khoi_binh",
    "kiem_linh",
    "thiet_giap_am_binh",
    "am_tuong",
    "co_chien_khoi_loi",
    // bốn trùm Kiếm Trạch (lát 9-A2): Khôi Tướng (trùm nhỏ), Chiến Hồn, Oán Hồn, Ngũ Tổ Tàn Trận (trùm chương)
    "co_chien_khoi_tuong",
    "doan_thien_chien_hon",
    "van_kiem_oan_hon",
    "ngu_to_tan_tran",
  ],
);

/**
 * Quái Độ Kiếp của Thiên Môn Hạ (chương 10; #1703 lát 10-A1, hình riêng của B ở #1701 / #1459): sáu quái thường + ba trùm (lát 10-A2). `maps` = `thien_mon_ha` (đăng ký ở #1718, A): vào Thiên Môn Hạ là xin gói ngay,
 * dù quái chưa sinh (`monsterCap` 0 tới lát 10-D) vì gói chỉ ~60 KB và để lần sinh đầu tiên không phải chờ. Bốn tàn ảnh dựng từ khung quái nguồn nhuộm xám băng, Hào Quang Linh và Xích Ảnh Thủ vẽ gốc.
 * Thêm loài thì thêm vào `kinds` + `TAN_ANH` / `MONSTER_PACKS` ở `gen-assets.mjs`.
 */
export const DO_KIEP_PACK = defPack(
  "do_kiep",
  "atlas-do-kiep",
  ["thien_mon_ha"],
  [
    "tan_anh_am_binh",
    "tan_anh_giao",
    "tan_anh_lang",
    "hao_quang_linh",
    "xich_anh_thu",
    "tan_anh_hat",
    // ba trùm Thiên Môn Hạ (lát 10-A2): Tàn Bằng Lão Tổ (trùm nhỏ), Hổ Hoàng Tàn Hồn, Tàn hồn Yêu Hoàng (trùm chương)
    "tan_bang_lao_to",
    "ho_hoang_tan_hon",
    "tan_hon_yeu_hoang",
  ],
);

/**
 * Hàn Giao Lĩnh (đợt 5, #3478): bảy quái thường và năm trùm, khung lấy từ bản nhiều khung đã duyệt (mục 127, 132). Cả hai gói khai `maps` = bản đồ `han_giao_linh` (chưa mở cổng).
 * Tách trùm vì gộp lại chạm trần 1024 px cao.
 */
export const HAN_GIAO_PACK = defPack(
  "han_giao",
  "atlas-han-giao",
  ["han_giao_linh"],
  [
    "han_son_quy",
    "co_an_linh",
    "tran_mon_thach_tuong",
    "boi_son_quy",
    "liet_khong_ung",
    "tieu_han_giao",
    "thanh_lan_giao",
  ],
);
export const HAN_GIAO_TRUM_PACK = defPack(
  "han_giao_trum",
  "atlas-han-giao-trum",
  ["han_giao_linh"],
  ["ngu_nhan_thong_linh", "tran_uyen_giao", "hai_ca_ngu_co", "phuc_hai_giao", "giao_thu_mo"],
);

/** Năm quái thường Mê Hạt Hoang (#3746), khung lấy từ bản nhiều khung đã duyệt (Q-89..93); bản đồ chưa mở cổng. */
export const ME_HAT_PACK = defPack(
  "me_hat",
  "atlas-me-hat",
  ["me_hat_hoang"],
  ["doc_giac_trung", "xuong_rong_tinh", "quy_dien_chu", "sa_giac_xa", "hu_cot_thuu"],
);

/** Mọi gói atlas quái (thứ tự không quan trọng; một loài chỉ thuộc MỘT gói, test canh). */
export const MONSTER_ATLAS_PACKS: readonly MonsterAtlasPack[] = [
  HOA_THAN_PACK,
  LUYEN_HU_PACK,
  HOP_THE_PACK,
  DAI_THUA_PACK,
  DO_KIEP_PACK,
  HAN_GIAO_PACK,
  HAN_GIAO_TRUM_PACK,
  ME_HAT_PACK,
];

/**
 * Gói khung tĩnh CHỈ cho bậc Thấp (#3720): năm bản đồ yêu tộc khai `art.like` (mượn hổ / sói / giao) từ lúc chưa có tranh, bậc Thấp không nạp gói nhiều khung nên vượn, gấu hiện thành hổ.
 * Bậc khác đã có tranh thật ở gói nhiều khung nên không xin. Gỡ khi sang bản đồ khác (`releaseMonsterPacks`): bậc Thấp sát trần bộ nhớ, không cộng dồn được.
 * Loài của gói = loài có gói nhiều khung ở cùng bản đồ (bảng đã nằm sẵn trong gói JS, khỏi chép lại 41 tên). `mon-low-packs.json` là bản đầy đủ cho công cụ chạy bằng node
 * (`gen-assets.mjs` đóng gói, `check-perf-budget.mjs` đo); `mon-low-packs.test.ts` canh hai bên bằng nhau.
 */
export const LOW_ATLAS_PACKS: readonly MonsterAtlasPack[] = [
  "ho_lam_hai",
  "ma_xa_hoang",
  "u_hung_linh",
  "liet_ho_hoang",
  "linh_vien_son",
].map((id) => ({
  ...defPack(
    `thap_${id}`,
    `atlas-thap_${id}`,
    [id, `arena_${id}`],
    motionPackList.filter((p) => p.maps.includes(id)).flatMap((p) => p.kinds),
  ),
  lowOnly: true,
}));

/** Mọi gói atlas quái, kể cả gói chỉ của bậc Thấp; đều gỡ khi sang bản đồ không cần (`WorldScene.releaseMonsterPacks`). */
export const ALL_ATLAS_PACKS: readonly MonsterAtlasPack[] = [
  ...MONSTER_ATLAS_PACKS,
  ...LOW_ATLAS_PACKS,
];

// Tên cũ của gói Hóa Thần (tệp kiểm Chrome thật `check-atlas-hoa-than.mjs`, test) giữ nguyên làm lối tắt tới `HOA_THAN_PACK`
export const HOA_THAN_PACK_ID = HOA_THAN_PACK.packId;
export const HOA_THAN_ATLAS_KEY = HOA_THAN_PACK.key;
export const HOA_THAN_ATLAS_IMAGE = HOA_THAN_PACK.image;
export const HOA_THAN_ATLAS_JSON = HOA_THAN_PACK.json;
export const HOA_THAN_MAPS: readonly string[] = HOA_THAN_PACK.maps;
export const HOA_THAN_KINDS: readonly string[] = HOA_THAN_PACK.kinds;

// `Map` (không phải object): id lạ như "constructor" không được trùng thuộc tính của Object
const KIND_PACK: ReadonlyMap<string, MonsterAtlasPack> = new Map(
  ALL_ATLAS_PACKS.flatMap((p) => p.kinds.map((k) => [k, p] as const)),
);

/** Gói chứa khung riêng của quái `kind` (hoặc `undefined` khi loài dùng atlas chính). */
export const packOfKind = (kind: string): MonsterAtlasPack | undefined => KIND_PACK.get(kind);
/** Mọi gói cần khi vào bản đồ `mapId` (thường 0 hoặc 1). */
export const packsOfMap = (mapId: string): MonsterAtlasPack[] =>
  ALL_ATLAS_PACKS.filter((p) => p.maps.includes(mapId));

/** Phần của `Phaser.Textures.TextureManager` mà `monAtlasKey` cần (test dùng bản giả). */
export interface FrameLookup {
  exists(key: string): boolean;
  get(key: string): { has(frame: string): boolean };
}

/**
 * Khoá atlas chứa khung `frame` của quái `kind`: atlas của GÓI chứa loài đó khi gói đã nạp VÀ có đúng khung đó; không thì atlas chính `mainKey`.
 * Kiểm theo TỪNG khung (không chỉ theo loài) nên gói thiếu / hỏng một khung thì khung đó vẫn rơi về atlas chính, không ô trống.
 */
export function monAtlasKey(
  textures: FrameLookup,
  mainKey: string,
  kind: string,
  frame: string,
): string {
  const pack = packOfKind(kind);
  if (pack && textures.exists(pack.key) && textures.get(pack.key).has(frame)) return pack.key;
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
 * Nạp atlas của gói `pack` từ URL của gói (`packs().fileUrl`), gọi `done(true)` khi texture có mặt và có khung của MỌI loài trong gói, `done(false)` khi lỗi (tệp hỏng, thiếu khung): khi đó xoá
 * texture dở dang và client giữ khung bí danh ở atlas chính. Gọi lại khi đã có texture thì `done(true)` ngay. Không bao giờ ném lỗi.
 */
export function loadMonsterAtlas(
  scene: AtlasLoaderScene,
  pack: MonsterAtlasPack,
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
    if (!pack.kinds.every((k) => tex.has(`mon-${k}-0`))) {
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

/** Phần của `Phaser.Animations.AnimationManager` mà `registerMonsterAnimations` cần. */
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
 * Dựng lại hoạt ảnh (đi, đánh, bị đánh, gục) của MỌI loài trong gói `pack` từ khung RIÊNG: gỡ hoạt ảnh cũ (khung bí danh của atlas chính) rồi tạo mới cùng khoá `mon-<loài>-<trạng thái>`.
 * Sprite đang phát hoạt ảnh cũ bị Phaser dừng khi gỡ (`globalRemove`); nơi gọi đặt lại trạng thái hoạt ảnh của thực thể để lần cập nhật kế phát hoạt ảnh mới.
 * Loài thiếu khung nào trong gói thì giữ nguyên hoạt ảnh cũ ở khung đó. Trả danh sách khoá đã dựng lại.
 */
export function registerMonsterAnimations(
  anims: AnimsLike,
  textures: FrameLookup,
  pack: MonsterAtlasPack,
): string[] {
  const done: string[] = [];
  if (!textures.exists(pack.key)) return done;
  const tex = textures.get(pack.key);
  const rebuild = (key: string, names: string[], kind: string, fps: number, repeat: number) => {
    if (!names.every((n) => tex.has(`mon-${kind}-${n}`))) return;
    if (anims.exists(key)) anims.remove(key);
    anims.create({
      key,
      frames: names.map((n) => ({ key: pack.key, frame: `mon-${kind}-${n}` })),
      frameRate: fps,
      repeat,
    });
    done.push(key);
  };
  for (const kind of pack.kinds) {
    rebuild(`mon-${kind}-move`, ["0", "1"], kind, 4, -1);
    for (const state of Object.keys(MON_ONE_SHOT) as Array<keyof typeof MON_ONE_SHOT>) {
      const { frames, fps } = MON_ONE_SHOT[state];
      rebuild(monAnimKey(kind, state), [...frames], kind, fps, 0);
    }
  }
  return done;
}

/**
 * Gỡ texture của gói và trả hoạt ảnh các loài trong gói về khung mượn ở atlas chính `mainKey` (hoạt ảnh cũ trỏ vào texture đã gỡ làm Phaser lỗi khung null).
 * Sprite đang vẽ bằng gói PHẢI đã bị huỷ trước. Trả `true` nếu có gỡ.
 */
export function releaseMonsterAtlas(
  scene: { textures: AtlasLoaderScene["textures"]; anims: AnimsLike },
  pack: MonsterAtlasPack,
  mainKey: string,
): boolean {
  if (!scene.textures.exists(pack.key)) return false;
  registerMonsterAnimations(scene.anims, scene.textures, { ...pack, key: mainKey });
  scene.textures.remove(pack.key);
  return true;
}
