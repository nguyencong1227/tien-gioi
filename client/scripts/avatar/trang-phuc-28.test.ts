// Trang phục đợt hai mươi tám (QUYET_DINH_M3 mục 100.4, #2831): y phục 127-130, mũ 88-90, áo choàng 57-58.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { COSMETICS } from "../../../shared/src/cosmetics";
import { CHOANG } from "./ao-choang.mjs";
import { frameLayers, LOOKS, OUTFIT_BAC } from "./compose.mjs";
import { MA_OUTFIT_KD } from "./do-khoi-dau.mjs";
import { DRAWN_DIRS, SHEET_ANIMS, writeTrangPhuc28 } from "./gen-avatar.mjs";
import { headTileSize, MARKER, RAMP } from "./layers.mjs";
import { MA_MAT, matTile } from "./mat.mjs";
import { MA_MU, muTile } from "./mu.mjs";
import { SIZES, skeleton } from "./rig.mjs";
import { MA_SHOP } from "./shop.mjs";
import { theTrangPhuc28, writeTrangPhuc28TuLam } from "./the-trang-phuc-28.mjs";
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
import * as TP from "./trang-phuc-28.mjs";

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
  ["outfit", TP.OUTFITS_TP28, TP.OUTFITS_TP28_MAU, [127, 128, 129, 130], [...MA_OUTFIT_TP27, ...MA_OUTFIT_TP26, ...MA_OUTFIT_TP25, ...MA_OUTFIT_TP24, ...MA_OUTFIT_TP23, ...MA_OUTFIT_TP22, ...MA_OUTFIT_TP21, ...MA_OUTFIT_TP20, ...MA_OUTFIT_TP19, ...MA_OUTFIT_TP18, ...MA_OUTFIT_TP17, ...MA_OUTFIT_TP16, ...MA_OUTFIT_TP15, ...MA_OUTFIT_TP14, ...MA_OUTFIT_TP13, ...MA_OUTFIT_TP12, ...MA_OUTFIT_TP11, ...MA_OUTFIT_TP10, ...MA_OUTFIT_TP9, ...MA_OUTFIT_TP8, ...MA_OUTFIT_TP7, ...MA_OUTFIT_TP6, ...MA_OUTFIT_TP5, ...MA_OUTFIT_TP4, ...MA_OUTFIT_TP3, ...MA_OUTFIT_TP2, ...MA_OUTFIT_KD, ...MA_SHOP.outfit!]],
  ["hat", TP.MU_TP28, TP.MU_TP28_MAU, [88, 89, 90], [...MA_MU_TP27, ...MA_MU_TP26, ...MA_MU_TP25, ...MA_MU_TP24, ...MA_MU_TP23, ...MA_MU_TP22, ...MA_MU_TP21, ...MA_MU_TP20, ...MA_MU_TP19, ...MA_MU_TP18, ...MA_MU_TP17, ...MA_MU_TP16, ...MA_MU_TP15, ...MA_MU_TP14, ...MA_MU_TP13, ...MA_MU_TP12, ...MA_MU_TP11, ...MA_MU_TP10, ...MA_MU_TP9, ...MA_MU_TP8, ...MA_MU_TP7, ...MA_MU_TP6, ...MA_MU_TP5, ...MA_MU_TP4, ...MA_MU, ...MA_MU_TP2, ...MA_MU_TP3]],
  ["cloak", TP.CHOANG_TP28, TP.CHOANG_TP28_MAU, [57, 58], [...MA_CHOANG_TP27, ...MA_CHOANG_TP26, ...MA_CHOANG_TP25, ...MA_CHOANG_TP24, ...MA_CHOANG_TP23, ...MA_CHOANG_TP22, ...MA_CHOANG_TP21, ...MA_CHOANG_TP20, ...MA_CHOANG_TP19, ...MA_CHOANG_TP18, ...MA_CHOANG_TP17, ...MA_CHOANG_TP16, ...MA_CHOANG_TP15, ...MA_CHOANG_TP14, ...MA_CHOANG_TP13, ...MA_CHOANG_TP12, ...MA_CHOANG_TP11, ...MA_CHOANG_TP10, ...MA_CHOANG_TP9, ...MA_CHOANG_TP8, ...MA_CHOANG_TP7, ...MA_CHOANG_TP6, ...MA_CHOANG_TP5, ...MA_CHOANG_TP4, ...MA_CHOANG_TP3, ...MA_CHOANG_TP2, ...Object.keys(CHOANG), ...MA_SHOP.cloak!]],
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

describe("y phục 127-130", () => {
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
        ];
        const ma = [...(f ? [] : cu), ...TP.MA_OUTFIT_TP28];
        const hinh = ma.map((o: string) => lop(S, { outfit: o }, g, d, a, f));
        expect(new Set(hinh.map((p) => JSON.stringify(p))).size, nhan).toBe(ma.length);
        const ngoi = a === "meditate" || a === "die";
        hinh.slice(-4).forEach((p, i) => {
          for (const [x, y, c] of p)
            if (!ok.has(c) || x === 0 || x === S.W - 1 || y === 0 || (!ngoi && y === S.H - 1))
              expect.fail(`${TP.MA_OUTFIT_TP28[i]} ${nhan}: (${x},${y}) #${c.toString(16)}`);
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
      for (const m of [127, 128, 129, 130]) {
        expect(lo(m, g, "idle", 0), `${m} ${g}`).toBeLessThanOrEqual(3);
        const di = Array.from({ length: 6 }, (_, f) => lo(m, g, "walk", f));
        expect(Math.max(...di), `${m} ${g} đi`).toBeGreaterThanOrEqual(2);
      }
    }
  });

  it.each(CO)("%s: nét riêng: cung tên / bánh trung thu / chim công / hồ lô", (_i, S) => {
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

        // 127: dây cung trắng gập ở đuôi tên, cánh cung vàng cong bên kia, tên đỏ ngang nối hai bên
        const ct = con(127);
        const [canh, day_] = [cua(ct, "GOLD"), cua(ct, "WHITE")];
        expect(canh.length, `${nhan}: cánh cung`).toBeGreaterThanOrEqual(hep ? 15 : 29);
        expect(day_.length, `${nhan}: dây`).toBeGreaterThanOrEqual(hep ? 9 : 14);
        const xC = Math.max(...canh.map((q) => q[0]));
        if (d === "down" || d === "up")
          expect(
            day_.filter((q) => q[0] >= xC - 2).length,
            `${nhan}: đầu mũi tên`,
          ).toBeGreaterThanOrEqual(3);
        expect(tb(day_, 0), `${nhan}: dây bên trái cung`).toBeLessThan(tb(canh, 0) - 1);
        // nhìn ngang bàn tay che đầu cung trên, nên hàng đặt tên chỉ đo ở nhìn thẳng và sau lưng
        if (!hep) {
          const yT = Math.round(tb(canh));
          expect(hang(cua(ct, "SUB"), yT).length, `${nhan}: tên giữa cung`).toBeGreaterThanOrEqual(
            11,
          );
          for (const h of [-1, 1]) expect(canh.filter((q) => (q[1] - yT) * h >= 4).length, `${nhan}: hai đầu cung ${h}`).toBeGreaterThanOrEqual(8); // prettier-ignore
        }
        // 128: mặt bánh vàng, hoa văn sẫm in chìm, miếng cắt ở góc dưới phải lộ lòng màu phụ viền sẫm
        const bt = con(128);
        const [banh, van] = [cua(bt, "GOLD"), cua(bt, "GRIP")];
        const long_ = cua(bt, "SUB").filter((q) => q[1] > tb(banh) + 1 && q[1] < day(banh) - 1 && q[0] > tb(banh, 0) + 1); // prettier-ignore
        expect(banh.length, `${nhan}: bánh`).toBeGreaterThanOrEqual(hep ? 63 : 85);
        expect(van.filter((q) => q[2] !== dai("GRIP")[3]).length, `${nhan}: hoa văn`).toBeGreaterThanOrEqual(hep ? 19 : 23); // prettier-ignore
        if (!hep) expect(long_.length, `${nhan}: lòng đỏ`).toBeGreaterThanOrEqual(8);
        if (!hep) expect(manh(long_), `${nhan}: một lòng`).toBe(1);
        // 129: đuôi xoè màu phụ quanh thân, mắt lông vàng rải hai bên, thân màu chính sẫm ở giữa có mắt trắng
        const cc = con(129);
        const mat = cua(cc, "WHITE");
        expect(mat, `${nhan}: mắt chim`).toHaveLength(1);
        const [xm, ym] = mat[0]!;
        const duoi = cua(cc, "SUB").filter((q) => q[1] <= ym + 6 && q[1] >= ym - 5);
        expect(duoi.length, `${nhan}: đuôi`).toBeGreaterThanOrEqual(hep ? 56 : 72);
        const matL = cua(cc, "GOLD").filter((q) => q[1] <= ym + 5);
        for (const h of [-1, 1]) expect(matL.filter((q) => (q[0] - xm) * h > 1).length, `${nhan}: mắt lông ${h}`).toBeGreaterThanOrEqual(hep ? 2 : 4); // prettier-ignore
        expect(
          duoi.some((q) => q[1] < ym - 2 && Math.abs(q[0] - xm) <= 1),
          `${nhan}: đuôi trên đầu`,
        ).toBe(true);
        const thanC = cua(cc, "MAIN").filter(
          (q) => Math.abs(q[0] - xm) <= 2 && q[1] > ym && q[1] <= ym + 5,
        );
        expect(thanC.length, `${nhan}: thân`).toBeGreaterThanOrEqual(hep ? 21 : 21);
        // thân sáng hơn nền áo (trước đây cùng tông nên chìm), mỏ vàng liền bên phải mặt
        expect(
          thanC.filter((q) => q[2] === dai("MAIN")[0]).length,
          `${nhan}: thân sáng`,
        ).toBeGreaterThanOrEqual(11);
        expect(
          cua(cc, "GOLD").filter((q) => q[1] === ym && q[0] - xm >= 2 && q[0] - xm <= 3),
          `${nhan}: mỏ`,
        ).toHaveLength(2);
        // 130: bầu trên nhỏ, bầu dưới to, dải vàng ngang eo, cuống gỗ trên chóp, vệt sáng
        const hl = con(130);
        const lua = cua(hl, "GOLD");
        const eo = [...new Set(lua.map((q) => q[1]))].sort((a, b) => hang(lua, b).length - hang(lua, a).length)[0]!; // prettier-ignore
        const bau = cua(hl, "SUB").filter((q) => q[1] > eo - 6 && q[1] < eo + 6);
        const [tren, duoiB] = [bau.filter((q) => q[1] < eo), bau.filter((q) => q[1] > eo)];
        expect(hang(lua, eo).length, `${nhan}: dải eo`).toBeGreaterThanOrEqual(hep ? 7 : 7);
        expect(tren.length, `${nhan}: bầu trên`).toBeGreaterThanOrEqual(hep ? 14 : 14);
        expect(duoiB.length, `${nhan}: bầu dưới to hơn`).toBeGreaterThan(tren.length * 1.5);
        if (!hep)
          expect(
            cua(hl, "GRIP").filter((q) => q[1] < cao(tren)).length,
            `${nhan}: cuống`,
          ).toBeGreaterThanOrEqual(2);
        expect(cua(hl, "WHITE").length, `${nhan}: vệt sáng`).toBeGreaterThanOrEqual(4);
      }
  });
});

describe("mũ 88-90", () => {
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
        ...TP.MA_MU_TP28,
      ].map((m) => mu(S, m, d));
      expect(new Set(het.map((p) => JSON.stringify(p))).size, d).toBe(90);
      for (const m of TP.MA_MU_TP28) {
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

  it.each(CO)("%s: nét riêng: ảo thuật / mũ len / thợ mỏ", (_i, S) => {
    const cao = (p: Diem[]) => Math.min(...p.map((q) => q[1]));
    for (const d of DRAWN_DIRS) {
      for (const m of TP.MA_MU_TP28) {
        const p = frameLayers(S, { ...(LOOKS as any).nu, mu: m, toc: 3 }, d, "idle", 0).parts as any; // prettier-ignore
        expect(p.hairBack.tu, `${m} ${d}: giấu búi tóc`).toBeGreaterThan(0);
      }
      const T = headTileSize(S);
      const hangX = (p: Diem[], y: number) => p.filter((q) => q[1] === y);
      const rong = (p: Diem[]) => Math.max(...p.map((q) => q[0])) - Math.min(...p.map((q) => q[0]));
      const truoc = !d.startsWith("up");
      // 88: ống cao gần đều, băng màu phụ sát vành, vành rộng hơn ống nhiều
      const at = mu(S, "88", d);
      const bangA = cua(at, "SUB");
      const yB = Math.round(tb(bangA) - 0.5);
      const ong = rong(hangX(at, cao(bangA) - 2));
      expect(cao(bangA) - cao(at), `${d}: ống cao`).toBeGreaterThanOrEqual(5);
      expect(bangA.length, `${d}: băng`).toBeGreaterThanOrEqual(9);
      expect(rong(at) - ong, `${d}: vành rộng`).toBeGreaterThanOrEqual(8);
      expect(day(at), `${d}: vành dưới băng`).toBeGreaterThan(yB);
      expect(rong(hangX(at, cao(at) + 1)), `${d}: ống loe`).toBeGreaterThanOrEqual(ong);
      if (d === "right")
        for (let y = cao(at); y < cao(bangA); y++)
          expect(rong(hangX(at, y)), `ống đều hàng ${y}`).toBe(ong);
      const dinh = hangX(at, cao(at)).sort((a, b) => a[0] - b[0]);
      for (const q of [dinh[0]!, dinh.at(-1)!])
        expect(q[2], `${d}: góc đỉnh có viền`).toBe(dai("MAIN")[3]);
      // 89: chùm bông trắng trên chóp, chỏm màu chính có sọc màu phụ, gấu trắng rộng nhất có gân
      const ml = mu(S, "89", d);
      const [chom, soc, trang] = [cua(ml, "MAIN"), cua(ml, "SUB"), cua(ml, "WHITE")];
      const gau = trang.filter((q) => q[1] > day(soc));
      const bong = trang.filter((q) => q[1] < cao(soc));
      expect(bong.length, `${d}: chùm bông`).toBeGreaterThanOrEqual(16);
      expect(chom.length, `${d}: chỏm`).toBeGreaterThanOrEqual(33);
      expect(soc.length, `${d}: sọc`).toBeGreaterThanOrEqual(13);
      expect(rong(gau), `${d}: gấu rộng`).toBeGreaterThanOrEqual(rong(soc));
      expect(new Set(hangX(gau, cao(gau) + 1).filter((q) => q[2] === dai("WHITE")[2]).map((q) => q[0])).size, `${d}: gân`).toBeGreaterThanOrEqual(5); // prettier-ignore
      // 90: chỏm tròn, vành sẫm rộng; phía trước có đèn trắng viền đen, nhìn thẳng thì gờ dừng trên đèn
      const tm = mu(S, "90", d);
      const den = cua(tm, "WHITE");
      expect(cua(tm, "MAIN").length, `${d}: chỏm cứng`).toBeGreaterThanOrEqual(76);
      expect(rong(tm) - rong(hangX(tm, cao(tm) + 1)), `${d}: vành`).toBeGreaterThanOrEqual(6);
      expect(den.length, `${d}: đèn`).toBe(truoc ? 4 : 0);
      expect(cua(tm, "GRIP").length, `${d}: viền đèn`).toBe(truoc ? 8 : 0);
      const go = hangX(cua(tm, "MAIN"), cao(tm) + 1).filter(
        (q) => Math.abs(q[0] + 0.5 - T.ox) <= 2,
      );
      if (d !== "right")
        expect(new Set(go.map((q) => q[2])).size, `${d}: gờ`).toBeGreaterThanOrEqual(2);
    }
  });
});

describe("áo choàng 57-58", () => {
  it.each(CO)(
    "%s: MỌI khung: không chạm mép, chỉ màu quy ước, khác nhau và khác món đợt ba tới hai mươi bảy",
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
          ...TP.MA_CHOANG_TP28,
        ].map((m) => lop(S, { choang: m }, g, d, a, f, "cloak"));
        {
          const ds = ch;
          // nằm ngửa chỉ còn thấy cổ áo choàng: hai món cùng kiểu cổ được trùng (màu nhuộm vẫn khác)
          // ngồi thiền nhìn thẳng: vạt chỉ lộ vài điểm nền, hình ở lưng không thấy
          if (a !== "die" && !(a === "meditate" && d === "down"))
            expect(new Set(ds.map((p) => JSON.stringify(p))).size, nhan).toBe(53);
          for (const p of ds.slice(51))
            for (const q of p) if (!ok.has(q[2])) expect.fail(`${nhan} #${q[2].toString(16)}`);
        }
        for (const p of ch.slice(51))
          for (const [x, y] of p)
            if (x === 0 || x === S.W - 1 || y === 0) expect.fail(`choàng ${nhan} (${x},${y})`);
      });
    },
    60000,
  );

  it.each(CO)("%s: mũ liền một khối (kề cạnh) ở mọi hướng, không có hạt rời ngoài vỏ", (_i, S) => {
    for (const d of [...DRAWN_DIRS, "down_right", "up_right"])
      for (const m of TP.MA_MU_TP28) {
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
      for (const m of TP.MA_MU_TP28) {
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
    "%s: góc chéo: mỏ mép mũ không hàng nào thò ra so với nhìn thẳng, đèn dời về phía quay",
    (_i, S) => {
      const o = (m: string, d: string) => diem(muTile(S, d, m).paint());
      for (const m of ["88", "89", "90"])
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
      const den = (d: string) => tb(cua(o("90", d), "WHITE"), 0);
      expect(den("down_right")).toBeGreaterThan(den("down") + 0.9);
      expect(cua(o("90", "down_right"), "WHITE")).toHaveLength(4);
    },
  );

  it.each(CO)("%s: nét riêng: đàn hạc / thiên nhãn", (_i, S) => {
    for (const g of GIOI) {
      const J = skeleton(S, g, "up", "idle", 0) as any;
      const ch = (m: number) => lop(S, { choang: m }, g, "up", "idle", 0, "cloak").filter((q) => q[1] > J.shC.y + 6); // prettier-ignore
      const cao = (p: Diem[]) => Math.min(...p.map((q) => q[1]));
      const hang = (p: Diem[], y: number) =>
        p.filter((q) => q[1] === y).sort((a, b) => a[0] - b[0]);
      const cum = (p: Diem[]) => p.filter((q, i) => !i || q[0] > p[i - 1]![0] + 1).length;
      // 57: khung vàng khép kín, trụ trái đứng dài, ba dây trắng trở lên ở giữa, ngọc trên trụ
      const dh = ch(57);
      const [khung, dayD] = [cua(dh, "GOLD"), cua(dh, "WHITE")];
      expect(khung.length, `${g} khung`).toBeGreaterThanOrEqual(69);
      expect(manh(khung), `${g} khung liền`).toBe(1);
      const yG = Math.round(tb(dayD));
      expect(cum(hang(dayD, yG)), `${g} dây`).toBeGreaterThanOrEqual(3);
      const trai = Math.min(...khung.map((q) => q[0])) + 2;
      expect(
        cua(dh, "SUB").filter(
          (q) => Math.abs(q[0] - trai) <= 1 && q[1] > cao(khung) && q[1] < day(khung),
        ).length,
        `${g} ngọc`,
      ).toBe(2);
      expect(
        khung.filter((q) => Math.abs(q[0] - trai) <= 1).length,
        `${g} trụ`,
      ).toBeGreaterThanOrEqual(28);
      expect(rongX(hang(khung, cao(khung) + 11)), `${g} thon xuống`).toBeLessThan(rongX(hang(khung, cao(khung) + 3)) - 2); // prettier-ignore
      // 58: mắt dẹt ngang: lòng trắng hai bên tròng màu phụ, đồng tử sẫm giữa, mí vàng, tia rời trên và dưới
      const tn = ch(58);
      const [longT, trong_, tu, mi] = [cua(tn, "WHITE"), cua(tn, "SUB"), cua(tn, "GRIP"), cua(tn, "GOLD")]; // prettier-ignore
      expect(trong_.length, `${g} tròng`).toBeGreaterThanOrEqual(21);
      expect(tu.length, `${g} đồng tử`).toBeGreaterThanOrEqual(5);
      expect(Math.abs(tb(tu, 0) - tb(trong_, 0)), `${g} đồng tử giữa`).toBeLessThan(1);
      for (const h of [-1, 1]) expect(longT.filter((q) => (q[0] + 0.5 - tb(trong_, 0)) * h > 2).length, `${g} lòng trắng ${h}`).toBeGreaterThanOrEqual(11); // prettier-ignore
      expect(mi.length, `${g} mí`).toBeGreaterThanOrEqual(60);
      const gd = [...longT, ...trong_].map((q) => q[1]);
      for (const h of [-1, 1]) expect(manh(mi.filter((q) => (h < 0 ? Math.min(...gd) - 1 - q[1] : q[1] - Math.max(...gd) - 1) > 0)), `${g} tia ${h}`).toBeGreaterThanOrEqual(3); // prettier-ignore
    }
  });
});

describe("thẻ duyệt và tệp sinh", () => {
  it("tờ lớp và thẻ đã commit đúng bằng đầu ra của mã; gói game chưa có tệp nào của lô", () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "trang-phuc-28-"));
    try {
      writeTrangPhuc28(path.join(dir, "lop"));
      for (const S of SZ) {
        const [a, b] = [path.join(dir, "lop", S.id), repo(`docs/art/ngoai-hinh/trang-phuc-28/${S.id}`)]; // prettier-ignore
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
      writeTrangPhuc28TuLam(dir);
      const doc = (d: string) =>
        JSON.parse(fs.readFileSync(path.join(d, "manifest.json"), "utf-8"));
      const [moi, cu] = [doc(dir), doc(repo("docs/art/tu-lam"))];
      const the = theTrangPhuc28() as any[];
      expect(the.map((t) => t.ma)).toEqual([
        "YP-127", "YP-128", "YP-129", "YP-130", "MU-88", "MU-89", "MU-90", "AC-57", "AC-58",
      ]); // prettier-ignore
      for (const t of the) {
        expect(cu.ma[t.ma]).toEqual(moi.ma[t.ma]);
        expect(t.chu_thich.length, t.ma).toBeLessThanOrEqual(200);
        expect(t.chu_thich).not.toContain("undefined");
        expect(
          fs
            .readFileSync(repo(`docs/art/tu-lam/${t.ma}/T.png`))
            .equals(fs.readFileSync(path.join(dir, t.ma, "T.png"))),
          `${t.ma} lệch: chạy node client/scripts/avatar/the-trang-phuc-28.mjs`,
        ).toBe(true);
      }
    } finally {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  }, 60000);
});
