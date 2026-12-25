// Hình chiêu HU cho vùng (#2869 L2b-3a): tỉ lệ theo bán kính thật, gốc ở tâm, bậc Thấp phóng gấp đôi, khung VÀO / VÒNG / RA theo `pha.lap`, tờ không `pha` lặp cả tờ, đời ngắn hơn pha RA.
import { describe, expect, it } from "vitest";
import { HU_FRAME_MS } from "./hu-fx";
import {
  HU_PERSIST_SCALE_MAX,
  HU_PERSIST_SCALE_MIN,
  huPersistFrame,
  isHuPersist,
  planHuPersist,
} from "./hu-persist";
import type { HuSheetInfo } from "./hu-store";

/** Giống `am_hoa_thieu_cot` (HU-93): 8 khung, vào 0-1, vòng 2-5, ra 6-7. */
const AM_HOA: HuSheetInfo = {
  ma: "HU-93",
  w: 232,
  h: 156,
  frames: 8,
  shape: "zone",
  element: "hoa",
  neo: [116, 98],
  pha: { lap: [2, 5] },
};
/** Giống `liet_diem_tran` (HU-27): 4 khung, không `pha`. */
const LIET_DIEM: HuSheetInfo = {
  ma: "HU-27",
  w: 96,
  h: 96,
  frames: 4,
  shape: "zone",
  element: "hoa",
  neo: [48, 48],
};

describe("isHuPersist", () => {
  it("lát 3a: chỉ vùng; bẫy / tượng / hào quang chưa có hình HU; kiểu lạ không đi qua", () => {
    expect(isHuPersist("zone")).toBe(true);
    for (const k of ["trap", "totem", "aura", "", "constructor", null, undefined, 3])
      expect(isHuPersist(k), String(k)).toBe(false);
  });
});

describe("planHuPersist", () => {
  it("tỉ lệ = bán kính thật / nửa cạnh nhỏ của khung; gốc = neo / cỡ khung (tâm vùng)", () => {
    const p = planHuPersist({ info: AM_HOA, kind: "zone", r: 110, half: false })!;
    expect(p.scale).toBeCloseTo(110 / 78, 10);
    expect(p.originX).toBeCloseTo(116 / 232, 10);
    expect(p.originY).toBeCloseTo(98 / 156, 10);
    expect(p.frames).toBe(8);
    expect(p.frameMs).toBe(HU_FRAME_MS);
  });

  it("bậc Thấp (nửa độ phân giải): phóng gấp đôi để cỡ trên màn không đổi; gốc không đổi", () => {
    const full = planHuPersist({ info: AM_HOA, kind: "zone", r: 110, half: false })!;
    const half = planHuPersist({ info: AM_HOA, kind: "zone", r: 110, half: true })!;
    expect(half.scale).toBeCloseTo(full.scale * 2, 10);
    expect(half.originX).toBe(full.originX);
    expect(half.originY).toBe(full.originY);
  });

  it("tờ nhỏ hơn tầm (liet_diem_tran 96 px, bán kính 100) được phóng tới trần, không vượt; bán kính rất nhỏ kẹp ở sàn", () => {
    const big = planHuPersist({ info: LIET_DIEM, kind: "zone", r: 100, half: false })!;
    expect(big.scale).toBeCloseTo(100 / 48, 10);
    expect(big.scale).toBeLessThanOrEqual(HU_PERSIST_SCALE_MAX);
    expect(planHuPersist({ info: LIET_DIEM, kind: "zone", r: 400, half: false })!.scale).toBe(
      HU_PERSIST_SCALE_MAX,
    );
    expect(planHuPersist({ info: LIET_DIEM, kind: "zone", r: 8, half: false })!.scale).toBe(
      HU_PERSIST_SCALE_MIN,
    );
  });

  it("pha.lap chia tờ thành vào / vòng / ra; không pha thì cả tờ là vòng", () => {
    const a = planHuPersist({ info: AM_HOA, kind: "zone", r: 110, half: false })!;
    expect([a.intro, a.loopA, a.loopB, a.outro]).toEqual([2, 2, 5, 2]);
    const b = planHuPersist({ info: LIET_DIEM, kind: "zone", r: 100, half: false })!;
    expect([b.intro, b.loopA, b.loopB, b.outro]).toEqual([0, 0, 3, 0]);
  });

  it("từ chối: loại chưa có hình, tờ không phải tờ vùng, số liệu hỏng / không dương", () => {
    const ok = { info: AM_HOA, kind: "zone", r: 110, half: false };
    expect(planHuPersist({ ...ok, kind: "trap" })).toBeUndefined();
    expect(planHuPersist({ ...ok, info: { ...AM_HOA, shape: "cone" } })).toBeUndefined();
    expect(planHuPersist({ ...ok, info: { ...AM_HOA, shape: "trap" } })).toBeUndefined();
    for (const r of [0, -5, NaN, Infinity])
      expect(planHuPersist({ ...ok, r }), String(r)).toBeUndefined();
    expect(planHuPersist({ ...ok, info: { ...AM_HOA, neo: [NaN, 3] } })).toBeUndefined();
    expect(planHuPersist({ ...ok, info: { ...AM_HOA, frames: 0 } })).toBeUndefined();
  });
});

describe("huPersistFrame: tờ có pha (8 khung, vào 0-1, vòng 2-5, ra 6-7)", () => {
  const plan = planHuPersist({ info: AM_HOA, kind: "zone", r: 110, half: false })!;
  const MS = 5000;
  const f = (t: number, endAt: number | null = null) => huPersistFrame(plan, t, MS, endAt);

  it("VÀO một lần: khung 0 rồi 1 mỗi nhịp, sau đó vào vòng", () => {
    expect(f(0)).toBe(0);
    expect(f(HU_FRAME_MS - 1)).toBe(0);
    expect(f(HU_FRAME_MS)).toBe(1);
    expect(f(2 * HU_FRAME_MS)).toBe(2);
  });

  it("VÒNG lặp 2,3,4,5,2,3,... và không bao giờ quay lại khung vào / ra giữa đời", () => {
    const seq: number[] = [];
    for (let k = 2; k < 14; k++) seq.push(f(k * HU_FRAME_MS));
    expect(seq).toEqual([2, 3, 4, 5, 2, 3, 4, 5, 2, 3, 4, 5]);
    for (let t = 2 * HU_FRAME_MS; t < MS - 2 * HU_FRAME_MS; t += 37) {
      expect(f(t)).toBeGreaterThanOrEqual(2);
      expect(f(t)).toBeLessThanOrEqual(5);
    }
  });

  it("RA ở cuối đời tự nhiên: bắt đầu `ms - outro * frameMs`, khung 6 rồi 7, giữ khung cuối", () => {
    const at = MS - 2 * HU_FRAME_MS;
    expect(f(at - 1)).toBeLessThanOrEqual(5);
    expect(f(at)).toBe(6);
    expect(f(at + HU_FRAME_MS)).toBe(7);
    expect(f(MS + 500)).toBe(7);
  });

  it("`fxEnd gone` đến sớm: RA bắt đầu ngay từ mốc đó (không đợi cuối đời) và không quay lại vòng", () => {
    expect(f(1000, 1000)).toBe(6);
    expect(f(1000 + HU_FRAME_MS, 1000)).toBe(7);
    expect(f(1000 + 5 * HU_FRAME_MS, 1000)).toBe(7);
    // `fxEnd` đến sau mốc RA tự nhiên: mốc tự nhiên vẫn thắng
    expect(f(MS - 2 * HU_FRAME_MS, 4900)).toBe(6);
  });

  it("đời ngắn hơn pha vào + ra: RA thắng, bắt đầu từ khung RA ĐẦU (không nhảy tới khung cuối)", () => {
    expect(huPersistFrame(plan, 0, 100, null)).toBe(6);
    expect(huPersistFrame(plan, 0, 100, null)).not.toBe(7);
    expect(huPersistFrame(plan, 90, 100, null)).toBe(7);
  });
});

describe("huPersistFrame: tờ không pha (4 khung, cả tờ là vòng)", () => {
  const plan = planHuPersist({ info: LIET_DIEM, kind: "zone", r: 100, half: false })!;
  it("lặp 0,1,2,3,0,... từ đầu tới hết đời, kể cả khi có fxEnd (không có khung RA)", () => {
    const seq: number[] = [];
    for (let k = 0; k < 9; k++) seq.push(huPersistFrame(plan, k * HU_FRAME_MS, 4000, null));
    expect(seq).toEqual([0, 1, 2, 3, 0, 1, 2, 3, 0]);
    expect(huPersistFrame(plan, 3 * HU_FRAME_MS, 4000, 500)).toBe(3);
    expect(huPersistFrame(plan, 4000 - 1, 4000, null)).toBeLessThan(4);
  });
});

describe("huPersistFrame: số liệu hỏng không ném, trả khung 0", () => {
  const plan = planHuPersist({ info: AM_HOA, kind: "zone", r: 110, half: false })!;
  it("NaN / vô cực / giờ âm", () => {
    expect(huPersistFrame(plan, NaN, 5000, null)).toBe(0);
    expect(huPersistFrame(plan, 100, Infinity, null)).toBe(0);
    expect(huPersistFrame(plan, -50, 5000, null)).toBe(0);
  });
});
