// Canh nối mã: che khuất sau cây tính theo THÂN THẬT của người chơi, không theo ô ghép có lề (gói v2, nit của A ở #3119). `occlusionSize` đã có test thuần ở `avatar-offsets.test.ts`;
// ở đây canh chỗ nối vào `stepOcclusion` của `WorldScene.ts`.
import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const scene = fs.readFileSync(path.join(root, "client/src/scenes/WorldScene.ts"), "utf8");

describe("canh nối mã: che khuất theo thân thật ở WorldScene.ts", () => {
  it("`stepOcclusion`: chủ thể dùng `occlusionSize` với lề của ô ghép CHỈ khi sprite đang dùng trang ghép (khoá `avatar-page-`), còn lại không lề", () => {
    const i = scene.indexOf("const add = (e: Entity | undefined) => {");
    expect(i, "không thấy `add` của stepOcclusion").toBeGreaterThan(0);
    const body = scene.slice(i, i + 1400);
    expect(body).toContain("sp.texture.key.startsWith(AVATAR_PAGE_KEY_PREFIX)");
    // `?.` (không truy cập thẳng): `world-wiring.test.ts` chỉ cho HAI chỗ `this.avatar.` thẳng (`diagonals` / `frame`); thiếu hệ ngoại hình thì không lề
    expect(body).toContain("this.avatar?.cellPad() ?? NO_PAD");
    expect(body).toContain(": NO_PAD");
    expect(body).toContain(
      "occlusionSize(sp.displayWidth, sp.displayHeight, sp.scaleX, sp.scaleY, pad)",
    );
    expect(body).toContain("s.w = t.w;");
    expect(body).toContain("s.h = 12 + t.halfH;");
    // không còn đọc thẳng displayWidth / displayHeight làm cỡ chủ thể
    expect(body).not.toContain("s.w = e.sprite.displayWidth");
  });
});
