// Lớp phát hình chiêu HU (#2869 L2a): đặt sprite đúng theo kế hoạch, đổi khung theo giờ, pool, cổng số lượng, độ sâu, thả khi mất texture. Cảnh / sprite / kho texture là đối tượng giả.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { HU_FRAME_MS, HU_OTHERS_MAX, isHuImmediate, planHuCast } from "./hu-fx";
import { huBoltAt, planHuBolt } from "./hu-bolt";
import { PBOLT_Y_OFFSET } from "./pbolt-fx";
import { HU_PRIO_OTHER, HU_PRIO_OWN, HU_STORE_CAP_BY_TIER, type HuSheetInfo } from "./hu-store";
import type { HuTex } from "./hu-textures";
import {
  HU_BOLT_DEPTH_OFFSET,
  HU_GHOST_ALPHA,
  HU_GROUND_DEPTH,
  HU_SAU_NGUOI,
  HU_SAU_NGUOI_LUI,
  HU_PIN_MARGIN_MS,
  HuLayer,
  huFrameAt,
  huStill,
  huStillAlpha,
} from "./hu-layer";
import { HU_VIEN_ALPHA, HU_CHIM_TUYET, mauVienChieu, NEN_TRANG } from "./hu-vien";
import { getMap, LEARNABLE_SKILLS } from "@tien-gioi/shared";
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
  setScale(x: number, y = x) { return this.rec("scale", x, y); } // prettier-ignore
  setDepth(d: number) { this.depth = d; return this.rec("depth", d); } // prettier-ignore
  setAlpha(a: number) { return this.rec("alpha", a); } // prettier-ignore
  setTintFill(c: number) { return this.rec("tint", c); } // prettier-ignore
  clearTint() { return this.rec("clearTint"); } // prettier-ignore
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
    info?: HuSheetInfo;
    vien?: (skill: string) => number | undefined;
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
  const tex = (id: string): HuTex => ({ id, key: over.half ? `hu-${id}-h` : `hu-${id}`, info: over.info ?? INFO, half: !!over.half, frameW: INFO.w, frameH: INFO.h }); // prettier-ignore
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
    vien: over.vien,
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
    expect(s.last("scale")).toEqual([plan.scale, plan.scale]);
    expect(s.last("frame")).toEqual([0]);
    expect(s.depth).toBe(201);
    expect(s.visible && s.active).toBe(true);
    expect(pinned).toEqual([["a", DUR + HU_PIN_MARGIN_MS]]);
  });

  it("đánh sang TRÁI: soi gương qua neo để đầu rồng / rắn không nằm ngửa; hình không xoay và thẳng đứng thì giữ nguyên", () => {
    const dau = (over: Record<string, unknown>) => {
      const { layer, sprites } = dung();
      expect(layer.play(cast(over))).toBe(true);
      const [x, y] = sprites[0]!.last("scale") as [number, number];
      expect(x).toBeGreaterThan(0);
      expect(Math.abs(y)).toBe(x);
      return Math.sign(y);
    };
    for (const angle of [Math.PI, 2.4, -2.4]) expect(dau({ angle }), `${angle}`).toBe(-1);
    for (const angle of [0, 0.7, -0.7, Math.PI / 2, -Math.PI / 2])
      expect(dau({ angle }), `${angle}`).toBe(1);
    expect(dau({ shape: "self", angle: Math.PI })).toBe(1);
    expect(dau({ shape: "ground", reach: 60, angle: Math.PI })).toBe(1);
    const d = dung({ info: BOLT_INFO });
    d.layer.playBolt(bolt({ seg: { ...seg, angle: Math.PI } }));
    expect(d.sprites[0]!.last("scale")).toEqual([1, -1]);
  });

  it("tờ `dung` (#3332): không xoay, đánh sang trái thì lật ngang, dư ảnh đặt y như hình chính", () => {
    const info = { ...INFO, dung: true as const };
    for (const angle of [0, 2.4, Math.PI, -Math.PI / 2, Math.PI / 2, -0.7]) {
      const { layer, sprites } = dung({ info });
      layer.play(cast({ angle, ghosts: 2 }));
      const p = planHuCast({ info, shape: "cone", x: 300, y: 200, angle, range: 90, half: false })!;
      expect(sprites).toHaveLength(3);
      for (const s of sprites) {
        expect(s.last("rot"), `${angle}`).toEqual([0]);
        expect(s.last("pos"), `${angle}`).toEqual([p.x, p.y]);
        expect(s.last("origin")).toEqual([0.5, 0.5]);
        expect(s.last("scale"), `${angle}`).toEqual([
          Math.cos(angle) < -0.1 ? -p.scale : p.scale,
          p.scale,
        ]);
      }
    }
  });

  it("tờ `dung` đánh thẳng lên / xuống: giữ bên của lần dùng trước CỦA NGƯỜI ĐÓ; đổi bản đồ thì quên", () => {
    const { layer, sprites } = dung({ info: { ...INFO, dung: true } });
    const lat = (by: string, angle: number, over = {}) => {
      layer.play(cast({ by, angle, ...over }));
      const s = sprites.filter((x) => x.visible).at(-1)!;
      const x = s.last("scale")![0] as number;
      layer.update(1000 + DUR);
      return x < 0;
    };
    expect(lat("a", -Math.PI / 2)).toBe(false); // chưa biết: quay phải
    expect(lat("a", Math.PI)).toBe(true);
    expect(lat("b", -Math.PI / 2)).toBe(false); // người khác không bị lây
    for (const d of [-0.04, 0, 0.04]) expect(lat("a", -Math.PI / 2 + d), `${d}`).toBe(true);
    expect(lat("a", 0.3)).toBe(false);
    expect(lat("a", Math.PI / 2)).toBe(false);
    expect(lat("a", Math.PI)).toBe(true);
    layer.clear();
    expect(lat("a", Math.PI / 2)).toBe(false);
  });

  it("chiêu có hình là VẬT bên cạnh (lá, cánh tay) vẽ SAU người dùng, kể cả dư ảnh; áo giáp bọc thân vẫn ở trước", () => {
    expect([...HU_SAU_NGUOI].sort()).toEqual(["ngu_phong_quyet", "thai_hoa_bo_nguyen"]);
    for (const skill of HU_SAU_NGUOI) {
      expect(LEARNABLE_SKILLS.find((s) => s.id === skill)?.shape, skill).toBe("self");
      const d = dung();
      d.alive.add(`hu-${skill}`);
      expect(d.layer.play(cast({ skill, shape: "self", ghosts: 2 }))).toBe(true);
      expect(d.sprites.length).toBe(3);
      for (const s of d.sprites) expect(s.depth, skill).toBeLessThanOrEqual(200 - HU_SAU_NGUOI_LUI);
    }
    const g = dung();
    g.alive.add("hu-ban_thach_ho_the");
    g.layer.play(cast({ skill: "ban_thach_ho_the", shape: "self" }));
    expect(g.sprites[0]!.depth).toBe(201);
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

  it("giảm chuyển động (#3984): MỘT khung đứng yên ở giữa tờ, không dư ảnh, rõ nửa đầu rồi mờ tới hết; hết giờ thì trả về pool", () => {
    const { layer, sprites } = dung({ reduced: true });
    expect(layer.play(cast({ ghosts: 3 }))).toBe(true);
    expect(sprites).toHaveLength(1);
    const s = sprites[0]!;
    expect(s.visible).toBe(true);
    for (let t = 0; t < DUR; t += 20) {
      layer.update(1000 + t);
      expect(s.last("frame"), `t=${t}`).toEqual([huStill(INFO.frames)]);
      expect((s.last("alpha") as number[])[0], `t=${t}`).toBeCloseTo(huStillAlpha(t / DUR), 10);
    }
    layer.update(1000 + DUR);
    expect(layer.stats().active).toBe(0);
    expect(layer.stats().limited).toBe(0);
  });

  it("giảm chuyển động: tờ khai `yen` thì đứng ở khung đó, kể cả viền lót; không giảm thì vẫn chạy từ khung đầu", () => {
    const info = { ...INFO, yen: 4 };
    const { layer, sprites } = dung({ reduced: true, info, vien: () => 0x123456 });
    layer.play(cast());
    layer.update(1000 + DUR / 2);
    expect(sprites.length).toBeGreaterThan(1);
    for (const s of sprites) expect(s.last("frame") ?? s.last("tex")?.slice(1)).toEqual([4]);
    const chay = dung({ info });
    chay.layer.play(cast());
    chay.layer.update(1000);
    const s = chay.sprites[0]!;
    expect(s.last("frame") ?? s.last("tex")?.slice(1) ?? [0]).toEqual([0]);
  });

  it("giảm chuyển động: viền lót mờ cùng nhịp, không đậm hơn mức của nó", () => {
    const { layer, sprites } = dung({ reduced: true, vien: () => 0x123456 });
    layer.play(cast());
    expect(sprites.length).toBeGreaterThan(1);
    layer.update(1000 + DUR * 0.25);
    expect(sprites[0]!.last("alpha")).toEqual([HU_VIEN_ALPHA]);
    layer.update(1000 + DUR * 0.75);
    expect((sprites[0]!.last("alpha") as number[])[0]).toBeCloseTo(HU_VIEN_ALPHA / 2, 10);
  });

  it("giảm chuyển động: tờ chưa nạp thì xin tải như thường (lần sau có hình)", () => {
    const g = dung({ reduced: true, ready: false });
    expect(g.layer.play(cast())).toBe(false);
    expect(g.asked).toEqual([["a", HU_PRIO_OWN]]);
    expect(g.layer.stats()).toMatchObject({ limited: 0, notReady: 1, played: 0 });
  });

  it("`huStill` nằm trong tờ và không phải khung đầu / cuối khi tờ từ ba khung; `huStillAlpha` trong 0..1", () => {
    expect(huStill(1)).toBe(0);
    for (let n = 3; n <= 16; n++) {
      expect(huStill(n)).toBeGreaterThan(0);
      expect(huStill(n)).toBeLessThan(n - 1);
    }
    expect([-1, 0, 0.5, 0.75, 1, 2].map(huStillAlpha)).toEqual([1, 1, 1, 0.5, 0, 0]);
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

const BOLT_INFO: HuSheetInfo = {
  ...INFO,
  w: 120,
  h: 92,
  frames: 9,
  shape: "bolt",
  neo: [78, 42],
  pha: { bay: [0, 3], trung: [4, 8] },
};
const seg = { x: 100, y: 200, angle: 0, speed: 400, ms: 500 };
const bolt = (over: Record<string, unknown> = {}) => ({
  skill: "a",
  seg,
  mine: true,
  now: 1000,
  ...over,
});

describe("HuLayer.playBolt", () => {
  it("đặt sprite ở đầu đạn: gốc theo neo, xoay theo hướng bay, cỡ thật, độ sâu như đạn Graphics, ghim tờ suốt bay + trúng", () => {
    const { layer, sprites, pinned } = dung({ info: BOLT_INFO });
    expect(layer.playBolt(bolt({ seg: { ...seg, angle: 0.7 } }))).toBe(true);
    const plan = planHuBolt(BOLT_INFO, { ...seg, angle: 0.7 }, false)!;
    const st = huBoltAt(plan, 0, { phase: "fly", x: 0, y: 0, frame: 0 });
    const s = sprites[0]!;
    expect(s.last("pos")).toEqual([st.x, st.y]);
    expect(s.last("origin")).toEqual([plan.originX, plan.originY]);
    expect(s.last("rot")).toEqual([0.7]);
    expect(s.last("scale")).toEqual([1, 1]);
    expect(s.last("frame")).toEqual([0]);
    expect(s.depth).toBe(st.y - PBOLT_Y_OFFSET + HU_BOLT_DEPTH_OFFSET);
    expect(pinned).toEqual([["a", plan.totalMs + HU_PIN_MARGIN_MS]]);
  });

  it("bay rồi trúng: vị trí theo đường bay, khung bay lặp, tới cuối đoạn thì đứng ở điểm cuối phát khung trúng, hết thì thả sprite", () => {
    const { layer, sprites } = dung({ info: BOLT_INFO });
    layer.playBolt(bolt());
    const s = sprites[0]!;
    layer.update(1000 + 250);
    expect(s.last("pos")).toEqual([200, 190]);
    expect(s.last("frame")).toEqual([3]);
    layer.update(1000 + 320);
    expect(s.last("frame")).toEqual([0]); // lặp
    layer.update(1000 + 500 + HU_FRAME_MS * 2);
    expect(s.last("pos")).toEqual([300, 190]); // đứng ở điểm cuối
    expect(s.last("frame")).toEqual([6]);
    expect(layer.stats().active).toBe(1);
    layer.update(1000 + 500 + 5 * HU_FRAME_MS);
    expect(layer.stats()).toMatchObject({ active: 0, pooled: 1 });
  });

  it("tờ không có pha bay / trúng, hoặc đoạn hỏng: không phát (mã gọi giữ đạn Graphics), không tốn chỗ của cổng", () => {
    const g = dung(); // INFO không có pha
    expect(g.layer.playBolt(bolt())).toBe(false);
    expect(g.sprites).toHaveLength(0);
    const h = dung({ info: BOLT_INFO });
    expect(h.layer.playBolt(bolt({ seg: { ...seg, ms: 0 } }))).toBe(false);
    expect(h.layer.othersActive(1000)).toBe(0);
  });

  it("tờ chưa sẵn: không phát, xin nạp (của mình ưu tiên hơn); texture đã gỡ: không phát", () => {
    const g = dung({ ready: false, info: BOLT_INFO });
    expect(g.layer.playBolt(bolt())).toBe(false);
    expect(g.layer.playBolt(bolt({ mine: false, skill: "b" }))).toBe(false);
    expect(g.asked).toEqual([["a", HU_PRIO_OWN], ["b", HU_PRIO_OTHER]]); // prettier-ignore
    const h = dung({ info: BOLT_INFO });
    h.alive.delete("hu-a");
    expect(h.layer.playBolt(bolt())).toBe(false);
  });

  it("giảm chuyển động (#3984): đạn VẪN bay đúng đường nhưng đứng một khung; trúng thì một khung rồi mờ đi", () => {
    const g = dung({ info: BOLT_INFO, reduced: true });
    expect(g.layer.playBolt(bolt())).toBe(true);
    const plan = planHuBolt(BOLT_INFO, seg, false)!;
    const s = g.sprites[0]!;
    const st = { phase: "fly" as const, x: 0, y: 0, frame: 0 };
    for (let t = 0; t < plan.flyMs; t += 40) {
      g.layer.update(1000 + t);
      const o = huBoltAt(plan, t, { ...st });
      expect(s.last("pos"), `t=${t}`).toEqual([o.x, o.y]);
      expect(s.last("frame"), `t=${t}`).toEqual([plan.flyFrom]);
    }
    g.layer.update(1000 + plan.flyMs + plan.hitMs * 0.75);
    expect(s.last("frame")).toEqual([plan.hitFrom + huStill(plan.hitTo - plan.hitFrom + 1)]);
    expect((s.last("alpha") as number[])[0]).toBeCloseTo(0.5, 10);
    g.layer.update(1000 + plan.totalMs);
    expect(g.layer.stats().active).toBe(0);
  });

  it("bậc Thấp: của mình luôn phát, người khác tối đa HU_OTHERS_MAX.low", () => {
    const { layer } = dung({ info: BOLT_INFO, tier: "low" });
    for (let i = 0; i < HU_OTHERS_MAX.low; i++)
      expect(layer.playBolt(bolt({ mine: false })), `người ${i}`).toBe(true);
    expect(layer.playBolt(bolt({ mine: false }))).toBe(false);
    expect(layer.playBolt(bolt({ mine: true }))).toBe(true);
  });

  it("bậc Thấp (tờ nửa độ phân giải): phóng gấp đôi", () => {
    const { layer, sprites } = dung({ info: BOLT_INFO, half: true });
    layer.playBolt(bolt());
    expect(sprites[0]!.last("scale")).toEqual([2, 2]);
  });

  it("đạn sét (`dep`, `dung`): bay thì nhỏ và xoay theo hướng, tới lúc trúng thì cỡ thật và đứng thẳng", () => {
    const { layer, sprites } = dung({ info: { ...BOLT_INFO, dep: 0.6, dung: true } });
    layer.playBolt(bolt({ seg: { ...seg, angle: Math.PI } }));
    const s = sprites[0]!;
    expect(s.last("scale")).toEqual([0.6, -0.6]);
    layer.update(1000 + seg.ms - 1);
    expect([s.last("scale"), s.last("rot")]).toEqual([[0.6, -0.6], [Math.PI]]);
    layer.update(1000 + seg.ms + 1);
    expect([s.last("scale"), s.last("rot")]).toEqual([[1, 1], [0]]);
  });

  it("tia có `dep`: thu chiều dọc của tờ, chiều dài giữ nguyên", () => {
    const { layer, sprites } = dung({
      info: { ...BOLT_INFO, pha: undefined, shape: "line", dep: 0.5 },
    });
    expect(layer.play(cast({ shape: "line" }))).toBe(true);
    const [x, y] = sprites[0]!.last("scale") as [number, number];
    expect(y).toBeCloseTo(x / 2);
  });

  it("mất texture giữa chừng: thả sprite đạn ở lần cập nhật kế", () => {
    const { layer, alive } = dung({ info: BOLT_INFO });
    layer.playBolt(bolt());
    alive.delete("hu-a");
    layer.update(1010);
    expect(layer.stats()).toMatchObject({ active: 0, pooled: 1 });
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

  it("chỉ tải sẵn tối đa bằng sức chứa của kho ở bậc đó (Thấp: HU_STORE_CAP_BY_TIER.low tờ đầu tiên theo thứ tự gọi)", () => {
    const { layer, asked } = dung({ ready: false, tier: "low" });
    const n = HU_STORE_CAP_BY_TIER.low;
    for (const id of ["a", "b", "c", "d", "e"]) layer.prefetch(id, "cone");
    expect(asked.map((x) => x[0])).toEqual(["a", "b", "c", "d", "e"].slice(0, n));
    const mid = dung({ ready: false, tier: "mid" });
    for (const id of ["a", "b", "c", "d"]) mid.layer.prefetch(id, "cone");
    expect(mid.asked).toHaveLength(4);
  });

  it("hình chưa có hình HU (bolt đi đường riêng, vùng / bẫy / tượng / hào quang và xích đã tải sẵn: xem hu-layer-persist / hu-layer-chain.test.ts) thì không tải sẵn; giảm chuyển động vẫn tải sẵn (#3984)", () => {
    const g = dung({ ready: false });
    for (const shape of ["bolt", "lạ"]) g.layer.prefetch("a", shape);
    expect(g.asked).toEqual([]);
    const r = dung({ ready: false, reduced: true });
    r.layer.prefetch("a", "cone");
    expect(r.asked).toEqual([["a", HU_PRIO_OWN]]);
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

describe("dư ảnh của thang hào nhoáng (#2842)", () => {
  it("phát lại đúng các khung, trễ 1..n khung, mờ 0,33 / 0,24 / 0,15, nằm dưới hình chính rồi trả pool", () => {
    const { layer, sprites, pinned } = dung();
    layer.play(cast({ ghosts: 3 }));
    expect(sprites).toHaveLength(4);
    const main = sprites[3]!;
    const ghost = (i: number) => sprites[3 - i]!;
    expect([main.visible, main.depth, main.last("alpha")]).toEqual([true, 201, [1]]);
    for (let i = 1; i <= 3; i++) {
      expect(ghost(i).visible).toBe(false);
      expect(ghost(i).last("alpha")).toEqual([HU_GHOST_ALPHA[i - 1]]);
      expect(ghost(i).depth).toBeLessThan(main.depth);
      expect(ghost(i).last("pos")).toEqual(main.last("pos"));
    }
    expect(pinned).toEqual([["a", DUR + 3 * HU_FRAME_MS + HU_PIN_MARGIN_MS]]);
    layer.update(1000 + 2 * HU_FRAME_MS);
    expect(main.last("frame")).toEqual([2]);
    expect(ghost(1).visible && ghost(2).visible).toBe(true);
    expect(ghost(3).visible).toBe(false);
    expect(ghost(1).last("frame")).toEqual([1]);
    layer.update(1000 + DUR);
    expect(main.visible).toBe(false);
    expect(ghost(1).visible).toBe(true); // dư ảnh còn lại sau hình chính
    layer.update(1000 + DUR + 3 * HU_FRAME_MS);
    expect(layer.stats().active).toBe(0);
  });

  it("thiếu / âm thì không có; quá 3 kẹp còn 3", () => {
    for (const [ghosts, n] of [
      [undefined, 1],
      [-2, 1],
      [9, 4],
    ] as const) {
      const { layer, sprites } = dung();
      layer.play(cast({ ghosts }));
      expect(sprites).toHaveLength(n);
    }
  });
});

describe("viền tối cho chiêu nhạt trên nền trắng (#3919)", () => {
  it("chỉ chiêu trong danh sách và chỉ trên bản đồ nền trắng; id có thật", () => {
    const tam = JSON.parse(
      readFileSync(new URL("../../../public/assets/fx-hu/manifest.json", import.meta.url), "utf8"),
    ).sheets;
    for (const id of HU_CHIM_TUYET.keys()) expect(isHuImmediate(tam[id]?.shape), id).toBe(true);
    for (const id of NEN_TRANG) expect(getMap(id), id).toBeDefined();
    expect(mauVienChieu("lac_tuyet_phan_phi", "han_van")).toBe(0x14325a);
    expect(mauVienChieu("lac_tuyet_phan_phi", "lac_ha")).toBeUndefined();
    expect(mauVienChieu("kim_chung_trao", "han_van")).toBeUndefined();
  });
  it("hai bản sao tô màu lệch hai bên, dưới hình chính, chạy cùng khung; trả pool thì bỏ nhuộm", () => {
    const { layer, sprites } = dung({ vien: (s) => (s === "a" ? 0x123456 : undefined) });
    layer.play(cast());
    expect(sprites).toHaveLength(3);
    const [trai, phai, chinh] = sprites as [FakeSprite, FakeSprite, FakeSprite];
    const x = (s: FakeSprite) => s.last("pos")![0] as number;
    expect(x(trai)).toBeLessThan(x(chinh));
    expect(x(phai)).toBeGreaterThan(x(chinh));
    for (const s of [trai, phai]) {
      expect(s.last("tint")).toEqual([0x123456]);
      expect(s.last("scale")).toEqual(chinh.last("scale"));
      expect(s.last("rot")).toEqual(chinh.last("rot"));
      expect(s.depth).toBeLessThan(chinh.depth);
      expect(s.depth).toBeGreaterThan(chinh.depth - 0.01);
    }
    expect(chinh.count("tint")).toBe(0);
    layer.update(1000 + HU_FRAME_MS);
    for (const s of sprites) expect(s.last("frame")).toEqual([1]);
    layer.update(1000 + DUR);
    expect(layer.stats()).toMatchObject({ active: 0, pooled: 3, played: 1 });
    expect(trai.count("clearTint")).toBe(1);
    expect(phai.count("clearTint")).toBe(1);
  });
  it.each([0, Math.PI / 2, -Math.PI / 2, Math.PI])(
    "lệch theo hướng đánh %f: đánh lên, xuống vẫn đủ viền; nửa độ phân giải cũng lệch đúng bấy nhiêu",
    (angle) => {
      for (const half of [false, true]) {
        const { layer, sprites } = dung({ half, vien: () => 1 });
        layer.play(cast({ angle }));
        const [a, b, chinh] = sprites.map((s) => s.last("pos") as [number, number]);
        const px = Math.hypot(b![0] - chinh![0], b![1] - chinh![1]);
        const tiLe = planHuCast({ info: INFO, ...cast({ angle }), half: false })!.scale;
        expect(px).toBeCloseTo(tiLe);
        expect(b![0] - chinh![0]).toBeCloseTo(Math.cos(angle) * px);
        expect(b![1] - chinh![1]).toBeCloseTo(Math.sin(angle) * px);
        expect(a![0] + b![0]).toBeCloseTo(2 * chinh![0]);
        expect(a![1] + b![1]).toBeCloseTo(2 * chinh![1]);
      }
    },
  );
  it("chiêu khác không có bản sao", () => {
    const { layer, sprites } = dung({ vien: (s) => (s === "a" ? 0x123456 : undefined) });
    layer.play(cast({ skill: "b" }));
    expect(sprites).toHaveLength(1);
  });
});
