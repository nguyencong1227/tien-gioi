// Lớp phát hình chiêu HU (#2869 L2a): đặt sprite đúng theo kế hoạch, đổi khung theo giờ, pool, cổng số lượng, độ sâu, thả khi mất texture. Cảnh / sprite / kho texture là đối tượng giả.
import { describe, expect, it } from "vitest";
import { HU_FRAME_MS, HU_OTHERS_MAX, planHuCast } from "./hu-fx";
import { HU_PRIO_OTHER, HU_PRIO_OWN, type HuSheetInfo } from "./hu-store";
import type { HuTex } from "./hu-textures";
import { HU_GROUND_DEPTH, HU_PIN_MARGIN_MS, HuLayer, huFrameAt } from "./hu-layer";
import { WARN_DEPTH } from "./telegraph-layer";

const INFO: HuSheetInfo = {
  ma: "HU-01",
  w: 100,
  h: 80,
  frames: 5,
  shape: "cone",
  element: "kim",
  neo: [10, 40],
};
const DUR = INFO.frames * HU_FRAME_MS;

class FakeSprite {
  calls: [string, ...unknown[]][] = [];
  texture = { key: "" };
  visible = true;
  active = true;
  depth = NaN;
  constructor(key: string) {
    this.texture.key = key;
  }
  private rec(n: string, ...a: unknown[]) {
    this.calls.push([n, ...a]);
    return this;
  }
  setPosition(x: number, y: number) { return this.rec("pos", x, y); } // prettier-ignore
  setOrigin(x: number, y: number) { return this.rec("origin", x, y); } // prettier-ignore
  setRotation(r: number) { return this.rec("rot", r); } // prettier-ignore
  setScale(s: number) { return this.rec("scale", s); } // prettier-ignore
  setDepth(d: number) { this.depth = d; return this.rec("depth", d); } // prettier-ignore
  setAlpha(a: number) { return this.rec("alpha", a); } // prettier-ignore
  setVisible(v: boolean) { this.visible = v; return this.rec("visible", v); } // prettier-ignore
  setActive(v: boolean) { this.active = v; return this.rec("active", v); } // prettier-ignore
  setFrame(f: number) { return this.rec("frame", f); } // prettier-ignore
  setTexture(k: string, f: number) { this.texture.key = k; return this.rec("tex", k, f); } // prettier-ignore
  destroyed = false;
  destroy() { this.destroyed = true; } // prettier-ignore
  last(n: string) {
    return [...this.calls]
      .reverse()
      .find((c) => c[0] === n)
      ?.slice(1);
  }
  count(n: string) {
    return this.calls.filter((c) => c[0] === n).length;
  }
}

function dung(
  over: {
    tier?: "low" | "mid" | "high" | "ultra";
    reduced?: boolean;
    ready?: boolean;
    half?: boolean;
  } = {},
) {
  const sprites: FakeSprite[] = [];
  const scene = {
    add: { sprite: (_x: number, _y: number, key: string) => { const s = new FakeSprite(key); sprites.push(s); return s; } }, // prettier-ignore
  };
  const asked: [string, number][] = [];
  const pinned: [string, number][] = [];
  const alive = new Set<string>(["hu-a", "hu-a-h", "hu-b"]);
  const ready = over.ready ?? true;
  let tier = over.tier ?? "mid";
  const tex = (id: string): HuTex => ({ id, key: over.half ? `hu-${id}-h` : `hu-${id}`, info: INFO, half: !!over.half, frameW: INFO.w, frameH: INFO.h }); // prettier-ignore
  const textures = {
    get: (id: string) => (ready && id !== "khong" ? tex(id) : undefined),
    request: (id: string, prio: number) => { asked.push([id, prio]); }, // prettier-ignore
    pin: (id: string, ms: number) => { pinned.push([id, ms]); }, // prettier-ignore
  };
  alive.add("hu-a").add("hu-b").add("hu-a-h");
  const layer = new HuLayer(scene as never, {
    textures: textures as never,
    tier: () => tier,
    reduced: () => over.reduced ?? false,
    alive: (k) => alive.has(k),
  });
  return { layer, sprites, asked, pinned, alive, setTier: (t: typeof tier) => { tier = t; } }; // prettier-ignore
}

const cast = (over: Record<string, unknown> = {}) => ({
  skill: "a",
  shape: "cone",
  x: 300,
  y: 200,
  angle: 0.5,
  range: 90,
  mine: true,
  now: 1000,
  ...over,
});

describe("huFrameAt", () => {
  it("khung theo giờ, kẹp ở đầu, -1 khi hết giờ hoặc dữ liệu hỏng", () => {
    expect(huFrameAt(-5, 5, 80)).toBe(0);
    expect(huFrameAt(0, 5, 80)).toBe(0);
    expect(huFrameAt(79, 5, 80)).toBe(0);
    expect(huFrameAt(80, 5, 80)).toBe(1);
    expect(huFrameAt(399, 5, 80)).toBe(4);
    expect(huFrameAt(400, 5, 80)).toBe(-1);
    for (const [e, n, ms] of [
      [NaN, 5, 80],
      [0, 0, 80],
      [0, 5, 0],
      [Infinity, 5, 80],
    ] as [number, number, number][])
      expect(huFrameAt(e, n, ms)).toBe(-1);
  });
});

describe("HuLayer.play", () => {
  it("đặt sprite đúng theo kế hoạch của `planHuCast` (vị trí, gốc, góc, tỉ lệ), khung 0, độ sâu y + 1, ghim tờ", () => {
    const { layer, sprites, pinned } = dung();
    expect(layer.play(cast())).toBe(true);
    const plan = planHuCast({
      info: INFO,
      shape: "cone",
      x: 300,
      y: 200,
      angle: 0.5,
      range: 90,
      half: false,
    })!;
    const s = sprites[0]!;
    expect(s.last("pos")).toEqual([plan.x, plan.y]);
    expect(s.last("origin")).toEqual([plan.originX, plan.originY]);
    expect(s.last("rot")).toEqual([0.5]);
    expect(s.last("scale")).toEqual([plan.scale]);
    expect(s.last("frame")).toEqual([0]);
    expect(s.depth).toBe(201);
    expect(s.visible && s.active).toBe(true);
    expect(pinned).toEqual([["a", DUR + HU_PIN_MARGIN_MS]]);
  });

  it("`ground` nằm DƯỚI vùng báo trước đòn của quái; mọi hình khác sắp theo hàng y", () => {
    expect(HU_GROUND_DEPTH).toBeLessThan(WARN_DEPTH);
    const g = dung();
    g.layer.play(cast({ shape: "ground", reach: 60 }));
    expect(g.sprites[0]!.depth).toBe(HU_GROUND_DEPTH);
    for (const shape of ["cone", "line", "fan", "self", "dash"]) {
      const d = dung();
      d.layer.play(cast({ shape }));
      expect(d.sprites[0]!.depth, shape).toBe(201);
    }
  });

  it("tờ nửa độ phân giải: tỉ lệ nhân đôi so với bản nguyên", () => {
    const a = dung();
    a.layer.play(cast());
    const b = dung({ half: true });
    b.layer.play(cast());
    expect(b.sprites[0]!.last("scale")![0]).toBeCloseTo(2 * (a.sprites[0]!.last("scale")![0] as number), 10); // prettier-ignore
  });

  it("hình không thuộc L2a (bolt, zone, trap, totem, chain) không phát và không xin tờ, dù tờ sẵn hay chưa", () => {
    for (const ready of [true, false]) {
      const { layer, sprites, asked } = dung({ ready });
      for (const shape of ["bolt", "zone", "trap", "totem", "chain", "aura", "lạ"])
        expect(layer.play(cast({ shape })), shape).toBe(false);
      expect(sprites).toHaveLength(0);
      expect(asked, `ready=${ready}`).toEqual([]);
    }
  });

  it("tờ chưa sẵn: không phát, xin nạp (của mình ưu tiên hơn người khác), tính vào notReady", () => {
    const { layer, sprites, asked } = dung({ ready: false });
    expect(layer.play(cast())).toBe(false);
    expect(layer.play(cast({ mine: false, skill: "b" }))).toBe(false);
    expect(sprites).toHaveLength(0);
    expect(asked).toEqual([["a", HU_PRIO_OWN], ["b", HU_PRIO_OTHER]]); // prettier-ignore
    expect(layer.stats().notReady).toBe(2);
  });

  it("texture đã bị gỡ khỏi bộ nhớ thì không phát", () => {
    const { layer, alive, sprites } = dung();
    alive.delete("hu-a");
    expect(layer.play(cast())).toBe(false);
    expect(sprites).toHaveLength(0);
  });

  it("giảm chuyển động: không phát (hạt hiện có lo), kể cả chiêu của mình", () => {
    const { layer, sprites } = dung({ reduced: true });
    expect(layer.play(cast())).toBe(false);
    expect(sprites).toHaveLength(0);
    expect(layer.stats().limited).toBe(1);
  });

  it("dữ liệu hỏng (tầm không dương, toạ độ NaN): không phát", () => {
    const { layer, sprites } = dung();
    expect(layer.play(cast({ range: 0 }))).toBe(false);
    expect(layer.play(cast({ x: NaN }))).toBe(false);
    expect(sprites).toHaveLength(0);
  });

  it("bậc Thấp: của mình luôn phát, người khác tối đa HU_OTHERS_MAX.low hình cùng lúc; hết giờ thì nhận tiếp", () => {
    const { layer } = dung({ tier: "low" });
    const n = HU_OTHERS_MAX.low;
    for (let i = 0; i < n; i++) expect(layer.play(cast({ mine: false })), `người ${i}`).toBe(true);
    expect(layer.play(cast({ mine: false }))).toBe(false);
    expect(layer.play(cast({ mine: true }))).toBe(true);
    expect(layer.stats().limited).toBe(1);
    expect(layer.play(cast({ mine: false, now: 1000 + DUR }))).toBe(true);
  });
});

describe("HuLayer.prefetch", () => {
  it("xin tải sẵn MỘT lần mỗi chiêu (ưu tiên của mình); gọi lại không xin thêm", () => {
    const { layer, asked } = dung({ ready: false });
    layer.prefetch("a", "cone");
    layer.prefetch("a", "cone");
    layer.prefetch("b", "self");
    expect(asked).toEqual([["a", HU_PRIO_OWN], ["b", HU_PRIO_OWN]]); // prettier-ignore
  });

  it("hình ngoài L2a và giảm chuyển động thì không tải sẵn", () => {
    const g = dung({ ready: false });
    for (const shape of ["bolt", "zone", "trap", "totem", "chain", "lạ"])
      g.layer.prefetch("a", shape);
    expect(g.asked).toEqual([]);
    const r = dung({ ready: false, reduced: true });
    r.layer.prefetch("a", "cone");
    expect(r.asked).toEqual([]);
  });

  it("đổi bậc đồ hoạ thì xin lại (kho đã dọn)", () => {
    const { layer, asked, setTier } = dung({ ready: false });
    layer.prefetch("a", "cone");
    setTier("high");
    layer.prefetch("a", "cone");
    layer.prefetch("a", "cone");
    expect(asked).toHaveLength(2);
  });
});

describe("HuLayer.update", () => {
  it("đổi khung theo giờ (chỉ gọi setFrame khi khung đổi), hết giờ thì ẩn sprite và trả pool", () => {
    const { layer, sprites } = dung();
    layer.play(cast());
    const s = sprites[0]!;
    expect(s.count("frame")).toBe(1);
    layer.update(1000 + 10);
    layer.update(1000 + 70);
    expect(s.count("frame")).toBe(1);
    layer.update(1000 + HU_FRAME_MS);
    expect(s.last("frame")).toEqual([1]);
    layer.update(1000 + 3 * HU_FRAME_MS + 5);
    expect(s.last("frame")).toEqual([3]);
    expect(layer.stats().active).toBe(1);
    layer.update(1000 + DUR - 1);
    expect(s.last("frame")).toEqual([4]);
    layer.update(1000 + DUR);
    expect(layer.stats()).toMatchObject({ active: 0, pooled: 1 });
    expect(s.visible || s.active).toBe(false);
  });

  it("dùng lại sprite trong pool (đổi texture), không tạo thêm", () => {
    const { layer, sprites } = dung();
    layer.play(cast());
    layer.update(1000 + DUR);
    layer.play(cast({ skill: "b", now: 3000 }));
    expect(sprites).toHaveLength(1);
    expect(sprites[0]!.last("tex")).toEqual(["hu-b", 0]);
    expect(sprites[0]!.visible && sprites[0]!.active).toBe(true);
    expect(layer.stats().created).toBe(1);
  });

  it("texture mất giữa chừng thì thả sprite ở lần cập nhật kế", () => {
    const { layer, alive } = dung();
    layer.play(cast());
    alive.delete("hu-a");
    layer.update(1000 + 10);
    expect(layer.stats()).toMatchObject({ active: 0, pooled: 1 });
  });

  it("dropKey thả MỌI sprite đang dùng khoá đó (trước khi gỡ texture), để nguyên sprite dùng khoá khác", () => {
    const { layer } = dung();
    layer.play(cast());
    layer.play(cast({ skill: "b" }));
    layer.dropKey("hu-a");
    expect(layer.stats().active).toBe(1);
    layer.update(1000 + 10);
    expect(layer.stats().active).toBe(1);
  });

  it("clear thả hết và xoá bộ đếm của cổng (người khác phát lại được ngay)", () => {
    const { layer } = dung({ tier: "low" });
    for (let i = 0; i < HU_OTHERS_MAX.low; i++) layer.play(cast({ mine: false }));
    expect(layer.play(cast({ mine: false }))).toBe(false);
    layer.clear();
    expect(layer.stats().active).toBe(0);
    expect(layer.othersActive(1000)).toBe(0);
    expect(layer.play(cast({ mine: false }))).toBe(true);
  });

  it("destroy huỷ cả sprite trong pool", () => {
    const { layer, sprites } = dung();
    layer.play(cast());
    layer.update(1000 + DUR);
    layer.destroy();
    expect(sprites[0]!.destroyed).toBe(true);
    expect(layer.stats().pooled).toBe(0);
  });
});
