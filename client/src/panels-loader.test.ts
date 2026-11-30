import { afterEach, describe, expect, it, vi } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createPanelLoader, prefetchUiPanelsWhenIdle } from "./panels-loader";

const here = path.dirname(fileURLToPath(import.meta.url));

describe("createPanelLoader: tải MỘT lần, peek đồng bộ, thử lại khi lỗi (#1702 P2)", () => {
  it("hai lần gọi dùng chung một lời hứa; importer chỉ chạy một lần; peek là null cho tới khi tải xong", async () => {
    const importer = vi.fn(async () => ({ keysPanel: "bảng" }));
    const l = createPanelLoader(importer);
    expect(l.peek()).toBeNull();
    const a = l.load();
    const b = l.load();
    expect(a).toBe(b);
    expect(l.peek()).toBeNull(); // chưa xong: bảng mở đi đường chờ
    const m = await a;
    expect(l.peek()).toBe(m);
    await l.load();
    expect(importer).toHaveBeenCalledTimes(1);
  });

  it("tải LỖI thì lần gọi sau THỬ LẠI (không kẹt trên lỗi cũ) và peek vẫn null", async () => {
    let fail = true;
    const importer = vi.fn(async () => {
      if (fail) throw new Error("mất mạng");
      return { ok: 1 };
    });
    const l = createPanelLoader(importer);
    await expect(l.load()).rejects.toThrow("mất mạng");
    expect(l.peek()).toBeNull();
    await Promise.resolve(); // để nhánh `.catch` dọn lời hứa hỏng chạy
    fail = false;
    expect(await l.load()).toEqual({ ok: 1 });
    expect(importer).toHaveBeenCalledTimes(2);
    expect(l.peek()).toEqual({ ok: 1 });
  });

  it("prefetch không chờ và NUỐT lỗi (lúc mở bảng, load() tải lại và báo cho người chơi)", async () => {
    const importer = vi.fn(async () => {
      throw new Error("offline");
    });
    const l = createPanelLoader(importer);
    expect(() => l.prefetch()).not.toThrow();
    await new Promise((r) => setTimeout(r, 0));
    expect(importer).toHaveBeenCalledTimes(1);
  });
});

describe("prefetchUiPanelsWhenIdle", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("hẹn tải lúc rảnh; bật Tiết kiệm dữ liệu thì KHÔNG hẹn (chỉ tải lúc mở bảng)", () => {
    const ric = vi.fn();
    vi.stubGlobal("requestIdleCallback", ric);
    vi.stubGlobal("navigator", { connection: { saveData: false } });
    const fn = vi.fn();
    expect(prefetchUiPanelsWhenIdle(fn)).toBe(true);
    expect(ric).toHaveBeenCalledTimes(1);
    expect(ric.mock.calls[0]![0]).toBe(fn);

    ric.mockClear();
    vi.stubGlobal("navigator", { connection: { saveData: true } });
    expect(prefetchUiPanelsWhenIdle(fn)).toBe(false);
    expect(ric).not.toHaveBeenCalled();
  });
});

/** Một dòng `import` / `export ... from` không phải chỉ-kiểu (cùng cách `game-modules.test.ts`): trả đường dẫn. Tách khỏi chú thích để không bắt nhầm chữ trong chú thích. */
function runtimeImports(src: string): string[] {
  const code = src.replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "");
  const out: string[] = [];
  const re = /(?:^|\n)\s*(import|export)\s+([^;]*?)\s*from\s*["']([^"']+)["']/g;
  for (let m = re.exec(code); m; m = re.exec(code)) {
    const clause = m[2]!.trim();
    if (/^type\s/.test(clause)) continue;
    const braced = /^\{([\s\S]*)\}$/.exec(clause);
    if (
      braced &&
      braced[1]!
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean)
        .every((s) => /^type\s/.test(s))
    )
      continue;
    out.push(m[3]!);
  }
  for (const m of code.matchAll(/(?:^|\n)\s*import\s*["']([^"']+)["']/g)) out.push(m[1]!);
  return out;
}

function resolveRel(from: string, spec: string): string | null {
  const base = path.resolve(path.dirname(from), spec);
  for (const c of [base + ".ts", base + ".tsx", path.join(base, "index.ts"), base])
    if (fs.existsSync(c) && fs.statSync(c).isFile()) return c;
  return null;
}

function staticClosure(entry: string): Set<string> {
  const files = new Set<string>();
  const stack = [entry];
  while (stack.length) {
    const f = stack.pop()!;
    if (files.has(f)) continue;
    files.add(f);
    for (const spec of runtimeImports(fs.readFileSync(f, "utf8"))) {
      if (!spec.startsWith(".")) continue;
      const r = resolveRel(f, spec);
      if (r && r.endsWith(".ts")) stack.push(r);
    }
  }
  return files;
}

describe("chunk UI nạp lười KHÔNG lọt vào gói khởi động (#1702 P2)", () => {
  const rel = (f: string) => path.relative(here, f).split(path.sep).join("/");
  const startup = new Set([...staticClosure(path.join(here, "main.ts"))].map(rel));

  it("bộ quét hoạt động: bao đóng import tĩnh từ main.ts chứa ui.ts và panels-loader.ts", () => {
    expect(startup.size).toBeGreaterThan(40);
    expect(startup.has("ui.ts")).toBe(true);
    expect(startup.has("panels-loader.ts")).toBe(true);
  });

  it("bao đóng tĩnh từ main.ts KHÔNG chứa ui-panels.ts hay tệp nào dưới panels/ (chỉ `import()` động ở panels-loader.ts)", () => {
    expect(startup.has("ui-panels.ts")).toBe(false);
    expect([...startup].filter((f) => f.startsWith("panels/"))).toEqual([]);
  });

  it("bộ quét BẮT được import tĩnh thật: từ ui-panels.ts với tới panels/keys-modal.ts", () => {
    const fromPanels = new Set([...staticClosure(path.join(here, "ui-panels.ts"))].map(rel));
    expect(fromPanels.has("panels/keys-modal.ts")).toBe(true);
  });

  it("panels-loader.ts nhập ui-panels bằng import() ĐỘNG, kiểu chỉ-kiểu ở dòng tĩnh", () => {
    const src = fs.readFileSync(path.join(here, "panels-loader.ts"), "utf8");
    expect(src).toMatch(/import\("\.\/ui-panels"\)/);
    expect(src).toMatch(/import type \* as UiPanels from "\.\/ui-panels"/);
  });

  it("mã trong panels/ chỉ import module LÁ: KHÔNG import ui.ts (vòng phụ thuộc với vỏ mỏng của ui.ts)", () => {
    const dir = path.join(here, "panels");
    const panels = fs.readdirSync(dir).filter((f) => f.endsWith(".ts") && !f.endsWith(".test.ts"));
    expect(panels.length).toBeGreaterThan(0);
    for (const f of panels) {
      const reached = new Set([...staticClosure(path.join(dir, f))].map(rel));
      expect(reached.has("ui.ts"), `panels/${f} kéo ui.ts`).toBe(false);
      expect(reached.has("main.ts"), `panels/${f} kéo main.ts`).toBe(false);
    }
  });

  it("tên tệp cửa vào quyết định tên chunk: `ui-panels.ts` ra `ui-panels-<băm>.js` (khớp LAZY_UI_CHUNK_RE của check:budget; đổi tên thì chunk rơi lại vào tổng)", () => {
    expect(fs.existsSync(path.join(here, "ui-panels.ts"))).toBe(true);
    const checker = fs.readFileSync(path.join(here, "../scripts/check-perf-budget.mjs"), "utf8");
    expect(checker).toContain("LAZY_UI_CHUNK_RE = /^ui-panels-[\\w-]+\\.js$/");
  });
});
