// Hàm tra tên -> hình của bảng Menu mới (#3889): bảng tên khớp thẻ UI-11, đường lùi khi thẻ chưa duyệt, đường dùng dải khi đã duyệt.
import fs from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import {
  BIEU_TUONG_MENU,
  BIEU_TUONG_SO_LIEU,
  DA_DUYET,
  DAU_NHO,
  bieuTuongMenu,
  dauNho,
} from "./bieu-tuong-menu";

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
/** Ba dải: [tệp, tên theo thứ tự khung, hai cỡ, hàm vẽ]. */
type Ve = (id: string, co?: number, duyet?: boolean) => Gia;
const menu: Ve = (id, co, d) =>
  bieuTuongMenu(gia, id as "suc", co as 24 | undefined, d) as unknown as Gia;
const dau: Ve = (id, co, d) => dauNho(gia, id as "moi", co as 12 | undefined, d) as unknown as Gia;
const DAI: [keyof typeof DA_DUYET, string[], [number, number], Ve][] = [
  ["bieu-tuong", BIEU_TUONG_MENU, [24, 48], menu],
  ["so-lieu", BIEU_TUONG_SO_LIEU, [24, 48], menu],
  ["dau", DAU_NHO, [12, 24], dau],
];

describe("biểu tượng menu (#3889)", () => {
  it("bảng tên trùng ĐÚNG thứ tự khung của mã vẽ UI-11..13 (lệch một ô là mọi hình sai tên)", () => {
    const ids = (tep: string) =>
      [...doc(`../scripts/giao-dien/${tep}`).matchAll(/id: "([a-z_]+)",\s*nhan/g)].map((m) => m[1]);
    expect(ids("menu.mjs")).toEqual(BIEU_TUONG_MENU);
    expect(ids("so-lieu.mjs")).toEqual([...BIEU_TUONG_SO_LIEU, ...DAU_NHO]);
  });

  it.each(DAI)(
    "%s, chưa duyệt: mọi tên đều ra hình hoặc chữ, không tải dải",
    (_, ten, [co], ve) => {
      const html = doc("../index.html");
      for (const id of ten) {
        const el = ve(id, co, false);
        const symbol = /href="#([a-z-]+)"/.exec(el.innerHTML)?.[1];
        expect((el as unknown as { className: string }).className.split(" "), id).toContain("ico"); // thiếu lớp này thì hình nét bị tô đặc
        if (symbol) expect(html, id).toContain(`<symbol id="${symbol}"`);
        else expect(el.textContent, id).not.toBe("");
        expect(el.style.cssText, id).not.toContain("url(");
      }
    },
  );

  it.each(DAI)(
    "%s, đã duyệt: cắt đúng khung của đúng tệp ở cả hai cỡ, không kèm hình cũ",
    (tep, ten, cos, ve) => {
      for (const co of cos)
        ten.forEach((id, i) => {
          const el = ve(id, co, true);
          expect(el.style.cssText).toContain(`width:${co}px;height:${co}px`);
          expect(el.style.cssText).toContain(
            `url("/assets/menu/${tep}.png") ${i ? -i * co : 0}px 0/auto ${co}px`,
          );
          expect([el.innerHTML, el.textContent]).toEqual(["", ""]);
        });
    },
  );

  it.each(DAI)(
    "%s: luôn ẩn với trình đọc màn hình (nhãn chữ ở nơi gọi), cỡ mặc định là cỡ gốc",
    (_, ten, [co], ve) => {
      for (const id of ten)
        for (const d of [false, true]) {
          const el = ve(id, undefined, d);
          expect(el.attrs["aria-hidden"]).toBe("true");
          expect(el.style.cssText).toContain(`width:${co}px`);
        }
    },
  );

  it.each(DAI)(
    "%s: cờ duyệt chỉ bật khi dải đã nằm trong tài sản của game, và không truyền cờ thì theo nó",
    (tep, ten, _co, ve) => {
      const co = fs.existsSync(fileURLToPath(new URL(`../public/assets/menu/${tep}.png`, import.meta.url))); // prettier-ignore
      expect(DA_DUYET[tep]).toBe(co);
      expect(ve(ten[0]!).style.cssText.includes("url(")).toBe(co);
    },
  );
});
