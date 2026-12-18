// Test bộ lọc nhiễu console thuần của bộ chơi thử AI (#1195 — hỗ trợ #1194). Mỗi ca là một răng:
// nếu đột biến `filterConsoleNoise` (bỏ bộ lọc nhiễu / nới matcher bắt mọi dòng / không cắt dòng đầu),
// ca tương ứng chuyển đỏ — chứng minh bộ lọc CÓ loại nhiễu thật (rớt ghế nối lại, bot vào bí cảnh) và
// GIỮ tín hiệu thật, không để nhiễu che mất lỗi game. Đột biến chứng minh ghi ở cuối ghi chú Dev H
// (chạy trên mã thật đã commit).
import { describe, expect, it } from "vitest";
import { filterConsoleNoise } from "./detectors";

describe("filterConsoleNoise — bỏ nhiễu console quen thuộc", () => {
  it("bỏ dòng `seat reservation expired` (rớt ghế nối lại, KHÔNG phải lỗi game)", () => {
    expect(filterConsoleNoise(["seat reservation expired."])).toEqual([]);
  });

  it("bỏ dòng `reconnection token invalid or expired`", () => {
    expect(filterConsoleNoise(["Error: reconnection token invalid or expired"])).toEqual([]);
  });

  it("bỏ dòng bot vào bí cảnh trực tiếp (kỳ vọng, KHÔNG phải lỗi)", () => {
    expect(
      filterConsoleNoise(["Error: Phòng bí cảnh chỉ do server mở cho một run còn hiệu lực"]),
    ).toEqual([]);
  });

  it("khớp KHÔNG phân biệt hoa/thường và khớp một phần của dòng", () => {
    // "Phòng bí cảnh chỉ do server mở" là chuỗi con của dòng dài hơn, chữ hoa/thường trộn.
    expect(filterConsoleNoise(["[warn] PHÒNG BÍ CẢNH CHỈ DO SERVER MỞ — bot bỏ qua"])).toEqual([]);
  });

  it("GIỮ lỗi game thật (không khớp nhiễu nào)", () => {
    const out = filterConsoleNoise(["Uncaught TypeError: cannot read predX of undefined"]);
    expect(out).toEqual(["Uncaught TypeError: cannot read predX of undefined"]);
  });

  it("một lô hỗn hợp: bỏ nhiễu, giữ lỗi thật, thứ tự giữ nguyên", () => {
    const out = filterConsoleNoise([
      "seat reservation expired.",
      "TypeError: boom",
      "reconnection token invalid or expired",
    ]);
    expect(out).toEqual(["TypeError: boom"]);
  });
});

describe("filterConsoleNoise — gọn mỗi lỗi thành một dòng", () => {
  it("cắt stack trace đa dòng: chỉ giữ dòng đầu", () => {
    const out = filterConsoleNoise(["Error: boom\n    at foo (x.ts:1:2)\n    at bar (y.ts:3:4)"]);
    expect(out).toEqual(["Error: boom"]);
  });

  it("cắt khoảng trắng hai đầu", () => {
    expect(filterConsoleNoise(["   TypeError: boom   "])).toEqual(["TypeError: boom"]);
  });

  it("loại dòng rỗng / chỉ khoảng trắng", () => {
    expect(filterConsoleNoise(["", "   ", "\t"])).toEqual([]);
  });
});

describe("filterConsoleNoise — răng đột biến (đảo chiều bộ lọc)", () => {
  // Truyền bộ nhiễu RỖNG: nếu hàm KHÔNG còn lọc gì nữa (đột biến bỏ `noise.some(...)`), dòng nhiễu
  // sẽ còn lại → ca "bỏ nhiễu" ở trên vẫn xanh nhờ mặc định; ca này chứng minh CHÍNH bộ nhiễu làm việc.
  it("với bộ nhiễu rỗng, dòng nhiễu KHÔNG bị bỏ (chứng minh mặc định mới là thứ lọc)", () => {
    expect(filterConsoleNoise(["seat reservation expired."], [])).toEqual([
      "seat reservation expired.",
    ]);
  });

  // Răng cho việc GIỮ lỗi thật: nếu đột biến matcher thành khớp mọi dòng (vd `includes("")` luôn đúng),
  // lỗi thật bị bỏ → ca này đỏ.
  it("lỗi thật KHÔNG bị bỏ dù có truyền thêm nhiễu riêng (matcher KHÔNG được bắt tràn)", () => {
    const out = filterConsoleNoise(["TypeError: boom"], ["seat"]);
    expect(out).toEqual(["TypeError: boom"]);
  });
});
