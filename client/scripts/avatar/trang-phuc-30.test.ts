// Trang phục đợt ba mươi (QUYET_DINH_M3 mục 100.4, #2831): y phục 135-138, mũ 94-96, áo choàng 61-62.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { COSMETICS } from "../../../shared/src/cosmetics";
import { CHOANG } from "./ao-choang.mjs";
import { frameLayers, LOOKS, OUTFIT_BAC } from "./compose.mjs";
import { MA_OUTFIT_KD } from "./do-khoi-dau.mjs";
import { DRAWN_DIRS, SHEET_ANIMS, writeTrangPhuc30 } from "./gen-avatar.mjs";
import { headTileSize, MARKER, RAMP } from "./layers.mjs";
import { MA_MAT, matTile } from "./mat.mjs";
import { MA_MU, muTile } from "./mu.mjs";
import { SIZES, skeleton } from "./rig.mjs";
import { MA_SHOP } from "./shop.mjs";
import { theTrangPhuc30, writeTrangPhuc30TuLam } from "./the-trang-phuc-30.mjs";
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
import * as TP from "./trang-phuc-30.mjs";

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
  ["outfit", TP.OUTFITS_TP30, TP.OUTFITS_TP30_MAU, [135, 136, 137, 138], [...MA_OUTFIT_TP29, ...MA_OUTFIT_TP28, ...MA_OUTFIT_TP27, ...MA_OUTFIT_TP26, ...MA_OUTFIT_TP25, ...MA_OUTFIT_TP24, ...MA_OUTFIT_TP23, ...MA_OUTFIT_TP22, ...MA_OUTFIT_TP21, ...MA_OUTFIT_TP20, ...MA_OUTFIT_TP19, ...MA_OUTFIT_TP18, ...MA_OUTFIT_TP17, ...MA_OUTFIT_TP16, ...MA_OUTFIT_TP15, ...MA_OUTFIT_TP14, ...MA_OUTFIT_TP13, ...MA_OUTFIT_TP12, ...MA_OUTFIT_TP11, ...MA_OUTFIT_TP10, ...MA_OUTFIT_TP9, ...MA_OUTFIT_TP8, ...MA_OUTFIT_TP7, ...MA_OUTFIT_TP6, ...MA_OUTFIT_TP5, ...MA_OUTFIT_TP4, ...MA_OUTFIT_TP3, ...MA_OUTFIT_TP2, ...MA_OUTFIT_KD, ...MA_SHOP.outfit!]],
  ["hat", TP.MU_TP30, TP.MU_TP30_MAU, [94, 95, 96], [...MA_MU_TP29, ...MA_MU_TP28, ...MA_MU_TP27, ...MA_MU_TP26, ...MA_MU_TP25, ...MA_MU_TP24, ...MA_MU_TP23, ...MA_MU_TP22, ...MA_MU_TP21, ...MA_MU_TP20, ...MA_MU_TP19, ...MA_MU_TP18, ...MA_MU_TP17, ...MA_MU_TP16, ...MA_MU_TP15, ...MA_MU_TP14, ...MA_MU_TP13, ...MA_MU_TP12, ...MA_MU_TP11, ...MA_MU_TP10, ...MA_MU_TP9, ...MA_MU_TP8, ...MA_MU_TP7, ...MA_MU_TP6, ...MA_MU_TP5, ...MA_MU_TP4, ...MA_MU, ...MA_MU_TP2, ...MA_MU_TP3]],
  ["cloak", TP.CHOANG_TP30, TP.CHOANG_TP30_MAU, [61, 62], [...MA_CHOANG_TP29, ...MA_CHOANG_TP28, ...MA_CHOANG_TP27, ...MA_CHOANG_TP26, ...MA_CHOANG_TP25, ...MA_CHOANG_TP24, ...MA_CHOANG_TP23, ...MA_CHOANG_TP22, ...MA_CHOANG_TP21, ...MA_CHOANG_TP20, ...MA_CHOANG_TP19, ...MA_CHOANG_TP18, ...MA_CHOANG_TP17, ...MA_CHOANG_TP16, ...MA_CHOANG_TP15, ...MA_CHOANG_TP14, ...MA_CHOANG_TP13, ...MA_CHOANG_TP12, ...MA_CHOANG_TP11, ...MA_CHOANG_TP10, ...MA_CHOANG_TP9, ...MA_CHOANG_TP8, ...MA_CHOANG_TP7, ...MA_CHOANG_TP6, ...MA_CHOANG_TP5, ...MA_CHOANG_TP4, ...MA_CHOANG_TP3, ...MA_CHOANG_TP2, ...Object.keys(CHOANG), ...MA_SHOP.cloak!]],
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

describe("y phục 135-138", () => {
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
        ];
        const ma = [...(f ? [] : cu), ...TP.MA_OUTFIT_TP30];
        const hinh = ma.map((o: string) => lop(S, { outfit: o }, g, d, a, f));
        expect(new Set(hinh.map((p) => JSON.stringify(p))).size, nhan).toBe(ma.length);
        const ngoi = a === "meditate" || a === "die";
        hinh.slice(-4).forEach((p, i) => {
          for (const [x, y, c] of p)
            if (!ok.has(c) || x === 0 || x === S.W - 1 || y === 0 || (!ngoi && y === S.H - 1))
              expect.fail(`${TP.MA_OUTFIT_TP30[i]} ${nhan}: (${x},${y}) #${c.toString(16)}`);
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
      for (const m of [135, 136, 137, 138]) {
        expect(lo(m, g, "idle", 0), `${m} ${g}`).toBeLessThanOrEqual(3);
        const di = Array.from({ length: 6 }, (_, f) => lo(m, g, "walk", f));
        expect(Math.max(...di), `${m} ${g} đi`).toBeGreaterThanOrEqual(2);
      }
    }
  });

  it.each(CO)("%s: nét riêng: bánh chưng / nhân sâm / quả ớt / kiếm cắm đá", (_i, S) => {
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

        // 135: lạt vàng hai dọc hai ngang chia khối lá xanh thành ô, nút lạt trên đỉnh
        const bc = con(135);
        const lat = cua(bc, "GOLD");
        const laC = cua(bc, "SUB").filter((q) => q[1] >= cao(lat) + 2 && q[1] <= day(lat));
        expect(lat.length, `${nhan}: lat`).toBeGreaterThanOrEqual(hep ? 39 : 46);
        expect(laC.length, `${nhan}: lá`).toBeGreaterThanOrEqual(hep ? 62 : 82);
        const ngang_ = [...new Set(lat.map((q) => q[1]))].filter(
          (y) => hang(lat, y).length >= (hep ? 8 : 11),
        );
        expect(ngang_.length, `${nhan}: lạt ngang`).toBe(2);
        const doc_ = [-2, 2].map((i) => lat.filter((q) => q[0] === x0 + i).length);
        for (const n of doc_) expect(n, `${nhan}: lạt dọc`).toBeGreaterThanOrEqual(10);
        // 136: củ vàng có hai mắt và miệng sẫm, tay rễ rộng hơn thân, hai chân tách nhau, lá màu phụ trên đầu
        const ns = con(136);
        const cu = cua(ns, "GOLD");
        const matS = cua(ns, "GRIP").filter((q) => q[1] > cao(cu) && q[1] < tb(cu) + 1);
        const yM = cao(matS);
        expect(cu.length, `${nhan}: củ`).toBeGreaterThanOrEqual(hep ? 58 : 67);
        expect(hang(matS, yM), `${nhan}: hai mắt`).toHaveLength(2);
        expect(hang(matS, yM + 1), `${nhan}: miệng`).toHaveLength(1);
        expect(hang(cu, yM + 3).length, `${nhan}: tay rễ`).toBeGreaterThan(hang(cu, yM).length + 2);
        const laS = cua(ns, "SUB").filter((q) => q[1] < cao(cu) && q[1] >= cao(cu) - 4);
        expect(laS.length, `${nhan}: lá sâm`).toBeGreaterThanOrEqual(hep ? 23 : 24);
        // 137: thân ớt màu phụ có vệt sáng trắng, mũ cuống nâu, cuống vàng lệch một bên, chót lệch bên kia
        const ot = con(137);
        const bong = cua(ot, "WHITE").filter((q) => q[1] > K.waistC.y + 8);
        const yB = cao(bong);
        const than = cua(ot, "SUB").filter((q) => q[1] >= yB - 1 && q[1] <= yB + 7);
        expect(than.length, `${nhan}: thân ớt`).toBeGreaterThanOrEqual(hep ? 49 : 52);
        expect(bong.length, `${nhan}: bóng ớt`).toBeGreaterThanOrEqual(4);
        // nhìn ngang ở cỡ nhỏ tay áo che cuống
        if (!hep) {
          const cuong = cua(lop(S, { outfit: 137 }, g, d), "GOLD").filter(
            (q) => q[1] >= yB - 5 && q[1] <= yB - (S.W < 48 ? 3 : 4) && Math.abs(q[0] - x0) <= 9,
          );
          const muO = cua(ot, "GRIP").filter((q) => q[1] >= yB - 4 && q[1] < yB);
          expect(cuong.length, `${nhan}: cuống`).toBeGreaterThanOrEqual(1);
          expect(muO.length, `${nhan}: mũ cuống`).toBeGreaterThanOrEqual(6);
          expect(tb(cuong, 0), `${nhan}: cuống lệch`).toBeGreaterThan(x0);
        }
        expect(tb(hang(than, yB + 6), 0), `${nhan}: chót cong`).toBeLessThan(
          tb(hang(than, yB), 0) - 1.5,
        );
        // 138: lưỡi trắng ở giữa giữa cán vàng ngang và tảng đá màu phụ viền sẫm, có vết nứt
        const tk = con(138);
        const [chuoi, luoi] = [
          cua(tk, "GOLD"),
          cua(tk, "WHITE").filter((q) => Math.abs(q[0] - x0) <= 1),
        ];
        const da = cua(tk, "SUB").filter((q) => q[1] >= day(luoi));
        expect(chuoi.length, `${nhan}: chuôi`).toBeGreaterThanOrEqual(hep ? 11 : 15);
        expect(luoi.length, `${nhan}: lưỡi`).toBeGreaterThanOrEqual(15);
        expect(da.length, `${nhan}: đá`).toBeGreaterThanOrEqual(hep ? 23 : 28);
        expect(cao(luoi), `${nhan}: lưỡi dưới cán`).toBeGreaterThan(cao(chuoi) + 2);
        const nut = cua(tk, "GRIP").filter(
          (q) => q[0] === x0 && q[1] > day(luoi) && q[1] < day(da),
        );
        expect(nut.length, `${nhan}: vết nứt`).toBeGreaterThanOrEqual(2);
        for (const h of [-1, 1])
          expect(
            da.some((q) => (q[0] - x0) * h > 2),
            `${nhan}: đá ${h}`,
          ).toBe(true);
      }
  });
});

describe("mũ 94-96", () => {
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
        ...TP.MA_MU_TP30,
      ].map((m) => mu(S, m, d));
      expect(new Set(het.map((p) => JSON.stringify(p))).size, d).toBe(96);
      for (const m of TP.MA_MU_TP30) {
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

  it.each(CO)("%s: nét riêng: ốc sên / sừng bò / mũ nồi", (_i, S) => {
    const cao = (p: Diem[]) => Math.min(...p.map((q) => q[1]));
    for (const d of DRAWN_DIRS) {
      for (const m of TP.MA_MU_TP30) {
        const p = frameLayers(S, { ...(LOOKS as any).nu, mu: m, toc: 3 }, d, "idle", 0).parts as any; // prettier-ignore
        expect(p.hairBack.tu, `${m} ${d}: giấu búi tóc`).toBeGreaterThan(0);
      }
      const T = headTileSize(S);
      const hangX = (p: Diem[], y: number) => p.filter((q) => q[1] === y);
      const rong = (p: Diem[]) => Math.max(...p.map((q) => q[0])) - Math.min(...p.map((q) => q[0]));
      const truoc = !d.startsWith("up");
      // 94: vỏ màu chính có đường xoắn sẫm, thân màu phụ ôm phía dưới, hai cuống mắt chỉ có ở phía mặt
      const oc = mu(S, "94", d);
      const [vo, thanO] = [cua(oc, "MAIN"), cua(oc, "SUB")];
      const xoan = vo.filter(
        (q) => q[2] === dai("MAIN")[3] && Math.abs(q[0] + 0.5 - T.ox) <= 3.5 && q[1] > cao(vo),
      );
      expect(vo.length, `${d}: vỏ`).toBeGreaterThanOrEqual(d === "right" ? 56 : 59);
      expect(xoan.length, `${d}: xoắn`).toBeGreaterThanOrEqual(18);
      expect(tb(thanO), `${d}: thân dưới vỏ`).toBeGreaterThan(tb(vo) + 2);
      const matO = cua(oc, "WHITE").filter((q) => q[1] < tb(thanO));
      if (truoc) expect(matO.length, `${d}: mắt ốc`).toBeGreaterThanOrEqual(d === "right" ? 3 : 6);
      else expect(matO.length, `${d}: sau không có mắt`).toBe(0);
      // 95: vành vàng ngang trán, sừng trắng hai bên cao gần đỉnh; nhìn trước và sau có sống vàng dọc chỏm
      const sb = mu(S, "95", d);
      const [vanhS, sungS] = [cua(sb, "GOLD"), cua(sb, "WHITE")];
      const yV = Math.max(...vanhS.map((q) => q[1]));
      expect(vanhS.filter((q) => q[1] >= yV - 2).length, `${d}: vành`).toBeGreaterThanOrEqual(
        d === "right" ? 31 : 32,
      );
      expect(sungS.length, `${d}: sừng`).toBeGreaterThanOrEqual(d === "right" ? 17 : 38);
      if (d === "right") expect(rong(sungS), "ngang: một sừng").toBeLessThan(7);
      else {
        for (const h of [-1, 1])
          expect(
            sungS.filter((q) => (q[0] + 0.5 - T.ox) * h > S.headR).length,
            `${d}: sừng ${h}`,
          ).toBeGreaterThanOrEqual(8);
        expect(vanhS.filter((q) => q[1] < yV - 3).length, `${d}: sống`).toBeGreaterThanOrEqual(4);
      }
      // 96: chỏm dẹt rộng hơn vành, cuống trên đỉnh, nơ màu phụ có nút vàng lệch một bên
      const nn = mu(S, "96", d);
      const [no, nut] = [cua(nn, "SUB"), cua(nn, "GOLD")];
      expect(hangX(nn, cao(nn)).length, `${d}: cuống`).toBeLessThanOrEqual(4);
      expect(
        rong(nn) - rong(hangX(nn, day(nn))),
        `${d}: chỏm rộng hơn vành`,
      ).toBeGreaterThanOrEqual(3);
      expect(no.length, `${d}: nơ`).toBeGreaterThanOrEqual(d === "right" ? 20 : 19);
      expect(nut.length, `${d}: nút nơ`).toBe(2);
      if (d !== "right")
        expect((tb(no, 0) + 0.5 - T.ox) * (truoc ? 1 : -1), `${d}: nơ lệch`).toBeGreaterThan(1);
    }
  });
});

describe("áo choàng 61-62", () => {
  it.each(CO)(
    "%s: MỌI khung: không chạm mép, chỉ màu quy ước, khác nhau và khác món đợt ba tới hai mươi chín",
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
          ...TP.MA_CHOANG_TP30,
        ].map((m) => lop(S, { choang: m }, g, d, a, f, "cloak"));
        {
          const ds = ch;
          // nằm ngửa chỉ còn thấy cổ áo choàng: hai món cùng kiểu cổ được trùng (màu nhuộm vẫn khác)
          // ngồi thiền nhìn thẳng: vạt chỉ lộ vài điểm nền, hình ở lưng không thấy
          if (a !== "die" && !(a === "meditate" && d === "down"))
            expect(new Set(ds.map((p) => JSON.stringify(p))).size, nhan).toBe(57);
          for (const p of ds.slice(55))
            for (const q of p) if (!ok.has(q[2])) expect.fail(`${nhan} #${q[2].toString(16)}`);
        }
        for (const p of ch.slice(55))
          for (const [x, y] of p)
            if (x === 0 || x === S.W - 1 || y === 0) expect.fail(`choàng ${nhan} (${x},${y})`);
      });
    },
    60000,
  );

  it.each(CO)("%s: mũ liền một khối (kề cạnh) ở mọi hướng, không có hạt rời ngoài vỏ", (_i, S) => {
    for (const d of [...DRAWN_DIRS, "down_right", "up_right"])
      for (const m of TP.MA_MU_TP30) {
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
      for (const m of TP.MA_MU_TP30) {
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
    "%s: góc chéo: mỏ mép mũ không hàng nào thò ra so với nhìn thẳng, sừng và nơ dời theo góc",
    (_i, S) => {
      const o = (m: string, d: string) => diem(muTile(S, d, m).paint());
      for (const m of ["94", "95", "96"])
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
      // ốc sên: nhìn chéo trước còn mắt ở cả hai bên vỏ
      const matO = cua(o("94", "down_right"), "WHITE").map((q) => q[0] + 0.5 - headTileSize(S).ox);
      for (const h of [-1, 1])
        expect(
          matO.some((x) => x * h > 2),
          `mắt ốc ${h}`,
        ).toBe(true);
      // sừng: mọi hướng thẳng và chéo đều còn ruột trắng ở cả hai bên, không chỉ còn vệt viền
      const ruot = (d: string, h: number) =>
        cua(o("95", d), "WHITE").filter(
          (q) => q[2] !== dai("WHITE")[3] && (q[0] + 0.5 - headTileSize(S).ox) * h > S.headR * 0.6,
        ).length;
      for (const d of ["down", "up", "down_right", "up_right"])
        for (const h of [-1, 1])
          expect(ruot(d, h), `${d} ruột sừng ${h}`).toBeGreaterThanOrEqual(4);
      // mũ nồi: viền đỉnh chỏm liền, nơ không đè lên
      for (const d of [...DRAWN_DIRS, "down_right", "up_right"]) {
        const p = o("96", d);
        for (const x of new Set(p.map((q) => q[0]))) {
          const tren = p.filter((q) => q[0] === x).sort((a, b) => a[1] - b[1])[0]!;
          expect(
            ["MAIN", "SUB", "WHITE", "GOLD", "GRIP"].some((r) => dai(r)[3] === tren[2]),
            `96 ${d} cột ${x}: viền trên`,
          ).toBe(true);
        }
      }
      // đường xoắn, nơ không đè lên viền: điểm ngoài cùng mỗi hàng luôn là sắc viền
      const vien = new Set(["MAIN", "SUB", "WHITE", "GOLD", "GRIP"].map((r) => dai(r)[3]));
      for (const m of ["94", "96"])
        for (const d of [...DRAWN_DIRS, "down_right", "up_right"]) {
          const p = o(m, d);
          for (const y of new Set(p.map((q) => q[1]))) {
            const h = p.filter((q) => q[1] === y).sort((a, b) => a[0] - b[0]);
            for (const q of [h[0]!, h.at(-1)!])
              expect(vien.has(q[2]), `${m} ${d} (${q[0]},${y}) có viền`).toBe(true);
          }
        }
      const no = (d: string) => tb(cua(o("96", d), "SUB"), 0);
      expect(no("down_right")).toBeLessThan(no("down") - 0.4);
      expect(no("up_right")).toBeGreaterThan(no("up") + 0.4);
    },
  );

  it.each(CO)("%s: nét riêng: đôi cánh / cổng trời", (_i, S) => {
    for (const g of GIOI) {
      const J = skeleton(S, g, "up", "idle", 0) as any;
      const ch = (m: number) => lop(S, { choang: m }, g, "up", "idle", 0, "cloak").filter((q) => q[1] > J.shC.y + 6); // prettier-ignore
      const cao = (p: Diem[]) => Math.min(...p.map((q) => q[1]));
      const hang = (p: Diem[], y: number) =>
        p.filter((q) => q[1] === y).sort((a, b) => a[0] - b[0]);
      // 61: hai cánh trắng đối xứng, rời nhau ở chót dưới, có gân lông xám, khoá vàng ở giữa
      const vd = ch(61);
      const [canh, khoa] = [cua(vd, "WHITE"), cua(vd, "GOLD")];
      const tamX = tb(khoa, 0);
      const ben = (h: number) => canh.filter((q) => (q[0] - tamX) * h > 0);
      expect(ben(-1).length, `${g} cánh trái`).toBeGreaterThanOrEqual(60);
      expect(ben(1).length, `${g} cánh phải`).toBeGreaterThanOrEqual(61);
      expect(khoa.length, `${g} khoá`).toBe(6);
      expect(
        canh.filter((q) => q[2] === dai("WHITE")[2]).length,
        `${g} gân lông`,
      ).toBeGreaterThanOrEqual(28);
      const yD = day(canh) - 2;
      expect(
        Math.min(...hang(ben(1), yD).map((q) => q[0])) -
          Math.max(...hang(ben(-1), yD).map((q) => q[0])),
        `${g} chót tách`,
      ).toBeGreaterThan(4);
      expect(rongX(hang(canh, cao(canh) + 3)), `${g} cánh xoè`).toBeGreaterThanOrEqual(14);
      // 62: hai tầng mái vàng, mái dưới rộng hơn, cửa tối giữa hai cột màu phụ, mây trắng dưới chân
      const tm = ch(62);
      const [maiV, cot, cuaT, may] = [
        cua(tm, "GOLD"),
        cua(tm, "SUB"),
        cua(tm, "GRIP"),
        cua(tm, "WHITE"),
      ];
      expect(maiV.length, `${g} mái`).toBeGreaterThanOrEqual(55);
      expect(cot.length, `${g} cột`).toBeGreaterThanOrEqual(34);
      expect(cuaT.length, `${g} cửa`).toBeGreaterThanOrEqual(24);
      expect(may.length, `${g} mây`).toBeGreaterThanOrEqual(38);
      const tang = (tu: number, den: number) =>
        Math.max(
          ...Array.from({ length: den - tu }, (_, i) => rongX(hang(maiV, cao(maiV) + tu + i))),
        );
      expect(tang(4, 7), `${g} mái dưới rộng hơn`).toBeGreaterThan(tang(0, 3) + 3);
      expect(tb(cuaT), `${g} cửa dưới mái`).toBeGreaterThan(day(maiV) + 1);
      for (const h of [-1, 1])
        expect(
          hang(cot, Math.round(tb(cuaT))).some((q) => (q[0] - tb(cuaT, 0)) * h > 2),
          `${g} cột ${h}`,
        ).toBe(true);
      expect(tb(may), `${g} mây dưới cửa`).toBeGreaterThan(tb(cuaT) + 1);
      expect(rongX(hang(may, day(may) - 1)), `${g} mây rộng`).toBeGreaterThan(
        rongX(hang(cot, Math.round(tb(cuaT)))),
      );
    }
  });
});

describe("thẻ duyệt và tệp sinh", () => {
  it("tờ lớp và thẻ đã commit đúng bằng đầu ra của mã; gói game chưa có tệp nào của lô", () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "trang-phuc-30-"));
    try {
      writeTrangPhuc30(path.join(dir, "lop"));
      for (const S of SZ) {
        const [a, b] = [path.join(dir, "lop", S.id), repo(`docs/art/ngoai-hinh/trang-phuc-30/${S.id}`)]; // prettier-ignore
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
      writeTrangPhuc30TuLam(dir);
      const doc = (d: string) =>
        JSON.parse(fs.readFileSync(path.join(d, "manifest.json"), "utf-8"));
      const [moi, cu] = [doc(dir), doc(repo("docs/art/tu-lam"))];
      const the = theTrangPhuc30() as any[];
      expect(the.map((t) => t.ma)).toEqual([
        "YP-135", "YP-136", "YP-137", "YP-138", "MU-94", "MU-95", "MU-96", "AC-61", "AC-62",
      ]); // prettier-ignore
      for (const t of the) {
        expect(cu.ma[t.ma]).toEqual(moi.ma[t.ma]);
        expect(t.chu_thich.length, t.ma).toBeLessThanOrEqual(200);
        expect(t.chu_thich).not.toContain("undefined");
        expect(
          fs
            .readFileSync(repo(`docs/art/tu-lam/${t.ma}/T.png`))
            .equals(fs.readFileSync(path.join(dir, t.ma, "T.png"))),
          `${t.ma} lệch: chạy node client/scripts/avatar/the-trang-phuc-30.mjs`,
        ).toBe(true);
      }
    } finally {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  }, 60000);
});
