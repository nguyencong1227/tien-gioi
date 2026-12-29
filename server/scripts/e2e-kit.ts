// Khung dùng chung cho các E2E thật hai tab Chrome (CDP): lớp `Tab` (gom lỗi console, evaluate, chờ điều kiện, ảnh chụp).
// Tách từ `e2e-pk.ts` cho E2E mới (`e2e-tong-mon.ts`); các E2E cũ giữ bản sao riêng của chúng.
import { execSync, type ChildProcess } from "node:child_process";
import type net from "node:net";
import fs, { mkdirSync, rmSync, writeFileSync } from "node:fs";
import path from "node:path";
import WebSocket from "ws";

export const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
/** Thư mục ảnh chụp THƯỜNG LỆ (`E2E_SHOTS`): chỉ bật khi dev xin. KHÔNG bật theo `E2E_LOG_DIR`: `Page.captureScreenshot` rất chậm khi máy / runner bị
 *  bóp CPU (WebGL phần mềm), mà nhiều ca chụp đúng lúc một lớp phủ có hẹn giờ đang hiện (vd `e2e-bi-canh-nga` ảnh "1-gục"): bật theo log làm
 *  lớp phủ biến mất trước khi ca kiểm đọc nó (#694, hồi quy của #704). */
export const SHOTS = process.env.E2E_SHOTS ? path.resolve(process.env.E2E_SHOTS) : undefined;
/** Thư mục ảnh CHẨN ĐOÁN khi đỏ (`shot(file, { onFailure: true })`): `E2E_SHOTS` nếu có, không thì thư mục log của `e2e:all` (artifact CI). */
export const FAILURE_SHOTS = process.env.E2E_SHOTS
  ? path.resolve(process.env.E2E_SHOTS)
  : process.env.E2E_LOG_DIR
    ? path.resolve(process.env.E2E_LOG_DIR)
    : undefined;
export const TIMEOUT = 15000;

/**
 * Vòng chờ điều kiện: gọi `ev()` tới khi nó trả `true` hoặc hết hạn. `ev` (thường là `Runtime.evaluate` với `awaitPromise`) có thể BLOCK LÂU
 * khi luồng chính trang jank (E2E_JANK_MS, render nặng); thời gian BLOCK đó là trang bị bóp, KHÔNG phải ta chậm phát hiện, nên KHÔNG tính vào
 * hạn — ngược lại một lần `ev` chặn dài hơn hạn còn lại sẽ làm vòng thoát "hết thời gian chờ" OAN dù điều kiện sắp thoả (#3161, họ ca flake
 * `waitFor` canh trạng thái hẹn giờ: net-slow / khiên / dải Mất kết nối...). `blockedMs` cộng dồn thời gian `ev` bloque; hết hạn tính theo
 * thời gian THẬT TRỪ thời gian bloque, nên vẫn thoát khi jank kéo dài (mỗi lượt `sleep` đóng một phần hạn). Inject `now`/`sleep` để test_unit
 * chạy determinstic không cần Chrome.
 *
 * **Trần giờ tường CỨNG** (`hardCapMs`, mặc định `3 × timeoutMs`; A.1 #3330): bù jank chỉ hợp lý cho đứng hình LUỒNG CHÍNH vài giây. Nếu `ev`
 * bloque THẬT (kết nối CDP treo, KHÔNG phải jank) mỗi lượt vài giây, tổng giờ tường = hạn × số lượt có thể tới ~25 phút (10 s/lượt × 150 lượt
 * với hạn 15 s), ăn hết timeout job. Nên đặt trần tuyệt đối theo giờ tường THẬT (KHÔNG trừ `blockedMs`): vượt thì ném sớm — đó là lỗi hạ tầng,
 * KHÔNG phải jank cần bù. Ngưỡng 3× cho dư địa đủ bù jank kéo dài nhưng chặn đứng vòng chạy vô hạn khi `ev` treo.
 */
export async function pollUntil(
  ev: () => Promise<boolean>,
  timeoutMs: number,
  sleepMs: number,
  deps: { now: () => number; sleep: (ms: number) => Promise<unknown>; hardCapMs?: number } = {
    now: Date.now,
    sleep,
  },
): Promise<void> {
  const { now, sleep: slp } = deps;
  const start = now();
  const hardCapMs = deps.hardCapMs ?? 3 * timeoutMs;
  let blockedMs = 0;
  for (;;) {
    const elapsed = now() - start;
    if (elapsed >= hardCapMs)
      throw new Error(
        `pollUntil vượt trần giờ tường (${hardCapMs}ms): ev bloque thật, KHÔNG phải jank (#3161, A.1 #3330)`,
      );
    if (elapsed - blockedMs >= timeoutMs) throw new Error(`Hết thời gian chờ (${timeoutMs}ms)`);
    const t0 = now();
    let ok = false;
    try {
      ok = await ev();
    } catch {
      /* đang chờ điều kiện thoả mãn */
    }
    blockedMs += now() - t0; // thời gian ev bloque (trang jank) KHÔNG tính vào hạn
    if (ok) return;
    await slp(sleepMs);
  }
}

/**
 * Cờ fallback WebGL phần mềm (SwiftShader) khi không có GPU / trên CI (#2130).
 * Từ Chrome 159 (ảnh runner `ubuntu26 20261214.36.1`), chỉ `--disable-gpu` làm `canvas.getContext("webgl")` trả `null`
 * nên Phaser rơi sang Canvas2D (bỏ qua `Image.setTint()`, khiến sương / ambient / vignette vẽ trắng tinh).
 * Thêm `--enable-unsafe-swiftshader` khôi phục WebGL phần mềm SwiftShader như thiết kế gốc.
 */
const SWIFTSHADER_FALLBACK_FLAGS = ["--disable-gpu", "--enable-unsafe-swiftshader"];

/** Trả về cờ tăng tốc GPU NVIDIA RTX hoặc lùi về phần mềm (SwiftShader WebGL) nếu không có GPU / trên CI */
export function getChromeGpuFlags(): string[] {
  if (process.env.FORCE_SWIFTSHADER === "1") {
    return ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"];
  }
  if (process.env.DISABLE_GPU === "1") {
    return [...SWIFTSHADER_FALLBACK_FLAGS];
  }
  if (process.env.CI && !process.env.FORCE_GPU) {
    return [...SWIFTSHADER_FALLBACK_FLAGS];
  }
  try {
    const hasNvidiaDevice = fs.existsSync("/dev/nvidia0");
    const hasNvidiaVulkan =
      fs.existsSync("/usr/share/vulkan/icd.d/nvidia_icd.json") ||
      fs.existsSync("/etc/vulkan/icd.d/nvidia_icd.json");
    if (hasNvidiaDevice && hasNvidiaVulkan) {
      return ["--enable-gpu", "--use-gl=angle", "--use-angle=vulkan"];
    }
  } catch {
    /* bỏ qua */
  }
  return [...SWIFTSHADER_FALLBACK_FLAGS];
}

/**
 * Các thư mục / tệp nguồn ảnh hưởng tới `client/dist` (#3385): chỉ cần một tệp (không tính `*.test.ts`/`*.spec.ts`)
 * mới hơn `client/dist/index.html` thì bản dựng đã cũ và cần dựng lại trước khi chạy E2E.
 */
export const CLIENT_BUILD_INPUTS = [
  "client/src",
  "client/public",
  "client/build",
  "client/index.html",
  "client/vite.config.ts",
  "shared/src",
  "shared/maps",
] as const;

export interface ClientDistStatus {
  /** `client/dist/index.html` có tồn tại không */
  exists: boolean;
  /** `true` nếu thiếu `client/dist/index.html` hoặc có tệp nguồn mới hơn nó */
  stale: boolean;
  /** Lý do cần dựng lại (`null` nếu bản dựng hiện tại còn mới) */
  reason: "missing" | "stale" | null;
  /** `mtimeMs` của `client/dist/index.html` (0 nếu thiếu) */
  distMtimeMs: number;
  /** `mtimeMs` lớn nhất trong các đầu vào nguồn (0 nếu chưa quét / không có tệp) */
  latestSourceMtimeMs: number;
  /** Đường dẫn tương đối (POSIX) của tệp nguồn mới nhất để in chẩn đoán */
  latestSourcePath: string | null;
}

/**
 * Quét đệ quy tìm tệp có `mtimeMs` lớn nhất trong danh sách đường dẫn tương đối `inputs` dưới `repoRoot`.
 * Bỏ qua tệp/thư mục ẩn, `node_modules`, và tệp test (`*.test.ts`, `*.spec.ts` không vào gói `client/dist`).
 */
export function newestFileIn(
  repoRoot: string,
  inputs: readonly string[] = CLIENT_BUILD_INPUTS,
): { mtimeMs: number; relPath: string | null } {
  let maxMs = 0;
  let relPath: string | null = null;
  const walk = (abs: string) => {
    let st: fs.Stats;
    try {
      st = fs.statSync(abs);
    } catch {
      return;
    }
    if (st.isFile()) {
      if (st.mtimeMs > maxMs) {
        maxMs = st.mtimeMs;
        relPath = path.relative(repoRoot, abs).split(path.sep).join("/");
      }
      return;
    }
    if (!st.isDirectory()) return;
    let entries: fs.Dirent[];
    try {
      entries = fs.readdirSync(abs, { withFileTypes: true });
    } catch {
      return;
    }
    for (const entry of entries) {
      if (entry.name.startsWith(".") || entry.name === "node_modules") continue;
      if (entry.isFile() && /\.(?:test|spec)\.[cm]?[jt]sx?$/.test(entry.name)) continue;
      walk(path.join(abs, entry.name));
    }
  };
  for (const rel of inputs) walk(path.join(repoRoot, rel));
  return { mtimeMs: maxMs, relPath };
}

/** Kiểm tra `client/dist/index.html` còn mới hơn mọi tệp nguồn trong `CLIENT_BUILD_INPUTS` hay không (#3385). */
export function inspectClientDist(
  repoRoot: string,
  inputs: readonly string[] = CLIENT_BUILD_INPUTS,
): ClientDistStatus {
  const distHtml = path.join(repoRoot, "client/dist/index.html");
  if (!fs.existsSync(distHtml)) {
    return {
      exists: false,
      stale: true,
      reason: "missing",
      distMtimeMs: 0,
      latestSourceMtimeMs: 0,
      latestSourcePath: null,
    };
  }
  const distMtimeMs = fs.statSync(distHtml).mtimeMs;
  const latest = newestFileIn(repoRoot, inputs);
  const stale = latest.mtimeMs > distMtimeMs;
  return {
    exists: true,
    stale,
    reason: stale ? "stale" : null,
    distMtimeMs,
    latestSourceMtimeMs: latest.mtimeMs,
    latestSourcePath: latest.relPath,
  };
}

/**
 * Đảm bảo `client/dist` tồn tại và KHÔNG cũ hơn mã nguồn trước khi chạy kịch bản E2E (#3385).
 * - Thiếu `client/dist/index.html` hoặc có tệp nguồn mới hơn -> chạy `npm run build -w client`.
 * - Bản dựng còn mới (`mtime >= nguồn mới nhất`, vd CI vừa build xong) -> không dựng lại thừa.
 */
export function ensureClientDist(
  repoRoot: string,
  opts: {
    inputs?: readonly string[];
    build?: (cwd: string) => void;
    log?: (msg: string) => void;
  } = {},
): { rebuilt: boolean; status: ClientDistStatus } {
  const status = inspectClientDist(repoRoot, opts.inputs);
  if (!status.stale) return { rebuilt: false, status };
  const log = opts.log ?? console.log;
  if (status.reason === "missing") {
    log("- client/dist chưa có: đang chạy `npm run build -w client`...");
  } else {
    log(
      `- client/dist cũ hơn ${status.latestSourcePath ?? "mã nguồn"}: đang chạy \`npm run build -w client\`...`,
    );
  }
  if (opts.build) {
    opts.build(repoRoot);
  } else {
    execSync("npm run build -w client", { cwd: repoRoot, stdio: "inherit" });
  }
  return { rebuilt: true, status };
}

/**
 * Giết cả NHÓM tiến trình của Chrome (gốc + gpu + renderer...). `spawn` PHẢI có `detached: true` (Chrome làm chủ nhóm riêng); chỉ
 * `chrome.kill()` thì tiến trình con còn sống và ghi lại thư mục dữ liệu sau khi `rm -rf` đã chạy => sót `/tmp/tien-gioi-e2e-*-chrome-*`.
 */
export function killChrome(chrome: ChildProcess | null): void {
  if (!chrome) return;
  try {
    if (chrome.pid) process.kill(-chrome.pid, "SIGKILL");
    else chrome.kill("SIGKILL");
  } catch {
    chrome.kill("SIGKILL");
  }
}

/** Xoá thư mục tạm sau khi Chrome đã bị giết: đợi tiến trình con tắt hẳn, xoá, đợi lần nữa rồi xoá lại (bắt phần ghi muộn). */
export async function removeTmpDirs(...dirs: string[]): Promise<void> {
  const rm = () => {
    for (const d of dirs) {
      try {
        rmSync(d, { recursive: true, force: true });
      } catch {
        /* bỏ qua */
      }
    }
  };
  await sleep(1200);
  rm();
  await sleep(600);
  rm();
}

/** Phần tối thiểu của `World` mà `waitVulnerable` đọc (không kéo cả `World` vào kit). */
export type VulnerableWorld = { shielded: Set<string>; ghosts: Set<string> };

/**
 * Chờ (theo điều kiện, không `sleep` cố định) tới khi máy chủ KHÔNG còn nuốt đòn lên người chơi `sid`. Kịch bản E2E gọi thẳng `hurtPlayer` / `hurtPlayerDot`
 * (`systems/combat.ts`) PHẢI gọi hàm này ngay trước: trên runner CI chậm trang Chrome có thể đứng hình quá `NET_SILENCE_GHOST_MS` (3 s), máy chủ cho người dùng
 * thành hồn lìa xác (`world.ghosts`), có tin lại thì cấp `NET_SHIELD_MS` (3 s) hộ thể mạng (`world.shielded`); trong hai trạng thái đó cả hai hàm bỏ qua đòn
 * (nightly 21/12: "Hộ thể 0,3s", `hp 3148/3148`, #2359 / #2360). Đòn phải đi ĐỒNG BỘ ngay sau `await` này (không `await` nào chen giữa): máy chủ chạy cùng
 * tiến trình, microtask kế tiếp chạy trước mọi tick / tin của macrotask sau nên không kịp cấp hộ thể mới. Hết `ms` mà vẫn được bảo vệ thì ném lỗi RÕ (kèm hai
 * trạng thái) thay vì để đòn bị nuốt rồi đỏ muộn với chẩn đoán mù. KHÔNG dùng cho `kiem-mat-ket-noi.ts` (cố ý thử đòn trong hộ thể).
 */
export async function waitVulnerable(
  world: VulnerableWorld,
  sid: string,
  ms = 12000,
): Promise<void> {
  const end = Date.now() + ms;
  while (world.shielded.has(sid) || world.ghosts.has(sid)) {
    if (Date.now() >= end)
      throw new Error(
        `Hết ${ms} ms mà người chơi vẫn được máy chủ bảo vệ khỏi đòn (hộ thể mạng: ${world.shielded.has(sid)}, hồn lìa xác: ${world.ghosts.has(sid)}): đòn gọi thẳng hurtPlayer sẽ bị nuốt`,
      );
    await sleep(50);
  }
}

/**
 * Biểu thức JS (chạy trong trang): phần tử `#id` THẤY THẬT. `!e.hidden` không đủ: thuộc tính `hidden` (hay `display: none`) của một
 * PHẦN TỬ CHA làm con biến mất mà `e.hidden` của con vẫn `false` (lỗi modal "Phiên Bản Đã Cũ" nằm trong `#ui` ở #264). Kiểm: có phần
 * tử, không `hidden`, `checkVisibility` (tính cả cha, `visibility: hidden`), và có kích thước.
 */
export const shown = (id: string) =>
  `(() => { const e = document.getElementById(${JSON.stringify(id)}); if (!e || e.hidden || !e.checkVisibility({ checkVisibilityCSS: true })) return false; const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0; })()`;

/** Một tab Chrome điều khiển bằng CDP. Gom lỗi console / exception để E2E thất bại nếu có. */
export class Tab {
  private id = 0;
  private pending = new Map<number, (r: any) => void>();
  readonly errors: string[] = [];
  readonly consoleTail: string[] = [];
  private constructor(
    readonly label: string,
    private ws: WebSocket,
  ) {
    ws.onmessage = (event) => {
      try {
        const d = JSON.parse(String(event.data));
        if (d.id && this.pending.has(d.id)) {
          this.pending.get(d.id)!(d);
          this.pending.delete(d.id);
          return;
        }
        if (d.method === "Runtime.exceptionThrown")
          this.errors.push(`EXCEPTION: ${JSON.stringify(d.params.exceptionDetails).slice(0, 300)}`);
        if (d.method === "Runtime.consoleAPICalled") {
          const type = d.params.type;
          const text = (d.params.args ?? [])
            .map((a: any) => a.value ?? a.description ?? "")
            .join(" ");
          this.consoleTail.push(`[${type}] ${text.slice(0, 300)}`);
          if (this.consoleTail.length > 30) this.consoleTail.shift();
          if (type === "error") this.errors.push(`CONSOLE ERROR: ${text.slice(0, 300)}`);
          else if (
            type === "warning" &&
            (text.includes("onMessage() not registered") || text.includes("unhandled"))
          )
            this.errors.push(`CONSOLE WARN: ${text.slice(0, 300)}`);
        }
      } catch {
        /* bỏ qua thông điệp không parse được */
      }
    };
  }

  static async open(label: string, wsUrl: string): Promise<Tab> {
    const ws = new WebSocket(wsUrl);
    await new Promise<void>((resolve, reject) => {
      ws.onopen = () => resolve();
      ws.onerror = (e) => reject(new Error(`CDP ${label}: ${String(e)}`));
    });
    const t = new Tab(label, ws);
    await t.send("Page.enable");
    await t.send("Runtime.enable");
    // Tab nền không bị Chrome làm chậm (cả hai tab phải chạy như đang được xem)
    await t.send("Emulation.setFocusEmulationEnabled", { enabled: true });
    await t.send("Emulation.setDeviceMetricsOverride", {
      width: 1280,
      height: 720,
      deviceScaleFactor: 1,
      mobile: false,
    });
    return t;
  }

  send(method: string, params: Record<string, any> = {}) {
    return new Promise<any>((resolve) => {
      const id = ++this.id;
      this.pending.set(id, resolve);
      this.ws.send(JSON.stringify({ id, method, params }));
    });
  }

  async ev(expr: string) {
    const r = await this.send("Runtime.evaluate", {
      expression: expr,
      awaitPromise: true,
      returnByValue: true,
    });
    if (r.result?.exceptionDetails)
      throw new Error(
        `${this.label}: evaluate lỗi: ${JSON.stringify(r.result.exceptionDetails).slice(0, 300)}`,
      );
    return r.result?.result?.value;
  }

  async waitFor(expr: string, label: string, timeout = TIMEOUT) {
    try {
      // `ev` bloque khi trang jank; pollUntil bù thời gian bloque vào hạn nên jank KHÔNG làm hết hạn oan (#3161).
      await pollUntil(() => this.ev(expr), timeout, 100);
    } catch (e) {
      // Giữ lại thông báo GỐC của pollUntil — đặc biệt "vượt trần giờ tường" khi ev bloque thật (CDP treo), cần chẩn đoán
      // đúng lúc (#3161 A.2): KHÔNG bọc mù vào message chung làm MẤT nguyên nhân. Đính kèm message + `cause` (cả hai cách A gợi ý).
      const detail = e instanceof Error ? e.message : String(e);
      throw new Error(`Hết thời gian chờ (${timeout}ms) ở ${this.label}: ${label} — ${detail}`, {
        cause: e,
      });
    }
  }

  /** Chụp ảnh. Thường lệ chỉ khi có `E2E_SHOTS`; `onFailure: true` (ảnh chẩn đoán lúc đã đỏ, không còn gì để làm hỏng) cũng ghi vào thư mục log CI. */
  async shot(file: string, opts: { onFailure?: boolean } = {}): Promise<string | null> {
    const dir = opts.onFailure ? FAILURE_SHOTS : SHOTS;
    if (!dir) return null;
    try {
      mkdirSync(dir, { recursive: true });
      const r = await this.send("Page.captureScreenshot", { format: "png" });
      const dest = path.join(dir, `${this.label}-${file}.png`);
      writeFileSync(dest, Buffer.from(r.result.data, "base64"));
      return dest;
    } catch {
      return null;
    }
  }

  close() {
    try {
      this.ws.close();
    } catch {
      /* bỏ qua */
    }
  }
}

/**
 * `server.listen(port)` mà LỖI được trả về (reject) thay vì chìm: `new Promise((r) => server.listen(port, r))` không bao giờ resolve khi cổng
 * bận (Colyseus transport chỉ in lỗi), vòng sự kiện cạn và E2E thoát mã 0 không in PASS / THẤT BẠI (false green) và sót thư mục tạm.
 * Cổng do người chạy chỉ định (`explicit`) thì lỗi bận trả thẳng; cổng NGẪU NHIÊN thì thử lại với cổng mới (`pick`) tối đa `attempts` lần.
 * Trả về cổng thực sự đang nghe (đọc từ `server.address()`, nên `pick` có thể trả `0`: hệ điều hành chọn cổng NGUYÊN TỬ lúc nghe, không có khe hở
 * "lấy cổng trống rồi mới `listen`" cho tệp test song song / kết nối ra của hệ điều hành chiếm mất, #1273; cổng lấy sẵn bằng `freePort()` thì vẫn có khe hở đó).
 */
export function listenWithRetry(
  server: net.Server, // http.Server là con của net.Server: dùng được cho cả máy chủ HTTP lẫn proxy TCP
  port: number,
  opts: { explicit: boolean; pick: () => number; attempts?: number; host?: string },
): Promise<number> {
  const attempts = opts.attempts ?? 6;
  return new Promise<number>((resolve, reject) => {
    const tryListen = (p: number, left: number) => {
      const onError = (err: NodeJS.ErrnoException) => {
        server.off("listening", onListening);
        if (err.code === "EADDRINUSE" && !opts.explicit && left > 1)
          tryListen(opts.pick(), left - 1);
        else reject(err);
      };
      const onListening = () => {
        server.off("error", onError);
        const addr = server.address();
        resolve(typeof addr === "object" && addr !== null ? addr.port : p); // cổng THẬT (p có thể là 0)
      };
      server.once("error", onError);
      server.once("listening", onListening);
      if (opts.host) server.listen(p, opts.host);
      else server.listen(p);
    };
    tryListen(port, attempts);
  });
}
