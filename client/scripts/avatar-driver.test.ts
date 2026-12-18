import { describe, expect, it } from "vitest";
import vm from "node:vm";
import {
  AVATAR_DRIVER_PLAN,
  AVATAR_DRIVER_SOURCE,
  MIN_DRIVER_BOTS,
  parseAvatarDriverReport,
  // @ts-expect-error module .mjs thuần, không kèm .d.ts
} from "./avatar-driver.mjs";

// Test HỢP ĐỒNG: bộ điều khiển chạy trong TRANG nên test chạy CHÍNH `AVATAR_DRIVER_SOURCE` trong `node:vm` với cảnh giả (Map người giả + Map thực thể + đồng hồ cảnh) và `setInterval` điều khiển được.

interface Bot {
  px: number;
  py: number;
  x: number;
  y: number;
  angle: number;
}
function makePage(opts: { bots?: number; noScene?: boolean } = {}) {
  const n = opts.bots ?? 10;
  const players = new Map<string, Bot>();
  const ents = new Map<string, { slashUntil?: number }>();
  for (let i = 1; i <= n; i++) {
    players.set(`mock-bot-${i}`, { px: 1000, py: 1000, x: 1000, y: 1000, angle: 0 });
    ents.set(`mock-bot-${i}`, {});
  }
  players.set("me", { px: 5, py: 5, x: 5, y: 5, angle: 0 }); // KHÔNG phải bot: không được đụng
  let nowMs = 0;
  let cb: (() => void) | null = null;
  const win: Record<string, unknown> = {};
  win.window = win;
  if (!opts.noScene)
    win.__scene = {
      state: { players },
      players: ents,
      time: {
        get now() {
          return nowMs;
        },
      },
    };
  win.setInterval = (f: () => void) => ((cb = f), 1);
  win.clearInterval = () => void (cb = null);
  const ctx = vm.createContext(win);
  vm.runInContext(AVATAR_DRIVER_SOURCE, ctx);
  const driver = win.__tgAvatarDriver as {
    start: (p?: object) => { ok: boolean; error?: string; bots?: number };
    stop: () => string | null;
  };
  /** Chạy `ms` mili giây theo nhịp tick của kế hoạch. */
  const run = (ms: number, tickMs = AVATAR_DRIVER_PLAN.tickMs) => {
    for (let t = 0; t < ms; t += tickMs) {
      nowMs += tickMs;
      cb?.();
    }
  };
  return { driver, players, ents, run, now: () => nowMs, running: () => cb !== null };
}

describe("avatar-driver: bot đi lại / chém / ra vào (đo ngoại hình theo lớp)", () => {
  it("không có cảnh, hoặc không có bot mock-bot-*: start báo lỗi rõ, không chạy", () => {
    expect(makePage({ noScene: true }).driver.start()).toMatchObject({ ok: false });
    const none = makePage({ bots: 0 });
    const r = none.driver.start();
    expect(r.ok).toBe(false);
    expect(r.error).toMatch(/crowd/);
    expect(none.running()).toBe(false);
  });

  it("start: đếm đúng số bot (người chơi khác 'me' không tính); chạy hai lần liền thì lần hai bị từ chối", () => {
    const p = makePage({ bots: 12 });
    expect(p.driver.start()).toEqual({ ok: true, bots: 12 });
    expect(p.driver.start()).toMatchObject({ ok: false });
    p.driver.stop();
  });

  it("bot ĐI: mỗi tick dịch đúng speed x tickMs / 1000 px theo bốn hướng, angle thuộc {0, PI/2, PI, -PI/2}; 'me' đứng yên", () => {
    const p = makePage({ bots: 8 });
    p.driver.start();
    const before = new Map([...p.players].map(([k, v]) => [k, { px: v.px, py: v.py }]));
    p.run(AVATAR_DRIVER_PLAN.tickMs);
    const step = (AVATAR_DRIVER_PLAN.speed * AVATAR_DRIVER_PLAN.tickMs) / 1000;
    const angles = new Set<number>();
    for (const [id, v] of p.players) {
      if (id === "me") {
        expect([v.px, v.py]).toEqual([5, 5]);
        continue;
      }
      expect(Math.hypot(v.px - before.get(id)!.px, v.py - before.get(id)!.py)).toBeCloseTo(step, 5);
      expect([v.x, v.y]).toEqual([v.px, v.py]); // vị trí thật = vị trí công khai
      angles.add(v.angle);
    }
    for (const a of angles)
      expect([0, Math.PI / 2, Math.PI, -Math.PI / 2].some((x) => Math.abs(x - a) < 1e-9)).toBe(
        true,
      );
    expect(angles.size).toBeGreaterThanOrEqual(3); // chỉ số bot lệch pha nên nhiều hướng cùng lúc
    p.driver.stop();
  });

  it("đổi hướng theo thời gian (turns tăng) và KHÔNG bot nào ra xa quá `radius` quanh điểm xuất phát", () => {
    const p = makePage({ bots: 10 });
    p.driver.start();
    p.run(20_000);
    const rep = JSON.parse(p.driver.stop()!);
    expect(rep.turns).toBeGreaterThan(10);
    for (const [id, v] of p.players)
      if (id !== "me")
        expect(Math.hypot(v.px - 1000, v.py - 1000)).toBeLessThanOrEqual(
          AVATAR_DRIVER_PLAN.radius + 1e-6,
        );
  });

  it("CHÉM: đặt slashUntil = now + slashMs lên thực thể đúng nhóm (chỉ số % slashGroups = lượt), nhóm khác không bị đụng trong cùng nhịp", () => {
    const p = makePage({ bots: 10 });
    p.driver.start();
    p.run(AVATAR_DRIVER_PLAN.slashEveryMs); // nhịp chém đầu tiên (lượt 0)
    const slashed = [...p.ents].filter(([, e]) => e.slashUntil !== undefined).map(([id]) => id);
    expect(slashed.length).toBeGreaterThan(0);
    for (const id of slashed) {
      const i = Number(id.replace("mock-bot-", "")) - 1;
      expect(i % AVATAR_DRIVER_PLAN.slashGroups).toBe(0);
      expect(p.ents.get(id)!.slashUntil).toBe(p.now() + AVATAR_DRIVER_PLAN.slashMs);
    }
    expect(slashed.length).toBeLessThan(10);
    // báo cáo đếm đúng các cú chém đã đặt (leak:test / perf:mobile đỏ nếu bộ điều khiển không tạo tải)
    const report = JSON.parse(p.driver.stop() as string);
    expect(report.slashes).toBeGreaterThanOrEqual(slashed.length);
  });

  it("RA / VÀO: bot rời danh sách `churnAwayMs` rồi quay lại cùng đối tượng cũ; `stop` trả hết bot còn ở ngoài về danh sách", () => {
    const p = makePage({ bots: 10 });
    const snapshot = new Map(p.players);
    p.driver.start();
    p.run(AVATAR_DRIVER_PLAN.churnEveryMs); // tới nhịp rời đầu tiên
    expect(p.players.size).toBe(11 - AVATAR_DRIVER_PLAN.churnCount);
    p.run(AVATAR_DRIVER_PLAN.churnAwayMs + AVATAR_DRIVER_PLAN.tickMs);
    expect(p.players.size).toBe(11); // đã quay lại đủ
    for (const [id, v] of snapshot) expect(p.players.get(id)).toBe(v); // cùng đối tượng
    p.run(AVATAR_DRIVER_PLAN.churnEveryMs - AVATAR_DRIVER_PLAN.churnAwayMs); // nhịp rời thứ hai
    expect(p.players.size).toBeLessThan(11);
    const rep = JSON.parse(p.driver.stop()!);
    expect(p.players.size).toBe(11); // stop trả hết về
    expect(rep.left).toBe(2 * AVATAR_DRIVER_PLAN.churnCount);
    expect(rep.returned).toBe(rep.left);
  });

  it("TẤT ĐỊNH: hai lần chạy cùng kế hoạch cho cùng vị trí và cùng báo cáo", () => {
    const go = () => {
      const p = makePage({ bots: 10 });
      p.driver.start();
      p.run(10_000);
      const rep = p.driver.stop();
      return JSON.stringify({ rep, pos: [...p.players].map(([k, v]) => [k, v.px, v.py, v.angle]) });
    };
    expect(go()).toBe(go());
  });

  it("stop khi chưa start -> null; báo cáo đủ trường và `parseAvatarDriverReport` nhận lại", () => {
    expect(makePage().driver.stop()).toBeNull();
    const p = makePage({ bots: 30 });
    p.driver.start();
    p.run(6000);
    const rep = parseAvatarDriverReport(p.driver.stop());
    expect(rep).toMatchObject({ bots: 30 });
    expect(rep.ticks).toBe(60);
    expect(rep.bots).toBeGreaterThanOrEqual(MIN_DRIVER_BOTS);
  });

  it("parseAvatarDriverReport KHÔNG tin: thiếu trường / số âm / không phải số / JSON hỏng / null -> null", () => {
    const ok = { ticks: 1, turns: 0, slashes: 0, left: 0, returned: 0, bots: 3 };
    expect(parseAvatarDriverReport(JSON.stringify(ok))).toEqual(ok);
    for (const k of Object.keys(ok)) {
      const o: Record<string, unknown> = { ...ok };
      delete o[k];
      expect(parseAvatarDriverReport(JSON.stringify(o)), `thiếu ${k}`).toBeNull();
      expect(parseAvatarDriverReport(JSON.stringify({ ...ok, [k]: -1 })), `${k} âm`).toBeNull();
      expect(parseAvatarDriverReport(JSON.stringify({ ...ok, [k]: "1" })), `${k} chuỗi`).toBeNull();
    }
    for (const bad of ["", "rác", "null", "[]", undefined, null])
      expect(parseAvatarDriverReport(bad as never)).toBeNull();
  });
});
