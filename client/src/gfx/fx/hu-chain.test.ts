// Hình chiêu HU cho chuỗi sét (#2869 L2b-3c): mỗi đoạn một sprite (gốc ở điểm đầu nâng lên giữa thân, xoay theo đoạn, dài đúng đoạn), trễ theo thứ tự nảy, bậc Thấp phóng gấp đôi,
// đoạn quá ngắn bị bỏ, tờ không phải `chain` / số liệu hỏng thì từ chối.
import { describe, expect, it } from "vitest";
import { CHAIN_SEG_MS, CHAIN_Y_OFFSET } from "./ct2-fx";
import { HU_FRAME_MS } from "./hu-fx";
import {
  HU_CHAIN_DEPTH_OFFSET,
  HU_CHAIN_MIN_LEN,
  HU_CHAIN_SCALE_X_MAX,
  HU_CHAIN_SCALE_Y_MAX,
  HU_CHAIN_SCALE_Y_MIN,
  isHuChain,
  planHuChain,
} from "./hu-chain";
import type { HuSheetInfo } from "./hu-store";

/** Giống `loi_lien_chau` (HU-51). */
const CHAIN: HuSheetInfo = {
  ma: "HU-51",
  w: 268,
  h: 116,
  frames: 7,
  shape: "chain",
  element: "loi",
  neo: [6, 60],
};
const SPAN = 268 - 6;

describe("isHuChain", () => {
  it("chỉ hình `chain`", () => {
    expect(isHuChain("chain")).toBe(true);
    for (const k of ["zone", "bolt", "cone", "", null, undefined, 3])
      expect(isHuChain(k)).toBe(false);
  });
});

describe("planHuChain", () => {
  it("MỖI đoạn một sprite: gốc ở điểm đầu nâng `CHAIN_Y_OFFSET`, xoay theo đoạn, trục X = độ dài / (w - neo.x), trễ `i * CHAIN_SEG_MS`", () => {
    const pts = [
      { x: 100, y: 200 },
      { x: 100 + 130, y: 200 },
      { x: 230, y: 200 + 80 },
    ];
    const p = planHuChain({ info: CHAIN, pts, half: false })!;
    expect(p.segs).toHaveLength(2);
    expect(p.originX).toBeCloseTo(6 / 268, 10);
    expect(p.originY).toBeCloseTo(60 / 116, 10);
    const [a, b] = p.segs;
    expect([a!.x, a!.y]).toEqual([100, 200 + CHAIN_Y_OFFSET]);
    expect(a!.rotation).toBeCloseTo(0, 10);
    expect(a!.scaleX).toBeCloseTo(130 / SPAN, 10);
    expect(a!.delayMs).toBe(0);
    expect([b!.x, b!.y]).toEqual([230, 200 + CHAIN_Y_OFFSET]);
    expect(b!.rotation).toBeCloseTo(Math.PI / 2, 10); // đi thẳng xuống
    expect(b!.scaleX).toBeCloseTo(80 / SPAN, 10);
    expect(b!.delayMs).toBe(CHAIN_SEG_MS);
    expect(p.frames).toBe(7);
    expect(p.frameMs).toBe(HU_FRAME_MS);
    expect(p.totalMs).toBe(CHAIN_SEG_MS + 7 * HU_FRAME_MS);
  });

  it("trục Y theo trục X nhưng kẹp [`HU_CHAIN_SCALE_Y_MIN`, `HU_CHAIN_SCALE_Y_MAX`]: đoạn ngắn không làm hạt chuỗi nhỏ xíu", () => {
    const f = (len: number) =>
      planHuChain({
        info: CHAIN,
        pts: [
          { x: 0, y: 0 },
          { x: len, y: 0 },
        ],
        half: false,
      })!.segs[0]!;
    expect(f(40).scaleX).toBeCloseTo(40 / SPAN, 10);
    expect(f(40).scaleY).toBe(HU_CHAIN_SCALE_Y_MIN);
    expect(f(SPAN).scaleY).toBeCloseTo(1, 10);
    expect(f(1000).scaleX).toBe(HU_CHAIN_SCALE_X_MAX);
    expect(f(1000).scaleY).toBe(HU_CHAIN_SCALE_Y_MAX);
  });

  it("bậc Thấp (nửa độ phân giải): phóng gấp đôi cả hai trục; gốc không đổi", () => {
    const pts = [
      { x: 0, y: 0 },
      { x: 150, y: 0 },
    ];
    const full = planHuChain({ info: CHAIN, pts, half: false })!;
    const half = planHuChain({ info: CHAIN, pts, half: true })!;
    expect(half.segs[0]!.scaleX).toBeCloseTo(full.segs[0]!.scaleX * 2, 10);
    expect(half.segs[0]!.scaleY).toBeCloseTo(full.segs[0]!.scaleY * 2, 10);
    expect(half.originX).toBe(full.originX);
  });

  it("độ sâu = hàng y lớn hơn của hai đầu + `HU_CHAIN_DEPTH_OFFSET` (vẽ trên thực thể cùng hàng)", () => {
    const p = planHuChain({
      info: CHAIN,
      pts: [
        { x: 0, y: 300 },
        { x: 90, y: 120 },
      ],
      half: false,
    })!;
    expect(p.segs[0]!.depth).toBe(300 + HU_CHAIN_DEPTH_OFFSET);
  });

  it("đoạn ngắn hơn `HU_CHAIN_MIN_LEN` bị bỏ nhưng đoạn sau vẫn giữ trễ theo CHỈ SỐ đoạn gốc; không đoạn nào đủ dài thì undefined", () => {
    const pts = [
      { x: 0, y: 0 },
      { x: HU_CHAIN_MIN_LEN - 1, y: 0 }, // đoạn 0 quá ngắn
      { x: 120, y: 0 },
    ];
    const p = planHuChain({ info: CHAIN, pts, half: false })!;
    expect(p.segs).toHaveLength(1);
    expect(p.segs[0]!.delayMs).toBe(CHAIN_SEG_MS);
    expect(
      planHuChain({
        info: CHAIN,
        pts: [
          { x: 5, y: 5 },
          { x: 5, y: 5 },
        ],
        half: false,
      }),
    ).toBeUndefined();
    expect(planHuChain({ info: CHAIN, pts: [{ x: 5, y: 5 }], half: false })).toBeUndefined();
    expect(planHuChain({ info: CHAIN, pts: [], half: false })).toBeUndefined();
  });

  it("từ chối: tờ không phải `chain`, số liệu không hữu hạn, neo ngoài khung làm nhịp không dương", () => {
    const pts = [
      { x: 0, y: 0 },
      { x: 150, y: 0 },
    ];
    expect(planHuChain({ info: { ...CHAIN, shape: "zone" }, pts, half: false })).toBeUndefined();
    expect(
      planHuChain({
        info: CHAIN,
        pts: [
          { x: NaN, y: 0 },
          { x: 5, y: 0 },
        ],
        half: false,
      }),
    ).toBeUndefined();
    expect(planHuChain({ info: { ...CHAIN, neo: [NaN, 3] }, pts, half: false })).toBeUndefined();
    expect(planHuChain({ info: { ...CHAIN, neo: [268, 60] }, pts, half: false })).toBeUndefined();
    expect(planHuChain({ info: { ...CHAIN, frames: 0 }, pts, half: false })).toBeUndefined();
  });
});
