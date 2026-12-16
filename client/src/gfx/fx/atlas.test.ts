// Atlas hạt sau công tắc `?fx=goc` | `?fx=tulam` (#1829, M2; điều kiện (b) của A ở #1893; MẶC ĐỊNH `tulam` từ mục 81, issue #2023): khi TẮT (`?fx=goc` hoặc `tuLam = false`) thì `ensureFxAtlas` phải phát ra ĐÚNG chuỗi lệnh canvas như trước khi có công tắc
// (băm chuỗi lệnh ghim ở `OFF_SHA`, đo trên `atlas.ts` của `main` trước PR này), không ghi điểm ảnh, không đổi bộ lọc texture. Khi BẬT: bốn khung ghi bằng điểm ảnh
// (đúng dữ liệu của `hat-tu-lam.ts`), `smoke` + `petal` vẫn vẽ bằng đường cũ; bộ lọc texture KHÔNG đổi ở cả hai bản (A chốt ở #1894: không ép NEAREST).
import crypto from "node:crypto";
import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("phaser", () => ({
  default: { Textures: { FilterMode: { LINEAR: 0, NEAREST: 1 } } },
}));

import { ensureFxAtlas, FX_ATLAS_KEY } from "./atlas";
import { resetFxVariantForTest } from "./fx-variant";
import { hatTuLamRgba, HAT_TU_LAM_FRAMES } from "./hat-tu-lam";
import { FX_FRAMES } from "./recipes";

/** Băm chuỗi lệnh canvas của `ensureFxAtlas` TRƯỚC khi có công tắc (đo bằng chính bộ ghi dưới đây trên `client/src/gfx/fx/atlas.ts` của `main`). */
const OFF_SHA = "3daf5cbfbd7728f4de01fca62d69700b1e6ecf9a020bf031a63b639e0a47bc40";

interface Rec {
  log: string[];
  puts: { x: number; y: number; data: Uint8ClampedArray }[];
  filters: number[];
  frames: [string, number, number, number, number][];
  refresh: number;
  created: [string, number, number][];
}

/** Cảnh giả: canvas ghi lại MỌI lệnh gọi + mọi lần gán thuộc tính (theo thứ tự), texture ghi `add` / `refresh` / `setFilter`. */
function fakeScene(exists = false) {
  const rec: Rec = { log: [], puts: [], filters: [], frames: [], refresh: 0, created: [] };
  const fmt = (v: unknown): string =>
    typeof v === "number" ? String(Math.round(v * 1e6) / 1e6) : typeof v === "string" ? v : "?";
  const state: Record<string, unknown> = {};
  const ctx = new Proxy(state, {
    set(t, k, v) {
      // gradient là đối tượng: ghi nhãn của nó
      rec.log.push(
        `set ${String(k)}=${typeof v === "object" && v ? (v as { tag: string }).tag : fmt(v)}`,
      );
      t[String(k)] = v;
      return true;
    },
    get(t, k) {
      const name = String(k);
      if (name in t) return t[name];
      if (name === "createRadialGradient")
        return (...a: number[]) => {
          const tag = `grad#${rec.log.length}`;
          rec.log.push(`createRadialGradient(${a.map(fmt).join(",")}) -> ${tag}`);
          return {
            tag,
            addColorStop: (o: number, c: string) =>
              rec.log.push(`${tag}.addColorStop(${fmt(o)},${c})`),
          };
        };
      if (name === "createImageData")
        return (w: number, h: number) => {
          rec.log.push(`createImageData(${w},${h})`);
          return { width: w, height: h, data: new Uint8ClampedArray(w * h * 4) };
        };
      if (name === "putImageData")
        return (im: { data: Uint8ClampedArray }, x: number, y: number) => {
          rec.log.push(`putImageData(${x},${y})`);
          rec.puts.push({ x, y, data: im.data });
        };
      return (...a: unknown[]) => {
        rec.log.push(`${name}(${a.map(fmt).join(",")})`);
      };
    },
  });
  const tex = {
    getContext: () => ctx,
    add: (n: string, _s: number, x: number, y: number, w: number, h: number) => {
      rec.frames.push([n, x, y, w, h]);
      rec.log.push(`add ${n} ${x},${y},${w},${h}`);
    },
    refresh: () => {
      rec.refresh++;
      rec.log.push("refresh");
    },
    setFilter: (f: number) => {
      rec.filters.push(f);
      rec.log.push(`setFilter(${f})`);
    },
  };
  const scene = {
    textures: {
      exists: (k: string) => exists && k === FX_ATLAS_KEY,
      createCanvas: (k: string, w: number, h: number) => {
        rec.created.push([k, w, h]);
        return tex;
      },
    },
  };
  return { scene: scene as never, rec };
}
const sha = (log: string[]) => crypto.createHash("sha256").update(log.join("\n")).digest("hex");

afterEach(() => {
  resetFxVariantForTest();
  vi.unstubAllGlobals();
});

describe("ensureFxAtlas: công tắc TẮT (`?fx=goc`) = giống hệt trước khi có công tắc", () => {
  it("`?fx=goc` (đọc từ URL, không truyền đối số): chuỗi lệnh canvas trùng băm đã ghim, không ghi điểm ảnh, không đổi bộ lọc", () => {
    vi.stubGlobal("location", { search: "?fx=goc" });
    resetFxVariantForTest();
    const { scene, rec } = fakeScene();
    ensureFxAtlas(scene);
    expect(rec.created).toEqual([[FX_ATLAS_KEY, 32 * FX_FRAMES.length, 32]]);
    expect(rec.puts).toHaveLength(0);
    expect(rec.filters).toEqual([]);
    expect(rec.log.some((l) => l.startsWith("createImageData"))).toBe(false);
    expect(rec.refresh).toBe(1);
    expect(rec.frames).toEqual(FX_FRAMES.map((n, i) => [n, i * 32, 0, 32, 32]));
    expect(sha(rec.log)).toBe(OFF_SHA);
  });

  it("MẶC ĐỊNH (không tham số URL, và cả ngoài trình duyệt) là BẬT: đúng chuỗi lệnh của `ensureFxAtlas(scene, true)`, KHÁC bản đã ghim", () => {
    const on = fakeScene();
    ensureFxAtlas(on.scene, true);
    for (const search of [undefined, "", "?perf=1", "?fx=", "?fx=TULAM", "?fx=1"]) {
      if (search === undefined) vi.unstubAllGlobals();
      else vi.stubGlobal("location", { search });
      resetFxVariantForTest();
      const { scene, rec } = fakeScene();
      ensureFxAtlas(scene);
      expect(rec.puts, String(search)).toHaveLength(HAT_TU_LAM_FRAMES.length);
      expect(sha(rec.log), String(search)).toBe(sha(on.rec.log));
      expect(sha(rec.log), String(search)).not.toBe(OFF_SHA);
    }
  });

  it("truyền `false` tường minh cũng ra đúng chuỗi lệnh đó", () => {
    const { scene, rec } = fakeScene();
    ensureFxAtlas(scene, false);
    expect(sha(rec.log)).toBe(OFF_SHA);
  });

  it("atlas đã có thì không dựng lại (cả hai bản)", () => {
    for (const on of [false, true]) {
      const { scene, rec } = fakeScene(true);
      ensureFxAtlas(scene, on);
      expect(rec.created).toHaveLength(0);
      expect(rec.log).toHaveLength(0);
    }
  });
});

describe("ensureFxAtlas: công tắc BẬT", () => {
  it("bốn khung ghi bằng điểm ảnh đúng dữ liệu `hat-tu-lam.ts` vào đúng ô của khung; `smoke` vẫn vẽ bằng `radialGradient`, `petal` bằng hai `ellipse`; cùng cỡ atlas, cùng sáu khung; KHÔNG đổi bộ lọc texture", () => {
    const { scene, rec } = fakeScene();
    ensureFxAtlas(scene, true);
    expect(rec.created).toEqual([[FX_ATLAS_KEY, 32 * FX_FRAMES.length, 32]]);
    expect(rec.frames).toEqual(FX_FRAMES.map((n, i) => [n, i * 32, 0, 32, 32]));
    expect(rec.puts).toHaveLength(HAT_TU_LAM_FRAMES.length);
    for (const n of HAT_TU_LAM_FRAMES) {
      const put = rec.puts.find((p) => p.x === FX_FRAMES.indexOf(n) * 32)!;
      expect(put, n).toBeDefined();
      expect(put.y).toBe(0);
      expect(Buffer.from(put.data).equals(Buffer.from(hatTuLamRgba(n)!))).toBe(true);
    }
    // smoke: đúng MỘT gradient (của chính nó), đặt trong ô của khung smoke
    const grads = rec.log.filter((l) => l.startsWith("createRadialGradient"));
    expect(grads).toHaveLength(1);
    const iSmoke = rec.log.indexOf(`translate(${FX_FRAMES.indexOf("smoke") * 32},0)`);
    expect(iSmoke).toBeGreaterThanOrEqual(0);
    expect(rec.log.indexOf(grads[0]!)).toBeGreaterThan(iSmoke);
    // petal: đường cũ (hai ellipse) trong ô của khung petal, không ghi điểm ảnh vào ô đó
    const iPetal = rec.log.indexOf(`translate(${FX_FRAMES.indexOf("petal") * 32},0)`);
    expect(iPetal).toBeGreaterThanOrEqual(0);
    expect(rec.log.filter((l) => l.startsWith("ellipse(")).length).toBe(2);
    expect(rec.puts.some((p) => p.x === FX_FRAMES.indexOf("petal") * 32)).toBe(false);
    expect(rec.puts.some((p) => p.x === FX_FRAMES.indexOf("smoke") * 32)).toBe(false);
    expect(rec.filters).toEqual([]);
    expect(rec.log.some((l) => l.startsWith("setFilter"))).toBe(false);
    expect(rec.refresh).toBe(1);
  });

  it("chuỗi lệnh khi BẬT khác hẳn khi TẮT (công tắc có tác dụng)", () => {
    const a = fakeScene();
    const b = fakeScene();
    ensureFxAtlas(a.scene, false);
    ensureFxAtlas(b.scene, true);
    expect(sha(b.rec.log)).not.toBe(sha(a.rec.log));
  });
});
