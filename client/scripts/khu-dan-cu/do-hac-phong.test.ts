import { describe, expect, it } from "vitest";
import { MUC } from "../ky-canh/do-tran.mjs";
// @ts-expect-error mô-đun .mjs không có khai báo kiểu
import * as D from "./do-hac-phong.mjs";
import { chu, mang, type Hinh } from "./kiem-hinh";

const nhieu = (ten: string, ve: (h: number) => Hinh, n: number): [string, () => Hinh][] =>
  Array.from({ length: n }, (_, i) => [`${ten} ${i + 1}`, () => ve(i + 1)]);
const DS: [string, () => Hinh][] = [
  ...nhieu("kiếm cắm", D.kiemCam, 4),
  ["cự kiếm", D.cuKiem],
  ...nhieu("cờ trận", D.coTran, 2),
  ["mộ kiếm", D.moKiem],
  ...[2, 3, 4].flatMap((r) => nhieu(`vách gió rộng ${r} dáng`, (h) => D.vachGio(r, h), 4)),
  ...nhieu("đá hú", D.daHu, 2),
  ...nhieu("phong linh", D.phongLinh, 2),
  ...nhieu("lau sậy", D.lauSay, 4),
  ["ổ mãng", D.oMang],
  ["da lột", D.daLot],
  ["xương mãng", D.xuongMang],
  ["tùng cổ", D.tungCo],
  ...nhieu("tùng đổ", D.tungDo, 2),
  ...nhieu("trụ đá", D.truDa, 3),
  ["đá chồng", D.daChong],
  ["cửa đá", D.cuaDa],
];

describe("đồ cảnh Hắc Phong Cốc mở rộng (KC-58)", () => {
  it.each(DS)(
    "%s: một mảng liền, không bị khung cắt, chân sát đáy, vẽ lại ra đúng hình cũ",
    (_ten, ve) => {
      const t = ve();
      expect(mang(t)).toBe(1);
      // chạm mép khung thì chỉ được là nét viền: thấy màu ruột nghĩa là hình bị cắt
      const cat: string[] = [];
      for (let y = 0; y < t.h; y++)
        for (let x = 0; x < t.w; x++)
          if (x === 0 || y === 0 || x === t.w - 1 || y === t.h - 1)
            if (t.dac(x, y) && t.mau(x, y) !== MUC) cat.push(`${x},${y}`);
      expect(cat).toEqual([]);
      const day = Array.from({ length: t.w * 4 }, (_, i) => t.dac(i % t.w, t.h - 1 - Math.floor(i / t.w))); // prettier-ignore
      expect(day).toContain(true);
      expect(chu(ve())).toBe(chu(t));
    },
  );

  it("các dáng của cùng một loài khác nhau", () => {
    expect(new Set(DS.map(([, ve]) => chu(ve()))).size).toBe(DS.length);
  });

  it("cửa đá: lòng 3 ô trống từ mặt đất tới quá đầu người", () => {
    const t: Hinh = D.cuaDa();
    const vuong: string[] = [];
    for (let y = t.h - 30; y < t.h; y++)
      for (let x = t.w / 2 - 24; x < t.w / 2 + 24; x++) if (t.dac(x, y)) vuong.push(`${x},${y}`);
    expect(vuong).toEqual([]);
  });

  it.each([2, 4])("sườn khe: khúc giữa dáng %i nối khít hai đầu và lặp lại được", (so) => {
    const [dau, giua, cuoi]: Hinh[] = [1, so, 3].map((k) => D.vachKhe(k));
    const hang = (t: Hinh, y: number) => Array.from({ length: t.w }, (_, x) => (t.dac(x, y) ? t.mau(x, y) : -1)); // prettier-ignore
    const lech = (a: number[], b: number[]) => a.filter((m, i) => m !== b[i]).length;
    const g = giua!;
    expect([dau, g, cuoi].map((t) => mang(t!))).toEqual([1, 1, 1]);
    expect([g.h, cuoi!.h]).toEqual([D.KHUC_KHE * 16, D.KHUC_KHE * 16]);
    // hàng cuối khúc đầu và hàng cuối khúc giữa cùng pha nên giống nhau: khúc giữa đặt sau khúc nào cũng khít
    expect(lech(hang(dau!, dau!.h - 1), hang(g, g.h - 1))).toBeLessThanOrEqual(6);
    for (let y = 0; y < g.h; y++) expect(hang(g, y).filter((m) => m >= 0).length, `hàng ${y}`).toBeGreaterThan(104); // prettier-ignore
  });

  it("vách gió: rộng đúng số ô (lấn mỗi bên không quá 4 điểm), đỉnh nhô chưa tới hai ô trên khối chặn", () => {
    for (const r of [2, 3, 4]) {
      const t: Hinh = D.vachGio(r, 1);
      expect(t.w - r * 16).toBeLessThanOrEqual(8);
      expect(t.h).toBeLessThan((D.SAU_GIO + 2) * 16);
    }
  });
});
