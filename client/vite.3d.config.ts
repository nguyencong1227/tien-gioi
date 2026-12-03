import { fileURLToPath } from "node:url";
import { defineConfig, loadEnv } from "vite";

/**
 * Build RIÊNG của bản thử 3D (QUYET_DINH_M3 mục 78, `docs/THIET_KE_3D_BAN_THU.md` mục 2): chỉ trang `3d.html`, ra `client/dist-3d/`. KHÔNG đụng `client/dist`
 * (bản 2D, ảnh Docker, PWA, APK) và không chép `public/` (ảnh / âm của bản 2D không thuộc bản thử: mọi hình 3D dựng bằng code).
 * Cổng dev lấy `CLIENT_PORT` trong `.env.local` như bản 2D (đừng chạy hai bản cùng lúc trên một cổng).
 */
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, "..", "");
  const clientPort = Number(env.CLIENT_PORT || 5173);
  return {
    envDir: "..",
    publicDir: false,
    server: { port: clientPort, strictPort: true, open: false },
    preview: { port: clientPort, strictPort: true },
    build: {
      outDir: "dist-3d",
      emptyOutDir: true,
      rollupOptions: { input: fileURLToPath(new URL("./3d.html", import.meta.url)) },
    },
  };
});
