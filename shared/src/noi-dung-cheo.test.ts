import { describe, expect, it } from "vitest";
import { noiDungCheoViolations } from "./noi-dung-cheo";
import type { NpcDef } from "./npcs";
import type { QuestDef } from "./quests";
import { MAPS, BRANCH_MAP_IDS, DEFAULT_MAP_ID, MA_XA_HOANG_ID } from "./map";

/** NPC tối thiểu hợp lệ (đủ trường bắt buộc của NpcDef). */
function npc(id: string, over: Partial<NpcDef> = {}): NpcDef {
  return {
    id,
    name: `Tên ${id}`,
    title: "Trạm",
    x: 0,
    y: 0,
    dialog: ["Chào đạo hữu."],
    color: 0,
    ...over,
  };
}

/** Nhiệm vụ tối thiểu hợp lệ (đủ trường bắt buộc của QuestDef). */
function quest(id: string, over: Partial<QuestDef> = {}): QuestDef {
  return {
    id,
    title: `Nhiệm vụ ${id}`,
    giver: "truong_tran",
    desc: "Mô tả.",
    steps: [],
    rewards: { exp: 10 },
    talk: { offer: ["A"], progress: ["B"], complete: ["C"] },
    ...over,
  };
}

/**
 * Một NPC cho MỖI bản đồ KHÔNG phải nhánh (đủ để luật 5 — "mỗi bản đồ có NPC ở trạm" — yên lặng trong các ca
 * kiểm luật khác). Bản đồ mặc định (Lạc Hà) dùng id `truong_tran` (giver mặc định của `quest()`), các bản đồ
 * còn lại gắn `mapId` riêng. BRANCH_MAP_IDS (yêu tộc MỞ NHƯNG TRỐNG) KHÔNG cần NPC → không tạo.
 */
function worldNpcs(): NpcDef[] {
  return MAPS.filter((m) => !BRANCH_MAP_IDS.includes(m.id)).map((m) =>
    m.id === DEFAULT_MAP_ID ? npc("truong_tran") : npc(`n_${m.id}`, { mapId: m.id }),
  );
}

describe("noiDungCheoViolations — dữ liệu thật", () => {
  it("bảng thật (NPCS / QUESTS) KHÔNG vi phạm bất kỳ luật nào (rỗng)", () => {
    expect(noiDungCheoViolations()).toEqual([]);
  });
});

describe("noiDungCheoViolations — răng từng luật với bảng hỏng", () => {
  it("luật 1: nhiệm vụ giver trỏ NPC KHÔNG thật → báo đúng id nhiệm vụ + tên giver", () => {
    const quests = [quest("viec_loyen", { giver: "nguo_khong_co" })];
    const errs = noiDungCheoViolations(worldNpcs(), quests);
    expect(errs.length).toBe(1);
    expect(errs[0]).toContain("viec_loyen");
    expect(errs[0]).toContain("nguo_khong_co");
  });

  it("luật 2: bước talk trỏ NPC KHÔNG thật → báo đúng id nhiệm vụ + npcId", () => {
    const quests = [quest("viec_noi", { steps: [{ kind: "talk", npcId: "ma_khong_co" }] })];
    const errs = noiDungCheoViolations(worldNpcs(), quests);
    expect(errs.length).toBe(1);
    expect(errs[0]).toContain("viec_noi");
    expect(errs[0]).toContain("ma_khong_co");
  });

  it("luật 3: NPC dialog rỗng → báo đúng id NPC", () => {
    const npcs = [...worldNpcs(), npc("cam", { dialog: [] })];
    const errs = noiDungCheoViolations(npcs, []);
    expect(errs.length).toBe(1);
    expect(errs[0]).toContain("cam");
  });

  it("luật 3: NPC lời thoại thừa khoảng trắng / dòng rỗng → báo đúng id NPC + dòng", () => {
    const npcs = [...worldNpcs(), npc("loai", { dialog: ["  Chào ", "", "dứt"] })];
    const errs = noiDungCheoViolations(npcs, []);
    // "  Chào " (thừa trắng) + "" (rỗng) lỗi; "dứt" hợp lệ → 2 lỗi.
    expect(errs.length).toBe(2);
    expect(errs.some((e) => e.includes("loai") && e.includes("dòng 0"))).toBe(true);
    expect(errs.some((e) => e.includes("loai") && e.includes("dòng 1"))).toBe(true);
  });

  it("luật 4: bước kill nhắm quái KHÔNG sinh ở bản đồ NPC giao → báo id nhiệm vụ + quái + bản đồ", () => {
    // truong_tran ở bản đồ mặc định (Lạc Hà); `han_lang` chỉ sinh ở Hàn Vân → cap 0 ở Lạc Hà.
    const quests = [quest("sai_map", { steps: [{ kind: "kill", monster: "han_lang", count: 1 }] })];
    const errs = noiDungCheoViolations(worldNpcs(), quests);
    expect(errs.length).toBe(1);
    expect(errs[0]).toContain("sai_map");
    expect(errs[0]).toContain("han_lang");
  });

  it("luật 4: kill monster sinh đúng bản đồ NPC giao → KHÔNG lỗi", () => {
    // `lang` sinh ở Lạc Hà (bản đồ mặc định của truong_tran) → hợp lệ.
    const quests = [quest("dung_map", { steps: [{ kind: "kill", monster: "lang", count: 5 }] })];
    expect(noiDungCheoViolations(worldNpcs(), quests)).toEqual([]);
  });

  it("luật 5: bản đồ đăng ký (không phải nhánh) thiếu NPC → báo id bản đồ", () => {
    // Bỏ NPC của Hàn Vân khỏi worldNpcs() → luật 5 báo han_van.
    const npcs = worldNpcs().filter((n) => n.id !== "n_han_van");
    const errs = noiDungCheoViolations(npcs, []);
    expect(errs.length).toBe(1);
    expect(errs[0]).toContain("han_van");
  });

  it("luật 5: bản đồ yêu tộc MỞ NHƯNG TRỐNG (BRANCH_MAP_IDS) KHÔNG NPC vẫn hợp lệ", () => {
    // worldNpcs() KHÔNG tạo NPC cho bản đồ nhánh (ho_lam_hai...); dữ liệu thật vẫn sạch → luật 5 yên lặng.
    expect(noiDungCheoViolations(worldNpcs(), [])).toEqual([]);
  });

  it("luật 6: nhiệm vụ title 'Kỳ ngộ: ...' mà `daily` → báo lỗi", () => {
    const quests = [quest("ky_ngoi", { title: "Kỳ ngộ: Giọt sương đầu mùa", daily: true })];
    const errs = noiDungCheoViolations(worldNpcs(), quests);
    expect(errs.length).toBe(1);
    expect(errs[0]).toContain("ky_ngoi");
    expect(errs[0]).toContain("Kỳ ngộ");
  });

  it("luật 6: 'Kỳ ngộ:' KHÔNG daily → hợp lệ; việc phụ daily KHÔNG phải kỳ ngộ → hợp lệ", () => {
    const quests = [
      quest("ky_ngoi_ok", { title: "Kỳ ngộ: Giọt sương đầu mùa" }), // không daily
      quest("viec_ngay", { title: "Dán cáo thị", daily: true }), // daily nhưng KHÔNG phải kỳ ngộ
    ];
    expect(noiDungCheoViolations(worldNpcs(), quests)).toEqual([]);
  });

  it("luật 7: bước collect đòi vật phẩm KHÔNG ai rơi ở bản đồ NPC giao → báo id nhiệm vụ + itemId + bản đồ", () => {
    // Đột biến ĐỎ — lặp đúng lỗi thật hx_tay_ue_xa_mieu @ ed4f6b476: người giao ở Ma Xà Hoang, gom `vay_mang`
    // nhưng Ma Xà Hoang chỉ có Xà tộc (thanh_lan_mang / xa_tram / ...), KHÔNG loài nào rơi vay_mang → việc KHÔNG làm được tại chỗ.
    const mxh = npc("hue_nghiem_sim", { mapId: MA_XA_HOANG_ID });
    const quests = [
      quest("gom_sai_map", {
        giver: "hue_nghiem_sim",
        steps: [{ kind: "collect", itemId: "vay_mang", count: 6 }],
      }),
    ];
    const errs = noiDungCheoViolations([...worldNpcs(), mxh], quests);
    expect(errs.length).toBe(1);
    expect(errs[0]).toContain("gom_sai_map");
    expect(errs[0]).toContain("vay_mang");
    expect(errs[0]).toContain("ma_xa_hoang");
  });

  it("luật 7: bước collect đòi vật phẩm RƠI ĐƯỢC ở bản đồ NPC giao → KHÔNG lỗi (ca sửa: xa_thue rơi từ Xà tộc Ma Xà Hoang)", () => {
    // `xa_thue` rơi 0,4 từ thanh_lan_mang / xa_tram — cả hai cap>0 ở Ma Xà Hoang → hợp lệ.
    const mxh = npc("hue_nghiem_sim", { mapId: MA_XA_HOANG_ID });
    const quests = [
      quest("gom_dung_map", {
        giver: "hue_nghiem_sim",
        steps: [{ kind: "collect", itemId: "xa_thue", count: 6 }],
      }),
    ];
    expect(noiDungCheoViolations([...worldNpcs(), mxh], quests)).toEqual([]);
  });

  it("luật 7: collect vật phẩm sinh ở Lạc Hà (bản đồ mặc định của truong_tran) → hợp lệ, KHÔNG dương tính giả", () => {
    // `long_tho` rơi từ `tho` sinh ở Lạc Hà → hợp lệ; worldNpcs() đủ NPC cho Luật 5 yên lặng.
    const quests = [
      quest("gom_lac_ha", { steps: [{ kind: "collect", itemId: "long_tho", count: 3 }] }),
    ];
    expect(noiDungCheoViolations(worldNpcs(), quests)).toEqual([]);
  });

  it("bảng tối thiểu hợp lệ → KHÔNG lỗi (không dương tính giả)", () => {
    // worldNpcs() đủ NPC cho mọi bản đồ; quest talk-step trỏ NPC có thật → mọi luật yên lặng.
    const npcs = worldNpcs();
    const quests = [
      quest("q1", { steps: [{ kind: "talk", npcId: "truong_tran" }] }),
      quest("q2", { steps: [{ kind: "kill", monster: "lang", count: 1 }] }), // lang sinh ở Lạc Hà
    ];
    expect(noiDungCheoViolations(npcs, quests)).toEqual([]);
  });

  it("đều bắt được: giver sai + talk sai + dialog rỗng → 3 lỗi riêng (luật 1/2/3)", () => {
    const npcs = [...worldNpcs(), npc("cua", { dialog: [] })];
    const quests = [
      quest("q1", { giver: "khong_co" }),
      quest("q2", { steps: [{ kind: "talk", npcId: "loat_i" }] }),
    ];
    const errs = noiDungCheoViolations(npcs, quests);
    expect(errs).toHaveLength(3);
    expect(errs.some((e) => e.includes("q1") && e.includes("khong_co"))).toBe(true);
    expect(errs.some((e) => e.includes("q2") && e.includes("loat_i"))).toBe(true);
    expect(errs.some((e) => e.includes("cua"))).toBe(true);
  });
});
