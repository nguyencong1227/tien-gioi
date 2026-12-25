import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { MAPS, getMap, isDungeonMap } from "@tien-gioi/shared";
import {
  LEAK_CHURN_PLAN,
  LEAK_LAZY_TEXTURES,
  LEAK_POOL_LIMITS,
  LEAK_TEXTURE_SETTLE,
  NAMED_TEXTURES_JS,
  missingTexturesJs,
  LEAK_MAP_IDS,
  avatarLoadError,
  LEAK_WARMUP_CYCLES,
  evaluateLeakResults,
  leakPlan,
  readAvatarDefault,
  rebuildMapExpr,
} from "./leak-test.mjs";
import { FX_MAX_EMITTERS } from "../src/gfx/fx/fx-scale";
import { CRITTER_MAX } from "../src/gfx/critters/critter-layer";
import { HU_POOL_MAX } from "../src/gfx/fx/hu-layer";
import { AVATAR_LAYERS_DEFAULT, parseAvatarLayers } from "../src/gfx/avatar/avatar-flag";

describe("evaluateLeakResults (kiểm tra rò rỉ tài nguyên client)", () => {
  it("trả về ok = true khi tài nguyên ổn định và không vượt ngân sách", () => {
    const initial = {
      textures: 15,
      gameObjects: 25,
      bitmapTexts: 4,
      heapBytes: 20 * 1048576,
    };
    const final = {
      textures: 15,
      gameObjects: 27,
      bitmapTexts: 6, // base: 21 -> 21 (không đổi)
      heapBytes: 21 * 1048576, // tăng 5% <= 10%
    };

    const result = evaluateLeakResults({
      initial,
      final,
      maxHeapGrowthPercent: 10.0,
      maxDamageNumbers: 28,
    });

    expect(result.ok).toBe(true);
    expect(result.errors).toHaveLength(0);
    expect(result.heapGrowthPercent).toBe(5);
  });

  it("ĐỘT BIẾN: phát hiện rò rỉ khi textures tăng", () => {
    const initial = {
      textures: 15,
      gameObjects: 20,
      bitmapTexts: 0,
      heapBytes: 20 * 1048576,
    };
    const final = {
      textures: 17, // rò rỉ +2 textures
      gameObjects: 20,
      bitmapTexts: 0,
      heapBytes: 20 * 1048576,
    };

    const result = evaluateLeakResults({
      initial,
      final,
    });

    expect(result.ok).toBe(false);
    expect(result.errors.some((e) => e.includes("Rò rỉ Texture"))).toBe(true);
  });

  it("ĐỘT BIẾN: phát hiện rò rỉ GameObjects cơ sở khi tăng quá dung sai", () => {
    const initial = {
      textures: 15,
      gameObjects: 20,
      bitmapTexts: 2, // base = 18
      heapBytes: 20 * 1048576,
    };
    const final = {
      textures: 15,
      gameObjects: 24,
      bitmapTexts: 2, // base = 22 (+4 base objects rò rỉ)
      heapBytes: 20 * 1048576,
    };

    const result = evaluateLeakResults({
      initial,
      final,
    });

    expect(result.ok).toBe(false);
    expect(result.errors.some((e) => e.includes("Rò rỉ GameObjects cơ sở"))).toBe(true);
  });

  it("ĐỘT BIẾN: phát hiện rò rỉ pool BitmapText khi vượt quá trần cấu hình", () => {
    const initial = {
      textures: 15,
      gameObjects: 20,
      bitmapTexts: 5,
      heapBytes: 20 * 1048576,
    };
    const final = {
      textures: 15,
      gameObjects: 50,
      bitmapTexts: 35, // vượt trần 28
      heapBytes: 20 * 1048576,
    };

    const result = evaluateLeakResults({
      initial,
      final,
      maxDamageNumbers: 28,
    });

    expect(result.ok).toBe(false);
    expect(result.errors.some((e) => e.includes("Rò rỉ Pool chữ bay"))).toBe(true);
  });

  it("kho sprite chiêu và emitter lớn dần tới đỉnh rồi đứng: không phải rò rỉ (#3010); rơi khỏi kho hoặc vượt trần thì đỏ", () => {
    expect(LEAK_POOL_LIMITS).toEqual({
      huSprites: HU_POOL_MAX,
      fxEmitters: FX_MAX_EMITTERS,
      critterSprites: CRITTER_MAX * 2,
    });
    const m = { textures: 9, gameObjects: 183, bitmapTexts: 7, heapBytes: 1048576 };
    const initial = { ...m, huSprites: 3, fxEmitters: 71 };
    const danh = (o: object) =>
      evaluateLeakResults({ initial, final: { ...initial, ...o } }).errors.join();
    expect(danh({ gameObjects: 186, huSprites: 5, fxEmitters: 72 })).toBe("");
    // cảnh có thêm ba đối tượng mà kho không giữ
    expect(danh({ gameObjects: 186 })).toMatch(/GameObjects cơ sở.*\+3/);
    expect(danh({ gameObjects: 205, huSprites: 25 })).toContain("kho huSprites");
    expect(danh({ gameObjects: 209, fxEmitters: 97 })).toContain("kho fxEmitters");
  });

  it("ĐỘT BIẾN: phát hiện rò rỉ bộ nhớ JS Heap khi tăng trưởng > maxHeapGrowthPercent", () => {
    const initial = {
      textures: 15,
      gameObjects: 20,
      bitmapTexts: 0,
      heapBytes: 20 * 1048576,
    };
    const final = {
      textures: 15,
      gameObjects: 20,
      bitmapTexts: 0,
      heapBytes: 25 * 1048576, // tăng 25% > 10%
    };

    const result = evaluateLeakResults({
      initial,
      final,
      maxHeapGrowthPercent: 10.0,
    });

    expect(result.ok).toBe(false);
    expect(result.heapGrowthPercent).toBe(25);
    expect(result.errors.some((e) => e.includes("Tăng trưởng JS Heap"))).toBe(true);
  });
});

describe("leak-test đi qua nhiều bản đồ (#408 bước 4)", () => {
  it("LEAK_MAP_IDS gồm Lạc Hà (gốc, đứng đầu), Hắc Phong và Âm Sương: đều là bản đồ ngoài có thật, không trùng", () => {
    expect(LEAK_MAP_IDS[0]).toBe("lac_ha");
    expect(LEAK_MAP_IDS).toContain("hac_phong");
    expect(LEAK_MAP_IDS).toContain("am_suong");
    expect(new Set(LEAK_MAP_IDS).size).toBe(LEAK_MAP_IDS.length);
    for (const id of LEAK_MAP_IDS) {
      expect(getMap(id)).toBeDefined();
      expect(isDungeonMap(id)).toBe(false);
    }
  });

  it("MỌI bản đồ ngoài của shared đều có trong LEAK_MAP_IDS (thêm bản đồ ngoài mới mà quên thêm vào đây thì đỏ)", () => {
    const outdoor = MAPS.filter((d) => !isDungeonMap(d.id)).map((d) => d.id);
    expect([...LEAK_MAP_IDS].sort()).toEqual([...outdoor].sort());
  });

  it("khởi động thăm MỌI bản đồ của LEAK_MAP_IDS ít nhất một lần TRƯỚC mốc ban đầu (không thì texture decor-<id> tạo lười bị tính là rò rỉ, nightly 19/12 +3)", () => {
    // chu kỳ `w` dựng bản đồ `w % số bản đồ` (xem `cycleExpr` ở leak-test.mjs): mô phỏng đúng phép chọn đó
    const visited = new Set<string>();
    for (let w = 0; w < LEAK_WARMUP_CYCLES; w++) visited.add(LEAK_MAP_IDS[w % LEAK_MAP_IDS.length]);
    expect([...visited].sort()).toEqual([...LEAK_MAP_IDS].sort());
    expect(LEAK_WARMUP_CYCLES).toBeGreaterThanOrEqual(12);
  });

  it("vòng khởi động và chu kỳ đo thật sự dùng LEAK_WARMUP_CYCLES (không còn số viết cứng)", () => {
    const src = readFileSync(new URL("./leak-test.mjs", import.meta.url), "utf8");
    expect(src).toMatch(/for \(let w = 0; w < LEAK_WARMUP_CYCLES; w\+\+\)/);
    expect(src).toMatch(/cycleExpr\(LEAK_WARMUP_CYCLES \+ cycle\)/);
    expect(src).not.toMatch(/WARMUP_CYCLES\s*=\s*\d/);
  });

  it("rebuildMapExpr đổi scene.map qua window.__getMap rồi dựng lại hình ảnh, và ném lỗi khi không tra được bản đồ", () => {
    const calls: string[] = [];
    const scene: { map?: unknown; buildMapVisuals: () => void } = {
      buildMapVisuals: () => calls.push("build"),
    };
    const maps: Record<string, object> = { am_suong: { id: "am_suong" } };
    const win = { __scene: scene, __getMap: (id: string) => maps[id] };
    const run = (id: string) => new Function("window", `return ${rebuildMapExpr(id).trim()}`)(win);

    run("am_suong");
    expect(scene.map).toBe(maps.am_suong);
    expect(calls).toEqual(["build"]);

    // id không tra được: phải ném (không im lặng dựng lại bản đồ cũ => xanh giả)
    expect(() => run("khong_co")).toThrow(/khong_co/);
    expect(calls).toEqual(["build"]);
  });

  it("chế độ avatar=lop tạm dừng driver trả đủ bot về TRƯỚC mốc initial rồi bật lại cho pha đo (tránh lệch +churnCount giữa initial và final)", () => {
    const src = readFileSync(new URL("./leak-test.mjs", import.meta.url), "utf8");
    const initIdx = src.indexOf("const initial = await readMetrics();");
    const finalIdx = src.indexOf("const final = await readMetrics();");
    expect(initIdx).toBeGreaterThan(0);
    expect(finalIdx).toBeGreaterThan(initIdx);
    const beforeInit = src.slice(0, initIdx);
    const between = src.slice(initIdx, finalIdx);
    expect(beforeInit).toContain("__tgAvatarDriver.stop()");
    expect(between).toContain("__tgAvatarDriver.start(");
    expect(between).toContain("__tgAvatarDriver.stop()");
  });
});

describe("leak-test theo cờ ngoại hình (#2610)", () => {
  it("đọc đúng hằng mặc định của avatar-flag.ts, thiếu thì ném", () => {
    expect(readAvatarDefault()).toBe(AVATAR_LAYERS_DEFAULT);
    expect(readAvatarDefault("export const AVATAR_LAYERS_DEFAULT: boolean = true;")).toBe(true);
    expect(() => readAvatarDefault("")).toThrow(/AVATAR_LAYERS_DEFAULT/);
  });

  it("chế độ khớp parseAvatarLayers ở cả hai giá trị hằng", () => {
    const raws = ["", "crowd=3", "avatar=lop", "&avatar=cu", "?avatar=x", "avatar=cu&avatar=lop"];
    for (const def of [false, true])
      for (const raw of raws)
        expect(leakPlan(raw, def).avatarMode, `${raw} ${def}`).toBe(
          parseAvatarLayers(raw.replace(/^[?&]/, ""), def),
        );
  });

  it("bật mà thiếu crowd thì thêm bot; có crowd hoặc tắt thì giữ nguyên", () => {
    expect(leakPlan(undefined, false).query).toBe("");
    expect(leakPlan(undefined, true).query).toBe("&crowd=30&looks=many");
    expect(leakPlan("avatar=lop", false).query).toBe("&avatar=lop&crowd=30&looks=many");
    expect(leakPlan("?crowd=5&avatar=lop", false).query).toBe("&crowd=5&avatar=lop");
    expect(leakPlan("avatar=cu", true).query).toBe("&avatar=cu");
  });
});

describe("leak-test: pha đo phải có bot ra / vào (#2610)", () => {
  const ok = { ticks: 20, turns: 5, slashes: 3, left: 4 };
  it("đỏ khi không có tải hoặc không bot nào ra / vào", () => {
    expect(avatarLoadError(ok)).toBeNull();
    for (const k of ["ticks", "turns", "slashes"])
      expect(avatarLoadError({ ...ok, [k]: 0 })).toMatch(/tải/);
    expect(avatarLoadError({ ...ok, left: 0 })).toMatch(/ra \/ vào/);
  });

  it("kế hoạch ra / vào ngắn hơn pha đo, và được truyền vào lần start() của pha đo", () => {
    expect(LEAK_CHURN_PLAN.churnEveryMs).toBeLessThanOrEqual(600);
    expect(LEAK_CHURN_PLAN.churnAwayMs).toBeLessThan(LEAK_CHURN_PLAN.churnEveryMs);
    // `--quick` (5 chu kỳ, ~0,7 s) phải kịp có ít nhất vài nhát chém: nhịp chém mặc định 1000 ms làm `avatarLoadError` báo "không có tải" (#2715)
    expect(LEAK_CHURN_PLAN.slashEveryMs).toBeLessThanOrEqual(300);
    const src = readFileSync(new URL("./leak-test.mjs", import.meta.url), "utf8");
    const between = src.slice(src.indexOf("const initial = await readMetrics();"));
    expect(between).toContain("__tgAvatarDriver.start(${JSON.stringify(LEAK_CHURN_PLAN)})");
  });
});

describe("chờ texture lười trước mốc đầu (#2715)", () => {
  const winWith = (keys: string[]) => ({
    __scene: {
      textures: {
        list: Object.fromEntries(keys.map((k) => [k, {}])),
        exists: (k: string) => keys.includes(k),
      },
    },
  });
  const run = (expr: string, keys: string[]) =>
    new Function("window", `return ${expr};`)(winWith(keys));

  it("NAMED_TEXTURES_JS đếm texture có tên và BỎ texture tạm khoá UUID", () => {
    const keys = [
      "atlas",
      "decor-lac_ha",
      "avatar-fx-slash",
      "6b0ce1f5-1d4e-4e5a-9a37-0f2f9d7c2b11",
      "e9077c35-9ae9-4735-87c6-5adf7a4aaa31",
    ];
    expect(run(NAMED_TEXTURES_JS, keys)).toBe(3);
  });

  it("missingTexturesJs trả đúng các khoá chưa có (JSON), rỗng khi đủ", () => {
    expect(JSON.parse(run(missingTexturesJs(LEAK_LAZY_TEXTURES), ["atlas"]))).toEqual([
      "avatar-fx-slash",
    ]);
    expect(
      JSON.parse(run(missingTexturesJs(LEAK_LAZY_TEXTURES), ["atlas", "avatar-fx-slash"])),
    ).toEqual([]);
  });

  it("danh sách texture lười có tờ vệt chém và hạn chờ hợp lý (ổn định < hạn chờ tối đa)", () => {
    expect(LEAK_LAZY_TEXTURES).toContain("avatar-fx-slash");
    expect(LEAK_TEXTURE_SETTLE.stableMs).toBeGreaterThan(0);
    expect(LEAK_TEXTURE_SETTLE.maxMs).toBeGreaterThan(LEAK_TEXTURE_SETTLE.stableMs * 2);
  });

  it("khối chờ nằm SAU vòng khởi động, TRƯỚC khi dừng bot và đọc mốc đầu; bot khởi động lần đầu bằng nhịp chém nhanh", () => {
    const src = readFileSync(new URL("./leak-test.mjs", import.meta.url), "utf8");
    const warm = src.indexOf("for (let w = 0; w < LEAK_WARMUP_CYCLES; w++)");
    const wait = src.indexOf("missingTexturesJs(LEAK_LAZY_TEXTURES)");
    const stop = src.indexOf("__tgAvatarDriver.stop()", wait);
    const initial = src.indexOf("const initial = await readMetrics();");
    expect(warm).toBeGreaterThan(0);
    expect(wait).toBeGreaterThan(warm);
    expect(stop).toBeGreaterThan(wait);
    expect(initial).toBeGreaterThan(stop);
    expect(src).toContain(
      "start(${JSON.stringify({ slashEveryMs: LEAK_CHURN_PLAN.slashEveryMs })})",
    );
  });
});

describe("số texture ở hai mốc đo bỏ texture lười (#2740)", () => {
  it("readMetrics lọc LEAK_LAZY_TEXTURES: máy một lõi tạo vệt chém ở pha đo không bị tính là rò", () => {
    const src = readFileSync(new URL("./leak-test.mjs", import.meta.url), "utf8");
    const read = src.slice(src.indexOf("const readMetrics = async"));
    expect(read).toContain(
      "filter((k) => !${JSON.stringify(LEAK_LAZY_TEXTURES)}.includes(k)).length",
    );
  });
});
