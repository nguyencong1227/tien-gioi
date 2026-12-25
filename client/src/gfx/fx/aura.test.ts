import fs from "node:fs";
import { fileURLToPath } from "node:url";
import { ELEMENTS } from "@tien-gioi/shared";
import { describe, expect, it } from "vitest";
import {
  AURA_CAP,
  AURA_COLORS,
  AURA_DEPTH,
  AURA_FOOT_Y,
  AURA_MAX_ALPHA,
  AURA_MS,
  AURA_STEPS,
  AuraLayer,
  FLASH_MS,
  FLASH_R,
  flashPlanOf,
  flashStar,
  auraRings,
  auraSpecOf,
} from "./aura";
import { spectacleOf, type SpectacleProfile } from "./spectacle";
import { WARN_DEPTH } from "./telegraph-layer";

const hoSo: SpectacleProfile = {
  tier: "high",
  shake: true,
  flashes: true,
  reducedMotion: false,
  mine: true,
};
const spec = (reqRealm: number, lv = 1, p: Partial<SpectacleProfile> = {}) =>
  spectacleOf({ reqRealm }, lv, { ...hoSo, ...p });

function world(tier: "low" | "high" = "high") {
  const gfx: any[] = [];
  const pos = new Map<string, { x: number; y: number; dead: boolean }>();
  const scene: any = {
    add: {
      graphics: () => {
        const g: any = { fills: 0, strokes: 0, x: 0, y: 0 };
        g.setDepth = (d: number) => ((g.depth = d), g);
        g.clear = () => ((g.fills = 0), (g.strokes = 0), g);
        g.setPosition = (x: number, y: number) => ((g.x = x), (g.y = y), g);
        g.fillStyle = g.lineStyle = () => g;
        g.fillEllipse = g.fillPoints = g.fillCircle = () => (g.fills++, g);
        g.setAlpha = (al: number) => ((g.alpha = al), g);
        g.strokeEllipse = () => (g.strokes++, g);
        gfx.push(g);
        return g;
      },
    },
  };
  const layer = new AuraLayer(scene, {
    tier: () => tier,
    anchor: (by) => pos.get(by) ?? null,
  });
  const play = (by: string, now = 0, mine = false, reqRealm = 3, lv = 1) => {
    if (!pos.has(by)) pos.set(by, { x: 100, y: 200, dead: false });
    layer.play({
      spec: spec(reqRealm, lv, { mine, tier }),
      element: "hoa",
      by,
      mine,
      reducedMotion: false,
      now,
    });
  };
  return { layer, gfx, pos, play };
}

describe("quầng chân và vành của thang hào nhoáng (#2842 lát 3a)", () => {
  it("bậc 1 không có gì; bậc 2 có quầng; bậc 3 thêm vành; tầng 4 có vành tầng kể cả bậc 1", () => {
    expect(auraSpecOf(spec(1), false)).toBeNull();
    expect(auraSpecOf(spec(2), false)).toMatchObject({ quang: true, vanh: false });
    expect(auraSpecOf(spec(3), false)).toMatchObject({ quang: true, vanh: true });
    expect(auraSpecOf(spec(1, 4), false)).toMatchObject({ quang: false, vanhTang: true });
    expect(auraSpecOf(spec(9, 1, { tier: "low" }), false)).toMatchObject({
      quang: true,
      vanh: false,
    });
    expect(auraSpecOf(spec(9), false)!.r).toBeGreaterThan(auraSpecOf(spec(2), false)!.r);
  });

  it("vành nở 0,7 -> 1,12 và nhạt dần; giảm chuyển động thì đứng yên", () => {
    const a = auraSpecOf(spec(3), false)!;
    const [dau] = auraRings(a, 0);
    const [sau] = auraRings(a, 300);
    expect(dau!.rx).toBeCloseTo(a.r * 0.7);
    expect(sau!.rx).toBeGreaterThan(dau!.rx);
    expect(sau!.alpha).toBeLessThan(dau!.alpha);
    expect(auraRings(a, 1000)).toEqual([]);
    const still = auraSpecOf(spec(3), true)!;
    expect(auraRings(still, 0)[0]!.rx).toBe(auraRings(still, 300)[0]!.rx);
  });

  it("độ đục cộng dồn <= trần lớp phủ; vẽ dưới vùng báo đòn; màu khớp bộ sinh hình cho đủ mười hệ", async () => {
    const tong = 1 - AURA_STEPS.reduce((con, [, , al]) => con * (1 - al), 1);
    expect(tong).toBeLessThanOrEqual(AURA_MAX_ALPHA);
    expect(AURA_DEPTH).toBeLessThan(WARN_DEPTH);
    const M: any = await import(
      /* @vite-ignore */ new URL("../../../scripts/hieu-ung/thang-bac.mjs", import.meta.url).href
    );
    for (const e of ELEMENTS) {
      const mau = M.NET_HE[e.id].mau;
      expect(AURA_COLORS[e.id], e.id).toEqual([mau[1], mau[2]]);
    }
  });

  it("đi theo người, hết giờ thì tắt; người chết / rời tầm thì tắt ngay", () => {
    const { layer, gfx, pos, play } = world();
    play("a");
    expect(gfx[0].depth).toBe(AURA_DEPTH);
    expect(gfx[0].fills).toBe(AURA_STEPS.length);
    expect(gfx[0].strokes).toBe(1);
    pos.set("a", { x: 150, y: 260, dead: false });
    layer.update(100);
    expect([gfx[0].x, gfx[0].y]).toEqual([150, 260 + AURA_FOOT_Y]);
    layer.update(AURA_MS);
    expect(layer.alive).toBe(0);
    expect(gfx[0].fills + gfx[0].strokes).toBe(0);
    play("a", 1000);
    pos.set("a", { x: 0, y: 0, dead: true });
    layer.update(1010);
    expect(layer.alive).toBe(0);
    expect(gfx.length).toBe(1); // dùng lại Graphics
  });

  it("trần theo bậc; một người một chỗ; người khác không đẩy được của mình", () => {
    const { layer, gfx, play } = world("low");
    play("toi", 0, true);
    for (let i = 0; i < 20; i++) play(`p${i}`, i + 1);
    play("p19", 30);
    expect(layer.alive).toBe(AURA_CAP.low);
    expect(gfx.length).toBe(AURA_CAP.low);
    layer.update(40);
    const items = (layer as any).items.map((i: any) => i.by).sort();
    expect(items).toContain("toi");
  });

  it("nối vào cảnh: castVisuals gọi sau spectacleOf, vòng cập nhật gọi update, neo theo người", () => {
    const src = fs.readFileSync(
      fileURLToPath(new URL("../../scenes/WorldScene.ts", import.meta.url)),
      "utf8",
    );
    expect(src).toMatch(/spectacleOf\(def, lv, \{[\s\S]*?this\.auras\.play\(\{/);
    expect(src).toContain("this.auras.update(now);");
    expect(src).toMatch(
      /new AuraLayer\(this, \{[^}]*anchor: \(by, mine\) => this\.persistAnchor\(by, mine\)/,
    );
  });
});

describe("chớp tại chỗ trúng (#2842 lát 3b)", () => {
  const plan = (shape: any, range = 150, reach?: number, co = 1.4) =>
    flashPlanOf({ shape, reach }, 100, 200, 0, range, co);

  it("hình có hướng ở 0,58 tầm; hình đặt đất ở tâm vùng; sao không ra khỏi tầm đánh", () => {
    expect(plan("cone")!.x).toBeCloseTo(100 + 150 * 0.58);
    expect(plan("zone", 160, 100)!.x).toBeCloseTo(200);
    for (const shape of ["cone", "fan", "line", "dash", "chain"]) {
      for (const range of [30, 150, 600]) {
        const p = plan(shape, range)!;
        expect(p.r).toBeLessThanOrEqual(FLASH_R * 1.4);
        expect(p.x - 100 + p.r * 1.5).toBeLessThanOrEqual(range);
      }
    }
    const v = plan("trap", 130, 100)!; // bán kính vùng 30
    expect(v.r * 1.5).toBeLessThanOrEqual(30);
  });

  it("quanh thân, đạn bay, dữ liệu hỏng: không chớp", () => {
    for (const shape of ["self", "aura", "nova", "bolt"]) expect(plan(shape), shape).toBeNull();
    expect(plan("cone", 0)).toBeNull();
    expect(plan("cone", NaN)).toBeNull();
    expect(plan("ground", 100, 100)).toBeNull();
  });

  it("sao tám tia dài ngắn xen kẽ", () => {
    const d = flashStar(10).map((p) => Math.round(Math.hypot(p.x, p.y) * 10) / 10);
    expect(d.slice(0, 4)).toEqual([15, 3, 8.5, 3]);
    expect(d).toHaveLength(16);
  });

  it("hai khung rồi tắt; một Graphics dùng lại", () => {
    const { layer, gfx } = world();
    layer.flash(plan("cone")!, "hoa", 0);
    expect([layer.flashing, gfx[0].fills, gfx[0].depth]).toEqual([true, 2, AURA_DEPTH]);
    layer.update(FLASH_MS / 2);
    expect(gfx[0].alpha).toBeLessThan(1);
    layer.update(FLASH_MS);
    expect([layer.flashing, gfx[0].fills]).toEqual([false, 0]);
    layer.flash(plan("cone")!, "hoa", 500);
    expect([gfx.length, gfx[0].alpha]).toEqual([1, 1]);
  });

  it("nối vào cảnh: chỉ khi `spec.chop`", () => {
    const src = fs.readFileSync(
      fileURLToPath(new URL("../../scenes/WorldScene.ts", import.meta.url)),
      "utf8",
    );
    expect(src).toMatch(
      /spec\.chop \? flashPlanOf\([^)]*\) : null;\s+if \(flash\) this\.auras\.flash\(/,
    );
  });
});
