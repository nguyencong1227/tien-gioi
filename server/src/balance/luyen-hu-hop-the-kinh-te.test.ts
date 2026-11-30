// Mô hình kinh tế + nhịp Luyện Hư / Hợp Thể (#1663 lát 7-A3 / 8-A3): giữ mục tiêu nhịp (~4,6 giờ mỗi cảnh giới như Hóa Thần, `docs/KHUNG_HOA_THAN.md` mục 3), bộ VI / VII trả đủ,
// và BẢNG AN TOÀN SOLO là căn cứ `minRealm` của nhiệm vụ chương 7-8. Số cụ thể do `can-bang-sync.test.ts` giữ (tệp tài liệu khớp bản sinh).
import { describe, expect, it } from "vitest";
import { MONSTER_BY_ID, QUESTS, WILD_MONSTERS } from "@tien-gioi/shared";
import { huntRate } from "./simulate";
import {
  HOP_THE_MONSTER_IDS,
  LUYEN_HU_MONSTER_IDS,
  hopTheEconomy,
  hopThePacing,
  hopTheSolo,
  luyenHuEconomy,
  luyenHuPacing,
  luyenHuSolo,
  renderHopTheSau,
  renderLuyenHuSau,
  withLuyenHuHopThe,
} from "./luyen-hu-hop-the-kinh-te";

/** Bậc (0..2) AN TOÀN solo đầu tiên của loài, -1 nếu không bậc nào. */
const antoanTu = (cells: ReturnType<typeof luyenHuSolo>, id: string) =>
  cells[id].findIndex((c) => c !== null);

describe("phạm vi của mô hình Luyện Hư / Hợp Thể", () => {
  it("withLuyenHuHopThe thêm đủ mười hai loài vào danh sách săn trong hàm và KHÔNG để lại sau đó", () => {
    const truoc = WILD_MONSTERS.length;
    let trong = 0;
    withLuyenHuHopThe(() => {
      for (const id of [...LUYEN_HU_MONSTER_IDS, ...HOP_THE_MONSTER_IDS])
        expect(WILD_MONSTERS.includes(MONSTER_BY_ID[id]), id).toBe(true);
      trong = WILD_MONSTERS.length;
    });
    expect(trong).toBeGreaterThan(truoc);
    expect(WILD_MONSTERS.length).toBe(truoc);
    for (const id of [...LUYEN_HU_MONSTER_IDS, ...HOP_THE_MONSTER_IDS])
      expect(WILD_MONSTERS.includes(MONSTER_BY_ID[id]), `${id} lọt ra ngoài`).toBe(false);
  });
});

describe("săn solo: bảng an toàn là căn cứ `minRealm` của nhiệm vụ chương 7-8", () => {
  it("Luyện Hư: Hàn Giao Ấu / Nịch Hồn / Thủy Thi an toàn từ Sơ kỳ, Hải U Linh / Hàn Giao Hộ Vệ từ Trung kỳ, Huyền Băng Giao KHÔNG bậc nào (đòn nặng, cần đội hoặc đồ tốt hơn)", () => {
    const s = luyenHuSolo();
    expect(antoanTu(s, "han_giao_au")).toBe(0);
    expect(antoanTu(s, "nich_hon")).toBe(0);
    expect(antoanTu(s, "thuy_thi")).toBe(0);
    expect(antoanTu(s, "hai_u_linh")).toBe(1);
    expect(antoanTu(s, "han_giao_ho_ve")).toBe(1);
    expect(antoanTu(s, "huyen_bang_giao")).toBe(-1);
  });

  it("Hợp Thể: Sa Hạt / Mê Hạt Vệ / Thiết Giáp Hạt / Cửu Tiết Hạt an toàn từ Sơ kỳ, Huyết Vĩ Hạt từ Hậu kỳ, Thiên Độc Hạt KHÔNG bậc nào", () => {
    const s = hopTheSolo();
    for (const id of ["sa_hat", "me_hat_ve", "thiet_giap_hat", "cuu_tiet_hat"])
      expect(antoanTu(s, id), id).toBe(0);
    expect(antoanTu(s, "huyet_vi_hat")).toBe(2);
    expect(antoanTu(s, "thien_doc_hat")).toBe(-1);
  });

  it("mỗi bậc của mỗi cảnh giới có ít nhất BA loài an toàn solo (người chơi luôn có bãi để cày)", () => {
    for (const s of [luyenHuSolo(), hopTheSolo()])
      for (let tier = 0; tier < 3; tier++)
        expect(
          Object.values(s).filter((cells) => cells[tier] !== null).length,
          `bậc ${tier}`,
        ).toBeGreaterThanOrEqual(3);
  });

  it("ô an toàn mất <= 50 % khí huyết / trận, tu vi / Linh thạch / con mỗi giờ dương và hữu hạn", () => {
    for (const s of [luyenHuSolo(), hopTheSolo()])
      for (const cells of Object.values(s))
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

describe("nhịp cả cảnh giới và kinh tế bộ VI / VII", () => {
  it("nhịp mỗi cảnh giới 4-6 giờ solo (mục tiêu ~4,6 giờ như Hóa Thần), từng bậc có nguồn và số phút dương", () => {
    for (const p of [luyenHuPacing(), hopThePacing()]) {
      expect(p.hours).toBeGreaterThan(4);
      expect(p.hours).toBeLessThan(6);
      expect(p.tiers).toHaveLength(3);
      for (const t of p.tiers) {
        expect(t.minutes).toBeGreaterThan(0);
        expect(MONSTER_BY_ID[t.source], t.label).toBeDefined();
      }
    }
  });

  it("bộ VI / VII trả đủ ngay từ Sơ kỳ (dư cộng dồn >= 0 ở mọi bậc), phí = tổng ba món chính, nguyên liệu chỉ từ trùm không tính giờ cày", () => {
    for (const eco of [luyenHuEconomy(), hopTheEconomy()]) {
      expect(eco.bo.fee).toBeGreaterThan(0);
      for (const t of eco.tiers) expect(t.surplus, t.label).toBeGreaterThanOrEqual(0);
      const trum = eco.bo.materials.filter((m) => m.source === "");
      expect(trum.length).toBeGreaterThanOrEqual(1);
      for (const m of trum) expect(m.hours).toBe(0);
      expect(eco.bo.hours).toBeGreaterThan(0);
    }
    // phí ba món chính: bộ VI 70.560 + 94.080 + 58.800 = 223.440; bộ VII 197.568 + 263.424 + 164.640 = 625.632
    expect(luyenHuEconomy().bo.fee).toBe(223_440);
    expect(hopTheEconomy().bo.fee).toBe(625_632);
  });

  it("ví mang vào Hợp Thể = phần dư cuối Luyện Hư (chuỗi cảnh giới nối liền)", () => {
    const luyenHu = luyenHuEconomy();
    expect(hopTheEconomy().carry).toBeCloseTo(Math.max(0, luyenHu.tiers.at(-1)!.surplus), 6);
  });
});

describe("nhiệm vụ chương 7 làm được MỘT MÌNH ở bậc nhận (căn cứ `minRealm`, lát 7-C)", () => {
  it("mọi bước kill quái THƯỜNG của chuỗi chính và việc phụ Triều Khư hạ được solo ở bậc `minRealm` (bước trùm là đội, không kiểm ở đây)", () => {
    let dem = 0;
    withLuyenHuHopThe(() => {
      for (const q of QUESTS.filter(
        (x) => x.id.startsWith("trieu_khu_") || x.id.startsWith("tk_"),
      )) {
        const m = q.minRealm;
        if (!m || m.realm !== 6) continue; // 7.1 nhận từ Hóa Thần, chỉ có bước reachRealm
        for (const st of q.steps) {
          if (st.kind !== "kill" || MONSTER_BY_ID[st.monster].boss) continue;
          dem++;
          expect(
            huntRate(MONSTER_BY_ID[st.monster], 6, m.tier),
            `${q.id}: hạ ${st.monster} solo ở Luyện Hư tầng ${m.tier}`,
          ).not.toBeNull();
        }
      }
    });
    // 7.2 Hải U Linh; việc phụ: Hàn Giao Ấu, Nịch Hồn, Hàn Giao Hộ Vệ (đếm cứng: thêm bước kill thì phải xét an toàn có chủ ý)
    expect(dem).toBe(4);
  });
});

describe("nhiệm vụ chương 8 làm được MỘT MÌNH ở bậc nhận (căn cứ `minRealm`, lát 8-C)", () => {
  it("mọi bước kill quái THƯỜNG của chuỗi chính và việc phụ U Hồn Điện hạ được solo ở bậc `minRealm` (bước trùm là đội; Thiên Độc Hạt KHÔNG an toàn solo nên không được làm bước kill)", () => {
    let dem = 0;
    withLuyenHuHopThe(() => {
      for (const q of QUESTS.filter(
        (x) => x.id.startsWith("u_hon_dien_") || x.id.startsWith("hc_"),
      )) {
        const m = q.minRealm;
        if (!m || m.realm !== 7) continue; // 8.1 nhận từ Luyện Hư, chỉ có bước reachRealm
        for (const st of q.steps) {
          if (st.kind !== "kill" || MONSTER_BY_ID[st.monster].boss) continue;
          dem++;
          expect(
            huntRate(MONSTER_BY_ID[st.monster], 7, m.tier),
            `${q.id}: hạ ${st.monster} solo ở Hợp Thể tầng ${m.tier}`,
          ).not.toBeNull();
        }
      }
    });
    // 8.2 Cửu Tiết Hạt; việc phụ: Sa Hạt, Cửu Tiết Hạt, Huyết Vĩ Hạt (đếm cứng: thêm bước kill thì phải xét an toàn có chủ ý)
    expect(dem).toBe(4);
  });
});

describe("báo cáo Markdown", () => {
  it("hai mục có đề, ba tiểu mục, không NaN / Infinity / undefined", () => {
    const a = renderLuyenHuSau();
    const b = renderHopTheSau();
    expect(a).toContain("## Luyện Hư sau nội dung");
    expect(b).toContain("## Hợp Thể sau nội dung");
    for (const md of [a, b]) {
      for (const t of ["### 1. Săn solo", "### 2. Nhịp cả cảnh giới", "### 3. Kinh tế"])
        expect(md).toContain(t);
      for (const bad of ["NaN", "Infinity", "undefined"]) expect(md).not.toContain(bad);
    }
    expect(a).toContain("Hàn Giao Ấu");
    expect(b).toContain("Sa Hạt");
    expect(a).toContain("Bộ VI trả đủ");
    expect(b).toContain("Bộ VII trả đủ");
  });
});
