import { describe, expect, it } from "vitest";
import {
  AM_SUONG_ID,
  DEFAULT_MAP_ID,
  HAC_PHONG_ID,
  HAN_VAN_ID,
  LANG_HOANG_ID,
  UY_VAN_ID,
  MONSTER_BY_ID,
  QUESTS,
  QUEST_BY_ID,
  QUEST_PREV,
  getMap,
  type QuestDef,
} from "@tien-gioi/shared";
import {
  APPROACH_CAP_MS,
  APPROACH_STALL_MS,
  approachByProgress,
  buildDangerPenaltyMap,
  deadZoneSteer,
  estimateDropsRequired,
  findDropsFor,
  huntDiag,
  lootAttemptStats,
  findMapForMonster,
  findPortalTo,
  getPatrolPoints,
  HUNT_SELECT_RADIUS,
  isLootSafeToPick,
  isMapReachableForQuest,
  pickDeadZoneTarget,
  planQuestSteps,
  planSafePath,
  walkSingleQuest,
} from "./quest-walk";
import { gridOf, planPath, newGrid, type Grid } from "../src/balance/search-check";
import { Server, matchMaker } from "colyseus";
import { WebSocketTransport } from "@colyseus/ws-transport";
import { Client } from "colyseus.js";
import { defineRooms } from "../src/rooms/WorldRoom";
import { listenWithRetry } from "../src/test-port";
import { assertNotProd } from "./assert-not-prod";
import { mkdtempSync, rmSync } from "node:fs";
import os from "node:os";
import path from "node:path";

describe("quest-walk: kiểm tra tính khả thi tĩnh của nhiệm vụ (Issue #757)", () => {
  it("mọi nhiệm vụ trong QUESTS đều có kế hoạch bước khả thi trên main hiện tại", () => {
    expect(QUESTS.length).toBeGreaterThan(0);
    const unfeasible: { id: string; issues: string[] }[] = [];

    for (const q of QUESTS) {
      const plan = planQuestSteps(q);
      if (!plan.feasible) {
        unfeasible.push({ id: q.id, issues: plan.issues });
      }
    }

    expect(
      unfeasible,
      "Có nhiệm vụ trong QUESTS không khả thi: " + JSON.stringify(unfeasible),
    ).toEqual([]);
  });

  it("findMapForMonster: xác định đúng bản đồ sinh ra quái", () => {
    // Quái Lạc Hà
    expect(findMapForMonster("tho")).toBe(DEFAULT_MAP_ID);
    expect(findMapForMonster("lang")).toBe(DEFAULT_MAP_ID);
    // Quái Âm Sương Trạch
    expect(findMapForMonster("suong_ho")).toBe(AM_SUONG_ID);
    expect(findMapForMonster("hac_giao")).toBe(AM_SUONG_ID);
    // Quái Hàn Vân Lĩnh
    expect(findMapForMonster("han_lang")).toBe(HAN_VAN_ID);
    expect(findMapForMonster("thien_han_vuong")).toBe(HAN_VAN_ID);
    // Quái Lang Hoang (chương 5)
    expect(findMapForMonster("thien_lang_vuong")).toBe(LANG_HOANG_ID);
    expect(findMapForMonster("da_lang")).toBe(LANG_HOANG_ID);
    // Quái Uy Vân Kinh (chương 6)
    expect(findMapForMonster("huyet_ma_ho_phap")).toBe(UY_VAN_ID);
    expect(findMapForMonster("huyet_anh")).toBe(UY_VAN_ID);
    // Quái không tồn tại hoặc trùm bí cảnh (không sinh ngoài hoang)
    expect(findMapForMonster("quai_la")).toBeNull();
    expect(findMapForMonster("yeu_vuong")).toBeNull();
  });

  it("findDropsFor: tìm đúng danh sách quái rơi vật phẩm", () => {
    const longTho = findDropsFor("long_tho");
    expect(longTho.some((d) => d.monster === "tho")).toBe(true);

    const suongMao = findDropsFor("suong_mao");
    expect(suongMao.some((d) => d.monster === "suong_ho")).toBe(true);

    const tuongCot = findDropsFor("tuong_cot");
    expect(tuongCot.some((d) => d.monster === "cot_tuong")).toBe(true);

    const manhSoTran = findDropsFor("manh_so_tran");
    expect(manhSoTran.some((d) => d.monster === "huyet_anh")).toBe(true);
    expect(manhSoTran.some((d) => d.monster === "huyet_mi")).toBe(true);

    const manhAoLietDuong = findDropsFor("manh_ao_liet_duong");
    expect(manhAoLietDuong.some((d) => d.monster === "thien_lang_vuong")).toBe(true);

    // Vật phẩm không rơi từ quái
    expect(findDropsFor("vat_pham_khong_roi")).toEqual([]);
  });

  it("estimateDropsRequired: ước lượng chính xác số quái cần hạ và tỉ lệ", () => {
    // da_tho: rơi từ tho (rate = 0.5 * 1.5 = 0.75)
    const estDaTho = estimateDropsRequired("long_tho", 3);
    expect(estDaTho.hasWildSource).toBe(true);
    expect(estDaTho.bestMonster).toBe("tho");
    expect(estDaTho.expectedKills).toBe(Math.ceil(3 / estDaTho.bestRate));
    expect(estDaTho.isRareOrBoss).toBe(false);

    // manh_so_tran: rơi dã ngoại từ huyet_anh / huyet_mi 30% (chương 6 Uy Vân Kinh)
    const estManhSo = estimateDropsRequired("manh_so_tran", 6);
    expect(estManhSo.hasWildSource).toBe(true);
    expect(estManhSo.isRareOrBoss).toBe(false);
    expect(estManhSo.expectedKills).toBeLessThanOrEqual(30);

    // manh_ao_liet_duong: chỉ rơi từ trùm Thiên Lang Vương (chương 5 Lang Hoang)
    const estManhAo = estimateDropsRequired("manh_ao_liet_duong", 1);
    expect(estManhAo.hasWildSource).toBe(false);
    expect(estManhAo.isRareOrBoss).toBe(true);

    // Vật phẩm không tồn tại nguồn rơi
    const estFake = estimateDropsRequired("fake_item_123", 5);
    expect(estFake.hasWildSource).toBe(false);
    expect(estFake.isRareOrBoss).toBe(true);
  });

  it("isMapReachableForQuest: kiểm tra tính liên thông theo cảnh giới", () => {
    // lac_ha -> lac_ha: luôn được
    expect(isMapReachableForQuest(DEFAULT_MAP_ID, DEFAULT_MAP_ID)).toBe(true);
    // lac_ha -> hac_phong: được
    expect(isMapReachableForQuest(DEFAULT_MAP_ID, HAC_PHONG_ID, { realm: 0, tier: 0 })).toBe(true);
    // lac_ha -> han_van_linh (cách 3 cấp bản đồ) với nhiệm vụ Phàm Nhân: không được
    expect(isMapReachableForQuest(DEFAULT_MAP_ID, HAN_VAN_ID, { realm: 0, tier: 0 })).toBe(false);
    // han_van_linh với nhiệm vụ Nguyên Anh (realm 4): được
    expect(isMapReachableForQuest(DEFAULT_MAP_ID, HAN_VAN_ID, { realm: 4, tier: 0 })).toBe(true);
    // lac_ha -> uy_van (cách 5 cấp bản đồ) với nhiệm vụ Phàm Nhân: không được
    expect(isMapReachableForQuest(DEFAULT_MAP_ID, UY_VAN_ID, { realm: 0, tier: 0 })).toBe(false);
    // uy_van với cảnh giới Hóa Thần (realm 5): được
    expect(isMapReachableForQuest(DEFAULT_MAP_ID, UY_VAN_ID, { realm: 5, tier: 0 })).toBe(true);
  });

  it("findPortalTo: tìm đúng portal chuyển map giữa các bản đồ kề nhau", () => {
    const p1 = findPortalTo(DEFAULT_MAP_ID, HAC_PHONG_ID);
    expect(p1).toBeDefined();
    expect(p1?.id).toBe("lac_ha_bac");

    const p2 = findPortalTo(HAC_PHONG_ID, AM_SUONG_ID);
    expect(p2).toBeDefined();
    expect(p2?.id).toBe("hac_phong_bac");

    const p3 = findPortalTo(AM_SUONG_ID, HAN_VAN_ID);
    expect(p3).toBeDefined();
    expect(p3?.id).toBe("am_suong_bac");

    const p4 = findPortalTo(HAN_VAN_ID, AM_SUONG_ID);
    expect(p4).toBeDefined();
    expect(p4?.id).toBe("han_van_nam");

    const p5 = findPortalTo(HAN_VAN_ID, LANG_HOANG_ID);
    expect(p5).toBeDefined();
    expect(p5?.id).toBe("han_van_bac");

    const p6 = findPortalTo(LANG_HOANG_ID, UY_VAN_ID);
    expect(p6).toBeDefined();
    expect(p6?.id).toBe("lang_hoang_bac");

    const p7 = findPortalTo(UY_VAN_ID, LANG_HOANG_ID);
    expect(p7).toBeDefined();
    expect(p7?.id).toBe("uy_van_nam");

    const p8 = findPortalTo(LANG_HOANG_ID, HAN_VAN_ID);
    expect(p8).toBeDefined();
    expect(p8?.id).toBe("lang_hoang_nam");
  });

  it("portal lac_ha_bac có đường đi hợp lệ từ trấn", () => {
    const grid = gridOf(getMap(DEFAULT_MAP_ID)!);
    const p = getMap(DEFAULT_MAP_ID)!.portals[0];
    const tileX = Math.floor(p.x / 32);
    const tileY = Math.floor(p.y / 32);
    const cell = tileY * grid.w + tileX;
    const pathResult = planPath(grid, 1536, 1536, new Set([cell]));
    expect(pathResult).toBeDefined();
    expect(pathResult!.cells.length).toBeGreaterThan(0);
  });

  it("getPatrolPoints: sinh danh sách điểm tuần tra hợp lệ cho quái", () => {
    const lacHa = getMap(DEFAULT_MAP_ID)!;
    const ptsTho = getPatrolPoints(lacHa, MONSTER_BY_ID.tho);
    expect(ptsTho.length).toBeGreaterThan(0);
    for (const pt of ptsTho) {
      expect(pt.x).toBeGreaterThan(0);
      expect(pt.y).toBeGreaterThan(0);
    }
  });

  describe("Đột biến kiểm chứng đúng yêu cầu Issue #757 (Dev A review)", () => {
    it("đột biến (a): nâng count bước thu thập vượt khả năng rơi (> 60 quái) -> planQuestSteps báo ĐỎ", () => {
      // nanh_soi_ren_kiem gốc: count = 5 nanh sói
      // Nâng lên count = 100 nanh sói (tỉ lệ rơi nanh sói từ lang là ~0.675 -> cần hạ > 140 quái)
      const mutatedQuest: QuestDef = {
        ...QUEST_BY_ID.nanh_soi_ren_kiem,
        id: "nanh_soi_ren_kiem_mutated_count",
        steps: [
          { kind: "kill", monster: "lang", count: 8 },
          { kind: "collect", itemId: "nanh_soi", count: 100 },
        ],
      };
      const plan = planQuestSteps(mutatedQuest);
      expect(plan.feasible).toBe(false);
      expect(plan.issues.some((s) => s.includes("vượt quá khả năng rơi hợp lý"))).toBe(true);
    });

    it("đột biến (b): bước kill trỏ quái có thật nhưng không sinh ở bản đồ nhiệm vụ / chuỗi cổng liên thông -> planQuestSteps báo ĐỎ", () => {
      // tru_tho ở Lạc Hà (Phàm Nhân / Luyện Khí), đột biến yêu cầu hạ quái Hàn Lang (chỉ sinh ở Hàn Vân Lĩnh - Nguyên Anh)
      const mutatedQuest: QuestDef = {
        ...QUEST_BY_ID.tru_tho,
        id: "tru_tho_mutated_unreachable_monster",
        steps: [{ kind: "kill", monster: "han_lang", count: 5 }],
      };
      const plan = planQuestSteps(mutatedQuest);
      expect(plan.feasible).toBe(false);
      expect(
        plan.issues.some((s) =>
          s.includes("không thể tiếp cận từ 'lac_ha' theo cảnh giới yêu cầu"),
        ),
      ).toBe(true);
    });

    it("đột biến (c): thưởng exp SAI giá trị so với QuestDef.rewards.exp -> bot phát hiện lỗi sau khi trả nhiệm vụ trên máy chủ thật", async () => {
      const tempDir = mkdtempSync(path.join(os.tmpdir(), "tien-gioi-qw-test-"));
      process.env.DATA_DIR = path.join(tempDir, "players");

      const server = new Server({ transport: new WebSocketTransport(), gracefullyShutdown: false });
      defineRooms(server);
      // `listenWithRetry` (không `freePort` rồi `listen` rời: hai tệp song song có thể giành cùng cổng giữa hai bước -> EADDRINUSE, #376); luật cổng 2567 kiểm TRƯỚC mỗi lần nghe
      const port = await listenWithRetry({
        listen: (p) => {
          assertNotProd(p, "quest-walk-test");
          return server.listen(p);
        },
      });

      const client = new Client(`ws://127.0.0.1:${port}`);

      // Nhiệm vụ nhap_the có exp thưởng chuẩn là 10.
      // Đột biến sửa kỳ vọng exp thành 9999 (trong khi server thật trả về 10 exp).
      const mutatedQuest: QuestDef = {
        ...QUEST_BY_ID.nhap_the,
        rewards: { exp: 9999 },
      };

      const result = await walkSingleQuest(client, mutatedQuest, { silent: true });

      await server.gracefullyShutdown(false);
      try {
        rmSync(tempDir, { recursive: true, force: true });
      } catch {
        /* ignore */
      }

      expect(result.success).toBe(false);
      expect(result.error).toContain("Phần thưởng exp không khớp");
      expect(result.error).toContain("kỳ vọng 9999");
    });

    it("đột biến (d): bot chết nhận tin limbo -> dừng ĐỎ ngay lập tức (< 3.5s), không kẹt 450s (Review lần 2 của Dev A)", async () => {
      const tempDir = mkdtempSync(path.join(os.tmpdir(), "tien-gioi-qw-limbo-"));
      process.env.DATA_DIR = path.join(tempDir, "players");

      const server = new Server({ transport: new WebSocketTransport(), gracefullyShutdown: false });
      defineRooms(server);
      const port = await listenWithRetry({
        listen: (p) => {
          assertNotProd(p, "quest-walk-limbo-test");
          return server.listen(p);
        },
      });

      const client = new Client(`ws://127.0.0.1:${port}`);

      const origJoinOrCreate = client.joinOrCreate.bind(client);
      client.joinOrCreate = async (...args: any[]) => {
        const rm = await (origJoinOrCreate as any)(...args);
        // Sau khi bot vào phòng và gắn listeners (200ms), server gửi tin "limbo" tới bot
        setTimeout(() => {
          const sRoom = matchMaker.getLocalRoomById(rm.roomId);
          if (sRoom) {
            sRoom.broadcast("limbo", {});
          }
        }, 200);
        return rm;
      };

      const t0 = Date.now();
      const result = await walkSingleQuest(client, QUEST_BY_ID.thuoc_cho_tran, {
        silent: true,
        timeoutSec: 10,
      });
      const elapsed = Date.now() - t0;

      await server.gracefullyShutdown(false);
      try {
        rmSync(tempDir, { recursive: true, force: true });
      } catch {
        /* ignore */
      }

      expect(result.success).toBe(false);
      expect(result.error).toContain("bot_died");
      expect(result.error).toContain("nhận tin limbo");
      // Dừng ngay lập tức trong vòng < 3.5 giây (thay vì kẹt 60s hay 450s)
      expect(elapsed).toBeLessThan(3500);
    });

    it("đột biến (e): nhận tin travelTo ngoài kế hoạch -> dừng ĐỎ ngay lập tức (< 3.5s) kèm lý do rõ ràng", async () => {
      const tempDir = mkdtempSync(path.join(os.tmpdir(), "tien-gioi-qw-travel-"));
      process.env.DATA_DIR = path.join(tempDir, "players");

      const server = new Server({ transport: new WebSocketTransport(), gracefullyShutdown: false });
      defineRooms(server);
      const port = await listenWithRetry({
        listen: (p) => {
          assertNotProd(p, "quest-walk-travel-test");
          return server.listen(p);
        },
      });

      const client = new Client(`ws://127.0.0.1:${port}`);

      const origJoinOrCreate = client.joinOrCreate.bind(client);
      client.joinOrCreate = async (...args: any[]) => {
        const rm = await (origJoinOrCreate as any)(...args);
        // Sau khi bot vào phòng và gắn listeners (200ms), server gửi tin travelTo ngoài kế hoạch
        setTimeout(() => {
          const sRoom = matchMaker.getLocalRoomById(rm.roomId);
          if (sRoom) {
            sRoom.broadcast("travelTo", { mapId: "am_suong_trach" });
          }
        }, 200);
        return rm;
      };

      const t0 = Date.now();
      const result = await walkSingleQuest(client, QUEST_BY_ID.thuoc_cho_tran, {
        silent: true,
        timeoutSec: 10,
      });
      const elapsed = Date.now() - t0;

      await server.gracefullyShutdown(false);
      try {
        rmSync(tempDir, { recursive: true, force: true });
      } catch {
        /* ignore */
      }

      expect(result.success).toBe(false);
      expect(result.error).toContain("unplanned_travel");
      expect(result.error).toContain("am_suong_trach");
      expect(elapsed).toBeLessThan(3500);
    });
  });

  describe("quest-walk: bot né quái và nhặt đồ có chọn lúc (Issue #818)", () => {
    it("buildDangerPenaltyMap: tính đúng ma trận phạt nguy hiểm quanh quái", () => {
      const w = 15;
      const h = 15;
      const free = new Uint8Array(w * h).fill(1);
      const grid = newGrid(w, h, free);

      const monX = (7 + 0.5) * 32;
      const monY = (7 + 0.5) * 32;
      const monsters = [
        { x: monX, y: monY, aggro: 64, hp: 1000, kind: "suong_ho" },
        { x: 32, y: 32, aggro: 0, hp: 100, kind: "tho" }, // quái hiền, không phạt
        { x: 64, y: 64, aggro: 150, hp: 0, kind: "thach_quy" }, // quái chết, không phạt
      ];

      const pMap = buildDangerPenaltyMap(grid, monsters, 20);
      const centerIdx = 7 * w + 7;
      expect(pMap[centerIdx]).toBeGreaterThan(15);

      // Ô ở xa (0, 0) không bị phạt
      expect(pMap[0]).toBe(0);

      // Quái hiền và quái chết không gây phạt
      expect(pMap[1 * w + 1]).toBe(0);
      expect(pMap[2 * w + 2]).toBe(0);

      // Bỏ qua loài quái mục tiêu khi ignoreMonsterKind được truyền
      const pMapIgnore = buildDangerPenaltyMap(grid, monsters, 20, "suong_ho");
      expect(pMapIgnore[centerIdx]).toBe(0);

      // Hệ số penaltyFactor = 0 (đột biến) trả về ma trận toàn 0
      const pMapZero = buildDangerPenaltyMap(grid, monsters, 0);
      expect(pMapZero[centerIdx]).toBe(0);
    });

    it("planSafePath: tìm đường đi vòng né bãi quái nguy hiểm thay vì đi xuyên qua", () => {
      const w = 21;
      const h = 21;
      const free = new Uint8Array(w * h).fill(1);
      const grid = newGrid(w, h, free);

      const goalCell = 10 * w + 18; // (18, 10)
      const sx = (2 + 0.5) * 32;
      const sy = (10 + 0.5) * 32;
      const goals = new Set([goalCell]);

      // Đặt 1 con quái nguy hiểm chặn đúng đường thẳng ở giữa (10, 10)
      const monX = (10 + 0.5) * 32;
      const monY = (10 + 0.5) * 32;
      const monsters = [{ x: monX, y: monY, aggro: 96, hp: 5000, kind: "thach_quy" }];

      // 1. Khi KHÔNG CÓ PHẠT (penaltyFactor = 0, đường ngắn nhất hình học):
      const zeroPenalty = buildDangerPenaltyMap(grid, monsters, 0);
      const straightPath = planSafePath(grid, sx, sy, goals, zeroPenalty);
      expect(straightPath).not.toBeNull();
      // Đi thẳng qua tâm quái (10, 10)
      const centerCell = 10 * w + 10;
      expect(straightPath!.cells.includes(centerCell)).toBe(true);
      expect(straightPath!.cells.every((c) => Math.floor(c / w) === 10)).toBe(true);

      // 2. Khi CÓ PHẠT NÉ QUÁI (penaltyFactor = 18):
      const dangerPenalty = buildDangerPenaltyMap(grid, monsters, 18);
      const safePath = planSafePath(grid, sx, sy, goals, dangerPenalty);
      expect(safePath).not.toBeNull();
      // Đường an toàn đi vòng lên trên hoặc vòng xuống dưới, TUYỆT ĐỐI KHÔNG đi qua tâm quái (10, 10)
      expect(safePath!.cells.includes(centerCell)).toBe(false);
      // Có ít nhất một ô lệch khỏi trục y = 10 (đã đi vòng)
      const deviated = safePath!.cells.some((c) => Math.floor(c / w) !== 10);
      expect(deviated).toBe(true);
    });

    it("isLootSafeToPick: kiểm tra an toàn chính xác trước khi cho bot nhặt đồ", () => {
      const me = { x: 500, y: 500, hp: 2000, maxHp: 2000 };
      const lootX = 520;
      const lootY = 500;

      // 1. Bình thường an toàn
      const res1 = isLootSafeToPick(lootX, lootY, me, []);
      expect(res1.safe).toBe(true);

      // 2. Máu thấp (< 50%): không an toàn
      const resLowHp = isLootSafeToPick(lootX, lootY, { ...me, hp: 800 }, []);
      expect(resLowHp.safe).toBe(false);
      expect(resLowHp.reason).toBe("low_hp");

      // 3. Có quái canh giữ ngay trên món đồ
      const guardingMonsters = [
        { id: "m1", x: 530, y: 500, hp: 2500, kind: "doc_thiem", attackRange: 42, aggro: 220 },
      ];
      const resGuarding = isLootSafeToPick(lootX, lootY, me, guardingMonsters);
      expect(resGuarding.safe).toBe(false);
      expect(resGuarding.dangerMonsterId).toBe("m1");

      // 4. Có quái đang nhắm vào bot từ cự ly gần
      const targetingMonsters = [
        { id: "m2", x: 600, y: 500, hp: 2500, target: "bot_session_1", aggro: 200 },
      ];
      const resTargeting = isLootSafeToPick(lootX, lootY, me, targetingMonsters, "bot_session_1");
      expect(resTargeting.safe).toBe(false);

      // 5. Quái ở xa (> 300px) không nhắm vào bot: an toàn
      const farMonsters = [{ id: "m3", x: 900, y: 900, hp: 2500, target: null, aggro: 150 }];
      const resFar = isLootSafeToPick(lootX, lootY, me, farMonsters, "bot_session_1");
      expect(resFar.safe).toBe(true);
    });

    it("chuỗi chính 41 nhiệm vụ xuyên suốt 10 bản đồ từ nhap_the đến thien_mon_ha_chan_tuong (chương 7 ở #1663 lát 7-C, chương 8 lát 8-C, chương 9 #1703 lát 9-C, chương 10 lát 10-C)", () => {
      const chainIds: string[] = [];
      let cur = "nhap_the";
      chainIds.push(cur);
      while (true) {
        const next = QUESTS.find((q) => QUEST_PREV[q.id] === cur);
        if (!next) break;
        cur = next.id;
        chainIds.push(cur);
      }
      expect(chainIds.length).toBe(41);
      expect(chainIds[0]).toBe("nhap_the");
      expect(chainIds[chainIds.length - 1]).toBe("thien_mon_ha_chan_tuong");
    });
  });
});

describe("quest-walk: vòng áp sát cổng theo TIẾN ĐỘ, không theo ngân sách cố định (#2031)", () => {
  /** Dựng đồng hồ giả + bước giả: mỗi lượt `moveTo` tốn `stepMs` và đổi khoảng cách `gain` px (dương = lại gần). Chặn chạy vô hạn (vi tác vụ không nhường bộ hẹn giờ). */
  const rig = (
    startDist: number,
    stepMs: number,
    gain: number | ((call: number) => number),
    arriveAt = 48,
  ) => {
    let t = 1_000_000;
    let d = startDist;
    let calls = 0;
    return {
      opts: {
        now: () => t,
        dist: () => d,
        checkAbort: () => {},
        step: async () => {
          if (++calls > 1000) throw new Error("chạy vô hạn: thiếu hạn dừng");
          t += stepMs;
          d -= typeof gain === "function" ? gain(calls) : gain;
          return d <= arriveAt;
        },
      },
      calls: () => calls,
    };
  };

  it("bot CHẬM nhưng còn tiến: tới nơi dù tổng thời gian vượt ngân sách cố định cũ (90 s)", async () => {
    const r = rig(1400, 15_000, 130); // 11 lượt x 15 s = 165 s > 90 s, mỗi lượt gần thêm 130 px
    const out = await approachByProgress(r.opts);
    expect(out.arrived).toBe(true);
    expect(out.loops).toBe(11);
    expect(out.elapsedMs).toBe(165_000);
    expect(out.elapsedMs).toBeGreaterThan(90_000); // ngân sách cố định cũ đã bỏ cuộc ở đây
    expect(out.startDist).toBe(1400);
  });

  it("bot KẸT (đứng im): bỏ đúng hạn không-tiến-thêm, không kéo dài", async () => {
    const r = rig(800, 20_000, 0);
    const out = await approachByProgress(r.opts);
    expect(out.arrived).toBe(false);
    expect(out.elapsedMs).toBeGreaterThanOrEqual(APPROACH_STALL_MS);
    expect(out.elapsedMs).toBeLessThan(APPROACH_STALL_MS + 20_000 + 1); // dừng ngay lượt đầu vượt hạn
    expect(out.loops).toBe(5);
    expect(out.startDist).toBe(800);
    expect(out.endDist).toBe(800);
  });

  it("bot TIẾN một đoạn rồi KẸT: hạn không-tiến-thêm tính từ lần tiến CUỐI, không kéo tới trần (B bắt đột biến sống ở #2361)", async () => {
    // 4 lượt đầu gần thêm 130 px (1400 -> 880) rồi đứng im ở 880: mốc tiến cuối ở 80 s, hạn 90 s tính từ đó => dừng ở lượt 9 (180 s), KHÔNG chạy tới trần 240 s (lượt 12).
    // Nếu mốc tiến (`bestDist`) không dời theo, mỗi lượt vẫn "gần hơn điểm xuất phát 60 px" nên hạn bị gia hạn mãi: ca này đỏ.
    const r = rig(1400, 20_000, (call) => (call <= 4 ? 130 : 0));
    const out = await approachByProgress(r.opts);
    expect(out.arrived).toBe(false);
    expect(out.loops).toBe(9);
    expect(out.elapsedMs).toBe(180_000);
    expect(out.elapsedMs).toBeLessThan(APPROACH_CAP_MS);
    expect(out.startDist).toBe(1400);
    expect(out.endDist).toBe(880);
  });

  it("nhích vài px mỗi lượt (dưới ngưỡng) KHÔNG tính là tiến: vẫn bỏ đúng hạn", async () => {
    const r = rig(800, 20_000, 10); // 10 px mỗi lượt < APPROACH_MIN_GAIN_PX, cộng dồn qua 5 lượt chưa tới mốc 60 px
    const out = await approachByProgress(r.opts);
    expect(out.arrived).toBe(false);
    expect(out.loops).toBeLessThanOrEqual(6);
  });

  it("còn tiến mãi nhưng quá chậm: dừng ở trần tuyệt đối", async () => {
    const r = rig(1_000_000, 30_000, 80); // luôn "còn tiến" (80 px >= ngưỡng) nên chỉ trần cắt được
    const out = await approachByProgress(r.opts);
    expect(out.arrived).toBe(false);
    expect(out.elapsedMs).toBeGreaterThanOrEqual(APPROACH_CAP_MS);
    expect(out.elapsedMs).toBeLessThan(APPROACH_CAP_MS + 30_000 + 1);
    expect(out.loops).toBe(8);
  });

  it("tới nơi đúng lúc hết hạn vẫn là TỚI (không bị hạn nuốt)", async () => {
    const r = rig(500, 200_000, 500); // một lượt tốn 200 s > hạn 90 s, nhưng đã tới
    const out = await approachByProgress({ ...r.opts, stallMs: 90_000 });
    expect(out.arrived).toBe(true);
    expect(out.loops).toBe(1);
  });

  it("chưa đọc được vị trí bot (Infinity) KHÔNG gia hạn: bỏ đúng hạn, không chạy tới trần", async () => {
    let t = 0;
    let calls = 0;
    const out = await approachByProgress({
      now: () => t,
      dist: () => Infinity,
      checkAbort: () => {},
      step: async () => {
        if (++calls > 1000) throw new Error("chạy vô hạn: thiếu hạn dừng");
        t += 30_000;
        return false;
      },
    });
    expect(out.arrived).toBe(false);
    expect(out.elapsedMs).toBeLessThan(APPROACH_CAP_MS);
    expect(out.loops).toBe(3);
  });

  it("checkAbort ném (rớt mạng / hủy) thì ném ra ngay, không nuốt", async () => {
    const r = rig(1000, 1000, 10);
    let n = 0;
    await expect(
      approachByProgress({
        ...r.opts,
        checkAbort: () => {
          if (++n === 2) throw new Error("connection_closed: test");
        },
      }),
    ).rejects.toThrow("connection_closed");
    expect(r.calls()).toBe(1);
  });
});

describe("quest-walk: chẩn đoán lúc hết hạn săn (#2031, ca 'long_tho' CI 21/12)", () => {
  const base = {
    elapsedMs: 100_012,
    budgetMs: 100_000,
    qtyStart: 0,
    qtyNow: 2,
    lootVisible: 3,
    lootSkipped: 1,
    lootTried: 2,
    targetsAlive: 4,
    attacksSent: 40,
    attackRangeFrames: 120,
    killsEst: 2,
    botX: 1234.6,
    botY: -56.4,
    hp: 812.4,
    maxHp: 1000,
  };

  it("nêu đủ từng số liệu, đúng nghĩa từng chỗ (không đảo bỏ qua / đã thử, vật phẩm đầu -> nay)", () => {
    const s = huntDiag(base);
    expect(s).toContain("100012 ms / hạn 100000 ms");
    expect(s).toContain("vật phẩm 0 -> 2");
    expect(s).toContain("đồ rơi thấy 3 (bỏ qua 1, thử nhặt rồi mà còn nằm đất 2)");
    expect(s).toContain("đòn đánh 40 (tầm 120 lượt)");
    expect(s).toContain("quái đích còn sống 4");
    expect(s).toContain("đã hạ ~2");
    expect(s).toContain("bot (1235, -56)");
    expect(s).toContain("khí huyết bot 812/1000");
  });

  it("bot chưa từng vào tầm đánh (0 đòn / 0 lượt) thì chẩn đoán cho biết bot kẹt tiếp cận, KHÔNG phải chậm", () => {
    const s = huntDiag({ ...base, attacksSent: 0, attackRangeFrames: 0, killsEst: 0 });
    expect(s).toContain("đòn đánh 0 (tầm 0 lượt)");
    expect(s).toContain("đã hạ ~0");
  });

  it("không thấy bot thì nói rõ, không in NaN / null", () => {
    const s = huntDiag({ ...base, hp: null, maxHp: null, botX: null, botY: null });
    expect(s).toContain("khí huyết bot không thấy bot");
    expect(s).toContain("không thấy bot; khí huyết"); // vị trí bot
    expect(s).not.toMatch(/NaN|null|undefined/);
  });
});

describe("quest-walk: lootAttemptStats chỉ đếm đồ còn nằm đất (nit B ở #2362)", () => {
  const attempts = new Map<string, number>([
    ["a", 1], // thử nhặt 1 lần, còn nằm đất: kẹt khâu nhặt
    ["b", 3], // thử 3 lần, còn nằm đất
    ["c", 99], // bỏ qua, còn nằm đất
    ["d", 2], // đã NHẶT ĐƯỢC (không còn nằm đất): KHÔNG tính
    ["e", 99], // bỏ qua nhưng đã biến mất: KHÔNG tính
    ["f", 0], // chưa từng thử: không tính
  ]);
  const onGround = (id: string) => ["a", "b", "c", "f"].includes(id);

  it("tách đúng 'bỏ qua' (99) và 'thử nhặt rồi mà còn nằm đất' (1-98), bỏ đồ đã mất và đồ chưa thử", () => {
    expect(lootAttemptStats(attempts, onGround)).toEqual({ skipped: 1, tried: 2 });
  });

  it("không còn đồ nào nằm đất: cả hai bằng 0 dù lịch sử nhặt dài", () => {
    expect(lootAttemptStats(attempts, () => false)).toEqual({ skipped: 0, tried: 0 });
  });

  it("bản đồ rỗng: cả hai bằng 0", () => {
    expect(lootAttemptStats(new Map(), () => true)).toEqual({ skipped: 0, tried: 0 });
  });
});

describe("quest-walk: pickDeadZoneTarget — hướng cụm khi bot ở vùng chết (#2630)", () => {
  // Quái hợp lệ: hp > 0, kind khớp. Dùng để lọc như `isValidTarget` trong hunt loop thật.
  const valid = (m: { hp?: number; kind?: string }) => m.hp! > 0 && m.kind === "ho";
  const at = (x: number, y: number, over: Partial<{ hp: number; kind: string }> = {}) => ({
    x,
    y,
    hp: 100,
    kind: "ho",
    ...over,
  });

  it("mặc định chọn con GẦN NHẤT ở NGOÀI 1000px (vùng chết), bỏ những con trong vùng chọn", () => {
    // bot ở gốc; một con trong vùng chọn (500px) bị bỏ, hai con ngoài vùng chọn → chọn con gần hơn (1100px)
    const pick = pickDeadZoneTarget(0, 0, [at(500, 0), at(1500, 0), at(1100, 0)], valid);
    expect(pick).toEqual({ x: 1100, y: 0 });
  });

  it("khoảng cách dùng Euclid: con chéo xa hơn không thắng con thẳng gần hơn", () => {
    const pick = pickDeadZoneTarget(0, 0, [at(1200, 0), at(900, 900)], valid);
    // 1200 thẳng < √(900²+900²)=1272 chéo → chọn con thẳng
    expect(pick).toEqual({ x: 1200, y: 0 });
  });

  it("TẤT CẢ quái trong vùng chọn (<=1000px): trả null → về tuần tra điểm cố định", () => {
    const pick = pickDeadZoneTarget(0, 0, [at(300, 0), at(1000, 0), at(800, 600)], valid);
    // 1000px vừa đúng biên: d <= selectRadius → KHÔNG chọn (đúng ngưỡng khối targetId)
    expect(pick).toBeNull();
  });

  it("rìa đúng 1000px KHÔNG chọn, 1001px CHỌN (ngưỡng đóng — đột biến nới `<=` thành `<` sẽ đỏ ca này)", () => {
    expect(pickDeadZoneTarget(0, 0, [at(1000, 0)], valid)).toBeNull();
    expect(pickDeadZoneTarget(0, 0, [at(1001, 0)], valid)).toEqual({ x: 1001, y: 0 });
  });

  it("lọc theo isValid: quái chết (hp<=0) và sai loài bị bỏ", () => {
    const pick = pickDeadZoneTarget(
      0,
      0,
      [at(2000, 0, { hp: 0 }), at(2000, 0, { kind: "lang" })],
      valid,
    );
    expect(pick).toBeNull();
  });

  it("không có quái nào: trả null", () => {
    expect(pickDeadZoneTarget(0, 0, [], valid)).toBeNull();
  });

  it("HUNT_SELECT_RADIUS là 1000 px (cùng ngưỡng chọn targetId)", () => {
    expect(HUNT_SELECT_RADIUS).toBe(1000);
  });
});

describe("quest-walk: deadZoneSteer — hướng cụm vùng chết CHỈ khi CÓ đường (#2630, vá điều 1 review A)", () => {
  const T = 32; // cỡ ô (cùng TILE trong hunt loop)
  const freeAll = (w: number, h: number): Grid => newGrid(w, h, new Uint8Array(w * h).fill(1));

  it("CÓ đường tới con ở ngoài vùng chọn: trả hướng bước về phía cụm (cells.length > 1)", () => {
    // lưới trống 20x20; bot ở cột 2, cụm ở cột 18 cùng hàng → đường thẳng, hướng dx>0, dy≈0
    const grid = freeAll(20, 20);
    const dir = deadZoneSteer(grid, 2 * T + 8, 10 * T + 8, { x: 18 * T + 8, y: 10 * T + 8 });
    expect(dir).not.toBeNull();
    expect(dir!.dx).toBeGreaterThan(0.9);
    expect(Math.abs(dir!.dy)).toBeLessThan(0.3);
  });

  it("KHÔNG có đường (vách thẳng đứng chặn giữa bot và cụm): trả null → caller RƠI XUỐNG tuần tra, KHÔNG đẩy vào địa hình (đột biến: bỏ `!pathRes ||` ở deadZoneSteer -> ca này đỏ: bot sẽ lái thẳng vào vách)", () => {
    const free = new Uint8Array(20 * 20).fill(1);
    for (let r = 0; r < 20; r++) free[r * 20 + 10] = 0; // tường cột 10 chặn hoàn toàn
    const grid = newGrid(20, 20, free);
    const dir = deadZoneSteer(grid, 2 * T + 8, 10 * T + 8, { x: 18 * T + 8, y: 10 * T + 8 });
    expect(dir).toBeNull();
  });
});
