// Canh nối mã của hình chiêu TRÙM CT (#2987, CT lát 3) ở `WorldScene.ts`: `ct-plan.ts` / `ct-layer.ts` thuần đã có test; những chỗ nối vào cảnh chỉ kiểm được bằng cách đọc mã
// (đột biến `void 0` đúng dòng nối phải ĐỎ ca tương ứng, bài học #1641 / #1650).
import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const scene = fs.readFileSync(path.join(root, "client/src/scenes/WorldScene.ts"), "utf8");

/** Thân `case "<kind>"` của `onFx` tới `case` kế tiếp. */
function caseBody(kind: string): string {
  const i = scene.indexOf(`case "${kind}":`);
  const j = scene.indexOf("      case ", i + 10);
  return i >= 0 && j > i ? scene.slice(i, j) : "";
}

describe("canh nối mã: hình chiêu trùm CT ở WorldScene.ts", () => {
  it("dựng kho + lớp: texture gỡ thì sprite CT được thả; bậc, giảm chuyển động, texture còn sống, chỗ neo của trùm đều đọc từ cảnh", () => {
    expect(scene).toContain("this.ctTex = new CtTextures({");
    expect(scene).toContain("(key) => this.ctLayer?.dropKey(key)");
    const i = scene.indexOf("this.ctLayer = new CtLayer(this, {");
    expect(i).toBeGreaterThan(0);
    const body = scene.slice(i, i + 700);
    expect(body).toContain("textures: this.ctTex");
    expect(body).toContain("reduced: () => getQuality().reducedMotion");
    expect(body).toContain("alive: (key) => this.textures.exists(key)");
    expect(body).toContain("this.monsters.get(by)?.root"); // thân trùm: cùng nguồn với `bossMoments`
  });

  it("`fx bossCast`: gọi `ctLayer.onCast` với KIND của trùm (monKind), hướng đòn `m.angle`, `ms` NGUYÊN và `ms` đã rút theo RTT", () => {
    const b = caseBody("bossCast");
    expect(b).not.toBe("");
    // lệnh gọi phải đứng MỘT MÌNH thành câu lệnh (không bị bọc điều kiện / `&&` vô hiệu)
    expect(b, "thiếu nối bossCast -> CT").toMatch(/\n\s*this\.ctLayer\.onCast\(\{/);
    const i = b.indexOf("this.ctLayer.onCast({");
    const call = b.slice(i, b.indexOf("});", i));
    expect(call).toContain("this.monsters.get(m.by)?.monKind");
    expect(call).toContain("angle: m.angle");
    expect(call).toContain("ms: m.ms");
    expect(call).toContain("shownMs: warnShownMs(m.ms, this.rttMs())");
    expect(call).toContain("now: this.time.now");
    // vẫn gọi thanh trùm + tiếng như cũ (CT chỉ THÊM)
    expect(b).toContain("this.bossFx.onCast(");
    expect(b).toContain("this.bossCastSound(m)");
  });

  it("`fx warn`: vùng báo của máy chủ vẫn vẽ TRƯỚC (CT chỉ thêm); chỉ `warn` TRÒN được đưa cho CT, kèm `ms` nguyên và đã rút theo RTT", () => {
    const b = caseBody("warn");
    expect(b).not.toBe("");
    const tele = b.indexOf("this.telegraphs.warn(");
    const ct = b.indexOf("this.ctLayer.onWarn({");
    expect(tele).toBeGreaterThan(0);
    expect(ct, "thiếu nối warn -> CT").toBeGreaterThan(tele);
    // đúng một điều kiện duy nhất `m.shape === "circle"` ngay trước lệnh gọi (không `&&` vô hiệu, không `true`)
    expect(b).toMatch(/if \(m\.shape === "circle"\)\s+this\.ctLayer\.onWarn\(\{/);
    const call = b.slice(ct, b.indexOf("});", ct));
    for (const f of [
      "x: m.x",
      "y: m.y",
      "r: m.r",
      "ms: m.ms",
      "shownMs: warnShownMs(m.ms, this.rttMs())",
    ])
      expect(call, f).toContain(f);
  });

  it("huỷ hình chiêu chưa nổ: `bossPhase` (máy chủ bỏ chiêu đang vận), `bossHeal` bị cắt, và lúc gỡ quái trùm (huỷ hết)", () => {
    const phase = caseBody("bossPhase");
    expect(phase).not.toBe("");
    expect(phase).toMatch(/\n\s*this\.ctLayer\.cancel\(m\.by\);/);
    const heal = caseBody("bossHeal");
    expect(heal).toMatch(/if \(m\.state === "cut"\) this\.ctLayer\.cancel\(m\.by\);/);
    const del = scene.indexOf("this.monsters.delete(id);\n      this.bossFx.forget(id);");
    expect(del, "không thấy chỗ gỡ quái").toBeGreaterThan(0);
    expect(scene.slice(del, del + 300)).toMatch(/\n\s*this\.ctLayer\.cancel\(id, true\);/);
  });

  it("thanh máu trùm chọn trùm gần người chơi thì tải sẵn tờ CT của trùm đó (lần vận chiêu đầu tiên đã có hình)", () => {
    const i = scene.indexOf("private syncBossBar(");
    expect(i).toBeGreaterThan(0);
    const fn = scene.slice(i, i + 1200);
    expect(fn).toMatch(/\n\s*if \(pick\) this\.ctLayer\.prefetch\(pick\.kind\);/);
    expect(fn.indexOf("this.bossBar.update(")).toBeLessThan(fn.indexOf("this.ctLayer.prefetch("));
  });

  it("mỗi khung `ctLayer.update(now)` cạnh `hu.update`; đổi bản đồ `ctLayer.clear()`; đóng cảnh `ctLayer.destroy()` + `ctTex.clear()`; đổi bậc `ctTex.syncTier()`", () => {
    expect(scene).toMatch(/this\.hu\.update\(now\);\s*this\.ctLayer\.update\(now\);/);
    expect(scene).toMatch(/this\.hu\.clear\(\);\s*this\.ctLayer\.clear\(\);/);
    expect(scene).toMatch(/this\.ctLayer\.destroy\(\);\s*this\.ctTex\.clear\(\);/);
    expect(scene).toContain("this.ctTex?.syncTier();");
  });
});
