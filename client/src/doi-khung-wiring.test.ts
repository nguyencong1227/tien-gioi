// Canh nối mã: dời HÌNH theo khung của gói v2 (`doi`, #2987 mục 4) ở `WorldScene.syncFrameShift`. Phần thuần (`frameShiftInto`) có test ở `anchors-v2.test.ts`; đây canh các dòng NỐI:
// dời TRƯỚC khi đặt vệt (vệt bám sprite đã dời), chỉ gói v2 (`v2Anchors`) và tắt khi giảm chuyển động, áp bằng PHẦN CHÊNH cho cả sprite lẫn bóng, `stepTween` cộng `doiY` khi ghi `y`
// tuyệt đối, và bản dựng sẵn / bỏ hình ghép thì trả về 0.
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

describe("canh nối mã: dời hình theo khung (doi) ở WorldScene.ts", () => {
  it("nhập `frameShiftInto` (không cấp object) và Entity giữ bốn số độ dời đang áp", () => {
    expect(scene).toContain(
      'import { frameShiftInto, type FrameShift } from "../gfx/avatar/anchors";',
    );
    const ent = body("interface Entity {", "\n}\n");
    for (const f of ["doiX?: number;", "doiY?: number;", "doiBX?: number;", "doiBY?: number;"])
      expect(ent, f).toContain(f);
    expect(scene).toContain("private readonly shiftScratch: FrameShift");
  });

  it("đường hình ghép dời hình TRƯỚC khi đặt vệt (vệt bám theo sprite đã dời), cùng hướng tám phía của khung", () => {
    const use = body('if (f.step === "use" && f.anim) {', 'if (f.step === "keep") return;');
    const shift = use.indexOf("this.syncFrameShift(e, f.state ?? avState, av.dir);");
    const trail = use.indexOf("this.syncFxTrail(");
    expect(shift, "thiếu syncFrameShift ở nhánh use").toBeGreaterThan(-1);
    expect(trail).toBeGreaterThan(shift);
  });

  it("`syncFrameShift`: chỉ gói v2 (`v2Anchors`), tắt khi giảm chuyển động, ghi vào đối tượng dùng lại; còn lại về 0", () => {
    const fn = body("private syncFrameShift(", "private applyFrameShift(");
    expect(fn).toContain("this.avatar?.v2Anchors(e.avatarLook)");
    expect(fn).toContain(
      "if (a && !getQuality().reducedMotion) frameShiftInto(s, a, dirAv, state, idx);",
    );
    expect(fn).toContain("else s.x = s.y = s.bongX = s.bongY = 0;");
    expect(fn).toContain("this.applyFrameShift(e, s.x, s.y, s.bongX, s.bongY);");
  });

  it("`applyFrameShift`: áp PHẦN CHÊNH lên sprite (x, y) và bóng (x, y), bỏ qua khi không đổi, lưu lại giá trị đang áp", () => {
    const fn = body("private applyFrameShift(", "private resetFrameShift(");
    expect(fn).toContain("if (x === px && y === py && bx === pbx && by === pby) return;");
    expect(fn).toContain("e.sprite.x += x - px;");
    expect(fn).toContain("e.sprite.y += y - py;");
    expect(fn).toContain("e.shadow.x += bx - pbx;");
    expect(fn).toContain("e.shadow.y += by - pby;");
    for (const f of ["e.doiX = x;", "e.doiY = y;", "e.doiBX = bx;", "e.doiBY = by;"])
      expect(fn, f).toContain(f);
  });

  it("`stepTween` ghi `y` tuyệt đối thì cộng `doiY` (không xoá độ dời đang áp)", () => {
    const fn = body("private stepTween(", "private playerHurtSince(");
    expect(fn).toContain("footPlant(e.sprite.height, t.sy) + (e.doiY ?? 0)");
  });

  it("bỏ hình ghép (bản dựng sẵn) thì trả sprite / bóng về chỗ cũ ngay, trước khi đặt lại `y`", () => {
    const fn = body("private setAvatarShown(", "private applyPlayerEquip(");
    const off = fn.indexOf("if (!on) this.resetFrameShift(e);");
    const y = fn.indexOf("e.sprite.y = e.spriteBaseY ?? -12;");
    expect(off).toBeGreaterThan(-1);
    expect(y).toBeGreaterThan(off);
    expect(body("private resetFrameShift(", "private hideFxTrail(")).toContain(
      "this.applyFrameShift(e, 0, 0, 0, 0)",
    );
  });
});
