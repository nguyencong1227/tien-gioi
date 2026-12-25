// `PBoltLayer` với hình HU (#2869 L2b): viên đã có sprite HU (`plan.hu`) vẫn giữ chỗ trong trần số đạn nhưng KHÔNG vẽ Graphics; viên thường vẫn vẽ như cũ.
import { describe, expect, it } from "vitest";
import { PBoltLayer } from "./pbolt-layer";
import type { PBoltPlan } from "./pbolt-fx";

function stubGraphics() {
  const g: any = {
    visible: false,
    draws: 0,
    clear: () => g,
    setVisible: (v: boolean) => {
      g.visible = v;
      return g;
    },
    setPosition: () => g,
    setDepth: () => g,
    setAlpha: () => g,
    fillStyle: () => g,
    fillCircle: () => {
      g.draws++;
      return g;
    },
    destroy: () => undefined,
  };
  return g;
}

function dung() {
  const gs: any[] = [];
  const scene: any = {
    add: {
      graphics: () => {
        const g = stubGraphics();
        gs.push(g);
        return g;
      },
    },
  };
  const layer = new PBoltLayer(scene, {
    emitterBudget: () => 10,
    reduced: () => false,
    inView: () => true,
  });
  return { layer, gs };
}

const plan = (over: Partial<PBoltPlan> = {}): PBoltPlan => ({
  by: "p1",
  skill: "a",
  x: 100,
  y: 200,
  angle: 0,
  speed: 400,
  ms: 500,
  tint: 0xffffff,
  mine: true,
  ...over,
});

describe("PBoltLayer + hình HU", () => {
  it("viên thường: vẽ Graphics (hiện, có lệnh vẽ)", () => {
    const { layer, gs } = dung();
    layer.add(plan(), 0);
    layer.update(100);
    expect(gs[0].visible).toBe(true);
    expect(gs[0].draws).toBeGreaterThan(0);
    expect(layer.stats().drawn).toBe(1);
  });

  it("viên đã có sprite HU: Graphics ẩn, không lệnh vẽ, nhưng vẫn tính vào số đạn đang giữ và hết hạn như thường", () => {
    const { layer, gs } = dung();
    layer.add(plan({ hu: true }), 0);
    layer.update(100);
    expect(gs[0].visible).toBe(false);
    expect(gs[0].draws).toBe(0);
    expect(layer.stats()).toMatchObject({ alive: 1, drawn: 0 });
    layer.update(100000);
    expect(layer.stats().alive).toBe(0);
  });

  it("viên HU vẫn chiếm chỗ trong trần của chủ: đủ trần thì tái dùng viên cũ nhất như viên thường", () => {
    const { layer } = dung();
    // người khác: trần mỗi người = 3 ở ngân sách 10
    for (let i = 0; i < 3; i++) layer.add(plan({ mine: false, hu: true }), i);
    layer.add(plan({ mine: false, hu: false }), 10);
    expect(layer.stats()).toMatchObject({ alive: 3, recycled: 1 });
  });
});
