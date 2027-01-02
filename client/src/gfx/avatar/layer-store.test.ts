// Kho ảnh lớp (mục 81, L2): nạp lười + dùng chung tệp + thử lại khi lỗi, trên PNG + bảng neo THẬT của mẫu L0 (giải mã bằng bộ giải mã của I, tiêm vào).
import fs from "node:fs";
import { fileURLToPath } from "node:url";
import { beforeAll, describe, expect, it } from "vitest";
import { defaultLook } from "@tien-gioi/shared";
import type { RawImage } from "./compose";
import { rampOf } from "./dye";
import {
  AVATAR_ART_L0,
  avatarLookKey,
  CLOAK_COLORS,
  DEFAULT_MAIN,
  DEFAULT_SUB,
  layerFilesOf,
  type AvatarLookSpec,
} from "./look-assets";
import { imageBytes, isCropped, isIndexed, FRAME_GRID_LAYERS, toStored } from "./indexed";
import { AVATAR_STORE_CAP_MB, AvatarLayerStore } from "./layer-store";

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

  it("`register(spec, true)` (nạp lười, #4028): chỉ nạp bảng neo; lần `assets` đầu mới nạp tờ, mỗi tờ một lần; đăng ký lười lại không nạp thêm", async () => {
    const { store, calls } = harness();
    const key = store.register(spec(), true);
    expect(key).toBe(avatarLookKey(spec(), AVATAR_ART_L0));
    await flush();
    expect(calls.map((u) => u.slice(u.lastIndexOf("/") + 1))).toEqual(["anchors.json"]);
    expect(store.assets(key)).toBeNull(); // hỏi lần đầu: bắt đầu nạp
    await flush();
    const a = store.assets(key);
    expect(a).not.toBeNull();
    const n = calls.length;
    expect(n).toBe(8); // bảng neo + bảy tờ
    // hình y hệt cách nạp ngay: cùng tờ, cùng điểm ảnh, cùng bảng nhuộm
    const ngay = harness().store;
    const k = ngay.register(spec());
    await flush();
    expect(ngay.assets(k)).toEqual(a);
    store.register(spec(), true);
    expect(store.assets(key)).toBe(a);
    await flush();
    expect(calls).toHaveLength(n);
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
    // áo choàng có hình: bảng nhuộm RIÊNG theo mã (CLOAK_COLORS), khác bảng chung của y phục (xem look-assets.test.ts)
    expect(store.assets(k2)!.palettes.cloak).not.toBe(store.assets(k2)!.palettes.outfit);
    expect(store.assets(k2)!.palettes.cloak!.main).toEqual(rampOf(CLOAK_COLORS[2]![0]));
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

// ---------------------------------------------------------------- trần RAM (#2542): bỏ tờ dùng lâu nhất, nạp lại khi cần

describe("AvatarLayerStore: trần RAM của tờ đã giải mã (#2542)", () => {
  /**
   * Mỗi tờ giả 100 x 10 x 4 = 4000 byte; trần tính theo SỐ TỜ để ca kiểm đọc được. Bảng neo là bảng THẬT của mẫu L0. Tờ giả có MỘT điểm bán trong suốt (alpha 128) nên KHÔNG đổi được sang
   * dạng chỉ số: kho giữ RGBA `w * h * 4` và phép tính trần theo số tờ vẫn đúng (dạng chỉ số có ca riêng ở dưới).
   */
  const SHEET = 100 * 10 * 4;
  function capHarness(capSheets: number) {
    const decoded: string[] = [];
    const store = new AvatarLayerStore({
      manifest: AVATAR_ART_L0,
      baseUrl: "/assets/avatar/",
      capBytes: capSheets * SHEET,
      fetchJson: async () => JSON.parse(fs.readFileSync(dir + "anchors.json", "utf-8")),
      decode: async (url) => {
        decoded.push(url.slice(url.lastIndexOf("/") + 1));
        const data = new Uint8ClampedArray(SHEET);
        data[3] = 128;
        return { w: 100, h: 10, data };
      },
    });
    return { store, decoded };
  }
  /** A: nam, tóc 1, mặt 1; B: nữ, tóc 2, mặt 2. Mỗi người bảy tờ, CHUNG đúng một tờ (`weapon-1.png`). */
  const lookA = (): AvatarLookSpec => ({
    ...spec("nam"),
    look: { ...defaultLook("nam"), hair: 1, face: 1 },
  });
  const lookB = (): AvatarLookSpec => ({
    ...spec("nu"),
    look: { ...defaultLook("nu"), hair: 2, face: 2 },
  });
  const filesA = Object.values(layerFilesOf(lookA(), AVATAR_ART_L0));
  const filesB = Object.values(layerFilesOf(lookB(), AVATAR_ART_L0));

  it("mặc định trần = AVATAR_STORE_CAP_MB MiB; gói nhỏ hơn trần thì KHÔNG bỏ tờ nào và `bytes` = tổng `imageBytes` các tờ đang giữ", async () => {
    const { store } = harness();
    expect(store.stats().capBytes).toBe(AVATAR_STORE_CAP_MB * 1024 * 1024);
    const key = store.register(spec());
    await flush();
    expect(store.assets(key)).not.toBeNull();
    const st = store.stats();
    expect(st.sheets).toBe(7);
    expect(st.evicted).toBe(0);
    expect(st.bytes).toBe(
      Object.values(store.assets(key)!.images).reduce((n, im) => n + imageBytes(im!), 0),
    );
  });

  it("tờ THẬT đổi được thì kho giữ dạng CHỈ SỐ MÀU (#2580), tờ LƯỚI KHUNG còn cắt lề trống từng ô (#3007): một tờ lớn dưới 0,1 MiB thay vì 1,24 MiB, cả ngoại hình < 0,4 MiB; tờ không đổi được thì giữ RGBA", async () => {
    const { store } = harness();
    const key = store.register(spec());
    await flush();
    const imgs = store.assets(key)!.images;
    expect(Object.keys(imgs)).toHaveLength(7);
    for (const [layer, im] of Object.entries(imgs)) {
      // lưới khung (thân / hài / y phục / áo choàng / phụ kiện): cắt lề; tóc / mặt / kiếm: chỉ số nguyên tờ
      expect(isCropped(im!), layer).toBe(FRAME_GRID_LAYERS.has(layer as never));
      expect(isIndexed(im!), layer).toBe(!FRAME_GRID_LAYERS.has(layer as never));
    }
    const outfit = imgs.outfit!;
    expect(outfit.w * outfit.h).toBe(2080 * 156); // cỡ logic vẫn là cả tờ
    expect(imageBytes(outfit)).toBeLessThan(0.1 * 1024 * 1024);
    expect(store.stats().bytes).toBeLessThan(0.4 * 1024 * 1024);
    // mọi tờ kho giữ == tờ dựng thẳng bằng `toStored` (cùng một chỗ quyết định dạng giữ)
    const cell = { w: 40, h: 52 };
    for (const [layer, file] of Object.entries(layerFilesOf(spec(), AVATAR_ART_L0)))
      expect(imageBytes(imgs[layer as never]!), file).toBe(
        imageBytes(
          toStored(
            decodePNG(fs.readFileSync(dir + file)),
            FRAME_GRID_LAYERS.has(layer as never) ? cell : null,
          ),
        ),
      );
    // tờ có điểm bán trong suốt: giữ RGBA nguyên vẹn
    const { store: s2 } = capHarness(Infinity);
    const k2 = s2.register(lookA());
    await flush();
    for (const im of Object.values(s2.assets(k2)!.images)) {
      expect(isIndexed(im!)).toBe(false);
      expect(isCropped(im!)).toBe(false);
      expect(imageBytes(im!)).toBe(SHEET);
    }
  });

  it("`otherBytes` (#3569): kho bỏ tờ theo trần còn lại sau phần kho kia giữ, không dưới `minCapBytes`", async () => {
    for (const [other, sheets] of [
      [0, 13],
      [8, 6],
      [100, 4],
    ] as const) {
      const store = new AvatarLayerStore({
        manifest: AVATAR_ART_L0,
        baseUrl: "/assets/avatar/",
        capBytes: 14 * SHEET,
        minCapBytes: 4 * SHEET,
        otherBytes: () => other * SHEET,
        fetchJson: async () => JSON.parse(fs.readFileSync(dir + "anchors.json", "utf-8")),
        decode: async () => {
          const data = new Uint8ClampedArray(SHEET);
          data[3] = 128;
          return { w: 100, h: 10, data };
        },
      });
      store.register(lookA());
      store.register(lookB()); // 13 tờ
      await flush();
      expect(store.stats().sheets, `kho kia giữ ${other} tờ`).toBe(sheets);
      expect(store.held()).toBe(sheets * SHEET);
    }
  });

  it("vượt trần thì bỏ tờ dùng LÂU NHẤT, giữ tờ của ngoại hình vừa chạm (và tờ dùng chung với nó); bản dựng của ngoại hình bị bỏ tờ không còn trả về", async () => {
    expect(filesA.filter((f) => filesB.includes(f))).toEqual(["weapon-1.png"]);
    const { store } = capHarness(10); // 7 + 6 tờ mới = 13 > 10
    const a = store.register(lookA());
    await flush();
    const builtA = store.assets(a);
    expect(builtA).not.toBeNull();
    const b = store.register(lookB());
    await flush();
    const st = store.stats();
    expect(st.bytes).toBeLessThanOrEqual(10 * SHEET);
    expect(st.sheets).toBe(10);
    expect(st.evicted).toBe(3);
    expect(store.assets(b)).not.toBeNull(); // người vừa chạm đủ tờ
    expect(store.assets(a)).toBeNull(); // A mất ba tờ: không trả bản dựng cũ (đang nạp lại)
  });

  it("ngoại hình bị bỏ tờ mà cần lại thì nạp lại ĐÚNG các tờ đã mất (mỗi tờ một lần) rồi dựng được; tờ còn giữ không nạp lại", async () => {
    const { store, decoded } = capHarness(10);
    const a = store.register(lookA());
    await flush();
    store.register(lookB());
    await flush();
    const before = decoded.length;
    expect(store.assets(a)).toBeNull(); // chạm lại A: bắt đầu nạp tờ thiếu
    await flush();
    const again = decoded.slice(before);
    expect(again).toHaveLength(3);
    expect(new Set(again).size).toBe(3);
    for (const f of again) expect(filesA).toContain(f);
    expect(again).not.toContain("weapon-1.png"); // tờ dùng chung vẫn được giữ
    expect(store.assets(a)).not.toBeNull();
    expect(store.stats().bytes).toBeLessThanOrEqual(10 * SHEET);
  });

  it("trần vừa đủ một ngoại hình: tờ của người vừa chạm không bị bỏ dù kho phải bỏ hết tờ của người kia", async () => {
    const { store } = capHarness(7);
    const a = store.register(lookA());
    await flush();
    const b = store.register(lookB());
    await flush();
    expect(store.assets(b)).not.toBeNull();
    expect(store.assets(a)).toBeNull();
    expect(store.stats().bytes).toBeLessThanOrEqual(7 * SHEET);
  });

  it("tờ dạng CHỈ SỐ / CẮT LỀ: trần và việc bỏ tờ tính theo `imageBytes` (không phải w*h*4): `bytes` luôn bằng tổng các tờ còn giữ, về đúng 0 khi mọi tờ bị bỏ", async () => {
    // tờ giả một màu đặc kín 100 x 10: chỉ số = 1000 byte + bảng màu 8 byte (mục 0 + một màu); tờ LƯỚI KHUNG (ô 40 x 52 nên 3 ô: hộp 40 / 40 / 20 x 10) = 1000 + 8 + thư mục 3 x 12
    const OTHER = 100 * 10 + 8;
    const FRAME = 100 * 10 + 8 + 3 * 12;
    const store = new AvatarLayerStore({
      manifest: AVATAR_ART_L0,
      baseUrl: "/assets/avatar/",
      capBytes: 10 * FRAME,
      fetchJson: async () => JSON.parse(fs.readFileSync(dir + "anchors.json", "utf-8")),
      decode: async () => ({ w: 100, h: 10, data: new Uint8ClampedArray(SHEET).fill(255) }),
    });
    const a = store.register(lookA());
    await flush();
    // mỗi ngoại hình ở đây: 3 tờ lưới khung (thân, hài, y phục) + 4 tờ khác (tóc sau, tóc trước, mặt, kiếm)
    expect(store.stats()).toMatchObject({ sheets: 7, bytes: 3 * FRAME + 4 * OTHER, evicted: 0 });
    const b = store.register(lookB());
    await flush();
    const st = store.stats();
    // thêm 6 tờ mới (3 khung + 3 khác; kiếm dùng chung): 13 tờ > trần 10 x FRAME, bỏ ba tờ cũ nhất của A (thân, hài, y phục: đều là tờ khung)
    expect(st.sheets).toBe(10);
    expect(st.evicted).toBe(3);
    expect(st.bytes).toBe(3 * FRAME + 4 * OTHER + (3 * FRAME + 3 * OTHER) - 3 * FRAME);
    expect(st.bytes).toBeLessThanOrEqual(10 * FRAME);
    expect(store.assets(b)).not.toBeNull();
    expect(store.assets(a)).toBeNull();
  });

  it("`capBytes: Infinity` không bỏ tờ nào", async () => {
    const { store } = capHarness(Infinity);
    const a = store.register(lookA());
    const b = store.register(lookB());
    await flush();
    expect(store.assets(a)).not.toBeNull();
    expect(store.assets(b)).not.toBeNull();
    expect(store.stats()).toMatchObject({ sheets: 13, evicted: 0 });
  });
});

describe("áo theo tên món tải lỗi thì lùi về hình cũ (#2378)", () => {
  const MON = "outfit-xich_lan_bao-nam.png";
  const CU = "outfit-dao_bao-nam.png";
  const mac = (): AvatarLookSpec => ({ ...spec(), bac: 1, robe: "xich_lan_bao" });
  const { robe: _, ...khongMon } = mac();
  function kho(capBytes?: number) {
    const calls: string[] = [];
    const loi = { mon: false, nem: false, het: false };
    const time = { now: 0 };
    const store = new AvatarLayerStore({
      manifest: { ...AVATAR_ART_L0, outfitItems: ["xich_lan_bao"] },
      baseUrl: "/assets/avatar/",
      retryMs: 1000,
      clock: () => time.now,
      capBytes,
      fetchJson: async () => JSON.parse(fs.readFileSync(dir + "anchors.json", "utf-8")),
      decode: async (url) => {
        const f = url.slice(url.lastIndexOf("/") + 1);
        calls.push(f);
        if (loi.het) return null;
        if (f === MON && loi.nem) throw new Error("404");
        if (f === MON && loi.mon) return null;
        return { w: 100, h: 10, data: new Uint8ClampedArray(4000).fill(f === MON ? 0 : 255) };
      },
    });
    return { store, calls, loi, time };
  }

  it("tải được: vẽ tờ của món, không đụng tới tờ theo bậc", async () => {
    const { store, calls } = kho();
    const k = store.register(mac());
    await flush();
    expect(store.assets(k)).not.toBeNull();
    expect(calls).toContain(MON);
    expect(calls).not.toContain(CU);
  });

  it("tờ áo cũng cắt lề (#3007): tờ của món LẪN tờ theo bậc đang vẽ thay thế khi tờ của món lỗi (không thì áo thay thế tốn gấp bốn RAM)", async () => {
    const a = kho();
    const k1 = a.store.register(mac());
    await flush();
    expect(isCropped(a.store.assets(k1)!.images.outfit!)).toBe(true);
    const b = kho();
    b.loi.mon = true;
    const k2 = b.store.register(mac());
    await flush();
    b.store.assets(k2); // tờ của món lỗi: bắt đầu nạp tờ theo bậc
    await flush();
    expect(b.calls).toContain(CU);
    expect(isCropped(b.store.assets(k2)!.images.outfit!)).toBe(true);
  });

  it.each(["mon", "nem"] as const)(
    "tờ của món hỏng (%s): nạp tờ theo bậc rồi vẽ ĐÚNG như người không có hình theo món, không ném, không hỏi lại dồn dập",
    async (kieu) => {
      const { store, calls, loi } = kho();
      loi[kieu] = true;
      const k = store.register(mac());
      await flush();
      expect(store.assets(k)).toBeNull(); // vừa biết hỏng: bắt đầu nạp tờ thay thế
      await flush();
      const co = store.assets(k)!;
      const chuan = store.register(khongMon);
      await flush();
      const cu = store.assets(chuan)!;
      expect(co.images.outfit).toBe(cu.images.outfit);
      expect(co.palettes.outfit).toEqual(cu.palettes.outfit);
      for (let i = 0; i < 5; i++) store.assets(k);
      expect(calls.filter((f) => f === MON)).toHaveLength(1);
      expect(calls.filter((f) => f === CU)).toHaveLength(1);
    },
  );

  it("mạng hỏng hẳn rồi có lại sau `retryMs`: thử lại tờ của món và dùng nó", async () => {
    const { store, loi, time } = kho();
    loi.het = true;
    const k = store.register(mac());
    await flush();
    expect(store.assets(k)).toBeNull();
    await flush();
    expect(store.assets(k)).toBeNull();
    loi.het = false;
    time.now = 1001;
    store.assets(k);
    await flush();
    const a = store.assets(k)!;
    const { store: chuan } = kho();
    const kc = chuan.register(mac());
    await flush();
    expect(a.palettes.outfit).toEqual(chuan.assets(kc)!.palettes.outfit);
  });

  it("chỉ tờ của món hỏng rồi có lại: không hỏi trước `retryMs`, tải được thì có khoá MỚI vẽ đúng tờ của món; khoá cũ giữ nguyên hình cũ; người mặc sau dùng thẳng khoá mới", async () => {
    const { store, calls, loi, time } = kho();
    loi.mon = true;
    const k = store.register(mac());
    await flush();
    store.assets(k);
    await flush();
    const cu = store.assets(k)!;
    expect(cu).not.toBeNull();
    const hoi = () => calls.filter((f) => f === MON).length;
    time.now = 999;
    for (let i = 0; i < 5; i++) expect(store.latest(k)).toBe(k);
    expect(hoi()).toBe(1);
    time.now = 1001; // vẫn hỏng: hỏi đúng một lần nữa, vẫn vẽ hình cũ
    for (let i = 0; i < 5; i++) expect(store.latest(k)).toBe(k);
    await flush();
    expect(store.latest(k)).toBe(k);
    expect(hoi()).toBe(2);
    loi.mon = false;
    time.now = 2002;
    expect(store.latest(k)).toBe(k);
    await flush();
    const moi = store.latest(k);
    expect(moi).not.toBe(k);
    expect(store.assets(k)).toBe(cu);
    const a = store.assets(moi)!;
    expect(a.images.outfit).not.toBe(cu.images.outfit);
    expect(a.palettes.outfit).not.toEqual(cu.palettes.outfit);
    expect(store.register(mac())).toBe(moi);
    time.now = 9999;
    expect(store.latest(k)).toBe(moi);
    expect(hoi()).toBe(3);
  });

  it("kho đầy: tờ thay thế được tính là vừa dùng nên không bị bỏ ngay lúc về (không nạp đi nạp lại)", async () => {
    const FRAME = 100 * 10 + 8 + 3 * 12; // tờ giả một màu: chỉ số + bảng hai mục (+ thư mục 3 ô cho tờ lưới khung, #3007)
    const { store, calls, loi } = kho(7 * FRAME);
    loi.mon = true;
    const khac = store.register({ ...spec("nu"), bac: 0 });
    await flush();
    expect(store.assets(khac)).not.toBeNull();
    const k = store.register(mac());
    await flush();
    store.assets(k);
    await flush();
    expect(store.assets(k)).not.toBeNull();
    expect(calls.filter((f) => f === CU)).toHaveLength(1);
  });
});
