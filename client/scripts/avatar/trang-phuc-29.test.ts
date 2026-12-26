// Trang phục đợt hai mươi chín (QUYET_DINH_M3 mục 100.4, #2831): y phục 131-134, mũ 91-93, áo choàng 59-60.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { COSMETICS } from "../../../shared/src/cosmetics";
import { CHOANG } from "./ao-choang.mjs";
import { frameLayers, LOOKS, OUTFIT_BAC } from "./compose.mjs";
import { MA_OUTFIT_KD } from "./do-khoi-dau.mjs";
import { DRAWN_DIRS, SHEET_ANIMS, writeTrangPhuc29 } from "./gen-avatar.mjs";
import { headTileSize, MARKER, RAMP } from "./layers.mjs";
import { MA_MAT, matTile } from "./mat.mjs";
import { MA_MU, muTile } from "./mu.mjs";
import { SIZES, skeleton } from "./rig.mjs";
import { MA_SHOP } from "./shop.mjs";
import { theTrangPhuc29, writeTrangPhuc29TuLam } from "./the-trang-phuc-29.mjs";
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
import * as TP from "./trang-phuc-29.mjs";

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
/** Số mảng liền nhau (8 hướng). */
const manh = (p: Diem[]) => {
  const con = new Set(p.map((q) => `${q[0]},${q[1]}`));
  let n = 0;
  for (const dau of [...con]) {
    if (!con.delete(dau)) continue;
    n++;
    for (const c of [dau]) {
      const cho = [c];
      while (cho.length) {
        const [x, y] = cho.pop()!.split(",").map(Number) as [number, number];
        for (const i of [-1, 0, 1]) for (const j of [-1, 0, 1]) if (con.delete(`${x + i},${y + j}`)) cho.push(`${x + i},${y + j}`); // prettier-ignore
      }
    }
  }
  return n;
};
const moiKhung = (fn: (g: string, d: string, a: string, f: number) => void) => {
  for (const g of GIOI)
    for (const d of DRAWN_DIRS)
      for (const [a, n] of Object.entries(SHEET_ANIMS))
        for (let f = 0; f < (n as number); f++) fn(g, d, a, f);
};

const O = [
  ["outfit", TP.OUTFITS_TP29, TP.OUTFITS_TP29_MAU, [131, 132, 133, 134], [...MA_OUTFIT_TP28, ...MA_OUTFIT_TP27, ...MA_OUTFIT_TP26, ...MA_OUTFIT_TP25, ...MA_OUTFIT_TP24, ...MA_OUTFIT_TP23, ...MA_OUTFIT_TP22, ...MA_OUTFIT_TP21, ...MA_OUTFIT_TP20, ...MA_OUTFIT_TP19, ...MA_OUTFIT_TP18, ...MA_OUTFIT_TP17, ...MA_OUTFIT_TP16, ...MA_OUTFIT_TP15, ...MA_OUTFIT_TP14, ...MA_OUTFIT_TP13, ...MA_OUTFIT_TP12, ...MA_OUTFIT_TP11, ...MA_OUTFIT_TP10, ...MA_OUTFIT_TP9, ...MA_OUTFIT_TP8, ...MA_OUTFIT_TP7, ...MA_OUTFIT_TP6, ...MA_OUTFIT_TP5, ...MA_OUTFIT_TP4, ...MA_OUTFIT_TP3, ...MA_OUTFIT_TP2, ...MA_OUTFIT_KD, ...MA_SHOP.outfit!]],
  ["hat", TP.MU_TP29, TP.MU_TP29_MAU, [91, 92, 93], [...MA_MU_TP28, ...MA_MU_TP27, ...MA_MU_TP26, ...MA_MU_TP25, ...MA_MU_TP24, ...MA_MU_TP23, ...MA_MU_TP22, ...MA_MU_TP21, ...MA_MU_TP20, ...MA_MU_TP19, ...MA_MU_TP18, ...MA_MU_TP17, ...MA_MU_TP16, ...MA_MU_TP15, ...MA_MU_TP14, ...MA_MU_TP13, ...MA_MU_TP12, ...MA_MU_TP11, ...MA_MU_TP10, ...MA_MU_TP9, ...MA_MU_TP8, ...MA_MU_TP7, ...MA_MU_TP6, ...MA_MU_TP5, ...MA_MU_TP4, ...MA_MU, ...MA_MU_TP2, ...MA_MU_TP3]],
  ["cloak", TP.CHOANG_TP29, TP.CHOANG_TP29_MAU, [59, 60], [...MA_CHOANG_TP28, ...MA_CHOANG_TP27, ...MA_CHOANG_TP26, ...MA_CHOANG_TP25, ...MA_CHOANG_TP24, ...MA_CHOANG_TP23, ...MA_CHOANG_TP22, ...MA_CHOANG_TP21, ...MA_CHOANG_TP20, ...MA_CHOANG_TP19, ...MA_CHOANG_TP18, ...MA_CHOANG_TP17, ...MA_CHOANG_TP16, ...MA_CHOANG_TP15, ...MA_CHOANG_TP14, ...MA_CHOANG_TP13, ...MA_CHOANG_TP12, ...MA_CHOANG_TP11, ...MA_CHOANG_TP10, ...MA_CHOANG_TP9, ...MA_CHOANG_TP8, ...MA_CHOANG_TP7, ...MA_CHOANG_TP6, ...MA_CHOANG_TP5, ...MA_CHOANG_TP4, ...MA_CHOANG_TP3, ...MA_CHOANG_TP2, ...Object.keys(CHOANG), ...MA_SHOP.cloak!]],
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

describe("y phục 131-134", () => {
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
        ];
        const ma = [...(f ? [] : cu), ...TP.MA_OUTFIT_TP29];
        const hinh = ma.map((o: string) => lop(S, { outfit: o }, g, d, a, f));
        expect(new Set(hinh.map((p) => JSON.stringify(p))).size, nhan).toBe(ma.length);
        const ngoi = a === "meditate" || a === "die";
        hinh.slice(-4).forEach((p, i) => {
          for (const [x, y, c] of p)
            if (!ok.has(c) || x === 0 || x === S.W - 1 || y === 0 || (!ngoi && y === S.H - 1))
              expect.fail(`${TP.MA_OUTFIT_TP29[i]} ${nhan}: (${x},${y}) #${c.toString(16)}`);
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
      for (const m of [131, 132, 133, 134]) {
        expect(lo(m, g, "idle", 0), `${m} ${g}`).toBeLessThanOrEqual(3);
        const di = Array.from({ length: 6 }, (_, f) => lo(m, g, "walk", f));
        expect(Math.max(...di), `${m} ${g} đi`).toBeGreaterThanOrEqual(2);
      }
    }
  });

  it.each(CO)("%s: nét riêng: ấn ngọc / quả lựu / bắp ngô / sách mở", (_i, S) => {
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
        const cum = (p: Diem[]) => p.filter((q, i) => !i || q[0] > p[i - 1]![0] + 1).length;
        const hang = (p: Diem[], y: number) =>
          p.filter((q) => q[1] === y).sort((a, b) => a[0] - b[0]);

        // 131: đế vàng rộng dưới cùng, nét sẫm vai ấn, thú ngọc phía trên có mắt sẫm, đầu cao hơn lưng
        const an = con(131);
        const de = cua(an, "GOLD");
        const vai = cua(an, "GRIP").filter((q) => q[1] < cao(de));
        const yV = [...new Set(vai.map((q) => q[1]))].sort((a, b) => hang(vai, b).length - hang(vai, a).length)[0]!; // prettier-ignore
        const thu = cua(an, "SUB").filter((q) => q[1] < yV && q[1] >= yV - 6);
        const khoiAn = cua(an, "SUB").filter((q) => q[1] > yV && q[1] < cao(de));
        expect(de.length, `${nhan}: đế`).toBeGreaterThanOrEqual(hep ? 18 : 26);
        expect(hang(vai, yV).length, `${nhan}: vai ấn`).toBeGreaterThanOrEqual(hep ? 10 : 11);
        expect(khoiAn.length, `${nhan}: khối ấn`).toBeGreaterThanOrEqual(hep ? 27 : 27);
        expect(thu.length, `${nhan}: thú`).toBeGreaterThanOrEqual(hep ? 33 : 40);
        if (!hep) {
          const matT = vai.filter((q) => q[1] < yV - 1 && q[0] >= x0 - 5 && q[0] < x0 - 1);
          expect(matT, `${nhan}: mắt thú`).toHaveLength(1);
          const g_ = (h: number) =>
            cao(thu.filter((q) => (q[0] - x0) * h > 0 && Math.abs(q[0] - x0) < 4));
          // nhìn trước tay áo nữ có thể che đầu thú
          if (d === "up") expect(g_(-1), `${nhan}: đầu cao hơn lưng`).toBeLessThan(g_(1) - 1);
          expect(cua(an, "WHITE").length, `${nhan}: cạnh sáng`).toBeGreaterThanOrEqual(4);
        }
        // 132: tai lựu trên chóp, vành vàng khép quanh hạt, hạt hai sắc màu phụ
        const lu = con(132);
        const vanh = cua(lu, "GOLD");
        const [y1, y2] = [cao(vanh), day(vanh)];
        const hat = cua(lu, "SUB").filter(
          (q) => q[1] > y1 && q[1] < y2 && Math.abs(q[0] - x0) <= 3,
        );
        expect(vanh.length, `${nhan}: vành`).toBeGreaterThanOrEqual(hep ? 24 : 25);
        for (const [k, sac] of [[0, "sáng"], [2, "sẫm"]] as const) expect(hat.filter((q) => q[2] === dai("SUB")[k]).length, `${nhan}: hạt ${sac}`).toBeGreaterThanOrEqual(6); // prettier-ignore
        const tai = cua(lu, "SUB").filter(
          (q) => q[1] < y1 - 2 && q[1] >= y1 - 5 && Math.abs(q[0] - x0) <= 3,
        );
        expect(tai.length, `${nhan}: tai lựu`).toBeGreaterThanOrEqual(8);
        if (!hep) expect(cum(hang(tai, y1 - 4)), `${nhan}: tai chẻ ba`).toBe(3);
        // 133: bắp vàng thon hai đầu có hạt so le hai sắc, lá bẹ màu phụ ôm hai bên phía dưới
        const bn = con(133);
        const bap = cua(bn, "GOLD");
        expect(bap.length, `${nhan}: bắp`).toBeGreaterThanOrEqual(30);
        for (const k of [0, 1]) expect(bap.filter((q) => q[2] === dai("GOLD")[k]).length, `${nhan}: hạt sắc ${k}`).toBeGreaterThanOrEqual(12); // prettier-ignore
        const la = cua(bn, "SUB").filter((q) => q[1] >= tb(bap) && q[1] <= day(bap) + 2);
        for (const h of [-1, 1]) expect(la.filter((q) => (q[0] - x0) * h > 1).length, `${nhan}: lá ${h}`).toBeGreaterThanOrEqual(hep ? 12 : 16); // prettier-ignore
        expect(hang(bap, cao(bap)).length, `${nhan}: chóp thon`).toBeLessThan(
          hang(bap, cao(bap) + 2).length,
        );
        expect(
          la.some((q) => q[1] < day(bap) - 1),
          `${nhan}: lá ôm bắp`,
        ).toBe(true);
        // 134: hai trang trắng có dòng chữ xám cách nhau bằng gáy màu phụ, bìa viền quanh, dải vàng rủ dưới gáy
        const sm = con(134);
        const trang = cua(sm, "WHITE").filter((q) => q[1] > K.waistC.y + 6);
        const chu = trang.filter((q) => q[2] === dai("WHITE")[2]);
        for (const h of [-1, 1]) expect(trang.filter((q) => (q[0] - x0) * h > 0).length, `${nhan}: trang ${h}`).toBeGreaterThanOrEqual(hep ? 23 : 28); // prettier-ignore
        expect(chu.length, `${nhan}: dòng chữ`).toBeGreaterThanOrEqual(12);
        const gay = cua(sm, "SUB").filter(
          (q) => q[0] === x0 && q[1] >= cao(trang) && q[1] <= day(trang),
        );
        expect(gay.length, `${nhan}: gáy`).toBeGreaterThanOrEqual(8);
        const dau_ = cua(sm, "GOLD");
        expect(dau_.length, `${nhan}: dải đánh dấu`).toBeGreaterThanOrEqual(5);
        expect(cao(dau_), `${nhan}: dải dưới sách`).toBeGreaterThan(day(trang));
        if (!hep) for (const s of [-5, 5]) expect(cua(sm, "SUB").filter((q) => q[0] === x0 + s && q[1] >= cao(trang) && q[1] <= day(trang)).length, `${nhan}: mép bìa ${s}`).toBeGreaterThanOrEqual(8); // prettier-ignore
      }
  });
});

describe("mũ 91-93", () => {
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
        ...TP.MA_MU_TP29,
      ].map((m) => mu(S, m, d));
      expect(new Set(het.map((p) => JSON.stringify(p))).size, d).toBe(93);
      for (const m of TP.MA_MU_TP29) {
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

  it.each(CO)("%s: nét riêng: cử nhân / kính gió / bỏng ngô", (_i, S) => {
    const cao = (p: Diem[]) => Math.min(...p.map((q) => q[1]));
    for (const d of DRAWN_DIRS) {
      for (const m of TP.MA_MU_TP29) {
        const p = frameLayers(S, { ...(LOOKS as any).nu, mu: m, toc: 3 }, d, "idle", 0).parts as any; // prettier-ignore
        expect(p.hairBack.tu, `${m} ${d}: giấu búi tóc`).toBeGreaterThan(0);
      }
      const T = headTileSize(S);
      const hangX = (p: Diem[], y: number) => p.filter((q) => q[1] === y);
      const rong = (p: Diem[]) => Math.max(...p.map((q) => q[0])) - Math.min(...p.map((q) => q[0]));
      const truoc = !d.startsWith("up");
      // 91: tấm vuông rộng hơn chỏm hẳn hai bên, dây và tua vàng về một bên, chót tua màu phụ thấp hơn dây
      const cn = mu(S, "91", d);
      const [dayT, tua] = [cua(cn, "GOLD"), cua(cn, "SUB")];
      const rongNhat = Math.max(
        ...[...new Set(cn.map((q) => q[1]))].map((y) => rong(hangX(cn, y))),
      );
      expect(
        rongNhat - rong(hangX(cn, day(cn) - 1)),
        `${d}: tấm rộng hơn chỏm`,
      ).toBeGreaterThanOrEqual(3);
      expect(dayT.length, `${d}: dây`).toBeGreaterThanOrEqual(10);
      expect(tua.length, `${d}: tua`).toBe(6);
      expect(cao(tua), `${d}: tua dưới dây`).toBeGreaterThan(cao(dayT) + 2);
      expect(
        (tb(tua, 0) + 0.5 - T.ox) * (truoc ? 1 : -1),
        `${d}: tua về một bên`,
      ).toBeGreaterThanOrEqual(4);
      // 92: chỏm da màu chính, đai sẫm vòng quanh, kính viền vàng mặt màu phụ chỉ có ở phía trước
      const kg = mu(S, "92", d);
      const [kinh, vien] = [cua(kg, "SUB"), cua(kg, "GOLD")];
      expect(cua(kg, "MAIN").length, `${d}: chỏm da`).toBeGreaterThanOrEqual(38);
      expect(cua(kg, "GRIP").length, `${d}: đai`).toBeGreaterThanOrEqual(4);
      const quai = cua(kg, "WHITE").filter((q) => q[2] === dai("WHITE")[1]);
      expect(quai.length, `${d}: quai kính sáng`).toBeGreaterThanOrEqual(d === "up" ? 12 : 4);
      if (truoc) {
        expect(kinh.length, `${d}: mặt kính`).toBeGreaterThanOrEqual(d === "right" ? 5 : 10);
        expect(vien.length, `${d}: viền kính`).toBeGreaterThanOrEqual(d === "right" ? 10 : 20);
        expect(cua(kg, "WHITE").length - quai.length, `${d}: bóng kính`).toBe(
          d === "right" ? 1 : 2,
        );
        if (d === "right") expect(tb(vien, 0), "kính về phía mặt").toBeGreaterThan(T.ox + 1);
      } else expect(kinh.length + vien.length, `${d}: sau không có kính`).toBe(0);
      // đường may: vệt sẫm một điểm giữa chỏm, hai bên là da sáng hơn
      if (d === "up") {
        const da = new Map(cua(kg, "MAIN").map((q) => [`${q[0]},${q[1]}`, q[2]]));
        const [c, toi] = [Math.round(T.ox), dai("MAIN")[3]];
        const may = [...da].filter(([k, m]) => {
          const [x, y] = k.split(",").map(Number) as [number, number];
          const ben = [-1, 1].map((h) => da.get(`${x + h},${y}`));
          return x === c && m === toi && ben.every((b) => b !== undefined && b !== toi);
        });
        expect(may.length, "đường may").toBeGreaterThanOrEqual(1);
      }
      // 93: hộp sọc trắng / màu chính, bỏng trắng điểm bơ vàng ụ cao hơn miệng hộp
      const bg = mu(S, "93", d);
      const socB = cua(bg, "MAIN");
      const bong = bg.filter((q) => q[1] < cao(socB));
      const giua = hangX(socB, Math.round(tb(socB))).sort((a, b) => a[0] - b[0]);
      expect(
        giua.filter((q, i) => !i || q[0] > giua[i - 1]![0] + 1).length,
        `${d}: sọc`,
      ).toBeGreaterThanOrEqual(2);
      expect(cao(socB) - cao(bg), `${d}: ụ bỏng cao`).toBeGreaterThanOrEqual(4);
      expect(cua(bong, "WHITE").length, `${d}: bỏng`).toBeGreaterThanOrEqual(33);
      expect(cua(bg, "GOLD").length, `${d}: bơ`).toBeGreaterThanOrEqual(4);
      expect(rong(hangX(bg, cao(socB) + 1)), `${d}: hộp loe lên`).toBeGreaterThanOrEqual(
        rong(hangX(bg, day(socB) - 1)),
      );
    }
  });
});

describe("áo choàng 59-60", () => {
  it.each(CO)(
    "%s: MỌI khung: không chạm mép, chỉ màu quy ước, khác nhau và khác món đợt ba tới hai mươi tám",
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
          ...TP.MA_CHOANG_TP29,
        ].map((m) => lop(S, { choang: m }, g, d, a, f, "cloak"));
        {
          const ds = ch;
          // nằm ngửa chỉ còn thấy cổ áo choàng: hai món cùng kiểu cổ được trùng (màu nhuộm vẫn khác)
          // ngồi thiền nhìn thẳng: vạt chỉ lộ vài điểm nền, hình ở lưng không thấy
          if (a !== "die" && !(a === "meditate" && d === "down"))
            expect(new Set(ds.map((p) => JSON.stringify(p))).size, nhan).toBe(55);
          for (const p of ds.slice(53))
            for (const q of p) if (!ok.has(q[2])) expect.fail(`${nhan} #${q[2].toString(16)}`);
        }
        for (const p of ch.slice(53))
          for (const [x, y] of p)
            if (x === 0 || x === S.W - 1 || y === 0) expect.fail(`choàng ${nhan} (${x},${y})`);
      });
    },
    60000,
  );

  it.each(CO)("%s: mũ liền một khối (kề cạnh) ở mọi hướng, không có hạt rời ngoài vỏ", (_i, S) => {
    for (const d of [...DRAWN_DIRS, "down_right", "up_right"])
      for (const m of TP.MA_MU_TP29) {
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
      for (const m of TP.MA_MU_TP29) {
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
    "%s: góc chéo: mỏ mép mũ không hàng nào thò ra so với nhìn thẳng, kính và tua dời theo góc",
    (_i, S) => {
      const o = (m: string, d: string) => diem(muTile(S, d, m).paint());
      for (const m of ["91", "92", "93"])
        for (const [d, g] of [
          ["down_right", "down"],
          ["up_right", "up"],
        ] as const) {
          const [p, q] = [o(m, d), o(m, g)];
          // hàng chỉ còn chót tua (dưới vành mũ cử nhân) thì tua được dời
          for (const y of new Set(p.filter((k) => !cua([k], "SUB").length).map((k) => k[1]))) {
            const [a, b] = [p, q].map((k) => k.filter((n) => n[1] === y).map((n) => n[0]));
            expect(Math.min(...a!), `${m} ${d} hàng ${y}`).toBeGreaterThanOrEqual(Math.min(...b!));
            expect(Math.max(...a!), `${m} ${d} hàng ${y}`).toBeLessThanOrEqual(Math.max(...b!));
          }
        }
      const kinh = (d: string) => tb(cua(o("92", d), "SUB"), 0);
      expect(kinh("down_right")).toBeGreaterThan(kinh("down") + 0.9);
      expect(
        cua(o("92", "down_right"), "WHITE").filter((q) => q[2] === dai("WHITE")[0]),
      ).toHaveLength(2);
      // quai kính, sọc hộp không đè lên viền: điểm ngoài cùng mỗi hàng luôn là sắc viền
      const vien = new Set(["MAIN", "SUB", "WHITE", "GOLD", "GRIP"].map((r) => dai(r)[3]));
      for (const m of ["92", "93"])
        for (const d of [...DRAWN_DIRS, "down_right", "up_right"]) {
          const p = o(m, d);
          for (const y of new Set(p.map((q) => q[1]))) {
            const h = p.filter((q) => q[1] === y).sort((a, b) => a[0] - b[0]);
            for (const q of [h[0]!, h.at(-1)!])
              expect(vien.has(q[2]), `${m} ${d} (${q[0]},${y}) có viền`).toBe(true);
          }
        }
      const tua = (d: string) => tb(cua(o("91", d), "SUB"), 0);
      expect(tua("down_right")).toBeLessThan(tua("down") - 0.9);
      expect(tua("up_right")).toBeGreaterThan(tua("up") + 0.9);
    },
  );

  it.each(CO)("%s: nét riêng: cổ thụ / đồng hồ", (_i, S) => {
    for (const g of GIOI) {
      const J = skeleton(S, g, "up", "idle", 0) as any;
      const ch = (m: number) => lop(S, { choang: m }, g, "up", "idle", 0, "cloak").filter((q) => q[1] > J.shC.y + 6); // prettier-ignore
      const cao = (p: Diem[]) => Math.min(...p.map((q) => q[1]));
      const hang = (p: Diem[], y: number) =>
        p.filter((q) => q[1] === y).sort((a, b) => a[0] - b[0]);
      // 59: tán lá màu phụ rộng và liền, quả vàng rải trong tán, thân gỗ ở giữa phía dưới, rễ xoè rộng hơn thân
      const cay = ch(59);
      const [tan, qua_, go] = [cua(cay, "SUB"), cua(cay, "GOLD"), cua(cay, "GRIP")];
      const tanG = [...tan, ...qua_].filter((q) => q[1] < cao(go) + 1);
      expect(tan.length, `${g} tán`).toBeGreaterThanOrEqual(105);
      expect(manh(tan), `${g} tán liền`).toBe(1);
      expect(qua_.length, `${g} quả`).toBeGreaterThanOrEqual(5);
      for (const h of [-1, 1])
        expect(
          qua_.some((q) => (q[0] - tb(go, 0)) * h > 1),
          `${g} quả ${h}`,
        ).toBe(true);
      expect(go.length, `${g} thân`).toBeGreaterThanOrEqual(27);
      expect(tb(go), `${g} thân dưới tán`).toBeGreaterThan(tb(tanG) + 5);
      const yR = Math.round(tb(go));
      const chan = go.filter((q) => q[1] >= day(go) - 1).map((q) => q[0]);
      expect(Math.max(...chan) - Math.min(...chan), `${g} rễ xoè`).toBeGreaterThan(
        rongX(hang(go, yR)) + 2,
      );
      // 60: mặt trắng tròn viền vàng khép kín, núm trên đỉnh, hai kim vuông góc chụm ở tâm, vạch giờ quanh mép
      const dg = ch(60);
      const [matD, vanhD, kim, vach] = [cua(dg, "WHITE"), cua(dg, "GOLD"), cua(dg, "GRIP"), cua(dg, "SUB")]; // prettier-ignore
      expect(matD.length, `${g} mặt`).toBeGreaterThanOrEqual(76);
      expect(manh(vanhD), `${g} vành liền`).toBe(1);
      expect(vanhD.length, `${g} vành`).toBeGreaterThanOrEqual(42);
      expect(cao(matD) - cao(vanhD), `${g} núm`).toBeGreaterThanOrEqual(4);
      const tam = [Math.min(...kim.map((q) => q[0])), day(kim)] as const;
      expect(kim.filter((q) => q[0] === tam[0]).length, `${g} kim dài`).toBe(5);
      expect(hang(kim, tam[1]).length, `${g} kim ngắn`).toBe(4);
      expect(Math.abs(tam[0] - tb(matD, 0)), `${g} kim ở tâm`).toBeLessThan(1.5);
      expect(vach.length, `${g} vạch giờ`).toBeGreaterThanOrEqual(12);
    }
  });
});

describe("thẻ duyệt và tệp sinh", () => {
  it("tờ lớp và thẻ đã commit đúng bằng đầu ra của mã; gói game chưa có tệp nào của lô", () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "trang-phuc-29-"));
    try {
      writeTrangPhuc29(path.join(dir, "lop"));
      for (const S of SZ) {
        const [a, b] = [path.join(dir, "lop", S.id), repo(`docs/art/ngoai-hinh/trang-phuc-29/${S.id}`)]; // prettier-ignore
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
      writeTrangPhuc29TuLam(dir);
      const doc = (d: string) =>
        JSON.parse(fs.readFileSync(path.join(d, "manifest.json"), "utf-8"));
      const [moi, cu] = [doc(dir), doc(repo("docs/art/tu-lam"))];
      const the = theTrangPhuc29() as any[];
      expect(the.map((t) => t.ma)).toEqual([
        "YP-131", "YP-132", "YP-133", "YP-134", "MU-91", "MU-92", "MU-93", "AC-59", "AC-60",
      ]); // prettier-ignore
      for (const t of the) {
        expect(cu.ma[t.ma]).toEqual(moi.ma[t.ma]);
        expect(t.chu_thich.length, t.ma).toBeLessThanOrEqual(200);
        expect(t.chu_thich).not.toContain("undefined");
        expect(
          fs
            .readFileSync(repo(`docs/art/tu-lam/${t.ma}/T.png`))
            .equals(fs.readFileSync(path.join(dir, t.ma, "T.png"))),
          `${t.ma} lệch: chạy node client/scripts/avatar/the-trang-phuc-29.mjs`,
        ).toBe(true);
      }
    } finally {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  }, 60000);
});
