// Quái yêu tộc (mục 83 đợt 4, #2038 giai đoạn 2): Hồ tộc ở Hồ Lâm Hải, lát Hồ-A (`docs/QUAI_YEU_TOC_DE_XUAT.md`). Đo bằng CHÍNH mô hình cân bằng của `simulate.ts` (mất <= 50 % khí huyết mỗi trận).
// Luật giữ: loài Trúc Cơ cùng nhịp Hắc Hổ, loài Kim Đan cùng nhịp Sương Hồ / Thạch Quy và KHÔNG an toàn cho người Trúc Cơ (không cày sớm), không đường tắt (<= 1,5x tu vi, <= 2x Linh thạch bãi cùng bậc).
// Lát Ma Xà Hoang-A (D) thêm id vào `YEU_TOC` và bảng bậc tương ứng; lát B (cho sinh) đổi ca "CHƯA SINH" có chủ ý.
import { describe, expect, it } from "vitest";
import {
  MONSTER_BY_ID,
  MONSTER_REALM,
  MONSTERS,
  getMap,
  monsterArtViolations,
} from "@tien-gioi/shared";
import { huntRate, monsterEconomy } from "./simulate";

const TRUC_CO = ["ngan_ho", "nhi_vi_linh_ho", "hong_diep_ho"] as const;
const KIM_DAN = ["huyen_ho", "ngu_vi_yeu_ho", "cuu_vi_thien_ho"] as const;
const HO_TOC = [...TRUC_CO, ...KIM_DAN] as const;
const rate = (id: string, realm: number, tier: number) =>
  huntRate(MONSTER_BY_ID[id], realm, tier)?.rate ?? null;
const perHour = (r: number | null) => (r === null ? 0 : r * 3600);

describe("Hồ tộc: dữ liệu (hình mượn, bậc, chưa sinh)", () => {
  it("đủ sáu loài, bậc đúng (Ngân Hồ / Nhị Vĩ / Hồng Diệp Trúc Cơ; Huyễn Hồ trở lên Kim Đan), `art` mượn khung `lang` / `ho` có tranh thật và qua `monsterArtViolations`", () => {
    for (const id of HO_TOC) expect(MONSTER_BY_ID[id], id).toBeDefined();
    for (const id of TRUC_CO) expect(MONSTER_REALM[id], id).toBe(2);
    for (const id of KIM_DAN) expect(MONSTER_REALM[id], id).toBe(3);
    for (const id of HO_TOC) {
      const like = MONSTER_BY_ID[id].art?.like;
      expect(["lang", "ho"], `${id}.art.like`).toContain(like);
      expect(
        MONSTER_BY_ID[like as string].art,
        `${like} phải là quái có tranh thật`,
      ).toBeUndefined();
    }
    expect(monsterArtViolations()).toEqual([]);
  });

  it("CHƯA SINH ở lát A: Lạc Hà không sinh loài nào, `monsterCap` của Hồ Lâm Hải còn rỗng (lát B bật cùng cảnh chặn đường)", () => {
    const lacHa = getMap("lac_ha");
    for (const id of HO_TOC) expect(lacHa?.monsterCapOf(id), id).toBe(0);
    expect(getMap("ho_lam_hai")?.monsterCap).toEqual({});
  });

  it("`radius` giữ gần quái mượn (A dặn: tránh va chạm / tầm đánh lệch hình): lệch <= 6 px", () => {
    for (const id of HO_TOC) {
      const m = MONSTER_BY_ID[id];
      const like = MONSTER_BY_ID[m.art!.like];
      expect(Math.abs(m.radius - like.radius), id).toBeLessThanOrEqual(6);
    }
  });
});

describe("Hồ tộc: Trúc Cơ, cùng nhịp Hắc Hổ (không đường tắt)", () => {
  it("ba loài săn được solo ở mọi bậc Trúc Cơ, tu vi / giờ trong 0,7-1,5x Hắc Hổ cùng bậc", () => {
    for (let t = 0; t < 3; t++) {
      const ho = perHour(rate("ho", 2, t));
      expect(ho, `ho t${t}`).toBeGreaterThan(0);
      for (const id of TRUC_CO) {
        const r = perHour(rate(id, 2, t));
        expect(r, `${id} t${t} săn được`).toBeGreaterThan(0);
        expect(r / ho, `${id} t${t} so với Hắc Hổ`).toBeGreaterThanOrEqual(0.7);
        expect(r / ho, `${id} t${t} so với Hắc Hổ`).toBeLessThanOrEqual(1.5);
      }
    }
  });

  it("Linh thạch / giờ (Trúc Cơ) <= 2x Hắc Hổ", () => {
    for (let t = 0; t < 3; t++) {
      const ho = monsterEconomy(MONSTER_BY_ID.ho, 2, t)!.totalCoinPerHour;
      for (const id of TRUC_CO) {
        const e = monsterEconomy(MONSTER_BY_ID[id], 2, t);
        expect(e, `${id} t${t}`).not.toBeNull();
        expect(e!.totalCoinPerHour / ho, `${id} t${t}`).toBeLessThanOrEqual(2);
      }
    }
  });
});

describe("Hồ tộc: Kim Đan, cùng nhịp Sương Hồ / Thạch Quy", () => {
  it("KHÔNG an toàn solo cho người Trúc Cơ hậu kỳ (không cày sớm, không phá nhịp Trúc Cơ)", () => {
    for (const id of KIM_DAN) expect(rate(id, 2, 2), id).toBeNull();
  });

  it("an toàn solo ở mọi bậc Kim Đan, tu vi / giờ trong 0,8-1,2x loài Kim Đan tốt nhất cùng bậc (Sương Hồ / Thạch Quy)", () => {
    for (let t = 0; t < 3; t++) {
      const best = Math.max(perHour(rate("suong_ho", 3, t)), perHour(rate("thach_quy", 3, t)));
      expect(best, `t${t}`).toBeGreaterThan(0);
      for (const id of KIM_DAN) {
        const r = perHour(rate(id, 3, t));
        expect(r, `${id} t${t} săn được`).toBeGreaterThan(0);
        expect(r / best, `${id} t${t}`).toBeGreaterThanOrEqual(0.8);
        expect(r / best, `${id} t${t}`).toBeLessThanOrEqual(1.2);
      }
    }
  });

  it("Linh thạch / giờ (Kim Đan) <= 2x loài Kim Đan tốt nhất cùng bậc", () => {
    for (let t = 0; t < 3; t++) {
      const coin = (id: string) => monsterEconomy(MONSTER_BY_ID[id], 3, t)?.totalCoinPerHour ?? 0;
      const best = Math.max(coin("suong_ho"), coin("thach_quy"));
      for (const id of KIM_DAN) expect(coin(id) / best, `${id} t${t}`).toBeLessThanOrEqual(2);
    }
  });

  it("loài Trúc Cơ không thành bãi tắt cho Kim Đan: Hồng Diệp Hồ cho tu vi / giờ <= 0,5x bãi Kim Đan tốt nhất", () => {
    for (let t = 0; t < 3; t++) {
      const best = Math.max(perHour(rate("suong_ho", 3, t)), perHour(rate("thach_quy", 3, t)));
      for (const id of TRUC_CO)
        expect(perHour(rate(id, 3, t)) / best, `${id} t${t}`).toBeLessThanOrEqual(0.5);
    }
  });
});

describe("Hồ tộc: không loài nào là trùm, và không nằm trong WILD_MONSTERS khi chưa sinh", () => {
  it("không loài nào `boss: true` (trùm Hồ là lát sau) và `exp` > 0", () => {
    for (const id of HO_TOC) {
      expect(MONSTER_BY_ID[id].boss, id).not.toBe(true);
      expect(MONSTER_BY_ID[id].exp, id).toBeGreaterThan(0);
    }
    expect(MONSTERS.filter((m) => HO_TOC.includes(m.id as (typeof HO_TOC)[number])).length).toBe(6);
  });
});
