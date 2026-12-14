// Vật phẩm Đại Thừa của Kiếm Trạch, lát 9-B1 của #1703 (mục 75 đợt 3; `docs/QUAI_DAI_THUA_DO_KIEP_DE_XUAT.md` mục 5.1 / 5.3, khung `docs/KHUNG_HOA_THAN.md` mục 4.2): năm nguyên liệu, năm món
// bộ VIII (kiếm, bào, phù, hài, ngọc bội), năm công thức rèn ở thợ rèn Đoạn Lão Thiết (Tiểu Phong Quan) và bảng rơi của sáu loài thường + bốn trùm. Bộ VIII TÁCH khỏi bộ VII. Bảng rơi và công thức
// chỉ cần "đủ dùng, không chết": số cân bằng đo ở lát cho sinh (9-D, `docs/CAN_BANG.md`), vì quái CHƯA sinh.
import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import {
  DAI_THUA_RECIPES,
  DROP_TABLES,
  HOP_THE_RECIPES,
  ITEM_BY_ID,
  ITEM_VALUE,
  KIEM_TRACH_ID,
  NPC_BY_ID,
  NPCS,
  RECIPES,
  getMap,
  sellPrice,
} from "./index";
import { adoptTiledMapFiles } from "./map-files";

const NGUON_DOC = readFileSync(
  resolve(dirname(fileURLToPath(import.meta.url)), "../../docs/NGUON_NOI_DUNG.md"),
  "utf8",
);
const MATS = [
  "tan_kiem_y",
  "co_khoi_tan_giap",
  "co_khoi_hach",
  "hon_nguyen_kim_tuy",
  "am_binh_lenh",
] as const;
const GEAR = [
  "kiem_tan_y",
  "bao_khoi_giap",
  "phu_khoi_hach",
  "hanh_quan_ngoa",
  "tuong_lenh_boi",
] as const;
const THUONG = [
  "am_binh",
  "co_chien_khoi_binh",
  "kiem_linh",
  "thiet_giap_am_binh",
  "am_tuong",
  "co_chien_khoi_loi",
] as const;
const TRUM = [
  "co_chien_khoi_tuong",
  "doan_thien_chien_hon",
  "van_kiem_oan_hon",
  "ngu_to_tan_tran",
] as const;
/** Nguyên liệu CHỈ rơi từ khôi lỗi thống lĩnh / trùm (Hỗn Nguyên Kim Tủy): quái thường KHÔNG rơi, ngoại lệ duy nhất là Cổ Chiến Khôi Lỗi (thống lĩnh, 30 %). */
const avgDrop = (d: { chance: number; min: number; max: number }) =>
  d.chance * ((d.min + d.max) / 2);
const has = (m: string, i: string) => DROP_TABLES[m].some((d) => d.itemId === i);

describe("Đại Thừa Kiếm Trạch: nguyên liệu, bộ VIII, thợ rèn Tiểu Phong Quan (#1703 lát 9-B1)", () => {
  it("năm nguyên liệu (material, độ hiếm >= 3, có giá, có mô tả) và năm món bộ VIII (equip, độ hiếm 4, reqRealm 8, có giá) có thật", () => {
    for (const id of MATS) {
      const it = ITEM_BY_ID[id];
      expect(it, id).toBeDefined();
      expect(it.type, id).toBe("material");
      expect(it.rarity, id).toBeGreaterThanOrEqual(3);
      expect(it.desc.length, id).toBeGreaterThan(20);
      expect(ITEM_VALUE[id], `${id}: giá`).toBeGreaterThan(0);
    }
    expect(ITEM_BY_ID.hon_nguyen_kim_tuy.rarity).toBe(4); // món hiếm nhất, chỉ từ thống lĩnh / trùm
    for (const id of GEAR) {
      const it = ITEM_BY_ID[id];
      expect(it, id).toBeDefined();
      expect(it.type, id).toBe("equip");
      expect(it.rarity, id).toBe(4);
      expect([it.equip!.reqRealm, it.equip!.reqTier], id).toEqual([8, 0]);
      expect(ITEM_VALUE[id], `${id}: giá`).toBeGreaterThan(0);
    }
  });

  it("chỉ số bộ VIII đúng KHUNG 4.2: kiếm công 507, bào máu 6.512, phù mp 911 + tốc độ 28 (giữ +28), cao hơn bộ VII; hài tốc độ GIỮ +24, giáp +1; ngọc bội theo tỉ lệ khung", () => {
    expect(ITEM_BY_ID.kiem_tan_y.equip).toMatchObject({ slot: "weapon", stats: { atk: 507 } });
    expect(ITEM_BY_ID.bao_khoi_giap.equip).toMatchObject({ slot: "robe", stats: { hp: 6512 } });
    expect(ITEM_BY_ID.phu_khoi_hach.equip).toMatchObject({
      slot: "talisman",
      stats: { mp: 911, speed: 28 },
    });
    expect(ITEM_BY_ID.phu_khoi_hach.equip!.stats.speed).toBe(
      ITEM_BY_ID.kim_sa_phu.equip!.stats.speed,
    );
    expect(ITEM_BY_ID.kiem_tan_y.equip!.stats.atk!).toBeGreaterThan(
      ITEM_BY_ID.kiem_hat_vi.equip!.stats.atk!,
    );
    const hai = ITEM_BY_ID.hanh_quan_ngoa.equip!;
    const hai7 = ITEM_BY_ID.sa_hanh_ngoa.equip!;
    const boi = ITEM_BY_ID.tuong_lenh_boi.equip!;
    const boi5 = ITEM_BY_ID.huyet_tinh_boi.equip!;
    const boi7 = ITEM_BY_ID.tu_sa_boi.equip!;
    expect([hai.slot, boi.slot]).toEqual(["boots", "jade"]);
    expect(hai.stats.speed).toBe(hai7.stats.speed);
    expect(hai.stats.guard!).toBe(hai7.stats.guard! + 1);
    // ngọc bội: hp x(6512 / 1168), mp x(911 / 262) so với bộ V (làm tròn)
    expect(boi.stats.hp).toBe(Math.round((boi5.stats.hp! * 6512) / 1168));
    expect(boi.stats.mp).toBe(Math.round((boi5.stats.mp! * 911) / 262));
    expect(boi.stats.cdr!).toBe(boi7.stats.cdr! + 1);
    expect(boi.stats.hp!).toBeGreaterThan(boi7.stats.hp!);
  });

  it("bảng rơi: tàn kiếm ý từ Kiếm Linh + Vạn Kiếm; tàn giáp từ khôi binh / giáp âm binh / Khôi Tướng / Ngũ Tổ; hạch từ Khôi Lỗi / Chiến Hồn / Ngũ Tổ; kim tủy CHỈ từ Khôi Lỗi + ba trùm có khôi lỗi; âm binh lệnh từ Âm Tướng nhiều nhất", () => {
    for (const t of ["kiem_linh", "van_kiem_oan_hon"]) expect(has(t, "tan_kiem_y"), t).toBe(true);
    for (const t of [
      "co_chien_khoi_binh",
      "thiet_giap_am_binh",
      "co_chien_khoi_tuong",
      "ngu_to_tan_tran",
    ])
      expect(has(t, "co_khoi_tan_giap"), t).toBe(true);
    for (const t of ["co_chien_khoi_loi", "doan_thien_chien_hon", "ngu_to_tan_tran"])
      expect(has(t, "co_khoi_hach"), t).toBe(true);
    // Hỗn Nguyên Kim Tủy: chỉ từ khôi lỗi (thống lĩnh, Tướng) và Ngũ Tổ; quái thường khác KHÔNG rơi
    for (const t of ["co_chien_khoi_loi", "co_chien_khoi_tuong", "ngu_to_tan_tran"])
      expect(has(t, "hon_nguyen_kim_tuy"), t).toBe(true);
    for (const t of THUONG.filter((x) => x !== "co_chien_khoi_loi"))
      expect(has(t, "hon_nguyen_kim_tuy"), `${t} -> hon_nguyen_kim_tuy`).toBe(false);
    for (const t of ["doan_thien_chien_hon", "van_kiem_oan_hon"])
      expect(has(t, "hon_nguyen_kim_tuy"), `${t} -> hon_nguyen_kim_tuy`).toBe(false);
    // Âm Tướng rơi lệnh bài nhiều nhất trong sáu loài thường (nguồn: rơi gần như chắc)
    const lenh = (m: string) =>
      avgDrop(
        DROP_TABLES[m].find((d) => d.itemId === "am_binh_lenh") ?? { chance: 0, min: 0, max: 0 },
      );
    for (const t of THUONG.filter((x) => x !== "am_tuong"))
      expect(lenh("am_tuong"), `Âm Tướng > ${t}`).toBeGreaterThan(lenh(t));
    // trùm chương rơi CHẮC hạch + tàn giáp, kim tủy theo xác suất; trùm nhỏ rơi tàn kiếm ý / lệnh ít hơn hoặc bằng trùm chương
    for (const m of ["co_khoi_hach", "co_khoi_tan_giap"])
      expect(
        DROP_TABLES.ngu_to_tan_tran.find((d) => d.itemId === m)!.chance,
        `Ngũ Tổ -> ${m}`,
      ).toBe(1);
    const kimTuyNguTo = DROP_TABLES.ngu_to_tan_tran.find((d) => d.itemId === "hon_nguyen_kim_tuy")!;
    expect(kimTuyNguTo.chance).toBeLessThan(1);
    for (const id of [...THUONG, ...TRUM])
      for (const d of DROP_TABLES[id])
        expect(ITEM_BY_ID[d.itemId], `${id} -> ${d.itemId}`).toBeDefined();
    // loài ngoài Kiếm Trạch KHÔNG rơi các nguyên liệu này
    for (const id of [
      "hat_hoang_thu_lang",
      "tu_sa_hat_vuong",
      "giao_hoang",
      "cuong_thi",
      "da_lang",
    ])
      for (const m of MATS) expect(has(id, m), `${id} -> ${m}`).toBe(false);
  });

  it("rèn: đúng năm công thức ở thợ rèn Tiểu Phong Quan, mỗi món một công thức, CÓ phí, bán lại thành phẩm luôn lỗ, dùng ĐỦ năm nguyên liệu (không nguyên liệu chết)", () => {
    expect(DAI_THUA_RECIPES).toHaveLength(5);
    expect(RECIPES.filter((r) => r.npcId === "tho_ren_tieu_phong_quan")).toEqual(DAI_THUA_RECIPES);
    expect(DAI_THUA_RECIPES.map((r) => r.output.itemId).sort()).toEqual([...GEAR].sort());
    const used = new Map<string, number>();
    for (const r of DAI_THUA_RECIPES) {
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
    for (const m of MATS)
      expect(used.get(m) ?? 0, `${m}: không công thức nào dùng`).toBeGreaterThan(0);
    // kim tủy chỉ vào kiếm (2 giọt): một bộ cần ĐÚNG 2 Hỗn Nguyên Kim Tủy, đủ trong vài lần hạ khôi lỗi / trùm
    expect(used.get("hon_nguyen_kim_tuy")).toBe(2);
    // phí ~x2,8 bộ VII (cùng cách chương 7-8)
    expect(DAI_THUA_RECIPES.find((r) => r.output.itemId === "kiem_tan_y")!.coin).toBe(553190);
    expect(HOP_THE_RECIPES.find((r) => r.output.itemId === "kiem_hat_vi")!.coin! * 2.8).toBeCloseTo(
      553190,
      -1,
    );
  });

  it("bộ VIII KHÔNG lẫn vào công thức bộ VII (HOP_THE_RECIPES giữ đúng năm món, rèn ở Vọng Quan)", () => {
    expect(HOP_THE_RECIPES).toHaveLength(5);
    for (const r of HOP_THE_RECIPES) {
      expect(r.npcId).toBe("tho_ren_vong_quan");
      expect(GEAR as readonly string[]).not.toContain(r.output.itemId);
    }
  });

  it("thợ rèn Đoạn Lão Thiết: đứng ở Kiếm Trạch, trong trạm Tiểu Phong Quan, ô đi lại được; lời thoại 5 dòng nhắc cả năm nguyên liệu", () => {
    adoptTiledMapFiles();
    const n = NPC_BY_ID.tho_ren_tieu_phong_quan;
    expect(n).toBeDefined();
    expect(n.name).toBe("Đoạn Lão Thiết");
    expect(n.mapId).toBe(KIEM_TRACH_ID);
    const map = getMap(KIEM_TRACH_ID)!;
    expect(map.inTown(n.x, n.y)).toBe(true);
    expect(map.isBlockedPx(n.x, n.y)).toBe(false);
    // thợ rèn đứng đầu danh sách NPC của bản đồ (bốn NPC giao việc thêm ở lát 9-C)
    expect(NPCS.filter((x) => x.mapId === KIEM_TRACH_ID).map((x) => x.id)[0]).toBe(
      "tho_ren_tieu_phong_quan",
    );
    expect(n.dialog).toHaveLength(5);
    for (const ten of [
      "Tàn Kiếm Ý",
      "Cổ Khôi Tàn Giáp",
      "Cổ Khôi Hạch",
      "Hỗn Nguyên Kim Tủy",
      "Âm Binh Lệnh",
    ])
      expect(n.dialog.join("\n"), ten).toContain(ten);
  });

  it("mỗi nguyên liệu có ĐÚNG MỘT dòng `nguyen_lieu` ở docs/NGUON_NOI_DUNG.md mục 3 (ghi #1703, KHONG_AP_DUNG, trỏ id trong items.ts)", () => {
    for (const id of MATS) {
      const rows = NGUON_DOC.split("\n").filter(
        (r) =>
          r.startsWith("|") &&
          r.includes(`\`shared/src/items.ts\` id \`${id}\``) &&
          r.includes("#1703"),
      );
      expect(rows.length, `${id}: số dòng nguồn`).toBe(1);
      const cols = rows[0].split("|").map((c) => c.trim());
      expect([cols[1], cols[5], cols[6]], id).toEqual(["nguyen_lieu", "#1703", "KHONG_AP_DUNG"]);
    }
  });
});
