// Kho tờ HÌNH CHIÊU TRÙM CT (#2987, hạ tầng CT): đọc manifest không tin, khoá tra (trùm, chiêu), trần theo bậc khớp ngân sách.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import {
  CT_ID_RE,
  CT_LOW_MAX_BYTES,
  CT_MANIFEST_URL,
  CT_STORE_CAP_BY_TIER,
  ctKey,
  ctLoadedBytes,
  ctKhungDinh,
  ctRutGon,
  ctSheetUrl,
  parseCtHinh,
  parseCtManifest,
} from "./ct-store";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../../..");
const real = () =>
  JSON.parse(fs.readFileSync(path.join(ROOT, "client/public/assets/fx-ct/manifest.json"), "utf8"));

const ent = (over: Record<string, unknown> = {}) => ({
  ma: "CT-01",
  w: 100,
  h: 80,
  frames: 6,
  shape: "chieu_trum",
  element: "mang",
  boss: "mang",
  chieu: "quat_duoi",
  neo: [4, 40],
  ...over,
});
const man = (sheets: Record<string, unknown>) => ({ version: 1, sheets });

describe("ct-store: manifest THẬT của gói fx-ct", () => {
  it("đọc đủ 123 tờ, mỗi cặp (trùm, chiêu) một tờ, id đúng `ct_xx`, byBoss khớp byKey", () => {
    const m = parseCtManifest(real())!;
    expect(m).toBeDefined();
    const raw = Object.keys(real().sheets);
    expect(raw).toHaveLength(129); // 123 tờ + 6 tờ lên / xuống (#3337)
    expect(Object.keys(m.sheets).sort()).toEqual(raw.sort()); // không mục nào bị bỏ
    expect(m.byKey.size).toBe(123);
    expect([...m.byBoss.values()].reduce((n, a) => n + a.length, 0)).toBe(129);
    for (const id of Object.keys(m.sheets)) expect(CT_ID_RE.test(id), id).toBe(true);
    for (const [k, id] of m.byKey) expect(k).toBe(ctKey(m.sheets[id]!.boss, m.sheets[id]!.chieu));
  });

  it("các trường đặc biệt đọc đúng từ bảng thật: CT-01 Xích Mãng quất đuôi (không bám, nguyên cỡ), CT-03 bám trùm, CT-08 tờ nửa cỡ (tiLe 2), CT-02 có khoảng lặp", () => {
    const m = parseCtManifest(real())!;
    expect(m.sheets.ct_01).toMatchObject({ boss: "mang", chieu: "quat_duoi", bam: false, tiLe: 1 });
    expect(m.sheets.ct_03!.bam).toBe(true);
    expect(m.sheets.ct_08!.tiLe).toBe(2);
    expect(m.sheets.ct_02!.pha?.lap).toEqual([2, 5]);
    expect(m.byBoss.get("mang")!.length).toBe(4);
    expect(m.byKey.get(ctKey("mang", "quat_duoi"))).toBe("ct_01");
  });

  it("tờ lớn nhất ~1,3 MB và bốn tờ lớn nhất ~5 MB (số đo đã dùng chọn trần Vừa 4 tờ)", () => {
    const m = parseCtManifest(real())!;
    const mb = Object.values(m.sheets)
      .map((s) => ctLoadedBytes(s) / 1048576)
      .sort((a, b) => b - a);
    expect(mb[0]).toBeLessThan(1.4);
    expect(mb.slice(0, CT_STORE_CAP_BY_TIER.mid).reduce((a, b) => a + b, 0)).toBeLessThan(5.2);
  });
});

describe("ct-store: đọc manifest KHÔNG tin", () => {
  it("sai dạng toàn bộ -> undefined", () => {
    for (const bad of [
      null,
      undefined,
      1,
      "x",
      [],
      { version: 2, sheets: {} },
      { version: 1 },
      { version: 1, sheets: [] },
    ])
      expect(parseCtManifest(bad), JSON.stringify(bad)).toBeUndefined();
  });

  it("mục sai bị BỎ, mục đúng giữ: id không phải ct_xx, thiếu / sai boss hoặc chieu, bam không phải true, ti_le ngoài 1..4 hoặc không nguyên, van ngoài số khung", () => {
    const m = parseCtManifest(
      man({
        ct_01: ent(),
        ct_02: ent({ ma: "CT-02", chieu: "b", bam: true, ti_le: 2, van: 2 }),
        burn: ent({ chieu: "c" }),
        ct_1: ent({ chieu: "d" }),
        ct_03: ent({ chieu: undefined }),
        ct_04: ent({ boss: "Mang" }),
        ct_05: ent({ boss: 5, chieu: "e" }),
        ct_06: ent({ chieu: "f", bam: false }),
        ct_07: ent({ chieu: "g", ti_le: 0 }),
        ct_08: ent({ chieu: "h", ti_le: 5 }),
        ct_09: ent({ chieu: "i", ti_le: 1.5 }),
        ct_10: ent({ chieu: "j", w: 0 }),
        ct_11: ent({ chieu: "k", pha: { lap: [3, 9] } }),
        ct_12: ent({ chieu: "l", van: 0 }),
        ct_13: ent({ chieu: "m", van: 99 }),
        ct_14: ent({ chieu: "n", van: "2" }),
      }),
    )!;
    expect(Object.keys(m.sheets)).toEqual(["ct_01", "ct_02"]);
    expect(m.sheets.ct_02).toMatchObject({ bam: true, tiLe: 2, van: 2 });
    expect(m.sheets.ct_01).toMatchObject({ bam: false, tiLe: 1 });
  });

  it("hai tờ trùng cặp (trùm, chiêu): giữ tờ đứng trước, bỏ tờ sau; id lạ kiểu constructor / __proto__ không lọt", () => {
    const m = parseCtManifest(
      man({
        ct_01: ent(),
        ct_02: ent({ ma: "CT-02" }),
        constructor: ent({ chieu: "x" }),
        __proto__: ent({ chieu: "y" }),
      }),
    )!;
    expect(Object.keys(m.sheets)).toEqual(["ct_01"]);
    expect(m.byKey.get("mang/quat_duoi")).toBe("ct_01");
    expect(m.byBoss.get("mang")).toEqual(["ct_01"]);
  });
});

describe("ct-store: tờ phụ lên / xuống (#3337)", () => {
  const phu = (over: Record<string, unknown> = {}) => {
    const { boss: _b, chieu: _c, ...e } = ent({ w: 80, h: 100, neo: [40, 96], goc: "ct_01" });
    return { ...e, ...over };
  };

  it("nối vào tờ gốc, lấy trùm / chiêu / tỉ lệ / bám / hình chiêu của tờ gốc, giữ cỡ và neo riêng; không chiếm khoá tra; tải sẵn sau mọi tờ gốc", () => {
    const hinh = { t: "line", tele: 1100 };
    const m = parseCtManifest(
      man({
        ct_01_len: phu(),
        ct_01: ent({ ti_le: 2, bam: true, hinh }),
        ct_01_xuong: phu({ neo: [40, 4] }),
        ct_02: ent({ ma: "CT-02", chieu: "khac" }),
      }),
    )!;
    expect(m.sheets.ct_01!.doc).toEqual({ len: "ct_01_len", xuong: "ct_01_xuong" });
    expect(m.sheets.ct_01_len).toMatchObject({
      boss: "mang", chieu: "quat_duoi", tiLe: 2, bam: true, hinh, w: 80, h: 100, neo: [40, 96],
    }); // prettier-ignore
    expect(m.sheets.ct_01_xuong!.neo).toEqual([40, 4]);
    expect(m.byKey.get("mang/quat_duoi")).toBe("ct_01");
    expect(m.byKey.size).toBe(2);
    expect(m.byBoss.get("mang")).toEqual(["ct_01", "ct_02", "ct_01_len", "ct_01_xuong"]);
  });

  it("không để bảng cắt / đoạn lặp của tờ gốc lọt sang tờ phụ", () => {
    const m = parseCtManifest(man({ ct_01: ent({ pha: { lap: [2, 4] } }), ct_01_len: phu() }))!;
    expect(m.sheets.ct_01!.pha).toBeDefined();
    expect(m.sheets.ct_01_len!.pha).toBeUndefined();
    const that = parseCtManifest(real())!.sheets;
    expect(that.ct_76_len!.cat).toEqual(real().sheets.ct_76_len.cat);
  });

  it("bỏ tờ phụ sai: `goc` không khớp tên, tờ gốc không có, khác số khung; tờ gốc vẫn dùng được", () => {
    const m = parseCtManifest(
      man({
        ct_01: ent(),
        ct_01_len: phu({ goc: "ct_02" }),
        ct_01_xuong: phu({ frames: 5 }),
        ct_03_len: phu({ goc: "ct_03" }),
      }),
    )!;
    expect(Object.keys(m.sheets)).toEqual(["ct_01"]);
    expect(m.sheets.ct_01!.doc).toBeUndefined();
  });
});

describe("ct-store: đường dẫn và trần", () => {
  it("chỉ id đúng dạng `ct_xx` mới có đường dẫn (không ghép đường dẫn từ chuỗi tuỳ ý)", () => {
    expect(ctSheetUrl("ct_01")).toBe("/assets/fx-ct/ct_01.png");
    expect(ctSheetUrl("ct_123")).toBe("/assets/fx-ct/ct_123.png");
    for (const bad of [
      "",
      "ct_1",
      "CT_01",
      "ct-01",
      "../x",
      "ct_01/../x",
      "burn",
      "constructor",
      "ct_01.png",
    ])
      expect(ctSheetUrl(bad), bad).toBeUndefined();
    expect(CT_MANIFEST_URL).toBe("/assets/fx-ct/manifest.json");
  });

  it("trần theo bậc: Thấp 3 (bản rút gọn), Vừa 4, Cao / Rất cao 12, và KHỚP `static.ctFx.capByTier` của perf-budget.json (hai nơi không lệch)", () => {
    expect(CT_STORE_CAP_BY_TIER).toEqual({ low: 3, mid: 4, high: 12, ultra: 12 });
    const b = JSON.parse(fs.readFileSync(path.join(ROOT, "client/perf-budget.json"), "utf8"));
    expect(b.static.ctFx.capByTier).toEqual(CT_STORE_CAP_BY_TIER);
    expect(b.static.ctFx.lowMaxBytes).toBe(CT_LOW_MAX_BYTES);
  });

  it("bản rút gọn bậc Thấp của MỌI tờ trong game: vừa trần byte, còn chuyển động, giữ khung loang rộng nhất, khung nổ là khung nổ thật, khung vận không lộ hình nổ", () => {
    const raw = JSON.parse(
      fs.readFileSync(path.join(ROOT, "client/public/assets/fx-ct/manifest.json"), "utf8"),
    );
    const ds = Object.entries(parseCtManifest(raw)!.sheets);
    expect(ds.length).toBeGreaterThan(100);
    for (const [id, i] of ds) {
      const r = ctRutGon(i);
      expect(r.w * r.h * 4, id).toBeLessThanOrEqual(CT_LOW_MAX_BYTES);
      expect(r.he, `${id}: bậc Thấp vẫn nét nửa cỡ`).toBe(2);
      expect(r.o.length, id).toBeGreaterThanOrEqual(Math.min(3, i.frames));
      expect(
        r.o.map((c) => c.k),
        id,
      ).toEqual(expect.arrayContaining([ctKhungDinh(i), i.frames - 1]));
      expect(r.cua, id).toHaveLength(i.frames);
      const no = i.van ?? 0;
      const dau = i.pha?.lap?.[0] ?? no;
      expect(r.o[r.cua[dau]!]!.k, id).toBe(dau);
      r.cua.forEach((j, k) => expect(r.o[j]!.k < no, `${id} khung ${k}`).toBe(k < no));
    }
  });

  it("ctRutGon: tờ lớn giảm còn một phần ba khi nửa cỡ không đủ ba khung; khung bỏ mượn khung gần nhất cùng nhịp", () => {
    const nho = ctRutGon({ w: 60, h: 40, frames: 12, van: 3 });
    expect(nho.he).toBe(2);
    expect(nho.o).toHaveLength(8);
    // khung vận 4 gần khung nổ 5 hơn khung vận 2, vẫn phải mượn khung vận
    const to = ctRutGon({ w: 200, h: 200, frames: 10, van: 5 }, 60 * 1024);
    expect(to.he).toBe(3);
    expect(to.o.map((c) => c.k)).toEqual([2, 5, 9]);
    expect(to.cua).toEqual([0, 0, 0, 0, 0, 1, 1, 1, 2, 2]);
  });

  it("ctRutGon: chỗ chỉ đủ ba khung thì giữ lúc nổ, khung loang rộng nhất, khung tan", () => {
    const o = Array.from({ length: 7 }, (_, k) => {
      const c = k === 2 ? 90 : 40;
      return [0, 0, c, c, 0, 0] as [number, number, number, number, number, number];
    });
    const i = { w: 100, h: 100, frames: 7, cat: { w: 330, h: 90, o } };
    expect(ctKhungDinh(i)).toBe(2);
    expect(ctRutGon(i, 15_400).o.map((c) => c.k)).toEqual([0, 2, 6]);
  });

  it("byte tờ nạp = w x frames x h x 4", () => {
    expect(ctLoadedBytes({ w: 156, h: 262, frames: 6 })).toBe(156 * 6 * 262 * 4);
    // tờ có bảng cắt khoảng trống: chỉ phần có hình lên GPU
    expect(ctLoadedBytes({ w: 156, h: 262, frames: 6, cat: { w: 100, h: 200, o: [] } })).toBe(
      100 * 200 * 4,
    );
  });
});

describe("ct-store: `hinh` (hình chiêu thật ghi trong manifest)", () => {
  it("đọc đúng loại hình + số theo hình; thiếu `t` / `tele`, loại lạ, số không dương / không hữu hạn / quá lớn, trường có mà sai: bỏ cả `hinh`", () => {
    expect(parseCtHinh({ t: "cone", tele: 1000 })).toEqual({ t: "cone", tele: 1000 });
    expect(parseCtHinh({ t: "pool", tele: 1000, r: 68, ttlMs: 5000 })).toEqual({
      t: "pool",
      tele: 1000,
      r: 68,
      ttlMs: 5000,
    });
    expect(parseCtHinh({ t: "buff", tele: 0, ms: 8000 })).toEqual({ t: "buff", tele: 0, ms: 8000 });
    expect(parseCtHinh({ t: "rain", tele: 900, r: 55, count: 5, gapMs: 900 })?.count).toBe(5);
    for (const bad of [
      null,
      [],
      "cone",
      {},
      { t: "cone" },
      { tele: 1000 },
      { t: "la", tele: 1000 },
      { t: "cone", tele: -1 },
      { t: "cone", tele: "0" },
      { t: "cone", tele: NaN },
      { t: "cone", tele: 2_000_000 },
      { t: "pool", tele: 1000, r: -1 },
      { t: "pool", tele: 1000, ttlMs: "5000" },
    ])
      expect(parseCtHinh(bad), JSON.stringify(bad)).toBeUndefined();
  });

  it("manifest: `hinh` hợp lệ được giữ vào tờ; hỏng thì tờ VẪN dùng được cho kho nhưng không có `hinh` (lớp vẽ bỏ qua)", () => {
    const ok = parseCtManifest(man({ ct_01: ent({ hinh: { t: "cone", tele: 1000 } }) }))!;
    expect(ok.sheets["ct_01"]!.hinh).toEqual({ t: "cone", tele: 1000 });
    const bad = parseCtManifest(man({ ct_01: ent({ hinh: { t: "cone", tele: -5 } }) }))!;
    expect(bad.sheets["ct_01"]).toBeDefined();
    expect(bad.sheets["ct_01"]!.hinh).toBeUndefined();
    expect(parseCtManifest(man({ ct_01: ent() }))!.sheets["ct_01"]!.hinh).toBeUndefined();
  });
});
