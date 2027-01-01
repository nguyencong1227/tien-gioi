import { describe, expect, it } from "vitest";
// @ts-expect-error mô-đun .mjs không có khai báo kiểu
import { DONG_TAC, HUONG, KHUNG, LINH_THU, MOI_LOAI, ve, veTrung } from "./linh-thu.mjs";

interface Mat {
  w: number;
  h: number;
  alpha(x: number, y: number): number;
  rgb(x: number, y: number): number;
}
const DT = DONG_TAC as Record<string, number>;
const CON = MOI_LOAI as { id: string; the: string; vien: number }[];
const diem = (s: Mat) =>
  Array.from({ length: s.w * s.h }, (_, i) => {
    const [x, y] = [i % s.w, Math.floor(i / s.w)];
    return s.alpha(x, y) ? s.rgb(x, y) : -1;
  });
const moi = (id: string, xet: (s: Mat, ten: string) => void) => {
  for (const dt of Object.keys(DT))
    for (const h of HUONG as string[])
      for (let i = 0; i < DT[dt]!; i++) xet(ve(id, dt, h, i), `${dt} ${h} ${i}`);
};

describe("mười tám linh thú (#3504, mục 132.3)", () => {
  it("mười tám con, id và mã thẻ không trùng; sáu con đầu là sáu con đã duyệt", () => {
    expect(CON).toHaveLength(18);
    expect(new Set(CON.map((c) => c.id)).size).toBe(18);
    expect(CON.map((c) => c.the)).toEqual(
      CON.map((_, i) => `LT-${String(i + 1).padStart(2, "0")}`),
    );
    expect(LINH_THU).toEqual(MOI_LOAI.slice(0, 6));
  });

  it.each(CON)("$id: mọi khung đặc hẳn, không chạm mép khung, có dây đỏ", ({ id }) => {
    const loi: string[] = []; // gom lại rồi so một lần: gọi expect từng điểm ảnh thì rất chậm
    moi(id, (s, ten) => {
      expect([s.w, s.h]).toEqual([KHUNG.w, KHUNG.h]);
      let doDay = 0;
      for (let y = 0; y < s.h; y++)
        for (let x = 0; x < s.w; x++) {
          const a = s.alpha(x, y);
          if (!a) continue;
          if (a !== 255) loi.push(`mờ ${ten}: ${x},${y}`);
          if (x < 1 || x > s.w - 2 || y < 1 || y > s.h - 2) loi.push(`mép ${ten}: ${x},${y}`);
          if ([0x8c1c20, 0xc83030, 0xec5444].includes(s.rgb(x, y))) doDay++;
        }
      if (!doDay) loi.push(`thiếu dây đỏ ${ten}`);
    });
    expect(loi).toEqual([]);
  });

  it.each(CON)("$id: thấp hơn người (48 px) rõ rệt, ba hướng là ba hình khác nhau", ({ id }) => {
    moi(id, (s, ten) => {
      const hang = Array.from({ length: s.h }, (_, y) => y).filter((y) =>
        Array.from({ length: s.w }, (_, x) => s.alpha(x, y)).some(Boolean),
      );
      expect(hang.at(-1)! - hang[0]! + 1, ten).toBeLessThanOrEqual(34);
    });
    const ba = (HUONG as string[]).map((h) => diem(ve(id, "nghi", h, 0)).join());
    expect(new Set(ba).size).toBe(3);
  });

  it.each(CON)("$id: đi vòng lại khung đầu không giật, vẽ lại y hệt", ({ id }) => {
    for (const h of HUONG as string[]) {
      const k = Array.from({ length: DT.di! }, (_, i) => diem(ve(id, "di", h, i)));
      const buoc = k.map((a, i) => a.filter((v, j) => v !== k[(i + 1) % k.length]![j]).length);
      expect(Math.min(...buoc), h).toBeGreaterThan(0);
      expect(buoc.at(-1)!, `${h}: ${buoc.join()}`).toBeLessThanOrEqual(Math.max(...buoc.slice(0, -1)) * 1.2 + 4); // prettier-ignore
      expect(diem(ve(id, "di", h, 3))).toEqual(k[3]);
    }
  });

  it("mỗi con một quả trứng khác nhau", () => {
    expect(new Set(CON.map((c) => diem(veTrung(c.id)).join())).size).toBe(18);
  });
});
