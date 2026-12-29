// Mục 128: hình chạm vào thân đang thấy thì phải trúng, từ gốc mà hiệu ứng mọc ra, ở cả đánh quái lẫn thách đấu.
import { describe, expect, it } from "vitest";
import {
  MONSTER_BY_ID,
  SKILL_BY_ID,
  SKILLS,
  attackOrigin,
  monsterBody,
  type SkillDef,
} from "@tien-gioi/shared";
import { slash, swordQi } from "./combat";
import { cast, shapeHits } from "./cast";
import { addMonster, addPlayer, makeWorld } from "./test-helpers";
import type { PlayerCtrl } from "../world";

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

// Lát 5 (mục 128): quét TÁM hướng × BA cỡ quái cho MỌI dạng chiêu học được (thoi / dòng / quạt / mặt đất), qua máy chủ thật (`cast`),
// xác nhận hình chạm vào thân đang thấy thì quái mất máu, hình KHÔNG vươn tới thì KHÔNG mất máu (tìm chỗ "hình chạm mà không trúng" hay ngược lại).
const FORMS = [
  "hoa_van_kiem", // cone: range 90, arc 2,2 rad
  "huyen_bang_chi", // line: range 200, width 20
  "lac_tuyet_phan_phi", // fan: 5 tia, arc 1,57, range 200, width 14
  "cuu_cung_khon_sat", // ground: reach 140, bán kính 110
] as const;
/** Ba cỡ quái: nhỏ / vừa / to (bán kính 10 / 22 / 34). */
const SIZES = ["tho", "thiet_giap_hat", "van_kiem_oan_hon"] as const;

/** Người chơi Hóa Thần tầng 0 (đủ bốn ô), đầy linh lực, đứng ngoài trấn — như `cast.test.ts`. */
function setup() {
  const t = makeWorld();
  const a = addPlayer(t.w, "a", 4, 0);
  a.p.mp = a.p.maxMp;
  return { ...t, ...a };
}
function equip(c: PlayerCtrl, slot: 2 | 3 | 4 | 5, id: string, level = 1) {
  c.skills.learned[id] = level;
  c.skills.slots[slot - 2] = id;
}
const dmgOf = (t: ReturnType<typeof setup>, id: string) =>
  t.dmgs.filter((d) => d.target === id).map((d) => d.amount);

/**
 * Hai điểm mẫu theo hướng `dir` kể từ người đánh: `inside` nằm RÕ trong hình (nên phải trúng mọi cỡ), `outside` RÕ ngoài tầm (nên phải trượt mọi cỡ).
 * `ground` đặt tại tâm vòng (cách `reach`); các hình còn lại `inside` ở nửa tầm dọc trục, `outside` xa hơn tầm + bán kính lớn nhất.
 */
function anchors(def: SkillDef, px: number, py: number, dir: number, r: number) {
  if (def.shape === "ground") {
    const cx = px + Math.cos(dir) * (def.reach ?? 0);
    const cy = py + Math.sin(dir) * (def.reach ?? 0);
    const far = (def.reach ?? 0) + def.range + r + 200;
    return {
      inside: { x: cx, y: cy },
      outside: { x: px + Math.cos(dir) * far, y: py + Math.sin(dir) * far },
    };
  }
  const inside = {
    x: px + Math.cos(dir) * (def.range * 0.5),
    y: py + Math.sin(dir) * (def.range * 0.5),
  };
  const far = def.range + r + 200;
  return { inside, outside: { x: px + Math.cos(dir) * far, y: py + Math.sin(dir) * far } };
}

describe(" chiêu học được (cast): tám hướng × ba cỡ, hình chạm thì trúng", () => {
  for (const id of FORMS) {
    it(`${id}: mọi hướng × mọi cỡ — trong hình mất máu, ngoài tầm không`, () => {
      const def = SKILL_BY_ID[id]!;
      for (const dir of DIRS) {
        for (const size of SIZES) {
          const r = MONSTER_BY_ID[size]!.radius;
          const t = setup();
          equip(t.c, 2, id);
          const a = anchors(def, t.p.x, t.p.y, dir, r);
          const hit = addMonster(t.w, size, a.inside.x, a.inside.y);
          hit.m.hp = 1_000_000; // khỏi chết vì quạt 5 tia, giữ để đo đúng một lượt
          const miss = addMonster(t.w, size, a.outside.x, a.outside.y);
          miss.m.hp = 1_000_000;
          cast(t.w, "a", { slot: 2, angle: dir }); // dir đã là bội của π/4 nên quantAngle không lệch
          const tag = `${size} @ ${Math.round((dir * 180) / Math.PI)}°`;
          // hình học thuần: thân trong hình thì shapeHits > 0, ngoài tầm thì 0
          expect(
            shapeHits(def, t.p.x, t.p.y, dir, hit.m.x, hit.m.y, r),
            `${id} trong ${tag}`,
          ).toBeGreaterThan(0);
          expect(
            shapeHits(def, t.p.x, t.p.y, dir, miss.m.x, miss.m.y, r),
            `${id} ngoài ${tag}`,
          ).toBe(0);
          // đòn thật: hình chạm thì quái mất máu, hình không tới thì KHÔNG (không "hình chạm mà không trúng" hay ngược lại)
          expect(dmgOf(t, hit.id).length, `${id} trong ${tag} phải trúng`).toBeGreaterThan(0);
          expect(dmgOf(t, miss.id), `${id} ngoài ${tag} phải trượt`).toEqual([]);
        }
      }
    });
  }
});
