// Cầu nối trạng thái người chơi <-> hoạt ảnh lớp: chọn trạng thái xin hàng và bước cảnh nên làm.
import { describe, expect, it } from "vitest";
import {
  AVATAR_STATES,
  CAST_POSES,
  castHighStateOf,
  castStateOf,
  type AvatarState,
} from "@tien-gioi/shared";
import type { PlayerAnimState } from "../anim/player-anim";
import { AVATAR_ART_L0 } from "./look-assets";
import {
  avatarStateFor,
  BREAK_WAIT_MS,
  BREAK_FX_AT_MS,
  breakAnimActive,
  breakFxDue,
  breakFxStale,
  markBreakShown,
  newBreakAnim,
  avatarStep,
  avatarWantedState,
  newSpeedTrack,
  nextRunning,
  RUN_ENTER_RATIO,
  RUN_EXIT_RATIO,
  SPEED_TELEPORT_PX_S,
  stepSpeedTrack,
} from "./avatar-state";

const L0 = new Set<AvatarState>(AVATAR_ART_L0.states);
const ALL = new Set<AvatarState>(AVATAR_STATES);
const PLAYER_STATES: PlayerAnimState[] = ["idle", "walk", "slash", "hurt", "die"];

describe("avatarStateFor", () => {
  it("gói L0 hiện nay (#2002) có đủ năm trạng thái người chơi: mỗi trạng thái xin đúng hàng của mình", () => {
    expect(PLAYER_STATES.map((s) => avatarStateFor(s, L0))).toEqual(PLAYER_STATES);
    for (const st of ["run", "hurt", "die", "meditate"] as const) expect(L0.has(st), st).toBe(true);
  });

  it("gói CŨ (idle / walk / slash): ba trạng thái có hình giữ nguyên, hurt dùng idle, die không có hình", () => {
    const old = new Set<AvatarState>(["idle", "walk", "slash"]);
    expect(PLAYER_STATES.map((s) => avatarStateFor(s, old))).toEqual([
      "idle",
      "walk",
      "slash",
      "idle",
      null,
    ]);
  });

  it("gói đủ trạng thái: mỗi trạng thái xin đúng hàng của mình (hurt / die có hình riêng)", () => {
    expect(PLAYER_STATES.map((s) => avatarStateFor(s, ALL))).toEqual(PLAYER_STATES);
  });

  it("không có idle thì hurt cũng không có chỗ lùi: null; gói rỗng thì mọi trạng thái null", () => {
    expect(avatarStateFor("hurt", new Set<AvatarState>(["walk"]))).toBeNull();
    for (const s of PLAYER_STATES) expect(avatarStateFor(s, new Set())).toBeNull();
  });

  it("chiêu BẬC CAO (`cast_<tư thế>_cao`, mục 108.3): gói có hàng riêng thì dùng; gói bản 1 (không có) lùi về bậc thường cùng tư thế; thiếu cả hai thì lùi về `slash`, rồi null", () => {
    for (const p of CAST_POSES) {
      const cao = castHighStateOf(p);
      const thuong = castStateOf(p);
      expect(avatarStateFor(cao, new Set<AvatarState>([cao, thuong, "slash"])), p).toBe(cao);
      expect(avatarStateFor(cao, L0), `${p} gói L0 bản 1`).toBe(thuong);
      expect(avatarStateFor(cao, new Set<AvatarState>(["idle", "slash"])), p).toBe("slash");
      expect(avatarStateFor(cao, new Set<AvatarState>(["idle"])), p).toBeNull();
      // bậc cao KHÔNG lùi sang tư thế khác
      const khac = CAST_POSES.find((q) => q !== p)!;
      expect(avatarStateFor(cao, new Set<AvatarState>([castStateOf(khac)])), p).toBeNull();
    }
  });

  it("mọi trạng thái người chơi cũ đều là trạng thái hợp lệ của bảng hoạt ảnh (không lệch tên)", () => {
    for (const s of PLAYER_STATES) expect(AVATAR_STATES).toContain(s);
  });
});

describe("avatarStep", () => {
  const anim = { key: "av|x", flip: false };
  it.each([
    // [đang hiện bằng hình ghép, trạng thái có hình ghép, anim bind trả] -> bước
    [false, true, anim, "use"],
    [true, true, anim, "use"],
    [true, true, null, "keep"], // hàng mới chưa ghép xong: giữ hoạt ảnh đang phát, không nhảy về bản dựng sẵn
    [false, true, null, "fallback"], // chưa từng hiện: vẽ bản dựng sẵn cho tới khi hàng sẵn sàng
    [true, false, null, "fallback"], // trạng thái không có hình (die): lùi về bản dựng sẵn
    [false, false, null, "fallback"],
    [true, false, anim, "fallback"], // dù có anim, trạng thái không có hình thì không dùng
  ] as const)("shown=%s wants=%s anim=%j -> %s", (shown, wants, a, step) => {
    expect(avatarStep(shown, wants, a)).toBe(step);
  });
});

describe("niệm chiêu (#2365 PR 4)", () => {
  const POSES = CAST_POSES.map(castStateOf);

  it("gói L0 từ #2430 có đủ năm thân niệm chiêu, mỗi tư thế xin đúng hàng của mình", () => {
    for (const st of POSES) {
      expect(L0.has(st), `${st} phải có trong AVATAR_ART_L0.states`).toBe(true);
      expect(avatarStateFor(st, L0)).toBe(st);
    }
  });

  it("gói CŨ chưa có thân niệm chiêu: niệm chiêu lùi về `slash` (như trước khi có tư thế riêng); không có `slash` thì null", () => {
    const old = new Set<AvatarState>(["idle", "walk", "slash"]);
    for (const st of POSES) expect(avatarStateFor(st, old)).toBe("slash");
    for (const st of POSES)
      expect(avatarStateFor(st, new Set<AvatarState>(["idle", "walk"]))).toBeNull();
  });

  it("avatarWantedState: đang niệm (now < until) thì `cast_<tư thế>` thay đòn đánh / đi / đứng; hết hạn thì trở về trạng thái cũ", () => {
    const cast = { pose: "slam", until: 1000 } as const;
    for (const s of ["slash", "walk", "idle"] as const) {
      expect(avatarWantedState(s, cast, 999)).toBe("cast_slam");
      expect(avatarWantedState(s, cast, 1000)).toBe(s); // hết đúng mốc: không còn niệm
      expect(avatarWantedState(s, cast, 5000)).toBe(s);
    }
  });

  it("avatarWantedState: gục / bị đánh KHÔNG bị tư thế niệm đè; không có thông tin niệm thì giữ nguyên", () => {
    const cast = { pose: "thrust", until: 1000 } as const;
    expect(avatarWantedState("die", cast, 10)).toBe("die");
    expect(avatarWantedState("hurt", cast, 10)).toBe("hurt");
    for (const s of PLAYER_STATES) expect(avatarWantedState(s, undefined, 10)).toBe(s);
  });

  it("mỗi tư thế trong CAST_POSES cho đúng một trạng thái khác nhau", () => {
    const got = CAST_POSES.map((pose) => avatarWantedState("slash", { pose, until: 10 }, 0));
    expect(new Set(got).size).toBe(CAST_POSES.length);
    expect(got).toEqual(POSES);
  });
});

describe("avatarWantedState: meditate / run (#2002)", () => {
  const none = undefined;
  it("đứng yên mà đang đả tọa: meditate; đang đi thì KHÔNG (đả tọa chỉ khi đứng yên)", () => {
    expect(avatarWantedState("idle", none, 0, { meditating: true })).toBe("meditate");
    expect(avatarWantedState("walk", none, 0, { meditating: true })).toBe("walk");
    expect(avatarWantedState("idle", none, 0, { meditating: false })).toBe("idle");
    expect(avatarWantedState("idle", none, 0)).toBe("idle");
  });

  it("đang đi mà chạy nhanh: run; đứng yên / đánh không bị đổi", () => {
    expect(avatarWantedState("walk", none, 0, { running: true })).toBe("run");
    expect(avatarWantedState("walk", none, 0, { running: false })).toBe("walk");
    expect(avatarWantedState("idle", none, 0, { running: true })).toBe("idle");
    expect(avatarWantedState("slash", none, 0, { running: true, meditating: true })).toBe("slash");
  });

  it("gục / bị đánh thắng đả tọa và chạy; niệm chiêu thắng cả hai", () => {
    for (const st of ["die", "hurt"] as const)
      expect(avatarWantedState(st, none, 0, { running: true, meditating: true }), st).toBe(st);
    const cast = { pose: CAST_POSES[0], until: 100 };
    expect(avatarWantedState("walk", cast, 50, { running: true })).toBe(castStateOf(CAST_POSES[0]));
    expect(avatarWantedState("idle", cast, 50, { meditating: true })).toBe(
      castStateOf(CAST_POSES[0]),
    );
    expect(avatarWantedState("walk", cast, 150, { running: true })).toBe("run"); // hết niệm
  });
});

describe("đo vận tốc + nextRunning (#2002: run khi >= 1,25 x tốc độ cơ bản, có độ trễ)", () => {
  const BASE = 200;
  /** Đi thẳng `speed` px / giây trong `ms` ms, mẫu mỗi 50 ms; trả vận tốc đo cuối. */
  const walk = (tr: ReturnType<typeof newSpeedTrack>, speed: number, ms: number, t0 = 0) => {
    let v = 0;
    let t = t0;
    for (; t <= t0 + ms; t += 50) v = stepSpeedTrack(tr, (speed * t) / 1000, 0, t);
    return v;
  };

  it("đi đều ở tốc độ cơ bản: vận tốc đo ~ tốc độ cơ bản, KHÔNG chạy; đi 1,5 lần: chạy", () => {
    const a = newSpeedTrack();
    const v1 = walk(a, BASE, 2000);
    expect(v1).toBeGreaterThan(BASE * 0.9);
    expect(v1).toBeLessThan(BASE * 1.1);
    expect(nextRunning(false, v1, BASE)).toBe(false);
    const b = newSpeedTrack();
    const v2 = walk(b, BASE * 1.5, 2000);
    expect(nextRunning(false, v2, BASE)).toBe(true);
  });

  it("độ trễ: vào ở >= 1,25 lần, ra ở < 1,1 lần, giữa hai ngưỡng giữ nguyên", () => {
    expect(RUN_ENTER_RATIO).toBe(1.25);
    expect(RUN_EXIT_RATIO).toBe(1.1);
    expect(nextRunning(false, BASE * 1.25, BASE)).toBe(true);
    expect(nextRunning(false, BASE * 1.24, BASE)).toBe(false);
    expect(nextRunning(true, BASE * 1.12, BASE)).toBe(true); // giữa hai ngưỡng: giữ
    expect(nextRunning(false, BASE * 1.12, BASE)).toBe(false);
    expect(nextRunning(true, BASE * 1.09, BASE)).toBe(false);
  });

  it("tốc độ cơ bản không hợp lệ / vận tốc lạ: không chạy, không ném", () => {
    for (const base of [0, -5, NaN, Infinity * 0])
      expect(nextRunning(true, 999, base), String(base)).toBe(false);
    expect(nextRunning(true, NaN, BASE)).toBe(false);
  });

  it("làm mượt: một mẫu nhảy đơn lẻ không bật chạy ngay; dịch chuyển tức thời (qua cổng) đặt lại về 0", () => {
    const tr = newSpeedTrack();
    walk(tr, BASE, 1000);
    // một bước dài bất thường nhưng dưới ngưỡng dịch chuyển (vd người khác cập nhật vị trí dồn): EMA không vọt qua ngưỡng chạy
    const before = tr.v;
    const t = tr.t + 100;
    const v = stepSpeedTrack(tr, tr.x + 40, 0, t); // 400 px / s tức thời
    expect(v).toBeLessThan(BASE * 1.25);
    expect(v).toBeGreaterThan(before);
    const tp = stepSpeedTrack(tr, tr.x + 500, 0, t + 100); // 5000 px / s: dịch chuyển
    expect(SPEED_TELEPORT_PX_S).toBeLessThan(5000);
    expect(tp).toBe(0);
    expect(tr.v).toBe(0);
  });

  it("mẫu đầu tiên, thời gian đứng / lùi, toạ độ hỏng: vận tốc 0, không ném", () => {
    const tr = newSpeedTrack();
    expect(stepSpeedTrack(tr, 10, 10, 1000)).toBe(0);
    expect(stepSpeedTrack(tr, 20, 10, 1000)).toBe(0); // dt = 0
    expect(stepSpeedTrack(tr, 30, 10, 900)).toBe(0); // thời gian lùi
    expect(stepSpeedTrack(tr, NaN, 0, 1100)).toBe(0);
    expect(stepSpeedTrack(tr, 40, 10, 1200)).toBe(0); // sau toạ độ hỏng, mẫu kế đặt lại
  });
});

describe("đột phá (`dot_pha`)", () => {
  it("chỉ thay lúc đứng yên và thắng đả tọa; đi, đánh, trúng đòn, gục, niệm chiêu thì không", () => {
    const x = { breaking: true, meditating: true, running: true };
    expect(avatarWantedState("idle", undefined, 0, x)).toBe("dot_pha");
    expect(avatarWantedState("walk", undefined, 0, x)).toBe("run");
    for (const s of ["slash", "hurt", "die"] as const)
      expect(avatarWantedState(s, undefined, 0, x)).toBe(s);
    expect(avatarWantedState("idle", { pose: "raise", until: 9 }, 0, x)).toBe("cast_raise");
    expect(avatarWantedState("idle", undefined, 0, { breaking: false })).toBe("idle");
  });

  it("gói không có tờ `dot_pha` (bản 1) thì vẫn là hình ghép đang đứng, không về bản dựng sẵn", () => {
    expect(avatarStateFor("dot_pha", ALL)).toBe("dot_pha");
    expect(avatarStateFor("dot_pha", L0)).toBe("idle");
    expect(avatarStateFor("dot_pha", new Set<AvatarState>(["walk"]))).toBeNull();
  });

  it("tính giờ từ lúc hình lên: tải xong muộn vẫn phát đủ một lượt; quá hạn chờ thì bỏ", () => {
    const b = newBreakAnim(1000);
    expect(breakAnimActive(undefined, 0)).toBe(false);
    expect(breakAnimActive(b, 1000 + BREAK_WAIT_MS - 1)).toBe(true);
    expect(breakAnimActive(b, 1000 + BREAK_WAIT_MS)).toBe(false);
    markBreakShown(b, 2000);
    const het = b.until!;
    expect(het - 2000).toBeGreaterThanOrEqual(16 * 110); // nhịp của bảng neo: đủ tới khung đứng dậy
    expect(het - 2000).toBeLessThan(16 * 110 + 60);
    markBreakShown(b, 3000); // các khung sau không kéo dài thêm
    expect(b.until).toBe(het);
    expect(breakAnimActive(b, het - 1)).toBe(true);
    expect(breakAnimActive(b, het)).toBe(false);
  });

  it("đột phá: hiệu ứng đi kèm chờ hình lên rồi mới tính giờ, phát đúng lúc bung khí", () => {
    const b = newBreakAnim(1000);
    b.fx = () => {};
    expect(breakFxDue(b, 1900)).toBe(false); // hình chưa tải xong
    markBreakShown(b, 1500);
    expect(breakFxDue(b, 1500 + BREAK_FX_AT_MS - 5)).toBe(false);
    expect(breakFxDue(b, 1500 + BREAK_FX_AT_MS)).toBe(true);
    b.fx = undefined; // đã phát
    expect(breakFxDue(b, 1500 + BREAK_FX_AT_MS)).toBe(false);
  });
});

describe("hiệu ứng đột phá của người ở ngoài màn hình", () => {
  it("vừa quá hạn thì còn phát, trễ hơn một giây thì bỏ; tính theo mốc hết lượt khi động tác đã lên hình", () => {
    const b = newBreakAnim(1000);
    expect(breakFxStale(b, b.waitUntil + 1000)).toBe(false);
    expect(breakFxStale(b, b.waitUntil + 1001)).toBe(true);
    markBreakShown(b, 1500);
    expect(b.until!).toBeGreaterThan(b.waitUntil);
    expect(breakFxStale(b, b.waitUntil + 1001)).toBe(false);
    expect(breakFxStale(b, b.until! + 1001)).toBe(true);
  });
});

describe("ngự kiếm (`ngu_*`)", () => {
  it("đang bay thì thắng niệm chiêu, đi, đả tọa; gục và trúng đòn vẫn thắng", () => {
    const x = { fly: "ngu_bay" as const, meditating: true, running: true, breaking: true };
    const cast = { pose: "raise" as const, until: 10 };
    for (const s of ["idle", "walk", "slash"] as const)
      expect(avatarWantedState(s, cast, 0, x), s).toBe("ngu_bay");
    expect(avatarWantedState("die", cast, 0, x)).toBe("die");
    expect(avatarWantedState("hurt", cast, 0, x)).toBe("hurt");
  });

  it("gói không có tờ bay: bay tới lùi về đi, còn lại về đứng; có tờ thì giữ", () => {
    expect(avatarStateFor("ngu_bay", ALL)).toBe("ngu_bay");
    expect(avatarStateFor("ngu_bay", L0)).toBe("walk");
    for (const s of ["ngu_cat_canh", "ngu_lo_lung", "ngu_dap"] as const)
      expect(avatarStateFor(s, L0), s).toBe("idle");
    expect(avatarStateFor("ngu_dap", new Set<AvatarState>(["walk"]))).toBeNull();
  });
});

describe("carryStride: bước chân nối tiếp khi rẽ (#3924)", () => {
  it("đi / chạy sang hướng khác giữ nguyên khung chân; hàng ngắn hơn thì quay vòng", async () => {
    const { carryStride } = await import("./avatar-state");
    expect(carryStride("walk", "walk", 5, 8)).toBe(4);
    expect(carryStride("walk", "run", 8, 8)).toBe(7);
    expect(carryStride("run", "walk", 8, 6)).toBe(1);
  });
  it("vào đi từ đứng, ra đòn từ đi, chưa có khung: từ đầu", async () => {
    const { carryStride } = await import("./avatar-state");
    expect(carryStride("idle", "walk", 5, 8)).toBe(0);
    expect(carryStride("walk", "slash", 5, 7)).toBe(0);
    expect(carryStride(undefined, "walk", 5, 8)).toBe(0);
    expect(carryStride("walk", "walk", undefined, 8)).toBe(0);
    expect(carryStride("walk", "walk", 5, 0)).toBe(0);
  });
});
