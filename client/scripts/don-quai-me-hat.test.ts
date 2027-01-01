// Đòn riêng của quái Mê Hạt Hoang (mục 139.3, MẪU): đạn vừa bán kính trúng của máy chủ, đủ nhịp mạnh rồi tan, đạn bay khép vòng, thẻ duyệt khớp bộ sinh.
import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { BOLT_RADIUS } from "../../server/src/systems/bolt";
import { parseManifest } from "../../tools/duyet-do-hoa/tu-lam.mjs";
import { decodePNG } from "./avatar/surface.mjs";
import { dungThe } from "./ghep-don-me-hat.mjs";
import { LOAI_XUONG_RIENG } from "./quai-khung/loai-xuong-rieng.mjs";
import { DON_ME_HAT, veDon } from "./vat-the/don-quai-me-hat.mjs";

const BO = Object.entries(DON_ME_HAT as Record<string, any>);
const DOAN = BO.flatMap(([ma, b]) => b.phan.map((p: any) => [`${ma} ${p.ten}`, p] as const));
/** Điểm có màu `[x, y, alpha]` tính từ neo. */
const diem = (p: any, k: number) => {
  const { data } = veDon(p, k);
  const ra: number[][] = [];
  for (let i = 0; i < p.w * p.h; i++)
    if (data[i * 4 + 3]! > 0)
      ra.push([(i % p.w) + 0.5 - p.neo[0], Math.floor(i / p.w) + 0.5 - p.neo[1], data[i * 4 + 3]!]);
  return ra;
};
const luong = (p: any, k: number) => diem(p, k).reduce((a, d) => a + d[2]!, 0);

describe("đòn riêng quái Mê Hạt Hoang", () => {
  it("mỗi bộ thuộc một loài có hình, đủ phụt, bay, trúng", () => {
    for (const [ma, b] of BO) {
      expect(LOAI_XUONG_RIENG, ma).toHaveProperty(b.loai);
      expect(
        b.phan.map((p: any) => p.kieu),
        ma,
      ).toEqual(["phut", "dan", "trung"]);
    }
  });

  it("phần đặc phía trước đầu đạn không quá bán kính trúng cộng 2 px viền", () => {
    for (const [ten, p] of DOAN.filter(([, e]) => e.kieu === "dan"))
      for (let k = 0; k < p.khung; k++)
        for (const [x] of diem(p, k).filter((d) => d[2]! > 200))
          expect(x!, `${ten} ${k}`).toBeLessThanOrEqual(BOLT_RADIUS + 2);
  });

  it("không điểm đặc nào bị cắt ở mép ô", () => {
    for (const [ten, p] of DOAN)
      for (let k = 0; k < p.khung; k++)
        for (const [x, y, a] of diem(p, k)) {
          const [u, v] = [x! + p.neo[0], y! + p.neo[1]];
          if (a! > 127) expect(u > 1 && v > 1 && u < p.w - 1 && v < p.h - 1, `${ten} ${k}: ${u},${v}`).toBe(true); // prettier-ignore
        }
  });

  it("khung nào cũng khác nhau; đòn một lần mạnh ở giữa rồi tan, đạn bay giữ đều và khép vòng", () => {
    for (const [ten, p] of DOAN) {
      const anh = Array.from({ length: p.khung }, (_, k) => veDon(p, k).data.join());
      expect(new Set(anh).size, ten).toBe(p.khung);
      const m = Array.from({ length: p.khung }, (_, k) => luong(p, k));
      const dinh = Math.max(...m);
      if (p.lap) {
        expect(Math.min(...m) / dinh, ten).toBeGreaterThan(0.75);
        // khung sau khung cuối là khung đầu, lệch không quá bước giữa hai khung liền nhau
        const lech = (a: number, b: number) => {
          const [u, v] = [veDon(p, a).data, veDon(p, b).data];
          return u.reduce((s: number, e: number, i: number) => s + Math.abs(e - v[i]!), 0);
        };
        const giua = Array.from({ length: p.khung - 1 }, (_, k) => lech(k, k + 1));
        expect(lech(p.khung - 1, 0), ten).toBeLessThan(Math.max(...giua) * 1.25);
      } else {
        expect(m.indexOf(dinh), ten).toBeGreaterThan(0);
        expect(m.at(-1)! / dinh, ten).toBeLessThan(0.35);
      }
    }
  });

  it("thẻ duyệt trong repo khớp bộ sinh và trang duyệt nhận", () => {
    const thu = path.resolve(import.meta.dirname, "../../docs/art/tu-lam");
    const mf = JSON.parse(fs.readFileSync(path.join(thu, "manifest.json"), "utf8"));
    for (const [ma, { png, muc }] of Object.entries(dungThe() as Record<string, any>)) {
      expect(mf.ma[ma], ma).toEqual(muc);
      // so cỡ, không so từng byte: cảnh mượn tu sĩ trong atlas, đổi hình tu sĩ không được làm đỏ ca này
      const [cu, moi] = [decodePNG(fs.readFileSync(path.join(thu, ma, "U.png"))), decodePNG(png)];
      expect([cu.w, cu.h], ma).toEqual([moi.w, moi.h]);
      expect((parseManifest({ phien_ban: 1, ma: { [ma]: muc } }) as { loi: string[] }).loi).toEqual(
        [],
      );
      expect(muc.phuong_an[0].chu_thich).toContain("chưa nối vào game");
    }
  });
});
