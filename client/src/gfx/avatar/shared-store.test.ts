import { describe, it, expect, beforeEach } from "vitest";
import { readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { AvatarLayerStore } from "./layer-store";
import {
  AVATAR_PACK_BASE_URL,
  resetSharedLayerStoreForTest,
  sharedLayerStore,
} from "./shared-store";

describe("sharedLayerStore", () => {
  beforeEach(() => resetSharedLayerStoreForTest());

  it("trả CÙNG một kho ở mọi lần hỏi (màn tạo nhân vật và game dùng chung), là AvatarLayerStore", () => {
    const a = sharedLayerStore();
    expect(a).toBeInstanceOf(AvatarLayerStore);
    expect(sharedLayerStore()).toBe(a);
    expect(sharedLayerStore()).toBe(a);
  });

  it("quên kho (chỉ cho test) thì lần sau dựng kho MỚI", () => {
    const a = sharedLayerStore();
    resetSharedLayerStoreForTest();
    expect(sharedLayerStore()).not.toBe(a);
  });

  it("gói hình ở thư mục gốc quen thuộc, có dấu / cuối", () => {
    expect(AVATAR_PACK_BASE_URL).toBe("/assets/avatar/");
  });
});

describe("chỉ MỘT nơi dựng kho ảnh trong mã chạy thật (canh nguồn)", () => {
  const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
  function walk(dir: string, out: string[] = []): string[] {
    for (const name of readdirSync(dir)) {
      const p = path.join(dir, name);
      if (statSync(p).isDirectory()) walk(p, out);
      else if (/\.ts$/.test(name) && !/\.test\.ts$/.test(name)) out.push(p);
    }
    return out;
  }
  const builders = walk(root)
    .filter((f) => /new AvatarLayerStore\(/.test(readFileSync(f, "utf8")))
    .map((f) => path.relative(root, f).replaceAll(path.sep, "/"))
    .sort();

  it("chỉ `shared-store.ts` (kho dùng chung) và `avatar-system.ts` (kho riêng khi test không tiêm kho) dựng kho bản 1, `v2-load.ts` dựng kho bản 2", () => {
    expect(builders).toEqual([
      "gfx/avatar/avatar-system.ts",
      "gfx/avatar/shared-store.ts",
      "gfx/avatar/v2-load.ts",
    ]);
  });

  it("game và mọi khung xem thử dùng chung kho bản 1 (`sharedLayerStore`) và bản 2 (`sharedV2`)", () => {
    const scene = readFileSync(path.join(root, "scenes/WorldScene.ts"), "utf8");
    expect(scene).toMatch(/store: sharedLayerStore\(\)/);
    expect(scene).toContain("{ shared: sharedV2 }");
    for (const f of [
      "look-pick-ui.ts",
      "panels/salon-modal.ts",
      "panels/cosshop-modal.ts",
      "panels/wardrobe-modal.ts",
    ])
      expect(readFileSync(path.join(root, f), "utf8"), f).toContain("source: previewSource()");
    const src = readFileSync(path.join(root, "gfx/avatar/preview-source.ts"), "utf8");
    expect(src).toContain("v1: sharedLayerStore()");
    expect(src).toContain("loadV2: sharedV2");
  });
});
