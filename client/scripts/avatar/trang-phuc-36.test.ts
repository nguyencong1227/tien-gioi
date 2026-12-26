// Trang phục đợt ba mươi sáu (QUYET_DINH_M3 mục 100.4, #2831): y phục 159-162, mũ 112-114, áo choàng 73-74.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { COSMETICS } from "../../../shared/src/cosmetics";
import { CHOANG } from "./ao-choang.mjs";
import { frameLayers, LOOKS, OUTFIT_BAC } from "./compose.mjs";
import { MA_OUTFIT_KD } from "./do-khoi-dau.mjs";
import { DRAWN_DIRS, SHEET_ANIMS, writeTrangPhuc36 } from "./gen-avatar.mjs";
import { headTileSize, MARKER, RAMP } from "./layers.mjs";
import { MA_MAT, matTile } from "./mat.mjs";
import { MA_MU, muTile } from "./mu.mjs";
import { SIZES, skeleton } from "./rig.mjs";
import { MA_SHOP } from "./shop.mjs";
import { theTrangPhuc36, writeTrangPhuc36TuLam } from "./the-trang-phuc-36.mjs";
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
import * as TP from "./trang-phuc-36.mjs";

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
  ["outfit", TP.OUTFITS_TP36, TP.OUTFITS_TP36_MAU, [159, 160, 161, 162], [...MA_OUTFIT_TP35, ...MA_OUTFIT_TP34, ...MA_OUTFIT_TP33, ...MA_OUTFIT_TP32, ...MA_OUTFIT_TP31, ...MA_OUTFIT_TP30, ...MA_OUTFIT_TP29, ...MA_OUTFIT_TP28, ...MA_OUTFIT_TP27, ...MA_OUTFIT_TP26, ...MA_OUTFIT_TP25, ...MA_OUTFIT_TP24, ...MA_OUTFIT_TP23, ...MA_OUTFIT_TP22, ...MA_OUTFIT_TP21, ...MA_OUTFIT_TP20, ...MA_OUTFIT_TP19, ...MA_OUTFIT_TP18, ...MA_OUTFIT_TP17, ...MA_OUTFIT_TP16, ...MA_OUTFIT_TP15, ...MA_OUTFIT_TP14, ...MA_OUTFIT_TP13, ...MA_OUTFIT_TP12, ...MA_OUTFIT_TP11, ...MA_OUTFIT_TP10, ...MA_OUTFIT_TP9, ...MA_OUTFIT_TP8, ...MA_OUTFIT_TP7, ...MA_OUTFIT_TP6, ...MA_OUTFIT_TP5, ...MA_OUTFIT_TP4, ...MA_OUTFIT_TP3, ...MA_OUTFIT_TP2, ...MA_OUTFIT_KD, ...MA_SHOP.outfit!]],
  ["hat", TP.MU_TP36, TP.MU_TP36_MAU, [112, 113, 114], [...MA_MU_TP35, ...MA_MU_TP34, ...MA_MU_TP33, ...MA_MU_TP32, ...MA_MU_TP31, ...MA_MU_TP30, ...MA_MU_TP29, ...MA_MU_TP28, ...MA_MU_TP27, ...MA_MU_TP26, ...MA_MU_TP25, ...MA_MU_TP24, ...MA_MU_TP23, ...MA_MU_TP22, ...MA_MU_TP21, ...MA_MU_TP20, ...MA_MU_TP19, ...MA_MU_TP18, ...MA_MU_TP17, ...MA_MU_TP16, ...MA_MU_TP15, ...MA_MU_TP14, ...MA_MU_TP13, ...MA_MU_TP12, ...MA_MU_TP11, ...MA_MU_TP10, ...MA_MU_TP9, ...MA_MU_TP8, ...MA_MU_TP7, ...MA_MU_TP6, ...MA_MU_TP5, ...MA_MU_TP4, ...MA_MU, ...MA_MU_TP2, ...MA_MU_TP3]],
  ["cloak", TP.CHOANG_TP36, TP.CHOANG_TP36_MAU, [73, 74], [...MA_CHOANG_TP35, ...MA_CHOANG_TP34, ...MA_CHOANG_TP33, ...MA_CHOANG_TP32, ...MA_CHOANG_TP31, ...MA_CHOANG_TP30, ...MA_CHOANG_TP29, ...MA_CHOANG_TP28, ...MA_CHOANG_TP27, ...MA_CHOANG_TP26, ...MA_CHOANG_TP25, ...MA_CHOANG_TP24, ...MA_CHOANG_TP23, ...MA_CHOANG_TP22, ...MA_CHOANG_TP21, ...MA_CHOANG_TP20, ...MA_CHOANG_TP19, ...MA_CHOANG_TP18, ...MA_CHOANG_TP17, ...MA_CHOANG_TP16, ...MA_CHOANG_TP15, ...MA_CHOANG_TP14, ...MA_CHOANG_TP13, ...MA_CHOANG_TP12, ...MA_CHOANG_TP11, ...MA_CHOANG_TP10, ...MA_CHOANG_TP9, ...MA_CHOANG_TP8, ...MA_CHOANG_TP7, ...MA_CHOANG_TP6, ...MA_CHOANG_TP5, ...MA_CHOANG_TP4, ...MA_CHOANG_TP3, ...MA_CHOANG_TP2, ...Object.keys(CHOANG), ...MA_SHOP.cloak!]],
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

describe("y phục 159-162", () => {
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
        ];
        const ma = [...(f ? [] : cu), ...TP.MA_OUTFIT_TP36];
        const hinh = ma.map((o: string) => lop(S, { outfit: o }, g, d, a, f));
        expect(new Set(hinh.map((p) => JSON.stringify(p))).size, nhan).toBe(ma.length);
        const ngoi = a === "meditate" || a === "die";
        hinh.slice(-4).forEach((p, i) => {
          for (const [x, y, c] of p)
            if (!ok.has(c) || x === 0 || x === S.W - 1 || y === 0 || (!ngoi && y === S.H - 1))
              expect.fail(`${TP.MA_OUTFIT_TP36[i]} ${nhan}: (${x},${y}) #${c.toString(16)}`);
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
      for (const m of [159, 160, 161, 162]) {
        expect(lo(m, g, "idle", 0), `${m} ${g}`).toBeLessThanOrEqual(3);
        const di = Array.from({ length: 6 }, (_, f) => lo(m, g, "walk", f));
        expect(Math.max(...di), `${m} ${g} đi`).toBeGreaterThanOrEqual(2);
      }
    }
  });

  it.each(CO)("%s: nét riêng: khỉ con / quạt xếp / rắn cuộn / cún con", (_i, S) => {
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
        const cot = (p: Diem[], y: number) => hang(p, y).map((q) => q[0] - x0);
        // 159: mặt sáng thắt eo giữa hốc mắt và mõm rộng, hai mắt cao hai điểm, hai lỗ mũi, miệng ngang; tai tròn lòng sẫm
        const [kh, khT, khN] = ["SUB", "WHITE", "GRIP"].map((r) => vt(159, r)) as [
          Diem[],
          Diem[],
          Diem[],
        ];
        const yK = cao(khN);
        for (const i of [0, 1, 4])
          expect(cot(khN, yK + i), `${nhan}: mắt, mũi khỉ ${i}`).toEqual([-1, 1]);
        expect(cot(khN, yK + 6), `${nhan}: miệng khỉ`).toEqual([-2, -1, 0, 1, 2]);
        expect(doan(khT, yK - 1), `${nhan}: hai vòm mắt`).toBe(2);
        expect(hang(khT, yK + 2).length, `${nhan}: eo mặt`).toBe(3);
        expect(hang(khT, yK + 5).length, `${nhan}: mõm rộng`).toBe(9);
        expect(kh.length, `${nhan}: lông khỉ`).toBeGreaterThanOrEqual(hep ? 54 : 80);
        if (!hep) for (const h of [-5, 5]) for (const y of [yK, yK + 1]) expect(sac(kh, "SUB", 2).some((q) => q[0] === x0 + h && q[1] === y), `${nhan}: lòng tai khỉ ${h}`).toBe(true); // prettier-ignore
        // 160: vành vàng cong, nan trắng toả, nan gỗ chụm về chốt vàng, tua màu phụ dưới chốt
        const [qx, qxT, qxG, qxV] = ["SUB", "WHITE", "GRIP", "GOLD"].map((r) => vt(160, r)) as [
          Diem[],
          Diem[],
          Diem[],
          Diem[],
        ];
        const yC = day(qxV);
        expect(cot(qxV, yC), `${nhan}: chốt quạt`).toEqual([0]);
        if (!hep) expect(cot(qxV, cao(qxV)), `${nhan}: đỉnh vành`).toEqual([-2, -1, 0, 1, 2]);
        expect(qxV.length, `${nhan}: vành vàng`).toBeGreaterThanOrEqual(hep ? 7 : 17);
        expect(qxT.length, `${nhan}: nan trắng`).toBeGreaterThanOrEqual(hep ? 17 : 20);
        expect(doan(qxT, yC - 6), `${nhan}: nan tách nhau`).toBe(3);
        const mq = qx.filter((q) => q[1] < yC - 2);
        expect(mq.length, `${nhan}: mặt quạt`).toBeGreaterThanOrEqual(hep ? 27 : 30);
        const beG = [2, 1, 0].map((i) => { const v = cot(qxG, yC - i); return v.at(-1)! - v[0]! + 1; }); // prettier-ignore
        expect(beG, `${nhan}: nan gỗ chụm`).toEqual([7, 5, 3]);
        expect(doan(qxG, yC - 2), `${nhan}: nan gỗ rời`).toBe(3);
        expect(
          cot(qx, yC + 1).filter((x) => Math.abs(x) < 3),
          `${nhan}: dây tua`,
        ).toEqual([0]);
        // 161: đầu ngóc quay theo hướng đi, bụng trắng dọc cổ, hai khoanh ngăn bằng vệt sẫm, vảy trắng, chót đuôi bên kia
        const [ra, raT, raN] = ["SUB", "WHITE", "GRIP"].map((r) => vt(161, r)) as [
          Diem[],
          Diem[],
          Diem[],
        ];
        const matR = raN.filter((q) => q[1] === cao(raN));
        expect(matR.length, `${nhan}: mắt rắn`).toBe(1);
        const [xR, yR] = matR[0]!;
        expect((xR - x0) * h_, `${nhan}: đầu rắn theo hướng đi`).toBeGreaterThanOrEqual(1);
        const luoi = raN.filter((q) => q[1] === yR + 1);
        expect(luoi.length, `${nhan}: lưỡi rắn`).toBe(hep ? luoi.length : 1);
        for (const q of luoi) expect((q[0] - xR) * h_, `${nhan}: lưỡi thè trước mặt`).toBe(3);
        const ngan = [...new Set(sac(ra, "SUB", 2).map((q) => q[1]))].filter(
          (y) => hang(sac(ra, "SUB", 2), y).length > 5,
        );
        expect(ngan[0], `${nhan}: khoanh trên`).toBe(yR + 8);
        const co_ = raT.filter((q) => q[1] < yR + 6);
        expect(co_.length, `${nhan}: bụng rắn`).toBeGreaterThanOrEqual(6);
        const vay_ = raT.filter((q) => q[1] >= yR + 6);
        expect(vay_.length, `${nhan}: vảy rắn`).toBeGreaterThanOrEqual(8);
        expect(
          vay_.some((q) => q[1] < ngan[0]!) && vay_.some((q) => q[1] > ngan[0]!),
          `${nhan}: vảy hai khoanh`,
        ).toBe(true);
        const dauR = ra.filter((q) => q[1] <= yR + 1);
        expect(dauR.length, `${nhan}: đầu rắn`).toBeGreaterThanOrEqual(15);
        if (!hep)
          expect(
            ra.filter((q) => q[1] >= yR + 5 && q[1] <= yR + 6 && (q[0] - xR) * h_ <= -8).length,
            `${nhan}: chót đuôi`,
          ).toBeGreaterThanOrEqual(1);
        expect(
          ra.filter((q) => q[1] > yR + 5).length,
          `${nhan}: khoanh rắn`,
        ).toBeGreaterThanOrEqual(hep ? 52 : 63);
        // 162: một mắt nằm trong mảng màu phụ, mắt kia trên nền trắng, mũi nhọn xuống, miệng cong, tai cụp lòng sẫm, chuông vàng
        const [cn, cnT, cnN, cnV] = ["SUB", "WHITE", "GRIP", "GOLD"].map((r) => vt(162, r)) as [
          Diem[],
          Diem[],
          Diem[],
          Diem[],
        ];
        const yN = cao(cnN);
        expect(
          [0, 1, 3, 4, 5, 6].map((i) => cot(cnN, yN + i)),
          `${nhan}: mắt, mũi, miệng cún`,
        ).toEqual([[-2, 2], [-2, 2], [-1, 0, 1], [0], [-2, 0, 2], [-1, 0, 1]]);
        for (const i of [-1, 1])
          expect(co(cn, x0 + 2 + i, yN), `${nhan}: mảng quanh mắt ${i}`).toBe(true);
        for (const i of [-1, 1])
          expect(co(cnT, x0 - 2 + i, yN), `${nhan}: mắt bên trắng ${i}`).toBe(true);
        expect(cnT.length, `${nhan}: mặt cún`).toBeGreaterThanOrEqual(52);
        expect(cn.length, `${nhan}: tai và mảng`).toBeGreaterThanOrEqual(hep ? 55 : 62);
        expect(cnV.length, `${nhan}: chuông cún`).toBeGreaterThanOrEqual(6);
        if (!hep)
          for (const h of [-5, 5])
            expect(
              sac(cn, "SUB", 2).some((q) => q[0] === x0 + h && q[1] === yN + 2),
              `${nhan}: lòng tai cún ${h}`,
            ).toBe(true);
      }
  });
});

describe("mũ 112-114", () => {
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
        ...TP.MA_MU_TP36,
      ].map((m) => mu(S, m, d));
      expect(new Set(het.map((p) => JSON.stringify(p))).size, d).toBe(114);
      for (const m of TP.MA_MU_TP36) {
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

  it.each(CO)("%s: nét riêng: cái nồi / hai quyển sách / nơ lớn", (_i, S) => {
    const cao = (p: Diem[]) => Math.min(...p.map((q) => q[1]));
    for (const d of DRAWN_DIRS) {
      for (const m of TP.MA_MU_TP36) {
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
      const lay = (m: string, ...r: string[]) => r.map((k) => cua(mu(S, m, d), k));
      // 112: thân nồi và vung ngăn bằng vành màu phụ, núm trên đỉnh, hai quai chìa hai bên (nhìn ngang quai ở giữa mặt nồi)
      const [noi, dong] = lay("112", "MAIN", "SUB") as [Diem[], Diem[]];
      const yVanh = [...new Set(dong.map((q) => q[1]))].find(
        (y) => rong(hangX(dong, y)) >= rong(hangX(noi, day(noi))),
      )!;
      expect(yVanh, `${d}: vành nồi`).toBeDefined();
      expect(noi.filter((q) => q[1] < yVanh).length, `${d}: vung nồi`).toBeGreaterThanOrEqual(
        d === "right" ? 22 : 20,
      );
      expect(noi.filter((q) => q[1] > yVanh).length, `${d}: thân nồi`).toBeGreaterThanOrEqual(
        d === "right" ? 67 : 78,
      );
      const num = dong.filter((q) => q[1] < cao(noi));
      expect(num.length > 0 && rong(num) <= 4, `${d}: núm vung`).toBe(true);
      expect(rong(hangX(noi, cao(noi))), `${d}: vung vòm`).toBeLessThan(rong(noi) - 5);
      const quai = dong.filter((q) => q[1] > yVanh + 1);
      const xN = tb(noi, 0);
      for (const h of d === "right" ? [] : [-1, 1]) {
        const p = quai.filter((q) => (q[0] - xN) * h > rong(noi) / 2);
        expect(p.length, `${d}: quai ${h}`).toBeGreaterThanOrEqual(9);
      }
      if (d === "right") {
        expect(Math.abs(tb(quai, 0) - xN), "quai giữa mặt nồi").toBeLessThan(1);
        expect(rong(quai), "chỉ một quai").toBeLessThan(6);
        expect(quai.length, "quai nhìn ngang").toBeGreaterThanOrEqual(9);
      }
      // 113: quyển trên màu phụ hẹp và lệch phải, quyển dưới màu chính; ruột giấy trắng hở bên phải, gáy trái kín
      const [duoiS, trenS, giay] = lay("113", "MAIN", "SUB", "WHITE") as [Diem[], Diem[], Diem[]];
      expect(day(trenS), `${d}: quyển phụ ở trên`).toBeLessThanOrEqual(cao(duoiS));
      expect(rong(duoiS), `${d}: quyển dưới rộng hơn`).toBeGreaterThan(rong(trenS));
      expect(tb(trenS, 0) - tb(duoiS, 0), `${d}: hai quyển lệch`).toBeGreaterThan(0.5);
      for (const [ten, bia] of [
        ["trên", trenS],
        ["dưới", duoiS],
      ] as const) {
        const g_ = giay.filter((q) => q[1] >= cao(bia) && q[1] <= day(bia));
        expect(new Set(g_.map((q) => q[1])).size, `${d}: ruột giấy ${ten}`).toBeGreaterThanOrEqual(
          1,
        );
        expect(cao(g_) > cao(bia) + 1 || ten === "dưới", `${d}: bìa ${ten} dày`).toBe(true);
        expect(
          Math.min(...g_.map((q) => q[0])) - Math.min(...bia.map((q) => q[0])),
          `${d}: gáy ${ten} kín`,
        ).toBeGreaterThanOrEqual(3);
        expect(
          Math.max(...bia.map((q) => q[0])) - Math.max(...g_.map((q) => q[0])),
          `${d}: mép giấy ${ten} hở`,
        ).toBeLessThanOrEqual(1);
      }
      expect(giay.length, `${d}: ruột giấy`).toBeGreaterThanOrEqual(d === "right" ? 42 : 44);
      // 114: hai cánh nơ rời nhau loe ra ngoài, lòng sẫm gần nút, nút sáng ở giữa, băng đô dưới cánh
      const [canhN, nut] = lay("114", "MAIN", "SUB") as [Diem[], Diem[]];
      const bang = nut.filter((q) => q[1] > day(canhN) - 1);
      const nutG = nut.filter((q) => q[1] <= day(canhN) - 1);
      const xNo = tb(nutG, 0);
      expect(nutG.length, `${d}: nút nơ`).toBeGreaterThanOrEqual(d === "right" ? 25 : 20);
      expect(bang.length, `${d}: băng đô`).toBeGreaterThanOrEqual(d === "right" ? 20 : 24);
      for (const h of [-1, 1]) {
        const c = canhN.filter((q) => (q[0] - xNo) * h > 0);
        const X = [...new Set(c.map((q) => (q[0] - xNo) * h))].sort((a, b) => a - b);
        const caoCot = (x: number) => c.filter((q) => (q[0] - xNo) * h === x).length;
        expect(c.length, `${d}: cánh nơ ${h}`).toBeGreaterThanOrEqual(d === "right" ? 28 : 47);
        if (d === "right") continue;
        expect(caoCot(X.at(-1)!) - caoCot(X[0]!), `${d}: cánh loe ${h}`).toBeGreaterThanOrEqual(2);
        const long = sac(c, "MAIN", 2);
        expect(long.length, `${d}: lòng cánh ${h}`).toBeGreaterThanOrEqual(1);
        expect((tb(long, 0) - tb(c, 0)) * h, `${d}: lòng gần nút ${h}`).toBeLessThan(0);
      }
      expect(rong(canhN), `${d}: bề ngang nơ`).toBeGreaterThanOrEqual(d === "right" ? 11 : 17);
      if (d === "right") expect(rong(canhN), "nơ nhìn ngang hẹp lại").toBeLessThan(15);
    }
  });
});

describe("áo choàng 73-74", () => {
  it.each(CO)(
    "%s: MỌI khung: không chạm mép, chỉ màu quy ước, khác nhau và khác món đợt ba tới ba mươi lăm",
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
          ...TP.MA_CHOANG_TP36,
        ].map((m) => lop(S, { choang: m }, g, d, a, f, "cloak"));
        {
          const ds = ch;
          // nằm ngửa chỉ còn thấy cổ áo choàng: hai món cùng kiểu cổ được trùng (màu nhuộm vẫn khác)
          // ngồi thiền nhìn thẳng: vạt chỉ lộ vài điểm nền, hình ở lưng không thấy
          if (a !== "die" && !(a === "meditate" && d === "down"))
            expect(new Set(ds.map((p) => JSON.stringify(p))).size, nhan).toBe(69);
          for (const p of ds.slice(67))
            for (const q of p) if (!ok.has(q[2])) expect.fail(`${nhan} #${q[2].toString(16)}`);
        }
        for (const p of ch.slice(67))
          for (const [x, y] of p)
            if (x === 0 || x === S.W - 1 || y === 0) expect.fail(`choàng ${nhan} (${x},${y})`);
      });
    },
    60000,
  );

  it.each(CO)("%s: mũ liền một khối (kề cạnh) ở mọi hướng, không có hạt rời ngoài vỏ", (_i, S) => {
    for (const d of [...DRAWN_DIRS, "down_right", "up_right"])
      for (const m of TP.MA_MU_TP36) {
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
      for (const m of TP.MA_MU_TP36) {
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
    "%s: góc chéo: mỏ mép mũ không hàng nào thò ra so với nhìn thẳng, quai nồi và cánh nơ thu theo góc",
    (_i, S) => {
      const o = (m: string, d: string) => diem(muTile(S, d, m).paint());
      for (const m of ["112", "113", "114"])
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
      for (const m of ["112", "113", "114"])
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
      // góc chéo: quai nồi và cánh nơ thu vào so với nhìn thẳng, nút nơ dời về phía mặt
      const be = (
        m: string,
        d: string,
        r: string,
        loc: (q: Diem, p: Diem[]) => boolean = () => true,
      ) => {
        const p = o(m, d);
        const x = cua(p, r)
          .filter((q) => loc(q, p))
          .map((q) => q[0]);
        return Math.max(...x) - Math.min(...x);
      };
      for (const [cheo, thang, h] of [
        ["down_right", "down", 1],
        ["up_right", "up", -1],
      ] as const) {
        const duoiVanh = (q: Diem, p: Diem[]) => q[1] >= day(p) - 4;
        expect(be("112", cheo, "SUB", duoiVanh), `${cheo} quai nồi`).toBeLessThan(
          be("112", thang, "SUB", duoiVanh) - 1,
        );
        expect(
          tb(
            cua(o("114", cheo), "SUB").filter((q) => q[2] === dai("SUB")[0]),
            0,
          ) * h,
          `${cheo} nút nơ`,
        ).toBeGreaterThan(
          tb(
            cua(o("114", thang), "SUB").filter((q) => q[2] === dai("SUB")[0]),
            0,
          ) * h,
        );
        expect(be("114", cheo, "MAIN"), `${cheo} cánh nơ`).toBeLessThan(
          be("114", thang, "MAIN") - 2,
        );
      }
    },
  );

  it.each(CO)("%s: nét riêng: hải đăng / đàn tỳ bà", (_i, S) => {
    for (const g of GIOI) {
      const J = skeleton(S, g, "up", "idle", 0) as any;
      const ch = (m: number) => lop(S, { choang: m }, g, "up", "idle", 0, "cloak").filter((q) => q[1] > J.shC.y + 6); // prettier-ignore
      const cao = (p: Diem[]) => Math.min(...p.map((q) => q[1]));
      const hang = (p: Diem[], y: number) =>
        p.filter((q) => q[1] === y).sort((a, b) => a[0] - b[0]);
      const rongH = (p: Diem[], y: number) => hang(p, y).at(-1)![0] - hang(p, y)[0]![0];
      const tach = (p: Diem[], y: number) =>
        hang(p, y).filter((q, i, a) => !i || q[0] - a[i - 1]![0] > 1).length;
      const cot = (p: Diem[], x: number) => p.filter((q) => q[0] === x);
      // 73: đèn vàng lõi trắng trên bệ, bốn luồng sáng trắng loe ra ngoài, tháp khoang trắng / màu phụ rộng dần, mỏm đá thót đáy, sóng hai bên
      const hd = ch(73);
      const [sang, thap, da_, den] = ["WHITE", "SUB", "GRIP", "GOLD"].map((r) => cua(hd, r)) as [
        Diem[],
        Diem[],
        Diem[],
        Diem[],
      ];
      const xD = tb(den, 0);
      expect(den.length, `${g} đèn vàng`).toBeGreaterThanOrEqual(12);
      expect(cao(den), `${g} đèn trên bệ`).toBeLessThan(cao(da_));
      const yD = tb(den, 1);
      for (const h of [-1, 1])
        for (const v of [-1, 1]) {
          const tia = sang.filter(
            (q) => (q[0] - xD) * h > 2.6 && (q[1] - yD) * v > 0.5 && q[1] < cao(thap),
          );
          expect(tia.length, `${g} luồng sáng ${h} ${v}`).toBeGreaterThanOrEqual(v < 0 ? 2 : 4);
          expect(
            tia.some((q) => (q[0] - xD) * h > 7),
            `${g} sáng toả xa ${h} ${v}`,
          ).toBe(true);
        }
      const than = thap.filter((q) => Math.abs(q[0] - xD) < 5 && q[1] < day(da_) - 1);
      const khoang = [...new Set(than.map((q) => q[1]))].sort((a, b) => a - b);
      expect(
        khoang.map((y) => y - khoang[0]!),
        `${g} hai khoang màu`,
      ).toEqual([0, 1, 3, 4]);
      expect(
        khoang.map((y) => rongH(than, y) + 1),
        `${g} tháp rộng dần`,
      ).toEqual([4, 4, 6, 8]);
      for (const i of [-1, 2])
        expect(
          hang(sang, khoang[0]! + i).filter((q) => Math.abs(q[0] - xD) < 4).length,
          `${g} khoang trắng ${i}`,
        ).toBeGreaterThanOrEqual(4);
      expect(rongH(da_, day(da_)), `${g} đá thót`).toBeLessThan(rongH(da_, day(da_) - 1));
      const song = thap.filter((q) => Math.abs(q[0] - xD) > 5);
      expect(song.length, `${g} sóng`).toBe(4);
      // 74: cần thon, thùng đàn phình dần xuống đáy bo, đôi dây trắng thẳng, phím và ngựa đàn vàng, hai lỗ âm, dải lụa hai bên
      const tb_ = ch(74);
      const [day_, lua, go, phim] = ["WHITE", "SUB", "GRIP", "GOLD"].map((r) => cua(tb_, r)) as [
        Diem[],
        Diem[],
        Diem[],
        Diem[],
      ];
      const xT = tb(day_, 0);
      const yG = cao(go);
      expect([...new Set(day_.map((q) => q[0]))].length, `${g} đôi dây`).toBe(2);
      expect(cot(day_, Math.floor(xT)).length, `${g} dây dài`).toBe(6);
      expect(rongH(go, yG + 3) + 1, `${g} cần thon`).toBe(2);
      const beG = [5, 6, 7, 8].map((i) => rongH(go, yG + i) + 1);
      expect(beG, `${g} thùng phình`).toEqual([4, 6, 8, 10]);
      expect(rongH(go, day(go)), `${g} đáy bo`).toBeLessThan(rongH(go, day(go) - 1));
      expect(hang(phim, day(phim)).length, `${g} ngựa đàn`).toBe(4);
      expect(day(phim), `${g} ngựa dưới dây`).toBe(day(day_) + 1);
      for (const h of [-1, 1]) {
        expect(
          phim.filter((q) => q[1] < day(phim) && (q[0] - xT) * h > 0).length,
          `${g} phím ${h}`,
        ).toBeGreaterThanOrEqual(5);
        expect(
          go.filter((q) => q[2] === dai("GRIP")[3] && (q[0] - xT) * h > 0).length,
          `${g} lỗ âm ${h}`,
        ).toBe(1);
        const l = lua.filter((q) => (q[0] - xT) * h > 1);
        expect(l.length, `${g} dải lụa ${h}`).toBeGreaterThanOrEqual(12);
        expect(day(l) - cao(l), `${g} lụa buông ${h}`).toBeGreaterThanOrEqual(6);
      }
    }
  });
});

describe("thẻ duyệt và tệp sinh", () => {
  it("tờ lớp và thẻ đã commit đúng bằng đầu ra của mã; gói game chưa có tệp nào của lô", () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "trang-phuc-36-"));
    try {
      writeTrangPhuc36(path.join(dir, "lop"));
      for (const S of SZ) {
        const [a, b] = [path.join(dir, "lop", S.id), repo(`docs/art/ngoai-hinh/trang-phuc-36/${S.id}`)]; // prettier-ignore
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
      writeTrangPhuc36TuLam(dir);
      const doc = (d: string) =>
        JSON.parse(fs.readFileSync(path.join(d, "manifest.json"), "utf-8"));
      const [moi, cu] = [doc(dir), doc(repo("docs/art/tu-lam"))];
      const the = theTrangPhuc36() as any[];
      expect(the.map((t) => t.ma)).toEqual([
        "YP-159", "YP-160", "YP-161", "YP-162", "MU-112", "MU-113", "MU-114", "AC-73", "AC-74",
      ]); // prettier-ignore
      for (const t of the) {
        expect(cu.ma[t.ma]).toEqual(moi.ma[t.ma]);
        expect(t.chu_thich.length, t.ma).toBeLessThanOrEqual(200);
        expect(t.chu_thich).not.toContain("undefined");
        expect(
          fs
            .readFileSync(repo(`docs/art/tu-lam/${t.ma}/T.png`))
            .equals(fs.readFileSync(path.join(dir, t.ma, "T.png"))),
          `${t.ma} lệch: chạy node client/scripts/avatar/the-trang-phuc-36.mjs`,
        ).toBe(true);
      }
    } finally {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  }, 60000);
});
