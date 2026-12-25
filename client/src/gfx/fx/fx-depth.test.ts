import { beforeEach, describe, expect, it, vi } from "vitest";

// Phaser cần trình duyệt: chỉ giả phần `fx.ts` dùng (hằng hoà trộn); atlas / phông cũng vẽ lên canvas nên bỏ qua
vi.mock("phaser", () => ({ default: { BlendModes: { NORMAL: 0, ADD: 1 } } }));
vi.mock("./atlas", () => ({
  ensureFxAtlas: () => {},
  ensureFxFont: () => {},
  FX_ATLAS_KEY: "fx-atlas",
  FX_FONT_KEY: "fx-font",
}));

import { createFxSystem, holdAlpha } from "./fx";
import { getRecipe } from "./recipes";
import { FX_ADD_LIFT, fxLayerDepth } from "./fx-depth";
import type { QualityProfile } from "../quality";

const BASE = 3200;

/** Emitter giả: chỉ nhớ kiểu hoà trộn, độ sâu và thứ tự tạo. */
interface FakeEmitter {
  blend: number;
  depth: number;
  key?: string;
  frame?: string[];
}

let made: FakeEmitter[] = [];
let floats: { depth: number }[] = [];

function makeFx(particleBudget = 10_000) {
  const chain = (o: { depth: number }): unknown =>
    new Proxy(o, {
      get: (t, k) =>
        k === "setDepth"
          ? (d: number) => {
              t.depth = d;
              return chain(t);
            }
          : () => chain(t),
    });
  const scene = {
    time: { now: 0 },
    cameras: { main: { shake() {}, flash() {} } },
    add: {
      particles: (
        _x: number,
        _y: number,
        key: string,
        cfg: { blendMode: number; frame: string[] },
      ) => {
        const e = { blend: cfg.blendMode, depth: 0, key, frame: cfg.frame };
        made.push(e);
        return chain(e);
      },
      bitmapText: () => {
        const f = { depth: 0 };
        floats.push(f);
        return chain(f);
      },
    },
  };
  const profile = {
    particleBudget,
    emitterBudget: 1_000,
    damageNumbers: 20,
    reducedMotion: false,
    shake: false,
    flashes: false,
  } as unknown as QualityProfile;
  return createFxSystem(scene as never, { getProfile: () => profile, depth: () => BASE });
}

/** Số lần đổi hoà trộn khi vẽ (Phaser xếp theo độ sâu, bằng nhau thì theo thứ tự tạo: `sort` của JS cũng ổn định). */
function blendSwitches(list: FakeEmitter[]): number {
  const sorted = [...list].sort((a, b) => a.depth - b.depth);
  return sorted.filter((e, i) => i > 0 && e.blend !== sorted[i - 1].blend).length;
}

describe("gfx/fx: độ sâu theo kiểu hoà trộn", () => {
  beforeEach(() => {
    made = [];
    floats = [];
  });

  it("nhóm thường ở đúng độ sâu gốc, nhóm cộng sáng (kể cả bỏ trống) ở trên nhưng dưới chữ bay", () => {
    expect(fxLayerDepth(BASE, "normal")).toBe(BASE);
    expect(fxLayerDepth(BASE, "add")).toBe(BASE + FX_ADD_LIFT);
    expect(fxLayerDepth(BASE, undefined)).toBe(BASE + FX_ADD_LIFT);
    expect(FX_ADD_LIFT).toBeGreaterThan(0);
    expect(FX_ADD_LIFT).toBeLessThan(1);
  });

  const [C, T, S] = ["portal-swirl", "meditate-mote", "weather-sand"];
  it.each([[[C, T, S]], [[C, S, T]], [[T, C, S]], [[T, S, C]], [[S, C, T]], [[S, T, C]]])(
    "phát theo thứ tự %j: chỉ MỘT lần đổi hoà trộn",
    (order) => {
      const fx = makeFx();
      for (const id of order) expect(fx.play(id, 10, 10, { priority: 2 })).toBe(true);
      expect(made.map((e) => e.blend).sort()).toEqual([0, 1, 1]);
      expect(blendSwitches(made)).toBe(1);
      // Phát lần hai đặt lại độ sâu (bản đồ đổi cỡ): vẫn phải đúng nhóm
      for (const e of made) e.depth = -1;
      for (const id of order) fx.play(id, 10, 10, { priority: 2 });
      expect(blendSwitches(made)).toBe(1);
      expect(Math.min(...made.map((e) => e.depth))).toBe(BASE);
      fx.destroy();
    },
  );

  it("chữ bay vẫn nằm trên mọi hạt", () => {
    const fx = makeFx();
    fx.play(C, 0, 0, { priority: 2 });
    fx.floatNumber("12", 0, 0, { color: 0xffffff, size: 16 });
    expect(floats.length).toBeGreaterThan(0);
    for (const f of floats) expect(f.depth).toBeGreaterThan(made[0].depth);
    fx.destroy();
  });

  it("hình thay thế (`skin`): dùng texture, khung và độ sâu riêng, id lạ cũng phát được, vẫn bị ngân sách chặn", () => {
    const base = getRecipe("weather-sand")!;
    const skin = {
      texture: "hinh",
      frames: ["a", "b"],
      depth: -1,
      recipe: { ...base, id: "x-art" },
    };
    const fx = makeFx(base.particles!.count);
    expect(fx.hasSkin("x")).toBe(false);
    expect(fx.play("x", 0, 0)).toBe(false);
    fx.skin("x", skin);
    expect(fx.hasSkin("x")).toBe(true);
    expect(fx.play("x", 0, 0, { priority: 1 })).toBe(true);
    expect(made).toEqual([{ blend: 0, depth: -1, key: "hinh", frame: ["a", "b"] }]);
    expect(fx.play("x", 0, 0, { priority: 1 })).toBe(false);
    fx.destroy();
  });

  it("`hold`: hiện nhanh, giữ đậm giữa đời, tan hết ở cuối", () => {
    expect(holdAlpha(0.9, 0)).toBe(0);
    for (const t of [0.1, 0.4, 0.75]) expect(holdAlpha(0.9, t)).toBeCloseTo(0.9);
    expect(holdAlpha(0.9, 0.9)).toBeLessThan(0.5);
    expect(holdAlpha(0.9, 1)).toBe(0);
  });
});
