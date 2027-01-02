/** Vách đá phủ cỏ (#3989, KC-72): hình gọn trong khung, chỉ phủ ô đá, chừa đồ cảnh. */
import { T } from "@tien-gioi/shared";
import { describe, expect, it } from "vitest";
import * as P from "./phac-lac-ha-rong";
// @ts-expect-error mô-đun .mjs không có khai báo kiểu
import { VACH, vachDa } from "./vach-da.mjs";

type Hinh = { w: number; h: number; alpha(x: number, y: number): number; data: Uint8Array };
const MAU = Object.keys(VACH as object).flatMap((v) =>
  [2, 3, 4].flatMap((r) => [1, 2, 3].map((h) => [v, r, h] as const)),
);
const ve = (v: string, rong: number, hat: number) => (vachDa(v, rong, hat) as { s: Hinh }).s;

describe("mảnh vách đá phủ cỏ", () => {
  it.each(MAU)("%s rộng %i hạt %i: là một mảng liền, không bị khung cắt, hai góc trên bo", (v, rong, hat) => {
    const s = ve(v, rong, hat);
    expect([s.w, s.h <= 64]).toEqual([rong * 16 + 6, true]);
    const dac = new Set<number>();
    for (let y = 0; y < s.h; y++) for (let x = 0; x < s.w; x++) if (s.alpha(x, y)) dac.add(y * s.w + x); // prettier-ignore
    expect(Math.max(...dac)).toBeGreaterThan((s.h - 5) * s.w);
    const da = new Set([dac.values().next().value!]);
    for (const k of da) for (const m of [k + 1, k - 1, k + s.w, k - s.w]) if (dac.has(m)) da.add(m); // prettier-ignore
    expect(da.size).toBe(dac.size);
    const dinh = (x: number) => {
      let y = 0;
      while (!s.alpha(x, y)) y++;
      return y;
    };
    // góc thấp hơn chỗ cao nhất gần nó; khối đầu mảnh có thể chỉ rộng 9 điểm
    const gan = [3, 4, 5, 6, 7];
    expect(dinh(2)).toBeGreaterThan(Math.min(...gan.map((a) => dinh(a))));
    expect(dinh(s.w - 3)).toBeGreaterThan(Math.min(...gan.map((a) => dinh(s.w - 1 - a))));
  }); // prettier-ignore
  it("tất định, mỗi cỡ và hạt một dáng", () => {
    const khoa = MAU.map(([v, r, h]) => `${v}:${r}:${Buffer.from(ve(v, r, h).data).toString("base64")}`); // prettier-ignore
    expect(new Set(khoa).size).toBe(MAU.length);
    expect(ve("lac_ha", 3, 2).data).toEqual(ve("lac_ha", 3, 2).data);
  });
});

it("Lạc Hà: vách chỉ phủ ô đá có sẵn, không đè nhau, không đè chân đồ cảnh", () => {
  const g = P.luoi();
  const chan = new Set<number>();
  for (const [x, y, w, h] of P.CHAN)
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) chan.add((y + j) * P.W + x + i);
  const phu = new Set<number>();
  const ds = P.vachLacHa();
  expect(ds.length).toBeGreaterThan(60);
  for (const [, cx, y, w] of ds)
    for (let j = 1; j <= 3; j++)
      for (let i = 0; i < w!; i++) {
        const k = (y - j) * P.W + cx - w! / 2 + i;
        expect([g[k], chan.has(k), phu.has(k)], `${cx},${y}`).toEqual([T.Rock, false, false]);
        phu.add(k);
      }
});
