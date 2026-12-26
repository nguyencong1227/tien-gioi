// Lô ngoại hình ba mươi hai (QUYET_DINH_M3 mục 100.4, #2830): kiểu tóc 145-148, mặt 143-146, phụ kiện 127-130, ngoại hình vũ khí 132-135.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { COSMETICS } from "../../../shared/src/cosmetics";
import { composeFrame, frameLayers, LOOKS } from "./compose.mjs";
import { MA_MAT_MOI, MA_TOC_MOI } from "./dau-moi.mjs";
import { MA_MAT_MOI_2, MA_TOC_MOI_2 } from "./dau-moi-2.mjs";
import { DRAWN_DIRS, GENDERS, SHEET_ANIMS, writeLo32 } from "./gen-avatar.mjs";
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
import { MA_KIEM_LO_31, MA_MAT_LO_31, MA_PHU_KIEN_31, MA_TOC_LO_31 } from "./lo-31.mjs";
import * as LO32 from "./lo-32.mjs";
import { MA_KIEM_LO_9, MA_MAT_LO_9, MA_PHU_KIEN_9, MA_TOC_LO_9 } from "./lo-9.mjs";
import { MA_MAT, matTile } from "./mat.mjs";
import { MA_PHU_KIEN_2, phuKienLayer2 } from "./phu-kien-2.mjs";
import { MA_PHU_KIEN_3 } from "./phu-kien-3.mjs";
import { SIZES, skeleton } from "./rig.mjs";
import { MA_SHOP } from "./shop.mjs";
import { theLo32, writeLo32TuLam } from "./the-lo-32.mjs";
import { MA_TOC, tocLay, tocSau, tocTruoc } from "./toc.mjs";

const { KIEM_LO_32, KIEM_LO_32_MAU, MA_KIEM_LO_32, MA_MAT_LO_32, MA_PHU_KIEN_32, MA_TOC_LO_32, PHU_KIEN_32, PHU_KIEN_32_MAU, TOC_LO_32 } = LO32 as any; // prettier-ignore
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
  expect(MA_TOC_LO_32).toEqual([145, 146, 147, 148]);
  expect(MA_KIEM_LO_32).toEqual(["132", "133", "134", "135"]);
  expect(Object.keys(KIEM_LO_32_MAU)).toEqual(MA_KIEM_LO_32);
  expect(MA_MAT_LO_32).toEqual([143, 144, 145, 146]);
  expect(MA_PHU_KIEN_32).toEqual(["127", "128", "129", "130"]);
  expect(Object.keys(PHU_KIEN_32_MAU)).toEqual(MA_PHU_KIEN_32);
  for (const [o, ds] of [
    ["hair", MA_TOC_LO_32],
    ["weaponSkin", MA_KIEM_LO_32.map(Number)],
    ["face", MA_MAT_LO_32],
    ["accessory", MA_PHU_KIEN_32.map(Number)],
  ] as const)
    for (const c of COSMETICS.filter((k) => k.slot === o)) expect(ds).not.toContain(c.code);
  for (const g of ["nam", "nu"])
    expect(Object.values(TOC_LO_32).filter((d: any) => d.cho === g)).toHaveLength(2);
  const id = [...Object.values(KIEM_LO_32), ...Object.values(PHU_KIEN_32)].map((d: any) => d.id);
  expect(new Set([...id, ...COSMETICS.map((c) => c.id)]).size).toBe(id.length + COSMETICS.length);
});

describe("kiểu tóc 145-148", () => {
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
      for (const m of MA_TOC_LO_32)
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
    for (const m of MA_TOC_LO_32) {
      const mon = (p: Diem[]) => rong(cua(p, "GOLD", "WHITE", "SUB").filter((q) => q[1] < -S.headR * 0.9)); // prettier-ignore
      const thang = mon(truoc(S, m));
      expect(mon(truoc(S, m, "down_right")), `${m} trước`).toBeGreaterThan(thang * 0.5);
      expect(mon(dau(S, tocLay(S, "up_right", 0, m))), `${m} sau`).toBeGreaterThan(thang * 0.5);
    }
  });

  it.each(CO)("%s: góc chéo: bảo toàn khối ấm trà, tổ ong, đầu cáo, đầu voi", (_i, S) => {
    const rongC = (p: Diem[]) => Math.max(...hang(p, 0)) - Math.min(...hang(p, 0));
    for (const lay of [
      (m: number, d: boolean) => truoc(S, m, d ? "down_right" : "down"),
      (m: number, d: boolean) => dau(S, tocLay(S, d ? "up_right" : "up", 0, m)),
    ]) {
      const mon = (m: number, d: boolean) => cua(lay(m, d), "GOLD", "WHITE", "SUB");
      for (const m of MA_TOC_LO_32) {
        const [cheo, thang] = [mon(m, true), mon(m, false)];
        expect(rongC(cheo), `${m}: không phình`).toBeLessThanOrEqual(rongC(thang));
        expect(cheo.length, `${m}: đủ khối`).toBeGreaterThan(thang.length * 0.75);
      }
      // hoa còn nhuỵ, cửa tổ ong nằm giữa tổ, hai tai cáo còn đủ, tai voi còn ở hai bên
      expect(cua(lay(145, true), "WHITE").length, "hoa").toBeGreaterThanOrEqual(10);
      const to = lay(146, true);
      const cuaTo = cua(to, "GRIP");
      expect(cuaTo.length, "cửa tổ").toBeGreaterThanOrEqual(16);
      expect(Math.abs(tb(cuaTo, 0) - tb(cua(to, "GOLD"), 0)), "cửa giữa tổ").toBeLessThanOrEqual(
        1.5,
      );
      const cao_ = cua(lay(147, true), "SUB");
      expect(doan(cao_, Math.min(...hang(cao_))), "hai tai cáo").toBe(2);
      // nhìn chéo trước: tai nào cũng còn lòng trắng (sau lưng không có)
      const tamC = tb(cao_, 0);
      const longTai = cua(lay(147, true), "WHITE").filter(
        (q) => q[2] !== dai("WHITE")[3] && q[1] < Math.min(...hang(cao_)) + 4,
      );
      if (cua(lay(147, false), "WHITE").length)
        for (const h of [-1, 1])
          expect(
            longTai.filter((q) => (q[0] + 0.5 - tamC) * h > 2).length,
            `lòng tai ${h}`,
          ).toBeGreaterThanOrEqual(1);
      const voi = cua(lay(148, true), "SUB");
      const tai = voi.filter((q) => q[2] === dai("SUB")[1]);
      for (const h of [-1, 1]) expect(tai.filter((q) => (q[0] + 0.5 - tb(voi, 0)) * h > 3).length, `tai voi ${h}`).toBeGreaterThanOrEqual(11); // prettier-ignore
    }
  });
  it.each(CO)("%s: không kiểu nào che mắt của mặt nào", (_i, S) => {
    for (const d of ["down", "right"])
      for (const t of MA_TOC_LO_32) {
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
      // 145: thân ấm màu phụ, nắp vàng trên đỉnh, hoa trắng nhuỵ vàng, quai có lỗ một bên
      const am = lay(145);
      const [thanA, nap, hoa] = [cua(am, "SUB"), cua(am, "GOLD"), cua(am, "WHITE")];
      expect(thanA.length, "ấm").toBeGreaterThanOrEqual(73);
      expect(cao(nap), "núm nắp").toBeLessThan(cao(thanA));
      expect(hoa.length, "hoa").toBeGreaterThanOrEqual(10);
      expect(nap.filter((q) => q[1] > cao(hoa) && q[1] < day(hoa)).length, "nhuỵ").toBe(2);
      const coLo = hang(thanA).filter((y) => doan(thanA.filter((q) => (q[0] + 0.5 - tb(hoa, 0)) * (truocMat ? 1 : -1) > 3), y) === 2); // prettier-ignore
      expect(coLo.length, "lỗ quai").toBeGreaterThanOrEqual(2);
      // 146: tổ vàng hai sắc xen từng tầng, cửa tổ sẫm giữa, đai màu phụ quấn chân tổ
      const to = lay(146);
      const [vo, cuaTo, la] = [cua(to, "GOLD"), cua(to, "GRIP"), cua(to, "SUB")];
      expect(vo.length, "tổ").toBeGreaterThanOrEqual(66);
      expect(cuaTo.length, "cửa tổ").toBeGreaterThanOrEqual(16);
      expect(cum(cuaTo), "một cửa").toBe(1);
      expect(Math.abs(tb(cuaTo, 0) - tb(vo, 0)), "cửa giữa").toBeLessThan(1);
      const tang = hang(vo).map((y) => vo.filter((q) => q[1] === y && q[2] === dai("GOLD")[0]).length > 5); // prettier-ignore
      expect(
        tang.filter((v, i) => i > 0 && v !== tang[i - 1]).length,
        "tầng",
      ).toBeGreaterThanOrEqual(4);
      expect(hang(la), "đai một hàng").toHaveLength(1);
      expect(la.length, "đai").toBeGreaterThanOrEqual(11);
      expect(cao(la), "đai dưới cửa tổ").toBeGreaterThan(day(cuaTo));
      expect(cao(vo), "đỉnh tổ trơn").toBeLessThan(cao(la) - 6);
      // 147: hai tai nhọn; nhìn trước có lòng tai và má trắng, mắt và mũi sẫm; sau lưng không có mặt
      const ho = lay(147);
      const [long, trang, net] = [cua(ho, "SUB"), cua(ho, "WHITE"), cua(ho, "GRIP")];
      expect(long.length, "đầu cáo").toBeGreaterThanOrEqual(61);
      expect(doan(long, cao(long)), "hai tai").toBe(2);
      // 148: tai đậm to hai bên đầu; nhìn trước có hai mắt, vòi, ngà trắng; sau lưng không có mặt
      const voi = lay(148);
      const [da, nga, matV] = [cua(voi, "SUB"), cua(voi, "WHITE"), cua(voi, "GRIP")];
      const tai = da.filter((q) => q[2] === dai("SUB")[1]);
      for (const h of [-1, 1]) expect(tai.filter((q) => (q[0] + 0.5 - tb(da, 0)) * h > 4).length, `tai ${h}`).toBeGreaterThanOrEqual(11); // prettier-ignore
      if (truocMat) {
        for (const h of [-1, 1]) expect(trang.filter((q) => (q[0] + 0.5 - tb(long, 0)) * h > 2).length, `má ${h}`).toBeGreaterThanOrEqual(11); // prettier-ignore
        expect(cum(net), "hai mắt và mũi").toBe(3);
        expect(cum(matV), "hai mắt voi").toBe(2);
        for (const h of [-1, 1]) expect(nga.filter((q) => (q[0] + 0.5 - tb(da, 0)) * h > 1).length, `ngà ${h}`).toBeGreaterThanOrEqual(4); // prettier-ignore
        const voiV = da.filter((q) => Math.abs(q[0] + 0.5 - tb(da, 0)) < 1.6 && q[1] > cao(nga));
        expect(voiV.length, "vòi").toBeGreaterThanOrEqual(6);
      } else for (const p of [trang, net, nga, matV]) expect(p, "sau lưng").toEqual([]);
    }
  });
});

describe("khuôn mặt 143-146", () => {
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
        for (const m of MA_MAT_LO_32) {
          expect(cua(mat(S, m, d), "EYE").length + cua(mat(S, m, d), "GRIP", "GOLD", "LIP").length, `${m} ${d}`).toBeGreaterThan(0); // prettier-ignore
          expect(cua(mat(S, m, d, 1), "EYE"), `${m} ${d}`).toEqual([]);
          for (const q of [...mat(S, m, d), ...mat(S, m, d, 1)]) expect(ok.has(q[2])).toBe(true);
          expect(
            [...co(m)].filter((k) => !goc.has(k)),
            `mặt ${m} ${d}`,
          ).toEqual([]);
        }
      }
      for (const m of MA_MAT_LO_32) expect(mat(S, m, "up")).toEqual([]);
    },
  );

  it.each(CO)("%s: nét riêng: kẹo sọc / tường gạch / cú mèo / sư tử", (_i, S) => {
    const max = (p: Diem[], i: 0 | 1) => Math.max(...p.map((q) => q[i]));
    const min = (p: Diem[], i: 0 | 1) => Math.min(...p.map((q) => q[i]));
    const thuong = mat(S, 1);
    const moiY = min(cua(thuong, "LIP"), 1);
    // bốn mặt nạ kín chừa đúng tròng mắt ở mọi hướng
    for (const m of MA_MAT_LO_32)
      for (const d of ["down", "right", "down_right"])
        expect(cua(mat(S, m, d), "EYE"), `${m} ${d}: tròng mắt`).toEqual(cua(mat(S, 1, d), "EYE"));
    const o = (p: Diem[], x: number, y: number) => p.some((q) => q[0] === x && q[1] === y);
    // 143, 144: hai bên mắt là nền đỏ, không phải sọc hay vữa trắng
    for (const m of [143, 144])
      for (const d of ["down", "down_right"]) {
        const p = mat(S, m, d);
        const quanh = cua(mat(S, 1, d), "EYE", "WHITE").filter((q) => q[1] >= 0);
        const xs = hang(quanh, 0);
        for (const [x, y] of quanh)
          for (const i of [-1, 1])
            if (!xs.includes(x + i))
              expect(
                p.some((q) => q[0] === x + i && q[1] === y && dai("WHITE").includes(q[2])),
                `${m} ${d} (${x + i},${y}) sát mắt`,
              ).toBe(false);
      }
    // 143, 144: hàng mí mắt cũng không dính sọc hay vữa trắng
    for (const m of [143, 144])
      for (const d of ["down", "down_right"]) {
        const p = mat(S, m, d).filter((q) => q[1] === 0);
        const mi = p.filter((q) => ![...dai("WHITE"), ...dai("LIP")].includes(q[2]));
        expect(mi.length, `${m} ${d} mí`).toBeGreaterThanOrEqual(3);
        for (const [x] of mi)
          for (const i of [-1, 1])
            expect(o(cua(p, "WHITE"), x + i, 0), `${m} ${d} mí ${x + i}`).toBe(false);
      }
    // 143: sọc đỏ sọc trắng, đi xuống một hàng thì lệch sang trái một điểm
    const keo = mat(S, 143);
    const [soc, nen] = [cua(keo, "LIP"), cua(keo, "WHITE")];
    expect(soc.length, "sọc đỏ").toBeGreaterThanOrEqual(47);
    expect(nen.length, "sọc trắng").toBeGreaterThanOrEqual(43);
    const duoiMat = max(cua(thuong, "EYE"), 1) + 1;
    const nguoc = soc.filter(
      ([x, y]) => y > duoiMat && (o(nen, x - 1, y + 1) || o(nen, x + 1, y - 1)),
    );
    expect(nguoc.length, "sọc chéo liền").toBeLessThanOrEqual(2);
    expect(Math.max(...hang(soc).map((y) => doan(soc, y))), "nhiều sọc").toBeGreaterThanOrEqual(3);
    // 144: hàng vữa trắng cách nhau ba điểm, mạch đứng của hai hàng gạch kề nhau so le
    const tg = mat(S, 144);
    const [gach, vua] = [cua(tg, "LIP"), cua(tg, "WHITE").filter((q) => q[2] === dai("WHITE")[1])];
    expect(gach.length, "gạch").toBeGreaterThanOrEqual(45);
    const mach = hang(vua).filter((y) => !hang(gach).includes(y));
    expect(mach.length, "hàng vữa").toBeGreaterThanOrEqual(2);
    mach.forEach(
      (y, i) => i && expect((y - mach[i - 1]!) % 3, "cách đều (ô mắt có thể che một hàng)").toBe(0),
    );
    const dung = (y: number) => vua.filter((q) => q[1] === y).map((q) => q[0]);
    const yM = mach.find((y) => dung(y - 1).length && dung(y + 1).length)!;
    expect(
      dung(yM - 1).filter((x) => dung(yM + 1).includes(x)),
      "so le",
    ).toEqual([]);
    // 145: nền lông nâu, quầng trắng quanh từng mắt, mỏ vàng giữa hai quầng
    const cu = mat(S, 145);
    const [longC, quang, mo] = [cua(cu, "GRIP"), cua(cu, "WHITE"), cua(cu, "GOLD")];
    expect(longC.length, "lông").toBeGreaterThanOrEqual(60);
    for (const h of [-1, 1]) expect(quang.filter((q) => (q[0] + 0.5) * h > 1).length, `quầng ${h}`).toBeGreaterThanOrEqual(13); // prettier-ignore
    expect(mo.length, "mỏ").toBe(4);
    expect(Math.abs(tb(mo, 0)), "mỏ giữa mặt").toBeLessThanOrEqual(1);
    expect(max(quang, 1), "quầng trên miệng").toBeLessThan(moiY);
    expect(new Set(longC.map((q) => q[2])).size, "lông hai sắc").toBeGreaterThanOrEqual(2);
    // 146: mặt vàng, bờm nâu ở hai mép và dưới cằm, mõm trắng dưới mũi sẫm
    const st = mat(S, 146);
    const [vang, nau, mom] = [cua(st, "GOLD"), cua(st, "GRIP"), cua(st, "WHITE").filter((q) => q[1] >= moiY)]; // prettier-ignore
    expect(vang.length, "mặt vàng").toBeGreaterThanOrEqual(24);
    const bom = nau.filter((q) => q[2] !== dai("GRIP")[3]);
    for (const h of [-1, 1]) expect(bom.filter((q) => (q[0] + 0.5) * h > 3).length, `bờm ${h}`).toBeGreaterThanOrEqual(16); // prettier-ignore
    const cam = bom.filter((q) => Math.abs(q[0]) < 2 && q[1] > max(mom, 1));
    expect(cam.length, "bờm dưới cằm").toBeGreaterThanOrEqual(3);
    expect(mom.length, "mõm").toBe(4);
    // nhìn ngang: mép trước (sống mũi) từ mắt tới miệng không có bờm, bờm chỉ ở phía tóc
    const stN = mat(S, 146, "right");
    for (const y of hang(stN).filter((y) => y >= 0 && y < moiY - 1)) {
      const truoc_ = stN.filter((q) => q[1] === y).sort((i, j) => j[0] - i[0])[0]!;
      expect(dai("GRIP").slice(0, 3).includes(truoc_[2]), `sống mũi hàng ${y}`).toBe(false);
    }
    const muiS = nau.filter((q) => q[2] === dai("GRIP")[3] && q[1] === min(mom, 1) - 1 && Math.abs(q[0] + 0.5) < 2); // prettier-ignore
    expect(muiS.length, "mũi").toBeGreaterThanOrEqual(2);
  });
});

describe("phụ kiện 127-130", () => {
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
              const moi = MA_PHU_KIEN_32.map((m: string) => ve(S, m, g, d, a, f)) as Diem[][];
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
              ].map((m) => ve(S, m, g, d, a, f)); // prettier-ignore
              const het = [...cu, ...moi].map((p) => JSON.stringify(p));
              expect(new Set(het).size).toBe(f ? 4 : 124);
              moi.forEach((p, i) => {
                const nhan = `${MA_PHU_KIEN_32[i]} ${g} ${d} ${a} ${f}`;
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

  it.each(CO)("%s: chéo sau: vẹt không che bàn tay giơ lên khi bổ", (_i, S) => {
    for (const g of GENDERS)
      for (const m of ["130"]) {
        // mọi khung động tác: vẹt ở nguyên bên trái, đổi bên giữa đòn thì che bàn tay đang giơ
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

  it.each(CO)("%s: nét riêng: hổ con / khỉ con / bò sữa / vẹt", (_i, S) => {
    const thap = (p: Diem[]) => Math.max(...p.map((q) => q[1]));
    for (const g of GENDERS)
      for (const d of DRAWN_DIRS) {
        const nhan = `${g} ${d}`;
        const J = skeleton(S, g, d, "idle", 0) as any;
        const nhip = (m: string) => [0, 1, 2, 3, 4, 5].map((f) => ve(S, m, g, d, "walk", f));
        for (const m of MA_PHU_KIEN_32)
          expect(new Set(nhip(m).map((p) => JSON.stringify(p))).size, `${m} ${nhan}: động theo nhịp`).toBeGreaterThan(1); // prettier-ignore
        const cao = (p: Diem[]) => Math.min(...p.map((q) => q[1]));
        const xaNg = (p: Diem[]) => Math.abs(tb(p, 0) - J.hipC.x);
        const daiNhip = (m: string, f: (p: Diem[]) => number) => {
          const v = nhip(m).map(f);
          return Math.max(...v) - Math.min(...v);
        };
        // ba con vật sát đất, nửa trên (đầu) quay ra ngoài hoặc theo chiều đi
        for (const m of ["127", "128", "129"])
          expect(thap(ve(S, m, g, d)), `${m} ${nhan}`).toBeGreaterThanOrEqual(S.ground - 2);
        const huong = (truoc_: Diem[], sau_: Diem[], ten: string) => {
          if (d !== "right")
            expect(xaNg(truoc_), `${nhan}: ${ten} quay ra`).toBeGreaterThan(xaNg(sau_));
          else expect(tb(truoc_, 0), `${nhan}: ${ten} theo chiều đi`).toBeGreaterThan(tb(sau_, 0));
        };
        // 127: lông cam, vằn sẫm xen lông trên lưng, mõm trắng, mũi hồng, hai tai
        const ho = ve(S, "127", g, d);
        const [longH, momH, muiH] = [cua(ho, "MAIN"), cua(ho, "WHITE"), cua(ho, "SUB")];
        expect(longH.length, `${nhan}: lông`).toBeGreaterThanOrEqual(38);
        expect(momH.length, `${nhan}: mõm`).toBeGreaterThanOrEqual(10);
        expect(muiH.length, `${nhan}: mũi`).toBe(2);
        expect(doan(ho, cao(ho)), `${nhan}: hai tai`).toBe(2);
        huong(muiH, longH, "mặt hổ");
        const lung = hang(longH)
          .filter((y) => y > thap(muiH))
          .map((y) => doan(longH, y));
        expect(Math.max(...lung), `${nhan}: vằn`).toBeGreaterThanOrEqual(3);
        // 128: mặt và bụng màu phụ, hai tai, chuối vàng ngoài tay, giơ lên hạ xuống
        const kh = ve(S, "128", g, d);
        const [longK, da, chuoi] = [cua(kh, "MAIN"), cua(kh, "SUB"), cua(kh, "GOLD")];
        expect(longK.length, `${nhan}: lông khỉ`).toBeGreaterThanOrEqual(32);
        expect(da.length, `${nhan}: mặt và bụng`).toBeGreaterThanOrEqual(23);
        expect(chuoi.length, `${nhan}: chuối`).toBeGreaterThanOrEqual(6);
        huong(chuoi, longK, "chuối");
        expect(daiNhip("128", (p) => tb(cua(p, "GOLD"), 1) - cao(p)), `${nhan}: giơ chuối`).toBeGreaterThanOrEqual(3); // prettier-ignore
        // 129: mình trắng đốm sẫm, mõm hồng ở đầu, chuông vàng dưới mõm, hai sừng
        const bo = ve(S, "129", g, d);
        const [minh, hong, chuong] = [cua(bo, "MAIN"), cua(bo, "SUB"), cua(bo, "GOLD")];
        expect(minh.length, `${nhan}: mình bò`).toBeGreaterThanOrEqual(31);
        expect(hong.length, `${nhan}: mõm và bầu`).toBeGreaterThanOrEqual(8);
        expect(chuong.length, `${nhan}: chuông`).toBe(4);
        expect(cao(chuong), `${nhan}: chuông dưới mõm`).toBeGreaterThan(cao(hong) + 1);
        expect(doan(bo, cao(bo)), `${nhan}: hai sừng`).toBe(2);
        expect(cua(bo, "GRIP").length, `${nhan}: đốm và nét`).toBeGreaterThanOrEqual(57);
        huong(hong, minh, "mặt bò");
        // 130: vẹt bay ngang đầu, mỏ vàng, mắt trắng, cánh màu phụ vỗ từ trên lưng xuống dưới bụng
        const vt = ve(S, "130", g, d);
        expect(cua(vt, "MAIN").length, `${nhan}: mình vẹt`).toBeGreaterThanOrEqual(31);
        expect(cua(vt, "SUB").length, `${nhan}: cánh`).toBeGreaterThanOrEqual(15);
        expect(cua(vt, "GOLD").length, `${nhan}: mỏ`).toBeGreaterThanOrEqual(3);
        expect(cua(vt, "WHITE"), `${nhan}: mắt`).toHaveLength(1);
        expect(daiNhip("130", (p) => tb(cua(p, "SUB"), 1) - tb(cua(p, "MAIN"), 1)), `${nhan}: vỗ cánh`).toBeGreaterThanOrEqual(4); // prettier-ignore
        const vai = cua(vt, "MAIN").sort((a, b) => a[0] - b[0]);
        expect(vai[0]![1], `${nhan}: đuôi chếch xuống`).toBeGreaterThan(vai.at(-1)![1] + 2);
        expect(thap(vt), nhan).toBeLessThan(J.hipC.y);
      }
  });
});

describe("ngoại hình vũ khí 132-135", () => {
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
      ];
      expect(new Set(het.map((m) => JSON.stringify(o(S, m)))).size).toBe(het.length);
      for (const m of MA_KIEM_LO_32) {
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

  it.each(CO)("%s: nét riêng: ná cao su / phới lồng / xúc xích / vợt bóng bàn", (_i, S) => {
    const max = (p: Diem[], i: 0 | 1) => Math.max(...p.map((q) => q[i]));
    const min = (p: Diem[], i: 0 | 1) => Math.min(...p.map((q) => q[i]));
    const rong = (p: Diem[]) => max(p, 1) - min(p, 1) + 1;
    const beX = (p: Diem[], x: number) => rong(p.filter((q) => q[0] === x));
    const o0 = (m: string) => o(S, m).filter((q) => q[0] > 0);
    // 132: cán gỗ mảnh, hai nhánh chạc rời nhau, dây màu phụ nối hai đầu và võng về phía tay
    const na = o0("132");
    const [go, day_] = [cua(na, "MAIN"), cua(na, "SUB")];
    expect(beX(go, min(go, 0) + 1), "cán mảnh").toBeLessThanOrEqual(4);
    expect(rong(na), "chạc rộng").toBeGreaterThanOrEqual(12);
    const che = hang(go, 0).filter((x) => doan(go, x, 0) === 2);
    expect(che.length, "chạc xẻ sâu").toBeGreaterThanOrEqual(3);
    expect(day_.length, "dây").toBeGreaterThanOrEqual(24);
    const giuaD = day_.filter((q) => Math.abs(q[1] + 0.5 - tb(na, 1)) < 1.5);
    expect(giuaD.length, "dây giữa").toBeGreaterThanOrEqual(1);
    expect(tb(giuaD, 0), "dây võng").toBeLessThan(max(day_, 0) - 1);
    // 133: cán màu phụ, lồng thép phình, sợi giữa sáng, khe tối hơn
    const pl = o0("133");
    const [can, long_] = [cua(pl, "SUB"), cua(pl, "MAIN")];
    expect(can.length, "cán").toBeGreaterThanOrEqual(12);
    const muiMau = weaponTile(S, 0);
    expect(max(pl, 0), "ngắn hơn mẫu").toBeLessThan(
      max(diem(muiMau.paint(), muiMau.w / 2, muiMau.h / 2), 0),
    );
    expect(tb(long_, 0), "lồng ở đầu").toBeGreaterThan(tb(can, 0) + 4);
    expect(rong(long_), "lồng phình").toBeGreaterThanOrEqual(12);
    expect(beX(long_, max(long_, 0)), "đầu tròn").toBeLessThan(rong(long_) - 1);
    expect(
      [0, 1, 2, 3].map((i) => beX(long_, max(long_, 0) - i)),
      "chót lồng tròn dần, không phẳng",
    ).toEqual([6, 8, 10, 12]);
    expect(beX(long_, min(long_, 0) + 1), "lồng thuôn về phía cán").toBeLessThan(rong(long_) - 1);
    const xL = Math.round(tb(long_, 0) - 0.5);
    const sang = long_.filter(
      (q) => q[0] === xL && [dai("MAIN")[0], dai("MAIN")[1]].includes(q[2]),
    );
    expect(doan(sang, xL, 0), "ba sợi").toBe(3);
    // 134: que mảnh, thân đỏ tròn hai đầu, vệt sốt vàng chạy từ mép này sang mép kia
    const xx = o0("134");
    const [ruot, sot] = [cua(xx, "MAIN"), cua(xx, "GOLD")];
    expect(ruot.length, "xúc xích").toBeGreaterThanOrEqual(44);
    expect(sot.length, "sốt").toBeGreaterThanOrEqual(12);
    expect(rong(sot), "sốt ngoằn ngoèo").toBeGreaterThanOrEqual(5);
    expect(hang(sot, 0).length, "sốt chạy dọc").toBeGreaterThanOrEqual(7);
    expect(beX(xx, max(xx, 0)), "đầu tròn").toBeLessThan(rong(ruot));
    // 135: cán gỗ, mặt vợt màu phụ tô phẳng rộng gấp đôi cán, vạch gỗ ngang chỗ nối
    const vb = o0("135");
    const [canV, matV] = [cua(vb, "MAIN"), cua(vb, "SUB")];
    expect(matV.length, "mặt vợt").toBeGreaterThanOrEqual(40);
    expect(rong(matV), "mặt rộng").toBeGreaterThanOrEqual(beX(canV, min(canV, 0) + 1) * 2);
    expect(cua(vb, "WHITE"), "không có đốm trắng").toEqual([]);
    expect(
      new Set(matV.map((q) => q[2]).filter((c) => c !== dai("SUB")[3])).size,
      "mặt phẳng một sắc",
    ).toBe(1);
    expect(rong(canV), "vạch gỗ ngang").toBeGreaterThanOrEqual(8);
    expect(tb(canV, 0), "cán phía tay").toBeLessThan(tb(matV, 0) - 4);
  });
});

it("tờ lớp và thẻ đã commit đúng bằng đầu ra của mã; gói game chưa có tệp nào của lô", () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "lo-32-"));
  try {
    writeLo32(path.join(dir, "lop"));
    for (const S of SZ) {
      const [a, b] = [path.join(dir, "lop", S.id), repo(`docs/art/ngoai-hinh/lo-32/${S.id}`)];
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
    writeLo32TuLam(dir);
    const doc = (d: string) => JSON.parse(fs.readFileSync(path.join(d, "manifest.json"), "utf-8"));
    const [moi, cu] = [doc(dir), doc(repo("docs/art/tu-lam"))];
    const the = theLo32() as any[];
    expect(the.map((t) => t.ma)).toEqual([
      ...MA_TOC_LO_32.map((m: number) => `TOC-${m}`),
      ...MA_MAT_LO_32.map((m: number) => `MAT-${m}`),
      ...MA_PHU_KIEN_32.map((m) => `PK-${m}`),
      ...MA_KIEM_LO_32.map((m: string) => `VK-${m.padStart(2, "0")}`),
    ]);
    for (const t of the) {
      expect(cu.ma[t.ma]).toEqual(moi.ma[t.ma]);
      expect(t.chu_thich.length, t.ma).toBeLessThanOrEqual(200);
      expect(t.chu_thich).not.toContain("undefined");
      expect(
        fs
          .readFileSync(repo(`docs/art/tu-lam/${t.ma}/T.png`))
          .equals(fs.readFileSync(path.join(dir, t.ma, "T.png"))),
        `${t.ma} lệch: chạy node client/scripts/avatar/the-lo-32.mjs`,
      ).toBe(true);
    }
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
}, 60000);
