import { describe, expect, it } from "vitest";
import { MAX_WEATHER_RATE } from "../map-style";
import { WEATHER_RECIPE } from "../map-weather";
import { FX_RATE, planSceneryFx, sceneryFxEnabled } from "./scenery-fx";
import { TIER_MAX_FX } from "./scenery-types";
import type { FxDef } from "./scenery-types";
import type { Tier } from "../quality";

const TIERS: readonly Tier[] = ["low", "mid", "high", "ultra"];

describe("#2628: cờ ?sceneryfx (mặc định TẮT)", () => {
  it("không có cờ, rỗng, hoặc giá trị khác '1' (true, on, 0, 2, chữ hoa) đều TẮT", () => {
    for (const s of [
      "",
      "?",
      "?scenery=1",
      "?sceneryfx=0",
      "?sceneryfx=true",
      "?sceneryfx=on",
      "?sceneryfx=",
      "?sceneryfx=2",
      "?SCENERYFX=1",
      "?sceneryfx=yes",
      "?sceneryfar=1",
      "?scenery=1&sceneryfxx=1",
    ])
      expect(sceneryFxEnabled(s), JSON.stringify(s)).toBe(false);
  });
  it("bật đúng bằng '1', đứng cạnh cờ khác vẫn đọc được", () => {
    expect(sceneryFxEnabled("?sceneryfx=1")).toBe(true);
    expect(sceneryFxEnabled("sceneryfx=1")).toBe(true);
    expect(sceneryFxEnabled("?a=b&sceneryfx=1&debug=1&scenery=1")).toBe(true);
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
