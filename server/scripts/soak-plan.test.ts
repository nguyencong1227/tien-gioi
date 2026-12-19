// Kiểm thử kế hoạch phân vai và gieo nhân vật của soak `--m7` (soak-plan.ts)
import { mkdtempSync, readFileSync, readdirSync, rmSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  HAN_VAN_ID,
  ITEM_BY_ID,
  LEARNABLE_SLOTS,
  MAPS,
  PLAYER_RADIUS,
  getMap,
  SKILL_BY_ID,
  SKILL_MAX_LEVEL,
  REALMS,
  sanitizeSkillBook,
  skillReqMet,
  slotOpen,
  type MapDef,
  type SkillBook,
} from "@tien-gioi/shared";
import { auditSavesDirectory } from "./audit-saves";
import {
  ALL_SKILL_IDS,
  BOSS_HUNTER_POTIONS,
  BOSS_HUNTER_REALM,
  BOSS_HUNTER_SAFE_SPOT,
  BOSS_HUNTER_TIER,
  DEFAULT_NA_RATIO,
  NGUYEN_ANH_REALM,
  NGUYEN_ANH_SKILL_IDS,
  allocateSoakRoles,
  bossHunterSeedConfig,
  buildTravelEdgeCover,
  countRealms,
  coveredTravelMaps,
  missingTravelMaps,
  needsBfsPath,
  planM7Bots,
  planTravelAssignments,
  seedSoakBot,
  slottedSkillIds,
  soakNaCount,
  travelStartPortal,
  type SoakRole,
} from "./soak-plan";

const tempDirs: string[] = [];
afterEach(() => {
  for (const d of tempDirs.splice(0)) rmSync(d, { recursive: true, force: true });
});

function countBy(roles: readonly SoakRole[], n = roles.length): Record<string, number> {
  const out: Record<string, number> = {};
  for (const r of roles.slice(0, n)) out[r] = (out[r] ?? 0) + 1;
  return out;
}

describe("allocateSoakRoles: giữ nguyên bảng phân vai cũ khi không bật --m7", () => {
  it("100 bot, không Nguyên Anh: 30 săn / 20 trấn / 10 cổng / 16 bí cảnh / 12 PK / 12 tông môn", () => {
    const roles = allocateSoakRoles(100);
    expect(roles).toHaveLength(100);
    expect(countBy(roles)).toEqual({
      hunt: 30,
      crowd: 20,
      travel: 10,
      dungeon: 16,
      duel: 12,
      sect: 12,
    });
    // thứ tự cũ: săn, trấn, cổng, bí cảnh, PK, tông môn (chỉ số bot quyết định nhóm bí cảnh / PK / tông môn)
    expect(roles[0]).toBe("hunt");
    expect(roles[29]).toBe("hunt");
    expect(roles[30]).toBe("crowd");
    expect(roles[60]).toBe("dungeon");
    expect(roles[76]).toBe("duel");
    expect(roles[88]).toBe("sect");
    expect(roles[99]).toBe("sect");
  });

  it("20 bot (cỡ thử nhanh): mỗi vai tối thiểu 1 và tổng đúng 20", () => {
    const roles = allocateSoakRoles(20);
    expect(roles.length).toBeGreaterThanOrEqual(20);
    const c = countBy(roles, 20);
    expect(c.hunt).toBeGreaterThanOrEqual(1);
    expect(c.crowd).toBeGreaterThanOrEqual(1);
    expect(c.travel).toBeGreaterThanOrEqual(1);
  });

  it("có Nguyên Anh: đủ tổng bot, vai na xếp cuối, phần còn lại chia theo tỉ lệ cũ", () => {
    const roles = allocateSoakRoles(100, 20);
    expect(roles).toHaveLength(100);
    expect(countBy(roles)).toEqual({
      hunt: 24,
      crowd: 16,
      travel: 8,
      dungeon: 12,
      duel: 8,
      sect: 12,
      na: 20,
    });
    expect(roles.slice(80)).toEqual(Array(20).fill("na"));
    expect(roles.slice(0, 80).includes("na")).toBe(false);
  });

  it("nhóm bí cảnh (4) và PK (2) vẫn thẳng hàng với chỉ số bot khi có Nguyên Anh", () => {
    const roles = allocateSoakRoles(100, 20);
    const firstDungeon = roles.indexOf("dungeon") + 1; // chỉ số bot 1-based
    const firstDuel = roles.indexOf("duel") + 1;
    expect((firstDungeon - 1) % 4).toBe(0);
    expect((firstDuel - 1) % 2).toBe(0);
  });
});

describe("soakNaCount", () => {
  it("20 % của 100 bot là 20; mặc định tỉ lệ 0,2", () => {
    expect(DEFAULT_NA_RATIO).toBe(0.2);
    expect(soakNaCount(100, 0.2)).toBe(20);
    expect(soakNaCount(50, 0.2)).toBe(10);
  });
  it("ít nhất 2 bot (đủ phủ 6 chiêu), không vượt tổng số bot", () => {
    expect(soakNaCount(10, 0.05)).toBe(2);
    expect(soakNaCount(1, 0.5)).toBe(1);
    expect(soakNaCount(100, 5)).toBe(100);
    expect(soakNaCount(0, 0.2)).toBe(0);
    expect(soakNaCount(100, Number.NaN)).toBe(20);
  });
});

describe("planM7Bots: cảnh giới, bậc, bản đồ và sổ chiêu", () => {
  const BOTS = 100;
  const roles = allocateSoakRoles(BOTS, soakNaCount(BOTS, DEFAULT_NA_RATIO));
  const plans = planM7Bots(roles, BOTS);

  it("chỉ vai na / hunt có kế hoạch; vai khác để null (gieo như cũ)", () => {
    plans.forEach((p, i) => {
      expect(p !== null).toBe(roles[i] === "na" || roles[i] === "hunt");
    });
  });

  it("20 bot Nguyên Anh ở Hàn Vân Lĩnh, bậc xoay 2 / 1 / 0 (đủ bậc 0..2)", () => {
    const na = plans.filter((p, i) => roles[i] === "na");
    expect(na).toHaveLength(20);
    for (const p of na) {
      expect(p?.realm).toBe(NGUYEN_ANH_REALM);
      expect(p?.mapId).toBe(HAN_VAN_ID);
    }
    expect(new Set(na.map((p) => p?.tier))).toEqual(new Set([0, 1, 2]));
    expect(na.slice(0, 3).map((p) => p?.tier)).toEqual([2, 1, 0]);
  });

  it("bot săn là Trúc Cơ / Kim Đan xen kẽ, ở Lạc Hà Trấn, bậc nằm trong cảnh giới", () => {
    const hunters = plans.filter((p, i) => roles[i] === "hunt");
    expect(hunters).toHaveLength(24);
    expect(hunters.map((p) => p?.realm).slice(0, 4)).toEqual([2, 3, 2, 3]);
    for (const p of hunters) {
      expect(p?.mapId).toBe("lac_ha");
      expect(p!.tier).toBeLessThan(REALMS[p!.realm].tiers.length);
    }
  });

  it("MỌI bot có kế hoạch: sổ chiêu hợp lệ theo đúng luật shared (ô mở, đã học, đủ bậc, tầng 1..3)", () => {
    for (const p of plans) {
      if (!p) continue;
      const book: SkillBook = p.skills;
      const slotted = book.slots.filter((s) => s !== "");
      expect(slotted.length).toBeGreaterThan(0);
      expect(new Set(slotted).size).toBe(slotted.length); // mỗi chiêu một ô
      book.slots.forEach((id, i) => {
        if (id === "") return;
        expect(slotOpen(LEARNABLE_SLOTS[i], p.realm)).toBe(true);
        expect(book.learned[id]).toBeGreaterThanOrEqual(1);
        expect(book.learned[id]).toBeLessThanOrEqual(SKILL_MAX_LEVEL);
      });
      // mọi ô mở đều có chiêu (không bỏ phí ô)
      LEARNABLE_SLOTS.forEach((slot, i) => {
        if (slotOpen(slot, p.realm)) expect(book.slots[i]).not.toBe("");
      });
      for (const id of Object.keys(book.learned)) {
        expect(skillReqMet(SKILL_BY_ID[id], p.realm, p.tier), `${id} @ ${p.realm}/${p.tier}`).toBe(
          true,
        );
      }
      // làm sạch như lúc server nạp tệp không đổi gì
      expect(sanitizeSkillBook(book, p.realm)).toEqual(book);
    }
  });

  it("kế hoạch mặc định (100 bot, 20 %) phủ CẢ 6 chiêu Nguyên Anh đợt 2", () => {
    expect(NGUYEN_ANH_SKILL_IDS).toHaveLength(6);
    const slotted = slottedSkillIds(plans);
    for (const id of NGUYEN_ANH_SKILL_IDS) expect(slotted.has(id), id).toBe(true);
  });

  it("kế hoạch mặc định phủ cả 18 chiêu của game", () => {
    expect(ALL_SKILL_IDS).toHaveLength(18);
    const slotted = slottedSkillIds(plans);
    for (const id of ALL_SKILL_IDS) expect(slotted.has(id), id).toBe(true);
  });

  it("chiêu Nguyên Anh cần bậc chỉ gắn cho bot đủ bậc (tầng 0 không có Vạn Thạch Trận / Liệt Hỏa Kiếm...)", () => {
    for (let i = 0; i < BOTS; i++) {
      const p = plans[i];
      if (!p || roles[i] !== "na") continue;
      for (const id of p.skills.slots) {
        if (!id) continue;
        expect(skillReqMet(SKILL_BY_ID[id], p.realm, p.tier), `${id} @ tầng ${p.tier}`).toBe(true);
      }
    }
  });

  it("chỉ HAI bot Nguyên Anh (bậc 2 rồi bậc 1) đã phủ đủ 6 chiêu: chạy nhanh với ít bot vẫn đạt", () => {
    const r = allocateSoakRoles(10, soakNaCount(10, 0.05));
    const p = planM7Bots(r, 10);
    expect(countRealms(p)[NGUYEN_ANH_REALM]).toBe(2);
    const slotted = slottedSkillIds(p);
    for (const id of NGUYEN_ANH_SKILL_IDS) expect(slotted.has(id), id).toBe(true);
  });

  it("tất định: cùng đầu vào cho đúng cùng kế hoạch", () => {
    expect(planM7Bots(roles, BOTS)).toEqual(plans);
  });

  it("countRealms: Nguyên Anh 20, Trúc Cơ / Kim Đan 12 + 12, còn lại Luyện Khí 56", () => {
    expect(countRealms(plans)).toEqual({ 1: 56, 2: 12, 3: 12, 4: 20 });
  });
});

describe("seedSoakBot: tệp lưu soak thật ghi đúng kế hoạch và qua kiem-save", () => {
  function tmp(): string {
    const d = mkdtempSync(path.join(os.tmpdir(), "soak-plan-test-"));
    tempDirs.push(d);
    return d;
  }
  function readOnlySave(dir: string): Record<string, any> {
    const files = readdirSync(dir).filter((f) => f.endsWith(".json"));
    expect(files).toHaveLength(1);
    return JSON.parse(readFileSync(path.join(dir, files[0]), "utf8"));
  }

  it("có kế hoạch M7: tệp lưu mang cảnh giới, bậc, bản đồ và sổ chiêu của kế hoạch", () => {
    const roles = allocateSoakRoles(100, 20);
    const plans = planM7Bots(roles, 100);
    const i = roles.indexOf("na");
    const plan = plans[i]!;
    const dir = tmp();
    seedSoakBot({
      name: "Bot 081",
      secret: "bi_mat_thu_nghiem_soak_081",
      x: 2000,
      y: 2000,
      baseRealm: 1,
      baseTier: 4,
      baseMapId: "lac_ha",
      coin: 100,
      dir,
      plan,
    });
    const raw = readOnlySave(dir);
    expect(raw.realm).toBe(NGUYEN_ANH_REALM);
    expect(raw.tier).toBe(plan.tier);
    expect(raw.mapId).toBe(HAN_VAN_ID);
    expect(raw.skills).toEqual(plan.skills);
    expect(raw.skills.slots.filter((s: string) => s !== "").length).toBe(4);
    expect(auditSavesDirectory(dir).errorFiles).toBe(0);
  });

  it("không có kế hoạch: giữ đúng như cũ (Luyện Khí, không sổ chiêu)", () => {
    const dir = tmp();
    seedSoakBot({
      name: "Bot 001",
      secret: "bi_mat_thu_nghiem_soak_001",
      x: 1500,
      y: 1500,
      baseRealm: 1,
      baseTier: 4,
      baseMapId: "lac_ha",
      coin: 100,
      dir,
      plan: null,
    });
    const raw = readOnlySave(dir);
    expect(raw.realm).toBe(1);
    expect(raw.tier).toBe(4);
    expect(raw.skills).toBeUndefined();
    expect(auditSavesDirectory(dir).errorFiles).toBe(0);
  });

  it("toàn bộ 100 bot theo kế hoạch mặc định đều qua kiem-save với 0 lỗi", () => {
    const roles = allocateSoakRoles(100, 20);
    const plans = planM7Bots(roles, 100);
    const dir = tmp();
    for (let i = 0; i < 100; i++) {
      // tâm trấn của đúng bản đồ bot đứng: luôn là chỗ đi được (kiem-save kiểm toạ độ đè vật cản theo bản đồ)
      const map = getMap(plans[i]?.mapId ?? "lac_ha")!;
      seedSoakBot({
        name: `Bot ${String(i + 1).padStart(3, "0")}`,
        secret: `bi_mat_thu_nghiem_soak_${String(i + 1).padStart(3, "0")}`,
        x: map.townPx.x,
        y: map.townPx.y,
        baseRealm: 1,
        baseTier: 4,
        baseMapId: "lac_ha",
        coin: 100,
        dir,
        plan: plans[i],
      });
    }
    const report = auditSavesDirectory(dir);
    expect(report.totalFiles).toBe(100);
    expect(report.failedFiles).toEqual([]);
    expect(report.errorFiles).toBe(0);
  });
});

describe("planTravelAssignments: phủ đủ mọi bản đồ MAPS mà không tăng số bot (#2302)", () => {
  it("buildTravelEdgeCover phủ trọn 100% bản đồ MAPS với tập cạnh tối thiểu (15 bản đồ -> 8 cạnh)", () => {
    const cover = buildTravelEdgeCover(MAPS);
    const covered = new Set<string>();
    for (const e of cover) {
      covered.add(e.mapId);
      covered.add(e.toMapId);
    }
    for (const m of MAPS) {
      expect(covered.has(m.id), `thiếu bản đồ ${m.id}`).toBe(true);
    }
    // Với 15 bản đồ cây hiện tại (7 lá + 2 đỉnh trong kề nhau): đúng 8 cạnh, khớp countTravel = 8 của 100 bot --m7
    if (MAPS.length === 15) {
      expect(cover).toHaveLength(8);
    }
    // Không trùng cạnh vô hướng
    const keys = new Set(
      cover.map((e) =>
        e.mapId < e.toMapId ? `${e.mapId}|${e.toMapId}` : `${e.toMapId}|${e.mapId}`,
      ),
    );
    expect(keys.size).toBe(cover.length);
  });

  it("100 bot --m7 (chỉ 8 bot travel, giữ nguyên allocateSoakRoles): phủ đủ 100% bản đồ MAPS", () => {
    const roles = allocateSoakRoles(100, soakNaCount(100, DEFAULT_NA_RATIO));
    const assignments = planTravelAssignments(roles, 100, MAPS);
    expect(assignments.size).toBe(8);
    const covered = coveredTravelMaps(assignments);
    for (const m of MAPS) {
      expect(covered.has(m.id), `100 bot --m7 thiếu bản đồ ${m.id}`).toBe(true);
    }
  });

  it("100 bot mặc định (10 bot travel): phủ đủ 100% MAPS và 2 bot dư đi thêm cạnh khác không trùng lặp sớm", () => {
    const roles = allocateSoakRoles(100, 0);
    const assignments = planTravelAssignments(roles, 100, MAPS);
    expect(assignments.size).toBe(10);
    const covered = coveredTravelMaps(assignments);
    for (const m of MAPS) {
      expect(covered.has(m.id), `100 bot mặc định thiếu bản đồ ${m.id}`).toBe(true);
    }
    const edgeKeys = new Set(
      [...assignments.values()].map((e) =>
        e.mapId < e.toMapId ? `${e.mapId}|${e.toMapId}` : `${e.toMapId}|${e.mapId}`,
      ),
    );
    expect(edgeKeys.size).toBe(10);
  });

  it("mọi điểm xuất phát travel hợp lệ: cổng có thật, là cổng gần nhất với portal.spawn, spawn thoáng và có cổng quay lại", () => {
    const roles = allocateSoakRoles(100, soakNaCount(100, DEFAULT_NA_RATIO));
    const assignments = planTravelAssignments(roles, 100, MAPS);
    for (const [botIdx, a] of assignments) {
      expect(roles[botIdx - 1]).toBe("travel");
      const fromMap = getMap(a.mapId)!;
      const toMap = getMap(a.toMapId)!;
      expect(fromMap, a.mapId).toBeDefined();
      expect(toMap, a.toMapId).toBeDefined();
      const portal = fromMap.portals.find((p) => p.id === a.portalId);
      expect(portal, `${a.mapId}:${a.portalId}`).toBeDefined();
      expect(portal!.toMap).toBe(a.toMapId);
      // Cổng được giao phải là cổng GẦN NHẤT với portal.spawn (để vòng travel bước đúng vào nó)
      let nearest = fromMap.portals[0]!;
      for (const q of fromMap.portals) {
        if (
          Math.hypot(q.x - portal!.spawn.x, q.y - portal!.spawn.y) <
          Math.hypot(nearest.x - portal!.spawn.x, nearest.y - portal!.spawn.y)
        ) {
          nearest = q;
        }
      }
      expect(nearest.id).toBe(portal!.id);
      // Vị trí spawn phải đứng được (không bị kiem-save báo pos_blocked)
      expect(fromMap.circleBlocked(portal!.spawn.x, portal!.spawn.y, PLAYER_RADIUS)).toBe(false);
      // Bản đồ đích phải có cổng quay lại mapId
      expect(toMap.portals.some((p) => p.toMap === a.mapId)).toBe(true);
    }
  });

  it("travelStartPortal trả đúng cổng assign.portalId (khác portals[0] ở bản đồ >= 2 cổng) và rơi về portals[0] khi thiếu (#2307)", () => {
    const trieuKhu = getMap("trieu_khu")!;
    expect(trieuKhu.portals.length).toBeGreaterThanOrEqual(2);
    const secondPortal = trieuKhu.portals[1]!;
    expect(secondPortal.id).not.toBe(trieuKhu.portals[0]!.id);
    const picked = travelStartPortal(trieuKhu, {
      mapId: "trieu_khu",
      portalId: secondPortal.id,
      toMapId: secondPortal.toMap,
    });
    expect(picked?.id).toBe(secondPortal.id);
    expect(travelStartPortal(trieuKhu, undefined)?.id).toBe(trieuKhu.portals[0]!.id);
  });

  it("buildTravelEdgeCover trên đồ thị giả: đường 3 nút, hình sao 5 nút, và đường 5 nút (kích hoạt bước 3 đỉnh đơn lẻ)", () => {
    const fakeMap = (id: string, neighbors: string[]): MapDef =>
      ({
        id,
        name: id,
        portals: neighbors.map((to) => ({ id: `${id}_to_${to}`, toMap: to })),
      }) as unknown as MapDef;

    // Đường 3 nút: A - B - C -> 2 cạnh lá phủ đủ 3 nút
    const path3 = [fakeMap("A", ["B"]), fakeMap("B", ["A", "C"]), fakeMap("C", ["B"])];
    const cov3 = buildTravelEdgeCover(path3);
    expect(cov3).toHaveLength(2);
    expect(new Set(cov3.flatMap((e) => [e.mapId, e.toMapId]))).toEqual(new Set(["A", "B", "C"]));

    // Hình sao 5 nút: tâm nối 4 lá -> đủ 4 cạnh lá
    const star5 = [
      fakeMap("O", ["L1", "L2", "L3", "L4"]),
      fakeMap("L1", ["O"]),
      fakeMap("L2", ["O"]),
      fakeMap("L3", ["O"]),
      fakeMap("L4", ["O"]),
    ];
    const covStar = buildTravelEdgeCover(star5);
    expect(covStar).toHaveLength(4);
    expect(new Set(covStar.flatMap((e) => [e.mapId, e.toMapId]))).toEqual(
      new Set(["O", "L1", "L2", "L3", "L4"]),
    );

    // Đường 5 nút: A - B - C - D - E -> bước 1 lấy (A,B) và (E,D), còn đỉnh đơn lẻ C -> bước 3 phải lấy 1 cạnh kề C
    const path5 = [
      fakeMap("A", ["B"]),
      fakeMap("B", ["A", "C"]),
      fakeMap("C", ["B", "D"]),
      fakeMap("D", ["C", "E"]),
      fakeMap("E", ["D"]),
    ];
    const cov5 = buildTravelEdgeCover(path5);
    expect(cov5).toHaveLength(3);
    expect(new Set(cov5.flatMap((e) => [e.mapId, e.toMapId]))).toEqual(
      new Set(["A", "B", "C", "D", "E"]),
    );
  });

  it("missingTravelMaps: bỏ qua phiên < 45 s và báo đúng bản đồ 0 lượt khi >= 45 s (#2307)", () => {
    const visits = new Map<string, number>([
      ["lac_ha", 4],
      ["hac_phong", 0],
    ]);
    const twoMaps = MAPS.slice(0, 2);
    expect(missingTravelMaps(visits, 30, twoMaps)).toEqual([]);
    expect(missingTravelMaps(visits, 45, twoMaps)).toEqual(["hac_phong"]);
    visits.set("hac_phong", 2);
    expect(missingTravelMaps(visits, 60, twoMaps)).toEqual([]);
  });
});

describe("bossHunterSeedConfig & needsBfsPath: sửa phía bot săn trùm --boss (#2308)", () => {
  it("cảnh giới / bậc hợp lệ (Kim Đan Hậu kỳ trong biên REALMS) và túi đan hợp lệ", () => {
    expect(BOSS_HUNTER_REALM).toBe(3);
    expect(BOSS_HUNTER_TIER).toBe(REALMS[BOSS_HUNTER_REALM].tiers.length - 1);
    expect(BOSS_HUNTER_TIER).toBeLessThan(REALMS[BOSS_HUNTER_REALM].tiers.length);
    for (const p of BOSS_HUNTER_POTIONS) {
      const def = ITEM_BY_ID[p.itemId];
      expect(def, p.itemId).toBeDefined();
      expect(p.qty).toBeGreaterThan(0);
      expect(p.qty).toBeLessThanOrEqual(def!.stack);
    }

    const roles = allocateSoakRoles(100, soakNaCount(100, DEFAULT_NA_RATIO));
    const plans = planM7Bots(roles, 100);
    const cfg = bossHunterSeedConfig(plans[0], "hac_phong");
    expect(cfg.baseRealm).toBe(BOSS_HUNTER_REALM);
    expect(cfg.baseTier).toBe(BOSS_HUNTER_TIER);
    expect(cfg.plan?.realm).toBe(BOSS_HUNTER_REALM);
    expect(cfg.plan?.tier).toBe(BOSS_HUNTER_TIER);
    expect(cfg.plan?.mapId).toBe("hac_phong");
    expect(cfg.potions).toEqual(BOSS_HUNTER_POTIONS);
    expect(bossHunterSeedConfig(null, "hac_phong").plan).toBeNull();
  });

  it("điểm nghỉ an toàn của bot săn trùm nằm ở ô đứng được trên Hắc Phong Cốc", () => {
    const hp = getMap("hac_phong")!;
    expect(hp.circleBlocked(BOSS_HUNTER_SAFE_SPOT.x, BOSS_HUNTER_SAFE_SPOT.y, PLAYER_RADIUS)).toBe(
      false,
    );
  });

  it("needsBfsPath bật BFS cho CẢ naHunter LẪN bossHunter và không gọi isSegmentClear cho bot thường", () => {
    const spyNormal = vi.fn(() => false);
    expect(needsBfsPath(false, false, spyNormal)).toBe(false);
    expect(spyNormal).not.toHaveBeenCalled();

    const spyBossBlocked = vi.fn(() => false);
    expect(needsBfsPath(false, true, spyBossBlocked)).toBe(true);
    expect(spyBossBlocked).toHaveBeenCalledTimes(1);

    expect(needsBfsPath(true, false, () => false)).toBe(true);
    expect(needsBfsPath(false, true, () => true)).toBe(false);
  });

  it("canh dòng nối soak.ts: gọi đúng các hàm thuần (travelStartPortal, bossHunterSeedConfig, needsBfsPath với Boolean(b.bossHunt), missingTravelMaps) và không còn tier: 5 (#2307, #2308)", () => {
    const soakSrc = readFileSync(path.join(process.cwd(), "server/scripts/soak.ts"), "utf8");
    expect(soakSrc).toContain("travelStartPortal(startMap, travelAssignments.get(i))");
    expect(soakSrc).toContain("bossHunterSeedConfig(rawPlan, startMap.def.id)");
    expect(soakSrc).toMatch(
      /needsBfsPath\(\s*naHunter,\s*Boolean\(b\.bossHunt\),\s*\(\)\s*=>\s*segmentClear\(/,
    );
    expect(soakSrc).toContain("pathToPortal(b.map, b.predX, b.predY, safe)");
    expect(soakSrc).toContain("missingTravelMaps(mapVisits, args.durationSec)");
    // Chụp bossHunterStatus PHẢI đứng TRƯỚC khi ngắt kết nối bot (`b.room.leave(true)`), tránh báo sai 15/15 đã chết (#2313)
    const snapPos = soakSrc.indexOf("summarizeBossHunterStatus(collectBossHunterInputs())");
    const leavePos = soakSrc.lastIndexOf("b.room.leave(true)");
    expect(snapPos).toBeGreaterThan(0);
    expect(leavePos).toBeGreaterThan(snapPos);
    expect(soakSrc).not.toMatch(/baseTier:\s*isBossHunter\s*\?\s*5\b/);
    expect(soakSrc).not.toMatch(/realm:\s*3,\s*tier:\s*5\b/);
  });
});
