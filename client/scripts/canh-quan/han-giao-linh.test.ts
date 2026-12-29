import { describe, expect, it } from "vitest";
// @ts-expect-error mô-đun .mjs không có khai báo kiểu
import { HINH, SO_MAU } from "./vung/han-giao-linh.mjs";

interface Mat {
  w: number;
  h: number;
  alpha(x: number, y: number): number;
  rgb(x: number, y: number): number;
}
const LOAI = Object.entries(HINH as Record<string, { dang: number; ve(m: number, d: number): { s: Mat } }>); // prettier-ignore
const mau = (ten: string) => (SO_MAU as Record<string, number>)[ten] ?? 1;
const diem = (s: Mat) =>
  Array.from({ length: s.w * s.h }, (_, i) => {
    const [x, y] = [i % s.w, Math.floor(i / s.w)];
    return s.alpha(x, y) ? s.rgb(x, y) : -1;
  });
/** Khung đúng bội ô cho đá và thảm (đặt lên lưới), cây thì tự do. */
const O: Record<string, [number, number]> = {
  da_vay: [16, 16], da_tang_vay: [32, 32], da_dai_vay: [32, 16], tru_bang: [16, 32],
  da_vay_lam: [16, 16], da_vun: [16, 16], reu_bang: [16, 16], hoa_muoi: [16, 16], lau_gia: [16, 16],
  co_bac: [16, 16], vo_oc_xuong_ca: [16, 16], vay_giao_rung: [16, 16], bang_vun: [16, 16],
}; // prettier-ignore

describe("cảnh quan Hàn Giao Lĩnh (#3426)", () => {
  it.each(LOAI)("%s: điểm đặc hẳn, đủ nét, đúng cỡ khung, chân sát đáy; mọi khung khác nhau và vẽ lại y hệt", (ten, { dang, ve }) => {
    const khung = new Set<string>();
    for (let m = 0; m < mau(ten); m++)
      for (let d = 0; d < dang; d++) {
        const { s } = ve(m, d);
        if (O[ten]) expect([s.w, s.h]).toEqual(O[ten]);
        const mo = Array.from({ length: s.w * s.h }, (_, i) => s.alpha(i % s.w, Math.floor(i / s.w))).filter((a) => a > 0 && a < 255); // prettier-ignore
        expect(mo.length, `${m}/${d} điểm mờ`).toBe(0);
        const p = diem(s);
        expect(p.filter((c) => c >= 0).length, `${m}/${d}`).toBeGreaterThan(18);
        if (!O[ten] || s.h > 16 || ten.startsWith("da_"))
          expect(p.slice(-2 * s.w).some((c) => c >= 0), `${m}/${d} chân`).toBe(true);
        khung.add(p.join());
        expect(diem(ve(m, d).s)).toEqual(p);
      }
    expect(khung.size).toBe(mau(ten) * dang);
  }); // prettier-ignore

  it("cây cao hơn đầu người nhưng không bị khung cắt ngọn hay cắt hai bên", () => {
    // [tên, cao tối thiểu, cao tối đa]: bụi san hô phải THẤP hơn san hô lớn, cổ thụ phải vượt mọi cây
    for (const [ten, thap, cao] of [
      ["tung_nga_gio", 25, 48],
      ["san_ho_da", 25, 40],
      ["tao_dong_bang", 25, 48],
      ["lieu_bang", 25, 48],
      ["san_ho_non", 13, 24],
      ["tung_vay_co_thu", 62, 76],
    ] as const) {
      const { dang, ve } = (HINH as Record<string, (typeof LOAI)[0][1]>)[ten]!;
      for (let d = 0; d < dang; d++) {
        const { s } = ve(0, d);
        const cot = (x: number) => Array.from({ length: s.h }, (_, y) => s.alpha(x, y)).filter(Boolean).length; // prettier-ignore
        const hang = Array.from({ length: s.h }, (_, y) => Array.from({ length: s.w }, (_, x) => s.alpha(x, y)).some(Boolean)); // prettier-ignore
        expect(hang[0], `${ten} ${d} ngọn`).toBe(false);
        const tam = s.h - hang.indexOf(true);
        expect(tam >= thap && tam <= cao, `${ten} ${d} cao ${tam}`).toBe(true);
        expect(Math.max(cot(0), cot(s.w - 1)), `${ten} ${d} hai bên`).toBeLessThan(3);
      }
    }
  });
});
