// `HuLayer.playChain` (#2869 L2b-3c): một sprite mỗi đoạn, đoạn nảy sau ẨN tới giờ của nó rồi phát một lần, cả chuỗi tính MỘT hình trong cổng của người khác, giảm chuyển động / chưa nạp thì không phát,
// mất texture giữa chừng thì thả cả đoạn đang chờ, tải sẵn tờ xích. Cảnh / sprite / kho texture là đối tượng giả.
import { describe, expect, it } from "vitest";
import { CHAIN_SEG_MS } from "./ct2-fx";
import { HU_FRAME_MS, HU_OTHERS_MAX } from "./hu-fx";
import { HU_PIN_MARGIN_MS, HuLayer, huStill } from "./hu-layer";
import { planHuChain } from "./hu-chain";
import { HU_PRIO_OTHER, HU_PRIO_OWN, type HuSheetInfo } from "./hu-store";
import type { HuTex } from "./hu-textures";

const CHAIN: HuSheetInfo = {
  ma: "HU-51",
  w: 268,
  h: 116,
  frames: 7,
  shape: "chain",
  element: "loi",
  neo: [6, 60],
};

class FakeSprite {
  texture = { key: "" };
  visible = true;
  active = true;
  depth = NaN;
  frame = NaN;
  scale: [number, number] = [NaN, NaN];
  rot = NaN;
  pos: [number, number] = [NaN, NaN];
  origin: [number, number] = [NaN, NaN];
  destroyed = false;
  constructor(key: string) {
    this.texture.key = key;
  }
  setPosition(x: number, y: number) { this.pos = [x, y]; return this; } // prettier-ignore
  setOrigin(x: number, y: number) { this.origin = [x, y]; return this; } // prettier-ignore
  setRotation(r: number) { this.rot = r; return this; } // prettier-ignore
  setScale(x: number, y: number = x) { this.scale = [x, y]; return this; } // prettier-ignore
  setDepth(d: number) { this.depth = d; return this; } // prettier-ignore
  setAlpha() { return this; } // prettier-ignore
  setVisible(v: boolean) { this.visible = v; return this; } // prettier-ignore
  setActive(v: boolean) { this.active = v; return this; } // prettier-ignore
  setFrame(f: number) { this.frame = f; return this; } // prettier-ignore
  setTexture(k: string) { this.texture.key = k; return this; } // prettier-ignore
  destroy() { this.destroyed = true; } // prettier-ignore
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
  const alive = new Set<string>(["hu-a", "hu-a-h"]);
  const ready = over.ready ?? true;
  const tex = (id: string): HuTex => ({ id, key: over.half ? `hu-${id}-h` : `hu-${id}`, info: CHAIN, half: !!over.half, frameW: CHAIN.w, frameH: CHAIN.h }); // prettier-ignore
  const textures = {
    get: (id: string) => (ready ? tex(id) : undefined),
    request: (id: string, prio: number) => { asked.push([id, prio]); }, // prettier-ignore
    pin: (id: string, ms: number) => { pinned.push([id, ms]); }, // prettier-ignore
  };
  const layer = new HuLayer(scene as never, {
    textures: textures as never,
    tier: () => over.tier ?? "mid",
    reduced: () => over.reduced ?? false,
    alive: (k) => alive.has(k),
  });
  return { layer, sprites, asked, pinned, alive };
}

const PTS = [
  { x: 100, y: 200 },
  { x: 230, y: 200 },
  { x: 300, y: 260 },
  { x: 380, y: 240 },
];
const chain = (over: Record<string, unknown> = {}) => ({
  skill: "a",
  pts: PTS,
  mine: true,
  now: 1000,
  ...over,
});

describe("HuLayer.playChain", () => {
  it("một sprite MỖI đoạn theo đúng kế hoạch; chỉ đoạn đầu hiện ngay, các đoạn nảy sau ẩn chờ; ghim tờ suốt cả chuỗi", () => {
    const { layer, sprites, pinned } = dung();
    expect(layer.playChain(chain())).toBe(true);
    const plan = planHuChain({ info: CHAIN, pts: PTS, half: false })!;
    expect(sprites).toHaveLength(3);
    sprites.forEach((s, i) => {
      const g = plan.segs[i]!;
      expect(s.pos).toEqual([g.x, g.y]);
      expect(s.rot).toBe(g.rotation);
      expect(s.scale).toEqual([g.scaleX, g.scaleY]);
      expect(s.depth).toBe(g.depth);
      expect(s.origin).toEqual([plan.originX, plan.originY]);
      expect(s.frame).toBe(0);
      expect(s.visible, `đoạn ${i}`).toBe(i === 0);
    });
    expect(pinned).toEqual([["a", plan.totalMs + HU_PIN_MARGIN_MS]]);
    expect(layer.stats().played).toBe(1); // cả chuỗi MỘT hình
    expect(layer.stats().active).toBe(3);
  });

  it("đoạn `i` hiện đúng ở `i * CHAIN_SEG_MS`, rồi phát khung 0..6 MỘT lần và thả về pool", () => {
    const { layer, sprites } = dung();
    layer.playChain(chain());
    layer.update(1000 + CHAIN_SEG_MS - 1);
    expect(sprites[1]!.visible).toBe(false);
    layer.update(1000 + CHAIN_SEG_MS);
    expect(sprites[1]!.visible).toBe(true);
    expect(sprites[1]!.frame).toBe(0);
    expect(sprites[2]!.visible).toBe(false);
    layer.update(1000 + 2 * HU_FRAME_MS);
    expect(sprites[0]!.frame).toBe(2);
    expect(sprites[2]!.visible).toBe(true);
    layer.update(1000 + 7 * HU_FRAME_MS); // đoạn 0 hết
    expect(sprites[0]!.visible).toBe(false);
    expect(layer.stats().active).toBe(2);
    layer.update(1000 + 2 * CHAIN_SEG_MS + 7 * HU_FRAME_MS); // hết cả chuỗi
    expect(layer.stats().active).toBe(0);
    expect(layer.stats().pooled).toBe(3);
  });

  it("bậc Thấp: phóng gấp đôi", () => {
    const f = dung();
    f.layer.playChain(chain());
    const h = dung({ half: true });
    h.layer.playChain(chain());
    expect(h.sprites[0]!.scale[0]).toBeCloseTo(f.sprites[0]!.scale[0] * 2, 10);
    expect(h.sprites[0]!.scale[1]).toBeCloseTo(f.sprites[0]!.scale[1] * 2, 10);
  });

  it("giảm chuyển động (#3984): mỗi đoạn một khung đứng yên, vẫn nảy lần lượt, hết giờ thì trả hết", () => {
    const { layer, sprites } = dung({ reduced: true });
    expect(layer.playChain(chain())).toBe(true);
    const plan = planHuChain({ info: CHAIN, pts: PTS, half: false })!;
    const thay = new Set<number>();
    for (let t = 0; t < plan.totalMs; t += 16) {
      layer.update(1000 + t);
      plan.segs.forEach((g, i) => {
        if (t < g.delayMs) expect(sprites[i]!.visible, `đoạn ${i} lúc ${t}`).toBe(false);
        else thay.add(sprites[i]!.frame);
      });
    }
    expect([...thay]).toEqual([huStill(CHAIN.frames)]);
    layer.update(1000 + plan.totalMs);
    expect(layer.stats().active).toBe(0);
  });

  it("không phát (trả false): tờ chưa sẵn (xin theo ưu tiên), texture đã gỡ, không đoạn nào đủ dài", () => {
    const b = dung({ ready: false });
    expect(b.layer.playChain(chain())).toBe(false);
    expect(b.layer.playChain(chain({ mine: false }))).toBe(false);
    expect(b.asked).toEqual([
      ["a", HU_PRIO_OWN],
      ["a", HU_PRIO_OTHER],
    ]);
    const c = dung();
    c.alive.delete("hu-a");
    expect(c.layer.playChain(chain())).toBe(false);
    expect(c.layer.stats().notReady).toBe(1);
    const d = dung();
    expect(
      d.layer.playChain(
        chain({
          pts: [
            { x: 1, y: 1 },
            { x: 1, y: 1 },
          ],
        }),
      ),
    ).toBe(false);
    expect(d.sprites).toHaveLength(0);
  });

  it("cổng số lượng: chuỗi của người khác tính MỘT hình (không phải số đoạn), tới `HU_OTHERS_MAX[bậc]`; của MÌNH luôn được", () => {
    const { layer } = dung({ tier: "low" });
    const max = HU_OTHERS_MAX.low;
    for (let i = 0; i < max; i++)
      expect(layer.playChain(chain({ mine: false })), `chuỗi ${i}`).toBe(true);
    expect(layer.playChain(chain({ mine: false }))).toBe(false);
    expect(layer.stats().limited).toBe(1);
    expect(layer.playChain(chain({ mine: true }))).toBe(true);
  });

  it("texture bị gỡ khi đoạn sau còn ẨN CHỜ: thả luôn (không hiện sprite mang texture đã gỡ)", () => {
    const { layer, sprites, alive } = dung();
    layer.playChain(chain());
    alive.delete("hu-a");
    layer.update(1000 + 10);
    expect(layer.stats().active).toBe(0);
    expect(sprites.every((s) => !s.visible)).toBe(true);
  });

  it("`dropKey` và `clear` thả cả các đoạn đang chờ", () => {
    const a = dung();
    a.layer.playChain(chain());
    a.layer.dropKey("hu-a");
    expect(a.layer.stats().active).toBe(0);
    const b = dung();
    b.layer.playChain(chain());
    b.layer.clear();
    expect(b.layer.stats().active).toBe(0);
  });

  it("tải sẵn: chiêu hình `chain` trên thanh được xin nạp (ưu tiên của mình)", () => {
    const { layer, asked } = dung({ ready: false });
    layer.prefetch("a", "chain");
    expect(asked).toEqual([["a", HU_PRIO_OWN]]);
  });
});
