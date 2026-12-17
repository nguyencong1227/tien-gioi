// Loại bộ dựng hình thật + đường lùi Canvas2D cho ba lớp phủ nhuộm bằng `setTint` (#2149, từ #2130): Canvas2D KHÔNG có `setTint` nên ba lớp phủ trắng vẽ ra TRẮNG TINH.
import fs from "node:fs";
import { fileURLToPath } from "node:url";
import { afterEach, describe, expect, it } from "vitest";
import { planFog } from "./map-fog";
import { planLight } from "./map-light";
import { MAP_STYLES, styleOf } from "./map-style";
import { TIERS, buildProfile, type ProfileContext } from "./quality";
import {
  getRendererKind,
  overlayFlags,
  rendererKindOf,
  setRendererKind,
  type RendererKind,
} from "./renderer-kind";

// Phaser.CANVAS = 1, Phaser.WEBGL = 2 (mô-đun nhận hằng số vào, không nhập Phaser)
const C = { canvas: 1, webgl: 2 };

describe("rendererKindOf: đọc game.renderer.type (không tin)", () => {
  it("CANVAS -> canvas, WEBGL -> webgl; mọi giá trị khác (AUTO 0, HEADLESS 3, thiếu, chuỗi, null) -> unknown", () => {
    expect(rendererKindOf(1, C)).toBe("canvas");
    expect(rendererKindOf(2, C)).toBe("webgl");
    for (const bad of [0, 3, -1, undefined, null, "1", "canvas", Number.NaN, {}, [], true])
      expect(rendererKindOf(bad, C), String(bad)).toBe("unknown");
  });
});

describe("kho loại bộ dựng", () => {
  afterEach(() => setRendererKind("webgl"));
  it("mặc định webgl (giữ đúng hành vi cũ cho tới khi cảnh biết loại thật); set / get khớp", () => {
    expect(getRendererKind()).toBe("webgl");
    for (const k of ["canvas", "unknown", "webgl"] as RendererKind[]) {
      setRendererKind(k);
      expect(getRendererKind()).toBe(k);
    }
  });
});

const ctx = (): ProfileContext => ({
  mode: "auto",
  reducedMotion: false,
  batterySaver: false,
  form: "phone",
});

describe("overlayFlags: Canvas2D tắt ba lớp phủ dùng setTint", () => {
  it("canvas: ambient / vignette / fog / fogPatches đều tắt, KHÔNG đổi trường nào khác; webgl và unknown trả CHÍNH đối tượng vào", () => {
    for (const tier of TIERS) {
      const p = buildProfile(tier, ctx());
      const c = overlayFlags(p, "canvas");
      expect([c.ambient, c.vignette, c.fog, c.fogPatches]).toEqual([false, false, false, 0]);
      expect({
        ...c,
        ambient: p.ambient,
        vignette: p.vignette,
        fog: p.fog,
        fogPatches: p.fogPatches,
      }).toEqual(p);
      expect(overlayFlags(p, "webgl")).toBe(p);
      expect(overlayFlags(p, "unknown")).toBe(p);
    }
  });

  it("không đổi đối tượng đầu vào (hồ sơ chất lượng dùng chung)", () => {
    const p = buildProfile("high", ctx());
    const before = JSON.stringify(p);
    overlayFlags(p, "canvas");
    expect(JSON.stringify(p)).toBe(before);
    expect(p.ambient).toBe(true); // ca này cần bậc có lớp phủ, không thì ca trên vô nghĩa
  });

  it("chuỗi THẬT cảnh dùng (hồ sơ -> overlayFlags -> planLight / planFog): ở bậc Vừa trở lên, mọi bản đồ có lớp phủ trên WebGL và KHÔNG còn lớp nào trên Canvas2D", () => {
    for (const id of Object.keys(MAP_STYLES)) {
      const s = styleOf(id);
      for (const tier of ["mid", "high", "ultra"] as const) {
        const p = buildProfile(tier, ctx());
        const web = overlayFlags(p, "webgl");
        const can = overlayFlags(p, "canvas");
        // có gì để tắt: kiểu bản đồ có ánh sáng / sương thì WebGL dựng, Canvas không
        expect(
          planLight(s, web).ambient !== null || planLight(s, web).vignette !== null,
          `${id}/${tier} webgl`,
        ).toBe(true);
        expect(planLight(s, can), `${id}/${tier} canvas`).toEqual({
          ambient: null,
          vignette: null,
        });
        expect(planFog(s.fog, can), `${id}/${tier} canvas`).toBeNull();
      }
    }
  });
});

describe("nối dây ở WorldScene (đột biến bỏ nhánh Canvas phải đỏ ở đây hoặc ở E2E)", () => {
  const src = fs.readFileSync(
    fileURLToPath(new URL("../scenes/WorldScene.ts", import.meta.url)),
    "utf-8",
  );
  it("mọi lần gọi planLight / planFog trong cảnh đều đi qua overlayFlags(getQuality(), getRendererKind())", () => {
    const calls = [...src.matchAll(/\b(planLight|planFog)\(/g)];
    expect(calls.length).toBeGreaterThanOrEqual(2);
    for (const m of calls) {
      const rest = src.slice(m.index!, m.index! + 220);
      expect(rest, m[1]).toMatch(/overlayFlags\(\s*getQuality\(\),\s*getRendererKind\(\)\s*\)/);
    }
  });

  it("cảnh đọc game.renderer.type TRƯỚC khi dựng bất kỳ lớp phủ nào: detectRenderer() là việc đầu tiên của create()", () => {
    const i = src.indexOf("  create() {");
    expect(i).toBeGreaterThan(0);
    const body = src.slice(i, i + 400);
    expect(body.indexOf("this.detectRenderer()")).toBeGreaterThan(0);
    expect(body.indexOf("this.detectRenderer()")).toBeLessThan(body.indexOf("makeTextures(this)"));
    expect(src).toMatch(/rendererKindOf\(this\.sys\.game\.renderer\?\.type,/);
    // và GHI kết quả vào kho (đột biến "đọc xong rồi bỏ" sống nếu chỉ kiểm dòng đọc)
    expect(src).toMatch(/setRendererKind\(kind\)/);
  });
});
