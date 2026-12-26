// Trang phục đợt hai mươi lăm (QUYET_DINH_M3 mục 100.4, #2831): y phục 115-118, mũ 79-81, áo choàng 51-52.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { COSMETICS } from "../../../shared/src/cosmetics";
import { CHOANG } from "./ao-choang.mjs";
import { frameLayers, LOOKS, OUTFIT_BAC } from "./compose.mjs";
import { MA_OUTFIT_KD } from "./do-khoi-dau.mjs";
import { DRAWN_DIRS, SHEET_ANIMS, writeTrangPhuc25 } from "./gen-avatar.mjs";
import { headTileSize, MARKER, RAMP } from "./layers.mjs";
import { MA_MAT, matTile } from "./mat.mjs";
import { MA_MU, muTile } from "./mu.mjs";
import { SIZES, skeleton } from "./rig.mjs";
import { MA_SHOP } from "./shop.mjs";
import { theTrangPhuc25, writeTrangPhuc25TuLam } from "./the-trang-phuc-25.mjs";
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
import * as TP from "./trang-phuc-25.mjs";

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
  ["outfit", TP.OUTFITS_TP25, TP.OUTFITS_TP25_MAU, [115, 116, 117, 118], [...MA_OUTFIT_TP24, ...MA_OUTFIT_TP23, ...MA_OUTFIT_TP22, ...MA_OUTFIT_TP21, ...MA_OUTFIT_TP20, ...MA_OUTFIT_TP19, ...MA_OUTFIT_TP18, ...MA_OUTFIT_TP17, ...MA_OUTFIT_TP16, ...MA_OUTFIT_TP15, ...MA_OUTFIT_TP14, ...MA_OUTFIT_TP13, ...MA_OUTFIT_TP12, ...MA_OUTFIT_TP11, ...MA_OUTFIT_TP10, ...MA_OUTFIT_TP9, ...MA_OUTFIT_TP8, ...MA_OUTFIT_TP7, ...MA_OUTFIT_TP6, ...MA_OUTFIT_TP5, ...MA_OUTFIT_TP4, ...MA_OUTFIT_TP3, ...MA_OUTFIT_TP2, ...MA_OUTFIT_KD, ...MA_SHOP.outfit!]],
  ["hat", TP.MU_TP25, TP.MU_TP25_MAU, [79, 80, 81], [...MA_MU_TP24, ...MA_MU_TP23, ...MA_MU_TP22, ...MA_MU_TP21, ...MA_MU_TP20, ...MA_MU_TP19, ...MA_MU_TP18, ...MA_MU_TP17, ...MA_MU_TP16, ...MA_MU_TP15, ...MA_MU_TP14, ...MA_MU_TP13, ...MA_MU_TP12, ...MA_MU_TP11, ...MA_MU_TP10, ...MA_MU_TP9, ...MA_MU_TP8, ...MA_MU_TP7, ...MA_MU_TP6, ...MA_MU_TP5, ...MA_MU_TP4, ...MA_MU, ...MA_MU_TP2, ...MA_MU_TP3]],
  ["cloak", TP.CHOANG_TP25, TP.CHOANG_TP25_MAU, [51, 52], [...MA_CHOANG_TP24, ...MA_CHOANG_TP23, ...MA_CHOANG_TP22, ...MA_CHOANG_TP21, ...MA_CHOANG_TP20, ...MA_CHOANG_TP19, ...MA_CHOANG_TP18, ...MA_CHOANG_TP17, ...MA_CHOANG_TP16, ...MA_CHOANG_TP15, ...MA_CHOANG_TP14, ...MA_CHOANG_TP13, ...MA_CHOANG_TP12, ...MA_CHOANG_TP11, ...MA_CHOANG_TP10, ...MA_CHOANG_TP9, ...MA_CHOANG_TP8, ...MA_CHOANG_TP7, ...MA_CHOANG_TP6, ...MA_CHOANG_TP5, ...MA_CHOANG_TP4, ...MA_CHOANG_TP3, ...MA_CHOANG_TP2, ...Object.keys(CHOANG), ...MA_SHOP.cloak!]],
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

describe("y phục 115-118", () => {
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
        ];
        const ma = [...(f ? [] : cu), ...TP.MA_OUTFIT_TP25];
        const hinh = ma.map((o: string) => lop(S, { outfit: o }, g, d, a, f));
        expect(new Set(hinh.map((p) => JSON.stringify(p))).size, nhan).toBe(ma.length);
        const ngoi = a === "meditate" || a === "die";
        hinh.slice(-4).forEach((p, i) => {
          for (const [x, y, c] of p)
            if (!ok.has(c) || x === 0 || x === S.W - 1 || y === 0 || (!ngoi && y === S.H - 1))
              expect.fail(`${TP.MA_OUTFIT_TP25[i]} ${nhan}: (${x},${y}) #${c.toString(16)}`);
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
      for (const m of [115, 116, 117, 118]) {
        expect(lo(m, g, "idle", 0), `${m} ${g}`).toBeLessThanOrEqual(3);
        const di = Array.from({ length: 6 }, (_, f) => lo(m, g, "walk", f));
        expect(Math.max(...di), `${m} ${g} đi`).toBeGreaterThanOrEqual(2);
      }
    }
  });

  it.each(CO)("%s: nét riêng: đầu ngựa / ô giấy / cừu bông / ngọn nến", (_i, S) => {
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
        const cum = (p: Diem[]) => p.filter((q, i) => !i || q[0] > p[i - 1]![0] + 1).length;
        // con vật quay đầu theo hướng đi: nhìn ngang thì lật lại để đo như nhìn thẳng
        // cỡ 40x52 nhìn ngang: vạt chỉ rộng chừng bảy điểm, ưu tiên giữ đầu nên chỉ còn nửa trước con vật
        const nho = hep && S.W < 48;
        const quay = (p: Diem[]) => (hep ? p.map(([x, y, c]) => [2 * x0 - x, y, c] as Diem) : p);
        // 115: mõm chìa sang trái, bờm sẫm bên phải, hai tai tách nhau, mắt sẫm, đế vàng
        const ng = quay(con(115));
        const [da, bom, de] = [cua(ng, "SUB"), cua(ng, "GRIP"), cua(ng, "GOLD")];
        expect(da.length, `${nhan}: da`).toBeGreaterThanOrEqual(hep ? 78 : 73);
        const bomP = bom.filter((q) => q[0] > x0 + 1);
        expect(bomP.length, `${nhan}: bờm`).toBeGreaterThanOrEqual(nho ? 0 : hep ? 11 : 19);
        const matN = bom.filter((q) => q[0] < x0).length;
        if (nho) expect(matN, `${nhan}: mắt`).toBeGreaterThanOrEqual(1);
        else expect(matN, `${nhan}: mắt`).toBe(2);
        // nữ nhìn ngang: tay áo cùng màu che mất hai tai
        if (!hep) expect(hang(da, cao(de) - 10).filter((q) => Math.abs(q[0] - x0) <= 1).map((q) => q[0] - x0), `${nhan}: hai tai`).toEqual([-1, 1]); // prettier-ignore
        expect(da.filter((q) => q[0] <= x0 - 4 && q[1] >= cao(de) - 7).length, `${nhan}: mõm`).toBeGreaterThanOrEqual(nho ? 2 : hep ? 9 : 13); // prettier-ignore
        expect(de.length, `${nhan}: đế`).toBeGreaterThanOrEqual(nho ? 11 : hep ? 15 : 18);
        if (bomP.length) expect(cao(de), nhan).toBeGreaterThan(day(bomP));
        // 116: tán ô rộng dần, múi trắng ở giữa hai múi màu, cán vàng thẳng có móc cong
        const oo = con(116);
        const [mui, tr, can] = [cua(oo, "SUB"), cua(oo, "WHITE"), cua(oo, "GOLD")];
        expect(tr.length, `${nhan}: múi trắng`).toBeGreaterThanOrEqual(19);
        for (const h of [-1, 1]) expect(mui.filter((q) => (q[0] - tb(tr, 0)) * h > 1).length, `${nhan}: múi màu ${h}`).toBeGreaterThanOrEqual(hep ? 20 : 24); // prettier-ignore
        const gan6 = mui.filter((q) => q[2] === dai("SUB")[2]);
        for (const h of [-1, 1]) expect(gan6.filter((q) => (q[0] - tb(tr, 0)) * h > 0 && tr.some((r) => r[1] === q[1] && r[0] === q[0] - h)).length, `${nhan}: gân ${h}`).toBeGreaterThanOrEqual(hep ? 2 : 4); // prettier-ignore
        const canD = can.filter((q) => q[1] > day(tr));
        expect(new Set(canD.map((q) => q[1])).size, `${nhan}: cán`).toBeGreaterThanOrEqual(6);
        expect(new Set(canD.map((q) => q[0])).size, `${nhan}: móc`).toBe(3);
        const mep = Math.min(...canD.map((q) => q[0]));
        expect(canD.filter((q) => q[0] === mep).length, `${nhan}: móc cong lên`).toBe(2);
        const tan = [...mui, ...tr];
        expect(hang(tan, day(tr) - 2).length, `${nhan}: tán xoè`).toBeGreaterThanOrEqual(hep ? 8 : 12); // prettier-ignore
        // 117: thân trắng to, mặt sẫm bên trái có mắt trắng, hai chân tách nhau, lục lạc vàng
        const cu = quay(con(117));
        const [len, sam, lac] = [cua(cu, "WHITE"), cua(cu, "GRIP"), cua(cu, "GOLD")];
        expect(len.length, `${nhan}: lông`).toBeGreaterThanOrEqual(nho ? 46 : hep ? 61 : 79);
        const matC = sam.filter((q) => q[1] <= day(lac));
        expect(matC.length, `${nhan}: mặt`).toBeGreaterThanOrEqual(hep ? 8 : 12);
        expect(tb(matC, 0), nhan).toBeLessThan(tb(len, 0) - 3);
        expect(cum(hang(sam, day(sam))), `${nhan}: chân`).toBeGreaterThanOrEqual(nho ? 1 : 2);
        expect(lac.length, `${nhan}: lục lạc`).toBeGreaterThanOrEqual(3);
        expect(cum(hang(len, cao(len))), `${nhan}: lông xoăn`).toBeGreaterThanOrEqual(hep ? 2 : 3);
        // 118: lửa vàng nhọn lõi trắng, bấc sẫm, thân nến đứng, đĩa vàng rộng hơn thân
        const ne = con(118);
        const [sap, vg, bac, trg] = [cua(ne, "SUB"), cua(ne, "GOLD"), cua(ne, "GRIP"), cua(ne, "WHITE")]; // prettier-ignore
        expect(bac, `${nhan}: bấc`).toHaveLength(1);
        const [xb, ybac] = bac[0]!;
        const lua = [...vg, ...trg].filter((q) => q[1] < ybac);
        expect(lua.length, `${nhan}: lửa`).toBeGreaterThanOrEqual(hep ? 9 : 10);
        if (!hep) expect(hang(lua, cao(lua)), `${nhan}: chót lửa`).toHaveLength(1);
        expect(cua(lua, "WHITE").length, `${nhan}: lõi lửa`).toBeGreaterThanOrEqual(2);
        const than = sap.filter((q) => q[1] > ybac && Math.abs(q[0] - xb) <= 2);
        expect(than.length, `${nhan}: thân nến`).toBeGreaterThanOrEqual(27);
        const dia = vg.filter((q) => q[1] > ybac);
        expect(dia.length, `${nhan}: đĩa`).toBeGreaterThanOrEqual(hep ? 17 : 20);
        expect(cao(dia), nhan).toBeGreaterThan(ybac + 4);
      }
  });
});

describe("con vật trên vạt áo quay theo hướng đi", () => {
  // mốc đầu so với mốc thân của từng con
  const TAM = (o: string, p: Diem[]) => {
    const n = (r: string) => tb(cua(p, r), 0);
    // ngựa: lấy MẮT làm mốc (điểm sẫm đứng riêng), vì vạt hẹp có lúc che hết bờm
    const sam = cua(p, "GRIP");
    const mat = sam.filter((q) => !sam.some((r) => r !== q && Math.abs(r[0] - q[0]) <= 1 && Math.abs(r[1] - q[1]) <= 1)); // prettier-ignore
    return o === "115" ? tb(mat, 0) - n("SUB") : o === "117" ? n("GRIP") - n("WHITE") : n("SUB") - n("GOLD"); // prettier-ignore
  };
  const MAU: Record<string, string[]> = { 111: ["SUB", "GOLD"], 115: ["SUB", "GRIP"], 117: ["GRIP", "WHITE"] }; // prettier-ignore
  const vay = (S: any, o: string, g: string, d: string, a: string, f: number) => {
    const K = skeleton(S, g, d, a, f) as any;
    return lop(S, { outfit: o }, g, d, a, f).filter((q) => q[1] > S.ground - 14 && Math.abs(q[0] - K.hipC.x) < 12); // prettier-ignore
  };
  it.each(CO)("%s: ngang và chéo nhìn sang phải, thẳng và sau lưng giữ bên trái", (_i, S) => {
    for (const o of ["111", "115", "117"])
      for (const g of GIOI)
        for (const d of ["down", "down_right", "right", "up_right", "up"]) {
          const p = vay(S, o, g, d, "idle", 0).filter((q) =>
            MAU[o]!.some((r) => cua([q], r).length),
          );
          const lech = TAM(o, p) * (d.endsWith("right") ? 1 : -1);
          expect(lech, `${o} ${g} ${d}`).toBeGreaterThan(d === "right" && S.W < 48 ? 0 : 0.5);
        }
  });
  it.each(CO)("%s: YP-117 vạt hẹp vẫn còn mặt cừu có mắt", (_i, S) => {
    for (const g of GIOI)
      for (const d of ["down", "down_right", "right"])
        for (const [a, n] of [
          ["idle", 4],
          ["walk", 6],
          ["cast_sweep", 4],
        ] as const)
          for (let f = 0; f < n; f++) {
            const p = vay(S, "117", g, d, a, f);
            const h = Math.sign(tb(cua(p, "GRIP"), 0) - tb(cua(p, "WHITE"), 0));
            const day0 = Math.max(...cua(p, "WHITE").map((q) => q[1]));
            const mat = cua(p, "GRIP").filter((q) => q[1] < day0 - 1);
            expect(mat.length, `${g} ${d} ${a} ${f}: mặt`).toBeGreaterThanOrEqual(8);
            expect(h, `${g} ${d} ${a} ${f}: quay`).toBe(d === "down" ? -1 : 1);
          }
  });
});

describe("mũ 79-81", () => {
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
        ...TP.MA_MU_TP25,
      ].map((m) => mu(S, m, d));
      expect(new Set(het.map((p) => JSON.stringify(p))).size, d).toBe(81);
      for (const m of TP.MA_MU_TP25) {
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

  it.each(CO)("%s: nét riêng: voi con / sứa biển / sư tử con", (_i, S) => {
    const cao = (p: Diem[]) => Math.min(...p.map((q) => q[1]));
    for (const d of DRAWN_DIRS) {
      for (const m of TP.MA_MU_TP25) {
        const p = frameLayers(S, { ...(LOOKS as any).nu, mu: m, toc: 3 }, d, "idle", 0).parts as any; // prettier-ignore
        expect(p.hairBack.tu, `${m} ${d}: giấu búi tóc`).toBeGreaterThan(0);
      }
      const T = headTileSize(S);
      const hangX = (p: Diem[], y: number) => p.filter((q) => q[1] === y);
      const rong = (p: Diem[]) => Math.max(...p.map((q) => q[0])) - Math.min(...p.map((q) => q[0]));
      const truoc = !d.startsWith("up");
      const tc = ["down_right", "right"].includes(d) ? 1 : 0;
      // 79: hai tai lòng hồng chìa hai bên, vòi có viền sẫm thò xuống dưới vành, ngà trắng, mắt
      const vo = mu(S, "79", d);
      const xam = cua(vo, "MAIN");
      expect(xam.length, `${d}: da`).toBeGreaterThanOrEqual(98);
      if (truoc) {
        expect(cua(vo, "SUB").length, `${d}: lòng tai`).toBeGreaterThanOrEqual(10);
        expect(cua(vo, "WHITE").length, `${d}: ngà`).toBeGreaterThanOrEqual(3);
        expect(cua(vo, "GRIP").length, `${d}: mắt`).toBe(d === "right" ? 1 : 2);
        const voi = hangX(vo, day(vo));
        if (d !== "right") {
          const giuaV = Math.round(tb(voi, 0));
          expect(cua(vo.filter((q) => q[0] === giuaV && q[1] < day(vo)), "MAIN").filter((q) => q[2] === dai("MAIN")[0]).length, `${d}: vòi sáng`).toBeGreaterThanOrEqual(6); // prettier-ignore
        }
        expect(voi.length, `${d}: vòi thò xuống`).toBeLessThanOrEqual(3);
        expect(tb(voi, 0) + 0.5 - T.ox, `${d}: vòi`).toBeGreaterThanOrEqual(d === "right" ? 6 : -1); // prettier-ignore
      } else expect(cua(vo, "SUB").length, `${d}: chóp đuôi`).toBe(3);
      if (d !== "right") expect(rong(vo) - rong(hangX(vo, day(xam) - (truoc ? 2 : 1))), `${d}: tai chìa`).toBeGreaterThanOrEqual(2); // prettier-ignore
      // 80: chuông tròn đốm trắng, viền màu dưới, tua rủ quá mép chuông
      const su = mu(S, "80", d);
      const [chuong, vien] = [cua(su, "MAIN"), cua(su, "SUB")];
      const vanh = day(chuong) + 3;
      expect(cua(su, "WHITE").length, `${d}: đốm`).toBeGreaterThanOrEqual(9);
      expect(vien.filter((q) => q[1] <= vanh).length, `${d}: viền`).toBeGreaterThanOrEqual(49);
      const tua = vien.filter((q) => q[1] > vanh + 1);
      const cot = [...new Set(tua.map((q) => q[0]))].sort((a, b) => a - b);
      expect(cot.filter((x, i) => !i || x > cot[i - 1]! + 1), `${d}: số tua`).toHaveLength(truoc ? 2 : 4); // prettier-ignore
      expect(day(tua) - vanh, `${d}: tua dài`).toBeGreaterThanOrEqual(8);
      if (d === "right") expect(tb(tua, 0), `${d}: tua sau gáy`).toBeLessThan(T.ox - 3);
      // 81: bờm nhiều hơn mặt, mép trên thành múi; mặt vàng, mắt mũi sẫm, mõm trắng; sau lưng chỉ có bờm
      const st = mu(S, "81", d);
      const [bom, mt] = [cua(st, "SUB"), cua(st, "MAIN")];
      expect(bom.length, `${d}: bờm`).toBeGreaterThanOrEqual(80);
      const dinhB = Array.from({ length: T.w }, (_, x) => Math.min(...st.filter((q) => q[0] === x).map((q) => q[1]))).filter((y) => y < 99); // prettier-ignore
      expect(dinhB.filter((y, i) => i && i < dinhB.length - 1 && y > dinhB[i - 1]! && dinhB.slice(i).some((z) => z < y)).length, `${d}: múi bờm`).toBeGreaterThanOrEqual(2); // prettier-ignore
      if (truoc) {
        expect(mt.length, `${d}: mặt`).toBeGreaterThanOrEqual(tc ? 24 : 32);
        expect(cua(st, "GRIP").length, `${d}: mắt mũi`).toBeGreaterThanOrEqual(2);
        expect(cua(st, "WHITE").length, `${d}: mõm`).toBeGreaterThanOrEqual(3);
        expect(day(cua(st, "WHITE")), d).toBeGreaterThan(cao(mt) + 3);
      } else expect(mt, `${d}: mặt`).toHaveLength(0);
    }
  });
});

describe("áo choàng 51-52", () => {
  it.each(CO)(
    "%s: MỌI khung: không chạm mép, chỉ màu quy ước, khác nhau và khác món đợt ba tới hai mươi bốn",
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
          ...TP.MA_CHOANG_TP25,
        ].map((m) => lop(S, { choang: m }, g, d, a, f, "cloak"));
        {
          const ds = ch;
          // nằm ngửa chỉ còn thấy cổ áo choàng: hai món cùng kiểu cổ được trùng (màu nhuộm vẫn khác)
          // ngồi thiền nhìn thẳng: vạt chỉ lộ vài điểm nền, hình ở lưng không thấy
          if (a !== "die" && !(a === "meditate" && d === "down"))
            expect(new Set(ds.map((p) => JSON.stringify(p))).size, nhan).toBe(47);
          for (const p of ds.slice(45))
            for (const q of p) if (!ok.has(q[2])) expect.fail(`${nhan} #${q[2].toString(16)}`);
        }
        for (const p of ch.slice(45))
          for (const [x, y] of p)
            if (x === 0 || x === S.W - 1 || y === 0) expect.fail(`choàng ${nhan} (${x},${y})`);
      });
    },
    60000,
  );

  it.each(CO)("%s: mũ liền một khối (kề cạnh) ở mọi hướng, không có hạt rời ngoài vỏ", (_i, S) => {
    for (const d of [...DRAWN_DIRS, "down_right", "up_right"])
      for (const m of TP.MA_MU_TP25) {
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
      for (const m of TP.MA_MU_TP25) {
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

  it.each(CO)("%s: MU-79 góc chéo trước: hai mắt nằm trong mặt, không đè viền tai", (_i, S) => {
    for (const d of ["down", "down_right"]) {
      const p = diem(muTile(S, d, "79").paint());
      const mat = cua(p, "GRIP");
      expect(mat, d).toHaveLength(2);
      // hai ô kề ngang mỗi mắt đều là da sáng của mặt hoặc vòi, không phải viền sẫm hay lòng tai
      for (const [x, y] of mat)
        for (const i of [-1, 1]) {
          // 40x52: mặt chỉ rộng bảy điểm nên phía ngoài mắt xa được là viền mặt, nhưng không được là tai
          const xaNho = S.W < 48 && i > 0 && x === Math.max(...mat.map((q) => q[0]));
          const ke = p.find((q) => q[0] === x + i && q[1] === y);
          const ok = dai("MAIN").slice(0, xaNho ? 4 : 3);
          expect(ke && ok.includes(ke[2]), `${d} mắt (${x},${y}) ${i}`).toBe(true);
        }
    }
  });

  it.each(CO)("%s: góc chéo trước: vòi voi, mũi sư tử dời về phía quay", (_i, S) => {
    const tbx = (m: string, d: string, r: string) => tb(cua(diem(muTile(S, d, m).paint()), r), 0);
    // ngà kẹp hai bên vòi, mõm trắng dưới mũi sư tử
    for (const m of ["79", "81"]) expect(tbx(m, "down_right", "WHITE"), m).toBeGreaterThan(tbx(m, "down", "WHITE") + 0.9); // prettier-ignore
  });

  it.each(CO)("%s: nét riêng: mặt cáo / cá mập", (_i, S) => {
    for (const g of GIOI) {
      const J = skeleton(S, g, "up", "idle", 0) as any;
      const ch = (m: number) => lop(S, { choang: m }, g, "up", "idle", 0, "cloak").filter((q) => q[1] > J.shC.y + 6); // prettier-ignore
      const cao = (p: Diem[]) => Math.min(...p.map((q) => q[1]));
      const hang = (p: Diem[], y: number) =>
        p.filter((q) => q[1] === y).sort((a, b) => a[0] - b[0]);
      const cum = (p: Diem[]) => p.filter((q, i) => !i || q[0] > p[i - 1]![0] + 1).length;
      // 51: hai tai nhọn tách nhau, lòng tai và mắt sẫm, hai má trắng, mũi đen ở chót cằm
      const ho = ch(51);
      const [long, ma, net] = [cua(ho, "SUB"), cua(ho, "WHITE"), cua(ho, "GRIP")];
      const xh = tb(ma, 0);
      expect(long.length, `${g} lông`).toBeGreaterThanOrEqual(66);
      expect(hang(long, day(ma) - 9).filter((q) => Math.abs(q[0] - xh) < 2), `${g} hai tai`).toHaveLength(0); // prettier-ignore
      for (const h of [-1, 1]) {
        const ben = (p: Diem[]) => p.filter((q) => (q[0] - xh) * h > 0);
        expect(ben(ma).length, `${g} má ${h}`).toBeGreaterThanOrEqual(21);
        expect(ben(net).filter((q) => q[1] < cao(ma)).length, `${g} lòng tai ${h}`).toBeGreaterThanOrEqual(6); // prettier-ignore
        expect(ben(net).filter((q) => Math.abs(q[1] - cao(ma)) <= 1 && Math.abs(q[0] - xh) < 6).length, `${g} mắt ${h}`).toBeGreaterThanOrEqual(3); // prettier-ignore
      }
      const mui = net.filter((q) => q[1] >= day(ma));
      expect(mui.length, `${g} mũi`).toBeGreaterThanOrEqual(4);
      expect(Math.abs(tb(mui, 0) - xh), `${g} mũi giữa`).toBeLessThan(1);
      expect(hang(ma, day(ma) - 1).length, `${g} cằm nhọn`).toBeLessThan(
        hang(ma, cao(ma) + 2).length,
      );
      // 52: vây nhọn trên đỉnh, họng sẫm, răng hàm trên và hàm dưới đan vào họng, hai mắt
      const cm = ch(52);
      const [lung, rang, hong] = [cua(cm, "SUB"), cua(cm, "WHITE"), cua(cm, "GRIP")];
      expect(lung.length, `${g} lưng`).toBeGreaterThanOrEqual(64);
      const mieng = hong.filter((q) => q[1] > cao(rang));
      expect(mieng.length, `${g} họng`).toBeGreaterThanOrEqual(34);
      expect(cum(hang(mieng, cao(mieng))), `${g} răng trên`).toBeGreaterThanOrEqual(4);
      expect(cum(hang(mieng, day(mieng))), `${g} răng dưới`).toBeGreaterThanOrEqual(5);
      expect(cum(hang(mieng, Math.round(tb(mieng)))), `${g} họng liền`).toBeLessThanOrEqual(3);
      expect(
        hong.filter((q) => q[1] < cao(rang)),
        `${g} mắt`,
      ).toHaveLength(2);
      expect(hang(lung, cao(lung) + 1).length, `${g} vây nhọn`).toBeLessThan(hang(lung, cao(lung) + 4).length); // prettier-ignore
    }
  });
});

describe("thẻ duyệt và tệp sinh", () => {
  it("tờ lớp và thẻ đã commit đúng bằng đầu ra của mã; gói game chưa có tệp nào của lô", () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "trang-phuc-25-"));
    try {
      writeTrangPhuc25(path.join(dir, "lop"));
      for (const S of SZ) {
        const [a, b] = [path.join(dir, "lop", S.id), repo(`docs/art/ngoai-hinh/trang-phuc-25/${S.id}`)]; // prettier-ignore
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
      writeTrangPhuc25TuLam(dir);
      const doc = (d: string) =>
        JSON.parse(fs.readFileSync(path.join(d, "manifest.json"), "utf-8"));
      const [moi, cu] = [doc(dir), doc(repo("docs/art/tu-lam"))];
      const the = theTrangPhuc25() as any[];
      expect(the.map((t) => t.ma)).toEqual([
        "YP-115", "YP-116", "YP-117", "YP-118", "MU-79", "MU-80", "MU-81", "AC-51", "AC-52",
      ]); // prettier-ignore
      for (const t of the) {
        expect(cu.ma[t.ma]).toEqual(moi.ma[t.ma]);
        expect(t.chu_thich.length, t.ma).toBeLessThanOrEqual(200);
        expect(t.chu_thich).not.toContain("undefined");
        expect(
          fs
            .readFileSync(repo(`docs/art/tu-lam/${t.ma}/T.png`))
            .equals(fs.readFileSync(path.join(dir, t.ma, "T.png"))),
          `${t.ma} lệch: chạy node client/scripts/avatar/the-trang-phuc-25.mjs`,
        ).toBe(true);
      }
    } finally {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  }, 60000);
});
