import { describe, expect, it } from "vitest";
import src from "../../scenes/WorldScene.ts?raw";

/** Thân hàm `name` của cảnh, tới dấu đóng ở cùng mức thụt. */
const body = (name: string): string => {
  const i = src.indexOf(`  private ${name}(`);
  expect(i, name).toBeGreaterThan(0);
  return src.slice(i, src.indexOf("\n  }\n", i));
};

describe("canh nối mã: hình đòn quái thường ở WorldScene.ts (#2942)", () => {
  it("quái vừa xuất hiện thì xin tờ; bậc Thấp không dùng", () => {
    expect(body("syncMonsters")).toMatch(
      /\n {8}this\.resetMonTint\(e\);.*\n {8}this\.monFx\.want\(m\.kind\);/,
    );
    expect(src).toMatch(/new MonFxStore\(this, \(\) => getQuality\(\)\.tier !== "low"\)/);
  });

  it("đạn lấy hình từ kho; người chơi trúng đòn thì báo lớp đạn, bù 20 px máy chủ đã trừ", () => {
    expect(src).toMatch(/boltSkin: \(element\) => this\.monFx\.ready\(boltPart\(element\)\)/);
    expect(body("onDmg")).toMatch(
      /if \(m\.toPlayer\) this\.telegraphs\.boltHit\(m\.x, m\.y \+ 20, this\.time\.now\);/,
    );
  });

  it("đòn gần: có tờ thì vẽ tờ, không thì vệt cũ", () => {
    expect(body("onFx")).toMatch(
      /this\.monFx\.ready\(meleePart\(mon\?\.monKind\)\);\s*if \(art\) return this\.melee\.play\(art, m\.x, m\.y, m\.angle, this\.time\.now\);\s*return this\.fxSlash\(/,
    );
  });

  it("chạy mỗi khung, dọn khi đổi bản đồ, và chỉ gỡ texture SAU khi đã dọn hình đang dùng", () => {
    expect(body("stepTransientFx")).toContain("\n    this.melee.update(now);");
    expect(src).toMatch(/\n {4}this\.melee\.clear\(\);\n {4}this\.telegraphs\.clear\(\);/);
    expect(src).toMatch(/\n {4}this\.attachRoom\(room\);\n {4}this\.monFx\.release\(\);/);
  });
});
