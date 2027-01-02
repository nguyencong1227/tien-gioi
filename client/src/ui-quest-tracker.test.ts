import { readFileSync } from "node:fs";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  ITEM_BY_ID,
  MONSTER_BY_ID,
  NPC_BY_ID,
  QUESTS,
  emptyInventory,
  realmLabel,
  type QuestCtx,
  type QuestDef,
  type QuestProgress,
} from "@tien-gioi/shared";
import {
  BreakReadyWatcher,
  describeStep,
  doingSitGuidance,
  doingTinhToa,
  renderQuestTrackerView,
  SitGuidanceLatch,
  SitInterruptWatcher,
  SitIntroWatcher,
  SitStepWatcher,
} from "./ui-quest-tracker";
import { QUEST_KIND_BADGE, questKind, questReadyText } from "./quest-log";

const ctx = (): QuestCtx => ({ realm: 0, tier: 0, inv: emptyInventory() });
const firstWith = (kind: string): QuestDef => {
  const d = QUESTS.find((q) => q.steps[0]?.kind === kind);
  if (!d) throw new Error(`không có nhiệm vụ nào bắt đầu bằng bước ${kind}`);
  return d;
};

describe("doingSitGuidance (làm nổi nút Đả tọa — mục 129 bước 3)", () => {
  it("true khi đang làm tinh_toa ở bước sit (bước 0)", () => {
    expect(doingSitGuidance([{ id: "tinh_toa", step: 0, count: 5 }])).toBe(true);
  });
  it("false khi tinh_toa đã qua bước sit (bước 1 — sang đạt cảnh giới)", () => {
    expect(doingSitGuidance([{ id: "tinh_toa", step: 1, count: 0 }])).toBe(false);
  });
  it("false khi không có nhiệm vụ tinh_toa hoặc chưa nhận nhiệm vụ", () => {
    expect(doingSitGuidance([{ id: "nanh_soi_ren_kiem", step: 0, count: 0 }])).toBe(false);
    expect(doingSitGuidance([])).toBe(false);
  });
});

describe("SitStepWatcher (báo xong bước đả tọa — mục 129 bước 3)", () => {
  it("true MỘT lần khi tinh_toa vừa từ bước sit (0) sang bước kế (1), KHÔNG báo lại", () => {
    const w = new SitStepWatcher();
    expect(w.update([{ id: "tinh_toa", step: 0, count: 5 }])).toBe(false); // lập mốc
    expect(w.update([{ id: "tinh_toa", step: 1, count: 0 }])).toBe(true); // vừa xong bước sit
    expect(w.update([{ id: "tinh_toa", step: 1, count: 0 }])).toBe(false); // KHÔNG báo lại
  });
  it("KHÔNG báo nếu đã ở bước kế từ trước (ngồi xong rồi mới vào phòng / qua cổng)", () => {
    const w = new SitStepWatcher();
    expect(w.update([{ id: "tinh_toa", step: 1, count: 0 }])).toBe(false);
    expect(w.update([{ id: "tinh_toa", step: 2, count: 0 }])).toBe(false);
  });
  it("KHÔNG báo nếu chưa có nhiệm vụ tinh_toa", () => {
    const w = new SitStepWatcher();
    expect(w.update([])).toBe(false);
    expect(w.update([{ id: "nanh_soi_ren_kiem", step: 0, count: 0 }])).toBe(false);
  });
  it("KHÔNG báo lại khi sang kiếp mới: luân hồi đặt lại sổ nhiệm vụ về bước 0 rồi làm xong lần nữa — chỉ báo MỘT lần (mục 129 điểm 2)", () => {
    const w = new SitStepWatcher();
    // Kiếp 1: vào bước sit rồi xong
    expect(w.update([{ id: "tinh_toa", step: 0, count: 5 }])).toBe(false);
    expect(w.update([{ id: "tinh_toa", step: 1, count: 0 }])).toBe(true); // báo lần 1
    // Kiếp 2: luân hồi đặt lại c.quests → tinh_toa về bước 0, ngồi xong lại
    expect(w.update([])).toBe(false); // sổ trống (đang đặt lại)
    expect(w.update([{ id: "tinh_toa", step: 0, count: 5 }])).toBe(false); // về bước sit
    expect(w.update([{ id: "tinh_toa", step: 1, count: 0 }])).toBe(false); // KHÔNG báo lại kiếp 2
  });
});

describe("SitIntroWatcher (câu giới thiệu cách ngồi — mục 129 bước 3 điểm 1)", () => {
  it("true MỘT lần khi vừa vào bước đả tọa (tinh_toa bước 0), KHÔNG báo lại", () => {
    const w = new SitIntroWatcher();
    expect(w.update([])).toBe(false); // chưa có nhiệm vụ
    expect(w.update([{ id: "tinh_toa", step: 0, count: 5 }])).toBe(true); // vừa vào bước sit → giới thiệu
    expect(w.update([{ id: "tinh_toa", step: 0, count: 9 }])).toBe(false); // KHÔNG báo lại
  });
  it("KHÔNG báo nếu đã qua bước sit (vào phòng đã ở bước kế)", () => {
    const w = new SitIntroWatcher();
    expect(w.update([{ id: "tinh_toa", step: 1, count: 0 }])).toBe(false);
  });
  it("KHÔNG báo lại khi sang kiếp mới: tinh_toa trở lại bước 0 ở kiếp sau nhưng đã giới thiệu kiếp trước rồi (mục 129 điểm 2)", () => {
    const w = new SitIntroWatcher();
    expect(w.update([{ id: "tinh_toa", step: 0, count: 5 }])).toBe(true); // kiếp 1: giới thiệu
    expect(w.update([])).toBe(false); // luân hồi đặt lại
    expect(w.update([{ id: "tinh_toa", step: 0, count: 3 }])).toBe(false); // kiếp 2: KHÔNG giới thiệu lại
  });
});

describe("SitGuidanceLatch (chặn lặp gợi ý khi sang kiếp — mục 129 bước 3 điểm 2)", () => {
  it("hasCompleted sai khi chưa ngồi xong, đúng một lần complete() rồi luôn đúng", () => {
    const l = new SitGuidanceLatch();
    expect(l.hasCompleted).toBe(false);
    l.complete();
    expect(l.hasCompleted).toBe(true);
    l.complete(); // gọi lại không ảnh hưởng
    expect(l.hasCompleted).toBe(true);
  });
});

describe("SitInterruptWatcher (nhắc ngồi lại khi cử động giữa chừng — mục 129 bước 3)", () => {
  it("true MỘT lần khi vừa đang ngồi rồi dừng (meditating true→false), KHÔNG báo lại khi tiếp tục ngồi", () => {
    const w = new SitInterruptWatcher();
    expect(w.update(false, true)).toBe(false); // chưa ngồi
    expect(w.update(true, true)).toBe(false); // đang ngồi, lập mốc
    expect(w.update(false, true)).toBe(true); // cử động giữa chừng → nhắc
    expect(w.update(false, true)).toBe(false); // KHÔNG báo lại
    expect(w.update(true, true)).toBe(false); // ngồi lại
  });
  it("KHÔNG báo nếu dừng ngồi khi đã qua bước sit (doingSit=false — xong bước rồi)", () => {
    const w = new SitInterruptWatcher();
    expect(w.update(true, true)).toBe(false); // đang ngồi ở bước sit
    expect(w.update(false, false)).toBe(false); // xong bước, KHÔNG nhắc ngồi lại
  });
  it("KHÔNG báo nếu chưa từng ngồi (chỉ ngồi lướt qua / không ở bước sit)", () => {
    const w = new SitInterruptWatcher();
    // doingSit=false: không làm bước sit → KHÔNG theo dõi
    expect(w.update(true, false)).toBe(false);
    expect(w.update(false, false)).toBe(false);
    // chưa ngồi mà đang làm bước sit: ngồi rồi dừng nhưng chưa từng "đang ngồi" ở lượt trước
    expect(w.update(true, true)).toBe(false);
  });
});

describe("doingTinhToa (đang làm nhiệm vụ tinh_toa ở bước nào đó — mục 129 bước 3)", () => {
  it("true khi có tinh_toa ở bất kỳ bước nào (sit hay đạt cảnh giới)", () => {
    expect(doingTinhToa([{ id: "tinh_toa", step: 0, count: 5 }])).toBe(true);
    expect(doingTinhToa([{ id: "tinh_toa", step: 1, count: 0 }])).toBe(true);
  });
  it("false khi không có tinh_toa hoặc chưa nhận nhiệm vụ", () => {
    expect(doingTinhToa([{ id: "nanh_soi_ren_kiem", step: 0, count: 0 }])).toBe(false);
    expect(doingTinhToa([])).toBe(false);
  });
});

describe("BreakReadyWatcher (nhắc Đột phá khi tu vi đầy — mục 129 bước 3)", () => {
  it("true MỘT lần khi canBreak vừa false→true, KHÔNG báo lại khi vẫn khả dụng", () => {
    const w = new BreakReadyWatcher();
    expect(w.update(false)).toBe(false); // chưa đủ điều kiện
    expect(w.update(true)).toBe(true); // vừa đầy → nhắc
    expect(w.update(true)).toBe(false); // KHÔNG báo lại
  });
  it("báo lại nếu hết khả dụng rồi đầy trở lại (đột phá thất bại hao tu vi, rồi đầy lại)", () => {
    const w = new BreakReadyWatcher();
    expect(w.update(true)).toBe(true); // đầy lần 1
    expect(w.update(false)).toBe(false); // đột phá (thất bại) → hết đầy
    expect(w.update(true)).toBe(true); // đầy lại → nhắc lần 2
  });
  it("báo MỘT lần nếu từ đầu phiên đã khả dụng (vào phòng / đăng nhập đã đầy tu vi ở bậc cuối)", () => {
    const w = new BreakReadyWatcher();
    expect(w.update(true)).toBe(true); // lập phiên đã sẵn sàng → nhắc một lần
    expect(w.update(true)).toBe(false); // KHÔNG báo lại
  });
});

describe("describeStep (chữ bước đang làm của nhiệm vụ)", () => {
  it("kill: 'Hạ <tên quái>: có / cần', chưa sẵn sàng", () => {
    const def = firstWith("kill");
    const s = def.steps[0] as { monster: string; count: number };
    const r = describeStep(def, { id: def.id, step: 0, count: 2 }, ctx());
    expect(r.ready).toBe(false);
    expect(r.text).toBe(`Hạ ${MONSTER_BY_ID[s.monster]?.name ?? s.monster}: 2/${s.count}`);
  });

  it("collect: 'Thu thập <tên đồ>: có / cần' tính theo túi đồ, không theo `count`", () => {
    const def = firstWith("collect");
    const s = def.steps[0] as { itemId: string; count: number };
    const r = describeStep(def, { id: def.id, step: 0, count: 0 }, ctx());
    expect(r.ready).toBe(false);
    expect(r.text).toBe(`Thu thập ${ITEM_BY_ID[s.itemId]?.name ?? s.itemId}: 0/${s.count}`);
  });

  it("talk: 'Tới nói chuyện với <tên NPC>'", () => {
    const def = firstWith("talk");
    const s = def.steps[0] as { npcId: string };
    const r = describeStep(def, { id: def.id, step: 0, count: 0 }, ctx());
    expect(r).toEqual({
      text: `Tới nói chuyện với ${NPC_BY_ID[s.npcId]?.name ?? s.npcId}`,
      ready: false,
    });
  });

  it("reachRealm: 'Đạt <cảnh giới>'", () => {
    const def = QUESTS.find((q) => q.steps.some((s) => s.kind === "reachRealm"));
    if (!def) return; // dữ liệu hiện không có nhiệm vụ cảnh giới: không có gì để kiểm
    const idx = def.steps.findIndex((s) => s.kind === "reachRealm");
    const s = def.steps[idx] as { realm: number; tier: number };
    const r = describeStep(def, { id: def.id, step: idx, count: 0 }, ctx());
    expect(r.text).toBe(`Đạt ${realmLabel(s.realm, s.tier)}`);
    expect(r.ready).toBe(false);
  });

  it("đã qua hết các bước và đủ điều kiện (không bước thu thập thiếu đồ): sẵn sàng trả, chữ lấy từ questReadyText", () => {
    const def = QUESTS.find((q) => q.steps.every((s) => s.kind !== "collect"))!;
    const prog: QuestProgress = { id: def.id, step: def.steps.length, count: 0 };
    const r = describeStep(def, prog, ctx());
    expect(r.ready).toBe(true);
    expect(r.text).toBe(questReadyText(def));
  });

  it("đã qua hết các bước nhưng bước thu thập thiếu đồ (lỡ vứt): KHÔNG ready, nói rõ còn thiếu đồ gì và có / cần", () => {
    const def = QUESTS.find((q) => q.steps.some((s) => s.kind === "collect"))!;
    const st = def.steps.find((s) => s.kind === "collect") as { itemId: string; count: number };
    const prog: QuestProgress = { id: def.id, step: def.steps.length, count: 0 };
    const r = describeStep(def, prog, ctx());
    expect(r.ready).toBe(false);
    expect(r.text).toBe(`Cần đủ ${ITEM_BY_ID[st.itemId]!.name}: 0/${st.count} để trả nhiệm vụ`);
  });

  it("thiếu MỘT PHẦN đồ: số 'có' theo túi thật; đủ rồi thì sẵn sàng trả như cũ", () => {
    const def = QUESTS.find((q) => q.steps.some((s) => s.kind === "collect" && s.count >= 2))!;
    const st = def.steps.find((s) => s.kind === "collect" && s.count >= 2) as {
      itemId: string;
      count: number;
    };
    const prog: QuestProgress = { id: def.id, step: def.steps.length, count: 0 };
    const inv = emptyInventory();
    inv[0] = { itemId: st.itemId, qty: st.count - 1 };
    const part = describeStep(def, prog, { realm: 0, tier: 0, inv });
    expect(part.ready).toBe(false);
    expect(part.text).toContain(`${st.count - 1}/${st.count}`);
    // đủ đồ cho MỌI bước thu thập: sẵn sàng trả (chữ do questReadyText)
    const full = emptyInventory();
    def.steps.forEach((s, i) => {
      if (s.kind === "collect") full[i] = { itemId: s.itemId, qty: s.count };
    });
    expect(describeStep(def, prog, { realm: 0, tier: 0, inv: full })).toEqual({
      text: questReadyText(def),
      ready: true,
    });
  });

  it("hai bước thu thập, một bước đã đủ đồ: nói đúng món CÒN THIẾU (không nhắc món đã đủ)", () => {
    const base = QUESTS.find((q) => q.steps.some((s) => s.kind === "collect"))!;
    const [a, b] = Object.keys(ITEM_BY_ID).slice(0, 2) as [string, string];
    const def: QuestDef = {
      ...base,
      steps: [
        { kind: "collect", itemId: a, count: 2 },
        { kind: "collect", itemId: b, count: 3 },
      ],
    };
    const inv = emptyInventory();
    inv[0] = { itemId: a, qty: 2 }; // món A đủ, món B chưa có
    const r = describeStep(def, { id: def.id, step: 2, count: 0 }, { realm: 0, tier: 0, inv });
    expect(r.ready).toBe(false);
    expect(r.text).toBe(`Cần đủ ${ITEM_BY_ID[b]!.name}: 0/3 để trả nhiệm vụ`);
    expect(r.text).not.toContain(ITEM_BY_ID[a]!.name);
  });

  it("bước không tồn tại (tiến độ hỏng, vượt quá số bước nhưng chưa đủ điều kiện trả): 'Đã hoàn thành'", () => {
    const def = firstWith("collect");
    // step < steps.length thì có bước; tạo trường hợp step âm: `def.steps[-1]` không có
    const r = describeStep(def, { id: def.id, step: -1, count: 0 }, ctx());
    expect(r).toEqual({ text: "Đã hoàn thành", ready: true });
  });
});

// ---------- DOM giả đủ dùng cho renderQuestTrackerView ----------
class FakeEl {
  className = "";
  textContent = "";
  title = "";
  hidden = false;
  style: Record<string, string> = {};
  children: FakeEl[] = [];
  handlers = new Map<string, (e: unknown) => void>();
  private cls = new Set<string>();
  classList = {
    toggle: (c: string, on: boolean) => void (on ? this.cls.add(c) : this.cls.delete(c)),
    contains: (c: string) => this.cls.has(c),
  };
  append(...k: FakeEl[]) {
    this.children.push(...k);
  }
  replaceChildren() {
    this.children = [];
  }
  addEventListener(t: string, h: (e: unknown) => void) {
    this.handlers.set(t, h);
  }
}

function stubDom() {
  const byId: Record<string, FakeEl> = {};
  for (const id of ["quest-tracker-list", "qt-count", "qt-hint", "quest-tracker", "qt-toggle"])
    byId[id] = new FakeEl();
  vi.stubGlobal("document", {
    getElementById: (id: string) => byId[id] ?? null,
    createElement: () => new FakeEl(),
  });
  return byId;
}

afterEach(() => vi.unstubAllGlobals());

describe("renderQuestTrackerView (bảng theo dõi nhiệm vụ HUD)", () => {
  const A = QUESTS[0]!;
  const B = QUESTS[1]!;
  const prog = (d: QuestDef): QuestProgress => ({ id: d.id, step: 0, count: 0 });
  const run = (active: QuestProgress[], trackingId: string | null) => {
    const dom = stubDom();
    const onTrack = vi.fn();
    const out = renderQuestTrackerView({ active, trackingId, ctx: ctx(), onTrack });
    return { dom, onTrack, out };
  };
  const items = (dom: Record<string, FakeEl>) => dom["quest-tracker-list"]!.children;

  it("không có nhiệm vụ: gợi ý một dòng, khung 'empty', không số đếm, KHÔNG đổi nhiệm vụ theo dõi", () => {
    const { dom, out } = run([], "id_cu");
    expect(out).toBe("id_cu");
    expect(items(dom)).toHaveLength(1);
    expect(items(dom)[0]!.textContent).toMatch(/^Chưa nhận nhiệm vụ/);
    expect(dom["quest-tracker"]!.classList.contains("empty")).toBe(true);
    expect(dom["qt-count"]!.textContent).toBe("");
    expect(dom["qt-hint"]!.hidden).toBe(true);
    expect(dom["qt-toggle"]!.title).toMatch(/^Chưa nhận nhiệm vụ/);
  });

  it("có nhiệm vụ: số đếm ở tiêu đề, gợi ý hiện, khung không 'empty', mỗi nhiệm vụ một thẻ", () => {
    const { dom } = run([prog(A), prog(B)], A.id);
    expect(dom["qt-count"]!.textContent).toBe(" (2)");
    expect(dom["qt-hint"]!.hidden).toBe(false);
    expect(dom["quest-tracker"]!.classList.contains("empty")).toBe(false);
    expect(dom["qt-toggle"]!.title).toBe("Thu gọn / mở bảng nhiệm vụ");
    expect(items(dom)).toHaveLength(2);
  });

  it("chưa theo dõi / theo dõi một nhiệm vụ không còn: tự chọn nhiệm vụ ĐẦU TIÊN và trả id đó", () => {
    expect(run([prog(A), prog(B)], null).out).toBe(A.id);
    expect(run([prog(A), prog(B)], "khong_con").out).toBe(A.id);
  });

  it("đang theo dõi một nhiệm vụ còn trong sổ: giữ nguyên và chỉ thẻ đó mang lớp 'tracking'", () => {
    const { dom, out } = run([prog(A), prog(B)], B.id);
    expect(out).toBe(B.id);
    expect(items(dom).map((e) => e.className.includes("tracking"))).toEqual([false, true]);
  });

  it("thẻ có tên, huy hiệu loại nhiệm vụ và chữ bước", () => {
    const { dom } = run([prog(A)], A.id);
    const card = items(dom)[0]!;
    const [titleRow, step] = card.children;
    expect(titleRow!.children[0]!.textContent).toBe(A.title);
    expect(titleRow!.children[1]!.textContent).toBe(QUEST_KIND_BADGE[questKind(A)]);
    expect(step!.textContent).toBe(describeStep(A, prog(A), ctx()).text);
  });

  it("nhiệm vụ lạ (id không có trong bảng) bị bỏ qua, không làm hỏng danh sách", () => {
    const { dom } = run([{ id: "khong_co_that", step: 0, count: 0 }, prog(B)], null);
    expect(items(dom)).toHaveLength(1);
  });

  it("chạm một thẻ: chặn mặc định và báo onTrack với đúng id nhiệm vụ", () => {
    const { dom, onTrack } = run([prog(A), prog(B)], A.id);
    const e = { preventDefault: vi.fn() };
    items(dom)[1]!.handlers.get("pointerdown")!(e);
    expect(e.preventDefault).toHaveBeenCalledTimes(1);
    expect(onTrack).toHaveBeenCalledWith(B.id);
    expect(onTrack).toHaveBeenCalledTimes(1);
  });
});

/** Thân của một phương thức / hàm trong `src` bắt đầu ở `head` (tới dòng đóng đầu tiên cùng mức thụt). */
function bodyOf(src: string, head: string): string {
  const start = src.indexOf(head);
  expect(start, `không thấy ${head}`).toBeGreaterThan(0);
  const indent = /^\s*/.exec(src.slice(src.lastIndexOf("\n", start) + 1))![0];
  const end = src.indexOf(`\n${indent}}`, start);
  return src.slice(start, end);
}

describe("nối vào ui.ts (canh MÃ NGUỒN: hành vi thật do check-quest-log / check-hud / check-sect-hall kiểm bằng Chrome)", () => {
  const ui = readFileSync(new URL("./ui.ts", import.meta.url), "utf8");

  it("renderQuestTracker gán lại nhiệm vụ theo dõi từ giá trị `renderQuestTrackerView` trả về (tự chọn mặc định phải được nhớ)", () => {
    expect(ui).toMatch(/trackingQuestId = renderQuestTrackerView\(\{/);
  });

  it("chạm thẻ giữ ĐÚNG thứ tự cũ: đặt nhiệm vụ theo dõi, vẽ lại, rồi báo cảnh (onTrackQuest)", () => {
    expect(ui).toMatch(
      /onTrack: \(id\) => \{\s*trackingQuestId = id;\s*renderQuestTracker\(\);\s*callbacks\?\.onTrackQuest\?\.\(id\);\s*\},/,
    );
  });

  it("ui.ts không còn bản sao của describeStep / vẽ thẻ (một nơi duy nhất) và sổ nhiệm vụ dùng describeStep với bối cảnh hiện tại", () => {
    expect(ui).not.toMatch(/function describeStep\(/);
    expect(ui).not.toMatch(/className = "qt-item/);
    // thẻ "Đang làm" của sổ nhiệm vụ do `nhiem-vu-model.ts` dựng, vẫn qua describeStep với bối cảnh hiện tại
    const model = readFileSync(new URL("./nhiem-vu-model.ts", import.meta.url), "utf-8");
    expect(model).toMatch(/describeStep\(def, prog, ctx\)/);
  });

  it("gắn SitInterruptWatcher vào HUD update: nhắc ngồi lại theo meditating + doingSitGuidance (mục 129 bước 3)", () => {
    expect(ui).toMatch(
      /sitInterruptWatcher\.update\(p\.meditating, doingSitGuidance\(questLog\.active\)\)/,
    );
  });

  it("gắn BreakReadyWatcher vào HUD update: nhắc Đột phá theo canBreak + doingTinhToa (mục 129 bước 3)", () => {
    expect(ui).toMatch(/breakReadyWatcher\.update\(canBreak && doingTinhToa\(questLog\.active\)\)/);
  });

  it("làm nổi nút Đả tọa #sk-med (chỉ lớp hint trên nút sẵn có, KHÔNG thêm phần tử bố cục) khi đang theo dõi bước sit, tắt theo latch + bỏ theo dõi (mục 129 bước 3)", () => {
    // Gợi ý 2a: highlight là lớp CSS trên nút #sk-med HIỆN CÓ — không tạo phần tử bố cục mới, nên không làm hỏng HUD ở điện thoại dọc / ngang.
    // Gate theo `trackingQuestId === "tinh_toa"` (bỏ theo dõi = tắt, điểm 3) VÀ `!sitGuidanceLatch.hasCompleted` (đã ngồi xong kiếp trước = không lặp, điểm 2).
    expect(ui).toMatch(
      /\$\("sk-med"\)\.classList\.toggle\(\s*"hint",\s*doingSitGuidance\(questLog\.active\) &&\s*trackingQuestId === "tinh_toa" &&\s*!sitGuidanceLatch\.hasCompleted,?\s*\)/,
    );
    // Lớp pulse `#sk-med.hint` hiện trong style.css (giống `.sk.ready`), chạy cùng keyframes `pulse`.
    const css = readFileSync(new URL("style.css", import.meta.url), "utf-8");
    expect(css).toMatch(/#sk-med\.hint \{\s*animation: pulse /);
  });

  it("gợi ý chỉ hiện khi ĐANG THEO DÕI tinh_toa: bỏ theo dõi là tắt nhấp nháy + hết nhắc (tắt được — mục 129 điểm 3)", () => {
    // Cả bốn gợi ý (nút, câu ngồi, nhắc ngồi lại, nhắc Đột phá) đều gate theo `trackingQuestId === "tinh_toa"` nên đổi theo dõi nhiệm vụ khác là tắt hết.
    expect(ui).toMatch(/trackingQuestId === "tinh_toa" &&[\s\S]*!sitGuidanceLatch\.hasCompleted/s);
    expect(ui).toMatch(/trackingQuestId === "tinh_toa" &&[\s\S]*sitIntroWatcher\.update/s);
    expect(ui).toMatch(/trackingQuestId === "tinh_toa" &&[\s\S]*sitInterruptWatcher\.update/s);
    expect(ui).toMatch(/trackingQuestId === "tinh_toa" &&[\s\S]*breakReadyWatcher\.update/s);
  });

  it("giới thiệu câu ngồi kèm phím (Z/4) khi vừa vào bước đả tọa, điện thoại chỉ hiện nút (mục 129 bước 3 điểm 1 + 5)", () => {
    // PC ghi phím Z / 4; điện thoại (form=phone) chỉ hiện nút — KHÔNG ghi phím. Gate theo latch: đã ngồi xong kiếp trước thì khỏi giới thiệu lại.
    expect(ui).toMatch(/sitIntroWatcher\.update\(questLog\.active\)/);
    expect(ui).toMatch(/getDisplay\(\)\.form === "phone"/);
    expect(ui).toMatch(/bấm Z \(hoặc 4\) để ngồi/);
    expect(ui).toMatch(/chạm nút Đả tọa để ngồi/);
  });

  it("nhắc Đột phá chỉ ghi phím V khi có bàn phím, điện thoại chỉ hiện nút (mục 129 bước 3 điểm 5)", () => {
    // Điện thoại: KHÔNG ghi "(phím V)"; máy tính: có ghi. Cả hai gate theo latch để không lặp khi sang kiếp.
    expect(ui).toMatch(/chạm Đột phá để bước vào cảnh giới mới/);
    expect(ui).toMatch(/bấm Đột phá \(phím V\) để bước vào cảnh giới mới/);
  });

  it("renderQuestTracker() đứng TRƯỚC khối giới thiệu câu ngồi: người mới nhận tinh_toa (chưa theo dõi) vẫn thấy câu ở gói quests ĐẦU (A review #3519 — lỗi thứ tự)", () => {
    // renderQuestTrackerView tự gán trackingQuestId = active[0] khi chưa chọn / không còn; khối giới thiệu gate theo trackingQuestId === "tinh_toa".
    // Lỗi cũ: renderQuestTracker() để SAU khối giới thiệu → trackingQuestId còn null / id cũ ở gói quests đầu → KHÔNG có câu giới thiệu (chỉ hiện gói sau, thường đã đang ngồi).
    // Đột biến đảo thứ tự (đưa renderQuestTracker() về cuối onQuests) phải ĐỎ ca này.
    const quests = bodyOf(ui, "onQuests(m: QuestsMsg) {");
    const draw = quests.indexOf("renderQuestTracker()");
    const intro = quests.indexOf("sitIntroWatcher.update(questLog.active)");
    expect(draw, "không thấy renderQuestTracker() trong onQuests").toBeGreaterThan(-1);
    expect(
      intro,
      "không thấy sitIntroWatcher.update(questLog.active) trong onQuests",
    ).toBeGreaterThan(-1);
    expect(draw).toBeLessThan(intro); // vẽ bảng (gán trackingQuestId mặc định) TRƯỚC khi khối intro đọc trackingQuestId
  });
});
