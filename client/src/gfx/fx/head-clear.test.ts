// Nhìn lên thì gốc hiệu ứng nâng khỏi đầu (mục 106.4): 0 khi ngang / xuống, tăng LIÊN TỤC và đơn điệu tới mức tối đa khi thẳng lên, đối xứng trái / phải, đầu vào hỏng thì 0;
// planCastFx (hạt) và planHuCast (hình HU) chỉ nâng hình CÓ HƯỚNG (nón, đường, quạt, lao), không nâng vùng đặt đất / quanh người / vòng; vệt chém `fxSlash` ở WorldScene gọi cùng hàm.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import type { SkillDef } from "@tien-gioi/shared";
import { describe, expect, it } from "vitest";
import { ATTACK_LIFT, attackOrigin } from "@tien-gioi/shared";
import { dapPlanOf, flashPlanOf } from "./aura";
import { CAST_Y_OFFSET, planCastFx } from "./cast-fx";
import { HEAD_CLEAR_FROM, HEAD_CLEAR_FULL, HEAD_CLEAR_MAX, headClear } from "./head-clear";
import { planHuCast, type HuCastInput } from "./hu-fx";

const UP = -Math.PI / 2;

describe("headClear", () => {
  it("0 khi nhìn ngang, xuống, chéo xuống và hơi chếch lên dưới ngưỡng; tối đa khi thẳng lên", () => {
    for (const a of [0, Math.PI, Math.PI / 2, Math.PI / 4, (3 * Math.PI) / 4, -0.2, -Math.PI + 0.2])
      expect(headClear(a), String(a)).toBe(0);
    expect(headClear(UP)).toBe(HEAD_CLEAR_MAX);
    expect(HEAD_CLEAR_MAX).toBeGreaterThan(0);
  });

  it("đối xứng trái / phải (chéo lên trái = chéo lên phải) và 3π/2 coi như thẳng lên", () => {
    for (const d of [0.2, 0.6, 1.0, 1.4])
      expect(headClear(UP + d)).toBeCloseTo(headClear(UP - d), 10);
    expect(headClear((3 * Math.PI) / 2)).toBeCloseTo(HEAD_CLEAR_MAX, 10);
  });

  it("LIÊN TỤC và đơn điệu: quay từ ngang lên thẳng đứng thì độ nâng chỉ tăng, bước nhỏ không nhảy quá 1 px", () => {
    let truoc = 0;
    for (let k = 0; k <= 900; k++) {
      const a = -(k / 900) * (Math.PI / 2); // ngang -> thẳng lên
      const h = headClear(a);
      expect(h, `k=${k}`).toBeGreaterThanOrEqual(truoc - 1e-9);
      expect(h - truoc, `k=${k}`).toBeLessThan(1);
      truoc = h;
    }
    expect(truoc).toBe(HEAD_CLEAR_MAX);
  });

  it("ngưỡng: `up` = HEAD_CLEAR_FROM thì 0, `up` = HEAD_CLEAR_FULL trở lên thì đủ", () => {
    expect(headClear(-Math.asin(HEAD_CLEAR_FROM))).toBe(0);
    expect(headClear(-Math.asin(HEAD_CLEAR_FULL))).toBeCloseTo(HEAD_CLEAR_MAX, 10);
    expect(headClear(-Math.asin(0.95))).toBe(HEAD_CLEAR_MAX);
  });

  it("đầu vào không hữu hạn thì 0", () => {
    for (const a of [NaN, Infinity, -Infinity]) expect(headClear(a)).toBe(0);
  });
});

const sk = (over: Partial<SkillDef>): SkillDef =>
  ({
    id: "t",
    name: "t",
    element: "kim",
    fx: "cone",
    range: 100,
    reach: 0,
    ...over,
  }) as SkillDef;
const goc = (def: SkillDef, angle: number) =>
  planCastFx({ skill: def, x: 300, y: 400, angle, range: 120, mine: true, emitterBudget: 40 });
/** Gốc hạt của hình có hướng khi không nhìn lên. */
const GOC = 400 - ATTACK_LIFT;

describe("planCastFx: nhìn lên nâng gốc hạt của hình có hướng", () => {
  it("nón: điểm giữa trước mặt nhìn thẳng lên = gốc đã nâng HEAD_CLEAR_MAX trừ 0,7 tầm; nhìn xuống / ngang giữ gốc cũ (không nâng)", () => {
    const def = sk({ shape: "cone", arc: Math.PI / 2 });
    expect(goc(def, UP)[0]!.y).toBeCloseTo(GOC - HEAD_CLEAR_MAX - 0.7 * 120, 6);
    expect(goc(def, Math.PI / 2)[0]!.y).toBeCloseTo(GOC + 0.7 * 120, 6);
    expect(goc(def, 0)[0]!.y).toBeCloseTo(GOC, 6);
  });

  it("đường: điểm đầu (tầm 120, 2 điểm) nhìn thẳng lên nâng HEAD_CLEAR_MAX; nhìn xuống không", () => {
    const def = sk({ shape: "line" });
    expect(goc(def, UP)[0]!.y).toBeCloseTo(GOC - HEAD_CLEAR_MAX - 60, 6);
    expect(goc(def, Math.PI / 2)[0]!.y).toBeCloseTo(GOC + 60, 6);
  });

  it("quạt: tia giữa nhìn thẳng lên nâng HEAD_CLEAR_MAX (0,9 tầm)", () => {
    const def = sk({ shape: "fan", arc: Math.PI / 2, count: 3 });
    const ys = goc(def, UP).map((p) => p.y);
    expect(Math.min(...ys)).toBeLessThan(
      GOC - HEAD_CLEAR_MAX - 0.9 * 120 * Math.cos(Math.PI / 4) - 1,
    );
    const giua = goc(def, UP).find(
      (p) => Math.abs(p.y - (GOC - HEAD_CLEAR_MAX - 0.9 * 120)) < 1e-6,
    );
    expect(giua).toBeDefined();
  });

  it("lao: điểm đầu (8 điểm, tầm 120) nhìn thẳng lên nâng HEAD_CLEAR_MAX", () => {
    const def = sk({ shape: "dash" });
    expect(goc(def, UP)[0]!.y).toBeCloseTo(GOC - HEAD_CLEAR_MAX - 120 / 8, 6);
  });

  it("`self`, vùng đặt đất và vòng (`nova`) KHÔNG nâng dù nhìn lên", () => {
    expect(goc(sk({ shape: "self" }), UP)[0]!.y).toBe(400 + CAST_Y_OFFSET);
    // ground: ĐÚNG tâm vùng máy chủ xét (cách người dùng `reach` theo hướng), không nâng (mục 128)
    expect(goc(sk({ shape: "ground", reach: 60 }), UP)[0]!.y).toBeCloseTo(400 - 60, 6);
    const nova = goc(sk({ shape: "nova" }), UP).map((p) => p.y);
    expect(nova.reduce((a, b) => a + b, 0) / nova.length).toBeCloseTo(400 + CAST_Y_OFFSET, 6);
  });
});

const info = {
  ma: "HU-x",
  w: 200,
  h: 100,
  frames: 8,
  shape: "cone",
  element: "kim",
  neo: [10, 50] as [number, number],
};
const hu = (shape: string, angle: number): ReturnType<typeof planHuCast> =>
  planHuCast({
    info: { ...info, shape },
    shape,
    x: 100,
    y: 200,
    angle,
    range: 190,
    reach: 60,
    half: false,
  } as HuCastInput);

describe("planHuCast: nhìn lên nâng gốc hình HU có hướng", () => {
  it("nón / đường / quạt / lao thẳng lên: neo cao hơn bản nhìn ngang đúng HEAD_CLEAR_MAX", () => {
    for (const shape of ["cone", "line", "fan", "dash"]) {
      const len = hu(shape, UP)!;
      const ngang = hu(shape, 0)!;
      expect(ngang.y, shape).toBe(200 - ATTACK_LIFT);
      expect(len.y, shape).toBe(200 - ATTACK_LIFT - HEAD_CLEAR_MAX);
      expect(len.x, shape).toBe(100);
    }
  });

  it("vùng đặt đất (`ground`) và quanh người (`self`) không nâng; ground vẫn cách người dùng `reach` theo hướng", () => {
    const g = hu("ground", UP)!;
    expect(g.y).toBeCloseTo(200 + Math.sin(UP) * 60, 6);
    expect(hu("self", UP)!.y).toBe(200);
  });

  it("chéo lên nâng một phần (giữa 0 và tối đa)", () => {
    const y = hu("cone", -Math.PI / 3)!.y;
    expect(y).toBeLessThan(200 - ATTACK_LIFT);
    expect(y).toBeGreaterThan(200 - ATTACK_LIFT - HEAD_CLEAR_MAX - 1e-9);
  });
});

describe("mục 128: client vẽ từ ĐÚNG gốc máy chủ xét trúng", () => {
  it("tám hướng: neo hình HU và gốc hạt của mọi hình có hướng = `attackOrigin`", () => {
    for (let k = 0; k < 8; k++) {
      const a = (k * Math.PI) / 4;
      const o = attackOrigin(100, 200, a);
      for (const shape of ["cone", "line", "fan", "dash"]) {
        const p = hu(shape, a)!;
        expect([p.x, p.y], `${shape} ${k}`).toEqual([o.x, o.y]);
      }
      const hat = goc(sk({ shape: "line" }), a);
      const cuoi = hat[hat.length - 1]!;
      const g = attackOrigin(300, 400, a);
      expect(Math.hypot(cuoi.x - g.x, cuoi.y - g.y), `hạt ${k}`).toBeCloseTo(120, 6);
    }
  });
});

describe("mục 128: chớp và vòng đáp đòn nằm trên đúng đường đánh", () => {
  it("tám hướng: hình có hướng đo từ `attackOrigin` ra 0,58 tầm; đặt đất thì đúng tâm vùng", () => {
    for (let k = 0; k < 8; k++) {
      const a = (k * Math.PI) / 4;
      const o = attackOrigin(100, 200, a);
      const non = { shape: "cone", arc: 1.2 } as const;
      const dat = { shape: "ground", reach: 60 } as const;
      for (const p of [flashPlanOf(non, 100, 200, a, 100, 1)!, dapPlanOf(non, 100, 200, a, 100)!]) {
        expect(p.x, `x ${k}`).toBeCloseTo(o.x + Math.cos(a) * 58, 6);
        expect(p.y, `y ${k}`).toBeCloseTo(o.y + Math.sin(a) * 58, 6);
      }
      for (const p of [flashPlanOf(dat, 100, 200, a, 130, 1)!, dapPlanOf(dat, 100, 200, a, 130)!]) {
        expect(p.x, `đất x ${k}`).toBeCloseTo(100 + Math.cos(a) * 60, 6);
        expect(p.y, `đất y ${k}`).toBeCloseTo(200 + Math.sin(a) * 60, 6);
      }
    }
  });
});

describe("canh nối: vệt chém ở WorldScene", () => {
  it("`fxSlash` và `fxSword` mọc từ `attackOrigin` (cùng gốc với máy chủ), mũi kiếm khí dừng đúng tầm", () => {
    const here = path.dirname(fileURLToPath(import.meta.url));
    const scene = fs.readFileSync(path.join(here, "../../scenes/WorldScene.ts"), "utf8");
    const than = (ten: string) => {
      const i = scene.indexOf(`private ${ten}(`);
      expect(i, ten).toBeGreaterThan(0);
      return scene.slice(i, scene.indexOf("\n  }\n", i));
    };
    const chem = than("fxSlash");
    expect(chem).toContain("const goc = attackOrigin(x, y, angle);");
    expect(chem).toContain("this.drawSlash(goc.x, goc.y, y, angle, range, arc, scale, color);");
    expect(than("drawSlash")).toContain("g.setPosition(x, y)");
    expect(chem).toMatch(/planSlashEdges\(\s*goc\.x,\s*goc\.y,/);
    const khi = than("fxSword");
    expect(khi).toContain("const goc = attackOrigin(x, y, angle);");
    expect(khi).toContain("s.setPosition(goc.x, goc.y)");
    expect(khi).toMatch(/x0: goc\.x,\s*y0: goc\.y,/);
    expect(khi.match(/Math\.max\(0, range - QI_HALF_LEN\)/g)).toHaveLength(2);
  });
});
