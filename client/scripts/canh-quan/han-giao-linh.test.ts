import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
// @ts-expect-error mô-đun .mjs không có khai báo kiểu
import { parseCanhQuanMd } from "../canh-quan-md.mjs";
// @ts-expect-error mô-đun .mjs không có khai báo kiểu
import { ANH_CAO_TOI_DA, TILESET_CAO } from "./dung-to.mjs";
// @ts-expect-error mô-đun .mjs không có khai báo kiểu
import { thuMucMd, veBanDo, xepTo } from "./to-canh-quan.mjs";
// @ts-expect-error mô-đun .mjs không có khai báo kiểu
import { HINH, SO_MAU } from "./vung/han-giao-linh.mjs";

interface Mat {
  w: number;
  h: number;
  alpha(x: number, y: number): number;
  rgb(x: number, y: number): number;
}
const LOAI = Object.entries(HINH as Record<string, { dang: number; ve(m: number, d: number): { s: Mat } }>); // prettier-ignore
const mau = (ten: string) => (SO_MAU as Record<string, number>)[ten] ?? 1;
const diem = (s: Mat) =>
  Array.from({ length: s.w * s.h }, (_, i) => {
    const [x, y] = [i % s.w, Math.floor(i / s.w)];
    return s.alpha(x, y) ? s.rgb(x, y) : -1;
  });
/** Khung đúng bội ô cho đá và thảm (đặt lên lưới), cây thì tự do. */
const O: Record<string, [number, number]> = {
  da_vay: [16, 16], da_tang_vay: [32, 32], da_dai_vay: [32, 16], tru_bang: [16, 32],
  da_vay_lam: [16, 16], da_vun: [16, 16], reu_bang: [16, 16], hoa_muoi: [16, 16], lau_gia: [16, 16], sen_lanh: [16, 16],
  co_bac: [16, 16], vo_oc_xuong_ca: [16, 16], vay_giao_rung: [16, 16], bang_vun: [16, 16],
}; // prettier-ignore

describe("cảnh quan Hàn Giao Lĩnh (#3426)", () => {
  it.each(LOAI)("%s: điểm đặc hẳn, đủ nét, đúng cỡ khung, chân sát đáy; mọi khung khác nhau và vẽ lại y hệt", (ten, { dang, ve }) => {
    const khung = new Set<string>();
    for (let m = 0; m < mau(ten); m++)
      for (let d = 0; d < dang; d++) {
        const { s } = ve(m, d);
        if (O[ten]) expect([s.w, s.h]).toEqual(O[ten]);
        const mo = Array.from({ length: s.w * s.h }, (_, i) => s.alpha(i % s.w, Math.floor(i / s.w))).filter((a) => a > 0 && a < 255); // prettier-ignore
        expect(mo.length, `${m}/${d} điểm mờ`).toBe(0);
        const p = diem(s);
        expect(p.filter((c) => c >= 0).length, `${m}/${d}`).toBeGreaterThan(18);
        if (!O[ten] || s.h > 16 || ten.startsWith("da_"))
          expect(p.slice(-2 * s.w).some((c) => c >= 0), `${m}/${d} chân`).toBe(true);
        khung.add(p.join());
        expect(diem(ve(m, d).s)).toEqual(p);
      }
    expect(khung.size).toBe(mau(ten) * dang);
  }); // prettier-ignore

  // md chờ ở `docs/canh-quan-cho/` tới khi bản đồ vào `shared/`; chuyển sang `docs/canh-quan/` thì `to-canh-quan.test.ts` tự kiểm sâu hơn
  const khung = veBanDo("han_giao_linh") as { name: string; kind: string; surf: Mat }[];
  const rows = parseCanhQuanMd(readFileSync(`${thuMucMd("han_giao_linh")}han_giao_linh.md`, "utf8")).rows as Record<string, Record<string, string>[]>; // prettier-ignore

  it("mỗi dòng md có hình, không hình nào mồ côi; tờ ghép không vượt trần ảnh", () => {
    const slug = (id: string) => id.split(".").pop()!;
    const md = [...rows["Cây"]!, ...rows["Thảm thực vật"]!, ...rows["Cảnh"]!].map((r) => slug(r.id!)); // prettier-ignore
    expect([...md].sort()).toEqual(LOAI.map(([t]) => t).sort());
    expect(new Set(khung.map((k) => k.name)).size).toBe(khung.length);
    const { dai } = xepTo(khung) as { dai: { tu: number } };
    expect(TILESET_CAO + dai.tu).toBeLessThanOrEqual(ANH_CAO_TOI_DA);
  });

  it("cây đúng khung Chân x 32, Cao x 16; không bị khung cắt ngọn hay cắt hai bên", () => {
    for (const r of rows["Cây"]!)
      for (const { name, surf: s } of khung.filter((k) => k.kind === r.id)) {
        expect([s.w, s.h], name).toEqual([Number(r["Chân"]![0]) * 32, Number(r["Cao"]) * 16]);
        const cot = (x: number) => Array.from({ length: s.h }, (_, y) => s.alpha(x, y)).filter(Boolean).length; // prettier-ignore
        const hang = Array.from({ length: s.h }, (_, y) => Array.from({ length: s.w }, (_, x) => s.alpha(x, y)).some(Boolean)); // prettier-ignore
        expect(hang[0], `${name} ngọn`).toBe(false);
        expect(s.h - hang.indexOf(true), `${name} cao`).toBeGreaterThan(s.h * 0.55);
        expect(Math.max(cot(0), cot(s.w - 1)), `${name} hai bên`).toBeLessThan(4);
      }
  });
});
