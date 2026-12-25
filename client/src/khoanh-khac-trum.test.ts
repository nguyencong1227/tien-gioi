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
  /** Lớp vẽ so với thân trùm. */
  lop: "truoc" | "sau";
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
        // trung bình cả lượt: khuôn chung đổi màu cho ~1 ở mọi khung, còn hai hình khác nhau chỉ trùng bóng ở một khung lẻ
        const tb = khung.get(a)!.reduce((t, f, n) => {
          const [p, q] = [f.data, khung.get(b)![n]!.data];
          let [giao, hop] = [0, 0];
          for (let i = 3; i < p.length; i += 4) {
            if (p[i]! > 60 && q[i]! > 60) giao++;
            if (p[i]! > 60 || q[i]! > 60) hop++;
          }
          return t + giao / hop / 8;
        }, 0);
        expect(tb, `${a} / ${b}`).toBeLessThan(0.6);
      }
  });

  it("xuất hiện: dựng cao từ đất, cuối lượt chỗ thân trùm trống để thấy trùm", () => {
    for (const ma of ["KT-01", "KT-04", "KT-07", "KT-10", "KT-13", "KT-16"]) {
      const F = khung.get(ma)!;
      if (ma !== "KT-07" && ma !== "KT-16") expect(phu(F[0]!, 0, 0, 152, 75), ma).toBe(0); // khung đầu chưa dựng cao (họ Sói mở bằng trăng, họ Viên bằng đá rơi)
      expect(Math.max(...F.slice(1, 5).map((f) => phu(f, 0, 0, 152, 60))), ma).toBeGreaterThan(300);
      expect(phu(F[7]!, 46, 50, 106, 112) / (60 * 62), ma).toBeLessThan(0.05);
    }
  });

  it("chuyển pha: trùm còn sống nên thân không bị che kín ở khung nào", () => {
    for (const ma of ["KT-02", "KT-05", "KT-08", "KT-11", "KT-17"])
      khung.get(ma)!.forEach((f, k) => {
        expect(phu(f, 50, 60, 102, 118) / (52 * 58), `${ma} khung ${k}`).toBeLessThan(0.7);
      });
  });

  /** Hàng cao nhất có đoạn đặc liền >= 9 px (mưa, vảy, lông lẻ không tính) của từng khung. */
  const dinh = (ma: string) =>
    khung.get(ma)!.map((f) => {
      for (let y = 0; y < f.h; y++)
        for (let x = 0, lien = 0; x < f.w; x++) {
          lien = f.data[(y * f.w + x) * 4 + 3]! > 100 ? lien + 1 : 0;
          if (lien >= 9) return y;
        }
      return f.h;
    });

  it("gục: hồn / nội đan họ Xà, họ Giao bay LÊN", () => {
    for (const ma of ["KT-03", "KT-06"]) {
      const d = dinh(ma);
      expect(d[1]! - d[4]!, ma).toBeGreaterThan(40);
    }
  });

  it("gục họ Sói: bầy hồn sói leo lên cao dần (dưới vầng trăng, y > 54)", () => {
    const cao = [1, 2, 3, 4].map((k) => phu(khung.get("KT-09")![k]!, 0, 54, 152, 96));
    expect(cao[3]!).toBeGreaterThan(cao[0]! + 300);
  });

  it("gục họ Hổ: mặt hổ CHÌM xuống đất rồi hổ phách mọc lên, vỡ thì hết khối", () => {
    const d = dinh("KT-12");
    expect(d[2]! - d[1]!).toBeGreaterThan(12); // hai khung mặt hổ còn đặc: khung 3 đã mờ, so với nó là đo độ mờ
    const khoi = khung.get("KT-12")!.map((f) => phu(f, 50, 60, 102, 112));
    expect(khoi[4]!).toBeGreaterThan(1000);
    expect(khoi[7]!).toBeLessThan(khoi[4]! * 0.15);
  });

  it("họ Sói chuyển pha: trăng từ BẠC sang ĐỎ", () => {
    const dem = (k: number) => {
      const f = khung.get("KT-08")![k]!;
      let [bac, huyet] = [0, 0];
      for (let y = 14; y < 72; y++)
        for (let x = 46; x < 106; x++) {
          const i = (y * f.w + x) * 4;
          if (f.data[i + 3]! < 60) continue;
          if (f.data[i]! > f.data[i + 2]! + 40) huyet++;
          else bac++;
        }
      return huyet / (bac + huyet);
    };
    expect(dem(0)).toBeLessThan(0.1);
    expect(dem(3)).toBeGreaterThan(0.85);
  });

  it("họ Hồ chuyển pha: vẽ SAU LƯNG (che kín thân nếu vẽ trước), đủ chín chót đuôi bạc tách nhau", () => {
    expect(MA.filter((ma) => KHOANH_KHAC[ma]!.lop === "sau")).toEqual(["KT-14"]);
    expect(KHOANH_KHAC["KT-14"]!.chu_thich).toContain("SAU LƯNG");
    const f = khung.get("KT-14")![3]!;
    // đi theo cung quanh gốc đuôi, đếm đoạn trắng bạc
    let [so, truoc] = [0, false];
    for (let i = 0; i <= 720; i++) {
      const g = -Math.PI - 0.15 + (i / 720) * (Math.PI + 0.3);
      const r = 66 + 7 * (1 - Math.abs(Math.cos(g)));
      const [x, y] = [Math.floor(76 + Math.cos(g) * r), Math.floor(106 + Math.sin(g) * r)];
      const j = (y * f.w + x) * 4;
      const bac = f.data[j + 3]! > 150 && f.data[j + 2]! > 220;
      if (bac && !truoc) so++;
      truoc = bac;
    }
    expect(so).toBe(9);
  });

  it("gục họ Hồ: mặt nạ nguyên bay lên, vỡ thành HAI nửa rời nhau rồi rơi xuống đất", () => {
    const manh = (k: number) => {
      const f = khung.get("KT-15")![k]!;
      let [cot, y0, truoc] = [0, 0, false];
      let n = 0;
      for (let x = 0; x < f.w; x++) {
        let c = 0;
        for (let y = 0; y < f.h; y++) {
          const i = (y * f.w + x) * 4;
          // trắng ngà của mặt nạ (cánh hoa ngả hồng: lục thấp hơn hẳn)
          if (f.data[i + 3]! > 150 && f.data[i + 1]! > 222 && f.data[i]! > 222) {
            c++;
            y0 += y;
            n++;
          }
        }
        if (c >= 3 && !truoc) cot++;
        truoc = c >= 3;
      }
      return { y: y0 / n, n, cot };
    };
    expect(manh(0).y - manh(3).y).toBeGreaterThan(20);
    expect(manh(6).y - manh(3).y).toBeGreaterThan(30);
    const f = khung.get("KT-15")!;
    expect(phu(f[3]!, 74, 30, 78, 56)).toBeGreaterThan(60); // khung 3: giữa mặt nạ còn liền
    expect(phu(f[6]!, 70, 78, 82, 96)).toBeLessThan(25); // khung 6: giữa hai nửa là khoảng trống
  });

  it("gục họ Viên: cây mọc cao dần, tán từ XANH sang VÀNG rồi trụi", () => {
    const tan = (k: number) => {
      const f = khung.get("KT-18")![k]!;
      let [xanh, vang] = [0, 0];
      for (let y = 10; y < 76; y++)
        for (let x = 20; x < 132; x++) {
          const i = (y * f.w + x) * 4;
          if (f.data[i + 3]! < 150) continue;
          if (f.data[i + 1]! > f.data[i]!) xanh++;
          else if (f.data[i]! > 170) vang++;
        }
      return { xanh, vang };
    };
    expect(phu(khung.get("KT-18")![1]!, 0, 0, 152, 76)).toBeLessThan(20);
    expect(tan(3).xanh).toBeGreaterThan(tan(3).vang * 2);
    expect(tan(5).vang).toBeGreaterThan(tan(5).xanh * 10);
    expect(tan(7).vang).toBeLessThan(tan(5).vang * 0.3);
  });
});
