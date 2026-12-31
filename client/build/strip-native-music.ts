import { existsSync, rmSync } from "node:fs";
import path from "node:path";
import type { Plugin } from "vite";

/** Thư mục con trong `dist/` bị loại khỏi bản dựng native (APK): nhạc tải từ máy chủ (#3201). */
export const NATIVE_STRIPPED_DIRS = ["packs/nhac"] as const;

/** Xác định đây có phải bản dựng native (APK) cần loại `packs/nhac` hay không. */
export function isNativeBuild(mode: string, viteNative?: string): boolean {
  return mode === "native" || viteNative === "1" || viteNative === "true";
}

/**
 * Xoá các thư mục không đóng gói vào APK (`packs/nhac`, ~35 MB) khỏi `outDir` sau khi Vite chép `public/`.
 * Trả về danh sách đường dẫn tương đối đã xoá; ném lỗi nếu đường dẫn lệch khỏi `outDir` hoặc xoá thất bại.
 */
export function removeNativeStrippedDirs(outDir: string): string[] {
  const removed: string[] = [];
  const root = path.resolve(outDir);
  for (const rel of NATIVE_STRIPPED_DIRS) {
    const target = path.resolve(root, rel);
    if (!target.startsWith(root + path.sep)) {
      throw new Error(`strip-native-music: đường dẫn không hợp lệ '${rel}'`);
    }
    if (existsSync(target)) {
      rmSync(target, { recursive: true, force: true });
      if (existsSync(target)) {
        throw new Error(`strip-native-music: không xoá được '${rel}' trong ${root}`);
      }
      removed.push(rel);
    }
  }
  return removed;
}

/**
 * Plugin Vite cho bản dựng native (`vite build --mode native`, #3201):
 * loại `packs/nhac` khỏi `outDir` sau khi Vite ghi xong bundle và chép `public/`,
 * để `cap sync android` không đóng gói ~35 MB nhạc vào APK. Bản web (`mode === "production"`) giữ nguyên để máy chủ phục vụ `/packs/nhac/*`.
 */
export function stripNativeMusic(enabled: boolean): Plugin {
  let rootDir = process.cwd();
  let outDir = "dist";
  return {
    name: "tien-gioi:strip-native-music",
    apply: "build",
    configResolved(cfg) {
      rootDir = cfg.root;
      outDir = cfg.build.outDir;
    },
    closeBundle() {
      if (!enabled) return;
      removeNativeStrippedDirs(path.resolve(rootDir, outDir));
    },
  };
}
