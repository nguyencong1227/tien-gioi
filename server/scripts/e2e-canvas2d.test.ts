import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import {
  MAX_CORNER_LUMA,
  MAX_MEAN_LUMA,
  MIN_COLOR_BUCKETS,
  MIN_FRAME_STDDEV,
  analyzeCanvasFrame,
  measureCanvasExpr,
} from "./e2e-canvas2d.js";

const here = path.dirname(fileURLToPath(import.meta.url));
const scriptSrc = readFileSync(path.join(here, "e2e-canvas2d.ts"), "utf8");

/** Tạo bộ đệm RGBA đồng nhất một màu (r, g, b, 255). */
function solidFrame(w: number, h: number, r: number, g: number, b: number): Uint8ClampedArray {
  const out = new Uint8ClampedArray(w * h * 4);
  for (let i = 0; i < out.length; i += 4) {
    out[i] = r;
    out[i + 1] = g;
    out[i + 2] = b;
    out[i + 3] = 255;
  }
  return out;
}

/** Tạo bộ đệm RGBA đa sắc độ giả lập cảnh game có nền, cây, nhân vật và HUD. */
function richFrame(w: number, h: number): Uint8ClampedArray {
  const out = new Uint8ClampedArray(w * h * 4);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const i = (y * w + x) * 4;
      out[i] = (x * 7 + y * 3) & 0xff;
      out[i + 1] = (x * 5 + y * 11 + 40) & 0xff;
      out[i + 2] = (x * 13 + y * 2 + 80) & 0xff;
      out[i + 3] = 255;
    }
  }
  return out;
}

describe("e2e-canvas2d: phân tích khung hình Canvas2D (#2149, #3392)", () => {
  it("khung hình 1 màu trơn (đen, trắng hoặc màu nền) bị đánh dấu isBlank = true", () => {
    for (const [r, g, b] of [
      [0, 0, 0],
      [255, 255, 255],
      [43, 38, 32],
    ] as const) {
      const s = analyzeCanvasFrame(solidFrame(64, 64, r, g, b), 64, 64);
      expect(s.isBlank).toBe(true);
      expect(s.stddev).toBeCloseTo(0, 4);
      expect(s.distinctBuckets).toBe(1);
    }
  });

  it("khung hình rỗng kích thước 0 bị đánh dấu isBlank = true", () => {
    const s = analyzeCanvasFrame(new Uint8ClampedArray(0), 0, 0);
    expect(s.isBlank).toBe(true);
  });

  it("khung hình trắng xoá toàn màn bị nhận diện gần trắng 100% và vượt trần chói", () => {
    const s = analyzeCanvasFrame(solidFrame(64, 64, 245, 245, 245), 64, 64);
    expect(s.nearWhite).toBe(1);
    expect(s.corners).toBeGreaterThan(MAX_CORNER_LUMA);
    expect(s.mean).toBeGreaterThan(MAX_MEAN_LUMA);
  });

  it("khung hình đa sắc độ (giả lập cảnh game) có isBlank = false, stddev và số nhóm màu vượt ngưỡng", () => {
    const s = analyzeCanvasFrame(richFrame(128, 128), 128, 128);
    expect(s.isBlank).toBe(false);
    expect(s.stddev).toBeGreaterThanOrEqual(MIN_FRAME_STDDEV);
    expect(s.distinctBuckets).toBeGreaterThanOrEqual(MIN_COLOR_BUCKETS);
    expect(s.mean).toBeGreaterThan(40);
    expect(s.mean).toBeLessThan(210);
  });

  it("khung hình có bốn góc trắng nhưng giữa tối vẫn bị phát hiện qua chỉ số corners", () => {
    const w = 100;
    const h = 100;
    const buf = solidFrame(w, h, 40, 50, 45);
    // Tô 4 góc 12x12 màu trắng tinh như lỗi setTint vignette
    for (const [x0, y0] of [
      [0, 0],
      [88, 0],
      [0, 88],
      [88, 88],
    ] as const) {
      for (let y = y0; y < y0 + 12; y++) {
        for (let x = x0; x < x0 + 12; x++) {
          const i = (y * w + x) * 4;
          buf[i] = 250;
          buf[i + 1] = 250;
          buf[i + 2] = 250;
        }
      }
    }
    const s = analyzeCanvasFrame(buf, w, h);
    expect(s.corners).toBeGreaterThan(MAX_CORNER_LUMA);
    expect(s.mean).toBeLessThan(MAX_MEAN_LUMA);
  });

  it("biểu thức chạy trong trình duyệt (measureCanvasExpr) chạy độc lập không cần biến ngoài và cho kết quả trùng khớp analyzeCanvasFrame", () => {
    const expr = measureCanvasExpr("mockCanvas");
    // Không chứa trợ giúp nội bộ của trình biên dịch (như __name của esbuild keepNames khi chạy dưới tsx)
    expect(expr).not.toContain("__name");
    const evalInPage = (canvas: unknown) => {
      // Đánh giá trong phạm vi cô lập như trang trình duyệt (chỉ có biến `mockCanvas`, không kế thừa biến module)
      const fn = new Function("mockCanvas", `return ${expr};`);
      return JSON.parse(String(fn(canvas)));
    };
    const makeMockCanvas = (w: number, h: number, data: Uint8ClampedArray) => ({
      width: w,
      height: h,
      getContext: (kind: string) =>
        kind === "2d" ? { getImageData: () => ({ data, width: w, height: h }) } : null,
    });

    const fourWhiteCorners = solidFrame(100, 100, 40, 50, 45);
    for (const [x0, y0] of [
      [0, 0],
      [88, 0],
      [0, 88],
      [88, 88],
    ] as const) {
      for (let y = y0; y < y0 + 12; y++) {
        for (let x = x0; x < x0 + 12; x++) {
          const i = (y * 100 + x) * 4;
          fourWhiteCorners[i] = 250;
          fourWhiteCorners[i + 1] = 250;
          fourWhiteCorners[i + 2] = 250;
        }
      }
    }

    // Khớp tuyệt đối trên nhiều mẫu khung hình: 1 màu, trắng xoá, đa sắc, 4 góc trắng
    const cases: readonly [string, number, number, Uint8ClampedArray][] = [
      ["đen trơn", 64, 64, solidFrame(64, 64, 0, 0, 0)],
      ["trắng xoá", 64, 64, solidFrame(64, 64, 245, 245, 245)],
      ["đa sắc độ", 128, 128, richFrame(128, 128)],
      ["4 góc trắng", 100, 100, fourWhiteCorners],
    ];
    for (const [label, w, h, data] of cases) {
      const expected = analyzeCanvasFrame(data, w, h);
      const got = evalInPage(makeMockCanvas(w, h, data));
      expect(got, `mẫu ${label}`).toEqual({ ok: true, ...expected });
    }

    // Trường hợp lỗi canvas null / kích thước 0 / không có context 2d
    expect(evalInPage(null).ok).toBe(false);
    expect(evalInPage({ width: 0, height: 0, getContext: () => null }).ok).toBe(false);
    expect(evalInPage({ width: 64, height: 64, getContext: () => null }).ok).toBe(false);
  });

  it("kịch bản e2e-canvas2d.ts phủ đủ các yêu cầu đường lùi Canvas2D của #3392 và khẳng định hiệu ứng / chữ sát thương J/K (không khớp nhầm comment)", () => {
    const codeOnly = scriptSrc.replace(/^\s*\/\/.*$/gm, "");
    expect(codeOnly).toContain('"--disable-3d-apis"');
    expect(codeOnly).toContain("type === 1");
    expect(codeOnly).toContain("ensureClientDist(repoRoot)");
    expect(codeOnly).toContain("analyzeCanvasFrameCore.toString()");
    expect(codeOnly).toContain('textures.exists("fx-atlas")');
    expect(codeOnly).toContain('bitmapFont.exists("fx-font")');
    expect(codeOnly).toContain("activeSlashes");
    expect(codeOnly).toContain("activeSwords");
    expect(codeOnly).toContain('c.type === "BitmapText"');
    expect(codeOnly).toContain("floatsCreated");
    expect(codeOnly).toContain("floatsActive");
    expect(codeOnly).toContain('shape: "circle"');
    expect(codeOnly).toContain('shape: "cone"');
    expect(codeOnly).toContain('shape: "line"');
    expect(codeOnly).toContain('kind: "bolt"');
    expect(codeOnly).toContain("skills-modal");
    expect(codeOnly).toContain("map-modal");
    expect(codeOnly).toContain("T.errors.length === 0");
  });
});
