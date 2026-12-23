// Ngoại hình khác nhau cho người giả `?crowd=N&looks=many` (đo ngoại hình theo lớp).
import { describe, expect, it } from "vitest";
import {
  GENDERS,
  ITEM_BY_ID,
  LOOK_PALETTE_MAX,
  decodeLook,
  displayLook,
  encodeLook,
  genderOfCode,
} from "@tien-gioi/shared";
import {
  AVATAR_ART_L0,
  artCode,
  avatarLookKey,
  outfitByBac,
  robeBacOf,
  robeDefaults,
} from "./gfx/avatar/look-assets";
import {
  MOCK_BOOTS_CODES,
  MOCK_FACE_CODES,
  MOCK_HAIR_CODES,
  MOCK_LOOK_COUNT,
  MOCK_ROBE_IDS,
  mockLookOf,
  mockLooksManyOn,
} from "./mock-looks";

describe("mockLooksManyOn", () => {
  it.each([
    ["?crowd=50&looks=many", true],
    ["?looks=1", true],
    ["?looks=many&crowd=50", true],
    ["?crowd=50", false],
    ["?looks=", false],
    ["?looks=0", false],
    ["?looks=off", false],
    ["", false],
  ])("%s -> %s", (q, want) => expect(mockLooksManyOn(q)).toBe(want));
});

describe("mockLookOf", () => {
  it("100 chỉ số đầu cho 100 ngoại hình KHÁC NHAU (chuỗi công khai và khoá ngoại hình theo lớp), mọi cái đều hợp lệ (displayLook không đổi nó)", () => {
    const strings = new Set<string>();
    const keys = new Set<string>();
    for (let i = 0; i < 100; i++) {
      const m = mockLookOf(i);
      const gender = genderOfCode(m.gender);
      const decoded = decodeLook(m.look, gender);
      expect(encodeLook(displayLook(m.look, gender)), `i=${i}`).toBe(encodeLook(decoded));
      strings.add(`${m.gender}:${m.look}`);
      keys.add(
        avatarLookKey(
          {
            gender,
            look: displayLook(m.look, gender),
            defaults: robeDefaults(m.robe),
            bac: robeBacOf(m.robe),
          },
          AVATAR_ART_L0,
        ),
      );
    }
    expect(strings.size).toBe(100);
    expect(keys.size).toBe(100);
  });

  it("TOÀN DẢI `MOCK_LOOK_COUNT` chỉ số cho ngần ấy ngoại hình khác nhau (không ô màu nào bị bỏ quên)", () => {
    const all = new Set<string>();
    for (let i = 0; i < MOCK_LOOK_COUNT; i++) {
      const m = mockLookOf(i);
      all.add(`${m.gender}:${m.look}`);
    }
    expect(all.size).toBe(MOCK_LOOK_COUNT);
  });

  it("giới tính xen kẽ nam / nữ theo chỉ số, mã giới nằm trong bảng giới tính", () => {
    expect([0, 1, 2, 3].map((i) => mockLookOf(i).gender)).toEqual([0, 1, 0, 1]);
    for (let i = 0; i < 20; i++) expect(GENDERS[mockLookOf(i).gender]).toBeDefined();
  });

  it("chỉ số âm / lẻ / vượt dải không ném lỗi: về chỉ số hợp lệ; cùng chỉ số cho cùng ngoại hình (tất định)", () => {
    expect(mockLookOf(-5)).toEqual(mockLookOf(0));
    expect(mockLookOf(2.9)).toEqual(mockLookOf(2));
    expect(mockLookOf(MOCK_LOOK_COUNT + 7)).toEqual(mockLookOf(7));
    expect(mockLookOf(41)).toEqual(mockLookOf(41));
  });

  it("dải đủ rộng cho 100 người (đa số bảng màu, không chỉ đổi một ô)", () => {
    expect(MOCK_LOOK_COUNT).toBeGreaterThanOrEqual(100);
    const hair = new Set<number>();
    const dyeA = new Set<number>();
    for (let i = 0; i < 100; i++) {
      const l = decodeLook(mockLookOf(i).look, genderOfCode(mockLookOf(i).gender));
      hair.add(l.hairColor);
      dyeA.add(l.dyeA);
    }
    expect(hair.size).toBe(LOOK_PALETTE_MAX.hairColor + 1); // mọi màu tóc đều xuất hiện
    expect(dyeA.size).toBeGreaterThanOrEqual(4); // và nhuộm A đổi qua nhiều giá trị chứ không đứng yên
  });

  it("xoay đủ tóc 1..8, mặt 1..6, hài [0->1, 3] và 6 bậc pháp bào trong 50 bot đầu (khớp AVATAR_ART_L0 sau #2550/#2553/#2568), cả hai giới đều phủ đủ mã", () => {
    expect([...MOCK_HAIR_CODES]).toEqual([...AVATAR_ART_L0.hair]);
    expect([...MOCK_FACE_CODES]).toEqual([...AVATAR_ART_L0.face]);
    expect(MOCK_BOOTS_CODES.map((c) => artCode(c, AVATAR_ART_L0.boots))).toEqual([
      ...AVATAR_ART_L0.boots,
    ]);
    for (const id of MOCK_ROBE_IDS) {
      if (id === "") continue;
      expect(ITEM_BY_ID[id]?.equip?.slot, id).toBe("robe");
    }
    expect(MOCK_ROBE_IDS.map((id) => outfitByBac(AVATAR_ART_L0, robeBacOf(id))).sort()).toEqual(
      [...AVATAR_ART_L0.outfits].sort(),
    );
    const hairsByGender = [new Set<number>(), new Set<number>()];
    const facesByGender = [new Set<number>(), new Set<number>()];
    const bootsByGender = [new Set<number>(), new Set<number>()];
    const outfitsByGender = [new Set<string>(), new Set<string>()];
    for (let i = 0; i < 50; i++) {
      const m = mockLookOf(i);
      const l = decodeLook(m.look, genderOfCode(m.gender));
      hairsByGender[m.gender]!.add(l.hair);
      facesByGender[m.gender]!.add(l.face);
      bootsByGender[m.gender]!.add(artCode(l.boots, AVATAR_ART_L0.boots));
      outfitsByGender[m.gender]!.add(outfitByBac(AVATAR_ART_L0, robeBacOf(m.robe)));
    }
    for (const g of [0, 1] as const) {
      expect([...hairsByGender[g]!].sort((a, b) => a - b)).toEqual([...AVATAR_ART_L0.hair]);
      expect([...facesByGender[g]!].sort((a, b) => a - b)).toEqual([...AVATAR_ART_L0.face]);
      expect([...bootsByGender[g]!].sort((a, b) => a - b)).toEqual([...AVATAR_ART_L0.boots]);
      expect([...outfitsByGender[g]!].sort()).toEqual([...AVATAR_ART_L0.outfits].sort());
    }
  });
});
