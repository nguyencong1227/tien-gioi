// Trang phục đợt ba mươi lăm (QUYET_DINH_M3 mục 100.4, #2831): y phục 155-158, mũ 109-111, áo choàng 71-72.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { COSMETICS } from "../../../shared/src/cosmetics";
import { CHOANG } from "./ao-choang.mjs";
import { frameLayers, LOOKS, OUTFIT_BAC } from "./compose.mjs";
import { MA_OUTFIT_KD } from "./do-khoi-dau.mjs";
import { DRAWN_DIRS, SHEET_ANIMS, writeTrangPhuc35 } from "./gen-avatar.mjs";
import { headTileSize, MARKER, RAMP } from "./layers.mjs";
import { MA_MAT, matTile } from "./mat.mjs";
import { MA_MU, muTile } from "./mu.mjs";
import { SIZES, skeleton } from "./rig.mjs";
import { MA_SHOP } from "./shop.mjs";
import { theTrangPhuc35, writeTrangPhuc35TuLam } from "./the-trang-phuc-35.mjs";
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
import * as TP from "./trang-phuc-35.mjs";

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
const day = (p: Diem[]) => Math.max(...p.map((q) => q[1]));
/** Các cụm điểm liền nhau (kề cạnh). */
const cum = (p: Diem[]) => {
  const con = new Map(p.map((q) => [`${q[0]},${q[1]}`, q]));
  const ra: Diem[][] = [];
  while (con.size) {
    const q = [[...con.values()][0]!];
    con.delete(`${q[0]![0]},${q[0]![1]}`);
    for (const [x, y] of q)
      for (const n of [`${x + 1},${y}`, `${x - 1},${y}`, `${x},${y + 1}`, `${x},${y - 1}`])
        if (con.has(n)) {
          q.push(con.get(n)!);
          con.delete(n);
        }
    ra.push(q);
  }
  return ra;
};
const moiKhung = (fn: (g: string, d: string, a: string, f: number) => void) => {
  for (const g of GIOI)
    for (const d of DRAWN_DIRS)
      for (const [a, n] of Object.entries(SHEET_ANIMS))
        for (let f = 0; f < (n as number); f++) fn(g, d, a, f);
};

const O = [
  ["outfit", TP.OUTFITS_TP35, TP.OUTFITS_TP35_MAU, [155, 156, 157, 158], [...MA_OUTFIT_TP34, ...MA_OUTFIT_TP33, ...MA_OUTFIT_TP32, ...MA_OUTFIT_TP31, ...MA_OUTFIT_TP30, ...MA_OUTFIT_TP29, ...MA_OUTFIT_TP28, ...MA_OUTFIT_TP27, ...MA_OUTFIT_TP26, ...MA_OUTFIT_TP25, ...MA_OUTFIT_TP24, ...MA_OUTFIT_TP23, ...MA_OUTFIT_TP22, ...MA_OUTFIT_TP21, ...MA_OUTFIT_TP20, ...MA_OUTFIT_TP19, ...MA_OUTFIT_TP18, ...MA_OUTFIT_TP17, ...MA_OUTFIT_TP16, ...MA_OUTFIT_TP15, ...MA_OUTFIT_TP14, ...MA_OUTFIT_TP13, ...MA_OUTFIT_TP12, ...MA_OUTFIT_TP11, ...MA_OUTFIT_TP10, ...MA_OUTFIT_TP9, ...MA_OUTFIT_TP8, ...MA_OUTFIT_TP7, ...MA_OUTFIT_TP6, ...MA_OUTFIT_TP5, ...MA_OUTFIT_TP4, ...MA_OUTFIT_TP3, ...MA_OUTFIT_TP2, ...MA_OUTFIT_KD, ...MA_SHOP.outfit!]],
  ["hat", TP.MU_TP35, TP.MU_TP35_MAU, [109, 110, 111], [...MA_MU_TP34, ...MA_MU_TP33, ...MA_MU_TP32, ...MA_MU_TP31, ...MA_MU_TP30, ...MA_MU_TP29, ...MA_MU_TP28, ...MA_MU_TP27, ...MA_MU_TP26, ...MA_MU_TP25, ...MA_MU_TP24, ...MA_MU_TP23, ...MA_MU_TP22, ...MA_MU_TP21, ...MA_MU_TP20, ...MA_MU_TP19, ...MA_MU_TP18, ...MA_MU_TP17, ...MA_MU_TP16, ...MA_MU_TP15, ...MA_MU_TP14, ...MA_MU_TP13, ...MA_MU_TP12, ...MA_MU_TP11, ...MA_MU_TP10, ...MA_MU_TP9, ...MA_MU_TP8, ...MA_MU_TP7, ...MA_MU_TP6, ...MA_MU_TP5, ...MA_MU_TP4, ...MA_MU, ...MA_MU_TP2, ...MA_MU_TP3]],
  ["cloak", TP.CHOANG_TP35, TP.CHOANG_TP35_MAU, [71, 72], [...MA_CHOANG_TP34, ...MA_CHOANG_TP33, ...MA_CHOANG_TP32, ...MA_CHOANG_TP31, ...MA_CHOANG_TP30, ...MA_CHOANG_TP29, ...MA_CHOANG_TP28, ...MA_CHOANG_TP27, ...MA_CHOANG_TP26, ...MA_CHOANG_TP25, ...MA_CHOANG_TP24, ...MA_CHOANG_TP23, ...MA_CHOANG_TP22, ...MA_CHOANG_TP21, ...MA_CHOANG_TP20, ...MA_CHOANG_TP19, ...MA_CHOANG_TP18, ...MA_CHOANG_TP17, ...MA_CHOANG_TP16, ...MA_CHOANG_TP15, ...MA_CHOANG_TP14, ...MA_CHOANG_TP13, ...MA_CHOANG_TP12, ...MA_CHOANG_TP11, ...MA_CHOANG_TP10, ...MA_CHOANG_TP9, ...MA_CHOANG_TP8, ...MA_CHOANG_TP7, ...MA_CHOANG_TP6, ...MA_CHOANG_TP5, ...MA_CHOANG_TP4, ...MA_CHOANG_TP3, ...MA_CHOANG_TP2, ...Object.keys(CHOANG), ...MA_SHOP.cloak!]],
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

describe("y phục 155-158", () => {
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
        ];
        const ma = [...(f ? [] : cu), ...TP.MA_OUTFIT_TP35];
        const hinh = ma.map((o: string) => lop(S, { outfit: o }, g, d, a, f));
        expect(new Set(hinh.map((p) => JSON.stringify(p))).size, nhan).toBe(ma.length);
        const ngoi = a === "meditate" || a === "die";
        hinh.slice(-4).forEach((p, i) => {
          for (const [x, y, c] of p)
            if (!ok.has(c) || x === 0 || x === S.W - 1 || y === 0 || (!ngoi && y === S.H - 1))
              expect.fail(`${TP.MA_OUTFIT_TP35[i]} ${nhan}: (${x},${y}) #${c.toString(16)}`);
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
      for (const m of [155, 156, 157, 158]) {
        expect(lo(m, g, "idle", 0), `${m} ${g}`).toBeLessThanOrEqual(3);
        const di = Array.from({ length: 6 }, (_, f) => lo(m, g, "walk", f));
        expect(Math.max(...di), `${m} ${g} đi`).toBeGreaterThanOrEqual(2);
      }
    }
  });

  it.each(CO)("%s: nét riêng: cua / bạch tuộc / cây nấm / cá voi", (_i, S) => {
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
        const h_ = d === "right" ? 1 : -1;
        const vt = (m: number, r: string) =>
          cua(
            con(m).filter((q) => q[1] > S.ground - 15),
            r,
          );
        const doan = (p: Diem[], y: number) =>
          hang(p, y).filter((q, i, a) => !i || q[0] - a[i - 1]![0] > 1).length;
        const co = (p: Diem[], x: number, y: number) => p.some((q) => q[0] === x && q[1] === y);
        const L48 = S.W === 48;
        // 155: hai mắt cuống trắng có con ngươi, miệng ngang, càng hé giơ cao hai bên, bụng sẫm, tám chân
        const [cua1, mt, net] = [vt(155, "SUB"), vt(155, "WHITE"), vt(155, "GRIP")];
        const yM = cao(mt);
        expect(cua1.length, `${nhan}: mai cua`).toBeGreaterThanOrEqual(hep ? 71 : 93);
        for (const h of [-1, 1]) {
          expect(co(mt, x0 + h, yM), `${nhan}: mắt cua ${h}`).toBe(true);
          expect(co(net, x0 + h, yM + 1), `${nhan}: con ngươi cua ${h}`).toBe(true);
          expect(
            cua1.filter((q) => (q[0] - x0) * h >= 3 && q[1] <= yM + 2).length,
            `${nhan}: càng ${h}`,
          ).toBeGreaterThanOrEqual(hep ? 2 : 9);
        }
        expect(
          hang(net, yM + 5).map((q) => q[0] - x0),
          `${nhan}: miệng cua`,
        ).toEqual([-1, 0, 1]);
        expect(
          sac(cua1, "SUB", 2).filter((q) => q[1] > yM + 5).length,
          `${nhan}: bụng cua`,
        ).toBeGreaterThanOrEqual(hep ? 9 : 11);
        if (!hep) {
          expect(doan(cua1, yM), `${nhan}: càng hé`).toBe(4);
          expect(doan(cua1, yM + 8), `${nhan}: chân cua`).toBe(5);
          expect(doan(cua1, yM + 9), `${nhan}: bàn chân cua`).toBe(6);
        }
        // 156: đầu tròn có vệt sáng phía trên, hai mắt trắng to, tua tách nhau bên dưới
        const [bt, btT, btN] = [vt(156, "SUB"), vt(156, "WHITE"), vt(156, "GRIP")];
        const yB = cao(btN);
        expect(
          hang(btN, yB).map((q) => q[0] - x0),
          `${nhan}: con ngươi bạch tuộc`,
        ).toEqual([-2, 3]);
        expect(
          btN.filter((q) => q[1] === yB + 1).map((q) => q[0] - x0),
          `${nhan}: miệng bạch tuộc`,
        ).toEqual([0]);
        for (const x of [-3, 2])
          for (const y of [0, 1])
            expect(co(btT, x0 + x, yB - y), `${nhan}: tròng trắng ${x} ${y}`).toBe(true);
        expect(btT.filter((q) => q[1] < yB - 1).length, `${nhan}: vệt sáng đầu`).toBe(4);
        expect(
          bt.filter((q) => q[1] < yB + 3 && q[1] > yB - 5).length,
          `${nhan}: đầu bạch tuộc`,
        ).toBeGreaterThanOrEqual(hep ? 42 : 46);
        expect(bt.filter((q) => q[1] > yB + 3).length, `${nhan}: tua`).toBeGreaterThanOrEqual(
          hep ? 26 : 35,
        );
        if (!hep) {
          expect(doan(bt, yB + 4), `${nhan}: tua`).toBe(5);
          expect(doan(bt, yB + 5), `${nhan}: đầu tua`).toBe(6);
        }
        // 157: mũ nấm chấm trắng, vành sẫm chạy suốt, chân trắng loe dần có hai mắt
        const [nm, nmT, nmN] = [vt(157, "SUB"), vt(157, "WHITE"), vt(157, "GRIP")];
        const yV = cao(nmN) - 2;
        expect(
          nmN.map((q) => [q[0] - x0, q[1] - yV]),
          `${nhan}: mắt nấm`,
        ).toEqual([
          [-1, 2],
          [1, 2],
        ]);
        const vanh = sac(nm, "SUB", 2).filter((q) => q[1] === yV);
        expect(vanh.length, `${nhan}: vành nấm`).toBeGreaterThanOrEqual(hep ? 8 : 11);
        expect(nm.filter((q) => q[1] < yV).length, `${nhan}: mũ nấm`).toBeGreaterThanOrEqual(
          hep ? 33 : 46,
        );
        const cham = nmT.filter((q) => q[1] < yV);
        expect(cham.length, `${nhan}: chấm nấm`).toBeGreaterThanOrEqual(hep ? 12 : 16);
        if (!hep) expect(cum(cham).length, `${nhan}: bốn chấm`).toBe(4);
        const be = (y: number) => hang(nmT, y).length;
        expect(be(yV + 1), `${nhan}: chân nấm`).toBe(5);
        expect(be(yV + 4), `${nhan}: chân nấm loe`).toBe(7);
        // 158: cá voi quay đầu theo hướng đi, vòi nước chẻ đôi trên đầu, bụng trắng có rãnh, đuôi chẻ vểnh lên phía sau
        const [cv, cvT, cvN] = [vt(158, "SUB"), vt(158, "WHITE"), vt(158, "GRIP")];
        expect(cvN.length, `${nhan}: mắt cá voi`).toBe(1);
        const [xC, yC] = cvN[0]!;
        const than = cv.filter((q) => q[1] >= yC - 3 && q[1] <= yC + 3);
        expect(than.length, `${nhan}: thân cá voi`).toBeGreaterThanOrEqual(hep ? 48 : 56);
        expect((xC - tb(than, 0)) * h_, `${nhan}: đầu cá voi`).toBeGreaterThan(2);
        const voi = cvT.filter((q) => q[1] < yC - 2);
        expect(voi.length, `${nhan}: vòi nước`).toBeGreaterThanOrEqual(hep ? 6 : 7);
        if (!hep) expect(hang(voi, cao(voi)).length, `${nhan}: vòi nước chẻ`).toBe(2);
        expect((tb(voi, 0) - tb(than, 0)) * h_, `${nhan}: vòi nước trên đầu`).toBeGreaterThan(0.5);
        const bungV = cvT.filter((q) => q[1] > yC);
        expect(bungV.length, `${nhan}: bụng cá voi`).toBeGreaterThanOrEqual(15);
        expect(sac(bungV, "WHITE", 2).length, `${nhan}: rãnh bụng`).toBe(2);
        const duoi = cv.filter((q) => (q[0] - x0) * h_ <= -3 && q[1] < yC - 1 && q[1] >= yC - 5);
        expect(duoi.length, `${nhan}: đuôi cá voi`).toBeGreaterThanOrEqual(hep ? 1 : 5);
        if (!hep && L48) expect(doan(duoi, yC - 5), `${nhan}: đuôi chẻ`).toBe(2);
      }
  });
});

describe("mũ 109-111", () => {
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
        ...TP.MA_MU_TP35,
      ].map((m) => mu(S, m, d));
      expect(new Set(het.map((p) => JSON.stringify(p))).size, d).toBe(111);
      for (const m of TP.MA_MU_TP35) {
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

  it.each(CO)("%s: nét riêng: quả dứa / tán nấm / tổ ong", (_i, S) => {
    const cao = (p: Diem[]) => Math.min(...p.map((q) => q[1]));
    for (const d of DRAWN_DIRS) {
      for (const m of TP.MA_MU_TP35) {
        const p = frameLayers(S, { ...(LOOKS as any).nu, mu: m, toc: 3 }, d, "idle", 0).parts as any; // prettier-ignore
        expect(p.hairBack.tu, `${m} ${d}: giấu búi tóc`).toBeGreaterThan(0);
      }
      const hangX = (p: Diem[], y: number) => p.filter((q) => q[1] === y);
      const rong = (p: Diem[]) => Math.max(...p.map((q) => q[0])) - Math.min(...p.map((q) => q[0]));
      const truoc = !d.startsWith("up");
      const doanX = (p: Diem[], y: number) =>
        hangX(p, y)
          .map((q) => q[0])
          .sort((a, b) => a - b)
          .filter((x, i, a) => !i || x - a[i - 1]! > 1).length;
      const sac = (p: Diem[], r: string, i: number) => p.filter((q) => q[2] === dai(r)[i]);
      // 109: vỏ dứa mắt chéo (điểm sẫm nối nhau theo đường chéo), chùm lá màu phụ ba ngọn ở giữa đỉnh
      const dua = mu(S, "109", d);
      const [vo, laD] = ["MAIN", "SUB"].map((r) => cua(dua, r)) as [Diem[], Diem[]];
      expect(vo.length, `${d}: vỏ dứa`).toBeGreaterThanOrEqual(d === "right" ? 82 : 86);
      const matD = sac(vo, "MAIN", 2).filter((q) => q[1] >= day(vo) - 4);
      expect(matD.length, `${d}: mắt dứa`).toBeGreaterThanOrEqual(d === "right" ? 16 : 18);
      expect(
        matD.filter(
          ([x, y]) =>
            ![-1, 1].some((i) =>
              [-1, 1].some((j) => matD.some((q) => q[0] === x + i && q[1] === y + j)),
            ),
        ).length,
        `${d}: mắt dứa nối chéo`,
      ).toBeLessThanOrEqual(3);
      expect(doanX(laD, cao(laD) + 1), `${d}: ba ngọn lá`).toBe(3);
      expect(new Set(laD.map((q) => q[2])).size, `${d}: lá đủ sắc`).toBeGreaterThanOrEqual(3);
      expect(laD.length, `${d}: lá dứa`).toBeGreaterThanOrEqual(24);
      expect(rong(vo), `${d}: vỏ rộng hơn lá`).toBeGreaterThan(rong(laD) + 1);
      expect(cao(laD), `${d}: lá trên vỏ`).toBeLessThan(cao(vo) - 1);
      expect(Math.abs(tb(laD, 0) - tb(vo, 0)), `${d}: lá ở giữa`).toBeLessThan(1);
      // 110: tán vòm rộng hơn đầu, chấm trắng 2 x 2 (trước bốn, ngang và sau ba), viền phiến màu phụ dưới tán
      const nam = mu(S, "110", d);
      const [tan, phien, chamN] = ["MAIN", "SUB", "WHITE"].map((r) => cua(nam, r)) as [
        Diem[],
        Diem[],
        Diem[],
      ];
      expect(tan.length, `${d}: tán nấm`).toBeGreaterThanOrEqual(d === "right" ? 95 : 88);
      expect(rong(tan), `${d}: tán chìa`).toBeGreaterThanOrEqual(rong(phien) + 4);
      expect(rong(hangX(tan, cao(tan))), `${d}: tán vòm`).toBeLessThan(rong(tan) - 7);
      expect(cao(phien), `${d}: phiến dưới tán`).toBe(day(tan) + 1);
      expect(
        cum(chamN).map((c) => c.length),
        `${d}: chấm nấm`,
      ).toEqual(d === "down" ? [4, 4, 4, 4] : [4, 4, 4]);
      expect(sac(chamN, "WHITE", 1).length, `${d}: chấm có bóng`).toBe(chamN.length / 4);
      // 111: ngấn sẫm cách nhau ba hàng, cửa tổ tối loe xuống ở phía trước, năm dòng mật dài ngắn khác nhau chảy từ chóp
      const to = mu(S, "111", d);
      const [vach, mat, cuaT] = ["MAIN", "SUB", "GRIP"].map((r) => cua(to, r)) as [
        Diem[],
        Diem[],
        Diem[],
      ];
      expect(vach.length, `${d}: vách tổ`).toBeGreaterThanOrEqual(d === "right" ? 75 : 77);
      const ngan = [...new Set(vach.map((q) => q[1]))]
        .filter((y) => {
          const h = hangX(vach, y).filter((q) => q[2] !== dai("MAIN")[3]);
          return h.length > 1 && h.every((q) => q[2] === dai("MAIN")[2]);
        })
        .sort((a, b) => a - b);
      expect(ngan.length, `${d}: ngấn tổ`).toBeGreaterThanOrEqual(2);
      for (let i = 1; i < ngan.length; i++)
        expect(ngan[i]! - ngan[i - 1]!, `${d}: ngấn cách đều`).toBe(3);
      if (!truoc) expect(cuaT.length, `${d}: sau lưng không có cửa tổ`).toBe(0);
      else {
        expect(cuaT.length, `${d}: cửa tổ`).toBeGreaterThanOrEqual(d === "right" ? 10 : 9);
        expect(rong(hangX(cuaT, day(cuaT))), `${d}: cửa tổ loe`).toBeGreaterThan(
          rong(hangX(cuaT, cao(cuaT))),
        );
        if (d === "right")
          expect(tb(cuaT, 0), `${d}: cửa tổ phía trước mặt`).toBeGreaterThan(tb(vach, 0) + 1);
      }
      expect(cao(mat), `${d}: mật từ chóp`).toBe(cao(to) + 1);
      const dong = [...new Set(mat.map((q) => q[0]))].map((x) => mat.filter((q) => q[0] === x));
      expect(dong.length, `${d}: năm dòng mật`).toBe(5);
      expect(new Set(dong.map(day)).size, `${d}: mật dài ngắn`).toBeGreaterThanOrEqual(3);
      for (const p of dong)
        expect(p.find((q) => q[1] === day(p))![2], `${d}: giọt mật ${p[0]![0]}`).toBe(
          dai("SUB")[2],
        );
    }
  });
});

describe("áo choàng 71-72", () => {
  it.each(CO)(
    "%s: MỌI khung: không chạm mép, chỉ màu quy ước, khác nhau và khác món đợt ba tới ba mươi tư",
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
          ...TP.MA_CHOANG_TP35,
        ].map((m) => lop(S, { choang: m }, g, d, a, f, "cloak"));
        {
          const ds = ch;
          // nằm ngửa chỉ còn thấy cổ áo choàng: hai món cùng kiểu cổ được trùng (màu nhuộm vẫn khác)
          // ngồi thiền nhìn thẳng: vạt chỉ lộ vài điểm nền, hình ở lưng không thấy
          if (a !== "die" && !(a === "meditate" && d === "down"))
            expect(new Set(ds.map((p) => JSON.stringify(p))).size, nhan).toBe(67);
          for (const p of ds.slice(65))
            for (const q of p) if (!ok.has(q[2])) expect.fail(`${nhan} #${q[2].toString(16)}`);
        }
        for (const p of ch.slice(65))
          for (const [x, y] of p)
            if (x === 0 || x === S.W - 1 || y === 0) expect.fail(`choàng ${nhan} (${x},${y})`);
      });
    },
    60000,
  );

  it.each(CO)("%s: mũ liền một khối (kề cạnh) ở mọi hướng, không có hạt rời ngoài vỏ", (_i, S) => {
    for (const d of [...DRAWN_DIRS, "down_right", "up_right"])
      for (const m of TP.MA_MU_TP35) {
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
      for (const m of TP.MA_MU_TP35) {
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
    "%s: góc chéo: mỏ mép mũ không hàng nào thò ra so với nhìn thẳng, chấm nấm, cửa tổ và dòng mật dời theo góc",
    (_i, S) => {
      const o = (m: string, d: string) => diem(muTile(S, d, m).paint());
      for (const m of ["109", "110", "111"])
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
      // chấm, cửa tổ, mật không đè lên viền: điểm ngoài cùng mỗi hàng luôn là sắc viền
      const vien = new Set(["MAIN", "SUB", "WHITE", "GOLD", "GRIP"].map((r) => dai(r)[3]));
      for (const m of ["109", "110", "111"])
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
      const lech = (m: string, d: string, r: string) => tb(cua(o(m, d), r), 0);
      const xNgon = (d: string) =>
        Math.min(
          ...o("109", d)
            .filter((q) => q[1] === 1)
            .map((q) => q[0]),
        );
      expect(xNgon("down_right"), "ngọn dứa chéo trước").toBe(xNgon("down") + 1);
      expect(xNgon("up_right"), "ngọn dứa chéo sau").toBe(xNgon("up") + 1);
      expect(lech("110", "down_right", "WHITE"), "chấm nấm chéo trước").toBeGreaterThan(
        lech("110", "down", "WHITE") + 0.5,
      );
      expect(lech("110", "up_right", "WHITE"), "chấm nấm chéo sau").toBeLessThan(
        lech("110", "up", "WHITE") - 0.5,
      );
      for (const r of ["GRIP", "SUB"])
        expect(lech("111", "down_right", r), `tổ ong chéo trước ${r}`).toBeGreaterThan(
          lech("111", "down", r) + 0.5,
        );
      expect(lech("111", "up_right", "SUB"), "mật chéo sau").toBeLessThan(
        lech("111", "up", "SUB") - 0.5,
      );
      expect(cua(o("111", "up_right"), "GRIP").length, "tổ ong chéo sau không có cửa").toBe(0);
    },
  );

  it.each(CO)("%s: nét riêng: thuyền buồm / hoa hướng dương", (_i, S) => {
    for (const g of GIOI) {
      const J = skeleton(S, g, "up", "idle", 0) as any;
      const ch = (m: number) => lop(S, { choang: m }, g, "up", "idle", 0, "cloak").filter((q) => q[1] > J.shC.y + 6); // prettier-ignore
      const cao = (p: Diem[]) => Math.min(...p.map((q) => q[1]));
      const hang = (p: Diem[], y: number) =>
        p.filter((q) => q[1] === y).sort((a, b) => a[0] - b[0]);
      const rongH = (p: Diem[], y: number) => hang(p, y).at(-1)![0] - hang(p, y)[0]![0];
      const tach = (p: Diem[], y: number) =>
        hang(p, y).filter((q, i, a) => !i || q[0] - a[i - 1]![0] > 1).length;
      // 71: cột buồm liền từ cờ tới thân, hai cánh buồm trắng rộng dần xuống, thân gỗ thót đáy có bốn ô cửa vàng, hai hàng sóng màu phụ
      const th = ch(71);
      const [buom, go, phu, o_] = ["WHITE", "GRIP", "SUB", "GOLD"].map((r) => cua(th, r)) as [
        Diem[],
        Diem[],
        Diem[],
        Diem[],
      ];
      const [yG, xG] = [cao(go), hang(go, cao(go))[0]![0]];
      const yT = [...new Set(go.map((q) => q[1]))]
        .sort((a, b) => a - b)
        .find((y) => hang(go, y).length > 9)!;
      for (let y = yG; y <= yT; y++)
        expect(
          go.some((q) => q[0] === xG && q[1] === y),
          `${g} cột buồm ${y}`,
        ).toBe(true);
      for (const h of [-1, 1]) {
        const c = buom.filter((q) => (q[0] - xG) * h > 0);
        expect(c.length, `${g} buồm ${h}`).toBeGreaterThanOrEqual(21);
        for (let y = cao(c) + 1; y <= day(c); y++)
          expect(hang(c, y).length, `${g} buồm rộng dần ${h} ${y}`).toBe(hang(c, y - 1).length + 1);
      }
      const coT = phu.filter((q) => q[1] < yG + 2);
      expect(coT.length, `${g} cờ đuôi nheo`).toBe(4);
      expect(
        coT.every((q) => q[0] > xG),
        `${g} cờ bay một bên`,
      ).toBe(true);
      expect(rongH(go, yT), `${g} thân thuyền`).toBe(13);
      expect(rongH(go, day(go)), `${g} đáy thuyền thót`).toBeLessThan(rongH(go, yT) - 3);
      expect(
        o_.map((q) => q[1]),
        `${g} mạn vàng, bốn ô cửa`,
      ).toEqual([...Array(14).fill(yT - 1), ...Array(4).fill(yT)]);
      const song = phu.filter((q) => q[1] > day(go));
      expect(song.length, `${g} sóng`).toBeGreaterThanOrEqual(24);
      expect(new Set(song.map((q) => q[1])).size, `${g} hai hàng sóng`).toBe(2);
      for (const y of [cao(song), day(song)])
        expect(tach(song, y), `${g} sóng đứt quãng ${y}`).toBeGreaterThanOrEqual(4);
      // 72: nhị nâu tròn lấm tấm hạt, cánh vàng nhọn ôm đủ bốn phía, cuống và hai lá màu phụ bên dưới
      const hd = ch(72);
      const [nhi, canh, la] = ["GRIP", "GOLD", "SUB"].map((r) => cua(hd, r)) as [
        Diem[],
        Diem[],
        Diem[],
      ];
      const xH = tb(nhi, 0);
      expect(nhi.length, `${g} nhị hoa`).toBeGreaterThanOrEqual(52);
      expect(canh.length, `${g} cánh hoa`).toBeGreaterThanOrEqual(68);
      expect(nhi.filter((q) => q[2] === dai("GRIP")[3]).length, `${g} hạt trên nhị`).toBe(5);
      expect(cao(canh), `${g} cánh trên`).toBe(cao(nhi) - 2);
      expect(day(canh), `${g} cánh dưới`).toBeGreaterThanOrEqual(day(nhi) + 2);
      for (let y = cao(nhi); y <= day(nhi); y++)
        for (const h of [-1, 1]) {
          const xs = hang(nhi, y).map((q) => (q[0] - xH) * h);
          expect(
            canh.filter((q) => q[1] === y && (q[0] - xH) * h > Math.max(...xs)).length,
            `${g} cánh hai bên ${h} ${y}`,
          ).toBeGreaterThanOrEqual(1);
        }
      expect(tach(canh, cao(canh)), `${g} đầu cánh nhọn`).toBe(2);
      expect(tach(canh, cao(canh) + 1), `${g} cánh tách`).toBe(3);
      expect(
        canh.filter((q) => q[2] === dai("GOLD")[2] || q[2] === dai("GOLD")[1]).length,
        `${g} cánh có bóng`,
      ).toBeGreaterThanOrEqual(10);
      for (const h of [-1, 1]) {
        expect(
          la.filter((q) => (q[0] - xH) * h > 1).length,
          `${g} lá hoa ${h}`,
        ).toBeGreaterThanOrEqual(6);
      }
      expect(cao(la), `${g} cuống liền hoa`).toBeLessThanOrEqual(day(canh));
    }
  });
});

describe("thẻ duyệt và tệp sinh", () => {
  it("tờ lớp và thẻ đã commit đúng bằng đầu ra của mã; gói game chưa có tệp nào của lô", () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "trang-phuc-35-"));
    try {
      writeTrangPhuc35(path.join(dir, "lop"));
      for (const S of SZ) {
        const [a, b] = [path.join(dir, "lop", S.id), repo(`docs/art/ngoai-hinh/trang-phuc-35/${S.id}`)]; // prettier-ignore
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
      writeTrangPhuc35TuLam(dir);
      const doc = (d: string) =>
        JSON.parse(fs.readFileSync(path.join(d, "manifest.json"), "utf-8"));
      const [moi, cu] = [doc(dir), doc(repo("docs/art/tu-lam"))];
      const the = theTrangPhuc35() as any[];
      expect(the.map((t) => t.ma)).toEqual([
        "YP-155", "YP-156", "YP-157", "YP-158", "MU-109", "MU-110", "MU-111", "AC-71", "AC-72",
      ]); // prettier-ignore
      for (const t of the) {
        expect(cu.ma[t.ma]).toEqual(moi.ma[t.ma]);
        expect(t.chu_thich.length, t.ma).toBeLessThanOrEqual(200);
        expect(t.chu_thich).not.toContain("undefined");
        expect(
          fs
            .readFileSync(repo(`docs/art/tu-lam/${t.ma}/T.png`))
            .equals(fs.readFileSync(path.join(dir, t.ma, "T.png"))),
          `${t.ma} lệch: chạy node client/scripts/avatar/the-trang-phuc-35.mjs`,
        ).toBe(true);
      }
    } finally {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  }, 60000);
});
