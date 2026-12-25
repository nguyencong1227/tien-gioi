// Việc phụ sứ giả Kim Cương Tự (Huệ Nghiêm, mục 83 #2036 lô ii): điểm đến tông môn nguồn ở Hương Hỏa Trạm (Ma Xà Hoang).
// Khác việc phụ Ma Xà Hoang gắn kinh quyển: ở đây thưởng CHỈ exp + đan có sẵn, KHÔNG thưởng kinh quyển / trang bị mới
// (issue: "KHÔNG đồ trang bị / sách chiêu mới làm thưởng"). Steps collect trỏ vật phẩm sinh ở Ma Xà Hoang;
// exp trên sàn 2 %, dưới trần side Kim Đan 8 % tổng thanh (#2641, questExpCapSide(3)) — tổng Kim Đan vẫn dưới trần 16,5 % (quest-reward.test.ts).
// LƯU (#2820, A 25/12): LÔ NÀY CHỈ giữ MỘT việc phụ (`hx_tay_ue_xa_mieu`); việc phụ thứ hai `hx_tru_huyen_lan` (kill đầu đàn) để lô sau —
// vì hai việc phụ ở SÀN 2 % (tổng 2064) vẫn đẩy mô hình Kim Đan xuống 3,7899h < mốc 3,8h (mục 30). A chốt KHÔNG hạ mốc / KHÔNG nới sàn.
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
  DROP_TABLES,
  getMap,
  MA_XA_HOANG_ID,
  questExpCapSide,
  expToNext,
} from "./index";

/** Chữ Hán (CJK): lời thoại / mô tả Tiên Giới tiếng Việt, KHÔNG được có. */
const CJK = /[\u4e00-\u9fff\u3400-\u4dbf\uf900-\ufaff]/;

/** Việc phụ của sứ giả Kim Cương Tự (đúng id, đổi / thêm / bớt đều đỏ). LÔ NÀY CHỈ MỘT (#2820 A chốt: việc phụ thứ hai để lô sau). */
const IDS = ["hx_tay_ue_xa_mieu"] as const;
/** NPC giao: sứ giả Kim Cương, đứng ở Ma Xà Hoang. */
const GIVER = "hue_nghiem";

const NGUON_DOC = readFileSync(
  resolve(dirname(fileURLToPath(import.meta.url)), "../../docs/NGUON_NOI_DUNG.md"),
  "utf8",
);

describe("việc phụ sứ giả Kim Cương Tự (#2036 điểm đến tông môn nguồn, lô ii)", () => {
  const side = IDS.map((id) => QUEST_BY_ID[id]);

  it("đúng VIỆC PHỤ (lô ii chỉ một; việc phụ thứ hai để lô sau #2820), NPC giao (sứ giả Kim Cương đứng ở Ma Xà Hoang); mô tả mở đầu 'Việc phụ (không bắt buộc)', không lặp, không thuộc chuỗi chính", () => {
    for (const id of IDS) {
      const q = QUEST_BY_ID[id];
      expect(q, id).toBeDefined();
      expect(q.giver, id).toBe(GIVER);
      expect(NPC_BY_ID[q.giver]?.mapId, `${id}: NPC giao đứng ở Ma Xà Hoang`).toBe(MA_XA_HOANG_ID);
      expect(q.desc.startsWith("Việc phụ (không bắt buộc)"), id).toBe(true);
      expect(q.daily, id).toBeFalsy();
      expect(
        QUESTS.some((o) => o.next === id),
        `${id}: không được là next của nhiệm vụ nào`,
      ).toBe(false);
      expect(q.next, id).toBeUndefined();
    }
  });

  it("steps chỉ kill/collect trỏ quái SINH ở Ma Xà Hoang và vật phẩm có thật; KHÔNG dùng sách / trang bị làm thưởng (ràng buộc #2036)", () => {
    const mxh = getMap(MA_XA_HOANG_ID)!;
    for (const q of side) {
      for (const st of q.steps) {
        if (st.kind === "kill") {
          expect(MONSTER_BY_ID[st.monster], `${q.id}: ${st.monster}`).toBeDefined();
          expect(
            mxh.monsterCapOf(st.monster),
            `${q.id}: ${st.monster} sinh ở Ma Xà Hoang`,
          ).toBeGreaterThan(0);
          expect(st.count > 0, `${q.id}: count dương`).toBe(true);
        }
        if (st.kind === "collect") {
          expect(ITEM_BY_ID[st.itemId], `${q.id}: ${st.itemId}`).toBeDefined();
          // Collect PHẢI nhặt được TẠI CHỖ: vật phẩm rơi từ ít nhất một loài SINH ở bản đồ người giao (Ma Xà Hoang).
          // Đột biến ĐỎ: đổi `xa_thue` -> `vay_mang` (chỉ rơi từ `mang`/`yeu_vuong`, KHÔNG loài nào ở Ma Xà Hoang rơi) -> droppers rỗng -> ĐỎ (#2820 A 15:22).
          const droppers = Object.entries(DROP_TABLES)
            .filter(([, table]) => table.some((e) => e.itemId === st.itemId))
            .map(([m]) => m)
            .filter((m) => mxh.monsterCapOf(m) > 0);
          expect(
            droppers.length > 0,
            `${q.id}: ${st.itemId} phải rơi từ ít nhất một loài sinh ở Ma Xà Hoang`,
          ).toBe(true);
        }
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

  it("thưởng exp trong khung: >= 2 % (sàn) và <= trần side Kim Đan (questExpCapSide(3), #2641) tổng thanh tại cảnh giới nhận (minRealm)", () => {
    for (const id of IDS) {
      const q = QUEST_BY_ID[id];
      const bar = expToNext(q.minRealm!.realm, q.minRealm!.tier);
      const floor = Math.ceil(0.02 * bar);
      const cap = Math.floor(questExpCapSide(q.minRealm!.realm) * bar);
      expect(typeof q.rewards.exp, `${id}: exp`).toBe("number");
      expect(q.rewards.exp!, `${id}: dưới sàn 2 % (${floor})`).toBeGreaterThanOrEqual(floor);
      expect(q.rewards.exp!, `${id}: quá trần side (${cap})`).toBeLessThanOrEqual(cap);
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

  it("nguồn: dòng ghi `npc.hue_nghiem` trong docs/NGUON_NOI_DUNG.md mục 3", () => {
    expect(
      NGUON_DOC.includes("hue_nghiem"),
      "NGUON_NOI_DUNG.md phải ghi nguồn npc.hue_nghiem",
    ).toBe(true);
  });
});
