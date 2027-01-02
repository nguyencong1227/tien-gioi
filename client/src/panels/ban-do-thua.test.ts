// Tấm "Bán đồ thừa" (#3883): phần nối vào cửa hàng / ui.ts / chunk và luật CSS, canh bằng đọc mã (hành vi thật do `check-ban-do-thua.mjs` kiểm trong Chrome).
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { SELL_GAP_MS } from "./ban-do-thua";

const read = (rel: string) => readFileSync(resolve(__dirname, rel), "utf8");

describe("ban-do-thua: nhịp gửi tin bán", () => {
  it("cách nhau >= 125 ms: dưới mức hồi 8 tin / giây của máy chủ (`DEFAULT_LIMIT`), không bao giờ chạm trần", () => {
    expect(SELL_GAP_MS).toBeGreaterThanOrEqual(125);
    const server = readFileSync(resolve(__dirname, "../../../server/src/rate-limit.ts"), "utf8");
    expect(server).toMatch(/DEFAULT_LIMIT: Limit = \{ perSec: 8,/);
    expect(server).not.toMatch(/\bsell:/); // tin `sell` vẫn dùng mức mặc định (nếu đổi, xét lại SELL_GAP_MS)
  });

  it("gửi bằng hẹn giờ từng món và kiểm lại túi trước mỗi tin (`rowStillValid`), không gửi dồn một vòng lặp", () => {
    const src = read("./ban-do-thua.ts");
    expect(src).toContain("window.setTimeout(step, SELL_GAP_MS)");
    expect(src).toContain("rowStillValid(d.invSlots(), r)");
  });
});

describe("ban-do-thua: nối vào cửa hàng, ui.ts và chunk", () => {
  it("nút chỉ ở tab Bán, mặc định ẩn; cửa hàng tự dựng hàm giữ nguyên liệu (không để chunk kia import RECIPES)", () => {
    const html = read("../../index.html");
    expect(html).toMatch(/id="shop-surplus-bar"[^>]*\bhidden\b/);
    expect(html).toContain('id="shop-surplus"');
    const shop = read("./shop-forge-modal.ts");
    expect(shop).toContain('$("shop-surplus-bar").hidden = shopTab !== "sell"');
    expect(shop).toContain("openSurplus(shopNpcId, recipeKeep)");
  });

  it("ui.ts: runner ở chunk menu-moi-dao-the, không phụ thuộc cờ ?menu=moi; cửa hàng đóng thì tấm đóng theo", () => {
    const ui = read("../ui.ts");
    expect(ui).toMatch(/banDoThuaRunner = createPanelRunner\(menuMoiDaoThe/);
    expect(ui).toMatch(
      /banDoThuaRunner\.run\(\(m\) => m\.banDoThua\.close\(false\), \{ load: false \}\)/,
    );
    expect(read("../menu-moi-dao-the.ts")).toContain(
      'export * as banDoThua from "./panels/ban-do-thua"',
    );
    expect(ui).toMatch(/locked: \(\) => lockedItems/);
  });

  it("chunk có trần riêng đủ chứa tấm (ngân sách)", () => {
    const budget = JSON.parse(read("../../perf-budget.json"));
    expect(budget.static.lazyOnDemand["menu-moi-dao-the"]).toBeGreaterThanOrEqual(11);
    const sum = Object.entries(budget.static.lazyOnDemand as Record<string, number>)
      .filter(([k]) => k.startsWith("menu-moi-"))
      .reduce((n, [, v]) => n + v, 0);
    expect(sum).toBeLessThanOrEqual(30);
  });
});

describe("ban-do-thua: CSS", () => {
  const css = read("../ban-do-thua.css").replace(/\/\*[\s\S]*?\*\//g, "");
  const num = (sel: string, prop: string) =>
    Number(
      css.match(new RegExp(`${sel.replace(/\./g, "\\.")} \\{[^}]*${prop}:\\s*(\\d+)`))?.[1] ?? 0,
    );
  it("nổi trên cửa hàng (.modal-box z 22) và dưới hộp xác nhận (.act-confirm z 10010)", () => {
    const z = num(".bdt", "z-index");
    expect(z).toBeGreaterThan(22);
    expect(z).toBeLessThan(10010);
  });
  it("đích chạm: hàng >= 56, nút >= 48, ô đánh dấu >= 24", () => {
    expect(num(".bdt-pick", "min-height")).toBeGreaterThanOrEqual(56);
    expect(num(".bdt-ok,\n.bdt-later", "min-height")).toBeGreaterThanOrEqual(48);
    expect(num(".bdt-pick input", "width")).toBeGreaterThanOrEqual(24);
  });
  it("nút ở cửa hàng (gói khởi động) cao >= 48", () => {
    const style = read("../style.css");
    expect(style).toMatch(/\.shop-surplus-btn \{[^}]*min-height: 48px/);
  });
});
