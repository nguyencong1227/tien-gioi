// `PersistLayer` khi vùng có sprite HU (#2869 L2b-3a): Graphics chỉ còn vòng biên đúng bán kính thật (không nền / sóng / cung quay / hoa văn trận), hình đầy đủ TRỞ LẠI nếu sprite bị thả giữa chừng;
// bẫy / tượng / hào quang không bị ảnh hưởng; vùng bị thay chỗ (vượt trần) hoặc hết hạn thì báo thả sprite. Cảnh / Graphics là đối tượng giả ghi lại lệnh vẽ.
import { describe, expect, it } from "vitest";
import { persistPlan, type PersistMsgClean } from "./persist-fx";
import { PERSIST_HU_RING_ALPHA, PERSIST_HU_RING_WIDTH, PersistLayer } from "./persist-layer";

interface Rec {
  lines: Array<{ width: number; alpha: number }>;
  fills: number;
  strokes: number;
  arcs: number;
  fillCircles: number;
  /** số lần `moveTo`: chỉ hoa văn trận (bản tự làm) gọi */
  paths: number;
}

function fakeGraphics(): { g: any; rec: Rec } {
  const rec: Rec = { lines: [], fills: 0, strokes: 0, arcs: 0, fillCircles: 0, paths: 0 };
  const g: any = {
    clear: () => {
      rec.lines = [];
      rec.fills = 0;
      rec.strokes = 0;
      rec.arcs = 0;
      rec.fillCircles = 0;
      rec.paths = 0;
      return g;
    },
    setVisible: () => g,
    setPosition: () => g,
    setDepth: () => g,
    setAlpha: () => g,
    lineStyle: (width: number, _c: number, alpha: number) => rec.lines.push({ width, alpha }),
    fillStyle: () => g,
    fillCircle: () => rec.fillCircles++,
    strokeCircle: () => rec.strokes++,
    beginPath: () => g,
    strokePath: () => g,
    arc: () => rec.arcs++,
    moveTo: () => rec.paths++,
    lineTo: () => g,
    closePath: () => g,
    fillPath: () => g,
    fillPoints: () => g,
    fillEllipse: () => g,
    fillRect: () => g,
    destroy: () => undefined,
  };
  return { g, rec };
}

function dung(deps: { huOn?: (id: number) => boolean; huDrop?: (id: number) => void } = {}) {
  const made: Array<{ g: any; rec: Rec }> = [];
  const scene = {
    add: {
      graphics: () => {
        const m = fakeGraphics();
        made.push(m);
        return m.g;
      },
    },
  };
  const layer = new PersistLayer(scene as never, {
    emitterBudget: () => 30,
    reduced: () => false,
    inView: () => true,
    anchor: () => null,
    tuLam: () => true,
    ...deps,
  });
  return { layer, made };
}

const msg = (over: Partial<PersistMsgClean> = {}): PersistMsgClean => ({
  kind: "zone",
  by: "ai-do",
  skill: "x",
  id: 1,
  x: 300,
  y: 200,
  r: 100,
  ms: 5000,
  ...over,
});
const plan = (over: Partial<PersistMsgClean> = {}, mine = true) =>
  persistPlan(msg(over), { element: "hoa" }, mine);

describe("PersistLayer: vùng có sprite HU", () => {
  it("vùng KHÔNG có sprite: hình đầy đủ như cũ (nền, viền, sóng, cung quay, hoa văn trận)", () => {
    const { layer, made } = dung({ huOn: () => false });
    layer.add(plan(), 0);
    layer.update(1000);
    const r = made[0]!.rec;
    expect(r.fillCircles).toBeGreaterThan(0);
    expect(r.arcs).toBeGreaterThan(0);
    expect(r.strokes).toBeGreaterThan(1);
    expect(r.paths).toBeGreaterThan(0); // hoa văn trận (bản tự làm đang bật ở dựng này)
  });

  it("vòng biên đủ thấy trên nền sáng: nét >= 2, độ đậm >= 0,4 (ngang vòng tầm của tượng)", () => {
    expect(PERSIST_HU_RING_WIDTH).toBeGreaterThanOrEqual(2);
    expect(PERSIST_HU_RING_ALPHA).toBeGreaterThanOrEqual(0.4);
  });

  it("vùng CÓ sprite: Graphics chỉ vẽ MỘT vòng biên mảnh đúng bán kính thật, mờ theo độ đục; không nền, không cung, không hoa văn", () => {
    const { layer, made } = dung({ huOn: (id) => id === 1 });
    layer.add(plan(), 0);
    layer.update(1000);
    const r = made[0]!.rec;
    expect(r.fillCircles).toBe(0);
    expect(r.arcs).toBe(0);
    expect(r.paths).toBe(0);
    expect(r.strokes).toBe(1);
    expect(r.lines).toEqual([{ width: PERSIST_HU_RING_WIDTH, alpha: PERSIST_HU_RING_ALPHA }]);
    layer.update(5000 - 175); // đang mờ dần (nửa PERSIST_FADE_OUT_MS)
    expect(made[0]!.rec.lines[0]!.alpha).toBeCloseTo(PERSIST_HU_RING_ALPHA * 0.5, 5);
  });

  it("sprite bị thả giữa chừng (`huOn` về false): hình đầy đủ trở lại ở khung kế", () => {
    let on = true;
    const { layer, made } = dung({ huOn: () => on });
    layer.add(plan(), 0);
    layer.update(1000);
    expect(made[0]!.rec.fillCircles).toBe(0);
    on = false;
    layer.update(1050);
    expect(made[0]!.rec.fillCircles).toBeGreaterThan(0);
  });

  it("hào quang KHÔNG đi theo đường vòng biên dù `huOn` luôn trả true (chưa có tờ HU)", () => {
    const { layer, made } = dung({ huOn: () => true });
    layer.add(plan({ kind: "aura" }), 0);
    layer.update(1000);
    const r = made[0]!.rec;
    expect(r.fillCircles + r.arcs).toBeGreaterThan(0);
  });

  it("BẪY có sprite: chỉ vòng biên (không nền, không thoi); bẫy nổ thì KHÔNG vẽ vòng nổ / chớp trắng của Graphics (cảnh nổ do sprite)", () => {
    const { layer, made } = dung({ huOn: () => true });
    layer.add(plan({ kind: "trap", ms: 8000 }), 0);
    layer.update(2000);
    const r = made[0]!.rec;
    expect(r.fillCircles).toBe(0);
    expect(r.strokes).toBe(1);
    expect(r.lines).toEqual([{ width: PERSIST_HU_RING_WIDTH, alpha: PERSIST_HU_RING_ALPHA }]);
    layer.endOne(1, "pop", 2000);
    layer.update(2100);
    expect(made[0]!.rec.fillCircles).toBe(0);
    expect(made[0]!.rec.strokes).toBeLessThanOrEqual(1);
  });

  it("BẪY không có sprite: nổ vẽ vòng nổ Graphics như cũ", () => {
    const { layer, made } = dung({ huOn: () => false });
    layer.add(plan({ kind: "trap", ms: 8000 }), 0);
    layer.update(2000);
    layer.endOne(1, "pop", 2000);
    layer.update(2100);
    expect(made[0]!.rec.strokes).toBeGreaterThan(0);
    expect(made[0]!.rec.fillCircles).toBeGreaterThan(0);
  });

  it("TƯỢNG có sprite: Graphics chỉ giữ vòng tầm đánh nét đứt (không cột, không quầng); không sprite thì vẽ đủ như cũ", () => {
    const on = dung({ huOn: () => true });
    on.layer.add(plan({ kind: "totem", ms: 6000, r: 220 }), 0);
    on.layer.update(1000);
    const off = dung({ huOn: () => false });
    off.layer.add(plan({ kind: "totem", ms: 6000, r: 220 }), 0);
    off.layer.update(1000);
    expect(on.made[0]!.rec.arcs).toBeGreaterThan(0); // vòng tầm đánh nét đứt còn
    expect(on.made[0]!.rec.arcs).toBe(off.made[0]!.rec.arcs);
    expect(on.made[0]!.rec.fillCircles).toBeLessThan(off.made[0]!.rec.fillCircles); // quầng + lõi sáng của cột bỏ
  });

  it("hết hạn / `fxEnd`: KHÔNG thả sprite (sprite tự hết theo đời của nó: bẫy nổ sống lâu hơn Graphics để phát đủ cảnh nổ)", () => {
    const dropped: number[] = [];
    const { layer } = dung({ huDrop: (id) => dropped.push(id) });
    layer.add(plan({ id: 5, ms: 1000 }), 0);
    layer.update(500);
    layer.update(1000);
    expect(dropped).toEqual([]);
    layer.add(plan({ id: 6, kind: "trap", ms: 5000 }), 2000);
    layer.endOne(6, "pop", 2500);
    layer.update(2000 + 500 + 300); // quá PERSIST_POP_MS: Graphics của bẫy đã gỡ
    expect(dropped).toEqual([]);
  });

  it("vượt trần chủ (`persistPerPlayerMax`): vùng cũ nhất bị thay, báo thả sprite CỦA CÁI BỊ THAY (không phải cái mới)", () => {
    const dropped: number[] = [];
    const { layer } = dung({ huDrop: (id) => dropped.push(id) });
    let id = 1;
    // đủ phần của một chủ rồi thêm một cái nữa; cái dựng sớm nhất (id 1) phải là cái bị thay
    for (let k = 0; k < 40 && dropped.length === 0; k++, id++) layer.add(plan({ id }), k * 10);
    expect(dropped).toEqual([1]);
    expect(dropped).not.toContain(id - 1);
  });

  it("`deps.huOn` / `huDrop` vắng (test cũ, cảnh không có HU): không ném", () => {
    const { layer } = dung();
    layer.add(plan({ ms: 100 }), 0);
    expect(() => layer.update(50)).not.toThrow();
    expect(() => layer.update(100)).not.toThrow();
  });
});
