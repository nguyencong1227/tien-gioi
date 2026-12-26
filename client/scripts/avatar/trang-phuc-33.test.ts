// Trang phục đợt ba mươi ba (QUYET_DINH_M3 mục 100.4, #2831): y phục 147-150, mũ 103-105, áo choàng 67-68.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { COSMETICS } from "../../../shared/src/cosmetics";
import { CHOANG } from "./ao-choang.mjs";
import { frameLayers, LOOKS, OUTFIT_BAC } from "./compose.mjs";
import { MA_OUTFIT_KD } from "./do-khoi-dau.mjs";
import { DRAWN_DIRS, SHEET_ANIMS, writeTrangPhuc33 } from "./gen-avatar.mjs";
import { headTileSize, MARKER, RAMP } from "./layers.mjs";
import { MA_MAT, matTile } from "./mat.mjs";
import { MA_MU, muTile } from "./mu.mjs";
import { SIZES, skeleton } from "./rig.mjs";
import { MA_SHOP } from "./shop.mjs";
import { theTrangPhuc33, writeTrangPhuc33TuLam } from "./the-trang-phuc-33.mjs";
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
import * as TP from "./trang-phuc-33.mjs";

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
const moiKhung = (fn: (g: string, d: string, a: string, f: number) => void) => {
  for (const g of GIOI)
    for (const d of DRAWN_DIRS)
      for (const [a, n] of Object.entries(SHEET_ANIMS))
        for (let f = 0; f < (n as number); f++) fn(g, d, a, f);
};

const O = [
  ["outfit", TP.OUTFITS_TP33, TP.OUTFITS_TP33_MAU, [147, 148, 149, 150], [...MA_OUTFIT_TP32, ...MA_OUTFIT_TP31, ...MA_OUTFIT_TP30, ...MA_OUTFIT_TP29, ...MA_OUTFIT_TP28, ...MA_OUTFIT_TP27, ...MA_OUTFIT_TP26, ...MA_OUTFIT_TP25, ...MA_OUTFIT_TP24, ...MA_OUTFIT_TP23, ...MA_OUTFIT_TP22, ...MA_OUTFIT_TP21, ...MA_OUTFIT_TP20, ...MA_OUTFIT_TP19, ...MA_OUTFIT_TP18, ...MA_OUTFIT_TP17, ...MA_OUTFIT_TP16, ...MA_OUTFIT_TP15, ...MA_OUTFIT_TP14, ...MA_OUTFIT_TP13, ...MA_OUTFIT_TP12, ...MA_OUTFIT_TP11, ...MA_OUTFIT_TP10, ...MA_OUTFIT_TP9, ...MA_OUTFIT_TP8, ...MA_OUTFIT_TP7, ...MA_OUTFIT_TP6, ...MA_OUTFIT_TP5, ...MA_OUTFIT_TP4, ...MA_OUTFIT_TP3, ...MA_OUTFIT_TP2, ...MA_OUTFIT_KD, ...MA_SHOP.outfit!]],
  ["hat", TP.MU_TP33, TP.MU_TP33_MAU, [103, 104, 105], [...MA_MU_TP32, ...MA_MU_TP31, ...MA_MU_TP30, ...MA_MU_TP29, ...MA_MU_TP28, ...MA_MU_TP27, ...MA_MU_TP26, ...MA_MU_TP25, ...MA_MU_TP24, ...MA_MU_TP23, ...MA_MU_TP22, ...MA_MU_TP21, ...MA_MU_TP20, ...MA_MU_TP19, ...MA_MU_TP18, ...MA_MU_TP17, ...MA_MU_TP16, ...MA_MU_TP15, ...MA_MU_TP14, ...MA_MU_TP13, ...MA_MU_TP12, ...MA_MU_TP11, ...MA_MU_TP10, ...MA_MU_TP9, ...MA_MU_TP8, ...MA_MU_TP7, ...MA_MU_TP6, ...MA_MU_TP5, ...MA_MU_TP4, ...MA_MU, ...MA_MU_TP2, ...MA_MU_TP3]],
  ["cloak", TP.CHOANG_TP33, TP.CHOANG_TP33_MAU, [67, 68], [...MA_CHOANG_TP32, ...MA_CHOANG_TP31, ...MA_CHOANG_TP30, ...MA_CHOANG_TP29, ...MA_CHOANG_TP28, ...MA_CHOANG_TP27, ...MA_CHOANG_TP26, ...MA_CHOANG_TP25, ...MA_CHOANG_TP24, ...MA_CHOANG_TP23, ...MA_CHOANG_TP22, ...MA_CHOANG_TP21, ...MA_CHOANG_TP20, ...MA_CHOANG_TP19, ...MA_CHOANG_TP18, ...MA_CHOANG_TP17, ...MA_CHOANG_TP16, ...MA_CHOANG_TP15, ...MA_CHOANG_TP14, ...MA_CHOANG_TP13, ...MA_CHOANG_TP12, ...MA_CHOANG_TP11, ...MA_CHOANG_TP10, ...MA_CHOANG_TP9, ...MA_CHOANG_TP8, ...MA_CHOANG_TP7, ...MA_CHOANG_TP6, ...MA_CHOANG_TP5, ...MA_CHOANG_TP4, ...MA_CHOANG_TP3, ...MA_CHOANG_TP2, ...Object.keys(CHOANG), ...MA_SHOP.cloak!]],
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

describe("y phục 147-150", () => {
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
        ];
        const ma = [...(f ? [] : cu), ...TP.MA_OUTFIT_TP33];
        const hinh = ma.map((o: string) => lop(S, { outfit: o }, g, d, a, f));
        expect(new Set(hinh.map((p) => JSON.stringify(p))).size, nhan).toBe(ma.length);
        const ngoi = a === "meditate" || a === "die";
        hinh.slice(-4).forEach((p, i) => {
          for (const [x, y, c] of p)
            if (!ok.has(c) || x === 0 || x === S.W - 1 || y === 0 || (!ngoi && y === S.H - 1))
              expect.fail(`${TP.MA_OUTFIT_TP33[i]} ${nhan}: (${x},${y}) #${c.toString(16)}`);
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
      for (const m of [147, 148, 149, 150]) {
        expect(lo(m, g, "idle", 0), `${m} ${g}`).toBeLessThanOrEqual(3);
        const di = Array.from({ length: 6 }, (_, f) => lo(m, g, "walk", f));
        expect(Math.max(...di), `${m} ${g} đi`).toBeGreaterThanOrEqual(2);
      }
    }
  });

  it.each(CO)("%s: nét riêng: voi con / lửa trại / lồng chim / nhím", (_i, S) => {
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
        // 147: đầu voi màu phụ, hai mắt sẫm ngang nhau, tai rộng lòng sẫm hai bên, ngà trắng dưới mắt, vòi xuống dưới ngà
        const v_ = con(147).filter((q) => q[1] > S.ground - 15);
        const [voi, matV, nga] = [cua(v_, "SUB"), cua(v_, "GRIP"), cua(v_, "WHITE")];
        expect(voi.length, `${nhan}: voi`).toBeGreaterThanOrEqual(hep ? 83 : 105);
        expect(matV.length, `${nhan}: mắt voi`).toBe(2);
        expect(matV[0]![1], `${nhan}: mắt voi ngang`).toBe(matV[1]![1]);
        expect(nga.length, `${nhan}: ngà`).toBe(4);
        expect(cao(nga), `${nhan}: ngà dưới mắt`).toBeGreaterThan(day(matV) + 1);
        const xV = tb(matV, 0);
        for (const h of [-1, 1]) {
          expect(nga.filter((q) => (q[0] - xV) * h > 0).length, `${nhan}: ngà ${h}`).toBe(2);
          if (!hep)
            expect(
              sac(voi, "SUB", 2).filter((q) => (q[0] - xV) * h >= 4).length,
              `${nhan}: lòng tai ${h}`,
            ).toBeGreaterThanOrEqual(5);
        }
        expect(
          voi.filter((q) => q[1] > day(nga) && Math.abs(q[0] - xV) <= 2).length,
          `${nhan}: vòi`,
        ).toBeGreaterThanOrEqual(14);
        // 148: lửa màu phụ bọc ruột vàng, ruột vàng bọc lõi trắng, ngọn nhọn, củi sẫm ở dưới
        const lt = con(148).filter((q) => q[1] > S.ground - 17);
        const [lua, ruot, loi, cui] = ["SUB", "GOLD", "WHITE", "GRIP"].map((r) => cua(lt, r));
        expect(lua!.length, `${nhan}: lửa`).toBeGreaterThanOrEqual(hep ? 57 : 58);
        expect(ruot!.length, `${nhan}: ruột lửa`).toBeGreaterThanOrEqual(17);
        expect(loi!.length, `${nhan}: lõi lửa`).toBe(4);
        expect(cui!.length, `${nhan}: củi`).toBeGreaterThanOrEqual(hep ? 22 : 27);
        // chỉ xét giữa vạt, năm hàng trên ruột: ngoài đó lẫn cổ tay và đuôi đai cùng màu
        const ngon = lua!.filter((q) => Math.abs(q[0] - x0) <= 1 && q[1] >= cao(ruot!) - 5);
        expect(cao(ngon), `${nhan}: ngọn lửa`).toBeLessThan(cao(ruot!) - 2);
        if (!hep) expect(hang(ngon, cao(ngon)).length, `${nhan}: ngọn nhọn`).toBe(1);
        const yL = cao(loi!);
        expect(hang(ruot!, yL)[0]![0], `${nhan}: vàng bọc trắng trái`).toBeLessThan(
          hang(loi!, yL)[0]![0],
        );
        expect(hang(ruot!, yL).at(-1)![0], `${nhan}: vàng bọc trắng phải`).toBeGreaterThan(
          hang(loi!, yL).at(-1)![0],
        );
        expect(cao(cui!), `${nhan}: củi dưới lõi`).toBeGreaterThan(day(loi!));
        // 149: khung vàng mái vòm có móc, chim màu phụ bên trong (một mắt, một mỏ trắng) đậu trên cành
        const lg = con(149).filter((q) => q[1] > S.ground - 16);
        const [khung, sam] = [cua(lg, "GOLD"), cua(lg, "GRIP")];
        const canh = sac(sam, "GRIP", 1);
        const chim = cua(lg, "SUB").filter(
          (q) => q[1] < cao(canh) && q[1] >= cao(canh) - 5 && Math.abs(q[0] - x0) <= 4,
        );
        expect(khung.length, `${nhan}: khung lồng`).toBeGreaterThanOrEqual(hep ? 38 : 45);
        expect(chim.length, `${nhan}: chim`).toBeGreaterThanOrEqual(20);
        expect(sac(sam, "GRIP", 3).length, `${nhan}: mắt chim`).toBe(1);
        const mo = cua(lg, "WHITE");
        expect(mo.length, `${nhan}: mỏ chim`).toBe(1);
        // mỏ quay theo hướng đi: ngang và chéo quay phải, nhìn thẳng và sau lưng giữ quay trái
        const huongMo = mo[0]![0] - sac(sam, "GRIP", 3)[0]![0];
        expect(Math.sign(huongMo), `${nhan}: chim quay theo hướng đi`).toBe(
          d.endsWith("right") ? 1 : -1,
        );
        expect(canh.length, `${nhan}: cành`).toBeGreaterThanOrEqual(5);
        expect(day(chim), `${nhan}: chim đậu sát cành`).toBe(cao(canh) - 1);
        if (!hep) expect(hang(khung, cao(khung)).length, `${nhan}: móc treo`).toBe(1);
        expect(cao(chim) - cao(khung), `${nhan}: vòm trên chim`).toBeGreaterThanOrEqual(4);
        for (const y of hep ? [] : new Set(chim.map((q) => q[1]))) {
          expect(hang(khung, y)[0]![0], `${nhan}: nan trái ${y}`).toBeLessThan(
            hang(chim, y)[0]![0],
          );
          expect(hang(khung, y).at(-1)![0], `${nhan}: nan phải ${y}`).toBeGreaterThan(
            hang(chim, y).at(-1)![0],
          );
        }
        // 150: gai màu phụ xen sáng tối, mặt bụng trắng ở phía đầu, mắt và mũi sẫm, mũi ngoài cùng
        const nh = con(150).filter((q) => q[1] > S.ground - 13);
        const [gai, bung, matN] = [
          cua(nh, "SUB").filter((q) => q[1] < S.ground - 3),
          cua(nh, "WHITE"),
          cua(nh, "GRIP"),
        ];
        expect(gai.length, `${nhan}: gai`).toBeGreaterThanOrEqual(hep ? 41 : 60);
        expect(sac(gai, "SUB", 2).length, `${nhan}: gai sẫm`).toBeGreaterThanOrEqual(hep ? 10 : 18);
        expect(bung.length, `${nhan}: bụng nhím`).toBeGreaterThanOrEqual(hep ? 27 : 29);
        expect(matN.length, `${nhan}: mắt mũi nhím`).toBe(2);
        const h_ = d === "right" ? 1 : -1;
        const mui = matN.find((q) => q[1] === day(matN))!;
        expect(
          (mui[0] - matN.find((q) => q !== mui)![0]) * h_,
          `${nhan}: mũi trước mắt`,
        ).toBeGreaterThan(0);
        expect((tb(bung, 0) - tb(gai, 0)) * h_, `${nhan}: mặt ở phía đầu`).toBeGreaterThan(0.5);
      }
  });
});

describe("mũ 103-105", () => {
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
        ...TP.MA_MU_TP33,
      ].map((m) => mu(S, m, d));
      expect(new Set(het.map((p) => JSON.stringify(p))).size, d).toBe(105);
      for (const m of TP.MA_MU_TP33) {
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

  it.each(CO)("%s: nét riêng: nhà nhỏ / củ hành / mây cười", (_i, S) => {
    const cao = (p: Diem[]) => Math.min(...p.map((q) => q[1]));
    for (const d of DRAWN_DIRS) {
      for (const m of TP.MA_MU_TP33) {
        const p = frameLayers(S, { ...(LOOKS as any).nu, mu: m, toc: 3 }, d, "idle", 0).parts as any; // prettier-ignore
        expect(p.hairBack.tu, `${m} ${d}: giấu búi tóc`).toBeGreaterThan(0);
      }
      const T = headTileSize(S);
      const hangX = (p: Diem[], y: number) => p.filter((q) => q[1] === y);
      const rong = (p: Diem[]) => Math.max(...p.map((q) => q[0])) - Math.min(...p.map((q) => q[0]));
      const truoc = !d.startsWith("up");
      // 103: mái màu phụ rộng hơn tường, có hàng ngói sẫm, ống khói một bên cao nhất; nhìn trước có cửa sổ vàng, sau lưng thì không
      const nha = mu(S, "103", d);
      const [tuong, mai, vang, go] = ["MAIN", "SUB", "GOLD", "GRIP"].map((r) => cua(nha, r));
      expect(tuong!.length, `${d}: tường`).toBeGreaterThanOrEqual(d === "right" ? 32 : 28);
      expect(mai!.length, `${d}: mái`).toBeGreaterThanOrEqual(d === "right" ? 58 : 56);
      expect(rong(mai!), `${d}: hiên chìa`).toBeGreaterThanOrEqual(rong(tuong!) + 2);
      expect(day(mai!), `${d}: mái trên tường`).toBeLessThan(cao(tuong!));
      const ngoi = [...new Set(mai!.map((q) => q[1]))].filter(
        (y) =>
          hangX(mai!, y).filter((q) => Math.abs(q[0] + 0.5 - T.ox) < 4 && q[2] !== dai("SUB")[2])
            .length === 0,
      );
      expect(ngoi.length, `${d}: hàng ngói`).toBeGreaterThanOrEqual(1);
      const khoi = go!.filter((q) => q[1] < cao(tuong!));
      expect(cao(khoi), `${d}: ống khói cao nhất`).toBe(cao(nha));
      expect(
        (tb(khoi, 0) + 0.5 - T.ox) * (truoc ? 1 : -1),
        `${d}: ống khói một bên`,
      ).toBeGreaterThan(2);
      expect(vang!.length, `${d}: cửa sổ`).toBe(truoc ? 4 : 0);
      // 104: củ có hai gân dọc nhạt hơn viền một bậc (cùng sắc viền thì thành măng cụt), chóp hẹp hơn thân, hai mầm lá tách nhau trên đỉnh, vệt sáng
      const hanh = mu(S, "104", d);
      const [cu_, mam] = [cua(hanh, "MAIN"), cua(hanh, "SUB")];
      expect(cu_.length, `${d}: củ hành`).toBeGreaterThanOrEqual(74);
      // thân nở dần tới đáy: phình rồi thắt lại thì nhìn ngang có hàng thò ra hai bên (N góp ý ở #3269)
      const yDay = Math.max(...hanh.map((q) => q[1]));
      expect(rong(hangX(hanh, yDay)), `${d}: củ rộng nhất ở đáy`).toBe(rong(cu_));
      expect(mam.length, `${d}: mầm`).toBeGreaterThanOrEqual(d === "right" ? 11 : 14);
      expect(cao(mam), `${d}: mầm trên cùng`).toBe(cao(hanh));
      const dinhM = hangX(mam, cao(mam))
        .map((q) => q[0])
        .sort((a, b) => a - b);
      expect(
        dinhM.some((x, i) => i > 0 && x - dinhM[i - 1]! > 1),
        `${d}: hai mầm tách`,
      ).toBe(true);
      expect(
        mam.some((q) => q[2] !== dai("SUB")[3]),
        `${d}: mầm lộ màu`,
      ).toBe(true);
      const yS = day(cu_) - 1;
      const soc = hangX(cu_, yS).filter(
        (q) => q[2] === dai("MAIN")[2] && Math.abs(q[0] + 0.5 - T.ox) < S.headR * 0.45,
      );
      const trongCu = hangX(cu_, yS).filter((q) => Math.abs(q[0] + 0.5 - T.ox) < S.headR * 0.85);
      expect(
        trongCu.every((q) => q[2] !== dai("MAIN")[3]),
        `${d}: thân không có gân sắc viền`,
      ).toBe(true);
      for (const h of [-1, 1])
        expect(
          soc.some((q) => (q[0] + 0.5 - T.ox) * h > 1),
          `${d}: sọc ${h}`,
        ).toBe(true);
      expect(rong(hangX(cu_, yS)), `${d}: thân phình`).toBeGreaterThan(
        rong(hangX(cu_, cao(cu_) + 1)) + 4,
      );
      expect(cua(hanh, "WHITE").length, `${d}: vệt sáng`).toBe(2);
      expect(
        (tb(cua(hanh, "WHITE"), 0) + 0.5 - T.ox) * (truoc ? -1 : 1),
        `${d}: bên vệt sáng`,
      ).toBeGreaterThan(2);
      // 105: cụm giữa cao hơn hai cụm bên ít nhất hai hàng; mặt cười có mắt miệng sẫm và hai má, sau lưng thì trơn
      const may = mu(S, "105", d);
      const [cum, ma_, net] = ["MAIN", "SUB", "GRIP"].map((r) => cua(may, r));
      expect(cum!.length, `${d}: mây`).toBeGreaterThanOrEqual(d === "right" ? 110 : 106);
      const dinhC = (u: number) =>
        cao(cum!.filter((q) => Math.abs(q[0] + 0.5 - T.ox - u * S.headR) < 1));
      for (const h of [-1, 1]) {
        expect(dinhC(h * 0.95) - dinhC(0), `${d}: cụm ${h} thấp hơn`).toBeGreaterThanOrEqual(2);
        expect(dinhC(h * 0.95), `${d}: cụm ${h} phồng`).toBeLessThanOrEqual(day(cum!) - 3);
      }
      expect(net!.length, `${d}: mắt miệng mây`).toBe(truoc ? (d === "right" ? 3 : 4) : 0);
      expect(ma_!.length, `${d}: má mây`).toBe(truoc ? 2 : 0);
    }
  });
});

describe("áo choàng 67-68", () => {
  it.each(CO)(
    "%s: MỌI khung: không chạm mép, chỉ màu quy ước, khác nhau và khác món đợt ba tới ba mươi hai",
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
          ...TP.MA_CHOANG_TP33,
        ].map((m) => lop(S, { choang: m }, g, d, a, f, "cloak"));
        {
          const ds = ch;
          // nằm ngửa chỉ còn thấy cổ áo choàng: hai món cùng kiểu cổ được trùng (màu nhuộm vẫn khác)
          // ngồi thiền nhìn thẳng: vạt chỉ lộ vài điểm nền, hình ở lưng không thấy
          if (a !== "die" && !(a === "meditate" && d === "down"))
            expect(new Set(ds.map((p) => JSON.stringify(p))).size, nhan).toBe(63);
          for (const p of ds.slice(61))
            for (const q of p) if (!ok.has(q[2])) expect.fail(`${nhan} #${q[2].toString(16)}`);
        }
        for (const p of ch.slice(61))
          for (const [x, y] of p)
            if (x === 0 || x === S.W - 1 || y === 0) expect.fail(`choàng ${nhan} (${x},${y})`);
      });
    },
    60000,
  );

  it.each(CO)("%s: mũ liền một khối (kề cạnh) ở mọi hướng, không có hạt rời ngoài vỏ", (_i, S) => {
    for (const d of [...DRAWN_DIRS, "down_right", "up_right"])
      for (const m of TP.MA_MU_TP33) {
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
      for (const m of TP.MA_MU_TP33) {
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
    "%s: góc chéo: mỏ mép mũ không hàng nào thò ra so với nhìn thẳng, cửa sổ và mặt mây dời theo góc",
    (_i, S) => {
      const o = (m: string, d: string) => diem(muTile(S, d, m).paint());
      for (const m of ["103", "104", "105"])
        for (const [d, g] of [
          ["down_right", "down"],
          ["up_right", "up"],
        ] as const) {
          // ống khói 103 đứng riêng trên mái nên được dời theo góc: chỉ xét phần còn lại
          const [p, q] = [o(m, d), o(m, g)].map((k) =>
            k.filter((n) => m !== "103" || !dai("GRIP").includes(n[2])),
          ) as [Diem[], Diem[]];
          for (const y of new Set(p.map((k) => k[1]))) {
            const [a, b] = [p, q].map((k) => k.filter((n) => n[1] === y).map((n) => n[0]));
            expect(Math.min(...a!), `${m} ${d} hàng ${y}`).toBeGreaterThanOrEqual(Math.min(...b!));
            expect(Math.max(...a!), `${m} ${d} hàng ${y}`).toBeLessThanOrEqual(Math.max(...b!));
          }
        }
      // cửa sổ, vệt sáng, mặt mây không đè lên viền: điểm ngoài cùng mỗi hàng luôn là sắc viền
      const vien = new Set(["MAIN", "SUB", "WHITE", "GOLD", "GRIP"].map((r) => dai(r)[3]));
      for (const m of ["103", "104", "105"])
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
      expect(lech("103", "down_right", "GOLD"), "cửa sổ").toBeGreaterThan(
        lech("103", "down", "GOLD") + 1,
      );
      expect(lech("104", "down_right", "WHITE"), "vệt sáng hành").toBeGreaterThan(
        lech("104", "down", "WHITE") + 0.5,
      );
      expect(lech("104", "up_right", "WHITE"), "vệt sáng hành").toBeLessThan(
        lech("104", "up", "WHITE") - 0.5,
      );
      for (const r of ["GRIP", "SUB"])
        expect(lech("105", "down_right", r), `mặt mây ${r}`).toBeGreaterThan(
          lech("105", "down", r) + 0.5,
        );
      expect(lech("103", "up_right", "GRIP"), "ống khói sau lưng").toBeLessThan(
        headTileSize(S).ox - 2,
      );
      const kx = (d: string) =>
        tb(
          cua(o("103", d), "GRIP").filter((q) => q[1] < 3),
          0,
        );
      expect(kx("down_right"), "ống khói dời về trục").toBeLessThan(kx("down"));
      expect(kx("up_right"), "ống khói dời về trục").toBeGreaterThan(kx("up"));
      for (const m of ["103", "105"])
        expect(cua(o(m, "up_right"), "GOLD").length, `${m} chéo sau không có cửa sổ`).toBe(0);
      expect(cua(o("105", "up_right"), "SUB", "GRIP").length, "mây chéo sau không có mặt").toBe(0);
    },
  );

  it.each(CO)("%s: nét riêng: đầu sư tử / cú mèo", (_i, S) => {
    for (const g of GIOI) {
      const J = skeleton(S, g, "up", "idle", 0) as any;
      const ch = (m: number) => lop(S, { choang: m }, g, "up", "idle", 0, "cloak").filter((q) => q[1] > J.shC.y + 6); // prettier-ignore
      const cao = (p: Diem[]) => Math.min(...p.map((q) => q[1]));
      const hang = (p: Diem[], y: number) =>
        p.filter((q) => q[1] === y).sort((a, b) => a[0] - b[0]);
      // 67: mặt vàng trong bờm màu phụ mép lởm chởm, hai mắt có đốm trắng, mõm trắng có mũi sẫm
      const su = ch(67);
      const [bom, mat, mom, sam] = ["SUB", "GOLD", "WHITE", "GRIP"].map((r) => cua(su, r));
      expect(bom!.length, `${g} bờm`).toBeGreaterThanOrEqual(110);
      expect(mat!.length, `${g} mặt sư tử`).toBeGreaterThanOrEqual(35);
      expect(mom!.length, `${g} mõm`).toBeGreaterThanOrEqual(18);
      const xS = tb(
        mom!.filter((q) => q[1] > tb(mom!)),
        0,
      );
      const mui = sam!.filter((q) => Math.abs(q[0] - xS) < 2 && q[1] > cao(sam!) + 2);
      expect(mui.length, `${g} mũi sư tử`).toBeGreaterThanOrEqual(6);
      for (const h of [-1, 1]) {
        expect(
          sam!.filter((q) => (q[0] - xS) * h > 1 && q[1] < cao(mui)).length,
          `${g} mắt ${h}`,
        ).toBeGreaterThanOrEqual(3);
        expect(
          mom!.some((q) => (q[0] - xS) * h > 0 && q[1] <= cao(sam!) + 1),
          `${g} đốm mắt ${h}`,
        ).toBe(true);
      }
      for (const y of new Set(mat!.map((q) => q[1]))) {
        expect(
          hang(mat!, y)[0]![0] - hang(bom!, y)[0]![0],
          `${g} bờm trái ${y}`,
        ).toBeGreaterThanOrEqual(2);
        expect(
          hang(bom!, y).at(-1)![0] - hang(mat!, y).at(-1)![0],
          `${g} bờm phải ${y}`,
        ).toBeGreaterThanOrEqual(2);
      }
      const mep = [...new Set(mat!.map((q) => q[1]))].map((y) => hang(bom!, y)[0]![0]);
      expect(
        mep.filter((x, i) => i > 0 && x !== mep[i - 1]).length,
        `${g} mép bờm lởm chởm`,
      ).toBeGreaterThanOrEqual(4);
      // 68: hai chỏm tai tách nhau, hai mắt tròn viền trắng con ngươi sẫm, mỏ vàng giữa hai mắt, bụng vằn, đậu trên cành
      const cu = ch(68);
      const [long, vm, ho, canh] = [
        cua(cu, "SUB"),
        cua(cu, "WHITE"),
        cua(cu, "GOLD"),
        cua(cu, "GRIP"),
      ];
      expect(long.length, `${g} lông cú`).toBeGreaterThanOrEqual(103);
      const ng = canh.filter((q) => q[2] === dai("GRIP")[3]);
      expect(ng.length, `${g} con ngươi`).toBe(8);
      const mo = ho.filter((q) => q[1] <= day(ng) + 1);
      expect(mo.length, `${g} mỏ cú`).toBeGreaterThanOrEqual(4);
      const xC = tb(mo, 0);
      for (const h of [-1, 1]) {
        expect(ng.filter((q) => (q[0] - xC) * h > 0).length, `${g} ngươi ${h}`).toBe(4);
        expect(
          vm.filter((q) => (q[0] - xC) * h > 0).length,
          `${g} vành mắt ${h}`,
        ).toBeGreaterThanOrEqual(11);
      }
      const yTai = Math.min(...long.map((q) => q[1]).filter((y) => hang(long, y).length >= 4));
      expect(
        hang(long, yTai).filter((q, i, a) => !i || q[0] - a[i - 1]![0] > 1).length,
        `${g} hai chỏm tai`,
      ).toBe(2);
      expect(
        long.filter((q) => q[2] === dai("SUB")[2] && q[1] > day(ng) + 2).length,
        `${g} vằn bụng`,
      ).toBeGreaterThanOrEqual(24);
      const cay = canh.filter((q) => q[2] === dai("GRIP")[1]);
      expect(cay.length, `${g} cành cú`).toBeGreaterThanOrEqual(12);
      expect(cao(cay), `${g} cành dưới bụng`).toBeGreaterThan(day(vm));
      expect(ho.filter((q) => q[1] === cao(cay)).length, `${g} vuốt`).toBe(4);
    }
  });
});

describe("thẻ duyệt và tệp sinh", () => {
  it("tờ lớp và thẻ đã commit đúng bằng đầu ra của mã; gói game chưa có tệp nào của lô", () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "trang-phuc-33-"));
    try {
      writeTrangPhuc33(path.join(dir, "lop"));
      for (const S of SZ) {
        const [a, b] = [path.join(dir, "lop", S.id), repo(`docs/art/ngoai-hinh/trang-phuc-33/${S.id}`)]; // prettier-ignore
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
      writeTrangPhuc33TuLam(dir);
      const doc = (d: string) =>
        JSON.parse(fs.readFileSync(path.join(d, "manifest.json"), "utf-8"));
      const [moi, cu] = [doc(dir), doc(repo("docs/art/tu-lam"))];
      const the = theTrangPhuc33() as any[];
      expect(the.map((t) => t.ma)).toEqual([
        "YP-147", "YP-148", "YP-149", "YP-150", "MU-103", "MU-104", "MU-105", "AC-67", "AC-68",
      ]); // prettier-ignore
      for (const t of the) {
        expect(cu.ma[t.ma]).toEqual(moi.ma[t.ma]);
        expect(t.chu_thich.length, t.ma).toBeLessThanOrEqual(200);
        expect(t.chu_thich).not.toContain("undefined");
        expect(
          fs
            .readFileSync(repo(`docs/art/tu-lam/${t.ma}/T.png`))
            .equals(fs.readFileSync(path.join(dir, t.ma, "T.png"))),
          `${t.ma} lệch: chạy node client/scripts/avatar/the-trang-phuc-33.mjs`,
        ).toBe(true);
      }
    } finally {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  }, 60000);
});
