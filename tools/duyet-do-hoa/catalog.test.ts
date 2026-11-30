import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
// @ts-expect-error mô-đun .mjs không có kiểu
import { IMAGE_EXTENSIONS, buildCatalog, catalogForClient } from "./catalog.mjs";
import { fixtureJson } from "./test-fixture";

const REAL = path.join(
  path.dirname(fileURLToPath(import.meta.url)),
  "../../docs/art/huong-moi/duyet.json",
);

describe("catalog", () => {
  it("dựng từ dữ liệu rút gọn: nhóm cùng id vẫn là hai nhóm khác nhau (định danh theo vị trí)", () => {
    const c = buildCatalog(fixtureJson());
    expect(c.nhom.map((g: { idx: number; id: string }) => [g.idx, g.id])).toEqual([
      [0, "14"],
      [1, "14"],
    ]);
    expect([...c.codes.keys()]).toEqual(["NV-01", "NV-02", "VP-01"]);
    expect(c.codes.get("VP-01").nhom).toBe(1);
    expect(c.codes.get("VP-01").phuong_an.map((p: { chu: string }) => p.chu)).toEqual([
      "A",
      "B",
      "C",
    ]);
    // phương án không có ảnh: co_hinh = false dù dữ liệu nói gì
    expect(c.codes.get("VP-01").phuong_an[2].co_hinh).toBe(false);
  });

  it("tra mã bằng Map: khoá prototype không trúng", () => {
    const c = buildCatalog(fixtureJson());
    for (const k of ["constructor", "__proto__", "toString"]) expect(c.codes.has(k)).toBe(false);
  });

  it("từ chối dữ liệu hỏng: thiếu nhom, mã trùng, phương án trùng chữ / sai chữ, mã rỗng", () => {
    expect(() => buildCatalog(null)).toThrow(/nhom/);
    expect(() => buildCatalog({})).toThrow(/nhom/);
    const trung = fixtureJson();
    trung.nhom[1].ma[0].ma = "NV-01";
    expect(() => buildCatalog(trung)).toThrow(/mã trùng NV-01/);
    const pa = fixtureJson();
    pa.nhom[0].ma[0].phuong_an[1].chu = "A";
    expect(() => buildCatalog(pa)).toThrow(/trùng phương án A/);
    const chu = fixtureJson();
    chu.nhom[0].ma[0].phuong_an[0].chu = "a";
    expect(() => buildCatalog(chu)).toThrow(/A-Z/);
    const rong = fixtureJson();
    rong.nhom[0].ma[0].ma = "";
    expect(() => buildCatalog(rong)).toThrow(/không hợp lệ/);
  });

  it("catalogForClient: thẻ tra theo mã, nhóm giữ thứ tự", () => {
    const c = catalogForClient(buildCatalog(fixtureJson()));
    expect(Object.keys(c.the)).toEqual(["NV-01", "NV-02", "VP-01"]);
    expect(c.nhom[0].ma).toEqual(["NV-01", "NV-02"]);
  });

  it("duyet.json THẬT của repo (#1476): dựng được, 372 mã duy nhất, mọi phương án A / B / C, mọi `anh` là đường dẫn tương đối an toàn đuôi ảnh", async () => {
    const real = JSON.parse(await fs.readFile(REAL, "utf8"));
    const c = buildCatalog(real);
    expect(c.codes.size).toBe(372);
    for (const the of c.codes.values()) {
      expect(the.phuong_an.map((p: { chu: string }) => p.chu)).toEqual(["A", "B", "C"]);
      for (const m of [the.hien_tai, ...the.phuong_an]) {
        if (!m || !m.anh) continue;
        expect(m.anh, the.ma).not.toMatch(/^\/|\.\.|\\|\0/);
        expect(IMAGE_EXTENSIONS).toContain(path.extname(m.anh).toLowerCase());
      }
    }
  });
});
