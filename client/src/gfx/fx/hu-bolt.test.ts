// Đạn bay HU (#2869 L2b): kế hoạch đặt hình theo đoạn đạn `pbolt` (đường bay, khung lặp lúc bay, khung trúng một lần ở điểm cuối).
import { describe, expect, it } from "vitest";
import { HU_FRAME_MS } from "./hu-fx";
import { huBoltAt, planHuBolt, type HuBoltState } from "./hu-bolt";
import type { HuSheetInfo } from "./hu-store";
import { PBOLT_Y_OFFSET } from "./pbolt-fx";

const INFO: HuSheetInfo = {
  ma: "HU-07",
  w: 120,
  h: 92,
  frames: 9,
  shape: "bolt",
  element: "kim",
  neo: [78, 42],
  pha: { bay: [0, 3], trung: [4, 8] },
};
const SEG = { x: 100, y: 200, angle: 0, speed: 400, ms: 500 }; // 200 px sang phải
const st = (): HuBoltState => ({ phase: "fly", x: 0, y: 0, frame: -1 });
const at = (plan: NonNullable<ReturnType<typeof planHuBolt>>, t: number) => huBoltAt(plan, t, st());

describe("planHuBolt", () => {
  it("gốc theo neo / cỡ khung, xoay theo hướng bay, cỡ thật (bậc Thấp nửa độ phân giải thì x2), nhịp khung chung với HU", () => {
    const p = planHuBolt(INFO, { ...SEG, angle: 1.2 }, false)!;
    expect(p.originX).toBeCloseTo(78 / 120, 12);
    expect(p.originY).toBeCloseTo(42 / 92, 12);
    expect(p.rotation).toBe(1.2);
    expect(p.scale).toBe(1);
    expect(p.frameMs).toBe(HU_FRAME_MS);
    expect(planHuBolt(INFO, SEG, true)!.scale).toBe(2);
  });

  it("`dep` thu hình lúc bay, khung trúng giữ cỡ thật; tờ `dung` thì khung trúng đứng thẳng", () => {
    const p = planHuBolt({ ...INFO, dep: 0.6 }, { ...SEG, angle: 1.2 }, true)!;
    expect([p.scale, p.hitScale, p.hitRotation]).toEqual([1.2, 2, 1.2]);
    const d = planHuBolt({ ...INFO, dung: true }, { ...SEG, angle: 1.2 }, false)!;
    expect([d.rotation, d.hitRotation]).toEqual([1.2, 0]);
  });

  it("thời gian: bay đúng `ms` của đoạn, trúng = số khung trúng x nhịp, tổng = hai phần", () => {
    const p = planHuBolt(INFO, SEG, false)!;
    expect(p.flyMs).toBe(500);
    expect(p.hitMs).toBe(5 * HU_FRAME_MS);
    expect(p.totalMs).toBe(500 + 5 * HU_FRAME_MS);
  });

  it("không phát (undefined) khi tờ thiếu pha bay / trúng, hoặc đoạn hỏng", () => {
    expect(planHuBolt({ ...INFO, pha: undefined }, SEG, false)).toBeUndefined();
    expect(planHuBolt({ ...INFO, pha: { bay: [0, 3] } }, SEG, false)).toBeUndefined();
    expect(planHuBolt({ ...INFO, pha: { trung: [4, 8] } }, SEG, false)).toBeUndefined();
    expect(planHuBolt({ ...INFO, pha: { lap: [2, 5] } }, SEG, false)).toBeUndefined();
    for (const bad of [{ ms: 0 }, { ms: -5 }, { speed: 0 }, { x: NaN }, { angle: Infinity }])
      expect(planHuBolt(INFO, { ...SEG, ...bad }, false), JSON.stringify(bad)).toBeUndefined();
    expect(planHuBolt({ ...INFO, w: 0 }, SEG, false)).toBeUndefined();
    expect(planHuBolt({ ...INFO, neo: [NaN, 1] }, SEG, false)).toBeUndefined();
  });
});

describe("huBoltAt", () => {
  const p = planHuBolt(INFO, SEG, false)!;

  it("bay: từ điểm đầu (lệch lên giữa thân) tới điểm cuối theo tốc độ, dừng đúng chỗ máy chủ tính", () => {
    expect(at(p, 0)).toMatchObject({ phase: "fly", x: 100, y: 200 + PBOLT_Y_OFFSET });
    expect(at(p, 250)).toMatchObject({ phase: "fly", x: 200, y: 200 + PBOLT_Y_OFFSET });
    const hit = at(p, 500);
    expect(hit.phase).toBe("hit");
    expect(hit.x).toBeCloseTo(300, 9);
    expect(hit.y).toBeCloseTo(200 + PBOLT_Y_OFFSET, 9);
  });

  it("bay theo hướng chéo: toạ độ theo cos / sin của góc", () => {
    const d = planHuBolt(INFO, { ...SEG, angle: Math.PI / 2 }, false)!;
    const s = at(d, 250);
    expect(s.x).toBeCloseTo(100, 9);
    expect(s.y).toBeCloseTo(200 + 100 + PBOLT_Y_OFFSET, 9);
  });

  it("khung bay LẶP trong [bay0, bay1] theo nhịp khung", () => {
    const f = (t: number) => at(p, t).frame;
    expect([0, 79, 80, 160, 240, 319, 320, 400, 499].map(f)).toEqual([0, 0, 1, 2, 3, 3, 0, 1, 2]);
  });

  it("trúng: đứng ở điểm cuối, phát MỘT lần từ trung0 tới trung1, rồi kết thúc ở khung cuối", () => {
    const f = (k: number) => at(p, 500 + k * HU_FRAME_MS);
    for (let k = 0; k < 5; k++) {
      expect(f(k).phase, `k=${k}`).toBe("hit");
      expect(f(k).frame).toBe(4 + k);
      expect(f(k).x).toBeCloseTo(300, 9);
    }
    expect(f(5)).toMatchObject({ phase: "end", frame: 8 });
    expect(at(p, 99999)).toMatchObject({ phase: "end", frame: 8 });
    expect(at(p, p.totalMs - 1).phase).toBe("hit");
    expect(at(p, p.totalMs).phase).toBe("end");
  });

  it("giờ âm / không hữu hạn coi như lúc bắt đầu", () => {
    for (const t of [-100, NaN, -Infinity])
      expect(at(p, t), String(t)).toMatchObject({ phase: "fly", frame: 0, x: 100 });
  });

  it("ghi vào đối tượng truyền vào (không cấp phát)", () => {
    const out = st();
    expect(huBoltAt(p, 100, out)).toBe(out);
  });
});
