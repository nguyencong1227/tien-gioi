// Mô hình thẻ của bảng Nhiệm vụ kiểu mới (`nhiem-vu-model.ts`), dùng nhiệm vụ THẬT của game (id ổn định của chuỗi đầu).
import {
  DEFAULT_MAP_ID,
  ITEM_BY_ID,
  NPC_BY_ID,
  NPC_RANGE,
  questDefAny,
  type InvSlot,
  type QuestCtx,
  type QuestProgress,
} from "@tien-gioi/shared";
import { describe, expect, it } from "vitest";
import {
  cardFrac,
  questCards,
  readyCardCount,
  turnInHere,
  turnInLabel,
  type Spot,
} from "./nhiem-vu-model";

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

describe("turnInHere: Trả N nhiệm vụ ở đây", () => {
  const spotOf = (id: string): Spot | undefined =>
    Object.hasOwn(NPC_BY_ID, id)
      ? { x: NPC_BY_ID[id].x, y: NPC_BY_ID[id].y, mapId: NPC_BY_ID[id].mapId ?? DEFAULT_MAP_ID }
      : undefined;
  const nameOf = (id: string) => ITEM_BY_ID[id]?.name ?? id;
  // ba nhiệm vụ ĐÃ ĐỦ: nhap_the (Trưởng trấn), lang_hai và nop_nanh (cùng Bảng cáo thị)
  const cards = () =>
    questCards(
      [prog("lang_hai", 1), prog("nop_nanh", 1), prog("nhap_the", 1)],
      ctx(bag("nanh_soi", 5)),
    );
  const near = (id: string, dy = 10): Spot => ({
    x: spotOf(id)!.x,
    y: spotOf(id)!.y + dy,
    mapId: DEFAULT_MAP_ID,
  });
  const none = new Set<string>();

  it("đứng gần người giao nào thì chỉ nhiệm vụ của người đó (theo thứ tự thẻ: chính tuyến trước)", () => {
    const c = cards();
    expect(c.map((x) => x.id)).toEqual(["nhap_the", "lang_hai", "nop_nanh"]);
    expect(turnInHere(c, near("cao_thi"), spotOf, NPC_RANGE, none, nameOf).ids).toEqual([
      "lang_hai",
      "nop_nanh",
    ]);
    expect(turnInHere(c, near("truong_tran"), spotOf, NPC_RANGE, none, nameOf).ids).toEqual([
      "nhap_the",
    ]);
  });

  it("ngoài tầm, khác bản đồ, chưa có vị trí, vị trí hỏng: không có gì", () => {
    const c = cards();
    const far: Spot = {
      x: spotOf("cao_thi")!.x,
      y: spotOf("cao_thi")!.y + NPC_RANGE + 1,
      mapId: DEFAULT_MAP_ID,
    };
    expect(turnInHere(c, far, spotOf, NPC_RANGE, none, nameOf).ids).toEqual([]);
    expect(
      turnInHere(c, { ...near("cao_thi"), mapId: "bản_đồ_khác" }, spotOf, NPC_RANGE, none, nameOf)
        .ids,
    ).toEqual([]);
    expect(turnInHere(c, undefined, spotOf, NPC_RANGE, none, nameOf).ids).toEqual([]);
    expect(
      turnInHere(c, { x: Number.NaN, y: 0, mapId: DEFAULT_MAP_ID }, spotOf, NPC_RANGE, none, nameOf)
        .ids,
    ).toEqual([]);
  });

  it("đúng mép tầm thì còn tính, quá một chút thì không", () => {
    const c = cards();
    const edge = { ...near("cao_thi", 0), y: spotOf("cao_thi")!.y + NPC_RANGE };
    expect(turnInHere(c, edge, spotOf, NPC_RANGE, none, nameOf).ids).toEqual([
      "lang_hai",
      "nop_nanh",
    ]);
    expect(
      turnInHere(c, { ...edge, y: edge.y + 0.5 }, spotOf, NPC_RANGE, none, nameOf).ids,
    ).toEqual([]);
  });

  it("nhiệm vụ chưa đủ không tính; nhiệm vụ không có NPC (tông môn) không tính", () => {
    const c = questCards([prog("lang_hai", 0, 3), prog("nop_nanh", 1)], ctx(bag("nanh_soi", 5)));
    expect(turnInHere(c, near("cao_thi"), spotOf, NPC_RANGE, none, nameOf).ids).toEqual([
      "nop_nanh",
    ]);
    expect(turnInHere(c, near("cao_thi"), () => undefined, NPC_RANGE, none, nameOf).ids).toEqual(
      [],
    );
  });

  it("món cần NỘP đang khoá: nhiệm vụ đó bị loại và tên món ghi MỘT lần (máy chủ từ chối trả món khoá)", () => {
    const c = cards();
    const r = turnInHere(c, near("cao_thi"), spotOf, NPC_RANGE, new Set(["nanh_soi"]), nameOf);
    expect(r.ids).toEqual(["lang_hai"]);
    expect(r.lockedNames).toEqual([nameOf("nanh_soi")]);
    // khoá món KHÔNG liên quan thì không ảnh hưởng
    expect(
      turnInHere(c, near("cao_thi"), spotOf, NPC_RANGE, new Set(["hoi_huyet_dan"]), nameOf).ids,
    ).toHaveLength(2);
  });

  it("thẻ mang đúng danh sách món phải nộp", () => {
    const [c] = questCards([prog("nop_nanh", 1)], ctx(bag("nanh_soi", 5)));
    expect(c.collectIds).toEqual(["nanh_soi"]);
    expect(questCards([prog("nhap_the", 1)], ctx())[0].collectIds).toEqual([]);
  });

  it("nhãn nút", () => {
    expect(turnInLabel(1)).toBe("Trả 1 nhiệm vụ ở đây");
    expect(turnInLabel(3)).toBe("Trả 3 nhiệm vụ ở đây");
    for (const n of [0, -1, 1.5, Number.NaN]) expect(turnInLabel(n)).toBeNull();
  });
});
