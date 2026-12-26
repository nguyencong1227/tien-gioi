// Trang phục đợt hai mươi mốt (QUYET_DINH_M3 mục 100.4, #2831): y phục 99-102, mũ 67-69, áo choàng 43-44.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { COSMETICS } from "../../../shared/src/cosmetics";
import { CHOANG } from "./ao-choang.mjs";
import { frameLayers, LOOKS, OUTFIT_BAC } from "./compose.mjs";
import { MA_OUTFIT_KD } from "./do-khoi-dau.mjs";
import { DRAWN_DIRS, SHEET_ANIMS, writeTrangPhuc21 } from "./gen-avatar.mjs";
import { headTileSize, MARKER, RAMP } from "./layers.mjs";
import { MA_MAT, matTile } from "./mat.mjs";
import { MA_MU, muTile } from "./mu.mjs";
import { SIZES, skeleton } from "./rig.mjs";
import { MA_SHOP } from "./shop.mjs";
import { theTrangPhuc21, writeTrangPhuc21TuLam } from "./the-trang-phuc-21.mjs";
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
import * as TP from "./trang-phuc-21.mjs";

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
  ["outfit", TP.OUTFITS_TP21, TP.OUTFITS_TP21_MAU, [99, 100, 101, 102], [...MA_OUTFIT_TP20, ...MA_OUTFIT_TP19, ...MA_OUTFIT_TP18, ...MA_OUTFIT_TP17, ...MA_OUTFIT_TP16, ...MA_OUTFIT_TP15, ...MA_OUTFIT_TP14, ...MA_OUTFIT_TP13, ...MA_OUTFIT_TP12, ...MA_OUTFIT_TP11, ...MA_OUTFIT_TP10, ...MA_OUTFIT_TP9, ...MA_OUTFIT_TP8, ...MA_OUTFIT_TP7, ...MA_OUTFIT_TP6, ...MA_OUTFIT_TP5, ...MA_OUTFIT_TP4, ...MA_OUTFIT_TP3, ...MA_OUTFIT_TP2, ...MA_OUTFIT_KD, ...MA_SHOP.outfit!]],
  ["hat", TP.MU_TP21, TP.MU_TP21_MAU, [67, 68, 69], [...MA_MU_TP20, ...MA_MU_TP19, ...MA_MU_TP18, ...MA_MU_TP17, ...MA_MU_TP16, ...MA_MU_TP15, ...MA_MU_TP14, ...MA_MU_TP13, ...MA_MU_TP12, ...MA_MU_TP11, ...MA_MU_TP10, ...MA_MU_TP9, ...MA_MU_TP8, ...MA_MU_TP7, ...MA_MU_TP6, ...MA_MU_TP5, ...MA_MU_TP4, ...MA_MU, ...MA_MU_TP2, ...MA_MU_TP3]],
  ["cloak", TP.CHOANG_TP21, TP.CHOANG_TP21_MAU, [43, 44], [...MA_CHOANG_TP20, ...MA_CHOANG_TP19, ...MA_CHOANG_TP18, ...MA_CHOANG_TP17, ...MA_CHOANG_TP16, ...MA_CHOANG_TP15, ...MA_CHOANG_TP14, ...MA_CHOANG_TP13, ...MA_CHOANG_TP12, ...MA_CHOANG_TP11, ...MA_CHOANG_TP10, ...MA_CHOANG_TP9, ...MA_CHOANG_TP8, ...MA_CHOANG_TP7, ...MA_CHOANG_TP6, ...MA_CHOANG_TP5, ...MA_CHOANG_TP4, ...MA_CHOANG_TP3, ...MA_CHOANG_TP2, ...Object.keys(CHOANG), ...MA_SHOP.cloak!]],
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

describe("y phục 99-102", () => {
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
        ];
        const ma = [...(f ? [] : cu), ...TP.MA_OUTFIT_TP21];
        const hinh = ma.map((o: string) => lop(S, { outfit: o }, g, d, a, f));
        expect(new Set(hinh.map((p) => JSON.stringify(p))).size, nhan).toBe(ma.length);
        const ngoi = a === "meditate" || a === "die";
        hinh.slice(-4).forEach((p, i) => {
          for (const [x, y, c] of p)
            if (!ok.has(c) || x === 0 || x === S.W - 1 || y === 0 || (!ngoi && y === S.H - 1))
              expect.fail(`${TP.MA_OUTFIT_TP21[i]} ${nhan}: (${x},${y}) #${c.toString(16)}`);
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
      for (const m of [99, 100, 101, 102]) {
        expect(lo(m, g, "idle", 0), `${m} ${g}`).toBeLessThanOrEqual(3);
        const di = Array.from({ length: 6 }, (_, f) => lo(m, g, "walk", f));
        expect(Math.max(...di), `${m} ${g} đi`).toBeGreaterThanOrEqual(2);
      }
    }
  });

  it.each(CO)("%s: nét riêng: chim cánh cụt / đồng hồ cát / cây dừa / chuông", (_i, S) => {
    for (const g of GIOI)
      for (const d of DRAWN_DIRS) {
        const K = skeleton(S, g, d, "idle", 0) as any;
        const nhan = `${g} ${d}`;
        const vay = (m: number) => lop(S, { outfit: m }, g, d).filter((q) => q[1] > K.waistC.y + 5 && Math.abs(q[0] - K.hipC.x) < 9); // prettier-ignore
        const hep = d === "right";
        const cao = (p: Diem[]) => Math.min(...p.map((q) => q[1]));
        const x0 = Math.round(K.hipC.x);
        const duoi = K.waistC.y + 8;
        const trong = (m: number) => vay(m).filter((q) => q[1] > duoi && q[1] < S.ground - 2 && Math.abs(q[0] - x0) <= 6); // prettier-ignore
        const be = (p: Diem[], y: number) => p.filter((q) => q[1] === y).length;
        const rongP = (p: Diem[]) => Math.max(...p.map((q) => q[0])) - Math.min(...p.map((q) => q[0])) + 1; // prettier-ignore
        const mau = (n: Parameters<typeof dai>[0], t: number) => (q: Diem) => q[2] === dai(n)[t];
        // 99: đầu và hai cánh đen ôm mặt, bụng trắng; mỏ vàng giữa mặt, hai chân vàng, băng trắng dưới chân
        const chim = trong(99);
        const den = cua(chim, "GRIP");
        const vangC = cua(chim, "GOLD");
        const trangC = cua(chim, "WHITE");
        expect(den.length, `${nhan}: lông đen`).toBeGreaterThanOrEqual(35);
        expect(trangC.length, `${nhan}: bụng, băng`).toBeGreaterThanOrEqual(37);
        expect(cao(den), nhan).toBeLessThan(cao(trangC));
        expect(vangC.filter((q) => q[1] < cao(den) + 6).length, `${nhan}: mỏ`).toBeGreaterThanOrEqual(3); // prettier-ignore
        expect(vangC.filter((q) => q[1] > day(den)).length, `${nhan}: chân`).toBeGreaterThanOrEqual(6); // prettier-ignore
        expect(cua(vay(99), "WHITE").filter((q) => q[1] >= day(vangC)).length, `${nhan}: băng`).toBeGreaterThanOrEqual(8); // prettier-ignore
        expect(chim.filter((q) => mau("SUB", 0)(q) && Math.abs(q[1] - cao(den) - 5) < 2).length, `${nhan}: khăn`).toBeGreaterThanOrEqual(5); // prettier-ignore
        // 100: hai khung vàng trên dưới, bầu kính thắt eo ở giữa, cát ở cả hai bầu
        const ho = trong(100);
        const kinh = cua(ho, "WHITE");
        const khung = cua(ho, "GOLD");
        expect(cua(vay(100), "GOLD").filter((q) => q[1] < cao(kinh)).length, `${nhan}: khung trên`).toBeGreaterThanOrEqual(7); // prettier-ignore
        expect(khung.filter((q) => q[1] > day(kinh)).length, `${nhan}: khung dưới`).toBeGreaterThanOrEqual(17); // prettier-ignore
        const eo = cao(kinh) + 4;
        const long = cua(ho, "WHITE", "SUB").filter((q) => q[1] <= day(kinh));
        expect(be(long, eo), `${nhan}: eo`).toBeLessThan(be(long, eo - 3) - 2);
        expect(be(long, eo), nhan).toBeLessThan(be(long, eo + 3) - 2);
        const cat = long.filter(mau("SUB", 0));
        for (const h of [-1, 1]) expect(cat.filter((q) => (q[1] - eo) * h > 1).length, `${nhan}: cát ${h}`).toBeGreaterThanOrEqual(9); // prettier-ignore
        // 101: tán lá xanh xoè rộng trên thân nâu mảnh, cồn cát vàng dưới gốc
        const dua = trong(101);
        const [than1, cat1] = [cua(dua, "GRIP"), cua(dua, "GOLD")];
        const tan = cua(dua, "SUB").filter((q) => q[1] <= cao(than1) + 3 && q[1] < cao(cat1));
        expect(tan.length, `${nhan}: tán`).toBeGreaterThanOrEqual(29);
        expect(rongP(tan), nhan).toBeGreaterThan(rongP(than1.filter((q) => q[1] > day(tan))) + 3);
        expect(than1.filter((q) => q[1] > day(tan)).length, `${nhan}: thân`).toBeGreaterThanOrEqual(10); // prettier-ignore
        expect(cua(vay(101), "GOLD").length, `${nhan}: cồn`).toBeGreaterThanOrEqual(hep ? 12 : 20);
        expect(cao(cat1), nhan).toBeGreaterThan(tb(than1));
        // 102: chuông vàng loe dần, vệt loá, miệng chuông viền sẫm, quả lắc dưới miệng, nơ đỏ trên đỉnh
        const chuong = trong(102);
        const vien = cua(chuong, "GRIP");
        const vang2 = cua(chuong, "GOLD");
        const chu = vang2.filter((q) => q[1] < cao(vien));
        expect(new Set(vien.map((q) => q[1])).size, `${nhan}: miệng chuông`).toBe(1);
        expect(vien.length, nhan).toBeGreaterThan(be(chu, cao(chu)) + (hep ? 1 : 3));
        expect(chu.length, `${nhan}: chuông`).toBeGreaterThanOrEqual(40);
        expect(be(chu, day(chu)), nhan).toBeGreaterThan(be(chu, cao(chu)));
        expect(vang2.filter((q) => q[1] > day(vien)).length, `${nhan}: quả lắc`).toBeGreaterThanOrEqual(4); // prettier-ignore
        expect(cua(chuong, "WHITE").length, `${nhan}: vệt loá`).toBeGreaterThanOrEqual(4);
        const no = cua(chuong, "SUB").filter((q) => q[1] < cao(chu) && q[1] >= cao(chu) - 4);
        expect(no.length, `${nhan}: nơ`).toBeGreaterThanOrEqual(13);
      }
  });
});

describe("mũ 67-69", () => {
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
        ...TP.MA_MU_TP21,
      ].map((m) => mu(S, m, d));
      expect(new Set(het.map((p) => JSON.stringify(p))).size, d).toBe(69);
      for (const m of TP.MA_MU_TP21) {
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

  it.each(CO)("%s: nét riêng: đầu bếp / phù thuỷ / cua", (_i, S) => {
    const cao = (p: Diem[]) => Math.min(...p.map((q) => q[1]));
    for (const d of DRAWN_DIRS) {
      for (const m of TP.MA_MU_TP21) {
        const p = frameLayers(S, { ...(LOOKS as any).nu, mu: m, toc: 3 }, d, "idle", 0).parts as any; // prettier-ignore
        expect(p.hairBack.tu, `${m} ${d}: giấu búi tóc`).toBeGreaterThan(0);
      }
      const sau = d === "up";
      const be = (p: Diem[], y: number) => p.filter((q) => q[1] === y).length;
      const doan = (p: Diem[], y: number) => {
        const x = [...new Set(p.filter((q) => q[1] === y).map((q) => q[0]))].sort((a, b) => a - b);
        return x.filter((v, k) => !k || v - x[k - 1]! > 1).length;
      };
      // 67: chóp phồng trắng rộng hơn thân trụ, có khe và nếp gấp; đai màu ở vành
      const bep = mu(S, "67", d);
      const [vai, dai1] = [cua(bep, "WHITE"), cua(bep, "MAIN")];
      expect(vai.length, `${d}: vải trắng`).toBeGreaterThanOrEqual(85);
      expect(be(vai, cao(vai) + 3), `${d}: chóp phồng`).toBeGreaterThan(be(vai, day(vai) - 1) + 1);
      expect(tb(dai1), d).toBeGreaterThan(tb(vai) + 4);
      expect(be(dai1, day(dai1) - 1), `${d}: đai`).toBeGreaterThanOrEqual(11);
      expect(vai.filter((q) => q[2] === dai("WHITE")[2]).length, `${d}: nếp`).toBeGreaterThanOrEqual(27); // prettier-ignore
      expect(vai.filter((q) => q[2] === dai("WHITE")[3]).length, `${d}: khe`).toBeGreaterThanOrEqual(31); // prettier-ignore
      // 68: vành phẳng rất rộng, chóp hẹp dần, đỉnh gập sang phải, đai màu phụ; khoá vàng chỉ ở phía trước
      const phu = mu(S, "68", d);
      const chop = cua(phu, "MAIN", "SUB");
      const y0 = cao(chop);
      expect(be(chop, day(chop) - 1), `${d}: vành`).toBeGreaterThan(be(chop, y0 + 5) + 8);
      expect(tb(chop.filter((q) => q[1] < y0 + 3), 0), `${d}: đỉnh gập`).toBeGreaterThan(tb(chop.filter((q) => q[1] > day(chop) - 2), 0) + 0.5); // prettier-ignore
      expect(cua(phu, "SUB").length, `${d}: đai`).toBeGreaterThanOrEqual(12);
      const khoa = cua(phu, "GOLD").filter((q) => q[1] > y0 + 4);
      if (sau) expect(khoa, d).toEqual([]);
      else expect(khoa.length, `${d}: khoá`).toBeGreaterThanOrEqual(5);
      // 69: hai càng giơ cao hơn mai ở hai bên, giữa hai càng hở; mắt trắng con ngươi sẫm chỉ ở phía trước
      const cuaM = mu(S, "69", d);
      const thanC = cua(cuaM, "MAIN");
      const cang = thanC.filter((q) => q[1] < cao(thanC) + 4);
      for (const h of [-1, 1]) expect(cang.filter((q) => (q[0] - tb(thanC, 0)) * h > 5).length, `${d}: càng ${h}`).toBeGreaterThanOrEqual(11); // prettier-ignore
      expect(cang.filter((q) => Math.abs(q[0] - tb(thanC, 0)) < 2), `${d}: hở giữa hai càng`).toEqual([]); // prettier-ignore
      expect(doan(cuaM, cao(thanC) + 1), `${d}: càng chẻ`).toBeGreaterThanOrEqual(2);
      const matC = cua(cuaM, "WHITE");
      if (sau) expect(matC, d).toEqual([]);
      else {
        expect(matC.length, `${d}: mắt`).toBeGreaterThanOrEqual(16);
        expect(cua(cuaM, "GRIP").length, `${d}: con ngươi`).toBeGreaterThanOrEqual(2);
      }
    }
  });
});

describe("áo choàng 43-44", () => {
  it.each(CO)(
    "%s: MỌI khung: không chạm mép, chỉ màu quy ước, khác nhau và khác món đợt ba tới hai mươi",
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
          ...TP.MA_CHOANG_TP21,
        ].map((m) => lop(S, { choang: m }, g, d, a, f, "cloak"));
        {
          const ds = ch;
          // nằm ngửa chỉ còn thấy cổ áo choàng: hai món cùng kiểu cổ được trùng (màu nhuộm vẫn khác)
          // ngồi thiền nhìn thẳng: vạt chỉ lộ vài điểm nền, hình ở lưng không thấy
          if (a !== "die" && !(a === "meditate" && d === "down"))
            expect(new Set(ds.map((p) => JSON.stringify(p))).size, nhan).toBe(39);
          for (const p of ds.slice(37))
            for (const q of p) if (!ok.has(q[2])) expect.fail(`${nhan} #${q[2].toString(16)}`);
        }
        for (const p of ch.slice(37))
          for (const [x, y] of p)
            if (x === 0 || x === S.W - 1 || y === 0) expect.fail(`choàng ${nhan} (${x},${y})`);
      });
    },
    60000,
  );

  it.each(CO)("%s: mũ góc chéo không có điểm nào rời khỏi mũ", (_i, S) => {
    for (const d of ["down_right", "up_right"])
      for (const m of TP.MA_MU_TP21) {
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

  it.each(CO)("%s: góc chéo trước: mắt cua dời về phía quay", (_i, S) => {
    const giua = (m: string, d: string) => tb(cua(diem(muTile(S, d, m).paint()), "WHITE"), 0);
    for (const m of ["69"]) expect(giua(m, "down_right"), m).toBeGreaterThan(giua(m, "down") + 0.9);
  });

  it.each(CO)("%s: nét riêng: lâu đài / đầu sói", (_i, S) => {
    for (const g of GIOI) {
      const J = skeleton(S, g, "up", "idle", 0) as any;
      const ch = (m: number) => lop(S, { choang: m }, g, "up", "idle", 0, "cloak").filter((q) => q[1] > J.shC.y + 6); // prettier-ignore
      const cao = (p: Diem[]) => Math.min(...p.map((q) => q[1]));
      // 43: tường trắng ở dưới có cửa nâu và cửa sổ sẫm, ba mái nhọn màu phụ, vầng trăng vàng phía sau
      const lau = ch(43);
      const gan1 = (n: Parameters<typeof dai>[0]) => cua(lau, n).filter((q) => Math.abs(q[0] - J.hipC.x) < 10 && q[1] > day(cua(lau, "GRIP")) - 16); // prettier-ignore
      const [tuong, mai, trang, cuaS] = [gan1("WHITE"), gan1("SUB"), gan1("GOLD"), gan1("GRIP")];
      expect(tuong.length, `${g} tường`).toBeGreaterThanOrEqual(87);
      expect(mai.length, `${g} mái`).toBeGreaterThanOrEqual(42);
      expect(trang.length, `${g} trăng`).toBeGreaterThanOrEqual(46);
      expect(cuaS.length, `${g} cửa`).toBeGreaterThanOrEqual(10);
      expect(tb(mai), g).toBeLessThan(tb(tuong) - 3);
      expect(cao(trang), g).toBeLessThanOrEqual(cao(mai));
      // 44: mặt trắng có hai tai rời ở trên, hai mắt vàng viền sẫm, mũi sẫm ở dưới
      const soi = ch(44);
      const [matS, long2, sam] = [cua(soi, "GOLD"), cua(soi, "WHITE"), cua(soi, "GRIP")];
      expect(long2.length, `${g} lông trắng`).toBeGreaterThanOrEqual(109);
      expect(new Set(matS.map((q) => q[0])).size, `${g} mắt`).toBeGreaterThanOrEqual(4);
      expect(sam.filter((q) => q[1] > day(matS) + 1).length, `${g} mũi`).toBeGreaterThanOrEqual(6); // prettier-ignore
      const tai = long2.filter((q) => q[1] < cao(matS) - 5);
      const hai = new Set(tai.map((q) => q[0]));
      expect(Math.max(...hai) - Math.min(...hai) + 1 - hai.size, `${g} hai tai rời`).toBeGreaterThanOrEqual(6); // prettier-ignore
    }
  });
});

describe("thẻ duyệt và tệp sinh", () => {
  it("tờ lớp và thẻ đã commit đúng bằng đầu ra của mã; gói game chưa có tệp nào của lô", () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "trang-phuc-21-"));
    try {
      writeTrangPhuc21(path.join(dir, "lop"));
      for (const S of SZ) {
        const [a, b] = [path.join(dir, "lop", S.id), repo(`docs/art/ngoai-hinh/trang-phuc-21/${S.id}`)]; // prettier-ignore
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
      writeTrangPhuc21TuLam(dir);
      const doc = (d: string) =>
        JSON.parse(fs.readFileSync(path.join(d, "manifest.json"), "utf-8"));
      const [moi, cu] = [doc(dir), doc(repo("docs/art/tu-lam"))];
      const the = theTrangPhuc21() as any[];
      expect(the.map((t) => t.ma)).toEqual([
        "YP-99", "YP-100", "YP-101", "YP-102", "MU-67", "MU-68", "MU-69", "AC-43", "AC-44",
      ]); // prettier-ignore
      for (const t of the) {
        expect(cu.ma[t.ma]).toEqual(moi.ma[t.ma]);
        expect(t.chu_thich.length, t.ma).toBeLessThanOrEqual(200);
        expect(t.chu_thich).not.toContain("undefined");
        expect(
          fs
            .readFileSync(repo(`docs/art/tu-lam/${t.ma}/T.png`))
            .equals(fs.readFileSync(path.join(dir, t.ma, "T.png"))),
          `${t.ma} lệch: chạy node client/scripts/avatar/the-trang-phuc-21.mjs`,
        ).toBe(true);
      }
    } finally {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  }, 60000);
});
