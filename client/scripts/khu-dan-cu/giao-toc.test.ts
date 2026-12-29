import { describe, expect, it } from "vitest";
// @ts-expect-error mô-đun .mjs không có khai báo kiểu
import { congGiao, dienGiao, nhaGiao, raoGiaoDoc, raoGiaoNgang } from "./giao-toc.mjs";

interface Hinh {
  w: number;
  h: number;
  dac(x: number, y: number): boolean;
  mau(x: number, y: number): number;
}
/** Từng cột của tường từ trên xuống, để so hai đoạn. */
const cot = (t: Hinh, x: number) =>
  Array.from({ length: t.h }, (_, y) => (t.dac(x, y) ? t.mau(x, y) : -1)).join();
const chu = (t: Hinh) => Array.from({ length: t.w }, (_, x) => cot(t, x)).join("|");
/** Số mảng rời nhau của hình (kề tám phía). */
function mang(t: Hinh) {
  const da = new Set<number>();
  let n = 0;
  for (let i = 0; i < t.w * t.h; i++) {
    if (da.has(i) || !t.dac(i % t.w, Math.floor(i / t.w))) continue;
    n++;
    const cho = [i];
    da.add(i);
    while (cho.length) {
      const k = cho.pop()!;
      for (let a = -1; a <= 1; a++)
        for (let b = -1; b <= 1; b++) {
          const [x, y] = [(k % t.w) + a, Math.floor(k / t.w) + b];
          const j = y * t.w + x;
          if (x < 0 || y < 0 || x >= t.w || y >= t.h || da.has(j) || !t.dac(x, y)) continue;
          da.add(j);
          cho.push(j);
        }
    }
  }
  return n;
}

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
