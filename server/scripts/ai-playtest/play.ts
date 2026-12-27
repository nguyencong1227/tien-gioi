// Bộ chơi thử AI (#1194, QUYET_DINH_M3 mục 60.1): lái Chrome THẬT qua CDP, chơi kịch bản bằng BÀN PHÍM
// (phím thật `Input.dispatchKeyEvent`, isTrusted), chụp ảnh nhiều khung, ghi số đo (FPS từ rAF, vị trí
// dự đoán client predX/predY), phát hiện lỗi "nhìn mới thấy" (drift / closed-fail), ra `manifest.json`
// (hợp đồng manifest.ts) cho bước AI chấm ảnh. KHÔNG sửa mã trò chơi: lỗi tìm ra mở issue dev-a/dev-b.
//
// Cách chạy:
//   npm run ai-playtest -w server                       # mặc định: ra tmp/ai-playtest/<ngày>-<sha>/
//   npm run ai-playtest -w server -- --out <dir>        # thư mục kết quả
//   npm run ai-playtest -w server -- --only enter,move  # chỉ chạy một số bước
//   npm run ai-playtest -w server -- --viewports 412x915,1366x768
//   npm run ai-playtest -w server -- --png              # ảnh PNG thay JPEG q85
import { spawn, type ChildProcess } from "node:child_process";
import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import WebSocket from "ws";
import {
  DEFAULT_MAP_ID,
  FINAL_CHOICE_DEFS,
  FINAL_CHOICE_QUEST_ID,
  NPC_BY_ID,
  QUEST_BY_ID,
  getMap,
  type NpcDef,
} from "@tien-gioi/shared";
import { getChromeGpuFlags, killChrome, removeTmpDirs, sleep } from "../e2e-kit";
import { ACT_CONFIRM_GUARD_MS } from "../../../client/src/act-confirm";
import {
  spawnPlaytestServer,
  currentHeadSha,
  type PlaytestServer,
  type SeedPlayer,
} from "./server-spawn";
import { chapterRoute } from "./chuong-map";
import { diemKeTiep } from "./duong-di";
import { selectSteps, splitList } from "./select";
import { scaleTimeout, slowFrameMs, slowFrameSource } from "./slow-frame";
import {
  DEFAULT_VIEWPORTS,
  validateManifest,
  exitCodeOf,
  formatStepFindings,
  netErrorLine,
  currentCommit,
  pickViewports,
  type Manifest,
  type PlayerSample,
  type StepResult,
  type Viewport,
  type Finding,
} from "./manifest";
import {
  driftFinding,
  stuckFinding,
  stallFinding,
  closedFailFinding,
  ioErrorsBlockOk,
} from "./detect";

/** Hệ số giả CPU chậm (`--cpu-throttle N`); 1 = không giả. Đặt ở `main`, đọc ở `PlayTab.setViewport`. */
let CPU_THROTTLE = 1;
/** Số ms bận mỗi khung (`--slow-frame <ms>` / `TG_SLOW_FRAME_MS`); 0 = tắt. Đặt ở `main`, đọc ở `PlayTab.seedIdentity`. */
let SLOW_FRAME_MS = 0;

const here = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(here, "../../..");

const argFlag = (args: string[], name: string): boolean => args.includes(`--${name}`);
const argVal = (args: string[], name: string): string | undefined => {
  const i = args.indexOf(`--${name}`);
  return i >= 0 ? args[i + 1] : undefined;
};

/** Hình dạng chung của một phím thật (đủ cho `press`/`hold`/`down`/`up`); `KEY` và `digitKey` cùng thỏa. */
type KeySpec = { key: string; code: string; vk: number };

/** Danh sách phím thật cần, đúng mã `code`/`windowsVirtualKeyCode` của Chrome (KeyX -> X, Digit1 -> 1). */
const KEY = {
  w: { key: "w", code: "KeyW", vk: 87 },
  a: { key: "a", code: "KeyA", vk: 65 },
  s: { key: "s", code: "KeyS", vk: 83 },
  d: { key: "d", code: "KeyD", vk: 68 },
  f: { key: "f", code: "KeyF", vk: 70 }, // nói chuyện / tương tác (mở hộp thoại NPC)
  b: { key: "b", code: "KeyB", vk: 66 }, // túi đồ
  c: { key: "c", code: "KeyC", vk: 67 }, // nhân vật
  n: { key: "n", code: "KeyN", vk: 78 }, // sổ nhiệm vụ
  g: { key: "g", code: "KeyG", vk: 71 }, // tông môn
  m: { key: "m", code: "KeyM", vk: 77 }, // bản đồ
  e: { key: "e", code: "KeyE", vk: 69 }, // cài đặt
  escape: { key: "Escape", code: "Escape", vk: 27 },
} as const;

/** Phím số `n` (1-9) chọn dòng hội thoại (client: `handlePanelKey` nhận `Digit[1-9]`). */
function digitKey(n: number): KeySpec {
  return { key: String(n), code: `Digit${n}`, vk: 48 + n };
}

/** Đối số chung của `Input.dispatchKeyEvent` từ một phím (`windowsVirtualKeyCode` = `nativeVirtualKeyCode` = vk). */
function keyBase(k: KeySpec) {
  return {
    key: k.key,
    code: k.code,
    windowsVirtualKeyCode: k.vk,
    nativeVirtualKeyCode: k.vk,
  };
}

// ---------------------------------------------------------------------------
// Tab Chrome điều khiển bằng CDP (gom lỗi console / exception / mạng; thừa kế
// pattern đã kiểm của `e2e.ts`). Khác `Tab` của e2e-kit: luôn chụp ảnh, bắt lỗi
// mạng, và có phím thật — những thứ bộ chơi thử cần mà e2e-kit không expose.
// ---------------------------------------------------------------------------
class PlayTab {
  private id = 0;
  private pending = new Map<number, (r: any) => void>();
  readonly errors: string[] = []; // console error + exception
  readonly networkErrors: string[] = [];
  private requestUrls = new Map<string, string>();
  /** Ảnh chụp thêm giữa bước (`snap`), theo thứ tự; `runStep` ghép vào `shots` trước ảnh cuối bước. */
  readonly extraShots: string[] = [];
  /** Nơi / định dạng / tiền tố tên tệp của `snap` (do `runStep` đặt trước khi chạy hành động). */
  snapTarget: { dir: string; fmt: "jpeg" | "png"; prefix: string } | null = null;
  private ws: WebSocket;

  private constructor(ws: WebSocket) {
    this.ws = ws;
    ws.onmessage = (event) => {
      try {
        const d = JSON.parse(String(event.data));
        if (d.id && this.pending.has(d.id)) {
          this.pending.get(d.id)!(d);
          this.pending.delete(d.id);
          return;
        }
        if (d.method === "Runtime.exceptionThrown") {
          const e = d.params;
          const desc = e.exception?.description ?? e.text ?? "unknown error";
          this.errors.push(
            `EXCEPTION (${e.lineNumber ?? "?"}:${e.columnNumber ?? "?"}): ${String(desc).slice(0, 400)}`,
          );
        }
        if (d.method === "Runtime.consoleAPICalled") {
          const type = d.params.type;
          const text = (d.params.args ?? [])
            .map((a: any) => a.value ?? a.description ?? "")
            .join(" ");
          if (type === "error") this.errors.push(`CONSOLE ERROR: ${text.slice(0, 300)}`);
          // Mất tin đăng ký handler lúc vào phòng (colyseus.js) = lỗi đồng bộ thật, không bỏ như e2e thường lệ.
          else if (type === "warning" && text.includes("onMessage() not registered"))
            this.errors.push(`CONSOLE WARN: ${text.slice(0, 300)}`);
        }
        if (d.method === "Network.loadingFailed") {
          const p = d.params;
          this.networkErrors.push(netErrorLine(this.requestUrls.get(p.requestId), p));
        }
        if (d.method === "Network.requestWillBeSent") {
          this.requestUrls.set(d.params.requestId, d.params.request?.url ?? "");
        }
      } catch {
        /* bỏ qua thông điệp không parse được */
      }
    };
  }

  static async open(wsUrl: string): Promise<PlayTab> {
    const ws = new WebSocket(wsUrl);
    await new Promise<void>((resolve, reject) => {
      ws.onopen = () => resolve();
      ws.onerror = (e) => reject(new Error("CDP kết nối lỗi: " + String(e)));
    });
    const t = new PlayTab(ws);
    await t.send("Page.enable");
    await t.send("Runtime.enable");
    await t.send("Network.enable");
    await t.send("Emulation.setFocusEmulationEnabled", { enabled: true });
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
      throw new Error("evaluate lỗi: " + JSON.stringify(r.result.exceptionDetails).slice(0, 300));
    return r.result?.result?.value;
  }

  async waitFor(expr: string, label: string, baseTimeout = 12000) {
    const timeout = scaleTimeout(baseTimeout, CPU_THROTTLE); // giả CPU chậm thì hạn chờ nhân hệ số (CI: giữ nguyên)
    const end = Date.now() + timeout;
    while (Date.now() < end) {
      try {
        if (await this.ev(expr)) return;
      } catch {
        /* đang chờ điều kiện */
      }
      await sleep(100);
    }
    throw new Error(`Hết thời gian chờ (${timeout}ms) ${label}`);
  }

  async setViewport(v: Viewport) {
    await this.send("Emulation.setDeviceMetricsOverride", {
      width: v.width,
      height: v.height,
      deviceScaleFactor: 1, // cố định để so ảnh các lần chạy (B: devicePixelRatio nên = 1)
      mobile: v.touch,
    });
    await this.send("Emulation.setTouchEmulationEnabled", { enabled: v.touch });
    // `--cpu-throttle N` (N > 1): giả máy chậm N lần (khung chậm, bộ hẹn giờ trễ) để thử bước ở nhiều tốc độ khung (AGENTS.md: lô nối nightly).
    if (CPU_THROTTLE > 1) await this.send("Emulation.setCPUThrottlingRate", { rate: CPU_THROTTLE });
    await sleep(900); // Scale Manager + lõi hiển thị (data-form / data-orient) phân loại lại
    await this.ev(
      `document.documentElement.setAttribute('data-input', ${JSON.stringify(v.touch ? "touch" : "mouse")}); 1`,
    );
    await sleep(300);
  }

  /** Gieo localStorage danh tính TRƯỚC khi nạp trang (legacy: không cần gõ form). */
  async seedIdentity(name: string, secret: string) {
    // CHỈ localStorage: `Page.addScriptToEvaluateOnNewDocument` chạy khi `documentElement` còn null
    // (trước khi `<html>` parse) → đụng `dataset` sẽ ném TypeError. `data-input` do client tự đặt
    // ("mouse" trong headless vì `pointer: coarse` = false), khớp pattern đã kiểm của e2e-ban-phim.ts.
    if (SLOW_FRAME_MS > 0)
      await this.send("Page.addScriptToEvaluateOnNewDocument", {
        source: slowFrameSource(SLOW_FRAME_MS),
      });
    await this.send("Page.addScriptToEvaluateOnNewDocument", {
      source: `localStorage.setItem("tg_newbie_guide_dismissed","1");
        localStorage.setItem("tien-gioi:name",${JSON.stringify(name)});
        localStorage.setItem("tien-gioi:secret",${JSON.stringify(secret)});`,
    });
  }

  async navigate(url: string) {
    await this.send("Page.navigate", { url });
  }

  /** Chụp một MỐC giữa bước (vd. trước cổng / mới tới / ở trạm): tệp `<tiền tố>-<nhãn>.jpg`, ghi vào `extraShots`. */
  async snap(label: string) {
    if (!this.snapTarget) throw new Error("snap: runStep chưa đặt snapTarget");
    const { dir, fmt, prefix } = this.snapTarget;
    this.extraShots.push(
      await this.shot(`${prefix}-${label}.${fmt === "png" ? "png" : "jpg"}`, dir, fmt),
    );
  }

  async shot(file: string, dir: string, fmt: "jpeg" | "png") {
    mkdirSync(dir, { recursive: true });
    const r = await this.send("Page.captureScreenshot", { format: fmt });
    const dest = path.join(dir, file);
    writeFileSync(dest, Buffer.from(r.result.data, "base64"));
    return `shots/${file}`;
  }

  /** Phím nhấn rồi nhả (chờ `keyup` thật sự chạy xong trên luồng chính trang, như e2e-ban-phim). */
  async press(k: KeySpec) {
    await this.pressMod(k, 0);
  }

  /**
   * Phím nhấn rồi nhả VỚI bộ sửa đổi (modifiers theo CDP: Shift=8, Ctrl=2, Meta=4, Alt=1) — cho phím tổ hợp
   * như Shift+G mở bảng Xã hội (`panel.social` đọc `event.shiftKey`). Chờ keyup như `press` (như e2e-ban-phim Shift+Tab).
   */
  async pressMod(k: KeySpec, modifiers: number) {
    const prev = Number(
      await this.ev(
        `(() => { if (!window.__ptKeyHooked) { window.__ptKeyHooked = true; window.__ptKeySeq = 0; window.addEventListener('keyup', () => { window.__ptKeySeq++; }); } return window.__ptKeySeq; })()`,
      ),
    );
    const base = {
      key: k.key,
      code: k.code,
      windowsVirtualKeyCode: k.vk,
      nativeVirtualKeyCode: k.vk,
      modifiers,
    };
    await this.send("Input.dispatchKeyEvent", { ...base, type: "rawKeyDown" });
    await this.send("Input.dispatchKeyEvent", { ...base, type: "keyUp" });
    await this.ev(
      `new Promise((res) => { const dl = performance.now() + 4000; const p = () => { if (window.__ptKeySeq > ${prev} || performance.now() >= dl) setTimeout(res, 20); else setTimeout(p, 10); }; p(); })`,
    );
  }

  /** Giữ phím `ms` mili giây VÀ ít nhất 4 khung hình Phaser (di chuyển cần phím GIỮ). */
  async hold(k: KeySpec, ms: number) {
    const base = keyBase(k);
    await this.send("Input.dispatchKeyEvent", { ...base, type: "rawKeyDown" });
    await Promise.all([sleep(ms), this.waitFrames(4)]);
    await this.send("Input.dispatchKeyEvent", { ...base, type: "keyUp" });
    await sleep(120);
  }

  /** Phím XUỐNG (giữ) — cho đi bộ: giữ nhiều phím rồi nhả sau khi tới nơi. KHÔNG chờ hook keyup (khác `press`). */
  async down(k: KeySpec) {
    await this.send("Input.dispatchKeyEvent", { ...keyBase(k), type: "rawKeyDown" });
  }

  /** Phím LÊN (nhả) — cặp với `down` khi đi bộ. */
  async up(k: KeySpec) {
    await this.send("Input.dispatchKeyEvent", { ...keyBase(k), type: "keyUp" });
  }

  /** Chờ trang vẽ ít nhất `n` khung Phaser (`__scene.game.loop.frame` tăng). */
  async waitFrames(n = 2) {
    await this.ev(
      `new Promise((res) => { const l = window.__scene?.game?.loop; if (!l) return setTimeout(res, 100); const t = l.frame + ${n}; const dl = performance.now() + 5000; const s = () => { if (l.frame >= t || performance.now() >= dl) res(true); else requestAnimationFrame(s); }; requestAnimationFrame(s); })`,
    );
  }

  /**
   * Chạm thật (CẢM ỨNG) qua CDP `Input.dispatchTouchEvent` — mô phỏng ngón chạm trên khung điện thoại.
   * Chrome tổng hợp pointer event (pointerType "touch") từ lần chạm, nên D-pad (`#dpad`, nghe pointerdown/move/up)
   * nhận được như ngón thật. `id` giữ nguyên qua start/move để pointer capture của D-pad khớp; touchEnd truyền
   * `touchPoints: []` (không còn điểm nào chạm). Trường CDP `Input.TouchPoint` là `id` / `force` (KHÔNG phải
   * `touchPointId` / `pressure` — Chrome bỏ qua field lạ, rơi về id:0).
   */
  async dispatchTouch(type: "touchStart" | "touchMove" | "touchEnd", x: number, y: number, id = 0) {
    await this.send("Input.dispatchTouchEvent", {
      type,
      // touchEnd: touchPoints PHẢI là [] (danh sách điểm còn đang chạm = rỗng); start/move: các điểm đang chạm.
      touchPoints: type === "touchEnd" ? [] : [{ x, y, id, radiusX: 2, radiusY: 2, force: 1 }],
      modifiers: 0,
    });
  }

  close() {
    try {
      this.ws.close();
    } catch {
      /* bỏ qua */
    }
  }
}

// ---------------------------------------------------------------------------
// Số đo: FPS (từ rAF) + vị trí dự đoán client (predX/predY) theo thời gian.
// ---------------------------------------------------------------------------

/** Bơm bộ đếm FPS vào trang (rAF): mỗi khung ghi `__ptFps` = 1000/dt khung trước. */
const INJECT_FPS = `(() => { if (window.__ptFpsInjected) return; window.__ptFpsInjected = true; window.__ptFps = 60; let last = performance.now(); const tick = (t) => { const dt = t - last; last = t; if (dt > 0) window.__ptFps = 1000 / dt; requestAnimationFrame(tick); }; requestAnimationFrame(tick); })()`;

/** Chạy FPS + lấy mẫu vị trí trong `durationMs`, mỗi ~intervalMs ghi một mẫu. */
async function sampleMetrics(
  tab: PlayTab,
  durationMs: number,
  intervalMs = 100,
): Promise<{ fps: { min: number; avg: number }; player: PlayerSample[] }> {
  await tab.ev(INJECT_FPS);
  const start = Date.now();
  let min = Infinity;
  let sum = 0;
  let n = 0;
  const player: PlayerSample[] = [];
  let lastSample = start;
  while (Date.now() - start < durationMs) {
    if (Date.now() - lastSample >= intervalMs) {
      lastSample = Date.now();
      const pos = (await tab.ev(
        `({x: window.__scene?.predX ?? 0, y: window.__scene?.predY ?? 0})`,
      )) as {
        x: number;
        y: number;
      };
      player.push({
        t: lastSample - start,
        x: Math.round(pos.x * 10) / 10,
        y: Math.round(pos.y * 10) / 10,
      });
    }
    const fps = Number(await tab.ev(`window.__ptFps`)) || 0;
    if (fps > 0) {
      if (fps < min) min = fps;
      sum += fps;
      n++;
    }
    await sleep(40);
  }
  // min giữ Infinity nếu không có mẫu rAF → làm tròn thành Infinity → validateManifest Number.isFinite
  // fail. Kẹp về 0 để manifest hợp lệ (0 = "không đo được FPS", không phải số vô hạn).
  const minFps = Number.isFinite(min) ? Math.round(min) : 0;
  return {
    fps: { min: minFps, avg: Math.round((sum / (n || 1)) * 10) / 10 },
    player,
  };
}

/** Lấy toạ độ dự đoán client (predX/predY) một lần. */
async function samplePred(tab: PlayTab): Promise<{ x: number; y: number }> {
  return (await tab.ev(`({x: window.__scene?.predX ?? 0, y: window.__scene?.predY ?? 0})`)) as {
    x: number;
    y: number;
  };
}

/** Sau khi nhả MỌI phím hướng: nếu `pred` còn đổi > ngưỡng trong `windowMs` = drift (trôi sau nhả phím). */
async function detectDrift(tab: PlayTab, windowMs = 300, threshold = 1.5): Promise<Finding | null> {
  const a = await samplePred(tab);
  await sleep(windowMs);
  const b = await samplePred(tab);
  return driftFinding(a.x, a.y, b.x, b.y, threshold, `trong ${windowMs}ms sau khi nhả phím`);
}

/**
 * Lấy pred TRƯỚC khi giữ, giữ phím `holdMs`, lấy pred SAU → nếu pred hầu không đổi = stuck (đứng im
 * khi giữ phím). Đây là detector cho mutation (b) của mục 60.1 (khác stall: stall là khung đóng băng,
 * stuck là khung vẫn vẽ nhưng nhân vật không chạy).
 */
async function detectStuck(
  tab: PlayTab,
  key: (typeof KEY)[keyof typeof KEY],
  holdMs = 2000,
  threshold = 1.5,
): Promise<Finding | null> {
  const a = await samplePred(tab);
  await tab.hold(key, holdMs);
  const b = await samplePred(tab);
  return stuckFinding(a.x, a.y, b.x, b.y, threshold, `trong ${holdMs}ms giữ phím`);
}

/** Bảng có còn thấy thật không (shown(): tồn tại, không hidden, checkVisibility, có kích thước). */
const modalShown = (id: string) =>
  `(() => { const e = document.getElementById(${JSON.stringify(id)}); if (!e || e.hidden || !e.checkVisibility({ checkVisibilityCSS: true })) return false; const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0; })()`;

/**
 * Các bảng core mở bằng phím trực tiếp (nhóm 3, mục 60.1). Mỗi bảng có nút `.modal-close` nên `focusModal`
 * rơi focus vào nút đóng (KHÔNG vào ô chữ) → Esc đóng được (kiểm tra index.html + a11y.ts). ĐỪNG đổi
 * `modal` khi đã merge — đây là id thật trong index.html.
 */
const PANELS = [
  { key: KEY.b, modal: "inv-modal", title: "Túi đồ" },
  { key: KEY.c, modal: "char-modal", title: "Nhân vật" },
  { key: KEY.n, modal: "quest-modal", title: "Sổ nhiệm vụ" },
  { key: KEY.g, modal: "sect-modal", title: "Tông môn" },
  { key: KEY.m, modal: "map-modal", title: "Bản đồ" },
  { key: KEY.e, modal: "settings-modal", title: "Cài đặt" },
] as const;

/** Mở bảng bằng phím thật, chờ thấy, đợi 2 khung hình để render ổn định. */
async function openPanel(tab: PlayTab, spec: (typeof PANELS)[number]): Promise<Finding[]> {
  await tab.press(spec.key);
  await tab.waitFor(modalShown(spec.modal), `${spec.title} mở`, 4000);
  await tab.waitFrames(2);
  return [];
}

/** Esc đóng bảng sau khi đã chụp ảnh, kiểm bảng đóng thật (closed-fail). */
async function closePanel(tab: PlayTab, spec: (typeof PANELS)[number]): Promise<Finding[]> {
  const findings: Finding[] = [];
  await tab.press(KEY.escape);
  await sleep(300);
  const stillOpen = Boolean(await tab.ev(modalShown(spec.modal)));
  const f = closedFailFinding(stillOpen);
  if (f) findings.push(f);
  return findings;
}

// ---------------------------------------------------------------------------
// Kịch bản. Mỗi bước: chạy hành động (phím / mở bảng), lấy mẫu số đo, chụp ảnh,
// phát hiện finding. Nhóm 1-6 đầy đủ bổ sung sau; lõi này chứng minh bộ chạy.
// ---------------------------------------------------------------------------
interface StepDef {
  id: string;
  scenario: string;
  title: string;
  input: string;
  /** Khung mặc định của bước (thuộc DEFAULT_VIEWPORTS); ghi đè bằng --viewports. */
  viewports: string[];
  /** Chạy hành động chính của bước (đã sẵn sàng trong game). Trả findings tự phát hiện (drift...). */
  action: (tab: PlayTab) => Promise<Finding[]>;
  /** Dọn dẹp/hành động sau khi chụp ảnh (ví dụ Esc đóng modal và kiểm closed-fail). */
  after?: (tab: PlayTab) => Promise<Finding[]>;
  /** Id của modal cần kiểm tra đang hiển thị ngay trước khi chụp ảnh (nếu là bước bảng). */
  modalId?: string;
  /**
   * Hồ sơ gieo sẵn cho nhân vật của bước (cảnh giới, bản đồ, chỗ đứng), lưu TRƯỚC khi tab đăng nhập. Bỏ trống = nhân vật mới ở Lạc Hà.
   * Bộ chơi thử không dịch chuyển lúc chạy: chỗ gieo là điểm xuất phát, mọi di chuyển sau đó đi bằng phím thật.
   */
  seed?: Omit<SeedPlayer, "name" | "secret">;
  /**
   * Giới tính chọn ở ô `#login-gender` TRƯỚC khi gửi biểu mẫu vào game (#1785: "bộ chơi thử AI chọn nữ một lượt"). Máy chủ chỉ đọc giới tính khi TẠO hồ sơ,
   * nên bước dùng trường này PHẢI để trống `seed` (hồ sơ gieo sẵn thì máy chủ bỏ qua lựa chọn; test `play-gender.test.ts` canh).
   */
  gender?: "nu";
  /**
   * Buộc gặp chặn đường ngay sau khi vào phòng (kịch bản chặn đường, mục 52): gọi `server.forceAmbush(name)` — ném xúc xắc luôn trúng + bỏ hồi — TRƯỚC khi chạy `action`.
   * BƯỚC NÀY PHẢI chạy với cờ `--ambush` (server bật `AMBUSH=on`) và gieo nhân vật ở VÙNG HOANG (ngoài khu an toàn). Guard test canh: có `forceAmbush` thì phải có `--ambush`.
   */
  forceAmbush?: boolean;
  /**
   * BUỘC người chơi chết thật rồi đầu thai (kịch bản tái sinh: chết→Hoàng Tuyền→đầu thai, PART 2 #1195): gọi `server.forceDeath(name)` — đòn sát thương cực lớn
   * qua đường chết thật thật — TRƯỚC khi chạy `action`. `w.reincarnate` LUÔN bật trong phòng chơi thử nên KHÔNG cần cờ env (khác ambush cần --ambush). BƯỚC NÀY
   * PHẢI gieo nhân vật ở VÙNG HOANG (chết ở trấn thì KHÔNG mất kiếp, không vào Hoàng Tuyền). Guard test play-rebirth canh.
   */
  forceRebirth?: boolean;
}

/** Nhóm 3 (mục 60.1): một bước cho MỖI bảng core — mở bằng phím, chụp khi đang mở, Esc đóng, kiểm đóng thật. */
const PANEL_STEPS: StepDef[] = PANELS.map((p) => ({
  id: `panel-${p.modal.replace("-modal", "")}`,
  scenario: "panels",
  title: `Bảng: mở ${p.title} (${p.key.code.replace("Key", "")}), chụp, Esc đóng, kiểm đóng thật`,
  input: "keyboard",
  modalId: p.modal,
  viewports: ["360x640", "915x412", "1366x768"],
  action: (tab) => openPanel(tab, p),
  after: (tab) => closePanel(tab, p),
}));

/**
 * Nhóm 6 (mục 60.1, PART 2 #1195): bảng Xã hội (`social-modal`, KHÔNG phải `salon-modal` = Thợ Tóc) —
 * mở bằng phím TỔ HỢP Shift+G (`panel.social`, `runAction` -> `toggleSocialModal`; mặc định BẬT, `?debug`
 * KHÔNG tắt nên chơi thử thấy), chụp khi đang mở, đóng bằng Shift+G (toggle — bấm G thường sẽ mở bảng Tông môn),
 * kiểm đóng thật. Dùng `pressMod` cho phím có bộ sửa đổi (CDP `modifiers: 8` = Shift, như e2e-ban-phim Shift+Tab).
 */
const SOCIAL_STEPS: StepDef[] = [
  {
    id: "panel-social",
    scenario: "social",
    title:
      "Bảng Xã hội: mở (Shift+G), chụp, Shift+G đóng, kiểm đóng thật (xanh cả khung điện thoại)",
    input: "keyboard",
    modalId: "social-modal",
    viewports: ["360x640", "915x412", "1366x768"],
    action: async (tab) => {
      await tab.pressMod(KEY.g, 8); // Shift+G mở bảng Xã hội (`panel.social` -> `toggleSocialModal`)
      await tab.waitFor(modalShown("social-modal"), "bảng Xã hội mở", 4000);
      await tab.waitFrames(2);
      return [];
    },
    after: async (tab) => {
      const findings: Finding[] = [];
      await tab.pressMod(KEY.g, 8); // Shift+G đóng (toggle — bấm G thường sẽ mở bảng Tông môn)
      await sleep(300);
      const stillOpen = Boolean(await tab.ev(modalShown("social-modal")));
      const f = closedFailFinding(stillOpen);
      if (f) findings.push(f);
      return findings;
    },
  },
];

// ---------------------------------------------------------------------------
// Đi bộ tới NPC bằng PHÍM THẬT (WASD): bộ chơi thử KHÔNG có quyền máy chủ nên
// KHÔNG dịch chuyển tức thời (khác e2e-nguoi-moi). Đọc vị trí dự đoán predX/predY
// của client, giữ phím về phía đích cho tới khi tới cạnh NPC (btn-talk hiện).
// ---------------------------------------------------------------------------

/**
 * Phím GIỮ để đi về phía lệch `(dx, dy)` (dx>0 phải, dy>0 xuống; W A S D). THUẦN — test đột biến được.
 * `deadzone`: lệch dưới ngưỡng thì KHÔNG giữ phím theo trục đó (đủ gần / dao động nhỏ). Trả mảng 0-2 phím chéo.
 */
export function walkKeysToward(dx: number, dy: number, deadzone = 6): readonly KeySpec[] {
  const keys: KeySpec[] = [];
  if (dx > deadzone) keys.push(KEY.d);
  else if (dx < -deadzone) keys.push(KEY.a);
  if (dy > deadzone) keys.push(KEY.s);
  else if (dy < -deadzone) keys.push(KEY.w);
  return keys;
}

/**
 * Lệch bỏ qua khi ĐI ĐƯỜNG (px), nhỏ hơn mặc định 6 của `walkKeysToward`: ở góc nhà, còn lệch 5-6 px theo trục kia mà không bấm phím trục đó
 * là đẩy mãi vào góc tường tới hết giờ (`quest-nhap-the` đỏ chập chờn trên CI, 27/12). Test `duong-di.test.ts` canh.
 */
export const LECH_BO_QUA = 2;
/** Nhịp đổi phím (ms), cố ý không đều: nhịp đều cộng độ trễ phím thì bot có thể qua lại mãi quanh một góc nhà. */
export const NHIP_DI = [80, 130, 100, 160] as const;

/** Điểm dừng sát NPC (cách `offset` px về phía nam) để btn-talk hiện (trong NPC_RANGE 80px). */
function npcStand(npc: NpcDef, offset = 20): { x: number; y: number } {
  return { x: npc.x, y: npc.y + offset };
}

/**
 * Đi bộ (WASD thật, vòng qua nhà / cây chắn đường: `diemKeTiep`) từ vị trí hiện tại tới gần điểm `target` (cách < `nearPx`), hoặc tới khi `until()` đúng (nếu có). Ném nếu hết thời gian
 * (không tới nơi) — bước đỏ kèm lý do, không im lặng bỏ qua. NHẢ MỌI phím trước khi trả / khi lỗi. Dùng chung cho đi tới NPC / cổng / trạm.
 */
async function walkToPoint(
  tab: PlayTab,
  target: { x: number; y: number },
  label: string,
  opts: { timeout?: number; nearPx?: number; until?: () => Promise<boolean> } = {},
): Promise<void> {
  const nearPx = opts.nearPx ?? 26;
  const timeout = scaleTimeout(opts.timeout ?? 20000, CPU_THROTTLE); // như waitFor: giả CPU chậm thì nhân hạn
  const deadline = Date.now() + timeout;
  let luot = 0;
  let held: readonly KeySpec[] = [];
  const releaseAll = async () => {
    for (const k of held) await tab.up(k);
    held = [];
  };
  const map = getMap(String(await tab.ev(`window.__scene?.map?.def?.id ?? ""`)));
  try {
    let arrived = false;
    while (Date.now() < deadline) {
      const pos = await samplePred(tab);
      const dx = target.x - pos.x;
      const dy = target.y - pos.y;
      if (Math.hypot(dx, dy) < nearPx || (opts.until && (await opts.until()))) {
        arrived = true;
        break;
      }
      const next = map ? diemKeTiep(map, pos, target) : target;
      const want = walkKeysToward(next.x - pos.x, next.y - pos.y, LECH_BO_QUA);
      // chỉ bấm / nhả các phím THAY ĐỔI (giữ ổn định, tránh gõ lặp làm lệch hướng)
      for (const k of held) if (!want.some((w) => w.code === k.code)) await tab.up(k);
      for (const k of want) if (!held.some((x) => x.code === k.code)) await tab.down(k);
      held = want;
      await sleep(NHIP_DI[luot++ % NHIP_DI.length]!);
    }
    await releaseAll();
    if (!arrived) throw new Error(`không đi tới được ${label} trong ${timeout}ms`);
  } catch (err) {
    await releaseAll();
    throw err;
  }
}

/** Đi bộ tới cạnh `npc`, rồi chờ nút Nói chuyện hiện. */
async function walkToNpc(
  tab: PlayTab,
  npc: NpcDef,
  label: string,
  opts: { timeout?: number; nearPx?: number; offset?: number } = {},
): Promise<void> {
  const dich = npcStand(npc, opts.offset);
  const tu = await samplePred(tab);
  // hạn theo quãng đường: khu dân cư đặt NPC xa nhau hơn (Trưởng trấn -> Hà lão ~640 px), máy CI chậm đi hết hơn 20 s
  const hanDi = Math.max(20000, 8000 + 50 * Math.hypot(dich.x - tu.x, dich.y - tu.y));
  await walkToPoint(tab, dich, label, {
    timeout: opts.timeout ?? hanDi,
    nearPx: opts.nearPx,
  });
  await tab.waitFor(
    `window.__scene.closestNpcId === ${JSON.stringify(npc.id)} && !document.getElementById('btn-talk').hidden`,
    `đứng cạnh ${label}`,
    6000,
  );
}

/** Nhãn các lựa chọn hội thoại đang mở (`#dlg-options .dlg-opt-btn`); khớp bằng `includes` (bao gồm chữ số / tag). */
async function dialogLabels(tab: PlayTab): Promise<string[]> {
  const raw = await tab.ev(
    `JSON.stringify([...document.querySelectorAll('#dlg-options .dlg-opt-btn')].map((b) => b.textContent ?? ""))`,
  );
  return JSON.parse(String(raw)) as string[];
}

/** F mở hộp thoại NPC, Enter tua chữ, chờ các dòng lựa chọn; trả nhãn chúng. */
async function openNpcDialog(tab: PlayTab, npc: NpcDef): Promise<string[]> {
  await tab.press(KEY.f);
  await tab.waitFor(modalShown("dialog-modal"), `hộp ${npc.id} mở`, 6000);
  await tab.press({ key: "Enter", code: "Enter", vk: 13 });
  await tab.waitFor(
    `document.querySelectorAll('#dlg-options .dlg-opt-btn').length > 0`,
    `lựa chọn ${npc.id} hiện`,
  );
  return dialogLabels(tab);
}

/** Chọn dòng hội thoại có chữ `part` bằng PHÍM SỐ (1-9); ném nếu không tìm thấy (bước đỏ kèm nhãn thiếu). */
async function chooseDialogOpt(tab: PlayTab, labels: string[], part: string): Promise<void> {
  const i = labels.findIndex((l) => l.includes(part));
  if (i < 0) throw new Error(`thiếu lựa chọn "${part}" trong ${JSON.stringify(labels)}`);
  await tab.press(digitKey(i + 1));
}

/**
 * Nhiệm vụ chính "Nhập thế" (M66.5, #1339): nhận (Trưởng trấn) -> gặp Hà lão -> trả, TOÀN BỘ trong MỘT phiên
 * đăng nhập (mỗi bước bộ chơi thử là một đăng nhập mới nên KHÔNG thể tách). Ảnh bảng thưởng do `runStep` chụp
 * ngay sau khi action trả (bảng vẫn hiện ~6s). Bộ phát hiện (drift/stuck/stall/console) phải xanh, kể cả khung điện thoại.
 */
const QUEST_STEPS: StepDef[] = [
  {
    id: "quest-nhap-the",
    scenario: "quests",
    title:
      "Nhiệm vụ: nhận Nhập thế (Trưởng trấn) -> gặp Hà lão -> trả, chụp bảng thưởng (xanh cả khung điện thoại)",
    input: "keyboard",
    viewports: ["360x640", "915x412", "1366x768"],
    action: async (tab) => {
      const truong_tran = NPC_BY_ID.truong_tran;
      const duoc_su = NPC_BY_ID.duoc_su;
      // 1. Nhận "Nhập thế" ở Trưởng trấn
      await walkToNpc(tab, truong_tran, "Trưởng trấn");
      const opts1 = await openNpcDialog(tab, truong_tran);
      await chooseDialogOpt(tab, opts1, "Nhận nhiệm vụ: Nhập thế");
      await tab.waitFor(
        `window.__ui.getQuestLog().active.some((q) => q.id === "nhap_the")`,
        "Nhập thế vào sổ nhiệm vụ",
        8000,
      );
      // 2. Đi gặp Hà lão (dược sư) để hoàn thành bước "nói chuyện"
      await walkToNpc(tab, duoc_su, "Hà lão");
      await openNpcDialog(tab, duoc_su); // nói chuyện = hoàn thành bước
      await tab.press(KEY.escape); // đóng hộp
      await tab.waitFor(`!(${modalShown("dialog-modal")})`, "đóng hộp Hà lão", 5000);
      // 3. Về trả ở Trưởng trấn -> bảng thưởng hiện
      await walkToNpc(tab, truong_tran, "Trưởng trấn");
      const opts3 = await openNpcDialog(tab, truong_tran);
      await chooseDialogOpt(tab, opts3, "Trả nhiệm vụ: Nhập thế");
      await tab.waitFor(
        `!document.getElementById('quest-reward').hidden`,
        "bảng thưởng trả nhiệm vụ hiện",
        8000,
      );
      await tab.press(KEY.escape); // đóng hộp lời cảm ơn (bảng thưởng vẫn ở trên, auto-hide sau ~6s)
      await sleep(500); // ổn định ảnh trước khi chụp
      return [];
    },
  },
];

/**
 * Chương 5-10 (#1469, mục 75): MỖI bản đồ một bước. Gieo nhân vật cạnh cổng BẮC của bản đồ liền trước (`chapterRoute`), đi bộ thật tới cổng,
 * bấm F qua cổng (đường người chơi thật: nút "qua cổng" -> `travel` -> `travelTo` -> vào phòng mới), kiểm vào ĐÚNG bản đồ và đúng chỗ xuất hiện,
 * đi bộ tới trạm an toàn, rồi giữ W một đoạn (kiểm đứng im / trôi ngay trong bản đồ mới). Ảnh chụp từng mốc: trước cổng, mới tới, ở trạm, cuối bước.
 * CHƯA tới khu trùm (nhân vật gieo không đủ sức sống sót tới đó, và bộ chơi thử không có quyền máy chủ để che chở): lát sau.
 */
/** Cảnh giới gieo cho từng bản đồ (`docs/COT_TRUYEN.md`: ch5-6 Hóa Thần, ch7 Luyện Hư, ch8 Hợp Thể, ch9 Đại Thừa, ch10 Độ Kiếp; bậc: 5 Hóa Thần, 6 Luyện Hư, 7 Hợp Thể, 8 Đại Thừa, 9 Độ Kiếp). */
const CHAPTER_REALM: Record<string, number> = {
  lang_hoang: 5,
  uy_van: 5,
  trieu_khu: 6,
  u_hon_dien: 7,
  kiem_trach: 8,
  thien_mon_ha: 9,
};

function chapterStep(mapId: string): StepDef {
  const route = chapterRoute(mapId);
  const dest = getMap(mapId);
  if (!route || !dest) throw new Error(`chapterStep: không có tuyến tới ${mapId}`);
  return {
    id: `map-${mapId.replace(/_/g, "-")}`,
    scenario: "travel",
    title: `Chương: qua cổng ${route.fromPortal.name} tới ${dest.def.name}, tới trạm ${dest.def.townName}, đi một đoạn, chụp từng mốc`,
    input: "keyboard",
    viewports: ["412x915", "1366x768"],
    seed: {
      realm: CHAPTER_REALM[mapId] ?? 5,
      tier: 0,
      mapId: route.fromMapId,
      x: route.seed.x,
      y: route.seed.y,
    },
    action: async (tab) => {
      const findings: Finding[] = [];
      const inMap = (id: string) =>
        `window.__scene?.map?.def?.id === ${JSON.stringify(id)} && !!window.__scene.room && !document.getElementById('ui')?.hidden`;
      // 1. Vào game: hồ sơ gieo ở bản đồ trước nên máy chủ đẩy sang đúng phòng (JOIN_WRONG_MAP); chờ tới khi cảnh ở đó và client theo kịp chỗ đứng
      await tab.waitFor(inMap(route.fromMapId), `vào bản đồ ${route.fromMapId}`, 30000);
      await tab.waitFor(
        `Math.hypot(window.__scene.predX - ${route.seed.x}, window.__scene.predY - ${route.seed.y}) < 40`,
        "client theo kịp chỗ gieo",
        10000,
      );
      await tab.waitFrames(3);
      await tab.snap("1-truoc-cong");
      // 2. Đi bộ tới cổng cho tới khi nút "qua cổng" hiện (client: `portalNear`), bấm F
      await walkToPoint(tab, route.fromPortal, `cổng ${route.fromPortal.name}`, {
        timeout: 20000,
        nearPx: 20,
        until: async () => Boolean(await tab.ev(`!document.getElementById('btn-portal').hidden`)),
      });
      await tab.waitFor(
        `!document.getElementById('btn-portal').hidden`,
        `nút qua cổng ${route.fromPortal.name} hiện`,
        4000,
      );
      await tab.press(KEY.f);
      // 3. Qua cổng: máy chủ lưu bản ghi đích, ngắt (travelTo), client nối phòng mới. Chờ ĐÚNG bản đồ đích
      await tab.waitFor(inMap(mapId), `qua cổng tới ${mapId}`, 30000);
      await tab.waitFrames(3);
      const gap = Number(
        await tab.ev(
          `Math.hypot(window.__scene.predX - ${route.arrive.x}, window.__scene.predY - ${route.arrive.y})`,
        ),
      );
      if (!(gap < 120))
        findings.push({
          kind: "stuck",
          detail: `qua cổng nhưng không ở chỗ xuất hiện ${mapId} (${route.arrive.x},${route.arrive.y}), lệch ${Math.round(gap)} px`,
        });
      await tab.snap("2-moi-toi");
      // 4. Đi bộ tới trạm an toàn của bản đồ mới
      await walkToPoint(tab, route.town, `trạm ${dest.def.townName}`, {
        timeout: 25000,
        nearPx: 48,
      });
      const inTown = Boolean(
        await tab.ev(`window.__scene.map.inTown(window.__scene.predX, window.__scene.predY)`),
      );
      if (!inTown)
        findings.push({
          kind: "stuck",
          detail: `tới điểm trạm ${dest.def.townName} nhưng cảnh không báo đang ở trạm`,
        });
      await tab.snap("3-tram");
      // 5. Đi tiếp ra vùng hoang (giữ W): đứng im / trôi ngay trong bản đồ mới
      const s = await detectStuck(tab, KEY.w, 2000, 1.5);
      if (s) findings.push(s);
      const d = await detectDrift(tab, 300, 1.5);
      if (d) findings.push(d);
      return findings;
    },
  };
}

/** Mỗi bản đồ khai trong `CHAPTER_REALM` có một bước (một nguồn: thêm bản đồ = thêm một dòng ở bảng trên). */
const CHAPTER_STEPS: StepDef[] = Object.keys(CHAPTER_REALM).map(chapterStep);

/** Bấm Esc đóng bảng `modalId`, kiểm đóng thật (`closed-fail` nếu còn thấy). */
async function closeModalById(tab: PlayTab, modalId: string): Promise<Finding[]> {
  await tab.press(KEY.escape);
  await sleep(300);
  const f = closedFailFinding(Boolean(await tab.ev(modalShown(modalId))));
  return f ? [f] : [];
}

/**
 * Hộp "Cánh cửa trời" (chương 10, #1703 lát 10-E; #1469): Thiên Môn Hạ, nhân vật Độ Kiếp Hậu kỳ (tier 2) GIEO sẵn nhiệm vụ cuối ở bước nói chuyện (hai trận trùm đã xong: qua hồ sơ lưu,
 * không cần quyền máy chủ lúc chạy). Đi bộ tới Lão Đò, F, trả nhiệm vụ: nút HUD "Cánh cửa" hiện, hộp lựa chọn chờ hộp thoại đóng rồi TỰ MỞ (ba lựa chọn); chụp; Esc đóng KHÔNG chọn
 * (nút HUD còn); mở lại bằng nút HUD; ảnh cuối ở khung đang mở rồi Esc đóng + kiểm đóng thật. Cùng luồng với `e2e:lua-chon-cuoi-that` nhưng nhiều khung màn hình + ảnh cho bước AI chấm.
 * KHÔNG bấm lựa chọn nào (chọn là ghi vĩnh viễn vào chân linh; đã có e2e riêng).
 */
function finalChoiceStep(): StepDef {
  const route = chapterRoute("thien_mon_ha");
  const giverId = "lao_do_ben_cuoi";
  const giver = NPC_BY_ID[giverId];
  const quest = QUEST_BY_ID[FINAL_CHOICE_QUEST_ID];
  if (!route || !giver || !quest)
    throw new Error("finalChoiceStep: thiếu tuyến / NPC / nhiệm vụ cuối");
  const BOX = "final-choice-modal";
  return {
    id: "final-choice",
    scenario: "dialogs",
    title:
      'Chương 10: trả nhiệm vụ cuối cho Lão Đò, hộp "Cánh cửa trời" tự mở, đóng không chọn, mở lại bằng nút HUD',
    input: "keyboard",
    viewports: ["360x640", "915x412", "1366x768"],
    modalId: BOX,
    seed: {
      realm: 9,
      tier: 2,
      mapId: "thien_mon_ha",
      x: route.arrive.x,
      y: route.arrive.y,
      quests: { active: [{ id: FINAL_CHOICE_QUEST_ID, step: 2, count: 0 }], done: [] },
    },
    action: async (tab) => {
      const findings: Finding[] = [];
      const hudHidden = () => tab.ev(`document.getElementById('btn-final-choice').hidden`);
      await tab.waitFor(
        `window.__scene?.map?.def?.id === "thien_mon_ha" && !!window.__scene.room && !document.getElementById('ui')?.hidden`,
        "vào Thiên Môn Hạ",
        30000,
      );
      await tab.waitFrames(3);
      // Chưa trả nhiệm vụ cuối: chưa có nút "Cánh cửa", chưa có hộp
      if (!(await hudHidden()) || (await tab.ev(modalShown(BOX))))
        throw new Error("nhiệm vụ cuối còn dở mà nút / hộp 'Cánh cửa' đã hiện");
      // Trả nhiệm vụ cho Lão Đò (đi bộ thật, F, phím số)
      await walkToNpc(tab, giver, "Lão Đò", { timeout: 30000 });
      const opts = await openNpcDialog(tab, giver);
      await chooseDialogOpt(tab, opts, `Trả nhiệm vụ: ${quest.title}`);
      await tab.waitFor(
        `!document.getElementById('btn-final-choice').hidden`,
        "nút HUD 'Cánh cửa' hiện sau khi trả nhiệm vụ",
        12000,
      );
      // Lời trả còn mở: hộp lựa chọn chưa chen lên; đóng hộp thoại thì hộp TỰ MỞ
      if (await tab.ev(modalShown("dialog-modal"))) {
        if (await tab.ev(modalShown(BOX)))
          throw new Error("hộp thoại lời trả còn mở mà hộp lựa chọn đã chen lên");
        await tab.press(KEY.escape);
        await tab.waitFor(`!(${modalShown("dialog-modal")})`, "đóng hộp thoại lời trả", 5000);
      }
      await tab.waitFor(modalShown(BOX), "hộp 'Cánh cửa trời' tự mở", 10000);
      await tab.waitFrames(2);
      const n = Number(
        await tab.ev(`document.querySelectorAll('#final-choice-list .fc-label').length`),
      );
      if (n !== Object.keys(FINAL_CHOICE_DEFS).length)
        throw new Error(
          `hộp phải có ${Object.keys(FINAL_CHOICE_DEFS).length} lựa chọn, thực tế ${n}`,
        );
      await tab.snap("1-hop-tu-mo");
      // Esc đóng KHÔNG chọn: hộp đóng thật, nút HUD còn
      findings.push(...(await closeModalById(tab, BOX)));
      if (await hudHidden()) throw new Error("đóng hộp không chọn mà nút HUD 'Cánh cửa' biến mất");
      await tab.snap("2-da-dong");
      // Mở lại bằng nút HUD
      await tab.ev(`document.getElementById('btn-final-choice').click(); 1`);
      await tab.waitFor(modalShown(BOX), "mở lại hộp bằng nút HUD", 6000);
      await tab.waitFrames(2);
      return findings;
    },
    after: (tab) => closeModalById(tab, BOX),
  };
}

const FINAL_CHOICE_STEPS: StepDef[] = [finalChoiceStep()];

// ---------------------------------------------------------------------------
// Cảm ứng (mục 60.1, PART 2 #1195): mô phỏng ngón chạm thật (CDP `Input.dispatchTouchEvent`) trên khung
// điện thoại, kiểm D-pad (#327) điều khiển được di chuyển. D-pad chỉ hiện khi `html[data-input="touch"]
// [data-touch-scheme="dpad"]`; `setViewport` đã đặt data-input="touch" cho khung cảm ứng, bước đặt
// data-touch-scheme="dpad" rồi chạm vào cánh phải / trên. `window.__joystick` (bật khi `?debug`) phản ánh
// vector D-pad; `predX/predY` là vị trí dự đoán của client — chạm phải thì predX tăng, chạm trên thì predY giảm,
// nhả chạm thì joystick về 0. Ảnh chụp: D-pad tắt / sáng cánh phải / tắt. KHÔNG có `seed`: nhân vật mới ở Lạc Hà
// (khu sinh an toàn, không tường ngay cạnh → đi được khi chạm).
// ---------------------------------------------------------------------------

/** D-pad có đang hiện thật không (display != none, checkVisibility, có kích thước) — cần data-input="touch" + data-touch-scheme="dpad". */
const dpadShown = () =>
  `(() => { const e = document.getElementById('dpad'); if (!e || e.hidden || !e.checkVisibility({ checkVisibilityCSS: true })) return false; const r = e.getBoundingClientRect(); return r.width > 40 && r.height > 40; })()`;

/** Vector D-pad hiện tại (đọc từ `window.__joystick` — được expose khi `?debug`). */
const readJoystick = () =>
  `(() => { const j = window.__joystick; if (!j) return null; return { x: j.x, y: j.y, active: j.active }; })()`;

/** Toạ độ chạm trên cánh D-pad (`side`: "phải" / "trên"), tính từ khung thật của `#dpad` (fixed bottom-left). */
async function dpadPoint(tab: PlayTab, side: "phải" | "trên"): Promise<{ x: number; y: number }> {
  return (await tab.ev(
    side === "phải"
      ? `(() => { const r = document.getElementById('dpad').getBoundingClientRect(); return { x: r.left + r.width - 20, y: r.top + r.height / 2 }; })()`
      : `(() => { const r = document.getElementById('dpad').getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + 20 }; })()`,
  )) as { x: number; y: number };
}

/** Chạm giữ cánh D-pad `side` trong `holdMs` rồi trả vector joystick đang giữ (chưa nhả). */
async function holdDpad(
  tab: PlayTab,
  side: "phải" | "trên",
  holdMs = 700,
): Promise<{ x: number; y: number; active: boolean } | null> {
  const pt = await dpadPoint(tab, side);
  await tab.dispatchTouch("touchStart", pt.x, pt.y);
  await tab.dispatchTouch("touchMove", pt.x, pt.y);
  await Promise.all([sleep(holdMs), tab.waitFrames(4)]);
  return (await tab.ev(readJoystick())) as { x: number; y: number; active: boolean } | null;
}

/**
 * Nhả ngón đang chạm: touchEnd (touchPoints `[]` nên toạ độ không cần), rồi CHỜ joystick thật sự về 0 bằng
 * `waitFor` (không `sleep` cố định — tránh flake khi runner CI tải cao, AGENTS.md lô nối nightly).
 */
async function releaseDpad(tab: PlayTab): Promise<void> {
  await tab.dispatchTouch("touchEnd", 0, 0);
  await tab.waitFor(
    `(() => { const j = window.__joystick; return j && !j.active && j.x === 0 && j.y === 0; })()`,
    "joystick về 0 sau khi nhả chạm",
    2000,
  );
}

/** Bước cảm ứng: bật D-pad, chạm phải (đi phải) rồi nhả (về 0), chạm trên (đi lên) rồi nhả; mỗi lần kiểm joystick + nhân vật dịch, chụp D-pad tắt/sáng/tắt. Chỉ khung cảm ứng. */
const TOUCH_STEPS: StepDef[] = [
  {
    id: "touch-dpad",
    scenario: "touch",
    title:
      "Cảm ứng: chạm D-pad (phải rồi trên) trên khung điện thoại, kiểm joystick + nhân vật dịch, nhả về 0, chụp D-pad tắt/sáng/tắt",
    input: "touch",
    viewports: ["360x640", "412x915"],
    action: async (tab) => {
      // 1. Bật D-pad (scheme = dpad); data-input="touch" đã có từ setViewport (khung cảm ứng)
      await tab.ev(`document.documentElement.dataset.touchScheme = 'dpad'; 1`);
      await tab.waitFrames(2);
      await tab.waitFor(dpadShown(), "D-pad hiện sau khi bật scheme dpad", 4000);
      await tab.snap("1-dpad-tat");
      // 2. Chạm cánh phải: joystick đi phải (x>0, active), nhân vật dịch phải (predX tăng)
      const before = await samplePred(tab);
      const jRight = await holdDpad(tab, "phải");
      if (!jRight || !(jRight.x > 0.3) || !jRight.active)
        throw new Error(
          `chạm cánh phải D-pad mà joystick không báo đi phải (x=${jRight?.x ?? "null"}, active=${jRight?.active ?? "null"}) — cảm ứng không điều khiển được di chuyển`,
        );
      const afterR = await samplePred(tab);
      if (afterR.x - before.x < 1.2)
        throw new Error(
          `chạm D-pad phải: joystick sáng nhưng nhân vật không dịch phải (predX ${before.x} -> ${afterR.x})`,
        );
      await tab.snap("2-dpad-phai");
      // 3. Nhả chạm: joystick về 0, không active
      await releaseDpad(tab);
      const released = (await tab.ev(readJoystick())) as {
        x: number;
        y: number;
        active: boolean;
      } | null;
      if (!released || released.x !== 0 || released.active)
        throw new Error(
          `nhả chạm D-pad mà joystick không về 0 (x=${released?.x ?? "null"}, active=${released?.active ?? "null"})`,
        );
      await tab.snap("3-dpad-tat-2");
      // 4. Chạm cánh trên: joystick đi lên (y<0, active), nhân vật dịch lên (predY giảm)
      const before2 = await samplePred(tab);
      const jUp = await holdDpad(tab, "trên");
      if (!jUp || !(jUp.y < -0.3) || !jUp.active)
        throw new Error(
          `chạm cánh trên D-pad mà joystick không báo đi lên (y=${jUp?.y ?? "null"}, active=${jUp?.active ?? "null"})`,
        );
      const afterU = await samplePred(tab);
      if (before2.y - afterU.y < 1.2)
        throw new Error(
          `chạm D-pad trên: joystick sáng nhưng nhân vật không dịch lên (predY ${before2.y} -> ${afterU.y})`,
        );
      await releaseDpad(tab);
      return [];
    },
  },
];

// ---------------------------------------------------------------------------
// Giao diện DOM cho kịch bản Tông môn (mục 60.1, PART 2 #1195): điền ô, bấm nút,
// gửi biểu mẫu, hộp xác nhận — tất cả qua CDP `Runtime.evaluate` (pattern đã kiểm của e2e-tong-mon).
// ---------------------------------------------------------------------------

/** Bấm một phần tử (pointerdown rồi click, như người thật); ném nếu không có. */
const sectClick = (tab: PlayTab, id: string) =>
  tab.ev(
    `(() => { const e = document.getElementById(${JSON.stringify(id)}); if (!e) throw new Error('không có #${id}'); e.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, cancelable: true })); e.click(); return 1; })()`,
  );

/**
 * Bấm "Có" (#act-btn-yes) TRONG HỘP XÁC NHẬN ĐẦU THAI NGAY LÚC KIỂM hộp (#act-confirm) còn hiện — MỘT lệnh CDP
 * duy nhất, KHÔNG rời "kiểm modalShown rồi sectClick" (bài học #1577: giữa hai lệnh rời hộp có thể biến mất, sectClick
 * bấm được nút của hộp đã ẩn => ui.ts `go?.()` là null => thao tác RỖNG => actConfirmAction null => KHÔNG gửi rebirth).
 * Điều kiện "còn hiện" GỌI CHUNG `modalShown("act-confirm")` (single source of truth — đừng chép lại logic hidden +
 * checkVisibilityCSS + kích thước; đổi modalShown thì chỗ này tự theo, khỏi lo lạc — nit B/A comment #2326). Trả `true`
 * nếu hộp còn hiện và đã bấm; trả `false` nếu hộp đã biến mất giữa chừng (lượt thử sau bấm lại "Đầu thai" để mở lại hộp).
 */
const clickRebirthYesIfShown = (tab: PlayTab) =>
  tab.ev(
    `(() => { if (!(${modalShown("act-confirm")})) return false; const e = document.getElementById('act-btn-yes'); if (!e) return false; e.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, cancelable: true })); e.click(); return true; })()`,
  );

/** Điền chữ vào ô input + phát sự kiện input (qty-stepper đọc lại số). */
const sectFill = (tab: PlayTab, id: string, value: string) =>
  tab.ev(
    `(() => { const e = document.getElementById(${JSON.stringify(id)}); if (!e) throw new Error('không có #${id}'); e.value = ${JSON.stringify(value)}; e.dispatchEvent(new Event('input', { bubbles: true })); return 1; })()`,
  );

/** Gửi biểu mẫu (requestSubmit); bỏ qua nếu vắng (không ném). */
const sectSubmit = (tab: PlayTab, id: string) =>
  tab.ev(`document.getElementById(${JSON.stringify(id)})?.requestSubmit?.(); 1`);

/** Chữ trong một phần tử (rỗng nếu vắng). */
const sectText = (tab: PlayTab, id: string) =>
  tab.ev(`document.getElementById(${JSON.stringify(id)})?.textContent ?? ''`);

/**
 * Hộp xác nhận tông môn (lập / nộp): chờ hiện, kiểm chữ đúng, chờ qua cửa sổ chống click ma (`ACT_CONFIRM_GUARD_MS`) rồi bấm "Có"
 * như người thật (e2e-tong-mon). Ném nếu chữ sai / hết hạn.
 */
async function confirmSectAct(tab: PlayTab, expectText: RegExp, what: string): Promise<void> {
  await tab.waitFor(modalShown("act-confirm"), `hộp xác nhận ${what}`, 4000);
  const t = (await sectText(tab, "act-confirm-text")).replace(/\s+/g, " ");
  if (!expectText.test(t)) throw new Error(`Hộp xác nhận ${what} nêu sai: "${t}"`);
  await sleep(ACT_CONFIRM_GUARD_MS + 150); // qua cửa sổ chống click ma
  await sectClick(tab, "act-btn-yes");
  await tab.waitFor(
    `document.getElementById('act-confirm')?.hidden === true`,
    `hộp ${what} đóng`,
    4000,
  );
}

/**
 * Nhóm sect (mục 60.1, PART 2 #1195): một bước trọn luồng — gieo Linh thạch -> mở bảng Tông môn -> LẬP (form tên/biệt hiệu + hộp xác nhận, phí MẤT HẲN)
 * -> góp quỹ qua Ô SỐ LƯỢNG. Mỗi khung chạy một nhân vật tên riêng ("AI Playtest N" do bộ chơi thử đặt) -> lập MỘT tông môn RIÊNG (tên/biệt hiệu cố định
 * hợp lệ, không trùng vì mỗi lần chạy một server dữ liệu tạm mới), KHÔNG đụng khung khác. Tông chủ góp KHÔNG có hộp xác nhận (rút lại được) nên gửi thẳng.
 */
const SECT_FUND_STEPS: StepDef[] = [
  {
    id: "sect-fund",
    scenario: "sect",
    title:
      "Tông môn: gieo Linh thạch -> mở bảng -> lập tông (form + xác nhận) -> góp quỹ qua ô số lượng (Tông chủ)",
    input: "keyboard",
    viewports: ["412x915"],
    seed: (() => {
      const t = getMap(DEFAULT_MAP_ID)!.townPx;
      return { realm: 1, tier: 8, mapId: DEFAULT_MAP_ID, x: t.x, y: t.y, coin: 3000 };
    })(),
    action: async (tab) => {
      // 1. Mở bảng Tông môn (G), chờ ô "chưa gia nhập" (form lập) -> chụp trạng thái trống
      await tab.press(KEY.g);
      await tab.waitFor(modalShown("sect-modal"), "bảng Tông môn mở", 4000);
      await tab.waitFor(modalShown("sect-view-none"), "ô lập tông môn (chưa gia nhập)", 4000);
      await tab.waitFrames(2);
      await tab.snap("1-chua-lap");
      // 2. Lập tông môn: điền tên + biệt hiệu, gửi form, xác nhận (phí 1.000 MẤT HẲN)
      await sectFill(tab, "sect-input-name", "Playtest Phai");
      await sectFill(tab, "sect-input-tag", "PT");
      await sectSubmit(tab, "sect-form-create");
      await confirmSectAct(
        tab,
        /^Lập tông môn «Playtest Phai» \[PT\]\? Tốn 1\.000 Linh thạch/,
        "lập tông môn",
      );
      // 3. Sau khi lập: bảng chuyển sang chi tiết, mình là Tông chủ
      await tab.waitFor(modalShown("sect-view-detail"), "bảng chi tiết sau khi lập", 4000);
      const title = await sectText(tab, "sect-head-title");
      if (!title.includes("Playtest Phai"))
        throw new Error(`Tiêu đề bảng phải nêu tên tông môn "Playtest Phai", thực tế "${title}"`);
      const rank = await sectText(tab, "sect-meta-my-rank");
      if (!/Tông chủ/.test(rank))
        throw new Error(`Người chơi phải là Tông chủ sau khi lập, thực tế "${rank}"`);
      await tab.waitFrames(2);
      await tab.snap("2-da-lap");
      // 4. Góp quỹ: sang tab Quỹ, điền số lượng qua ô số lượng, gửi (Tông chủ rút lại được -> KHÔNG hỏi, gửi thẳng)
      await sectClick(tab, "sect-tab-btn-treasury");
      await tab.waitFor(modalShown("sect-tab-treasury"), "tab Quỹ của bảng Tông môn", 4000);
      await sectFill(tab, "sect-input-deposit", "500");
      await sectSubmit(tab, "sect-form-deposit");
      // Chờ máy chủ xử lý: giá trị quỹ hiện 500 Linh thạch
      await tab.waitFor(
        `document.getElementById('sect-treasury-value')?.textContent?.replace(/\\D/g,'') === '500'`,
        "quỹ hiện 500 Linh thạch sau khi góp",
        5000,
      );
      await tab.waitFrames(2);
      await tab.snap("3-gop-500");
      return [];
    },
  },
];

/**
 * Nhóm 4 (mục 52): CHẶN ĐƯỜNG. Gieo nhân vật ở VÙNG HOANG Lạc Hà (ngoài khu an toàn), BUỘC gặp chặn đường bằng `forceAmbush`
 * (ném xúc xắc luôn trúng + bỏ hồi — CHỈ khi server chạy với cờ `--ambush`, `AMBUSH=on`), kiểm hộp thoại Chiến / Bỏ chạy hiện THẬT
 * rồi bỏ chạy trả Linh thạch để đóng hộp thoại sạch (không để hết giờ → chuyển đấu trường). Mỗi bước MỘT khung; chạy riêng `e2e:ai-playtest-ambush`.
 */
const AMBUSH_STEPS: StepDef[] = [
  {
    id: "ambush-wild",
    scenario: "ambush",
    title:
      "Chặn đường: gieo nhân vật vùng hoang -> buộc gặp chặn đường -> hộp thoại Chiến/Bỏ chạy hiện -> bỏ chạy trả Linh thạch đóng hộp thoại",
    input: "keyboard",
    viewports: ["412x915"],
    forceAmbush: true, // BUỘC chạy với cờ --ambush (server AMBUSH=on); guard test play-ambush canh
    seed: (() => {
      // Toạ độ hoang Lạc Hà ngay rìa trấn (kiểm bằng script: dangerAt > 0, KHÔNG inSafe, KHÔNG chặn đường): vừa đủ danger để
      // lần tung cưỡng bức trúng (random=0 < ambushRollP(danger>0)), vừa ít trùm gần — dù sao `forceAmbush` cũng đẩy trùm trong tầm
      // 900px ra (vị trí trùm sinh ngẫu nhiên mỗi phòng, KHÔNG phải điều kiện thử). coin gieo ví đủ cho nút Bỏ chạy trả Linh thạch.
      return { realm: 1, tier: 8, mapId: DEFAULT_MAP_ID, x: 1516, y: 1996, coin: 20000 };
    })(),
    action: async (tab) => {
      // 1. Chờ hộp thoại chặn đường hiện (forceAmbush đã ném trúng + bỏ hồi vào phòng).
      await tab.waitFor(modalShown("ambush-modal"), "hộp thoại chặn đường hiện", 8000);
      await tab.waitFrames(2);
      await tab.snap("1-hop-thoai");
      // 2. Kiểm chữ kẻ chặn đường có present (hộp thoại thật, KHÔNG phải màn trống): ném lỗi nếu #ambush-foe rỗng.
      const foe = await tab.ev(`document.getElementById('ambush-foe')?.textContent ?? ''`);
      if (!foe.trim())
        throw new Error(
          `hộp thoại chặn đường thiếu chữ kẻ chặn (#ambush-foe trống), thực tế "${foe}"`,
        );
      // 3. Chờ nút bỏ chạy hết khoá (vượt AMBUSH_ARM_MS chống click ma) rồi bấm — trả Linh thạch (gieo ví 20.000) để đóng hộp thoại.
      await tab.waitFor(
        `(() => { const e = document.getElementById('ambush-flee-coin'); return !!e && e.getAttribute('aria-disabled') === 'false'; })()`,
        "nút bỏ chạy sẵn sàng",
        5000,
      );
      await sectClick(tab, "ambush-flee-coin");
      // 4. Chờ hộp thoại đóng (server trừ giá + lưu + gửi ambushEnd -> client hideAmbushImpl).
      await tab.waitFor(
        `(() => { const e = document.getElementById('ambush-modal'); return !e || e.hidden; })()`,
        "hộp thoại chặn đường đóng sau khi bỏ chạy",
        6000,
      );
      return [];
    },
  },
];

/**
 * Nhóm 5 (mục 52, PART 2 #1195): TÁI SINH (chết→Hoàng Tuyền→đầu thai). Gieo nhân vật ở VÙNG HOANG Lạc Hà, BUỘC chết thật bằng `forceDeath`
 * (đòn sát thương cực lớn qua đường chết thật thật — `w.reincarnate` LUÔN bật trong phòng chơi thử), kiểm luồng thật: màn Hoàng Tuyền hiện → bấm Đầu thai
 * (qua hộp xác nhận chống click ma) → màn Mạnh Bà chạy → về kiếp mới. Mỗi bước MỘT khung; chạy riêng `e2e:ai-playtest-rebirth`.
 */
const REBIRTH_STEPS: StepDef[] = [
  {
    id: "rebirth-wild",
    scenario: "rebirth",
    title:
      "Tái sinh: gieo nhân vật vùng hoang -> buộc chết thật -> màn Hoàng Tuyền -> bấm Đầu thai (xác nhận) -> màn Mạnh Bà -> về kiếp mới",
    input: "keyboard",
    viewports: ["412x915"],
    forceRebirth: true, // BUỘC chết thật qua server.forceDeath; w.reincarnate luôn bật nên KHÔNG cần cờ env; guard test play-rebirth canh
    seed: (() => {
      // Cùng toạ độ hoang Lạc Hà như ambush-wild (dangerAt > 0, KHÔNG inSafe, KHÔNG chặn vòng tròn): CHẾT Ở HOANG = mất kiếp thật (chết ở trấn KHÔNG mất kiếp,
      // không vào Hoàng Tuyền). KHÔNG gieo Linh thạch: kiếp mới giữ tối đa coinCarryCap, không cần ví để kiểm luồng đầu thai thuần.
      return { realm: 1, tier: 8, mapId: DEFAULT_MAP_ID, x: 1516, y: 1996 };
    })(),
    action: async (tab) => {
      // BỌC showReborn thành cờ bền TRƯỚC khi bấm Đầu thai (KHÔNG thay thế): khi tin `reborn` thật tới, handler `reg("reborn")` gọi ui.showReborn → hàm THẬT chạy
      // (ẩn Hoàng Tuyền qua hideLimbo, hiện Mạnh Bà) VÀ cờ bật. PHẢI gọi hàm thật chứ KHÔNG được bỏ: bỏ thì hideLimbo() không chạy, limbo-overlay không ẩn, bước cuối
      // hết giờ. Cờ bền giúp bước "Mạnh Bà đã chạy" KHÔNG đua với ~2,5 s lớp phủ reborn thoáng qua (bài học nightly: trạng thái có hạn hết hạn trước lệnh kế dưới tải CI).
      // `window.__ui` là chính object ui (main.ts); `.call(window.__ui, ...)` giữ `this` để hideLimbo/setKiep đúng object.
      await tab.ev(
        `window.__sawReborn = false; window.__tgOrigShowReborn = window.__ui.showReborn; window.__ui.showReborn = function (kiep, cb) { window.__sawReborn = true; window.__rebornKiep = kiep; window.__tgOrigShowReborn.call(window.__ui, kiep, cb); }; 1`,
      );
      // 1. Chờ màn Hoàng Tuyền hiện từ tin limbo THẬT của server (forceDeath đã hạ qua beginLimbo; creditDuyen bất đồng bộ nên cho đủ thời gian).
      await tab.waitFor(modalShown("limbo-overlay"), "màn Hoàng Tuyền hiện", 12000);
      await tab.waitFrames(2);
      await tab.snap("1-hoang-thuyen");
      // 2. Kiểm màn thật (KHÔNG phải màn trống): có chữ tóm tắt kiếp (#limbo-sum-realm). Ném nếu rỗng.
      const realmTxt = await tab.ev(
        `document.getElementById('limbo-sum-realm')?.textContent ?? ''`,
      );
      if (!realmTxt.trim())
        throw new Error(
          `màn Hoàng Tuyền thiếu chữ tóm tắt (#limbo-sum-realm trống), thực tế "${realmTxt}"`,
        );
      // 3-4. Bấm Đầu thai → hộp xác nhận tóm tắt đầu thai hiện (askActConfirm, issue #779) → qua cửa sổ chống click ma → bấm "Có".
      // VÒNG THỬ (lặp tối đa 3 lần): sau khi #2329 sửa gốc (reconcile() KHÔNG còn đóng hộp giữa chừng khi me.dead + limbo mở), hộp sẽ ở yên —
      // nhưng vẫn giữ vòng thử như lưới an toàn: nếu hộp biến mất TRƯỚC cú bấm "Có" (đua state / tải CI), bấm LẠI "Đầu thai" thay vì bấm "Có"
      // vào hộp đã đóng (thao tác RỖNG => actConfirmAction đã null => KHÔNG gửi rebirth => bước 5 hết giờ). KHÔNG nới waitFor 8000ms của bước 5
      // (bài học A: hộp đã mất, chờ lâu hơn cũng vô ích — phải bấm lại "Đầu thai" để mở lại hộp).
      // BẤM "Có" KIỂM + CLICK trong MỘT lệnh CDP (clickRebirthYesIfShown): đừng rời "kiểm modalShown rồi sectClick" — bài học #1577: giữa hai
      // lệnh rời hộp có thể biến mất, sectClick bấm được nút của hộp đã ẩn (ui.ts `go?.()` là null) => thao tác RỖNG => KHÔNG gửi rebirth => bước 5 hết giờ.
      for (let attempt = 1; attempt <= 3; attempt++) {
        await sectClick(tab, "limbo-btn-rebirth");
        await tab.waitFor(modalShown("act-confirm"), "hộp xác nhận đầu thai hiện", 5000);
        // Qua cửa sổ chống click ma, rồi KIỂM hộp còn hiện VÀ bấm "Có" NGAY TRONG MỘT lệnh CDP (như người thật: thấy hộp mới bấm, KHÔNG rời lệnh).
        await sleep(ACT_CONFIRM_GUARD_MS + 150);
        if (await clickRebirthYesIfShown(tab)) break;
        // Hộp đã biến mất giữa chừng: lượt thử sau bấm lại "Đầu thai" để mở lại hộp.
        if (attempt === 3)
          throw new Error(
            `hộp xác nhận Đầu thai bị đóng trước khi bấm "Có" sau ${attempt} lần thử (limbo-btn-rebirth / act-confirm)`,
          );
      }
      // 5. Chờ showReborn chạy (màn Mạnh Bà) — cờ bền đã gắn ở trên, KHÔNG đua lớp phủ thoáng.
      await tab.waitFor(`window.__sawReborn === true`, "màn Mạnh Bà (showReborn) đã chạy", 8000);
      await tab.waitFrames(2);
      await tab.snap("2-manh-ba");
      // 6. Chờ end-state bền: Hoàng Tuyền đóng + HUD kiếp mới trở lại (KHÔNG đua lớp phủ reborn thoáng qua).
      await tab.waitFor(
        `(() => { const o = document.getElementById('limbo-overlay'); const ui = document.getElementById('ui'); return (!o || o.hidden) && !!ui && !ui.hidden; })()`,
        "về kiếp mới (Hoàng Tuyền đóng + HUD trở lại)",
        8000,
      );
      return [];
    },
  },
];

export const STEPS: StepDef[] = [
  {
    id: "enter-game",
    scenario: "enter",
    title: "Vào game: đăng nhập + HUD + canvas Phaser",
    input: "keyboard",
    viewports: ["412x915", "1366x768"],
    action: async (tab) => {
      await tab.waitFor(
        `!document.getElementById('ui')?.hidden && !!window.__scene?.room && !!document.getElementById('hud-name')?.textContent`,
        "HUD + scene sẵn sàng",
      );
      await tab.waitFrames(3); // đợi camera ổn định (B: nhích ~3,9s đầu; ảnh tất định để sau)
      const ok = await tab.ev(
        `!!document.getElementById('hud-name')?.textContent && !!document.querySelector('canvas')`,
      );
      return ok ? [] : [{ kind: "stuck", detail: "HUD/canvas không xuất hiện sau khi vào phòng" }];
    },
  },
  {
    id: "enter-game-nu",
    scenario: "enter",
    title:
      "Vào game bằng nhân vật NỮ mới: chọn Nữ ở màn vào, máy chủ đồng bộ Player.gender = 1, client vẽ thân nữ (me-nu)",
    input: "keyboard",
    viewports: ["1366x768"],
    gender: "nu", // KHÔNG có `seed`: hồ sơ phải do máy chủ TẠO ở lần vào đầu thì mới đọc giới tính
    action: async (tab) => {
      await tab.waitFor(
        `!document.getElementById('ui')?.hidden && !!window.__scene?.room && !!document.getElementById('hud-name')?.textContent`,
        "HUD + scene sẵn sàng",
      );
      // gói thân nữ tải lười: chờ tới khi người chơi được vẽ bằng bộ me-nu VÀ state công khai báo nữ (mã 1)
      await tab.waitFor(
        `(() => { const sc = window.__scene; const e = sc?.players?.get(sc.sid); const p = sc?.state?.players?.get(sc.sid); return !!e && e.animPrefix === 'me-nu' && p?.gender === 1; })()`,
        "nhân vật nữ được vẽ bằng thân nữ (me-nu) và Player.gender = 1",
        20000,
      );
      await tab.waitFrames(3);
      return [];
    },
  },
  {
    id: "move-hold-w",
    scenario: "move",
    title: "Di chuyển: giữ W 2s (kiểm đứng im) rồi nhả (kiểm trôi)",
    input: "keyboard",
    viewports: ["412x915", "1366x768"],
    action: async (tab) => {
      const findings: Finding[] = [];
      const s = await detectStuck(tab, KEY.w, 2000, 1.5); // đứng im khi giữ phím (mutation b)
      if (s) findings.push(s);
      const d = await detectDrift(tab, 300, 1.5); // trôi sau khi nhả phím (mutation a)
      if (d) findings.push(d);
      return findings;
    },
  },
  ...PANEL_STEPS,
  ...SOCIAL_STEPS,
  ...QUEST_STEPS,
  ...CHAPTER_STEPS,
  ...FINAL_CHOICE_STEPS,
  ...TOUCH_STEPS,
  ...SECT_FUND_STEPS,
  ...AMBUSH_STEPS,
  ...REBIRTH_STEPS,
];

/**
 * Tự bật chặn đường (`AMBUSH=on`) cho tiến trình thử: khi truyền cờ `--ambush`, HOẶC khi MỌI bước được chọn đều cần
 * `forceAmbush` (vd `--only ambush-wild`, `--scenario ambush`). Lựa chọn TRỘN không có `--ambush` thì KHÔNG bật — vì bật
 * cho cả phiên sẽ làm các bước đi bộ đường dài (chương 5-10) gặp chặn đường thật giữa chừng, che màn hình, hết giờ. Các bước
 * `forceAmbush` trong lựa chọn trộn đó sẽ bị BỎ (xem vòng chạy chính) kèm thông báo, chứ không để cả phiên đỏ oan.
 */
export function needAmbushFor(
  ambushFlag: boolean,
  steps: readonly { forceAmbush?: boolean }[],
): boolean {
  return ambushFlag || (steps.length > 0 && steps.every((s) => s.forceAmbush === true));
}

// ---------------------------------------------------------------------------
// Chạy trọn bộ: MỘT Chrome, nhiều tab; mỗi (bước × khung) = một tab đăng nhập.
// ---------------------------------------------------------------------------
interface RunArgs {
  out: string;
  only: string[];
  viewports: Viewport[];
  png: boolean;
  ambush: boolean;
}

/** Cổng ngẫu nhiên dải an toàn (KHÔNG 2567, KHÔNG cổng dev phổ biến); bận thì server-spawn thử lại. */
function pickPort(): number {
  return 36500 + Math.floor(Math.random() * 4000);
}

interface ChromeProc {
  proc: ChildProcess;
  cdpPort: number;
  chromeDir: string;
}

/** Khởi động Chrome headless (detached: làm chủ nhóm tiến trình để giết sạch gpu/renderer). */
function launchChrome(): ChromeProc {
  const chromeDir = mkdtempSync(path.join(os.tmpdir(), "tien-gioi-pt-chrome-"));
  const cdpPort = 9600 + Math.floor(Math.random() * 300);
  const proc = spawn(
    "google-chrome",
    [
      "--headless=new",
      "--no-sandbox",
      ...getChromeGpuFlags(),
      `--remote-debugging-port=${cdpPort}`,
      `--user-data-dir=${chromeDir}`,
      "--window-size=1280,720",
      "about:blank",
    ],
    { stdio: "ignore", detached: true },
  );
  proc.once("error", () => {}); // KHÔNG để lỗi spawn bất đồng bộ sập cả tiến trình
  return { proc, cdpPort, chromeDir };
}

/** Chờ Chrome CDP sẵn, trả page target ws (ném nếu Chrome không chạy được). */
async function waitForPageWs(cdpPort: number, ms = 30000): Promise<string> {
  const end = Date.now() + ms;
  while (Date.now() < end) {
    try {
      const res = await fetch(`http://127.0.0.1:${cdpPort}/json`);
      if (res.ok) {
        const targets = (await res.json()) as Array<{ type: string; webSocketDebuggerUrl: string }>;
        const page = targets.find((t) => t.type === "page");
        if (page?.webSocketDebuggerUrl) return page.webSocketDebuggerUrl;
      }
    } catch {
      /* Chrome chưa sẵn */
    }
    await sleep(150);
  }
  throw new Error("Chrome CDP không sẵn sau " + ms + "ms (google-chrome không chạy?)");
}

/** Chạy MỘT bước × khung: đăng nhập, chạy hành động + lấy mẫu số đo, chụp ảnh, phát hiện finding. */
async function runStep(
  tab: PlayTab,
  step: StepDef,
  vp: Viewport,
  server: PlaytestServer,
  outShots: string,
  fmt: "jpeg" | "png",
  name: string,
): Promise<StepResult> {
  const findings: Finding[] = [];
  const consoleErrors: string[] = [];
  const networkErrors: string[] = [];
  let ok = true;
  let fps: StepResult["metrics"] = { fps: { min: 0, avg: 0 }, player: [] };
  try {
    await tab.setViewport(vp);
    if (step.seed) await server.seedPlayer({ name, secret: secretFor(name), ...step.seed });
    tab.snapTarget = { dir: outShots, fmt, prefix: `${step.id}-${vp.id}` };
    await tab.seedIdentity(name, secretFor(name));
    await tab.navigate(`${server.url}/?debug`);
    // Chờ bundle JS gắn listener trước khi tin đăng nhập đi (như e2e.ts).
    await tab.waitFor(`typeof window.__switchAuthView === 'function'`, "client JS sẵn sàng", 12000);
    if (step.gender) {
      const picked = await tab.ev(
        `(() => { const r = document.querySelector('#login-gender input[value="${step.gender}"]'); if (!r) return false; r.click(); return r.checked; })()`,
      );
      if (!picked) throw new Error(`không chọn được giới tính '${step.gender}' ở ô #login-gender`);
    }
    await tab.ev(`document.getElementById('login-form')?.requestSubmit?.(); 1`);
    // Chờ vào game + đóng newbie-guide (nếu còn)
    await tab.waitFor(
      `!document.getElementById('ui')?.hidden && !!window.__scene?.room && !!document.getElementById('hud-name')?.textContent`,
      "vào game",
      15000,
    );
    await tab.ev(
      `if (document.getElementById('newbie-guide-modal') && !document.getElementById('newbie-guide-modal').hidden) document.getElementById('newbie-btn-dismiss')?.click(); 1`,
    );
    await sleep(200);

    // Buộc gặp chặn đường (kịch bản ambush, mục 52): ném xúc xắc luôn trúng + bỏ hồi, TRƯỚC khi chạy hành động để hộp thoại hiện đúng lúc lấy mẫu.
    if (step.forceAmbush) {
      const opened = await server.forceAmbush(name);
      if (!opened)
        throw new Error(
          `forceAmbush KHÔNG mở được hộp thoại chặn đường cho "${name}" (cần cờ --ambush + nhân vật ở vùng hoang)`,
        );
    }

    // Buộc chết thật rồi đầu thai (kịch bản tái sinh, PART 2 #1195): đòn sát thương cực lớn qua đường chết thật, TRƯỚC khi chạy hành động để màn Hoàng Tuyền
    // hiện đúng lúc lấy mẫu. `w.reincarnate` luôn bật nên KHÔNG cần cờ env.
    if (step.forceRebirth) {
      const died = await server.forceDeath(name);
      if (!died)
        throw new Error(
          `forceDeath KHÔNG hạ được nhân vật "${name}" (cần gieo ở vùng hoang + w.reincarnate bật)`,
        );
    }

    // Lấy mẫu FPS + vị trí TRONG lúc chạy hành động.
    const measureMs = 2400;
    const metricsP = sampleMetrics(tab, measureMs);
    const actionFindings = await step.action(tab);
    const metrics = await metricsP;
    findings.push(...actionFindings);

    // Kiểm tra modal còn mở ngay trước khi chụp ảnh nếu bước có modalId
    if (step.modalId) {
      const open = Boolean(await tab.ev(modalShown(step.modalId)));
      if (!open) {
        findings.push({
          kind: "closed-fail",
          detail: `Bảng ${step.modalId} không còn hiển thị ngay trước khi chụp ảnh`,
        });
      }
    }

    const shotFile = `${step.id}-${vp.id}.${fmt === "png" ? "png" : "jpg"}`;
    const shots = [...tab.extraShots, await tab.shot(shotFile, outShots, fmt)];

    if (step.after) {
      const afterFindings = await step.after(tab);
      findings.push(...afterFindings);
    }

    consoleErrors.push(...tab.errors);
    networkErrors.push(...tab.networkErrors);
    if (ioErrorsBlockOk(consoleErrors, networkErrors)) ok = false;
    const stall = stallFinding(metrics.fps.min);
    if (stall) findings.push(stall);
    ok = ok && actionFindings.length === 0;
    fps = metrics;
    return {
      id: step.id,
      scenario: step.scenario,
      title: step.title,
      viewport: vp.id,
      input: step.input,
      shots,
      ok,
      metrics: fps,
      consoleErrors,
      networkErrors,
      findings,
    };
  } catch (err) {
    consoleErrors.push(`STEP ERROR: ${err instanceof Error ? err.message : String(err)}`);
    return {
      id: step.id,
      scenario: step.scenario,
      title: step.title,
      viewport: vp.id,
      input: step.input,
      shots: [],
      ok: false,
      metrics: fps,
      consoleErrors,
      networkErrors,
      findings: [...findings, { kind: "timeout", detail: "bước lỗi: " + String(err) }],
    };
  }
}

function secretFor(name: string): string {
  return `pt-${name.replace(/[^a-z0-9]/gi, "")}-0123456789abcdef`;
}

async function main() {
  const args = process.argv.slice(2);
  const only = splitList(argVal(args, "only"));
  const scenarios = splitList(argVal(args, "scenario"));
  const vpIds = (argVal(args, "viewports") ?? "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
  const vpFilter = vpIds.length > 0 ? vpIds : undefined;
  const viewports = vpFilter
    ? DEFAULT_VIEWPORTS.filter((v) => vpFilter.includes(v.id))
    : DEFAULT_VIEWPORTS;
  const runArgs: RunArgs = {
    out:
      argVal(args, "out") ??
      path.join(
        "tmp",
        "ai-playtest",
        `${new Date().toISOString().slice(0, 10)}-${currentCommit()}`,
      ),
    only,
    viewports,
    png: argFlag(args, "png"),
    ambush: argFlag(args, "ambush"),
  };
  const fmt = runArgs.png ? "png" : "jpeg";
  CPU_THROTTLE = Math.max(1, Number(argVal(args, "cpu-throttle") ?? "1") || 1);
  SLOW_FRAME_MS = slowFrameMs(args, process.env);

  const outDir = path.resolve(repoRoot, runArgs.out);
  const outShots = path.join(outDir, "shots");
  mkdirSync(outShots, { recursive: true });

  const steps = selectSteps(STEPS, only, scenarios);
  // Tự bật AMBUSH cho tiến trình thử chỉ khi mọi bước được chọn đều cần (hoặc có cờ --ambush); lựa chọn trộn không cờ thì bỏ
  // các bước forceAmbush (below) thay vì bật AMBUSH cho cả phiên (sẽ làm bước đi bộ dài gặp chặn đường thật giữa chừng).
  const needAmbush = needAmbushFor(runArgs.ambush, steps);
  // Kiểm tra trước viewports filter để fail-fast ngay lập tức nếu ID không hợp lệ
  if (vpFilter) {
    for (const step of steps) {
      pickViewports(step, vpFilter);
    }
  }

  const startedAt = new Date().toISOString();
  const server = await spawnPlaytestServer({ pickPort, ambush: needAmbush });
  const chrome = launchChrome();

  let manifest: Manifest;
  try {
    const wsUrl = await waitForPageWs(chrome.cdpPort);
    const results: StepResult[] = [];
    for (const step of steps) {
      // Lựa chọn trộn không bật AMBUSH: bỏ bước forceAmbush kèm thông báo (đừng để cả phiên đỏ vì một bước cần --ambush).
      if (step.forceAmbush && !needAmbush) {
        console.log(
          `⊘ bỏ bước ${step.id}: cần --ambush (forceAmbush) nhưng lựa chọn trộn KHÔNG bật AMBUSH`,
        );
        continue;
      }
      const vps = pickViewports(step, vpFilter);
      for (const vp of vps) {
        const name = `AI Playtest ${results.length + 1}`;
        const tab = await PlayTab.open(wsUrl); // tab mới (profile riêng trong cùng Chrome)
        try {
          console.log(`▶ ${step.id} @ ${vp.id}`);
          const r = await runStep(tab, step, vp, server, outShots, fmt, name);
          results.push(r);
          console.log(
            `  ${r.ok ? "✓" : "✗"} fps ${r.metrics.fps.min}/${r.metrics.fps.avg} | findings ${r.findings.length} | console ${r.consoleErrors.length}`,
          );
          // Bước ĐỎ: in chi tiết findings + console (kind: detail) để log CI đọc được ngay — artifact CI KHÔNG có manifest.json.
          if (!r.ok) for (const line of formatStepFindings(r)) console.log(line);
        } finally {
          try {
            await tab.ev("window.__scene?.room?.leave?.(); 1");
          } catch {
            /* bỏ qua nếu trang đã đóng hoặc ngắt kết nối */
          }
          tab.close();
        }
      }
    }
    const failed = results.filter((r) => !r.ok).length;
    const consoleErrors = results.reduce((n, r) => n + r.consoleErrors.length, 0);
    const findings = results.reduce((n, r) => n + r.findings.length, 0);
    manifest = {
      schema: "tien-gioi/ai-playtest/v1",
      commit: currentHeadSha(),
      startedAt,
      finishedAt: new Date().toISOString(),
      server: { port: server.port, ambush: needAmbush },
      steps: results,
      summary: { steps: results.length, failed, consoleErrors, findings },
    };
    writeFileSync(path.join(outDir, "manifest.json"), JSON.stringify(manifest, null, 2));
    // Xác nhận manifest hợp lệ theo hợp đồng (ném nếu sai — không để manifest hỏng lọt ra).
    validateManifest(JSON.parse(JSON.stringify(manifest)));
    console.log(
      `\n✓ manifest hợp lệ: ${results.length} bước, ${failed} lỗi, ${findings} findings → ${path.relative(repoRoot, outDir)}`,
    );
    // Mã thoát theo kết quả (#1780): 1 khi có bước đỏ hoặc không chạy bước nào (nối nightly cần mã thoát đúng)
    process.exitCode = exitCodeOf(manifest.summary);
    if (process.exitCode !== 0)
      console.error(
        results.length === 0
          ? "✗ KHÔNG chạy bước nào (kiểm --only / --viewports)"
          : `✗ ${failed} / ${results.length} bước ĐỎ: ${results
              .filter((r) => !r.ok)
              .map((r) => `${r.id}@${r.viewport}`)
              .join(", ")}`,
      );
  } finally {
    killChrome(chrome.proc);
    await server.close();
    await removeTmpDirs(chrome.chromeDir);
  }
}

if (process.argv[1]?.endsWith("play.ts") || process.argv[1]?.endsWith("play.js")) {
  main().catch((err) => {
    console.error(`✗ THẤT BẠI: ${err instanceof Error ? err.message : String(err)}`);
    process.exitCode = 1;
  });
}
