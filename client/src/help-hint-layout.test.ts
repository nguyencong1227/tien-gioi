import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

// Chơi thử người mới 06/12 (máy tính): dòng gợi ý phím (#help) dài 878 px neo mép phải nằm ĐÈ LÊN bản đồ nhỏ (122 x 15 = 1800 px2 ở 1280 / 1366 / 1920 / 1024) và, từ ~1160 px trở xuống,
// bị cột HUD trái che đầu dòng. Nay nằm trong khoảng giữa hai khối: neo `right` + trần `max-width` (KHÔNG `left`: #help là nút, hộp giãn kín khoảng giữa làm thêm ~620 px vùng bấm trống ở 1920 px).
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
  const right = Number(
    /right:\s*calc\(max\(10px, env\(safe-area-inset-right\)\) \+ (\d+)px\)/.exec(help)?.[1],
  );
  // trần bề rộng: 100vw - (lề trái + HUD trái + khe) - (lề phải + bản đồ + khe)
  const cap =
    /max-width:\s*calc\(\s*100vw\s*-\s*max\(10px, env\(safe-area-inset-left\)\)\s*-\s*(\d+)px\s*-\s*max\(10px, env\(safe-area-inset-right\)\)\s*-\s*(\d+)px\s*\)/.exec(
      help,
    );

  it("đầu vào của phép đo còn đúng: cột HUD trái 260 px, bản đồ nhỏ 122 px (đổi thì tính lại 272 / 134)", () => {
    expect(hudW).toBe(260);
    expect(mapW).toBe(122);
  });
  it("lề phải = lề 10 + bản đồ nhỏ + khe >= 12; trần bề rộng trừ cả cột HUD trái (+ khe >= 12) lẫn bản đồ nhỏ", () => {
    expect(right, "thiếu right của #help").toBeGreaterThanOrEqual(mapW + 12);
    expect(cap, "thiếu max-width của #help").not.toBeNull();
    expect(Number(cap?.[1]), "trần phải trừ cột HUD trái + khe").toBeGreaterThanOrEqual(hudW + 12);
    expect(Number(cap?.[2]), "trần phải trừ bản đồ nhỏ + khe").toBeGreaterThanOrEqual(mapW + 12);
  });
  it("#help là NÚT: KHÔNG đặt `left` (hộp position: fixed giãn kín khoảng giữa, thêm vùng trống bấm được; A bắt ở review #1911)", () => {
    expect(help).not.toMatch(/\n\s*left\s*:/);
    expect(help).not.toMatch(/\n\s*width\s*:/);
  });
  it("tự xuống dòng thay vì tràn: không white-space: nowrap, canh phải như trước", () => {
    expect(help).not.toMatch(/white-space:\s*nowrap/);
    expect(help).toMatch(/text-align:\s*right/);
  });
  it("cửa sổ máy tính thấp (landscape, <= 540 px): ẩn để không đè chat gọn nằm giữa mép trên (B, check-chuot-thap.mjs 07/12)", () => {
    const m = /@media \(orientation: landscape\) and \(max-height: 540px\) \{([\s\S]*?)\n\}\n/.exec(
      css,
    );
    expect(m, "thiếu khối @media landscape + max-height: 540px").not.toBeNull();
    const block = m![1]!;
    expect(block, "chat gọn nằm giữa mép trên trong khối này").toMatch(/#chat \{[^}]*left: 50%/);
    expect(block, "#help phải ẩn trong cùng khối với chat gọn").toMatch(
      /#help \{\s*display: none;/,
    );
  });
  it("vẫn ẩn trên cảm ứng và ở <= 760 px (luật có sẵn)", () => {
    expect(css).toMatch(/html\[data-input="touch"\] #help \{\s*display: none;/);
    expect(css).toMatch(
      /@media \(max-width: 760px\) and \(pointer: fine\) \{\s*#help \{\s*display: none;/,
    );
  });
});
