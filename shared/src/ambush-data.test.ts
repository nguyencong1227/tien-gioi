import { describe, expect, it } from "vitest";
import {
  AMBUSH_FOES,
  AMBUSH_SCENES,
  ambushCoverageViolations,
  ambushFillScene,
  ambushViolations,
  type AmbushFoeGroup,
  type AmbushScene,
} from "./ambush-data";
import { AMBUSH_FOE_COUNT_MAX, AMBUSH_FOE_LEVEL_CAP, AMBUSH_TIERS } from "./ambush";
import { MONSTER_BY_ID } from "./game";
import { REALMS, stepOf } from "./realms";
import { BOSSES } from "./bosses";
import { DEFAULT_MAP_ID, MAPS } from "./map";

// chữ Hán dựng bằng mã (no-cjk.test.ts cấm chữ Hán trực tiếp trong mã nguồn, kể cả test)
const HAN = String.fromCharCode(0x5c71);
const scene = (o: Partial<AmbushScene> = {}): AmbushScene => ({
  id: "canh_mau",
  text: "Đường {dia_danh} bỗng vắng hẳn, {ke_dich} lao ra chặn lối giữa đường.",
  mapIds: [DEFAULT_MAP_ID],
  tiers: ["normal"],
  source: "hoang_da/rung_ram.yaml#ev.mau",
  ...o,
});
const group = (o: Partial<AmbushFoeGroup> = {}): AmbushFoeGroup => ({
  id: "bay_mau",
  name: "Bầy Sói Hoang",
  mapId: DEFAULT_MAP_ID,
  minStep: 0,
  maxStep: 5,
  tier: "normal",
  foes: [{ kind: "lang", count: 2 }],
  ...o,
});

describe("dữ liệu chặn đường: khung", () => {
  it("dữ liệu thật hợp lệ (rỗng ở khung; E / G / D thêm thì phải qua luật này)", () => {
    expect(ambushViolations(AMBUSH_SCENES, AMBUSH_FOES)).toEqual([]);
  });
  it("mẫu hợp lệ", () => {
    expect(ambushViolations([scene()], [group()])).toEqual([]);
  });
});

describe("dữ liệu chặn đường THẬT: bầy kẻ chặn đường (CD5b #1065)", () => {
  it("69 bầy (49 + 5 của Hồ Lâm Hải, #2038 lát Hồ-B, + 5 của Ma Xà Hoang, #2104 lát Xà-B, + 5 của Liệt Hổ Hoang, #2431 lát Hổ-B, + 5 của Linh Viên Sơn, #2465 lát Viên-B); độ phủ ĐỦ cả ba bậc của MỌI bản đồ có chặn đường (Lang Hoang và Uy Vân Kinh do A nhập thay D / E / G đang tắt, #1466; Triều Khư và U Hồn Điện do A nhập ở lát chặn đường #1663; Kiếm Trạch ở lát 9-E và Thiên Môn Hạ ở lát 10-F, #1703): KHÔNG còn chỗ thiếu nào", () => {
    expect(AMBUSH_FOES.length).toBe(69);
    expect(ambushCoverageViolations()).toEqual([]);
  });

  it("Luyện Hư (bậc 22-24) / Hợp Thể (bậc 25-27) / Đại Thừa (bậc 28-30) / Độ Kiếp (bậc 31-33): Triều Khư, U Hồn Điện, Kiếm Trạch và Thiên Môn Hạ mỗi nơi hai bầy thường + một tinh anh + một cầm đầu; khoảng bậc đúng một cảnh giới; trần cấp 24 / 27 / 30 / 33 giữ; cảnh dùng đúng bản đồ và phủ đủ ba mức", () => {
    for (const [mapId, realm] of [
      ["trieu_khu", 6],
      ["u_hon_dien", 7],
      ["kiem_trach", 8],
      ["thien_mon_ha", 9],
    ] as const) {
      const gs = AMBUSH_FOES.filter((g) => g.mapId === mapId);
      expect(gs.map((g) => g.tier).sort(), mapId).toEqual(["elite", "leader", "normal", "normal"]);
      for (const g of gs) {
        expect([g.minStep, g.maxStep], g.id).toEqual([stepOf(realm, 0), stepOf(realm, 2)]);
        for (const f of g.foes)
          expect(MONSTER_BY_ID[f.kind]!.level, g.id).toBeLessThanOrEqual(
            AMBUSH_FOE_LEVEL_CAP[realm]!,
          );
      }
      const scenes = AMBUSH_SCENES.filter((c) => c.mapIds.includes(mapId));
      expect(scenes.length, mapId).toBe(2);
      expect(scenes.flatMap((c) => c.tiers).sort(), mapId).toEqual(["elite", "leader", "normal"]);
      // cảnh gắn đúng MỘT bản đồ: không dùng chung cảnh của bản đồ khác (hộp thoại nhắc đúng địa danh)
      for (const c of scenes) expect(c.mapIds, c.id).toEqual([mapId]);
    }
    expect([
      stepOf(6, 0),
      stepOf(6, 2),
      stepOf(7, 0),
      stepOf(7, 2),
      stepOf(8, 0),
      stepOf(8, 2),
      stepOf(9, 0),
      stepOf(9, 2),
    ]).toEqual([22, 24, 25, 27, 28, 30, 31, 33]);
  });

  it("khoảng bậc HẸP (<= 5 bậc): `payRewards` chưa giảm tu vi theo chênh bậc nên người bậc cao hơn nhiều vẫn nhận đủ", () => {
    for (const g of AMBUSH_FOES) expect(g.maxStep - g.minStep, g.id).toBeLessThanOrEqual(5);
  });

  it("kẻ cầm đầu đúng 1 con trùm, KHÔNG có lính: Xích Mãng (mang, các bản đồ khác) từ bậc >= 11; Thanh Xà (thanh_xa, Lạc Hà) từ bậc >= 7; mọi bầy tinh anh / thường KHÔNG có trùm", () => {
    for (const g of AMBUSH_FOES.filter((x) => x.tier === "leader")) {
      expect(g.foes.length, g.id).toBe(1);
      const f = g.foes[0]!;
      expect(f.count, g.id).toBe(1);
      expect(MONSTER_BY_ID[f.kind]!.boss ?? false, g.id).toBe(true);
      // mang: trùm duy nhất đạt >= 60% một mình, từ bậc 11 (thực đơn A). thanh_xa: trùm CẦM ĐƯỜNG nhỏ bậc Luyện Khí, từ bậc 7 (đo CD5 #1065).
      if (f.kind === "thanh_xa") expect(g.minStep, g.id).toBeGreaterThanOrEqual(7);
      else expect(g.minStep, g.id).toBeGreaterThanOrEqual(11);
    }
    for (const g of AMBUSH_FOES.filter((x) => x.tier !== "leader"))
      for (const f of g.foes) expect(MONSTER_BY_ID[f.kind]!.boss ?? false, g.id).toBe(false);
  });

  it("tinh anh Kim Đan / Nguyên Anh dùng loài CẤP THẤP (<= cấp 7): loài cùng cấp tinh anh không đạt 80% ở bậc nào (đo ở thiết kế mục 9)", () => {
    for (const g of AMBUSH_FOES.filter((x) => x.tier === "elite" && x.minStep >= 13))
      for (const f of g.foes) expect(MONSTER_BY_ID[f.kind]!.level, g.id).toBeLessThanOrEqual(7);
  });
});

describe("ambushFillScene", () => {
  it("điền cả hai biến (mọi lần xuất hiện); biến lạ giữ nguyên chữ", () => {
    const vars = { dia_danh: "Vân Mộng Sơn", ke_dich: "Sói Hoang" };
    expect(ambushFillScene("{dia_danh}: {ke_dich} và {ke_dich}", vars)).toBe(
      "Vân Mộng Sơn: Sói Hoang và Sói Hoang",
    );
    expect(ambushFillScene("{la_hoa} {constructor}", vars)).toBe("{la_hoa} {constructor}");
    expect(ambushFillScene("không biến", vars)).toBe("không biến");
  });
  it("không ăn nhầm tên thuộc tính của Object (constructor / __proto__)", () => {
    const vars = { dia_danh: "A", ke_dich: "B" };
    expect(ambushFillScene("{__proto__}{toString}", vars)).toBe("{__proto__}{toString}");
  });
});

describe("ambushViolations: cảnh", () => {
  const cases: [string, Partial<AmbushScene>, RegExp][] = [
    ["id sai dạng", { id: "Canh-Sai" }, /id sai dạng/],
    ["id rỗng", { id: "" }, /id sai dạng/],
    ["text quá ngắn", { text: "ngắn" }, /20-600/],
    ["text quá dài", { text: "a".repeat(601) }, /20-600/],
    [
      "có chữ Hán",
      { text: `Đường vắng hẳn, bóng đen lao ra chặn lối giữa đường ${HAN} kia.` },
      /chữ Hán/,
    ],
    [
      "biến lạ",
      { text: "Đường vắng hẳn, {la_hoa} lao ra chặn lối giữa đường." },
      /không được phép/,
    ],
    ["ngoặc thừa", { text: "Đường vắng hẳn, {ke_dich} lao ra chặn lối } giữa đường." }, /ngoặc/],
    [
      "viết như đang ngồi: 'chỗ ngươi ngồi'",
      { text: "Con thủy quái đang bò lên bờ, thẳng về chỗ ngươi ngồi, mùi bùn tanh nồng nặc." },
      /NGỒI/,
    ],
    [
      "viết như vừa thiền: 'ngươi mở mắt'",
      { text: "Ngươi mở mắt trên Hàn Vân Lĩnh thì quanh người đã kín mắt xanh mắt đỏ rồi." },
      /NGỒI/,
    ],
    [
      "viết như đang ngồi: 'quanh chỗ ngồi'",
      { text: "Bầy yêu nhỏ đã vây kín quanh chỗ ngồi của ngươi từ lúc nào chẳng hay biết." },
      /NGỒI/,
    ],
    ["mapIds rỗng", { mapIds: [] }, /mapIds rỗng/],
    ["bản đồ lạ", { mapIds: ["khong_co"] }, /không có/],
    ["bản đồ đấu trường không hợp", { mapIds: ["arena_lac_ha"] }, /không có/],
    ["tiers rỗng", { tiers: [] }, /tiers rỗng/],
    ["mức lạ", { tiers: ["boss" as never] }, /không hợp lệ/],
    ["thiếu source", { source: "  " }, /thiếu source/],
  ];
  for (const [name, o, re] of cases)
    it(`bắt: ${name}`, () => {
      const v = ambushViolations([scene(o)], []);
      expect(v.length, name).toBeGreaterThan(0);
      expect(v.join("\n")).toMatch(re);
    });
  it("KHÔNG bắt kẻ địch 'ngồi' / 'mở mắt' (ngôi thứ ba) và người chơi 'dừng chân' / 'ghé vào' (đúng lối đi bộ)", () => {
    for (const text of [
      "Con đại xà đen cuộn trong hang mở mắt, đuôi quật nước tanh vào mặt ngươi giữa đường.",
      'Tên sơn tặc ngồi trên tảng đá chặn đầu, rìu gác vai: "Mãi lộ năm mươi linh thạch."',
      "Cái hang ngươi ghé vào trú chân khô ráo, kín gió, sâu trong có ổ xương của ai đó.",
      "Ngươi dừng chân giữa Hàn Vân Lĩnh thì quanh người đã kín mắt xanh mắt đỏ rồi.",
    ])
      expect(ambushViolations([scene({ text })], []), text).toEqual([]);
  });
  it("KHÔNG bắt 'chỗ ngồi' ngôi thứ ba (của hắn / của tên trùm); vẫn bắt 'chỗ ngồi của ngươi'", () => {
    // ngôi thứ ba: hợp lệ (B, #1242 — thu hẹp nhánh 'chỗ ngồi' trần)
    for (const text of [
      "Sơn tặc đứng dậy khỏi chỗ ngồi của hắn, vuốt gươm: 'Đường này qua lại phải nộp mạng.'",
      "Tên trùm ngồi trên ngai xương, tay đặt lên chỗ ngồi của hắn bên tả, nhìn ngươi đến.",
    ])
      expect(ambushViolations([scene({ text })], []), text).toEqual([]);
    // ngôi hai: vẫn bị bắt
    for (const text of [
      "Quanh chỗ ngồi của ngươi đã kín mắt xanh mắt đỏ, bầy yêu vây từ lúc nào chẳng hay.",
    ])
      expect(ambushViolations([scene({ text })], []).join("\n")).toMatch(/NGỒI/);
  });
  it("CHỐT CÁI GIÁ: 'chỗ ngồi' TRẦN (không kèm NGƯƠI) KHÔNG bị bắt; 'chỗ ngồi của ngươi' vẫn bị bắt", () => {
    // cái giá đã chấp nhận (A + B, #1242): 'chỗ ngồi' trần không nói tới ngươi -> LỌT (khoá hành vi có chủ ý)
    for (const text of [
      "Quanh chỗ ngồi đã kín mắt xanh mắt đỏ, bầy yêu vây từ lúc nào chẳng hay.",
      "Chỗ nhập định của hắn yên tĩnh giữa rừng, sương sớm đọng trên lá.",
    ])
      expect(ambushViolations([scene({ text })], []), text).toEqual([]);
    // ngôi hai kèm 'ngươi' vẫn bị bắt (đối chiếu)
    expect(
      ambushViolations(
        [scene({ text: "Quanh chỗ ngồi của ngươi đã kín mắt xanh mắt đỏ." })],
        [],
      ).join("\n"),
    ).toMatch(/NGỒI/);
  });
  it("bắt id trùng", () => {
    expect(ambushViolations([scene(), scene()], []).join("\n")).toMatch(/trùng id/);
  });
});

describe("ambushViolations: bầy", () => {
  const cases: [string, Partial<AmbushFoeGroup>, RegExp][] = [
    ["id sai dạng", { id: "X Y" }, /id sai dạng/],
    ["tên quá ngắn", { name: "A" }, /tên phải/],
    ["tên có chữ Hán", { name: `Sói ${HAN}` }, /chữ Hán/],
    ["bản đồ lạ", { mapId: "khong_co" }, /không có/],
    ["bậc đầu ngoài thang", { minStep: -1 }, /khoảng bậc/],
    ["bậc cuối ngoài thang", { maxStep: 99999 }, /khoảng bậc/],
    ["bậc đầu > bậc cuối", { minStep: 6, maxStep: 5 }, /khoảng bậc/],
    ["bậc lẻ", { minStep: 1.5 }, /khoảng bậc/],
    ["mức lạ", { tier: "x" as never }, /không hợp lệ/],
    ["không có kẻ địch", { foes: [] }, /không có kẻ địch/],
    ["loài lạ", { foes: [{ kind: "khong_co", count: 1 }] }, /không có/],
    ["loài prototype", { foes: [{ kind: "constructor", count: 1 }] }, /không có/],
    ["count 0", { foes: [{ kind: "lang", count: 0 }] }, /count/],
    ["count lẻ", { foes: [{ kind: "lang", count: 1.5 }] }, /count/],
    [
      "vượt trần số con",
      { foes: [{ kind: "lang", count: AMBUSH_FOE_COUNT_MAX + 1 }] },
      /vượt trần/,
    ],
    [
      "vượt trần cộng nhiều loài",
      {
        foes: [
          { kind: "lang", count: 2 },
          { kind: "ho", count: 2 },
        ],
      },
      /vượt trần/,
    ],
    [
      "kẻ cầm đầu chưa có BossDef",
      { tier: "leader", foes: [{ kind: "lang", count: 1 }] },
      /chưa có BossDef/,
    ],
  ];
  for (const [name, o, re] of cases)
    it(`bắt: ${name}`, () => {
      const v = ambushViolations([], [group(o)]);
      expect(v.length, name).toBeGreaterThan(0);
      expect(v.join("\n")).toMatch(re);
    });
  it("bắt id trùng", () => {
    expect(ambushViolations([], [group(), group()]).join("\n")).toMatch(/trùng id/);
  });
  it("kẻ cầm đầu: có BossDef thì qua; 2 con cầm đầu thì bắt", () => {
    const boss = BOSSES[0].kind;
    // đủ cảnh giới để kẻ cầm đầu không vượt trần cấp (mục 53): bậc đầu ở cảnh giới của chính loài trùm đó
    const high = { minStep: stepOf(4, 0), maxStep: stepOf(4, 2) };
    expect(
      ambushViolations([], [group({ ...high, tier: "leader", foes: [{ kind: boss, count: 1 }] })]),
    ).toEqual([]);
    expect(
      ambushViolations(
        [],
        [group({ ...high, tier: "leader", foes: [{ kind: boss, count: 2 }] })],
      ).join("\n"),
    ).toMatch(/đúng 1 con/);
  });

  describe("MỤC 53: đối thủ KHÔNG mạnh vượt cảnh giới (cấp loài <= AMBUSH_FOE_LEVEL_CAP của cảnh giới bậc đầu)", () => {
    const at = (realm: number, kind: string) =>
      ambushViolations(
        [],
        [
          group({
            minStep: stepOf(realm, 0),
            maxStep: stepOf(realm, 2),
            foes: [{ kind, count: 1 }],
          }),
        ],
      );
    it("trần theo cảnh giới đúng bảng và loài nằm đúng chỗ", () => {
      expect(AMBUSH_FOE_LEVEL_CAP).toEqual({
        0: 1,
        1: 7,
        2: 12,
        3: 15,
        4: 18,
        5: 21,
        6: 24,
        7: 27,
        8: 30,
        9: 33,
      });
      expect(MONSTER_BY_ID.lang!.level).toBeLessThanOrEqual(AMBUSH_FOE_LEVEL_CAP[0]!);
      expect(MONSTER_BY_ID.ho!.level).toBeLessThanOrEqual(AMBUSH_FOE_LEVEL_CAP[1]!);
      expect(MONSTER_BY_ID.mang!.level).toBeLessThanOrEqual(AMBUSH_FOE_LEVEL_CAP[2]!);
      expect(MONSTER_BY_ID.doc_thiem!.level).toBeLessThanOrEqual(AMBUSH_FOE_LEVEL_CAP[3]!);
      expect(MONSTER_BY_ID.hac_giao!.level).toBeLessThanOrEqual(AMBUSH_FOE_LEVEL_CAP[4]!);
    });
    it("loài cấp vừa tầm thì qua; loài mạnh hơn cảnh giới bị bắt, kèm tên loài và trần", () => {
      expect(at(0, "lang")).toEqual([]);
      expect(at(1, "ho")).toEqual([]);
      expect(at(2, "mang")).toEqual([]);
      expect(at(3, "doc_thiem")).toEqual([]);
      expect(at(4, "hac_giao")).toEqual([]);
      for (const [realm, kind] of [
        [0, "ho"], // Hắc Hổ (cấp 7) quá mạnh cho Phàm Nhân
        [1, "mang"], // Xích Mãng (cấp 12) cho Luyện Khí
        [2, "suong_ho"], // cấp 13 > 12
        [3, "hac_giao"], // trùm Kim Đan cấp 18 > 15
        [4, "thien_han_vuong"], // cấp 21 > 18
      ] as const)
        expect(at(realm, kind).join("\n"), `${kind} ở cảnh giới ${realm}`).toMatch(
          new RegExp(`${kind} cấp \\d+ vượt trần ${AMBUSH_FOE_LEVEL_CAP[realm]}`),
        );
    });
    it("MỌI cảnh giới của REALMS đều có trần (A1 #1461): từ Nguyên Anh mỗi cảnh giới thêm 3 cấp (mỗi cảnh giới 3 bậc)", () => {
      expect(Object.keys(AMBUSH_FOE_LEVEL_CAP).length).toBe(REALMS.length);
      for (let r = 4; r < REALMS.length; r++)
        expect(AMBUSH_FOE_LEVEL_CAP[r], `trần cảnh giới ${r}`).toBe(18 + 3 * (r - 4));
    });
    it("Hóa Thần: loài cấp vừa tầm qua, và trùm Nguyên Anh (cấp 21) hợp lệ ở Hóa Thần nhưng vượt trần ở Nguyên Anh", () => {
      expect(at(5, "lang")).toEqual([]);
      expect(at(5, "thien_han_vuong")).toEqual([]); // cấp 21 <= trần 21
      expect(at(4, "thien_han_vuong").join("\n")).toMatch(/thien_han_vuong cấp 21 vượt trần 18/);
    });
    it("cảnh giới thiếu trần bị bắt: phải thêm trần trước khi thêm nội dung (gỡ tạm khoá 5 để thử nhánh phòng thủ)", () => {
      const cap = AMBUSH_FOE_LEVEL_CAP as Record<number, number>;
      const saved = cap[5];
      delete cap[5];
      try {
        expect(at(5, "lang").join("\n")).toMatch(/chưa có trần cấp/);
      } finally {
        cap[5] = saved!;
      }
      expect(at(5, "lang")).toEqual([]);
    });
    it("trần tính theo CẢNH GIỚI của bậc đầu (bầy trải nhiều bậc dùng bậc thấp nhất)", () => {
      // bầy từ Luyện Khí (bậc đầu) tới Kim Đan (bậc cuối) có Xích Mãng: vượt trần Luyện Khí nên bắt (người Luyện Khí gặp phải)
      const v = ambushViolations(
        [],
        [
          group({
            minStep: stepOf(1, 0),
            maxStep: stepOf(3, 2),
            foes: [{ kind: "mang", count: 1 }],
          }),
        ],
      );
      expect(v.join("\n")).toMatch(/mang cấp 12 vượt trần 7/);
    });
  });
});

describe("ambushCoverageViolations", () => {
  const maps = MAPS.map((m) => m.id);
  it("mặc định chỉ đòi phủ bản đồ ĐÃ có quái: bản đồ mở nhưng trống (`monsterCap {}`) được miễn, hết trống thì tự phải đủ", () => {
    const empty = MAPS.filter((m) => m.monsterCap && Object.keys(m.monsterCap).length === 0).map(
      (m) => m.id,
    );
    expect(empty).toContain("u_hung_linh"); // bản đồ yêu tộc thứ ba (mục 83) còn trống; Hồ Lâm Hải (#2038 lát Hồ-B) và Ma Xà Hoang (#2104 lát Xà-B) đã cho sinh nên phải đủ cảnh + bầy
    expect(empty).not.toContain("ho_lam_hai");
    expect(empty).not.toContain("ma_xa_hoang");
    expect(empty).not.toContain("liet_ho_hoang");
    expect(empty).not.toContain("linh_vien_son");
    // miễn: mặc định không nhắc tới nó; cho tên nó vào thì đòi đủ 3 mức x (cảnh + bầy) như mọi bản đồ khác
    expect(ambushCoverageViolations().join("\n")).not.toMatch(/u_hung_linh/);
    expect(ambushCoverageViolations(AMBUSH_SCENES, AMBUSH_FOES, ["u_hung_linh"]).length).toBe(
      AMBUSH_TIERS.length * 2,
    );
    // Hồ Lâm Hải và Ma Xà Hoang: đã có quái nên mặc định ĐÒI phủ và đã phủ đủ (không lỗi nào nhắc tới)
    expect(ambushCoverageViolations(AMBUSH_SCENES, AMBUSH_FOES, ["ho_lam_hai"])).toEqual([]);
    expect(ambushCoverageViolations(AMBUSH_SCENES, AMBUSH_FOES, ["ma_xa_hoang"])).toEqual([]);
    expect(ambushCoverageViolations(AMBUSH_SCENES, AMBUSH_FOES, ["liet_ho_hoang"])).toEqual([]);
    expect(ambushCoverageViolations(AMBUSH_SCENES, AMBUSH_FOES, ["linh_vien_son"])).toEqual([]);
  });
  it("dữ liệu rỗng thiếu mọi (bản đồ, mức): 2 lỗi (cảnh + bầy) mỗi ô", () => {
    expect(ambushCoverageViolations([], [], maps).length).toBe(
      maps.length * AMBUSH_TIERS.length * 2,
    );
  });
  it("đủ cảnh + bầy cho mọi (bản đồ, mức) thì không lỗi; thiếu một ô thì báo đúng ô đó", () => {
    const scenes = maps.map((m, i) =>
      scene({ id: `c${i}`, mapIds: [m], tiers: [...AMBUSH_TIERS] }),
    );
    const foes = maps.flatMap((m, i) =>
      AMBUSH_TIERS.map((t, j) => group({ id: `b${i}_${j}`, mapId: m, tier: t })),
    );
    expect(ambushCoverageViolations(scenes, foes, maps)).toEqual([]);
    const missing = ambushCoverageViolations(
      scenes,
      foes.filter((g) => !(g.mapId === maps[0] && g.tier === "leader")),
      maps,
    );
    expect(missing).toEqual([`${maps[0]} / leader: thiếu bầy`]);
  });
});
