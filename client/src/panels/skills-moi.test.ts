import { readFileSync } from "node:fs";
import { describe, expect, it, vi } from "vitest";
import { SkillTracker, type SlotMe } from "../skill-bar";
import { buildSkillsPanel, skillFacts, type SkillRow } from "../skills-panel";
import { SKILLS_M7, type SkillsMsg } from "@tien-gioi/shared";
import { BIEU_TUONG_SO_LIEU } from "../bieu-tuong-menu";
import {
  FACT_ICON,
  FIND_MIN,
  factCells,
  foldQuery,
  matchRows,
  pickSelected,
  slotAction,
  slotTiles,
  StageKeeper,
  type StageHost,
} from "./skills-moi";

const read = (rel: string) => readFileSync(new URL(rel, import.meta.url), "utf-8");
const HOA = "hoa_van_kiem";
const BANG = "huyen_bang_chi";
const TUNG = "thanh_tung_phi_cham"; // reqRealm 2
const KIM_DAN: SlotMe = { realm: 3, tier: 0, mp: 1000, maxMp: 1000 }; // mở ô 2, 3, 4; ô 5 khoá
const LUYEN_KHI: SlotMe = { realm: 1, tier: 0, mp: 1000, maxMp: 1000 }; // chỉ ô 2

function model(over: Partial<SkillsMsg> = {}, me: SlotMe = KIM_DAN) {
  const t = new SkillTracker();
  t.set(
    {
      learned: { [HOA]: 2, [BANG]: 1, [TUNG]: 1 },
      slots: [HOA, "", "", ""],
      cd: [0, 0, 0, 0],
      cdMax: [3000, 0, 0, 0],
      ...over,
    },
    0,
  );
  return buildSkillsPanel(t, me);
}
const rowOf = (m: ReturnType<typeof model>, id: string): SkillRow =>
  m.rows.find((r) => r.id === id)!;

describe("foldQuery / matchRows: tìm chiêu không cần dấu", () => {
  it("gấp dấu, hoa thường, đ -> d; rác -> rỗng", () => {
    expect(foldQuery("  Hoả VÂN  ")).toBe("hoa van");
    expect(foldQuery("Đao")).toBe("dao");
    for (const v of [undefined, null, 5, {}]) expect(foldQuery(v)).toBe("");
  });

  it("ô tìm rỗng khớp hết; tìm theo tên, hệ hoặc kinh quyển", () => {
    const m = model();
    expect(matchRows(m.rows, "")).toHaveLength(m.rows.length);
    expect(matchRows(m.rows, "van kiem").map((r) => r.id)).toEqual([HOA]);
    expect(
      matchRows(m.rows, "BĂNG").every((r) =>
        foldQuery(`${r.name} ${r.element} ${r.book}`).includes("bang"),
      ),
    ).toBe(true);
    expect(matchRows(m.rows, "không có chiêu này")).toEqual([]);
  });

  it("ngưỡng hiện ô tìm khớp bảng cũ (SKILL_FILTER_MIN = 8)", () => {
    expect(FIND_MIN).toBe(8);
  });
});

describe("pickSelected: chiêu đang chọn", () => {
  it("giữ chiêu hiện tại nếu còn trong sổ", () => {
    const m = model();
    expect(pickSelected(m.rows, BANG)).toBe(BANG);
  });

  it("không có / không còn trong sổ: chiêu đang gắn ở ô thấp nhất, rồi chiêu đầu, sổ trống -> null", () => {
    const m = model({ slots: ["", BANG, HOA, ""] });
    expect(pickSelected(m.rows, null)).toBe(BANG); // ô 3 (BANG) thấp hơn ô 4 (HOA)
    expect(pickSelected(m.rows, "da_bi_go")).toBe(BANG);
    const none = model({ slots: ["", "", "", ""] });
    expect(pickSelected(none.rows, null)).toBe(none.rows[0].id);
    expect(pickSelected([], null)).toBeNull();
  });
});

describe("bốn ô số chính", () => {
  it("nhãn Sức / Tầm / Hồi / Linh lực, giá trị từ skillFacts, aria đọc được", () => {
    const def = SKILLS_M7.find((s) => s.id === HOA)!;
    const f = skillFacts(def, 2, 1000);
    const cells = factCells(f);
    expect(cells.map((c) => c.label)).toEqual(["Sức", "Tầm", "Hồi", "Linh lực"]);
    expect(cells.map((c) => c.key)).toEqual(["power", "range", "cooldown", "mp"]);
    expect(cells[0].value).toBe(f.power);
    expect(cells[0].aria).toMatch(/^Sức [\d,]+ lần công$/);
    expect(cells[2].aria).toBe(`Hồi chiêu ${f.cooldown}`);
  });

  it("mỗi ô số một biểu tượng UI-12 riêng (Sức / Tầm / Hồi / Linh lực), không trùng, đều có trong bộ hình", () => {
    const keys = factCells(
      skillFacts(
        SKILLS_M7.find((s) => s.id === HOA)!,
        1,
        1000,
      ),
    ).map((c) => c.key);
    const icons = keys.map((k) => FACT_ICON[k]);
    expect(icons).toEqual(["suc", "tam", "hoi_chieu", "linh_luc"]);
    expect(new Set(icons).size).toBe(4);
    for (const i of icons) expect(BIEU_TUONG_SO_LIEU).toContain(i);
  });

  it("facts của hàng cùng công thức với dòng chữ đầy đủ (stats)", () => {
    const m = model();
    const r = rowOf(m, HOA);
    expect(r.stats[0]).toContain(r.facts.power.replace("×", ""));
    expect(r.stats.join("|")).toContain(`Hồi chiêu: ${r.facts.cooldown}`);
    expect(r.stats.join("|")).toContain(`Linh lực: ${r.facts.mp} `);
  });

  it("chiêu không gây sát thương -> '—'; hộ thể -> 'Bản thân'", () => {
    const base = SKILLS_M7.find((s) => s.id === HOA)!;
    expect(skillFacts({ ...base, mult: 0 }, 1, 1000).power).toBe("—");
    expect(factCells(skillFacts({ ...base, mult: 0 }, 1, 1000))[0].aria).toBe(
      "Không gây sát thương",
    );
    expect(skillFacts({ ...base, shape: "self" }, 1, 1000).range).toBe("Bản thân");
  });
});

describe("hàng ô chiêu (chạm ô là gắn)", () => {
  it("Kim Đan: ô 2 giữ Hỏa Vân Kiếm, ô 3-4 trống, ô 5 khoá", () => {
    const m = model();
    const tiles = slotTiles(m, rowOf(m, HOA));
    expect(tiles.map((t) => [t.slot, t.state])).toEqual([
      [2, "here"],
      [3, "empty"],
      [4, "empty"],
      [5, "locked"],
    ]);
    expect(tiles[0].sub).toBe("Hỏa Vân Kiếm");
    expect(tiles[0].aria).toBe("Ô 2 đang giữ Hỏa Vân Kiếm. Chạm để gỡ");
    expect(tiles[1].aria).toBe("Ô 3 trống. Chạm để gắn Hỏa Vân Kiếm");
    expect(tiles[3].blocked).toMatch(/chưa mở/);
  });

  it("chọn chiêu khác: ô đang giữ chiêu kia là 'other', aria nói sẽ thay", () => {
    const m = model();
    const tiles = slotTiles(m, rowOf(m, BANG));
    expect(tiles[0].state).toBe("other");
    expect(tiles[0].aria).toBe(
      `Ô 2 đang giữ Hỏa Vân Kiếm. Chạm để thay bằng ${rowOf(m, BANG).name}`,
    );
  });

  it("chưa chọn chiêu nào: nhắc chọn; sổ trống: không có ô nào", () => {
    const m = model();
    expect(slotTiles(m, null)[1].aria).toBe("Ô 3 trống. Chọn một chiêu rồi chạm để gắn");
    expect(slotTiles({ rows: [] }, null)).toEqual([]);
  });

  it("Luyện Khí chỉ mở ô 2: ba ô còn lại khoá", () => {
    const m = model({}, LUYEN_KHI);
    expect(slotTiles(m, rowOf(m, HOA)).map((t) => t.state)).toEqual([
      "here",
      "locked",
      "locked",
      "locked",
    ]);
  });

  it("hành động khi chạm: gắn vào ô trống, thay ở ô có chiêu khác, gỡ ở ô đang giữ chính nó", () => {
    const m = model();
    const hoa = rowOf(m, HOA);
    const bang = rowOf(m, BANG);
    const tilesHoa = slotTiles(m, hoa);
    expect(slotAction(tilesHoa[1], hoa)).toEqual({ kind: "send", slot: 3, skillId: HOA }); // gắn
    expect(slotAction(tilesHoa[0], hoa)).toEqual({ kind: "send", slot: 2, skillId: "" }); // gỡ
    const tilesBang = slotTiles(m, bang);
    expect(slotAction(tilesBang[0], bang)).toEqual({ kind: "send", slot: 2, skillId: BANG }); // thay
  });

  it("ô khoá: báo lý do, KHÔNG gửi; chưa chọn chiêu: nhắc, KHÔNG gửi", () => {
    const m = model();
    const hoa = rowOf(m, HOA);
    const locked = slotTiles(m, hoa)[3];
    const a = slotAction(locked, hoa);
    expect(a.kind).toBe("toast");
    expect(a).toMatchObject({ text: expect.stringMatching(/chưa mở/) });
    expect(slotAction(slotTiles(m, null)[1], null)).toEqual({
      kind: "toast",
      text: "Chọn một chiêu ở trên rồi chạm ô để gắn.",
    });
  });
});

describe("nối vào ui.ts, chunk riêng và CSS (bật mặc định)", () => {
  const ui = read("../ui.ts");
  it("renderSkillsModal nạp chunk menu-moi-cong-phap (bảng cũ đã xoá khi bật mặc định, không còn rẽ theo cờ)", () => {
    const at = ui.indexOf("function renderSkillsModal()");
    const fn = ui.slice(at, ui.indexOf("\n}\n", at));
    expect(fn).toMatch(/skillsMoiRunner\.run\(\(m\) => m\.skillsMoi\.render\(\)/);
    expect(fn).not.toMatch(/skillsRunner|menuMoiOn/);
    expect(ui).toContain("createPanelRunner(menuMoiCongPhap, (m) => m.skillsMoi.init(skillsDeps))");
    expect(ui).toMatch(
      /skillsMoiRunner\.run\(\(m\) => m\.skillsMoi\.reset\(\), \{ load: false \}\)/,
    );
  });

  it("chunk có cửa vào riêng, trần riêng, không chung module với khung; tổng menu-moi-* <= 30 KiB", () => {
    expect(read("../menu-moi-cong-phap.ts")).toContain(
      'export * as skillsMoi from "./panels/skills-moi"',
    );
    expect(read("../panels-loader.ts")).toContain('import("./menu-moi-cong-phap")');
    const budget = JSON.parse(read("../../perf-budget.json")) as {
      static: { lazyOnDemand: Record<string, number> };
    };
    expect(budget.static.lazyOnDemand["menu-moi-cong-phap"]).toBeGreaterThan(0);
    const src = read("./skills-moi.ts");
    // không kéo module mà ui-panels cũng dùng (tách thành chunk vô danh tính vào tổng JS) và không import ui.ts
    expect(src).not.toMatch(/from "\.\.\/(skill-filter|ui)"/);
    expect(src).not.toMatch(/from "\.\/(panel-tabs|skills-modal)"/);
  });

  it("thanh thẻ nhớ chỗ cuộn của lưới chiêu kiểu mới", () => {
    expect(read("./panel-tabs.ts")).toContain('".skm-grid"');
  });

  it("MỌI luật CSS dưới `html.menu-moi`; đích chạm >= 44 px (ô chiêu >= 56, nút >= 48)", () => {
    const css = read("../skills-moi.css").replace(/\/\*[\s\S]*?\*\//g, "");
    const selectors = [...css.matchAll(/([^{}]+)\{[^{}]*\}/g)]
      .flatMap((m) => m[1].replace(/:is\([^)]*\)/g, ":is()").split(","))
      .map((s) => s.trim())
      .filter((s) => s !== "");
    expect(selectors.length).toBeGreaterThan(20);
    for (const s of selectors) expect(s, s).toMatch(/^html\.menu-moi/);
    const min = (sel: string) =>
      Number(
        css.match(
          new RegExp(`${sel.replace(/[.]/g, "\\.")} \\{[^}]*min-height:\\s*(\\d+)px`),
        )?.[1] ?? 0,
      );
    expect(min("html.menu-moi .skm-tile")).toBeGreaterThanOrEqual(44);
    expect(min("html.menu-moi .skm-slot")).toBeGreaterThanOrEqual(56);
    expect(min("html.menu-moi .skm-more")).toBeGreaterThanOrEqual(48);
    expect(min("html.menu-moi .skm-unequip")).toBeGreaterThanOrEqual(48);
    // mục gập "Chưa học": đầu mục / nút hiện thêm >= 48, ô tìm >= 44
    expect(min("html.menu-moi .skm-fold-head")).toBeGreaterThanOrEqual(48);
    expect(min("html.menu-moi .skm-fold-more")).toBeGreaterThanOrEqual(48);
    expect(min("html.menu-moi .skm-fold-find")).toBeGreaterThanOrEqual(44);
  });

  it("mục gập 'Chưa học': dùng mô hình thuần, không đổi vị trí khi vẽ lưới, có thể truy cập bằng bàn phím", () => {
    const src = read("./skills-moi.ts");
    expect(src).toContain('from "../chua-hoc-model"');
    // lưới chỉ thay CON của hộp ô chiêu: mục gập (con riêng của lưới) không bị gỡ khỏi DOM mỗi lần vẽ lại
    expect(src).toContain("d.tiles.replaceChildren(...tiles)");
    expect(src).not.toMatch(/d\.grid\.replaceChildren/);
    expect(src).toContain('head.setAttribute("aria-expanded"');
    expect(src).toContain('head.setAttribute("aria-controls", "skm-fold-body")');
    // đóng bảng thì gập lại, xoá ô tìm, về trang đầu
    expect(src).toMatch(/export function reset\(\)[\s\S]*foldOpen = false;[\s\S]*foldShown = 0;/);
  });
});

// ---------------------------------------------------------------- khung xem trước chiêu (#3875 / #3879)

describe("StageKeeper: khung xem trước chiêu của bảng Công pháp", () => {
  class Host implements StageHost {
    dataset: Record<string, string | undefined> = {};
    removed = 0;
    remove() {
      this.removed++;
    }
  }
  const settle = () => new Promise((r) => setTimeout(r, 0));
  function dung(
    mount?: (h: Host, id: string, level: number) => Promise<{ destroy(): void }> | undefined,
  ) {
    const hosts: Host[] = [];
    const destroys: string[] = [];
    const m =
      mount ??
      ((h: Host, id: string) => {
        h.dataset.xemTruoc = "ready";
        return Promise.resolve({ destroy: () => destroys.push(id) });
      });
    const spy = vi.fn(m);
    const keeper = new StageKeeper<Host>(() => {
      const h = new Host();
      hosts.push(h);
      return h;
    }, spy);
    return { keeper, hosts, destroys, spy };
  }

  it("cùng chiêu + cùng tầng: dùng lại MỘT khung, không nạp lại (hoạt ảnh không khựng khi bảng vẽ lại)", async () => {
    const { keeper, hosts, spy } = dung();
    const a = keeper.get(HOA, 2);
    expect(keeper.get(HOA, 2)).toBe(a);
    expect(keeper.get(HOA, 2)).toBe(a);
    await settle();
    expect(hosts).toHaveLength(1);
    expect(spy).toHaveBeenCalledTimes(1);
    expect(spy).toHaveBeenCalledWith(a, HOA, 2);
  });

  it("đổi chiêu hoặc đổi tầng: khung cũ bị gỡ + huỷ, khung mới được dựng", async () => {
    const { keeper, hosts, destroys } = dung();
    const a = keeper.get(HOA, 2)!;
    await settle();
    const b = keeper.get(BANG, 1)!;
    await settle();
    expect(b).not.toBe(a);
    expect(hosts[0].removed).toBe(1);
    expect(destroys).toEqual([HOA]);
    const c = keeper.get(BANG, 2)!; // cùng chiêu nhưng lên tầng: số bay lên đổi nên dựng lại
    await settle();
    expect(c).not.toBe(b);
    expect(destroys).toEqual([HOA, BANG]);
  });

  it("stop(): gỡ khung và huỷ đúng một lần; gọi lại không làm gì; sau đó get dựng khung mới", async () => {
    const { keeper, hosts, destroys } = dung();
    keeper.get(HOA, 1);
    await settle();
    keeper.stop();
    keeper.stop();
    await settle();
    expect(hosts[0].removed).toBe(1);
    expect(destroys).toEqual([HOA]);
    keeper.get(HOA, 1);
    expect(hosts).toHaveLength(2);
  });

  it("huỷ khi lời hứa nạp CHƯA xong: tay cầm về sau vẫn bị huỷ (không rò canvas / vòng vẽ)", async () => {
    let xong!: (h: { destroy(): void }) => void;
    const destroy = vi.fn();
    const { keeper } = dung(
      () =>
        new Promise((ok) => {
          xong = ok;
        }),
    );
    keeper.get(HOA, 1);
    keeper.stop(); // đổi chiêu / đóng bảng khi chunk còn đang tải
    expect(destroy).not.toHaveBeenCalled();
    xong({ destroy });
    await settle();
    expect(destroy).toHaveBeenCalledTimes(1);
  });

  it("không nạp được (lời hứa bị từ chối): khung đánh dấu `missing`, bảng vẫn chạy, stop() không ném", async () => {
    const { keeper } = dung(() => Promise.reject(new Error("chunk không tải được")));
    const host = keeper.get(HOA, 1)!;
    expect(host.dataset.xemTruoc).toBe("loading"); // giữ chỗ ngay từ đầu
    await settle();
    expect(host.dataset.xemTruoc).toBe("missing");
    expect(() => keeper.stop()).not.toThrow();
  });

  it("cảnh chưa có hàm gắn, hàm trả undefined hoặc ném: không có khung (còn hình biểu tượng), không ném", () => {
    const vo = new StageKeeper<Host>(() => new Host(), undefined);
    expect(vo.get(HOA, 1)).toBeNull();
    const { keeper: chua } = dung(() => undefined);
    expect(chua.get(HOA, 1)).toBeNull();
    const { keeper: nem } = dung(() => {
      throw new Error("chưa có người chơi");
    });
    expect(nem.get(HOA, 1)).toBeNull();
    expect(() => nem.stop()).not.toThrow();
  });
});

describe("nối khung xem trước: lời gọi import() nằm ở cảnh, chunk bảng không import tĩnh", () => {
  it("WorldScene gắn onSkillPreview bằng import lười của xem-truoc-chieu; skills-moi.ts không import module đó", () => {
    const scene = read("../scenes/WorldScene.ts");
    expect(scene).toContain("onSkillPreview: (host, skillId, level) => this.mountSkillPreview(");
    expect(scene).toContain('import("../xem-truoc-chieu")');
    expect(read("../ui.ts")).toContain("onSkillPreview?: (");
    const src = read("./skills-moi.ts");
    expect(src).not.toMatch(/from "\.\.\/xem-truoc-chieu/);
    expect(src).not.toMatch(/import\("\.\.\/xem-truoc-chieu/);
  });

  it("số bay lên = công x hệ số chiêu x hệ số tầng; chiêu không sát thương thì 0 (không hiện số)", () => {
    const fn = read("../scenes/WorldScene.ts");
    const at = fn.indexOf("private mountSkillPreview(");
    const body = fn.slice(at, fn.indexOf("\n  }\n", at));
    expect(body).toContain(
      "statsFor(me.realm, me.tier, me).atk * def.mult * skillDamageMult(level)",
    );
    expect(body).toContain("reducedMotion: getQuality().reducedMotion");
    expect(body).toContain("if (!me) return undefined");
  });

  it("CSS: khung ẩn khi `missing` và chỉ thay ô biểu tượng khi KHÔNG `missing`", () => {
    const css = read("../skills-moi.css").replace(/\/\*[\s\S]*?\*\//g, "");
    expect(css).toMatch(/\.skm-stage\[data-xem-truoc="missing"\] \{\s*display: none;/);
    expect(css).toMatch(
      /\.skm-stage:not\(\[data-xem-truoc="missing"\]\) \+ \.skm-preview \{\s*display: none;/,
    );
  });
});
