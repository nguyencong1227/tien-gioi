import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { QUESTS, questReady, type QuestCtx, type QuestDef } from "@tien-gioi/shared";
import {
  bindTapHold,
  clearReach,
  NAV_REACH,
  HOLD_MS,
  questAim,
  renderQuestLabel,
} from "./nhan-nhiem-vu";

const ctx = { realm: 1, tier: 1, countItem: () => 0 } as unknown as QuestCtx;
const withStep = (kind: string): { def: QuestDef; step: number } => {
  for (const def of QUESTS) {
    const step = def.steps.findIndex((s) => s.kind === kind);
    if (step >= 0 && !questReady(def, { id: def.id, step, count: 0 }, ctx)) return { def, step };
  }
  throw new Error(`không có nhiệm vụ nào có bước ${kind}`);
};

describe("questAim: hình và tiến độ của nhãn", () => {
  it("diệt quái: hình quái, số đã hạ / cần", () => {
    const { def, step } = withStep("kill");
    const s = def.steps[step]!;
    if (s.kind !== "kill") throw new Error("sai bước");
    expect(questAim(def, { id: def.id, step, count: 1 }, ctx)).toEqual({
      art: { kind: "mon", id: s.monster },
      text: `1/${s.count}`,
    });
  });
  it("nói chuyện: hình NPC phải gặp", () => {
    const { def, step } = withStep("talk");
    const s = def.steps[step]!;
    if (s.kind !== "talk") throw new Error("sai bước");
    expect(questAim(def, { id: def.id, step, count: 0 }, ctx).art).toEqual({
      kind: "npc",
      id: s.npcId,
    });
  });
  it("đả tọa: không có hình, có số giây", () => {
    const { def, step } = withStep("sit");
    const aim = questAim(def, { id: def.id, step, count: 3 }, ctx);
    expect(aim.art).toBeNull();
    expect(aim.text).toMatch(/^3\/\d+ giây$/);
  });
  it("xong hết bước: hình NPC giao việc", () => {
    const def = QUESTS.find((q) => q.steps.every((s) => s.kind === "kill"))!;
    const aim = questAim(def, { id: def.id, step: def.steps.length, count: 0 }, ctx);
    expect(aim).toEqual({ art: { kind: "npc", id: def.giver }, text: "Về trả" });
  });
});

describe("renderQuestLabel", () => {
  it("có nhiệm vụ thì bật lớp, thiếu hình thì ẩn khung hình, hết nhiệm vụ thì gỡ lớp", () => {
    const { def, step } = withStep("kill");
    const prog = { id: def.id, step, count: 0 };
    const classes = new Set<string>();
    const pic = { hidden: true };
    const parts: Record<string, unknown> = {
      "quest-tracker": {
        classList: { toggle: (c: string, v: boolean) => (v ? classes.add(c) : classes.delete(c)) },
      },
      "qt-hinh": pic,
      "qt-tien-do": { textContent: "" },
    };
    const document = { getElementById: (id: string) => parts[id] } as unknown as Document;
    renderQuestLabel(document, prog, ctx, () => true);
    expect(classes.has("co-dich")).toBe(true);
    expect(pic.hidden).toBe(false);
    renderQuestLabel(document, prog, ctx, () => false);
    expect(pic.hidden).toBe(true);
    renderQuestLabel(document, undefined, ctx, () => true);
    expect(classes.has("co-dich")).toBe(false);
  });
});

describe("bindTapHold: chạm / giữ", () => {
  let el: EventTarget;
  let on: boolean;
  const tap = vi.fn();
  const hold = vi.fn();
  const old = vi.fn();
  const fire = (type: string) => el.dispatchEvent(new Event(type, { cancelable: true }));
  beforeEach(() => {
    vi.useFakeTimers();
    vi.stubGlobal("window", globalThis);
    for (const f of [tap, hold, old]) f.mockClear();
    on = true;
    el = new EventTarget();
    bindTapHold(el as HTMLElement, () => on, tap, hold);
    for (const t of ["pointerdown", "click"]) el.addEventListener(t, () => old(t));
  });
  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it("chạm ngắn: chỉ đường một lần, không lọt xuống bộ nghe cũ", () => {
    fire("pointerdown");
    vi.advanceTimersByTime(HOLD_MS - 50);
    fire("pointerup");
    fire("click");
    vi.advanceTimersByTime(1000);
    expect([tap, hold, old].map((f) => f.mock.calls.length)).toEqual([1, 0, 0]);
  });
  it("giữ đủ lâu: mở bảng ngay khi còn giữ, nhả ra không chỉ đường", () => {
    fire("pointerdown");
    vi.advanceTimersByTime(HOLD_MS);
    expect(hold).toHaveBeenCalledTimes(1);
    fire("pointerup");
    fire("click");
    expect([tap, hold, old].map((f) => f.mock.calls.length)).toEqual([0, 1, 0]);
  });
  it.each(["pointercancel", "pointerleave"])("%s: không làm gì", (type) => {
    fire("pointerdown");
    fire(type);
    vi.advanceTimersByTime(1000);
    fire("pointerup");
    expect([tap, hold].map((f) => f.mock.calls.length)).toEqual([0, 0]);
  });
  it("giữ xong mà click của lần nhả không tới: click của trình đọc màn hình sau đó vẫn chạy", () => {
    fire("pointerdown");
    vi.advanceTimersByTime(HOLD_MS);
    fire("pointerup");
    el.dispatchEvent(Object.assign(new Event("click", { cancelable: true }), { detail: 0 }));
    expect(old.mock.calls.flat()).toEqual(["click"]);
  });
  it("không ở dạng nhãn, hoặc click không kèm con trỏ: bộ nghe cũ vẫn chạy", () => {
    fire("click");
    on = false;
    fire("pointerdown");
    fire("click");
    expect(old.mock.calls.flat()).toEqual(["click", "pointerdown", "click"]);
    expect(tap).not.toHaveBeenCalled();
  });
});

describe("clearReach: mũi tên tránh nút", () => {
  it("lấy chỗ xa nhất còn trống; bị che hết thì giữ khoảng cách thường", () => {
    expect(clearReach(NAV_REACH, () => false)).toBe(44);
    expect(clearReach(NAV_REACH, (r) => r > 25)).toBe(22);
    expect(clearReach(NAV_REACH, () => true)).toBe(44);
  });
});
