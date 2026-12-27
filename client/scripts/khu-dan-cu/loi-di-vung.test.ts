import { describe, expect, it } from "vitest";
import { bacThem, CAU, cauVan, DAY, LE, sanDai, THEM } from "./loi-di-vung.mjs";

const O = 16;
interface Hinh {
  w: number;
  h: number;
  dac(x: number, y: number): boolean;
  mau(x: number, y: number): number;
}
/** Tỉ lệ điểm đặc trong phần đi được `n` x `m` ô. */
function phu(t: Hinh, n: number, m: number) {
  let d = 0;
  for (let y = 0; y < m * O; y++) for (let x = 0; x < n * O; x++) if (t.dac(LE + x, LE + y)) d++;
  return d / (n * m * O * O);
}
const dau = (t: Hinh) => {
  let s = "";
  for (let y = 0; y < t.h; y++)
    for (let x = 0; x < t.w; x++) s += t.dac(x, y) ? t.mau(x, y).toString(36) : ".";
  return s;
};

describe.each(Object.keys(CAU))("cầu ván vùng %s (mục 114)", (v) => {
  it.each([
    [3, 6, true],
    [9, 3, false],
    [3, 3, false],
  ])("%i x %i ô, dọc %s: khung đúng cỡ, ván phủ kín lối đi", (n, m, doc) => {
    const t: Hinh = cauVan(v, n, m, { doc });
    expect([t.w, t.h]).toEqual([n * O + LE * 2, m * O + LE + DAY]);
    expect(phu(t, n, m)).toBeGreaterThan(0.985);
  });
});

describe.each(Object.keys(THEM))("thềm và sân vùng %s (mục 114)", (v) => {
  it("bậc thềm phủ kín, mỗi ô đúng hai bậc", () => {
    const t: Hinh = bacThem(v, 4, 3);
    expect(phu(t, 4, 3)).toBe(1);
    // giữa thềm: đếm đường mép bậc (một màu suốt bề ngang)
    let bac = 0;
    for (let y = 0; y < 3 * O; y++) {
      const m = t.mau(LE + 24, LE + y);
      let deu = m === THEM[v as keyof typeof THEM][4];
      for (let x = 0; x < 4 * O; x++) deu &&= t.mau(LE + x, LE + y) === m;
      if (deu) bac++;
    }
    expect(bac).toBe(6);
  });
  it("sân: chỉ bốn góc vát là hở, có mặt đứng ở mép nam", () => {
    const t: Hinh = sanDai(v, 9, 6);
    expect(phu(t, 9, 6)).toBeGreaterThan(0.99);
    expect(phu(t, 9, 6)).toBeLessThan(1);
    expect(t.dac(LE, LE)).toBe(false);
    expect(t.dac(t.w >> 1, LE + 6 * O + 5)).toBe(true);
  });
  it("vẽ lại ra đúng hình cũ, khác sân các vùng kia", () => {
    const s = dau(sanDai(v, 9, 6));
    expect(dau(sanDai(v, 9, 6))).toBe(s);
    for (const k of Object.keys(THEM)) if (k !== v) expect(dau(sanDai(k, 9, 6))).not.toBe(s);
  });
});
