import { describe, expect, it } from "vitest";
import { FLY_TAKEOFF_MS } from "@tien-gioi/shared";
import { FLY_TAKEOFF_GRACE_MS, flyStateOf, newTakeoff, stepFlyAnim } from "./fly-anim";

const step = (
  a: ReturnType<typeof stepFlyAnim>,
  flying: boolean,
  now: number,
  moving = false,
  still = false,
) => stepFlyAnim(a, flying, moving, still, now);

describe("pha động tác ngự kiếm", () => {
  it("của mình: cất cánh suốt lúc vận, lên rồi thì bay; đứng yên lơ lửng, đi thì bay tới", () => {
    const a = newTakeoff(1000);
    expect(flyStateOf(a, false)).toBe("ngu_cat_canh");
    expect(step(a, false, 1000 + FLY_TAKEOFF_MS - 50)).toBe(a);
    const b = step(a, true, 1000 + FLY_TAKEOFF_MS)!;
    expect(flyStateOf(b, false)).toBe("ngu_lo_lung");
    expect(flyStateOf(b, true)).toBe("ngu_bay");
    expect(step(b, true, 9999)).toBe(b); // không cấp đối tượng mới mỗi khung
  });

  it("máy chủ báo bay sớm hơn hình thì phát cho hết cất cánh", () => {
    const a = newTakeoff(0);
    expect(step(a, true, 500)).toBe(a);
  });

  it("vận xong mà không bay (mất gói tin) thì thôi, không kẹt ở khung cuối", () => {
    const a = newTakeoff(0);
    expect(step(a, false, FLY_TAKEOFF_MS + FLY_TAKEOFF_GRACE_MS - 1)).toBe(a);
    expect(step(a, false, FLY_TAKEOFF_MS + FLY_TAKEOFF_GRACE_MS)).toBeUndefined();
  });

  it("người khác: thấy bay là vào thẳng thế bay", () => {
    expect(flyStateOf(step(undefined, true, 5)!, true)).toBe("ngu_bay");
  });

  it("đáp: phát một lượt; bước đi thì cắt ngay; cất cánh lại giữa chừng thì bay", () => {
    const bay = step(undefined, true, 0);
    const d = step(bay, false, 100)!;
    expect(flyStateOf(d, true)).toBe("ngu_dap");
    expect(step(d, false, 400)).toBe(d);
    expect(step(d, false, 400, true)).toBeUndefined();
    expect(step(d, false, 100 + 800)).toBeUndefined();
    expect(step(d, true, 400)!.phase).toBe("bay");
  });

  it("giảm chuyển động: chỉ còn thế bay, không cất cánh, không đáp", () => {
    expect(step(newTakeoff(0), false, 1, false, true)).toBeUndefined();
    const bay = step(newTakeoff(0), true, 1, false, true)!;
    expect(bay.phase).toBe("bay");
    expect(step(bay, false, 2, false, true)).toBeUndefined();
  });

  it("không bay thì không có gì", () => {
    expect(step(undefined, false, 0)).toBeUndefined();
  });
});
