import { describe, expect, it } from "vitest";
import { MONSTER_BY_ID, getMap } from "@tien-gioi/shared";
import { MON_ONE_SHOT, monAnimKey } from "./anim/mon-anim";
import {
  HOA_THAN_ATLAS_KEY,
  HOA_THAN_KINDS,
  HOA_THAN_MAPS,
  HOA_THAN_PACK_ID,
  kindInHoaThan,
  loadHoaThanAtlas,
  mapNeedsHoaThan,
  monAtlasKey,
  registerHoaThanAnimations,
  type AnimsLike,
  type AtlasLoaderScene,
  type FrameLookup,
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

  it("mapNeedsHoaThan / kindInHoaThan: chỉ đúng với bản đồ / loài trong danh sách", () => {
    expect(mapNeedsHoaThan("lang_hoang")).toBe(true);
    expect(mapNeedsHoaThan("uy_van")).toBe(true);
    expect(mapNeedsHoaThan("lac_ha")).toBe(false);
    expect(mapNeedsHoaThan("constructor")).toBe(false);
    expect(kindInHoaThan("lang_vuong")).toBe(true);
    expect(kindInHoaThan("thien_lang_vuong")).toBe(true);
    expect(kindInHoaThan("han_lang")).toBe(false);
    expect(kindInHoaThan("constructor")).toBe(false);
  });

  it("id gói khớp manifest (`atlas:hoa_than`)", () => {
    expect(HOA_THAN_PACK_ID).toBe("atlas:hoa_than");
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

describe("loadHoaThanAtlas: nạp lười, không bao giờ ném lỗi, hỏng thì giữ khung bí danh", () => {
  const all = HOA_THAN_KINDS.flatMap((k) => framesOf(k));

  it("tải xong có đủ khung mọi loài: done(true), đã xin đúng khoá + URL, đã bỏ nghe", () => {
    const f = fakeScene();
    const out: boolean[] = [];
    loadHoaThanAtlas(f.scene, "/packs/a.png?v=1", "/packs/a.json?v=1", (ok) => out.push(ok));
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
    loadHoaThanAtlas(f.scene, "x", "y", (ok) => out.push(ok));
    expect(out).toEqual([true]);
    expect(f.calls.atlas).toEqual([]);
    expect(f.calls.start).toBe(0);
  });

  it("tải xong nhưng không có texture (tệp lỗi): done(false)", () => {
    const f = fakeScene();
    const out: boolean[] = [];
    loadHoaThanAtlas(f.scene, "x", "y", (ok) => out.push(ok));
    f.complete();
    expect(out).toEqual([false]);
  });

  it("thiếu khung của MỘT loài: xoá texture dở dang, done(false) (không để gói hỏng làm mất hình)", () => {
    const f = fakeScene();
    const out: boolean[] = [];
    loadHoaThanAtlas(f.scene, "x", "y", (ok) => out.push(ok));
    f.complete({ [HOA_THAN_ATLAS_KEY]: framesOf(HOA_THAN_KINDS[0]) });
    expect(out).toEqual([false]);
    expect(f.scene.textures.exists(HOA_THAN_ATLAS_KEY)).toBe(false);
  });

  it("bộ tải ném lỗi: done(false), không ném ra ngoài", () => {
    const f = fakeScene();
    f.breakStart();
    const out: boolean[] = [];
    expect(() => loadHoaThanAtlas(f.scene, "x", "y", (ok) => out.push(ok))).not.toThrow();
    expect(out).toEqual([false]);
  });

  it("`complete` bắn hai lần chỉ báo MỘT lần", () => {
    const f = fakeScene();
    const out: boolean[] = [];
    loadHoaThanAtlas(f.scene, "x", "y", (ok) => out.push(ok));
    f.complete({ [HOA_THAN_ATLAS_KEY]: all });
    f.complete();
    expect(out).toEqual([true]);
  });
});

describe("registerHoaThanAnimations: dựng lại hoạt ảnh từ khung RIÊNG", () => {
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
    expect(registerHoaThanAnimations(a.anims, fakeTextures({}))).toEqual([]);
    expect(a.log).toEqual([]);
  });

  it("đủ khung: gỡ hoạt ảnh cũ rồi tạo mới (gỡ TRƯỚC tạo) cho đi / đánh / bị đánh / gục của mọi loài, khung lấy từ atlas Hóa Thần", () => {
    const a = fakeAnims(oldKeys);
    const t = fakeTextures({ [HOA_THAN_ATLAS_KEY]: HOA_THAN_KINDS.flatMap((k) => framesOf(k)) });
    const keys = registerHoaThanAnimations(a.anims, t);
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
    const keys = registerHoaThanAnimations(a.anims, fakeTextures({ [HOA_THAN_ATLAS_KEY]: names }));
    const dieKey = monAnimKey(lack, "die");
    expect(keys).not.toContain(dieKey);
    expect(a.log).not.toContain(`remove ${dieKey}`);
    expect(keys).toContain(`mon-${lack}-move`);
  });
});
