import {
  getMap,
  THE_CUC_EVENTS,
  THE_CUC_NOTICE_MS,
  THE_CUC_SLOT_MS,
  type TheCucDef,
} from "@tien-gioi/shared";
import { describe, expect, it } from "vitest";
import { dealMonsterDamage } from "./combat";
import { topUpMonsters } from "./monsters";
import { tickTheCuc } from "./the-cuc";
import { THU_TRIEU_BASE, THU_TRIEU_PER_PLAYER, thuTrieuKinds } from "./thu-trieu";
import { addPlayer, makeWorld } from "./test-helpers";

const def: TheCucDef = {
  id: "trieu",
  loai: "thu_trieu",
  title: "Thú triều",
  bao: "Thú tới.",
  mapId: "lac_ha",
  durationMin: 25,
  weight: 1,
};
const START = 500 * THE_CUC_SLOT_MS;
const OPEN = START + THE_CUC_NOTICE_MS;
const END = OPEN + 25 * 60_000;

function setup(first = START) {
  const t = makeWorld();
  t.w.theCuc = { events: [def] };
  const at = (ms: number) => {
    t.w.now = ms;
    tickTheCuc(t.w);
  };
  at(first);
  const p = addPlayer(t.w, "a");
  const trieu = () => [...t.w.mctrl].filter(([, mc]) => mc.trieu).map(([id]) => id);
  const killAll = (by = "a") => {
    for (const id of trieu())
      dealMonsterDamage(t.w, id, t.w.state.monsters.get(id)!, by, 1e9, false);
  };
  return { ...t, ...p, at, trieu, killAll };
}

describe("thú triều", () => {
  it("sinh đợt đầu ngoài khu an toàn, không chiếm chỗ quái thường", () => {
    const t = setup();
    expect(t.trieu()).toEqual([]);
    t.at(OPEN);
    expect(t.trieu()).toHaveLength(THU_TRIEU_BASE + THU_TRIEU_PER_PLAYER);
    for (const id of t.trieu()) {
      const m = t.w.state.monsters.get(id)!;
      expect(t.w.map.inSafe(m.x, m.y)).toBe(false);
    }
    const kind = thuTrieuKinds(t.w)[0]!.id;
    const count = () =>
      [...t.w.state.monsters].filter(([id, m]) => m.kind === kind && !t.w.mctrl.get(id)!.trieu)
        .length;
    for (let i = 0; i < 200; i++) topUpMonsters(t.w);
    expect(count()).toBe(t.w.map.monsterCapOf(kind));
  });

  it("thắng ba đợt: thưởng một lần; quái không cho gì khi chết", () => {
    const t = setup();
    t.at(OPEN);
    const { exp, expMax } = t.p;
    const idle = addPlayer(t.w, "b"); // không góp: không thưởng
    t.killAll();
    expect(t.p.exp).toBe(exp);
    expect(t.c.coin ?? 0).toBe(0);
    t.at(OPEN + 7 * 60_000);
    t.killAll();
    t.at(OPEN + 14 * 60_000);
    t.killAll();
    t.at(OPEN + 14 * 60_000 + 1000);
    expect(t.p.exp).toBe(exp + Math.round((expMax * 2) / 100));
    expect(t.c.coin).toBe(20);
    expect(idle.p.exp).toBe(0);
    expect(t.w.theCuc!.thuTrieu).toBeUndefined();
    t.at(OPEN + 15 * 60_000);
    expect(t.p.exp).toBe(exp + Math.round((expMax * 2) / 100));
    expect(t.trieu()).toEqual([]);
  });

  it("hết giờ: quái biến mất, không thưởng", () => {
    const t = setup();
    t.at(OPEN);
    const exp = t.p.exp;
    t.killAll();
    t.at(OPEN + 7 * 60_000);
    t.at(END);
    expect(t.trieu()).toEqual([]);
    expect(t.p.exp).toBe(exp);
  });

  it("phòng dựng giữa lượt thì bỏ lượt đó", () => {
    const t = setup(OPEN + 60_000);
    t.at(OPEN + 61_000);
    expect(t.trieu()).toEqual([]);
  });

  it.each(["limbo", "travelling", "ghost"] as const)("%s lúc chốt: mất phần thưởng", (state) => {
    const t = setup();
    t.at(OPEN);
    const exp = t.p.exp;
    for (const min of [0, 7, 14]) {
      t.at(OPEN + min * 60_000);
      t.killAll();
    }
    if (state === "limbo") t.c.limbo = {} as NonNullable<typeof t.c.limbo>;
    else if (state === "travelling") t.c.travelling = true;
    else t.w.ghosts.add("a");
    t.at(OPEN + 14 * 60_000 + 1000);
    expect(t.w.theCuc!.thuTrieu).toBeUndefined();
    expect(t.p.exp).toBe(exp);
    expect(t.c.coin ?? 0).toBe(0);
  });
});

describe("bảo vật xuất thế", () => {
  const baoVat: TheCucDef = { ...def, id: "bao_vat", loai: "bao_vat", title: "Bảo vật" };

  function setupBaoVat() {
    const t = setup();
    t.w.theCuc!.events = [baoVat];
    t.at(OPEN);
    const id = t.trieu()[0]!;
    return { ...t, id, m: t.w.state.monsters.get(id)! };
  }

  it("một thủ vệ xa trấn, khí huyết bằng một đợt, không sinh thêm đợt", () => {
    const t = setupBaoVat();
    const kind = thuTrieuKinds(t.w).at(-1)!;
    expect(t.trieu()).toEqual([t.id]);
    expect(t.m.kind).toBe(kind.id);
    expect(t.m.maxHp).toBe(kind.hp * (THU_TRIEU_BASE + THU_TRIEU_PER_PLAYER));
    expect(t.m.hp).toBe(t.m.maxHp);
    expect(t.w.map.inSafe(t.m.x, t.m.y, 160)).toBe(false);
    t.at(OPEN + 7 * 60_000);
    expect(t.trieu()).toEqual([t.id]);
  });

  it("hạ thủ vệ: người góp đủ được thưởng một lần, người góp thiếu thì không", () => {
    const t = setupBaoVat();
    const weak = addPlayer(t.w, "b");
    const { exp, expMax } = t.p;
    const nguong = thuTrieuKinds(t.w).at(-1)!.hp;
    dealMonsterDamage(t.w, t.id, t.m, "b", nguong - 1, false);
    t.killAll();
    t.at(OPEN + 1000);
    t.at(OPEN + 2000);
    expect(t.p.exp).toBe(exp + Math.round((expMax * 2) / 100));
    expect(t.c.coin).toBe(20);
    expect(weak.p.exp).toBe(0);
    expect(weak.c.coin ?? 0).toBe(0);
    expect(t.w.theCuc!.thuTrieu).toBeUndefined();
  });

  it("hết giờ: thủ vệ biến mất, không thưởng", () => {
    const t = setupBaoVat();
    const exp = t.p.exp;
    t.at(END);
    expect(t.trieu()).toEqual([]);
    expect(t.p.exp).toBe(exp);
  });

  it("bản đồ nào trong bảng có bảo vật cũng sinh được thủ vệ", () => {
    const maps = THE_CUC_EVENTS.filter((e) => e.loai === "bao_vat").map((e) => e.mapId);
    expect(maps.length).toBeGreaterThan(0);
    for (const mapId of maps)
      for (let i = 0; i < 20; i++) {
        const t = makeWorld(getMap(mapId)!);
        t.w.theCuc = { events: [{ ...baoVat, mapId }] };
        for (const ms of [START, OPEN]) {
          t.w.now = ms;
          tickTheCuc(t.w);
        }
        expect([...t.w.mctrl.values()].filter((mc) => mc.trieu)).toHaveLength(1);
      }
  });
});
