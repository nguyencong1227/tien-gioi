// Kiểm lớp thuần của bảng GM (`gm-model.ts`): làm sạch tin máy chủ, xác nhận hai lần bấm, dựng lệnh từ chữ nhập, mọi lựa chọn trong ô chọn đều dựng được lệnh hợp lệ.
import { describe, expect, it } from "vitest";
import { GM_COIN_MAX, GM_QTY_MAX, GM_SPAWN_MAX, TOWER_FLOORS, REALMS } from "@tien-gioi/shared";
import {
  GM_COIN_PRESETS,
  GM_CONFIRM_MS,
  GM_CONFIRM_OPS,
  GM_RESULT_TEXT_MAX,
  GmConfirm,
  gmChipText,
  gmCmd,
  gmCosmeticOptions,
  gmDungeonOptions,
  gmKyNgoOptions,
  gmMapOptions,
  gmMonsterOptions,
  gmQuestOptions,
  gmRealmOptions,
  gmTierOptions,
  gmTowerOptions,
  parseGmResult,
  parseGmState,
} from "./gm-model";

describe("tin của máy chủ", () => {
  it("gmState: chỉ nhận đúng hai cờ boolean", () => {
    expect(parseGmState({ god: true, snapshot: false })).toEqual({ god: true, snapshot: false });
    expect(parseGmState({ god: false, snapshot: true, extra: 1 })).toEqual({
      god: false,
      snapshot: true,
    });
    for (const bad of [
      null,
      undefined,
      1,
      "x",
      {},
      { god: 1, snapshot: true },
      { god: true },
      { god: "true", snapshot: false },
    ])
      expect(parseGmState(bad)).toBeNull();
  });

  it("gmResult: ok boolean + chữ, kẹp độ dài, sai dạng null", () => {
    expect(parseGmResult({ ok: true, text: "Xong" })).toEqual({ ok: true, text: "Xong" });
    expect(
      parseGmResult({ ok: false, text: "x".repeat(GM_RESULT_TEXT_MAX + 50) })!.text,
    ).toHaveLength(GM_RESULT_TEXT_MAX);
    for (const bad of [null, 0, {}, { ok: 1, text: "a" }, { ok: true, text: 5 }, { ok: true }])
      expect(parseGmResult(bad)).toBeNull();
  });

  it("chip luôn báo trạng thái bất tử", () => {
    expect(gmChipText({ god: false, snapshot: false })).toBe("GM · Bất tử TẮT");
    expect(gmChipText({ god: true, snapshot: true })).toBe("GM · Bất tử BẬT");
  });
});

describe("xác nhận hai lần bấm", () => {
  it("chỉ đặt cảnh giới và trả về bản chụp cần hỏi lại", () => {
    expect([...GM_CONFIRM_OPS].sort()).toEqual(["realm", "restore"]);
  });

  it("lần đầu lên cò, lần hai trong hạn mới gửi, rồi bắt đầu lại", () => {
    const c = new GmConfirm();
    expect(c.press("realm", 1000)).toBe(false);
    expect(c.armed("realm", 1001)).toBe(true);
    expect(c.press("realm", 1500)).toBe(true);
    expect(c.armed("realm", 1501)).toBe(false);
    expect(c.press("realm", 2000)).toBe(false);
  });

  it("hết hạn, đổi nút khác, đồng hồ lùi: không tính là xác nhận", () => {
    const c = new GmConfirm();
    c.press("realm", 0);
    expect(c.press("realm", GM_CONFIRM_MS)).toBe(false); // đúng hạn = hết
    const d = new GmConfirm();
    d.press("realm", 0);
    expect(d.press("restore", 100)).toBe(false);
    expect(d.armed("realm", 100)).toBe(false);
    const e = new GmConfirm();
    e.press("realm", 5000);
    expect(e.press("realm", 100)).toBe(false); // đồng hồ lùi
    const f = new GmConfirm();
    expect(f.press("realm", Number.NaN)).toBe(false);
    expect(f.press("realm", Number.NaN)).toBe(false);
  });
});

describe("danh sách ô chọn", () => {
  it("lấy từ bảng của shared, không trùng giá trị, không rỗng", () => {
    for (const list of [
      gmRealmOptions(),
      gmMapOptions(),
      gmDungeonOptions(),
      gmTowerOptions(),
      gmMonsterOptions(),
      gmQuestOptions(),
      gmKyNgoOptions(),
      gmCosmeticOptions(),
    ]) {
      expect(list.length).toBeGreaterThan(0);
      expect(new Set(list.map((o) => o.value)).size).toBe(list.length);
      for (const o of list) expect(o.label.trim().length).toBeGreaterThan(0);
    }
    expect(gmRealmOptions()).toHaveLength(REALMS.length);
  });

  it("bậc nhỏ theo cảnh giới (Phàm Nhân một bậc không tên)", () => {
    expect(gmTierOptions(0)).toEqual([{ value: "0", label: "—" }]);
    expect(gmTierOptions(1)).toHaveLength(9);
    expect(gmTierOptions(99)).toEqual([]);
  });

  it("MỌI lựa chọn đều dựng được lệnh hợp lệ (id khớp khuôn mã của hợp đồng)", () => {
    for (const o of gmMapOptions())
      expect(gmCmd.goto(o.value, "town", "", ""), `bản đồ ${o.value}`).not.toBeNull();
    for (const o of gmDungeonOptions())
      expect(gmCmd.dungeon(o.value), `bí cảnh ${o.value}`).not.toBeNull();
    for (const o of gmTowerOptions())
      expect(gmCmd.tower(o.value, "1"), `tháp ${o.value}`).not.toBeNull();
    for (const o of gmMonsterOptions())
      expect(gmCmd.spawn(o.value, "1"), `quái ${o.value}`).not.toBeNull();
    for (const o of gmQuestOptions())
      expect(gmCmd.questJump(o.value), `nhiệm vụ ${o.value}`).not.toBeNull();
    for (const o of gmKyNgoOptions())
      expect(gmCmd.kyngo(o.value), `kỳ ngộ ${o.value}`).not.toBeNull();
    for (const o of gmCosmeticOptions())
      expect(gmCmd.cosmetic(o.value), `ngoại trang ${o.value}`).not.toBeNull();
    REALMS.forEach((r, i) =>
      r.tiers.forEach((_, t) => expect(gmCmd.realm(String(i), String(t), "")).not.toBeNull()),
    );
  });

  it("số Linh thạch cấp nhanh đều trong trần", () => {
    for (const n of GM_COIN_PRESETS)
      expect(gmCmd.coin(String(n))).toEqual({ op: "coin", amount: n });
  });
});

describe("dựng lệnh từ chữ nhập", () => {
  it("cảnh giới: tu vi để trống thì không gửi; sai khoảng thì null", () => {
    expect(gmCmd.realm("3", "1", "")).toEqual({ op: "realm", realm: 3, tier: 1 });
    expect(gmCmd.realm("3", "1", " 500 ")).toEqual({ op: "realm", realm: 3, tier: 1, exp: 500 });
    expect(gmCmd.realm("99", "0", "")).toBeNull();
    expect(gmCmd.realm("0", "1", "")).toBeNull(); // Phàm Nhân chỉ có bậc 0
    expect(gmCmd.realm("1", "9", "")).toBeNull(); // Luyện Khí có 9 bậc (0-8)
    expect(gmCmd.realm("3", "1", "abc")).toBeNull();
    expect(gmCmd.realm("", "1", "")).toBeNull();
  });

  it("Linh thạch: 1..trần, số lạ bị từ chối", () => {
    expect(gmCmd.coin("1")).toEqual({ op: "coin", amount: 1 });
    expect(gmCmd.coin(String(GM_COIN_MAX))).toEqual({ op: "coin", amount: GM_COIN_MAX });
    for (const bad of [
      "0",
      "-5",
      "1e3",
      "1.5",
      "",
      " ",
      String(GM_COIN_MAX + 1),
      "12345678901234567",
    ])
      expect(gmCmd.coin(bad), bad).toBeNull();
  });

  it("vật phẩm: số lượng mặc định 1, mã về chữ thường, sai thì null", () => {
    expect(gmCmd.give(" Hoi_Huyet_Dan ", "")).toEqual({
      op: "give",
      itemId: "hoi_huyet_dan",
      qty: 1,
    });
    expect(gmCmd.give("abc", String(GM_QTY_MAX))).toEqual({
      op: "give",
      itemId: "abc",
      qty: GM_QTY_MAX,
    });
    for (const bad of [
      ["abc", "0"],
      ["abc", String(GM_QTY_MAX + 1)],
      ["", "1"],
      ["a b", "1"],
      ["a-b", "1"],
      ["x".repeat(65), "1"],
    ])
      expect(gmCmd.give(bad[0]!, bad[1]!), bad.join()).toBeNull();
  });

  it("đi tới: trấn không gửi `at`; toạ độ cần đủ x, y; NPC / trùm / cổng cần mã", () => {
    expect(gmCmd.goto("lac_ha", "town", "", "")).toEqual({ op: "goto", mapId: "lac_ha" });
    expect(gmCmd.goto("lac_ha", "point", "100", "200")).toEqual({
      op: "goto",
      mapId: "lac_ha",
      at: { kind: "point", x: 100, y: 200 },
    });
    expect(gmCmd.goto("lac_ha", "npc", "Vo_Nhai", "")).toEqual({
      op: "goto",
      mapId: "lac_ha",
      at: { kind: "npc", id: "vo_nhai" },
    });
    expect(gmCmd.goto("lac_ha", "boss", "yeu_vuong", "")).toEqual({
      op: "goto",
      mapId: "lac_ha",
      at: { kind: "boss", id: "yeu_vuong" },
    });
    expect(gmCmd.goto("lac_ha", "portal", "p1", "")).toEqual({
      op: "goto",
      mapId: "lac_ha",
      at: { kind: "portal", id: "p1" },
    });
    expect(gmCmd.goto("lac_ha", "point", "100", "")).toBeNull();
    expect(gmCmd.goto("lac_ha", "npc", "", "")).toBeNull();
    expect(gmCmd.goto("", "town", "", "")).toBeNull();
  });

  it("tháp: tầng 1..TOWER_FLOORS; quái: 1..GM_SPAWN_MAX (mặc định 1)", () => {
    expect(gmCmd.tower("vo_nhai", "5")).toEqual({ op: "tower", npcId: "vo_nhai", floor: 5 });
    expect(gmCmd.tower("vo_nhai", "0")).toBeNull();
    expect(gmCmd.tower("vo_nhai", String(TOWER_FLOORS + 1))).toBeNull();
    expect(gmCmd.spawn("hoi_lang", "")).toEqual({ op: "spawn", monsterId: "hoi_lang", count: 1 });
    expect(gmCmd.spawn("hoi_lang", String(GM_SPAWN_MAX))).toEqual({
      op: "spawn",
      monsterId: "hoi_lang",
      count: GM_SPAWN_MAX,
    });
    expect(gmCmd.spawn("hoi_lang", String(GM_SPAWN_MAX + 1))).toBeNull();
    expect(gmCmd.spawn("hoi_lang", "0")).toBeNull();
  });

  it("kỳ ngộ: để trống thì máy chủ chọn; bí cảnh / ngoại trang / nhiệm vụ cần mã", () => {
    expect(gmCmd.kyngo("")).toEqual({ op: "kyngo" });
    expect(gmCmd.kyngo(" e1 ")).toEqual({ op: "kyngo", eventId: "e1" });
    expect(gmCmd.kyngo("bad id")).toBeNull();
    expect(gmCmd.dungeon("")).toBeNull();
    expect(gmCmd.cosmetic("")).toBeNull();
    expect(gmCmd.questJump("")).toBeNull();
    expect(gmCmd.questJump("q_1")).toEqual({ op: "questJump", questId: "q_1" });
  });

  it("bất tử và lệnh không tham số", () => {
    expect(gmCmd.god(true)).toEqual({ op: "god", on: true });
    expect(gmCmd.god(false)).toEqual({ op: "god", on: false });
    for (const op of ["skills", "heal", "ambush", "questStep", "snapshot", "restore"] as const)
      expect(gmCmd.simple(op)).toEqual({ op });
  });
});
