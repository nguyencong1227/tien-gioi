// Khung HUD của Vô Nhai Uyên dùng CHUNG `#dungeon-hud` của bí cảnh (#2056, không hình mới): các id mà `ui.ts` đụng tới phải CÓ trong `index.html`, nút Rời của tháp gửi `towerLeave`
// (không phải `dungeonLeave`), `WorldScene` đăng ký tin và nối hai nút, và khi thu gọn ở điện thoại nút Lên tầng kế KHÔNG bị ẩn (đội trưởng không phải mở bảng ra mới bấm được).
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";

const read = (p: string) => fs.readFileSync(path.resolve(__dirname, p), "utf8");
const html = read("../index.html");
const css = read("./style.css");
const ui = read("./ui.ts");
const scene = read("./scenes/WorldScene.ts");
const prompts = read("./prompts.ts");

/** Thân hàm `onTowerState` trong `ui.ts` (từ khai báo tới `isTowerActive`). */
const towerBody = ui.slice(
  ui.indexOf("  onTowerState(raw: unknown) {"),
  ui.indexOf("  isTowerActive(): boolean {"),
);

describe("HUD tháp dùng chung khung bí cảnh", () => {
  it("mọi id mà onTowerState / hideDungeonHud đụng tới đều có trong index.html", () => {
    const hide = ui.slice(
      ui.indexOf("  hideDungeonHud() {"),
      ui.indexOf("  /** Xử lý kết thúc Bí cảnh"),
    );
    const ids = new Set<string>();
    for (const m of (towerBody + hide).matchAll(/\$\("([a-z0-9-]+)"\)/g)) ids.add(m[1]);
    expect(ids.size).toBeGreaterThan(10);
    for (const id of ids) expect(html, `thiếu id="${id}" trong index.html`).toContain(`id="${id}"`);
  });

  it("onTowerState đọc tin qua readTowerState (tin hỏng bị bỏ), không đọc trường thô", () => {
    expect(towerBody).toMatch(/const msg = readTowerState\(raw\);\s*if \(!msg\) return;/);
    expect(towerBody).not.toMatch(/raw\./);
  });

  it("chữ lấy từ DOM bằng textContent, không innerHTML (tên đội viên đến từ máy chủ)", () => {
    expect(towerBody).not.toMatch(/innerHTML|insertAdjacentHTML/);
  });

  it("nút Rời của tháp gửi towerLeave, bí cảnh vẫn gửi dungeonLeave; nút Lên tầng kế chỉ chạy khi đang ở tháp", () => {
    expect(ui).toMatch(
      /bindTap\("dhud-btn-leave-yes", \(\) => \{[\s\S]*?if \(towerMode\) callbacks\?\.onTowerLeave\?\.\(\);\s*else callbacks\?\.onDungeonLeave\?\.\(\);/,
    );
    expect(ui).toMatch(
      /bindTap\("dhud-btn-next", \(\) => \{\s*if \(towerMode\) callbacks\?\.onTowerNext\?\.\(\);/,
    );
  });

  it("WorldScene đăng ký towerState và nối hai nút với tin đúng tên", () => {
    expect(scene).toMatch(/reg\(TOWER_MSG\.state, \(m: unknown\) => ui\.onTowerState\(m\)\)/);
    expect(scene).toMatch(
      /onTowerNext: \(\) => !this\.isReconnecting && this\.room\.send\(TOWER_MSG\.next, \{\}\)/,
    );
    expect(scene).toMatch(
      /onTowerLeave: \(\) => !this\.isReconnecting && this\.room\.send\(TOWER_MSG\.leave, \{\}\)/,
    );
  });

  it("lớp phủ gục chọn câu chữ của tháp khi đang ở tháp", () => {
    expect(scene).toMatch(/ui\.isTowerActive\(\)\s*\? towerFallenDeathText\(/);
  });

  it("hideDungeonHud trả khung về dạng bí cảnh (nhãn, câu xác nhận, dòng phụ, nút Lên tầng kế, lớp in-tower)", () => {
    const hide = ui.slice(
      ui.indexOf("  hideDungeonHud() {"),
      ui.indexOf("  /** Xử lý kết thúc Bí cảnh"),
    );
    for (const must of [
      "towerMode = false",
      'classList.remove("in-tower")',
      '$("dhud-extra").hidden = true',
      '$("dhud-next-row").hidden = true',
      '"Rời Bí Cảnh"',
      '"Xác nhận rời bí cảnh về Lạc Hà?"',
    ])
      expect(hide, `hideDungeonHud thiếu ${must}`).toContain(must);
  });

  it("nút Rời / câu xác nhận của tháp không phá phím tắt: vẫn là #dhud-btn-leave(-yes/-no) trong prompts", () => {
    expect(prompts).toContain('"dhud-btn-leave-yes"');
    expect(prompts).toContain('"dhud-btn-leave-no"');
    expect(prompts).toContain('"dhud-btn-leave"');
  });

  it("thu gọn ở điện thoại: ẩn dòng phụ, GIỮ nút Lên tầng kế (không nằm trong nhóm bị ẩn)", () => {
    const hide = /#dungeon-hud\.collapsed \.dhud-members,([\s\S]*?)\{\s*display: none;/.exec(css);
    expect(hide, "thiếu luật ẩn khi thu gọn").not.toBeNull();
    expect(hide![0]).toContain(".dhud-extra");
    expect(hide![0]).not.toContain("dhud-next-row");
    expect(hide![0]).not.toContain("dhud-btn-next");
  });

  it("nút Lên tầng kế nằm NGOÀI .dhud-actions (nhóm bị ẩn khi thu gọn) và đủ lớn để chạm", () => {
    const actions = /<div class="dhud-actions">([\s\S]*?)<\/section>/.exec(html)?.[1] ?? "";
    expect(actions).not.toContain("dhud-btn-next");
    expect(html).toMatch(
      /<div id="dhud-next-row" class="dhud-next-row" hidden>\s*<button[^>]*id="dhud-btn-next"/,
    );
    const rule = /\n\.dhud-btn-next \{([^}]*)\}/.exec(css)?.[1] ?? "";
    expect(Number(/min-height:\s*(\d+)px/.exec(rule)?.[1])).toBeGreaterThanOrEqual(44);
    expect(Number(/min-width:\s*(\d+)px/.exec(rule)?.[1])).toBeGreaterThanOrEqual(44);
  });
});
