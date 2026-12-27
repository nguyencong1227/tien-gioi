import { describe, expect, it } from "vitest";
import { doDoi, phanTich, timVong } from "./cat-nhac.mjs";

const RATE = 11025;
/** Mỗi nốt dài `giay` giây, lặp lại tới hết `dai` giây */
const pcm = (hz: number[], giay: number, dai: number) =>
  Float32Array.from({ length: dai * RATE }, (_, i) => {
    const t = i / RATE;
    return 0.3 * Math.sin(2 * Math.PI * hz[Math.floor(t / giay) % hz.length]! * t);
  });

describe("cat-nhac: chấm bản nhạc AI", () => {
  it("tiếng rền đứng yên có độ đổi gần 0, giai điệu thì không", () => {
    const ren = phanTich(pcm([220], 1, 12));
    const nhac = phanTich(pcm([262, 294, 330, 392, 440], 0.5, 12));
    expect(doDoi(ren, 0, ren.length)).toBeLessThan(0.02);
    expect(doDoi(nhac, 0, nhac.length)).toBeGreaterThan(0.15);
  });

  it("vòng lặp dài đúng số nguyên ô nhịp cộng 3 giây nối chéo", () => {
    const k = phanTich(pcm([262, 294, 330, 392], 0.5, 60)); // 120 BPM: ô nhịp 2 giây
    const v = timVong(k, 120)!;
    expect(v.t).toBeGreaterThanOrEqual(45);
    expect(Math.abs(((v.t - 3) / 2) % 1)).toBeLessThan(0.02);
    expect(v.khop).toBeGreaterThan(0.95);
  });
});
