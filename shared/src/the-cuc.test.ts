import { describe, expect, it } from "vitest";
import {
  THE_CUC_NOTICE_MS,
  THE_CUC_SLOT_MS,
  theCucAt,
  theCucOfSlot,
  theCucViolations,
  type TheCucDef,
} from "./the-cuc";

const def = (id: string, weight = 1): TheCucDef => ({
  id,
  loai: "huyet_nguyet",
  title: "Huyết nguyệt",
  bao: "Trăng sắp đỏ.",
  mapId: "lac_ha",
  durationMin: 20,
  weight,
});

describe("thế cục: lịch", () => {
  const list = [def("a")];
  const s = 100 * THE_CUC_SLOT_MS;
  const end = THE_CUC_NOTICE_MS + 20 * 60_000;

  it("báo trước 10 phút, diễn ra đúng thời lượng rồi nghỉ tới lượt sau", () => {
    expect(theCucAt(s, list)).toMatchObject({ slot: 100, phase: "bao_truoc", until: s + 600_000 });
    expect(theCucAt(s + THE_CUC_NOTICE_MS - 1, list)!.phase).toBe("bao_truoc");
    expect(theCucAt(s + THE_CUC_NOTICE_MS, list)).toMatchObject({
      phase: "dang_dien",
      until: s + end,
    });
    expect(theCucAt(s + end - 1, list)!.phase).toBe("dang_dien");
    expect(theCucAt(s + end, list)).toBeNull();
    expect(theCucAt(s + THE_CUC_SLOT_MS, list)!.slot).toBe(101);
  });

  it("bảng rỗng / giờ rác: không có gì", () => {
    expect(theCucAt(s, [])).toBeNull();
    expect(theCucAt(Number.NaN, list)).toBeNull();
    expect(theCucAt(-1, list)).toBeNull();
  });

  it("chọn tất định theo lượt và theo trọng số", () => {
    const two = [def("a", 3), def("b", 1)];
    const n = { a: 0, b: 0 };
    for (let i = 0; i < 4000; i++) {
      const e = theCucOfSlot(i, two)!;
      expect(theCucOfSlot(i, two)).toBe(e);
      n[e.id as "a" | "b"]++;
    }
    expect(n.a / 4000).toBeGreaterThan(0.7);
    expect(n.a / 4000).toBeLessThan(0.8);
  });
});

describe("thế cục: kiểm bảng", () => {
  it("hợp lệ thì rỗng; sai thì nêu từng lỗi", () => {
    expect(theCucViolations([def("a")], ["lac_ha"])).toEqual([]);
    const bad = { ...def("a"), title: " ", mapId: "x", durationMin: 31, weight: 0 };
    expect(theCucViolations([def("a"), bad], ["lac_ha"])).toEqual([
      "a: trùng id",
      "a: chữ không hợp lệ",
      "a: bản đồ lạ x",
      "a: durationMin",
      "a: weight",
    ]);
  });
});
