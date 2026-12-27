// Lô ngoại hình bốn mươi hai (QUYET_DINH_M3 mục 100.4, #2830): kiểu tóc 185-188, mặt 183-186, phụ kiện 167-170, ngoại hình vũ khí 172-175.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { COSMETICS } from "../../../shared/src/cosmetics";
import { composeFrame, frameLayers, LOOKS } from "./compose.mjs";
import { MA_MAT_MOI, MA_TOC_MOI } from "./dau-moi.mjs";
import { MA_MAT_MOI_2, MA_TOC_MOI_2 } from "./dau-moi-2.mjs";
import { DRAWN_DIRS, GENDERS, SHEET_ANIMS, writeLo42 } from "./gen-avatar.mjs";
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
import * as LO42 from "./lo-42.mjs";
import { MA_KIEM_LO_9, MA_MAT_LO_9, MA_PHU_KIEN_9, MA_TOC_LO_9 } from "./lo-9.mjs";
import { MA_MAT, matTile } from "./mat.mjs";
import { MA_PHU_KIEN_2, phuKienLayer2 } from "./phu-kien-2.mjs";
import { MA_PHU_KIEN_3 } from "./phu-kien-3.mjs";
import { SIZES, skeleton } from "./rig.mjs";
import { MA_SHOP } from "./shop.mjs";
import { theLo42, writeLo42TuLam } from "./the-lo-42.mjs";
import { MA_TOC, tocLay, tocSau, tocTruoc } from "./toc.mjs";

const { KIEM_LO_42, KIEM_LO_42_MAU, MA_KIEM_LO_42, MA_MAT_LO_42, MA_PHU_KIEN_42, MA_TOC_LO_42, PHU_KIEN_42, PHU_KIEN_42_MAU, TOC_LO_42 } = LO42 as any; // prettier-ignore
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
  expect(MA_TOC_LO_42).toEqual([185, 186, 187, 188]);
  expect(MA_KIEM_LO_42).toEqual(["172", "173", "174", "175"]);
  expect(Object.keys(KIEM_LO_42_MAU)).toEqual(MA_KIEM_LO_42);
  expect(MA_MAT_LO_42).toEqual([183, 184, 185, 186]);
  expect(MA_PHU_KIEN_42).toEqual(["167", "168", "169", "170"]);
  expect(Object.keys(PHU_KIEN_42_MAU)).toEqual(MA_PHU_KIEN_42);
  for (const [o, ds] of [
    ["hair", MA_TOC_LO_42],
    ["weaponSkin", MA_KIEM_LO_42.map(Number)],
    ["face", MA_MAT_LO_42],
    ["accessory", MA_PHU_KIEN_42.map(Number)],
  ] as const)
    for (const c of COSMETICS.filter((k) => k.slot === o)) expect(ds).not.toContain(c.code);
  for (const g of ["nam", "nu"])
    expect(Object.values(TOC_LO_42).filter((d: any) => d.cho === g)).toHaveLength(2);
  const id = [...Object.values(KIEM_LO_42), ...Object.values(PHU_KIEN_42)].map((d: any) => d.id);
  expect(new Set([...id, ...COSMETICS.map((c) => c.id)]).size).toBe(id.length + COSMETICS.length);
});

describe("kiểu tóc 185-188", () => {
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
      for (const m of MA_TOC_LO_42)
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
        for (const m of MA_TOC_LO_42) {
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
    for (const m of MA_TOC_LO_42) {
      const mon = (p: Diem[]) => rong(cua(p, "GOLD", "WHITE", "SUB").filter((q) => q[1] < -S.headR * 0.9)); // prettier-ignore
      const thang = mon(truoc(S, m));
      expect(mon(truoc(S, m, "down_right")), `${m} trước`).toBeGreaterThan(thang * 0.5);
      expect(mon(dau(S, tocLay(S, "up_right", 0, m))), `${m} sau`).toBeGreaterThan(thang * 0.5);
    }
  });

  it.each(CO)("%s: góc chéo: bảo toàn khối ti vi, nhím, đầu cún, đèn tín hiệu", (_i, S) => {
    const rongC = (p: Diem[]) => Math.max(...hang(p, 0)) - Math.min(...hang(p, 0));
    for (const lay of [
      (m: number, d: boolean) => truoc(S, m, d ? "down_right" : "down"),
      (m: number, d: boolean) => dau(S, tocLay(S, d ? "up_right" : "up", 0, m)),
    ]) {
      const mon = (m: number, d: boolean) => cua(lay(m, d), "GOLD", "WHITE", "SUB");
      for (const m of MA_TOC_LO_42) {
        const [cheo, thang] = [mon(m, true), mon(m, false)];
        expect(rongC(cheo), `${m}: không phình`).toBeLessThanOrEqual(rongC(thang));
        expect(cheo.length, `${m}: đủ khối`).toBeGreaterThan(thang.length * 0.85);
      }
    }
  });
  it.each(CO)("%s: góc chéo và nhìn ngang: nhím quay mặt theo hướng đi", (_i, S) => {
    for (const d of ["down_right", "right", "up_right"]) {
      const p = d === "up_right" ? dau(S, tocLay(S, d, 0, 186)) : truoc(S, 186, d);
      expect(tb(cua(p, "WHITE"), 0) - tb(cua(p, "SUB"), 0), d).toBeGreaterThan(3);
    }
  });

  // M báo ở #3283: TOC-184 (lô trước) từng có một chấm sẫm lơ lửng
  it.each(CO)("%s: góc chéo và nhìn thẳng: tóc liền một khối, không chấm rời", (_i, S) => {
    for (const m of MA_TOC_LO_42) {
      for (const d of ["down", "down_right", "right"])
        expect(cum(truoc(S, m, d)), `${m} ${d}`).toBe(1);
      for (const d of ["up_right", "up"])
        expect(cum(dau(S, tocLay(S, d, 0, m))), `${m} ${d}`).toBe(1);
    }
  });

  it.each(CO)("%s: không kiểu nào che mắt của mặt nào", (_i, S) => {
    for (const d of ["down", "right"])
      for (const t of MA_TOC_LO_42) {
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
      // phía đầu của món khi nhìn trước; nhìn sau thì đảo bên
      const ho = truocMat ? 1 : -1;
      // 185: vỏ vàng vây màn hình màu phụ liền khối, hai cần ăng ten; trước có vệt loá và núm vặn, sau có hai khe thoát nhiệt
      const tv = lay(185);
      const [voT, manT, loaT, samT] = [
        cua(tv, "GOLD"),
        cua(tv, "SUB"),
        cua(tv, "WHITE"),
        cua(tv, "GRIP"),
      ];
      expect(voT.length, "vỏ ti vi").toBeGreaterThanOrEqual(43);
      expect(manT.length, "màn hình").toBeGreaterThanOrEqual(37);
      expect(doan(samT, cao(samT)), "hai cần ăng ten").toBe(2);
      expect(cao(voT) - cao(samT), "ăng ten cao").toBeGreaterThanOrEqual(3);
      for (const y of hang(manT)) {
        const [v1, m1] = [voT, manT].map((p) => p.filter((q) => q[1] === y).map((q) => q[0])) as [
          number[],
          number[],
        ];
        expect(Math.min(...v1) < Math.min(...m1) && Math.max(...v1) > Math.max(...m1), `vỏ vây màn hình hàng ${y}`).toBe(true); // prettier-ignore
      }
      const trongM = samT.filter(
        (q) =>
          q[0] > Math.min(...hang(manT, 0)) &&
          q[0] < Math.max(...hang(manT, 0)) &&
          q[1] > cao(manT) &&
          q[1] < day(manT),
      );
      if (truocMat) {
        expect(loaT.length, "vệt loá").toBeGreaterThanOrEqual(3);
        expect(cum([...manT, ...loaT]), "màn hình liền").toBe(1);
        expect(trongM, "màn hình trống").toEqual([]);
        const num = samT.filter(
          (q) => q[0] > Math.max(...hang(manT, 0)) + 1 && q[1] >= cao(manT) && q[1] <= day(manT),
        );
        expect(hang(num).length, "núm vặn").toBeGreaterThanOrEqual(2);
      } else {
        expect(loaT, "lưng không loá").toEqual([]);
        expect(hang(trongM).length, "hai khe lưng").toBe(2);
      }
      // 186: gai màu phụ hai sắc chót lởm chởm phủ lưng, mặt trắng một bên có mũi sẫm ở chót; nhìn sau không thấy mắt
      const nh = lay(186);
      const [gai, matN, samN] = [cua(nh, "SUB"), cua(nh, "WHITE"), cua(nh, "GRIP")];
      expect(gai.length, "gai").toBeGreaterThanOrEqual(101);
      for (const k of [0, 1])
        expect(
          gai.filter((q) => q[2] === dai("SUB")[k]).length,
          `gai sắc ${k}`,
        ).toBeGreaterThanOrEqual(30);
      expect(doan(gai, cao(gai)), "chót gai").toBe(3);
      expect(matN.length, "mặt nhím").toBeGreaterThanOrEqual(truocMat ? 34 : 8);
      expect((tb(gai, 0) - tb(matN, 0)) * ho, "mặt một bên").toBeGreaterThanOrEqual(
        truocMat ? 6.5 : 7.4,
      );
      const muiN = samN.filter((q) => matN.every((v) => v[1] !== q[1] || (v[0] - q[0]) * ho > 0));
      expect(muiN.length, "mũi nhím").toBeGreaterThanOrEqual(2);
      expect(samN.length - muiN.length, "mắt nhím").toBe(truocMat ? 2 : 0);
      // 187: đầu lông vàng, hai tai màu phụ rủ hai bên thấp hơn đỉnh, mõm trắng dưới mắt; gáy chỉ có lông và tai
      const cn = lay(187);
      const [longC, taiC, momC, samC] = [
        cua(cn, "GOLD"),
        cua(cn, "SUB"),
        cua(cn, "WHITE"),
        cua(cn, "GRIP"),
      ];
      expect(longC.length, "lông cún").toBeGreaterThanOrEqual(truocMat ? 72 : 107);
      for (const h of [-1, 1]) {
        const t = taiC.filter((q) => (q[0] - giuaX(longC)) * h > 0);
        expect(t.length, `tai ${h}`).toBeGreaterThanOrEqual(23);
        expect(cum(t), `tai ${h} liền`).toBe(1);
      }
      expect(cao(taiC) - cao(longC), "tai rủ").toBeGreaterThanOrEqual(2);
      if (truocMat) {
        expect(momC.length, "mõm cún").toBeGreaterThanOrEqual(21);
        const matC = samC.filter((q) => q[1] < cao(momC));
        expect(doan(matC, cao(matC)), "hai mắt cún").toBe(2);
        const muiC = samC.filter((q) => q[1] === cao(momC) && Math.abs(q[0] - giuaX(momC)) < 2);
        expect(muiC.length, "mũi cún").toBeGreaterThanOrEqual(2);
      } else expect([...momC, ...samC], "gáy cún trơn").toEqual([]);
      // 188: ba ngọn đỏ, vàng, màu phụ xếp dọc, cách nhau bằng hàng hộp sẫm, mỗi ngọn một chấm sáng; lưng chỉ có hai đai và chốt
      const dn = lay(188);
      const [doD, vaD, phuD, sangD, hopD] = [
        cua(dn, "LIP"),
        cua(dn, "GOLD"),
        cua(dn, "SUB"),
        cua(dn, "WHITE"),
        cua(dn, "GRIP"),
      ];
      expect(hopD.length, "hộp đèn").toBeGreaterThanOrEqual(79);
      if (truocMat) {
        for (const [p, ten] of [
          [doD, "đỏ"],
          [vaD, "vàng"],
          [phuD, "màu phụ"],
        ] as const) {
          expect(p.length, `ngọn ${ten}`).toBeGreaterThanOrEqual(10);
          expect(
            [hang(p).length, cum(p), Math.max(...hang(p).map((y) => beY(p, y)))],
            `ngọn ${ten} tròn`,
          ).toEqual([3, 1, 5]);
          expect(sangD.filter((q) => q[1] === hang(p)[1]).length, `chấm sáng ${ten}`).toBe(1);
        }
        expect(cao(vaD) - day(doD), "đỏ trên vàng").toBe(2);
        expect(cao(phuD) - day(vaD), "vàng trên màu phụ").toBe(2);
      } else {
        expect([...doD, ...sangD], "lưng không có ngọn").toEqual([]);
        expect(cum(vaD), "chốt lưng").toBe(1);
        expect(hang(phuD).length, "hai đai lưng").toBe(2);
      }
    }
  });
});

describe("khuôn mặt 183-186", () => {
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
        for (const m of MA_MAT_LO_42) {
          expect(cua(mat(S, m, d), "EYE").length + cua(mat(S, m, d), "GRIP", "GOLD", "LIP").length, `${m} ${d}`).toBeGreaterThan(0); // prettier-ignore
          expect(cua(mat(S, m, d, 1), "EYE"), `${m} ${d}`).toEqual([]);
          for (const q of [...mat(S, m, d), ...mat(S, m, d, 1)]) expect(ok.has(q[2])).toBe(true);
          expect(
            [...co(m)].filter((k) => !goc.has(k)),
            `mặt ${m} ${d}`,
          ).toEqual([]);
        }
      }
      for (const m of MA_MAT_LO_42) expect(mat(S, m, "up")).toEqual([]);
    },
  );

  it.each(CO)("%s: nét riêng: bia ngắm / bốn mảnh vá / tổ ong / gấu mèo", (_i, S) => {
    const max = (p: Diem[], i: 0 | 1) => Math.max(...p.map((q) => q[i]));
    const min = (p: Diem[], i: 0 | 1) => Math.min(...p.map((q) => q[i]));
    const thuong = mat(S, 1);
    // bốn mặt nạ kín chừa đúng tròng mắt ở mọi hướng
    for (const m of MA_MAT_LO_42)
      for (const d of ["down", "right", "down_right"])
        expect(cua(mat(S, m, d), "EYE"), `${m} ${d}: tròng mắt`).toEqual(cua(mat(S, 1, d), "EYE"));
    const mucM = cua(thuong, "EYE");
    const day_ = max(mucM, 1);
    const doiXung = (p: Diem[], ten: string) => {
      for (const q of p) expect(p.some((v) => v[0] === -1 - q[0] && v[1] === q[1]), `${ten} cân (${q[0]},${q[1]})`).toBe(true); // prettier-ignore
    };
    // 183: vòng đồng tâm: hồng tâm vàng, đỏ, trắng, đỏ
    const trong_ = cua(thuong, "WHITE").map((q) => `${q[0]},${q[1]}`);
    const trangN = (p: Diem[]) =>
      cua(p, "WHITE").filter((q) => !trong_.includes(`${q[0]},${q[1]}`)); // bỏ tròng trắng
    const bia = mat(S, 183);
    const [tamB, doB, trB] = [cua(bia, "GOLD"), cua(bia, "LIP"), trangN(bia)];
    const bk = (q: Diem) => Math.hypot(q[0] + 0.5, q[1] - 1.5) / 1.6;
    const doTrong = doB.filter((q) => bk(q) < 2.5);
    expect(tamB.length, "hồng tâm").toBeGreaterThanOrEqual(12);
    expect(doTrong.length, "vòng đỏ trong").toBeGreaterThanOrEqual(14);
    expect(trB.length, "vòng trắng").toBeGreaterThanOrEqual(36);
    expect(doB.length - doTrong.length, "vòng đỏ ngoài").toBeGreaterThanOrEqual(24);
    for (const [p, a, b] of [
      [tamB, 0, 1],
      [doTrong, 1, 2],
      [trB, 2, 3],
    ] as const)
      for (const q of p)
        expect(
          bk(q) >= a && (bk(q) < b || (p === trB && bk(q) >= 4)),
          `vòng (${q[0]},${q[1]})`,
        ).toBe(true);
    for (const p of [tamB, doB, trB]) doiXung(p, "bia ngắm");
    // 184: đỏ trên trái, vàng trên phải, trắng dưới trái, đỏ dưới phải, đường khâu chữ thập sẫm hai sắc xen nhau
    const va = mat(S, 184);
    const [doV, vaV, trV, chiV] = [cua(va, "LIP"), cua(va, "GOLD"), trangN(va), cua(va, "GRIP")];
    const goc4 = (p: Diem[], n: number, b: number) =>
      p.filter((q) => Math.sign(q[0] + 1) === n && Math.sign(q[1] - 3) === b).length;
    expect(goc4(doV, -1, -1), "đỏ trên trái").toBeGreaterThanOrEqual(28);
    expect(goc4(doV, 1, 1), "đỏ dưới phải").toBeGreaterThanOrEqual(5);
    expect(goc4(vaV, 1, -1), "vàng trên phải").toBeGreaterThanOrEqual(35);
    expect(goc4(trV, -1, 1), "trắng dưới trái").toBeGreaterThanOrEqual(3);
    expect(
      [goc4(doV, -1, -1) + goc4(doV, 1, 1), goc4(vaV, 1, -1), goc4(trV, -1, 1)],
      "không lẫn mảnh",
    ).toEqual([doV, vaV, trV].map((p) => p.length));
    for (const q of chiV)
      expect(q[0] === -1 || q[1] === 3, `đường khâu (${q[0]},${q[1]})`).toBe(true);
    expect(chiV.filter((q) => q[0] === -1).length, "khâu dọc").toBeGreaterThanOrEqual(10);
    expect(chiV.filter((q) => q[1] === 3).length, "khâu ngang").toBeGreaterThanOrEqual(8);
    for (const k of [1, 2])
      expect(
        chiV.filter((q) => q[2] === dai("GRIP")[k]).length,
        `mũi khâu sắc ${k}`,
      ).toBeGreaterThan(3);
    // 185: ô vàng, vách sẫm; vách dọc cách đều bốn cột và lệch hai cột giữa hai tầng kề nhau
    const to = mat(S, 185);
    const [oT, vachT] = [cua(to, "GOLD"), cua(to, "GRIP")];
    expect(oT.length, "ô vàng").toBeGreaterThanOrEqual(47);
    expect(vachT.length, "vách").toBeGreaterThanOrEqual(41);
    const tang = new Map<number, Set<number>>();
    for (const q of vachT) {
      const h = Math.floor((q[1] + 39) / 3);
      if ((q[1] + 40) % 3)
        tang.set(
          Math.floor((q[1] + 40) / 3),
          (tang.get(Math.floor((q[1] + 40) / 3)) ?? new Set()).add((q[0] + 40) % 4),
        );
      else expect(h).toBeGreaterThan(0);
    }
    const tT = [...tang].sort((a, b) => a[0] - b[0]);
    expect(tT.length, "số tầng").toBeGreaterThanOrEqual(3);
    tT.forEach(([, c], i) => {
      expect(c.size, "vách dọc đều").toBe(1);
      if (i) expect(Math.abs([...c][0]! - [...tT[i - 1]![1]][0]!), "tầng so le").toBe(2);
    });
    // 186: trán xám, mày trắng, mảng sẫm quanh hai mắt chừa sống mũi, mõm trắng có mũi sẫm
    const gm = mat(S, 186);
    const [xamG, trG, saG] = [cua(gm, "STEEL"), trangN(gm), cua(gm, "GRIP")];
    const quang = saG.filter((q) => q[2] === dai("GRIP")[2]);
    const muiG = saG.filter((q) => q[2] === dai("GRIP")[3]);
    expect(xamG.length, "lông xám").toBeGreaterThanOrEqual(30);
    expect(quang.length, "quầng mắt").toBeGreaterThanOrEqual(30);
    for (const q of quang)
      expect(Math.abs(q[0] + 0.5) > 1 && q[1] >= -1 && q[1] <= day_ + 1, "quầng quanh mắt").toBe(
        true,
      );
    expect(trG.filter((q) => q[1] === -2).length, "mày trắng").toBeGreaterThanOrEqual(10);
    expect(trG.filter((q) => q[1] > 2).length, "mõm trắng").toBeGreaterThanOrEqual(14);
    expect(muiG.length, "mũi gấu mèo").toBeGreaterThanOrEqual(4);
    expect(min(muiG, 1), "mũi dưới mắt").toBeGreaterThan(day_);
    for (const p of [xamG, quang, trG, muiG]) doiXung(p, "gấu mèo");
  });
});

describe("phụ kiện 167-170", () => {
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
              const moi = MA_PHU_KIEN_42.map((m: string) => ve(S, m, g, d, a, f)) as Diem[][];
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
              ].map((m) => ve(S, m, g, d, a, f)); // prettier-ignore
              const het = [...cu, ...moi].map((p) => JSON.stringify(p));
              expect(new Set(het).size).toBe(f ? 4 : 164);
              moi.forEach((p, i) => {
                const nhan = `${MA_PHU_KIEN_42[i]} ${g} ${d} ${a} ${f}`;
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

  it.each(CO)("%s: chéo sau: dực long không che bàn tay giơ lên khi bổ", (_i, S) => {
    for (const g of GENDERS)
      for (const m of ["170"]) {
        // mọi khung động tác: dực long ở nguyên bên trái, đổi bên giữa đòn thì che bàn tay đang giơ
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

  it.each(CO)("%s: nét riêng: ốc mượn hồn / báo con / nai sừng tấm / dực long", (_i, S) => {
    const thap = (p: Diem[]) => Math.max(...p.map((q) => q[1]));
    for (const g of GENDERS)
      for (const d of DRAWN_DIRS) {
        const nhan = `${g} ${d}`;
        const J = skeleton(S, g, d, "idle", 0) as any;
        const nhip = (m: string) => [0, 1, 2, 3, 4, 5].map((f) => ve(S, m, g, d, "walk", f));
        for (const m of MA_PHU_KIEN_42)
          expect(new Set(nhip(m).map((p) => JSON.stringify(p))).size, `${m} ${nhan}: động theo nhịp`).toBeGreaterThan(1); // prettier-ignore
        const cao = (p: Diem[]) => Math.min(...p.map((q) => q[1]));
        const xaNg = (p: Diem[]) => Math.abs(tb(p, 0) - J.hipC.x);
        const daiNhip = (m: string, f: (p: Diem[]) => number) => {
          const v = nhip(m).map(f);
          return Math.max(...v) - Math.min(...v);
        };
        // ba con vật sát đất, đầu quay ra ngoài hoặc theo chiều đi
        for (const m of ["167", "168", "169"])
          expect(thap(ve(S, m, g, d)), `${m} ${nhan}`).toBeGreaterThanOrEqual(S.ground - 2);
        const huong = (truoc_: Diem[], sau_: Diem[], ten: string) => {
          if (d !== "right")
            expect(xaNg(truoc_), `${nhan}: ${ten} quay ra`).toBeGreaterThan(xaNg(sau_));
          else expect(tb(truoc_, 0), `${nhan}: ${ten} theo chiều đi`).toBeGreaterThan(tb(sau_, 0));
        };
        // 167: vỏ tròn màu phụ hai sắc cuộn xoáy vươn cao phía sau, mình màu chính thấp phía trước, hai mắt trắng trên cuống
        const oc = ve(S, "167", g, d);
        const [voO, minhO, matO] = [cua(oc, "SUB"), cua(oc, "MAIN"), cua(oc, "WHITE")];
        expect(voO.length, `${nhan}: vỏ ốc`).toBeGreaterThanOrEqual(34);
        for (const k of [0, 2])
          expect(
            voO.filter((q) => q[2] === dai("SUB")[k]).length,
            `${nhan}: vân vỏ ${k}`,
          ).toBeGreaterThanOrEqual(8);
        expect(
          Math.abs(hang(voO, 0).length - hang(voO).length),
          `${nhan}: vỏ tròn`,
        ).toBeLessThanOrEqual(2);
        const xoay = cua(oc, "GRIP").filter((q) =>
          [0, 1].every((i) =>
            [-1, 1].every((h) => voO.some((v) => v[1 - i] === q[1 - i] && (v[i]! - q[i]!) * h > 0)),
          ),
        );
        expect(xoay.length, `${nhan}: đường xoáy`).toBeGreaterThanOrEqual(11);
        expect(minhO.length, `${nhan}: mình ốc`).toBeGreaterThanOrEqual(16);
        expect(cao(minhO) - cao(voO), `${nhan}: vỏ cao hơn mình`).toBeGreaterThanOrEqual(3);
        expect(matO.length, `${nhan}: hai mắt`).toBe(2);
        expect(Math.abs(matO[0]![0] - matO[1]![0]), `${nhan}: mắt rời`).toBeGreaterThan(1);
        expect(cao(minhO), `${nhan}: mắt trên cuống`).toBeGreaterThan(cao(matO));
        huong(minhO, voO, "mình ốc");
        huong(matO, voO, "mắt ốc");
        // 168: lông màu chính, đốm sẫm rải trên mình, mõm trắng phía trước, đuôi nhấc cao phía sau
        const ba = ve(S, "168", g, d);
        const [longB, momB, samB] = [cua(ba, "MAIN"), cua(ba, "WHITE"), cua(ba, "GRIP")];
        expect(longB.length, `${nhan}: lông báo`).toBeGreaterThanOrEqual(43);
        const domB = samB.filter((q) =>
          [-1, 1].every((i) => longB.some((v) => v[1] === q[1] && v[0] === q[0] + i)),
        );
        expect(domB.length, `${nhan}: đốm`).toBeGreaterThanOrEqual(9);
        expect(momB.length, `${nhan}: mõm báo`).toBeGreaterThanOrEqual(5);
        expect(doan(samB, cao(ba)), `${nhan}: hai tai báo`).toBe(2);
        huong(momB, longB, "mõm báo");
        const chieuB = Math.sign(tb(momB, 0) - tb(longB, 0));
        const duoiB = samB.filter((q) => (q[0] + 0.5 - tb(longB, 0)) * chieuB < -5);
        expect(tb(longB, 1) - cao(duoiB), `${nhan}: đuôi báo`).toBeGreaterThanOrEqual(3.7);
        // 169: gạc màu phụ xoè nhiều chót trên đầu, mõm trắng, bốn chân thành hai cụm
        const na = ve(S, "169", g, d);
        const [minhA, gacA, momA] = [cua(na, "MAIN"), cua(na, "SUB"), cua(na, "WHITE")];
        expect(minhA.length, `${nhan}: mình nai`).toBeGreaterThanOrEqual(40);
        expect(gacA.length, `${nhan}: gạc`).toBeGreaterThanOrEqual(18);
        expect(doan(gacA, cao(gacA)), `${nhan}: chót gạc`).toBeGreaterThanOrEqual(5);
        expect(cao(minhA) - cao(gacA), `${nhan}: gạc trên đầu`).toBeGreaterThanOrEqual(3);
        expect(momA.length, `${nhan}: mõm nai`).toBeGreaterThanOrEqual(4);
        huong(gacA, minhA, "gạc nai");
        huong(momA, minhA, "mõm nai");
        // 170: cánh da màu phụ lúc dựng lúc rủ, mỏ vàng dài ở phía ngoài, một mắt
        const mat1 = (p: Diem[]) =>
          cua(p, "GRIP").filter((q) =>
            [-1, 1].every((i) => cua(p, "MAIN").some((v) => v[1] === q[1] && v[0] === q[0] + i)),
          );
        for (const cr of [ve(S, "170", g, d), ...nhip("170")]) {
          const [minhF, canhF, moF] = [cua(cr, "MAIN"), cua(cr, "SUB"), cua(cr, "GOLD")];
          expect(minhF.length, `${nhan}: mình dực long`).toBeGreaterThanOrEqual(10);
          expect(canhF.length, `${nhan}: cánh da`).toBeGreaterThanOrEqual(14);
          expect(moF.length, `${nhan}: mỏ`).toBeGreaterThanOrEqual(3);
          expect(mat1(cr).length, `${nhan}: mắt dực long`).toBe(1);
          expect(
            (tb(moF, 0) - tb(minhF, 0)) * (d === "right" ? -1 : 1),
            `${nhan}: mỏ phía ngoài`,
          ).toBeGreaterThanOrEqual(3.0);
        }
        expect(
          daiNhip("170", (p) => tb(cua(p, "SUB"), 1) - tb(cua(p, "GOLD"), 1)),
          `${nhan}: vỗ cánh`,
        ).toBeGreaterThanOrEqual(2.1);
        // đầu quay ra ngoài và không bị đầu hay tóc che trên ảnh GHÉP
        for (const h of [d, "down_right", "up_right"])
          for (const f of [0, 3]) {
            const L = { ...(LOOKS as any)[g], toc: 12, kiem: null };
            const [co, khong] = [{ phuKien: "170" }, {}].map((p) => composeFrame(S, { ...L, ...p }, h, "walk", f)) as [any, any]; // prettier-ignore
            const lop = ve(S, "170", g, h, "walk", f);
            const Jh = skeleton(S, g, h, "walk", f) as any;
            const ben = Math.sign(tb(lop, 0) - Jh.headAnchor.x);
            const [e] = mat1(lop) as [Diem];
            expect(
              (e[0] - tb(cua(lop, "MAIN"), 0)) * ben,
              `${nhan} ${h}: đầu quay ra`,
            ).toBeGreaterThan(0.5);
            for (const q of lop.filter((v) => (v[0] - e[0]) * ben >= 0)) {
              const i = (q[1] * co.w + q[0]) * 4;
              expect(
                [0, 1, 2, 3].some((k) => co.data[i + k] !== khong.data[i + k]),
                `${nhan} ${h}: thấy đầu dực long`,
              ).toBe(true);
            }
          }
        expect(thap(ve(S, "170", g, d)), nhan).toBeLessThan(J.hipC.y);
      }
  });
});

describe("ngoại hình vũ khí 172-175", () => {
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
      ];
      expect(new Set(het.map((m) => JSON.stringify(o(S, m)))).size).toBe(het.length);
      for (const m of MA_KIEM_LO_42) {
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

  it.each(CO)("%s: nét riêng: xẻng lật / gậy đánh cầu / tù và / trăng khuyết", (_i, S) => {
    const max = (p: Diem[], i: 0 | 1) => Math.max(...p.map((q) => q[i]));
    const min = (p: Diem[], i: 0 | 1) => Math.min(...p.map((q) => q[i]));
    const rong = (p: Diem[]) => max(p, 1) - min(p, 1) + 1;
    const beX = (p: Diem[], x: number) => rong(p.filter((q) => q[0] === x));
    const o0 = (m: string) => o(S, m).filter((q) => q[0] > 0);
    const canV = (p: Diem[], ten: string) => {
      for (const q of p) expect(p.some((v) => v[0] === q[0] && v[1] === -1 - q[1]), `${ten} cân (${q[0]},${q[1]})`).toBe(true); // prettier-ignore
    };
    // 172: bản dẹt rộng phía ngoài có ba khe sẫm rời nhau, cổ và cán mảnh phía tay
    const xe = o0("172");
    const [banX, canX] = [cua(xe, "MAIN"), cua(xe, "SUB")];
    const kheX = cua(xe, "GRIP").filter((q) => q[0] > tb(banX, 0) - 3);
    expect(banX.length, "bản xẻng").toBeGreaterThanOrEqual(40);
    expect(rong(banX), "bản rộng").toBeGreaterThanOrEqual(8);
    expect(rong(canX), "cán xẻng mảnh").toBeLessThanOrEqual(2);
    expect(beX(banX, min(banX, 0)), "cổ mảnh").toBeLessThanOrEqual(2);
    expect(hang(kheX, 0).length, "khe dài").toBeGreaterThanOrEqual(3);
    for (const x of hang(kheX, 0)) expect(doan(kheX, x, 0), `ba khe cột ${x}`).toBe(3);
    expect(max(kheX, 0) < max(banX, 0) && rong(kheX) < rong(banX), "khe trong bản").toBe(true);
    canV([...banX, ...kheX], "xẻng lật");
    // 173: cán mảnh, đầu gậy ở chót chìa hẳn về một bên, mép ngoài trắng
    const ga = o0("173");
    const [dauG, canG, mepG] = [cua(ga, "MAIN"), cua(ga, "SUB"), cua(ga, "WHITE")];
    expect(dauG.length, "đầu gậy").toBeGreaterThanOrEqual(11);
    const caG = [...dauG, ...mepG];
    expect(Math.abs(max(caG, 1) + min(caG, 1) + 1), "chìa một bên").toBeGreaterThanOrEqual(5);
    expect(rong(canG), "cán gậy mảnh").toBeLessThanOrEqual(2);
    expect(canG.length, "cán gậy").toBeGreaterThanOrEqual(14);
    expect(min(mepG, 0), "mép trắng ngoài cùng").toBeGreaterThan(max(dauG, 0));
    expect(rong(mepG), "mép trắng dài").toBeGreaterThanOrEqual(7);
    // vạch phải còn sắc trắng sau khi đi viền (M, N báo ở #3285: cỡ lớn từng mất)
    expect(
      mepG.filter((q) => q[2] === dai("WHITE")[0]).length,
      "vạch trắng thấy được",
    ).toBeGreaterThanOrEqual(5);
    // 174: sừng cong, loe dần ra miệng, hai đai màu phụ trên thân, lòng loa sẫm ở chót
    const tu = o0("174");
    const [sungT, daiT] = [cua(tu, "MAIN"), cua(tu, "SUB")];
    const longT = cua(tu, "GRIP").filter((q) => q[0] > tb(sungT, 0));
    const caT = [...sungT, ...daiT, ...longT];
    const [dT, cT] = [min(sungT, 0), max(caT, 0)];
    const giuaY = (x: number) =>
      tb(
        caT.filter((q) => q[0] === x),
        1,
      );
    const truT = hang(caT, 0).filter((x) => x >= dT);
    const thangT = (x: number) => giuaY(dT) + ((giuaY(cT) - giuaY(dT)) * (x - dT)) / (cT - dT);
    expect(sungT.length, "thân sừng").toBeGreaterThanOrEqual(20);
    expect(
      Math.max(...truT.map((x) => Math.abs(giuaY(x) - thangT(x)))),
      "sừng cong",
    ).toBeGreaterThanOrEqual(3.0);
    expect(beX(caT, cT) - beX(caT, dT), "loe miệng").toBeGreaterThanOrEqual(5);
    const cotD = hang(
      daiT.filter((q) => q[0] < min(longT, 0)),
      0,
    );
    expect(cotD.filter((x) => !cotD.includes(x - 1)).length, "hai đai").toBe(2);
    expect(longT.length, "lòng loa").toBeGreaterThanOrEqual(10);
    const sangT = sungT.filter((q) => q[2] === dai("MAIN")[0]).length;
    expect(sangT, "mảng sáng của sừng").toBeGreaterThanOrEqual(2);
    expect(sungT.length - sangT, "mảng tối của sừng").toBeGreaterThanOrEqual(18);
    // 175: vành trăng mở một bên, hai mũi vượt sang bên mở, ngọc trắng ở cổ, cán mảnh
    const tr = o0("175");
    const [vanhT, ngocT, canT] = [cua(tr, "MAIN"), cua(tr, "WHITE"), cua(tr, "SUB")];
    const xG = Math.round((min(vanhT, 0) + max(vanhT, 0)) / 2);
    const giuaT = vanhT.filter((q) => q[0] === xG);
    const beM = -Math.sign(tb(giuaT, 1));
    expect(vanhT.length, "vành trăng").toBeGreaterThanOrEqual(36);
    expect(
      giuaT.every((q) => (q[1] + 0.5) * beM < 0),
      "lòng trăng trống",
    ).toBe(true);
    for (const h of [-1, 1]) {
      const m = vanhT.filter((q) => (q[0] - xG) * h > 1);
      expect(
        Math.max(...m.map((q) => (q[1] + 0.5) * beM)),
        `mũi trăng ${h}`,
      ).toBeGreaterThanOrEqual(1.5);
    }
    expect(giuaT.length, "bụng trăng dày").toBeGreaterThanOrEqual(3);
    expect(ngocT.length, "ngọc cổ trượng").toBeGreaterThanOrEqual(4);
    expect(
      max(ngocT, 0) <= min(vanhT, 0) + 1 && min(ngocT, 0) > tb(canT, 0),
      "ngọc giữa cán và trăng",
    ).toBe(true);
    expect(rong(canT), "cán trượng mảnh").toBeLessThanOrEqual(2);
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
        for (const m of MA_KIEM_LO_42)
          if (
            mang(
              composeFrame(S, { ...LOOKS.nam, kiem: m, kiemMau: KIEM_LO_42_MAU[m] }, d, a, f, P),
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
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "lo-42-"));
  try {
    writeLo42(path.join(dir, "lop"));
    for (const S of SZ) {
      const [a, b] = [path.join(dir, "lop", S.id), repo(`docs/art/ngoai-hinh/lo-42/${S.id}`)];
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
    writeLo42TuLam(dir);
    const doc = (d: string) => JSON.parse(fs.readFileSync(path.join(d, "manifest.json"), "utf-8"));
    const [moi, cu] = [doc(dir), doc(repo("docs/art/tu-lam"))];
    const the = theLo42() as any[];
    expect(the.map((t) => t.ma)).toEqual([
      ...MA_TOC_LO_42.map((m: number) => `TOC-${m}`),
      ...MA_MAT_LO_42.map((m: number) => `MAT-${m}`),
      ...MA_PHU_KIEN_42.map((m) => `PK-${m}`),
      ...MA_KIEM_LO_42.map((m: string) => `VK-${m.padStart(2, "0")}`),
    ]);
    for (const t of the) {
      expect(cu.ma[t.ma]).toEqual(moi.ma[t.ma]);
      expect(t.chu_thich.length, t.ma).toBeLessThanOrEqual(200);
      expect(t.chu_thich).not.toContain("undefined");
      expect(
        fs
          .readFileSync(repo(`docs/art/tu-lam/${t.ma}/T.png`))
          .equals(fs.readFileSync(path.join(dir, t.ma, "T.png"))),
        `${t.ma} lệch: chạy node client/scripts/avatar/the-lo-42.mjs`,
      ).toBe(true);
    }
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
}, 60000);
