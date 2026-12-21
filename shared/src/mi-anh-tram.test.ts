// Mị Ảnh Trạm (Hồ Lâm Hải, #2106 lát 1; A làm thay E): hai NPC trạm + chuỗi ba việc phụ săn hồ. Kiểm HỢP ĐỒNG DỮ LIỆU chéo (NPC, bản đồ, quái, nguyên liệu, thưởng):
// (1) NPC đứng trong trấn, ô đi được, KHÔNG đè điểm hồi sinh (`townPx`), cách nhau > 64 px (bài học nit B ở #2357);
// (2) mỗi việc phụ do NPC của Hồ Lâm Hải giao, `kill` chỉ nhắm loài Hồ SINH ở đó, `collect` là nguyên liệu Hồ rơi từ chính loài trong bước kill;
// (3) việc phụ không bắt buộc (`desc` mở đầu 'Việc phụ'), không `next`, không `daily`, đúng bậc nhận và thưởng qua khung sàn 2 % / trần 5 % (kim-dan-world.test.ts giữ tổng).
import { beforeAll, describe, expect, it } from "vitest";
import { DROP_TABLES } from "./items";
import { adoptTiledMapFiles } from "./map-files";
import { HO_LAM_HAI_ID, getMap, type GameMap } from "./map";
import { NPCS } from "./npcs";
import { QUESTS, QUEST_BY_ID } from "./quests";
import { expToNext } from "./realms";

const NPC_IDS = ["tram_truong_mi_anh", "ba_tra_mi_anh"] as const;
const QUEST_IDS = ["mi_anh_tieng_cuoi", "mi_anh_mat_ho", "mi_anh_nguoi_deo_mat"] as const;

let map: GameMap;
beforeAll(() => {
  adoptTiledMapFiles();
  map = getMap(HO_LAM_HAI_ID)!;
});

describe("NPC Mị Ảnh Trạm", () => {
  const npcs = () => NPC_IDS.map((id) => NPCS.find((n) => n.id === id)!);

  it("có đúng hai NPC của Hồ Lâm Hải, mỗi người đủ tên / danh xưng / lời thoại", () => {
    expect(NPCS.filter((n) => n.mapId === HO_LAM_HAI_ID).map((n) => n.id)).toEqual([...NPC_IDS]);
    for (const n of npcs()) {
      expect(n, "tồn tại").toBeDefined();
      expect(n.name.length).toBeGreaterThan(0);
      expect(n.title.length).toBeGreaterThan(0);
      expect(n.dialog.length).toBeGreaterThanOrEqual(4);
    }
  });

  it("đứng TRONG trấn, ô đi được, không đè điểm hồi sinh (cách tâm > 48 px) và cách nhau > 64 px", () => {
    // Đột biến ĐỎ: đặt Cung Vọng Nguyệt đúng `townPx` (2048, 3136) -> cách tâm 0 -> ĐỎ; đặt vào ô chặn (cây / đá) -> ĐỎ; dời sát Bà Diệp -> ĐỎ.
    for (const n of npcs()) {
      expect(map.inTown(n.x, n.y), `${n.id} trong trấn`).toBe(true);
      expect(map.isBlockedPx(n.x, n.y), `${n.id} ô không chặn`).toBe(false);
      expect(map.circleBlocked(n.x, n.y, 14), `${n.id} thân không chạm vật chặn`).toBe(false);
      expect(
        Math.hypot(n.x - map.townPx.x, n.y - map.townPx.y),
        `${n.id} cách tâm trấn`,
      ).toBeGreaterThan(48);
    }
    const [a, b] = npcs();
    expect(Math.hypot(a.x - b.x, a.y - b.y), "hai NPC cách nhau").toBeGreaterThan(64);
  });
});

describe("chuỗi việc phụ Mị Ảnh Trạm", () => {
  const quests = () => QUEST_IDS.map((id) => QUEST_BY_ID[id]);

  it("đúng ba việc phụ: không bắt buộc, không lặp, không `next`; do NPC của Hồ Lâm Hải giao", () => {
    for (const q of quests()) {
      expect(q, "tồn tại").toBeDefined();
      expect(q.desc.startsWith("Việc phụ (không bắt buộc)"), `${q.id} mô tả`).toBe(true);
      expect(q.daily, `${q.id} daily`).toBeFalsy();
      expect(q.next, `${q.id} next`).toBeUndefined();
      const giver = NPCS.find((n) => n.id === q.giver);
      expect(giver?.mapId, `${q.id}: người giao`).toBe(HO_LAM_HAI_ID);
    }
    expect(
      QUESTS.filter((q) => NPC_IDS.includes(q.giver as (typeof NPC_IDS)[number])),
    ).toHaveLength(3);
  });

  it("`kill` chỉ nhắm loài SINH ở Hồ Lâm Hải; `collect` là nguyên liệu rơi từ chính loài trong bước kill hoặc cùng bản đồ", () => {
    // Đột biến ĐỎ: đổi `monster` sang `ngan_ho` -> `mat_ho` không rơi từ loài đó; đổi sang loài không sinh ở Hồ Lâm Hải (vd `ho`) -> ĐỎ.
    for (const q of quests()) {
      const kill = q.steps.find((s) => s.kind === "kill");
      const collect = q.steps.find((s) => s.kind === "collect");
      expect(kill?.kind === "kill" && kill.count > 0, `${q.id}: bước kill`).toBe(true);
      expect(collect?.kind === "collect" && collect.count > 0, `${q.id}: bước collect`).toBe(true);
      if (kill?.kind !== "kill" || collect?.kind !== "collect") continue;
      expect(
        map.monsterCapOf(kill.monster),
        `${q.id}: ${kill.monster} sinh ở Hồ Lâm Hải`,
      ).toBeGreaterThan(0);
      const rotTu = Object.entries(DROP_TABLES)
        .filter(
          ([m, bang]) => map.monsterCapOf(m) > 0 && bang.some((e) => e.itemId === collect.itemId),
        )
        .map(([m]) => m);
      expect(rotTu, `${q.id}: ${collect.itemId} rơi từ loài nào ở Hồ Lâm Hải`).toContain(
        kill.monster,
      );
    }
  });

  it("bậc nhận hợp Trúc Cơ - Kim Đan (khớp loài Hồ) và thưởng tu vi qua sàn 2 % thanh bậc nhận", () => {
    // Đột biến ĐỎ: hạ exp `mi_anh_mat_ho` 1000 -> 500 (dưới sàn 960) -> ĐỎ.
    const realms = quests().map((q) => `${q.minRealm?.realm}:${q.minRealm?.tier}`);
    expect(realms).toEqual(["2:0", "3:0", "3:1"]);
    for (const q of quests()) {
      const bar = expToNext(q.minRealm!.realm, q.minRealm!.tier);
      expect(q.rewards.exp ?? 0, `${q.id}: sàn`).toBeGreaterThanOrEqual(Math.ceil(0.02 * bar));
    }
  });
});
