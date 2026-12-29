// Đặt hình chiêu HU tức thời (#2869 L2a): công thức vị trí / xoay / tỉ lệ, bậc Thấp, đầu vào lạ, và kiểm trên CẢ tờ thật (128) (không tờ nào cho tỉ lệ ngoài khoảng cho phép hay vượt tầm thật).
import fs from "node:fs";
import { fileURLToPath } from "node:url";
import { ATTACK_LIFT, attackOrigin, LEARNABLE_SKILLS } from "@tien-gioi/shared";
import { describe, expect, it } from "vitest";
import {
  castFacesLeft,
  HU_FRAME_MS,
  HU_IMMEDIATE_SHAPES,
  HU_LOW_LINEAR,
  HU_OTHERS_MAX,
  HuPlayLimiter,
  HU_SCALE_MAX,
  DUNG_NUA_MAX,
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
      expect(p.y, shape).toBeCloseTo(200 - ATTACK_LIFT);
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
    expect(p.y).toBeCloseTo(200 + 120);
    expect(p.rotation).toBe(0);
    expect(p.scale).toBeCloseTo(1); // bán kính thật 100 / nửa cạnh 100
    // cả hai trục: góc 0 (chỉ x đổi) và góc chéo (cả hai)
    const g0 = planHuCast(base({ shape: "ground", info: i, angle: 0, reach: 120, range: 220 }))!;
    expect([g0.x, g0.y]).toEqual([100 + 120, 200]);
    const gc = planHuCast(
      base({ shape: "ground", info: i, angle: Math.PI / 4, reach: 100, range: 200 }),
    )!;
    expect(gc.x).toBeCloseTo(100 + 100 * Math.SQRT1_2);
    expect(gc.y).toBeCloseTo(200 + 100 * Math.SQRT1_2);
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

  it("tờ khai `tam` (góc khung xa neo hơn mép phải): khớp theo `tam`, góc xa nhất dừng đúng tầm", () => {
    const p = planHuCast(base({ range: 190, info: info({ tam: 250 }) }))!;
    expect(p.scale * 250).toBeCloseTo(190);
    // hình ngắn hơn khung (lề trống phía trước): phóng cho tới tầm, nhưng không quá trần
    expect(planHuCast(base({ range: 190, info: info({ tam: 152 }) }))!.scale).toBeCloseTo(1.25);
    expect(planHuCast(base({ range: 190, info: info({ tam: 20 }) }))!.scale).toBe(HU_SCALE_MAX);
  });

  it("`dep` chỉ thu chiều ngang của tia và lao, chiều dài giữ nguyên; hình khác bỏ qua", () => {
    const i = info({ dep: 0.6 });
    for (const shape of ["line", "dash"]) {
      expect(planHuCast(base({ shape, info: i }))!.dep, shape).toBe(0.6);
      expect(planHuCast(base({ shape, info: i }))!.scale).toBe(planHuCast(base({ shape }))!.scale);
      expect(planHuCast(base({ shape }))!.dep, shape).toBe(1);
    }
    for (const shape of ["cone", "fan", "self"])
      expect(planHuCast(base({ shape, info: i }))!.dep, shape).toBe(1);
  });

  it("vật đứng: mép xa theo mọi hướng đánh không quá tầm và tâm hình không lùi ra sau lưng, cả bậc Thấp", () => {
    const i = info({ w: 124, h: 212, neo: [6, 106], dung: true });
    for (const half of [false, true])
      for (let k = 0; k < 16; k++) {
        const a = (k * Math.PI) / 8;
        const p = planHuCast(base({ info: i, angle: a, range: 110, half }))!;
        const r = p.scale * (half ? HU_LOW_LINEAR : 1);
        const goc = attackOrigin(100, 200, a);
        const day = (p.x - goc.x) * Math.cos(a) + (p.y - goc.y) * Math.sin(a);
        const nua = Math.hypot(62 * Math.cos(a), 106 * Math.sin(a)) * r;
        expect(day + nua, `${k}`).toBeLessThanOrEqual(110.01);
        expect(day, `${k}`).toBeGreaterThan(110 * 0.4);
        expect(nua, `${k}`).toBeLessThanOrEqual(110 * DUNG_NUA_MAX + 0.01);
      }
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
        const extent = e.tam ?? (def.shape === "ground" ? Math.min(e.w, e.h) / 2 : e.w - e.neo[0]); // prettier-ignore
        if (e.dung) expect(p!.scale * extent, id).toBeLessThanOrEqual(real + 1e-6);
        else expect(p!.scale * extent, id).toBeCloseTo(real, 6);
      }
    }
    expect(dem).toBe(104); // cone 54 + self 19 + line 10 + fan 11 + ground 9 + dash 1 (128 tờ; còn lại là bolt 8, zone 10, trap 4, totem 1, chain 1)
  });

  it("vật đứng trên tờ thật: mép xa không quá tầm ở cả 16 hướng (giảm tầm chiêu tới mức hình chạm sàn thu nhỏ là đỏ)", () => {
    let dem = 0;
    for (const [id, e] of Object.entries(manifest.sheets)) {
      const { shape, range } = byId.get(id)!;
      if (!e.dung || !isHuImmediate(shape)) continue;
      dem++;
      for (let k = 0; k < 16; k++) {
        const a = (k * Math.PI) / 8;
        const p = planHuCast(base({ info: e, shape, angle: a, range }))!;
        const goc = attackOrigin(100, 200, a);
        // phần bù neo lệch giữa khung (chỉ theo phương dọc) không tính vào tầm
        const bu = (e.h / 2 - e.neo[1]) * p.scale * Math.abs(Math.cos(a));
        const day = (p.x - goc.x) * Math.cos(a) + (p.y - bu - goc.y) * Math.sin(a);
        const nua = Math.hypot((e.w / 2) * Math.cos(a), (e.h / 2) * Math.sin(a)) * p.scale;
        expect(day + nua, `${id} hướng ${k}`).toBeLessThanOrEqual(range + 0.5);
        expect(nua, `${id} hướng ${k}: chạm sàn`).toBeLessThanOrEqual(range * DUNG_NUA_MAX + 0.5);
      }
    }
    expect(dem).toBe(13);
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

describe("tờ `dung` (vật đứng, #3332): không xoay theo hướng đánh", () => {
  const TAM = 190;
  const dung = info({ neo: [10, 40], dung: true });
  const thuong = info({ neo: [10, 40] });
  const plan = (i: HuSheetInfo, angle: number, over: Partial<HuCastInput> = {}) =>
    planHuCast(base({ info: i, angle, range: TAM, ...over }))!;
  /** Chỗ trên thế giới của điểm (u, v) trong khung, theo đúng cách `HuLayer.play` đặt sprite (tờ thường đánh sang trái thì soi gương dọc). */
  const cho = (
    p: NonNullable<ReturnType<typeof planHuCast>>,
    i: HuSheetInfo,
    u: number,
    v: number,
  ) => {
    const sx = p.flipX ? -p.scale : p.scale;
    const sy = Math.cos(p.rotation) < 0 ? -p.scale : p.scale;
    const a = (u - p.originX * i.w) * sx;
    const b = (v - p.originY * i.h) * sy;
    const [c, s] = [Math.cos(p.rotation), Math.sin(p.rotation)];
    return [p.x + a * c - b * s, p.y + a * s + b * c] as const;
  };

  it("đánh ngang (trái, phải) ra ĐÚNG hình cũ ở mọi góc khung", () => {
    for (const angle of [0, Math.PI, -Math.PI])
      for (const [u, v] of [
        [0, 0],
        [200, 0],
        [0, 100],
        [200, 100],
        [10, 40],
      ] as const) {
        const m = cho(plan(dung, angle), dung, u, v);
        const c = cho(plan(thuong, angle), thuong, u, v);
        expect(m[0], `${angle} ${u},${v}`).toBeCloseTo(c[0], 6);
        expect(m[1], `${angle} ${u},${v}`).toBeCloseTo(c[1], 6);
      }
  });

  it("tám hướng: góc xoay luôn 0, tâm khung nằm về phía đánh, đánh sang trái thì lật", () => {
    for (let k = 0; k < 8; k++) {
      const angle = (k * Math.PI) / 4;
      const p = plan(dung, angle);
      const goc = plan(thuong, angle);
      expect(p.rotation, `hướng ${k}`).toBe(0);
      expect(p.flipX, `hướng ${k}`).toBe(k >= 3 && k <= 5);
      const [dx, dy] = [p.x - goc.x, p.y - goc.y];
      expect(dx * Math.cos(angle) + dy * Math.sin(angle), `hướng ${k}`).toBeGreaterThan(0);
    }
    // thẳng lên: mép dưới khung chạm neo; thẳng xuống: mép trên khung chạm neo
    const len = plan(dung, -Math.PI / 2);
    const goc = plan(thuong, -Math.PI / 2);
    expect(cho(len, dung, 100, 100)[1]).toBeCloseTo(goc.y);
    expect(cho(plan(dung, Math.PI / 2), dung, 100, 0)[1]).toBeCloseTo(plan(thuong, Math.PI / 2).y);
  });

  it("tờ cao (HU-69: 164x236): tâm không bị đẩy quá nửa tầm thật ở mọi hướng", () => {
    const cao = info({ w: 164, h: 236, neo: [6, 118], dung: true });
    for (let k = 0; k < 64; k++) {
      const angle = (k * Math.PI) / 32;
      const p = plan(cao, angle, { range: 158 });
      const goc = plan({ ...cao, dung: undefined }, angle, { range: 158 });
      const xa = Math.hypot(p.x - goc.x, p.y - goc.y);
      expect(xa, `góc ${k}`).toBeLessThanOrEqual(79 + 1e-6);
    }
    // đánh dọc: hình thu nhỏ thật (nửa cao đúng `DUNG_NUA_MAX` tầm), đánh ngang thì không
    expect(plan(cao, Math.PI / 2, { range: 158 }).scale * 118).toBeCloseTo(158 * DUNG_NUA_MAX);
    expect(plan(cao, 0, { range: 158 }).scale).toBeCloseTo(1);
  });

  it("bậc Thấp chỉ đổi tỉ lệ; cờ khác `true` hoặc hình không có hướng thì giữ cách cũ", () => {
    const [a, b] = [plan(dung, 1), plan(dung, 1, { half: true })];
    expect(b).toEqual({ ...a, scale: a.scale / HU_LOW_LINEAR });
    for (const la of [undefined, false, 1, "true"])
      expect(plan({ ...thuong, dung: la as never }, 1)).toEqual(plan(thuong, 1));
    expect(plan(thuong, Math.PI).flipX).toBe(false);
    for (const shape of ["self", "ground"])
      expect(plan(dung, 2, { shape, reach: 90 })).toEqual(plan(thuong, 2, { shape, reach: 90 }));
  });

  it("đánh gần thẳng đứng giữ bên đang quay, không lật qua lại; `left` truyền vào được dùng", () => {
    for (const d of [-0.05, 0, 0.05])
      for (const truc of [-Math.PI / 2, Math.PI / 2]) {
        expect(castFacesLeft(truc + d, true)).toBe(true);
        expect(castFacesLeft(truc + d, false)).toBe(false);
      }
    expect(castFacesLeft(0, true)).toBe(false);
    expect(castFacesLeft(Math.PI, false)).toBe(true);
    expect(castFacesLeft((3 * Math.PI) / 4, false)).toBe(true);
    expect(castFacesLeft(Number.NaN, true)).toBe(true);
    expect(plan(dung, -Math.PI / 2, { left: true }).flipX).toBe(true);
    expect(plan(dung, -Math.PI / 2, { left: false }).flipX).toBe(false);
  });
});
