import { describe, expect, it } from "vitest";
import {
  DONG_PHU_MIN_REALM,
  DONG_PHU_PRICE,
  INVENTORY_SLOTS,
  LINH_HU_MAP_ID,
  getMap,
  type LinhDuocDef,
} from "@tien-gioi/shared";
import { onDongPhu } from "./dong-phu";
import { dongPhuRuntimeOf } from "./dong-phu-config";
import { addPlayer, makeWorld } from "./test-helpers";

const HERBS: LinhDuocDef[] = [
  { id: "co", itemId: "hoi_huyet_dan", seedCost: 30, growHours: 2, qty: 2 },
];
const H = 3_600_000;

function setup(map?: ReturnType<typeof getMap>) {
  const t = makeWorld(map);
  const { w } = t;
  const clock = { now: 1_800_000_000_000 };
  w.dongPhu = { herbs: HERBS, now: () => clock.now };
  const { p, c } = addPlayer(w, "a", DONG_PHU_MIN_REALM);
  p.x = w.map.townPx.x;
  p.y = w.map.townPx.y;
  c.coin = DONG_PHU_PRICE + 100;
  const send = (msg: unknown) => onDongPhu(w, "a", msg);
  const view = () => t.dongPhus.at(-1)!.msg;
  const count = () => c.inv.reduce((n, s) => n + (s?.itemId === "hoi_huyet_dan" ? s.qty : 0), 0);
  return { ...t, p, c, clock, send, view, count };
}

describe("động phủ", () => {
  it("mở trừ tiền đúng một lần, gieo trừ tiền hạt, chín mới thu vào túi", () => {
    const s = setup();
    s.c.coin += DONG_PHU_PRICE; // đủ mở lần hai: nếu mở lại thì sẽ trừ thật
    s.send({ op: "open" });
    s.send({ op: "open" });
    expect(s.c.coin).toBe(DONG_PHU_PRICE + 100);
    s.c.coin -= DONG_PHU_PRICE;
    s.send({ op: "plant", plot: 0, herbId: "co" });
    s.send({ op: "plant", plot: 0, herbId: "co" });
    expect(s.c.coin).toBe(70);
    s.send({ op: "harvest", plot: 0 });
    expect(s.count()).toBe(0);
    s.clock.now += 2 * H;
    s.send({ op: "harvest", plot: 0 });
    s.send({ op: "harvest", plot: 0 });
    expect(s.count()).toBe(2);
    expect(s.view().plots[0]).toBeNull();
    expect(s.c.save.dongPhu?.harvested).toBe(1);
  });

  it("túi đầy thì cây còn nguyên, không tính lượt", () => {
    const s = setup();
    s.send({ op: "open" });
    s.send({ op: "plant", plot: 1, herbId: "co" });
    s.clock.now += 2 * H;
    for (let i = 0; i < INVENTORY_SLOTS; i++) s.c.inv[i] = { itemId: "kiem_go", qty: 1 };
    s.send({ op: "harvest", plot: 1 });
    expect(s.c.save.dongPhu?.plots[1]).not.toBeNull();
    expect(s.c.save.dongPhu?.harvested).toBe(0);
  });

  it("thiếu cảnh giới, ở ngoài trấn, đã gục, thiếu tiền: không trừ, không mở", () => {
    for (const hong of [
      (s: ReturnType<typeof setup>) => void (s.p.realm = DONG_PHU_MIN_REALM - 1),
      (s: ReturnType<typeof setup>) => void (s.p.x += s.w.map.townPx.r + 400),
      (s: ReturnType<typeof setup>) => void (s.p.dead = true),
      (s: ReturnType<typeof setup>) => void (s.c.coin = DONG_PHU_PRICE - 1),
    ]) {
      const s = setup();
      hong(s);
      const coin = s.c.coin;
      s.send({ op: "open" });
      expect(s.c.coin).toBe(coin);
      expect(s.c.save.dongPhu).toBeUndefined();
    }
  });

  it("đứng ở cổng vào bí cảnh (cũng là `inTown`) thì không mở được", () => {
    const s = setup(getMap(LINH_HU_MAP_ID));
    expect(s.w.map.def.kind).toBe("dungeon");
    expect(s.w.map.inTown(s.p.x, s.p.y)).toBe(true);
    s.send({ op: "open" });
    expect(s.c.save.dongPhu).toBeUndefined();
  });

  it("không đủ tiền hạt thì luống vẫn trống", () => {
    const s = setup();
    s.c.coin = DONG_PHU_PRICE + 29;
    s.send({ op: "open" });
    s.send({ op: "plant", plot: 0, herbId: "co" });
    expect(s.c.coin).toBe(29);
    expect(s.c.save.dongPhu?.plots[0]).toBeNull();
  });

  it("cờ tắt hoặc bảng rỗng: không có runtime, tin bị bỏ qua", () => {
    expect(dongPhuRuntimeOf({}, HERBS)).toBeUndefined();
    expect(dongPhuRuntimeOf({ DONG_PHU: "on" }, [])).toBeUndefined();
    expect(dongPhuRuntimeOf({ DONG_PHU: "on" }, HERBS)?.herbs).toBe(HERBS);
    const s = setup();
    s.w.dongPhu = undefined;
    s.send({ op: "open" });
    expect(s.c.coin).toBe(DONG_PHU_PRICE + 100);
    expect(s.dongPhus).toHaveLength(0);
  });
});
