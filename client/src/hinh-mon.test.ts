import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

// Khung hiện hình món đồ (#3919): hình nằm thẳng trên nền tối của ô, không viên bi cùng màu, không bo tròn cắt góc, cỡ hợp với hình gốc 24 x 24.
const CSS = fs
  .readFileSync(path.join(__dirname, "style.css"), "utf8")
  .replace(/\/\*[\s\S]*?\*\//g, "");
const UI = fs.readFileSync(path.join(__dirname, "ui.ts"), "utf8");

/** Khai báo của luật có ĐÚNG bộ chọn này (luật sau đè luật trước). */
function luat(sel: string): Record<string, string> {
  const ra: Record<string, string> = {};
  for (const m of CSS.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
    if (m[1]!.trim().replace(/\s+/g, " ") !== sel) continue;
    for (const d of m[2]!.split(";")) {
      const i = d.indexOf(":");
      if (i > 0) ra[d.slice(0, i).trim()] = d.slice(i + 1).trim();
    }
  }
  return ra;
}

describe("khung hình món đồ (.hinh-mon)", () => {
  it("applyItemVisual gắn lớp và chỉ đặt hình món, không lót màu của món", () => {
    const than = UI.slice(UI.indexOf("function applyItemVisual"), UI.indexOf("function getCtx"));
    expect(than).toContain('classList.toggle("hinh-mon", !!def)');
    expect(than).toContain("/assets/items/${def.id}.png");
    expect(than).not.toMatch(/gradient|backgroundColor|def\.color/);
  });

  it("kinh quyển hiện hình của chiêu nó dạy (#3876); đổi sang món khác thì xoá cỡ và vị trí nền cũ", () => {
    const than = UI.slice(UI.indexOf("function applyItemVisual"), UI.indexOf("function getCtx"));
    expect(than).toContain("nenKinhQuyen(def?.teaches, hinh)");
    const xoa = than.indexOf('el.style.background = kinh ?? ""');
    expect(xoa).toBeGreaterThan(-1);
    expect(than.indexOf("el.style.backgroundImage = hinh")).toBeGreaterThan(xoa);
    expect(luat(".hinh-mon.hinh-kinh")["image-rendering"]).toBe("auto");
  });

  it("không bo tròn, không nền riêng, không bóng trong; đứng SAU mọi luật ô cùng độ ưu tiên", () => {
    const l = luat(".hinh-mon.hinh-mon");
    expect(l["border-radius"]).toBe("0");
    expect(l["background-color"]).toBe("transparent");
    expect(l["box-shadow"]).toBe("none");
    expect(l["background-size"]).toBe("contain");
    const cho = CSS.indexOf(".hinh-mon.hinh-mon {");
    for (const o of [".slot-icon {", ".qicon {"]) expect(CSS.lastIndexOf(o)).toBeLessThan(cho);
  });

  it("mọi ô để hình là 24 hoặc 36 px", () => {
    for (const sel of [
      ".qslot .qicon",
      ".inv-slot .slot-icon",
      'html[data-form="phone"][data-orient="portrait"] .inv-slot .slot-icon',
      ".equip-slot-card .slot-icon",
      ".char-bag-left .slot-icon",
      ".forge-item-info .slot-icon",
      ".shop-card-left .slot-icon",
      ".gain-item i.hinh-mon",
    ]) {
      const l = luat(sel);
      expect(["24px", "36px"], sel).toContain(l.width);
      expect(l.height, sel).toBe(l.width);
    }
  });

  it("màn 3x: 40 px = đúng 5 lần hình gốc, chỗ chiếm trong ô vẫn là 36 px", () => {
    const i = CSS.indexOf("@media (min-resolution: 3dppx)");
    expect(i).toBeGreaterThan(-1);
    const l = luat(".slot-icon.hinh-mon.hinh-mon.hinh-mon.hinh-mon");
    expect([l.width, l.height, l.margin]).toEqual(["40px", "40px", "-2px"]);
    expect((Number.parseInt(l.width!) * 3) % 24).toBe(0);
  });

  it("dấu độ hiếm nổi trên hình nhưng không lọt ra ngoài ô", () => {
    const dau = luat(".inv-slot[data-rbadge]::before, .equip-slot-card[data-rbadge]::before");
    expect(dau["z-index"]).toBe("1");
    expect(luat(".inv-slot").isolation).toBe("isolate");
    expect(luat(".equip-slot-card").isolation).toBe("isolate");
  });

  it("dòng nhận đồ có tên dài không ép nhỏ hình món", () => {
    expect(luat(".gain-item i.hinh-mon").flex).toBe("none");
  });

  it("hàng trang bị trong túi không bị ép thấp hơn chữ", () => {
    expect(luat(".char-bag-item")["flex-shrink"]).toBe("0");
  });
});
