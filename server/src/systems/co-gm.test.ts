// Cờ tính năng đặt `gm` (QUYET_DINH_M3 mục 145): chỉ tài khoản GM dùng được, người thường chơi y như khi cờ tắt.
import {
  DOAT_XA_EVENTS,
  DONG_PHU_MIN_REALM,
  DONG_PHU_PRICE,
  KY_NGO_EVENTS,
  LINH_THU,
  MONSTERS,
  NPC_BY_ID,
  countItem,
  TRAN_BAN_RECIPES,
  TRAN_PHAP,
  SHOP_BY_NPC,
  type LinhDuocDef,
} from "@tien-gioi/shared";
import { describe, expect, it } from "vitest";
import { dongPhuRuntimeOf } from "./dong-phu-config";
import { onDongPhu } from "./dong-phu";
import { featureFlagNotices, featureFlagWarnings } from "./feature-flags";
import { forceKyNgo, onKyNgoChoose, supported, tickKyNgo } from "./ky-ngo";
import { kyNgoRuntimeOf } from "./ky-ngo-config";
import { kyNgoFor } from "./ky-ngo-for";
import { partyAnswer, partyInvite } from "./party";
import { applyLinhThu, eggLocked, onLinhThu } from "./linh-thu";
import { linhThuRuntimeOf } from "./linh-thu-config";
import { buy } from "./shop";
import { sendLifeNow, setThoNguyen } from "./tho-nguyen-msg";
import { tickWorld } from "./tick";
import { tickMonsters } from "./monsters";
import { craft } from "./npc";
import { onTranPhap, sendTranZones, tranPct, tranSlow } from "./tran-phap";
import { tranPhapRuntimeOf } from "./tran-phap-config";
import { addMonster, addPlayer, makeWorld } from "./test-helpers";
import { gainThucHai, sendThanThuc } from "./than-thuc";

const HERBS: LinhDuocDef[] = [
  { id: "co", itemId: "hoi_huyet_dan", seedCost: 30, growHours: 2, qty: 2 },
];
const tick = () => new Promise((r) => setTimeout(r, 0));

function setup(snapshotOk = true) {
  const t = makeWorld();
  const { w } = t;
  const join = (sid: string) => {
    const { p, c } = addPlayer(w, sid, DONG_PHU_MIN_REALM);
    c.identity = { ...c.identity, accountId: `id-${sid}` };
    p.x = w.map.townPx.x;
    p.y = w.map.townPx.y;
    c.coin = DONG_PHU_PRICE + 100;
    return { p, c };
  };
  const gm = join("gm");
  const other = join("ng");
  const snaps: string[] = [];
  w.gm = {
    accounts: new Set(["id-gm"]),
    send: () => {},
    snapshot: async (sid) => {
      snaps.push(sid);
      if (!snapshotOk) return false;
      const c = w.ctrl.get(sid)!;
      // chụp TRƯỚC mọi thay đổi: ghi lại số dư lúc chụp để test kiểm thứ tự
      c.save = { ...c.save, gmSnapshot: { coin: c.coin } as never };
      return true;
    },
    restore: async () => true,
    grantCosmetic: async () => "added",
    travel: async () => true,
  };
  return { ...t, gm, other, snaps };
}

describe("đọc cờ", () => {
  it("gm / on / off cho động phủ và đoạt xá", () => {
    expect(dongPhuRuntimeOf({ DONG_PHU: "GM " }, HERBS)?.gmOnly).toBe(true);
    expect(dongPhuRuntimeOf({ DONG_PHU: "on" }, HERBS)?.gmOnly).toBeUndefined();
    expect(dongPhuRuntimeOf({ DONG_PHU: "gmm" }, HERBS)).toBeUndefined();
    expect(kyNgoRuntimeOf({ DOAT_XA: "off" })).toBeUndefined();
    expect(kyNgoRuntimeOf({ DOAT_XA: "on" })?.gm).toBeUndefined();
    const only = kyNgoRuntimeOf({ DOAT_XA: "gm" })!;
    expect([only.gmOnly, only.events.length, only.stats]).toEqual([true, 0, false]);
    expect(only.gm!.events).toEqual(DOAT_XA_EVENTS);
    const both = kyNgoRuntimeOf({ KY_NGO: "on", DOAT_XA: "gm" })!;
    expect(both.gmOnly).toBeUndefined();
    expect(both.events).toEqual(KY_NGO_EVENTS);
    expect(both.gm!.events).toEqual([...KY_NGO_EVENTS, ...DOAT_XA_EVENTS]);
  });

  it("log khởi động nói rõ chỉ GM, không cảnh báo", () => {
    for (const name of ["DONG_PHU", "DOAT_XA"]) {
      expect(featureFlagNotices({ [name]: "gm" })).toEqual([
        expect.stringContaining(`BẬT CHỈ CHO GM (${name})`),
      ]);
      expect(featureFlagWarnings({ [name]: "gm" })).toEqual([]);
    }
    expect(featureFlagWarnings({ KY_NGO: "gm" })).toHaveLength(1);
  });
});

describe("DONG_PHU=gm", () => {
  it("người thường y như cờ tắt: không trả lời, không trừ tiền, không ghi hồ sơ", async () => {
    const s = setup();
    s.w.dongPhu = dongPhuRuntimeOf({ DONG_PHU: "gm" }, HERBS);
    for (const msg of [{ op: "state" }, { op: "open" }]) onDongPhu(s.w, "ng", msg);
    await tick();
    expect(s.dongPhus).toEqual([]);
    expect(s.other.c.coin).toBe(DONG_PHU_PRICE + 100);
    expect(s.other.c.save.dongPhu).toBeUndefined();
    expect(s.snaps).toEqual([]);
  });

  it("GM: xem thì không đánh dấu; mở thì chụp TRƯỚC khi trừ tiền rồi đánh dấu", async () => {
    const s = setup();
    s.w.dongPhu = dongPhuRuntimeOf({ DONG_PHU: "gm" }, HERBS);
    onDongPhu(s.w, "gm", { op: "state" });
    expect(s.dongPhus).toHaveLength(1);
    expect(s.gm.c.save.gmUsed).toBeUndefined();
    onDongPhu(s.w, "gm", { op: "open" });
    await tick();
    expect(s.gm.c.save.gmUsed).toBe(true);
    expect(s.gm.c.save.gmSnapshot).toEqual({ coin: DONG_PHU_PRICE + 100 });
    expect(s.gm.c.coin).toBe(100);
    expect(s.gm.c.save.dongPhu).toBeDefined();
    onDongPhu(s.w, "gm", { op: "plant", plot: 0, herbId: "co" });
    expect(s.gm.c.coin).toBe(70); // đã đánh dấu: làm ngay
    expect(s.snaps).toEqual(["gm"]);
  });

  it("GM đang trong đội thì rời đội khi bắt đầu dùng", async () => {
    const s = setup();
    s.w.dongPhu = dongPhuRuntimeOf({ DONG_PHU: "gm" }, HERBS);
    const name = (sid: string) => s.w.state.players.get(sid)!.name;
    partyInvite(s.w, "ng", name("gm"));
    partyAnswer(s.w, "gm", name("ng"), true);
    expect(s.w.parties.partyIdOf(name("gm").toLowerCase())).toBeDefined();
    onDongPhu(s.w, "gm", { op: "open" });
    await tick();
    expect(s.w.parties.partyIdOf(name("gm").toLowerCase())).toBeUndefined();
  });

  it("không chụp được thì không làm", async () => {
    const s = setup(false);
    s.w.dongPhu = dongPhuRuntimeOf({ DONG_PHU: "gm" }, HERBS);
    onDongPhu(s.w, "gm", { op: "open" });
    await tick();
    expect(s.gm.c.coin).toBe(DONG_PHU_PRICE + 100);
    expect(s.gm.c.save.dongPhu).toBeUndefined();
    expect(s.gm.c.save.gmUsed).toBeUndefined();
  });

  it("`on` giữ nguyên cho mọi người, không chụp ai", () => {
    const s = setup();
    s.w.dongPhu = dongPhuRuntimeOf({ DONG_PHU: "on" }, HERBS);
    onDongPhu(s.w, "ng", { op: "open" });
    expect(s.other.c.save.dongPhu).toBeDefined();
    expect(s.other.c.save.gmUsed).toBeUndefined();
    expect(s.snaps).toEqual([]);
  });
});

describe("DOAT_XA=gm", () => {
  const event = DOAT_XA_EVENTS.find(
    (e) => supported(e, true) && e.choices.some((c) => !c.requires),
  )!;
  const choiceId = event.choices.find((c) => !c.requires)!.id;

  it("người thường y như cờ tắt: không hộp, không chỉ số, không ghi hồ sơ", async () => {
    const s = setup();
    s.w.kyNgo = kyNgoRuntimeOf({ DOAT_XA: "gm" })!;
    const { p, c } = s.other;
    expect(kyNgoFor(s.w, c)).toBeNull();
    c.life.playMs = 10 ** 9;
    tickKyNgo(s.w, "ng", p, c);
    gainThucHai(s.w, "ng", p, c, { thanThuc: 2 }, "tanHon");
    sendThanThuc(s.w, "ng");
    await tick();
    expect(forceKyNgo(s.w, "ng", event.id)).toBe("Kỳ ngộ đang tắt.");
    expect([c.kyNgo, c.save.kyNgo, c.save.thanThuc]).toEqual([undefined, undefined, undefined]);
    expect([s.kyNgoOffers, s.thanThucs, s.snaps]).toEqual([[], [], []]);
  });

  it("GM: cộng thần thức chỉ sau khi đã chụp và đánh dấu", async () => {
    const s = setup();
    s.w.kyNgo = kyNgoRuntimeOf({ DOAT_XA: "gm" })!;
    const { p, c } = s.gm;
    gainThucHai(s.w, "gm", p, c, { thanThuc: 2 }, "tanHon");
    expect(c.save.thanThuc).toBeUndefined();
    await tick();
    expect(c.save.gmUsed).toBe(true);
    expect(s.snaps).toEqual(["gm"]);
    expect(c.thanThuc?.thanThuc).toBe(2);
  });

  it("GM: trả lời sự kiện đoạt xá thì chụp trước; bấm hai lần chỉ chọn một lần", async () => {
    const s = setup();
    s.w.kyNgo = kyNgoRuntimeOf({ DOAT_XA: "gm" })!;
    const { p, c } = s.gm;
    p.x = 64; // ngoài hoang
    p.y = 64;
    if (event.noi === "tran") {
      p.x = s.w.map.townPx.x;
      p.y = s.w.map.townPx.y;
    }
    expect(forceKyNgo(s.w, "gm", event.id)).toBeNull();
    onKyNgoChoose(s.w, "gm", { eventId: event.id, choiceId });
    onKyNgoChoose(s.w, "gm", { eventId: event.id, choiceId });
    expect(c.kyNgo?.offer).toBeDefined(); // chưa chụp xong thì chưa trao gì
    await tick();
    expect(c.save.gmUsed).toBe(true);
    expect(c.kyNgo?.offer).toBeUndefined();
    expect(s.snaps).toEqual(["gm"]);
  });

  it("KY_NGO=on + DOAT_XA=gm: người thường chỉ có bảng dọc đường, GM có cả hai", () => {
    const s = setup();
    s.w.kyNgo = kyNgoRuntimeOf({ KY_NGO: "on", DOAT_XA: "gm" })!;
    expect(kyNgoFor(s.w, s.other.c)!.events).toEqual(KY_NGO_EVENTS);
    expect(kyNgoFor(s.w, s.other.c)!.stats).toBe(false);
    expect(kyNgoFor(s.w, s.gm.c)!.stats).toBe(true);
    expect(forceKyNgo(s.w, "ng", event.id)).toBe("Không có sự kiện hợp ở chỗ này.");
  });
});

describe("LINH_THU=gm", () => {
  const kind = LINH_THU[0]!;
  const egg = kind.eggItemId;
  function field() {
    const s = setup();
    s.w.linhThu = linhThuRuntimeOf({ LINH_THU: "gm" }, LINH_THU);
    return s;
  }
  const saved = { pets: [{ id: kind.id, exp: 0 }], active: kind.id, egg: null, day: "", fed: 0 };

  it("đọc cờ", () => {
    expect(linhThuRuntimeOf({ LINH_THU: "gm" }, LINH_THU)?.gmOnly).toBe(true);
    expect(linhThuRuntimeOf({ LINH_THU: "on" }, LINH_THU)?.gmOnly).toBeUndefined();
    expect(featureFlagWarnings({ LINH_THU: "gm", DONG_PHU: "gm" })).toEqual([]);
    expect(featureFlagWarnings({ LINH_THU: "on", DONG_PHU: "gm" })).toHaveLength(1);
    expect(featureFlagWarnings({ LINH_THU: "gm" })).toHaveLength(1);
  });

  it("người thường y như cờ tắt: không trả lời, thú đã lưu không đi theo, không phát trứng", async () => {
    const s = field();
    const { p, c } = s.other;
    c.save = { ...c.save, linhThu: saved };
    onLinhThu(s.w, "ng", { op: "state" });
    applyLinhThu(s.w, "ng");
    await tick();
    expect(s.linhThus).toEqual([]);
    expect([p.pet, c.petEffect]).toEqual(["", undefined]);
    expect(eggLocked(s.w, egg, c)).toBe(true);
    expect(eggLocked(s.w, "hoi_huyet_dan", c)).toBe(false);
    expect(s.snaps).toEqual([]);
  });

  it("GM: chưa đánh dấu thì thú đã lưu không đi theo, không nhận trứng; đổi gì đó thì chụp trước", async () => {
    const s = field();
    const { p, c } = s.gm;
    c.save = { ...c.save, linhThu: saved };
    applyLinhThu(s.w, "gm");
    expect(p.pet).toBe("");
    expect(eggLocked(s.w, egg, c)).toBe(true);
    onLinhThu(s.w, "gm", { op: "state" });
    expect(s.linhThus).toHaveLength(1);
    expect(c.save.gmUsed).toBeUndefined();
    onLinhThu(s.w, "gm", { op: "follow", id: kind.id });
    await tick();
    expect(s.snaps).toEqual(["gm"]);
    expect(c.save.gmUsed).toBe(true);
    expect(p.pet).toBe(kind.id);
    expect(eggLocked(s.w, egg, c)).toBe(false);
    p.pet = "";
    applyLinhThu(s.w, "gm"); // vào phòng khác
    expect(p.pet).toBe(kind.id);
  });

  it("GM mua trứng lần đầu: chụp rồi mới trừ tiền; người thường không mua được", async () => {
    const npc = Object.entries(SHOP_BY_NPC).flatMap(([id, shop]) => {
      const item = shop.itemIds.find((i) => LINH_THU.some((d) => d.eggItemId === i));
      return item ? [{ id, item }] : [];
    })[0]!;
    const s = field();
    const at = NPC_BY_ID[npc.id]!;
    for (const who of [s.gm, s.other]) {
      who.p.x = at.x;
      who.p.y = at.y;
      who.c.coin = 100_000;
    }
    buy(s.w, "ng", npc.id, npc.item, 1);
    await tick();
    expect(s.other.c.coin).toBe(100_000);
    expect(s.snaps).toEqual([]);
    buy(s.w, "gm", npc.id, npc.item, 1);
    expect(s.gm.c.coin).toBe(100_000);
    await tick();
    expect(s.gm.c.save.gmSnapshot).toEqual({ coin: 100_000 });
    expect(s.gm.c.coin).toBeLessThan(100_000);
    expect(s.gm.c.inv.some((x) => x?.itemId === npc.item)).toBe(true);
  });
});

describe("TRAN_PHAP=gm", () => {
  const item = (loai: string) => TRAN_PHAP.find((d) => d.loai === loai)!.itemId;
  function field() {
    const s = setup();
    s.w.tranPhap = tranPhapRuntimeOf({ TRAN_PHAP: "gm" }, TRAN_PHAP);
    const x = s.w.map.townPx.x + 900;
    for (const who of [s.gm, s.other]) {
      who.p.x = x;
      who.p.expMax = 1e9;
      who.c.inv.fill(null);
    }
    const place = async (sid: "gm" | "ng", loai: string) => {
      const c = s.w.ctrl.get(sid)!;
      c.inv[0] = { itemId: item(loai), qty: 1 };
      onTranPhap(s.w, sid, { op: "place", itemId: item(loai) });
      await tick();
    };
    return { ...s, x, y: s.gm.p.y, place };
  }

  it("đọc cờ", () => {
    expect(tranPhapRuntimeOf({ TRAN_PHAP: "gm" }, TRAN_PHAP)?.gmOnly).toBe(true);
    expect(tranPhapRuntimeOf({ TRAN_PHAP: "on" }, TRAN_PHAP)?.gmOnly).toBeUndefined();
    expect(featureFlagWarnings({ TRAN_PHAP: "gm" })).toEqual([]);
  });

  it("người thường y như cờ tắt: không ảnh chụp, không đặt được, không mất đồ", async () => {
    const s = field();
    sendTranZones(s.w, "ng");
    await s.place("ng", "tu_linh");
    expect(s.tranZones).toEqual([]);
    expect(s.w.tranPhap!.zones.size).toBe(0);
    expect(countItem(s.other.c.inv, item("tu_linh"))).toBe(1);
    expect(s.snaps).toEqual([]);
    sendTranZones(s.w, "gm");
    expect(s.tranZones.map((z) => z.sid)).toEqual(["gm"]);
  });

  it("GM đặt trận: chụp trước; chỉ chính GM được hưởng, đồng môn thì không; trả bản chụp rồi thì thôi", async () => {
    const s = field();
    s.gm.p.sect = s.other.p.sect = "abc";
    await s.place("gm", "tu_linh");
    expect(s.snaps).toEqual(["gm"]);
    expect(s.gm.c.save.gmUsed).toBe(true);
    expect(s.w.tranPhap!.zones.size).toBe(1);
    expect(tranPct(s.w, "gm", "tu_linh")).toBeGreaterThan(0);
    expect(tranPct(s.w, "ng", "tu_linh")).toBe(0);
    s.gm.c.save = { ...s.gm.c.save, gmUsed: undefined };
    expect(tranPct(s.w, "gm", "tu_linh")).toBe(0);
  });

  const melee = MONSTERS.find((d) => !d.behavior && !d.slam && !d.boss && d.aggro > 0)!.id;

  it("khốn trận của GM chỉ làm chậm quái RIÊNG của GM, kể cả trong vòng tick thật", async () => {
    const run = async (only: string | undefined) => {
      const s = field();
      await s.place("gm", "khon_tran");
      s.other.p.x += 5000;
      s.gm.p.x = s.x + 90;
      const { m, mc } = addMonster(s.w, melee, s.x, s.y);
      mc.only = only;
      mc.target = "gm";
      tickMonsters(s.w, 0.05);
      return { s, moved: m.x - s.x };
    };
    const mine = await run("gm");
    const common = await run(undefined);
    expect(mine.moved).toBeGreaterThan(0);
    expect(mine.moved).toBeLessThan(common.moved * 0.95);
    const { s } = common;
    expect(tranSlow(s.w, s.x, s.y)).toBe(1);
    expect(tranSlow(s.w, s.x, s.y, "ng")).toBe(1);
    expect(tranSlow(s.w, s.x, s.y, "gm")).toBeLessThan(1);
  });

  it("chế trận bàn: người thường bị từ chối, GM chụp TRƯỚC khi trừ nguyên liệu", async () => {
    const s = field();
    const rc = TRAN_BAN_RECIPES[0]!;
    const npc = NPC_BY_ID[rc.npcId]!;
    for (const who of [s.gm, s.other]) {
      who.p.x = npc.x;
      who.p.y = npc.y;
      who.c.coin = 100_000;
      rc.inputs.forEach((g, i) => (who.c.inv[i] = { ...g }));
    }
    craft(s.w, "ng", rc.id);
    await tick();
    expect(s.other.c.coin).toBe(100_000);
    expect(countItem(s.other.c.inv, rc.output.itemId)).toBe(0);
    expect(s.snaps).toEqual([]);
    craft(s.w, "gm", rc.id);
    expect(s.gm.c.coin).toBe(100_000);
    await tick();
    expect(s.gm.c.save.gmSnapshot).toEqual({ coin: 100_000 });
    expect(s.gm.c.coin).toBeLessThan(100_000);
    expect(countItem(s.gm.c.inv, rc.output.itemId)).toBe(1);
  });
});

describe("THO_NGUYEN=gm", () => {
  function field() {
    const s = setup();
    setThoNguyen(s.w, { THO_NGUYEN: "gm" });
    for (const who of [s.gm, s.other]) {
      who.p.x = s.w.map.townPx.x + 900; // ngoài trấn
      // gần hết thọ Phàm Nhân: tóc bạc mức cao nhất
      who.c.life = { ...who.c.life, ageMy: 1_000_000 };
    }
    const run = (ms: number) => {
      for (let left = ms; left > 0; left -= 50) {
        s.w.now += 50;
        tickWorld(s.w, 50);
      }
    };
    return { ...s, run };
  }

  it("đọc cờ", () => {
    const s = setup();
    setThoNguyen(s.w, { THO_NGUYEN: "gm" });
    expect([s.w.thoNguyen, s.w.thoGmOnly]).toEqual(["show", true]);
    setThoNguyen(s.w, { THO_NGUYEN: "show" });
    expect([s.w.thoNguyen, s.w.thoGmOnly]).toEqual(["show", false]);
    setThoNguyen(s.w, {});
    expect([s.w.thoNguyen, s.w.thoGmOnly]).toEqual(["off", false]);
    expect(featureFlagNotices({ THO_NGUYEN: "gm" })).toEqual([
      expect.stringContaining("CHỈ CHO GM"),
    ]);
  });

  it("người thường y như cờ tắt: không già, không tin thọ nguyên, tóc không bạc", () => {
    const s = field();
    const { p, c } = s.other;
    sendLifeNow(s.w, "ng", p, c);
    s.run(1000);
    expect(c.life.ageMy).toBe(1_000_000);
    expect(p.grey).toBe(0);
    expect(c.lifeSent).toBeUndefined();
  });

  it("GM chưa đánh dấu thì không già; đã đánh dấu thì già và bạc; trả bản chụp thì tóc đen", () => {
    const s = field();
    const { p, c } = s.gm;
    s.run(1000);
    expect([c.life.ageMy, p.grey]).toEqual([1_000_000, 0]);
    expect(c.lifeSent).toBeDefined(); // GM thấy tuổi của mình
    expect(c.save.gmUsed).toBeUndefined(); // chỉ đứng đó thì không bị đánh dấu
    expect(s.snaps).toEqual([]);
    c.save = { ...c.save, gmUsed: true };
    s.run(1000);
    expect(c.life.ageMy).toBeGreaterThan(1_000_000);
    expect(p.grey).toBeGreaterThan(0);
    c.save = { ...c.save, gmUsed: undefined };
    s.run(100);
    expect(p.grey).toBe(0);
  });
});
