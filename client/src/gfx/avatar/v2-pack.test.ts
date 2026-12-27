// Chọn gói hình bản 1 / bản 2 theo từng ngoại hình (#2987): đọc `manifest.json` của gói v2 và điều kiện "đủ tờ ở v2".
import { describe, expect, it } from "vitest";
import { defaultLook, type Look } from "@tien-gioi/shared";
import { AVATAR_ART_L0, layerFilesOf, robeDefaults, type AvatarLookSpec } from "./look-assets";
import {
  AVATAR_V2_BASE_URL,
  eligibleForV2,
  isV2Key,
  parseV2Manifest,
  stripV2Key,
  v2States,
  V2_KEY_PREFIX,
} from "./v2-pack";

/** Đúng dạng `manifest.json` của gói v2 lô 1 + 2 (#3074: 95 tờ, nhóm `co_ban` + `chieu`; bảng kê chuỗi, mã ĐỦ tờ cho hai giới). */
const RAW = {
  phien_ban: 2,
  nhom: ["co_ban", "chieu"],
  mon: {
    accessory: ["1", "2", "3", "4", "5", "6"],
    body: ["nam", "nu"],
    boots: ["1"],
    cloak: ["2", "3", "4"],
    face: ["1", "2", "3", "4", "5", "6"],
    hair: ["1", "2", "3", "4", "5", "6", "7", "8"],
    hat: ["1", "2", "3", "4"],
    outfit: ["dao_bao", "kim_van", "phap_y", "tien_bao", "vai_tho", "vu_y"],
    weapon: ["1"],
  },
};
const parsed = () => parseV2Manifest(RAW, AVATAR_ART_L0)!;
const spec = (over: Partial<Look> = {}, extra: Partial<AvatarLookSpec> = {}): AvatarLookSpec => ({
  gender: "nam",
  look: { ...defaultLook("nam"), hair: 1, face: 1, ...over },
  defaults: robeDefaults(""),
  bac: 0,
  robe: "",
  weapon: "",
  ...extra,
});

describe("parseV2Manifest: đọc bảng kê gói v2 (dữ liệu từ mạng không tin)", () => {
  it("bảng kê thật: dựng đủ `AvatarArtManifest` (mã số hoá, y phục theo id, cùng cỡ khung bản 1), nhóm có trong gói", () => {
    const p = parsed();
    expect(p.manifest.size).toBe(AVATAR_ART_L0.size);
    expect(p.manifest.hair).toEqual([1, 2, 3, 4, 5, 6, 7, 8]);
    expect(p.manifest.face).toEqual([1, 2, 3, 4, 5, 6]);
    expect(p.manifest.boots).toEqual([1]);
    expect(p.manifest.weapon).toEqual([1]);
    expect(p.manifest.hat).toEqual([1, 2, 3, 4]);
    expect(p.manifest.accessory).toEqual([1, 2, 3, 4, 5, 6]);
    expect(p.manifest.cloak).toEqual([2, 3, 4]);
    // y phục theo bậc giữ thứ tự của bản 1 (mục đầu = bộ mẫu `dao_bao`), không theo thứ tự chữ cái của bảng kê
    expect(p.manifest.outfits).toEqual(AVATAR_ART_L0.outfits);
    // gói v2 chưa có y phục ngoại trang / pháp bào theo tên / vũ khí theo món: để trống để các ngoại hình đó tự ở lại bản 1
    expect(p.manifest.outfitCodes).toBeUndefined();
    expect(p.manifest.outfitItems).toBeUndefined();
    expect(p.manifest.weaponItems).toBeUndefined();
    expect([...p.groups]).toEqual(["co_ban", "chieu"]);
  });

  it("từ chối bảng kê sai: không phải đối tượng, sai bản, thiếu nhóm gốc, thiếu thân một giới, thiếu lớp tối thiểu", () => {
    const bad: unknown[] = [
      null,
      undefined,
      "x",
      [],
      42,
      { ...RAW, phien_ban: 1 },
      { ...RAW, phien_ban: "2" },
      { ...RAW, nhom: ["chieu"] },
      { ...RAW, nhom: "co_ban" },
      { ...RAW, mon: null },
      { ...RAW, nhom: ["co_ban", ...Array(9).fill("g")] }, // quá nhiều nhóm
      { ...RAW, mon: { ...RAW.mon, body: ["nam"] } },
      { ...RAW, mon: { ...RAW.mon, hair: [] } },
      { ...RAW, mon: { ...RAW.mon, face: "1" } },
      { ...RAW, mon: { ...RAW.mon, boots: [] } },
      { ...RAW, mon: { ...RAW.mon, weapon: undefined } },
      { ...RAW, mon: { ...RAW.mon, outfit: [] } },
    ];
    for (const b of bad) expect(parseV2Manifest(b, AVATAR_ART_L0), JSON.stringify(b)).toBeNull();
  });

  it("lọc từng mục rác thay vì ném: mã âm / thập phân / chuỗi lạ / trùng bị bỏ, id y phục sai dạng bị bỏ, lớp tuỳ chọn vắng thì rỗng", () => {
    const p = parseV2Manifest(
      {
        ...RAW,
        mon: {
          ...RAW.mon,
          hair: ["1", 2, "-3", -3, "4.5", 4.5, "x", "2", {}, null, "0012", 9999],
          outfit: ["dao_bao", "../etc", "Vai_Tho", 7, "dao_bao", "kim_van"],
          hat: undefined,
          cloak: "2",
        },
      },
      AVATAR_ART_L0,
    )!;
    expect(p.manifest.hair).toEqual([1, 2, 12, 9999]);
    expect(p.manifest.outfits).toEqual(["dao_bao", "kim_van"]);
    expect(p.manifest.hat).toEqual([]);
    expect(p.manifest.cloak).toEqual([]);
  });
});

describe("eligibleForV2: ngoại hình dùng v2 CHỈ KHI mọi tờ lớp có trong v2", () => {
  const v2 = () => parsed().manifest;

  it("bộ mặc định (tóc 1, mặt 1, không mặc áo bào, kiếm mẫu) đủ tờ; mọi tóc 1-8, mặt 1-6, mũ 1-4, phụ kiện 1-6, áo choàng 2-4 đủ tờ", () => {
    expect(eligibleForV2(spec(), AVATAR_ART_L0, v2())).toBe(true);
    for (let h = 1; h <= 8; h++)
      expect(eligibleForV2(spec({ hair: h }), AVATAR_ART_L0, v2()), `tóc ${h}`).toBe(true);
    for (let f = 1; f <= 6; f++)
      expect(eligibleForV2(spec({ face: f }), AVATAR_ART_L0, v2()), `mặt ${f}`).toBe(true);
  });

  it("mã CHƯA có ở v2 thì lệch bản 1 -> ở lại bản 1: tóc 9+, mặt 7+, hài 3, kiếm ngoại trang, y phục ngoại trang, mũ 5+, phụ kiện 7+", () => {
    const no = (over: Partial<Look>, why: string) =>
      expect(eligibleForV2(spec(over), AVATAR_ART_L0, v2()), why).toBe(false);
    no({ hair: 9 }, "tóc 9");
    no({ hair: 30 }, "tóc 30");
    no({ face: 7 }, "mặt 7");
    no({ boots: 3 }, "hài 3");
    no({ outfit: 5 }, "y phục ngoại trang 5");
    no({ hat: 5 }, "mũ 5");
    no({ accessory: 7 }, "phụ kiện 7");
    no({ weaponSkin: 4 }, "kiếm ngoại trang 4");
  });

  it("lớp có ở v2 thì đủ; vũ khí / pháp bào theo TÊN món chưa có ở v2 thì ở lại bản 1", () => {
    expect(eligibleForV2(spec({ hat: 2 }), AVATAR_ART_L0, v2())).toBe(true);
    expect(eligibleForV2(spec({ accessory: 3 }), AVATAR_ART_L0, v2())).toBe(true);
    expect(eligibleForV2(spec({ cloak: 3 }), AVATAR_ART_L0, v2())).toBe(true);
    // vũ khí trang bị có hình riêng ở bản 1 (`weaponItems`): v2 chưa có -> tên tệp kiếm lệch
    expect(
      eligibleForV2(spec({}, { weapon: AVATAR_ART_L0.weaponItems![0] }), AVATAR_ART_L0, v2()),
    ).toBe(false);
    // áo bào theo bậc: bậc 1 / 3 / 5 đều có bộ ở v2
    for (const bac of [0, 1, 2, 3, 4, 5])
      expect(eligibleForV2(spec({}, { bac }), AVATAR_ART_L0, v2()), `bậc ${bac}`).toBe(true);
  });

  it("nữ cũng đủ; tên tệp mà v2 chọn cho ngoại hình đủ tờ Y HỆT bản 1 (hai gói cùng tên tệp, khác thư mục)", () => {
    const s = { ...spec({ hair: 4, face: 3, hat: 1 }), gender: "nu" as const };
    expect(eligibleForV2(s, AVATAR_ART_L0, v2())).toBe(true);
    expect(layerFilesOf(s, v2())).toEqual(layerFilesOf(s, AVATAR_ART_L0));
  });

  it("gói v2 thiếu một mã thì CHÍNH mã đó đổi thành không đủ (bỏ tóc 8 khỏi bảng kê -> ngoại hình tóc 8 ở lại bản 1, các tóc khác vẫn đủ)", () => {
    const p = parseV2Manifest(
      { ...RAW, mon: { ...RAW.mon, hair: ["1", "2", "3", "4", "5", "6", "7"] } },
      AVATAR_ART_L0,
    )!;
    expect(eligibleForV2(spec({ hair: 8 }), AVATAR_ART_L0, p.manifest)).toBe(false);
    expect(eligibleForV2(spec({ hair: 7 }), AVATAR_ART_L0, p.manifest)).toBe(true);
  });
});

/** Dạng `manifest.json` của gói lô 3 (#3080): `outfit` và `weapon` TRỘN mã số (ngoại trang), id món (chữ) và, với `outfit`, id y phục theo bậc. */
const ITEM_ROBE = AVATAR_ART_L0.outfitItems![0]!;
const ITEM_SWORD = AVATAR_ART_L0.weaponItems![0]!;
const RAW3 = {
  ...RAW,
  mon: {
    ...RAW.mon,
    boots: ["1", "3"],
    outfit: ["3", "4", "12", ITEM_ROBE, ...RAW.mon.outfit],
    weapon: ["1", "4", "5", ITEM_SWORD],
  },
};

describe("parseV2Manifest với gói lô 3: `outfit` / `weapon` trộn số và chữ", () => {
  const p3 = () => parseV2Manifest(RAW3, AVATAR_ART_L0)!;

  it("tách đúng: số -> `outfitCodes` / `weapon`, id món -> `outfitItems` / `weaponItems`, id y phục theo bậc -> `outfits` (không lẫn pháp bào theo tên món vào bộ theo bậc)", () => {
    const m = p3().manifest;
    expect(m.outfitCodes).toEqual([3, 4, 12]);
    expect(m.outfitItems).toEqual([ITEM_ROBE]);
    expect(m.outfits).toEqual(AVATAR_ART_L0.outfits);
    expect(m.weapon).toEqual([1, 4, 5]);
    expect(m.weaponItems).toEqual([ITEM_SWORD]);
    expect(m.boots).toEqual([1, 3]);
  });

  it("nhờ đó ngoại hình mặc y phục ngoại trang / pháp bào theo tên món / kiếm trang bị / hài 3 đủ tờ ở lô 3 nhưng KHÔNG ở lô 1+2", () => {
    const v12 = parsed().manifest;
    const v3 = p3().manifest;
    const cases: [string, AvatarLookSpec][] = [
      ["y phục ngoại trang 4", spec({ outfit: 4 })],
      ["pháp bào theo tên món", spec({}, { robe: ITEM_ROBE, bac: 1 })],
      ["kiếm ngoại trang 5", spec({ weaponSkin: 5 })],
      ["kiếm trang bị theo tên món", spec({}, { weapon: ITEM_SWORD })],
      ["hài 3", spec({ boots: 3 })],
    ];
    for (const [why, sp] of cases) {
      expect(eligibleForV2(sp, AVATAR_ART_L0, v3), `lô 3: ${why}`).toBe(true);
      expect(eligibleForV2(sp, AVATAR_ART_L0, v12), `lô 1+2: ${why}`).toBe(false);
    }
    // mã chưa có ở lô 3 vẫn ở lại bản 1
    expect(eligibleForV2(spec({ outfit: 20 }), AVATAR_ART_L0, v3)).toBe(false);
    expect(eligibleForV2(spec({ weaponSkin: 9 }), AVATAR_ART_L0, v3)).toBe(false);
  });

  it("thiếu mọi mã kiếm dạng số (chỉ có id món) hoặc thiếu mọi id y phục theo bậc thì bảng kê không dựng nổi ngoại hình tối thiểu -> null", () => {
    expect(
      parseV2Manifest({ ...RAW3, mon: { ...RAW3.mon, weapon: [ITEM_SWORD] } }, AVATAR_ART_L0),
    ).toBeNull();
    expect(
      parseV2Manifest({ ...RAW3, mon: { ...RAW3.mon, outfit: ["3", ITEM_ROBE] } }, AVATAR_ART_L0),
    ).toBeNull();
  });
});

describe("khoá v2 và trạng thái dùng được", () => {
  it("khoá v2 có tiền tố riêng (khoá bản 1 và v2 của cùng hình sẽ trùng nếu không đánh dấu); tách / thêm tiền tố đối xứng", () => {
    expect(V2_KEY_PREFIX).toBe("v2:");
    expect(AVATAR_V2_BASE_URL).toBe("/assets/avatar-v2/");
    expect(isV2Key("v2:40x52|nam|x")).toBe(true);
    expect(isV2Key("40x52|nam|x")).toBe(false);
    expect(isV2Key("")).toBe(false);
    expect(stripV2Key("v2:40x52|nam|x")).toBe("40x52|nam|x");
    expect(stripV2Key("40x52|nam|x")).toBe("40x52|nam|x");
  });

  it("v2States: bảng neo khai nhóm `chieu_cao` mà gói không có thì trạng thái nhóm đó bị loại (để lùi về bậc thường), nhóm có trong gói và hoạt ảnh không nhóm giữ nguyên", () => {
    const anims = new Map<string, { group: string | null }>([
      ["idle", { group: "co_ban" }],
      ["slash", { group: "chieu" }],
      ["cast_thrust", { group: "chieu" }],
      ["cast_thrust_cao", { group: "chieu_cao" }],
      ["die", { group: null }],
    ]);
    expect([...v2States(anims, new Set(["co_ban", "chieu"]))].sort()).toEqual(
      ["cast_thrust", "die", "idle", "slash"].sort(),
    );
    expect(v2States(anims, new Set(["co_ban", "chieu", "chieu_cao"])).has("cast_thrust_cao")).toBe(
      true,
    );
    expect([...v2States(anims, new Set(["co_ban"]))].sort()).toEqual(["die", "idle"]);
  });
});
