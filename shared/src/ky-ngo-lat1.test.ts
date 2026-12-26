// Kỳ ngộ đợt 1 (#2037, mục 83): NPC ẩn kể chuyện, mỗi kiếp một lần, thưởng nhỏ trong khung việc phụ.
// Lát 1 đặt trên Lạc Hà, lát 2 đặt trên Lang Hoang + Bến Vong Xuyên (Triều Khư); thêm kỳ ngộ bản đồ khác
// thì THÊM dòng vào EXPECT dưới (test đỏ nếu có kỳ ngộ chưa ghi). Test chốt chặn: đột biến dữ liệu (đổi giver / bước talk / daily / next /
// minRealm / exp / toạ độ NPC / thêm chữ Hán) phải làm đỏ ít nhất một ca. Nguồn flavor Vạn Kiếp Tu Tiên (xem docs/NGUON_NOI_DUNG.md mục 3).
import { describe, expect, it } from "vitest";
import {
  QUESTS,
  NPC_BY_ID,
  NPCS,
  getMap,
  expToNext,
  DEFAULT_MAP_ID,
  LANG_HOANG_ID,
  TRIEU_KHU_ID,
  U_HON_DIEN_ID,
  HO_LAM_HAI_ID,
  PLAYER_RADIUS,
} from "./index";
import { adoptTiledMapFiles } from "./map-files";

// NPC đứng theo bản đồ người chơi thấy (tệp Tiled), không phải bản sinh theo seed (mục 114)
adoptTiledMapFiles();

/** Chữ Hán (CJK): lời thoại / mô tả Tiên Giới tiếng Việt, KHÔNG được có. Viết bằng mã thoát để không kích hoạt bộ quét no-cjk. */
const CJK = /[\u3400-\u4DBF\u4E00-\u9FFF\uF900-\uFAFF]/;

/** Kỳ ngộ = nhiệm vụ có tiêu đề bắt đầu "Kỳ ngộ". */
const KY_NGO = QUESTS.filter((q) => q.title.startsWith("Kỳ ngộ"));

/**
 * Các kỳ ngộ ĐÃ DỰNG (đợt 1, lát 1 + lát 2 + lát 3 + lát 4 Hồ Lâm Hải #2106): mỗi cái one NPC ẩn giao, bản đồ, cảnh giới kỳ vọng.
 * Thêm kỳ ngộ mới (lát 5+) vào đây — test đỏ nếu có kỳ ngộ KHÔNG trong EXPECT (đừng để kỳ ngộ chưa kiểm lọt vào).
 */
const EXPECT: Record<string, { giver: string; map: string; realm: number }> = {
  ky_ngu_vach_da: { giver: "an_gia_van_mong", map: DEFAULT_MAP_ID, realm: 1 },
  ky_ngu_ho_dan: { giver: "an_gia_ho_dan", map: DEFAULT_MAP_ID, realm: 1 },
  ky_ngu_suong_canh: { giver: "an_gia_suong_canh", map: LANG_HOANG_ID, realm: 5 },
  ky_ngu_binh_tro: { giver: "an_gia_binh_tro", map: TRIEU_KHU_ID, realm: 6 },
  ky_ngu_thanh_xa: { giver: "an_gia_thanh_xa", map: U_HON_DIEN_ID, realm: 7 },
  ky_ngu_tam_thuy: { giver: "an_gia_tam_thuy", map: U_HON_DIEN_ID, realm: 7 },
  // Lát 4 (#2106, mục 83; A chốt 25/12): ẩn giả Tịch Yên bên hồ lặng Mị Ảnh Trạm, Trúc Cơ (realm 2), exp 100 (sàn 88 / trần 176).
  ky_ngu_tieng_goi: { giver: "an_gia_tich_yen", map: HO_LAM_HAI_ID, realm: 2 },
};
const EXPECTED_IDS = Object.keys(EXPECT).sort();

describe("kỳ ngộ đợt 1 (#2037, mục 83, lát 1 + lát 2 + lát 3 + lát 4 Hồ Lâm Hải #2106)", () => {
  it("mỗi kỳ ngộ đã ghi trong EXPECT đều có thật (titled 'Kỳ ngộ'), giao bởi NPC ẩn thật; KHÔNG có kỳ ngộ nào ngoài EXPECT", () => {
    const ids = KY_NGO.map((q) => q.id).sort();
    expect(ids, "tập kỳ ngộ phải đúng EXPECT").toEqual(EXPECTED_IDS);
    for (const q of KY_NGO) {
      const exp = EXPECT[q.id];
      expect(exp, `${q.id}: kỳ ngộ mới — thêm vào EXPECT`).toBeDefined();
      expect(NPC_BY_ID[q.giver], `${q.giver} không tồn tại`).toBeDefined();
    }
  });

  it("mỗi kỳ ngộ: KHÔNG daily, KHÔNG nối chuỗi, một bước talk tới CHÍNH NPC giao (nhận là xong bước, trả ngay)", () => {
    for (const q of KY_NGO) {
      expect(q.daily ?? false, `${q.id}: kỳ ngộ KHÔNG lặp`).toBe(false);
      expect(q.next ?? "", `${q.id}: kỳ ngộ KHÔNG nối chuỗi`).toBe("");
      expect(q.steps, `${q.id}: đúng một bước`).toHaveLength(1);
      const st = q.steps[0];
      expect(st?.kind, `${q.id}: bước là talk`).toBe("talk");
      // giver == bước talk: nhận nhiệm vụ là tự động xong bước (acceptQuest gọi onTalked(giver))
      expect(st?.kind === "talk" && st.npcId, `${q.id}: talk tới NPC khác giver`).toBe(q.giver);
    }
  });

  it("NPC ẩn đứng đúng bản đồ kỳ vọng, trong trấn, ô đi được, cách NPC khác > 64px", () => {
    for (const q of KY_NGO) {
      const exp = EXPECT[q.id];
      const npc = NPC_BY_ID[q.giver];
      const mapId = npc.mapId ?? DEFAULT_MAP_ID;
      expect(mapId, `${q.id}: NPC đứng sai bản đồ`).toBe(exp.map);
      const map = getMap(mapId)!;
      expect(map.inTown(npc.x, npc.y), `${q.id}: NPC "${npc.id}" ngoài trấn`).toBe(true);
      expect(
        map.circleBlocked(npc.x, npc.y, PLAYER_RADIUS),
        `${q.id}: NPC "${npc.id}" đứng đè vật cản`,
      ).toBe(false);
      for (const other of NPCS) {
        if (other === npc) continue;
        const same = (other.mapId ?? DEFAULT_MAP_ID) === mapId;
        if (!same) continue; // chỉ so sánh khoảng cách với NPC cùng bản đồ
        expect(
          Math.hypot(other.x - npc.x, other.y - npc.y) > 64,
          `${q.id}: NPC "${npc.id}" sát NPC "${other.id}"`,
        ).toBe(true);
      }
    }
  });

  it("minRealm khớp cảnh giới bản đồ; exp là thưởng tu vi NHỎ (>= sàn 2 %, <= trần 4 % tổng thanh BẬC NHẬN) — kỳ ngộ là bước phụ, KHÔNG phải đường tắt", () => {
    for (const q of KY_NGO) {
      const exp = EXPECT[q.id];
      expect(q.minRealm, `${q.id}: phải có minRealm`).toBeDefined();
      expect(q.minRealm!.realm, `${q.id}: minRealm sai cảnh giới`).toBe(exp.realm);
      const tierBar = expToNext(q.minRealm!.realm, q.minRealm!.tier ?? 0);
      const reward = q.rewards.exp ?? 0;
      expect(reward, `${q.id}: kỳ ngộ phải thưởng tu vi`).toBeGreaterThan(0);
      expect(
        reward >= Math.ceil(0.02 * tierBar),
        `${q.id}: thưởng dưới sàn 2 % thanh bậc nhận (${tierBar}): ${reward}`,
      ).toBe(true);
      expect(
        reward <= Math.ceil(0.04 * tierBar),
        `${q.id}: thưởng quá trần 4 % thanh bậc nhận (${tierBar}): ${reward}`,
      ).toBe(true);
    }
  });

  it("tiêu đề / mô tả / thoại KHÔNG trùng nhau, KHÔNG xưng 'bạn', KHÔNG chữ Hán", () => {
    expect(new Set(KY_NGO.map((q) => q.title)).size).toBe(KY_NGO.length);
    expect(new Set(KY_NGO.map((q) => q.desc)).size).toBe(KY_NGO.length);
    for (const q of KY_NGO) {
      expect(CJK.test(q.title), `${q.id}: tiêu đề có chữ Hán`).toBe(false);
      expect(CJK.test(q.desc), `${q.id}: desc có chữ Hán`).toBe(false);
      for (const group of [q.talk.offer, q.talk.progress, q.talk.complete])
        for (const line of group) {
          expect(CJK.test(line), `${q.id}: "${line}" có chữ Hán`).toBe(false);
          expect(line.includes("bạn"), `${q.id}: xưng "bạn"`).toBe(false);
        }
    }
  });
});
