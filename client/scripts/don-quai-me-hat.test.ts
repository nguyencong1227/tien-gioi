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
  it("mỗi bộ thuộc một loài có hình, đủ phụt, bay, trúng; đánh gần thì một đoạn mọc từ đất", () => {
    for (const [ma, b] of BO) {
      expect(LOAI_XUONG_RIENG, ma).toHaveProperty(b.loai);
      expect(
        b.phan.map((p: any) => p.kieu),
        ma,
      ).toEqual(ma.startsWith("DQ-") ? ["phut", "dan", "trung"] : ["dat"]);
    }
  });

  it("phần đặc phía trước đầu đạn không quá bán kính trúng cộng 2 px viền", () => {
    for (const [ten, p] of DOAN.filter(([, e]) => e.kieu === "dan"))
      for (let k = 0; k < p.khung; k++)
        for (const [x] of diem(p, k).filter((d) => d[2]! > 200))
          expect(x!, `${ten} ${k}`).toBeLessThanOrEqual(BOLT_RADIUS + 2);
  });

  it("đòn gần: vùng dưới đất nằm trọn trong tầm đánh, tâm hình đứng giữa vùng", () => {
    const gan = DOAN.filter(([, e]) => e.kieu === "dat");
    expect(gan.length).toBe(2);
    for (const [ten, p] of gan) {
      expect(p.cach + p.R, ten).toBeLessThanOrEqual(p.tam);
      for (let k = 0; k < p.khung; k++) {
        // phần đặc dưới tâm là hình nằm trên đất: bề ngang không quá bán kính vùng cộng vết nứt
        const dat = diem(p, k).filter(([, y, a]) => y! > 1 && a! > 120);
        for (const [x] of dat) expect(Math.abs(x!), `${ten} ${k}`).toBeLessThanOrEqual(p.R * 1.25);
      }
    }
  });

  it("đòn gần: người bị đánh chỉ khuất quá nửa thân trong nhiều nhất ba khung", () => {
    for (const [ten, p] of DOAN.filter(([, e]) => e.kieu === "dat")) {
      // thân người 16 x 30 px, chân ở tâm hình
      const che = Array.from(
        { length: p.khung },
        (_, k) =>
          diem(p, k).filter(([x, y, a]) => Math.abs(x!) < 8 && y! < 0 && y! > -30 && a! > 160)
            .length / 480,
      );
      const so = che.map((c) => Math.round(c * 100)).join(" ");
      expect(che.filter((c) => c > 0.5).length, `${ten}: ${so}`).toBeLessThanOrEqual(3);
    }
  });

  it("không điểm nào chạm mép ô, kể cả hơi mờ", () => {
    for (const [ten, p] of DOAN)
      for (let k = 0; k < p.khung; k++)
        for (const [x, y] of diem(p, k)) {
          const [u, v] = [x! + p.neo[0], y! + p.neo[1]];
          expect(u > 1 && v > 1 && u < p.w - 1 && v < p.h - 1, `${ten} ${k}: ${u},${v}`).toBe(true);
        }
  });

  it("nổi trên nền cát: gần như không điểm đặc nào sáng mà ngả vàng cam như cát", () => {
    for (const [ten, p] of DOAN) {
      let [dac, cat] = [0, 0];
      for (let k = 0; k < p.khung; k++) {
        const { data } = veDon(p, k);
        for (let i = 0; i < data.length; i += 4) {
          if (data[i + 3]! < 200) continue;
          const [r, g, b] = [data[i]!, data[i + 1]!, data[i + 2]!];
          dac++;
          if (r >= 150 && r > g + 4 && g > b) cat++;
        }
      }
      expect(cat / dac, ten).toBeLessThan(0.03); // chừa vài hòn đất văng lên lúc trúng
    }
  });

  it("nhẹ: mỗi bộ dưới 0,3 MB bộ nhớ hình, bản bậc Thấp dưới 96 KB", () => {
    for (const [ma, b] of BO) {
      const nang = (so: (p: any) => number) =>
        b.phan.reduce((t: number, p: any) => t + p.w * p.h * 4 * so(p), 0);
      expect(
        nang((p) => p.khung),
        ma,
      ).toBeLessThan(0.3 * 1024 * 1024);
      expect(
        nang((p) => p.thap.length),
        ma,
      ).toBeLessThan(96 * 1024);
    }
  });

  it("bậc Thấp: khung giữ lại có thật, xếp tăng, còn khung đậm nhất; đòn một lần thì khung cuối đã nhạt", () => {
    for (const [ten, p] of DOAN) {
      expect(p.thap.length, ten).toBeGreaterThanOrEqual(2);
      expect(p.thap.length, ten).toBeLessThanOrEqual(4);
      expect(
        [...new Set(p.thap as number[])].sort((a, b) => a - b),
        ten,
      ).toEqual(p.thap);
      expect(p.thap.every((k: number) => Number.isInteger(k) && k >= 0 && k < p.khung), ten).toBe(true); // prettier-ignore
      const m = Array.from({ length: p.khung }, (_, k) => luong(p, k));
      const dinh = Math.max(...m);
      expect(Math.max(...p.thap.map((k: number) => m[k]!)) / dinh, ten).toBeGreaterThan(0.8);
      if (!p.lap) expect(m[p.thap.at(-1)]! / dinh, ten).toBeLessThan(0.6);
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
        // vẽ tiếp khung ngay sau khung cuối phải ra lại khung đầu (chừa sai số làm tròn)
        const [dau, sau] = [veDon(p, 0).data, veDon(p, p.khung).data];
        const lech = dau.reduce(
          (n: number, e: number, i: number) => n + +(Math.abs(e - sau[i]!) > 8),
          0,
        );
        expect(lech, ten).toBeLessThan(12);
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
