// Trang phục đợt bốn mươi hai (QUYET_DINH_M3 mục 100.4, #2831): y phục 183-186, mũ 130-132, áo choàng 85-86.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { COSMETICS } from "../../../shared/src/cosmetics";
import { CHOANG } from "./ao-choang.mjs";
import { frameLayers, LOOKS, OUTFIT_BAC } from "./compose.mjs";
import { MA_OUTFIT_KD } from "./do-khoi-dau.mjs";
import { DRAWN_DIRS, SHEET_ANIMS, writeTrangPhuc42 } from "./gen-avatar.mjs";
import { headTileSize, MARKER, RAMP } from "./layers.mjs";
import { MA_MAT, matTile } from "./mat.mjs";
import { MA_MU, muTile } from "./mu.mjs";
import { SIZES, skeleton } from "./rig.mjs";
import { MA_SHOP } from "./shop.mjs";
import { theTrangPhuc42, writeTrangPhuc42TuLam } from "./the-trang-phuc-42.mjs";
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
import * as TP from "./trang-phuc-42.mjs";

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
  ["outfit", TP.OUTFITS_TP42, TP.OUTFITS_TP42_MAU, [183, 184, 185, 186], [...MA_OUTFIT_TP41, ...MA_OUTFIT_TP40, ...MA_OUTFIT_TP39, ...MA_OUTFIT_TP38, ...MA_OUTFIT_TP37, ...MA_OUTFIT_TP36, ...MA_OUTFIT_TP35, ...MA_OUTFIT_TP34, ...MA_OUTFIT_TP33, ...MA_OUTFIT_TP32, ...MA_OUTFIT_TP31, ...MA_OUTFIT_TP30, ...MA_OUTFIT_TP29, ...MA_OUTFIT_TP28, ...MA_OUTFIT_TP27, ...MA_OUTFIT_TP26, ...MA_OUTFIT_TP25, ...MA_OUTFIT_TP24, ...MA_OUTFIT_TP23, ...MA_OUTFIT_TP22, ...MA_OUTFIT_TP21, ...MA_OUTFIT_TP20, ...MA_OUTFIT_TP19, ...MA_OUTFIT_TP18, ...MA_OUTFIT_TP17, ...MA_OUTFIT_TP16, ...MA_OUTFIT_TP15, ...MA_OUTFIT_TP14, ...MA_OUTFIT_TP13, ...MA_OUTFIT_TP12, ...MA_OUTFIT_TP11, ...MA_OUTFIT_TP10, ...MA_OUTFIT_TP9, ...MA_OUTFIT_TP8, ...MA_OUTFIT_TP7, ...MA_OUTFIT_TP6, ...MA_OUTFIT_TP5, ...MA_OUTFIT_TP4, ...MA_OUTFIT_TP3, ...MA_OUTFIT_TP2, ...MA_OUTFIT_KD, ...MA_SHOP.outfit!]],
  ["hat", TP.MU_TP42, TP.MU_TP42_MAU, [130, 131, 132], [...MA_MU_TP41, ...MA_MU_TP40, ...MA_MU_TP39, ...MA_MU_TP38, ...MA_MU_TP37, ...MA_MU_TP36, ...MA_MU_TP35, ...MA_MU_TP34, ...MA_MU_TP33, ...MA_MU_TP32, ...MA_MU_TP31, ...MA_MU_TP30, ...MA_MU_TP29, ...MA_MU_TP28, ...MA_MU_TP27, ...MA_MU_TP26, ...MA_MU_TP25, ...MA_MU_TP24, ...MA_MU_TP23, ...MA_MU_TP22, ...MA_MU_TP21, ...MA_MU_TP20, ...MA_MU_TP19, ...MA_MU_TP18, ...MA_MU_TP17, ...MA_MU_TP16, ...MA_MU_TP15, ...MA_MU_TP14, ...MA_MU_TP13, ...MA_MU_TP12, ...MA_MU_TP11, ...MA_MU_TP10, ...MA_MU_TP9, ...MA_MU_TP8, ...MA_MU_TP7, ...MA_MU_TP6, ...MA_MU_TP5, ...MA_MU_TP4, ...MA_MU, ...MA_MU_TP2, ...MA_MU_TP3]],
  ["cloak", TP.CHOANG_TP42, TP.CHOANG_TP42_MAU, [85, 86], [...MA_CHOANG_TP41, ...MA_CHOANG_TP40, ...MA_CHOANG_TP39, ...MA_CHOANG_TP38, ...MA_CHOANG_TP37, ...MA_CHOANG_TP36, ...MA_CHOANG_TP35, ...MA_CHOANG_TP34, ...MA_CHOANG_TP33, ...MA_CHOANG_TP32, ...MA_CHOANG_TP31, ...MA_CHOANG_TP30, ...MA_CHOANG_TP29, ...MA_CHOANG_TP28, ...MA_CHOANG_TP27, ...MA_CHOANG_TP26, ...MA_CHOANG_TP25, ...MA_CHOANG_TP24, ...MA_CHOANG_TP23, ...MA_CHOANG_TP22, ...MA_CHOANG_TP21, ...MA_CHOANG_TP20, ...MA_CHOANG_TP19, ...MA_CHOANG_TP18, ...MA_CHOANG_TP17, ...MA_CHOANG_TP16, ...MA_CHOANG_TP15, ...MA_CHOANG_TP14, ...MA_CHOANG_TP13, ...MA_CHOANG_TP12, ...MA_CHOANG_TP11, ...MA_CHOANG_TP10, ...MA_CHOANG_TP9, ...MA_CHOANG_TP8, ...MA_CHOANG_TP7, ...MA_CHOANG_TP6, ...MA_CHOANG_TP5, ...MA_CHOANG_TP4, ...MA_CHOANG_TP3, ...MA_CHOANG_TP2, ...Object.keys(CHOANG), ...MA_SHOP.cloak!]],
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

describe("y phục 183-186", () => {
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
        ];
        const ma = [...(f ? [] : cu), ...TP.MA_OUTFIT_TP42];
        const hinh = ma.map((o: string) => lop(S, { outfit: o }, g, d, a, f));
        expect(new Set(hinh.map((p) => JSON.stringify(p))).size, nhan).toBe(ma.length);
        const ngoi = a === "meditate" || a === "die";
        hinh.slice(-4).forEach((p, i) => {
          for (const [x, y, c] of p)
            if (!ok.has(c) || x === 0 || x === S.W - 1 || y === 0 || (!ngoi && y === S.H - 1))
              expect.fail(`${TP.MA_OUTFIT_TP42[i]} ${nhan}: (${x},${y}) #${c.toString(16)}`);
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
      for (const m of [183, 184, 185, 186]) {
        expect(lo(m, g, "idle", 0), `${m} ${g}`).toBeLessThanOrEqual(3);
        const di = Array.from({ length: 6 }, (_, f) => lo(m, g, "walk", f));
        expect(Math.max(...di), `${m} ${g} đi`).toBeGreaterThanOrEqual(2);
      }
    }
  });

  it.each(CO)("%s: nét riêng: khoai chiên / bánh nướng / hà mã / trứng màu", (_i, S) => {
    for (const g of GIOI)
      for (const d of DRAWN_DIRS) {
        const K = skeleton(S, g, d, "idle", 0) as any;
        const nhan = `${g} ${d}`;
        const hep = d === "right";
        const x0 = Math.round(K.hipC.x);
        // mỗi hàng chín cột giữa vạt (ở 40x52 và nhìn ngang bảy cột; bỏ một, hai hàng trên vì tay áo che), rồi ba hàng sát gấu
        const HINH = {
          // que vàng so le, hộp màu phụ, miếng trắng ở giữa
          183: [
            ".g...g...",
            ".gg.gg.g.",
            "ggg.ggggg",
            "ggggggggg",
            "ggggggggg",
            "sgggggggs",
            "sssssssss",
            "sswwwwwss",
            "swwwwwwws",
            "ssswwwsss",
            "sssssssss",
            "sssssssss",
            ".sssssss.",
          ],
          // viền vàng, đường xốt, lát xúc xích so le, nấm trắng, nhọn dần về đáy
          184: [
            "ggggggggg",
            "ggggggggg",
            "ggggggggg",
            "sssssssss",
            "gggssggwg",
            "gwgssgggg",
            ".gggggssg",
            ".gssggss.",
            "..ssgwg..",
            "..ggggg..",
            "...gssg..",
            "...gsg...",
            "....g....",
          ],
          // hai tai nhỏ, mắt sẫm, mõm bè hai lỗ mũi, miệng sẫm hai răng trắng
          185: [
            "ss.....ss",
            "sssssssss",
            ".sssssss.",
            "skkssskks",
            "skkssskks",
            "sssssssss",
            "sssssssss",
            "sksssssks",
            "sksssssks",
            "sssssssss",
            "skkkkkkks",
            "swwkkkwws",
            "sssssssss",
          ],
          // dải gấp khúc trắng, đai vàng, chấm vàng, đai trắng ở đáy
          186: [
            "..sssss..",
            ".sssssss.",
            "sssssssss",
            "wssswsssw",
            "swswswsws",
            "sswssswss",
            "ggggggggg",
            "sssssssss",
            "sgssgssgs",
            "sssssssss",
            "wwwwwwwww",
            ".sssssss.",
            "..sssss..",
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

describe("mũ 130-132", () => {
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
        ...TP.MA_MU_TP42,
      ].map((m) => mu(S, m, d));
      expect(new Set(het.map((p) => JSON.stringify(p))).size, d).toBe(132);
      for (const m of TP.MA_MU_TP42) {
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

  it.each(CO)("%s: nét riêng: phi hành gia / cầu tuyết / quả lê", (_i, S) => {
    const cao = (p: Diem[]) => Math.min(...p.map((q) => q[1]));
    for (const d of DRAWN_DIRS) {
      for (const m of TP.MA_MU_TP42) {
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
      // 130: vỏ tròn, tấm kính năm hàng có loá lệch bên (nhìn ngang dời về phía mặt), nhìn sau không có kính mà có hai vạch vàng; vòng cổ rộng hơn vỏ
      const [vo, kinh, loa, vang] = lay("130", "MAIN", "SUB", "WHITE", "GOLD") as [
        Diem[],
        Diem[],
        Diem[],
        Diem[],
      ];
      const vong = vang.filter((q) => q[1] >= day_(vang) - 1);
      const gay = vang.filter((q) => q[1] < day_(vang) - 1);
      expect(rong(vong), `${d}: vành vàng không rộng hơn khi nhìn ngang`).toBeLessThanOrEqual(
        rong(cua(mu(S, "130", "down"), "GOLD")),
      );
      if (d === "up") {
        expect([kinh.length, loa.length], `${d}: sau gáy không có kính`).toEqual([0, 0]);
        expect(demHang(gay), `${d}: hai vạch gáy`).toEqual([2, 2, 2, 2]);
        expect(rong(gay), `${d}: hai vạch rời nhau`).toBe(3);
      } else {
        const tam = [...kinh, ...loa];
        expect(gay, `${d}: không có vạch gáy`).toEqual([]);
        expect(demHang(tam), `${d}: tấm kính`).toEqual([7, 9, 9, 9, 7]);
        expect(demHang(loa), `${d}: loá kính`).toEqual([2, 1]);
        expect(tb(tam, 0) - tb(loa, 0), `${d}: loá lệch bên`).toBeGreaterThan(1.5);
        const lech = tb(tam, 0) - tb(vong, 0);
        if (d === "right")
          expect(lech, `${d}: kính về phía mặt`).toBeGreaterThan(S.W > 40 ? 1.5 : 0.9);
        else expect(Math.abs(lech), `${d}: kính ở giữa`).toBeLessThan(1);
      }
      const beM = cacHang([...vo, ...kinh, ...loa]).map((y) =>
        rong(hangX([...vo, ...kinh, ...loa], y)),
      );
      expect(Math.max(...beM) - beM[0]!, `${d}: đỉnh vỏ bo`).toBeGreaterThanOrEqual(8);
      expect(rong(vong), `${d}: vòng cổ rộng`).toBeGreaterThanOrEqual(Math.max(...beM));
      // 131: bầu kính tròn, cây thông tam giác có thân, đụn tuyết trắng dưới gốc, hai bông tuyết hai bên (nhìn sau lật), đế vàng rộng
      const [bau, cay, tuyet, de] = lay("131", "MAIN", "SUB", "WHITE", "GOLD") as [
        Diem[],
        Diem[],
        Diem[],
        Diem[],
      ];
      const than = cua(mu(S, "131", d), "GRIP");
      expect(demHang(cay), `${d}: cây thông`).toEqual([1, 3, 5]);
      expect(
        than.map((q) => q[1]),
        `${d}: thân cây`,
      ).toEqual([day_(cay) + 1]);
      expect(than[0]![0], `${d}: thân giữa cây`).toBe(tb(cay, 0));
      expect(demHang(tuyet), `${d}: bông tuyết và đụn`).toEqual([1, 1, 7]);
      expect(day_(tuyet), `${d}: đụn dưới gốc`).toBe(day_(than) + 1);
      expect(
        (tb(cay, 0) - hangX(tuyet, cao(tuyet))[0]![0]) * s_,
        `${d}: bông tuyết lật khi nhìn sau`,
      ).toBe(3);
      expect(cao(de) - day_(tuyet), `${d}: đụn sát đế`).toBeLessThanOrEqual(2);
      const beK = cacHang(bau).map((y) => rong(hangX(bau, y)));
      expect(beK.length, `${d}: bầu kính cao`).toBeGreaterThanOrEqual(8);
      expect(
        Math.max(...beK) - Math.max(beK[0]!, beK.at(-1)!),
        `${d}: bầu kính bo`,
      ).toBeGreaterThanOrEqual(d === "right" ? 2 : 4);
      expect(rong(de) - rong(hangX(bau, cao(de) - 1)), `${d}: đế rộng`).toBeGreaterThanOrEqual(3);
      // 132: cổ thuôn đáy phình, cuống sẫm trên đỉnh, lá lệch một bên (nhìn sau lật), loá trắng bên kia, ba chấm sẫm
      const [le, la, cuong, loaL] = lay("132", "MAIN", "SUB", "GRIP", "WHITE") as [
        Diem[],
        Diem[],
        Diem[],
        Diem[],
      ];
      const khoiLe = [...le, ...loaL];
      const beL = cacHang(khoiLe).map((y) => rong(hangX(khoiLe, y)));
      // hai bên cân nhau (bỏ hai hàng đầu vì lá che), kể cả nhìn ngang (N báo bậc vuông ở #3289)
      const giuaL = cacHang(khoiLe)
        .slice(2)
        .map((y) =>
          tb(
            hangX(khoiLe, y).filter(
              (q, _k, v) =>
                q[0] === Math.min(...v.map((c) => c[0])) ||
                q[0] === Math.max(...v.map((c) => c[0])),
            ),
            0,
          ),
        );
      expect(new Set(giuaL).size, `${d}: quả lê cân hai bên`).toBe(1);
      const toL = Math.max(...beL);
      expect(toL - beL[0]!, `${d}: đáy phình`).toBeGreaterThanOrEqual(6);
      expect(beL.indexOf(toL), `${d}: chỗ phình ở dưới cổ`).toBeGreaterThanOrEqual(
        beL.length * 0.4,
      );
      expect(toL - beL.at(-1)!, `${d}: đáy lê bo`).toBeGreaterThanOrEqual(d === "right" ? 0 : 2);
      const cu_ = cuong.filter((q) => q[1] < cao(le) + 3);
      expect(cu_.map((q) => q[1] - cao(le)).sort(), `${d}: cuống nhô hai điểm`).toEqual([-1, -2]);
      expect(cuong.length - cu_.length, `${d}: chấm vỏ`).toBe(3);
      expect(la.length, `${d}: lá lê`).toBeGreaterThanOrEqual(13);
      expect((tb(la, 0) - tb(le, 0)) * s_, `${d}: lá lệch bên`).toBeGreaterThan(2);
      expect(demHang(loaL), `${d}: loá lê`).toEqual([1, 1, 1]);
      expect((tb(le, 0) - tb(loaL, 0)) * s_, `${d}: loá bên kia`).toBeGreaterThan(1.5);
    }
  });
});

describe("áo choàng 85-86", () => {
  it.each(CO)(
    "%s: MỌI khung: không chạm mép, chỉ màu quy ước, khác nhau và khác món đợt ba tới bốn mươi mốt",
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
          ...TP.MA_CHOANG_TP42,
        ].map((m) => lop(S, { choang: m }, g, d, a, f, "cloak"));
        {
          const ds = ch;
          // nằm ngửa chỉ còn thấy cổ áo choàng: hai món cùng kiểu cổ được trùng (màu nhuộm vẫn khác)
          // ngồi thiền nhìn thẳng: vạt chỉ lộ vài điểm nền, hình ở lưng không thấy
          if (a !== "die" && !(a === "meditate" && d === "down"))
            expect(new Set(ds.map((p) => JSON.stringify(p))).size, nhan).toBe(81);
          for (const p of ds.slice(79))
            for (const q of p) if (!ok.has(q[2])) expect.fail(`${nhan} #${q[2].toString(16)}`);
        }
        for (const p of ch.slice(79))
          for (const [x, y] of p)
            if (x === 0 || x === S.W - 1 || y === 0) expect.fail(`choàng ${nhan} (${x},${y})`);
      });
    },
    60000,
  );

  it.each(CO)("%s: mũ liền một khối (kề cạnh) ở mọi hướng, không có hạt rời ngoài vỏ", (_i, S) => {
    for (const d of [...DRAWN_DIRS, "down_right", "up_right"])
      for (const m of TP.MA_MU_TP42) {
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
      for (const m of TP.MA_MU_TP42) {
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
    "%s: góc chéo: mỏ mép mũ không hàng nào thò ra so với nhìn thẳng, tấm kính, cây thông và vệt loá dời theo góc",
    (_i, S) => {
      const o = (m: string, d: string) => diem(muTile(S, d, m).paint());
      for (const m of ["130", "131", "132"])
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
      for (const m of ["130", "131", "132"])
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
      for (const m of ["130", "131", "132"])
        for (const d of [...DRAWN_DIRS, "down_right", "up_right"])
          expect(thung(o(m, d)), `${m} ${d}: thủng`).toEqual([]);
      // góc chéo: tấm kính, cây thông, tuyết, vệt loá dời về phía đi; vòng cổ, đế và lá đứng yên
      for (const [cheo, thang, s_] of [
        ["down_right", "down", 1],
        ["up_right", "up", -1],
      ] as const) {
        const net = (m: string, h: string, k: string) => {
          const p = cua(o(m, h), k);
          // vạch gáy vàng của mũ 130: bỏ vòng cổ cùng màu
          return m === "130" && k === "GOLD"
            ? p.filter((q) => q[1] < Math.max(...p.map((v) => v[1])) - 1)
            : p;
        };
        const x = (m: string, h: string, k: string) => tb(net(m, h, k), 0);
        const DOI = [
          ["130", s_ > 0 ? "SUB" : "GOLD"],
          ["131", "SUB"],
          ["131", "WHITE"],
          ["132", "WHITE"],
        ] as const;
        for (const [m, r] of DOI) {
          expect(
            (x(m, cheo, r) - x(m, thang, r)) * s_,
            `${m} ${r} ${cheo}: dời theo góc`,
          ).toBeGreaterThan(0.15);
          expect(net(m, cheo, r).length, `${m} ${r} ${cheo}: không mất nét`).toBeGreaterThanOrEqual(
            net(m, thang, r).length * 0.8,
          );
        }
        for (const [m, r] of [
          ["131", "GOLD"],
          ["132", "SUB"],
        ] as const)
          expect(
            Math.abs(x(m, cheo, r) - x(m, thang, r)),
            `${m} ${cheo}: ${r} đứng yên`,
          ).toBeLessThan(0.5);
      }
    },
  );

  it.each(CO)("%s: nét riêng: cánh diều / bể cá", (_i, S) => {
    for (const g of GIOI) {
      const J = skeleton(S, g, "up", "idle", 0) as any;
      const ch = (m: number) => lop(S, { choang: m }, g, "up", "idle", 0, "cloak").filter((q) => q[1] > J.shC.y + 6); // prettier-ignore
      const HINH = {
        // bốn mảnh so màu, nút vàng, đuôi nơ vàng
        85: [
          ".......sw.......",
          "......ssww......",
          ".....ssswww.....",
          "....sssswwww....",
          "...ssssswwwww...",
          "..sssssswwwwww..",
          "..wwwwwwssssss..",
          "...wwwwwsssss...",
          "....wwwwssss....",
          ".....wwwsss.....",
          "......wwss......",
          ".......gg.......",
          "....gg.gg.gg....",
          ".....gggggg.....",
          "....gg....gg....",
        ],
        // miệng bể rời thân, nước màu phụ, cá vàng mắt sẫm, đáy cát, chân bể
        86: [
          "...wwwwwwwwww...",
          "....w......w....",
          "...wssssssssw...",
          "..wssssssssssw..",
          ".wswssssssssssw.",
          ".wsssgggssgsssw.",
          ".wssgkgggggsssw.",
          ".wssggggggssssw.",
          ".wsssggggsgsssw.",
          ".wssssssssssssw.",
          "..wssssssssssw..",
          "..wggggggggggw..",
          "...wwwwwwwwww...",
        ],
      };
      for (const [m, h] of Object.entries(HINH)) {
        const p = ch(Number(m));
        // cột trái của hình: theo hàng đầu (chóp diều hoặc miệng bể)
        const net = cua(p, "SUB", "WHITE");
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
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "trang-phuc-42-"));
    try {
      writeTrangPhuc42(path.join(dir, "lop"));
      for (const S of SZ) {
        const [a, b] = [path.join(dir, "lop", S.id), repo(`docs/art/ngoai-hinh/trang-phuc-42/${S.id}`)]; // prettier-ignore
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
      writeTrangPhuc42TuLam(dir);
      const doc = (d: string) =>
        JSON.parse(fs.readFileSync(path.join(d, "manifest.json"), "utf-8"));
      const [moi, cu] = [doc(dir), doc(repo("docs/art/tu-lam"))];
      const the = theTrangPhuc42() as any[];
      expect(the.map((t) => t.ma)).toEqual([
        "YP-183", "YP-184", "YP-185", "YP-186", "MU-130", "MU-131", "MU-132", "AC-85", "AC-86",
      ]); // prettier-ignore
      for (const t of the) {
        expect(cu.ma[t.ma]).toEqual(moi.ma[t.ma]);
        expect(t.chu_thich.length, t.ma).toBeLessThanOrEqual(200);
        expect(t.chu_thich).not.toContain("undefined");
        expect(
          fs
            .readFileSync(repo(`docs/art/tu-lam/${t.ma}/T.png`))
            .equals(fs.readFileSync(path.join(dir, t.ma, "T.png"))),
          `${t.ma} lệch: chạy node client/scripts/avatar/the-trang-phuc-42.mjs`,
        ).toBe(true);
      }
    } finally {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  }, 60000);
});
