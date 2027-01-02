import { globSync, readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

// Giảm chuyển động ép MỌI hoạt ảnh CSS về 0,01 ms: hoạt ảnh một lượt kết thúc ở opacity 0 thì chữ tắt ngay khi vừa hiện (#3998).
// Bộ chọn nào dùng hoạt ảnh kiểu đó (`forwards` / `both`) phải có luật `animation: none` cho cả class `body.reduced-motion` lẫn `@media`.
const SRC = path.resolve(import.meta.dirname);
const css = globSync("**/*.css", { cwd: SRC })
  .map((f) => readFileSync(path.join(SRC, f), "utf8"))
  .join("\n")
  .replace(/\/\*[\s\S]*?\*\//g, "");

/** Tên hoạt ảnh có khung cuối ở opacity 0. */
const tatDan = [...css.matchAll(/@keyframes ([\w-]+)\s*\{((?:[^{}]*\{[^{}]*\})*)/g)]
  .filter((m) => /(?:100%|\bto)[^{}%]*\{[^}]*opacity:\s*0\s*;/.test(m[2]!))
  .map((m) => m[1]!);

/** Bộ chọn dùng hoạt ảnh tắt dần và giữ khung cuối. */
const boChon = [...css.matchAll(/([^{};]+)\{([^{}]*)\}/g)]
  .filter((m) => {
    const a = /animation:\s*([^;]+);/.exec(m[2]!)?.[1] ?? "";
    return /\b(forwards|both)\b/.test(a) && tatDan.some((t) => a.split(/\s+/).includes(t));
  })
  .map((m) => m[1]!.trim());

const tatHoatAnh = [...css.matchAll(/([^{};]+)\{\s*animation:\s*none;\s*\}/g)].map((m) => m[1]!);

describe("giảm chuyển động: hoạt ảnh tắt dần không làm mất chữ", () => {
  it("tìm ra dòng báo và dòng nhận đồ", () => {
    expect(boChon).toEqual(expect.arrayContaining(["#toast p", ".gain-item"]));
  });
  it.each(boChon)("%s có luật bỏ hoạt ảnh ở cả hai đường", (sel) => {
    const co = (goc: string) => tatHoatAnh.some((s) => s.includes(goc) && s.includes(sel));
    expect(co("body.reduced-motion ")).toBe(true);
    expect(co("body:not(.motion-ok) ")).toBe(true);
  });
});
