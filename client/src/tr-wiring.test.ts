// Canh nối mã: hình dấu hiệu trạng thái TR bám quái ở `WorldScene.ts` (#2987 lát 2). Lớp thuần (`tr-layer.ts`, `tr-textures.ts`) đã có test; những chỗ nối vào cảnh chỉ kiểm được bằng cách đọc nguồn.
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

describe("canh nối mã: dấu hiệu trạng thái TR ở WorldScene.ts", () => {
  it("dựng kho + lớp cùng bậc / giảm chuyển động / đồng hồ của cảnh; kho gỡ texture thì lớp huỷ NGAY Image dùng nó (không vẽ texture đã gỡ); đóng cảnh thì kho được dọn", () => {
    expect(scene).toContain(
      'import { TrLayer, type TrOwn, type TrSceneLike } from "../gfx/fx/tr-layer";',
    );
    expect(scene).toContain('import { TrTextures } from "../gfx/fx/tr-textures";');
    const make = body("this.trTex = new TrTextures({", "this.hu = new HuLayer(");
    expect(make).toContain("browserHuIoDeps(this.textures, (key) => this.trLayer?.dropKey(key))");
    expect(make).toContain("tier: () => getQuality().tier");
    expect(make).toContain("reduced: () => getQuality().reducedMotion");
    expect(make).toContain("now: () => this.time.now");
    const down = body("this.hu.destroy();", "});");
    expect(down).toContain("this.trTex.clear();");
  });

  it("mỗi khung của quái: hình TR được đồng bộ TRƯỚC chấm, và mặt nạ các trạng thái đã có hình được truyền cho `syncMonsterStatus` để bỏ khỏi hàng chấm", () => {
    const i = scene.indexOf("this.trLayer.sync(e.root,");
    const j = scene.indexOf("this.syncMonsterStatus(e, m.fx, m.mark,");
    expect(i, "thiếu trLayer.sync cho quái").toBeGreaterThan(0);
    expect(j, "thiếu syncMonsterStatus").toBeGreaterThan(i);
    const call = scene.slice(j, scene.indexOf(");", j) + 2);
    expect(call).toContain("trReady");
    expect(scene.slice(i - 20, j)).toContain("const trReady");
  });

  it("`syncMonsterStatus`: khoá vẽ lại có cả mặt nạ hình (đổi khi tờ nạp xong / bị gỡ thì vẽ lại chấm) và hàng chấm CHỈ gồm trạng thái chưa có hình", () => {
    const fn = body("private syncMonsterStatus(", "e.pipDraws = ");
    expect(fn).toContain("trReady = 0");
    expect(fn).toContain("const ready = trReady & mask;");
    expect(fn).toContain("const key = ((mask * 16 + mk) * 128 + ready) * 2 + (markImg ? 1 : 0);");
    expect(fn).toContain("pipsOf(mask & ~ready, mk)");
    // dấu hệ: hình thay vòng màu (bỏ chấm cuối), đồng bộ MỖI khung (trước chỗ thoát sớm theo khoá) để hình chạy
    const i = fn.indexOf("const markImg = this.trLayer.syncMark(e.root, mk);");
    expect(i).toBeGreaterThan(0);
    expect(fn.indexOf("if (key === (e.lastFx ?? 0)) return;")).toBeGreaterThan(i);
    expect(fn).toContain("const pips = markImg ? all.slice(0, -1) : all;");
    expect(fn).toContain("markImg?.setPosition(row.markX, rowY);");
  });

  it("quái biến mất / đổi cảnh: hình TR của nó được huỷ và trả sổ trước khi huỷ `root`", () => {
    const gone = body(
      "if (seen.has(id)) continue;",
      "this.stepTween(e, false, false, true, -1, -1)",
    );
    expect(gone).toContain("this.trLayer.release(e.root);");
    const clear = body("private clearEntities()", "this.monsters.clear();");
    const k = clear.indexOf("this.trLayer.release(e.root);");
    expect(k).toBeGreaterThan(0);
    expect(clear.indexOf("e.root.destroy();", k)).toBeGreaterThan(k);
  });
  it("nhân vật của MÌNH: mặt nạ lấy từ `StatusTracker` (chỉ khi còn trạng thái, qua `statusMask`), đưa cho `trLayer.sync` với `PLAYER_RADIUS` kèm danh sách id + sprite (hình có lợi); người khác KHÔNG gọi (không có `fx` công khai)", () => {
    const me = body("if (isMe) {\n        e.root.setAlpha(veil?.body", "const showAura");
    expect(me).toContain("if (!this.status.empty)");
    expect(me).toContain("this.status.active(performance.now())");
    expect(me).toContain("mask = statusMask(ids);");
    expect(me).toContain("own = { ids, sprite: e.sprite };");
    expect(me).toContain("this.trLayer.sync(e.root, mask, PLAYER_RADIUS, own);");
    // chỉ MỘT chỗ gọi `trLayer.sync` cho người chơi (trong nhánh isMe), một chỗ cho quái
    expect(scene.split("this.trLayer.sync(").length - 1).toBe(2);
  });

  it("người chơi biến mất / đổi cảnh: hình TR của gốc người chơi được huỷ và trả sổ trước khi huỷ `root`", () => {
    const gone = body(
      "if (!seen.has(id)) {\n        if (e.avatarUser)",
      "this.players.delete(id);",
    );
    const a = gone.indexOf("this.trLayer.release(e.root);");
    expect(a).toBeGreaterThan(0);
    expect(gone.indexOf("e.root.destroy();", a)).toBeGreaterThan(a);
    const clear = body(
      "for (const [, e] of this.players) {\n      this.trLayer",
      "this.players.clear();",
    );
    expect(clear).toContain("this.trLayer.release(e.root);");
  });

  it("đổi bậc đồ hoạ lúc đang chơi: `onQualityChange` gọi `trTex.syncTier()` (bậc Thấp không tới `get()` nên không tự gỡ tờ đã nạp; Thấp đang sát trần 48 MB)", () => {
    const cb = body("const offQuality = onQualityChange(() => {", "this.events.once(");
    expect(cb).toContain("this.trTex?.syncTier();");
  });
});
