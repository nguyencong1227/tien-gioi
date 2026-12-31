import { describe, expect, it } from "vitest";
import type { LinhThuDef, LinhThuView } from "@tien-gioi/shared";
import { applyLinhThu, onLinhThu, petMult, tickLinhThu } from "./linh-thu";
import { spawnLoot } from "./loot";
import { gainExp } from "./progression";
import { linhThuRuntimeOf } from "./linh-thu-config";
import { addPlayer, makeWorld } from "./test-helpers";

const KINDS: LinhThuDef[] = [
  {
    id: "tho",
    name: "Ngọc Thố",
    desc: "Thỏ ngọc.",
    eggItemId: "hoi_linh_dan",
    hatchHours: 2,
    feedItemId: "hoi_huyet_dan",
    perk: "nhat_do",
  },
];
const H = 3_600_000;

function setup() {
  const t = makeWorld();
  const { w } = t;
  const clock = { now: 1_800_000_000_000 };
  w.linhThu = { kinds: KINDS, now: () => clock.now, pickupAt: 0 };
  const { p, c } = addPlayer(w, "a");
  c.inv.fill(null);
  const send = (msg: unknown) => onLinhThu(w, "a", msg);
  const view = () => t.linhThus.at(-1)!.msg as LinhThuView;
  const count = (id: string) => c.inv.reduce((n, s) => n + (s?.itemId === id ? s.qty : 0), 0);
  return { ...t, p, c, clock, send, view, count };
}

describe("linh thú ở máy chủ", () => {
  it("thiếu trứng thì không ấp; có trứng thì mất đúng một, nở đúng giờ và đi theo", () => {
    const s = setup();
    s.send({ op: "hatch", id: "tho" });
    expect(s.c.save.linhThu).toBeUndefined();
    s.c.inv[0] = { itemId: "hoi_linh_dan", qty: 2 };
    s.send({ op: "hatch", id: "tho" });
    s.send({ op: "hatch", id: "tho" });
    expect(s.count("hoi_linh_dan")).toBe(1);
    s.send({ op: "claim" });
    expect(s.p.pet).toBe("");
    s.clock.now += 2 * H;
    s.send({ op: "claim" });
    expect(s.p.pet).toBe("tho");
    s.send({ op: "follow", id: null });
    expect(s.p.pet).toBe("");
  });

  it("cho ăn mất thức ăn, hết trần ngày thì không mất thêm; vào phòng gán lại con đi theo", () => {
    const s = setup();
    s.c.save = {
      ...s.c.save,
      linhThu: { pets: [{ id: "tho", exp: 0 }], active: "tho", egg: null, day: "", fed: 0 },
    };
    applyLinhThu(s.w, "a");
    expect(s.p.pet).toBe("tho");
    s.send({ op: "feed", id: "tho" });
    expect(s.c.save.linhThu!.pets[0]!.exp).toBe(0);
    s.c.inv[0] = { itemId: "hoi_huyet_dan", qty: 5 };
    for (let i = 0; i < 4; i++) s.send({ op: "feed", id: "tho" });
    expect(s.count("hoi_huyet_dan")).toBe(3);
    expect(s.view()).toMatchObject({ pets: [{ exp: 2 }], feedLeft: 0 });
  });

  it("chết thì không đổi gì; cờ tắt hoặc bảng rỗng thì tắt", () => {
    const s = setup();
    s.c.inv[0] = { itemId: "hoi_linh_dan", qty: 1 };
    s.p.dead = true;
    s.send({ op: "hatch", id: "tho" });
    expect(s.count("hoi_linh_dan")).toBe(1);
    expect(linhThuRuntimeOf({}, KINDS)).toBeUndefined();
    expect(linhThuRuntimeOf({ LINH_THU: "on" }, [])).toBeUndefined();
    expect(linhThuRuntimeOf({ LINH_THU: "on" }, KINDS)).toBeDefined();
  });

  it("nhặt giúp: chỉ đồ của chính chủ, trong tầm, đúng nhịp; cất thú thì thôi", () => {
    const s = setup();
    s.c.save = {
      ...s.c.save,
      linhThu: { pets: [{ id: "tho", exp: 0 }], active: "tho", egg: null, day: "", fed: 0 },
    };
    applyLinhThu(s.w, "a");
    const mine = spawnLoot(s.w, "hoi_huyet_dan", 1, s.p.x + 30, s.p.y, "a");
    const far = spawnLoot(s.w, "hoi_huyet_dan", 1, s.p.x + 45, s.p.y, "a");
    const free = spawnLoot(s.w, "hoi_huyet_dan", 1, s.p.x, s.p.y, "");
    const other = spawnLoot(s.w, "hoi_huyet_dan", 1, s.p.x, s.p.y, "b");
    s.p.dead = true;
    tickLinhThu(s.w);
    expect(s.count("hoi_huyet_dan")).toBe(0);
    s.p.dead = false;
    tickLinhThu(s.w); // chưa tới nhịp
    expect(s.count("hoi_huyet_dan")).toBe(0);
    s.w.now += 500;
    tickLinhThu(s.w);
    expect(s.count("hoi_huyet_dan")).toBe(1);
    expect([mine, far, free, other].map((id) => s.w.state.loot.has(id))).toEqual([
      false,
      true,
      true,
      true,
    ]);
    s.send({ op: "follow", id: null });
    expect(s.c.petEffect).toBeUndefined();
  });

  it("buff chỉ nhân đúng loại, tối đa 3 %", () => {
    const s = setup();
    s.c.petEffect = { perk: "tu_vi", pct: 3, pickupPx: 0 };
    expect(petMult(s.c, "tu_vi")).toBeCloseTo(1.03);
    expect(petMult(s.c, "roi_do")).toBe(1);
    s.c.petEffect = { perk: "tu_vi", pct: 50, pickupPx: 0 };
    expect(petMult(s.c, "tu_vi")).toBe(1);
    const before = s.p.exp;
    s.c.petEffect = { perk: "tu_vi", pct: 3, pickupPx: 0 };
    s.p.expMax = 1e9;
    gainExp(s.w, "a", s.p, 100);
    expect(s.p.exp - before).toBeCloseTo(103);
  });
});
