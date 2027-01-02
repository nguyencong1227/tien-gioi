// Canh nối dây quái NHIỀU KHUNG vào `WorldScene` (#2659 lát 2): cảnh Phaser không chạy được ở môi trường node nên canh mã nguồn; hành vi thật do `quai-khung:check` (Chrome) kiểm.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";

const read = (rel: string) => readFileSync(new URL(rel, import.meta.url), "utf8");
const scene = read("./scenes/WorldScene.ts");
const body = (name: string): string => {
  const i = scene.indexOf(name);
  if (i < 0) throw new Error(`không thấy ${name}`);
  return scene.slice(i, i + 2600);
};

describe("WorldScene: quái nhiều khung", () => {
  it("xin gói chuyển động khi vào bản đồ (cả lúc vào phòng lẫn lúc đổi bản đồ) và khi quái thuộc gói sinh ra; bậc Thấp KHÔNG xin gì", () => {
    expect(scene.match(/MOTION\.packsOfMap\(/g)).toHaveLength(2);
    expect(scene).toContain("MOTION.packOfKind(m.kind)");
    const w = body("private wantMotionPack(");
    expect(w).toContain("if (!motionTierAllowed(getQuality().tier)) return;");
    expect(w.indexOf("motionTierAllowed")).toBeLessThan(w.indexOf("packs()"));
    expect(w).toContain("tries >= 3"); // như gói quái thường: tối đa 3 lần
  });

  it("applyMotionPack nạp bằng loadMotionPack rồi cài từng loài ĐỦ khung; installMotion chỉ cài khi có texture và gắn cho quái đang sống cùng loài", () => {
    const a = body("private applyMotionPack(");
    expect(a).toContain("loadMotionPack(this, pack,");
    expect(a).toContain("this.installMotion(kind, def, pack.key)");
    const i = body("public installMotion(");
    expect(i).toContain("if (!this.textures.exists(key)) return;");
    expect(i).toContain("this.attachMotion(e, id)");
  });

  it("gắn lúc sinh quái (sau đồng hồ hoạt ảnh cũ); attachMotion dừng hoạt ảnh Phaser cũ, mầm theo ID quái (không Math.random)", () => {
    expect(scene).toMatch(
      /e\.monAnim = newMonAnimClock\(\);[\s\S]{0,400}this\.attachMotion\(e, id\);/,
    );
    const t = body("private attachMotion(");
    expect(t).toContain("e.sprite.anims.stop()");
    expect(t).toContain("motionSeedOf(id)");
    expect(t).toContain('monFrameName(kind, "idle", 0)');
    expect(scene).toMatch(/function motionSeedOf\(id: string\)[\s\S]{0,200}charCodeAt/);
    expect(body("function motionSeedOf(")).not.toContain("Math.random");
  });

  it("mỗi khung: quái có motion đi đường `updateMotionFrame`, KHÔNG chạy hoạt ảnh cũ; tween nhún / lấn / giật lùi thủ tục tắt cho quái có motion (tư thế vận chiêu của trùm vẫn giữ)", () => {
    expect(scene).toMatch(
      /if \(e\.motion\) \{\s*if \(this\.animDue\(e\)\) this\.updateMotionFrame\([^)]*\);\s*\} else if \(this\.animDue\(e\)\) this\.updateMonsterAnim\(e\);/,
    );
    // hoạt ảnh cũ chỉ được gọi Ở ĐÚNG MỘT chỗ (nhánh không có motion): thêm lời gọi thứ hai làm quái nhiều khung bị hoạt ảnh cũ đè khung
    expect(scene.match(/this\.updateMonsterAnim\(/g)).toHaveLength(1);
    const m = scene.slice(
      scene.indexOf("const pose = def.boss ? this.bossPose(e, id) : NEUTRAL_POSE;"),
    );
    const call = m.slice(0, m.indexOf("this.syncShadow(e)"));
    expect(call).toContain("!e.motion && monDist > 1.5");
    expect((call.match(/e\.monAnim && !e\.motion/g) ?? []).length).toBe(2);
    expect(call).toContain("pose,");
  });

  it("giảm chuyển động: đứng ở khung idle-0 (không thở / đi / đánh), KHÔNG gọi step; đòn đánh / trúng chỉ đánh dấu khi KHÔNG giảm chuyển động", () => {
    const u = body("private updateMotionFrame(");
    expect(u).toMatch(/if \(animReducedMotion\(\)\) \{[\s\S]{0,200}"idle", 0[\s\S]{0,40}return;/);
    expect(u.indexOf("animReducedMotion()")).toBeLessThan(u.indexOf("e.motion.step("));
    expect(scene).toContain(
      "if (mon?.motion && !animReducedMotion()) mon.motion.markHurt(this.time.now);",
    );
    expect(scene).toContain(
      "if (mon?.motion && !animReducedMotion()) mon.motion.markAttack(this.time.now);",
    );
  });

  it("bậc Thấp (A2): attachMotion KHÔNG gắn khi bậc không cho phép (kể cả quái sinh sau khi hạ bậc lúc gói đã cài); đổi bậc: xuống Thấp thì mọi quái về đường cũ, lên lại thì gắn lại", () => {
    const t = body("private attachMotion(");
    expect(t).toContain("if (!motionTierAllowed(getQuality().tier)) return;");
    expect(t.indexOf("motionTierAllowed")).toBeLessThan(t.indexOf("this.motionOf.get(kind)"));
    expect(scene).toMatch(/onQualityChange\(\(\) => \{[\s\S]{0,200}this\.syncMotionTier\(\);/);
    const y = body("private syncMotionTier(");
    expect(y).toContain("this.attachMotion(e, id)");
    expect(y).toContain("this.detachMotion(e)");
    const d = body("private detachMotion(");
    expect(d).toContain("e.motion = undefined");
    expect(d).toContain("e.monAnimState = undefined"); // hoạt ảnh cũ phát lại ở lần cập nhật kế
    expect(d).toContain("monAtlasKey(this.textures, ATLAS_KEY, kind, frame)");
  });

  it("gói hình CŨ (`atlas:hoa_than`...) về sau gói chuyển động: không đè khung lên quái đang dùng nhiều khung (chế độ giảm chuyển động khung không đổi nữa nên sẽ kẹt ở hình cũ)", () => {
    const a = body("private applyMonsterPack(");
    const bo = a.indexOf("if (e.motion) continue;");
    expect(bo).toBeGreaterThan(-1);
    expect(bo).toBeLessThan(a.indexOf("e.sprite.setTexture("));
  });

  it("gói đã có texture mà loài chưa được cài (cảnh khởi động lại giữa lúc nạp): wantMotionPack cài lại từ texture + bộ nhớ đệm, KHÔNG xin gói", () => {
    const w = body("private wantMotionPack(");
    expect(w).toMatch(
      /if \(this\.textures\.exists\(pack\.key\)\) \{[\s\S]{0,300}this\.installLoadedMotionPack\(pack\);[\s\S]{0,40}return;/,
    );
    expect(w.indexOf("this.textures.exists(pack.key)")).toBeLessThan(w.indexOf("this.motionTries"));
    expect(body("private installLoadedMotionPack(")).toContain(
      '{ image: "", json: "", motion: "" }',
    );
    expect(body("private installMotionDefs(")).toContain(
      "if (!defs || !this.sys.isActive()) return;",
    );
  });

  it("đổi bản đồ (#2744, A chốt): changeMap gỡ gói chuyển động bản đồ cũ SAU attachRoom (đã clearEntities) và TRƯỚC khi xin gói bản đồ mới", () => {
    const c = body("public changeMap(");
    const att = c.indexOf("this.attachRoom(room);");
    const rel = c.indexOf("this.releaseMotionPacks();");
    const want = c.indexOf("this.wantMotionPack(pack);");
    expect(att).toBeGreaterThan(-1);
    expect(rel).toBeGreaterThan(att);
    expect(want).toBeGreaterThan(rel);
    const r = body("public releaseMotionPacks(");
    expect(r).toContain("motionPacksToRelease(list, this.map.def.id, live)");
    expect(r).toContain("this.motionOf.delete(kind)"); // loài trong gói về đường cũ
    expect(r).toContain("this.motionAsking.delete(pack.name)");
    expect(r).toContain("this.motionTries.delete(pack.name)"); // quay lại bản đồ được xin gói lại từ đầu
    expect(r).toContain("packs().release(pack.packId)");
    expect(r).toContain("releaseMotionTextures(this, pack)");
    // clearEntities chạy TRƯỚC: không ai còn vẽ bằng texture sắp gỡ
    const attach = body("public attachRoom(");
    expect(attach).toContain("this.clearEntities();");
  });

  it("atlas quái vẽ riêng cũng gỡ theo bản đồ: changeMap gỡ SAU attachRoom và TRƯỚC khi xin gói mới; gói về muộn thì gỡ thay vì dùng", () => {
    const c = body("public changeMap(");
    const rel = c.indexOf("this.releaseMonsterPacks();");
    expect(rel).toBeGreaterThan(c.indexOf("this.attachRoom(room);"));
    expect(c.indexOf("this.wantMonsterPack(pack);")).toBeGreaterThan(rel);
    const r = body("public releaseMonsterPacks(");
    expect(r).toContain("motionPacksToRelease(list, this.map.def.id, this.liveMonsterKinds())");
    expect(r).toContain("this.monPackAsking.delete(pack.name)");
    expect(r).toContain("this.monPackTries.delete(pack.name)");
    expect(r).toContain("packs().release(pack.packId)");
    const a = body("private applyMonsterPack(");
    const late = a.indexOf("if (this.releaseMonsterPacks([pack])) return;");
    expect(late).toBeGreaterThan(-1);
    expect(late).toBeLessThan(a.indexOf("registerMonsterAnimations("));
  });

  it("xác quái đang gục (A, review #2757): mọi nhánh gục theo dõi bằng trackDying, endDying thay root.destroy trực tiếp, clearEntities huỷ xác TRƯỚC khi huỷ quái, gói còn cần khi còn xác", () => {
    const sync = scene.slice(
      scene.indexOf("private syncMonsters("),
      scene.indexOf("private syncBossBar("),
    );
    expect((sync.match(/this\.trackDying\(e, \[/g) ?? []).length).toBe(3); // chuỗi chết nhiều khung, hoạt ảnh cũ, tan nhỏ dần
    expect(sync).not.toMatch(/onComplete: \(\) => e\.root\.destroy\(\)/);
    expect((sync.match(/onComplete: \(\) => this\.endDying\(e\)/g) ?? []).length).toBe(3);
    const r = body("private reapDying(");
    expect(r).toContain("t.remove()"); // dừng cả bộ đếm `addCounter` (killTweensOf(root) không bắt được)
    expect(r).toContain("e.root.destroy()");
    expect(r).toContain("this.dying.clear()");
    const c = body("private clearEntities(");
    expect(c.indexOf("this.reapDying()")).toBeGreaterThanOrEqual(0);
    expect(c.indexOf("this.reapDying()")).toBeLessThan(c.indexOf("this.players"));
    expect(body("private liveMonsterKinds(")).toContain("of this.dying");
    expect(body("private endDying(")).toContain("this.dying.delete(e)");
  });

  it("gói về MUỘN sau khi đã sang bản đồ khác: installMotionDefs không cài mà gỡ ngay (quái SỐNG thuộc gói thì giữ)", () => {
    const t = body("private installMotionDefs(");
    expect(t).toContain("this.motionPackReleasable(pack)");
    expect(t.indexOf("this.motionPackReleasable(pack)")).toBeLessThan(
      t.indexOf("this.installMotion(kind, def, pack.key)"),
    );
    expect(t).toContain("this.releaseMotionPacks([pack])");
    expect(body("private motionPackReleasable(")).toContain(
      "motionPacksToRelease([pack], this.map.def.id, this.liveMonsterKinds())",
    );
    expect(body("private liveMonsterKinds(")).toContain("this.monsters.values()");
  });

  it("gục: quái có motion + động tác die + không giảm chuyển động thì chơi chuỗi chết của loài theo giờ (markDie, dieMs) rồi mờ dần; không thì đường cũ", () => {
    const d = scene.slice(scene.indexOf('if (e.motion?.has("die") && !animReducedMotion()) {'));
    const die = d.slice(0, d.indexOf("} else if (dieKey"));
    expect(die).toContain("m.markDie(this.time.now)");
    expect(die).toContain("m.dieMs()");
    expect(die).toContain("delay: dieMs");
    expect(d).toContain("} else if (dieKey && e.monAnim && !animReducedMotion()");
  });

  it("gục: thanh máu và tên trùm ẩn ngay ở MỌI nhánh gục, trước khi rẽ nhánh (#3970: tên treo lơ lửng trên xác)", () => {
    const d = scene.slice(
      scene.indexOf("if (seen.has(id)) continue;\n      this.trLayer.release("),
    );
    const dau = d.slice(0, d.indexOf('if (e.motion?.has("die")'));
    const hien = dau.slice(dau.indexOf("if (e.root.visible) {"));
    expect(hien.length).toBeGreaterThan(50);
    expect(hien).toContain("e.bar.setVisible(false);");
    expect(hien).toContain("e.label?.setVisible(false);");
  });

  it("gói chuyển động đăng ký RIÊNG gói thay thế (khoá texture khác, không đụng MONSTER_ATLAS_PACKS)", async () => {
    // được đọc bảng tên loài `mon-motion-packs.json` (#3720), không được dùng mã của gói chuyển động
    const old = read("./gfx/atlas-overlay.ts");
    expect(old).not.toMatch(/from "[^"]*mon-motion(-pack)?"/);
    const { ALL_ATLAS_PACKS } = await import("./gfx/atlas-overlay");
    const { MOTION_PACKS } = await import("./gfx/anim/mon-motion-pack");
    const khoa = [...ALL_ATLAS_PACKS, ...MOTION_PACKS].flatMap((p) => [p.key, p.packId, p.image]);
    expect(new Set(khoa).size).toBe(khoa.length);
    const pk = read("./gfx/anim/mon-motion-pack.ts");
    expect(pk).toContain("`atlas-mot-${name}`");
  });
});
