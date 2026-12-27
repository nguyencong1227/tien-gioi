// Lô ngoại hình ba mươi mốt (QUYET_DINH_M3 mục 100.4, #2830): kiểu tóc 141-144, mặt 139-142, phụ kiện 123-126, ngoại hình vũ khí 128-131.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { COSMETICS } from "../../../shared/src/cosmetics";
import { composeFrame, frameLayers, LOOKS } from "./compose.mjs";
import { MA_MAT_MOI, MA_TOC_MOI } from "./dau-moi.mjs";
import { MA_MAT_MOI_2, MA_TOC_MOI_2 } from "./dau-moi-2.mjs";
import { DRAWN_DIRS, GENDERS, SHEET_ANIMS, writeLo31 } from "./gen-avatar.mjs";
import { kiemTile, MA_KIEM } from "./kiem.mjs";
import { DONG_TAC } from "./dong-tac.mjs";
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
import * as LO31 from "./lo-31.mjs";
import { MA_KIEM_LO_9, MA_MAT_LO_9, MA_PHU_KIEN_9, MA_TOC_LO_9 } from "./lo-9.mjs";
import { MA_MAT, matTile } from "./mat.mjs";
import { MA_PHU_KIEN_2, phuKienLayer2 } from "./phu-kien-2.mjs";
import { MA_PHU_KIEN_3 } from "./phu-kien-3.mjs";
import { SIZES, skeleton } from "./rig.mjs";
import { MA_SHOP } from "./shop.mjs";
import { theLo31, writeLo31TuLam } from "./the-lo-31.mjs";
import { MA_TOC, tocLay, tocSau, tocTruoc } from "./toc.mjs";

const { KIEM_LO_31, KIEM_LO_31_MAU, MA_KIEM_LO_31, MA_MAT_LO_31, MA_PHU_KIEN_31, MA_TOC_LO_31, PHU_KIEN_31, PHU_KIEN_31_MAU, TOC_LO_31 } = LO31 as any; // prettier-ignore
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
  expect(MA_TOC_LO_31).toEqual([141, 142, 143, 144]);
  expect(MA_KIEM_LO_31).toEqual(["128", "129", "130", "131"]);
  expect(Object.keys(KIEM_LO_31_MAU)).toEqual(MA_KIEM_LO_31);
  expect(MA_MAT_LO_31).toEqual([139, 140, 141, 142]);
  expect(MA_PHU_KIEN_31).toEqual(["123", "124", "125", "126"]);
  expect(Object.keys(PHU_KIEN_31_MAU)).toEqual(MA_PHU_KIEN_31);
  for (const [o, ds] of [
    ["hair", MA_TOC_LO_31],
    ["weaponSkin", MA_KIEM_LO_31.map(Number)],
    ["face", MA_MAT_LO_31],
    ["accessory", MA_PHU_KIEN_31.map(Number)],
  ] as const)
    for (const c of COSMETICS.filter((k) => k.slot === o)) expect(ds).not.toContain(c.code);
  for (const g of ["nam", "nu"])
    expect(Object.values(TOC_LO_31).filter((d: any) => d.cho === g)).toHaveLength(2);
  const id = [...Object.values(KIEM_LO_31), ...Object.values(PHU_KIEN_31)].map((d: any) => d.id);
  expect(new Set([...id, ...COSMETICS.map((c) => c.id)]).size).toBe(id.length + COSMETICS.length);
});

describe("kiểu tóc 141-144", () => {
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
      for (const m of MA_TOC_LO_31)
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
    for (const m of MA_TOC_LO_31) {
      const mon = (p: Diem[]) => rong(cua(p, "GOLD", "WHITE", "SUB").filter((q) => q[1] < -S.headR * 0.9)); // prettier-ignore
      const thang = mon(truoc(S, m));
      expect(mon(truoc(S, m, "down_right")), `${m} trước`).toBeGreaterThan(thang * 0.5);
      expect(mon(dau(S, tocLay(S, "up_right", 0, m))), `${m} sau`).toBeGreaterThan(thang * 0.5);
    }
  });

  it.each(CO)(
    "%s: góc chéo: bảo toàn khối lâu đài, bí ngô, tim có cánh, xửng bánh bao",
    (_i, S) => {
      const rongC = (p: Diem[]) => Math.max(...hang(p, 0)) - Math.min(...hang(p, 0));
      for (const lay of [
        (m: number, d: boolean) => truoc(S, m, d ? "down_right" : "down"),
        (m: number, d: boolean) => dau(S, tocLay(S, d ? "up_right" : "up", 0, m)),
      ]) {
        const mon = (m: number, d: boolean) => cua(lay(m, d), "GOLD", "WHITE", "SUB");
        for (const m of MA_TOC_LO_31) {
          const [cheo, thang] = [mon(m, true), mon(m, false)];
          expect(rongC(cheo), `${m}: không phình`).toBeLessThanOrEqual(rongC(thang));
          expect(cheo.length, `${m}: đủ khối`).toBeGreaterThan(thang.length * 0.75);
        }
        // cửa thành nằm thẳng dưới chóp tháp giữa; hai cánh còn ruột trắng; nắp xửng liền từng hàng
        const ld = lay(141, true);
        const mai = cua(ld, "SUB");
        const chop = mai.filter((q) => q[1] <= Math.min(...hang(mai)) + 1);
        const cong = cua(ld, "GRIP").filter((q) => q[1] > tb(cua(ld, "WHITE"), 1) + 1 && Math.abs(q[0] - tb(chop, 0)) < 3); // prettier-ignore
        expect(cong.length, "cổng").toBeGreaterThanOrEqual(2);
        expect(Math.abs(tb(cong, 0) - tb(chop, 0)), "cổng dưới chóp").toBeLessThanOrEqual(1);
        const tc = lay(143, true);
        const xT = tb(cua(tc, "SUB"), 0);
        const canh = cua(tc, "WHITE").filter((q) => q[2] !== dai("WHITE")[3]);
        for (const h of [-1, 1]) expect(canh.filter((q) => (q[0] + 0.5 - xT) * h > 3).length, `ruột cánh ${h}`).toBeGreaterThanOrEqual(7); // prettier-ignore
        const xung = cua(lay(144, true), "GOLD");
        expect(hang(xung).map((y) => doan(xung, y))).toEqual(hang(xung).map(() => 1));
        // hai hàng nan của xửng thẳng cột với nhau (hàng dưới không bị tách ra làm băng trán)
        const nan = (y: number) => xung.filter((q) => q[1] === y && q[2] === dai("GOLD")[1]).map((q) => q[0]).sort((i, j) => i - j); // prettier-ignore
        const duoi = Math.max(...hang(xung));
        const tren = nan(duoi - 2);
        // nan ngoài cùng có thể nằm dưới viền
        expect(nan(duoi).length, "nan xửng").toBeGreaterThanOrEqual(Math.max(3, tren.length - 1));
        expect(tren, "nan thẳng cột").toEqual(expect.arrayContaining(nan(duoi)));
      }
    },
  );
  it.each(CO)("%s: không kiểu nào che mắt của mặt nào", (_i, S) => {
    for (const d of ["down", "right"])
      for (const t of MA_TOC_LO_31) {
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
      const rongT = (p: Diem[]) => Math.max(...p.map((q) => q[0])) - Math.min(...p.map((q) => q[0])) + 1; // prettier-ignore
      const day = (p: Diem[]) => Math.max(...p.map((q) => q[1]));
      // 141: ba mái nhọn màu phụ rời nhau, mái giữa cao nhất, tường trắng, cổng sẫm giữa, cửa sổ hai bên
      const lau = lay(141);
      const [mai, tuong, toi] = [cua(lau, "SUB"), cua(lau, "WHITE"), cua(lau, "GRIP")];
      expect(mai.length, "mái").toBeGreaterThanOrEqual(27);
      expect(cum(mai), "ba mái rời").toBe(3);
      const xG = tb(
        mai.filter((q) => q[1] === cao(mai)),
        0,
      );
      const maiB = mai.filter((q) => Math.abs(q[0] + 0.5 - xG) > 4);
      expect(cao(maiB), "tháp giữa cao hơn").toBeGreaterThan(cao(mai) + 1);
      expect(tuong.length, "tường").toBeGreaterThanOrEqual(62);
      const cong = toi.filter((q) => Math.abs(q[0] + 0.5 - xG) < 2 && q[1] > cao(maiB) + 3);
      expect(cong.length, "cổng").toBeGreaterThanOrEqual(6);
      for (const h of [-1, 1]) expect(toi.some((q) => (q[0] + 0.5 - xG) * h > 4), `cửa sổ ${h}`).toBe(true); // prettier-ignore
      // 142: quả vàng tròn rộng nhất ở giữa, hai rãnh múi sẫm, cuống cao hơn quả, lá màu phụ
      const bi = lay(142);
      const [qua, muiB, la] = [cua(bi, "GOLD"), cua(bi, "GRIP"), cua(bi, "SUB")];
      expect(qua.length, "quả").toBeGreaterThanOrEqual(73);
      const yB = Math.round(tb(qua, 1) - 0.5);
      const beB = (y: number) => rongT(qua.filter((q) => q[1] === y));
      expect(beB(yB), "giữa phình").toBeGreaterThan(beB(cao(qua)) + 2);
      expect(doan(muiB, yB), "hai rãnh múi").toBeGreaterThanOrEqual(2);
      expect(muiB.filter((q) => q[1] < cao(qua)).length, "cuống").toBeGreaterThanOrEqual(7);
      expect(la.length, "lá").toBeGreaterThanOrEqual(8);
      expect(cao(la), "lá trên quả").toBeLessThan(cao(qua));
      // 143: tim màu phụ hai thuỳ ở đỉnh, nhọn xuống; cánh trắng hai bên
      const tim = lay(143);
      const [ruot, canhT] = [cua(tim, "SUB"), cua(tim, "WHITE")];
      expect(ruot.length, "tim").toBeGreaterThanOrEqual(46);
      expect(doan(ruot, cao(ruot)), "hai thuỳ").toBe(2);
      expect(rongT(ruot.filter((q) => q[1] >= day(ruot) - 0)), "nhọn xuống").toBeLessThanOrEqual(3);
      const xT = tb(ruot, 0);
      for (const h of [-1, 1]) expect(canhT.filter((q) => (q[0] + 0.5 - xT) * h > 4).length, `cánh ${h}`).toBeGreaterThanOrEqual(15); // prettier-ignore
      // 144: ba bánh trắng (giữa cao hơn hai bên) có chấm nhân, xửng vàng rộng ở dưới có nan đậm nhạt
      const xb = lay(144);
      const [banh, xung, nhan] = [cua(xb, "WHITE"), cua(xb, "GOLD"), cua(xb, "SUB")];
      expect(banh.length, "bánh").toBeGreaterThanOrEqual(43);
      expect(cum(nhan), "ba chấm nhân").toBe(3);
      const nhanG = nhan.filter((q) => Math.abs(q[0] + 0.5 - tb(xung, 0)) < 3);
      expect(cao(nhanG), "bánh giữa cao hơn").toBeLessThan(cao(nhan.filter((q) => !nhanG.includes(q)))); // prettier-ignore
      expect(xung.length, "xửng").toBeGreaterThanOrEqual(60);
      expect(rongT(xung), "xửng rộng").toBeGreaterThanOrEqual(17);
      expect(day(xung), "xửng dưới bánh").toBeGreaterThan(day(banh));
      const nan = xung.filter((q) => q[1] === cao(xung) + 1).sort((a, b) => a[0] - b[0]);
      expect(
        nan.filter((q, i) => i > 0 && q[2] !== nan[i - 1]![2]).length,
        "nan",
      ).toBeGreaterThanOrEqual(14);
    }
  });
});

describe("khuôn mặt 139-142", () => {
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
        for (const m of MA_MAT_LO_31) {
          expect(cua(mat(S, m, d), "EYE").length + cua(mat(S, m, d), "GRIP", "GOLD", "LIP").length, `${m} ${d}`).toBeGreaterThan(0); // prettier-ignore
          expect(cua(mat(S, m, d, 1), "EYE"), `${m} ${d}`).toEqual([]);
          for (const q of [...mat(S, m, d), ...mat(S, m, d, 1)]) expect(ok.has(q[2])).toBe(true);
          expect(
            [...co(m)].filter((k) => !goc.has(k)),
            `mặt ${m} ${d}`,
          ).toEqual([]);
        }
      }
      for (const m of MA_MAT_LO_31) expect(mat(S, m, "up")).toEqual([]);
    },
  );

  it.each(CO)("%s: nét riêng: dâu tây / gà trống / sơn lâm / mây đan", (_i, S) => {
    const max = (p: Diem[], i: 0 | 1) => Math.max(...p.map((q) => q[i]));
    const min = (p: Diem[], i: 0 | 1) => Math.min(...p.map((q) => q[i]));
    const thuong = mat(S, 1);
    const moiY = min(cua(thuong, "LIP"), 1);
    const matY = cua(thuong, "EYE");
    // ba mặt nạ kín chừa đúng tròng mắt ở mọi hướng
    for (const m of [139, 140, 141, 142])
      for (const d of ["down", "right", "down_right"])
        expect(cua(mat(S, m, d), "EYE"), `${m} ${d}: tròng mắt`).toEqual(cua(mat(S, 1, d), "EYE"));
    const traiPhai = (p: Diem[], h: number) => p.filter((q) => (q[0] + 0.5) * h > 1);
    // 139: nền đỏ kín mặt, hạt vàng rời nhau rải cả hai bên
    const dt = mat(S, 139);
    const [do_1, hat] = [cua(dt, "LIP"), cua(dt, "GOLD")];
    expect(do_1.length, "nền đỏ").toBeGreaterThanOrEqual(76);
    expect(hat.length, "hạt").toBeGreaterThanOrEqual(12);
    for (const [x, y] of hat) expect(hat.some((q) => q[1] === y && Math.abs(q[0] - x) === 1), "hạt rời").toBe(false); // prettier-ignore
    for (const h of [-1, 1]) expect(traiPhai(hat, h).length, `hạt ${h}`).toBeGreaterThanOrEqual(2);
    // 140: nền trắng, mỏ vàng thon xuống ở giữa mặt, yếm đỏ dưới mỏ
    const gk = mat(S, 140);
    const [mo_, yem] = [cua(gk, "GOLD"), cua(gk, "LIP")];
    expect(cua(gk, "WHITE").length, "nền trắng").toBeGreaterThanOrEqual(82);
    expect(mo_.length, "mỏ").toBe(6);
    expect(
      hang(
        mo_.filter((q) => q[1] === max(mo_, 1)),
        0,
      ).length,
      "mỏ thon",
    ).toBe(2);
    expect(yem.length, "yếm").toBeGreaterThanOrEqual(2);
    expect(min(yem, 1), "yếm dưới mỏ").toBe(max(mo_, 1) + 1);
    // 141: một vệt trắng liền từ má này sang má kia ngay dưới mắt, răng cưa đỏ rời ở hai má, không che môi
    const sl = mat(S, 141);
    const vet = cua(sl, "WHITE").filter((q) => q[1] > max(matY, 1));
    expect(hang(vet), "một hàng").toEqual([max(matY, 1) + 1]);
    expect(doan(vet, max(matY, 1) + 1), "vệt liền").toBe(1);
    expect(vet.length, "vệt dài").toBeGreaterThanOrEqual(10);
    const rang = cua(sl, "LIP").filter((q) => q[1] === max(matY, 1) + 2);
    for (const h of [-1, 1]) expect(traiPhai(rang, h).length, `răng cưa ${h}`).toBeGreaterThanOrEqual(1); // prettier-ignore
    expect(doan(rang, max(matY, 1) + 2), "răng cưa rời").toBeGreaterThanOrEqual(2);
    // 142: nền vàng ba sắc, hai sắc sáng xen nhau thành ô hai điểm
    const md = cua(mat(S, 142), "GOLD");
    expect(md.length, "nền đan").toBeGreaterThanOrEqual(88);
    for (const k of [0, 1, 2]) expect(md.filter((q) => q[2] === dai("GOLD")[k]).length, `sắc ${k}`).toBeGreaterThanOrEqual(21); // prettier-ignore
    expect(cua(mat(S, 142), "LIP"), "che môi").toEqual([]);
    expect(moiY).toBeGreaterThan(max(matY, 1));
  });
});

describe("phụ kiện 123-126", () => {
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
              const moi = MA_PHU_KIEN_31.map((m: string) => ve(S, m, g, d, a, f)) as Diem[][];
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
              ].map((m) => ve(S, m, g, d, a, f)); // prettier-ignore
              const het = [...cu, ...moi].map((p) => JSON.stringify(p));
              expect(new Set(het).size).toBe(f ? 4 : 120);
              moi.forEach((p, i) => {
                const nhan = `${MA_PHU_KIEN_31[i]} ${g} ${d} ${a} ${f}`;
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

  it.each(CO)("%s: chéo sau: cá nóc không che bàn tay giơ lên khi bổ", (_i, S) => {
    for (const g of GENDERS)
      for (const m of ["126"]) {
        // mọi khung động tác: cá ở nguyên bên trái, đổi bên giữa đòn thì che bàn tay đang giơ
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

  it.each(CO)("%s: nét riêng: hải cẩu / ngỗng / chuột bánh xe / cá nóc", (_i, S) => {
    const thap = (p: Diem[]) => Math.max(...p.map((q) => q[1]));
    for (const g of GENDERS)
      for (const d of DRAWN_DIRS) {
        const nhan = `${g} ${d}`;
        const J = skeleton(S, g, d, "idle", 0) as any;
        const nhip = (m: string) => [0, 1, 2, 3, 4, 5].map((f) => ve(S, m, g, d, "walk", f));
        for (const m of MA_PHU_KIEN_31)
          expect(new Set(nhip(m).map((p) => JSON.stringify(p))).size, `${m} ${nhan}: động theo nhịp`).toBeGreaterThan(1); // prettier-ignore
        const cao = (p: Diem[]) => Math.min(...p.map((q) => q[1]));
        const xaNg = (p: Diem[]) => Math.abs(tb(p, 0) - J.hipC.x);
        const daiNhip = (m: string, f: (p: Diem[]) => number) => {
          const v = nhip(m).map(f);
          return Math.max(...v) - Math.min(...v);
        };
        // 123: hải cẩu sát đất, bụng trắng, bóng màu phụ cao hơn đầu và nảy so với đầu
        const hc = ve(S, "123", g, d);
        const [minh, bong] = [cua(hc, "MAIN"), cua(hc, "SUB")];
        expect(thap(hc), nhan).toBeGreaterThanOrEqual(S.ground - 2);
        expect(minh.length, `${nhan}: mình`).toBeGreaterThanOrEqual(34);
        expect(bong.length, `${nhan}: bóng`).toBe(8);
        expect(cua(hc, "GOLD"), `${nhan}: sao trên bóng`).toHaveLength(1);
        expect(cua(hc, "WHITE").length, `${nhan}: bụng`).toBeGreaterThanOrEqual(3);
        expect(thap(bong), `${nhan}: bóng trên đầu`).toBeLessThan(cao(minh));
        expect(daiNhip("123", (p) => cao(cua(p, "MAIN")) - thap(cua(p, "SUB"))), `${nhan}: bóng nảy`).toBeGreaterThanOrEqual(2); // prettier-ignore
        // 124: ngỗng trắng cổ cao quàng khăn, mỏ vàng quay ra ngoài, hai chân vàng đổi chỗ
        const ng = ve(S, "124", g, d);
        const [long, khan, vangN] = [cua(ng, "MAIN"), cua(ng, "SUB"), cua(ng, "GOLD")];
        const mo = vangN.filter((q) => q[1] < cao(khan));
        const chan = vangN.filter((q) => q[1] > thap(khan));
        expect(thap(ng), nhan).toBeGreaterThanOrEqual(S.ground - 2);
        expect(long.length, `${nhan}: lông`).toBeGreaterThanOrEqual(33);
        expect(khan.length, `${nhan}: khăn`).toBe(4);
        expect(cao(long), `${nhan}: đầu trên khăn`).toBeLessThan(cao(khan) - 2);
        expect(mo.length, `${nhan}: mỏ`).toBeGreaterThanOrEqual(5);
        if (d !== "right") expect(xaNg(mo), `${nhan}: mỏ quay ra`).toBeGreaterThan(xaNg(long) + 2);
        else expect(tb(mo, 0), `${nhan}: mỏ theo chiều đi`).toBeGreaterThan(tb(long, 0) + 2);
        expect(doan(chan, cao(chan)), `${nhan}: hai chân`).toBe(2);
        expect(daiNhip("124", (p) => { const c = cua(p, "GOLD").filter((q) => q[1] > thap(cua(p, "SUB"))); return Math.max(...c.map((q) => q[0])) - Math.min(...c.map((q) => q[0])); }), `${nhan}: lạch bạch`).toBeGreaterThanOrEqual(2); // prettier-ignore
        // 125: vành vàng khép quanh con chuột, chuột không lọt ra ngoài vành, nan đổi góc
        const cb = ve(S, "125", g, d);
        const [vanh, chuot] = [cua(cb, "GOLD"), cua(cb, "MAIN")];
        expect(vanh.length, `${nhan}: vành`).toBeGreaterThanOrEqual(40);
        expect(chuot.length, `${nhan}: chuột`).toBeGreaterThanOrEqual(17);
        for (const i of [0, 1] as const) {
          const [v, c] = [vanh.map((q) => q[i]), chuot.map((q) => q[i])];
          expect(Math.min(...v), `${nhan}: trong vành`).toBeLessThan(Math.min(...c));
          expect(Math.max(...v), `${nhan}: trong vành`).toBeGreaterThan(Math.max(...c));
        }
        expect(cua(cb, "SUB"), `${nhan}: mũi`).toHaveLength(1);
        const nanX = nhip("125").map((p) => JSON.stringify(cua(p, "GOLD").filter((q) => q[2] === dai("GOLD")[0]).map((q) => [q[0] - Math.min(...p.map((k) => k[0])), q[1]]))); // prettier-ignore
        expect(new Set(nanX).size, `${nhan}: nan xoay`).toBeGreaterThan(1);
        // 126: cá nóc bay cao ngang đầu, bụng trắng, môi hồng, lúc phồng cao hơn lúc xẹp và mọc gai
        const cn = ve(S, "126", g, d);
        expect(cua(cn, "MAIN").length, `${nhan}: lưng`).toBeGreaterThanOrEqual(22);
        expect(cua(cn, "WHITE").length, `${nhan}: bụng`).toBeGreaterThanOrEqual(8);
        expect(cua(cn, "SUB").length, `${nhan}: môi`).toBeGreaterThanOrEqual(2);
        expect(tb(cua(cn, "WHITE"), 1), `${nhan}: bụng ở dưới`).toBeGreaterThan(tb(cua(cn, "MAIN"), 1) + 1); // prettier-ignore
        expect(daiNhip("126", (p) => thap(p) - cao(p)), `${nhan}: phồng xẹp`).toBeGreaterThanOrEqual(4); // prettier-ignore
        expect(Math.max(...nhip("126").map((p) => doan(p, cao(p)))), `${nhan}: gai`).toBe(3);
        expect(thap(cn), nhan).toBeLessThan(J.hipC.y);
      }
  });
});

describe("ngoại hình vũ khí 128-131", () => {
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
      ];
      expect(new Set(het.map((m) => JSON.stringify(o(S, m)))).size).toBe(het.length);
      for (const m of MA_KIEM_LO_31) {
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

  it.each(CO)("%s: nét riêng: ngọn đuốc / cây mía / bút máy / ống viễn vọng", (_i, S) => {
    const max = (p: Diem[], i: 0 | 1) => Math.max(...p.map((q) => q[i]));
    const min = (p: Diem[], i: 0 | 1) => Math.min(...p.map((q) => q[i]));
    const rong = (p: Diem[]) => max(p, 1) - min(p, 1) + 1;
    const beX = (p: Diem[], x: number) => rong(p.filter((q) => q[0] === x));
    const o0 = (m: string) => o(S, m).filter((q) => q[0] > 0);
    // 128: cán gỗ mảnh, chụp sắt, lửa phình rộng hơn cán, lõi vàng nằm trong lớp màu phụ, chót thon
    const nd = o0("128");
    const [lua, loi] = [cua(nd, "SUB"), cua(nd, "GOLD")];
    expect(rong(cua(nd, "MAIN")), "cán mảnh").toBeLessThanOrEqual(3);
    expect(cua(nd, "STEEL").length, "chụp sắt").toBeGreaterThanOrEqual(6);
    expect(rong(lua), "lửa phình").toBeGreaterThanOrEqual(10);
    expect(loi.length, "lõi").toBeGreaterThanOrEqual(16);
    expect(rong(loi), "lõi nằm trong").toBeLessThan(rong(lua) - 1);
    expect(max(lua, 0), "chót lửa").toBeGreaterThan(max(loi, 0) + 1);
    expect(beX(lua, max(lua, 0)), "chót thon").toBeLessThan(rong(lua) - 3);
    // 129: thân có mắt đốt sẫm, lá màu phụ xoè hai bên và ở ngọn
    const cm = o0("129");
    const [than, laM] = [cua(cm, "MAIN"), cua(cm, "SUB")];
    expect(than.length, "thân").toBeGreaterThanOrEqual(28);
    const giuaM = than
      .filter((q) => q[1] === Math.round(tb(than, 1) - 0.5))
      .sort((a, b) => a[0] - b[0]);
    expect(giuaM.filter((q, i) => i > 0 && i < giuaM.length - 1 && q[2] === dai("MAIN")[3]).length, "mắt đốt").toBeGreaterThanOrEqual(1); // prettier-ignore
    for (const h of [-1, 1]) expect(laM.filter((q) => (q[1] + 0.5 - tb(than, 1)) * h > 3).length, `lá ${h}`).toBeGreaterThanOrEqual(5); // prettier-ignore
    expect(max(laM, 0), "lá ngọn").toBeGreaterThan(max(than, 0));
    // 130: thân, khoen trắng, ngòi vàng nối nhau từ tay ra mũi; ngòi có rãnh sẫm và thon về mũi
    const bm = o0("130");
    const [vo, khoen, ngoi] = [cua(bm, "MAIN"), cua(bm, "WHITE"), cua(bm, "GOLD")];
    expect(khoen.length, "khoen").toBeGreaterThanOrEqual(12);
    expect(tb(khoen, 0), "khoen sau thân").toBeGreaterThan(tb(vo, 0) + 2);
    expect(tb(ngoi, 0), "ngòi sau khoen").toBeGreaterThan(tb(khoen, 0) + 2);
    expect(ngoi.length, "ngòi").toBeGreaterThanOrEqual(22);
    const ranh = cua(bm, "GRIP").filter((q) => q[0] > max(khoen, 0));
    expect(ranh.length, "rãnh").toBeGreaterThanOrEqual(6);
    expect(beX(bm, max(bm, 0) - 1), "mũi thon").toBeLessThan(rong(ngoi) - 2);
    // 131: ba đốt to dần, hai khoen vàng và miệng vàng, mặt kính màu phụ ở đầu
    const vv = o0("131");
    const [ong, kh, kinh] = [cua(vv, "MAIN"), cua(vv, "GOLD"), cua(vv, "SUB")];
    expect(kinh.length, "mặt kính").toBeGreaterThanOrEqual(4);
    expect(min(kinh, 0), "kính ở đầu ống").toBeGreaterThan(max(ong, 0));
    expect(hang(kh, 0).filter((x, i, a) => !a.includes(x - 1)).length, "ba khoen").toBe(3);
    const be = hang(ong, 0).map((x) => beX(vv, x));
    expect(
      be.every((b, i) => !i || b >= be[i - 1]! - 1),
      "không thắt lại",
    ).toBe(true);
    expect(be.at(-1)! - be[0]!, "to dần").toBeGreaterThanOrEqual(4);
  });
});

it("tờ lớp và thẻ đã commit đúng bằng đầu ra của mã; gói game chưa có tệp nào của lô", () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "lo-31-"));
  try {
    writeLo31(path.join(dir, "lop"));
    for (const S of SZ) {
      const [a, b] = [path.join(dir, "lop", S.id), repo(`docs/art/ngoai-hinh/lo-31/${S.id}`)];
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
    writeLo31TuLam(dir);
    const doc = (d: string) => JSON.parse(fs.readFileSync(path.join(d, "manifest.json"), "utf-8"));
    const [moi, cu] = [doc(dir), doc(repo("docs/art/tu-lam"))];
    const the = theLo31() as any[];
    expect(the.map((t) => t.ma)).toEqual([
      ...MA_TOC_LO_31.map((m: number) => `TOC-${m}`),
      ...MA_MAT_LO_31.map((m: number) => `MAT-${m}`),
      ...MA_PHU_KIEN_31.map((m) => `PK-${m}`),
      ...MA_KIEM_LO_31.map((m: string) => `VK-${m.padStart(2, "0")}`),
    ]);
    for (const t of the) {
      expect(cu.ma[t.ma]).toEqual(moi.ma[t.ma]);
      expect(t.chu_thich.length, t.ma).toBeLessThanOrEqual(200);
      expect(t.chu_thich).not.toContain("undefined");
      expect(
        fs
          .readFileSync(repo(`docs/art/tu-lam/${t.ma}/T.png`))
          .equals(fs.readFileSync(path.join(dir, t.ma, "T.png"))),
        `${t.ma} lệch: chạy node client/scripts/avatar/the-lo-31.mjs`,
      ).toBe(true);
    }
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
}, 60000);
