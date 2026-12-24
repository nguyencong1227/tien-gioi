import { spawn } from "node:child_process";
import { describe, expect, it } from "vitest";
import { orphanGuard } from "./orphan-guard";

const exitOf = (source: string) =>
  new Promise<number | null>((resolve) => {
    const child = spawn(process.execPath, ["-e", source], { stdio: "ignore" });
    // chốt chặn của chính ca kiểm: không để lại tiến trình khi đỏ
    const kill = setTimeout(() => child.kill("SIGKILL"), 4000);
    child.once("exit", (code) => {
      clearTimeout(kill);
      resolve(code);
    });
  });

describe("orphanGuard", () => {
  it("tiến trình giả sống mãi tự thoát khi hết hạn", async () => {
    expect(await exitOf(orphanGuard("setInterval(() => {}, 1000);", 200))).toBe(0);
  });

  it("không giữ sống tiến trình vốn tự thoát, không đổi mã thoát", async () => {
    expect(await exitOf(orphanGuard("process.exitCode = 3;", 60_000))).toBe(3);
  });

  it("giữ shebang ở dòng đầu", () => {
    expect(orphanGuard("#!/usr/bin/env node\nx();", 5).split("\n")[0]).toBe("#!/usr/bin/env node");
  });
});
