// Kế hoạch vẽ hình chiêu TRÙM CT (#2987, CT lát 2): chỗ đặt, xoay, giờ, khung hiện; đối chiếu 142 tờ THẬT với hình chiêu thật ở `shared/src/bosses.ts`.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { BOSS_BY_KIND, type BossShape } from "@tien-gioi/shared";
import { parseCtManifest, type CtSheetInfo } from "./ct-store";
import { CT_FRAME_MS, ctFrameAt, ctHuong, ctPlanOf, ctRainPlan, type CtPlan } from "./ct-plan";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../../..");
const manifest = parseCtManifest(
  JSON.parse(fs.readFileSync(path.join(ROOT, "client/public/assets/fx-ct/manifest.json"), "utf8")),
)!;

const info = (over: Partial<CtSheetInfo> = {}): CtSheetInfo => ({
  ma: "CT-99",
  w: 100,
  h: 80,
  frames: 6,
  shape: "chieu_trum",
  element: "mang",
  neo: [4, 40],
  boss: "mang",
  chieu: "quat_duoi",
  bam: false,
  tiLe: 1,
  ...over,
});
const CONE: BossShape = { t: "cone", r: 200, arc: 1 };
const POOL: BossShape = { t: "pool", r: 70, ttlMs: 5000, tickMs: 1000 };
const cast = { x: 300, y: 400, angle: 1.25, ms: 1000 };

describe("nhịp VẬN trước lúc nổ (`van`, mục 139)", () => {
  const van = info({ van: 2 });
  it("khung số `van` rơi ĐÚNG lúc nổ; khung vận chạy ngay trước đó; không có `van` thì như cũ", () => {
    const p = ctPlanOf("ct_x", van, CONE, cast)!;
    expect([p.delayMs, p.noMs, p.durationMs]).toEqual([1000 - 2 * CT_FRAME_MS, 1000, 6 * CT_FRAME_MS]); // prettier-ignore
    expect([839, 840, 920, 999, 1000, 1080].map((t) => ctFrameAt(p, t))).toEqual([-1, 0, 1, 1, 2, 3]); // prettier-ignore
    expect(ctPlanOf("ct_x", info(), CONE, cast)).toMatchObject({ delayMs: 1000, noMs: 1000 });
    expect(ctRainPlan("ct_x", van, 1, 2, 500)).toMatchObject({ delayMs: 340, noMs: 500 });
  });
  it("báo trước ngắn hơn nhịp vận (mạng trễ): bỏ bớt khung vận, lúc nổ vẫn là khung `van`", () => {
    const p = ctPlanOf("ct_x", van, CONE, { ...cast, ms: 50 })!;
    expect([0, 49, 50].map((t) => ctFrameAt(p, t))).toEqual([1, 1, 2]);
  });
  it("vũng: nhịp vận KHÔNG ăn vào thời gian vũng tồn tại", () => {
    const p = ctPlanOf("ct_x", info({ van: 3, frames: 13, pha: { lap: [5, 10] } }), POOL, cast, { x: 1, y: 2 })!; // prettier-ignore
    expect(p.delayMs + p.durationMs).toBe(1000 + 5000);
    expect(ctFrameAt(p, 1000)).toBe(3);
  });
});

describe("ctPlanOf: chỗ đặt, xoay, phóng", () => {
  it("nón: đặt ở thân trùm, XOAY theo hướng đòn, gốc = neo / cỡ khung, giờ = lúc đòn nổ", () => {
    const p = ctPlanOf("ct_01", info(), CONE, cast)!;
    expect([p.x, p.y, p.rotation, p.delayMs, p.originX, p.originY]).toEqual([
      300, 400, 1.25, 1000, 0.04, 0.5,
    ]);
    expect([p.frames, p.durationMs, p.lap, p.bam, p.scale]).toEqual([
      6,
      6 * CT_FRAME_MS,
      null,
      false,
      1,
    ]);
  });

  it("đường và lao cũng xoay; vành, rơi tại chỗ, vũng, triệu hồi... đối xứng tâm nên KHÔNG xoay", () => {
    const ap = (shape: BossShape) =>
      ctPlanOf("ct_x", info(), shape, cast, { x: 1, y: 2 })?.rotation;
    expect(ap({ t: "line", len: 300, w: 60 })).toBe(1.25);
    expect(ap({ t: "charge", len: 300, w: 60 })).toBe(1.25);
    for (const s of [
      { t: "ring", r0: 40, r: 200 },
      { t: "circleAt", at: "target", r: 100 },
      { t: "pull", r: 200, pullPx: 100, blastR: 80 },
      { t: "blink", landR: 100 },
      { t: "summon", kind: "x", count: 2 },
    ] as BossShape[])
      expect(ap(s), s.t).toBe(0);
  });

  it("thiếu hoặc hỏng `angle` (máy chủ cũ) = 0: nón không xoay, không ra NaN", () => {
    for (const angle of [undefined, NaN, Infinity]) {
      const p = ctPlanOf("ct_01", info(), CONE, { ...cast, angle })!;
      expect(p.rotation).toBe(0);
    }
  });

  it("tờ vẽ NỬA cỡ (`ti_le` 2) thì phóng 2", () => {
    expect(ctPlanOf("ct_08", info({ tiLe: 2 }), CONE, cast)!.scale).toBe(2);
  });

  it("rơi tại chỗ / vũng / dịch chuyển: tâm lấy từ `warn`; THIẾU `warn` thì không vẽ (đặt ở thân trùm là sai chỗ)", () => {
    const lap = { pha: { lap: [2, 5] as [number, number] }, frames: 8 };
    const cases: [BossShape, Partial<CtSheetInfo>][] = [
      [{ t: "circleAt", at: "target", r: 100 }, {}],
      [POOL, lap],
      [{ t: "blink", landR: 100 }, {}],
    ];
    for (const [shape, over] of cases) {
      expect(ctPlanOf("ct_x", info(over), shape, cast), shape.t).toBeNull();
      const p = ctPlanOf("ct_x", info(over), shape, cast, { x: 11, y: 22 })!;
      expect([p.x, p.y], shape.t).toEqual([11, 22]);
    }
  });

  it("vành / kéo / triệu hồi: không có `warn` thì lấy thân trùm; có `warn` thì dùng tâm của nó", () => {
    const ring: BossShape = { t: "ring", r0: 40, r: 200 };
    expect(ctPlanOf("ct_x", info(), ring, cast)).toMatchObject({ x: 300, y: 400 });
    expect(ctPlanOf("ct_x", info(), ring, cast, { x: 5, y: 6 })).toMatchObject({ x: 5, y: 6 });
  });

  it("dữ liệu hỏng thì `null`, không ném: toạ độ / giờ không hữu hạn, giờ âm, tâm `warn` hỏng rơi về thân trùm", () => {
    expect(ctPlanOf("ct_01", info(), CONE, { ...cast, x: NaN })).toBeNull();
    expect(ctPlanOf("ct_01", info(), CONE, { ...cast, ms: Infinity })).toBeNull();
    expect(ctPlanOf("ct_01", info(), CONE, { ...cast, ms: -1 })).toBeNull();
    expect(ctPlanOf("ct_01", info(), CONE, cast, { x: NaN, y: 1 })).toMatchObject({
      x: 300,
      y: 400,
    });
    expect(
      ctPlanOf("ct_x", info(), { t: "blink", landR: 9 } as BossShape, cast, { x: NaN, y: 1 }),
    ).toBeNull();
  });

  it("chiêu mưa không đi đường này (mỗi vòng một `warn`): `ctPlanOf` trả null", () => {
    const rain: BossShape = { t: "rain", r: 55, count: 5, spreadPx: 240, gapMs: 900 };
    expect(ctPlanOf("ct_15", info(), rain, cast, { x: 1, y: 2 })).toBeNull();
  });

  it("tờ khai đoạn lặp mà hình chiêu không có giờ để lặp (hoặc ngược lại) bị loại, không kẹt phát mãi", () => {
    const lap = { pha: { lap: [2, 5] as [number, number] }, frames: 8 };
    expect(ctPlanOf("ct_01", info(lap), CONE, cast)).toBeNull(); // nón mà có đoạn lặp
    expect(ctPlanOf("ct_02", info(), POOL, cast, { x: 1, y: 1 })).toBeNull(); // vũng mà thiếu đoạn lặp
  });
});

describe("ctPlanOf: hình có đoạn lặp (vũng, giáp, hồi máu)", () => {
  const lapInfo = info({ pha: { lap: [2, 5] }, frames: 8 });

  it("vũng: hiện khi đòn nổ, kéo dài đúng `ttlMs`", () => {
    const p = ctPlanOf("ct_02", lapInfo, POOL, cast, { x: 1, y: 2 })!;
    expect([p.delayMs, p.durationMs, p.lap]).toEqual([1000, 5000, [2, 5]]);
  });

  it("giáp: kéo dài `ms` của chiêu và bám thân trùm", () => {
    const p = ctPlanOf(
      "ct_09",
      { ...lapInfo, bam: true },
      { t: "buff", dmgTakenMult: 0.6, ms: 4000 } as BossShape,
      cast,
    )!;
    expect([p.delayMs, p.durationMs, p.bam]).toEqual([1000, 4000, true]);
  });

  it("hồi máu: chạy NGAY lúc vận công (không chờ), suốt thời gian vận", () => {
    const p = ctPlanOf("ct_23", lapInfo, { t: "heal", pct: 10, interruptPct: 5 } as BossShape, {
      ...cast,
      ms: 3000,
    })!;
    expect([p.delayMs, p.durationMs]).toEqual([0, 3000]);
  });

  it("giờ lặp quá ngắn so với đoạn đầu + đoạn lặp + đoạn cuối thì kéo dài tới vừa đủ một vòng", () => {
    const p = ctPlanOf("ct_02", lapInfo, { ...POOL, ttlMs: 100 } as BossShape, cast, {
      x: 1,
      y: 1,
    })!;
    expect(p.durationMs).toBe(8 * CT_FRAME_MS);
  });
});

describe("tờ phụ lên / xuống cho chiêu có vật đứng (#3337)", () => {
  const D = Math.PI / 180;
  const LINE: BossShape = { t: "line", len: 480, w: 100 } as BossShape;

  it("ctHuong: gần trục dọc thì lên / xuống; ngang, đúng 45 độ, hướng hỏng, hình không xoay thì dùng tờ gốc", () => {
    const h = (do_: number) => ctHuong("line", do_ * D);
    expect([-90, -46, -134, 270].map(h)).toEqual(["len", "len", "len", "len"]);
    expect([90, 46, 134, -270].map(h)).toEqual(["xuong", "xuong", "xuong", "xuong"]);
    for (const g of [0, 180, 44, -44, 45, -45, 135, -135]) expect(h(g), `${g}`).toBeUndefined();
    expect(ctHuong("cone", -90 * D)).toBe("len");
    expect(ctHuong("ring", -90 * D)).toBeUndefined();
    expect(ctHuong("line", NaN)).toBeUndefined();
    expect(ctHuong("line", undefined)).toBeUndefined();
  });

  it("đánh thẳng lên / xuống: không xoay, không lật; đánh chếch: chỉ xoay phần lệch (tối đa 45 độ), sang trái thì lật ngang", () => {
    const p = (g: number) => {
      const a = g * D;
      const q = ctPlanOf("x", info(), LINE, { ...cast, angle: a }, undefined, ctHuong("line", a))!;
      return [Math.round(q.rotation / D) + 0, q.flipX]; // + 0: bỏ dấu của -0
    };
    expect(p(-90)).toEqual([0, false]);
    expect(p(90)).toEqual([0, false]);
    expect(p(270)).toEqual([0, false]);
    expect(p(-60)).toEqual([30, false]);
    expect(p(-120)).toEqual([-30, true]);
    expect(p(60)).toEqual([-30, false]);
    expect(p(120)).toEqual([30, true]);
    expect(p(180)).toEqual([180, false]); // ngang: tờ gốc, xoay như cũ
  });
});

describe("ctFrameAt: khung hiện theo thời gian", () => {
  const shot = ctPlanOf("ct_01", info(), CONE, cast)!; // chờ 1000, 6 khung x 80
  it("một lần: -1 trước giờ, khung 0..5 theo nhịp, -1 sau khi hết", () => {
    expect(ctFrameAt(shot, 0)).toBe(-1);
    expect(ctFrameAt(shot, 999)).toBe(-1);
    expect([1000, 1079, 1080, 1399, 1400, 1479].map((t) => ctFrameAt(shot, t))).toEqual([
      0, 0, 1, 4, 5, 5,
    ]);
    expect(ctFrameAt(shot, 1000 + 6 * CT_FRAME_MS)).toBe(-1);
    expect(ctFrameAt(shot, NaN)).toBe(-1);
  });

  const lapPlan: CtPlan = {
    ...shot,
    delayMs: 0,
    frames: 8,
    lap: [2, 5],
    durationMs: 1000,
  };
  const f = (t: number) => ctFrameAt(lapPlan, t);
  it("đoạn đầu một lần -> lặp 2..5 -> đoạn cuối 6, 7 vào đúng cuối -> hết", () => {
    expect([0, 80, 160, 240, 320, 400, 480].map(f)).toEqual([0, 1, 2, 3, 4, 5, 2]); // lặp lại từ khung 2
    expect([1000 - 160, 1000 - 81, 1000 - 80, 1000 - 1].map(f)).toEqual([6, 6, 7, 7]);
    expect(f(1000)).toBe(-1);
  });
  it("mọi lúc trong giờ đều ra khung hợp lệ", () => {
    for (let t = 0; t < 1000; t += 7) {
      const k = f(t);
      expect(k, `t=${t}`).toBeGreaterThanOrEqual(0);
      expect(k, `t=${t}`).toBeLessThan(8);
    }
  });
  it("tờ không có đoạn cuối (đoạn lặp tới khung cuối) thì lặp tới hết giờ", () => {
    const p: CtPlan = { ...lapPlan, frames: 6, lap: [2, 5] };
    expect([0, 160, 400, 480, 999].map((t) => ctFrameAt(p, t))).toEqual([0, 2, 5, 2, 4]);
    expect(ctFrameAt(p, 1000)).toBe(-1);
  });
});

describe("ctRainPlan: một vòng mưa", () => {
  it("phát một lần ở tâm vòng, sau `warnMs`, không xoay", () => {
    const p = ctRainPlan("ct_15", info({ w: 114, h: 114, frames: 8, neo: [57, 57] }), 7, 8, 900)!;
    expect([p.x, p.y, p.delayMs, p.rotation, p.durationMs, p.lap]).toEqual([
      7,
      8,
      900,
      0,
      8 * CT_FRAME_MS,
      null,
    ]);
    expect([p.originX, p.originY]).toEqual([0.5, 0.5]);
  });
  it("dữ liệu hỏng / tờ có đoạn lặp thì null", () => {
    const i = info();
    expect(ctRainPlan("ct_15", i, NaN, 1, 1)).toBeNull();
    expect(ctRainPlan("ct_15", i, 1, 1, -5)).toBeNull();
    expect(ctRainPlan("ct_15", info({ pha: { lap: [1, 2] } }), 1, 1, 1)).toBeNull();
  });
});

describe("142 tờ THẬT đối chiếu hình chiêu thật của trùm", () => {
  const rows = Object.entries(manifest.sheets).map(([id, s]) => {
    const ab = BOSS_BY_KIND[s.boss]?.abilities.find((a) => a.id === s.chieu);
    return { id, s, ab };
  });

  it("mỗi tờ trỏ tới một chiêu CÓ THẬT của một trùm có thật", () => {
    expect(rows).toHaveLength(148); // 142 tờ + 6 tờ lên / xuống
    expect(rows.filter((r) => !r.ab).map((r) => r.id)).toEqual([]);
  });

  it("đoạn lặp có đúng ở vũng / giáp / hồi máu, và không ở chỗ khác (khớp luật của kế hoạch)", () => {
    for (const { id, s, ab } of rows) {
      const lapShape = ["pool", "buff", "heal"].includes(ab!.shape.t);
      expect(Boolean(s.pha?.lap), `${id} (${ab!.shape.t})`).toBe(lapShape);
    }
  });

  it("mọi tờ (trừ mưa) ra kế hoạch hợp lệ khi có đủ dữ liệu; chiêu mưa ra kế hoạch một vòng", () => {
    for (const { id, s, ab } of rows) {
      const shape = ab!.shape;
      const c = { x: 100, y: 100, angle: 0.5, ms: ab!.telegraphMs };
      if (shape.t === "rain") {
        expect(ctRainPlan(id, s, 5, 5, ab!.telegraphMs), id).not.toBeNull();
        continue;
      }
      const p = ctPlanOf(id, s, shape, c, { x: 9, y: 9 });
      expect(p, `${id} (${shape.t})`).not.toBeNull();
      expect(p!.durationMs, id).toBeGreaterThan(0);
      // kiểm khung ở đầu / giữa / cuối giờ
      for (const t of [
        p!.delayMs,
        p!.delayMs + p!.durationMs / 2,
        p!.delayMs + p!.durationMs - 1,
      ]) {
        const k = ctFrameAt(p!, t);
        expect(k, `${id} t=${t}`).toBeGreaterThanOrEqual(0);
        expect(k, `${id} t=${t}`).toBeLessThan(s.frames);
      }
      expect(ctFrameAt(p!, p!.delayMs + p!.durationMs), id).toBe(-1);
    }
  });
});
