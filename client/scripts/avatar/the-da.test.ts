// Bốn tông da mới MDA-01..04 (#2830): khớp bảng client, tách được khỏi mọi tông khác bằng mắt, thẻ đúng đầu ra của mã.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { SKIN_TONES } from "../../src/gfx/avatar/palettes";
// @ts-expect-error công cụ sinh hình viết bằng .mjs, không có kiểu
import { composeFrame, LOOKS, rampOf } from "./compose.mjs";
// @ts-expect-error như trên
import { SIZES } from "./rig.mjs";
// @ts-expect-error như trên
import { DA_CU, DA_MOI, theDa, writeDaAnh, writeDaTuLam } from "./the-da.mjs";

const repo = (rel: string) => fileURLToPath(new URL(`../../../${rel}`, import.meta.url));
const mau = DA_MOI.map((d: { mau: number }) => d.mau) as number[];
const kenh = (c: number) => [(c >> 16) & 255, (c >> 8) & 255, c & 255];
const cach = (a: number, b: number) => Math.hypot(...kenh(a).map((v, i) => v - kenh(b)[i]!));

describe("bốn tông da mới", () => {
  it("bảng client = tám tông cũ (không đổi chỗ) + bốn tông mới ở CUỐI", () => {
    expect([...SKIN_TONES]).toEqual([...DA_CU, ...mau]);
    expect(mau).toHaveLength(4);
  });

  it("mỗi tông mới cách mọi tông khác >= 30 (thang RGB): đặt cạnh nhau là thấy khác", () => {
    for (const c of mau)
      for (const d of SKIN_TONES)
        if (d !== c)
          expect(cach(c, d), `${c.toString(16)} ~ ${d.toString(16)}`).toBeGreaterThanOrEqual(30);
  });

  it("mặt và tay có đúng sắc da mới; tóc, áo không đổi một điểm nào", () => {
    const S = SIZES.S;
    for (const g of ["nam", "nu"]) {
      const cu = composeFrame(S, LOOKS[g], "down", "idle", 0);
      for (const c of mau) {
        const moi = composeFrame(S, { ...LOOKS[g], skin: rampOf(c) }, "down", "idle", 0);
        const [da, daMoi] = [LOOKS[g].skin, rampOf(c)] as number[][];
        let doi = 0;
        for (let y = 0; y < S.H; y++)
          for (let x = 0; x < S.W; x++) {
            expect(moi.alpha(x, y)).toBe(cu.alpha(x, y));
            if (!cu.alpha(x, y) || cu.rgb(x, y) === moi.rgb(x, y)) continue;
            doi++;
            const k = da!.indexOf(cu.rgb(x, y));
            expect(k, `điểm ${x},${y} đổi mà không phải da`).toBeGreaterThanOrEqual(0);
            expect(moi.rgb(x, y)).toBe(daMoi![k]);
          }
        expect(doi, `${g} ${c.toString(16)}`).toBeGreaterThan(40);
      }
    }
  });

  it("thẻ và ảnh đã commit đúng bằng đầu ra của mã", () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "da-"));
    try {
      writeDaTuLam(dir);
      writeDaAnh(dir);
      const doc = (d: string) =>
        JSON.parse(fs.readFileSync(path.join(d, "manifest.json"), "utf-8"));
      const [moi, cu] = [doc(dir), doc(repo("docs/art/tu-lam"))];
      const the = theDa() as { ma: string; chu_thich: string }[];
      expect(Object.keys(moi.ma)).toEqual(["MDA-01", "MDA-02", "MDA-03", "MDA-04"]);
      const giong = (a: string, b: string) =>
        expect(
          fs.readFileSync(repo(a)).equals(fs.readFileSync(path.join(dir, b))),
          `${b} lệch: chạy node client/scripts/avatar/the-da.mjs`,
        ).toBe(true);
      for (const t of the) {
        expect(cu.ma[t.ma]).toEqual(moi.ma[t.ma]);
        expect(cu.ma[t.ma].doi_tuong).toMatch(/^Tông da /);
        expect(t.chu_thich.length, t.ma).toBeLessThanOrEqual(200);
        giong(`docs/art/tu-lam/${t.ma}/T.png`, `${t.ma}/T.png`);
      }
      // `DA-01..` là thẻ TẢNG ĐÁ có sẵn: không được đụng
      expect(cu.ma["DA-01"].doi_tuong).toMatch(/^Tảng đá/);
      giong("docs/screenshots/tu-lam/MDA-tong-da.png", "MDA-tong-da.png");
    } finally {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  });
});
