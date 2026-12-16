// Bảng hoạt ảnh nhân vật thống nhất (mục 81, docs/THIET_KE_NGOAI_HINH.md mục 4): I vẽ theo, B ghép theo.
import { describe, expect, it } from "vitest";
import {
  AVATAR_ANIMS,
  AVATAR_BAKED_DIRS,
  AVATAR_DIRS,
  AVATAR_FRAME,
  AVATAR_STATES,
  CAST_POSES,
  avatarAnimOf,
  avatarFrameName,
  avatarRowKey,
  avatarRows,
  avatarTotalFrames,
  bakedDirOf,
  castStateOf,
  isAvatarState,
} from "./index";

describe("bảng hoạt ảnh", () => {
  it("trạng thái không trùng; mỗi dòng có số khung, nhịp dương và nguyên", () => {
    expect(new Set(AVATAR_STATES).size).toBe(AVATAR_STATES.length);
    for (const a of AVATAR_ANIMS) {
      expect(Number.isInteger(a.frames) && a.frames > 0, a.state).toBe(true);
      expect(a.fps > 0, a.state).toBe(true);
    }
  });

  it("thứ tự khoá cứng (tên khung nằm trong gói hình đã phát hành: chỉ thêm ở cuối)", () => {
    expect(AVATAR_STATES).toEqual([
      "idle",
      "walk",
      "run",
      "slash",
      "cast_thrust",
      "cast_sweep",
      "cast_raise",
      "cast_slam",
      "cast_channel",
      "hurt",
      "die",
      "meditate",
    ]);
  });

  it("avatarAnimOf: trạng thái trong bảng trả đúng định nghĩa; khoá lạ, khoá prototype, sai kiểu trả undefined (không tụt xuống Object.prototype)", () => {
    for (const s of AVATAR_STATES) expect(avatarAnimOf(s)?.state, s).toBe(s);
    for (const bad of [
      "constructor",
      "__proto__",
      "toString",
      "hasOwnProperty",
      "valueOf",
      "walkk",
      "",
      "Walk",
      5,
      null,
      undefined,
      {},
      [],
      () => 1,
    ])
      expect(avatarAnimOf(bad), String(bad)).toBeUndefined();
  });

  it("đủ năm trạng thái niệm chiêu, mỗi tư thế đúng một trạng thái có hướng", () => {
    expect(CAST_POSES).toHaveLength(5);
    for (const p of CAST_POSES) {
      const s = castStateOf(p);
      expect(isAvatarState(s)).toBe(true);
      expect(avatarAnimOf(s)?.directional).toBe(true);
    }
    expect(AVATAR_STATES.filter((s) => s.startsWith("cast_"))).toHaveLength(CAST_POSES.length);
  });

  it("gục và đả tọa không hướng; còn lại có hướng; chỉ ba trạng thái lặp ngoài đả tọa là đứng / đi / chạy", () => {
    expect(AVATAR_ANIMS.filter((a) => !a.directional).map((a) => a.state)).toEqual([
      "die",
      "meditate",
    ]);
    expect(AVATAR_ANIMS.filter((a) => a.loop).map((a) => a.state)).toEqual([
      "idle",
      "walk",
      "run",
      "meditate",
    ]);
  });

  it("tổng 181 khung cho ngoại hình đủ hướng (số của thiết kế mục 4.1 / 7)", () => {
    expect(avatarTotalFrames()).toBe(181);
  });

  it("cỡ khung là số nguyên dương", () => {
    expect(Number.isInteger(AVATAR_FRAME.w) && AVATAR_FRAME.w > 0).toBe(true);
    expect(Number.isInteger(AVATAR_FRAME.h) && AVATAR_FRAME.h > 0).toBe(true);
  });
});

describe("hướng và hàng", () => {
  it("left là lật right, còn lại giữ nguyên; ba hướng có hình", () => {
    expect(AVATAR_DIRS).toEqual(["down", "up", "left", "right"]);
    expect(AVATAR_BAKED_DIRS).toEqual(["down", "up", "right"]);
    expect(bakedDirOf("left")).toEqual({ dir: "right", flip: true });
    for (const d of ["down", "up", "right"] as const)
      expect(bakedDirOf(d)).toEqual({ dir: d, flip: false });
  });

  it("hàng cần vẽ: 10 trạng thái có hướng x 3 hướng + 2 không hướng = 32 hàng, khoá duy nhất, tổng khung 181 - (left)", () => {
    const rows = avatarRows();
    expect(rows).toHaveLength(32);
    expect(new Set(rows.map((r) => r.key)).size).toBe(rows.length);
    expect(rows.every((r) => r.dir !== ("left" as never))).toBe(true);
    // 181 khung đủ hướng = khung các hàng cần vẽ + khung hướng trái (lật từ phải)
    const left = AVATAR_ANIMS.filter((a) => a.directional).reduce((n, a) => n + a.frames, 0);
    expect(rows.reduce((n, r) => n + r.frames, 0) + left).toBe(avatarTotalFrames());
  });

  it("khoá hàng và tên khung đúng khuôn <lớp>-<trạng thái>-<hướng>-<số>", () => {
    expect(avatarRowKey("walk", "right")).toBe("walk-right");
    expect(avatarRowKey("die", null)).toBe("die");
    expect(avatarFrameName("hair", "walk", "down", 3)).toBe("hair-walk-down-3");
    expect(avatarFrameName("body", "die", null, 0)).toBe("body-die-0");
  });

  it("isAvatarState khớp chính xác (không lọt khoá prototype)", () => {
    expect(isAvatarState("idle")).toBe(true);
    for (const bad of [
      "constructor",
      "__proto__",
      "toString",
      "fly",
      "Idle",
      "",
      3,
      null,
      undefined,
    ])
      expect(isAvatarState(bad)).toBe(false);
  });
});
