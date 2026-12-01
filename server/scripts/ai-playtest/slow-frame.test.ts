// Test giả lập khung chậm của bộ chơi thử AI (#1780): mỗi ca là một răng (đổi ngưỡng / bỏ kiểm đều có ca đỏ).
import { describe, expect, it } from "vitest";
import { slowFrameMs, slowFrameSource } from "./slow-frame";

describe("slowFrameMs", () => {
  it("--slow-frame <ms> hợp lệ", () => {
    expect(slowFrameMs(["--only", "x", "--slow-frame", "35"])).toBe(35);
  });
  it("biến môi trường TG_SLOW_FRAME_MS khi không có cờ", () => {
    expect(slowFrameMs([], { TG_SLOW_FRAME_MS: "50" })).toBe(50);
  });
  it("cờ thắng biến môi trường", () => {
    expect(slowFrameMs(["--slow-frame", "25"], { TG_SLOW_FRAME_MS: "50" })).toBe(25);
  });
  it("không đặt / sai / âm / 0 / quá lớn: tắt (0)", () => {
    expect(slowFrameMs([])).toBe(0);
    expect(slowFrameMs(["--slow-frame"])).toBe(0);
    expect(slowFrameMs(["--slow-frame", "abc"])).toBe(0);
    expect(slowFrameMs(["--slow-frame", "-5"])).toBe(0);
    expect(slowFrameMs(["--slow-frame", "0"])).toBe(0);
    expect(slowFrameMs(["--slow-frame", "2001"])).toBe(0);
  });
  it("ranh giới: 2000 còn hợp lệ, số lẻ làm tròn xuống", () => {
    expect(slowFrameMs(["--slow-frame", "2000"])).toBe(2000);
    expect(slowFrameMs(["--slow-frame", "33.9"])).toBe(33);
  });
});

describe("slowFrameSource", () => {
  it("0 ms: rỗng (không bơm gì vào trang)", () => {
    expect(slowFrameSource(0)).toBe("");
  });
  it("ms > 0: vòng rAF bận đúng ms đó, dùng performance.now gốc", () => {
    const src = slowFrameSource(40);
    expect(src).toContain("requestAnimationFrame");
    expect(src).toContain("< 40");
    expect(src).toContain("performance.now.bind(performance)");
  });
  it("mã sinh ra là JavaScript hợp lệ (parse được)", () => {
    expect(() => new Function(slowFrameSource(25))).not.toThrow();
  });
});
