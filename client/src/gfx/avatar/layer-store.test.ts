// Kho ảnh lớp (mục 81, L2): nạp lười + dùng chung tệp + thử lại khi lỗi, trên PNG + bảng neo THẬT của mẫu L0 (giải mã bằng bộ giải mã của I, tiêm vào).
import fs from "node:fs";
import { fileURLToPath } from "node:url";
import { beforeAll, describe, expect, it } from "vitest";
import { defaultLook } from "@tien-gioi/shared";
import type { RawImage } from "./compose";
import {
  AVATAR_ART_L0,
  avatarLookKey,
  DEFAULT_MAIN,
  DEFAULT_SUB,
  layerFilesOf,
  type AvatarLookSpec,
} from "./look-assets";
import { AvatarLayerStore } from "./layer-store";

const dir = fileURLToPath(
  new URL(`../../../../docs/art/ngoai-hinh/l0/${AVATAR_ART_L0.size}/`, import.meta.url),
);
let decodePNG: (b: Buffer) => RawImage;
beforeAll(async () => {
  const s = (await import(
    fileURLToPath(new URL("../../../scripts/avatar/surface.mjs", import.meta.url))
  )) as { decodePNG: typeof decodePNG };
  decodePNG = s.decodePNG;
});

const spec = (gender: "nam" | "nu" = "nam", dyeA = 0): AvatarLookSpec => ({
  gender,
  look: { ...defaultLook(gender), dyeA },
  defaults: { main: DEFAULT_MAIN, sub: DEFAULT_SUB },
});
const flush = async () => {
  for (let i = 0; i < 6; i++) await Promise.resolve();
  await new Promise((r) => setTimeout(r, 0));
};

function harness(retryMs = 1000) {
  const calls: string[] = [];
  const fail = new Set<string>();
  const boom = new Set<string>(); // tệp mà bộ giải mã NÉM (lỗi mạng / ảnh hỏng), khác `fail` (trả null)
  const jsonFail = { on: false, bad: false };
  const time = { now: 0 };
  const store = new AvatarLayerStore({
    manifest: AVATAR_ART_L0,
    baseUrl: "/assets/avatar/",
    retryMs,
    clock: () => time.now,
    fetchJson: async (url) => {
      calls.push(url);
      if (jsonFail.on) throw new Error("mạng lỗi");
      if (jsonFail.bad) return { phien_ban: 999 };
      return JSON.parse(fs.readFileSync(dir + "anchors.json", "utf-8"));
    },
    decode: async (url) => {
      calls.push(url);
      const file = url.slice(url.lastIndexOf("/") + 1);
      if (boom.has(file)) throw new Error("giải mã ném");
      if (fail.has(file)) return null;
      return decodePNG(fs.readFileSync(dir + file));
    },
  });
  return { store, calls, fail, boom, jsonFail, time };
}

describe("AvatarLayerStore", () => {
  it("register -> assets null cho tới khi bảng neo + đủ bảy ảnh về; rồi trả đủ, và trả CHÍNH đối tượng đó ở lần sau (bảng nhuộm giữ định danh)", async () => {
    const { store } = harness();
    const key = store.register(spec());
    expect(key).toBe(avatarLookKey(spec(), AVATAR_ART_L0));
    expect(store.assets(key)).toBeNull();
    await flush();
    const a = store.assets(key)!;
    expect(a).not.toBeNull();
    expect(Object.keys(a.images).sort()).toEqual([
      "body",
      "boots",
      "face",
      "hairBack",
      "hairFront",
      "outfit",
      "weapon",
    ]);
    expect(a.anchors.frame).toEqual({ w: 40, h: 52 }); // cỡ U người dùng chốt (mục 89)
    expect(a.images.body!.w).toBe(52 * 40); // idle 4 + walk 6 + slash 5 + năm cast_* x 4 + run 6 + hurt 2 + die 5 + meditate 4 (#2002)
    expect(store.assets(key)).toBe(a);
    expect(a.palettes.body).toBe(a.palettes.outfit); // một bảng dùng chung các lớp
    expect(store.loadedAnchors()).toBe(a.anchors);
  });

  it("áo choàng (`cloak`, B 23/12): người mặc áo choàng CÓ hình nạp thêm đúng tờ `cloak-<mã>-<giới>.png` và `assets.images.cloak` có mặt; người không mặc thì không nạp tờ nào của cloak", async () => {
    const calls: string[] = [];
    const store = new AvatarLayerStore({
      manifest: { ...AVATAR_ART_L0, cloak: [2] },
      baseUrl: "/assets/avatar/",
      retryMs: 1000,
      clock: () => 0,
      fetchJson: async () => JSON.parse(fs.readFileSync(dir + "anchors.json", "utf-8")),
      decode: async (url) => {
        const file = url.slice(url.lastIndexOf("/") + 1);
        calls.push(file);
        if (file.startsWith("cloak-")) return { w: 1, h: 1, data: new Uint8ClampedArray(4) };
        return decodePNG(fs.readFileSync(dir + file));
      },
    });
    const wearing = (cloak: number): AvatarLookSpec => ({
      ...spec(),
      look: { ...spec().look, cloak },
    });
    const k2 = store.register(wearing(2));
    const k0 = store.register(wearing(0));
    expect(k2).not.toBe(k0);
    await flush();
    expect(store.assets(k2)!.images.cloak).toBeDefined();
    expect(store.assets(k2)!.palettes.cloak).toBe(store.assets(k2)!.palettes.outfit);
    expect(store.assets(k0)!.images.cloak).toBeUndefined();
    expect(calls.filter((f) => f.startsWith("cloak-"))).toEqual(["cloak-2-nam.png"]);
    // mã 3 chưa có hình trong bộ hình này: coi như không mặc, không nạp tờ nào
    const k3 = store.register(wearing(3));
    await flush();
    expect(store.assets(k3)!.images.cloak).toBeUndefined();
    expect(calls.filter((f) => f.startsWith("cloak-"))).toEqual(["cloak-2-nam.png"]);
  });

  it("dùng chung tệp: hai người khác giới / khác màu nạp mỗi tệp ĐÚNG MỘT lần, bảng neo một lần", async () => {
    const { store, calls } = harness();
    store.register(spec("nam", 0));
    store.register(spec("nam", 5)); // cùng hình, khác màu
    store.register(spec("nu", 0));
    store.register(spec("nu", 0)); // gọi lại
    await flush();
    const want = new Set([
      "/assets/avatar/40x52/anchors.json",
      ...Object.values(layerFilesOf(spec("nam"), AVATAR_ART_L0)).map(
        (f) => `/assets/avatar/40x52/${f}`,
      ),
      ...Object.values(layerFilesOf(spec("nu"), AVATAR_ART_L0)).map(
        (f) => `/assets/avatar/40x52/${f}`,
      ),
    ]);
    expect(new Set(calls)).toEqual(want);
    expect(calls).toHaveLength(want.size); // không tệp nào nạp hai lần
    for (const s of [spec("nam", 0), spec("nam", 5), spec("nu", 0)])
      expect(store.assets(avatarLookKey(s, AVATAR_ART_L0))).not.toBeNull();
  });

  it("một tệp lỗi: assets null; CHƯA tới retryMs thì KHÔNG tải lại; qua retryMs thì thử lại và sẵn sàng khi tệp về", async () => {
    const h = harness(1000);
    h.fail.add("outfit-dao_bao-nam.png");
    const key = h.store.register(spec());
    await flush();
    expect(h.store.assets(key)).toBeNull();
    const before = h.calls.length;
    h.time.now = 999;
    h.store.assets(key);
    await flush();
    expect(h.calls.length).toBe(before);
    h.fail.clear();
    h.time.now = 1000;
    expect(h.store.assets(key)).toBeNull(); // kích hoạt nạp lại
    await flush();
    expect(h.calls.length).toBe(before + 1);
    expect(h.store.assets(key)).not.toBeNull();
  });

  it("bảng neo lỗi mạng / sai phiên bản / hỏng: assets null, không ném; thử lại được sau retryMs", async () => {
    const h = harness(500);
    h.jsonFail.on = true;
    const key = h.store.register(spec());
    await flush();
    expect(h.store.assets(key)).toBeNull();
    expect(h.store.loadedAnchors()).toBeNull();
    h.jsonFail.on = false;
    h.jsonFail.bad = true; // phien_ban quá mới
    h.time.now = 500;
    h.store.assets(key);
    await flush();
    expect(h.store.assets(key)).toBeNull();
    h.jsonFail.bad = false;
    h.time.now = 1000;
    h.store.assets(key);
    await flush();
    expect(h.store.assets(key)).not.toBeNull();
  });

  it("khoá lạ / chưa register: null, không ném, không nạp gì", async () => {
    const { store, calls } = harness();
    for (const k of ["", "x", "constructor", "__proto__"]) expect(store.assets(k)).toBeNull();
    await flush();
    expect(calls).toEqual([]);
  });

  it("decode ném lỗi (thay vì trả null): coi là tệp lỗi, không rò lỗi ra ngoài", async () => {
    const calls: string[] = [];
    const store = new AvatarLayerStore({
      manifest: AVATAR_ART_L0,
      baseUrl: "/a/",
      fetchJson: async () => JSON.parse(fs.readFileSync(dir + "anchors.json", "utf-8")),
      decode: async (u) => {
        calls.push(u);
        throw new Error("hỏng");
      },
    });
    const key = store.register(spec());
    await flush();
    expect(store.assets(key)).toBeNull();
    expect(calls.length).toBeGreaterThan(0);
  });
  it("bộ giải mã NÉM (không chỉ trả null) cho một tệp: không treo ở trạng thái đang nạp, assets null, không ném ra ngoài; thử lại đúng sau retryMs", async () => {
    const { store, calls, boom, time } = harness(1000);
    const bad = layerFilesOf(spec(), AVATAR_ART_L0).hairFront;
    boom.add(bad); // đặt TRƯỚC register: lần nạp đầu đã ném
    const key = store.register(spec());
    await flush();
    expect(store.assets(key)).toBeNull();
    const nBad = () => calls.filter((c) => c.endsWith(`/${bad}`)).length;
    expect(nBad()).toBe(1);
    time.now = 999; // chưa tới hạn thử lại
    store.register(spec());
    await flush();
    expect(nBad()).toBe(1);
    boom.delete(bad);
    time.now = 1000; // tới hạn: thử lại và lần này thành công
    store.register(spec());
    await flush();
    expect(nBad()).toBe(2);
    expect(store.assets(key)).not.toBeNull();
  });
});
