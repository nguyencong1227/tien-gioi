// Trang phục đợt ba mươi mốt (QUYET_DINH_M3 mục 100.4, #2831): y phục 139-142, mũ 97-99, áo choàng 63-64.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { COSMETICS } from "../../../shared/src/cosmetics";
import { CHOANG } from "./ao-choang.mjs";
import { frameLayers, LOOKS, OUTFIT_BAC } from "./compose.mjs";
import { MA_OUTFIT_KD } from "./do-khoi-dau.mjs";
import { DRAWN_DIRS, SHEET_ANIMS, writeTrangPhuc31 } from "./gen-avatar.mjs";
import { headTileSize, MARKER, RAMP } from "./layers.mjs";
import { MA_MAT, matTile } from "./mat.mjs";
import { MA_MU, muTile } from "./mu.mjs";
import { SIZES, skeleton } from "./rig.mjs";
import { MA_SHOP } from "./shop.mjs";
import { theTrangPhuc31, writeTrangPhuc31TuLam } from "./the-trang-phuc-31.mjs";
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
import * as TP from "./trang-phuc-31.mjs";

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
const rongX = (p: Diem[]) => p.at(-1)![0] - p[0]![0];
const day = (p: Diem[]) => Math.max(...p.map((q) => q[1]));
const moiKhung = (fn: (g: string, d: string, a: string, f: number) => void) => {
  for (const g of GIOI)
    for (const d of DRAWN_DIRS)
      for (const [a, n] of Object.entries(SHEET_ANIMS))
        for (let f = 0; f < (n as number); f++) fn(g, d, a, f);
};

const O = [
  ["outfit", TP.OUTFITS_TP31, TP.OUTFITS_TP31_MAU, [139, 140, 141, 142], [...MA_OUTFIT_TP30, ...MA_OUTFIT_TP29, ...MA_OUTFIT_TP28, ...MA_OUTFIT_TP27, ...MA_OUTFIT_TP26, ...MA_OUTFIT_TP25, ...MA_OUTFIT_TP24, ...MA_OUTFIT_TP23, ...MA_OUTFIT_TP22, ...MA_OUTFIT_TP21, ...MA_OUTFIT_TP20, ...MA_OUTFIT_TP19, ...MA_OUTFIT_TP18, ...MA_OUTFIT_TP17, ...MA_OUTFIT_TP16, ...MA_OUTFIT_TP15, ...MA_OUTFIT_TP14, ...MA_OUTFIT_TP13, ...MA_OUTFIT_TP12, ...MA_OUTFIT_TP11, ...MA_OUTFIT_TP10, ...MA_OUTFIT_TP9, ...MA_OUTFIT_TP8, ...MA_OUTFIT_TP7, ...MA_OUTFIT_TP6, ...MA_OUTFIT_TP5, ...MA_OUTFIT_TP4, ...MA_OUTFIT_TP3, ...MA_OUTFIT_TP2, ...MA_OUTFIT_KD, ...MA_SHOP.outfit!]],
  ["hat", TP.MU_TP31, TP.MU_TP31_MAU, [97, 98, 99], [...MA_MU_TP30, ...MA_MU_TP29, ...MA_MU_TP28, ...MA_MU_TP27, ...MA_MU_TP26, ...MA_MU_TP25, ...MA_MU_TP24, ...MA_MU_TP23, ...MA_MU_TP22, ...MA_MU_TP21, ...MA_MU_TP20, ...MA_MU_TP19, ...MA_MU_TP18, ...MA_MU_TP17, ...MA_MU_TP16, ...MA_MU_TP15, ...MA_MU_TP14, ...MA_MU_TP13, ...MA_MU_TP12, ...MA_MU_TP11, ...MA_MU_TP10, ...MA_MU_TP9, ...MA_MU_TP8, ...MA_MU_TP7, ...MA_MU_TP6, ...MA_MU_TP5, ...MA_MU_TP4, ...MA_MU, ...MA_MU_TP2, ...MA_MU_TP3]],
  ["cloak", TP.CHOANG_TP31, TP.CHOANG_TP31_MAU, [63, 64], [...MA_CHOANG_TP30, ...MA_CHOANG_TP29, ...MA_CHOANG_TP28, ...MA_CHOANG_TP27, ...MA_CHOANG_TP26, ...MA_CHOANG_TP25, ...MA_CHOANG_TP24, ...MA_CHOANG_TP23, ...MA_CHOANG_TP22, ...MA_CHOANG_TP21, ...MA_CHOANG_TP20, ...MA_CHOANG_TP19, ...MA_CHOANG_TP18, ...MA_CHOANG_TP17, ...MA_CHOANG_TP16, ...MA_CHOANG_TP15, ...MA_CHOANG_TP14, ...MA_CHOANG_TP13, ...MA_CHOANG_TP12, ...MA_CHOANG_TP11, ...MA_CHOANG_TP10, ...MA_CHOANG_TP9, ...MA_CHOANG_TP8, ...MA_CHOANG_TP7, ...MA_CHOANG_TP6, ...MA_CHOANG_TP5, ...MA_CHOANG_TP4, ...MA_CHOANG_TP3, ...MA_CHOANG_TP2, ...Object.keys(CHOANG), ...MA_SHOP.cloak!]],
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

describe("y phục 139-142", () => {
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
        ];
        const ma = [...(f ? [] : cu), ...TP.MA_OUTFIT_TP31];
        const hinh = ma.map((o: string) => lop(S, { outfit: o }, g, d, a, f));
        expect(new Set(hinh.map((p) => JSON.stringify(p))).size, nhan).toBe(ma.length);
        const ngoi = a === "meditate" || a === "die";
        hinh.slice(-4).forEach((p, i) => {
          for (const [x, y, c] of p)
            if (!ok.has(c) || x === 0 || x === S.W - 1 || y === 0 || (!ngoi && y === S.H - 1))
              expect.fail(`${TP.MA_OUTFIT_TP31[i]} ${nhan}: (${x},${y}) #${c.toString(16)}`);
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
      for (const m of [139, 140, 141, 142]) {
        expect(lo(m, g, "idle", 0), `${m} ${g}`).toBeLessThanOrEqual(3);
        const di = Array.from({ length: 6 }, (_, f) => lo(m, g, "walk", f));
        expect(Math.max(...di), `${m} ${g} đi`).toBeGreaterThanOrEqual(2);
      }
    }
  });

  it.each(CO)("%s: nét riêng: quả dứa / đèn thần / thiên nga / lợn lòi", (_i, S) => {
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

        // 139: thân vàng có mắt dứa sẫm so le, rộng nhất ở giữa, chỏm lá màu phụ nằm trên thân
        const dua = con(139);
        const [thanD, mat_] = [cua(dua, "GOLD"), cua(dua, "GRIP")];
        const la = cua(dua, "SUB").filter((q) => q[1] < cao(thanD) && q[1] >= cao(thanD) - 4);
        expect(thanD.length, `${nhan}: thân dứa`).toBeGreaterThanOrEqual(hep ? 52 : 53);
        expect(
          mat_.filter((q) => q[1] > cao(thanD)).length,
          `${nhan}: mắt dứa`,
        ).toBeGreaterThanOrEqual(16);
        expect(la.length, `${nhan}: lá dứa`).toBeGreaterThanOrEqual(18);
        const soLe = mat_.filter(([x, y]) => mat_.some((q) => q[0] === x && q[1] === y + 1));
        expect(soLe.length, `${nhan}: mắt so le`).toBeLessThanOrEqual(3);
        expect(
          hang(thanD, Math.round(tb(thanD))).length + 2,
          `${nhan}: giữa phình`,
        ).toBeGreaterThan(hang(thanD, cao(thanD)).length);
        // 140: bầu đèn vàng, đai màu phụ, khói trắng ở phía trên bầu, đốm sáng trên bầu
        const den = con(140);
        const bau = cua(den, "GOLD");
        const khoi = cua(den, "WHITE").filter((q) => q[1] < tb(bau));
        const dai_ = cua(den, "SUB").filter((q) => q[1] > cao(bau) && q[1] < day(bau));
        expect(bau.length, `${nhan}: bầu đèn`).toBeGreaterThanOrEqual(hep ? 53 : 63);
        expect(khoi.length, `${nhan}: khói`).toBeGreaterThanOrEqual(hep ? 8 : 7);
        expect(dai_.length, `${nhan}: đai đèn`).toBeGreaterThanOrEqual(hep ? 8 : 7);
        const hangDai = [...new Set(dai_.map((q) => q[1]))].filter(
          (y) => hang(dai_, y).length >= 5,
        );
        expect(hangDai, `${nhan}: đai một hàng`).toHaveLength(1);
        // 141: thân trắng rộng phía dưới, cổ hẹp phía trên, mỏ vàng ở phía đầu, sóng màu phụ sát dưới thân
        const tn = con(141);
        const [longT, moT] = [
          cua(tn, "WHITE").filter((q) => q[1] > K.waistC.y + 7),
          cua(tn, "GOLD"),
        ];
        const song = cua(tn, "SUB").filter((q) => q[1] >= day(longT));
        expect(longT.length, `${nhan}: lông thiên nga`).toBeGreaterThanOrEqual(hep ? 54 : 68);
        expect(moT.length, `${nhan}: mỏ`).toBeGreaterThanOrEqual(2);
        expect(song.length, `${nhan}: sóng`).toBeGreaterThanOrEqual(hep ? 16 : 26);
        const yC = cao(longT) + 4;
        expect(hang(longT, yC).length + 3, `${nhan}: cổ hẹp`).toBeLessThan(
          hang(longT, day(longT) - 2).length,
        );
        expect(tb(moT), `${nhan}: mỏ ở đầu`).toBeLessThan(yC);
        const dir_ = d.endsWith("right") ? 1 : -1;
        expect(
          (tb(moT, 0) - tb(hang(longT, cao(longT) + 1), 0)) * dir_,
          `${nhan}: đầu quay đúng phía`,
        ).toBeGreaterThan(0);
        // 142: mặt màu phụ, hai mắt vàng, mõm sẫm hai lỗ mũi, nanh trắng hai bên mõm
        const lon = con(142);
        const matL = cua(lon, "GOLD");
        const mom = cua(lon, "SUB").filter((q) => q[2] === dai("SUB")[2] && q[1] > day(matL));
        const nanh = cua(lon, "WHITE").filter((q) => q[1] > day(matL));
        expect(
          cua(lon, "SUB").filter((q) => q[1] <= day(matL) + 1).length,
          `${nhan}: mặt lợn`,
        ).toBeGreaterThanOrEqual(hep ? 55 : 48);
        expect(matL.length, `${nhan}: hai mắt`).toBe(2);
        expect(matL[0]![1], `${nhan}: mắt ngang nhau`).toBe(matL[1]![1]);
        expect(mom.length, `${nhan}: mõm`).toBeGreaterThanOrEqual(hep ? 13 : 14);
        const lo = cua(lon, "GRIP").filter(
          (q) => q[1] === cao(mom) + 1 && Math.abs(q[0] - x0) <= 1,
        );
        expect(lo.map((q) => q[0] - x0).sort(), `${nhan}: lỗ mũi`).toEqual([-1, 1]);
        expect(nanh.length, `${nhan}: nanh`).toBeGreaterThanOrEqual(hep ? 5 : 12);
      }
  });
});

describe("mũ 97-99", () => {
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
        ...TP.MA_MU_TP31,
      ].map((m) => mu(S, m, d));
      expect(new Set(het.map((p) => JSON.stringify(p))).size, d).toBe(99);
      for (const m of TP.MA_MU_TP31) {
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

  it.each(CO)("%s: nét riêng: khăn đóng / mấn / bình cá", (_i, S) => {
    const cao = (p: Diem[]) => Math.min(...p.map((q) => q[1]));
    for (const d of DRAWN_DIRS) {
      for (const m of TP.MA_MU_TP31) {
        const p = frameLayers(S, { ...(LOOKS as any).nu, mu: m, toc: 3 }, d, "idle", 0).parts as any; // prettier-ignore
        expect(p.hairBack.tu, `${m} ${d}: giấu búi tóc`).toBeGreaterThan(0);
      }
      const T = headTileSize(S);
      const hangX = (p: Diem[], y: number) => p.filter((q) => q[1] === y);
      const rong = (p: Diem[]) => Math.max(...p.map((q) => q[0])) - Math.min(...p.map((q) => q[0]));
      const truoc = !d.startsWith("up");
      // 97: khăn dày có ít nhất hai nếp sẫm trong lòng; nhìn trước nếp gãy chữ V, ngọc đỏ viền vàng ở phía mặt
      const kd = mu(S, "97", d);
      const vai = cua(kd, "MAIN");
      expect(vai.length, `${d}: khăn`).toBeGreaterThanOrEqual(d === "right" ? 71 : 72);
      const trongK = vai.filter(
        (q) => q[1] > cao(vai) && q[1] < day(vai) && Math.abs(q[0] + 0.5 - T.ox) < S.headR * 0.8,
      );
      const nep = trongK.filter((q) => q[2] === dai("MAIN")[3]);
      expect(nep.length, `${d}: nếp`).toBeGreaterThanOrEqual(d === "right" ? 6 : 10);
      if (d === "down")
        expect(new Set(nep.map((q) => q[1])).size, "nếp dốc").toBeGreaterThanOrEqual(3);
      expect(cua(kd, "SUB").length, `${d}: ngọc`).toBe(truoc ? 4 : 0);
      expect(cua(kd, "GOLD").length, `${d}: ổ ngọc`).toBe(truoc ? 8 : 0);
      // 98: vành mấn loe rộng hơn băng vàng (nhìn thẳng), ngọc trai trắng rải mép, hoa màu phụ
      const mn = mu(S, "98", d);
      const [vanhM, ngoc, bang, hoa] = ["MAIN", "WHITE", "GOLD", "SUB"].map((r) => cua(mn, r));
      expect(vanhM!.length, `${d}: vành mấn`).toBeGreaterThanOrEqual(d === "right" ? 23 : 67);
      expect(ngoc!.length, `${d}: ngọc trai`).toBeGreaterThanOrEqual(d === "right" ? 4 : 9);
      expect(hoa!.length, `${d}: hoa`).toBeGreaterThanOrEqual(7);
      expect(bang!.filter((q) => q[1] < day(hoa!)).length, `${d}: nhuỵ`).toBe(4);
      expect(tb(bang!), `${d}: băng dưới vành`).toBeGreaterThan(tb(vanhM!) + 2);
      if (d === "right") {
        expect(rong(vanhM!), "ngang: vành hẹp").toBeLessThan(rong(bang!));
        expect(rong(vanhM!), "ngang: băng không xoè như mũ rộng vành").toBeGreaterThan(
          rong(bang!) - 5,
        );
      } else {
        expect(rong(mn), `${d}: vành loe`).toBeGreaterThan(rong(hangX(mn, day(mn))) + 3);
        expect((tb(hoa!, 0) + 0.5 - T.ox) * (truoc ? -1 : 1), `${d}: hoa lệch`).toBeGreaterThan(2);
      }
      // 99: miệng bình trắng trên cùng, bình nước, cá màu phụ có mắt nằm gọn trong nước, đế vàng dưới
      const bc = mu(S, "99", d);
      const [nuoc, ca, de, matC] = ["MAIN", "SUB", "GOLD", "GRIP"].map((r) => cua(bc, r));
      const mieng = cua(bc, "WHITE").filter((q) => q[1] <= cao(bc) + 1);
      expect(nuoc!.length, `${d}: nước`).toBeGreaterThanOrEqual(d === "right" ? 43 : 42);
      expect(ca!.length, `${d}: cá`).toBeGreaterThanOrEqual(25);
      expect(mieng.length, `${d}: miệng bình`).toBeGreaterThanOrEqual(d === "right" ? 22 : 24);
      expect(tb(de!), `${d}: đế`).toBeGreaterThan(day(ca!));
      expect(matC, `${d}: mắt cá`).toHaveLength(1);
      expect((tb(matC!, 0) - tb(ca!, 0)) * (truoc ? 1 : -1), `${d}: đầu cá`).toBeGreaterThan(0);
      for (const h of [-1, 1])
        expect(
          nuoc!.some((q) => q[1] === Math.round(tb(ca!)) && (q[0] - tb(ca!, 0)) * h > 4),
          `${d}: cá trong nước ${h}`,
        ).toBe(true);
    }
  });
});

describe("áo choàng 63-64", () => {
  it.each(CO)(
    "%s: MỌI khung: không chạm mép, chỉ màu quy ước, khác nhau và khác món đợt ba tới ba mươi",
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
          ...TP.MA_CHOANG_TP31,
        ].map((m) => lop(S, { choang: m }, g, d, a, f, "cloak"));
        {
          const ds = ch;
          // nằm ngửa chỉ còn thấy cổ áo choàng: hai món cùng kiểu cổ được trùng (màu nhuộm vẫn khác)
          // ngồi thiền nhìn thẳng: vạt chỉ lộ vài điểm nền, hình ở lưng không thấy
          if (a !== "die" && !(a === "meditate" && d === "down"))
            expect(new Set(ds.map((p) => JSON.stringify(p))).size, nhan).toBe(59);
          for (const p of ds.slice(57))
            for (const q of p) if (!ok.has(q[2])) expect.fail(`${nhan} #${q[2].toString(16)}`);
        }
        for (const p of ch.slice(57))
          for (const [x, y] of p)
            if (x === 0 || x === S.W - 1 || y === 0) expect.fail(`choàng ${nhan} (${x},${y})`);
      });
    },
    60000,
  );

  it.each(CO)("%s: mũ liền một khối (kề cạnh) ở mọi hướng, không có hạt rời ngoài vỏ", (_i, S) => {
    for (const d of [...DRAWN_DIRS, "down_right", "up_right"])
      for (const m of TP.MA_MU_TP31) {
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
      for (const m of TP.MA_MU_TP31) {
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
    "%s: góc chéo: mỏ mép mũ không hàng nào thò ra so với nhìn thẳng, ngọc, hoa và cá dời theo góc",
    (_i, S) => {
      const o = (m: string, d: string) => diem(muTile(S, d, m).paint());
      for (const m of ["97", "98", "99"])
        for (const [d, g] of [
          ["down_right", "down"],
          ["up_right", "up"],
        ] as const) {
          const [p, q] = [o(m, d), o(m, g)];
          for (const y of new Set(p.map((k) => k[1]))) {
            const [a, b] = [p, q].map((k) => k.filter((n) => n[1] === y).map((n) => n[0]));
            expect(Math.min(...a!), `${m} ${d} hàng ${y}`).toBeGreaterThanOrEqual(Math.min(...b!));
            expect(Math.max(...a!), `${m} ${d} hàng ${y}`).toBeLessThanOrEqual(Math.max(...b!));
          }
        }
      // hoa mấn và cá không mất ở góc chéo
      for (const d of ["down_right", "up_right"]) {
        expect(cua(o("98", d), "SUB").length, `${d} hoa`).toBeGreaterThanOrEqual(8);
        expect(cua(o("99", d), "SUB").length, `${d} cá`).toBeGreaterThanOrEqual(16);
        expect(cua(o("99", d), "GRIP"), `${d} mắt cá`).toHaveLength(1);
      }
      // ngọc trai, hoa, cá không đè lên viền: điểm ngoài cùng mỗi hàng luôn là sắc viền
      const vien = new Set(["MAIN", "SUB", "WHITE", "GOLD", "GRIP"].map((r) => dai(r)[3]));
      for (const m of ["97", "98", "99"])
        for (const d of [...DRAWN_DIRS, "down_right", "up_right"]) {
          const p = o(m, d);
          // viền đỉnh liền: điểm trên cùng mỗi cột cũng là sắc viền (mép khăn gài không đè lên)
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
      const lech = (m: string, d: string) => tb(cua(o(m, d), "SUB"), 0);
      expect(lech("97", "down_right"), "ngọc").toBeGreaterThan(lech("97", "down") + 1);
      // mép khăn gài sau gáy: vạch sáng chéo, dời về phía kia khi nhìn chéo sau
      const mep = (d: string) =>
        cua(o("97", d), "MAIN").filter(
          (q) => q[2] === dai("MAIN")[0] && q[0] + 0.5 > headTileSize(S).ox - S.headR * 0.45,
        );
      expect(mep("up").length, "mép khăn").toBeGreaterThanOrEqual(3);
      expect(tb(mep("up_right"), 0), "mép khăn dời").toBeLessThan(tb(mep("up"), 0) - 0.5);
      expect(lech("98", "down_right"), "hoa").toBeGreaterThan(lech("98", "down"));
      expect(lech("99", "down_right"), "cá").toBeGreaterThan(lech("99", "down") + 0.4);
      expect(lech("99", "up_right"), "cá").toBeLessThan(lech("99", "up") - 0.4);
    },
  );

  it.each(CO)("%s: nét riêng: bạch hổ / hoa mai", (_i, S) => {
    for (const g of GIOI) {
      const J = skeleton(S, g, "up", "idle", 0) as any;
      const ch = (m: number) => lop(S, { choang: m }, g, "up", "idle", 0, "cloak").filter((q) => q[1] > J.shC.y + 6); // prettier-ignore
      const cao = (p: Diem[]) => Math.min(...p.map((q) => q[1]));
      const hang = (p: Diem[], y: number) =>
        p.filter((q) => q[1] === y).sort((a, b) => a[0] - b[0]);
      // 63: mặt trắng, vằn sẫm giữa trán và hai má, hai mắt vàng cách nhau, mũi và lòng tai màu phụ
      const bh = ch(63);
      const [matB, van, matV, hongB] = [
        cua(bh, "WHITE"),
        cua(bh, "GRIP"),
        cua(bh, "GOLD"),
        cua(bh, "SUB"),
      ];
      expect(matB.length, `${g} mặt hổ`).toBeGreaterThanOrEqual(130);
      expect(van.length, `${g} vằn`).toBeGreaterThanOrEqual(29);
      expect(matV.length, `${g} mắt`).toBe(6);
      const xB = tb(matV, 0);
      for (const h of [-1, 1]) {
        expect(matV.filter((q) => (q[0] + 0.5 - xB) * h > 1).length, `${g} mắt ${h}`).toBe(3);
        expect(
          van.filter((q) => (q[0] + 0.5 - xB) * h > 5).length,
          `${g} vằn má ${h}`,
        ).toBeGreaterThanOrEqual(4);
        expect(
          hongB.some((q) => q[1] < cao(matV) && (q[0] + 0.5 - xB) * h > 3),
          `${g} tai ${h}`,
        ).toBe(true);
      }
      expect(
        van.filter((q) => q[1] < cao(matV) && Math.abs(q[0] + 0.5 - xB) < 4).length,
        `${g} vằn trán`,
      ).toBeGreaterThanOrEqual(10);
      expect(
        hongB.filter((q) => q[1] > day(matV) && Math.abs(q[0] + 0.5 - xB) < 2).length,
        `${g} mũi`,
      ).toBeGreaterThanOrEqual(4);
      // 64: năm cánh vàng toả quanh nhuỵ màu phụ có điểm trắng, giữa các cánh hở nền
      const mai = ch(64);
      const [canh, nhuy, phan] = [cua(mai, "GOLD"), cua(mai, "SUB"), cua(mai, "WHITE")];
      expect(canh.length, `${g} cánh mai`).toBeGreaterThanOrEqual(128);
      expect(nhuy.length, `${g} nhuỵ`).toBeGreaterThanOrEqual(10);
      expect(phan.length, `${g} phấn`).toBe(4);
      const [xN, yN] = [tb(nhuy, 0), tb(nhuy)];
      expect(rongX(hang(canh, Math.round(yN) - 1)), `${g} hoa rộng`).toBeGreaterThanOrEqual(14);
      expect(Math.abs(tb(canh, 0) - xN), `${g} nhuỵ giữa hoa`).toBeLessThan(1);
      const doan = (y: number) =>
        hang(canh, y).filter((q, i, a) => !i || q[0] - a[i - 1]![0] > 1).length;
      expect(doan(cao(canh)), `${g} một cánh trên`).toBe(1);
      expect(doan(cao(canh) + 4), `${g} ba cánh`).toBe(3);
      expect(doan(day(canh) - 1), `${g} hai cánh dưới`).toBe(2);
      for (const h of [-1, 1])
        expect(
          canh.filter((q) => (q[0] + 0.5 - xN) * h > 4 && q[1] < yN + 1).length,
          `${g} cánh bên ${h}`,
        ).toBeGreaterThanOrEqual(8);
    }
  });
});

describe("thẻ duyệt và tệp sinh", () => {
  it("tờ lớp và thẻ đã commit đúng bằng đầu ra của mã; gói game chưa có tệp nào của lô", () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "trang-phuc-31-"));
    try {
      writeTrangPhuc31(path.join(dir, "lop"));
      for (const S of SZ) {
        const [a, b] = [path.join(dir, "lop", S.id), repo(`docs/art/ngoai-hinh/trang-phuc-31/${S.id}`)]; // prettier-ignore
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
      writeTrangPhuc31TuLam(dir);
      const doc = (d: string) =>
        JSON.parse(fs.readFileSync(path.join(d, "manifest.json"), "utf-8"));
      const [moi, cu] = [doc(dir), doc(repo("docs/art/tu-lam"))];
      const the = theTrangPhuc31() as any[];
      expect(the.map((t) => t.ma)).toEqual([
        "YP-139", "YP-140", "YP-141", "YP-142", "MU-97", "MU-98", "MU-99", "AC-63", "AC-64",
      ]); // prettier-ignore
      for (const t of the) {
        expect(cu.ma[t.ma]).toEqual(moi.ma[t.ma]);
        expect(t.chu_thich.length, t.ma).toBeLessThanOrEqual(200);
        expect(t.chu_thich).not.toContain("undefined");
        expect(
          fs
            .readFileSync(repo(`docs/art/tu-lam/${t.ma}/T.png`))
            .equals(fs.readFileSync(path.join(dir, t.ma, "T.png"))),
          `${t.ma} lệch: chạy node client/scripts/avatar/the-trang-phuc-31.mjs`,
        ).toBe(true);
      }
    } finally {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  }, 60000);
});
