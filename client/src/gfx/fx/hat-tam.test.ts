import { LEARNABLE_SKILLS, SKILLS, attackOrigin, type SkillDef } from "@tien-gioi/shared";
import { describe, expect, it } from "vitest";
import { CO_HUONG, planCastFx } from "./cast-fx";
import { getRecipe, hatVuon } from "./recipes";
import { planSlashEdges, planSwordBeam, type FxPoint } from "./skill-fx";

/** Bộ sinh số cố định: cùng kết quả ở mọi lần chạy. */
function nguon(seed: number) {
  let s = seed;
  return () => (s = (s * 48271) % 2147483647) / 2147483647;
}
const HUONG = [0, Math.PI / 2, Math.PI, -Math.PI / 2];
const LAN = 60;

/**
 * Phần hạt (0..1) lúc độ trong còn một nửa mà nằm ngoài vùng trúng: quá tầm hơn 4 px, hoặc lệch ngoài góc hơn 6 px (bỏ qua khi `arc` thiếu).
 * Bay như lõi `fx.ts`: thẳng theo hướng ngẫu nhiên (±20° quanh `angle` nếu có) cộng trọng lực.
 */
function ngoaiVung(plan: (g: number) => FxPoint[], range: number, arc?: number) {
  const rnd = nguon(12345);
  const chon = (r: { min: number; max: number }) => r.min + (r.max - r.min) * rnd();
  let n = 0;
  let tam = 0;
  let goc = 0;
  for (const g of HUONG) {
    const o = attackOrigin(0, 0, g);
    for (const p of plan(g)) {
      const h = getRecipe(p.recipe)!.particles!;
      const ro = (h.alpha.start - 0.5) / (h.alpha.start - h.alpha.end);
      for (let i = 0; i < LAN; i++) {
        const t = (chon(h.lifespan) / 1000) * ro;
        const v = chon(h.speed);
        const a =
          p.angle === undefined
            ? rnd() * Math.PI * 2
            : p.angle + ((rnd() * 40 - 20) * Math.PI) / 180;
        const x = p.x - o.x + Math.cos(a) * v * t;
        const y = p.y - o.y + Math.sin(a) * v * t + 0.5 * (h.gravityY ?? 0) * t * t;
        const d = Math.hypot(x, y);
        n++;
        if (d > range + 4) tam++;
        if (arc !== undefined) {
          const doc = x * Math.cos(g) + y * Math.sin(g);
          const ngang = Math.abs(y * Math.cos(g) - x * Math.sin(g));
          const lech = Math.atan2(ngang, doc) - arc / 2;
          if (lech > 0 && d * Math.sin(Math.min(lech, Math.PI / 2)) > 6) goc++;
        }
      }
    }
  }
  return { tam: tam / n, goc: goc / n };
}

describe("hạt của đòn đánh nằm trong vùng trúng thật (mục 128)", () => {
  const chieu = LEARNABLE_SKILLS.filter((d: SkillDef) => CO_HUONG.has(d.shape));

  it("mọi chiêu có hướng: tối đa 5 % hạt còn rõ văng quá tầm hoặc ra ngoài góc", () => {
    expect(chieu.length).toBeGreaterThan(50);
    for (const d of chieu) {
      const range = d.shape === "dash" ? (d.reach ?? d.range) : d.range;
      const quat = d.shape === "cone" || d.shape === "fan";
      const k = ngoaiVung(
        (angle) =>
          planCastFx({ skill: d, x: 0, y: 0, angle, range, mine: true, emitterBudget: 40 }),
        range,
        quat ? (d.arc ?? Math.PI / 2) : undefined,
      );
      expect(k.tam, `${d.id}: quá tầm`).toBeLessThanOrEqual(0.05);
      expect(k.goc, `${d.id}: ngoài góc`).toBeLessThanOrEqual(0.05);
    }
  });

  it("kiếm khí và chém thường cũng vậy", () => {
    const qi = ngoaiVung((g) => planSwordBeam(0, 0, g, 260, true, 0), 260);
    expect(qi.tam).toBeLessThanOrEqual(0.05);
    const { range, arc } = SKILLS.slash;
    const ch = ngoaiVung(
      (g) => {
        const o = attackOrigin(0, 0, g);
        return planSlashEdges(o.x, o.y, g, range, arc, true, 0);
      },
      range,
      arc,
    );
    expect(ch.tam).toBeLessThanOrEqual(0.05);
    expect(ch.goc).toBeLessThanOrEqual(0.05);
  });

  it("vẫn phủ ra xa: điểm phát xa nhất ở ít nhất 60 % tầm", () => {
    for (const d of chieu) {
      const range = d.shape === "dash" ? (d.reach ?? d.range) : d.range;
      const o = attackOrigin(0, 0, 0);
      const pts = planCastFx({
        skill: d,
        x: 0,
        y: 0,
        angle: 0,
        range,
        mine: true,
        emitterBudget: 40,
      });
      const xa = Math.max(...pts.map((p) => Math.hypot(p.x - o.x, p.y - o.y)));
      expect(xa / range, d.id).toBeGreaterThanOrEqual(0.6);
    }
  });

  it("mọi chiêu nón: các điểm phát cách nhau, không vón về hai mép", () => {
    const non = chieu.filter((d) => d.shape === "cone");
    expect(non.length).toBeGreaterThan(40);
    for (const d of non)
      for (const emitterBudget of [24, 40]) {
        const pts = planCastFx({
          skill: d,
          x: 0,
          y: 0,
          angle: 0,
          range: d.range,
          mine: true,
          emitterBudget,
        });
        for (let i = 0; i < pts.length; i++)
          for (let j = 0; j < i; j++)
            expect(
              Math.hypot(pts[i]!.x - pts[j]!.x, pts[i]!.y - pts[j]!.y),
              `${d.id} @${emitterBudget}: điểm ${j} và ${i}`,
            ).toBeGreaterThan(2);
      }
  });

  it("hatVuon: công thức lạ là 0, công thức chiêu là số dương hữu hạn", () => {
    expect(hatVuon("khong-co")).toBe(0);
    expect(hatVuon("sword-tip")).toBeGreaterThan(0);
    expect(hatVuon("sword-tip")).toBeLessThan(40);
  });
});
