// Canh (#2625, tiếp #2621 / #2622): MỌI kịch bản `client/scripts/*.mjs` dựng Chrome phải đi qua `launchChrome` của `chrome-launch.mjs`.
// Lý do: dọn theo `exit` / tín hiệu (SIGINT / SIGTERM / SIGHUP) chỉ có ở `launchChrome`; kịch bản tự `spawn("google-chrome")` để Chrome mồ côi mỗi khi node chết giữa chừng
// (máy chung, RAM giới hạn: mục 92), và phải chép vòng chờ CDP + thử lại + dọn hồ sơ ở từng tệp. Khuôn: `server/scripts/e2e-cdp-wait.test.ts` (phía `server/scripts/e2e-*.ts`).
import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

const here = path.dirname(fileURLToPath(import.meta.url));

/** Tệp DUY NHẤT được tự khởi chạy Chrome: nơi định nghĩa `launchChrome`. */
export const LAUNCHER_FILE = "chrome-launch.mjs";

/** Mở cổng gỡ lỗi CDP = tự dựng Chrome (kể cả khi gọi bằng biến thay vì tên tệp). */
const CDP_FLAG = /--remote-debugging-port/;
/** Gọi tiến trình con với tệp thực thi là Chrome / Chromium (tên chữ hoặc `CHROME_BIN`), một dòng hay nhiều dòng. */
const CHROME_SPAWN =
  /\b(?:spawn|spawnSync|execFile|execFileSync|exec|execSync)\s*\(\s*(?:["'`](?:google-chrome(?:-stable)?|chromium(?:-browser)?|chrome)\b|[\w.]*CHROME_BIN\b)/;

/** Lý do tệp (nội dung `src`) bị coi là tự dựng Chrome; rỗng = đạt. */
export function directChromeLaunch(src: string): string[] {
  const out: string[] = [];
  if (CHROME_SPAWN.test(src)) out.push("gọi spawn / exec thẳng tới Chrome");
  if (CDP_FLAG.test(src)) out.push("tự mở cổng CDP (--remote-debugging-port)");
  return out;
}

describe("client/scripts: dựng Chrome chỉ qua launchChrome (#2625)", () => {
  describe("bộ nhận diện", () => {
    it("bắt spawn thẳng tới google-chrome, một dòng và nhiều dòng", () => {
      expect(directChromeLaunch(`const c = spawn("google-chrome", ["--headless=new"]);`)).toContain(
        "gọi spawn / exec thẳng tới Chrome",
      );
      expect(
        directChromeLaunch(
          `const chrome = spawn(\n    "google-chrome",\n    [ "--no-sandbox" ],\n  );`,
        ),
      ).toContain("gọi spawn / exec thẳng tới Chrome");
      expect(directChromeLaunch("const c = spawn(`chromium`, args);").length).toBeGreaterThan(0);
    });

    it("bắt spawn bằng CHROME_BIN và cờ mở cổng CDP dù tên tệp thực thi nằm trong biến", () => {
      expect(
        directChromeLaunch(`const p = spawn(process.env.CHROME_BIN || "x", a);`).length,
      ).toBeGreaterThan(0);
      expect(directChromeLaunch(`const a = [\`--remote-debugging-port=\${port}\`];`)).toContain(
        "tự mở cổng CDP (--remote-debugging-port)",
      );
    });

    it("không bắt oan: launchChrome, spawn tiến trình khác (vite, node), từ 'chrome' trong chữ thường", () => {
      expect(directChromeLaunch(`const l = await launchChrome({ name: "x" });`)).toEqual([]);
      expect(directChromeLaunch(`const child = spawn(process.execPath, ["vite"]);`)).toEqual([]);
      expect(directChromeLaunch(`const child = spawn("npx", ["vite", "--port", "1"]);`)).toEqual(
        [],
      );
      expect(directChromeLaunch(`await spawn("a1", "thien_lang_vuong", 80); // sinh quái`)).toEqual(
        [],
      );
      expect(directChromeLaunch(`// Chrome mở cổng; chrome.kill()`)).toEqual([]);
    });
  });

  const files = readdirSync(here)
    .filter((f) => f.endsWith(".mjs") && f !== LAUNCHER_FILE)
    .sort();

  it("quét đủ các kịch bản (sổ không rỗng, không lọt tệp nào vì lỗi đọc thư mục)", () => {
    expect(files.length).toBeGreaterThanOrEqual(60);
    expect(files).toContain("check-inv-select.mjs");
    expect(files).toContain("measure-mobile-perf.mjs");
    expect(files).toContain("snap-touch.mjs");
  });

  it(`${LAUNCHER_FILE} là nơi duy nhất tự khởi chạy Chrome (còn cờ CDP và spawn Chrome ở đó)`, () => {
    const src = readFileSync(path.join(here, LAUNCHER_FILE), "utf8");
    expect(CDP_FLAG.test(src)).toBe(true);
    expect(/\bspawn\s*\(\s*bin\b/.test(src)).toBe(true);
  });

  for (const f of files) {
    it(`${f}: không tự spawn Chrome / mở cổng CDP; dựng Chrome qua launchChrome`, () => {
      const src = readFileSync(path.join(here, f), "utf8");
      expect(
        directChromeLaunch(src),
        `${f} phải dùng launchChrome của ./chrome-launch.mjs`,
      ).toEqual([]);
    });
  }
});
