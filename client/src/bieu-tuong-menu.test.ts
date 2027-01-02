// Hàm tra tên -> hình của bảng Menu mới (#3889): bảng tên khớp thẻ UI-11, đường lùi khi thẻ chưa duyệt, đường dùng dải khi đã duyệt.
import fs from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { BIEU_TUONG_MENU, DA_DUYET, bieuTuongMenu } from "./bieu-tuong-menu";

const doc = (p: string) => fs.readFileSync(fileURLToPath(new URL(p, import.meta.url)), "utf-8");
/** DOM tối thiểu: chỉ những gì hàm đụng tới. */
const gia = {
  createElement: (tag: string) => {
    const attrs: Record<string, string> = {};
    return {
      tag,
      attrs,
      className: "",
      innerHTML: "",
      textContent: "",
      style: { cssText: "" },
      setAttribute: (k: string, v: string) => void (attrs[k] = v),
    };
  },
} as unknown as Document;
type Gia = { attrs: Record<string, string>; innerHTML: string; textContent: string; style: { cssText: string } }; // prettier-ignore
const ve = (...a: [(typeof BIEU_TUONG_MENU)[number], (24 | 48)?, boolean?]) =>
  bieuTuongMenu(gia, ...a) as unknown as Gia;

describe("biểu tượng menu (#3889)", () => {
  it("bảng tên trùng ĐÚNG thứ tự khung của mã vẽ UI-11 (lệch một ô là mọi hình sai tên)", () => {
    const ids = [...doc("../scripts/giao-dien/menu.mjs").matchAll(/\{ id: "([a-z_]+)", nhan/g)];
    expect(ids.map((m) => m[1])).toEqual(BIEU_TUONG_MENU);
  });

  it("chưa duyệt: mọi tên đều ra hình hoặc chữ, symbol có thật trong index.html, không tải dải", () => {
    const html = doc("../index.html");
    for (const id of BIEU_TUONG_MENU) {
      const el = ve(id, 24, false);
      const symbol = /href="#([a-z-]+)"/.exec(el.innerHTML)?.[1];
      expect((el as unknown as { className: string }).className.split(" "), id).toContain("ico"); // thiếu lớp này thì hình nét bị tô đặc
      if (symbol) expect(html, id).toContain(`<symbol id="${symbol}"`);
      else expect(el.textContent, id).not.toBe("");
      expect(el.style.cssText, id).not.toContain("url(");
    }
  });

  it("đã duyệt: cắt đúng khung ở cả hai cỡ, không kèm hình cũ", () => {
    for (const co of [24, 48] as const)
      BIEU_TUONG_MENU.forEach((id, i) => {
        const el = ve(id, co, true);
        expect(el.style.cssText).toContain(`width:${co}px;height:${co}px`);
        expect(el.style.cssText).toContain(`${i ? -i * co : 0}px 0/auto ${co}px`);
        expect([el.innerHTML, el.textContent]).toEqual(["", ""]);
      });
  });

  it("luôn ẩn với trình đọc màn hình (nhãn chữ ở nơi gọi)", () => {
    for (const id of BIEU_TUONG_MENU)
      for (const d of [false, true]) expect(ve(id, 24, d).attrs["aria-hidden"]).toBe("true");
  });

  it("cờ duyệt chỉ bật khi dải đã nằm trong tài sản của game", () => {
    const co = fs.existsSync(fileURLToPath(new URL("../public/assets/menu/bieu-tuong.png", import.meta.url))); // prettier-ignore
    expect(DA_DUYET).toBe(co);
  });
});
