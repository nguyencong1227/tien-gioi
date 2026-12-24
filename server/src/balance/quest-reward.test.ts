// Canh số liệu mục "Thưởng tu vi nhiệm vụ một lần" trong docs/CAN_BANG.md (mục 66.4, #1333).
// `can-bang-sync.test.ts` chỉ giữ tệp tài liệu khớp bản sinh; test này giữ NGUYÊN LÝ tính (phân loại chính / phụ, tổng thanh 3 bậc, %):
// nếu ai đổi cách phân loại hay số nhiệm vụ khiến một cảnh giới vượt trần, test đỏ dù CAN_BANG.md đã sinh lại.
import { describe, expect, it } from "vitest";
import { questExpCapSide } from "@tien-gioi/shared";
import { questRewardSummary, renderQuestReward } from "./quest-reward";

// Trần đã chốt ở shared/src/kim-dan-world.test.ts (bước 2 #1333): chuỗi chính <= 10 %, việc phụ <= trần theo cảnh giới (`questExpCapSide`, #2641).
const CAP_MAIN = 0.1;
// Trần cứng tổng thưởng 1-lần (A chốt 18/12 #2036): nới 12,5 -> 13 % cho 2 việc phụ sứ giả Huyền Vũ Môn ở exp sàn (đo thật 12,78 %, dư 0,22 điểm %).
// Trước đó 12,5 % (= ~12 % ngưỡng báo A comment #1333 + đệm làm tròn 0,005). Nguyên Anh HẾT ngân sách việc phụ: KHÔNG thêm việc phụ Nguyên Anh nào nữa nếu chưa hỏi A.
// A nới tiếp 13 -> 13,5 % (#2106 lát 1, 21/12/2026) cho chuỗi ba việc phụ Hồ Lâm Hải ở exp sàn (Trúc Cơ 100, Kim Đan 1.000 + 1.150): đo thật 13,29 %, dư 0,21 điểm %. Đây là chỗ hẹp nhất còn lại: việc phụ mới ở Kim Đan phải hỏi A.
// Mục 94.3 (#2641): 13,5 -> 16,5 % theo việc nới trần việc phụ Trúc Cơ / Kim Đan.
const SHORTEN_CEIL = 0.165;

describe("quest-reward summary (mục CAN_BANG.md)", () => {
  const rows = questRewardSummary();

  it("có đủ Trúc Cơ / Kim Đan / Nguyên Anh", () => {
    expect(rows.map((r) => r.name)).toEqual(["Trúc Cơ", "Kim Đan", "Nguyên Anh"]);
  });

  it("chuỗi chính <= 10 %, việc phụ <= trần theo cảnh giới (trần #1362, việc phụ nới ở mục 90, 94.3)", () => {
    for (const r of rows) {
      expect(r.after.main / r.bar, `${r.name} chuỗi chính`).toBeLessThanOrEqual(CAP_MAIN);
      expect(r.after.side / r.bar, `${r.name} việc phụ`).toBeLessThanOrEqual(
        questExpCapSide(r.realm),
      );
    }
  });

  it("bước 2 #1362 nâng chuỗi chính lên: sau >= trước ở mọi cảnh giới", () => {
    for (const r of rows) {
      expect(r.after.main, `${r.name} chuỗi chính sau phải >= trước`).toBeGreaterThanOrEqual(
        r.before.main,
      );
    }
  });

  it("tổng thưởng 1-lần (sau) KHÔNG vượt trần 16,5 % (mục 94.3; trước đó 13,5 %: A chốt 21/12 #2106 cho 3 việc phụ Hồ Lâm Hải; 13 % ở 18/12 #2036 cho 2 việc phụ Huyền Vũ; trước đó 12,5 %; trên ~12 % báo A — comment #1333)", () => {
    for (const r of rows) {
      const shorten = (r.after.main + r.after.side) / r.bar;
      expect(shorten, `${r.name} rút ngắn 1-lần`).toBeLessThanOrEqual(SHORTEN_CEIL);
    }
  });

  it("render ra mục Markdown đúng heading + mọi cảnh giới", () => {
    const md = renderQuestReward();
    expect(md).toContain("## Thưởng tu vi nhiệm vụ một lần");
    for (const r of rows) expect(md).toContain(r.name);
  });
});
