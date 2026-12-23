import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

// Bản xem trước ở TỦ NGOẠI TRANG và THỢ TÓC phải dựng người đúng như trong game: bộ y phục theo bậc pháp bào đang mặc (#2542 PR 2). Hai bảng đó là DOM nên vitest không dựng
// được; hành vi của lõi (`LookPreviewCore.setLook(gender, look, robe)`) đã có test ở `look-preview.test.ts`, test này canh ĐƯỜNG NỐI từ `Player.robe` tới lõi để không ai
// gỡ tham số `robe` (bỏ thì màn xem trước lặng lẽ quay về bộ mẫu `dao_bao`, nạp trước và trong game khác khoá nên mỗi lần mở bảng nạp lại tờ).
describe("pháp bào đi từ Player.robe tới bản xem trước ngoại hình", () => {
  const read = (p: string) => readFileSync(new URL(p, import.meta.url), "utf-8");

  it("WorldScene.getMyAppearance trả `robe` của chính mình", () => {
    expect(read("./scenes/WorldScene.ts")).toMatch(
      /getMyAppearance: \(\) => \{\s*const me = this\.me\(\);\s*return me \? \{ look: me\.look, gender: me\.gender, robe: me\.robe \} : undefined;/,
    );
  });

  it("kiểu `getMyAppearance` (ui.ts) và `getAppearance` của hai bảng khai trường `robe`", () => {
    expect(read("./ui.ts")).toMatch(
      /getMyAppearance\?: \(\) => \{ look: unknown; gender: unknown; robe\?: unknown \} \| undefined;/,
    );
    for (const f of ["./panels/wardrobe-modal.ts", "./panels/salon-modal.ts"])
      expect(read(f), f).toMatch(
        /getAppearance: \(\) => \{ look: unknown; gender: unknown; robe\?: unknown \} \| undefined;/,
      );
  });

  it("tủ ngoại trang và thợ tóc gọi `setLook(gender, <ngoại hình>, app?.robe)`", () => {
    expect(read("./panels/wardrobe-modal.ts")).toMatch(
      /ensurePreview\(\)\.core\.setLook\(gender, current, app\?\.robe\);/,
    );
    expect(read("./panels/salon-modal.ts")).toMatch(
      /ensurePreview\(\)\.core\.setLook\(gender, draft, app\?\.robe\);/,
    );
  });
});
