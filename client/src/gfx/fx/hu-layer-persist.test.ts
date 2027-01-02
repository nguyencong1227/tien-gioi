// Lớp phát hình HU cho VÙNG (#2869 L2b-3a): `playPersist` / `endPersist` / `dropPersist` / `persistActive` + vòng cập nhật (khung theo `pha.lap`, độ đục, hết đời thả sprite), cổng số lượng, giảm chuyển động,
// tải sẵn tờ vùng. Cảnh / sprite / kho texture là đối tượng giả (như `hu-layer.test.ts`).
import { describe, expect, it } from "vitest";
import { HU_FRAME_MS, HU_OTHERS_MAX } from "./hu-fx";
import { CT_GROUND_DEPTH } from "./ct-layer";
import { HU_GROUND_DEPTH, HU_PIN_MARGIN_MS, HU_PERSIST_DEPTH, HuLayer, huStill } from "./hu-layer";
import { HU_TOTEM_DEPTH_OFFSET, planHuPersist } from "./hu-persist";
import { HU_PRIO_OTHER, HU_PRIO_OWN, type HuSheetInfo } from "./hu-store";
import type { HuTex } from "./hu-textures";
import { PERSIST_FADE_IN_MS, PERSIST_FADE_OUT_MS } from "./persist-fx";
import { PERSIST_GROUND_DEPTH, PERSIST_TOTEM_DEPTH_OFFSET } from "./persist-layer";
import { WARN_DEPTH } from "./telegraph-layer";

const ZONE: HuSheetInfo = {
  ma: "HU-93",
  w: 232,
  h: 156,
  frames: 8,
  shape: "zone",
  element: "hoa",
  neo: [116, 98],
  pha: { lap: [2, 5] },
};

class FakeSprite {
  calls: [string, ...unknown[]][] = [];
  texture = { key: "" };
  visible = true;
  active = true;
  depth = NaN;
  alpha = NaN;
  frame = NaN;
  destroyed = false;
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
  setAlpha(a: number) { this.alpha = a; return this.rec("alpha", a); } // prettier-ignore
  setVisible(v: boolean) { this.visible = v; return this.rec("visible", v); } // prettier-ignore
  setActive(v: boolean) { this.active = v; return this.rec("active", v); } // prettier-ignore
  setFrame(f: number) { this.frame = f; return this.rec("frame", f); } // prettier-ignore
  setTexture(k: string, f: number) { this.texture.key = k; return this.rec("tex", k, f); } // prettier-ignore
  destroy() { this.destroyed = true; } // prettier-ignore
  last(n: string) {
    return [...this.calls]
      .reverse()
      .find((c) => c[0] === n)
      ?.slice(1);
  }
}

function dung(
  over: {
    tier?: "low" | "mid" | "high" | "ultra";
    reduced?: boolean;
    ready?: boolean;
    half?: boolean;
    info?: HuSheetInfo;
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
  const tex = (id: string): HuTex => ({ id, key: over.half ? `hu-${id}-h` : `hu-${id}`, info: over.info ?? ZONE, half: !!over.half, frameW: (over.info ?? ZONE).w, frameH: (over.info ?? ZONE).h }); // prettier-ignore
  const textures = {
    get: (id: string) => (ready && id !== "khong" ? tex(id) : undefined),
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

const zone = (over: Record<string, unknown> = {}) => ({
  skill: "a",
  kind: "zone",
  id: 7,
  x: 300,
  y: 200,
  r: 110,
  ms: 5000,
  mine: true,
  now: 1000,
  ...over,
});

describe("HuLayer.playPersist", () => {
  it("tờ sẵn: MỘT sprite ở tâm vùng, gốc = neo, không xoay, tỉ lệ theo bán kính, ghim tờ suốt đời vùng; `persistActive` thật", () => {
    const { layer, sprites, pinned } = dung();
    expect(layer.persistActive(7)).toBe(false);
    expect(layer.playPersist(zone())).toBe(true);
    expect(sprites).toHaveLength(1);
    const s = sprites[0]!;
    const plan = planHuPersist({ info: ZONE, kind: "zone", r: 110, half: false })!;
    expect(s.last("pos")).toEqual([300, 200]);
    expect(s.last("origin")).toEqual([plan.originX, plan.originY]);
    expect(s.last("rot")).toEqual([0]);
    expect(s.last("scale")).toEqual([plan.scale]);
    expect(s.frame).toBe(0);
    expect(pinned).toEqual([["a", 5000 + HU_PIN_MARGIN_MS]]);
    expect(layer.persistActive(7)).toBe(true);
    expect(layer.persistActive(8)).toBe(false);
    expect(layer.stats().played).toBe(1);
  });

  it("độ sâu = độ sâu mặt đất của PersistLayer, DƯỚI mọi thực thể và DƯỚI vùng báo trước đòn (#3919: vùng chiêu không được che tín hiệu nguy hiểm), trên hình mặt đất", () => {
    expect(HU_PERSIST_DEPTH).toBe(PERSIST_GROUND_DEPTH);
    expect(HU_PERSIST_DEPTH).toBeLessThan(WARN_DEPTH);
    expect(HU_PERSIST_DEPTH).toBeGreaterThan(HU_GROUND_DEPTH);
    expect(HU_PERSIST_DEPTH).toBeLessThan(CT_GROUND_DEPTH);
    const { layer, sprites } = dung();
    layer.playPersist(zone());
    expect(sprites[0]!.depth).toBe(HU_PERSIST_DEPTH);
  });

  it("bậc Thấp (nửa độ phân giải): phóng gấp đôi", () => {
    const full = dung();
    full.layer.playPersist(zone());
    const half = dung({ half: true });
    half.layer.playPersist(zone());
    expect((half.sprites[0]!.last("scale") as number[])[0]).toBeCloseTo(
      (full.sprites[0]!.last("scale") as number[])[0]! * 2,
      10,
    );
  });

  it("không phát (và trả false): loại lạ hoặc tờ không khớp loại, tờ chưa sẵn (xin nạp theo ưu tiên), tờ có mà texture đã gỡ", () => {
    const a = dung();
    expect(a.layer.playPersist(zone({ kind: "aura" }))).toBe(false); // như trên
    expect(a.layer.playPersist(zone({ kind: "trap" }))).toBe(false); // tờ của dựng giả là tờ vùng
    expect(a.layer.playPersist(zone({ kind: "totem" }))).toBe(false);
    expect(a.sprites).toHaveLength(0);
    expect(a.asked).toEqual([]);

    const b = dung({ ready: false });
    expect(b.layer.playPersist(zone())).toBe(false);
    expect(b.layer.playPersist(zone({ mine: false }))).toBe(false);
    expect(b.asked).toEqual([
      ["a", HU_PRIO_OWN],
      ["a", HU_PRIO_OTHER],
    ]);
    expect(b.layer.stats().notReady).toBe(2);

    const c = dung();
    c.alive.delete("hu-a");
    expect(c.layer.playPersist(zone())).toBe(false);
    expect(c.layer.stats().notReady).toBe(1);
  });

  it("giảm chuyển động (#3984): vùng đứng một khung của vòng lặp, chỉ hiện dần / mờ dần; `persistActive` thật", () => {
    const { layer, sprites } = dung({ reduced: true });
    expect(layer.playPersist(zone())).toBe(true);
    expect(layer.persistActive(7)).toBe(true);
    for (let t = 0; t < 5000; t += 70) {
      layer.update(1000 + t);
      expect(sprites[0]!.frame, `t=${t}`).toBe(2 + huStill(4));
    }
    layer.update(1000 + 2500);
    expect(sprites[0]!.alpha).toBe(1);
    layer.update(1000 + 5001);
    expect(layer.persistActive(7)).toBe(false);
  });

  it("giảm chuyển động: bẫy giữ khung chờ; nổ thì một khung của cảnh nổ rồi mờ đi", () => {
    const { layer, sprites } = dung({
      reduced: true,
      info: { ...ZONE, shape: "trap", pha: undefined },
    });
    expect(layer.playPersist(zone({ kind: "trap" }))).toBe(true);
    layer.update(2000);
    expect(sprites[0]!.frame).toBe(0);
    layer.endPersist(7, "pop", 2000);
    const no = 7 * HU_FRAME_MS;
    layer.update(2000);
    expect(sprites[0]!.frame).toBe(1 + huStill(7));
    expect(sprites[0]!.alpha).toBe(1);
    layer.update(2000 + no * 0.75);
    expect(sprites[0]!.frame).toBe(1 + huStill(7));
    expect(sprites[0]!.alpha).toBeCloseTo(0.5, 10);
    layer.update(2000 + no + 1);
    expect(layer.persistActive(7)).toBe(false);
  });

  it("cổng số lượng: vùng của người khác chỉ tới `HU_OTHERS_MAX[bậc]`, của MÌNH luôn được", () => {
    const { layer } = dung({ tier: "low" });
    const max = HU_OTHERS_MAX.low;
    for (let i = 0; i < max; i++)
      expect(layer.playPersist(zone({ id: 10 + i, mine: false })), `cái ${i}`).toBe(true);
    expect(layer.playPersist(zone({ id: 99, mine: false }))).toBe(false);
    expect(layer.stats().limited).toBe(1);
    expect(layer.playPersist(zone({ id: 100, mine: true }))).toBe(true);
  });

  it("cùng `id` phát lại (tin gửi lại): thay sprite cũ, không nhân đôi", () => {
    const { layer } = dung();
    layer.playPersist(zone());
    layer.playPersist(zone({ now: 1500 }));
    expect(layer.stats().active).toBe(1);
    expect(layer.persistActive(7)).toBe(true);
  });
});

describe("HuLayer.update với vùng", () => {
  it("khung theo `pha.lap` (vào 0-1, vòng 2-5), độ đục hiện dần như Graphics, giữ nguyên chỗ", () => {
    const { layer, sprites } = dung();
    layer.playPersist(zone());
    const s = sprites[0]!;
    expect(s.alpha).toBe(0);
    layer.update(1000 + HU_FRAME_MS);
    expect(s.frame).toBe(1);
    layer.update(1000 + 3 * HU_FRAME_MS);
    expect(s.frame).toBe(3);
    expect(s.alpha).toBe(1);
    layer.update(1000 + PERSIST_FADE_IN_MS / 2);
    expect(s.alpha).toBeCloseTo(0.5, 5);
    expect(s.last("pos")).toEqual([300, 200]);
  });

  it("hết `ms`: khung RA rồi thả sprite về pool (không phát lại); độ đục mờ dần trong `PERSIST_FADE_OUT_MS` cuối", () => {
    const { layer, sprites } = dung();
    layer.playPersist(zone());
    const s = sprites[0]!;
    layer.update(1000 + 5000 - 2 * HU_FRAME_MS);
    expect(s.frame).toBe(6);
    layer.update(1000 + 5000 - PERSIST_FADE_OUT_MS / 2);
    expect(s.alpha).toBeCloseTo(0.5, 5);
    layer.update(1000 + 5000 - 1);
    expect(s.visible).toBe(true);
    layer.update(1000 + 5000);
    expect(s.visible).toBe(false);
    expect(layer.stats().active).toBe(0);
    expect(layer.stats().pooled).toBe(1);
    expect(layer.persistActive(7)).toBe(false);
  });

  it("`endPersist` gone: sang khung RA ngay, mờ tắt trong `PERSIST_FADE_OUT_MS`, rồi thả (sớm hơn `ms`)", () => {
    const { layer, sprites } = dung();
    layer.playPersist(zone());
    const s = sprites[0]!;
    layer.update(2000);
    layer.endPersist(7, "gone", 2000);
    layer.update(2000);
    expect(s.frame).toBe(6);
    layer.update(2000 + HU_FRAME_MS);
    expect(s.frame).toBe(7);
    layer.update(2000 + PERSIST_FADE_OUT_MS - 1);
    expect(s.visible).toBe(true);
    layer.update(2000 + PERSIST_FADE_OUT_MS);
    expect(s.visible).toBe(false);
    expect(layer.persistActive(7)).toBe(false);
  });

  it("`endPersist` của `id` không có sprite, hoặc gọi lần hai: bỏ qua, không ném", () => {
    const { layer, sprites } = dung();
    expect(() => layer.endPersist(1234, "gone", 1000)).not.toThrow();
    layer.playPersist(zone());
    layer.endPersist(7, "gone", 1500);
    layer.endPersist(7, "gone", 4000); // lần hai không dời mốc
    layer.update(1500 + PERSIST_FADE_OUT_MS);
    expect(sprites[0]!.visible).toBe(false);
  });

  it("texture bị gỡ giữa chừng: sprite được thả, `persistActive` về false (PersistLayer quay lại hình Graphics đầy đủ)", () => {
    const { layer, sprites, alive } = dung();
    layer.playPersist(zone());
    alive.delete("hu-a");
    layer.update(1100);
    expect(sprites[0]!.visible).toBe(false);
    expect(layer.persistActive(7)).toBe(false);
  });
});

describe("HuLayer.dropPersist / dropKey / clear với vùng", () => {
  it("`dropPersist` thả đúng sprite của `id`, vùng khác giữ nguyên", () => {
    const { layer } = dung();
    layer.playPersist(zone({ id: 1 }));
    layer.playPersist(zone({ id: 2 }));
    layer.dropPersist(1);
    expect(layer.persistActive(1)).toBe(false);
    expect(layer.persistActive(2)).toBe(true);
    layer.dropPersist(1); // đã thả: không ném
  });

  it("`dropKey` (gỡ texture) và `clear` (đổi bản đồ) thả cả sprite vùng", () => {
    const a = dung();
    a.layer.playPersist(zone());
    a.layer.dropKey("hu-a");
    expect(a.layer.persistActive(7)).toBe(false);
    const b = dung();
    b.layer.playPersist(zone());
    b.layer.clear();
    expect(b.layer.persistActive(7)).toBe(false);
  });
});

describe("HuLayer.prefetch với vùng", () => {
  it("chiêu hình `zone` / `trap` / `totem` / `aura` trên thanh được tải sẵn (ưu tiên của mình)", () => {
    const { layer, asked } = dung();
    layer.prefetch("a", "zone");
    layer.prefetch("b", "trap");
    layer.prefetch("c", "totem");
    layer.prefetch("d", "aura");
    expect(asked).toEqual([
      ["a", HU_PRIO_OWN],
      ["b", HU_PRIO_OWN],
      ["c", HU_PRIO_OWN],
      ["d", HU_PRIO_OWN],
    ]);
  });
});

describe("HuLayer: hào quang bám người dùng (#3848)", () => {
  const QUANG: HuSheetInfo = { ma: "HU-134", w: 128, h: 124, frames: 8, shape: "aura", element: "phong", neo: [64, 96], pha: { lap: [2, 5] } }; // prettier-ignore
  it("vẽ ngay trên thân người (y + 1), `movePersist` dời cả chỗ lẫn độ sâu, chỉ đúng `id`", () => {
    const { layer, sprites } = dung({ info: QUANG });
    expect(layer.playPersist(zone({ kind: "aura", r: 50, id: 1 }))).toBe(true);
    expect(layer.playPersist(zone({ kind: "aura", r: 50, id: 2 }))).toBe(true);
    expect(sprites[0]!.depth).toBe(200 + HU_TOTEM_DEPTH_OFFSET);
    layer.movePersist(1, 340, 260);
    expect(sprites[0]!.last("pos")).toEqual([340, 260]);
    expect(sprites[0]!.depth).toBe(260 + HU_TOTEM_DEPTH_OFFSET);
    expect(sprites[1]!.last("pos")).toEqual([300, 200]);
    layer.movePersist(99, 0, 0); // id lạ: bỏ qua
    expect(sprites[0]!.last("pos")).toEqual([340, 260]);
  });
});

const BAY: HuSheetInfo = { ma: "HU-66", w: 140, h: 136, frames: 8, shape: "trap", element: "bang", neo: [70, 102] }; // prettier-ignore
const TRU: HuSheetInfo = { ma: "HU-54", w: 176, h: 172, frames: 9, shape: "totem", element: "am", neo: [88, 138] }; // prettier-ignore

describe("HuLayer: bẫy", () => {
  const bay = (over: Record<string, unknown> = {}) =>
    zone({ kind: "trap", r: 60, ms: 8000, ...over });

  it("dựng: sprite ở tâm bẫy, khung chờ 0, độ sâu mặt đất; giữ khung chờ suốt thời gian chờ", () => {
    const { layer, sprites } = dung({ info: BAY });
    expect(layer.playPersist(bay())).toBe(true);
    const s = sprites[0]!;
    expect(s.last("pos")).toEqual([300, 200]);
    expect(s.depth).toBe(HU_PERSIST_DEPTH);
    layer.update(1000 + 3000);
    expect(s.frame).toBe(0);
    expect(s.alpha).toBe(1);
  });

  it("`endPersist pop`: phát cảnh nổ khung 1..7 ở độ đục 1, sống ĐỦ 7 khung (dài hơn `PERSIST_POP_MS`), rồi thả", () => {
    const { layer, sprites } = dung({ info: BAY });
    layer.playPersist(bay());
    const s = sprites[0]!;
    layer.update(4000);
    layer.endPersist(7, "pop", 4000);
    layer.update(4000 + HU_FRAME_MS);
    expect(s.frame).toBe(2);
    expect(s.alpha).toBe(1);
    layer.update(4000 + 6 * HU_FRAME_MS);
    expect(s.frame).toBe(7);
    expect(s.visible).toBe(true); // Graphics đã tắt từ lâu (PERSIST_POP_MS = 280) nhưng cảnh nổ chưa hết
    layer.update(4000 + 7 * HU_FRAME_MS);
    expect(s.visible).toBe(false);
    expect(layer.persistActive(7)).toBe(false);
  });

  it("`endPersist gone`: không phát cảnh nổ (khung chờ), mờ tắt rồi thả", () => {
    const { layer, sprites } = dung({ info: BAY });
    layer.playPersist(bay());
    layer.update(2000);
    layer.endPersist(7, "gone", 2000);
    layer.update(2000 + HU_FRAME_MS);
    expect(sprites[0]!.frame).toBe(0);
    layer.update(2000 + PERSIST_FADE_OUT_MS);
    expect(sprites[0]!.visible).toBe(false);
  });
});

describe("HuLayer: tượng", () => {
  it("dựng: cỡ cố định (không theo tầm đánh 220), gốc ở chân, độ sâu theo hàng y của chân (đứng như thực thể), vào 0-1 rồi vòng 2..7, ra khung 8 cuối đời", () => {
    const { layer, sprites } = dung({ info: TRU });
    const t = zone({ kind: "totem", r: 220, ms: 6000 });
    expect(layer.playPersist(t)).toBe(true);
    const s = sprites[0]!;
    expect(s.last("scale")).toEqual([1]);
    expect(s.last("origin")).toEqual([88 / 176, 138 / 172]);
    expect(s.depth).toBe(200 + HU_TOTEM_DEPTH_OFFSET);
    layer.update(1000 + HU_FRAME_MS);
    expect(s.frame).toBe(1);
    layer.update(1000 + 4 * HU_FRAME_MS);
    expect(s.frame).toBe(4);
    layer.update(1000 + 6000 - HU_FRAME_MS);
    expect(s.frame).toBe(8);
    layer.update(1000 + 6000);
    expect(s.visible).toBe(false);
  });

  it("độ sâu của tượng khớp `PERSIST_TOTEM_DEPTH_OFFSET` của PersistLayer", () => {
    expect(HU_TOTEM_DEPTH_OFFSET).toBe(PERSIST_TOTEM_DEPTH_OFFSET);
  });
});
