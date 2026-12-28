// Kiểm tra cơ chế tự dựng lại `client/dist` cho kịch bản E2E cục bộ (#3385):
// - Unit test cho `inspectClientDist` / `ensureClientDist` (thiếu / cũ theo từng nguồn / mới / bỏ qua *.test.ts).
// - Ca canh mọi kịch bản `e2e*.ts` + `shot-layout.ts` (mẫu `e2e-cdp-wait.test.ts`): bắt buộc gọi `ensureClientDist`, không chép lại đoạn `if (!existsSync(...index.html))`.
import {
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  rmSync,
  utimesSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { afterAll, describe, expect, it } from "vitest";
import { CLIENT_BUILD_INPUTS, ensureClientDist, inspectClientDist } from "./e2e-kit";
import { checkClientDist } from "./e2e-all";

const here = path.dirname(fileURLToPath(import.meta.url));
const tmpRoot = mkdtempSync(path.join(tmpdir(), "tg-e2e-dist-"));
afterAll(() => rmSync(tmpRoot, { recursive: true, force: true }));

/** Khớp dòng import `ensureClientDist` từ `./e2e-kit`. */
export const IMPORT_ENSURE_DIST =
  /import\s*\{[^}]*\bensureClientDist\b[^}]*\}\s*from\s*["']\.\/e2e-kit(?:\.js)?["']/;
/** Khớp lời gọi `ensureClientDist(`. */
export const CALL_ENSURE_DIST = /\bensureClientDist\s*\(/;
/** Đoạn kiểm tra cũ chỉ xem thiếu `index.html` mà không kiểm độ mới so với mã nguồn. */
export const MANUAL_DIST_CHECK = /if\s*\(\s*!existsSync\([^)]*index\.html[^)]*\)\s*\)/;

/** Kiểm tra mã nguồn một kịch bản E2E phải dùng `ensureClientDist` và không giữ đoạn `if (!existsSync(...index.html))` cũ. */
export function checkDistScriptSource(name: string, src: string): void {
  expect(
    IMPORT_ENSURE_DIST.test(src),
    `${name}: bắt buộc phải import ensureClientDist từ ./e2e-kit (#3385)`,
  ).toBe(true);
  expect(
    CALL_ENSURE_DIST.test(src),
    `${name}: đã import ensureClientDist nhưng chưa gọi ensureClientDist(...)`,
  ).toBe(true);
  expect(
    MANUAL_DIST_CHECK.test(src),
    `${name}: vẫn còn đoạn \`if (!existsSync(...index.html))\` cũ — hãy dùng ensureClientDist (#3385)`,
  ).toBe(false);
}

/** Chỉ hai tệp thư viện hỗ trợ không phục vụ `client/dist` và không tự chạy E2E. */
export const EXCLUDED_DIST_FILES = new Map<string, string>([
  ["e2e-chrome.ts", "helper khởi chạy Chrome CDP, không phục vụ client/dist"],
  ["e2e-kit.ts", "nơi định nghĩa ensureClientDist, không tự gọi chính nó"],
]);

function writeTimed(root: string, rel: string, content: string, epochSec: number): string {
  const full = path.join(root, rel);
  mkdirSync(path.dirname(full), { recursive: true });
  writeFileSync(full, content);
  utimesSync(full, epochSec, epochSec);
  return full;
}

function makeFixture(name: string, opts: { distSec?: number; srcSec?: number } = {}): string {
  const root = path.join(tmpRoot, name);
  const srcSec = opts.srcSec ?? 1_700_000_000;
  writeTimed(root, "client/src/main.ts", "export const v = 1;\n", srcSec);
  writeTimed(root, "client/public/sw.js", "// sw\n", srcSec);
  writeTimed(root, "client/build/phaser-slim.ts", "export {};\n", srcSec);
  writeTimed(root, "client/index.html", "<!doctype html>\n", srcSec);
  writeTimed(root, "client/vite.config.ts", "export default {};\n", srcSec);
  writeTimed(root, "shared/src/game.ts", "export const X = 1;\n", srcSec);
  writeTimed(root, "shared/maps/lac_ha.logic.json", "{}\n", srcSec);
  if (opts.distSec !== undefined) {
    writeTimed(root, "client/dist/index.html", "<!doctype html><!-- dist -->\n", opts.distSec);
  }
  return root;
}

describe("ensureClientDist / inspectClientDist (#3385)", () => {
  it("CLIENT_BUILD_INPUTS phủ đủ mọi đầu vào nguồn client và shared", () => {
    for (const req of [
      "client/src",
      "client/public",
      "client/build",
      "client/index.html",
      "client/vite.config.ts",
      "shared/src",
    ]) {
      expect(CLIENT_BUILD_INPUTS).toContain(req);
    }
  });

  it("thiếu client/dist/index.html -> báo missing và dựng lại đúng 1 lần", () => {
    const root = makeFixture("missing");
    const status = inspectClientDist(root);
    expect(status.exists).toBe(false);
    expect(status.stale).toBe(true);
    expect(status.reason).toBe("missing");

    const built: string[] = [];
    const logs: string[] = [];
    const res = ensureClientDist(root, {
      build: (cwd) => built.push(cwd),
      log: (m) => logs.push(m),
    });
    expect(res.rebuilt).toBe(true);
    expect(built).toEqual([root]);
    expect(logs.join("\n")).toContain("chưa có");
  });

  it("client/dist mới hơn (hoặc bằng mtime) mọi tệp nguồn (mô phỏng CI vừa build xong) -> KHÔNG dựng lại thừa", () => {
    for (const [tag, distSec] of [
      ["newer", 1_700_000_060],
      ["same-sec", 1_700_000_000],
    ] as const) {
      const root = makeFixture(`fresh-${tag}`, { srcSec: 1_700_000_000, distSec });
      const status = inspectClientDist(root);
      expect(status.exists, tag).toBe(true);
      expect(status.stale, tag).toBe(false);
      expect(status.reason, tag).toBeNull();

      let builds = 0;
      const logs: string[] = [];
      const res = ensureClientDist(root, {
        build: () => void builds++,
        log: (m) => logs.push(m),
      });
      expect(res.rebuilt, tag).toBe(false);
      expect(builds, tag).toBe(0);
      expect(logs, tag).toEqual([]);
    }
  });

  it.each([
    "client/src/scenes/WorldScene.ts",
    "client/public/packs/manifest.json",
    "client/build/strip-server-text.ts",
    "client/index.html",
    "client/vite.config.ts",
    "shared/src/skills.ts",
    "shared/maps/lac_ha.logic.json",
  ])("chỉ sửa tệp nguồn %s mới hơn dist -> báo stale đúng đường dẫn và tự dựng lại", (rel) => {
    const slug = rel.replace(/[^a-z0-9]+/gi, "-");
    const root = makeFixture(`stale-${slug}`, { srcSec: 1_700_000_000, distSec: 1_700_000_050 });
    writeTimed(root, rel, "// updated\n", 1_700_000_100);

    const status = inspectClientDist(root);
    expect(status.exists).toBe(true);
    expect(status.stale).toBe(true);
    expect(status.reason).toBe("stale");
    expect(status.latestSourcePath).toBe(rel);

    const logs: string[] = [];
    let builds = 0;
    const res = ensureClientDist(root, {
      build: (cwd) => {
        builds++;
        // giả build thật cập nhật mtime client/dist/index.html mới hơn nguồn
        writeTimed(
          cwd,
          "client/dist/index.html",
          "<!doctype html><!-- rebuilt -->\n",
          1_700_000_200,
        );
      },
      log: (m) => logs.push(m),
    });
    expect(res.rebuilt).toBe(true);
    expect(builds).toBe(1);
    expect(logs.join("\n")).toContain(rel);

    // Gọi lại lần 2 ngay sau build: không dựng lại thừa (như các kịch bản sau trong e2e:all)
    const second = ensureClientDist(root, {
      build: () => void builds++,
      log: () => {},
    });
    expect(second.rebuilt).toBe(false);
    expect(builds).toBe(1);
  });

  it("chỉ sửa tệp *.test.ts hoặc tệp ẩn không vào gói -> KHÔNG kích hoạt build lại thừa", () => {
    const root = makeFixture("ignore-tests", { srcSec: 1_700_000_000, distSec: 1_700_000_050 });
    writeTimed(root, "client/src/audio.test.ts", "// test only\n", 1_700_000_100);
    writeTimed(root, "shared/src/game.spec.ts", "// spec only\n", 1_700_000_100);
    writeTimed(root, "client/src/.swp", "tmp\n", 1_700_000_100);

    const status = inspectClientDist(root);
    expect(status.stale).toBe(false);
    expect(status.reason).toBeNull();
  });

  it("checkClientDist của e2e-all.ts dùng chung kiểm tra toàn bộ đầu vào nguồn (kể cả shared/src)", () => {
    const root = makeFixture("e2e-all-check", { srcSec: 1_700_000_000, distSec: 1_700_000_050 });
    expect(checkClientDist(root).outdated).toBe(false);
    writeTimed(root, "shared/src/game.ts", "export const X = 2;\n", 1_700_000_100);
    expect(checkClientDist(root).outdated).toBe(true);
  });
});

describe("E2E guard: mọi kịch bản E2E dùng ensureClientDist, không chép lại existsSync(...index.html) (#3385)", () => {
  const files = readdirSync(here).filter(
    (f) =>
      ((/^e2e.*\.ts$/.test(f) && !f.endsWith(".test.ts")) || f === "shot-layout.ts") &&
      !EXCLUDED_DIST_FILES.has(f),
  );

  it("danh sách loại trừ chỉ gồm đúng 2 tệp helper", () => {
    expect([...EXCLUDED_DIST_FILES.keys()].sort()).toEqual(["e2e-chrome.ts", "e2e-kit.ts"]);
  });

  it("có đủ mọi kịch bản E2E để kiểm (>= 45 tệp)", () => {
    expect(files.length).toBeGreaterThanOrEqual(45);
  });

  for (const f of files) {
    it(`${f}: dùng ensureClientDist và không còn đoạn kiểm existsSync(...index.html) cũ`, () => {
      const src = readFileSync(path.join(here, f), "utf8");
      checkDistScriptSource(f, src);
    });
  }

  describe("Đột biến đỏ trên checkDistScriptSource", () => {
    it("kịch bản chép lại đoạn if (!existsSync(...index.html)) cũ -> ĐỎ", () => {
      const oldSrc = `
        import { existsSync } from "node:fs";
        if (!existsSync(path.join(clientDist, "index.html"))) {
          execSync("npm run build -w client", { cwd: repoRoot, stdio: "inherit" });
        }
      `;
      expect(() => checkDistScriptSource("e2e-cu.ts", oldSrc)).toThrow(/import ensureClientDist/);
    });

    it("kịch bản import ensureClientDist nhưng vẫn giữ đoạn kiểm cũ -> ĐỎ", () => {
      const mixedSrc = `
        import { ensureClientDist } from "./e2e-kit";
        ensureClientDist(repoRoot);
        if (!existsSync(path.join(clientDist, "index.html"))) {
          execSync("npm run build -w client", { cwd: repoRoot, stdio: "inherit" });
        }
      `;
      expect(() => checkDistScriptSource("e2e-lan.ts", mixedSrc)).toThrow(/vẫn còn đoạn/);
    });

    it("kịch bản chỉ import ensureClientDist nhưng quên gọi -> ĐỎ", () => {
      const uncalledSrc = `
        import { ensureClientDist } from "./e2e-kit";
        console.log("chưa gọi");
      `;
      expect(() => checkDistScriptSource("e2e-quen-goi.ts", uncalledSrc)).toThrow(/chưa gọi/);
    });

    it("kịch bản chuẩn gọi ensureClientDist(repoRoot) -> XANH", () => {
      const goodSrc = `
        import { ensureClientDist } from "./e2e-kit";
        ensureClientDist(repoRoot);
      `;
      expect(() => checkDistScriptSource("e2e-chuan.ts", goodSrc)).not.toThrow();
    });
  });
});
