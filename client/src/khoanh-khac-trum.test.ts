// KHOẢNH KHẮC CỦA TRÙM (#2900): xuất hiện / chuyển pha / gục theo họ, vẽ ở `client/scripts/hieu-ung/khoanh-khac.mjs`, CHỈ lên trang duyệt.
// Kiểm: repo khớp bản sinh, thẻ khai đủ, khung đổi và tan hết, không cụt mép, và ý nghĩa riêng của ba khoảnh khắc.
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { BOSSES } from "@tien-gioi/shared";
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
  /** Phương án U (bản vẽ lại): khung, lớp như T. */
  u?: { ten: string; chu_thich: string; ve: (k: number) => Khung };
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
/** Khung của phương án U. */
const MA_U = MA.filter((ma) => KHOANH_KHAC[ma]!.u);
const khungU = new Map(
  MA_U.map((ma) => [ma, Array.from({ length: 8 }, (_, k) => KHOANH_KHAC[ma]!.u!.ve(k))] as const),
);
/** Tổng alpha (đơn vị: điểm đặc) trong ô [x0, x1) x [y0, y1). */
function phu(f: Khung, x0 = 0, y0 = 0, x1 = f.w, y1 = f.h) {
  let s = 0;
  for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) s += f.data[(y * f.w + x) * 4 + 3]!;
  return s / 255;
}

interface HoTrum {
  ten: string;
  the: [string, string, string];
  lo_dien: number;
  trum: Record<string, { than: [number, number]; phong: number }>;
}
const { HO_TRUM, TRUM_CHUA_CO } = (await import(
  /* @vite-ignore */ url("../scripts/hieu-ung/khoanh-khac-ho.mjs").href
)) as { HO_TRUM: Record<string, HoTrum>; TRUM_CHUA_CO: string[] };
const { LOAI_TRUM } = (await import(
  /* @vite-ignore */ url("../scripts/quai-khung/loai-trum.mjs").href
)) as { LOAI_TRUM: Record<string, { ve: (dong: string, k: number) => Khung }> };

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

  it("phương án U: đúng bốn mã rồng / rắn vẽ lại (#2986), tờ + thẻ khớp bản sinh", () => {
    expect(MA_U).toEqual(["KT-01", "KT-02", "KT-03", "KT-06"]);
    const m = JSON.parse(fs.readFileSync(path.join(REPO, "manifest.json"), "utf-8")).ma;
    for (const ma of MA_U) {
      const a = fs.readFileSync(path.join(out, ma, "U.png"));
      expect(a.equals(fs.readFileSync(path.join(REPO, ma, "U.png"))), ma).toBe(true);
      expect([a.readUInt32BE(16), a.readUInt32BE(20)]).toEqual([152 * 8, 156]);
      expect(a.length).toBeLessThanOrEqual(64 * 1024);
      expect(m[ma].phuong_an[1]).toMatchObject({ chu: "U", so_khung: 8, co_goc: [152, 156] });
      expect(m[ma].phuong_an[1].chu_thich.length).toBeLessThanOrEqual(200);
    }
  });

  it("phương án U giữ ý nghĩa của khoảnh khắc: hiện thì trống chỗ trùm ở cuối, lột vỏ thì HAI nửa tách xa, gục thì hồn bay LÊN", () => {
    const [hien, lot] = [khungU.get("KT-01")!, khungU.get("KT-02")!];
    expect(phu(hien[0]!, 0, 0, 152, 90)).toBe(0);
    expect(phu(hien[4]!, 0, 0, 152, 60)).toBeGreaterThan(600);
    expect(phu(hien[7]!, 46, 50, 106, 112) / (60 * 62)).toBeLessThan(0.05);
    lot.forEach((f, k) =>
      expect(phu(f, 50, 60, 102, 118) / (52 * 58), `lột ${k}`).toBeLessThan(0.7),
    );
    // đầu vỏ (y 36-58): liền qua trục ở khung 1, tới khung 4 nửa mõm đã dạt sang phải
    expect(phu(lot[1]!, 70, 36, 82, 58)).toBeGreaterThan(80);
    const mom = (k: number) => phu(lot[k]!, 114, 36, 152, 58);
    expect(mom(4)).toBeGreaterThan(mom(1) + 60);
    // vỏ lột trong mờ nhưng mép ngoài phải sẫm và đặc, không thì chìm trên cát, tuyết (góp ý của B ở #3060)
    const vo = lot[1]!;
    const A = (x: number, y: number) => vo.data[(y * vo.w + x) * 4 + 3]!;
    let [mepVo, mepRo] = [0, 0];
    for (let y = 36; y < 100; y++) {
      const x = Array.from({ length: vo.w }, (_, i) => i).find((i) => A(i, y) > 0);
      if (x === undefined) continue;
      mepVo++;
      if (A(x, y) > 220 && vo.data[(y * vo.w + x) * 4]! < 120) mepRo++;
    }
    expect(mepVo).toBeGreaterThan(50);
    expect(mepRo / mepVo).toBeGreaterThan(0.9);
    // hồn: trọng tâm màu miệng / thân (điểm đặc, trên vũng) đi lên
    const tam = (ma: string, k: number) => {
      const f = khungU.get(ma)![k]!;
      let [n, t] = [0, 0];
      for (let y = 0; y < 104; y++)
        for (let x = 0; x < f.w; x++)
          if (f.data[(y * f.w + x) * 4 + 3]! > 120) [n, t] = [n + 1, t + y];
      return t / n;
    };
    for (const ma of ["KT-03", "KT-06"]) expect(tam(ma, 1) - tam(ma, 4), ma).toBeGreaterThan(18);
  });

  it.each([...MA, ...MA_U.map((m) => `${m} U`)])(
    "%s: khung nào cũng đổi, khung cuối tan gần hết, không cụt mép",
    (ma) => {
      const F = (ma.endsWith(" U") ? khungU : khung).get(ma.slice(0, 5))!;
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
    },
  );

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
          return t + giao / hop / khung.get(a)!.length;
        }, 0);
        expect(tb, `${a} / ${b}`).toBeLessThan(0.6);
      }
  });

  it("xuất hiện: dựng cao từ đất, cuối lượt chỗ thân trùm trống để thấy trùm", () => {
    for (const ma of [
      "KT-01",
      "KT-04",
      "KT-07",
      "KT-10",
      "KT-13",
      "KT-16",
      "KT-19",
      "KT-22",
      "KT-25",
      "KT-28",
      "KT-31",
      "KT-34",
    ]) {
      const F = khung.get(ma)!;
      // họ Sói mở bằng trăng, họ Viên bằng đá rơi: hai tờ này không dựng từ đất
      if (ma !== "KT-07" && ma !== "KT-16") {
        expect(phu(F[0]!, 0, 0, 152, ma === "KT-13" ? 75 : 90), ma).toBe(0); // khung đầu chưa dựng cao (hồ hoả của KT-13 bay lơ lửng)
        expect(phu(F[3]!, 0, 0, 152, 60), ma).toBeGreaterThan(100); // giữa lượt vẫn còn dựng
      }
      expect(Math.max(...F.slice(1, 5).map((f) => phu(f, 0, 0, 152, 60))), ma).toBeGreaterThan(300);
      expect(phu(F[7]!, 46, 50, 106, 112) / (60 * 62), ma).toBeLessThan(0.05);
    }
  });

  it("chuyển pha: trùm còn sống nên thân không bị che kín ở khung nào", () => {
    for (const ma of [
      "KT-02",
      "KT-05",
      "KT-08",
      "KT-11",
      "KT-17",
      "KT-20",
      "KT-23",
      "KT-29",
      "KT-32",
    ])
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
    expect(MA.filter((ma) => KHOANH_KHAC[ma]!.lop === "sau")).toEqual(["KT-14", "KT-26", "KT-35"]);
    for (const ma of ["KT-14", "KT-26", "KT-35"])
      expect(KHOANH_KHAC[ma]!.chu_thich).toContain("SAU LƯNG");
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

  /** Số cụm điểm liền nhau (>= `nho` điểm) thoả `loc(r, g, b, a, y)`. */
  const cum = (
    f: Khung,
    nho: number,
    loc: (r: number, g: number, b: number, a: number) => boolean,
  ) => {
    const co = Array.from({ length: f.w * f.h }, (_, i) =>
      loc(f.data[i * 4]!, f.data[i * 4 + 1]!, f.data[i * 4 + 2]!, f.data[i * 4 + 3]!),
    );
    let so = 0;
    for (let i = 0; i < co.length; i++) {
      if (!co[i]) continue;
      let n = 0;
      const cho = [i];
      co[i] = false;
      while (cho.length) {
        const j = cho.pop()!;
        n++;
        for (const q of [j - 1, j + 1, j - f.w, j + f.w])
          if (co[q]) {
            co[q] = false;
            cho.push(q);
          }
      }
      if (n >= nho) so++;
    }
    return so;
  };
  /** Số sao Bắc Đẩu đang thắp: đúng bảy chỗ của chòm sao, ô 2x2 quanh tâm phải trắng và đặc. */
  const saoThap = (f: Khung) =>
    [
      [18, 27],
      [38, 15],
      [55, 17],
      [74, 22],
      [84, 35],
      [113, 33],
      [120, 14],
    ].filter(([x, y]) =>
      [0, 1, f.w, f.w + 1].every((d) => {
        const i = ((y! - 1) * f.w + x! - 1 + d) * 4;
        return f.data[i + 3]! > 200 && Math.min(...f.data.subarray(i, i + 3)) > 215;
      }),
    ).length;
  const trang = (r: number, g: number, b: number, a: number) => a > 240 && Math.min(r, g, b) > 250;

  it("họ Hùng chuyển pha: đủ BẢY sao Bắc Đẩu trên đầu, rơi xuống rồi tinh thể mọc từ đất", () => {
    const F = khung.get("KT-20")!;
    expect([0, 1, 2, 5].map((k) => saoThap(F[k]!))).toEqual([3, 6, 7, 0]);
    expect(phu(F[2]!, 0, 62, 152, 156)).toBe(0);
    expect(phu(F[5]!, 0, 0, 152, 48)).toBeLessThan(40);
    expect(phu(F[5]!, 0, 100, 152, 156)).toBeGreaterThan(1200);
  });

  it("gục họ Hùng: tuyết phủ dày dần, dấu chân đi LÊN trời, cuối cùng đủ bảy sao", () => {
    const F = khung.get("KT-21")!;
    const cao = [1, 2, 3, 4].map((k) => {
      const f = F[k]!;
      for (let y = 36; y < f.h; y++)
        for (let x = 0; x < f.w; x++) {
          const i = (y * f.w + x) * 4;
          if (f.data[i + 3]! > 200 && f.data[i]! < 70 && f.data[i + 2]! > 190) return y; // viền lam của dấu chân
        }
      return f.h;
    });
    expect(cao[0]! - cao[2]!).toBeGreaterThan(15);
    expect(cao[2]! - cao[3]!).toBeGreaterThan(8);
    expect(phu(F[4]!, 0, 100, 152, 156)).toBeGreaterThan(phu(F[1]!, 0, 100, 152, 156) * 2);
    expect([3, 6].map((k) => saoThap(F[k]!))).toEqual([0, 7]);
  });

  it("họ Hạt chuyển pha: đủ SÁU nang độc sáng lúc lấy đà", () => {
    expect(cum(khung.get("KT-23")![3]!, 20, trang)).toBe(6);
  });

  it("gục họ Hạt: nang độc nổ trên cao, đàn bọ cạp con toả ra xa dần", () => {
    const F = khung.get("KT-24")!;
    expect(phu(F[4]!, 56, 10, 96, 48)).toBeGreaterThan(500);
    expect(phu(F[7]!, 0, 0, 152, 90)).toBeLessThan(5);
    const xa = (k: number) => {
      const f = F[k]!;
      let r = 0;
      for (let i = 0; i < f.data.length; i += 4)
        if (f.data[i] === 0xe0 && f.data[i + 1] === 0xcc && f.data[i + 2] === 0xff)
          r = Math.max(r, Math.abs(((i / 4) % f.w) - 76));
      return r;
    };
    expect(xa(2)).toBeGreaterThan(10);
    expect(xa(5)).toBeGreaterThan(xa(2) + 15);
  });

  /** Số điểm thoả `loc(r, g, b, a)` trong ô [x0, x1) x [y0, y1). */
  const dem = (
    f: Khung,
    loc: (r: number, g: number, b: number, a: number) => boolean,
    x0 = 0,
    y0 = 0,
    x1 = 152,
    y1 = 156,
  ) => {
    let n = 0;
    for (let y = y0; y < y1; y++)
      for (let x = x0; x < x1; x++) {
        const i = (y * f.w + x) * 4;
        if (loc(f.data[i]!, f.data[i + 1]!, f.data[i + 2]!, f.data[i + 3]!)) n++;
      }
    return n;
  };

  it("họ Huyết Ma chuyển pha: cánh bung rộng rồi VỖ xuống, vòng gai chỉ có sau nhịp vỗ", () => {
    const F = khung.get("KT-26")!;
    const d = dinh("KT-26");
    expect(d[0]! - d[2]!).toBeGreaterThan(5);
    expect(d[4]! - d[3]!).toBeGreaterThan(10);
    expect(phu(F[3]!, 0, 124, 152, 156)).toBeLessThan(40);
    expect(phu(F[5]!, 0, 124, 152, 156)).toBeGreaterThan(200);
    // thân trùm cũng đỏ: màng ngay sau thân phải tối hơn màng phía ngoài thì mới tách được thân
    const sang = (trong: boolean) => {
      const f = F[2]!;
      let [tong, so] = [0, 0];
      for (let y = 60; y < 100; y++)
        for (let x = 0; x < 152; x++) {
          const i = (y * f.w + x) * 4;
          const [r, g, a] = [f.data[i]!, f.data[i + 1]!, f.data[i + 3]!];
          // chỉ đếm màng đỏ, bỏ xương trắng ngà
          if (a < 200 || g > r * 0.6 || Math.abs(x - 76) < 28 !== trong) continue;
          tong += r;
          so++;
        }
      expect(so).toBeGreaterThan(200);
      return tong / so;
    };
    expect(sang(true) / sang(false)).toBeLessThan(0.8);
  });

  it("gục họ Huyết Ma: oan hồn bay lên dần, ao máu loang ra rồi co lại hết", () => {
    const F = khung.get("KT-27")!;
    const hon = (r: number, g: number, b: number, a: number) => a > 200 && g > r + 15 && b > r + 5;
    const mau = (r: number, g: number, _b: number, a: number) => a > 150 && r > g + 60;
    const cao = [1, 3, 5].map((k) => {
      for (let y = 0; y < 156; y++) if (dem(F[k]!, hon, 0, y, 152, y + 1) >= 3) return y;
      return 156;
    });
    expect(cao[0]! - cao[1]!).toBeGreaterThan(20);
    expect(cao[1]! - cao[2]!).toBeGreaterThan(15);
    expect(dem(F[2]!, mau)).toBeGreaterThan(dem(F[0]!, mau) * 2);
    expect(dem(F[6]!, mau)).toBeLessThan(dem(F[2]!, mau) * 0.15);
  });

  it("họ Chiến Hồn chuyển pha: đủ TÁM âm binh, thương dựng rồi đâm ngang", () => {
    const F = khung.get("KT-29")!;
    const matNa = (r: number, g: number, b: number, a: number) =>
      a > 200 && r < 45 && g < 60 && b > 80 && b < 105;
    expect(cum(F[2]!, 12, matNa)).toBe(8);
    expect(phu(F[3]!, 0, 50, 30, 78)).toBeGreaterThan(40);
    expect(phu(F[4]!, 0, 50, 30, 78)).toBeLessThan(phu(F[3]!, 0, 50, 30, 78) * 0.3);
  });

  it("gục họ Chiến Hồn: cờ cháy ngược từ đuôi về cán tới hết, kiếm mộ còn cắm lại", () => {
    const F = khung.get("KT-30")!;
    const vai = (r: number, g: number, b: number, a: number) =>
      a > 200 && r > 95 && g < 66 && b < 75;
    const co = [2, 3, 4, 5, 6].map((k) => dem(F[k]!, vai, 45, 14, 140, 74));
    for (let i = 1; i < 4; i++) expect(co[i]!).toBeLessThan(co[i - 1]!);
    expect(co[4]).toBe(0);
    expect(dem(F[4]!, vai, 45, 14, 76, 74)).toBeGreaterThan(300); // nửa gần cán còn khi nửa đuôi đã cháy
    expect(dem(F[4]!, vai, 105, 14, 140, 74)).toBe(0);
    expect(phu(F[6]!, 100, 80, 120, 130)).toBeGreaterThan(250);
  });

  it("họ Hàn Băng chuyển pha: ba vòng gió siết vào, nổ rồi mới mọc gai băng", () => {
    const F = khung.get("KT-32")!;
    /** Nửa bề ngang của phần vẽ ở tầng giữa (y 76..92). */
    const rong = (k: number) => {
      let r = 0;
      for (let x = 0; x < 152; x++)
        if (phu(F[k]!, x, 76, x + 1, 92) > 1) r = Math.max(r, Math.abs(x - 76));
      return r;
    };
    expect(rong(1) - rong(3)).toBeGreaterThan(6);
    expect(rong(4) - rong(3)).toBeGreaterThan(6);
    const gai = (k: number) => phu(F[k]!, 20, 122, 132, 145);
    expect(gai(5)).toBeGreaterThan(gai(3));
  });

  it("gục họ Hàn Băng: đàn bướm băng bay lên, rời hẳn mặt đất", () => {
    const F = khung.get("KT-33")!;
    const tam = [2, 4, 6].map((k) => {
      let [n, s] = [0, 0];
      for (let y = 0; y < 106; y++) {
        const p = phu(F[k]!, 0, y, 152, y + 1);
        n += p;
        s += p * y;
      }
      return s / n;
    });
    expect(tam[0]! - tam[1]!).toBeGreaterThan(10);
    expect(tam[1]! - tam[2]!).toBeGreaterThan(15);
    expect(phu(F[6]!, 0, 76, 152, 106)).toBeLessThan(20);
  });

  it("họ Yêu Hoàng chuyển pha: đủ CHÍN ngọn yêu hoả quanh nhật luân", () => {
    const loi = (r: number, g: number, b: number, a: number) => a > 200 && Math.min(r, g, b) > 225;
    expect([1, 2, 3].map((k) => cum(khung.get("KT-35")![k]!, 3, loi))).toEqual([3, 6, 9]);
  });

  it("gục họ Yêu Hoàng: hố đen lớn dần rồi biến mất, vương miện nằm lại trên đất", () => {
    const F = khung.get("KT-36")!;
    const den = (r: number, g: number, b: number, a: number) =>
      a > 250 && r === 5 && g === 2 && b === 12;
    const ho = [0, 1, 3, 5, 6].map((k) => dem(F[k]!, den));
    expect(ho[1]!).toBeGreaterThan(ho[0]! * 2);
    expect(ho[2]!).toBeGreaterThan(ho[1]! * 2);
    expect(ho[3]!).toBeLessThan(ho[2]! * 0.5);
    expect(ho[4]).toBe(0);
    const vang = (r: number, g: number, b: number, a: number) =>
      a > 150 && r > 180 && g > 110 && b < 90;
    expect(dem(F[7]!, vang, 90, 100, 152, 140)).toBeGreaterThan(60);
    expect(dem(F[7]!, vang, 0, 0, 152, 100)).toBe(0);
    // ngọc hồng chỉ có ở vương miện: chưa hiện lúc hố mới mở, ra từ tâm hố, rồi thấp dần tới đất
    const ngoc = F.map((f) => {
      let [cx, cy, n] = [0, 0, 0];
      for (let y = 0; y < f.h; y++)
        for (let x = 0; x < f.w; x++) {
          const i = (y * f.w + x) * 4;
          if (f.data[i + 3]! < 150 || f.data[i]! < 230 || f.data[i + 1]! > 140) continue;
          if (f.data[i + 2]! < 120) continue;
          [cx, cy, n] = [cx + x, cy + y, n + 1];
        }
      return n ? [cx / n, cy / n] : null;
    });
    expect(ngoc.slice(0, 2)).toEqual([null, null]);
    expect(Math.hypot(ngoc[2]![0]! - 76, ngoc[2]![1]! - 56)).toBeLessThan(11);
    for (const k of [3, 4, 5]) expect(ngoc[k]![1]!).toBeGreaterThan(ngoc[k - 1]![1]! + 3);
  });

  it("bảng loại quái -> họ: mọi trùm trong BOSSES có đúng một chỗ, mã tờ đúng họ đúng thứ tự", () => {
    const co = Object.values(HO_TRUM).flatMap((h) => Object.keys(h.trum));
    expect([...co, ...TRUM_CHUA_CO].sort()).toEqual(BOSSES.map((b) => b.kind).sort());
    expect(Object.values(HO_TRUM).flatMap((h) => h.the)).toEqual(MA);
    for (const h of Object.values(HO_TRUM))
      expect(h.the.map((ma) => KHOANH_KHAC[ma]!.ten)).toEqual(
        ["xuất hiện", "chuyển pha", "gục"].map((k) => `${h.ten}: ${k}`),
      );
  });

  it("bảng loại quái -> họ: cỡ thân khớp hình trùm, khung lộ diện là lúc màn che dày rồi mở ra", () => {
    for (const h of Object.values(HO_TRUM))
      for (const [loai, { than, phong }] of Object.entries(h.trum)) {
        const b = LOAI_TRUM[loai]!.ve("tho", 0);
        const diem: [number, number][] = [];
        for (let y = 0; y < b.h; y++)
          for (let x = 0; x < b.w; x++) if (b.data[(y * b.w + x) * 4 + 3]! > 200) diem.push([x, y]);
        const [X, Y] = [diem.map((d) => d[0]), diem.map((d) => d[1])];
        const day = Math.max(...Y);
        expect([Math.max(...X) - Math.min(...X) + 1, day - Math.min(...Y) + 1], loai).toEqual(than);
        expect(phong, loai).toBe(than[0] > 110 || than[1] > 100 ? 1.5 : 1);
        // phần thân bị che ở từng khung của tờ xuất hiện, chân trùm đặt đúng neo
        const v = KHOANH_KHAC[h.the[0]]!;
        const che = khung.get(h.the[0])!.map((f) => {
          let n = 0;
          for (const [x, y] of diem) {
            const u = Math.floor(v.neo[0] + (x - b.w / 2) / phong);
            const w = Math.floor(v.neo[1] + (y - day) / phong);
            if (u >= 0 && w >= 0 && u < f.w && f.data[(w * f.w + u) * 4 + 3]! > 140) n++;
          }
          return n / diem.length;
        });
        const lo = h.lo_dien;
        const nhan = `${loai}: ${che.map((c) => c.toFixed(2)).join(" ")}`;
        expect(che[lo]!, nhan).toBeGreaterThan(0.5);
        expect(che[lo]!, nhan).toBeGreaterThan(Math.max(...che) - 0.2);
        expect(che[lo + 1]!, nhan).toBeLessThan(che[lo]!);
      }
  });
});
