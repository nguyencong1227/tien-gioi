import { describe, expect, it } from "vitest";
import {
  LINH_THU_FEED_DAY_CAP,
  LINH_THU_LEVEL_EXP,
  LINH_THU_PCT_MAX,
  LINH_THU_PICKUP_PX,
  linhThuClaim,
  linhThuEffect,
  linhThuFeed,
  linhThuFollow,
  linhThuHatch,
  linhThuLevel,
  linhThuView,
  linhThuViolations,
  newLinhThu,
  parseLinhThuRequest,
  sanitizeLinhThu,
  type LinhThuDef,
  type LinhThuRecord,
} from "./linh-thu";

const TABLE: LinhThuDef[] = [
  {
    id: "tho",
    name: "Ngọc Thố",
    desc: "Thỏ ngọc.",
    eggItemId: "trung_tho",
    hatchHours: 2,
    feedItemId: "co",
    perk: "nhat_do",
  },
  {
    id: "ly",
    name: "Cẩm Lý",
    desc: "Cá chép.",
    eggItemId: "trung_ly",
    hatchHours: 4,
    feedItemId: "moi",
    perk: "tu_vi",
  },
];
const HOUR = 3_600_000;
const T0 = 1_000 * HOUR;

const owned = (): LinhThuRecord => ({
  ...newLinhThu(),
  pets: [{ id: "ly", exp: 0 }],
  active: "ly",
});

describe("linh thú", () => {
  it("ấp một quả mỗi lúc, chưa tới giờ không đón được, con đầu tự đi theo", () => {
    const a = linhThuHatch(newLinhThu(), "tho", TABLE, T0)!;
    expect(a.itemId).toBe("trung_tho");
    expect(linhThuHatch(a.rec, "ly", TABLE, T0)).toBeNull();
    expect(linhThuClaim(a.rec, TABLE, T0 + 2 * HOUR - 1)).toBeNull();
    const b = linhThuClaim(a.rec, TABLE, T0 + 2 * HOUR)!;
    expect(b).toMatchObject({ pets: [{ id: "tho", exp: 0 }], active: "tho", egg: null });
    expect(linhThuHatch(b, "tho", TABLE, T0)).toBeNull();
    expect(linhThuHatch(b, "constructor", TABLE, T0)).toBeNull();
  });

  it("cho ăn có trần ngày, sang ngày mới được tiếp, cấp tối đa thì thôi", () => {
    let rec = owned();
    for (let i = 0; i < LINH_THU_FEED_DAY_CAP; i++) rec = linhThuFeed(rec, "ly", TABLE, T0)!.rec;
    expect(linhThuFeed(rec, "ly", TABLE, T0)).toBeNull();
    expect(linhThuFeed(rec, "ly", TABLE, T0 + 48 * HOUR)!.rec.fed).toBe(1);
    const max = { ...owned(), pets: [{ id: "ly", exp: LINH_THU_LEVEL_EXP[2] }] };
    expect(linhThuFeed(max, "ly", TABLE, T0)).toBeNull();
    expect(linhThuFeed(owned(), "tho", TABLE, T0)).toBeNull();
    expect(LINH_THU_LEVEL_EXP.map(linhThuLevel)).toEqual([1, 2, 3]);
  });

  it("tác dụng theo con đang đi theo và cấp", () => {
    expect(linhThuEffect(owned(), TABLE)).toMatchObject({ pct: LINH_THU_PCT_MAX / 3, pickupPx: 0 });
    const tho = { ...newLinhThu(), pets: [{ id: "tho", exp: 6 }], active: "tho" };
    expect(linhThuEffect(tho, TABLE)).toMatchObject({ pct: 0, pickupPx: 2 * LINH_THU_PICKUP_PX });
    expect(linhThuEffect(linhThuFollow(tho, null)!, TABLE)).toBeNull();
    expect(linhThuFollow(tho, "ly")).toBeNull();
  });

  it("làm sạch hồ sơ: loài lạ, trùng, số quá khung, trứng tương lai", () => {
    const rec = sanitizeLinhThu(
      {
        pets: [null, { id: "la" }, { id: "ly", exp: 999 }, { id: "ly", exp: 1 }],
        active: "tho",
        egg: { id: "tho", startedAt: T0 + HOUR },
        fed: 99,
        day: 5,
      },
      TABLE,
      T0,
    )!;
    expect(rec.pets).toEqual([{ id: "ly", exp: LINH_THU_LEVEL_EXP[2] }]);
    expect(rec.active).toBeNull();
    expect(rec.egg).toEqual({ id: "tho", startedAt: T0 });
    expect(rec.fed).toBe(LINH_THU_FEED_DAY_CAP);
    expect(rec.day).toBe("");
    expect(sanitizeLinhThu([], TABLE, T0)).toBeUndefined();
    expect(
      sanitizeLinhThu({ egg: { id: "ly", startedAt: 0 }, pets: rec.pets }, TABLE, T0)!.egg,
    ).toBeNull();
  });

  it("bảng hỏng bị bắt, ý định lạ bị bỏ, view có giờ nở", () => {
    const items = ["trung_tho", "trung_ly", "co", "moi"];
    expect(linhThuViolations(TABLE, items)).toEqual([]);
    const bad = [
      { ...TABLE[0]!, hatchHours: 0, perk: "danh" as never },
      { ...TABLE[0]!, feedItemId: "trung_tho", desc: " " },
    ];
    expect(linhThuViolations(bad, items)).toHaveLength(6);
    expect(linhThuViolations(TABLE, [])).toHaveLength(4);
    expect(parseLinhThuRequest({ op: "follow", id: null })).toEqual({ op: "follow", id: null });
    expect(parseLinhThuRequest({ op: "feed", id: null })).toBeNull();
    expect(parseLinhThuRequest({ op: "ban", id: "ly" })).toBeNull();
    const egg = linhThuHatch(owned(), "tho", TABLE, T0)!.rec;
    expect(linhThuView(egg, TABLE, T0).egg).toEqual({ id: "tho", hatchAt: T0 + 2 * HOUR });
  });
});
