// Canh nối mã của thang hào nhoáng ở `WorldScene.ts` (#2842 lát 2): phần thuần (`spectacle`, `cast-fx`, `windup-fx`) đã có test riêng; chỗ nối với cảnh Phaser không dựng được trong
// vitest nên canh bằng cấu trúc mã (như `hu-wiring.test.ts`) và bằng kịch bản Chrome thật `check:cast-fx`.
import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const scene = fs.readFileSync(path.join(root, "client/src/scenes/WorldScene.ts"), "utf8");
const body = (from: string, to: string) => {
  const i = scene.indexOf(from);
  const j = scene.indexOf(to, i + 1);
  return i >= 0 && j > i ? scene.slice(i, j) : "";
};

describe("canh nối mã: thang hào nhoáng ở WorldScene.ts", () => {
  it("tin `cast` và đáp chiêu vận đều truyền `lv` xuống `castVisuals` (không rơi tầng sau lúc vận)", () => {
    expect(scene).toContain(
      "return this.castVisuals(def, m.by, m.x, m.y, m.angle, m.range, m.lv);",
    );
    expect(scene).toContain(
      "this.castVisuals(def, plan.by, x, y, plan.angle, plan.range, plan.lv);",
    );
  });

  it("castVisuals: tính `spectacleOf` từ chiêu + `lv` + hồ sơ chất lượng + của mình, SAU kiểm tầm nhìn, rồi nhân cỡ hạt, rung chỉ khi `rung` có", () => {
    const fn = body("private castVisuals(", "private windupWatch(");
    expect(fn).toContain("lv?: unknown");
    const view = fn.indexOf("if (!this.inView(x, y, range + 96)) return;");
    const spec = fn.indexOf("spectacleOf(def, lv, {");
    expect(view, "thiếu kiểm tầm nhìn").toBeGreaterThan(0);
    expect(spec, "thiếu spectacleOf").toBeGreaterThan(view);
    for (const f of [
      "tier: q.tier",
      "shake: q.shake",
      "flashes: q.flashes",
      "reducedMotion: q.reducedMotion",
      "mine,",
    ])
      expect(fn, f).toContain(f);
    expect(fn).toContain(
      "if (spec.rung) shakeCamera(this.cameras.main, spec.rung.ms, spec.rung.bien);",
    );
    expect(fn).toContain("scale: spec.co,");
    expect(fn).toContain("emitterBudget: q.emitterBudget,");
  });

  it("hình HU KHÔNG nhân cỡ thang hào nhoáng (hình chiêu giữ cỡ vì là tầm đánh thật), chỉ thêm dư ảnh", () => {
    const fn = body("private castVisuals(", "private windupWatch(");
    const hu = body("this.hu.play({", "});");
    expect(hu).not.toMatch(/spec\.co|scale/);
    expect(hu).toContain("ghosts: spec.duAnh,");
    expect(fn.indexOf("spectacleOf(")).toBeLessThan(fn.indexOf("this.hu.play({"));
  });

  it("MỌI rung màn hình đi qua `shakeCamera` (không ai gọi `cameras.main.shake(` trực tiếp): rung nhẹ không nuốt rung mạnh hơn", () => {
    const dir = path.join(root, "client/src");
    const loi: string[] = [];
    const duyet = (d: string) => {
      for (const e of fs.readdirSync(d, { withFileTypes: true })) {
        const p = path.join(d, e.name);
        if (e.isDirectory()) duyet(p);
        else if (/\.ts$/.test(e.name) && !/\.test\.ts$/.test(e.name) && e.name !== "shake.ts") {
          if (/cameras\.main\.shake\(/.test(fs.readFileSync(p, "utf8")))
            loi.push(path.relative(root, p));
        }
      }
    };
    duyet(dir);
    expect(loi).toEqual([]);
    expect(scene).toContain("shakeCamera(this.cameras.main, 320, 0.004);"); // trùm chuyển pha
    expect(fs.readFileSync(path.join(dir, "gfx/fx/fx.ts"), "utf8")).toContain(
      "shakeCamera(scene.cameras.main, r.shake.durationMs, r.shake.intensity);",
    );
  });

  it("playFxPoints chuyển `scale` của điểm sang FxOpts", () => {
    const fn = body("private playFxPoints(", "private fxSword(");
    expect(fn).toContain("scale: p.scale,");
  });
});
