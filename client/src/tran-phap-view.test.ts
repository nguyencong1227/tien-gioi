// Kiểm sổ trận pháp phía client (`tran-phap-view.ts`): ảnh chụp, thay đổi, đếm ngược theo đồng hồ máy này, tin hỏng.
import { describe, expect, it } from "vitest";
import { TRAN_ZONES_MAX, type TranZoneView } from "@tien-gioi/shared";
import {
  TRAN_LOAI_COLOR,
  TRAN_LOAI_LABEL,
  TranPhapBook,
  tranName,
  tranStatusText,
} from "./tran-phap-view";

const zone = (owner: string, ms = 60_000, over: Partial<TranZoneView> = {}): TranZoneView => ({
  loai: "tu_linh",
  owner,
  x: 100,
  y: 200,
  ms,
  ...over,
});

describe("TranPhapBook", () => {
  it("ảnh chụp: thấy trận, còn lại tính từ lúc nhận, hết hạn thì biến mất", () => {
    const b = new TranPhapBook();
    expect(b.setSnapshot({ zones: [zone("a", 60_000)] }, 1_000)).toBe(true);
    expect(b.live(1_000).map((t) => t.left)).toEqual([60_000]);
    expect(b.live(31_000)[0]!.left).toBe(30_000);
    expect(b.live(61_000)).toEqual([]); // đúng hạn: hết
    expect(b.live(1_000)).toEqual([]); // đã bị xoá khỏi sổ, không "sống lại" khi hỏi giờ cũ
  });

  it("ảnh chụp thay TOÀN BỘ sổ (mảng rỗng = không còn trận)", () => {
    const b = new TranPhapBook();
    b.setSnapshot({ zones: [zone("a"), zone("b")] }, 0);
    b.setSnapshot({ zones: [zone("c")] }, 0);
    expect(b.live(0).map((t) => t.zone.owner)).toEqual(["c"]);
    b.setSnapshot({ zones: [] }, 0);
    expect(b.live(0)).toEqual([]);
  });

  it("thay đổi: thêm, thay trận cũ cùng chủ (hạn mới), bỏ theo chủ", () => {
    const b = new TranPhapBook();
    b.setSnapshot({ zones: [zone("a", 10_000), zone("b", 20_000)] }, 0);
    b.applyDelta({ add: [zone("c", 30_000)], remove: [] }, 5_000);
    expect(b.live(5_000).map((t) => [t.zone.owner, t.left])).toEqual([
      ["a", 5_000],
      ["b", 15_000],
      ["c", 30_000],
    ]);
    // Chủ a đặt lại: thay trận cũ, hạn tính lại từ lúc nhận tin
    b.applyDelta({ add: [zone("a", 60_000, { x: 5, y: 6 })], remove: [] }, 8_000);
    const a = b.live(8_000).find((t) => t.zone.owner === "a")!;
    expect([a.zone.x, a.zone.y, a.left]).toEqual([5, 6, 60_000]);
    // Bỏ theo chủ
    b.applyDelta({ add: [], remove: ["b"] }, 9_000);
    expect(b.live(9_000).map((t) => t.zone.owner)).toEqual(["c", "a"]);
  });

  it("thu rồi đặt lại cùng chủ: không dùng lại hạn cũ", () => {
    const b = new TranPhapBook();
    b.setSnapshot({ zones: [zone("a", 100_000)] }, 0);
    b.applyDelta({ add: [], remove: ["a"] }, 1_000);
    expect(b.live(1_000)).toEqual([]);
    b.applyDelta({ add: [zone("a", 5_000)], remove: [] }, 2_000);
    expect(b.live(2_000)[0]!.left).toBe(5_000);
  });

  it("tin sai dạng: giữ nguyên sổ và báo false", () => {
    const b = new TranPhapBook();
    b.setSnapshot({ zones: [zone("a")] }, 0);
    for (const bad of [null, undefined, 5, "x", {}, { zones: "x" }]) {
      expect(b.setSnapshot(bad, 0)).toBe(false);
    }
    for (const bad of [null, {}, { add: 1, remove: 2 }, "x"]) {
      expect(b.applyDelta(bad, 0)).toBe(false);
    }
    expect(b.live(0).map((t) => t.zone.owner)).toEqual(["a"]);
  });

  it("mục hỏng trong tin bị bỏ (loại lạ, toạ độ không hữu hạn, hết hạn sẵn)", () => {
    const b = new TranPhapBook();
    b.setSnapshot(
      {
        zones: [
          zone("ok"),
          zone("l", 1000, { loai: "constructor" as never }),
          zone("n", 1000, { x: Number.NaN }),
          zone("z", 0),
        ],
      },
      0,
    );
    expect(b.live(0).map((t) => t.zone.owner)).toEqual(["ok"]);
  });

  it("quá trần: bỏ trận cũ nhất, trận vừa đặt luôn còn", () => {
    const b = new TranPhapBook();
    const many = Array.from({ length: TRAN_ZONES_MAX }, (_, i) => zone(`p${i}`));
    b.setSnapshot({ zones: many }, 0);
    b.applyDelta({ add: [zone("moi")], remove: [] }, 0);
    const owners = b.live(0).map((t) => t.zone.owner);
    expect(owners).toHaveLength(TRAN_ZONES_MAX);
    expect(owners.at(-1)).toBe("moi");
    expect(owners).not.toContain("p0");
  });

  it("mine: tìm theo đạo hiệu KHÔNG phân biệt hoa thường; hết hạn thì không có", () => {
    const b = new TranPhapBook();
    b.setSnapshot({ zones: [zone("nguyen van a", 10_000), zone("khac", 10_000)] }, 0);
    expect(b.mine("Nguyen Van A", 1_000)?.zone.owner).toBe("nguyen van a");
    expect(b.mine("Nguyen Van A", 10_000)).toBeUndefined();
    expect(b.mine("Nguoi La", 1_000)).toBeUndefined();
  });

  it("clear: trống sổ", () => {
    const b = new TranPhapBook();
    b.setSnapshot({ zones: [zone("a")] }, 0);
    b.clear();
    expect(b.live(0)).toEqual([]);
  });
});

describe("chữ và màu", () => {
  it("tên đầy đủ theo bảng TRAN_PHAP, dòng trạng thái có thời gian còn lại", () => {
    expect(tranName("tu_linh")).toBe("Tụ Linh Trận");
    expect(tranStatusText({ zone: zone("a"), left: 9 * 60_000 })).toBe("Tụ Linh Trận, còn 9 phút");
    expect(tranStatusText({ zone: zone("a"), left: 5_000 })).toBe("Tụ Linh Trận, còn 1 phút");
  });

  it("mọi loại đều có nhãn và màu khác nhau", () => {
    const loai = ["tu_linh", "ho_tran", "khon_tran"] as const;
    expect(new Set(loai.map((l) => TRAN_LOAI_COLOR[l])).size).toBe(3);
    for (const l of loai) expect(TRAN_LOAI_LABEL[l].length).toBeGreaterThan(0);
  });
});
