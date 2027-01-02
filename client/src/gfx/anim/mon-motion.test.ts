import { describe, it, expect } from "vitest";
import {
  DEFAULT_RUN_FROM,
  MAX_GAIT_FPS,
  MOVE_OFF,
  MOVE_ON,
  MonMotionTracker,
  TELEPORT_PX,
  gaitNaturalSpeed,
  monFrameName,
  parseMonMotion,
  runThreshold,
  type MonMotionDef,
} from "./mon-motion";

/** Manifest theo số của Hôi Lang (I, #2652): thở 4 / đi 8 (quãng 11,3 px) / chạy 6 (32,4 px) / đánh 6 / trúng 3 / chết 6 / tru 6. */
const RAW = {
  v: 1,
  w: 40,
  h: 40,
  idle: { n: 4, ms: 220 },
  walk: { n: 8, stride: 11.3, ms: 90 },
  run: { n: 6, stride: 32.4, ms: 70 },
  attack: { n: 6, ms: 75, hit: 3 },
  hurt: { n: 3, ms: 90 },
  die: { n: 6, ms: 110 },
  special: { n: 6, ms: 130, name: "tru", everyMs: 9000 },
};
const DEF = parseMonMotion(RAW)!;

/** Đi từ (x0, y0) theo trục x với tốc độ `v` px/s, đo mỗi `dt` ms trong `ms` ms từ `t0`; trả thời điểm cuối + vị trí cuối + dãy khung. */
function walk(
  tr: MonMotionTracker,
  t0: number,
  x0: number,
  v: number,
  ms: number,
  dt = 50,
): { t: number; x: number; seq: string[] } {
  const seq: string[] = [];
  let x = x0;
  let t = t0;
  for (; t < t0 + ms;) {
    t += dt;
    x += (v * dt) / 1000;
    const f = tr.step(t, x, 0);
    seq.push(`${f.action}:${f.index}`);
  }
  return { t, x, seq };
}

describe("parseMonMotion", () => {
  it("manifest đủ: nhận đúng từng động tác", () => {
    expect(DEF).toMatchObject({
      w: 40,
      h: 40,
      idle: { n: 4, ms: 220 },
      walk: { n: 8, stride: 11.3, ms: 90 },
      run: { n: 6, stride: 32.4, ms: 70 },
      attack: { n: 6, ms: 75, hit: 3 },
      hurt: { n: 3, ms: 90 },
      die: { n: 6, ms: 110 },
      special: { n: 6, ms: 130, everyMs: 9000, name: "tru" },
    });
  });

  it("chỉ cần đứng + đi: loài tối thiểu vẫn dùng được", () => {
    const d = parseMonMotion({
      v: 1,
      w: 40,
      h: 40,
      idle: { n: 2, ms: 300 },
      walk: { n: 4, stride: 8 },
    });
    expect(d).toEqual({
      w: 40,
      h: 40,
      idle: { n: 2, ms: 300 },
      walk: { n: 4, stride: 8 },
    });
  });

  it("rác / thiếu phần bắt buộc / sai phiên bản -> null (người gọi rơi về hình cũ)", () => {
    for (const bad of [
      null,
      undefined,
      "x",
      7,
      [],
      {},
      { ...RAW, v: 2 },
      { ...RAW, v: "1" },
      { ...RAW, w: 7 },
      { ...RAW, h: 300 },
      { ...RAW, w: 40.5 },
      { ...RAW, idle: undefined },
      { ...RAW, walk: undefined },
      { ...RAW, idle: { n: 0, ms: 200 } },
      { ...RAW, idle: { n: 33, ms: 200 } },
      { ...RAW, idle: { n: 1.5, ms: 200 } },
      { ...RAW, idle: { n: 4, ms: 5 } },
      { ...RAW, idle: { n: 4, ms: Number.NaN } },
      { ...RAW, walk: { n: 8, stride: 0 } },
      { ...RAW, walk: { n: 8, stride: -3 } },
      { ...RAW, walk: { n: 8, stride: Number.POSITIVE_INFINITY } },
      { ...RAW, walk: { n: 8, stride: 11, ms: 1 } },
    ])
      expect(parseMonMotion(bad), JSON.stringify(bad)).toBeNull();
  });

  it("động tác tuỳ chọn hỏng thì BỎ riêng nó, loài vẫn dùng được", () => {
    const d = parseMonMotion({
      ...RAW,
      run: { n: 0, stride: 30 },
      attack: { n: 6, ms: 75, hit: 6 }, // khung chạm ngoài 0..n-1
      hurt: { n: 3 }, // thiếu ms
      die: "chết",
      special: { n: 6, ms: 130, everyMs: 500 }, // quá dày
      runFrom: -4,
    })!;
    expect(d).not.toBeNull();
    for (const k of ["run", "attack", "hurt", "die", "special", "runFrom"] as const)
      expect(d[k], k).toBeUndefined();
    expect(d.idle).toEqual({ n: 4, ms: 220 });
  });

  it("khoá lạ / nguy hiểm không lọt vào kết quả", () => {
    const evil = JSON.parse(
      '{"v":1,"w":40,"h":40,"idle":{"n":4,"ms":220},"walk":{"n":8,"stride":11},"__proto__":{"x":1},"constructor":{"y":2},"extra":9}',
    );
    const d = parseMonMotion(evil)!;
    expect(Object.keys(d).sort()).toEqual(["h", "idle", "w", "walk"]);
    expect(({} as { x?: number }).x).toBeUndefined();
  });

  it("tên động tác riêng quá dài bị bỏ (chỉ tên), không bỏ động tác", () => {
    const d = parseMonMotion({ ...RAW, special: { ...RAW.special, name: "x".repeat(40) } })!;
    expect(d.special).toEqual({ n: 6, ms: 130, everyMs: 9000 });
  });
});

describe("tên khung + ngưỡng chạy", () => {
  it("monFrameName: mon-<id>-<động tác>-<số>", () => {
    expect(monFrameName("lang", "walk", 3)).toBe("mon-lang-walk-3");
    expect(monFrameName("tho", "special", 0)).toBe("mon-tho-special-0");
  });

  it("tốc độ tự nhiên = quãng x scale / (n x ms); thiếu ms thì không có", () => {
    expect(gaitNaturalSpeed({ n: 8, stride: 11.3, ms: 90 }, 1)).toBeCloseTo(15.69, 1);
    expect(gaitNaturalSpeed({ n: 8, stride: 11.3, ms: 90 }, 2)).toBeCloseTo(31.39, 1);
    expect(gaitNaturalSpeed({ n: 8, stride: 11.3 }, 1)).toBeUndefined();
  });

  it("runFrom rõ ràng thắng; không thì trung bình tốc độ tự nhiên; thiếu ms thì mặc định; không có dáng chạy thì không bao giờ chạy", () => {
    expect(runThreshold({ ...DEF, runFrom: 90 }, 1)).toBe(90);
    const nat = (11.3 / 0.72 + 32.4 / 0.42) / 2;
    expect(runThreshold(DEF, 1)).toBeCloseTo(nat, 5);
    expect(runThreshold({ ...DEF, walk: { n: 8, stride: 11.3 } }, 1)).toBe(DEFAULT_RUN_FROM);
    expect(runThreshold({ ...DEF, run: undefined }, 1)).toBe(Infinity);
  });
});

describe("MonMotionTracker: đứng / đi / chạy theo tốc độ đo được", () => {
  it("không nhúc nhích: đứng thở, khung theo giờ", () => {
    const tr = new MonMotionTracker(DEF, 1, 1);
    expect(tr.step(0, 100, 100)).toEqual({ action: "idle", index: 0 });
    expect(tr.step(220, 100, 100)).toEqual({ action: "idle", index: 1 });
    expect(tr.step(880, 100, 100)).toEqual({ action: "idle", index: 0 }); // vòng lại sau 4 khung
    expect(tr.measuredSpeed).toBe(0);
  });

  it("đi đều 40 px/s (dưới ngưỡng chạy): dáng đi, tốc độ đo hội tụ", () => {
    const tr = new MonMotionTracker(DEF, 1, 1);
    tr.step(0, 0, 0);
    const r = walk(tr, 0, 0, 40, 1500);
    expect(tr.measuredSpeed).toBeGreaterThan(36);
    expect(tr.measuredSpeed).toBeLessThan(44);
    expect(r.seq.slice(-5).every((s) => s.startsWith("walk:"))).toBe(true);
  });

  it("đi nhanh 120 px/s: chuyển sang dáng chạy; chậm lại về đi rồi đứng", () => {
    // ngưỡng chạy mặc định của DEF = (15,7 + 77,1) / 2 = 46,4 px/s; tụt dưới 0,85 lần ngưỡng thì mới hết chạy (trễ)
    const tr = new MonMotionTracker(DEF, 1, 1);
    tr.step(0, 0, 0);
    let r = walk(tr, 0, 0, 120, 1200);
    expect(r.seq.slice(-4).every((s) => s.startsWith("run:"))).toBe(true);
    r = walk(tr, r.t, r.x, 25, 1500); // dưới ngưỡng chạy x 0,85 (trễ): hết chạy
    expect(r.seq.slice(-4).every((s) => s.startsWith("walk:"))).toBe(true);
    r = walk(tr, r.t, r.x, 0, 1500);
    expect(r.seq.slice(-3).every((s) => s.startsWith("idle:"))).toBe(true);
  });

  it("trễ: tốc độ lơ lửng giữa MOVE_OFF và MOVE_ON không làm nhấp nháy đứng / đi", () => {
    const mid = (MOVE_ON + MOVE_OFF) / 2;
    const idleFirst = new MonMotionTracker(DEF, 1, 1);
    idleFirst.step(0, 0, 0);
    const a = walk(idleFirst, 0, 0, mid, 2000);
    expect(a.seq.every((s) => s.startsWith("idle:"))).toBe(true); // chưa vượt MOVE_ON: vẫn đứng
    const movingFirst = new MonMotionTracker(DEF, 1, 1);
    movingFirst.step(0, 0, 0);
    const w = walk(movingFirst, 0, 0, 40, 800); // đang đi
    const b = walk(movingFirst, w.t, w.x, mid, 2000); // đủ lâu để tốc độ làm mượt hội tụ về `mid`
    expect(movingFirst.measuredSpeed).toBeLessThan(MOVE_ON); // dưới MOVE_ON...
    expect(movingFirst.measuredSpeed).toBeGreaterThan(MOVE_OFF); // ...nhưng trên MOVE_OFF
    expect(b.seq.slice(-6).every((s) => s.startsWith("walk:"))).toBe(true); // vẫn đi (có trễ)
  });

  it("trễ ở ngưỡng chạy: tốc độ nằm giữa 0,85 x ngưỡng và ngưỡng thì GIỮ dáng đang có (đang chạy vẫn chạy, đang đi vẫn đi)", () => {
    const at = runThreshold(DEF, 1); // 46,4
    const v = at * 0.92;
    const fromRun = new MonMotionTracker(DEF, 1, 1);
    fromRun.step(0, 0, 0);
    let r = walk(fromRun, 0, 0, 120, 1200);
    r = walk(fromRun, r.t, r.x, v, 2000);
    expect(r.seq.slice(-5).every((s) => s.startsWith("run:"))).toBe(true);
    const fromWalk = new MonMotionTracker(DEF, 1, 1);
    fromWalk.step(0, 0, 0);
    r = walk(fromWalk, 0, 0, 25, 1200);
    r = walk(fromWalk, r.t, r.x, v, 2000);
    expect(r.seq.slice(-5).every((s) => s.startsWith("walk:"))).toBe(true);
  });

  it("dịch chuyển tức thời (bước nhảy > TELEPORT_PX): không tính thành tốc độ, quái vẫn đứng", () => {
    const tr = new MonMotionTracker(DEF, 1, 1);
    tr.step(0, 0, 0);
    tr.step(50, TELEPORT_PX + 1, 0);
    expect(tr.measuredSpeed).toBe(0);
    expect(tr.step(100, TELEPORT_PX + 1, 0).action).toBe("idle");
  });

  it("đầu vào hỏng (NaN, Infinity, đồng hồ không tiến / lùi): không ném, không sinh NaN", () => {
    const tr = new MonMotionTracker(DEF, 1, 1);
    tr.step(100, 0, 0);
    for (const [t, x, y] of [
      [100, 5, 5],
      [50, 9, 9],
      [200, Number.NaN, 0],
      [210, 0, Number.POSITIVE_INFINITY],
    ] as const) {
      const f = tr.step(t, x, y);
      expect(Number.isFinite(f.index)).toBe(true);
    }
    expect(Number.isFinite(tr.measuredSpeed)).toBe(true);
  });
});

describe("MonMotionTracker: chân không trượt (pha theo QUÃNG ĐƯỜNG)", () => {
  /** Đi đúng `dist` px theo từng bước 0,5 px và ghi khung đã thấy. */
  function framesOverDistance(def: MonMotionDef, v: number, dist: number, scale = 1): string[] {
    const tr = new MonMotionTracker(def, scale, 1);
    let t = 0;
    let x = 0;
    tr.step(t, x, 0);
    const seen: string[] = [];
    const dtMs = (0.5 * 1000) / v;
    while (x < dist) {
      t += dtMs;
      x += 0.5;
      const f = tr.step(t, x, 0);
      if (f.action === "walk") seen.push(`${f.index}`);
    }
    return seen;
  }

  it("đi đúng MỘT quãng chu kì thì duyệt đủ n khung theo thứ tự, ở mọi tốc độ", () => {
    for (const v of [20, 30, 45]) {
      const seen = framesOverDistance(DEF, v, 11.3);
      const order = [...new Set(seen)].map(Number);
      expect(order, `v=${v}`).toEqual([...order].sort((a, b) => a - b)); // tăng dần, không lùi
      expect(new Set(seen).size, `v=${v}`).toBeGreaterThanOrEqual(7); // gần đủ 8 khung (khung cuối có thể chưa tới)
    }
  });

  it("quãng chu kì lớn gấp đôi (hoặc scale gấp đôi) thì khung chạy chậm gấp đôi: cùng quãng đi chỉ duyệt nửa số khung", () => {
    const base = new Set(framesOverDistance(DEF, 30, 11.3)).size;
    const doubleStride = new Set(
      framesOverDistance({ ...DEF, walk: { ...DEF.walk, stride: 22.6 } }, 30, 11.3),
    ).size;
    const doubleScale = new Set(framesOverDistance(DEF, 30, 11.3, 2)).size;
    expect(doubleStride).toBeLessThanOrEqual(Math.ceil(base / 2) + 1);
    expect(doubleScale).toBeLessThanOrEqual(Math.ceil(base / 2) + 1);
  });

  it("không có dáng chạy: tốc độ cao vẫn dùng khung đi (action walk), không trượt", () => {
    const tr = new MonMotionTracker({ ...DEF, run: undefined }, 1, 1);
    tr.step(0, 0, 0);
    const r = walk(tr, 0, 0, 200, 800);
    expect(r.seq.slice(-3).every((s) => s.startsWith("walk:"))).toBe(true);
  });

  it("bước ngắn mà đuổi nhanh (#3970): khung chạy không quá trần, không bỏ tư thế ở màn 30 Hz", () => {
    const ran = { ...DEF, run: { n: 6, stride: 7, ms: 70 } }; // 110 px/s: không trần thì ~94 khung/giây
    for (const dt of [1000 / 60, 1000 / 30]) {
      const tr = new MonMotionTracker(ran, 1, 1);
      tr.step(0, 0, 0);
      const { t, x } = walk(tr, 0, 0, 110, 1000, dt);
      const run = walk(tr, t, x, 110, 2000, dt).seq.map((s) => Number(s.split(":")[1]));
      const buoc = run.slice(1).map((k, i) => (k - run[i]! + 6) % 6);
      expect(Math.max(...buoc), `dt=${dt}`).toBe(1);
      const fps = buoc.reduce((a, b) => a + b, 0) / 2;
      expect(Math.abs(fps - MAX_GAIT_FPS), `dt=${dt}`).toBeLessThan(1.5);
    }
  });
});

describe("MonMotionTracker: đánh, trúng đòn, chết", () => {
  it("đánh: chơi đủ n khung (đúng ms) rồi về đứng; tin dồn trong lúc đang đánh không làm đánh lại từ đầu", () => {
    const tr = new MonMotionTracker(DEF, 1, 1);
    tr.step(0, 0, 0);
    tr.markAttack(1000);
    expect(tr.step(1000, 0, 0)).toEqual({ action: "attack", index: 0 });
    expect(tr.step(1000 + 75 * 3, 0, 0)).toEqual({ action: "attack", index: 3 });
    tr.markAttack(1000 + 75 * 3); // tin thứ hai giữa chừng
    expect(tr.step(1000 + 75 * 4, 0, 0)).toEqual({ action: "attack", index: 4 }); // không quay về khung 0
    expect(tr.step(1000 + 75 * 6, 0, 0).action).toBe("idle");
    // xong rồi thì đòn sau chơi lại từ đầu
    tr.markAttack(5000);
    expect(tr.step(5000, 0, 0)).toEqual({ action: "attack", index: 0 });
  });

  it("đánh thắng đi / chạy; hết đòn thì về đi", () => {
    const tr = new MonMotionTracker(DEF, 1, 1);
    tr.step(0, 0, 0);
    const w = walk(tr, 0, 0, 40, 600);
    tr.markAttack(w.t);
    expect(tr.step(w.t + 10, w.x + 1, 0).action).toBe("attack");
    const after = walk(tr, w.t + 10, w.x + 1, 40, 600);
    expect(after.seq.at(-1)!.startsWith("walk:")).toBe(true);
  });

  it("trúng đòn cắt ngang đòn đánh, đòn đánh dở chạy tiếp theo giờ thật sau khi hết giật lùi", () => {
    const tr = new MonMotionTracker(DEF, 1, 1);
    tr.step(0, 0, 0);
    tr.markAttack(0); // đánh 450 ms
    tr.markHurt(100); // giật lùi 270 ms (tới 370)
    expect(tr.step(100, 0, 0)).toEqual({ action: "hurt", index: 0 });
    expect(tr.step(370 - 1, 0, 0).action).toBe("hurt");
    expect(tr.step(380, 0, 0)).toEqual({ action: "attack", index: 5 }); // 380 / 75 = khung 5, còn dở
    expect(tr.step(450, 0, 0).action).toBe("idle");
  });

  it("chết: chơi một lần rồi giữ khung cuối mãi; mọi tin sau đó bị bỏ; dieMs đúng", () => {
    const tr = new MonMotionTracker(DEF, 1, 1);
    tr.step(0, 0, 0);
    tr.markAttack(10);
    tr.markDie(50);
    expect(tr.dieMs()).toBe(660);
    expect(tr.step(50, 0, 0)).toEqual({ action: "die", index: 0 });
    expect(tr.step(50 + 110 * 2, 0, 0)).toEqual({ action: "die", index: 2 });
    expect(tr.step(50 + 660, 0, 0)).toEqual({ action: "die", index: 5 });
    tr.markAttack(5000);
    tr.markHurt(5000);
    tr.markDie(6000);
    expect(tr.step(99999, 500, 0)).toEqual({ action: "die", index: 5 });
  });

  it("loài không có động tác ấy: tin bị bỏ qua, has() báo đúng, không ném", () => {
    const tr = new MonMotionTracker({ w: 40, h: 40, idle: DEF.idle, walk: DEF.walk }, 1, 1);
    tr.markAttack(0);
    tr.markHurt(0);
    tr.markDie(0);
    expect(tr.step(10, 0, 0).action).toBe("idle");
    expect(tr.dieMs()).toBe(0);
    expect(tr.attackHit()).toBeUndefined();
    expect(["idle", "walk"].every((a) => tr.has(a as never))).toBe(true);
    expect(["run", "attack", "hurt", "die", "special"].some((a) => tr.has(a as never))).toBe(false);
  });

  it("attackHit: khung chạm đích và độ trễ từ lúc bắt đầu đánh", () => {
    expect(new MonMotionTracker(DEF, 1, 1).attackHit()).toEqual({ frame: 3, atMs: 225 });
  });
});

describe("MonMotionTracker: động tác riêng (tru, vồ...)", () => {
  /** Giờ đầu tiên (bước 50 ms) mà quái đứng yên làm động tác riêng. */
  function firstSpecial(seed: number, limit = 60000): number {
    const tr = new MonMotionTracker(DEF, 1, seed, 0);
    for (let t = 0; t <= limit; t += 50) if (tr.step(t, 0, 0).action === "special") return t;
    return -1;
  }

  it("lúc đứng yên, cách quãng ~everyMs (0,36x..1,4x), tất định theo seed, hai seed lệch nhau", () => {
    const a = firstSpecial(1);
    expect(a).toBeGreaterThanOrEqual(9000 * 0.36 - 50);
    expect(a).toBeLessThanOrEqual(9000 * 1.4 + 50);
    expect(firstSpecial(1)).toBe(a); // tất định
    const seeds = [1, 2, 3, 4, 5, 6].map((s) => firstSpecial(s));
    expect(new Set(seeds).size).toBeGreaterThan(3); // không cùng tru một lúc
  });

  it("chơi đủ n khung rồi về đứng, rồi lặp lại sau một quãng", () => {
    const tr = new MonMotionTracker(DEF, 1, 7, 0);
    const seq: string[] = [];
    let last = "";
    for (let t = 0; t <= 40000; t += 25) {
      const f = tr.step(t, 0, 0);
      const k = f.action === "special" ? `special` : "other";
      if (k !== last) seq.push(k);
      last = k;
    }
    expect(seq.filter((s) => s === "special").length).toBeGreaterThanOrEqual(2);
    // một lần làm riêng kéo dài n x ms = 780 ms
    const tr2 = new MonMotionTracker(DEF, 1, 7, 0);
    let start = -1;
    let end = -1;
    for (let t = 0; t <= 20000; t += 10) {
      const f = tr2.step(t, 0, 0);
      if (f.action === "special" && start < 0) start = t;
      if (start >= 0 && end < 0 && f.action !== "special") end = t;
    }
    expect(end - start).toBeGreaterThanOrEqual(770);
    expect(end - start).toBeLessThanOrEqual(800);
  });

  it("không bao giờ cắt ngang lúc đang đi; trúng đòn / đánh cắt động tác riêng đang chơi", () => {
    const tr = new MonMotionTracker(DEF, 1, 1, 0);
    tr.step(0, 0, 0);
    const w = walk(tr, 0, 0, 40, 30000); // đi suốt 30 s, quá hạn động tác riêng nhiều lần
    expect(w.seq.some((s) => s.startsWith("special:"))).toBe(false);
    // dừng lại: động tác riêng đã quá hạn thì chơi ngay khi đứng yên đủ để hết đi
    const tr2 = new MonMotionTracker(DEF, 1, 1, 0);
    const t0 = firstSpecial(1);
    tr2.step(t0 - 50, 0, 0);
    expect(tr2.step(t0, 0, 0).action).toBe("special");
    tr2.markHurt(t0 + 100);
    expect(tr2.step(t0 + 110, 0, 0).action).toBe("hurt");
    expect(tr2.step(t0 + 100 + 270 + 10, 0, 0).action).toBe("idle"); // động tác riêng bị bỏ, không chơi tiếp
  });
});
