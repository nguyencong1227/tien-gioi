// Mô hình kinh tế + nhịp Độ Kiếp (#1703, chương 10 Thiên Môn Hạ): giữ mục tiêu nhịp (4-6 giờ solo mỗi cảnh giới như các cảnh giới trước, `docs/KHUNG_HOA_THAN.md` mục 3), bộ IX trả đủ,
// và BẢNG AN TOÀN SOLO là căn cứ `minRealm` của nhiệm vụ chương 10 (lát 10-C). Số cụ thể do `can-bang-sync.test.ts` giữ (tệp tài liệu khớp bản sinh).
import { describe, expect, it } from "vitest";
import { DO_KIEP_RECIPES, MONSTER_BY_ID, QUESTS, WILD_MONSTERS, isPeak } from "@tien-gioi/shared";
import { daiThuaEconomy, DAI_THUA_MONSTER_IDS } from "./dai-thua-kinh-te";
import { huntRate, simulate } from "./simulate";
import {
  DO_KIEP_MONSTER_IDS,
  doKiepBo,
  doKiepEconomy,
  doKiepFeeHours,
  doKiepMaterials,
  doKiepPacing,
  doKiepSolo,
  renderDoKiepSau,
  withDoKiep,
} from "./do-kiep-kinh-te";

/** Bậc (0..2) AN TOÀN solo đầu tiên của loài, -1 nếu không bậc nào. */
const antoanTu = (cells: ReturnType<typeof doKiepSolo>, id: string) =>
  cells[id].findIndex((c) => c !== null);

describe("phạm vi của mô hình Độ Kiếp", () => {
  it("withDoKiep thêm đủ sáu loài Thiên Môn Hạ VÀ sáu loài Kiếm Trạch vào danh sách săn trong hàm và KHÔNG để lại sau đó", () => {
    const truoc = WILD_MONSTERS.length;
    withDoKiep(() => {
      for (const id of [...DAI_THUA_MONSTER_IDS, ...DO_KIEP_MONSTER_IDS])
        expect(WILD_MONSTERS.includes(MONSTER_BY_ID[id]), id).toBe(true);
    });
    expect(WILD_MONSTERS.length).toBe(truoc);
    for (const id of [...DAI_THUA_MONSTER_IDS, ...DO_KIEP_MONSTER_IDS])
      expect(WILD_MONSTERS.includes(MONSTER_BY_ID[id]), `${id} lọt ra ngoài`).toBe(false);
  });

  it("sáu loài đều là quái THƯỜNG (không trùm), bậc Độ Kiếp", () => {
    expect(DO_KIEP_MONSTER_IDS).toHaveLength(6);
    for (const id of DO_KIEP_MONSTER_IDS) {
      expect(MONSTER_BY_ID[id], id).toBeDefined();
      expect(MONSTER_BY_ID[id].boss, id).toBeFalsy();
    }
  });
});

describe("săn solo: bảng an toàn là căn cứ `minRealm` của nhiệm vụ chương 10", () => {
  it("Tàn Ảnh Âm Binh / Tàn Ảnh Giao / Xích Ảnh Thủ an toàn từ Sơ kỳ, Tàn Ảnh Lang / Hào Quang Linh từ Trung kỳ, Tàn Ảnh Hạt KHÔNG bậc nào (đòn nặng, cần đội hoặc đồ tốt hơn)", () => {
    const s = doKiepSolo();
    for (const id of ["tan_anh_am_binh", "tan_anh_giao", "xich_anh_thu"])
      expect(antoanTu(s, id), id).toBe(0);
    for (const id of ["tan_anh_lang", "hao_quang_linh"]) expect(antoanTu(s, id), id).toBe(1);
    expect(antoanTu(s, "tan_anh_hat")).toBe(-1);
  });

  it("mỗi bậc có ít nhất BA loài an toàn solo (người chơi luôn có bãi để cày)", () => {
    const s = doKiepSolo();
    for (let tier = 0; tier < 3; tier++)
      expect(
        Object.values(s).filter((cells) => cells[tier] !== null).length,
        `bậc ${tier}`,
      ).toBeGreaterThanOrEqual(3);
  });

  it("ô an toàn mất <= 50 % khí huyết / trận, tu vi / Linh thạch / con mỗi giờ dương và hữu hạn", () => {
    for (const cells of Object.values(doKiepSolo()))
      for (const c of cells) {
        if (!c) continue;
        expect(c.danger).toBeLessThanOrEqual(0.5);
        for (const x of [c.expPerHour, c.coinPerHour, c.killsPerHour]) {
          expect(Number.isFinite(x)).toBe(true);
          expect(x).toBeGreaterThan(0);
        }
      }
  });
});

describe("nhịp cả cảnh giới và kinh tế bộ IX", () => {
  it("nhịp 3,5-6 giờ solo (cảnh giới cuối: không còn đột phá thất bại, và chuỗi chính + ba việc phụ chương 10 thưởng ~7 % thanh, nên ngắn hơn 4-6 giờ của các cảnh giới trước một chút), từng bậc có nguồn và số phút dương", () => {
    const p = doKiepPacing();
    expect(p.hours).toBeGreaterThan(3.5);
    expect(p.hours).toBeLessThan(6);
    expect(p.tiers).toHaveLength(3);
    for (const t of p.tiers) {
      expect(t.minutes).toBeGreaterThan(0);
      expect(MONSTER_BY_ID[t.source], t.label).toBeDefined();
    }
  });

  it("Độ Kiếp Hậu kỳ là ĐỈNH tiên đồ (`isPeak`): không còn đột phá nên mô hình KHÔNG cộng lần thất bại, thời gian bậc cuối chỉ là lấp đầy thanh (phút / thanh gần bằng Trung kỳ, KHÔNG gấp ~3 lần như bậc có đột phá)", () => {
    expect(isPeak(9, 2)).toBe(true);
    expect(isPeak(9, 1)).toBe(false);
    expect(isPeak(8, 2)).toBe(false);
    const t = doKiepPacing().tiers;
    const phutTrenThanh = (x: (typeof t)[number]) => x.minutes / x.bar;
    const tyLe = phutTrenThanh(t[2]) / phutTrenThanh(t[1]);
    expect(tyLe).toBeGreaterThan(0.7);
    expect(tyLe).toBeLessThan(1.1);
    // đối chứng: Đại Thừa Hậu kỳ CÓ đột phá (lên Độ Kiếp) nên phút / thanh cao hơn hẳn Trung kỳ
    const dt = simulate(8)
      .filter((r) => r.realm === 8)
      .map((r) => r.minutes / r.bar);
    expect(dt[2] / dt[1]).toBeGreaterThan(1.8);
  });

  it("bộ IX trả đủ ngay từ Sơ kỳ (dư cộng dồn >= 0 ở mọi bậc), phí = tổng ba món chính, hai vật CHỈ từ trùm không tính giờ cày, ba nguyên liệu còn lại cày được ở loài LÀM ĐƯỢC solo", () => {
    const eco = doKiepEconomy();
    for (const t of eco.tiers) expect(t.surplus, t.label).toBeGreaterThanOrEqual(0);
    // phí ba món chính: kiếm 1.548.932 + bào 2.065.244 + phù 1.290.778 (hài / ngọc bội rèn riêng không tính)
    expect(eco.bo.fee).toBe(4_904_954);
    const trum = eco.bo.materials.filter((m) => m.source === "").map((m) => m.itemId);
    expect(trum.sort()).toEqual(["bach_ho_sat_cot", "con_bang_tan_vu"]);
    for (const m of eco.bo.materials) {
      if (m.source === "") expect(m.hours, m.itemId).toBe(0);
      else {
        expect(m.hours, m.itemId).toBeGreaterThan(0);
        expect(
          doKiepSolo()[m.source].some((c) => c !== null),
          `${m.itemId}: nguồn ${m.source} phải làm được solo ở bậc nào đó`,
        ).toBe(true);
      }
    }
    expect(eco.bo.hours).toBeGreaterThan(0);
    expect(doKiepFeeHours()).toBeGreaterThan(1);
    expect(doKiepFeeHours()).toBeLessThan(5);
  });

  it("phí bộ IX chiếm 20-40 % tổng ví cuối cảnh giới (chỗ xả tiền không nhẹ tới mức vô nghĩa, cũng không chặn người chơi): nhẹ hơn một chút so với VII / VIII vì Độ Kiếp không còn lần đột phá thất bại nên ngắn hơn", () => {
    const e = doKiepEconomy();
    const ti = e.bo.fee / e.tiers.at(-1)!.cumulative;
    expect(ti).toBeGreaterThan(0.2);
    expect(ti).toBeLessThan(0.4);
  });

  it("ba món chính cùng một nhóm công thức bộ IX, nguyên liệu rèn là tập giữ lại (không bán)", () => {
    const bo = doKiepBo();
    const need = new Set(bo.materials.map((m) => m.itemId));
    expect(need).toEqual(doKiepMaterials());
    const chinh = DO_KIEP_RECIPES.filter((r) =>
      ["kiem_pha_an", "bao_hao_quang", "phu_phong_an"].includes(r.output.itemId),
    );
    expect(chinh).toHaveLength(3);
    for (const r of chinh)
      for (const g of r.inputs) expect(need.has(g.itemId), g.itemId).toBe(true);
  });

  it("ví mang vào Độ Kiếp = phần dư cuối Đại Thừa (chuỗi cảnh giới nối liền)", () => {
    const dt = daiThuaEconomy();
    expect(doKiepEconomy().carry).toBeCloseTo(Math.max(0, dt.tiers.at(-1)!.surplus), 6);
  });
});

describe("nhiệm vụ chương 10 làm được MỘT MÌNH ở bậc nhận (căn cứ `minRealm`, lát 10-C)", () => {
  it("mọi bước kill quái THƯỜNG của việc phụ Bến Cuối hạ được solo ở bậc `minRealm` (bước trùm của chuỗi chính là đội, không kiểm ở đây; Tàn Ảnh Hạt không an toàn solo nên không được làm bước kill)", () => {
    let dem = 0;
    withDoKiep(() => {
      for (const q of QUESTS.filter(
        (x) => x.id.startsWith("thien_mon_ha_") || x.id.startsWith("tmh_"),
      )) {
        const m = q.minRealm;
        if (!m || m.realm !== 9) continue; // 10.1 nhận từ Đại Thừa, chỉ có bước reachRealm
        for (const st of q.steps) {
          if (st.kind !== "kill" || MONSTER_BY_ID[st.monster].boss) continue;
          dem++;
          expect(
            huntRate(MONSTER_BY_ID[st.monster], 9, m.tier),
            `${q.id}: hạ ${st.monster} solo ở Độ Kiếp tầng ${m.tier}`,
          ).not.toBeNull();
        }
      }
    });
    // việc phụ: Tàn Ảnh Giao, Tàn Ảnh Lang, Hào Quang Linh (đếm cứng: thêm bước kill thì phải xét an toàn có chủ ý)
    expect(dem).toBe(3);
  });
});

describe("báo cáo Markdown", () => {
  it("mục có đề, ba tiểu mục, không NaN / Infinity / undefined, nêu đủ sáu loài và kết luận bộ IX", () => {
    const md = renderDoKiepSau();
    expect(md).toContain("## Độ Kiếp sau nội dung");
    for (const t of ["### 1. Săn solo", "### 2. Nhịp cả cảnh giới", "### 3. Kinh tế"])
      expect(md).toContain(t);
    for (const bad of ["NaN", "Infinity", "undefined"]) expect(md).not.toContain(bad);
    for (const id of DO_KIEP_MONSTER_IDS) expect(md).toContain(MONSTER_BY_ID[id].name);
    expect(md).toContain("Bộ IX trả đủ");
  });
});
