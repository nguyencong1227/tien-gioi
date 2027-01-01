import { getMap, DEFAULT_MAP_ID, MONSTER_BY_ID } from "@tien-gioi/shared";
import { describe, expect, it } from "vitest";
import { dealMonsterDamage } from "./combat";
import { duelChallenge } from "./duel";
import { isGmTainted } from "./gm-guard";
import { profileRowOf } from "../store";
import type { World } from "../world";
import {
  sectAnswer,
  sectCreate,
  sectDeposit,
  sectInvite,
  sectQuestAccept,
  sectQuestTurnIn,
  sectShopBuy,
  sectVaultDeposit,
  sectVaultWithdraw,
  sectWithdraw,
} from "./sect";
import { onTranPhap } from "./tran-phap";
import { giveItem } from "./inventory";
import { dropItem, releaseLootOwner, spawnLoot, tickLoot } from "./loot";
import { placeMonster } from "./monster-place";
import { partyInvite } from "./party";
import { addPlayer, makeWorld } from "./test-helpers";

function setup() {
  const m = makeWorld(getMap(DEFAULT_MAP_ID)!);
  const w = m.w;
  const gm = addPlayer(w, "gm", 4, 0).p;
  const other = addPlayer(w, "ng", 1, 0).p;
  w.ctrl.get("gm")!.save.gmUsed = true;
  other.x = gm.x + 20;
  other.y = gm.y;
  const monster = (id = "lang") => {
    const mid = placeMonster(w, MONSTER_BY_ID[id]!, gm.x + 40, gm.y);
    return { mid, mon: w.state.monsters.get(mid)!, mc: w.mctrl.get(mid)! };
  };
  return { w, events: m, gm, other, monster };
}

describe("cách ly nhân vật GM (mục 141 điểm 3)", () => {
  it("dấu đã dùng GM hoặc đang trong GM_ACCOUNTS đều tính", () => {
    const { w } = setup();
    expect(isGmTainted(w.ctrl.get("gm"))).toBe(true);
    expect(isGmTainted(w.ctrl.get("ng"))).toBe(false);
    w.ctrl.get("ng")!.save.gmListed = true;
    expect(isGmTainted(w.ctrl.get("ng"))).toBe(true);
  });

  it("không vứt được đồ xuống đất", () => {
    const { w } = setup();
    giveItem(w, "gm", "hoi_huyet_dan", 3);
    dropItem(w, "gm", 0);
    expect(w.state.loot.size).toBe(0);
    expect(w.ctrl.get("gm")!.inv[0]?.qty).toBe(3);
  });

  it("quái GM đã đánh: người khác không nhận tu vi, không nhặt được gì, không loan tin", () => {
    const { w, other, monster, events } = setup();
    const { mid, mon } = monster("thanh_xa"); // trùm: có loan tin khi người thường hạ
    dealMonsterDamage(w, mid, mon, "ng", mon.hp - 1, false);
    dealMonsterDamage(w, mid, mon, "gm", 5, false);
    expect(w.state.monsters.has(mid)).toBe(false);
    expect(other.exp).toBe(0);
    expect(w.ctrl.get("ng")!.coin).toBe(0);
    for (const l of w.state.loot.values()) expect(l.owner).toBe("gm");
    expect(events.sys).toEqual([]);
  });

  it("đồ từ quái GM hạ không bao giờ thành của chung, GM rời phòng thì biến mất", () => {
    const { w, monster } = setup();
    let guard = 0;
    while (w.state.loot.size === 0 && guard++ < 500) {
      const { mid, mon } = monster();
      dealMonsterDamage(w, mid, mon, "gm", mon.hp, false);
    }
    expect(w.state.loot.size).toBeGreaterThan(0);
    w.now += 60_000 - 1;
    tickLoot(w);
    for (const l of w.state.loot.values()) expect(l.owner).toBe("gm");
    releaseLootOwner(w, "gm");
    expect(w.state.loot.size).toBe(0);
  });

  it("đồ tràn túi của GM (spawnLoot đứng tên GM) không bao giờ thành của chung; của người thường thì có", () => {
    const { w, gm, other } = setup();
    const ofGm = spawnLoot(w, "hoi_huyet_dan", 1, gm.x, gm.y, "gm");
    const ofOther = spawnLoot(w, "hoi_huyet_dan", 1, other.x, other.y, "ng");
    w.now += 60_000 - 1;
    tickLoot(w);
    expect(w.state.loot.get(ofGm)!.owner).toBe("gm");
    expect(w.state.loot.get(ofOther)!.owner).toBe("");
    releaseLootOwner(w, "gm");
    expect(w.state.loot.has(ofGm)).toBe(false);
    expect(w.state.loot.has(ofOther)).toBe(true);
  });

  it("GM đánh quái còn 1 HP rồi rời phòng, người khác kết liễu thì không được gì", () => {
    const { w, other, monster } = setup();
    const { mid, mon } = monster();
    dealMonsterDamage(w, mid, mon, "gm", mon.hp - 1, false);
    releaseLootOwner(w, "gm");
    w.state.players.delete("gm");
    w.ctrl.delete("gm");
    const exp = other.exp;
    dealMonsterDamage(w, mid, mon, "ng", mon.hp, false);
    expect(other.exp).toBe(exp);
    expect(w.state.loot.size).toBe(0);
  });

  it("quái hồi phục (damageBy bị xoá) thì người khác lại được thưởng như thường", () => {
    const { w, other, monster } = setup();
    const { mid, mon, mc } = monster();
    dealMonsterDamage(w, mid, mon, "gm", 1, false);
    mc.damageBy.clear();
    dealMonsterDamage(w, mid, mon, "ng", mon.hp, false);
    expect(other.exp).toBeGreaterThan(0);
  });

  it("không vào đội, không thách đấu người thường", () => {
    const { w, events } = setup();
    partyInvite(w, "gm", "ng");
    partyInvite(w, "ng", "gm");
    expect(events.invited).toEqual([]);
    duelChallenge(w, "gm", { name: "ng" });
    duelChallenge(w, "ng", { name: "gm" });
    expect(events.duelInvites).toEqual([]);
  });

  it("không đụng vào tiến độ chung: trùm thế giới, thú triều không mất máu vì GM", () => {
    const { w, monster } = setup();
    for (const flag of ["wboss", "trieu"] as const) {
      const { mid, mon, mc } = monster("thanh_xa");
      mc[flag] = true;
      const hp = mon.hp;
      dealMonsterDamage(w, mid, mon, "gm", 10, false);
      expect(mon.hp, flag).toBe(hp);
    }
  });

  it("tông môn (lập, mời, nộp, kho, nhiệm vụ, cửa hàng) và trận pháp từ chối GM, không từ chối người thường", async () => {
    const { w } = setup();
    const toasts: Array<{ sid: string; text: string }> = [];
    w.events.toast = (sid, m) => void toasts.push({ sid, text: m.text });
    const refused = (sid: string) =>
      toasts.filter((t) => t.sid === sid && t.text.startsWith("Nhân vật GM")).length;
    const doors = {
      sectCreate,
      sectInvite,
      sectAnswer: (w: World, sid: string) => sectAnswer(w, sid, {}, true),
      sectDeposit,
      sectWithdraw,
      sectVaultDeposit,
      sectVaultWithdraw,
      sectQuestAccept,
      sectQuestTurnIn,
      sectShopBuy,
      onTranPhap,
    };
    for (const [name, door] of Object.entries(doors)) {
      toasts.length = 0;
      await door(w, "gm", {});
      await door(w, "ng", {});
      expect(refused("gm"), name).toBe(1);
      expect(refused("ng"), name).toBe(0);
    }
  });

  it("hồ sơ GM bị đánh dấu cho bảng xếp hạng", () => {
    expect(profileRowOf({ name: "a", gmUsed: true })?.gm).toBe(true);
    expect(profileRowOf({ name: "a", gmListed: true })?.gm).toBe(true);
    expect(profileRowOf({ name: "a" })?.gm).toBeUndefined();
  });
});
