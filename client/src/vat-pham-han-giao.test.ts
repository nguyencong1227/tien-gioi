// Ba vật phẩm nhiệm vụ Hàn Giao Lĩnh (#3538, VP-274..276): CHỜ DUYỆT, chưa vào game. Thẻ duyệt trong repo phải đúng bản vẽ hiện tại; atlas chưa có hình của chúng.
import { execFile } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { promisify } from "node:util";
import { beforeAll, describe, expect, it } from "vitest";

const p = (f: string) => fileURLToPath(new URL(f, import.meta.url));
const { VAT_PHAM_HAN_GIAO } = (await import(
  new URL("../scripts/vat-pham-tu-lam/han-giao.mjs", import.meta.url).href
)) as { VAT_PHAM_HAN_GIAO: Record<string, { ma: string; ten: string; muc: number }> };
const { decodePNG } = (await import(
  new URL("../scripts/avatar/surface.mjs", import.meta.url).href
)) as { decodePNG: (b: Buffer) => { w: number; h: number; data: Uint8Array } };
const REPO = p("../../docs/art/tu-lam/");
const MON = Object.entries(VAT_PHAM_HAN_GIAO);
let ra = "";
const the = (dir: string) =>
  JSON.parse(fs.readFileSync(path.join(dir, "manifest.json"), "utf-8")).ma as Record<string, any>;

beforeAll(async () => {
  ra = fs.mkdtempSync(path.join(os.tmpdir(), "tg-vp-hg-"));
  await promisify(execFile)(process.execPath, [p("../scripts/gen-assets.mjs"), "--tu-lam", ra]);
  return () => fs.rmSync(ra, { recursive: true, force: true });
}, 180_000);

describe("vật phẩm Hàn Giao Lĩnh chờ duyệt", () => {
  it("đúng ba món, đúng mã; atlas chưa có hình", () => {
    expect(MON.map(([id, v]) => [id, v.ma])).toEqual([
      ["manh_bia_mo", "VP-274"],
      ["ngoc_lam_le", "VP-275"],
      ["vay_giao_non", "VP-276"],
    ]);
    const atlas = fs.readFileSync(p("../public/assets/atlas.json"), "utf-8");
    for (const [id] of MON) expect(atlas).not.toContain(`"item-${id}"`);
  });

  it.each(MON)("%s: thẻ trong repo khớp bản sinh, không khai hình hiện tại", (_id, v) => {
    expect(the(REPO)[v.ma]).toEqual(the(ra)[v.ma]);
    expect(the(ra)[v.ma]).not.toHaveProperty("hien_tai");
    expect(the(ra)[v.ma].phuong_an[0].chu_thich.length).toBeLessThanOrEqual(200);
    const doc = (d: string) => fs.readFileSync(path.join(d, v.ma, "T.png"));
    expect(doc(REPO).equals(doc(ra))).toBe(true);
  });

  it.each(MON)("%s: 24x24, nét đặc không chạm mép ô, mép ngoài toàn màu viền", (_id, v) => {
    const f = decodePNG(fs.readFileSync(path.join(ra, v.ma, "T.png")));
    expect([f.w, f.h]).toEqual([24, 24]);
    const dac = (x: number, y: number) =>
      x >= 0 && y >= 0 && x < 24 && y < 24 && f.data[(y * 24 + x) * 4 + 3] === 255;
    let n = 0;
    for (let y = 0; y < 24; y++)
      for (let x = 0; x < 24; x++) {
        if (!dac(x, y)) continue;
        n++;
        expect(x > 0 && y > 0 && x < 23 && y < 23, `${x},${y} chạm mép`).toBe(true);
        if (dac(x - 1, y) && dac(x + 1, y) && dac(x, y - 1) && dac(x, y + 1)) continue;
        const i = (y * 24 + x) * 4;
        expect((f.data[i]! << 16) | (f.data[i + 1]! << 8) | f.data[i + 2]!, `${x},${y}`).toBe(
          v.muc,
        );
      }
    expect(n).toBeGreaterThan(120);
  });
});
