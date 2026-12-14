// Ba trùm Giao của Triều Khư, lát 7-A2 của #1663 (mục 75, đợt 2; `docs/QUAI_LUYEN_HU_HOP_THE_DE_XUAT.md` mục 3, khung `docs/KHUNG_HOA_THAN.md` mục 4.1): Giao Hoàng (trùm chương 7, hàng "Trùm" Luyện Hư
// 394.242 / 732 / 1.382.400 / cấp 27), Long Huyết Giao Vương (trùm nhỏ ~60 %, có chiêu hồi máu cắt được) và Trầm Uyên Lão Giao (trùm nhỏ ~40 %). CHƯA SINH (bản đồ `trieu_khu` chưa đăng ký; lát 7-D khai `monsterCap`).
// Test canh: số liệu bám khung và hệ số của tài liệu đề xuất, bậc / tiền / rơi, bộ chiêu qua khung chiêu trùm (`bossViolations`; cổng bot né hoàn hảo và độ nặng đòn ở `server/src/balance/trum.test.ts`
// khi trùm đã sinh ở bản đồ thật), KHÔNG sinh ở bản đồ nào, và dòng nguồn ở `NGUON_NOI_DUNG.md`.
import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import {
  AMBUSH_FOE_LEVEL_CAP,
  BOSS_BY_KIND,
  BOSS_HEAL_INTERRUPT_MIN_PCT,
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

/** Hàng "Trùm" Luyện Hư của khung (mục 4.1): máu / công / tu vi / cấp (mẫu Thiên Hàn Vương). */
const KHUNG_TRUM = { hp: 394242, atk: 732, exp: 1382400, level: 27 };

/** Ba trùm: hệ số máu / công / tu vi so với Giao Hoàng (tài liệu đề xuất mục 3) + hệ. */
const TRUM = [
  { id: "giao_hoang", hs: { hp: 1, atk: 1, exp: 1 }, element: "thuy" },
  { id: "long_huyet_giao_vuong", hs: { hp: 0.6, atk: 0.9, exp: 0.6 }, element: "thuy" },
  { id: "tram_uyen_lao_giao", hs: { hp: 0.4, atk: 0.85, exp: 0.4 }, element: "bang" },
] as const;
const IDS = TRUM.map((t) => t.id);

const NGUON_DOC = readFileSync(
  resolve(dirname(fileURLToPath(import.meta.url)), "../../docs/NGUON_NOI_DUNG.md"),
  "utf8",
);

describe("ba trùm Giao Triều Khư (#1663 lát 7-A2)", () => {
  it("ba trùm có thật, là trùm (`boss`), bậc `MONSTER_REALM` 6 (Luyện Hư), đúng hệ của nguồn", () => {
    for (const t of TRUM) {
      const m = MONSTER_BY_ID[t.id];
      expect(m, t.id).toBeDefined();
      expect(m.boss, `${t.id}: boss`).toBe(true);
      expect(MONSTER_REALM[t.id], `${t.id}: MONSTER_REALM`).toBe(6);
      expect(m.element, `${t.id}: hệ`).toBe(t.element);
    }
  });

  it("Giao Hoàng = hàng Trùm của khung Luyện Hư; hai trùm nhỏ = khung x hệ số (trong +-1 % làm tròn), cấp thấp dần, minDanger tăng cùng tu vi", () => {
    for (const t of TRUM) {
      const m = MONSTER_BY_ID[t.id];
      for (const k of ["hp", "atk", "exp"] as const) {
        const want = KHUNG_TRUM[k] * t.hs[k];
        expect(Math.abs(m[k] - want) / want, `${t.id}.${k}: ${m[k]} so với ${want}`).toBeLessThan(
          0.01,
        );
      }
    }
    expect(MONSTER_BY_ID.giao_hoang.level).toBe(KHUNG_TRUM.level);
    const lv = IDS.map((id) => MONSTER_BY_ID[id].level);
    expect(lv[0]).toBeGreaterThan(lv[1]);
    expect(lv[1]).toBeGreaterThan(lv[2]);
    // thứ tự theo tu vi: Trầm Uyên < Long Huyết < Giao Hoàng, minDanger tăng cùng
    const th = MONSTER_BY_ID.tram_uyen_lao_giao;
    const lh = MONSTER_BY_ID.long_huyet_giao_vuong;
    const gh = MONSTER_BY_ID.giao_hoang;
    expect(th.exp).toBeLessThan(lh.exp);
    expect(lh.exp).toBeLessThan(gh.exp);
    expect(th.minDanger).toBeLessThan(lh.minDanger);
    expect(lh.minDanger).toBeLessThan(gh.minDanger);
    // trùm chặn đường Luyện Hư không dùng (cấp 25-27 > trần): ngoại lệ như KHUNG mục 5
    for (const id of IDS)
      expect(MONSTER_BY_ID[id].level, id).toBeGreaterThan(AMBUSH_FOE_LEVEL_CAP[6]!);
  });

  it("tiền rơi chắc chia cho đội, đúng thứ tự theo tu vi và trên mọi quái thường Triều Khư; bảng rơi trỏ vật phẩm thật; trùm chương rơi đan CHẮC, trùm nhỏ ít hơn (trừ xương long huyết của Long Huyết Giao Vương)", () => {
    const avg = (id: string) => (COIN_DROPS[id].min + COIN_DROPS[id].max) / 2;
    for (const id of IDS) {
      expect(COIN_DROPS[id].chance, id).toBe(1);
      expect(DROP_TABLES[id].length, id).toBeGreaterThan(0);
      for (const d of DROP_TABLES[id])
        expect(ITEM_BY_ID[d.itemId], `${id} -> ${d.itemId}`).toBeDefined();
    }
    expect(avg("tram_uyen_lao_giao")).toBeLessThan(avg("long_huyet_giao_vuong"));
    expect(avg("long_huyet_giao_vuong")).toBeLessThan(avg("giao_hoang"));
    for (const q of ["han_giao_au", "nich_hon", "hai_u_linh", "thuy_thi", "huyen_bang_giao"])
      expect(avg("tram_uyen_lao_giao"), `tiền trùm nhỏ > ${q}`).toBeGreaterThan(avg(q));
    expect(avg("tram_uyen_lao_giao")).toBeGreaterThan(avg("han_giao_ho_ve"));
    // trùm chương Luyện Hư phải trên trùm chương Hóa Thần
    expect(avg("giao_hoang")).toBeGreaterThan(avg("huyet_ma_ho_phap"));
    for (const d of DROP_TABLES.giao_hoang) {
      // kinh quyển Luyện Hư (#1663 lát 7-B2) rơi theo xác suất (20-25 %), không chắc
      if (ITEM_BY_ID[d.itemId].type === "book") continue;
      expect(d.chance, d.itemId).toBe(1);
    }
    for (const id of ["long_huyet_giao_vuong", "tram_uyen_lao_giao"])
      for (const d of DROP_TABLES[id]) {
        // xương long huyết (nguyên liệu rèn bộ VI, #1663 lát 7-B1) rơi CHẮC từ trùm nhỏ Long Huyết (đội chia nhau): chỉ đan / lân / sừng theo xác suất
        if (d.itemId === "cot_long_huyet") continue;
        expect(d.chance, `${id}/${d.itemId}`).toBeLessThan(1);
      }
  });

  it("bộ chiêu: có thật, qua bossViolations, mọi đòn báo trước >= 800 ms, hệ chiêu theo nguồn; không trùm nào triệu hồi (maxAdds 0)", () => {
    const defs = IDS.map((id) => BOSS_BY_KIND[id]);
    for (const d of defs) expect(d, "thiếu bộ chiêu").toBeDefined();
    expect(bossViolations(defs).join("\n")).toBe("");
    for (const d of defs) {
      expect(d.maxAdds, `${d.kind}: maxAdds`).toBe(0);
      expect(d.enrage, `${d.kind}: cuồng nộ`).toBeDefined();
      for (const a of d.abilities) {
        expect(a.shape.t === "summon", `${d.kind}/${a.id}: không triệu hồi`).toBe(false);
        if (a.dmgMult > 0)
          expect(a.telegraphMs, `${d.kind}/${a.id}`).toBeGreaterThanOrEqual(BOSS_MIN_TELEGRAPH_MS);
        // chiêu khống chế của nguồn ("Giao Long Ngâm") chỉ choáng NGẮN
        if (a.effect?.status === "stun")
          expect(a.effect.ms, `${d.kind}/${a.id}`).toBeLessThanOrEqual(800);
      }
    }
  });

  it("Giao Hoàng: hai giai đoạn (cuồng bạo từ 50 %), Cổ Lân Hộ Thể là giáp CHỈ ở giai đoạn 2, không hồi máu; Long Huyết Giao Vương một giai đoạn có ĐÚNG MỘT chiêu hồi máu cắt được; Trầm Uyên Lão Giao một giai đoạn không giáp, không hồi máu", () => {
    const gh = BOSS_BY_KIND.giao_hoang;
    expect(gh.phases.map((p) => p.fromHp)).toEqual([1, 0.5]);
    const lo = gh.abilities.find((a) => a.id === "co_lan_ho_the")!;
    expect(lo.shape.t).toBe("buff");
    expect(gh.phases[0].abilities).not.toContain("co_lan_ho_the");
    expect(gh.phases[1].abilities).toContain("co_lan_ho_the");
    expect(gh.abilities.some((a) => a.shape.t === "heal")).toBe(false);
    // giai đoạn 2 nhanh và mạnh hơn
    expect(gh.phases[1].atkMult).toBeGreaterThan(gh.phases[0].atkMult);
    expect(gh.phases[1].cdMult).toBeLessThan(gh.phases[0].cdMult);

    const lh = BOSS_BY_KIND.long_huyet_giao_vuong;
    expect(lh.phases).toHaveLength(1);
    const heals = lh.abilities.filter((a) => a.shape.t === "heal");
    expect(heals.map((a) => a.id)).toEqual(["yeu_huyet_tai_sinh"]);
    const h = heals[0].shape as { t: "heal"; pct: number; interruptPct: number };
    expect(h.interruptPct).toBeGreaterThanOrEqual(BOSS_HEAL_INTERRUPT_MIN_PCT);
    expect(h.interruptPct).toBeLessThanOrEqual(h.pct);
    expect(lh.phases[0].abilities).toContain("yeu_huyet_tai_sinh");

    const tu = BOSS_BY_KIND.tram_uyen_lao_giao;
    expect(tu.phases).toHaveLength(1);
    expect(tu.abilities.some((a) => a.shape.t === "heal" || a.shape.t === "buff")).toBe(false);
  });

  it("CHỈ sinh ở Triều Khư, mỗi trùm ĐÚNG một con (từ lát 7-A3): MONSTER_CAP 0, ngoài WILD_MONSTERS, `monsterCap` = 1 ở `trieu_khu` và 0 ở mọi bản đồ khác", () => {
    const wild = new Set(WILD_MONSTERS.map((m) => m.id));
    for (const id of IDS) {
      expect(MONSTER_CAP[id], `${id}: MONSTER_CAP`).toBe(0);
      expect(wild.has(id), `${id}: WILD_MONSTERS`).toBe(false);
      for (const m of MAPS)
        expect(getMap(m.id)!.monsterCapOf(id), `${m.id}/${id}`).toBe(m.id === "trieu_khu" ? 1 : 0);
    }
  });

  it("mỗi trùm có ĐÚNG MỘT dòng `du_lieu` ở docs/NGUON_NOI_DUNG.md mục 3 (khoá `enemy.<id>`, ghi #1663, KHONG_AP_DUNG, trỏ id trong `game.ts`)", () => {
    for (const id of IDS) {
      const rows = NGUON_DOC.split("\n").filter(
        (r) => r.startsWith("|") && r.includes(`\`enemy.${id}\``) && r.includes("#1663"),
      );
      expect(rows.length, `${id}: số dòng nguồn`).toBe(1);
      const cols = rows[0].split("|").map((c) => c.trim());
      expect([cols[1], cols[5], cols[6]], id).toEqual(["du_lieu", "#1663", "KHONG_AP_DUNG"]);
      expect(rows[0].includes(`id \`${id}\``), `${id}: trỏ id`).toBe(true);
    }
  });
});
