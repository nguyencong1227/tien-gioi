// Tờ PHI KIẾM và vệt gió (mục 138.6): ghép lại từ tờ + bảng chỗ đặt ra đúng từng điểm ảnh của hình đã duyệt, chỉ dùng màu nhuộm được, texture đủ nhỏ.
import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { FIXED_RAMPS, MARKER_RAMPS } from "../../src/gfx/avatar/dye";
// @ts-expect-error mô-đun .mjs không có khai báo kiểu
import { choKiem, NGU_KIEM, O_KIEM, tuTheNguKiem } from "./ngu-kiem.mjs";
// @ts-expect-error mô-đun .mjs không có khai báo kiểu
import { DIR_PHI_KIEM, KHI, kiemVien, tepPhiKiem, vetKhi } from "./phi-kiem.mjs";
// @ts-expect-error mô-đun .mjs không có khai báo kiểu
import { decodePNG, Surface } from "./surface.mjs";

type Ta = { o: [number, number]; cot: number; neo: [number, number] };
type O = [number, number, number, 1?] | null;
const doc = (t: string) => fs.readFileSync(path.join(DIR_PHI_KIEM, t));
const B = JSON.parse(doc("phi-kiem.json").toString()) as {
  huong: string[];
  kiem: Ta;
  gio: Ta;
  khung: Record<string, Record<string, O[]>>;
};
const KIEM = decodePNG(doc("phi-kiem.png"));
const GIO = decodePNG(doc("vet-gio.png"));
const N = 160; // khung nháp: chỗ đứng dưới đất ở (80, 110)
const [GX, GY] = [80, 110];
/** Việc client sẽ làm: lấy ô (cột, hàng) của tờ, đặt neo của ô vào (x, y). */
function dat(to: any, ta: Ta, cot: number, hang: number, x: number, y: number) {
  const o = new Surface(N, N);
  const [w, h] = ta.o;
  for (let j = 0; j < h; j++)
    for (let i = 0; i < w; i++) {
      const s = ((hang * h + j) * to.w + cot * w + i) * 4;
      const t = ((y - ta.neo[1] + j) * N + x - ta.neo[0] + i) * 4;
      if (to.data[s + 3]) o.data.set(to.data.subarray(s, s + 4), t);
    }
  return Buffer.from(o.data);
}
const moi = (fn: (a: string, d: string, r: number, f: number, k: any, o: O) => void) => {
  for (const [a, { khung }] of Object.entries(NGU_KIEM) as [string, { khung: number }][])
    B.huong.forEach((d, r) => {
      const ds = B.khung[`ngu_${a}`]![d]!;
      expect(ds, `${a} ${d}`).toHaveLength(khung);
      ds.forEach((o, f) => fn(a, d, r, f, tuTheNguKiem(a, f, d).kiemBay, o));
    });
};

describe("tờ phi kiếm", () => {
  it("sinh lại không lệch", () => {
    for (const [t, noi] of Object.entries(tepPhiKiem() as Record<string, string | Buffer>))
      expect(Buffer.from(noi as string).equals(doc(t)), t).toBe(true);
  });

  it("ghép từ tờ + bảng ra đúng từng điểm của hình đã duyệt; chưa phóng kiếm thì không có ô", () => {
    let so = 0;
    const loi: string[] = [];
    moi((a, d, r, f, k, o) => {
      expect(o === null, `${a} ${d} ${f}`).toBe(k === null);
      if (!o) return;
      so++;
      const c = choKiem(k, d);
      const goc = new Surface(N, N);
      const im = kiemVien(d, k);
      const [x0, y0] = [GX + c.x - O_KIEM / 2, GY + c.y - O_KIEM / 2];
      for (let y = 0; y < O_KIEM; y++)
        goc.data.set(im.data.subarray(y * O_KIEM * 4, (y + 1) * O_KIEM * 4), ((y0 + y) * N + x0) * 4); // prettier-ignore
      if (!dat(KIEM, B.kiem, o[0], r, GX + o[1], GY + o[2]).equals(Buffer.from(goc.data)))
        loi.push(`${a} ${d} ${f}`);
    });
    expect(loi).toEqual([]);
    expect(so).toBe(5 * (10 + 8 + 6 + 7));
  });

  it("kiếm vẽ trên người đúng lúc đang lượn trước mặt (phóng ra, thu về), không bao giờ khi đang đứng trên kiếm", () => {
    const tren = new Set<string>();
    moi((a, d, _r, f, _k, o) => void (o?.[3] && tren.add(`${a}#${f} ${d}`)));
    const ks = ["cat_canh#2", "cat_canh#3", "dap#5", "dap#6"];
    expect([...tren].sort()).toEqual(
      ks.flatMap((k) => ["down", "down_right"].map((d) => `${k} ${d}`)).sort(),
    );
  });

  it("vệt gió khi bay tới: đúng từng điểm, đủ tám khung khác nhau ở mỗi hướng", () => {
    B.huong.forEach((d, r) => {
      const khac = new Set<string>();
      for (let f = 0; f < NGU_KIEM.bay.khung; f++) {
        const goc = vetKhi(N, N, GX, GY, d, f);
        const ra = dat(GIO, B.gio, f, r, GX, GY);
        expect(ra.equals(Buffer.from(goc.data)), `${d} ${f}`).toBe(true);
        khac.add(ra.toString("base64"));
      }
      expect(khac.size, d).toBe(NGU_KIEM.bay.khung);
    });
  });

  it("điểm đặc của kiếm chỉ mang màu quy ước (nhuộm được theo kiếm), viền khí thì bán trong suốt", () => {
    const duoc = new Set([...Object.values(MARKER_RAMPS), ...FIXED_RAMPS].flat());
    const dem = { main: 0, sub: 0, vien: 0 };
    for (let i = 0; i < KIEM.data.length; i += 4) {
      const a = KIEM.data[i + 3];
      if (!a) continue;
      const c = (KIEM.data[i] << 16) | (KIEM.data[i + 1] << 8) | KIEM.data[i + 2];
      if (a < 255) {
        expect(c).toBe(KHI);
        dem.vien++;
        continue;
      }
      expect(duoc.has(c), c.toString(16)).toBe(true);
      if (MARKER_RAMPS.main.includes(c)) dem.main++;
      if (MARKER_RAMPS.sub.includes(c)) dem.sub++;
    }
    for (const [k, n] of Object.entries(dem)) expect(n, k).toBeGreaterThan(100);
  });

  it("nhẹ: hai tờ cộng lại dưới 2,5 MB khi lên GPU, cạnh không quá 2048", () => {
    for (const t of [KIEM, GIO]) expect(Math.max(t.w, t.h)).toBeLessThanOrEqual(2048);
    expect((KIEM.w * KIEM.h + GIO.w * GIO.h) * 4).toBeLessThan(2.5 * 1024 * 1024);
  });
});
