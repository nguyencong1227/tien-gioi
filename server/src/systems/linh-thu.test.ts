import { describe, expect, it } from "vitest";
import type { LinhThuDef, LinhThuView } from "@tien-gioi/shared";
import { applyLinhThu, onLinhThu } from "./linh-thu";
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
  w.linhThu = { kinds: KINDS, now: () => clock.now };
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
});
