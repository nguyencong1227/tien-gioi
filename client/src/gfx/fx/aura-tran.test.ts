import { createHash } from "node:crypto";
import fs from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
// @ts-expect-error: công cụ .mjs không có khai báo kiểu
import { tranBytesByTier } from "../../../scripts/check-perf-budget.mjs";
import type { Tier } from "../quality";
import { AURA_COLORS, AuraLayer, TRAN_TIERS, tranKeyOf } from "./aura";
import { spectacleOf } from "./spectacle";

const repo = (rel: string) => fileURLToPath(new URL(`../../../../${rel}`, import.meta.url));
const sha = (f: string) => createHash("sha256").update(fs.readFileSync(f)).digest("hex");

function setup(tier: Tier) {
  const loaded: string[] = [];
  const ready = new Set<string>();
  const images: { key: string; visible: boolean; scale: number }[] = [];
  const chain = <T extends object>(o: T) =>
    new Proxy(o, { get: (t, k, p) => (k in t ? Reflect.get(t, k) : () => p) });
  const scene = {
    textures: { exists: (k: string) => ready.has(k) },
    load: { image: (k: string) => loaded.push(k), start: () => {} },
    add: {
      graphics: () => chain({}),
      image: (_x: number, _y: number, key: string) => {
        const img = { key, visible: false, scale: 0 };
        images.push(img);
        const h = chain({
          setVisible: (v: boolean) => ((img.visible = v), h),
          setScale: (v: number) => ((img.scale = v), h),
        });
        return h;
      },
    },
  };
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
  return { layer, loaded, ready, images, play, leave: () => (gone = true) };
}

describe("hoa văn trận của thang hào nhoáng (#2842)", () => {
  it("tờ trong game đủ mười hệ và sao byte-giống bản vẽ đã duyệt", () => {
    const names = Object.keys(AURA_COLORS).map((e) => `${tranKeyOf(e)}.png`);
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
