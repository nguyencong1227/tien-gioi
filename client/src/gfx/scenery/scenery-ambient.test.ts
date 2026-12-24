import { describe, expect, it } from "vitest";
import { MAX_WEATHER_RATE } from "../map-style";
import { WEATHER_RECIPE } from "../map-weather";
import {
  FAR_BAND_PX,
  FAR_FRAME_H,
  FAR_FRAME_W,
  FAR_MAX,
  FX_RATE,
  farCenterFraction,
  planFarImages,
  planSceneryFx,
  sceneryAmbientFlags,
} from "./scenery-ambient";
import { TIER_MAX_FAR, TIER_MAX_FX } from "./scenery-types";
import type { FarDef, FxDef, SceneryFrame } from "./scenery-types";
import type { Tier } from "../quality";

const TIERS: readonly Tier[] = ["low", "mid", "high", "ultra"];
const IMG_W = 396;
const IMG_H = 1008;
const WORLD_W = 3072;

const frame = (x = 0, y = 800, w = FAR_FRAME_W, h = FAR_FRAME_H): SceneryFrame => ({ x, y, w, h });
const frames = new Map<string, SceneryFrame>([
  ["xa_a", frame(0, 800)],
  ["xa_b", frame(0, 850)],
  ["xa_c", frame(0, 900)],
  ["xa_d", frame(0, 950)],
]);
const farDef = (slug: string, fr: string, priority: 1 | 2 | 3 = 1): FarDef => ({
  id: `lac_ha.xa.${slug}`,
  frame: fr,
  priority,
});
const FAR3: FarDef[] = [farDef("a", "xa_a"), farDef("b", "xa_b"), farDef("c", "xa_c")];
const plan = (far: readonly FarDef[], tier: Tier = "high", fr = frames, worldW = WORLD_W) =>
  planFarImages(far, fr, worldW, IMG_W, IMG_H, tier);

describe("#2628: cờ ?sceneryfar / ?sceneryfx (mặc định TẮT)", () => {
  it("không có cờ, rỗng, hoặc giá trị khác '1' (true, on, 0, 2, chữ hoa) đều TẮT", () => {
    const off = { far: false, fx: false };
    for (const s of [
      "",
      "?",
      "?scenery=1",
      "?sceneryfar=0",
      "?sceneryfar=true",
      "?sceneryfar=on",
      "?sceneryfar=",
      "?sceneryfar=2",
      "?SCENERYFAR=1",
      "?sceneryfx=yes",
      "?scenery=1&sceneryfarx=1",
    ])
      expect(sceneryAmbientFlags(s), JSON.stringify(s)).toEqual(off);
  });
  it("hai cờ ĐỘC LẬP: bật cái nào chỉ lộ cái đó", () => {
    expect(sceneryAmbientFlags("?sceneryfar=1")).toEqual({ far: true, fx: false });
    expect(sceneryAmbientFlags("?sceneryfx=1")).toEqual({ far: false, fx: true });
    expect(sceneryAmbientFlags("?a=b&sceneryfar=1&sceneryfx=1&debug=1")).toEqual({
      far: true,
      fx: true,
    });
  });
});

describe("#2628: planFarImages (lớp xa nằm trong dải phía bắc)", () => {
  it("không có mục nào hoặc không mục nào hợp lệ: KHÔNG mở dải (bandPx 0), y như cờ tắt", () => {
    expect(plan([])).toEqual({ bandPx: 0, images: [], skipped: [] });
    const r = plan([farDef("x", "khong_co")]);
    expect(r.bandPx).toBe(0);
    expect(r.images).toEqual([]);
    expect(r.skipped).toHaveLength(1);
  });

  it("MỘT ảnh: tâm giữa bản đồ, đáy ở mép bắc, cao đúng FAR_BAND_PX (khung 384x48 phóng x4)", () => {
    const r = plan([FAR3[0]!]);
    expect(r.bandPx).toBe(FAR_BAND_PX);
    expect(r.images).toEqual([
      { id: "lac_ha.xa.a", frame: "xa_a", x: WORLD_W / 2, w: FAR_FRAME_W * 4, h: FAR_BAND_PX },
    ]);
    expect(FAR_FRAME_H * 4).toBe(FAR_BAND_PX); // khổ cấp cho I khớp dải
  });

  it("tâm ngang theo tỉ lệ: 1/2; 1/4 + 3/4; 1/6 + 1/2 + 5/6 của chiều rộng", () => {
    expect([0, 1, 2].map((i) => farCenterFraction(i, 3))).toEqual([1 / 6, 1 / 2, 5 / 6]);
    expect(plan(FAR3.slice(0, 1)).images.map((i) => i.x)).toEqual([WORLD_W * 0.5]);
    expect(plan(FAR3.slice(0, 2)).images.map((i) => i.x)).toEqual([WORLD_W * 0.25, WORLD_W * 0.75]);
    // ba ảnh rộng 1536 trên bản đồ 3072: tâm 512 bị kẹp thành 768 (nửa ảnh), 5/6 -> 2304
    expect(plan(FAR3).images.map((i) => i.x)).toEqual([768, 1536, 2304]);
  });

  it("trần theo bậc (TIER_MAX_FAR 1 / 2 / 3 / 3): ảnh thừa vào skipped, thứ tự khai báo giữ nguyên", () => {
    for (const tier of TIERS) {
      const r = plan(FAR3, tier);
      const cap = Math.min(TIER_MAX_FAR[tier], FAR_MAX);
      expect(
        r.images.map((i) => i.id),
        tier,
      ).toEqual(FAR3.slice(0, cap).map((d) => d.id));
      expect(r.skipped.length, tier).toBe(FAR3.length - cap);
      for (const s of r.skipped) expect(s.why).toContain("quá trần");
    }
    expect(plan([...FAR3, farDef("d", "xa_d")], "ultra").images).toHaveLength(FAR_MAX); // mọi bậc <= 3
  });

  it("mục hỏng KHÔNG chiếm chỗ của mục sau: bậc Thấp (trần 1) bỏ khung thiếu rồi lấy khung kế", () => {
    const r = plan([farDef("x", "khong_co"), FAR3[0]!, FAR3[1]!], "low");
    expect(r.images.map((i) => i.id)).toEqual(["lac_ha.xa.a"]);
    expect(r.skipped.map((s) => s.id)).toEqual(["lac_ha.xa.x", "lac_ha.xa.b"]);
  });

  it("khung tràn ảnh / kích thước 0 / không hữu hạn bị bỏ (lùi êm, không ném)", () => {
    const bad = new Map<string, SceneryFrame>([
      ["tran_phai", frame(100, 800)], // 100 + 384 > 396
      ["tran_duoi", frame(0, 990)], // 990 + 48 > 1008
      ["rong", { x: 0, y: 800, w: 0, h: 48 }],
      ["nan", { x: Number.NaN, y: 800, w: 384, h: 48 }],
      ["am", { x: -1, y: 800, w: 384, h: 48 }],
      ["tot", frame(0, 800)],
    ]);
    const defs = ["tran_phai", "tran_duoi", "rong", "nan", "am", "tot"].map((f) => farDef(f, f));
    const r = plan(defs, "ultra", bad);
    expect(r.images.map((i) => i.frame)).toEqual(["tot"]);
    expect(r.skipped).toHaveLength(5);
  });

  it("khung rộng hơn bản đồ thì thu nhỏ đều (không tràn ra hai bên); khung thấp phóng lên đủ dải", () => {
    const wide = new Map([["rong", { x: 0, y: 0, w: 384, h: 48 }]]);
    const r = plan([farDef("r", "rong")], "high", wide, 1000);
    const im = r.images[0]!;
    expect(im.w).toBeLessThanOrEqual(1000);
    expect(im.h).toBeLessThan(FAR_BAND_PX);
    expect(im.w / im.h).toBeCloseTo(384 / 48, 6); // giữ tỉ lệ
    expect(im.x).toBe(500);
    const low = new Map([["thap", { x: 0, y: 0, w: 100, h: 24 }]]);
    const r2 = plan([farDef("t", "thap")], "high", low).images[0]!;
    expect(r2.h).toBe(FAR_BAND_PX);
    expect(r2.w).toBeCloseTo(100 * (FAR_BAND_PX / 24), 6);
  });

  it("mọi ảnh nằm TRỌN trong [0, worldW] kể cả bản đồ hẹp; chiều rộng thế giới hỏng thì không mở dải", () => {
    for (const worldW of [600, 1536, 2000, 3072, 4096]) {
      for (const tier of TIERS) {
        for (const im of plan(FAR3, tier, frames, worldW).images) {
          expect(im.x - im.w / 2, `${worldW}/${tier}`).toBeGreaterThanOrEqual(-1e-9);
          expect(im.x + im.w / 2, `${worldW}/${tier}`).toBeLessThanOrEqual(worldW + 1e-9);
        }
      }
    }
    for (const bad of [0, -5, Number.NaN, Number.POSITIVE_INFINITY]) {
      expect(plan(FAR3, "high", frames, bad).bandPx, String(bad)).toBe(0);
    }
  });

  it("tất định: cùng đầu vào, cùng kết quả; không sửa đầu vào", () => {
    const before = JSON.stringify(FAR3);
    expect(plan(FAR3, "high")).toEqual(plan(FAR3, "high"));
    expect(JSON.stringify(FAR3)).toBe(before);
  });
});

describe("#2628: planSceneryFx (hiệu ứng thêm bằng WeatherKind có sẵn)", () => {
  const fxDef = (slug: string, particle: string): FxDef => ({
    id: `lac_ha.fx.${slug}`,
    particle,
    priority: 1,
  });
  const FX = [
    fxDef("dao", "petals"),
    fxDef("suong", "mist"),
    fxDef("domdom", "firefly"),
    fxDef("linhkhi", "spirit"),
  ];

  it("số emitter thêm theo bậc đúng TIER_MAX_FX: Thấp 0, Vừa 1, Cao 2, Rất cao 2", () => {
    expect(TIER_MAX_FX).toEqual({ low: 0, mid: 1, high: 2, ultra: 2 });
    for (const tier of TIERS) expect(planSceneryFx(FX, tier), tier).toHaveLength(TIER_MAX_FX[tier]);
    expect(planSceneryFx(FX, "high").map((e) => e.id)).toEqual([
      "lac_ha.fx.dao",
      "lac_ha.fx.suong",
    ]);
  });

  it("tốc độ cố định FX_RATE (6 hạt / giây, trần mục 6.3), không vượt MAX_WEATHER_RATE", () => {
    expect(FX_RATE).toBeLessThanOrEqual(6);
    expect(FX_RATE).toBeLessThanOrEqual(MAX_WEATHER_RATE);
    for (const e of planSceneryFx(FX, "ultra")) expect(e.rate).toBe(FX_RATE);
  });

  it("loại hạt không hợp lệ (moi, none, tên lạ, __proto__, constructor) bị bỏ và KHÔNG chiếm chỗ mục sau", () => {
    const junk = ["moi", "none", "khong_co", "__proto__", "constructor", "toString", ""];
    const defs = [...junk.map((p, i) => fxDef(`x${i}`, p)), fxDef("that", "snow")];
    const r = planSceneryFx(defs, "mid");
    expect(r.map((e) => e.kind)).toEqual(["snow"]);
    expect(planSceneryFx(defs.slice(0, junk.length), "ultra")).toEqual([]);
  });

  it("mọi emitter trả về có công thức hạt thật (WEATHER_RECIPE)", () => {
    const all = Object.keys(WEATHER_RECIPE).map((k) => fxDef(k, k));
    for (const tier of TIERS)
      for (const e of planSceneryFx(all, tier)) expect(WEATHER_RECIPE[e.kind]).toMatch(/^weather-/);
    // đủ 16 loại hạt đều được chấp nhận ở bậc cao (không loại nào bị hiểu nhầm là không hợp lệ)
    const each = Object.keys(WEATHER_RECIPE).map((k) => planSceneryFx([fxDef(k, k)], "ultra"));
    for (const r of each) expect(r).toHaveLength(1);
  });

  it("rỗng thì không có emitter; không sửa đầu vào", () => {
    expect(planSceneryFx([], "ultra")).toEqual([]);
    const before = JSON.stringify(FX);
    planSceneryFx(FX, "high");
    expect(JSON.stringify(FX)).toBe(before);
  });
});
