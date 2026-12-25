// KHOẢNH KHẮC CỦA TRÙM (#2900): xuất hiện / chuyển pha / gục theo họ, vẽ ở `client/scripts/hieu-ung/khoanh-khac.mjs`, CHỈ lên trang duyệt.
// Kiểm: repo khớp bản sinh, thẻ khai đủ, khung đổi và tan hết, không cụt mép, và ý nghĩa riêng của ba khoảnh khắc.
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

interface Khung {
  w: number;
  h: number;
  data: Uint8ClampedArray;
}
interface Muc {
  w: number;
  h: number;
  so_khung: number;
  neo: [number, number];
  ms: number;
  ten: string;
  chu_thich: string;
  ve: (k: number) => Khung;
}
const url = (p: string) => new URL(p, import.meta.url);
const { KHOANH_KHAC } = (await import(
  /* @vite-ignore */ url("../scripts/hieu-ung/khoanh-khac.mjs").href
)) as { KHOANH_KHAC: Record<string, Muc> };
const MA = Object.keys(KHOANH_KHAC);
const REPO = fileURLToPath(url("../../docs/art/tu-lam/"));
const khung = new Map(
  MA.map((ma) => {
    const v = KHOANH_KHAC[ma]!;
    return [ma, Array.from({ length: v.so_khung }, (_, k) => v.ve(k))] as const;
  }),
);
/** Tổng alpha (đơn vị: điểm đặc) trong ô [x0, x1) x [y0, y1). */
function phu(f: Khung, x0 = 0, y0 = 0, x1 = f.w, y1 = f.h) {
  let s = 0;
  for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) s += f.data[(y * f.w + x) * 4 + 3]!;
  return s / 255;
}

describe("khoảnh khắc của trùm", () => {
  let out: string;
  beforeAll(() => {
    out = fs.mkdtempSync(path.join(os.tmpdir(), "tg-kt-"));
    execFileSync(
      process.execPath,
      [fileURLToPath(url("../scripts/hieu-ung/gen-khoanh-khac.mjs")), "--tu-lam", out],
      { stdio: "pipe" },
    );
  }, 60_000);
  afterAll(() => fs.rmSync(out, { recursive: true, force: true }));

  it.each(MA)("%s: ảnh + thẻ trong repo khớp bản sinh, tệp nhẹ, thẻ khai đủ", (ma) => {
    const v = KHOANH_KHAC[ma]!;
    const a = fs.readFileSync(path.join(out, ma, "T.png"));
    expect(a.equals(fs.readFileSync(path.join(REPO, ma, "T.png")))).toBe(true);
    const doc = (d: string) =>
      JSON.parse(fs.readFileSync(path.join(d, "manifest.json"), "utf-8")).ma[ma];
    expect(doc(REPO)).toEqual(doc(out));
    expect(doc(REPO)).toMatchObject({ doi_tuong: v.ten, nhom: "T" });
    expect(v.chu_thich.length).toBeLessThanOrEqual(200);
    expect(a.length).toBeLessThanOrEqual(64 * 1024);
    expect(v.w * v.so_khung).toBeLessThanOrEqual(2048);
    expect(v.w * v.h * v.so_khung * 4).toBeLessThanOrEqual(800_000);
  });

  it.each(MA)("%s: khung nào cũng đổi, khung cuối tan gần hết, không cụt mép", (ma) => {
    const F = khung.get(ma)!;
    const nang = F.map((f) => phu(f));
    for (let k = 1; k < F.length; k++)
      expect(Buffer.from(F[k]!.data).equals(Buffer.from(F[k - 1]!.data))).toBe(false);
    expect(nang.at(-1)! / Math.max(...nang)).toBeLessThan(0.35);
    F.forEach((f, k) => {
      const { w, h } = f;
      const mep =
        phu(f, 0, 0, w, 1) + phu(f, 0, h - 1, w, h) + phu(f, 0, 0, 1, h) + phu(f, w - 1, 0, w, h);
      expect(mep, `khung ${k}`).toBeLessThan(6);
    });
  });

  it("mỗi họ đủ ba khoảnh khắc, không hình nào trùng hình nào", () => {
    const ten = MA.map((ma) => KHOANH_KHAC[ma]!.ten.split(": "));
    for (const ho of new Set(ten.map((t) => t[0])))
      expect(ten.filter((t) => t[0] === ho).map((t) => t[1])).toEqual([
        "xuất hiện",
        "chuyển pha",
        "gục",
      ]);
    for (const a of MA)
      for (const b of MA) {
        if (a >= b) continue;
        const [p, q] = [khung.get(a)![3]!.data, khung.get(b)![3]!.data];
        let [giao, hop] = [0, 0];
        for (let i = 3; i < p.length; i += 4) {
          if (p[i]! > 60 && q[i]! > 60) giao++;
          if (p[i]! > 60 || q[i]! > 60) hop++;
        }
        expect(giao / hop, `${a} / ${b}`).toBeLessThan(0.6);
      }
  });

  it("xuất hiện: dựng cao từ đất, cuối lượt chỗ thân trùm trống để thấy trùm", () => {
    for (const ma of ["KT-01", "KT-04"]) {
      const F = khung.get(ma)!;
      expect(phu(F[0]!, 0, 0, 152, 90), ma).toBe(0); // khung đầu chỉ ở mặt đất
      expect(phu(F[3]!, 0, 0, 152, 60), ma).toBeGreaterThan(300);
      expect(phu(F[7]!, 46, 50, 106, 112) / (60 * 62), ma).toBeLessThan(0.05);
    }
  });

  it("chuyển pha: trùm còn sống nên thân không bị che kín ở khung nào", () => {
    for (const ma of ["KT-02", "KT-05"])
      khung.get(ma)!.forEach((f, k) => {
        expect(phu(f, 50, 60, 102, 118) / (52 * 58), `${ma} khung ${k}`).toBeLessThan(0.7);
      });
  });

  it("gục: hồn / nội đan bay LÊN (đoạn đặc liền >= 9 px: mưa và vảy lẻ không tính)", () => {
    for (const ma of ["KT-03", "KT-06"]) {
      const dinh = khung.get(ma)!.map((f) => {
        for (let y = 0; y < f.h; y++)
          for (let x = 0, lien = 0; x < f.w; x++) {
            lien = f.data[(y * f.w + x) * 4 + 3]! > 100 ? lien + 1 : 0;
            if (lien >= 9) return y;
          }
        return f.h;
      });
      expect(dinh[1]! - dinh[4]!, ma).toBeGreaterThan(40);
    }
  });
});
