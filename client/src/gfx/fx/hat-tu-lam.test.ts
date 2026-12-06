// MỘT nguồn sự thật cho hình bốn khung hạt tự làm (#1829, M2; điều kiện của A ở #1894): bản TS chạy trong game (`hat-tu-lam.ts`, ghi vào atlas lúc chạy) phải ra ĐÚNG từng
// điểm ảnh của bản Node (`hatTuLam` ở `client/scripts/gen-assets.mjs`, dùng cho ảnh so sánh / trang duyệt). Sửa hình một bên mà quên bên kia là đỏ.
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import zlib from "node:zlib";
import { beforeAll, describe, expect, it } from "vitest";
import {
  HAT_ALPHA,
  HAT_GRID,
  HAT_PX,
  HAT_TU_LAM_FRAMES,
  hatTuLamLevels,
  hatTuLamRgba,
} from "./hat-tu-lam";
import { FX_FRAMES } from "./recipes";

/** Giải mã PNG do `Surface.toPNG` ghi (RGBA 8 bit, lọc 0). */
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
const SCRIPT = fileURLToPath(new URL("../../../scripts/gen-assets.mjs", import.meta.url));
const REPO_TU_LAM = fileURLToPath(new URL("../../../../docs/art/tu-lam/", import.meta.url));

const node: Record<string, { w: number; h: number; data: Uint8Array }> = {};
beforeAll(() => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "tg-hat-khop-"));
  execFileSync(process.execPath, [SCRIPT, "--xem-thu-tu-lam", dir], { stdio: "pipe" });
  for (const n of FX_FRAMES) node[n] = decode(fs.readFileSync(path.join(dir, `hat-moi-${n}.png`)));
  fs.rmSync(dir, { recursive: true, force: true });
}, 60000);

describe("hat-tu-lam.ts (bản trong game) khớp `hatTuLam` của gen-assets.mjs (bản Node)", () => {
  it("bốn khung có bản tự làm đúng như A chốt; `smoke` và `petal` KHÔNG có (giữ bản mềm)", () => {
    expect([...HAT_TU_LAM_FRAMES]).toEqual(["dot", "spark", "ring", "ember"]);
    for (const n of ["smoke", "petal"] as const) {
      expect(hatTuLamRgba(n)).toBeNull();
      expect(hatTuLamLevels(n)).toBeNull();
    }
    for (const n of HAT_TU_LAM_FRAMES) expect(FX_FRAMES).toContain(n);
  });

  it.each([...HAT_TU_LAM_FRAMES])(
    "%s: 32x32 RGBA trùng TỪNG điểm ảnh với PNG của kịch bản",
    (n) => {
      const a = hatTuLamRgba(n)!;
      const b = node[n]!;
      expect([b.w, b.h]).toEqual([HAT_PX, HAT_PX]);
      expect(a.length).toBe(b.data.length);
      let khac = 0;
      for (let i = 0; i < a.length; i += 4) {
        // điểm trong suốt: chỉ so độ trong (màu dưới điểm trong suốt không có nghĩa)
        if (a[i + 3] !== b.data[i + 3]) khac++;
        else if (
          a[i + 3] &&
          (a[i] !== b.data[i] || a[i + 1] !== b.data[i + 1] || a[i + 2] !== b.data[i + 2])
        )
          khac++;
      }
      expect(khac).toBe(0);
    },
  );

  it.each([...HAT_TU_LAM_FRAMES])(
    "%s: lưới 16x16, nấc 0..3, mép lưới trống, có ít nhất 10 ô",
    (n) => {
      const lv = hatTuLamLevels(n)!;
      expect(lv.length).toBe(HAT_GRID * HAT_GRID);
      let o = 0;
      for (let gy = 0; gy < HAT_GRID; gy++)
        for (let gx = 0; gx < HAT_GRID; gx++) {
          const v = lv[gy * HAT_GRID + gx]!;
          expect(v).toBeGreaterThanOrEqual(0);
          expect(v).toBeLessThanOrEqual(3);
          if (gx === 0 || gy === 0 || gx === 15 || gy === 15) expect(v, `${gx},${gy}`).toBe(0);
          if (v) o++;
        }
      expect(o).toBeGreaterThanOrEqual(10);
      expect([...HAT_ALPHA]).toEqual([0, 85, 170, 255]);
    },
  );

  it("trang duyệt HAT-01: dải T.png = đúng BỐN khung đã nối (thứ tự `HAT_TU_LAM_FRAMES`) trên nền tối; chú thích ghi cách thử `?fx=tulam`; tệp trong repo khớp manifest", () => {
    const m = JSON.parse(fs.readFileSync(`${REPO_TU_LAM}manifest.json`, "utf-8")) as {
      ma: Record<
        string,
        {
          doi_tuong?: string;
          hien_tai?: { anh: string };
          phuong_an: { anh: string; co_goc: number[]; chu_thich: string }[];
        }
      >;
    };
    const e = m.ma["HAT-01"]!;
    expect(e.doi_tuong).toMatch(/Hạt hiệu ứng/);
    expect(e.hien_tai?.anh).toBe("HAT-01/hien-tai.png");
    expect(e.phuong_an).toHaveLength(1);
    const t = e.phuong_an[0]!;
    expect(t.co_goc).toEqual([HAT_TU_LAM_FRAMES.length * HAT_PX, HAT_PX]);
    expect(t.chu_thich).toContain("?fx=tulam");
    expect(t.chu_thich.length).toBeLessThanOrEqual(200);
    const T = decode(fs.readFileSync(`${REPO_TU_LAM}HAT-01/T.png`));
    expect([T.w, T.h]).toEqual([HAT_TU_LAM_FRAMES.length * HAT_PX, HAT_PX]);
    const BG = [0x23, 0x26, 0x2c];
    HAT_TU_LAM_FRAMES.forEach((n, k) => {
      const a = hatTuLamRgba(n)!;
      for (let y = 0; y < HAT_PX; y++)
        for (let x = 0; x < HAT_PX; x++) {
          const al = a[(y * HAT_PX + x) * 4 + 3]! / 255;
          const i = (y * T.w + k * HAT_PX + x) * 4;
          // khung trắng thuần hoà lên nền tối đặc
          for (let c = 0; c < 3; c++)
            expect(
              Math.abs(T.data[i + c]! - Math.round(255 * al + BG[c]! * (1 - al))),
              `${n} ${x},${y}`,
            ).toBeLessThanOrEqual(1);
          expect(T.data[i + 3]).toBe(255);
        }
    });
    expect(fs.existsSync(`${REPO_TU_LAM}HAT-01/hien-tai.png`)).toBe(true);
  });
});
