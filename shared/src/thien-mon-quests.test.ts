// #1464 [75-E1] phần còn lại (A chốt 24/12): hai móc truyện chương 1-2 còn dở —
//   - "Mũi kiếm gãy" (Đoạn Thiên): gộp vào thoại `complete` việc `mang_hoan` (KHÔNG quest mới / exp / vật phẩm).
//   - "Bia không chữ": việc phụ talk-only do Đỗ Tang (an_gia_van_mong) giao, exp nhỏ trong chỗ còn lại của việc phụ Luyện Khí.
// Test chốt chặn: đột biến (xóa câu mũi kiếm gãy / xóa việc phụ / đổi exp / đổi giver) phải làm đỏ ít nhất một ca.
// KHÔNG đụng trần việc phụ (kim-dan-world.test.ts); title KHÔNG phải "Kỳ ngộ" (để KHÔNG lọt ky-ngo) và giver KHÔNG thuộc LA_HA_GIVERS
// (để KHÔNG đụng lac-ha-sidequests cố định 3). Nguồn lore Vạn Kiếp: docs/NGUON_NOI_DUNG.md mục 3.
import { describe, expect, it } from "vitest";
import { QUEST_BY_ID, NPC_BY_ID } from "./index";
import { expToNext } from "./realms";

/** Chữ Hán (CJK): lời thoại / mô tả Tiên Giới tiếng Việt, KHÔNG được có. Viết bằng mã thoát để không kích hoạt bộ quét no-cjk. */
const CJK = /[\u3400-\u4DBF\u4E00-\u9FFF\uF908-\uFAFF]/;

describe("#1464 [75-E1] móc truyện chương 1-2 còn dở", () => {
  it("Mũi kiếm gãy (Đoạn Thiên) được kể trong thoại complete việc mang_hoan (gộp thoại, KHÔNG quest mới): >= 2 mẩu chữ BẮT BUỘC có mặt", () => {
    const q = QUEST_BY_ID.mang_hoan;
    expect(q, "mang_hoan tồn tại").toBeDefined();
    const complete = q.talk.complete.join(" ");
    const co = ["mũi kiếm gãy", "Đoạn Thiên", "gãy ở mũi"];
    const hit = co.filter((c) => complete.includes(c));
    expect(
      hit.length,
      `mang_hoan.complete phải kể mũi kiếm gãy (thấy ${hit.length}/${co.length}): ${complete}`,
    ).toBeGreaterThanOrEqual(2);
  });

  it("Bia không chữ: việc phụ talk-only do Đỗ Tang giao, Luyện Khí, exp nhỏ trong chỗ còn lại, title KHÔNG phải kỳ ngộ, KHÔNG chữ Hán / xưng 'bạn'", () => {
    const q = QUEST_BY_ID.lac_ha_bia_khong_chu;
    expect(q, "việc phụ Bia không chữ tồn tại").toBeDefined();
    expect(q!.giver, "giver").toBe("an_gia_van_mong");
    expect(NPC_BY_ID[q!.giver], "giver NPC thật").toBeDefined();
    expect(
      q!.title.startsWith("Kỳ ngộ"),
      "title KHÔNG phải kỳ ngộ (để KHÔNG lọt ky-ngo test)",
    ).toBe(false);
    expect(q!.desc.startsWith("Việc phụ (không bắt buộc)"), "desc việc phụ").toBe(true);
    // talk-only: một bước talk tới CHÍNH giver (nhận là xong bước, như ky_ngu_*)
    expect(q!.steps, "đúng một bước").toHaveLength(1);
    const st = q!.steps[0];
    expect(st?.kind === "talk" && st.npcId, "talk tới giver").toBe("an_gia_van_mong");
    // minRealm Luyện Khí (realm 1)
    expect(q!.minRealm?.realm, "minRealm Luyện Khí").toBe(1);
    // exp: trên sàn 2 % thanh bậc nhận (tier 0)
    const floor = Math.ceil(0.02 * expToNext(1, 0));
    expect(q!.rewards.exp ?? 0, `exp trên sàn ${floor}`).toBeGreaterThanOrEqual(floor);
    // tổng CẢ CÁC việc phụ Luyện Khí <= trần 5 % tổng thanh (room còn lại)
    const laSide = Object.values(QUEST_BY_ID).filter(
      (x) =>
        x &&
        !x.daily &&
        x.desc.startsWith("Việc phụ (không bắt buộc)") &&
        (x.minRealm?.realm ?? 99) === 1,
    );
    const total = laSide.reduce((a, x) => a + (x.rewards.exp ?? 0), 0);
    const bar = [0, 1, 2, 3, 4, 5, 6, 7, 8].reduce((a, t) => a + expToNext(1, t), 0);
    expect(total / bar, `tổng việc phụ Luyện Khí ${total}/${bar} vượt 5 %`).toBeLessThanOrEqual(
      0.05,
    );
    // talk đầy + KHÔNG chữ Hán / xưng 'bạn'
    expect(
      q!.talk.offer.length && q!.talk.progress.length && q!.talk.complete.length,
      "talk đầy",
    ).toBeGreaterThan(0);
    for (const line of [
      q!.desc,
      q!.title,
      ...q!.talk.offer,
      ...q!.talk.progress,
      ...q!.talk.complete,
    ]) {
      expect(CJK.test(line), `chữ Hán: ${line}`).toBe(false);
      expect(line.includes("bạn"), `xưng "bạn": ${line}`).toBe(false);
    }
  });
});
