import { describe, expect, it } from "vitest";
import { congVung, RANH, raoDoc, raoNgang } from "./ranh-vung.mjs";

const O = 16;
interface Hinh {
  w: number;
  h: number;
  dac(x: number, y: number): boolean;
  mau(x: number, y: number): number;
}
const VUNG = Object.keys(RANH);
const cot = (t: Hinh, x: number, y0 = 0, y1 = t.h) => {
  let n = 0;
  for (let y = y0; y < y1; y++) if (t.dac(x, y)) n++;
  return n;
};
/** Số điểm đặc chạm mép trên, trái, phải của khung (bị cắt). */
const cat = (t: Hinh) => {
  let n = cot(t, 0) + cot(t, t.w - 1);
  for (let x = 0; x < t.w; x++) if (t.dac(x, 0)) n++;
  return n;
};
const chamDay = (t: Hinh) => {
  for (let x = 0; x < t.w; x++) if (t.dac(x, t.h - 1)) return true;
  return false;
};

describe.each(VUNG)("ranh giới vùng %s (mục 114)", (v) => {
  it("rào ngang dài đúng số ô, chân chạm đáy, không có khe người chui lọt", () => {
    for (const n of [1, 2, 5]) {
      const t: Hinh = raoNgang(v, n);
      expect(t.w).toBe(n * O);
      expect(chamDay(t)).toBe(true);
      for (let x = 0; x < t.w; x++) expect(cot(t, x), `cột ${x}`).toBeGreaterThan(0);
    }
  });
  it("rào dọc dài theo số ô, không bị cắt, liền từ đầu tới cuối", () => {
    for (const n of [1, 4, 5]) {
      const t: Hinh = raoDoc(v, n);
      expect(cat(t)).toBe(0);
      expect(chamDay(t)).toBe(true);
      for (let y = t.h - (n - 1) * O - 14; y < t.h; y++) {
        let co = false;
        for (let x = 0; x < t.w; x++) co ||= t.dac(x, y);
        expect(co, `hàng ${y}`).toBe(true);
      }
    }
  });
  it("cổng: lòng trống cho người đi, chân gọn trong một ô mỗi bên, không bị cắt", () => {
    for (const rong of [3, 4]) {
      const t: Hinh = congVung(v, rong);
      const cx = t.w / 2;
      expect(cat(t)).toBe(0);
      expect(chamDay(t)).toBe(true);
      // người cao 20 điểm: từ đất lên 28 điểm phải trống (chừa viền 2 điểm sát chân cổng)
      for (let x = cx - (rong * O) / 2 + 2; x < cx + (rong * O) / 2 - 2; x++)
        expect(cot(t, x, t.h - 28), `cột ${x}`).toBe(0);
      // ngang tầm người, hình không ló ra khỏi ô chặn quá 2 điểm
      for (let x = 0; x < t.w; x++)
        if (Math.abs(x + 0.5 - cx) > (rong * O) / 2 + O + 2) expect(cot(t, x, t.h - 28)).toBe(0);
      for (const h of [-1, 1])
        expect(cot(t, Math.round(cx + h * (rong * 8 + 8)), t.h - 28)).toBeGreaterThan(20);
    }
  });
  it("vẽ lại ra đúng hình cũ và khác các vùng kia", () => {
    const bam = (t: Hinh) => {
      let s = "";
      for (let y = 0; y < t.h; y++)
        for (let x = 0; x < t.w; x++) s += t.dac(x, y) ? t.mau(x, y).toString(36) : ".";
      return s;
    };
    const cua = bam(congVung(v, 3));
    expect(bam(congVung(v, 3))).toBe(cua);
    for (const k of VUNG) if (k !== v) expect(bam(congVung(k, 3))).not.toBe(cua);
  });
});
