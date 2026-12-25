/**
 * Ca canh công thức hạt bản tự làm (#1829 M4): cờ TẮT = đúng công thức gốc; bản tự làm không tốn thêm ngân sách (số hạt, emitter, thời gian sống) và chỉ đổi
 * phần `particles` của đúng các công thức đã nêu.
 */
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { FX_FRAMES, getRecipe, recipeCost, recipeIds, validateRecipe } from "./recipes";
import { CONG_THUC_TU_LAM, congThucTuLam, recipeFor } from "./recipes-tu-lam";

const IDS = Object.keys(CONG_THUC_TU_LAM);

describe("công thức hạt tự làm (M4)", () => {
  it("đúng ba công thức của mẫu M4, đều có thật trong sổ công thức", () => {
    expect(IDS.sort()).toEqual(["cast-slash-fire", "hit-crit", "hit-spark"]);
    for (const id of IDS) expect(getRecipe(id)?.particles, id).toBeDefined();
  });

  it("cờ TẮT: recipeFor trả ĐÚNG đối tượng của getRecipe cho MỌI công thức", () => {
    for (const id of recipeIds()) expect(recipeFor(id, false), id).toBe(getRecipe(id));
    expect(recipeFor("khong-co", false)).toBeUndefined();
  });

  it("cờ bật: chỉ các công thức đã nêu đổi; còn lại vẫn là đối tượng gốc; id lạ / tên thuộc tính của Object không lọt", () => {
    for (const id of recipeIds()) {
      if (IDS.includes(id)) expect(recipeFor(id, true), id).not.toBe(getRecipe(id));
      else expect(recipeFor(id, true), id).toBe(getRecipe(id));
    }
    expect(recipeFor("khong-co", true)).toBeUndefined();
    expect(recipeFor("constructor", true)).toBeUndefined();
    expect(recipeFor("toString", true)).toBeUndefined();
  });

  describe.each(IDS)("%s", (id) => {
    const goc = getRecipe(id)!;
    const moi = congThucTuLam(id)!;

    it("hợp lệ, cùng id / ưu tiên / chớp / rung; không sửa đối tượng gốc", () => {
      expect(() => validateRecipe(moi)).not.toThrow();
      expect(moi.id).toBe(goc.id);
      expect(moi.priority).toBe(goc.priority);
      expect(moi.flash).toBe(goc.flash);
      expect(moi.shake).toBe(goc.shake);
      expect(moi.particles).not.toBe(goc.particles);
      expect(congThucTuLam(id)).toBe(moi); // dựng một lần: lõi giữ emitter theo id
    });

    it("không tốn thêm ngân sách: count không tăng, sống không lâu hơn, recipeCost không tăng ở mọi hệ số", () => {
      const a = goc.particles!,
        b = moi.particles!;
      expect(b.count).toBeLessThanOrEqual(a.count);
      expect(b.lifespan.max).toBeLessThanOrEqual(a.lifespan.max);
      for (const k of [1, 0.5, 0.25]) {
        const ca = recipeCost(goc, k),
          cb = recipeCost(moi, k);
        expect(cb.particles).toBeLessThanOrEqual(ca.particles);
        expect(cb.emitters).toBe(ca.emitters);
        expect(cb.ms).toBeLessThanOrEqual(ca.ms);
      }
    });

    it("hình: chỉ khung có sẵn, không thu về 0 (khung nét cứng nhoè khi quá nhỏ), tắt dần bằng alpha, giữ màu / kiểu hoà trộn / vùng phát", () => {
      const a = goc.particles!,
        b = moi.particles!;
      for (const f of b.frames) expect(FX_FRAMES).toContain(f);
      expect(b.scale.end).toBeGreaterThanOrEqual(0.15);
      expect(b.scale.end).toBeLessThan(b.scale.start);
      expect(b.scale.start).toBeLessThanOrEqual(1);
      expect(b.alpha).toEqual({ start: 1, end: 0 });
      expect(b.tint).toBe(a.tint);
      expect(b.blend).toBe(a.blend);
      expect(b.zone).toBe(a.zone);
      expect(b.angle).toBe(a.angle);
      // tầm bay xa nhất (tốc độ x thời gian sống) không quá 1,5 lần bản gốc: hiệu ứng không phình ra che màn hình
      expect(b.speed.max * b.lifespan.max).toBeLessThanOrEqual(a.speed.max * a.lifespan.max * 1.5);
    });
  });

  it("lõi phát qua recipeFor với đúng công tắc (không gọi thẳng getRecipe)", () => {
    const src = readFileSync(new URL("./fx.ts", import.meta.url), "utf8");
    expect(src).toContain("const r = skin?.recipe ?? recipeFor(id, fxTuLam());");
    expect(src).not.toMatch(/\bgetRecipe\(/);
  });
});
