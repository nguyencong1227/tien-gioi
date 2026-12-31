// Kiểm đơn vị cho các hàm thuần của `e2e-quay-le.ts` (#3596): tìm lượt lễ và đối chiếu thẻ món lễ.
import { describe, expect, it } from "vitest";
import { ITEM_BY_ID, LE_HOI_SHOPS, THE_CUC_EVENTS, leHoiShopOf, theCucAt } from "@tien-gioi/shared";
import { findFestivalSlot, findStallCardIssues, type RenderedStallCard } from "./e2e-quay-le";

describe("e2e-quay-le: hàm thuần", () => {
  it("findFestivalSlot tìm đúng lượt có đủ 3 pha bao_truoc -> dang_dien -> tan", () => {
    const s = findFestivalSlot("hoi_ruoc_than", THE_CUC_EVENTS);
    expect(s.event.id).toBe("hoi_ruoc_than");
    expect(theCucAt(s.openMs - 5 * 60_000, THE_CUC_EVENTS)?.phase).toBe("bao_truoc");
    expect(theCucAt(s.openMs + 200, THE_CUC_EVENTS)?.phase).toBe("dang_dien");
    expect(theCucAt(s.endMs + 2_000, THE_CUC_EVENTS)).toBeNull();
  });

  it("findStallCardIssues không báo lỗi khi thẻ món khớp bảng thật và bắt đủ sai lệch", () => {
    const shop = leHoiShopOf("hoi_ruoc_than", "truong_tran", LE_HOI_SHOPS)!;
    const good: RenderedStallCard[] = shop.wares.map((w) => ({
      itemId: w.itemId,
      name: ITEM_BY_ID[w.itemId]!.name,
      priceText: `${w.price} 💎 / cái`,
      descText: `Món lễ, tối đa ${w.limit} mỗi người. ${ITEM_BY_ID[w.itemId]!.desc}`,
      maxAfterClick: String(w.limit),
      plusDisabledAtMax: true,
    }));
    expect(findStallCardIssues(good, shop.wares)).toEqual([]);

    const bad: RenderedStallCard[] = [
      {
        ...good[0]!,
        priceText: "999 💎 / cái",
        descText: "thiếu dòng hạn mức",
        maxAfterClick: "99",
        plusDisabledAtMax: false,
      },
    ];
    const issues = findStallCardIssues(bad, shop.wares);
    expect(issues.some((m) => m.includes("số thẻ món lễ"))).toBe(true);
    expect(issues.some((m) => m.includes("giá hiện"))).toBe(true);
    expect(issues.some((m) => m.includes('thiếu "Món lễ'))).toBe(true);
    expect(issues.some((m) => m.includes("kẹp theo hạn mức"))).toBe(true);
    expect(issues.some((m) => m.includes("nút + phải tắt"))).toBe(true);
  });
});
