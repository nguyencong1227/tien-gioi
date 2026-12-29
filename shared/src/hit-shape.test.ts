import { describe, expect, it } from "vitest";
import { MONSTERS, SKILLS } from "./game";
import {
  attackOrigin,
  bodyInBeam,
  bodyInCircle,
  bodyInSector,
  headClear,
  monsterBody,
} from "./hit-shape";

const DIRS = Array.from({ length: 8 }, (_, i) => (i * Math.PI) / 4);
// nhỏ, vừa, trùm đầu cao
const KINDS = ["tho", "thiet_giap_hat", "van_kiem_oan_hon"].map((id) =>
  MONSTERS.find((m) => m.id === id)!,
);
const s = SKILLS.slash;
const P = { x: 500, y: 500 };

/** Đặt tâm quái trên tia `angle` sao cho mép hộp thân cách gốc đòn đúng `gap` px. */
function placed(kind: (typeof KINDS)[number], angle: number, gap: number) {
  const o = attackOrigin(P.x, P.y, angle);
  const at = (t: number) =>
    monsterBody(kind.id, o.x + Math.cos(angle) * t, o.y + Math.sin(angle) * t, kind.radius);
  let lo = 0,
    hi = 1000;
  for (let i = 0; i < 40; i++) {
    const t = (lo + hi) / 2;
    const b = at(t);
    const d = Math.hypot(Math.max(b.x0 - o.x, 0, o.x - b.x1), Math.max(b.y0 - o.y, 0, o.y - b.y1));
    if (d < gap) lo = t;
    else hi = t;
  }
  return { o, body: at(lo) };
}

describe("hình đánh trúng (mục 128)", () => {
  for (const kind of KINDS)
    it(`${kind.id}: tám hướng, mép hình vừa chạm thân thì trúng, hở ra thì trượt`, () => {
      for (const a of DIRS) {
        const near = placed(kind, a, s.range - 1);
        const far = placed(kind, a, s.range + 4);
        expect(bodyInSector(near.body, near.o.x, near.o.y, a, s.range, s.arc), `quạt ${a}`).toBe(
          true,
        );
        expect(bodyInSector(far.body, far.o.x, far.o.y, a, s.range, s.arc), `quạt xa ${a}`).toBe(
          false,
        );
        expect(bodyInBeam(near.body, near.o.x, near.o.y, a, s.range, 26), `luồng ${a}`).toBe(true);
        expect(bodyInBeam(far.body, far.o.x, far.o.y, a, s.range, 26), `luồng xa ${a}`).toBe(false);
      }
    });

  it("quái đứng phía dưới: lưỡi chạm đầu là trúng dù tâm đã ngoài tầm cũ", () => {
    const k = KINDS[2]!;
    const o = attackOrigin(P.x, P.y, Math.PI / 2);
    const y = P.y + s.range + k.radius + 10;
    expect(
      bodyInSector(monsterBody(k.id, P.x, y, k.radius), o.x, o.y, Math.PI / 2, s.range, s.arc),
    ).toBe(true);
  });

  it("hộp thân không nhỏ hơn vòng va chạm; loài lạ hay tên thuộc tính của Object chỉ lấy vòng va chạm", () => {
    for (const id of ["x", "constructor"])
      expect(monsterBody(id, 0, 0, 13)).toEqual({ x0: -13, x1: 13, y0: -13, y1: 13 });
    for (const m of MONSTERS) {
      const b = monsterBody(m.id, 0, 0, m.radius);
      expect(Math.min(b.x1, b.y1, -b.x0, -b.y0), m.id).toBeGreaterThanOrEqual(m.radius);
    }
  });

  it("mép thân nằm trong góc quạt thì trúng dù tâm ngoài góc", () => {
    const a = s.arc / 2 + 0.2;
    const body = monsterBody("x", 40 * Math.cos(a), 40 * Math.sin(a), 13);
    expect(bodyInSector(body, 0, 0, 0, s.range, s.arc)).toBe(true);
    const out = monsterBody("x", 40 * Math.cos(a + 0.6), 40 * Math.sin(a + 0.6), 13);
    expect(bodyInSector(out, 0, 0, 0, s.range, s.arc)).toBe(false);
  });

  it("luồng hẹp xuyên qua giữa thân to vẫn trúng; sau lưng thì trượt; vòng tròn chạm mép thì trúng", () => {
    const big = monsterBody("x", 100, 0, 40);
    expect(bodyInBeam(big, 0, 0, 0, 260, 2)).toBe(true);
    expect(bodyInSector(monsterBody("x", -40, 0, 13), 0, 0, 0, s.range, s.arc)).toBe(false);
    expect(bodyInCircle(monsterBody("x", 0, 0, 10), 0, -20, 10)).toBe(true);
    expect(bodyInCircle(monsterBody("x", 0, 0, 10), 0, -21, 10)).toBe(false);
  });

  it("gốc đòn: ngang / xuống cao 8 px, thẳng lên cao thêm headClear", () => {
    expect(attackOrigin(0, 0, 0)).toEqual({ x: 0, y: -8 });
    expect(attackOrigin(0, 0, -Math.PI / 2)).toEqual({ x: 0, y: -26 });
    expect(headClear(Number.NaN)).toBe(0);
  });
});
