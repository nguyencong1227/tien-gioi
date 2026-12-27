// Lớp nối kho HU với bộ nhớ ảnh (#2869 L2a): manifest nạp lười, nạp tờ thành texture (nguyên / nửa độ phân giải), gỡ texture khi kho bỏ tờ, đổi bậc, lỗi mạng.
import fs from "node:fs";
import { fileURLToPath } from "node:url";
import { beforeEach, describe, expect, it } from "vitest";
import {
  HU_LOW_SCALE,
  HU_PRIO_OWN,
  HU_STORE_CAP_BY_TIER,
  huSheetBytes,
  parseHuManifest,
  type HuTier,
} from "./hu-store";
import {
  HU_MANIFEST_URL,
  HuTextures,
  halfSize,
  huLoadedBytes,
  huTextureKey,
  resetHuLoadSeqForTest,
  type HuTextureIo,
} from "./hu-textures";

const ent = (over: Record<string, unknown> = {}) => ({
  ma: "HU-01",
  w: 84,
  h: 112,
  frames: 7,
  shape: "cone",
  element: "kim",
  neo: [4, 56],
  ...over,
});
const MANIFEST = {
  version: 1,
  sheets: {
    a: ent(),
    b: ent({ w: 85, h: 113 }),
    c: ent(),
    d: ent(),
    e: ent(),
    f: ent(),
    g: ent(),
    h: ent(),
  },
};

function dung(over: { tier?: HuTier; manifest?: unknown; manifestFail?: boolean } = {}) {
  let now = 1000;
  let tier: HuTier = over.tier ?? "mid";
  const fetched: string[] = [];
  const added: { key: string; half: boolean; frameW: number; frameH: number; url: string }[] = [];
  const removed: string[] = [];
  const pend: { key: string; ok: () => void; fail: () => void }[] = [];
  const io: HuTextureIo = {
    fetchJson: (url) => {
      fetched.push(url);
      return over.manifestFail
        ? Promise.reject(new Error("mạng"))
        : Promise.resolve(over.manifest ?? MANIFEST);
    },
    addSheet: (a) =>
      new Promise<void>((ok, fail) => {
        added.push({ key: a.key, half: a.half, frameW: a.frameW, frameH: a.frameH, url: a.url });
        pend.push({ key: a.key, ok, fail: () => fail(new Error("ảnh")) });
      }),
    removeTexture: (k) => void removed.push(k),
  };
  const hu = new HuTextures({ io, tier: () => tier, now: () => now });
  const tick = async () => {
    for (let i = 0; i < 6; i++) await Promise.resolve();
  };
  const xong = async (key: string) => {
    const i = pend.findIndex((p) => p.key === key);
    pend.splice(i, 1)[0]!.ok();
    await tick();
  };
  /** Khoá của lượt nạp `id` MỚI NHẤT (`hu-<id>[-h]-<n>`) */
  const khoaCua = (id: string) =>
    [...added].reverse().find((x) => new RegExp(`^hu-${id}(-h)?-\\d+$`).test(x.key))!.key;
  const xongId = (id: string) => xong(khoaCua(id));
  return {
    hu,
    fetched,
    added,
    removed,
    tick,
    xong,
    xongId,
    khoaCua,
    setTier: (t: HuTier) => (tier = t),
    advance: (ms: number) => (now += ms),
  };
}

describe("hu-textures", () => {
  // bộ đếm lượt nạp ở mức mô-đun (dùng chung mọi thể hiện): đưa về 0 để các ca bên dưới đoán được khoá `hu-<id>-<n>`
  beforeEach(() => resetHuLoadSeqForTest());

  it("manifest nạp LƯỜI: tạo đối tượng chưa gọi mạng; xin tờ lần đầu mới tải manifest, MỘT lần, rồi nạp tờ đã xin", async () => {
    const t = dung();
    expect(t.fetched).toEqual([]);
    t.hu.request("a", HU_PRIO_OWN);
    t.hu.request("b");
    await t.tick();
    expect(t.fetched).toEqual([HU_MANIFEST_URL]);
    expect(t.added.map((x) => x.key)).toEqual(["hu-a-1", "hu-b-2"]);
    expect(t.added[0]!.url).toBe("/assets/fx-hu/a.png");
    expect(t.hu.hasSheet("a")).toBe(true);
    expect(t.hu.get("a")).toBeUndefined(); // ảnh chưa về
    await t.xongId("a");
    expect(t.hu.get("a")).toMatchObject({
      id: "a",
      key: "hu-a-1",
      half: false,
      frameW: 84,
      frameH: 112,
    });
  });

  it("id không có trong manifest hoặc sai văn phạm: bỏ qua, không nạp, không lỗi", async () => {
    const t = dung();
    t.hu.request("khong_co");
    t.hu.request("../x");
    await t.tick();
    t.hu.request("khong_co"); // lần hai: manifest đã có
    expect(t.added).toEqual([]);
    expect(t.hu.hasSheet("khong_co")).toBe(false);
  });

  it("manifest lỗi mạng / hỏng: không ném, không nạp gì, KHÔNG gõ cửa lại trong 30 s rồi thử lại được", async () => {
    const t = dung({ manifestFail: true });
    t.hu.request("a");
    await t.tick();
    expect(t.fetched).toHaveLength(1);
    t.hu.request("a");
    await t.tick();
    expect(t.fetched).toHaveLength(1);
    t.advance(30_001);
    t.hu.request("a");
    await t.tick();
    expect(t.fetched).toHaveLength(2);
    expect(t.added).toEqual([]);
    const hong = dung({ manifest: { version: 9 } });
    hong.hu.request("a");
    await hong.tick();
    expect(hong.added).toEqual([]);
    expect(hong.hu.hasSheet("a")).toBe(false);
  });

  it("bậc Thấp nạp NỬA độ phân giải: khoá có hậu tố, ô làm tròn (số lẻ giữ >= 1), byte ~ 1/4", async () => {
    expect(halfSize(84)).toBe(42);
    expect(halfSize(85)).toBe(43);
    expect(halfSize(1)).toBe(1);
    expect(halfSize(0)).toBe(1);
    const t = dung({ tier: "low" });
    t.hu.request("b");
    await t.tick();
    expect(t.added[0]).toMatchObject({ key: "hu-b-h-1", half: true, frameW: 43, frameH: 57 });
    await t.xongId("b");
    const tex = t.hu.get("b")!;
    expect(huLoadedBytes(tex)).toBe(43 * 7 * 57 * 4);
    expect(huLoadedBytes(tex) / huSheetBytes(tex.info)).toBeCloseTo(HU_LOW_SCALE, 1);
  });

  it("trên 93 tờ thật: tổng byte nửa độ phân giải / nguyên xấp xỉ `HU_LOW_SCALE` (số `check:budget` dùng)", () => {
    const m = parseHuManifest(
      JSON.parse(
        fs.readFileSync(
          fileURLToPath(new URL("../../../public/assets/fx-hu/manifest.json", import.meta.url)),
          "utf8",
        ),
      ),
    )!;
    let full = 0;
    let half = 0;
    for (const e of Object.values(m.sheets)) {
      full += huSheetBytes({ ...e, cat: undefined });
      half += huLoadedBytes({ frameW: halfSize(e.w), frameH: halfSize(e.h), info: e });
    }
    expect(half / full).toBeGreaterThan(HU_LOW_SCALE * 0.97);
    expect(half / full).toBeLessThan(HU_LOW_SCALE * 1.06);
  });

  it("byte đã nạp: nguyên độ phân giải theo bảng cắt `cat`, nửa độ phân giải theo cả khung (#3112)", () => {
    const e = { ...parseHuManifest(MANIFEST)!.sheets.b!, cat: { w: 50, h: 40, o: [] } };
    expect(huLoadedBytes({ half: false, frameW: e.w, frameH: e.h, info: e })).toBe(50 * 40 * 4);
    expect(huLoadedBytes({ half: true, frameW: 43, frameH: 57, info: e })).toBe(
      43 * e.frames * 57 * 4,
    );
  });

  it("kho bỏ tờ (quá trần) thì GỠ texture của nó; không bao giờ giữ quá trần của bậc", async () => {
    const t = dung({ tier: "low" }); // trần HU_STORE_CAP_BY_TIER.low
    const ids = ["a", "b", "c", "d", "e", "f", "g", "h"];
    for (const id of ids) {
      t.hu.request(id);
      await t.tick();
      await t.xongId(id);
      t.advance(10);
    }
    expect(t.hu.stats().resident).toBeLessThanOrEqual(HU_STORE_CAP_BY_TIER.low);
    expect(t.removed.length).toBe(ids.length - HU_STORE_CAP_BY_TIER.low);
    expect(t.removed.every((k) => /-h-\d+$/.test(k))).toBe(true);
  });

  it("đổi bậc Thấp -> Vừa: bỏ hết tờ nửa độ phân giải (gỡ texture), nạp lại NGUYÊN khi xin; cùng độ phân giải (Vừa -> Cao) giữ tờ", async () => {
    const t = dung({ tier: "low" });
    t.hu.request("a");
    await t.tick();
    await t.xongId("a");
    expect(t.hu.get("a")).toBeDefined();
    t.setTier("mid");
    expect(t.hu.get("a")).toBeUndefined();
    expect(t.removed).toEqual(["hu-a-h-1"]);
    t.hu.request("a");
    await t.tick();
    expect(t.added.at(-1)).toMatchObject({ key: "hu-a-2", half: false, frameW: 84, frameH: 112 });
    await t.xongId("a");
    t.setTier("high");
    expect(t.hu.get("a")).toBeDefined();
    expect(t.removed).toEqual(["hu-a-h-1"]);
  });

  it("`clear` gỡ hết texture và quên lời xin đang chờ manifest", async () => {
    const t = dung();
    t.hu.request("a");
    await t.tick();
    await t.xongId("a");
    t.hu.clear();
    expect(t.removed).toEqual(["hu-a-1"]);
    expect(t.hu.get("a")).toBeUndefined();
    expect(huTextureKey("x", true, 7)).toBe("hu-x-h-7");
    expect(huTextureKey("x", false, 7)).toBe("hu-x-7");
  });

  it("lượt nạp CŨ về muộn sau `clear` chỉ gỡ texture của chính nó, KHÔNG gỡ nhầm texture mới cùng id đã nạp lại (A góp ý ở #2876), ở cả hai thứ tự về", async () => {
    for (const cuTruoc of [true, false]) {
      const t = dung();
      t.hu.request("a");
      await t.tick();
      const cu = t.khoaCua("a"); // lượt 1 đang nạp dở
      t.hu.clear();
      t.hu.request("a");
      await t.tick();
      const moi = t.khoaCua("a"); // lượt 2 sau clear
      expect(moi).not.toBe(cu);
      if (cuTruoc) {
        await t.xong(cu);
        await t.xong(moi);
      } else {
        await t.xong(moi);
        await t.xong(cu);
      }
      expect(t.removed, `cuTruoc=${cuTruoc}`).toEqual([cu]);
      expect(t.hu.get("a")).toMatchObject({ key: moi });
    }
  });

  it("hai thể hiện (cảnh dựng lại khi còn lượt nạp dở) KHÔNG sinh khoá trùng nhau; lượt về muộn của thể hiện cũ chỉ gỡ khoá của chính nó (A góp ý ở #2918)", async () => {
    for (const cuTruoc of [true, false]) {
      const cu = dung();
      cu.hu.request("a");
      await cu.tick();
      const khoaCu = cu.khoaCua("a"); // thể hiện cũ: lượt nạp dở
      // cảnh dựng lại: thể hiện MỚI cùng id, texture dùng chung một bộ nhớ ảnh (ở đây: hai cuộc đếm gỡ riêng nhưng cùng không gian khoá)
      const moi = dung();
      moi.hu.request("a");
      await moi.tick();
      const khoaMoi = moi.khoaCua("a");
      expect(khoaMoi, `cuTruoc=${cuTruoc}`).not.toBe(khoaCu);
      expect(khoaMoi).toMatch(/^hu-a-\d+$/);
      if (cuTruoc) {
        await cu.xong(khoaCu);
        await moi.xong(khoaMoi);
      } else {
        await moi.xong(khoaMoi);
        await cu.xong(khoaCu);
      }
      expect(moi.hu.get("a")).toMatchObject({ key: khoaMoi });
      expect(cu.removed).not.toContain(khoaMoi);
      expect(moi.removed).not.toContain(khoaCu);
    }
  });

  it("bộ đếm lượt nạp tăng liên tục qua các thể hiện (không đếm lại từ 1 ở mỗi thể hiện)", async () => {
    const x = dung();
    x.hu.request("a");
    await x.tick();
    const y = dung();
    y.hu.request("a");
    await y.tick();
    expect(x.khoaCua("a")).toBe("hu-a-1");
    expect(y.khoaCua("a")).toBe("hu-a-2");
  });
});
