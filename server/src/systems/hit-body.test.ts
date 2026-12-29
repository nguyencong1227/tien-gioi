// Mục 128: hình chạm vào thân đang thấy thì phải trúng, từ gốc mà hiệu ứng mọc ra, ở cả đánh quái lẫn thách đấu.
import { describe, expect, it } from "vitest";
import { MONSTER_BY_ID, SKILLS, attackOrigin, monsterBody } from "@tien-gioi/shared";
import { shapeHits } from "./cast";
import { slash, swordQi } from "./combat";
import { PBOLT_DRAW_LIFT, PBOLT_RADIUS, planBolt } from "./pbolt";
import { addMonster, addPlayer, makeWorld } from "./test-helpers";

const DIRS = Array.from({ length: 8 }, (_, i) => (i * Math.PI) / 4);

/** Đặt một quái sao cho mép hộp thân cách gốc đòn `gap` px theo hướng `a`, tung đòn, trả true nếu quái mất máu. */
function struck(kind: string, a: number, gap: number, kieu: "slash" | "sword") {
  const { w } = makeWorld();
  const { p } = addPlayer(w, "s1", 3, 1);
  const r = MONSTER_BY_ID[kind]!.radius;
  const o = attackOrigin(p.x, p.y, a);
  const at = (t: number) => ({ x: o.x + Math.cos(a) * t, y: o.y + Math.sin(a) * t });
  let lo = 0;
  let hi = 1000;
  for (let i = 0; i < 40; i++) {
    const t = (lo + hi) / 2;
    const b = monsterBody(kind, at(t).x, at(t).y, r);
    const d = Math.hypot(Math.max(b.x0 - o.x, 0, o.x - b.x1), Math.max(b.y0 - o.y, 0, o.y - b.y1));
    if (d < gap) lo = t;
    else hi = t;
  }
  const { m } = addMonster(w, kind, at(lo).x, at(lo).y);
  (kieu === "slash" ? slash : swordQi)(w, "s1", a);
  return m.hp < m.maxHp;
}

describe("đánh thường và Kiếm khí xét theo thân quái", () => {
  for (const kind of ["tho", "thiet_giap_hat", "van_kiem_oan_hon"])
    it(`${kind}: tám hướng, chạm mép thân thì trúng, hở ra thì trượt`, () => {
      for (const a of DIRS) {
        for (const [kieu, range] of [
          ["slash", SKILLS.slash.range],
          ["sword", SKILLS.sword.range],
        ] as const) {
          expect(struck(kind, a, range - 1, kieu), `${kieu} ${a}`).toBe(true);
          expect(struck(kind, a, range + 4, kieu), `${kieu} xa ${a}`).toBe(false);
        }
      }
    });

  it("quái đứng sát chân thì trúng dù đánh quay lưng", () => {
    const { w } = makeWorld();
    const { p } = addPlayer(w, "s1", 3, 1);
    const { m } = addMonster(w, "tho", p.x + 9, p.y);
    slash(w, "s1", Math.PI);
    expect(m.hp).toBeLessThan(m.maxHp);
    expect(MONSTER_BY_ID.tho!.radius).toBeGreaterThanOrEqual(9);
  });
});

describe("chiêu tức thời xét thân (cast.shapeHits)", () => {
  const ground = { shape: "ground" as const, range: 40, reach: 100 };
  const cone = { shape: "cone" as const, range: 90, arc: 1 };
  const fan = { shape: "fan" as const, range: 100, width: 10, count: 2, arc: 1.2 };
  const at = (def: Parameters<typeof shapeHits>[0], x: number, y: number, angle = 0) =>
    shapeHits(def, 0, 0, angle, monsterBody("van_kiem_oan_hon", x, y, 34), x, y, 34);

  it("vùng đặt đất chạm đỉnh đầu trùm là trúng dù tâm ngoài vòng va chạm", () => {
    // đầu cao 59 px trên tâm: tâm ở y = 98 thì đỉnh đầu chạm mép vùng (tâm (100, 0), bán kính 40)
    expect(at(ground, 100, 98)).toBe(1);
    expect(at(ground, 100, 101)).toBe(0);
  });

  it("nón chạm mép thân ngoài tầm vòng va chạm cũ", () => {
    expect(at(cone, 136, -8)).toBe(1);
    expect(at(cone, 142, -8)).toBe(0);
  });

  it("quạt: thân lọt khe giữa hai tia vẫn ăn đúng MỘT tia", () => {
    expect(shapeHits(fan, 0, 0, 0, monsterBody("x", 90, -8, 13), 90, -8, 13)).toBe(1);
    expect(shapeHits(fan, 0, 0, 0, monsterBody("x", -90, -8, 13), -90, -8, 13)).toBe(0);
  });
});

describe("đạn bay xét theo thân (planBolt)", () => {
  const trung = (kind: string, a: number, lech: number) => {
    const r = MONSTER_BY_ID[kind]!.radius;
    // quái cách người bắn 250 px theo hướng a, đường bay lệch ngang `lech` px khỏi tâm thân VẼ (tâm hộp dời xuống `PBOLT_DRAW_LIFT`)
    const b0 = monsterBody(kind, 0, 0, r);
    const mx = Math.cos(a) * 250;
    const my = Math.sin(a) * 250;
    const cy = my + (b0.y0 + b0.y1) / 2 + PBOLT_DRAW_LIFT;
    const x = -Math.sin(a) * lech;
    const y = Math.cos(a) * lech + (cy - my);
    const plan = planBolt({
      x: mx - Math.cos(a) * 250 + x,
      y: my - Math.sin(a) * 250 + y,
      angle: a,
      speed: 500,
      range: 500,
      pierce: 0,
      bounce: 0,
      targets: [{ id: "m", x: mx, y: my, r, body: monsterBody(kind, mx, my, r) }],
      blocked: () => false,
    });
    return plan.hits.length === 1;
  };

  for (const kind of ["tho", "thiet_giap_hat", "van_kiem_oan_hon"])
    it(`${kind}: tám hướng, hình đạn sượt mép thân thì trúng, hở xa thì trượt`, () => {
      const b = monsterBody(kind, 0, 0, MONSTER_BY_ID[kind]!.radius);
      // nửa bề ngang NHỎ nhất của hộp: mọi hướng bay đều phải chạm ở độ lệch này
      const sat = Math.min(b.x1 - b.x0, b.y1 - b.y0) / 2 + PBOLT_RADIUS - 1;
      const xa = Math.hypot(b.x1 - b.x0, b.y1 - b.y0) / 2 + PBOLT_RADIUS * 2 + 20;
      for (const a of DIRS)
        for (const s of [1, -1]) {
          expect(trung(kind, a, s * sat), `${a} ${s}`).toBe(true);
          expect(trung(kind, a, s * xa), `xa ${a} ${s}`).toBe(false);
        }
    });
});
