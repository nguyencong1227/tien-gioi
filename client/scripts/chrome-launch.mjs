/* global process, console, setTimeout */
// Khởi động Chrome headless cho các kịch bản `check-*.mjs` ở E2E hằng đêm (#1458, A đề nghị ở #1458): thay mẫu `spawn("google-chrome")` + vòng chờ 15 s chép ở từng tệp.
// Giống `launchChrome` của `server/scripts/e2e-chrome.ts` (#1432): chờ page target 30 s (60 s khi CI: runner khởi động Chrome nguội chậm, run 45539915300 đỏ oan ở 15,3 s),
// tự thử lại ĐÚNG MỘT lần với cổng + thư mục hồ sơ mới, và khi hỏng in đủ chẩn đoán (lần thử, mã thoát / tín hiệu, đuôi stderr của Chrome) thay vì chỉ "Không tìm thấy Chrome page target".
// `close()` dọn CẢ NHÓM tiến trình (Chrome có nhiều tiến trình con; `chrome.kill()` đơn lẻ để lại tiến trình mồ côi) và xoá thư mục hồ sơ tạm.
// Thoát mà chưa `close()` (`process.exit()`, ngoại lệ, SIGINT / SIGTERM / SIGHUP) vẫn dọn nhờ bộ bảo vệ `installGuards` (xem `live`); SIGKILL thì không bắt được.
import { spawn } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { getChromeGpuFlags } from "./chrome-gpu.mjs";
import { waitPageTarget } from "./chrome-wait.mjs";
import { freePort } from "./free-port.mjs";

/** Số dòng cuối của stderr Chrome giữ lại để chẩn đoán */
export const STDERR_TAIL_LINES = 20;
/** Chờ page target mỗi lần thử: 60 s khi CI (khởi động nguội chậm), 30 s ở máy dev */
export const pageWaitMs = () => (process.env.CI ? 60000 : 30000);

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

/**
 * Nhóm Chrome còn sống của tiến trình này (khoá = pid nhóm, giá trị = thư mục hồ sơ tạm). `close()` gỡ mục của chính nó; mục còn lại do `reapAllChrome` dọn khi tiến trình
 * thoát. Lý do (A báo 24/12/2026): Chrome chạy ở nhóm tiến trình RIÊNG (`detached`) nên khi node thoát mà chưa `close()` (`process.exit()` giữa chừng, ngoại lệ không bắt, `timeout`
 * / Ctrl-C gửi SIGTERM / SIGINT) cả nhóm sống tiếp, ba nhóm treo 1,5-2,2 giờ ăn ~2,5 lõi trên máy chung. SIGKILL (hạn chờ `timeout -s KILL`, OOM) KHÔNG bắt được: nhớ dọn bằng tay.
 */
const live = new Map();
/** Số nhóm Chrome đang được giữ để dọn khi thoát (dùng cho test). */
export const liveChromeCount = () => live.size;

/** Dọn ĐỒNG BỘ mọi nhóm Chrome còn sống (chạy được trong bộ nghe "exit": không `await`). */
export function reapAllChrome() {
  for (const [pid, tmp] of live) {
    try {
      process.kill(-pid, "SIGKILL"); // cả nhóm
    } catch {
      // đã thoát
    }
    try {
      fs.rmSync(tmp, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 });
    } catch {
      // bỏ qua
    }
  }
  live.clear();
}

const GUARD_SIGNALS = ["SIGINT", "SIGTERM", "SIGHUP"];
const signalHandlers = {};
let exitGuard = false;
let signalGuard = false;

/** Gắn bộ bảo vệ một lần cho cả tiến trình: dọn khi "exit"; khi nhận tín hiệu thì dọn rồi bắn lại để thoát đúng mã 128 + n (trừ khi script có bộ nghe riêng). */
function installGuards() {
  if (!exitGuard) {
    exitGuard = true;
    process.on("exit", reapAllChrome);
  }
  if (signalGuard) return;
  signalGuard = true;
  for (const sig of GUARD_SIGNALS) {
    signalHandlers[sig] = () => {
      reapAllChrome();
      for (const s of GUARD_SIGNALS) process.removeListener(s, signalHandlers[s]);
      signalGuard = false; // lần khởi động sau (nếu script có bộ nghe riêng và vẫn chạy tiếp) gắn lại
      if (process.listenerCount(sig) === 0) process.kill(process.pid, sig);
    };
    process.on(sig, signalHandlers[sig]);
  }
}

/** Một lần khởi động: cổng + hồ sơ mới, Chrome nhóm tiến trình riêng, giữ đuôi stderr. Chưa chờ page target. */
async function startChrome({ name, extraArgs, url, bin }) {
  const cdpPort = await freePort();
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), `tg-check-${name}-`));
  const args = [
    "--headless=new",
    "--no-sandbox",
    // KHÔNG hỏi keyring hệ thống (gnome-keyring / libsecret qua DBus) khi mã hoá cookie: keyring đang KHOÁ (máy vừa khởi động lại, chưa ai đăng nhập đồ hoạ) làm mạng của Chrome
    // treo im ở bước điều hướng (0 % CPU, mọi lệnh CDP không trả lời; 28/11/2026). `--password-store=basic` bỏ qua keyring; kịch bản kiểm không lưu mật khẩu thật.
    "--password-store=basic",
    ...extraArgs,
    ...getChromeGpuFlags(),
    `--remote-debugging-port=${cdpPort}`,
    `--user-data-dir=${tmp}`,
    url,
  ];
  const chrome = spawn(bin, args, { stdio: ["ignore", "ignore", "pipe"], detached: true });
  const groupPid = chrome.pid; // undefined khi không chạy được (sự kiện "error"): khi đó không có nhóm nào để dọn
  if (groupPid) {
    live.set(groupPid, tmp);
    installGuards();
  }
  const tail = [];
  let exit = null;
  let spawnError = null;
  chrome.stderr.on("data", (d) => {
    for (const line of String(d).split("\n")) {
      if (line.trim()) tail.push(line.trim());
    }
    if (tail.length > STDERR_TAIL_LINES) tail.splice(0, tail.length - STDERR_TAIL_LINES);
  });
  chrome.once("exit", (code, signal) => {
    exit = { code, signal };
  });
  chrome.once("error", (e) => {
    spawnError = e;
  });
  const close = async () => {
    // Gỡ TRƯỚC khi kill: pid nhóm đã dọn có thể được hệ điều hành cấp lại, bộ nghe "exit" không được bắn nhầm vào tiến trình khác.
    if (groupPid) live.delete(groupPid);
    try {
      process.kill(-chrome.pid, "SIGKILL"); // cả nhóm
    } catch {
      try {
        chrome.kill("SIGKILL");
      } catch {
        // đã thoát
      }
    }
    if (exit === null && spawnError === null) {
      await new Promise((r) => {
        chrome.once("exit", r);
        setTimeout(r, 1500);
      });
    }
    try {
      fs.rmSync(tmp, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
    } catch {
      // bỏ qua
    }
  };
  return {
    chrome,
    cdpPort,
    tmp,
    close,
    stopped: () => exit !== null || spawnError !== null,
    diag: () => ({
      exit,
      spawnError: spawnError ? String(spawnError.message ?? spawnError) : null,
      stderrTail: [...tail],
    }),
  };
}

/**
 * Khởi động Chrome và chờ page target; thử lại đúng một lần khi hỏng. Trả `{ chrome, cdpPort, tmp, page, attempts, close }`.
 * Hỏng cả hai lần thì dọn sạch và ném Error kèm chẩn đoán từng lần.
 * @param {{ name: string, extraArgs?: string[], url?: string, waitMs?: number, attempts?: number, bin?: string }} opts
 */
export async function launchChrome(opts) {
  const {
    name,
    extraArgs = [],
    url = "about:blank",
    waitMs = pageWaitMs(),
    attempts = 2,
    bin = process.env.CHROME_BIN || "google-chrome",
  } = opts;
  const failures = [];
  for (let attempt = 1; attempt <= attempts; attempt++) {
    const started = Date.now();
    const h = await startChrome({ name, extraArgs, url, bin });
    const page = await waitPageTarget(h.cdpPort, waitMs, h.stopped);
    if (page) {
      if (attempt > 1) {
        console.log(
          `  (Chrome khởi động được ở lần thử ${attempt}; lần trước: ${failures.at(-1)})`,
        );
      }
      return {
        chrome: h.chrome,
        cdpPort: h.cdpPort,
        tmp: h.tmp,
        page,
        attempts: attempt,
        close: h.close,
      };
    }
    const d = h.diag();
    const why = d.spawnError
      ? `không chạy được "${bin}": ${d.spawnError}`
      : d.exit
        ? `Chrome thoát sớm (mã ${d.exit.code}, tín hiệu ${d.exit.signal})`
        : `hết ${Math.round((Date.now() - started) / 1000)} s mà cổng CDP ${h.cdpPort} chưa có page target`;
    failures.push(
      d.stderrTail.length > 0 ? `${why}; stderr: ${d.stderrTail.slice(-5).join(" | ")}` : why,
    );
    await h.close();
    if (attempt < attempts) await sleep(500);
  }
  throw new Error(
    `Không tìm thấy Chrome page target sau ${attempts} lần khởi động (kịch bản ${name}): ${failures
      .map((f, i) => `[lần ${i + 1}] ${f}`)
      .join(" ; ")}`,
  );
}
