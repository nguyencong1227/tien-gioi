import { describe, expect, it } from "vitest";
import fs from "node:fs";
import vm from "node:vm";
import { fileURLToPath } from "node:url";
import { CAST_POSES, skillOf } from "@tien-gioi/shared";
import { castPoseOf } from "../src/gfx/avatar/cast-pose";
import {
  AVATAR_CAST_PLAN,
  AVATAR_CAST_SKILLS,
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
interface FxCall {
  kind: string;
  by: string;
  skill: string;
  x: number;
  y: number;
  angle: number;
  range: number;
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
  const fxCalls: FxCall[] = [];
  let nowMs = 0;
  let cb: (() => void) | null = null;
  const win: Record<string, unknown> = {};
  win.window = win;
  if (!opts.noScene)
    win.__scene = {
      state: { players },
      players: ents,
      onFx: (m: FxCall) => void fxCalls.push(m),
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
  return { driver, players, ents, fxCalls, run, now: () => nowMs, running: () => cb !== null };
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
    const ok = { ticks: 1, turns: 0, slashes: 0, casts: 0, left: 0, returned: 0, bots: 3 };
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

describe("avatar-driver: bot NIỆM CHIÊU (đo draw call nhiều người niệm khác hệ, #2365 PR 4)", () => {
  const castPlan = AVATAR_CAST_PLAN as {
    castEveryMs: number;
    castGroups: number;
    castSkills: string[];
    castRange: number;
  };

  it("kế hoạch MẶC ĐỊNH không niệm (các kịch bản ngoại hình cũ không đổi): không gọi onFx, báo cáo casts = 0", () => {
    expect(AVATAR_DRIVER_PLAN.castEveryMs).toBe(0);
    const p = makePage({ bots: 20 });
    p.driver.start();
    p.run(10_000);
    expect(p.fxCalls).toHaveLength(0);
    expect(JSON.parse(p.driver.stop()!).casts).toBe(0);
  });

  it("năm chiêu của kịch bản là chiêu THẬT, KHÁC tư thế (đủ năm) và KHÁC hệ (đủ năm), không chiêu vận (`castVisuals` chạy ngay)", () => {
    const defs = (AVATAR_CAST_SKILLS as string[]).map((id) => {
      const d = skillOf(id);
      expect(d, `chiêu ${id} còn tồn tại`).toBeDefined();
      return d!;
    });
    expect(defs).toHaveLength(5);
    expect(new Set(defs.map((d) => castPoseOf(d)))).toEqual(new Set(CAST_POSES));
    expect(new Set(defs.map((d) => d.element)).size).toBe(5);
    for (const d of defs) {
      expect(d.element, d.id).not.toBe("none");
      expect(d.windupMs, `${d.id} không phải chiêu vận`).toBeUndefined();
    }
  });

  it("niệm: mỗi `castEveryMs` MỘT nhóm bot (chỉ số % castGroups = lượt) gửi `onFx { kind: cast }` ĐÚNG dạng cảnh nhận; 'me' không bao giờ niệm; mỗi nhóm có đủ các hệ", () => {
    const p = makePage({ bots: 50 });
    p.driver.start(castPlan);
    p.run(castPlan.castEveryMs);
    const first = p.fxCalls.splice(0);
    expect(first.length).toBeGreaterThan(0);
    const botIndex = (id: string) => Number(id.replace("mock-bot-", "")) - 1;
    for (const m of first) {
      expect(m.kind).toBe("cast");
      expect(m.by).toMatch(/^mock-bot-\d+$/);
      expect(botIndex(m.by) % castPlan.castGroups).toBe(0); // lượt đầu = nhóm 0
      expect(castPlan.castSkills).toContain(m.skill);
      expect(m.range).toBe(castPlan.castRange);
      for (const n of [m.x, m.y, m.angle]) expect(Number.isFinite(n)).toBe(true);
    }
    expect(new Set(first.map((m) => m.skill)).size).toBe(castPlan.castSkills.length); // đủ năm chiêu (năm hệ) trong MỘT nhóm
    // lượt sau là nhóm kế
    p.run(castPlan.castEveryMs);
    for (const m of p.fxCalls) expect(botIndex(m.by) % castPlan.castGroups).toBe(1);
    expect(p.fxCalls.every((m) => m.by !== "me")).toBe(true);
  });

  it("báo cáo đếm đúng số lần niệm; bot đang ở NGOÀI danh sách (ra / vào) không niệm; chạy lại cho cùng chuỗi (tất định)", () => {
    const go = () => {
      const p = makePage({ bots: 50 });
      p.driver.start(castPlan);
      p.run(10_000);
      const rep = JSON.parse(p.driver.stop()!);
      expect(rep.casts).toBe(p.fxCalls.length);
      return { rep, calls: p.fxCalls.map((m) => `${m.by}|${m.skill}`).join(",") };
    };
    const a = go();
    expect(a.rep.casts).toBeGreaterThan(50);
    expect(go()).toEqual(a);
    // bot vắng mặt không niệm: dùng danh sách thực thể thiếu một bot
    const p = makePage({ bots: 50 });
    p.driver.start(castPlan);
    p.ents.delete("mock-bot-1"); // `scene.players` không có thực thể này (bot vừa rời vùng nhìn)
    p.run(castPlan.castEveryMs);
    expect(p.fxCalls.some((m) => m.by === "mock-bot-1")).toBe(false);
  });

  it("kịch bản đo nối đúng: cặp `--avatar` (`crowd-ref-*` / `crowd-walk-*`) và `--cast` (`crowd-castref-*` / `crowd-cast-*`) đều truyền tường minh `avatar=cu` / `avatar=lop` (bền khi AVATAR_LAYERS_DEFAULT = true)", () => {
    const src = fs.readFileSync(
      fileURLToPath(new URL("./measure-mobile-perf.mjs", import.meta.url)),
      "utf-8",
    );
    expect(src).toContain('...["ref", "walk"].flatMap((kind) =>');
    expect(src).toContain(
      'query: `crowd=50&looks=many&avatar=${kind === "walk" ? "lop" : "cu"}&debug=1&perf=1`,',
    );
    expect(src).toContain('...["castref", "cast"].flatMap((kind) =>');
    expect(src).toContain(
      'query: `crowd=50&looks=many&avatar=${kind === "cast" ? "lop" : "cu"}&debug=1&perf=1`,',
    );
    expect(src).toContain('avatar: kind === "cast",');
    expect(src).toContain("driverPlan: AVATAR_CAST_PLAN,");
    expect(src).toContain("castPerf: true,");
    expect(src).toContain('const wantCast = args.includes("--cast");');
    expect(src).toContain("ALL_SCENARIOS.filter((s) => s.optIn && !s.pair && !s.castPerf)");
    expect(src).toContain(
      "window.__tgAvatarDriver.start(${JSON.stringify(sc.driverPlan ?? null)})",
    );
    expect(src).toMatch(/isQuick \|\|\s*wantAvatar \|\|\s*wantCast \|\|/); // chạy một phần: không ghi đè bảng docs
  });
});
