// Canh nối mã: vệt chiêu của gói v2 ở `WorldScene.syncFxTrail` (#2987 mục 4). Phần thuần (`vet-v2.ts`, `AvatarSystem.v2Anchors`) đã có test riêng; đây canh các dòng NỐI vào cảnh:
// kho tờ mới chỉ dựng khi `?avatar8=1`; gói v2 tra vệt theo `vet` của MỖI khung (hướng tám phía) còn gói bản 1 vẫn tra theo chỉ số khung (`fxFrameOf`, hướng bốn phía); ô vệt dời theo
// `dx`, `dy` của bảng neo; `slash-len` giữ sắc gốc như `slash`; huỷ cảnh thì bỏ kho.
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
const trailFn = body("private syncFxTrail(", "private hideFxTrail(");

describe("canh nối mã: vệt gói v2 ở WorldScene.ts", () => {
  it("nhập kho + hàm chọn vệt từ `vet-v2` và giữ kho riêng `vetStore`", () => {
    expect(scene).toContain('from "../gfx/avatar/vet-v2";');
    for (const n of ["VET_V2_BASE_URL", "VetPlainStore", "vetFrameV2"])
      expect(body("import {\n  VET_V2_BASE_URL", 'from "../gfx/avatar/vet-v2";'), n).toContain(n);
    expect(scene).toContain("private vetStore?: VetPlainStore;");
  });

  it("kho tờ mới chỉ dựng khi tám hướng bật (mặc định BẬT, `?avatar8=0` tắt) VÀ ngoại hình theo lớp + kho vệt cũ có (tắt cờ thì không tải gì thêm); huỷ cảnh bỏ kho", () => {
    const make = body("this.vetStore = new VetPlainStore({", "});");
    expect(make).toContain("baseUrl: VET_V2_BASE_URL");
    expect(make).toContain("size: AVATAR_ART_L0.size");
    expect(make).toContain("decode: decodePngUrl");
    expect(scene).toContain(
      "if (this.avatar && this.fxStore && avatar8On())\n      this.vetStore = new VetPlainStore(",
    );
    expect(scene).toContain("this.vetStore = undefined;");
  });

  it("`updatePlayerAnim` đưa cho vệt CẢ hướng bốn phía (`dir`, gói bản 1) và hướng của hình ghép (`av.dir`, gói v2)", () => {
    expect(scene).toContain('this.syncFxTrail(e, who === "me", f.state ?? avState, dir, av.dir);');
    expect(body("private syncFxTrail(", "const store = this.fxStore;")).toContain(
      "dirAv: AvatarDir | Dir8 = dir",
    );
  });

  it("gói v2 (`avatar.v2Anchors`) tra vệt bằng `vetFrameV2` theo hướng tám phía; gói bản 1 vẫn `fxFrameOf(store, state, dir, idx)` bốn phía", () => {
    expect(trailFn).toContain("this.avatar?.v2Anchors(e.avatarLook)");
    expect(trailFn).toContain(
      "vetFrameV2({ old: store, plain: this.vetStore }, va, dirAv, state, idx)",
    );
    expect(trailFn).toContain("fxFrameOf(store, state, dir, idx)");
    // nhánh v2 và nhánh bản 1 loại trừ nhau (`else if`): gói v2 không lùi về cách tra theo chỉ số khung
    expect(trailFn).toMatch(
      /if \(va\) \{[\s\S]*?\} else if \(store && idx >= 0\) \{[\s\S]*?fxFrameOf\(/,
    );
  });

  it("ô vệt dời `dx`, `dy` (nhân tỉ lệ sprite) và lật theo ô cắt; tờ `slash` / `slash-len` giữ sắc gốc", () => {
    expect(trailFn).toMatch(/\.setPosition\(s\.x \+ dx \* s\.scaleX, s\.y \+ dy \* s\.scaleY\)/);
    expect(trailFn).toContain("img.setFlipX(draw.flipX)");
    expect(trailFn).toContain(
      'anim === "slash" || anim.startsWith("slash-") ? undefined : e.castElement',
    );
    expect(trailFn).toContain("fxTextureKey(anim, element)");
  });
});
