import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import {
  MENU_MOI_CLASS,
  MENU_MOI_DEFAULT,
  applyMenuMoi,
  menuMoiOn,
  parseMenuMoi,
  resetMenuMoiForTest,
} from "./menu-moi-flag";

describe("cờ bảng menu kiểu mới (?menu=moi, mục 151)", () => {
  it("mặc định TẮT cho tới khi đủ bốn bảng đầu (151: 'đủ thì bật mặc định')", () => {
    expect(MENU_MOI_DEFAULT).toBe(false);
    expect(parseMenuMoi("")).toBe(false);
    expect(parseMenuMoi("?perf=1")).toBe(false);
  });

  it("?menu=moi bật, ?menu=cu tắt, giá trị lạ / hoa / dư ký tự theo mặc định (so khớp chính xác)", () => {
    expect(parseMenuMoi("?menu=moi")).toBe(true);
    expect(parseMenuMoi("?a=1&menu=moi&b=2")).toBe(true);
    expect(parseMenuMoi("?menu=cu")).toBe(false);
    for (const lạ of ["?menu=MOI", "?menu=moi2", "?menu=", "?menu", "?menu=1"]) {
      expect(parseMenuMoi(lạ), lạ).toBe(MENU_MOI_DEFAULT);
    }
  });

  it("khi mặc định đổi thành bật thì ?menu=cu vẫn là cửa thoát (tham số `def`)", () => {
    expect(parseMenuMoi("?menu=cu", true)).toBe(false);
    expect(parseMenuMoi("", true)).toBe(true);
    expect(parseMenuMoi("?menu=moi", false)).toBe(true);
  });

  it("đầu vào không phải chuỗi / truy vấn hỏng không ném lỗi, về mặc định", () => {
    for (const v of [undefined, null, 0, {}, []]) expect(parseMenuMoi(v)).toBe(MENU_MOI_DEFAULT);
    expect(() => parseMenuMoi("%E0%A4%A")).not.toThrow();
  });

  it("applyMenuMoi bật / gỡ đúng lớp `menu-moi` trên phần tử gốc và trả trạng thái", () => {
    const set = new Set<string>();
    const root = {
      classList: {
        toggle: (name: string, on: boolean) => (on ? set.add(name) : set.delete(name)),
      },
    };
    expect(applyMenuMoi(root, "?menu=moi")).toBe(true);
    expect(set.has(MENU_MOI_CLASS)).toBe(true);
    expect(applyMenuMoi(root, "?menu=cu")).toBe(false);
    expect(set.has(MENU_MOI_CLASS)).toBe(false);
    expect(() => applyMenuMoi(null, "?menu=moi")).not.toThrow();
  });

  it("menuMoiOn nhớ kết quả; ngoài trình duyệt (không có location) theo mặc định", () => {
    resetMenuMoiForTest();
    expect(menuMoiOn()).toBe(MENU_MOI_DEFAULT);
    resetMenuMoiForTest();
  });

  it("main.ts áp lớp sớm (trước initDisplay) bằng đúng hàm này", () => {
    const main = readFileSync(new URL("./main.ts", import.meta.url), "utf-8");
    expect(main).toMatch(/import \{ applyMenuMoi \} from "\.\/menu-moi-flag"/);
    expect(main).toMatch(/applyMenuMoi\(document\.documentElement, location\.search\)/);
    expect(main.indexOf("applyMenuMoi(document")).toBeLessThan(main.indexOf("initDisplay();"));
  });
});
