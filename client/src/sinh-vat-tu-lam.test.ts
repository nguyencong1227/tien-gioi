// SINH VẬT NỀN (#2901): hình ở `client/scripts/sinh-vat/`, CHỈ lên trang duyệt. Kiểm: repo khớp bản sinh, thẻ khai đủ, vùng có thật, và nghĩa của từng động tác.
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { MAP_STYLES } from "./gfx/map-style";

interface Khung {
  w: number;
  h: number;
  data: Uint8Array | Uint8ClampedArray;
}
interface Loai {
  ten: string;
  vung: string[];
  w: number;
  h: number;
  so_khung: number;
  neo: [number, number];
  chu_thich: string;
  dong_tac: { ten: string; khung: number; ms: number; lap: boolean }[];
  ve: (k: number) => Khung;
}
const url = (p: string) => new URL(p, import.meta.url);
const { SINH_VAT } = (await import(
  /* @vite-ignore */ url("../scripts/sinh-vat/sinh-vat.mjs").href
)) as { SINH_VAT: Record<string, Loai> };
const MA = Object.keys(SINH_VAT);
const REPO = fileURLToPath(url("../../docs/art/tu-lam/"));

/** Hộp bao phần có hình [x0, y0, x1, y1] (gồm hai đầu) và số điểm. */
function hop(f: Khung) {
  let [x0, y0, x1, y1, n] = [f.w, f.h, -1, -1, 0];
  for (let y = 0; y < f.h; y++)
    for (let x = 0; x < f.w; x++) {
      if (!f.data[(y * f.w + x) * 4 + 3]) continue;
      n++;
      [x0, y0, x1, y1] = [Math.min(x0, x), Math.min(y0, y), Math.max(x1, x), Math.max(y1, y)];
    }
  return { x0, y0, x1, y1, n };
}
const bo = (ma: string) => Array.from({ length: 8 }, (_, k) => SINH_VAT[ma]!.ve(k));

describe("sinh vật nền", () => {
  let out: string;
  beforeAll(() => {
    out = fs.mkdtempSync(path.join(os.tmpdir(), "tg-sv-"));
    execFileSync(
      process.execPath,
      [fileURLToPath(url("../scripts/sinh-vat/gen-sinh-vat.mjs")), "--tu-lam", out],
      { stdio: "pipe" },
    );
  }, 60_000);
  afterAll(() => fs.rmSync(out, { recursive: true, force: true }));

  it.each(MA)("%s: ảnh + thẻ trong repo khớp bản sinh, tệp nhẹ, vùng có thật", (ma) => {
    const v = SINH_VAT[ma]!;
    const a = fs.readFileSync(path.join(out, ma, "T.png"));
    expect(a.equals(fs.readFileSync(path.join(REPO, ma, "T.png")))).toBe(true);
    const doc = (d: string) =>
      JSON.parse(fs.readFileSync(path.join(d, "manifest.json"), "utf-8")).ma[ma];
    expect(doc(REPO)).toEqual(doc(out));
    expect(v.chu_thich.length).toBeLessThanOrEqual(200);
    expect(a.length).toBeLessThanOrEqual(4 * 1024);
    expect(v.dong_tac.reduce((t, d) => t + d.khung, 0)).toBe(v.so_khung);
    expect(v.vung.length).toBeGreaterThan(0);
    for (const id of v.vung) expect(Object.keys(MAP_STYLES)).toContain(id);
  });

  it.each(MA)("%s: hai khung liền nhau luôn khác, nhỏ hơn người chơi, không chạm mép", (ma) => {
    const F = bo(ma);
    for (const dau of [0, 4])
      for (let k = 0; k < 4; k++)
        expect(
          Buffer.from(F[dau + k]!.data).equals(Buffer.from(F[dau + ((k + 1) % 4)]!.data)),
          `khung ${dau + k}`,
        ).toBe(false);
    for (const f of F) {
      const h = hop(f);
      expect(h.n).toBeGreaterThan(20);
      expect(h.y1 - h.y0 + 1).toBeLessThanOrEqual(18); // tu sĩ cao 32-40 px
      expect(Math.min(h.x0, h.y0, f.w - 1 - h.x1, f.h - 1 - h.y1)).toBeGreaterThanOrEqual(0);
    }
  });

  it("con đứng dưới đất: bốn khung nghỉ chân đứng yên một mức", () => {
    for (const ma of MA) {
      const day = bo(ma)
        .slice(0, 4)
        .map((f) => hop(f).y1);
      expect(new Set(day).size, `${ma}: ${day}`).toBe(1);
      expect(Math.abs(day[0]! - SINH_VAT[ma]!.neo[1])).toBeLessThanOrEqual(1);
    }
  });

  it("bướm, chuồn chuồn, chim, quạ, hạc BAY, thỏ và sóc NHẢY rời mặt đất; cua, thằn lằn bám đất", () => {
    const roi = (ma: string) =>
      Math.min(
        ...bo(ma)
          .slice(4)
          .map((f) => SINH_VAT[ma]!.neo[1] - hop(f).y1),
      );
    for (const ma of ["SV-01", "SV-02", "SV-03", "SV-07", "SV-09"])
      expect(roi(ma), ma).toBeGreaterThanOrEqual(3);
    for (const [ma, cao] of [
      ["SV-04", 5],
      ["SV-10", 4],
    ] as const) {
      const day = bo(ma)
        .slice(4)
        .map((f) => hop(f).y1);
      expect(Math.max(...day) - Math.min(...day), ma).toBeGreaterThanOrEqual(cao);
    }
    for (const ma of ["SV-05", "SV-06"])
      for (const f of bo(ma).slice(4))
        expect(Math.abs(SINH_VAT[ma]!.neo[1] - hop(f).y1), ma).toBeLessThanOrEqual(1);
  });

  it("cá: nghỉ là bóng mờ dưới nước, quẫy thì có thân đặc vọt lên giữa chừng rồi chỉ còn bọt", () => {
    const F = bo("SV-08");
    const dac = (f: Khung) => {
      let n = 0;
      for (let i = 3; i < f.data.length; i += 4) if (f.data[i] === 255) n++;
      return n;
    };
    for (const f of F.slice(0, 4)) expect(dac(f)).toBe(0);
    for (const f of F.slice(4, 7)) expect(dac(f)).toBeGreaterThan(30);
    expect(dac(F[7]!)).toBe(0);
    expect(hop(F[5]!).y1).toBeLessThan(hop(F[4]!).y1 - 4);
    expect(hop(F[5]!).y1).toBeLessThan(hop(F[6]!).y1 - 4);
  });
});
