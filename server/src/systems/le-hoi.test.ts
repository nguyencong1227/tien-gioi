import {
  THE_CUC_NOTICE_MS,
  THE_CUC_SLOT_MS,
  countItem,
  NPC_BY_ID,
  type LeHoiShopDef,
  type TheCucDef,
} from "@tien-gioi/shared";
import { describe, expect, it } from "vitest";
import { talk } from "./npc";
import { buy } from "./shop";
import { addPlayer, makeWorld } from "./test-helpers";
import { sendTheCuc, tickTheCuc } from "./the-cuc";

const def: TheCucDef = {
  id: "hoi",
  loai: "le_hoi",
  title: "Hội",
  bao: "Sắp có hội.",
  mapId: "lac_ha",
  durationMin: 20,
  weight: 1,
};
const shops: LeHoiShopDef[] = [
  {
    eventId: "hoi",
    npcId: "truong_tran",
    wares: [{ itemId: "hoi_huyet_dan", price: 90, limit: 3 }],
  },
];
const START = 500 * THE_CUC_SLOT_MS;
const OPEN = START + THE_CUC_NOTICE_MS;
const END = OPEN + 20 * 60_000;
const npc = NPC_BY_ID.truong_tran!;

function setup(firstTick = START) {
  const t = makeWorld();
  t.w.theCuc = { events: [def], shops };
  const at = (ms: number) => {
    t.w.now = ms;
    tickTheCuc(t.w);
  };
  at(firstTick);
  const { p, c } = addPlayer(t.w, "a");
  p.x = npc.x;
  p.y = npc.y;
  c.coin = 1000;
  const order = (qty: number) => buy(t.w, "a", "truong_tran", "hoi_huyet_dan", qty);
  const had = countItem(c.inv, "hoi_huyet_dan");
  const got = () => countItem(c.inv, "hoi_huyet_dan") - had;
  return { ...t, c, at, order, got };
}

describe("quầy lễ hội", () => {
  it("chỉ bán lúc lễ đang diễn ra, đúng giá lễ, tới hạn mức mỗi linh hồn", () => {
    const t = setup();
    t.order(1);
    expect(t.got()).toBe(0); // mới báo trước
    t.at(OPEN);
    t.order(2);
    expect(t.got()).toBe(2);
    expect(t.c.coin).toBe(820);
    t.order(2); // chỉ còn 1
    expect(t.got()).toBe(2);
    expect(t.c.coin).toBe(820);
    t.order(1);
    t.order(1);
    expect(t.got()).toBe(3);
    expect(t.c.coin).toBe(730);
    // người khác (linh hồn khác) có hạn mức riêng
    const b = addPlayer(t.w, "b");
    b.p.x = npc.x;
    b.p.y = npc.y;
    b.c.coin = 1000;
    buy(t.w, "b", "truong_tran", "hoi_huyet_dan", 3);
    expect(b.c.coin).toBe(730);
  });

  it("tin theCuc mang cờ quầy; NPC có thêm lựa chọn chỉ khi quầy mở", () => {
    const t = setup();
    const options = () => {
      talk(t.w, "a", "truong_tran");
      return t.dialogs.at(-1)!.msg.options.map((o) => o.label);
    };
    expect(options()).not.toContain("Quầy lễ");
    t.at(OPEN);
    expect(t.theCucs.at(-1)?.msg?.quay).toBe(true);
    expect(options()).toContain("Quầy lễ");
    t.at(END);
    expect(options()).not.toContain("Quầy lễ");
    const late = setup(OPEN + 1_000);
    sendTheCuc(late.w, "a");
    expect(late.theCucs.at(-1)?.msg?.quay).toBeUndefined();
  });

  it("tin tới sau khi lễ tan (trước nhịp tick kế) bị từ chối", () => {
    const t = setup();
    t.at(OPEN);
    t.w.now = END;
    t.order(1);
    expect(t.got()).toBe(0);
    t.w.now = START + THE_CUC_SLOT_MS; // lượt sau đang báo trước, sổ cũ chưa dọn
    t.order(1);
    expect(t.got()).toBe(0);
    t.at(END);
    expect(t.w.theCuc!.leHoi).toBeUndefined();
  });

  it("phòng dựng giữa lượt không mở quầy, không cấp lại hạn mức", () => {
    const t = setup(OPEN + 1_000);
    t.at(OPEN + 5_000);
    t.order(1);
    expect(t.got()).toBe(0);
    expect(t.c.coin).toBe(1000);
  });

  it("bí cảnh, đấu trường và bản đồ khác không có quầy", () => {
    const t = setup();
    t.w.runId = "r1";
    t.at(OPEN);
    expect(t.w.theCuc!.leHoi).toBeUndefined();
    const u = setup();
    u.w.theCuc!.events = [{ ...def, mapId: "hac_phong" }];
    u.at(OPEN);
    expect(u.w.theCuc!.leHoi).toBeUndefined();
  });
});
