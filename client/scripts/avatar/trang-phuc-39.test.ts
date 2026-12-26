// Trang phục đợt ba mươi chín (QUYET_DINH_M3 mục 100.4, #2831): y phục 171-174, mũ 121-123, áo choàng 79-80.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { COSMETICS } from "../../../shared/src/cosmetics";
import { CHOANG } from "./ao-choang.mjs";
import { frameLayers, LOOKS, OUTFIT_BAC } from "./compose.mjs";
import { MA_OUTFIT_KD } from "./do-khoi-dau.mjs";
import { DRAWN_DIRS, SHEET_ANIMS, writeTrangPhuc39 } from "./gen-avatar.mjs";
import { headTileSize, MARKER, RAMP } from "./layers.mjs";
import { MA_MAT, matTile } from "./mat.mjs";
import { MA_MU, muTile } from "./mu.mjs";
import { SIZES, skeleton } from "./rig.mjs";
import { MA_SHOP } from "./shop.mjs";
import { theTrangPhuc39, writeTrangPhuc39TuLam } from "./the-trang-phuc-39.mjs";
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
import * as TP from "./trang-phuc-39.mjs";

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
  ["outfit", TP.OUTFITS_TP39, TP.OUTFITS_TP39_MAU, [171, 172, 173, 174], [...MA_OUTFIT_TP38, ...MA_OUTFIT_TP37, ...MA_OUTFIT_TP36, ...MA_OUTFIT_TP35, ...MA_OUTFIT_TP34, ...MA_OUTFIT_TP33, ...MA_OUTFIT_TP32, ...MA_OUTFIT_TP31, ...MA_OUTFIT_TP30, ...MA_OUTFIT_TP29, ...MA_OUTFIT_TP28, ...MA_OUTFIT_TP27, ...MA_OUTFIT_TP26, ...MA_OUTFIT_TP25, ...MA_OUTFIT_TP24, ...MA_OUTFIT_TP23, ...MA_OUTFIT_TP22, ...MA_OUTFIT_TP21, ...MA_OUTFIT_TP20, ...MA_OUTFIT_TP19, ...MA_OUTFIT_TP18, ...MA_OUTFIT_TP17, ...MA_OUTFIT_TP16, ...MA_OUTFIT_TP15, ...MA_OUTFIT_TP14, ...MA_OUTFIT_TP13, ...MA_OUTFIT_TP12, ...MA_OUTFIT_TP11, ...MA_OUTFIT_TP10, ...MA_OUTFIT_TP9, ...MA_OUTFIT_TP8, ...MA_OUTFIT_TP7, ...MA_OUTFIT_TP6, ...MA_OUTFIT_TP5, ...MA_OUTFIT_TP4, ...MA_OUTFIT_TP3, ...MA_OUTFIT_TP2, ...MA_OUTFIT_KD, ...MA_SHOP.outfit!]],
  ["hat", TP.MU_TP39, TP.MU_TP39_MAU, [121, 122, 123], [...MA_MU_TP38, ...MA_MU_TP37, ...MA_MU_TP36, ...MA_MU_TP35, ...MA_MU_TP34, ...MA_MU_TP33, ...MA_MU_TP32, ...MA_MU_TP31, ...MA_MU_TP30, ...MA_MU_TP29, ...MA_MU_TP28, ...MA_MU_TP27, ...MA_MU_TP26, ...MA_MU_TP25, ...MA_MU_TP24, ...MA_MU_TP23, ...MA_MU_TP22, ...MA_MU_TP21, ...MA_MU_TP20, ...MA_MU_TP19, ...MA_MU_TP18, ...MA_MU_TP17, ...MA_MU_TP16, ...MA_MU_TP15, ...MA_MU_TP14, ...MA_MU_TP13, ...MA_MU_TP12, ...MA_MU_TP11, ...MA_MU_TP10, ...MA_MU_TP9, ...MA_MU_TP8, ...MA_MU_TP7, ...MA_MU_TP6, ...MA_MU_TP5, ...MA_MU_TP4, ...MA_MU, ...MA_MU_TP2, ...MA_MU_TP3]],
  ["cloak", TP.CHOANG_TP39, TP.CHOANG_TP39_MAU, [79, 80], [...MA_CHOANG_TP38, ...MA_CHOANG_TP37, ...MA_CHOANG_TP36, ...MA_CHOANG_TP35, ...MA_CHOANG_TP34, ...MA_CHOANG_TP33, ...MA_CHOANG_TP32, ...MA_CHOANG_TP31, ...MA_CHOANG_TP30, ...MA_CHOANG_TP29, ...MA_CHOANG_TP28, ...MA_CHOANG_TP27, ...MA_CHOANG_TP26, ...MA_CHOANG_TP25, ...MA_CHOANG_TP24, ...MA_CHOANG_TP23, ...MA_CHOANG_TP22, ...MA_CHOANG_TP21, ...MA_CHOANG_TP20, ...MA_CHOANG_TP19, ...MA_CHOANG_TP18, ...MA_CHOANG_TP17, ...MA_CHOANG_TP16, ...MA_CHOANG_TP15, ...MA_CHOANG_TP14, ...MA_CHOANG_TP13, ...MA_CHOANG_TP12, ...MA_CHOANG_TP11, ...MA_CHOANG_TP10, ...MA_CHOANG_TP9, ...MA_CHOANG_TP8, ...MA_CHOANG_TP7, ...MA_CHOANG_TP6, ...MA_CHOANG_TP5, ...MA_CHOANG_TP4, ...MA_CHOANG_TP3, ...MA_CHOANG_TP2, ...Object.keys(CHOANG), ...MA_SHOP.cloak!]],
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

describe("y phục 171-174", () => {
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
        ];
        const ma = [...(f ? [] : cu), ...TP.MA_OUTFIT_TP39];
        const hinh = ma.map((o: string) => lop(S, { outfit: o }, g, d, a, f));
        expect(new Set(hinh.map((p) => JSON.stringify(p))).size, nhan).toBe(ma.length);
        const ngoi = a === "meditate" || a === "die";
        hinh.slice(-4).forEach((p, i) => {
          for (const [x, y, c] of p)
            if (!ok.has(c) || x === 0 || x === S.W - 1 || y === 0 || (!ngoi && y === S.H - 1))
              expect.fail(`${TP.MA_OUTFIT_TP39[i]} ${nhan}: (${x},${y}) #${c.toString(16)}`);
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
      for (const m of [171, 172, 173, 174]) {
        expect(lo(m, g, "idle", 0), `${m} ${g}`).toBeLessThanOrEqual(3);
        const di = Array.from({ length: 6 }, (_, f) => lo(m, g, "walk", f));
        expect(Math.max(...di), `${m} ${g} đi`).toBeGreaterThanOrEqual(2);
      }
    }
  });

  it.each(CO)("%s: nét riêng: ấm trà / ly trà sữa / ong mật / người tuyết", (_i, S) => {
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
        // 171: thân màu phụ bầu, đai trắng ngang có ba điểm vàng, vòi thấp bên trái, quai cong bên phải, hơi trắng trên núm vàng
        const [am, daiA, vA] = ["SUB", "WHITE", "GOLD"].map((r) => vt(171, r)) as [
          Diem[],
          Diem[],
          Diem[],
        ];
        const yA = day(daiA) - 2;
        expect(trong(daiA, yA, 4), `${nhan}: đai trắng`).toEqual([-3, -2, -1, 0, 1, 2, 3]);
        expect(trong(vA, yA + 1, 4), `${nhan}: hoa trên đai`).toEqual([-2, 1]);
        const hoi = daiA.filter((q) => q[1] < yA - 3);
        expect(
          hoi.map((q) => [q[0] - x0, q[1] - yA]).sort((a, b) => a[1]! - b[1]!),
          `${nhan}: làn hơi`,
        ).toEqual([
          [0, -7],
          [-1, -6],
          [0, -5],
        ]);
        expect(cot(vA, yA - 4), `${nhan}: núm vàng`).toEqual([0]);
        expect(trong(vA, yA + 4, 3), `${nhan}: đế vàng`).toEqual([-2, -1, 0, 1, 2]);
        expect(
          [-3, -2, -1].map((i) => trong(am, yA + i, 5).length),
          `${nhan}: vai ấm nở dần`,
        ).toEqual([5, 7, 9]);
        if (!hep) {
          expect(
            am.filter((q) => q[0] - x0 < -4 && q[1] < yA).length,
            `${nhan}: vòi`,
          ).toBeGreaterThanOrEqual(1);
          expect(
            am.filter((q) => q[0] - x0 > 4 && q[1] >= yA - 2).length,
            `${nhan}: quai`,
          ).toBeGreaterThanOrEqual(2);
        }
        expect(
          am.filter((q) => Math.abs(q[0] - x0) < 5).length,
          `${nhan}: thân ấm`,
        ).toBeGreaterThanOrEqual(hep ? 36 : 35);
        // 172: nắp vòm màu phụ, ống hút vàng thò lên, kem trắng trên trà nâu, hạt trân châu sẫm so le ở đáy
        const [nap, coc, tra, ong] = ["SUB", "WHITE", "GRIP", "GOLD"].map((r) => vt(172, r)) as [
          Diem[],
          Diem[],
          Diem[],
          Diem[],
        ];
        const yT = cao(coc);
        expect(trong(nap, yT - 3, 5).length, `${nhan}: chóp nắp`).toBeGreaterThanOrEqual(3);
        expect(trong(nap, yT - 3, 5).length, `${nhan}: chóp nắp hẹp`).toBeLessThan(5);
        expect(trong(nap, yT - 2, 6).length, `${nhan}: nắp vòm`).toBe(7);
        if (!hep) expect(trong(nap, yT - 1, 6).length, `${nhan}: vành nắp`).toBe(9);
        expect(ong.length, `${nhan}: ống hút cắm vào nắp`).toBeGreaterThanOrEqual(1);
        expect(
          cua(vay(172), "GOLD").filter((q) => q[1] < yT - 3 && Math.abs(q[0] - x0) < 5).length,
          `${nhan}: ống hút thò lên (nhìn ngang bị tay áo che)`,
        ).toBeGreaterThanOrEqual(hep ? 0 : 3);
        const [chau, nuoc] = [3, 1].map((i) => tra.filter((q) => q[2] === dai("GRIP")[i])) as [
          Diem[],
          Diem[],
        ];
        expect(cao(nuoc), `${nhan}: kem trên trà`).toBe(yT + 2);
        const beT = [2, 3, 4].map((i) => cot(nuoc, yT + i).length);
        expect(beT[0]! < beT[1]! && beT[1]! < beT[2]!, `${nhan}: kem chảy xuống trà`).toBe(true);
        expect(
          [6, 7].map((i) => cot(chau, yT + i)),
          `${nhan}: trân châu so le`,
        ).toEqual([
          [-2, 0, 2],
          [-1, 1],
        ]);
        expect(coc.length, `${nhan}: thân ly`).toBeGreaterThanOrEqual(hep ? 37 : 41);
        expect(nuoc.length, `${nhan}: trà`).toBeGreaterThanOrEqual(27);
        // 173: mình vàng ngắt bằng bốn sọc sẫm, hai mắt, râu và đuôi sẫm ở giữa, cánh trắng cân hai bên viền màu phụ
        const [vien, canh, socO, minh] = ["SUB", "WHITE", "GRIP", "GOLD"].map((r) =>
          vt(173, r),
        ) as [Diem[], Diem[], Diem[], Diem[]];
        const yO = cao(minh);
        for (const i of [3, 5])
          expect(trong(socO, yO + i, 3), `${nhan}: sọc ong ${i}`).toEqual([-2, -1, 0, 1, 2]);
        expect(trong(socO, yO + 7, 3), `${nhan}: sọc bụng`).toEqual([-2, -1, 0, 1, 2]);
        for (const i of [2, 4, 6, 8])
          expect(trong(minh, yO + i, 3), `${nhan}: khoang vàng ${i}`).toEqual(
            i < 8 ? [-2, -1, 0, 1, 2] : [-2, -1, 0, 1, 2],
          );
        expect(cot(socO, yO + 1), `${nhan}: mắt ong`).toEqual([-1, 1]);
        expect(cot(socO, yO - 1), `${nhan}: râu ong`).toEqual([-2, 2]);
        for (const h of [-1, 1]) {
          expect(
            canh.filter((q) => (q[0] - x0) * h > 0).length,
            `${nhan}: cánh ong ${h}`,
          ).toBeGreaterThanOrEqual(hep ? 6 : 9);
        }
        if (!hep)
          expect(
            vien.filter((q) => Math.abs(q[0] - x0) < 7 && q[1] >= yO + 2 && q[1] <= yO + 6).length,
            `${nhan}: viền cánh`,
          ).toBeGreaterThanOrEqual(6);
        // 174: mũ đen băng màu phụ có vành rộng, hai mắt, mũi vàng lệch, khăn quàng, thân rộng hơn đầu
        const [khan, tuyet, den, mui] = ["SUB", "WHITE", "GRIP", "GOLD"].map((r) => vt(174, r)) as [
          Diem[],
          Diem[],
          Diem[],
          Diem[],
        ];
        const yB = cao(tuyet);
        expect(trong(den, yB - 1, 5).length, `${nhan}: vành mũ`).toBeGreaterThanOrEqual(
          hep ? 8 : 9,
        );
        expect(trong(khan, yB - 2, 5), `${nhan}: băng mũ`).toEqual([-2, -1, 0, 1, 2]);
        expect(cot(den, yB + 1), `${nhan}: mắt người tuyết`).toEqual([-2, 2]);
        expect(
          [mui.length, cao(mui) - yB, Math.min(...mui.map((q) => q[0])) - x0],
          `${nhan}: mũi cà rốt`,
        ).toEqual([3, 2, 0]);
        expect(trong(khan, yB + 4, 5).length, `${nhan}: khăn quàng`).toBe(7);
        expect(
          [5, 6].map((i) => trong(khan, yB + i, 4).length),
          `${nhan}: đuôi khăn`,
        ).toEqual([2, 2]);
        expect(den.filter((q) => q[1] > yB + 5).length, `${nhan}: cúc áo`).toBeGreaterThanOrEqual(
          1,
        );
        expect(tuyet.length, `${nhan}: tuyết`).toBeGreaterThanOrEqual(hep ? 58 : 66);
      }
  });
});

describe("mũ 121-123", () => {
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
        ...TP.MA_MU_TP39,
      ].map((m) => mu(S, m, d));
      expect(new Set(het.map((p) => JSON.stringify(p))).size, d).toBe(123);
      for (const m of TP.MA_MU_TP39) {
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

  it.each(CO)("%s: nét riêng: vọng lâu / chao đèn / cốc bọt", (_i, S) => {
    const cao = (p: Diem[]) => Math.min(...p.map((q) => q[1]));
    for (const d of DRAWN_DIRS) {
      for (const m of TP.MA_MU_TP39) {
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
      // 121: ba ụ tường rời nhau trên đỉnh, đai màu phụ dưới chân ụ, mạch gạch sẫm hơn, cửa sổ sẫm giữa thân
      const [da, daiV, cua_] = lay("121", "MAIN", "SUB", "GRIP") as [Diem[], Diem[], Diem[]];
      const daL = long(da, "MAIN");
      expect([doan(da, cao(da)), doan(daL, cao(daL))], `${d}: ba ụ tường`).toEqual([3, 3]);
      const u_ = daL.filter((q) => q[1] < cao(daiV));
      for (const h of [-1, 0, 1])
        expect(
          u_.filter((q) => Math.abs(q[0] - tb(da, 0) - h * S.headR * 0.96) < S.headR * 0.4).length,
          `${d}: ụ ${h}`,
        ).toBeGreaterThanOrEqual(2);
      expect(daiV.length, `${d}: đai lầu`).toBeGreaterThanOrEqual(d === "right" ? 15 : 14);
      expect(day(daiV), `${d}: đai dưới ụ`).toBeLessThan(cao(cua_) + 1);
      expect(daL.filter((q) => q[1] > day(daiV)).length, `${d}: thân lầu`).toBeGreaterThanOrEqual(
        37,
      );
      expect(
        da.filter((q) => q[2] === dai("MAIN")[2]).length,
        `${d}: mạch gạch`,
      ).toBeGreaterThanOrEqual(d === "right" ? 29 : 30);
      expect(cua_.length, `${d}: cửa sổ`).toBeGreaterThanOrEqual(7);
      expect(rong(cua_), `${d}: cửa sổ hẹp`).toBe(2);
      // 122: chụp loe dần, nếp sáng tối xen kẽ, viền vàng trên và dưới, năm hạt cườm trên viền dưới
      const [chup, vienD, cuom] = lay("122", "MAIN", "GOLD", "SUB") as [Diem[], Diem[], Diem[]];
      const chL = long(chup, "MAIN");
      const be = [...new Set(chL.map((q) => q[1]))]
        .sort((a, b) => a - b)
        .map((y) => rong(hangX(chL, y)));
      be.slice(1).forEach((b, i) =>
        expect(b, `${d}: chụp loe hàng ${i + 1}`).toBeGreaterThanOrEqual(be[i]!),
      );
      expect(be.at(-1)! - be[0]!, `${d}: chụp loe`).toBeGreaterThanOrEqual(6);
      const yG = Math.round((cao(chL) + day(chL)) / 2);
      const nep = hangX(chL, yG).sort((a, b) => a[0] - b[0]);
      expect(
        nep.filter((q, i) => i && q[2] !== nep[i - 1]![2]).length,
        `${d}: nếp chụp`,
      ).toBeGreaterThanOrEqual(6);
      expect(cao(vienD), `${d}: viền trên`).toBeLessThan(cao(chup) + 1);
      expect(day(vienD), `${d}: viền dưới`).toBeGreaterThan(day(chL));
      expect(
        long(vienD, "GOLD").filter((q) => q[1] > day(chL)).length,
        `${d}: viền dưới`,
      ).toBeGreaterThanOrEqual(d === "right" ? 10 : 9);
      expect(new Set(cuom.map((q) => q[0])).size, `${d}: hạt cườm`).toBe(5);
      expect(new Set(cuom.map((q) => q[1])).size, `${d}: cườm một hàng`).toBe(1);
      // 123: bọt trắng phồng rộng hơn thân, giọt trào một bên, quai màu phụ hở lỗ ở bên kia
      const [thanC, bot, quai] = lay("123", "MAIN", "WHITE", "SUB") as [Diem[], Diem[], Diem[]];
      const s_ = d === "up" ? -1 : 1;
      const giot = bot.filter((q) => q[1] >= cao(thanC));
      const bongB = bot.filter((q) => q[1] < cao(thanC));
      expect(cao(bot), `${d}: bọt trên miệng`).toBeLessThan(cao(thanC) - 2);
      expect(
        rong(bongB) - rong(long(thanC, "MAIN")),
        `${d}: bọt tràn miệng`,
      ).toBeGreaterThanOrEqual(2);
      expect(bongB.length, `${d}: bọt`).toBeGreaterThanOrEqual(d === "right" ? 56 : 52);
      expect(giot.length, `${d}: giọt trào`).toBeGreaterThanOrEqual(4);
      expect(thanC.length, `${d}: thân cốc`).toBeGreaterThanOrEqual(d === "right" ? 61 : 56);
      expect((tb(quai, 0) - tb(thanC, 0)) * s_, `${d}: quai một bên`).toBeGreaterThan(S.headR);
      expect((tb(giot, 0) - tb(thanC, 0)) * s_, `${d}: giọt bên kia quai`).toBeLessThan(-1);
      expect(long(quai, "SUB").length, `${d}: quai`).toBeGreaterThanOrEqual(6);
      const loQ = cua(mu(S, "123", d), "GRIP");
      expect(new Set(loQ.map((q) => q[0])).size, `${d}: lỗ quai một cột`).toBe(1);
      for (const q of loQ)
        for (const i of [-1, 1])
          expect(
            quai.some((v) => v[1] === q[1] && v[0] === q[0] + i),
            `${d}: lỗ nằm trong quai`,
          ).toBe(true);
      expect(loQ.length, `${d}: lỗ quai`).toBeGreaterThanOrEqual(2);
    }
  });
});

describe("áo choàng 79-80", () => {
  it.each(CO)(
    "%s: MỌI khung: không chạm mép, chỉ màu quy ước, khác nhau và khác món đợt ba tới ba mươi tám",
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
          ...TP.MA_CHOANG_TP39,
        ].map((m) => lop(S, { choang: m }, g, d, a, f, "cloak"));
        {
          const ds = ch;
          // nằm ngửa chỉ còn thấy cổ áo choàng: hai món cùng kiểu cổ được trùng (màu nhuộm vẫn khác)
          // ngồi thiền nhìn thẳng: vạt chỉ lộ vài điểm nền, hình ở lưng không thấy
          if (a !== "die" && !(a === "meditate" && d === "down"))
            expect(new Set(ds.map((p) => JSON.stringify(p))).size, nhan).toBe(75);
          for (const p of ds.slice(73))
            for (const q of p) if (!ok.has(q[2])) expect.fail(`${nhan} #${q[2].toString(16)}`);
        }
        for (const p of ch.slice(73))
          for (const [x, y] of p)
            if (x === 0 || x === S.W - 1 || y === 0) expect.fail(`choàng ${nhan} (${x},${y})`);
      });
    },
    60000,
  );

  it.each(CO)("%s: mũ liền một khối (kề cạnh) ở mọi hướng, không có hạt rời ngoài vỏ", (_i, S) => {
    for (const d of [...DRAWN_DIRS, "down_right", "up_right"])
      for (const m of TP.MA_MU_TP39) {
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
      for (const m of TP.MA_MU_TP39) {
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
    "%s: góc chéo: mỏ mép mũ không hàng nào thò ra so với nhìn thẳng, cửa sổ, hạt cườm, quai cốc và giọt bọt dời theo góc",
    (_i, S) => {
      const o = (m: string, d: string) => diem(muTile(S, d, m).paint());
      for (const m of ["121", "122", "123"])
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
      for (const m of ["121", "122", "123"])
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
      for (const m of ["121", "122", "123"])
        for (const d of [...DRAWN_DIRS, "down_right", "up_right"])
          expect(thung(o(m, d)), `${m} ${d}: thủng`).toEqual([]);
      // góc chéo: cửa sổ và giọt bọt dời một điểm về phía đi, thân đứng yên; quai cốc thu lại
      for (const [cheo, thang, s_] of [
        ["down_right", "down", 1],
        ["up_right", "up", -1],
      ] as const) {
        const x = (m: string, h: string, k: string) => tb(cua(o(m, h), k), 0);
        for (const [m, r, than] of [
          ["121", "GRIP", "SUB"],
          ["122", "SUB", "GOLD"],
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
        const giot = (h: string) => { const p = o("123", h); const y = Math.min(...cua(p, "MAIN").map((q) => q[1])); return tb(cua(p, "WHITE").filter((q) => q[1] >= y), 0); }; // prettier-ignore
        expect((giot(cheo) - giot(thang)) * s_, `123 ${cheo}: giọt dời theo góc`).toBeGreaterThan(
          0.15,
        );
        const xa = (h: string) =>
          Math.max(...cua(o("123", h), "SUB").map((q) => q[0] * s_)) -
          tb(cua(o("123", h), "MAIN"), 0) * s_;
        expect(xa(thang) - xa(cheo), `123 ${cheo}: quai thu lại`).toBeGreaterThan(1);
        expect(cua(o("123", cheo), "SUB").length, `123 ${cheo}: còn quai`).toBeGreaterThanOrEqual(
          4,
        );
      }
    },
  );

  it.each(CO)("%s: nét riêng: đồng tiền / giỏ hoa", (_i, S) => {
    for (const g of GIOI) {
      const J = skeleton(S, g, "up", "idle", 0) as any;
      const ch = (m: number) => lop(S, { choang: m }, g, "up", "idle", 0, "cloak").filter((q) => q[1] > J.shC.y + 6); // prettier-ignore
      const cao = (p: Diem[]) => Math.min(...p.map((q) => q[1]));
      const hang = (p: Diem[], y: number) =>
        p.filter((q) => q[1] === y).sort((a, b) => a[0] - b[0]);
      const rongH = (p: Diem[], y: number) => hang(p, y).at(-1)![0] - hang(p, y)[0]![0];
      // 79: đồng tiền tròn, lỗ vuông giữa thấy nền áo choàng, bốn nét chạm quanh lỗ, dây màu phụ trên dưới
      const dt = ch(79);
      const [vang, cham] = [cua(dt, "GOLD"), cua(dt, "GRIP")];
      const yD = cao(vang);
      const xD = (Math.min(...vang.map((q) => q[0])) + Math.max(...vang.map((q) => q[0]))) / 2;
      const X = (p: Diem[], y: number) => hang(p, y).map((q) => q[0] - xD);
      const lo = [5, 6, 7].map((i) => X(cua(dt, "MAIN"), yD + i).filter((x) => Math.abs(x) < 2));
      expect(lo, `${g} lỗ vuông`).toEqual(Array(3).fill([-1.5, -0.5, 0.5, 1.5]));
      for (const y of [yD + 4, yD + 8])
        expect(X(vang, y).filter((x) => Math.abs(x) < 3).length, `${g} gờ lỗ`).toBe(6);
      for (const y of [yD + 2, yD + 10])
        expect(X(cham, y), `${g} nét chạm ngang`).toEqual([-2.5, -1.5, -0.5, 0.5, 1.5, 2.5]);
      for (const h of [-4.5, 4.5])
        expect(cham.filter((q) => q[0] - xD === h).length, `${g} nét chạm đứng ${h}`).toBe(5);
      expect(
        [0, 1, 3].map((i) => rongH(vang, yD + i)),
        `${g} mép tròn`,
      ).toEqual([5, 9, 11]);
      for (const y of [yD - 1, yD, yD + 12, yD + 13])
        expect(X(cua(dt, "SUB"), y), `${g} dây xỏ`).toEqual([-0.5, 0.5]);
      expect(vang.length, `${g} đồng tiền`).toBeGreaterThanOrEqual(112);
      // 80: quai cong, hoa trắng và hoa màu phụ nhuỵ vàng ụ trên miệng, thân giỏ đan ô xen hai màu, thót đáy
      const gh = ch(80);
      const [may, hoaT, hoaP, nhuy] = [
        cua(gh, "GRIP"),
        cua(gh, "WHITE"),
        cua(gh, "SUB"),
        cua(gh, "GOLD"),
      ];
      const yV = day(hoaT) + 1;
      expect(hang(may, yV).length, `${g} vành giỏ`).toBeGreaterThanOrEqual(12);
      const quaiG = may.filter((q) => q[1] < yV);
      expect(cao(quaiG), `${g} quai trên hoa`).toBeLessThan(cao(hoaT) - 2);
      expect(quaiG.length, `${g} quai giỏ`).toBeGreaterThanOrEqual(16);
      expect(hoaT.length, `${g} hoa trắng`).toBeGreaterThanOrEqual(31);
      expect(hoaP.filter((q) => q[1] < yV).length, `${g} hoa màu`).toBeGreaterThanOrEqual(9);
      expect(nhuy.length, `${g} nhuỵ`).toBeGreaterThanOrEqual(7);
      for (const i of [1, 2, 3, 4]) {
        const h = [...hang(may, yV + i), ...hang(hoaP, yV + i)].sort((a, b) => a[0] - b[0]);
        for (const [n, q] of h.entries())
          if (n)
            expect(dai("GRIP").includes(q[2]), `${g} nan xen ${i}`).not.toBe(
              dai("GRIP").includes(h[n - 1]![2]),
            );
      }
      expect(hang(may, yV + 5).length, `${g} đáy giỏ`).toBe(10);
      expect(
        hang(may, yV).length - hang(may, day(may)).length,
        `${g} giỏ thót đáy`,
      ).toBeGreaterThanOrEqual(2);
    }
  });
});

describe("thẻ duyệt và tệp sinh", () => {
  it("tờ lớp và thẻ đã commit đúng bằng đầu ra của mã; gói game chưa có tệp nào của lô", () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "trang-phuc-39-"));
    try {
      writeTrangPhuc39(path.join(dir, "lop"));
      for (const S of SZ) {
        const [a, b] = [path.join(dir, "lop", S.id), repo(`docs/art/ngoai-hinh/trang-phuc-39/${S.id}`)]; // prettier-ignore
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
      writeTrangPhuc39TuLam(dir);
      const doc = (d: string) =>
        JSON.parse(fs.readFileSync(path.join(d, "manifest.json"), "utf-8"));
      const [moi, cu] = [doc(dir), doc(repo("docs/art/tu-lam"))];
      const the = theTrangPhuc39() as any[];
      expect(the.map((t) => t.ma)).toEqual([
        "YP-171", "YP-172", "YP-173", "YP-174", "MU-121", "MU-122", "MU-123", "AC-79", "AC-80",
      ]); // prettier-ignore
      for (const t of the) {
        expect(cu.ma[t.ma]).toEqual(moi.ma[t.ma]);
        expect(t.chu_thich.length, t.ma).toBeLessThanOrEqual(200);
        expect(t.chu_thich).not.toContain("undefined");
        expect(
          fs
            .readFileSync(repo(`docs/art/tu-lam/${t.ma}/T.png`))
            .equals(fs.readFileSync(path.join(dir, t.ma, "T.png"))),
          `${t.ma} lệch: chạy node client/scripts/avatar/the-trang-phuc-39.mjs`,
        ).toBe(true);
      }
    } finally {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  }, 60000);
});
