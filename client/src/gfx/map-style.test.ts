// Khoá kiểu thị giác của đấu trường chặn đường (#1136): `styleKeyOf` cho `arena_<id>` mượn kiểu của vùng gốc (`MapDef.arenaFor`).
// Dòng nối vào `WorldScene.styleId()` giữ bằng `client/scripts/check-ambush.mjs` (Chrome thật); ở đây giữ phần thuần.
import { describe, expect, it } from "vitest";
import { ARENA_MAPS, MAPS } from "@tien-gioi/shared";
import {
  DEFAULT_MAP_STYLE,
  MAP_STYLES,
  hasOwnStyle,
  styleIdFor,
  styleKeyOf,
  styleOf,
  validateStyle,
} from "./map-style";

describe("styleKeyOf: đấu trường mượn kiểu của vùng gốc (#1136)", () => {
  it("mỗi đấu trường trong ARENA_MAPS dùng đúng kiểu RIÊNG của bản đồ gốc (cùng đối tượng, không phải kiểu mặc định)", () => {
    expect(ARENA_MAPS.length).toBe(MAPS.length);
    for (const a of ARENA_MAPS) {
      expect(a.arenaFor, `${a.id} thiếu arenaFor`).toBeDefined();
      expect(hasOwnStyle(a.arenaFor!), `bản đồ gốc ${a.arenaFor} thiếu kiểu riêng`).toBe(true);
      expect(styleKeyOf(a), a.id).toBe(a.arenaFor);
      expect(styleOf(styleKeyOf(a)), a.id).toBe(MAP_STYLES[a.arenaFor!]);
      expect(styleOf(styleKeyOf(a)), `${a.id} rơi về kiểu mặc định`).not.toBe(DEFAULT_MAP_STYLE);
      expect(validateStyle(styleOf(styleKeyOf(a))), a.id).toEqual([]);
    }
  });

  it("Hàn Vân vào đấu trường vẫn trắng tuyết (màu phủ nền + tuyết rơi); Thiên Môn Hạ vẫn có ánh phát sáng; Triều Khư vẫn có sương mù", () => {
    const of = (region: string) =>
      styleOf(styleKeyOf(ARENA_MAPS.find((a) => a.arenaFor === region)!));
    expect(of("han_van").tileTint).toBeDefined();
    expect(of("han_van").weather.kind).toBe("snow");
    expect(of("thien_mon_ha").weather.kind).toBe("glow");
    expect(of("trieu_khu").weather.kind).toBe("mist");
    expect(of("trieu_khu").fog).toEqual(MAP_STYLES.trieu_khu.fog);
    // và KHÁC kiểu mặc định ở chính chỗ đó (kiểu mặc định không tint, không thời tiết)
    expect(DEFAULT_MAP_STYLE.tileTint).toBeUndefined();
    expect(DEFAULT_MAP_STYLE.weather.kind).toBe("none");
  });

  it("bản đồ thường và bí cảnh giữ khoá của chính mình (không có arenaFor)", () => {
    for (const m of MAPS) expect(styleKeyOf(m), m.id).toBe(m.id);
    expect(styleKeyOf({ id: "bi_canh_linh_hu" })).toBe("bi_canh_linh_hu");
  });

  it("arenaFor lạ / độc hại không đổi khoá (giữ id của chính nó, rơi về kiểu mặc định như mọi id lạ)", () => {
    for (const bad of ["constructor", "__proto__", "toString", "khong_co", ""]) {
      expect(styleKeyOf({ id: "arena_x", arenaFor: bad }), bad).toBe("arena_x");
    }
    expect(styleOf(styleKeyOf({ id: "arena_x", arenaFor: "constructor" }))).toBe(DEFAULT_MAP_STYLE);
  });

  it("xem trước `?debug&style=<id>` vẫn thắng khoá mượn; thiếu ?debug thì không ai đổi được diện mạo", () => {
    const a = ARENA_MAPS.find((x) => x.arenaFor === "han_van")!;
    const key = styleKeyOf(a);
    expect(styleIdFor(key, "?debug=1&style=kiem_trach")).toBe("kiem_trach");
    expect(styleIdFor(key, "?style=kiem_trach")).toBe("han_van");
    expect(styleIdFor(key, "")).toBe("han_van");
  });
});
