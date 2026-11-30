// Mô hình kinh tế + nhịp Đại Thừa (#1703, chương 9 Kiếm Trạch): giữ mục tiêu nhịp (4-6 giờ solo mỗi cảnh giới như Hóa Thần / Luyện Hư / Hợp Thể, `docs/KHUNG_HOA_THAN.md` mục 3),
// bộ VIII trả đủ, và BẢNG AN TOÀN SOLO là căn cứ `minRealm` của nhiệm vụ chương 9. Số cụ thể do `can-bang-sync.test.ts` giữ (tệp tài liệu khớp bản sinh).
import { describe, expect, it } from "vitest";
import { DAI_THUA_RECIPES, MONSTER_BY_ID, QUESTS, WILD_MONSTERS } from "@tien-gioi/shared";
import { huntRate } from "./simulate";
import { hopTheEconomy } from "./luyen-hu-hop-the-kinh-te";
import {
  DAI_THUA_MONSTER_IDS,
  daiThuaBo,
  daiThuaEconomy,
  daiThuaFeeHours,
  daiThuaMaterials,
  daiThuaPacing,
  daiThuaSolo,
  renderDaiThuaSau,
  withDaiThua,
} from "./dai-thua-kinh-te";

/** Bậc (0..2) AN TOÀN solo đầu tiên của loài, -1 nếu không bậc nào. */
const antoanTu = (cells: ReturnType<typeof daiThuaSolo>, id: string) =>
  cells[id].findIndex((c) => c !== null);

describe("phạm vi của mô hình Đại Thừa", () => {
  it("withDaiThua thêm đủ sáu loài Kiếm Trạch vào danh sách săn trong hàm và KHÔNG để lại sau đó", () => {
    const truoc = WILD_MONSTERS.length;
    let trong = 0;
    withDaiThua(() => {
      for (const id of DAI_THUA_MONSTER_IDS)
        expect(WILD_MONSTERS.includes(MONSTER_BY_ID[id]), id).toBe(true);
      trong = WILD_MONSTERS.length;
    });
    expect(trong).toBeGreaterThan(truoc);
    expect(WILD_MONSTERS.length).toBe(truoc);
    for (const id of DAI_THUA_MONSTER_IDS)
      expect(WILD_MONSTERS.includes(MONSTER_BY_ID[id]), `${id} lọt ra ngoài`).toBe(false);
  });

  it("sáu loài đều là quái THƯỜNG (không trùm) ở bậc Đại Thừa của Kiếm Trạch", () => {
    expect(DAI_THUA_MONSTER_IDS).toHaveLength(6);
    for (const id of DAI_THUA_MONSTER_IDS) {
      expect(MONSTER_BY_ID[id], id).toBeDefined();
      expect(MONSTER_BY_ID[id].boss, id).toBeFalsy();
    }
  });
});

describe("săn solo: bảng an toàn là căn cứ `minRealm` của nhiệm vụ chương 9", () => {
  it("Cổ Chiến Khôi Binh / Âm Binh / Thiết Giáp Âm Binh an toàn từ Sơ kỳ, Kiếm Linh từ Trung kỳ, Cổ Chiến Khôi Lỗi từ Hậu kỳ, Âm Tướng KHÔNG bậc nào (đòn nặng, cần đội hoặc đồ tốt hơn)", () => {
    const s = daiThuaSolo();
    for (const id of ["co_chien_khoi_binh", "am_binh", "thiet_giap_am_binh"])
      expect(antoanTu(s, id), id).toBe(0);
    expect(antoanTu(s, "kiem_linh")).toBe(1);
    expect(antoanTu(s, "co_chien_khoi_loi")).toBe(2);
    expect(antoanTu(s, "am_tuong")).toBe(-1);
  });

  it("mỗi bậc có ít nhất BA loài an toàn solo (người chơi luôn có bãi để cày)", () => {
    const s = daiThuaSolo();
    for (let tier = 0; tier < 3; tier++)
      expect(
        Object.values(s).filter((cells) => cells[tier] !== null).length,
        `bậc ${tier}`,
      ).toBeGreaterThanOrEqual(3);
  });

  it("ô an toàn mất <= 50 % khí huyết / trận, tu vi / Linh thạch / con mỗi giờ dương và hữu hạn", () => {
    for (const cells of Object.values(daiThuaSolo()))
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

describe("nhịp cả cảnh giới và kinh tế bộ VIII", () => {
  it("nhịp 4-6 giờ solo (mục tiêu như các cảnh giới trước), từng bậc có nguồn và số phút dương", () => {
    const p = daiThuaPacing();
    expect(p.hours).toBeGreaterThan(4);
    expect(p.hours).toBeLessThan(6);
    expect(p.tiers).toHaveLength(3);
    for (const t of p.tiers) {
      expect(t.minutes).toBeGreaterThan(0);
      expect(MONSTER_BY_ID[t.source], t.label).toBeDefined();
    }
  });

  it("bộ VIII trả đủ ngay từ Sơ kỳ (dư cộng dồn >= 0 ở mọi bậc), phí = tổng ba món chính, mọi nguyên liệu cày được ở loài thường", () => {
    const eco = daiThuaEconomy();
    for (const t of eco.tiers) expect(t.surplus, t.label).toBeGreaterThanOrEqual(0);
    // phí ba món chính: kiếm 553.190 + bào 737.587 + phù 460.992 (hài / tướng lệnh bội rèn riêng không tính)
    expect(eco.bo.fee).toBe(1_751_769);
    // Hỗn Nguyên Kim Tủy KHÔNG chỉ từ trùm (Cổ Chiến Khôi Lỗi cũng rơi): không nguyên liệu nào "chỉ từ trùm" ở ba món chính
    const solo = daiThuaSolo();
    for (const m of eco.bo.materials) {
      expect(m.source, m.itemId).not.toBe("");
      expect(m.hours, m.itemId).toBeGreaterThan(0);
      // nguồn cày là loài làm được MỘT MÌNH ở bậc nào đó (đường solo thật, không phải đường đội 2 người lạc quan)
      expect(
        solo[m.source].some((c) => c !== null),
        `${m.itemId}: nguồn ${m.source} phải làm được solo`,
      ).toBe(true);
    }
    // Âm Binh Lệnh: Âm Tướng rơi nhiều nhất nhưng KHÔNG an toàn solo ở bậc nào, nên đường solo thật là loài khác (Âm Binh rơi 0,15 / con, nhanh hơn Thiết Giáp Âm Binh rơi 0,25 / con nhưng chậm)
    expect(eco.bo.materials.find((m) => m.itemId === "am_binh_lenh")!.source).toBe("am_binh");
    expect(eco.bo.hours).toBeGreaterThan(0);
    expect(daiThuaFeeHours()).toBeGreaterThan(0);
    expect(daiThuaFeeHours()).toBeLessThan(10);
  });

  it("ba món chính cùng một nhóm công thức bộ VIII, nguyên liệu rèn là tập giữ lại (không bán)", () => {
    const bo = daiThuaBo();
    const need = new Set(bo.materials.map((m) => m.itemId));
    expect(need).toEqual(daiThuaMaterials());
    const chinh = DAI_THUA_RECIPES.filter((r) =>
      ["kiem_tan_y", "bao_khoi_giap", "phu_khoi_hach"].includes(r.output.itemId),
    );
    expect(chinh).toHaveLength(3);
    for (const r of chinh)
      for (const g of r.inputs) expect(need.has(g.itemId), g.itemId).toBe(true);
  });

  it("phí bộ VIII là cùng MỘT phần tổng ví cuối cảnh giới như bộ VII (~25 %, lệch < 3 điểm %): chỗ xả tiền không nhẹ đi hay nặng lên khi sang Đại Thừa", () => {
    const ti = (e: ReturnType<typeof daiThuaEconomy>) => e.bo.fee / e.tiers.at(-1)!.cumulative;
    const dt = ti(daiThuaEconomy());
    const ht = ti(hopTheEconomy());
    expect(dt).toBeGreaterThan(0.2);
    expect(dt).toBeLessThan(0.3);
    expect(Math.abs(dt - ht)).toBeLessThan(0.03);
  });

  it("ví mang vào Đại Thừa = phần dư cuối Hợp Thể (chuỗi cảnh giới nối liền)", () => {
    const hopThe = hopTheEconomy();
    expect(daiThuaEconomy().carry).toBeCloseTo(Math.max(0, hopThe.tiers.at(-1)!.surplus), 6);
  });
});

describe("nhiệm vụ chương 9 làm được MỘT MÌNH ở bậc nhận (căn cứ `minRealm`, lát 9-C)", () => {
  it("mọi bước kill quái THƯỜNG của chuỗi chính và việc phụ Kiếm Trạch hạ được solo ở bậc `minRealm` (bước trùm là đội, không kiểm ở đây)", () => {
    let dem = 0;
    withDaiThua(() => {
      for (const q of QUESTS.filter(
        (x) => x.id.startsWith("kiem_trach_") || x.id.startsWith("kt_"),
      )) {
        const m = q.minRealm;
        if (!m || m.realm !== 8) continue; // 9.1 nhận từ Hợp Thể, chỉ có bước reachRealm
        for (const st of q.steps) {
          if (st.kind !== "kill" || MONSTER_BY_ID[st.monster].boss) continue;
          dem++;
          expect(
            huntRate(MONSTER_BY_ID[st.monster], 8, m.tier),
            `${q.id}: hạ ${st.monster} solo ở Đại Thừa tầng ${m.tier}`,
          ).not.toBeNull();
        }
      }
    });
    // 9.2 Kiếm Linh; việc phụ: Kiếm Linh, Âm Binh, Cổ Chiến Khôi Binh (đếm cứng: thêm bước kill thì phải xét an toàn có chủ ý)
    expect(dem).toBe(4);
  });
});

describe("báo cáo Markdown", () => {
  it("mục có đề, ba tiểu mục, không NaN / Infinity / undefined, nêu đủ sáu loài và kết luận bộ VIII", () => {
    const md = renderDaiThuaSau();
    expect(md).toContain("## Đại Thừa sau nội dung");
    for (const t of ["### 1. Săn solo", "### 2. Nhịp cả cảnh giới", "### 3. Kinh tế"])
      expect(md).toContain(t);
    for (const bad of ["NaN", "Infinity", "undefined"]) expect(md).not.toContain(bad);
    for (const id of DAI_THUA_MONSTER_IDS) expect(md).toContain(MONSTER_BY_ID[id].name);
    expect(md).toContain("Bộ VIII trả đủ");
  });
});
