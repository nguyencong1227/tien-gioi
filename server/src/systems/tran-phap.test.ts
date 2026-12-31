import { describe, expect, it } from "vitest";
import {
  countItem,
  NPC_BY_ID,
  applyTranDelta,
  parseTranDeltaMsg,
  parseTranZonesMsg,
  TRAN_ZONES_MAX,
  RECIPES,
  TRAN_PHAP,
  TRAN_RADIUS_PX,
  type TranPhapDef,
} from "@tien-gioi/shared";
import { hurtPlayer } from "./combat";
import { craft } from "./npc";
import { gainExp } from "./progression";
import { onTranPhap, sendTranZones, tickTranPhap, tranPct, tranSlow } from "./tran-phap";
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

  it("đặt / thu / hết hạn chỉ gửi phần thay đổi; ảnh chụp chỉ cho người vào; chưa có trận vẫn báo đã bật", () => {
    const s = setup();
    const owner = s.a.p.name.toLowerCase();
    const zone = { loai: "tu_linh", owner, x: s.x, y: s.y, ms: 60_000 };
    tickTranPhap(s.w);
    expect(s.tranZones).toEqual([]);
    sendTranZones(s.w, "b");
    expect(s.tranZones).toEqual([{ sid: "b", msg: { zones: [] } }]);
    s.give("hoi_huyet_dan", 3);
    s.a.p.x = s.x + 0.4; // toạ độ gửi đi được làm tròn
    s.place("hoi_huyet_dan");
    expect(parseTranDeltaMsg(s.tranDeltas.at(-1))).toEqual({ add: [zone], remove: [] });
    s.w.now += 15_000;
    sendTranZones(s.w, "b");
    expect(parseTranZonesMsg(s.tranZones.at(-1)!.msg)!.zones).toEqual([{ ...zone, ms: 45_000 }]);
    onTranPhap(s.w, "a", { op: "remove" });
    expect(s.tranDeltas.at(-1)).toEqual({ add: [], remove: [owner] });
    s.place("hoi_huyet_dan");
    const n = s.tranDeltas.length;
    tickTranPhap(s.w);
    expect(s.tranDeltas.length).toBe(n);
    s.w.now += 60_000;
    tickTranPhap(s.w);
    expect(s.tranDeltas.at(-1)).toEqual({ add: [], remove: [owner] });
    expect(s.w.tranPhap!.zones.size).toBe(0);
    expect(s.tranZones).toHaveLength(2); // đặt / thu / hết hạn không gửi lại ảnh chụp
    // client áp lần lượt mọi tin thay đổi thì ra đúng danh sách của máy chủ (rỗng)
    expect(s.tranDeltas.reduce(applyTranDelta, [])).toEqual([]);
  });

  it("ảnh chụp chỉ giữ các trận gần nhất, gần nằm cuối", () => {
    const s = setup();
    for (let i = 0; i < TRAN_ZONES_MAX + 3; i++)
      s.w.tranPhap!.zones.set(`p${i}`, {
        defId: "linh",
        owner: `p${i}`,
        x: s.x + i,
        y: s.y,
        until: s.w.now + 1000,
        sect: "",
      });
    sendTranZones(s.w, "b");
    const { zones } = s.tranZones.at(-1)!.msg;
    expect(zones).toHaveLength(TRAN_ZONES_MAX);
    expect(zones.at(-1)!.owner).toBe("p0");
    expect(zones[0]!.owner).toBe(`p${TRAN_ZONES_MAX - 1}`);
  });

  it("đang mở hộp thoại chặn đường thì không đặt được, không mất trận bàn", () => {
    const s = setup();
    s.give("hoi_huyet_dan");
    s.a.c.ambush = { walked: 0, lastX: 0, lastY: 0, cooldownUntil: 0, offer: {} as never };
    s.place("hoi_huyet_dan");
    expect(s.w.tranPhap!.zones.size).toBe(0);
    expect(s.a.c.inv[0]!.qty).toBe(1);
    s.a.c.ambush.offer = undefined;
    s.place("hoi_huyet_dan");
    expect(s.w.tranPhap!.zones.size).toBe(1);
  });

  it("cờ tắt hoặc bảng rỗng thì tắt", () => {
    expect(tranPhapRuntimeOf({}, TABLE)).toBeUndefined();
    expect(tranPhapRuntimeOf({ TRAN_PHAP: "on" }, [])).toBeUndefined();
  });
});

describe("cờ trận pháp và công thức trận bàn", () => {
  it("cờ tắt thì không chế được trận bàn và không mất gì; bật thì chế được", () => {
    // bảng thật còn rỗng: tiêm tạm một trận lên đầu ra của một công thức có thật
    const rc = RECIPES[0]!;
    const table = TRAN_PHAP as TranPhapDef[];
    table.push(def("thu", "ho_tran", 10, rc.output.itemId));
    try {
      const t = makeWorld();
      const { p, c } = addPlayer(t.w, "a");
      const npc = NPC_BY_ID[rc.npcId]!;
      Object.assign(p, { x: npc.x, y: npc.y });
      c.inv.fill(null);
      rc.inputs.forEach((g, i) => (c.inv[i] = { ...g }));
      c.coin = 1e9;
      sendTranZones(t.w, "a"); // cờ tắt: không báo gì, client giữ công thức ẩn
      expect(t.tranZones).toEqual([]);
      craft(t.w, "a", rc.id);
      expect(countItem(c.inv, rc.output.itemId)).toBe(0);
      expect(countItem(c.inv, rc.inputs[0]!.itemId)).toBe(rc.inputs[0]!.qty);
      expect(c.coin).toBe(1e9);
      t.w.tranPhap = tranPhapRuntimeOf({ TRAN_PHAP: "on" }, table);
      craft(t.w, "a", rc.id);
      expect(countItem(c.inv, rc.output.itemId)).toBe(1);
    } finally {
      table.pop();
    }
  });
});
