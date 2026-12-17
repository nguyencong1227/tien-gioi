// Vô Nhai Uyên: bảng tầng, hàm dựng tầng thuần, tiến độ theo chân linh (`Soul.tower`).
import { describe, expect, it } from "vitest";
import {
  TOWER_BANDS,
  TOWER_BAND_LAST_FLOOR,
  TOWER_BAND_REALM,
  TOWER_DAILY_FLOORS,
  TOWER_ELEMENTS,
  TOWER_FLOORS,
  TOWER_FLOOR_NAMES,
  TOWER_FLOOR_TIME_MS,
  TOWER_MAX_MONSTERS,
  TOWER_PLAN,
  TOWER_POOLS,
  TOWER_POOL_MIN,
  TOWER_ROLES,
  TOWER_SEGMENT_FLOORS,
  isTowerFloorNo,
  monsterRealmOf,
  newSoul,
  sanitizeSoul,
  sanitizeTower,
  sourcesOf,
  TOWER_REWARD,
  towerCanEnter,
  towerFloorOf,
  towerOpenFloor,
  type TowerPools,
  type TowerRole,
} from "./index";

/** Bảng thử: mỗi ô có BA quái mang tên ô (`<dải>_<hệ>_<vai>_<0..2>`) để thấy hàm dựng chọn đúng ô và xoay đúng. */
const PROBE: TowerPools = Object.fromEntries(
  TOWER_BANDS.map((b) => [
    b,
    Object.fromEntries(
      TOWER_ELEMENTS.map((e) => [
        e,
        Object.fromEntries(
          TOWER_ROLES.map((r) => [r, [0, 1, 2].map((i) => `${b}_${e}_${r}_${i}`)]),
        ),
      ]),
    ),
  ]),
) as unknown as TowerPools;

const HOSTILE: unknown[] = [
  0,
  -1,
  41,
  1.5,
  NaN,
  Infinity,
  -Infinity,
  2 ** 53,
  "1",
  "",
  null,
  undefined,
  true,
  {},
  [],
  [1],
  () => 1,
  10n,
];

describe("hằng và tên tầng", () => {
  it("40 tầng = 8 đoạn x 5, dải thấp tới tầng 20, 40 tên không rỗng không trùng", () => {
    expect(TOWER_FLOORS).toBe(40);
    expect(TOWER_FLOORS).toBe(8 * TOWER_SEGMENT_FLOORS);
    expect(TOWER_BAND_LAST_FLOOR).toEqual({ thap: 20, cao: 40 });
    expect(TOWER_FLOOR_NAMES).toHaveLength(TOWER_FLOORS);
    expect(new Set(TOWER_FLOOR_NAMES).size).toBe(TOWER_FLOORS);
    expect(TOWER_FLOOR_NAMES[0]).toBe("Trung Châu Di Hồn");
    expect(TOWER_FLOOR_NAMES[39]).toBe("Thâm Uyên Lãnh Chủ");
  });

  it("kế hoạch năm tầng: loại tầng 1-2 lâu la, 3-4 tinh anh, 5 trùm; không tầng nào quá ngân sách quái", () => {
    expect(TOWER_PLAN.map((p) => p[0].role)).toEqual([
      "lau_la",
      "lau_la",
      "tinh_anh",
      "tinh_anh",
      "trum",
    ]);
    for (const p of TOWER_PLAN)
      expect(p.reduce((s, e) => s + e.count, 0)).toBeLessThanOrEqual(TOWER_MAX_MONSTERS);
  });
});

describe("towerFloorOf (bảng thử, độc lập dữ liệu thật)", () => {
  it("hệ đi vòng kim, mộc, thuỷ, hoả, thổ theo đoạn", () => {
    const els = Array.from({ length: 8 }, (_, s) => towerFloorOf(s * 5 + 1, PROBE)?.element);
    expect(els).toEqual(["kim", "moc", "thuy", "hoa", "tho", "kim", "moc", "thuy"]);
  });

  it("dải: tầng 1-20 là thấp (Nguyên Anh), 21-40 là cao (Hóa Thần)", () => {
    for (let n = 1; n <= TOWER_FLOORS; n++) {
      const f = towerFloorOf(n, PROBE);
      expect(f?.band, `tầng ${n}`).toBe(n <= 20 ? "thap" : "cao");
      expect(f?.realm, `tầng ${n}`).toBe(TOWER_BAND_REALM[n <= 20 ? "thap" : "cao"]);
    }
  });

  it("đoạn, thứ tự trong đoạn, tên và hạn đúng cho cả 40 tầng", () => {
    for (let n = 1; n <= TOWER_FLOORS; n++) {
      const f = towerFloorOf(n, PROBE);
      expect(f?.n).toBe(n);
      expect(f?.segment).toBe(Math.ceil(n / 5));
      expect(f?.pos).toBe(((n - 1) % 5) + 1);
      expect(f?.name).toBe(TOWER_FLOOR_NAMES[n - 1]);
      expect(f?.timeMs).toBe(TOWER_FLOOR_TIME_MS[f!.kind]);
    }
    expect(towerFloorOf(5, PROBE)?.timeMs).toBe(8 * 60_000);
    expect(towerFloorOf(1, PROBE)?.timeMs).toBe(5 * 60_000);
  });

  it("loại tầng, số quái và mục tiêu theo vị trí trong đoạn", () => {
    const shape = (n: number) => {
      const f = towerFloorOf(n, PROBE)!;
      return {
        kind: f.kind,
        counts: f.spawns.map((s) => `${s.role}:${s.count}`),
        total: f.total,
        goal: f.goalCount,
      };
    };
    expect(shape(1)).toEqual({ kind: "lau_la", counts: ["lau_la:8"], total: 8, goal: 8 });
    expect(shape(2)).toEqual({ kind: "lau_la", counts: ["lau_la:12"], total: 12, goal: 12 });
    expect(shape(3)).toEqual({
      kind: "tinh_anh",
      counts: ["tinh_anh:3", "lau_la:6"],
      total: 9,
      goal: 3,
    });
    expect(shape(4)).toEqual({
      kind: "tinh_anh",
      counts: ["tinh_anh:4", "lau_la:6"],
      total: 10,
      goal: 4,
    });
    expect(shape(5)).toEqual({ kind: "trum", counts: ["trum:1", "tinh_anh:4"], total: 5, goal: 1 });
    expect(shape(6)).toEqual(shape(1)); // đoạn 2 lặp khuôn đoạn 1
    expect(shape(40)).toEqual(shape(5));
  });

  it("lấy quái đúng ô dải x hệ x vai, xoay theo số tầng (n + thứ tự mục) % độ dài", () => {
    // tầng 1: kim thấp, lau_la k=0 -> (1+0)%3 = 1
    expect(towerFloorOf(1, PROBE)?.spawns).toEqual([
      { id: "thap_kim_lau_la_1", role: "lau_la", count: 8 },
    ]);
    // tầng 3 (đoạn 1 vẫn là kim): tinh_anh k=0 -> (3+0)%3 = 0, lau_la k=1 -> (3+1)%3 = 1
    expect(towerFloorOf(3, PROBE)?.spawns).toEqual([
      { id: "thap_kim_tinh_anh_0", role: "tinh_anh", count: 3 },
      { id: "thap_kim_lau_la_1", role: "lau_la", count: 6 },
    ]);
    // tầng 25 = tầng 5 của đoạn 5 (thổ, dải cao): trùm k=0 -> (25+0)%3 = 1, tinh_anh k=1 -> (25+1)%3 = 2
    expect(towerFloorOf(25, PROBE)?.spawns).toEqual([
      { id: "cao_tho_trum_1", role: "trum", count: 1 },
      { id: "cao_tho_tinh_anh_2", role: "tinh_anh", count: 4 },
    ]);
    // tầng 21: đoạn 5 (thổ) tầng 1, dải cao
    expect(towerFloorOf(21, PROBE)?.spawns[0].id).toBe("cao_tho_lau_la_0");
  });

  it("tất định và không sửa bảng đầu vào", () => {
    const snap = JSON.stringify(PROBE);
    const a = Array.from({ length: TOWER_FLOORS }, (_, i) => towerFloorOf(i + 1, PROBE));
    const b = Array.from({ length: TOWER_FLOORS }, (_, i) => towerFloorOf(i + 1, PROBE));
    expect(a).toEqual(b);
    expect(JSON.stringify(PROBE)).toBe(snap);
  });

  it("số tầng sai kiểu / ngoài khoảng / không nguyên -> undefined, không ném", () => {
    for (const bad of HOSTILE) expect(towerFloorOf(bad, PROBE), String(bad)).toBeUndefined();
  });

  it("ô quái cần dùng rỗng, id rỗng hoặc bảng thiếu dải / hệ -> undefined, không ném", () => {
    const clone = (): Record<string, Record<string, Record<string, string[]>>> =>
      JSON.parse(JSON.stringify(PROBE));
    const empty = clone();
    empty.thap.kim.lau_la = [];
    expect(towerFloorOf(1, empty as unknown as TowerPools)).toBeUndefined();
    expect(towerFloorOf(6, empty as unknown as TowerPools)).toBeDefined(); // hệ mộc không bị ảnh hưởng

    const blank = clone();
    blank.thap.kim.lau_la = [""];
    expect(towerFloorOf(1, blank as unknown as TowerPools)).toBeUndefined();

    const noBand = clone();
    delete (noBand as Record<string, unknown>).cao;
    expect(towerFloorOf(21, noBand as unknown as TowerPools)).toBeUndefined();
    expect(towerFloorOf(1, noBand as unknown as TowerPools)).toBeDefined();

    const noEl = clone();
    delete noEl.thap.hoa;
    expect(towerFloorOf(16, noEl as unknown as TowerPools)).toBeUndefined();

    expect(towerFloorOf(1, {} as TowerPools)).toBeUndefined();
    expect(towerFloorOf(1, null as unknown as TowerPools)).toBeUndefined();
  });
});

describe("towerFloorOf (bảng mẫu thật)", () => {
  it("dựng được cả 40 tầng, quái lấy từ TOWER_POOLS", () => {
    for (let n = 1; n <= TOWER_FLOORS; n++) {
      const f = towerFloorOf(n);
      expect(f, `tầng ${n}`).toBeDefined();
      for (const s of f!.spawns) {
        const cell = TOWER_POOLS[f!.band][f!.element][s.role as TowerRole];
        expect(cell).toContain(s.id);
      }
    }
  });
});

describe("bảng quái + thưởng THẬT (lát T3, #2054)", () => {
  it("mọi tầng 1..40 dựng được và quái sinh đúng bậc của dải (Nguyên Anh bậc 4 / Hóa Thần bậc 5)", () => {
    for (let n = 1; n <= TOWER_FLOORS; n++) {
      const f = towerFloorOf(n);
      expect(f, `tầng ${n}`).toBeDefined();
      for (const s of f!.spawns) {
        expect(
          monsterRealmOf(s.id),
          `tầng ${n} quái ${s.id} sai bậc (dải ${f!.band} cần bậc ${TOWER_BAND_REALM[f!.band]})`,
        ).toBe(TOWER_BAND_REALM[f!.band]);
      }
    }
  });

  it("mỗi ô KHÔNG-trùm đủ >= TOWER_POOL_MIN; mọi thưởng là vật phẩm có thật VÀ có nguồn hợp lệ", () => {
    for (const band of TOWER_BANDS)
      for (const el of TOWER_ELEMENTS)
        for (const role of TOWER_ROLES) {
          const cell = TOWER_POOLS[band][el][role];
          if (role !== "trum")
            expect(
              cell.length,
              `${band}.${el}.${role} cần >= ${TOWER_POOL_MIN}`,
            ).toBeGreaterThanOrEqual(TOWER_POOL_MIN);
        }
    const items = new Set<string>();
    for (const band of Object.values(TOWER_REWARD))
      for (const r of Object.values(band)) for (const it of r.items) items.add(it.itemId);
    for (const id of items)
      expect(
        sourcesOf(id).length > 0,
        `thưởng tháp ${id} KHÔNG có nguồn rơi / shop / công thức / thưởng / đổi nào (mồ côi)`,
      ).toBe(true);
  });
});

describe("isTowerFloorNo / towerOpenFloor / towerCanEnter", () => {
  it("isTowerFloorNo chỉ nhận số nguyên 1..40", () => {
    expect(isTowerFloorNo(1)).toBe(true);
    expect(isTowerFloorNo(40)).toBe(true);
    for (const bad of HOSTILE) expect(isTowerFloorNo(bad), String(bad)).toBe(false);
  });

  it("chưa chơi: chỉ vào tầng 1; best 5: vào tới tầng 6; best 40: tới tầng 40", () => {
    expect(towerOpenFloor(undefined)).toBe(1);
    expect(towerCanEnter(undefined, 1)).toBe(true);
    expect(towerCanEnter(undefined, 2)).toBe(false);
    expect(towerOpenFloor({ best: 5 })).toBe(6);
    expect(towerCanEnter({ best: 5 }, 6)).toBe(true);
    expect(towerCanEnter({ best: 5 }, 7)).toBe(false);
    expect(towerCanEnter({ best: 5 }, 1)).toBe(true); // chơi lại tầng thấp
    expect(towerOpenFloor({ best: 40 })).toBe(40);
    expect(towerCanEnter({ best: 40 }, 40)).toBe(true);
    expect(towerCanEnter({ best: 40 }, 41)).toBe(false);
  });

  it("số tầng sai kiểu -> không vào được", () => {
    for (const bad of HOSTILE) expect(towerCanEnter({ best: 39 }, bad), String(bad)).toBe(false);
  });
});

describe("trùm dải cao (Hóa Thần, tầng 25 / 30 / 35 / 40)", () => {
  it("bốn tầng trùm ra BỐN trùm khác nhau (đủ bốn trùm Hóa Thần, xoay theo n % 4), không lặp lại trong một lượt leo", () => {
    const bosses = [25, 30, 35, 40].map((n) => {
      const f = towerFloorOf(n);
      const spawn = f?.spawns.find((sp) => sp.role === "trum");
      expect(spawn, `tầng ${n} có trùm`).toBeTruthy();
      return spawn!.id;
    });
    expect(new Set(bosses).size, bosses.join(", ")).toBe(4);
  });
});

describe("sanitizeTower (không tin file)", () => {
  it("giữ dữ liệu hợp lệ", () => {
    expect(sanitizeTower({ best: 12, daily: { day: "2026-12-16", floors: 4 } })).toEqual({
      best: 12,
      daily: { day: "2026-12-16", floors: 4 },
    });
    expect(sanitizeTower({ best: 7 })).toEqual({ best: 7 });
  });

  it("kẹp best vào [0, 40], làm tròn xuống, sai kiểu = 0", () => {
    expect(sanitizeTower({ best: 99 })?.best).toBe(TOWER_FLOORS);
    expect(sanitizeTower({ best: 3.9 })?.best).toBe(3);
    expect(sanitizeTower({ best: -5, daily: { day: "2026-12-16", floors: 1 } })?.best).toBe(0);
    expect(sanitizeTower({ best: "9", daily: { day: "2026-12-16", floors: 1 } })?.best).toBe(0);
    expect(sanitizeTower({ best: NaN, daily: { day: "2026-12-16", floors: 1 } })?.best).toBe(0);
  });

  it("daily: day phải dạng YYYY-MM-DD, floors kẹp [0, trần ngày] và > 0, nếu không bỏ", () => {
    const d = (day: unknown, floors: unknown) => sanitizeTower({ best: 3, daily: { day, floors } });
    expect(d("2026-12-16", 99)?.daily).toEqual({ day: "2026-12-16", floors: TOWER_DAILY_FLOORS });
    expect(d("2026-12-16", 2.7)?.daily?.floors).toBe(2);
    expect(d("2026-12-16", 0)?.daily).toBeUndefined();
    expect(d("2026-12-16", -3)?.daily).toBeUndefined();
    expect(d("2026-12-16", "3")?.daily).toBeUndefined();
    expect(d("2026-12-16", NaN)?.daily).toBeUndefined();
    for (const day of [
      "",
      "x",
      "2026-1-1",
      "2026-12-16T00:00",
      20261216,
      null,
      {},
      [],
      "__proto__",
    ])
      expect(d(day, 2)?.daily, String(day)).toBeUndefined();
    expect(sanitizeTower({ best: 3, daily: "x" })).toEqual({ best: 3 });
    expect(sanitizeTower({ best: 3, daily: [1] })).toEqual({ best: 3 });
    // mảng mang thuộc tính (không đến từ JSON nhưng bộ đọc vẫn không nhận)
    expect(sanitizeTower(Object.assign([], { best: 5 }))).toBeUndefined();
    expect(
      sanitizeTower({ best: 3, daily: Object.assign([], { day: "2026-12-16", floors: 2 }) }),
    ).toEqual({ best: 3 });
  });

  it("không đáng giữ (best 0 và không daily) hoặc không phải object -> undefined", () => {
    expect(sanitizeTower({ best: 0 })).toBeUndefined();
    expect(sanitizeTower({})).toBeUndefined();
    for (const bad of [undefined, null, 0, 1, "x", true, [], [{ best: 3 }], () => 1])
      expect(sanitizeTower(bad), String(bad)).toBeUndefined();
  });

  it("chỉ giữ trường đã biết (không mang trường lạ / __proto__ vào kết quả)", () => {
    const evil = JSON.parse(
      '{"best":3,"admin":true,"__proto__":{"best":40},"daily":{"day":"2026-12-16","floors":1,"x":1}}',
    );
    const out = sanitizeTower(evil);
    expect(out).toEqual({ best: 3, daily: { day: "2026-12-16", floors: 1 } });
    expect(Object.keys(out!)).toEqual(["best", "daily"]);
    expect(({} as { best?: number }).best).toBeUndefined();
  });
});

describe("Soul.tower", () => {
  it("newSoul không tạo sẵn; sanitizeSoul giữ tiến độ hợp lệ và bỏ phần bậy", () => {
    const s = newSoul("dao_huu", "2026-12-16T00:00:00Z");
    expect(s.tower).toBeUndefined();
    const raw = { ...s, tower: { best: 9, daily: { day: "2026-12-16", floors: 2 } } };
    expect(sanitizeSoul(raw)?.tower).toEqual({
      best: 9,
      daily: { day: "2026-12-16", floors: 2 },
    });
    expect(sanitizeSoul({ ...s, tower: { best: 1e9, daily: 5 } })?.tower).toEqual({
      best: TOWER_FLOORS,
    });
    expect("tower" in (sanitizeSoul({ ...s, tower: "x" }) ?? {})).toBe(false);
    expect("tower" in (sanitizeSoul({ ...s, tower: { best: 0 } }) ?? {})).toBe(false);
    expect("tower" in (sanitizeSoul(s) ?? {})).toBe(false);
  });

  it("vòng ghi / đọc JSON giữ nguyên", () => {
    const s = newSoul("dao_huu", "2026-12-16T00:00:00Z");
    s.tower = { best: 17, daily: { day: "2026-12-16", floors: 10 } };
    expect(sanitizeSoul(JSON.parse(JSON.stringify(s)))?.tower).toEqual(s.tower);
  });
});
