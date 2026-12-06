import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { optionTag, skipHintText } from "./dialog-opt";

describe("skipHintText: gợi ý theo cách nhập", () => {
  it("cảm ứng: Chạm; chuột / bàn phím / thiếu / lạ: Enter hoặc nhấp", () => {
    expect(skipHintText("touch")).toBe("Chạm để hiện hết chữ ▸");
    expect(skipHintText("mouse")).toBe("Enter hoặc nhấp để hiện hết chữ ▸");
    expect(skipHintText(undefined)).toBe("Enter hoặc nhấp để hiện hết chữ ▸");
    expect(skipHintText(null)).toBe("Enter hoặc nhấp để hiện hết chữ ▸");
    expect(skipHintText("khac")).toBe("Enter hoặc nhấp để hiện hết chữ ▸");
  });
  it("chuột không còn bảo 'Chạm'", () => {
    expect(skipHintText("mouse")).not.toMatch(/Chạm/);
  });
});

describe("optionTag: thẻ phụ dưới nhãn lựa chọn", () => {
  it("nhận / trả / rèn / bí cảnh có thẻ riêng", () => {
    expect(optionTag("accept", "Nhận nhiệm vụ: Nhập thế")?.text).toBe("Nhận việc");
    expect(optionTag("turnIn", "Trả nhiệm vụ: Nhập thế")?.text).toBe("Trả thưởng");
    expect(optionTag("forge", "Rèn đồ")?.text).toBe("Lò rèn");
    expect(optionTag("dungeon", "Vào bí cảnh")?.text).toBe("Bí cảnh");
  });
  it("bí cảnh bị khoá: thẻ đỏ 'Chưa đủ điều kiện'", () => {
    const t = optionTag("dungeon", "Vào bí cảnh", true);
    expect(t?.text).toBe("Chưa đủ điều kiện");
    expect(t?.color).toBe("#fca5a5");
  });
  it("thẻ TRÙNG nhãn thì bỏ: nút 'Cửa hàng' không in thêm 'Cửa hàng' (kể cả khác hoa thường / dấu cách thừa)", () => {
    expect(optionTag("shop", "Cửa hàng")).toBeNull();
    expect(optionTag("shop", "  cửa hàng ")).toBeNull();
  });
  it("cửa hàng có nhãn khác thì vẫn có thẻ; lựa chọn không có thẻ (đổi đồ, rời đi): null", () => {
    expect(optionTag("shop", "Xem hàng")?.text).toBe("Cửa hàng");
    expect(optionTag("trade", "Đổi 5 Lông thỏ lấy 1 Hồi Huyết Đan")).toBeNull();
    expect(optionTag("close", "Rời đi")).toBeNull();
  });
});

describe("thẻ chức danh NPC ở đầu hộp thoại (.dlg-badge)", () => {
  // Chơi thử người mới 06/12, điện thoại 390 px: tên dài ("Lâm Thanh Tùng") + chân dung + nút đóng hết chỗ, thẻ inline bị ngắt đôi ("Trưởng" ở dòng tên, "trấn" rớt xuống dòng dưới, mỗi mảnh một nền)
  const css = readFileSync(new URL("./style.css", import.meta.url), "utf-8");
  const rule = /\n\.dlg-badge \{([^}]*)\}/.exec(css)?.[1] ?? "";

  it("không bị ngắt đôi giữa hai dòng: inline-block (một khối), hết chỗ thì cả thẻ xuống dòng", () => {
    expect(rule, "thiếu luật .dlg-badge").not.toBe("");
    expect(rule).toMatch(/display:\s*inline-block/);
  });

  it("KHÔNG nowrap: ở 320 px thẻ 'Trạm trưởng Vọng Sương' (184 px) tràn đè nút Đóng 28 px; để thẻ tự gói chữ trong khối", () => {
    expect(rule).not.toMatch(/white-space:\s*nowrap/);
  });
});
