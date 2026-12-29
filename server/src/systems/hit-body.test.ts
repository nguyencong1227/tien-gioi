// Mục 128: hình chạm vào thân đang thấy thì phải trúng, từ gốc mà hiệu ứng mọc ra, ở cả đánh quái lẫn thách đấu.
import { describe, expect, it } from "vitest";
import {
  LEARNABLE_SKILLS,
  MONSTER_BY_ID,
  SKILL_BY_ID,
  SKILLS,
  attackOrigin,
  monsterBody,
  type SkillDef,
} from "@tien-gioi/shared";
import { slash, swordQi } from "./combat";
import { cast, shapeHits } from "./cast";
import { PBOLT_DRAW_LIFT, PBOLT_RADIUS, planBolt } from "./pbolt";
import { tickWindup } from "./windup";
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

describe("chiêu tức thời xét thân (shapeHits thuần)", () => {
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

// Lát 5 (mục 128): qua máy chủ THẬT (`cast`) với DỮ LIỆU chiêu thật — quét MỌI chiêu HỌC ĐƯỢC có vùng trúng tức thì
// (thoi / dòng / quạt / mặt đất), xác nhận hình chạm thân đang thấy → quái mất máu, hình KHÔNG vươn tới → KHÔNG.
// CA BIÊN cho từng chiêu: thân đặt xa đến mức HÌNH chỉ vừa chạm HỘP thân (sprite đang thấy), KHÔNG chạm vòng va chạm
// (bán kính) → đòn THẬT vẫn trúng (chứng minh `cast` xét theo hộp thân); và nếu xét bằng VÒNG bán kính thay hộp (đột biến)
// thì ca này RED (shapeHits theo vòng = 0). Loại trừ self / dash / chain / bolt / vật thể bền — không quét tức thì ở đây.
const HIT_FORMS = ["cone", "line", "fan", "ground"] as const;
const SHAPED_SKILLS = LEARNABLE_SKILLS.filter((s) =>
  (HIT_FORMS as readonly string[]).includes(s.shape),
);
/** Ba cỡ quái: nhỏ / vừa / to. Hộp sprite lớn hơn vòng va chạm (nửa ngang ≥ box ≥ r) nên biên "hộp chạm, vòng trượt" mới tồn tại. */
const SIZES = ["tho", "thiet_giap_hat", "van_kiem_oan_hon"] as const;
/** Chỉ van_kiem_oan_hon có hộp DỌC vượt vòng va chạm rõ (đỉnh 59 / chân 54 vs r=34); tho/thiet_giap_hat hộp ≈ vòng (vượt ≤ 4px)
 *  nên theo phương dọc không có gì để phân biệt "hộp ≠ vòng" — biên dọc chỉ quét van_kiem. */
const TALL_BOX = ["van_kiem_oan_hon"] as const;
/** Ba trục biên: đông (ngang box[0], mọi cỡ) + nam (π/2, đỉnh đầu box[1]) + bắc (3π/2, chân box[2]) — nam/bắc chỉ van_kiem. */
const EDGES = [0, Math.PI / 2, (3 * Math.PI) / 2] as const;

/**
 * Người chơi ĐỘ KIẾP Hậu kỳ (cảnh giới cao nhất, đủ mở mọi ô và thoả `skillReqMet` của MỌI chiêu học được), đầy linh lực,
 * đứng ngoài trấn — để quét trọn LEARNABLE_SKILLS. Chỉ cần `dmgOf > 0` / `=[]`, không đo sát thương tuyệt đối nên cảnh giới cao không ảnh hưởng.
 */
function setup() {
  const t = makeWorld();
  const a = addPlayer(t.w, "a", 9, 2);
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
 * Tung chiêu rồi ĐÁP ngay: chiêu vận (`windupMs` > 0) chưa gây sát thương trong `cast` mà chờ hết giờ vận (`tickWindup` gọi
 * `land` → `release`). Đẩy đồng hồ vượt thời gian vận rồi tick để sát thương phát sinh trong cùng lượt đo.
 */
function castAndLand(t: ReturnType<typeof setup>, angle: number) {
  cast(t.w, "a", { slot: 2, angle });
  if (t.c.windup !== undefined) {
    t.w.now += 10_000; // vượt mọi thời gian vận
    tickWindup(t.w, "a", t.p, t.c);
  }
}

/** Hộp của VÒNG va chạm (bán kính) tại (tx,ty): dùng để chứng minh — xét theo vòng thay hộp thì ca biên RED. */
const circleBody = (tx: number, ty: number, r: number) => ({
  x0: tx - r,
  x1: tx + r,
  y0: ty - r,
  y1: ty + r,
});

/**
 * Khoảng cách XA NHẤT dọc hướng `dir` (tính từ gốc đòn) mà HÌNH vẫn chạm HỘP thân — tìm bằng chia đôi (đơn điệu dọc trục giữa:
 * gần thì trúng qua `near`, xa dần rồi trượt khi mép hộp vượt khỏi hình).
 */
function farEdgeT(
  def: SkillDef,
  ox: number,
  oy: number,
  dir: number,
  kind: string,
  r: number,
): number {
  const hit = (t: number) => {
    const x = ox + Math.cos(dir) * t;
    const y = oy + Math.sin(dir) * t;
    return shapeHits(def, ox, oy, dir, monsterBody(kind, x, y, r), x, y, r) > 0;
  };
  let hi = 40;
  while (hit(hi)) hi *= 2; // mở rộng đến chỗ hình đã trượt
  let lo = hi / 2; // hit(lo) đúng (hi nhân đôi từ lo)
  for (let i = 0; i < 50; i++) {
    const mid = (lo + hi) / 2;
    if (hit(mid)) lo = mid;
    else hi = mid;
  }
  return lo;
}

describe("cast thật: mọi chiêu học được có vùng — hình chạm thân thì trúng, biên hộp ≠ vòng", () => {
  for (const sk of SHAPED_SKILLS) {
    const id = sk.id;
    it(`${id} (${sk.shape}): tám hướng × ba cỡ — trong hình mất máu, ngoài tầm trượt; biên hộp ≠ vòng`, () => {
      const def = SKILL_BY_ID[id]!;
      // (1) Coverage thường: quét TÁM hướng (DIRS) × ba cỡ — thân RÕ trong hình thì trúng, RÕ ngoài tầm thì trượt
      //     (bắt "hình chạm mà không trúng" / ngược lại).
      for (const dir of DIRS) {
        for (const size of SIZES) {
          const r = MONSTER_BY_ID[size]!.radius;
          const t = setup();
          equip(t.c, 2, id);
          const place = (d: number, dist: number) => {
            const m = addMonster(t.w, size, t.p.x + Math.cos(d) * dist, t.p.y + Math.sin(d) * dist);
            m.m.hp = 10_000_000; // khỏi chết vì quạt / chiêu mạnh, giữ để đo đúng một lượt
            return m;
          };
          const inside = place(dir, def.range * 0.5); // nửa tầm dọc trục: RÕ trong hình
          const outside = place(dir, (def.reach ?? 0) + def.range + r + 200); // xa hơn tầm + hộp lớn nhất
          castAndLand(t, dir);
          const tag = `${size} @ ${Math.round((dir * 180) / Math.PI)}°`;
          expect(dmgOf(t, inside.id).length, `${id} trong ${tag} phải trúng`).toBeGreaterThan(0);
          expect(dmgOf(t, outside.id), `${id} ngoài ${tag} phải trượt`).toEqual([]);
        }
      }
      // (2) CA BIÊN: chứng minh `cast` xét theo HỘP thân đang thấy (sprite), KHÔNG phải vòng va chạm (bán kính r). Với mỗi
      //     trục, đặt quái xa đến mức HÌNH chỉ vừa chạm HỘP thân → đòn THẬT vẫn trúng; và nếu đổi `monsterBody` thành VÒNG
      //     bán kính (đột biến cast.ts) thì shapeHits theo vòng = 0 → ca này RED. Ba trục:
      //       - ĐÔNG (ngang, `box[0]`): MỌI cỡ — nửa ngang hộp (13/40/48) > r (10/22/34) nên biên hộp ≠ vòng tồn tại.
      //       - NAM (π/2, kiểm `box[1]` ĐỈNH ĐẦU) + BẮC (3π/2, kiểm `box[2]` chân): CHỈ van_kiem_oan_hon — hộp dọc của nó
      //         vượt vòng rõ (đỉnh 59 / chân 54 vs r=34), còn tho/thiet_giap_hat hộp ≈ vòng (vượt ≤ 4px) nên phương dọc
      //         không có gì để phân biệt (quạt rộng còn cùn cả vòng). Quét van_kiem đủ chứng minh cast xét theo CHIỀU CAO hộp.
      for (const dir of EDGES) {
        const sizes = dir === 0 ? SIZES : TALL_BOX; // ngang: mọi cỡ; dọc (nam/bắc): chỉ van_kiem (hộp cao vượt vòng)
        for (const size of sizes) {
          const r = MONSTER_BY_ID[size]!.radius;
          const t = setup();
          equip(t.c, 2, id);
          const tStar = farEdgeT(def, t.p.x, t.p.y, dir, size, r); // mép hộp vừa chạm hình dọc trục `dir`
          // Vị trí mép hộp (nơi `release` tính sát thương TRƯỚC khi quái lao tới vì bị đánh): dùng chung cho đặt / đột biến,
          // nên so sánh đúng chỗ. KHÔNG đọc `hit.m.x/y` (vị trí HIỆN TẠI) vì quái trúng đòn có thể dịch vài px vào trong hình.
          const ex = t.p.x + Math.cos(dir) * tStar;
          const ey = t.p.y + Math.sin(dir) * tStar;
          const hit = addMonster(t.w, size, ex, ey);
          hit.m.hp = 10_000_000;
          const slide = addMonster(t.w, size, ex + Math.cos(dir) * 5, ey + Math.sin(dir) * 5); // lệch vài px ra ngoài hộp
          slide.m.hp = 10_000_000;
          castAndLand(t, dir);
          const axis = dir === 0 ? "ngang" : dir === Math.PI / 2 ? "đỉnh đầu" : "chân";
          const tag = `${size} biên ${axis} @ ${Math.round(tStar)}px`;
          // đòn THẬT xét theo hộp thân: thân chỉ chạm hộp thì trúng
          expect(dmgOf(t, hit.id).length, `${id} biên hộp ${tag} phải trúng`).toBeGreaterThan(0);
          // đột biến: nếu `cast` xét bằng VÒNG bán kính thay hộp thân thì ca này RED (theo vòng = 0) — xét tại cùng vị trí mép hộp
          expect(
            shapeHits(def, t.p.x, t.p.y, dir, circleBody(ex, ey, r), ex, ey, r),
            `${id} biên ${axis} theo vòng phải trượt (hộp thân mới trúng)`,
          ).toBe(0);
          // lệch vài px ra ngoài hộp → trượt
          expect(dmgOf(t, slide.id), `${id} biên ${tag} lệch phải trượt`).toEqual([]);
        }
      }
    });
  }
});
