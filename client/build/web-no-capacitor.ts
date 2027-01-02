import type { Plugin } from "vite";

/**
 * Bản WEB không kèm `@capacitor/app` (và `@capacitor/core` nó kéo theo): `main.ts` chỉ nạp nó khi `isNativeApp()`, tức bản dựng APK (`--mode native` / `VITE_NATIVE=1`), nên ở web là mã không bao giờ chạy
 * mà vẫn tính vào tổng gói. Bản APK KHÔNG qua plugin này (phím Back và vòng đời ứng dụng cần nó).
 */
const STUB_ID = "\0tg-web-no-capacitor";

export const CAPACITOR_STUB_CODE = `throw new Error("@capacitor/app không có trong bản web: dựng APK bằng --mode native.");
export const App = null;
`;

export function webNoCapacitor(native: boolean): Plugin {
  return {
    name: "tg-web-no-capacitor",
    apply: "build",
    enforce: "pre",
    resolveId(id) {
      return !native && id === "@capacitor/app" ? STUB_ID : null;
    },
    load(id) {
      return id === STUB_ID ? CAPACITOR_STUB_CODE : null;
    },
  };
}
