// Ba lựa chọn cuối của truyện, phần máy chủ (#1703 lát 10-E bước 2, `systems/final-choice.ts`, thiết kế `docs/THIET_KE_LUA_CHON_CUOI.md`): trạng thái gửi chủ, luật chọn, hàm thuần dựng chân linh,
// câu NPC phản ứng, và hook gửi trạng thái khi trả nhiệm vụ cuối. Luồng đầy đủ qua phòng thật (ghi nguyên tử, từ chối, danh hiệu) ở `rooms/WorldRoom.final-choice.test.ts`.
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  FINAL_CHOICES,
  FINAL_CHOICE_DEFS,
  FINAL_CHOICE_NPC_LINES,
  FINAL_CHOICE_QUEST_ID,
  ITEM_BY_ID,
  NPC_BY_ID,
  achievementsDue,
  getMap,
  newSoul,
  socialCounterOf,
  type FinalChoiceId,
} from "@tien-gioi/shared";
import { addPlayer, makeWorld } from "./test-helpers";
import { grantDue, unlockedTitles } from "./achievements";
import {
  applyFinalChoice,
  finalChoiceReaction,
  finalChoiceRefusal,
  finalChoiceStateOf,
  finalQuestDone,
  grantKeepsake,
  isFirstChoice,
  keepsakeDue,
  parseFinalChoice,
  sendFinalChoiceState,
} from "./final-choice";
import { talk, turnInQuest } from "./npc";

const TMH = getMap("thien_mon_ha")!;
const LAO_DO = NPC_BY_ID["lao_do_ben_cuoi"]!;

/** Người chơi Độ Kiếp ở Thiên Môn Hạ, đứng cạnh Lão Đò, kiếp `kiep`; `done` = đã trả nhiệm vụ cuối ở kiếp này. */
function setup(kiep = 3, done = false) {
  const t = makeWorld(TMH);
  const { p, c } = addPlayer(t.w, "a", 9, 2);
  p.x = LAO_DO.x + 10;
  p.y = LAO_DO.y;
  c.soul = { ...newSoul("a", "t"), kiep };
  if (done) c.quests.done.push(FINAL_CHOICE_QUEST_ID);
  return { ...t, p, c };
}

describe("trạng thái gửi chủ (`finalChoiceStateOf`)", () => {
  it("chưa trả nhiệm vụ: chưa chọn, không được chọn", () => {
    const { c } = setup();
    expect(finalQuestDone(c)).toBe(false);
    expect(finalChoiceStateOf(c)).toEqual({ choice: null, canChoose: false });
    expect(finalChoiceRefusal(c)).toBe("not_ready");
  });

  it("đã trả nhiệm vụ ở kiếp này, chưa từng chọn: được chọn", () => {
    const { c } = setup(3, true);
    expect(finalChoiceStateOf(c)).toEqual({ choice: null, canChoose: true });
    expect(finalChoiceRefusal(c)).toBeNull();
  });

  it("đã chọn Ở KIẾP NÀY: giữ lựa chọn nhưng hết được chọn ('already'); sang kiếp sau (sổ nhiệm vụ dựng lại rỗng) thì chưa được cho tới khi trả lại nhiệm vụ", () => {
    const { c } = setup(3, true);
    c.soul = applyFinalChoice(c.soul, "mo_ra", "2026-11-30T00:00:00Z");
    expect(finalChoiceStateOf(c)).toEqual({ choice: "mo_ra", canChoose: false });
    expect(finalChoiceRefusal(c)).toBe("already");
    // kiếp sau: chân linh kiep 4, nhiệm vụ chưa trả lại
    c.soul = { ...c.soul, kiep: 4 };
    c.quests.done = [];
    expect(finalChoiceStateOf(c)).toEqual({ choice: "mo_ra", canChoose: false });
    expect(finalChoiceRefusal(c)).toBe("not_ready");
    // trả lại nhiệm vụ ở kiếp 4: chọn lại được (đổi ý), lựa chọn cũ vẫn hiện tới khi chọn mới
    c.quests.done.push(FINAL_CHOICE_QUEST_ID);
    expect(finalChoiceStateOf(c)).toEqual({ choice: "mo_ra", canChoose: true });
  });

  it("ở Hoàng Tuyền không chọn được dù đã trả nhiệm vụ ('limbo')", () => {
    const { c } = setup(3, true);
    c.limbo = { credited: false } as unknown as typeof c.limbo;
    expect(finalChoiceRefusal(c)).toBe("limbo");
    expect(finalChoiceStateOf(c).canChoose).toBe(false);
  });
});

describe("gửi trạng thái (`sendFinalChoiceState`)", () => {
  it("không quiet: luôn gửi đúng MỘT tin cho đúng chủ; chủ lạ thì không gửi gì", () => {
    const { w, finalChoiceStates } = setup(3, true);
    sendFinalChoiceState(w, "a");
    expect(finalChoiceStates).toEqual([{ sid: "a", msg: { choice: null, canChoose: true } }]);
    sendFinalChoiceState(w, "khong-co");
    expect(finalChoiceStates).toHaveLength(1);
  });

  it("quiet (lúc vào phòng): bỏ qua khi mặc định (chưa chọn, chưa được chọn), gửi khi đã chọn hoặc được chọn", () => {
    const a = setup(3, false);
    sendFinalChoiceState(a.w, "a", true);
    expect(a.finalChoiceStates).toHaveLength(0);
    const b = setup(3, true);
    sendFinalChoiceState(b.w, "a", true);
    expect(b.finalChoiceStates).toHaveLength(1);
    const c = setup(4, false);
    c.c.soul = applyFinalChoice({ ...c.c.soul, kiep: 3 }, "dung_nhin", "t");
    sendFinalChoiceState(c.w, "a", true);
    expect(c.finalChoiceStates).toEqual([
      { sid: "a", msg: { choice: "dung_nhin", canChoose: false } },
    ]);
  });
});

describe("parseFinalChoice: tin client không tin được", () => {
  it("chỉ nhận ba id; mọi thứ khác -> undefined (kể cả id ăn nhầm thuộc tính Object)", () => {
    for (const id of FINAL_CHOICES) expect(parseFinalChoice({ choice: id })).toBe(id);
    for (const bad of [
      null,
      undefined,
      "phong_tiep",
      42,
      [],
      {},
      { choice: "" },
      { choice: 1 },
      { choice: "constructor" },
      { choice: "__proto__" },
      { choice: "toString" },
      { choice: "PHONG_TIEP" },
      { choice: ["mo_ra"] },
    ])
      expect(parseFinalChoice(bad), JSON.stringify(bad)).toBeUndefined();
  });
});

describe("applyFinalChoice (hàm thuần dựng chân linh)", () => {
  const at = "2026-11-30T12:00:00.000Z";

  it("lưu lựa chọn + kiếp + lúc chọn, đặt bộ đếm `choice:<id>` = 1, KHÔNG đổi bản cũ, giữ nguyên mọi trường khác", () => {
    for (const id of FINAL_CHOICES) {
      const s = { ...newSoul("a", "t"), kiep: 5, duyen: 77 };
      const before = JSON.stringify(s);
      const n = applyFinalChoice(s, id, at);
      expect(JSON.stringify(s)).toBe(before); // thuần: không sửa đầu vào
      expect(n.finalChoice).toEqual({ choice: id, kiep: 5, at });
      expect(socialCounterOf(n.social, FINAL_CHOICE_DEFS[id].counter)).toBe(1);
      expect(n.kiep).toBe(5);
      expect(n.duyen).toBe(77);
    }
  });

  it("cùng grantDue: mỗi lựa chọn mở ĐÚNG thành tựu + danh hiệu của nó, KHÔNG mở của lựa chọn khác", () => {
    for (const id of FINAL_CHOICES) {
      const def = FINAL_CHOICE_DEFS[id];
      const n = applyFinalChoice({ ...newSoul("a", "t"), kiep: 2 }, id, at);
      expect(achievementsDue(n.social).map((a) => a.id)).toContain(def.achievementId);
      const r = grantDue(n, at);
      expect(r.granted).toContain(def.achievementId);
      expect(unlockedTitles(r.soul.social).has(def.titleId)).toBe(true);
      for (const other of FINAL_CHOICES.filter((x) => x !== id))
        expect(unlockedTitles(r.soul.social).has(FINAL_CHOICE_DEFS[other].titleId), other).toBe(
          false,
        );
    }
  });

  it("đổi ý ở kiếp sau: ghi đè lựa chọn hiện tại nhưng bộ đếm + danh hiệu CŨ giữ mãi, mở thêm cái mới", () => {
    let s = newSoul("a", "t");
    s = { ...s, kiep: 2 };
    s = grantDue(applyFinalChoice(s, "phong_tiep", at), at).soul;
    s = { ...s, kiep: 3 };
    s = grantDue(applyFinalChoice(s, "mo_ra", at), at).soul;
    expect(s.finalChoice).toEqual({ choice: "mo_ra", kiep: 3, at });
    expect(socialCounterOf(s.social, "choice:phong_tiep")).toBe(1);
    expect(socialCounterOf(s.social, "choice:mo_ra")).toBe(1);
    const titles = unlockedTitles(s.social);
    expect(titles.has("fcp") && titles.has("fcm")).toBe(true);
  });

  it("chọn lại ĐÚNG lựa chọn cũ ở kiếp sau: bộ đếm kiểu `max` không tăng (vẫn 1), không cấp thành tựu hai lần", () => {
    let s = { ...newSoul("a", "t"), kiep: 2 };
    s = grantDue(applyFinalChoice(s, "dung_nhin", at), at).soul;
    s = { ...s, kiep: 3 };
    const r = grantDue(applyFinalChoice(s, "dung_nhin", at), at);
    expect(socialCounterOf(r.soul.social, "choice:dung_nhin")).toBe(1);
    expect(r.granted).toEqual([]);
  });

  it("id lạ (hàng rào thứ hai): trả lại đúng chân linh cũ, không ghi gì", () => {
    const s = newSoul("a", "t");
    expect(applyFinalChoice(s, "constructor" as FinalChoiceId, at)).toBe(s);
  });
});

describe('vật phẩm kỷ niệm: sổ "đã nhận" và trao (#1703 lát 10-E)', () => {
  const at = "2026-11-30T12:00:00.000Z";
  const countOf = (c: ReturnType<typeof setup>["c"], id: string) =>
    c.inv.reduce((n, sl) => n + (sl?.itemId === id ? sl.qty : 0), 0);

  it("`isFirstChoice` / `keepsakeDue`: lần đầu chọn lựa chọn đó thì được; chọn lại đúng lựa chọn cũ ở kiếp sau thì KHÔNG; sang lựa chọn khác thì được", () => {
    const s0 = { ...newSoul("a", "t"), kiep: 2 };
    expect(isFirstChoice(s0, "mo_ra")).toBe(true);
    const s1 = applyFinalChoice(s0, "mo_ra", at);
    expect(keepsakeDue(s0, s1, "mo_ra")).toBe(true);
    const k3 = { ...s1, kiep: 3 };
    expect(isFirstChoice(k3, "mo_ra")).toBe(false);
    expect(keepsakeDue(k3, applyFinalChoice(k3, "mo_ra", at), "mo_ra")).toBe(false); // trao một lần mỗi (linh hồn, lựa chọn)
    expect(keepsakeDue(k3, applyFinalChoice(k3, "phong_tiep", at), "phong_tiep")).toBe(true); // đổi ý: món của lựa chọn MỚI
    expect(isFirstChoice(s0, "constructor" as FinalChoiceId)).toBe(false);
  });

  it("sổ KHÔNG ghi được (đầy khoá bộ đếm: `socialTrack` bỏ qua im lặng) thì KHÔNG trao: ưu tiên mất hơn nhân đôi", () => {
    const counters: Record<string, number> = {};
    for (let i = 0; i < 256; i++) counters[`k${i}`] = 1;
    const base = newSoul("a", "t");
    const full = { ...base, kiep: 2, social: { ...base.social!, counters } };
    const next = applyFinalChoice(full, "dung_nhin", at);
    expect(next.finalChoice?.choice).toBe("dung_nhin"); // lựa chọn vẫn được lưu
    expect(socialCounterOf(next.social, "choice:dung_nhin")).toBe(0); // nhưng sổ không ghi được
    expect(isFirstChoice(full, "dung_nhin")).toBe(true);
    expect(keepsakeDue(full, next, "dung_nhin")).toBe(false);
  });

  it("`grantKeepsake`: ba lựa chọn trao ba món KHÁC nhau, mỗi lần đúng một cái vào túi; tin báo túi gửi cho chủ", () => {
    const seen = new Set<string>();
    for (const id of FINAL_CHOICES) {
      const t = setup(3, true);
      expect(grantKeepsake(t.w, "a", id)).toBe(FINAL_CHOICE_DEFS[id].keepsakeId);
      expect(countOf(t.c, FINAL_CHOICE_DEFS[id].keepsakeId)).toBe(1);
      expect(t.invs.length).toBeGreaterThan(0);
      seen.add(FINAL_CHOICE_DEFS[id].keepsakeId);
    }
    expect(seen.size).toBe(3);
  });

  it("túi đầy: món RƠI dưới chân người chơi, chỉ chủ nhặt được trước; túi không có món đó", () => {
    const t = setup(3, true);
    const full = ITEM_BY_ID["hoi_huyet_dan"];
    t.c.inv = t.c.inv.map(() => ({ itemId: full.id, qty: full.stack }));
    expect(grantKeepsake(t.w, "a", "phong_tiep")).toBe("an_phong_tiep");
    expect(countOf(t.c, "an_phong_tiep")).toBe(0);
    const loot = [...t.w.state.loot.values()].find((l) => l.itemId === "an_phong_tiep");
    expect(loot, "món phải rơi xuống đất").toBeDefined();
    expect(loot!.qty).toBe(1);
    expect(loot!.owner).toBe("a"); // chỉ chủ nhặt được trước
  });

  it("người chơi / lựa chọn không hợp lệ: không trao gì", () => {
    const t = setup(3, true);
    expect(grantKeepsake(t.w, "khong-co", "mo_ra")).toBeNull();
    expect(grantKeepsake(t.w, "a", "constructor" as FinalChoiceId)).toBeNull();
    expect(countOf(t.c, "an_mo_ra")).toBe(0);
  });
});

describe("NPC phản ứng theo lựa chọn hiện tại", () => {
  // Lời chào thường chọn NGẪU NHIÊN một dòng biến thể (`greetingLines`): cố định để so sánh hai lần nói chuyện
  afterEach(() => vi.restoreAllMocks());
  const fixedGreeting = () => vi.spyOn(Math, "random").mockReturnValue(0);

  const lines = (
    w: ReturnType<typeof setup>["w"],
    dialogs: ReturnType<typeof setup>["dialogs"],
  ) => {
    fixedGreeting();
    talk(w, "a", LAO_DO.id);
    expect(dialogs).toHaveLength(1);
    return dialogs[0].msg.lines;
  };

  it("`finalChoiceReaction`: có câu cho bốn NPC Bến Cuối x ba lựa chọn; chưa chọn / NPC khác -> undefined", () => {
    const { c } = setup(3, true);
    expect(finalChoiceReaction(c, "lao_do_ben_cuoi")).toBeUndefined(); // chưa chọn
    for (const id of FINAL_CHOICES) {
      c.soul = applyFinalChoice(c.soul, id, "t");
      for (const npc of Object.keys(FINAL_CHOICE_NPC_LINES))
        expect(finalChoiceReaction(c, npc), `${npc}/${id}`).toBe(FINAL_CHOICE_NPC_LINES[npc][id]);
      expect(finalChoiceReaction(c, "tho_ren_ben_cuoi")).toBeUndefined();
    }
  });

  it("chưa chọn: lời thoại Lão Đò KHÔNG có câu phản ứng nào", () => {
    const { w, dialogs } = setup(3, true);
    const got = lines(w, dialogs);
    for (const id of FINAL_CHOICES)
      expect(got, id).not.toContain(FINAL_CHOICE_NPC_LINES.lao_do_ben_cuoi[id]);
  });

  it("đã chọn: câu phản ứng là dòng ĐẦU của hộp thoại, các dòng cũ vẫn còn nguyên phía sau", () => {
    for (const id of FINAL_CHOICES) {
      const base = setup(3, true);
      const sans = lines(base.w, base.dialogs);
      const t = setup(3, true);
      t.c.soul = applyFinalChoice(t.c.soul, id, "t");
      const got = lines(t.w, t.dialogs);
      expect(got[0], id).toBe(FINAL_CHOICE_NPC_LINES.lao_do_ben_cuoi[id]);
      expect(got.slice(1), id).toEqual(sans);
    }
  });

  it("NPC không có câu (thợ rèn Bến Cuối) không bị chèn gì dù đã chọn", () => {
    fixedGreeting();
    const rèn = NPC_BY_ID["tho_ren_ben_cuoi"]!;
    const a = setup(3, true);
    a.p.x = rèn.x + 10;
    a.p.y = rèn.y;
    talk(a.w, "a", rèn.id);
    const sans = a.dialogs[0].msg.lines;
    const b = setup(3, true);
    b.c.soul = applyFinalChoice(b.c.soul, "mo_ra", "t");
    b.p.x = rèn.x + 10;
    b.p.y = rèn.y;
    talk(b.w, "a", rèn.id);
    expect(b.dialogs[0].msg.lines).toEqual(sans);
  });
});

describe("trả nhiệm vụ cuối gửi trạng thái cho chủ", () => {
  it("trả `thien_mon_ha_chan_tuong` xong: tin `finalChoiceState` có canChoose = true, và nhiệm vụ nằm trong `done`", () => {
    const { w, c, finalChoiceStates } = setup(3, false);
    c.quests.active.push({ id: FINAL_CHOICE_QUEST_ID, step: 3, count: 0 });
    turnInQuest(w, "a", FINAL_CHOICE_QUEST_ID);
    expect(c.quests.done).toContain(FINAL_CHOICE_QUEST_ID);
    expect(finalChoiceStates).toEqual([{ sid: "a", msg: { choice: null, canChoose: true } }]);
  });

  it("trả nhiệm vụ KHÁC không gửi `finalChoiceState` (tin chỉ gắn với nhiệm vụ cuối)", () => {
    const { w, c, finalChoiceStates } = setup(3, false);
    c.quests.active.push({ id: "thien_mon_ha_cong_bac", step: 99, count: 0 });
    turnInQuest(w, "a", "thien_mon_ha_cong_bac");
    expect(finalChoiceStates).toHaveLength(0);
  });
});
