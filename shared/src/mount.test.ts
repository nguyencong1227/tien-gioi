// Ô vật ngự (mục 147, 148; `docs/THIET_KE_NGU_KIEM.md` mục 10.1).
import { describe, expect, it } from "vitest";
import {
  COSMETICS,
  FLY_MIN_REALM,
  cosmeticViolations,
  decodeLook,
  defaultLook,
  encodeLook,
  mountOf,
  sanitizeLook,
  type CosmeticDef,
} from "./index";

const vat = (over: Partial<CosmeticDef> = {}): CosmeticDef => ({
  id: "ngu_ho_lo",
  slot: "mount",
  code: 1,
  name: "Hồ lô",
  desc: "Hồ lô để đứng mà bay.",
  for: "chung",
  source: { kind: "achievement", id: "dan_10" },
  ride: { pose: "dung" },
  ...over,
});
const GIAO = vat({
  id: "ngu_giao_long",
  code: 2,
  ride: { pose: "cuoi", minRealm: FLY_MIN_REALM + 1 },
});
const TABLE = [...COSMETICS, vat(), GIAO];
const errsOf = (d: CosmeticDef) => cosmeticViolations([...COSMETICS, d]).join("\n");

describe("mountOf", () => {
  it("mã 0 và mã lạ là phi kiếm", () => {
    expect(mountOf({ mount: 0 }, 9, TABLE)).toBeNull();
    expect(mountOf({ mount: 99 }, 9, TABLE)).toBeNull();
  });

  it("vật đang chọn được vẽ, kể cả khi đã ngừng phát (retired)", () => {
    expect(mountOf({ mount: 1 }, FLY_MIN_REALM, TABLE)?.id).toBe("ngu_ho_lo");
    const cu = [...COSMETICS, vat({ retired: true })];
    expect(mountOf({ mount: 1 }, FLY_MIN_REALM, cu)?.id).toBe("ngu_ho_lo");
  });

  it("chưa đủ minRealm thì về phi kiếm, đủ thì vẽ", () => {
    expect(mountOf({ mount: 2 }, FLY_MIN_REALM, TABLE)).toBeNull();
    expect(mountOf({ mount: 2 }, FLY_MIN_REALM + 1, TABLE)?.id).toBe("ngu_giao_long");
  });
});

describe("ô mount trong ngoại hình", () => {
  it("nằm cuối chuỗi: chuỗi 14 ô của bản cũ đọc ra phi kiếm, khứ hồi giữ mã", () => {
    const l = { ...defaultLook(), mount: 2 };
    const s = encodeLook(l);
    expect(decodeLook(s).mount).toBe(2);
    expect(decodeLook(s.split(".").slice(0, 14).join(".")).mount).toBe(0);
  });

  it("tủ đồ chỉ nhận vật đã sở hữu; tiệm tóc và lúc tạo không nhận", () => {
    const prev = defaultLook();
    const doi = (mode: "create" | "salon" | "wear", owned: string[]) =>
      sanitizeLook({ mount: 1 }, { gender: "nam", owned: new Set(owned), prev, mode, table: TABLE })
        .mount;
    expect(doi("wear", ["ngu_ho_lo"])).toBe(1);
    expect(doi("wear", [])).toBe(0);
    expect(doi("salon", ["ngu_ho_lo"])).toBe(0);
    expect(doi("create", ["ngu_ho_lo"])).toBe(0);
  });
});

describe("cosmeticViolations với ride", () => {
  it("vật hợp lệ thì sạch", () => {
    expect(cosmeticViolations(TABLE)).toEqual([]);
  });

  it("ô mount thiếu ride, ô khác có ride, dáng lạ đều đỏ", () => {
    expect(errsOf(vat({ ride: undefined }))).toContain("thiếu ride");
    expect(errsOf(vat({ slot: "hat", code: 900 }))).toContain("chỉ dùng cho ô mount");
    expect(errsOf(vat({ ride: { pose: "nam" as "dung" } }))).toContain("ride.pose lạ");
  });

  it("minRealm phải cao hơn ngưỡng bay và trong bảng cảnh giới", () => {
    for (const minRealm of [FLY_MIN_REALM, 99, 5.5])
      expect(errsOf(vat({ ride: { pose: "dung", minRealm } }))).toContain("ride.minRealm");
  });
});
