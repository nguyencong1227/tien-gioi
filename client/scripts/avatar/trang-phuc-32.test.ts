// Trang phục đợt ba mươi hai (QUYET_DINH_M3 mục 100.4, #2831): y phục 143-146, mũ 100-102, áo choàng 65-66.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { COSMETICS } from "../../../shared/src/cosmetics";
import { CHOANG } from "./ao-choang.mjs";
import { frameLayers, LOOKS, OUTFIT_BAC } from "./compose.mjs";
import { MA_OUTFIT_KD } from "./do-khoi-dau.mjs";
import { DRAWN_DIRS, SHEET_ANIMS, writeTrangPhuc32 } from "./gen-avatar.mjs";
import { headTileSize, MARKER, RAMP } from "./layers.mjs";
import { MA_MAT, matTile } from "./mat.mjs";
import { MA_MU, muTile } from "./mu.mjs";
import { SIZES, skeleton } from "./rig.mjs";
import { MA_SHOP } from "./shop.mjs";
import { theTrangPhuc32, writeTrangPhuc32TuLam } from "./the-trang-phuc-32.mjs";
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
import * as TP from "./trang-phuc-32.mjs";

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
  ["outfit", TP.OUTFITS_TP32, TP.OUTFITS_TP32_MAU, [143, 144, 145, 146], [...MA_OUTFIT_TP31, ...MA_OUTFIT_TP30, ...MA_OUTFIT_TP29, ...MA_OUTFIT_TP28, ...MA_OUTFIT_TP27, ...MA_OUTFIT_TP26, ...MA_OUTFIT_TP25, ...MA_OUTFIT_TP24, ...MA_OUTFIT_TP23, ...MA_OUTFIT_TP22, ...MA_OUTFIT_TP21, ...MA_OUTFIT_TP20, ...MA_OUTFIT_TP19, ...MA_OUTFIT_TP18, ...MA_OUTFIT_TP17, ...MA_OUTFIT_TP16, ...MA_OUTFIT_TP15, ...MA_OUTFIT_TP14, ...MA_OUTFIT_TP13, ...MA_OUTFIT_TP12, ...MA_OUTFIT_TP11, ...MA_OUTFIT_TP10, ...MA_OUTFIT_TP9, ...MA_OUTFIT_TP8, ...MA_OUTFIT_TP7, ...MA_OUTFIT_TP6, ...MA_OUTFIT_TP5, ...MA_OUTFIT_TP4, ...MA_OUTFIT_TP3, ...MA_OUTFIT_TP2, ...MA_OUTFIT_KD, ...MA_SHOP.outfit!]],
  ["hat", TP.MU_TP32, TP.MU_TP32_MAU, [100, 101, 102], [...MA_MU_TP31, ...MA_MU_TP30, ...MA_MU_TP29, ...MA_MU_TP28, ...MA_MU_TP27, ...MA_MU_TP26, ...MA_MU_TP25, ...MA_MU_TP24, ...MA_MU_TP23, ...MA_MU_TP22, ...MA_MU_TP21, ...MA_MU_TP20, ...MA_MU_TP19, ...MA_MU_TP18, ...MA_MU_TP17, ...MA_MU_TP16, ...MA_MU_TP15, ...MA_MU_TP14, ...MA_MU_TP13, ...MA_MU_TP12, ...MA_MU_TP11, ...MA_MU_TP10, ...MA_MU_TP9, ...MA_MU_TP8, ...MA_MU_TP7, ...MA_MU_TP6, ...MA_MU_TP5, ...MA_MU_TP4, ...MA_MU, ...MA_MU_TP2, ...MA_MU_TP3]],
  ["cloak", TP.CHOANG_TP32, TP.CHOANG_TP32_MAU, [65, 66], [...MA_CHOANG_TP31, ...MA_CHOANG_TP30, ...MA_CHOANG_TP29, ...MA_CHOANG_TP28, ...MA_CHOANG_TP27, ...MA_CHOANG_TP26, ...MA_CHOANG_TP25, ...MA_CHOANG_TP24, ...MA_CHOANG_TP23, ...MA_CHOANG_TP22, ...MA_CHOANG_TP21, ...MA_CHOANG_TP20, ...MA_CHOANG_TP19, ...MA_CHOANG_TP18, ...MA_CHOANG_TP17, ...MA_CHOANG_TP16, ...MA_CHOANG_TP15, ...MA_CHOANG_TP14, ...MA_CHOANG_TP13, ...MA_CHOANG_TP12, ...MA_CHOANG_TP11, ...MA_CHOANG_TP10, ...MA_CHOANG_TP9, ...MA_CHOANG_TP8, ...MA_CHOANG_TP7, ...MA_CHOANG_TP6, ...MA_CHOANG_TP5, ...MA_CHOANG_TP4, ...MA_CHOANG_TP3, ...MA_CHOANG_TP2, ...Object.keys(CHOANG), ...MA_SHOP.cloak!]],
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

describe("y phục 143-146", () => {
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
        ];
        const ma = [...(f ? [] : cu), ...TP.MA_OUTFIT_TP32];
        const hinh = ma.map((o: string) => lop(S, { outfit: o }, g, d, a, f));
        expect(new Set(hinh.map((p) => JSON.stringify(p))).size, nhan).toBe(ma.length);
        const ngoi = a === "meditate" || a === "die";
        hinh.slice(-4).forEach((p, i) => {
          for (const [x, y, c] of p)
            if (!ok.has(c) || x === 0 || x === S.W - 1 || y === 0 || (!ngoi && y === S.H - 1))
              expect.fail(`${TP.MA_OUTFIT_TP32[i]} ${nhan}: (${x},${y}) #${c.toString(16)}`);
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
      for (const m of [143, 144, 145, 146]) {
        expect(lo(m, g, "idle", 0), `${m} ${g}`).toBeLessThanOrEqual(3);
        const di = Array.from({ length: 6 }, (_, f) => lo(m, g, "walk", f));
        expect(Math.max(...di), `${m} ${g} đi`).toBeGreaterThanOrEqual(2);
      }
    }
  });

  it.each(CO)("%s: nét riêng: củ cải / tôm hùm / mèo chiêu tài / trống trận", (_i, S) => {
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

        // 143: củ trắng thuôn dần xuống mũi nhọn, có vân, chùm lá màu phụ ở trên
        const cc = con(143);
        const cu_ = cua(cc, "WHITE").filter((q) => q[1] > S.ground - 16);
        const la = cua(cc, "SUB").filter((q) => q[1] < cao(cu_) && q[1] >= cao(cu_) - 4);
        expect(cu_.length, `${nhan}: củ`).toBeGreaterThanOrEqual(43);
        expect(la.length, `${nhan}: lá củ cải`).toBeGreaterThanOrEqual(18);
        expect(
          cu_.filter((q) => q[2] === dai("WHITE")[2]).length,
          `${nhan}: vân củ`,
        ).toBeGreaterThanOrEqual(4);
        expect(hang(cu_, day(cu_)).length, `${nhan}: mũi nhọn`).toBe(1);
        expect(hang(cu_, cao(cu_) + 2).length, `${nhan}: vai củ`).toBeGreaterThanOrEqual(6);
        // 144: hai càng ở hai bên phía trên, hai mắt sẫm ngang nhau, mình có ít nhất hai đốt sẫm
        const th = con(144).filter((q) => q[1] > S.ground - 17);
        const tom = cua(th, "SUB");
        const matT = cua(th, "GRIP");
        expect(tom.length, `${nhan}: tôm`).toBeGreaterThanOrEqual(hep ? 87 : 91);
        expect(matT.length, `${nhan}: mắt tôm`).toBe(2);
        expect(matT[0]![1], `${nhan}: mắt tôm ngang`).toBe(matT[1]![1]);
        const xT = tb(matT, 0);
        for (const h of hep ? [] : [-1, 1])
          expect(
            tom.filter((q) => (q[0] - xT) * h >= 3 && Math.abs(q[1] - matT[0]![1]) <= 2).length,
            `${nhan}: càng ${h}`,
          ).toBeGreaterThanOrEqual(3);
        const dot = [...new Set(tom.map((q) => q[1]))].filter(
          (y) =>
            hang(tom, y).filter((q) => q[2] === dai("SUB")[2] && Math.abs(q[0] - xT) <= 2)
              .length === 5,
        );
        expect(dot, `${nhan}: đốt`).toHaveLength(2);
        // 145: mặt mèo hai mắt + mũi sẫm, vòng cổ màu phụ, chuông vàng dưới mặt, chân giơ cao một bên
        const meo = con(145).filter((q) => q[1] > S.ground - 17);
        const [longM, matM, chuong] = [cua(meo, "WHITE"), cua(meo, "GRIP"), cua(meo, "GOLD")];
        expect(longM.length, `${nhan}: lông mèo`).toBeGreaterThanOrEqual(hep ? 81 : 97);
        expect(matM.length, `${nhan}: mắt mũi`).toBe(3);
        expect(matM.filter((q) => q[1] === cao(matM)).length, `${nhan}: hai mắt mèo`).toBe(2);
        expect(chuong.length, `${nhan}: chuông`).toBe(4);
        expect(cao(chuong), `${nhan}: chuông dưới mặt`).toBeGreaterThan(day(matM));
        expect(
          hang(cua(meo, "SUB"), cao(chuong)).length,
          `${nhan}: vòng cổ`,
        ).toBeGreaterThanOrEqual(6);
        const giua = matM.find((q) => q[1] === day(matM))![0];
        const chan = (h: number) =>
          longM.filter((q) => q[1] < cao(matM) && (q[0] - giua) * h >= 4).length;
        expect(chan(1), `${nhan}: chân vẫy`).toBeGreaterThanOrEqual(hep ? 1 : 6);
        if (!hep) expect(chan(1), `${nhan}: chân vẫy một bên`).toBeGreaterThan(chan(-1) + 3);
        // 146: mặt trống trắng trên cùng, tang màu phụ kẹp giữa hai hàng đinh vàng, dùi sẫm phía trên mặt
        const tr = con(146).filter((q) => q[1] > S.ground - 17);
        const [matTr, dinh] = [cua(tr, "WHITE"), cua(tr, "GOLD")];
        const hangDinh = [...new Set(dinh.map((q) => q[1]))].sort((a, b) => a - b);
        expect(matTr.length, `${nhan}: mặt trống`).toBeGreaterThanOrEqual(hep ? 16 : 20);
        expect(hangDinh, `${nhan}: hai hàng đinh`).toHaveLength(2);
        expect(day(matTr), `${nhan}: mặt trên đinh`).toBeLessThan(hangDinh[0]!);
        expect(
          cua(tr, "SUB").filter((q) => q[1] > hangDinh[0]! && q[1] < hangDinh[1]!).length,
          `${nhan}: tang trống`,
        ).toBeGreaterThanOrEqual(hep ? 38 : 48);
        expect(
          cua(tr, "GRIP").filter((q) => q[1] < cao(matTr)).length,
          `${nhan}: dùi trống`,
        ).toBeGreaterThanOrEqual(3);
      }
  });
});

describe("mũ 100-102", () => {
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
        ...TP.MA_MU_TP32,
      ].map((m) => mu(S, m, d));
      expect(new Set(het.map((p) => JSON.stringify(p))).size, d).toBe(102);
      for (const m of TP.MA_MU_TP32) {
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

  it.each(CO)("%s: nét riêng: mũ lưỡi trai / chuông / quả táo", (_i, S) => {
    const cao = (p: Diem[]) => Math.min(...p.map((q) => q[1]));
    for (const d of DRAWN_DIRS) {
      for (const m of TP.MA_MU_TP32) {
        const p = frameLayers(S, { ...(LOOKS as any).nu, mu: m, toc: 3 }, d, "idle", 0).parts as any; // prettier-ignore
        expect(p.hairBack.tu, `${m} ${d}: giấu búi tóc`).toBeGreaterThan(0);
      }
      const T = headTileSize(S);
      const hangX = (p: Diem[], y: number) => p.filter((q) => q[1] === y);
      const rong = (p: Diem[]) => Math.max(...p.map((q) => q[0])) - Math.min(...p.map((q) => q[0]));
      const truoc = !d.startsWith("up");
      // 100: chỏm chia múi, nút đỉnh màu phụ; nhìn trước có huy hiệu vàng và lưỡi trai, nhìn ngang lưỡi chìa về phía mặt
      const lt = mu(S, "100", d);
      const [chom, luoi, huy] = ["MAIN", "SUB", "GOLD"].map((r) => cua(lt, r));
      expect(chom!.length, `${d}: chỏm`).toBeGreaterThanOrEqual(d === "right" ? 54 : 52);
      const trongC = chom!.filter(
        (q) =>
          q[1] > cao(chom!) + 1 && q[1] < day(chom!) && Math.abs(q[0] + 0.5 - T.ox) < S.headR * 0.8,
      );
      expect(
        trongC.filter((q) => q[2] === dai("MAIN")[3]).length,
        `${d}: múi`,
      ).toBeGreaterThanOrEqual(d === "right" ? 10 : 12);
      expect(
        luoi!.filter((q) => q[1] <= cao(lt) + 1).length,
        `${d}: nút đỉnh`,
      ).toBeGreaterThanOrEqual(d === "right" ? 6 : 8);
      expect(huy!.length, `${d}: huy hiệu`).toBeGreaterThanOrEqual(d === "right" ? 8 : 1);
      const sang = luoi!.filter((q) => q[2] !== dai("SUB")[3]);
      expect(
        sang.filter((q) => q[1] <= cao(lt) + 1).length,
        `${d}: nút đỉnh lộ màu`,
      ).toBeGreaterThanOrEqual(2);
      const vanh = luoi!.filter((q) => q[1] >= day(chom!) - 1);
      if (!truoc) expect(huy!.length, `${d}: sau lưng chỉ có khoá`).toBe(1);
      if (truoc) {
        expect(vanh.length, `${d}: lưỡi trai`).toBeGreaterThanOrEqual(d === "right" ? 24 : 26);
        expect(tb(vanh), `${d}: lưỡi dưới huy hiệu`).toBeGreaterThan(day(huy!));
      }
      if (d === "right")
        expect(
          Math.max(...vanh.map((q) => q[0])) - Math.max(...chom!.map((q) => q[0])),
          "lưỡi chìa trước",
        ).toBeGreaterThanOrEqual(2);
      if (d === "right" && S.headR < 7)
        expect(Math.max(...sang.map((q) => q[0])), "chót lưỡi lộ màu").toBe(
          Math.max(...vanh.map((q) => q[0])) - 1,
        );
      if (d === "right")
        expect(Math.min(...vanh.map((q) => q[0])), "sau gáy không có lưỡi").toBeGreaterThan(
          T.ox - S.headR * 0.6,
        );
      // 101: quai màu phụ trên cùng, vai có một đai ngang sẫm hơn một bậc, miệng loe sáng rộng nhất, núm gõ to giữa thân
      const ch = mu(S, "101", d);
      const [than, phu] = [cua(ch, "MAIN"), cua(ch, "SUB")];
      expect(than.length, `${d}: thân chuông`).toBeGreaterThanOrEqual(d === "right" ? 75 : 76);
      const quai = phu.filter((q) => q[1] < cao(than) + 1);
      expect(quai.length, `${d}: quai`).toBeGreaterThanOrEqual(d === "right" ? 15 : 8);
      expect(cao(quai), `${d}: quai trên cùng`).toBe(cao(ch));
      const num = phu.filter((q) => q[1] > cao(than) + 1);
      expect(num.length, `${d}: núm gõ`).toBe(8);
      expect(cua(ch, "WHITE").length, `${d}: vệt sáng`).toBe(2);
      const dai_ = [...new Set(than.map((q) => q[1]))].filter((y) => {
        const h = hangX(than, y).filter((q) => Math.abs(q[0] + 0.5 - T.ox) < S.headR * 0.4);
        return h.length >= 4 && h.every((q) => q[2] === dai("MAIN")[2]);
      });
      expect(dai_.length, `${d}: đai ngang`).toBeGreaterThanOrEqual(1);
      expect(Math.max(...dai_), `${d}: đai trên núm`).toBeLessThan(cao(num));
      const sangM = than.filter((q) => q[1] >= day(than) - 2 && q[2] === dai("MAIN")[0]);
      expect(sangM.length, `${d}: miệng sáng`).toBeGreaterThanOrEqual(d === "right" ? 13 : 12);
      expect(rong(hangX(than, day(than))), `${d}: miệng loe`).toBeGreaterThan(
        rong(hangX(than, cao(than) + 3)),
      );
      // 102: quả tròn phình giữa, cuống sẫm trên cùng, lá màu phụ có viền ở một bên cuống, vệt sáng bên kia
      const tao = mu(S, "102", d);
      const [qua_, la_, cuong] = ["MAIN", "SUB", "GRIP"].map((r) => cua(tao, r));
      expect(qua_!.length, `${d}: quả`).toBeGreaterThanOrEqual(d === "right" ? 99 : 97);
      expect(la_!.length, `${d}: lá táo`).toBeGreaterThanOrEqual(16);
      expect(cuong!.length, `${d}: cuống`).toBeGreaterThanOrEqual(d === "right" ? 3 : 5);
      expect(la_!.filter((q) => q[2] !== dai("SUB")[3]).length, `${d}: ruột lá`).toBe(6);
      expect((tb(la_!, 0) - tb(cuong!, 0)) * (truoc ? 1 : -1), `${d}: lá một bên`).toBeGreaterThan(
        1,
      );
      const dinhLa = la_!.filter((q) => q[1] === cao(la_!));
      expect(
        (tb(dinhLa, 0) - tb(la_!, 0)) * (truoc ? 1 : -1),
        `${d}: chót lá hướng ra ngoài`,
      ).toBeGreaterThan(0.2);
      expect(
        (tb(cua(tao, "WHITE"), 0) + 0.5 - T.ox) * (truoc ? -1 : 1),
        `${d}: vệt sáng`,
      ).toBeGreaterThan(1);
      const giuaQ = Math.round(tb(qua_!));
      expect(rong(hangX(qua_!, giuaQ)), `${d}: quả phình`).toBeGreaterThan(
        rong(hangX(qua_!, day(qua_!))),
      );
      expect(rong(hangX(qua_!, giuaQ)), `${d}: quả rộng`).toBeGreaterThan(S.headR * 2);
    }
  });
});

describe("áo choàng 65-66", () => {
  it.each(CO)(
    "%s: MỌI khung: không chạm mép, chỉ màu quy ước, khác nhau và khác món đợt ba tới ba mươi mốt",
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
          ...TP.MA_CHOANG_TP32,
        ].map((m) => lop(S, { choang: m }, g, d, a, f, "cloak"));
        {
          const ds = ch;
          // nằm ngửa chỉ còn thấy cổ áo choàng: hai món cùng kiểu cổ được trùng (màu nhuộm vẫn khác)
          // ngồi thiền nhìn thẳng: vạt chỉ lộ vài điểm nền, hình ở lưng không thấy
          if (a !== "die" && !(a === "meditate" && d === "down"))
            expect(new Set(ds.map((p) => JSON.stringify(p))).size, nhan).toBe(61);
          for (const p of ds.slice(59))
            for (const q of p) if (!ok.has(q[2])) expect.fail(`${nhan} #${q[2].toString(16)}`);
        }
        for (const p of ch.slice(59))
          for (const [x, y] of p)
            if (x === 0 || x === S.W - 1 || y === 0) expect.fail(`choàng ${nhan} (${x},${y})`);
      });
    },
    60000,
  );

  it.each(CO)("%s: mũ liền một khối (kề cạnh) ở mọi hướng, không có hạt rời ngoài vỏ", (_i, S) => {
    for (const d of [...DRAWN_DIRS, "down_right", "up_right"])
      for (const m of TP.MA_MU_TP32) {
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
      for (const m of TP.MA_MU_TP32) {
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
    "%s: góc chéo: mỏ mép mũ không hàng nào thò ra so với nhìn thẳng, huy hiệu và núm gõ dời theo góc",
    (_i, S) => {
      const o = (m: string, d: string) => diem(muTile(S, d, m).paint());
      for (const m of ["100", "101", "102"])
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
      // huy hiệu, núm gõ, lá không đè lên viền: điểm ngoài cùng mỗi hàng luôn là sắc viền
      const vien = new Set(["MAIN", "SUB", "WHITE", "GOLD", "GRIP"].map((r) => dai(r)[3]));
      for (const m of ["100", "101", "102"])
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
      const lech = (m: string, d: string, r: string) =>
        tb(
          cua(o(m, d), r).filter((q) => q[1] > headTileSize(S).oy - S.headR * 1.7),
          0,
        );
      expect(lech("100", "down_right", "GOLD"), "huy hiệu").toBeGreaterThan(
        lech("100", "down", "GOLD") + 1,
      );
      expect(lech("100", "up_right", "GOLD"), "khoá sau").toBeLessThan(
        lech("100", "up", "GOLD") - 0.5,
      );
      expect(lech("101", "down_right", "SUB"), "núm").toBeGreaterThan(
        lech("101", "down", "SUB") + 0.5,
      );
      expect(lech("101", "up_right", "SUB"), "núm").toBeLessThan(lech("101", "up", "SUB") - 0.5);
      expect(lech("102", "down_right", "WHITE"), "vệt sáng táo").toBeGreaterThan(
        lech("102", "down", "WHITE") + 0.5,
      );
      expect(lech("102", "up_right", "WHITE"), "vệt sáng táo").toBeLessThan(
        lech("102", "up", "WHITE") - 0.5,
      );
      for (const d of ["down_right", "up_right"])
        expect(cua(o("102", d), "SUB").length, `${d} lá`).toBeGreaterThanOrEqual(12);
    },
  );

  it.each(CO)("%s: nét riêng: đầu gấu / chong chóng", (_i, S) => {
    for (const g of GIOI) {
      const J = skeleton(S, g, "up", "idle", 0) as any;
      const ch = (m: number) => lop(S, { choang: m }, g, "up", "idle", 0, "cloak").filter((q) => q[1] > J.shC.y + 6); // prettier-ignore
      const cao = (p: Diem[]) => Math.min(...p.map((q) => q[1]));
      const hang = (p: Diem[], y: number) =>
        p.filter((q) => q[1] === y).sort((a, b) => a[0] - b[0]);
      // 65: mặt màu phụ, hai tai tròn hở nhau ở đỉnh, hai mắt sẫm có đốm trắng, mõm trắng có mũi sẫm
      const gau = ch(65);
      const [mat, mom, sam] = [cua(gau, "SUB"), cua(gau, "WHITE"), cua(gau, "GRIP")];
      expect(mat.length, `${g} mặt gấu`).toBeGreaterThanOrEqual(125);
      expect(mom.length, `${g} mõm`).toBeGreaterThanOrEqual(22);
      const xG = tb(
        mom.filter((q) => q[1] > tb(mom)),
        0,
      );
      const mui = sam.filter((q) => Math.abs(q[0] - xG) < 2);
      expect(mui.length, `${g} mũi gấu`).toBeGreaterThanOrEqual(6);
      for (const h of [-1, 1]) {
        expect(
          sam.filter((q) => (q[0] - xG) * h > 2 && q[1] < cao(mui)).length,
          `${g} mắt ${h}`,
        ).toBeGreaterThanOrEqual(3);
        expect(
          mom.some((q) => (q[0] - xG) * h > 2 && q[1] < cao(mui) - 1),
          `${g} đốm mắt ${h}`,
        ).toBe(true);
        expect(
          mat.filter((q) => q[1] < cao(mat) + 3 && (q[0] - xG) * h > 3).length,
          `${g} tai ${h}`,
        ).toBeGreaterThanOrEqual(7);
      }
      const doan = (p: Diem[], y: number) =>
        hang(p, y).filter((q, i, a) => !i || q[0] - a[i - 1]![0] > 1).length;
      expect(doan(mat, cao(mat) + 1), `${g} hai tai rời`).toBe(2);
      // 66: bốn cánh xen hai màu theo hai đường chéo quanh trục trắng
      const cc = ch(66);
      const [vang, hong, truc] = [cua(cc, "GOLD"), cua(cc, "SUB"), cua(cc, "WHITE")];
      expect(truc.length, `${g} trục`).toBe(4);
      const [xT, yT] = [tb(truc, 0), tb(truc)];
      const goc = (p: Diem[], h: number, v: number) =>
        p.filter((q) => (q[0] - xT) * h > 0 && (q[1] - yT) * v > 0).length;
      for (const h of [-1, 1]) {
        expect(goc(vang, h, -h), `${g} cánh vàng ${h}`).toBeGreaterThanOrEqual(24);
        expect(goc(hong, h, h), `${g} cánh hồng ${h}`).toBeGreaterThanOrEqual(22);
        expect(goc(vang, h, h), `${g} vàng lạc ${h}`).toBeLessThanOrEqual(1);
        expect(goc(hong, h, -h), `${g} hồng lạc ${h}`).toBeLessThanOrEqual(1);
      }
    }
  });
});

describe("thẻ duyệt và tệp sinh", () => {
  it("tờ lớp và thẻ đã commit đúng bằng đầu ra của mã; gói game chưa có tệp nào của lô", () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "trang-phuc-32-"));
    try {
      writeTrangPhuc32(path.join(dir, "lop"));
      for (const S of SZ) {
        const [a, b] = [path.join(dir, "lop", S.id), repo(`docs/art/ngoai-hinh/trang-phuc-32/${S.id}`)]; // prettier-ignore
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
      writeTrangPhuc32TuLam(dir);
      const doc = (d: string) =>
        JSON.parse(fs.readFileSync(path.join(d, "manifest.json"), "utf-8"));
      const [moi, cu] = [doc(dir), doc(repo("docs/art/tu-lam"))];
      const the = theTrangPhuc32() as any[];
      expect(the.map((t) => t.ma)).toEqual([
        "YP-143", "YP-144", "YP-145", "YP-146", "MU-100", "MU-101", "MU-102", "AC-65", "AC-66",
      ]); // prettier-ignore
      for (const t of the) {
        expect(cu.ma[t.ma]).toEqual(moi.ma[t.ma]);
        expect(t.chu_thich.length, t.ma).toBeLessThanOrEqual(200);
        expect(t.chu_thich).not.toContain("undefined");
        expect(
          fs
            .readFileSync(repo(`docs/art/tu-lam/${t.ma}/T.png`))
            .equals(fs.readFileSync(path.join(dir, t.ma, "T.png"))),
          `${t.ma} lệch: chạy node client/scripts/avatar/the-trang-phuc-32.mjs`,
        ).toBe(true);
      }
    } finally {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  }, 60000);
});
