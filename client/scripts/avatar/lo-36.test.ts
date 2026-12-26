// Lô ngoại hình ba mươi sáu (QUYET_DINH_M3 mục 100.4, #2830): kiểu tóc 161-164, mặt 159-162, phụ kiện 143-146, ngoại hình vũ khí 148-151.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { COSMETICS } from "../../../shared/src/cosmetics";
import { composeFrame, frameLayers, LOOKS } from "./compose.mjs";
import { MA_MAT_MOI, MA_TOC_MOI } from "./dau-moi.mjs";
import { MA_MAT_MOI_2, MA_TOC_MOI_2 } from "./dau-moi-2.mjs";
import { DRAWN_DIRS, GENDERS, SHEET_ANIMS, writeLo36 } from "./gen-avatar.mjs";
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
import { MA_KIEM_LO_32, MA_MAT_LO_32, MA_PHU_KIEN_32, MA_TOC_LO_32 } from "./lo-32.mjs";
import { MA_KIEM_LO_33, MA_MAT_LO_33, MA_PHU_KIEN_33, MA_TOC_LO_33 } from "./lo-33.mjs";
import { MA_KIEM_LO_34, MA_MAT_LO_34, MA_PHU_KIEN_34, MA_TOC_LO_34 } from "./lo-34.mjs";
import { MA_KIEM_LO_35, MA_MAT_LO_35, MA_PHU_KIEN_35, MA_TOC_LO_35 } from "./lo-35.mjs";
import * as LO36 from "./lo-36.mjs";
import { MA_KIEM_LO_9, MA_MAT_LO_9, MA_PHU_KIEN_9, MA_TOC_LO_9 } from "./lo-9.mjs";
import { MA_MAT, matTile } from "./mat.mjs";
import { MA_PHU_KIEN_2, phuKienLayer2 } from "./phu-kien-2.mjs";
import { MA_PHU_KIEN_3 } from "./phu-kien-3.mjs";
import { SIZES, skeleton } from "./rig.mjs";
import { MA_SHOP } from "./shop.mjs";
import { theLo36, writeLo36TuLam } from "./the-lo-36.mjs";
import { MA_TOC, tocLay, tocSau, tocTruoc } from "./toc.mjs";

const { KIEM_LO_36, KIEM_LO_36_MAU, MA_KIEM_LO_36, MA_MAT_LO_36, MA_PHU_KIEN_36, MA_TOC_LO_36, PHU_KIEN_36, PHU_KIEN_36_MAU, TOC_LO_36 } = LO36 as any; // prettier-ignore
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
  ...MA_TOC_LO_34,
  ...MA_TOC_LO_35,
  ...MA_TOC_LO_36,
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
  ...MA_MAT_LO_34,
  ...MA_MAT_LO_35,
  ...MA_MAT_LO_36,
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
  expect(MA_TOC_LO_36).toEqual([161, 162, 163, 164]);
  expect(MA_KIEM_LO_36).toEqual(["148", "149", "150", "151"]);
  expect(Object.keys(KIEM_LO_36_MAU)).toEqual(MA_KIEM_LO_36);
  expect(MA_MAT_LO_36).toEqual([159, 160, 161, 162]);
  expect(MA_PHU_KIEN_36).toEqual(["143", "144", "145", "146"]);
  expect(Object.keys(PHU_KIEN_36_MAU)).toEqual(MA_PHU_KIEN_36);
  for (const [o, ds] of [
    ["hair", MA_TOC_LO_36],
    ["weaponSkin", MA_KIEM_LO_36.map(Number)],
    ["face", MA_MAT_LO_36],
    ["accessory", MA_PHU_KIEN_36.map(Number)],
  ] as const)
    for (const c of COSMETICS.filter((k) => k.slot === o)) expect(ds).not.toContain(c.code);
  for (const g of ["nam", "nu"])
    expect(Object.values(TOC_LO_36).filter((d: any) => d.cho === g)).toHaveLength(2);
  const id = [...Object.values(KIEM_LO_36), ...Object.values(PHU_KIEN_36)].map((d: any) => d.id);
  expect(new Set([...id, ...COSMETICS.map((c) => c.id)]).size).toBe(id.length + COSMETICS.length);
});

describe("kiểu tóc 161-164", () => {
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
      for (const m of MA_TOC_LO_36)
        for (const p of [sau(S, m, d), sau(S, m, d, 1), truoc(S, m, d)])
          for (const [x, y, c] of p) {
            const [u, v] = [x + T.ox, y + T.oy];
            if (!ok.has(c) || u < 1 || u > T.w - 2 || v < 1 || v > T.h - 2)
              loi.push(`kiểu ${m} ${d} (${x},${y})`);
          }
    }
    expect(loi).toEqual([]);
  });

  // N báo ở #3265: đồ cài hẹp không che hết trán nên da lộ ra TRÊN đường chân tóc
  it.each(CO)("%s: không hở da giữa đồ cài và chân tóc", (_i, S) => {
    // da một màu riêng để đọc thẳng trên khung ghép; tóc lấy từ lớp tóc trước để không lẫn lông mày
    const DA = 0xff0001;
    for (const g of ["nam", "nu"] as const)
      for (const d of ["down", "down_right", "right"])
        for (const m of MA_TOC_LO_36) {
          const look = { ...LOOKS[g], toc: m, kiem: null, skin: [DA, DA, DA, DA] };
          const t = (frameLayers(S, look, d, "idle", 0).parts as any).hairFront;
          const toc = new Set(diem(t.layer.paint(), -t.x, -t.y).map((q) => `${q[0]},${q[1]}`));
          const da = diem(composeFrame(S, look, d, "idle", 0)).filter((q) => q[2] === DA);
          // chỉ xét từ chân tóc trở lên: dưới đó là vành tai xen tóc mai
          const yT = t.y + headTileSize(S).oy - S.headR * 0.4;
          expect(da.length, `kiểu ${m} ${d}: thấy mặt`).toBeGreaterThan(20);
          const ho = da.filter(
            ([x, y]) => y < yT && (toc.has(`${x},${y + 1}`) || toc.has(`${x},${y + 2}`)),
          );
          expect(ho, `kiểu ${m} ${g} ${d}`).toEqual([]);
        }
  });

  it.each(CO)("%s: góc chéo: món trên đầu không bẹp quá nửa so với nhìn thẳng", (_i, S) => {
    const rong = (p: Diem[]) => Math.max(...p.map((q) => q[0])) - Math.min(...p.map((q) => q[0])) + 1; // prettier-ignore
    for (const m of MA_TOC_LO_36) {
      const mon = (p: Diem[]) => rong(cua(p, "GOLD", "WHITE", "SUB").filter((q) => q[1] < -S.headR * 0.9)); // prettier-ignore
      const thang = mon(truoc(S, m));
      expect(mon(truoc(S, m, "down_right")), `${m} trước`).toBeGreaterThan(thang * 0.5);
      expect(mon(dau(S, tocLay(S, "up_right", 0, m))), `${m} sau`).toBeGreaterThan(thang * 0.5);
    }
  });

  it.each(CO)("%s: góc chéo: bảo toàn khối hộp bắp rang, cúp, bánh mì kẹp, đầu chuột", (_i, S) => {
    const rongC = (p: Diem[]) => Math.max(...hang(p, 0)) - Math.min(...hang(p, 0));
    for (const lay of [
      (m: number, d: boolean) => truoc(S, m, d ? "down_right" : "down"),
      (m: number, d: boolean) => dau(S, tocLay(S, d ? "up_right" : "up", 0, m)),
    ]) {
      const mon = (m: number, d: boolean) => cua(lay(m, d), "GOLD", "WHITE", "SUB");
      for (const m of MA_TOC_LO_36) {
        const [cheo, thang] = [mon(m, true), mon(m, false)];
        expect(rongC(cheo), `${m}: không phình`).toBeLessThanOrEqual(rongC(thang));
        expect(cheo.length, `${m}: đủ khối`).toBeGreaterThan(thang.length * 0.85);
      }
    }
  });
  it.each(CO)("%s: không kiểu nào che mắt của mặt nào", (_i, S) => {
    for (const d of ["down", "right"])
      for (const t of MA_TOC_LO_36) {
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
      // 161: hộp sọc dọc màu phụ xen trắng, loe lên miệng; bắp trắng vàng trào trên miệng hộp
      const bap = lay(161);
      const [socB, trangB, vangB] = [cua(bap, "SUB"), cua(bap, "WHITE"), cua(bap, "GOLD")];
      const mieng = cao(socB);
      expect(socB.length, "sọc hộp").toBeGreaterThanOrEqual(34);
      expect(doan(socB, mieng), "sọc miệng hộp").toBe(4);
      for (const y of hang(socB)) expect(doan(socB, y), `sọc hàng ${y}`).toBeGreaterThanOrEqual(2);
      const hop = [...socB, ...trangB];
      expect(beY(hop, mieng) - beY(hop, day(socB)), "hộp loe").toBeGreaterThanOrEqual(4);
      expect(trangB.filter((q) => q[1] < mieng).length, "bắp trắng").toBeGreaterThanOrEqual(22);
      expect(vangB.length, "bắp vàng").toBeGreaterThanOrEqual(15);
      expect(day(vangB), "bắp trên miệng hộp").toBeLessThan(mieng);
      // 162: lòng cúp vàng, hai quai tách khỏi lòng cúp, cổ thắt, ngôi sao năm điểm, đế màu phụ rộng
      const cup = lay(162);
      const vangC = cua(cup, "GOLD");
      const deC = cua(cup, "SUB").filter((q) => q[1] > day(vangC));
      const saoC = cua(cup, "SUB").filter((q) => q[1] < day(vangC));
      expect(vangC.length, "cúp vàng").toBeGreaterThanOrEqual(70);
      expect(doan(cua(cup, "GOLD", "WHITE", "SUB"), cao(vangC) + 2), "hai quai").toBe(3);
      expect(beY(vangC, cao(vangC) + 2), "quai rộng").toBeGreaterThanOrEqual(15);
      expect(Math.min(...hang(vangC).map((y) => beY(vangC, y))), "cổ thắt").toBeLessThanOrEqual(3);
      expect(hang(vangC).filter((y) => beY(vangC, y) <= 5).length, "cổ dài").toBeGreaterThanOrEqual(
        2,
      );
      expect(saoC.length, "ngôi sao").toBe(5);
      expect(deC.length, "đế cúp").toBeGreaterThanOrEqual(20);
      expect(cua(cup, "WHITE").length, "vệt sáng cúp").toBeGreaterThanOrEqual(3);
      // 163: từ trên xuống: vỏ bánh rắc mè, xà lách trắng chìa rộng, lát cà một hàng, thịt sẫm, đế bánh
      const bk = lay(163);
      const [vo, xa, ca, thit] = [
        cua(bk, "GOLD"),
        cua(bk, "WHITE"),
        cua(bk, "SUB"),
        cua(bk, "GRIP"),
      ];
      const yX = cao(ca) - 1;
      expect(hang(ca).length, "một hàng cà").toBe(1);
      expect(ca.length, "lát cà").toBeGreaterThanOrEqual(12);
      expect(beY(xa, yX), "xà lách chìa").toBeGreaterThan(
        Math.max(...hang(vo).map((y) => beY(vo, y))),
      );
      expect(
        xa.filter((q) => q[1] < yX - 1 && dai("WHITE").indexOf(q[2]) === 0).length,
        "hạt mè",
      ).toBeGreaterThanOrEqual(2);
      expect(vo.filter((q) => q[1] < yX).length, "vỏ bánh").toBeGreaterThanOrEqual(40);
      expect(thit.filter((q) => q[1] > cao(ca)).length, "thịt").toBeGreaterThanOrEqual(26);
      expect(vo.filter((q) => q[1] > day(thit)).length, "đế bánh").toBeGreaterThanOrEqual(24);
      // 164: hai tai tròn tách nhau rộng hơn đầu; nhìn trước lòng tai trắng, hai mắt, mõm trắng có mũi; gáy trơn
      const chu = lay(164);
      // hàng chân tóc không rộng hơn 14 điểm kể cả viền: 16 thì thò hai bên đầu thành vành mũ (M góp ý ở #3270)
      expect(beY(cua(chu, "HAIR"), day(cua(chu, "SUB")) + 1), "chân tóc chuột").toBeLessThanOrEqual(
        truocMat ? 14 : 16,
      );

      const [longC, trangC, denC] = [cua(chu, "SUB"), cua(chu, "WHITE"), cua(chu, "GRIP")];
      expect(longC.length, "đầu chuột").toBeGreaterThanOrEqual(111);
      expect(doan(longC, cao(longC)), "hai tai").toBe(2);
      expect(
        beY(longC, cao(longC) + 2) - beY(longC, cao(longC) + 7),
        "tai rộng hơn đầu",
      ).toBeGreaterThanOrEqual(6);
      const xC = (Math.min(...hang(longC, 0)) + Math.max(...hang(longC, 0))) / 2;
      if (truocMat) {
        for (const b of [-1, 1]) {
          expect(
            trangC.filter((q) => (q[0] - xC) * b > 3).length,
            `lòng tai ${b}`,
          ).toBeGreaterThanOrEqual(6);
          expect(denC.filter((q) => (q[0] - xC) * b > 1).length, `mắt chuột ${b}`).toBe(2);
        }
        expect(
          trangC.filter((q) => Math.abs(q[0] - xC) < 3).length,
          "mõm chuột",
        ).toBeGreaterThanOrEqual(8);
        expect(denC.filter((q) => Math.abs(q[0] - xC) <= 1).length, "mũi chuột").toBe(1);
      } else expect([...trangC, ...denC], "gáy chuột trơn").toEqual([]);
    }
  });
});

describe("khuôn mặt 159-162", () => {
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
        for (const m of MA_MAT_LO_36) {
          expect(cua(mat(S, m, d), "EYE").length + cua(mat(S, m, d), "GRIP", "GOLD", "LIP").length, `${m} ${d}`).toBeGreaterThan(0); // prettier-ignore
          expect(cua(mat(S, m, d, 1), "EYE"), `${m} ${d}`).toEqual([]);
          for (const q of [...mat(S, m, d), ...mat(S, m, d, 1)]) expect(ok.has(q[2])).toBe(true);
          expect(
            [...co(m)].filter((k) => !goc.has(k)),
            `mặt ${m} ${d}`,
          ).toEqual([]);
        }
      }
      for (const m of MA_MAT_LO_36) expect(mat(S, m, "up")).toEqual([]);
    },
  );

  it.each(CO)("%s: nét riêng: trăng khuyết / đồng hồ / bánh quy / chim đỏ", (_i, S) => {
    const max = (p: Diem[], i: 0 | 1) => Math.max(...p.map((q) => q[i]));
    const min = (p: Diem[], i: 0 | 1) => Math.min(...p.map((q) => q[i]));
    const thuong = mat(S, 1);
    const moiY = min(cua(thuong, "LIP"), 1);
    // bốn mặt nạ kín chừa đúng tròng mắt ở mọi hướng
    for (const m of MA_MAT_LO_36)
      for (const d of ["down", "right", "down_right"])
        expect(cua(mat(S, m, d), "EYE"), `${m} ${d}: tròng mắt`).toEqual(cua(mat(S, 1, d), "EYE"));
    const mucM = cua(thuong, "EYE");
    // ngay cạnh mắt là một sắc phẳng của mặt nạ, hoa văn không dính tròng mắt
    for (const [m, van] of [[159, ["GRIP"]], [160, ["GRIP", "GOLD"]], [161, ["GRIP"]], [162, ["GRIP", "GOLD"]]] as const) // prettier-ignore
      for (const d of ["down", "right", "down_right"])
        for (const [x, y] of cua(mat(S, 1, d), "EYE"))
          for (const i of [-1, 1])
            expect(cua(mat(S, m, d), ...van).some((q) => q[0] === x + i && q[1] === y), `${m} ${d} (${x + i},${y})`).toBe(false); // prettier-ignore
    const ngoaiMat = (p: Diem[]) => p.filter((q) => q[1] < min(mucM, 1) - 1 || q[1] > max(mucM, 1));
    // 159: vành trăng vàng bên trái, trời đêm sẫm bên phải điểm sao trắng rời
    const tr = mat(S, 159);
    const [trang, dem, sao] = [cua(tr, "GOLD"), cua(tr, "GRIP"), cua(tr, "WHITE")].map(
      ngoaiMat,
    ) as [Diem[], Diem[], Diem[]];
    expect(trang.length, "vành trăng").toBeGreaterThanOrEqual(36);
    expect(dem.length, "trời đêm").toBeGreaterThanOrEqual(30);
    expect(max(trang, 0), "trăng một bên").toBeLessThanOrEqual(1);
    expect(tb(dem, 0) - tb(trang, 0), "đêm bên kia").toBeGreaterThanOrEqual(4.7);
    expect(new Set(trang.map((q) => q[2])).size, "trăng hai sắc").toBeGreaterThanOrEqual(2);
    expect(sao.length, "sao").toBeGreaterThanOrEqual(6);
    expect(cum(sao), "sao rời").toBe(sao.length);
    // 160: mặt số trắng viền vàng, vạch giờ trên dưới, kim dọc và kim ngang chụm ở chấm đỏ
    const dh = mat(S, 160);
    const [vanh, so, kim, tamD] = [
      cua(dh, "GOLD"),
      cua(dh, "WHITE"),
      cua(dh, "GRIP"),
      cua(dh, "LIP"),
    ];
    expect(so.length, "mặt số").toBeGreaterThanOrEqual(44);
    for (const y of hang(so)) for (const b of [-1, 1]) expect(vanh.some((q) => q[1] === y && (q[0] + 0.5) * b > 2), `vành ${b} hàng ${y}`).toBe(true); // prettier-ignore
    expect(tamD.length, "chấm giữa").toBe(1);
    const [xT, yT] = tamD[0]!;
    expect(
      kim.filter((q) => q[0] === xT && q[1] > 0 && q[1] < yT).length,
      "kim dọc",
    ).toBeGreaterThanOrEqual(2);
    expect(kim.filter((q) => q[1] === yT && q[0] > xT).length, "kim ngang").toBe(3);
    expect(kim.filter((q) => q[1] === yT && q[0] < xT).length, "kim một phía").toBe(0);
    for (const y of [min(kim, 1), max(kim, 1)]) expect(kim.filter((q) => q[1] === y).map((q) => q[0]), `vạch giờ ${y}`).toEqual([-1, 0]); // prettier-ignore
    // 161: nền vàng, hạt sẫm rời rải hai bên, mép nướng sẫm hơn
    const bq = mat(S, 161);
    const [banh, hatB] = [cua(bq, "GOLD"), cua(bq, "GRIP")];
    expect(banh.length, "nền bánh").toBeGreaterThanOrEqual(66);
    expect(cum(hatB), "hạt rời").toBeGreaterThanOrEqual(8);
    for (const b of [-1, 1]) expect(hatB.filter((q) => (q[0] + 0.5) * b > 1).length, `hạt bên ${b}`).toBeGreaterThanOrEqual(8); // prettier-ignore
    const mepB = banh.filter((q) => q[2] === dai("GOLD")[2]);
    expect(mepB.length, "mép nướng").toBeGreaterThanOrEqual(14);
    expect(
      mepB.every(
        (q) =>
          q[1] > moiY + 1 ||
          !banh.some((p) => p[1] === q[1] && Math.abs(p[0] + 0.5) > Math.abs(q[0] + 0.5) + 0.1),
      ),
      "mép ở ngoài cùng",
    ).toBe(true);
    // 162: đầu đỏ có vằn trán, mảng sẫm ôm mỏ vàng, mỏ hẹp dần xuống
    const cd = mat(S, 162);
    const [doC, denM, moC] = [cua(cd, "LIP"), cua(cd, "GRIP"), cua(cd, "GOLD")];
    expect(doC.length, "đầu đỏ").toBeGreaterThanOrEqual(64);
    expect(
      doC.filter((q) => q[1] < 0 && q[2] === dai("LIP")[2]).length,
      "vằn trán",
    ).toBeGreaterThanOrEqual(14);
    expect(
      hang(moC).map((y) => moC.filter((q) => q[1] === y).length),
      "mỏ nhọn",
    ).toEqual([4, 2]);
    expect(min(denM, 1), "mảng sẫm dưới mắt").toBeGreaterThan(min(mucM, 1));
    expect(denM.length, "mảng sẫm").toBeGreaterThanOrEqual(16);
    for (const [x, y] of moC) for (const b of [-1, 1]) expect([...denM, ...moC].some((q) => q[0] === x + b && q[1] === y), `ôm mỏ (${x},${y})`).toBe(true); // prettier-ignore
  });
});

describe("phụ kiện 143-146", () => {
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
              const moi = MA_PHU_KIEN_36.map((m: string) => ve(S, m, g, d, a, f)) as Diem[][];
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
                ...MA_PHU_KIEN_33,
                ...MA_PHU_KIEN_34,
                ...MA_PHU_KIEN_35,
              ].map((m) => ve(S, m, g, d, a, f)); // prettier-ignore
              const het = [...cu, ...moi].map((p) => JSON.stringify(p));
              expect(new Set(het).size).toBe(f ? 4 : 140);
              moi.forEach((p, i) => {
                const nhan = `${MA_PHU_KIEN_36[i]} ${g} ${d} ${a} ${f}`;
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

  it.each(CO)("%s: chéo sau: đom đóm không che bàn tay giơ lên khi bổ", (_i, S) => {
    for (const g of GENDERS)
      for (const m of ["146"]) {
        // mọi khung động tác: đom đóm ở nguyên bên trái, đổi bên giữa đòn thì che bàn tay đang giơ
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

  it.each(CO)("%s: nét riêng: chồn hôi / chuột túi / thú mỏ vịt / đom đóm", (_i, S) => {
    const thap = (p: Diem[]) => Math.max(...p.map((q) => q[1]));
    for (const g of GENDERS)
      for (const d of DRAWN_DIRS) {
        const nhan = `${g} ${d}`;
        const J = skeleton(S, g, d, "idle", 0) as any;
        const nhip = (m: string) => [0, 1, 2, 3, 4, 5].map((f) => ve(S, m, g, d, "walk", f));
        for (const m of MA_PHU_KIEN_36)
          expect(new Set(nhip(m).map((p) => JSON.stringify(p))).size, `${m} ${nhan}: động theo nhịp`).toBeGreaterThan(1); // prettier-ignore
        const cao = (p: Diem[]) => Math.min(...p.map((q) => q[1]));
        const xaNg = (p: Diem[]) => Math.abs(tb(p, 0) - J.hipC.x);
        const daiNhip = (m: string, f: (p: Diem[]) => number) => {
          const v = nhip(m).map(f);
          return Math.max(...v) - Math.min(...v);
        };
        // ba con vật sát đất, đầu quay ra ngoài hoặc theo chiều đi
        for (const m of ["143", "144", "145"])
          expect(thap(ve(S, m, g, d)), `${m} ${nhan}`).toBeGreaterThanOrEqual(S.ground - 2);
        const huong = (truoc_: Diem[], sau_: Diem[], ten: string) => {
          if (d !== "right")
            expect(xaNg(truoc_), `${nhan}: ${ten} quay ra`).toBeGreaterThan(xaNg(sau_));
          else expect(tb(truoc_, 0), `${nhan}: ${ten} theo chiều đi`).toBeGreaterThan(tb(sau_, 0));
        };
        const day_ = thap;
        const tren = (p: Diem[], n: number) => p.filter((q) => q[1] < cao(p) + n);
        const duoi = (p: Diem[], n: number) => p.filter((q) => q[1] >= cao(p) + n);
        // 143: mình sẫm, đuôi trắng cong cao phía sau, sọc trắng chạy tới lưng
        const xu = ve(S, "143", g, d);
        const [minhX, duoiX] = [cua(xu, "MAIN"), cua(xu, "WHITE")];
        expect(minhX.length, `${nhan}: mình chồn`).toBeGreaterThanOrEqual(33);
        expect(duoiX.length, `${nhan}: đuôi trắng`).toBeGreaterThanOrEqual(20);
        // ở cỡ nhỏ đầu và mình cùng sắc sẫm: mắt và chót mõm trắng tách khỏi sọc mới nhận ra cái đầu (N góp ý ở #3270)
        const le = duoiX.filter(
          (q) => !duoiX.some((v) => Math.abs(v[0] - q[0]) + Math.abs(v[1] - q[1]) === 1),
        );
        expect(le.length, `${nhan}: mắt chồn`).toBeGreaterThanOrEqual(4);
        expect(
          minhX.every((q) => q[2] === dai("MAIN")[2]),
          `${nhan}: chồn màu sẫm`,
        ).toBe(true);
        expect(cao(duoiX), `${nhan}: đuôi cao nhất`).toBeLessThan(cao(minhX));
        expect(cum(duoiX), `${nhan}: đuôi liền sọc, mắt, chót mõm`).toBe(3);
        expect(day_(duoiX) - cao(duoiX), `${nhan}: sọc tới lưng`).toBeGreaterThanOrEqual(6);
        huong(duoi(minhX, 4), tren(duoiX, 3), "đầu chồn");
        // 144: đứng thẳng cao hơn rộng, hai tai dài, túi màu phụ có con, đuôi kéo ra sau
        const tui = ve(S, "144", g, d);
        const [minhT, tuiT, conT] = [cua(tui, "MAIN"), cua(tui, "SUB"), cua(tui, "WHITE")];
        expect(minhT.length, `${nhan}: mình chuột túi`).toBeGreaterThanOrEqual(45);
        expect(doan(minhT, cao(minhT)), `${nhan}: hai tai`).toBe(2);
        expect(doan(minhT, cao(minhT) + 1), `${nhan}: tai dài`).toBe(2);
        expect(hang(tui).length, `${nhan}: đứng cao`).toBeGreaterThan(hang(tui, 0).length + 1);
        expect(conT.length, `${nhan}: con trong túi`).toBe(1);
        expect(
          tuiT.filter((q) => Math.hypot(q[0] - conT[0]![0], q[1] - conT[0]![1]) <= 2.3).length,
          `${nhan}: túi`,
        ).toBeGreaterThanOrEqual(10);
        huong(tren(minhT, 5), duoi(minhT, 10), "đầu chuột túi");
        // 145: mình bẹt dài, mỏ và chân màu phụ, đuôi dẹt có vân phía sau
        const mv = ve(S, "145", g, d);
        const minhV = cua(mv, "MAIN");
        const moV = cua(mv, "SUB").filter((q) => q[1] < cao(minhV) + 5);
        const chanV = cua(mv, "SUB").filter((q) => q[1] >= cao(minhV) + 5);
        const duoiV = minhV.filter(
          (q) => q[2] === dai("MAIN")[2] && Math.abs(q[0] - tb(mv, 0)) > 3,
        );
        expect(minhV.length, `${nhan}: mình thú mỏ vịt`).toBeGreaterThanOrEqual(43);
        expect(moV.length, `${nhan}: mỏ bẹt`).toBeGreaterThanOrEqual(7);
        expect(chanV.length, `${nhan}: chân màng`).toBeGreaterThanOrEqual(2);
        expect(duoiV.length, `${nhan}: đuôi có vân`).toBeGreaterThanOrEqual(6);
        const van = duoiV.filter((q) =>
          duoiV.some((v) => Math.abs(v[0] - q[0]) === 1 && Math.abs(v[1] - q[1]) === 1),
        );
        expect(van.length, `${nhan}: vân đuôi so le`).toBeGreaterThanOrEqual(5);
        expect(hang(duoiV).length, `${nhan}: đuôi dẹt to`).toBeGreaterThanOrEqual(4);
        expect(hang(mv, 0).length, `${nhan}: thân dài`).toBeGreaterThan(hang(mv).length + 2);
        huong(moV, minhV, "mỏ thú");
        huong(moV, duoiV, "đuôi phía sau, mỏ");
        // 146: đốm sáng vàng lõi trắng ở đuôi, quầng to nhỏ theo nhịp, cánh trắng vỗ lên xuống, bay trên hông
        const dd = ve(S, "146", g, d);
        const [minhD, sangD] = [cua(dd, "MAIN"), cua(dd, "GOLD")];
        expect(minhD.length, `${nhan}: mình đom đóm`).toBeGreaterThanOrEqual(8);
        expect(sangD.length, `${nhan}: đốm sáng`).toBeGreaterThanOrEqual(7);
        expect(
          Math.abs(tb(sangD, 0) - tb(minhD, 0)),
          `${nhan}: sáng ở đuôi`,
        ).toBeGreaterThanOrEqual(7.1);
        const loi = cua(dd, "WHITE").filter((q) =>
          sangD.some((v) => v[1] === q[1] && Math.abs(v[0] - q[0]) === 1),
        );
        expect(loi.length, `${nhan}: lõi trắng`).toBeGreaterThanOrEqual(2);
        expect(
          daiNhip("146", (p) => cua(p, "GOLD").length),
          `${nhan}: quầng chớp`,
        ).toBeGreaterThanOrEqual(6);
        expect(daiNhip("146", (p) => tb(cua(p, "WHITE"), 1) - tb(cua(p, "MAIN"), 1)), `${nhan}: vỗ cánh`).toBeGreaterThanOrEqual(4.3); // prettier-ignore
        expect(thap(dd), nhan).toBeLessThan(J.hipC.y);
      }
  });
});

describe("ngoại hình vũ khí 148-151", () => {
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
        ...MA_KIEM_LO_34,
        ...MA_KIEM_LO_35,
        ...MA_KIEM_LO_36,
      ];
      expect(new Set(het.map((m) => JSON.stringify(o(S, m)))).size).toBe(het.length);
      for (const m of MA_KIEM_LO_36) {
        const goc = Array.from({ length: 8 }, (_, a) => o(S, m, a));
        expect(new Set(goc.map((p) => JSON.stringify(p))).size, m).toBe(8);
        goc.forEach((p, a) => {
          for (const [x, y, c] of p)
            if (!ok.has(c) || Math.max(Math.abs(x + 0.5), Math.abs(y + 0.5)) > n / 2 - 1)
              expect.fail(`${m} góc ${a} (${x},${y}) #${c.toString(16)}`);
        });
        const lech = Math.abs(Math.max(...o(S, m).map((q) => q[0])) - mui);
        expect(lech, `${m}: mũi`).toBeLessThan(2);
      }
    },
  );

  it.each(CO)("%s: nét riêng: nĩa ăn / đàn nhị / xiên nướng / nến lớn", (_i, S) => {
    const max = (p: Diem[], i: 0 | 1) => Math.max(...p.map((q) => q[i]));
    const min = (p: Diem[], i: 0 | 1) => Math.min(...p.map((q) => q[i]));
    const rong = (p: Diem[]) => max(p, 1) - min(p, 1) + 1;
    const beX = (p: Diem[], x: number) => rong(p.filter((q) => q[0] === x));
    const o0 = (m: string) => o(S, m).filter((q) => q[0] > 0);
    // 148: khoen màu phụ ở cổ, đầu nĩa bè ra ba răng rời
    const nia = o0("148");
    const [kimN, khoenN] = [cua(nia, "MAIN"), cua(nia, "SUB")];
    const cotN = (x: number) => cum(kimN.filter((q) => q[0] === x));
    expect(kimN.length, "đầu nĩa").toBeGreaterThanOrEqual(60);
    expect(cotN(max(kimN, 0)), "ba răng").toBe(3);
    expect(hang(kimN, 0).filter((x) => cotN(x) === 3).length, "răng dài").toBeGreaterThanOrEqual(5);
    expect(rong(kimN), "đầu bè").toBeGreaterThanOrEqual(10);
    expect(khoenN.length, "khoen nĩa").toBeGreaterThanOrEqual(8);
    expect(max(khoenN, 0), "khoen dưới răng").toBeLessThan(max(kimN, 0) - 6);
    // răng nĩa cách nhau ít nhất hai điểm để góc chéo không dính thành bàn tay
    const coN = new Set(kimN.filter((q) => q[0] === max(kimN, 0) - 1).map((q) => q[1]));
    const ho = [...Array(rong(kimN)).keys()]
      .map((i) => min(kimN, 1) + i)
      .filter((y) => !coN.has(y));
    expect(ho.length, "răng cách nhau").toBeGreaterThanOrEqual(4);
    // 149: bầu tròn ở cuối, vành màu phụ ôm mặt da trắng; hai trục vặn vàng cùng một bên cần, cách xa nhau
    const nh = o0("149");
    const [canN, bauN, daN, trucN] = [
      cua(nh, "MAIN"),
      cua(nh, "SUB"),
      cua(nh, "WHITE"),
      cua(nh, "GOLD"),
    ];
    expect(canN.length, "cần đàn").toBeGreaterThanOrEqual(7);
    expect(bauN.length, "bầu đàn").toBeGreaterThanOrEqual(32);
    expect(daN.length, "mặt da").toBeGreaterThanOrEqual(12);
    expect(trucN.length, "trục vặn").toBeGreaterThanOrEqual(7);
    expect(max(bauN, 0), "bầu ở cuối").toBe(max(nh, 0));
    for (const i of [0, 1] as const)
      expect(min(daN, i) > min(bauN, i) && max(daN, i) < max(bauN, i), `vành ôm mặt đàn ${i}`).toBe(
        true,
      );
    expect(
      Math.abs(rong(bauN) - (max(bauN, 0) - min(bauN, 0) + 1)),
      "bầu tròn",
    ).toBeLessThanOrEqual(1);
    expect(beX(bauN, max(bauN, 0)), "bầu bo góc").toBeLessThan(rong(bauN));
    expect(cum(trucN), "hai trục vặn").toBe(2);
    expect(max(trucN, 1), "trục một bên").toBeLessThanOrEqual(max(canN, 1));
    expect(max(trucN, 0) - min(trucN, 0), "trục cách xa").toBeGreaterThanOrEqual(3);
    // 150: năm miếng thịt / rau xen kẽ bề ngang gần bằng nhau, chót que gỗ ló ra
    const xn = o0("150");
    const [thitX, rau, que] = [cua(xn, "MAIN"), cua(xn, "SUB"), cua(xn, "GOLD")];
    expect([cum(thitX), cum(rau)], "ba thịt hai rau").toEqual([3, 2]);
    expect(thitX.length, "thịt").toBeGreaterThanOrEqual(30);
    expect(rau.length, "rau").toBeGreaterThanOrEqual(12);
    expect(thitX.length / rau.length, "thịt nhiều hơn hẳn rau").toBeGreaterThanOrEqual(2.5);
    expect(rong(thitX) - rong(rau), "miếng gần đều nhau").toBeLessThanOrEqual(2);
    expect(que.length, "đầu que").toBeGreaterThanOrEqual(6);
    expect(min(rau, 0) > min(thitX, 0) && max(rau, 0) < max(thitX, 0), "rau ở giữa").toBe(true);
    expect(min(que, 0), "chót que").toBeGreaterThan(max(thitX, 0));
    // 151: đĩa hứng rộng phía tay, thân màu chính, sáp trắng chảy rồi tới ngọn lửa vàng ở cuối
    const nen = o0("151");
    const [dia, than, sap, lua] = [
      cua(nen, "SUB"),
      cua(nen, "MAIN"),
      cua(nen, "WHITE"),
      cua(nen, "GOLD"),
    ];
    expect(rong(dia) - rong(than), "đĩa rộng").toBeGreaterThanOrEqual(4);
    expect(hang(dia, 0).length, "đĩa mỏng").toBeLessThanOrEqual(3);
    expect(than.length, "thân nến").toBeGreaterThanOrEqual(14);
    expect(sap.length, "sáp").toBeGreaterThanOrEqual(10);
    expect(lua.length, "lửa nến").toBeGreaterThanOrEqual(10);
    expect(
      tb(dia, 0) < tb(than, 0) && tb(than, 0) < tb(sap, 0) && tb(sap, 0) < tb(lua, 0),
      "thứ tự đĩa, thân, sáp, lửa",
    ).toBe(true);
    expect(max(lua, 0), "lửa ở cuối").toBe(max(nen, 0));
    expect(beX(lua, max(lua, 0)), "ngọn lửa thuôn").toBeLessThanOrEqual(2);
  });
});

it("tờ lớp và thẻ đã commit đúng bằng đầu ra của mã; gói game chưa có tệp nào của lô", () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "lo-36-"));
  try {
    writeLo36(path.join(dir, "lop"));
    for (const S of SZ) {
      const [a, b] = [path.join(dir, "lop", S.id), repo(`docs/art/ngoai-hinh/lo-36/${S.id}`)];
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
    writeLo36TuLam(dir);
    const doc = (d: string) => JSON.parse(fs.readFileSync(path.join(d, "manifest.json"), "utf-8"));
    const [moi, cu] = [doc(dir), doc(repo("docs/art/tu-lam"))];
    const the = theLo36() as any[];
    expect(the.map((t) => t.ma)).toEqual([
      ...MA_TOC_LO_36.map((m: number) => `TOC-${m}`),
      ...MA_MAT_LO_36.map((m: number) => `MAT-${m}`),
      ...MA_PHU_KIEN_36.map((m) => `PK-${m}`),
      ...MA_KIEM_LO_36.map((m: string) => `VK-${m.padStart(2, "0")}`),
    ]);
    for (const t of the) {
      expect(cu.ma[t.ma]).toEqual(moi.ma[t.ma]);
      expect(t.chu_thich.length, t.ma).toBeLessThanOrEqual(200);
      expect(t.chu_thich).not.toContain("undefined");
      expect(
        fs
          .readFileSync(repo(`docs/art/tu-lam/${t.ma}/T.png`))
          .equals(fs.readFileSync(path.join(dir, t.ma, "T.png"))),
        `${t.ma} lệch: chạy node client/scripts/avatar/the-lo-36.mjs`,
      ).toBe(true);
    }
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
}, 60000);
