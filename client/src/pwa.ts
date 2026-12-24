// Quản lý PWA (Progressive Web App): kiểm tra cập nhật an toàn và xử lý ngoại tuyến.
// Không bao giờ tự động tải lại khi người chơi đang trong PK, bí cảnh, hoặc đang giao chiến.

export interface PwaGameState {
  /** Có đang trong trận PK thách đấu hay không */
  inDuel?: boolean;
  /** Có đang trong bí cảnh hay không */
  inDungeon?: boolean;
  /** Bản đồ hiện tại có phải bản đồ bí cảnh hay không */
  isDungeonMap?: boolean;
  /** Có đang ở Hoàng Tuyền / Tam Sinh Thạch hay không */
  inLimbo?: boolean;
  /** Có đang gục ngã (chết / chờ hồi sinh / chờ đưa ra) hay không */
  isDead?: boolean;
  /** Có đang chuyển map qua cổng truyền tống hay không */
  isTravelling?: boolean;
  /** Có đang trong giao tranh (vừa tấn công hoặc bị trừ máu gần đây) hay không */
  inCombat?: boolean;
}

/**
 * Kiểm tra xem client có đang chạy ở chế độ native đóng gói (Capacitor/Android) hay không.
 * Bản native KHÔNG đăng ký Service Worker và không dùng cơ chế cập nhật của PWA.
 */
export function isNativeApp(
  env: Record<string, unknown> = typeof import.meta !== "undefined" && import.meta.env
    ? (import.meta.env as unknown as Record<string, unknown>)
    : {},
): boolean {
  const val = env?.VITE_NATIVE;
  return val === "1" || val === true || val === "true";
}

/**
 * Kiểm tra xem client có thể tự động tải lại an toàn để cập nhật bản mới hay không.
 * Trả về false nếu người chơi đang ở trong tình huống căng thẳng không thể bị ngắt quãng.
 */
export function canReloadSafely(state: PwaGameState): boolean {
  if (state.inDuel) return false;
  if (state.inDungeon || state.isDungeonMap) return false;
  if (state.inLimbo) return false;
  if (state.isDead) return false;
  if (state.isTravelling) return false;
  if (state.inCombat) return false;
  return true;
}

/** Hạn chờ service worker trả lời `HAS_ASSETS`; quá hạn (SW cũ không biết tin này) thì coi như bản khác. */
export const HAS_ASSETS_TIMEOUT_MS = 3000;

/** Đường dẫn các tệp JS / CSS có hash mà tài liệu đang chạy nạp (`/assets/...`, cùng nguồn). */
export function pageAssetPaths(doc: Pick<Document, "querySelectorAll">, origin: string): string[] {
  const nodes = doc.querySelectorAll(
    'script[src], link[rel="stylesheet"][href], link[rel="modulepreload"][href]',
  );
  const paths = new Set<string>();
  for (const el of Array.from(nodes)) {
    const url = new URL(el.getAttribute("src") ?? el.getAttribute("href") ?? "", origin);
    if (url.origin === origin && url.pathname.startsWith("/assets/")) paths.add(url.pathname);
  }
  return [...paths];
}

/**
 * Trang đang chạy có đúng là bản của `worker` không (#2719): mọi tệp trang đã nạp đều nằm trong precache của nó. Chỉ trả `true` khi worker
 * khẳng định; lỗi, quá hạn hoặc worker đời cũ đều là `false` (đường cập nhật cũ: tải lại), nên không ai bị kẹt ở gói cũ.
 */
function workerHasPageAssets(worker: ServiceWorker): Promise<boolean> {
  return new Promise((resolve) => {
    try {
      const urls = pageAssetPaths(document, window.location.origin);
      const channel = new MessageChannel();
      const done = (ok: boolean) => {
        clearTimeout(timer);
        channel.port1.close();
        resolve(ok);
      };
      const timer = setTimeout(() => done(false), HAS_ASSETS_TIMEOUT_MS);
      channel.port1.onmessage = (e) => done(e.data === true);
      worker.postMessage({ type: "HAS_ASSETS", urls }, [channel.port2]);
    } catch {
      resolve(false);
    }
  });
}

export interface PwaManagerOptions {
  getGameState: () => PwaGameState;
  onUpdateReady: (applyUpdate: () => void, isSafe: boolean) => void;
  onOfflineChange?: (online: boolean) => void;
}

/**
 * Đăng ký Service Worker và quản lý chu trình cập nhật an toàn.
 */
export function setupPwa(options: PwaManagerOptions): {
  checkForUpdate: () => Promise<void>;
  applyUpdate: () => void;
} {
  let waitingWorker: ServiceWorker | null = null;
  let updatePending = false;

  const applyUpdate = () => {
    if (waitingWorker) {
      waitingWorker.postMessage({ type: "SKIP_WAITING" });
    }
    if (typeof window !== "undefined") {
      window.location.reload();
    }
  };

  if (typeof window === "undefined" || !("serviceWorker" in navigator)) {
    return { checkForUpdate: async () => {}, applyUpdate };
  }

  // Lắng nghe trạng thái mạng online / offline
  window.addEventListener("online", () => options.onOfflineChange?.(true));
  window.addEventListener("offline", () => options.onOfflineChange?.(false));

  // Khi có controller mới sau khi cập nhật (chỉ reload khi trước đó đã có controller cũ)
  const hadController = Boolean(navigator.serviceWorker.controller);
  let refreshing = false;
  navigator.serviceWorker.addEventListener("controllerchange", async () => {
    if (!hadController) return;
    const controller = navigator.serviceWorker.controller;
    if (controller && (await workerHasPageAssets(controller))) return;
    if (refreshing) return;
    refreshing = true;
    window.location.reload();
  });

  // Worker mới đã cài xong: trang đã chạy đúng bản đó (tải lần đầu sau deploy, #2719) thì chỉ kích hoạt ngầm, không báo và không tải lại
  const onWaitingWorker = async (worker: ServiceWorker) => {
    if (await workerHasPageAssets(worker)) {
      worker.postMessage({ type: "SKIP_WAITING" });
      return;
    }
    waitingWorker = worker;
    updatePending = true;
    options.onUpdateReady(applyUpdate, canReloadSafely(options.getGameState()));
  };

  window.addEventListener("load", async () => {
    try {
      const reg = await navigator.serviceWorker.register("/sw.js");

      // Đã có worker đang chờ kích hoạt
      if (reg.waiting) {
        await onWaitingWorker(reg.waiting);
      }

      reg.addEventListener("updatefound", () => {
        const newWorker = reg.installing;
        if (!newWorker) return;

        newWorker.addEventListener("statechange", () => {
          if (newWorker.state === "installed" && navigator.serviceWorker.controller) {
            void onWaitingWorker(newWorker);
          }
        });
      });
    } catch {
      // Bỏ qua lỗi đăng ký service worker ở môi trường dev hoặc test
    }
  });

  const checkForUpdate = async () => {
    try {
      const reg = await navigator.serviceWorker.getRegistration();
      if (reg) {
        await reg.update();
        if (updatePending && waitingWorker) {
          const safe = canReloadSafely(options.getGameState());
          options.onUpdateReady(applyUpdate, safe);
        }
      }
    } catch {
      // Bỏ qua lỗi cập nhật nếu không có kết nối mạng
    }
  };

  return { checkForUpdate, applyUpdate };
}
