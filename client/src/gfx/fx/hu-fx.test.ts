// Đặt hình chiêu HU tức thời (#2869 L2a): công thức vị trí / xoay / tỉ lệ, bậc Thấp, đầu vào lạ, và kiểm trên CẢ tờ thật (122) (không tờ nào cho tỉ lệ ngoài khoảng cho phép hay vượt tầm thật).
import fs from "node:fs";
import { fileURLToPath } from "node:url";
import { LEARNABLE_SKILLS } from "@tien-gioi/shared";
import { describe, expect, it } from "vitest";
import {
  HU_ANCHOR_LIFT,
  HU_FRAME_MS,
  HU_IMMEDIATE_SHAPES,
  HU_LOW_LINEAR,
  HU_OTHERS_MAX,
  HuPlayLimiter,
  HU_SCALE_MAX,
  HU_SCALE_MIN,
  isHuImmediate,
  planHuCast,
  type HuCastInput,
} from "./hu-fx";
import { parseHuManifest, type HuSheetInfo } from "./hu-store";

const info = (over: Partial<HuSheetInfo> = {}): HuSheetInfo => ({
  ma: "HU-x",
  w: 200,
  h: 100,
  frames: 8,
  shape: "cone",
  element: "kim",
  neo: [10, 50],
  ...over,
});
const base = (over: Partial<HuCastInput> = {}): HuCastInput => ({
  info: info(),
  shape: "cone",
  x: 100,
  y: 200,
  angle: 0,
  range: 190,
  half: false,
  ...over,
});

describe("hu-fx: hình tức thời", () => {
  it("chỉ sáu hình L2a; bolt / zone / trap / totem / chain / nova và giá trị lạ không thuộc", () => {
    expect([...HU_IMMEDIATE_SHAPES].sort()).toEqual([
      "cone",
      "dash",
      "fan",
      "ground",
      "line",
      "self",
    ]);
    for (const s of [
      "bolt",
      "zone",
      "trap",
      "totem",
      "chain",
      "nova",
      "",
      "constructor",
      "__proto__",
    ])
      expect(isHuImmediate(s), s).toBe(false);
    for (const x of [null, undefined, 5, {}]) expect(isHuImmediate(x)).toBe(false);
    expect(planHuCast(base({ shape: "bolt" }))).toBeUndefined();
    expect(planHuCast(base({ shape: "zone" }))).toBeUndefined();
  });

  it("cone / line / fan / dash: neo ở người dùng (lệch lên giữa thân), xoay theo hướng đánh, gốc = neo / cỡ khung", () => {
    for (const shape of ["cone", "line", "fan", "dash"]) {
      const p = planHuCast(base({ shape, angle: Math.PI / 2 }))!;
      expect(p.x, shape).toBeCloseTo(100);
      expect(p.y, shape).toBeCloseTo(200 - HU_ANCHOR_LIFT);
      expect(p.rotation, shape).toBeCloseTo(Math.PI / 2);
      expect([p.originX, p.originY], shape).toEqual([10 / 200, 50 / 100]);
      expect(p.frames).toBe(8);
      expect(p.frameMs).toBe(HU_FRAME_MS);
      expect(p.durationMs).toBe(8 * HU_FRAME_MS);
    }
  });

  it("self: neo ở CHÂN, không xoay, tỉ lệ 1 (không cần tầm)", () => {
    const p = planHuCast(
      base({ shape: "self", info: info({ neo: [100, 90] }), angle: 1.3, range: 0 }),
    )!;
    expect([p.x, p.y, p.rotation, p.scale]).toEqual([100, 200, 0, 1]);
  });

  it("ground: tâm vùng cách người dùng `reach` theo hướng đánh, bán kính thật = range - reach, không xoay", () => {
    const i = info({ w: 200, h: 200, neo: [100, 100] }); // bán kính tờ 100
    const p = planHuCast(
      base({ shape: "ground", info: i, angle: Math.PI / 2, reach: 120, range: 120 + 100 }),
    )!;
    expect(p.x).toBeCloseTo(100);
    expect(p.y).toBeCloseTo(200 - HU_ANCHOR_LIFT + 120);
    expect(p.rotation).toBe(0);
    expect(p.scale).toBeCloseTo(1); // bán kính thật 100 / nửa cạnh 100
    // cả hai trục: góc 0 (chỉ x đổi) và góc chéo (cả hai)
    const g0 = planHuCast(base({ shape: "ground", info: i, angle: 0, reach: 120, range: 220 }))!;
    expect([g0.x, g0.y]).toEqual([100 + 120, 200 - HU_ANCHOR_LIFT]);
    const gc = planHuCast(
      base({ shape: "ground", info: i, angle: Math.PI / 4, reach: 100, range: 200 }),
    )!;
    expect(gc.x).toBeCloseTo(100 + 100 * Math.SQRT1_2);
    expect(gc.y).toBeCloseTo(200 - HU_ANCHOR_LIFT + 100 * Math.SQRT1_2);
    const to = planHuCast(base({ shape: "ground", info: i, reach: 0, range: 150 }))!;
    expect(to.scale).toBeCloseTo(1.5);
    const nho = planHuCast(base({ shape: "ground", info: i, reach: 100, range: 150 }))!;
    expect(nho.scale).toBeCloseTo(HU_SCALE_MIN); // bán kính thật 50 / 100 = 0,5
  });

  it("tỉ lệ khớp bề rộng thực của tờ với tầm thật: tờ vẽ thừa tầm thì THU nhỏ để không vượt tầm máy chủ; kẹp trong khoảng", () => {
    // tờ rộng 190 px kể từ neo; tầm thật 152 => 0,8
    expect(planHuCast(base({ range: 152 }))!.scale).toBeCloseTo(0.8);
    expect(planHuCast(base({ range: 190 }))!.scale).toBeCloseTo(1);
    expect(planHuCast(base({ range: 1 }))!.scale).toBe(HU_SCALE_MIN);
    expect(planHuCast(base({ range: 5000 }))!.scale).toBe(HU_SCALE_MAX);
    // vùng phủ thực = scale x bề rộng: không bao giờ vượt tầm thật khi chưa chạm kẹp
    const p = planHuCast(base({ range: 152 }))!;
    expect(p.scale * 190).toBeLessThanOrEqual(152 + 1e-9);
  });

  it("bậc Thấp (nạp nửa độ phân giải): phóng thêm gấp đôi để cỡ trên màn không đổi; gốc không đổi", () => {
    const a = planHuCast(base({ range: 152 }))!;
    const b = planHuCast(base({ range: 152, half: true }))!;
    expect(b.scale).toBeCloseTo(a.scale / HU_LOW_LINEAR);
    expect([b.originX, b.originY, b.x, b.y]).toEqual([a.originX, a.originY, a.x, a.y]);
  });

  it("đầu vào không hữu hạn / tầm <= 0 (trừ self) / tờ hỏng -> undefined (giữ hạt hiện có)", () => {
    for (const bad of [Number.NaN, Number.POSITIVE_INFINITY])
      for (const k of ["x", "y", "angle", "range"] as const)
        expect(planHuCast(base({ [k]: bad })), `${k}=${bad}`).toBeUndefined();
    expect(planHuCast(base({ range: 0 }))).toBeUndefined();
    expect(planHuCast(base({ range: -5 }))).toBeUndefined();
    expect(planHuCast(base({ shape: "ground", reach: 50, range: 50 }))).toBeUndefined(); // bán kính thật 0
    expect(planHuCast(base({ info: info({ w: 0 }) }))).toBeUndefined();
    expect(planHuCast(base({ info: info({ frames: 0 }) }))).toBeUndefined();
    expect(planHuCast(base({ info: info({ neo: [Number.NaN, 5] }) }))).toBeUndefined();
    expect(planHuCast(base({ info: info({ neo: [300, 5] }) }))).toBeUndefined(); // neo ra ngoài khung: extent <= 0
  });
});

describe("hu-fx: mọi tờ thật", () => {
  const manifest = parseHuManifest(
    JSON.parse(
      fs.readFileSync(
        fileURLToPath(new URL("../../../public/assets/fx-hu/manifest.json", import.meta.url)),
        "utf8",
      ),
    ),
  )!;
  const byId = new Map(LEARNABLE_SKILLS.map((s) => [s.id, s]));

  it("mỗi tờ thuộc L2a cho một kế hoạch hợp lệ ở tầm danh nghĩa, tỉ lệ trong khoảng, hình không vượt tầm khi chưa chạm kẹp; tờ hình khác trả undefined", () => {
    let dem = 0;
    for (const [id, e] of Object.entries(manifest.sheets)) {
      const def = byId.get(id)!;
      const nominal =
        def.shape === "dash"
          ? (def.reach ?? def.range)
          : def.shape === "ground"
            ? (def.reach ?? 0) + def.range
            : def.range;
      const p = planHuCast({
        info: e,
        shape: def.shape,
        x: 500,
        y: 500,
        angle: 0.4,
        range: nominal,
        reach: def.reach,
        half: false,
      });
      if (!isHuImmediate(def.shape)) {
        expect(p, id).toBeUndefined();
        continue;
      }
      dem++;
      expect(p, id).toBeDefined();
      expect(p!.scale, id).toBeGreaterThanOrEqual(HU_SCALE_MIN);
      expect(p!.scale, id).toBeLessThanOrEqual(HU_SCALE_MAX);
      expect(p!.originX, id).toBeGreaterThanOrEqual(0);
      expect(p!.originX, id).toBeLessThanOrEqual(1);
      expect(p!.originY, id).toBeGreaterThanOrEqual(0);
      expect(p!.originY, id).toBeLessThanOrEqual(1);
      // chưa chạm kẹp thì bề rộng hiển thị đúng bằng tầm thật (không vượt)
      if (def.shape !== "self" && p!.scale > HU_SCALE_MIN && p!.scale < HU_SCALE_MAX) {
        const real = def.shape === "ground" ? def.range : nominal;
        const extent = def.shape === "ground" ? Math.min(e.w, e.h) / 2 : e.w - e.neo[0];
        expect(p!.scale * extent, id).toBeCloseTo(real, 6);
      }
    }
    expect(dem).toBe(99); // cone 52 + self 17 + line 10 + fan 11 + ground 8 + dash 1 (122 tờ: HU-01..128 trừ sáu mã rút lại; còn lại là bolt 7, zone 10, trap 4, totem 1, chain 1)
  });
});

describe("hu-fx: cổng phát (HuPlayLimiter)", () => {
  const go = (l: HuPlayLimiter, o: Partial<Parameters<HuPlayLimiter["tryStart"]>[0]> = {}) =>
    l.tryStart({ mine: false, tier: "low", reducedMotion: false, now: 0, durationMs: 640, ...o });

  it("bậc Thấp: người khác tối đa 2 hình cùng lúc (A chốt), của mình luôn phát và không chiếm chỗ của người khác", () => {
    expect(HU_OTHERS_MAX.low).toBe(2);
    const l = new HuPlayLimiter();
    expect(go(l)).toBe(true);
    expect(go(l)).toBe(true);
    expect(go(l)).toBe(false); // người thứ ba bị từ chối
    for (let i = 0; i < 10; i++) expect(go(l, { mine: true }), `mình lần ${i}`).toBe(true);
    expect(l.active(0)).toBe(2); // của mình không chiếm chỗ
  });

  it("hết thời gian phát thì chỗ được trả lại", () => {
    const l = new HuPlayLimiter();
    expect(go(l, { now: 0, durationMs: 500 })).toBe(true);
    expect(go(l, { now: 100, durationMs: 500 })).toBe(true);
    expect(go(l, { now: 200 })).toBe(false);
    expect(go(l, { now: 501 })).toBe(true); // hình đầu đã xong
    expect(l.active(501)).toBe(2);
    expect(l.active(700)).toBe(1);
    expect(l.active(2000)).toBe(0);
  });

  it("trần tăng theo bậc; giảm chuyển động thì KHÔNG phát (kể cả của mình)", () => {
    expect(HU_OTHERS_MAX.low).toBeLessThan(HU_OTHERS_MAX.mid);
    expect(HU_OTHERS_MAX.mid).toBeLessThan(HU_OTHERS_MAX.high);
    expect(HU_OTHERS_MAX.high).toBeLessThanOrEqual(HU_OTHERS_MAX.ultra);
    const l = new HuPlayLimiter();
    for (let i = 0; i < HU_OTHERS_MAX.high; i++) expect(go(l, { tier: "high" })).toBe(true);
    expect(go(l, { tier: "high" })).toBe(false);
    const r = new HuPlayLimiter();
    expect(go(r, { reducedMotion: true })).toBe(false);
    expect(go(r, { mine: true, reducedMotion: true })).toBe(false);
    expect(r.active(0)).toBe(0);
  });

  it("`clear` trả hết chỗ; thời lượng âm / không hữu hạn không làm hỏng sổ", () => {
    const l = new HuPlayLimiter();
    go(l);
    go(l);
    l.clear();
    expect(l.active(0)).toBe(0);
    expect(go(l, { durationMs: -5 })).toBe(true);
    expect(l.active(0)).toBe(0); // kết thúc ngay
  });
});
