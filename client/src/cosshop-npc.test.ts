import { COSMETIC_NPCS, type CosmeticNpcDef } from "@tien-gioi/shared";
import { describe, expect, it } from "vitest";
import { isCosShopNpc } from "./cosshop-npc";
import { isSalonNpc } from "./salon-npc";

const NPCS: readonly CosmeticNpcDef[] = [
  { npcId: "tho_toc", role: "salon" },
  { npcId: "tiem_y_phuc", role: "shop" },
  { npcId: "ca_hai", role: "shop" }, // một NPC có CẢ HAI vai thì hai dòng
  { npcId: "ca_hai", role: "salon" },
];

describe("isCosShopNpc (nhận ra người bán phục sức, #2658 d)", () => {
  it("chỉ NPC có dòng vai `shop`; Thợ Tóc (`salon`) KHÔNG phải người bán; NPC hai vai thì phải", () => {
    expect(isCosShopNpc("tiem_y_phuc", NPCS)).toBe(true);
    expect(isCosShopNpc("tho_toc", NPCS)).toBe(false);
    expect(isCosShopNpc("ca_hai", NPCS)).toBe(true);
  });

  it("so khớp CHÍNH XÁC theo id: không tiền tố / hậu tố / hoa thường; id lạ, rỗng, null, undefined, khoá kiểu đối tượng -> false", () => {
    for (const id of [
      "tiem",
      "tiem_y_phuc2",
      "TIEM_Y_PHUC",
      " tiem_y_phuc",
      "tiem_y_phuc ",
      "",
      "constructor",
      "__proto__",
      "toString",
    ])
      expect(isCosShopNpc(id, NPCS), JSON.stringify(id)).toBe(false);
    expect(isCosShopNpc(null, NPCS)).toBe(false);
    expect(isCosShopNpc(undefined, NPCS)).toBe(false);
    expect(isCosShopNpc(5 as never, NPCS)).toBe(false);
  });

  it("bảng rỗng -> không NPC nào bán phục sức", () => {
    expect(isCosShopNpc("tiem_y_phuc", [])).toBe(false);
  });

  it("bảng thật: mỗi NPC vai `shop` được nhận, và một NPC không vừa là Thợ Tóc vừa là người bán trừ khi khai hai vai", () => {
    for (const n of COSMETIC_NPCS) {
      if (n.role === "shop") expect(isCosShopNpc(n.npcId)).toBe(true);
      if (n.role === "salon") expect(isSalonNpc(n.npcId)).toBe(true);
    }
    const shopOnly = COSMETIC_NPCS.filter(
      (n) =>
        n.role === "shop" && !COSMETIC_NPCS.some((m) => m.npcId === n.npcId && m.role === "salon"),
    );
    for (const n of shopOnly) expect(isSalonNpc(n.npcId)).toBe(false);
  });
});
