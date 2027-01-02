import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { NHAN_LEN_MAX, xepNhan, type NhanHop } from "./xep-nhan";

const n = (x: number, y: number, quanHe: NhanHop["quanHe"] = "khac"): NhanHop => ({
  x,
  y,
  w: 80,
  h: 30,
  quanHe,
  len: 99,
});
const cham = (a: NhanHop, b: NhanHop) =>
  Math.abs(a.x - b.x) < (a.w + b.w) / 2 - 3 &&
  a.y - a.len - a.h < b.y - b.len - 3 &&
  b.y - b.len - b.h < a.y - a.len - 3;

describe("xếp tên người chơi", () => {
  it("đứng xa nhau thì không dời", () => {
    const ds = [n(0, 0, "minh"), n(80, 0), n(0, 40), n(0, -40)];
    xepNhan(ds);
    expect(ds.map((d) => d.len)).toEqual([0, 0, 0, 0]);
  });

  it("tên của mình giữ chỗ dù vào sau; người cạnh trượt lên vừa đủ", () => {
    const la = n(40, 4);
    const minh = n(0, 0, "minh");
    xepNhan([la, minh]);
    expect(minh.len).toBe(0);
    expect(la.len).toBe(31); // mép dưới 4 -> -27 (đỉnh nhãn mình -30, chạm 3)
  });

  it("đối thủ xếp trước đồng đội, đồng đội trước người lạ", () => {
    const [la, doi, thu, minh] = [
      n(0, 0),
      n(0, 0, "dong_doi"),
      n(0, 0, "doi_thu"),
      n(0, 0, "minh"),
    ];
    xepNhan([la, doi, thu, minh]);
    expect([minh.len, thu.len, doi.len]).toEqual([0, 27, 54]);
    expect(la.len, "người lạ hết chỗ thì ẩn").toBe(-1);
  });

  it("đối thủ, đồng đội không bao giờ bị ẩn", () => {
    const ds = [n(0, 0, "minh"), ...Array.from({ length: 5 }, () => n(0, 0, "dong_doi"))];
    xepNhan(ds);
    for (const d of ds) expect(d.len).toBeGreaterThanOrEqual(0);
    for (const d of ds) expect(d.len).toBeLessThanOrEqual(NHAN_LEN_MAX);
  });

  it("nhãn đã ẩn không chiếm chỗ của người sau", () => {
    // người ở x = 60 chạm chồng ba tên nên bị ẩn; người ở x = 120 chỉ chạm người đã ẩn
    const ds = [n(0, 0, "minh"), n(0, 0), n(0, 0), n(60, 0), n(120, 0)];
    const cuoi = ds[4]!;
    xepNhan(ds);
    expect(ds[3]!.len).toBe(-1);
    expect(cuoi.len).toBe(0);
  });

  it("đám đông: mọi nhãn còn hiện đều không chồng nhau", () => {
    let s = 7;
    const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
    for (let lan = 0; lan < 50; lan++) {
      const ds = [n(0, 0, "minh"), ...Array.from({ length: 40 }, () => n(r() * 400, r() * 300))];
      xepNhan(ds);
      const hien = ds.filter((d) => d.len >= 0);
      expect(hien.length).toBeGreaterThan(10);
      for (let i = 0; i < hien.length; i++)
        for (let j = 0; j < i; j++) expect(cham(hien[i]!, hien[j]!)).toBe(false);
    }
  });
});

describe("nối vào WorldScene", () => {
  const s = readFileSync(new URL("./scenes/WorldScene.ts", import.meta.url), "utf8");
  it("chạy mỗi khung, sau nơi bật / tắt tên", () => {
    const a = s.indexOf("this.syncPlayers(k, deltaMs);");
    expect(a).toBeGreaterThan(0);
    expect(s.indexOf("this.xepNhanNguoi(deltaMs);")).toBeGreaterThan(a);
  });
  it("đổi ngoại hình giữ số px đang dời; hết chỗ thì ẩn", () => {
    expect(s).toMatch(/e\.label\.y = e\.nhanY - \(e\.nhanLen \?\? 0\);/);
    expect(s).toMatch(/if \(len < 0\) e\.label!\.setVisible\(false\);/);
  });
});
