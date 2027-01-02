// Canh nối mã của hình chiêu HU ở `WorldScene.ts` (#2869 L2a): các phần thuần (`hu-fx`, `hu-textures`, `hu-io`, `hu-layer`) đã có test riêng; chỗ nối vào cảnh chỉ kiểm được bằng cách đọc nguồn.
import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const scene = fs.readFileSync(path.join(root, "client/src/scenes/WorldScene.ts"), "utf8");

/** Thân hàm bắt đầu ở `from` (tới `to` đầu tiên sau đó). */
const body = (from: string, to: string) => {
  const i = scene.indexOf(from);
  const j = scene.indexOf(to, i + 1);
  return i >= 0 && j > i ? scene.slice(i, j) : "";
};

describe("canh nối mã: hình chiêu HU ở WorldScene.ts", () => {
  it("dựng kho + lớp phát: bậc / giảm chuyển động đọc từ hồ sơ chất lượng, texture còn không hỏi bộ texture, gỡ texture thì thả sprite trước", () => {
    const i = scene.indexOf("this.huTex = new HuTextures(");
    expect(i, "thiếu HuTextures").toBeGreaterThan(0);
    const ctor = scene.slice(i, i + 900);
    expect(ctor).toContain("createHuTextureIo(browserHuIoDeps(this.textures,");
    expect(ctor).toContain("this.hu?.dropKey(key)");
    expect(ctor).toMatch(/tier: \(\) => getQuality\(\)\.tier/);
    expect(ctor).toContain("this.hu = new HuLayer(this, {");
    expect(ctor).toContain("textures: this.huTex");
    expect(ctor).toContain("reduced: () => getQuality().reducedMotion");
    expect(ctor).toContain("alive: (key) => this.textures.exists(key)");
  });

  it("lớp được cập nhật mỗi khung (cạnh các lớp hiệu ứng khác), dọn khi đổi bản đồ, giải phóng khi đóng cảnh", () => {
    expect(scene).toMatch(/this\.persists\.update\(now\);\s*this\.hu\.update\(now\);/);
    expect(scene).toMatch(/this\.persists\.clear\(\);\s*this\.hu\.clear\(\);/);
    expect(scene).toMatch(
      /this\.persists\.destroy\(\);\s*this\.hu\.destroy\(\);\s*this\.huTex\.clear\(\);/,
    );
  });

  it("dùng chiêu: phát hình HU SAU kiểm tầm nhìn, truyền chiêu / hình / tầm thật / của mình / giờ cảnh, rồi hạt hiện có vẫn phát", () => {
    const fn = body("private castVisuals(", "private windupWatch(");
    expect(fn).not.toBe("");
    const iView = fn.indexOf("if (!this.inView(x, y, range + 96)) return;");
    const iHu = fn.indexOf("this.hu.play({");
    const iFx = fn.indexOf("return this.playFxPoints(");
    expect(iView).toBeGreaterThan(0);
    expect(iHu).toBeGreaterThan(iView);
    expect(iFx).toBeGreaterThan(iHu);
    // chỉ trong lời gọi `hu.play` (lời gọi `auras.play` ngay sau cũng có `by,` `mine,`)
    const call = fn.slice(iHu, fn.indexOf("});", iHu));
    for (const k of [
      "skill: def.id,",
      "shape: def.shape,",
      "reach: def.reach,",
      "range,",
      "mine,",
      "by,",
      "now: this.time.now,",
    ])
      expect(call, k).toContain(k);
  });

  it("đạn bay (`pbolt`): xin sprite HU TRƯỚC khi giao cho PBoltLayer, kết quả ghi vào `plan.hu` (có sprite thì không vẽ Graphics)", () => {
    const fn = body('case "pbolt"', 'case "zone"');
    expect(fn).not.toBe("");
    const iHu = fn.indexOf("plan.hu = this.hu.playBolt({");
    const iAdd = fn.indexOf("this.pbolts.add(plan, this.time.now)");
    expect(iHu).toBeGreaterThan(0);
    expect(iAdd).toBeGreaterThan(iHu);
    const call = fn.slice(iHu, iAdd);
    for (const k of ["skill: def.id,", "seg: p,", "mine: plan.mine,", "now: this.time.now,"])
      expect(call, k).toContain(k);
  });

  it("vùng / bẫy / tượng / hào quang (`fx zone`...): thêm vào PersistLayer TRƯỚC (vượt trần thì thả sprite cái bị thay), rồi xin sprite HU với đủ id / tâm / bán kính / tồn tại", () => {
    const fn = body('case "zone"', 'case "fxEnd"');
    expect(fn).not.toBe("");
    const iAdd = fn.indexOf("this.persists.add(plan, this.time.now)");
    const iHu = fn.indexOf("this.hu.playPersist({");
    expect(iAdd).toBeGreaterThan(0);
    expect(iHu).toBeGreaterThan(iAdd);
    const call = fn.slice(iHu, iHu + 400);
    for (const k of [
      "skill: def.id,",
      "kind: p.kind,",
      "id: p.id,",
      "x: near.x,",
      "y: near.y,",
      "r: p.r,",
      "ms: p.ms,",
      "mine: plan.mine,",
      "now: this.time.now,",
    ])
      expect(call, k).toContain(k);
  });

  it("PersistLayer hỏi lớp HU có sprite cho vật `id` không và báo thả khi vật bị thay / hết hạn", () => {
    const i = scene.indexOf("this.persists = new PersistLayer(this, {");
    expect(i, "thiếu PersistLayer").toBeGreaterThan(0);
    const ctor = scene.slice(i, i + 700);
    expect(ctor).toContain("huOn: (id) => this.hu.persistActive(id)");
    expect(ctor).toContain("huDrop: (id) => this.hu.dropPersist(id)");
    expect(ctor).toContain("huMove: (id, x, y) => this.hu.movePersist(id, x, y)");
    expect(ctor).toContain('huEnd: (id, now) => this.hu.endPersist(id, "gone", now)');
  });

  it("chuỗi sét (`fx chain`): xin sprite HU cho từng đoạn TRƯỚC khi đẩy hạt, truyền chiêu / điểm / của mình / giờ cảnh (hạt hiện có vẫn phát)", () => {
    const fn = body('case "chain"', 'case "pbolt"');
    expect(fn).not.toBe("");
    const iHu = fn.indexOf("this.hu.playChain({");
    const iFx = fn.indexOf("return this.playFxPoints(");
    expect(iHu).toBeGreaterThan(0);
    expect(iFx).toBeGreaterThan(iHu);
    // chỉ trong lời gọi `hu.play` (lời gọi `auras.play` ngay sau cũng có `by,` `mine,`)
    const call = fn.slice(iHu, fn.indexOf("});", iHu));
    for (const k of ["skill: def.id,", "pts,", "mine: m.by === this.sid,", "now: this.time.now"])
      expect(call, k).toContain(k);
  });

  it("`fxEnd`: báo cả PersistLayer lẫn lớp HU (sprite sang khung ra, mờ tắt)", () => {
    const fn = body('case "fxEnd"', 'case "warn"');
    expect(fn).not.toBe("");
    expect(fn).toContain("this.persists.endOne(e.id, e.why, this.time.now)");
    expect(fn).toContain("this.hu.endPersist(e.id, e.why, this.time.now)");
  });

  it("thanh kỹ năng: tải sẵn tờ của chiêu đang gắn (chỉ ô có chiêu)", () => {
    const fn = body("private updateSkillBar(", "private syncSlotKeys(");
    expect(fn).toMatch(
      /if \(v\.def\) \{\s*filled\+\+;\s*this\.hu\.prefetch\(v\.def\.id, v\.def\.shape\);/,
    );
  });
});
