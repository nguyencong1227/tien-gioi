// Hộp xác nhận Đầu thai không được tự đóng ở Hoàng Tuyền (#2328). Phần hành vi thật: `e2e:ai-playtest-rebirth` (Chrome thật); ở đây là phần THUẦN + canh nối dây.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { shouldCloseModalsWhileDead } from "./dead-modals";

describe("shouldCloseModalsWhileDead", () => {
  it("chết thường (không Hoàng Tuyền): vẫn đóng mọi bảng ở MỖI lần (hành vi cũ giữ nguyên)", () => {
    expect(shouldCloseModalsWhileDead(true, false)).toBe(true);
  });

  it("đang ở Hoàng Tuyền: KHÔNG đóng lặp lại (giữ hộp xác nhận Đầu thai)", () => {
    expect(shouldCloseModalsWhileDead(true, true)).toBe(false);
  });

  it("còn sống: không đóng gì, dù màn Hoàng Tuyền còn mở trong khoảnh khắc đầu thai", () => {
    expect(shouldCloseModalsWhileDead(false, false)).toBe(false);
    expect(shouldCloseModalsWhileDead(false, true)).toBe(false);
  });

  it("gọi liên tiếp nhiều lần ở Hoàng Tuyền (mỗi onStateChange): không lần nào đóng", () => {
    for (let i = 0; i < 20; i++) expect(shouldCloseModalsWhileDead(true, true)).toBe(false);
  });
});

describe("nối dây: reconcile() đi qua shouldCloseModalsWhileDead", () => {
  const scene = readFileSync(new URL("./scenes/WorldScene.ts", import.meta.url), "utf8");
  const start = scene.indexOf("private reconcile()");
  const body = scene.slice(start, scene.indexOf("\n  }\n", start));

  it("nhánh me.dead KHÔNG gọi ui.closeAllModals() trần (nếu không thì hộp Đầu thai lại tự đóng)", () => {
    expect(start).toBeGreaterThan(0);
    const dead = body.indexOf("if (me.dead)");
    expect(dead).toBeGreaterThan(0);
    const deadBranch = body.slice(dead, body.indexOf("return;", dead));
    expect(deadBranch).toContain("shouldCloseModalsWhileDead(me.dead, ui.isLimboOpen())");
    // mọi lệnh gọi closeAllModals trong nhánh đều nằm sau điều kiện đó
    for (const m of deadBranch.matchAll(/ui\.closeAllModals\(\)/g)) {
      const before = deadBranch.slice(0, m.index);
      expect(before.lastIndexOf("shouldCloseModalsWhileDead(")).toBeGreaterThan(
        before.lastIndexOf(";"),
      );
    }
  });
});
