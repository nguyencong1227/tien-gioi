// Bốn trùm Kiếm Trạch, lát 9-A2 của #1703 (mục 75, đợt 3; `docs/QUAI_DAI_THUA_DO_KIEP_DE_XUAT.md` mục 3, khung `docs/KHUNG_HOA_THAN.md` mục 4.1): Ngũ Tổ Tàn Trận (trùm chương 9, hàng "Trùm" Đại Thừa
// 1.232.339 / 2.175 / 49.766.400 / cấp 33), Vạn Kiếm Oán Hồn (~60 %), Đoạn Thiên Chiến Hồn (~50 %) và Cổ Chiến Khôi Tướng (~35 %). SINH ở `kiem_trach` từ lát 9-D (`monsterCap` = 1 mỗi trùm).
// Test canh: số liệu bám khung và hệ số của tài liệu đề xuất, bậc / tiền / rơi, bộ chiêu qua khung chiêu trùm (`bossViolations`; cổng bot né hoàn hảo và độ nặng đòn ở `server/src/balance/trum.test.ts`),
// KHÔNG sinh ở bản đồ nào, và dòng nguồn ở `NGUON_NOI_DUNG.md`.
import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import {
  BOSS_BY_KIND,
  BOSS_MIN_TELEGRAPH_MS,
  COIN_DROPS,
  DROP_TABLES,
  ITEM_BY_ID,
  MAPS,
  MONSTER_BY_ID,
  MONSTER_CAP,
  MONSTER_REALM,
  WILD_MONSTERS,
  bossViolations,
  getMap,
} from "./index";

/** Hàng "Trùm" Đại Thừa của khung (mục 4.1): máu / công / tu vi / cấp (mẫu Thiên Hàn Vương). */
const KHUNG_TRUM = { hp: 1232339, atk: 2175, exp: 49766400, level: 33 };

/** Bốn trùm theo THỨ TỰ tu vi tăng dần: hệ số máu / công / tu vi so với Ngũ Tổ (tài liệu đề xuất mục 3) + hệ chính + cấp. */
const TRUM = [
  { id: "co_chien_khoi_tuong", hs: { hp: 0.35, atk: 0.85, exp: 0.35 }, element: "kim", level: 30 },
  { id: "doan_thien_chien_hon", hs: { hp: 0.5, atk: 0.9, exp: 0.5 }, element: "kim", level: 31 },
  { id: "van_kiem_oan_hon", hs: { hp: 0.6, atk: 0.9, exp: 0.6 }, element: "kim", level: 32 },
  { id: "ngu_to_tan_tran", hs: { hp: 1, atk: 1, exp: 1 }, element: "kim", level: 33 },
] as const;
const IDS = TRUM.map((t) => t.id);

const NGUON_DOC = readFileSync(
  resolve(dirname(fileURLToPath(import.meta.url)), "../../docs/NGUON_NOI_DUNG.md"),
  "utf8",
);

describe("bốn trùm Kiếm Trạch (#1703 lát 9-A2)", () => {
  it("bốn trùm có thật, là trùm (`boss`), bậc `MONSTER_REALM` 8 (Đại Thừa), hệ và cấp đúng", () => {
    for (const t of TRUM) {
      const m = MONSTER_BY_ID[t.id];
      expect(m, t.id).toBeDefined();
      expect(m.boss, `${t.id}: boss`).toBe(true);
      expect(MONSTER_REALM[t.id], `${t.id}: MONSTER_REALM`).toBe(8);
      expect(m.element, `${t.id}: hệ`).toBe(t.element);
      expect(m.level, `${t.id}: cấp`).toBe(t.level);
    }
  });

  it("Ngũ Tổ = hàng Trùm của khung Đại Thừa; ba trùm còn lại = khung x hệ số (trong +-1 % làm tròn); thứ tự tu vi, cấp và minDanger tăng cùng nhau", () => {
    for (const t of TRUM) {
      const m = MONSTER_BY_ID[t.id];
      for (const k of ["hp", "atk", "exp"] as const) {
        const want = KHUNG_TRUM[k] * t.hs[k];
        expect(Math.abs(m[k] - want) / want, `${t.id}.${k}: ${m[k]} so với ${want}`).toBeLessThan(
          0.01,
        );
      }
    }
    expect(MONSTER_BY_ID.ngu_to_tan_tran.level).toBe(KHUNG_TRUM.level);
    for (let i = 0; i + 1 < IDS.length; i++) {
      const a = MONSTER_BY_ID[IDS[i]];
      const b = MONSTER_BY_ID[IDS[i + 1]];
      expect(b.exp, `${IDS[i + 1]} tu vi > ${IDS[i]}`).toBeGreaterThan(a.exp);
      expect(b.level, `${IDS[i + 1]} cấp > ${IDS[i]}`).toBeGreaterThan(a.level);
      expect(b.minDanger, `${IDS[i + 1]} sâu hơn ${IDS[i]}`).toBeGreaterThan(a.minDanger);
    }
    // trùm nằm sâu hơn MỌI quái thường Kiếm Trạch (Cổ Chiến Khôi Lỗi 0,85 là sâu nhất)
    for (const id of IDS) expect(MONSTER_BY_ID[id].minDanger, id).toBeLessThanOrEqual(0.95);
  });

  it("tiền rơi chắc chia cho đội, đúng thứ tự theo tu vi và trên mọi quái thường Kiếm Trạch; bảng rơi trỏ vật phẩm thật; trùm chương rơi đan CHẮC, trùm nhỏ ít hơn", () => {
    const avg = (id: string) => (COIN_DROPS[id].min + COIN_DROPS[id].max) / 2;
    for (const id of IDS) {
      expect(COIN_DROPS[id].chance, id).toBe(1);
      expect(DROP_TABLES[id].length, id).toBeGreaterThan(0);
      for (const d of DROP_TABLES[id])
        expect(ITEM_BY_ID[d.itemId], `${id} -> ${d.itemId}`).toBeDefined();
    }
    for (let i = 0; i + 1 < IDS.length; i++)
      expect(avg(IDS[i]), `${IDS[i]} < ${IDS[i + 1]}`).toBeLessThan(avg(IDS[i + 1]));
    for (const q of [
      "am_binh",
      "co_chien_khoi_binh",
      "kiem_linh",
      "thiet_giap_am_binh",
      "am_tuong",
      "co_chien_khoi_loi",
    ])
      expect(avg("co_chien_khoi_tuong"), `tiền trùm nhỏ > ${q}`).toBeGreaterThan(
        (COIN_DROPS[q].chance * (COIN_DROPS[q].min + COIN_DROPS[q].max)) / 2,
      );
    // trùm chương Đại Thừa phải trên trùm chương Hợp Thể
    expect(avg("ngu_to_tan_tran")).toBeGreaterThan(avg("hat_hoang_thu_lang"));
    for (const d of DROP_TABLES.ngu_to_tan_tran) {
      // nguyên liệu bộ VIII (#1703 lát 9-B1): Hỗn Nguyên Kim Tủy rơi theo xác suất 60 % (rất hiếm); đan và nguyên liệu thường rơi CHẮC
      if (d.itemId === "hon_nguyen_kim_tuy") continue;
      // sách chiêu Đại Thừa (#1703 lát 11-A): trùm chương rơi 20-25 % mỗi quyển (độ hiếm 3), không chắc
      if (d.itemId.startsWith("kinh_")) continue;
      expect(d.chance, d.itemId).toBe(1);
    }
    for (const id of ["co_chien_khoi_tuong", "doan_thien_chien_hon", "van_kiem_oan_hon"])
      for (const d of DROP_TABLES[id]) {
        // vật phẩm cốt truyện (#1703 lát 9-C): Vạn Kiếm Oán Hồn rơi CHẮC Mảnh tàn bia cho nhiệm vụ 9.3 (đội 3-4 người)
        if (id === "van_kiem_oan_hon" && d.itemId === "manh_tan_bia_kiem_trach") continue;
        expect(d.chance, `${id}/${d.itemId}`).toBeLessThan(1);
      }
  });

  it("bộ chiêu: có thật, qua bossViolations, mọi đòn báo trước >= 800 ms; KHÔNG triệu hồi (maxAdds 0), KHÔNG hồi máu; chiêu khống chế chỉ choáng NGẮN", () => {
    const defs = IDS.map((id) => BOSS_BY_KIND[id]);
    for (const d of defs) expect(d, "thiếu bộ chiêu").toBeDefined();
    expect(bossViolations(defs).join("\n")).toBe("");
    for (const d of defs) {
      expect(d.maxAdds, `${d.kind}: maxAdds`).toBe(0);
      expect(d.enrage, `${d.kind}: cuồng nộ`).toBeDefined();
      for (const a of d.abilities) {
        expect(a.shape.t === "summon", `${d.kind}/${a.id}: không triệu hồi`).toBe(false);
        expect(a.shape.t === "heal", `${d.kind}/${a.id}: không hồi máu`).toBe(false);
        if (a.dmgMult > 0)
          expect(a.telegraphMs, `${d.kind}/${a.id}`).toBeGreaterThanOrEqual(BOSS_MIN_TELEGRAPH_MS);
        if (a.effect?.status === "stun")
          expect(a.effect.ms, `${d.kind}/${a.id}`).toBeLessThanOrEqual(800);
      }
    }
  });

  it("số giai đoạn và giáp theo thiết kế: Ngũ Tổ ba giai đoạn (Ngũ Hành Phong Ấn từ 60 %, Thần Giáp + cuồng nộ từ 30 %); Vạn Kiếm Oán Hồn hai giai đoạn (Vạn Kiếm Tàng Hồn = giáp CHỈ ở giai đoạn 2); Đoạn Thiên Chiến Hồn hai giai đoạn (cuồng bạo từ 50 %); Cổ Chiến Khôi Tướng một giai đoạn", () => {
    const nt = BOSS_BY_KIND.ngu_to_tan_tran;
    expect(nt.phases.map((p) => p.fromHp)).toEqual([1, 0.6, 0.3]);
    expect(nt.phases[0].abilities).not.toContain("ngu_hanh_phong_an");
    expect(nt.phases[1].abilities).toContain("ngu_hanh_phong_an");
    expect(nt.phases[1].abilities).not.toContain("than_giap_ngu_to");
    expect(nt.phases[2].abilities).toContain("than_giap_ngu_to");
    expect(nt.abilities.find((a) => a.id === "than_giap_ngu_to")!.shape.t).toBe("buff");
    expect(nt.phases[2].atkMult).toBeGreaterThan(nt.phases[0].atkMult);
    expect(nt.phases[2].cdMult).toBeLessThan(nt.phases[0].cdMult);

    const vk = BOSS_BY_KIND.van_kiem_oan_hon;
    expect(vk.phases.map((p) => p.fromHp)).toEqual([1, 0.5]);
    expect(vk.phases[0].abilities).not.toContain("van_kiem_tang_hon");
    expect(vk.phases[1].abilities).toContain("van_kiem_tang_hon");
    expect(vk.abilities.find((a) => a.id === "van_kiem_tang_hon")!.shape.t).toBe("buff");

    const dt = BOSS_BY_KIND.doan_thien_chien_hon;
    expect(dt.phases.map((p) => p.fromHp)).toEqual([1, 0.5]);
    expect(dt.phases[1].atkMult).toBeGreaterThan(dt.phases[0].atkMult);
    expect(dt.phases[1].cdMult).toBeLessThan(dt.phases[0].cdMult);
    expect(dt.abilities.some((a) => a.shape.t === "buff")).toBe(false);

    const kt = BOSS_BY_KIND.co_chien_khoi_tuong;
    expect(kt.phases).toHaveLength(1);
    expect(kt.abilities.some((a) => a.shape.t === "heal" || a.shape.t === "buff")).toBe(false);
  });

  it("CHỈ sinh ở Kiếm Trạch (từ lát 9-D): MONSTER_CAP mặc định 0, ngoài WILD_MONSTERS, `monsterCap` đúng 1 ở `kiem_trach` (một con mỗi trùm) và 0 ở mọi bản đồ khác", () => {
    const wild = new Set(WILD_MONSTERS.map((m) => m.id));
    for (const id of IDS) {
      expect(MONSTER_CAP[id], `${id}: MONSTER_CAP`).toBe(0);
      expect(wild.has(id), `${id}: WILD_MONSTERS`).toBe(false);
      for (const m of MAPS)
        expect(getMap(m.id)!.monsterCapOf(id), `${m.id}/${id}`).toBe(m.id === "kiem_trach" ? 1 : 0);
    }
  });

  it("mỗi trùm có ĐÚNG MỘT dòng `du_lieu` ở docs/NGUON_NOI_DUNG.md mục 3 (khoá `enemy.<id>`, ghi #1703, KHONG_AP_DUNG, trỏ id trong `game.ts` và `bosses.ts`)", () => {
    for (const id of IDS) {
      const rows = NGUON_DOC.split("\n").filter(
        (r) => r.startsWith("|") && r.includes("(lát 9-A2 chương 9") && r.includes(`id \`${id}\``),
      );
      expect(rows.length, `${id}: số dòng nguồn`).toBe(1);
      const cols = rows[0].split("|").map((c) => c.trim());
      expect([cols[1], cols[5], cols[6]], id).toEqual(["du_lieu", "#1703", "KHONG_AP_DUNG"]);
      expect(rows[0].includes(`\`enemy.${id}\``), `${id}: khoá nguồn`).toBe(true);
      expect(rows[0].includes(`kind \`${id}\``), `${id}: trỏ bosses.ts`).toBe(true);
    }
  });
});
