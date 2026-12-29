// Trùm (#3434) và quái thường (#3440) Hàn Giao Lĩnh. Trùm đã vào `QUAI_KHUNG`; quái thường thì chưa nên `client/src/quai-khung.test.ts` không soi tới, ca này giữ cùng điều kiện khung.
import { describe, expect, it } from "vitest";

interface Mat {
  w: number;
  h: number;
  data: Uint8Array;
  alpha(x: number, y: number): number;
}
interface Loai {
  w: number;
  h: number;
  rieng: string;
  chu_thich: string;
  soDo: { dat: number; saiDi: number; saiChay: number; truDi: number; truChay: number };
  xuong(id: string, k: number): { chan: { ban: [number, number]; cham: boolean }[] };
  ve(id: string, k: number): Mat;
}
// nạp qua biến: tệp `.mjs` không có khai báo kiểu
const nap = async (p: string) =>
  (await import(/* @vite-ignore */ new URL(p, import.meta.url).href)) as Record<string, unknown>;
const { DONG_TAC } = (await nap("./dong-tac.mjs")) as unknown as {
  DONG_TAC: { id: string; khung: number; lap: boolean }[];
};
const { TRUM_HAN_GIAO, QUAI_HAN_GIAO } = (await nap("./mau-han-giao.mjs")) as unknown as {
  TRUM_HAN_GIAO: Record<string, Loai>;
  QUAI_HAN_GIAO: Record<string, Loai>;
};
const { QUAI_KHUNG } = (await nap("./gen-quai.mjs")) as unknown as {
  QUAI_KHUNG: Record<string, unknown>;
};
const chuoi = (f: Mat) => Buffer.from(f.data).toString("base64");

describe.each(Object.entries({ ...TRUM_HAN_GIAO, ...QUAI_HAN_GIAO }))(
  "Hàn Giao Lĩnh: %s",
  (ten, v) => {
    const khung = DONG_TAC.map((d) => ({
      d,
      f: Array.from({ length: d.khung }, (_, k) => v.ve(d.id, k)),
    }));

    it("trùm đã vào danh sách quái của game với id theo tên tệp, quái thường thì chưa", () => {
      if (ten in TRUM_HAN_GIAO) expect(QUAI_KHUNG[ten.replaceAll("-", "_")]).toBe(v);
      else expect(Object.values(QUAI_KHUNG)).not.toContain(v);
      expect(v.rieng.length).toBeLessThanOrEqual(24);
      expect(v.chu_thich.length).toBeLessThanOrEqual(200);
    });

    it("đúng cỡ, không cụt ở mép, không lún dưới đất", () => {
      for (const { d, f } of khung)
        f.forEach((m, k) => {
          expect([m.w, m.h]).toEqual([v.w, v.h]);
          let [mep, lun] = [0, 0];
          for (let y = 0; y < m.h; y++)
            for (let x = 0; x < m.w; x++) {
              if (m.alpha(x, y) !== 255) continue;
              if (x === 0 || x === m.w - 1 || y === 0) mep++;
              if (y > v.soDo.dat + 2) lun++;
            }
          expect([mep, lun], `${d.id}-${k}: điểm ở mép, điểm dưới đất`).toEqual([0, 0]);
        });
    });

    it("không khung nào lặp; động tác lặp thì khép kín", () => {
      for (const { d, f } of khung) {
        expect(new Set(f.map(chuoi)).size, d.id).toBe(d.khung);
        if (d.lap) expect(chuoi(v.ve(d.id, d.khung)), d.id).toBe(chuoi(f[0]!));
      }
    });

    it("chân không trượt khi đi và chạy", () => {
      for (const [id, n, tru, sai] of [
        ["di", 8, v.soDo.truDi, v.soDo.saiDi],
        ["chay", 6, v.soDo.truChay, v.soDo.saiChay],
      ] as const) {
        let dem = 0;
        for (let k = 0; k < n; k++) {
          const [a, b] = [v.xuong(id, k).chan, v.xuong(id, k + 1).chan];
          a.forEach((c, i) => {
            if (!c.cham || !b[i]!.cham) return;
            dem++;
            expect(b[i]!.ban[0] - c.ban[0], `${id}-${k} chân ${i}`).toBeCloseTo(
              -sai / (n * tru),
              6,
            );
          });
        }
        expect(dem, id).toBeGreaterThanOrEqual(4);
      }
    });

    it("chết: khung đầu còn đứng, khung cuối nằm hẳn mà hình không tụt mất", () => {
      const dinh = (m: Mat) => {
        for (let i = 3; i < m.data.length; i += 4)
          if (m.data[i] === 255) return Math.floor(i / 4 / m.w);
        return m.h;
      };
      const dac = (m: Mat) => m.data.filter((a, i) => i % 4 === 3 && a === 255).length;
      expect(dinh(v.ve("chet", 0))).toBeLessThan(v.h * 0.3);
      expect(dinh(v.ve("chet", 5))).toBeGreaterThan(v.h * 0.5);
      expect(dac(v.ve("chet", 5))).toBeGreaterThan(dac(v.ve("tho", 0)) * 0.55);
    });
  },
);
