// Trang phục đợt hai mươi bảy (QUYET_DINH_M3 mục 100.4, #2831): y phục 123-126, mũ 85-87, áo choàng 55-56.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { COSMETICS } from "../../../shared/src/cosmetics";
import { CHOANG } from "./ao-choang.mjs";
import { frameLayers, LOOKS, OUTFIT_BAC } from "./compose.mjs";
import { MA_OUTFIT_KD } from "./do-khoi-dau.mjs";
import { DRAWN_DIRS, SHEET_ANIMS, writeTrangPhuc27 } from "./gen-avatar.mjs";
import { headTileSize, MARKER, RAMP } from "./layers.mjs";
import { MA_MAT, matTile } from "./mat.mjs";
import { MA_MU, muTile } from "./mu.mjs";
import { SIZES, skeleton } from "./rig.mjs";
import { MA_SHOP } from "./shop.mjs";
import { theTrangPhuc27, writeTrangPhuc27TuLam } from "./the-trang-phuc-27.mjs";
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
import * as TP from "./trang-phuc-27.mjs";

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
  ["outfit", TP.OUTFITS_TP27, TP.OUTFITS_TP27_MAU, [123, 124, 125, 126], [...MA_OUTFIT_TP26, ...MA_OUTFIT_TP25, ...MA_OUTFIT_TP24, ...MA_OUTFIT_TP23, ...MA_OUTFIT_TP22, ...MA_OUTFIT_TP21, ...MA_OUTFIT_TP20, ...MA_OUTFIT_TP19, ...MA_OUTFIT_TP18, ...MA_OUTFIT_TP17, ...MA_OUTFIT_TP16, ...MA_OUTFIT_TP15, ...MA_OUTFIT_TP14, ...MA_OUTFIT_TP13, ...MA_OUTFIT_TP12, ...MA_OUTFIT_TP11, ...MA_OUTFIT_TP10, ...MA_OUTFIT_TP9, ...MA_OUTFIT_TP8, ...MA_OUTFIT_TP7, ...MA_OUTFIT_TP6, ...MA_OUTFIT_TP5, ...MA_OUTFIT_TP4, ...MA_OUTFIT_TP3, ...MA_OUTFIT_TP2, ...MA_OUTFIT_KD, ...MA_SHOP.outfit!]],
  ["hat", TP.MU_TP27, TP.MU_TP27_MAU, [85, 86, 87], [...MA_MU_TP26, ...MA_MU_TP25, ...MA_MU_TP24, ...MA_MU_TP23, ...MA_MU_TP22, ...MA_MU_TP21, ...MA_MU_TP20, ...MA_MU_TP19, ...MA_MU_TP18, ...MA_MU_TP17, ...MA_MU_TP16, ...MA_MU_TP15, ...MA_MU_TP14, ...MA_MU_TP13, ...MA_MU_TP12, ...MA_MU_TP11, ...MA_MU_TP10, ...MA_MU_TP9, ...MA_MU_TP8, ...MA_MU_TP7, ...MA_MU_TP6, ...MA_MU_TP5, ...MA_MU_TP4, ...MA_MU, ...MA_MU_TP2, ...MA_MU_TP3]],
  ["cloak", TP.CHOANG_TP27, TP.CHOANG_TP27_MAU, [55, 56], [...MA_CHOANG_TP26, ...MA_CHOANG_TP25, ...MA_CHOANG_TP24, ...MA_CHOANG_TP23, ...MA_CHOANG_TP22, ...MA_CHOANG_TP21, ...MA_CHOANG_TP20, ...MA_CHOANG_TP19, ...MA_CHOANG_TP18, ...MA_CHOANG_TP17, ...MA_CHOANG_TP16, ...MA_CHOANG_TP15, ...MA_CHOANG_TP14, ...MA_CHOANG_TP13, ...MA_CHOANG_TP12, ...MA_CHOANG_TP11, ...MA_CHOANG_TP10, ...MA_CHOANG_TP9, ...MA_CHOANG_TP8, ...MA_CHOANG_TP7, ...MA_CHOANG_TP6, ...MA_CHOANG_TP5, ...MA_CHOANG_TP4, ...MA_CHOANG_TP3, ...MA_CHOANG_TP2, ...Object.keys(CHOANG), ...MA_SHOP.cloak!]],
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

describe("y phục 123-126", () => {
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
        ];
        const ma = [...(f ? [] : cu), ...TP.MA_OUTFIT_TP27];
        const hinh = ma.map((o: string) => lop(S, { outfit: o }, g, d, a, f));
        expect(new Set(hinh.map((p) => JSON.stringify(p))).size, nhan).toBe(ma.length);
        const ngoi = a === "meditate" || a === "die";
        hinh.slice(-4).forEach((p, i) => {
          for (const [x, y, c] of p)
            if (!ok.has(c) || x === 0 || x === S.W - 1 || y === 0 || (!ngoi && y === S.H - 1))
              expect.fail(`${TP.MA_OUTFIT_TP27[i]} ${nhan}: (${x},${y}) #${c.toString(16)}`);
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
      for (const m of [123, 124, 125, 126]) {
        expect(lo(m, g, "idle", 0), `${m} ${g}`).toBeLessThanOrEqual(3);
        const di = Array.from({ length: 6 }, (_, f) => lo(m, g, "walk", f));
        expect(Math.max(...di), `${m} ${g} đi`).toBeGreaterThanOrEqual(2);
      }
    }
  });

  it.each(CO)("%s: nét riêng: kim cương / rương báu / bồ công anh / bánh lái", (_i, S) => {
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

        // 123: đai ngang sẫm chỗ rộng nhất, dưới đai thon về một chóp, nửa trái sáng nửa phải màu phụ
        const kc = con(123);
        const chopD = cao(cua(kc, "WHITE")) + 11;
        const da = cua(kc, "WHITE", "SUB").filter((q) => q[1] >= chopD - 11 && q[1] < chopD); // bỏ gấu áo cùng màu phụ
        const sam = dai("SUB")[2];
        const yd = [...new Set(da.map((q) => q[1]))].sort((a, b) => hang(da, b).filter((q) => q[2] === sam).length - hang(da, a).filter((q) => q[2] === sam).length)[0]!; // prettier-ignore
        expect(
          hang(da, yd).every((q) => dai("SUB").indexOf(q[2]) >= 2),
          `${nhan}: đai`,
        ).toBe(true);
        expect(hang(da, yd).length, `${nhan}: rộng`).toBeGreaterThanOrEqual(hep ? 8 : 13);
        // nhìn ngang vạt hẹp cắt hai góc nên chỉ đo độ thon ở nhìn thẳng; bỏ nét viền áo
        const than = (y: number) => hang(da, y).filter((q) => q[2] !== dai("SUB")[3]).length;
        if (!hep) expect(than(yd + 4), `${nhan}: thon`).toBeLessThan(than(yd + 1) - 3);
        if (!hep) expect(than(yd + 5), `${nhan}: chóp`).toBeLessThanOrEqual(3);
        const [sang, toi] = [cua(kc, "WHITE"), cua(kc, "SUB").filter((q) => q[1] < yd)];
        expect(sang.length, `${nhan}: mặt sáng`).toBeGreaterThanOrEqual(hep ? 20 : 23);
        expect(tb(sang, 0), `${nhan}: sáng bên trái`).toBeLessThan(tb(toi, 0) - 1);
        // 124: nắp gỗ mở ở trên, đống vàng lẫn ngọc ở giữa, thân gỗ dưới có ổ khoá sẫm trên bản khoá vàng
        const rb = con(124);
        const [go, vg, ng] = [cua(rb, "GRIP"), cua(rb, "GOLD"), cua(rb, "SUB")];
        const yv = [...new Set(vg.map((q) => q[1]))].sort((a, b) => hang(vg, b).length - hang(vg, a).length)[0]!; // prettier-ignore
        expect(vg.length, `${nhan}: vàng`).toBeGreaterThanOrEqual(hep ? 44 : 52);
        for (const h of [-1, 1]) expect(go.filter((q) => (q[1] - yv) * h > 0).length, `${nhan}: gỗ ${h}`).toBeGreaterThanOrEqual(hep ? 24 : 35); // prettier-ignore
        const den = go.filter((q) => q[2] === dai("GRIP")[3]);
        const khoa = den.filter((q) => q[1] > yv && [-1, 1].every((h) => vg.some((r) => r[1] === q[1] && r[0] === q[0] + h))); // prettier-ignore
        expect(khoa, `${nhan}: ổ khoá`).toHaveLength(1);
        expect(ng.filter((q) => q[1] < yv + 1 && q[1] > cao(vg)).length, `${nhan}: ngọc`).toBeGreaterThanOrEqual(hep ? 2 : 2); // prettier-ignore
        // 125: bông trắng tròn nhuỵ vàng, hạt bay rời, cuống và lá màu phụ ở dưới
        const bc = con(125);
        const [bong, nhuy] = [cua(bc, "WHITE"), cua(bc, "GOLD")];
        const la = cua(bc, "SUB").filter((q) => q[1] > tb(bong) + 3); // bỏ cổ tay áo cùng màu
        expect(bong.length, `${nhan}: bông`).toBeGreaterThanOrEqual(hep ? 48 : 58);
        if (!hep)
          expect(
            bong.filter((q) => q[0] - x0 >= 5).length,
            `${nhan}: hạt bay`,
          ).toBeGreaterThanOrEqual(2);
        expect(nhuy.length, `${nhan}: nhuỵ nhỏ, to thì ra hoa cúc`).toBe(1);
        const oB = new Set(bong.map((q) => `${q[0]},${q[1]}`));
        const ho = bong.filter((q) => !oB.has(`${q[0] + 1},${q[1]}`)).length;
        expect(ho, `${nhan}: bông xốp`).toBeGreaterThanOrEqual(hep ? 21 : 30);
        expect(Math.abs(tb(nhuy, 0) - tb(bong, 0)), `${nhan}: nhuỵ giữa`).toBeLessThan(1);
        expect(la.length, `${nhan}: cuống lá`).toBeGreaterThanOrEqual(hep ? 26 : 27);
        // 126: vành vàng, ngọc ở trục, nan gỗ toả từ trục, tay cầm ló ra ngoài vành trên và dưới
        const bl = con(126);
        const [vanh, nan] = [cua(bl, "GOLD"), cua(bl, "GRIP")];
        const truc = cua(bl, "SUB").filter(
          (q) => q[1] > cao(vanh) + 3 && q[1] < day(vanh) - 1 && Math.abs(q[0] - x0) <= 1,
        );
        expect(truc, `${nhan}: trục`).toHaveLength(1);
        const [xt, yt] = truc[0]!;
        expect(vanh.length, `${nhan}: vành`).toBeGreaterThanOrEqual(hep ? 42 : 58);
        expect(nan.length, `${nhan}: nan`).toBeGreaterThanOrEqual(hep ? 21 : 22);
        expect(nan.filter((q) => q[1] === yt).length, `${nhan}: nan ngang`).toBeGreaterThanOrEqual(hep ? 5 : 6); // prettier-ignore
        if (!hep)
          expect(
            vanh.filter((q) => q[0] === xt && q[1] <= yt - 5).length,
            `${nhan}: tay cầm trên`,
          ).toBe(2);
        for (const h of [-2, 2]) expect([...vanh, ...nan].filter((q) => q[0] === xt && q[1] === yt + h), `${nhan}: khoảng hở ${h}`).toHaveLength(0); // prettier-ignore
      }
  });
});

describe("mũ 85-87", () => {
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
        ...TP.MA_MU_TP27,
      ].map((m) => mu(S, m, d));
      expect(new Set(het.map((p) => JSON.stringify(p))).size, d).toBe(87);
      for (const m of TP.MA_MU_TP27) {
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

  it.each(CO)("%s: nét riêng: xúc xắc / thuỷ thủ / bút chì", (_i, S) => {
    const cao = (p: Diem[]) => Math.min(...p.map((q) => q[1]));
    for (const d of DRAWN_DIRS) {
      for (const m of TP.MA_MU_TP27) {
        const p = frameLayers(S, { ...(LOOKS as any).nu, mu: m, toc: 3 }, d, "idle", 0).parts as any; // prettier-ignore
        expect(p.hairBack.tu, `${m} ${d}: giấu búi tóc`).toBeGreaterThan(0);
      }
      const T = headTileSize(S);
      const hangX = (p: Diem[], y: number) => p.filter((q) => q[1] === y);
      const rong = (p: Diem[]) => Math.max(...p.map((q) => q[0])) - Math.min(...p.map((q) => q[0]));
      const truoc = !d.startsWith("up");
      // 85: khối vuông đều từ trên xuống; trước năm chấm, bên ba, sau hai; chấm giữa màu phụ
      const xx = mu(S, "85", d);
      const [khoi, cham] = [cua(xx, "MAIN"), cua(xx, "GRIP")];
      expect(khoi.length, `${d}: khối`).toBeGreaterThanOrEqual(88);
      expect(rong(hangX(xx, cao(xx) + 1)), `${d}: vuông`).toBe(rong(hangX(xx, day(xx) - 1)));
      expect(manh(cham), `${d}: chấm đen`).toBe(d === "down" ? 4 : 2);
      expect(cham.length, `${d}: chấm 2x2`).toBe(manh(cham) * 4);
      expect(cua(xx, "SUB").length, `${d}: chấm giữa`).toBe(truoc ? 4 : 0);
      // 86: chỏm trắng rộng hơn băng, chùm bông trên đỉnh, mỏ neo vàng nằm gọn trong băng ở phía trước, dải buông
      const tt = mu(S, "86", d);
      const [chom, bang, neo] = [cua(tt, "MAIN"), cua(tt, "SUB"), cua(tt, "GOLD")];
      const duoi = bang.filter((q) => q[1] > day(chom));
      expect(chom.length, `${d}: chỏm`).toBeGreaterThanOrEqual(54);
      expect(rong(chom) - rong(hangX(bang, day(chom) + 1)), `${d}: chỏm phồng`).toBeGreaterThanOrEqual(2); // prettier-ignore
      expect(bang.filter((q) => q[1] < cao(chom)).length, `${d}: chùm bông`).toBeGreaterThanOrEqual(
        6,
      );
      expect(neo.length, `${d}: mỏ neo`).toBe(truoc ? 7 : 0);
      if (truoc) expect(cao(neo), `${d}: neo trong băng`).toBeGreaterThan(day(chom));
      if (d !== "down") expect(day(duoi) - (Math.round(T.oy - 0.76 * S.headR)), `${d}: dải buông`).toBeGreaterThanOrEqual(5); // prettier-ignore
      // 87: ngòi màu phụ trên chóp, gỗ vàng loe dần, vòm gỗ khoét xen vào thân sơn, thân có cạnh sẫm
      const bt = mu(S, "87", d);
      const [ngoi, goB, thanB] = [cua(bt, "SUB"), cua(bt, "GOLD"), cua(bt, "MAIN")];
      expect(ngoi.length, `${d}: ngòi`).toBeGreaterThanOrEqual(9);
      expect(day(ngoi), `${d}: ngòi trên gỗ`).toBeLessThanOrEqual(cao(goB));
      expect(rong(hangX(goB, cao(thanB) - 1)) - rong(hangX(goB, cao(goB))), `${d}: loe`).toBeGreaterThanOrEqual(2); // prettier-ignore
      const yn = cao(thanB);
      expect(hangX(goB, yn).length, `${d}: vòm gỗ`).toBeGreaterThanOrEqual(5);
      expect(hangX(thanB, yn).length, `${d}: xen vòm`).toBeGreaterThanOrEqual(6);
      expect(thanB.filter((q) => q[2] === dai("MAIN")[3] && q[1] > yn && q[1] < day(thanB) && Math.abs(q[0] + 0.5 - T.ox) < S.headR * 0.8).length, `${d}: cạnh thân`).toBeGreaterThanOrEqual(6); // prettier-ignore
    }
  });
});

describe("áo choàng 55-56", () => {
  it.each(CO)(
    "%s: MỌI khung: không chạm mép, chỉ màu quy ước, khác nhau và khác món đợt ba tới hai mươi sáu",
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
          ...TP.MA_CHOANG_TP27,
        ].map((m) => lop(S, { choang: m }, g, d, a, f, "cloak"));
        {
          const ds = ch;
          // nằm ngửa chỉ còn thấy cổ áo choàng: hai món cùng kiểu cổ được trùng (màu nhuộm vẫn khác)
          // ngồi thiền nhìn thẳng: vạt chỉ lộ vài điểm nền, hình ở lưng không thấy
          if (a !== "die" && !(a === "meditate" && d === "down"))
            expect(new Set(ds.map((p) => JSON.stringify(p))).size, nhan).toBe(51);
          for (const p of ds.slice(49))
            for (const q of p) if (!ok.has(q[2])) expect.fail(`${nhan} #${q[2].toString(16)}`);
        }
        for (const p of ch.slice(49))
          for (const [x, y] of p)
            if (x === 0 || x === S.W - 1 || y === 0) expect.fail(`choàng ${nhan} (${x},${y})`);
      });
    },
    60000,
  );

  it.each(CO)("%s: mũ liền một khối (kề cạnh) ở mọi hướng, không có hạt rời ngoài vỏ", (_i, S) => {
    for (const d of [...DRAWN_DIRS, "down_right", "up_right"])
      for (const m of TP.MA_MU_TP27) {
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
      for (const m of TP.MA_MU_TP27) {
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

  it.each(CO)("%s: góc chéo: mỏ bút MU-87 không có điểm gỗ thò ra ngoài thân sơn", (_i, S) => {
    for (const d of ["down", "down_right", "right", "up_right", "up"]) {
      const p = diem(muTile(S, d, "87").paint());
      const X = p.filter((q) => q[1] >= day(p) - 1).map((q) => q[0]);
      for (const q of p) {
        expect(q[0], `${d} hàng ${q[1]}`).toBeGreaterThanOrEqual(Math.min(...X));
        expect(q[0], `${d} hàng ${q[1]}`).toBeLessThanOrEqual(Math.max(...X));
      }
    }
  });

  it.each(CO)(
    "%s: góc chéo: mỏ neo dời về phía quay, chấm xúc xắc nằm trọn trong khối",
    (_i, S) => {
      const o = (m: string, d: string) => diem(muTile(S, d, m).paint());
      const neo = (d: string) => tb(cua(o("86", d), "GOLD"), 0);
      expect(neo("down_right")).toBeGreaterThan(neo("down") + 0.9);
      for (const [d, n] of [
        ["down_right", 4],
        ["up_right", 2],
      ] as const) {
        const p = o("85", d);
        const [k, c] = [cua(o("85", d.split("_")[0]!), "MAIN"), cua(p, "GRIP")]; // khối đo ở nhìn thẳng
        expect(
          cua(p, "MAIN").every((q) => k.some((r) => r[0] === q[0])),
          `${d}: khối đứng yên`,
        ).toBe(true);
        expect(manh(c), d).toBe(n);
        for (const i of [0, 1] as const) {
          expect(Math.min(...c.map((q) => q[i])), d).toBeGreaterThan(
            Math.min(...k.map((q) => q[i])),
          );
          expect(Math.max(...c.map((q) => q[i])), d).toBeLessThan(Math.max(...k.map((q) => q[i])));
        }
      }
    },
  );

  it.each(CO)("%s: nét riêng: bông tuyết / đinh ba", (_i, S) => {
    for (const g of GIOI) {
      const J = skeleton(S, g, "up", "idle", 0) as any;
      const ch = (m: number) => lop(S, { choang: m }, g, "up", "idle", 0, "cloak").filter((q) => q[1] > J.shC.y + 6); // prettier-ignore
      const cao = (p: Diem[]) => Math.min(...p.map((q) => q[1]));
      const hang = (p: Diem[], y: number) =>
        p.filter((q) => q[1] === y).sort((a, b) => a[0] - b[0]);
      const cum = (p: Diem[]) => p.filter((q, i) => !i || q[0] > p[i - 1]![0] + 1).length;
      // 55: sáu nhánh: trên và dưới mỗi phía ba cụm, hàng giữa thu lại, lõi màu phụ, cân hai bên
      const bt = ch(55);
      const [tuyet, loi] = [cua(bt, "WHITE"), cua(bt, "SUB")];
      expect(tuyet.length, `${g} tuyết`).toBeGreaterThanOrEqual(88);
      expect(loi.length, `${g} lõi`).toBe(6);
      const [xl, yl] = [tb(loi, 0), Math.round(tb(loi))];
      for (const h of [-1, 1]) {
        expect(cum(hang(tuyet, yl + 4 * h)), `${g} nhánh ${h}`).toBeGreaterThanOrEqual(3);
        expect(tuyet.filter((q) => (q[0] - xl) * h > 0).length, `${g} cân ${h}`).toBe(
          tuyet.length / 2,
        );
        expect(tuyet.filter((q) => Math.abs(q[0] - xl) < 1 && (q[1] - yl) * h > 0).length, `${g} nhánh dọc ${h}`).toBeGreaterThanOrEqual(12); // prettier-ignore
      }
      expect(rongX(hang([...tuyet, ...loi], yl)), `${g} eo giữa`).toBeLessThanOrEqual(3);
      // 56: ba mũi vàng rời nhau ở trên, gộp ở chạc có ngọc, dưới là một cán mảnh có đai màu
      const db = ch(56);
      const [vg, ng] = [cua(db, "GOLD"), cua(db, "SUB")];
      expect(cua(db, "WHITE").length, `${g} mũi sáng`).toBeGreaterThanOrEqual(4);
      expect(vg.length, `${g} đinh ba`).toBeGreaterThanOrEqual(54);
      const ba = [...new Set(vg.map((q) => q[1]))].filter((y) => cum(hang(vg, y)) === 3 && !hang(ng, y).length); // prettier-ignore
      expect(ba.length, `${g} ba mũi`).toBeGreaterThanOrEqual(4);
      expect(rongX(hang(vg, ba[0]!)), `${g} xoè`).toBeGreaterThanOrEqual(13);
      const can = vg.filter((q) => q[1] > cao(ng) + 3);
      expect(rongX([...can].sort((a, b) => a[0] - b[0])), `${g} cán mảnh`).toBeLessThanOrEqual(1);
      expect(new Set(can.map((q) => q[1])).size, `${g} cán dài`).toBeGreaterThanOrEqual(3);
      expect(hang(ng, cao(ng)).length, `${g} ngọc chạc`).toBe(4);
      expect(ng.filter((q) => q[1] > cao(can)).length, `${g} đai cán`).toBeGreaterThanOrEqual(4);
    }
  });
});

describe("thẻ duyệt và tệp sinh", () => {
  it("tờ lớp và thẻ đã commit đúng bằng đầu ra của mã; gói game chưa có tệp nào của lô", () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "trang-phuc-27-"));
    try {
      writeTrangPhuc27(path.join(dir, "lop"));
      for (const S of SZ) {
        const [a, b] = [path.join(dir, "lop", S.id), repo(`docs/art/ngoai-hinh/trang-phuc-27/${S.id}`)]; // prettier-ignore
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
      writeTrangPhuc27TuLam(dir);
      const doc = (d: string) =>
        JSON.parse(fs.readFileSync(path.join(d, "manifest.json"), "utf-8"));
      const [moi, cu] = [doc(dir), doc(repo("docs/art/tu-lam"))];
      const the = theTrangPhuc27() as any[];
      expect(the.map((t) => t.ma)).toEqual([
        "YP-123", "YP-124", "YP-125", "YP-126", "MU-85", "MU-86", "MU-87", "AC-55", "AC-56",
      ]); // prettier-ignore
      for (const t of the) {
        expect(cu.ma[t.ma]).toEqual(moi.ma[t.ma]);
        expect(t.chu_thich.length, t.ma).toBeLessThanOrEqual(200);
        expect(t.chu_thich).not.toContain("undefined");
        expect(
          fs
            .readFileSync(repo(`docs/art/tu-lam/${t.ma}/T.png`))
            .equals(fs.readFileSync(path.join(dir, t.ma, "T.png"))),
          `${t.ma} lệch: chạy node client/scripts/avatar/the-trang-phuc-27.mjs`,
        ).toBe(true);
      }
    } finally {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  }, 60000);
});
