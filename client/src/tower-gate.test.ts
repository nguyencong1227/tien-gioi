import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import {
  TOWER_DAILY_FLOORS,
  TOWER_FLOORS,
  TOWER_FLOOR_NAMES,
  TOWER_FLOOR_TIME_MS,
  TOWER_ROLE_NAMES,
  TOWER_PARTY_MAX,
  TOWER_PARTY_MIN,
  TOWER_SEGMENT_FLOORS,
  parseTowerEnter,
  towerFloorOf,
} from "@tien-gioi/shared";
import {
  clampGateSelection,
  esc,
  gateFloorDetail,
  TOWER_GATE_GREETING,
  gateOpenFloor,
  towerEnterPayload,
  towerGateGridHtml,
  towerGateView,
} from "./tower-gate";
import { TOWER_ELEMENT_NAMES, readTowerBest } from "./tower";

describe("readTowerBest (tin soul không tin)", () => {
  it("đọc tầng cao nhất, kẹp 0..TOWER_FLOORS và làm tròn xuống", () => {
    expect(readTowerBest({ tower: 7 })).toBe(7);
    expect(readTowerBest({ tower: 7.9 })).toBe(7);
    expect(readTowerBest({ tower: 9999 })).toBe(TOWER_FLOORS);
    expect(readTowerBest({ tower: -3 })).toBe(0);
    expect(readTowerBest({ tower: TOWER_FLOORS })).toBe(TOWER_FLOORS);
  });

  it("mảng mang thuộc tính riêng `tower` cũng không phải tin soul hợp lệ -> 0", () => {
    expect(readTowerBest(Object.assign([], { tower: 7 }))).toBe(0);
    expect(readTowerBest({ tower: 7 })).toBe(7);
  });

  it("thiếu khoá / sai kiểu / không hữu hạn / không phải object / khoá thừa kế -> 0", () => {
    for (const bad of [
      undefined,
      null,
      0,
      "7",
      [],
      [7],
      {},
      { tower: "7" },
      { tower: null },
      { tower: Number.NaN },
      { tower: Infinity },
      { tower: -Infinity },
      { tower: {} },
      Object.create({ tower: 7 }),
    ])
      expect(readTowerBest(bad), JSON.stringify(bad)).toBe(0);
  });
});

describe("gateOpenFloor / clampGateSelection", () => {
  it("tầng mở = best + 1, không quá tầng cuối; best lạ coi như 0", () => {
    expect(gateOpenFloor(0)).toBe(1);
    expect(gateOpenFloor(12)).toBe(13);
    expect(gateOpenFloor(TOWER_FLOORS)).toBe(TOWER_FLOORS);
    expect(gateOpenFloor(TOWER_FLOORS + 50)).toBe(TOWER_FLOORS);
    expect(gateOpenFloor(Number.NaN)).toBe(1);
    expect(gateOpenFloor(-5)).toBe(1);
  });

  it("chọn tầng được kẹp vào 1..tầng mở; không phải số thì chọn tầng mở", () => {
    expect(clampGateSelection(5, 13)).toBe(5);
    expect(clampGateSelection(99, 13)).toBe(13);
    expect(clampGateSelection(0, 13)).toBe(1);
    expect(clampGateSelection(-4, 13)).toBe(1);
    expect(clampGateSelection(7.8, 13)).toBe(7);
    for (const bad of [undefined, null, "5", Number.NaN, Infinity, {}])
      expect(clampGateSelection(bad, 13)).toBe(13);
  });
});

describe("towerGateView", () => {
  it("chưa thắng tầng nào: chỉ tầng 1 mở, chọn sẵn tầng 1, tám đoạn đủ 40 tầng", () => {
    const v = towerGateView(0);
    expect(v.openFloor).toBe(1);
    expect(v.selected).toBe(1);
    expect(v.segments).toHaveLength(Math.ceil(TOWER_FLOORS / TOWER_SEGMENT_FLOORS));
    const all = v.segments.flatMap((s) => s.floors);
    expect(all.map((f) => f.n)).toEqual(Array.from({ length: TOWER_FLOORS }, (_, i) => i + 1));
    expect(all.filter((f) => f.open).map((f) => f.n)).toEqual([1]);
    expect(all.some((f) => f.won)).toBe(false);
    expect(v.progressText).toBe("Chưa thắng tầng nào · vào được tầng 1.");
  });

  it("đã thắng tới 12: mở 1..13, đã thắng 1..12, chọn sẵn tầng 13", () => {
    const v = towerGateView(12);
    expect(v.openFloor).toBe(13);
    expect(v.selected).toBe(13);
    const all = v.segments.flatMap((s) => s.floors);
    expect(all.filter((f) => f.open).length).toBe(13);
    expect(all.filter((f) => f.won).length).toBe(12);
    expect(all.find((f) => f.n === 13)).toMatchObject({ open: true, won: false });
    expect(all.find((f) => f.n === 14)).toMatchObject({ open: false, won: false });
    expect(v.progressText).toBe(`Đã thắng tới tầng 12 / ${TOWER_FLOORS} · vào được tới tầng 13.`);
  });

  it("đã leo hết tháp: mở cả 40, báo đã leo hết", () => {
    const v = towerGateView(TOWER_FLOORS);
    expect(v.openFloor).toBe(TOWER_FLOORS);
    expect(v.segments.flatMap((s) => s.floors).every((f) => f.open && f.won)).toBe(true);
    expect(v.progressText).toContain("đã leo hết tháp");
  });

  it("giữ lựa chọn của người chơi nếu còn mở; chọn tầng chưa mở bị kẹp xuống tầng mở", () => {
    expect(towerGateView(12, 5).selected).toBe(5);
    expect(towerGateView(12, 30).selected).toBe(13);
    expect(towerGateView(12, 0).selected).toBe(1);
  });

  it("tên, hệ, loại từng tầng khớp towerFloorOf; tiêu đề đoạn có hệ và dải tầng", () => {
    const v = towerGateView(40);
    for (const seg of v.segments)
      for (const f of seg.floors) {
        const d = towerFloorOf(f.n)!;
        expect(f.name).toBe(d.name);
        expect(f.name).toBe(TOWER_FLOOR_NAMES[f.n - 1]);
        expect(f.element).toBe(d.element);
        expect(f.kind).toBe(d.kind);
      }
    expect(v.segments[0].title).toMatch(/^Đoạn 1 · Hệ \S+ \(tầng 1-5\)$/);
    expect(v.segments[7].title).toMatch(/\(tầng 36-40\)$/);
  });

  it("điều kiện vào nêu đúng cỡ đội, cảnh giới, đội trưởng và trần thưởng ngày", () => {
    const t = towerGateView(0).requirementText;
    expect(t).toContain(`${TOWER_PARTY_MIN}-${TOWER_PARTY_MAX} người`);
    expect(t).toContain("Nguyên Anh");
    expect(t).toContain("chỉ đội trưởng");
    expect(t).toContain(`${TOWER_DAILY_FLOORS} tầng`);
  });

  it("best rác (NaN, âm, quá lớn) vẫn dựng được", () => {
    expect(towerGateView(Number.NaN).openFloor).toBe(1);
    expect(towerGateView(-9).openFloor).toBe(1);
    expect(towerGateView(1e9).openFloor).toBe(TOWER_FLOORS);
  });
});

describe("gateFloorDetail", () => {
  it("tả tầng: tên, hệ, loại, hạn (phút)", () => {
    const f = towerFloorOf(5)!;
    const d = gateFloorDetail(5)!;
    expect(d).toContain("Tầng 5:");
    expect(d).toContain(f.name);
    expect(d).toContain("Trùm đoạn");
    expect(d).toMatch(/hạn \d+(\.\d+)? phút\.$/);
  });

  it("nêu đủ hệ (tên tiếng Việt), loại và hạn tính bằng phút đúng bảng hạn của từng loại tầng", () => {
    for (const n of [1, 3, 5, 24, 40]) {
      const f = towerFloorOf(n)!;
      const d = gateFloorDetail(n)!;
      expect(d, `tầng ${n}`).toContain(`Hệ ${TOWER_ELEMENT_NAMES[f.element]}`);
      expect(d).toContain(TOWER_ROLE_NAMES[f.kind]);
      expect(d).toContain(`hạn ${TOWER_FLOOR_TIME_MS[f.kind] / 60_000} phút.`);
    }
  });

  it("số tầng sai -> undefined", () => {
    for (const bad of [0, 41, 1.5, Number.NaN, -1]) expect(gateFloorDetail(bad)).toBeUndefined();
  });
});

describe("towerGateGridHtml", () => {
  const html = towerGateGridHtml(towerGateView(12, 13));

  it("mỗi tầng một ô radio cùng một nhóm; tầng chưa mở disabled; đúng MỘT ô checked (tầng đang chọn)", () => {
    expect([...html.matchAll(/<input type="radio" name="tower-floor"/g)]).toHaveLength(
      TOWER_FLOORS,
    );
    expect([...html.matchAll(/ disabled/g)]).toHaveLength(TOWER_FLOORS - 13);
    const checked = [...html.matchAll(/value="(\d+)"[^>]*checked/g)].map((m) => Number(m[1]));
    expect(checked).toEqual([13]);
    expect(html).toContain('value="14" aria-label="Tầng 14');
    expect(/value="14"[^>]*disabled/.test(html)).toBe(true);
    expect(/value="13"[^>]*disabled/.test(html)).toBe(false);
  });

  it("ô được chọn là tầng `selected` của view, không phải tầng mở mới nhất", () => {
    const g = towerGateGridHtml(towerGateView(12, 5));
    expect([...g.matchAll(/value="(\d+)"[^>]*checked/g)].map((m) => Number(m[1]))).toEqual([5]);
  });

  it("nhãn đọc màn hình nêu tầng, tên, hệ, loại và trạng thái (đã thắng / chưa mở)", () => {
    expect(html).toMatch(/aria-label="Tầng 1: [^"]+, đã thắng"/);
    expect(html).toMatch(/aria-label="Tầng 14: [^"]+, chưa mở"/);
    expect(html).not.toMatch(/aria-label="Tầng 13: [^"]*(đã thắng|chưa mở)"/);
  });

  it("tám đoạn, mỗi đoạn có legend", () => {
    expect([...html.matchAll(/<fieldset class="tg-seg"/g)]).toHaveLength(8);
    expect([...html.matchAll(/<legend>Đoạn \d · Hệ /g)]).toHaveLength(8);
  });

  it("tên nhóm radio và chuỗi từ view được thoát HTML", () => {
    expect(towerGateGridHtml(towerGateView(0), 'x"><img src=x>')).not.toContain("<img");
    const evil = towerGateView(0);
    evil.segments[0].title = '<b onclick="x">Đoạn</b>';
    evil.segments[0].floors[0].name = '"><script>alert(1)</script>';
    const out = towerGateGridHtml(evil);
    expect(out).not.toContain("<script>");
    expect(out).not.toContain("<b onclick");
    expect(esc(`<a href="x" onclick='y'>&</a>`)).toBe(
      "&lt;a href=&quot;x&quot; onclick=&#39;y&#39;&gt;&amp;&lt;/a&gt;",
    );
  });
});

describe("towerEnterPayload", () => {
  it("tầng mở được: tin đọc lại được bằng parseTowerEnter của máy chủ", () => {
    const m = towerEnterPayload("thu_mon_vo_nhai", 13, 12);
    expect(m).toEqual({ npcId: "thu_mon_vo_nhai", floor: 13 });
    expect(parseTowerEnter(m)).toEqual(m);
    expect(towerEnterPayload("thu_mon_vo_nhai", 1, 0)).toEqual({
      npcId: "thu_mon_vo_nhai",
      floor: 1,
    });
    expect(towerEnterPayload("thu_mon_vo_nhai", TOWER_FLOORS, TOWER_FLOORS)).toBeDefined();
  });

  it("tầng CHƯA mở theo best -> không gửi", () => {
    expect(towerEnterPayload("thu_mon_vo_nhai", 14, 12)).toBeUndefined();
    expect(towerEnterPayload("thu_mon_vo_nhai", 2, 0)).toBeUndefined();
  });

  it("best rác (NaN / âm) coi như chưa thắng tầng nào: chỉ tầng 1 được gửi", () => {
    expect(towerEnterPayload("thu_mon_vo_nhai", 1, Number.NaN)).toEqual({
      npcId: "thu_mon_vo_nhai",
      floor: 1,
    });
    expect(towerEnterPayload("thu_mon_vo_nhai", 1, -7)).toBeDefined();
    expect(towerEnterPayload("thu_mon_vo_nhai", 2, Number.NaN)).toBeUndefined();
    expect(towerEnterPayload("thu_mon_vo_nhai", 41, 1e9)).toBeUndefined();
  });

  it("id NPC hoặc số tầng sai kiểu -> không gửi (không ném)", () => {
    for (const npc of [undefined, null, 5, "", "Thu_Mon", "x y", "a".repeat(60), {}])
      expect(towerEnterPayload(npc, 1, 0), String(npc)).toBeUndefined();
    for (const floor of [0, 41, 1.5, Number.NaN, "1", null, undefined, -2])
      expect(towerEnterPayload("thu_mon_vo_nhai", floor, 40), String(floor)).toBeUndefined();
  });
});

describe("nối dây (canh mã nguồn)", () => {
  const read = (rel: string) => readFileSync(new URL(rel, import.meta.url), "utf8");
  const ui = read("./ui.ts");
  const panel = read("./panels/tower-gate.ts");
  const scene = read("./scenes/WorldScene.ts");
  const html = read("../index.html");
  const css = read("./style.css");

  it("index.html: hộp chọn tầng là hộp thoại có tiêu đề, lưới, chi tiết vùng thông báo và hai nút", () => {
    const box = /<section\s+id="tower-gate-modal"[\s\S]*?<\/section>/.exec(html)?.[0] ?? "";
    expect(box).toContain('role="dialog"');
    expect(box).toContain('aria-modal="true"');
    expect(box).toContain('aria-labelledby="tg-title"');
    for (const id of [
      "tg-title",
      "tg-progress",
      "tg-greeting",
      "tg-req",
      "tg-grid",
      "tg-detail",
      "tg-enter",
      "tg-close",
    ])
      expect(box, id).toContain(`id="${id}"`);
    expect(box).toContain('aria-live="polite"');
  });

  it("ui.ts: soul -> tầng cao nhất qua readTowerBest; đóng đi qua closeAllModals và Esc (closeTopModal); mở / đóng chỉ là vỏ mỏng gọi chunk lười", () => {
    expect(ui).toContain("soulTowerBest = readTowerBest(soul)");
    expect(ui).toMatch(/case "tower-gate-modal":\s*this\.toggleTowerGate\(false\);\s*return true;/);
    expect(ui).toMatch(
      /if \(towerGateOpen\) \{\s*this\.toggleTowerGate\(false\);\s*closedAny = true;/,
    );
    expect(ui).toMatch(/ready\?\.towerGate\.hide\(\);/);
    expect(ui).toMatch(/if \(towerGateOpen\) p\.towerGate\.show\(\);/);
    expect(ui).toContain("peekUiPanels()?.towerGate.refresh()");
  });

  it("NẠP LƯỜI: hộp chọn tầng nằm ở panels/tower-gate.ts (chunk ui-panels), ui.ts KHÔNG import tĩnh tower-gate / tower-gate-ui / panels", () => {
    expect(read("./ui-panels.ts")).toContain('export * as towerGate from "./panels/tower-gate";');
    for (const m of ["./tower-gate", "./tower-gate-ui", "./panels/tower-gate", "./ui-panels"])
      expect(ui).not.toMatch(new RegExp(`from "${m}"`));
    for (const code of [
      "fillTowerGateGrid",
      "towerGateView",
      "towerEnterPayload",
      "gateFloorDetail",
    ])
      expect(ui, code).not.toContain(code);
  });

  it("panels/tower-gate.ts: mở / đóng đi qua modalStack + focus; nút vào chỉ gửi tin đã qua towerEnterPayload (tầng chưa mở / id lạ thì không gửi) rồi đóng hộp", () => {
    expect(panel).toContain("modalStack.push(MODAL_ID)");
    expect(panel).toContain("modalStack.remove(MODAL_ID)");
    expect(panel).toContain("focusModal($(MODAL_ID))");
    expect(panel).toContain("returnFocus()");
    expect(panel).toMatch(
      /const msg = towerEnterPayload\(d\.getNpc\(\), selected, d\.getBest\(\)\);\s*if \(!msg\) return;[\s\S]*?d\.requestClose\(\);\s*d\.onEnter\(msg\);/,
    );
    expect(panel).not.toMatch(/from "\.\.\/ui"/);
  });

  it("panels/tower-gate.ts: lời chào là hằng của client (client cắt lời thoại NPC khỏi bản dựng, không được đọc)", () => {
    expect(TOWER_GATE_GREETING.length).toBeGreaterThan(20);
    expect(TOWER_GATE_GREETING).not.toMatch(/[\u4e00-\u9fff]/);
    expect(panel).toContain('$("tg-greeting").textContent = TOWER_GATE_GREETING');
    expect(panel).not.toMatch(/\.dialog\[0\]/);
  });

  it("KHÔNG tự dùng innerHTML ở ui.ts / panel (lưới dựng ở tower-gate-ui.ts)", () => {
    expect(
      ui.slice(ui.indexOf("toggleTowerGate(force"), ui.indexOf("isTowerGateOpen()")),
    ).not.toMatch(/innerHTML/);
    expect(panel).not.toMatch(/innerHTML/);
    expect(panel).toContain("fillTowerGateGrid(");
  });

  it("WorldScene: Thủ Môn trong TOWER_NPCS mở hộp chọn tầng, gửi towerEnter, chặn bấm xuyên và tự đóng khi rời tầm", () => {
    expect(scene).toMatch(
      /if \(TOWER_NPCS\.includes\(this\.closestNpcId\)\) \{\s*ui\.openTowerGate\(this\.closestNpcId\);\s*return;/,
    );
    expect(scene).toMatch(
      /onTowerEnter: \(msg\) => !this\.isReconnecting && this\.room\.send\(TOWER_MSG\.enter, msg\)/,
    );
    expect(scene).toContain("ui.isTowerGateOpen() ||");
    // tự đóng khi rời tầm CHỈ với hộp mở cho một Thủ Môn thật (TOWER_NPCS): hộp thử `?tower=mock` mở cho NPC khác không bị đóng ở khung kế
    expect(scene).toMatch(
      /ui\.isTowerGateOpen\(\) &&\s*TOWER_NPCS\.includes\(ui\.getTowerGateNpc\(\)\) &&\s*bestNpc\?\.id !== ui\.getTowerGateNpc\(\)/,
    );
  });

  it("CSS: ô tầng >= 40 px, ô chưa mở mờ, ô chọn nổi bật, vòng focus bàn phím", () => {
    const cell = /\.tg-cell \{([^}]*)\}/.exec(css)?.[1] ?? "";
    expect(Number(/min-width:\s*(\d+)px/.exec(cell)?.[1])).toBeGreaterThanOrEqual(40);
    expect(Number(/min-height:\s*(\d+)px/.exec(cell)?.[1])).toBeGreaterThanOrEqual(40);
    const locked = Number(/\.tg-cell\.locked \{[^}]*opacity:\s*([\d.]+)/.exec(css)?.[1]);
    expect(locked).toBeLessThan(0.7); // ô chưa mở phải MỜ rõ rệt so với ô mở
    expect(locked).toBeGreaterThan(0);
    expect(css).toMatch(/\.tg-cell:has\(input:checked\)/);
    expect(css).toMatch(/\.tg-cell:has\(input:focus-visible\)/);
  });
});
