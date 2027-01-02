import { BOLT_ART, ownBolt } from "../mon-fx/mon-fx-art";
import type { BoltSkin } from "../mon-fx/frames";
import { describe, expect, it } from "vitest";
import {
  TelegraphLayer,
  WARN_DEPTH,
  BOLT_DEPTH_OFFSET,
  BOLT_OUTLINE_COLOR,
  BOLT_OUTLINE_WIDTH,
  BURST_EDGE,
  OUTLINE_EDGE_ALPHA,
  OUTLINE_EDGE_EXTRA,
  WARN_LINE,
} from "./telegraph-layer";
import { WARN_FADE_MS, BOLT_FADE_MS, type BoltMsg, type WarnMsg } from "./telegraph";

/** Graphics giả: ghi lại trạng thái và số lệnh vẽ, dây chuyền như Phaser. */
class FakeG {
  x = 0;
  y = 0;
  depth = 0;
  alpha = 1;
  visible = true;
  destroyed = false;
  clears = 0;
  calls: string[] = [];
  /** Bán kính từng lần vẽ hình tròn (theo thứ tự lệnh), để kiểm sóng xung kích */
  radii: number[] = [];
  /** Độ đậm nét viền / màu tô gần nhất */
  fillAlphas: number[] = [];
  setPosition(x: number, y: number) {
    this.x = x;
    this.y = y;
    return this;
  }
  setDepth(d: number) {
    this.depth = d;
    return this;
  }
  setAlpha(a: number) {
    this.alpha = a;
    return this;
  }
  setVisible(v: boolean) {
    this.visible = v;
    return this;
  }
  clear() {
    this.clears++;
    this.calls.length = 0;
    this.radii.length = 0;
    this.fillAlphas.length = 0;
    this.lines.length = 0;
    return this;
  }
  fillStyle(_c?: number, a?: number) {
    this.fillAlphas.push(a ?? 1);
    return this;
  }
  lines: number[][] = [];
  lineStyle(w?: number, c?: number, a?: number) {
    this.lines.push([w ?? 0, c ?? 0, a ?? 1]);
    return this;
  }
  fillCircle(_x?: number, _y?: number, r?: number) {
    this.calls.push("fillCircle");
    this.radii.push(r ?? NaN);
    return this;
  }
  strokeCircle(_x?: number, _y?: number, r?: number) {
    this.calls.push("strokeCircle");
    this.radii.push(r ?? NaN);
    return this;
  }
  fillPoints(_p: unknown, _a?: boolean, _b?: boolean, n?: number) {
    this.calls.push(`fillPoints:${n}`);
    return this;
  }
  strokePoints(_p: unknown, _a?: boolean, _b?: boolean, n?: number) {
    this.calls.push(`strokePoints:${n}`);
    return this;
  }
  destroy() {
    this.destroyed = true;
  }
}

class FakeImg {
  x = 0;
  y = 0;
  depth = 0;
  alpha = 1;
  visible = false;
  rotation = 0;
  flipY = false;
  key = "";
  so?: number[];
  size = [0, 0];
  origin = [0, 0];
  destroyed = false;
  frame = { name: "0" };
  setTexture(k: string, f: number) {
    this.key = k;
    return this.setFrame(f);
  }
  setFrame(f: number) {
    this.frame = { name: String(f) };
    return this;
  }
  setOrigin(x: number, y: number) {
    this.origin = [x, y];
    return this;
  }
  setDisplaySize(w: number, h: number) {
    this.size = [w, h];
    return this;
  }
  setRotation(a: number) {
    this.rotation = a;
    return this;
  }
  setFlipY(v: boolean) {
    this.flipY = v;
    return this;
  }
  setVisible(v: boolean) {
    this.visible = v;
    return this;
  }
  setPosition(x: number, y: number) {
    this.x = x;
    this.y = y;
    return this;
  }
  setDepth(d: number) {
    this.depth = d;
    return this;
  }
  setAlpha(a: number) {
    this.alpha = a;
    return this;
  }
  destroy() {
    this.destroyed = true;
  }
}

function make(
  budget = 24,
  view = { value: true },
  isBlocked?: (x: number, y: number) => boolean,
  canopyDepth?: (x: number, y: number, r: number) => number | null,
  boltSkin?: (m: BoltMsg) => BoltSkin | null,
  art = false,
) {
  const me = { value: null as { x: number; y: number; r: number } | null };
  const dangers: number[] = [];
  const made: FakeG[] = [];
  const imgs: FakeImg[] = [];
  const scene = {
    add: {
      graphics: () => {
        const g = new FakeG();
        made.push(g);
        return g;
      },
      image: () => {
        const o = new FakeImg();
        imgs.push(o);
        return o;
      },
    },
  };
  const reduced = { value: false };
  const b = { value: budget };
  const layer = new TelegraphLayer(scene as never, {
    emitterBudget: () => b.value,
    reduced: () => reduced.value,
    inView: () => view.value,
    player: () => me.value,
    onDanger: () => void dangers.push(1),
    isBlocked,
    canopyDepth,
    boltSkin,
    warnImage: art ? () => scene.add.image() as never : undefined,
  });
  return { layer, made, imgs, budget: b, reduced, view, me, dangers };
}

const warn = (o: Partial<WarnMsg> = {}): WarnMsg =>
  ({ kind: "warn", shape: "circle", x: 100, y: 200, r: 60, ms: 800, ...o }) as WarnMsg;
const bolt = (o: Partial<BoltMsg> = {}): BoltMsg =>
  ({ kind: "bolt", x: 100, y: 200, angle: 0, speed: 300, range: 450, ...o }) as BoltMsg;

describe("hình báo trước BD (#2942)", () => {
  const art = (budget = 24, canopy?: () => number) =>
    make(budget, undefined, undefined, canopy, undefined, true);

  it("từ bậc Vừa: hình thay nét, đúng chỗ, đúng cỡ, dưới mọi thực thể; hết hạn thì về pool và dùng lại", () => {
    const { layer, made, imgs } = art(10);
    layer.warn(warn({ x: 321, y: 654, r: 90, ms: 1000 }), 0);
    layer.update(400);
    expect(imgs).toHaveLength(1);
    const o = imgs[0]!;
    expect(o).toMatchObject({ x: 321, y: 654, depth: WARN_DEPTH, visible: true, rotation: 0 });
    expect(o.size).toEqual([184, 184]);
    expect(o.origin).toEqual([0.5, 0.5]);
    expect(o.so!.slice(0, 8)).toEqual([90, 0, 0, 0, 0.4, 2, 0, 0]);
    expect([made[0]!.visible, made[0]!.calls]).toEqual([false, []]);
    layer.update(1000 + WARN_FADE_MS);
    expect([layer.stats().warns, o.visible]).toEqual([0, false]);
    layer.warn(warn({ shape: "line", r: 200, w: 60, angle: 0.5 }), 2000);
    expect(imgs).toHaveLength(1);
    expect(o).toMatchObject({ visible: true, rotation: 0.5 });
    expect(o.size).toEqual([264, 64]);
    expect(o.origin[0]).toBeCloseTo(32 / 264, 9);
    layer.clear();
    expect(o.visible).toBe(false);
    layer.destroy();
    expect(o.destroyed).toBe(true);
  });

  it("bậc Thấp, giảm chuyển động: vẽ bằng nét như cũ, không dựng hình", () => {
    const thap = art(4);
    thap.layer.warn(warn(), 0);
    const giam = art();
    giam.reduced.value = true;
    giam.layer.warn(warn(), 0);
    for (const t of [thap, giam]) {
      expect(t.imgs).toHaveLength(0);
      expect(t.made[0]!.visible).toBe(true);
      expect(t.made[0]!.calls).toContain("fillCircle");
    }
  });

  it("đứng trong vùng thì báo shader; viền trên tán cây vẫn vẽ; ngoài khung nhìn thì ẩn cả hai", () => {
    const { layer, imgs, made, me, dangers, view } = art(24, () => 9000);
    me.value = { x: 100, y: 200, r: 11 };
    layer.warn(warn(), 0);
    expect(imgs[0]!.so![7]).toBe(1);
    expect(dangers).toHaveLength(1);
    expect(made[1]).toMatchObject({ depth: 9000, visible: true });
    expect(made[1]!.calls).toContain("strokeCircle");
    view.value = false;
    layer.update(100);
    expect([imgs[0]!.visible, made[1]!.visible]).toEqual([false, false]);
  });

  it("vượt trần: tái dùng cả hình, không để hình cũ treo lại", () => {
    const { layer, imgs } = art(10); // trần 7
    for (let i = 0; i < 12; i++) layer.warn(warn({ x: i }), i);
    expect(imgs).toHaveLength(7);
    expect(imgs.map((o) => o.x).sort((a, b) => a - b)).toEqual([5, 6, 7, 8, 9, 10, 11]);
  });
});

describe("TelegraphLayer: vùng báo trước", () => {
  it("nhận tin hợp lệ: đặt đúng vị trí, nằm DƯỚI mọi thực thể (độ sâu âm), có vẽ", () => {
    const { layer, made } = make();
    expect(layer.warn(warn({ x: 321, y: 654 }), 1000)).toBe(true);
    expect(made).toHaveLength(1);
    expect(made[0]).toMatchObject({ x: 321, y: 654, depth: WARN_DEPTH, visible: true });
    expect(WARN_DEPTH).toBeLessThan(0);
    expect(layer.stats()).toMatchObject({ warns: 1, spawnedWarns: 1, drawnWarns: 0, rejected: 0 });
    layer.update(1000);
    expect(layer.stats().drawnWarns).toBe(1);
  });

  it("bù độ trễ (#873): rttMs rút ngắn thời gian đếm tới đầy (ms - clamp(RTT + 10, 0, min(250, 0,3 ms))); không truyền / null thì giữ nguyên", () => {
    const { layer } = make();
    layer.warn(warn({ ms: 1000 }), 0); // không bù
    layer.warn(warn({ ms: 1000 }), 0, null); // RTT chưa biết
    layer.warn(warn({ ms: 1000 }), 0, 160); // bù 170
    layer.warn(warn({ ms: 800 }), 0, 1000); // RTT hỏng: kẹp 30 % = 240
    layer.warn(warn({ ms: 1500 }), 0, 1000); // kẹp 250
    expect(layer.snapshot(0).warns.map((w) => w.ms)).toEqual([1000, 1000, 830, 560, 1250]);
  });

  it("bù độ trễ: vùng đầy (tiến độ 1) và hết sống đúng theo ms đã rút ngắn; cùng giờ nhận thì tiến độ nhanh hơn không bù", () => {
    const { layer } = make();
    layer.warn(warn({ ms: 1000 }), 0);
    layer.warn(warn({ ms: 1000 }), 0, 160); // ms hiệu dụng 830
    const at = (t: number) => layer.snapshot(t).warns.map((w) => w.progress);
    expect(at(415)[1]!).toBeCloseTo(0.5, 6); // một nửa của 830
    expect(at(415)[0]!).toBeCloseTo(0.415, 6);
    expect(at(830)[1]!).toBe(1);
    expect(at(829)[1]!).toBeLessThan(1);
    expect(at(830)[0]!).toBeCloseTo(0.83, 6);
    // hết ms + WARN_FADE_MS thì gỡ: cái có bù gỡ sớm hơn đúng độ bù
    layer.update(830 + WARN_FADE_MS + 1);
    expect(layer.stats().warns).toBe(1);
    layer.update(1000 + WARN_FADE_MS + 1);
    expect(layer.stats().warns).toBe(0);
  });

  it("bù độ trễ: tin hỏng vẫn bị từ chối, không vì rttMs mà lọt", () => {
    const { layer } = make();
    expect(layer.warn(warn({ ms: 0 }), 0, 100)).toBe(false);
    expect(layer.warn(warn({ ms: Number.NaN }), 0, 100)).toBe(false);
    expect(layer.warn(warn({ r: -5 }), 0, 100)).toBe(false);
    expect(layer.stats().rejected).toBe(3);
  });

  it("circle vẽ hình tròn; cone / line vẽ đa giác với đúng số đỉnh", () => {
    const { layer, made } = make(24); // bậc Cao: 12 đoạn cung
    layer.warn(warn({ shape: "circle" }), 0);
    layer.warn(warn({ shape: "cone", angle: 0, arc: 1 }), 0);
    layer.warn(warn({ shape: "line", angle: 0, w: 30 }), 0);
    layer.update(400);
    expect(made[0].calls).toEqual(["fillCircle", "strokeCircle", "strokeCircle"]);
    expect(made[1].calls).toEqual(["fillPoints:14", "strokePoints:14", "strokePoints:14"]); // tâm + 13 điểm cung
    expect(made[2].calls).toEqual(["fillPoints:14", "strokePoints:14", "strokePoints:14"]); // hai nửa cung đầu tròn (#3035)
  });

  it("viền có nét lót đỏ thẫm rộng hơn nằm DƯỚI nét sáng, để đọc được trên nền trắng (#3919); cả lúc mình đứng trong vùng", () => {
    for (const trong of [false, true]) {
      const { layer, made, me } = make(4); // bậc Thấp: vùng vẽ bằng nét
      me.value = trong ? { x: 100, y: 100, r: 11 } : null;
      layer.warn(warn({ x: 100, y: 100, ms: 1000 }), 0);
      layer.update(300);
      const [lot, sang] = made[0].lines;
      expect(lot![1]).toBe(BURST_EDGE);
      expect(lot![2]).toBeCloseTo(OUTLINE_EDGE_ALPHA);
      expect(sang![1]).toBe(trong ? 0xffffff : WARN_LINE);
      expect(lot![0]).toBe(sang![0]! + OUTLINE_EDGE_EXTRA);
    }
  });

  it("circle lúc đáp (ms, ms + WARN_FADE_MS): thêm chớp phủ vòng + vòng sóng hai lớp nở ra ngoài r; trước lúc đáp thì chưa có", () => {
    const { layer, made } = make();
    layer.warn(warn({ shape: "circle", r: 60, ms: 800 }), 0);
    layer.update(799);
    expect(made[0].calls).toEqual(["fillCircle", "strokeCircle", "strokeCircle"]); // đang gồng: chỉ vùng tô + viền (nét lót + nét sáng)
    layer.update(800 + 40);
    // vùng tô + viền cũ, rồi chớp, rồi hai nét của vòng sóng (nét thẫm ngoài + lõi sáng) cùng bán kính
    expect(made[0].calls).toEqual([
      "fillCircle",
      "strokeCircle",
      "strokeCircle",
      "fillCircle",
      "strokeCircle",
      "strokeCircle",
    ]);
    expect(made[0].radii[3]).toBe(60); // chớp đúng bằng vòng
    const r1 = made[0].radii[4];
    expect(r1).toBeGreaterThan(60); // vòng sóng đã nở ra ngoài viền
    expect(made[0].radii[5]).toBe(r1); // hai lớp trùng tâm, cùng bán kính
    layer.update(800 + 120);
    const r2 = made[0].radii[4];
    expect(r2).toBeGreaterThan(r1); // và tiếp tục nở
    expect(r2).toBeLessThanOrEqual(60 * 1.2 + 1e-9);
  });

  it("circle lúc đáp, giảm chuyển động: KHÔNG chớp, vòng sóng đứng đúng r (không nở)", () => {
    const { layer, made, reduced } = make();
    reduced.value = true;
    layer.warn(warn({ shape: "circle", r: 60, ms: 800 }), 0);
    layer.update(800 + 40);
    expect(made[0].calls).toEqual([
      "fillCircle",
      "strokeCircle",
      "strokeCircle",
      "strokeCircle",
      "strokeCircle",
    ]);
    expect(made[0].radii).toEqual([60, 60, 60, 60, 60]); // vùng tô (r * tiến độ 1) + hai nét viền + hai nét sóng, không nở
  });

  it("cone / line lúc đáp KHÔNG có sóng xung kích (chỉ circle)", () => {
    const { layer, made } = make(24);
    layer.warn(warn({ shape: "cone", angle: 0, arc: 1, ms: 800 }), 0);
    layer.warn(warn({ shape: "line", angle: 0, w: 30, ms: 800 }), 0);
    layer.update(800 + 40);
    expect(made[0].calls).toEqual(["fillPoints:14", "strokePoints:14", "strokePoints:14"]);
    expect(made[1].calls).toEqual(["fillPoints:14", "strokePoints:14", "strokePoints:14"]);
  });

  it("sóng xung kích dùng CHUNG Graphics của vùng báo (không tạo thêm đối tượng, không đổi số vùng đang sống)", () => {
    const { layer, made } = make();
    layer.warn(warn({ shape: "circle", ms: 800 }), 0);
    layer.update(800 + 40);
    expect(made).toHaveLength(1);
    expect(layer.stats()).toMatchObject({ warns: 1, graphics: 1 });
    layer.update(800 + WARN_FADE_MS);
    expect(layer.stats().warns).toBe(0); // hết sóng thì biến mất như cũ
  });

  it("bậc Thấp vẽ cung thô hơn bậc Cao", () => {
    const hi = make(24);
    const lo = make(4);
    hi.layer.warn(warn({ shape: "cone" }), 0);
    lo.layer.warn(warn({ shape: "cone" }), 0);
    hi.layer.update(100);
    lo.layer.update(100);
    const verts = (g: FakeG) => Number(g.calls[0].split(":")[1]);
    expect(verts(lo.made[0])).toBeLessThan(verts(hi.made[0]));
  });

  it("hết ms + WARN_FADE_MS thì biến mất và Graphics về pool (tái dùng, không tạo mới)", () => {
    const { layer, made } = make();
    layer.warn(warn({ ms: 500 }), 1000);
    layer.update(1000 + 500 + WARN_FADE_MS - 1);
    expect(layer.stats().warns).toBe(1);
    layer.update(1000 + 500 + WARN_FADE_MS);
    expect(layer.stats().warns).toBe(0);
    expect(made[0].visible).toBe(false);
    layer.warn(warn(), 5000);
    expect(made).toHaveLength(1); // dùng lại Graphics cũ
    expect(layer.stats().graphics).toBe(1);
  });

  it("tin hỏng bị bỏ và đếm, không ném lỗi, không tạo Graphics", () => {
    const { layer, made } = make();
    expect(layer.warn(warn({ r: NaN }), 0)).toBe(false);
    expect(layer.warn(warn({ shape: "x" as never }), 0)).toBe(false);
    expect(layer.warn(undefined as never, 0)).toBe(false);
    expect(made).toHaveLength(0);
    expect(layer.stats()).toMatchObject({ warns: 0, rejected: 3 });
  });

  it("vượt trần của bậc: KHÔNG bỏ tin mới, tái dùng cái sắp đáp nhất", () => {
    const { layer, made } = make(4); // Thấp: trần 4
    layer.warn(warn({ x: 1, ms: 3000 }), 0); // đáp lúc 3000
    layer.warn(warn({ x: 2, ms: 500 }), 0); // đáp lúc 500: sắp nhất
    layer.warn(warn({ x: 3, ms: 2000 }), 0);
    layer.warn(warn({ x: 4, ms: 1500 }), 0);
    expect(layer.stats()).toMatchObject({ warns: 4, recycledWarns: 0 });
    layer.warn(warn({ x: 99, ms: 800 }), 100);
    expect(layer.stats()).toMatchObject({ warns: 4, recycledWarns: 1, peakWarns: 4 });
    expect(made).toHaveLength(4); // không tạo thêm Graphics
    const xs = layer
      .snapshot(100)
      .warns.map((w) => w.x)
      .sort((a, b) => a - b);
    expect(xs).toEqual([1, 3, 4, 99]); // x = 2 (sắp đáp nhất) bị thay
  });

  it("ngoài khung nhìn: ẩn và không vẽ; vào lại khung thì vẽ lại", () => {
    const { layer, made, view } = make();
    layer.warn(warn(), 0);
    view.value = false;
    const clears = made[0].clears;
    layer.update(100);
    expect(made[0].visible).toBe(false);
    expect(made[0].clears).toBe(clears); // không tốn lệnh vẽ
    expect(layer.stats()).toMatchObject({ warns: 1, drawnWarns: 0 });
    view.value = true;
    layer.update(200);
    expect(made[0].visible).toBe(true);
    expect(layer.stats().drawnWarns).toBe(1);
  });

  it("snapshot: tiến độ tăng theo thời gian theo đồng hồ cảnh", () => {
    const { layer } = make();
    layer.warn(warn({ ms: 1000 }), 5000);
    expect(layer.snapshot(5000).warns[0].progress).toBe(0);
    expect(layer.snapshot(5500).warns[0].progress).toBeCloseTo(0.5);
    expect(layer.snapshot(7000).warns[0].progress).toBe(1);
  });
});

describe("TelegraphLayer: đạn", () => {
  it("vị trí đạn theo đồng hồ cảnh: speed px/giây theo hướng angle, dừng ở cuối tầm", () => {
    const { layer, made } = make();
    layer.bolt(bolt({ x: 100, y: 200, angle: 0, speed: 300, range: 450 }), 2000);
    expect(made[0]).toMatchObject({ x: 100, y: 200 });
    layer.update(2500); // 0,5 giây -> 150 px
    expect(made[0].x).toBeCloseTo(250);
    expect(made[0].y).toBeCloseTo(200);
    expect(made[0].depth).toBeCloseTo(200 + BOLT_DEPTH_OFFSET);
    layer.update(3500); // hết tầm (1500 ms) -> 450 px
    expect(made[0].x).toBeCloseTo(550);
    expect(layer.snapshot(2500).bolts[0].travelled).toBeCloseTo(150);
  });

  it("có bản đồ: đạn cắt tầm ở ô chặn (không bay xuyên tường), biến mất sớm hơn; không bản đồ thì bay hết tầm", () => {
    // tường từ x = 250 (đạn bắn từ x = 100, tầm 450, 300 px/s): chạm tường sau ~0,5 giây thay vì 1,5 giây
    const walled = make(24, { value: true }, (x) => x >= 250);
    walled.layer.bolt(bolt({ x: 100, y: 200, angle: 0, speed: 300, range: 450 }), 0);
    walled.layer.update(500); // hết thời gian bay tới tường (150 px / 300 px/s): đạn dừng ở tường, không phải ở 400 px
    expect(walled.made[0].x).toBeLessThanOrEqual(250);
    expect(walled.made[0].x).toBeGreaterThan(248.9);
    expect(walled.layer.snapshot(500).bolts[0].travelled).toBeLessThanOrEqual(150);
    walled.layer.update(500 + BOLT_FADE_MS + 5); // đã hết hạn theo tầm đã cắt
    expect(walled.layer.stats().bolts).toBe(0);

    const open = make(); // không `isBlocked`: như tin báo
    open.layer.bolt(bolt({ x: 100, y: 200, angle: 0, speed: 300, range: 450 }), 0);
    open.layer.update(1000);
    expect(open.made[0].x).toBeCloseTo(400);
    open.layer.update(500 + BOLT_FADE_MS + 5);
    expect(open.layer.stats().bolts).toBe(1); // còn bay (tầm 450 = 1500 ms)
  });

  it("bay hết tầm rồi mờ trong BOLT_FADE_MS và biến mất; Graphics về pool", () => {
    const { layer, made } = make();
    layer.bolt(bolt(), 0); // bay 1500 ms
    layer.update(1500 + BOLT_FADE_MS / 2);
    expect(layer.stats().bolts).toBe(1);
    expect(made[0].alpha).toBeCloseTo(0.5);
    layer.update(1500 + BOLT_FADE_MS);
    expect(layer.stats().bolts).toBe(0);
    expect(made[0].visible).toBe(false);
    layer.bolt(bolt(), 9000);
    expect(made).toHaveLength(1);
  });

  it("vượt trần: tái dùng viên bay lâu nhất, không tạo thêm Graphics", () => {
    const { layer, made } = make(4); // Thấp: trần 8 đạn
    for (let i = 0; i < 8; i++) layer.bolt(bolt({ x: i }), i * 10);
    expect(layer.stats()).toMatchObject({ bolts: 8, recycledBolts: 0 });
    layer.bolt(bolt({ x: 999 }), 100);
    expect(layer.stats()).toMatchObject({ bolts: 8, recycledBolts: 1, peakBolts: 8 });
    expect(made).toHaveLength(8);
    const xs = layer.snapshot(100).bolts.map((b) => Math.round(b.x - b.travelled));
    expect(xs).not.toContain(0); // viên đầu tiên (bắn lúc 0) bị thay
    expect(xs).toContain(999);
  });

  it("tin hỏng bị bỏ", () => {
    const { layer, made } = make();
    expect(layer.bolt(bolt({ speed: NaN }), 0)).toBe(false);
    expect(layer.bolt(bolt({ range: -1 }), 0)).toBe(false);
    expect(made).toHaveLength(0);
    expect(layer.stats().rejected).toBe(2);
  });

  it("bậc Thấp vẽ ít lệnh hơn bậc Cao (không quầng sáng, không vệt đuôi)", () => {
    const hi = make(24);
    const lo = make(4);
    for (const m of [hi, lo]) {
      m.layer.bolt(bolt({ speed: 100 }), 0);
      m.layer.update(1000); // đã bay 100 px: vệt đuôi có chỗ
    }
    const circles = (g: FakeG) => g.calls.filter((c) => c === "fillCircle").length;
    expect(circles(lo.made[0])).toBe(3); // viền tối + lõi + chấm trắng (bậc thấp vẫn có viền: đạn phải thấy rõ ở mọi bậc)
    expect(circles(hi.made[0])).toBeGreaterThan(circles(lo.made[0]));
  });

  it("mọi bậc đều vẽ VIỀN TỐI dưới lõi: viền lớn hơn lõi, lõi + viền không nhỏ hơn bán kính trúng của máy chủ", () => {
    // đọc bán kính các lệnh fillCircle theo thứ tự vẽ (bậc Thấp: không quầng, không vệt đuôi => viền, lõi, chấm trắng)
    expect(BOLT_OUTLINE_WIDTH).toBeGreaterThan(0);
    expect(BOLT_OUTLINE_COLOR).toBeLessThan(0x404040); // tối
    const radii: number[] = [];
    const lo = make(4);
    const g = lo.made;
    lo.layer.bolt(bolt({ speed: 100 }), 0);
    const orig = g[0].fillCircle.bind(g[0]);
    g[0].fillCircle = ((_x: number, _y: number, r?: number) => {
      radii.push(r as number);
      return orig();
    }) as never;
    lo.layer.update(500);
    expect(radii).toHaveLength(3);
    expect(radii[0]).toBeGreaterThan(radii[1]); // viền > lõi
    expect(radii[0]).toBeGreaterThanOrEqual(5.5); // ~ BOLT_RADIUS (6) của máy chủ
  });

  it("ngoài khung nhìn: ẩn, không vẽ", () => {
    const { layer, made, view } = make();
    view.value = false;
    layer.bolt(bolt(), 0);
    expect(made[0].visible).toBe(false);
    expect(layer.stats().drawnBolts).toBe(0);
  });
});

describe("TelegraphLayer: dọn", () => {
  it("clear trả hết về pool và ẩn; dùng lại không tạo Graphics mới", () => {
    const { layer, made } = make();
    layer.warn(warn(), 0);
    layer.bolt(bolt(), 0);
    layer.clear();
    expect(layer.stats()).toMatchObject({ warns: 0, bolts: 0 });
    expect(made.every((g) => !g.visible)).toBe(true);
    layer.warn(warn(), 0);
    layer.bolt(bolt(), 0);
    expect(made).toHaveLength(2);
  });

  it("destroy huỷ mọi Graphics", () => {
    const { layer, made } = make();
    layer.warn(warn(), 0);
    layer.bolt(bolt(), 0);
    layer.destroy();
    expect(made.every((g) => g.destroyed)).toBe(true);
    expect(layer.stats()).toMatchObject({ warns: 0, bolts: 0 });
  });

  it("không rò: 500 vòng bắn / hết hạn chỉ dùng tối đa số Graphics bằng đỉnh đồng thời", () => {
    const { layer, made } = make(24);
    let now = 0;
    for (let i = 0; i < 500; i++) {
      layer.warn(warn({ ms: 200 }), now);
      layer.bolt(bolt({ speed: 1000, range: 100 }), now);
      now += 50;
      layer.update(now);
    }
    const s = layer.stats();
    expect(made.length).toBe(s.graphics);
    expect(s.graphics).toBeLessThanOrEqual(s.peakWarns + s.peakBolts);
    expect(s.graphics).toBeLessThan(20);
  });
});

describe("TelegraphLayer: báo động khi mình đứng trong vùng", () => {
  it("vào vùng thì báo MỘT lần (không lặp mỗi khung), snapshot đánh dấu danger", () => {
    const { layer, me, dangers } = make();
    me.value = { x: 100, y: 200, r: 14 };
    layer.warn(warn({ shape: "circle", x: 100, y: 200, r: 60, ms: 800 }), 0);
    layer.update(100);
    layer.update(150);
    layer.update(200);
    expect(dangers).toHaveLength(1);
    expect(layer.stats().dangerAlerts).toBe(1);
    expect(layer.snapshot(200).warns[0].danger).toBe(true);
  });

  it("ngoài vùng: không báo, danger false; bước vào giữa chừng thì báo lúc đó; bước ra thì danger tắt nhưng không báo lại khi vào lần nữa", () => {
    const { layer, me, dangers } = make();
    me.value = { x: 1000, y: 1000, r: 14 };
    layer.warn(warn({ shape: "circle", x: 100, y: 200, r: 60, ms: 800 }), 0);
    layer.update(100);
    expect(dangers).toHaveLength(0);
    expect(layer.snapshot(100).warns[0].danger).toBe(false);
    me.value = { x: 110, y: 200, r: 14 };
    layer.update(300);
    expect(dangers).toHaveLength(1);
    me.value = { x: 1000, y: 1000, r: 14 };
    layer.update(400);
    expect(layer.snapshot(400).warns[0].danger).toBe(false);
    me.value = { x: 110, y: 200, r: 14 };
    layer.update(500);
    expect(dangers).toHaveLength(1); // đã báo cho vùng này rồi
  });

  it("đòn đã đáp (hết ms) thì KHÔNG báo nữa: lúc đó vô nghĩa", () => {
    const { layer, me, dangers } = make();
    me.value = { x: 1000, y: 1000, r: 14 };
    layer.warn(warn({ shape: "circle", x: 100, y: 200, r: 60, ms: 500 }), 0);
    layer.update(100);
    me.value = { x: 100, y: 200, r: 14 };
    layer.update(520); // trong khoảng mờ sau ms
    expect(dangers).toHaveLength(0);
    expect(layer.snapshot(520).warns[0].danger).toBe(false);
  });

  it("mỗi vùng báo một lần: hai vùng bao lấy mình thì hai lần; vùng mới tái dùng Graphics báo lại từ đầu", () => {
    const { layer, me, dangers } = make(4); // trần 4 vùng
    me.value = { x: 100, y: 200, r: 14 };
    layer.warn(warn({ x: 100, y: 200, r: 60, ms: 3000 }), 0);
    layer.warn(warn({ x: 110, y: 200, r: 60, ms: 3000 }), 0);
    layer.update(50);
    expect(dangers).toHaveLength(2);
    for (let i = 0; i < 4; i++) layer.warn(warn({ x: 105, y: 200, r: 60, ms: 3000 }), 60 + i);
    layer.update(100);
    expect(dangers).toHaveLength(6); // 2 vùng đầu + 4 vùng mới (hai trong số đó TÁI DÙNG Graphics của vùng cũ) đều báo
    expect(layer.stats().dangerAlerts).toBe(dangers.length);
  });

  it("không có người chơi (null) hoặc ngoài khung nhìn: không báo", () => {
    const { layer, me, dangers, view } = make();
    layer.warn(warn({ x: 100, y: 200, r: 60 }), 0);
    layer.update(100); // me null
    expect(dangers).toHaveLength(0);
    me.value = { x: 100, y: 200, r: 14 };
    view.value = false;
    layer.update(200); // không vẽ nên không đánh giá
    expect(dangers).toHaveLength(0);
  });
});

describe("Viền trên tán cây (#2777)", () => {
  const cay = (cao: { value: number | null }) => {
    const hoi: number[][] = [];
    const o = make(24, { value: true }, undefined, (x, y, r) => (hoi.push([x, y, r]), cao.value));
    return { ...o, hoi };
  };

  it("có cây phủ: thêm MỘT nét viền ở độ sâu tán cây, cùng chỗ, không tô, mảnh hơn viền gốc", () => {
    const { layer, made, hoi } = cay({ value: 999 });
    layer.warn(warn({ x: 321, y: 654, r: 60 }), 0);
    layer.update(400);
    expect(hoi).toEqual([[321, 654, 60]]);
    expect(made).toHaveLength(2);
    const [duoi, tren] = made;
    expect(duoi).toMatchObject({ depth: WARN_DEPTH });
    expect(duoi.calls).toContain("fillCircle");
    expect(tren).toMatchObject({ x: 321, y: 654, depth: 999, visible: true });
    expect(tren.calls).toEqual(["strokeCircle"]);
    expect(tren.radii).toEqual([60]);
    expect(tren.lines).toHaveLength(1);
    expect(tren.lines[0][0]).toBeLessThan(duoi.lines[0][0]);
    expect(tren.lines[0][2]).toBeLessThan(duoi.lines[0][2]);
    expect(tren.lines[0][2]).toBeGreaterThan(0);
  });

  it("vành khuyên viền cả mép trong; quạt / thẳng viền đa giác", () => {
    const { layer, made } = cay({ value: 9 });
    layer.warn(warn({ r: 60, r0: 30 }), 0);
    layer.warn(warn({ shape: "cone", angle: 0, arc: 1 }), 0);
    layer.warn(warn({ shape: "line", angle: 0, w: 20 }), 0);
    expect(made[1].radii).toEqual([60, 30]);
    for (const i of [3, 5]) {
      expect(made[i].calls).toHaveLength(1);
      expect(made[i].calls[0]).toMatch(/^strokePoints:/);
    }
  });

  it("chỗ trống không tạo thêm hình nào", () => {
    const { layer, made } = cay({ value: null });
    layer.warn(warn(), 0);
    layer.update(100);
    expect(made).toHaveLength(1);
  });

  it("mình đứng trong vùng: viền trên tán cũng trắng", () => {
    const { layer, made, me } = cay({ value: 9 });
    layer.warn(warn(), 0);
    expect(made[1].lines[0][1]).not.toBe(0xffffff);
    me.value = { x: 100, y: 200, r: 11 };
    layer.update(100);
    expect(made[1].lines[0][1]).toBe(0xffffff);
  });

  it("mờ dần rồi tắt cùng cảnh báo gốc; ra khỏi khung nhìn và `clear` cũng tắt", () => {
    const { layer, made, view } = cay({ value: 9 });
    layer.warn(warn({ ms: 800 }), 0);
    layer.update(799);
    const ro = made[1].lines[0][2];
    layer.update(800 + WARN_FADE_MS - 5);
    expect(made[1].lines[0][2]).toBeLessThan(ro / 2);
    layer.update(800 + WARN_FADE_MS + 1);
    expect(made.map((g) => g.visible)).toEqual([false, false]);
    layer.warn(warn(), 2000);
    view.value = false;
    layer.update(2010);
    expect(made.map((g) => g.visible)).toEqual([false, false]);
    view.value = true;
    layer.update(2020);
    expect(made.map((g) => g.visible)).toEqual([true, true]);
    layer.clear();
    expect(made.map((g) => g.visible)).toEqual([false, false]);
  });

  it("dùng lại Graphics: nhiều đợt và cả khi vượt trần đều không tạo thêm, không sót viền cũ", () => {
    const cao = { value: 9 as number | null };
    const { layer, made } = cay(cao);
    for (let k = 0; k < 5; k++) {
      layer.warn(warn({ ms: 300 }), k * 1000);
      for (let t = 0; t < 600; t += 50) layer.update(k * 1000 + t);
    }
    expect(made).toHaveLength(2);
    for (let i = 0; i < 80; i++) layer.warn(warn({ ms: 800 }), 9000 + i);
    const song = layer.stats().warns;
    expect(song).toBeLessThan(80); // đã vượt trần
    expect(made).toHaveLength(song * 2);
    cao.value = null; // các vùng mới ở chỗ trống thay hết vùng cũ: không viền nào còn hiện trên cây
    for (let i = 0; i < song; i++) layer.warn(warn({ ms: 5000 }), 9100 + i);
    expect(made.filter((g) => g.visible && g.depth === 9)).toHaveLength(0);
  });
});

describe("TelegraphLayer: đạn có hình nhiều khung (#2942)", () => {
  const theoHe: BoltSkin = { fly: "mf:dq-04", hit: "mf:dq-04-trung", art: BOLT_ART };
  const ran = ownBolt("thanh_lan_xa")!;
  const rieng: BoltSkin = { fly: ran.fly.key, hit: ran.hit.key, art: ran.art };
  const skin = (m: BoltMsg) => (m.by === "ran" ? rieng : m.element === "hoa" ? theoHe : null);
  const co = (o: { blocked?: (x: number, y: number) => boolean } = {}) =>
    make(24, { value: true }, o.blocked, undefined, skin);

  it("hệ có hình: bay đúng chỗ như đạn cũ, đổi khung, không vẽ nét; hệ khác vẫn vẽ nét", () => {
    const { layer, made, imgs } = co();
    layer.bolt(bolt({ element: "hoa" }), 0);
    layer.update(500);
    expect(imgs[0]).toMatchObject({ x: 250, y: 200, visible: true, key: "mf:dq-04", alpha: 1 });
    expect(layer.snapshot(500).bolts[0]).toMatchObject({ x: 250, frame: 0, visible: true });
    layer.update(560);
    expect(layer.snapshot(560).bolts[0]!.frame).toBe(1);
    expect(made[0]).toMatchObject({ visible: false, calls: [] });
    layer.bolt(bolt({ element: "am" }), 560);
    expect(imgs).toHaveLength(1);
    expect(layer.snapshot(560).bolts[1]!.frame).toBeNull();
  });

  it("máy chủ báo trúng người ở gần: đạn dừng và vỡ tại chỗ rồi biến mất; ở xa thì bay tiếp", () => {
    const { layer, imgs } = co();
    layer.bolt(bolt({ element: "hoa" }), 0);
    layer.boltHit(400, 200, 500);
    layer.update(510);
    expect(imgs[0]!.frame.name).toBe("0");
    layer.boltHit(262, 206, 510);
    layer.update(520);
    expect(imgs[0]).toMatchObject({ x: 253, key: "mf:dq-04-trung", frame: { name: "0" } });
    layer.update(700);
    expect([imgs[0]!.x, imgs[0]!.frame.name]).toEqual([253, "4"]);
    layer.update(869);
    expect(layer.stats().bolts).toBe(1);
    layer.update(870);
    expect([layer.stats().bolts, imgs[0]!.visible]).toEqual([0, false]);
  });

  it("đạn riêng của loài: ra khỏi miệng mới hiện; trúng thì đổi tờ, nằm yên ở chân người trúng, không quay", () => {
    const { layer, imgs } = co();
    layer.bolt(bolt({ by: "ran", element: "thuy", angle: Math.PI }), 0);
    layer.update(40); // mới bay 12 px
    expect(imgs[0]!.visible).toBe(false);
    layer.update(60);
    expect(imgs[0]).toMatchObject({ visible: true, key: "mf:dq-09-bay", rotation: Math.PI });
    expect(imgs[0]).toMatchObject({ flipY: true, origin: [41 / 52, 0.5], frame: { name: "1" } });
    layer.boltHit(70, 210, 120); // đạn ở (64, 200)
    layer.update(330);
    expect(imgs[0]).toMatchObject({ x: 70, y: 210, key: "mf:dq-09-trung", rotation: 0 });
    expect(imgs[0]).toMatchObject({ flipY: false, origin: [0.5, 21 / 34], frame: { name: "3" } });
    layer.update(120 + 629);
    expect(layer.stats().bolts).toBe(1);
    layer.update(120 + 630);
    expect(layer.stats().bolts).toBe(0);
    // ảnh về pool rồi mặc lại đúng hình theo hệ
    layer.bolt(bolt({ element: "hoa" }), 800);
    expect(imgs).toHaveLength(1);
    expect(imgs[0]).toMatchObject({ key: "mf:dq-04", origin: [40 / 64, 0.5], x: 100, y: 200 });
  });

  it("đạn riêng chạm tường: vỡ ngay chân tường bằng tờ vỡ", () => {
    const t = co({ blocked: (x) => x >= 250 });
    t.layer.bolt(bolt({ by: "ran" }), 0);
    t.layer.update(560);
    expect(t.imgs[0]!.key).toBe("mf:dq-09-trung");
    expect([t.imgs[0]!.y, t.imgs[0]!.x <= 250]).toEqual([200, true]);
  });

  it("nhiều đạn: chỉ viên gần người trúng nhất vỡ", () => {
    const { layer, imgs } = co();
    for (const y of [170, 202, 225]) layer.bolt(bolt({ element: "hoa", y }), 0);
    layer.boltHit(250, 200, 500);
    layer.update(500);
    expect(imgs.map((i) => i.key.endsWith("-trung"))).toEqual([false, true, false]);
  });

  it("chạm tường thì vỡ ở chân tường; hết tầm giữa trời thì chỉ mờ đi", () => {
    const t = co({ blocked: (x) => x >= 250 });
    t.layer.bolt(bolt({ element: "hoa" }), 0);
    t.layer.update(560);
    expect(t.imgs[0]!.key).toBe("mf:dq-04-trung");
    expect(t.imgs[0]!.x).toBeLessThanOrEqual(250);
    const h = co();
    h.layer.bolt(bolt({ element: "hoa" }), 0);
    h.layer.update(1530);
    expect(h.imgs[0]!.key).toBe("mf:dq-04");
    expect(h.imgs[0]!.alpha).toBeLessThan(1);
  });

  it("giảm chuyển động: đạn vẫn bay nhưng không đổi khung, trúng thì tắt ngay", () => {
    const { layer, imgs, reduced } = co();
    reduced.value = true;
    layer.bolt(bolt({ element: "hoa" }), 0);
    layer.update(560);
    expect([imgs[0]!.x, imgs[0]!.frame.name]).toEqual([268, "0"]);
    layer.boltHit(268, 200, 560);
    layer.update(561);
    expect(layer.stats().bolts).toBe(0);
  });

  it("bay sang trái thì lật dọc; dọn cảnh và vượt trần đều trả ảnh về pool, huỷ lớp thì huỷ ảnh", () => {
    const { layer, imgs, budget } = co();
    layer.bolt(bolt({ element: "hoa", angle: Math.PI }), 0);
    expect(imgs[0]).toMatchObject({ flipY: true, rotation: Math.PI });
    layer.clear();
    expect(imgs[0]!.visible).toBe(false);
    budget.value = 8;
    for (let i = 0; i < 12; i++) layer.bolt(bolt({ element: "hoa" }), i);
    expect(imgs).toHaveLength(8);
    layer.destroy();
    expect(imgs.every((i) => i.destroyed)).toBe(true);
  });

  it("tờ đạn có neo không nằm giữa ô: bay sang trái là ảnh gương đúng của bay sang phải, không bị dời dọc", () => {
    const soi = ownBolt("hac_phong_lang")!;
    const { h, ay } = soi.art.fly;
    expect(ay * 2).not.toBe(h);
    const tam = (angle: number) => {
      const mac = { fly: soi.fly.key, hit: soi.hit.key, art: soi.art };
      const { layer, imgs } = make(24, { value: true }, undefined, undefined, () => mac);
      layer.bolt(bolt({ angle }), 0);
      // Phaser lật TRONG ô: hàng `ay` của tờ hiện ở hàng `h - ay`; lệch bao nhiêu so với đường bay?
      const { flipY, origin } = imgs[0]!;
      return [flipY, (flipY ? h - ay : ay) - origin[1]! * h];
    };
    expect(tam(0)).toEqual([false, 0]);
    expect(tam(Math.PI)).toEqual([true, 0]);
  });

  it("gỡ tờ giữa chừng (xuống bậc Thấp): đạn bay tiếp bằng nét, đạn đang vỡ thì bỏ, vùng báo trước còn nguyên", () => {
    const { layer, imgs, made } = co();
    layer.warn(warn(), 0);
    layer.bolt(bolt({ element: "hoa", y: 100 }), 0);
    layer.bolt(bolt({ element: "hoa" }), 0);
    layer.boltHit(250, 200, 500);
    layer.dropSkins();
    layer.update(510);
    expect(layer.stats()).toMatchObject({ warns: 1, bolts: 1 });
    expect(imgs.every((i) => !i.visible)).toBe(true);
    expect(layer.snapshot(510).bolts[0]).toMatchObject({ y: 100, frame: null, visible: true });
    expect(made.some((g) => g.visible && g.x === 253 && g.calls.length > 0)).toBe(true);
  });
});
