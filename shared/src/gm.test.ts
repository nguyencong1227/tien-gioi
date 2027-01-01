import { describe, expect, it } from "vitest";
import { GM_COIN_MAX, GM_HELP, isGmChat, parseGmChat, parseGmCommand, type GmCommand } from "./gm";
import { REALMS } from "./realms";
import { TOWER_FLOORS } from "./tower";

const CHAT: [string, GmCommand][] = [
  ["/gm realm 4", { op: "realm", realm: 4, tier: 0 }],
  ["/gm realm 1 8 500", { op: "realm", realm: 1, tier: 8, exp: 500 }],
  ["/gm coin 1000", { op: "coin", amount: 1000 }],
  ["/gm give hoi_huyet_dan 5", { op: "give", itemId: "hoi_huyet_dan", qty: 5 }],
  ["/gm cosmetic face_ngay_ngan", { op: "cosmetic", id: "face_ngay_ngan" }],
  ["/gm skills", { op: "skills" }],
  ["/gm goto lac_ha", { op: "goto", mapId: "lac_ha" }],
  ["/gm goto lac_ha 10 20", { op: "goto", mapId: "lac_ha", at: { kind: "point", x: 10, y: 20 } }],
  ["/gm goto lac_ha npc a_b", { op: "goto", mapId: "lac_ha", at: { kind: "npc", id: "a_b" } }],
  ["/gm dungeon linh_hu", { op: "dungeon", id: "linh_hu" }],
  ["/gm tower thu_mon 3", { op: "tower", npcId: "thu_mon", floor: 3 }],
  ["/gm god on", { op: "god", on: true }],
  ["/gm god off", { op: "god", on: false }],
  ["/gm heal", { op: "heal" }],
  ["/gm spawn lang", { op: "spawn", monsterId: "lang", count: 1 }],
  ["/gm kyngo", { op: "kyngo" }],
  ["/gm kyngo su_kien", { op: "kyngo", eventId: "su_kien" }],
  ["/gm ambush", { op: "ambush" }],
  ["/gm quest done", { op: "questStep" }],
  ["/gm quest jump nhap_the", { op: "questJump", questId: "nhap_the" }],
  ["/gm snapshot", { op: "snapshot" }],
  ["/gm restore", { op: "restore" }],
];

describe("hợp đồng lệnh GM (mục 141)", () => {
  it("dòng chat phân tích ra đúng lệnh, và lệnh đó qua được parseGmCommand nguyên vẹn", () => {
    for (const [text, cmd] of CHAT) {
      expect(parseGmChat(text), text).toEqual(cmd);
      expect(parseGmCommand(cmd), text).toEqual(cmd);
    }
  });

  it("mỗi lệnh đều có dòng trợ giúp", () => {
    for (const [text] of CHAT) {
      const verb = text.split(" ")[1]!;
      expect(
        GM_HELP.some((l) => l.startsWith(`/gm ${verb}`) || l.includes(`| ${verb}`)),
        verb,
      ).toBe(true);
    }
  });

  it("bỏ dữ liệu sai hình dạng hoặc ngoài khoảng", () => {
    const bad: unknown[] = [
      null,
      "heal",
      {},
      { op: "kick" },
      { op: "realm", realm: REALMS.length, tier: 0 },
      { op: "realm", realm: 0, tier: 1 },
      { op: "realm", realm: 1, tier: -1 },
      { op: "realm", realm: 1, tier: 0, exp: -1 },
      { op: "coin", amount: 0 },
      { op: "coin", amount: -5 },
      { op: "coin", amount: 1.5 },
      { op: "coin", amount: GM_COIN_MAX + 1 },
      { op: "coin", amount: "5" },
      { op: "give", itemId: "../x", qty: 1 },
      { op: "give", itemId: "a", qty: 1000 },
      { op: "goto", mapId: "lac_ha", at: { kind: "point", x: NaN, y: 0 } },
      { op: "goto", mapId: "lac_ha", at: { kind: "player", id: "a" } },
      { op: "tower", npcId: "a", floor: TOWER_FLOORS + 1 },
      { op: "god", on: "yes" },
      { op: "spawn", monsterId: "lang", count: 6 },
    ];
    for (const raw of bad) expect(parseGmCommand(raw), JSON.stringify(raw)).toBeNull();
  });

  it("trường thừa (vd nhắm người khác) không đi qua", () => {
    expect(parseGmCommand({ op: "coin", amount: 1, target: "ai_do" })).toEqual({
      op: "coin",
      amount: 1,
    });
  });

  it("chat sai cú pháp trả null; chỉ '/gm' đứng riêng mới là lệnh GM", () => {
    for (const t of ["/gm", "/gm coin", "/gm coin 1 2", "/gm god", "/gm god maybe", "/gm quest x"])
      expect(parseGmChat(t), t).toBeNull();
    expect(isGmChat("/gm")).toBe(true);
    expect(isGmChat("/gmx coin 1")).toBe(false);
    expect(isGmChat("xin /gm")).toBe(false);
    expect(parseGmChat("chào /gm heal")).toBeNull();
  });
});
