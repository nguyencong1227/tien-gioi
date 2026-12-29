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

/** Đặt quái sao cho điểm GẦN gốc đòn nhất của thân nằm trên tia `angle`, cách gốc `gap` px. */
function placed(kind: (typeof KINDS)[number], angle: number, gap: number) {
  const o = attackOrigin(P.x, P.y, angle);
  const probe = monsterBody(kind.id, 0, 0, kind.radius);
  const ux = Math.cos(angle),
    uy = Math.sin(angle);
  let lo = 0,
    hi = 1000;
  for (let i = 0; i < 40; i++) {
    const t = (lo + hi) / 2;
    const cx = o.x + ux * t,
      cy = o.y + uy * t;
    const ny = Math.max(cy + probe.top, Math.min(cy, o.y));
    if (Math.hypot(cx - o.x, ny - o.y) - kind.radius < gap) lo = t;
    else hi = t;
  }
  const body = monsterBody(kind.id, o.x + ux * lo, o.y + uy * lo, kind.radius);
  return { o, body };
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
    const body = monsterBody(k.id, P.x, y, k.radius);
    expect(y - P.y).toBeGreaterThan(s.range + k.radius);
    expect(bodyInSector(body, o.x, o.y, Math.PI / 2, s.range, s.arc)).toBe(true);
  });

  it("mép thân nằm trong góc quạt thì trúng dù tâm ngoài góc", () => {
    const a = s.arc / 2 + 0.2;
    const body = monsterBody("x", 40 * Math.cos(a), 40 * Math.sin(a), 13);
    expect(bodyInSector(body, 0, 0, 0, s.range, s.arc)).toBe(true);
    const out = monsterBody("x", 40 * Math.cos(a + 0.5), 40 * Math.sin(a + 0.5), 13);
    expect(bodyInSector(out, 0, 0, 0, s.range, s.arc)).toBe(false);
  });

  it("sau lưng thì trượt; vòng tròn chạm đỉnh đầu thì trúng", () => {
    expect(bodyInSector(monsterBody("x", -40, 0, 13), 0, 0, 0, s.range, s.arc)).toBe(false);
    const head = monsterBody("van_kiem_oan_hon", 0, 200, 34);
    expect(bodyInCircle(head, 0, 200 - 59 - 9, 10)).toBe(true);
    expect(bodyInCircle(head, 0, 200 - 59 - 12, 10)).toBe(false);
  });

  it("gốc đòn: ngang / xuống cao 8 px, thẳng lên cao thêm headClear", () => {
    expect(attackOrigin(0, 0, 0)).toEqual({ x: 0, y: -8 });
    expect(attackOrigin(0, 0, -Math.PI / 2)).toEqual({ x: 0, y: -26 });
    expect(headClear(Number.NaN)).toBe(0);
  });
});
