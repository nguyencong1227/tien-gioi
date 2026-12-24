import { spawn } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { afterAll, describe, expect, it } from "vitest";
import { launchChrome, liveChromeCount } from "./chrome-launch.mjs";
import { writeExecutable } from "../../tools/test/write-executable";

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
  const cp = require("node:child_process").spawn(process.execPath, ["-e", "setInterval(() => {}, 1000)"], { stdio: "ignore" });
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
writeExecutable(bin, FAKE);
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
});

// Bộ bảo vệ khi thoát (A báo 24/12/2026: ba nhóm Chrome mồ côi sống 1,5-2,2 giờ ăn ~2,5 lõi sau khi `check-sheet-swipe` bị ngắt).
// Mỗi ca chạy MỘT tiến trình node con thật (script ESM nhập chrome-launch.mjs) với Chrome giả, rồi cho nó thoát KHÔNG qua `close()`.
const LAUNCH_URL = pathToFileURL(
  path.join(path.dirname(fileURLToPath(import.meta.url)), "chrome-launch.mjs"),
).href;
const GUARD_SCRIPT = path.join(dir, "guard.mjs");
writeFileSync(
  GUARD_SCRIPT,
  `import fs from "node:fs";
import { launchChrome } from ${JSON.stringify(LAUNCH_URL)};
const h = await launchChrome({ name: "bao-ve", bin: process.env.GUARD_BIN, waitMs: 8000 });
const child = Number(fs.readFileSync(process.env.FAKE_CHILD_PID, "utf8"));
console.log("READY " + JSON.stringify({ pid: h.chrome.pid, tmp: h.tmp, child }));
if (process.env.GUARD_MODE === "exit") process.exit(0);
if (process.env.GUARD_MODE === "throw") throw new Error("loi gia khong bat");
setInterval(() => {}, 1000);
`,
);

/** Sống thật sự: tiến trình zombie (đã bị kill, chưa ai thu dọn) tính là ĐÃ CHẾT. */
function alive(pid: number): boolean {
  try {
    const stat = readFileSync(`/proc/${pid}/stat`, "utf8");
    return stat.slice(stat.lastIndexOf(")") + 2, stat.lastIndexOf(")") + 3) !== "Z";
  } catch {
    try {
      process.kill(pid, 0);
      return true; // không có /proc (không phải Linux): dùng tín hiệu 0
    } catch {
      return false;
    }
  }
}

async function runGuard(mode: "exit" | "throw" | "wait", signal?: NodeJS.Signals) {
  const pidFile = path.join(dir, `guard-child-${mode}-${signal ?? "none"}`);
  rmSync(pidFile, { force: true });
  const proc = spawn(process.execPath, [GUARD_SCRIPT], {
    env: {
      ...process.env,
      FAKE_MODE: "ok-child",
      FAKE_DELAY_MS: "100",
      FAKE_CHILD_PID: pidFile,
      GUARD_BIN: bin,
      GUARD_MODE: mode,
    },
    stdio: ["ignore", "pipe", "ignore"],
  });
  const exited = new Promise<{ code: number | null; signal: NodeJS.Signals | null }>((res) =>
    proc.once("close", (code, sig) => res({ code, signal: sig })),
  );
  let finished = false;
  void exited.then(() => {
    finished = true;
  });
  let out = "";
  const info = await new Promise<{ pid: number; tmp: string; child: number }>((res, rej) => {
    proc.stdout.on("data", (d) => {
      out += d;
      const m = /READY (.*)/.exec(out);
      if (m) res(JSON.parse(m[1]!));
    });
    void exited.then(() => rej(new Error(`tiến trình con thoát trước READY: ${out}`)));
  });
  try {
    if (signal) {
      expect(alive(info.pid), "Chrome giả phải đang sống trước khi ngắt").toBe(true);
      proc.kill(signal);
    }
    // Hạn chờ có giới hạn: tín hiệu bị nuốt thì node con không bao giờ thoát; ném lỗi để `finally` bên dưới còn kịp kill nó.
    const ex = await Promise.race([
      exited,
      new Promise<never>((_, rej) => {
        setTimeout(() => rej(new Error("node con không thoát sau 8 s")), 8000).unref();
      }),
    ]);
    // Chờ theo điều kiện (không `sleep` cố định): cả nhóm chết và hồ sơ tạm biến mất.
    for (let i = 0; i < 50 && (alive(info.pid) || alive(info.child) || existsSync(info.tmp)); i++) {
      await new Promise((r) => setTimeout(r, 100));
    }
    return { info, ex, chromeAlive: alive(info.pid), childAlive: alive(info.child) };
  } finally {
    if (!finished) proc.kill("SIGKILL"); // đột biến làm node con không thoát: không để sót tiến trình
    for (const [target, kill] of [
      [info.pid, () => process.kill(-info.pid, "SIGKILL")],
      [info.child, () => process.kill(info.child, "SIGKILL")],
    ] as const) {
      if (alive(target)) {
        try {
          kill(); // không để rò khi test đỏ
        } catch {
          // đã thoát
        }
      }
    }
    rmSync(info.tmp, { recursive: true, force: true });
  }
}

describe("chrome-launch: dọn Chrome khi tiến trình thoát mà CHƯA close() (A báo 24/12/2026)", () => {
  it("process.exit() trước close(): cả nhóm Chrome (cả tiến trình con) chết và thư mục hồ sơ bị xoá", async () => {
    const r = await runGuard("exit");
    expect(r.ex.code).toBe(0);
    expect(r.chromeAlive, "Chrome vẫn sống sau khi node thoát").toBe(false);
    expect(r.childAlive, "tiến trình CON của Chrome vẫn sống").toBe(false);
    expect(existsSync(r.info.tmp), "thư mục hồ sơ tạm còn sót").toBe(false);
  }, 20000);

  it("ngoại lệ không bắt: node thoát mã 1 và vẫn dọn cả nhóm", async () => {
    const r = await runGuard("throw");
    expect(r.ex.code).toBe(1);
    expect(r.chromeAlive).toBe(false);
    expect(r.childAlive).toBe(false);
    expect(existsSync(r.info.tmp)).toBe(false);
  }, 20000);

  it.each(["SIGTERM", "SIGINT", "SIGHUP"] as const)(
    "%s (timeout / Ctrl-C / đóng cửa sổ): dọn cả nhóm RỒI thoát đúng bằng tín hiệu đó (không nuốt tín hiệu)",
    async (sig) => {
      const r = await runGuard("wait", sig);
      expect(r.ex.signal).toBe(sig);
      expect(r.chromeAlive).toBe(false);
      expect(r.childAlive).toBe(false);
      expect(existsSync(r.info.tmp)).toBe(false);
    },
    20000,
  );

  it("close() gỡ nhóm khỏi sổ: không giữ pid đã dọn (bộ nghe 'exit' không được bắn nhầm vào pid cấp lại)", async () => {
    setEnv({ FAKE_MODE: "ok", FAKE_DELAY_MS: "100" });
    const before = liveChromeCount();
    const h = await launchChrome({ name: "thu", bin, waitMs: 8000 });
    expect(liveChromeCount()).toBe(before + 1);
    await h.close();
    expect(liveChromeCount()).toBe(before);
  });

  it("lần khởi động hỏng (thoát sớm) cũng không để lại mục trong sổ", async () => {
    setEnv({ FAKE_MODE: "die" });
    const before = liveChromeCount();
    await expect(launchChrome({ name: "thu", bin, waitMs: 20000 })).rejects.toThrow();
    expect(liveChromeCount()).toBe(before);
  });
});
