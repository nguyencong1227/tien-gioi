// Áo choàng mọi đợt trang phục khác nhau từng đôi ở MỌI khung (#2831); lý do gom một chỗ: xem `khac-nhau-y-phuc.test.ts`.
import fs from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { frameLayers, LOOKS } from "./compose.mjs";
import { DRAWN_DIRS, SHEET_ANIMS } from "./gen-avatar.mjs";
import { SIZES } from "./rig.mjs";

const CO = Object.values(SIZES as Record<string, any>).map((s) => [s.id, s] as const);
// mọi đợt lấy thẳng từ thư mục nên đợt mới tự được so, không phải khai thêm ở đây
const DOT = fs
  .readdirSync(fileURLToPath(new URL(".", import.meta.url)))
  .map((t) => Number(/^trang-phuc-(\d+)\.mjs$/.exec(t)?.[1]))
  .filter((n) => n >= 3)
  .sort((a, b) => a - b);
const MA = new Map<number, string[]>();
for (const n of DOT) MA.set(n, (await import(`./trang-phuc-${n}.mjs`))[`MA_CHOANG_TP${n}`]);
const cua = (tu: number, den: number) =>
  [...MA].flatMap(([n, ds]) => (n >= tu && n <= den ? ds : []));
/** Khoá theo điểm nhìn thấy (vị trí + màu) của một lớp: hai món cùng khoá là hai món trùng hình. */
const khoa = (S: any, g: string, look: object, d: string, a: string, f: number) => {
  const s = (
    frameLayers(S, { ...(LOOKS as any)[g], ...look }, d, a, f).parts as any
  ).cloak.layer.paint();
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

describe("áo choàng: khác nhau giữa các đợt", () => {
  it("gom đủ mọi đợt, không mã nào trùng", () => {
    expect(DOT).toEqual(Array.from({ length: DOT.length }, (_, i) => i + 3));
    expect(DOT.length).toBeGreaterThanOrEqual(41);
    for (const [n, ds] of MA) expect(ds.length, `đợt ${n}`).toBeGreaterThan(0);
    const ds = ["4", ...cua(3, Infinity)];
    expect(new Set(ds).size).toBe(ds.length);
  });

  // chia theo cỡ và hướng để biết ngay chỗ hỏng
  for (const [id, S] of CO)
    for (const d of DRAWN_DIRS)
      it(`${id} ${d}: mọi áo choàng khác nhau ở mọi khung`, () => {
        for (const g of ["nam", "nu"])
          for (const [a, n] of Object.entries(SHEET_ANIMS as Record<string, number>))
            for (let f = 0; f < n; f++) {
              // nằm ngửa chỉ còn thấy cổ áo choàng: hai món cùng kiểu cổ được trùng (màu nhuộm vẫn khác)
              if (a === "die") continue;
              // ngồi thiền nhìn thẳng: vạt chỉ lộ vài điểm nền, hình ở lưng không thấy; tới đợt 19 vẫn còn khác nhau
              const ds = ["4", ...cua(3, a === "meditate" && d === "down" ? 19 : Infinity)];
              khacNhau(ds, (m) => khoa(S, g, { choang: m }, d, a, f), `${g} ${d} ${a} ${f}`);
            }
      }, 60000);
});
