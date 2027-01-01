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
      /this\.monFx\.ready\(meleePart\(mon\?\.monKind\)\);\s*if \(art\)\s+return this\.melee\.play\(\s*art,\s*m\.x,\s*m\.y,\s*m\.angle,\s*this\.time\.now,\s*meleeShift\(mon\?\.monKind\),\s*meleeArt\(mon\?\.monKind\),\s*\);\s*return this\.fxMonSlash\(/,
    );
  });

  it("chạy mỗi khung, dọn khi đổi bản đồ, và chỉ gỡ texture SAU khi đã dọn hình đang dùng", () => {
    expect(body("stepTransientFx")).toContain("\n    this.melee.update(now);");
    expect(src).toMatch(/\n {4}this\.melee\.clear\(\);\n {4}this\.telegraphs\.clear\(\);/);
    expect(src).toMatch(/\n {4}this\.attachRoom\(room\);\n {4}this\.monFx\.release\(\);/);
  });

  it("đổi bậc đồ hoạ giữa chừng: xuống Thấp thì thôi dùng hình rồi mới gỡ texture, lên lại thì xin cho quái đang có mặt", () => {
    expect(src).toMatch(/onQualityChange\(\(\) => \{[^}]*this\.syncMonFxTier\(\);/);
    expect(body("syncMonFxTier")).toMatch(
      /tier === "low"\) \{\s*this\.melee\.clear\(\);\s*this\.telegraphs\.dropSkins\(\);\s*this\.bossMoments\?\.clear\(true\);\s*this\.playerMoments\?\.clear\(\);\s*this\.monFx\.release\(\);\s*return;\s*\}\s*for \(const e of this\.monsters\.values\(\)\) if \(e\.monKind\) this\.monFx\.want\(e\.monKind\);/,
    );
  });
});
