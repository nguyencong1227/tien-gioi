import { describe, expect, it } from "vitest";
// @ts-expect-error mô-đun .mjs của công cụ dựng hình, không có kiểu
import { HINH } from "../../../scripts/canh-quan/vung/han-mai-lu.mjs";
// @ts-expect-error mô-đun .mjs của công cụ dựng hình, không có kiểu
import { VUNG } from "../../../scripts/canh-quan/to-canh-quan.mjs";

interface Tranh {
  w: number;
  h: number;
  dac(x: number, y: number): boolean;
  mau(x: number, y: number): number;
  s: { alpha(x: number, y: number): number };
}
const hinh = HINH as Record<string, { dang: number; ve(m: number, d: number): Tranh }>;
const diem = (t: Tranh) => {
  const ra: number[] = [];
  for (let y = 0; y < t.h; y++)
    for (let x = 0; x < t.w; x++) ra.push(t.dac(x, y) ? t.mau(x, y) : -1);
  return ra;
};

describe("Hình vùng ẩn Hàn Mai Lư (bản vẽ thử, #2655)", () => {
  it.each(Object.keys(hinh))("%s: điểm ảnh đặc hẳn, tất định, các dáng khác nhau", (slug) => {
    const { dang, ve } = hinh[slug];
    const cac = Array.from({ length: dang }, (_, d) => ve(0, d));
    for (const t of cac)
      for (let y = 0; y < t.h; y++)
        for (let x = 0; x < t.w; x++) expect([0, 255]).toContain(t.s.alpha(x, y));
    const anh = cac.map((t) => diem(t).join());
    expect(new Set(anh).size).toBe(dang);
    expect(diem(ve(0, 0)).join()).toBe(anh[0]);
    expect(diem(cac[0]).filter((c) => c >= 0).length).toBeGreaterThan(20);
  });

  it("cả bộ gọn trong ngân sách màu của một tờ cảnh quan", () => {
    const mau = new Set<number>();
    for (const [slug, h] of Object.entries(hinh))
      for (let m = 0; m < (slug === "mai_co" || slug === "co_suong" ? 2 : 1); m++)
        for (let d = 0; d < h.dang; d++) for (const c of diem(h.ve(m, d))) if (c >= 0) mau.add(c);
    expect(mau.size).toBeLessThanOrEqual(220);
  });

  it("chưa đăng ký vào bản đồ nào (chờ vùng mẫu được duyệt)", () => {
    expect(
      Object.values(VUNG as Record<string, { HINH: unknown }>).some((v) => v.HINH === HINH),
    ).toBe(false);
  });
});
