// Kiểm hàm vẽ vòng trận pháp (`tran-phap-ring.ts`) bằng "bút" ghi lệnh: khớp bán kính hợp đồng, cắt theo khung nhìn, trận của mình đậm hơn, nhấp nháy khi sắp hết hạn.
import { describe, expect, it } from "vitest";
import { TRAN_RADIUS_PX, type TranZoneView } from "@tien-gioi/shared";
import { TRAN_EXPIRING_MS, TRAN_LOAI_COLOR, type LiveTran } from "../../tran-phap-view";
import { drawTranRings, type RingPen, type RingView } from "./tran-phap-ring";

type Call = [string, ...number[]];

function pen() {
  const calls: Call[] = [];
  const rec =
    (name: string) =>
    (...a: number[]) => {
      calls.push([name, ...a]);
    };
  const p: RingPen = {
    clear: rec("clear"),
    fillStyle: rec("fillStyle"),
    fillCircle: rec("fillCircle"),
    lineStyle: rec("lineStyle"),
    strokeCircle: rec("strokeCircle"),
  };
  return { p, calls, of: (n: string) => calls.filter((c) => c[0] === n) };
}

const view: RingView = { left: 0, top: 0, right: 800, bottom: 600 };
const live = (
  owner: string,
  x: number,
  y: number,
  left = 60_000,
  over: Partial<TranZoneView> = {},
): LiveTran => ({ zone: { loai: "tu_linh", owner, x, y, ms: left, ...over }, left });

describe("drawTranRings", () => {
  it("xoá trước, vẽ đúng bán kính hợp đồng (viền ngoài) và nửa bán kính (viền trong)", () => {
    const d = pen();
    expect(drawTranRings(d.p, [live("a", 300, 300)], view, "x", 0)).toBe(1);
    expect(d.calls[0]![0]).toBe("clear");
    expect(d.of("fillCircle")[0]).toEqual(["fillCircle", 300, 300, TRAN_RADIUS_PX]);
    expect(d.of("strokeCircle").map((c) => c[3])).toEqual([TRAN_RADIUS_PX, TRAN_RADIUS_PX / 2]);
  });

  it("không có trận: chỉ xoá, trả 0", () => {
    const d = pen();
    expect(drawTranRings(d.p, [], view, "x", 0)).toBe(0);
    expect(d.calls).toEqual([["clear"]]);
  });

  it("màu theo loại trận", () => {
    const d = pen();
    drawTranRings(
      d.p,
      [
        live("a", 100, 100, 60_000, { loai: "ho_tran" }),
        live("b", 200, 200, 60_000, { loai: "khon_tran" }),
      ],
      view,
      "x",
      0,
    );
    expect(d.of("fillStyle").map((c) => c[1])).toEqual([
      TRAN_LOAI_COLOR.ho_tran,
      TRAN_LOAI_COLOR.khon_tran,
    ]);
  });

  it("cắt theo khung nhìn: vòng chạm mép vẫn vẽ, vòng xa hẳn thì bỏ", () => {
    const d = pen();
    const zones = [
      live("chamMep", -TRAN_RADIUS_PX + 1, 300), // mép phải của vòng lọt vào khung
      live("xaTrai", -TRAN_RADIUS_PX - 1, 300),
      live("xaPhai", view.right + TRAN_RADIUS_PX + 1, 300),
      live("xaTren", 300, -TRAN_RADIUS_PX - 1),
      live("xaDuoi", 300, view.bottom + TRAN_RADIUS_PX + 1),
    ];
    expect(drawTranRings(d.p, zones, view, "x", 0)).toBe(1);
    expect(d.of("fillCircle")).toHaveLength(1);
  });

  it("trận của MÌNH đậm hơn: nền, viền ngoài, viền trong và nét viền dày hơn", () => {
    const mine = pen();
    const other = pen();
    drawTranRings(mine.p, [live("toi", 300, 300)], view, "toi", 0);
    drawTranRings(other.p, [live("toi", 300, 300)], view, "nguoikhac", 0);
    const a = (d: ReturnType<typeof pen>) => ({
      fill: d.of("fillStyle")[0]![2]!,
      outerW: d.of("lineStyle")[0]![1]!,
      outerA: d.of("lineStyle")[0]![3]!,
      innerA: d.of("lineStyle")[1]![3]!,
    });
    expect(a(mine).fill).toBeGreaterThan(a(other).fill);
    expect(a(mine).outerW).toBeGreaterThan(a(other).outerW);
    expect(a(mine).outerA).toBeGreaterThan(a(other).outerA);
    expect(a(mine).innerA).toBeGreaterThan(a(other).innerA);
  });

  it("sắp hết hạn thì nhấp nháy theo giờ; giảm chuyển động thì đứng yên; chưa sắp hết thì không nhấp nháy", () => {
    const alphaAt = (now: number, left: number, reduced = false) => {
      const d = pen();
      drawTranRings(d.p, [live("a", 300, 300, left)], view, "x", now, reduced);
      return d.of("fillStyle")[0]![2]!;
    };
    const near = TRAN_EXPIRING_MS - 1;
    // sin(now/140): đỉnh ở now = 140 * pi / 2, đáy ở 140 * 3 * pi / 2
    const peak = alphaAt(Math.round((140 * Math.PI) / 2), near);
    const trough = alphaAt(Math.round((140 * 3 * Math.PI) / 2), near);
    expect(peak).toBeGreaterThan(trough);
    expect(alphaAt(0, near, true)).toBe(alphaAt(12_345, near, true));
    const steady = alphaAt(0, TRAN_EXPIRING_MS + 1);
    expect(alphaAt(777, TRAN_EXPIRING_MS + 1)).toBe(steady);
    expect(steady).toBeGreaterThanOrEqual(peak); // không nhấp nháy thì không mờ hơn đỉnh nhấp nháy
  });
});
