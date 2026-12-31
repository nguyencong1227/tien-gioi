/** Vách băng Hẻm Băng Vọng (#3426): hình gọn trong khung, một mảng liền, và hẻm đúng là khe hẹp có vách hai bên. */
import { T } from "@tien-gioi/shared";
import { describe, expect, it } from "vitest";
import * as P from "./phac-han-giao-rong";
// @ts-expect-error mô-đun .mjs không có khai báo kiểu
import { SAU, vachBang } from "./vach-bang.mjs";

type Hinh = { w: number; h: number; alpha(x: number, y: number): number; data: Uint8Array };
const ve = (rong: number, hat: number) => (vachBang(rong, hat) as { s: Hinh }).s;
const MAU = [2, 3, 4].flatMap((r) => Array.from({ length: 9 }, (_, h) => [r, h + 1] as const));

describe("mảnh vách băng", () => {
  it("không bị khung cắt, là một mảng liền, chân chạm đáy, đỉnh nhô chưa tới một ô trên khối chặn", () => {
    for (const [rong, hat] of MAU) {
      const s = ve(rong, hat);
      const ten = `rộng ${rong} hạt ${hat}`;
      expect(s.w, ten).toBe(rong * 16 + 4);
      expect(s.h, ten).toBeLessThanOrEqual((SAU + 1) * 16);
      const dac = new Set<number>();
      for (let y = 0; y < s.h; y++) for (let x = 0; x < s.w; x++) if (s.alpha(x, y)) dac.add(y * s.w + x); // prettier-ignore
      for (let x = 0; x < s.w; x++) expect(dac.has(x), `${ten}: chạm mép trên`).toBe(false);
      expect(Math.max(...dac), ten).toBeGreaterThan((s.h - 4) * s.w);
      const da = new Set([dac.values().next().value!]);
      for (const k of da)
        for (const m of [k + 1, k - 1, k + s.w, k - s.w]) if (dac.has(m)) da.add(m);
      expect(da.size / dac.size, ten).toBe(1);
    }
  });

  it("tất định, và chín hạt cho chín dáng khác nhau", () => {
    expect(ve(3, 2).data).toEqual(ve(3, 2).data);
    expect(new Set(MAU.map(([r, h]) => `${r}:${Buffer.from(ve(r, h).data).toString("base64")}`)).size).toBe(MAU.length); // prettier-ignore
  });
});

describe("Hẻm Băng Vọng là khe núi", () => {
  const g = P.luoi();
  /** Số ô đi ngang từ (x, y) tới đá, tối đa 12. */
  const toiDa = (x: number, y: number, h: number) => {
    let n = 0;
    while (n < 12 && g[y * P.W + x + h * n] !== T.Rock) n++;
    return n;
  };
  it("từ cổng xương tới ngã ba, khe rộng không quá 15 ô và có vách cả hai bên ở phần lớn quãng đường", () => {
    // tâm đường theo toạ độ lõi: (-7, -6) -> (-8, -10) -> (-3, -17)
    let [hep, tong] = [0, 0];
    for (let v = -16; v <= -7; v++) {
      const u = v > -10 ? -7.5 : -8 + ((-10 - v) * 5) / 7;
      const [x, y] = [Math.round(u) + P.OX, v + P.OY];
      const [a, b] = [toiDa(x, y, -1), toiDa(x, y, 1)];
      tong++;
      if (a < 12 && b < 12 && a + b <= 16) hep++;
    }
    expect(hep / tong).toBeGreaterThan(0.75);
  });
});
