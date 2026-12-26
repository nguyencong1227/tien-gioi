import { describe, expect, it } from "vitest";
import { KIEU } from "./kieu.mjs";
import { O } from "./nha.mjs";
import { cong, truGoc, tuongDoc, tuongNgang } from "./tuong.mjs";

type Hinh = {
  w: number;
  h: number;
  dac(x: number, y: number): boolean;
  mau(x: number, y: number): number;
};
const vung = Object.entries(KIEU).map(([id, K]) => ({ id, K }));
const cot = (t: Hinh, x: number) => Array.from({ length: t.h }, (_, y) => t.mau(x, y)).join();

describe("tường và cổng ghép (mục 114)", () => {
  it.each(vung)("$id: tường đúng bội số ô, kín, ghép dài ngắn đều khớp", ({ K }) => {
    const a = tuongNgang(K, 1).hinh as Hinh;
    const b = tuongNgang(K, 4).hinh as Hinh;
    expect([a.w, b.w]).toEqual([O, 4 * O]);
    const hoa = (t: Hinh) => {
      let n = 0;
      for (let y = 0; y < t.h; y++) for (let x = 0; x < t.w; x++) if (!t.dac(x, y)) n++;
      return n;
    };
    expect([hoa(a), hoa(b)]).toEqual([0, 0]);
    // sống ngói và chân đá lặp đúng một ô: ghép hai đoạn không lệch vân
    for (let x = 0; x < O; x++)
      for (let y = 0; y < 15; y++) if (b.mau(x, y) !== b.mau(x + O, y)) throw new Error(`lệch ở ${x},${y}`); // prettier-ignore
    const d = tuongDoc(K, 3).hinh as Hinh;
    expect([d.w, d.h, hoa(d)]).toEqual([O, 3 * O, 0]);
    expect(cot(a, 0)).toBe(cot(b, 0));
  });

  it.each(vung)("$id: lòng cổng trống đủ số ô, cao hơn đầu người", ({ K }) => {
    for (const long of [3, 4]) {
      const c = cong(K, { long });
      const t = c.hinh as Hinh;
      expect(c.long).toBe(long);
      const nua = (long * O) / 2;
      const chan = c.neo[1]! - 1;
      const cham: string[] = [];
      // người cao 20 điểm, đứng cách mép lòng cổng 4 điểm (nửa thân)
      for (let y = chan - 20; y <= chan; y++)
        for (let x = c.neo[0]! - nua + 4; x < c.neo[0]! + nua - 4; x++)
          if (t.dac(x, y)) cham.push(`${x},${y}`);
      expect(cham).toEqual([]);
      // hai chân cổng nối sát tường bên cạnh
      const mep = nua + c.chan[0]! * O;
      for (const x of [c.neo[0]! - mep, c.neo[0]! + mep - 1])
        expect(t.dac(x, chan - 14)).toBe(true);
    }
  });

  it.each(vung)("$id: trụ góc và cổng không bị cắt ở mép khung", ({ K }) => {
    for (const m of [truGoc(K), truGoc(K, { lau: true }), truGoc(K, { co: 3 }), cong(K)]) {
      const t = m.hinh as Hinh;
      let cat = 0;
      for (let x = 0; x < t.w; x++) if (t.dac(x, 0)) cat++;
      for (let y = 0; y < t.h; y++) if (t.dac(0, y) || t.dac(t.w - 1, y)) cat++;
      expect(cat).toBe(0);
    }
  });
});
