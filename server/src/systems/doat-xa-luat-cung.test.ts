// Đoạt xá X5 (#3409, `docs/THIET_KE_THO_NGUYEN.md` mục 6 luật cứng + 6.1 ràng buộc 1):
// test bảo vệ LUẬT CỨNG — Thần thức / Đạo tâm KHÔNG đổi sát thương thách đấu (PK), chặn đường / quái;
// cờ DOAT_XA off thì hành vi y như cũ (combat KHÔNG bao giờ đọc chỉ số, kể cả người mang sẵn phần cộng trong hồ sơ).
// Test-only: KHÔNG đụng mã game. ĐỘT BIẾN — thêm chỉ số thức hải vào `duelHit` / `damagePlayer` / `statsFor` thì ca tương ứng ĐỎ.

import { afterEach, describe, expect, it, vi } from "vitest";
import type { World } from "../world";
import { DEFAULT_MAP, DUEL_COUNTDOWN_MS } from "@tien-gioi/shared";
import { Hub } from "../hub";
import { hurtPlayer } from "./combat";
import { duelAnswer, duelChallenge, duelHit, tickDuels } from "./duel";
import { thanThucOf } from "./than-thuc";
import { addPlayer, makeWorld } from "./test-helpers";

const A = "Alpha";
const B = "Bravo";

afterEach(() => vi.restoreAllMocks());

/** Bật cờ DOAT_XA, cho `sid` phần cộng cao trong hồ sơ (như đã tích luỹ qua nhiều ngày); trả PlayerCtrl. */
function giveStats(w: World, sid: string, gain: { thanThuc?: number; daoTam?: number }) {
  w.kyNgo = { events: [], random: () => 0, stats: true };
  const c = w.ctrl.get(sid)!;
  const s = thanThucOf(c); // dựng `save.thanThuc`
  if (gain.thanThuc !== undefined) s.thanThuc = gain.thanThuc;
  if (gain.daoTam !== undefined) s.daoTam = gain.daoTam;
  return c;
}

/** Trận A thách B ở pha đánh; B máu dày để đòn không KO (cô lập sát thương thuần). Trả World + hai PlayerCtrl. */
function startFight() {
  const w = makeWorld(DEFAULT_MAP, new Hub()).w;
  const wa = addPlayer(w, A, 3, 0); // Kim Đan
  const wb = addPlayer(w, B, 3, 0);
  wb.p.x = wa.p.x + 45; // trong tầm chém
  wb.p.hp = wb.p.maxHp = 1_000_000;
  duelChallenge(w, A, { name: B });
  duelAnswer(w, B, { from: A }, true);
  w.now += DUEL_COUNTDOWN_MS + 1;
  tickDuels(w); // chuyển pha đếm ngược -> đánh
  return { w, wa, wb };
}

/** Một đòn duelHit của `attacker` vào B với cùng ngẫu nhiên; trả số máu B mất. */
function duelDmg(w: World, random: number, attacker = A): number {
  const b = w.state.players.get(B)!;
  const hp0 = b.hp;
  vi.spyOn(Math, "random").mockReturnValue(random);
  expect(duelHit(w, attacker, B, 1)).toBe(true);
  return hp0 - b.hp;
}

describe("đoạt xá X5: chỉ số thức hải KHÔNG đổi sát thương chiến đấu (luật cứng mục 6.1.1)", () => {
  it("THẦN THỨC cao KHÔNG cộng sát thương thách đấu (đòn của người đánh)", () => {
    const base = startFight();
    const dmg0 = duelDmg(base.w, 0.5);
    expect(dmg0).toBeGreaterThan(10); // đòn thật, không phải lỗi
    const stat = startFight();
    const c = giveStats(stat.w, A, { thanThuc: 50, daoTam: 50 });
    expect(thanThucOf(c).thanThuc).toBe(50); // chỉ số ĐÃ vào — test có nghĩa, không rỗng
    const dmg1 = duelDmg(stat.w, 0.5);
    expect(dmg1).toBe(dmg0); // ĐỘT BIẾN: thêm thanThuc vào sa.atk trong duelHit -> dmg1 > dmg0
  });

  it("ĐẠO TÂM cao KHÔNG giảm sát thương thách đấu nhận (PK)", () => {
    const base = startFight();
    const dmg0 = duelDmg(base.w, 0.5);
    const stat = startFight();
    const c = giveStats(stat.w, B, { thanThuc: 50, daoTam: 50 });
    expect(thanThucOf(c).daoTam).toBe(50);
    const dmg1 = duelDmg(stat.w, 0.5);
    expect(dmg1).toBe(dmg0); // ĐỘT BIẾN: thêm daoTam giảm dmg trong duelHit -> dmg1 < dmg0
  });

  it("ĐẠO TÂM cao KHÔNG giảm sát thương chặn đường / quái nhận (hurtPlayer)", () => {
    const hurt = (w: World, dmg: number) => {
      const p = w.state.players.get(B)!;
      const hp0 = p.hp;
      expect(hurtPlayer(w, B, p, dmg, { kind: "lang" })).toBe(true);
      return hp0 - p.hp;
    };
    const base = makeWorld(DEFAULT_MAP, new Hub()).w;
    const bp = addPlayer(base, B, 3, 0);
    bp.p.hp = bp.p.maxHp = 1_000_000;
    const dmg0 = hurt(base, 300);
    expect(dmg0).toBeGreaterThan(10);
    const stat = makeWorld(DEFAULT_MAP, new Hub()).w;
    const bs = addPlayer(stat, B, 3, 0);
    bs.p.hp = bs.p.maxHp = 1_000_000;
    const c = giveStats(stat, B, { thanThuc: 50, daoTam: 50 });
    expect(thanThucOf(c).daoTam).toBe(50);
    const dmg1 = hurt(stat, 300);
    expect(dmg1).toBe(dmg0); // ĐỘT BIẾN: thêm daoTam giảm dmg trong damagePlayer -> dmg1 < dmg0
  });
});

describe("đoạt xá X5: cờ DOAT_XA off thì combat hành vi y như cũ", () => {
  it("người mang sẵn phần cộng cao trong hồ sơ vẫn đánh thách đấu như thường (combat KHÔNG đọc chỉ số)", () => {
    const base = startFight();
    const dmgBase = duelDmg(base.w, 0.5);
    const t = startFight();
    // cờ TẮT (stats khuyết); nhưng hồ sơ người đánh VỪA mang phần cộng cao (như đọc từ file kiếp cũ)
    t.w.kyNgo = { events: [], random: () => 0 };
    t.wa.c.save.thanThuc = {
      thanThuc: 50,
      daoTam: 50,
      life: t.wa.c.lifeId,
      day: "2026-12-30",
      today: {},
    };
    expect(thanThucOf(t.wa.c).thanThuc).toBe(50); // chỉ số thật sự có mặt trong hồ sơ
    const dmgOff = duelDmg(t.w, 0.5);
    expect(dmgOff).toBe(dmgBase); // combat vẫn ra đòn nền, KHÔNG bị thúc bởi chỉ số
  });
});
