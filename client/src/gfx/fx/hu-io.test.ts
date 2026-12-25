// `HuTextureIo` thật (#2869 L2a): nạp tờ thành texture có khung theo ô (nguyên / nửa độ phân giải), gỡ texture, lỗi. Trình duyệt và Phaser được thay bằng đối tượng giả.
import { describe, expect, it } from "vitest";
import { createHuTextureIo, type HuCanvas, type HuIoDeps, type HuImage } from "./hu-io";
import type { HuSheetInfo } from "./hu-store";

const info = (over: Partial<HuSheetInfo> = {}): HuSheetInfo => ({
  ma: "HU-01",
  w: 84,
  h: 112,
  frames: 3,
  shape: "cone",
  element: "kim",
  neo: [4, 56],
  ...over,
});

interface Rec {
  added: { kind: "image" | "canvas"; key: string; w: number; h: number }[];
  frames: { key: string; name: string | number; x: number; y: number; w: number; h: number }[];
  removed: string[];
  order: string[];
  draws: number[][];
  canvases: {
    w: number;
    h: number;
    ctx: { imageSmoothingEnabled: boolean; imageSmoothingQuality?: string };
  }[];
}

function dung(over: { imgW?: number; imgH?: number; noCtx?: boolean; noAdd?: boolean } = {}) {
  const rec: Rec = { added: [], frames: [], removed: [], order: [], draws: [], canvases: [] };
  const have = new Set<string>();
  const tex = (key: string) => ({
    add: (name: string | number, _i: number, x: number, y: number, w: number, h: number) =>
      rec.frames.push({ key, name, x, y, w, h }),
  });
  const deps: HuIoDeps = {
    textures: {
      exists: (k) => have.has(k),
      remove: (k) => {
        have.delete(k);
        rec.removed.push(k);
        rec.order.push(`remove:${k}`);
      },
      addImage: (key, src: HuImage) => {
        if (over.noAdd) return null;
        have.add(key);
        rec.added.push({ kind: "image", key, w: src.width, h: src.height });
        return tex(key);
      },
      addCanvas: (key, src: HuCanvas) => {
        if (over.noAdd) return null;
        have.add(key);
        rec.added.push({ kind: "canvas", key, w: src.width, h: src.height });
        return tex(key);
      },
    },
    fetchJson: (url) => Promise.resolve({ url }),
    loadImage: () =>
      Promise.resolve({ width: over.imgW ?? 84 * 3, height: over.imgH ?? 112 } as HuImage),
    makeCanvas: (w, h) => {
      const ctx = {
        imageSmoothingEnabled: false,
        imageSmoothingQuality: undefined as "low" | "medium" | "high" | undefined,
        drawImage: (_i: HuImage, ...r: number[]) => rec.draws.push(r),
      };
      rec.canvases.push({ w, h, ctx });
      return { width: w, height: h, getContext: () => (over.noCtx ? null : ctx) };
    },
    beforeRemove: (k) => rec.order.push(`truoc:${k}`),
  };
  return { rec, deps, io: createHuTextureIo(deps), have };
}

const args = (half: boolean, i = info()) => ({
  url: "/assets/fx-hu/a.png",
  key: half ? "hu-a-h" : "hu-a",
  info: i,
  half,
  frameW: half ? Math.round(i.w / 2) : i.w,
  frameH: half ? Math.round(i.h / 2) : i.h,
});

describe("HuTextureIo thật", () => {
  it("nguyên độ phân giải: thêm ảnh gốc, mỗi khung 0..frames-1 là một ô xếp ngang, không dựng canvas", async () => {
    const { io, rec } = dung();
    await io.addSheet(args(false));
    expect(rec.canvases).toHaveLength(0);
    expect(rec.added).toEqual([{ kind: "image", key: "hu-a", w: 252, h: 112 }]);
    expect(rec.frames).toEqual([0, 1, 2].map((k) => ({ key: "hu-a", name: k, x: k * 84, y: 0, w: 84, h: 112 }))); // prettier-ignore
  });

  it("nửa độ phân giải: canvas = số khung x ô nửa, vẽ TỪNG Ô từ ô gốc sang ô nửa, làm mượt chất lượng cao, khung theo ô nửa", async () => {
    const { io, rec } = dung();
    await io.addSheet(args(true));
    expect(rec.canvases.map((c) => [c.w, c.h, c.ctx.imageSmoothingEnabled, c.ctx.imageSmoothingQuality])).toEqual([[126, 56, true, "high"]]); // prettier-ignore
    expect(rec.draws).toEqual([
      [0, 0, 84, 112, 0, 0, 42, 56],
      [84, 0, 84, 112, 42, 0, 42, 56],
      [168, 0, 84, 112, 84, 0, 42, 56],
    ]);
    expect(rec.added).toEqual([{ kind: "canvas", key: "hu-a-h", w: 126, h: 56 }]);
    expect(rec.frames.map((f) => [f.name, f.x, f.w, f.h])).toEqual([
      [0, 0, 42, 56],
      [1, 42, 42, 56],
      [2, 84, 42, 56],
    ]);
  });

  it("ảnh lệch cỡ manifest thì từ chối, không thêm texture (kho nhớ lỗi)", async () => {
    for (const o of [{ imgW: 84 * 2 }, { imgH: 111 }]) {
      const { io, rec } = dung(o);
      await expect(io.addSheet(args(false))).rejects.toThrow(/lệch manifest/);
      expect(rec.added).toHaveLength(0);
    }
  });

  it("không dựng được canvas 2D / không thêm được texture thì báo lỗi", async () => {
    await expect(dung({ noCtx: true }).io.addSheet(args(true))).rejects.toThrow(/canvas/);
    await expect(dung({ noAdd: true }).io.addSheet(args(false))).rejects.toThrow(/texture/);
  });

  it("cùng khoá đã có: gỡ bản cũ (báo `beforeRemove` TRƯỚC) rồi mới thêm bản mới", async () => {
    const { io, rec, have } = dung();
    have.add("hu-a");
    await io.addSheet(args(false));
    expect(rec.order).toEqual(["truoc:hu-a", "remove:hu-a"]);
    expect(rec.added).toHaveLength(1);
    expect(have.has("hu-a")).toBe(true);
  });

  it("removeTexture: báo `beforeRemove` rồi gỡ; không có texture thì không làm gì", async () => {
    const { io, rec, have } = dung();
    io.removeTexture("hu-b");
    expect(rec.order).toEqual([]);
    have.add("hu-b");
    io.removeTexture("hu-b");
    expect(rec.order).toEqual(["truoc:hu-b", "remove:hu-b"]);
  });

  it("fetchJson chuyển thẳng cho bộ tải", async () => {
    const { io } = dung();
    await expect(io.fetchJson("/x.json")).resolves.toEqual({ url: "/x.json" });
  });
});
