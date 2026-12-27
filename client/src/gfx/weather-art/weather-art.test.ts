// Hạt thời tiết tự làm (#2901): mặc định tắt; hình mới vẫn trong ngân sách; mưa chỉ khi được bật, không vượt phần môi trường của `FxBudget`.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it, vi } from "vitest";
import { AMBIENT_SHARE, FxBudget } from "../fx/budget";
import type { FxSystem } from "../fx/fx";
import { getRecipe, recipeCost, validateRecipe } from "../fx/recipes";
import { MAP_STYLES } from "../map-style";
import { weatherIntervalMs, weatherRate } from "../map-weather";
import { buildProfile } from "../quality";
import { getMap } from "@tien-gioi/shared";
import { RAIN_MAPS, WEATHER_ART_APPROVED, WeatherArt, weatherArtMode } from "./weather-gate";
import {
  installWeatherArt,
  playRain,
  RAIN,
  RAIN_RECIPE,
  RAIN_STEP_MS,
  REPAINT,
  RIPPLE,
  RIPPLE_RECIPE,
  skinOf,
  WEATHER_TEX,
} from "./weather-pack";
import { WEATHER_FRAMES } from "./weather-sheet";

const VIEW = { x: 100, y: 200, width: 1300, height: 700 };
/** `fx` giả: nhớ hình đã gắn, đếm lần phát. */
function fakeFx() {
  const skins = new Set<string>();
  const played: { id: string; x: number; y: number; area?: { w: number; h: number } }[] = [];
  const fx = {
    skin: (id: string) => void skins.add(id),
    hasSkin: (id: string) => skins.has(id),
    play: (id: string, x: number, y: number, o?: { area?: { w: number; h: number } }) =>
      played.push({ id, x, y, area: o?.area }) > 0,
  } as unknown as FxSystem;
  return { fx, skins, played };
}
const ready = { textures: { exists: (k: string) => k === WEATHER_TEX } } as never;

describe("tờ hình", () => {
  it("khớp bản sinh từ nguồn", async () => {
    const { tepGame } = (await import(
      /* @vite-ignore */ new URL("../../../scripts/thoi-tiet/gen-thoi-tiet.mjs", import.meta.url)
        .href
    )) as { tepGame: () => string };
    const flat = (s: string) => s.replace(/[\s,]+/g, "");
    const file = fileURLToPath(new URL("./weather-sheet.ts", import.meta.url));
    expect(flat(fs.readFileSync(file, "utf-8"))).toBe(flat(tepGame()));
  });
});

describe("hình mới của hạt đang có", () => {
  it.each(Object.keys(REPAINT))(
    "%s: chi phí = cũ x `dense`, id riêng, có dáng thật, vẫn được một vùng dùng",
    (id) => {
      const base = getRecipe(id)!;
      const s = skinOf(id);
      validateRecipe(s.recipe);
      const goc = recipeCost(base);
      expect(recipeCost(s.recipe)).toEqual({
        ...goc,
        particles: goc.particles * (REPAINT[id]!.dense ?? 1),
        ms: goc.ms * (REPAINT[id]!.life ?? 1),
      });
      expect(s.recipe.priority).toBe(0);
      expect(s.recipe.id).not.toBe(id);
      for (const k of ["speed", "angle", "zone", "gravityY", "blend"] as const)
        expect(s.recipe.particles![k]).toEqual(base.particles![k]);
      // mờ dưới 0,85 thì chìm vào nền (cỏ khô gốc 0,6)
      expect(s.recipe.particles!.alpha.start).toBeGreaterThanOrEqual(0.85);
      expect(s.frames.length).toBeGreaterThanOrEqual(3);
      for (const f of s.frames) expect(WEATHER_FRAMES).toContain(f);
      expect(Object.values(MAP_STYLES).some((m) => `weather-${m.weather.kind}` === id)).toBe(true);
    },
  );
});

describe("hạt dày hơn vẫn trong ngân sách", () => {
  const DAY = Object.keys(REPAINT).filter((id) => (REPAINT[id]!.dense ?? 1) > 1);
  it("tuyết và cỏ khô là hai loại chìm vào nền nên dày hơn", () => {
    expect(DAY.sort()).toEqual(["weather-dust", "weather-snow"]);
  });
  it.each(DAY.flatMap((id) => (["mid", "high", "ultra"] as const).map((t) => [id, t] as const)))(
    "%s bậc %s: không đợt nào bị bỏ, chừa ít nhất 3/10 phần môi trường",
    (id, tier) => {
      const q = buildProfile(tier, {
        mode: tier,
        reducedMotion: false,
        batterySaver: false,
      } as never);
      let t = 0;
      const b = new FxBudget(
        () => ({ particles: q.particleBudget, emitters: q.emitterBudget }),
        () => t,
      );
      const w = Object.values(MAP_STYLES).find((m) => `weather-${m.weather.kind}` === id)!.weather;
      const step = weatherIntervalMs(weatherRate(w, q.weather, false))!;
      // đợt sau ra trước khi hạt đầu tiên của đợt trước tắt: không có lúc trời trống
      expect(skinOf(id).recipe.particles!.lifespan.min).toBeGreaterThan(step);
      let top = 0;
      for (; t < 20_000; t += step) {
        expect(b.tryAcquire(recipeCost(skinOf(id).recipe), 0)).toBe(true);
        top = Math.max(top, b.live().particles);
      }
      expect(top).toBeLessThanOrEqual(q.particleBudget * AMBIENT_SHARE * 0.7);
      // đủ dày để nhìn thấy: ít nhất 36 hạt cùng lúc
      expect(top).toBeGreaterThanOrEqual(36);
    },
  );
});

describe("mưa", () => {
  it("chưa có hình thì chưa phát; có rồi thì đúng nhịp, phủ khung nhìn, bậc Vừa thưa một nửa", () => {
    const count = (light: boolean) => {
      const f = fakeFx();
      installWeatherArt(ready, f.fx);
      for (let t = 0; t < 10_000; t += 16) expect(playRain(f.fx, light, VIEW, t)).toBe(true);
      const r = f.played.filter((p) => p.id === RAIN);
      expect(f.played.filter((p) => p.id === RIPPLE)).toHaveLength(r.length);
      expect(r[0]!.area!.w).toBeGreaterThan(VIEW.width);
      expect(r[0]!.x).toBe(VIEW.x + VIEW.width / 2);
      return r.length;
    };
    const full = count(false);
    expect(full).toBeGreaterThan(30);
    expect(full).toBeLessThanOrEqual(10_000 / RAIN_STEP_MS);
    expect(count(true) / full).toBeCloseTo(0.5, 1);
    expect(playRain(fakeFx().fx, false, VIEW, 0)).toBe(false);
  });

  it("đồng hồ cảnh lùi về 0 (vào lại cảnh) thì mưa tiếp, không im", () => {
    const f = fakeFx();
    installWeatherArt(ready, f.fx);
    playRain(f.fx, false, VIEW, 900_000);
    const n = f.played.length;
    playRain(f.fx, false, VIEW, 0);
    expect(f.played.length).toBeGreaterThan(n);
  });

  it.each(["mid", "high", "ultra"] as const)(
    "bậc %s: không lượt mưa nào bị ngân sách bỏ, còn chừa ít nhất 3/10 phần môi trường cho hạt khác",
    (tier) => {
      const q = buildProfile(tier, {
        mode: tier,
        reducedMotion: false,
        batterySaver: false,
      } as never);
      let t = 0;
      const b = new FxBudget(
        () => ({ particles: q.particleBudget, emitters: q.emitterBudget }),
        () => t,
      );
      const step = q.weather === "light" ? RAIN_STEP_MS * 2 : RAIN_STEP_MS;
      let top = 0;
      // mưa đều: lúc nào cũng có ít nhất hai đợt vệt mưa gối nhau
      expect(RAIN_RECIPE.particles!.lifespan.min).toBeGreaterThan(step * 1.4);
      for (; t < 5000; t += step)
        for (const r of [RAIN_RECIPE, RIPPLE_RECIPE]) {
          validateRecipe(r);
          expect(b.tryAcquire(recipeCost(r), 0)).toBe(true);
          top = Math.max(top, b.live().particles);
        }
      expect(top).toBeLessThanOrEqual(q.particleBudget * AMBIENT_SHARE * 0.7);
    },
  );
});

describe("cổng", () => {
  const Q = { weather: "full" as const, reducedMotion: false };
  const flush = () => new Promise((r) => setTimeout(r, 0));
  const setup = (search: string) => {
    const pack = { installWeatherArt: vi.fn(), playRain: vi.fn(() => true) };
    const load = vi.fn(() => Promise.resolve(pack));
    const w = new WeatherArt(search, load);
    const { fx } = fakeFx();
    const step = (
      q: { weather: "off" | "light" | "full"; reducedMotion: boolean } = Q,
      f = fx,
      map = "lac_ha",
    ) => w.step({} as never, f, map, q, VIEW, 0);
    return { pack, load, step };
  };

  it("đã duyệt (mục 106): mặc định dùng hình mới; mưa chỉ ở vùng người dùng chọn (mục 116.6)", () => {
    expect(WEATHER_ART_APPROVED).toBe(true);
    expect(RAIN_MAPS).toEqual(["am_suong"]);
    for (const id of RAIN_MAPS) expect(getMap(id), id).toBeDefined();
    expect(["", "?thoitiet=0", "?thoitiet=1", "?thoitiet=mua"].map(weatherArtMode)).toEqual([
      "art",
      "off",
      "art",
      "rain",
    ]);
    const { step, load } = setup("?thoitiet=0");
    expect(step()).toBe(false);
    expect(load).not.toHaveBeenCalled();
  });

  it("tắt thời tiết (bậc Thấp) / giảm chuyển động: không tải, không phát", async () => {
    const { step, load, pack } = setup("?thoitiet=mua");
    expect(step({ weather: "off", reducedMotion: false })).toBe(false);
    expect(step({ weather: "full", reducedMotion: true })).toBe(false);
    expect(load).not.toHaveBeenCalled();
    step();
    await flush();
    expect(step({ weather: "full", reducedMotion: true })).toBe(false);
    expect(pack.playRain).not.toHaveBeenCalled();
  });

  it("mặc định: Âm Sương Trạch mưa thay thời tiết gốc, bản đồ khác không mưa; bậc Thấp không mưa", async () => {
    const { step, pack } = setup("");
    step(Q, undefined, "am_suong");
    await flush();
    expect(step(Q, undefined, "lac_ha")).toBe(false);
    expect(pack.playRain).not.toHaveBeenCalled();
    expect(step(Q, undefined, "am_suong")).toBe(true);
    expect(pack.playRain).toHaveBeenCalledTimes(1);
    expect(step({ weather: "off", reducedMotion: false }, undefined, "am_suong")).toBe(false);
    expect(pack.playRain).toHaveBeenCalledTimes(1);
  });

  it("`1`: gắn hình một lần cho mỗi hệ hiệu ứng, KHÔNG thay thời tiết gốc; `mua`: thay", async () => {
    const a = setup("?thoitiet=1");
    expect(a.step()).toBe(false);
    await flush();
    expect([a.step(), a.step()]).toEqual([false, false]);
    expect(a.load).toHaveBeenCalledTimes(1);
    expect(a.pack.installWeatherArt).toHaveBeenCalledTimes(1);
    a.step(Q, fakeFx().fx); // vào lại cảnh: hệ hiệu ứng mới
    expect(a.pack.installWeatherArt).toHaveBeenCalledTimes(2);
    expect(a.pack.playRain).not.toHaveBeenCalled();
    const m = setup("?thoitiet=mua");
    m.step();
    await flush();
    expect(m.step()).toBe(true);
  });
});

describe("thẻ trang duyệt", () => {
  it("ảnh + thẻ TT-xx trong repo khớp bản sinh; vòng lặp khép kín", async () => {
    const goc = (p: string) => new URL(`../../../scripts/thoi-tiet/${p}`, import.meta.url).href;
    const { ghiTuLam } = (await import(/* @vite-ignore */ goc("gen-thoi-tiet.mjs"))) as {
      ghiTuLam: (dir: string) => void;
    };
    const { THOI_TIET } = (await import(/* @vite-ignore */ goc("thoi-tiet.mjs"))) as {
      THOI_TIET: Record<
        string,
        { w: number; h: number; di: [number, number]; lap: number; chu_thich: string }
      >;
    };
    const out = fs.mkdtempSync(path.join(os.tmpdir(), "tg-tt-"));
    const repo = fileURLToPath(new URL("../../../../docs/art/tu-lam", import.meta.url));
    try {
      ghiTuLam(out);
      const doc = (d: string) =>
        JSON.parse(fs.readFileSync(path.join(d, "manifest.json"), "utf-8")).ma;
      for (const [ma, v] of Object.entries(THOI_TIET)) {
        const anh = (d: string) => fs.readFileSync(path.join(d, ma, "T.png"));
        expect(anh(out).equals(anh(repo)), ma).toBe(true);
        expect(doc(repo)[ma]).toEqual(doc(out)[ma]);
        expect(v.chu_thich.length).toBeLessThanOrEqual(200);
        // sau `lap` vòng hạt về đúng chỗ cũ
        expect([(v.di[0] * v.lap) % v.w === 0, (v.di[1] * v.lap) % v.h === 0]).toEqual([
          true,
          true,
        ]);
      }
    } finally {
      fs.rmSync(out, { recursive: true, force: true });
    }
  });
});
