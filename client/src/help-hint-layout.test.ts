import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

// Chơi thử người mới 06/12 (máy tính): dòng gợi ý phím (#help) dài 878 px neo mép phải nằm ĐÈ LÊN bản đồ nhỏ (122 x 15 = 1800 px2 ở 1280 / 1366 / 1920 / 1024) và, từ ~1160 px trở xuống,
// bị cột HUD trái che đầu dòng. Nay nằm trong khoảng giữa hai khối.
describe("#help (gợi ý phím) nằm giữa cột HUD trái và bản đồ nhỏ", () => {
  const css = readFileSync(new URL("./style.css", import.meta.url), "utf-8");
  const rule = (sel: string) => {
    const i = css.indexOf(`\n${sel} {`);
    expect(i, `thiếu luật ${sel}`).toBeGreaterThanOrEqual(0);
    return css.slice(i, css.indexOf("}", i));
  };
  const px = (decl: string, prop: string) =>
    Number(new RegExp(`\\n\\s*${prop}:\\s*(\\d+)px`).exec(decl)?.[1]);

  const help = rule("#help");
  const hudW = px(rule("#hud"), "width"); // cột HUD trái
  const mapW = px(rule("#minimap-wrap"), "width"); // bản đồ nhỏ
  // lề 10 px của hai khối (top / left / right dùng max(10px, env(...)))
  const left = Number(
    /left:\s*calc\(max\(10px, env\(safe-area-inset-left\)\) \+ (\d+)px\)/.exec(help)?.[1],
  );
  const right = Number(
    /right:\s*calc\(max\(10px, env\(safe-area-inset-right\)\) \+ (\d+)px\)/.exec(help)?.[1],
  );

  it("đầu vào của phép đo còn đúng: cột HUD trái 260 px, bản đồ nhỏ 122 px (đổi thì tính lại 272 / 134)", () => {
    expect(hudW).toBe(260);
    expect(mapW).toBe(122);
  });
  it("lề trái = lề 10 + cột HUD trái + khe >= 12; lề phải = lề 10 + bản đồ nhỏ + khe >= 12", () => {
    expect(left, "thiếu left của #help").toBeGreaterThanOrEqual(hudW + 12);
    expect(right, "thiếu right của #help").toBeGreaterThanOrEqual(mapW + 12);
  });
  it("tự xuống dòng thay vì tràn: không white-space: nowrap, canh phải như trước", () => {
    expect(help).not.toMatch(/white-space:\s*nowrap/);
    expect(help).toMatch(/text-align:\s*right/);
  });
  it("vẫn ẩn trên cảm ứng và ở <= 760 px (luật có sẵn)", () => {
    expect(css).toMatch(/html\[data-input="touch"\] #help \{\s*display: none;/);
    expect(css).toMatch(
      /@media \(max-width: 760px\) and \(pointer: fine\) \{\s*#help \{\s*display: none;/,
    );
  });
});
