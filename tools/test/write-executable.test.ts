import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { writeExecutable } from "./write-executable";

const ROOT = path.resolve(__dirname, "../..");
// Tự cấp quyền chạy trong tiến trình test: `chmod(..., 0o7xx / 0o5xx)` hoặc `{ mode: 0o7xx / 0o5xx }`.
const TU_GHI = /chmod(Sync)?\([^;]*0o[75][0-7]{2}|mode:\s*0o[75][0-7]{2}/;

function testFiles(dir: string): string[] {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) return e.name === "node_modules" ? [] : testFiles(p);
    return e.name.endsWith(".test.ts") && p !== __filename ? [p] : [];
  });
}

describe("writeExecutable: tập lệnh giả ghi rồi chạy ngay (#2606)", () => {
  it("ghi đúng nội dung, chạy được, ghi đè được", () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "tg-write-exec-"));
    try {
      const file = path.join(dir, "co khoang trang.sh");
      const noidung = '#!/bin/sh\necho "mot $1 \\$HOME"\n';
      writeExecutable(file, noidung);
      expect(fs.readFileSync(file, "utf8")).toBe(noidung);
      expect(execFileSync(file, ["a"], { encoding: "utf8" })).toBe("mot a $HOME\n");
      writeExecutable(file, "#!/bin/sh\necho hai\n");
      expect(execFileSync(file, { encoding: "utf8" })).toBe("hai\n");
    } finally {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  });

  it("không tệp test nào tự ghi tập lệnh thực thi (phải dùng writeExecutable)", () => {
    const viPham = ["client", "server", "shared", "tools"]
      .flatMap((d) => testFiles(path.join(ROOT, d)))
      .filter((f) => TU_GHI.test(fs.readFileSync(f, "utf8")))
      .map((f) => path.relative(ROOT, f));
    expect(viPham).toEqual([]);
  });
});
