// DẤU HIỆU TRẠNG THÁI vẽ lại (#2944, mục 100.4): mã `TR-xx` ở `client/scripts/hieu-ung/tr*.mjs`, chỉ lên trang duyệt.
// Kiểm: đủ trạng thái có bit công khai, hình so sánh đúng chấm đang dùng, chừa thanh máu, vòng lặp khép kín, và bốn trạng thái chồng nhau vẫn thấy từng cái.
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  AMP_ELEMENTS,
  ELEMENT_BY_ID,
  MAX_STATUSES,
  STATUSES,
  STATUS_BIT,
  statusOf,
} from "@tien-gioi/shared";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { PIP_STYLE, pipPolygon } from "./monster-status";
import { ELEMENT_COLOR } from "./skill-bar";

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
  lop?: "sau" | "truoc";
  dong_tac: { ten: string; khung: number }[];
  khung: (k: number) => Khung;
}
const url = (p: string) => new URL(p, import.meta.url);
const { TR, CHAM_HIEN_TAI, DA_GIAC, THU_TU } = (await import(
  /* @vite-ignore */ url("../scripts/hieu-ung/tr.mjs").href
)) as {
  TR: Record<string, The>;
  CHAM_HIEN_TAI: Record<string, [string, number]>;
  DA_GIAC: Record<string, [number, number][]>;
  THU_TU: string[];
};
const { HE, MAU_HE } = (await import(
  /* @vite-ignore */ url("../scripts/hieu-ung/tr-co-loi.mjs").href
)) as { HE: Record<string, string[]>; MAU_HE: Record<string, [number, number]> };
const MA = Object.keys(TR);
/** Bảy trạng thái có hại (khung canh giữa thân quái); phần còn lại là có lợi trên thân người, và TR-16 ở hàng chấm. */
const HAI = MA.slice(0, 7);
const LOI = MA.slice(7, 15);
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
      "shield",
      "haste",
      "regen",
      "dao_ho",
      "empower",
      "windup",
      "cdr_phu",
      "amp",
      "mark",
    ]);
    // MỌI trạng thái của game đều có thẻ (chín phù chung một thẻ, chín dấu chung một thẻ)
    for (const s of STATUSES)
      expect(
        MA.some((m) => TR[m]!.trang_thai === s.id.replace(/^(amp|mark)_.*/, "$1")),
        s.id,
      ).toBe(true);
    for (const id of Object.keys(STATUS_BIT))
      expect(
        MA.some((m) => TR[m]!.trang_thai === id),
        id,
      ).toBe(true);
    for (const ma of MA.slice(0, 14))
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
    for (const t of LOI.includes(ma) ? ["T.png"] : ["T.png", "hien-tai.png"])
      expect(
        fs.readFileSync(path.join(out, ma, t)).equals(fs.readFileSync(path.join(REPO, ma, t))),
        t,
      ).toBe(true);
    const doc = (d: string) =>
      JSON.parse(fs.readFileSync(path.join(d, "manifest.json"), "utf-8")).ma[ma];
    expect(doc(REPO)).toEqual(doc(out));
    expect(doc(out)).toMatchObject({ doi_tuong: v.ten, nhom: "HU" });
    // phù chín hệ là chín động tác trong một dải
    expect(v.w * v.h * v.so_khung * 4).toBeLessThanOrEqual(ma === "TR-15" ? 540_000 : 100_000);
    expect(fs.existsSync(path.join(REPO, ma, "hien-tai.png"))).toBe(true);
    const bam = HINH[ma]!.map((f) => Buffer.from(f.data).toString("base64"));
    expect(new Set(bam).size).toBe(v.so_khung);
    expect(Buffer.from(v.khung(v.so_khung).data).toString("base64")).toBe(bam[0]);
  });

  it.each(MA)("%s: nằm trọn trong chỗ riêng, chừa thanh máu, đủ to để đọc", (ma) => {
    const v = TR[ma]!;
    const [x0, y0, x1, y1] = v.cho;
    for (const f of HINH[ma]!) {
      expect([f.w, f.h]).toEqual(ma === "TR-16" ? [18, 18] : [56, 44]);
      expect(diem(f).length).toBeGreaterThanOrEqual(60);
      for (let y = 0; y < f.h; y++)
        for (let x = 0; x < f.w; x++) {
          if (!a(f, x, y)) continue;
          expect(x >= x0 && x < x1 && y >= y0 && y < y1, `${x},${y}`).toBe(true);
          // quái nhỏ nhất (radius 13): thanh máu ở -23 .. -19 so với neo; người chơi: -30 .. -26; dấu hệ nằm ở hàng chấm nên không tính
          if (ma !== "TR-16")
            expect(y, "đè thanh máu").toBeGreaterThanOrEqual(
              v.neo[1] - (HAI.includes(ma) ? 19 : 26),
            );
        }
    }
  });

  it("bốn trạng thái cùng lúc (tối đa của máy chủ): mỗi cái còn thấy ít nhất 60 % nét dù bị ba cái kia vẽ đè", () => {
    expect(MAX_STATUSES).toBe(4);
    for (let k = 0; k < 8; k++) {
      const D = HAI.map((ma) => diem(HINH[ma]![k % TR[ma]!.so_khung]!));
      const S = HAI.map((ma) => new Set(diem(HINH[ma]![k % TR[ma]!.so_khung]!, 140)));
      HAI.forEach((ma, i) => {
        const khac = HAI.map((_, j) => j).filter((j) => j !== i);
        for (const p of khac)
          for (const q of khac)
            for (const r of khac) {
              if (!(p < q && q < r)) continue;
              const con = D[i]!.filter((d) => !S[p]!.has(d) && !S[q]!.has(d) && !S[r]!.has(d));
              expect(
                con.length / D[i]!.length,
                `${ma} khung ${k} dưới ${HAI[p]} ${HAI[q]} ${HAI[r]}`,
              ).toBeGreaterThanOrEqual(0.6);
            }
      });
    }
  });

  it("người chơi mang lẫn có lợi và có hại: vẽ theo THU_TU thì cái có hại luôn rõ, cái có lợi vẫn nhận ra được", () => {
    expect([...THU_TU].sort()).toEqual(MA.slice(0, 15));
    // ba hình sau lưng phải ở đáy, có hại ở trên cùng
    expect(THU_TU.slice(0, 3).every((m) => TR[m]!.lop === "sau")).toBe(true);
    expect(LOI.filter((m) => TR[m]!.lop === "sau").length).toBe(3);
    expect([...THU_TU.slice(8)].sort()).toEqual(HAI);
    // hai loại khung có neo khác nhau: quy về cùng gốc thực thể (người chơi: hình có hại nâng 12 px theo thân)
    const o = (ma: string, k: number, nguong: number) => {
      const lech = HAI.includes(ma) ? 6 : 10;
      return diem(HINH[ma]![k % TR[ma]!.so_khung]!, nguong).map((i) => i + lech * 56);
    };
    for (let k = 0; k < 8; k++) {
      const che = THU_TU.map((m) => new Set(o(m, k, 140)));
      THU_TU.forEach((ma, i) => {
        const D = o(ma, k, 170);
        const tren = [...che.slice(i + 1), new Set<number>(), new Set<number>(), new Set<number>()];
        let conIt = 1;
        for (let p = 0; p < tren.length; p++)
          for (let q = p + 1; q < tren.length; q++)
            for (let r = q + 1; r < tren.length; r++) {
              const con = D.filter((d) => !tren[p]!.has(d) && !tren[q]!.has(d) && !tren[r]!.has(d));
              conIt = Math.min(conIt, con.length / D.length);
            }
        expect(conIt, `${ma} khung ${k}`).toBeGreaterThanOrEqual(HAI.includes(ma) ? 0.75 : 0.2);
      });
    }
  });

  it("chín hệ: đủ hệ của game, đúng màu thanh chiêu, phân biệt được bằng DÁNG (người mù màu vẫn đọc được)", () => {
    expect(Object.keys(HE)).toEqual([...AMP_ELEMENTS]);
    for (const el of AMP_ELEMENTS) {
      expect(`#${MAU_HE[el]![0].toString(16).padStart(6, "0")}`).toBe(ELEMENT_COLOR[el]);
      expect(HE[el]!.map((h) => h.length)).toEqual([7, 7, 7, 7, 7, 7, 7]);
    }
    const dang = AMP_ELEMENTS.map((el) => HE[el]!.join(""));
    for (let i = 0; i < 9; i++)
      for (let j = i + 1; j < 9; j++) {
        const khac = [...dang[i]!].filter((c, q) => c !== dang[j]![q]).length;
        expect(khac, `${AMP_ELEMENTS[i]} / ${AMP_ELEMENTS[j]}`).toBeGreaterThanOrEqual(10);
      }
    for (const [ma, dau, n] of [
      ["TR-15", "Phù", 6],
      ["TR-16", "Dấu", 4],
    ] as const)
      expect(TR[ma]!.dong_tac.map((d) => [d.ten, d.khung])).toEqual(
        AMP_ELEMENTS.map((el) => [`${dau} ${ELEMENT_BY_ID[el]!.name}`, n]),
      );
  });
});
