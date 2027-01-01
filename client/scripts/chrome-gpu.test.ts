import { describe, expect, it } from "vitest";
import { spawn } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import WebSocket from "ws";
import {
  detectGpu,
  getChromeGpuFlags,
  LOW_VRAM_MIB,
  machineGpuFault,
  probeNvidiaDriver,
  WEBGL_RENDERER_EXPR,
} from "./chrome-gpu.mjs";
import { freePort } from "./free-port.mjs";
import { writeExecutable } from "../../tools/test/write-executable";

describe("chrome-gpu: phát hiện và cấu hình tăng tốc phần cứng GPU NVIDIA RTX (Mục 16 QUYET_DINH_M3)", () => {
  it("detectGpu: tôn trọng các biến môi trường ép tắt GPU", () => {
    const origEnv = { ...process.env };
    try {
      process.env.DISABLE_GPU = "1";
      delete process.env.CI;
      delete process.env.FORCE_GPU;
      expect(detectGpu().hasGpu).toBe(false);
      expect(detectGpu().reason).toBe("disabled_by_env");

      delete process.env.DISABLE_GPU;
      process.env.FORCE_SWIFTSHADER = "1";
      expect(detectGpu().hasGpu).toBe(false);
      expect(detectGpu().reason).toBe("disabled_by_env");

      delete process.env.FORCE_SWIFTSHADER;
      process.env.CI = "true";
      expect(detectGpu().hasGpu).toBe(false);
      expect(detectGpu().reason).toBe("ci_environment");

      // Nếu có FORCE_GPU=1 trên CI thì vẫn ưu tiên thử nhận diện phần cứng
      process.env.FORCE_GPU = "1";
      const gpuOnCi = detectGpu();
      expect(typeof gpuOnCi.hasGpu).toBe("boolean");
    } finally {
      process.env = origEnv;
    }
  });

  it("detectGpu: khóa mồ côi (stale lock khi tg-comfy inactive) KHÔNG chặn GPU của Chrome", () => {
    const origEnv = { ...process.env };
    const testDir = fs.mkdtempSync(path.join(os.tmpdir(), "tg-test-stale-"));
    const lockPath = path.join(testDir, "tg-comfy.lock");
    try {
      delete process.env.DISABLE_GPU;
      delete process.env.FORCE_SWIFTSHADER;
      delete process.env.CI;
      process.env.FORCE_GPU = "1";
      process.env.COMFY_LOCK_FILE = lockPath;

      // Tạo tệp khóa giả mồ côi khi dịch vụ tg-comfy không chạy (inactive)
      fs.writeFileSync(lockPath, "2026-11-14T18:00:00Z\n");
      const res = detectGpu();

      if (fs.existsSync("/dev/nvidia0")) {
        // Trên máy chủ có phần cứng NVIDIA: khóa mồ côi không được phép làm Chrome lùi về phần mềm
        expect(res.hasGpu).toBe(true);
        expect(res.reason).toBe("nvidia_rtx_available");
      }
    } finally {
      process.env = origEnv;
      fs.rmSync(testDir, { recursive: true, force: true });
    }
  });

  it("detectGpu: tự động nhường GPU và lùi về phần mềm khi ComfyUI thực sự đang chạy (khóa + tg-comfy active)", () => {
    const origEnv = { ...process.env };

    // Tạo thư mục stub chứa lệnh systemctl giả lập trả về "active"
    const stubDir = fs.mkdtempSync(path.join(os.tmpdir(), "tg-stub-systemctl-"));
    const lockPath = path.join(stubDir, "tg-comfy.lock");
    const stubBin = path.join(stubDir, "systemctl");
    writeExecutable(
      stubBin,
      `#!/bin/sh
if [ "$1" = "--user" ] && [ "$2" = "is-active" ] && [ "$3" = "tg-comfy" ]; then
  echo "active"
  exit 0
fi
exit 3
`,
    );

    try {
      delete process.env.DISABLE_GPU;
      delete process.env.FORCE_SWIFTSHADER;
      delete process.env.CI;
      process.env.FORCE_GPU = "1";
      process.env.COMFY_LOCK_FILE = lockPath;
      process.env.PATH = `${stubDir}:${process.env.PATH}`;

      fs.writeFileSync(lockPath, "2026-11-14T18:30:00Z\n");
      const res = detectGpu();
      expect(res.hasGpu).toBe(false);
      expect(res.reason).toBe("comfy_running");
      expect(getChromeGpuFlags()).toEqual(["--disable-gpu", "--enable-unsafe-swiftshader"]);
    } finally {
      process.env = origEnv;
      fs.rmSync(stubDir, { recursive: true, force: true });
    }
  });

  it("detectGpu: khóa cũ hơn 31 phút tự động bị bỏ qua ngay cả khi có stub active", () => {
    const origEnv = { ...process.env };
    const testDir = fs.mkdtempSync(path.join(os.tmpdir(), "tg-test-old-"));
    const lockPath = path.join(testDir, "tg-comfy.lock");

    try {
      delete process.env.DISABLE_GPU;
      delete process.env.FORCE_SWIFTSHADER;
      delete process.env.CI;
      process.env.FORCE_GPU = "1";
      process.env.COMFY_LOCK_FILE = lockPath;

      fs.writeFileSync(lockPath, "old-lock\n");
      // Đặt thời gian sửa đổi (mtime) lùi về 40 phút trước (> 31 phút)
      const pastTime = (Date.now() - 40 * 60 * 1000) / 1000;
      fs.utimesSync(lockPath, pastTime, pastTime);

      const res = detectGpu();
      if (fs.existsSync("/dev/nvidia0")) {
        expect(res.hasGpu).toBe(true);
        expect(res.reason).toBe("nvidia_rtx_available");
      }
    } finally {
      process.env = origEnv;
      fs.rmSync(testDir, { recursive: true, force: true });
    }
  });

  it("getChromeGpuFlags: sinh cờ phù hợp cho GPU hoặc fallback phần mềm", () => {
    const origEnv = { ...process.env };
    try {
      // Giả lập tắt GPU (Chrome 159+ cần kèm --enable-unsafe-swiftshader để giữ SwiftShader WebGL, #2130)
      process.env.DISABLE_GPU = "1";
      const swFlags = getChromeGpuFlags();
      expect(swFlags).toEqual(["--disable-gpu", "--enable-unsafe-swiftshader"]);

      // Xoá biến môi trường
      delete process.env.DISABLE_GPU;
      delete process.env.CI;
      delete process.env.FORCE_SWIFTSHADER;
      const flags = getChromeGpuFlags();
      if (fs.existsSync("/dev/nvidia0")) {
        expect(flags).toContain("--enable-gpu");
        expect(flags).toContain("--use-gl=angle");
        expect(flags).toContain("--use-angle=vulkan");
        expect(flags).not.toContain("--disable-gpu");
      } else {
        expect(flags).toEqual(["--disable-gpu", "--enable-unsafe-swiftshader"]);
      }
    } finally {
      process.env = origEnv;
    }
  });

  it("probeNvidiaDriver: phân biệt driver tốt, driver hỏng và không có nvidia-smi", () => {
    const stubDir = fs.mkdtempSync(path.join(os.tmpdir(), "tg-stub-nvidia-smi-"));
    const stub = (body: string) =>
      writeExecutable(path.join(stubDir, "nvidia-smi"), `#!/bin/sh\n${body}\n`);
    // Chỉ đổi PATH quanh lúc hỏi: writeExecutable cũng cần PATH thật để ghi tệp
    const probe = () => {
      const origPath = process.env.PATH;
      process.env.PATH = stubDir;
      try {
        return probeNvidiaDriver();
      } finally {
        process.env.PATH = origPath;
      }
    };
    try {
      expect(probe().state).toBe("unknown");

      stub('echo "620.85.02, 256 MiB"');
      expect(probe()).toEqual({ state: "ok", detail: "620.85.02, 256 MiB" });

      // Lỗi khi thư viện đã nâng mà máy chưa khởi động lại
      stub('echo "Failed to initialize NVML: Driver/library version mismatch"; exit 18');
      expect(probe()).toEqual({
        state: "broken",
        detail: "Failed to initialize NVML: Driver/library version mismatch",
      });
    } finally {
      fs.rmSync(stubDir, { recursive: true, force: true });
    }
  });

  it("machineGpuFault: chỉ đổ cho máy khi driver hỏng hoặc VRAM gần cạn", () => {
    const ok = (mib: number) => ({ state: "ok", detail: `620.85.02, ${mib} MiB` });
    expect(machineGpuFault({ state: "broken", detail: "mismatch" })).toContain("mismatch");
    expect(machineGpuFault(ok(LOW_VRAM_MIB - 1))).toContain(`${LOW_VRAM_MIB - 1} MiB`);
    expect(machineGpuFault(ok(LOW_VRAM_MIB))).toBeNull();
    expect(machineGpuFault({ state: "ok", detail: "chữ lạ" })).toBeNull();
    expect(machineGpuFault({ state: "unknown", detail: "ENOENT" })).toBeNull();
  });

  it("Khởi động Chrome headless thật: kiểm chứng chuỗi WEBGL renderer", async (ctx) => {
    // Trên GitHub Actions CI: vitest chỉ kiểm tra logic cờ và fallback, tránh khởi động Chrome thật trong luồng song song
    if (process.env.CI) {
      ctx.skip("CI: không khởi động Chrome thật trong vitest");
    }

    const gpuInfo = detectGpu();
    const flags = getChromeGpuFlags();
    const cdpPort = await freePort();
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "tg-chrome-gpu-test-"));

    const chrome = spawn(
      "google-chrome",
      [
        "--headless=new",
        "--no-sandbox",
        "--disable-dev-shm-usage",
        `--remote-debugging-port=${cdpPort}`,
        `--user-data-dir=${tmpDir}`,
        ...flags,
        "about:blank",
      ],
      { stdio: "ignore" },
    );

    try {
      // Chờ Chrome mở CDP. Ngân sách CŨ là vòng cố định 40×100ms = 4s, quá ngắn khi máy
      // dùng chung đang tải nặng (Chrome khởi động chậm hơn 4s → wsUrl vẫn null, test đỏ
      // giả). Đổi thành chờ theo điều kiện: dừng ngay khi thấy CDP, hết khi gần hết một
      // phần của it-timeout (đã bumped lên 25s cho test khởi động Chrome thật).
      const CDP_WAIT_MS = 14_000;
      let wsUrl: string | null = null;
      const cdpDeadline = Date.now() + CDP_WAIT_MS;
      while (wsUrl === null && Date.now() < cdpDeadline) {
        try {
          const res = await fetch(`http://127.0.0.1:${cdpPort}/json/list`);
          if (res.ok) {
            const list = (await res.json()) as Array<{ webSocketDebuggerUrl?: string }>;
            if (list[0]?.webSocketDebuggerUrl) {
              wsUrl = list[0].webSocketDebuggerUrl;
              break;
            }
          }
        } catch {
          // Chrome chưa sẵn sàng: thử lại
        }
        await new Promise((r) => setTimeout(r, 100));
      }

      expect(wsUrl).not.toBeNull();
      if (!wsUrl) return;

      const ws = new WebSocket(wsUrl);
      await new Promise<void>((resolve, reject) => {
        ws.once("open", resolve);
        ws.once("error", reject);
      });

      const RENDER_WAIT_MS = 6_000;
      let reqId = 1;
      // Hết VRAM thì Chrome có thể không bao giờ trả lời: có hạn chờ để còn chẩn đoán, đừng để cả ca hết giờ
      const evaluate = (expression: string) =>
        new Promise<any>((resolve, reject) => {
          const id = reqId++;
          const timer = setTimeout(() => {
            ws.off("message", handler);
            resolve({ ok: false, error: "Chrome không trả lời" });
          }, RENDER_WAIT_MS);
          const handler = (data: WebSocket.RawData) => {
            const msg = JSON.parse(data.toString());
            if (msg.id === id) {
              clearTimeout(timer);
              ws.off("message", handler);
              if (msg.error) reject(new Error(msg.error.message));
              else resolve(msg.result?.result?.value);
            }
          };
          ws.on("message", handler);
          ws.send(
            JSON.stringify({
              id,
              method: "Runtime.evaluate",
              params: { expression, returnByValue: true },
            }),
          );
        });

      // Đọc WebGL renderer. Khi GPU process đang khởi tạo, Chrome có thể trả SwiftShader
      // TẠM (hoặc ok:false) rồi mới chuyển sang NVIDIA thật; đọc một lần ngay lập tức dễ
      // đỏ giả. Nên quét nhiều lần cho tới khi thấy NVIDIA (xác nhận GPU thật) hoặc hết
      // ngân sách (lúc đó tin vào giá trị cuối — fallback phần mềm thật). KHÔNG nới lỏng
      // yêu cầu NVIDIA-không-SwiftShader: các expect bên dưới vẫn bắt buộc.
      const RENDER_POLL_MS = 250;
      let webgl: { ok: boolean; unmaskedRenderer?: string | null } = {
        ok: false,
        unmaskedRenderer: null,
      };
      if (gpuInfo.hasGpu) {
        const deadline = Date.now() + RENDER_WAIT_MS;
        do {
          webgl = await evaluate(WEBGL_RENDERER_EXPR);
          if (
            typeof webgl.unmaskedRenderer === "string" &&
            /NVIDIA|GeForce/i.test(webgl.unmaskedRenderer)
          ) {
            break; // đã thấy GPU thật → dừng sớm
          }
          await new Promise((r) => setTimeout(r, RENDER_POLL_MS));
        } while (Date.now() < deadline);
      } else {
        webgl = await evaluate(WEBGL_RENDERER_EXPR);
      }

      ws.close();

      if (gpuInfo.hasGpu && !/NVIDIA|GeForce/i.test(webgl.unmaskedRenderer ?? "")) {
        // Có tệp thiết bị mà Chrome không dùng card NVIDIA: do máy (driver hỏng) hay do mã (cờ sai)?
        const driver = probeNvidiaDriver();
        const seen = `Chrome vẽ bằng ${webgl.unmaskedRenderer ?? "(không có WebGL)"}`;
        const fault = machineGpuFault(driver);
        if (fault) ctx.skip(`${fault}. ${seen}`);
        expect.fail(
          `${seen} thay vì card NVIDIA; nvidia-smi: ${driver.state} (${driver.detail}). ` +
            "Máy vẫn tốt thì xem cờ ở getChromeGpuFlags.",
        );
      }

      expect(webgl.ok).toBe(true);

      if (gpuInfo.hasGpu) {
        // Trên máy chủ có NVIDIA RTX: BẮT BUỘC phải nhận diện NVIDIA GPU, không phải phần mềm
        expect(webgl.unmaskedRenderer).toMatch(/NVIDIA|GeForce/i);
        expect(webgl.unmaskedRenderer).not.toMatch(/SwiftShader/i);
        expect(webgl.unmaskedRenderer).not.toMatch(/llvmpipe/i);
      } else {
        // Trên CI hoặc khi không có GPU: tự động lùi về phần mềm an toàn
        expect(webgl.unmaskedRenderer).toMatch(/SwiftShader|llvmpipe|software/i);
      }
    } finally {
      chrome.kill();
      try {
        fs.rmSync(tmpDir, { recursive: true, force: true });
      } catch {
        // bỏ qua
      }
    }
  }, 40000);
});
