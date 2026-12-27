// Ngoại hình khác nhau cho người giả `?crowd=N&looks=many` (đo ngoại hình theo lớp).
import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import {
  COSMETICS,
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
  layerFilesOf,
  outfitByBac,
  robeBacOf,
  robeDefaults,
} from "./gfx/avatar/look-assets";
import {
  MOCK_ACCESSORY_CODES,
  MOCK_BOOTS_CODES,
  MOCK_CLOAK_CODES,
  codesOf,
  MOCK_FACE_CODES,
  MOCK_HAIR_CODES,
  MOCK_HAT_CODES,
  MOCK_LOOK_COUNT,
  MOCK_OUTFIT_CODES,
  MOCK_ROBE_IDS,
  MOCK_WEAPON_IDS,
  MOCK_WEAPON_SKIN_CODES,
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
            weapon: m.weapon,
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

  it("xoay đủ tóc, mặt, hài, 6 bậc pháp bào + mọi y phục, áo choàng ngoại trang đúng giới, kiếm mẫu + 12 kiếm trang bị + mọi kiếm ngoại trang (phủ trọn 100% PNG trong gói) ngay trong vòng xoay đầu tiên", () => {
    // mọi ô: gói có thể đi TRƯỚC bảng ngoại trang; tờ của mã chưa có món thì không ai mặc được nên không đòi phủ
    const noItem = new Set<string>();
    for (const [slot, mock, art, files] of [
      [
        "hair",
        MOCK_HAIR_CODES,
        AVATAR_ART_L0.hair,
        (c: number) => [`hair-${c}-back.png`, `hair-${c}-front.png`],
      ],
      ["face", MOCK_FACE_CODES, AVATAR_ART_L0.face, (c: number) => [`face-${c}.png`]],
      [
        "boots",
        MOCK_BOOTS_CODES,
        AVATAR_ART_L0.boots.filter((c) => c > 1), // 1 = hài mẫu
        (c: number) => [`boots-${c}-nam.png`, `boots-${c}-nu.png`],
      ],
      [
        "outfit",
        MOCK_OUTFIT_CODES,
        AVATAR_ART_L0.outfitCodes,
        (c: number) => [`outfit-${c}-nam.png`, `outfit-${c}-nu.png`],
      ],
      [
        "cloak",
        MOCK_CLOAK_CODES,
        AVATAR_ART_L0.cloak,
        (c: number) => [`cloak-${c}-nam.png`, `cloak-${c}-nu.png`],
      ],
      [
        "weaponSkin",
        MOCK_WEAPON_SKIN_CODES,
        AVATAR_ART_L0.weapon.filter((c) => c > 1), // 1 = kiếm mẫu
        (c: number) => [`weapon-${c}.png`],
      ],
      ["hat", MOCK_HAT_CODES, AVATAR_ART_L0.hat, (c: number) => [`hat-${c}.png`]],
      [
        "accessory",
        MOCK_ACCESSORY_CODES,
        AVATAR_ART_L0.accessory,
        (c: number) => [`accessory-${c}-nam.png`, `accessory-${c}-nu.png`],
      ],
    ] as const) {
      const items = COSMETICS.filter((c) => c.slot === slot)
        .map((c) => c.code)
        .sort((a, b) => a - b);
      expect(mock, slot).toEqual(slot === "hair" || slot === "face" ? items : [0, ...items]);
      for (const c of items) expect(art ?? [], `${slot} ${c} có hình`).toContain(c);
      for (const c of (art ?? []).filter((x) => !items.includes(x)))
        for (const f of files(c)) noItem.add(f);
      // món của riêng một giới: tờ thân của giới kia không ai mặc (tóc, mặt, kiếm, mũ dùng chung một tờ)
      for (const c of COSMETICS.filter((x) => x.slot === slot && x.for !== "chung"))
        for (const f of files(c.code))
          if (f.endsWith(c.for === "nu" ? "-nam.png" : "-nu.png")) noItem.add(f);
    }
    expect(MOCK_WEAPON_IDS.filter((id) => id !== "")).toEqual([
      ...(AVATAR_ART_L0.weaponItems ?? []),
    ]);
    for (const id of MOCK_ROBE_IDS) {
      if (id === "") continue;
      expect(ITEM_BY_ID[id]?.equip?.slot, id).toBe("robe");
    }
    for (const id of MOCK_WEAPON_IDS) {
      if (id === "") continue;
      expect(ITEM_BY_ID[id]?.equip?.slot, id).toBe("weapon");
    }
    expect(MOCK_ROBE_IDS.map((id) => outfitByBac(AVATAR_ART_L0, robeBacOf(id))).sort()).toEqual(
      [...AVATAR_ART_L0.outfits].sort(),
    );
    const hairsByGender = [new Set<number>(), new Set<number>()];
    const facesByGender = [new Set<number>(), new Set<number>()];
    const bootsByGender = [new Set<number>(), new Set<number>()];
    const outfitsByGender = [new Set<string>(), new Set<string>()];
    const cloaksByGender = [new Set<number>(), new Set<number>()];
    // Chu kỳ xoay của mỗi ô theo giới = số mã của ô (rồi `k % chu_ky`); y phục / kiếm có thêm offset pháp bào /
    // vũ khí (`MOCK_ROBE_IDS` / `MOCK_WEAPON_IDS`). Tự tính để khỏi ghi cứng con số — thêm mã ô nào cũng đủ phủ.
    const periodOfGioi = (gc: 0 | 1): number => {
      const gioi = genderOfCode(gc);
      return Math.max(
        codesOf("hair", gioi).length,
        codesOf("face", gioi).length,
        MOCK_ROBE_IDS.length + codesOf("outfit", gioi).length,
        1 + codesOf("cloak", gioi).length,
        1 + codesOf("hat", gioi).length,
        1 + codesOf("accessory", gioi).length,
        MOCK_WEAPON_IDS.length + codesOf("weaponSkin", gioi).length,
      );
    };
    // Đủ bot để vòng xoay đầu tiên chạm đủ mọi tờ lớp: số bot = 2 × (chu kỳ lớn nhất của mọi ô theo giới).
    // Hai giới xen kẽ nên cần >= 2 × chu kỳ lớn nhất để mọi mã mọi giới đều có bot chạm; ít hơn thì mã cuối không ai gặp.
    const BOT_COVER = 2 * Math.max(periodOfGioi(0), periodOfGioi(1));
    const touchedFiles = new Set<string>();
    for (let i = 0; i < BOT_COVER; i++) {
      const m = mockLookOf(i);
      const gender = genderOfCode(m.gender);
      const l = decodeLook(m.look, gender);
      hairsByGender[m.gender]!.add(l.hair);
      facesByGender[m.gender]!.add(l.face);
      bootsByGender[m.gender]!.add(artCode(l.boots, AVATAR_ART_L0.boots));
      if (l.outfit === 0)
        outfitsByGender[m.gender]!.add(outfitByBac(AVATAR_ART_L0, robeBacOf(m.robe)));
      else outfitsByGender[m.gender]!.add(String(l.outfit));
      if (l.cloak > 0) cloaksByGender[m.gender]!.add(l.cloak);
      const files = layerFilesOf(
        {
          gender,
          look: displayLook(m.look, gender),
          defaults: robeDefaults(m.robe),
          bac: robeBacOf(m.robe),
          weapon: m.weapon,
        },
        AVATAR_ART_L0,
      );
      for (const f of Object.values(files)) {
        if (f) touchedFiles.add(f);
      }
    }
    for (const g of [0, 1] as const) {
      const gioi = genderOfCode(g);
      const wantOutfits = [...AVATAR_ART_L0.outfits, ...codesOf("outfit", gioi).map(String)].sort();
      expect([...hairsByGender[g]!].sort((a, b) => a - b)).toEqual(codesOf("hair", gioi));
      expect([...facesByGender[g]!].sort((a, b) => a - b)).toEqual(codesOf("face", gioi));
      expect([...bootsByGender[g]!].sort((a, b) => a - b)).toEqual([1, ...codesOf("boots", gioi)]);
      expect([...outfitsByGender[g]!].sort()).toEqual(wantOutfits);
      expect([...cloaksByGender[g]!].sort((a, b) => a - b)).toEqual(codesOf("cloak", gioi));
    }
    // So thẳng với toàn bộ PNG thật trong gói (`client/public/assets/avatar/40x52/`): 50 bot đầu phải chạm đủ 100% tờ lớp (ép áp lực LRU > 24 MB)
    const packDir = path.resolve(
      import.meta.dirname,
      "../public/assets/avatar",
      AVATAR_ART_L0.size,
    );
    const packPngs = fs
      .readdirSync(packDir)
      .filter((f) => f.endsWith(".png") && !noItem.has(f))
      // áo theo tên món (#2378) bật dần theo tick: `dong-goi-ao.test.ts` canh, bot ở đây phủ bộ theo bậc
      .filter((f) => !(AVATAR_ART_L0.outfitItems ?? []).some((id) => f.startsWith(`outfit-${id}-`)))
      .sort();
    expect([...touchedFiles].sort()).toEqual(packPngs);
  });
});
