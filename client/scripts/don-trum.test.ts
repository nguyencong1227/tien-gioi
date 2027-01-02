// Đòn đánh thường của trùm (#3809, MẪU): hình không vượt tầm đánh của trùm nào dùng nó (mục 128), không xén mép, đủ nhịp mạnh rồi tan, nhẹ.
import { describe, expect, it } from "vitest";
import { BOSSES, MONSTER_BY_ID, PLAYER_RADIUS } from "@tien-gioi/shared";
import { DON_TRUM, veDonTrum } from "./vat-the/don-trum.mjs";

const DOAN = Object.entries(DON_TRUM as Record<string, any>).flatMap(([ma, b]) =>
  [...new Set(Object.values(b.trum) as string[])].map(
    (mau) => [`${ma} ${mau}`, b.phan[0], mau] as const,
  ),
);
/** Điểm có màu `[x, y, alpha]` tính từ neo. */
const diem = (p: any, k: number, mau: string) => {
  const { data } = veDonTrum(p, k, mau);
  const ra: number[][] = [];
  for (let i = 0; i < p.w * p.h; i++)
    if (data[i * 4 + 3]! > 0)
      ra.push([(i % p.w) + 0.5 - p.neo[0], Math.floor(i / p.w) + 0.5 - p.neo[1], data[i * 4 + 3]!]);
  return ra;
};

describe("đòn đánh thường của trùm (mẫu)", () => {
  it("chỉ gắn cho trùm có bộ chiêu, và `tam` không quá tầm của trùm tay ngắn nhất", () => {
    for (const [ma, b] of Object.entries(DON_TRUM as Record<string, any>))
      for (const id of Object.keys(b.trum)) {
        expect(
          BOSSES.some((d) => d.kind === id),
          `${ma} ${id}`,
        ).toBe(true);
        expect(b.phan[0].tam, `${ma} ${id}`).toBeLessThanOrEqual(
          MONSTER_BY_ID[id]!.attackRange + PLAYER_RADIUS,
        );
      }
  });

  it("không điểm nào vượt tầm đánh; đòn trên đất thì vùng nước nằm trọn trong tầm ở mọi hướng", () => {
    for (const [ten, p, mau] of DOAN)
      for (let k = 0; k < p.khung; k++)
        for (const [x, y] of diem(p, k, mau))
          if (p.kieu === "gan") expect(x!, `${ten} ${k}`).toBeLessThanOrEqual(p.tam);
          else {
            expect(p.cach + x!, `${ten} ${k}`).toBeLessThanOrEqual(p.tam);
            // đánh xuống dưới: mép nước phía xa trùm cũng không quá tầm
            expect(p.cach + y!, `${ten} ${k}`).toBeLessThanOrEqual(p.tam);
          }
  });

  it("không điểm nào chạm mép ô", () => {
    for (const [ten, p, mau] of DOAN)
      for (let k = 0; k < p.khung; k++)
        for (const [x, y] of diem(p, k, mau)) {
          const [u, v] = [x! + p.neo[0], y! + p.neo[1]];
          expect(u > 1 && v > 1 && u < p.w - 1 && v < p.h - 1, `${ten} ${k}: ${u},${v}`).toBe(true);
        }
  });

  it("khung nào cũng khác nhau, đỉnh ở nửa đầu rồi tan; bậc Thấp còn khung đậm nhất", () => {
    for (const [ten, p, mau] of DOAN) {
      const anh = Array.from({ length: p.khung }, (_, k) => veDonTrum(p, k, mau).data.join());
      expect(new Set(anh).size, ten).toBe(p.khung);
      const m = Array.from({ length: p.khung }, (_, k) =>
        diem(p, k, mau).reduce((a, d) => a + d[2]!, 0),
      );
      const dinh = Math.max(...m);
      expect(m.indexOf(dinh), ten).toBeGreaterThan(0);
      expect(m.indexOf(dinh), ten).toBeLessThan(p.khung / 2);
      expect(m.at(-1)! / dinh, ten).toBeLessThan(0.1);
      expect(Math.max(...p.thap.map((k: number) => m[k]!)) / dinh, ten).toBeGreaterThan(0.8);
    }
  });

  it("không che người quá lâu: thân người khuất quá nửa trong nhiều nhất ba khung", () => {
    for (const [ten, p, mau] of DOAN) {
      // tâm thân người so với neo: đòn trên đất neo ở chân người, đòn quay thì người đứng cách trùm 42 px
      const [tx, ty] = p.kieu === "dat" ? [2, -17] : [42, 0];
      const che = Array.from(
        { length: p.khung },
        (_, k) =>
          diem(p, k, mau).filter(
            ([x, y, a]) => Math.abs(x! - tx) < 8 && Math.abs(y! - ty) < 15 && a! > 160,
          ).length /
          (16 * 30),
      );
      expect(
        che.filter((c) => c > 0.5).length,
        `${ten}: ${che.map((c) => c.toFixed(2))}`,
      ).toBeLessThanOrEqual(3);
    }
  });

  it("nhẹ: mỗi màu dưới 0,3 MB bộ nhớ hình, bậc Thấp dưới 120 KB", () => {
    for (const [ten, p] of DOAN) {
      expect(p.w * p.h * 4 * p.khung, ten).toBeLessThan(0.3 * 1024 * 1024);
      expect(p.w * p.h * 4 * p.thap.length, ten).toBeLessThan(120 * 1024);
    }
  });
});
