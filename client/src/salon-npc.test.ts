import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { COSMETIC_NPCS, type CosmeticNpcDef } from "@tien-gioi/shared";
import { isSalonNpc } from "./salon-npc";

const NPCS: readonly CosmeticNpcDef[] = [
  { npcId: "tho_toc", role: "salon" },
  { npcId: "tiem_y_phuc", role: "shop" },
  { npcId: "ca_hai", role: "shop" }, // một NPC có CẢ HAI vai thì hai dòng
  { npcId: "ca_hai", role: "salon" },
];

describe("isSalonNpc (nhận ra Thợ Tóc, #2000 L5 phần 3 lát 3)", () => {
  it("chỉ NPC có dòng vai `salon`; NPC chỉ bán phục sức (`shop`) KHÔNG phải Thợ Tóc; NPC hai vai thì phải", () => {
    expect(isSalonNpc("tho_toc", NPCS)).toBe(true);
    expect(isSalonNpc("tiem_y_phuc", NPCS)).toBe(false);
    expect(isSalonNpc("ca_hai", NPCS)).toBe(true);
  });

  it("so khớp CHÍNH XÁC theo id: không tiền tố / hậu tố / hoa thường; id lạ, rỗng, null, undefined, khoá kiểu đối tượng -> false", () => {
    for (const id of [
      "tho",
      "tho_toc2",
      "THO_TOC",
      " tho_toc",
      "tho_toc ",
      "",
      "constructor",
      "__proto__",
      "toString",
    ])
      expect(isSalonNpc(id, NPCS), JSON.stringify(id)).toBe(false);
    expect(isSalonNpc(null, NPCS)).toBe(false);
    expect(isSalonNpc(undefined, NPCS)).toBe(false);
    expect(isSalonNpc(5 as never, NPCS)).toBe(false);
  });

  it("bảng rỗng -> không NPC nào là Thợ Tóc (đúng hôm nay: người chơi chưa thấy hộp Thợ Tóc)", () => {
    expect(isSalonNpc("tho_toc", [])).toBe(false);
  });

  it("mặc định dùng COSMETIC_NPCS thật: khớp từng dòng `salon` của bảng, không dòng `shop` nào", () => {
    for (const n of COSMETIC_NPCS)
      expect(isSalonNpc(n.npcId), `${n.npcId}/${n.role}`).toBe(
        COSMETIC_NPCS.some((m) => m.npcId === n.npcId && m.role === "salon"),
      );
  });
});

describe("WorldScene: nối Thợ Tóc (canh mã nguồn)", () => {
  const scene = readFileSync(new URL("./scenes/WorldScene.ts", import.meta.url), "utf8");

  it("nói chuyện với Thợ Tóc mở hộp đổi diện mạo CHỈ khi bật ?avatar=lop, sau Thủ Môn và trước hộp thoại thường (giữa hai chỗ chỉ được chen khối người bán phục sức)", () => {
    expect(scene).toMatch(
      /if \(TOWER_NPCS\.includes\(this\.closestNpcId\)\) \{[\s\S]*?\}\s*\/\/[^\n]*\n\s*if \(avatarLayersOn\(\) && isSalonNpc\(this\.closestNpcId\)\) \{\s*ui\.openSalon\(this\.closestNpcId\);\s*return;\s*\}\s*(?:\/\/[^\n]*\n\s*if \(avatarLayersOn\(\) && isCosShopNpc\(this\.closestNpcId\)\) \{\s*ui\.openCosShop\(this\.closestNpcId\);\s*return;\s*\}\s*)?this\.room\.send\("talk", \{ npcId: this\.closestNpcId \}\);/,
    );
  });

  it("hộp mở thì chặn bấm xuyên xuống bản đồ", () => {
    expect(scene).toMatch(
      /ui\.isTowerGateOpen\(\) \|\|\s*ui\.isSalonOpen\(\) \|\|\s*(?:ui\.isCosShopOpen\(\) \|\|\s*)?ui\.isDialogOpen\(\)/,
    );
  });

  it("rời tầm Thợ Tóc (hoặc sang NPC khác) thì hộp tự đóng, CHỈ với hộp mở cho một Thợ Tóc thật (hộp thử __mockSalon `tho_toc` không bị đóng)", () => {
    expect(scene).toMatch(
      /if \(ui\.isSalonOpen\(\) && isSalonNpc\(ui\.getSalonNpc\(\)\) && bestNpc\?\.id !== ui\.getSalonNpc\(\)\)\s*ui\.toggleSalon\(false\);/,
    );
  });

  it("WorldScene chỉ import isSalonNpc từ `salon-npc` (module nhỏ), KHÔNG kéo salon-model / salon-view vào chunk game (ngân sách gói tải)", () => {
    expect(scene).toContain('import { isSalonNpc } from "../salon-npc";');
    expect(scene).not.toMatch(/from "\.\.\/salon-(model|view|ui)"/);
  });
});
