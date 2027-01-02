import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { GameMap, mapDefFromTiled, TILE } from "@tien-gioi/shared";
import { BO_CUC } from "./bo-cuc";
import { bacThem, CAU, cauVan, CUM, DAY, LE, LOI_CU, loiCu, sanDai, THEM } from "./loi-di-vung.mjs";

const O = 16;
interface Hinh {
  w: number;
  h: number;
  dac(x: number, y: number): boolean;
  mau(x: number, y: number): number;
}
/** Tỉ lệ điểm đặc trong phần đi được `n` x `m` ô. */
function phu(t: Hinh, n: number, m: number) {
  let d = 0;
  for (let y = 0; y < m * O; y++) for (let x = 0; x < n * O; x++) if (t.dac(LE + x, LE + y)) d++;
  return d / (n * m * O * O);
}
const dau = (t: Hinh) => {
  let s = "";
  for (let y = 0; y < t.h; y++)
    for (let x = 0; x < t.w; x++) s += t.dac(x, y) ? t.mau(x, y).toString(36) : ".";
  return s;
};

describe.each(Object.keys(CAU))("cầu ván vùng %s (mục 114)", (v) => {
  it.each([
    [3, 6, true],
    [9, 3, false],
    [3, 3, false],
  ])("%i x %i ô, dọc %s: khung đúng cỡ, ván phủ kín lối đi", (n, m, doc) => {
    const t: Hinh = cauVan(v, n, m, { doc });
    expect([t.w, t.h]).toEqual([n * O + LE * 2, m * O + LE + DAY]);
    expect(phu(t, n, m)).toBeGreaterThan(0.985);
  });
});

describe.each(Object.keys(THEM))("thềm và sân vùng %s (mục 114)", (v) => {
  it("bậc thềm phủ kín, mỗi ô đúng hai bậc", () => {
    const t: Hinh = bacThem(v, 4, 3);
    expect(phu(t, 4, 3)).toBe(1);
    // giữa thềm: đếm đường mép bậc (một màu suốt bề ngang)
    let bac = 0;
    for (let y = 0; y < 3 * O; y++) {
      const m = t.mau(LE + 24, LE + y);
      let deu = m === THEM[v as keyof typeof THEM][4];
      for (let x = 0; x < 4 * O; x++) deu &&= t.mau(LE + x, LE + y) === m;
      if (deu) bac++;
    }
    expect(bac).toBe(6);
  });
  it("sân: chỉ bốn góc vát là hở, có mặt đứng ở mép nam", () => {
    const t: Hinh = sanDai(v, 9, 6);
    expect(phu(t, 9, 6)).toBeGreaterThan(0.99);
    expect(phu(t, 9, 6)).toBeLessThan(1);
    expect(t.dac(LE, LE)).toBe(false);
    expect(t.dac(t.w >> 1, LE + 6 * O + 5)).toBe(true);
  });
  it("vẽ lại ra đúng hình cũ, khác sân các vùng kia", () => {
    const s = dau(sanDai(v, 9, 6));
    expect(dau(sanDai(v, 9, 6))).toBe(s);
    for (const k of Object.keys(THEM)) if (k !== v) expect(dau(sanDai(k, 9, 6))).not.toBe(s);
  });
});

describe.each(Object.keys(LOI_CU))("lối lát cũ ở cổng phụ %s (#3989)", (v) => {
  const bc = BO_CUC.find((b) => b.map === v)!;
  const loi = bc.nha.filter((c) => c.v === "loi_cu");
  // tệp trong game: Hắc Phong đã nới rộng, `getMap` ở đây còn trả bản cũ
  const tep = new URL(`../../../shared/maps/${v}.json`, import.meta.url);
  const map = new GameMap(mapDefFromTiled(JSON.parse(readFileSync(tep, "utf8")), TILE));
  it("bắt đầu sát cổng phụ, liền mạch, sát đất, không chặn, mọi cụm có tâm ở ô đi được", () => {
    expect(loi.length).toBeGreaterThanOrEqual(6);
    const tam = loi.map((c) => [c.o[0] + CUM / 2, c.o[1] + CUM / 2] as const);
    const xa = map.portals.map((p) => Math.hypot(p.x / 32 - tam[0]![0], p.y / 32 - tam[0]![1]));
    expect(Math.min(...xa)).toBeLessThan(2.5);
    tam.forEach(([x, y], i) => {
      expect(loi[i]!.dat, loi[i]!.ten).toBe(true);
      expect(loi[i]!.chan, loi[i]!.ten).toBeUndefined();
      expect(map.circleBlocked(x * 32, y * 32, 14), loi[i]!.ten).toBe(false);
      if (i) expect(Math.hypot(x - tam[i - 1]![0], y - tam[i - 1]![1])).toBeLessThan(3);
    });
  });
  it("thưa dần khi xa cổng; phiến rời nhau, không thành ô vuông phủ kín", () => {
    const d = loi.map((c) => phuCum(loiCu(v, c.p!.n, c.p!.hat)));
    expect(d[0]).toBeGreaterThan(d.at(-1)! * 2);
    for (const x of d) {
      expect(x).toBeGreaterThan(0.06);
      expect(x).toBeLessThan(0.7);
    }
  });
});
function phuCum(t: Hinh) {
  let d = 0;
  for (let y = 0; y < t.h; y++) for (let x = 0; x < t.w; x++) if (t.dac(x, y)) d++;
  // viền khung luôn hở: cụm cạnh nhau không dính thành mảng
  for (let k = 0; k < t.w; k++)
    for (const [x, y] of [[k, 0], [k, t.h - 1], [0, k], [t.w - 1, k]] as const) expect(t.dac(x, y)).toBe(false); // prettier-ignore
  return d / (t.w * t.h);
}
