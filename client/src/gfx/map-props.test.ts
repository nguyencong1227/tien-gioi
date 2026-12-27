import fs from "node:fs";
import { PROP_KINDS, type PropDef, type PropKindId } from "@tien-gioi/shared";
import { describe, expect, it } from "vitest";
import { hiddenMapArt } from "./hidden-map-art";
import {
  PROP_FLAT_DEPTH,
  planMapProps,
  propPackPaths,
  propSheetFromJson,
  propTextureKey,
} from "./map-props";
import { styleKeyOf } from "./map-style";
import { mapArtId, mapPackId } from "./packs";

const IDS = Object.keys(PROP_KINDS) as PropKindId[];
const KIND = IDS[0]!;
const anh = { width: 512, height: 512 };
/** Tờ giả: hình của mỗi loại nhỏ bằng nửa cỡ trong `PROP_KINDS`. */
const to = (them: Record<string, unknown> = {}) =>
  propSheetFromJson({
    kinds: Object.fromEntries(
      IDS.map((id) => [
        id,
        { frame: { x: 0, y: 0, w: PROP_KINDS[id].w / 2, h: PROP_KINDS[id].h / 2 }, ...them },
      ]),
    ),
  });
const vat = (kind: PropKindId, x = 300, y = 400): PropDef => ({ id: kind, kind, x, y });

describe("planMapProps", () => {
  it.each(IDS)("%s: hình phủ đúng khung của PROP_KINDS, neo giữa cạnh đáy, sâu theo y", (id) => {
    const [s, ...con] = planMapProps([vat(id)], to(), anh);
    expect(con).toEqual([]);
    expect([s!.rect.w * s!.scale, s!.rect.h * s!.scale]).toEqual([
      PROP_KINDS[id].w,
      PROP_KINDS[id].h,
    ]);
    expect([s!.x, s!.y, s!.originY, s!.depth, s!.standing]).toEqual([300, 400, 1, 400, true]);
  });

  it("vật nằm đất không bao giờ che người; nền trước vật treo từ điểm neo xuống, cùng tỉ lệ", () => {
    const [phang] = planMapProps([vat(KIND)], to({ flat: true }), anh);
    expect([phang!.depth, phang!.standing]).toEqual([PROP_FLAT_DEPTH, false]);
    const [nen, hinh] = planMapProps(
      [vat(KIND)],
      to({ ground: { x: 0, y: 100, w: 64, h: 48 } }),
      anh,
    );
    expect([nen!.y, nen!.originY, nen!.depth, nen!.standing]).toEqual([
      400,
      0,
      PROP_FLAT_DEPTH,
      false,
    ]);
    expect(nen!.scale).toBe(hinh!.scale);
    expect(nen!.name).not.toBe(hinh!.name);
  });

  it("vật cùng loại giống hệt nhau trừ vị trí và độ sâu", () => {
    const [a, b] = planMapProps([vat(KIND, 100, 200), vat(KIND, 900, 700)], to(), anh);
    expect({ ...a, x: 0, y: 0, depth: 0 }).toEqual({ ...b, x: 0, y: 0, depth: 0 });
  });

  it("loại thiếu hình hoặc khung ngoài ảnh thì bỏ qua", () => {
    expect(planMapProps([vat(KIND)], propSheetFromJson(null), anh)).toEqual([]);
    expect(planMapProps([vat(KIND)], to(), { width: 4, height: 4 })).toEqual([]);
  });
});

describe("propSheetFromJson", () => {
  it("tệp lạ: không ném lỗi, chỉ giữ loại đúng dạng", () => {
    for (const raw of [undefined, null, 1, "x", [], {}, { kinds: null }, { kinds: 3 }])
      expect(propSheetFromJson(raw).kinds.size).toBe(0);
    const f = { x: 0, y: 0, w: 8, h: 8 };
    for (const frame of [
      null,
      [],
      { ...f, w: 0 },
      { ...f, x: -1 },
      { ...f, h: 1.5 },
      { ...f, y: "0" },
    ])
      expect(propSheetFromJson({ kinds: { [KIND]: { frame } } }).kinds.size).toBe(0);
    const kinds = { la: { frame: f }, constructor: { frame: f }, [KIND]: { frame: f, ground: 5 } };
    expect([...propSheetFromJson({ kinds }).kinds]).toEqual([[KIND, { frame: f, flat: false }]]);
  });

  it("cảnh xếp sẵn: sai một dòng thì bỏ cả bộ", () => {
    const rects = [{ x: 0, y: 0, w: 8, h: 8 }];
    const dung = [0, 48, 96, 0xffffff, 1, 2, 2, 2];
    const doc = (dress: unknown) => propSheetFromJson({ kinds: {}, dress }).dress;
    expect(doc({ rects, at: [dung] })).toEqual({ rects, at: [dung] });
    const sua = (i: number, v: unknown) => dung.map((n, k) => (k === i ? v : n));
    for (const at of [
      [],
      null,
      [dung.slice(0, -1)],
      [dung, sua(0, 1)],
      [sua(1, NaN)],
      [sua(6, 99)],
    ])
      expect(doc({ rects, at })).toBeUndefined();
    expect(doc({ rects: [null], at: [dung] })).toBeUndefined();
    expect(doc(undefined)).toBeUndefined();
  });

  it("đường dẫn gói chỉ nhận id bản đồ thường", () => {
    expect(propPackPaths("han_van")).toEqual({
      json: "map-han_van/props.json",
      image: "map-han_van/props.png",
    });
    for (const id of ["../x", "", "A"]) expect(propPackPaths(id)).toBeNull();
    expect(propTextureKey("a")).not.toBe(propTextureKey("b"));
  });
});

describe("vùng ẩn mượn hình", () => {
  it("Hàn Mai Lư dùng gói, hình và kiểu của Hàn Vân; id khác giữ nguyên", () => {
    expect(mapArtId("han_mai_lu")).toBe("han_van");
    expect(mapPackId("han_mai_lu")).toBe("map:han_van");
    expect(styleKeyOf({ id: "han_mai_lu" })).toBe("han_van");
    for (const id of ["constructor", "__proto__", "lac_ha"]) {
      expect(hiddenMapArt(id)).toBeUndefined();
      expect(styleKeyOf({ id })).toBe(id);
    }
  });
});

describe("nối ở WorldScene", () => {
  const src = fs.readFileSync(new URL("../scenes/WorldScene.ts", import.meta.url), "utf8");
  const than = (ten: string) => {
    const i = src.indexOf(`  private ${ten}(`);
    return src.slice(i, src.indexOf("\n  }\n", i));
  };
  it("xin hình lúc dựng cảnh, lúc đổi bản đồ và khi gói về muộn", () => {
    expect(src.match(/this\.refreshMapVisual\(\);\s*this\.refreshMapProps\(\);/g)).toHaveLength(2);
    expect(src).toContain("if (id === propPackId(this.map.def.id)) this.refreshMapProps();");
  });
  it("rời bản đồ thì huỷ hình và bỏ lần tải dở; vật đứng vào bộ mờ che người", () => {
    expect(than("dropMapVisual")).toContain("this.dropMapProps();");
    expect(than("dropMapProps")).toMatch(/this\.propsSeq\+\+;[\s\S]*p\.im\.destroy\(\)/);
    expect(than("refreshMapProps")).toContain("this.buildOccluders();");
    expect(than("buildMapVisuals")).toMatch(
      /if \(!tiled && this\.propImages\.length > 0\) this\.buildOccluders\(\);/,
    );
    expect(than("buildOccluders")).toContain("if (p.standing) standing.push(p.im);");
  });
  it("không phụ thuộc cờ cảnh kiểu mới: vật chặn đường phải thấy được", () => {
    expect(than("refreshMapProps")).not.toContain("mapVisualEnabled");
  });
});
