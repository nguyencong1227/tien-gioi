// Cờ tính năng đặt `gm` (QUYET_DINH_M3 mục 145): chỉ tài khoản GM dùng được, người thường chơi y như khi cờ tắt.
import {
  DOAT_XA_EVENTS,
  DONG_PHU_MIN_REALM,
  DONG_PHU_PRICE,
  KY_NGO_EVENTS,
  LINH_THU,
  NPC_BY_ID,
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
import { addPlayer, makeWorld } from "./test-helpers";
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
