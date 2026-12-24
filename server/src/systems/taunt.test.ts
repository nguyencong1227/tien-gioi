// Tượng `taunt` (#1119): quái thường trong tầm nhắm tượng thay vì người chơi; hết hạn / mất chủ thì quay lại người. World giả.
import { afterEach, describe, expect, it, vi } from "vitest";
import { MONSTERS, SKILL_BY_ID, TICK_MS, type SkillDef } from "@tien-gioi/shared";
import { placeObject, tickObjects } from "./objects";
import { tickMonsters } from "./monsters";
import { addMonster, addPlayer, makeWorld } from "./test-helpers";

afterEach(() => {
  vi.restoreAllMocks();
});

const DUR = 3000;
/** Chỗ TRỐNG trên bản đồ mặc định (không cây / đá, ngoài khu an toàn) trong khoảng x ± 64, y - 64 .. y + 264. */
const X = 2100;
const Y = 1300;

/** Người chơi ở (X, Y); tượng đặt ở (X, Y + 200), tầm 150; quái đá ở (X, Y + 100) nằm giữa. */
function setup(over: Partial<SkillDef> = {}, kind = "thach_quy") {
  const t = makeWorld();
  const a = addPlayer(t.w, "a", 4, 0);
  a.p.x = X;
  a.p.y = Y;
  a.p.hp = a.p.maxHp = 1e9;
  t.w.now = 800_000;
  vi.spyOn(Math, "random").mockReturnValue(0.5);
  const def: SkillDef = {
    ...SKILL_BY_ID["bon_thach_quyen"]!,
    shape: "totem",
    taunt: true,
    range: 150,
    reach: 200,
    durationMs: DUR,
    tickMs: 1000,
    ...over,
  } as SkillDef;
  const mon = addMonster(t.w, kind, X, Y + 100);
  const place = () => expect(placeObject(t.w, "a", def, X, Y, Math.PI / 2, () => {})).toBe("ok");
  const run = (ms: number) => {
    for (let e = 0; e < ms; e += TICK_MS) {
      t.w.now += TICK_MS;
      tickObjects(t.w);
      tickMonsters(t.w, TICK_MS / 1000);
    }
  };
  return { ...t, ...a, mon, place, run };
}

describe("totem.taunt", () => {
  it("quái thường trong tầm bỏ người mà đi tới tượng, đánh vào tượng, người không mất máu", () => {
    const t = setup();
    t.mon.mc.target = "a";
    t.place();
    t.run(2000);
    expect(t.mon.m.y).toBeGreaterThan(Y + 140);
    expect(t.fx.some((f) => f.kind === "mslash" && f.by === t.mon.id)).toBe(true);
    expect(t.p.hp).toBe(t.p.maxHp);
    expect(t.mon.mc.target).toBe("a");
  });

  it("tượng hết hạn: quái quay lại người chơi và đánh", () => {
    const t = setup();
    t.mon.mc.target = "a";
    t.place();
    t.run(DUR + 4000);
    expect(t.mon.m.y).toBeLessThan(Y + 70);
    expect(t.p.hp).toBeLessThan(t.p.maxHp);
  });

  it("tượng mất chủ (chủ gục): quái thôi nhắm tượng", () => {
    const t = setup();
    t.place();
    t.run(200);
    const y = t.mon.m.y;
    expect(y).toBeGreaterThan(Y + 100);
    t.p.dead = true;
    t.run(600);
    expect(t.w.objs).toHaveLength(0);
    expect(t.mon.m.y).toBeLessThanOrEqual(y + 0.001);
  });

  it("không khai taunt: quái vẫn đuổi người", () => {
    const t = setup({ taunt: false });
    t.mon.mc.target = "a";
    t.place();
    t.run(1500);
    expect(t.mon.m.y).toBeLessThan(Y + 70);
  });

  it("trùm không bị hút", () => {
    const boss = MONSTERS.find((d) => d.boss)!;
    const t = setup({}, boss.id);
    t.mon.mc.target = "a";
    t.place();
    t.run(1000);
    expect(t.mon.m.y).toBeLessThanOrEqual(Y + 100);
  });

  it("quái ngoài tầm tượng không bị hút", () => {
    const t = setup({ range: 40 });
    t.mon.mc.target = "a";
    t.place();
    t.run(1500);
    expect(t.mon.m.y).toBeLessThan(Y + 70);
  });

  it("tượng quá xa chỗ sinh của quái thì không hút (không dắt quái đi)", () => {
    const t = setup();
    t.mon.mc.homeY = Y + 200 - 600;
    t.mon.mc.target = "a";
    t.mon.mc.homeX = X;
    t.place();
    t.run(200);
    expect(t.mon.m.y).toBeLessThanOrEqual(Y + 100);
  });

  it("quái đang gồng lao làm xong đòn rồi mới bị hút", () => {
    const t = setup({}, "lang");
    t.mon.mc.target = "a";
    t.mon.mc.ai = { phase: "recover", until: t.w.now + 1000 } as never;
    t.place();
    t.run(500);
    expect(t.mon.m.y).toBe(Y + 100);
  });

  it("quái hiền chưa có mục tiêu cũng bị hút, đi đều MỖI tick (không theo nhịp lang thang)", () => {
    const t = setup({}, "tho");
    t.place();
    const ys: number[] = [];
    for (let i = 0; i < 4; i++) {
      t.run(TICK_MS);
      ys.push(t.mon.m.y);
    }
    expect(ys[0]).toBeGreaterThan(Y + 100);
    for (let i = 1; i < ys.length; i++) expect(ys[i]).toBeGreaterThan(ys[i - 1]!);
  });

  it("tượng đã quá hạn nhưng chưa kịp dọn thì không còn hút", () => {
    const t = setup();
    t.mon.mc.target = "a";
    t.place();
    t.w.now += DUR;
    tickMonsters(t.w, TICK_MS / 1000);
    expect(t.mon.m.y).toBeLessThan(Y + 100);
  });
});
