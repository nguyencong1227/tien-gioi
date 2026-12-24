import { describe, it, expect } from "vitest";
import {
  MOTION_PACKS,
  defMotionPack,
  loadMotionPack,
  motionActionFrames,
  motionFrameCount,
  motionFramesComplete,
  motionJsonKey,
  motionRegistry,
  motionTierAllowed,
  motionTextureBytes,
  readMotionJson,
  type MotionLoaderScene,
} from "./mon-motion-pack";
import { monFrameName, parseMonMotion, type MonMotionDef } from "./mon-motion";

const RAW = {
  v: 1,
  w: 40,
  h: 40,
  idle: { n: 4, ms: 220 },
  walk: { n: 8, stride: 11.3, ms: 90 },
  run: { n: 6, stride: 32.4, ms: 70 },
  attack: { n: 6, ms: 75, hit: 3 },
  hurt: { n: 3, ms: 90 },
  die: { n: 6, ms: 110 },
  special: { n: 6, ms: 130, name: "tru", everyMs: 9000 },
};
const DEF = parseMonMotion(RAW)!;
const PACK = defMotionPack("lac_ha_thu", ["lac_ha"], ["lang", "tho"]);

/** Mọi tên khung một loài cần. */
const framesOf = (kind: string, def: MonMotionDef): string[] =>
  motionActionFrames(def).flatMap(([a, n]) =>
    Array.from({ length: n }, (_, i) => monFrameName(kind, a, i)),
  );

describe("gói chuyển động: khai báo", () => {
  it("defMotionPack: id `atlas:<tên>`, khoá texture RIÊNG (khác gói thay thế), tệp trong thư mục gói", () => {
    expect(PACK).toMatchObject({
      name: "lac_ha_thu",
      packId: "atlas:lac_ha_thu",
      key: "atlas-mot-lac_ha_thu",
      image: "atlas-lac_ha_thu/atlas.png",
      json: "atlas-lac_ha_thu/atlas.json",
      motionJson: "atlas-lac_ha_thu/mon-motion.json",
    });
    expect(motionJsonKey(PACK)).toBe("atlas-mot-lac_ha_thu-motion");
  });

  it("MOTION_PACKS rỗng cho tới khi người dùng tick hình và I đóng gói (client y như cũ)", () => {
    expect(MOTION_PACKS).toHaveLength(0);
  });

  it("tra theo loài / bản đồ bằng Map: id lạ ('constructor', '__proto__') không trùng thuộc tính Object", () => {
    const reg = motionRegistry([PACK, defMotionPack("khac", ["han_van"], ["ho"])]);
    expect(reg.packOfKind("lang")).toBe(PACK);
    expect(reg.packOfKind("ho")?.name).toBe("khac");
    expect(reg.packsOfMap("lac_ha")).toEqual([PACK]);
    expect(reg.packsOfMap("khong_co")).toEqual([]);
    for (const k of ["constructor", "__proto__", "toString", "hasOwnProperty", ""])
      expect(reg.packOfKind(k), k).toBeUndefined();
  });
});

describe("bậc đồ hoạ", () => {
  it("bậc Thấp giữ đường cũ HOÀN TOÀN; Vừa trở lên dùng nhiều khung; bậc lạ không được tải thêm gì thừa", () => {
    expect(motionTierAllowed("low")).toBe(false);
    for (const t of ["mid", "high", "ultra"]) expect(motionTierAllowed(t), t).toBe(true);
  });
});

describe("readMotionJson (không tin tệp)", () => {
  it("chỉ nhận loài khai trong `kinds` của gói; loài hỏng bị bỏ; khoá thừa / __proto__ bị bỏ", () => {
    const raw = JSON.parse(
      JSON.stringify({ lang: RAW, tho: { ...RAW, v: 9 }, la: RAW, constructor: RAW }),
    );
    const m = readMotionJson(raw, ["lang", "tho"]);
    expect([...m.keys()]).toEqual(["lang"]);
    expect(m.get("lang")).toEqual(DEF);
    expect(readMotionJson(JSON.parse('{"__proto__":{"idle":1}}'), ["__proto__"]).size).toBe(0);
  });

  it("rác (null, mảng, chuỗi, số) -> rỗng, không ném", () => {
    for (const bad of [null, undefined, [], "x", 7, true])
      expect(readMotionJson(bad, ["lang"]).size).toBe(0);
  });
});

describe("đủ khung / ước bộ nhớ", () => {
  it("đủ khung khi MỌI khung manifest khai đều có; thiếu MỘT khung (kể cả khung cuối của chuỗi chết) thì không đủ", () => {
    const all = new Set(framesOf("lang", DEF));
    expect(all.size).toBe(4 + 8 + 6 + 6 + 3 + 6 + 6);
    expect(motionFramesComplete("lang", DEF, (f) => all.has(f))).toBe(true);
    for (const miss of [
      "mon-lang-idle-0",
      "mon-lang-die-5",
      "mon-lang-special-3",
      "mon-lang-walk-7",
    ]) {
      const s = new Set(all);
      s.delete(miss);
      expect(
        motionFramesComplete("lang", DEF, (f) => s.has(f)),
        miss,
      ).toBe(false);
    }
    // khung của LOÀI KHÁC không thay được
    expect(motionFramesComplete("tho", DEF, (f) => all.has(f))).toBe(false);
  });

  it("manifest tối thiểu (chỉ idle + walk) chỉ cần hai động tác đó", () => {
    const min = parseMonMotion({
      v: 1,
      w: 24,
      h: 24,
      idle: { n: 2, ms: 300 },
      walk: { n: 4, stride: 8 },
    })!;
    expect(motionActionFrames(min)).toEqual([
      ["idle", 2],
      ["walk", 4],
    ]);
    expect(motionFrameCount(min)).toBe(6);
    expect(motionTextureBytes(min)).toBe(6 * 24 * 24 * 4);
    expect(motionFramesComplete("x", min, (f) => framesOf("x", min).includes(f))).toBe(true);
  });

  it("ước bộ nhớ ảnh: Hôi Lang 39 khung 40x40 = 249.600 byte", () => {
    expect(motionFrameCount(DEF)).toBe(39);
    expect(motionTextureBytes(DEF)).toBe(39 * 40 * 40 * 4);
  });
});

/** Cảnh giả: nạp "thành công" khi gọi `start`, với texture + json cho trước. */
function fakeScene(opts: { texFrames?: string[]; json?: unknown; throwOnLoad?: boolean }) {
  const textures = new Map<string, Set<string>>();
  const cache = new Map<string, unknown>();
  const listeners = new Map<string, Array<() => void>>();
  const calls: string[] = [];
  const scene: MotionLoaderScene = {
    textures: {
      exists: (k) => textures.has(k),
      get: (k) => ({ has: (f) => textures.get(k)?.has(f) ?? false }),
      remove: (k) => {
        calls.push(`remove:${k}`);
        textures.delete(k);
      },
    },
    cache: { json: { get: (k) => cache.get(k), remove: (k) => cache.delete(k) } },
    load: {
      atlas: (k) => {
        if (opts.throwOnLoad) throw new Error("boom");
        calls.push(`atlas:${k}`);
        if (opts.texFrames) textures.set(k, new Set(opts.texFrames));
      },
      json: (k) => {
        calls.push(`json:${k}`);
        if (opts.json !== undefined) cache.set(k, opts.json);
      },
      once: (ev, fn) => {
        listeners.set(ev, [...(listeners.get(ev) ?? []), fn]);
      },
      off: (ev, fn) => {
        listeners.set(
          ev,
          (listeners.get(ev) ?? []).filter((f) => f !== fn),
        );
      },
      start: () => {
        calls.push("start");
        for (const fn of [...(listeners.get("complete") ?? [])]) fn();
      },
    },
  };
  return { scene, textures, calls };
}
const URLS = { image: "i.png", json: "a.json", motion: "m.json" };

describe("loadMotionPack", () => {
  it("nạp xong, đủ khung: trả các loài dùng được", () => {
    const f = fakeScene({
      texFrames: [...framesOf("lang", DEF), ...framesOf("tho", DEF)],
      json: { lang: RAW, tho: RAW },
    });
    let got: Map<string, MonMotionDef> | null | undefined;
    loadMotionPack(f.scene, PACK, URLS, (d) => (got = d));
    expect([...got!.keys()].sort()).toEqual(["lang", "tho"]);
    expect(f.calls).toEqual([
      "atlas:atlas-mot-lac_ha_thu",
      "json:atlas-mot-lac_ha_thu-motion",
      "start",
    ]);
  });

  it("loài thiếu khung bị loại, loài đủ vẫn dùng được; texture GIỮ", () => {
    const f = fakeScene({
      texFrames: framesOf("lang", DEF).slice(1).concat(framesOf("tho", DEF)),
      json: { lang: RAW, tho: RAW },
    });
    let got: Map<string, MonMotionDef> | null | undefined;
    loadMotionPack(f.scene, PACK, URLS, (d) => (got = d));
    expect([...got!.keys()]).toEqual(["tho"]);
    expect(f.textures.has(PACK.key)).toBe(true);
  });

  it("không loài nào dùng được (json hỏng / thiếu khung): done(null) và texture dở dang bị gỡ", () => {
    for (const json of [undefined, "rác", { lang: { v: 3 } }]) {
      const f = fakeScene({ texFrames: framesOf("lang", DEF), json });
      let got: Map<string, MonMotionDef> | null | undefined;
      loadMotionPack(f.scene, PACK, URLS, (d) => (got = d));
      expect(got, JSON.stringify(json)).toBeNull();
      expect(f.textures.has(PACK.key)).toBe(false);
    }
  });

  it("tải lỗi (không có texture) hoặc nạp ném lỗi: done(null), không ném, chỉ gọi MỘT lần", () => {
    for (const o of [{ texFrames: undefined }, { throwOnLoad: true }]) {
      const f = fakeScene(o);
      let n = 0;
      let got: unknown = "chưa";
      loadMotionPack(f.scene, PACK, URLS, (d) => ((got = d), n++));
      expect(got).toBeNull();
      expect(n).toBe(1);
    }
  });

  it("đã nạp từ trước: tính lại từ texture + bộ nhớ đệm, KHÔNG nạp chồng cùng khoá", () => {
    const f = fakeScene({ texFrames: framesOf("lang", DEF), json: { lang: RAW } });
    loadMotionPack(f.scene, PACK, URLS, () => {});
    const before = f.calls.length;
    let got: Map<string, MonMotionDef> | null | undefined;
    loadMotionPack(f.scene, PACK, URLS, (d) => (got = d));
    expect([...got!.keys()]).toEqual(["lang"]);
    expect(f.calls.length).toBe(before); // không gọi thêm atlas / json / start
  });
});
