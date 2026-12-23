// Cầu nối trạng thái người chơi <-> hoạt ảnh lớp: chọn trạng thái xin hàng và bước cảnh nên làm.
import { describe, expect, it } from "vitest";
import { AVATAR_STATES, CAST_POSES, castStateOf, type AvatarState } from "@tien-gioi/shared";
import type { PlayerAnimState } from "../anim/player-anim";
import { AVATAR_ART_L0 } from "./look-assets";
import { avatarStateFor, avatarStep, avatarWantedState } from "./avatar-state";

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
