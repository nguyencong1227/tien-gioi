// DẤU HIỆU TRẠNG THÁI vẽ lại (#2944, mục 100.4): mã `TR-xx` ở `client/scripts/hieu-ung/tr*.mjs`, chỉ lên trang duyệt.
// Kiểm: đủ trạng thái có bit công khai, hình so sánh đúng chấm đang dùng, chừa thanh máu, vòng lặp khép kín, và bốn trạng thái chồng nhau vẫn thấy từng cái.
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { MAX_STATUSES, STATUS_BIT, statusOf } from "@tien-gioi/shared";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { PIP_STYLE, pipPolygon } from "./monster-status";

interface Khung {
  w: number;
  h: number;
  data: Uint8ClampedArray;
}
interface The {
  trang_thai: string;
  w: number;
  h: number;
  so_khung: number;
  neo: [number, number];
  cho: [number, number, number, number];
  ten: string;
  khung: (k: number) => Khung;
}
const url = (p: string) => new URL(p, import.meta.url);
const { TR, CHAM_HIEN_TAI, DA_GIAC } = (await import(
  /* @vite-ignore */ url("../scripts/hieu-ung/tr.mjs").href
)) as {
  TR: Record<string, The>;
  CHAM_HIEN_TAI: Record<string, [string, number]>;
  DA_GIAC: Record<string, [number, number][]>;
};
const MA = Object.keys(TR);
const REPO = fileURLToPath(url("../../docs/art/tu-lam/"));
const HINH = Object.fromEntries(
  MA.map((ma) => [ma, Array.from({ length: TR[ma]!.so_khung }, (_, k) => TR[ma]!.khung(k))]),
);
const a = (f: Khung, x: number, y: number) => f.data[(y * f.w + x) * 4 + 3]!;
/** Chỉ số các điểm đọc được (đủ đậm) của một khung. */
const diem = (f: Khung, nguong = 170) => {
  const ra: number[] = [];
  for (let i = 0; i < f.w * f.h; i++) if (f.data[i * 4 + 3]! > nguong) ra.push(i);
  return ra;
};

describe("dấu hiệu trạng thái tự làm", () => {
  let out: string;
  beforeAll(() => {
    out = fs.mkdtempSync(path.join(os.tmpdir(), "tg-tr-"));
    execFileSync(
      process.execPath,
      [fileURLToPath(url("../scripts/hieu-ung/gen-tr.mjs")), "--tu-lam", out],
      { stdio: "pipe" },
    );
  }, 60_000);
  afterAll(() => fs.rmSync(out, { recursive: true, force: true }));

  it("đủ mọi trạng thái có bit công khai trên quái, mỗi trạng thái một mã; mã đã giao không đổi nghĩa", () => {
    expect(MA).toEqual(MA.map((_, i) => `TR-${String(i + 1).padStart(2, "0")}`));
    // lô sau chỉ được NỐI thêm vào cuối
    expect(MA.map((m) => TR[m]!.trang_thai)).toEqual([
      "burn",
      "poison",
      "bleed",
      "chill",
      "sunder",
      "stun",
      "weaken",
    ]);
    for (const id of Object.keys(STATUS_BIT))
      expect(
        MA.some((m) => TR[m]!.trang_thai === id),
        id,
      ).toBe(true);
    for (const ma of MA)
      expect(TR[ma]!.ten.toLowerCase()).toBe(
        `trạng thái: ${statusOf(TR[ma]!.trang_thai)!.name.toLowerCase()}`,
      );
  });

  it("hình 'hiện tại' dùng đúng dáng và màu chấm đang có trong game", () => {
    for (const [id, st] of Object.entries(PIP_STYLE)) {
      expect(CHAM_HIEN_TAI[id], id).toEqual([st.shape, st.color]);
      const that = pipPolygon(st.shape, 0, 0, 1);
      const ve = DA_GIAC[st.shape] ?? [];
      expect(ve.length, id).toBe(that.length);
      that.forEach((p, i) => {
        expect(ve[i]![0]).toBeCloseTo(p.x, 5);
        expect(ve[i]![1]).toBeCloseTo(p.y, 5);
      });
    }
  });

  it.each(MA)("%s: tệp + manifest khớp bản sinh, khung nào cũng đổi, vòng lặp khép kín", (ma) => {
    const v = TR[ma]!;
    for (const t of ["T.png", "hien-tai.png"])
      expect(
        fs.readFileSync(path.join(out, ma, t)).equals(fs.readFileSync(path.join(REPO, ma, t))),
        t,
      ).toBe(true);
    const doc = (d: string) =>
      JSON.parse(fs.readFileSync(path.join(d, "manifest.json"), "utf-8")).ma[ma];
    expect(doc(REPO)).toEqual(doc(out));
    expect(doc(out)).toMatchObject({ doi_tuong: v.ten, nhom: "HU" });
    expect(v.w * v.h * v.so_khung * 4).toBeLessThanOrEqual(100_000);
    const bam = HINH[ma]!.map((f) => Buffer.from(f.data).toString("base64"));
    expect(new Set(bam).size).toBe(v.so_khung);
    expect(Buffer.from(v.khung(v.so_khung).data).toString("base64")).toBe(bam[0]);
  });

  it.each(MA)("%s: nằm trọn trong chỗ riêng, chừa thanh máu, đủ to để đọc", (ma) => {
    const v = TR[ma]!;
    const [x0, y0, x1, y1] = v.cho;
    for (const f of HINH[ma]!) {
      expect([f.w, f.h]).toEqual([56, 44]);
      expect(diem(f).length).toBeGreaterThanOrEqual(60);
      for (let y = 0; y < f.h; y++)
        for (let x = 0; x < f.w; x++) {
          if (!a(f, x, y)) continue;
          expect(x >= x0 && x < x1 && y >= y0 && y < y1, `${x},${y}`).toBe(true);
          // quái nhỏ nhất (radius 13): thanh máu ở -23 .. -19 so với neo (28, 22)
          expect(y, "đè thanh máu").toBeGreaterThanOrEqual(v.neo[1] - 19);
        }
    }
  });

  it("bốn trạng thái cùng lúc (tối đa của máy chủ): mỗi cái còn thấy ít nhất 60 % nét dù bị ba cái kia vẽ đè", () => {
    expect(MAX_STATUSES).toBe(4);
    for (let k = 0; k < 8; k++) {
      const D = MA.map((ma) => diem(HINH[ma]![k % TR[ma]!.so_khung]!));
      const S = MA.map((ma) => new Set(diem(HINH[ma]![k % TR[ma]!.so_khung]!, 140)));
      MA.forEach((ma, i) => {
        const khac = MA.map((_, j) => j).filter((j) => j !== i);
        for (const p of khac)
          for (const q of khac)
            for (const r of khac) {
              if (!(p < q && q < r)) continue;
              const con = D[i]!.filter((d) => !S[p]!.has(d) && !S[q]!.has(d) && !S[r]!.has(d));
              expect(
                con.length / D[i]!.length,
                `${ma} khung ${k} dưới ${MA[p]} ${MA[q]} ${MA[r]}`,
              ).toBeGreaterThanOrEqual(0.6);
            }
      });
    }
  });
});
