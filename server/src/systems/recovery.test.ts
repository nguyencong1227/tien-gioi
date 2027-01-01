// Mục 130: từ Luyện Khí tầng 5, trong trấn / đả tọa hồi chậm và chỉ sau một lúc không giao chiến.
import { describe, expect, it } from "vitest";
import { SLOW_RECOVERY } from "@tien-gioi/shared";
import { gainExp, tickRecovery } from "./progression";
import { addPlayer, makeWorld } from "./test-helpers";

/** Hồi trong 5 giây (100 tick) khi còn 1 khí huyết, 0 linh lực; trả tỉ lệ hồi trung bình mỗi giây. */
function perSecond(o: {
  tier: number;
  realm?: number;
  meditating?: boolean;
  town?: boolean;
  sinceHit?: number;
  sinceDealt?: number;
}) {
  const t = makeWorld();
  const { p, c } = addPlayer(t.w, "a", o.realm ?? 1, o.tier);
  const town = t.w.map.townPx;
  if (o.town) {
    p.x = town.x;
    p.y = town.y;
  }
  expect(t.w.map.inTown(p.x, p.y)).toBe(o.town === true);
  p.meditating = o.meditating === true;
  p.hp = 1;
  p.mp = 0;
  t.w.now = 1_000_000;
  c.lastHitAt = o.sinceHit === undefined ? 0 : t.w.now - o.sinceHit;
  c.lastDealtAt = o.sinceDealt === undefined ? undefined : t.w.now - o.sinceDealt;
  c.frac.expAt = Infinity;
  for (let i = 0; i < 100; i++) tickRecovery(t.w, "a", p, c, 0.05);
  return { hp: (p.hp - 1) / p.maxHp / 5, mp: p.mp / p.maxMp / 5, t, p, c };
}
const gan = (v: number, pct: number) => expect(Math.abs(v - pct)).toBeLessThan(0.003);

describe("hồi phục chậm từ Luyện Khí tầng 5 (mục 130)", () => {
  it("dưới tầng 5: giữ tốc độ và điều kiện cũ (trấn 8 %, đả tọa 6 / 10 % ngay cả khi vừa giao chiến)", () => {
    gan(perSecond({ tier: 3, town: true, sinceDealt: 0 }).hp, 0.08);
    const m = perSecond({ tier: 3, meditating: true, sinceHit: 0 });
    gan(m.hp, 0.06);
    gan(m.mp, 0.1);
  });

  it("từ tầng 5 trong trấn: 2 %, chỉ sau 10 giây không đánh VÀ không bị đánh", () => {
    gan(perSecond({ tier: 4, town: true }).hp, SLOW_RECOVERY.townHpPct);
    for (const k of ["sinceHit", "sinceDealt"] as const) {
      expect(perSecond({ tier: 4, town: true, [k]: 8_000 }).hp, k).toBe(0);
      gan(perSecond({ tier: 4, town: true, [k]: 10_100 }).hp, 0.02);
    }
  });

  it("từ tầng 5 đả tọa: 5 % khí huyết, 5 % linh lực, chỉ sau 8 giây", () => {
    const ok = perSecond({ tier: 4, meditating: true, sinceDealt: 8_100 });
    gan(ok.hp, 0.05);
    gan(ok.mp, 0.05);
    const cho = perSecond({ tier: 4, meditating: true, sinceDealt: 5_000 });
    expect(cho.hp).toBe(0);
    gan(cho.mp, 0.01); // linh lực hồi nền như khi đứng, không hồi nhanh
    gan(perSecond({ tier: 0, realm: 2, meditating: true }).hp, 0.05);
  });

  it("ngoài trấn không đả tọa: giữ nguyên 1 % sau 5 giây", () => {
    gan(perSecond({ tier: 8, sinceHit: 6_000, sinceDealt: 0 }).hp, 0.01);
    expect(perSecond({ tier: 8, sinceHit: 4_000 }).hp).toBe(0);
  });

  it("báo riêng thời gian chờ: một lần khi bắt đầu bị chặn, gửi 0 khi rời trấn; không chặn thì không gửi", () => {
    const r = perSecond({ tier: 4, town: true, sinceHit: 1_000 });
    expect(r.t.recoveries).toEqual([{ sid: "a", msg: { waitMs: 9_000 } }]);
    r.p.x += 100_000;
    tickRecovery(r.t.w, "a", r.p, r.c, 0.05);
    expect(r.t.recoveries.at(-1)!.msg).toEqual({ waitMs: 0 });
    expect(r.t.recoveries).toHaveLength(2);
    expect(perSecond({ tier: 4, town: true }).t.recoveries).toEqual([]);
    expect(perSecond({ tier: 3, town: true, sinceHit: 0 }).t.recoveries).toEqual([]);
  });

  it("đang chờ ở trấn rồi đả tọa (mốc chờ ngắn hơn) thì gửi lại thời gian chờ mới", () => {
    const r = perSecond({ tier: 4, town: true, sinceHit: 1_000 });
    r.p.meditating = true;
    tickRecovery(r.t.w, "a", r.p, r.c, 0.05);
    expect(r.t.recoveries.map((x) => x.msg)).toEqual([{ waitMs: 9_000 }, { waitMs: 7_000 }]);
  });

  it("trong trấn, đầy máu chỉ thiếu linh lực: đứng thì không báo chờ, đả tọa thì báo", () => {
    const r = perSecond({ tier: 4, town: true });
    r.p.hp = r.p.maxHp;
    r.p.mp = 0;
    r.c.lastHitAt = r.t.w.now;
    tickRecovery(r.t.w, "a", r.p, r.c, 0.05);
    expect(r.t.recoveries).toEqual([]);
    r.p.meditating = true;
    tickRecovery(r.t.w, "a", r.p, r.c, 0.05);
    expect(r.t.recoveries.map((x) => x.msg)).toEqual([{ waitMs: 8_000 }]);
  });

  it("vừa lên tầng 5 thì báo một câu", () => {
    const t = makeWorld();
    const { p } = addPlayer(t.w, "a", 1, 3);
    gainExp(t.w, "a", p, p.expMax);
    expect(p.tier).toBe(4);
    expect(t.toasts.filter((x) => x.msg.text.includes("hồi phục chậm"))).toHaveLength(1);
  });
});
