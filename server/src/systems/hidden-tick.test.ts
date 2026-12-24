// Vùng ẩn (#2663): điều kiện kích hoạt lối vào / lối ra và che tên nơi. World giả.
import { describe, expect, it } from "vitest";
import {
  getMap,
  registerHiddenMap,
  DEFAULT_MAP_ID,
  ITEM_BY_ID,
  type MapDef,
} from "@tien-gioi/shared";
import { HIDDEN_ZONES, type HiddenZoneDef } from "../hidden/zones";
import {
  HIDDEN_CHECK_EVERY_TICKS,
  HIDDEN_HURT_BLOCK_MS,
  HIDDEN_WARNING,
  tickHiddenZones,
  type HiddenMove,
} from "./hidden-zone";
import { addPlayer, makeWorld } from "./test-helpers";

const fake: MapDef = {
  id: "an_tick",
  kind: "hidden",
  name: "Vùng Thử Tick",
  seed: 7,
  w: 32,
  h: 32,
  town: { cx: 16, cy: 16, r: 4 },
  monsterCap: {},
};
registerHiddenMap(fake);

const town = getMap(DEFAULT_MAP_ID)!.townPx;
const SPOT = { x: town.x + 100, y: town.y };
const zone: HiddenZoneDef = {
  id: "thu",
  mapId: fake.id,
  sourceMapId: DEFAULT_MAP_ID,
  candidates: [SPOT],
  radius: 30,
  periodMs: 1000,
  reqRealm: 2,
  exit: { x: 100, y: 100, r: 30 },
};

function setup(mapId = DEFAULT_MAP_ID) {
  const t = makeWorld(getMap(mapId)!);
  const a = addPlayer(t.w, "a", 2, 0);
  const moves: HiddenMove[] = [];
  t.w.hiddenZones = [zone];
  t.w.hiddenSecret = "k".repeat(20);
  t.w.onHiddenMove = (_, m) => moves.push(m);
  t.w.now = 800_000;
  const check = (x: number, y: number) => {
    a.p.x = x;
    a.p.y = y;
    t.w.tick = 0;
    tickHiddenZones(t.w);
  };
  /** Đứng ngoài một lần (để được "lên cò") rồi bước vào điểm. */
  const walkIn = (at = SPOT) => {
    check(at.x + 200, at.y);
    check(at.x, at.y);
  };
  return { ...t, ...a, moves, check, walkIn };
}

describe("lối vào", () => {
  it("bước từ ngoài vào chỗ đang mở thì chuyển, một lần", () => {
    const t = setup();
    t.walkIn();
    t.check(SPOT.x, SPOT.y);
    expect(t.moves).toEqual([{ kind: "enter", zone }]);
  });

  it("đang đứng sẵn trong bán kính (vừa vào phòng / vừa ra) thì không chuyển tới khi bước ra rồi vào lại", () => {
    const t = setup();
    t.check(SPOT.x, SPOT.y);
    expect(t.moves).toHaveLength(0);
    t.walkIn();
    expect(t.moves).toHaveLength(1);
  });

  it("thiếu khoá / cảnh giới thấp / ngoài bán kính: im lặng", () => {
    const a = setup();
    a.w.hiddenSecret = undefined;
    a.walkIn();
    const b = setup();
    b.p.realm = 1;
    b.walkIn();
    const c = setup();
    c.check(SPOT.x + 200, SPOT.y);
    c.check(SPOT.x + 40, SPOT.y);
    for (const t of [a, b, c]) {
      expect(t.moves).toHaveLength(0);
      expect(t.toasts).toHaveLength(0);
    }
  });

  it("chết / thách đấu / hồn lìa xác / Hoàng Tuyền / đang chuyển / vừa bị đánh: không chuyển", () => {
    const block: ((t: ReturnType<typeof setup>) => void)[] = [
      (t) => (t.p.dead = true),
      (t) => t.w.ghosts.add("a"),
      (t) => (t.w.duels.has = () => true),
      (t) => (t.c.limbo = {} as never),
      (t) => (t.c.travelling = true),
      (t) => (t.c.lastHitAt = t.w.now - HIDDEN_HURT_BLOCK_MS + 1),
    ];
    for (const set of block) {
      const t = setup();
      set(t);
      t.walkIn();
      expect(t.moves).toHaveLength(0);
    }
    const ok = setup();
    ok.c.lastHitAt = ok.w.now - HIDDEN_HURT_BLOCK_MS;
    ok.walkIn();
    expect(ok.moves).toHaveLength(1);
  });

  it("chỉ kiểm theo nhịp; không hook thì tắt", () => {
    const t = setup();
    t.check(SPOT.x + 200, SPOT.y);
    t.p.x = SPOT.x;
    t.w.tick = HIDDEN_CHECK_EVERY_TICKS - 1;
    tickHiddenZones(t.w);
    expect(t.moves).toHaveLength(0);
    t.w.tick = HIDDEN_CHECK_EVERY_TICKS;
    tickHiddenZones(t.w);
    expect(t.moves).toHaveLength(1);
    const off = setup();
    off.w.onHiddenMove = null;
    expect(() => off.walkIn()).not.toThrow();
  });
});

describe("trong vùng ẩn", () => {
  it("cảnh báo một lần khi ra khỏi khu an toàn", () => {
    const t = setup(fake.id);
    const safe = t.w.map.townPx;
    t.check(safe.x, safe.y);
    expect(t.toasts).toHaveLength(0);
    t.check(safe.x + safe.r + 50, safe.y);
    t.check(safe.x + safe.r + 80, safe.y);
    expect(t.toasts.map((x) => x.msg.text)).toEqual([HIDDEN_WARNING]);
  });

  it("lối ra không cần khoá; không lấy làm chỗ trốn khi vừa bị đánh", () => {
    const t = setup(fake.id);
    t.w.hiddenSecret = undefined;
    t.walkIn(zone.exit);
    expect(t.moves).toEqual([{ kind: "exit" }]);
    const hurt = setup(fake.id);
    hurt.c.lastHitAt = hurt.w.now;
    hurt.walkIn(zone.exit);
    expect(hurt.moves).toHaveLength(0);
  });
});

describe("điểm truyền thừa", () => {
  const withHeritage: HiddenZoneDef = {
    ...zone,
    heritage: { x: 400, y: 400, r: 30, exp: 1, coin: 1, items: [] },
  };
  const at = () => {
    const t = setup(fake.id);
    const asked: string[] = [];
    t.w.hiddenZones = [withHeritage];
    t.w.onHeritage = (sid) => asked.push(sid);
    return { ...t, asked };
  };

  it("chưa nhận thì xin; đã nhận / đang ghi sổ / đã gục thì không", () => {
    const t = at();
    const c = t.w.ctrl.get("a")!;
    t.check(400, 400);
    expect(t.asked).toEqual(["a"]);
    c.soul = { ...c.soul, heritage: [zone.id] };
    t.check(400, 400);
    c.soul = { ...c.soul, heritage: undefined };
    c.heritageBusy = true;
    t.check(400, 400);
    c.heritageBusy = false;
    t.p.dead = true;
    t.check(400, 400);
    expect(t.asked).toEqual(["a"]);
  });
});

describe("dữ liệu HIDDEN_ZONES", () => {
  it("thưởng truyền thừa: vật phẩm có thật, số không âm", () => {
    for (const z of HIDDEN_ZONES) {
      if (!z.heritage) continue;
      expect(z.heritage.exp).toBeGreaterThanOrEqual(0);
      expect(z.heritage.coin).toBeGreaterThanOrEqual(0);
      for (const it of z.heritage.items) {
        expect(Object.hasOwn(ITEM_BY_ID, it.itemId), it.itemId).toBe(true);
        expect(it.count).toBeGreaterThan(0);
      }
    }
  });
});
