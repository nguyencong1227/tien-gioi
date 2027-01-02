// Hình chiêu HU cho vùng (#2869 L2b-3a): tỉ lệ theo bán kính thật, gốc ở tâm, bậc Thấp phóng gấp đôi, khung VÀO / VÒNG / RA theo `pha.lap`, tờ không `pha` lặp cả tờ, đời ngắn hơn pha RA.
import { describe, expect, it } from "vitest";
import { HU_FRAME_MS } from "./hu-fx";
import {
  HU_PERSIST_SCALE_MAX,
  HU_PERSIST_SCALE_MIN,
  HU_TOTEM_SCALE,
  HU_TRAP_SCALE_MAX,
  HU_TRAP_SCALE_MIN,
  huPersistAlpha,
  huPersistFrame,
  huPersistLifeEnd,
  huTrapBlastMs,
  isHuPersist,
  planHuPersist,
  HU_AURA_TAM,
  HU_AURA_SCALE_MIN,
  HU_AURA_SCALE_MAX,
} from "./hu-persist";
import { PERSIST_FADE_IN_MS, PERSIST_POP_MS } from "./persist-fx";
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
  it("vùng, bẫy, tượng, hào quang có hình HU; kiểu lạ không đi qua", () => {
    for (const k of ["zone", "trap", "totem", "aura"]) expect(isHuPersist(k), k).toBe(true);
    for (const k of ["bolt", "", "constructor", null, undefined, 3])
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

  it("tờ dẹt khai `tam`: bề ngang khớp bán kính thật, không vẽ rộng hơn vùng", () => {
    const p = planHuPersist({ info: { ...AM_HOA, tam: 108 }, kind: "zone", r: 110, half: false })!;
    expect(p.scale * 108).toBeCloseTo(110, 10);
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

  it("hào quang: tỉ lệ theo bán kính tờ được vẽ cho (50), không theo nửa khung; kẹp để hình vẫn ôm thân người", () => {
    const info = { ...AM_HOA, shape: "aura" };
    const sc = (r: number, half = false) => planHuPersist({ info, kind: "aura", r, half })!.scale;
    expect(sc(HU_AURA_TAM)).toBe(1);
    expect(sc(60)).toBeCloseTo(1.2, 10);
    expect(sc(HU_AURA_TAM, true)).toBeCloseTo(2, 10); // tờ nửa cỡ: cỡ trên màn không đổi
    expect([sc(5), sc(500)]).toEqual([HU_AURA_SCALE_MIN, HU_AURA_SCALE_MAX]);
  });

  it("từ chối: loại chưa có hình, tờ không phải tờ vùng, số liệu hỏng / không dương", () => {
    const ok = { info: AM_HOA, kind: "zone", r: 110, half: false };
    expect(planHuPersist({ ...ok, kind: "trap" })).toBeUndefined(); // tờ vùng không dùng cho bẫy
    expect(planHuPersist({ ...ok, kind: "aura" })).toBeUndefined();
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
  const f = (t: number, endAt: number | null = null) =>
    huPersistFrame(plan, t, MS, endAt === null ? null : { at: endAt, why: "gone" });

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
    expect(huPersistFrame(plan, 3 * HU_FRAME_MS, 4000, { at: 500, why: "gone" })).toBe(3);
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

/** Giống `han_suong_toa` (HU-66): 8 khung, KHÔNG `pha`: khung 0 bẫy chờ, 1..7 cảnh nổ. */
const BAY: HuSheetInfo = {
  ma: "HU-66",
  w: 140,
  h: 136,
  frames: 8,
  shape: "trap",
  element: "bang",
  neo: [70, 102],
};
/** Giống `hon_phien_tuong` (HU-54): 9 khung, KHÔNG `pha`: vào 0-1, vòng 2-7, ra 8. */
const TRU: HuSheetInfo = {
  ma: "HU-54",
  w: 176,
  h: 172,
  frames: 9,
  shape: "totem",
  element: "am",
  neo: [88, 138],
};

describe("planHuPersist: bẫy và tượng", () => {
  it("bẫy theo bán kính thật nhưng kẹp hẹp quanh 1; gốc = neo; pha mặc định = chờ khung 0, các khung sau là cảnh nổ", () => {
    const p = planHuPersist({ info: BAY, kind: "trap", r: 60, half: false })!;
    expect(p.kind).toBe("trap");
    expect(p.scale).toBeCloseTo(60 / 68, 10);
    expect(p.originX).toBeCloseTo(70 / 140, 10);
    expect(p.originY).toBeCloseTo(102 / 136, 10);
    expect([p.loopA, p.loopB, p.outro]).toEqual([0, 0, 7]);
    expect(planHuPersist({ info: BAY, kind: "trap", r: 8, half: false })!.scale).toBe(
      HU_TRAP_SCALE_MIN,
    );
    expect(planHuPersist({ info: BAY, kind: "trap", r: 400, half: false })!.scale).toBe(
      HU_TRAP_SCALE_MAX,
    );
    expect(planHuPersist({ info: BAY, kind: "trap", r: 60, half: true })!.scale).toBeCloseTo(
      (60 / 68) * 2,
      10,
    );
  });

  it("tượng cỡ CỐ ĐỊNH (bán kính là tầm đánh 220 px, không phải cỡ cột phiên); pha mặc định vào 0-1, vòng 2-7, ra 8", () => {
    for (const r of [60, 220, 400])
      expect(planHuPersist({ info: TRU, kind: "totem", r, half: false })!.scale, `r ${r}`).toBe(
        HU_TOTEM_SCALE,
      );
    expect(planHuPersist({ info: TRU, kind: "totem", r: 220, half: true })!.scale).toBe(
      HU_TOTEM_SCALE * 2,
    );
    const p = planHuPersist({ info: TRU, kind: "totem", r: 220, half: false })!;
    expect([p.intro, p.loopA, p.loopB, p.outro]).toEqual([2, 2, 7, 1]);
    expect(p.originY).toBeCloseTo(138 / 172, 10); // neo ở CHÂN tượng
  });

  it("`pha` khai trong tờ thắng mặc định (I đổi được quy ước)", () => {
    const p = planHuPersist({
      info: { ...BAY, pha: { lap: [0, 1] } },
      kind: "trap",
      r: 60,
      half: false,
    })!;
    expect([p.loopA, p.loopB, p.outro]).toEqual([0, 1, 6]);
    const t = planHuPersist({
      info: { ...TRU, pha: { lap: [1, 6] } },
      kind: "totem",
      r: 220,
      half: false,
    })!;
    expect([t.intro, t.loopB, t.outro]).toEqual([1, 6, 2]);
  });

  it("tượng ngắn hơn 5 khung: cả tờ là vòng (không vào / ra)", () => {
    const p = planHuPersist({
      info: { ...TRU, frames: 4 },
      kind: "totem",
      r: 220,
      half: false,
    })!;
    expect([p.intro, p.loopB, p.outro]).toEqual([0, 3, 0]);
  });
});

describe("huPersistFrame: tượng (9 khung, vào 0-1, vòng 2-7, ra 8)", () => {
  const plan = planHuPersist({ info: TRU, kind: "totem", r: 220, half: false })!;
  const MS = 6000;
  it("vào, vòng 2..7 lặp, ra ở khung cuối cuối đời; `fxEnd gone` đi thẳng sang khung ra", () => {
    expect(huPersistFrame(plan, 0, MS, null)).toBe(0);
    expect(huPersistFrame(plan, HU_FRAME_MS, MS, null)).toBe(1);
    const seq: number[] = [];
    for (let k = 2; k < 15; k++) seq.push(huPersistFrame(plan, k * HU_FRAME_MS, MS, null));
    expect(seq).toEqual([2, 3, 4, 5, 6, 7, 2, 3, 4, 5, 6, 7, 2]);
    expect(huPersistFrame(plan, MS - HU_FRAME_MS, MS, null)).toBe(8);
    expect(huPersistFrame(plan, 2000, MS, { at: 2000, why: "gone" })).toBe(8);
    expect(huPersistFrame(plan, MS + 100, MS, null)).toBe(8);
  });
});

describe("huPersistFrame / LifeEnd / Alpha: bẫy (khung 0 chờ, 1..7 cảnh nổ)", () => {
  const plan = planHuPersist({ info: BAY, kind: "trap", r: 60, half: false })!;
  const MS = 8000;
  const pop = (at: number) => ({ at, why: "pop" as const });

  it("chờ: giữ khung 0 suốt thời gian chờ (không vào / ra, không phát cảnh nổ lúc hết giờ tự nhiên)", () => {
    for (const t of [0, 500, 3000, MS - 1, MS + 500])
      expect(huPersistFrame(plan, t, MS, null), `t ${t}`).toBe(0);
  });

  it("`pop`: cảnh nổ phát MỘT lần từ lúc nổ (khung 1, 2, ... 7) rồi giữ khung cuối", () => {
    expect(huPersistFrame(plan, 3000 - 1, MS, pop(3000))).toBe(0);
    for (let k = 0; k < 7; k++)
      expect(huPersistFrame(plan, 3000 + k * HU_FRAME_MS, MS, pop(3000)), `k ${k}`).toBe(1 + k);
    expect(huPersistFrame(plan, 3000 + 20 * HU_FRAME_MS, MS, pop(3000))).toBe(7);
  });

  it("`gone` (chủ rời / bị thay): vẫn khung chờ, KHÔNG phát cảnh nổ", () => {
    expect(huPersistFrame(plan, 5000, MS, { at: 3000, why: "gone" })).toBe(0);
  });

  it("đời: nổ thì sống đủ cảnh nổ (dài hơn `PERSIST_POP_MS` của Graphics) nhưng không quá `ms`; còn lại như `persistLifeEnd`", () => {
    expect(huTrapBlastMs(plan)).toBe(7 * HU_FRAME_MS);
    expect(huTrapBlastMs(plan)).toBeGreaterThan(PERSIST_POP_MS);
    expect(huPersistLifeEnd(plan, MS, pop(3000))).toBe(3000 + 7 * HU_FRAME_MS);
    expect(huPersistLifeEnd(plan, MS, pop(MS - 100))).toBe(MS);
    expect(huPersistLifeEnd(plan, MS, null)).toBe(MS);
    expect(huPersistLifeEnd(plan, MS, { at: 3000, why: "gone" })).toBeLessThan(MS);
  });

  it("độ đục: đang nổ giữ nguyên 1 (cảnh nổ tự có khung tan; Graphics tắt nhanh sau 90 ms sẽ cắt hình); chờ / hết giờ như `persistAlpha`", () => {
    expect(huPersistAlpha(plan, MS, 3000 + 200, pop(3000))).toBe(1);
    expect(huPersistAlpha(plan, MS, 3000 + 600, pop(3000))).toBe(1);
    expect(huPersistAlpha(plan, MS, PERSIST_FADE_IN_MS / 2, null)).toBeCloseTo(0.5, 5);
    expect(huPersistAlpha(plan, MS, MS - 175, null)).toBeCloseTo(0.5, 5);
    // bẫy nổ ngay lúc vừa dựng: vẫn hiện dần theo `PERSIST_FADE_IN_MS`, không đục ngay
    expect(huPersistAlpha(plan, MS, PERSIST_FADE_IN_MS / 2, pop(0))).toBeCloseTo(0.5, 5);
  });
});
