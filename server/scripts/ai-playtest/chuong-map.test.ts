// Test tuyến qua cổng cho sáu bản đồ chương 5-10 (#1469): dữ liệu cổng / chỗ xuất hiện hỏng thì bước chơi thử không thể tới nơi
// (đi bộ không tới cổng, hoặc qua cổng mà không vào đúng bản đồ) nên canh ở đây, rẻ hơn chạy Chrome.
import { describe, expect, it } from "vitest";
import { getMap } from "@tien-gioi/shared";
import { CHAPTER_MAP_IDS, chapterRoute } from "./chuong-map";

describe("chapterRoute: tuyến qua cổng tới bản đồ chương 5-10", () => {
  it("sáu bản đồ đều có tuyến, theo đúng chuỗi cổng (bản đồ trước -> sau)", () => {
    const chain = CHAPTER_MAP_IDS.map((id) => chapterRoute(id)?.fromMapId);
    expect(chain).toEqual([
      "han_van",
      "lang_hoang",
      "uy_van",
      "trieu_khu",
      "u_hon_dien",
      "kiem_trach",
    ]);
  });

  it.each(CHAPTER_MAP_IDS)(
    "%s: cổng nguồn dẫn đúng sang bản đồ đích và cổng đối ứng có thật",
    (id) => {
      const r = chapterRoute(id)!;
      expect(r.fromPortal.toMap).toBe(id);
      expect(getMap(id)!.portal(r.fromPortal.toPortal)).toBeDefined();
      expect(getMap(r.fromMapId)!.portal(r.fromPortal.id)).toBe(r.fromPortal);
    },
  );

  it.each(CHAPTER_MAP_IDS)(
    "%s: chỗ gieo cách cổng nguồn quãng đi bộ ngắn nhưng NGOÀI tầm bấm qua cổng",
    (id) => {
      const r = chapterRoute(id)!;
      const d = Math.hypot(r.seed.x - r.fromPortal.x, r.seed.y - r.fromPortal.y);
      // phải đi bộ thật (khác 0) mà không quá xa (bước chơi thử chỉ chờ vài giây); ngoài `r` của cổng nên nút "qua cổng" chưa hiện lúc gieo
      expect(d).toBeGreaterThan(r.fromPortal.r);
      expect(d).toBeLessThan(400);
    },
  );

  it.each(CHAPTER_MAP_IDS)(
    "%s: chỗ xuất hiện đích và chỗ gieo đều đi được (không vào ô chặn)",
    (id) => {
      const r = chapterRoute(id)!;
      expect(getMap(r.fromMapId)!.isBlockedPx(r.seed.x, r.seed.y)).toBe(false);
      expect(getMap(id)!.isBlockedPx(r.arrive.x, r.arrive.y)).toBe(false);
    },
  );

  it.each(CHAPTER_MAP_IDS)(
    "%s: trạm an toàn nằm trong bản đồ, chỗ xuất hiện cách trạm một quãng đi bộ",
    (id) => {
      const r = chapterRoute(id)!;
      const m = getMap(id)!;
      expect(r.town.x).toBeGreaterThan(0);
      expect(r.town.x).toBeLessThan(m.worldW);
      expect(r.town.y).toBeLessThan(m.worldH);
      const d = Math.hypot(r.arrive.x - r.town.x, r.arrive.y - r.town.y);
      expect(d).toBeGreaterThan(0);
      expect(d).toBeLessThan(1000);
    },
  );

  it("id lạ / không phải chuỗi: không có tuyến (không ném)", () => {
    expect(chapterRoute("khong_co")).toBeUndefined();
    expect(chapterRoute("constructor")).toBeUndefined();
    expect(chapterRoute("")).toBeUndefined();
  });
});
