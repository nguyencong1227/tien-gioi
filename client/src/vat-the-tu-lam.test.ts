// VẬT THỂ TƯƠNG TÁC (#2941): hình ở `client/scripts/vat-the/`, CHỈ lên trang duyệt. Kiểm: repo khớp bản sinh, mỗi vùng đúng một cổng, xoáy quay khép vòng còn khung cổng đứng yên.
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { MAPS } from "@tien-gioi/shared";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

interface Khung {
  w: number;
  h: number;
  data: Uint8ClampedArray;
}
interface Cong {
  ten: string;
  ta: string;
  vung: string[];
  ve: (k: number) => Khung;
}
const url = (p: string) => new URL(p, import.meta.url);
const { CONG, TEN_VUNG, NEO } = (await import(
  /* @vite-ignore */ url("../scripts/vat-the/cong.mjs").href
)) as { CONG: Record<string, Cong>; TEN_VUNG: Record<string, string>; NEO: [number, number] };
const MA = Object.keys(CONG);
const REPO = fileURLToPath(url("../../docs/art/tu-lam/"));
const khung = new Map(
  MA.map((ma) => [ma, Array.from({ length: 9 }, (_, k) => CONG[ma]!.ve(k % 8))] as const),
);
/** Số điểm có màu khác nhau giữa hai khung trong ô [x0, x1) x [y0, y1). */
function khac(a: Khung, b: Khung, x0 = 0, y0 = 0, x1 = a.w, y1 = a.h) {
  let n = 0;
  for (let y = y0; y < y1; y++)
    for (let x = x0; x < x1; x++) {
      const i = (y * a.w + x) * 4;
      let d = 0;
      for (let c = 0; c < 4; c++) d += Math.abs(a.data[i + c]! - b.data[i + c]!);
      if (d > 30) n++;
    }
  return n;
}

describe("cổng dịch chuyển tự làm", () => {
  let out: string;
  beforeAll(() => {
    out = fs.mkdtempSync(path.join(os.tmpdir(), "tg-vt-"));
    execFileSync(
      process.execPath,
      [fileURLToPath(url("../scripts/vat-the/gen-vat-the.mjs")), "--tu-lam", out],
      { stdio: "pipe" },
    );
  }, 60_000);
  afterAll(() => fs.rmSync(out, { recursive: true, force: true }));

  it.each(MA)("%s: ảnh + thẻ trong repo khớp bản sinh, có hình hiện tại để so, tệp nhẹ", (ma) => {
    for (const tep of ["T.png", "H.png"])
      expect(
        fs.readFileSync(path.join(out, ma, tep)).equals(fs.readFileSync(path.join(REPO, ma, tep))),
      ).toBe(true);
    const doc = (d: string) =>
      JSON.parse(fs.readFileSync(path.join(d, "manifest.json"), "utf-8")).ma[ma];
    expect(doc(REPO)).toEqual(doc(out));
    expect(doc(REPO).hien_tai.anh).toBe(`${ma}/H.png`);
    expect(doc(REPO).phuong_an[0].chu_thich.length).toBeLessThanOrEqual(200);
    expect(fs.statSync(path.join(REPO, ma, "T.png")).size).toBeLessThanOrEqual(64 * 1024);
  });

  it("mỗi bản đồ có cổng thuộc ĐÚNG MỘT dáng, tên vùng khớp dữ liệu", () => {
    const dung = MA.flatMap((ma) => CONG[ma]!.vung).sort();
    const co = MAPS.filter((m) => m.portals?.length).map((m) => m.id);
    expect(dung).toEqual([...co].sort());
    for (const m of MAPS) if (co.includes(m.id)) expect(TEN_VUNG[m.id]).toBe(m.name);
  });

  it.each(MA)("%s: xoáy quay đều và khép vòng, khung cổng không rung, không chạm mép", (ma) => {
    const F = khung.get(ma)!;
    const buoc = Array.from({ length: 8 }, (_, k) => khac(F[k]!, F[k + 1]!, 42, 50, 62, 80));
    // khung 7 -> 0 đổi cỡ như mọi bước khác: không giật ở chỗ nối
    const giua = buoc.slice(0, 7).reduce((a, b) => a + b, 0) / 7;
    expect(giua).toBeGreaterThan(60);
    expect(buoc[7]! / giua).toBeGreaterThan(0.6);
    expect(buoc[7]! / giua).toBeLessThan(1.5);
    for (let k = 0; k < 8; k++) {
      const [f, g] = [F[k]!, F[k + 1]!];
      expect(khac(f, g) / (f.w * f.h), `khung ${k}`).toBeLessThan(0.3);
      let mep = 0;
      for (let y = 0; y < f.h; y++)
        for (const x of [0, f.w - 1]) mep += f.data[(y * f.w + x) * 4 + 3]!;
      for (let x = 0; x < f.w; x++) mep += f.data[x * 4 + 3]!;
      expect(mep).toBe(0);
    }
  });

  it("chân cổng chạm đất ở neo, chừa lối giữa cho người chơi đứng thấy xoáy", () => {
    for (const ma of MA) {
      const f = khung.get(ma)![0]!;
      let day = 0;
      for (let y = 0; y < f.h; y++)
        for (let x = 0; x < f.w; x++) if (f.data[(y * f.w + x) * 4 + 3]! > 200) day = y;
      expect(Math.abs(day - NEO[1]), ma).toBeLessThanOrEqual(6);
      // cột giữa, ngang ngực: là xoáy (đổi theo khung), không phải trụ đứng yên
      expect(khac(f, khung.get(ma)![4]!, 46, 55, 58, 75), ma).toBeGreaterThan(40);
    }
  });

  // hai dáng cùng có xoáy tròn đặc ở giữa nên phần chung vốn đã cao; dùng lại một dáng cho hai mã thì ra 1
  it("sáu dáng khác nhau về bóng", () => {
    for (const a of MA)
      for (const b of MA) {
        if (a >= b) continue;
        const [p, q] = [khung.get(a)![0]!.data, khung.get(b)![0]!.data];
        let [giao, hop] = [0, 0];
        for (let i = 3; i < p.length; i += 4) {
          if (p[i]! > 200 && q[i]! > 200) giao++;
          if (p[i]! > 200 || q[i]! > 200) hop++;
        }
        expect(giao / hop, `${a} / ${b}`).toBeLessThan(0.88);
      }
  });
});
