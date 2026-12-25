import { createHash } from "node:crypto";
import fs from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
// @ts-expect-error: công cụ .mjs không có khai báo kiểu
import { tranBytesByTier } from "../../../scripts/check-perf-budget.mjs";
import type { Tier } from "../quality";
import {
  AURA_COLORS,
  AURA_FLAT,
  AuraLayer,
  DAP_CAP,
  DAP_DELAY_MS,
  DAP_MS,
  DAP_R,
  DAP_R_MAX,
  TRAN_TIERS,
  dapKeyOf,
  dapPlanOf,
  tranKeyOf,
} from "./aura";
import { spectacleOf } from "./spectacle";

const repo = (rel: string) => fileURLToPath(new URL(`../../../../${rel}`, import.meta.url));
const sha = (f: string) => createHash("sha256").update(fs.readFileSync(f)).digest("hex");

function setup(tier: Tier) {
  const loaded: string[] = [];
  const ready = new Set<string>();
  const cut = new Set<string>();
  const images: { key: string; visible: boolean; scale: number }[] = [];
  const chain = <T extends object>(o: T) =>
    new Proxy(o, { get: (t, k, p) => (k in t ? Reflect.get(t, k) : () => p) });
  const scene = {
    textures: {
      exists: (k: string) => ready.has(k),
      get: (k: string) => ({
        has: (n: string) => cut.has(`${k}:${n}`),
        add: (n: number) => cut.add(`${k}:${n}`),
      }),
    },
    load: {
      image: (k: string) => loaded.push(k),
      start: () => {},
    },
    add: {
      graphics: () => chain({}),
      image: (_x: number, _y: number, key: string) => {
        const img = { key, visible: false, scale: 0 };
        images.push(img);
        const h = chain({
          setVisible: (v: boolean) => ((img.visible = v), h),
          setScale: (v: number, y?: number) => ((img.scale = v), (out.scaleY = y ?? v), h),
          setTexture: () => h,
        });
        return h;
      },
    },
  };
  const out = { scaleY: 0 };
  let gone = false;
  const layer = new AuraLayer(scene as never, {
    tier: () => tier,
    anchor: () => (gone ? null : { x: 1, y: 2, dead: false }),
  });
  const play = (reqRealm: number, element = "hoa") =>
    layer.play({
      spec: spectacleOf({ reqRealm }, 1, {
        tier,
        shake: false,
        flashes: false,
        reducedMotion: false,
        mine: true,
      }),
      element,
      by: "a",
      mine: true,
      reducedMotion: false,
      now: 0,
    });
  return {
    layer,
    loaded,
    ready,
    cut,
    images,
    play,
    leave: () => (gone = true),
    get scaleY() {
      return out.scaleY;
    },
  };
}

describe("hoa văn trận của thang hào nhoáng (#2842)", () => {
  it("tờ trong game đủ mười hệ và sao byte-giống bản vẽ đã duyệt", () => {
    const names = Object.keys(AURA_COLORS).flatMap((e) => [
      `${tranKeyOf(e)}.png`,
      `${dapKeyOf(e)}.png`,
    ]);
    expect(fs.readdirSync(repo("client/public/assets/fx-bac")).sort()).toEqual(names.sort());
    for (const n of names)
      expect(sha(repo(`client/public/assets/fx-bac/${n}`))).toBe(
        sha(repo(`docs/art/hieu-ung-bac/${n}`)),
      );
    expect(tranKeyOf("constructor")).toBe("tran-none");
  });

  it("bậc 4 ở hồ sơ Cao: xin tải một lần, hiện khi tờ về, tắt khi người dùng rời tầm", () => {
    const t = setup("high");
    t.play(5);
    t.play(5);
    expect(t.loaded).toEqual(["tran-hoa"]);
    expect(t.images).toHaveLength(0);
    t.ready.add("tran-hoa");
    t.layer.update(100);
    expect(t.images).toEqual([{ key: "tran-hoa", visible: true, scale: 1.4 / 1.6 }]);
    t.leave();
    t.layer.update(120);
    expect(t.images[0]!.visible).toBe(false);
  });

  it("hồ sơ Vừa / Thấp và chiêu dưới bậc 4 không tải gì; ngân sách tính đúng vậy", () => {
    for (const [tier, realm] of [
      ["mid", 9],
      ["low", 9],
      ["high", 3],
    ] as const) {
      const t = setup(tier);
      t.play(realm);
      expect(t.loaded).toEqual([]);
    }
    const bytes = tranBytesByTier(repo("client/public/assets"));
    for (const tier of ["low", "mid", "high", "ultra"] as const)
      expect((bytes as Record<Tier, number>)[tier] > 0).toBe(TRAN_TIERS.has(tier));
  });
});

describe("đáp đòn thứ hai (#2842 lát 3e)", () => {
  const plan = (shape: string, range: number, extra: object = {}) =>
    dapPlanOf({ shape: shape as never, ...extra }, 100, 200, 0, range);

  it("chỗ và cỡ theo nhóm hình, không ra khỏi tầm", () => {
    expect(plan("cone", 100, { arc: Math.PI })!.x).toBeCloseTo(158);
    expect(plan("cone", 100, { arc: Math.PI })!.r).toBeCloseTo(36);
    expect(plan("line", 100, { width: 20 })!.r).toBeCloseTo(8); // tia hẹp thì nhỏ theo
    const g = plan("ground", 130, { reach: 100 })!; // bán kính vùng 30
    expect([g.x, g.r, g.than]).toEqual([200, 21, false]);
    expect(plan("nova", 50)!).toMatchObject({ x: 100, r: 35 });
    expect(plan("self", 40)!).toMatchObject({ x: 100, y: 206, than: true });
    expect(plan("cone", 9999)!.r).toBe(DAP_R_MAX);
    expect(plan("bolt", 200)).toBeNull();
    expect(plan("cone", Number.NaN)).toBeNull();
  });

  it("chờ tới khung trúng mới hiện, hết giờ thì ẩn; vòng quanh thân dẹt", () => {
    const t = setup("high");
    t.layer.dap(plan("self", 40)!, "hoa", "a", true, false, 0);
    expect(t.loaded).toEqual(["dap-hoa"]);
    t.ready.add("dap-hoa");
    t.layer.update(DAP_DELAY_MS - 1);
    expect(t.images).toHaveLength(0);
    t.layer.update(DAP_DELAY_MS);
    expect(t.images).toEqual([{ key: "dap-hoa", visible: true, scale: (40 * 0.86) / DAP_R }]);
    expect(t.cut.size).toBe(5);
    expect(t.scaleY).toBeCloseTo(((40 * 0.86) / DAP_R) * AURA_FLAT);
    t.layer.update(DAP_MS);
    expect(t.images[0]!.visible).toBe(false);
    expect(t.layer.dapping).toBe(0);
  });

  it("hồ sơ Vừa không có; đông người có trần và của mình không bị đẩy", () => {
    const mid = setup("mid");
    mid.layer.dap(plan("self", 40)!, "hoa", "a", true, false, 0);
    expect([mid.loaded, mid.layer.dapping]).toEqual([[], 0]);
    const t = setup("high");
    t.layer.dap(plan("self", 40)!, "hoa", "toi", true, false, 0);
    for (let i = 0; i < DAP_CAP * 2; i++)
      t.layer.dap(plan("self", 40)!, "kim", `khac${i}`, false, false, i + 1);
    expect(t.layer.dapping).toBe(DAP_CAP);
    t.ready.add("dap-hoa");
    t.layer.update(DAP_DELAY_MS);
    expect(t.images.map((i) => i.key)).toContain("dap-hoa");
  });
});
