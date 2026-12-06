import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { MAP_HINT_MOUSE, MAP_HINT_TOUCH, mapHint } from "./map-hint";

// Chơi thử người mới 06/12, điện thoại cảm ứng: bảng Công pháp đọc "(mũi tên + Enter) ... Delete gỡ khỏi ô", Sơn Hà Đồ đọc "Lăn chuột hoặc chụm hai ngón"
describe("mapHint: dòng gợi ý Sơn Hà Đồ theo cách nhập", () => {
  it("cảm ứng: chỉ chụm hai ngón; chuột / bàn phím / thiếu / lạ: giữ đúng chữ cũ", () => {
    expect(mapHint("touch")).toBe(MAP_HINT_TOUCH);
    expect(MAP_HINT_TOUCH).not.toMatch(/chuột/);
    expect(MAP_HINT_TOUCH).toContain("Chụm hai ngón để phóng to, kéo để di chuyển");
    for (const v of ["mouse", undefined, null, "", "khac"])
      expect(mapHint(v as string), String(v)).toBe(MAP_HINT_MOUSE);
    expect(MAP_HINT_MOUSE).toBe(
      "Mũi tên xanh là đạo hữu, đầu nhọn chỉ hướng nhìn. Lăn chuột hoặc chụm hai ngón để phóng to, kéo để di chuyển",
    );
  });
});

describe("Công pháp / Sơn Hà Đồ: chữ phím / chuột chỉ hiện cho người chơi có phím / chuột", () => {
  const flat = (x: string) => x.replace(/\s+/g, "");
  const html = flat(readFileSync(new URL("../index.html", import.meta.url), "utf-8"));
  const scene = readFileSync(new URL("./scenes/WorldScene.ts", import.meta.url), "utf-8");

  it("gợi ý bảng Công pháp: bản phím (.tap-m, mũi tên + Enter / Delete) và bản chạm (.tap-t, ô / Gỡ)", () => {
    expect(html).toContain(
      flat(
        '<span class="tap-m">Chọn chiêu (mũi tên + Enter) để xem số liệu và gắn ô, <b>Delete</b> gỡ khỏi ô. Chiêu mới học ở kinh quyển trong Túi đồ.</span>',
      ),
    );
    expect(html).toContain(
      flat(
        '<span class="tap-t">Chạm một chiêu để xem số liệu, chọn ô để gắn hoặc <b>Gỡ</b> khỏi ô. Chiêu mới học ở kinh quyển trong Túi đồ.</span>',
      ),
    );
  });
  it("WorldScene đặt dòng gợi ý bản đồ qua mapHint, không còn chuỗi cũ viết cứng", () => {
    expect(scene).toContain("mapHint(document.documentElement.dataset.input)");
    expect(scene).not.toContain('? "Mũi tên xanh là đạo hữu');
  });
});
