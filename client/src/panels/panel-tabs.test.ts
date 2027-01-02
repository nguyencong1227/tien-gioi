import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import {
  CLOSE_TAB,
  barKeyTarget,
  PANEL_TABS,
  badgeText,
  createTabMemory,
  switchPlan,
  tabAria,
  tabById,
  tabOfPanel,
} from "./panel-tabs";

const read = (rel: string) => readFileSync(new URL(rel, import.meta.url), "utf-8");
const html = read("../../index.html");
const ui = read("../ui.ts");
const css = read("../panel-tabs.css");

describe("thẻ của thanh đáy (mục 151.5)", () => {
  it("đúng thứ tự Đạo thể, Công pháp, Túi đồ, Nhiệm vụ (rồi Đóng)", () => {
    expect(PANEL_TABS.map((t) => t.label)).toEqual(["Đạo thể", "Công pháp", "Túi đồ", "Nhiệm vụ"]);
    expect(CLOSE_TAB.label).toBe("Đóng");
  });

  it("id thẻ và id tấm không trùng nhau, mỗi tấm có trong index.html là một `.sheet`", () => {
    expect(new Set(PANEL_TABS.map((t) => t.id)).size).toBe(PANEL_TABS.length);
    expect(new Set(PANEL_TABS.map((t) => t.panel)).size).toBe(PANEL_TABS.length);
    for (const t of PANEL_TABS) {
      const m = html.match(new RegExp(`<section\\s+id="${t.panel}"\\s+class="([^"]*)"`));
      expect(m, `thiếu tấm #${t.panel}`).not.toBeNull();
      expect(m![1]).toMatch(/\bsheet\b/);
    }
  });

  it("biểu tượng là <symbol> có thật trong sprite (cùng biểu tượng nút HUD)", () => {
    for (const t of PANEL_TABS) {
      expect(html, t.icon).toContain(`<symbol id="${t.icon}"`);
    }
  });

  it("phím tắt nêu ở `title` khớp chữ trên nút Đóng của từng tấm", () => {
    for (const t of PANEL_TABS) {
      const sec = html.slice(html.indexOf(`id="${t.panel}"`));
      const title = sec.match(/title="Đóng \(([^)]*?) \/ Esc\)"/)?.[1];
      expect(title, t.panel).toBe(t.key);
    }
  });

  it("tabOfPanel / tabById tra đúng, id lạ (kể cả tên thuộc tính Object) trả null", () => {
    expect(tabOfPanel("skills-modal")?.id).toBe("skills");
    expect(tabById("bag")?.panel).toBe("inv-modal");
    for (const lạ of ["", "map-modal", "constructor", "__proto__", "toString"]) {
      expect(tabOfPanel(lạ), lạ).toBeNull();
      expect(tabById(lạ), lạ).toBeNull();
    }
  });
});

describe("huy hiệu việc làm được ngay (mục 151.3: không báo đỏ khi không có việc)", () => {
  it("0 / âm / rác -> không hiện; 1..9 là số; từ 10 là 9+", () => {
    for (const v of [0, -3, NaN, Infinity, "5", null, undefined, {}])
      expect(badgeText(v), String(v)).toBe("");
    expect(badgeText(1)).toBe("1");
    expect(badgeText(9)).toBe("9");
    expect(badgeText(9.9)).toBe("9");
    expect(badgeText(10)).toBe("9+");
    expect(badgeText(250)).toBe("9+");
  });

  it("aria-label nêu đủ nhãn, trạng thái và số việc bằng CHỮ (màu không phải kênh duy nhất)", () => {
    const skills = tabById("skills")!;
    expect(tabAria(skills, false, 0)).toBe("Công pháp");
    expect(tabAria(skills, true, 0)).toBe("Công pháp, đang xem");
    expect(tabAria(skills, false, 3)).toBe("Công pháp, 3 việc làm được ngay");
    expect(tabAria(skills, true, 12)).toBe("Công pháp, đang xem, hơn 9 việc làm được ngay");
  });
});

describe("đổi bảng bằng một chạm", () => {
  it("đổi sang thẻ khác: đóng tấm hiện tại, mở tấm đích", () => {
    expect(switchPlan("skills-modal", "bag")).toEqual({ close: "skills-modal", open: "inv-modal" });
    expect(switchPlan("inv-modal", "quest")).toEqual({ close: "inv-modal", open: "quest-modal" });
  });

  it("chạm đúng thẻ đang xem, hoặc id lạ: không làm gì", () => {
    expect(switchPlan("skills-modal", "skills")).toBeNull();
    expect(switchPlan("skills-modal", "nope")).toBeNull();
    expect(switchPlan("skills-modal", "constructor")).toBeNull();
  });
});

describe("phím trong thanh (mũi tên không nhảy ra nội dung khuất dưới thanh)", () => {
  it("Trái / Phải sang nút kề, dừng ở mép (không vòng); Home / End về đầu / cuối", () => {
    expect(barKeyTarget("ArrowRight", 1, 5)).toBe(2);
    expect(barKeyTarget("ArrowLeft", 1, 5)).toBe(0);
    expect(barKeyTarget("ArrowLeft", 0, 5)).toBe(0);
    expect(barKeyTarget("ArrowRight", 4, 5)).toBe(4);
    expect(barKeyTarget("Home", 3, 5)).toBe(0);
    expect(barKeyTarget("End", 1, 5)).toBe(4);
  });

  it("phím khác (Lên / Xuống / Tab / chữ), chỉ số ngoài dải, thanh rỗng: không phải phím của thanh", () => {
    for (const k of ["ArrowUp", "ArrowDown", "Tab", "Enter", "a"])
      expect(barKeyTarget(k, 2, 5), k).toBeNull();
    for (const i of [-1, 5, 2.5, NaN])
      expect(barKeyTarget("ArrowRight", i, 5), String(i)).toBeNull();
    expect(barKeyTarget("ArrowRight", 0, 0)).toBeNull();
  });
});

describe("bộ nhớ thẻ và chỗ cuộn", () => {
  it("nhớ thẻ gần nhất; id lạ không ghi đè", () => {
    const m = createTabMemory();
    expect(m.last()).toBeNull();
    m.setLast("bag");
    expect(m.last()).toBe("bag");
    m.setLast("nope" as never);
    expect(m.last()).toBe("bag");
  });

  it("nhớ chỗ cuộn riêng từng thẻ và từng vùng cuộn; chưa có thì 0", () => {
    const m = createTabMemory();
    expect(m.scrollOf("skills", "#skills-list")).toBe(0);
    m.saveScroll("skills", "#skills-list", 412.4);
    m.saveScroll("skills", "", 30);
    m.saveScroll("bag", "#inv-grid", 77);
    expect(m.scrollOf("skills", "#skills-list")).toBe(412);
    expect(m.scrollOf("skills", "")).toBe(30);
    expect(m.scrollOf("bag", "#inv-grid")).toBe(77);
    expect(m.scrollOf("bag", "")).toBe(0);
  });

  it("số rác (NaN, âm, vô cực) không bao giờ được lưu và không xoá chỗ đã nhớ", () => {
    const m = createTabMemory();
    m.saveScroll("quest", "#quest-list", 50);
    for (const bad of [NaN, -1, Infinity, -Infinity]) m.saveScroll("quest", "#quest-list", bad);
    expect(m.scrollOf("quest", "#quest-list")).toBe(50);
  });
});

describe("nối vào ui.ts (bật mặc định, nạp lười)", () => {
  /** Thân hàm `toggleXxx(...) {...}` của đối tượng `ui` (cắt tới hàm kế). */
  const body = (name: string): string => {
    const at = ui.indexOf(`\n  ${name}(force?: boolean) {`);
    expect(at, `thiếu ${name}`).toBeGreaterThan(0);
    return ui.slice(at, ui.indexOf("\n  },\n", at));
  };

  it("bốn hàm mở bảng gọi showPanelTabs đúng id tấm SAU khi bảng đã mở", () => {
    const cases: [string, string, string][] = [
      ["toggleInventory", "inv-modal", "renderInventory();"],
      ["toggleCharModal", "char-modal", "renderCharModal();"],
      ["toggleQuestModal", "quest-modal", "renderQuestModal();"],
      ["toggleSkillsModal", "skills-modal", "renderSkillsModal();"],
    ];
    for (const [fn, panel, render] of cases) {
      const b = body(fn);
      const call = `showPanelTabs("${panel}")`;
      expect(b, fn).toContain(call);
      expect(b.indexOf(render), `${fn}: vẽ bảng trước`).toBeLessThan(b.indexOf(call));
    }
  });

  it("bật mặc định: showPanelTabs chỉ gọi thanh thẻ sau khi bảng mở, không còn rẽ theo cờ", () => {
    const fn = ui.slice(ui.indexOf("function showPanelTabs"));
    const body = fn.slice(0, fn.indexOf("\n}\n"));
    expect(body).toContain("panelTabsRunner.run((m) => m.panelTabs.show(panel));");
    expect(body).not.toMatch(/menuMoiOn/);
  });

  it("đổi bảng dùng chính toggle... của ui (phím tắt, modalStack, Esc giữ nguyên)", () => {
    const fn = ui.slice(ui.indexOf("function setPanelOpen"));
    const b = fn.slice(0, fn.indexOf("\n}\n"));
    for (const t of ["toggleCharModal", "toggleSkillsModal", "toggleInventory", "toggleQuestModal"])
      expect(b).toContain(`ui.${t}(open)`);
  });

  it("ui.ts KHÔNG import tĩnh panel-tabs (chỉ import type): giữ gói khởi động", () => {
    expect(ui).toMatch(/import type \{ PanelTabsDeps(, TabId)? \} from "\.\/panels\/panel-tabs"/);
    expect(ui).not.toMatch(/import (?!type)[^;]*from "\.\/panels\/panel-tabs"/);
  });

  it("thanh ở chunk RIÊNG `menu-moi-khung` (không vào ui-panels: trần lazyUiGzipKb không nâng), có trần riêng ở perf-budget", () => {
    expect(read("../ui-panels.ts")).not.toContain("panel-tabs");
    expect(read("../menu-moi-khung.ts")).toContain(
      'export * as panelTabs from "./panels/panel-tabs"',
    );
    expect(read("../panels-loader.ts")).toContain('import("./menu-moi-khung")');
    expect(ui).toMatch(/createPanelRunner\(menuMoiKhung,/);
    const budget = JSON.parse(read("../../perf-budget.json")) as {
      static: { lazyOnDemand: Record<string, number> };
    };
    expect(budget.static.lazyOnDemand["menu-moi-khung"]).toBeGreaterThan(0);
  });

  it("số việc làm được ngay: ui.ts giữ số (chunk nạp sau), cập nhật khi mô hình Công pháp đổi", () => {
    const fn = ui.slice(ui.indexOf("  setSkillsModel(m: SkillsPanelModel) {"));
    expect(fn.slice(0, fn.indexOf("\n  },\n"))).toContain(
      'setPanelTabBadge("skills", skillsBadgeCount(m))',
    );
    expect(ui).toContain("badgeOf: (id) => panelTabBadges[id] ?? 0");
  });
});

describe("CSS của thanh thẻ (panel-tabs.css)", () => {
  /** Bộ chọn của mọi luật trong cùng (bỏ chú thích; luật lồng trong @media vẫn được khớp, vỏ @media thì không vì thân của nó còn dấu ngoặc). */
  const selectors = [...css.replace(/\/\*[\s\S]*?\*\//g, "").matchAll(/([^{}]+)\{[^{}]*\}/g)]
    .flatMap((m) => m[1].split(","))
    .map((s) => s.trim())
    .filter((s) => s !== "");

  it("MỌI luật nằm dưới `html.menu-moi`: cờ tắt thì không luật nào khớp", () => {
    expect(selectors.length).toBeGreaterThan(10);
    for (const s of selectors) {
      expect(s, s).toMatch(
        /^html(\.menu-moi|\[data-form="phone"\]\.menu-moi|\[data-reduce-motion="1"\]\.menu-moi|\.menu-moi\[data-form="phone"\])/,
      );
    }
  });

  it("nút cao >= 48 px (mục 151.3) và nút Đóng nổi + ✕ đầu bảng chỉ ẩn ở điện thoại khi thanh đã có", () => {
    expect(css).toMatch(/\.ptab \{[^}]*min-height:\s*(\d+)px/);
    const h = Number(css.match(/\.ptab \{[^}]*min-height:\s*(\d+)px/)![1]);
    expect(h).toBeGreaterThanOrEqual(48);
    expect(css).toMatch(
      /html\.menu-moi\[data-form="phone"\] \.sheet\.has-ptabs:not\(\.sheet-card\) \.modal-close \{\s*display: none;/,
    );
  });

  it("thẻ đang xem không chỉ đổi màu: có vạch trên và chữ đậm; huy hiệu là số", () => {
    expect(css).toMatch(/\.ptab\.active \{[^}]*font-weight:\s*700/);
    expect(css).toMatch(/\.ptab\.active \{[^}]*box-shadow:\s*inset 0 3px 0/);
  });

  it("chạm đổi trạng thái ngay (:active / .pressed) và giảm chuyển động tắt hiệu ứng", () => {
    expect(css).toContain("html.menu-moi .ptab.pressed");
    expect(css).toMatch(/prefers-reduced-motion: reduce[^}]*\{[^}]*\.ptab \{\s*transition: none/);
  });

  it("chunk lười mới kéo CSS này (không nằm trong index.html / sheet.css ở gói khởi động)", () => {
    expect(read("./panel-tabs.ts")).toContain('import "../panel-tabs.css"');
    expect(html).not.toContain("panel-tabs.css");
    expect(read("../sheet.css")).not.toContain("ptabs");
  });
});
