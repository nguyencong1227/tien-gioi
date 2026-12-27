// Trang phục đợt bốn mươi bốn (QUYET_DINH_M3 mục 100.4, #2831): y phục 191-194, mũ 136-138, áo choàng 89-90.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { COSMETICS } from "../../../shared/src/cosmetics";
import { CHOANG } from "./ao-choang.mjs";
import { frameLayers, LOOKS, OUTFIT_BAC } from "./compose.mjs";
import { MA_OUTFIT_KD } from "./do-khoi-dau.mjs";
import { DRAWN_DIRS, SHEET_ANIMS, writeTrangPhuc44 } from "./gen-avatar.mjs";
import { headTileSize, MARKER, RAMP } from "./layers.mjs";
import { MA_MAT, matTile } from "./mat.mjs";
import { MA_MU, muTile } from "./mu.mjs";
import { SIZES, skeleton } from "./rig.mjs";
import { MA_SHOP } from "./shop.mjs";
import { theTrangPhuc44, writeTrangPhuc44TuLam } from "./the-trang-phuc-44.mjs";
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
import { MA_CHOANG_TP41, MA_MU_TP41, MA_OUTFIT_TP41 } from "./trang-phuc-41.mjs";
import { MA_CHOANG_TP42, MA_MU_TP42, MA_OUTFIT_TP42 } from "./trang-phuc-42.mjs";
import { MA_CHOANG_TP43, MA_MU_TP43, MA_OUTFIT_TP43 } from "./trang-phuc-43.mjs";
import * as TP from "./trang-phuc-44.mjs";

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
  ["outfit", TP.OUTFITS_TP44, TP.OUTFITS_TP44_MAU, [191, 192, 193, 194], [...MA_OUTFIT_TP43, ...MA_OUTFIT_TP42, ...MA_OUTFIT_TP41, ...MA_OUTFIT_TP40, ...MA_OUTFIT_TP39, ...MA_OUTFIT_TP38, ...MA_OUTFIT_TP37, ...MA_OUTFIT_TP36, ...MA_OUTFIT_TP35, ...MA_OUTFIT_TP34, ...MA_OUTFIT_TP33, ...MA_OUTFIT_TP32, ...MA_OUTFIT_TP31, ...MA_OUTFIT_TP30, ...MA_OUTFIT_TP29, ...MA_OUTFIT_TP28, ...MA_OUTFIT_TP27, ...MA_OUTFIT_TP26, ...MA_OUTFIT_TP25, ...MA_OUTFIT_TP24, ...MA_OUTFIT_TP23, ...MA_OUTFIT_TP22, ...MA_OUTFIT_TP21, ...MA_OUTFIT_TP20, ...MA_OUTFIT_TP19, ...MA_OUTFIT_TP18, ...MA_OUTFIT_TP17, ...MA_OUTFIT_TP16, ...MA_OUTFIT_TP15, ...MA_OUTFIT_TP14, ...MA_OUTFIT_TP13, ...MA_OUTFIT_TP12, ...MA_OUTFIT_TP11, ...MA_OUTFIT_TP10, ...MA_OUTFIT_TP9, ...MA_OUTFIT_TP8, ...MA_OUTFIT_TP7, ...MA_OUTFIT_TP6, ...MA_OUTFIT_TP5, ...MA_OUTFIT_TP4, ...MA_OUTFIT_TP3, ...MA_OUTFIT_TP2, ...MA_OUTFIT_KD, ...MA_SHOP.outfit!]],
  ["hat", TP.MU_TP44, TP.MU_TP44_MAU, [136, 137, 138], [...MA_MU_TP43, ...MA_MU_TP42, ...MA_MU_TP41, ...MA_MU_TP40, ...MA_MU_TP39, ...MA_MU_TP38, ...MA_MU_TP37, ...MA_MU_TP36, ...MA_MU_TP35, ...MA_MU_TP34, ...MA_MU_TP33, ...MA_MU_TP32, ...MA_MU_TP31, ...MA_MU_TP30, ...MA_MU_TP29, ...MA_MU_TP28, ...MA_MU_TP27, ...MA_MU_TP26, ...MA_MU_TP25, ...MA_MU_TP24, ...MA_MU_TP23, ...MA_MU_TP22, ...MA_MU_TP21, ...MA_MU_TP20, ...MA_MU_TP19, ...MA_MU_TP18, ...MA_MU_TP17, ...MA_MU_TP16, ...MA_MU_TP15, ...MA_MU_TP14, ...MA_MU_TP13, ...MA_MU_TP12, ...MA_MU_TP11, ...MA_MU_TP10, ...MA_MU_TP9, ...MA_MU_TP8, ...MA_MU_TP7, ...MA_MU_TP6, ...MA_MU_TP5, ...MA_MU_TP4, ...MA_MU, ...MA_MU_TP2, ...MA_MU_TP3]],
  ["cloak", TP.CHOANG_TP44, TP.CHOANG_TP44_MAU, [89, 90], [...MA_CHOANG_TP43, ...MA_CHOANG_TP42, ...MA_CHOANG_TP41, ...MA_CHOANG_TP40, ...MA_CHOANG_TP39, ...MA_CHOANG_TP38, ...MA_CHOANG_TP37, ...MA_CHOANG_TP36, ...MA_CHOANG_TP35, ...MA_CHOANG_TP34, ...MA_CHOANG_TP33, ...MA_CHOANG_TP32, ...MA_CHOANG_TP31, ...MA_CHOANG_TP30, ...MA_CHOANG_TP29, ...MA_CHOANG_TP28, ...MA_CHOANG_TP27, ...MA_CHOANG_TP26, ...MA_CHOANG_TP25, ...MA_CHOANG_TP24, ...MA_CHOANG_TP23, ...MA_CHOANG_TP22, ...MA_CHOANG_TP21, ...MA_CHOANG_TP20, ...MA_CHOANG_TP19, ...MA_CHOANG_TP18, ...MA_CHOANG_TP17, ...MA_CHOANG_TP16, ...MA_CHOANG_TP15, ...MA_CHOANG_TP14, ...MA_CHOANG_TP13, ...MA_CHOANG_TP12, ...MA_CHOANG_TP11, ...MA_CHOANG_TP10, ...MA_CHOANG_TP9, ...MA_CHOANG_TP8, ...MA_CHOANG_TP7, ...MA_CHOANG_TP6, ...MA_CHOANG_TP5, ...MA_CHOANG_TP4, ...MA_CHOANG_TP3, ...MA_CHOANG_TP2, ...Object.keys(CHOANG), ...MA_SHOP.cloak!]],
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

describe("y phục 191-194", () => {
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
          ...MA_OUTFIT_TP41,
          ...MA_OUTFIT_TP42,
          ...MA_OUTFIT_TP43,
        ];
        const ma = [...(f ? [] : cu), ...TP.MA_OUTFIT_TP44];
        const hinh = ma.map((o: string) => lop(S, { outfit: o }, g, d, a, f));
        expect(new Set(hinh.map((p) => JSON.stringify(p))).size, nhan).toBe(ma.length);
        const ngoi = a === "meditate" || a === "die";
        hinh.slice(-4).forEach((p, i) => {
          for (const [x, y, c] of p)
            if (!ok.has(c) || x === 0 || x === S.W - 1 || y === 0 || (!ngoi && y === S.H - 1))
              expect.fail(`${TP.MA_OUTFIT_TP44[i]} ${nhan}: (${x},${y}) #${c.toString(16)}`);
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
      for (const m of [191, 192, 193, 194]) {
        expect(lo(m, g, "idle", 0), `${m} ${g}`).toBeLessThanOrEqual(3);
        const di = Array.from({ length: 6 }, (_, f) => lo(m, g, "walk", f));
        expect(Math.max(...di), `${m} ${g} đi`).toBeGreaterThanOrEqual(2);
      }
    }
  });

  it.each(CO)("%s: nét riêng: ti vi / gấu bông / ổ khoá / que kem", (_i, S) => {
    for (const g of GIOI)
      for (const d of DRAWN_DIRS) {
        const K = skeleton(S, g, d, "idle", 0) as any;
        const nhan = `${g} ${d}`;
        const hep = d === "right";
        const x0 = Math.round(K.hipC.x);
        // mỗi hàng chín cột giữa vạt (ở 40x52 và nhìn ngang bảy cột; bỏ một, hai hàng trên vì tay áo che), rồi ba hàng sát gấu
        const HINH = {
          // hai râu vàng, màn hình tối có tam giác phát trắng, hai núm vàng
          191: [
            "g.......g",
            ".g.....g.",
            "..g...g..",
            "sssssssss",
            "kkkkkkkss",
            "kwkkkkkks",
            "kwwwkkkks",
            "kwwwwwkks",
            "kwwwkkkks",
            "kwkkkkkks",
            "kkkkkkkss",
            "sssssssss",
            "kk.....kk",
          ],
          // mắt sẫm, mõm trắng mũi sẫm, nơ vàng
          192: [
            "ss.....ss",
            "wws...sww",
            "wsssssssw",
            "sssssssss",
            "skkssskks",
            "skkssskks",
            "sswwwwwss",
            "swwkkkwws",
            "swwwkwwws",
            ".swwwwws.",
            "ggg.g.ggg",
            "ggggggggg",
            "ggg.g.ggg",
          ],
          // càng trắng hở giữa, thân màu phụ, lỗ khoá sẫm viền vàng
          193: [
            "..wwwww..",
            ".wwwwwww.",
            "www...www",
            "ww.....ww",
            "ww.....ww",
            "sssssssss",
            "sssssssss",
            "sssgggsss",
            "ssgkkkgss",
            "ssgkkkgss",
            "sssgkgsss",
            "sssgkgsss",
            "sssssssss",
          ],
          // vỏ màu phụ có vệt loá và vụn vàng, mép chảy trên kem trắng, que vàng
          194: [
            ".sssss...",
            "ssssss...",
            "swwssssss",
            "swsssssss",
            "sssgsssss",
            "sssssgsss",
            "sgsssssss",
            "wwswwwsww",
            "wwwwwwwww",
            "wwwwwwwww",
            "...ggg...",
            "...ggg...",
            "...ggg...",
          ],
        };
        if (!hep) {
          // 191: hai núm vàng, khe loa sẫm bên phải màn hình và hai chân sẫm rời nhau (ngoài chín cột giữa)
          const tv = lop(S, { outfit: 191 }, g, d);
          const y0 = S.ground - 14;
          const cot = (x: number, a: number, b: number) =>
            luoi(tv, [x0 + x], day(y0 + a, y0 + b)).join("");
          expect(cot(5, 5, 10), `191 ${nhan}: núm và khe loa`).toBe("gsgskk");
          expect(luoi(tv, day(x0 - 4, x0 + 4), [y0 + 12])[0], `191 ${nhan}: hai chân`).toBe(
            "kkssssskk",
          );
        }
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

describe("mũ 136-138", () => {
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
        ...MA_MU_TP41,
        ...MA_MU_TP42,
        ...MA_MU_TP43,
        ...TP.MA_MU_TP44,
      ].map((m) => mu(S, m, d));
      expect(new Set(het.map((p) => JSON.stringify(p))).size, d).toBe(138);
      for (const m of TP.MA_MU_TP44) {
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

  it.each(CO)("%s: nét riêng: khối lập phương / bánh hạnh nhân / bóng rổ", (_i, S) => {
    const cao = (p: Diem[]) => Math.min(...p.map((q) => q[1]));
    for (const d of DRAWN_DIRS) {
      for (const m of TP.MA_MU_TP44) {
        const p = frameLayers(S, { ...(LOOKS as any).nu, mu: m, toc: 3 }, d, "idle", 0).parts as any; // prettier-ignore
        expect(p.hairBack.tu, `${m} ${d}: giấu búi tóc`).toBeGreaterThan(0);
      }
      const hangX = (p: Diem[], y: number) => p.filter((q) => q[1] === y);
      const rong = (p: Diem[]) => Math.max(...p.map((q) => q[0])) - Math.min(...p.map((q) => q[0]));
      const lay = (m: string, ...r: string[]) => r.map((k) => cua(mu(S, m, d), k));
      const cacHang = (p: Diem[]) => [...new Set(p.map((q) => q[1]))].sort((a, b) => a - b);
      const demHang = (p: Diem[]) => cacHang(p).map((y) => hangX(p, y).length);
      const day_ = (p: Diem[]) => Math.max(...p.map((q) => q[1]));
      const giuaX = (p: Diem[]) =>
        (Math.max(...p.map((q) => q[0])) + Math.min(...p.map((q) => q[0])) + 1) / 2;
      // 136: khối vuông sẫm, chín ô tách rời nhau; nhìn sau đổi thứ tự ô
      const caR = mu(S, "136", d);
      const RB = (
        [
          ["m", "MAIN"],
          ["s", "SUB"],
          ["w", "WHITE"],
          ["g", "GOLD"],
        ] as const
      ).map(([k, r]) => [k, cua(caR, r)] as const);
      const oR = RB.flatMap(([, p]) => p);
      expect(demHang(oR), `${d}: chín ô ba cột`).toEqual([9, 9, 9, 9, 9, 9]);
      expect(
        cacHang(oR).map((y) => y - cao(oR)),
        `${d}: ba hàng ô tách nhau`,
      ).toEqual([0, 1, 3, 4, 6, 7]);
      const [x0, y0] = [Math.min(...oR.map((q) => q[0])), cao(oR)];
      for (const y of cacHang(oR))
        expect(
          hangX(oR, y)
            .map((q) => q[0] - x0)
            .sort((a, b) => a - b),
          `${d}: ba cột ô tách nhau`,
        ).toEqual([0, 1, 2, 4, 5, 6, 8, 9, 10]);
      const o9 = [0, 3, 6].map((j) =>
        [1, 5, 9]
          .map((i) => RB.find(([, p]) => p.some((q) => q[0] === x0 + i && q[1] === y0 + j))?.[0])
          .join(""),
      );
      expect(o9, `${d}: thứ tự ô`).toEqual(
        d === "up" ? ["gsw", "wms", "smg"] : ["mws", "sgm", "wmg"],
      );
      expect(
        new Set(caR.filter((q) => !oR.includes(q)).map((q) => q[2])).size,
        `${d}: thân một sắc sẫm`,
      ).toBe(1);
      expect(cua(caR, "GRIP").length + oR.length, `${d}: thân sẫm`).toBe(caR.length);
      const beR = cacHang(caR).map((y) => rong(hangX(caR, y)));
      expect(Math.max(...beR) - Math.min(...beR), `${d}: khối vuông`).toBeLessThanOrEqual(1);
      expect([y0 - cao(caR), day_(caR) - day_(oR)], `${d}: ô nằm lọt trong khối`).toEqual([1, 1]);
      expect(giuaX(oR) - giuaX(caR), `${d}: ô ở giữa khối (lẻ nửa điểm)`).toBe(0.5);
      // 137: hai vỏ bo tròn kẹp lớp kem hẹp hơn; trước có trái tim trắng (nhìn ngang dời về phía mặt), sau chỉ có vệt loá
      const [voB, kem, tim] = lay("137", "MAIN", "SUB", "WHITE") as [Diem[], Diem[], Diem[]];
      expect(cacHang(kem).length, `${d}: một lớp kem`).toBe(1);
      const [trenB, duoiB] = [
        voB.filter((q) => q[1] < cao(kem)),
        voB.filter((q) => q[1] > cao(kem)),
      ] as [Diem[], Diem[]];
      for (const v of [trenB, duoiB])
        expect(rong(v) - rong(kem), `${d}: vỏ rộng hơn kem`).toBeGreaterThanOrEqual(2);
      expect(cacHang(duoiB).length, `${d}: vỏ dưới`).toBe(3);
      expect(
        rong(trenB) - rong(hangX(trenB, cao(trenB))),
        `${d}: vỏ trên bo`,
      ).toBeGreaterThanOrEqual(6);
      expect(demHang(tim), `${d}: trái tim`).toEqual(d === "up" ? [2, 1] : [4, 5, 3, 1]);
      expect(cao(tim) - cao(voB), `${d}: không chạm chóp`).toBe(1);
      const lechT = giuaX(tim) - giuaX(kem);
      if (d === "right") expect(lechT, `${d}: tim về phía mặt`).toBeGreaterThan(0.9);
      else if (d === "up") expect(lechT, `${d}: vệt loá bên trái`).toBeLessThan(-0.4);
      else expect(Math.abs(lechT), `${d}: tim ở giữa`).toBeLessThan(1);
      // 138: cầu bo tròn, đường ngang một hàng, ba đường dọc (hai đường ngoài cong vào giữa), đai màu phụ dưới cùng
      const [bong, dai_] = lay("138", "MAIN", "SUB") as [Diem[], Diem[]];
      const noi = cua(mu(S, "138", d), "GRIP");
      const lon = S.id === "48x64";
      expect(demHang(noi), `${d}: đường nối`).toEqual(
        lon ? [1, 3, 3, 3, 11, 3, 3, 3] : [1, 3, 3, 11, 3, 3, 3],
      );
      expect(
        cacHang(noi).map((y) => rong(hangX(noi, y))),
        `${d}: đường ngoài cong`,
      ).toEqual(lon ? [0, 8, 6, 6, 10, 6, 6, 8] : [0, 8, 6, 10, 6, 6, 8]);
      const caB = [...bong, ...noi];
      const beB = cacHang(caB).map((y) => rong(hangX(caB, y)));
      expect(Math.max(...beB) - beB[0]!, `${d}: bóng bo đỉnh`).toBeGreaterThanOrEqual(8);
      expect(Math.max(...beB) - beB.at(-1)!, `${d}: bóng bo đáy`).toBeGreaterThanOrEqual(2);
      expect([cao(dai_) - day_(caB), demHang(dai_).length], `${d}: đai dưới bóng`).toEqual([1, 2]);
      const lechB = giuaX(noi) - giuaX(dai_);
      if (d === "right") expect(lechB, `${d}: đường nối về phía mặt`).toBeGreaterThanOrEqual(1);
      else expect(Math.abs(lechB), `${d}: đường nối ở giữa`).toBeLessThan(1);
    }
  });
});

describe("áo choàng 89-90", () => {
  it.each(CO)(
    "%s: MỌI khung: không chạm mép, chỉ màu quy ước, khác nhau và khác món đợt ba tới bốn mươi ba",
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
          ...MA_CHOANG_TP41,
          ...MA_CHOANG_TP42,
          ...MA_CHOANG_TP43,
          ...TP.MA_CHOANG_TP44,
        ].map((m) => lop(S, { choang: m }, g, d, a, f, "cloak"));
        {
          const ds = ch;
          // nằm ngửa chỉ còn thấy cổ áo choàng: hai món cùng kiểu cổ được trùng (màu nhuộm vẫn khác)
          // ngồi thiền nhìn thẳng: vạt chỉ lộ vài điểm nền, hình ở lưng không thấy
          if (a !== "die" && !(a === "meditate" && d === "down"))
            expect(new Set(ds.map((p) => JSON.stringify(p))).size, nhan).toBe(85);
          for (const p of ds.slice(83))
            for (const q of p) if (!ok.has(q[2])) expect.fail(`${nhan} #${q[2].toString(16)}`);
        }
        for (const p of ch.slice(83))
          for (const [x, y] of p)
            if (x === 0 || x === S.W - 1 || y === 0) expect.fail(`choàng ${nhan} (${x},${y})`);
      });
    },
    60000,
  );

  it.each(CO)("%s: mũ liền một khối (kề cạnh) ở mọi hướng, không có hạt rời ngoài vỏ", (_i, S) => {
    for (const d of [...DRAWN_DIRS, "down_right", "up_right"])
      for (const m of TP.MA_MU_TP44) {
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
      for (const m of TP.MA_MU_TP44) {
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
    "%s: góc chéo: mỏ mép mũ không hàng nào thò ra so với nhìn thẳng, trái tim, ô màu và đường nối dời theo góc",
    (_i, S) => {
      const o = (m: string, d: string) => diem(muTile(S, d, m).paint());
      for (const m of ["136", "137", "138"])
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
      for (const m of ["136", "137", "138"])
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
      for (const m of ["136", "137", "138"])
        for (const d of [...DRAWN_DIRS, "down_right", "up_right"])
          expect(thung(o(m, d)), `${m} ${d}: thủng`).toEqual([]);
      // góc chéo: trái tim, vệt loá và đường nối bóng dời về phía đi
      for (const [cheo, thang, s_] of [
        ["down_right", "down", 1],
        ["up_right", "up", -1],
      ] as const) {
        const net = (m: string, h: string, k: string) => cua(o(m, h), k);
        for (const [m, r] of [
          ["137", "WHITE"],
          ["138", "GRIP"],
        ] as const) {
          expect(
            (tb(net(m, cheo, r), 0) - tb(net(m, thang, r), 0)) * s_,
            `${m} ${r} ${cheo}: dời theo góc`,
          ).toBeGreaterThan(0.15);
          expect(net(m, cheo, r).length, `${m} ${r} ${cheo}: không mất nét`).toBeGreaterThanOrEqual(
            net(m, thang, r).length * 0.8,
          );
        }
        // khối lập phương: ô dời một cột, cột ngoài cùng phía đi hẹp còn hai điểm nếu chạm mép khối
        const [cc, ct] = [cheo, thang].map((h) => {
          const p = ["MAIN", "SUB", "WHITE", "GOLD"].flatMap((r) => net("136", h, r));
          return [...new Set(p.map((q) => q[0]))].sort((a, b) => a - b);
        }) as [number[], number[]];
        const hep = s_ > 0 ? ct.at(-1)! : ct[0]!;
        // nhìn chéo sau ở 48x64: mép trái khối còn trống một điểm nên cột ngoài dời trọn, không hẹp
        const tron = S.id === "48x64" && s_ < 0;
        const mong = ct.map((c) => c + s_).filter((c) => tron || (hep - c) * s_ >= 0);
        expect(cc, `136 ${cheo}: ô dời một cột, cột ngoài hẹp lại`).toEqual(mong);
      }
    },
  );

  it.each(CO)("%s: nét riêng: cúp vàng / cây thông", (_i, S) => {
    for (const g of GIOI) {
      const J = skeleton(S, g, "up", "idle", 0) as any;
      const ch = (m: number) => lop(S, { choang: m }, g, "up", "idle", 0, "cloak").filter((q) => q[1] > J.shC.y + 6); // prettier-ignore
      const HINH = {
        // hai quai, vệt loá trắng, hình thoi và đế màu phụ
        89: [
          "...gggggggggg...",
          ".gggggwgggggggg.",
          ".g.ggwwgggggg.g.",
          ".g.ggwgssgggg.g.",
          ".gggggssssggggg.",
          "...ggggssgggg...",
          "....gggggggg....",
          ".....gggggg.....",
          ".......gg.......",
          ".......gg.......",
          ".....gggggg.....",
          "....ssssssss....",
          "....swwwwwws....",
          "....ssssssss....",
        ],
        // sao vàng, ba tầng lá, quả châu, gốc sẫm
        90: [
          ".......gg.......",
          "......gggg......",
          ".......ss.......",
          "......ssss......",
          ".....swssss.....",
          "....sssssgss....",
          "......ssss......",
          ".....gsssss.....",
          "....ssgswsss....",
          "...ssssgwssss...",
          "....ssssssss....",
          "...wsssgssgss...",
          "..ssgsssswssss..",
          ".......kk.......",
          "......kkkk......",
        ],
      };
      for (const [m, h] of Object.entries(HINH)) {
        const p = ch(Number(m));
        // cột trái của hình: theo hàng đầu (miệng cúp hoặc sao trên ngọn)
        const net = cua(p, "SUB", "WHITE", "GOLD");
        const y0 = Math.min(...net.map((q) => q[1]));
        const xT =
          Math.min(...net.filter((q) => q[1] === y0).map((q) => q[0])) - h[0]!.search(/[^.]/);
        const co = luoi(p, day(xT, xT + 15), day(y0, y0 + h.length - 1));
        expect(co, `${m} ${g}`).toEqual(h);
      }
    }
  });
});

describe("thẻ duyệt và tệp sinh", () => {
  it("tờ lớp và thẻ đã commit đúng bằng đầu ra của mã; gói game chưa có tệp nào của lô", () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "trang-phuc-44-"));
    try {
      writeTrangPhuc44(path.join(dir, "lop"));
      for (const S of SZ) {
        const [a, b] = [path.join(dir, "lop", S.id), repo(`docs/art/ngoai-hinh/trang-phuc-44/${S.id}`)]; // prettier-ignore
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
      writeTrangPhuc44TuLam(dir);
      const doc = (d: string) =>
        JSON.parse(fs.readFileSync(path.join(d, "manifest.json"), "utf-8"));
      const [moi, cu] = [doc(dir), doc(repo("docs/art/tu-lam"))];
      const the = theTrangPhuc44() as any[];
      expect(the.map((t) => t.ma)).toEqual([
        "YP-191", "YP-192", "YP-193", "YP-194", "MU-136", "MU-137", "MU-138", "AC-89", "AC-90",
      ]); // prettier-ignore
      for (const t of the) {
        expect(cu.ma[t.ma]).toEqual(moi.ma[t.ma]);
        expect(t.chu_thich.length, t.ma).toBeLessThanOrEqual(200);
        expect(t.chu_thich).not.toContain("undefined");
        expect(
          fs
            .readFileSync(repo(`docs/art/tu-lam/${t.ma}/T.png`))
            .equals(fs.readFileSync(path.join(dir, t.ma, "T.png"))),
          `${t.ma} lệch: chạy node client/scripts/avatar/the-trang-phuc-44.mjs`,
        ).toBe(true);
      }
    } finally {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  }, 60000);
});
