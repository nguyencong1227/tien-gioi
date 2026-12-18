import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { perfFrameMs } from "./perf-frame";

const scene = readFileSync(new URL("./scenes/WorldScene.ts", import.meta.url), "utf8");

/** Phaser `TimeStep.smoothDelta` trong `_coolDown` (120 khung đầu): kẹp `delta` về 16,67 ms (bản rút gọn, chỉ phần kẹp). */
function phaserClampedDelta(
  rawMs: number,
  frame: number,
  panicMax = 120,
  target = 1000 / 60,
): number {
  return frame < panicMax ? Math.min(rawMs, target) : rawMs;
}

describe("perfFrameMs (#2156: thời gian khung THẬT cho ?perf=1)", () => {
  it("lấy khoảng cách giữa hai lần update theo mốc time thô", () => {
    expect(perfFrameMs(1100, 1000, 16.67)).toBe(100);
    expect(perfFrameMs(1033.4, 1000, 16.67)).toBeCloseTo(33.4, 6);
  });

  it("lần đầu (chưa có mốc trước) rơi về delta của Phaser", () => {
    expect(perfFrameMs(1000, undefined, 16.67)).toBe(16.67);
  });

  it("mốc không hợp lệ / không tăng thì rơi về delta, không bao giờ ghi NaN, số âm hay 0", () => {
    expect(perfFrameMs(Number.NaN, 1000, 16.67)).toBe(16.67);
    expect(perfFrameMs(1100, Number.NaN, 16.67)).toBe(16.67);
    expect(perfFrameMs(Number.POSITIVE_INFINITY, 1000, 16.67)).toBe(16.67);
    expect(perfFrameMs(1000, 1000, 16.67)).toBe(16.67); // trùng mốc
    expect(perfFrameMs(900, 1000, 16.67)).toBe(16.67); // lùi mốc (đồng hồ nhảy)
  });

  it("máy yếu: khung thật 100 ms vẫn ra 100 ms ở CẢ 120 khung đầu (delta Phaser bị kẹp 16,67 ms báo 60 FPS giả)", () => {
    const REAL_MS = 100;
    let prev: number | undefined;
    let now = 5000;
    const real: number[] = [];
    const clamped: number[] = [];
    for (let frame = 0; frame < 240; frame++) {
      now += REAL_MS;
      const phaser = phaserClampedDelta(REAL_MS, frame);
      real.push(perfFrameMs(now, prev, phaser));
      clamped.push(phaser);
      prev = now;
    }
    // Khung thứ 0 chưa có mốc trước nên lấy delta (bị kẹp): từ khung 1 trở đi phải là 100 ms thật
    expect(real.slice(1).every((v) => v === REAL_MS)).toBe(true);
    // Chứng minh mô hình kẹp đúng là nguồn lỗi cũ: 119 khung kế tiếp bản cũ chỉ thấy 16,67 ms
    expect(clamped.slice(1, 120).every((v) => Math.abs(v - 1000 / 60) < 1e-9)).toBe(true);
    const avg = (a: number[]) => a.reduce((x, y) => x + y, 0) / a.length;
    expect(1000 / avg(real.slice(1, 120))).toBeCloseTo(10, 6); // FPS thật
    expect(1000 / avg(clamped.slice(1, 120))).toBeCloseTo(60, 6); // FPS giả của bản cũ
  });

  it("giới hạn 30 FPS (update cách khung rAF): đo giữa hai lần update ra 33,3 ms, KHÔNG phải 16,7 ms của rawDelta", () => {
    let prev: number | undefined;
    let now = 0;
    const out: number[] = [];
    for (let i = 0; i < 6; i++) {
      now += 1000 / 30; // update chạy mỗi 33,3 ms; rawDelta (khung rAF gần nhất) vẫn 16,7
      out.push(perfFrameMs(now, prev, 1000 / 30));
      prev = now;
    }
    expect(out.slice(1).every((v) => Math.abs(v - 1000 / 30) < 1e-9)).toBe(true);
  });
});

describe("dây nối WorldScene.update -> recordPerf (canh mã nguồn)", () => {
  it("recordPerf nhận thời gian khung đo theo mốc time thô, KHÔNG phải delta đã bị Phaser kẹp", () => {
    expect(scene).toMatch(
      /this\.recordPerf\(\s*perfFrameMs\(_t,\s*this\.perfLastT,\s*deltaMs\)\s*,\s*performance\.now\(\)\s*-\s*t0\s*\)/,
    );
  });

  it("mốc time của lần update này được nhớ cho lần sau, ngay trong khối ?perf=1", () => {
    expect(scene).toMatch(/this\.recordPerf\([^;]*\);\s*this\.perfLastT\s*=\s*_t;/);
  });

  it("KHÔNG còn đưa deltaMs trần cho recordPerf", () => {
    expect(scene).not.toMatch(/this\.recordPerf\(\s*deltaMs\b/);
  });
});
