// Chuỗi chính chương 8 (U Hồn Điện, #1663 lát 8-C; `docs/KICH_BAN_CHUONG_7_8.md` mục 4): ba nhiệm vụ chính nối sau `trieu_khu_mo_rong`, ba việc phụ, năm NPC đứng TRONG trạm Vọng Quan,
// vật phẩm cốt truyện `manh_bia_chan_cua` (Hạt Hoàng Thủ Lăng rơi CHẮC 3-4 mảnh, KHÔNG bán được). Bậc nhận chọn theo bảng an toàn solo ở `docs/CAN_BANG.md` (mô hình `luyen-hu-hop-the-kinh-te.ts`).
// Chốt chặn: đột biến dữ liệu phải làm đỏ ít nhất một ca.
import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { beforeAll, describe, expect, it } from "vitest";
import {
  DROP_TABLES,
  ITEM_BY_ID,
  MONSTER_BY_ID,
  NPC_BY_ID,
  QUESTS,
  QUEST_BY_ID,
  TRIEU_KHU_ID,
  U_HON_DIEN_ID,
  expToNext,
  getMap,
  sellPrice,
  type QuestDef,
} from "./index";
import { adoptTiledMapFiles } from "./map-files";

/** Chữ Hán (CJK): lời thoại / mô tả Tiên Giới tiếng Việt, KHÔNG được có. */
const CJK = new RegExp(
  "[" + String.fromCharCode(92) + "u4e00-" + String.fromCharCode(92) + "u9fff]",
);

const CHAIN = ["u_hon_dien_vong_quan", "u_hon_dien_bia", "u_hon_dien_hoang_chan_cua"] as const;
const SIDE = ["hc_lai_buon_can_nuoc", "hc_gieng_co", "hc_mo_than_giu_nuoc"] as const;
const NPC_IDS = [
  "quan_uy_vong_quan",
  "bang_that",
  "tho_mo_ho_tam_chi",
  "lai_buon_vong_quan",
  "thu_bia_hat",
] as const;
const q = (id: string): QuestDef => QUEST_BY_ID[id];

const NGUON_DOC = readFileSync(
  resolve(dirname(fileURLToPath(import.meta.url)), "../../docs/NGUON_NOI_DUNG.md"),
  "utf8",
);

beforeAll(() => adoptTiledMapFiles());

describe("chuỗi chính chương 8, U Hồn Điện (#1663 lát 8-C)", () => {
  it("nối liền: trieu_khu_mo_rong -> vong_quan -> bia -> hoang_chan_cua, nhiệm vụ cuối nối sang chương 9 (`kiem_trach_cong_bac`, #1703 lát 9-C); mỗi nhiệm vụ có đúng một nhiệm vụ đứng trước, không phải việc phụ", () => {
    expect(q("trieu_khu_mo_rong").next).toBe("u_hon_dien_vong_quan");
    expect(q("u_hon_dien_vong_quan").next).toBe("u_hon_dien_bia");
    expect(q("u_hon_dien_bia").next).toBe("u_hon_dien_hoang_chan_cua");
    expect(q("u_hon_dien_hoang_chan_cua").next).toBe("kiem_trach_cong_bac"); // chương 9 (#1703 lát 9-C)
    for (const id of CHAIN) {
      expect(
        QUESTS.filter((o) => o.next === id).length,
        `${id}: đúng một nhiệm vụ đứng trước`,
      ).toBe(1);
      expect(q(id).daily, id).toBeFalsy();
      expect(q(id).desc.startsWith("Việc phụ"), `${id}: là nhiệm vụ CHÍNH`).toBe(false);
    }
  });

  it("người giao: Lão Đò (Bến Vong Xuyên) giao 8.1; Quan úy Phương Hộ giao 8.2 và 8.3 (đứng ở Vọng Quan); việc phụ giao ở lái buôn Mạc Thanh, lão giữ bia Thạch Thủ, kẻ trộm mộ Hồ Tam Chỉ", () => {
    expect(q("u_hon_dien_vong_quan").giver).toBe("lao_do");
    expect(NPC_BY_ID.lao_do.mapId).toBe(TRIEU_KHU_ID);
    expect(q("u_hon_dien_bia").giver).toBe("quan_uy_vong_quan");
    expect(q("u_hon_dien_hoang_chan_cua").giver).toBe("quan_uy_vong_quan");
    for (const id of ["u_hon_dien_bia", "u_hon_dien_hoang_chan_cua"])
      expect(NPC_BY_ID[q(id).giver].mapId, id).toBe(U_HON_DIEN_ID);
    expect(q("hc_lai_buon_can_nuoc").giver).toBe("lai_buon_vong_quan");
    expect(q("hc_gieng_co").giver).toBe("thu_bia_hat");
    expect(q("hc_mo_than_giu_nuoc").giver).toBe("tho_mo_ho_tam_chi");
  });

  it("lời Lão Đò khớp bước (nit B ở #1695): 8.1 chỉ có bước đạt cảnh giới, không có vật phẩm thư, nên lời nhận KHÔNG dặn 'mang thư' và lời trả không bảo 'mang tới đó' (thư đã gửi từ trước, người chơi chỉ tới nói tên)", () => {
    const talk = q("u_hon_dien_vong_quan").talk!;
    expect(q("u_hon_dien_vong_quan").steps.every((st) => st.kind === "reachRealm")).toBe(true);
    expect(talk.offer.join(" ")).not.toMatch(/mang (thư|theo thư)/);
    expect(talk.offer.join(" ")).toMatch(/thư ta đã gửi/i);
    expect(talk.complete.join(" ")).toMatch(/Thư của ta ông ấy đã biết/);
    // lời trả của nhiệm vụ trước nối sang: bảo đi tìm Phương Hộ, không bảo mang đồ
    const truoc = q("trieu_khu_mo_rong").talk!.complete.join(" ");
    expect(truoc).toMatch(/tìm Quan úy Phương Hộ/);
    expect(truoc).not.toMatch(/mang tới đó/);
  });

  it("bước đúng kịch bản (bản 2): 8.1 reachRealm Hợp Thể sơ kỳ; 8.2 talk Hồ Tam Chỉ -> kill Cửu Tiết Hạt x25 -> talk Thạch Thủ; 8.3 kill Tử Sa Hạt Vương -> kill Hạt Hoàng -> collect mảnh bia chắn cửa x1 -> talk Bằng Thất", () => {
    expect(q("u_hon_dien_vong_quan").steps).toEqual([{ kind: "reachRealm", realm: 7, tier: 0 }]);
    expect(q("u_hon_dien_bia").steps).toEqual([
      { kind: "talk", npcId: "tho_mo_ho_tam_chi" },
      { kind: "kill", monster: "cuu_tiet_hat", count: 25 },
      { kind: "talk", npcId: "thu_bia_hat" },
    ]);
    expect(q("u_hon_dien_hoang_chan_cua").steps).toEqual([
      { kind: "kill", monster: "tu_sa_hat_vuong", count: 1 },
      { kind: "kill", monster: "hat_hoang_thu_lang", count: 1 },
      { kind: "collect", itemId: "manh_bia_chan_cua", count: 1 },
      { kind: "talk", npcId: "bang_that" },
    ]);
  });

  it("bậc nhận theo bảng an toàn solo: 8.1 nhận từ {6,2} (nối từ chương 7), 8.2 Sơ kỳ (Cửu Tiết Hạt an toàn từ Sơ kỳ), 8.3 Trung kỳ; việc phụ: Sa Hạt Sơ kỳ, Cửu Tiết Hạt Trung kỳ, Huyết Vĩ Hạt Hậu kỳ (chỉ an toàn solo từ Hậu kỳ); KHÔNG bước kill Thiên Độc Hạt (không an toàn solo)", () => {
    expect(q("u_hon_dien_vong_quan").minRealm).toEqual({ realm: 6, tier: 2 });
    expect(q("u_hon_dien_bia").minRealm).toEqual({ realm: 7, tier: 0 });
    expect(q("u_hon_dien_hoang_chan_cua").minRealm).toEqual({ realm: 7, tier: 1 });
    expect(q("hc_lai_buon_can_nuoc").minRealm).toEqual({ realm: 7, tier: 0 });
    expect(q("hc_gieng_co").minRealm).toEqual({ realm: 7, tier: 1 });
    expect(q("hc_mo_than_giu_nuoc").minRealm).toEqual({ realm: 7, tier: 2 });
    for (const id of [...CHAIN, ...SIDE])
      for (const st of q(id).steps)
        if (st.kind === "kill") expect(st.monster, id).not.toBe("thien_doc_hat");
  });

  it("steps: quái SINH ở U Hồn Điện, vật phẩm thu được RƠI từ quái sinh ở đó, NPC talk đứng ở U Hồn Điện; hai bước trùm của 8.3 là trùm", () => {
    const uh = getMap(U_HON_DIEN_ID)!;
    for (const id of [...CHAIN, ...SIDE]) {
      for (const st of q(id).steps) {
        if (st.kind === "kill") {
          expect(MONSTER_BY_ID[st.monster], `${id}: ${st.monster}`).toBeDefined();
          expect(
            uh.monsterCapOf(st.monster),
            `${id}: ${st.monster} sinh ở U Hồn Điện`,
          ).toBeGreaterThan(0);
        }
        if (st.kind === "collect") {
          expect(ITEM_BY_ID[st.itemId], `${id}: ${st.itemId}`).toBeDefined();
          const nguon = Object.entries(DROP_TABLES).filter(
            ([m, drops]) => uh.monsterCapOf(m) > 0 && drops.some((d) => d.itemId === st.itemId),
          );
          expect(
            nguon.length,
            `${id}: ${st.itemId} phải rơi từ quái sinh ở U Hồn Điện`,
          ).toBeGreaterThan(0);
        }
        if (st.kind === "talk")
          expect(NPC_BY_ID[st.npcId]?.mapId, `${id}: ${st.npcId}`).toBe(U_HON_DIEN_ID);
      }
    }
    for (const t of ["tu_sa_hat_vuong", "hat_hoang_thu_lang"])
      expect(MONSTER_BY_ID[t].boss).toBeTruthy();
  });

  it("mảnh bia chắn cửa: CHỈ Hạt Hoàng Thủ Lăng rơi, CHẮC (chance 1) 3-4 mảnh (đội 3-4 người mỗi người một mảnh); việc phụ đủ nguyên liệu sau khi hạ số quái yêu cầu", () => {
    for (const [mon, drops] of Object.entries(DROP_TABLES))
      if (mon !== "hat_hoang_thu_lang")
        expect(
          drops.some((x) => x.itemId === "manh_bia_chan_cua"),
          `${mon} không được rơi vật phẩm cốt truyện`,
        ).toBe(false);
    const d = DROP_TABLES.hat_hoang_thu_lang.find((x) => x.itemId === "manh_bia_chan_cua")!;
    expect([d.chance, d.min, d.max]).toEqual([1, 3, 4]);
    const du = (mon: string, item: string, kills: number, need: number) => {
      const r = DROP_TABLES[mon].find((x) => x.itemId === item)!;
      expect(kills * r.chance * ((r.min + r.max) / 2), `${mon} -> ${item}`).toBeGreaterThanOrEqual(
        need,
      );
    };
    du("sa_hat", "nang_doc_hat", 25, 10);
    du("cuu_tiet_hat", "gai_doc_hat_vuong", 20, 6);
    du("huyet_vi_hat", "nang_doc_hat", 20, 10);
  });

  it("thưởng tu vi: chuỗi >= sàn 5 % thanh bậc nhận, TỔNG đúng 10.100.000 (4,68 % thanh Hợp Thể, trần 10 %); việc phụ >= sàn 2 %, tổng 4.350.000 (2,01 %, trần 4 %)", () => {
    let tong = 0;
    for (const id of CHAIN) {
      const m = q(id).minRealm!;
      expect(q(id).rewards.exp!, `${id}: dưới sàn`).toBeGreaterThanOrEqual(
        Math.ceil(0.05 * expToNext(m.realm, m.tier)),
      );
      tong += q(id).rewards.exp!;
    }
    // 8.1 tính vào Hợp Thể (bước reachRealm): sàn 5 % thanh sơ kỳ Hợp Thể
    expect(q("u_hon_dien_vong_quan").rewards.exp!).toBeGreaterThanOrEqual(
      Math.ceil(0.05 * expToNext(7, 0)),
    );
    expect(tong, "tổng chuỗi chương 8").toBe(10_100_000);
    const bars = [0, 1, 2].reduce((a, t) => a + expToNext(7, t), 0);
    expect(tong / bars).toBeLessThanOrEqual(0.1);
    let phu = 0;
    for (const id of SIDE) {
      const m = q(id).minRealm!;
      expect(q(id).rewards.exp!, `${id}: dưới sàn`).toBeGreaterThanOrEqual(
        Math.ceil(0.02 * expToNext(m.realm, m.tier)),
      );
      phu += q(id).rewards.exp!;
    }
    expect(phu, "tổng việc phụ chương 8").toBe(4_350_000);
    expect(phu / bars).toBeLessThanOrEqual(0.04);
  });

  it("thưởng đan có thật và KHÔNG thưởng kinh quyển; ba việc phụ mô tả mở đầu 'Việc phụ (không bắt buộc)', không có người đứng trước", () => {
    for (const id of [...CHAIN, ...SIDE])
      for (const it of q(id).rewards.items ?? []) {
        expect(ITEM_BY_ID[it.itemId], `${id}: ${it.itemId}`).toBeDefined();
        expect(ITEM_BY_ID[it.itemId].type, `${id}: ${it.itemId} không phải sách`).not.toBe("book");
      }
    for (const id of SIDE) {
      expect(q(id).desc.startsWith("Việc phụ (không bắt buộc)"), id).toBe(true);
      expect(
        QUESTS.some((o) => o.next === id),
        `${id}: không được là next`,
      ).toBe(false);
      expect(q(id).next, id).toBeUndefined();
    }
  });

  it("Mảnh bia chắn cửa: nguyên liệu KHÔNG bán được (sellPrice 0)", () => {
    expect(ITEM_BY_ID.manh_bia_chan_cua.type).toBe("material");
    expect(sellPrice("manh_bia_chan_cua")).toBe(0);
  });

  it("năm NPC mới đứng ở U Hồn Điện, trong trạm, ô đi lại được, 4-5 dòng thoại, không chữ Hán, không xưng 'bạn'; Thạch Thủ đọc câu trên bia, Phương Hộ nhắc 'ải', Bằng Thất nhắc 'Hoàng'", () => {
    const uh = getMap(U_HON_DIEN_ID)!;
    for (const id of NPC_IDS) {
      const n = NPC_BY_ID[id];
      expect(n, id).toBeDefined();
      expect(n.mapId, id).toBe(U_HON_DIEN_ID);
      expect(uh.inTown(n.x, n.y), `${id}: trong trạm`).toBe(true);
      expect(uh.isBlockedPx(n.x, n.y), `${id}: ô đi lại được`).toBe(false);
      expect(n.dialog.length, id).toBeGreaterThanOrEqual(4);
      expect(n.dialog.length, id).toBeLessThanOrEqual(5);
      for (const line of n.dialog) {
        expect(CJK.test(line), `${id}: "${line}" có chữ Hán`).toBe(false);
        expect(line.toLowerCase().includes("bạn"), `${id}: xưng 'bạn'`).toBe(false);
      }
    }
    expect(NPC_BY_ID.thu_bia_hat.dialog.join(" ")).toContain(
      "Hoàng không cướp cửa. Hoàng chặn cửa.",
    );
    expect(NPC_BY_ID.quan_uy_vong_quan.dialog.join(" ")).toContain("ải");
    expect(NPC_BY_ID.bang_that.dialog.join(" ")).toContain("Hoàng");
    // lời Bằng Thất bị nhập ("Ta không cướp. Ta chắn.") là cảnh kết của 8.3, KHÔNG lộ sớm ở lời thoại thường
    expect(NPC_BY_ID.bang_that.dialog.join(" ")).not.toContain("Ta không cướp. Ta chắn.");
    expect(q("u_hon_dien_hoang_chan_cua").talk.complete.join(" ")).toContain(
      "Ta không cướp. Ta chắn.",
    );
  });

  it("đủ ba nhóm lời thoại cho mỗi nhiệm vụ; mô tả và lời thoại không chữ Hán, không xưng 'bạn'", () => {
    for (const id of [...CHAIN, ...SIDE]) {
      const def = q(id);
      for (const g of ["offer", "progress", "complete"] as const)
        expect(def.talk[g].length, `${id}: ${g}`).toBeGreaterThan(0);
      expect(CJK.test(def.title) || CJK.test(def.desc), `${id}: có chữ Hán`).toBe(false);
      for (const line of [...def.talk.offer, ...def.talk.progress, ...def.talk.complete]) {
        expect(CJK.test(line), `${id}: "${line}" có chữ Hán`).toBe(false);
        expect(line.toLowerCase().includes("bạn"), `${id}: xưng 'bạn'`).toBe(false);
      }
    }
  });

  it("nguồn: ở docs/NGUON_NOI_DUNG.md mục 3 có lore Bia đá Hạt tộc, `npc.bang_that` (chương 8), NPC gốc và bốn encounter, ghi #1663, KHONG_AP_DUNG", () => {
    const rowsOf = (key: string) =>
      NGUON_DOC.split("\n").filter(
        (r) => r.startsWith("|") && r.includes(key) && r.includes("#1663"),
      );
    const CASES: [string, string][] = [
      ["`lore.doan_thien_hat_bia` (Bia đá Hạt tộc)", "su_kien"],
      ["`shared/src/npcs.ts` id `bang_that` (Bằng Thất, trạm Vọng Quan", "du_lieu"],
      ["`quan_uy_vong_quan` (Phương Hộ)", "du_lieu"],
      ["`ev.hd_mac_nguoi_dao_mo` (Kẻ trộm mộ)", "su_kien"],
      ["`ev.hd_mac_lai_buon_can_nuoc` (Lái buôn cạn nước)", "su_kien"],
      ["`ev.hd_mac_gieng_co` (Giếng cổ giữa cát)", "su_kien"],
      ["`ev.hd_mac_mo_than_giu_nuoc` (Mộ thần giữ nước)", "su_kien"],
    ];
    for (const [key, loai] of CASES) {
      const rows = rowsOf(key);
      expect(rows.length, `${key}: số dòng nguồn ghi #1663`).toBe(1);
      const cols = rows[0].split("|").map((c) => c.trim());
      expect([cols[1], cols[5], cols[6]], key).toEqual([loai, "#1663", "KHONG_AP_DUNG"]);
    }
  });
});
