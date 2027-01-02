// Ngân sách bộ nhớ ngoại hình ở `perf-budget.json` phải khớp cỡ trang và số trang client thật sự dùng.
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import {
  calculateStaticTextureMemory,
  DEFAULT_AVATAR_LIMITS,
  FLY_SWORD_COLORS,
} from "./check-perf-budget.mjs";
import { MAX_COLORS } from "../src/gfx/avatar/fly-sword";
import { AVATAR_STORE_CAP_MB } from "../src/gfx/avatar/layer-store";
import {
  AVATAR_PAGE_LINES,
  AVATAR_TIER_BUDGET,
  AVATAR_V2_PAD,
  AVATAR_V2_PAGE_COLS,
} from "../src/gfx/avatar/avatar-system";
import { AVATAR_FRAME } from "@tien-gioi/shared";

const budget = JSON.parse(readFileSync(new URL("../perf-budget.json", import.meta.url), "utf-8"));

describe("ngân sách bộ nhớ ngoại hình", () => {
  it.each([
    ["perf-budget.json", budget.static.avatar],
    ["mặc định trong bộ kiểm", DEFAULT_AVATAR_LIMITS],
  ])("%s khớp client", (_ten, cfg) => {
    // gói v2 bật mặc định: trang của nó (992 x 544) lớn hơn trang bản 1 (1000 x 416), ngân sách tính theo ca xấu này
    expect(cfg.pageW).toBe((AVATAR_FRAME.w + 2 * AVATAR_V2_PAD.x) * AVATAR_V2_PAGE_COLS);
    expect(cfg.pageH).toBe((AVATAR_FRAME.h + 2 * AVATAR_V2_PAD.y) * AVATAR_PAGE_LINES);
    expect(cfg.pagesByTier).toEqual(
      Object.fromEntries(Object.entries(AVATAR_TIER_BUDGET).map(([t, b]) => [t, b.maxPages])),
    );
  });

  it.each([
    ["perf-budget.json", budget.static.avatar],
    ["mặc định trong bộ kiểm", DEFAULT_AVATAR_LIMITS],
  ])("%s: trần kho lớp bằng hằng của client và không vượt trần RAM (#2542)", (_ten, cfg) => {
    expect(cfg.storeCapMb).toBe(AVATAR_STORE_CAP_MB);
    expect(cfg.storeCapMb).toBeLessThan(cfg.decodedMaxMb); // còn chỗ cho tờ đang giải mã dở
  });

  it("phi kiếm tính đủ trần màu của client, không phải một màu (#4045)", () => {
    expect(FLY_SWORD_COLORS).toBe(MAX_COLORS);
    const { items } = calculateStaticTextureMemory(
      fileURLToPath(new URL("../public/assets", import.meta.url)),
    );
    const kiem = items.filter((i) => i.name.includes("phi-kiem.png"));
    const mot = Math.min(...kiem.map((i) => i.bytes));
    expect(mot).toBeGreaterThan(500_000);
    expect(kiem.reduce((n, i) => n + i.bytes, 0)).toBe(mot * MAX_COLORS);
  });

  it("A chốt 23/12 (#2528) trần RAM 32 MB, KHÔNG nới: đừng sửa số này để cho gói vừa, hãy giảm trần kho", () => {
    expect(budget.static.avatar.decodedMaxMb).toBe(32);
    expect(DEFAULT_AVATAR_LIMITS.decodedMaxMb).toBe(32);
  });
});
