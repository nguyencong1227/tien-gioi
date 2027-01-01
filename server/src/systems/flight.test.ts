// Ngự kiếm phía máy chủ: cất, đáp, di chuyển, khoá hành động (mục 138.2, 140).
import { describe, expect, it } from "vitest";
import { FLY_LAND_MS, FLY_TAKEOFF_MS, SKILL_MSG, TILE, TICK_MS } from "@tien-gioi/shared";
import { flightGate, flightRuntimeOf, onFly, tickFlight } from "./flight";
import { applyInputs, queueInput } from "./movement";
import { hurtPlayer, hurtPlayerDot } from "./combat";
import { addPlayer, makeWorld } from "./test-helpers";

const NGUYEN_ANH = 4;

/** Người Nguyên Anh đứng ngoài khu an toàn, trên ô đáp được, bên phải trống ít nhất vài ô. */
function setup(realm = NGUYEN_ANH) {
  const t = makeWorld();
  const { w } = t;
  w.flight = {};
  w.now = 1_000_000;
  const { p, c } = addPlayer(w, "a", realm, 1);
  const map = w.map;
  const open = (x: number, y: number) => !map.inSafe(x, y, 13) && !map.circleBlocked(x, y, 13);
  outer: for (let ty = 4; ty < map.def.h - 4; ty++)
    for (let tx = 4; tx < map.def.w - 12; tx++) {
      const y = (ty + 0.5) * TILE;
      if (![0, 1, 2, 3, 4, 5].every((k) => open((tx + k + 0.5) * TILE, y))) continue;
      p.x = (tx + 0.5) * TILE;
      p.y = y;
      break outer;
    }
  const wait = (ms: number) => {
    w.now += ms;
    tickFlight(w, "a", p, c);
  };
  const fly = () => {
    onFly(w, "a", { on: true });
    wait(FLY_TAKEOFF_MS);
  };
  let seq = 0;
  const step = (dx: number, dy = 0) => {
    queueInput(w, "a", { seq: ++seq, dx, dy });
    applyInputs(w.map, p, c, TICK_MS);
  };
  return { ...t, p, c, wait, fly, step };
}

describe("ngự kiếm: cờ", () => {
  it("mặc định tắt; on và gm", () => {
    expect(flightRuntimeOf({})).toBeUndefined();
    expect(flightRuntimeOf({ NGU_KIEM: "on" })).toEqual({});
    expect(flightRuntimeOf({ NGU_KIEM: "gm" })).toEqual({ gmOnly: true });
  });

  it("tắt thì không cất cánh và không chặn tin nào", () => {
    const { w, p, c, wait } = setup();
    w.flight = undefined;
    onFly(w, "a", { on: true });
    wait(FLY_TAKEOFF_MS);
    expect(p.fly).toBe(false);
    p.fly = true;
    expect(flightGate(w, "a", "attack")).toBe(false);
    expect(c.flyActAt).toBeUndefined();
  });

  it("gm: người thường không cất cánh", () => {
    const { w, p, c, wait } = setup();
    w.flight = { gmOnly: true };
    onFly(w, "a", { on: true });
    expect(c.flyAt).toBeUndefined();
    wait(FLY_TAKEOFF_MS);
    expect(p.fly).toBe(false);
  });
});

describe("ngự kiếm: cất và đáp", () => {
  it("vận đủ 1 giây mới bay, trong lúc vận đứng yên", () => {
    const { w, p, wait, step } = setup();
    const x = p.x;
    onFly(w, "a", { on: true });
    step(1);
    expect(p.x).toBe(x);
    wait(FLY_TAKEOFF_MS - 1);
    expect(p.fly).toBe(false);
    wait(1);
    expect(p.fly).toBe(true);
  });

  it("dưới Nguyên Anh, đang choáng, vừa ra đòn, vừa bị đánh, trong trấn thì không cất", () => {
    for (const spoil of [
      (s: ReturnType<typeof setup>) => (s.p.realm = NGUYEN_ANH - 1),
      (s: ReturnType<typeof setup>) => (s.c.stunned = true),
      (s: ReturnType<typeof setup>) => flightGate(s.w, "a", SKILL_MSG.cast),
      (s: ReturnType<typeof setup>) => (s.c.lastHitAt = s.w.now - 100),
      (s: ReturnType<typeof setup>) => Object.assign(s.p, s.w.map.townPx),
    ]) {
      const s = setup();
      spoil(s);
      onFly(s.w, "a", { on: true });
      expect(s.c.flyAt).toBeUndefined();
      expect(s.toasts.length).toBe(1);
    }
  });

  it("bị đánh lúc đang vận thì huỷ; bấm lại lúc đang vận cũng huỷ", () => {
    const s = setup();
    onFly(s.w, "a", { on: true });
    s.c.lastHitAt = s.w.now + 500;
    s.wait(FLY_TAKEOFF_MS);
    expect(s.p.fly).toBe(false);
    expect(s.c.flyAt).toBeUndefined();
    const t = setup();
    onFly(t.w, "a", { on: true });
    onFly(t.w, "a", { on: false });
    t.wait(FLY_TAKEOFF_MS);
    expect(t.p.fly).toBe(false);
  });

  it("đáp xong khựng 0,4 giây rồi mới đi; nhanh gấp đôi khi bay", () => {
    const { w, p, fly, wait, step } = setup();
    let x = p.x;
    step(1);
    const walked = p.x - x;
    fly();
    x = p.x;
    step(1);
    expect(p.x - x).toBeCloseTo(walked * 2, 5);
    onFly(w, "a", { on: false });
    expect(p.fly).toBe(false);
    x = p.x;
    step(1);
    expect(p.x).toBe(x);
    wait(FLY_LAND_MS);
    step(1);
    expect(p.x).toBeGreaterThan(x);
  });

  it("bay qua nước được, không đáp xuống nước, nhớ điểm đáp cuối", () => {
    const { w, p, c, fly, step, toasts } = setup();
    fly();
    const map = w.map;
    const water = Math.floor(p.x / TILE) + 2;
    const blocked = map.circleBlocked.bind(map);
    // dựng "nước": một cột chặn đi bộ ngay bên phải
    map.circleBlocked = (x, y, r) => (Math.floor(x / TILE) >= water ? true : blocked(x, y, r));
    for (let i = 0; i < 12; i++) step(1);
    expect(Math.floor(p.x / TILE)).toBeGreaterThanOrEqual(water);
    expect(Math.floor(c.flyLast!.x / TILE)).toBeLessThan(water);
    onFly(w, "a", { on: false });
    expect(p.fly).toBe(true);
    expect(toasts.at(-1)!.msg.text).toContain("không đáp được");
    map.circleBlocked = blocked;
  });

  it("đang bay: hàng đợi chỉ bù tối đa 5 bước", () => {
    const { p, c, fly } = setup();
    fly();
    c.moveBudget = 10;
    applyInputs(makeWorld().w.map, p, c, TICK_MS);
    expect(c.moveBudget).toBe(5);
  });
});

describe("ngự kiếm: khi đang bay", () => {
  it("không đánh, không chiêu, không nhặt, không nói chuyện, không qua cổng; chat vẫn được", () => {
    const { w, fly } = setup();
    fly();
    for (const t of ["attack", "skill", SKILL_MSG.cast, "meditate", "pickup", "talk", "travel"])
      expect(flightGate(w, "a", t), t).toBe(true);
    for (const t of ["chat", "input", "fly", "ping"]) expect(flightGate(w, "a", t), t).toBe(false);
  });

  it("đòn quái thường và độc không trúng", () => {
    const { w, p, fly } = setup();
    fly();
    const hp = p.hp;
    expect(hurtPlayer(w, "a", p, 10, { kind: "lang" })).toBe(false);
    hurtPlayerDot(w, "a", p, 10);
    expect(p.hp).toBe(hp);
  });
});
