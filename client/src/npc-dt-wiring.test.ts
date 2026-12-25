// Canh nối mã của NPC nhiều khung (#3114) ở `WorldScene.ts`: `npc-dt.ts` / `npc-dt-layer.ts` đã có test; những chỗ nối vào cảnh chỉ kiểm được bằng cách đọc mã
// (đột biến `void 0` đúng dòng nối phải ĐỎ ca tương ứng, bài học #1641 / #1650).
import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const scene = fs.readFileSync(path.join(root, "client/src/scenes/WorldScene.ts"), "utf8");

describe("canh nối mã: NPC nhiều khung ở WorldScene.ts", () => {
  it("dựng lớp TRƯỚC khi dựng NPC: bậc, giảm chuyển động, giờ cảnh, tầm nhìn đọc từ cảnh; `io` dùng bộ nạp chung của HU", () => {
    const i = scene.indexOf("this.npcDt = new NpcDtLayer({");
    expect(i, "thiếu NpcDtLayer").toBeGreaterThan(0);
    const body = scene.slice(i, i + 600);
    expect(body).toContain("createHuTextureIo(browserHuIoDeps(this.textures");
    expect(body).toContain("tier: () => getQuality().tier");
    expect(body).toContain("reduced: () => getQuality().reducedMotion");
    expect(body).toContain("now: () => this.time.now");
    expect(body).toContain("inView: (x, y, pad) => this.inView(x, y, pad)");
    // phải dựng trước lần dựng bản đồ ĐẦU TIÊN lúc chạy (`create` gọi `buildMapVisuals()` -> `spawnNpcs()` -> `npcDt.bind`): đứng sau là lỗi ném lúc vào game (E2E Chrome thật bắt được),
    // vị trí văn bản của chính hàm `spawnNpcs` không nói lên thứ tự chạy
    const create = scene.indexOf("  create() {");
    expect(i).toBeGreaterThan(create);
    expect(i).toBeLessThan(scene.indexOf("this.buildMapVisuals();", create));
  });

  it("cuối `spawnNpcs`: `npcDt.bind` chỉ NPC đang dùng hình đứng `npc-<id>` và KHÔNG phải thân riêng; sau khi NPC cũ đã bị huỷ", () => {
    const i = scene.indexOf("private spawnNpcs() {");
    const fn = scene.slice(i, scene.indexOf("private createNavArrow() {", i));
    const destroyOld = fn.indexOf("ne.root.destroy()");
    const bind = fn.indexOf("this.npcDt.bind(");
    expect(destroyOld).toBeGreaterThan(0);
    expect(bind, "thiếu bind").toBeGreaterThan(destroyOld);
    const call = fn.slice(bind);
    expect(call).toContain("ne.sprite.texture.key === `npc-${n.id}`");
    expect(call).toContain("!hasPrivateNpcArt(n.id)");
    expect(call).toContain("staticKey: `npc-${n.id}`");
    expect(fn).toMatch(/\n\s*this\.npcDt\.bind\(/); // đứng một mình (không bị bọc điều kiện vô hiệu)
  });

  it("mỗi KHUNG `npcDt.update()` (không theo nhịp 150 ms của `lastAuxSync`: động tác 95-190 ms/khung)", () => {
    const i = scene.indexOf("this.npcDt.update();");
    expect(i, "thiếu update").toBeGreaterThan(0);
    const aux = scene.indexOf("if (this.time.now - this.lastAuxSync >= 150) {");
    expect(i).toBeLessThan(aux);
    expect(i).toBeGreaterThan(scene.indexOf("this.stepTransientFx(this.time.now);"));
    expect(scene.slice(Math.max(0, i - 40), i)).toMatch(/\n\s*$/); // đứng một mình trên dòng
  });

  it("đổi bậc: `npcDt?.syncTier()` trong `onQualityChange`; đóng cảnh: `npcDt.destroy()`", () => {
    expect(scene).toContain("this.npcDt?.syncTier();");
    const q = scene.indexOf("const offQuality = onQualityChange(() => {");
    expect(scene.indexOf("this.npcDt?.syncTier();")).toBeGreaterThan(q);
    expect(scene).toMatch(/this\.trTex\.clear\(\);\s*this\.npcDt\.destroy\(\);/);
  });
});
