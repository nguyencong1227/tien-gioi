// Canh nối mã: hướng TÁM PHÍA của hình ghép theo lớp ở `WorldScene.updatePlayerAnim` (#2987, mục 108 điểm 4). Phần thuần (`dir8.ts`, `avatar-controller.ts`, `avatar-system.ts`) đã có test riêng; đây canh chỗ nối
// vào cảnh: hướng đưa cho `avatar.frame` đi qua `avatarDirFor` (tám phía CHỈ khi gói có hàng chéo, kể cả đòn: vệt đi theo `vet` của bảng neo), hướng tám phía lần trước được lưu để giữ độ trễ, các đường khác (bản dựng sẵn, vệt chiêu)
// vẫn dùng bốn phía `dir` cũ nên gói bản 1 hành xử Y NGUYÊN.
import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const scene = fs.readFileSync(path.join(root, "client/src/scenes/WorldScene.ts"), "utf8");
const body = (start: string, end: string) => {
  const i = scene.indexOf(start);
  const j = scene.indexOf(end, i + start.length);
  return i >= 0 && j > i ? scene.slice(i, j) : "";
};

describe("canh nối mã: hướng tám phía của hình ghép ở WorldScene.ts", () => {
  it("nhập `avatarDirFor` và Entity lưu `dir8` (độ trễ ranh giới hướng)", () => {
    expect(scene).toContain('import { avatarDirFor, type Dir8 } from "../gfx/avatar/dir8";');
    expect(body("interface Entity {", "\n}\n")).toContain("dir8?: Dir8;");
  });

  it("`avatar.frame` nhận hướng từ `avatarDirFor` (angle, `dir` bốn phía, `avatar.diagonals()`, `e.dir8` trước đó) và hướng tám phía mới được lưu lại", () => {
    const call = body("const av = avatarDirFor(", "e.avatarShown === true");
    expect(call).not.toContain("cast_"); // đòn cũng tám phía: không còn tham số "đang đánh"
    expect(call).toContain(
      "avatarDirFor(angle, dir, this.avatar.diagonals(e.avatarLook), e.dir8);",
    );
    expect(call).toContain("e.dir8 = av.dir8;");
    const frame = body("this.avatar.frame(", "e.avatarShown === true");
    expect(frame).toContain("av.dir,");
    expect(frame).not.toMatch(/^\s*dir,$/m);
  });

  it("`avatar.frame`, độ dời khung và vệt gói v2 dùng hướng tám phía (`av.dir`); vệt gói bản 1 và bản dựng sẵn vẫn đọc `dir` bốn phía (gói bản 1 không đổi)", () => {
    const fn = body("private updatePlayerAnim(", "private setAvatarShown(");
    expect(fn).toContain('this.syncFxTrail(e, who === "me", f.state ?? avState, dir, av.dir);');
    expect(fn).toContain("this.syncFlight(e, f.state ?? avState, av.dir);"); // phi kiếm
    expect(fn).toContain("playerAnimKey(prefix, state, dir)");
    expect(fn.match(/\bav\.dir\b(?!8)/g)?.length).toBe(4); // `avatar.frame`, `syncFrameShift`, `syncFxTrail` và `syncFlight`; `av.dir8` là hướng lưu, không tính
  });
  it("gói tám hướng theo cờ `avatar8On()` (mặc định BẬT, `?avatar8=0` tắt): cảnh truyền `v2` cho `AvatarSystem` theo `avatar8On()`", () => {
    expect(scene).toContain(
      'import { avatar8On, avatarLayersOn } from "../gfx/avatar/avatar-flag";',
    );
    const make = body("this.avatar = new AvatarSystem({", "});");
    expect(make).toContain("v2: avatar8On() ? { shared: sharedV2 } : undefined");
  });
});
