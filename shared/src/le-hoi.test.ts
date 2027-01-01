import { describe, expect, it } from "vitest";
import { buyPrice } from "./currency";
import {
  LE_HOI_LIMIT_MAX,
  LE_HOI_SHOPS,
  leHoiShopOf,
  leHoiShopViolations,
  type LeHoiShopDef,
  type LeHoiWare,
} from "./le-hoi";
import { adoptTiledMapFiles } from "./map-files";
import { getMap } from "./map";
import { NPC_BY_ID } from "./npcs";
import { THE_CUC_EVENTS } from "./the-cuc-data";

// NPC đứng theo bản đồ người chơi thấy (tệp Tiled, mục 114); phải áp trước khi kiểm `inTown`.
adoptTiledMapFiles();

const ware: LeHoiWare = { itemId: "hoi_huyet_dan", price: buyPrice("hoi_huyet_dan"), limit: 2 };
const shop = (patch: Partial<LeHoiShopDef> = {}): LeHoiShopDef => ({
  eventId: "hoi_ruoc_than", // lễ ở Lạc Hà
  npcId: "truong_tran", // NPC Lạc Hà, không có cửa hàng thường
  wares: [ware],
  ...patch,
});
const check = (s: LeHoiShopDef[]) => leHoiShopViolations(s, THE_CUC_EVENTS).join("; ");
const wares = (...w: Partial<LeHoiWare>[]) =>
  check([shop({ wares: w.map((p) => ({ ...ware, ...p })) })]);

describe("quầy lễ hội", () => {
  it("bảng thật và quầy mẫu hợp lệ; tra theo lễ + NPC", () => {
    expect(leHoiShopViolations(LE_HOI_SHOPS, THE_CUC_EVENTS)).toEqual([]);
    expect(check([shop()])).toBe("");
    expect(leHoiShopOf("hoi_ruoc_than", "truong_tran", [shop()])).toEqual(shop());
    expect(leHoiShopOf("le_te_quan", "truong_tran", [shop()])).toBeUndefined();
  });

  it("mọi NPC quầy lễ đứng trong trấn của đúng bản đồ lễ", () => {
    for (const s of LE_HOI_SHOPS) {
      const event = THE_CUC_EVENTS.find((e) => e.id === s.eventId);
      expect(event, `sự kiện lễ ${s.eventId}`).toBeDefined();
      const map = getMap(event!.mapId);
      expect(map, `bản đồ lễ ${event!.mapId}`).toBeDefined();
      const npc = NPC_BY_ID[s.npcId];
      expect(npc, `NPC quầy ${s.npcId}`).toBeDefined();
      expect(map!.inTown(npc!.x, npc!.y), `${s.npcId} phải đứng trong trấn`).toBe(true);
    }
  });

  it("chỉ sự kiện lễ hội và NPC đúng bản đồ; không trùng quầy", () => {
    expect(check([shop({ eventId: "thu_trieu_lac_ha" })])).toContain("không phải sự kiện lễ hội");
    expect(check([shop({ eventId: "le_te_quan" })])).toContain("NPC ở bản đồ khác");
    expect(check([shop({ npcId: "constructor" })])).toContain("NPC lạ");
    expect(check([shop(), shop()])).toContain("trùng quầy");
  });

  it("không bán trang bị, kinh quyển, đan tu vi, món lạ hay món trùng", () => {
    expect(wares({ itemId: "tu_khi_dan", price: 100_000 })).toContain("không bán tu vi");
    expect(wares({ itemId: "constructor" })).toContain("vật phẩm lạ");
    expect(wares({}, {})).toContain("trùng món");
    expect(check([shop({ wares: [] })])).toContain("số món");
  });

  it("giá không thấp hơn giá mua thường và hạn mức có trần", () => {
    expect(wares({ price: ware.price - 1 })).toContain("giá phải");
    expect(wares({ price: ware.price + 0.5 })).toContain("giá phải");
    expect(wares({ limit: 0 })).toContain("hạn mức");
    expect(wares({ limit: LE_HOI_LIMIT_MAX + 1 })).toContain("hạn mức");
  });
});
