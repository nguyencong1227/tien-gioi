import { fileURLToPath } from "node:url";
import type { Plugin } from "vite";

/**
 * Dựng bản Phaser chọn lọc (`phaser-entry.js`, #2807) ở `vite build`. Mã nguồn Phaser chọn phân hệ bằng `typeof CỜ` (webpack của Phaser thay NGUYÊN biểu thức `typeof CỜ` bằng true / false);
 * `define` của Vite không thay được biểu thức `typeof`, nên plugin này làm việc đó. Sót một chỗ thì `typeof X` là chuỗi "undefined" (luôn đúng): build ĐỎ.
 */
export const PHASER_ENTRY = fileURLToPath(new URL("./phaser-entry.js", import.meta.url));

export const PHASER_FLAGS: Readonly<Record<string, boolean>> = {
  CANVAS_RENDERER: true,
  WEBGL_RENDERER: true,
  WEBGL_DEBUG: false,
  FEATURE_SOUND: false, // game dùng bộ âm thanh riêng (`src/audio.ts`), không dùng của Phaser (#3030)
  PLUGIN_CAMERA3D: false,
  PLUGIN_FBINSTANT: false,
};

const FLAG_RE = new RegExp(`typeof (${Object.keys(PHASER_FLAGS).join("|")})\\b`, "g");

export function replacePhaserFlags(code: string): string {
  return code.replace(FLAG_RE, (_, name: string) => String(PHASER_FLAGS[name]));
}

export function phaserSlim(): Plugin {
  return {
    name: "tien-gioi:phaser-slim",
    apply: "build",
    enforce: "pre",
    transform(code, id) {
      if (!id.replace(/\\/g, "/").includes("/node_modules/phaser/src/")) return null;
      const out = replacePhaserFlags(code);
      return out === code ? null : { code: out, map: null };
    },
    generateBundle(_options, bundle) {
      for (const [name, item] of Object.entries(bundle)) {
        if (item.type !== "chunk") continue;
        const left = item.code.match(FLAG_RE);
        if (left) this.error(`phaser-slim: còn \`${left[0]}\` chưa thay trong ${name}`);
      }
    },
  };
}
