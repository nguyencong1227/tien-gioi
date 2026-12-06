import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

// Dòng báo `#toast` phải nằm TRÊN các thanh HUD đầu màn (thanh máu trùm, banner trùm thế giới, HUD phục kích): ở điện thoại ngang thanh trùm chiếm 8-109 px còn dòng báo hiện ở 16 % chiều cao
// (55-100 px), nên nằm TRỌN dưới thanh và suốt trận đánh trùm mọi thông báo biến mất (đo 65 / 65 điểm bị che ở 568x320 và 844x390). Hành vi thật được đo trong Chrome bởi `check-boss-bar.mjs`
// (`elementFromPoint`, 6 khung nhìn; cả ba khối: thanh trùm, banner trùm thế giới, HUD phục kích, mỗi khối có phép ép chồng vào giữa); test này canh NGUỒN để ai nâng z-index của một thanh cũng phải nâng dòng báo theo mà không cần Chrome. KHÔNG dựa vào thứ tự DOM khi z-index bằng nhau.
describe("dòng báo nằm trên các thanh HUD đầu màn", () => {
  const css = readFileSync(new URL("./style.css", import.meta.url), "utf-8");
  /** Mọi z-index của các khối có MỘT bộ chọn (trong danh sách phân cách bằng dấu phẩy) tận cùng bằng `sel` (kể cả khối trong `@media`, kể cả `body.x .boss-bar`). */
  const zsOf = (sel: string): number[] => {
    const out: number[] = [];
    for (const m of css.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
      const hit = m[1]!
        .replace(/\/\*[\s\S]*?\*\//g, "")
        .split(",")
        .some((x) => {
          const t = x.trim();
          return t === sel || t.endsWith(` ${sel}`);
        });
      if (!hit) continue;
      const z = /z-index:\s*(-?\d+)/.exec(m[2]!);
      if (z) out.push(Number(z[1]));
    }
    return out;
  };
  /** z-index của khối `#toast` gốc (bộ chọn đứng NGUYÊN, không phải `body.in-dungeon #toast`). */
  const toastZ = (): number => {
    const m = /(?:^|\n)#toast \{[^}]*?z-index:\s*(\d+)/.exec(css);
    expect(m, "#toast").not.toBeNull();
    return Number(m![1]);
  };
  for (const sel of [".boss-bar", ".wb-banner", ".ambush-hud"]) {
    it(`#toast cao hơn mọi z-index của ${sel}`, () => {
      const zs = zsOf(sel);
      expect(zs.length, `${sel} phải có z-index (canh còn bắt được luật)`).toBeGreaterThan(0);
      expect(toastZ()).toBeGreaterThan(Math.max(...zs));
    });
  }
  it("dòng báo vẫn THẤP hơn bảng / hộp thoại (chúng che dòng báo như cũ)", () => {
    for (const sel of [".modal-box", "#dialog-modal"]) {
      const zs = zsOf(sel);
      expect(zs.length, sel).toBeGreaterThan(0);
      expect(toastZ(), sel).toBeLessThan(Math.min(...zs));
    }
  });
});
