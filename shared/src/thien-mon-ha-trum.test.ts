// Ba trùm Thiên Môn Hạ, lát 10-A2 của #1703 (mục 75, đợt 3; `docs/QUAI_DAI_THUA_DO_KIEP_DE_XUAT.md` mục 4, khung `docs/KHUNG_HOA_THAN.md` mục 4.1): Tàn hồn Yêu Hoàng (trùm chương 10, hàng "Trùm" Độ Kiếp
// 2.162.809 / 3.721 / 298.598.400 / cấp 36), Hổ Hoàng Tàn Hồn (~60 %) và Tàn Bằng Lão Tổ (~45 %). SINH ở `thien_mon_ha` từ lát 10-D (`monsterCap` = 1 mỗi trùm).
// Test canh: số liệu bám khung và hệ số của tài liệu đề xuất, bậc / tiền / rơi, bộ chiêu qua khung chiêu trùm (`bossViolations`; cổng bot né hoàn hảo và độ nặng đòn ở `server/src/balance/trum.test.ts`),
// mỗi trùm ĐÚNG MỘT chiêu hồi máu "cắt được" ở giai đoạn sau, KHÔNG sinh ở bản đồ nào, và dòng nguồn ở `NGUON_NOI_DUNG.md`.
import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import {
  BOSS_BY_KIND,
  BOSS_HEAL_MIN_CHANNEL_MS,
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

/** Hàng "Trùm" Độ Kiếp của khung (mục 4.1): máu / công / tu vi / cấp (mẫu Thiên Hàn Vương). */
const KHUNG_TRUM = { hp: 2162809, atk: 3721, exp: 298598400, level: 36 };

/** Ba trùm theo THỨ TỰ tu vi tăng dần: hệ số máu / công / tu vi so với Tàn hồn Yêu Hoàng (tài liệu đề xuất mục 4) + hệ chính + cấp. */
const TRUM = [
  { id: "tan_bang_lao_to", hs: { hp: 0.45, atk: 0.9, exp: 0.45 }, element: "phong", level: 34 },
  { id: "ho_hoang_tan_hon", hs: { hp: 0.6, atk: 0.9, exp: 0.6 }, element: "hoa", level: 35 },
  { id: "tan_hon_yeu_hoang", hs: { hp: 1, atk: 1, exp: 1 }, element: "hoa", level: 36 },
] as const;
const IDS = TRUM.map((t) => t.id);

const THUONG_THIEN_MON_HA = [
  "tan_anh_am_binh",
  "tan_anh_giao",
  "tan_anh_lang",
  "hao_quang_linh",
  "xich_anh_thu",
  "tan_anh_hat",
];

const NGUON_DOC = readFileSync(
  resolve(dirname(fileURLToPath(import.meta.url)), "../../docs/NGUON_NOI_DUNG.md"),
  "utf8",
);

describe("ba trùm Thiên Môn Hạ (#1703 lát 10-A2)", () => {
  it("ba trùm có thật, là trùm (`boss`), bậc `MONSTER_REALM` 9 (Độ Kiếp), hệ và cấp đúng", () => {
    for (const t of TRUM) {
      const m = MONSTER_BY_ID[t.id];
      expect(m, t.id).toBeDefined();
      expect(m.boss, `${t.id}: boss`).toBe(true);
      expect(MONSTER_REALM[t.id], `${t.id}: MONSTER_REALM`).toBe(9);
      expect(m.element, `${t.id}: hệ`).toBe(t.element);
      expect(m.level, `${t.id}: cấp`).toBe(t.level);
    }
  });

  it("Tàn hồn Yêu Hoàng = hàng Trùm của khung Độ Kiếp; hai trùm còn lại = khung x hệ số (trong +-1 % làm tròn); thứ tự tu vi, cấp và minDanger tăng cùng nhau, sâu hơn mọi quái thường Thiên Môn Hạ", () => {
    for (const t of TRUM) {
      const m = MONSTER_BY_ID[t.id];
      for (const k of ["hp", "atk", "exp"] as const) {
        const want = KHUNG_TRUM[k] * t.hs[k];
        expect(Math.abs(m[k] - want) / want, `${t.id}.${k}: ${m[k]} so với ${want}`).toBeLessThan(
          0.01,
        );
      }
    }
    expect(MONSTER_BY_ID.tan_hon_yeu_hoang.level).toBe(KHUNG_TRUM.level);
    for (let i = 0; i + 1 < IDS.length; i++) {
      const a = MONSTER_BY_ID[IDS[i]];
      const b = MONSTER_BY_ID[IDS[i + 1]];
      expect(b.exp, `${IDS[i + 1]} tu vi > ${IDS[i]}`).toBeGreaterThan(a.exp);
      expect(b.level, `${IDS[i + 1]} cấp > ${IDS[i]}`).toBeGreaterThan(a.level);
      expect(b.minDanger, `${IDS[i + 1]} sâu hơn ${IDS[i]}`).toBeGreaterThan(a.minDanger);
    }
    const sauNhat = Math.max(...THUONG_THIEN_MON_HA.map((id) => MONSTER_BY_ID[id].minDanger));
    for (const id of IDS) {
      expect(MONSTER_BY_ID[id].minDanger, `${id} sâu hơn quái thường`).toBeGreaterThan(sauNhat);
      expect(MONSTER_BY_ID[id].minDanger, id).toBeLessThanOrEqual(0.95);
    }
  });

  it("tiền rơi chắc chia cho đội, đúng thứ tự theo tu vi và trên mọi quái thường Thiên Môn Hạ; bảng rơi trỏ vật phẩm thật; trùm chương rơi đan CHẮC, trùm nhỏ ít hơn", () => {
    const avg = (id: string) => (COIN_DROPS[id].min + COIN_DROPS[id].max) / 2;
    for (const id of IDS) {
      expect(COIN_DROPS[id].chance, id).toBe(1);
      expect(DROP_TABLES[id].length, id).toBeGreaterThan(0);
      for (const d of DROP_TABLES[id])
        expect(ITEM_BY_ID[d.itemId], `${id} -> ${d.itemId}`).toBeDefined();
    }
    for (let i = 0; i + 1 < IDS.length; i++)
      expect(avg(IDS[i]), `${IDS[i]} < ${IDS[i + 1]}`).toBeLessThan(avg(IDS[i + 1]));
    for (const q of THUONG_THIEN_MON_HA)
      expect(avg("tan_bang_lao_to"), `tiền trùm nhỏ > ${q}`).toBeGreaterThan(
        (COIN_DROPS[q].chance * (COIN_DROPS[q].min + COIN_DROPS[q].max)) / 2,
      );
    // trùm chương Độ Kiếp phải trên trùm chương Đại Thừa
    expect(avg("tan_hon_yeu_hoang")).toBeGreaterThan(avg("ngu_to_tan_tran"));
    for (const d of DROP_TABLES.tan_hon_yeu_hoang) {
      // nguyên liệu bộ IX (#1703 lát 10-B): Bạch Hổ Sát Cốt / Côn Bằng Tàn Vũ (vật của hai trùm cũ) rơi theo xác suất 60 % (rất hiếm); đan và nguyên liệu thường rơi CHẮC
      if (d.itemId === "bach_ho_sat_cot" || d.itemId === "con_bang_tan_vu") continue;
      // sách chiêu Độ Kiếp (#1703 lát 11-A): trùm chương rơi 20-25 % mỗi quyển (độ hiếm 3), không chắc
      if (d.itemId.startsWith("kinh_")) continue;
      expect(d.chance, d.itemId).toBe(1);
    }
    for (const id of ["tan_bang_lao_to", "ho_hoang_tan_hon"])
      for (const d of DROP_TABLES[id]) {
        // vật phẩm cốt truyện (#1703 lát 10-C): Hổ Hoàng Tàn Hồn rơi CHẮC Mảnh xích phong ấn cho nhiệm vụ 10.2 (đội 3-4 người)
        if (id === "ho_hoang_tan_hon" && d.itemId === "manh_xich_phong_an") continue;
        expect(d.chance, `${id}/${d.itemId}`).toBeLessThan(1);
      }
  });

  it("bộ chiêu: có thật, qua bossViolations, mọi đòn báo trước >= 800 ms; KHÔNG triệu hồi (maxAdds 0), KHÔNG giáp; chiêu khống chế chỉ choáng NGẮN", () => {
    const defs = IDS.map((id) => BOSS_BY_KIND[id]);
    for (const d of defs) expect(d, "thiếu bộ chiêu").toBeDefined();
    expect(bossViolations(defs).join("\n")).toBe("");
    for (const d of defs) {
      expect(d.maxAdds, `${d.kind}: maxAdds`).toBe(0);
      expect(d.enrage, `${d.kind}: cuồng nộ`).toBeDefined();
      for (const a of d.abilities) {
        expect(a.shape.t === "summon", `${d.kind}/${a.id}: không triệu hồi`).toBe(false);
        expect(a.shape.t === "buff", `${d.kind}/${a.id}: không giáp`).toBe(false);
        if (a.dmgMult > 0)
          expect(a.telegraphMs, `${d.kind}/${a.id}`).toBeGreaterThanOrEqual(BOSS_MIN_TELEGRAPH_MS);
        if (a.effect?.status === "stun")
          expect(a.effect.ms, `${d.kind}/${a.id}`).toBeLessThanOrEqual(800);
      }
    }
  });

  it("mỗi trùm có ĐÚNG MỘT chiêu HỒI MÁU cắt được (vận công >= 3 giây, hồi <= 6 %, cắt bằng <= 4 % khí huyết), CHỈ ở giai đoạn sau (không ở giai đoạn đầu), và giai đoạn đó vẫn còn chiêu sát thương", () => {
    for (const id of IDS) {
      const d = BOSS_BY_KIND[id];
      const heals = d.abilities.filter((a) => a.shape.t === "heal");
      expect(heals, `${id}: số chiêu hồi máu`).toHaveLength(1);
      const h = heals[0];
      if (h.shape.t !== "heal") throw new Error("không tới được");
      expect(h.telegraphMs, `${id}: vận công`).toBeGreaterThanOrEqual(BOSS_HEAL_MIN_CHANNEL_MS);
      expect(h.shape.pct, `${id}: hồi`).toBeLessThanOrEqual(0.06);
      expect(h.shape.interruptPct, `${id}: ngưỡng cắt`).toBeLessThanOrEqual(0.04);
      expect(d.phases[0].abilities, `${id}: giai đoạn đầu không hồi`).not.toContain(h.id);
      expect(
        d.phases.some((p) => p.abilities.includes(h.id)),
        `${id}: có giai đoạn dùng chiêu hồi`,
      ).toBe(true);
    }
  });

  it("số giai đoạn theo thiết kế: Tàn Bằng Lão Tổ hai giai đoạn (Hàn Vũ Tiễn + hồi máu từ 60 %); Hổ Hoàng Tàn Hồn ba giai đoạn (hồi máu từ 50 %, cuồng bạo từ 20 % thay Niết Bàn); Tàn hồn Yêu Hoàng ba giai đoạn (hai đòn dáng trùm cũ từ 65 %, cuồng nộ + hồi máu từ 30 %), cuồng nộ chậm nhất", () => {
    const tb = BOSS_BY_KIND.tan_bang_lao_to;
    expect(tb.phases.map((p) => p.fromHp)).toEqual([1, 0.6]);
    expect(tb.phases[0].abilities).not.toContain("han_vu_tien");
    expect(tb.phases[1].abilities).toContain("han_vu_tien");
    expect(tb.phases[1].abilities).toContain("yeu_huyet_tai_sinh");
    expect(tb.abilities.find((a) => a.id === "han_vu_tien")!.effect?.status).toBe("chill");

    const hh = BOSS_BY_KIND.ho_hoang_tan_hon;
    expect(hh.phases.map((p) => p.fromHp)).toEqual([1, 0.5, 0.2]);
    expect(hh.phases[0].abilities).not.toContain("thon_hon_bo_than");
    expect(hh.phases[1].abilities).toContain("thon_hon_bo_than");
    expect(hh.phases[2].atkMult).toBeGreaterThan(hh.phases[0].atkMult);
    expect(hh.phases[2].cdMult).toBeLessThan(hh.phases[0].cdMult);
    expect(hh.phases[2].speedMult).toBeGreaterThan(hh.phases[0].speedMult);
    expect(hh.abilities.find((a) => a.id === "minh_hoa_phan_hon")!.shape.t).toBe("pool");
    expect(hh.abilities.find((a) => a.id === "ho_uy_ap")!.effect?.status).toBe("stun");

    const yh = BOSS_BY_KIND.tan_hon_yeu_hoang;
    expect(yh.phases.map((p) => p.fromHp)).toEqual([1, 0.65, 0.3]);
    expect(yh.phases[0].abilities).toEqual(["yeu_hoang_lam_the", "thien_mon_ap_dinh"]);
    for (const id of ["hon_ho_hoang", "hon_bang_lao_to"]) {
      expect(yh.phases[0].abilities).not.toContain(id);
      expect(yh.phases[1].abilities).toContain(id);
    }
    expect(yh.phases[1].abilities).not.toContain("yeu_hoang_tu_hon");
    expect(yh.phases[2].abilities).toContain("yeu_hoang_tu_hon");
    expect(yh.phases[2].atkMult).toBeGreaterThan(yh.phases[0].atkMult);
    expect(yh.phases[2].cdMult).toBeLessThan(yh.phases[0].cdMult);
    // trận chọn ba lựa chọn cuối: cuồng nộ theo giờ muộn hơn mọi trùm nhỏ hơn
    expect(yh.enrage!.afterMs).toBeGreaterThan(tb.enrage!.afterMs);
    expect(yh.enrage!.afterMs).toBeGreaterThan(hh.enrage!.afterMs);
  });

  it("CHỈ sinh ở Thiên Môn Hạ (từ lát 10-D): MONSTER_CAP mặc định 0, ngoài WILD_MONSTERS, `monsterCap` đúng 1 ở `thien_mon_ha` (một con mỗi trùm) và 0 ở mọi bản đồ khác", () => {
    const wild = new Set(WILD_MONSTERS.map((m) => m.id));
    for (const id of IDS) {
      expect(MONSTER_CAP[id], `${id}: MONSTER_CAP`).toBe(0);
      expect(wild.has(id), `${id}: WILD_MONSTERS`).toBe(false);
      for (const m of MAPS)
        expect(getMap(m.id)!.monsterCapOf(id), `${m.id}/${id}`).toBe(
          m.id === "thien_mon_ha" ? 1 : 0,
        );
    }
  });

  it("mỗi trùm có ĐÚNG MỘT dòng `du_lieu` ở docs/NGUON_NOI_DUNG.md mục 3 (ghi #1703, KHONG_AP_DUNG, trỏ id trong `game.ts` và kind trong `bosses.ts`); hai trùm của nguồn có khoá `enemy.<id>`, Tàn hồn Yêu Hoàng ghi nhân vật GỐC", () => {
    for (const id of IDS) {
      const rows = NGUON_DOC.split("\n").filter(
        (r) =>
          r.startsWith("|") && r.includes("(lát 10-A2 chương 10") && r.includes(`id \`${id}\``),
      );
      expect(rows.length, `${id}: số dòng nguồn`).toBe(1);
      const cols = rows[0].split("|").map((c) => c.trim());
      expect([cols[1], cols[5], cols[6]], id).toEqual(["du_lieu", "#1703", "KHONG_AP_DUNG"]);
      expect(rows[0].includes(`kind \`${id}\``), `${id}: trỏ bosses.ts`).toBe(true);
      if (id === "tan_hon_yeu_hoang")
        expect(rows[0].includes("nhân vật GỐC Tiên Giới"), `${id}: nhân vật gốc`).toBe(true);
      else expect(rows[0].includes(`\`enemy.${id}\``), `${id}: khoá nguồn`).toBe(true);
    }
  });
});
