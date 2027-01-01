import { describe, expect, it } from "vitest";
import { MONSTER_BY_ID, getMap } from "@tien-gioi/shared";
import { MON_ONE_SHOT, monAnimKey } from "./anim/mon-anim";
import {
  DAI_THUA_PACK,
  DO_KIEP_PACK,
  HOA_THAN_ATLAS_KEY,
  HOA_THAN_KINDS,
  HOA_THAN_MAPS,
  HOA_THAN_PACK,
  HOA_THAN_PACK_ID,
  HOP_THE_PACK,
  LUYEN_HU_PACK,
  HAN_GIAO_PACK,
  HAN_GIAO_TRUM_PACK,
  MONSTER_ATLAS_PACKS,
  loadMonsterAtlas,
  monAtlasKey,
  packOfKind,
  packsOfMap,
  registerMonsterAnimations,
  releaseMonsterAtlas,
  type AnimsLike,
  type AtlasLoaderScene,
} from "./atlas-overlay";

const MAIN = "atlas";

/** Kho texture giả: `frames` là bảng khoá -> tập tên khung; `add` mô phỏng texture nạp xong. */
function fakeTextures(frames: Record<string, string[]>) {
  const store = new Map(Object.entries(frames).map(([k, v]) => [k, new Set(v)]));
  return {
    exists: (k: string) => store.has(k),
    get: (k: string) => ({ has: (f: string) => store.get(k)?.has(f) ?? false }),
    remove: (k: string) => store.delete(k),
    add: (k: string, names: string[]) => store.set(k, new Set(names)),
  };
}

const framesOf = (kind: string): string[] => [
  `mon-${kind}`,
  `mon-${kind}-0`,
  `mon-${kind}-1`,
  ...Object.values(MON_ONE_SHOT).flatMap((s) => s.frames.map((n) => `mon-${kind}-${n}`)),
];

describe("atlas Hóa Thần: danh sách bản đồ / loài", () => {
  it("mọi bản đồ trong danh sách là bản đồ có thật; mọi loài trong danh sách là quái có thật", () => {
    for (const id of HOA_THAN_MAPS) expect(getMap(id), `bản đồ ${id}`).toBeDefined();
    for (const k of HOA_THAN_KINDS) expect(MONSTER_BY_ID[k], `quái ${k}`).toBeDefined();
  });

  it("packsOfMap / packOfKind: chỉ đúng với bản đồ / loài trong danh sách của gói", () => {
    expect(packsOfMap("lang_hoang")).toEqual([HOA_THAN_PACK]);
    expect(packsOfMap("uy_van")).toEqual([HOA_THAN_PACK]);
    expect(packsOfMap("lac_ha")).toEqual([]);
    expect(packsOfMap("constructor")).toEqual([]);
    expect(packOfKind("lang_vuong")).toBe(HOA_THAN_PACK);
    expect(packOfKind("thien_lang_vuong")).toBe(HOA_THAN_PACK);
    expect(packOfKind("han_lang")).toBeUndefined();
    expect(packOfKind("constructor")).toBeUndefined();
  });

  it("id gói khớp manifest (`atlas:hoa_than`)", () => {
    expect(HOA_THAN_PACK_ID).toBe("atlas:hoa_than");
  });
});

describe("nhiều gói atlas quái (mỗi chương một gói): Hóa Thần + Luyện Hư + Hợp Thể", () => {
  it("id gói, khoá texture và tệp của từng gói KHÁC nhau và đúng khuôn `atlas:<tên>` / `atlas-<tên>/`", () => {
    expect(LUYEN_HU_PACK.packId).toBe("atlas:luyen_hu");
    expect(LUYEN_HU_PACK.image).toBe("atlas-luyen_hu/atlas.png");
    expect(LUYEN_HU_PACK.json).toBe("atlas-luyen_hu/atlas.json");
    for (const field of ["name", "packId", "key", "image", "json"] as const)
      expect(new Set(MONSTER_ATLAS_PACKS.map((p) => p[field])).size, field).toBe(
        MONSTER_ATLAS_PACKS.length,
      );
  });

  it("mỗi loài thuộc ĐÚNG MỘT gói; mọi loài / bản đồ của MỌI gói là quái / bản đồ có thật", () => {
    const all = MONSTER_ATLAS_PACKS.flatMap((p) => p.kinds);
    expect(new Set(all).size, "loài trùng giữa hai gói").toBe(all.length);
    const choDuLieu = ["tieu_han_giao", "thanh_lan_giao"];
    for (const pack of MONSTER_ATLAS_PACKS) {
      for (const k of pack.kinds) {
        // hình có trước dữ liệu thì phải ghi tên ở đây (mục 132); có dữ liệu rồi thì gỡ
        expect(MONSTER_BY_ID[k] === undefined, `quái ${k}`).toBe(choDuLieu.includes(k));
        expect(packOfKind(k), k).toBe(pack);
      }
      for (const id of pack.maps) expect(getMap(id), `bản đồ ${id}`).toBeDefined();
    }
  });

  it("Triều Khư (Luyện Hư) có gói RIÊNG, không nằm chung gói Hóa Thần: sáu quái thường + ba trùm Giao, `maps` = `trieu_khu` (đã đăng ký, #1663 lát 7-D)", () => {
    expect(LUYEN_HU_PACK.kinds).toEqual([
      "han_giao_au",
      "huyen_bang_giao",
      "han_giao_ho_ve",
      "nich_hon",
      "thuy_thi",
      "hai_u_linh",
      "giao_hoang",
      "long_huyet_giao_vuong",
      "tram_uyen_lao_giao",
    ]);
    for (const k of LUYEN_HU_PACK.kinds) expect(HOA_THAN_KINDS).not.toContain(k);
    expect(packOfKind("han_giao_au")).toBe(LUYEN_HU_PACK);
    expect(packOfKind("thuy_thi")?.packId).toBe("atlas:luyen_hu");
    // vào Triều Khư (đã đăng ký) phải xin ĐÚNG gói Luyện Hư, KHÔNG xin gói Hóa Thần hay Hợp Thể
    expect(getMap("trieu_khu")).toBeDefined();
    expect(LUYEN_HU_PACK.maps).toEqual(["trieu_khu"]);
    expect(packsOfMap("trieu_khu")).toEqual([LUYEN_HU_PACK]);
  });

  it("U Hồn Điện (Hợp Thể, chương 8) có gói RIÊNG `atlas:hop_the`: sáu quái Hạt + hai trùm Hạt, `maps` = `u_hon_dien`; không lẫn gói Hóa Thần / Luyện Hư", () => {
    expect(HOP_THE_PACK.packId).toBe("atlas:hop_the");
    expect(HOP_THE_PACK.image).toBe("atlas-hop_the/atlas.png");
    expect(HOP_THE_PACK.json).toBe("atlas-hop_the/atlas.json");
    expect(HOP_THE_PACK.kinds).toEqual([
      "sa_hat",
      "me_hat_ve",
      "thiet_giap_hat",
      "huyet_vi_hat",
      "cuu_tiet_hat",
      "thien_doc_hat",
      "tu_sa_hat_vuong",
      "hat_hoang_thu_lang",
    ]);
    for (const k of HOP_THE_PACK.kinds) {
      expect(HOA_THAN_KINDS).not.toContain(k);
      expect(LUYEN_HU_PACK.kinds).not.toContain(k);
      expect(packOfKind(k)).toBe(HOP_THE_PACK);
    }
    expect(getMap("u_hon_dien")).toBeDefined();
    expect(HOP_THE_PACK.maps).toEqual(["u_hon_dien"]);
    expect(packsOfMap("u_hon_dien")).toEqual([HOP_THE_PACK]);
    // bản đồ cũ KHÔNG xin gói Hợp Thể (người chơi chưa tới chương 8 không tải hình của nó)
    for (const id of ["lac_ha", "trieu_khu"]) expect(packsOfMap(id)).not.toContain(HOP_THE_PACK);
  });

  it("Kiếm Trạch (Đại Thừa, chương 9) có gói RIÊNG `atlas:dai_thua`: sáu quái thường + bốn trùm, `maps` = `kiem_trach` (đã đăng ký ở #1718); không lẫn ba gói kia; chưa bản đồ nào xin gói", () => {
    expect(DAI_THUA_PACK.packId).toBe("atlas:dai_thua");
    expect(DAI_THUA_PACK.image).toBe("atlas-dai_thua/atlas.png");
    expect(DAI_THUA_PACK.json).toBe("atlas-dai_thua/atlas.json");
    expect(DAI_THUA_PACK.kinds).toEqual([
      "am_binh",
      "co_chien_khoi_binh",
      "kiem_linh",
      "thiet_giap_am_binh",
      "am_tuong",
      "co_chien_khoi_loi",
      "co_chien_khoi_tuong",
      "doan_thien_chien_hon",
      "van_kiem_oan_hon",
      "ngu_to_tan_tran",
    ]);
    for (const k of DAI_THUA_PACK.kinds) {
      expect(HOA_THAN_KINDS).not.toContain(k);
      expect(LUYEN_HU_PACK.kinds).not.toContain(k);
      expect(HOP_THE_PACK.kinds).not.toContain(k);
      expect(packOfKind(k)).toBe(DAI_THUA_PACK);
      expect(MONSTER_BY_ID[k], `loài ${k} có thật`).toBeDefined();
    }
    // `kiem_trach` đã đăng ký (#1718): vào Kiếm Trạch phải xin ĐÚNG gói Đại Thừa, KHÔNG xin gói Hóa Thần / Luyện Hư / Hợp Thể
    expect(getMap("kiem_trach")).toBeDefined();
    expect(DAI_THUA_PACK.maps).toEqual(["kiem_trach"]);
    expect(packsOfMap("kiem_trach")).toEqual([DAI_THUA_PACK]);
    for (const id of ["lac_ha", "trieu_khu", "u_hon_dien"])
      expect(packsOfMap(id)).not.toContain(DAI_THUA_PACK);
  });

  it("Thiên Môn Hạ (Độ Kiếp, chương 10) có gói RIÊNG `atlas:do_kiep`: sáu quái thường + ba trùm, `maps` = `thien_mon_ha` (bản đồ đã đăng ký); không lẫn bốn gói kia; chỉ Thiên Môn Hạ xin gói", () => {
    expect(DO_KIEP_PACK.packId).toBe("atlas:do_kiep");
    expect(DO_KIEP_PACK.image).toBe("atlas-do_kiep/atlas.png");
    expect(DO_KIEP_PACK.json).toBe("atlas-do_kiep/atlas.json");
    expect(DO_KIEP_PACK.kinds).toEqual([
      "tan_anh_am_binh",
      "tan_anh_giao",
      "tan_anh_lang",
      "hao_quang_linh",
      "xich_anh_thu",
      "tan_anh_hat",
      "tan_bang_lao_to",
      "ho_hoang_tan_hon",
      "tan_hon_yeu_hoang",
    ]);
    for (const k of DO_KIEP_PACK.kinds) {
      expect(HOA_THAN_KINDS).not.toContain(k);
      for (const other of [LUYEN_HU_PACK, HOP_THE_PACK, DAI_THUA_PACK])
        expect(other.kinds).not.toContain(k);
      expect(packOfKind(k)).toBe(DO_KIEP_PACK);
      expect(MONSTER_BY_ID[k], `loài ${k} có thật`).toBeDefined();
    }
    expect(getMap("thien_mon_ha"), "bản đồ có thật").toBeDefined();
    expect(DO_KIEP_PACK.maps).toEqual(["thien_mon_ha"]);
    expect(packsOfMap("thien_mon_ha")).toEqual([DO_KIEP_PACK]);
    for (const id of ["lac_ha", "trieu_khu", "u_hon_dien", "kiem_trach"])
      expect(packsOfMap(id)).not.toContain(DO_KIEP_PACK);
  });

  it("Hàn Giao Lĩnh (#3478) có HAI gói: bảy quái thường và năm trùm; chưa đăng ký bản đồ thì chưa bản đồ nào xin gói, đăng ký rồi thì phải xin cả hai", () => {
    expect(HAN_GIAO_PACK.kinds).toHaveLength(7);
    expect(HAN_GIAO_TRUM_PACK.kinds).toHaveLength(5);
    expect(packOfKind("liet_khong_ung")).toBe(HAN_GIAO_PACK);
    expect(packOfKind("giao_thu_mo")).toBe(HAN_GIAO_TRUM_PACK);
    const can = getMap("han_giao_linh") ? ["han_giao_linh"] : [];
    for (const p of [HAN_GIAO_PACK, HAN_GIAO_TRUM_PACK]) expect(p.maps, p.name).toEqual(can);
  });

  it("monAtlasKey: loài Luyện Hư chỉ dùng khoá của gói Luyện Hư; gói Hóa Thần đã nạp mà gói Luyện Hư chưa thì VẪN atlas chính (không lẫn khung giữa hai gói)", () => {
    const kind = "han_giao_au";
    const t1 = fakeTextures({
      [MAIN]: framesOf(kind),
      [HOA_THAN_ATLAS_KEY]: framesOf(kind), // khung trùng tên ở gói KHÁC: không được dùng
    });
    expect(monAtlasKey(t1, MAIN, kind, `mon-${kind}-0`)).toBe(MAIN);
    const t2 = fakeTextures({ [MAIN]: framesOf(kind), [LUYEN_HU_PACK.key]: framesOf(kind) });
    expect(monAtlasKey(t2, MAIN, kind, `mon-${kind}-0`)).toBe(LUYEN_HU_PACK.key);
    expect(monAtlasKey(t2, MAIN, "lang_vuong", "mon-lang_vuong-0")).toBe(MAIN); // loài của gói Hóa Thần, gói đó chưa nạp
  });

  it("loadMonsterAtlas(gói Luyện Hư): xin đúng khoá riêng và đòi ĐỦ khung của gói NÀY (khung loài Hóa Thần không đủ)", () => {
    const all = LUYEN_HU_PACK.kinds.flatMap((k) => framesOf(k));
    const f = fakeScene();
    const out: boolean[] = [];
    loadMonsterAtlas(f.scene, LUYEN_HU_PACK, "/packs/l.png", "/packs/l.json", (ok) => out.push(ok));
    expect(f.calls.atlas).toEqual([[LUYEN_HU_PACK.key, "/packs/l.png", "/packs/l.json"]]);
    f.complete({ [LUYEN_HU_PACK.key]: all });
    expect(out).toEqual([true]);
    const g = fakeScene();
    const bad: boolean[] = [];
    loadMonsterAtlas(g.scene, LUYEN_HU_PACK, "x", "y", (ok) => bad.push(ok));
    g.complete({ [LUYEN_HU_PACK.key]: HOA_THAN_KINDS.flatMap((k) => framesOf(k)) });
    expect(bad).toEqual([false]);
    expect(g.scene.textures.exists(LUYEN_HU_PACK.key)).toBe(false);
  });

  it("registerMonsterAnimations(gói Luyện Hư): chỉ dựng lại hoạt ảnh loài Luyện Hư từ khung của gói này, không đụng hoạt ảnh loài Hóa Thần", () => {
    const log: string[] = [];
    const created: Array<{ key: string; frames: Array<{ key: string }> }> = [];
    const have = new Set<string>(["mon-lang_vuong-move", "mon-han_giao_au-move"]);
    const anims: AnimsLike = {
      exists: (k) => have.has(k),
      remove: (k) => log.push(`remove ${k}`),
      create: (cfg) => created.push(cfg),
    };
    const t = fakeTextures({
      [LUYEN_HU_PACK.key]: LUYEN_HU_PACK.kinds.flatMap((k) => framesOf(k)),
    });
    const keys = registerMonsterAnimations(anims, t, LUYEN_HU_PACK);
    expect(keys).toContain("mon-han_giao_au-move");
    expect(keys.some((k) => k.includes("lang_vuong"))).toBe(false);
    expect(log).toContain("remove mon-han_giao_au-move");
    expect(log).not.toContain("remove mon-lang_vuong-move");
    for (const c of created) for (const fr of c.frames) expect(fr.key).toBe(LUYEN_HU_PACK.key);
    // gói Hóa Thần chưa nạp: không dựng gì dù gọi với gói của nó
    expect(registerMonsterAnimations(anims, t, HOA_THAN_PACK)).toEqual([]);
  });
});

describe("monAtlasKey: chọn atlas theo TỪNG khung, rơi về atlas chính khi thiếu", () => {
  const kind = "thien_lang_vuong";

  it("chưa nạp gói: atlas chính (khung bí danh)", () => {
    expect(monAtlasKey(fakeTextures({ [MAIN]: framesOf(kind) }), MAIN, kind, `mon-${kind}`)).toBe(
      MAIN,
    );
  });

  it("đã nạp gói và có khung: atlas Hóa Thần", () => {
    const t = fakeTextures({ [MAIN]: framesOf(kind), [HOA_THAN_ATLAS_KEY]: framesOf(kind) });
    expect(monAtlasKey(t, MAIN, kind, `mon-${kind}`)).toBe(HOA_THAN_ATLAS_KEY);
    expect(monAtlasKey(t, MAIN, kind, `mon-${kind}-die-3`)).toBe(HOA_THAN_ATLAS_KEY);
  });

  it("gói thiếu đúng khung đó (hỏng một phần): khung đó rơi về atlas chính, khung khác vẫn lấy ở gói", () => {
    const part = framesOf(kind).filter((f) => f !== `mon-${kind}-hurt`);
    const t = fakeTextures({ [MAIN]: framesOf(kind), [HOA_THAN_ATLAS_KEY]: part });
    expect(monAtlasKey(t, MAIN, kind, `mon-${kind}-hurt`)).toBe(MAIN);
    expect(monAtlasKey(t, MAIN, kind, `mon-${kind}-0`)).toBe(HOA_THAN_ATLAS_KEY);
  });

  it("loài KHÔNG thuộc gói dùng atlas chính dù gói có khung trùng tên", () => {
    const t = fakeTextures({
      [MAIN]: ["mon-han_lang-0"],
      [HOA_THAN_ATLAS_KEY]: ["mon-han_lang-0"],
    });
    expect(monAtlasKey(t, MAIN, "han_lang", "mon-han_lang-0")).toBe(MAIN);
  });
});

/** Cảnh giả cho `loadHoaThanAtlas`: `complete(frames)` mô phỏng tải xong (đặt texture) rồi bắn `complete`. */
function fakeScene(initial: Record<string, string[]> = {}) {
  const textures = fakeTextures(initial);
  const listeners = new Set<() => void>();
  const calls = { atlas: [] as string[][], start: 0 };
  let throwOnStart = false;
  const scene: AtlasLoaderScene = {
    textures,
    load: {
      atlas: (key, image, json) => calls.atlas.push([key, image, json]),
      once: (_e, fn) => listeners.add(fn),
      off: (_e, fn) => listeners.delete(fn),
      start: () => {
        calls.start++;
        if (throwOnStart) throw new Error("loader chết");
      },
    },
  };
  return {
    scene,
    calls,
    listeners,
    breakStart: () => (throwOnStart = true),
    complete(frames?: Record<string, string[]>) {
      for (const [k, v] of Object.entries(frames ?? {})) textures.add(k, v);
      for (const fn of [...listeners]) fn();
    },
  };
}

describe("loadMonsterAtlas (gói Hóa Thần): nạp lười, không bao giờ ném lỗi, hỏng thì giữ khung bí danh", () => {
  const all = HOA_THAN_KINDS.flatMap((k) => framesOf(k));

  it("tải xong có đủ khung mọi loài: done(true), đã xin đúng khoá + URL, đã bỏ nghe", () => {
    const f = fakeScene();
    const out: boolean[] = [];
    loadMonsterAtlas(f.scene, HOA_THAN_PACK, "/packs/a.png?v=1", "/packs/a.json?v=1", (ok) =>
      out.push(ok),
    );
    expect(f.calls.atlas).toEqual([[HOA_THAN_ATLAS_KEY, "/packs/a.png?v=1", "/packs/a.json?v=1"]]);
    expect(f.calls.start).toBe(1);
    expect(out).toEqual([]);
    f.complete({ [HOA_THAN_ATLAS_KEY]: all });
    expect(out).toEqual([true]);
    expect(f.listeners.size).toBe(0);
  });

  it("đã có texture: done(true) ngay, không tải lại", () => {
    const f = fakeScene({ [HOA_THAN_ATLAS_KEY]: all });
    const out: boolean[] = [];
    loadMonsterAtlas(f.scene, HOA_THAN_PACK, "x", "y", (ok) => out.push(ok));
    expect(out).toEqual([true]);
    expect(f.calls.atlas).toEqual([]);
    expect(f.calls.start).toBe(0);
  });

  it("tải xong nhưng không có texture (tệp lỗi): done(false)", () => {
    const f = fakeScene();
    const out: boolean[] = [];
    loadMonsterAtlas(f.scene, HOA_THAN_PACK, "x", "y", (ok) => out.push(ok));
    f.complete();
    expect(out).toEqual([false]);
  });

  it("thiếu khung của MỘT loài: xoá texture dở dang, done(false) (không để gói hỏng làm mất hình)", () => {
    const f = fakeScene();
    const out: boolean[] = [];
    loadMonsterAtlas(f.scene, HOA_THAN_PACK, "x", "y", (ok) => out.push(ok));
    f.complete({ [HOA_THAN_ATLAS_KEY]: framesOf(HOA_THAN_KINDS[0]) });
    expect(out).toEqual([false]);
    expect(f.scene.textures.exists(HOA_THAN_ATLAS_KEY)).toBe(false);
  });

  it("bộ tải ném lỗi: done(false), không ném ra ngoài", () => {
    const f = fakeScene();
    f.breakStart();
    const out: boolean[] = [];
    expect(() =>
      loadMonsterAtlas(f.scene, HOA_THAN_PACK, "x", "y", (ok) => out.push(ok)),
    ).not.toThrow();
    expect(out).toEqual([false]);
  });

  it("`complete` bắn hai lần chỉ báo MỘT lần", () => {
    const f = fakeScene();
    const out: boolean[] = [];
    loadMonsterAtlas(f.scene, HOA_THAN_PACK, "x", "y", (ok) => out.push(ok));
    f.complete({ [HOA_THAN_ATLAS_KEY]: all });
    f.complete();
    expect(out).toEqual([true]);
  });
});

describe("registerMonsterAnimations (gói Hóa Thần): dựng lại hoạt ảnh từ khung RIÊNG", () => {
  function fakeAnims(existing: string[]) {
    const have = new Set(existing);
    const log: string[] = [];
    const created: Array<{
      key: string;
      frames: Array<{ key: string; frame: string }>;
      frameRate: number;
      repeat: number;
    }> = [];
    const anims: AnimsLike = {
      exists: (k) => have.has(k),
      remove: (k) => {
        have.delete(k);
        log.push(`remove ${k}`);
      },
      create: (cfg) => {
        have.add(cfg.key);
        log.push(`create ${cfg.key}`);
        created.push(cfg);
      },
    };
    return { anims, log, created };
  }

  const oldKeys = HOA_THAN_KINDS.flatMap((k) => [
    `mon-${k}-move`,
    ...Object.keys(MON_ONE_SHOT).map((s) => `mon-${k}-${s}`),
  ]);

  it("gói chưa nạp: không đụng hoạt ảnh nào", () => {
    const a = fakeAnims(oldKeys);
    expect(registerMonsterAnimations(a.anims, fakeTextures({}), HOA_THAN_PACK)).toEqual([]);
    expect(a.log).toEqual([]);
  });

  it("đủ khung: gỡ hoạt ảnh cũ rồi tạo mới (gỡ TRƯỚC tạo) cho đi / đánh / bị đánh / gục của mọi loài, khung lấy từ atlas Hóa Thần", () => {
    const a = fakeAnims(oldKeys);
    const t = fakeTextures({ [HOA_THAN_ATLAS_KEY]: HOA_THAN_KINDS.flatMap((k) => framesOf(k)) });
    const keys = registerMonsterAnimations(a.anims, t, HOA_THAN_PACK);
    expect(keys.sort()).toEqual([...oldKeys].sort());
    for (const k of oldKeys)
      expect(a.log.indexOf(`remove ${k}`)).toBeLessThan(a.log.indexOf(`create ${k}`));
    for (const c of a.created) {
      expect(c.frames.length).toBeGreaterThan(0);
      for (const fr of c.frames) expect(fr.key).toBe(HOA_THAN_ATLAS_KEY);
    }
    const move = a.created.find((c) => c.key === `mon-${HOA_THAN_KINDS[0]}-move`)!;
    expect(move.frames.map((f) => f.frame)).toEqual([
      `mon-${HOA_THAN_KINDS[0]}-0`,
      `mon-${HOA_THAN_KINDS[0]}-1`,
    ]);
    expect(move.repeat).toBe(-1);
    const die = a.created.find((c) => c.key === monAnimKey(HOA_THAN_KINDS[0], "die"))!;
    expect(die.repeat).toBe(0);
    expect(die.frames.length).toBe(MON_ONE_SHOT.die.frames.length);
  });

  it("gói thiếu khung gục của một loài: hoạt ảnh gục của loài đó GIỮ NGUYÊN (không gỡ), các hoạt ảnh khác vẫn dựng lại", () => {
    const a = fakeAnims(oldKeys);
    const lack = HOA_THAN_KINDS[0];
    const names = HOA_THAN_KINDS.flatMap((k) => framesOf(k)).filter(
      (f) => f !== `mon-${lack}-die-2`,
    );
    const keys = registerMonsterAnimations(
      a.anims,
      fakeTextures({ [HOA_THAN_ATLAS_KEY]: names }),
      HOA_THAN_PACK,
    );
    const dieKey = monAnimKey(lack, "die");
    expect(keys).not.toContain(dieKey);
    expect(a.log).not.toContain(`remove ${dieKey}`);
    expect(keys).toContain(`mon-${lack}-move`);
  });

  it("releaseMonsterAtlas: hoạt ảnh về khung của atlas chính TRƯỚC khi gỡ texture; chỉ gỡ texture của gói; gọi lại thì không làm gì", () => {
    const a = fakeAnims(oldKeys);
    const all = HOA_THAN_KINDS.flatMap((k) => framesOf(k));
    const t = fakeTextures({ [MAIN]: all, [HOA_THAN_ATLAS_KEY]: all, [LUYEN_HU_PACK.key]: ["x"] });
    const tex = {
      ...t,
      remove: (k: string) => {
        a.log.push(`texture ${k}`);
        return t.remove(k);
      },
    };
    expect(releaseMonsterAtlas({ textures: tex, anims: a.anims }, HOA_THAN_PACK, MAIN)).toBe(true);
    expect(a.log.at(-1)).toBe(`texture ${HOA_THAN_ATLAS_KEY}`);
    expect(a.created.map((c) => c.key).sort()).toEqual([...oldKeys].sort());
    for (const c of a.created) for (const fr of c.frames) expect(fr.key).toBe(MAIN);
    expect(t.exists(HOA_THAN_ATLAS_KEY)).toBe(false);
    expect(t.exists(MAIN) && t.exists(LUYEN_HU_PACK.key)).toBe(true);
    const n = a.log.length;
    expect(releaseMonsterAtlas({ textures: tex, anims: a.anims }, HOA_THAN_PACK, MAIN)).toBe(false);
    expect(a.log.length).toBe(n);
  });
});
