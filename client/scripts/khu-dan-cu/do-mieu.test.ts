import { describe, expect, it } from "vitest";
// @ts-expect-error mô-đun .mjs không có khai báo kiểu
import * as D from "./do-mieu.mjs";
import { chu, mang, type Hinh } from "./kiem-hinh";

/** Tên, hàm vẽ, bề ngang phần chân cho phép (điểm; một ô = 16), màu viền. */
const DS: [string, () => Hinh, number, number][] = [
  ["điện đổ", D.mieuDo, 9 * 16, 0x231820],
  ["lư hương", D.luHuong, 3 * 16, 0x231820],
  ["tượng gãy", D.tuongGay, 5 * 16, 0x231820],
  ["đèn đá đứng", () => D.denDa(), 2 * 16, 0x231820],
  ["đèn đá đổ", () => D.denDa(true), 3 * 16, 0x231820],
  ["sen nở", () => D.senHa(1), 0, 0x1c3a34],
  ["sen nụ và gương", () => D.senHa(2), 0, 0x1c3a34],
  ["lá sen", () => D.senHa(3), 0, 0x1c3a34],
];

describe("đồ Cổ Miếu Hoang và Hồ Sen (mục 131)", () => {
  it.each(DS)(
    "%s: một mảng liền, không bị khung cắt, vẽ lại ra đúng hình cũ",
    (_t, ve, chan, vien) => {
      const t = ve();
      expect(mang(t)).toBe(1);
      const cat: string[] = [];
      const day: number[] = [];
      for (let y = 0; y < t.h; y++)
        for (let x = 0; x < t.w; x++) {
          if (!t.dac(x, y)) continue;
          // chạm mép khung thì chỉ được là nét viền: thấy màu ruột nghĩa là hình bị cắt
          const mep = x === 0 || y === 0 || x === t.w - 1 || y === t.h - 1;
          if (mep && t.mau(x, y) !== vien) cat.push(`${x},${y}`);
          if (y >= t.h - 5) day.push(x);
        }
      expect(cat).toEqual([]);
      expect(day.length).toBeGreaterThan(0);
      if (chan) expect(Math.max(...day) - Math.min(...day) + 1).toBeLessThanOrEqual(chan);
      expect(chu(ve())).toBe(chu(t));
    },
  );

  it("điện đổ: nửa trái còn mái cao, nửa phải sạt thấp hẳn", () => {
    const t: Hinh = D.mieuDo();
    const dinh = (x: number) => {
      for (let y = 0; y < t.h; y++) if (t.dac(x, y)) return t.h - y;
      return 0;
    };
    const tb = (a: number, b: number) => {
      let s = 0;
      for (let x = a; x < b; x++) s += dinh(x);
      return s / (b - a);
    };
    const [trai, phai] = [tb(30, 70), tb(t.w / 2 + 24, t.w / 2 + 42)];
    expect(trai).toBeGreaterThan(70);
    expect(phai).toBeLessThan(trai * 0.55);
  });

  it("ba kiểu sen dùng chung khóm lá, chỉ khác phần hoa", () => {
    const [a, b, la]: Hinh[] = [1, 2, 3].map((k) => D.senHa(k));
    expect(new Set([a, b, la].map((t) => chu(t!))).size).toBe(3);
    for (const t of [a!, b!])
      for (let y = 0; y < la!.h; y++)
        for (let x = 0; x < la!.w; x++) if (la!.dac(x, y)) expect(t.dac(x, y), `${x},${y}`).toBe(true); // prettier-ignore
  });
});
