// Trang phục đợt ba mươi tám (QUYET_DINH_M3 mục 100.4, #2831): y phục 167-170, mũ 118-120, áo choàng 77-78.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { COSMETICS } from "../../../shared/src/cosmetics";
import { CHOANG } from "./ao-choang.mjs";
import { frameLayers, LOOKS, OUTFIT_BAC } from "./compose.mjs";
import { MA_OUTFIT_KD } from "./do-khoi-dau.mjs";
import { DRAWN_DIRS, SHEET_ANIMS, writeTrangPhuc38 } from "./gen-avatar.mjs";
import { headTileSize, MARKER, RAMP } from "./layers.mjs";
import { MA_MAT, matTile } from "./mat.mjs";
import { MA_MU, muTile } from "./mu.mjs";
import { SIZES, skeleton } from "./rig.mjs";
import { MA_SHOP } from "./shop.mjs";
import { theTrangPhuc38, writeTrangPhuc38TuLam } from "./the-trang-phuc-38.mjs";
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
import * as TP from "./trang-phuc-38.mjs";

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

const day = (p: Diem[]) => Math.max(...p.map((q) => q[1]));
const moiKhung = (fn: (g: string, d: string, a: string, f: number) => void) => {
  for (const g of GIOI)
    for (const d of DRAWN_DIRS)
      for (const [a, n] of Object.entries(SHEET_ANIMS))
        for (let f = 0; f < (n as number); f++) fn(g, d, a, f);
};

const O = [
  ["outfit", TP.OUTFITS_TP38, TP.OUTFITS_TP38_MAU, [167, 168, 169, 170], [...MA_OUTFIT_TP37, ...MA_OUTFIT_TP36, ...MA_OUTFIT_TP35, ...MA_OUTFIT_TP34, ...MA_OUTFIT_TP33, ...MA_OUTFIT_TP32, ...MA_OUTFIT_TP31, ...MA_OUTFIT_TP30, ...MA_OUTFIT_TP29, ...MA_OUTFIT_TP28, ...MA_OUTFIT_TP27, ...MA_OUTFIT_TP26, ...MA_OUTFIT_TP25, ...MA_OUTFIT_TP24, ...MA_OUTFIT_TP23, ...MA_OUTFIT_TP22, ...MA_OUTFIT_TP21, ...MA_OUTFIT_TP20, ...MA_OUTFIT_TP19, ...MA_OUTFIT_TP18, ...MA_OUTFIT_TP17, ...MA_OUTFIT_TP16, ...MA_OUTFIT_TP15, ...MA_OUTFIT_TP14, ...MA_OUTFIT_TP13, ...MA_OUTFIT_TP12, ...MA_OUTFIT_TP11, ...MA_OUTFIT_TP10, ...MA_OUTFIT_TP9, ...MA_OUTFIT_TP8, ...MA_OUTFIT_TP7, ...MA_OUTFIT_TP6, ...MA_OUTFIT_TP5, ...MA_OUTFIT_TP4, ...MA_OUTFIT_TP3, ...MA_OUTFIT_TP2, ...MA_OUTFIT_KD, ...MA_SHOP.outfit!]],
  ["hat", TP.MU_TP38, TP.MU_TP38_MAU, [118, 119, 120], [...MA_MU_TP37, ...MA_MU_TP36, ...MA_MU_TP35, ...MA_MU_TP34, ...MA_MU_TP33, ...MA_MU_TP32, ...MA_MU_TP31, ...MA_MU_TP30, ...MA_MU_TP29, ...MA_MU_TP28, ...MA_MU_TP27, ...MA_MU_TP26, ...MA_MU_TP25, ...MA_MU_TP24, ...MA_MU_TP23, ...MA_MU_TP22, ...MA_MU_TP21, ...MA_MU_TP20, ...MA_MU_TP19, ...MA_MU_TP18, ...MA_MU_TP17, ...MA_MU_TP16, ...MA_MU_TP15, ...MA_MU_TP14, ...MA_MU_TP13, ...MA_MU_TP12, ...MA_MU_TP11, ...MA_MU_TP10, ...MA_MU_TP9, ...MA_MU_TP8, ...MA_MU_TP7, ...MA_MU_TP6, ...MA_MU_TP5, ...MA_MU_TP4, ...MA_MU, ...MA_MU_TP2, ...MA_MU_TP3]],
  ["cloak", TP.CHOANG_TP38, TP.CHOANG_TP38_MAU, [77, 78], [...MA_CHOANG_TP37, ...MA_CHOANG_TP36, ...MA_CHOANG_TP35, ...MA_CHOANG_TP34, ...MA_CHOANG_TP33, ...MA_CHOANG_TP32, ...MA_CHOANG_TP31, ...MA_CHOANG_TP30, ...MA_CHOANG_TP29, ...MA_CHOANG_TP28, ...MA_CHOANG_TP27, ...MA_CHOANG_TP26, ...MA_CHOANG_TP25, ...MA_CHOANG_TP24, ...MA_CHOANG_TP23, ...MA_CHOANG_TP22, ...MA_CHOANG_TP21, ...MA_CHOANG_TP20, ...MA_CHOANG_TP19, ...MA_CHOANG_TP18, ...MA_CHOANG_TP17, ...MA_CHOANG_TP16, ...MA_CHOANG_TP15, ...MA_CHOANG_TP14, ...MA_CHOANG_TP13, ...MA_CHOANG_TP12, ...MA_CHOANG_TP11, ...MA_CHOANG_TP10, ...MA_CHOANG_TP9, ...MA_CHOANG_TP8, ...MA_CHOANG_TP7, ...MA_CHOANG_TP6, ...MA_CHOANG_TP5, ...MA_CHOANG_TP4, ...MA_CHOANG_TP3, ...MA_CHOANG_TP2, ...Object.keys(CHOANG), ...MA_SHOP.cloak!]],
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

describe("y phục 167-170", () => {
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
        ];
        const ma = [...(f ? [] : cu), ...TP.MA_OUTFIT_TP38];
        const hinh = ma.map((o: string) => lop(S, { outfit: o }, g, d, a, f));
        expect(new Set(hinh.map((p) => JSON.stringify(p))).size, nhan).toBe(ma.length);
        const ngoi = a === "meditate" || a === "die";
        hinh.slice(-4).forEach((p, i) => {
          for (const [x, y, c] of p)
            if (!ok.has(c) || x === 0 || x === S.W - 1 || y === 0 || (!ngoi && y === S.H - 1))
              expect.fail(`${TP.MA_OUTFIT_TP38[i]} ${nhan}: (${x},${y}) #${c.toString(16)}`);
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
      for (const m of [167, 168, 169, 170]) {
        expect(lo(m, g, "idle", 0), `${m} ${g}`).toBeLessThanOrEqual(3);
        const di = Array.from({ length: 6 }, (_, f) => lo(m, g, "walk", f));
        expect(Math.max(...di), `${m} ${g} đi`).toBeGreaterThanOrEqual(2);
      }
    }
  });

  it.each(CO)("%s: nét riêng: dê con / trai ngọc / bát mì / quả bơ", (_i, S) => {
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

        const sac = (p: Diem[], r: string, i: number) => p.filter((q) => q[2] === dai(r)[i]);
        const vt = (m: number, r: string) =>
          cua(
            con(m).filter((q) => q[1] > S.ground - 15),
            r,
          );
        const cot = (p: Diem[], y: number) => hang(p, y).map((q) => q[0] - x0);
        const trong = (p: Diem[], y: number, n: number) => cot(p, y).filter((x) => Math.abs(x) < n);
        // 167: mặt trắng, mắt nhỏ cao hai điểm, mõm màu phụ có hai lỗ mũi, chòm râu trắng nhọn, hai sừng vàng trên mắt
        const [de, deT, deN, deV] = ["SUB", "WHITE", "GRIP", "GOLD"].map((r) => vt(167, r)) as [
          Diem[],
          Diem[],
          Diem[],
          Diem[],
        ];
        const yM = cao(deN);
        for (const i of [0, 1]) expect(cot(deN, yM + i), `${nhan}: mắt dê ${i}`).toEqual([-2, 2]);
        expect(cot(deN, yM + 4), `${nhan}: lỗ mũi dê`).toEqual([-1, 1]);
        for (const i of [3, 5])
          expect(trong(de, yM + i, 3), `${nhan}: mõm dê ${i}`).toEqual([-2, -1, 0, 1, 2]);
        expect(
          [6, 7].map((i) => trong(deT, yM + i, 4)),
          `${nhan}: chòm râu`,
        ).toEqual([[-1, 0, 1], [0]]);
        expect(deT.length, `${nhan}: mặt dê`).toBeGreaterThanOrEqual(40);
        for (const h of [-1, 1]) {
          const sung = deV.filter((q) => (q[0] - x0) * h > 0);
          expect(sung.length, `${nhan}: sừng dê ${h}`).toBeGreaterThanOrEqual(hep ? 0 : 5);
          expect(day(sung), `${nhan}: sừng trên mắt ${h}`).toBeLessThan(yM);
          if (hep) continue;
          expect(
            de.filter((q) => (q[0] - x0) * h > 3 && q[1] <= yM + 1).length,
            `${nhan}: tai cụp ${h}`,
          ).toBeGreaterThanOrEqual(3);
        }
        // 168: ngọc trắng tròn giữa lòng vỏ sẫm, hai nửa vỏ màu phụ khía rãnh trên và dưới
        const [vo, ngoc, long_] = ["SUB", "WHITE", "GRIP"].map((r) => vt(168, r)) as [
          Diem[],
          Diem[],
          Diem[],
        ];
        const yN = cao(ngoc);
        expect(
          [0, 1, 2, 3].map((i) => cot(ngoc, yN + i).length),
          `${nhan}: ngọc tròn`,
        ).toEqual([3, 5, 5, 3]);
        expect(day(ngoc), `${nhan}: ngọc bốn hàng`).toBe(yN + 3);
        for (const i of [-1, 4])
          expect(trong(long_, yN + i, 4), `${nhan}: lòng vỏ ${i}`).toEqual([
            -3, -2, -1, 0, 1, 2, 3,
          ]);
        for (const i of [0, 1, 2, 3])
          expect(
            trong(long_, yN + i, 5).length,
            `${nhan}: ngọc nằm trên nền sẫm ${i}`,
          ).toBeGreaterThanOrEqual(4);
        const ranh = hang(vo, yN - 2)
          .filter((q) => Math.abs(q[0] - x0) < 5)
          .sort((a, b) => a[0] - b[0]);
        expect(
          ranh.filter((q, i) => i && q[2] !== ranh[i - 1]![2]).length,
          `${nhan}: rãnh vỏ`,
        ).toBeGreaterThanOrEqual(4);
        expect(
          vo.filter((q) => q[1] < yN - 1 && Math.abs(q[0] - x0) < 5).length,
          `${nhan}: nửa vỏ trên`,
        ).toBeGreaterThanOrEqual(hep ? 29 : 32);
        expect(
          vo.filter((q) => q[1] > yN + 4 && Math.abs(q[0] - x0) < 5).length,
          `${nhan}: nửa vỏ dưới`,
        ).toBeGreaterThanOrEqual(hep ? 23 : 27);
        // 169: vành bát màu phụ, sợi mì vàng xen hai sắc đầy trên vành, đôi đũa trắng chéo, hoa văn đứt đoạn quanh bát
        const [men, bat, soi] = ["SUB", "WHITE", "GOLD"].map((r) => vt(169, r)) as [
          Diem[],
          Diem[],
          Diem[],
        ];
        const yV = day(soi) + 1;
        expect(trong(men, yV, 5).length, `${nhan}: vành bát`).toBe(9);
        const hs = hang(soi, yV - 1)
          .filter((q) => Math.abs(q[0] - x0) < 4)
          .sort((a, b) => a[0] - b[0]);
        for (const [i, q] of hs.entries())
          if (i) expect(q[2], `${nhan}: sợi mì xen sắc`).not.toBe(hs[i - 1]![2]);
        expect(
          soi.filter((q) => Math.abs(q[0] - x0) < 5).length,
          `${nhan}: sợi mì`,
        ).toBeGreaterThanOrEqual(hep ? 24 : 26);
        expect(trong(bat, yV - 2, 5), `${nhan}: đũa cắm vào mì`).toEqual([0, 2]);
        if (!hep) expect(trong(bat, yV - 6, 6)[0], `${nhan}: đũa chéo ra ngoài`).toBe(3);
        expect(trong(men, yV + 2, 5), `${nhan}: hoa văn bát`).toEqual([-4, -2, -1, 1, 2, 4]);
        expect(
          bat.filter((q) => q[1] > yV && Math.abs(q[0] - x0) < 5).length,
          `${nhan}: thân bát`,
        ).toBeGreaterThanOrEqual(hep ? 29 : 30);
        // 170: ruột vàng nở dần từ cuống, hột nâu tròn năm hàng có vệt sáng, vỏ màu phụ bọc quanh
        const [voB, sangB, hot, ruot] = ["SUB", "WHITE", "GRIP", "GOLD"].map((r) => vt(170, r)) as [
          Diem[],
          Diem[],
          Diem[],
          Diem[],
        ];
        const yH = cao(hot);
        expect(
          [4, 2, 1].map((i) => trong(ruot, yH - i, 6).length),
          `${nhan}: ruột nở dần`,
        ).toEqual([3, 5, 7]);
        expect(
          [0, 1, 2, 3, 4].map((i) => cot(hot, yH + i).length),
          `${nhan}: hột tròn`,
        ).toEqual([3, 4, 5, 5, 3]);
        expect(cot(sangB, yH + 1), `${nhan}: vệt sáng trên hột`).toEqual([-1]);
        expect(trong(voB, yH - 5, 4), `${nhan}: vỏ bọc đỉnh`).toEqual([-1, 0, 1]);
        for (const i of [4, 3, 2])
          expect(trong(voB, yH - i, 6).length, `${nhan}: vỏ hai bên ${i}`).toBe(2);
        expect(ruot.length, `${nhan}: ruột bơ`).toBeGreaterThanOrEqual(47);
        expect(
          voB.filter((q) => Math.abs(q[0] - x0) < 5).length,
          `${nhan}: vỏ bơ`,
        ).toBeGreaterThanOrEqual(hep ? 23 : 24);
      }
  });
});

describe("mũ 118-120", () => {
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
        ...TP.MA_MU_TP38,
      ].map((m) => mu(S, m, d));
      expect(new Set(het.map((p) => JSON.stringify(p))).size, d).toBe(120);
      for (const m of TP.MA_MU_TP38) {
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

  it.each(CO)("%s: nét riêng: ống chỉ / cuộn len / tổ chim", (_i, S) => {
    const cao = (p: Diem[]) => Math.min(...p.map((q) => q[1]));
    for (const d of DRAWN_DIRS) {
      for (const m of TP.MA_MU_TP38) {
        const p = frameLayers(S, { ...(LOOKS as any).nu, mu: m, toc: 3 }, d, "idle", 0).parts as any; // prettier-ignore
        expect(p.hairBack.tu, `${m} ${d}: giấu búi tóc`).toBeGreaterThan(0);
      }
      const hangX = (p: Diem[], y: number) => p.filter((q) => q[1] === y);
      const rong = (p: Diem[]) => Math.max(...p.map((q) => q[0])) - Math.min(...p.map((q) => q[0]));
      const lay = (m: string, ...r: string[]) => r.map((k) => cua(mu(S, m, d), k));
      const doan = (p: Diem[], y: number) =>
        hangX(p, y)
          .map((q) => q[0])
          .sort((a, b) => a - b)
          .filter((x, i, a) => !i || x - a[i - 1]! > 1).length;
      // điểm lòng, bỏ sắc viền
      const long = (p: Diem[], r: string) => p.filter((q) => q[2] !== dai(r)[3]);
      // 118: hai đĩa gỗ màu phụ kẹp thân chỉ thót vào giữa, vòng chỉ sáng tối xen hàng, một đầu chỉ vàng thả bên phải
      const [chi, dia, dauC] = lay("118", "MAIN", "SUB", "GOLD") as [Diem[], Diem[], Diem[]];
      const [chiL, diaL] = [long(chi, "MAIN"), long(dia, "SUB")];
      expect(cao(diaL), `${d}: đĩa trên`).toBeLessThan(cao(chiL));
      expect(day(dia), `${d}: đĩa dưới`).toBeGreaterThan(day(chiL));
      const [dT, dD] = [dia.filter((q) => q[1] < cao(chiL)), dia.filter((q) => q[1] > day(chiL))];
      for (const [ten, p] of [
        ["trên", dT],
        ["dưới", dD],
      ] as const)
        expect(rong(p) - rong(chi), `${d}: đĩa ${ten} chìa ra`).toBeGreaterThanOrEqual(2);
      expect(long(dT, "SUB").length, `${d}: lòng đĩa trên`).toBeGreaterThanOrEqual(20);
      expect(chi.length, `${d}: thân chỉ`).toBeGreaterThanOrEqual(d === "right" ? 41 : 37);
      const trai = [...new Set(chiL.map((q) => q[1]))]
        .sort((a, b) => a - b)
        .map((y) =>
          dai("MAIN").indexOf(hangX(chiL, y).find((q) => q[0] === Math.round(tb(chi, 0)) - 2)![2]),
        );
      expect(trai.length, `${d}: ít nhất ba vòng chỉ`).toBeGreaterThanOrEqual(3);
      // hàng cuối luôn sẫm vì giáp đĩa dưới
      for (const [i, k] of trai.slice(0, -1).entries())
        if (i) expect(k, `${d}: vòng chỉ xen sắc`).not.toBe(trai[i - 1]);
      expect(new Set(dauC.map((q) => q[0])).size, `${d}: một đầu chỉ`).toBe(1);
      expect(dauC.length, `${d}: đầu chỉ`).toBeGreaterThanOrEqual(4);
      expect(tb(dauC, 0) - tb(chi, 0), `${d}: đầu chỉ bên phải`).toBeGreaterThan(1);
      // 119: cuộn tròn phình giữa, vân sợi sẫm chéo hai chiều, hai que vàng phía sau ló lên, toả ra hai bên
      const [len, que] = lay("119", "MAIN", "GOLD") as [Diem[], Diem[]];
      const giuaL = Math.round((cao(len) + day(len)) / 2);
      expect(
        rong(hangX(len, giuaL)) - rong(hangX(len, cao(len))),
        `${d}: đỉnh cuộn bo`,
      ).toBeGreaterThanOrEqual(3);
      expect(
        rong(hangX(len, giuaL)) - rong(hangX(len, day(len))),
        `${d}: đáy cuộn thót`,
      ).toBeGreaterThanOrEqual(1);
      const coL = new Set(len.map((q) => `${q[0]},${q[1]}`));
      const van = len.filter(
        (q) =>
          q[2] === dai("MAIN")[3] &&
          [
            [1, 0],
            [-1, 0],
            [0, 1],
            [0, -1],
          ].every(([i, j]) => coL.has(`${q[0] + i!},${q[1] + j!}`)),
      );
      expect(van.length, `${d}: vân sợi`).toBeGreaterThanOrEqual(d === "right" ? 15 : 16);
      const cheo = (h: number) =>
        van.filter((q) => van.some((v) => v[0] === q[0] + h && v[1] === q[1] + 1)).length;
      for (const h of [-1, 1]) expect(cheo(h), `${d}: vân chéo ${h}`).toBeGreaterThanOrEqual(1);
      expect(len.length, `${d}: cuộn len`).toBeGreaterThanOrEqual(d === "right" ? 95 : 92);
      expect(que.length, `${d}: que đan`).toBeGreaterThanOrEqual(18);
      expect(cao(que), `${d}: que cao hơn cuộn`).toBeLessThan(cao(len) - 1);
      expect(doan(que, cao(len) - 1), `${d}: hai que rời nhau`).toBe(2);
      expect(
        rong(hangX(que, cao(que))) - rong(hangX(que, cao(len) - 1)),
        `${d}: que toả ra`,
      ).toBeGreaterThanOrEqual(2);
      expect(
        Math.abs(
          (Math.max(...que.map((q) => q[0])) + Math.min(...que.map((q) => q[0]))) / 2 - tb(len, 0),
        ),
        `${d}: que cân hai bên`,
      ).toBeLessThan(1);
      expect(long(que, "GOLD").length, `${d}: lõi que sáng`).toBeGreaterThanOrEqual(4);
      // 120: quả trứng trắng có đốm giữa hai quả màu phụ thấp hơn, vành rơm rộng, thót đáy, que rơm sáng tối
      const [to_, trung, giuaT] = lay("120", "MAIN", "SUB", "WHITE") as [Diem[], Diem[], Diem[]];
      expect(cao(giuaT), `${d}: trứng giữa cao nhất`).toBeLessThan(cao(trung));
      expect(giuaT.length, `${d}: trứng giữa`).toBeGreaterThanOrEqual(d === "right" ? 21 : 22);
      const xT = tb(giuaT, 0);
      for (const h of [-1, 1]) {
        const e = long(trung, "SUB").filter((q) => (q[0] - xT) * h > 3);
        expect(e.length, `${d}: trứng bên ${h}`).toBeGreaterThanOrEqual(d === "right" ? 3 : 4);
      }
      const coT = new Set(giuaT.map((q) => `${q[0]},${q[1]}`));
      expect(
        trung.filter((q) => coT.has(`${q[0] - 1},${q[1]}`) && coT.has(`${q[0] + 1},${q[1]}`))
          .length,
        `${d}: đốm trứng`,
      ).toBe(2);
      expect(cao(long(to_, "MAIN")), `${d}: tổ dưới trứng`).toBeGreaterThan(cao(trung) + 1);
      expect(
        rong(to_) - rong([...trung, ...giuaT]),
        `${d}: tổ rộng hơn trứng`,
      ).toBeGreaterThanOrEqual(2);
      expect(rong(to_) - rong(hangX(to_, day(to_))), `${d}: tổ thót đáy`).toBeGreaterThanOrEqual(1);
      const coR = new Set(to_.map((q) => `${q[0]},${q[1]}`));
      const lot = to_.filter((q) =>
        [
          [1, 0],
          [-1, 0],
          [0, 1],
          [0, -1],
        ].every(([i, j]) => coR.has(`${q[0] + i!},${q[1] + j!}`)),
      );
      expect(
        lot.filter((q) => q[2] === dai("MAIN")[3]).length,
        `${d}: que rơm sẫm`,
      ).toBeGreaterThanOrEqual(5);
      expect(
        lot.filter((q) => q[2] === dai("MAIN")[0]).length,
        `${d}: que rơm sáng`,
      ).toBeGreaterThanOrEqual(d === "right" ? 6 : 5);
    }
  });
});

describe("áo choàng 77-78", () => {
  it.each(CO)(
    "%s: MỌI khung: không chạm mép, chỉ màu quy ước, khác nhau và khác món đợt ba tới ba mươi bảy",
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
          ...TP.MA_CHOANG_TP38,
        ].map((m) => lop(S, { choang: m }, g, d, a, f, "cloak"));
        {
          const ds = ch;
          // nằm ngửa chỉ còn thấy cổ áo choàng: hai món cùng kiểu cổ được trùng (màu nhuộm vẫn khác)
          // ngồi thiền nhìn thẳng: vạt chỉ lộ vài điểm nền, hình ở lưng không thấy
          if (a !== "die" && !(a === "meditate" && d === "down"))
            expect(new Set(ds.map((p) => JSON.stringify(p))).size, nhan).toBe(73);
          for (const p of ds.slice(71))
            for (const q of p) if (!ok.has(q[2])) expect.fail(`${nhan} #${q[2].toString(16)}`);
        }
        for (const p of ch.slice(71))
          for (const [x, y] of p)
            if (x === 0 || x === S.W - 1 || y === 0) expect.fail(`choàng ${nhan} (${x},${y})`);
      });
    },
    60000,
  );

  it.each(CO)("%s: mũ liền một khối (kề cạnh) ở mọi hướng, không có hạt rời ngoài vỏ", (_i, S) => {
    for (const d of [...DRAWN_DIRS, "down_right", "up_right"])
      for (const m of TP.MA_MU_TP38) {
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
      for (const m of TP.MA_MU_TP38) {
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
    "%s: góc chéo: mỏ mép mũ không hàng nào thò ra so với nhìn thẳng, đầu chỉ, que đan và đốm trứng dời theo góc",
    (_i, S) => {
      const o = (m: string, d: string) => diem(muTile(S, d, m).paint());
      for (const m of ["118", "119", "120"])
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
      for (const m of ["118", "119", "120"])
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
      for (const m of ["118", "119", "120"])
        for (const d of [...DRAWN_DIRS, "down_right", "up_right"])
          expect(thung(o(m, d)), `${m} ${d}: thủng`).toEqual([]);
      // góc chéo: đầu chỉ, que đan và đốm trứng dời một điểm về phía đi, phần thân đứng yên
      const rong = (p: Diem[]) => Math.max(...p.map((q) => q[0])) - Math.min(...p.map((q) => q[0]));
      for (const [cheo, thang, s_] of [
        ["down_right", "down", 1],
        ["up_right", "up", -1],
      ] as const) {
        const x = (m: string, h: string, k: string) =>
          tb(
            cua(o(m, h), k).filter((q) => q[2] !== dai(k)[3]),
            0,
          );
        // hai đốm trên quả trứng giữa (điểm màu phụ kẹp giữa hai điểm trắng)
        const dom = (h: string) => {
          const co = new Set(cua(o("120", h), "WHITE").map((q) => `${q[0]},${q[1]}`));
          return cua(o("120", h), "SUB")
            .filter((q) => co.has(`${q[0] - 1},${q[1]}`) && co.has(`${q[0] + 1},${q[1]}`))
            .sort((a, b) => a[1] - b[1]);
        };
        expect(dom(cheo).length, `120 ${cheo}: còn đốm`).toBeGreaterThanOrEqual(1);
        expect(
          (dom(cheo).at(-1)![0] - dom(thang).at(-1)![0]) * s_,
          `120 ${cheo}: đốm dời theo góc`,
        ).toBeGreaterThan(0.15);
        // que đan thu lại theo góc, vẫn đủ hai que
        expect(rong(cua(o("119", cheo), "GOLD")), `119 ${cheo}: que thu lại`).toBeLessThan(
          rong(cua(o("119", thang), "GOLD")),
        );
        for (const [m, r, than] of [["118", "GOLD", "SUB"]] as const) {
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
      }
    },
  );

  it.each(CO)("%s: nét riêng: bánh lái / phong thư", (_i, S) => {
    for (const g of GIOI) {
      const J = skeleton(S, g, "up", "idle", 0) as any;
      const ch = (m: number) => lop(S, { choang: m }, g, "up", "idle", 0, "cloak").filter((q) => q[1] > J.shC.y + 6); // prettier-ignore
      const cao = (p: Diem[]) => Math.min(...p.map((q) => q[1]));
      const hang = (p: Diem[], y: number) =>
        p.filter((q) => q[1] === y).sort((a, b) => a[0] - b[0]);
      const rongH = (p: Diem[], y: number) => hang(p, y).at(-1)![0] - hang(p, y)[0]![0];
      const long = (p: Diem[], r: string) => p.filter((q) => q[2] !== dai(r)[3]);
      // 77: trục vàng vuông viền màu phụ, vành gỗ tròn, tám tay cầm (bốn thẳng, bốn chéo) đối xứng trên dưới
      const bl = ch(77);
      const [go, truc, vongT] = [cua(bl, "GRIP"), cua(bl, "GOLD"), long(cua(bl, "SUB"), "SUB")];
      const yT = cao(truc);
      const xT = tb(truc, 0);
      const X = (p: Diem[], y: number) => hang(p, y).map((q) => q[0] - xT);
      expect(
        [0, 1].map((i) => X(truc, yT + i)),
        `${g} trục bánh lái`,
      ).toEqual([
        [-0.5, 0.5],
        [-0.5, 0.5],
      ]);
      const gan = vongT.filter((q) => Math.abs(q[0] - xT) < 2 && q[1] >= yT - 1 && q[1] <= yT + 2);
      expect(gan.length, `${g} vòng trục`).toBe(8);
      for (const y of [yT - 7, yT + 8])
        if (hang(go, y).length) expect(X(go, y), `${g} tay cầm đứng`).toEqual([-0.5, 0.5]);
      // vạt áo ở 40x52 hẹp hơn hai tay cầm chéo phía trên
      for (const y of S.W > 40 ? [yT - 6, yT + 7] : [yT + 7])
        expect(X(go, y), `${g} tay cầm chéo`).toEqual([-5.5, -0.5, 0.5, 5.5]);
      for (const y of [yT - 5, yT + 6])
        expect(X(go, y), `${g} tay cầm nối vành`).toEqual([
          -4.5, -2.5, -1.5, -0.5, 0.5, 1.5, 2.5, 4.5,
        ]);
      for (const y of [yT - 4, yT + 5])
        expect(X(go, y), `${g} vành bánh lái`).toEqual([
          -3.5, -2.5, -1.5, -0.5, 0.5, 1.5, 2.5, 3.5,
        ]);
      for (const y of [yT - 1, yT + 2])
        expect(X(go, y), `${g} khe nan`).toEqual([-5.5, -4.5, -1.5, 1.5, 4.5, 5.5]);
      for (const y of [yT - 3, yT - 2, yT + 3, yT + 4])
        expect(X(go, y).length, `${g} vành và nan ${y - yT}`).toBe(8);
      for (const h of [-1, 1])
        expect(
          X(go, yT).filter((x) => x * h > 0).length,
          `${g} tay cầm ngang ${h}`,
        ).toBeGreaterThanOrEqual(5);
      // 78: phong bì trắng có mép gấp hình chữ V, dấu sáp hình trái tim màu phụ, dây vàng ngang qua dấu
      const pt = ch(78);
      const [giay, tim, dayV] = [cua(pt, "WHITE"), long(cua(pt, "SUB"), "SUB"), cua(pt, "GOLD")];
      const yS = cao(tim);
      expect(
        [0, 1, 2, 3, 4, 5].map((i) => hang(tim, yS + i).length),
        `${g} trái tim`,
      ).toEqual([4, 7, 7, 5, 3, 1]);
      const xS = hang(tim, yS + 5)[0]![0];
      expect(
        hang(tim, yS).map((q) => q[0] - xS),
        `${g} khe tim`,
      ).toEqual([-2, -1, 1, 2]);
      expect([...new Set(dayV.map((q) => q[1]))], `${g} dây ngang`).toEqual([yS + 2]);
      for (const h of [-1, 1])
        expect(
          dayV.filter((q) => (q[0] - xS) * h > 0).length,
          `${g} dây ${h}`,
        ).toBeGreaterThanOrEqual(2);
      const bong = giay.filter((q) => q[2] === dai("WHITE")[2]);
      // hàng nếp đầu ở 40x52 sát mép vạt nên không xét
      const bn = S.W > 40 ? [3, 2, 1] : [2, 1];
      const nep = bn.map((i) => hang(bong, yS - i).map((q) => q[0] - xS));
      expect(
        nep.map((v) => Math.max(...v.filter((x) => x < 0))),
        `${g} nếp trái`,
      ).toEqual([-6, -5, -4].slice(-bn.length));
      expect(
        nep.map((v) => Math.min(...v.filter((x) => x > 0))),
        `${g} nếp phải`,
      ).toEqual([5, 4, 3].slice(-bn.length));
      expect(giay.length, `${g} phong bì`).toBeGreaterThanOrEqual(125);
      expect(rongH(giay, yS + 4) + 1, `${g} bề ngang phong bì`).toBeGreaterThanOrEqual(12);
    }
  });
});

describe("thẻ duyệt và tệp sinh", () => {
  it("tờ lớp và thẻ đã commit đúng bằng đầu ra của mã; gói game chưa có tệp nào của lô", () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "trang-phuc-38-"));
    try {
      writeTrangPhuc38(path.join(dir, "lop"));
      for (const S of SZ) {
        const [a, b] = [path.join(dir, "lop", S.id), repo(`docs/art/ngoai-hinh/trang-phuc-38/${S.id}`)]; // prettier-ignore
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
      writeTrangPhuc38TuLam(dir);
      const doc = (d: string) =>
        JSON.parse(fs.readFileSync(path.join(d, "manifest.json"), "utf-8"));
      const [moi, cu] = [doc(dir), doc(repo("docs/art/tu-lam"))];
      const the = theTrangPhuc38() as any[];
      expect(the.map((t) => t.ma)).toEqual([
        "YP-167", "YP-168", "YP-169", "YP-170", "MU-118", "MU-119", "MU-120", "AC-77", "AC-78",
      ]); // prettier-ignore
      for (const t of the) {
        expect(cu.ma[t.ma]).toEqual(moi.ma[t.ma]);
        expect(t.chu_thich.length, t.ma).toBeLessThanOrEqual(200);
        expect(t.chu_thich).not.toContain("undefined");
        expect(
          fs
            .readFileSync(repo(`docs/art/tu-lam/${t.ma}/T.png`))
            .equals(fs.readFileSync(path.join(dir, t.ma, "T.png"))),
          `${t.ma} lệch: chạy node client/scripts/avatar/the-trang-phuc-38.mjs`,
        ).toBe(true);
      }
    } finally {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  }, 60000);
});
