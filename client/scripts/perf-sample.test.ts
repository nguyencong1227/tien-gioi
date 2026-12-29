import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import {
  GROUND_SETTLE_MAX_POLLS,
  GROUND_SETTLE_POLL_MS,
  MAX_SAMPLE_MS,
  MIN_SAMPLE_FRAMES,
  SAMPLE_POLL_MS,
  shouldContinueSampling,
} from "./perf-sample.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const measureSrc = fs.readFileSync(path.join(__dirname, "measure-mobile-perf.mjs"), "utf8");

describe("perf-sample (ổn định cửa sổ đo p95 trên SwiftShader chậm, mục 126)", () => {
  it("hằng mặc định hợp lý: đủ >= 40 khung (>= 2 khung đuôi 5%), trần chờ không phình quá 15 s", () => {
    expect(MIN_SAMPLE_FRAMES).toBeGreaterThanOrEqual(40);
    expect(MAX_SAMPLE_MS).toBeGreaterThanOrEqual(10000);
    expect(MAX_SAMPLE_MS).toBeLessThanOrEqual(15000);
    expect(SAMPLE_POLL_MS).toBeGreaterThan(0);
    expect(GROUND_SETTLE_MAX_POLLS * GROUND_SETTLE_POLL_MS).toBe(5000);
  });

  it("đủ >= MIN_SAMPLE_FRAMES ngay tại targetMs (máy dev / bậc low-mid) -> dừng ngay, không tốn thêm ms nào", () => {
    expect(shouldContinueSampling(80, 5000, { targetMs: 5000 })).toBe(false);
    expect(shouldContinueSampling(MIN_SAMPLE_FRAMES, 5000, { targetMs: 5000 })).toBe(false);
  });

  it("thiếu khung (vd 20 khung ở 3.6 FPS trên CI) -> tiếp tục chờ tới khi đủ MIN_SAMPLE_FRAMES hoặc chạm MAX_SAMPLE_MS", () => {
    expect(shouldContinueSampling(20, 5000, { targetMs: 5000 })).toBe(true);
    expect(shouldContinueSampling(39, 9500, { targetMs: 5000 })).toBe(true);
    expect(shouldContinueSampling(40, 9500, { targetMs: 5000 })).toBe(false);
    expect(shouldContinueSampling(35, MAX_SAMPLE_MS, { targetMs: 5000 })).toBe(false);
  });

  it("chế độ --quick không kéo dài cửa sổ đo; số khung không hợp lệ dừng ngay (không treo)", () => {
    expect(shouldContinueSampling(10, 3000, { targetMs: 3000, isQuick: true })).toBe(false);
    expect(shouldContinueSampling(-1, 5000, { targetMs: 5000 })).toBe(false);
    expect(shouldContinueSampling(null, 5000, { targetMs: 5000 })).toBe(false);
    expect(shouldContinueSampling(Number.NaN, 5000, { targetMs: 5000 })).toBe(false);
  });

  it("targetMs lớn hơn MAX_SAMPLE_MS vẫn tôn trọng targetMs", () => {
    expect(shouldContinueSampling(10, 14000, { targetMs: 15000 })).toBe(true);
    expect(shouldContinueSampling(10, 15000, { targetMs: 15000 })).toBe(false);
  });

  it("measure-mobile-perf.mjs nối đúng hằng và hàm của perf-sample.mjs", () => {
    expect(measureSrc).toContain('from "./perf-sample.mjs"');
    expect(measureSrc).toContain("GROUND_SETTLE_MAX_POLLS");
    expect(measureSrc).toContain("window.__scene.ground.missing");
    expect(measureSrc).toContain("shouldContinueSampling(");
    expect(measureSrc).toContain(
      "summarizeAvatarWindow(avatarStart, avatarEnd, actualSampleMs, AVATAR_PAGE_BYTES)",
    );
  });
});
