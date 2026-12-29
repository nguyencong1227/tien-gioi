// Mục 128: hình chạm vào thân đang thấy thì phải trúng, từ gốc mà hiệu ứng mọc ra, ở cả đánh quái lẫn thách đấu.
import { describe, expect, it } from "vitest";
import { MONSTER_BY_ID, SKILLS, attackOrigin, monsterBody } from "@tien-gioi/shared";
import { slash, swordQi } from "./combat";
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
