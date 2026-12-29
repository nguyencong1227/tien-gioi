// PHƯƠNG ÁN U của HU-38 / HU-48 (QUYET_DINH_M3 mục 128): hình tia phải nằm trong bề ngang trúng đòn và phủ hết tầm. Tệp U.png khớp mã vẽ: kiểm ở `hu-tu-lam.test.ts` (HU-38) và `hu-rieng.test.ts` (HU-48).
import { describe, expect, it } from "vitest";
// @ts-expect-error tệp .mjs không có khai báo kiểu
import { huyenBangChiU, loiDinhNhatMietU, TIA_KHUNG } from "../scripts/hieu-ung/hu-tia-2.mjs";

type Khung = { w: number; h: number; data: Uint8ClampedArray };
const [NEO_X, NEO_Y] = TIA_KHUNG.neo as [number, number];
/** Nửa bề ngang trúng đòn (10) + quầng được lố (6), như `QUANG_LO` của dong-goi-hu.ts. */
const NUA_NGANG = 16;
const TAM = 200;

const diem = (f: Khung, nguong = 30) => {
  const ds: [number, number][] = [];
  for (let y = 0; y < f.h; y++)
    for (let x = 0; x < f.w; x++) if (f.data[(y * f.w + x) * 4 + 3]! > nguong) ds.push([x, y]);
  return ds;
};

describe.each([
  ["HU-38", huyenBangChiU, 2],
  ["HU-48", loiDinhNhatMietU, 10],
] as [string, (k: number) => Khung, number][])("%s U: tia vừa vùng trúng", (_ma, ve, lech) => {
  const ds = Array.from({ length: 8 }, (_, k) => ve(k));

  it("đúng cỡ khung, tất định, hai khung liền nhau khác nhau", () => {
    ds.forEach((f, k) => {
      expect([f.w, f.h]).toEqual([TIA_KHUNG.w, TIA_KHUNG.h]);
      expect(Buffer.from(ve(k).data).equals(Buffer.from(f.data)), `${k}`).toBe(true);
      if (k) expect(Buffer.from(ds[k - 1]!.data).equals(Buffer.from(f.data)), `${k}`).toBe(false);
    });
  });
  it("mọi khung: nửa bề ngang <= 16 px, không vượt tầm quá quầng", () => {
    ds.forEach((f, k) => {
      const lo = diem(f).filter(([x, y]) => Math.abs(y - NEO_Y) > NUA_NGANG || x > NEO_X + TAM + 6);
      expect(lo, `khung ${k}`).toEqual([]);
    });
  });
  it("khung 3, 4 phủ suốt tầm: đoạn 10 px nào trên trục cũng có nét đậm", () => {
    for (const k of [3, 4])
      for (let x = NEO_X + 5; x < NEO_X + TAM - 10; x += 10) {
        const n = diem(ds[k]!, 150).filter(([a, b]) => a >= x && a < x + 10 && Math.abs(b - NEO_Y) <= lech); // prettier-ignore
        expect(n.length, `khung ${k}, x ${x}`).toBeGreaterThan(8);
      }
  });
  it("tan dần: tổng độ đục khung cuối dưới một phần mười lúc đậm nhất", () => {
    const duc = ds.map((f) => f.data.reduce((t, v, i) => (i % 4 === 3 ? t + v : t), 0));
    expect(duc[7]!).toBeLessThan(Math.max(...duc) / 10);
  });
});
