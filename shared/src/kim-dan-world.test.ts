// Thế giới Kim Đan (M6, #404): ba bản đồ nối nhau, quái chỉ sinh ở Âm Sương Trạch, nhiệm vụ làm được từ đầu tới cuối.
import { describe, expect, it } from "vitest";
import { adoptTiledMapFiles } from "./map-files";
import {
  AM_SUONG_ID,
  BLOCKING,
  DEFAULT_MAP_ID,
  DROP_TABLES,
  HAC_PHONG_ID,
  MAPS,
  MONSTER_BY_ID,
  questExpCapSide,
  NPC_BY_ID,
  PLAYER_RADIUS,
  PROTOCOL_VERSION,
  MIN_PROTOCOL_VERSION,
  QUESTS,
  QUEST_BY_ID,
  KIM_DAN_RECIPES,
  RECIPES,
  SHOP_BY_NPC,
  TILE,
  getMap,
  npcsOfMap,
  expToNext,
  stepOf,
} from "./index";

const KD_MONSTERS = ["suong_ho", "thach_quy", "doc_thiem", "hac_giao"];

describe("Âm Sương Trạch: bản đồ thứ ba", () => {
  const m = getMap(AM_SUONG_ID)!;

  it("nối Hắc Phong Cốc bằng cặp cổng hac_phong_bac <-> am_suong_nam; chuỗi Lạc Hà -> Hắc Phong -> Âm Sương đi được và quay lại được", () => {
    const hp = getMap(HAC_PHONG_ID)!;
    const north = hp.portals.find((p) => p.id === "hac_phong_bac")!;
    const south = m.portals.find((p) => p.id === "am_suong_nam")!;
    expect([north.toMap, north.toPortal]).toEqual([AM_SUONG_ID, "am_suong_nam"]);
    expect([south.toMap, south.toPortal]).toEqual([HAC_PHONG_ID, "hac_phong_bac"]);
    // tên cổng khác nhau để dấu cổng / bản đồ nhỏ không nhập nhằng
    const names = MAPS.flatMap((x) => (x.portals ?? []).map((p) => p.name));
    expect(new Set(names).size).toBe(names.length);
    expect(names).toEqual(
      expect.arrayContaining(["Bắc Môn Quan", "Nam Môn Quan", "Vọng Trạch Quan", "Hồi Phong Quan"]),
    );
    // đi từ Lạc Hà qua hai cổng tới Âm Sương rồi về
    let cur = DEFAULT_MAP_ID;
    for (const hop of ["lac_ha_bac", "hac_phong_bac"]) {
      const p = getMap(cur)!.portals.find((x) => x.id === hop)!;
      cur = p.toMap;
    }
    expect(cur).toBe(AM_SUONG_ID);
    const back = [south.id, "hac_phong_nam"].reduce(
      (c, id) => getMap(c)!.portals.find((x) => x.id === id)!.toMap,
      AM_SUONG_ID,
    );
    expect(back).toBe(DEFAULT_MAP_ID);
  });

  it("tên bản đồ / trạm, trạm an toàn ở phía nam, không có loại ô mới (chỉ ô đã có)", () => {
    expect(m.def.name).toBe("Âm Sương Trạch");
    expect(m.townName).toBe("Vọng Sương Trạm");
    expect(m.townPx.y).toBeGreaterThan(m.worldH / 2);
    for (const t of m.tiles) expect(t).toBeLessThanOrEqual(7);
  });

  it("quái Kim Đan CHỈ sinh ở Âm Sương Trạch; tổng quái <= 70 (tick < 10 ms); không Linh Thố", () => {
    for (const id of KD_MONSTERS) {
      expect(m.monsterCapOf(id), id).toBeGreaterThan(0);
      for (const other of MAPS)
        if (other.id !== AM_SUONG_ID)
          expect(getMap(other.id)!.monsterCapOf(id), `${id} @ ${other.id}`).toBe(0);
    }
    expect(m.monsterCapOf("tho")).toBe(0);
    expect(Object.values(m.monsterCap).reduce((a, b) => a + b, 0)).toBeLessThanOrEqual(70);
    expect(m.monsterCapOf("hac_giao")).toBe(6); // người dùng chốt 6 con (mục 54 → 56)
  });

  it("đủ chỗ sinh cho từng loài: ô đi lại được, nối với trạm, ngoài khu an toàn, nguy hiểm >= minDanger, >= 100 ô mỗi quái", () => {
    const seen = new Set<number>([m.def.town.cy * m.def.w + m.def.town.cx]);
    const stack = [[m.def.town.cx, m.def.town.cy]];
    while (stack.length) {
      const [x, y] = stack.pop()!;
      for (const [dx, dy] of [
        [1, 0],
        [-1, 0],
        [0, 1],
        [0, -1],
      ]) {
        const nx = x + dx;
        const ny = y + dy;
        if (nx < 0 || ny < 0 || nx >= m.def.w || ny >= m.def.h) continue;
        const i = ny * m.def.w + nx;
        if (BLOCKING.has(m.tileAt(nx, ny)) || seen.has(i)) continue;
        seen.add(i);
        stack.push([nx, ny]);
      }
    }
    for (const id of KD_MONSTERS) {
      let n = 0;
      for (const i of seen) {
        const x = (i % m.def.w) * TILE + TILE / 2;
        const y = Math.floor(i / m.def.w) * TILE + TILE / 2;
        if (m.dangerAt(x, y) >= MONSTER_BY_ID[id].minDanger && !m.inSafe(x, y)) n++;
      }
      expect(n, id).toBeGreaterThanOrEqual(100 * m.monsterCapOf(id));
    }
  });

  it("ba NPC Vọng Sương đứng trong trạm, trên ô đi lại được; có thợ rèn và lái buôn dùng được", () => {
    adoptTiledMapFiles(); // vùng trạm thật nằm ở tệp Tiled
    const m = getMap(AM_SUONG_ID)!;
    expect(npcsOfMap(AM_SUONG_ID).map((n) => n.id)).toEqual([
      "tram_truong",
      "lai_buon_suong",
      "tho_ren_suong",
    ]);
    for (const n of npcsOfMap(AM_SUONG_ID)) {
      expect(m.inTown(n.x, n.y), n.id).toBe(true);
      expect(m.circleBlocked(n.x, n.y, PLAYER_RADIUS), n.id).toBe(false);
    }
    expect(SHOP_BY_NPC.lai_buon_suong.itemIds).toEqual(
      expect.arrayContaining(["dai_hoi_huyet_dan", "dai_hoi_linh_dan"]),
    );
    expect(SHOP_BY_NPC.lai_buon_suong.itemIds).not.toContain("tu_khi_dan");
    const forge = RECIPES.filter((r) => r.npcId === "tho_ren_suong");
    // Chín món ba bộ Kim Đan (M6) + mười món hài / ngọc bội / pháp bảo bậc Kim Đan (M7.4)
    expect(forge).toHaveLength(9 + 10);
    expect(forge.filter((r) => KIM_DAN_RECIPES.includes(r))).toHaveLength(9);
    expect(RECIPES.filter((r) => r.npcId === "tho_ren").every((r) => r.coin === undefined)).toBe(
      true,
    ); // Lạc Hà: công thức cũ, miễn phí
  });
});

describe("giao thức", () => {
  it("PROTOCOL_VERSION = 10 (3: M7.1 chiêu thức / hành vi quái / kinh quyển; 4: nghề nhỏ #514 vật phẩm `status` + trạm Lò đan / Bàn phù; 5: chặn đường #1061 tin ambush* + bản đồ arena; 6: thêm chiêu thức CT1b #1076 hình / trạng thái / fx mới; 7: vùng ẩn #2663; 8: đảo bay #2989; 9: khu dân cư #3175; 10: khu dân cư 13 nơi còn lại); MIN_PROTOCOL_VERSION KHÔNG đổi (người vận hành quyết lúc phát hành)", () => {
    expect(PROTOCOL_VERSION).toBe(10);
    expect(MIN_PROTOCOL_VERSION).toBe(0);
  });
});

describe("nhiệm vụ Trúc Cơ / Kim Đan làm được từ đầu tới cuối", () => {
  /** Quái nào sinh ra ở ÍT NHẤT một bản đồ. */
  const spawns = (id: string) => MAPS.some((x) => getMap(x.id)!.monsterCapOf(id) > 0);
  /** Vật phẩm nào rơi từ ÍT NHẤT một quái sinh ra được (hoặc là phần thưởng của nhiệm vụ). */
  const obtainable = (itemId: string) =>
    Object.entries(DROP_TABLES).some(
      ([mon, drops]) => spawns(mon) && drops.some((d) => d.itemId === itemId),
    );

  it("mọi bước kill / collect / talk trong MỌI nhiệm vụ trỏ tới thứ có thật và kiếm được (quái sinh ra, đồ rơi được, NPC đứng trên bản đồ)", () => {
    for (const q of QUESTS)
      for (const s of q.steps) {
        if (s.kind === "kill") expect(spawns(s.monster), `${q.id}: ${s.monster}`).toBe(true);
        if (s.kind === "collect") expect(obtainable(s.itemId), `${q.id}: ${s.itemId}`).toBe(true);
        if (s.kind === "talk") expect(NPC_BY_ID[s.npcId], `${q.id}: ${s.npcId}`).toBeDefined();
      }
  });

  it("chuỗi Trúc Cơ do Trưởng trấn giao; chuỗi Kim Đan do Trạm trưởng Vọng Sương giao; vong_suong nối sau thanh_lo_tram", () => {
    for (const id of ["truc_co_nhap_mon", "mang_hoan", "thanh_lo_tram"])
      expect(QUEST_BY_ID[id].giver, id).toBe("truong_tran");
    for (const id of [
      "vong_suong",
      "suong_ho_hoan",
      "thach_quy_giap",
      "doc_thiem_nang",
      "kim_dan_hau_ky",
      "giao_hoan",
    ])
      expect(QUEST_BY_ID[id].giver, id).toBe("tram_truong");
    // Chuỗi Nguyên Anh (M7.5c): nối sau `kim_dan_hau_ky`, nhiệm vụ nối giao ở Vọng Sương, phần còn lại ở Hàn Vân Trạm; giao_hoan (Hắc Giao, theo đội) là việc phụ
    expect(QUEST_BY_ID.kim_dan_hau_ky.next).toBe("lang_han_quan");
    expect(QUEST_BY_ID.lang_han_quan.giver).toBe("tram_truong");
    expect(QUEST_BY_ID.lang_han_quan.steps).toEqual([{ kind: "talk", npcId: "tram_truong_han" }]);
    for (const id of [
      "han_van_len",
      "han_lang_hoan",
      "phong_nha_cham",
      "cot_tuong_cot",
      "doc_tuoc_nang_cb",
      "nguyen_anh_hau_ky",
      "thien_han_hoan",
    ])
      expect(QUEST_BY_ID[id].giver, id).toBe("tram_truong_han");
    expect(QUEST_BY_ID.thanh_lo_tram.next).toBe("vong_suong");
    expect(QUEST_BY_ID.thanh_lo_tram.steps).toEqual([{ kind: "talk", npcId: "lai_buon" }]);
  });

  it("điều kiện nhận khớp độ khó: quái nào cũng nhận được từ bậc người chơi ĐÃ săn được loài đó (không bắt kill thứ chưa an toàn)", () => {
    const minStep = (id: string) =>
      QUEST_BY_ID[id].minRealm
        ? stepOf(QUEST_BY_ID[id].minRealm!.realm, QUEST_BY_ID[id].minRealm!.tier)
        : 0;
    expect(minStep("suong_ho_hoan")).toBeGreaterThanOrEqual(stepOf(3, 0)); // Sương Hồ: an toàn từ Sơ kỳ
    expect(minStep("thach_quy_giap")).toBeGreaterThanOrEqual(stepOf(3, 0));
    expect(minStep("doc_thiem_nang")).toBeGreaterThanOrEqual(stepOf(3, 0));
    // Độc Thiềm chỉ an toàn từ Trung kỳ: nhiệm vụ đòi đạt Trung kỳ TRƯỚC khi hạ
    expect(QUEST_BY_ID.doc_thiem_nang.steps[0]).toEqual({ kind: "reachRealm", realm: 3, tier: 1 });
    expect(minStep("giao_hoan")).toBeGreaterThanOrEqual(stepOf(3, 1)); // Hắc Giao: đội 3 từ Trung kỳ
    // Nguyên Anh (M7.5c): ba loài đầu an toàn từ Sơ kỳ; Độc Tước chỉ từ Trung kỳ (nhiệm vụ đòi đạt Trung kỳ TRƯỚC khi hạ); Thiên Hàn Vương đội 3 từ Trung kỳ
    for (const id of ["han_lang_hoan", "phong_nha_cham", "cot_tuong_cot"])
      expect(minStep(id), id).toBeGreaterThanOrEqual(stepOf(4, 0));
    expect(QUEST_BY_ID.doc_tuoc_nang_cb.steps[0]).toEqual({
      kind: "reachRealm",
      realm: 4,
      tier: 1,
    });
    expect(minStep("thien_han_hoan")).toBeGreaterThanOrEqual(stepOf(4, 1));
  });

  // SÀN / TRẦN thưởng tu vi nhiệm vụ MỘT LẦN (QUYET_DINH_M3 mục 66.4, #1333 bước 2; A chốt ở comment #1333): người dùng muốn trả nhiệm vụ "cảm thấy được",
  // nên mỗi nhiệm vụ chính >= 5 % thanh bậc nhận, mỗi việc phụ >= 2 %. Sàn và trần cũ (5 % / 2,5 %) KHÔNG thể cùng đúng ở Kim Đan / Nguyên Anh (mọi việc chính
  // đạt sàn = 8-9 % tổng thanh), nên trần nới lên 10 % (chuỗi chính mỗi cảnh giới) và 4 % (việc phụ mỗi cảnh giới; NỚI lên 5 % ở mục 90, 21/12/2026). Vẫn là thưởng MỘT lần (không `daily`):
  // cả chuỗi chỉ rút ngắn cảnh giới đó dưới ~10 %. Đổi một con số ở ĐÂY thì đổi cả hai chiều (sàn + trần) có chủ ý, kèm số đo ở docs/CAN_BANG.md.
  const QUEST_EXP_FLOOR_MAIN = 0.05;
  const QUEST_EXP_FLOOR_SIDE = 0.02;
  const QUEST_EXP_CAP_MAIN = 0.1;

  it("SÀN thưởng tu vi: mỗi nhiệm vụ chính không daily >= 5 % thanh bậc nhận (minRealm), mỗi việc phụ >= 2 % (mục 66.4, #1333)", () => {
    for (const q of QUESTS) {
      if (q.daily) continue; // `daily` là dòng thu nhập lặp lại mỗi ngày: giữ nguyên, không áp sàn
      const side = q.desc.startsWith("Việc phụ");
      const bar = expToNext(q.minRealm?.realm ?? 1, q.minRealm?.tier ?? 0);
      const floor = Math.ceil((side ? QUEST_EXP_FLOOR_SIDE : QUEST_EXP_FLOOR_MAIN) * bar);
      expect(
        q.rewards.exp ?? 0,
        `${q.id} (${side ? "việc phụ" : "chính"}): thưởng tu vi dưới sàn ${floor} (thanh bậc nhận ${bar})`,
      ).toBeGreaterThanOrEqual(floor);
    }
  });

  it("thưởng tu vi chuỗi chính mỗi cảnh giới Trúc Cơ / Kim Đan / Nguyên Anh <= 10 % tổng thanh (không biến nhiệm vụ thành đường tắt)", () => {
    const sums = new Map<number, number>();
    for (const q of QUESTS) {
      if (q.daily || !q.rewards.exp) continue;
      // Chỉ tính chuỗi chính: việc phụ (không bắt buộc) là thưởng cho công sức săn quái thêm, có trần RIÊNG ở test dưới
      // (M7.9, #725: ba việc phụ Hàn Vân thưởng kinh quyển + exp theo khung của A; tính chung thì chuỗi chính Nguyên Anh dư trần).
      if (q.desc.startsWith("Việc phụ")) continue;
      const reach = [...q.steps].reverse().find((s) => s.kind === "reachRealm");
      const realm = reach?.kind === "reachRealm" ? reach.realm : (q.minRealm?.realm ?? 1);
      sums.set(realm, (sums.get(realm) ?? 0) + q.rewards.exp);
    }
    // Hóa Thần (5): chuỗi chương 5 (#1465 lát 2) 70.000 + 88.000 + 100.000 = 258.000 + chương 6 (lát 3) 100.000 + 115.000 + 115.000 = 330.000: tổng 588.000 / 6.000.480 = 9,80 % (trần 10 %).
    // Luyện Hư (6): chuỗi chương 7 (#1663 lát 7-C) 520.000 + 600.000 + 700.000 = 1.820.000 / 36.002.880 = 5,06 % (trần 10 %).
    // Hợp Thể (7): chuỗi chương 8 (#1663 lát 8-C) 3.200.000 + 3.200.000 + 3.700.000 = 10.100.000 / 216.017.280 = 4,68 % (trần 10 %).
    for (const realm of [2, 3, 4, 5, 6, 7]) {
      const bars = [0, 1, 2].reduce((a, t) => a + expToNext(realm, t), 0);
      expect(sums.get(realm)!, `cảnh giới ${realm}`).toBeGreaterThan(0);
      expect(sums.get(realm)! / bars, `cảnh giới ${realm}`).toBeLessThanOrEqual(QUEST_EXP_CAP_MAIN);
    }
  });

  it("thưởng tu vi VIỆC PHỤ mỗi cảnh giới <= trần theo cảnh giới (`questExpCapSide`: 8 % Trúc Cơ / Kim Đan, 6 % Hóa Thần, 5 % còn lại; #2641) (việc phụ được loại khỏi cap chuỗi chính ở trên nên cần cap RIÊNG)", () => {
    // Số thật (#1333 bước 2, sau khi nâng lên sàn 2 %): Luyện Khí 2,89 % (đã trên sàn), Trúc Cơ 1,96 %, Kim Đan 3,60 % (gồm Giao Hoàn 2500), Nguyên Anh 2,05 %.
    // Trước #1333 trần là 2,5 % (#725); thêm việc phụ mới vượt 4 % thì phải cân lại có chủ ý (đổi ngưỡng này cùng PR), không để lọt vì "việc phụ không bị chặn".
    // Realm 1 (Luyện Khí, D6 #754): ba việc phụ Lạc Hà exp 25/30/35 = 90 + hai kỳ ngộ đợt 1 (#2037 lát 1) exp 10/10 = 20 → 110, tổng thanh 9 tầng = 3803 → 2,89 %.
    const sums = new Map<number, number>();
    for (const q of QUESTS) {
      if (q.daily || !q.rewards.exp || !q.desc.startsWith("Việc phụ")) continue;
      const reach = [...q.steps].reverse().find((s) => s.kind === "reachRealm");
      const realm = reach?.kind === "reachRealm" ? reach.realm : (q.minRealm?.realm ?? 1);
      sums.set(realm, (sums.get(realm) ?? 0) + q.rewards.exp);
    }
    // Hóa Thần (5): ba việc phụ Tuyết Đao Quan (#1465 lát 1) 113.000 + hai việc phụ Uy Vân Kinh (lát 3) 41.000 + 47.000 + kỳ ngộ Sương Canh (#2037 lát 2) 36.000 = 237.000 / 6.000.480 = 3,95 % (trần theo cảnh giới).
    // Luyện Hư (6): ba việc phụ Bến Vong Xuyên (#1663 lát 7-C) 210.000 + 240.000 + 280.000 + kỳ ngộ Tro Viễn (#2037 lát 2) 300.000 = 1.030.000 / 36.002.880 = 2,86 % (trần theo cảnh giới).
    // Hợp Thể (7): ba việc phụ Vọng Quan (#1663 lát 8-C) 1.250.000 + 1.450.000 + 1.650.000 = 4.350.000 / 216.017.280 = 2,01 % (trần theo cảnh giới).
    for (const realm of [1, 2, 3, 4, 5, 6, 7]) {
      // Luyện Khí có 9 tầng (0-8); Trúc Cơ / Kim Đan / Nguyên Anh mỗi cảnh 3 tầng (0-2).
      const tiers = realm === 1 ? [0, 1, 2, 3, 4, 5, 6, 7, 8] : [0, 1, 2];
      const bars = tiers.reduce((a, t) => a + expToNext(realm, t), 0);
      expect(sums.get(realm)!, `cảnh giới ${realm}`).toBeGreaterThan(0);
      expect(sums.get(realm)! / bars, `cảnh giới ${realm}`).toBeLessThanOrEqual(
        questExpCapSide(realm),
      );
    }
  });
});
