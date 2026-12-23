// Quái yêu tộc (mục 83 đợt 4, #2038 giai đoạn 2): Hồ tộc ở Hồ Lâm Hải, lát Hồ-A (`docs/QUAI_YEU_TOC_DE_XUAT.md`). Đo bằng CHÍNH mô hình cân bằng của `simulate.ts` (mất <= 50 % khí huyết mỗi trận).
// Luật giữ: loài Trúc Cơ cùng nhịp Hắc Hổ, loài Kim Đan cùng nhịp Sương Hồ / Thạch Quy và KHÔNG an toàn cho người Trúc Cơ (không cày sớm), không đường tắt (<= 1,5x tu vi, <= 2x Linh thạch bãi cùng bậc).
// Lát Ma Xà Hoang-A (D) thêm id vào `YEU_TOC` và bảng bậc tương ứng; lát B (cho sinh) đổi ca "CHƯA SINH" có chủ ý.
import { describe, expect, it } from "vitest";
import {
  COIN_DROPS,
  MAPS,
  MONSTER_CAP,
  BOSSES,
  MONSTER_BY_ID,
  MONSTER_REALM,
  MONSTERS,
  bossViolations,
  getMap,
  monsterArtViolations,
} from "@tien-gioi/shared";
import { huntRate, monsterEconomy } from "./simulate";
import { ASSUME_BOSS, bossStep, hitFractions, summarizeBossFights } from "./trum";

const TRUC_CO = ["ngan_ho", "nhi_vi_linh_ho", "hong_diep_ho"] as const;
const KIM_DAN = ["huyen_ho", "ngu_vi_yeu_ho", "cuu_vi_thien_ho"] as const;
const HO_TOC = [...TRUC_CO, ...KIM_DAN] as const;
const TRUM_HO = ["ngoc_dien_ho_co", "van_tuong_ho_vuong"] as const;
const TRUM_XA = ["huyen_lan_xa_quan", "bach_mieu_xa_vuong"] as const;
const XA_TOC = [
  "thanh_lan_mang",
  "xa_tram",
  "thanh_lan_xa",
  "bich_lan_xa",
  "xa_ma_mang",
  "kim_lan_mang",
] as const;
const HUNG_TOC = [
  "hung_au",
  "hung_non",
  "thiet_bi_hung",
  "ban_son_hung",
  "kim_boi_hung",
  "thai_nhac_hung",
  "hung_u_lanh",
] as const;
const bossDef = (id: string) => BOSSES.find((d) => d.kind === id)!;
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

  it("SINH ở lát Hồ-B: Lạc Hà không sinh loài Hồ nào; Hồ Lâm Hải sinh ĐÚNG sáu loài + hai trùm (tổng 64), mọi loài khác 0", () => {
    const lacHa = getMap("lac_ha");
    const hlh = getMap("ho_lam_hai")!;
    const muon = [...HO_TOC, ...TRUM_HO];
    for (const id of muon) expect(lacHa?.monsterCapOf(id), `lac_ha ${id}`).toBe(0);
    for (const id of muon) expect(hlh.monsterCapOf(id), `ho_lam_hai ${id}`).toBeGreaterThan(0);
    for (const m of MONSTERS)
      if (!muon.includes(m.id as (typeof muon)[number]))
        expect(hlh.monsterCapOf(m.id), `ho_lam_hai ${m.id}`).toBe(0);
    expect(muon.reduce((a, id) => a + hlh.monsterCapOf(id), 0)).toBe(64);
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

describe("Hồ tộc: hai trùm (lát Hồ-A2): kind `boss: true` mượn khung `ho`, bộ chiêu qua `bossViolations`, không solo được", () => {
  it("dữ liệu: hai kind trùm, bậc Kim Đan, `art` mượn `ho` (radius <= 6 px), CHƯA SINH ở đâu, trùm nhỏ ~0,55x máu trùm chương và công thấp hơn", () => {
    for (const id of TRUM_HO) {
      const m = MONSTER_BY_ID[id];
      expect(m.boss, id).toBe(true);
      expect(MONSTER_REALM[id], id).toBe(3);
      expect(m.art?.like, id).toBe("ho");
      expect(Math.abs(m.radius - MONSTER_BY_ID.ho.radius), id).toBeLessThanOrEqual(6);
      expect(getMap("lac_ha")?.monsterCapOf(id), id).toBe(0);
      expect(bossDef(id), id).toBeDefined();
    }
    expect(monsterArtViolations()).toEqual([]);
    const nho = MONSTER_BY_ID.ngoc_dien_ho_co;
    const chuong = MONSTER_BY_ID.van_tuong_ho_vuong;
    expect(nho.hp / chuong.hp).toBeGreaterThanOrEqual(0.45);
    expect(nho.hp / chuong.hp).toBeLessThanOrEqual(0.6);
    expect(nho.atk).toBeLessThan(chuong.atk);
    // dễ hơn Hắc Giao (trùm Kim Đan của bí cảnh / ngoài hoang) cả về máu lẫn tu vi
    expect(chuong.hp).toBeLessThan(MONSTER_BY_ID.hac_giao.hp);
    expect(chuong.exp).toBeLessThan(MONSTER_BY_ID.hac_giao.exp);
  });

  it("bộ chiêu: Ngọc Diện một giai đoạn không triệu hồi; Vạn Tướng ba giai đoạn (Chân Thân từ 55 % gọi hai Ngân Hồ, Yêu huyết tái sinh từ 30 %), chỉ Vạn Tướng có chiêu hồi; `bossViolations` sạch", () => {
    const nho = bossDef("ngoc_dien_ho_co");
    const chuong = bossDef("van_tuong_ho_vuong");
    expect(nho.phases.length).toBe(1);
    expect(nho.maxAdds).toBe(0);
    expect(nho.abilities.some((a) => a.shape.t === "heal" || a.shape.t === "summon")).toBe(false);
    expect(chuong.phases.map((p) => [p.id, p.fromHp])).toEqual([
      ["dau", 1],
      ["chan_than", 0.55],
      ["tai_sinh", 0.3],
    ]);
    expect(chuong.maxAdds).toBe(2);
    const summon = chuong.abilities.find((a) => a.shape.t === "summon");
    expect(summon?.shape).toEqual({ t: "summon", kind: "ngan_ho", count: 2 });
    expect(MONSTER_BY_ID.ngan_ho).toBeDefined();
    expect(chuong.abilities.filter((a) => a.shape.t === "heal").map((a) => a.id)).toEqual([
      "yeu_huyet",
    ]);
    expect(chuong.phases[1]!.abilities).not.toContain("yeu_huyet");
    expect(chuong.phases[2]!.abilities).toContain("yeu_huyet");
    expect(bossViolations([nho, chuong])).toEqual([]);
  });

  it("mỗi đòn <= 55 % khí huyết tối đa của người đúng bậc (Kim Đan Trung kỳ cho trùm nhỏ, Hậu kỳ cho trùm chương)", () => {
    expect(bossStep(bossDef("ngoc_dien_ho_co")).step).toBeLessThan(
      bossStep(bossDef("van_tuong_ho_vuong")).step,
    );
    for (const id of TRUM_HO) {
      const hf = hitFractions(bossDef(id));
      expect(hf.length, id).toBeGreaterThan(0);
      for (const h of hf)
        expect(h.fraction, `${id}.${h.ability}`).toBeLessThanOrEqual(ASSUME_BOSS.maxHitFraction);
    }
  });

  it("cần ĐỘI: một và hai người không hạ nổi; đội 4 hạ được trong <= 3 phút thật (3 trận mô phỏng)", () => {
    for (const id of TRUM_HO) {
      for (const party of [1, 2]) {
        expect(summarizeBossFights(bossDef(id), party, 3).winRate, `${id} đội ${party}`).toBe(0);
      }
      const four = summarizeBossFights(bossDef(id), 4, 3);
      expect(four.winRate, `${id} đội 4`).toBe(1);
      expect(four.realMinutes!, `${id} đội 4`).toBeLessThanOrEqual(3);
    }
  });
});

// ---- Xà tộc ở Ma Xà Hoang (mục 83 lát Xà-A, #2104): sáu loài thường (sinh từ lát Xà-B). ----
// Đo bằng CHÍNH mô hình cân bằng của `simulate.ts`. Luật: cả bản đồ một bậc Kim Đan (3);
// loài Kim Đan cùng nhịp Sương Hồ / Thạch Quy (0,8-1,2x) và KHÔNG an toàn cho người Trúc Cơ (không cày sớm);
// hình MƯỢN khung `han_giao_au` (loài — giao/rắn con non có khung atlas); không đường tắt (Linh thạch <= 2x bãi cùng bậc).
describe("Xà tộc: dữ liệu (hình mượn han_giao_au, bậc Kim Đan, sinh ở Ma Xà Hoang)", () => {
  it("đủ sáu loài, bậc Kim Đan (3), `art` mượn khung `han_giao_au` có tranh thật (khung atlas) và qua `monsterArtViolations`, `radius` gần quái mượn (<= 6 px)", () => {
    for (const id of XA_TOC) expect(MONSTER_BY_ID[id], id).toBeDefined();
    for (const id of XA_TOC) expect(MONSTER_REALM[id], id).toBe(3);
    for (const id of XA_TOC) {
      const like = MONSTER_BY_ID[id].art?.like;
      expect(like, `${id}.art.like`).toBe("han_giao_au");
      expect(
        MONSTER_BY_ID[like as string].art,
        `${like} phải là quái có tranh thật`,
      ).toBeUndefined();
    }
    expect(monsterArtViolations()).toEqual([]);
    for (const id of XA_TOC) {
      const d = Math.abs(MONSTER_BY_ID[id].radius - MONSTER_BY_ID.han_giao_au.radius);
      expect(d, `${id} radius so với han_giao_au`).toBeLessThanOrEqual(6);
    }
  });

  it("SINH ở lát Xà-B: Lạc Hà / Hồ Lâm Hải không sinh loài Xà nào; Ma Xà Hoang (bản đồ một bậc) sinh ĐÚNG sáu loài + hai trùm (tổng 64 < 70, hai trùm), mọi loài khác 0", () => {
    const maxHoang = getMap("ma_xa_hoang")!;
    const lacHa = getMap("lac_ha");
    const hlh = getMap("ho_lam_hai");
    const muon = [...XA_TOC, ...TRUM_XA];
    for (const id of muon) {
      expect(lacHa?.monsterCapOf(id), `lac_ha ${id}`).toBe(0);
      expect(hlh?.monsterCapOf(id), `ho_lam_hai ${id}`).toBe(0);
      expect(maxHoang.monsterCapOf(id), `ma_xa_hoang ${id}`).toBeGreaterThan(0);
    }
    for (const m of MONSTERS)
      if (!muon.includes(m.id as (typeof muon)[number]))
        expect(maxHoang.monsterCapOf(m.id), `ma_xa_hoang ${m.id}`).toBe(0);
    const total = muon.reduce((a, id) => a + maxHoang.monsterCapOf(id), 0);
    expect(total).toBe(64);
    expect(total).toBeLessThan(70);
    for (const id of TRUM_XA) expect(maxHoang.monsterCapOf(id), id).toBe(1);
  });

  it("không loài thường nào `boss: true` và `exp` > 0; đúng sáu loài thường", () => {
    for (const id of XA_TOC) {
      expect(MONSTER_BY_ID[id].boss, id).not.toBe(true);
      expect(MONSTER_BY_ID[id].exp, id).toBeGreaterThan(0);
    }
    expect(MONSTERS.filter((m) => XA_TOC.includes(m.id as (typeof XA_TOC)[number])).length).toBe(6);
  });
});

describe("Xà tộc: Kim Đan, cùng nhịp Sương Hồ / Thạch Quy (không cày sớm, không đường tắt)", () => {
  it("KHÔNG an toàn solo cho người Trúc Cơ mọi bậc (loài Kim Đan không phá nhịp Trúc Cơ)", () => {
    for (const id of XA_TOC)
      for (let t = 0; t < 3; t++) expect(rate(id, 2, t), `${id} t${t}`).toBeNull();
  });

  it("an toàn solo ở mọi bậc Kim Đan, tu vi / giờ trong 0,8-1,2x Sương Hồ / Thạch Quy cùng bậc", () => {
    for (let t = 0; t < 3; t++) {
      const best = Math.max(perHour(rate("suong_ho", 3, t)), perHour(rate("thach_quy", 3, t)));
      expect(best, `t${t}`).toBeGreaterThan(0);
      for (const id of XA_TOC) {
        const r = perHour(rate(id, 3, t));
        expect(r, `${id} t${t} săn được`).toBeGreaterThan(0);
        expect(r / best, `${id} t${t} so với tham chiếu`).toBeGreaterThanOrEqual(0.8);
        expect(r / best, `${id} t${t} so với tham chiếu`).toBeLessThanOrEqual(1.2);
      }
    }
  });

  it("Linh thạch / giờ (Kim Đan) <= 2x Sương Hồ / Thạch Quy cùng bậc (không đường tắt thu nhập)", () => {
    for (let t = 0; t < 3; t++) {
      const coin = (id: string) => monsterEconomy(MONSTER_BY_ID[id], 3, t)?.totalCoinPerHour ?? 0;
      const best = Math.max(coin("suong_ho"), coin("thach_quy"));
      for (const id of XA_TOC) expect(coin(id) / best, `${id} t${t}`).toBeLessThanOrEqual(2);
    }
  });
});

// ---- Hai trùm Xà tộc ở Ma Xà Hoang (mục 83 lát Xà-A2, #2104; sinh từ lát Xà-B). ----
// Khuôn hai trùm Hồ-A2 (#2099): kind `boss: true` mượn khung `han_giao_au`, bộ chiêu mượn HÌNH có sẵn qua `bossViolations`, đo `trum.ts` (đội 1-2 không hạ, đội 3-4 hạ <= 3 phút).
describe("Xà tộc: hai trùm (lát Xà-A2): kind `boss: true` mượn khung han_giao_au, bộ chiêu qua `bossViolations`, không solo được", () => {
  it("dữ liệu: hai kind trùm, bậc Kim Đan, `art` mượn `han_giao_au` (radius <= 6 px), chỉ sinh ở Ma Xà Hoang (không ở Lạc Hà), trùm nhỏ ~0,55x máu trùm chương và công thấp hơn", () => {
    for (const id of TRUM_XA) {
      const m = MONSTER_BY_ID[id];
      expect(m.boss, id).toBe(true);
      expect(MONSTER_REALM[id], id).toBe(3);
      expect(m.art?.like, id).toBe("han_giao_au");
      expect(Math.abs(m.radius - MONSTER_BY_ID.han_giao_au.radius), id).toBeLessThanOrEqual(6);
      expect(getMap("lac_ha")?.monsterCapOf(id), id).toBe(0);
      expect(getMap("ma_xa_hoang")?.monsterCapOf(id), id).toBe(1); // sinh ở lát Xà-B (#2104)
      expect(bossDef(id), id).toBeDefined();
    }
    expect(monsterArtViolations()).toEqual([]);
    const nho = MONSTER_BY_ID.huyen_lan_xa_quan;
    const chuong = MONSTER_BY_ID.bach_mieu_xa_vuong;
    expect(nho.hp / chuong.hp, "trùm nhỏ / chương máu").toBeGreaterThanOrEqual(0.5);
    expect(nho.hp / chuong.hp, "trùm nhỏ / chương máu").toBeLessThanOrEqual(0.6);
    expect(nho.atk).toBeLessThan(chuong.atk);
    // dễ hơn Hắc Giao (trùm Kim Đan của bí cảnh / ngoài hoang) cả về máu lẫn tu vi
    expect(chuong.hp).toBeLessThan(MONSTER_BY_ID.hac_giao.hp);
    expect(chuong.exp).toBeLessThan(MONSTER_BY_ID.hac_giao.exp);
  });

  it("bộ chiêu: Huyền Lân một giai đoạn không triệu hồi; Bách Miếu ba giai đoạn (Lột xác từ 50 % gọi hai Thanh Lân Mãng, cuồng nộ từ 25 %), KHÔNG chiêu hồi; `bossViolations` sạch", () => {
    const nho = bossDef("huyen_lan_xa_quan");
    const chuong = bossDef("bach_mieu_xa_vuong");
    expect(nho.phases.length).toBe(1);
    expect(nho.maxAdds).toBe(0);
    expect(nho.abilities.some((a) => a.shape.t === "heal" || a.shape.t === "summon")).toBe(false);
    expect(chuong.phases.map((p) => [p.id, p.fromHp])).toEqual([
      ["dau", 1],
      ["loi_xac", 0.5],
      ["cuong_no", 0.25],
    ]);
    expect(chuong.maxAdds).toBe(2);
    const summon = chuong.abilities.find((a) => a.shape.t === "summon");
    expect(summon?.shape).toEqual({ t: "summon", kind: "thanh_lan_mang", count: 2 });
    expect(MONSTER_BY_ID.thanh_lan_mang).toBeDefined();
    // Trùm hoang KHÔNG hồi máu (không phải bí cảnh), cuồng nộ là GIAI ĐOẠN cuối chứ KHÔNG phải `enrage` thời gian
    expect(chuong.enrage).toBeUndefined();
    expect(chuong.abilities.some((a) => a.shape.t === "heal")).toBe(false);
    // Cuồng nộ từ 25 %: giai đoạn cuối nhanh + nặng hơn giai đoạn đầu
    expect(chuong.phases[2]!.atkMult).toBeGreaterThan(chuong.phases[0]!.atkMult);
    expect(chuong.phases[2]!.abilities).toContain("xa_loi_xac");
    expect(bossViolations([nho, chuong])).toEqual([]);
  });

  it("mỗi đòn <= 55 % khí huyết tối đa của người đúng bậc (Kim Đan, `bossStep` theo level loài)", () => {
    expect(bossStep(bossDef("huyen_lan_xa_quan")).step).toBeLessThan(
      bossStep(bossDef("bach_mieu_xa_vuong")).step,
    );
    for (const id of TRUM_XA) {
      const hf = hitFractions(bossDef(id));
      expect(hf.length, id).toBeGreaterThan(0);
      for (const h of hf)
        expect(h.fraction, `${id}.${h.ability}`).toBeLessThanOrEqual(ASSUME_BOSS.maxHitFraction);
    }
  });

  it("cần ĐỘI: một và hai người không hạ nổi; đội 3-4 hạ được trong <= 3 phút thật (3 trận mô phỏng)", () => {
    for (const id of TRUM_XA) {
      for (const party of [1, 2]) {
        expect(summarizeBossFights(bossDef(id), party, 3).winRate, `${id} đội ${party}`).toBe(0);
      }
      for (const party of [3, 4]) {
        const s = summarizeBossFights(bossDef(id), party, 3);
        expect(s.winRate, `${id} đội ${party}`).toBe(1);
        expect(s.realMinutes!, `${id} đội ${party}`).toBeLessThanOrEqual(3);
      }
    }
  });
});

// ---- Hùng tộc ở U Hùng Lĩnh (mục 83 lát Hùng-A1, #2290): bảy loài (6 thường + tinh anh), SINH từ lát Hùng-B (#2508). ----
// Đo bằng CHÍNH mô hình cân bằng của `simulate.ts`. Luật: bậc Nguyên Anh (4);
// KHÔNG an toàn cho người Kim Đan (không cày sớm); mỗi loài an toàn solo ở ít nhất một bậc Nguyên Anh (bãi đầy đủ viable cho Nguyên Anh);
// khi săn được, tu vi / giờ trong 0,8-1,2x Cốt Tượng (vai Đòn nặng neo, an toàn mọi bậc — `doc_tuoc` độc nên KHÔNG solo được, cận lạc quan);
// hình MƯỢN khung `ho` (gấu quadruped lông); không đường tắt (Linh thạch <= 2x Cốt Tượng cùng bậc).
// Dải khó dần theo thiết kế (hung_au dễ → thái_nhac_hung khó): con lớn máu dày nên CHƯA an toàn ở bậc thấp, như chính năm vai Nguyên Anh thật (phong_nha / doc_tuoc cũng KHÔNG an toàn mọi bậc).
describe("Hùng tộc: dữ liệu (hình mượn ho, bậc Nguyên Anh, sinh ở U Hùng Lĩnh)", () => {
  it("đủ bảy loài, bậc Nguyên Anh (4), `art` mượn khung `ho` có tranh thật và qua `monsterArtViolations`, `radius` gần quái mượn (<= 6 px)", () => {
    for (const id of HUNG_TOC) expect(MONSTER_BY_ID[id], id).toBeDefined();
    for (const id of HUNG_TOC) expect(MONSTER_REALM[id], id).toBe(4);
    for (const id of HUNG_TOC) {
      const like = MONSTER_BY_ID[id].art?.like;
      expect(like, `${id}.art.like`).toBe("ho");
      expect(
        MONSTER_BY_ID[like as string].art,
        `${like} phải là quái có tranh thật`,
      ).toBeUndefined();
    }
    expect(monsterArtViolations()).toEqual([]);
    for (const id of HUNG_TOC) {
      const d = Math.abs(MONSTER_BY_ID[id].radius - MONSTER_BY_ID.ho.radius);
      expect(d, `${id} radius so với ho`).toBeLessThanOrEqual(6);
    }
  });

  it("SINH ở lát Hùng-B (+ trùm #2525): Lạc Hà / Hàn Vân không sinh loài Hùng nào; U Hùng Lĩnh sinh ĐÚNG bảy loài + trùm U Hùng Vương (tổng 65 < 70), mọi loài khác 0", () => {
    const uhl = getMap("u_hung_linh")!;
    for (const map of ["lac_ha", "han_van"])
      for (const id of HUNG_TOC) expect(getMap(map)!.monsterCapOf(id), `${map} ${id}`).toBe(0);
    for (const id of HUNG_TOC) expect(uhl.monsterCapOf(id), id).toBeGreaterThan(0);
    for (const m of MONSTERS)
      if (![...HUNG_TOC, "u_hung_vuong"].includes(m.id as never))
        expect(uhl.monsterCapOf(m.id), `u_hung_linh ${m.id}`).toBe(0);
    expect(HUNG_TOC.reduce((a, id) => a + uhl.monsterCapOf(id), 0)).toBe(64);
    expect(uhl.monsterCapOf("u_hung_vuong")).toBe(1);
    for (const map of ["lac_ha", "han_van"])
      expect(getMap(map)!.monsterCapOf("u_hung_vuong"), map).toBe(0);
  });

  it("không loài nào `boss: true` và `exp` > 0; đúng bảy loài thường", () => {
    for (const id of HUNG_TOC) {
      expect(MONSTER_BY_ID[id].boss, id).not.toBe(true);
      expect(MONSTER_BY_ID[id].exp, id).toBeGreaterThan(0);
    }
    expect(
      MONSTERS.filter((m) => HUNG_TOC.includes(m.id as (typeof HUNG_TOC)[number])).length,
    ).toBe(7);
  });
});

describe("Hùng tộc: Nguyên Anh, gấu máu dày (không cày sớm, bãi viable, không đường tắt)", () => {
  it("KHÔNG an toàn solo cho người Kim Đan mọi bậc (loài Nguyên Anh không phá nhịp Kim Đan)", () => {
    for (const id of HUNG_TOC)
      for (let t = 0; t < 3; t++) expect(rate(id, 3, t), `${id} t${t}`).toBeNull();
  });

  it("mỗi loài an toàn solo ở ít nhất một bậc Nguyên Anh (bãi đầy đủ viable cho Nguyên Anh)", () => {
    for (const id of HUNG_TOC) {
      const safe = [0, 1, 2].some((t) => rate(id, 4, t) !== null);
      expect(safe, `${id} phải an toàn ở ít nhất một bậc Nguyên Anh`).toBe(true);
    }
  });

  it("khi săn được, tu vi / giờ trong 0,8-1,2x Cốt Tượng cùng bậc; Linh thạch / giờ <= 2x Cốt Tượng (không đường tắt)", () => {
    for (const id of HUNG_TOC) {
      for (let t = 0; t < 3; t++) {
        const r = rate(id, 4, t);
        if (r === null) continue; // chỉ đo ở bậc săn được (con lớn chỉ an toàn bậc cao)
        const ref = rate("cot_tuong", 4, t)!;
        expect(ref, `cot_tuong t${t}`).toBeGreaterThan(0);
        expect(r / ref, `${id} t${t} so với Cốt Tượng`).toBeGreaterThanOrEqual(0.8);
        expect(r / ref, `${id} t${t} so với Cốt Tượng`).toBeLessThanOrEqual(1.2);
        const coin = monsterEconomy(MONSTER_BY_ID[id], 4, t)!.totalCoinPerHour;
        const refCoin = monsterEconomy(MONSTER_BY_ID.cot_tuong, 4, t)!.totalCoinPerHour;
        expect(coin / refCoin, `${id} t${t} coin so với Cốt Tượng`).toBeLessThanOrEqual(2);
      }
    }
  });
});

const HO_COP_TOC = [
  "ho_au",
  "bach_van_thieu_ho",
  "ho_van",
  "ho_kim_cuong",
  "bach_van_manh_ho",
  "ho_liet_vuong",
  "bach_ngach_ho",
] as const;
const TRUM_HO_COP = "bach_sat_ho_vuong";
const HO_COP_GONG_LAO = ["ho_au", "bach_van_thieu_ho", "ho_van", "ho_liet_vuong"];

describe("Hổ tộc (Liệt Hổ Hoang): dữ liệu (hình mượn ho, bậc Hóa Thần, sinh ở Liệt Hổ Hoang)", () => {
  it("đủ bảy loài, bậc Hóa Thần (5), `art` mượn khung `ho` có tranh thật và qua `monsterArtViolations`, `radius` gần quái mượn (<= 6 px)", () => {
    expect(MONSTER_BY_ID.ho.art, "ho phải là quái có tranh thật").toBeUndefined();
    for (const id of HO_COP_TOC) {
      const m = MONSTER_BY_ID[id];
      expect(m, id).toBeDefined();
      expect(MONSTER_REALM[id], id).toBe(5);
      expect(m.art?.like, `${id}.art.like`).toBe("ho");
      expect(Math.abs(m.radius - MONSTER_BY_ID.ho.radius), id).toBeLessThanOrEqual(6);
    }
    expect(monsterArtViolations()).toEqual([]);
  });

  it("cọp không bắn đạn: chỉ gồng lao (`charger`) hoặc đòn nặng cận chiến, không trùm; tu vi tăng theo `minDanger`", () => {
    for (const id of HO_COP_TOC) {
      const m = MONSTER_BY_ID[id];
      expect(m.boltSpeed, id).toBeUndefined();
      expect(m.behavior, id).toBe(HO_COP_GONG_LAO.includes(id) ? "charger" : undefined);
      expect(m.boss, id).toBeFalsy();
    }
    const byDanger = [...HO_COP_TOC].sort(
      (a, b) => MONSTER_BY_ID[a].minDanger - MONSTER_BY_ID[b].minDanger,
    );
    for (let i = 1; i < byDanger.length; i++)
      expect(MONSTER_BY_ID[byDanger[i]].exp, byDanger[i]).toBeGreaterThan(
        MONSTER_BY_ID[byDanger[i - 1]].exp,
      );
  });

  it("SINH ở lát Hổ-B: Lạc Hà / Lang Hoang không sinh loài Hổ nào; Liệt Hổ Hoang sinh ĐÚNG bảy loài (tổng 64 < 70), mọi loài khác 0", () => {
    const lhh = getMap("liet_ho_hoang")!;
    for (const map of ["lac_ha", "lang_hoang"])
      for (const id of HO_COP_TOC) expect(getMap(map)!.monsterCapOf(id), `${map} ${id}`).toBe(0);
    for (const id of HO_COP_TOC) expect(lhh.monsterCapOf(id), id).toBeGreaterThan(0);
    for (const m of MONSTERS)
      if (!HO_COP_TOC.includes(m.id as (typeof HO_COP_TOC)[number]) && m.id !== TRUM_HO_COP)
        expect(lhh.monsterCapOf(m.id), `liet_ho_hoang ${m.id}`).toBe(0);
    expect(HO_COP_TOC.reduce((a, id) => a + lhh.monsterCapOf(id), 0)).toBe(64);
  });
});

describe("Hổ tộc: Hóa Thần, cùng nhịp sói Lang Hoang (không cày sớm, không đường tắt)", () => {
  it("KHÔNG an toàn solo cho người Nguyên Anh mọi bậc", () => {
    for (let t = 0; t < 3; t++)
      for (const id of HO_COP_TOC) expect(rate(id, 4, t), `${id} t${t}`).toBeNull();
  });

  it("an toàn solo ở mọi bậc Hóa Thần, tu vi / giờ trong 0,9-1,25x và Linh thạch / giờ <= 2x Dã Lang cùng bậc", () => {
    for (let t = 0; t < 3; t++) {
      const soi = perHour(rate("da_lang", 5, t));
      const soiCoin = monsterEconomy(MONSTER_BY_ID.da_lang, 5, t)!.totalCoinPerHour;
      expect(soi, `da_lang t${t}`).toBeGreaterThan(0);
      for (const id of HO_COP_TOC) {
        const r = perHour(rate(id, 5, t));
        expect(r / soi, `${id} t${t} tu vi`).toBeGreaterThanOrEqual(0.9);
        expect(r / soi, `${id} t${t} tu vi`).toBeLessThanOrEqual(1.25);
        const e = monsterEconomy(MONSTER_BY_ID[id], 5, t)!;
        expect(e.totalCoinPerHour / soiCoin, `${id} t${t} Linh thạch`).toBeLessThanOrEqual(2);
      }
    }
  });
});

describe("Hổ tộc: trùm chương Bạch Sát Hổ Vương (lát Hổ-C, #2480): sinh đúng một con, không đường tắt", () => {
  it("CHO SINH: đúng 1 con ở Liệt Hổ Hoang, không ở bản đồ nào khác (kể cả mặc định Lạc Hà)", () => {
    for (const md of MAPS)
      expect(getMap(md.id)!.monsterCapOf(TRUM_HO_COP), md.id).toBe(
        md.id === "liet_ho_hoang" ? 1 : 0,
      );
    expect(MONSTER_CAP[TRUM_HO_COP]).toBe(0);
  });

  it("tu vi và Linh thạch trên mỗi máu trùm không quá 1,1 lần Thiên Lang Vương (trùm Hóa Thần làm mốc)", () => {
    const perHp = (id: string) => {
      const m = MONSTER_BY_ID[id]!;
      const c = COIN_DROPS[id]!;
      return { exp: m.exp / m.hp, coin: (c.chance * (c.min + c.max)) / 2 / m.hp };
    };
    const ho = perHp(TRUM_HO_COP);
    const moc = perHp("thien_lang_vuong");
    expect(ho.exp / moc.exp).toBeLessThanOrEqual(1.1);
    expect(ho.coin / moc.coin).toBeLessThanOrEqual(1.1);
  });
});

const VIEN_TOC = [
  "da_vien",
  "vien_con",
  "vien_linh",
  "thong_ty_vien",
  "vien_tinh_anh",
  "thinh_kinh_bach_vien",
  "bach_mi_vien_ton",
] as const;
const VIEN_LAO = ["da_vien", "vien_con"];
const VIEN_BAN = ["vien_linh", "thong_ty_vien", "thinh_kinh_bach_vien"];

describe("Viên tộc (Linh Viên Sơn): dữ liệu (hình mượn, bậc Hóa Thần, sinh ở Linh Viên Sơn)", () => {
  it("đủ bảy loài, bậc Hóa Thần (5), `art` mượn khung `lang` / `ho` có tranh thật, `radius` gần quái mượn (<= 6 px)", () => {
    for (const id of VIEN_TOC) {
      const m = MONSTER_BY_ID[id];
      expect(m, id).toBeDefined();
      expect(MONSTER_REALM[id], id).toBe(5);
      const like = MONSTER_BY_ID[m.art!.like];
      expect(["lang", "ho"], id).toContain(like.id);
      expect(like.art, `${like.id} phải là quái có tranh thật`).toBeUndefined();
      expect(Math.abs(m.radius - like.radius), id).toBeLessThanOrEqual(6);
    }
    expect(monsterArtViolations()).toEqual([]);
  });

  it("vượn non gồng lao, vượn ném đá bắn đạn né được, còn lại cận chiến; không trùm; tu vi tăng theo `minDanger`", () => {
    for (const id of VIEN_TOC) {
      const m = MONSTER_BY_ID[id];
      const behavior = VIEN_LAO.includes(id)
        ? "charger"
        : VIEN_BAN.includes(id)
          ? "ranged"
          : undefined;
      expect(m.behavior, id).toBe(behavior);
      expect(m.boltSpeed !== undefined && m.boltRange !== undefined, id).toBe(
        VIEN_BAN.includes(id),
      );
      expect(m.boss, id).toBeFalsy();
    }
    const byDanger = [...VIEN_TOC].sort(
      (a, b) => MONSTER_BY_ID[a].minDanger - MONSTER_BY_ID[b].minDanger,
    );
    for (let i = 1; i < byDanger.length; i++)
      expect(MONSTER_BY_ID[byDanger[i]].exp, byDanger[i]).toBeGreaterThan(
        MONSTER_BY_ID[byDanger[i - 1]].exp,
      );
  });

  it("SINH ở lát Viên-B / Viên-C: Lạc Hà / Uy Vân Kinh không sinh loài Viên nào; Linh Viên Sơn sinh ĐÚNG bảy loài + hai trùm (tổng 66 < 70), mọi loài khác 0", () => {
    const lvs = getMap("linh_vien_son")!;
    for (const map of ["lac_ha", "uy_van"])
      for (const id of VIEN_TOC) expect(getMap(map)!.monsterCapOf(id), `${map} ${id}`).toBe(0);
    for (const id of VIEN_TOC) expect(lvs.monsterCapOf(id), id).toBeGreaterThan(0);
    for (const m of MONSTERS)
      if (![...VIEN_TOC, ...TRUM_VIEN].includes(m.id as never))
        expect(lvs.monsterCapOf(m.id), `linh_vien_son ${m.id}`).toBe(0);
    expect(VIEN_TOC.reduce((a, id) => a + lvs.monsterCapOf(id), 0)).toBe(64);
    for (const id of TRUM_VIEN) {
      expect(lvs.monsterCapOf(id), id).toBe(1);
      expect(getMap("uy_van")!.monsterCapOf(id), id).toBe(0);
    }
  });
});

describe("Viên tộc: Hóa Thần, cùng nhịp Dã Lang (không cày sớm, không đường tắt)", () => {
  it("KHÔNG an toàn solo cho người Nguyên Anh mọi bậc", () => {
    for (let t = 0; t < 3; t++)
      for (const id of VIEN_TOC) expect(rate(id, 4, t), `${id} t${t}`).toBeNull();
  });

  it("an toàn solo ở mọi bậc Hóa Thần, tu vi / giờ trong 0,9-1,25x và Linh thạch / giờ <= 2x Dã Lang cùng bậc", () => {
    for (let t = 0; t < 3; t++) {
      const soi = perHour(rate("da_lang", 5, t));
      const soiCoin = monsterEconomy(MONSTER_BY_ID.da_lang, 5, t)!.totalCoinPerHour;
      for (const id of VIEN_TOC) {
        const r = perHour(rate(id, 5, t));
        expect(r / soi, `${id} t${t} tu vi`).toBeGreaterThanOrEqual(0.9);
        expect(r / soi, `${id} t${t} tu vi`).toBeLessThanOrEqual(1.25);
        const e = monsterEconomy(MONSTER_BY_ID[id], 5, t)!;
        expect(e.totalCoinPerHour / soiCoin, `${id} t${t} Linh thạch`).toBeLessThanOrEqual(2);
      }
    }
  });
});

// ---- Hai trùm Viên tộc ở Linh Viên Sơn (lát Viên-A2, #2443; sinh từ #2486). ----
const TRUM_VIEN = ["vien_lao_to", "thinh_phap_vien_vuong"] as const;

describe("Viên tộc: hai trùm (lát Viên-A2): kind `boss: true` mượn khung ho, bộ chiêu qua `bossViolations`", () => {
  it("dữ liệu: bậc Hóa Thần, `art` mượn `ho` (radius <= 6 px), chỉ sinh ở Linh Viên Sơn, máu / công ngang trùm Uy Vân Kinh cùng vai", () => {
    for (const id of TRUM_VIEN) {
      const m = MONSTER_BY_ID[id];
      expect(m.boss, id).toBe(true);
      expect(MONSTER_REALM[id], id).toBe(5);
      expect(m.art?.like, id).toBe("ho");
      expect(Math.abs(m.radius - MONSTER_BY_ID.ho.radius), id).toBeLessThanOrEqual(6);
      for (const map of ["lac_ha", "uy_van"])
        expect(getMap(map)!.monsterCapOf(id), `${map} ${id}`).toBe(0);
      expect(getMap("linh_vien_son")!.monsterCapOf(id), id).toBe(1);
    }
    expect(monsterArtViolations()).toEqual([]);
    const pairs = [
      ["vien_lao_to", "huyet_hai_lao_ma"],
      ["thinh_phap_vien_vuong", "huyet_ma_ho_phap"],
    ] as const;
    for (const [id, neo] of pairs) {
      expect(MONSTER_BY_ID[id].hp, id).toBe(MONSTER_BY_ID[neo].hp);
      expect(MONSTER_BY_ID[id].atk, id).toBe(MONSTER_BY_ID[neo].atk);
      expect(bossStep(bossDef(id)).step, id).toBe(bossStep(bossDef(neo)).step);
    }
  });

  it("bộ chiêu: Đại Thánh không triệu hồi / hồi máu, cuồng nộ từ 55 %; Thính Pháp gọi một Thính Kinh Bạch Viên từ 50 %, cuồng nộ từ 25 %, có chiêu hồi cắt được", () => {
    const nho = bossDef("vien_lao_to");
    const chuong = bossDef("thinh_phap_vien_vuong");
    expect(nho.maxAdds).toBe(0);
    expect(nho.abilities.some((a) => a.shape.t === "heal" || a.shape.t === "summon")).toBe(false);
    expect(nho.phases.map((p) => p.fromHp)).toEqual([1, 0.55]);
    expect(chuong.maxAdds).toBe(1);
    expect(chuong.phases.map((p) => p.fromHp)).toEqual([1, 0.5, 0.25]);
    expect(chuong.abilities.find((a) => a.shape.t === "summon")?.shape).toEqual({
      t: "summon",
      kind: "thinh_kinh_bach_vien",
      count: 1,
    });
    expect(chuong.abilities.some((a) => a.shape.t === "heal")).toBe(true);
    expect(bossViolations([nho, chuong])).toEqual([]);
  });

  it("mỗi đòn <= 55 % khí huyết tối đa; trùm chương cần ĐỘI (1-2 người không hạ, 3-4 người hạ trong <= 3 phút)", () => {
    for (const id of TRUM_VIEN)
      for (const h of hitFractions(bossDef(id)))
        expect(h.fraction, `${id}.${h.ability}`).toBeLessThanOrEqual(ASSUME_BOSS.maxHitFraction);
    const d = bossDef("thinh_phap_vien_vuong");
    for (const party of [1, 2])
      expect(summarizeBossFights(d, party, 3).winRate, `${party}`).toBe(0);
    for (const party of [3, 4]) {
      const s = summarizeBossFights(d, party, 3);
      expect(s.winRate, `${party}`).toBe(1);
      expect(s.realMinutes!, `${party}`).toBeLessThanOrEqual(3);
    }
  });
});
