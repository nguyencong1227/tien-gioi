import { afterEach, describe, expect, it, vi } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  createPanelLoader,
  createPanelRunner,
  prefetchSectPanelWhenIdle,
  prefetchUiPanelsWhenIdle,
} from "./panels-loader";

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

describe("createPanelRunner: lời gọi vào module nạp lười giữ THỨ TỰ (#1702 P2 PR 2)", () => {
  /** Bộ tải giả có thể hoãn: `release()` cho lời hứa tải xong, `fail()` cho nó hỏng (lần `load` sau tạo lời hứa mới, như `createPanelLoader`). */
  function deferredLoader() {
    let loaded: { id: string } | null = null;
    let calls = 0;
    let resolveP!: (m: { id: string }) => void;
    let rejectP!: (e: Error) => void;
    const fresh = () =>
      new Promise<{ id: string }>((res, rej) => {
        resolveP = res;
        rejectP = rej;
      });
    let p = fresh();
    return {
      loader: {
        load: () => {
          calls++;
          return p;
        },
        peek: () => loaded,
      },
      release: () => {
        loaded = { id: "m" };
        resolveP(loaded);
      },
      fail: (e: Error) => {
        const rej = rejectP;
        p = fresh(); // lần `load` sau thử lại bằng lời hứa mới
        rej(e);
      },
      calls: () => calls,
    };
  }

  it("chunk đã nạp và không có gì chờ thì chạy ĐỒNG BỘ (cùng lượt, không qua microtask)", () => {
    const hits: string[] = [];
    const r = createPanelRunner({ load: async () => ({ id: "m" }), peek: () => ({ id: "m" }) });
    r.run(() => hits.push("a"));
    expect(hits).toEqual(["a"]);
  });

  it("chunk chưa về: các lời gọi xếp hàng và chạy ĐÚNG THỨ TỰ gọi sau khi chunk về; `prepare` chạy trước mỗi lời gọi", async () => {
    const d = deferredLoader();
    const log: string[] = [];
    const r = createPanelRunner(d.loader, () => log.push("prepare"));
    r.run(() => log.push("setHall"));
    r.run(() => log.push("setVault"));
    r.run(() => log.push("onSectGone"), { load: false }); // đang có lời gọi chờ nên KHÔNG bị bỏ
    expect(log).toEqual([]);
    d.release();
    await new Promise((res) => setTimeout(res, 0));
    expect(log).toEqual(["prepare", "setHall", "prepare", "setVault", "prepare", "onSectGone"]);
    expect(d.calls()).toBeGreaterThanOrEqual(1);
  });

  it("chunk VỪA về nhưng hàng đợi chưa chạy hết: lời gọi mới xếp SAU hàng đợi (không chen lên chạy đồng bộ trước tin cũ)", async () => {
    const d = deferredLoader();
    const log: string[] = [];
    const r = createPanelRunner(d.loader);
    r.run(() => log.push("cũ"));
    d.release(); // `peek()` đã khác null, nhưng lời gọi "cũ" chưa kịp chạy (còn trong hàng đợi vi tác vụ)
    r.run(() => log.push("mới"));
    expect(log).toEqual([]);
    await new Promise((res) => setTimeout(res, 0));
    expect(log).toEqual(["cũ", "mới"]);
  });

  it("sau khi hàng đợi cạn, lời gọi kế lại chạy đồng bộ (không kẹt ở trạng thái chờ)", async () => {
    const d = deferredLoader();
    const log: string[] = [];
    const r = createPanelRunner(d.loader);
    r.run(() => log.push("1"));
    d.release();
    await new Promise((res) => setTimeout(res, 0));
    r.run(() => log.push("2"));
    expect(log).toEqual(["1", "2"]);
  });

  it("`load: false` và chunk chưa nạp, không có gì chờ: bỏ lời gọi và KHÔNG kéo chunk về", async () => {
    const d = deferredLoader();
    const r = createPanelRunner(d.loader);
    const fn = vi.fn();
    r.run(fn, { load: false });
    await new Promise((res) => setTimeout(res, 0));
    expect(fn).not.toHaveBeenCalled();
    expect(d.calls()).toBe(0);
  });

  it("tải LỖI: lời gọi bị bỏ, `onFail` được gọi, hàng đợi không kẹt; lần sau thử tải lại và chạy", async () => {
    const d = deferredLoader();
    const log: string[] = [];
    const r = createPanelRunner(d.loader);
    const onFail = vi.fn();
    r.run(() => log.push("hỏng"), { onFail });
    await new Promise((res) => setTimeout(res, 0)); // để lời gọi đã lấy lời hứa tải trước khi cho nó hỏng
    d.fail(new Error("mất mạng"));
    await new Promise((res) => setTimeout(res, 0));
    expect(onFail).toHaveBeenCalledTimes(1);
    expect(log).toEqual([]);
    r.run(() => log.push("lại"));
    d.release();
    await new Promise((res) => setTimeout(res, 0));
    expect(log).toEqual(["lại"]);
  });
});

describe("prefetchSectPanelWhenIdle (#2576)", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("hẹn tải chunk Tông môn lúc rảnh như ui-panels; bật Tiết kiệm dữ liệu thì KHÔNG hẹn (chỉ tải lúc mở tab)", () => {
    const ric = vi.fn();
    vi.stubGlobal("requestIdleCallback", ric);
    vi.stubGlobal("navigator", { connection: { saveData: false } });
    const fn = vi.fn();
    expect(prefetchSectPanelWhenIdle(fn)).toBe(true);
    expect(ric).toHaveBeenCalledTimes(1);
    expect(ric.mock.calls[0]![0]).toBe(fn);

    ric.mockClear();
    vi.stubGlobal("navigator", { connection: { saveData: true } });
    expect(prefetchSectPanelWhenIdle(fn)).toBe(false);
    expect(ric).not.toHaveBeenCalled();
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

  it("module CHỈ màn Hoàng Tuyền dùng (rebirth-choice, engrave) nằm trong chunk lười `ui-panels`, KHÔNG trong bao đóng tĩnh của main.ts (đây là chỗ ăn byte của #1702 P2 PR 2); tab Kho đồ / Nội vụ đã sang chunk riêng (#2576, ca dưới)", () => {
    const fromPanels = new Set([...staticClosure(path.join(here, "ui-panels.ts"))].map(rel));
    for (const f of ["rebirth-choice.ts", "engrave.ts"]) {
      expect(fromPanels.has(f), `${f} phải nằm trong chunk lười`).toBe(true);
      expect(
        startup.has(f),
        `${f} bị kéo vào gói khởi động (ai đó import tĩnh nó ở ui.ts / main.ts?)`,
      ).toBe(false);
    }
  });

  it("module CHỈ cửa hàng NPC / Lò Rèn dùng (forge-fee, shop-qty, shop-filter, panels/shop-forge-modal) nằm trong chunk lười, KHÔNG trong bao đóng tĩnh của main.ts (#2383 ứng viên 2)", () => {
    const fromPanels = new Set([...staticClosure(path.join(here, "ui-panels.ts"))].map(rel));
    for (const f of [
      "forge-fee.ts",
      "shop-qty.ts",
      "shop-filter.ts",
      "panels/shop-forge-modal.ts",
    ]) {
      expect(fromPanels.has(f), `${f} phải nằm trong chunk lười`).toBe(true);
      expect(
        startup.has(f),
        `${f} bị kéo vào gói khởi động (ai đó import tĩnh nó ở ui.ts / main.ts?)`,
      ).toBe(false);
    }
  });

  it("`ui.ts` nối cửa hàng / lò rèn qua bộ chạy có hàng đợi, không giữ lại phần vẽ (đã chuyển sang panels/shop-forge-modal.ts)", () => {
    const ui = fs.readFileSync(path.join(here, "ui.ts"), "utf8");
    expect(ui).toMatch(
      /createPanelRunner\(uiPanelsLoader, \(m\) => m\.shopForge\.init\(shopForgeDeps\)\)/,
    );
    for (const gone of [
      "function renderShopBuyImpl",
      "function renderShopSellImpl",
      "function renderForgeModalImpl",
      "function createShopQty",
    ])
      expect(ui.includes(gone), `${gone} còn trong ui.ts`).toBe(false);
    expect(fs.readFileSync(path.join(here, "ui-panels.ts"), "utf8")).toContain(
      'export * as shopForge from "./panels/shop-forge-modal"',
    );
  });

  it("module CHỈ bảng Xã hội dùng (board-view, achievement-view, world-boss-view, panels/social-modal) nằm trong chunk lười, KHÔNG trong bao đóng tĩnh của main.ts (#2383 ứng viên 4)", () => {
    const fromPanels = new Set([...staticClosure(path.join(here, "ui-panels.ts"))].map(rel));
    for (const f of [
      "board-view.ts",
      "achievement-view.ts",
      "world-boss-view.ts",
      "panels/social-modal.ts",
    ]) {
      expect(fromPanels.has(f), `${f} phải nằm trong chunk lười`).toBe(true);
      expect(
        startup.has(f),
        `${f} bị kéo vào gói khởi động (ai đó import tĩnh nó ở ui.ts / main.ts / arena-hud-view / ambush-view / skill-mastery?)`,
      ).toBe(false);
    }
    // hai hàm định dạng dùng chung ở module lá để bảng chặn đường / luyện chiêu không kéo `world-boss-view.ts` về gói khởi động
    expect(startup.has("num-fmt.ts")).toBe(true);
  });

  it("`ui.ts` nối bảng Xã hội qua bộ chạy có hàng đợi, không giữ lại phần vẽ / kho tin (đã chuyển sang panels/social-modal.ts), và main.ts không import tĩnh hàm mẫu của shared", () => {
    const ui = fs.readFileSync(path.join(here, "ui.ts"), "utf8");
    expect(ui).toMatch(
      /createPanelRunner\(uiPanelsLoader, \(m\) => m\.social\.init\(socialDeps\)\)/,
    );
    for (const gone of [
      "function renderSocialRank",
      "function renderSocialTabs",
      "function renderWbBanner",
      "function renderWbTab",
      "function syncWbTick",
      "function renderAch",
      "function requestAch",
      "const socialBoards = new Map",
      "const achNew = new Set",
    ])
      expect(ui.includes(gone), `${gone} còn trong ui.ts`).toBe(false);
    // ui.ts không import giá trị nào từ shared/src/social.ts (BOARD_IDS...) lẫn các module view của bảng: nếu có, Rollup kéo chúng về gói khởi động
    for (const mod of ["./board-view", "./achievement-view", "./world-boss-view"])
      expect(ui.includes(`from "${mod}"`), `ui.ts import tĩnh ${mod}`).toBe(false);
    const code = ui
      .split("\n")
      .filter((l) => !/^\s*(\/\/|\/\*|\*)/.test(l))
      .join("\n"); // bỏ dòng chú thích (có nhắc tên để giải thích)
    expect(code).not.toMatch(/\bBOARD_IDS\b|\bBOARD_LABELS\b|\bWORLD_BOSS_SCHEDULE\b/);
    const main = fs.readFileSync(path.join(here, "main.ts"), "utf8");
    expect(main).not.toMatch(
      /^\s+(sampleSectHall|sampleBoards|sampleWorldBossEvent|sampleAchievements),?\s*$/m,
    );
    expect(main).toContain("debugSamples");
    expect(fs.readFileSync(path.join(here, "ui-panels.ts"), "utf8")).toContain(
      'export * as social from "./panels/social-modal"',
    );
  });

  it("móc `?debug=1` của main.ts đọc RECIPES / SHOPS qua `shopForge` của ui-panels, KHÔNG import tĩnh từ shared (#2488) và KHÔNG qua debug-samples (#2516)", () => {
    const main = fs.readFileSync(path.join(here, "main.ts"), "utf8");
    // bỏ dòng chú thích (có nhắc tên để giải thích), rồi bỏ chỗ đọc ĐÚNG đường (`panels.shopForge.RECIPES`): còn sót tên nào là import / dùng tĩnh
    const code = main
      .split("\n")
      .filter((l) => !/^\s*(\/\/|\/\*|\*)/.test(l))
      .join("\n")
      .replace(/\bshopForge\.(RECIPES|SHOPS)\b/g, "");
    expect(code, "main.ts import / dùng tĩnh RECIPES / SHOPS của shared").not.toMatch(
      /\b(RECIPES|SHOPS)\b(?!\s*:)/,
    );
    // đường đọc phải còn đủ
    expect(main).toMatch(/shopForge\.RECIPES/);
    expect(main).toMatch(/shopForge\.SHOPS/);
    // `shop-forge-modal.ts` xuất hai bảng; `debug-samples.ts` KHÔNG nhắc tới (nếu xuất, `recipes.ts` bị kéo ra chunk chung ở chunk gỡ lỗi)
    const forge = fs.readFileSync(path.join(here, "panels", "shop-forge-modal.ts"), "utf8");
    expect(forge).toMatch(/export \{ RECIPES, SHOPS \} from "@tien-gioi\/shared"/);
    const samples = fs
      .readFileSync(path.join(here, "panels", "debug-samples.ts"), "utf8")
      .split("\n")
      .filter((l) => !/^\s*(\/\/|\/\*|\*)/.test(l))
      .join("\n");
    expect(samples).not.toMatch(/\b(RECIPES|SHOPS)\b/);
  });

  it("mã gỡ lỗi / giả lập (panels/debug-samples, ambush-mock) nằm ở chunk RIÊNG `ui-debug-mock`: không ở ui-panels, không ở gói khởi động, nạp động bằng import() khi cờ bật, KHÔNG prefetch (#2516)", () => {
    const entry = path.join(here, "ui-debug-mock.ts");
    expect(path.basename(entry)).not.toMatch(/^ui-panels/); // khớp `LAZY_UI_CHUNK_RE` thì bị tính vào trần `lazyUiGzipKb`
    const fromDebug = new Set([...staticClosure(entry)].map(rel));
    const fromPanels = new Set([...staticClosure(path.join(here, "ui-panels.ts"))].map(rel));
    for (const f of ["panels/debug-samples.ts", "ambush-mock.ts"]) {
      expect(fromDebug.has(f), `${f} phải nằm trong ui-debug-mock`).toBe(true);
      expect(fromPanels.has(f), `${f} bị kéo lại vào ui-panels`).toBe(false);
      expect(startup.has(f), `${f} bị kéo vào gói khởi động`).toBe(false);
    }
    expect(startup.has("ui-debug-mock.ts")).toBe(false); // chỉ import() động
    const panelsSrc = fs.readFileSync(path.join(here, "ui-panels.ts"), "utf8");
    expect(panelsSrc).not.toMatch(/debugSamples|ambushMock|debug-samples|ambush-mock/);
    const main = fs.readFileSync(path.join(here, "main.ts"), "utf8");
    expect(main.match(/import\("\.\/ui-debug-mock"\)/g)?.length).toBe(2); // máy chủ giả chặn đường + tin mẫu `?debug=1`
    expect(main).not.toMatch(/^import .*ui-debug-mock/m);
    const loader = fs.readFileSync(path.join(here, "panels-loader.ts"), "utf8");
    expect(loader).not.toMatch(/ui-debug-mock/); // KHÔNG prefetch lúc rảnh như ui-panels
    const dbg = fs.readFileSync(entry, "utf8");
    expect(dbg).toContain('export * as debugSamples from "./panels/debug-samples"');
    expect(dbg).toContain('export * as ambushMock from "./ambush-mock"');
  });

  it("module CHỈ gặp chặn đường / đấu trường dùng (ambush-view, arena-hud-view, panels/ambush-modal) nằm trong chunk lười, KHÔNG trong bao đóng tĩnh của main.ts; cờ máy chủ giả là module lá (#2383 ứng viên 5)", () => {
    const fromPanels = new Set([...staticClosure(path.join(here, "ui-panels.ts"))].map(rel));
    for (const f of ["ambush-view.ts", "arena-hud-view.ts", "panels/ambush-modal.ts"]) {
      expect(fromPanels.has(f), `${f} phải nằm trong chunk lười`).toBe(true);
      expect(
        startup.has(f),
        `${f} bị kéo vào gói khởi động (ai đó import tĩnh nó ở ui.ts / main.ts?)`,
      ).toBe(false);
    }
    // `main.ts` chỉ cần hai phép đọc URL, ở module lá (không import gì ngoài kiểu / môi trường)
    expect(startup.has("ambush-mock-flag.ts")).toBe(true);
    expect(fs.readFileSync(path.join(here, "ambush-mock-flag.ts"), "utf8")).not.toMatch(
      /^import /m,
    );
  });

  it("`ui.ts` nối chặn đường qua bộ chạy có hàng đợi, không giữ lại trạng thái / phần vẽ; `main.ts` chỉ nạp máy chủ giả khi cờ bật (qua `ui-debug-mock`)", () => {
    const ui = fs.readFileSync(path.join(here, "ui.ts"), "utf8");
    expect(ui).toMatch(
      /createPanelRunner\(uiPanelsLoader, \(m\) => m\.ambush\.init\(ambushDeps\)\)/,
    );
    for (const gone of [
      "function renderAmbush",
      "function renderArena",
      "function pickAmbush",
      "function pickFlee",
      "function openFleeSheet",
      "function showArenaResult",
      "let ambushDlg",
      "let arenaHud",
      "function bindAmbushDom",
      "function bindArenaDom",
    ])
      expect(ui.includes(gone), `${gone} còn trong ui.ts`).toBe(false);
    for (const mod of ["./ambush-view", "./arena-hud-view", "./ambush-mock"])
      expect(ui.includes(`from "${mod}"`), `ui.ts import tĩnh ${mod}`).toBe(false);
    const main = fs.readFileSync(path.join(here, "main.ts"), "utf8");
    expect(main).not.toMatch(/from "\.\/ambush-mock"/);
    expect(main).toMatch(/m\.ambushMock\.installMockAmbush\(/); // qua chunk `ui-debug-mock` (#2516), không qua `loadUiPanels`
    const panels = fs.readFileSync(path.join(here, "ui-panels.ts"), "utf8");
    expect(panels).toContain('export * as ambush from "./panels/ambush-modal"');
    expect(panels).not.toContain("ambush-mock");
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

  // ---- Chunk Tông môn theo nhu cầu (#2576, `docs/BAO_CAO_UI_PANELS_23_12.md` ứng viên 2 / E3) ----
  const SECT_ONLY = ["panels/sect-tabs.ts", "sect-vault.ts", "sect-hall.ts", "sect-hall-ui.ts"];
  const sectEntry = path.join(here, "ui-sect-panel.ts");

  it("hai tab Kho đồ / Nội vụ nằm ở chunk RIÊNG `ui-sect-panel`: có đủ sect-tabs / sect-vault / sect-hall / sect-hall-ui, KHÔNG ở `ui-panels`, KHÔNG ở gói khởi động", () => {
    const fromSect = new Set([...staticClosure(sectEntry)].map(rel));
    const fromPanels = new Set([...staticClosure(path.join(here, "ui-panels.ts"))].map(rel));
    for (const f of SECT_ONLY) {
      expect(fromSect.has(f), `${f} phải nằm trong ui-sect-panel`).toBe(true);
      expect(fromPanels.has(f), `${f} còn nằm trong ui-panels (nhân đôi chunk)`).toBe(false);
      expect(startup.has(f), `${f} bị kéo vào gói khởi động`).toBe(false);
    }
    expect(startup.has("ui-sect-panel.ts")).toBe(false);
    expect(fs.readFileSync(path.join(here, "ui-panels.ts"), "utf8")).not.toMatch(
      /sect-tabs|sectTabs/,
    );
    expect(fs.readFileSync(sectEntry, "utf8")).toContain(
      'export * as sectTabs from "./panels/sect-tabs"',
    );
  });

  it("hai chunk `ui-panels` và `ui-sect-panel` KHÔNG chung module nào ngoài gói khởi động (nếu không Rollup sinh chunk chung lọt ngoài mọi trần riêng)", () => {
    const a = new Set([...staticClosure(path.join(here, "ui-panels.ts"))].map(rel));
    const b = new Set([...staticClosure(sectEntry)].map(rel));
    const shared = [...a].filter((f) => b.has(f) && !startup.has(f));
    expect(shared).toEqual([]);
  });

  it("panels-loader.ts nhập ui-sect-panel bằng import() ĐỘNG (kiểu chỉ-kiểu ở dòng tĩnh) và KHÔNG tải sẵn nó trong `prefetchUiPanelsWhenIdle`", () => {
    const src = fs.readFileSync(path.join(here, "panels-loader.ts"), "utf8");
    expect(src).toMatch(/import\("\.\/ui-sect-panel"\)/);
    expect(src).toMatch(/import type \* as UiSectPanel from "\.\/ui-sect-panel"/);
    // `prefetchUiPanels` (hẹn lúc rảnh cho MỌI người) chỉ tải chunk `ui-panels`
    expect(src).toMatch(/export const prefetchUiPanels = loader\.prefetch;/);
    expect(src).toMatch(/export const prefetchSectPanel = sectLoader\.prefetch;/);
    expect(src).not.toMatch(/prefetchUiPanels[^\n]*sect/i);
  });

  it("`ui.ts` nối hai tab qua `sectPanelLoader` (không còn qua `ui-panels`), chỉ hẹn tải sẵn khi người chơi CÓ tông môn và chỉ MỘT lần", () => {
    const ui = fs.readFileSync(path.join(here, "ui.ts"), "utf8");
    expect(ui).toMatch(
      /createPanelRunner\(sectPanelLoader, \(m\) => m\.sectTabs\.init\(sectTabsDeps\)\)/,
    );
    expect(ui).not.toMatch(/peekUiPanels\(\)\?\.sectTabs/);
    // nhánh "không còn tông môn mà chunk tab chưa nạp": hỏi ĐÚNG chunk Tông môn (hỏi nhầm `ui-panels` thì Tổng quan không được vẽ lại khi chunk Tông môn chưa về)
    expect(ui).toMatch(
      /if \(raw == null && !peekSectPanel\(\) && sectModalOpen && sectTab === "overview"\)/,
    );
    expect(ui).not.toMatch(/uiPanelsLoader, \(m\) => m\.sectTabs/);
    const i = ui.indexOf("onSect(m: SectMsg) {");
    expect(i).toBeGreaterThan(-1);
    const body = ui.slice(i, i + 700);
    expect(body).toMatch(
      /if \(m\.sect && !sectPanelPrefetchScheduled\) \{\s*sectPanelPrefetchScheduled = true;\s*prefetchSectPanelWhenIdle\(\);/,
    );
    // chỉ MỘT chỗ gọi: không tải sẵn khi chưa biết có tông môn (vd lúc dựng giao diện)
    expect(ui.match(/prefetchSectPanelWhenIdle\(\)/g)?.length).toBe(1);
  });

  it("tên tệp `ui-sect-panel.ts` = khoá trần riêng `static.lazyOnDemand` ở perf-budget.json (đổi tên một bên thì chunk rơi lại vào tổng MÃ)", () => {
    const budget = JSON.parse(fs.readFileSync(path.join(here, "../perf-budget.json"), "utf8")) as {
      static: {
        lazyOnDemand?: Record<string, number>;
        lazyUiGzipKb: number;
        totalJsGzipKb: number;
      };
    };
    expect(Object.keys(budget.static.lazyOnDemand ?? {})).toEqual([
      "ui-sect-panel",
      "gm-panel-ui",
      "xem-truoc-chieu",
      "menu-moi-khung",
      "menu-moi-cong-phap",
      "menu-moi-dao-the",
      "menu-moi-nhiem-vu",
      "gan-o",
    ]);
    expect(budget.static.lazyOnDemand!["ui-sect-panel"]).toBeGreaterThan(0);
    // bảng nút GM (mục 141, #3707): tên tệp cửa vào `gm-panel-ui.ts` = khoá trần riêng (đổi tên một bên thì chunk rơi lại vào tổng MÃ)
    expect(budget.static.lazyOnDemand!["gm-panel-ui"]).toBeGreaterThan(0);
    expect(fs.existsSync(path.join(here, "gm-panel-ui.ts"))).toBe(true);
    // bảng KIỂU MỚI `?menu=moi` (A chốt ở #3879): mỗi bảng một chunk `menu-moi-<bảng>` nạp theo nhu cầu, tên tệp cửa vào = khoá trần; tổng các dòng `menu-moi-*` <= 30 KiB (quá thì hỏi lại A)
    expect(budget.static.lazyOnDemand!["menu-moi-khung"]).toBeGreaterThan(0);
    expect(fs.existsSync(path.join(here, "menu-moi-khung.ts"))).toBe(true);
    const menuMoiKib = Object.entries(budget.static.lazyOnDemand ?? {})
      .filter(([name]) => name.startsWith("menu-moi-"))
      .reduce((a, [, kb]) => a + kb, 0);
    expect(menuMoiKib).toBeLessThanOrEqual(30);
    // hai trần cũ KHÔNG được nâng để nhường chỗ cho chunk mới (#2576)
    expect(budget.static.lazyUiGzipKb).toBe(45);
    expect(budget.static.totalJsGzipKb).toBe(624); // 600 ở mục 116; 608, 616, 624 ngày 02/01/2027 (A)
  });

  it("tên tệp cửa vào quyết định tên chunk: `ui-panels.ts` ra `ui-panels-<băm>.js` (khớp LAZY_UI_CHUNK_RE của check:budget; đổi tên thì chunk rơi lại vào tổng)", () => {
    expect(fs.existsSync(path.join(here, "ui-panels.ts"))).toBe(true);
    const checker = fs.readFileSync(path.join(here, "../scripts/check-perf-budget.mjs"), "utf8");
    expect(checker).toContain("LAZY_UI_CHUNK_RE = /^ui-panels-[\\w-]+\\.js$/");
  });
});
