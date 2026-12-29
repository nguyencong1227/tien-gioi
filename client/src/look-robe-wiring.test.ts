import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

// Bản xem trước ở TỦ NGOẠI TRANG và THỢ TÓC phải dựng người đúng như trong game: bộ y phục theo bậc pháp bào đang mặc (#2542 PR 2) và kiếm theo vũ khí đang trang bị
// (#2001). Hai bảng đó là DOM nên vitest không dựng được; hành vi của lõi (`LookPreviewCore.setLook(gender, look, robe, weapon)`) đã có test ở `look-preview.test.ts`, test này
// canh ĐƯỜNG NỐI từ `Player.robe` / `Player.weapon` tới lõi để không ai gỡ tham số (bỏ thì màn xem trước lặng lẽ quay về bộ mẫu `dao_bao` + kiếm mẫu, nạp trước và trong game
// khác khoá nên mỗi lần mở bảng nạp lại tờ). Gộp mọi khoảng trắng trước khi so: Prettier ngắt dòng tuỳ độ dài.
describe("pháp bào và vũ khí đi từ Player tới bản xem trước ngoại hình", () => {
  const read = (p: string) =>
    readFileSync(new URL(p, import.meta.url), "utf-8").replace(/\s+/g, " ");

  it("WorldScene.getMyAppearance trả `robe` và `weapon` của chính mình", () => {
    expect(read("./scenes/WorldScene.ts")).toMatch(
      /getMyAppearance: \(\) => \{ const me = this\.me\(\); return me \? \{ look: me\.look, gender: me\.gender, robe: me\.robe, weapon: me\.weapon \} : undefined;/,
    );
  });

  it("WorldScene dựng khoá ngoại hình lớp với `robe` VÀ `weapon`", () => {
    expect(read("./scenes/WorldScene.ts")).toMatch(
      /avatar\.lookKeyFor\(\{ look: p\.look, gender, robe, weapon, grey \}\)/,
    );
  });

  it("kiểu `getMyAppearance` (ui.ts) và `getAppearance` của hai bảng khai `robe?` và `weapon?`", () => {
    expect(read("./ui.ts")).toMatch(
      /getMyAppearance\?: \(\) => (?:\| )?\{ look: unknown; gender: unknown; robe\?: unknown; weapon\?: unknown; \} \| undefined;/,
    );
    for (const f of ["./panels/wardrobe-modal.ts", "./panels/salon-modal.ts"])
      expect(read(f), f).toMatch(
        /getAppearance: \(\) => (?:\| )?\{ look: unknown; gender: unknown; robe\?: unknown; weapon\?: unknown; \} \| undefined;/,
      );
  });

  it("tủ ngoại trang và thợ tóc gọi `setLook(gender, <ngoại hình>, app?.robe, app?.weapon)`", () => {
    expect(read("./panels/wardrobe-modal.ts")).toMatch(
      /ensurePreview\(\)\.core\.setLook\(gender, current, app\?\.robe, app\?\.weapon\);/,
    );
    expect(read("./panels/salon-modal.ts")).toMatch(
      /ensurePreview\(\)\.core\.setLook\(gender, draft, app\?\.robe, app\?\.weapon\);/,
    );
  });
});
