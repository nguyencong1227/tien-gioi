import { describe, expect, it } from "vitest";
// @ts-expect-error mô-đun .mjs không có khai báo kiểu
import { HINH as HINH_CU } from "./vung/lac-ha.mjs";
// @ts-expect-error mô-đun .mjs không có khai báo kiểu
import { HINH } from "./vung/lac-ha-rong.mjs";

interface Mat {
  w: number;
  h: number;
  alpha(x: number, y: number): number;
  rgb(x: number, y: number): number;
}
interface Loai {
  dang: number;
  mau: number;
  ve(m: number, d: number): { s: Mat };
  khu: string;
  chan: [number, number];
}
const LOAI = Object.entries(HINH as Record<string, Loai>);
const diem = (s: Mat) =>
  Array.from({ length: s.w * s.h }, (_, i) => {
    const [x, y] = [i % s.w, Math.floor(i / s.w)];
    return s.alpha(x, y) ? s.rgb(x, y) : -1;
  });
/** Hai màu bóng tiếp đất (trên cỏ, trên sân đá): được loang tới mép khung. */
const BONG = new Set([0x5c8244, 0x7c7660]);
const sang = (c: number) => ((c >> 16) & 255) + ((c >> 8) & 255) + (c & 255);

describe("đồ cảnh năm khu mới của Lạc Hà (#3483)", () => {
  it("đủ năm khu, không trùng tên với hình Lạc Hà đang dùng", () => {
    expect(new Set(LOAI.map(([, v]) => v.khu))).toEqual(new Set(["dao", "sen", "da", "mieu", "hoe"])); // prettier-ignore
    expect(LOAI.map(([t]) => t).filter((t) => t in HINH_CU)).toEqual([]);
  });

  it.each(LOAI)("%s: điểm đặc hẳn, khung bội 16, chân sát đáy, các khung khác nhau, vẽ lại y hệt", (t, { dang, mau, ve }) => {
    const khung = new Set<string>();
    for (let m = 0; m < mau; m++)
      for (let d = 0; d < dang; d++) {
        const { s } = ve(m, d);
        expect([s.w % 16, s.h % 16]).toEqual([0, 0]);
        const p = diem(s);
        for (let i = 0; i < p.length; i++) expect([0, 255]).toContain(s.alpha(i % s.w, Math.floor(i / s.w))); // prettier-ignore
        expect(p.filter((c) => c >= 0).length).toBeGreaterThan(18);
        // chân trong bốn hàng cuối: hình không lơ lửng trên khung (thuyền nổi giữa nước, ngói vỡ nằm rải giữa ô thì thôi)
        if (t !== "thuyen_sen" && t !== "ngoi_vo") expect(p.slice(-4 * s.w).some((c) => c >= 0)).toBe(true);
        khung.add(p.join());
        expect(diem(ve(m, d).s)).toEqual(p);
      }
    expect(khung.size).toBe(mau * dang);
  }); // prettier-ignore

  // rào ghép ngang liền nhau nên được phép chạm hai mép
  it.each(LOAI.filter(([t]) => t !== "rao_tre"))("%s: khung không cắt hình (chạm mép thì chỉ là viền sẫm hoặc bóng)", (_t, { dang, mau, ve }) => {
    for (let m = 0; m < mau; m++)
      for (let d = 0; d < dang; d++) {
        const { s } = ve(m, d);
        const mep: number[] = [];
        for (let y = 0; y < s.h - 2; y++) for (const x of [0, s.w - 1]) if (s.alpha(x, y)) mep.push(s.rgb(x, y)); // prettier-ignore
        for (let x = 0; x < s.w; x++) if (s.alpha(x, 0)) mep.push(s.rgb(x, 0));
        expect(mep.filter((c) => sang(c) > 330 && !BONG.has(c))).toEqual([]);
      }
  }); // prettier-ignore

  it("ô chặn không rộng hơn hình", () => {
    for (const [ten, { ve, chan }] of LOAI) {
      const { s } = ve(0, 0);
      expect(chan[0] * 16, ten).toBeLessThanOrEqual(s.w);
      expect(chan[1] * 16, ten).toBeLessThanOrEqual(s.h);
      expect(chan[0] === 0, ten).toBe(chan[1] === 0);
    }
  });
});
