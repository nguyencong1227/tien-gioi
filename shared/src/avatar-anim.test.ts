// Bảng hoạt ảnh nhân vật thống nhất (mục 81, docs/THIET_KE_NGOAI_HINH.md mục 4): I vẽ theo, B ghép theo.
import { describe, expect, it } from "vitest";
import {
  AVATAR_ANIMS,
  AVATAR_BAKED_DIRS,
  AVATAR_DIRS,
  AVATAR_FRAME,
  AVATAR_STATES,
  CAST_POSES,
  FLY_TAKEOFF_MS,
  avatarAnimOf,
  avatarFrameName,
  avatarRowKey,
  avatarRows,
  avatarTotalFrames,
  castBaseStateOf,
  castHighStateOf,
  isHighCastState,
  bakedDirOf,
  castStateOf,
  isAvatarState,
  type AvatarState,
} from "./index";

const NGU = ["ngu_cat_canh", "ngu_bay", "ngu_lo_lung", "ngu_dap"];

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
      // thêm ở CUỐI (mục 108.3): chiêu bậc cao
      "cast_thrust_cao",
      "cast_sweep_cao",
      "cast_raise_cao",
      "cast_slam_cao",
      "cast_channel_cao",
      // mục 116: đột phá
      "dot_pha",
      // mục 138.6: ngự kiếm
      ...NGU,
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
    // thêm năm trạng thái BẬC CAO (`cast_<tư thế>_cao`, mục 108.3): mười trạng thái niệm chiêu
    expect(AVATAR_STATES.filter((s) => s.startsWith("cast_"))).toHaveLength(CAST_POSES.length * 2);
    for (const p of CAST_POSES) {
      const h = castHighStateOf(p);
      expect(isAvatarState(h), h).toBe(true);
      expect(isHighCastState(h), h).toBe(true);
      expect(isHighCastState(castStateOf(p)), p).toBe(false);
      expect(avatarAnimOf(h)?.directional, h).toBe(true);
      expect(avatarAnimOf(h)?.loop, h).toBe(false);
      expect(avatarAnimOf(h)?.frames, h).toBe(10);
      expect(castBaseStateOf(h), h).toBe(castStateOf(p));
      expect(castBaseStateOf(castStateOf(p)), p).toBe(castStateOf(p));
    }
  });

  it("gục và đả tọa không hướng; còn lại có hướng; chỉ đứng / đi / chạy, đả tọa và hai trạng thái đang bay là lặp", () => {
    expect(AVATAR_ANIMS.filter((a) => !a.directional).map((a) => a.state)).toEqual([
      "die",
      "meditate",
    ]);
    expect(AVATAR_ANIMS.filter((a) => a.loop).map((a) => a.state)).toEqual([
      "idle",
      "walk",
      "run",
      "meditate",
      "ngu_bay",
      "ngu_lo_lung",
    ]);
  });

  it("tổng 589 khung cho ngoại hình đủ hướng: 181 của các trạng thái cũ (số của thiết kế mục 4.1 / 7) + 200 của năm hàng bậc cao (5 x 10 khung x 4 hướng) + 64 của đột phá (16 x 4) + 144 của ngự kiếm (36 x 4)", () => {
    expect(avatarTotalFrames()).toBe(589);
    const cu = AVATAR_ANIMS.filter(
      (a) => !isHighCastState(a.state) && a.state !== "dot_pha" && !NGU.includes(a.state),
    );
    expect(cu.reduce((n, a) => n + a.frames * (a.directional ? 4 : 1), 0)).toBe(181);
  });

  it("dòng cũ KHÔNG đổi số khung / nhịp (gói bản 1 đang phát hành đọc theo đó); dòng bậc cao, đột phá rồi ngự kiếm nằm ở CUỐI bảng", () => {
    const want: Record<string, [number, number]> = {
      idle: [4, 6],
      walk: [6, 10],
      run: [6, 12],
      slash: [5, 20],
      cast_thrust: [4, 12],
      cast_sweep: [4, 12],
      cast_raise: [4, 12],
      cast_slam: [4, 12],
      cast_channel: [4, 8],
      hurt: [2, 6],
      die: [5, 10],
      meditate: [4, 4],
    };
    for (const [st, [frames, fps]] of Object.entries(want))
      expect([avatarAnimOf(st)?.frames, avatarAnimOf(st)?.fps], st).toEqual([frames, fps]);
    const order = AVATAR_ANIMS.map((a) => a.state);
    expect(order.slice(0, 12)).toEqual(Object.keys(want));
    expect(order.slice(12, 17).every((s) => isHighCastState(s))).toBe(true);
    expect(order.slice(17)).toEqual(["dot_pha", ...NGU]);
  });

  it("đột phá: có hướng, 16 khung phát một lần, dài 1,7-1,8 giây; không phải trạng thái niệm chiêu nên không tự lùi về bậc thường", () => {
    const a = avatarAnimOf("dot_pha")!;
    expect(a).toMatchObject({ directional: true, frames: 16, loop: false });
    expect(a.frames / a.fps).toBeGreaterThan(1.7);
    expect(a.frames / a.fps).toBeLessThan(1.8);
    expect(isHighCastState("dot_pha")).toBe(false);
    expect(castBaseStateOf("dot_pha")).toBe("dot_pha");
  });

  it("ngự kiếm: có hướng; cất cánh vừa khít quãng máy chủ bắt đứng yên; không phải niệm chiêu nên không tự lùi về bậc thường", () => {
    for (const s of NGU) {
      expect(avatarAnimOf(s)?.directional, s).toBe(true);
      expect(isHighCastState(s), s).toBe(false);
      expect(castBaseStateOf(s as AvatarState), s).toBe(s);
    }
    const a = avatarAnimOf("ngu_cat_canh")!;
    expect(Math.abs((a.frames * 1000) / a.fps - FLY_TAKEOFF_MS)).toBeLessThanOrEqual(50);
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

  it("hàng cần vẽ: 20 trạng thái có hướng x 3 hướng + 2 không hướng = 62 hàng, khoá duy nhất, tổng khung 589 - (left)", () => {
    const rows = avatarRows();
    expect(rows).toHaveLength(62);
    expect(new Set(rows.map((r) => r.key)).size).toBe(rows.length);
    expect(rows.every((r) => r.dir !== ("left" as never))).toBe(true);
    // 589 khung đủ hướng = khung các hàng cần vẽ + khung hướng trái (lật từ phải)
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
