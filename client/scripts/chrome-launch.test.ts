import { spawn } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { afterAll, describe, expect, it } from "vitest";
import { launchChrome } from "./chrome-launch.mjs";
import { writeExecutable } from "../../tools/test/write-executable";
import { orphanGuard } from "../../tools/test/orphan-guard";

// "Chrome giả": script Node nhận đúng các cờ Chrome (--remote-debugging-port, --user-data-dir) rồi hành xử theo FAKE_MODE:
//   ok         mở cổng sau FAKE_DELAY_MS, /json trả một page
//   ok-child   như ok, nhưng THÊM một tiến trình CON (cùng nhóm tiến trình) ghi pid vào FAKE_CHILD_PID: kiểm close() dọn CẢ NHÓM, không chỉ tiến trình Chrome (A ở #1474)
//   die-first  lần chạy ĐẦU (đếm bằng tệp FAKE_COUNTER) in lỗi ra stderr rồi thoát mã 3; lần sau chạy như ok
//   die        luôn in lỗi ra stderr rồi thoát mã 3
//   hang       không bao giờ mở cổng
const FAKE = `#!/usr/bin/env node
const fs = require("node:fs");
const http = require("node:http");
const arg = (n) => (process.argv.find((a) => a.startsWith("--" + n + "=")) || "").split("=").slice(1).join("=");
const port = Number(arg("remote-debugging-port"));
const mode = process.env.FAKE_MODE;
if (process.env.FAKE_ARGS_FILE) fs.writeFileSync(process.env.FAKE_ARGS_FILE, JSON.stringify(process.argv.slice(2)));
let n = 0;
if (process.env.FAKE_COUNTER) {
  try { n = Number(fs.readFileSync(process.env.FAKE_COUNTER, "utf8")); } catch {}
  fs.writeFileSync(process.env.FAKE_COUNTER, String(n + 1));
}
if (mode === "die" || (mode === "die-first" && n === 0)) {
  console.error("loi gia: khong mo duoc man hinh");
  process.exit(3);
}
if (mode === "ok-child") {
  const cp = require("node:child_process").spawn(process.execPath, ["-e", "setTimeout(() => {}, 60000)"], { stdio: "ignore" });
  fs.writeFileSync(process.env.FAKE_CHILD_PID, String(cp.pid));
}
if (mode === "hang") setInterval(() => {}, 1000);
else setTimeout(() => {
  http.createServer((req, res) => {
    res.setHeader("content-type", "application/json");
    res.end(JSON.stringify([{ type: "page", id: "p", webSocketDebuggerUrl: "ws://127.0.0.1:" + port + "/devtools/page/p" }]));
  }).listen(port, "127.0.0.1");
}, Number(process.env.FAKE_DELAY_MS || 0));
`;

const dir = mkdtempSync(path.join(os.tmpdir(), "tg-test-chrome-launch-"));
const bin = path.join(dir, "fake-chrome");
writeExecutable(bin, orphanGuard(FAKE));
afterAll(() => rmSync(dir, { recursive: true, force: true }));

function setEnv(env: Record<string, string>) {
  for (const k of [
    "FAKE_MODE",
    "FAKE_COUNTER",
    "FAKE_DELAY_MS",
    "FAKE_CHILD_PID",
    "FAKE_ARGS_FILE",
  ])
    delete process.env[k];
  Object.assign(process.env, env);
}

describe("chrome-launch: khởi động Chrome cho check-*.mjs ở nightly (#1458)", () => {
  it("thành công ngay: trả page, đúng một lần thử; close() dọn tiến trình và thư mục hồ sơ", async () => {
    setEnv({ FAKE_MODE: "ok", FAKE_DELAY_MS: "300" });
    const h = await launchChrome({ name: "thu", bin, waitMs: 8000 });
    expect(h.attempts).toBe(1);
    expect(h.page.id).toBe("p");
    expect(existsSync(h.tmp)).toBe(true);
    const pid = h.chrome.pid as number;
    await h.close();
    expect(existsSync(h.tmp)).toBe(false);
    expect(() => process.kill(pid, 0)).toThrow(); // tiến trình đã chết
  });

  it("cờ --password-store=basic LUÔN có: keyring GNOME khoá làm Chrome treo ở bước điều hướng (28/11/2026); đột biến: bỏ cờ khỏi chrome-launch.mjs -> đỏ", async () => {
    const argsFile = path.join(dir, "args-basic.json");
    rmSync(argsFile, { force: true });
    setEnv({ FAKE_MODE: "ok", FAKE_DELAY_MS: "100", FAKE_ARGS_FILE: argsFile });
    const h = await launchChrome({ name: "thu", bin, waitMs: 8000 });
    try {
      const args: string[] = JSON.parse(readFileSync(argsFile, "utf8"));
      expect(args).toContain("--password-store=basic");
      expect(args).toContain("--headless=new"); // các cờ nền vẫn còn
    } finally {
      await h.close();
    }
  });

  it("close() dọn CẢ NHÓM tiến trình: tiến trình CON của Chrome cũng chết (chrome.kill() đơn lẻ để lại tiến trình mồ côi)", async () => {
    const pidFile = path.join(dir, "child-pid");
    rmSync(pidFile, { force: true });
    setEnv({ FAKE_MODE: "ok-child", FAKE_DELAY_MS: "100", FAKE_CHILD_PID: pidFile });
    const h = await launchChrome({ name: "thu", bin, waitMs: 8000 });
    // pid con được ghi ngay khi Chrome giả chạy (trước khi mở cổng): phải có và đang sống
    const childPid = Number(readFileSync(pidFile, "utf8"));
    expect(childPid).toBeGreaterThan(1);
    const alive = (pid: number) => {
      try {
        process.kill(pid, 0);
        return true;
      } catch {
        return false;
      }
    };
    try {
      expect(alive(childPid), "tiến trình con phải đang sống trước close()").toBe(true);
      await h.close();
      // SIGKILL tới cả nhóm: con chết gần như ngay; chờ tối đa 3 s theo điều kiện
      for (let i = 0; i < 30 && alive(childPid); i++) await new Promise((r) => setTimeout(r, 100));
      expect(alive(childPid), "tiến trình CON vẫn sống sau close(): chưa dọn cả nhóm").toBe(false);
    } finally {
      if (alive(childPid)) process.kill(childPid, "SIGKILL"); // không để rò khi test đỏ
    }
  });

  it("lần đầu Chrome thoát sớm (mã 3) thì THỬ LẠI đúng một lần và thành công ở lần 2", async () => {
    const counter = path.join(dir, "counter-1");
    setEnv({ FAKE_MODE: "die-first", FAKE_COUNTER: counter, FAKE_DELAY_MS: "100" });
    const h = await launchChrome({ name: "thu", bin, waitMs: 8000 });
    expect(h.attempts).toBe(2);
    expect(readFileSync(counter, "utf8")).toBe("2");
    await h.close();
  });

  it("hỏng cả hai lần: ném lỗi có mã thoát + đuôi stderr của TỪNG lần, không treo chờ hết hạn khi Chrome đã thoát", async () => {
    setEnv({ FAKE_MODE: "die" });
    const t0 = Date.now();
    await expect(launchChrome({ name: "thu", bin, waitMs: 20000 })).rejects.toThrow(
      /sau 2 lần khởi động[\s\S]*\[lần 1\] Chrome thoát sớm \(mã 3[\s\S]*loi gia: khong mo duoc man hinh[\s\S]*\[lần 2\]/,
    );
    expect(Date.now() - t0).toBeLessThan(8000); // thoát sớm nên không chờ 20 s x 2
  });

  it("Chrome treo không mở cổng: hết hạn từng lần rồi ném lỗi nêu cổng CDP, đã dọn tiến trình", async () => {
    setEnv({ FAKE_MODE: "hang" });
    await expect(launchChrome({ name: "thu", bin, waitMs: 700 })).rejects.toThrow(
      /\[lần 1\] hết \d+ s mà cổng CDP \d+ chưa có page target[\s\S]*\[lần 2\]/,
    );
  });

  it("không có tệp thực thi: báo rõ không chạy được, không treo", async () => {
    setEnv({});
    await expect(
      launchChrome({ name: "thu", bin: path.join(dir, "khong-co-chrome"), waitMs: 3000 }),
    ).rejects.toThrow(/không chạy được|Chrome thoát sớm/);
  });

  describe("dọn nhóm Chrome và hồ sơ khi node thoát hoặc nhận tín hiệu (#2621)", () => {
    const launchUrl = pathToFileURL(
      path.resolve(path.dirname(fileURLToPath(import.meta.url)), "chrome-launch.mjs"),
    ).href;

    const alive = (pid: number) => {
      if (!Number.isInteger(pid) || pid <= 1) return false;
      try {
        process.kill(pid, 0);
        return true;
      } catch {
        return false;
      }
    };

    const waitUntil = async (pred: () => boolean, ms = 5000) => {
      const end = Date.now() + ms;
      while (!pred() && Date.now() < end) {
        await new Promise((r) => setTimeout(r, 25));
      }
      return pred();
    };

    const runChildCase = async (mode: "SIGTERM" | "SIGINT" | "SIGHUP" | "throw" | "exit") => {
      const caseDir = mkdtempSync(path.join(dir, `case-${mode.toLowerCase()}-`));
      const infoFile = path.join(caseDir, "info.json");
      const childPidFile = path.join(caseDir, "child.pid");
      const runnerFile = path.join(caseDir, "runner.mjs");

      writeFileSync(
        runnerFile,
        `import fs from "node:fs";
import { launchChrome } from ${JSON.stringify(launchUrl)};
const h = await launchChrome({ name: "orphan", bin: ${JSON.stringify(bin)}, waitMs: 8000 });
const childPid = Number(fs.readFileSync(${JSON.stringify(childPidFile)}, "utf8"));
const payload = JSON.stringify({ chromePid: h.chrome.pid, childPid, tmp: h.tmp });
fs.writeFileSync(${JSON.stringify(infoFile + ".tmp")}, payload);
fs.renameSync(${JSON.stringify(infoFile + ".tmp")}, ${JSON.stringify(infoFile)});
if (${JSON.stringify(mode)} === "throw") {
  throw new Error("loi-ngoai-try-2621");
}
if (${JSON.stringify(mode)} === "exit") process.exit(0);
setInterval(() => {}, 1000);
`,
      );

      const env: NodeJS.ProcessEnv = {
        ...process.env,
        FAKE_MODE: "ok-child",
        FAKE_DELAY_MS: "50",
        FAKE_CHILD_PID: childPidFile,
      };
      delete env.FAKE_COUNTER;
      delete env.FAKE_ARGS_FILE;

      const child = spawn(process.execPath, [runnerFile], {
        env,
        stdio: ["ignore", "ignore", "pipe"],
      });
      const exitPromise = new Promise<{ code: number | null; signal: NodeJS.Signals | null }>(
        (resolve) => {
          child.once("exit", (code, signal) => resolve({ code, signal }));
        },
      );

      let info: { chromePid: number; childPid: number; tmp: string } | null = null;
      try {
        const ready = await waitUntil(() => existsSync(infoFile), 10000);
        expect(ready, `tiến trình con không ghi infoFile (${mode})`).toBe(true);
        info = JSON.parse(readFileSync(infoFile, "utf8"));

        if (mode !== "throw" && mode !== "exit") {
          expect(alive(info!.chromePid), "fake-chrome phải đang sống trước khi giết node").toBe(
            true,
          );
          expect(alive(info!.childPid), "tiến trình con của fake-chrome phải đang sống").toBe(true);
          expect(existsSync(info!.tmp), "thư mục hồ sơ phải tồn tại").toBe(true);
          child.kill(mode);
        }

        const exit = await exitPromise;
        if (mode === "throw") {
          expect(exit.code).toBe(1);
          expect(exit.signal).toBeNull();
        } else if (mode === "exit") {
          expect(exit.code).toBe(0);
          expect(exit.signal).toBeNull();
        } else {
          // Giữ đúng tín hiệu của Node, không nuốt SIGTERM / SIGINT / SIGHUP
          expect(exit.signal).toBe(mode);
          expect(exit.code).toBeNull();
        }

        const cleaned = await waitUntil(
          () => !alive(info!.chromePid) && !alive(info!.childPid) && !existsSync(info!.tmp),
          5000,
        );
        expect(cleaned, `nhóm Chrome hoặc hồ sơ còn sót sau ${mode}`).toBe(true);
      } finally {
        if (child.exitCode === null && child.signalCode === null) {
          try {
            child.kill("SIGKILL");
          } catch {
            // bỏ qua
          }
        }
        if (info) {
          for (const pid of [info.chromePid, info.childPid]) {
            if (alive(pid)) {
              try {
                process.kill(-pid, "SIGKILL");
              } catch {
                try {
                  process.kill(pid, "SIGKILL");
                } catch {
                  // bỏ qua
                }
              }
            }
          }
          rmSync(info.tmp, { recursive: true, force: true });
        }
      }
    };

    it("node nhận SIGTERM -> SIGKILL cả nhóm Chrome giả, xoá hồ sơ và giữ nguyên tín hiệu SIGTERM", async () => {
      await runChildCase("SIGTERM");
    });

    it("node nhận SIGINT -> SIGKILL cả nhóm Chrome giả, xoá hồ sơ và giữ nguyên tín hiệu SIGINT", async () => {
      await runChildCase("SIGINT");
    });

    it("node nhận SIGHUP -> SIGKILL cả nhóm Chrome giả, xoá hồ sơ và giữ nguyên tín hiệu SIGHUP", async () => {
      await runChildCase("SIGHUP");
    });

    it("node ném lỗi ngoài try/finally -> bộ nghe exit dọn cả nhóm Chrome giả, xoá hồ sơ và giữ mã thoát 1", async () => {
      await runChildCase("throw");
    });

    it("process.exit(0) giữa chừng (chưa close()) -> bộ nghe exit dọn cả nhóm Chrome giả, xoá hồ sơ và giữ mã thoát 0", async () => {
      await runChildCase("exit");
    });

    it("lần khởi động hỏng (thoát sớm / treo) hoặc phải thử lại KHÔNG để lại bộ nghe: sổ dọn về đúng như trước khi gọi", async () => {
      const events = ["exit", "SIGINT", "SIGTERM", "SIGHUP"] as const;
      const snap = () => Object.fromEntries(events.map((e) => [e, process.listenerCount(e)]));
      const same = (before: Record<string, number>, what: string) => {
        const after = snap();
        for (const e of events) expect(after[e], `listener ${e} sau ${what}`).toBe(before[e]);
      };

      const before = snap();
      setEnv({ FAKE_MODE: "die" });
      await expect(launchChrome({ name: "hong", bin, waitMs: 20000 })).rejects.toThrow(
        /sau 2 lần khởi động/,
      );
      same(before, "hỏng cả hai lần (Chrome thoát sớm)");

      setEnv({ FAKE_MODE: "hang" });
      await expect(launchChrome({ name: "treo", bin, waitMs: 500 })).rejects.toThrow(
        /chưa có page target/,
      );
      same(before, "hỏng cả hai lần (Chrome treo)");

      setEnv({ FAKE_MODE: "die-first", FAKE_COUNTER: path.join(dir, "counter-listeners") });
      const h = await launchChrome({ name: "thu-lai", bin, waitMs: 8000, attempts: 2 });
      try {
        expect(h.attempts).toBe(2);
        for (const e of events) {
          expect(process.listenerCount(e), `listener ${e} khi đang giữ 1 Chrome`).toBe(
            before[e] + 1,
          );
        }
      } finally {
        await h.close();
      }
      same(before, "thử lại thành công rồi close()");
    });

    it("mở nhiều Chrome cùng lúc không chồng bộ nghe; close() gỡ sạch bộ nghe khi đóng hết", async () => {
      const events = ["exit", "SIGINT", "SIGTERM", "SIGHUP"] as const;
      const snap = () => Object.fromEntries(events.map((e) => [e, process.listenerCount(e)]));
      const before = snap();

      setEnv({ FAKE_MODE: "ok", FAKE_DELAY_MS: "50" });
      const h1 = await launchChrome({ name: "multi1", bin, waitMs: 8000 });
      const h2 = await launchChrome({ name: "multi2", bin, waitMs: 8000 });
      try {
        const both = snap();
        for (const e of events) {
          expect(both[e], `listener ${e} khi mở 2 Chrome chỉ được tăng 1`).toBe(before[e] + 1);
        }
        await h1.close();
        const oneLeft = snap();
        for (const e of events) {
          expect(oneLeft[e], `listener ${e} còn 1 Chrome phải giữ nguyên`).toBe(before[e] + 1);
        }
      } finally {
        await h1.close();
        await h2.close();
      }
      const after = snap();
      for (const e of events) {
        expect(after[e], `listener ${e} sau khi close() hết phải trả về ban đầu`).toBe(before[e]);
      }
    });
  });
});
