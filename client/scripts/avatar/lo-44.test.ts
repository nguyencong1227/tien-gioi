// Lô ngoại hình bốn mươi bốn (QUYET_DINH_M3 mục 100.4, #2830): kiểu tóc 193-196, mặt 191-194, phụ kiện 175-178, ngoại hình vũ khí 180-183.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { COSMETICS } from "../../../shared/src/cosmetics";
import { composeFrame, frameLayers, LOOKS } from "./compose.mjs";
import { MA_MAT_MOI, MA_TOC_MOI } from "./dau-moi.mjs";
import { MA_MAT_MOI_2, MA_TOC_MOI_2 } from "./dau-moi-2.mjs";
import { DRAWN_DIRS, GENDERS, SHEET_ANIMS, writeLo44 } from "./gen-avatar.mjs";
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
import { MA_KIEM_LO_36, MA_MAT_LO_36, MA_PHU_KIEN_36, MA_TOC_LO_36 } from "./lo-36.mjs";
import { MA_KIEM_LO_37, MA_MAT_LO_37, MA_PHU_KIEN_37, MA_TOC_LO_37 } from "./lo-37.mjs";
import { MA_KIEM_LO_38, MA_MAT_LO_38, MA_PHU_KIEN_38, MA_TOC_LO_38 } from "./lo-38.mjs";
import { MA_KIEM_LO_39, MA_MAT_LO_39, MA_PHU_KIEN_39, MA_TOC_LO_39 } from "./lo-39.mjs";
import { MA_KIEM_LO_40, MA_MAT_LO_40, MA_PHU_KIEN_40, MA_TOC_LO_40 } from "./lo-40.mjs";
import { MA_KIEM_LO_41, MA_MAT_LO_41, MA_PHU_KIEN_41, MA_TOC_LO_41 } from "./lo-41.mjs";
import { MA_KIEM_LO_42, MA_MAT_LO_42, MA_PHU_KIEN_42, MA_TOC_LO_42 } from "./lo-42.mjs";
import { MA_KIEM_LO_43, MA_MAT_LO_43, MA_PHU_KIEN_43, MA_TOC_LO_43 } from "./lo-43.mjs";
import * as LO44 from "./lo-44.mjs";
import { MA_KIEM_LO_9, MA_MAT_LO_9, MA_PHU_KIEN_9, MA_TOC_LO_9 } from "./lo-9.mjs";
import { MA_MAT, matTile } from "./mat.mjs";
import { MA_PHU_KIEN_2, phuKienLayer2 } from "./phu-kien-2.mjs";
import { MA_PHU_KIEN_3 } from "./phu-kien-3.mjs";
import { SIZES, skeleton } from "./rig.mjs";
import { MA_SHOP } from "./shop.mjs";
import { theLo44, writeLo44TuLam } from "./the-lo-44.mjs";
import { MA_TOC, tocLay, tocSau, tocTruoc } from "./toc.mjs";

const { KIEM_LO_44, KIEM_LO_44_MAU, MA_KIEM_LO_44, MA_MAT_LO_44, MA_PHU_KIEN_44, MA_TOC_LO_44, PHU_KIEN_44, PHU_KIEN_44_MAU, TOC_LO_44 } = LO44 as any; // prettier-ignore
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
  ...MA_TOC_LO_37,
  ...MA_TOC_LO_38,
  ...MA_TOC_LO_39,
  ...MA_TOC_LO_40,
  ...MA_TOC_LO_41,
  ...MA_TOC_LO_42,
  ...MA_TOC_LO_43,
  ...MA_TOC_LO_44,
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
  ...MA_MAT_LO_37,
  ...MA_MAT_LO_38,
  ...MA_MAT_LO_39,
  ...MA_MAT_LO_40,
  ...MA_MAT_LO_41,
  ...MA_MAT_LO_42,
  ...MA_MAT_LO_43,
  ...MA_MAT_LO_44,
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
  expect(MA_TOC_LO_44).toEqual([193, 194, 195, 196]);
  expect(MA_KIEM_LO_44).toEqual(["180", "181", "182", "183"]);
  expect(Object.keys(KIEM_LO_44_MAU)).toEqual(MA_KIEM_LO_44);
  expect(MA_MAT_LO_44).toEqual([191, 192, 193, 194]);
  expect(MA_PHU_KIEN_44).toEqual(["175", "176", "177", "178"]);
  expect(Object.keys(PHU_KIEN_44_MAU)).toEqual(MA_PHU_KIEN_44);
  for (const [o, ds] of [
    ["hair", MA_TOC_LO_44],
    ["weaponSkin", MA_KIEM_LO_44.map(Number)],
    ["face", MA_MAT_LO_44],
    ["accessory", MA_PHU_KIEN_44.map(Number)],
  ] as const)
    for (const c of COSMETICS.filter((k) => k.slot === o)) expect(ds).not.toContain(c.code);
  for (const g of ["nam", "nu"])
    expect(Object.values(TOC_LO_44).filter((d: any) => d.cho === g)).toHaveLength(2);
  const id = [...Object.values(KIEM_LO_44), ...Object.values(PHU_KIEN_44)].map((d: any) => d.id);
  expect(new Set([...id, ...COSMETICS.map((c) => c.id)]).size).toBe(id.length + COSMETICS.length);
});

describe("kiểu tóc 193-196", () => {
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
      for (const m of MA_TOC_LO_44)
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
        for (const m of MA_TOC_LO_44) {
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
    for (const m of MA_TOC_LO_44) {
      const mon = (p: Diem[]) => rong(cua(p, "GOLD", "WHITE", "SUB").filter((q) => q[1] < -S.headR * 0.9)); // prettier-ignore
      const thang = mon(truoc(S, m));
      expect(mon(truoc(S, m, "down_right")), `${m} trước`).toBeGreaterThan(thang * 0.5);
      expect(mon(dau(S, tocLay(S, "up_right", 0, m))), `${m} sau`).toBeGreaterThan(thang * 0.5);
    }
  });

  it.each(CO)("%s: góc chéo: bảo toàn khối gà trống, hà mã, hòm thư, bình sữa", (_i, S) => {
    const rongC = (p: Diem[]) => Math.max(...hang(p, 0)) - Math.min(...hang(p, 0));
    for (const lay of [
      (m: number, d: boolean) => truoc(S, m, d ? "down_right" : "down"),
      (m: number, d: boolean) => dau(S, tocLay(S, d ? "up_right" : "up", 0, m)),
    ]) {
      const mon = (m: number, d: boolean) => cua(lay(m, d), "GOLD", "WHITE", "SUB");
      for (const m of MA_TOC_LO_44) {
        const [cheo, thang] = [mon(m, true), mon(m, false)];
        expect(rongC(cheo), `${m}: không phình`).toBeLessThanOrEqual(rongC(thang));
        expect(cheo.length, `${m}: đủ khối`).toBeGreaterThan(thang.length * 0.85);
      }
    }
  });
  // M báo ở #3283: TOC-184 (lô trước) từng có một chấm sẫm lơ lửng
  it.each(CO)("%s: góc chéo và nhìn thẳng: tóc liền một khối, không chấm rời", (_i, S) => {
    for (const m of MA_TOC_LO_44) {
      for (const d of ["down", "down_right", "right"])
        expect(cum(truoc(S, m, d)), `${m} ${d}`).toBe(1);
      for (const d of ["up_right", "up"])
        expect(cum(dau(S, tocLay(S, d, 0, m))), `${m} ${d}`).toBe(1);
    }
  });

  it.each(CO)("%s: không kiểu nào che mắt của mặt nào", (_i, S) => {
    for (const d of ["down", "right"])
      for (const t of MA_TOC_LO_44) {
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
      const giuaX = (p: Diem[]) => (Math.min(...hang(p, 0)) + Math.max(...hang(p, 0))) / 2;
      // 193: đầu gà trống trắng, mào đỏ ba chẽ, khoang cổ màu phụ; trước có hai mắt, mỏ vàng, hai yếm đỏ, sau có mào chạy xuống gáy và đốm
      const ga = lay(193);
      const [trG, doG, vangG, samG, coG] = [
        cua(ga, "WHITE"),
        cua(ga, "LIP"),
        cua(ga, "GOLD"),
        cua(ga, "GRIP"),
        cua(ga, "SUB"),
      ];
      const maoG = doG.filter((q) => q[1] < cao(trG));
      expect(trG.length, "đầu gà").toBeGreaterThanOrEqual(truocMat ? 61 : 73);
      expect(maoG.length, "mào").toBeGreaterThanOrEqual(15);
      expect([doan(maoG, cao(maoG)), hang(maoG).length, cum(maoG)], "mào ba chẽ").toEqual([
        3, 3, 1,
      ]);
      expect(beY(coG, day(coG)), "khoang cổ").toBeGreaterThanOrEqual(13);
      expect(day(coG), "khoang ở dưới").toBeGreaterThan(day(trG));
      if (truocMat) {
        expect(vangG.length, "mỏ").toBeGreaterThanOrEqual(11);
        expect(cum(vangG), "mỏ liền").toBe(1);
        expect(giuaX(vangG), "mỏ giữa mặt").toBe(giuaX(trG));
        expect(
          hang(samG).map((y) => doan(samG, y)),
          "hai mắt gà",
        ).toEqual([2, 2]);
        expect(day(vangG), "mỏ dưới mắt").toBeGreaterThan(day(samG));
        const yem = doG.filter((q) => q[1] > cao(trG));
        expect(
          hang(yem).map((y) => doan(yem, y)),
          "hai yếm",
        ).toEqual([2, 2]);
        expect(cao(yem), "yếm dưới mỏ").toBe(day(vangG) + 1);
      } else {
        expect([...vangG, ...samG], "gáy gà không mặt").toEqual([]);
        expect(doG.length - maoG.length, "mào xuống gáy").toBe(2);
        expect(cum(coG.filter((q) => q[1] < day(trG))), "đốm gáy gà").toBeGreaterThanOrEqual(6);
      }
      // 194: đầu hà mã màu phụ hai tai, mõm bè hơn trán; trước có hai mắt, hai lỗ mũi, miệng rộng hai răng, sau có hai nếp gáy
      const hm = lay(194);
      const [daH, trH, samH] = [cua(hm, "SUB"), cua(hm, "WHITE"), cua(hm, "GRIP")];
      expect(daH.length, "đầu hà mã").toBeGreaterThanOrEqual(truocMat ? 111 : 145);
      expect(doan(daH, cao(daH)), "hai tai hà mã").toBe(2);
      expect(
        Math.max(...hang(daH).map((y) => beY(daH, y))) - beY(daH, cao(daH) + 3),
        "mõm bè",
      ).toBeGreaterThanOrEqual(4);
      const sac1 = (p: Diem[], y: number) =>
        p.filter((q) => q[1] === y && q[2] === dai("SUB")[1]).length;
      if (truocMat) {
        const mieng = hang(samH).find((y) => samH.filter((q) => q[1] === y).length >= 9) as number;
        expect(mieng, "miệng rộng").toBeDefined();
        const matH = samH.filter((q) => q[1] < cao(daH) + 6);
        expect([matH.length, cum(matH)], "hai mắt hà mã").toEqual([8, 2]);
        const mui = samH.filter((q) => q[1] > day(matH) && q[1] < mieng);
        expect([mui.length, cum(mui), hang(mui).length], "hai lỗ mũi").toEqual([4, 2, 1]);
        expect([trH.length, doan(trH, mieng + 1)], "hai răng").toEqual([4, 2]);
        expect(samH.filter((q) => q[1] === mieng + 1).length, "miệng há").toBeGreaterThanOrEqual(5);
      } else {
        expect([...trH, ...samH], "gáy hà mã không mặt").toEqual([]);
        expect(hang(daH).filter((y) => sac1(daH, y) >= 9).length, "hai nếp gáy").toBe(2);
      }
      // 195: hòm thư màu phụ nóc cong; trước có khe sẫm, phong thư trắng dấu sáp đỏ, bảng vàng ba chữ, sau có cửa hòm và ổ khoá vàng
      const ht = lay(195);
      const [hom, thu, sap, bangH, samT] = [
        cua(ht, "SUB"),
        cua(ht, "WHITE"),
        cua(ht, "LIP"),
        cua(ht, "GOLD"),
        cua(ht, "GRIP"),
      ];
      expect(hom.length, "vỏ hòm").toBeGreaterThanOrEqual(truocMat ? 87 : 146);
      expect(beY(hom, cao(hom) + 2) - beY(hom, cao(hom)), "nóc cong").toBeGreaterThanOrEqual(4);
      if (truocMat) {
        expect(thu.length, "phong thư").toBeGreaterThanOrEqual(26);
        expect(hang(thu).length, "phong thư ba hàng").toBe(3);
        expect(
          sap.map((q) => [q[0], q[1]]),
          "dấu sáp giữa thư",
        ).toEqual([[giuaX(thu), cao(thu) + 1]]);
        expect(samT.filter((q) => q[1] === cao(thu) - 1).length, "khe thư").toBeGreaterThanOrEqual(
          9,
        );
        expect(hang(bangH).length, "bảng ba hàng").toBe(3);
        expect(bangH.length, "bảng vàng").toBeGreaterThanOrEqual(21);
        expect(doan(samT, cao(bangH) + 1), "ba chữ").toBe(3);
        expect(cao(bangH), "bảng dưới thư").toBeGreaterThan(day(thu));
      } else {
        expect([...thu, ...sap], "lưng hòm không thư").toEqual([]);
        expect([bangH.length, samT.length, cum([...bangH, ...samT])], "ổ khoá").toEqual([3, 1, 1]);
        expect(hang(hom).filter((y) => sac1(hom, y) >= 9).length, "hai mép cửa").toBe(2);
      }
      // 196: bình trắng cổ hẹp gờ màu phụ, sóng ở đáy; trước có mặt cười má đỏ, sau có giọt sữa
      const bs = lay(196);
      const [trB, goB, samB, doB] = [
        cua(bs, "WHITE"),
        cua(bs, "SUB"),
        cua(bs, "GRIP"),
        cua(bs, "LIP"),
      ];
      expect(trB.length, "bình trắng").toBeGreaterThanOrEqual(truocMat ? 77 : 77);
      expect(goB.length, "gờ").toBeGreaterThanOrEqual(truocMat ? 54 : 61);
      expect(
        Math.max(...hang(trB).map((y) => beY(trB, y))) - beY(trB, cao(trB)),
        "cổ hẹp",
      ).toBeGreaterThanOrEqual(6);
      expect(
        hang(goB).filter((y) => y > cao(trB) + 3 && doan(goB, y) === 4),
        "sóng ở đáy",
      ).toEqual([day(trB)]);
      if (truocMat) {
        const hs = hang(samB);
        expect(
          hs.map((y) => [doan(samB, y), samB.filter((q) => q[1] === y).length]),
          "mắt và miệng",
        ).toEqual([
          [2, 2],
          [1, 3],
        ]);
        expect([doB.length, cum(doB), cao(doB)], "hai má bình").toEqual([2, 2, hs[1]]);
        expect(Math.min(...hang(doB, 0)), "má ngoài miệng").toBeLessThan(
          Math.min(
            ...hang(
              samB.filter((q) => q[1] === hs[1]),
              0,
            ),
          ),
        );
      } else {
        expect([...samB, ...doB], "lưng bình không mặt").toEqual([]);
        const giot = goB.filter(
          (q) =>
            trB.some((v) => v[1] === q[1] && v[0] < q[0]) &&
            trB.some((v) => v[1] === q[1] && v[0] > q[0]) &&
            q[1] < day(trB),
        );
        expect(
          hang(giot).map((y) => giot.filter((q) => q[1] === y).length),
          "giọt sữa",
        ).toEqual([1, 3, 3]);
      }
    }
  });
});

describe("khuôn mặt 191-194", () => {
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
        for (const m of MA_MAT_LO_44) {
          expect(cua(mat(S, m, d), "EYE").length + cua(mat(S, m, d), "GRIP", "GOLD", "LIP").length, `${m} ${d}`).toBeGreaterThan(0); // prettier-ignore
          expect(cua(mat(S, m, d, 1), "EYE"), `${m} ${d}`).toEqual([]);
          for (const q of [...mat(S, m, d), ...mat(S, m, d, 1)]) expect(ok.has(q[2])).toBe(true);
          expect(
            [...co(m)].filter((k) => !goc.has(k)),
            `mặt ${m} ${d}`,
          ).toEqual([]);
        }
      }
      for (const m of MA_MAT_LO_44) expect(mat(S, m, "up")).toEqual([]);
    },
  );

  it.each(CO)("%s: nét riêng: đô vật / ca rô / thuỷ thủ / cáo", (_i, S) => {
    const max = (p: Diem[], i: 0 | 1) => Math.max(...p.map((q) => q[i]));
    const min = (p: Diem[], i: 0 | 1) => Math.min(...p.map((q) => q[i]));
    const beX = (p: Diem[], x: number) => { const v = p.filter((q) => q[0] === x).map((q) => q[1]); return Math.max(...v) - Math.min(...v) + 1; }; // prettier-ignore
    const thuong = mat(S, 1);
    // bốn mặt nạ kín chừa đúng tròng mắt ở mọi hướng
    for (const m of MA_MAT_LO_44)
      for (const d of ["down", "right", "down_right"])
        expect(cua(mat(S, m, d), "EYE"), `${m} ${d}: tròng mắt`).toEqual(cua(mat(S, 1, d), "EYE"));
    const mucM = cua(thuong, "EYE");
    const doiXung = (p: Diem[], ten: string) => {
      for (const q of p) expect(p.some((v) => v[0] === -1 - q[0] && v[1] === q[1]), `${ten} cân (${q[0]},${q[1]})`).toBe(true); // prettier-ignore
    };
    const lech = (q: Diem) => Math.abs(q[0] + 0.5);
    const trong_ = cua(thuong, "WHITE").map((q) => `${q[0]},${q[1]}`);
    const trangN = (p: Diem[]) =>
      cua(p, "WHITE").filter((q) => !trong_.includes(`${q[0]},${q[1]}`)); // bỏ tròng trắng
    // 191: nền đỏ hai sắc, quanh hai mắt và miệng viền trắng, dải vàng dọc trán
    const dv = mat(S, 191);
    const [doV, trV, vaV, miV] = [cua(dv, "LIP"), trangN(dv), cua(dv, "GOLD"), cua(dv, "GRIP")];
    for (const k of [1, 2])
      expect(
        doV.filter((q) => q[2] === dai("LIP")[k]).length,
        `đỏ sắc ${k}`,
      ).toBeGreaterThanOrEqual(12);
    expect(trV.length, "viền trắng").toBeGreaterThanOrEqual(36);
    expect(
      vaV.every((q) => lech(q) < 1),
      "dải giữa trán",
    ).toBe(true);
    expect(beX(vaV, 0), "dải dọc trán").toBeGreaterThanOrEqual(7);
    for (const q of mucM)
      expect(
        [-1, 1].every((h) =>
          trV.some((v) => v[1] === q[1] && (v[0] - q[0]) * h > 0 && Math.abs(v[0] - q[0]) < 4),
        ) && trV.some((v) => v[0] === q[0] && v[1] < q[1]),
        `viền quanh mắt (${q[0]},${q[1]})`,
      ).toBe(true);
    expect([miV.length, cum(miV), hang(miV).length], "miệng").toEqual([4, 1, 1]);
    for (const q of miV)
      expect(
        [-1, 1].every((h) => trV.some((v) => v[0] === q[0] && v[1] === q[1] + h)),
        "viền quanh miệng",
      ).toBe(true);
    for (const p of [doV, trV, vaV, miV]) doiXung(p, "đô vật");
    // 192: ca rô: đỏ đậm chỗ hai sọc cắt nhau, hồng chỗ một sọc, trắng chỗ không sọc
    const kr = mat(S, 192);
    const [damK, nhatK, trK] = [
      cua(kr, "LIP").filter((q) => q[2] === dai("LIP")[2]),
      cua(kr, "LIP").filter((q) => q[2] === dai("LIP")[0]),
      trangN(kr),
    ];
    const sk = (q: Diem) =>
      Number(Math.floor((lech(q) + 0.5) / 2) % 2 === 0) +
      Number(Math.floor((q[1] + 40) / 2) % 2 === 0);
    expect(damK.length, "ô đậm").toBeGreaterThanOrEqual(24);
    expect(nhatK.length, "ô nhạt").toBeGreaterThanOrEqual(44);
    expect(trK.length, "ô trắng").toBeGreaterThanOrEqual(20);
    expect(
      [damK, nhatK, trK].map((p, i) => p.every((q) => sk(q) === 2 - i)),
      "ô ca rô",
    ).toEqual([true, true, true]);
    for (const p of [damK, nhatK, trK]) doiXung(p, "ca rô");
    // 193: sọc ngang thép cách ba hàng trên nền trắng, mỏ neo vàng giữa trán
    const tt = mat(S, 193);
    const [soT, trT, neo] = [cua(tt, "STEEL"), trangN(tt), cua(tt, "GOLD")];
    expect(soT.length, "sọc thép").toBeGreaterThanOrEqual(34);
    expect(trT.length, "nền trắng").toBeGreaterThanOrEqual(44);
    expect(
      [soT.every((q) => (q[1] + 40) % 3 === 0), trT.every((q) => (q[1] + 40) % 3 !== 0)],
      "sọc ngang",
    ).toEqual([true, true]);
    expect(hang(soT).length, "nhiều sọc").toBeGreaterThanOrEqual(3);
    expect(
      hang(neo).map((y) => neo.filter((q) => q[1] === y).length),
      "mỏ neo",
    ).toEqual([2, 2, 6]);
    expect(max(neo, 1), "neo trên mắt").toBeLessThan(min(mucM, 1));
    for (const p of [soT, trT, neo]) doiXung(p, "thuỷ thủ");
    // 194: lông đỏ, hai má trắng xoè từ hai bên xuống cằm, mũi sẫm nhọn xuống
    const co = mat(S, 194);
    const [loC, maC, muC] = [cua(co, "LIP"), trangN(co), cua(co, "GRIP")];
    for (const k of [1, 2])
      expect(
        loC.filter((q) => q[2] === dai("LIP")[k]).length,
        `lông cáo sắc ${k}`,
      ).toBeGreaterThanOrEqual(28);
    expect(maC.length, "má trắng").toBeGreaterThanOrEqual(16);
    expect(
      maC.filter((q) => q[1] === min(maC, 1)).every((q) => lech(q) > 3),
      "má bắt đầu ở hai bên",
    ).toBe(true);
    expect(min(maC, 1), "má dưới mắt").toBeGreaterThan(min(mucM, 1));
    expect(max(maC, 1), "cằm trắng").toBeGreaterThan(Math.max(max(loC, 1), max(muC, 1)));
    expect(
      hang(muC).map((y) => muC.filter((q) => q[1] === y).length),
      "mũi nhọn xuống",
    ).toEqual([4, 2]);
    for (const p of [loC, maC, muC]) doiXung(p, "cáo");
  });
});

describe("phụ kiện 175-178", () => {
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
              const moi = MA_PHU_KIEN_44.map((m: string) => ve(S, m, g, d, a, f)) as Diem[][];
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
                ...MA_PHU_KIEN_36,
                ...MA_PHU_KIEN_37,
                ...MA_PHU_KIEN_38,
                ...MA_PHU_KIEN_39,
                ...MA_PHU_KIEN_40,
                ...MA_PHU_KIEN_41,
                ...MA_PHU_KIEN_42,
                ...MA_PHU_KIEN_43,
              ].map((m) => ve(S, m, g, d, a, f)); // prettier-ignore
              const het = [...cu, ...moi].map((p) => JSON.stringify(p));
              expect(new Set(het).size).toBe(f ? 4 : 172);
              moi.forEach((p, i) => {
                const nhan = `${MA_PHU_KIEN_44[i]} ${g} ${d} ${a} ${f}`;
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

  it.each(CO)("%s: chéo sau: cá đuối không che bàn tay giơ lên khi bổ", (_i, S) => {
    for (const g of GENDERS)
      for (const m of ["178"]) {
        // mọi khung động tác: cá đuối ở nguyên bên trái, đổi bên giữa đòn thì che bàn tay đang giơ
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

  it.each(CO)("%s: nét riêng: rái cá / gà tây / linh dương / cá đuối", (_i, S) => {
    const thap = (p: Diem[]) => Math.max(...p.map((q) => q[1]));
    for (const g of GENDERS)
      for (const d of DRAWN_DIRS) {
        const nhan = `${g} ${d}`;
        const J = skeleton(S, g, d, "idle", 0) as any;
        const nhip = (m: string) => [0, 1, 2, 3, 4, 5].map((f) => ve(S, m, g, d, "walk", f));
        for (const m of MA_PHU_KIEN_44)
          expect(new Set(nhip(m).map((p) => JSON.stringify(p))).size, `${m} ${nhan}: động theo nhịp`).toBeGreaterThan(1); // prettier-ignore
        const cao = (p: Diem[]) => Math.min(...p.map((q) => q[1]));
        const day = (p: Diem[]) => Math.max(...p.map((q) => q[1]));
        const xaNg = (p: Diem[]) => Math.abs(tb(p, 0) - J.hipC.x);
        const daiNhip = (m: string, f: (p: Diem[]) => number) => {
          const v = nhip(m).map(f);
          return Math.max(...v) - Math.min(...v);
        };
        // ba con vật sát đất, đầu quay ra ngoài hoặc theo chiều đi
        for (const m of ["175", "176", "177"])
          expect(thap(ve(S, m, g, d)), `${m} ${nhan}`).toBeGreaterThanOrEqual(S.ground - 2);
        const huong = (truoc_: Diem[], sau_: Diem[], ten: string) => {
          if (d !== "right")
            expect(xaNg(truoc_), `${nhan}: ${ten} quay ra`).toBeGreaterThan(xaNg(sau_));
          else expect(tb(truoc_, 0), `${nhan}: ${ten} theo chiều đi`).toBeGreaterThan(tb(sau_, 0));
        };
        const kep = (p: Diem[], q: Diem) =>
          [-1, 1].every((h) => p.some((v) => v[1] === q[1] && (v[0] - q[0]) * h > 0));
        // 175: mình dài thấp màu chính, ức và mặt trắng, ngậm con cá màu phụ ở phía trước, một mắt
        const rc = ve(S, "175", g, d);
        const [longR, trR, caR] = [cua(rc, "MAIN"), cua(rc, "WHITE"), cua(rc, "SUB")];
        const matCon = (p: Diem[], l: Diem[]) =>
          cua(p, "GRIP").filter((q) => q[1] === cao(l) + 1 && kep(l, q));
        expect(longR.length, `${nhan}: lông rái cá`).toBeGreaterThanOrEqual(38);
        expect(
          hang(longR, 0).length - hang(longR).length,
          `${nhan}: mình dài`,
        ).toBeGreaterThanOrEqual(6);
        expect(trR.length, `${nhan}: ức trắng`).toBeGreaterThanOrEqual(13);
        expect(caR.length, `${nhan}: con cá`).toBeGreaterThanOrEqual(5);
        expect(cum(caR), `${nhan}: cá liền`).toBe(1);
        expect(matCon(rc, longR).length, `${nhan}: mắt rái cá`).toBe(1);
        expect(cao(caR), `${nhan}: cá ở miệng`).toBeGreaterThan(cao(longR) + 1);
        huong(caR, trR, "cá trong miệng");
        huong(trR, longR, "ức rái cá");
        // 176: đuôi quạt màu phụ hai sắc chót vàng ở phía sau, yếm màu phụ ở phía trước, hai chân vàng, một mắt
        const gt = ve(S, "176", g, d);
        const [longY, phuY, vangY] = [cua(gt, "MAIN"), cua(gt, "SUB"), cua(gt, "GOLD")];
        const phia = Math.sign(tb(longY, 0) - tb(phuY, 0));
        const [yemY, quatY] = [
          phuY.filter((q) => (q[0] + 0.5 - tb(longY, 0)) * phia > 2.5),
          phuY.filter((q) => (q[0] + 0.5 - tb(longY, 0)) * phia <= 2.5),
        ];
        expect(longY.length, `${nhan}: lông gà tây`).toBeGreaterThanOrEqual(23);
        expect(quatY.length, `${nhan}: đuôi quạt`).toBeGreaterThanOrEqual(30);
        expect(hang(quatY).length, `${nhan}: quạt cao`).toBeGreaterThanOrEqual(6);
        expect(
          quatY.filter((q) => q[2] === dai("SUB")[2]).length,
          `${nhan}: quạt hai sắc`,
        ).toBeGreaterThanOrEqual(8);
        expect([yemY.length, cum(yemY)], `${nhan}: yếm`).toEqual([2, 1]);
        expect(
          cum(vangY.filter((q) => q[1] < tb(quatY, 1))),
          `${nhan}: chót quạt vàng`,
        ).toBeGreaterThanOrEqual(3);
        expect(doan(vangY, day(vangY)), `${nhan}: hai chân gà tây`).toBe(2);
        expect(day(vangY), `${nhan}: chân dưới bụng`).toBeGreaterThan(day(longY));
        expect(matCon(gt, longY).length, `${nhan}: mắt gà tây`).toBe(1);
        huong(longY, quatY, "đầu gà tây");
        // 177: hai sừng dài sẫm, bụng và đuôi trắng, mặt và móng màu phụ, chân cao
        const ld = ve(S, "177", g, d);
        const [longL, trL, phuL] = [cua(ld, "MAIN"), cua(ld, "WHITE"), cua(ld, "SUB")];
        const sungL = cua(ld, "GRIP").filter((q) => q[1] < cao(longL) - 1);
        expect(longL.length, `${nhan}: lông linh dương`).toBeGreaterThanOrEqual(26);
        expect(trL.length, `${nhan}: bụng trắng`).toBeGreaterThanOrEqual(12);
        expect(
          hang(sungL).map((y) => doan(sungL, y)),
          `${nhan}: hai sừng dài`,
        ).toEqual([2, 2, 2]);
        expect(doan(phuL, day(phuL)), `${nhan}: hai móng`).toBe(2);
        expect(thap(ld) - cao(longL), `${nhan}: chân cao`).toBeGreaterThanOrEqual(7);
        const matL = phuL.filter((q) => q[1] < tb(longL, 1));
        expect(matL.length, `${nhan}: mặt linh dương`).toBe(1);
        expect(
          Math.max(...trL.map((q) => Math.abs(q[0] - (matL[0] as Diem)[0]))),
          `${nhan}: đuôi trắng`,
        ).toBeGreaterThanOrEqual(10);
        expect(
          cua(ld, "GRIP").filter((q) => q[1] === cao(longL) && kep(longL, q)).length,
          `${nhan}: mắt linh dương`,
        ).toBe(1);
        huong(sungL, longL, "sừng linh dương");
        huong(matL, longL, "mặt linh dương");
        // 178: thân màu chính nhìn từ trên, hai mắt trắng ở phía ngoài, đốm và đuôi màu phụ, vây khép mở theo nhịp
        for (const cr of [ve(S, "178", g, d), ...nhip("178")]) {
          const [thanU, matU, phuU] = [cua(cr, "MAIN"), cua(cr, "WHITE"), cua(cr, "SUB")];
          const ngoai = d === "right" ? -1 : 1;
          expect(thanU.length, `${nhan}: thân cá đuối`).toBeGreaterThanOrEqual(14);
          expect(
            [matU.length, cum(matU), hang(matU, 0).length],
            `${nhan}: hai mắt cá đuối`,
          ).toEqual([2, 2, 1]);
          // M báo ở #3290: lúc khép vây từng thành khối chữ nhật; phải là hình thoi, thon về hai mép
          const beU = hang(thanU).map((y) => thanU.filter((q) => q[1] === y).length);
          expect(beU[0], `${nhan}: chót vây nhọn`).toBeLessThanOrEqual(3);
          expect(
            Math.max(...beU) - (beU[0] as number),
            `${nhan}: thân thoi`,
          ).toBeGreaterThanOrEqual(3);
          expect(phuU.length, `${nhan}: đốm và đuôi`).toBeGreaterThanOrEqual(7);
          expect(
            (tb(matU, 0) - tb(thanU, 0)) * ngoai,
            `${nhan}: mắt phía ngoài`,
          ).toBeGreaterThanOrEqual(2.3);
          const duoiU = phuU.filter((q) => thanU.every((v) => (v[0] - q[0]) * ngoai > 0));
          expect(duoiU.length, `${nhan}: đuôi dài`).toBeGreaterThanOrEqual(2);
          expect(hang(duoiU).length, `${nhan}: đuôi mảnh`).toBe(1);
          for (const q of thanU)
            expect(
              thanU.some((v) => v[0] === q[0] && v[1] === cao(thanU) + day(thanU) - q[1]),
              `${nhan}: hai vây cân`,
            ).toBe(true);
        }
        expect(
          daiNhip("178", (p) => hang(cua(p, "MAIN")).length),
          `${nhan}: vẫy vây`,
        ).toBeGreaterThanOrEqual(2);
        // đầu quay ra ngoài và không bị đầu hay tóc che trên ảnh GHÉP
        for (const h of [d, "down_right", "up_right"])
          for (const f of [0, 3]) {
            const L = { ...(LOOKS as any)[g], toc: 12, kiem: null };
            const [co, khong] = [{ phuKien: "178" }, {}].map((p) => composeFrame(S, { ...L, ...p }, h, "walk", f)) as [any, any]; // prettier-ignore
            const lop = ve(S, "178", g, h, "walk", f);
            const Jh = skeleton(S, g, h, "walk", f) as any;
            const ben = Math.sign(tb(lop, 0) - Jh.headAnchor.x);
            const [e] = cua(lop, "WHITE") as [Diem];
            expect(
              (e[0] - tb(cua(lop, "MAIN"), 0)) * ben,
              `${nhan} ${h}: đầu quay ra`,
            ).toBeGreaterThan(0.5);
            for (const q of lop.filter((v) => (v[0] - e[0]) * ben >= 0)) {
              const i = (q[1] * co.w + q[0]) * 4;
              expect(
                [0, 1, 2, 3].some((k) => co.data[i + k] !== khong.data[i + k]),
                `${nhan} ${h}: thấy đầu cá đuối`,
              ).toBe(true);
            }
          }
        expect(thap(ve(S, "178", g, d)), nhan).toBeLessThan(J.hipC.y);
      }
  });
});

describe("ngoại hình vũ khí 180-183", () => {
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
        ...MA_KIEM_LO_37,
        ...MA_KIEM_LO_38,
        ...MA_KIEM_LO_39,
        ...MA_KIEM_LO_40,
        ...MA_KIEM_LO_41,
        ...MA_KIEM_LO_42,
        ...MA_KIEM_LO_43,
        ...MA_KIEM_LO_44,
      ];
      expect(new Set(het.map((m) => JSON.stringify(o(S, m)))).size).toBe(het.length);
      for (const m of MA_KIEM_LO_44) {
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

  it.each(CO)("%s: nét riêng: vỉ đập / dao rọc giấy / búa đinh / cờ đích", (_i, S) => {
    const max = (p: Diem[], i: 0 | 1) => Math.max(...p.map((q) => q[i]));
    const min = (p: Diem[], i: 0 | 1) => Math.min(...p.map((q) => q[i]));
    const rong = (p: Diem[]) => max(p, 1) - min(p, 1) + 1;
    const o0 = (m: string) => o(S, m).filter((q) => q[0] > 0);
    // 180: mặt vỉ vuông màu chính đục lỗ sẫm, cần thép mảnh, tay cầm màu phụ
    const vd = o0("180");
    const [viD, canD, tayD] = [cua(vd, "MAIN"), cua(vd, "STEEL"), cua(vd, "SUB")];
    const sangD = viD.filter((q) => dai("MAIN").indexOf(q[2]) < 2);
    const loD = viD.filter(
      (q) =>
        q[2] === dai("MAIN")[3] &&
        [0, 1].every((i) =>
          [-1, 1].every((h) =>
            sangD.some(
              (v) => v[1 - i] === q[1 - i] && ((v[i] as number) - (q[i] as number)) * h > 0,
            ),
          ),
        ),
    );
    expect(rong(viD), "vỉ rộng").toBeGreaterThanOrEqual(8);
    expect(Math.abs(rong(viD) - hang(viD, 0).length), "vỉ vuông").toBeLessThanOrEqual(1);
    expect(loD.length, "lỗ").toBeGreaterThanOrEqual(4);
    expect(cum(loD), "lỗ rời").toBeGreaterThanOrEqual(2);
    expect(canD.length, "cần").toBeGreaterThanOrEqual(4);
    expect([rong(canD), rong(tayD)], "cần và tay cầm mảnh").toEqual([2, 2]);
    expect(tayD.length, "tay cầm").toBeGreaterThanOrEqual(6);
    expect(min(viD, 0) > max(canD, 0) && min(canD, 0) > max(tayD, 0), "thứ tự vỉ, cần, tay").toBe(
      true,
    );
    // 181: lưỡi thép vát chéo có vạch bẻ, vỏ màu chính, nút đẩy màu phụ giữa vỏ
    const dr = o0("181");
    const [luoiR, voR, nutR] = [cua(dr, "STEEL"), cua(dr, "MAIN"), cua(dr, "SUB")];
    expect(luoiR.length, "lưỡi").toBeGreaterThanOrEqual(21);
    const chotR = hang(luoiR).map((y) =>
      max(
        luoiR.filter((q) => q[1] === y),
        0,
      ),
    );
    expect(Math.max(...chotR) - Math.min(...chotR), "lưỡi vát").toBeGreaterThanOrEqual(4);
    expect(
      chotR.every((v, i) => i === 0 || v <= (chotR[i - 1] as number)),
      "vát một chiều",
    ).toBe(true);
    const vachR = luoiR.filter((q) => q[2] === dai("STEEL")[2]);
    expect(vachR.length, "vạch bẻ").toBeGreaterThanOrEqual(2);
    expect(hang(vachR, 0).length, "vạch chéo").toBeGreaterThanOrEqual(2);
    expect(voR.length, "vỏ dao").toBeGreaterThanOrEqual(30);
    expect([nutR.length, cum(nutR)], "nút đẩy").toEqual([6, 1]);
    for (const q of nutR)
      expect(
        [0, 1].every((i) =>
          [-1, 1].every((h) =>
            voR.some((v) => v[1 - i] === q[1 - i] && ((v[i] as number) - (q[i] as number)) * h > 0),
          ),
        ),
        "nút trong vỏ",
      ).toBe(true);
    expect(max(voR, 0), "lưỡi trước vỏ").toBeLessThan(min(luoiR, 0));
    // 182: đầu thép ngang: một bên mặt búa bè, một bên ngạnh thon cong về tay; cán màu chính, tay nắm màu phụ
    const bd = o0("182");
    const [dauB, canB, tayB] = [cua(bd, "STEEL"), cua(bd, "MAIN"), cua(bd, "SUB")];
    const hB = (y: number) => dauB.filter((q) => q[1] === y);
    expect(rong(dauB) - hang(dauB, 0).length, "đầu búa ngang").toBeGreaterThanOrEqual(6);
    expect(
      hB(max(dauB, 1)).length - hB(min(dauB, 1)).length,
      "một bên bè một bên thon",
    ).toBeGreaterThanOrEqual(2);
    expect(hB(max(dauB, 1)).length - hB(2).length, "mặt búa bè hơn cổ").toBeGreaterThanOrEqual(2);
    expect(tb(hB(-2), 0) - tb(hB(min(dauB, 1)), 0), "ngạnh cong về tay").toBeGreaterThanOrEqual(
      1.5,
    );
    expect(canB.length, "cán búa").toBeGreaterThanOrEqual(2);
    expect(tayB.length, "tay nắm búa").toBeGreaterThanOrEqual(10);
    expect(min(canB, 0), "cán trước tay").toBeGreaterThan(max(tayB, 0));
    // 183: cán màu phụ mảnh, lá cờ ô vuông hai điểm xen kẽ màu chính và trắng ở một bên
    const cd = o0("183");
    const [cheoC, trC, canC] = [cua(cd, "MAIN"), cua(cd, "WHITE"), cua(cd, "SUB")];
    const la = [...cheoC, ...trC];
    expect(cheoC.length, "ô màu").toBeGreaterThanOrEqual(24);
    expect(trC.length, "ô trắng").toBeGreaterThanOrEqual(24);
    expect([rong(la), hang(la, 0).length, la.length], "lá cờ đủ ô").toEqual([6, 8, 48]);
    const laMau = (x: number, y: number) => cheoC.some((q) => q[0] === x && q[1] === y);
    for (const [x, y] of la)
      for (const [i, j] of [
        [2, 0],
        [0, 2],
      ] as const)
        if (la.some((q) => q[0] === x + i && q[1] === y + j))
          expect(laMau(x + i, y + j), `ô xen kẽ (${x},${y})`).toBe(!laMau(x, y));
    expect(min(la, 1), "cờ một bên cán").toBeGreaterThan(max(canC, 1));
    expect(rong(canC), "cán cờ mảnh").toBe(2);
    expect(hang(canC, 0).length, "cán cờ dài").toBeGreaterThanOrEqual(12);
  });

  it.each(CO)(
    "%s: vung liền tay: không khung nào của hai bộ động tác có mảnh vũ khí rời khỏi người",
    (_i, S) => {
      // số mảng liền KHÔNG chạm mép ô (mép ô cắt vũ khí thành mảnh, trong game có lề nên không thấy)
      const mang = (s: any) => {
        const co = new Set<number>();
        for (let y = 0; y < s.h; y++)
          for (let x = 0; x < s.w; x++) if (s.alpha(x, y)) co.add(y * s.w + x);
        let n = 0;
        for (const goc of co) {
          const cho = [goc];
          co.delete(goc);
          let mep = false;
          for (const c of cho) {
            const [x, y] = [c % s.w, Math.floor(c / s.w)];
            if (!x || !y || x === s.w - 1 || y === s.h - 1) mep = true;
            for (const i of [-1, 0, 1])
              for (const j of [-1, 0, 1])
                if (x + i >= 0 && x + i < s.w && co.delete(c + i + j * s.w))
                  cho.push(c + i + j * s.w);
          }
          if (!mep) n++;
        }
        return n;
      };
      const khung: [string, string, number, any?][] = [];
      for (const d of [...DRAWN_DIRS, "down_right", "up_right"]) {
        for (const [a, n] of Object.entries(SHEET_ANIMS as Record<string, number>))
          for (let f = 0; f < n; f++) khung.push([d, a, f]);
        for (const a of Object.values(NHOM as Record<string, string[]>).flat())
          for (let f = 0; f < DONG_TAC[a].khung; f++) {
            const { P, ve: v } = khungCua(a, f, d);
            khung.push([v, a, f, P]);
          }
      }
      const loi: string[] = [];
      for (const [d, a, f, P] of khung) {
        const nen = mang(composeFrame(S, { ...LOOKS.nam, kiem: null }, d, a, f, P));
        for (const m of MA_KIEM_LO_44)
          if (
            mang(
              composeFrame(S, { ...LOOKS.nam, kiem: m, kiemMau: KIEM_LO_44_MAU[m] }, d, a, f, P),
            ) > nen
          )
            loi.push(`${m} ${d} ${a}${f} ${P ? "mới" : "cũ"}`);
      }
      expect(khung.length).toBeGreaterThan(900);
      expect(loi.slice(0, 12)).toEqual([]);
    },
  );
});

it("tờ lớp và thẻ đã commit đúng bằng đầu ra của mã; gói game chưa có tệp nào của lô", () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "lo-44-"));
  try {
    writeLo44(path.join(dir, "lop"));
    for (const S of SZ) {
      const [a, b] = [path.join(dir, "lop", S.id), repo(`docs/art/ngoai-hinh/lo-44/${S.id}`)];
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
    writeLo44TuLam(dir);
    const doc = (d: string) => JSON.parse(fs.readFileSync(path.join(d, "manifest.json"), "utf-8"));
    const [moi, cu] = [doc(dir), doc(repo("docs/art/tu-lam"))];
    const the = theLo44() as any[];
    expect(the.map((t) => t.ma)).toEqual([
      ...MA_TOC_LO_44.map((m: number) => `TOC-${m}`),
      ...MA_MAT_LO_44.map((m: number) => `MAT-${m}`),
      ...MA_PHU_KIEN_44.map((m) => `PK-${m}`),
      ...MA_KIEM_LO_44.map((m: string) => `VK-${m.padStart(2, "0")}`),
    ]);
    for (const t of the) {
      expect(cu.ma[t.ma]).toEqual(moi.ma[t.ma]);
      expect(t.chu_thich.length, t.ma).toBeLessThanOrEqual(200);
      expect(t.chu_thich).not.toContain("undefined");
      expect(
        fs
          .readFileSync(repo(`docs/art/tu-lam/${t.ma}/T.png`))
          .equals(fs.readFileSync(path.join(dir, t.ma, "T.png"))),
        `${t.ma} lệch: chạy node client/scripts/avatar/the-lo-44.mjs`,
      ).toBe(true);
    }
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
}, 60000);
