// Canh dây nối ngoại hình theo lớp ở `WorldScene` (mục 81, L2 / #1999). Hành vi thật cần Chrome: `npm run e2e:ngoai-hinh-lop -w server`; ở đây chỉ canh các dòng nối để không ai
// vô tình gỡ / đổi thứ tự (cùng kiểu `gender-pick.test.ts` / `body-pack.test.ts`).
import fs from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

const scene = fs.readFileSync(
  fileURLToPath(new URL("../../scenes/WorldScene.ts", import.meta.url)),
  "utf-8",
);
const idx = (s: string) => {
  const i = scene.indexOf(s);
  expect(i, s).toBeGreaterThan(-1);
  return i;
};

describe("WorldScene nối ngoại hình theo lớp (cờ ?avatar=lop)", () => {
  it("hệ chỉ được dựng khi cờ bật và được dọn khi đóng cảnh (không rò trang / hoạt ảnh)", () => {
    expect(scene).toMatch(/if \(avatarLayersOn\(\)\)\s*this\.avatar = new AvatarSystem\(/);
    expect(scene).toMatch(/this\.avatar\?\.destroy\(\);\s*this\.avatar = undefined;/);
  });

  it("chỉ MỘT chỗ truy cập thẳng `this.avatar.` (không `?.`) và nó nằm trong khối đã kiểm `this.avatar && e.avatarLook`: cờ tắt thì đường cũ nguyên vẹn", () => {
    expect((scene.match(/this\.avatar\.[a-z]/g) ?? []).length).toBe(1);
    expect(idx("if (this.avatar && e.avatarLook) {")).toBeLessThan(idx("this.avatar.frame("));
  });

  it("mỗi khung ghép hàng đang chờ (tick) ở cuối syncPlayers, và người rời thì thả hàng", () => {
    expect(scene).toContain("this.avatar?.tick(this.time.now)");
    const rm = idx("this.avatar?.unbind(e.avatarUser)");
    expect(rm).toBeLessThan(idx("e.root.destroy();\n        this.players.delete(id);") + 1);
  });

  it("khoá trang bị gồm `look` khi bật cờ (chỉ đổi ngoại hình cũng dựng lại); cờ tắt giữ khoá cũ", () => {
    expect(scene).toContain('const fullKey = avatar ? `${equipKey}|${p.look ?? ""}` : equipKey;');
    expect(scene).toContain("if (e.lastEquipKey === fullKey) return;");
    expect(scene).toContain("e.avatarLook = avatar.lookKeyFor({ look: p.look, gender, robe });");
  });

  it("hoạt ảnh: hỏi hàng ghép TRƯỚC đường playerAnimKey cũ; use phát + lật, keep giữ nguyên, còn lại thả xuống đường cũ", () => {
    const ask = idx("this.avatar.frame(");
    expect(ask).toBeLessThan(idx("const animKey = playerAnimKey(prefix, state, dir);"));
    expect(scene).toContain('if (f.step === "use" && f.anim) {');
    expect(scene).toContain("e.sprite.setFlipX(f.anim.flip);");
    expect(scene).toContain('if (f.step === "keep") return;');
    expect(scene).toContain("this.setAvatarShown(e, false);");
  });

  it("đổi giữa hình ghép / bản dựng sẵn làm mới ngay độ lệch, nhãn và y của sprite (đứng yên thì stepTween không ghi y)", () => {
    expect(scene).toContain("e.sprite.y = e.spriteBaseY ?? -12;");
    expect(scene).toContain("e.lastEquipKey = undefined;\n    this.applyPlayerEquip(");
    expect(scene).toContain(
      "if (avatar && e.label) e.label.y = layered ? layered.labelY : PLAYER_LABEL_Y;",
    );
  });
});
