// Lô ngoại hình ba mươi ba (QUYET_DINH_M3 mục 100.4, #2830): kiểu tóc 149-152, mặt 147-150, phụ kiện 131-134, ngoại hình vũ khí 136-139.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { COSMETICS } from "../../../shared/src/cosmetics";
import { composeFrame, frameLayers, LOOKS } from "./compose.mjs";
import { MA_MAT_MOI, MA_TOC_MOI } from "./dau-moi.mjs";
import { MA_MAT_MOI_2, MA_TOC_MOI_2 } from "./dau-moi-2.mjs";
import { DRAWN_DIRS, GENDERS, SHEET_ANIMS, writeLo33 } from "./gen-avatar.mjs";
import { kiemTile, MA_KIEM } from "./kiem.mjs";
import { DONG_TAC, tuThe } from "./dong-tac.mjs";
import { khungCua, NHOM } from "./goi-v2.mjs";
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
import { MA_KIEM_LO_18, MA_MAT_LO_18, MA_PHU_KIEN_18, MA_TOC_LO_18 } from "./lo-18.mjs";
import { MA_KIEM_LO_19, MA_MAT_LO_19, MA_PHU_KIEN_19, MA_TOC_LO_19 } from "./lo-19.mjs";
import { MA_KIEM_LO_20, MA_MAT_LO_20, MA_PHU_KIEN_20, MA_TOC_LO_20 } from "./lo-20.mjs";
import { MA_KIEM_LO_21, MA_MAT_LO_21, MA_PHU_KIEN_21, MA_TOC_LO_21 } from "./lo-21.mjs";
import { MA_KIEM_LO_22, MA_MAT_LO_22, MA_PHU_KIEN_22, MA_TOC_LO_22 } from "./lo-22.mjs";
import { MA_KIEM_LO_23, MA_MAT_LO_23, MA_PHU_KIEN_23, MA_TOC_LO_23 } from "./lo-23.mjs";
import { MA_KIEM_LO_24, MA_MAT_LO_24, MA_PHU_KIEN_24, MA_TOC_LO_24 } from "./lo-24.mjs";
import { MA_KIEM_LO_25, MA_MAT_LO_25, MA_PHU_KIEN_25, MA_TOC_LO_25 } from "./lo-25.mjs";
import { MA_KIEM_LO_26, MA_MAT_LO_26, MA_PHU_KIEN_26, MA_TOC_LO_26 } from "./lo-26.mjs";
import { MA_KIEM_LO_27, MA_MAT_LO_27, MA_PHU_KIEN_27, MA_TOC_LO_27 } from "./lo-27.mjs";
import { MA_KIEM_LO_28, MA_MAT_LO_28, MA_PHU_KIEN_28, MA_TOC_LO_28 } from "./lo-28.mjs";
import { MA_KIEM_LO_29, MA_MAT_LO_29, MA_PHU_KIEN_29, MA_TOC_LO_29 } from "./lo-29.mjs";
import { MA_KIEM_LO_30, MA_MAT_LO_30, MA_PHU_KIEN_30, MA_TOC_LO_30 } from "./lo-30.mjs";
import { MA_KIEM_LO_31, MA_MAT_LO_31, MA_PHU_KIEN_31, MA_TOC_LO_31 } from "./lo-31.mjs";
import { MA_KIEM_LO_32, MA_MAT_LO_32, MA_PHU_KIEN_32, MA_TOC_LO_32 } from "./lo-32.mjs";
import * as LO33 from "./lo-33.mjs";
import { MA_KIEM_LO_9, MA_MAT_LO_9, MA_PHU_KIEN_9, MA_TOC_LO_9 } from "./lo-9.mjs";
import { MA_MAT, matTile } from "./mat.mjs";
import { MA_PHU_KIEN_2, phuKienLayer2 } from "./phu-kien-2.mjs";
import { MA_PHU_KIEN_3 } from "./phu-kien-3.mjs";
import { SIZES, skeleton } from "./rig.mjs";
import { MA_SHOP } from "./shop.mjs";
import { theLo33, writeLo33TuLam } from "./the-lo-33.mjs";
import { MA_TOC, tocLay, tocSau, tocTruoc } from "./toc.mjs";

const { KIEM_LO_33, KIEM_LO_33_MAU, MA_KIEM_LO_33, MA_MAT_LO_33, MA_PHU_KIEN_33, MA_TOC_LO_33, PHU_KIEN_33, PHU_KIEN_33_MAU, TOC_LO_33 } = LO33 as any; // prettier-ignore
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
  ...MA_TOC_LO_19,
  ...MA_TOC_LO_20,
  ...MA_TOC_LO_21,
  ...MA_TOC_LO_22,
  ...MA_TOC_LO_23,
  ...MA_TOC_LO_24,
  ...MA_TOC_LO_25,
  ...MA_TOC_LO_26,
  ...MA_TOC_LO_27,
  ...MA_TOC_LO_28,
  ...MA_TOC_LO_29,
  ...MA_TOC_LO_30,
  ...MA_TOC_LO_31,
  ...MA_TOC_LO_32,
  ...MA_TOC_LO_33,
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
  ...MA_MAT_LO_19,
  ...MA_MAT_LO_20,
  ...MA_MAT_LO_21,
  ...MA_MAT_LO_22,
  ...MA_MAT_LO_23,
  ...MA_MAT_LO_24,
  ...MA_MAT_LO_25,
  ...MA_MAT_LO_26,
  ...MA_MAT_LO_27,
  ...MA_MAT_LO_28,
  ...MA_MAT_LO_29,
  ...MA_MAT_LO_30,
  ...MA_MAT_LO_31,
  ...MA_MAT_LO_32,
  ...MA_MAT_LO_33,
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

/** Số đoạn liền nhau trên hàng (trục 1) hay cột (trục 0) thứ `v`. */
const doan = (p: Diem[], v: number, truc: 0 | 1 = 1) => {
  const X = new Set(p.filter((q) => q[truc] === v).map((q) => q[1 - truc]!));
  return [...X].filter((x) => !X.has(x - 1)).length;
};
const hang = (p: Diem[], truc: 0 | 1 = 1) => [...new Set(p.map((q) => q[truc]))].sort((a, b) => a - b); // prettier-ignore

it("mã nối tiếp các lô trước, chưa có trong `COSMETICS`, mỗi giới hai kiểu tóc, mỗi vũ khí / phụ kiện một cặp màu", () => {
  expect(MA_TOC_LO_33).toEqual([149, 150, 151, 152]);
  expect(MA_KIEM_LO_33).toEqual(["136", "137", "138", "139"]);
  expect(Object.keys(KIEM_LO_33_MAU)).toEqual(MA_KIEM_LO_33);
  expect(MA_MAT_LO_33).toEqual([147, 148, 149, 150]);
  expect(MA_PHU_KIEN_33).toEqual(["131", "132", "133", "134"]);
  expect(Object.keys(PHU_KIEN_33_MAU)).toEqual(MA_PHU_KIEN_33);
  for (const [o, ds] of [
    ["hair", MA_TOC_LO_33],
    ["weaponSkin", MA_KIEM_LO_33.map(Number)],
    ["face", MA_MAT_LO_33],
    ["accessory", MA_PHU_KIEN_33.map(Number)],
  ] as const)
    for (const c of COSMETICS.filter((k) => k.slot === o)) expect(ds).not.toContain(c.code);
  for (const g of ["nam", "nu"])
    expect(Object.values(TOC_LO_33).filter((d: any) => d.cho === g)).toHaveLength(2);
  const id = [...Object.values(KIEM_LO_33), ...Object.values(PHU_KIEN_33)].map((d: any) => d.id);
  expect(new Set([...id, ...COSMETICS.map((c) => c.id)]).size).toBe(id.length + COSMETICS.length);
});

describe("kiểu tóc 149-152", () => {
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
      for (const m of MA_TOC_LO_33)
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
    for (const m of MA_TOC_LO_33) {
      const mon = (p: Diem[]) => rong(cua(p, "GOLD", "WHITE", "SUB").filter((q) => q[1] < -S.headR * 0.9)); // prettier-ignore
      const thang = mon(truoc(S, m));
      expect(mon(truoc(S, m, "down_right")), `${m} trước`).toBeGreaterThan(thang * 0.5);
      expect(mon(dau(S, tocLay(S, "up_right", 0, m))), `${m} sau`).toBeGreaterThan(thang * 0.5);
    }
  });

  it.each(CO)("%s: góc chéo: bảo toàn khối địa cầu, hướng dương, lều, bánh kếp", (_i, S) => {
    const rongC = (p: Diem[]) => Math.max(...hang(p, 0)) - Math.min(...hang(p, 0));
    for (const lay of [
      (m: number, d: boolean) => truoc(S, m, d ? "down_right" : "down"),
      (m: number, d: boolean) => dau(S, tocLay(S, d ? "up_right" : "up", 0, m)),
    ]) {
      const mon = (m: number, d: boolean) => cua(lay(m, d), "GOLD", "WHITE", "SUB");
      for (const m of MA_TOC_LO_33) {
        const [cheo, thang] = [mon(m, true), mon(m, false)];
        expect(rongC(cheo), `${m}: không phình`).toBeLessThanOrEqual(rongC(thang));
        expect(cheo.length, `${m}: đủ khối`).toBeGreaterThan(thang.length * 0.75);
      }
      // đất liền còn trên quả cầu, lều còn cờ và sọc, bánh còn đủ sốt
      expect(cua(lay(149, true), "GOLD").length, "đất liền và đế").toBeGreaterThanOrEqual(38);
      expect(cua(lay(151, true), "GOLD").length, "cờ").toBeGreaterThanOrEqual(20);
      expect(cua(lay(152, true), "SUB").length, "sốt").toBeGreaterThanOrEqual(26);
    }
  });
  it.each(CO)("%s: không kiểu nào che mắt của mặt nào", (_i, S) => {
    for (const d of ["down", "right"])
      for (const t of MA_TOC_LO_33) {
        const toc = new Set(truoc(S, t, d).map((q) => `${q[0]},${q[1]}`));
        for (const f of MAT_HET)
          for (const [x, y] of cua(dau(S, matTile(S, d, 0, f)), "EYE"))
            if ((f !== 9 || y > 0) && toc.has(`${x},${y}`)) expect.fail(`tóc ${t} mặt ${f} ${d}`);
      }
  });

  it.each(CO)("%s: nét riêng của từng kiểu", (_i, S) => {
    const cao = (p: Diem[]) => Math.min(...p.map((q) => q[1]));
    const LAY = [(m: number) => truoc(S, m), (m: number) => sau(S, m)];
    for (const lay of LAY) {
      const day = (p: Diem[]) => Math.max(...p.map((q) => q[1]));
      const truocMat = lay === LAY[0];
      const beY = (p: Diem[], y: number) => { const v = p.filter((q) => q[1] === y).map((q) => q[0]); return v.length ? Math.max(...v) - Math.min(...v) + 1 : 0; }; // prettier-ignore
      // 149: quả cầu tròn (giữa rộng hơn hai đầu) màu phụ, hai mảng đất vàng trên cầu, đế vàng dưới cùng
      const dc = lay(149);
      const [bien, vangD] = [cua(dc, "SUB"), cua(dc, "GOLD")];
      expect(bien.length, "biển").toBeGreaterThanOrEqual(69);
      const de = vangD.filter((q) => q[1] >= day(bien) - 1);
      const dat = vangD.filter((q) => q[1] < day(bien) - 1 && q[2] === dai("GOLD")[0]);
      expect(dat.length, "đất liền").toBeGreaterThanOrEqual(19);
      expect(cum(dat), "hai mảng đất").toBeGreaterThanOrEqual(2);
      expect(beY(vangD, day(vangD)), "đế").toBeGreaterThanOrEqual(7);
      expect(de.length, "đế dưới cầu").toBeGreaterThanOrEqual(15);
      const yG = Math.round((cao(bien) + day(bien)) / 2);
      expect(beY(bien, yG), "cầu tròn").toBeGreaterThan(beY(bien, cao(bien)) + 3);
      expect(new Set(bien.map((q) => q[2])).size, "cầu có sáng tối").toBeGreaterThanOrEqual(3);
      // 150: vành cánh vàng, nhuỵ sẫm lốm đốm giữa hoa (nhìn trước), hai lá màu phụ hai bên cuống
      const hd = lay(150);
      const [canh, nhuy, la] = [cua(hd, "GOLD"), cua(hd, "GRIP"), cua(hd, "SUB")];
      expect(canh.length, "cánh").toBeGreaterThanOrEqual(63);
      for (const h of [-1, 1]) expect(la.filter((q) => (q[0] + 0.5 - tb(canh, 0)) * h > 2).length, `lá ${h}`).toBeGreaterThanOrEqual(9); // prettier-ignore
      expect(day(la), "lá dưới hoa").toBeGreaterThan(tb(canh, 1));
      expect(cum(la), "hai lá rời").toBeGreaterThanOrEqual(2);
      // 151: mái lều dốc từ nóc xuống rộng dần, sọc trắng, cờ vàng trên nóc lệch một bên cột
      const le = lay(151);
      const [vai, soc, co] = [cua(le, "SUB"), cua(le, "WHITE"), cua(le, "GOLD")];
      expect(vai.length, "vải").toBeGreaterThanOrEqual(34);
      expect(soc.length, "sọc").toBeGreaterThanOrEqual(12);
      expect(co.length, "cờ").toBeGreaterThanOrEqual(22);
      expect(co.filter((q) => q[2] !== dai("GOLD")[3]).length, "lòng cờ").toBeGreaterThanOrEqual(2);
      expect(day(co), "cờ trên nóc").toBeLessThan(cao(vai) + 3);
      expect(beY(vai, day(vai)), "mái xoè").toBeGreaterThanOrEqual(beY(vai, cao(vai) + 2) + 6);
      expect((tb(co, 0) - tb(vai, 0)) * (truocMat ? 1 : -1), "cờ bay một phía").toBeGreaterThan(
        0.5,
      );
      // 152: bánh vàng hai sắc xếp lớp, sốt màu phụ phủ trên và chảy xuống, bơ trắng trên cùng, đĩa trắng dưới
      const kp = lay(152);
      const [banh, sotB, trang] = [cua(kp, "GOLD"), cua(kp, "SUB"), cua(kp, "WHITE")];
      expect(banh.length, "bánh").toBeGreaterThanOrEqual(58);
      expect(sotB.length, "sốt").toBeGreaterThanOrEqual(29);
      const lop = hang(banh).map((y) => banh.filter((q) => q[1] === y && q[2] === dai("GOLD")[0]).length > 5); // prettier-ignore
      expect(
        lop.filter((v, i) => i > 0 && v !== lop[i - 1]).length,
        "lớp bánh",
      ).toBeGreaterThanOrEqual(4);
      expect(cao(trang), "bơ trên cùng").toBeLessThanOrEqual(cao(sotB));
      expect(beY(trang, day(trang)), "đĩa").toBeGreaterThanOrEqual(13);
      expect(
        beY(trang, day(trang)),
        "đĩa hẹp, không thò xuống dưới lọn tóc bên",
      ).toBeLessThanOrEqual(13);
      expect(day(trang), "đĩa dưới bánh").toBeGreaterThanOrEqual(day(banh));
      const giot = sotB.filter((q) => q[1] > cao(banh) + 1 && q[2] !== dai("SUB")[3]);
      expect(giot.length, "sốt chảy").toBeGreaterThanOrEqual(3);
      expect(tb(sotB, 1), "sốt ở nửa trên").toBeLessThan(tb(banh, 1));
      const cuaL = cua(le, "GRIP");
      if (truocMat) {
        expect(nhuy.length, "nhuỵ").toBeGreaterThanOrEqual(24);
        expect(Math.abs(tb(nhuy, 0) - tb(canh, 0)), "nhuỵ giữa hoa").toBeLessThan(1);
        expect(canh.filter((q) => q[1] > cao(nhuy) && q[1] < day(nhuy) && q[0] > Math.min(...hang(nhuy, 0)) && q[0] < Math.max(...hang(nhuy, 0))).length, "hạt trong nhuỵ").toBeGreaterThanOrEqual(7); // prettier-ignore
        expect(cuaL.length, "cửa lều").toBeGreaterThanOrEqual(17);
        expect(cum(cuaL), "một cửa").toBe(1);
        expect(beY(cuaL, day(cuaL)), "cửa rộng dần").toBeGreaterThan(beY(cuaL, cao(cuaL)));
      } else for (const p of [nhuy, cuaL]) expect(p, "sau lưng").toEqual([]);
    }
  });
});

describe("khuôn mặt 147-150", () => {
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
        for (const m of MA_MAT_LO_33) {
          expect(cua(mat(S, m, d), "EYE").length + cua(mat(S, m, d), "GRIP", "GOLD", "LIP").length, `${m} ${d}`).toBeGreaterThan(0); // prettier-ignore
          expect(cua(mat(S, m, d, 1), "EYE"), `${m} ${d}`).toEqual([]);
          for (const q of [...mat(S, m, d), ...mat(S, m, d, 1)]) expect(ok.has(q[2])).toBe(true);
          expect(
            [...co(m)].filter((k) => !goc.has(k)),
            `mặt ${m} ${d}`,
          ).toEqual([]);
        }
      }
      for (const m of MA_MAT_LO_33) expect(mat(S, m, "up")).toEqual([]);
    },
  );

  it.each(CO)("%s: nét riêng: bia bắn / lửa / bọ rùa / đầu lâu", (_i, S) => {
    const max = (p: Diem[], i: 0 | 1) => Math.max(...p.map((q) => q[i]));
    const min = (p: Diem[], i: 0 | 1) => Math.min(...p.map((q) => q[i]));
    const thuong = mat(S, 1);
    const moiY = min(cua(thuong, "LIP"), 1);
    // bốn mặt nạ kín chừa đúng tròng mắt ở mọi hướng
    for (const m of MA_MAT_LO_33)
      for (const d of ["down", "right", "down_right"])
        expect(cua(mat(S, m, d), "EYE"), `${m} ${d}: tròng mắt`).toEqual(cua(mat(S, 1, d), "EYE"));
    const giua = (p: Diem[]) => p.filter((q) => q[0] === 0 || q[0] === -1);
    // 147, 148: ngay cạnh mắt là nền trắng, vòng đỏ và lửa không dính mắt
    const mucM = cua(thuong, "EYE");
    for (const m of [147, 148])
      for (const [x, y] of mucM)
        for (const i of [-1, 1])
          expect(cua(mat(S, m), "LIP", "GOLD").some((q) => q[0] === x + i && q[1] === y), `${m} (${x + i},${y})`).toBe(false); // prettier-ignore
    // 147: hồng tâm đỏ giữa mặt, vòng trắng bao quanh, vòng đỏ ngoài qua trán, má, cằm
    const bia = mat(S, 147);
    const [doB, trangB] = [cua(bia, "LIP"), cua(bia, "WHITE")];
    expect(doB.length, "vòng đỏ").toBeGreaterThanOrEqual(12);
    expect(trangB.length, "vòng trắng").toBeGreaterThanOrEqual(78);
    const cot = giua(bia).filter((q) => q[0] === 0).sort((p, q) => p[1] - q[1]).map((q) => dai("LIP").includes(q[2])); // prettier-ignore
    expect(
      cot.filter((v, i) => i > 0 && v !== cot[i - 1]).length,
      "đổi màu dọc giữa mặt",
    ).toBeGreaterThanOrEqual(3);
    const tamB = doB.filter((q) => Math.abs(q[0] + 0.5) < 2 && Math.abs(q[1] - moiY) < 3);
    expect(tamB.length, "hồng tâm").toBeGreaterThanOrEqual(2);
    // 148: nền đỏ trán sẫm, chân lửa vàng ở cằm, hai lưỡi bên nhọn cao hơn lưỡi giữa
    const lua = mat(S, 148);
    const [doL, vangL] = [cua(lua, "LIP"), cua(lua, "GOLD")];
    expect(doL.length, "nền đỏ").toBeGreaterThanOrEqual(68);
    expect(vangL.length, "lửa vàng").toBeGreaterThanOrEqual(12);
    expect(new Set(vangL.map((q) => q[2])).size, "lửa hai sắc").toBe(2);
    expect(doL.filter((q) => q[2] === dai("LIP")[2]).length, "trán sẫm").toBeGreaterThanOrEqual(32);
    expect(tb(vangL, 1), "lửa dưới nền").toBeGreaterThan(tb(doL, 1) + 1);
    for (const h of [-1, 1]) {
      const luoi = vangL.filter((q) => (q[0] + 0.5) * h > 2);
      expect(luoi.length, `lưỡi bên ${h}`).toBeGreaterThanOrEqual(3);
      expect(min(luoi, 1), `lưỡi bên ${h} cao`).toBeLessThan(min(giua(vangL), 1));
    }
    // 149: nền đỏ, vạch đen dọc giữa mặt, mỗi má một chấm đen
    const br = mat(S, 149);
    const [doR, denR] = [cua(br, "LIP"), cua(br, "GRIP")];
    expect(doR.length, "cánh đỏ").toBeGreaterThanOrEqual(41);
    const vach = denR.filter((q) => Math.abs(q[0] + 0.5) < 1);
    expect(vach.length, "vạch giữa").toBeGreaterThanOrEqual(13);
    expect(new Set(vach.filter((q) => q[1] > 0).map((q) => q[0])).size, "vạch mảnh").toBe(1);
    for (const h of [-1, 1]) expect(denR.filter((q) => (q[0] + 0.5) * h > 1 && q[1] > max(mucM, 1)).length, `chấm ${h}`).toBe(4); // prettier-ignore
    expect(new Set(doR.map((q) => q[2])).size, "hai cánh hai sắc").toBeGreaterThanOrEqual(2);
    // 150: xương trắng, hai hốc mắt đen quanh tròng, hốc mũi, răng kẻ dọc thành nhiều chiếc
    const dl = mat(S, 150);
    const [xuong, hoc] = [cua(dl, "WHITE"), cua(dl, "GRIP")];
    expect(xuong.length, "xương").toBeGreaterThanOrEqual(59);
    for (const h of [-1, 1]) expect(hoc.filter((q) => (q[0] + 0.5) * h > 1 && q[1] < moiY - 1).length, `hốc ${h}`).toBeGreaterThanOrEqual(10); // prettier-ignore
    expect(giua(hoc).filter((q) => q[1] === moiY - 2).length, "hốc mũi").toBe(2);
    expect(doan(xuong, moiY), "răng").toBeGreaterThanOrEqual(3);
    expect(doan(hoc, moiY), "kẽ răng").toBeGreaterThanOrEqual(3);
  });
});

describe("phụ kiện 131-134", () => {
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
              const moi = MA_PHU_KIEN_33.map((m: string) => ve(S, m, g, d, a, f)) as Diem[][];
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
                ...MA_PHU_KIEN_18,
                ...MA_PHU_KIEN_19,
                ...MA_PHU_KIEN_20,
                ...MA_PHU_KIEN_21,
                ...MA_PHU_KIEN_22,
                ...MA_PHU_KIEN_23,
                ...MA_PHU_KIEN_24,
                ...MA_PHU_KIEN_25,
                ...MA_PHU_KIEN_26,
                ...MA_PHU_KIEN_27,
                ...MA_PHU_KIEN_28,
                ...MA_PHU_KIEN_29,
                ...MA_PHU_KIEN_30,
                ...MA_PHU_KIEN_31,
                ...MA_PHU_KIEN_32,
              ].map((m) => ve(S, m, g, d, a, f)); // prettier-ignore
              const het = [...cu, ...moi].map((p) => JSON.stringify(p));
              expect(new Set(het).size).toBe(f ? 4 : 128);
              moi.forEach((p, i) => {
                const nhan = `${MA_PHU_KIEN_33[i]} ${g} ${d} ${a} ${f}`;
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

  it.each(CO)("%s: chéo sau: bọ rùa không che bàn tay giơ lên khi bổ", (_i, S) => {
    for (const g of GENDERS)
      for (const m of ["134"]) {
        // mọi khung động tác: bọ rùa ở nguyên bên trái, đổi bên giữa đòn thì che bàn tay đang giơ
        for (const a of Object.values(NHOM as Record<string, string[]>).flat())
          for (let f = 0; f < DONG_TAC[a].khung; f++) {
            const { P, ve: v } = khungCua(a, f, "up_right");
            if (v !== "up_right") continue;
            const F = frameLayers(S, { ...LOOKS[g], phuKien: m }, v, a, f, P) as any;
            const p = diem(F.parts.accessory.layer.paint());
            expect(tb(p, 0), `${g} ${a} ${f}: bên trái đầu`).toBeLessThan(F.J.headAnchor.x);
            if (a !== "cast_slam") continue;
            const T = F.J.armR.hand;
            const gan = Math.min(...p.map((q) => Math.hypot(q[0] - T.x, q[1] - T.y)));
            expect(gan, `${m} ${g} ${f}`).toBeGreaterThan(4);
          }
      }
  });

  it.each(CO)("%s: nét riêng: ngựa con / cá sấu con / gà trống / bọ rùa", (_i, S) => {
    const thap = (p: Diem[]) => Math.max(...p.map((q) => q[1]));
    for (const g of GENDERS)
      for (const d of DRAWN_DIRS) {
        const nhan = `${g} ${d}`;
        const J = skeleton(S, g, d, "idle", 0) as any;
        const nhip = (m: string) => [0, 1, 2, 3, 4, 5].map((f) => ve(S, m, g, d, "walk", f));
        for (const m of MA_PHU_KIEN_33)
          expect(new Set(nhip(m).map((p) => JSON.stringify(p))).size, `${m} ${nhan}: động theo nhịp`).toBeGreaterThan(1); // prettier-ignore
        const cao = (p: Diem[]) => Math.min(...p.map((q) => q[1]));
        const xaNg = (p: Diem[]) => Math.abs(tb(p, 0) - J.hipC.x);
        const daiNhip = (m: string, f: (p: Diem[]) => number) => {
          const v = nhip(m).map(f);
          return Math.max(...v) - Math.min(...v);
        };
        // ba con vật sát đất, đầu quay ra ngoài hoặc theo chiều đi
        for (const m of ["131", "132", "133"])
          expect(thap(ve(S, m, g, d)), `${m} ${nhan}`).toBeGreaterThanOrEqual(S.ground - 2);
        const huong = (truoc_: Diem[], sau_: Diem[], ten: string) => {
          if (d !== "right")
            expect(xaNg(truoc_), `${nhan}: ${ten} quay ra`).toBeGreaterThan(xaNg(sau_));
          else expect(tb(truoc_, 0), `${nhan}: ${ten} theo chiều đi`).toBeGreaterThan(tb(sau_, 0));
        };
        // 131: mình nâu, bờm và đuôi màu phụ, mõm trắng ở đầu, hai tai
        const ng = ve(S, "131", g, d);
        const [minhN, bomN, momN] = [cua(ng, "MAIN"), cua(ng, "SUB"), cua(ng, "WHITE")];
        expect(minhN.length, `${nhan}: mình ngựa`).toBeGreaterThanOrEqual(37);
        expect(bomN.length, `${nhan}: bờm và đuôi`).toBeGreaterThanOrEqual(15);
        expect(momN.length, `${nhan}: mõm`).toBe(4);
        expect(cum(bomN), `${nhan}: bờm rời đuôi`).toBe(2);
        expect(doan(ng, cao(ng)), `${nhan}: hai tai`).toBe(2);
        huong(momN, bomN, "mặt ngựa");
        // 132: mình dài hơn cao, răng trắng ở mõm, bụng trắng, gai và lòng miệng màu phụ, miệng há rồi ngậm
        const cs = ve(S, "132", g, d);
        const [minhC, trangC] = [cua(cs, "MAIN"), cua(cs, "WHITE")];
        expect(minhC.length, `${nhan}: mình cá sấu`).toBeGreaterThanOrEqual(36);
        expect(hang(cs, 0).length, `${nhan}: thân dài`).toBeGreaterThan(hang(cs).length + 2);
        expect(trangC.length, `${nhan}: răng và bụng`).toBeGreaterThanOrEqual(12);
        const trongMieng = (p: Diem[]) => cua(p, "SUB").length;
        expect(daiNhip("132", trongMieng), `${nhan}: há ngậm`).toBeGreaterThanOrEqual(3);
        expect(
          Math.min(...nhip("132").map(trongMieng)),
          `${nhan}: gai lưng`,
        ).toBeGreaterThanOrEqual(1);
        huong(
          trangC.filter((q) => q[1] < tb(minhC, 1) + 1),
          minhC,
          "mõm cá sấu",
        );
        // 133: mình vàng, mào và yếm đỏ phía đầu, đuôi đỏ sẫm cong cao phía sau, mỏ và chân vàng
        const gt = ve(S, "133", g, d);
        const [minhG, doG, vangG] = [cua(gt, "MAIN"), cua(gt, "SUB"), cua(gt, "GOLD")];
        expect(minhG.length, `${nhan}: mình gà`).toBeGreaterThanOrEqual(39);
        const mao = doG.filter((q) => q[2] === dai("SUB")[0]);
        const duoi = doG.filter((q) => q[2] === dai("SUB")[2]);
        expect(mao.length, `${nhan}: mào và yếm`).toBeGreaterThanOrEqual(9);
        expect(duoi.length, `${nhan}: đuôi`).toBeGreaterThanOrEqual(10);
        expect(
          vangG.filter((q) => q[1] < tb(minhG, 1)).length,
          `${nhan}: mỏ`,
        ).toBeGreaterThanOrEqual(3);
        expect(
          vangG.filter((q) => q[1] > thap(minhG)).length,
          `${nhan}: chân`,
        ).toBeGreaterThanOrEqual(2);
        expect(cao(duoi), `${nhan}: đuôi cong cao`).toBeLessThan(tb(minhG, 1) - 3);
        huong(mao, duoi, "đầu gà");
        // 134: mai đỏ chấm đen, đầu đen mắt trắng phía trước, cánh màu phụ xoè rồi khép
        const bt = ve(S, "134", g, d);
        expect(cua(bt, "MAIN").length, `${nhan}: mai`).toBeGreaterThanOrEqual(27);
        expect(cua(bt, "GRIP").length, `${nhan}: chấm và đầu`).toBeGreaterThanOrEqual(42);
        expect(cua(bt, "WHITE"), `${nhan}: mắt`).toHaveLength(1);
        expect(
          daiNhip("134", (p) => cua(p, "SUB").length),
          `${nhan}: xoè cánh`,
        ).toBeGreaterThanOrEqual(21);
        expect(daiNhip("134", (p) => tb(cua(p, "SUB"), 1) - tb(cua(p, "MAIN"), 1)), `${nhan}: vỗ cánh`).toBeGreaterThanOrEqual(4); // prettier-ignore
        const dayMai = cua(bt, "MAIN");
        expect(
          hang(dayMai).some((y) => doan(dayMai, y) >= 3),
          `${nhan}: chấm xen mai`,
        ).toBe(true);
        expect(thap(bt), nhan).toBeLessThan(J.hipC.y);
      }
  });
});

describe("ngoại hình vũ khí 136-139", () => {
  const o = (S: any, m: string, a = 0) => {
    const t = kiemTile(S, a, m).paint() as any;
    return diem(t, t.w / 2, t.h / 2);
  };
  it.each(CO)(
    "%s: đủ tám góc khác nhau, trong ô, mũi ngang mũi mẫu L0, khác mọi vũ khí cũ, chỉ màu quy ước",
    (_i, S) => {
      const ok = new Set(["MAIN", "SUB", "GOLD", "WHITE", "GRIP", "STEEL"].flatMap(dai));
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
        ...MA_KIEM_LO_19,
        ...MA_KIEM_LO_20,
        ...MA_KIEM_LO_21,
        ...MA_KIEM_LO_22,
        ...MA_KIEM_LO_23,
        ...MA_KIEM_LO_24,
        ...MA_KIEM_LO_25,
        ...MA_KIEM_LO_26,
        ...MA_KIEM_LO_27,
        ...MA_KIEM_LO_28,
        ...MA_KIEM_LO_29,
        ...MA_KIEM_LO_30,
        ...MA_KIEM_LO_31,
        ...MA_KIEM_LO_32,
        ...MA_KIEM_LO_33,
      ];
      expect(new Set(het.map((m) => JSON.stringify(o(S, m)))).size).toBe(het.length);
      for (const m of MA_KIEM_LO_33) {
        const goc = Array.from({ length: 8 }, (_, a) => o(S, m, a));
        expect(new Set(goc.map((p) => JSON.stringify(p))).size, m).toBe(8);
        goc.forEach((p, a) => {
          for (const [x, y, c] of p)
            if (!ok.has(c) || Math.max(Math.abs(x + 0.5), Math.abs(y + 0.5)) > n / 2 - 1)
              expect.fail(`${m} góc ${a} (${x},${y}) #${c.toString(16)}`);
        });
        // 136 cố ý ngắn hơn mẫu để đâm / bổ không mất đầu tên: chỉ được ngắn hơn, không quá năm điểm
        const lech = Math.max(...o(S, m).map((q) => q[0])) - mui;
        expect(lech, `${m}: mũi`).toBeGreaterThan(m === "136" ? -5 : -2);
        expect(lech, `${m}: mũi`).toBeLessThan(m === "136" ? 0 : 2);
      }
    },
  );

  it.each(CO)("%s: nét riêng: mũi tên / cỏ nến / thỏi son / chuông lắc", (_i, S) => {
    const max = (p: Diem[], i: 0 | 1) => Math.max(...p.map((q) => q[i]));
    const min = (p: Diem[], i: 0 | 1) => Math.min(...p.map((q) => q[i]));
    const rong = (p: Diem[]) => max(p, 1) - min(p, 1) + 1;
    const beX = (p: Diem[], x: number) => rong(p.filter((q) => q[0] === x));
    const o0 = (m: string) => o(S, m).filter((q) => q[0] > 0);
    // 136: cán mảnh, đuôi lông màu phụ hai bên cán, đầu thép nhọn rộng hơn cán
    const mt = o0("136");
    const [canM, long_, thep] = [cua(mt, "MAIN"), cua(mt, "SUB"), cua(mt, "WHITE")];
    expect(canM.length, "cán tên").toBeGreaterThanOrEqual(6);
    expect(long_.length, "lông").toBeGreaterThanOrEqual(6);
    for (const h of [-1, 1]) expect(long_.filter((q) => (q[1] + 0.5) * h > 1).length, `lông ${h}`).toBeGreaterThanOrEqual(3); // prettier-ignore
    const be = S.id === "40x52";
    expect(thep.length, "đầu thép").toBeGreaterThanOrEqual(be ? 20 : 30);
    // đầu thon: đủ rộng để ra ngạnh nhưng không bè như lưỡi xẻng (M, N góp ý ở #3262)
    expect(rong(thep), "đầu rộng").toBe(8);
    expect(beX(thep, max(thep, 0)), "mũi nhọn").toBeLessThan(rong(thep) - 1);
    expect(tb(thep, 0), "lông phía tay").toBeGreaterThan(tb(long_, 0) + 3);
    // 136: đâm và bổ sát mép ô ở bộ động tác mới vẫn còn đầu thép: tô đầu thép sang màu vàng rồi đếm điểm đổi màu
    const goc = KIEM_LO_33["136"].hinh;
    const anh = (z: "S" | "L", a: string, d: string, f: number, to: boolean) => {
      KIEM_LO_33["136"].hinh = (p: unknown) => {
        const r = goc(p);
        return to && r?.[0] === RAMP.WHITE ? [RAMP.GOLD, 3] : r;
      };
      try {
        return composeFrame(SIZES[z], { ...LOOKS.nam, kiem: "136", kiemMau: KIEM_LO_33_MAU[136] }, d, a, f, tuThe(a, f, d)).data; // prettier-ignore
      } finally {
        KIEM_LO_33["136"].hinh = goc;
      }
    };
    for (const z of ["S", "L"] as const)
      for (const [a, d] of [
        ["cast_thrust", "right"],
        ["cast_thrust_cao", "right"],
        ["cast_slam_cao", "down"],
        ["cast_slam_cao", "down_right"],
      ] as const)
        // prettier-ignore
        for (const f of [3, 4, 5]) {
          const [that, to] = [anh(z, a, d, f, false), anh(z, a, d, f, true)];
          let n = 0;
          for (let i = 0; i < that.length; i += 4) if ([0, 1, 2].some((k) => that[i + k] !== to[i + k])) n++;
          expect(n, `${z} ${a} ${d} ${f}: đầu thép`).toBeGreaterThanOrEqual(5);
        }
    // 137: cuống mảnh, bông nâu dài hơn rộng, chót vàng
    const cn = o0("137");
    const [bong, chot] = [cua(cn, "MAIN"), cua(cn, "GOLD")];
    expect(bong.length, "bông").toBeGreaterThanOrEqual(38);
    expect(hang(bong, 0).length, "bông dài").toBeGreaterThan(rong(bong));
    expect(rong(bong), "bông phình").toBeGreaterThanOrEqual(6);
    expect(cua(cn, "SUB").length, "cuống").toBeGreaterThanOrEqual(6);
    expect(chot.length, "chót").toBeGreaterThanOrEqual(1);
    expect(tb(chot, 0), "chót ở đầu").toBeGreaterThan(max(bong, 0) - 1);
    expect(beX(bong, max(bong, 0)), "bông tròn đầu").toBeLessThan(rong(bong));
    // 138: vỏ sẫm, khoen vàng, son màu phụ vát chéo
    const sn = o0("138");
    const [vo, khoen, sonD] = [cua(sn, "MAIN"), cua(sn, "GOLD"), cua(sn, "SUB")];
    expect(vo.length, "vỏ").toBeGreaterThanOrEqual(30);
    expect(khoen.length, "khoen").toBeGreaterThanOrEqual(12);
    expect(sonD.length, "son").toBeGreaterThanOrEqual(10);
    expect(tb(khoen, 0), "khoen giữa").toBeGreaterThan(tb(vo, 0) + 2);
    expect(tb(sonD, 0), "son ở đầu").toBeGreaterThan(tb(khoen, 0) + 1);
    const mepS = [min(sonD, 1), max(sonD, 1)].map((y) => Math.max(...sonD.filter((q) => q[1] === y).map((q) => q[0]))); // prettier-ignore
    expect(Math.abs(mepS[0]! - mepS[1]!), "đầu vát").toBeGreaterThanOrEqual(2);
    // 139: cán gỗ mảnh, thân chuông loe dần, vành sáng, quả lắc thò ra
    const ch = o0("139");
    const [thanC, vanh, canC] = [cua(ch, "MAIN"), cua(ch, "WHITE"), cua(ch, "SUB")];
    expect(thanC.length, "thân chuông").toBeGreaterThanOrEqual(26);
    expect(canC.length, "cán chuông").toBeGreaterThanOrEqual(14);
    expect(vanh.length, "vành").toBeGreaterThanOrEqual(10);
    expect(rong(vanh), "chuông loe").toBeGreaterThan(beX(thanC, min(thanC, 0) + 1) + 3);
    expect(tb(vanh, 0), "vành ở miệng").toBeGreaterThan(tb(thanC, 0) + 1);
    expect(max(ch, 0), "quả lắc thò ra").toBeGreaterThan(max(vanh, 0));
  });
});

it("tờ lớp và thẻ đã commit đúng bằng đầu ra của mã; gói game chưa có tệp nào của lô", () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "lo-33-"));
  try {
    writeLo33(path.join(dir, "lop"));
    for (const S of SZ) {
      const [a, b] = [path.join(dir, "lop", S.id), repo(`docs/art/ngoai-hinh/lo-33/${S.id}`)];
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
    writeLo33TuLam(dir);
    const doc = (d: string) => JSON.parse(fs.readFileSync(path.join(d, "manifest.json"), "utf-8"));
    const [moi, cu] = [doc(dir), doc(repo("docs/art/tu-lam"))];
    const the = theLo33() as any[];
    expect(the.map((t) => t.ma)).toEqual([
      ...MA_TOC_LO_33.map((m: number) => `TOC-${m}`),
      ...MA_MAT_LO_33.map((m: number) => `MAT-${m}`),
      ...MA_PHU_KIEN_33.map((m) => `PK-${m}`),
      ...MA_KIEM_LO_33.map((m: string) => `VK-${m.padStart(2, "0")}`),
    ]);
    for (const t of the) {
      expect(cu.ma[t.ma]).toEqual(moi.ma[t.ma]);
      expect(t.chu_thich.length, t.ma).toBeLessThanOrEqual(200);
      expect(t.chu_thich).not.toContain("undefined");
      expect(
        fs
          .readFileSync(repo(`docs/art/tu-lam/${t.ma}/T.png`))
          .equals(fs.readFileSync(path.join(dir, t.ma, "T.png"))),
        `${t.ma} lệch: chạy node client/scripts/avatar/the-lo-33.mjs`,
      ).toBe(true);
    }
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
}, 60000);
