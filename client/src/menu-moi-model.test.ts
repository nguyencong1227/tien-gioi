// Mô hình Menu kiểu mới (`menu-moi-model.ts`).
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { MENU_TILES, badgeLabel, isSwipeDown, menuTiles } from "./menu-moi-model";

const all = () => true;

describe("menuTiles", () => {
  it("đủ mười một ô theo thứ tự cố định khi mọi nút đều hiện; chỉ ô Âm thanh giữ tấm mở", () => {
    const t = menuTiles({ shown: all, counts: {}, muted: false });
    expect(t.map((x) => x.btn)).toEqual(MENU_TILES.map((x) => x.btn));
    expect(t).toHaveLength(11);
    expect(t.filter((x) => x.keepOpen).map((x) => x.btn)).toEqual(["btn-mute"]);
    expect(t.every((x) => x.label !== "" && (x.icon || x.glyph))).toBe(true);
  });

  it("nút đang ẩn (Xã hội tắt, Cánh cửa chưa mở) thì ô không hiện", () => {
    const t = menuTiles({
      shown: (id) => id !== "btn-social" && id !== "btn-final-choice",
      counts: {},
      muted: false,
    });
    expect(t.map((x) => x.btn)).not.toContain("btn-social");
    expect(t.map((x) => x.btn)).not.toContain("btn-final-choice");
    expect(t).toHaveLength(9);
  });

  it("Động phủ và Linh thú: ô chỉ hiện khi nút HUD do tính năng gắn lúc chạy có mặt (tính năng tắt thì không có ô)", () => {
    const off = menuTiles({
      shown: (id) => id !== "btn-dong-phu" && id !== "btn-linh-thu",
      counts: {},
      muted: false,
    });
    expect(off.map((x) => x.btn)).not.toContain("btn-dong-phu");
    expect(off.map((x) => x.btn)).not.toContain("btn-linh-thu");
    const on = menuTiles({ shown: all, counts: {}, muted: false });
    const dp = on.find((x) => x.btn === "btn-dong-phu");
    const lt = on.find((x) => x.btn === "btn-linh-thu");
    expect(dp).toMatchObject({ label: "Động phủ", icon: "i-dongphu", badge: "", keepOpen: false });
    expect(lt).toMatchObject({ label: "Linh thú", icon: "i-linhthu", badge: "", keepOpen: false });
    // đứng liền sau Xã hội, trước Cánh cửa
    const order = on.map((x) => x.btn);
    expect(order.indexOf("btn-dong-phu")).toBe(order.indexOf("btn-social") + 1);
    expect(order.indexOf("btn-linh-thu")).toBe(order.indexOf("btn-social") + 2);
  });

  it("biểu tượng của mọi ô có symbol trong index.html (ô không hình trống)", () => {
    const html = readFileSync(resolve(__dirname, "../index.html"), "utf8");
    for (const d of MENU_TILES) if (d.icon) expect(html, d.icon).toContain(`id="${d.icon}"`);
  });

  it("số báo chỉ ở ô có loại báo và chỉ khi > 0; câu đọc nói rõ là việc gì", () => {
    const t = menuTiles({ shown: all, counts: { char: 3, skills: 0, quest: 120 }, muted: false });
    const by = (b: string) => t.find((x) => x.btn === b)!;
    expect(by("btn-char").badge).toBe("3");
    expect(by("btn-char").aria).toBe("Đạo thể, 3 món mặc được ngay");
    expect(by("btn-skills").badge).toBe("");
    expect(by("btn-skills").aria).toBe("Công pháp");
    expect(by("btn-quest").badge).toBe("99+");
    expect(by("btn-quest").aria).toContain("nhiệm vụ đã đủ, về trả");
    expect(by("btn-bag").badge).toBe(""); // Túi không có loại báo
  });

  it("Âm thanh đổi nhãn và biểu tượng theo trạng thái", () => {
    const on = menuTiles({ shown: all, counts: {}, muted: false }).find(
      (x) => x.btn === "btn-mute",
    )!;
    const off = menuTiles({ shown: all, counts: {}, muted: true }).find(
      (x) => x.btn === "btn-mute",
    )!;
    expect([on.label, on.glyph]).toEqual(["Âm thanh: bật", "🔊"]);
    expect([off.label, off.glyph]).toEqual(["Âm thanh: tắt", "🔇"]);
  });
});

describe("badgeLabel", () => {
  it("0, âm, số lạ: không báo; quá 99: 99+", () => {
    for (const v of [0, -1, Number.NaN, Infinity, "3", null, undefined])
      expect(badgeLabel(v)).toBe("");
    expect(badgeLabel(1)).toBe("1");
    expect(badgeLabel(99)).toBe("99");
    expect(badgeLabel(100)).toBe("99+");
    expect(badgeLabel(2.9)).toBe("2");
  });
});

describe("isSwipeDown", () => {
  it("vuốt xuống đủ xa và chủ yếu dọc mới đóng", () => {
    expect(isSwipeDown(0, 80)).toBe(true);
    expect(isSwipeDown(20, 60)).toBe(true);
    expect(isSwipeDown(0, 59)).toBe(false); // chưa đủ xa
    expect(isSwipeDown(0, -90)).toBe(false); // vuốt lên
    expect(isSwipeDown(90, 70)).toBe(false); // chéo / ngang
    expect(isSwipeDown(Number.NaN, 80)).toBe(false);
  });
});
