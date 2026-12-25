// Canh nối mã của hình chiêu HU ở `WorldScene.ts` (#2869 L2a): các phần thuần (`hu-fx`, `hu-textures`, `hu-io`, `hu-layer`) đã có test riêng; chỗ nối vào cảnh chỉ kiểm được bằng cách đọc nguồn.
import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const scene = fs.readFileSync(path.join(root, "client/src/scenes/WorldScene.ts"), "utf8");

/** Thân hàm bắt đầu ở `from` (tới `to` đầu tiên sau đó). */
const body = (from: string, to: string) => {
  const i = scene.indexOf(from);
  const j = scene.indexOf(to, i + 1);
  return i >= 0 && j > i ? scene.slice(i, j) : "";
};

describe("canh nối mã: hình chiêu HU ở WorldScene.ts", () => {
  it("dựng kho + lớp phát: bậc / giảm chuyển động đọc từ hồ sơ chất lượng, texture còn không hỏi bộ texture, gỡ texture thì thả sprite trước", () => {
    const i = scene.indexOf("this.huTex = new HuTextures(");
    expect(i, "thiếu HuTextures").toBeGreaterThan(0);
    const ctor = scene.slice(i, i + 900);
    expect(ctor).toContain("createHuTextureIo(browserHuIoDeps(this.textures,");
    expect(ctor).toContain("this.hu?.dropKey(key)");
    expect(ctor).toMatch(/tier: \(\) => getQuality\(\)\.tier/);
    expect(ctor).toContain("this.hu = new HuLayer(this, {");
    expect(ctor).toContain("textures: this.huTex");
    expect(ctor).toContain("reduced: () => getQuality().reducedMotion");
    expect(ctor).toContain("alive: (key) => this.textures.exists(key)");
  });

  it("lớp được cập nhật mỗi khung (cạnh các lớp hiệu ứng khác), dọn khi đổi bản đồ, giải phóng khi đóng cảnh", () => {
    expect(scene).toMatch(/this\.persists\.update\(now\);\s*this\.hu\.update\(now\);/);
    expect(scene).toMatch(/this\.persists\.clear\(\);\s*this\.hu\.clear\(\);/);
    expect(scene).toMatch(
      /this\.persists\.destroy\(\);\s*this\.hu\.destroy\(\);\s*this\.huTex\.clear\(\);/,
    );
  });

  it("dùng chiêu: phát hình HU SAU kiểm tầm nhìn, truyền chiêu / hình / tầm thật / của mình / giờ cảnh, rồi hạt hiện có vẫn phát", () => {
    const fn = body("private castVisuals(", "private windupWatch(");
    expect(fn).not.toBe("");
    const iView = fn.indexOf("if (!this.inView(x, y, range + 96)) return;");
    const iHu = fn.indexOf("this.hu.play({");
    const iFx = fn.indexOf("return this.playFxPoints(");
    expect(iView).toBeGreaterThan(0);
    expect(iHu).toBeGreaterThan(iView);
    expect(iFx).toBeGreaterThan(iHu);
    const call = fn.slice(iHu, iFx);
    for (const k of [
      "skill: def.id,",
      "shape: def.shape,",
      "reach: def.reach,",
      "range,",
      "mine,",
      "now: this.time.now,",
    ])
      expect(call, k).toContain(k);
  });

  it("đạn bay (`pbolt`): xin sprite HU TRƯỚC khi giao cho PBoltLayer, kết quả ghi vào `plan.hu` (có sprite thì không vẽ Graphics)", () => {
    const fn = body('case "pbolt"', 'case "zone"');
    expect(fn).not.toBe("");
    const iHu = fn.indexOf("plan.hu = this.hu.playBolt({");
    const iAdd = fn.indexOf("this.pbolts.add(plan, this.time.now)");
    expect(iHu).toBeGreaterThan(0);
    expect(iAdd).toBeGreaterThan(iHu);
    const call = fn.slice(iHu, iAdd);
    for (const k of ["skill: def.id,", "seg: p,", "mine: plan.mine,", "now: this.time.now,"])
      expect(call, k).toContain(k);
  });

  it("thanh kỹ năng: tải sẵn tờ của chiêu đang gắn (chỉ ô có chiêu)", () => {
    const fn = body("private updateSkillBar(", "private syncSlotKeys(");
    expect(fn).toMatch(
      /if \(v\.def\) \{\s*filled\+\+;\s*this\.hu\.prefetch\(v\.def\.id, v\.def\.shape\);/,
    );
  });
});
