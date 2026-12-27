import { spawn } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import http from "node:http";
import net from "node:net";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { launchChrome, cdpWaitMs, DEFAULT_CDP_TIMEOUT_MS, usableCdpPort } from "./e2e-chrome";
import { writeExecutable } from "../../tools/test/write-executable";
import { orphanGuard } from "../../tools/test/orphan-guard";

/** Tìm một cổng TCP rảnh cục bộ. */
async function freePort(): Promise<number> {
  const srv = net.createServer();
  await new Promise<void>((r) => srv.listen(0, "127.0.0.1", r));
  const port = (srv.address() as net.AddressInfo).port;
  await new Promise<void>((r) => srv.close(() => r()));
  return port;
}

describe("e2e-chrome: helper dựng Chrome với chẩn đoán và tự thử lại (#1432)", () => {
  let tmpDir: string;
  const createdServers: http.Server[] = [];

  beforeEach(() => {
    tmpDir = mkdtempSync(path.join(os.tmpdir(), "tg-e2e-chrome-test-"));
  });

  afterEach(async () => {
    for (const s of createdServers) {
      try {
        if (typeof (s as any).closeAllConnections === "function") {
          (s as any).closeAllConnections();
        }
        await new Promise<void>((r) => s.close(() => r()));
      } catch {
        /* bỏ qua */
      }
    }
    createdServers.length = 0;
    try {
      rmSync(tmpDir, { recursive: true, force: true });
    } catch {
      /* bỏ qua */
    }
  });

  it("cổng CDP nằm trong danh sách bị fetch chặn (10080) được đổi sang cổng kế, cổng thường giữ nguyên", async () => {
    expect(usableCdpPort(10080)).toBe(10081);
    expect(usableCdpPort(6665)).toBe(6670);
    expect(usableCdpPort(9800)).toBe(9800);
    // dây nối: launchChrome đưa cho Chrome cổng ĐÃ đổi (Chrome giả thoát ngay nên chỉ cần xem cổng được truyền)
    const seen: number[] = [];
    await expect(
      launchChrome({
        cdpPort: 10080,
        userDataDir: path.join(tmpDir, "user-data"),
        executable: process.execPath,
        customArgs: (p) => {
          seen.push(p);
          return ["-e", "process.exit(1)"];
        },
        timeoutMs: 3000,
        log: () => {},
      }),
    ).rejects.toThrow(/Chrome DevTools/);
    expect(seen).toEqual([10081, 10081]);
  });

  it("Ca 1: Chrome giả mở cổng CDP muộn -> thành công ở lần dựng đầu tiên", async () => {
    const port = await freePort();
    const fakeScript = path.join(tmpDir, "fake-chrome-delayed.js");

    // Script Node giả lập Chrome: sau 200 ms mở HTTP server tại cổng chỉ định và trả /json
    writeFileSync(
      fakeScript,
      orphanGuard(`
      const http = require("node:http");
      const port = Number(process.argv[2]);
      setTimeout(() => {
        const server = http.createServer((req, res) => {
          if (req.url === "/json") {
            res.writeHead(200, { "Content-Type": "application/json" });
            res.end(JSON.stringify([{ type: "page", webSocketDebuggerUrl: "ws://127.0.0.1:" + port + "/devtools/page/1" }]));
          } else {
            res.writeHead(404);
            res.end();
          }
        });
        server.listen(port, "127.0.0.1");
      }, 200);
      setInterval(() => {}, 1000);
      `),
    );

    const logs: string[] = [];
    const launched = await launchChrome({
      cdpPort: port,
      userDataDir: path.join(tmpDir, "user-data"),
      executable: process.execPath,
      customArgs: (p) => [fakeScript, String(p)],
      timeoutMs: 3000,
      pollIntervalMs: 50,
      log: (m) => logs.push(m),
    });

    expect(launched.diag.attempts).toBe(1);
    expect(launched.webSocketDebuggerUrl).toBe(`ws://127.0.0.1:${port}/devtools/page/1`);
    expect(logs).not.toContain("đã dựng lại Chrome lần 2");

    launched.kill();
  });

  it("cờ mặc định có --password-store=basic: keyring GNOME khoá làm Chrome treo ở bước điều hướng (28/11/2026); đột biến: bỏ cờ khỏi e2e-chrome.ts -> đỏ", async () => {
    const port = await freePort();
    const argsFile = path.join(tmpDir, "args-basic.json");
    const fakeExe = path.join(tmpDir, "fake-chrome-args");
    // Chrome giả (thực thi được): ghi các cờ nhận được rồi mở /json ở đúng cổng --remote-debugging-port
    writeExecutable(
      fakeExe,
      orphanGuard(`#!/usr/bin/env node
const fs = require("node:fs");
const http = require("node:http");
fs.writeFileSync(${JSON.stringify(argsFile)}, JSON.stringify(process.argv.slice(2)));
const arg = process.argv.find((a) => a.startsWith("--remote-debugging-port="));
const port = Number(arg.split("=")[1]);
http.createServer((req, res) => {
  res.writeHead(200, { "Content-Type": "application/json" });
  res.end(JSON.stringify([{ type: "page", webSocketDebuggerUrl: "ws://127.0.0.1:" + port + "/devtools/page/1" }]));
}).listen(port, "127.0.0.1");
setInterval(() => {}, 1000);
`),
    );

    const launched = await launchChrome({
      cdpPort: port,
      userDataDir: path.join(tmpDir, "user-data"),
      executable: fakeExe,
      timeoutMs: 5000,
      pollIntervalMs: 50,
      log: () => {},
    });
    try {
      const args: string[] = JSON.parse(readFileSync(argsFile, "utf8"));
      expect(args).toContain("--password-store=basic");
      expect(args).toContain("--headless=new");
    } finally {
      launched.kill();
    }
  });

  it("Ca 2: Chrome giả chết ngay ở lần 1, thành công ở lần 2 -> ghi log 'đã dựng lại Chrome lần 2'", async () => {
    const port = await freePort();
    const fakeScript = path.join(tmpDir, "fake-chrome-retry.js");
    const markerFile = path.join(tmpDir, "attempt-marker.txt");

    // Lần 1: thấy chưa có markerFile -> in stderr, ghi markerFile rồi thoát với code 1 (chết sớm).
    // Lần 2: thấy đã có markerFile -> mở HTTP server lắng nghe /json.
    writeFileSync(
      fakeScript,
      orphanGuard(`
      const fs = require("node:fs");
      const http = require("node:http");
      const port = Number(process.argv[2]);
      const marker = ${JSON.stringify(markerFile)};

      if (!fs.existsSync(marker)) {
        fs.writeFileSync(marker, "attempt-1-crashed");
        process.stderr.write("Fake crash on attempt 1\\n");
        process.exit(1);
      }

      const server = http.createServer((req, res) => {
        if (req.url === "/json") {
          res.writeHead(200, { "Content-Type": "application/json" });
          res.end(JSON.stringify([{ type: "page", webSocketDebuggerUrl: "ws://127.0.0.1:" + port + "/devtools/page/2" }]));
        } else {
          res.writeHead(404);
          res.end();
        }
      });
      server.listen(port, "127.0.0.1");
      setInterval(() => {}, 1000);
      `),
    );

    const logs: string[] = [];
    const launched = await launchChrome({
      cdpPort: port,
      userDataDir: path.join(tmpDir, "user-data"),
      executable: process.execPath,
      customArgs: (p) => [fakeScript, String(p)],
      timeoutMs: 3000,
      pollIntervalMs: 50,
      log: (m) => logs.push(m),
    });

    expect(launched.diag.attempts).toBe(2);
    expect(launched.webSocketDebuggerUrl).toBe(`ws://127.0.0.1:${port}/devtools/page/2`);
    expect(logs).toContain("đã dựng lại Chrome lần 2");

    launched.kill();
  });

  it("Ca 3: Chrome giả không bao giờ mở cổng -> thử lại 1 lần rồi ném lỗi có chẩn đoán chi tiết cả hai lần (thời gian, exitCode, stderr tail riêng biệt)", async () => {
    const port = await freePort();
    const fakeScript = path.join(tmpDir, "fake-chrome-fail.js");
    const markerFile = path.join(tmpDir, "marker-ca3.txt");

    // Script Node giả lập: in stderr với marker riêng biệt cho từng lần thử
    writeFileSync(
      fakeScript,
      orphanGuard(`
      const fs = require("node:fs");
      const marker = ${JSON.stringify(markerFile)};
      if (!fs.existsSync(marker)) {
        fs.writeFileSync(marker, "attempt-1-done");
        for (let i = 1; i <= 20; i++) {
          process.stderr.write("Stderr lan 1 line " + i + "\\n");
        }
        process.stderr.write("marker-lan-1\\n");
        process.exit(2);
      } else {
        for (let i = 1; i <= 20; i++) {
          process.stderr.write("Stderr lan 2 line " + i + "\\n");
        }
        process.stderr.write("marker-lan-2\\n");
        process.exit(3);
      }
      `),
    );

    const logs: string[] = [];
    let caughtError: Error | null = null;

    try {
      await launchChrome({
        cdpPort: port,
        userDataDir: path.join(tmpDir, "user-data"),
        executable: process.execPath,
        customArgs: (p) => [fakeScript, String(p)],
        timeoutMs: 300,
        pollIntervalMs: 50,
        log: (m) => logs.push(m),
      });
    } catch (err) {
      caughtError = err as Error;
    }

    expect(caughtError).not.toBeNull();
    const msg = caughtError!.message;

    // Phải có dòng log thử lại
    expect(logs).toContain("đã dựng lại Chrome lần 2");
    // Phải có thông tin thời gian chờ và số lần thử
    expect(msg).toMatch(/Không kết nối được Chrome DevTools sau \d+ ms \(đã thử 2 lần\)/);
    // Phải có tiêu đề chẩn đoán cho cả Lần 1 và Lần 2
    expect(msg).toContain("--- Lần 1");
    expect(msg).toContain("--- Lần 2");
    // Phải có exitCode của cả hai lần
    expect(msg).toContain("exitCode: 2");
    expect(msg).toContain("exitCode: 3");
    // Phải in stderr đuôi với marker riêng biệt của cả hai lần
    expect(msg).toContain("marker-lan-1");
    expect(msg).toContain("marker-lan-2");
    expect(msg).toContain("Stderr lan 1 line 20");
    expect(msg).toContain("Stderr lan 2 line 20");
  });

  it("Ca 4: Khi thử lại có thể cấp cổng mới qua allocPort", async () => {
    const port1 = await freePort();
    const port2 = await freePort();
    const fakeScript = path.join(tmpDir, "fake-chrome-port-switch.js");
    const markerFile = path.join(tmpDir, "marker-port.txt");

    writeFileSync(
      fakeScript,
      orphanGuard(`
      const fs = require("node:fs");
      const http = require("node:http");
      const port = Number(process.argv[2]);
      const marker = ${JSON.stringify(markerFile)};

      if (!fs.existsSync(marker)) {
        fs.writeFileSync(marker, "first");
        process.exit(1);
      }

      const server = http.createServer((req, res) => {
        if (req.url === "/json") {
          res.writeHead(200, { "Content-Type": "application/json" });
          res.end(JSON.stringify([{ type: "page", webSocketDebuggerUrl: "ws://127.0.0.1:" + port + "/devtools/page/new" }]));
        } else {
          res.writeHead(404);
          res.end();
        }
      });
      server.listen(port, "127.0.0.1");
      setInterval(() => {}, 1000);
      `),
    );

    let allocCalled = false;
    const launched = await launchChrome({
      cdpPort: port1,
      userDataDir: path.join(tmpDir, "user-data"),
      executable: process.execPath,
      customArgs: (p) => [fakeScript, String(p)],
      timeoutMs: 2000,
      pollIntervalMs: 50,
      allocPort: () => {
        allocCalled = true;
        return port2;
      },
    });

    expect(allocCalled).toBe(true);
    expect(launched.cdpPort).toBe(port2);
    expect(launched.webSocketDebuggerUrl).toBe(`ws://127.0.0.1:${port2}/devtools/page/new`);

    launched.kill();
  });

  it("Ca 5: Chrome giả còn sống nhưng mở cổng quá muộn (> timeoutMs) -> tiến trình 1 bị giết, tiến trình 2 thế chỗ thành công (#1434 review)", async () => {
    const port = await freePort();
    const fakeScript = path.join(tmpDir, "fake-chrome-hang.js");
    const markerFile = path.join(tmpDir, "attempt-marker-hang.txt");
    const pid1File = path.join(tmpDir, "pid1.txt");

    // Lần 1: ghi pid1, giữ tiến trình sống nhưng mở cổng sau tận 3000ms (> timeoutMs 1000ms).
    // Lần 2: mở cổng ngay sau 50ms (< timeoutMs 1000ms, có biên an toàn khi vitest chạy song song / CPU tải nặng).
    writeFileSync(
      fakeScript,
      orphanGuard(`
      const fs = require("node:fs");
      const http = require("node:http");
      const port = Number(process.argv[2]);
      const marker = ${JSON.stringify(markerFile)};
      const pid1 = ${JSON.stringify(pid1File)};

      if (!fs.existsSync(marker)) {
        fs.writeFileSync(marker, "attempt-1-started");
        fs.writeFileSync(pid1, String(process.pid));
        setTimeout(() => {
          const srv = http.createServer((req, res) => {
            if (req.url === "/json") {
              res.writeHead(200, { "Content-Type": "application/json" });
              res.end(JSON.stringify([{ type: "page", webSocketDebuggerUrl: "ws://127.0.0.1:" + port + "/devtools/page/attempt-1" }]));
            }
          });
          srv.listen(port, "127.0.0.1");
        }, 3000);
        setInterval(() => {}, 1000);
      } else {
        setTimeout(() => {
          const srv = http.createServer((req, res) => {
            if (req.url === "/json") {
              res.writeHead(200, { "Content-Type": "application/json" });
              res.end(JSON.stringify([{ type: "page", webSocketDebuggerUrl: "ws://127.0.0.1:" + port + "/devtools/page/attempt-2" }]));
            }
          });
          srv.listen(port, "127.0.0.1");
        }, 50);
        setInterval(() => {}, 1000);
      }
      `),
    );

    const logs: string[] = [];
    const launched = await launchChrome({
      cdpPort: port,
      userDataDir: path.join(tmpDir, "user-data"),
      executable: process.execPath,
      customArgs: (p) => [fakeScript, String(p)],
      timeoutMs: 1000,
      pollIntervalMs: 50,
      log: (m) => logs.push(m),
    });

    expect(launched.diag.attempts).toBe(2);
    // Khẳng định URL thuộc về lần 2, không phải của lần 1 trả lời chậm
    expect(launched.webSocketDebuggerUrl).toBe(`ws://127.0.0.1:${port}/devtools/page/attempt-2`);
    expect(logs).toContain("đã dựng lại Chrome lần 2");

    // Đọc PID của lần 1 và kiểm chứng tiến trình 1 ĐÃ CHẾT sau khi bị killChrome
    expect(existsSync(pid1File)).toBe(true);
    const pid1 = Number(readFileSync(pid1File, "utf8").trim());
    expect(Number.isInteger(pid1) && pid1 > 0).toBe(true);

    let pid1Alive = true;
    for (let k = 0; k < 20; k++) {
      try {
        process.kill(pid1, 0);
        await new Promise((r) => setTimeout(r, 25));
      } catch {
        pid1Alive = false;
        break;
      }
    }
    expect(pid1Alive, `Tiến trình Chrome lần 1 (PID ${pid1}) phải bị killChrome tiêu diệt`).toBe(
      false,
    );

    launched.kill();
  });

  it("Ca 6: Chrome giả nhận kết nối TCP nhưng không phản hồi HTTP (treo) -> fetchTimeoutMs ngắt kết nối giúp vòng chờ kết thúc có hạn", async () => {
    const port = await freePort();
    const openSockets = new Set<net.Socket>();
    // Tạo TCP server nhận kết nối nhưng không gửi dữ liệu phản hồi (treo socket)
    const hangingServer = net.createServer((socket) => {
      openSockets.add(socket);
      socket.on("close", () => openSockets.delete(socket));
    });
    createdServers.push(hangingServer as any);
    await new Promise<void>((r) => hangingServer.listen(port, "127.0.0.1", r));

    // Dùng Node script chạy giả lập Chrome để tiến trình vẫn sống
    const fakeScript = path.join(tmpDir, "fake-chrome-idle.js");
    writeFileSync(
      fakeScript,
      orphanGuard(`
      setInterval(() => {}, 1000);
      `),
    );

    const start = Date.now();
    let caught: Error | null = null;
    try {
      await launchChrome({
        cdpPort: port,
        userDataDir: path.join(tmpDir, "user-data"),
        executable: process.execPath,
        customArgs: () => [fakeScript],
        timeoutMs: 300,
        pollIntervalMs: 50,
        fetchTimeoutMs: 100,
        log: () => {},
      });
    } catch (err) {
      caught = err as Error;
    }

    const elapsed = Date.now() - start;
    expect(caught).not.toBeNull();
    // 2 lần thử x 300ms + overhead fetch timeout 100ms: kết thúc có hạn (< 3500ms), không bị treo vĩnh viễn
    expect(elapsed).toBeLessThan(3500);
    expect(caught!.message).toMatch(/Không kết nối được Chrome DevTools/);

    for (const s of openSockets) {
      s.destroy();
    }
  });

  it("Ca 7: Executable không tồn tại -> reject ngay lập tức không sập tiến trình và không thử lại", async () => {
    const port = await freePort();
    const logs: string[] = [];
    const nonExistentExec = path.join(tmpDir, "nonexistent-google-chrome-xyz");

    const start = Date.now();
    let caught: Error | null = null;
    try {
      await launchChrome({
        cdpPort: port,
        userDataDir: path.join(tmpDir, "user-data"),
        executable: nonExistentExec,
        timeoutMs: 5000,
        log: (m) => logs.push(m),
      });
    } catch (err) {
      caught = err as Error;
    }

    const elapsed = Date.now() - start;
    expect(caught).not.toBeNull();
    // Bắt lỗi spawnError và thoát ngay lập tức (< 1000 ms), không chờ hết 5000 ms timeout
    expect(elapsed).toBeLessThan(1000);
    expect(caught!.message).toContain(`Không chạy được ${nonExistentExec}:`);
    expect(logs).not.toContain("đã dựng lại Chrome lần 2");
  });

  it("Ca 8: cdpWaitMs và DEFAULT_CDP_TIMEOUT_MS trả 60000 ms khi CI, 30000 ms ở máy dev (#1506)", () => {
    const oldCi = process.env.CI;
    expect(DEFAULT_CDP_TIMEOUT_MS).toBe(oldCi ? 60000 : 30000);
    try {
      process.env.CI = "true";
      expect(cdpWaitMs()).toBe(60000);
      delete process.env.CI;
      expect(cdpWaitMs()).toBe(30000);
    } finally {
      if (oldCi !== undefined) process.env.CI = oldCi;
      else delete process.env.CI;
    }
  });

  it("Ca 9: Chrome giả trả mảng rỗng [] hoặc target chưa phải page trong vài trăm ms -> đợi đúng page target và thành công ở LẦN 1 (#1506)", async () => {
    const port = await freePort();
    const fakeScript = path.join(tmpDir, "fake-chrome-empty-targets.js");

    // Fake Chrome: 300 ms đầu trả target không phải 'page' (ví dụ service_worker / browser), sau 300 ms trả page target
    writeFileSync(
      fakeScript,
      orphanGuard(`
      const http = require("node:http");
      const port = Number(process.argv[2]);
      const start = Date.now();
      const server = http.createServer((req, res) => {
        if (req.url === "/json") {
          res.writeHead(200, { "Content-Type": "application/json" });
          if (Date.now() - start < 300) {
            res.end(JSON.stringify([
              { type: "service_worker", webSocketDebuggerUrl: "ws://127.0.0.1:" + port + "/devtools/sw/1" }
            ]));
          } else {
            res.end(JSON.stringify([
              { type: "service_worker", webSocketDebuggerUrl: "ws://127.0.0.1:" + port + "/devtools/sw/1" },
              { type: "page", webSocketDebuggerUrl: "ws://127.0.0.1:" + port + "/devtools/page/1" }
            ]));
          }
        } else {
          res.writeHead(404);
          res.end();
        }
      });
      server.listen(port, "127.0.0.1");
      setInterval(() => {}, 1000);
      `),
    );

    const logs: string[] = [];
    const launched = await launchChrome({
      cdpPort: port,
      userDataDir: path.join(tmpDir, "user-data"),
      executable: process.execPath,
      customArgs: (p) => [fakeScript, String(p)],
      timeoutMs: 4000,
      pollIntervalMs: 50,
      log: (m) => logs.push(m),
    });

    expect(launched.diag.attempts).toBe(1);
    expect(launched.webSocketDebuggerUrl).toBe(`ws://127.0.0.1:${port}/devtools/page/1`);
    expect(logs).not.toContain("đã dựng lại Chrome lần 2");

    launched.kill();
  });

  describe("dọn nhóm Chrome và userDataDir khi node thoát hoặc nhận tín hiệu (#2621)", () => {
    const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
    const e2eChromePath = path.resolve(
      path.dirname(fileURLToPath(import.meta.url)),
      "e2e-chrome.ts",
    );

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

    const runChildCase = async (mode: "SIGTERM" | "throw") => {
      const port = await freePort();
      const profileDir = mkdtempSync(path.join(tmpDir, `profile-${mode.toLowerCase()}-`));
      const infoFile = path.join(tmpDir, `info-${mode.toLowerCase()}.json`);
      const childPidFile = path.join(tmpDir, `child-${mode.toLowerCase()}.pid`);
      const fakeExe = path.join(tmpDir, `fake-e2e-chrome-${mode.toLowerCase()}`);
      const runnerFile = path.join(tmpDir, `runner-${mode.toLowerCase()}.ts`);

      // Chrome giả sinh 1 tiến trình con cùng nhóm để kiểm SIGKILL dọn cả nhóm, không chỉ tiến trình gốc
      writeExecutable(
        fakeExe,
        orphanGuard(`#!/usr/bin/env node
const fs = require("node:fs");
const http = require("node:http");
const { spawn } = require("node:child_process");
const arg = process.argv.find((a) => a.startsWith("--remote-debugging-port="));
const port = Number(arg.split("=")[1]);
const cp = spawn(process.execPath, ["-e", "setTimeout(() => {}, 60000)"], { stdio: "ignore" });
fs.writeFileSync(${JSON.stringify(childPidFile)}, String(cp.pid));
http.createServer((req, res) => {
  res.writeHead(200, { "Content-Type": "application/json" });
  res.end(JSON.stringify([{ type: "page", webSocketDebuggerUrl: "ws://127.0.0.1:" + port + "/devtools/page/1" }]));
}).listen(port, "127.0.0.1");
setInterval(() => {}, 1000);
`),
      );

      writeFileSync(
        runnerFile,
        `import fs from "node:fs";
import { launchChrome } from ${JSON.stringify(e2eChromePath)};
async function main() {
  const launched = await launchChrome({
    cdpPort: ${port},
    userDataDir: ${JSON.stringify(profileDir)},
    executable: ${JSON.stringify(fakeExe)},
    timeoutMs: 8000,
    pollIntervalMs: 50,
    log: () => {},
  });
  const childPid = Number(fs.readFileSync(${JSON.stringify(childPidFile)}, "utf8"));
  const payload = JSON.stringify({ chromePid: launched.chrome.pid, childPid, profileDir: ${JSON.stringify(profileDir)} });
  fs.writeFileSync(${JSON.stringify(infoFile + ".tmp")}, payload);
  fs.renameSync(${JSON.stringify(infoFile + ".tmp")}, ${JSON.stringify(infoFile)});
  if (${JSON.stringify(mode)} === "throw") {
    throw new Error("loi-ngoai-try-e2e-2621");
  }
  setInterval(() => {}, 1000);
}
main();
`,
      );

      const child = spawn(process.execPath, ["--import", "tsx", runnerFile], {
        cwd: repoRoot,
        stdio: ["ignore", "ignore", "pipe"],
      });
      const exitPromise = new Promise<{ code: number | null; signal: NodeJS.Signals | null }>(
        (resolve) => {
          child.once("exit", (code, signal) => resolve({ code, signal }));
        },
      );

      let info: { chromePid: number; childPid: number; profileDir: string } | null = null;
      try {
        const ready = await waitUntil(() => existsSync(infoFile), 10000);
        expect(ready, `tiến trình con không ghi infoFile (${mode})`).toBe(true);
        info = JSON.parse(readFileSync(infoFile, "utf8"));

        if (mode === "SIGTERM") {
          expect(alive(info!.chromePid), "fake-chrome phải đang sống trước SIGTERM").toBe(true);
          expect(alive(info!.childPid), "tiến trình con của fake-chrome phải đang sống").toBe(true);
          expect(existsSync(info!.profileDir), "userDataDir phải tồn tại").toBe(true);
          child.kill("SIGTERM");
        }

        const exit = await exitPromise;
        if (mode === "throw") {
          expect(exit.code).toBe(1);
          expect(exit.signal).toBeNull();
        } else {
          expect(exit.signal).toBe("SIGTERM");
          expect(exit.code).toBeNull();
        }

        const cleaned = await waitUntil(
          () => !alive(info!.chromePid) && !alive(info!.childPid) && !existsSync(info!.profileDir),
          5000,
        );
        expect(cleaned, `nhóm Chrome hoặc userDataDir còn sót sau ${mode}`).toBe(true);
      } finally {
        if (child.exitCode === null && child.signalCode === null) {
          try {
            child.kill("SIGKILL");
          } catch {
            /* bỏ qua */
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
                  /* bỏ qua */
                }
              }
            }
          }
          rmSync(info.profileDir, { recursive: true, force: true });
        }
      }
    };

    it("node nhận SIGTERM -> SIGKILL cả nhóm Chrome giả, xoá userDataDir và giữ nguyên tín hiệu SIGTERM", async () => {
      await runChildCase("SIGTERM");
    });

    it("node ném lỗi ngoài try/finally -> bộ nghe exit dọn cả nhóm Chrome giả, xoá userDataDir và giữ mã thoát 1", async () => {
      await runChildCase("throw");
    });

    it("mở nhiều Chrome cùng lúc không chồng bộ nghe; kill() gỡ sạch bộ nghe khi đóng hết", async () => {
      const events = ["exit", "SIGINT", "SIGTERM", "SIGHUP"] as const;
      const snap = () => Object.fromEntries(events.map((e) => [e, process.listenerCount(e)]));
      const before = snap();

      const port1 = await freePort();
      const port2 = await freePort();
      const fakeScript = path.join(tmpDir, "fake-chrome-multi.js");
      writeFileSync(
        fakeScript,
        orphanGuard(`
        const http = require("node:http");
        const port = Number(process.argv[2]);
        http.createServer((req, res) => {
          res.writeHead(200, { "Content-Type": "application/json" });
          res.end(JSON.stringify([{ type: "page", webSocketDebuggerUrl: "ws://127.0.0.1:" + port + "/devtools/page/1" }]));
        }).listen(port, "127.0.0.1");
        setInterval(() => {}, 1000);
        `),
      );

      const h1 = await launchChrome({
        cdpPort: port1,
        userDataDir: path.join(tmpDir, "multi-1"),
        executable: process.execPath,
        customArgs: (p) => [fakeScript, String(p)],
        timeoutMs: 5000,
        pollIntervalMs: 50,
        log: () => {},
      });
      const h2 = await launchChrome({
        cdpPort: port2,
        userDataDir: path.join(tmpDir, "multi-2"),
        executable: process.execPath,
        customArgs: (p) => [fakeScript, String(p)],
        timeoutMs: 5000,
        pollIntervalMs: 50,
        log: () => {},
      });
      try {
        const both = snap();
        for (const e of events) {
          expect(both[e], `listener ${e} khi mở 2 Chrome chỉ được tăng 1`).toBe(before[e] + 1);
        }
        h1.kill();
        const oneLeft = snap();
        for (const e of events) {
          expect(oneLeft[e], `listener ${e} còn 1 Chrome phải giữ nguyên`).toBe(before[e] + 1);
        }
      } finally {
        h1.kill();
        h2.kill();
      }
      const after = snap();
      for (const e of events) {
        expect(after[e], `listener ${e} sau khi kill() hết phải trả về ban đầu`).toBe(before[e]);
      }
    });
  });
});
