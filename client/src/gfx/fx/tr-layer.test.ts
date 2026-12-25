// Lớp vẽ hình trạng thái bám quái (#2987 lát 2): cảnh giả + kho TR thật với IO giả.
import { beforeEach, describe, expect, it } from "vitest";
import { STATUS_BIT } from "@tien-gioi/shared";
import type { HuTextureIo } from "./hu-textures";
import { TrLayer, type TrContainerLike, type TrImageLike, type TrSceneLike } from "./tr-layer";
import { TR_DRAW_ORDER, TR_STORE_CAP_BY_TIER, trScaleFor, type TrTier } from "./tr-store";
import { TrTextures, resetTrLoadSeqForTest } from "./tr-textures";

const ent = (id: string, over: Record<string, unknown> = {}) => ({
  ma: "TR-01",
  w: 56,
  h: 44,
  frames: 8,
  shape: "dau",
  element: id,
  neo: [28, 22],
  pha: { lap: [0, 7] },
  ms: 100,
  ...over,
});
const MANIFEST = {
  version: 1,
  sheets: Object.fromEntries(TR_DRAW_ORDER.map((id) => [id, ent(id)])),
};

class FakeImg implements TrImageLike {
  texture: { key: string };
  frame: string;
  scale = 1;
  trIdx?: number;
  destroyed = false;
  constructor(key: string, frame: string) {
    this.texture = { key };
    this.frame = frame;
  }
  setFrame(f: string) {
    this.frame = f;
  }
  setTexture(key: string, f?: string) {
    this.texture = { key };
    if (f !== undefined) this.frame = f;
  }
  setScale(s: number) {
    this.scale = s;
  }
  destroy() {
    this.destroyed = true;
  }
}
class FakeContainer implements TrContainerLike {
  children: FakeImg[] = [];
  destroyed = false;
  add(c: unknown) {
    this.children.push(c as FakeImg);
  }
  sort(prop: string) {
    this.children.sort((a, b) => (a as never)[prop] - (b as never)[prop]);
  }
  destroy() {
    this.destroyed = true;
    for (const c of this.children) c.destroy();
  }
}
class FakeHost {
  kids: unknown[] = [];
  add(c: unknown) {
    this.kids.push(c);
  }
}

function dung(tier: TrTier = "high", reduced = false) {
  let now = 1000;
  let curTier = tier;
  const pend: { key: string; ok: () => void }[] = [];
  const io: HuTextureIo = {
    fetchJson: () => Promise.resolve(MANIFEST),
    addSheet: (a) =>
      new Promise<void>((ok) => {
        pend.push({ key: a.key, ok });
      }),
    removeTexture: () => {},
  };
  const tex = new TrTextures({ io, tier: () => curTier, now: () => now });
  const containers: FakeContainer[] = [];
  const imgs: FakeImg[] = [];
  const scene: TrSceneLike = {
    add: {
      container: () => {
        const c = new FakeContainer();
        containers.push(c);
        return c;
      },
      image: (_x, _y, key, frame) => {
        const i = new FakeImg(key, frame);
        imgs.push(i);
        return i;
      },
    },
  };
  const layer = new TrLayer(scene, {
    textures: tex,
    tier: () => curTier,
    reduced: () => reduced,
    now: () => now,
  });
  const tick = async () => {
    for (let i = 0; i < 6; i++) await Promise.resolve();
  };
  const xong = async () => {
    while (pend.length) {
      pend.shift()!.ok();
      await tick();
    }
  };
  return {
    layer,
    tex,
    containers,
    imgs,
    tick,
    xong,
    advance: (ms: number) => (now += ms),
    setTier: (t: TrTier) => (curTier = t),
  };
}

const M = (...ids: (keyof typeof STATUS_BIT)[]) => ids.reduce((m, id) => m | STATUS_BIT[id]!, 0);

describe("TrLayer.sync", () => {
  beforeEach(() => resetTrLoadSeqForTest());

  it("không có trạng thái / mặt nạ rác: trả 0, không dựng gì; chưa nạp tờ: trả 0 (chấm giữ) và xin nạp", async () => {
    const t = dung();
    const host = new FakeHost();
    for (const bad of [0, -1, 1.5, NaN, Infinity])
      expect(t.layer.sync(host, bad, 16), String(bad)).toBe(0);
    expect(t.containers).toHaveLength(0);
    expect(t.layer.sync(host, M("burn"), 16)).toBe(0); // chưa có tờ
    await t.tick();
    expect(t.containers).toHaveLength(0);
    expect(t.tex.stats().loading + t.tex.stats().queued).toBe(1);
  });

  it("tờ đã nạp: dựng MỘT Container + một Image mỗi trạng thái, trả đúng mặt nạ bit; phóng theo bán kính; khung chạy theo thời gian", async () => {
    const t = dung();
    const host = new FakeHost();
    t.layer.sync(host, M("burn", "poison"), 34);
    await t.tick();
    await t.xong();
    const ready = t.layer.sync(host, M("burn", "poison"), 34);
    expect(ready).toBe(M("burn", "poison"));
    expect(t.containers).toHaveLength(1);
    expect(host.kids).toEqual([t.containers[0]]);
    expect(t.imgs).toHaveLength(2);
    expect(t.layer.alive).toBe(2);
    for (const i of t.imgs) expect(i.scale).toBe(trScaleFor(34));
    const f0 = t.imgs[0]!.frame;
    t.advance(100);
    t.layer.sync(host, M("burn", "poison"), 34);
    expect(t.imgs[0]!.frame).not.toBe(f0);
    expect(t.imgs).toHaveLength(2); // không dựng thêm
  });

  it("thứ tự trong Container theo `TR_DRAW_ORDER` (dưới -> trên) dù trạng thái về theo thứ tự khác", async () => {
    const t = dung();
    const host = new FakeHost();
    // `stun` (trên cùng) xin trước và về trước, `chill` (dưới cùng) về sau
    t.layer.sync(host, M("stun"), 16);
    await t.tick();
    await t.xong();
    t.layer.sync(host, M("stun"), 16);
    t.layer.sync(host, M("stun", "chill"), 16);
    await t.tick();
    await t.xong();
    t.layer.sync(host, M("stun", "chill"), 16);
    const keys = t.containers[0]!.children.map((c) => c.texture.key);
    expect(keys[0]).toMatch(/^tr-chill-/);
    expect(keys[1]).toMatch(/^tr-stun-/);
  });

  it("trạng thái hết thì Image của nó bị huỷ (không giữ hình thừa); hết sạch mặt nạ thì huỷ cả Container; giảm chuyển động dùng một khung đứng yên", async () => {
    const t = dung("high", true);
    const host = new FakeHost();
    t.layer.sync(host, M("burn", "bleed"), 16);
    await t.tick();
    await t.xong();
    t.layer.sync(host, M("burn", "bleed"), 16);
    const fr = t.imgs.map((i) => i.frame);
    t.advance(300);
    t.layer.sync(host, M("burn", "bleed"), 16);
    expect(t.imgs.map((i) => i.frame)).toEqual(fr); // đứng yên
    expect(fr.every((f) => f === "4")).toBe(true);
    expect(t.layer.sync(host, M("burn"), 16)).toBe(M("burn"));
    expect(t.imgs.filter((i) => i.destroyed)).toHaveLength(1);
    expect(t.layer.alive).toBe(1);
    expect(t.layer.sync(host, 0, 16)).toBe(0);
    expect(t.containers[0]!.destroyed).toBe(true);
    expect(t.layer.alive).toBe(0);
    // quái gắn trạng thái lại: dựng Container mới
    expect(t.layer.sync(host, M("burn"), 16)).toBe(M("burn"));
    expect(t.containers).toHaveLength(2);
  });

  it("bậc Thấp: luôn 0, không xin nạp, huỷ hình đã vẽ khi đổi xuống Thấp lúc chạy; về lại bậc cao thì vẽ lại", async () => {
    const t = dung("high");
    const host = new FakeHost();
    t.layer.sync(host, M("burn"), 16);
    await t.tick();
    await t.xong();
    expect(t.layer.sync(host, M("burn"), 16)).toBe(M("burn"));
    t.setTier("low");
    expect(t.layer.sync(host, M("burn"), 16)).toBe(0);
    expect(t.containers[0]!.destroyed).toBe(true);
    expect(t.layer.alive).toBe(0);
    const low = dung("low");
    expect(low.layer.sync(new FakeHost(), M("burn", "stun"), 16)).toBe(0);
    expect(low.tex.stats().loading + low.tex.stats().queued).toBe(0);
  });

  it("`dropKey` (kho vừa gỡ texture): huỷ NGAY Image dùng texture đó, hình khác giữ; lần `sync` sau tờ không còn thì trạng thái đó trả 0 (về chấm)", async () => {
    const t = dung();
    const host = new FakeHost();
    t.layer.sync(host, M("burn", "stun"), 16);
    await t.tick();
    await t.xong();
    expect(t.layer.sync(host, M("burn", "stun"), 16)).toBe(M("burn", "stun"));
    const burn = t.imgs.find((i) => i.texture.key.startsWith("tr-burn-"))!;
    t.layer.dropKey(burn.texture.key);
    expect(burn.destroyed).toBe(true);
    expect(t.layer.alive).toBe(1);
    t.layer.dropKey("khong-co-texture-nay"); // khoá lạ: không làm gì
    expect(t.layer.alive).toBe(1);
    expect(t.imgs.find((i) => i.texture.key.startsWith("tr-stun-"))!.destroyed).toBe(false);
  });

  it("tờ bị kho gỡ giữa chừng (trần thấp hơn nhu cầu): trạng thái đó về chấm (bit không còn trong mặt nạ trả về), hình của nó bị huỷ, không giữ Image trỏ texture đã gỡ", async () => {
    const t = dung("mid");
    const host = new FakeHost();
    const cap = TR_STORE_CAP_BY_TIER.mid;
    const ids = TR_DRAW_ORDER.slice(0, cap + 2);
    const mask = ids.reduce((m, id) => m | STATUS_BIT[id]!, 0);
    for (let i = 0; i < 5; i++) {
      t.layer.sync(host, mask, 16);
      await t.tick();
      await t.xong();
    }
    const ready = t.layer.sync(host, mask, 16);
    const bits = ids.filter((id) => ready & STATUS_BIT[id]!).length;
    expect(bits).toBe(cap); // đúng trần: trạng thái thừa giữ chấm
    expect(t.layer.alive).toBe(cap);
    expect(t.tex.stats().evictions).toBe(0); // và không nạp xoay vòng
  });
});
