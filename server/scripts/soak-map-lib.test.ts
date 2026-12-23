// Test đơn vị cho phần thuần của `soak:map` (#2435): không dựng server thật, không dùng mạng.
import { describe, expect, it } from "vitest";
import {
  getMap,
  HO_LAM_HAI_ID,
  LIET_HO_HOANG_ID,
  LINH_VIEN_SON_ID,
  MA_XA_HOANG_ID,
} from "@tien-gioi/shared";
import {
  BOT_INVENTORY_SIZE,
  MAX_SOAK_MAP_BOTS,
  MIN_AMBUSH_EVADE_DIST_PX,
  allocateSoakMapRoles,
  ambushEvadeDist,
  bossAddsCapOf,
  buildBotInventory,
  classifyLogLines,
  compareMonsterCap,
  evaluateSoakMap,
  findItemSlot,
  formatSoakMapMarkdown,
  inspectMapMonsters,
  nextAmbushRetreatState,
  parseSoakMapArgs,
  potionsForRealm,
  summarizeTickSamples,
  type SoakMapMetricsInput,
} from "./soak-map-lib";

describe("parseSoakMapArgs", () => {
  it("đọc đúng mặc định và cờ tuỳ chọn", () => {
    const a = parseSoakMapArgs(["--map=ma_xa_hoang"]);
    expect(a).toEqual({
      mapId: "ma_xa_hoang",
      bots: MAX_SOAK_MAP_BOTS,
      secs: 60,
      ambush: false,
      port: 0,
      sampleIntervalSec: 10,
      outJsonPath: undefined,
    });

    const b = parseSoakMapArgs([
      "--map",
      "ho_lam_hai",
      "--bots=6",
      "--secs=180",
      "--ambush",
      "--port=2587",
      "--out=/tmp/soak-map.json",
    ]);
    expect(b).toEqual({
      mapId: "ho_lam_hai",
      bots: 6,
      secs: 180,
      ambush: true,
      port: 2587,
      sampleIntervalSec: 10,
      outJsonPath: "/tmp/soak-map.json",
    });
  });

  it("từ chối thiếu --map, bản đồ lạ, vượt trần 10 bot (mục 92) và cổng bản chạy thật 2567", () => {
    expect(() => parseSoakMapArgs([])).toThrow(/Thiếu --map/);
    expect(() => parseSoakMapArgs(["--map=ban_do_khong_ton_tai"])).toThrow(/không tồn tại/);
    expect(() => parseSoakMapArgs(["--map=ma_xa_hoang", "--bots=11"])).toThrow(/từ 1 đến 10/);
    expect(() => parseSoakMapArgs(["--map=ma_xa_hoang", "--bots=0"])).toThrow(/từ 1 đến 10/);
    expect(() => parseSoakMapArgs(["--map=ma_xa_hoang", "--secs=2"])).toThrow(/>= 5/);
    expect(() => parseSoakMapArgs(["--map=ma_xa_hoang", "--port=2567"])).toThrow(/2567/);
  });
});

describe("inspectMapMonsters & allocateSoakMapRoles", () => {
  it("nhận diện đúng bản đồ có quái (Ma Xà Hoang: 6 loài thường + 2 trùm = 64, bậc Kim Đan)", () => {
    const mxh = getMap(MA_XA_HOANG_ID)!;
    const p = inspectMapMonsters(mxh.def);
    expect(p.isEmpty).toBe(false);
    expect(p.expectedTotal).toBe(64);
    expect(p.normalKinds).toHaveLength(6);
    expect(p.bossKinds).toEqual(["huyen_lan_xa_quan", "bach_mieu_xa_vuong"]);
    expect(p.recommendedRealm).toBe(3);
    expect(p.recommendedTier).toBe(2);
    expect(p.hpPotionId).toBe("dai_hoi_huyet_dan");
  });

  it("bản đồ chưa khai quái (monsterCap rỗng) trả isEmpty = true để công cụ báo gọn và thoát 0", () => {
    const p = inspectMapMonsters({
      id: "ban_do_trong",
      name: "Bản Đồ Trống",
      monsterCap: {},
    });
    expect(p.isEmpty).toBe(true);
    expect(p.expectedTotal).toBe(0);
    expect(p.normalKinds).toEqual([]);
    expect(p.bossKinds).toEqual([]);
  });

  it("chọn đan theo cảnh giới và phân vai hunt / ambush hợp lý", () => {
    expect(potionsForRealm(1).hpPotionId).toBe("hoi_huyet_dan");
    expect(potionsForRealm(3).hpPotionId).toBe("dai_hoi_huyet_dan");
    expect(potionsForRealm(5).hpPotionId).toBe("thuong_hoi_huyet_dan");

    expect(allocateSoakMapRoles(6, false)).toEqual([
      "hunt",
      "hunt",
      "hunt",
      "hunt",
      "hunt",
      "hunt",
    ]);
    const withAmbush = allocateSoakMapRoles(10, true);
    expect(withAmbush.filter((r) => r === "hunt")).toHaveLength(4);
    expect(withAmbush.filter((r) => r === "ambush")).toHaveLength(6);
    expect(allocateSoakMapRoles(1, true)).toEqual(["hunt"]);
  });

  it("buildBotInventory & findItemSlot gieo đủ nhiều chồng đan và tự nhảy sang chồng kế khi cạn ô đầu", () => {
    const inv = buildBotInventory("thuong_hoi_huyet_dan", "thuong_hoi_linh_dan");
    expect(inv).toHaveLength(BOT_INVENTORY_SIZE);
    expect(inv.filter((s) => s?.itemId === "thuong_hoi_huyet_dan")).toHaveLength(5);
    expect(inv.filter((s) => s?.itemId === "thuong_hoi_linh_dan")).toHaveLength(3);
    expect(findItemSlot(inv, "thuong_hoi_huyet_dan")).toBe(0);
    expect(findItemSlot(inv, "thuong_hoi_linh_dan")).toBe(5);
    inv[0] = null;
    expect(findItemSlot(inv, "thuong_hoi_huyet_dan")).toBe(1);
    expect(findItemSlot(inv, "mon_khong_co")).toBe(-1);
  });

  it("ambushEvadeDist vượt tầm aggro tối đa của bản đồ và nextAmbushRetreatState giữ trễ bậc 0,70 -> 0,85", () => {
    const lhh = getMap(LIET_HO_HOANG_ID)!;
    // ho_liet_vuong có aggro = 320 -> cần >= 380 px
    expect(ambushEvadeDist(lhh.def.monsterCap)).toBe(380);
    expect(ambushEvadeDist({})).toBe(MIN_AMBUSH_EVADE_DIST_PX);

    expect(nextAmbushRetreatState(false, 690, 1000)).toBe(true);
    expect(nextAmbushRetreatState(false, 750, 1000)).toBe(false);
    expect(nextAmbushRetreatState(true, 800, 1000)).toBe(true);
    expect(nextAmbushRetreatState(true, 860, 1000)).toBe(false);
    expect(nextAmbushRetreatState(true, 0, 0)).toBe(false);
  });
});

describe("compareMonsterCap & classifyLogLines", () => {
  const cap = {
    thanh_lan_mang: 16,
    xa_tram: 12,
    huyen_lan_xa_quan: 1,
  };

  it("đạt khi tổng phòng khớp monsterCap và mọi loài thường bị hạ >= 1 lần (trùm không bắt buộc)", () => {
    const res = compareMonsterCap(cap, 29, 29, { thanh_lan_mang: 3, xa_tram: 1 });
    expect(res.ok).toBe(true);
    expect(res.capMatched).toBe(true);
    expect(res.overCap).toBe(false);
    expect(res.missingNormalKills).toEqual([]);
    expect(res.rows).toHaveLength(3);
  });

  it("ĐỎ khi số quái ban đầu lệch monsterCap hoặc vượt trần cap hoặc thiếu loài thường bị hạ", () => {
    const wrongInit = compareMonsterCap(cap, 28, 28, { thanh_lan_mang: 2, xa_tram: 2 });
    expect(wrongInit.ok).toBe(false);
    expect(wrongInit.capMatched).toBe(false);

    const over = compareMonsterCap(cap, 29, 30, { thanh_lan_mang: 2, xa_tram: 2 });
    expect(over.ok).toBe(false);
    expect(over.overCap).toBe(true);

    const missing = compareMonsterCap(cap, 29, 29, { thanh_lan_mang: 4 });
    expect(missing.ok).toBe(false);
    expect(missing.missingNormalKills).toEqual(["xa_tram"]);
  });

  it("cộng tổng maxAdds của trùm (nhân theo monsterCap) vào trần đỉnh nhưng vẫn giữ chặt initialMonsters === expectedTotal (#2476)", () => {
    expect(bossAddsCapOf(getMap(MA_XA_HOANG_ID)!.def.monsterCap)).toBe(2);
    expect(bossAddsCapOf(getMap(HO_LAM_HAI_ID)!.def.monsterCap)).toBe(2);
    expect(bossAddsCapOf(getMap(LINH_VIEN_SON_ID)!.def.monsterCap)).toBe(1);
    // nhân theo monsterCap khi có nhiều trùm cùng loài
    expect(bossAddsCapOf({ bach_mieu_xa_vuong: 2, huyen_lan_xa_quan: 1 })).toBe(4);

    const capWithSummonBoss = {
      thanh_lan_mang: 16,
      xa_tram: 12,
      bach_mieu_xa_vuong: 1, // maxAdds = 2 -> trần đỉnh 29 + 2 = 31
    };
    const withinAdds = compareMonsterCap(capWithSummonBoss, 29, 31, {
      thanh_lan_mang: 3,
      xa_tram: 2,
    });
    expect(withinAdds.ok).toBe(true);
    expect(withinAdds.bossAddsCap).toBe(2);
    expect(withinAdds.maxAllowedTotal).toBe(31);
    expect(withinAdds.capMatched).toBe(true);
    expect(withinAdds.overCap).toBe(false);

    const aboveAdds = compareMonsterCap(capWithSummonBoss, 29, 32, {
      thanh_lan_mang: 3,
      xa_tram: 2,
    });
    expect(aboveAdds.ok).toBe(false);
    expect(aboveAdds.overCap).toBe(true);

    // lúc khởi tạo phòng vẫn phải khớp chặt expectedTotal (29), không được nhận 30 dù <= 31
    const wrongInitWithinAdds = compareMonsterCap(capWithSummonBoss, 30, 30, {
      thanh_lan_mang: 3,
      xa_tram: 2,
    });
    expect(wrongInitWithinAdds.ok).toBe(false);
    expect(wrongInitWithinAdds.capMatched).toBe(false);
    expect(wrongInitWithinAdds.overCap).toBe(false);
  });

  it("phân loại log server qua classifyServerLogLine", () => {
    const out = classifyLogLines(
      [
        "[khởi động] nghe cổng 40000",
        "[lỗi] ghi hồ sơ thất bại: ENOSPC",
        "[CẢNH BÁO] tick p95 vượt ngưỡng",
      ],
      1,
    );
    expect(out.errors).toHaveLength(1);
    expect(out.errors[0]).toContain("[lỗi]");
    expect(out.warns).toHaveLength(1);
    expect(out.warns[0]).toContain("[CẢNH BÁO]");
  });
});

describe("evaluateSoakMap & formatSoakMapMarkdown", () => {
  function baseInput(overrides: Partial<SoakMapMetricsInput> = {}): SoakMapMetricsInput {
    return {
      mapId: "ma_xa_hoang",
      mapName: "Ma Xà Hoang",
      commit: "abc12345",
      dateStr: "23/12/2026",
      durationSec: 60,
      bots: 6,
      huntBots: 6,
      ambushBots: 0,
      realmLabel: "Kim Đan Hậu kỳ",
      expectedCap: {
        thanh_lan_mang: 16,
        xa_tram: 12,
        huyen_lan_xa_quan: 1,
      },
      actualInitialMonsters: 29,
      minMonstersSeen: 27,
      maxMonstersSeen: 29,
      killedByKind: { thanh_lan_mang: 4, xa_tram: 2 },
      seenKinds: new Set(["thanh_lan_mang", "xa_tram", "huyen_lan_xa_quan"]),
      totalAttacks: 120,
      totalCasts: 60,
      totalPickups: 30,
      avgKbPerSecPerBot: 0.72,
      rssStartMb: 55.0,
      rssEndMb: 56.2,
      rssMaxMb: 58.1,
      maxTickP95Ms: 2.35,
      maxTickMs: 4.8,
      totalOverruns: 0,
      maxLoopLagP99Ms: 21.4,
      writesFailed: 0,
      serverErrors: [],
      serverWarns: [],
      totalBotErrors: 0,
      audit: {
        totalFiles: 6,
        cleanFiles: 6,
        errorFiles: 0,
        totalSouls: 6,
        cleanSouls: 6,
        errorSouls: 0,
      },
      ambush: {
        enabled: false,
        offers: 0,
        arenaEntries: 0,
        diedInArena: 0,
        maxArenaRoomsSimultaneous: 0,
        activeArenasAtEnd: 0,
        choices: {},
        results: {},
        offerScenes: {},
      },
      ...overrides,
    };
  }

  it("chấm ĐẠT và dựng bảng Markdown đủ mục vận hành + bảng loài theo monsterCap", () => {
    const inp = baseInput();
    const ev = evaluateSoakMap(inp);
    expect(ev.pass).toBe(true);
    expect(ev.failures).toEqual([]);

    const md = formatSoakMapMarkdown(inp, ev);
    expect(md).toContain("## Kiểm Chạy Thật `soak:map` — Ma Xà Hoang (`ma_xa_hoang`, 23/12/2026)");
    expect(md).toContain("**ĐẠT**");
    expect(md).toContain("| `thanh_lan_mang` | Thanh Lân Mãng | Thường | 16 | Có | 4 | ✓ ĐẠT |");
    expect(md).toContain(
      "| `huyen_lan_xa_quan` | Huyền Lân Xà Quân | Trùm | 1 | Có | 0 | Trùm (có mặt) |",
    );
    expect(md).not.toContain("### 3. Chặn đường");
  });

  it("chấm ĐỎ khi tickP95 >= 10, writesFailed > 0, audit lỗi, có lỗi server/bot hoặc còn đấu trường treo", () => {
    const inp = baseInput({
      actualInitialMonsters: 28,
      killedByKind: { thanh_lan_mang: 4 },
      maxTickP95Ms: 10.5,
      writesFailed: 1,
      serverErrors: ["[lỗi] sự cố"],
      totalBotErrors: 2,
      audit: {
        totalFiles: 6,
        cleanFiles: 5,
        errorFiles: 1,
        totalSouls: 6,
        cleanSouls: 6,
        errorSouls: 0,
      },
      ambush: {
        enabled: true,
        offers: 2,
        arenaEntries: 1,
        diedInArena: 0,
        maxArenaRoomsSimultaneous: 1,
        activeArenasAtEnd: 1,
        choices: { fight: 1, flee_exp: 1 },
        results: { fled: 1 },
        offerScenes: {},
        offerFoes: { "Đôi Hổ Ấu Rình Mồi (normal)": 2 },
      },
      rebornCount: 1,
    });
    const ev = evaluateSoakMap(inp);
    expect(ev.pass).toBe(false);
    expect(ev.failures.length).toBeGreaterThanOrEqual(7);
    const md = formatSoakMapMarkdown(inp, ev);
    expect(md).toContain("**KHÔNG ĐẠT**");
    expect(md).toContain("### 3. Chặn đường (`--ambush`)");
    expect(md).toContain("Đôi Hổ Ấu Rình Mồi (normal)=2");
    expect(md).toContain("`limbo -> rebirth`");
    expect(md).toContain("### Lỗi cần xử lý");
  });

  it("bỏ mẫu khởi động t=0s khỏi ngưỡng tickP95 theo MỐC THỜI GIAN nhưng vẫn in trong bảng (#2457)", () => {
    const inp = baseInput({
      maxTickP95Ms: 18.19,
      tickSamples: [
        { t: 0, tickP95: 18.19, tickMax: 18.19 },
        { t: 10, tickP95: 1.52, tickMax: 3.1 },
        { t: 20, tickP95: 0.95, tickMax: 2.0 },
      ],
    });
    const ev = evaluateSoakMap(inp);
    expect(ev.pass).toBe(true);
    expect(ev.failures).toEqual([]);
    expect(ev.tickSummary).toEqual({
      warmupSec: 0,
      steadyCount: 2,
      steadyMaxTickP95Ms: 1.52,
      steadyMaxTickMs: 3.1,
      warmupTickP95Ms: 18.19,
    });

    const md = formatSoakMapMarkdown(inp, ev);
    expect(md).toContain("**ĐẠT**");
    expect(md).toContain("`1.52 ms`");
    expect(md).toContain("khởi động t<=0s: `18.19 ms`");
  });

  it("KHÔNG bỏ mẫu tệ nhất ở t > 0: một mẫu vận hành t=10s >= 10 ms vẫn phải ĐỎ (#2457)", () => {
    const inp = baseInput({
      maxTickP95Ms: 12.4,
      tickSamples: [
        { t: 0, tickP95: 2.1, tickMax: 2.1 },
        { t: 10, tickP95: 12.4, tickMax: 15.0 },
        { t: 20, tickP95: 0.8, tickMax: 1.5 },
      ],
    });
    const ev = evaluateSoakMap(inp);
    expect(ev.pass).toBe(false);
    expect(ev.failures.some((f) => f.includes("12.40 ms"))).toBe(true);
    expect(ev.tickSummary?.steadyMaxTickP95Ms).toBe(12.4);
  });

  it("không còn mẫu nào sau khởi động (chỉ có t=0s hoặc mảng rỗng) phải ĐỎ — không được xanh rỗng (#2457)", () => {
    const onlyWarmup = baseInput({
      maxTickP95Ms: 1.2,
      tickSamples: [{ t: 0, tickP95: 1.2, tickMax: 1.5 }],
    });
    const ev1 = evaluateSoakMap(onlyWarmup);
    expect(ev1.pass).toBe(false);
    expect(ev1.failures.some((f) => f.includes("Không có mẫu vận hành"))).toBe(true);
    const md1 = formatSoakMapMarkdown(onlyWarmup, ev1);
    expect(md1).toContain("không có mẫu `t > 0s`");
    expect(md1).toContain("khởi động t<=0s: `1.20 ms`");

    const empty = baseInput({ maxTickP95Ms: 0, tickSamples: [] });
    const ev2 = evaluateSoakMap(empty);
    expect(ev2.pass).toBe(false);
    expect(ev2.failures.some((f) => f.includes("Không có mẫu vận hành"))).toBe(true);

    const tooShort = baseInput({
      durationSec: 10,
      warmupSec: 10,
      maxTickP95Ms: 1.5,
      tickSamples: [
        { t: 0, tickP95: 1.5, tickMax: 2.0 },
        { t: 5, tickP95: 1.1, tickMax: 1.4 },
        { t: 10, tickP95: 0.9, tickMax: 1.2 },
      ],
    });
    const ev3 = evaluateSoakMap(tooShort);
    expect(ev3.pass).toBe(false);
    expect(ev3.failures.some((f) => f.includes("t > 10s"))).toBe(true);

    expect(summarizeTickSamples([], 0).steadyCount).toBe(0);
  });

  it("evaluateSoakMap và Markdown phản ánh đúng trần monsterCap + bossAddsCap (#2476)", () => {
    const cap = {
      thanh_lan_mang: 16,
      xa_tram: 12,
      bach_mieu_xa_vuong: 1,
    };
    const okInp = baseInput({
      expectedCap: cap,
      actualInitialMonsters: 29,
      maxMonstersSeen: 31,
      seenKinds: new Set(["thanh_lan_mang", "xa_tram", "bach_mieu_xa_vuong"]),
    });
    const evOk = evaluateSoakMap(okInp);
    expect(evOk.pass).toBe(true);
    const mdOk = formatSoakMapMarkdown(okInp, evOk);
    expect(mdOk).toContain("đỉnh `<= 31` gồm `+2` quái con trùm");

    const badInp = baseInput({
      expectedCap: cap,
      actualInitialMonsters: 29,
      maxMonstersSeen: 32,
      seenKinds: new Set(["thanh_lan_mang", "xa_tram", "bach_mieu_xa_vuong"]),
    });
    const evBad = evaluateSoakMap(badInp);
    expect(evBad.pass).toBe(false);
    expect(evBad.failures.some((f) => f.includes("29 + 2 = 31"))).toBe(true);
  });
});
