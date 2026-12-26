import { PROP_KINDS } from "@tien-gioi/shared";
import { describe, expect, it } from "vitest";
// @ts-expect-error mô-đun .mjs của công cụ dựng hình, không có kiểu
import { DAT_TAY, HINH } from "../../../scripts/canh-quan/vung/han-mai-lu.mjs";
// @ts-expect-error mô-đun .mjs của công cụ dựng hình, không có kiểu
import { VUNG } from "../../../scripts/canh-quan/to-canh-quan.mjs";

interface Tranh {
  w: number;
  h: number;
  dac(x: number, y: number): boolean;
  mau(x: number, y: number): number;
  s: { alpha(x: number, y: number): number };
}
const hinh = HINH as Record<string, { dang: number; ve(m: number, d: number): Tranh }>;
const diem = (t: Tranh) => {
  const ra: number[] = [];
  for (let y = 0; y < t.h; y++)
    for (let x = 0; x < t.w; x++) ra.push(t.dac(x, y) ? t.mau(x, y) : -1);
  return ra;
};

/** Hình cảnh quan phóng gấp đôi trong game; `PROP_KINDS` tính theo px thế giới. */
const PHONG = 2;

describe("Hình vùng ẩn Hàn Mai Lư (bản vẽ thử, #2655)", () => {
  it.each(Object.keys(hinh))("%s: điểm ảnh đặc hẳn, tất định, các dáng khác nhau", (slug) => {
    const { dang, ve } = hinh[slug];
    const cac = Array.from({ length: dang }, (_, d) => ve(0, d));
    for (const t of cac)
      for (let y = 0; y < t.h; y++)
        for (let x = 0; x < t.w; x++) expect([0, 255]).toContain(t.s.alpha(x, y));
    const anh = cac.map((t) => diem(t).join());
    expect(new Set(anh).size).toBe(dang);
    expect(diem(ve(0, 0)).join()).toBe(anh[0]);
    expect(diem(cac[0]).filter((c) => c >= 0).length).toBeGreaterThan(20);
  });

  it("cả bộ gọn trong ngân sách màu của một tờ cảnh quan", () => {
    const mau = new Set<number>();
    for (const [slug, h] of Object.entries(hinh))
      for (let m = 0; m < (slug === "mai_co" || slug === "co_suong" ? 2 : 1); m++)
        for (let d = 0; d < h.dang; d++) for (const c of diem(h.ve(m, d))) if (c >= 0) mau.add(c);
    expect(mau.size).toBeLessThanOrEqual(220);
  });

  it("cửa thất khớp `PROP_KINDS.cua_that`: lối giữa trống, đá phủ kín hai vùng chặn", () => {
    const t = hinh.cua_that!.ve(0, 0);
    const [w, h] = [PROP_KINDS.cua_that.w / PHONG, PROP_KINDS.cua_that.h / PHONG];
    expect([t.w, t.h]).toEqual([w, h]);
    // vùng chặn tính từ giữa cạnh đáy: đổi sang toạ độ hình
    const [trai, phai] = PROP_KINDS.cua_that.blocks.map((b) => ({
      x0: b.x / PHONG + w / 2,
      x1: (b.x + b.w) / PHONG + w / 2,
      y0: b.y / PHONG + h,
    }));
    const lam = new Set([0x14305a, 0x265688, 0x4286b8, 0x74b8dc, 0xb0e2f4, 0xeefcff]); // hơi lam + nhũ băng
    const la: string[] = [];
    // bỏ một điểm mỗi mép: nét viền của trụ
    for (let y = trai!.y0; y < h; y++)
      for (let x = trai!.x1 + 1; x < phai!.x0 - 1; x++)
        if (!t.dac(x, y) || !lam.has(t.mau(x, y))) la.push(`${x},${y}`);
    expect(la).toEqual([]);
    for (const x of [trai!.x1 - 1, phai!.x0])
      for (let y = trai!.y0; y < h - 2; y++)
        expect(t.dac(x, y), `trụ thủng ở ${x},${y}`).toBe(true);
  });

  it("mọi vật đặt tay của `PROP_KINDS` có đúng một hình, bằng nửa cỡ trong shared", () => {
    const bang = DAT_TAY as Record<string, { hinh: string; nen?: string }>;
    for (const [id, k] of Object.entries(PROP_KINDS)) {
      const t = hinh[bang[id]!.hinh]!.ve(0, 0);
      expect([id, t.w * PHONG, t.h * PHONG]).toEqual([id, k.w, k.h]);
    }
  });

  it("khe đá 48 x 44 như đã báo cho shared; nền trước khe có cánh mai, tuyết tan nối liền chân đá", () => {
    const { hinh: da, nen } = DAT_TAY.da_khe;
    const t = hinh[da]!.ve(0, 0);
    expect([t.w, t.h]).toEqual([48, 44]);
    const n = hinh[nen]!.ve(0, 0);
    expect(hinh[nen]!.dang).toBe(1);
    const mau = diem(n);
    expect(mau.filter((c) => c === 0xe890a8).length).toBeGreaterThanOrEqual(8);
    // vạt tuyết tan bắt đầu ngay dưới chân đá, thẳng khe (cột 24 của hình đá = cột 32 của nền)
    const dau = Array.from({ length: n.h }, (_, y) => y).find((y) => n.dac(32, y));
    expect(dau).toBeLessThanOrEqual(6);
  });

  it("chưa đăng ký vào bản đồ nào (chờ vùng mẫu được duyệt)", () => {
    expect(
      Object.values(VUNG as Record<string, { HINH: unknown }>).some((v) => v.HINH === HINH),
    ).toBe(false);
  });
});
