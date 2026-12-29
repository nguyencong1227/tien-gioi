import { describe, expect, it } from "vitest";
// @ts-expect-error mô-đun .mjs không có khai báo kiểu
import { dauBanDo, KHUNG, lopBe, lopTru, TRANG_THAI } from "./tru-tran.mjs";

interface Mat {
  w: number;
  h: number;
  alpha(x: number, y: number): number;
  rgb(x: number, y: number): number;
}
const SO = TRANG_THAI as Record<string, number>;
const diem = (s: Mat) =>
  Array.from({ length: s.w * s.h }, (_, i) => {
    const [x, y] = [i % s.w, Math.floor(i / s.w)];
    return s.alpha(x, y) ? s.rgb(x, y) * 256 + s.alpha(x, y) : -1;
  });
const khac = (a: number[], b: number[]) => a.filter((v, i) => v !== b[i]).length;
/** Xanh lam của trận đang có linh lực. */
const lam = (s: Mat) =>
  diem(s).filter((v) => v >= 0 && ((v >> 8) & 255) > 180 && v / 2 ** 24 < 120).length;
const dang = (s: Mat) => diem(s).map((v) => (v >= 0 ? 1 : 0));

describe("trụ trận dịch chuyển (#3527)", () => {
  it("đúng cỡ khung, không chạm mép", () => {
    const loi: string[] = [];
    for (const [tt, n] of Object.entries(SO))
      for (let k = 0; k < n; k++)
        for (const [ten, s] of [["bệ", lopBe(tt, k)], ["trụ", lopTru(tt, k)]] as [string, Mat][]) {
          expect([s.w, s.h]).toEqual([KHUNG.w, KHUNG.h]);
          for (let y = 0; y < s.h; y++)
            for (let x = 0; x < s.w; x++)
              if (s.alpha(x, y) && (x < 1 || y < 1 || x > s.w - 2 || y > s.h - 2)) loi.push(`${ten} ${tt} ${k}: ${x},${y}`);
        }
    expect(loi).toEqual([]);
  }); // prettier-ignore

  it("chưa mở thì không có ánh xanh; đã mở thì bệ và trụ đều sáng", () => {
    expect([lam(lopBe("chua")), lam(lopTru("chua"))]).toEqual([0, 0]);
    expect(lam(lopBe("mo", 0))).toBeGreaterThan(150);
    expect(lam(lopTru("mo", 0))).toBeGreaterThan(80);
  });

  it("chưa mở và đã mở khác cả dáng, không chỉ khác màu", () => {
    expect(khac(dang(lopTru("chua")), dang(lopTru("mo", 0)))).toBeGreaterThan(200);
  });

  it("vòng lặp đã mở: khung nào cũng đổi, chỗ nối không giật", () => {
    const ds = Array.from({ length: SO.mo! }, (_, k) => [...diem(lopBe("mo", k)), ...diem(lopTru("mo", k))]); // prettier-ignore
    const buoc = ds.map((a, k) => khac(a, ds[(k + 1) % ds.length]!));
    expect(Math.min(...buoc)).toBeGreaterThan(0);
    expect(buoc.at(-1)!, buoc.join()).toBeLessThanOrEqual(Math.max(...buoc.slice(0, -1)) * 1.2 + 4);
  });

  it("dấu trên bản đồ: chưa mở và đã mở cùng dáng, khác màu; bản nhỏ nhỏ hơn bản lớn", () => {
    for (const to of [true, false]) {
      const [a, b] = [dauBanDo(true, to) as Mat, dauBanDo(false, to) as Mat];
      expect(khac(dang(a), dang(b))).toBe(0);
      expect(lam(a)).toBeGreaterThan(0);
      expect(lam(b)).toBe(0);
    }
    expect(dauBanDo(true, false).w).toBeLessThan(dauBanDo(true, true).w);
  });
});
