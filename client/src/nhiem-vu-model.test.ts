// Mô hình thẻ của bảng Nhiệm vụ kiểu mới (`nhiem-vu-model.ts`), dùng nhiệm vụ THẬT của game (id ổn định của chuỗi đầu).
import { questDefAny, type InvSlot, type QuestCtx, type QuestProgress } from "@tien-gioi/shared";
import { describe, expect, it } from "vitest";
import { cardFrac, questCards, readyCardCount } from "./nhiem-vu-model";

const ctx = (inv: (InvSlot | null)[] = [], realm = 0, tier = 0): QuestCtx => ({ realm, tier, inv });
const prog = (id: string, step = 0, count = 0): QuestProgress =>
  ({ id, step, count }) as QuestProgress;
const bag = (itemId: string, qty: number): InvSlot[] => [{ itemId, qty }];

describe("questCards: thẻ từng loại bước", () => {
  it("bước gặp NPC: không có thanh tiến độ (null), hình là NPC phải gặp, người giao có toạ độ để chỉ đường", () => {
    const [c] = questCards([prog("nhap_the")], ctx());
    expect(c.frac).toBeNull();
    expect(c.aim.art).toEqual({ kind: "npc", id: "duoc_su" });
    expect(c.giver).toEqual({ id: "truong_tran", name: expect.any(String) });
    expect(c.giver!.name).not.toBe("truong_tran");
    expect(c.canNav).toBe(true);
    expect(c.ready).toBe(false);
    expect(c.kind).toBe("main");
    expect(c.rewards.map((r) => r.text)[0]).toBe("15 tu vi");
    expect(c.rewards.some((r) => r.itemId === "hoi_huyet_dan")).toBe(true);
  });

  it("hạ quái: tiến độ = đã hạ / cần (client không tự tính), hình là loài quái", () => {
    const def = questDefAny("lang_hai")!;
    expect(def.steps[0]).toMatchObject({ kind: "kill", monster: "lang", count: 10 });
    const [c] = questCards([prog("lang_hai", 0, 4)], ctx());
    expect(c.frac).toBeCloseTo(0.4, 5);
    expect(c.aim.art).toEqual({ kind: "mon", id: "lang" });
    expect(c.aim.text).toBe("4/10");
    expect(c.step).toContain("4/10");
    expect(c.ready).toBe(false);
  });

  it("thu thập: tiến độ đếm theo TÚI hiện tại, kẹp trong [0, 1]", () => {
    expect(
      cardFrac(questDefAny("nop_nanh")!, prog("nop_nanh", 0, 0), ctx(bag("nanh_soi", 2))),
    ).toBeCloseTo(0.4, 5);
    expect(
      cardFrac(questDefAny("nop_nanh")!, prog("nop_nanh", 0, 0), ctx(bag("nanh_soi", 99))),
    ).toBe(1);
    expect(cardFrac(questDefAny("nop_nanh")!, prog("nop_nanh", 0, 0), ctx())).toBe(0);
  });

  it("đã qua hết bước và đủ đồ: sẵn sàng trả, thanh đầy, hình là NPC giao, chữ 'Về trả'", () => {
    const [c] = questCards([prog("nop_nanh", 1, 0)], ctx(bag("nanh_soi", 5)));
    expect(c.ready).toBe(true);
    expect(c.frac).toBe(1);
    expect(c.aim).toEqual({ art: { kind: "npc", id: "cao_thi" }, text: "Về trả" });
    expect(c.aria).toContain("Đã đủ, về trả");
  });

  it("đã qua hết bước nhưng lỡ vứt đồ thu thập: KHÔNG sẵn sàng, thanh theo bước thu thập thiếu, chữ nói rõ còn thiếu gì", () => {
    const [c] = questCards([prog("nop_nanh", 1, 0)], ctx(bag("nanh_soi", 2)));
    expect(c.ready).toBe(false);
    expect(c.frac).toBeCloseTo(0.4, 5);
    expect(c.step).toContain("2/5");
  });

  it("bước đả tọa đếm giây; bước lên cảnh giới không đếm", () => {
    expect(cardFrac(questDefAny("tinh_toa")!, prog("tinh_toa", 0, 15), ctx())).toBeCloseTo(0.5, 5);
    expect(cardFrac(questDefAny("tinh_toa")!, prog("tinh_toa", 1, 0), ctx())).toBeNull();
  });
});

describe("questCards: thứ tự, id lạ, đếm", () => {
  it("sẵn sàng trả lên đầu; rồi chính tuyến, việc phụ, hằng ngày; cùng hạng giữ thứ tự nhận", () => {
    const active = [
      prog("lang_hai", 0, 1),
      prog("nop_nanh", 1, 0),
      prog("nhap_the"),
      prog("thanh_lo_tram"),
    ];
    const cards = questCards(active, ctx(bag("nanh_soi", 5)));
    expect(cards.map((c) => c.id)).toEqual(["nop_nanh", "nhap_the", "thanh_lo_tram", "lang_hai"]);
    expect(cards.map((c) => c.ready)).toEqual([true, false, false, false]);
    expect(readyCardCount(cards)).toBe(1);
    expect(cards.at(-1)!.kind).toBe("daily");
  });

  it("id nhiệm vụ lạ bị bỏ, danh sách rỗng thì trả rỗng, không sửa đầu vào", () => {
    const active = [prog("không_tồn_tại"), prog("constructor"), prog("nhap_the")];
    const copy = JSON.stringify(active);
    expect(questCards(active, ctx()).map((c) => c.id)).toEqual(["nhap_the"]);
    expect(JSON.stringify(active)).toBe(copy);
    expect(questCards([], ctx())).toEqual([]);
    expect(readyCardCount([])).toBe(0);
  });

  it("câu đọc có tên nhiệm vụ, loại, người giao, bước và thưởng (hình chỉ trang trí)", () => {
    const [c] = questCards([prog("lang_hai", 0, 1)], ctx());
    for (const part of [c.title, "Hằng ngày", c.giver!.name, c.step, "Thưởng:"])
      expect(c.aria).toContain(part);
  });
});
