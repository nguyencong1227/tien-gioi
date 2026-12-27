// Trang phục đợt bốn mươi (QUYET_DINH_M3 mục 100.4, #2831): y phục 175-178, mũ 124-126, áo choàng 81-82.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { COSMETICS } from "../../../shared/src/cosmetics";
import { CHOANG } from "./ao-choang.mjs";
import { frameLayers, LOOKS, OUTFIT_BAC } from "./compose.mjs";
import { MA_OUTFIT_KD } from "./do-khoi-dau.mjs";
import { DRAWN_DIRS, SHEET_ANIMS, writeTrangPhuc40 } from "./gen-avatar.mjs";
import { headTileSize, MARKER, RAMP } from "./layers.mjs";
import { MA_MAT, matTile } from "./mat.mjs";
import { MA_MU, muTile } from "./mu.mjs";
import { SIZES, skeleton } from "./rig.mjs";
import { MA_SHOP } from "./shop.mjs";
import { theTrangPhuc40, writeTrangPhuc40TuLam } from "./the-trang-phuc-40.mjs";
import { MA_CHOANG_TP2, MA_MU_TP2, MA_OUTFIT_TP2 } from "./trang-phuc-2.mjs";
import { MA_CHOANG_TP3, MA_MU_TP3, MA_OUTFIT_TP3 } from "./trang-phuc-3.mjs";
import { MA_CHOANG_TP4, MA_MU_TP4, MA_OUTFIT_TP4 } from "./trang-phuc-4.mjs";
import { MA_CHOANG_TP5, MA_MU_TP5, MA_OUTFIT_TP5 } from "./trang-phuc-5.mjs";
import { MA_CHOANG_TP6, MA_MU_TP6, MA_OUTFIT_TP6 } from "./trang-phuc-6.mjs";
import { MA_CHOANG_TP7, MA_MU_TP7, MA_OUTFIT_TP7 } from "./trang-phuc-7.mjs";
import { MA_CHOANG_TP8, MA_MU_TP8, MA_OUTFIT_TP8 } from "./trang-phuc-8.mjs";
import { MA_CHOANG_TP9, MA_MU_TP9, MA_OUTFIT_TP9 } from "./trang-phuc-9.mjs";
import { MA_CHOANG_TP10, MA_MU_TP10, MA_OUTFIT_TP10 } from "./trang-phuc-10.mjs";
import { MA_CHOANG_TP11, MA_MU_TP11, MA_OUTFIT_TP11 } from "./trang-phuc-11.mjs";
import { MA_CHOANG_TP12, MA_MU_TP12, MA_OUTFIT_TP12 } from "./trang-phuc-12.mjs";
import { MA_CHOANG_TP13, MA_MU_TP13, MA_OUTFIT_TP13 } from "./trang-phuc-13.mjs";
import { MA_CHOANG_TP14, MA_MU_TP14, MA_OUTFIT_TP14 } from "./trang-phuc-14.mjs";
import { MA_CHOANG_TP15, MA_MU_TP15, MA_OUTFIT_TP15 } from "./trang-phuc-15.mjs";
import { MA_CHOANG_TP16, MA_MU_TP16, MA_OUTFIT_TP16 } from "./trang-phuc-16.mjs";
import { MA_CHOANG_TP17, MA_MU_TP17, MA_OUTFIT_TP17 } from "./trang-phuc-17.mjs";
import { MA_CHOANG_TP18, MA_MU_TP18, MA_OUTFIT_TP18 } from "./trang-phuc-18.mjs";
import { MA_CHOANG_TP19, MA_MU_TP19, MA_OUTFIT_TP19 } from "./trang-phuc-19.mjs";
import { MA_CHOANG_TP20, MA_MU_TP20, MA_OUTFIT_TP20 } from "./trang-phuc-20.mjs";
import { MA_CHOANG_TP21, MA_MU_TP21, MA_OUTFIT_TP21 } from "./trang-phuc-21.mjs";
import { MA_CHOANG_TP22, MA_MU_TP22, MA_OUTFIT_TP22 } from "./trang-phuc-22.mjs";
import { MA_CHOANG_TP23, MA_MU_TP23, MA_OUTFIT_TP23 } from "./trang-phuc-23.mjs";
import { MA_CHOANG_TP24, MA_MU_TP24, MA_OUTFIT_TP24 } from "./trang-phuc-24.mjs";
import { MA_CHOANG_TP25, MA_MU_TP25, MA_OUTFIT_TP25 } from "./trang-phuc-25.mjs";
import { MA_CHOANG_TP26, MA_MU_TP26, MA_OUTFIT_TP26 } from "./trang-phuc-26.mjs";
import { MA_CHOANG_TP27, MA_MU_TP27, MA_OUTFIT_TP27 } from "./trang-phuc-27.mjs";
import { MA_CHOANG_TP28, MA_MU_TP28, MA_OUTFIT_TP28 } from "./trang-phuc-28.mjs";
import { MA_CHOANG_TP29, MA_MU_TP29, MA_OUTFIT_TP29 } from "./trang-phuc-29.mjs";
import { MA_CHOANG_TP30, MA_MU_TP30, MA_OUTFIT_TP30 } from "./trang-phuc-30.mjs";
import { MA_CHOANG_TP31, MA_MU_TP31, MA_OUTFIT_TP31 } from "./trang-phuc-31.mjs";
import { MA_CHOANG_TP32, MA_MU_TP32, MA_OUTFIT_TP32 } from "./trang-phuc-32.mjs";
import { MA_CHOANG_TP33, MA_MU_TP33, MA_OUTFIT_TP33 } from "./trang-phuc-33.mjs";
import { MA_CHOANG_TP34, MA_MU_TP34, MA_OUTFIT_TP34 } from "./trang-phuc-34.mjs";
import { MA_CHOANG_TP35, MA_MU_TP35, MA_OUTFIT_TP35 } from "./trang-phuc-35.mjs";
import { MA_CHOANG_TP36, MA_MU_TP36, MA_OUTFIT_TP36 } from "./trang-phuc-36.mjs";
import { MA_CHOANG_TP37, MA_MU_TP37, MA_OUTFIT_TP37 } from "./trang-phuc-37.mjs";
import { MA_CHOANG_TP38, MA_MU_TP38, MA_OUTFIT_TP38 } from "./trang-phuc-38.mjs";
import { MA_CHOANG_TP39, MA_MU_TP39, MA_OUTFIT_TP39 } from "./trang-phuc-39.mjs";
import * as TP from "./trang-phuc-40.mjs";

const repo = (rel: string) => fileURLToPath(new URL(`../../../${rel}`, import.meta.url));
const SZ = Object.values(SIZES as Record<string, any>);
const CO = SZ.map((s) => [s.id, s] as const);
const GIOI = ["nam", "nu"];
const dai = (r: string) => (MARKER as any)[(RAMP as any)[r]] as number[];
type Diem = [x: number, y: number, mau: number];
const tb = (p: Diem[], i: 0 | 1 = 1) => p.reduce((a, q) => a + q[i], 0) / p.length;
function diem(s: any): Diem[] {
  const o: Diem[] = [];
  for (let y = 0; y < s.h; y++)
    for (let x = 0; x < s.w; x++) if (s.alpha(x, y)) o.push([x, y, s.rgb(x, y)]);
  return o;
}
const lop = (S: any, look: object, g: string, d: string, a = "idle", f = 0, ten = "outfit") =>
  diem(
    (frameLayers(S, { ...(LOOKS as any)[g], ...look }, d, a, f).parts as any)[ten].layer.paint(),
  );
const cua = (p: Diem[], ...r: string[]) => p.filter((q) => r.some((k) => dai(k).includes(q[2])));
/** Điểm trống bị vây kín: loang từ ngoài vào theo bốn hướng, chỗ không tới được là lỗ thủng. */
const thung = (p: Diem[]) => {
  const con = new Set(p.map((q) => `${q[0]},${q[1]}`));
  const [X, Y] = [p.map((q) => q[0]), p.map((q) => q[1])];
  const [x0, x1] = [Math.min(...X) - 1, Math.max(...X) + 1];
  const [y0, y1] = [Math.min(...Y) - 1, Math.max(...Y) + 1];
  const cho: [number, number][] = [[x0, y0]];
  while (cho.length) {
    const [x, y] = cho.pop()!;
    if (x < x0 || x > x1 || y < y0 || y > y1 || con.has(`${x},${y}`)) continue;
    con.add(`${x},${y}`);
    cho.push([x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]);
  }
  const lo: string[] = [];
  for (let y = y0; y <= y1; y++)
    for (let x = x0; x <= x1; x++) if (!con.has(`${x},${y}`)) lo.push(`${x},${y}`);
  return lo;
};

const moiKhung = (fn: (g: string, d: string, a: string, f: number) => void) => {
  for (const g of GIOI)
    for (const d of DRAWN_DIRS)
      for (const [a, n] of Object.entries(SHEET_ANIMS))
        for (let f = 0; f < (n as number); f++) fn(g, d, a, f);
};

const O = [
  ["outfit", TP.OUTFITS_TP40, TP.OUTFITS_TP40_MAU, [175, 176, 177, 178], [...MA_OUTFIT_TP39, ...MA_OUTFIT_TP38, ...MA_OUTFIT_TP37, ...MA_OUTFIT_TP36, ...MA_OUTFIT_TP35, ...MA_OUTFIT_TP34, ...MA_OUTFIT_TP33, ...MA_OUTFIT_TP32, ...MA_OUTFIT_TP31, ...MA_OUTFIT_TP30, ...MA_OUTFIT_TP29, ...MA_OUTFIT_TP28, ...MA_OUTFIT_TP27, ...MA_OUTFIT_TP26, ...MA_OUTFIT_TP25, ...MA_OUTFIT_TP24, ...MA_OUTFIT_TP23, ...MA_OUTFIT_TP22, ...MA_OUTFIT_TP21, ...MA_OUTFIT_TP20, ...MA_OUTFIT_TP19, ...MA_OUTFIT_TP18, ...MA_OUTFIT_TP17, ...MA_OUTFIT_TP16, ...MA_OUTFIT_TP15, ...MA_OUTFIT_TP14, ...MA_OUTFIT_TP13, ...MA_OUTFIT_TP12, ...MA_OUTFIT_TP11, ...MA_OUTFIT_TP10, ...MA_OUTFIT_TP9, ...MA_OUTFIT_TP8, ...MA_OUTFIT_TP7, ...MA_OUTFIT_TP6, ...MA_OUTFIT_TP5, ...MA_OUTFIT_TP4, ...MA_OUTFIT_TP3, ...MA_OUTFIT_TP2, ...MA_OUTFIT_KD, ...MA_SHOP.outfit!]],
  ["hat", TP.MU_TP40, TP.MU_TP40_MAU, [124, 125, 126], [...MA_MU_TP39, ...MA_MU_TP38, ...MA_MU_TP37, ...MA_MU_TP36, ...MA_MU_TP35, ...MA_MU_TP34, ...MA_MU_TP33, ...MA_MU_TP32, ...MA_MU_TP31, ...MA_MU_TP30, ...MA_MU_TP29, ...MA_MU_TP28, ...MA_MU_TP27, ...MA_MU_TP26, ...MA_MU_TP25, ...MA_MU_TP24, ...MA_MU_TP23, ...MA_MU_TP22, ...MA_MU_TP21, ...MA_MU_TP20, ...MA_MU_TP19, ...MA_MU_TP18, ...MA_MU_TP17, ...MA_MU_TP16, ...MA_MU_TP15, ...MA_MU_TP14, ...MA_MU_TP13, ...MA_MU_TP12, ...MA_MU_TP11, ...MA_MU_TP10, ...MA_MU_TP9, ...MA_MU_TP8, ...MA_MU_TP7, ...MA_MU_TP6, ...MA_MU_TP5, ...MA_MU_TP4, ...MA_MU, ...MA_MU_TP2, ...MA_MU_TP3]],
  ["cloak", TP.CHOANG_TP40, TP.CHOANG_TP40_MAU, [81, 82], [...MA_CHOANG_TP39, ...MA_CHOANG_TP38, ...MA_CHOANG_TP37, ...MA_CHOANG_TP36, ...MA_CHOANG_TP35, ...MA_CHOANG_TP34, ...MA_CHOANG_TP33, ...MA_CHOANG_TP32, ...MA_CHOANG_TP31, ...MA_CHOANG_TP30, ...MA_CHOANG_TP29, ...MA_CHOANG_TP28, ...MA_CHOANG_TP27, ...MA_CHOANG_TP26, ...MA_CHOANG_TP25, ...MA_CHOANG_TP24, ...MA_CHOANG_TP23, ...MA_CHOANG_TP22, ...MA_CHOANG_TP21, ...MA_CHOANG_TP20, ...MA_CHOANG_TP19, ...MA_CHOANG_TP18, ...MA_CHOANG_TP17, ...MA_CHOANG_TP16, ...MA_CHOANG_TP15, ...MA_CHOANG_TP14, ...MA_CHOANG_TP13, ...MA_CHOANG_TP12, ...MA_CHOANG_TP11, ...MA_CHOANG_TP10, ...MA_CHOANG_TP9, ...MA_CHOANG_TP8, ...MA_CHOANG_TP7, ...MA_CHOANG_TP6, ...MA_CHOANG_TP5, ...MA_CHOANG_TP4, ...MA_CHOANG_TP3, ...MA_CHOANG_TP2, ...Object.keys(CHOANG), ...MA_SHOP.cloak!]],
] as const; // prettier-ignore

describe("mã", () => {
  it("nối tiếp các lô trước, chưa có trong `COSMETICS`, mỗi món một cặp màu và một id riêng", () => {
    const id: string[] = [];
    for (const [o, bang, mau, ma, cu] of O) {
      expect(Object.keys(bang).map(Number), o).toEqual(ma);
      expect(Object.keys(mau), o).toEqual(Object.keys(bang));
      for (const m of ma) {
        expect(cu, o).not.toContain(String(m));
        expect(COSMETICS.some((c) => c.slot === o && c.code === m)).toBe(false);
      }
      id.push(...Object.values(bang).map((d: any) => d.id));
    }
    expect(new Set([...id, ...COSMETICS.map((c) => c.id)]).size).toBe(id.length + COSMETICS.length);
  });
});

describe("y phục 175-178", () => {
  it.each(CO)(
    "%s: MỌI khung: không chạm mép, chỉ màu quy ước, khác nhau và khác áo cũ",
    (_i, S) => {
      const ok = new Set(["MAIN", "SUB", "WHITE", "GOLD", "GRIP"].flatMap(dai));
      moiKhung((g, d, a, f) => {
        const nhan = `${g} ${d} ${a} ${f}`;
        // so với áo cũ ở khung đầu mỗi động tác, còn mọi khung chỉ xét bốn áo mới cho nhẹ máy
        const cu = [
          ...OUTFIT_BAC,
          ...MA_OUTFIT_KD,
          ...MA_OUTFIT_TP2,
          ...MA_OUTFIT_TP3,
          ...MA_OUTFIT_TP4,
          ...MA_OUTFIT_TP5,
          ...MA_OUTFIT_TP6,
          ...MA_OUTFIT_TP7,
          ...MA_OUTFIT_TP8,
          ...MA_OUTFIT_TP9,
          ...MA_OUTFIT_TP10,
          ...MA_OUTFIT_TP11,
          ...MA_OUTFIT_TP12,
          ...MA_OUTFIT_TP13,
          ...MA_OUTFIT_TP14,
          ...MA_OUTFIT_TP15,
          ...MA_OUTFIT_TP16,
          ...MA_OUTFIT_TP17,
          ...MA_OUTFIT_TP18,
          ...MA_OUTFIT_TP19,
          ...MA_OUTFIT_TP20,
          ...MA_OUTFIT_TP21,
          ...MA_OUTFIT_TP22,
          ...MA_OUTFIT_TP23,
          ...MA_OUTFIT_TP24,
          ...MA_OUTFIT_TP25,
          ...MA_OUTFIT_TP26,
          ...MA_OUTFIT_TP27,
          ...MA_OUTFIT_TP28,
          ...MA_OUTFIT_TP29,
          ...MA_OUTFIT_TP30,
          ...MA_OUTFIT_TP31,
          ...MA_OUTFIT_TP32,
          ...MA_OUTFIT_TP33,
          ...MA_OUTFIT_TP34,
          ...MA_OUTFIT_TP35,
          ...MA_OUTFIT_TP36,
          ...MA_OUTFIT_TP37,
          ...MA_OUTFIT_TP38,
          ...MA_OUTFIT_TP39,
        ];
        const ma = [...(f ? [] : cu), ...TP.MA_OUTFIT_TP40];
        const hinh = ma.map((o: string) => lop(S, { outfit: o }, g, d, a, f));
        expect(new Set(hinh.map((p) => JSON.stringify(p))).size, nhan).toBe(ma.length);
        const ngoi = a === "meditate" || a === "die";
        hinh.slice(-4).forEach((p, i) => {
          for (const [x, y, c] of p)
            if (!ok.has(c) || x === 0 || x === S.W - 1 || y === 0 || (!ngoi && y === S.H - 1))
              expect.fail(`${TP.MA_OUTFIT_TP40[i]} ${nhan}: (${x},${y}) #${c.toString(16)}`);
        });
      });
    },
    60000,
  );

  it.each(CO)("%s: áo dài đứng yên che hài (lộ tối đa 3 điểm), bước đi thì ló mũi hài", (_i, S) => {
    const lo = (m: number, g: string, a: string, f: number) => {
      const o = new Set(lop(S, { outfit: m }, g, "down", a, f).map((q) => q[1] * S.W + q[0]));
      return lop(S, {}, g, "down", a, f, "boots").filter((q) => !o.has(q[1] * S.W + q[0])).length;
    };
    for (const g of GIOI) {
      for (const m of [175, 176, 177, 178]) {
        expect(lo(m, g, "idle", 0), `${m} ${g}`).toBeLessThanOrEqual(3);
        const di = Array.from({ length: 6 }, (_, f) => lo(m, g, "walk", f));
        expect(Math.max(...di), `${m} ${g} đi`).toBeGreaterThanOrEqual(2);
      }
    }
  });

  it.each(CO)("%s: nét riêng: bánh kem / người máy / thỏ trắng / vịt vàng", (_i, S) => {
    for (const g of GIOI)
      for (const d of DRAWN_DIRS) {
        const K = skeleton(S, g, d, "idle", 0) as any;
        const nhan = `${g} ${d}`;
        const vay = (m: number) => lop(S, { outfit: m }, g, d).filter((q) => q[1] > K.waistC.y + 5 && Math.abs(q[0] - K.hipC.x) < 9); // prettier-ignore
        const hep = d === "right";
        const cao = (p: Diem[]) => Math.min(...p.map((q) => q[1]));
        const x0 = Math.round(K.hipC.x);
        const con = (m: number) =>
          vay(m).filter((q) => q[1] < S.ground - 1 && Math.abs(q[0] - x0) <= 6);
        const hang = (p: Diem[], y: number) =>
          p.filter((q) => q[1] === y).sort((a, b) => a[0] - b[0]);

        const vt = (m: number, r: string) =>
          cua(
            con(m).filter((q) => q[1] > S.ground - 15),
            r,
          );
        const cot = (p: Diem[], y: number) => hang(p, y).map((q) => q[0] - x0);
        const trong = (p: Diem[], y: number, n: number) => cot(p, y).filter((x) => Math.abs(x) < n);
        // nhìn ngang vạt hẹp hơn một cột mỗi bên
        const w5 = hep ? 4 : 5;
        const tm = (k: number[]) => k.filter((x) => Math.abs(x) < w5);
        // 175: nến trắng lửa vàng, ba tầng kem màu phụ rộng dần, mép kem chảy so le, hạt vàng, đĩa vàng
        const [kem, banh, vK] = ["SUB", "WHITE", "GOLD"].map((r) => vt(175, r)) as [
          Diem[],
          Diem[],
          Diem[],
        ];
        const yK = cao(banh);
        expect(cot(banh, yK), `${nhan}: nến`).toEqual([0]);
        // nhìn ngang ở 40x52 tay áo che mất ngọn lửa
        if (!hep || S.W > 40) expect(cot(vK, yK - 1), `${nhan}: lửa nến`).toEqual([0]);
        expect(
          [1, 4].map((i) => trong(kem, yK + i, w5).length),
          `${nhan}: hai tầng trên`,
        ).toEqual([5, 2 * w5 - 1]);
        expect(trong(kem, yK + 7, 6).length, `${nhan}: tầng dưới`).toBeGreaterThanOrEqual(
          hep ? 7 : 11,
        );
        expect(
          [2, 5, 8].map((i) => trong(kem, yK + i, w5)),
          `${nhan}: kem chảy`,
        ).toEqual([[-2, 0, 2], tm([-4, -2, 0, 2, 4]), [-3, -1, 1, 3]]);
        expect(trong(vK, yK + 9, w5), `${nhan}: hạt vàng`).toEqual([-3, 0, 3]);
        expect(trong(vK, yK + 11, w5).length, `${nhan}: đĩa vàng`).toBeGreaterThanOrEqual(
          hep ? 6 : 9,
        );
        expect(banh.length, `${nhan}: bánh`).toBeGreaterThanOrEqual(hep ? 41 : 45);
        // 176: đầu màu phụ, kính sẫm liền một dải ôm hai mắt trắng, miệng một vạch, ăng ten và tai vàng
        const [dauM, sang, kinh, vM] = ["SUB", "WHITE", "GRIP", "GOLD"].map((r) => vt(176, r)) as [
          Diem[],
          Diem[],
          Diem[],
          Diem[],
        ];
        const yM = cao(sang);
        expect(
          [0, 1].map((i) => trong(sang, yM + i, w5)),
          `${nhan}: hai mắt`,
        ).toEqual([
          [-3, -2, 2, 3],
          [-3, -2, 2, 3],
        ]);
        expect(trong(sang, yM + 4, w5), `${nhan}: miệng`).toEqual([-3, -2, -1, 0, 1, 2, 3]);
        expect(
          [-1, 2].map((i) => trong(kinh, yM + i, w5).length),
          `${nhan}: dải kính`,
        ).toEqual([2 * w5 - 1, 2 * w5 - 1]);
        expect(trong(kinh, yM, w5), `${nhan}: sống kính`).toEqual(tm([-4, -1, 0, 1, 4]));
        expect([cot(vM, yM - 5), cot(kinh, yM - 4)], `${nhan}: ăng ten`).toEqual([[0], [0]]);
        if (!hep)
          expect(
            vM.filter((q) => Math.abs(q[0] - x0) > 4).length,
            `${nhan}: tai`,
          ).toBeGreaterThanOrEqual(2);
        expect(dauM.length, `${nhan}: đầu máy`).toBeGreaterThanOrEqual(hep ? 50 : 68);
        // 177: hai tai dài rời nhau lòng màu phụ, hai mắt sẫm, má màu phụ, mũi miệng, nơ vàng nút sẫm
        const [longT, hongT, samT, noT] = ["WHITE", "SUB", "GRIP", "GOLD"].map((r) =>
          vt(177, r),
        ) as [Diem[], Diem[], Diem[], Diem[]];
        const yH = cao(longT);
        expect(
          [0, 1, 2, 3].map((i) => trong(longT, yH + i, w5).filter((x) => Math.abs(x) < 2).length),
          `${nhan}: hai tai rời`,
        ).toEqual([0, 0, 0, 0]);
        expect(
          [1, 2, 3].map((i) => trong(hongT, yH + i, w5)),
          `${nhan}: lòng tai`,
        ).toEqual(Array(3).fill([-3, 3]));
        expect(
          [5, 6].map((i) => trong(samT, yH + i, w5)),
          `${nhan}: mắt thỏ`,
        ).toEqual([
          [-3, 3],
          [-3, 3],
        ]);
        expect(trong(hongT, yH + 7, w5), `${nhan}: má và mũi thỏ`).toEqual(tm([-4, -3, 0, 3, 4]));
        expect(
          [7, 8, 9].map((i) => trong(samT, yH + i, w5)),
          `${nhan}: miệng cười`,
        ).toEqual([[], [-2, 2], [-1, 0, 1]]);
        expect(trong(samT, yH + 11, w5), `${nhan}: nút nơ`).toEqual([0]);
        expect(cao(noT), `${nhan}: nơ dưới cằm`).toBe(yH + 10);
        expect(noT.length, `${nhan}: nơ thỏ`).toBeGreaterThanOrEqual(12);
        expect(longT.length, `${nhan}: lông thỏ`).toBeGreaterThanOrEqual(hep ? 50 : 58);
        // 178: đầu vịt ở bên trái có mắt sẫm, mỏ màu phụ chìa ra, cánh trắng trên mình vàng, sóng trắng bên dưới
        const [vit, moV, matV, nuocV] = ["GOLD", "SUB", "GRIP", "WHITE"].map((r) => vt(178, r)) as [
          Diem[],
          Diem[],
          Diem[],
          Diem[],
        ];
        const yV = cao(vit);
        expect(cot(matV, yV + 2), `${nhan}: mắt vịt`).toEqual([-3]);
        expect(trong(moV, yV + 4, w5), `${nhan}: mỏ vịt`).toEqual(tm([-4]));
        expect(
          tb(
            vit.filter((q) => q[1] < yV + 4),
            0,
          ) - x0,
          `${nhan}: đầu lệch trái`,
        ).toBeLessThan(0);
        expect(
          [7, 8].map((i) => trong(nuocV, yV + i, w5)),
          `${nhan}: cánh`,
        ).toEqual([
          [-2, -1, 0, 1],
          [-1, 0, 1, 2],
        ]);
        expect(trong(nuocV, yV + 10, w5), `${nhan}: đầu sóng`).toEqual(
          tm([-3, -2, -1, 0, 2, 3, 4]),
        );
        expect(trong(nuocV, yV + 11, w5).length, `${nhan}: mặt nước`).toBe(2 * w5 - 1);
        expect(vit.length, `${nhan}: mình vịt`).toBeGreaterThanOrEqual(hep ? 61 : 67);
      }
  });
});

describe("mũ 124-126", () => {
  const mu = (S: any, m: string, d: string) => diem(muTile(S, d, m).paint());
  it.each(CO)("%s: không cắt ở mép ô, chỉ màu quy ước, khác mọi mũ cũ, không che mắt", (_i, S) => {
    const T = headTileSize(S);
    const ok = new Set(["MAIN", "SUB", "WHITE", "GOLD", "GRIP", "LIP"].flatMap(dai));
    for (const d of DRAWN_DIRS) {
      const het = [
        ...MA_MU,
        ...MA_MU_TP2,
        ...MA_MU_TP3,
        ...MA_MU_TP4,
        ...MA_MU_TP5,
        ...MA_MU_TP6,
        ...MA_MU_TP7,
        ...MA_MU_TP8,
        ...MA_MU_TP9,
        ...MA_MU_TP10,
        ...MA_MU_TP11,
        ...MA_MU_TP12,
        ...MA_MU_TP13,
        ...MA_MU_TP14,
        ...MA_MU_TP15,
        ...MA_MU_TP16,
        ...MA_MU_TP17,
        ...MA_MU_TP18,
        ...MA_MU_TP19,
        ...MA_MU_TP20,
        ...MA_MU_TP21,
        ...MA_MU_TP22,
        ...MA_MU_TP23,
        ...MA_MU_TP24,
        ...MA_MU_TP25,
        ...MA_MU_TP26,
        ...MA_MU_TP27,
        ...MA_MU_TP28,
        ...MA_MU_TP29,
        ...MA_MU_TP30,
        ...MA_MU_TP31,
        ...MA_MU_TP32,
        ...MA_MU_TP33,
        ...MA_MU_TP34,
        ...MA_MU_TP35,
        ...MA_MU_TP36,
        ...MA_MU_TP37,
        ...MA_MU_TP38,
        ...MA_MU_TP39,
        ...TP.MA_MU_TP40,
      ].map((m) => mu(S, m, d));
      expect(new Set(het.map((p) => JSON.stringify(p))).size, d).toBe(126);
      for (const m of TP.MA_MU_TP40) {
        const p = mu(S, m, d);
        for (const [x, y, c] of p)
          if (!ok.has(c) || x < 1 || y < 1 || x > T.w - 2 || y > T.h - 2)
            expect.fail(`mũ ${m} ${d} (${x},${y})`);
        const o = new Set(p.map((q) => q[1] * T.w + q[0]));
        if (d !== "up")
          for (const f of MA_MAT)
            for (const [x, y] of cua(diem(matTile(S, d, 0, f).paint()), "EYE"))
              if (o.has(y * T.w + x)) expect.fail(`mũ ${m} che mắt ${f} ${d}`);
      }
    }
  });

  it.each(CO)("%s: nét riêng: mũ hề / đĩa bay / cây nến", (_i, S) => {
    const cao = (p: Diem[]) => Math.min(...p.map((q) => q[1]));
    for (const d of DRAWN_DIRS) {
      for (const m of TP.MA_MU_TP40) {
        const p = frameLayers(S, { ...(LOOKS as any).nu, mu: m, toc: 3 }, d, "idle", 0).parts as any; // prettier-ignore
        expect(p.hairBack.tu, `${m} ${d}: giấu búi tóc`).toBeGreaterThan(0);
      }
      const hangX = (p: Diem[], y: number) => p.filter((q) => q[1] === y);
      const rong = (p: Diem[]) => Math.max(...p.map((q) => q[0])) - Math.min(...p.map((q) => q[0]));
      const lay = (m: string, ...r: string[]) => r.map((k) => cua(mu(S, m, d), k));
      // điểm lòng, bỏ sắc viền
      const long = (p: Diem[], r: string) => p.filter((q) => q[2] !== dai(r)[3]);
      // 124: chỏm hai nửa hai màu (nhìn sau đổi bên), chuông vàng rời nhau hai bên thấp hơn đỉnh, băng trắng năm chấm
      const [nuaA, nuaB, chuong, bang_] = lay("124", "MAIN", "SUB", "GOLD", "WHITE") as [
        Diem[],
        Diem[],
        Diem[],
        Diem[],
      ];
      const s_ = d === "up" ? -1 : 1;
      const tren = (p: Diem[]) => p.filter((q) => q[1] < cao(bang_));
      expect((tb(tren(nuaB), 0) - tb(tren(nuaA), 0)) * s_, `${d}: hai nửa hai màu`).toBeGreaterThan(
        S.headR * 0.9,
      );
      expect(tren(nuaA).length, `${d}: nửa chính`).toBeGreaterThanOrEqual(d === "right" ? 39 : 33);
      expect(tren(nuaB).length, `${d}: nửa phụ`).toBeGreaterThanOrEqual(d === "right" ? 34 : 33);
      const gM = (tb(tren(nuaA), 0) + tb(tren(nuaB), 0)) / 2;
      for (const h of [-1, 1]) {
        const c_ = chuong.filter((q) => (q[0] + 0.5 - gM) * h > 0);
        expect(long(c_, "GOLD").length, `${d}: chuông ${h}`).toBeGreaterThanOrEqual(
          d === "right" ? 5 : 6,
        );
        expect(rong(long(c_, "GOLD")), `${d}: chuông gọn ${h}`).toBeLessThanOrEqual(4);
        expect((tb(c_, 0) - gM) * h, `${d}: chuông ở chót ${h}`).toBeGreaterThan(S.headR);
      }
      expect(cao(chuong) - cao(tren(nuaA)), `${d}: tai rủ xuống`).toBeGreaterThanOrEqual(3);
      const chamB = [...nuaA, ...nuaB].filter(
        (q) =>
          q[1] >= cao(bang_) &&
          q[2] === dai(nuaA.includes(q) ? "MAIN" : "SUB")[1] &&
          hangX(bang_, q[1]).some((v) => v[0] < q[0]) &&
          hangX(bang_, q[1]).some((v) => v[0] > q[0]),
      );
      expect(new Set(chamB.map((q) => q[0])).size, `${d}: chấm băng mũ`).toBe(5);
      // 125: vòm trắng hẹp trên thân dẹt bè ngang, năm đèn vàng một hàng trong thân, bụng màu phụ ở dưới
      const [vom, dia, den, bung] = lay("125", "WHITE", "MAIN", "GOLD", "SUB") as [
        Diem[],
        Diem[],
        Diem[],
        Diem[],
      ];
      expect(cao(vom), `${d}: vòm trên cùng`).toBeLessThan(cao(dia) - 2);
      expect(rong(dia) - rong(vom), `${d}: đĩa bè`).toBeGreaterThanOrEqual(d === "right" ? 8 : 10);
      expect(vom.length, `${d}: vòm`).toBeGreaterThanOrEqual(d === "right" ? 21 : 20);
      expect(dia.length, `${d}: thân đĩa`).toBeGreaterThanOrEqual(d === "right" ? 55 : 59);
      expect(
        [new Set(den.map((q) => q[0])).size, new Set(den.map((q) => q[1])).size],
        `${d}: năm đèn một hàng`,
      ).toEqual([5, 1]);
      expect(
        rong(hangX(dia, den[0]![1])) - rong(den),
        `${d}: đèn trong thân`,
      ).toBeGreaterThanOrEqual(2);
      expect(long(bung, "SUB").length, `${d}: bụng đĩa`).toBeGreaterThanOrEqual(
        d === "right" ? 11 : 10,
      );
      expect(tb(bung, 1), `${d}: bụng dưới thân`).toBeGreaterThan(tb(dia, 1) + 2);
      expect(rong(dia) - rong(bung), `${d}: bụng hẹp hơn thân`).toBeGreaterThanOrEqual(4);
      // 126: lửa vàng trên cùng, thân nến hẹp, hai giọt sáp dài ngắn khác nhau, đĩa nến rộng
      const [nen, sap, lua, diaN] = lay("126", "MAIN", "WHITE", "GOLD", "SUB") as [
        Diem[],
        Diem[],
        Diem[],
        Diem[],
      ];
      expect(cao(lua), `${d}: lửa trên cùng`).toBeLessThan(cao(sap) - 1);
      expect(long(lua, "GOLD").length, `${d}: lửa`).toBeGreaterThanOrEqual(d === "right" ? 7 : 10);
      expect(long(nen, "MAIN").length, `${d}: thân nến`).toBeGreaterThanOrEqual(
        d === "right" ? 18 : 22,
      );
      expect(rong(diaN) - rong(nen), `${d}: đĩa nến`).toBeGreaterThanOrEqual(6);
      const sau_ = (h: number) =>
        Math.max(
          ...long(sap, "WHITE")
            .filter((q) => (q[0] + 0.5 - tb(diaN, 0)) * h * s_ > 0)
            .map((q) => q[1]),
        );
      expect(sau_(-1) - sau_(1), `${d}: hai giọt so le`).toBeGreaterThanOrEqual(1);
      expect(sau_(1), `${d}: giọt ngắn vẫn chảy`).toBeGreaterThan(cao(long(sap, "WHITE")) + 1);
    }
  });
});

describe("áo choàng 81-82", () => {
  it.each(CO)(
    "%s: MỌI khung: không chạm mép, chỉ màu quy ước, khác nhau và khác món đợt ba tới ba mươi chín",
    (_i, S) => {
      const ok = new Set(["MAIN", "SUB", "WHITE", "GOLD", "GRIP"].flatMap(dai));
      moiKhung((g, d, a, f) => {
        const nhan = `${g} ${d} ${a} ${f}`;
        const ch = [
          "4",
          ...MA_CHOANG_TP3,
          ...MA_CHOANG_TP4,
          ...MA_CHOANG_TP5,
          ...MA_CHOANG_TP6,
          ...MA_CHOANG_TP7,
          ...MA_CHOANG_TP8,
          ...MA_CHOANG_TP9,
          ...MA_CHOANG_TP10,
          ...MA_CHOANG_TP11,
          ...MA_CHOANG_TP12,
          ...MA_CHOANG_TP13,
          ...MA_CHOANG_TP14,
          ...MA_CHOANG_TP15,
          ...MA_CHOANG_TP16,
          ...MA_CHOANG_TP17,
          ...MA_CHOANG_TP18,
          ...MA_CHOANG_TP19,
          ...MA_CHOANG_TP20,
          ...MA_CHOANG_TP21,
          ...MA_CHOANG_TP22,
          ...MA_CHOANG_TP23,
          ...MA_CHOANG_TP24,
          ...MA_CHOANG_TP25,
          ...MA_CHOANG_TP26,
          ...MA_CHOANG_TP27,
          ...MA_CHOANG_TP28,
          ...MA_CHOANG_TP29,
          ...MA_CHOANG_TP30,
          ...MA_CHOANG_TP31,
          ...MA_CHOANG_TP32,
          ...MA_CHOANG_TP33,
          ...MA_CHOANG_TP34,
          ...MA_CHOANG_TP35,
          ...MA_CHOANG_TP36,
          ...MA_CHOANG_TP37,
          ...MA_CHOANG_TP38,
          ...MA_CHOANG_TP39,
          ...TP.MA_CHOANG_TP40,
        ].map((m) => lop(S, { choang: m }, g, d, a, f, "cloak"));
        {
          const ds = ch;
          // nằm ngửa chỉ còn thấy cổ áo choàng: hai món cùng kiểu cổ được trùng (màu nhuộm vẫn khác)
          // ngồi thiền nhìn thẳng: vạt chỉ lộ vài điểm nền, hình ở lưng không thấy
          if (a !== "die" && !(a === "meditate" && d === "down"))
            expect(new Set(ds.map((p) => JSON.stringify(p))).size, nhan).toBe(77);
          for (const p of ds.slice(75))
            for (const q of p) if (!ok.has(q[2])) expect.fail(`${nhan} #${q[2].toString(16)}`);
        }
        for (const p of ch.slice(75))
          for (const [x, y] of p)
            if (x === 0 || x === S.W - 1 || y === 0) expect.fail(`choàng ${nhan} (${x},${y})`);
      });
    },
    60000,
  );

  it.each(CO)("%s: mũ liền một khối (kề cạnh) ở mọi hướng, không có hạt rời ngoài vỏ", (_i, S) => {
    for (const d of [...DRAWN_DIRS, "down_right", "up_right"])
      for (const m of TP.MA_MU_TP40) {
        const con = new Set(diem(muTile(S, d, m).paint()).map((q) => `${q[0]},${q[1]}`));
        const q = [[...con][0]!];
        con.delete(q[0]!);
        for (const p of q) {
          const [x, y] = p.split(",").map(Number) as [number, number];
          for (const n of [`${x + 1},${y}`, `${x - 1},${y}`, `${x},${y + 1}`, `${x},${y - 1}`])
            if (con.delete(n)) q.push(n);
        }
        expect([...con], `mũ ${m} ${d}`).toEqual([]);
      }
  });

  it.each(CO)("%s: mũ góc chéo không có điểm nào rời khỏi mũ", (_i, S) => {
    for (const d of ["down_right", "up_right"])
      for (const m of TP.MA_MU_TP40) {
        const p = diem(muTile(S, d, m).paint());
        const o = new Set(p.map((q) => `${q[0]},${q[1]}`));
        for (const [x, y] of p) {
          let ke = -1;
          for (const i of [-1, 0, 1])
            for (const j of [-1, 0, 1]) if (o.has(`${x + i},${y + j}`)) ke++;
          expect(ke, `mũ ${m} ${d} (${x},${y})`).toBeGreaterThan(0);
        }
      }
  });

  it.each(CO)(
    "%s: góc chéo: mỏ mép mũ không hàng nào thò ra so với nhìn thẳng, chấm băng mũ, đèn và giọt sáp dời theo góc",
    (_i, S) => {
      const o = (m: string, d: string) => diem(muTile(S, d, m).paint());
      for (const m of ["124", "125", "126"])
        for (const [d, g] of [
          ["down_right", "down"],
          ["up_right", "up"],
        ] as const) {
          // ngọn lá giữa của dứa dời theo góc nên được thò ra: chỉ xét phần vỏ trở xuống
          const boLa = (k: Diem[]) =>
            m === "109" ? k.filter((n) => n[1] >= Math.min(...cua(k, "MAIN").map((v) => v[1]))) : k;
          const [p, q] = [boLa(o(m, d)), boLa(o(m, g))];
          for (const y of new Set(p.map((k) => k[1]))) {
            const [a, b] = [p, q].map((k) => k.filter((n) => n[1] === y).map((n) => n[0]));
            expect(Math.min(...a!), `${m} ${d} hàng ${y}`).toBeGreaterThanOrEqual(Math.min(...b!));
            expect(Math.max(...a!), `${m} ${d} hàng ${y}`).toBeLessThanOrEqual(Math.max(...b!));
          }
        }
      // chấm, cửa tổ không đè lên viền: điểm ngoài cùng mỗi hàng luôn là sắc viền
      const vien = new Set(["MAIN", "SUB", "WHITE", "GOLD", "GRIP"].map((r) => dai(r)[3]));
      for (const m of ["124", "125", "126"])
        for (const d of [...DRAWN_DIRS, "down_right", "up_right"]) {
          const p = o(m, d);
          // viền đỉnh liền: điểm trên cùng mỗi cột cũng là sắc viền
          for (const x of new Set(p.map((q) => q[0]))) {
            const tren = p.filter((q) => q[0] === x).sort((a, b) => a[1] - b[1])[0]!;
            expect(vien.has(tren[2]), `${m} ${d} cột ${x}: viền trên`).toBe(true);
          }
          for (const y of new Set(p.map((q) => q[1]))) {
            const h = p.filter((q) => q[1] === y).sort((a, b) => a[0] - b[0]);
            for (const q of [h[0]!, h.at(-1)!])
              expect(vien.has(q[2]), `${m} ${d} (${q[0]},${y}) có viền`).toBe(true);
          }
        }
      // không điểm trống nào bị vây kín trong mũ (nhìn thủng qua nền)
      for (const m of ["124", "125", "126"])
        for (const d of [...DRAWN_DIRS, "down_right", "up_right"])
          expect(thung(o(m, d)), `${m} ${d}: thủng`).toEqual([]);
      // góc chéo: chấm băng mũ, đèn và giọt sáp dời về phía đi, thân đứng yên
      for (const [cheo, thang, s_] of [
        ["down_right", "down", 1],
        ["up_right", "up", -1],
      ] as const) {
        const x = (m: string, h: string, k: string) => tb(cua(o(m, h), k), 0);
        for (const [m, r, than] of [
          ["125", "GOLD", "SUB"],
          ["126", "WHITE", "SUB"],
        ] as const) {
          expect(
            (x(m, cheo, r) - x(m, thang, r)) * s_,
            `${m} ${cheo}: dời theo góc`,
          ).toBeGreaterThan(0.15);
          expect(
            Math.abs(x(m, cheo, than) - x(m, thang, than)),
            `${m} ${cheo}: thân đứng yên`,
          ).toBeLessThan(0.5);
          expect(cua(o(m, cheo), r).length, `${m} ${cheo}: không mất nét`).toBeGreaterThanOrEqual(
            cua(o(m, thang), r).length * 0.8,
          );
        }
        // chấm băng mũ: điểm màu chính / phụ có nền trắng ở cả hai bên cùng hàng
        const cham = (h: string) => { const p = o("124", h); const [t, m] = [cua(p, "WHITE"), cua(p, "MAIN", "SUB")]; return m.filter((q) => [-1, 1].every((i) => t.some((v) => v[1] === q[1] && (v[0] - q[0]) * i > 0))); }; // prettier-ignore
        expect(
          (tb(cham(cheo), 0) - tb(cham(thang), 0)) * s_,
          `124 ${cheo}: chấm dời theo góc`,
        ).toBeGreaterThan(0.15);
        expect(cham(cheo).length, `124 ${cheo}: đủ chấm`).toBe(cham(thang).length);
        expect(cua(o("124", cheo), "GOLD"), `124 ${cheo}: chuông đứng yên`).toEqual(
          cua(o("124", thang), "GOLD"),
        );
      }
    },
  );

  it.each(CO)("%s: nét riêng: đồng hồ cát / gấu trúc", (_i, S) => {
    for (const g of GIOI) {
      const J = skeleton(S, g, "up", "idle", 0) as any;
      const ch = (m: number) => lop(S, { choang: m }, g, "up", "idle", 0, "cloak").filter((q) => q[1] > J.shC.y + 6); // prettier-ignore
      const cao = (p: Diem[]) => Math.min(...p.map((q) => q[1]));
      const hang = (p: Diem[], y: number) =>
        p.filter((q) => q[1] === y).sort((a, b) => a[0] - b[0]);
      const rongH = (p: Diem[], y: number) => hang(p, y).at(-1)![0] - hang(p, y)[0]![0];
      // 81: hai nắp vàng trên dưới, thành kính trắng thắt ở giữa, cát màu phụ đầy trên, một dòng rồi ụ dưới
      const dh = ch(81);
      const [nap, kinh, cat] = [cua(dh, "GOLD"), cua(dh, "WHITE"), cua(dh, "SUB")];
      const yD = cao(nap);
      expect(
        [13, 14].map((i) => hang(nap, yD + i).length),
        `${g} nắp dưới`,
      ).toEqual([12, 14]);
      // ở 40x52 thân áo choàng hẹp nên nắp trên bị cắt hai đầu
      for (const i of [0, 1])
        expect(hang(nap, yD + i).length, `${g} nắp trên`).toBeGreaterThanOrEqual(9);
      expect(
        [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map((i) => rongH(kinh, yD + i)),
        `${g} eo kính`,
      ).toEqual([9, 9, 9, 7, 5, 3, 3, 5, 7, 9, 9]);
      expect(
        [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map((i) => hang(cat, yD + i).length),
        `${g} cát chảy`,
      ).toEqual([0, 8, 8, 6, 4, 2, 1, 1, 1, 5, 8]);
      // 82: hai tai sẫm rời nhau trên mặt trắng, quầng mắt sẫm có con ngươi trắng, mũi, miệng trễ, má màu phụ, nơ vàng
      const gt = ch(82);
      const [longG, samG, maG, noG] = [
        cua(gt, "WHITE"),
        cua(gt, "GRIP"),
        cua(gt, "SUB"),
        cua(gt, "GOLD"),
      ];
      const yG = cao(samG);
      const xG = (Math.min(...samG.map((q) => q[0])) + Math.max(...samG.map((q) => q[0]))) / 2;
      const Xg = (p: Diem[], i: number) => hang(p, yG + i).map((q) => q[0] - xG);
      // ở 40x52 thân áo choàng hẹp nên vành ngoài hai tai bị cắt
      if (S.W > 40)
        expect(
          [0, 1].map((i) => Xg(samG, i)),
          `${g} hai tai`,
        ).toEqual([
          [-5.5, -4.5, 4.5, 5.5],
          [-6.5, -5.5, -4.5, -3.5, 3.5, 4.5, 5.5, 6.5],
        ]);
      else
        expect(
          Xg(samG, 1).filter((x) => Math.abs(x) < 4),
          `${g} hai tai`,
        ).toEqual([-3.5, 3.5]);
      expect(
        [5, 6, 7, 8].map((i) => Xg(samG, i).length),
        `${g} quầng mắt`,
      ).toEqual([4, 6, 4, 4]);
      expect(
        Xg(longG, 7).filter((x) => Math.abs(x) === 3.5),
        `${g} con ngươi`,
      ).toEqual([-3.5, 3.5]);
      expect(
        [9, 10, 11].map((i) => Xg(samG, i)),
        `${g} mũi, miệng cười`,
      ).toEqual([
        [-0.5, 0.5],
        [-2.5, 2.5],
        [-1.5, -0.5, 0.5, 1.5],
      ]);
      expect(Xg(maG, 9), `${g} má`).toEqual([-5.5, -4.5, 4.5, 5.5]);
      expect(cao(noG), `${g} nơ dưới cằm`).toBe(yG + 13);
      expect(
        [13, 14].map((i) => Xg(noG, i).length),
        `${g} nơ`,
      ).toEqual([8, 6]);
      expect(longG.length, `${g} mặt gấu trúc`).toBeGreaterThanOrEqual(102);
    }
  });
});

describe("thẻ duyệt và tệp sinh", () => {
  it("tờ lớp và thẻ đã commit đúng bằng đầu ra của mã; gói game chưa có tệp nào của lô", () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "trang-phuc-40-"));
    try {
      writeTrangPhuc40(path.join(dir, "lop"));
      for (const S of SZ) {
        const [a, b] = [path.join(dir, "lop", S.id), repo(`docs/art/ngoai-hinh/trang-phuc-40/${S.id}`)]; // prettier-ignore
        const ds = fs.readdirSync(a).sort();
        expect(ds).toHaveLength(3 + 2 * (4 + 2));
        expect(fs.readdirSync(b).sort()).toEqual(ds);
        for (const f of ds) {
          expect(
            fs.readFileSync(path.join(b, f)).equals(fs.readFileSync(path.join(a, f))),
            `${S.id}/${f} lệch: chạy node client/scripts/avatar/gen-avatar.mjs`,
          ).toBe(true);
          expect(fs.existsSync(repo(`client/public/assets/avatar/${S.id}/${f}`)), f).toBe(false);
        }
      }
      writeTrangPhuc40TuLam(dir);
      const doc = (d: string) =>
        JSON.parse(fs.readFileSync(path.join(d, "manifest.json"), "utf-8"));
      const [moi, cu] = [doc(dir), doc(repo("docs/art/tu-lam"))];
      const the = theTrangPhuc40() as any[];
      expect(the.map((t) => t.ma)).toEqual([
        "YP-175", "YP-176", "YP-177", "YP-178", "MU-124", "MU-125", "MU-126", "AC-81", "AC-82",
      ]); // prettier-ignore
      for (const t of the) {
        expect(cu.ma[t.ma]).toEqual(moi.ma[t.ma]);
        expect(t.chu_thich.length, t.ma).toBeLessThanOrEqual(200);
        expect(t.chu_thich).not.toContain("undefined");
        expect(
          fs
            .readFileSync(repo(`docs/art/tu-lam/${t.ma}/T.png`))
            .equals(fs.readFileSync(path.join(dir, t.ma, "T.png"))),
          `${t.ma} lệch: chạy node client/scripts/avatar/the-trang-phuc-40.mjs`,
        ).toBe(true);
      }
    } finally {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  }, 60000);
});
