// Kho vệt chiêu bám neo (#2365 PR 3): `fx-trail.ts`, chạy trên tệp THẬT `docs/art/ngoai-hinh/fx/40x52/` (cùng tệp client tải). Phần Phaser nằm ở `WorldScene` (e2e Chrome thật).
import fs from "node:fs";
import { fileURLToPath } from "node:url";
import { beforeAll, describe, expect, it } from "vitest";
import type { RawImage } from "./compose";
import {
  FX_PACK_BASE_URL,
  FX_TRAIL_MAX,
  FxTrailStore,
  fxFrameOf,
  fxTrailAllowed,
} from "./fx-trail";

const repo = (rel: string) => fileURLToPath(new URL(`../../../../${rel}`, import.meta.url));
const DIR = repo("docs/art/ngoai-hinh/fx/40x52");
let surf: any;
beforeAll(async () => {
  surf = await import(repo("client/scripts/avatar/surface.mjs"));
});

const flush = async () => {
  for (let i = 0; i < 8; i++) await Promise.resolve();
  await new Promise((r) => setTimeout(r, 0));
};

/** Kho giả: phục vụ tệp thật từ `docs/art` theo đuôi URL, ghi lại mọi lần gọi; `fail` = tập URL trả lỗi / hỏng. */
function harness(opts: { retryMs?: number } = {}) {
  const calls: string[] = [];
  const fail = new Set<string>();
  const override = new Map<string, unknown>();
  let now = 0;
  const store = new FxTrailStore({
    baseUrl: FX_PACK_BASE_URL,
    size: "40x52",
    retryMs: opts.retryMs ?? 1000,
    clock: () => now,
    fetchJson: async (url) => {
      calls.push(url);
      if (fail.has(url)) throw new Error("mạng");
      if (override.has(url)) return override.get(url);
      return JSON.parse(fs.readFileSync(`${DIR}/${url.split("/").pop()}`, "utf-8"));
    },
    decode: async (url) => {
      calls.push(url);
      if (fail.has(url)) return null;
      const raw = surf.decodePNG(fs.readFileSync(`${DIR}/${url.split("/").pop()}`));
      return { w: raw.w, h: raw.h, data: raw.data } satisfies RawImage;
    },
  });
  return { store, calls, fail, override, tick: (ms: number) => (now += ms) };
}

describe("FxTrailStore", () => {
  it("get('slash'): null lúc đầu, bắt đầu nạp MỘT lần (json + png), rồi trả tờ đúng (khớp tên, đúng cỡ tờ)", async () => {
    const h = harness();
    expect(h.store.get("slash")).toBeNull();
    expect(h.store.get("slash")).toBeNull(); // đang nạp: không nạp lần hai
    await flush();
    expect([...h.calls].sort()).toEqual([
      `${FX_PACK_BASE_URL}40x52/slash.json`,
      `${FX_PACK_BASE_URL}40x52/slash.png`,
    ]);
    const r = h.store.get("slash")!;
    expect(r).not.toBeNull();
    expect(r.sheet.anim).toBe("slash");
    expect(r.image.w).toBe(r.sheet.sheet.w);
    expect(r.image.h).toBe(r.sheet.sheet.h);
    expect(h.store.get("slash")).toBe(r); // cùng đối tượng
    expect(h.calls).toHaveLength(2);
  });

  it("tên hoạt ảnh lạ (không phải tên tệp hợp lệ) KHÔNG đi tải: '../x', 'Slash', '', quá dài", async () => {
    const h = harness();
    for (const bad of ["../slash", "Slash", "", "a".repeat(40), "slash.json", "a/b"]) {
      expect(h.store.get(bad), bad).toBeNull();
    }
    await flush();
    expect(h.calls).toEqual([]);
  });

  it("trạng thái KHÔNG có tờ vệt (idle / walk / run / hurt / die / meditate) không bao giờ đi tải; sáu tư thế có tờ thì có", async () => {
    const h = harness();
    for (const a of ["idle", "walk", "run", "hurt", "die", "meditate"])
      expect(h.store.get(a), a).toBeNull();
    await flush();
    expect(h.calls).toEqual([]);
    for (const a of [
      "slash",
      "cast_thrust",
      "cast_sweep",
      "cast_raise",
      "cast_slam",
      "cast_channel",
    ])
      h.store.get(a);
    await flush();
    expect(h.calls).toHaveLength(12);
    for (const a of [
      "slash",
      "cast_thrust",
      "cast_sweep",
      "cast_raise",
      "cast_slam",
      "cast_channel",
    ])
      expect(h.store.get(a), a).not.toBeNull();
  });

  it("thiếu / hỏng thì KHÔNG vẽ vệt (null), không ném; thử lại sau retryMs rồi nạp được", async () => {
    const h = harness({ retryMs: 1000 });
    h.fail.add(`${FX_PACK_BASE_URL}40x52/slash.png`);
    expect(h.store.get("slash")).toBeNull();
    await flush();
    expect(h.store.get("slash")).toBeNull(); // đã hỏng: chưa tới hạn thử lại
    const n = h.calls.length;
    h.tick(500);
    expect(h.store.get("slash")).toBeNull();
    await flush();
    expect(h.calls).toHaveLength(n); // chưa thử lại
    h.fail.clear();
    h.tick(600); // quá hạn
    expect(h.store.get("slash")).toBeNull(); // bắt đầu nạp lại
    await flush();
    expect(h.store.get("slash")).not.toBeNull();
  });

  it("bảng sai (phiên bản lớn hơn / tên không khớp tệp) bị từ chối, không ném", async () => {
    const h = harness();
    const url = `${FX_PACK_BASE_URL}40x52/slash.json`;
    const good = JSON.parse(fs.readFileSync(`${DIR}/slash.json`, "utf-8"));
    h.override.set(url, { ...good, phien_ban: 99 });
    h.store.get("slash");
    await flush();
    expect(h.store.get("slash")).toBeNull();
    // bảng của hoạt ảnh KHÁC đặt nhầm tên tệp
    const h2 = harness();
    h2.override.set(url, JSON.parse(fs.readFileSync(`${DIR}/cast_thrust.json`, "utf-8")));
    h2.store.get("slash");
    await flush();
    expect(h2.store.get("slash")).toBeNull();
  });

  it("ảnh sai cỡ so với bảng bị từ chối", async () => {
    const h = harness();
    const store = new FxTrailStore({
      baseUrl: FX_PACK_BASE_URL,
      size: "40x52",
      fetchJson: async () => JSON.parse(fs.readFileSync(`${DIR}/slash.json`, "utf-8")),
      decode: async () => ({ w: 10, h: 10, data: new Uint8Array(400) }),
    });
    store.get("slash");
    await flush();
    expect(store.get("slash")).toBeNull();
    void h;
  });
});

describe("fxFrameOf", () => {
  it("slash: khung CÓ vệt trả ô cắt + lệch (-lề, -lề); khung không vệt / ngoài tờ -> null; chưa nạp -> null", async () => {
    const h = harness();
    expect(fxFrameOf(h.store, "slash", "down", 1)).toBeNull(); // chưa nạp
    await flush();
    const ready = h.store.get("slash")!;
    const cells = ready.sheet.cells.get("down")!;
    const withTrail = cells.findIndex((c) => c.trail);
    const without = cells.findIndex((c) => !c.trail);
    expect(withTrail).toBeGreaterThanOrEqual(0);
    expect(without).toBeGreaterThanOrEqual(0);
    const f = fxFrameOf(h.store, "slash", "down", withTrail)!;
    expect(f.anim).toBe("slash");
    expect(f.draw.ox).toBe(-ready.sheet.margin.x);
    expect(f.draw.oy).toBe(-ready.sheet.margin.y);
    expect(f.draw.sw).toBe(ready.sheet.cell.w);
    expect(f.draw.flipX).toBe(false);
    expect(fxFrameOf(h.store, "slash", "down", without)).toBeNull();
    expect(fxFrameOf(h.store, "slash", "down", 99)).toBeNull();
    expect(fxFrameOf(h.store, "slash", "down", -1)).toBeNull();
  });

  it("hướng left = hàng của right LẬT ngang (cùng ô cắt, flipX)", async () => {
    const h = harness();
    h.store.get("slash");
    await flush();
    const ready = h.store.get("slash")!;
    const i = ready.sheet.cells.get("right")!.findIndex((c) => c.trail);
    const r = fxFrameOf(h.store, "slash", "right", i)!;
    const l = fxFrameOf(h.store, "slash", "left", i)!;
    expect(l.draw.sx).toBe(r.draw.sx);
    expect(l.draw.sy).toBe(r.draw.sy);
    expect(r.draw.flipX).toBe(false);
    expect(l.draw.flipX).toBe(true);
  });
});

describe("fxTrailAllowed", () => {
  const base = { reducedMotion: false, tier: "mid" as const, isMe: false, active: 0 };
  it("giảm chuyển động: tắt hẳn (kể cả của mình)", () => {
    expect(fxTrailAllowed({ ...base, reducedMotion: true, isMe: true })).toBe(false);
  });
  it("bậc Thấp: chỉ nhân vật của mình", () => {
    expect(fxTrailAllowed({ ...base, tier: "low", isMe: true })).toBe(true);
    expect(fxTrailAllowed({ ...base, tier: "low", isMe: false })).toBe(false);
  });
  it("bậc khác: tới trần FX_TRAIL_MAX vệt cùng lúc; của mình luôn được", () => {
    expect(FX_TRAIL_MAX).toBe(8);
    for (const tier of ["mid", "high", "ultra"] as const) {
      expect(fxTrailAllowed({ ...base, tier, active: FX_TRAIL_MAX - 1 })).toBe(true);
      expect(fxTrailAllowed({ ...base, tier, active: FX_TRAIL_MAX })).toBe(false);
      expect(fxTrailAllowed({ ...base, tier, isMe: true, active: FX_TRAIL_MAX })).toBe(true);
    }
  });
});
