// Chuỗi nhiệm vụ chính đi qua BỐN bản đồ (M6, #405; M7.5c thêm Hàn Vân Lĩnh): mỗi bản đồ một phòng (một World), nhân vật mang theo nhiệm vụ / túi / ví khi qua cổng.
// Kiểm: người chơi không đội làm được hết chuỗi chính tới Nguyên Anh (trừ nhiệm vụ cuối là trùm theo đội, giả lập hạ trùm), mỗi nhiệm vụ nhận / trả đúng NPC ở đúng phòng.
import { describe, expect, it } from "vitest";
import {
  AM_SUONG_ID,
  DEFAULT_MAP_ID,
  HAC_PHONG_ID,
  HAN_VAN_ID,
  HO_LAM_HAI_ID,
  LANG_HOANG_ID,
  LIET_HO_HOANG_ID,
  MA_XA_HOANG_ID,
  UY_VAN_ID,
  TRIEU_KHU_ID,
  U_HON_DIEN_ID,
  KIEM_TRACH_ID,
  THIEN_MON_HA_ID,
  MAIN_QUEST_START,
  NPC_BY_ID,
  QUESTS,
  QUEST_BY_ID,
  expToNext,
  getMap,
  stepOf,
  type QuestDef,
} from "@tien-gioi/shared";
import { addPlayer, makeWorld } from "./test-helpers";
import { giveItem } from "./inventory";
import { acceptQuest, talk, turnInQuest } from "./npc";
import { onMonsterKilled, refreshQuests } from "./quests";
import { applyStats } from "./progression";

type Room = ReturnType<typeof makeWorld> & {
  p: ReturnType<typeof addPlayer>["p"];
  c: ReturnType<typeof addPlayer>["c"];
};

/** Các phòng (tên hàm giữ từ lúc có bốn bản đồ; từ #1465 thêm Lang Hoang), MỘT nhân vật "a" dùng chung nhiệm vụ / túi / ví (như khi qua cổng: lưu rồi nạp ở phòng đích). */
function fourRooms() {
  const mk = (id: string): Room => {
    const t = makeWorld(getMap(id)!);
    const { p, c } = addPlayer(t.w, "a", 1, 8);
    return { ...t, p, c };
  };
  const rooms: Record<string, Room> = {
    [DEFAULT_MAP_ID]: mk(DEFAULT_MAP_ID),
    [HAC_PHONG_ID]: mk(HAC_PHONG_ID),
    [AM_SUONG_ID]: mk(AM_SUONG_ID),
    [HAN_VAN_ID]: mk(HAN_VAN_ID),
    // Phòng thứ năm (#1465 giai đoạn 2 lát 1): NPC giao việc phụ Tuyết Đao Quan đứng ở Lang Hoang, nên "nhiệm vụ nào cũng được giao ở phòng có thật" cần phòng này
    [LANG_HOANG_ID]: mk(LANG_HOANG_ID),
    // Phòng thứ sáu (#1465 giai đoạn 2 lát 3): NPC chuỗi chương 6 đứng ở Uy Vân Kinh
    [UY_VAN_ID]: mk(UY_VAN_ID),
    // Phòng thứ bảy (#1663 lát 7-C): NPC chuỗi chương 7 đứng ở Triều Khư
    [TRIEU_KHU_ID]: mk(TRIEU_KHU_ID),
    // Phòng thứ tám (#1663 lát 8-C): NPC chuỗi chương 8 đứng ở U Hồn Điện
    [U_HON_DIEN_ID]: mk(U_HON_DIEN_ID),
    // Phòng thứ chín (#1703 lát 9-C): NPC chuỗi chương 9 đứng ở Kiếm Trạch
    [KIEM_TRACH_ID]: mk(KIEM_TRACH_ID),
    // Phòng thứ mười (#1703 lát 10-C): NPC chuỗi chương 10 đứng ở Thiên Môn Hạ
    [THIEN_MON_HA_ID]: mk(THIEN_MON_HA_ID),
    // Phòng thứ mười một (#2106 lát 1): hai NPC Mị Ảnh Trạm giao ba việc phụ Hồ Lâm Hải (nhánh phụ của Hắc Phong Cốc)
    [HO_LAM_HAI_ID]: mk(HO_LAM_HAI_ID),
    // Phòng thứ mười hai (#2496): trạm trưởng Tranh Cường giao một việc phụ Liệt Hổ Hoang (nhánh phụ của Lang Hoang)
    [LIET_HO_HOANG_ID]: mk(LIET_HO_HOANG_ID),
    // Phòng thứ mười ba (#2036 lô ii): sứ giả Huệ Nghiêm giao hai việc phụ Kim Cương Tự ở Hương Hỏa Trạm (Ma Xà Hoang)
    [MA_XA_HOANG_ID]: mk(MA_XA_HOANG_ID),
  };
  const all = Object.values(rooms);
  const base = all[0];
  for (const r of all.slice(1)) {
    r.c.quests = base.c.quests; // cùng một sổ nhiệm vụ / túi
    r.c.inv = base.c.inv;
  }
  const sync = (from: Room) => {
    for (const r of all) {
      r.c.coin = from.c.coin;
      if (r === from) continue;
      r.p.realm = from.p.realm;
      r.p.tier = from.p.tier;
      r.p.exp = from.p.exp;
      applyStats(r.p, true);
    }
  };
  const at = (npcId: string) => {
    const npc = NPC_BY_ID[npcId];
    const room = rooms[npc.mapId ?? DEFAULT_MAP_ID];
    room.p.x = npc.x + 10;
    room.p.y = npc.y;
    sync(room);
    return room;
  };
  return { rooms, all, at, sync };
}

describe("chuỗi nhiệm vụ chính qua bốn bản đồ", () => {
  it("người chơi KHÔNG đội làm được trọn chuỗi chính: từ Trưởng trấn (Lạc Hà) qua Trạm trưởng Vọng Sương tới Trạm trưởng Hàn Vân và nhiệm vụ cuối", () => {
    const { all, at, sync } = fourRooms();
    const done: string[] = [];
    for (let id: string | undefined = MAIN_QUEST_START; id; id = QUEST_BY_ID[id].next) {
      const def: QuestDef = QUEST_BY_ID[id];
      // Cảnh giới tối thiểu để nhận: người chơi đã tu tới đó (săn quái / đả tọa nằm ở hệ thống khác)
      if (
        def.minRealm &&
        stepOf(all[0].p.realm, all[0].p.tier) < stepOf(def.minRealm.realm, def.minRealm.tier)
      )
        for (const r of all) {
          r.p.realm = def.minRealm.realm;
          r.p.tier = def.minRealm.tier;
          r.p.exp = 0;
          applyStats(r.p, true);
        }
      const giver = at(def.giver);
      acceptQuest(giver.w, "a", id);
      expect(
        giver.c.quests.active.map((a) => a.id),
        `nhận ${id} ở phòng của ${def.giver}`,
      ).toContain(id);
      for (const s of def.steps) {
        if (s.kind === "kill")
          for (let i = 0; i < s.count; i++) onMonsterKilled(giver.w, "a", s.monster);
        else if (s.kind === "collect") giveItem(giver.w, "a", s.itemId, s.count);
        else if (s.kind === "talk") {
          const room = at(s.npcId);
          talk(room.w, "a", s.npcId);
        } else if (s.kind === "sit") {
          // Bước đả tọa: giả lập ngồi đủ số giây (máy chủ đếm giây là logic bước 2)
          const active = giver.c.quests.active.find((a) => a.id === id);
          if (active) active.count = s.seconds;
        } else if (stepOf(giver.p.realm, giver.p.tier) < stepOf(s.realm, s.tier)) {
          // Giả lập tu luyện tới mốc (đột phá / đả tọa nằm ở hệ thống khác)
          for (const r of all) {
            r.p.realm = s.realm;
            r.p.tier = s.tier;
            r.p.exp = 0;
            applyStats(r.p, true);
          }
          sync(giver);
        }
        refreshQuests(giver.w, "a");
      }
      const back = at(def.giver);
      turnInQuest(back.w, "a", id);
      expect(back.c.quests.done, `${id}: trả ở phòng của ${def.giver}`).toContain(id);
      done.push(id);
    }
    expect(done).toHaveLength(41); // 23 tới Thiên Hàn Vương + ba nhiệm vụ chương 5 (#1465 lát 2) + ba chương 6 (lát 3) + ba chương 7 (#1663 lát 7-C) + ba chương 8 (lát 8-C) + ba chương 9 (#1703 lát 9-C) + ba chương 10 (lát 10-C)
    expect(done.slice(-31)).toEqual([
      "vong_suong",
      "suong_ho_hoan",
      "thach_quy_giap",
      "doc_thiem_nang",
      "kim_dan_hau_ky",
      "lang_han_quan",
      "han_van_len",
      "han_lang_hoan",
      "phong_nha_cham",
      "cot_tuong_cot",
      "doc_tuoc_nang_cb",
      "nguyen_anh_hau_ky",
      "thien_han_hoan",
      "lang_hoang_vong_quan",
      "lang_hoang_lang_con",
      "lang_hoang_duong_mau",
      "uy_van_vao_thanh",
      "uy_van_so_tran",
      "uy_van_phong_chu",
      "trieu_khu_cong_bac",
      "trieu_khu_dem_trieu_rut",
      "trieu_khu_mo_rong",
      "u_hon_dien_vong_quan",
      "u_hon_dien_bia",
      "u_hon_dien_hoang_chan_cua",
      "kiem_trach_cong_bac",
      "kiem_trach_kiem_gay",
      "kiem_trach_tan_bia",
      "thien_mon_ha_cong_bac",
      "thien_mon_ha_tam_thien_hoi",
      "thien_mon_ha_chan_tuong",
    ]);
    // người chơi cuối chuỗi đã là Hóa Thần hậu kỳ (`lang_hoang_vong_quan` đẩy lên sơ kỳ bằng `reachRealm`, `lang_hoang_duong_mau` đòi từ trung kỳ, `uy_van_so_tran` / `uy_van_phong_chu` đòi từ hậu kỳ); các bước reachRealm đẩy bậc lên đúng thang
    expect(stepOf(all[0].p.realm, all[0].p.tier)).toBeGreaterThanOrEqual(stepOf(5, 2));
    expect(expToNext(4, 2)).toBe(Math.round(288000 * Math.pow(1.15, 2)));
    // nhiệm vụ nối `lang_han_quan` giao ở Âm Sương nhưng bước nói chuyện ở Hàn Vân: hai NPC ở hai phòng khác nhau
    expect(NPC_BY_ID[QUEST_BY_ID.lang_han_quan.giver].mapId).toBe(AM_SUONG_ID);
    expect(NPC_BY_ID.tram_truong_han.mapId).toBe(HAN_VAN_ID);
  });

  it("nhiệm vụ nào cũng được giao bởi NPC đứng đúng bản đồ có thật; NPC ở phòng khác không nhận được nhầm", () => {
    const { rooms } = fourRooms();
    for (const q of QUESTS) {
      const npc = NPC_BY_ID[q.giver];
      expect(npc, q.id).toBeDefined();
      const here = rooms[npc.mapId ?? DEFAULT_MAP_ID];
      expect(here.w.map.def.id).toBe(npc.mapId ?? DEFAULT_MAP_ID);
    }
    // đứng ở Vọng Sương (đúng toạ độ trạm trưởng) nhưng ở phòng Lạc Hà: không có NPC đó trong phòng, không nhận được
    const lacHa = rooms[DEFAULT_MAP_ID];
    lacHa.p.x = NPC_BY_ID.tram_truong.x;
    lacHa.p.y = NPC_BY_ID.tram_truong.y;
    lacHa.p.realm = 3;
    lacHa.p.tier = 0;
    acceptQuest(lacHa.w, "a", "suong_ho_quay");
    expect(lacHa.c.quests.active.map((a) => a.id)).not.toContain("suong_ho_quay");
    // tương tự với Trạm trưởng Hàn Vân: đứng đúng toạ độ nhưng ở phòng Lạc Hà thì không nhận được nhiệm vụ lặp của Hàn Vân
    lacHa.p.x = NPC_BY_ID.tram_truong_han.x;
    lacHa.p.y = NPC_BY_ID.tram_truong_han.y;
    lacHa.p.realm = 4;
    lacHa.p.tier = 1;
    acceptQuest(lacHa.w, "a", "han_lang_quay");
    expect(lacHa.c.quests.active.map((a) => a.id)).not.toContain("han_lang_quay");
  });

  it("việc phụ Mãng hoạn và ba nhiệm vụ lặp ở Vọng Sương nhận / trả được đúng phòng và đúng bậc", () => {
    const { at, sync, all } = fourRooms();
    // Trúc Cơ sơ kỳ: nhận việc phụ ở Lạc Hà
    for (const r of all) {
      r.p.realm = 2;
      r.p.tier = 0;
      applyStats(r.p, true);
    }
    const lh = at("truong_tran");
    acceptQuest(lh.w, "a", "mang_hoan");
    expect(lh.c.quests.active.map((a) => a.id)).toContain("mang_hoan");
    // Kim Đan sơ kỳ: nhiệm vụ lặp ở trạm; Độc nang (minRealm Trung kỳ) chưa nhận được
    for (const r of all) {
      r.p.realm = 3;
      r.p.tier = 0;
      applyStats(r.p, true);
    }
    const vs = at("tram_truong");
    sync(vs);
    acceptQuest(vs.w, "a", "suong_ho_quay");
    acceptQuest(vs.w, "a", "doc_nang_nop");
    const ids = vs.c.quests.active.map((a) => a.id);
    expect(ids).toContain("suong_ho_quay");
    expect(ids).not.toContain("doc_nang_nop");
    for (let i = 0; i < 20; i++) onMonsterKilled(vs.w, "a", "suong_ho");
    turnInQuest(vs.w, "a", "suong_ho_quay");
    expect(Object.keys(vs.c.quests.daily)).toContain("suong_ho_quay"); // nhiệm vụ lặp: ghi ngày đã làm
  });
});
