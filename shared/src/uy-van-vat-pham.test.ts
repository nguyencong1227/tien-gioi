// Vật phẩm Hóa Thần của Uy Vân Kinh, lát D2 của D1 (#1466, mục 75; `docs/QUAI_HOA_THAN_DE_XUAT.md` mục 5.1 / 7, khung `docs/KHUNG_HOA_THAN.md` mục 4.2): hai nguyên liệu (Huyết Ảnh Tinh, Tủy Phi Cương),
// hài + ngọc bội bộ V, hai công thức rèn ở thợ rèn Mặc Lão Thiết, bảng rơi của bốn loài thường và hai trùm Uy Vân. Hài / ngọc bội là đồ ô riêng (mô hình `useOwnerGear` tắt) nên KHÔNG vào phí bộ V ở
// `HOA_THAN_RECIPES`: test canh cả điều đó. Bảng rơi và công thức chỉ cần "đủ dùng, không chết": số cân bằng đo ở `docs/CAN_BANG.md` mục "Hóa Thần sau nội dung".
import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import {
  DROP_TABLES,
  HOA_THAN_RECIPES,
  ITEM_BY_ID,
  ITEM_VALUE,
  NPC_BY_ID,
  NPCS,
  RECIPES,
  UY_VAN_ID,
  UY_VAN_RECIPES,
  getMap,
  sellPrice,
} from "./index";
import { adoptTiledMapFiles } from "./map-files";

// NPC đứng theo bản đồ người chơi thấy (tệp Tiled), không phải bản sinh theo seed (mục 114)
adoptTiledMapFiles();

const NGUON_DOC = readFileSync(
  resolve(dirname(fileURLToPath(import.meta.url)), "../../docs/NGUON_NOI_DUNG.md"),
  "utf8",
);
const MATS = ["huyet_anh_tinh", "tuy_phi_cuong"] as const;
const GEAR = ["huyet_anh_ngoa", "huyet_tinh_boi"] as const;
const THUONG = ["huyet_anh", "huyet_mi", "cuong_thi", "huyet_sat_chan_truyen"] as const;
const TRUM = ["huyet_ma_ho_phap", "huyet_hai_lao_ma"] as const;
const avgDrop = (d: { chance: number; min: number; max: number }) =>
  d.chance * ((d.min + d.max) / 2);
/** Số lần hạ `monsterId` trung bình để đủ `qty` nguyên liệu; Infinity nếu loài đó không rơi. */
const killsOf = (monsterId: string, itemId: string, qty: number) => {
  const d = DROP_TABLES[monsterId].find((x) => x.itemId === itemId);
  return d ? qty / avgDrop(d) : Infinity;
};
/** Số lần hạ quái ở loài thường rơi NHIỀU nhất. */
const killsFor = (itemId: string, qty: number) =>
  Math.min(...THUONG.map((m) => killsOf(m, itemId, qty)));

describe("Hóa Thần Uy Vân Kinh: nguyên liệu, hài + ngọc bội bộ V, thợ rèn (D1 #1466 lát D2)", () => {
  it("hai nguyên liệu (material, độ hiếm >= 3, có giá, có mô tả) và hai món bộ V (equip, độ hiếm 4, có giá) có thật", () => {
    for (const id of MATS) {
      const it = ITEM_BY_ID[id];
      expect(it, id).toBeDefined();
      expect(it.type, id).toBe("material");
      expect(it.rarity, id).toBeGreaterThanOrEqual(3);
      expect(it.desc.length, id).toBeGreaterThan(20);
      expect(ITEM_VALUE[id], `${id}: giá`).toBeGreaterThan(0);
    }
    for (const id of GEAR) {
      expect(ITEM_BY_ID[id], id).toBeDefined();
      expect(ITEM_BY_ID[id].type, id).toBe("equip");
      expect(ITEM_BY_ID[id].rarity, id).toBe(4);
      expect(ITEM_VALUE[id], `${id}: giá`).toBeGreaterThan(0);
    }
  });

  it("hài V: Hóa Thần sơ kỳ, tốc độ GIỮ +24 như bộ IV (KHUNG 4.2), giáp +1; ngọc bội V: hp / mp theo tỉ lệ khung, giảm hồi chiêu +1, cao hơn bộ IV", () => {
    const hai = ITEM_BY_ID.huyet_anh_ngoa.equip!;
    const boi = ITEM_BY_ID.huyet_tinh_boi.equip!;
    const hai4 = ITEM_BY_ID.tuyet_hanh_ngoa.equip!;
    const boi4 = ITEM_BY_ID.han_tinh_boi.equip!;
    expect([hai.slot, hai.reqRealm, hai.reqTier]).toEqual(["boots", 5, 0]);
    expect([boi.slot, boi.reqRealm, boi.reqTier]).toEqual(["jade", 5, 0]);
    expect(hai.stats).toEqual({ speed: 24, guard: 7 });
    expect(boi.stats).toEqual({ hp: 719, mp: 193, cdr: 7 });
    expect(hai.stats.speed).toBe(hai4.stats.speed);
    expect(hai.stats.guard!).toBeGreaterThan(hai4.stats.guard!);
    // theo khung: hp x(1168/650), mp x(262/170) so với bộ IV (làm tròn)
    expect(boi.stats.hp).toBe(Math.round((boi4.stats.hp! * 1168) / 650));
    expect(boi.stats.mp).toBe(Math.round((boi4.stats.mp! * 262) / 170));
    expect(boi.stats.cdr!).toBeGreaterThan(boi4.stats.cdr!);
  });

  it("bảng rơi: mỗi nguyên liệu rơi từ ít nhất hai loài thường Uy Vân và cả hai trùm; trùm chương rơi CHẮC cả hai; mọi dòng trỏ vật phẩm có thật", () => {
    for (const m of MATS) {
      const from = THUONG.filter((t) => DROP_TABLES[t].some((d) => d.itemId === m));
      expect(from.length, `${m}: loài thường rơi`).toBeGreaterThanOrEqual(2);
      for (const t of TRUM)
        expect(
          DROP_TABLES[t].some((d) => d.itemId === m),
          `${t} -> ${m}`,
        ).toBe(true);
      const hoPhap = DROP_TABLES.huyet_ma_ho_phap.find((d) => d.itemId === m)!;
      expect(hoPhap.chance, `Hộ Pháp -> ${m}`).toBe(1);
      const laoMa = DROP_TABLES.huyet_hai_lao_ma.find((d) => d.itemId === m)!;
      expect(laoMa.chance, `Lão Ma -> ${m}`).toBeLessThan(hoPhap.chance); // trùm nhỏ rơi ít hơn trùm chương
    }
    for (const id of [...THUONG, ...TRUM])
      for (const d of DROP_TABLES[id])
        expect(ITEM_BY_ID[d.itemId], `${id} -> ${d.itemId}`).toBeDefined();
    // đúng vai: Huyết Ảnh Tinh từ Huyết Ảnh / Huyết Mị (bóng máu), Tủy Phi Cương từ Cương Thi / Huyết Sát Chân Truyền (xác luyện)
    for (const t of ["huyet_anh", "huyet_mi"] as const)
      expect(
        DROP_TABLES[t].some((d) => d.itemId === "huyet_anh_tinh"),
        t,
      ).toBe(true);
    for (const t of ["cuong_thi", "huyet_sat_chan_truyen"] as const)
      expect(
        DROP_TABLES[t].some((d) => d.itemId === "tuy_phi_cuong"),
        t,
      ).toBe(true);
    // loài ngoài Uy Vân (sói Lang Hoang) KHÔNG rơi hai nguyên liệu này
    for (const id of ["da_lang", "thuong_nguyet_lang", "thien_lang_vuong"])
      for (const m of MATS)
        expect(
          DROP_TABLES[id].some((d) => d.itemId === m),
          `${id} -> ${m}`,
        ).toBe(false);
  });

  it("rèn: đúng hai công thức ở thợ rèn Uy Vân, mỗi món một công thức, CÓ phí, bán lại thành phẩm luôn lỗ, dùng ĐỦ hai nguyên liệu (không nguyên liệu chết), gom được trong 10-80 lần hạ quái", () => {
    expect(UY_VAN_RECIPES).toHaveLength(2);
    expect(RECIPES.filter((r) => r.npcId === "tho_ren_uy_van")).toEqual(UY_VAN_RECIPES);
    expect(UY_VAN_RECIPES.map((r) => r.output.itemId).sort()).toEqual([...GEAR].sort());
    const used = new Map<string, number>();
    for (const r of UY_VAN_RECIPES) {
      expect(r.coin ?? 0, r.id).toBeGreaterThan(0);
      let mats = 0;
      for (const i of r.inputs) {
        expect(MATS as readonly string[], `${r.id}: ${i.itemId}`).toContain(i.itemId);
        expect(i.qty, r.id).toBeLessThanOrEqual(ITEM_BY_ID[i.itemId].stack);
        used.set(i.itemId, (used.get(i.itemId) ?? 0) + i.qty);
        mats += (ITEM_VALUE[i.itemId] ?? 0) * i.qty;
      }
      expect(
        sellPrice(r.output.itemId),
        `${r.id}: bán lại phải lỗ so với phí + nguyên liệu`,
      ).toBeLessThan(mats + r.coin!);
    }
    for (const m of MATS) {
      expect(used.get(m) ?? 0, `${m}: không công thức nào dùng`).toBeGreaterThan(0);
      const kills = killsFor(m, used.get(m)!);
      expect(kills, `${m}: số lần hạ quái để đủ một bộ`).toBeGreaterThanOrEqual(10);
      expect(kills, `${m}: số lần hạ quái để đủ một bộ`).toBeLessThanOrEqual(80);
      // MỌI loài thường có rơi nguyên liệu này đều phải săn được trong 150 lần (không có loài "rơi cho có", 0,01 %)
      for (const t of THUONG) {
        const k = killsOf(t, m, used.get(m)!);
        if (Number.isFinite(k)) expect(k, `${t} -> ${m}: số lần hạ quái`).toBeLessThanOrEqual(150);
      }
    }
  });

  it("hài / ngọc bội KHÔNG vào phí bộ V của mô hình kinh tế (HOA_THAN_RECIPES giữ đúng ba món chính, rèn ở Tuyết Đao)", () => {
    expect(HOA_THAN_RECIPES).toHaveLength(3);
    for (const r of HOA_THAN_RECIPES) {
      expect(r.npcId).toBe("tho_ren_tuyet_dao");
      expect(GEAR as readonly string[]).not.toContain(r.output.itemId);
    }
  });

  it("thợ rèn Uy Vân Mặc Lão Thiết: đứng ở Uy Vân Kinh, trong trạm, ô đi lại được; lời thoại 5 dòng nhắc cả hai nguyên liệu", () => {
    const n = NPC_BY_ID.tho_ren_uy_van;
    expect(n).toBeDefined();
    expect(n.name).toBe("Mặc Lão Thiết");
    expect(n.mapId).toBe(UY_VAN_ID);
    const map = getMap(UY_VAN_ID)!;
    expect(map.inTown(n.x, n.y)).toBe(true);
    expect(map.isBlockedPx(n.x, n.y)).toBe(false);
    expect(NPCS.filter((x) => x.mapId === UY_VAN_ID).map((x) => x.id)).toContain("tho_ren_uy_van");
    expect(n.dialog).toHaveLength(5);
    expect(n.dialog[0]).toContain("Huyết Ảnh Tinh");
    expect(n.dialog[0]).toContain("Tủy Phi Cương");
  });

  it("mỗi nguyên liệu có ĐÚNG MỘT dòng `nguyen_lieu` ở docs/NGUON_NOI_DUNG.md mục 3 (ghi #1466, KHONG_AP_DUNG, trỏ id trong items.ts)", () => {
    for (const id of MATS) {
      const rows = NGUON_DOC.split("\n").filter(
        (r) =>
          r.startsWith("|") &&
          r.includes(`\`shared/src/items.ts\` id \`${id}\``) &&
          r.includes("#1466"),
      );
      expect(rows.length, `${id}: số dòng nguồn`).toBe(1);
      const cols = rows[0].split("|").map((c) => c.trim());
      expect([cols[1], cols[5], cols[6]], id).toEqual(["nguyen_lieu", "#1466", "KHONG_AP_DUNG"]);
    }
  });
});
