import { describe, expect, it } from "vitest";
import { slowFrameMs, slowFrameSource } from "./chrome-slow-frame";

describe("chrome-slow-frame (bản TS của client/scripts/slow-frame.mjs, #2115)", () => {
  it("slowFrameMs đọc --slow-frame <ms> rồi tới TG_SLOW_FRAME_MS; thiếu / sai / âm / quá lớn thì 0 (tắt)", () => {
    expect(slowFrameMs(["node", "x", "--slow-frame", "36"], {})).toBe(36);
    expect(slowFrameMs(["node", "x"], { TG_SLOW_FRAME_MS: "25" })).toBe(25);
    expect(slowFrameMs(["node", "x", "--slow-frame", "50"], { TG_SLOW_FRAME_MS: "25" })).toBe(50); // cờ thắng biến môi trường
    expect(slowFrameMs(["node", "x", "--slow-frame", "12.9"], {})).toBe(12); // làm tròn xuống
    expect(slowFrameMs(["node", "x"], {})).toBe(0);
    for (const bad of ["", "abc", "-5", "0", "NaN", "Infinity", "2001", "1e9"])
      expect(slowFrameMs(["node", "x", "--slow-frame", bad], {}), bad).toBe(0);
    expect(slowFrameMs(["node", "x", "--slow-frame"], {})).toBe(0); // thiếu giá trị
  });

  it("slowFrameSource: 0 thì rỗng; còn lại là một mã chạy trong trang, bận đúng ms mỗi khung và giữ performance.now GỐC", () => {
    expect(slowFrameSource(0)).toBe("");
    const src = slowFrameSource(36);
    expect(src).toContain("real() - t < 36");
    expect(src).toContain("performance.now.bind(performance)");
    expect(src).toContain("requestAnimationFrame(spin)");
    expect(() => new Function(src)).not.toThrow(); // mã hợp lệ (không chạy: cần trang thật)
  });
});
