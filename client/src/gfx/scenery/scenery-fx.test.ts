import { describe, expect, it } from "vitest";
import { MAX_WEATHER_RATE } from "../map-style";
import { WEATHER_RECIPE } from "../map-weather";
import { FX_RATE, planSceneryFx, sceneryFxEnabled } from "./scenery-fx";
import { TIER_MAX_FX } from "./scenery-types";
import type { FxDef } from "./scenery-types";
import type { Tier } from "../quality";

const TIERS: readonly Tier[] = ["low", "mid", "high", "ultra"];

describe("#2628 / mục 98: cờ ?sceneryfx (mặc định BẬT, chỉ ?sceneryfx=0 tắt)", () => {
  it("không có cờ, rỗng, hoặc giá trị khác '0' (1, true, on, off, 2, rỗng, chữ hoa) đều BẬT", () => {
    for (const s of [
      "",
      "?",
      "?scenery=1",
      "?sceneryfx=1",
      "?sceneryfx=true",
      "?sceneryfx=on",
      "?sceneryfx=off", // KHÔNG phải cửa thoát: chỉ đúng `0` (như `?scenery=0` / `?gd=cu` / `?fx=goc`)
      "?sceneryfx=false",
      "?sceneryfx=",
      "?sceneryfx=2",
      "?sceneryfx=00",
      "?sceneryfx= 0",
      "?SCENERYFX=0", // tên tham số phân biệt hoa thường
      "?sceneryfar=0",
      "?scenery=0&sceneryfxx=0",
      "?scenery=0", // tắt cảnh quan không tắt cờ hiệu ứng (cờ hiệu ứng chỉ đọc `sceneryfx`)
    ])
      expect(sceneryFxEnabled(s), JSON.stringify(s)).toBe(true);
  });
  it("TẮT đúng bằng '0', đứng cạnh cờ khác vẫn đọc được", () => {
    expect(sceneryFxEnabled("?sceneryfx=0")).toBe(false);
    expect(sceneryFxEnabled("sceneryfx=0")).toBe(false);
    expect(sceneryFxEnabled("?a=b&sceneryfx=0&debug=1&scenery=1")).toBe(false);
    expect(sceneryFxEnabled("?sceneryfx=1&sceneryfx=0")).toBe(true); // `get` lấy giá trị ĐẦU
  });
  it("chuỗi truy vấn không đọc được -> TẮT (an toàn hơn bật: hạt chỉ là trang trí)", () => {
    expect(sceneryFxEnabled(undefined as unknown as string)).toBe(true); // URLSearchParams(undefined) là hợp lệ (rỗng): không ném, nên theo mặc định BẬT
    const bad = Symbol("không đọc được") as unknown as string; // `URLSearchParams(Symbol())` ném TypeError
    expect(sceneryFxEnabled(bad)).toBe(false);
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
