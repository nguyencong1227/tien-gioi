// Hàm tra tên -> hình của bảng Menu mới (#3889): bảng tên khớp thẻ UI-11, đường lùi khi thẻ chưa duyệt, đường dùng dải khi đã duyệt.
import fs from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import {
  BIEU_TUONG_MENU,
  BIEU_TUONG_SO_LIEU,
  CO_SO_HINH,
  CO_SO_NEN,
  DA_DUYET,
  DAU_NHO,
  bieuTuongMenu,
  coCuaTong,
  coHieuTong,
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

describe("cờ hiệu tông môn (UI-14)", () => {
  const ve = (ten: string, lan?: 1 | 2 | 3, duyet?: boolean) =>
    coHieuTong(gia, ten, lan, duyet) as unknown as Gia;
  const TEN = Array.from({ length: 600 }, (_, i) => `T${i.toString(36)}`);

  it("số nền, số hình khớp mã vẽ", async () => {
    const m = (await import(/* @vite-ignore */ new URL("../scripts/giao-dien/co-hieu.mjs", import.meta.url).href)) as { CO_NEN: unknown[]; CO_HINH: unknown[] }; // prettier-ignore
    expect([m.CO_NEN.length, m.CO_HINH.length]).toEqual([CO_SO_NEN, CO_SO_HINH]);
  });

  it("một biệt hiệu luôn ra một cờ, không kể hoa thường hay cách gõ dấu; giá trị ghim để bản sau không lỡ đổi cờ của mọi tông", () => {
    expect(coCuaTong("Kiếm")).toEqual(coCuaTong("KIẾM"));
    expect(coCuaTong("Kiếm".normalize("NFD"))).toEqual(coCuaTong("Kiếm"));
    expect(["Kiếm", "LHM", "abc"].map(coCuaTong)).toEqual([[7, 2], [3, 3], [6, 0]]); // prettier-ignore
  });

  it("chia đều: dùng hết 108 kiểu, không kiểu nào gom quá 3 lần mức trung bình", () => {
    const dem = new Map<string, number>();
    for (const t of TEN) {
      const [n, h] = coCuaTong(t);
      expect(n >= 0 && n < CO_SO_NEN && h >= 0 && h < CO_SO_HINH).toBe(true);
      dem.set(`${n}/${h}`, (dem.get(`${n}/${h}`) ?? 0) + 1);
    }
    expect(dem.size).toBeGreaterThanOrEqual(104);
    expect(Math.max(...dem.values())).toBeLessThanOrEqual((3 * TEN.length) / 108);
  });

  it("đã duyệt: hình thêu nằm TRÊN nền, đúng khung ở mọi cỡ; chưa duyệt: hình nét, không tải dải", () => {
    const [n, h] = coCuaTong("LHM");
    for (const lan of [1, 2, 3] as const) {
      const css = ve("LHM", lan, true).style.cssText;
      const o = [...css.matchAll(/co-hieu\.png"\) (-?\d+)px 0\/auto (\d+)px/g)].map((m) => [+m[1]!, +m[2]!]); // prettier-ignore
      expect(o).toEqual([[-(CO_SO_NEN + h) * 24 * lan, 32 * lan], [-n * 24 * lan + 0, 32 * lan]]); // prettier-ignore
      expect(css).toContain(`width:${24 * lan}px;height:${32 * lan}px`);
    }
    const cu = ve("LHM", 2, false);
    expect(cu.innerHTML).toContain("#i-sect");
    expect(cu.style.cssText).not.toContain("url(");
    expect(cu.attrs["aria-hidden"]).toBe("true");
  });

  it("biệt hiệu lạ không lọt vào HTML hay CSS", () => {
    const xau = '"><img src=x>;url(//a)';
    for (const d of [false, true]) {
      const el = ve(xau, 2, d);
      expect(el.innerHTML + el.style.cssText).not.toMatch(/img|\/\/a/);
    }
  });

  it("cờ duyệt chỉ bật khi dải đã nằm trong tài sản của game", () => {
    const co = fs.existsSync(fileURLToPath(new URL("../public/assets/menu/co-hieu.png", import.meta.url))); // prettier-ignore
    expect(DA_DUYET["co-hieu"]).toBe(co);
    expect(ve("LHM").style.cssText.includes("url(")).toBe(co);
  });
});
