// Cầu nối trạng thái người chơi <-> hoạt ảnh lớp: chọn trạng thái xin hàng và bước cảnh nên làm.
import { describe, expect, it } from "vitest";
import { AVATAR_STATES, type AvatarState } from "@tien-gioi/shared";
import type { PlayerAnimState } from "../anim/player-anim";
import { AVATAR_ART_L0 } from "./look-assets";
import { avatarStateFor, avatarStep } from "./avatar-state";

const L0 = new Set<AvatarState>(AVATAR_ART_L0.states);
const ALL = new Set<AvatarState>(AVATAR_STATES);
const PLAYER_STATES: PlayerAnimState[] = ["idle", "walk", "slash", "hurt", "die"];

describe("avatarStateFor", () => {
  it("gói L0 (idle / walk / slash): ba trạng thái có hình giữ nguyên, hurt dùng idle, die không có hình", () => {
    expect(PLAYER_STATES.map((s) => avatarStateFor(s, L0))).toEqual([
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
