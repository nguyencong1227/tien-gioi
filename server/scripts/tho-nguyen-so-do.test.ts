import { describe, expect, it } from "vitest";
import { ageFromMy, REALMS, START_AGE, THO_MAX_AGE, THO_NO_MAX_REALM } from "@tien-gioi/shared";
import {
  calcStats,
  measureThoNguyen,
  parseAuditLine,
  parseLifeMeasure,
  sampleData,
  type ThoNguyenSample,
} from "./tho-nguyen-so-do.js";

describe("parseLifeMeasure", () => {
  it("lấy được bộ số đo từ object tệp lưu hợp lệ", () => {
    const m = parseLifeMeasure({
      realm: 2,
      life: { ageMy: 60_000, outMs: [1, 2, 3], playMs: 1000 },
    });
    expect(m).toEqual({ realm: 2, ageMy: 60_000, outMs: [1, 2, 3], playMs: 1000 });
  });

  it("nhân vật cũ KHÔNG có life → null (docstring khớp mã)", () => {
    expect(parseLifeMeasure({ name: "A", realm: 1 })).toBeNull();
    expect(parseLifeMeasure({})).toBeNull();
    expect(parseLifeMeasure(null)).toBeNull();
    expect(parseLifeMeasure([1, 2])).toBeNull();
  });

  it("sanitize: ageMy âm / NaN / vô cùng → 0; outMs âm → 0; realm ngoài dải → 0", () => {
    const m = parseLifeMeasure({
      realm: 99,
      life: { ageMy: -5, outMs: [-10, 5, Number.NaN, Number.POSITIVE_INFINITY], playMs: -3 },
    });
    expect(m).toEqual({ realm: 0, ageMy: 0, outMs: [0, 5, 0, 0], playMs: 0 });
  });

  it("cắt outMs về độ dài THO_NO_MAX_REALM", () => {
    const long = new Array(20).fill(1);
    const m = parseLifeMeasure({ realm: 0, life: { outMs: long } });
    expect(m?.outMs.length).toBe(THO_NO_MAX_REALM);
  });

  it("outMs vắng → mảng rỗng (không lỗi)", () => {
    const m = parseLifeMeasure({ realm: 1, life: { playMs: 500 } });
    expect(m?.outMs).toEqual([]);
  });
});

describe("parseAuditLine", () => {
  it("parse dòng audit life.realm (không có why → why=null, coi breakthrough)", () => {
    const line = JSON.stringify({
      t: 1,
      audit: 1,
      ev: "life.realm",
      realm: 3,
      outMs: 42,
      playMs: 100,
      age: 40,
    });
    expect(parseAuditLine(line)).toEqual({
      realm: 3,
      why: null,
      outMs: 42,
      playMs: 100,
      age: 40,
    });
  });

  it("giữ lại why=breakthrough / reset (A#1, C#1)", () => {
    const br = JSON.stringify({
      ev: "life.realm",
      realm: 2,
      why: "breakthrough",
      outMs: 5,
      playMs: 6,
      age: 30,
    });
    const rs = JSON.stringify({
      ev: "life.realm",
      realm: 2,
      why: "reset",
      outMs: 5,
      playMs: 6,
      age: 30,
    });
    expect(parseAuditLine(br)).toEqual({
      realm: 2,
      why: "breakthrough",
      outMs: 5,
      playMs: 6,
      age: 30,
    });
    expect(parseAuditLine(rs)).toEqual({ realm: 2, why: "reset", outMs: 5, playMs: 6, age: 30 });
  });

  it("A#3: sự kiện hỏng cảnh giới → bỏ dòng (KHÔNG về Phàm Nhân)", () => {
    expect(
      parseAuditLine(JSON.stringify({ ev: "life.realm", realm: 99, outMs: 1, playMs: 1, age: 1 })),
    ).toBeNull();
    expect(
      parseAuditLine(JSON.stringify({ ev: "life.realm", realm: -1, outMs: 1, playMs: 1, age: 1 })),
    ).toBeNull();
    // realm KHÔNG nguyên → bỏ.
    expect(
      parseAuditLine(JSON.stringify({ ev: "life.realm", realm: 1.5, outMs: 1, playMs: 1, age: 1 })),
    ).toBeNull();
  });

  it("bỏ qua dòng KHÔNG phải life.realm", () => {
    expect(parseAuditLine(JSON.stringify({ ev: "soul.limbo", realm: 1 }))).toBeNull();
    expect(parseAuditLine("không phải json")).toBeNull();
    expect(parseAuditLine("")).toBeNull();
    // Dòng chứa chuỗi "life.realm" nhưng JSON khác ev → null.
    expect(parseAuditLine(JSON.stringify({ ev: "room.join", note: "life.realm note" }))).toBeNull();
  });
});

describe("calcStats", () => {
  it("mảng rỗng → count 0 + toàn 0", () => {
    expect(calcStats([])).toEqual({ count: 0, min: 0, max: 0, median: 0, mean: 0 });
  });
  it("count/min/max/median/mean đúng", () => {
    const s = calcStats([3, 1, 2, 4]);
    expect(s).toEqual({ count: 4, min: 1, max: 4, median: 2.5, mean: 2.5 });
  });
  it("mảng lẻ → median là phần giữa", () => {
    expect(calcStats([5, 1, 3])).toEqual({ count: 3, min: 1, max: 5, median: 3, mean: 3 });
  });
});

describe("measureThoNguyen", () => {
  const base: ThoNguyenSample = {
    players: [
      // Phàm Nhân: trẻ, chủ yếu trong trấn.
      { realm: 0, ageMy: 200, outMs: [60_000], playMs: 3_600_000 },
      // Trúc Cơ: lớn tuổi, ngoài trấn chiếm phần lớn.
      { realm: 2, ageMy: 60_000, outMs: [0, 0, 10_000_000, 0, 0, 0], playMs: 18_000_000 },
    ],
    lifeRealmEvents: [
      { realm: 2, why: "breakthrough", outMs: 10_000_000, playMs: 18_000_000, age: 76 },
    ],
  };

  it("gộp outMs theo cảnh giới qua mọi nhân vật", () => {
    const r = measureThoNguyen(base);
    // cảnh giới 0: 60_000 ms; cảnh giới 2: 10_000_000 ms.
    const r0 = r.outMsByRealm.find((d) => d.realm === 0);
    const r2 = r.outMsByRealm.find((d) => d.realm === 2);
    expect(r0?.ms).toBe(60_000);
    expect(r2?.ms).toBe(10_000_000);
    expect(r.totalOutMs).toBe(10_060_000);
  });

  it("C#2: perPlayer = phân bố ms theo nhân vật CÓ outMs[i] > 0", () => {
    const r = measureThoNguyen({
      players: [
        { realm: 1, ageMy: 0, outMs: [100, 1_000], playMs: 1_000_000 },
        { realm: 1, ageMy: 0, outMs: [100, 3_000], playMs: 1_000_000 },
        { realm: 1, ageMy: 0, outMs: [0, 0], playMs: 1_000_000 }, // outMs[1]=0 → KHÔNG tính
      ],
      lifeRealmEvents: [],
    });
    const d = r.outMsByRealm.find((x) => x.realm === 1)!;
    // chỉ 2 nhân vật có outMs[1] > 0: [1_000, 3_000].
    expect(d.perPlayer).toEqual({ count: 2, min: 1_000, max: 3_000, median: 2_000, mean: 2_000 });
    expect(d.ms).toBe(4_000); // tổng chỉ tính outMs[1]
  });

  it("C#3: tên cảnh giới = REALMS[i].name, KHÔNG kèm bậc nhỏ", () => {
    const r = measureThoNguyen(base);
    for (const d of r.outMsByRealm) expect(d.name).toBe(REALMS[d.realm].name);
    for (const h of r.hrsByRealm) expect(h.name).toBe(REALMS[h.realm].name);
    // Trúc Cơ = "Trúc Cơ" (KHÔNG phải "Trúc Cơ Tầng ...").
    expect(r.hrsByRealm[0].name).toBe("Trúc Cơ");
  });

  it("tuổi = START_AGE + floor(ageMy/1000), nhóm theo cảnh giới", () => {
    const r = measureThoNguyen(base);
    const phamNhan = r.ageByRealm.find((a) => a.realm === 0);
    const trucCo = r.ageByRealm.find((a) => a.realm === 2);
    // ageMy 200 → 16; ageMy 60_000 → 16 + 60 = 76.
    expect(phamNhan?.meanAge).toBe(ageFromMy(200));
    expect(trucCo?.meanAge).toBe(ageFromMy(60_000));
    expect(START_AGE).toBe(16);
    expect(ageFromMy(60_000)).toBe(76);
  });

  it("maxTho = THO_MAX_AGE cho cảnh giới có thọ, null cho Luyện Hư trở lên", () => {
    const r = measureThoNguyen(base);
    const trucCo = r.ageByRealm.find((a) => a.realm === 2)!;
    expect(trucCo.maxTho).toBe(THO_MAX_AGE[2]);
    // Luyện Hư (index 6) KHÔNG có trong base → không xuất hiện; thêm thử:
    const luyenHu: ThoNguyenSample = {
      players: [{ realm: 6, ageMy: 999_999, outMs: [], playMs: 1000 }],
      lifeRealmEvents: [],
    };
    const r2 = measureThoNguyen(luyenHu);
    expect(r2.ageByRealm[0].maxTho).toBeNull();
  });

  it("tỉ lệ trong trấn = (playMs − tổng outMs) / playMs, kẹp [0,1]", () => {
    const r = measureThoNguyen(base);
    // Nhân vật 0: (3_600_000 − 60_000)/3_600_000 = 0.9833…
    // Nhân vật 1: (18_000_000 − 10_000_000)/18_000_000 = 0.4444…
    const expected = (0.9833333 + 0.4444444) / 2;
    expect(r.inTownRatio.mean).toBeCloseTo(expected, 5);
    expect(r.inTownRatio.min).toBeCloseTo(0.4444444, 5);
    expect(r.inTownRatio.max).toBeCloseTo(0.9833333, 5);
  });

  it("outMs lớn hơn playMs → tỉ lệ kẹp về 0 (không âm)", () => {
    const r = measureThoNguyen({
      players: [{ realm: 0, ageMy: 0, outMs: [999_999], playMs: 1000 }],
      lifeRealmEvents: [],
    });
    expect(r.inTownRatio.mean).toBe(0);
    expect(r.inTownRatio.min).toBe(0);
  });

  it("A#2: loại nhân vật không tích outMs / Luyện Hư khỏi tỉ lệ trong trấn", () => {
    const r = measureThoNguyen({
      players: [
        { realm: 0, ageMy: 0, outMs: [100_000], playMs: 1_000_000 }, // đủ điều kiện
        { realm: 1, ageMy: 0, outMs: [], playMs: 1_000_000 }, // outMs = 0 → loại (chơi khi cờ tắt)
        { realm: 6, ageMy: 0, outMs: [], playMs: 1_000_000 }, // Luyện Hư → loại
      ],
      lifeRealmEvents: [],
    });
    expect(r.inTownExcluded).toBe(2);
    expect(r.inTownRatio.count).toBe(1); // chỉ 1 nhân vật đủ điều kiện
    // (1_000_000 − 100_000)/1_000_000 = 0.9.
    expect(r.inTownRatio.mean).toBeCloseTo(0.9, 5);
  });

  it("hrsByRealm: H_r từ audit breakthrough (outMs + tuổi theo cảnh giới)", () => {
    const r = measureThoNguyen(base);
    const h = r.hrsByRealm.find((x) => x.realm === 2)!;
    expect(h.count).toBe(1);
    expect(h.name).toBe("Trúc Cơ");
    expect(h.outMs.mean).toBe(10_000_000);
    expect(h.age.mean).toBe(76);
  });

  it("A#1/C#1: reset (mất kiếp) đếm riêng, KHÔNG vào H_r", () => {
    const r = measureThoNguyen({
      players: [],
      lifeRealmEvents: [
        { realm: 2, why: "breakthrough", outMs: 10_000_000, playMs: 18_000_000, age: 76 },
        { realm: 2, why: "reset", outMs: 2_000_000, playMs: 18_000_000, age: 76 },
      ],
    });
    expect(r.resets.count).toBe(1);
    expect(r.resets.byRealm[2]).toBe(1);
    // chỉ breakthrough đóng góp H_r Trúc Cơ (KHÔNG gộp 2_000_000 của reset).
    const h = r.hrsByRealm.find((x) => x.realm === 2)!;
    expect(h.count).toBe(1);
    expect(h.outMs.mean).toBe(10_000_000);
  });

  it("A l295: breakthrough outMs=0 KHÔNG kéo trung vị H_r về 0 (ca [0, 0, 3_600_000])", () => {
    const r = measureThoNguyen({
      players: [],
      lifeRealmEvents: [
        // Hai đột phá có outMs = 0 (cờ THO_NGUYEN tắt khi tích, audit vẫn ghi) — KHÔNG đáng tin.
        { realm: 2, why: "breakthrough", outMs: 0, playMs: 18_000_000, age: 76 },
        { realm: 2, why: "breakthrough", outMs: 0, playMs: 18_000_000, age: 76 },
        // Một đột phá hợp lệ: outMs > 0 — duy nhất đóng góp H_r.
        { realm: 2, why: "breakthrough", outMs: 3_600_000, playMs: 18_000_000, age: 76 },
      ],
    });
    // 2 sự kiện outMs=0 đếm riêng, KHÔNG vào hrsByRealm.
    expect(r.hrsExcluded).toBe(2);
    // hrsByRealm Trúc Cơ chỉ có 1 mẫu hợp lệ (outMs = 3_600_000), trung vị KHÔNG phải 0.
    const h = r.hrsByRealm.find((x) => x.realm === 2)!;
    expect(h.count).toBe(1);
    expect(h.outMs.count).toBe(1);
    expect(h.outMs.median).toBe(3_600_000);
    expect(h.outMs.median).not.toBe(0);
    expect(h.outMs.mean).toBe(3_600_000);
  });

  it("đột biến: bỏ nhánh outMs=0 → hrsExcluded=0 và trung vị H_r bị kéo về 0 (test có răng)", () => {
    // Răng của test: nếu KHÔNG loại outMs=0 khỏi H_r, ba sự kiện [0, 0, 3_600_000] cho
    // hrsExcluded=0 và trung vị H_r = 0 (sai). Test này phải ĐỎ khi nhánh `e.outMs === 0` bị bẻ.
    const r = measureThoNguyen({
      players: [],
      lifeRealmEvents: [
        { realm: 2, why: "breakthrough", outMs: 0, playMs: 18_000_000, age: 76 },
        { realm: 2, why: "breakthrough", outMs: 0, playMs: 18_000_000, age: 76 },
        { realm: 2, why: "breakthrough", outMs: 3_600_000, playMs: 18_000_000, age: 76 },
      ],
    });
    expect(r.hrsExcluded).toBe(2);
    const h = r.hrsByRealm.find((x) => x.realm === 2)!;
    expect(h.count).toBe(1);
    expect(h.outMs.median).not.toBe(0);
  });

  it("đột phá từ Luyện Hư trở lên (vốn không tích outMs) KHÔNG tính vào hrsExcluded; note nói rõ cảnh giới tính một phần", () => {
    const r = measureThoNguyen({
      players: [],
      lifeRealmEvents: [
        { realm: THO_NO_MAX_REALM, why: "breakthrough", outMs: 0, playMs: 1, age: 200 },
      ],
    });
    expect(r.hrsExcluded).toBe(0);
    expect(r.hrsByRealm).toEqual([]);
    expect(r.note).toContain("chỉ tính một phần");
  });

  it("đột biến: đổi breakthrough → reset làm hrsByRealm giảm / resets tăng (test có răng)", () => {
    const before = measureThoNguyen(base);
    const mutated: ThoNguyenSample = {
      players: base.players,
      lifeRealmEvents: base.lifeRealmEvents.map((e) =>
        e.realm === 2 && e.why === "breakthrough" ? { ...e, why: "reset" } : e,
      ),
    };
    const after = measureThoNguyen(mutated);
    expect(after.resets.count).not.toBe(before.resets.count);
    // breakthrough bị chuyển → Trúc Cơ KHÔNG còn H_r.
    expect(after.hrsByRealm.find((x) => x.realm === 2)).toBeUndefined();
  });

  it("đột biến: đổi lifeRealmEvents → hrsByRealm thay đổi (test có răng)", () => {
    const before = measureThoNguyen(base).hrsByRealm.find((x) => x.realm === 2)!.outMs.mean;
    const mutated: ThoNguyenSample = {
      players: base.players,
      lifeRealmEvents: [
        { realm: 2, why: "breakthrough", outMs: 5_000_000, playMs: 18_000_000, age: 76 },
      ],
    };
    const after = measureThoNguyen(mutated).hrsByRealm.find((x) => x.realm === 2)!.outMs.mean;
    expect(after).not.toBe(before);
    expect(after).toBe(5_000_000);
  });

  it("đột biến: đổi outMs cảnh giới 2 → phân bố đổi (test có răng)", () => {
    const before = measureThoNguyen(base);
    const mutated: ThoNguyenSample = {
      players: [base.players[0], { ...base.players[1], outMs: [0, 0, 2_000_000, 0, 0, 0] }],
      lifeRealmEvents: [],
    };
    const after = measureThoNguyen(mutated);
    expect(after.totalOutMs).not.toBe(before.totalOutMs);
    expect(after.outMsByRealm.find((d) => d.realm === 2)?.ms).toBe(2_000_000);
  });

  it("đột biến: đổi ageMy → tuổi trung bình đổi", () => {
    const before = measureThoNguyen(base).ageByRealm.find((a) => a.realm === 2)!.meanAge;
    const mutated: ThoNguyenSample = {
      players: [base.players[0], { ...base.players[1], ageMy: 120_000 }],
      lifeRealmEvents: [],
    };
    const after = measureThoNguyen(mutated).ageByRealm.find((a) => a.realm === 2)!.meanAge;
    expect(after).not.toBe(before);
    expect(after).toBe(ageFromMy(120_000));
  });
});

describe("sampleData", () => {
  it("dữ liệu mẫu KHÔNG chứa đạo hiệu / tên (chỉ số liệu)", () => {
    const s = sampleData();
    expect(s.players.length).toBeGreaterThan(0);
    // Mọi LifeMeasure chỉ có realm/ageMy/outMs/playMs — KHÔNG có field tên.
    for (const p of s.players) {
      expect(Object.keys(p).sort()).toEqual(["ageMy", "outMs", "playMs", "realm"]);
    }
    // Mọi LifeRealmEvent có why (breakthrough/reset) — KHÔNG có field tên.
    for (const e of s.lifeRealmEvents) {
      expect(Object.keys(e).sort()).toEqual(["age", "outMs", "playMs", "realm", "why"]);
    }
  });

  it("chạy đo trên mẫu cho báo cáo hợp lệ", () => {
    const r = measureThoNguyen(sampleData());
    expect(r.playerCount).toBe(4); // 3 tích cực + tatCo (outMs = [])
    expect(r.totalOutMs).toBeGreaterThan(0);
    expect(r.lifeRealmEvents).toBe(5); // 4 breakthrough + 1 reset
    expect(r.resets.count).toBe(1); // 1 mất kiếp (Trúc Cơ)
    expect(r.hrsExcluded).toBe(1); // 1 breakthrough có outMs = 0 (cờ tắt khi tích) đếm riêng
    expect(r.inTownExcluded).toBe(1); // tatCo (outMs = []) bị loại
    // Có cảnh giới Phàm Nhân, Luyện Khí, Trúc Cơ.
    expect(r.ageByRealm.map((a) => a.realm).sort()).toEqual([0, 1, 2]);
    // Tên cảnh giới = REALMS[i].name (C#3).
    for (const d of r.outMsByRealm) expect(d.name).toBe(REALMS[d.realm].name);
  });
});
