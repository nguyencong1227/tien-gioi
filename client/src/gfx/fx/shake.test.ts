// Cổng rung màn hình (#2842, nit của A ở #2945): rung nhẹ không nuốt rung mạnh hơn tới sau; rung mạnh hơn khởi động lại; bằng / yếu hơn khi đang rung thì bỏ.
import { describe, expect, it } from "vitest";
import { shakeCamera, shouldShake, type ShakeCamera } from "./shake";

function cam(running: boolean, amp = 0, withEffect = true) {
  const calls: [number, number, boolean | undefined][] = [];
  const c: ShakeCamera = {
    shake: (d, i, f) => void calls.push([d, i, f]),
    ...(withEffect ? { shakeEffect: { isRunning: running, intensity: { x: amp, y: amp } } } : {}),
  };
  return { c, calls };
}

describe("shouldShake", () => {
  it("không đang rung thì rung (miễn biên dương hữu hạn)", () => {
    expect(shouldShake(false, 0, 0.002)).toBe(true);
    for (const bad of [0, -1, Number.NaN, Infinity])
      expect(shouldShake(false, 0, bad), String(bad)).toBe(false);
  });
  it("đang rung: chỉ rung mới khi MẠNH HƠN hẳn; bằng / yếu hơn thì bỏ", () => {
    expect(shouldShake(true, 0.004, 0.008)).toBe(true);
    expect(shouldShake(true, 0.004, 0.004)).toBe(false);
    expect(shouldShake(true, 0.004, 0.002)).toBe(false);
  });
  it("biên hiện tại hỏng (NaN) coi là 0", () => {
    expect(shouldShake(true, Number.NaN, 0.002)).toBe(true);
  });
});

describe("shakeCamera", () => {
  it("camera yên: gọi shake với force, trả true", () => {
    const { c, calls } = cam(false);
    expect(shakeCamera(c, 200, 0.004)).toBe(true);
    expect(calls).toEqual([[200, 0.004, true]]);
  });
  it("rung nhẹ của chiêu mình KHÔNG nuốt rung mạnh hơn: đang rung 0,002 mà tới 0,01 thì khởi động lại", () => {
    const { c, calls } = cam(true, 0.002);
    expect(shakeCamera(c, 320, 0.01)).toBe(true);
    expect(calls).toEqual([[320, 0.01, true]]);
  });
  it("đang rung mạnh bằng hoặc hơn: bỏ lệnh mới (rung của trùm không bị chiêu bậc 4 cắt)", () => {
    const { c, calls } = cam(true, 0.004);
    expect(shakeCamera(c, 200, 0.004)).toBe(false);
    expect(shakeCamera(c, 120, 0.002)).toBe(false);
    expect(calls).toEqual([]);
  });
  it("biên hai trục lệch: lấy trục lớn hơn", () => {
    const calls: unknown[] = [];
    const c: ShakeCamera = {
      shake: (...a) => void calls.push(a),
      shakeEffect: { isRunning: true, intensity: { x: 0.001, y: 0.006 } },
    };
    expect(shakeCamera(c, 100, 0.005)).toBe(false);
    expect(shakeCamera(c, 100, 0.007)).toBe(true);
  });
  it("camera không có shakeEffect (bản Phaser cũ / giả): vẫn rung", () => {
    const { c, calls } = cam(false, 0, false);
    expect(shakeCamera(c, 100, 0.003)).toBe(true);
    expect(calls).toHaveLength(1);
  });
});
