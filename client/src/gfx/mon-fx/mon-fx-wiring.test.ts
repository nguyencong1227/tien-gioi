import { describe, expect, it } from "vitest";
import src from "../../scenes/WorldScene.ts?raw";

/** Thân hàm `name` của cảnh, tới dấu đóng ở cùng mức thụt. */
const body = (name: string): string => {
  const i = src.indexOf(`  private ${name}(`);
  expect(i, name).toBeGreaterThan(0);
  return src.slice(i, src.indexOf("\n  }\n", i));
};

describe("canh nối mã: hình đòn quái thường ở WorldScene.ts (#2942)", () => {
  it("quái vừa xuất hiện thì xin tờ; kho biết bậc Thấp để nạp bộ rút gọn", () => {
    expect(body("syncMonsters")).toMatch(
      /\n {8}this\.resetMonTint\(e\);.*\n {8}this\.monFx\.want\(m\.kind\);/,
    );
    expect(src).toMatch(
      /new MonFx\(this, \{\s*low: \(\) => getQuality\(\)\.tier === "low",\s*reduced: \(\) => getQuality\(\)\.reducedMotion,\s*\}\);\s*this\.monFxLow = getQuality\(\)\.tier === "low";/,
    );
  });

  it("đạn lấy hình từ kho theo loài bắn (`by`); người chơi trúng đòn thì báo lớp đạn, bù 20 px máy chủ đã trừ", () => {
    expect(src).toMatch(
      /boltSkin: \(m\) => this\.monFx\.bolt\(this\.monsters\.get\(m\.by \?\? ""\)\?\.monKind, m\.element\),/,
    );
    expect(body("onDmg")).toMatch(
      /if \(m\.toPlayer\) this\.telegraphs\.boltHit\(m\.x, m\.y \+ 20, this\.time\.now\);/,
    );
  });

  it("đòn quái: cổng vẽ được (lao hoặc đòn gần) thì thôi, không thì vệt cũ; người trúng cú lao có hình trúng đúng chỗ (máy chủ gửi y trừ 20)", () => {
    expect(body("onFx")).toMatch(
      /if \(this\.monFx\.strike\(mon, m\.x, m\.y, m\.angle, this\.time\.now\)\) return;\s*return this\.fxMonSlash\(/,
    );
    expect(body("onDmg")).toContain(
      "if (m.toPlayer) this.monFx.hitAt(m.x, m.y + 20, this.time.now);",
    );
  });

  it("chạy mỗi khung, dọn khi đổi bản đồ, và chỉ gỡ texture SAU khi đã dọn hình đang dùng", () => {
    expect(body("stepTransientFx")).toContain("\n    this.monFx.update(now);");
    expect(src).toMatch(/\n {4}this\.monFx\.clear\(\);\n {4}this\.telegraphs\.clear\(\);/);
    expect(src).toMatch(/\n {4}this\.attachRoom\(room\);\n {4}this\.monFx\.release\(\);/);
  });

  it("đổi bậc đồ hoạ giữa chừng: qua lại bậc Thấp thì thôi dùng hình rồi mới gỡ texture, và luôn xin lại cho quái đang có mặt", () => {
    expect(src).toMatch(/onQualityChange\(\(\) => \{[^}]*this\.syncMonFxTier\(\);/);
    expect(body("syncMonFxTier")).toMatch(
      /if \(low !== this\.monFxLow\) \{\s*this\.monFxLow = low;\s*this\.monFx\.clear\(\);\s*this\.telegraphs\.dropSkins\(\);\s*this\.monFx\.release\(\);\s*\}\s*for \(const e of this\.monsters\.values\(\)\) if \(e\.monKind\) this\.monFx\.want\(e\.monKind\);/,
    );
  });
});
