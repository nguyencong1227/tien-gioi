import { describe, it, expect } from "vitest";
import {
  HURT_MAX_DEFER_MS,
  PLAYER_DIE_FRAMES,
  ACT_LATE_MS,
  actAngle,
  actStartFrame,
  CORPSE_ALPHA,
  deadAlpha,
  markPlayerHurt,
  newPlayerAnimClock,
  playerAnimKey,
  playerAnimMs,
  playerAnimState,
  type PlayerAnimInput,
} from "./player-anim";

const input = (o: Partial<PlayerAnimInput> = {}): PlayerAnimInput => ({
  dead: false,
  slashUntil: 0,
  moving: false,
  ...o,
});

describe("gfx/anim/player-anim: máy trạng thái hoạt ảnh người chơi", () => {
  it("mặc định đứng; đang đi thì đi", () => {
    const c = newPlayerAnimClock();
    expect(playerAnimState(c, 100, input())).toBe("idle");
    expect(playerAnimState(c, 100, input({ moving: true }))).toBe("walk");
  });

  it("đánh (slashUntil còn hạn) thắng đi / đứng, hết hạn thì quay lại", () => {
    const c = newPlayerAnimClock();
    expect(playerAnimState(c, 100, input({ slashUntil: 320, moving: true }))).toBe("slash");
    expect(playerAnimState(c, 319, input({ slashUntil: 320 }))).toBe("slash");
    expect(playerAnimState(c, 320, input({ slashUntil: 320, moving: true }))).toBe("walk");
  });

  it("bị đánh: đúng trong thời lượng rồi thôi; thắng đánh / đi", () => {
    const c = newPlayerAnimClock();
    markPlayerHurt(c, 1000);
    expect(playerAnimState(c, 1000, input({ slashUntil: 5000, moving: true }))).toBe("hurt");
    expect(playerAnimState(c, 1000 + playerAnimMs("hurt") - 1, input())).toBe("hurt");
    expect(playerAnimState(c, 1000 + playerAnimMs("hurt"), input())).toBe("idle");
  });

  it("gục thắng tất cả, kể cả khi vừa bị đánh / đang đánh; hồi sinh thì quay về đứng", () => {
    const c = newPlayerAnimClock();
    markPlayerHurt(c, 0);
    expect(playerAnimState(c, 10, input({ dead: true, slashUntil: 999, moving: true }))).toBe(
      "die",
    );
    expect(playerAnimState(c, 10_000_000, input({ dead: true }))).toBe("die");
    expect(playerAnimState(c, 10_000_000, input({ dead: false }))).toBe("idle");
  });

  it("khoá hoạt ảnh: gục không có hướng, còn lại theo hướng; bộ đồ robe có tiền tố riêng", () => {
    expect(playerAnimKey("me", "die", "left")).toBe("me-die");
    expect(playerAnimKey("me", "die", "up")).toBe("me-die");
    expect(playerAnimKey("me", "hurt", "left")).toBe("me-hurt-left");
    expect(playerAnimKey("robe-hac_ho_bao", "walk", "down")).toBe("robe-hac_ho_bao-walk-down");
    expect(playerAnimKey("other", "slash", "right")).toBe("other-slash-right");
    expect(playerAnimKey("other", "idle", "up")).toBe("other-idle-up");
  });

  it("thời lượng = số khung / tốc độ (gục 4 khung)", () => {
    expect(PLAYER_DIE_FRAMES).toBe(4);
    expect(playerAnimMs("die")).toBe(400);
    expect(playerAnimMs("hurt")).toBe(167);
  });
});

describe("gfx/anim: bị đánh KHÔNG cắt ngang đòn đánh (nit của A ở #346)", () => {
  it("bị đánh giữa đòn: vẫn Chém tới hết đòn rồi mới giật lùi đủ thời lượng, rồi về đứng", () => {
    const c = newPlayerAnimClock();
    const hurtMs = playerAnimMs("hurt");
    markPlayerHurt(c, 1000, 1200); // đòn đánh còn tới 1200
    expect(playerAnimState(c, 1000, input({ slashUntil: 1200 }))).toBe("slash");
    expect(playerAnimState(c, 1199, input({ slashUntil: 1200 }))).toBe("slash");
    expect(playerAnimState(c, 1200, input({ slashUntil: 1200 }))).toBe("hurt");
    expect(playerAnimState(c, 1200 + hurtMs - 1, input())).toBe("hurt");
    expect(playerAnimState(c, 1200 + hurtMs, input())).toBe("idle");
  });

  it("không đang đánh (slashUntil 0 / đã qua): giật lùi ngay như cũ", () => {
    const c = newPlayerAnimClock();
    markPlayerHurt(c, 1000);
    expect(playerAnimState(c, 1000, input())).toBe("hurt");
    markPlayerHurt(c, 5000, 4000); // đòn đánh đã xong từ lâu
    expect(playerAnimState(c, 5000, input())).toBe("hurt");
  });

  it("chờ tối đa HURT_MAX_DEFER_MS dù slashUntil lạ (không kẹt tư thế đánh hoặc hoãn vô hạn)", () => {
    const c = newPlayerAnimClock();
    markPlayerHurt(c, 1000, 999_999);
    expect(c.hurtFrom).toBe(1000 + HURT_MAX_DEFER_MS);
    markPlayerHurt(c, 1000, Number.NaN);
    expect(c.hurtFrom).toBe(1000);
    markPlayerHurt(c, 1000, Number.POSITIVE_INFINITY);
    expect(c.hurtFrom).toBe(1000);
  });

  it("gục vẫn thắng cả lúc đang chờ giật lùi; bị đánh lần hai trong lúc chờ thì mốc bắt đầu tính lại", () => {
    const c = newPlayerAnimClock();
    markPlayerHurt(c, 1000, 1200);
    expect(playerAnimState(c, 1100, input({ dead: true, slashUntil: 1200 }))).toBe("die");
    markPlayerHurt(c, 1100, 1200); // đòn thứ hai khi vẫn đang chờ
    expect(c.hurtFrom).toBe(1200);
    expect(playerAnimState(c, 1250, input())).toBe("hurt");
  });
});

describe("gfx/anim: động tác chạy đủ lượt, thân quay theo đòn (#3924)", () => {
  it("giật lùi theo nhịp của gói hình khi đứng, ngắn như cũ khi đang đi (chân không trượt)", () => {
    const c = newPlayerAnimClock();
    markPlayerHurt(c, 1000, 0, 340);
    expect(playerAnimState(c, 1339, input())).toBe("hurt");
    expect(playerAnimState(c, 1340, input())).toBe("idle");
    expect(playerAnimState(c, 1166, input({ moving: true }))).toBe("hurt");
    expect(playerAnimState(c, 1167, input({ moving: true }))).toBe("walk");
  });

  it("trúng thêm đòn khi đang giật lùi: không gia hạn tư thế, nhịp co giãn vẫn có; xong rồi thì đòn sau giật lùi lại", () => {
    const c = newPlayerAnimClock();
    markPlayerHurt(c, 1000, 0, 340);
    markPlayerHurt(c, 1200, 0, 340);
    expect(c).toEqual({ hurtFrom: 1000, hurtUntil: 1340, pulseFrom: 1200 });
    markPlayerHurt(c, 1340, 0, 340);
    expect(c.hurtFrom).toBe(1340);
  });

  it("đang niệm (ms = 0): không có tư thế giật lùi, nhịp co giãn ngay lúc trúng", () => {
    const c = newPlayerAnimClock();
    markPlayerHurt(c, 1000, 1220, 0);
    expect(c.pulseFrom).toBe(1000);
    for (const t of [1000, 1219, 1220, 1500]) expect(playerAnimState(c, t, input())).toBe("idle");
  });

  it("góc thân: của đòn tới hết động tác, rồi về hướng đi; góc hỏng thì bỏ qua", () => {
    const a = { angle: 0, from: 1000, until: 1280, fresh: true };
    expect(actAngle(a, 1279, 1.5)).toBe(0);
    expect(actAngle(a, 1280, 1.5)).toBe(1.5);
    expect(actAngle(undefined, 0, 1.5)).toBe(1.5);
    expect(actAngle({ ...a, angle: NaN }, 1000, 1.5)).toBe(1.5);
  });

  it("động tác tới muộn vào đúng nhịp (#4032): trễ ít thì từ khung đầu, trễ nhiều thì khung ứng với giờ đã trôi, không quá khung cuối", () => {
    const a = { from: 1000, until: 1450 }; // 10 khung x 45 ms
    expect(actStartFrame(a, 1000, 10)).toBe(0);
    expect(actStartFrame(a, 1000 + ACT_LATE_MS, 10)).toBe(0);
    expect(actStartFrame(a, 1216, 10)).toBe(4);
    expect(actStartFrame(a, 1449, 10)).toBe(9);
    expect(actStartFrame(a, 2000, 10)).toBe(9);
    expect(actStartFrame(a, 1216, 0)).toBe(0); // hoạt ảnh chưa đăng ký
    expect(actStartFrame({ from: 1000, until: 1000 }, 1216, 10)).toBe(0);
    expect(actStartFrame(undefined, 1216, 10)).toBe(0);
  });

  it("gục: rõ tới khi ngã xong, rồi mờ dần về xác; giảm chuyển động thì mờ ngay", () => {
    expect(deadAlpha(0, false)).toBe(1);
    expect(deadAlpha(800, false)).toBe(1);
    expect(deadAlpha(950, false)).toBeCloseTo((1 + CORPSE_ALPHA) / 2);
    expect(deadAlpha(1100, false)).toBeCloseTo(CORPSE_ALPHA);
    expect(deadAlpha(4999, false)).toBeCloseTo(CORPSE_ALPHA); // nối liền với đoạn mờ hẳn sau 5 giây
    expect(deadAlpha(0, true)).toBe(CORPSE_ALPHA);
    expect(deadAlpha(NaN, false)).toBe(CORPSE_ALPHA);
  });
});
