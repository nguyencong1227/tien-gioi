import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const scene = readFileSync(new URL("./scenes/WorldScene.ts", import.meta.url), "utf8");

/** Canh nối mã #2938; hành vi thật (vòng `sc.update` trong Chrome) ở `client/scripts/check-quai-cay.mjs`. */
describe("canh nối mã: quái đang gồng / đang bị nhắm / trùm không khuất sau cây", () => {
  it("tin `warn` được nhận thì đánh dấu quái ở gốc vùng báo", () => {
    expect(scene).toContain(
      "if (this.telegraphs.warn(m, this.time.now, this.rttMs())) this.markWarning(m);",
    );
  });
  it("vòng đồng bộ quái đặt độ sâu qua `monsterDepth`", () => {
    expect(scene).toContain(
      "e.root.setDepth(this.monsterDepth(e, !!def.boss, this.lockedTargetId === id));",
    );
  });
});
