import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  bindHoldSlot,
  MAX_CHOICES,
  noteSkillUsed,
  PICK_HOLD_MS,
  pickerSpot,
  readRecentSkills,
  recentFirst,
} from "./giu-o";

describe("recentFirst", () => {
  it("dùng gần nhất trước, bỏ id không được phép, bù theo sổ, tối đa sáu", () => {
    expect(recentFirst(["c", "x", "a", "c"], ["a", "b", "c", "d"])).toEqual(["c", "a", "b", "d"]);
    const many = Array.from({ length: 10 }, (_, i) => `s${i}`);
    expect(recentFirst(["s9"], many)).toEqual(["s9", "s0", "s1", "s2", "s3", "s4"]);
    expect(recentFirst(["s9"], many)).toHaveLength(MAX_CHOICES);
  });
});

describe("sổ chiêu vừa dùng", () => {
  afterEach(() => vi.unstubAllGlobals());
  it("ghi lên đầu, không trùng; dữ liệu hỏng thì coi như rỗng", () => {
    const store = new Map<string, string>();
    vi.stubGlobal("localStorage", {
      getItem: (k: string) => store.get(k) ?? null,
      setItem: (k: string, v: string) => store.set(k, v),
    });
    for (const id of ["a", "b", "a"]) noteSkillUsed(id);
    expect(readRecentSkills()).toEqual(["a", "b"]);
    for (const bad of ["{", '{"a":1}', "[1,null]"]) {
      store.set([...store.keys()][0]!, bad);
      expect(readRecentSkills()).toEqual([]);
    }
  });
});

describe("pickerSpot", () => {
  it("nằm trên nút; thiếu chỗ thì sang trái; luôn trong màn", () => {
    expect(
      pickerSpot({ left: 300, right: 356, top: 600, bottom: 656 }, 216, 150, 390, 844),
    ).toEqual({ left: 390 - 216 - 8, top: 600 - 12 - 150 });
    const side = pickerSpot({ left: 410, right: 466, top: 110, bottom: 166 }, 216, 150, 568, 320);
    expect(side).toEqual({ left: 410 - 12 - 216, top: 63 });
    const tight = pickerSpot({ left: 20, right: 76, top: 10, bottom: 66 }, 216, 150, 360, 320);
    expect(tight.left).toBeGreaterThanOrEqual(8);
    expect(tight.top).toBeGreaterThanOrEqual(8);
  });
});

describe("bindHoldSlot: chạm và giữ", () => {
  let el: EventTarget;
  let fighting: boolean;
  const calls = { fire: vi.fn(), empty: vi.fn(), pick: vi.fn(), old: vi.fn() };
  const send = (type: string, more: object = {}) =>
    el.dispatchEvent(
      Object.assign(new Event(type, { cancelable: true }), {
        pointerId: 1,
        pointerType: "touch",
        ...more,
      }),
    );
  const counts = () => [calls.fire, calls.empty, calls.old].map((f) => f.mock.calls.length);
  beforeEach(() => {
    vi.useFakeTimers();
    vi.stubGlobal("window", globalThis);
    for (const f of Object.values(calls)) f.mockClear();
    fighting = false;
    el = new EventTarget();
    bindHoldSlot(el as HTMLElement, {
      fire: calls.fire,
      fireOnPress: () => fighting,
      choices: () => [],
      pick: calls.pick,
      onEmpty: calls.empty,
    });
    for (const t of ["pointerdown", "click"]) el.addEventListener(t, calls.old);
  });
  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it("không đánh: tung lúc nhấc ngón, đúng một lần, không lọt xuống bộ nghe cũ", () => {
    send("pointerdown");
    expect(calls.fire).not.toHaveBeenCalled();
    vi.advanceTimersByTime(80);
    send("pointerup");
    send("click", { detail: 1 });
    expect(counts()).toEqual([1, 0, 0]);
  });
  it("đang đánh: tung ngay lúc chạm, nhấc ngón không tung thêm", () => {
    fighting = true;
    send("pointerdown");
    expect(calls.fire).toHaveBeenCalledTimes(1);
    send("pointerup");
    expect(counts()).toEqual([1, 0, 0]);
  });
  it("giữ mà không có gì để đổi: báo, và không tung", () => {
    send("pointerdown");
    vi.advanceTimersByTime(PICK_HOLD_MS);
    send("pointerup");
    expect(counts()).toEqual([0, 1, 0]);
  });
  it("bị huỷ giữa chừng: không tung, không mở", () => {
    send("pointerdown");
    send("pointercancel");
    vi.advanceTimersByTime(1000);
    expect(counts()).toEqual([0, 0, 0]);
  });
  it("chuột và click của bàn phím đi đường cũ", () => {
    send("pointerdown");
    send("pointerup");
    send("click", { detail: 0 });
    send("pointerdown", { pointerType: "mouse" });
    send("click", { detail: 1 });
    expect(counts()).toEqual([1, 0, 3]);
  });
  it("ngón thứ hai trên cùng ô không tung thêm", () => {
    fighting = true;
    send("pointerdown");
    send("pointerdown", { pointerId: 2 });
    send("pointerup", { pointerId: 2 });
    send("pointerup");
    expect(calls.fire).toHaveBeenCalledTimes(1);
  });
});
