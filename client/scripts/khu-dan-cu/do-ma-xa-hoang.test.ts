import { describe, expect, it } from "vitest";
import { MUC } from "../ky-canh/do-tran.mjs";
// @ts-expect-error mô-đun .mjs không có khai báo kiểu
import * as D from "./do-ma-xa-hoang.mjs";
import { chu, mang, type Hinh } from "./kiem-hinh";

const nhieu = (ten: string, ve: (h: number) => Hinh, n: number): [string, () => Hinh][] =>
  Array.from({ length: n }, (_, i) => [`${ten} ${i + 1}`, () => ve(i + 1)]);
const DS: [string, () => Hinh][] = [
  ...nhieu("cầu ván", (h) => D.cauVan(4, h), 2),
  ["cầu ván dài", () => D.cauVan(5)],
  ...nhieu("cọc đầm", D.cocDam, 3),
  ...nhieu("ổ trứng", D.oTrung, 2),
  ["xác rắn lột", D.xacLot],
  ["cổng làng", D.congLang],
  ["miếu làng", D.mieuLang],
  ...nhieu("trâu đá", D.trauDa, 2),
  ...nhieu("đồ làng", D.doLang, 3),
  ...nhieu("miếu cháy", D.mieuChay, 3),
  ...nhieu("lư tro", D.luTro, 2),
  ["đầu rắn đá", D.dauRanDa],
  ...nhieu("khúc rắn", D.khucRan, 4),
  ...nhieu("cột rắn", D.cotRan, 2),
  ...nhieu("màn lưới", D.manLuoi, 2),
  ...nhieu("kén tơ", D.kenTo, 3),
  ...nhieu("cây tơ", D.cayTo, 2),
];
describe("đồ cảnh Ma Xà Hoang mở rộng (KC-66)", () => {
  it.each(DS)(
    "%s: liền mảng, không bị khung cắt, chân sát đáy, vẽ lại ra đúng hình cũ",
    (ten, ve) => {
      const t = ve();
      expect(mang(t), ten).toBe(1);
      // chạm mép khung thì chỉ được là nét viền: thấy màu ruột nghĩa là hình bị cắt
      const cat: string[] = [];
      for (let y = 0; y < t.h; y++)
        for (let x = 0; x < t.w; x++)
          if (x === 0 || y === 0 || x === t.w - 1 || y === t.h - 1)
            if (t.dac(x, y) && t.mau(x, y) !== MUC) cat.push(`${x},${y}`);
      expect(cat).toEqual([]);
      const day = Array.from({ length: t.w * 7 }, (_, i) => t.dac(i % t.w, t.h - 1 - Math.floor(i / t.w))); // prettier-ignore
      expect(day).toContain(true);
      expect(chu(ve())).toBe(chu(t));
    },
  );

  it("các dáng khác nhau", () => {
    expect(new Set(DS.map(([, ve]) => chu(ve()))).size).toBe(DS.length);
  });

  it("cổng làng, cằm rắn đá: lòng trống từ mặt đất tới quá đầu người để đi qua", () => {
    for (const [t, o] of [
      [D.congLang(), D.LONG_LANG],
      [D.dauRanDa(), D.LONG_CAM],
    ] as [Hinh, number][]) {
      const vuong: string[] = [];
      for (let y = t.h - 30; y < t.h; y++)
        for (let x = Math.ceil(t.w / 2 - o * 8); x < t.w / 2 + o * 8; x++) if (t.dac(x, y)) vuong.push(`${x},${y}`); // prettier-ignore
      expect(vuong).toEqual([]);
    }
  });

  it("cầu ván: ván phủ từ mép trái tới mép phải, cầu lành không hở; cầu hỏng hở đúng quãng giữa", () => {
    const ho = (t: Hinh) => {
      const ra: number[] = [];
      for (let x = 2; x < t.w - 2; x++) if (!t.dac(x, t.h - 15)) ra.push(x);
      return ra;
    };
    expect(ho(D.cauVan(4, 1))).toEqual([]);
    const h = ho(D.cauVan(4, 2));
    expect(h.length).toBeGreaterThan(4);
    for (const x of h) expect(Math.abs(x - 35)).toBeLessThan(16);
  });
});
