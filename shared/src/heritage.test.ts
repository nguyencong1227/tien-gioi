// Sổ truyền thừa vùng ẩn theo linh hồn (#2663).
import { describe, expect, it } from "vitest";
import { HERITAGE_MAX, newSoul, sanitizeSoul, soulView } from "./reincarnation";

const load = (heritage: unknown) => sanitizeSoul({ ...newSoul("a", "t"), heritage })!;

describe("Soul.heritage", () => {
  it("file cũ / sổ rỗng / sai kiểu thì không có khoá", () => {
    expect("heritage" in newSoul("a", "t")).toBe(false);
    for (const bad of [undefined, null, "v", 5, {}, [], [1, "", null]])
      expect("heritage" in load(bad)).toBe(false);
  });

  it("giữ id (kể cả vùng máy chủ chưa biết), bỏ trùng / rác / quá dài, cắt trần", () => {
    expect(load(["v1", "v1", 3, "x".repeat(65), "v_la"]).heritage).toEqual(["v1", "v_la"]);
    const many = Array.from({ length: HERITAGE_MAX + 5 }, (_, i) => `v${i}`);
    expect(load(many).heritage).toHaveLength(HERITAGE_MAX);
  });

  it("không lộ cho client", () => {
    expect(JSON.stringify(soulView(load(["vung_bi_mat"])))).not.toContain("vung_bi_mat");
  });
});
