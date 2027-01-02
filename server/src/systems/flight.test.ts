// Ngự kiếm phía máy chủ: cất, đáp, di chuyển, khoá hành động (mục 138.2, 140).
import { describe, expect, it } from "vitest";
import {
  FLY_BUSY_TEXT,
  FLY_LAND_MS,
  FLY_TAKEOFF_MS,
  MAPS,
  SKILL_MSG,
  TILE,
  TICK_MS,
  TRAN_PHAP,
  canLandAt,
  flyAllowedOn,
  getMap,
} from "@tien-gioi/shared";
import { adoptTiledMapFiles } from "@tien-gioi/shared/src/map-files";
import { flightGate, flightRuntimeOf, knockDown, onFly, tickFlight } from "./flight";
import { applyInputs, queueInput, safeSpot } from "./movement";
import { hurtPlayer, hurtPlayerDot } from "./combat";
import { tickMonsters } from "./monsters";
import { bossCanTarget } from "./boss";
import { onTranPhap } from "./tran-phap";
import { killShares, partyAnswer, partyInvite } from "./party";
import { duelAnswer, duelChallenge } from "./duel";
import { tickHiddenZones } from "./hidden-zone";
import { kyNgoBusy } from "./ky-ngo";
import { addMonster, addPlayer, makeWorld } from "./test-helpers";

adoptTiledMapFiles(); // bản chạy thật dùng tệp Tiled, không phải bản sinh theo seed

const NGUYEN_ANH = 4;

/** Người Nguyên Anh đứng ngoài khu an toàn, trên ô đáp được, bên phải trống ít nhất vài ô. */
function setup(realm = NGUYEN_ANH) {
  const t = makeWorld();
  const { w } = t;
  w.flight = {};
  w.now = 1_000_000;
  const { p, c } = addPlayer(w, "a", realm, 1);
  const map = w.map;
  const open = (x: number, y: number) => !map.inSafe(x, y, 13) && !map.circleBlocked(x, y, 13);
  outer: for (let ty = 4; ty < map.def.h - 4; ty++)
    for (let tx = 4; tx < map.def.w - 12; tx++) {
      const y = (ty + 0.5) * TILE;
      if (![0, 1, 2, 3, 4, 5].every((k) => open((tx + k + 0.5) * TILE, y))) continue;
      p.x = (tx + 0.5) * TILE;
      p.y = y;
      break outer;
    }
  const wait = (ms: number) => {
    w.now += ms;
    tickFlight(w, "a", p, c);
  };
  const fly = () => {
    onFly(w, "a", { on: true });
    wait(FLY_TAKEOFF_MS);
  };
  let seq = 0;
  const step = (dx: number, dy = 0) => {
    queueInput(w, "a", { seq: ++seq, dx, dy });
    applyInputs(w.map, p, c, TICK_MS);
  };
  return { ...t, p, c, wait, fly, step };
}

describe("ngự kiếm: cờ", () => {
  it("mặc định tắt; on và gm", () => {
    expect(flightRuntimeOf({})).toBeUndefined();
    expect(flightRuntimeOf({ NGU_KIEM: "on" })).toEqual({});
    expect(flightRuntimeOf({ NGU_KIEM: "gm" })).toEqual({ gmOnly: true });
  });

  it("tắt thì không cất cánh và không chặn tin nào", () => {
    const { w, p, c, wait } = setup();
    w.flight = undefined;
    onFly(w, "a", { on: true });
    wait(FLY_TAKEOFF_MS);
    expect(p.fly).toBe(false);
    p.fly = true;
    expect(flightGate(w, "a", "attack")).toBe(false);
    expect(c.flyActAt).toBeUndefined();
  });

  it("gm: người thường không cất cánh", () => {
    const { w, p, c, wait } = setup();
    w.flight = { gmOnly: true };
    onFly(w, "a", { on: true });
    expect(c.flyAt).toBeUndefined();
    wait(FLY_TAKEOFF_MS);
    expect(p.fly).toBe(false);
  });
});

describe("ngự kiếm: cất và đáp", () => {
  it("vận đủ 1 giây mới bay, trong lúc vận đứng yên", () => {
    const { w, p, wait, step } = setup();
    const x = p.x;
    onFly(w, "a", { on: true });
    step(1);
    expect(p.x).toBe(x);
    wait(FLY_TAKEOFF_MS - 1);
    expect(p.fly).toBe(false);
    wait(1);
    expect(p.fly).toBe(true);
  });

  it("dưới Nguyên Anh, đang choáng, vừa ra đòn, vừa bị đánh, trong trấn thì không cất", () => {
    for (const spoil of [
      (s: ReturnType<typeof setup>) => (s.p.realm = NGUYEN_ANH - 1),
      (s: ReturnType<typeof setup>) => (s.c.stunned = true),
      (s: ReturnType<typeof setup>) => flightGate(s.w, "a", SKILL_MSG.cast),
      (s: ReturnType<typeof setup>) => (s.c.lastHitAt = s.w.now - 100),
      (s: ReturnType<typeof setup>) => Object.assign(s.p, s.w.map.townPx),
    ]) {
      const s = setup();
      spoil(s);
      onFly(s.w, "a", { on: true });
      expect(s.c.flyAt).toBeUndefined();
      expect(s.toasts.length).toBe(1);
    }
  });

  it("bị đánh lúc đang vận thì huỷ; bấm lại lúc đang vận cũng huỷ", () => {
    const s = setup();
    onFly(s.w, "a", { on: true });
    s.c.lastHitAt = s.w.now + 500;
    s.wait(FLY_TAKEOFF_MS);
    expect(s.p.fly).toBe(false);
    expect(s.c.flyAt).toBeUndefined();
    const t = setup();
    onFly(t.w, "a", { on: true });
    onFly(t.w, "a", { on: false });
    t.wait(FLY_TAKEOFF_MS);
    expect(t.p.fly).toBe(false);
  });

  it("đáp xong khựng 0,4 giây rồi mới đi; nhanh gấp đôi khi bay", () => {
    const { w, p, fly, wait, step } = setup();
    let x = p.x;
    step(1);
    const walked = p.x - x;
    fly();
    x = p.x;
    step(1);
    expect(p.x - x).toBeCloseTo(walked * 2, 5);
    onFly(w, "a", { on: false });
    expect(p.fly).toBe(false);
    x = p.x;
    step(1);
    expect(p.x).toBe(x);
    wait(FLY_LAND_MS);
    step(1);
    expect(p.x).toBeGreaterThan(x);
  });

  it("bay qua nước được, không đáp xuống nước, nhớ điểm đáp cuối", () => {
    const { w, p, c, fly, step, toasts } = setup();
    fly();
    const map = w.map;
    const water = Math.floor(p.x / TILE) + 2;
    const blocked = map.circleBlocked.bind(map);
    // dựng "nước": một cột chặn đi bộ ngay bên phải
    map.circleBlocked = (x, y, r) => (Math.floor(x / TILE) >= water ? true : blocked(x, y, r));
    for (let i = 0; i < 12; i++) step(1);
    expect(Math.floor(p.x / TILE)).toBeGreaterThanOrEqual(water);
    expect(Math.floor(c.flyLast!.x / TILE)).toBeLessThan(water);
    onFly(w, "a", { on: false });
    expect(p.fly).toBe(true);
    expect(toasts.at(-1)!.msg.text).toContain("không đáp được");
    map.circleBlocked = blocked;
  });

  it("đang bay: hàng đợi chỉ bù tối đa 5 bước", () => {
    const { p, c, fly } = setup();
    fly();
    c.moveBudget = 10;
    applyInputs(makeWorld().w.map, p, c, TICK_MS);
    expect(c.moveBudget).toBe(5);
  });
});

describe("ngự kiếm: khi đang bay", () => {
  it("không đánh, không chiêu, không nhặt, không nói chuyện, không qua cổng; chat vẫn được", () => {
    const { w, fly } = setup();
    fly();
    for (const t of ["attack", "skill", SKILL_MSG.cast, "meditate", "pickup", "talk", "travel"])
      expect(flightGate(w, "a", t), t).toBe(true);
    for (const t of ["chat", "input", "fly", "ping"]) expect(flightGate(w, "a", t), t).toBe(false);
  });

  it("đòn quái thường và độc không trúng", () => {
    const { w, p, fly } = setup();
    fly();
    const hp = p.hp;
    expect(hurtPlayer(w, "a", p, 10, { kind: "lang" })).toBe(false);
    hurtPlayerDot(w, "a", p, 10);
    expect(p.hp).toBe(hp);
  });
});

describe("ngự kiếm: thế giới dưới đất không đụng tới người bay", () => {
  it("quái thường bỏ mục tiêu và không chọn người bay", () => {
    const { w, p, c, fly } = setup();
    const m = addMonster(w, "lang", p.x + 30, p.y);
    const mc = w.mctrl.get(m.id)!;
    tickMonsters(w, TICK_MS / 1000);
    expect(mc.target).toBe("a");
    c.lastHitAt = 0; // đòn vừa ăn không được khoá cất cánh trong ca này
    fly();
    expect(p.fly).toBe(true);
    tickMonsters(w, TICK_MS / 1000);
    expect(mc.target).toBeNull();
  });

  it("trùm chưa nhắm người bay", () => {
    const { w, p, fly } = setup();
    expect(bossCanTarget(w, "a", p)).toBe(true);
    fly();
    expect(bossCanTarget(w, "a", p)).toBe(false);
  });

  it("không đặt trận khi đang bay", () => {
    const { w, fly, toasts } = setup();
    w.tranPhap = { table: TRAN_PHAP, zones: new Map() };
    fly();
    onTranPhap(w, "a", { op: "place", itemId: TRAN_PHAP[0]!.itemId });
    expect(w.tranPhap.zones.size).toBe(0);
    expect(toasts.at(-1)!.msg.text).toContain("ngự kiếm");
  });
});

describe("ngự kiếm: người khác và sự kiện dưới đất", () => {
  /** Người thứ hai đứng sát người thứ nhất. */
  function pair() {
    const s = setup();
    const other = addPlayer(s.w, "b", NGUYEN_ANH, 1);
    s.p.name = "Kiem Mot";
    other.p.name = "Kiem Hai";
    other.p.x = s.p.x + 20;
    other.p.y = s.p.y;
    return { ...s, other };
  }

  it("đội: người bay không nhận chia tu vi", () => {
    const { w, p, fly } = pair();
    partyInvite(w, "a", "Kiem Hai");
    partyAnswer(w, "b", "Kiem Mot", true);
    const damage = new Map([["b", 10]]);
    expect([...killShares(w, damage, p.x, p.y).keys()].sort()).toEqual(["a", "b"]);
    fly();
    expect([...killShares(w, damage, p.x, p.y).keys()]).toEqual(["b"]);
  });

  it("thách đấu: không thách được người đang bay", () => {
    for (const flying of [false, true]) {
      const s = pair();
      if (flying) s.fly();
      duelChallenge(s.w, "b", { name: "Kiem Mot" });
      duelAnswer(s.w, "a", { from: "Kiem Hai" }, true);
      expect(s.w.duels.has("b"), `bay=${flying}`).toBe(!flying);
    }
  });

  it("vùng ẩn và kỳ ngộ không kích hoạt trên đầu", () => {
    const { w, p, c, fly } = setup();
    const moves: string[] = [];
    w.onHiddenMove = (sid) => void moves.push(sid);
    w.hiddenZones = [
      {
        id: "thu",
        mapId: w.map.def.id,
        sourceMapId: "khac",
        candidates: [],
        radius: 30,
        periodMs: 1000,
        reqRealm: 0,
        exit: { x: p.x, y: p.y, r: 30 },
      },
    ];
    w.tick = 0;
    c.hiddenArmed = true;
    c.lastHitAt = 0;
    expect(kyNgoBusy(w, "a", p, c)).toBe(false);
    fly();
    expect(kyNgoBusy(w, "a", p, c)).toBe(true);
    tickHiddenZones(w);
    expect(moves).toEqual([]);
    p.fly = false;
    tickHiddenZones(w);
    expect(moves).toEqual(["a"]);
  });
});

describe("ngự kiếm: đang vận cất cánh và đường GM", () => {
  it("đang vận thì cũng không thách đấu, không đặt trận", () => {
    const s = setup();
    const b = addPlayer(s.w, "b", NGUYEN_ANH, 1);
    s.p.name = "Kiem Mot";
    b.p.name = "Kiem Hai";
    b.p.x = s.p.x + 20;
    b.p.y = s.p.y;
    onFly(s.w, "a", { on: true });
    duelChallenge(s.w, "b", { name: "Kiem Mot" });
    duelAnswer(s.w, "a", { from: "Kiem Hai" }, true);
    expect(s.w.duels.has("b")).toBe(false);
    s.w.tranPhap = { table: TRAN_PHAP, zones: new Map() };
    onTranPhap(s.w, "a", { op: "place", itemId: TRAN_PHAP[0]!.itemId });
    expect(s.toasts.at(-1)!.msg.text).toContain("ngự kiếm");
  });

  it("truyền thừa không nhận khi đang bay", () => {
    const { w, p, c, fly } = setup();
    const got: string[] = [];
    w.onHiddenMove = () => {};
    w.onHeritage = (sid) => void got.push(sid);
    const at = { x: p.x, y: p.y, r: 30 };
    w.hiddenZones = [
      {
        id: "thu",
        mapId: w.map.def.id,
        sourceMapId: "khac",
        candidates: [],
        radius: 30,
        periodMs: 1000,
        reqRealm: 0,
        exit: { x: 0, y: 0, r: 1 },
        heritage: { ...at, exp: 1, coin: 1, items: [] },
      },
    ];
    w.tick = 0;
    c.hiddenWarned = true;
    fly();
    tickHiddenZones(w);
    expect(got).toEqual([]);
    p.fly = false;
    tickHiddenZones(w);
    expect(got).toEqual(["a"]);
  });
});

describe("ngự kiếm: bản đồ thật", () => {
  it("mọi bản đồ thường: điểm đến của cổng đáp được hoặc nằm trong khu an toàn", () => {
    let checked = 0;
    for (const map of Object.values(MAPS).map((d) => getMap(d.id)!)) {
      if (!flyAllowedOn(map)) continue;
      for (const portal of map.portals) {
        const { x, y } = portal.spawn;
        if (map.inSafe(x, y, 13)) continue;
        expect(canLandAt(map, x, y, 13), `${map.def.id} ${portal.id}`).toBe(true);
        checked++;
      }
      // ngoài trấn phải có chỗ đáp: quét thưa cả bản đồ
      let landable = 0;
      for (let y = TILE; y < map.worldH; y += TILE * 4)
        for (let x = TILE; x < map.worldW; x += TILE * 4) if (canLandAt(map, x, y, 13)) landable++;
      expect(landable, map.def.id).toBeGreaterThan(20);
      checked++;
    }
    expect(checked).toBeGreaterThan(4);
  });
});

describe("đòn vùng của trùm và đảo bay", () => {
  it("knockDown: đáp tại chỗ nếu đáp được, đứng khựng", () => {
    const { w, p, c, fly } = setup();
    fly();
    const x = p.x;
    knockDown(w, "a", p);
    expect(p.fly).toBe(false);
    expect(p.x).toBe(x);
    expect(c.flyLandUntil).toBe(w.now + FLY_LAND_MS);
  });

  it("knockDown trên chỗ không đáp được thì về điểm đáp cuối", () => {
    const { w, p, c, fly } = setup();
    fly();
    const last = { ...c.flyLast! };
    p.x = -100; // ngoài bản đồ: không đáp được
    knockDown(w, "a", p);
    expect({ x: p.x, y: p.y }).toEqual(last);
  });

  it("safeSpot giữ chỗ trên đảo bay cho người ngự kiếm, dời người thường", () => {
    const base = setup().w.map;
    const tx = 12;
    const ty = 12;
    // ô "đi bộ không tới" giả: bao đảo bằng mặt nạ chặn xung quanh
    const map = Object.create(base) as typeof base;
    const ring = (x: number, y: number) => Math.max(Math.abs(x - tx), Math.abs(y - ty)) === 2;
    Object.assign(map, {
      def: { ...base.def, flyIslands: [{ x: tx - 1, y: ty - 1, w: 3, h: 3 }] },
      tileBlocked: ring,
      circleBlocked: (x: number, y: number) => ring(Math.floor(x / TILE), Math.floor(y / TILE)),
      inSafe: () => false,
    });
    const x = (tx + 0.5) * TILE;
    const y = (ty + 0.5) * TILE;
    expect(safeSpot(map, x, y, true)).toEqual({ x, y });
    expect(safeSpot(map, x, y).moved).toBeDefined();
  });
});

describe("tin báo chủ", () => {
  const ask = (w: Parameters<typeof onFly>[0]) => onFly(w, "a", { ask: true });

  it("hỏi quyền: cờ tắt im; cờ bật trả `ready`; cờ `gm` chỉ trả cho GM", () => {
    const { w, c, flies } = setup();
    w.flight = undefined;
    ask(w);
    expect(flies).toEqual([]);
    w.flight = { gmOnly: true };
    ask(w);
    expect(flies).toEqual([]);
    w.flight = {};
    ask(w);
    expect(flies.map((f) => f.msg)).toEqual([{ kind: "ready" }]);
    expect(c.flyAt).toBeUndefined(); // hỏi không phải lệnh cất cánh
  });

  it("đang trọng thương vẫn được trả lời; cờ `gm` trả lời tài khoản GM", () => {
    const { w, p, c, flies } = setup();
    p.dead = true;
    ask(w);
    expect(flies.map((f) => f.msg)).toEqual([{ kind: "ready" }]);
    flies.length = 0;
    w.flight = { gmOnly: true };
    w.gm = { accounts: new Set(["gm"]) } as unknown as NonNullable<typeof w.gm>;
    c.identity = { ...c.identity, accountId: "gm" };
    ask(w);
    expect(flies.map((f) => f.msg)).toEqual([{ kind: "ready" }]);
  });

  it("cất, huỷ, bị cắt ngang, đáp, đánh rớt đều báo để client đoán trước đứng yên", () => {
    const { w, p, c, flies, wait } = setup();
    const got = () => flies.splice(0).map((f) => f.msg);
    onFly(w, "a", { on: true });
    expect(got()).toEqual([{ kind: "takeoff", ms: FLY_TAKEOFF_MS }]);
    onFly(w, "a", { on: false });
    expect(got()).toEqual([{ kind: "cancel" }]);
    onFly(w, "a", { on: true });
    got();
    c.stunned = true;
    wait(100);
    expect(got()).toEqual([{ kind: "cancel" }]);
    c.stunned = false;
    onFly(w, "a", { on: true });
    wait(FLY_TAKEOFF_MS);
    got();
    onFly(w, "a", { on: false });
    expect(got()).toEqual([{ kind: "land", ms: FLY_LAND_MS }]);
    p.fly = true;
    knockDown(w, "a", p);
    expect(got()).toEqual([{ kind: "land", ms: FLY_LAND_MS }]);
  });

  it("knockDown: GM bất tử không rớt; về điểm đáp cuối thì người khác thấy ngay", () => {
    const { w, p, c, fly } = setup();
    fly();
    c.gmGod = true;
    knockDown(w, "a", p);
    expect(p.fly).toBe(true);
    c.gmGod = false;
    const last = { ...c.flyLast! };
    p.x = -100;
    knockDown(w, "a", p);
    expect([p.px, p.py]).toEqual([Math.round(last.x), Math.round(last.y)]);
  });
});

describe("ngự kiếm: tin bị bỏ thì có lời nhắc", () => {
  it("đang bay gửi tin dưới đất: bỏ, nhắc một lần trong 1,5 giây; tin được phép thì không nhắc", () => {
    const { w, p } = setup();
    const said: string[] = [];
    w.events.toast = (_sid, t) => void said.push(t.text);
    p.fly = true;
    expect(flightGate(w, "a", "buy")).toBe(true);
    expect(flightGate(w, "a", "sell")).toBe(true);
    expect(said).toEqual([FLY_BUSY_TEXT]);
    w.now += 1500;
    expect(flightGate(w, "a", "craft")).toBe(true);
    expect(said).toHaveLength(2);
    expect(flightGate(w, "a", "chat")).toBe(false);
    expect(said).toHaveLength(2);
  });

  it.each([
    ["đang vận cất cánh", "flyAt"],
    ["đang khựng sau khi đáp", "flyLandUntil"],
  ] as const)("%s (chân còn ở đất): vẫn bỏ tin và nhắc cùng câu", (_n, field) => {
    const { w, p, c } = setup();
    const said: string[] = [];
    w.events.toast = (_sid, t) => void said.push(t.text);
    p.fly = false;
    c[field] = w.now + 400;
    expect(flightGate(w, "a", "buy")).toBe(true);
    expect(said).toEqual([FLY_BUSY_TEXT]);
  });

  it("dưới đất thì không nhắc", () => {
    const { w } = setup();
    const said: string[] = [];
    w.events.toast = (_sid, t) => void said.push(t.text);
    expect(flightGate(w, "a", "buy")).toBe(false);
    expect(said).toEqual([]);
  });
});
