import {
  KY_NGO_COIN_MAX,
  KY_NGO_TU_VI_PCT_MAX,
  REALMS,
  THE_CUC_EVENTS,
  THE_CUC_SLOT_MS,
  expToNext,
} from "@tien-gioi/shared";
import { describe, expect, it } from "vitest";
import { HOA_THAN_MONSTER_IDS } from "./hoa-than-kinh-te";
import {
  measureTheCuc,
  measureTheCucTier,
  renderTheCucEconomy,
  theCucEventsPerDay,
  theCucRewardProb,
  THE_CUC_SLOTS_PER_DAY,
} from "./the-cuc-kinh-te";

const totalTiers = REALMS.reduce((s, r) => s + r.tiers.length, 0);

describe("thế cục: nhịp khung", () => {
  it("ngày có 8 khung (mỗi 3 giờ một khung)", () => {
    expect(THE_CUC_SLOT_MS).toBe(3 * 3_600_000);
    expect(THE_CUC_SLOTS_PER_DAY).toBe(8);
  });
});

describe("thế cục: xác suất khung cho thưởng (bao gồm CẢ bảo vật)", () => {
  it("thú triều + bảo vật cho thưởng; huyết nguyệt / lễ hội không", () => {
    // THE_CUC_EVENTS: huyết nguyệt 3 + thú triều 3 + bảo vật 2 + lễ hội 1 + lễ hội 1 = tổng 10; cho thưởng = 3+2 = 5 → 0.5
    expect(theCucRewardProb()).toBeCloseTo(0.5, 10);
  });

  it("bỏ bảo vật thì xác suất tụt (chứng tỏ bảo vật được tính)", () => {
    const noBaoVat = THE_CUC_EVENTS.filter((e) => e.loai !== "bao_vat");
    // còn thú triều 3 / tổng 8 = 0.375
    expect(theCucRewardProb(noBaoVat)).toBeCloseTo(0.375, 10);
  });

  it("bảng rỗng → 0", () => {
    expect(theCucRewardProb([])).toBe(0);
  });

  it("số sự kiện tham dự mỗi ngày = 2 (8 khung × 0,5 cho thưởng × attendRate 0,5)", () => {
    // Ghim số cụ thể thay vì so công thức với chính nó (attendRate là const readonly).
    expect(theCucEventsPerDay()).toBe(2);
  });
});

describe("thế cục: thu nhập một bậc", () => {
  it("thưởng = 2% thanh bậc (làm tròn) + 20 Linh thạch cố định", () => {
    const r = measureTheCucTier(2, 0); // Trúc Cơ sơ kỳ
    const bar = expToNext(2, 0);
    expect(r.bar).toBe(bar);
    expect(r.expReward).toBe(Math.round((bar * KY_NGO_TU_VI_PCT_MAX) / 100));
    expect(r.expReward).toBe(Math.round((bar * 2) / 100));
    expect(r.coinReward).toBe(KY_NGO_COIN_MAX);
    expect(r.coinReward).toBe(20);
  });

  it("quy thưởng tu vi ra phút săn tốt nhất cùng bậc > 0 ở bậc có quái an toàn", () => {
    const r = measureTheCucTier(2, 1); // Trúc Cơ trung kỳ
    expect(r.huntExpPerMin).toBeGreaterThan(0);
    expect(r.expEquivMin).toBeGreaterThan(0);
    // phút săn = thưởng / (tu vi mỗi phút săn)
    expect(r.expEquivMin).toBeCloseTo(r.expReward / r.huntExpPerMin, 6);
  });

  it("bậc Hóa Thần trở lên: mốc săn là quái cùng cảnh giới, KHÔNG phải quái Trúc Cơ (bọc wrapper đúng tầng)", () => {
    // Trước khi bọc wrapper, bestOption chỉ quét quái mặc định → bậc cao toàn ra `mang` (Trúc Cơ), "phút săn" vô nghĩa.
    const r = measureTheCucTier(5, 0); // Hóa Thần sơ kỳ
    expect(HOA_THAN_MONSTER_IDS).toContain(r.huntSource);
    // nhanh hơn hẳn mốc mang ~149 tu vi/ph của lỗi cũ (60 × 149 ≈ 8940)
    expect(r.huntExpPerMin).toBeGreaterThan(60 * 149);
  });

  it("đo đủ mọi bậc của mọi cảnh giới", () => {
    expect(measureTheCuc().length).toBe(totalTiers);
  });

  it("pctBarPerDay ≈ số sự kiện/ngày × 2% (vì thưởng = 2% thanh)", () => {
    const r = measureTheCucTier(3, 1);
    expect(r.pctBarPerDay).toBeGreaterThan(0);
    expect(r.pctBarPerDay).toBeCloseTo(r.eventsPerDay * KY_NGO_TU_VI_PCT_MAX, 5);
  });
});

describe("thế cục: báo cáo Markdown", () => {
  it("sinh bảng 11 cột, không lỗi, có dòng tiêu đề và tổng kết", () => {
    const md = renderTheCucEconomy();
    expect(md).toContain("Thế cục: thu nhập thưởng tham gia");
    expect(md).toContain("bảo vật xuất thế");
    // Trần attendRate=1: 4 lượt/ngày = 8% thanh bậc + 80 Linh thạch (A yêu cầu ghi dòng trần)
    expect(md).toContain("trần attendRate=1");
    expect(md).toContain("8% thanh bậc + 80 Linh thạch");
    // KHÔNG còn câu "~612 ngày cày" (là trung bình của các tỉ số sai trước khi bọc wrapper)
    expect(md).not.toContain("ngày cày");
    const lines = md.split("\n").filter((l) => l.startsWith("|"));
    // header + separator + >=1 dữ liệu
    expect(lines.length).toBeGreaterThanOrEqual(3);
    // mọi dòng dữ liệu có đúng 11 cột (10 dấu | dọc)
    for (const l of lines) expect((l.match(/\|/g) ?? []).length).toBe(11 + 1);
  });
});
