// Lớp nối kho CT với bộ nhớ ảnh (#2987, hạ tầng CT): manifest nạp lười, tra (trùm, chiêu), trần theo bậc (Thấp 0 tờ), ưu tiên và ghim, gỡ texture khi kho bỏ tờ, lỗi mạng thử lại sau 30 s.
import { beforeEach, describe, expect, it } from "vitest";
import { HU_PRIO_OWN } from "./hu-store";
import type { HuTextureIo } from "./hu-textures";
import { CT_MANIFEST_URL, CT_STORE_CAP_BY_TIER, ctLoadedBytes, type CtTier } from "./ct-store";
import { CtTextures, ctTextureKey, resetCtLoadSeqForTest } from "./ct-textures";

const ent = (boss: string, chieu: string, over: Record<string, unknown> = {}) => ({
  ma: "CT-01",
  w: 100,
  h: 80,
  frames: 6,
  shape: "chieu_trum",
  element: boss,
  boss,
  chieu,
  neo: [4, 40],
  ...over,
});
/** Trùm `b1` có 6 chiêu (nhiều hơn trần Vừa 4), `b2` có 1. */
const MANIFEST = {
  version: 1,
  sheets: {
    ct_01: ent("b1", "a"),
    ct_02: ent("b1", "b", { bam: true }),
    ct_03: ent("b1", "c", { ti_le: 2 }),
    ct_04: ent("b1", "d"),
    ct_05: ent("b1", "e"),
    ct_06: ent("b1", "f"),
    ct_07: ent("b2", "a"),
  },
};

function dung(over: { tier?: CtTier; manifest?: unknown; manifestFail?: boolean } = {}) {
  let now = 1000;
  let tier: CtTier = over.tier ?? "high";
  const fetched: string[] = [];
  const added: { key: string; url: string; half: boolean; frameW: number; frameH: number; he?: number }[] = []; // prettier-ignore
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
        added.push({ key: a.key, url: a.url, half: a.half, frameW: a.frameW, frameH: a.frameH, he: a.rut?.he }); // prettier-ignore
        pend.push({ key: a.key, ok, fail: () => fail(new Error("ảnh")) });
      }),
    removeTexture: (k) => void removed.push(k),
  };
  const ct = new CtTextures({ io, tier: () => tier, now: () => now });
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
    ct,
    fetched,
    added,
    removed,
    pend,
    tick,
    xongMoi,
    setTier: (t: CtTier) => (tier = t),
    advance: (ms: number) => (now += ms),
  };
}

describe("ct-textures", () => {
  beforeEach(() => resetCtLoadSeqForTest());

  it("đòn lên / xuống (#3337): nạp tờ phụ của hướng đó THAY tờ gốc, kể cả khi xin lúc manifest chưa về; chiêu không có tờ phụ thì nạp tờ gốc", async () => {
    const { boss: _b, chieu: _c, ...e } = ent("b1", "a", { goc: "ct_01", w: 80, h: 100 });
    const t = dung({
      manifest: { ...MANIFEST, sheets: { ...MANIFEST.sheets, ct_01_len: e } },
    });
    t.ct.requestAbility("b1", "a", HU_PRIO_OWN, "len"); // manifest chưa về
    await t.tick();
    t.ct.requestAbility("b1", "b", HU_PRIO_OWN, "len"); // không có tờ phụ nào
    await t.tick();
    expect(t.added.map((a) => a.url).sort()).toEqual([
      "/assets/fx-ct/ct_01_len.png",
      "/assets/fx-ct/ct_02.png",
    ]);
    t.ct.requestAbility("b1", "a", HU_PRIO_OWN, "xuong"); // có lên, không có xuống
    await t.tick();
    expect(t.added.at(-1)!.url).toBe("/assets/fx-ct/ct_01.png");
  });

  it("manifest nạp LƯỜI: dựng chưa gọi mạng; xin chiêu lần đầu mới tải manifest MỘT lần rồi nạp tờ đã xin, nguyên độ phân giải, đúng cỡ khung", async () => {
    const t = dung();
    expect(t.fetched).toEqual([]);
    t.ct.requestAbility("b1", "a");
    t.ct.requestAbility("b2", "a");
    t.ct.requestAbility("b1", "a");
    await t.tick();
    expect(t.fetched).toEqual([CT_MANIFEST_URL]);
    expect(t.added.map((a) => a.url).sort()).toEqual([
      "/assets/fx-ct/ct_01.png",
      "/assets/fx-ct/ct_07.png",
    ]);
    expect(t.added.every((a) => !a.half && a.frameW === 100 && a.frameH === 80)).toBe(true);
    expect(t.ct.get("ct_01")).toBeUndefined(); // chưa nạp xong
    await t.xongMoi();
    const tex = t.ct.get("ct_01")!;
    expect(tex.key).toBe(ctTextureKey("ct_01", 1));
    expect(tex.info).toMatchObject({ boss: "b1", chieu: "a", frames: 6 });
    expect(t.ct.idOf("b1", "a")).toBe("ct_01");
    expect(t.ct.info("ct_03")?.tiLe).toBe(2);
  });

  it("chiêu chưa có hình (không có trong manifest) không nạp gì và không lỗi; idOf chưa biết manifest trả undefined", async () => {
    const t = dung();
    expect(t.ct.idOf("b1", "a")).toBeUndefined();
    t.ct.requestAbility("b1", "khong_co");
    t.ct.requestAbility("trum_la", "a");
    await t.tick();
    expect(t.added).toEqual([]);
    expect(t.ct.idOf("b1", "khong_co")).toBeUndefined();
    expect(t.ct.get("constructor")).toBeUndefined();
    expect(t.ct.info("__proto__")).toBeUndefined();
  });

  it(`bậc Thấp nạp bản rút gọn, không quá ${CT_STORE_CAP_BY_TIER.low} tờ; lên Vừa thì bỏ bản nhỏ, nạp tờ nguyên`, async () => {
    const t = dung({ tier: "low" });
    t.ct.requestAbility("b1", "a");
    await t.tick();
    t.ct.prefetchBoss("b1");
    await t.tick();
    await t.xongMoi();
    expect(t.added.map((a) => a.he)).toEqual(Array(CT_STORE_CAP_BY_TIER.low).fill(2));
    expect(t.ct.get("ct_01")!.phong).toBe(2);
    t.setTier("mid");
    t.ct.requestAbility("b1", "a");
    expect(t.removed).toHaveLength(CT_STORE_CAP_BY_TIER.low);
    await t.tick();
    await t.xongMoi();
    expect(t.added.at(-1)!.he).toBeUndefined();
    expect(t.ct.get("ct_01")!.phong).toBe(1);
  });

  it(`prefetchBoss tải các tờ của trùm với ưu tiên thấp; kho Vừa (${CT_STORE_CAP_BY_TIER.mid}) không bao giờ giữ quá trần dù trùm có 6 chiêu, Cao giữ đủ`, async () => {
    const mid = dung({ tier: "mid" });
    mid.ct.prefetchBoss("b1");
    await mid.tick();
    await mid.xongMoi();
    expect(mid.ct.stats().resident).toBeLessThanOrEqual(CT_STORE_CAP_BY_TIER.mid);
    expect(mid.ct.stats().peak).toBeLessThanOrEqual(CT_STORE_CAP_BY_TIER.mid);
    // trùm khác không bị lẫn
    expect(mid.added.every((a) => !a.url.endsWith("ct_07.png"))).toBe(true);
    // chỉ xin tới hết chỗ trống: không nạp dư rồi gỡ nhau
    expect(mid.added).toHaveLength(CT_STORE_CAP_BY_TIER.mid);
    expect(mid.removed).toEqual([]);

    const high = dung({ tier: "high" });
    high.ct.prefetchBoss("b1");
    await high.tick();
    await high.xongMoi();
    expect(high.ct.stats().resident).toBe(6);
    expect(high.removed).toEqual([]);
  });

  it("chiêu đang vận (ưu tiên cao) được nạp dù kho đầy tờ tải sẵn: tờ tải sẵn nhường chỗ, gỡ đúng texture của nó", async () => {
    const t = dung({ tier: "mid" });
    t.ct.prefetchBoss("b1");
    await t.tick();
    await t.xongMoi();
    const truoc = t.ct.stats().resident;
    expect(truoc).toBe(CT_STORE_CAP_BY_TIER.mid);
    t.advance(10);
    t.ct.requestAbility("b1", "f", HU_PRIO_OWN); // chiêu thứ 6, ngoài bốn tờ đã tải sẵn
    await t.tick();
    await t.xongMoi();
    expect(t.ct.get("ct_06")).toBeDefined();
    expect(t.ct.stats().resident).toBeLessThanOrEqual(CT_STORE_CAP_BY_TIER.mid);
    expect(t.removed).toHaveLength(1);
    expect(t.removed[0]).toMatch(/^ct-ct_0\d-\d+$/);
  });

  it("tờ đang phát được GHIM: kho đầy thì không bị gỡ giữa chừng, hết hạn ghim mới nhường chỗ", async () => {
    const t = dung({ tier: "mid" });
    for (const c of ["a", "b", "c", "d"]) t.ct.requestAbility("b1", c, HU_PRIO_OWN);
    await t.tick();
    await t.xongMoi();
    expect(t.ct.stats().resident).toBe(4);
    for (const id of ["ct_01", "ct_02", "ct_03", "ct_04"]) t.ct.pin(id, 5000);
    t.advance(10);
    t.ct.requestAbility("b1", "e", HU_PRIO_OWN);
    await t.tick();
    await t.xongMoi();
    expect(t.removed).toEqual([]); // mọi tờ đang ghim: không gỡ, kho tạm vượt trần
    t.advance(6000);
    t.ct.syncTier();
    expect(t.ct.stats().resident).toBeLessThanOrEqual(CT_STORE_CAP_BY_TIER.mid);
    expect(t.removed.length).toBeGreaterThan(0);
  });

  it("về bậc Thấp lúc chạy: tờ đã nạp bị gỡ hết (texture được gỡ)", async () => {
    const t = dung({ tier: "high" });
    t.ct.requestAbility("b1", "a");
    await t.tick();
    await t.xongMoi();
    expect(t.ct.get("ct_01")).toBeDefined();
    t.setTier("low");
    t.ct.syncTier();
    expect(t.ct.get("ct_01")).toBeUndefined();
    expect(t.removed).toHaveLength(1);
  });

  it("manifest hỏng hoặc lỗi mạng: không nạp gì, thử lại sau 30 s (không gõ cửa liên tục)", async () => {
    const b = dung({ manifest: { version: 9 } });
    b.ct.requestAbility("b1", "a");
    await b.tick();
    expect(b.fetched).toHaveLength(1);
    expect(b.added).toEqual([]);
    b.ct.requestAbility("b1", "a");
    await b.tick();
    expect(b.fetched).toHaveLength(1);
    b.advance(31_000);
    b.ct.requestAbility("b1", "a");
    await b.tick();
    expect(b.fetched).toHaveLength(2);

    const c = dung({ manifestFail: true });
    c.ct.requestAbility("b1", "a");
    await c.tick();
    expect(c.added).toEqual([]);
  });

  it("tờ nạp lỗi (ảnh hỏng): không giữ trong kho, không gỡ texture lạ; clear gỡ mọi texture và quên lời xin chờ manifest", async () => {
    const t = dung();
    t.ct.requestAbility("b1", "a");
    await t.tick();
    t.pend.shift()!.fail();
    await t.tick();
    expect(t.ct.get("ct_01")).toBeUndefined();
    expect(t.removed).toEqual([]);

    resetCtLoadSeqForTest();
    const u = dung();
    u.ct.requestAbility("b1", "a");
    await u.tick();
    await u.xongMoi();
    u.ct.clear();
    expect(u.removed).toEqual([ctTextureKey("ct_01", 1)]);
    expect(u.ct.get("ct_01")).toBeUndefined();

    const w = dung();
    w.ct.requestAbility("b1", "a");
    w.ct.clear(); // trước khi manifest về
    await w.tick();
    expect(w.added).toEqual([]);
  });

  it("byte tờ nạp = w x frames x h x 4", () => {
    expect(ctLoadedBytes({ w: 100, h: 80, frames: 6 })).toBe(100 * 6 * 80 * 4);
  });
});
