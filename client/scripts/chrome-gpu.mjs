// Phát hiện GPU NVIDIA RTX và sinh cờ tăng tốc phần cứng cho Chrome headless
// Quyết định của người dùng mục 16 (QUYET_DINH_M3.md)
import childProcess from "node:child_process";
import fs from "node:fs";
import process from "node:process";

/**
 * Kiểm tra xem dịch vụ ComfyUI (tg-comfy) có thực sự đang chạy không.
 * Phòng ngừa lỗi khóa mồ côi (stale lock) làm Chrome headless chạy phần mềm vĩnh viễn (Review PR #499).
 */
export function isComfyRunning() {
  const envLock = process.env.COMFY_LOCK_FILE;
  const comfyLockPath = envLock || "/tmp/tg-comfy.lock";
  const userRuntimeLock = process.env.XDG_RUNTIME_DIR
    ? `${process.env.XDG_RUNTIME_DIR}/tg-comfy.lock`
    : `/run/user/${process.getuid ? process.getuid() : 1000}/tg-comfy.lock`;

  const targetLock = envLock
    ? fs.existsSync(envLock)
      ? envLock
      : null
    : fs.existsSync(userRuntimeLock)
      ? userRuntimeLock
      : fs.existsSync(comfyLockPath)
        ? comfyLockPath
        : null;

  if (!targetLock) return false;

  try {
    const stat = fs.statSync(targetLock);
    const ageMs = Date.now() - stat.mtimeMs;
    // Khóa cũ hơn 31 phút chắc chắn đã hết hạn (RuntimeMaxSec của tg-comfy là 30 phút)
    if (ageMs > 31 * 60 * 1000) {
      return false;
    }

    // Kiểm tra trạng thái đơn vị systemd tạm tg-comfy
    const res = childProcess.spawnSync("systemctl", ["--user", "is-active", "tg-comfy"], {
      encoding: "utf-8",
      timeout: 2000,
      stdio: ["ignore", "pipe", "ignore"],
    });

    if (res.error) {
      // Nếu không có systemctl trong môi trường (ví dụ CI runner / container), tin vào mtime
      return ageMs <= 31 * 60 * 1000;
    }

    // Đơn vị chỉ thực sự hoạt động khi status === 0 và stdout === "active"
    return res.status === 0 && res.stdout.trim() === "active";
  } catch {
    return false;
  }
}

/**
 * Phát hiện GPU NVIDIA khả dụng trên máy chủ.
 * Tự động lùi về phần mềm nếu:
 * - Có cờ ép tắt qua biến môi trường: DISABLE_GPU=1 hoặc FORCE_SWIFTSHADER=1
 * - Chạy trên môi trường CI (CI=true) trừ khi FORCE_GPU=1
 * - Dây chuyền ComfyUI + SDXL đang hoạt động (nhường GPU để tránh xung đột VRAM)
 * - Không tìm thấy thiết bị /dev/nvidia0 hoặc driver Vulkan của NVIDIA
 */
export function detectGpu() {
  if (process.env.DISABLE_GPU === "1" || process.env.FORCE_SWIFTSHADER === "1") {
    return { hasGpu: false, reason: "disabled_by_env" };
  }
  if (process.env.CI && !process.env.FORCE_GPU) {
    return { hasGpu: false, reason: "ci_environment" };
  }

  // Khóa GPU tự động khi dây chuyền ComfyUI + SDXL đang chạy (Mục 16.2 & Kế hoạch đồ họa AI G1)
  if (isComfyRunning()) {
    return { hasGpu: false, reason: "comfy_running" };
  }

  try {
    const hasNvidiaDevice = fs.existsSync("/dev/nvidia0");
    const hasNvidiaVulkan =
      fs.existsSync("/usr/share/vulkan/icd.d/nvidia_icd.json") ||
      fs.existsSync("/etc/vulkan/icd.d/nvidia_icd.json");

    if (hasNvidiaDevice && hasNvidiaVulkan) {
      return {
        hasGpu: true,
        vendor: "nvidia",
        backend: "vulkan",
        reason: "nvidia_rtx_available",
      };
    }
  } catch {
    // An toàn tuyệt đối khi không đọc được hệ thống file
  }

  return { hasGpu: false, reason: "no_nvidia_device" };
}

/**
 * Hỏi `nvidia-smi` xem driver NVIDIA có THẬT SỰ dùng được không. `detectGpu` chỉ nhìn tệp thiết bị và tệp ICD,
 * hai thứ vẫn còn nguyên khi thư viện đã nâng mà nhân chưa nạp lại ("Driver/library version mismatch", tới khi
 * khởi động lại máy): lúc đó Chrome lặng lẽ rơi về card Intel hoặc mất WebGL.
 *
 * - `ok`: driver trả lời bình thường, `detail` là phiên bản và VRAM còn trống.
 * - `broken`: `nvidia-smi` chạy được và tự báo lỗi (mã thoát khác 0): lỗi của máy, không phải của mã.
 * - `unknown`: không có `nvidia-smi` hoặc quá hạn: không kết luận được gì.
 */
export function probeNvidiaDriver() {
  const res = childProcess.spawnSync(
    "nvidia-smi",
    ["--query-gpu=driver_version,memory.free", "--format=csv,noheader"],
    { encoding: "utf-8", timeout: 5000, stdio: ["ignore", "pipe", "pipe"] },
  );
  if (res.error || res.status === null) {
    return { state: "unknown", detail: String(res.error?.message ?? `tín hiệu ${res.signal}`) };
  }
  const detail = `${res.stdout}${res.stderr}`.trim().replace(/\s*\n\s*/g, " | ");
  return { state: res.status === 0 ? "ok" : "broken", detail };
}

/** VRAM trống dưới mức này (MiB) thì coi là card đang bị tiến trình khác chiếm: Chrome có thể mất WebGL hoặc treo (02/01/2027: nhân ghi `NV_ERR_NO_MEMORY`). */
export const LOW_VRAM_MIB = 1024;

/**
 * Chrome KHÔNG vẽ được bằng card NVIDIA: có phải do máy không? Trả lý do (chữ) nếu do máy (driver hỏng, VRAM cạn), `null` nếu máy vẫn tốt hoặc không rõ
 * (lúc đó phải coi là lỗi mã). `driver` là kết quả `probeNvidiaDriver`.
 */
export function machineGpuFault(driver) {
  if (driver.state === "broken")
    return `driver NVIDIA của máy không dùng được, thường phải khởi động lại máy: ${driver.detail}`;
  const free = /,\s*(\d+) MiB/.exec(driver.detail);
  if (driver.state === "ok" && free && Number(free[1]) < LOW_VRAM_MIB)
    return `VRAM gần cạn, tiến trình khác đang chiếm card: còn ${free[1]} MiB`;
  return null;
}

/**
 * Trả về danh sách cờ Chrome headless thích hợp cho GPU hoặc fallback phần mềm (SwiftShader WebGL).
 * Từ Chrome 159 (ảnh runner `20261214.36.1`, #2130), chỉ `--disable-gpu` làm mất WebGL (`getContext("webgl") === null`),
 * nên cần kèm `--enable-unsafe-swiftshader` để giữ WebGL phần mềm khớp hợp đồng `chrome-gpu.test.ts`.
 */
export function getChromeGpuFlags() {
  const gpu = detectGpu();
  if (gpu.hasGpu) {
    return ["--enable-gpu", "--use-gl=angle", "--use-angle=vulkan"];
  }
  return ["--disable-gpu", "--enable-unsafe-swiftshader"];
}

/**
 * Đoạn mã JavaScript chạy trong browser context để trích xuất thông tin WebGL Renderer.
 */
export const WEBGL_RENDERER_EXPR = `(() => {
  try {
    const c = document.createElement("canvas");
    const gl = c.getContext("webgl") || c.getContext("experimental-webgl");
    if (!gl) return { ok: false, error: "NO_WEBGL" };
    const debugInfo = gl.getExtension("WEBGL_debug_renderer_info");
    return {
      ok: true,
      unmaskedVendor: debugInfo ? gl.getParameter(debugInfo.UNMASKED_VENDOR_WEBGL) : null,
      unmaskedRenderer: debugInfo ? gl.getParameter(debugInfo.UNMASKED_RENDERER_WEBGL) : null,
      vendor: gl.getParameter(gl.VENDOR),
      renderer: gl.getParameter(gl.RENDERER)
    };
  } catch (err) {
    return { ok: false, error: String(err) };
  }
})()`;
