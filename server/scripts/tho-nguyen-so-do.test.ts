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

  it("nhân vật cũ KHÔNG có life → null", () => {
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
  it("parse dòng audit life.realm", () => {
    const line = JSON.stringify({
      t: 1,
      audit: 1,
      ev: "life.realm",
      realm: 3,
      outMs: 42,
      playMs: 100,
      age: 40,
    });
    expect(parseAuditLine(line)).toEqual({ realm: 3, outMs: 42, playMs: 100, age: 40 });
  });

  it("bỏ qua dòng KHÔNG phải life.realm", () => {
    expect(parseAuditLine(JSON.stringify({ ev: "soul.limbo", realm: 1 }))).toBeNull();
    expect(parseAuditLine("không phải json")).toBeNull();
    expect(parseAuditLine("")).toBeNull();
    // Dòng chứa chuỗi "life.realm" nhưng JSON khác ev → null
    expect(parseAuditLine(JSON.stringify({ ev: "room.join", note: "life.realm note" }))).toBeNull();
  });
});

describe("calcStats", () => {
  it("mảng rỗng → toàn 0", () => {
    expect(calcStats([])).toEqual({ min: 0, max: 0, median: 0, mean: 0 });
  });
  it("min/max/median/mean đúng", () => {
    const s = calcStats([3, 1, 2, 4]);
    expect(s).toEqual({ min: 1, max: 4, median: 2.5, mean: 2.5 });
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
    lifeRealmEvents: [{ realm: 2, outMs: 10_000_000, playMs: 18_000_000, age: 76 }],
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

  it("đột biến: đổi outMs cảnh giới 2 → phân bố đổi (test có răng)", () => {
    const before = measureThoNguyen(base);
    const mutated: ThoNguyenSample = {
      players: [
        base.players[0],
        { ...base.players[1], outMs: [0, 0, 2_000_000, 0, 0, 0] }, // giảm outMs cảnh giới 2
      ],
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
  });

  it("chạy đo trên mẫu cho báo cáo hợp lệ", () => {
    const r = measureThoNguyen(sampleData());
    expect(r.playerCount).toBe(3);
    expect(r.totalOutMs).toBeGreaterThan(0);
    expect(r.lifeRealmEvents).toBe(1);
    // Có cảnh giới Phàm Nhân, Luyện Khí, Trúc Cơ.
    expect(r.ageByRealm.map((a) => a.realm).sort()).toEqual([0, 1, 2]);
    // Mọi cảnh giới trong dải THO_NO_MAX_REALM đều có tên hợp lệ.
    for (const d of r.outMsByRealm) {
      expect(REALMS[d.realm]).toBeTruthy();
    }
  });
});
