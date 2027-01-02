import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { MENU_MOI_CLASS, applyMenuMoi } from "./menu-moi-flag";

describe("lớp bảng menu kiểu mới (mục 151, bật mặc định sau khi xoá bảng cũ)", () => {
  it("applyMenuMoi gắn lớp `menu-moi` (idempotent), không ném lỗi khi thiếu phần tử gốc", () => {
    const set = new Set<string>();
    const root = { classList: { add: (name: string) => set.add(name) } };
    applyMenuMoi(root);
    applyMenuMoi(root);
    expect([...set]).toEqual([MENU_MOI_CLASS]);
    expect(MENU_MOI_CLASS).toBe("menu-moi");
    expect(() => applyMenuMoi(null)).not.toThrow();
    expect(() => applyMenuMoi(undefined)).not.toThrow();
  });

  it("main.ts áp lớp sớm (trước initDisplay) bằng đúng hàm này, không còn đọc `location.search`", () => {
    const main = readFileSync(new URL("./main.ts", import.meta.url), "utf-8");
    expect(main).toMatch(/import \{ applyMenuMoi \} from "\.\/menu-moi-flag"/);
    expect(main).toMatch(/applyMenuMoi\(document\.documentElement\)/);
    expect(main.indexOf("applyMenuMoi(document")).toBeLessThan(main.indexOf("initDisplay();"));
  });

  it("không còn cờ: không ai đọc `menuMoiOn` / `?menu=cu` ở mã nguồn client", () => {
    for (const f of ["./ui.ts", "./main.ts", "./panels/panel-tabs.ts", "./panels/dao-the-moi.ts"]) {
      const src = readFileSync(new URL(f, import.meta.url), "utf-8");
      expect(src, f).not.toMatch(/menuMoiOn\(/);
      expect(src, f).not.toMatch(/parseMenuMoi/);
    }
  });
});
