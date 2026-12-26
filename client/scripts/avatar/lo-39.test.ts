// Lô ngoại hình ba mươi chín (QUYET_DINH_M3 mục 100.4, #2830): kiểu tóc 173-176, mặt 171-174, phụ kiện 155-158, ngoại hình vũ khí 160-163.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { COSMETICS } from "../../../shared/src/cosmetics";
import { composeFrame, frameLayers, LOOKS } from "./compose.mjs";
import { MA_MAT_MOI, MA_TOC_MOI } from "./dau-moi.mjs";
import { MA_MAT_MOI_2, MA_TOC_MOI_2 } from "./dau-moi-2.mjs";
import { DRAWN_DIRS, GENDERS, SHEET_ANIMS, writeLo39 } from "./gen-avatar.mjs";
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
import * as LO39 from "./lo-39.mjs";
import { MA_KIEM_LO_9, MA_MAT_LO_9, MA_PHU_KIEN_9, MA_TOC_LO_9 } from "./lo-9.mjs";
import { MA_MAT, matTile } from "./mat.mjs";
import { MA_PHU_KIEN_2, phuKienLayer2 } from "./phu-kien-2.mjs";
import { MA_PHU_KIEN_3 } from "./phu-kien-3.mjs";
import { SIZES, skeleton } from "./rig.mjs";
import { MA_SHOP } from "./shop.mjs";
import { theLo39, writeLo39TuLam } from "./the-lo-39.mjs";
import { MA_TOC, tocLay, tocSau, tocTruoc } from "./toc.mjs";

const { KIEM_LO_39, KIEM_LO_39_MAU, MA_KIEM_LO_39, MA_MAT_LO_39, MA_PHU_KIEN_39, MA_TOC_LO_39, PHU_KIEN_39, PHU_KIEN_39_MAU, TOC_LO_39 } = LO39 as any; // prettier-ignore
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
  expect(MA_TOC_LO_39).toEqual([173, 174, 175, 176]);
  expect(MA_KIEM_LO_39).toEqual(["160", "161", "162", "163"]);
  expect(Object.keys(KIEM_LO_39_MAU)).toEqual(MA_KIEM_LO_39);
  expect(MA_MAT_LO_39).toEqual([171, 172, 173, 174]);
  expect(MA_PHU_KIEN_39).toEqual(["155", "156", "157", "158"]);
  expect(Object.keys(PHU_KIEN_39_MAU)).toEqual(MA_PHU_KIEN_39);
  for (const [o, ds] of [
    ["hair", MA_TOC_LO_39],
    ["weaponSkin", MA_KIEM_LO_39.map(Number)],
    ["face", MA_MAT_LO_39],
    ["accessory", MA_PHU_KIEN_39.map(Number)],
  ] as const)
    for (const c of COSMETICS.filter((k) => k.slot === o)) expect(ds).not.toContain(c.code);
  for (const g of ["nam", "nu"])
    expect(Object.values(TOC_LO_39).filter((d: any) => d.cho === g)).toHaveLength(2);
  const id = [...Object.values(KIEM_LO_39), ...Object.values(PHU_KIEN_39)].map((d: any) => d.id);
  expect(new Set([...id, ...COSMETICS.map((c) => c.id)]).size).toBe(id.length + COSMETICS.length);
});

describe("kiểu tóc 173-176", () => {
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
      for (const m of MA_TOC_LO_39)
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
        for (const m of MA_TOC_LO_39) {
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
    for (const m of MA_TOC_LO_39) {
      const mon = (p: Diem[]) => rong(cua(p, "GOLD", "WHITE", "SUB").filter((q) => q[1] < -S.headR * 0.9)); // prettier-ignore
      const thang = mon(truoc(S, m));
      expect(mon(truoc(S, m, "down_right")), `${m} trước`).toBeGreaterThan(thang * 0.5);
      expect(mon(dau(S, tocLay(S, "up_right", 0, m))), `${m} sau`).toBeGreaterThan(thang * 0.5);
    }
  });

  it.each(CO)("%s: góc chéo: bảo toàn khối sushi, đầu bò, viên kẹo, người máy", (_i, S) => {
    const rongC = (p: Diem[]) => Math.max(...hang(p, 0)) - Math.min(...hang(p, 0));
    for (const lay of [
      (m: number, d: boolean) => truoc(S, m, d ? "down_right" : "down"),
      (m: number, d: boolean) => dau(S, tocLay(S, d ? "up_right" : "up", 0, m)),
    ]) {
      const mon = (m: number, d: boolean) => cua(lay(m, d), "GOLD", "WHITE", "SUB");
      for (const m of MA_TOC_LO_39) {
        const [cheo, thang] = [mon(m, true), mon(m, false)];
        expect(rongC(cheo), `${m}: không phình`).toBeLessThanOrEqual(rongC(thang));
        expect(cheo.length, `${m}: đủ khối`).toBeGreaterThan(thang.length * 0.85);
      }
    }
  });
  it.each(CO)("%s: không kiểu nào che mắt của mặt nào", (_i, S) => {
    for (const d of ["down", "right"])
      for (const t of MA_TOC_LO_39) {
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
      // 173: cá màu phụ có vân trắng phủ trên cơm trắng, đai rong biển sẫm rộng ba điểm quấn dọc từ đỉnh tới đáy
      const su = lay(173);
      const [ca, trS, rong_] = [cua(su, "SUB"), cua(su, "WHITE"), cua(su, "GRIP")];
      expect(new Set(hang(rong_).map((y) => beY(rong_, y))), "đai rong biển đều").toEqual(
        new Set([3]),
      );
      expect(hang(rong_).length, "đai quấn hết miếng").toBeGreaterThanOrEqual(7);
      const com = trS.filter((q) => q[1] > day(ca));
      expect(com.length, "cơm").toBeGreaterThanOrEqual(28);
      expect(ca.length, "cá").toBeGreaterThanOrEqual(30);
      expect(trS.length - com.length, "vân cá").toBeGreaterThanOrEqual(6);
      expect(beY(com, cao(com)) - beY(com, day(com)), "cơm bo đáy").toBeGreaterThanOrEqual(2);
      // 174: hai sừng vàng rời nhau, mảng đen chỉ một bên; nhìn trước mõm màu phụ dưới mặt trắng, mắt trắng nằm trong mảng đen; gáy không mõm
      const bo = lay(174);
      const [sungB, matB, denB, momB] = [
        cua(bo, "GOLD"),
        cua(bo, "WHITE"),
        cua(bo, "GRIP"),
        cua(bo, "SUB"),
      ];
      expect(doan(sungB, cao(sungB)), "hai sừng").toBe(2);
      expect(sungB.length, "sừng").toBeGreaterThanOrEqual(8);
      expect(matB.length, "mặt bò trắng").toBeGreaterThanOrEqual(38);
      const xB = giuaX(sungB);
      // nhìn sau thì mảng đen sang bên kia
      const bB = truocMat ? 1 : -1;
      const benB = (h: number) => denB.filter((q) => (q[0] - xB) * h > 0 && (q[0] - xB) * h < 5);
      const mangB = benB(bB);
      expect(mangB.length, "mảng đen").toBeGreaterThanOrEqual(13);
      expect(mangB.length - benB(-bB).length, "mảng một bên").toBeGreaterThanOrEqual(10);
      const momT = momB.filter((q) => q[1] > cao(sungB) + 4);
      if (truocMat) {
        expect(momT.length, "mõm").toBeGreaterThanOrEqual(29);
        expect(
          matB.filter((q) =>
            [-1, 1].every((i) => mangB.some((v) => v[1] === q[1] && v[0] === q[0] + i)),
          ).length,
          "mắt trong mảng đen",
        ).toBe(2);
      } else expect(momT.length, "gáy bò trơn").toBe(0);
      // 175: viên tròn sọc trắng chéo, hai đầu giấy xoè rời viên ở hàng trên và dưới
      const ke = lay(175);
      const [duongK, socK] = [cua(ke, "SUB"), cua(ke, "WHITE")];
      expect(duongK.length, "viên kẹo").toBeGreaterThanOrEqual(64);
      expect(socK.length, "sọc trắng").toBeGreaterThanOrEqual(20);
      expect(doan([...duongK, ...socK], cao(duongK) + 1), "hai đầu giấy").toBe(3);
      expect(
        beY(duongK, cao(duongK) + 3) - beY(duongK, cao(duongK)),
        "đầu giấy chìa",
      ).toBeGreaterThanOrEqual(10);
      const cheoK = (h: number) =>
        socK.filter((q) => socK.some((v) => v[0] === q[0] + h && v[1] === q[1] + 1)).length;
      expect(
        (cheoK(-1) - cheoK(1)) * (truocMat ? 1 : -1),
        "sọc chéo một chiều",
      ).toBeGreaterThanOrEqual(15);
      // 176: đầu hộp màu phụ, ăng ten vàng giữa đỉnh, ốc vàng hai tai; nhìn trước hai mắt trắng tròng sẫm và miệng lưới; gáy có hai khe
      const mm = lay(176);
      const [hopM, trM, denM, ocM] = [
        cua(mm, "SUB"),
        cua(mm, "WHITE"),
        cua(mm, "GRIP"),
        cua(mm, "GOLD"),
      ];
      const xO = giuaX(ocM);
      expect(cao(ocM), "ăng ten trên đỉnh").toBeLessThan(cao(hopM) - 1);
      expect(Math.abs(ocM.find((q) => q[1] === cao(ocM))![0] - xO), "ăng ten ở giữa").toBeLessThan(
        1.1,
      );
      for (const b of [-1, 1])
        expect(ocM.filter((q) => (q[0] - xO) * b > 5).length, `ốc tai ${b}`).toBeGreaterThanOrEqual(
          4,
        );
      expect(hopM.length, "đầu hộp").toBeGreaterThanOrEqual(truocMat ? 50 : 76);
      const denT = denM.filter((q) => q[1] > cao(hopM));
      if (truocMat) {
        const matM = trM.filter((q) => q[1] <= cao(trM) + 2);
        expect([matM.length, doan(matM, cao(matM))], "hai mắt vuông có tròng").toEqual([16, 2]);
        expect(doan(denT, day(denT)), "miệng lưới").toBe(5);
        expect(doan(trM, day(trM)), "răng xen lưới").toBe(4);
      } else {
        expect(trM, "gáy không mắt").toEqual([]);
        expect(
          hang(denT).map((y) => beY(denT, y)),
          "hai khe sau gáy",
        ).toEqual([5, 5]);
      }
    }
  });
});

describe("khuôn mặt 171-174", () => {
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
        for (const m of MA_MAT_LO_39) {
          expect(cua(mat(S, m, d), "EYE").length + cua(mat(S, m, d), "GRIP", "GOLD", "LIP").length, `${m} ${d}`).toBeGreaterThan(0); // prettier-ignore
          expect(cua(mat(S, m, d, 1), "EYE"), `${m} ${d}`).toEqual([]);
          for (const q of [...mat(S, m, d), ...mat(S, m, d, 1)]) expect(ok.has(q[2])).toBe(true);
          expect(
            [...co(m)].filter((k) => !goc.has(k)),
            `mặt ${m} ${d}`,
          ).toEqual([]);
        }
      }
      for (const m of MA_MAT_LO_39) expect(mat(S, m, "up")).toEqual([]);
    },
  );

  it.each(CO)("%s: nét riêng: mạng nhện / trứng ốp la / sóng biển / đêm sao", (_i, S) => {
    const max = (p: Diem[], i: 0 | 1) => Math.max(...p.map((q) => q[i]));
    const min = (p: Diem[], i: 0 | 1) => Math.min(...p.map((q) => q[i]));
    const thuong = mat(S, 1);
    // bốn mặt nạ kín chừa đúng tròng mắt ở mọi hướng
    for (const m of MA_MAT_LO_39)
      for (const d of ["down", "right", "down_right"])
        expect(cua(mat(S, m, d), "EYE"), `${m} ${d}: tròng mắt`).toEqual(cua(mat(S, 1, d), "EYE"));
    const mucM = cua(thuong, "EYE");
    const day_ = max(mucM, 1);
    const doiXung = (p: Diem[], ten: string) => {
      for (const q of p) expect(p.some((v) => v[0] === -1 - q[0] && v[1] === q[1]), `${ten} cân (${q[0]},${q[1]})`).toBe(true); // prettier-ignore
    };
    // 171: tơ trắng mảnh nối liền thành một mạng trên nền sẫm, toả từ một góc nên không cân hai bên
    const mn = mat(S, 171);
    const [toM, nenM] = [cua(mn, "WHITE").filter((q) => q[2] === dai("WHITE")[0]), cua(mn, "GRIP")];
    expect(toM.length, "tơ").toBeGreaterThanOrEqual(47);
    expect(nenM.length, "nền sẫm").toBeGreaterThanOrEqual(43);
    expect(cum(toM.filter((q) => q[1] < 0 || q[1] > day_)), "tơ liền mạng").toBeLessThanOrEqual(4);
    expect(
      toM.filter((q) => !toM.some((v) => v[0] === -1 - q[0] && v[1] === q[1])).length,
      "mạng lệch một góc",
    ).toBeGreaterThanOrEqual(21);
    const cotM = (x: number) =>
      doan(
        nenM.map((q) => [q[1], q[0], q[2]] as Diem),
        x,
      );
    expect(Math.max(...[-3, -2, 1, 2].map(cotM)), "các vòng tơ cách nhau").toBeGreaterThanOrEqual(
      3,
    );
    // 172: lòng đỏ vàng tròn lệch một bên có đốm sáng, lòng trắng quanh, mép rán vàng sẫm dưới cằm
    const tr = mat(S, 172);
    const [vangT, trangT] = [cua(tr, "GOLD"), cua(tr, "WHITE")];
    const mepT = vangT.filter((q) => q[2] === dai("GOLD")[2]);
    const longDo = vangT.filter((q) => !mepT.includes(q));
    expect(longDo.length, "lòng đỏ").toBeGreaterThanOrEqual(24);
    expect(
      max(longDo, 0) - min(longDo, 0) - (max(longDo, 1) - min(longDo, 1)),
      "lòng đỏ tròn",
    ).toBeLessThanOrEqual(1);
    expect(max(longDo, 1) - min(longDo, 1), "lòng đỏ to").toBeGreaterThanOrEqual(5);
    expect(
      -0.5 - (max(longDo, 0) + min(longDo, 0)) / 2,
      "lòng đỏ lệch một bên",
    ).toBeGreaterThanOrEqual(2);
    expect(trangT.length, "lòng trắng").toBeGreaterThanOrEqual(63);
    expect(min(mepT, 1), "mép rán dưới lòng đỏ").toBeGreaterThan(max(longDo, 1));
    expect(mepT.length, "mép rán").toBeGreaterThanOrEqual(3);
    const tam = [0, 1].map((k) => (max(longDo, k) + min(longDo, k)) / 2) as [number, number];
    const dom = trangT.filter((q) => q[1] === -1 && Math.abs(q[0] - tam[0]) < 2.1);
    expect(dom.length, "đốm sáng").toBeGreaterThanOrEqual(2);
    // 173: các dải sóng trắng lượn ngang cách đều năm hàng, dưới mỗi ngọn là bóng sẫm
    const so_ = mat(S, 173);
    const [soT, soN] = [
      cua(so_, "WHITE").filter((q) => q[2] === dai("WHITE")[0]),
      cua(so_, "STEEL"),
    ];
    expect(soN.length, "nền thép xanh").toBeGreaterThanOrEqual(70);
    const ngon = soT.filter((q) => !(q[1] >= 0 && q[1] <= day_));
    expect(ngon.length, "ngọn sóng").toBeGreaterThanOrEqual(18);
    const bong = ngon.filter((q) =>
      soN.some((v) => v[0] === q[0] && v[1] === q[1] + 1 && v[2] === dai("STEEL")[3]),
    );
    expect(bong.length / ngon.length, "bóng dưới ngọn").toBeGreaterThanOrEqual(0.8);
    expect(new Set(ngon.map((q) => q[1])).size, "sóng lượn").toBeGreaterThanOrEqual(4);
    // 174: sao vàng bốn cánh giữa trán, đốm vàng và trắng cân hai má, nền sẫm
    const ds = mat(S, 174);
    const [saoV, saoT, nenD] = [
      cua(ds, "GOLD"),
      cua(ds, "WHITE").filter((q) => q[1] > day_),
      cua(ds, "GRIP"),
    ];
    const lon = saoV.filter((q) => q[1] < 0);
    const nhoV = saoV.filter((q) => q[1] > 0);
    expect(nenD.length, "nền đêm").toBeGreaterThanOrEqual(70);
    const beS = (y: number) => lon.filter((q) => q[1] === y).length;
    expect([-1, -2, -3].map(beS), "sao bốn cánh").toEqual([2, 4, 4]);
    expect(nhoV.length, "sao nhỏ").toBeGreaterThanOrEqual(4);
    expect(cum(nhoV), "sao nhỏ rời nhau").toBe(3);
    expect(cum(saoT), "đốm trắng hai má").toBe(2);
    for (const p of [lon, nhoV, saoT]) doiXung(p, "đêm sao");
  });
});

describe("phụ kiện 155-158", () => {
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
              const moi = MA_PHU_KIEN_39.map((m: string) => ve(S, m, g, d, a, f)) as Diem[][];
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
              ].map((m) => ve(S, m, g, d, a, f)); // prettier-ignore
              const het = [...cu, ...moi].map((p) => JSON.stringify(p));
              expect(new Set(het).size).toBe(f ? 4 : 152);
              moi.forEach((p, i) => {
                const nhan = `${MA_PHU_KIEN_39[i]} ${g} ${d} ${a} ${f}`;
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

  it.each(CO)("%s: chéo sau: quạ con không che bàn tay giơ lên khi bổ", (_i, S) => {
    for (const g of GENDERS)
      for (const m of ["158"]) {
        // mọi khung động tác: quạ con ở nguyên bên trái, đổi bên giữa đòn thì che bàn tay đang giơ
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

  it.each(CO)("%s: nét riêng: trâu con / gấu mèo / tê tê / quạ con", (_i, S) => {
    const thap = (p: Diem[]) => Math.max(...p.map((q) => q[1]));
    for (const g of GENDERS)
      for (const d of DRAWN_DIRS) {
        const nhan = `${g} ${d}`;
        const J = skeleton(S, g, d, "idle", 0) as any;
        const nhip = (m: string) => [0, 1, 2, 3, 4, 5].map((f) => ve(S, m, g, d, "walk", f));
        for (const m of MA_PHU_KIEN_39)
          expect(new Set(nhip(m).map((p) => JSON.stringify(p))).size, `${m} ${nhan}: động theo nhịp`).toBeGreaterThan(1); // prettier-ignore
        const cao = (p: Diem[]) => Math.min(...p.map((q) => q[1]));
        const xaNg = (p: Diem[]) => Math.abs(tb(p, 0) - J.hipC.x);
        const daiNhip = (m: string, f: (p: Diem[]) => number) => {
          const v = nhip(m).map(f);
          return Math.max(...v) - Math.min(...v);
        };
        // ba con vật sát đất, đầu quay ra ngoài hoặc theo chiều đi
        for (const m of ["155", "156", "157"])
          expect(thap(ve(S, m, g, d)), `${m} ${nhan}`).toBeGreaterThanOrEqual(S.ground - 2);
        const huong = (truoc_: Diem[], sau_: Diem[], ten: string) => {
          if (d !== "right")
            expect(xaNg(truoc_), `${nhan}: ${ten} quay ra`).toBeGreaterThan(xaNg(sau_));
          else expect(tb(truoc_, 0), `${nhan}: ${ten} theo chiều đi`).toBeGreaterThan(tb(sau_, 0));
        };
        // 155: hai sừng trắng cong vểnh rời nhau trên đầu, mõm màu phụ dưới mặt, đầu ở phía đi tới
        const tr = ve(S, "155", g, d);
        const [minhT, momT, sungT] = [cua(tr, "MAIN"), cua(tr, "SUB"), cua(tr, "WHITE")];
        expect(minhT.length, `${nhan}: mình trâu`).toBeGreaterThanOrEqual(37);
        expect(sungT.length, `${nhan}: sừng trâu`).toBeGreaterThanOrEqual(12);
        expect(doan(sungT, cao(sungT)), `${nhan}: hai chót sừng`).toBe(2);
        expect(cao(sungT), `${nhan}: sừng trên đầu`).toBeLessThan(cao(minhT));
        expect(momT.length, `${nhan}: mõm trâu`).toBeGreaterThanOrEqual(5);
        expect(cao(momT), `${nhan}: mõm dưới sừng`).toBeGreaterThan(cao(sungT) + 3);
        huong(sungT, minhT, "đầu trâu");
        // 156: đuôi khoang sẫm phía sau, mặt nạ sẫm quanh hai mắt trắng, mõm trắng phía trước
        const gm = ve(S, "156", g, d);
        const [minhG, phuG, trG] = [cua(gm, "MAIN"), cua(gm, "SUB"), cua(gm, "WHITE")];
        expect(minhG.length, `${nhan}: mình gấu mèo`).toBeGreaterThanOrEqual(40);
        const xT = tb(trG, 0);
        const natG = phuG.filter((q) => Math.abs(q[0] - xT) < 4);
        const khoangG = phuG.filter((q) => !natG.includes(q));
        for (const q of phuG) expect(q[2], `${nhan}: mặt nạ sắc đậm`).toBe(dai("SUB")[2]);
        expect(natG.length, `${nhan}: mặt nạ`).toBeGreaterThanOrEqual(8);
        expect(khoangG.length, `${nhan}: khoang đuôi`).toBeGreaterThanOrEqual(6);
        expect(hang(khoangG, 1).length, `${nhan}: hai khoang`).toBe(2);
        expect(
          trG.filter((q) =>
            [-1, 1].every((i) => natG.some((v) => v[1] === q[1] && v[0] === q[0] + i)),
          ).length,
          `${nhan}: mắt trong mặt nạ`,
        ).toBe(2);
        huong(trG, khoangG, "mặt gấu mèo");
        // 157: vảy hai màu xen kẽ như bàn cờ, mình bè sát đất, đầu trơn ở phía trước
        const te = ve(S, "157", g, d);
        const [minhE, vayE] = [cua(te, "MAIN"), cua(te, "SUB")];
        expect(vayE.length, `${nhan}: vảy`).toBeGreaterThanOrEqual(18);
        expect(minhE.length, `${nhan}: mình tê tê`).toBeGreaterThanOrEqual(29);
        for (const q of vayE) expect(vayE.some((v) => Math.abs(v[0] - q[0]) + Math.abs(v[1] - q[1]) === 1), `${nhan}: vảy xen kẽ`).toBe(false); // prettier-ignore
        expect(
          Math.max(...te.map((q) => q[0])) -
            Math.min(...te.map((q) => q[0])) -
            (thap(te) - cao(te)),
          `${nhan}: mình bè`,
        ).toBeGreaterThanOrEqual(8);
        huong(minhE, vayE, "đầu tê tê");
        // 158: mỏ vàng phía trước, một mắt trắng, cánh lúc trên lúc dưới mình, bay trên hông
        for (const cr of [ve(S, "158", g, d), ...nhip("158")]) {
          const [minhQ, matQ, moQ] = [cua(cr, "MAIN"), cua(cr, "WHITE"), cua(cr, "GOLD")];
          expect(minhQ.length, `${nhan}: mình quạ`).toBeGreaterThanOrEqual(25);
          expect(matQ.length, `${nhan}: mắt quạ`).toBe(1);
          // hai khung cùng sắc: mình và cánh luôn là sắc sẫm, không nháy nhạt theo nhịp vỗ
          expect(
            minhQ.filter((q) => q[2] === dai("MAIN")[2]).length / minhQ.length,
            `${nhan}: quạ sẫm màu`,
          ).toBeGreaterThanOrEqual(0.4);
          expect(moQ.length, `${nhan}: mỏ quạ`).toBeGreaterThanOrEqual(3);
          expect(
            (tb(moQ, 0) - tb(minhQ, 0)) * (d === "right" ? -1 : 1),
            `${nhan}: mỏ phía ngoài`,
          ).toBeGreaterThanOrEqual(4.6);
        }
        expect(
          daiNhip("158", (p) => tb(cua(p, "WHITE"), 1) - tb(cua(p, "MAIN"), 1)),
          `${nhan}: vỗ cánh`,
        ).toBeGreaterThanOrEqual(1.1);
        // mỏ quay ra ngoài và không bị đầu hay tóc che trên ảnh GHÉP
        for (const h of [d, "down_right", "up_right"])
          for (const f of [0, 3]) {
            const L = { ...(LOOKS as any)[g], toc: 12, kiem: null };
            const [co, khong] = [{ phuKien: "158" }, {}].map((p) => composeFrame(S, { ...L, ...p }, h, "walk", f)) as [any, any]; // prettier-ignore
            const lop = ve(S, "158", g, h, "walk", f);
            const Jh = skeleton(S, g, h, "walk", f) as any;
            const ben = Math.sign(tb(lop, 0) - Jh.headAnchor.x);
            expect(
              (tb(cua(lop, "GOLD"), 0) - tb(cua(lop, "MAIN"), 0)) * ben,
              `${nhan} ${h}: mỏ quay ra`,
            ).toBeGreaterThan(2);
            for (const q of cua(lop, "GOLD")) {
              const i = (q[1] * co.w + q[0]) * 4;
              expect(
                [0, 1, 2, 3].some((k) => co.data[i + k] !== khong.data[i + k]),
                `${nhan} ${h}: thấy mỏ`,
              ).toBe(true);
            }
          }
        expect(thap(ve(S, "158", g, d)), nhan).toBeLessThan(J.hipC.y);
      }
  });
});

describe("ngoại hình vũ khí 160-163", () => {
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
      ];
      expect(new Set(het.map((m) => JSON.stringify(o(S, m)))).size).toBe(het.length);
      for (const m of MA_KIEM_LO_39) {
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

  it.each(CO)("%s: nét riêng: chìa khoá / mái chèo / bông hồng / nam châm", (_i, S) => {
    const max = (p: Diem[], i: 0 | 1) => Math.max(...p.map((q) => q[i]));
    const min = (p: Diem[], i: 0 | 1) => Math.min(...p.map((q) => q[i]));
    const rong = (p: Diem[]) => max(p, 1) - min(p, 1) + 1;
    const beX = (p: Diem[], x: number) => rong(p.filter((q) => q[0] === x));
    const o0 = (m: string) => o(S, m).filter((q) => q[0] > 0);
    const canV = (p: Diem[], ten: string) => {
      for (const q of p) expect(p.some((v) => v[0] === q[0] && v[1] === -1 - q[1]), `${ten} cân (${q[0]},${q[1]})`).toBe(true); // prettier-ignore
    };
    // 160: vòng rỗng phía tay cân hai bên, thân thẳng, răng chỉ ở một bên phía đầu
    const kq = o0("160");
    const kM = cua(kq, "MAIN");
    const lo_ = hang(kM, 0).filter((x) => doan(kM, x, 0) === 2);
    expect(lo_.length, "lỗ vòng chìa").toBeGreaterThanOrEqual(2);
    const thanK = kM.filter((q) => q[0] > Math.max(...lo_) + 4);
    const rangK = kM.filter((q) => q[0] > Math.max(...lo_) + 3 && (q[1] > 1 || q[1] < -2));
    expect(rangK.length, "răng chìa").toBeGreaterThanOrEqual(9);
    expect(new Set(rangK.map((q) => Math.sign(q[1] + 0.5))).size, "răng một bên").toBe(1);
    // thân ngắn (40x52) chỉ còn răng ngoài, không dính vào vòng
    expect(cum(rangK), "số răng").toBe(S.W > 40 ? 2 : 1);
    expect(min(rangK, 0) - Math.max(...lo_), "răng rời vòng").toBeGreaterThanOrEqual(4);
    expect(thanK.length, "thân chìa").toBeGreaterThanOrEqual(20);
    expect(kM.length, "chìa vàng").toBeGreaterThanOrEqual(60);
    // thân ngắn thì từ vòng tới răng ngoài đều cân: không còn răng trong
    const cuoiV = S.W > 40 ? Math.max(...lo_) + 1 : min(rangK, 0);
    canV(
      kM.filter((q) => q[0] < cuoiV),
      "vòng chìa",
    );
    // 161: cán màu phụ mảnh, bản chèo dài gấp rưỡi bề ngang, phình dần rồi bo đầu
    const mc = o0("161");
    const [ban, canC] = [cua(mc, "MAIN"), cua(mc, "SUB")];
    expect(canC.length, "cán chèo").toBeGreaterThanOrEqual(16);
    expect(ban.length, "bản chèo").toBeGreaterThanOrEqual(36);
    expect(min(canC, 0), "cán phía tay").toBeLessThan(min(ban, 0));
    expect((max(ban, 0) - min(ban, 0) + 1) / rong(ban), "bản chèo dài").toBeGreaterThanOrEqual(1.3);
    expect(rong(ban) - beX(ban, max(ban, 0)), "đầu chèo bo").toBeGreaterThanOrEqual(2);
    expect(rong(ban) - beX(ban, min(ban, 0)), "vai chèo thon").toBeGreaterThanOrEqual(2);
    canV(ban, "bản chèo");
    // 162: cành mảnh một lá, hoa màu phụ hẹp ở đài, nở rộng rồi chụm ở mép, có nếp cuộn sẫm
    const hg = o0("162");
    const [canhH, hoaH] = [cua(hg, "MAIN"), cua(hg, "SUB")];
    expect(max(canhH, 0), "cành trước hoa").toBeLessThan(min(hoaH, 0));
    expect(canhH.length, "cành").toBeGreaterThanOrEqual(22);
    expect(hoaH.length, "hoa").toBeGreaterThanOrEqual(44);
    expect(rong(hoaH) - beX(hoaH, min(hoaH, 0)), "đài hẹp").toBeGreaterThanOrEqual(2);
    expect(rong(hoaH) - beX(hoaH, max(hoaH, 0)), "mép hoa chụm").toBeGreaterThanOrEqual(2);
    expect(hoaH.filter((q) => q[2] === dai("SUB")[2]).length, "nếp cuộn").toBeGreaterThanOrEqual(
      10,
    );
    const la = canhH.filter((q) => q[1] > 1 || q[1] < -2);
    expect(la.length, "lá").toBeGreaterThanOrEqual(9);
    expect(new Set(la.map((q) => Math.sign(q[1] + 0.5))).size, "lá một bên").toBe(1);
    // 163: đáy chữ U liền ở phía tay, hai cánh rời song song, hai cực trắng ở đầu
    const nc = o0("163");
    const [thanN, cuc] = [cua(nc, "MAIN"), cua(nc, "WHITE")];
    expect(doan(thanN, min(thanN, 0), 0), "đáy chữ U liền").toBe(1);
    expect(
      hang(thanN, 0).filter((x) => doan(thanN, x, 0) === 2).length,
      "hai cánh rời",
    ).toBeGreaterThanOrEqual(4);
    expect(max(thanN, 0), "cực ở đầu").toBeLessThan(min(cuc, 0));
    expect(cum(cuc), "hai cực").toBe(2);
    expect(cuc.length, "cực trắng").toBeGreaterThanOrEqual(18);
    expect(rong(cuc), "hai cánh song song").toBe(rong(thanN));
    canV(cuc, "cực");
    canV(thanN, "thân nam châm");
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
        for (const m of MA_KIEM_LO_39)
          if (
            mang(
              composeFrame(S, { ...LOOKS.nam, kiem: m, kiemMau: KIEM_LO_39_MAU[m] }, d, a, f, P),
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
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "lo-39-"));
  try {
    writeLo39(path.join(dir, "lop"));
    for (const S of SZ) {
      const [a, b] = [path.join(dir, "lop", S.id), repo(`docs/art/ngoai-hinh/lo-39/${S.id}`)];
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
    writeLo39TuLam(dir);
    const doc = (d: string) => JSON.parse(fs.readFileSync(path.join(d, "manifest.json"), "utf-8"));
    const [moi, cu] = [doc(dir), doc(repo("docs/art/tu-lam"))];
    const the = theLo39() as any[];
    expect(the.map((t) => t.ma)).toEqual([
      ...MA_TOC_LO_39.map((m: number) => `TOC-${m}`),
      ...MA_MAT_LO_39.map((m: number) => `MAT-${m}`),
      ...MA_PHU_KIEN_39.map((m) => `PK-${m}`),
      ...MA_KIEM_LO_39.map((m: string) => `VK-${m.padStart(2, "0")}`),
    ]);
    for (const t of the) {
      expect(cu.ma[t.ma]).toEqual(moi.ma[t.ma]);
      expect(t.chu_thich.length, t.ma).toBeLessThanOrEqual(200);
      expect(t.chu_thich).not.toContain("undefined");
      expect(
        fs
          .readFileSync(repo(`docs/art/tu-lam/${t.ma}/T.png`))
          .equals(fs.readFileSync(path.join(dir, t.ma, "T.png"))),
        `${t.ma} lệch: chạy node client/scripts/avatar/the-lo-39.mjs`,
      ).toBe(true);
    }
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
}, 60000);
