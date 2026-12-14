// Chuỗi chính chương 9 (Kiếm Trạch, #1703 lát 9-C; `docs/KICH_BAN_CHUONG_9_10.md` mục 3): ba nhiệm vụ chính nối sau `u_hon_dien_hoang_chan_cua`, ba việc phụ, bốn NPC mới đứng TRONG trạm Tiểu Phong Quan
// (cùng thợ rèn ở lát 9-B1), vật phẩm cốt truyện `manh_tan_bia_kiem_trach` (Vạn Kiếm Oán Hồn và Ngũ Tổ Tàn Trận rơi CHẮC 3-4 mảnh, KHÔNG bán được). Bậc nhận chọn theo bảng an toàn solo đo bằng `huntRate` /
// `dangerFraction` (Âm Binh, Cổ Chiến Khôi Binh, Thiết Giáp Âm Binh an toàn từ Sơ kỳ Đại Thừa; Kiếm Linh từ Trung kỳ; Cổ Chiến Khôi Lỗi từ Hậu kỳ; Âm Tướng không an toàn solo ở bậc nào).
// Chốt chặn: đột biến dữ liệu phải làm đỏ ít nhất một ca.
import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { beforeAll, describe, expect, it } from "vitest";
import {
  DROP_TABLES,
  ITEM_BY_ID,
  KIEM_TRACH_ID,
  MONSTER_BY_ID,
  NPC_BY_ID,
  QUESTS,
  QUEST_BY_ID,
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

const CHAIN = ["kiem_trach_cong_bac", "kiem_trach_kiem_gay", "kiem_trach_tan_bia"] as const;
const SIDE = ["kt_kiem_lanh_giua_dam", "kt_linh_tuan_khong_nghi", "kt_quan_dem_thieu"] as const;
const NPC_IDS = [
  "quan_thu_tieu_phong",
  "kiem_nhan_gia",
  "sa_di_giu_bia",
  "doi_truong_tuan_tieu_phong",
] as const;
const q = (id: string): QuestDef => QUEST_BY_ID[id];

const NGUON_DOC = readFileSync(
  resolve(dirname(fileURLToPath(import.meta.url)), "../../docs/NGUON_NOI_DUNG.md"),
  "utf8",
);

beforeAll(() => adoptTiledMapFiles());

describe("chuỗi chính chương 9, Kiếm Trạch (#1703 lát 9-C)", () => {
  it("nối liền: u_hon_dien_hoang_chan_cua -> cong_bac -> kiem_gay -> tan_bia, nhiệm vụ cuối nối sang chương 10 (`thien_mon_ha_cong_bac`, #1703 lát 10-C); mỗi nhiệm vụ có đúng một nhiệm vụ đứng trước, không phải việc phụ", () => {
    expect(q("u_hon_dien_hoang_chan_cua").next).toBe("kiem_trach_cong_bac");
    expect(q("kiem_trach_cong_bac").next).toBe("kiem_trach_kiem_gay");
    expect(q("kiem_trach_kiem_gay").next).toBe("kiem_trach_tan_bia");
    expect(q("kiem_trach_tan_bia").next).toBe("thien_mon_ha_cong_bac"); // chương 10 (#1703 lát 10-C)
    for (const id of CHAIN) {
      expect(
        QUESTS.filter((o) => o.next === id).length,
        `${id}: đúng một nhiệm vụ đứng trước`,
      ).toBe(1);
      expect(q(id).daily, id).toBeFalsy();
      expect(q(id).desc.startsWith("Việc phụ"), `${id}: là nhiệm vụ CHÍNH`).toBe(false);
    }
  });

  it("người giao: Quan úy Phương Hộ (đứng ở Vọng Quan, U Hồn Điện) giao 9.1; Quan thủ Chu Kiếm giao 9.2 và 9.3 (đứng ở Tiểu Phong Quan); việc phụ giao ở kiếm nô Mạc Quy và đội trưởng Hạ Tòng", () => {
    expect(q("kiem_trach_cong_bac").giver).toBe("quan_uy_vong_quan");
    expect(NPC_BY_ID.quan_uy_vong_quan.mapId).toBe(U_HON_DIEN_ID);
    expect(q("kiem_trach_kiem_gay").giver).toBe("quan_thu_tieu_phong");
    expect(q("kiem_trach_tan_bia").giver).toBe("quan_thu_tieu_phong");
    for (const id of ["kiem_trach_kiem_gay", "kiem_trach_tan_bia"])
      expect(NPC_BY_ID[q(id).giver].mapId, id).toBe(KIEM_TRACH_ID);
    expect(q("kt_kiem_lanh_giua_dam").giver).toBe("kiem_nhan_gia");
    expect(q("kt_linh_tuan_khong_nghi").giver).toBe("doi_truong_tuan_tieu_phong");
    expect(q("kt_quan_dem_thieu").giver).toBe("doi_truong_tuan_tieu_phong");
  });

  it("lời nối chương 8 -> 9: lời trả của `u_hon_dien_hoang_chan_cua` bảo quay lại Phương Hộ khi đạt Đại Thừa; 9.1 chỉ có bước đạt cảnh giới và lời trả bảo đi tìm Quan thủ Chu Kiếm", () => {
    expect(q("u_hon_dien_hoang_chan_cua").talk.complete.join(" ")).toMatch(
      /đạt Đại Thừa thì quay lại gặp ta/,
    );
    expect(q("kiem_trach_cong_bac").steps.every((st) => st.kind === "reachRealm")).toBe(true);
    expect(q("kiem_trach_cong_bac").talk.complete.join(" ")).toMatch(/Quan thủ Chu Kiếm/);
  });

  it("bước đúng kịch bản: 9.1 reachRealm Đại Thừa sơ kỳ; 9.2 talk Mạc Quy -> kill Kiếm Linh x25 -> collect Tàn Kiếm Ý x8; 9.3 talk Vô Ngôn -> kill Vạn Kiếm Oán Hồn -> collect mảnh tàn bia -> kill Ngũ Tổ Tàn Trận -> talk Vô Ngôn", () => {
    expect(q("kiem_trach_cong_bac").steps).toEqual([{ kind: "reachRealm", realm: 8, tier: 0 }]);
    expect(q("kiem_trach_kiem_gay").steps).toEqual([
      { kind: "talk", npcId: "kiem_nhan_gia" },
      { kind: "kill", monster: "kiem_linh", count: 25 },
      { kind: "collect", itemId: "tan_kiem_y", count: 8 },
    ]);
    expect(q("kiem_trach_tan_bia").steps).toEqual([
      { kind: "talk", npcId: "sa_di_giu_bia" },
      { kind: "kill", monster: "van_kiem_oan_hon", count: 1 },
      { kind: "collect", itemId: "manh_tan_bia_kiem_trach", count: 1 },
      { kind: "kill", monster: "ngu_to_tan_tran", count: 1 },
      { kind: "talk", npcId: "sa_di_giu_bia" },
    ]);
    expect(q("kt_kiem_lanh_giua_dam").steps).toEqual([
      { kind: "kill", monster: "kiem_linh", count: 20 },
      { kind: "collect", itemId: "tan_kiem_y", count: 6 },
    ]);
    expect(q("kt_linh_tuan_khong_nghi").steps).toEqual([
      { kind: "kill", monster: "am_binh", count: 40 },
      { kind: "collect", itemId: "am_binh_lenh", count: 6 },
    ]);
    expect(q("kt_quan_dem_thieu").steps).toEqual([
      { kind: "kill", monster: "co_chien_khoi_binh", count: 20 },
      { kind: "collect", itemId: "co_khoi_tan_giap", count: 8 },
    ]);
  });

  it("bậc nhận theo bảng an toàn solo: 9.1 nhận từ {7,2} (nối từ chương 8), 9.2 Trung kỳ (Kiếm Linh an toàn từ Trung kỳ), 9.3 Hậu kỳ; việc phụ: Âm Binh Sơ kỳ, Kiếm Linh Trung kỳ, Cổ Chiến Khôi Binh Hậu kỳ; KHÔNG bước nào bắt giết Âm Tướng (không an toàn solo)", () => {
    expect(q("kiem_trach_cong_bac").minRealm).toEqual({ realm: 7, tier: 2 });
    expect(q("kiem_trach_kiem_gay").minRealm).toEqual({ realm: 8, tier: 1 });
    expect(q("kiem_trach_tan_bia").minRealm).toEqual({ realm: 8, tier: 2 });
    expect(q("kt_linh_tuan_khong_nghi").minRealm).toEqual({ realm: 8, tier: 0 });
    expect(q("kt_kiem_lanh_giua_dam").minRealm).toEqual({ realm: 8, tier: 1 });
    expect(q("kt_quan_dem_thieu").minRealm).toEqual({ realm: 8, tier: 2 });
    for (const id of [...CHAIN, ...SIDE])
      for (const st of q(id).steps)
        if (st.kind === "kill") expect(st.monster, id).not.toBe("am_tuong");
  });

  it("steps: quái SINH ở Kiếm Trạch, vật phẩm thu được RƠI từ quái sinh ở đó, NPC talk đứng ở Kiếm Trạch; hai bước trùm của 9.3 là trùm", () => {
    const kt = getMap(KIEM_TRACH_ID)!;
    for (const id of [...CHAIN.slice(1), ...SIDE]) {
      for (const st of q(id).steps) {
        if (st.kind === "kill") {
          expect(MONSTER_BY_ID[st.monster], `${id}: ${st.monster}`).toBeDefined();
          expect(
            kt.monsterCapOf(st.monster),
            `${id}: ${st.monster} sinh ở Kiếm Trạch`,
          ).toBeGreaterThan(0);
        }
        if (st.kind === "collect") {
          expect(ITEM_BY_ID[st.itemId], `${id}: ${st.itemId}`).toBeDefined();
          const nguon = Object.entries(DROP_TABLES).filter(
            ([m, drops]) => kt.monsterCapOf(m) > 0 && drops.some((d) => d.itemId === st.itemId),
          );
          expect(
            nguon.length,
            `${id}: ${st.itemId} phải rơi từ quái sinh ở Kiếm Trạch`,
          ).toBeGreaterThan(0);
        }
        if (st.kind === "talk")
          expect(NPC_BY_ID[st.npcId]?.mapId, `${id}: ${st.npcId}`).toBe(KIEM_TRACH_ID);
      }
    }
    for (const t of ["van_kiem_oan_hon", "ngu_to_tan_tran"])
      expect(MONSTER_BY_ID[t].boss).toBeTruthy();
  });

  it("mảnh tàn bia Đoạn Thiên: CHỈ Vạn Kiếm Oán Hồn và Ngũ Tổ Tàn Trận rơi, CHẮC (chance 1) 3-4 mảnh (đội 3-4 người mỗi người một mảnh); nguyên liệu việc phụ / 9.2 đủ sau khi hạ số quái yêu cầu", () => {
    for (const [mon, drops] of Object.entries(DROP_TABLES))
      if (mon !== "van_kiem_oan_hon" && mon !== "ngu_to_tan_tran")
        expect(
          drops.some((x) => x.itemId === "manh_tan_bia_kiem_trach"),
          `${mon} không được rơi vật phẩm cốt truyện`,
        ).toBe(false);
    for (const mon of ["van_kiem_oan_hon", "ngu_to_tan_tran"]) {
      const d = DROP_TABLES[mon].find((x) => x.itemId === "manh_tan_bia_kiem_trach")!;
      expect([d.chance, d.min, d.max], mon).toEqual([1, 3, 4]);
    }
    const du = (mon: string, item: string, kills: number, need: number) => {
      const r = DROP_TABLES[mon].find((x) => x.itemId === item)!;
      expect(kills * r.chance * ((r.min + r.max) / 2), `${mon} -> ${item}`).toBeGreaterThanOrEqual(
        need,
      );
    };
    du("kiem_linh", "tan_kiem_y", 25, 8);
    du("kiem_linh", "tan_kiem_y", 20, 6);
    du("am_binh", "am_binh_lenh", 40, 6);
    du("co_chien_khoi_binh", "co_khoi_tan_giap", 20, 8);
  });

  it("thưởng tu vi: chuỗi >= sàn 5 % thanh bậc nhận, TỔNG đúng 64.900.000 (5,0 % thanh Đại Thừa, trần 10 %); việc phụ >= sàn 2 %, tổng 26.000.000 (2,0 %, trần 4 %)", () => {
    let tong = 0;
    for (const id of CHAIN) {
      const m = q(id).minRealm!;
      expect(q(id).rewards.exp!, `${id}: dưới sàn`).toBeGreaterThanOrEqual(
        Math.ceil(0.05 * expToNext(m.realm, m.tier)),
      );
      tong += q(id).rewards.exp!;
    }
    // 9.1 tính vào Đại Thừa (bước reachRealm): sàn 5 % thanh sơ kỳ Đại Thừa
    expect(q("kiem_trach_cong_bac").rewards.exp!).toBeGreaterThanOrEqual(
      Math.ceil(0.05 * expToNext(8, 0)),
    );
    expect(tong, "tổng chuỗi chương 9").toBe(64_900_000);
    const bars = [0, 1, 2].reduce((a, t) => a + expToNext(8, t), 0);
    expect(tong / bars).toBeLessThanOrEqual(0.1);
    let phu = 0;
    for (const id of SIDE) {
      const m = q(id).minRealm!;
      expect(q(id).rewards.exp!, `${id}: dưới sàn`).toBeGreaterThanOrEqual(
        Math.ceil(0.02 * expToNext(m.realm, m.tier)),
      );
      phu += q(id).rewards.exp!;
    }
    expect(phu, "tổng việc phụ chương 9").toBe(26_000_000);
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

  it("Mảnh tàn bia Đoạn Thiên: nguyên liệu KHÔNG bán được (sellPrice 0)", () => {
    expect(ITEM_BY_ID.manh_tan_bia_kiem_trach.type).toBe("material");
    expect(sellPrice("manh_tan_bia_kiem_trach")).toBe(0);
  });

  it("bốn NPC mới đứng ở Kiếm Trạch, trong trạm, ô đi lại được, cách nhau và cách thợ rèn > 64 px, 4 dòng thoại, không chữ Hán, không xưng 'bạn'; Vô Ngôn nhắc bia khắc năm cái tên, Chu Kiếm nhắc kiếm gãy", () => {
    const kt = getMap(KIEM_TRACH_ID)!;
    const ids = [...NPC_IDS, "tho_ren_tieu_phong_quan"];
    for (const id of NPC_IDS) {
      const n = NPC_BY_ID[id];
      expect(n, id).toBeDefined();
      expect(n.mapId, id).toBe(KIEM_TRACH_ID);
      expect(kt.inTown(n.x, n.y), `${id}: trong trạm`).toBe(true);
      expect(kt.isBlockedPx(n.x, n.y), `${id}: ô đi lại được`).toBe(false);
      expect(n.dialog.length, id).toBe(4);
      for (const line of n.dialog) {
        expect(CJK.test(line), `${id}: "${line}" có chữ Hán`).toBe(false);
        expect(line.toLowerCase().includes("bạn"), `${id}: xưng 'bạn'`).toBe(false);
      }
    }
    for (const a of ids)
      for (const b of ids)
        if (a < b)
          expect(
            Math.hypot(NPC_BY_ID[a].x - NPC_BY_ID[b].x, NPC_BY_ID[a].y - NPC_BY_ID[b].y),
            `${a} / ${b}`,
          ).toBeGreaterThan(64);
    expect(NPC_BY_ID.sa_di_giu_bia.dialog.join(" ")).toContain("Bia khắc năm cái tên");
    expect(NPC_BY_ID.quan_thu_tieu_phong.dialog.join(" ")).toContain("kiếm gãy");
    // chân tướng thứ hai chỉ lộ ở lời trả của 9.3, KHÔNG lộ sớm ở lời thoại thường
    expect(NPC_BY_ID.sa_di_giu_bia.dialog.join(" ")).not.toContain("không khoá vì ác");
    expect(q("kiem_trach_tan_bia").talk.complete.join(" ")).toContain("Thiên Môn không tự đóng");
    expect(q("kiem_trach_tan_bia").talk.complete.join(" ")).toContain("sợ hết chỗ đứng");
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

  it("nguồn: ở docs/NGUON_NOI_DUNG.md mục 3 có lore Năm người khóa cửa (chuỗi chính + mảnh bia), NPC gốc, hai encounter di bảo, ghi #1703, KHONG_AP_DUNG", () => {
    const rowsOf = (key: string) =>
      NGUON_DOC.split("\n").filter(
        (r) => r.startsWith("|") && r.includes(key) && r.includes("#1703"),
      );
    const CASES: [string, string][] = [
      ["`shared/src/items.ts`)", "su_kien"], // dòng lore: kết thúc bằng vật phẩm `manh_tan_bia_kiem_trach` (`shared/src/items.ts`)
      ["`quan_thu_tieu_phong` (Chu Kiếm)", "du_lieu"],
      ["`ev.di_bao_kiem_trach` (Kiếm lành giữa đầm)", "su_kien"],
      ["`ev.di_bao_kiem_dai` (Chiến kỳ trên Kiếm Đài)", "su_kien"],
    ];
    for (const [key, loai] of CASES) {
      const found = rowsOf(key).filter(
        (r) => r.includes("kiem_trach_cong_bac") || !key.startsWith("`shared"),
      );
      const rows = key.startsWith("`shared") ? found : rowsOf(key);
      expect(rows.length, `${key}: số dòng nguồn ghi #1703`).toBe(1);
      const cols = rows[0].split("|").map((c) => c.trim());
      expect([cols[1], cols[5], cols[6]], key).toEqual([loai, "#1703", "KHONG_AP_DUNG"]);
    }
    expect(rowsOf("`lore.doan_thien_phong_an`").length).toBeGreaterThanOrEqual(1);
  });
});
