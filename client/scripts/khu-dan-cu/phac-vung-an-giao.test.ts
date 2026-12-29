/** Bản phác vùng ẩn Hàn Giao Lĩnh (#3426): đi được, cửa vực là đường duy nhất lên thất rồng, trạm không có quái, năm khe nứt đặt đúng chỗ. */
import { BLOCKING, T } from "@tien-gioi/shared";
import { describe, expect, it } from "vitest";
import { MUC } from "../ky-canh/do-tran.mjs";
// @ts-expect-error mô-đun .mjs không có khai báo kiểu
import * as G from "./do-giao.mjs";
// @ts-expect-error mô-đun .mjs không có khai báo kiểu
import * as V from "./do-vuc.mjs";
import { chu, mang, type Hinh } from "./kiem-hinh";
import * as N from "./phac-han-giao-rong";
import * as P from "./phac-vung-an-giao";

const g = P.luoi();
const d = P.buoc(g);
const toi = ([x, y]: readonly [number, number], l = d) => l[Math.floor(y) * P.W + Math.floor(x)]!;

describe("bản phác vùng ẩn Hàn Giao Lĩnh", () => {
  it("lối ra, chỗ truyền thừa và mọi ô trống đều đi tới được", () => {
    expect(toi(P.RA)).toBeGreaterThan(0);
    expect(toi(P.THUA)).toBeGreaterThan(30);
    const lac: string[] = [];
    for (let y = 0; y < P.H; y++)
      for (let x = 0; x < P.W; x++) if (!P.chanO(g, x, y) && toi([x, y]) < 0) lac.push(`${x},${y}`);
    expect(lac).toEqual([]);
  });

  it("cửa vực là đường duy nhất lên thất rồng; bờ hồ đi vòng được khi không qua cầu", () => {
    const lap = (y: number) => {
      const c = g.slice();
      for (const x of [23, 24, 25]) c[y * P.W + x] = T.Rock;
      return P.buoc(c);
    };
    expect(toi(P.THUA, lap(18))).toBe(-1);
    expect(toi(P.THUA, lap(30))).toBeGreaterThan(toi(P.THUA));
  });

  it("vùng quái nằm ngoài trạm an toàn, còn từ 60% ô đứng được", () => {
    for (const [ten, [cx, cy], rx, ry] of P.VUNG_QUAI) {
      let [tong, trong] = [0, 0];
      for (let y = Math.ceil(cy - ry); y <= cy + ry; y++)
        for (let x = Math.ceil(cx - rx); x <= cx + rx; x++) {
          if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 > 1) continue;
          tong++;
          if (toi([x, y]) >= 0) trong++;
          expect(Math.hypot(x - P.TRAM[0], y - P.TRAM[1]), ten).toBeGreaterThan(P.TRAM_R + 3);
        }
      expect(trong / tong, ten).toBeGreaterThan(0.6);
    }
  });

  it("chân từng vật (đo trên hình thật) nằm gọn trong ô đã khai chặn", () => {
    const ve = { ...G, ...V } as Record<string, (...p: unknown[]) => Hinh>;
    for (const [ten, [x, y], p, chan] of P.DO) {
      const t = ve[ten]!(...p);
      const khai = new Set(chan.flatMap(([a, , w]) => Array.from({ length: w }, (_, i) => a + i)));
      // chừa 3 điểm mép (nét viền, đế loe)
      for (let i = 0; i < t.w; i++)
        if ([1, 2, 3, 4].some((q) => t.dac(i, t.h - q))) {
          const u = x + (i + 0.5 - t.w / 2) / 16;
          const gan = [u - 3 / 16, u, u + 3 / 16].some((v) => khai.has(Math.floor(v)));
          expect(gan, `${ten} ${x},${y}: ${u.toFixed(2)}`).toBe(true);
        }
      for (const [, b, , h] of chan) expect(b + h, `${ten} ${x},${y}`).toBe(Math.floor(y));
    }
  });

  it("không chỗ đứng nào bị sọ rồng che quá nửa người, không quái nào nấp sau cửa vực", () => {
    // người rộng 1 ô, cao 1,4 ô, chân ở (x, y); vật đứng trước khi chân thấp hơn
    const che = (ten: "soRong" | "cuaVuc", x: number, y: number) => {
      const [, [cx, cy]] = P.DO.find(([t]) => t === ten)!;
      if (cy <= y) return 0;
      const t: Hinh = V[ten]();
      let n = 0;
      for (let b = 0; b < 22; b++)
        for (let a = 0; a < 16; a++) {
          const [p, q] = [Math.floor((x - cx) * 16 + t.w / 2 - 8 + a), Math.floor(t.h - (cy - y) * 16 - 1 - b)]; // prettier-ignore
          if (p >= 0 && q >= 0 && p < t.w && t.dac(p, q)) n++;
        }
      return n / (16 * 22);
    };
    expect(che("cuaVuc", 24.5, 15.5), "phép đo phải thấy ô ngay sau cửa bị che").toBeGreaterThan(0.5); // prettier-ignore
    for (let y = 0; y < 20; y++)
      for (let x = 0; x < P.W; x++) {
        if (toi([x, y]) < 0) continue;
        expect(che("soRong", x + 0.5, y + 0.9), `sọ rồng ${x},${y}`).toBeLessThan(0.5);
        for (const [ten, [cx, cy], rx, ry] of P.VUNG_QUAI)
          if (((x + 0.5 - cx) / rx) ** 2 + ((y + 0.5 - cy) / ry) ** 2 <= 1)
            expect(che("cuaVuc", x + 0.5, y + 0.9), `${ten} ${x},${y}`).toBeLessThan(0.5);
      }
  });

  it("năm khe nứt trên bản đồ ngoài: chỗ đứng đi tới được, cách nhau, xa trại, cổng và sân trùm", () => {
    const m = N.luoi();
    const b = N.buocTuCong(m);
    expect(P.KHE).toHaveLength(5);
    for (const [i, [noi, [x, y]]] of P.KHE.entries()) {
      for (let q = -2; q <= 1; q++)
        for (let p = -1; p <= 1; p++) {
          const k = (y + q) * N.W + Math.floor(x) + p;
          expect(BLOCKING.has(m[k]!), `${noi}: ô ${k % N.W},${y + q} bị chặn`).toBe(false);
          expect(m[k], `${noi}: trên đường đất`).not.toBe(T.Dirt);
        }
      expect(b[(y + 1) * N.W + Math.floor(x)], noi).toBeGreaterThan(0);
      expect(N.TRAI.every(([a, c, w, h]) => x < a - 5 || x > a + w + 5 || y < c - 5 || y > c + h + 5), noi).toBe(true); // prettier-ignore
      expect(Math.hypot(x - N.CONG[0], y - N.CONG[1]), noi).toBeGreaterThan(N.CONG_R + 3);
      for (const [ten, , , , t] of N.VUNG_QUAI)
        if (t) expect(Math.hypot(x - t[0], y - t[1]), `${noi} ${ten}`).toBeGreaterThan(5);
      for (const [ten, [a, c]] of N.DO) expect(Math.hypot(x - a, y - c), `${noi} ${ten}`).toBeGreaterThan(3); // prettier-ignore
      for (const [khac, [a, c]] of P.KHE.slice(i + 1)) expect(Math.hypot(x - a, y - c), `${noi} ${khac}`).toBeGreaterThan(25); // prettier-ignore
    }
  });

  it.each([
    ["khe nứt", V.kheNut],
    ["trụ lửa", V.truLua],
    ["cửa vực", V.cuaVuc],
    ["sọ rồng", V.soRong],
  ] as [string, () => Hinh][])(
    "%s: một mảng, không bị khung cắt, vẽ lại ra đúng hình cũ",
    (_ten, ve) => {
      const t = ve();
      expect(mang(t)).toBe(1);
      const cat: string[] = [];
      for (let y = 0; y < t.h; y++)
      for (let x = 0; x < t.w; x++)
        if ((!x || !y || x === t.w - 1 || y === t.h - 1) && t.dac(x, y) && t.mau(x, y) !== MUC) cat.push(`${x},${y}`); // prettier-ignore
      expect(cat).toEqual([]);
      expect(chu(ve())).toBe(chu(t));
    },
  );

  it("lòng cửa vực rộng đúng ba ô, trống từ đất tới quá đầu người", () => {
    const t: Hinh = V.cuaVuc();
    for (let y = t.h - 40; y < t.h; y++)
      for (let x = t.w / 2 - 23; x < t.w / 2 + 23; x++)
        expect(t.dac(x, y), `${x},${y}`).toBe(false);
  });
});
