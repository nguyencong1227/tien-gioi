import { describe, expect, it } from "vitest";
// @ts-expect-error mô-đun .mjs không có khai báo kiểu
import { congGiao, dienGiao, nhaGiao, raoGiaoDoc, raoGiaoNgang } from "./giao-toc.mjs";
import { chu, mang, type Hinh } from "./kiem-hinh";

describe("hình Giao tộc (mục 121 A1)", () => {
  it("nhà, điện, cổng, tường liền một khối: không có vây, sừng hay râu rời ra ngoài", () => {
    const ds: [string, Hinh][] = [
      ...[4, 5, 6].map((rong): [string, Hinh] => [`nhà ${rong}`, nhaGiao({ rong, hat: rong })]),
      ...[6, 7].map((rong): [string, Hinh] => [`điện ${rong}`, dienGiao({ rong })]),
      ...[3, 4, 5].map((r): [string, Hinh] => [`cổng ${r}`, congGiao(r)]),
      ["tường ngang", raoGiaoNgang(3)],
      ["tường dọc", raoGiaoDoc(3)],
    ];
    for (const [ten, t] of ds) expect(mang(t), ten).toBe(1);
  });

  it("tường ngang: mỗi ô có sóng giống nhau và đỉnh không gãy khi ghép hai đoạn", () => {
    const t: Hinh = raoGiaoNgang(4);
    const dinh = (x: number) => Array.from({ length: t.h }, (_, y) => t.dac(x, y)).indexOf(true);
    for (let x = 1; x < t.w - 17; x++) expect(dinh(x), `cột ${x}`).toBe(dinh(x + 16));
    // hai đoạn cạnh nhau không cao thấp hơn một con sóng
    expect(Math.abs(dinh(0) - dinh(t.w - 1))).toBeLessThanOrEqual(3);
  });

  it("vẽ lại ra đúng hình cũ; hai nhà khác hạt thì khác nhau", () => {
    for (const ve of [() => nhaGiao({ hat: 2 }), dienGiao, congGiao, () => raoGiaoDoc(2)])
      expect(chu(ve())).toBe(chu(ve()));
    expect(chu(nhaGiao({ hat: 1 }))).not.toBe(chu(nhaGiao({ hat: 2 })));
  });
});
