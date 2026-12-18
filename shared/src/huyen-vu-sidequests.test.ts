// Việc phụ sứ giả Huyền Vũ Môn (Úy Trì Hàn, mục 83 #2036): điểm đến tông môn nguồn ở Hàn Vân Trạm.
// Khác việc phụ Hàn Vân gắn kinh quyển (#725): ở đây thưởng CHỈ exp + đan có sẵn, KHÔNG thưởng kinh quyển / trang bị mới
// (issue: "KHÔNG đồ trang bị / sách chiêu mới làm thưởng"). Steps kill/collect trỏ quái sinh ở Hàn Vân + vật phẩm có thật;
// exp trên sàn 2 %, dưới trần 4 % tổng thanh Nguyên Anh tại cảnh giới nhận (kim-dan-world.test.ts).
// Test này là chốt chặn: đột biến dữ liệu (đổi monster / exp / thêm sách thưởng / sai giver) phải làm đỏ ít nhất một ca.
import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import {
  QUESTS,
  QUEST_BY_ID,
  NPC_BY_ID,
  MONSTER_BY_ID,
  ITEM_BY_ID,
  getMap,
  HAN_VAN_ID,
  expToNext,
} from "./index";

/** Chữ Hán (CJK): lời thoại / mô tả Tiên Giới tiếng Việt, KHÔNG được có. */
const CJK = /[\u4e00-\u9fff\u3400-\u4dbf\uf900-\ufaff]/;

/** Hai việc phụ của sứ giả Huyền Vũ Môn (đúng id, đổi / thêm / bớt đều đỏ). */
const IDS = ["huyen_vu_tu_luyen_lap_uy", "huyen_vu_ve_tram_bang_nguyen"] as const;
/** NPC giao: sứ giả Huyền Vũ, đứng ở Hàn Vân. */
const GIVER = "uy_tri_han";
/** Tầng cảnh giới nhận: hai việc ở Nguyên Anh tier 0 / tier 1. */
const TIER: Record<(typeof IDS)[number], number> = {
  huyen_vu_tu_luyen_lap_uy: 0,
  huyen_vu_ve_tram_bang_nguyen: 1,
};

const NGUON_DOC = readFileSync(
  resolve(dirname(fileURLToPath(import.meta.url)), "../../docs/NGUON_NOI_DUNG.md"),
  "utf8",
);

describe("việc phụ sứ giả Huyền Vũ Môn (#2036 điểm đến tông môn nguồn)", () => {
  const side = IDS.map((id) => QUEST_BY_ID[id]);

  it("đúng HAI việc phụ, cùng một NPC giao (sứ giả Huyền Vũ đứng ở Hàn Vân); mô tả mở đầu 'Việc phụ (không bắt buộc)', không lặp, không thuộc chuỗi chính", () => {
    for (const id of IDS) {
      const q = QUEST_BY_ID[id];
      expect(q, id).toBeDefined();
      expect(q.giver, id).toBe(GIVER);
      expect(NPC_BY_ID[q.giver]?.mapId, `${id}: NPC giao đứng ở Hàn Vân`).toBe(HAN_VAN_ID);
      expect(q.desc.startsWith("Việc phụ (không bắt buộc)"), id).toBe(true);
      expect(q.daily, id).toBeFalsy();
      expect(
        QUESTS.some((o) => o.next === id),
        `${id}: không được là next của nhiệm vụ nào`,
      ).toBe(false);
      expect(q.next, id).toBeUndefined();
    }
    // Mỗi việc một tầng cảnh giới khác nhau
    const tiers = IDS.map((id) => QUEST_BY_ID[id].minRealm!.tier).sort((a, b) => a - b);
    expect(tiers).toEqual([0, 1]);
  });

  it("steps chỉ kill/collect trỏ quái SINH ở Hàn Vân và vật phẩm có thật; KHÔNG dùng sách / trang bị làm thưởng (ràng buộc #2036)", () => {
    const hv = getMap(HAN_VAN_ID)!;
    for (const q of side) {
      for (const st of q.steps) {
        if (st.kind === "kill") {
          expect(MONSTER_BY_ID[st.monster], `${q.id}: ${st.monster}`).toBeDefined();
          expect(hv.monsterCapOf(st.monster), `${q.id}: ${st.monster} sinh ở Hàn Vân`).toBeGreaterThan(0);
          expect(st.count > 0, `${q.id}: count dương`).toBe(true);
        }
        if (st.kind === "collect")
          expect(ITEM_BY_ID[st.itemId], `${q.id}: ${st.itemId}`).toBeDefined();
      }
      // Thưởng: KHÔNG kinh quyển, KHÔNG trang bị — chỉ đan / vật phẩm tiêu hao có sẵn
      for (const it of q.rewards.items ?? []) {
        const def = ITEM_BY_ID[it.itemId];
        expect(def, `${q.id}: vật phẩm thưởng ${it.itemId}`).toBeDefined();
        expect(def!.type === "book", `${q.id}: KHÔNG thưởng kinh quyển`).toBe(false);
        expect(def!.type === "equip", `${q.id}: KHÔNG thưởng trang bị`).toBe(false);
      }
    }
  });

  it("thưởng exp trong khung: >= 2 % (sàn) và <= 4 % (trần) tổng thanh tại cảnh giới nhận (minRealm)", () => {
    for (const id of IDS) {
      const q = QUEST_BY_ID[id];
      const bar = expToNext(q.minRealm!.realm, q.minRealm!.tier);
      const floor = Math.ceil(0.02 * bar);
      const cap = Math.floor(0.04 * bar);
      expect(typeof q.rewards.exp, `${id}: exp`).toBe("number");
      expect(q.rewards.exp!, `${id}: dưới sàn 2 % (${floor})`).toBeGreaterThanOrEqual(floor);
      expect(q.rewards.exp!, `${id}: quá trần 4 % (${cap})`).toBeLessThanOrEqual(cap);
    }
  });

  it("mọi việc có đủ ba nhóm lời thoại (offer/progress/complete), không rỗng", () => {
    for (const q of side) {
      expect(q.talk.offer.length, `${q.id}: offer`).toBeGreaterThan(0);
      expect(q.talk.progress.length, `${q.id}: progress`).toBeGreaterThan(0);
      expect(q.talk.complete.length, `${q.id}: complete`).toBeGreaterThan(0);
    }
  });

  it("mô tả và lời thoại không chứa chữ Hán (CJK)", () => {
    for (const q of side) {
      expect(CJK.test(q.desc), `${q.id}: desc có chữ Hán`).toBe(false);
      for (const group of [q.talk.offer, q.talk.progress, q.talk.complete])
        for (const line of group)
          expect(CJK.test(line), `${q.id}: "${line}" có chữ Hán`).toBe(false);
    }
  });

  it("nguồn: dòng ghi `npc.uy_tri_han` trong docs/NGUON_NOI_DUNG.md mục 3", () => {
    expect(NGUON_DOC.includes("uy_tri_han"), "NGUON_NOI_DUNG.md phải ghi nguồn npc.uy_tri_han").toBe(
      true,
    );
  });
});
