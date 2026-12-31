import { describe, expect, it } from "vitest";
import { TRAN_RADIUS_PX, type TranPhapDef } from "@tien-gioi/shared";
import { hurtPlayer } from "./combat";
import { gainExp } from "./progression";
import { onTranPhap, tranPct, tranSlow } from "./tran-phap";
import { tranPhapRuntimeOf } from "./tran-phap-config";
import { addPlayer, makeWorld } from "./test-helpers";

const def = (id: string, loai: TranPhapDef["loai"], pct: number, itemId: string): TranPhapDef => ({
  id,
  name: id,
  desc: "x",
  itemId,
  loai,
  durationS: 60,
  pct,
});
const TABLE = [
  def("linh", "tu_linh", 5, "hoi_huyet_dan"),
  def("ho", "ho_tran", 10, "hoi_linh_dan"),
  def("khon", "khon_tran", 30, "da_ho"),
];

function setup() {
  const t = makeWorld();
  const { w } = t;
  w.tranPhap = tranPhapRuntimeOf({ TRAN_PHAP: "on" }, TABLE);
  // chỗ ngoài trấn, xa cổng
  const x = w.map.townPx.x + 900;
  const y = w.map.townPx.y;
  expect(w.map.inTown(x, y)).toBe(false);
  const join = (sid: string) => {
    const r = addPlayer(w, sid);
    Object.assign(r.p, { x, y, expMax: 1e9 });
    r.c.inv.fill(null);
    return r;
  };
  const a = join("a");
  const b = join("b");
  const give = (itemId: string, qty = 1) => (a.c.inv[0] = { itemId, qty });
  const place = (itemId: string) => onTranPhap(w, "a", { op: "place", itemId });
  return { ...t, a, b, x, y, give, place };
}

describe("trận pháp ở máy chủ", () => {
  it("đặt mất đúng một trận bàn, mỗi người một trận, trong trấn thì không mất đồ", () => {
    const s = setup();
    s.place("hoi_huyet_dan");
    expect(s.w.tranPhap!.zones.size).toBe(0);
    s.give("hoi_huyet_dan", 3);
    s.a.p.x = s.w.map.townPx.x;
    s.place("hoi_huyet_dan");
    expect(s.a.c.inv[0]!.qty).toBe(3);
    s.a.p.x = s.x;
    s.place("hoi_huyet_dan");
    s.place("hoi_huyet_dan");
    expect(s.a.c.inv[0]!.qty).toBe(1);
    expect(s.w.tranPhap!.zones.size).toBe(1);
    onTranPhap(s.w, "a", { op: "remove" });
    expect(s.w.tranPhap!.zones.size).toBe(0);
  });

  it("chỉ chủ, đồng đội và đồng môn được hưởng; ra ngoài vùng hay hết hạn thì thôi", () => {
    const s = setup();
    s.give("hoi_huyet_dan");
    s.a.p.sect = "abc";
    s.place("hoi_huyet_dan");
    expect(tranPct(s.w, "a", "tu_linh")).toBe(5);
    expect(tranPct(s.w, "b", "tu_linh")).toBe(0);
    s.b.p.sect = "abc";
    expect(tranPct(s.w, "b", "tu_linh")).toBe(5);
    const before = s.b.p.exp;
    gainExp(s.w, "b", s.b.p, 100);
    expect(s.b.p.exp - before).toBeCloseTo(105);
    s.b.p.x += TRAN_RADIUS_PX + 1;
    expect(tranPct(s.w, "b", "tu_linh")).toBe(0);
    s.w.now += 60_000;
    expect(tranPct(s.w, "a", "tu_linh")).toBe(0);
  });

  it("hộ trận giảm đòn quái; khốn trận làm chậm quái trong vùng", () => {
    const s = setup();
    const hit = () => {
      s.a.p.hp = s.a.p.maxHp = 10_000;
      hurtPlayer(s.w, "a", s.a.p, 100, { kind: "tho" });
      return 10_000 - s.a.p.hp;
    };
    const plain = hit();
    s.give("hoi_linh_dan");
    s.place("hoi_linh_dan");
    expect(hit()).toBe(Math.round(plain * 0.9));
    expect(tranSlow(s.w, s.x, s.y)).toBe(1);
    s.give("da_ho");
    s.place("da_ho");
    expect(tranSlow(s.w, s.x, s.y)).toBeCloseTo(0.7);
    expect(tranSlow(s.w, s.x + TRAN_RADIUS_PX + 1, s.y)).toBe(1);
  });

  it("cờ tắt hoặc bảng rỗng thì tắt", () => {
    expect(tranPhapRuntimeOf({}, TABLE)).toBeUndefined();
    expect(tranPhapRuntimeOf({ TRAN_PHAP: "on" }, [])).toBeUndefined();
  });
});
