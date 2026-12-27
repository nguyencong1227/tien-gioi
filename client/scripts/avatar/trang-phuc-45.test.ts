// Trang phục đợt bốn mươi lăm (QUYET_DINH_M3 mục 100.4, #2831): y phục 195-198, mũ 139-141, áo choàng 91-92.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { COSMETICS } from "../../../shared/src/cosmetics";
import { CHOANG } from "./ao-choang.mjs";
import { frameLayers, LOOKS } from "./compose.mjs";
import { MA_OUTFIT_KD } from "./do-khoi-dau.mjs";
import { DRAWN_DIRS, SHEET_ANIMS, writeTrangPhuc45 } from "./gen-avatar.mjs";
import { headTileSize, MARKER, RAMP } from "./layers.mjs";
import { MA_MAT, matTile } from "./mat.mjs";
import { MA_MU, muTile } from "./mu.mjs";
import { SIZES, skeleton } from "./rig.mjs";
import { MA_SHOP } from "./shop.mjs";
import { theTrangPhuc45, writeTrangPhuc45TuLam } from "./the-trang-phuc-45.mjs";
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
import { MA_CHOANG_TP44, MA_MU_TP44, MA_OUTFIT_TP44 } from "./trang-phuc-44.mjs";
import * as TP from "./trang-phuc-45.mjs";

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
  ["outfit", TP.OUTFITS_TP45, TP.OUTFITS_TP45_MAU, [195, 196, 197, 198], [...MA_OUTFIT_TP44, ...MA_OUTFIT_TP43, ...MA_OUTFIT_TP42, ...MA_OUTFIT_TP41, ...MA_OUTFIT_TP40, ...MA_OUTFIT_TP39, ...MA_OUTFIT_TP38, ...MA_OUTFIT_TP37, ...MA_OUTFIT_TP36, ...MA_OUTFIT_TP35, ...MA_OUTFIT_TP34, ...MA_OUTFIT_TP33, ...MA_OUTFIT_TP32, ...MA_OUTFIT_TP31, ...MA_OUTFIT_TP30, ...MA_OUTFIT_TP29, ...MA_OUTFIT_TP28, ...MA_OUTFIT_TP27, ...MA_OUTFIT_TP26, ...MA_OUTFIT_TP25, ...MA_OUTFIT_TP24, ...MA_OUTFIT_TP23, ...MA_OUTFIT_TP22, ...MA_OUTFIT_TP21, ...MA_OUTFIT_TP20, ...MA_OUTFIT_TP19, ...MA_OUTFIT_TP18, ...MA_OUTFIT_TP17, ...MA_OUTFIT_TP16, ...MA_OUTFIT_TP15, ...MA_OUTFIT_TP14, ...MA_OUTFIT_TP13, ...MA_OUTFIT_TP12, ...MA_OUTFIT_TP11, ...MA_OUTFIT_TP10, ...MA_OUTFIT_TP9, ...MA_OUTFIT_TP8, ...MA_OUTFIT_TP7, ...MA_OUTFIT_TP6, ...MA_OUTFIT_TP5, ...MA_OUTFIT_TP4, ...MA_OUTFIT_TP3, ...MA_OUTFIT_TP2, ...MA_OUTFIT_KD, ...MA_SHOP.outfit!]],
  ["hat", TP.MU_TP45, TP.MU_TP45_MAU, [139, 140, 141], [...MA_MU_TP44, ...MA_MU_TP43, ...MA_MU_TP42, ...MA_MU_TP41, ...MA_MU_TP40, ...MA_MU_TP39, ...MA_MU_TP38, ...MA_MU_TP37, ...MA_MU_TP36, ...MA_MU_TP35, ...MA_MU_TP34, ...MA_MU_TP33, ...MA_MU_TP32, ...MA_MU_TP31, ...MA_MU_TP30, ...MA_MU_TP29, ...MA_MU_TP28, ...MA_MU_TP27, ...MA_MU_TP26, ...MA_MU_TP25, ...MA_MU_TP24, ...MA_MU_TP23, ...MA_MU_TP22, ...MA_MU_TP21, ...MA_MU_TP20, ...MA_MU_TP19, ...MA_MU_TP18, ...MA_MU_TP17, ...MA_MU_TP16, ...MA_MU_TP15, ...MA_MU_TP14, ...MA_MU_TP13, ...MA_MU_TP12, ...MA_MU_TP11, ...MA_MU_TP10, ...MA_MU_TP9, ...MA_MU_TP8, ...MA_MU_TP7, ...MA_MU_TP6, ...MA_MU_TP5, ...MA_MU_TP4, ...MA_MU, ...MA_MU_TP2, ...MA_MU_TP3]],
  ["cloak", TP.CHOANG_TP45, TP.CHOANG_TP45_MAU, [91, 92], [...MA_CHOANG_TP44, ...MA_CHOANG_TP43, ...MA_CHOANG_TP42, ...MA_CHOANG_TP41, ...MA_CHOANG_TP40, ...MA_CHOANG_TP39, ...MA_CHOANG_TP38, ...MA_CHOANG_TP37, ...MA_CHOANG_TP36, ...MA_CHOANG_TP35, ...MA_CHOANG_TP34, ...MA_CHOANG_TP33, ...MA_CHOANG_TP32, ...MA_CHOANG_TP31, ...MA_CHOANG_TP30, ...MA_CHOANG_TP29, ...MA_CHOANG_TP28, ...MA_CHOANG_TP27, ...MA_CHOANG_TP26, ...MA_CHOANG_TP25, ...MA_CHOANG_TP24, ...MA_CHOANG_TP23, ...MA_CHOANG_TP22, ...MA_CHOANG_TP21, ...MA_CHOANG_TP20, ...MA_CHOANG_TP19, ...MA_CHOANG_TP18, ...MA_CHOANG_TP17, ...MA_CHOANG_TP16, ...MA_CHOANG_TP15, ...MA_CHOANG_TP14, ...MA_CHOANG_TP13, ...MA_CHOANG_TP12, ...MA_CHOANG_TP11, ...MA_CHOANG_TP10, ...MA_CHOANG_TP9, ...MA_CHOANG_TP8, ...MA_CHOANG_TP7, ...MA_CHOANG_TP6, ...MA_CHOANG_TP5, ...MA_CHOANG_TP4, ...MA_CHOANG_TP3, ...MA_CHOANG_TP2, ...Object.keys(CHOANG), ...MA_SHOP.cloak!]],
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

describe("y phục 195-198", () => {
  it.each(CO)(
    "%s: MỌI khung: không chạm mép, chỉ màu quy ước, khác nhau (với áo cũ: khac-nhau-y-phuc)",
    (_i, S) => {
      const ok = new Set(["MAIN", "SUB", "WHITE", "GOLD", "GRIP"].flatMap(dai));
      moiKhung((g, d, a, f) => {
        const nhan = `${g} ${d} ${a} ${f}`;
        const ma = TP.MA_OUTFIT_TP45;
        const hinh = ma.map((o: string) => lop(S, { outfit: o }, g, d, a, f));
        expect(new Set(hinh.map((p) => JSON.stringify(p))).size, nhan).toBe(ma.length);
        const ngoi = a === "meditate" || a === "die";
        hinh.slice(-4).forEach((p, i) => {
          for (const [x, y, c] of p)
            if (!ok.has(c) || x === 0 || x === S.W - 1 || y === 0 || (!ngoi && y === S.H - 1))
              expect.fail(`${TP.MA_OUTFIT_TP45[i]} ${nhan}: (${x},${y}) #${c.toString(16)}`);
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
      for (const m of [195, 196, 197, 198]) {
        expect(lo(m, g, "idle", 0), `${m} ${g}`).toBeLessThanOrEqual(3);
        const di = Array.from({ length: 6 }, (_, f) => lo(m, g, "walk", f));
        expect(Math.max(...di), `${m} ${g} đi`).toBeGreaterThanOrEqual(2);
      }
    }
  });

  it.each(CO)("%s: nét riêng: máy kẹo viên / kẹo gói / xe buýt / bánh mì nướng", (_i, S) => {
    for (const g of GIOI)
      for (const d of DRAWN_DIRS) {
        const K = skeleton(S, g, d, "idle", 0) as any;
        const nhan = `${g} ${d}`;
        const hep = d === "right";
        const x0 = Math.round(K.hipC.x);
        // mỗi hàng chín cột giữa vạt (ở 40x52 và nhìn ngang bảy cột; bỏ một, hai hàng trên vì tay áo che), rồi ba hàng sát gấu
        const HINH = {
          // nắp màu phụ, bầu kính trắng đầy kẹo vàng và màu phụ, khe nhả kẹo sẫm, đế vàng
          195: [
            "..sssss..",
            ".sssssss.",
            "wwwwwwwww",
            "wgwswwgww",
            "swwgwswwg",
            "wgwwswgws",
            "gwswgwwsw",
            "wwgwswgww",
            ".sssssss.",
            ".sskkgss.",
            ".sskkkss.",
            "sssssssss",
            "ggggggggg",
          ],
          // hai đầu giấy màu phụ thắt vàng, viên kẹo sọc chéo
          196: [
            "sss.s.sss",
            ".sssssss.",
            "...ggg...",
            "..wwssw..",
            ".wwsswww.",
            "wwsswwssw",
            "wsswwssww",
            "sswwsswws",
            "swwsswwss",
            ".wsswwss.",
            "...ggg...",
            ".sssssss.",
            "sss.s.sss",
          ],
          // bảng tuyến trắng, hai ô kính sẫm loá trắng, lưới tản nhiệt sẫm, cản vàng
          197: [
            ".sssssss.",
            "swwwwwwws",
            "sssssssss",
            "kkkkskkkk",
            "kwkkskwkk",
            "kkkkskkkk",
            "sssssssss",
            "wwwwwwwww",
            "ggsssssgg",
            "ggskkksgg",
            "ssskkksss",
            "ggggggggg",
            "kkk...kkk",
          ],
          // vỏ vàng, ruột trắng, mắt và miệng cười sẫm, má màu phụ
          198: [
            "gggg.gggg",
            "ggggggggg",
            "wwwwwwwww",
            "wwwwwwwww",
            "gwwwwwwwg",
            "gwkwwwkwg",
            "gwkwwwkwg",
            "gwwwwwwwg",
            "gswkwkwsg",
            "gwwwkwwwg",
            "gwwwwwwwg",
            "gwwwwwwwg",
            "ggggggggg",
          ],
        };
        const MEP = {
          195: [
            "...sssss...",
            "..sssssss..",
            ".wwwwwwwww.",
            "wwgwswwgwww",
            "wswwgwswwgw",
            "wwgwwswgwsw",
            "wgwswgwwsww",
            ".wwgwswgww.",
            "..sssssss..",
            "..sskkgss..",
            "..sskkkss..",
            ".sssssssss.",
            ".ggggggggg.",
          ],
          196: [
            ".sss.s.sss.",
            "..sssssss..",
            "....ggg....",
            "...wwssw...",
            "..wwsswww..",
            ".wwsswwssw.",
            ".wsswwssww.",
            ".sswwsswws.",
            ".swwsswwss.",
            "..wsswwss..",
            "....ggg....",
            "..sssssss..",
            ".sss.s.sss.",
          ],
          197: [
            "..sssssss..",
            ".swwwwwwws.",
            "sssssssssss",
            "skkkkskkkks",
            "skwkkskwkks",
            "skkkkskkkks",
            "sssssssssss",
            "wwwwwwwwwww",
            "sggsssssggs",
            "sggskkksggs",
            "sssskkkssss",
            "ggggggggggg",
            ".kkk...kkk.",
          ],
          198: [
            ".gggg.gggg.",
            "ggggggggggg",
            "gwwwwwwwwwg",
            "gwwwwwwwwwg",
            ".gwwwwwwwg.",
            ".gwkwwwkwg.",
            ".gwkwwwkwg.",
            ".gwwwwwwwg.",
            ".gswkwkwsg.",
            ".gwwwkwwwg.",
            ".gwwwwwwwg.",
            ".gwwwwwwwg.",
            ".ggggggggg.",
          ],
        };
        if (!hep && S.W > 40) {
          // cỡ lớn: mười một cột, chỉ xét chỗ có nét (bỏ hai hàng đầu và ba hàng cuối vì tay áo và gấu váy)
          for (const [m, h] of Object.entries(MEP)) {
            const p = lop(S, { outfit: Number(m) }, g, d);
            const y0 = S.ground - 14;
            const co = luoi(p, day(x0 - 5, x0 + 5), day(y0 + 2, y0 + 9));
            h.slice(2, 10).forEach((r, i) =>
              [...r].forEach((c, j) => {
                if (c !== ".") expect(co[i]![j], `${m} ${nhan}: hàng ${i + 2} cột ${j}`).toBe(c);
              }),
            );
          }
        }
        if (!hep) {
          // 197: hai cột ngoài chín cột giữa: mép kính, đèn vàng, bánh xe sẫm
          const xe = lop(S, { outfit: 197 }, g, d);
          const y0 = S.ground - 14;
          const cot = (x: number, a: number, b: number) =>
            luoi(xe, [x0 + x], day(y0 + a, y0 + b)).join("");
          for (const x of [-4, 4])
            expect(cot(x, 3, 8), `197 ${nhan}: ô kính và đèn cột ${x}`).toBe("kkkswg");
          expect(luoi(xe, day(x0 - 3, x0 + 3), [y0 + 12])[0], `197 ${nhan}: hai bánh`).toBe(
            "kksssKK".toLowerCase(),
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

describe("mũ 139-141", () => {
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
        ...MA_MU_TP44,
        ...TP.MA_MU_TP45,
      ].map((m) => mu(S, m, d));
      expect(new Set(het.map((p) => JSON.stringify(p))).size, d).toBe(141);
      for (const m of TP.MA_MU_TP45) {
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

  it.each(CO)("%s: nét riêng: cầu vồng / pho mát / cà rốt", (_i, S) => {
    const cao = (p: Diem[]) => Math.min(...p.map((q) => q[1]));
    for (const d of DRAWN_DIRS) {
      for (const m of TP.MA_MU_TP45) {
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
      const lon = S.id === "48x64";
      // 139: ba dải lồng nhau (chính ngoài, vàng, phụ trong) úp trên mây trắng, không khuyết dải nào ở hai chân
      const cv = mu(S, "139", d);
      const [doV, vangV, phuV, may] = lay("139", "MAIN", "GOLD", "SUB", "WHITE") as [
        Diem[],
        Diem[],
        Diem[],
        Diem[],
      ];
      expect(
        cao(doV) < cao(vangV) && cao(vangV) < cao(phuV) && cao(phuV) < cao(may),
        `${d}: thứ tự dải`,
      ).toBe(true);
      const chan = Math.max(...doV.map((q) => q[1]));
      const chu_ = (y: number) =>
        hangX(cv, y)
          .sort((a, b) => a[0] - b[0])
          .map(
            (q) =>
              Object.entries({ m: doV, g: vangV, s: phuV, w: may }).find(
                ([, p]) => p.includes(q) || p.some((k) => k[0] === q[0] && k[1] === q[1]),
              )?.[0] ?? "?",
          )
          .join("");
      expect(chu_(chan).replace(/(.)\1+/g, "$1"), `${d}: hai chân đủ ba dải`).toBe("mgswsgm");
      expect(chu_(chan), `${d}: hàng chân`).toBe(
        lon ? "mmmggswwwwwwwsggmmm".slice(1, -1) : "mmggswwwwwsggmm",
      );
      expect(chu_(chan), `${d}: vồng đối xứng`).toBe([...chu_(chan)].reverse().join(""));
      expect(cacHang(may.filter((q) => q[1] > chan)).length, `${d}: ba hàng mây`).toBe(3);
      expect(rong(doV) - rong(hangX(doV, cao(doV))), `${d}: vồng cong`).toBeGreaterThanOrEqual(8);
      // 140: khối vát, năm mảng lỗ sẫm, hai điểm loá, dải sáp dưới cùng; nhìn ngang lỗ dời một cột, nhìn sau đổi bộ lỗ
      const pm = mu(S, "140", d);
      const [khoiP, sap, loa] = lay("140", "MAIN", "SUB", "WHITE") as [Diem[], Diem[], Diem[]];
      expect(day_(khoiP) + 1, `${d}: sáp dưới khối`).toBe(cao(sap));
      expect(cacHang(sap).length, `${d}: hai hàng sáp`).toBe(2);
      expect(demHang(loa), `${d}: vệt loá`).toEqual([1, 1]);
      expect(rong(khoiP) - rong(hangX(khoiP, cao(khoiP))), `${d}: khối vát`).toBeGreaterThanOrEqual(
        5,
      );
      const xl = Math.min(...sap.map((q) => q[0]));
      const loP = khoiP.filter(
        (q) =>
          q[2] === dai("MAIN")[3] &&
          [
            [-1, 0],
            [1, 0],
            [0, -1],
            [0, 1],
          ].every(([a, b]) => pm.some((k) => k[0] === q[0] + a! && k[1] === q[1] + b!)) &&
          q[1] < day_(khoiP) &&
          q[1] > cao(khoiP),
      );
      expect(loP.map((q) => `${q[0] - xl},${cao(sap) - q[1]}`).sort(), `${d}: chỗ các lỗ`).toEqual(
        (
          {
            "48x64": {
              down: ["10,2", "5,2", "6,2", "7,4", "7,5", "8,4", "8,5"],
              right: ["11,2", "6,2", "7,2", "8,4", "8,5", "9,4", "9,5"],
              up: ["10,4", "10,5", "7,2", "9,4", "9,5"],
            },
            "40x52": {
              down: ["4,2", "5,2", "6,4", "6,5", "7,4", "7,5", "9,2"],
              right: ["10,2", "5,2", "6,2", "7,4", "7,5", "8,4", "8,5"],
              up: ["6,2", "8,4", "8,5", "9,4", "9,5"],
            },
          } as any
        )[S.id][d],
      );
      // 141: củ nhọn dần lên, ba ngấn ngang sẫm so le, vành lá răng cưa
      const [cu_, la] = lay("141", "MAIN", "SUB") as [Diem[], Diem[]];
      const beC = cacHang(cu_.filter((q) => q[1] < cao(la))).map((y) => rong(hangX(cu_, y)));
      expect(
        beC.every((r, i) => !i || r >= beC[i - 1]!),
        `${d}: nhọn dần lên`,
      ).toBe(true);
      expect(beC.at(-1)! - beC[0]!, `${d}: chót nhọn`).toBeGreaterThanOrEqual(6);
      const rang = hangX(la, cao(la))
        .map((q) => q[0])
        .sort((a, b) => a - b);
      expect(rang.length, `${d}: răng lá`).toBe(5);
      expect(
        rang.every((x, i) => !i || x - rang[i - 1]! === 2),
        `${d}: răng cách đều`,
      ).toBe(true);
      const xg = Math.min(...la.map((q) => q[0]));
      const ngan = cu_
        .filter((q) => q[2] === dai("MAIN")[3] && q[1] > cao(cu_) && q[1] < cao(la))
        .filter((q) => {
          const h = hangX(cu_, q[1]).map((k) => k[0]);
          return q[0] > Math.min(...h) && q[0] < Math.max(...h);
        });
      expect(ngan.map((q) => `${q[0] - xg},${cao(la) - q[1]}`).sort(), `${d}: ngấn`).toEqual(
        (
          {
            "48x64": {
              down: ["10,4", "4,2", "5,2", "6,2", "6,6", "7,6", "8,4", "9,4"],
              right: ["10,4", "4,2", "5,2", "6,2", "6,6", "7,6", "8,4", "9,4"],
              up: ["10,4", "4,2", "5,2", "6,2", "6,6", "7,6", "8,4", "9,4"],
            },
            "40x52": {
              down: ["3,2", "4,2", "5,2", "5,5", "7,4", "8,4", "8,5"],
              right: ["3,2", "4,2", "5,2", "5,5", "7,4", "8,4", "8,5"],
              up: ["3,2", "4,2", "5,2", "5,5", "7,4", "8,4", "8,5"],
            },
          } as any
        )[S.id][d],
      );
    }
  });
});

describe("áo choàng 91-92", () => {
  it.each(CO)(
    "%s: MỌI khung: không chạm mép, chỉ màu quy ước, khác nhau (với đợt cũ: khac-nhau-choang)",
    (_i, S) => {
      const ok = new Set(["MAIN", "SUB", "WHITE", "GOLD", "GRIP"].flatMap(dai));
      moiKhung((g, d, a, f) => {
        const nhan = `${g} ${d} ${a} ${f}`;
        const ch = ["4", ...TP.MA_CHOANG_TP45].map((m) =>
          lop(S, { choang: m }, g, d, a, f, "cloak"),
        );
        {
          const ds = ch;
          // nằm ngửa chỉ còn thấy cổ áo choàng: hai món cùng kiểu cổ được trùng (màu nhuộm vẫn khác)
          // ngồi thiền nhìn thẳng: vạt chỉ lộ vài điểm nền, hình ở lưng không thấy
          if (a !== "die" && !(a === "meditate" && d === "down"))
            expect(new Set(ds.map((p) => JSON.stringify(p))).size, nhan).toBe(3);
          for (const p of ds.slice(1))
            for (const q of p) if (!ok.has(q[2])) expect.fail(`${nhan} #${q[2].toString(16)}`);
        }
        for (const p of ch.slice(1))
          for (const [x, y] of p)
            if (x === 0 || x === S.W - 1 || y === 0) expect.fail(`choàng ${nhan} (${x},${y})`);
      });
    },
    60000,
  );

  it.each(CO)("%s: mũ liền một khối (kề cạnh) ở mọi hướng, không có hạt rời ngoài vỏ", (_i, S) => {
    for (const d of [...DRAWN_DIRS, "down_right", "up_right"])
      for (const m of TP.MA_MU_TP45) {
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
      for (const m of TP.MA_MU_TP45) {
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
    "%s: góc chéo: mỏ mép mũ không hàng nào thò ra so với nhìn thẳng, lỗ và ngấn dời, cầu vồng thu bề ngang",
    (_i, S) => {
      const o = (m: string, d: string) => diem(muTile(S, d, m).paint());
      for (const m of ["139", "140", "141"])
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
      for (const m of ["139", "140", "141"])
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
      for (const m of ["139", "140", "141"])
        for (const d of [...DRAWN_DIRS, "down_right", "up_right"])
          expect(thung(o(m, d)), `${m} ${d}: thủng`).toEqual([]);
      // góc chéo: lỗ pho mát và ngấn cà rốt dời về phía đi, cầu vồng thu mỗi bên một cột mà đủ dải
      for (const [cheo, thang, s_] of [
        ["down_right", "down", 1],
        ["up_right", "up", -1],
      ] as const) {
        const net = (m: string, h: string, k: string) => cua(o(m, h), k);
        expect(
          (tb(net("140", cheo, "WHITE"), 0) - tb(net("140", thang, "WHITE"), 0)) * s_,
          `140 ${cheo}: vệt loá dời`,
        ).toBe(1);
        // nét sẫm nằm lọt trong mũ (không tính viền)
        const sam = (m: string, h: string) => {
          const p = o(m, h);
          const co = new Set(
            p.filter((q) => cua([q], "MAIN").length).map((q) => `${q[0]},${q[1]}`),
          );
          return p.filter(
            (q) =>
              q[2] === dai("MAIN")[3] &&
              [
                [-1, 0],
                [1, 0],
                [0, -1],
              ].every(([a, b]) => co.has(`${q[0] + a!},${q[1] + b!}`)),
          );
        };
        for (const m of ["140"]) {
          expect(
            (tb(sam(m, cheo), 0) - tb(sam(m, thang), 0)) * s_,
            `${m} ${cheo}: nét sẫm dời theo góc`,
          ).toBeGreaterThan(0.3);
          expect(sam(m, cheo).length, `${m} ${cheo}: không mất nét`).toBeGreaterThanOrEqual(
            sam(m, thang).length * 0.8,
          );
        }
        // 141: chỗ các ngấn (ngấn sát mép nhập vào viền nên khoá thẳng toạ độ thay vì đo trung bình)
        const xg = Math.min(...net("141", cheo, "SUB").map((q) => q[0]));
        const yg = Math.min(...net("141", cheo, "SUB").map((q) => q[1]));
        const d = cheo;
        const nganC = sam("141", cheo).filter((q) => q[1] < yg);
        expect(nganC.map((q) => `${q[0] - xg},${yg - q[1]}`).sort(), `141 ${cheo}: ngấn`).toEqual(
          (
            {
              "48x64": {
                down_right: ["10,4", "5,2", "6,2", "6,6", "7,2", "7,6", "9,4"],
                up_right: ["3,2", "4,2", "5,2", "6,6", "7,4", "7,6", "8,4", "9,4"],
              },
              "40x52": {
                down_right: ["4,2", "5,2", "5,5", "6,2", "7,4", "8,4"],
                up_right: ["3,2", "4,2", "5,5", "7,4", "8,4"],
              },
            } as any
          )[S.id][d],
        );
        const [a, b] = [cheo, thang].map((h) => net("139", h, "MAIN").map((q) => q[0])) as [
          number[],
          number[],
        ];
        expect(
          [Math.min(...a) - Math.min(...b), Math.max(...b) - Math.max(...a)],
          `139 ${cheo}: thu hai bên`,
        ).toEqual([1, 1]);
        const duoi = Math.max(...net("139", cheo, "MAIN").map((q) => q[1]));
        const hang = o("139", cheo)
          .filter((q) => q[1] === duoi)
          .sort((p, q) => p[0] - q[0])
          .map((q) => ["MAIN", "GOLD", "SUB", "WHITE"].findIndex((r) => dai(r).includes(q[2])))
          .join("");
        expect(hang.replace(/(.)\1+/g, "$1"), `139 ${cheo}: đủ dải`).toBe("0123210");
      }
    },
  );

  it.each(CO)("%s: nét riêng: chiếc ô / kim tự tháp", (_i, S) => {
    for (const g of GIOI) {
      const J = skeleton(S, g, "up", "idle", 0) as any;
      const ch = (m: number) => lop(S, { choang: m }, g, "up", "idle", 0, "cloak").filter((q) => q[1] > J.shC.y + 6); // prettier-ignore
      const HINH = {
        // tán màu phụ loá trắng, gọng răng cưa, cán vàng móc cong, giọt mưa trắng
        91: [
          ".......gg.......",
          ".....ssssss.....",
          "...ssssssssss...",
          "..swwsssssssss..",
          ".sswwssssssssss.",
          ".ssssssssssssss.",
          ".s.sss.gg.sss.s.",
          ".......gg.......",
          "..w....gg....w..",
          ".......gg.......",
          "....w..gg..w....",
          ".......gg.......",
          ".w.....gg..g..w.",
          ".......gg..g....",
          "........gggg....",
        ],
        // mặt sáng màu phụ, mặt khuất sẫm, cửa sẫm, mặt trời và nền cát vàng
        92: [
          "..........gg....",
          ".........gggg...",
          ".......s.gggg...",
          "......ssk.gg....",
          "......ssk.......",
          ".....ssskk......",
          ".....sssskk.....",
          "....ssssskk.....",
          "....sssssskk....",
          "...ssssssskkk...",
          "...sssssssskk...",
          "..ssssskksskkk..",
          "..sssskkkkskkkk.",
          ".ssssskkkksskkk.",
          "gggggggggggggggg",
        ],
      };
      for (const [m, h] of Object.entries(HINH)) {
        const p = ch(Number(m));
        // cột trái của hình: theo hàng đầu (đỉnh ô hoặc mặt trời)
        const net = cua(p, "SUB", "WHITE", "GOLD");
        const y0 = Math.min(...net.map((q) => q[1]));
        const xT =
          Math.min(...net.filter((q) => q[1] === y0).map((q) => q[0])) - h[0]!.search(/[^.]/);
        const co = luoi(p, day(xT, xT + 15), day(y0, y0 + h.length - 1));
        expect(co, `${m} ${g}`).toEqual(h);
        if (m === "92") {
          // cửa sẫm hơn hẳn mặt khuất nắng: hai sắc nâu khác nhau
          const nau = cua(p, "GRIP");
          expect(nau.filter((q) => q[2] === dai("GRIP")[3]).length, `92 ${g}: cửa`).toBe(10);
          expect(nau.filter((q) => q[2] === dai("GRIP")[1]).length, `92 ${g}: mặt khuất`).toBe(
            nau.length - 10,
          );
        }
      }
    }
  });
});

describe("thẻ duyệt và tệp sinh", () => {
  it("tờ lớp và thẻ đã commit đúng bằng đầu ra của mã; gói game chưa có tệp nào của lô", () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "trang-phuc-45-"));
    try {
      writeTrangPhuc45(path.join(dir, "lop"));
      for (const S of SZ) {
        const [a, b] = [path.join(dir, "lop", S.id), repo(`docs/art/ngoai-hinh/trang-phuc-45/${S.id}`)]; // prettier-ignore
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
      writeTrangPhuc45TuLam(dir);
      const doc = (d: string) =>
        JSON.parse(fs.readFileSync(path.join(d, "manifest.json"), "utf-8"));
      const [moi, cu] = [doc(dir), doc(repo("docs/art/tu-lam"))];
      const the = theTrangPhuc45() as any[];
      expect(the.map((t) => t.ma)).toEqual([
        "YP-195", "YP-196", "YP-197", "YP-198", "MU-139", "MU-140", "MU-141", "AC-91", "AC-92",
      ]); // prettier-ignore
      for (const t of the) {
        expect(cu.ma[t.ma]).toEqual(moi.ma[t.ma]);
        expect(t.chu_thich.length, t.ma).toBeLessThanOrEqual(200);
        expect(t.chu_thich).not.toContain("undefined");
        expect(
          fs
            .readFileSync(repo(`docs/art/tu-lam/${t.ma}/T.png`))
            .equals(fs.readFileSync(path.join(dir, t.ma, "T.png"))),
          `${t.ma} lệch: chạy node client/scripts/avatar/the-trang-phuc-45.mjs`,
        ).toBe(true);
      }
    } finally {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  }, 60000);
});
