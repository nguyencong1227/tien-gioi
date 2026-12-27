// Trang phục đợt bốn mươi mốt (QUYET_DINH_M3 mục 100.4, #2831): y phục 179-182, mũ 127-129, áo choàng 83-84.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { COSMETICS } from "../../../shared/src/cosmetics";
import { CHOANG } from "./ao-choang.mjs";
import { frameLayers, LOOKS, OUTFIT_BAC } from "./compose.mjs";
import { MA_OUTFIT_KD } from "./do-khoi-dau.mjs";
import { DRAWN_DIRS, SHEET_ANIMS, writeTrangPhuc41 } from "./gen-avatar.mjs";
import { headTileSize, MARKER, RAMP } from "./layers.mjs";
import { MA_MAT, matTile } from "./mat.mjs";
import { MA_MU, muTile } from "./mu.mjs";
import { SIZES, skeleton } from "./rig.mjs";
import { MA_SHOP } from "./shop.mjs";
import { theTrangPhuc41, writeTrangPhuc41TuLam } from "./the-trang-phuc-41.mjs";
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
import { MA_CHOANG_TP40, MA_MU_TP40, MA_OUTFIT_TP40 } from "./trang-phuc-40.mjs";
import * as TP from "./trang-phuc-41.mjs";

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
// chữ theo bộ màu của từng điểm (chấm: vải nền hoặc trống)
const CHU = { SUB: "s", WHITE: "w", GOLD: "g", GRIP: "k" };
const luoi = (p: Diem[], xs: number[], ys: number[]) =>
  ys.map((y) => xs.map((x) => { const q = p.filter((v) => v[0] === x && v[1] === y); return Object.entries(CHU).find(([r]) => cua(q, r).length)?.[1] ?? "."; }).join("")); // prettier-ignore
const day = (a: number, b: number) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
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
  ["outfit", TP.OUTFITS_TP41, TP.OUTFITS_TP41_MAU, [179, 180, 181, 182], [...MA_OUTFIT_TP40, ...MA_OUTFIT_TP39, ...MA_OUTFIT_TP38, ...MA_OUTFIT_TP37, ...MA_OUTFIT_TP36, ...MA_OUTFIT_TP35, ...MA_OUTFIT_TP34, ...MA_OUTFIT_TP33, ...MA_OUTFIT_TP32, ...MA_OUTFIT_TP31, ...MA_OUTFIT_TP30, ...MA_OUTFIT_TP29, ...MA_OUTFIT_TP28, ...MA_OUTFIT_TP27, ...MA_OUTFIT_TP26, ...MA_OUTFIT_TP25, ...MA_OUTFIT_TP24, ...MA_OUTFIT_TP23, ...MA_OUTFIT_TP22, ...MA_OUTFIT_TP21, ...MA_OUTFIT_TP20, ...MA_OUTFIT_TP19, ...MA_OUTFIT_TP18, ...MA_OUTFIT_TP17, ...MA_OUTFIT_TP16, ...MA_OUTFIT_TP15, ...MA_OUTFIT_TP14, ...MA_OUTFIT_TP13, ...MA_OUTFIT_TP12, ...MA_OUTFIT_TP11, ...MA_OUTFIT_TP10, ...MA_OUTFIT_TP9, ...MA_OUTFIT_TP8, ...MA_OUTFIT_TP7, ...MA_OUTFIT_TP6, ...MA_OUTFIT_TP5, ...MA_OUTFIT_TP4, ...MA_OUTFIT_TP3, ...MA_OUTFIT_TP2, ...MA_OUTFIT_KD, ...MA_SHOP.outfit!]],
  ["hat", TP.MU_TP41, TP.MU_TP41_MAU, [127, 128, 129], [...MA_MU_TP40, ...MA_MU_TP39, ...MA_MU_TP38, ...MA_MU_TP37, ...MA_MU_TP36, ...MA_MU_TP35, ...MA_MU_TP34, ...MA_MU_TP33, ...MA_MU_TP32, ...MA_MU_TP31, ...MA_MU_TP30, ...MA_MU_TP29, ...MA_MU_TP28, ...MA_MU_TP27, ...MA_MU_TP26, ...MA_MU_TP25, ...MA_MU_TP24, ...MA_MU_TP23, ...MA_MU_TP22, ...MA_MU_TP21, ...MA_MU_TP20, ...MA_MU_TP19, ...MA_MU_TP18, ...MA_MU_TP17, ...MA_MU_TP16, ...MA_MU_TP15, ...MA_MU_TP14, ...MA_MU_TP13, ...MA_MU_TP12, ...MA_MU_TP11, ...MA_MU_TP10, ...MA_MU_TP9, ...MA_MU_TP8, ...MA_MU_TP7, ...MA_MU_TP6, ...MA_MU_TP5, ...MA_MU_TP4, ...MA_MU, ...MA_MU_TP2, ...MA_MU_TP3]],
  ["cloak", TP.CHOANG_TP41, TP.CHOANG_TP41_MAU, [83, 84], [...MA_CHOANG_TP40, ...MA_CHOANG_TP39, ...MA_CHOANG_TP38, ...MA_CHOANG_TP37, ...MA_CHOANG_TP36, ...MA_CHOANG_TP35, ...MA_CHOANG_TP34, ...MA_CHOANG_TP33, ...MA_CHOANG_TP32, ...MA_CHOANG_TP31, ...MA_CHOANG_TP30, ...MA_CHOANG_TP29, ...MA_CHOANG_TP28, ...MA_CHOANG_TP27, ...MA_CHOANG_TP26, ...MA_CHOANG_TP25, ...MA_CHOANG_TP24, ...MA_CHOANG_TP23, ...MA_CHOANG_TP22, ...MA_CHOANG_TP21, ...MA_CHOANG_TP20, ...MA_CHOANG_TP19, ...MA_CHOANG_TP18, ...MA_CHOANG_TP17, ...MA_CHOANG_TP16, ...MA_CHOANG_TP15, ...MA_CHOANG_TP14, ...MA_CHOANG_TP13, ...MA_CHOANG_TP12, ...MA_CHOANG_TP11, ...MA_CHOANG_TP10, ...MA_CHOANG_TP9, ...MA_CHOANG_TP8, ...MA_CHOANG_TP7, ...MA_CHOANG_TP6, ...MA_CHOANG_TP5, ...MA_CHOANG_TP4, ...MA_CHOANG_TP3, ...MA_CHOANG_TP2, ...Object.keys(CHOANG), ...MA_SHOP.cloak!]],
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

describe("y phục 179-182", () => {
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
          ...MA_OUTFIT_TP40,
        ];
        const ma = [...(f ? [] : cu), ...TP.MA_OUTFIT_TP41];
        const hinh = ma.map((o: string) => lop(S, { outfit: o }, g, d, a, f));
        expect(new Set(hinh.map((p) => JSON.stringify(p))).size, nhan).toBe(ma.length);
        const ngoi = a === "meditate" || a === "die";
        hinh.slice(-4).forEach((p, i) => {
          for (const [x, y, c] of p)
            if (!ok.has(c) || x === 0 || x === S.W - 1 || y === 0 || (!ngoi && y === S.H - 1))
              expect.fail(`${TP.MA_OUTFIT_TP41[i]} ${nhan}: (${x},${y}) #${c.toString(16)}`);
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
      for (const m of [179, 180, 181, 182]) {
        expect(lo(m, g, "idle", 0), `${m} ${g}`).toBeLessThanOrEqual(3);
        const di = Array.from({ length: 6 }, (_, f) => lo(m, g, "walk", f));
        expect(Math.max(...di), `${m} ${g} đi`).toBeGreaterThanOrEqual(2);
      }
    }
  });

  it.each(CO)("%s: nét riêng: tên lửa / bánh vòng / heo con / tàu ngầm", (_i, S) => {
    for (const g of GIOI)
      for (const d of DRAWN_DIRS) {
        const K = skeleton(S, g, d, "idle", 0) as any;
        const nhan = `${g} ${d}`;
        const hep = d === "right";
        const x0 = Math.round(K.hipC.x);
        // mỗi hàng chín cột giữa vạt (ở 40x52 và nhìn ngang bảy cột; bỏ một, hai hàng trên vì tay áo che), rồi ba hàng sát gấu
        const HINH = {
          // mũi nhọn, cửa tròn có loá, hai cánh rời thân, lửa vàng
          179: [
            "....s....",
            "...sss...",
            "..sssss..",
            "..wwwww..",
            "..wkkkw..",
            "..wkwkw..",
            "..wkkkw..",
            "..wwwww..",
            "sswwwwwss",
            "sswwwwwss",
            "s.sssss.s",
            "...ggg...",
            "....g....",
          ],
          // lỗ giữa thấy vải, cốm trắng vàng rải quanh, đáy bánh vàng
          180: [
            "..sssss..",
            "sswsssgss",
            "sssssssss",
            "wssssssws",
            "sss...ssg",
            "ss.....ss",
            "ss.....ws",
            "ss.....ss",
            "sss...sss",
            "ssgssswss",
            "sssssssss",
            "ggsswssgg",
            "..ggggg..",
          ],
          // hai tai rời, mắt sẫm hai bên, mõm trắng hai lỗ mũi, nơ vàng nút sẫm
          181: [
            "s.......s",
            "ss.....ss",
            "sssssssss",
            "sssssssss",
            "sssssssss",
            "kkssssskk",
            "kkssssskk",
            "sswwwwwss",
            "swwkwkwws",
            "swwkwkwws",
            "sswwwwwss",
            ".sssssss.",
            "..ggkgg..",
          ],
          // kính tiềm vọng, tháp, ba cửa tròn, thân vàng, bọt trắng
          182: [
            "..kk.....",
            "...k.....",
            "...k.....",
            ".ssss....",
            ".ssss....",
            "ggggggggg",
            "ggggggggg",
            "wkgwkgwkg",
            "kkgkkgkkg",
            "ggggggggg",
            "ggggggggg",
            "..w....w.",
            "w....w...",
          ],
        };
        for (const [m, h] of Object.entries(HINH)) {
          const p = lop(S, { outfit: Number(m) }, g, d);
          const [n, bo] = hep ? [3, 2] : S.W > 40 ? [4, 0] : [3, 1];
          const cat = (r: string, k: number) => r.slice(4 - k, 5 + k);
          const y0 = S.ground - 14;
          expect(luoi(p, day(x0 - n, x0 + n), day(y0 + bo, y0 + 9)), `${m} ${nhan}: hình`).toEqual(
            h.slice(bo, 10).map((r) => cat(r, n)),
          );
          // ba hàng sát gấu: chỉ xét chỗ có nét, nền là gấu váy
          for (const [i, k] of [
            [10, n === 4 ? 4 : 2],
            [11, 2],
            [12, 1],
          ] as const) {
            const co = luoi(p, day(x0 - k, x0 + k), [y0 + i])[0]!;
            [...cat(h[i]!, k)].forEach((c, j) => {
              if (c !== ".") expect(co[j], `${m} ${nhan}: sát gấu hàng ${i} cột ${j}`).toBe(c);
              else
                expect(
                  k === 4 ? "swgk" : "wgk",
                  `${m} ${nhan}: thừa nét hàng ${i} cột ${j}`,
                ).not.toContain(co[j]);
            });
          }
        }
      }
  });
});

describe("mũ 127-129", () => {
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
        ...MA_MU_TP40,
        ...TP.MA_MU_TP41,
      ].map((m) => mu(S, m, d));
      expect(new Set(het.map((p) => JSON.stringify(p))).size, d).toBe(129);
      for (const m of TP.MA_MU_TP41) {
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

  it.each(CO)("%s: nét riêng: bóng đèn / vỏ sò / địa cầu", (_i, S) => {
    const cao = (p: Diem[]) => Math.min(...p.map((q) => q[1]));
    for (const d of DRAWN_DIRS) {
      for (const m of TP.MA_MU_TP41) {
        const p = frameLayers(S, { ...(LOOKS as any).nu, mu: m, toc: 3 }, d, "idle", 0).parts as any; // prettier-ignore
        expect(p.hairBack.tu, `${m} ${d}: giấu búi tóc`).toBeGreaterThan(0);
      }
      const hangX = (p: Diem[], y: number) => p.filter((q) => q[1] === y);
      const rong = (p: Diem[]) => Math.max(...p.map((q) => q[0])) - Math.min(...p.map((q) => q[0]));
      const lay = (m: string, ...r: string[]) => r.map((k) => cua(mu(S, m, d), k));
      const s_ = d === "up" ? -1 : 1;
      const cacHang = (p: Diem[]) => [...new Set(p.map((q) => q[1]))].sort((a, b) => a - b);
      const demHang = (p: Diem[]) => cacHang(p).map((y) => hangX(p, y).length);
      const day_ = (p: Diem[]) => Math.max(...p.map((q) => q[1]));
      // 127: bầu đèn gọn (không bẹp) có vệt loá lệch một bên, dây tóc sẫm hai cột nằm trọn trong bầu, đui hẹp hơn bầu, đế rộng
      const [bau, dui, loa, day4] = lay("127", "MAIN", "SUB", "WHITE", "GRIP") as [
        Diem[],
        Diem[],
        Diem[],
        Diem[],
      ];
      const caoBau = day_(bau) - cao(bau) + 1;
      expect(rong(bau) + 1, `${d}: bầu không bẹp`).toBeLessThanOrEqual(caoBau * 2);
      expect(demHang(day4), `${d}: dây tóc`).toEqual([2, 2, 2]);
      expect([rong(day4), day_(day4)], `${d}: dây tóc trong bầu`).toEqual([1, day_(bau)]);
      expect(demHang(loa), `${d}: vệt loá`).toEqual([1, 1]);
      expect((tb(bau, 0) - tb(loa, 0)) * s_, `${d}: loá lệch bên`).toBeGreaterThan(1.5);
      const co_ = dui.filter((q) => q[1] < day_(dui) - 1);
      expect(rong(bau) - rong(co_), `${d}: đui hẹp`).toBeGreaterThanOrEqual(d === "right" ? 3 : 4);
      expect(cacHang(co_).length, `${d}: đui hai vòng ren`).toBeGreaterThanOrEqual(2);
      expect(rong(dui) - rong(bau), `${d}: đế rộng`).toBeGreaterThanOrEqual(3);
      // 128: mặt vỏ xoè rộng ở giữa thu về gốc, nan sáng tối xen kẽ, viên ngọc tròn ở gốc nan, đế màu phụ
      const [vo, deV, ngoc] = lay("128", "MAIN", "SUB", "WHITE") as [Diem[], Diem[], Diem[]];
      expect(demHang(ngoc), `${d}: ngọc tròn`).toEqual([2, 4, 4, 2]);
      expect(Math.abs(tb(ngoc, 0) - tb(vo, 0)), `${d}: ngọc ở giữa`).toBeLessThan(1);
      const beV = cacHang(vo).map((y) => rong(hangX(vo, y)));
      const toV = Math.max(...beV);
      expect(toV - beV.at(-1)!, `${d}: vỏ thu ở gốc`).toBeGreaterThanOrEqual(6);
      expect(toV - beV[0]!, `${d}: vỏ bo ở đỉnh`).toBeGreaterThanOrEqual(d === "right" ? 7 : 8);
      const nan = hangX(vo, cao(vo) + 2).sort((a, b) => a[0] - b[0]).map((q) => q[2] === dai("MAIN")[2] || q[2] === dai("MAIN")[3]); // prettier-ignore
      expect(
        nan.filter((v, i) => i && v !== nan[i - 1]).length,
        `${d}: nan đổi sắc`,
      ).toBeGreaterThanOrEqual(8);
      expect(rong(deV) - beV.at(-1)!, `${d}: đế sò`).toBeGreaterThanOrEqual(d === "right" ? 3 : 4);
      expect(cao(deV), `${d}: đế dưới vỏ`).toBeGreaterThan(day_(vo));
      // 129: quả cầu tròn đứng trên đế vàng, chóp trục vàng nhô lên, lục địa bốn hàng lệch bên (nhìn sau lật)
      const [bien, dat, truc] = lay("129", "MAIN", "SUB", "GOLD") as [Diem[], Diem[], Diem[]];
      expect(demHang(dat), `${d}: lục địa`).toEqual([2, 5, 5, 3]);
      expect(
        (tb(bien, 0) - tb(hangX(dat, cao(dat)), 0)) * s_,
        `${d}: lục địa lật khi nhìn sau`,
      ).toBeGreaterThan(1);
      const cau = [...bien, ...dat];
      const beC = cacHang(cau).map((y) => rong(hangX(cau, y)));
      expect(
        [beC[0]!, beC.at(-1)!].every((v) => Math.max(...beC) - v >= 2),
        `${d}: cầu tròn`,
      ).toBe(true);
      expect(beC.length, `${d}: cầu cao`).toBeGreaterThanOrEqual(7);
      expect(cao(truc), `${d}: chóp trục`).toBe(cao(cau) - 1);
      expect(rong(hangX(truc, cao(truc))), `${d}: chóp hẹp`).toBeLessThanOrEqual(2);
      expect(rong(truc) - Math.max(...beC), `${d}: đế vàng rộng`).toBeGreaterThanOrEqual(2);
    }
  });
});

describe("áo choàng 83-84", () => {
  it.each(CO)(
    "%s: MỌI khung: không chạm mép, chỉ màu quy ước, khác nhau và khác món đợt ba tới bốn mươi",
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
          ...MA_CHOANG_TP40,
          ...TP.MA_CHOANG_TP41,
        ].map((m) => lop(S, { choang: m }, g, d, a, f, "cloak"));
        {
          const ds = ch;
          // nằm ngửa chỉ còn thấy cổ áo choàng: hai món cùng kiểu cổ được trùng (màu nhuộm vẫn khác)
          // ngồi thiền nhìn thẳng: vạt chỉ lộ vài điểm nền, hình ở lưng không thấy
          if (a !== "die" && !(a === "meditate" && d === "down"))
            expect(new Set(ds.map((p) => JSON.stringify(p))).size, nhan).toBe(79);
          for (const p of ds.slice(77))
            for (const q of p) if (!ok.has(q[2])) expect.fail(`${nhan} #${q[2].toString(16)}`);
        }
        for (const p of ch.slice(77))
          for (const [x, y] of p)
            if (x === 0 || x === S.W - 1 || y === 0) expect.fail(`choàng ${nhan} (${x},${y})`);
      });
    },
    60000,
  );

  it.each(CO)("%s: mũ liền một khối (kề cạnh) ở mọi hướng, không có hạt rời ngoài vỏ", (_i, S) => {
    for (const d of [...DRAWN_DIRS, "down_right", "up_right"])
      for (const m of TP.MA_MU_TP41) {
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
      for (const m of TP.MA_MU_TP41) {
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
    "%s: góc chéo: mỏ mép mũ không hàng nào thò ra so với nhìn thẳng, dây tóc, ngọc trai và lục địa dời theo góc",
    (_i, S) => {
      const o = (m: string, d: string) => diem(muTile(S, d, m).paint());
      for (const m of ["127", "128", "129"])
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
      for (const m of ["127", "128", "129"])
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
      for (const m of ["127", "128", "129"])
        for (const d of [...DRAWN_DIRS, "down_right", "up_right"])
          expect(thung(o(m, d)), `${m} ${d}: thủng`).toEqual([]);
      // góc chéo: dây tóc, vệt loá, ngọc và lục địa dời về phía đi, đế đứng yên
      for (const [cheo, thang, s_] of [
        ["down_right", "down", 1],
        ["up_right", "up", -1],
      ] as const) {
        const x = (m: string, h: string, k: string) => tb(cua(o(m, h), k), 0);
        for (const [m, r, than] of [
          ["127", "GRIP", "SUB"],
          ["127", "WHITE", "SUB"],
          ["128", "WHITE", "SUB"],
          ["129", "SUB", "GOLD"],
        ] as const) {
          expect(
            (x(m, cheo, r) - x(m, thang, r)) * s_,
            `${m} ${r} ${cheo}: dời theo góc`,
          ).toBeGreaterThan(0.15);
          expect(
            Math.abs(x(m, cheo, than) - x(m, thang, than)),
            `${m} ${cheo}: đế đứng yên`,
          ).toBeLessThan(0.5);
          expect(
            cua(o(m, cheo), r).length,
            `${m} ${r} ${cheo}: không mất nét`,
          ).toBeGreaterThanOrEqual(cua(o(m, thang), r).length * 0.8);
        }
      }
    },
  );

  it.each(CO)("%s: nét riêng: nhện / nhà nấm", (_i, S) => {
    for (const g of GIOI) {
      const J = skeleton(S, g, "up", "idle", 0) as any;
      const ch = (m: number) => lop(S, { choang: m }, g, "up", "idle", 0, "cloak").filter((q) => q[1] > J.shC.y + 6); // prettier-ignore
      const HINH = {
        // sợi tơ, tám chân gập hai bên, vân lưng trắng, hai mắt sẫm, nanh vàng
        83: [
          ".......ww.......",
          "..s....ww....s..",
          ".s.s..ssss..s.s.",
          "s...ssswwsss...s",
          "s.ssssswwsssss.s",
          ".s..sswwwwss..s.",
          "s..sssswwssss..s",
          "s.s.ssssssss.s.s",
          ".s.ssssssssss.s.",
          "..s..skssks..s..",
          ".s...skssks...s.",
          ".s....ssss....s.",
          "s.....g..g.....s",
          "s..............s",
          "................",
        ],
        // mái đốm trắng, tường trắng, cửa sẫm tay nắm vàng, cửa sổ và thềm vàng
        84: [
          ".....ssssss.....",
          "...ssswwsssss...",
          "..swwsssssssss..",
          ".sswwssswwsssss.",
          ".ssssssswwsssss.",
          "sswwssssssswwsss",
          "sswwssssssswwsss",
          "ssssssssssssssss",
          "...wwwwwwwwww...",
          "...wggwwkkwww...",
          "...wggwkkkkww...",
          "...wwwwkkgkww...",
          "...wwwwkkkkww...",
          "...wwwwkkkkww...",
          "..gggggggggggg..",
        ],
      };
      for (const [m, h] of Object.entries(HINH)) {
        const p = ch(Number(m));
        // cột trái của hình: theo hàng đầu (tơ hoặc chỏm mái)
        const net = cua(p, "SUB", "WHITE");
        const y0 = Math.min(...net.map((q) => q[1]));
        const xT =
          Math.min(...net.filter((q) => q[1] === y0).map((q) => q[0])) - h[0]!.search(/[^.]/);
        const co = luoi(p, day(xT, xT + 15), day(y0, y0 + 14));
        // ở 40x52 hàng thứ hai của áo hẹp nên mút chân nhện trên cùng bị cắt
        const bo = m === "83" && S.W === 40 ? 1 : -1;
        expect(
          co.filter((_r, i) => i !== bo),
          `${m} ${g}`,
        ).toEqual(h.filter((_r, i) => i !== bo));
      }
    }
  });
});

describe("thẻ duyệt và tệp sinh", () => {
  it("tờ lớp và thẻ đã commit đúng bằng đầu ra của mã; gói game chưa có tệp nào của lô", () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "trang-phuc-41-"));
    try {
      writeTrangPhuc41(path.join(dir, "lop"));
      for (const S of SZ) {
        const [a, b] = [path.join(dir, "lop", S.id), repo(`docs/art/ngoai-hinh/trang-phuc-41/${S.id}`)]; // prettier-ignore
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
      writeTrangPhuc41TuLam(dir);
      const doc = (d: string) =>
        JSON.parse(fs.readFileSync(path.join(d, "manifest.json"), "utf-8"));
      const [moi, cu] = [doc(dir), doc(repo("docs/art/tu-lam"))];
      const the = theTrangPhuc41() as any[];
      expect(the.map((t) => t.ma)).toEqual([
        "YP-179", "YP-180", "YP-181", "YP-182", "MU-127", "MU-128", "MU-129", "AC-83", "AC-84",
      ]); // prettier-ignore
      for (const t of the) {
        expect(cu.ma[t.ma]).toEqual(moi.ma[t.ma]);
        expect(t.chu_thich.length, t.ma).toBeLessThanOrEqual(200);
        expect(t.chu_thich).not.toContain("undefined");
        expect(
          fs
            .readFileSync(repo(`docs/art/tu-lam/${t.ma}/T.png`))
            .equals(fs.readFileSync(path.join(dir, t.ma, "T.png"))),
          `${t.ma} lệch: chạy node client/scripts/avatar/the-trang-phuc-41.mjs`,
        ).toBe(true);
      }
    } finally {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  }, 60000);
});
