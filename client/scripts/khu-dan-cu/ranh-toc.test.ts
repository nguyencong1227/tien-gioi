import { describe, expect, it } from "vitest";
// @ts-expect-error mô-đun .mjs không có khai báo kiểu
import { congPhuong } from "./cong-phuong.mjs";
// @ts-expect-error mô-đun .mjs không có khai báo kiểu
import { congGiao, raoGiaoDoc, raoGiaoNgang } from "./giao-toc.mjs";
// @ts-expect-error mô-đun .mjs không có khai báo kiểu
import { congToc, raoTocDoc, raoTocNgang, TOC } from "./ranh-toc.mjs";

const O = 16;
interface Hinh {
  w: number;
  h: number;
  dac(x: number, y: number): boolean;
  mau(x: number, y: number): number;
}
const dem = (t: Hinh, x: number, y0 = 0) => {
  let n = 0;
  for (let y = y0; y < t.h; y++) if (t.dac(x, y)) n++;
  return n;
};
/** Số điểm chạm mép trên, trái, phải của khung (hình bị cắt). */
const cat = (t: Hinh) => {
  let n = dem(t, 0) + dem(t, t.w - 1);
  for (let x = 0; x < t.w; x++) if (t.dac(x, 0)) n++;
  return n;
};
const chamDay = (t: Hinh) => Array.from({ length: t.w }, (_, x) => t.dac(x, t.h - 1)).some(Boolean);
const chu = (t: Hinh) => {
  let s = "";
  for (let y = 0; y < t.h; y++)
    for (let x = 0; x < t.w; x++) s += t.dac(x, y) ? `${t.mau(x, y).toString(36)},` : ".";
  return s;
};

const CONG: [string, (rong: number) => Hinh][] = [
  ...(TOC as string[]).map((k): [string, (r: number) => Hinh] => [k, (r) => congToc(k, r)]),
  ["Giao tộc", (r) => congGiao(r)],
  ["bài phường", (r) => congPhuong(undefined, r)],
];

describe.each(CONG)("cổng %s (mục 114)", (_ten, ve) => {
  it.each([3, 4])(
    "rộng %i ô: lòng trống cho người đi, chân gọn trong 1 ô, không bị cắt",
    (rong) => {
      const t = ve(rong);
      const [cx, r] = [t.w / 2, (rong * O) / 2];
      expect(cat(t)).toBe(0);
      expect(chamDay(t)).toBe(true);
      // người cao 20 điểm: 30 điểm từ đất lên phải trống (chừa viền 2 điểm sát chân cổng)
      for (let x = cx - r + 2; x < cx + r - 2; x++) expect(dem(t, x, t.h - 30), `cột ${x}`).toBe(0);
      for (let x = 0; x < t.w; x++)
        if (Math.abs(x + 0.5 - cx) > r + O + 2) expect(dem(t, x, t.h - 30), `cột ${x}`).toBe(0);
      // mỗi bên có chân thật, đứng từ đất lên
      for (const h of [-1, 1]) {
        let cao = 0;
        for (let k = 1; k < O; k++) cao = Math.max(cao, dem(t, Math.floor(cx + h * (r + k)), t.h - 30)); // prettier-ignore
        expect(cao).toBeGreaterThanOrEqual(28);
      }
    },
  );
});

const RAO: [string, (n: number) => Hinh, (n: number) => Hinh][] = [
  ...(TOC as string[]).map((k): (typeof RAO)[number] => [
    k,
    (n) => raoTocNgang(k, n),
    (n) => raoTocDoc(k, n),
  ]),
  ["giao", raoGiaoNgang, raoGiaoDoc],
];
describe.each(RAO)("rào tộc %s (mục 114)", (_k, ngang, doc) => {
  it("ngang: đúng số ô, chạm đất, không có khe người chui lọt", () => {
    for (const n of [1, 2, 5]) {
      const t = ngang(n);
      expect(t.w).toBe(n * O);
      expect(chamDay(t)).toBe(true);
      for (let x = 0; x < t.w; x++) expect(dem(t, x), `cột ${x}`).toBeGreaterThan(0);
    }
  });
  it("dọc: dài theo số ô, liền từ đầu tới cuối, không bị cắt", () => {
    for (const n of [1, 4]) {
      const t = doc(n);
      expect(t.h).toBe(n * O + 30);
      expect(cat(t)).toBe(0);
      expect(chamDay(t)).toBe(true);
      for (let y = 14; y < t.h; y++)
        expect(Array.from({ length: t.w }, (_, x) => t.dac(x, y)).some(Boolean), `hàng ${y}`).toBe(true); // prettier-ignore
    }
  });
});

it.each([
  ["ran", 1],
  ["vuon", 2],
])("tường liền mặt %s: hai đoạn ghép cạnh nhau không gãy bậc ở chỗ nối", (k, lech) => {
  for (const n of [1, 2, 3]) {
    const t: Hinh = raoTocNgang(k, n);
    const dinh = (x: number) => Array.from({ length: t.h }, (_, y) => t.dac(x, y)).indexOf(true);
    expect(Math.abs(dinh(0) - dinh(t.w - 1)), `${n} ô`).toBeLessThanOrEqual(lech as number);
  }
});

it("năm tộc năm bộ hình khác nhau, vẽ lại ra đúng hình cũ", () => {
  for (const ve of [congToc, raoTocNgang, raoTocDoc]) {
    const ds = (TOC as string[]).map((k) => chu(ve(k)));
    expect(new Set(ds).size).toBe(5);
    expect((TOC as string[]).map((k) => chu(ve(k)))).toEqual(ds);
  }
});

it("rào dọc cáo: từng đuôi tách nhau, giữa hai chót trắng luôn lộ phần cam", () => {
  const t: Hinh = raoTocDoc("cao", 4);
  const trang = (y: number) =>
    Array.from({ length: t.w }, (_, x) => t.dac(x, y) && (t.mau(x, y) & 255) > 0x98).some(Boolean);
  let [doan, dai] = [0, 0];
  for (let y = 0; y < t.h; y++) {
    if (!trang(y)) dai++;
    else {
      if (dai >= 3 && y > 20) doan++;
      dai = 0;
    }
  }
  expect(doan).toBe(4);
});
