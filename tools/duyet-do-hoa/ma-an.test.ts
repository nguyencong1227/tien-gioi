// Test danh sách mã ẩn khỏi trang duyệt (QUYET_DINH_M3 mục 123).
import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
// @ts-expect-error mô-đun .mjs không có kiểu
import { buildCatalog } from "./catalog.mjs";
// @ts-expect-error mô-đun .mjs không có kiểu
import { validateTick } from "./decisions.mjs";
// @ts-expect-error mô-đun .mjs không có kiểu
import { MA_AN, NHOM_AN, boMaAn } from "./ma-an.mjs";
// @ts-expect-error mô-đun .mjs không có kiểu
import { createCatalogSource } from "./tu-lam.mjs";
import { baseCatalog, tmpDir } from "./test-fixture";

const MANIFEST = fileURLToPath(new URL("../../docs/art/tu-lam/manifest.json", import.meta.url));
const DUYET = fileURLToPath(new URL("../../docs/art/huong-moi/duyet.json", import.meta.url));
const coHinh = { resolve: async () => ({ file: "x", type: "image/png" }) };
const docManifest = async () => JSON.parse(await fs.readFile(MANIFEST, "utf8")).ma;

describe("danh sách mã ẩn", () => {
  it("mỗi nhóm có lý do, không trùng mã; đợt mục 123 đúng 58 thẻ, không lấn thẻ bên cạnh", () => {
    const ds = NHOM_AN.flatMap((n: { ma: string[] }) => n.ma);
    for (const n of NHOM_AN) expect(n.ly_do.trim()).not.toBe("");
    expect(new Set(ds).size).toBe(ds.length);
    const dot123 = NHOM_AN.filter((n: { ly_do: string }) => n.ly_do.includes("mục 123"));
    expect(dot123.flatMap((n: { ma: string[] }) => n.ma)).toHaveLength(58);
    for (const m of ["CD-01", "CD-27", "HAI-04", "HAI-19", "KC-07", "KC-21"])
      expect(MA_AN.has(m), m).toBe(true);
    for (const m of ["HAI-03", "HAI-20", "KC-06", "KC-22"]) expect(MA_AN.has(m), m).toBe(false);
  });

  it("mã ẩn vẫn còn dòng trong manifest thật (chỉ ẩn thẻ, không xoá hình)", async () => {
    const ma = await docManifest();
    expect([...MA_AN].filter((m) => !Object.hasOwn(ma, m as string))).toEqual([]);
  });
});

describe("nguồn danh mục bỏ mã ẩn", () => {
  it("dữ liệu thật: mất đúng các mã ẩn, mọi mã khác còn nguyên", async () => {
    const src = createCatalogSource({
      baseCatalog: buildCatalog(JSON.parse(await fs.readFile(DUYET, "utf8"))),
      manifestFile: MANIFEST,
      images: coHinh,
    });
    const { catalog } = await src.get();
    const conLai = Object.keys(await docManifest()).filter((m) => !MA_AN.has(m));
    expect(conLai.filter((m) => !catalog.codes.has(m))).toEqual([]);
    const trongNhom = catalog.nhom.flatMap((g: { ma: string[] }) => g.ma);
    expect(trongNhom.filter((m: string) => MA_AN.has(m))).toEqual([]);
    expect([...catalog.codes.keys()].filter((m) => MA_AN.has(m))).toEqual([]);
    expect(validateTick(catalog, { ma: "CD-01", phuong_an: "T" }).ok).toBe(false);
  });

  it("mã ẩn ở danh mục gốc cũng mất khi manifest thiếu hoặc hỏng; danh mục gốc không bị sửa", async () => {
    const t = await tmpDir();
    try {
      const hong = path.join(t.dir, "hong.json");
      await fs.writeFile(hong, "{");
      for (const manifestFile of [path.join(t.dir, "khong-co.json"), hong]) {
        const goc = baseCatalog();
        const src = createCatalogSource({
          baseCatalog: goc,
          manifestFile,
          images: coHinh,
          an: new Set(["NV-01"]),
          log: () => {},
        });
        const { catalog } = await src.get();
        expect([...catalog.codes.keys()]).toEqual(["NV-02", "VP-01"]);
        expect(goc.codes.has("NV-01")).toBe(true);
        expect(goc.nhom[0].ma).toContain("NV-01");
      }
    } finally {
      await t.cleanup();
    }
  });

  it("nhóm hết mã vẫn giữ chỗ để vị trí nhóm sau không lệch", () => {
    const c = boMaAn(baseCatalog(), new Set(["NV-01", "NV-02"]));
    expect(c.nhom.map((g: { ma: string[] }) => g.ma)).toEqual([[], ["VP-01"]]);
    expect(c.nhom[c.codes.get("VP-01").nhom].ma).toContain("VP-01");
  });
});
