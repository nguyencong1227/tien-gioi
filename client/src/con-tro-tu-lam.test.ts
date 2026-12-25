// Con trỏ chuột kiếm ngọc TRONG GAME (UI-05; người dùng duyệt 25/12/2026, mục 102.2, #2840). Hình do `giao-dien/ui.mjs` vẽ (cùng mã với bản ở trang duyệt, test `ui-tu-lam.test.ts`);
// `gen-assets.mjs` ghi ba tệp 32x32 vào `public/assets/cursor/`, `style.css` dùng qua biến `--con-tro-*` CHỈ ở máy có chuột. Test này canh phần NỐI: tệp khớp hình đã duyệt từng điểm,
// điểm bấm khớp mũi kiếm, và không còn khai báo `cursor:` cứng nào đi vòng qua ba biến.
import fs from "node:fs";
import { fileURLToPath } from "node:url";
import zlib from "node:zlib";
import { describe, expect, it } from "vitest";

const SRC = fileURLToPath(new URL(".", import.meta.url));
const CURSOR_DIR = fileURLToPath(new URL("../public/assets/cursor/", import.meta.url));
const css = (f: string) => fs.readFileSync(`${SRC}${f}`, "utf8");
/** CSS bỏ chú thích (có chữ "cursor: pointer" trong lời giải thích). */
const code = (f: string) => css(f).replace(/\/\*[\s\S]*?\*\//g, "");

/** Giải mã PNG RGBA 8 bit, bộ lọc None (đúng bộ mã hoá `Surface.toPNG`). */
function decode(b: Buffer): { w: number; h: number; data: Uint8Array } {
  const idat: Buffer[] = [];
  for (let off = 8; off < b.length;) {
    const len = b.readUInt32BE(off);
    if (b.toString("ascii", off + 4, off + 8) === "IDAT")
      idat.push(b.subarray(off + 8, off + 8 + len));
    off += 12 + len;
  }
  const w = b.readUInt32BE(16);
  const h = b.readUInt32BE(20);
  const raw = zlib.inflateSync(Buffer.concat(idat));
  const data = new Uint8Array(w * h * 4);
  for (let y = 0; y < h; y++) raw.copy(data, y * w * 4, y * (w * 4 + 1) + 1, (y + 1) * (w * 4 + 1));
  return { w, h, data };
}

const TEP = { default: "thuong", pointer: "bam", "not-allowed": "cam" } as const;

describe("con trỏ kiếm ngọc trong game (UI-05, #2840)", () => {
  it("ba tệp assets/cursor/*.png: 32x32 và KHỚP TỪNG ĐIỂM với hình đã duyệt do `veConTro` vẽ", async () => {
    // @ts-expect-error mô-đun .mjs của kịch bản không có tệp khai báo kiểu
    const ui = (await import("../scripts/giao-dien/ui.mjs")) as unknown as {
      CON_TRO: { w: number; h: number; diem: [number, number] };
      KHUNG_CON_TRO: (keyof typeof TEP)[];
      veConTro: (k: string) => { data: Uint8Array };
    };
    expect(ui.KHUNG_CON_TRO).toEqual(["default", "pointer", "not-allowed"]);
    for (const kieu of ui.KHUNG_CON_TRO) {
      const f = decode(fs.readFileSync(`${CURSOR_DIR}${TEP[kieu]}.png`));
      expect([f.w, f.h], kieu).toEqual([ui.CON_TRO.w, ui.CON_TRO.h]);
      const ve = ui.veConTro(kieu);
      expect(Buffer.from(f.data).equals(Buffer.from(ve.data)), `${kieu}: lệch điểm ảnh`).toBe(true);
    }
  });

  it("điểm bấm trong CSS (`1 1`) = `CON_TRO.diem` ở CẢ ba biến, và biến chỉ được định nghĩa trong khối `@media (hover: hover) and (pointer: fine)`", async () => {
    // @ts-expect-error mô-đun .mjs của kịch bản không có tệp khai báo kiểu
    const ui = (await import("../scripts/giao-dien/ui.mjs")) as unknown as {
      CON_TRO: { diem: [number, number] };
    };
    const [dx, dy] = ui.CON_TRO.diem;
    const c = code("style.css");
    for (const [ten, tep, du] of [
      ["thuong", "thuong", "default"],
      ["bam", "bam", "pointer"],
      ["cam", "cam", "not-allowed"],
    ] as const) {
      const re = new RegExp(
        `--con-tro-${ten}:\\s*url\\("/assets/cursor/${tep}\\.png"\\)\\s+${dx}\\s+${dy},\\s*${du};`,
      );
      expect(c, `thiếu / sai biến --con-tro-${ten}`).toMatch(re);
    }
    const m = /@media \(hover: hover\) and \(pointer: fine\) \{\s*:root \{([\s\S]*?)\n {2}\}/.exec(
      c,
    );
    expect(m, "mất khối :root trong @media (hover: hover) and (pointer: fine)").not.toBeNull();
    expect(m![1]).toContain("--con-tro-thuong");
    expect(m![1]).toContain("--con-tro-bam");
    expect(m![1]).toContain("--con-tro-cam");
    // ngoài khối đó KHÔNG có nơi nào khác định nghĩa biến (máy cảm ứng phải rơi về giá trị dự phòng của var())
    expect(c.match(/--con-tro-(thuong|bam|cam):\s*url/g)?.length).toBe(3);
  });

  it("mọi `cursor: pointer / not-allowed / default` đều đi qua biến (có giá trị dự phòng đúng kiểu); không còn khai báo cứng", () => {
    for (const f of ["style.css", "gd-tulam.css"]) {
      const c = code(f);
      expect(c, `${f}: còn cursor cứng`).not.toMatch(
        /cursor:\s*(pointer|not-allowed|default)\b(\s*!important)?\s*;/,
      );
      for (const [kw, bien] of [
        ["pointer", "bam"],
        ["not-allowed", "cam"],
        ["default", "thuong"],
      ] as const) {
        for (const m of c.matchAll(/cursor:\s*var\(([^;]*)\)/g)) {
          const [ten, du] = m[1]!.split(",").map((x) => x.trim());
          // ngoại lệ DUY NHẤT không dự phòng: `html { cursor: var(--con-tro-thuong) }` trong chính khối máy có chuột (biến định nghĩa ngay đó)
          if (ten === `--con-tro-${bien}` && du !== undefined)
            expect(du, `${f}: dự phòng của ${ten}`).toBe(kw);
        }
      }
    }
    // chỉ MỘT chỗ dùng biến không dự phòng (quy tắc `html`)
    expect(code("style.css").match(/cursor:\s*var\(--con-tro-[a-z]+\)/g)?.length).toBe(1);
    // dùng đủ cả ba
    const all = code("style.css") + code("gd-tulam.css");
    for (const b of ["bam", "cam", "thuong"]) expect(all).toContain(`var(--con-tro-${b},`);
  });

  it("ô nhập chữ giữ con trỏ chữ I trong khối máy có chuột (con trỏ kiếm kế thừa từ `html` không được che chỗ gõ)", () => {
    const c = code("style.css");
    expect(c).toMatch(/html \{\s*cursor: var\(--con-tro-thuong\);\s*\}/);
    expect(c).toMatch(/textarea,\s*\[contenteditable="true"\]\s*\)\s*\{\s*cursor: text;\s*\}/);
  });
});
