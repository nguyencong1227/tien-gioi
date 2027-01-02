// Ba vật để bay ngoài phi kiếm (mục 147, 148, MẪU): đủ hướng, không cắt mép, người ngồi / đứng đúng mặt vật, thẻ duyệt khớp bộ sinh.
import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { parseManifest } from "../../../tools/duyet-do-hoa/tu-lam.mjs";
// @ts-expect-error mô-đun .mjs không có khai báo kiểu
import { NGU_KIEM } from "./ngu-kiem.mjs";
// @ts-expect-error mô-đun .mjs không có khai báo kiểu
import { dangHac, hinhVat, NGU_VAT, O_VAT, tuTheNguVat } from "./ngu-vat.mjs";
import { decodePNG } from "./surface.mjs";
// @ts-expect-error mô-đun .mjs không có khai báo kiểu
import { daiNV, khungNV, THE_NV } from "./the-ngu-vat.mjs";

const HUONG = ["down", "right", "up", "down_right", "up_right"];
const VAT = Object.keys(NGU_VAT);
const PHA = [0, 1, 2, 3, 4, 5, 6, 7].map((k) => (k / 8) * 2 * Math.PI);
const diem = (s: any) => {
  const ra: [number, number][] = [];
  for (let y = 0; y < s.h; y++) for (let x = 0; x < s.w; x++) if (s.alpha(x, y)) ra.push([x, y]);
  return ra;
};

describe("vật để bay", () => {
  it.each(VAT)("%s: mỗi hướng một hình, không chạm mép ô; khung đang bay khác nhau và khép vòng", (ma) => {
    const anh = HUONG.map((h) => {
      const k = PHA.map((pha) => hinhVat(ma, h, { bay: true, pha }).duoi);
      for (const s of k)
        for (const [x, y] of diem(s))
          if (x < 2 || y < 2 || x > O_VAT - 3 || y > O_VAT - 3) throw new Error(`${ma} ${h} mép ${x},${y}`);
      expect(new Set(k.map((s: any) => s.data.join())).size, h).toBeGreaterThan(4);
      const vong = hinhVat(ma, h, { bay: true, pha: 2 * Math.PI }).duoi;
      const lech = vong.data.reduce((n: number, e: number, i: number) => n + +(e !== k[0].data[i]), 0);
      expect(lech, `${h} khép vòng`).toBeLessThan(24); // sai số làm tròn
      return k[0].data.join();
    });
    // sen tám cánh đối xứng trước sau nên nhìn từ trước và từ sau là một hình
    expect(new Set(anh).size).toBe(ma === "dai_sen" ? HUONG.length - 1 : HUONG.length);
  }); // prettier-ignore

  it("lớp đè lên người: cánh trước của sen luôn có; đầu hạc đè khi bay về phía người xem, không đè khi bay đi; hồ lô không đè", () => {
    const tren = (ma: string, h: string) => diem(hinhVat(ma, h, { bay: true }).tren).length;
    for (const h of HUONG) {
      expect(tren("dai_sen", h), h).toBeGreaterThan(60);
      expect(tren("ho_lo", h), h).toBe(0);
    }
    expect(tren("bach_hac", "down")).toBeGreaterThan(40);
    expect(tren("bach_hac", "up")).toBe(0);
  });

  it("hồ lô nhìn thẳng vẫn ló eo và miệng ra một bên chứ không chỉ là quả tròn", () => {
    const x = diem(hinhVat("ho_lo", "down", { bay: true }).duoi).map((d) => d[0] - O_VAT / 2);
    expect(-Math.min(...x) - Math.max(...x)).toBeGreaterThan(6);
  });

  it("người: cùng số khung với ngự kiếm, không cầm kiếm, lúc ở trên vật thì chân / hông sát mặt vật; vật không lún xuống đất", () => {
    for (const ma of VAT)
      for (const a of ["cat_canh", "dap"])
        for (const h of HUONG)
          for (let f = 0; f < NGU_KIEM[a].khung; f++) {
            const P = tuTheNguVat(ma, a, f, h);
            const ten = `${ma} ${a} ${h} ${f}`;
            expect(P.tayKhong && !P.kiem, ten).toBe(true);
            const v = P.vatBay;
            if (!v || v.tay) continue;
            expect(v.cao, ten).toBeGreaterThanOrEqual(Math.floor(NGU_VAT[ma].day * v.to) - 1);
            const tren = a === "cat_canh" ? f >= 6 : f <= 3;
            if (tren && ma !== "bach_hac") expect(P.doi.cao, ten).toBe(v.cao);
          }
    // vật trườn tới thì người đã bật lên khỏi mặt vật; khung trước đó vật còn ở xa chân
    for (const ma of VAT) {
      const bat = tuTheNguVat(ma, "cat_canh", 4, "right");
      expect(bat.doi.cao, ma).toBeGreaterThan(NGU_VAT[ma].day);
      for (const [a, f] of [["cat_canh", 3], ["dap", 5]] as const)
        expect(tuTheNguVat(ma, a, f, "right").vatBay.toi, ma).toBeGreaterThan(18);
    }
    // cất cánh lên dần, đáp xuống dần
    for (const ma of VAT) {
      const cao = (a: string, f: number) => tuTheNguVat(ma, a, f, "right").vatBay.cao;
      for (let f = 7; f < 11; f++) expect(cao("cat_canh", f), ma).toBeGreaterThanOrEqual(cao("cat_canh", f - 1));
      for (let f = 1; f < 4; f++) expect(cao("dap", f), ma).toBeLessThanOrEqual(cao("dap", f - 1));
    }
  }); // prettier-ignore

  it("hạc xếp cánh lúc nằm, sải hết khi đã lên cao", () => {
    expect([dangHac("cat_canh", 5), dangHac("cat_canh", 11).xep]).toEqual([{ xep: 1, nam: true }, 0]);
    expect([dangHac("dap", 0).xep, dangHac("dap", 5).xep, dangHac("bay", 3)]).toEqual([0, 1, {}]);
    const rong = (them: object) => {
      const x = diem(hinhVat("bach_hac", "down", them).duoi).map((d) => d[0]);
      return Math.max(...x) - Math.min(...x);
    };
    expect(rong({})).toBeGreaterThan(rong({ xep: 1, nam: true }) * 1.6);
  }); // prettier-ignore

  it.each(VAT)("%s: cảnh ghép người và vật không chạm mép ô ở mọi khung", (ma) => {
    for (const [a, n] of [["bay", 8], ["cat_canh", 12], ["dap", 10]] as const)
      for (const h of HUONG)
        for (let f = 0; f < n; f++) {
          const s = khungNV(ma, ["nu", a, h], f);
          for (const [x, y] of diem(s))
            if (s.alpha(x, y) === 255 && (x < 1 || y < 1 || x > s.w - 2 || y > s.h - 2)) throw new Error(`${ma} ${a} ${h} ${f} mép`);
        }
  }); // prettier-ignore

  it("hướng trái là gương của hướng phải", () => {
    const [p, t] = ["right", "left"].map((h) => khungNV("bach_hac", ["nam", "bay", h], 2));
    expect(t.data.join()).toBe(p.flipX().data.join());
  });

  it("thẻ duyệt trong repo khớp bộ sinh và trang duyệt nhận", () => {
    const thu = path.resolve(import.meta.dirname, "../../../docs/art/tu-lam");
    const mf = JSON.parse(fs.readFileSync(path.join(thu, "manifest.json"), "utf8"));
    for (const the of Object.keys(THE_NV)) {
      const muc = mf.ma[the];
      for (const [cu, k] of [[false, muc.phuong_an[0]], [true, muc.hien_tai]] as const) {
        const { out, ...kem } = daiNV(the, cu);
        expect(k, the).toMatchObject(kem);
        const im = decodePNG(fs.readFileSync(path.join(thu, k.anh)));
        expect([im.w, im.h], the).toEqual([out.w, out.h]);
      }
      expect((parseManifest({ phien_ban: 1, ma: { [the]: muc } }) as { loi: string[] }).loi).toEqual([]);
    }
  }); // prettier-ignore
});
