// Y phục mọi đợt trang phục khác nhau từng đôi (#2831). Trước đây mỗi tệp `trang-phuc-N.test.ts` tự so món mình với MỌI món cũ nên thời gian
// tăng theo bình phương số đợt và ca Test trên CI vượt hạn 15 phút (#3292); nay so đúng một lần ở đây, tệp từng đợt chỉ xét món của đợt đó.
import fs from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { frameLayers, LOOKS, OUTFIT_BAC } from "./compose.mjs";
import { MA_OUTFIT_KD } from "./do-khoi-dau.mjs";
import { DRAWN_DIRS, SHEET_ANIMS } from "./gen-avatar.mjs";
import { SIZES } from "./rig.mjs";

const CO = Object.values(SIZES as Record<string, any>).map((s) => [s.id, s] as const);
// mọi đợt lấy thẳng từ thư mục nên đợt mới tự được so, không phải khai thêm ở đây
const DOT = fs
  .readdirSync(fileURLToPath(new URL(".", import.meta.url)))
  .map((t) => Number(/^trang-phuc-(\d+)\.mjs$/.exec(t)?.[1]))
  .filter((n) => n >= 2)
  .sort((a, b) => a - b);
const MA = new Map<number, string[]>();
for (const n of DOT) MA.set(n, (await import(`./trang-phuc-${n}.mjs`))[`MA_OUTFIT_TP${n}`] ?? []);
const cua = (tu: number, den: number) =>
  [...MA].flatMap(([n, ds]) => (n >= tu && n <= den ? ds : []));
/** Khoá theo điểm nhìn thấy (vị trí + màu) của một lớp: hai món cùng khoá là hai món trùng hình. */
const khoa = (S: any, g: string, look: object, d: string, a: string, f: number) => {
  const s = (
    frameLayers(S, { ...(LOOKS as any)[g], ...look }, d, a, f).parts as any
  ).outfit.layer.paint();
  let k = "";
  for (let y = 0; y < s.h; y++)
    for (let x = 0; x < s.w; x++) k += s.alpha(x, y) ? `${s.rgb(x, y).toString(36)},` : ".";
  return k;
};
/** Báo rõ cặp nào trùng thay vì chỉ đếm. */
function khacNhau(ds: string[], ve: (m: string) => string, nhan: string) {
  const thay = new Map<string, string>();
  for (const m of ds) {
    const k = ve(m);
    if (thay.has(k)) expect.fail(`${nhan}: ${m} trùng hình với ${thay.get(k)}`);
    thay.set(k, m);
  }
}
const GOC = [...OUTFIT_BAC, ...MA_OUTFIT_KD] as string[];

describe("y phục: khác nhau giữa các đợt", () => {
  it("gom đủ mọi đợt, không mã nào trùng", () => {
    expect(DOT).toEqual(Array.from({ length: DOT.length }, (_, i) => i + 2));
    expect(DOT.length).toBeGreaterThanOrEqual(15);
    // từ đợt 11 chỉ còn áo choàng (mục 116): không có y phục
    for (const [n, ds] of MA) if (n <= 10) expect(ds.length, `đợt ${n}`).toBeGreaterThan(0);
    expect(cua(11, Infinity)).toEqual([]);
    const ds = [...GOC, ...cua(2, Infinity)];
    expect(new Set(ds).size).toBe(ds.length);
  });

  // chia theo cỡ và hướng để biết ngay chỗ hỏng
  for (const [id, S] of CO)
    for (const d of DRAWN_DIRS)
      it(`${id} ${d}: mọi áo khác nhau`, () => {
        for (const g of ["nam", "nu"])
          for (const [a, n] of Object.entries(SHEET_ANIMS as Record<string, number>))
            for (let f = 0; f < n; f++) {
              // khung đầu mỗi động tác so MỌI áo; các khung còn lại chỉ so tới đợt bảy cho nhẹ máy (áo cùng đợt so đủ mọi khung ở tệp của đợt)
              const ds = [...GOC, ...cua(2, f ? 7 : Infinity)];
              khacNhau(ds, (m) => khoa(S, g, { outfit: m }, d, a, f), `${g} ${d} ${a} ${f}`);
            }
      }, 60000);
});
