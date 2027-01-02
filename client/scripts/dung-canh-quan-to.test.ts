// Bảng khung tờ cảnh quan của Dev I (L4 của #2141) -> `scenery.json` mang KHUNG THẬT (`buildSceneryJson(id, parsed, sheet)`, `readSheet`, `sceneryJsonFor` / `run` đọc
// `docs/art/tu-lam/canh-quan/to-<id>.json`). Sheet mẫu dựng từ md mẫu (`fixtureSheet`); bảng THẬT (khi có trong repo) qua ĐÚNG `sanitizeScenery` + bộ rải thật.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { adoptTiledMaps, getMap } from "@tien-gioi/shared";
import { adoptTiledMapFiles } from "@tien-gioi/shared/src/map-files";
import { CLOSED_TILED_MAP_FILES } from "@tien-gioi/shared/src/map-files-closed";
import { sanitizeScenery } from "../src/gfx/scenery/scenery-data";
import { sceneryViolations } from "../src/gfx/scenery/scenery-check";
import { canhTrongGame } from "./canh-quan-sprite";
import { npcSpotsOf, placeScenery } from "../src/gfx/scenery/scenery-place";
import { DEFAULT_SCENERY_LIMITS, type SceneryCatalog } from "../src/gfx/scenery/scenery-types";
import type { Tier } from "../src/gfx/quality";
import {
  TEMP_FRAME,
  TEMP_FRAME_NAME,
  buildSceneryJson,
  frameSlug,
  parseCanhQuanMd,
  stringifySceneryJson,
} from "./canh-quan-md.mjs";
import {
  DEFAULT_DOCS_DIR,
  listCanhQuanIds,
  run,
  sceneryJsonFor,
  sheetDirOf,
  sheetFor,
} from "./dung-canh-quan.mjs";
import { fixtureMd, fixtureSheet, type FixtureSheet } from "./canh-quan-fixture";

adoptTiledMapFiles();
adoptTiledMaps(CLOSED_TILED_MAP_FILES); // thiếu dòng này thì bản đồ chưa mở là bản sinh tạm theo seed, không phải tệp thật

const TIERS: Tier[] = ["low", "mid", "high", "ultra"];
const MD = fixtureMd("lac_ha");
const parsed = () => parseCanhQuanMd(MD);
const buildWith = (sheet: unknown, id = "lac_ha") =>
  buildSceneryJson(id, parseCanhQuanMd(MD), sheet);
const catalogOf = (id: string, json: unknown): SceneryCatalog => {
  const r = sanitizeScenery(json, id, DEFAULT_SCENERY_LIMITS);
  if (!r.ok) throw new Error(`sanitizeScenery từ chối: ${r.error}`);
  return r.catalog;
};
type Built = {
  frames: Record<string, { x: number; y: number; w: number; h: number; ax?: number; ay?: number }>;
  kinds: { id: string; frames: string[] }[];
  looks: Record<string, unknown>;
};
const byId = (j: Built, id: string) => j.kinds.find((k) => k.id === id)!;

describe("buildSceneryJson + bảng khung tờ: khung thật", () => {
  it("không có bảng = đúng như trước (khung tạm + looks); có bảng đủ thì mọi loại mang khung thật, y cộng offsetY, không còn looks", () => {
    const sheet = fixtureSheet("lac_ha", MD);
    const plain = buildSceneryJson("lac_ha", parsed()) as Built;
    expect(buildSceneryJson("lac_ha", parsed(), null)).toEqual(plain);
    expect(Object.keys(plain.looks)).toHaveLength(5);

    const j = buildWith(sheet) as Built;
    expect(j.looks).toEqual({});
    // tên khung: `<id loại>#<biến thể>` -> slug `[a-z0-9_]+` mà sanitizeScenery nhận
    expect(byId(j, "lac_ha.cay.tung").frames).toEqual([
      frameSlug("lac_ha.cay.tung#0"),
      frameSlug("lac_ha.cay.tung#1"),
    ]);
    expect(frameSlug("lac_ha.cay.tung#1")).toBe("lac_ha_cay_tung_1");
    for (const k of j.kinds) {
      for (const f of k.frames) {
        expect(f, k.id).not.toBe(TEMP_FRAME_NAME);
        expect(j.frames[f], `${k.id}/${f}`).toBeDefined();
      }
    }
    // y trong tờ -> y trong ảnh gộp (cộng offsetY), x / w / h / ax / ay giữ nguyên
    const src = sheet.frames["lac_ha.cay.tung#1"]!;
    expect(j.frames["lac_ha_cay_tung_1"]).toEqual({ ...src, y: src.y + 504 });
    // khung tạm vẫn có (lớp xa còn dùng) và mọi khung thật đều có người tham chiếu
    expect(j.frames[TEMP_FRAME_NAME]).toEqual(TEMP_FRAME);
    const used = new Set([...j.kinds.flatMap((k) => k.frames), TEMP_FRAME_NAME]);
    expect(Object.keys(j.frames).sort()).toEqual([...used].sort());
  });

  it("tờ MỚI VẼ MỘT PHẦN: loại có trong bảng mang khung thật + bỏ looks, loại chưa có giữ hình tạm + looks (không loại nào mất hình)", () => {
    const j = buildWith(
      fixtureSheet("lac_ha", MD, ["lac_ha.cay.tung", "lac_ha.tham.hoa"]),
    ) as Built;
    expect(byId(j, "lac_ha.cay.tung").frames[0]).toBe("lac_ha_cay_tung_0");
    expect(byId(j, "lac_ha.tham.hoa").frames).toHaveLength(3);
    expect(byId(j, "lac_ha.cay.dao").frames).toEqual([TEMP_FRAME_NAME, TEMP_FRAME_NAME]);
    expect(byId(j, "lac_ha.canh.da_a").frames).toEqual([TEMP_FRAME_NAME]);
    expect(Object.keys(j.looks).sort()).toEqual(
      ["lac_ha.cay.co_thu", "lac_ha.cay.dai_thu", "lac_ha.cay.dao", "lac_ha.cay.kho"].sort(),
    );
  });

  it("tất định và KHÔNG phụ thuộc thứ tự khoá của bảng (khung dùng xếp theo thứ tự tham chiếu của md)", () => {
    const sheet = fixtureSheet("lac_ha", MD);
    const shuffled: FixtureSheet = {
      ...sheet,
      frames: Object.fromEntries(Object.entries(sheet.frames).reverse()),
      kinds: Object.fromEntries(Object.entries(sheet.kinds).reverse()),
    };
    expect(stringifySceneryJson(buildWith(shuffled))).toBe(stringifySceneryJson(buildWith(sheet)));
  });

  it("khung thừa trong bảng (không loại nào tham chiếu) không lọt vào tệp sinh", () => {
    const sheet = fixtureSheet("lac_ha", MD);
    sheet.frames["lac_ha.khac.du#0"] = { x: 2, y: sheet.h - 34, w: 32, h: 32, ax: 16, ay: 32 };
    expect(Object.keys((buildWith(sheet) as Built).frames)).not.toContain("lac_ha_khac_du_0");
  });

  it("qua ĐÚNG sanitizeScenery + bộ rải 4 bậc sạch V1-V9 (bảng đủ VÀ bảng một phần)", () => {
    for (const sheet of [
      fixtureSheet("lac_ha", MD),
      fixtureSheet("lac_ha", MD, ["lac_ha.cay.dao", "lac_ha.canh.da_a"]),
    ]) {
      const cat = catalogOf("lac_ha", JSON.parse(stringifySceneryJson(buildWith(sheet))));
      const map = getMap("lac_ha")!;
      const npcs = npcSpotsOf("lac_ha");
      for (const tier of TIERS) {
        const set = placeScenery(map, cat, tier, npcs);
        expect(sceneryViolations(map, set, cat, tier, npcs), tier).toEqual([]);
        expect(set.objects.length + set.floor.length).toBeGreaterThan(0);
      }
    }
  });
});

describe("bảng khung tờ SAI thì báo rõ (không đoán, không ghi nửa chừng)", () => {
  const msg = (sheet: unknown): string => {
    try {
      buildWith(sheet);
    } catch (e) {
      return (e as Error).message;
    }
    return "";
  };
  const fresh = () => fixtureSheet("lac_ha", MD);

  it("md cần N biến thể mà bảng có số khung khác", () => {
    const s = fresh();
    s.kinds["lac_ha.cay.tung"] = ["lac_ha.cay.tung#0"];
    expect(msg(s)).toMatch(/lac_ha\.cay\.tung: md cần 2 biến thể nhưng bảng khung tờ có 1 khung/);
  });

  it("bảng nhắc loại md không có (bảng cũ)", () => {
    const s = fresh();
    s.kinds["lac_ha.cay.khong_co"] = ["lac_ha.cay.tung#0"];
    expect(msg(s)).toMatch(/loại "lac_ha\.cay\.khong_co" không có trong md/);
  });

  it("khung tràn ra ngoài tờ, ax / ay ngoài khung, w quá 256", () => {
    let s = fresh();
    s.frames["lac_ha.cay.tung#0"]!.x = 390;
    expect(msg(s)).toMatch(/"lac_ha\.cay\.tung#0" tràn ra ngoài tờ/);
    s = fresh();
    s.frames["lac_ha.cay.tung#0"]!.ay = 999;
    expect(msg(s)).toMatch(/ax \/ ay ngoài khung/);
    s = fresh();
    s.frames["lac_ha.cay.tung#0"]!.w = 300;
    expect(msg(s)).toMatch(/x \/ y \/ w \/ h phải nguyên/);
  });

  it("ax / ay: CẢ HAI nhánh kiểm và đúng biên (ax = w, ay = h hợp lệ; w + 1 / h + 1, âm, lẻ, quá xa bị bác); thiếu ax / ay thì hợp lệ (A, nit ở #2242)", () => {
    const NAME = "lac_ha.cay.tung#0";
    const w = fresh().frames[NAME]!.w;
    const h = fresh().frames[NAME]!.h;
    const bad = /ax \/ ay ngoài khung/;
    for (const [key, size] of [
      ["ax", w],
      ["ay", h],
    ] as const) {
      const set = (v: number | undefined) => {
        const s = fresh();
        const f = s.frames[NAME] as unknown as Record<string, number | undefined>;
        if (v === undefined) delete f[key];
        else f[key] = v;
        return s;
      };
      // biên trong: 0 và cỡ khung đều hợp lệ, giá trị giữ nguyên trong tệp sinh
      for (const v of [0, size]) {
        expect(msg(set(v)), `${key} = ${v}`).toBe("");
        const j = buildWith(set(v)) as { frames: Record<string, Record<string, number>> };
        expect(j.frames["lac_ha_cay_tung_0"]![key]).toBe(v);
      }
      // thiếu thì hợp lệ (bộ vẽ lấy giữa đáy), tệp sinh không có khoá đó
      expect(msg(set(undefined)), `${key} thiếu`).toBe("");
      expect(
        key in
          (buildWith(set(undefined)) as { frames: Record<string, object> }).frames[
            "lac_ha_cay_tung_0"
          ]!,
      ).toBe(false);
      // ngoài biên: cỡ + 1, âm, lẻ, quá xa
      for (const v of [size + 1, -1, 1.5, 999]) expect(msg(set(v)), `${key} = ${v}`).toMatch(bad);
    }
  });

  it("LƯỚI tileset (#2248, cách (T) của lát 3): `col` / `row` đi CẶP, 16x16, đúng `x = 1 + 18*col`, `y + offsetY = 1 + 18*row`, col 0..21; khung đúng lưới được nhận, lệch bất kỳ điều nào là lỗi", () => {
    const NAME = "lac_ha.tham.hoa#0"; // khung thảm (md mẫu): sửa thành 16x16 trên lưới ô (col 3, hàng 29 của ảnh đã nối)
    const onGrid = () => {
      const s = fresh();
      const f = s.frames[NAME] as unknown as Record<string, number | undefined>;
      Object.assign(f, {
        x: 1 + 18 * 3,
        y: 1 + 18 * 29 - s.offsetY,
        w: 16,
        h: 16,
        ax: 8,
        ay: 16,
        col: 3,
        row: 29,
      });
      return { s, f };
    };
    const bad = /col \/ row phải đi cặp/;
    // đúng lưới: nhận, và toạ độ ra `scenery.json` vẫn là (x, y + offsetY) như mọi khung (client (S) không đổi)
    const ok = onGrid();
    expect(msg(ok.s)).toBe("");
    const j = buildWith(ok.s) as { frames: Record<string, Record<string, number>> };
    expect(j.frames["lac_ha_tham_hoa_0"]).toMatchObject({ x: 55, y: 523, w: 16, h: 16 });
    // lệch từng điều một
    const cases: [string, (f: Record<string, number | undefined>) => void][] = [
      ["chỉ có col", (f) => delete f.row],
      ["chỉ có row", (f) => delete f.col],
      ["col lẻ", (f) => (f.col = 3.5)],
      ["col âm", (f) => (f.col = -1)],
      ["row lẻ (y vẫn nguyên và khớp công thức)", (f) => ((f.row = 29.5), (f.y = 28))],
      ["rộng 32 (không phải ô 16)", (f) => (f.w = 32)],
      ["cao 32 (không phải ô 16)", (f) => (f.h = 32)],
      ["x lệch lưới 1 px", (f) => (f.x = (f.x ?? 0) + 1)],
      ["y lệch lưới 1 px", (f) => (f.y = (f.y ?? 0) + 1)],
      ["col không khớp x", (f) => (f.col = 4)],
      ["row không khớp y", (f) => (f.row = 30)],
    ];
    for (const [label, edit] of cases) {
      const t = onGrid();
      edit(t.f as unknown as Record<string, number | undefined>);
      expect(msg(t.s), label).toMatch(bad);
    }
    // khung đúng lưới nhưng NGOÀI 22 cột của tileset (tờ rộng hơn 396 để x không tràn trước): col 22 bị bác
    const wide = onGrid();
    wide.s.w = 500;
    Object.assign(wide.f, { col: 22, x: 1 + 18 * 22 });
    expect(msg(wide.s), "col ngoài 22 cột").toMatch(bad);
    // khung TỰ DO (không col / row) vẫn hợp lệ dù nằm lệch lưới: chỉ khung khai col / row mới bị kiểm lưới
    expect(msg(fresh())).toBe("");
  });

  it("cảnh NHIỀU Ô `cells` (#2259): đúng số ô hàng trước trên lưới, trong tờ, không col / row ở cấp khung, không chung ô lưới với khung khác; sai bất kỳ điều nào là lỗi", () => {
    const NAME = "lac_ha.canh.da_a#0"; // khung 32x32 của md mẫu (chân 1x1): 4 ô
    const withCells = (cells?: unknown, extra: Record<string, unknown> = {}) => {
      const s = fresh();
      Object.assign(s.frames[NAME] as unknown as Record<string, unknown>, { cells, ...extra });
      return s;
    };
    const bad = /cells phải dài/;
    // đúng: 4 ô (2 x 2), hàng trước
    const good = [
      { col: 3, row: 29 },
      { col: 4, row: 29 },
      { col: 3, row: 30 },
      { col: 4, row: 30 },
    ];
    expect(msg(withCells(good))).toBe("");
    // khung liền không đổi toạ độ ra scenery.json (client (S) vẽ bằng khung liền như cũ)
    const j = buildWith(withCells(good)) as { frames: Record<string, Record<string, number>> };
    expect(j.frames["lac_ha_canh_da_a_0"]).toMatchObject({ w: 32, h: 32 });
    // lát 3b-3: khung của cảnh CHẶN nhiều ô mang `cells` dạng `hàng * 22 + cột` (một số mỗi ô, hàng trước); cảnh KHÔNG chặn nhiều ô (bia...) không mang (vẽ bằng Image)
    expect(j.frames["lac_ha_canh_da_a_0"]).toMatchObject({
      cells: [29 * 22 + 3, 29 * 22 + 4, 30 * 22 + 3, 30 * 22 + 4],
    });
    const nonBlocking = withCells(good);
    (nonBlocking.frames["lac_ha.canh.bia#0"] as unknown as Record<string, unknown>).cells = [
      { col: 6, row: 29 },
      { col: 7, row: 29 },
    ];
    Object.assign(nonBlocking.frames["lac_ha.canh.bia#0"] as unknown as Record<string, unknown>, {
      w: 32,
      h: 16,
      ax: 16,
      ay: 16,
    });
    const jn = buildWith(nonBlocking) as { frames: Record<string, Record<string, unknown>> };
    expect(jn.frames["lac_ha_canh_bia_0"], "bia KHÔNG chặn: khung có kích thước mới").toMatchObject(
      {
        w: 32,
        h: 16,
      },
    );
    expect(jn.frames["lac_ha_canh_bia_0"]).not.toHaveProperty("cells");
    // sai số ô, ô sai kiểu / ngoài dải / ngoài tờ
    expect(msg(withCells(good.slice(0, 3))), "thiếu ô").toMatch(bad);
    expect(msg(withCells([...good, { col: 5, row: 29 }])), "thừa ô").toMatch(bad);
    expect(msg(withCells("x")), "không phải mảng").toMatch(bad);
    expect(msg(withCells(good.map((c, i) => (i === 1 ? { ...c, col: 22 } : c)))), "col 22").toMatch(
      bad,
    );
    expect(
      msg(withCells(good.map((c, i) => (i === 1 ? { ...c, col: 4.5 } : c)))),
      "col lẻ",
    ).toMatch(bad);
    expect(msg(withCells(good.map((c, i) => (i === 1 ? { col: 4 } : c)))), "thiếu row").toMatch(
      bad,
    );
    expect(
      msg(withCells(good.map((c, i) => (i === 1 ? { ...c, row: 27 } : c)))),
      "row nằm trong ảnh tileset gốc",
    ).toMatch(bad);
    expect(
      msg(withCells(good.map((c, i) => (i === 3 ? { ...c, row: 99 } : c)))),
      "row ngoài tờ",
    ).toMatch(bad);
    // khung không chia hết 16, khung 16x16, và col / row ở cấp khung cùng `cells`
    expect(msg(withCells(good, { w: 30 })), "w không chia hết 16").toMatch(bad);
    // w = 24 (1,5 ô): (24 / 16) x (32 / 16) = 3 ô: SỐ ô khớp công thức nhưng khung không chia hết 16
    expect(msg(withCells(good.slice(0, 3), { w: 24 })), "w = 24 (3 ô khớp công thức)").toMatch(bad);
    expect(
      msg(withCells([{ col: 3, row: 29 }], { w: 16, h: 16, ax: 8, ay: 16 })),
      "khung 16x16 không dùng cells",
    ).toMatch(bad);
    expect(msg(withCells(good, { col: 3, row: 29 })), "col / row cấp khung cùng cells").toMatch(
      /col \/ row phải đi cặp/,
    );
    // nit của C (#2260): `cells` lặp MỘT ô trong chính khung (đủ số ô, từng ô hợp lệ riêng) và biên phải của ô so với tờ hẹp hơn 22 cột
    expect(msg(withCells([good[0]!, good[0]!, good[2]!, good[3]!])), "cells lặp ô (3, 29)").toMatch(
      /ô lưới \(3, 29\) lặp trong chính cells của khung/,
    );
    expect(
      msg(withCells([good[0]!, good[1]!, good[2]!, good[2]!])),
      "cells lặp ô ở cuối danh sách",
    ).toMatch(/ô lưới \(3, 30\) lặp trong chính cells của khung/);
    // ô nằm ở cột 20 / 21 (x = 361 / 379, kết thúc ở 377 / 395): tờ phải rộng >= 395; khung khác của tờ không vì thế mà tràn (rộng hơn mọi khung) nên chỉ `cells` bị bác
    const right = [
      { col: 20, row: 29 },
      { col: 21, row: 29 },
      { col: 20, row: 30 },
      { col: 21, row: 30 },
    ];
    const extent = (s: FixtureSheet) =>
      Math.max(...Object.values(s.frames).map((f) => (f.x ?? 0) + (f.w ?? 0)));
    const narrow = withCells(right);
    expect(extent(narrow), "mọi khung nằm gọn trong tờ hẹp").toBeLessThan(377);
    narrow.w = 394; // ô col 21 kết thúc ở 1 + 18 * 21 + 16 = 395 > 394: tràn biên phải 1 px
    expect(msg(narrow), "ô col 21 vượt biên phải của tờ hẹp 1 px").toMatch(bad);
    const exact = withCells(right);
    exact.w = 395; // vừa khít
    expect(msg(exact), "ô col 21 vừa khít biên phải").toBe("");
    // chung ô lưới: giữa hai khung `cells`, và giữa `cells` với khung 16x16 `col` / `row`
    const s2 = withCells(good);
    Object.assign(s2.frames["lac_ha.canh.da_b#0"] as unknown as Record<string, unknown>, {
      cells: good,
    });
    expect(msg(s2), "hai khung cells chung ô").toMatch(/ô lưới \(3, 29\) đã thuộc khung/);
    const s3 = withCells(good);
    Object.assign(s3.frames["lac_ha.tham.hoa#0"] as unknown as Record<string, unknown>, {
      x: 1 + 18 * 4,
      y: 1 + 18 * 30 - s3.offsetY,
      w: 16,
      h: 16,
      ax: 8,
      ay: 16,
      col: 4,
      row: 30,
    });
    expect(msg(s3), "cells chung ô với khung 16x16").toMatch(/ô lưới \(4, 30\) đã thuộc khung/);
  });

  it("loại trỏ tới khung không có trong frames; tên khung ký tự lạ", () => {
    let s = fresh();
    s.kinds["lac_ha.cay.tung"] = ["lac_ha.cay.tung#0", "ma_khong_co#9"];
    expect(msg(s)).toMatch(/khung "ma_khong_co#9" không có/);
    s = fresh();
    s.frames["Lac Ha#0"] = s.frames["lac_ha.cay.tung#0"]!;
    expect(msg(s)).toMatch(/ký tự ngoài \[a-z0-9_\.#\]/);
  });

  it("hai tên khung trùng nhau sau khi đổi dấu", () => {
    const s = fresh();
    s.frames["lac_ha_cay_tung_0"] = s.frames["lac_ha.cay.tung#0"]!;
    expect(msg(s)).toMatch(/trùng "lac_ha_cay_tung_0" sau khi đổi dấu/);
  });

  it("`dai`: khung ở các hàng cuối tờ dời về dải trống của ảnh ô gốc, khung khác vẫn cộng offsetY; vắt qua ranh giới hoặc dai sai là lỗi", () => {
    const s = fixtureSheet("lac_ha", MD) as FixtureSheet & { dai?: unknown };
    const ten = "lac_ha.cay.tung#1";
    const tu = s.h;
    const f = s.frames[ten]!;
    s.h = tu + 126;
    s.dai = { tu, den: 252, h: 126 };
    const khac = (buildWith(s) as Built).frames["lac_ha_cay_tung_0"]!;
    expect(khac.y).toBe(s.frames["lac_ha.cay.tung#0"]!.y + 504);
    s.frames[ten] = { ...f, y: tu + 2 };
    expect((buildWith(s) as Built).frames["lac_ha_cay_tung_1"]!.y).toBe(254);
    s.frames[ten] = { ...f, y: tu - 1 };
    expect(msg(s)).toMatch(/vắt qua ranh giới dải/);
    s.frames[ten] = f;
    for (const dai of [{ tu, den: 400, h: 126 }, { tu: tu - 1, den: 252, h: 126 }, 5])
      expect(msg({ ...s, dai })).toMatch(/dai phải là/);
  });

  it("mapId lệch, thiếu offsetY, không phải đối tượng, thiếu frames / kinds", () => {
    expect(msg({ ...fresh(), mapId: "kiem_trach" })).toMatch(/mapId kiem_trach khác bản đồ lac_ha/);
    const noOff: Partial<FixtureSheet> = fresh();
    delete noOff.offsetY;
    expect(msg(noOff)).toMatch(/offsetY phải nguyên >= 0/);
    expect(msg([1, 2])).toMatch(/không phải đối tượng/);
    expect(msg({ mapId: "lac_ha", w: 396, h: 100, offsetY: 504 })).toMatch(/thiếu frames \/ kinds/);
  });

  it("lỗi bảng KHÔNG che lỗi md (gom cả hai) và không trả tệp nửa vời", () => {
    const bad = parseCanhQuanMd(MD.replace("| 1x1 | 2 | khong | hiem", "| 9x9 | 2 | khong | hiem"));
    const s = fresh();
    s.frames["lac_ha.cay.tung#0"]!.x = 390;
    let m = "";
    try {
      buildSceneryJson("lac_ha", bad, s);
    } catch (e) {
      m = (e as Error).message;
    }
    expect(m).toMatch(/Chân không đọc được/);
    expect(m).toMatch(/tràn ra ngoài tờ/);
  });
});

describe("CLI: đọc `docs/art/tu-lam/canh-quan/to-<id>.json` cạnh docs", () => {
  const tmp: string[] = [];
  afterEach(() => {
    for (const d of tmp.splice(0)) fs.rmSync(d, { recursive: true, force: true });
  });
  /** root/docs/canh-quan/<id>.md + root/docs/art/tu-lam/canh-quan/to-<id>.json (nếu `sheets`) + root/packs/map-<id>/ */
  function setup(sheets: Record<string, unknown>) {
    const root = fs.mkdtempSync(path.join(os.tmpdir(), "canh-quan-to-"));
    tmp.push(root);
    const docsDir = path.join(root, "docs", "canh-quan");
    const packsDir = path.join(root, "packs");
    fs.mkdirSync(docsDir, { recursive: true });
    fs.mkdirSync(path.join(packsDir, "map-lac_ha"), { recursive: true });
    fs.writeFileSync(path.join(docsDir, "lac_ha.md"), MD);
    const sd = sheetDirOf(docsDir);
    fs.mkdirSync(sd, { recursive: true });
    for (const [id, v] of Object.entries(sheets))
      fs.writeFileSync(
        path.join(sd, `to-${id}.json`),
        typeof v === "string" ? v : JSON.stringify(v),
      );
    return { docsDir, packsDir };
  }

  it("thư mục bảng cùng gốc `docs/` với thư mục md (md tạm của test không đọc nhầm bảng THẬT của repo)", () => {
    expect(sheetDirOf(DEFAULT_DOCS_DIR)).toBe(
      path.resolve(DEFAULT_DOCS_DIR, "../art/tu-lam/canh-quan"),
    );
    const d = setup({});
    expect(sheetDirOf(d.docsDir).startsWith(path.dirname(path.dirname(d.docsDir)))).toBe(true);
    expect(sheetFor("lac_ha", d.docsDir)).toBeNull();
  });

  it("có bảng thì tệp ghi ra mang khung thật; chạy lại giữ nguyên; bảng đổi thì --check báo LỆCH", () => {
    const d = setup({ lac_ha: fixtureSheet("lac_ha", MD) });
    const r1 = run(d);
    expect(r1.written).toEqual(["lac_ha"]);
    const file = path.join(d.packsDir, "map-lac_ha", "scenery.json");
    const j = JSON.parse(fs.readFileSync(file, "utf8")) as Built;
    expect(j.frames["lac_ha_cay_tung_0"]).toBeDefined();
    expect(j.looks).toEqual({});
    expect(run(d).same).toEqual(["lac_ha"]);
    // I vẽ lại tờ (khung dời chỗ) mà chưa sinh lại -> lệch
    const sheet = fixtureSheet("lac_ha", MD);
    sheet.frames["lac_ha.cay.tung#0"]!.x += 1;
    fs.writeFileSync(path.join(sheetDirOf(d.docsDir), "to-lac_ha.json"), JSON.stringify(sheet));
    expect(run({ ...d, check: true }).drift).toEqual(["lac_ha"]);
  });

  it("không có bảng thì tệp sinh y như bản dựng không bảng", () => {
    const d = setup({});
    expect(sceneryJsonFor("lac_ha", d.docsDir)).toBe(
      stringifySceneryJson(buildSceneryJson("lac_ha", parsed())),
    );
  });

  it("tệp bảng hỏng JSON hoặc sai dạng thì ném lỗi rõ ràng (không im lặng rơi về hình tạm)", () => {
    expect(() => sceneryJsonFor("lac_ha", setup({ lac_ha: "{ hỏng" }).docsDir)).toThrow(
      /to-lac_ha\.json không phải JSON/,
    );
    expect(() =>
      sceneryJsonFor(
        "lac_ha",
        setup({ lac_ha: { ...fixtureSheet("lac_ha", MD), mapId: "x" } }).docsDir,
      ),
    ).toThrow(/mapId x khác bản đồ lac_ha/);
  });
});

describe("BẢNG THẬT của Dev I trong repo (nếu có) qua đúng bộ kiểm + bộ rải", () => {
  const sheetIds = listCanhQuanIds(DEFAULT_DOCS_DIR).filter((id) => sheetFor(id) !== null);
  // MỖI bản đồ một ca (trước là MỘT ca vòng qua cả 12 bản đồ x 4 bậc: ~2 s khi máy rảnh nhưng quá hạn 15 s của vitest khi máy tải, H đo 2 / 12 lượt song song, #2031): mỗi bản đồ có hạn riêng và đỏ chỉ đúng bản đồ đó
  const checkOne = (id: string) => {
    const j = JSON.parse(sceneryJsonFor(id)) as Built;
    const cat = catalogOf(id, j);
    const sheet = sheetFor(id) as FixtureSheet;
    // khóm cỏ cao (bản đồ vẽ riêng, mục 96) không phải loại rải: nằm ở `tall`
    const tall = (sheet as { tall?: string }).tall;
    if (tall !== undefined)
      expect((j as unknown as { tall: string[] }).tall).toHaveLength(sheet.kinds[tall]!.length);
    for (const kid of Object.keys(sheet.kinds)) {
      if (kid === tall) continue;
      expect(j.kinds.find((k) => k.id === kid)!.frames, kid).not.toContain(TEMP_FRAME_NAME);
      expect(j.looks[kid], kid).toBeUndefined();
    }
    const map = getMap(id)!;
    const npcs = npcSpotsOf(id);
    for (const tier of TIERS) {
      const set = placeScenery(map, cat, tier, npcs);
      const { sprites, daConLai } = canhTrongGame(id, map, set, cat) ?? {};
      // bản đồ đã có gói thì V7 phải đếm sprite thật, không lặng lẽ lùi về đếm mọi vật
      expect(sprites, `${id}/${tier}: gói thiếu tileset`).toBeGreaterThan(0);
      // E2E `canh-quan` kiểm điều này trong Chrome nhưng bỏ bản đồ chưa mở cổng, nên ở đây là chỗ duy nhất giữ cho chúng (#3835)
      expect(daConLai, `${id}/${tier}: ô đá mặc định còn lại`).toBe(0);
      const loi = sceneryViolations(map, set, cat, tier, npcs, { sprites });
      expect(loi, `${id}/${tier}`).toEqual([]);
    }
  };
  // Chưa có bảng nào trong repo thì không có ca nào (vitest đỏ suite rỗng): giữ một ca bỏ qua để suite không rỗng
  if (sheetIds.length === 0) it.skip("chưa có bảng thật nào trong repo", () => {});
  else
    it.each(sheetIds)(
      "bản đồ %s: dựng được, sanitizeScenery nhận, rải 4 bậc sạch, loại trong bảng không còn khung tạm",
      checkOne,
    );
});
