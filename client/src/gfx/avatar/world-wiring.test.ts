// Canh dây nối ngoại hình theo lớp ở `WorldScene` (mục 81, L2 / #1999). Hành vi thật cần Chrome: `npm run e2e:ngoai-hinh-lop -w server`; ở đây chỉ canh các dòng nối để không ai
// vô tình gỡ / đổi thứ tự (cùng kiểu `gender-pick.test.ts` / `body-pack.test.ts`).
import fs from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { AVATAR_HOLD_MS } from "./avatar-controller";
import { BREAK_WAIT_MS } from "./avatar-state";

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

  it("chỉ HAI chỗ truy cập thẳng `this.avatar.` (không `?.`: `diagonals()` rồi `frame(`) và cả hai nằm trong khối đã kiểm `this.avatar && e.avatarLook`: cờ tắt thì đường cũ nguyên vẹn", () => {
    expect((scene.match(/this\.avatar\.[a-z]/g) ?? []).length).toBe(2);
    const guard = idx("if (this.avatar && e.avatarLook) {");
    expect(guard).toBeLessThan(idx("this.avatar.diagonals("));
    expect(idx("this.avatar.diagonals(")).toBeLessThan(idx("this.avatar.frame("));
    expect(guard).toBeLessThan(idx("this.avatar.frame("));
  });

  it("mỗi khung ghép hàng đang chờ (tick) ở cuối syncPlayers, và người rời thì thả hàng", () => {
    expect(scene).toContain("this.avatar?.tick(this.time.now)");
    const rm = idx("this.avatar?.unbind(e.avatarUser)");
    expect(rm).toBeLessThan(idx("e.root.destroy();\n        this.players.delete(id);") + 1);
  });

  it("khoá trang bị gồm `look` và mức tóc bạc khi bật cờ (chỉ đổi ngoại hình / chỉ bạc thêm cũng dựng lại); cờ tắt giữ khoá cũ", () => {
    expect(scene).toContain(
      'const fullKey = avatar ? `${equipKey}|${p.look ?? ""}|${grey}` : equipKey;',
    );
    expect(scene).toContain("if (e.lastEquipKey === fullKey) return;");
    expect(scene).toContain(
      "e.avatarLook = avatar.lookKeyFor({ look: p.look, gender, robe, weapon, grey });",
    );
  });

  it("hoạt ảnh: hỏi hàng ghép TRƯỚC đường playerAnimKey cũ; use phát + lật, keep giữ nguyên, còn lại thả xuống đường cũ", () => {
    const ask = idx("this.avatar.frame(");
    expect(ask).toBeLessThan(idx("const animKey = playerAnimKey(prefix, state, dir);"));
    expect(scene).toContain('if (f.step === "use" && f.anim) {');
    expect(scene).toContain("e.sprite.setFlipX(f.anim.flip);");
    expect(scene).toContain('if (f.step === "keep") return;');
    expect(scene).toContain("this.setAvatarShown(e, false);");
  });

  it("giảm chuyển động: gục ở hình ghép vào thẳng khung cuối, như bản dựng sẵn (#4032)", () => {
    expect(scene).toMatch(
      /st === "die" && animReducedMotion\(\)\s*\? Math\.max\(0, n - 1\)\s*: carryStride\(/,
    );
  });

  it("đòn tới muộn (hàng hình vừa xong) vào đúng khung theo giờ đã trôi (#4032)", () => {
    expect(scene).toContain("const startFrame = actStartFrame(e.act, this.time.now, n);");
    expect(scene).toContain("e.act = { angle, from: now, until, fresh: true };");
  });

  it("đổi giữa hình ghép / bản dựng sẵn làm mới ngay độ lệch, nhãn và y của sprite (đứng yên thì stepTween không ghi y)", () => {
    expect(scene).toContain("e.sprite.y = e.spriteBaseY ?? -12;");
    expect(scene).toContain("e.lastEquipKey = undefined;\n    this.applyPlayerEquip(");
    expect(scene).toContain(
      "if (avatar && e.label) e.label.y = layered ? layered.labelY : PLAYER_LABEL_Y;",
    );
  });
});

describe("vệt FX-01..06 theo công tắc ?fx= (mục 94.4, #2639)", () => {
  it("kho vệt chỉ dựng khi có hệ ngoại hình VÀ không phải `?fx=goc`", () => {
    expect(scene).toMatch(
      /if \(this\.avatar && fxTuLam\(\)\)\s*this\.fxStore = new FxTrailStore\(/,
    );
  });
});

describe("tư thế niệm chiêu + nhuộm vệt theo hệ (#2365 PR 4)", () => {
  it("`castVisuals` (mọi chiêu của mình lẫn người khác, kể cả chiêu vận lúc vận xong) gọi `markCast` cho NGƯỜI NIỆM; `markCast` thoát ngay khi cờ tắt (không đổi trạng thái thực thể)", () => {
    const cv = scene.slice(
      scene.indexOf("private castVisuals("),
      scene.indexOf("private windupWatch("),
    );
    expect(cv).toContain("this.markAttack(this.players.get(by), angle, def);");
    // mọi đòn (chém, kiếm khí, chiêu; mình và người khác) đi qua `markAttack`: không chỗ nào khác tự đặt mốc đánh, nếu không thân lại quay theo hướng đi (#3924)
    expect(scene.match(/\.slashUntil = /g)).toHaveLength(1);
    expect(scene.match(/this\.markAttack\(/g)).toHaveLength(5);
    const ma = scene.slice(
      scene.indexOf("private markAttack("),
      scene.indexOf("private markCast("),
    );
    expect(ma).toContain("if (def) this.markCast(e, def);");
    expect(ma).toContain("e.act = { angle, from: now, until, fresh: true };");
    expect(scene.match(/this\.corpseAlpha\(e\)/g)).toHaveLength(2); // gục: mình và người khác đều rõ tới khi ngã xong
    expect(scene).toContain("angle = actAngle(e.act, this.time.now, angle);");
    const mc = scene.slice(
      scene.indexOf("private markCast("),
      scene.indexOf("private castVisuals("),
    );
    expect(mc).toContain("if (!this.avatar || !e) return;");
    expect(mc).toContain("castPoseOf(def)");
    // giữ tư thế đủ một lượt theo nhịp của gói hình (mục 122); gói không khai thì theo `AVATAR_ANIMS`
    expect(scene).toContain("this.avatar?.animMs(e.avatarLook, st)");
    expect(mc).toContain("this.bodyMs(e, castStateOf(pose), SLASH_MS)");
    expect(mc).toContain("e.castElement = def.element;");
  });

  it("đường hình ghép hỏi hàng theo `avatarWantedState(state, e.cast, now)` (không đè gục / bị đánh) và vệt theo trạng thái thân THẬT SỰ phát (`f.state`)", () => {
    expect(scene).toMatch(
      /avatarWantedState\(state, e\.cast, this\.time\.now, \{\s*fly: e\.flyAnim && flyStateOf\(e\.flyAnim, isMoving\),\s*breaking: e\.breakAnim !== undefined,\s*meditating: ext\?\.meditating === true,\s*running: tr\.running,\s*\}\)/,
    );
    // vận tốc đo từ vị trí vẽ, có độ trễ vào / ra; tốc độ cơ bản = `statsFor` (cùng công thức với dự đoán di chuyển), đả tọa = `p.meditating`, ở CẢ hai chỗ gọi (mình + người khác)
    expect(scene).toContain(
      "tr.running = nextRunning(tr.running, isMoving ? v : 0, ext?.base ?? 0);",
    );
    expect(
      scene.match(
        /\{ base: statsFor\(p\.realm, p\.tier, p\)\.speed, meditating: Boolean\(p\.meditating\) \}/g,
      )?.length,
    ).toBe(2);
    expect(scene).toContain('this.syncFxTrail(e, who === "me", f.state ?? avState, dir, av.dir);');
    // bản dựng sẵn vẫn theo trạng thái cũ (`animKey` dùng `state`, không phải `avState`)
    expect(scene).toContain("const animKey = playerAnimKey(prefix, state, dir);");
  });

  it("đột phá: tin `levelup` có `major` đánh dấu NGƯỜI đột phá; giờ chạy tính khi hàng `dot_pha` lên hình; đi / niệm chiêu thì bỏ hẳn", () => {
    expect(scene).toContain("if (m.major) this.markBreakthrough(this.players.get(m.by));");
    expect(scene).toContain(
      "if (this.avatar && e?.avatarShown && e.root.visible && !getQuality().reducedMotion)",
    );
    expect(scene).toMatch(
      /if \(f\.state !== "dot_pha"\)\s*this\.dropBreakAnim\(e\);[^\n]*\n\s*else \{\s*markBreakShown\(e\.breakAnim, this\.time\.now\);\s*if \(breakFxDue\(e\.breakAnim, this\.time\.now\)\)/,
    );
    expect(scene).toMatch(/if \(breaking\) breaking\.fx = show;\s*else show\(\);/);
    expect(scene).toMatch(
      /e\.breakAnim = undefined;\s*if \(b && !breakFxStale\(b, this\.time\.now\)\) b\.fx\?\.\(\);/,
    );
    expect(scene).toMatch(/state !== "idle" \|\| casting \|\| !breakAnimActive\(e\.breakAnim/);
    // hết chờ TRƯỚC khi bộ điều khiển thả hàng cũ: người không chớp về bản dựng sẵn trong lúc tờ đang tải
    expect(BREAK_WAIT_MS).toBeLessThan(AVATAR_HOLD_MS);
  });

  it("tải sẵn cả sáu tờ vệt (`FX_ANIM_LIST`) khi cờ bật; vệt nhuộm theo hệ trừ đòn đánh thường `slash` (giữ sắc gốc)", () => {
    expect(scene).toContain("for (const anim of FX_ANIM_LIST) this.fxStore?.get(anim);");
    expect(scene).toContain(
      'const element = anim === "slash" || anim.startsWith("slash-") ? undefined : e.castElement;', // `slash-len` (gói v2) cũng giữ sắc gốc
    );
    expect(scene).toContain("const key = fxTextureKey(anim, element);");
    expect(scene).toContain("tintedFxImage(ready, element)");
  });
});

describe("ngự kiếm (mục 138.6)", () => {
  it("độ cao chỉ tính MỘT lần: hàng bay tự có độ cao thì thôi nhấc 24 px; kiếm đặt sau khi đã dời khung", () => {
    expect(scene).toContain("const lift = flying && !e.flyRow ? -FLY_LIFT_PX : 0;");
    expect(scene).toContain("e.flyRow = !!a && !still;");
    expect(scene).toMatch(
      /this\.syncFrameShift\(e, f\.state \?\? avState, av\.dir\);\s*this\.syncFxTrail\([^;]+;\s*this\.syncFlight\(e, f\.state \?\? avState, av\.dir\);/,
    );
    // về bản dựng sẵn: gỡ kiếm, trả lại độ nhấc
    expect(scene).toMatch(/this\.hideFxTrail\(e\);\s*this\.syncFlight\(e, "", dir\);/);
  });

  it("cất cánh bắt đầu khi máy chủ báo vận, huỷ thì bỏ; đóng cảnh thì gỡ texture kiếm", () => {
    expect(scene).toMatch(
      /kind === "takeoff"[^{]*\{\s*e\.flyAnim = newTakeoff\(this\.time\.now\);/,
    );
    expect(scene).toContain('kind === "cancel") e.flyAnim = undefined;');
    // kiếm của chính mình được giữ đúng màu khi kho màu đầy (#4045)
    expect(scene).toMatch(/swords\.sync\([\s\S]{0,500}?e\.pid === this\.sid,\s*\);/);
    expect(scene).toMatch(/this\.flySwords\?\.destroy\(\);\s*this\.flySwords = undefined;/);
  });

  it("hết hàng bay thì cất kiếm; giảm chuyển động giữ kiếm ở khung đầu; đứng trên kiếm không nhún theo bước chân", () => {
    expect(scene).toContain("if (!a || !pal) return swords.hide(e);");
    expect(scene).toContain("still ? 0 : (s.anims.currentFrame?.index ?? 1) - 1,");
    expect(scene).toContain("moving: moving && !e.flyAnim,");
  });
});
