import { describe, expect, it } from "vitest";
import {
  DONG_PHU_HARVEST_DAY_CAP,
  DONG_PHU_PLOTS,
  dongPhuHarvest,
  dongPhuHarvestLeft,
  dongPhuPlant,
  dongPhuView,
  parseDongPhuRequest,
  linhDuocViolations,
  newDongPhu,
  sanitizeDongPhu,
  type LinhDuocDef,
} from "./dong-phu";

const T: LinhDuocDef[] = [{ id: "co", itemId: "la", seedCost: 10, growHours: 2, qty: 3 }];
const NOW = 1_800_000_000_000;
const H = 3_600_000;

describe("trồng và thu", () => {
  it("gieo luống trống, chỉ thu được khi đủ giờ", () => {
    const g = dongPhuPlant(newDongPhu(), 0, "co", T, NOW)!;
    expect(g.cost).toBe(10);
    expect(dongPhuHarvest(g.rec, 0, T, NOW + 2 * H - 1)).toBeNull();
    const t = dongPhuHarvest(g.rec, 0, T, NOW + 2 * H)!;
    expect([t.itemId, t.qty, t.rec.plots[0], t.rec.harvested]).toEqual(["la", 3, null, 1]);
    // Không sửa hồ sơ cũ.
    expect(g.rec.plots[0]).not.toBeNull();
  });

  it("từ chối luống đang có cây, chỉ số lạ, cây lạ", () => {
    const g = dongPhuPlant(newDongPhu(), 0, "co", T, NOW)!;
    expect(dongPhuPlant(g.rec, 0, "co", T, NOW)).toBeNull();
    for (const i of [-1, DONG_PHU_PLOTS, 0.5, Number.NaN]) {
      expect(dongPhuPlant(newDongPhu(), i, "co", T, NOW)).toBeNull();
      expect(dongPhuHarvest(g.rec, i, T, NOW + 3 * H)).toBeNull();
    }
    expect(dongPhuPlant(newDongPhu(), 1, "constructor", T, NOW)).toBeNull();
  });

  it("trần thu mỗi ngày, sang ngày mới thì đặt lại", () => {
    const full = {
      ...dongPhuPlant(newDongPhu(), 0, "co", T, NOW - 3 * H)!.rec,
      day: "",
      harvested: 0,
    };
    const day = dongPhuHarvest(full, 0, T, NOW)!.rec.day;
    const capped = { ...full, day, harvested: DONG_PHU_HARVEST_DAY_CAP };
    expect(dongPhuHarvestLeft(capped, NOW)).toBe(0);
    expect(dongPhuHarvest(capped, 0, T, NOW)).toBeNull();
    const next = dongPhuHarvest(capped, 0, T, NOW + 24 * H)!;
    expect(next.rec.harvested).toBe(1);
  });
});

describe("làm sạch hồ sơ", () => {
  it("giá trị lạ: chưa mở", () => {
    for (const raw of [undefined, null, 1, "x", []])
      expect(sanitizeDongPhu(raw, T, NOW)).toBeUndefined();
  });

  it("bỏ cây lạ, kẹp mốc tương lai, kẹp số đã thu, luôn đủ 4 luống", () => {
    const r = sanitizeDongPhu(
      {
        plots: [
          { herbId: "co", plantedAt: NOW + 99 * H },
          { herbId: "la_lung", plantedAt: 1 },
          { herbId: "co", plantedAt: "1" },
          null,
          { herbId: "co", plantedAt: 1 },
        ],
        day: 5,
        harvested: 999,
      },
      T,
      NOW,
    )!;
    expect(r.plots).toEqual([{ herbId: "co", plantedAt: NOW }, null, null, null]);
    expect([r.day, r.harvested]).toEqual(["", DONG_PHU_HARVEST_DAY_CAP]);
  });
});

describe("bảng linh dược", () => {
  it("bảng hợp lệ không có lỗi; từng sai phạm bị bắt", () => {
    expect(linhDuocViolations(T, ["la"])).toEqual([]);
    const bad: Partial<LinhDuocDef>[] = [
      { itemId: "khong_co" },
      { seedCost: 0 },
      { growHours: 49 },
      { qty: 6 },
      { qty: 1.5 },
    ];
    for (const p of bad) expect(linhDuocViolations([{ ...T[0]!, ...p }], ["la"])).toHaveLength(1);
    expect(linhDuocViolations([T[0]!, T[0]!], ["la"])).toHaveLength(1);
  });
});

describe("tin nhắn", () => {
  it("nhận đúng bốn ý định, bỏ trường thừa", () => {
    expect(parseDongPhuRequest({ op: "open", x: 1 })).toEqual({ op: "open" });
    expect(parseDongPhuRequest({ op: "state" })).toEqual({ op: "state" });
    expect(parseDongPhuRequest({ op: "harvest", plot: 3 })).toEqual({ op: "harvest", plot: 3 });
    expect(parseDongPhuRequest({ op: "plant", plot: 0, herbId: "co" })).toEqual({
      op: "plant",
      plot: 0,
      herbId: "co",
    });
  });

  it("bỏ giá trị lạ", () => {
    for (const raw of [
      null,
      "open",
      {},
      { op: "sell" },
      { op: "harvest", plot: DONG_PHU_PLOTS },
      { op: "harvest", plot: "1" },
      { op: "plant", plot: 0 },
      { op: "plant", plot: 0, herbId: "x".repeat(65) },
    ])
      expect(parseDongPhuRequest(raw)).toBeNull();
  });

  it("khung nhìn: chưa mở thì rỗng, đã mở thì giờ chín do máy chủ tính", () => {
    expect(dongPhuView(undefined, T, NOW)).toEqual({
      owned: false,
      plots: [],
      harvestLeft: 0,
      now: NOW,
    });
    const g = dongPhuPlant(newDongPhu(), 1, "co", T, NOW)!;
    expect(dongPhuView(g.rec, T, NOW)).toEqual({
      owned: true,
      plots: [null, { herbId: "co", ripeAt: NOW + 2 * H }, null, null],
      harvestLeft: DONG_PHU_HARVEST_DAY_CAP,
      now: NOW,
    });
  });
});
