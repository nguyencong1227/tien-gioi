import { existsSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { defineConfig, loadEnv } from "vite";
import { colyseusDecodeOnly } from "./build/colyseus-decode-only";
import { colyseusNoH3 } from "./build/colyseus-no-h3";
import { compactMapTiles } from "./build/compact-map-tiles";
import { PHASER_ENTRY, phaserSlim } from "./build/phaser-slim";
import { isNativeBuild, stripNativeMusic } from "./build/strip-native-music";
import { stripServerFields } from "./build/strip-server-fields";
import { stripServerText } from "./build/strip-server-text";
import { webNoCapacitor } from "./build/web-no-capacitor";

/**
 * Bản ESM của một gói trong `node_modules` gốc (đường dẫn TUYỆT ĐỐI, vì `exports` của gói cấm nhập sâu kiểu `gói/build/esm/...`). Thiếu tệp (nâng phiên bản đổi cấu trúc thư mục) thì DỪNG build với
 * lời nhắn rõ chứ không im lặng quay về bản UMD / CJS nặng hơn.
 */
export function esmEntry(rel: string): string {
  const file = fileURLToPath(new URL(`../node_modules/${rel}`, import.meta.url));
  if (!existsSync(file)) {
    throw new Error(
      `vite.config.ts: không thấy ${rel} (bản ESM của gói). Nâng phiên bản Colyseus đổi thư mục? Sửa \`esmEntry\` hoặc bỏ alias ESM (gói tải tăng ~8 KiB gzip, #1702).`,
    );
  }
  return file;
}

/**
 * Chunk `ground-core` PHẢI không import gì từ gói chính (luồng nền không có `window` / Phaser): chỉ gồm các tệp vẽ thuần dưới đây. `ground-mirror` để riêng vì `ngoai-bien` cũng dùng.
 */
export function groundCoreChunk(id: string): string | undefined {
  const m = /\/gfx\/ground\/ground-(worker|chunk|paint|waves|tile|mirror)\.ts$/.exec(id);
  if (!m) return undefined;
  return m[1] === "mirror" ? "ground-mirror" : "ground-core";
}

// Cổng đọc từ .env.local ở gốc repo, để 2 dev chạy song song trên cùng một máy
// mà không đụng cổng nhau (xem docs/LAM_CHUNG_MAY.md).
export default defineConfig(({ command, mode }) => {
  const rootEnv = loadEnv(mode, "..", "");
  const clientEnv = loadEnv(mode, ".", "");
  const env = { ...rootEnv, ...clientEnv };
  // Mặc định mẫu của Dev A; KHÔNG dùng 2567 (cổng của bản chạy thật: client dev không được trỏ vào đó)
  const serverPort = env.PORT || "2597";
  const clientPort = Number(env.CLIENT_PORT || 5173);
  // Số phiên bản hiện ở Cài đặt (Giới thiệu và ghi công): lấy từ package.json gốc, cùng nguồn với `release-consistency.test.ts`
  const appVersion = (
    JSON.parse(readFileSync(new URL("../package.json", import.meta.url), "utf-8")) as {
      version: string;
    }
  ).version;
  const proxy = {
    "/api": { target: `http://localhost:${serverPort}` },
    "/health": { target: `http://localhost:${serverPort}` },
    // Gói tài nguyên riêng (mục 63): máy chủ của dev phục vụ `ASSETS_PRIVATE_DIR`; không đặt biến thì máy chủ trả manifest rỗng / 404 và client dùng hình thay thế
    "/assets-private": { target: `http://localhost:${serverPort}` },
  };
  return {
    envDir: "..",
    // Lời thoại chỉ máy chủ dùng (`talk` / `dialog`) không vào gói client (#1658, -15,77 KiB gzip); chỉ `vite build`, xem `build/strip-server-text.ts`
    plugins: [
      stripServerText(),
      // `H3Transport` của colyseus.js (WebTransport) không có đường tới được: -0,67 KiB gzip (#1702); chỉ `vite build`, xem `build/colyseus-no-h3.ts`
      colyseusNoH3(),
      // Bộ mã hoá và in gỡ lỗi của `@colyseus/schema`: client chỉ giải mã, xem `build/colyseus-decode-only.ts`
      colyseusDecodeOnly(),
      // `@capacitor/app` chỉ bản APK dùng, xem `build/web-no-capacitor.ts`
      webNoCapacitor(isNativeBuild(mode, env.VITE_NATIVE)),
      // Trường chỉ máy chủ dùng của `MONSTERS` / `BOSSES` (hồi chiêu, số sát thương, tầm phát hiện, bộ chiêu trùm) không vào gói client (#1702 lát 2/4); xem `build/strip-server-fields.ts`
      stripServerFields(),
      // Cờ `typeof` của bản Phaser chọn lọc (#2807), xem `build/phaser-slim.ts`
      phaserSlim(),
      // Lớp ô của bản đồ thành chuỗi chữ số: chunk `map-files` -5 KiB gzip, xem `build/compact-map-tiles.ts`
      compactMapTiles(),
      // Bản native (APK) không đóng gói `packs/nhac` (~35 MB), nhạc tải từ máy chủ (#3201); bản web giữ nguyên
      stripNativeMusic(isNativeBuild(mode, env.VITE_NATIVE)),
    ],
    server: { port: clientPort, strictPort: true, proxy },
    preview: { port: clientPort, strictPort: true, proxy },
    define: {
      __SERVER_PORT__: JSON.stringify(serverPort),
      __APP_VERSION__: JSON.stringify(appVersion),
      ...(clientEnv.VITE_NATIVE !== undefined
        ? {
            "import.meta.env.VITE_NATIVE": JSON.stringify(clientEnv.VITE_NATIVE),
          }
        : {}),
      ...(clientEnv.VITE_SERVER_URL !== undefined
        ? {
            "import.meta.env.VITE_SERVER_URL": JSON.stringify(clientEnv.VITE_SERVER_URL),
          }
        : {}),
    },
    // Cỡ gói: mọi lệnh `vite build` (kể cả `--mode native` cho APK, #3201) dựng Phaser CHỌN LỌC từ `phaser/src` (`build/phaser-entry.js`, #2807: bỏ Arcade Physics và phân hệ không dùng, chunk Phaser ~285 -> ~238 KiB gzip)
    // và Colyseus ESM (khớp `colyseusNoH3` vốn `apply: "build"`); dev (`serve`) và test vẫn dùng Phaser / Colyseus mặc định. Xem docs/THIET_KE_GIAO_DIEN_DO_HOA.md mục 10.6.
    resolve:
      command === "build"
        ? {
            alias: [
              { find: /^phaser$/, replacement: PHASER_ENTRY },
              // Colyseus: `exports` của `@colyseus/schema` / `colyseus.js` đặt điều kiện "browser" TRƯỚC "import", nên Vite lấy bản UMD / CJS (không tree-shake được, kéo cả phần MÃ HOÁ chỉ máy chủ dùng);
              // trỏ thẳng bản ESM thì Rollup gỡ phần client không dùng: đo 30/11/2026 khởi động 201,63 -> 193,63 KiB, tổng mã 543,54 -> 535,54 KiB gzip (#1702). Chỉ `vite build`; dev / test không đổi.
              {
                find: /^@colyseus\/schema$/,
                replacement: esmEntry("@colyseus/schema/build/esm/index.mjs"),
              },
              { find: /^colyseus\.js$/, replacement: esmEntry("colyseus.js/build/esm/index.mjs") },
            ],
          }
        : {},
    // Nén bằng terser thay cho esbuild (mặc định của Vite): cùng mã mà gói nhỏ hơn ~3,5 % (tổng JS gzip ~538 -> ~520 KiB; Phaser 296 -> 285 KB vì terser nén lại bản `.min.js` tốt hơn esbuild).
    // Build chậm hơn ~7 giây (2,4 -> 9,4 giây); chỉ lúc `vite build`, dev không đổi. Xem docs/THIET_KE_GIAO_DIEN_DO_HOA.md mục 10.7.
    build: {
      chunkSizeWarningLimit: 2000,
      // `phaser-entry.js` viết bằng `require` và nằm ngoài node_modules
      commonjsOptions: { include: [/node_modules/, /phaser-entry/] },
      // Mã vẽ nền thành MỘT chunk mà luồng chính import và luồng nền mở thẳng (`ground-worker.ts`); trước đây bị đóng gói hai lần
      rollupOptions: { output: { manualChunks: groundCoreChunk } },
      minify: "terser",
      // `passes: 3` + `ecma: 2020` (#1702, A chốt 30/11): -0,5 KiB tổng JS (đo 549,31 -> 548,8). KHÔNG dùng `pure_getters` / `unsafe_*` (gỡ lần đọc getter có hiệu ứng phụ, rủi ro với Phaser).
      terserOptions: { ecma: 2020, compress: { passes: 3 }, format: { comments: false } },
    },
  };
});
