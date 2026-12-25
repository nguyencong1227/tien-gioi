// Kho tờ lớp nạp theo NHÓM động tác (anchors v2, QUYET_DINH_M3 mục 108.3): tờ lưới khung tách `<tờ>.png` (cơ bản) / `<tờ>-chieu.png` / `<tờ>-chieu_cao.png`; kho chỉ nạp nhóm của hoạt ảnh
// đang cần, gói bản 1 (không nhóm) chạy y như cũ.
import { describe, expect, it } from "vitest";
import { defaultLook } from "@tien-gioi/shared";
import { toV2, rawAnchorsV1 } from "./anchors-v2-fixture";
import { isCropped } from "./indexed";
import {
  AVATAR_ART_L0,
  BASE_SHEET_GROUP,
  groupFileSuffix,
  layerFilesOf,
  type AvatarLookSpec,
} from "./look-assets";
import { AvatarLayerStore } from "./layer-store";

const spec = (): AvatarLookSpec => ({
  gender: "nam",
  look: defaultLook("nam"),
  defaults: { main: 0, sub: 0 },
});
const flush = async () => {
  for (let i = 0; i < 6; i++) await Promise.resolve();
  await new Promise((r) => setTimeout(r, 0));
};

/** Gói v2 giả: ba nhóm (cơ bản, chiêu, chiêu cao); tờ giả nhỏ, đặc kín một màu, riêng từng tệp để nhận ra tờ nào được đưa vào ảnh. */
function dung(opts: { v1?: boolean; cap?: number; fail?: Set<string> } = {}) {
  const raw = opts.v1 ? rawAnchorsV1() : toV2();
  if (!opts.v1) {
    // thêm nhóm bậc cao
    raw.nhom.chieu_cao = ["cast_thrust_cao"];
    raw.hoat_anh.cast_thrust_cao = 3;
    raw.cot.cast_thrust_cao = 0;
    raw.ms.cast_thrust_cao = 50;
    for (const d of raw.huong_ve)
      raw.khung_hinh[d].cast_thrust_cao = structuredClone(raw.khung_hinh[d].cast_thrust).slice(
        0,
        3,
      );
  }
  const calls: string[] = [];
  const store = new AvatarLayerStore({
    manifest: AVATAR_ART_L0,
    baseUrl: "/assets/avatar/",
    capBytes: opts.cap,
    retryMs: 1000,
    fetchJson: async () => structuredClone(raw),
    decode: async (url) => {
      const f = url.slice(url.lastIndexOf("/") + 1);
      calls.push(f);
      if (opts.fail?.has(f)) return null;
      const data = new Uint8ClampedArray(100 * 10 * 4);
      for (let i = 0; i < 100 * 10; i++) {
        data[i * 4] = f.length; // màu theo tên tệp: khác tờ -> khác dữ liệu
        data[i * 4 + 3] = 255;
      }
      return { w: 100, h: 10, data };
    },
  });
  return { store, calls };
}
const chieu = (calls: string[]) => calls.filter((f) => /-(chieu|chieu_cao)\.png$/.test(f));

describe("tên tệp theo nhóm", () => {
  it("nhóm gốc / không nhóm giữ tên cũ; nhóm khác thêm đuôi `-<nhóm>` CHỈ cho tờ lưới khung (thân, hài, y phục, áo choàng, phụ kiện); tóc, mặt, mũ, kiếm không tách", () => {
    expect(groupFileSuffix(null)).toBe("");
    expect(groupFileSuffix(undefined)).toBe("");
    expect(groupFileSuffix(BASE_SHEET_GROUP)).toBe("");
    expect(groupFileSuffix("chieu")).toBe("-chieu");
    const s: AvatarLookSpec = {
      ...spec(),
      look: { ...defaultLook("nam"), cloak: 2, accessory: 2 },
    };
    const goc = layerFilesOf(s, AVATAR_ART_L0);
    expect(layerFilesOf(s, AVATAR_ART_L0, null)).toEqual(goc);
    expect(layerFilesOf(s, AVATAR_ART_L0, BASE_SHEET_GROUP)).toEqual(goc);
    const g = layerFilesOf(s, AVATAR_ART_L0, "chieu_cao");
    for (const k of ["body", "boots", "outfit", "cloak", "accessory"] as const)
      expect(g[k], k).toBe(goc[k]!.replace(/\.png$/, "-chieu_cao.png"));
    for (const k of ["hairBack", "hairFront", "face", "weapon"] as const)
      expect(g[k], k).toBe(goc[k]);
  });
});

describe("AvatarLayerStore: nạp theo nhóm", () => {
  it("gói bản 2: nhóm gốc nạp tờ cơ bản; `-chieu` CHỈ nạp khi có người xin hoạt ảnh đánh / niệm chiêu; trong lúc nạp trả null; sau đó dựng bằng đúng tờ của nhóm", async () => {
    const { store, calls } = dung();
    const key = store.register(spec());
    await flush();
    const base = store.assets(key, "idle")!;
    expect(base).not.toBeNull();
    expect(chieu(calls)).toEqual([]); // chưa ai xin nhóm chiêu
    expect(store.assets(key)).toBe(base); // không có state = nhóm gốc, cùng bản dựng
    expect(store.assets(key, "walk")).toBe(base); // hai hoạt ảnh cùng nhóm dùng CHUNG một bản dựng
    expect(store.assets(key, "slash")).toBeNull(); // bắt đầu nạp nhóm chiêu
    await flush();
    const co = chieu(calls);
    expect(co.sort()).toEqual([
      "body-nam-chieu.png",
      "boots-1-nam-chieu.png",
      "outfit-dao_bao-nam-chieu.png",
    ]);
    const ch = store.assets(key, "slash")!;
    expect(ch).not.toBeNull();
    expect(ch).not.toBe(base);
    expect(ch.images.body).not.toBe(base.images.body); // tờ thân của nhóm chiêu
    expect(ch.images.hairBack).toBe(base.images.hairBack); // tờ ô đầu / kiếm dùng chung, không nạp lại
    expect(ch.images.weapon).toBe(base.images.weapon);
    expect(store.assets(key, "cast_thrust")).toBe(ch); // cùng nhóm `chieu`
    expect(chieu(calls)).toHaveLength(3); // không nạp lại
    // tờ lưới khung vẫn cắt lề theo ô
    expect(isCropped(ch.images.body!)).toBe(true);
    expect(isCropped(ch.images.outfit!)).toBe(true);
  });

  it("nhóm bậc cao nạp riêng, độc lập với nhóm chiêu thường", async () => {
    const { store, calls } = dung();
    const key = store.register(spec());
    await flush();
    store.assets(key, "idle");
    expect(store.assets(key, "cast_thrust_cao")).toBeNull();
    await flush();
    expect(chieu(calls).sort()).toEqual([
      "body-nam-chieu_cao.png",
      "boots-1-nam-chieu_cao.png",
      "outfit-dao_bao-nam-chieu_cao.png",
    ]);
    expect(store.assets(key, "cast_thrust_cao")).not.toBeNull();
    expect(store.assets(key, "slash")).toBeNull(); // nhóm `chieu` vẫn chưa xin
  });

  it("hoạt ảnh lạ / không có trong bảng neo dùng nhóm gốc; chưa có bảng neo thì chờ (null) và vẫn chỉ nạp tờ gốc", async () => {
    const { store, calls } = dung();
    const key = store.register(spec());
    expect(store.assets(key, "slash")).toBeNull(); // bảng neo chưa về: chưa biết nhóm
    expect(chieu(calls)).toEqual([]);
    await flush();
    expect(store.assets(key, "khong_co" as never)).not.toBeNull();
    expect(store.assets(key, "constructor" as never)).not.toBeNull();
    expect(chieu(calls)).toEqual([]);
  });

  it("gói bản 1 (không nhóm): mọi hoạt ảnh dùng CHÍNH MỘT bản dựng, không bao giờ có tệp đuôi nhóm", async () => {
    const { store, calls } = dung({ v1: true });
    const key = store.register(spec());
    await flush();
    const a = store.assets(key, "idle")!;
    expect(a).not.toBeNull();
    for (const st of ["slash", "cast_thrust", "cast_channel", "hurt", "die"] as const)
      expect(store.assets(key, st), st).toBe(a);
    expect(chieu(calls)).toEqual([]);
    expect(calls).toHaveLength(new Set(calls).size); // mỗi tệp một lần
  });

  it("tệp của nhóm chiêu lỗi: assets null (hàng chờ, người vẫn hiện bản dựng sẵn), nhóm gốc vẫn dùng được; hết `retryMs` thì thử lại và dựng được khi tệp về", async () => {
    const fail = new Set(["outfit-dao_bao-nam-chieu.png"]);
    const { store, calls } = dung({ fail });
    const key = store.register(spec());
    await flush();
    expect(store.assets(key, "idle")).not.toBeNull();
    store.assets(key, "slash");
    await flush();
    expect(store.assets(key, "slash")).toBeNull();
    expect(store.assets(key, "idle")).not.toBeNull();
    // tệp sau này tải được
    fail.clear();
    await new Promise((r) => setTimeout(r, 1100));
    store.assets(key, "slash"); // quá hạn: thử lại
    await flush();
    expect(store.assets(key, "slash")).not.toBeNull();
    expect(calls.filter((f) => f === "outfit-dao_bao-nam-chieu.png")).toHaveLength(2);
  });

  it("trần RAM: bỏ tờ nhóm chiêu thì chỉ bản dựng nhóm đó mất, bản dựng nhóm gốc của ngoại hình vừa chạm còn nguyên; nạp lại khi cần", async () => {
    // mỗi tờ giả 100 x 10 chỉ số + bảng màu; ô 40 x 52 -> tờ lưới khung ~ 1000 + dir; đặt trần vừa đủ một ngoại hình ở MỘT nhóm
    const probe = dung({ cap: Infinity });
    const k0 = probe.store.register(spec());
    await flush();
    probe.store.assets(k0, "idle");
    const bytesBase = probe.store.stats().bytes;
    probe.store.assets(k0, "slash");
    await flush();
    const bytesBoth = probe.store.stats().bytes;
    expect(bytesBoth).toBeGreaterThan(bytesBase);
    const { store, calls } = dung({ cap: bytesBoth - 1 });
    const key = store.register(spec());
    await flush();
    store.assets(key, "idle");
    store.assets(key, "slash");
    await flush();
    expect(store.stats().evicted).toBeGreaterThan(0);
    // ngoại hình vừa chạm ở nhóm chiêu: dựng được; nhóm gốc có tờ bị bỏ (cũ nhất) thì phải nạp lại
    expect(store.assets(key, "slash")).not.toBeNull();
    const before = calls.length;
    store.assets(key, "idle");
    await flush();
    expect(store.assets(key, "idle")).not.toBeNull();
    expect(calls.length).toBeGreaterThan(before); // nạp lại tờ nhóm gốc đã bị bỏ
    expect(store.stats().bytes).toBeLessThanOrEqual(bytesBoth - 1);
  });
});

describe("áo theo tên món + nhóm tờ: đường lùi về y phục theo bậc", () => {
  const MON = "outfit-xich_lan_bao-nam";
  const CU = "outfit-dao_bao-nam";
  const mac = (): AvatarLookSpec => ({ ...spec(), bac: 1, robe: "xich_lan_bao" });
  function kho(fail: Set<string>) {
    const raw = toV2();
    const calls: string[] = [];
    const time = { now: 0 };
    const store = new AvatarLayerStore({
      manifest: { ...AVATAR_ART_L0, outfitItems: ["xich_lan_bao"] },
      baseUrl: "/assets/avatar/",
      retryMs: 1000,
      clock: () => time.now,
      fetchJson: async () => structuredClone(raw),
      decode: async (url) => {
        const f = url.slice(url.lastIndexOf("/") + 1);
        calls.push(f);
        if (fail.has(f)) return null;
        const data = new Uint8ClampedArray(100 * 10 * 4);
        for (let i = 0; i < 100 * 10; i++) {
          data[i * 4] = f.startsWith(MON) ? 200 : 50;
          data[i * 4 + 3] = 255;
        }
        return { w: 100, h: 10, data };
      },
    });
    return { store, calls, time };
  }

  it("tờ áo của món ở nhóm CHIÊU lỗi: nhóm chiêu lùi về áo theo bậc (cùng nhóm), nhóm gốc vẫn mặc áo của món; tệp về lại thì khoá mới, dựng bằng tờ của món", async () => {
    const fail = new Set([`${MON}-chieu.png`]);
    const { store, calls, time } = kho(fail);
    const key = store.register(mac());
    await flush();
    const goc = store.assets(key, "idle")!;
    expect(goc).not.toBeNull();
    expect(store.assets(key, "slash")).toBeNull(); // bắt đầu nạp nhóm chiêu: tờ áo của món lỗi
    await flush();
    expect(store.assets(key, "slash")).toBeNull(); // bắt đầu nạp tờ áo theo bậc của nhóm chiêu
    await flush();
    expect(calls).toContain(`${CU}-chieu.png`);
    const chieu = store.assets(key, "slash")!;
    expect(chieu).not.toBeNull();
    expect(chieu.images.outfit).not.toBe(goc.images.outfit);
    expect(store.assets(key, "idle")).toBe(goc); // nhóm gốc không đổi
    // tệp của món về: hết hạn chờ thì thử lại, tải được thì ĐỔI KHOÁ (hàng đã ghép nhớ theo khoá)
    fail.clear();
    time.now = 2000;
    expect(store.latest(key)).toBe(key);
    await flush();
    const moi = store.latest(key);
    expect(moi).not.toBe(key);
    store.register(mac());
    expect(store.assets(moi, "idle")).not.toBeNull();
    store.assets(moi, "slash");
    await flush();
    const moiChieu = store.assets(moi, "slash")!;
    expect(moiChieu).not.toBeNull();
    expect(moiChieu.images.outfit).not.toBe(chieu.images.outfit);
  });

  it("tờ GỐC của món không có (404): mọi nhóm cùng lùi về áo theo bậc (không đứng áo món, đánh áo bậc)", async () => {
    const { store, calls } = kho(new Set([`${MON}.png`, `${MON}-chieu.png`]));
    const key = store.register(mac());
    await flush();
    store.assets(key, "idle");
    await flush();
    expect(store.assets(key, "idle")).not.toBeNull();
    expect(calls).toContain(`${CU}.png`);
    store.assets(key, "slash");
    await flush();
    store.assets(key, "slash");
    await flush();
    expect(calls).toContain(`${CU}-chieu.png`);
    expect(store.assets(key, "slash")).not.toBeNull();
  });
});
