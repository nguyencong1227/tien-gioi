// Lô ngoại hình mười tám (QUYET_DINH_M3 mục 100.4, #2830): kiểu tóc 89-92, mặt 87-90, phụ kiện 71-74, ngoại hình vũ khí 76-79.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { COSMETICS } from "../../../shared/src/cosmetics";
import { composeFrame, LOOKS } from "./compose.mjs";
import { MA_MAT_MOI, MA_TOC_MOI } from "./dau-moi.mjs";
import { MA_MAT_MOI_2, MA_TOC_MOI_2 } from "./dau-moi-2.mjs";
import { DRAWN_DIRS, GENDERS, SHEET_ANIMS, writeLo18 } from "./gen-avatar.mjs";
import { kiemTile, MA_KIEM } from "./kiem.mjs";
import { headTileSize, MARKER, RAMP, weaponTile } from "./layers.mjs";
import { MA_KIEM_LO_3, MA_MAT_LO_3, MA_TOC_LO_3 } from "./lo-3.mjs";
import { MA_KIEM_LO_4, MA_MAT_LO_4, MA_PHU_KIEN_4, MA_TOC_LO_4 } from "./lo-4.mjs";
import { MA_KIEM_LO_5, MA_MAT_LO_5, MA_PHU_KIEN_5, MA_TOC_LO_5 } from "./lo-5.mjs";
import { MA_KIEM_LO_6, MA_MAT_LO_6, MA_PHU_KIEN_6, MA_TOC_LO_6 } from "./lo-6.mjs";
import { MA_KIEM_LO_7, MA_MAT_LO_7, MA_PHU_KIEN_7, MA_TOC_LO_7 } from "./lo-7.mjs";
import { MA_KIEM_LO_8, MA_MAT_LO_8, MA_PHU_KIEN_8, MA_TOC_LO_8 } from "./lo-8.mjs";
import { MA_KIEM_LO_10, MA_MAT_LO_10, MA_PHU_KIEN_10, MA_TOC_LO_10 } from "./lo-10.mjs";
import { MA_KIEM_LO_11, MA_MAT_LO_11, MA_PHU_KIEN_11, MA_TOC_LO_11 } from "./lo-11.mjs";
import { MA_KIEM_LO_12, MA_MAT_LO_12, MA_PHU_KIEN_12, MA_TOC_LO_12 } from "./lo-12.mjs";
import { MA_KIEM_LO_13, MA_MAT_LO_13, MA_PHU_KIEN_13, MA_TOC_LO_13 } from "./lo-13.mjs";
import { MA_KIEM_LO_14, MA_MAT_LO_14, MA_PHU_KIEN_14, MA_TOC_LO_14 } from "./lo-14.mjs";
import { MA_KIEM_LO_15, MA_MAT_LO_15, MA_PHU_KIEN_15, MA_TOC_LO_15 } from "./lo-15.mjs";
import { MA_KIEM_LO_16, MA_MAT_LO_16, MA_PHU_KIEN_16, MA_TOC_LO_16 } from "./lo-16.mjs";
import { MA_KIEM_LO_17, MA_MAT_LO_17, MA_PHU_KIEN_17, MA_TOC_LO_17 } from "./lo-17.mjs";
import * as LO18 from "./lo-18.mjs";
import { MA_KIEM_LO_9, MA_MAT_LO_9, MA_PHU_KIEN_9, MA_TOC_LO_9 } from "./lo-9.mjs";
import { MA_MAT, matTile } from "./mat.mjs";
import { MA_PHU_KIEN_2, phuKienLayer2 } from "./phu-kien-2.mjs";
import { MA_PHU_KIEN_3 } from "./phu-kien-3.mjs";
import { SIZES, skeleton } from "./rig.mjs";
import { MA_SHOP } from "./shop.mjs";
import { theLo18, writeLo18TuLam } from "./the-lo-18.mjs";
import { MA_TOC, tocLay, tocSau, tocTruoc } from "./toc.mjs";

const { KIEM_LO_18, KIEM_LO_18_MAU, MA_KIEM_LO_18, MA_MAT_LO_18, MA_PHU_KIEN_18, MA_TOC_LO_18, PHU_KIEN_18, PHU_KIEN_18_MAU, TOC_LO_18 } = LO18 as any; // prettier-ignore
const repo = (rel: string) => fileURLToPath(new URL(`../../../${rel}`, import.meta.url));
const SZ = Object.values(SIZES as Record<string, any>);
const CO = SZ.map((s) => [s.id, s] as const);
const dai = (r: string) => (MARKER as any)[(RAMP as any)[r]] as number[];
type Diem = [x: number, y: number, mau: number];
/** Điểm của một lớp, gốc ở (ox, oy). */
function diem(s: any, ox = 0, oy = 0): Diem[] {
  const o: Diem[] = [];
  for (let y = 0; y < s.h; y++)
    for (let x = 0; x < s.w; x++) if (s.alpha(x, y)) o.push([x - ox, y - oy, s.rgb(x, y)]);
  return o;
}
const cua = (p: Diem[], ...r: string[]) => p.filter((q) => r.some((k) => dai(k).includes(q[2])));
const dau = (S: any, L: any) => {
  const T = headTileSize(S);
  return diem(L.paint(), T.ox, T.oy);
};
const sau = (S: any, m: number, d = "up", lay = 0) => dau(S, tocSau(S, d, lay, m));
const truoc = (S: any, m: number, d = "down") => dau(S, tocTruoc(S, d, m));
const TOC_HET = [
  ...MA_TOC,
  ...MA_TOC_MOI,
  ...MA_TOC_MOI_2,
  ...MA_TOC_LO_3,
  ...MA_TOC_LO_4,
  ...MA_TOC_LO_5,
  ...MA_TOC_LO_6,
  ...MA_TOC_LO_7,
  ...MA_TOC_LO_8,
  ...MA_TOC_LO_9,
  ...MA_TOC_LO_10,
  ...MA_TOC_LO_11,
  ...MA_TOC_LO_12,
  ...MA_TOC_LO_13,
  ...MA_TOC_LO_14,
  ...MA_TOC_LO_15,
  ...MA_TOC_LO_16,
  ...MA_TOC_LO_17,
  ...MA_TOC_LO_18,
];
const MAT_HET = [
  ...MA_MAT,
  ...MA_MAT_MOI,
  ...MA_MAT_MOI_2,
  ...MA_MAT_LO_3,
  ...MA_MAT_LO_4,
  ...MA_MAT_LO_5,
  ...MA_MAT_LO_6,
  ...MA_MAT_LO_7,
  ...MA_MAT_LO_8,
  ...MA_MAT_LO_9,
  ...MA_MAT_LO_10,
  ...MA_MAT_LO_11,
  ...MA_MAT_LO_12,
  ...MA_MAT_LO_13,
  ...MA_MAT_LO_14,
  ...MA_MAT_LO_15,
  ...MA_MAT_LO_16,
  ...MA_MAT_LO_17,
  ...MA_MAT_LO_18,
];
const tb = (p: Diem[], i: 0 | 1) => p.reduce((a, q) => a + q[i] + 0.5, 0) / p.length;
/** Số cụm điểm liền nhau (8 hướng). */
const cum = (p: Diem[]) => {
  const con = new Set(p.map((q) => `${q[0]},${q[1]}`));
  let n = 0;
  while (con.size) {
    n++;
    const cho = [[...con][0]!];
    while (cho.length) {
      const c = cho.pop()!;
      if (!con.delete(c)) continue;
      const [x, y] = c.split(",").map(Number) as [number, number];
      for (const i of [-1, 0, 1]) for (const j of [-1, 0, 1]) cho.push(`${x + i},${y + j}`);
    }
  }
  return n;
};

it("mã nối tiếp các lô trước, chưa có trong `COSMETICS`, mỗi giới hai kiểu tóc, mỗi vũ khí / phụ kiện một cặp màu", () => {
  expect(MA_TOC_LO_18).toEqual([89, 90, 91, 92]);
  expect(MA_KIEM_LO_18).toEqual(["76", "77", "78", "79"]);
  expect(Object.keys(KIEM_LO_18_MAU)).toEqual(MA_KIEM_LO_18);
  expect(MA_MAT_LO_18).toEqual([87, 88, 89, 90]);
  expect(MA_PHU_KIEN_18).toEqual(["71", "72", "73", "74"]);
  expect(Object.keys(PHU_KIEN_18_MAU)).toEqual(MA_PHU_KIEN_18);
  for (const [o, ds] of [
    ["hair", MA_TOC_LO_18],
    ["weaponSkin", MA_KIEM_LO_18.map(Number)],
    ["face", MA_MAT_LO_18],
    ["accessory", MA_PHU_KIEN_18.map(Number)],
  ] as const)
    for (const c of COSMETICS.filter((k) => k.slot === o)) expect(ds).not.toContain(c.code);
  for (const g of ["nam", "nu"])
    expect(Object.values(TOC_LO_18).filter((d: any) => d.cho === g)).toHaveLength(2);
  const id = [...Object.values(KIEM_LO_18), ...Object.values(PHU_KIEN_18)].map((d: any) => d.id);
  expect(new Set([...id, ...COSMETICS.map((c) => c.id)]).size).toBe(id.length + COSMETICS.length);
});

describe("kiểu tóc 89-92", () => {
  it.each(CO)("%s: khác mọi kiểu khác ở mọi hướng; không cắt ở mép ô; chỉ màu quy ước", (_i, S) => {
    const T = headTileSize(S);
    const ok = new Set(["HAIR", "SUB", "GOLD", "LIP", "WHITE", "GRIP"].flatMap(dai));
    const loi: string[] = [];
    for (const d of DRAWN_DIRS) {
      const hinh = TOC_HET.map((m) =>
        Buffer.from(composeFrame(S, { ...LOOKS.nam, toc: m }, d, "idle", 0).data).toString(
          "base64",
        ),
      );
      expect(new Set(hinh).size, d).toBe(TOC_HET.length);
      for (const m of MA_TOC_LO_18)
        for (const p of [sau(S, m, d), sau(S, m, d, 1), truoc(S, m, d)])
          for (const [x, y, c] of p) {
            const [u, v] = [x + T.ox, y + T.oy];
            if (!ok.has(c) || u < 1 || u > T.w - 2 || v < 1 || v > T.h - 2)
              loi.push(`kiểu ${m} ${d} (${x},${y})`);
          }
    }
    expect(loi).toEqual([]);
  });

  it.each(CO)("%s: góc chéo: món trên đầu không bẹp quá nửa so với nhìn thẳng", (_i, S) => {
    const rong = (p: Diem[]) => Math.max(...p.map((q) => q[0])) - Math.min(...p.map((q) => q[0])) + 1; // prettier-ignore
    for (const m of MA_TOC_LO_18) {
      const mon = (p: Diem[]) => rong(cua(p, "GOLD", "WHITE", "SUB").filter((q) => q[1] < -S.headR * 0.9)); // prettier-ignore
      const thang = mon(truoc(S, m));
      expect(mon(truoc(S, m, "down_right")), `${m} trước`).toBeGreaterThan(thang * 0.5);
      expect(mon(dau(S, tocLay(S, "up_right", 0, m))), `${m} sau`).toBeGreaterThan(thang * 0.5);
    }
  });

  it.each(CO)("%s: góc chéo: ngọn nến còn đủ sắc vàng, không chỉ còn que nâu", (_i, S) => {
    const chot = (p: Diem[]) => {
      const day = Math.min(...p.map((q) => q[1]));
      return p.filter((q) => dai("GOLD").slice(0, 2).includes(q[2]) && q[1] < day + 3).length; // sắc tối là viền
    };
    expect(chot(truoc(S, 90, "down_right")), "trước").toBeGreaterThanOrEqual(1);
    expect(chot(dau(S, tocLay(S, "up_right", 0, 90))), "sau").toBeGreaterThanOrEqual(1);
  });

  it.each(CO)("%s: không kiểu nào che mắt của mặt nào", (_i, S) => {
    for (const d of ["down", "right"])
      for (const t of MA_TOC_LO_18) {
        const toc = new Set(truoc(S, t, d).map((q) => `${q[0]},${q[1]}`));
        for (const f of MAT_HET)
          for (const [x, y] of cua(dau(S, matTile(S, d, 0, f)), "EYE"))
            if ((f !== 9 || y > 0) && toc.has(`${x},${y}`)) expect.fail(`tóc ${t} mặt ${f} ${d}`);
      }
  });

  it.each(CO)("%s: nét riêng của từng kiểu", (_i, S) => {
    const cao = (p: Diem[]) => Math.min(...p.map((q) => q[1]));
    const be = (p: Diem[], y: number) => p.filter((q) => q[1] === y).length;
    for (const [lay, huong] of [
      [(m: number) => truoc(S, m), 1],
      [(m: number) => sau(S, m), -1],
    ] as const) {
      // 89: hai cánh màu dây lệch cao thấp hai bên trục vàng, chân đế vàng rộng dần
      const cc = lay(89).map(([a, b, c]) => [(a + 0.5) * huong - 0.5, b, c] as Diem);
      const [canh, truc] = [cua(cc, "SUB"), cua(cc, "GOLD")];
      const [trai, phai] = [-1, 1].map((h) => canh.filter((q) => (q[0] + 0.5) * h > 1)) as [Diem[], Diem[]]; // prettier-ignore
      expect(trai.length).toBeGreaterThanOrEqual(20);
      expect(phai.length).toBeGreaterThanOrEqual(20);
      expect(tb(trai, 1)).toBeLessThan(tb(phai, 1) - 1);
      const de = Math.max(...truc.map((q) => q[1]));
      expect(be(truc, de)).toBeGreaterThanOrEqual(7);
      expect(be(truc, de - 3)).toBeLessThanOrEqual(1);
      // 90: thân nến trắng to thẳng đứng (trên dưới bằng nhau) trên đĩa vàng rộng hơn, lửa vàng cao hơn bấc
      const nen = lay(90);
      const bac = cua(nen, "GRIP");
      const [sap, vang] = [cua(nen, "WHITE"), cua(nen, "GOLD")];
      expect(bac).toHaveLength(1);
      const than = sap.filter((q) => q[1] > bac[0]![1]);
      const lua = vang.filter((q) => q[1] < bac[0]![1]);
      expect(than.length).toBeGreaterThanOrEqual(20);
      expect(lua.length).toBeGreaterThanOrEqual(7);
      const [tren, duoi] = [Math.min, Math.max].map((f) => f(...than.map((q) => q[1])));
      expect(be(than, tren!)).toBeGreaterThanOrEqual(5);
      expect(be(than, duoi!)).toBe(be(than, tren!));
      const dia = vang.filter((q) => q[1] > bac[0]![1]);
      expect(Math.max(...dia.map((q) => be(dia, q[1])))).toBeGreaterThan(be(than, tren!)); // prettier-ignore
      // 91: cổ trắng cao mảnh ở một bên, mỏ vàng chìa ra ngoài cổ, thân rộng phía sau, gợn nước dưới cùng (hướng nào đầu cũng quay sang phải)
      const nga = lay(91).map(([a, b, c]) => [-a - 1, b, c] as Diem); // đầu luôn quay phải, lật để đo
      const [minh, mo] = [cua(nga, "WHITE"), cua(nga, "GOLD")];
      const dau = minh.filter((q) => q[1] < cao(minh) + 3);
      expect(minh.length).toBeGreaterThanOrEqual(89);
      for (const q of dau) expect(q[0]).toBeLessThan(-1);
      expect(mo.length).toBeGreaterThanOrEqual(3);
      expect(Math.max(...mo.map((q) => q[0]))).toBeLessThan(Math.min(...dau.map((q) => q[0])) + 2);
      expect(be(minh, cao(minh) + 7)).toBeGreaterThan(be(minh, cao(minh) + 4));
      const nuoc = cua(nga, "SUB");
      expect(nuoc.length).toBeGreaterThanOrEqual(12);
      expect(cao(nuoc)).toBeGreaterThan(cao(minh) + 7);
      // 92: nơ hai cánh trên cùng, chuông vàng loe dần xuống, quả lắc sẫm dưới miệng chuông
      const linh = lay(92);
      const [no, chuong] = [cua(linh, "SUB"), cua(linh, "GOLD")];
      expect(cum(no.filter((q) => q[1] === cao(no)))).toBe(2);
      expect(cao(no)).toBeLessThan(cao(chuong));
      const mieng = Math.max(...chuong.map((q) => q[1]));
      expect(be(chuong, mieng)).toBeGreaterThanOrEqual(9);
      expect(be(chuong, cao(chuong))).toBeLessThanOrEqual(3);
      expect(cua(linh, "GRIP").filter((q) => q[1] === mieng + 1).length).toBeGreaterThanOrEqual(1);
    }
  });
});

describe("khuôn mặt 87-90", () => {
  const mat = (S: any, m: number, d = "down", nham = 0) => dau(S, matTile(S, d, nham, m));
  it.each(CO)(
    "%s: khác nhau, nhắm mắt hết sắc mắt, chỉ màu quy ước, không lọt ra ngoài mặt",
    (_i, S) => {
      const ok = new Set(
        ["HAIR", "EYE", "WHITE", "LIP", "GOLD", "SKIN", "GRIP", "STEEL"].flatMap(dai),
      );
      for (const d of ["down", "right"]) {
        const h = MAT_HET.map((m) => JSON.stringify(mat(S, m, d)));
        expect(new Set(h).size, d).toBe(MAT_HET.length);
        const co = (m: number) =>
        new Set(diem(composeFrame(S, { ...LOOKS.nam, toc: 12, mat: m, kiem: null }, d, "idle", 0)).map((q) => `${q[0]},${q[1]}`)); // prettier-ignore
        const goc = co(1);
        for (const m of MA_MAT_LO_18) {
          expect(cua(mat(S, m, d), "EYE").length + cua(mat(S, m, d), "GRIP", "GOLD", "LIP").length, `${m} ${d}`).toBeGreaterThan(0); // prettier-ignore
          expect(cua(mat(S, m, d, 1), "EYE"), `${m} ${d}`).toEqual([]);
          for (const q of [...mat(S, m, d), ...mat(S, m, d, 1)]) expect(ok.has(q[2])).toBe(true);
          expect(
            [...co(m)].filter((k) => !goc.has(k)),
            `mặt ${m} ${d}`,
          ).toEqual([]);
        }
      }
      for (const m of MA_MAT_LO_18) expect(mat(S, m, "up")).toEqual([]);
    },
  );

  it.each(CO)("%s: nét riêng: mặt đỏ / kính loá / mắt lửa / búp bê", (_i, S) => {
    const my = Math.round(S.headR * 0.62);
    // 87: gần kín mặt là sắc đỏ, vẫn còn con ngươi, mày xếch: đầu ngoài cao hơn đầu trong
    const matDo = mat(S, 87);
    expect(cua(matDo, "LIP").length).toBeGreaterThanOrEqual(90);
    expect(cua(matDo, "EYE").length).toBeGreaterThanOrEqual(2);
    const may = cua(matDo, "HAIR").filter((q) => q[1] < 0 && q[0] >= 0);
    const [trong, ngoai] = [Math.min, Math.max].map((f) => f(...may.map((q) => q[0])));
    const hang = (x: number) => Math.min(...may.filter((q) => q[0] === x).map((q) => q[1]));
    expect(hang(ngoai!)).toBeLessThan(hang(trong!));
    // 88: hai tròng trắng rời nhau, mỗi tròng nằm trọn trong gọng sẫm, gọng nối liền nhau qua mũi
    const kinh = mat(S, 88);
    const [trang, gong] = [cua(kinh, "WHITE"), cua(kinh, "GRIP")];
    expect(cua(kinh, "EYE")).toEqual([]);
    expect(cum(trang)).toBe(2);
    expect(cum(gong)).toBe(1);
    expect(trang.length).toBeGreaterThanOrEqual(8);
    for (const q of trang) for (const [i, j] of [[0, 1], [0, -1], [1, 0], [-1, 0]] as const) expect([...trang, ...gong].some((v) => v[0] === q[0] + i && v[1] === q[1] + j)).toBe(true); // prettier-ignore
    // 89: tròng mắt vàng dưới mi sẫm, lửa đỏ vàng phía trên mi, ngọn chếch ra ngoài
    const lua = mat(S, 89);
    expect(cua(lua, "EYE")).toEqual([]);
    for (const h of [-1, 1]) {
      const p = lua.filter((q) => (q[0] + 0.5) * h > 0);
      const mi = cua(p, "GRIP");
      expect(mi).toHaveLength(3);
      expect(cua(p, "GOLD").filter((q) => q[1] > mi[0]![1]).length).toBeGreaterThanOrEqual(2);
      const ngon = cua(p, "LIP", "GOLD").filter((q) => q[1] < mi[0]![1]);
      expect(ngon.length).toBeGreaterThanOrEqual(6);
      const dinh = ngon.filter((q) => q[1] === Math.min(...ngon.map((v) => v[1])));
      expect(tb(dinh, 0) * h).toBeGreaterThan(tb(ngon, 0) * h);
    }
    // 90: hai khuy đen có đốm sáng, đường miệng dài có đúng hai mũi chỉ dọc, má hồng hai bên
    const bup = mat(S, 90);
    const khuy = cua(bup, "GRIP");
    expect(cum(khuy)).toBe(2);
    expect(khuy.length).toBeGreaterThanOrEqual(10);
    expect(cua(bup, "WHITE")).toHaveLength(2);
    const chi = cua(bup, "LIP").filter((q) => q[2] === dai("LIP")[3]);
    expect(chi.filter((q) => q[1] === my).length).toBe(6);
    expect(chi.filter((q) => q[1] !== my).length).toBe(4);
    const ma = cua(bup, "LIP").filter((q) => q[2] === dai("LIP")[0]);
    for (const h of [-1, 1]) expect(ma.filter((q) => (q[0] + 0.5) * h > 2).length).toBeGreaterThanOrEqual(1); // prettier-ignore
  });
});

describe("phụ kiện 71-74", () => {
  const ve = (S: any, m: string, g: string, d: string, a = "idle", f = 0) =>
    diem(phuKienLayer2(S, skeleton(S, g, d, a, f), m).paint());
  it.each(CO)(
    "%s: MỌI khung: không chạm mép, không đè mặt, chỉ màu quy ước, còn thấy, khác nhau",
    (_i, S) => {
      const ok = new Set(["MAIN", "SUB", "WHITE", "GOLD", "GRIP"].flatMap(dai));
      const loi: string[] = [];
      for (const g of GENDERS)
        for (const d of DRAWN_DIRS)
          for (const [a, n] of Object.entries(SHEET_ANIMS))
            for (let f = 0; f < (n as number); f++) {
              const { x: ax, y: ay } = (skeleton(S, g, d, a, f) as any).headAnchor;
              const moi = MA_PHU_KIEN_18.map((m: string) => ve(S, m, g, d, a, f)) as Diem[][];
              // so trùng với món cũ ở khung đầu mỗi động tác, còn mọi khung chỉ xét bốn món mới cho nhẹ máy
              const cu = f ? [] : [
                ...MA_PHU_KIEN_2,
                ...MA_PHU_KIEN_3,
                ...MA_PHU_KIEN_4,
                ...MA_PHU_KIEN_5,
                ...MA_PHU_KIEN_6,
                ...MA_PHU_KIEN_7,
                ...MA_PHU_KIEN_8,
                ...MA_PHU_KIEN_9,
                ...MA_PHU_KIEN_10,
                ...MA_PHU_KIEN_11,
                ...MA_PHU_KIEN_12,
                ...MA_PHU_KIEN_13,
                ...MA_PHU_KIEN_14,
                ...MA_PHU_KIEN_15,
                ...MA_PHU_KIEN_16,
                ...MA_PHU_KIEN_17,
              ].map((m) => ve(S, m, g, d, a, f)); // prettier-ignore
              const het = [...cu, ...moi].map((p) => JSON.stringify(p));
              expect(new Set(het).size).toBe(f ? 4 : 68);
              moi.forEach((p, i) => {
                const nhan = `${MA_PHU_KIEN_18[i]} ${g} ${d} ${a} ${f}`;
                if (p.length < 9) loi.push(`${nhan}: còn ${p.length} điểm`);
                for (const [x, y, c] of p) {
                  if (!ok.has(c)) loi.push(`${nhan}: màu ${c.toString(16)}`);
                  if (x === 0 || x === S.W - 1 || y === 0 || y === S.H - 1) loi.push(`${nhan}: mép ${x},${y}`); // prettier-ignore
                  if (d !== "up" && Math.hypot(x + 0.5 - ax, y + 0.5 - ay) < S.headR * 0.6)
                    loi.push(`${nhan}: mặt ${x},${y}`);
                }
              });
            }
      expect(loi.slice(0, 12)).toEqual([]);
    },
  );

  it.each(CO)("%s: nét riêng: cừu con / cánh chuồn / đảo bay / thảm bay", (_i, S) => {
    const cao = (p: Diem[]) => Math.min(...p.map((q) => q[1]));
    const thap = (p: Diem[]) => Math.max(...p.map((q) => q[1]));
    for (const g of GENDERS)
      for (const d of DRAWN_DIRS) {
        const nhan = `${g} ${d}`;
        const J = skeleton(S, g, d, "idle", 0) as any;
        const nhip = (m: string) => [0, 1, 2, 3, 4, 5].map((f) => ve(S, m, g, d, "walk", f));
        for (const m of MA_PHU_KIEN_18)
          expect(new Set(nhip(m).map((p) => JSON.stringify(p))).size, `${m} ${nhan}: động theo nhịp`).toBeGreaterThan(1); // prettier-ignore
        const lung = d === "up" || d === "up_right";
        // 71: lông trắng là phần lớn thân, đứng sát đất bên chân; chuông vàng và mặt nâu khi thấy mặt
        const cuu = ve(S, "71", g, d);
        expect(thap(cuu), nhan).toBe(S.ground - 1);
        expect(cao(cuu), nhan).toBeGreaterThan(J.hipC.y);
        expect(cua(cuu, "WHITE").length, nhan).toBeGreaterThanOrEqual(40);
        expect(cua(cuu, "GOLD").length, `${nhan}: chuông`).toBe(lung ? 0 : 1);
        if (!lung) expect(cua(cuu, "MAIN").length, `${nhan}: mặt`).toBeGreaterThanOrEqual(13);
        expect(Math.abs(tb(cuu, 0) - J.hipC.x), nhan).toBeGreaterThan(8);
        // 72: mỗi bên hai cánh tách nhau ở chót, cánh trên cao hơn cánh dưới; nhìn ngang chỉ sau lưng
        const chuon = ve(S, "72", g, d);
        for (const h of d === "right" ? [-1] : [-1, 1]) {
          const p = chuon.filter((q) => (q[0] + 0.5 - J.hipC.x) * h > 9);
          const xaNhat = Math.max(...p.map((q) => (q[0] + 0.5 - J.hipC.x) * h));
          expect(cum(p.filter((q) => (q[0] + 0.5 - J.hipC.x) * h > xaNhat * 0.75)), `${nhan} cánh ${h}`).toBe(2); // prettier-ignore
          expect(cua(p, "SUB").length, `${nhan} gân ${h}`).toBeGreaterThanOrEqual(26);
          expect(cua(p, "WHITE").length, `${nhan} loá ${h}`).toBeGreaterThanOrEqual(20);
        }
        if (d === "right")
          expect(
            chuon.filter((q) => q[0] > J.hipC.x + 3),
            nhan,
          ).toEqual([]);
        // 73: cỏ xanh trên, đá nâu dưới thon dần, mái vàng và thác trắng ở phía xa đầu
        const dao = ve(S, "73", g, d);
        const [co, thac] = [cua(dao, "MAIN"), cua(dao, "WHITE")];
        // bỏ thân cây (cùng màu đá) nằm trên thảm cỏ
        const da = cua(dao, "SUB").filter((q) => q[1] > thap(co));
        expect(tb(co, 1), nhan).toBeLessThan(tb(da, 1));
        const nuaDa = (cao(da) + thap(da)) / 2;
        expect(da.filter((q) => q[1] < nuaDa).length, nhan).toBeGreaterThan(da.filter((q) => q[1] > nuaDa).length + 3); // prettier-ignore
        const xa = (p: Diem[]) => Math.abs(tb(p, 0) - J.headAnchor.x);
        expect(xa(thac), `${nhan} thác`).toBeGreaterThan(xa(da));
        expect(xa(cua(dao, "GOLD")), `${nhan} mái`).toBeGreaterThan(xa(co));
        expect(thap(thac), nhan).toBeGreaterThan(thap(co) + 2);
        // 74: thảm đỏ viền vàng chìa đều hai bên chân, dẹt, sát đất, không phủ lên giữa thân
        const tham = ve(S, "74", g, d);
        for (const h of [-1, 1]) {
          const p = tham.filter((q) => (q[0] + 0.5 - J.hipC.x) * h > 7);
          expect(cua(p, "MAIN").length, `${nhan} thảm ${h}`).toBeGreaterThanOrEqual(9);
          expect(cua(p, "GOLD").length, `${nhan} viền ${h}`).toBeGreaterThanOrEqual(18);
        }
        expect(thap(tham) - cao(tham), nhan).toBeLessThanOrEqual(8);
        expect(thap(tham), nhan).toBeGreaterThanOrEqual(S.ground - 2);
        expect(tham.filter((q) => Math.abs(q[0] + 0.5 - J.hipC.x) < 3 && q[1] < S.ground - 4), nhan).toEqual([]); // prettier-ignore
      }
  });
});

describe("ngoại hình vũ khí 76-79", () => {
  const o = (S: any, m: string, a = 0) => {
    const t = kiemTile(S, a, m).paint() as any;
    return diem(t, t.w / 2, t.h / 2);
  };
  it.each(CO)(
    "%s: đủ tám góc khác nhau, trong ô, mũi ngang mũi mẫu L0, khác mọi vũ khí cũ, chỉ màu quy ước",
    (_i, S) => {
      const ok = new Set(["MAIN", "SUB", "GOLD", "WHITE", "GRIP"].flatMap(dai));
      const n = weaponTile(S, 0).w;
      const mui = Math.max(...diem(weaponTile(S, 0).paint(), n / 2, n / 2).map((q) => q[0]));
      const het = [
        ...MA_KIEM,
        ...MA_SHOP.weaponSkin!,
        ...MA_KIEM_LO_3,
        ...MA_KIEM_LO_4,
        ...MA_KIEM_LO_5,
        ...MA_KIEM_LO_6,
        ...MA_KIEM_LO_7,
        ...MA_KIEM_LO_8,
        ...MA_KIEM_LO_9,
        ...MA_KIEM_LO_10,
        ...MA_KIEM_LO_11,
        ...MA_KIEM_LO_12,
        ...MA_KIEM_LO_13,
        ...MA_KIEM_LO_14,
        ...MA_KIEM_LO_15,
        ...MA_KIEM_LO_16,
        ...MA_KIEM_LO_17,
        ...MA_KIEM_LO_18,
      ];
      expect(new Set(het.map((m) => JSON.stringify(o(S, m)))).size).toBe(het.length);
      for (const m of MA_KIEM_LO_18) {
        const goc = Array.from({ length: 8 }, (_, a) => o(S, m, a));
        expect(new Set(goc.map((p) => JSON.stringify(p))).size, m).toBe(8);
        goc.forEach((p, a) => {
          for (const [x, y, c] of p)
            if (!ok.has(c) || Math.max(Math.abs(x + 0.5), Math.abs(y + 0.5)) > n / 2 - 1)
              expect.fail(`${m} góc ${a} (${x},${y}) #${c.toString(16)}`);
        });
        expect(Math.abs(Math.max(...o(S, m).map((q) => q[0])) - mui), `${m}: mũi`).toBeLessThan(2);
      }
    },
  );

  it.each(CO)("%s: nét riêng: lồng đèn / vợt / xương cá / que kem", (_i, S) => {
    const luoi = (m: string) => o(S, m).filter((q) => q[0] > 3);
    const max = (p: Diem[], i: 0 | 1) => Math.max(...p.map((q) => q[i]));
    const min = (p: Diem[], i: 0 | 1) => Math.min(...p.map((q) => q[i]));
    const rong = (p: Diem[]) => max(p, 1) - min(p, 1) + 1;
    // 76: thân đỏ phình giữa hai đai vàng, lòng đèn vàng sáng ở giữa
    const den = luoi("76");
    const than = cua(den, "MAIN");
    const giua = (min(than, 0) + max(than, 0)) / 2;
    const be = (p: Diem[], x: number) => rong(p.filter((q) => Math.abs(q[0] - x) <= 0.5));
    expect(be(than, Math.round(giua))).toBeGreaterThan(be(than, min(than, 0)));
    expect(cua(den, "GOLD").filter((q) => q[0] > max(than, 0)).length).toBeGreaterThanOrEqual(6);
    expect(cua(den, "GOLD").filter((q) => Math.abs(q[0] - giua) < 2).length).toBeGreaterThanOrEqual(12); // prettier-ignore
    // 77: lưới hai màu đan xen (điểm kề ngang luôn khác màu) nằm trong vành gỗ
    const vot = luoi("77");
    const luoiVot = cua(vot, "MAIN", "WHITE");
    const vanh = cua(vot, "SUB");
    for (const c of ["MAIN", "WHITE"]) expect(cua(vot, c).length).toBeGreaterThanOrEqual(37);
    expect(max(vanh, 0)).toBeGreaterThan(max(luoiVot, 0));
    expect(rong(vanh)).toBeGreaterThan(rong(luoiVot));
    expect(luoiVot.filter((q) => luoiVot.some((v) => v[1] === q[1] && v[0] === q[0] + 1 && v[2] === q[2]))).toEqual([]); // prettier-ignore
    // 78: từ hai hàng xương dăm rời nhau mỗi phía, một con mắt ở đầu mũi
    const ca = luoi("78");
    const mat = cua(ca, "GRIP");
    const xuong = cua(ca, "WHITE");
    const dau = Math.min(...mat.map((q) => q[0]));
    expect(mat.length).toBeGreaterThanOrEqual(1);
    const song = (min(xuong, 1) + max(xuong, 1)) / 2;
    for (const h of [-1, 1]) {
      const dam = xuong.filter((q) => (q[1] - song) * h > 1.5 && q[0] < dau - 1);
      expect(cum(dam)).toBeGreaterThanOrEqual(2);
    }
    // 79: thân hồng bo tròn, nửa xa phủ sô cô la, vệt loá trên phần hồng
    const kem = luoi("79");
    const [hong, nau] = [cua(kem, "MAIN"), cua(kem, "SUB")];
    expect(tb(nau, 0)).toBeGreaterThan(tb(hong, 0) + 3);
    expect(Math.min(hong.length, nau.length)).toBeGreaterThanOrEqual(37);
    expect(be(kem, max(kem, 0))).toBeLessThan(rong(kem));
    expect(cua(kem, "WHITE").length).toBeGreaterThanOrEqual(8);
  });
});

it("tờ lớp và thẻ đã commit đúng bằng đầu ra của mã; gói game chưa có tệp nào của lô", () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "lo-18-"));
  try {
    writeLo18(path.join(dir, "lop"));
    for (const S of SZ) {
      const [a, b] = [path.join(dir, "lop", S.id), repo(`docs/art/ngoai-hinh/lo-18/${S.id}`)];
      const ds = fs.readdirSync(a).sort();
      expect(ds).toHaveLength(4 * 2 + 4 + 4 * 2 + 4);
      expect(fs.readdirSync(b).sort()).toEqual(ds);
      for (const f of ds) {
        expect(
          fs.readFileSync(path.join(b, f)).equals(fs.readFileSync(path.join(a, f))),
          `${S.id}/${f} lệch: chạy node client/scripts/avatar/gen-avatar.mjs`,
        ).toBe(true);
        expect(fs.existsSync(repo(`client/public/assets/avatar/${S.id}/${f}`)), f).toBe(false);
      }
    }
    writeLo18TuLam(dir);
    const doc = (d: string) => JSON.parse(fs.readFileSync(path.join(d, "manifest.json"), "utf-8"));
    const [moi, cu] = [doc(dir), doc(repo("docs/art/tu-lam"))];
    const the = theLo18() as any[];
    expect(the.map((t) => t.ma)).toEqual([
      ...MA_TOC_LO_18.map((m: number) => `TOC-${m}`),
      ...MA_MAT_LO_18.map((m: number) => `MAT-${m}`),
      ...MA_PHU_KIEN_18.map((m) => `PK-${m}`),
      ...MA_KIEM_LO_18.map((m: string) => `VK-${m.padStart(2, "0")}`),
    ]);
    for (const t of the) {
      expect(cu.ma[t.ma]).toEqual(moi.ma[t.ma]);
      expect(t.chu_thich.length, t.ma).toBeLessThanOrEqual(200);
      expect(t.chu_thich).not.toContain("undefined");
      expect(
        fs
          .readFileSync(repo(`docs/art/tu-lam/${t.ma}/T.png`))
          .equals(fs.readFileSync(path.join(dir, t.ma, "T.png"))),
        `${t.ma} lệch: chạy node client/scripts/avatar/the-lo-18.mjs`,
      ).toBe(true);
    }
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
}, 60000);
