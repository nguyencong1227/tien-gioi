// HIỆU ỨNG VẼ RIÊNG TỪNG CHIÊU (QUYET_DINH_M3 mục 96.2, #2380): mỗi mã một hàm vẽ ở `client/scripts/hieu-ung/hu-<hệ>.mjs`.
// Kiểm khung chung (tất định, repo khớp bản sinh, tan hết, không cụt mép, nhẹ), KHÔNG dùng chung hình, và nét nhận dạng TỪNG chiêu.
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
interface Chieu {
  w: number;
  h: number;
  so_khung: number;
  neo: [number, number];
  pha?: { bay: [number, number]; trung: [number, number] };
  chu_thich: string;
  ve: (k: number) => Khung;
}
const url = (p: string) => new URL(p, import.meta.url);
const { HU_RIENG } = (await import(/* @vite-ignore */ url("../scripts/hieu-ung/hu.mjs").href)) as {
  HU_RIENG: Record<string, Chieu>;
};
const MA = Object.keys(HU_RIENG);
const REPO = fileURLToPath(url("../../docs/art/tu-lam/"));
const DUYET = fs.readFileSync(fileURLToPath(url("../../docs/art/huong-moi/duyet.json")), "utf-8");

const nho = new Map<string, Khung>();
const khung = (ma: string, k: number) => {
  const key = `${ma}/${k}`;
  if (!nho.has(key)) nho.set(key, HU_RIENG[ma]!.ve(k));
  return nho.get(key)!;
};
/** Đếm điểm thoả `f(màu 0xRRGGBB, alpha, x, y)`. */
function dem(p: Khung, f: (c: number, a: number, x: number, y: number) => boolean) {
  let n = 0;
  for (let i = 0, j = 0; i < p.data.length; i += 4, j++)
    if (
      p.data[i + 3] &&
      f(
        (p.data[i]! << 16) | (p.data[i + 1]! << 8) | p.data[i + 2]!,
        p.data[i + 3]!,
        j % p.w,
        Math.floor(j / p.w),
      )
    )
      n++;
  return n;
}
const rgb = (c: number) => [(c >> 16) & 255, (c >> 8) & 255, c & 255] as const;
const do_ = (c: number) => rgb(c)[0] > 120 && rgb(c)[1] < 90 && rgb(c)[2] < 120;
/** Số đoạn liền nhau thoả `f` trên một hàng (ngang) hoặc cột (dọc). */
function doan(p: Khung, truc: "hang" | "cot", vi: number, f: (c: number, a: number) => boolean) {
  let n = 0;
  let truoc = false;
  for (let t = 0; t < (truc === "hang" ? p.w : p.h); t++) {
    const i = (truc === "hang" ? vi * p.w + t : t * p.w + vi) * 4;
    const c = (p.data[i]! << 16) | (p.data[i + 1]! << 8) | p.data[i + 2]!;
    const nay = f(c, p.data[i + 3]!);
    if (nay && !truoc) n++;
    truoc = nay;
  }
  return n;
}

describe("hiệu ứng vẽ riêng: khung chung", () => {
  let out: string;
  beforeAll(() => {
    out = fs.mkdtempSync(path.join(os.tmpdir(), "tg-hur-"));
    execFileSync(
      process.execPath,
      [fileURLToPath(url("../scripts/hieu-ung/gen-hu.mjs")), "--tu-lam", out],
      { stdio: "pipe" },
    );
  }, 60000);
  afterAll(() => fs.rmSync(out, { recursive: true, force: true }));

  it.each(MA)("%s: T.png + manifest trong repo khớp bản sinh, mã đúng tên / hệ / hình", (ma) => {
    const v = HU_RIENG[ma]!;
    const a = fs.readFileSync(path.join(out, ma, "T.png"));
    expect(a.equals(fs.readFileSync(path.join(REPO, ma, "T.png")))).toBe(true);
    expect([a.readUInt32BE(16), a.readUInt32BE(20)]).toEqual([v.w * v.so_khung, v.h]);
    const doc = (d: string) =>
      JSON.parse(fs.readFileSync(path.join(d, "manifest.json"), "utf-8")).ma[ma];
    expect(doc(REPO)).toEqual(doc(out));
    expect(doc(out).phuong_an[0]).toMatchObject({ co_goc: [v.w, v.h], so_khung: v.so_khung });
    const ten = new RegExp(`"ma":\\s*"${ma}",\\s*"doi_tuong":\\s*"([^"]+)"`).exec(DUYET)![1]!;
    expect(v.chu_thich.startsWith(`${ten}: VẼ RIÊNG`)).toBe(true);
    expect(v.chu_thich.length).toBeLessThanOrEqual(200);
    // nhẹ: dải không rộng quá 2048 (trần ảnh điện thoại cũ), tệp <= 64 KiB
    expect(v.w * v.so_khung).toBeLessThanOrEqual(2048);
    expect(a.length).toBeLessThanOrEqual(64 * 1024);
  });

  it.each(MA)("%s: khung nào cũng đổi, khung cuối tan gần hết, không cụt ở mép khung", (ma) => {
    const v = HU_RIENG[ma]!;
    const nang = Array.from({ length: v.so_khung }, (_, k) => {
      const f = khung(ma, k);
      expect([f.w, f.h]).toEqual([v.w, v.h]);
      if (k) expect(Buffer.from(f.data).equals(Buffer.from(khung(ma, k - 1).data))).toBe(false);
      // mép phải / trên / dưới: gần như trống (mép trái là chỗ người dùng đứng / đuôi khí)
      const mep = dem(f, (_c, a, x, y) => a > 150 && (x === v.w - 1 || y === 0 || y === v.h - 1));
      expect(mep, `khung ${k}`).toBeLessThanOrEqual(6);
      let s = 0;
      for (let i = 3; i < f.data.length; i += 4) s += f.data[i]!;
      return s;
    });
    expect(nang.at(-1)! / Math.max(...nang)).toBeLessThan(0.45);
  });

  it("KHÔNG dùng khuôn chung: mỗi mã một hàm vẽ, và khung rõ nhất của hai chiêu bất kỳ chồng nhau dưới 60 %", () => {
    expect(new Set(MA.map((m) => HU_RIENG[m]!.ve)).size).toBe(MA.length);
    const N = 40;
    const bong = MA.map((ma) => {
      const v = HU_RIENG[ma]!;
      const ks = Array.from({ length: v.so_khung }, (_, k) => khung(ma, k));
      const f = ks.reduce((a, b) =>
        dem(b, (_c, q) => q > 200) > dem(a, (_c, q) => q > 200) ? b : a,
      );
      // co về ô bao rồi lấy lưới N x N, để đổi cỡ / dời chỗ không qua mặt được
      let [x0, y0, x1, y1] = [f.w, f.h, 0, 0];
      dem(f, (_c, a, x, y) => {
        if (a > 120)
          [x0, y0, x1, y1] = [Math.min(x0, x), Math.min(y0, y), Math.max(x1, x), Math.max(y1, y)];
        return false;
      });
      const o = new Uint8Array(N * N);
      dem(f, (_c, a, x, y) => {
        if (a > 120)
          o[
            Math.floor(((y - y0) / (y1 - y0 + 1)) * N) * N +
              Math.floor(((x - x0) / (x1 - x0 + 1)) * N)
          ] = 1;
        return false;
      });
      return o;
    });
    for (let i = 0; i < MA.length; i++)
      for (let j = 0; j < i; j++) {
        let chung = 0;
        let hop = 0;
        for (let q = 0; q < N * N; q++) {
          chung += bong[i]![q]! & bong[j]![q]!;
          hop += bong[i]![q]! | bong[j]![q]!;
        }
        expect(chung / hop, `${MA[i]} ~ ${MA[j]}`).toBeLessThan(0.6);
      }
  });
});

describe("hệ KIM: nét nhận dạng từng chiêu", () => {
  it("HU-01 Ưng Trảo: móng chim có vuốt sẫm sà từ trên xuống; khung 4 để lại BA rãnh cào", () => {
    const vuot = (k: number) =>
      dem(khung("HU-01", k), (c, a) => a > 200 && rgb(c)[0] < 0x90 && rgb(c)[2] < 0x30);
    expect(vuot(1)).toBeGreaterThan(60);
    const day = (k: number) => {
      let m = 0;
      dem(khung("HU-01", k), (_c, a, _x, y) => ((m = a > 150 ? Math.max(m, y) : m), false));
      return m;
    };
    expect(day(1)).toBeGreaterThan(day(0) + 10);
    // ba dải sáng ở tâm +-27 và giữa, hai khoảng xen kẽ gần như trống (chỉ cát / lông vũ)
    const dai = (yc: number) =>
      dem(khung("HU-01", 4), (_c, a, x, y) => a > 200 && x >= 64 && x < 74 && Math.abs(y - yc) < 4);
    for (const d of [-26, 0, 26]) expect(dai(56 + d)).toBeGreaterThan(25);
    for (const d of [-13, 13]) expect(dai(56 + d)).toBeLessThan(15);
  });
  it("HU-03 Bạch Kim Trảo: NĂM vuốt bạch kim ở khung 2, NĂM rãnh đỏ ở khung 4", () => {
    const [r, d] = [khung("HU-03", 2), khung("HU-03", 4)];
    // đếm trên nhiều hàng giữa bàn tay (mảnh bạch kim văng có thể chen thêm đoạn ở vài hàng)
    const hangNam = (f: Khung, g: (c: number, a: number) => boolean) => {
      let n = 0;
      for (let y = 50; y < 95; y++) if (doan(f, "hang", y, g) === 5) n++;
      return n;
    };
    expect(hangNam(r, (c, a) => a > 200 && rgb(c)[2] > 200)).toBeGreaterThanOrEqual(15);
    expect(hangNam(d, (c, a) => a > 100 && do_(c))).toBeGreaterThanOrEqual(30);
    expect(dem(khung("HU-03", 0), (c) => do_(c))).toBe(0);
  });
  it("HU-04 Thanh Vân Kiếm Khí: mũi kiếm khí tiến dần; mây trắng dạt HAI bên trục", () => {
    const mui = (k: number) => {
      let m = 0;
      dem(
        khung("HU-04", k),
        (_c, a, x, y) => ((m = y === 28 && a > 200 ? Math.max(m, x) : m), false),
      );
      return m;
    };
    for (const k of [1, 2, 3]) expect(mui(k)).toBeGreaterThan(mui(k - 1) + 40);
    const may = (b: number) =>
      dem(khung("HU-04", 3), (c, a, _x, y) => a > 200 && rgb(c)[0] > 225 && (y - 28) * b > 9);
    expect(may(1)).toBeGreaterThan(300);
    expect(may(-1)).toBeGreaterThan(150);
  });
  it("HU-05 Thu Thủy Kiếm Ảnh: ba lưỡi nước nối nhau, có lá phong đỏ cam", () => {
    const sang = (c: number, a: number) => a > 40 && Math.min(...rgb(c)) > 190;
    const cung = (k: number, R: number) =>
      dem(
        khung("HU-05", k),
        (c, a, x, y) => sang(c, a) && Math.abs(Math.hypot(x - 4, y - 88) - R) < 2.5,
      );
    expect(cung(0, 62)).toBeGreaterThan(20);
    expect(cung(0, 80) + cung(0, 98)).toBe(0);
    // ba cung ở bán kính 62 / 80 / 98 trên tia ngang qua người dùng
    const f = khung("HU-05", 4);
    for (const R of [62, 80, 98]) expect(cung(4, R)).toBeGreaterThan(60);
    expect(dem(f, (c, a) => a > 200 && rgb(c)[0] - rgb(c)[2] > 120)).toBeGreaterThan(100);
  });
  it("HU-06 Vạn Kiếm Quy Tông: hàng chục phi kiếm xoè (>= 12 hướng ở khung 4), kiếm luân quanh người ở khung 1", () => {
    const f = khung("HU-06", 4);
    const huong = new Set<number>();
    dem(f, (_c, a, x, y) => {
      const r = Math.hypot(x - 34, y - 148);
      if (a > 220 && r > 80) huong.add(Math.round(Math.atan2(y - 148, x - 34) / 0.05));
      return false;
    });
    expect(huong.size).toBeGreaterThanOrEqual(20);
    const luan = (g0: number) =>
      dem(khung("HU-06", 1), (_c, a, x, y) => {
        const r = Math.hypot(x - 34, y - 148);
        return a > 200 && r > 20 && r < 28 && Math.abs(Math.atan2(y - 148, x - 34) - g0) < 0.5;
      });
    for (const g of [-2.4, -1.2, 1.2, 2.4]) expect(luan(g)).toBeGreaterThan(12);
  });
  it("HU-07 Kim Thoa Xuyên Tâm: khung bay lặp khép kín là trâm vàng, khung trúng nở mẫu đơn đỏ rồi rụng", () => {
    const v = HU_RIENG["HU-07"]!;
    expect(v.pha).toEqual({ bay: [0, 3], trung: [4, 8] });
    const dodo = (k: number) =>
      dem(khung("HU-07", k), (c, a) => a > 100 && rgb(c)[0] - rgb(c)[1] > 90 && rgb(c)[2] > 40);
    expect(dodo(0)).toBeLessThan(40);
    expect(dodo(6)).toBeGreaterThan(700);
    expect(dodo(8)).toBeLessThan(dodo(6) * 0.6);
    expect(
      dem(
        khung("HU-07", 0),
        (c, a, x, y) => a === 255 && x > 44 && x < 76 && Math.abs(y - 42) < 3 && rgb(c)[0] > 200,
      ),
    ).toBeGreaterThan(60);
  });
  it("HU-08 Thực Giáp Phi Tán: mảnh giáp xám bị ăn mòn dần tới gần hết, có bọ mai đỏ và bụi gỉ", () => {
    const giap = (k: number) =>
      dem(khung("HU-08", k), (c, a) => a === 255 && [0xb8c2d0, 0x8a94a8, 0x5e677c].includes(c));
    for (const k of [3, 4, 5, 6]) expect(giap(k)).toBeLessThan(giap(k - 1));
    expect(giap(2)).toBeGreaterThan(300);
    expect(giap(6)).toBeLessThan(giap(2) * 0.25);
    expect(dem(khung("HU-08", 3), (c, a) => a === 255 && c === 0x8c3420)).toBeGreaterThan(40);
    expect(
      dem(khung("HU-08", 3), (c, a) => a > 100 && a < 255 && rgb(c)[0] > rgb(c)[2] + 60),
    ).toBeGreaterThan(1500);
  });
  it("HU-09 Phi Kiếm Tam Liên: BA thanh ba màu (vàng, bạc, đồng đỏ), rời tay lệch nhịp", () => {
    const thanh = (k: number) =>
      [0xe8a830, 0x8ea4c4, 0xd4683c].map((m) =>
        dem(khung("HU-09", k), (c, a) => a > 200 && c === m),
      );
    expect(thanh(0)[0]).toBeGreaterThan(30);
    expect(thanh(0).slice(1)).toEqual([0, 0]);
    for (const n of thanh(3)) expect(n).toBeGreaterThan(25);
  });
  it("HU-88 Tâm Kiếm Vô Hình: đầu chiêu không thấy kiếm, rồi khe mực đen mở dọc tầm; cánh hoa vẫn rơi", () => {
    const muc = (k: number) =>
      dem(khung("HU-88", k), (c, a, x) => a === 255 && c === 0x14101f && x > 40);
    expect(muc(0) + muc(1)).toBe(0);
    expect(muc(4)).toBeGreaterThan(900);
    expect(muc(5)).toBeLessThan(muc(4) * 0.6);
    // viền kiếm vàng chỉ lộ đúng khung 3
    const vien = (k: number) =>
      dem(khung("HU-88", k), (c, a, x) => a === 255 && c === 0xf0cc70 && x > 110);
    expect(vien(3)).toBeGreaterThan(200);
    expect(vien(2)).toBeLessThan(40);
  });
});
