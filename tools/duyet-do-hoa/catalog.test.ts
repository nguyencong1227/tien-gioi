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
    expect(c.codes.get("VP-01").phuong_an).toEqual([]); // bản tự làm gộp vào sau (`tu-lam.mjs`)
    // hình không có ảnh: co_hinh = false dù dữ liệu nói gì
    const j = fixtureJson();
    Object.assign(j.nhom[1].ma[0].hien_tai, { anh: null, co_hinh: true });
    expect(buildCatalog(j).codes.get("VP-01").hien_tai.co_hinh).toBe(false);
  });

  it("tra mã bằng Map: khoá prototype không trúng", () => {
    const c = buildCatalog(fixtureJson());
    for (const k of ["constructor", "__proto__", "toString"]) expect(c.codes.has(k)).toBe(false);
  });

  it("từ chối dữ liệu hỏng: thiếu nhom, mã trùng, mã rỗng, còn phương án gói ngoài (mục 95)", () => {
    expect(() => buildCatalog(null)).toThrow(/nhom/);
    expect(() => buildCatalog({})).toThrow(/nhom/);
    const trung = fixtureJson();
    trung.nhom[1].ma[0].ma = "NV-01";
    expect(() => buildCatalog(trung)).toThrow(/mã trùng NV-01/);
    const pa = fixtureJson();
    Object.assign(pa.nhom[0].ma[0], { phuong_an: [{ chu: "A" }] });
    expect(() => buildCatalog(pa)).toThrow(/NV-01 còn phương án gói ngoài/);
    const rong = fixtureJson();
    rong.nhom[0].ma[0].ma = "";
    expect(() => buildCatalog(rong)).toThrow(/không hợp lệ/);
  });

  it("catalogForClient: thẻ tra theo mã, nhóm giữ thứ tự", () => {
    const c = catalogForClient(buildCatalog(fixtureJson()));
    expect(Object.keys(c.the)).toEqual(["NV-01", "NV-02", "VP-01"]);
    expect(c.nhom[0].ma).toEqual(["NV-01", "NV-02"]);
  });

  it("catalogForClient: tham số `hidden` bỏ mã khỏi `the` và `ma` nhóm, giữ nguyên nhóm (idx)", () => {
    const c = catalogForClient(buildCatalog(fixtureJson()), [], new Set(["NV-01"]));
    expect(Object.keys(c.the)).toEqual(["NV-02", "VP-01"]); // NV-01 bị lọc khỏi `the`
    expect(c.nhom[0].ma).toEqual(["NV-02"]); // lọc theo trong `ma` nhóm
    expect(c.nhom.map((g: { idx: number }) => g.idx)).toEqual([0, 1]); // KHÔNG bỏ / đổi thứ tự nhóm
  });

  it("catalogForClient: mã ẩn mặc định (mục 123) ẩn CD-01 khỏi trang dù dữ liệu có thẻ đó", () => {
    const j = fixtureJson();
    j.nhom[0].ma.push({
      ma: "CD-01",
      doi_tuong: "Chân dung hộp thoại cũ",
      hien_tai: { anh: "duyet/CD-01/hien-tai.png" },
    });
    const c = catalogForClient(buildCatalog(j)); // dùng HIDDEN_CODES mặc định
    expect(c.the["CD-01"]).toBeUndefined();
    expect(Object.keys(c.the)).toEqual(["NV-01", "NV-02", "VP-01"]);
    expect(c.nhom[0].ma).toEqual(["NV-01", "NV-02"]); // CD-01 đã thêm vào nhóm A nhưng bị lọc
  });

  it("duyet.json THẬT của repo (#1476): dựng được, 383 mã duy nhất, KHÔNG phương án gói ngoài, mọi hình hiện tại là tệp có thật trong repo", async () => {
    const real = JSON.parse(await fs.readFile(REAL, "utf8"));
    const c = buildCatalog(real);
    expect(c.codes.size).toBe(383);
    for (const the of c.codes.values()) {
      expect(the.phuong_an).toEqual([]);
      const { anh } = the.hien_tai;
      if (anh === null) continue;
      expect(anh, the.ma).toBe(`hien-tai/${the.ma}.png`);
      expect(IMAGE_EXTENSIONS).toContain(path.extname(anh).toLowerCase());
      expect((await fs.stat(path.join(path.dirname(REAL), anh))).size, the.ma).toBeGreaterThan(60);
    }
  });
});
