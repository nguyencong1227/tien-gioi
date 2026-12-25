// Lớp nối kho TR với bộ nhớ ảnh (#2987): manifest nạp lười, trần theo bậc (Thấp 0 tờ), gỡ texture khi kho bỏ tờ, id lạ bị bỏ, lỗi mạng thử lại sau.
import { beforeEach, describe, expect, it } from "vitest";
import { HU_PRIO_OWN } from "./hu-store";
import type { HuTextureIo } from "./hu-textures";
import { TR_DRAW_ORDER, TR_MANIFEST_URL, TR_STORE_CAP_BY_TIER, type TrTier } from "./tr-store";
import { TrTextures, resetTrLoadSeqForTest, trLoadedBytes, trTextureKey } from "./tr-textures";

const ent = (id: string, over: Record<string, unknown> = {}) => ({
  ma: "TR-01",
  w: 56,
  h: 44,
  frames: 8,
  shape: "dau",
  element: id,
  neo: [28, 22],
  pha: { lap: [0, 7] },
  ms: 100,
  ...over,
});
const MANIFEST = {
  version: 1,
  sheets: Object.fromEntries(TR_DRAW_ORDER.map((id) => [id, ent(id)])),
};

function dung(over: { tier?: TrTier; manifest?: unknown; manifestFail?: boolean } = {}) {
  let now = 1000;
  let tier: TrTier = over.tier ?? "high";
  const fetched: string[] = [];
  const added: { key: string; url: string; half: boolean; frameW: number; frameH: number }[] = [];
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
        added.push({ key: a.key, url: a.url, half: a.half, frameW: a.frameW, frameH: a.frameH });
        pend.push({ key: a.key, ok, fail: () => fail(new Error("ảnh")) });
      }),
    removeTexture: (k) => void removed.push(k),
  };
  const tr = new TrTextures({ io, tier: () => tier, now: () => now });
  const tick = async () => {
    for (let i = 0; i < 6; i++) await Promise.resolve();
  };
  const xongMoi = async () => {
    while (pend.length) {
      pend.shift()!.ok();
      await tick();
    }
  };
  return {
    tr,
    fetched,
    added,
    removed,
    pend,
    tick,
    xongMoi,
    setTier: (t: TrTier) => (tier = t),
    advance: (ms: number) => (now += ms),
  };
}

describe("tr-textures", () => {
  beforeEach(() => resetTrLoadSeqForTest());

  it("manifest nạp LƯỜI: dựng chưa gọi mạng; xin tờ lần đầu mới tải manifest MỘT lần rồi nạp tờ đã xin, nguyên độ phân giải, khung 56 x 44", async () => {
    const t = dung();
    expect(t.fetched).toEqual([]);
    t.tr.request("burn");
    t.tr.request("stun");
    t.tr.request("burn");
    await t.tick();
    expect(t.fetched).toEqual([TR_MANIFEST_URL]);
    expect(t.added.map((a) => a.url).sort()).toEqual([
      "/assets/fx-tr/burn.png",
      "/assets/fx-tr/stun.png",
    ]);
    expect(t.added.every((a) => !a.half && a.frameW === 56 && a.frameH === 44)).toBe(true);
    expect(t.tr.get("burn")).toBeUndefined(); // chưa nạp xong
    await t.xongMoi();
    const tex = t.tr.get("burn")!;
    expect(tex.key).toBe(trTextureKey("burn", 1));
    expect(tex.info.ms).toBe(100);
    expect(t.tr.get("stun")).toBeDefined();
    expect(t.tr.info("burn")?.frames).toBe(8);
  });

  it("bậc Thấp (trần 0): KHÔNG tải manifest, KHÔNG nạp tờ nào (giữ chấm cũ); đổi lên Vừa thì xin lại được", async () => {
    const t = dung({ tier: "low" });
    for (const id of TR_DRAW_ORDER) t.tr.request(id);
    await t.tick();
    expect(t.fetched).toEqual([]);
    expect(t.added).toEqual([]);
    expect(t.tr.get("burn")).toBeUndefined();
    t.setTier("mid");
    t.tr.request("burn");
    await t.tick();
    expect(t.fetched).toHaveLength(1);
    expect(t.added).toHaveLength(1);
  });

  it(`trần theo bậc: Vừa giữ tối đa ${TR_STORE_CAP_BY_TIER.mid} tờ (bỏ tờ dùng lâu nhất, gỡ đúng texture của nó); Cao giữ đủ bảy`, async () => {
    const mid = dung({ tier: "mid" });
    for (const id of TR_DRAW_ORDER) {
      mid.tr.request(id);
      await mid.tick();
      await mid.xongMoi();
      mid.advance(10);
    }
    const st = mid.tr.stats();
    expect(st.resident).toBeLessThanOrEqual(TR_STORE_CAP_BY_TIER.mid);
    expect(st.peak).toBeLessThanOrEqual(TR_STORE_CAP_BY_TIER.mid);
    expect(mid.removed.length).toBeGreaterThan(0);
    for (const k of mid.removed) expect(k).toMatch(/^tr-[a-z]+-\d+$/);

    const high = dung({ tier: "high" });
    for (const id of TR_DRAW_ORDER) high.tr.request(id, HU_PRIO_OWN);
    await high.tick();
    await high.xongMoi();
    expect(high.tr.stats().resident).toBe(TR_DRAW_ORDER.length);
    expect(high.removed).toEqual([]);
  });

  it("về bậc Thấp lúc chạy: tờ đã nạp bị gỡ hết (texture được gỡ), chấm cũ quay lại", async () => {
    const t = dung({ tier: "high" });
    t.tr.request("burn");
    await t.tick();
    await t.xongMoi();
    expect(t.tr.get("burn")).toBeDefined();
    t.setTier("low");
    t.tr.syncTier();
    expect(t.tr.get("burn")).toBeUndefined();
    expect(t.removed).toHaveLength(1);
  });

  it("id lạ / không có hình bị bỏ (không gọi mạng, không nạp); manifest hỏng hoặc lỗi mạng thì không nạp gì và thử lại sau 30 s", async () => {
    const a = dung();
    for (const bad of ["constructor", "../x", "shield", "", "BURN"]) a.tr.request(bad);
    await a.tick();
    expect(a.fetched).toEqual([]);
    expect(a.tr.get("constructor")).toBeUndefined();
    expect(a.tr.info("constructor")).toBeUndefined();

    const b = dung({ manifest: { version: 9 } });
    b.tr.request("burn");
    await b.tick();
    expect(b.fetched).toHaveLength(1);
    expect(b.added).toEqual([]);
    b.tr.request("burn"); // chưa quá 30 s: không gõ cửa lại
    await b.tick();
    expect(b.fetched).toHaveLength(1);
    b.advance(31_000);
    b.tr.request("burn");
    await b.tick();
    expect(b.fetched).toHaveLength(2);

    const c = dung({ manifestFail: true });
    c.tr.request("burn");
    await c.tick();
    expect(c.added).toEqual([]);
  });

  it("trạng thái không có trong manifest (mục bị bỏ vì sai) không nạp; byte tờ nạp = w x frames x h x 4", async () => {
    const m = { version: 1, sheets: { burn: ent("burn"), poison: ent("poison", { ms: 1 }) } };
    const t = dung({ manifest: m });
    t.tr.request("burn");
    t.tr.request("poison");
    await t.tick();
    expect(t.added.map((a) => a.url)).toEqual(["/assets/fx-tr/burn.png"]);
    expect(trLoadedBytes({ w: 56, h: 44, frames: 8 })).toBe(56 * 8 * 44 * 4);
  });

  it("tờ nạp lỗi (ảnh hỏng): không giữ trong kho, không gỡ texture lạ; thử lại sau hạn chờ", async () => {
    const t = dung();
    t.tr.request("burn");
    await t.tick();
    t.pend.shift()!.fail();
    await t.tick();
    expect(t.tr.get("burn")).toBeUndefined();
    expect(t.tr.stats().resident).toBe(0);
    expect(t.tr.stats().failed).toBeGreaterThan(0);
  });
});
