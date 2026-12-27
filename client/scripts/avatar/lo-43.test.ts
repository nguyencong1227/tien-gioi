// Lô ngoại hình bốn mươi ba (QUYET_DINH_M3 mục 100.4, #2830): kiểu tóc 189-192, mặt 187-190, phụ kiện 171-174, ngoại hình vũ khí 176-179.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { COSMETICS } from "../../../shared/src/cosmetics";
import { composeFrame, frameLayers, LOOKS } from "./compose.mjs";
import { MA_MAT_MOI, MA_TOC_MOI } from "./dau-moi.mjs";
import { MA_MAT_MOI_2, MA_TOC_MOI_2 } from "./dau-moi-2.mjs";
import { DRAWN_DIRS, GENDERS, SHEET_ANIMS, writeLo43 } from "./gen-avatar.mjs";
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
import * as LO43 from "./lo-43.mjs";
import { MA_KIEM_LO_9, MA_MAT_LO_9, MA_PHU_KIEN_9, MA_TOC_LO_9 } from "./lo-9.mjs";
import { MA_MAT, matTile } from "./mat.mjs";
import { MA_PHU_KIEN_2, phuKienLayer2 } from "./phu-kien-2.mjs";
import { MA_PHU_KIEN_3 } from "./phu-kien-3.mjs";
import { SIZES, skeleton } from "./rig.mjs";
import { MA_SHOP } from "./shop.mjs";
import { theLo43, writeLo43TuLam } from "./the-lo-43.mjs";
import { MA_TOC, tocLay, tocSau, tocTruoc } from "./toc.mjs";

const { KIEM_LO_43, KIEM_LO_43_MAU, MA_KIEM_LO_43, MA_MAT_LO_43, MA_PHU_KIEN_43, MA_TOC_LO_43, PHU_KIEN_43, PHU_KIEN_43_MAU, TOC_LO_43 } = LO43 as any; // prettier-ignore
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
  expect(MA_TOC_LO_43).toEqual([189, 190, 191, 192]);
  expect(MA_KIEM_LO_43).toEqual(["176", "177", "178", "179"]);
  expect(Object.keys(KIEM_LO_43_MAU)).toEqual(MA_KIEM_LO_43);
  expect(MA_MAT_LO_43).toEqual([187, 188, 189, 190]);
  expect(MA_PHU_KIEN_43).toEqual(["171", "172", "173", "174"]);
  expect(Object.keys(PHU_KIEN_43_MAU)).toEqual(MA_PHU_KIEN_43);
  for (const [o, ds] of [
    ["hair", MA_TOC_LO_43],
    ["weaponSkin", MA_KIEM_LO_43.map(Number)],
    ["face", MA_MAT_LO_43],
    ["accessory", MA_PHU_KIEN_43.map(Number)],
  ] as const)
    for (const c of COSMETICS.filter((k) => k.slot === o)) expect(ds).not.toContain(c.code);
  for (const g of ["nam", "nu"])
    expect(Object.values(TOC_LO_43).filter((d: any) => d.cho === g)).toHaveLength(2);
  const id = [...Object.values(KIEM_LO_43), ...Object.values(PHU_KIEN_43)].map((d: any) => d.id);
  expect(new Set([...id, ...COSMETICS.map((c) => c.id)]).size).toBe(id.length + COSMETICS.length);
});

describe("kiểu tóc 189-192", () => {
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
      for (const m of MA_TOC_LO_43)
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
        for (const m of MA_TOC_LO_43) {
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
    for (const m of MA_TOC_LO_43) {
      const mon = (p: Diem[]) => rong(cua(p, "GOLD", "WHITE", "SUB").filter((q) => q[1] < -S.headR * 0.9)); // prettier-ignore
      const thang = mon(truoc(S, m));
      expect(mon(truoc(S, m, "down_right")), `${m} trước`).toBeGreaterThan(thang * 0.5);
      expect(mon(dau(S, tocLay(S, "up_right", 0, m))), `${m} sau`).toBeGreaterThan(thang * 0.5);
    }
  });

  it.each(CO)("%s: góc chéo: bảo toàn khối xe buýt, hươu cao cổ, khủng long, lật đật", (_i, S) => {
    const rongC = (p: Diem[]) => Math.max(...hang(p, 0)) - Math.min(...hang(p, 0));
    for (const lay of [
      (m: number, d: boolean) => truoc(S, m, d ? "down_right" : "down"),
      (m: number, d: boolean) => dau(S, tocLay(S, d ? "up_right" : "up", 0, m)),
    ]) {
      const mon = (m: number, d: boolean) => cua(lay(m, d), "GOLD", "WHITE", "SUB");
      for (const m of MA_TOC_LO_43) {
        const [cheo, thang] = [mon(m, true), mon(m, false)];
        expect(rongC(cheo), `${m}: không phình`).toBeLessThanOrEqual(rongC(thang));
        expect(cheo.length, `${m}: đủ khối`).toBeGreaterThan(thang.length * 0.85);
      }
    }
  });
  it.each(CO)("%s: góc chéo và nhìn ngang: khủng long quay mặt theo hướng đi", (_i, S) => {
    for (const d of ["down_right", "right"]) {
      const p = truoc(S, 191, d);
      expect(tb(cua(p, "LIP"), 0) - tb(cua(p, "GOLD"), 0), d).toBeGreaterThan(5);
      // M báo ở #3290: nhìn chéo mắt chỉ còn một vạch tối, mất lòng trắng
      const trang = cua(p, "WHITE").filter(
        (q) => q[1] < Math.min(...cua(p, "LIP").map((v) => v[1])) - 1,
      );
      expect(trang.length, `${d}: lòng trắng mắt`).toBeGreaterThanOrEqual(2);
      expect(cua(p, "GRIP").length, `${d}: con ngươi`).toBeGreaterThanOrEqual(2);
    }
    // nhìn chéo sau: chót mõm vẫn thò ra ở phía đi
    const da = cua(dau(S, tocLay(S, "up_right", 0, 191)), "SUB");
    const [a, b] = [Math.max(...hang(da, 0)), Math.min(...hang(da, 0))];
    const y = da.filter((q) => q[0] === a).map((q) => q[1]);
    expect(Math.max(...y) - Math.min(...da.map((q) => q[1])), "mõm ở nửa trên").toBeLessThan(6);
    expect(a - b).toBeGreaterThan(8);
  });

  // M báo ở #3283: TOC-184 (lô trước) từng có một chấm sẫm lơ lửng
  it.each(CO)("%s: góc chéo và nhìn thẳng: tóc liền một khối, không chấm rời", (_i, S) => {
    for (const m of MA_TOC_LO_43) {
      for (const d of ["down", "down_right", "right"])
        expect(cum(truoc(S, m, d)), `${m} ${d}`).toBe(1);
      for (const d of ["up_right", "up"])
        expect(cum(dau(S, tocLay(S, d, 0, m))), `${m} ${d}`).toBe(1);
    }
  });

  it.each(CO)("%s: không kiểu nào che mắt của mặt nào", (_i, S) => {
    for (const d of ["down", "right"])
      for (const t of MA_TOC_LO_43) {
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
      // 189: xe buýt vuông: trước có bảng tuyến vàng, kính trắng khung sẫm, hai đèn vàng, gương chìa hai bên; sau có hai đèn đỏ, biển vàng
      const xb = lay(189);
      const [thanX, kinhX, vangX, samX, doX] = [
        cua(xb, "SUB"),
        cua(xb, "WHITE"),
        cua(xb, "GOLD"),
        cua(xb, "GRIP"),
        cua(xb, "LIP"),
      ];
      const can_ = kinhX.filter((q) => q[1] === day(kinhX));
      const kinh = kinhX.filter((q) => q[1] < day(kinhX) - 1);
      expect(thanX.length, "thân xe").toBeGreaterThanOrEqual(58);
      expect(kinh.length, "kính xe").toBeGreaterThanOrEqual(18);
      expect([cum(kinh), hang(kinh).length], "kính liền một ô").toEqual([1, truocMat ? 3 : 2]);
      for (const y of hang(kinh))
        expect(
          [-1, 1].every((h) =>
            samX.some((q) => q[1] === y && kinh.every((v) => v[1] !== y || (q[0] - v[0]) * h > 0)),
          ),
          `khung kính hàng ${y}`,
        ).toBe(true);
      for (const y of [cao(kinh) - 1, day(kinh) + 1])
        expect(
          samX.filter((q) => q[1] === y).length,
          `khung kính ngang hàng ${y}`,
        ).toBeGreaterThanOrEqual(11);
      expect(beY(can_, day(kinhX)), "cản trước").toBeGreaterThanOrEqual(13);
      const denY = hang(vangX).filter((y) => y > day(kinh));
      if (truocMat) {
        const bang = vangX.filter((q) => q[1] < cao(kinh));
        expect([hang(bang).length, doan(bang, cao(bang))], "bảng tuyến").toEqual([1, 1]);
        expect(bang.length, "bảng tuyến dài").toBeGreaterThanOrEqual(5);
        expect(
          denY.map((y) => doan(vangX, y)),
          "hai đèn trước",
        ).toEqual([2, 2]);
        expect(
          beY(samX, cao(kinh)) - beY(thanX, cao(kinh)),
          "gương chìa ra",
        ).toBeGreaterThanOrEqual(2);
        expect(
          samX.some(
            (q) =>
              kinh.some((v) => v[1] === q[1] && v[0] < q[0]) &&
              kinh.some((v) => v[1] === q[1] && v[0] > q[0]),
          ),
          "cần gạt",
        ).toBe(true);
        expect(doX, "đầu xe không đèn đỏ").toEqual([]);
      } else {
        expect(
          hang(doX).map((y) => doan(doX, y)),
          "hai đèn đỏ",
        ).toEqual([2, 2]);
        expect(
          denY.map((y) => doan(vangX, y)),
          "biển số",
        ).toEqual([1]);
        expect(cao(vangX), "biển dưới đèn").toBeGreaterThan(day(doX));
      }
      // 190: đầu vàng đốm màu phụ, hai sừng chót sẫm; trước có hai mắt và mõm trắng, sau chỉ có đốm
      const hc = lay(190);
      const [vangH, domH, momH, samH] = [
        cua(hc, "GOLD"),
        cua(hc, "SUB"),
        cua(hc, "WHITE"),
        cua(hc, "GRIP"),
      ];
      expect(vangH.length, "đầu hươu").toBeGreaterThanOrEqual(truocMat ? 58 : 84);
      expect(domH.length, "đốm hươu").toBeGreaterThanOrEqual(truocMat ? 16 : 31);
      expect(doan(samH, cao(samH)), "hai chót sừng").toBe(2);
      expect(cao(samH), "chót sừng trên cùng").toBeLessThan(cao(vangH));
      expect(doan(vangH, cao(vangH) + 1), "hai sừng rời").toBe(2);
      if (truocMat) {
        expect(cum(domH), "đốm rời").toBeGreaterThanOrEqual(3);
        const matH = samH.filter((q) => q[1] > cao(vangH) + 2 && q[1] < cao(momH));
        expect(doan(matH, cao(matH)), "hai mắt hươu").toBe(2);
        expect(momH.length, "mõm hươu").toBeGreaterThanOrEqual(31);
        expect(
          samH.filter(
            (q) =>
              momH.some((v) => v[1] === q[1] && v[0] < q[0]) &&
              momH.some((v) => v[1] === q[1] && v[0] > q[0]),
          ).length,
          "hai lỗ mũi",
        ).toBe(2);
      } else {
        expect([...momH, ...samH.filter((q) => q[1] > cao(vangH) + 1)], "gáy không mặt").toEqual(
          [],
        );
        expect(cum(domH), "đốm gáy").toBeGreaterThanOrEqual(8);
      }
      // 191: đầu màu phụ nhìn nghiêng, gai vàng ở phía gáy, răng trắng trên miệng đỏ, một mắt; sau có hàng gai giữa gáy
      const kl = lay(191);
      const [daK, gaiK, trK, doK, matK] = [
        cua(kl, "SUB"),
        cua(kl, "GOLD"),
        cua(kl, "WHITE"),
        cua(kl, "LIP"),
        cua(kl, "GRIP"),
      ];
      expect(daK.length, "đầu khủng long").toBeGreaterThanOrEqual(101);
      expect(gaiK.length, "gai").toBeGreaterThanOrEqual(truocMat ? 14 : 27);
      if (truocMat) {
        expect((tb(gaiK, 0) - tb(daK, 0)) * ho, "gai phía gáy").toBeGreaterThanOrEqual(6.9);
        expect(doK.length, "miệng đỏ").toBeGreaterThanOrEqual(10);
        expect((tb(daK, 0) - tb(doK, 0)) * ho, "miệng phía trước").toBeGreaterThanOrEqual(4.1);
        const rang = trK.filter((q) => q[1] === cao(doK));
        expect(rang.length, "răng").toBeGreaterThanOrEqual(4);
        expect(doan(rang, cao(doK)), "răng rời").toBe(rang.length);
        expect(
          [matK.length, cum(matK), trK.length - rang.length],
          "một mắt to có đốm sáng",
        ).toEqual([3, 1, 3]);
        expect(day(matK), "mắt trên miệng").toBeLessThan(cao(doK) - 1);
      } else {
        expect([...trK, ...doK, ...matK], "gáy trơn").toEqual([]);
        for (const y of hang(gaiK)) expect(doan(gaiK, y), `gai gáy hàng ${y}`).toBe(1);
        expect(
          new Set(hang(gaiK).map((y) => gaiK.filter((q) => q[1] === y).length)).size,
          "gai so le",
        ).toBeGreaterThanOrEqual(2);
      }
      // 192: búp bê hai bầu trong khăn màu phụ, đế vàng; trước có mặt trắng, má đỏ, bông hoa đỏ nhuỵ vàng ở bụng, sau có khăn chấm vàng
      const ld = lay(192);
      const [khanL, trL, vangL, samL, doL] = [
        cua(ld, "SUB"),
        cua(ld, "WHITE"),
        cua(ld, "GOLD"),
        cua(ld, "GRIP"),
        cua(ld, "LIP"),
      ];
      expect(khanL.length, "khăn").toBeGreaterThanOrEqual(61);
      expect(beY(vangL, day(vangL)), "đế vàng").toBeGreaterThanOrEqual(13);
      expect(day(vangL), "đế ở dưới").toBeGreaterThan(day(khanL));
      if (truocMat) {
        expect(samL.length, "hai mắt búp bê").toBe(2);
        expect(cum(samL), "mắt búp bê rời").toBe(2);
        const matL = trL.filter((q) => q[1] <= cao(samL) + 2);
        expect(matL.length, "mặt búp bê").toBeGreaterThanOrEqual(24);
        const maL = doL.filter((q) => q[1] <= cao(samL) + 2);
        expect([maL.length, cum(maL)], "hai má").toEqual([2, 2]);
        const hoaL = doL.filter((q) => q[1] > cao(samL) + 2);
        expect([hoaL.length, hang(hoaL).length], "bông hoa bốn cánh").toEqual([4, 3]);
        const nh = [giuaX(hoaL), cao(hoaL) + 1];
        expect(
          vangL.some((q) => q[0] === nh[0] && q[1] === nh[1]),
          "nhuỵ vàng",
        ).toBe(true);
      } else {
        expect([...trL, ...samL, ...doL], "lưng búp bê không mặt").toEqual([]);
        expect(
          cum(vangL.filter((q) => q[1] < cao(vangL) + 3)),
          "khăn chấm vàng",
        ).toBeGreaterThanOrEqual(5);
        expect(
          hang(vangL).filter(
            (y) => beY(vangL, y) === vangL.filter((q) => q[1] === y).length && beY(vangL, y) > 6,
          ).length,
          "đai và đế",
        ).toBe(2);
      }
    }
  });
});

describe("khuôn mặt 187-190", () => {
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
        for (const m of MA_MAT_LO_43) {
          expect(cua(mat(S, m, d), "EYE").length + cua(mat(S, m, d), "GRIP", "GOLD", "LIP").length, `${m} ${d}`).toBeGreaterThan(0); // prettier-ignore
          expect(cua(mat(S, m, d, 1), "EYE"), `${m} ${d}`).toEqual([]);
          for (const q of [...mat(S, m, d), ...mat(S, m, d, 1)]) expect(ok.has(q[2])).toBe(true);
          expect(
            [...co(m)].filter((k) => !goc.has(k)),
            `mặt ${m} ${d}`,
          ).toEqual([]);
        }
      }
      for (const m of MA_MAT_LO_43) expect(mat(S, m, "up")).toEqual([]);
    },
  );

  it.each(CO)("%s: nét riêng: rạp xiếc / chữ V / gấu túi / mặt cười", (_i, S) => {
    const max = (p: Diem[], i: 0 | 1) => Math.max(...p.map((q) => q[i]));
    const min = (p: Diem[], i: 0 | 1) => Math.min(...p.map((q) => q[i]));
    const beX = (p: Diem[], x: number) => { const v = p.filter((q) => q[0] === x).map((q) => q[1]); return Math.max(...v) - Math.min(...v) + 1; }; // prettier-ignore
    const thuong = mat(S, 1);
    // bốn mặt nạ kín chừa đúng tròng mắt ở mọi hướng
    for (const m of MA_MAT_LO_43)
      for (const d of ["down", "right", "down_right"])
        expect(cua(mat(S, m, d), "EYE"), `${m} ${d}: tròng mắt`).toEqual(cua(mat(S, 1, d), "EYE"));
    const mucM = cua(thuong, "EYE");
    const doiXung = (p: Diem[], ten: string) => {
      for (const q of p) expect(p.some((v) => v[0] === -1 - q[0] && v[1] === q[1]), `${ten} cân (${q[0]},${q[1]})`).toBe(true); // prettier-ignore
    };
    // 187: sọc dọc hai cột đỏ trắng xen nhau đối xứng, diềm vàng trên trán có răng cưa
    const trong_ = cua(thuong, "WHITE").map((q) => `${q[0]},${q[1]}`);
    const trangN = (p: Diem[]) =>
      cua(p, "WHITE").filter((q) => !trong_.includes(`${q[0]},${q[1]}`)); // bỏ tròng trắng
    const rx = mat(S, 187);
    const [doR, trR, vaR] = [cua(rx, "LIP"), trangN(rx), cua(rx, "GOLD")];
    const soc = (q: Diem) => Math.floor((Math.abs(q[0] + 0.5) + 0.5) / 2) % 2;
    expect(doR.length, "sọc đỏ").toBeGreaterThanOrEqual(34);
    expect(trR.length, "sọc trắng").toBeGreaterThanOrEqual(28);
    expect(
      [doR.every((q) => soc(q) === 0), trR.every((q) => soc(q) === 1)],
      "sọc xen nhau",
    ).toEqual([true, true]);
    expect(vaR.length, "diềm vàng").toBeGreaterThanOrEqual(26);
    expect(max(vaR, 1), "diềm trên mắt").toBeLessThan(min(mucM, 1));
    expect(doan(vaR, max(vaR, 1)), "răng cưa").toBe(4);
    for (const p of [doR, trR, vaR]) doiXung(p, "rạp xiếc");
    // 188: vạch chữ V vàng hai sắc dày hai hàng, cách nhau hai hàng đỏ, mũi chúc xuống giữa mặt
    const cv = mat(S, 188);
    const [vaC, doC] = [cua(cv, "GOLD"), cua(cv, "LIP")];
    const bac = (q: Diem) => (q[1] + Math.floor(Math.abs(q[0] + 0.5)) + 40) % 4;
    expect(vaC.length, "vạch V").toBeGreaterThanOrEqual(48);
    expect(doC.length, "nền đỏ").toBeGreaterThanOrEqual(40);
    expect([vaC.every((q) => bac(q) < 2), doC.every((q) => bac(q) > 1)], "vạch xếp chồng").toEqual([
      true,
      true,
    ]);
    for (const k of [0, 1])
      expect(
        vaC.filter((q) => q[2] === dai("GOLD")[k]).length,
        `vạch sắc ${k}`,
      ).toBeGreaterThanOrEqual(22);
    for (const p of [vaC, doC]) doiXung(p, "chữ V");
    // 189: lông thép, mũi sẫm to dựng giữa mặt, cằm trắng dưới mũi
    const gt = mat(S, 189);
    const [xamT, muiT, camT] = [cua(gt, "STEEL"), cua(gt, "GRIP"), trangN(gt)];
    expect(xamT.length, "lông xám").toBeGreaterThanOrEqual(70);
    for (const k of [1, 2])
      expect(
        xamT.filter((q) => q[2] === dai("STEEL")[k]).length,
        `lông sắc ${k}`,
      ).toBeGreaterThanOrEqual(34);
    expect([cum(muiT), beX(muiT, -1), beX(muiT, 1)], "mũi dựng").toEqual([1, 4, 4 - 1]);
    expect([min(muiT, 0), max(muiT, 0)], "mũi rộng").toEqual([-2, 1]);
    expect(camT.length, "cằm trắng").toBeGreaterThanOrEqual(4);
    expect(min(camT, 1), "cằm dưới mũi").toBe(max(muiT, 1) + 1);
    for (const p of [xamT, muiT, camT]) doiXung(p, "gấu túi");
    // 190: nền vàng, hai má đỏ, miệng cười sẫm cong lên hai khoé
    const cw = mat(S, 190);
    const [vaW, maW, cuoiW] = [cua(cw, "GOLD"), cua(cw, "LIP"), cua(cw, "GRIP")];
    expect(vaW.length, "nền vàng").toBeGreaterThanOrEqual(74);
    expect(
      [hang(cuoiW).length, doan(cuoiW, min(cuoiW, 1)), doan(cuoiW, max(cuoiW, 1))],
      "miệng cong lên",
    ).toEqual([2, 2, 1]);
    expect(cuoiW.filter((q) => q[1] === max(cuoiW, 1)).length, "miệng rộng").toBe(6);
    expect(cum(cuoiW), "miệng liền").toBe(1);
    expect([hang(maW).length, doan(maW, min(maW, 1))], "hai má").toEqual([1, 2]);
    expect(maW.length, "má").toBeGreaterThanOrEqual(4);
    expect(max(maW, 1), "má ngay trên khoé miệng").toBe(min(cuoiW, 1) - 1);
    expect(
      min(
        cuoiW.filter((q) => q[1] === min(cuoiW, 1)),
        0,
      ),
      "khoé nối miệng",
    ).toBe(-4);
    for (const p of [vaW, maW, cuoiW]) doiXung(p, "mặt cười");
  });
});

describe("phụ kiện 171-174", () => {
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
              const moi = MA_PHU_KIEN_43.map((m: string) => ve(S, m, g, d, a, f)) as Diem[][];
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
              ].map((m) => ve(S, m, g, d, a, f)); // prettier-ignore
              const het = [...cu, ...moi].map((p) => JSON.stringify(p));
              expect(new Set(het).size).toBe(f ? 4 : 168);
              moi.forEach((p, i) => {
                const nhan = `${MA_PHU_KIEN_43[i]} ${g} ${d} ${a} ${f}`;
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

  it.each(CO)("%s: chéo sau: hải âu không che bàn tay giơ lên khi bổ", (_i, S) => {
    for (const g of GENDERS)
      for (const m of ["174"]) {
        // mọi khung động tác: hải âu ở nguyên bên trái, đổi bên giữa đòn thì che bàn tay đang giơ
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

  it.each(CO)("%s: nét riêng: cầy đất / kỳ giông / lạc đà không bướu / hải âu", (_i, S) => {
    const thap = (p: Diem[]) => Math.max(...p.map((q) => q[1]));
    for (const g of GENDERS)
      for (const d of DRAWN_DIRS) {
        const nhan = `${g} ${d}`;
        const J = skeleton(S, g, d, "idle", 0) as any;
        const nhip = (m: string) => [0, 1, 2, 3, 4, 5].map((f) => ve(S, m, g, d, "walk", f));
        for (const m of MA_PHU_KIEN_43)
          expect(new Set(nhip(m).map((p) => JSON.stringify(p))).size, `${m} ${nhan}: động theo nhịp`).toBeGreaterThan(1); // prettier-ignore
        const cao = (p: Diem[]) => Math.min(...p.map((q) => q[1]));
        const xaNg = (p: Diem[]) => Math.abs(tb(p, 0) - J.hipC.x);
        const daiNhip = (m: string, f: (p: Diem[]) => number) => {
          const v = nhip(m).map(f);
          return Math.max(...v) - Math.min(...v);
        };
        // ba con vật sát đất, đầu quay ra ngoài hoặc theo chiều đi
        for (const m of ["171", "172", "173"])
          expect(thap(ve(S, m, g, d)), `${m} ${nhan}`).toBeGreaterThanOrEqual(S.ground - 2);
        const huong = (truoc_: Diem[], sau_: Diem[], ten: string) => {
          if (d !== "right")
            expect(xaNg(truoc_), `${nhan}: ${ten} quay ra`).toBeGreaterThan(xaNg(sau_));
          else expect(tb(truoc_, 0), `${nhan}: ${ten} theo chiều đi`).toBeGreaterThan(tb(sau_, 0));
        };
        const kep = (p: Diem[], q: Diem) =>
          [-1, 1].every((h) => p.some((v) => v[1] === q[1] && (v[0] - q[0]) * h > 0));
        // 171: thân đứng thẳng màu chính, quầng mắt sẫm trong đầu, bụng trắng phía trước, chót đuôi màu phụ phía sau
        const cd = ve(S, "171", g, d);
        const [longD, bungD, duoiD] = [cua(cd, "MAIN"), cua(cd, "WHITE"), cua(cd, "SUB")];
        expect(longD.length, `${nhan}: lông cầy`).toBeGreaterThanOrEqual(28);
        expect(thap(cd) - cao(longD), `${nhan}: đứng thẳng`).toBeGreaterThanOrEqual(8);
        expect(bungD.length, `${nhan}: bụng cầy`).toBeGreaterThanOrEqual(11);
        expect(
          cua(cd, "GRIP").filter((q) => q[1] === cao(longD) + 1 && kep(longD, q)).length,
          `${nhan}: quầng mắt cầy`,
        ).toBe(2);
        expect(duoiD.length, `${nhan}: chót đuôi cầy`).toBeGreaterThanOrEqual(2);
        huong(bungD, longD, "bụng cầy");
        huong(longD, duoiD, "đuôi cầy");
        // 172: mình dài thấp, ba mang tua màu phụ sẫm dựng trên gáy, bụng sáng, một mắt ở phía đầu
        const kg = ve(S, "172", g, d);
        const [minhK, phuK] = [cua(kg, "MAIN"), cua(kg, "SUB")];
        const mangK = phuK.filter((q) => q[2] === dai("SUB")[2]);
        expect(minhK.length, `${nhan}: mình kỳ giông`).toBeGreaterThanOrEqual(34);
        expect(
          hang(minhK, 0).length - hang(minhK).length,
          `${nhan}: mình dài`,
        ).toBeGreaterThanOrEqual(6);
        expect(mangK.length, `${nhan}: mang tua`).toBeGreaterThanOrEqual(17);
        expect(doan(mangK, cao(mangK)), `${nhan}: ba tua`).toBe(3);
        expect(cao(minhK) - cao(mangK), `${nhan}: mang dựng`).toBeGreaterThanOrEqual(3);
        expect(phuK.length - mangK.length, `${nhan}: bụng kỳ giông`).toBeGreaterThanOrEqual(6);
        const matK = cua(kg, "GRIP").filter(
          (q) =>
            q[1] === cao(minhK) + 1 &&
            [-1, 1].every((i) => minhK.some((v) => v[1] === q[1] && v[0] === q[0] + i)),
        );
        expect(matK.length, `${nhan}: mắt kỳ giông`).toBe(1);
        huong(matK, minhK, "mắt kỳ giông");
        huong(mangK, minhK, "mang kỳ giông");
        // 173: lông màu chính lấm tấm trắng, cổ vươn cao, hai tai, mặt màu phụ ở phía trước
        const dd = ve(S, "173", g, d);
        const [longA, phuA, xoanA] = [cua(dd, "MAIN"), cua(dd, "SUB"), cua(dd, "WHITE")];
        const matA = phuA.filter((q) => q[1] < tb(longA, 1));
        expect(longA.length, `${nhan}: lông lạc đà`).toBeGreaterThanOrEqual(41);
        expect(xoanA.length, `${nhan}: lông xoăn`).toBeGreaterThanOrEqual(5);
        expect(cum(xoanA), `${nhan}: lông xoăn rải`).toBeGreaterThanOrEqual(5);
        expect(matA.length, `${nhan}: mặt lạc đà`).toBeGreaterThanOrEqual(5);
        expect(phuA.length - matA.length, `${nhan}: chân lạc đà`).toBeGreaterThanOrEqual(2);
        expect(tb(xoanA, 1) - tb(matA, 1), `${nhan}: cổ vươn cao`).toBeGreaterThanOrEqual(3);
        expect(doan(cua(dd, "GRIP"), cao(dd)), `${nhan}: hai tai lạc đà`).toBe(2);
        huong(matA, longA, "mặt lạc đà");
        // 174: mình trắng, cánh màu chính lúc dựng lúc rủ, mỏ vàng ở phía ngoài, chân màu phụ dưới bụng, một mắt
        const mat1 = (p: Diem[]) =>
          cua(p, "GRIP").filter((q) =>
            [-1, 1].every((i) => cua(p, "WHITE").some((v) => v[1] === q[1] && v[0] === q[0] + i)),
          );
        for (const cr of [ve(S, "174", g, d), ...nhip("174")]) {
          const [minhF, canhF, moF, chanF] = [
            cua(cr, "WHITE"),
            cua(cr, "MAIN"),
            cua(cr, "GOLD"),
            cua(cr, "SUB"),
          ];
          expect(minhF.length, `${nhan}: mình hải âu`).toBeGreaterThanOrEqual(14);
          expect(canhF.length, `${nhan}: cánh hải âu`).toBeGreaterThanOrEqual(12);
          expect(moF.length, `${nhan}: mỏ`).toBe(3);
          expect(chanF.length, `${nhan}: chân hải âu`).toBe(2);
          expect(cao(chanF), `${nhan}: chân dưới bụng`).toBeGreaterThan(tb(minhF, 1));
          expect(mat1(cr).length, `${nhan}: mắt hải âu`).toBe(1);
          expect(
            (tb(moF, 0) - tb(minhF, 0)) * (d === "right" ? -1 : 1),
            `${nhan}: mỏ phía ngoài`,
          ).toBeGreaterThanOrEqual(4.1);
        }
        expect(
          daiNhip("174", (p) => tb(cua(p, "MAIN"), 1) - tb(cua(p, "GOLD"), 1)),
          `${nhan}: vỗ cánh`,
        ).toBeGreaterThanOrEqual(2.6);
        // đầu quay ra ngoài và không bị đầu hay tóc che trên ảnh GHÉP
        for (const h of [d, "down_right", "up_right"])
          for (const f of [0, 3]) {
            const L = { ...(LOOKS as any)[g], toc: 12, kiem: null };
            const [co, khong] = [{ phuKien: "174" }, {}].map((p) => composeFrame(S, { ...L, ...p }, h, "walk", f)) as [any, any]; // prettier-ignore
            const lop = ve(S, "174", g, h, "walk", f);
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
                `${nhan} ${h}: thấy đầu hải âu`,
              ).toBe(true);
            }
          }
        expect(thap(ve(S, "174", g, d)), nhan).toBeLessThan(J.hipC.y);
      }
  });
});

describe("ngoại hình vũ khí 176-179", () => {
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
      ];
      expect(new Set(het.map((m) => JSON.stringify(o(S, m)))).size).toBe(het.length);
      for (const m of MA_KIEM_LO_43) {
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

  it.each(CO)("%s: nét riêng: con lăn sơn / biển cấm / dương xỉ / sô-cô-la", (_i, S) => {
    const max = (p: Diem[], i: 0 | 1) => Math.max(...p.map((q) => q[i]));
    const min = (p: Diem[], i: 0 | 1) => Math.min(...p.map((q) => q[i]));
    const rong = (p: Diem[]) => max(p, 1) - min(p, 1) + 1;
    const o0 = (m: string) => o(S, m).filter((q) => q[0] > 0);
    // 176: trục lăn nằm ngang ở chót, hai nắp trắng, càng thép gập về một bên, tay cầm màu phụ
    const cl = o0("176");
    const [lanL, napL, cangL, camL] = [
      cua(cl, "MAIN"),
      cua(cl, "WHITE"),
      cua(cl, "STEEL"),
      cua(cl, "SUB"),
    ];
    expect(rong(lanL) - hang(lanL, 0).length, "trục nằm ngang").toBeGreaterThanOrEqual(4);
    expect(cum(napL), "hai nắp").toBe(2);
    expect(min(napL, 1) < min(lanL, 1) && max(napL, 1) > max(lanL, 1), "nắp ở hai đầu").toBe(true);
    expect(cangL.length, "càng").toBeGreaterThanOrEqual(13);
    expect(Math.abs(max(cangL, 1) + min(cangL, 1) + 1), "càng gập một bên").toBeGreaterThanOrEqual(
      5,
    );
    expect(max(cangL, 1), "càng ôm ngoài nắp").toBeGreaterThan(max(napL, 1));
    expect(min(cangL, 0), "càng nối tay cầm").toBeLessThan(min(lanL, 0) - 2);
    expect(camL.length, "tay cầm").toBeGreaterThanOrEqual(8);
    expect(rong(camL), "tay cầm gọn").toBeLessThanOrEqual(4);
    // 177: đĩa tròn đỏ viền trắng, vạch trắng ngang giữa đĩa không chạm viền, cột mảnh
    const bc = o0("177");
    const [diaB, trB, cotB] = [cua(bc, "MAIN"), cua(bc, "WHITE"), cua(bc, "SUB")];
    const caB = [...diaB, ...trB];
    expect(diaB.length, "mặt biển").toBeGreaterThanOrEqual(24);
    expect(Math.abs(rong(caB) - hang(caB, 0).length), "biển tròn").toBeLessThanOrEqual(1);
    const vachB = trB.filter((q) =>
      [-1, 1].every(
        (h) =>
          diaB.some((v) => v[1] === q[1] && (v[0] - q[0]) * h > 0) &&
          diaB.some((v) => v[0] === q[0] && (v[1] - q[1]) * h > 0),
      ),
    );
    expect(rong(vachB) - hang(vachB, 0).length, "vạch ngang").toBeGreaterThanOrEqual(2);
    expect(rong(diaB) - rong(vachB), "vạch không chạm viền").toBeGreaterThanOrEqual(2);
    expect(trB.length - vachB.length, "viền trắng").toBeGreaterThanOrEqual(40);
    expect(min(trB, 1) < min(diaB, 1) && max(trB, 0) > max(diaB, 0), "viền ngoài mặt").toBe(true);
    expect(rong(cotB), "cột mảnh").toBeLessThanOrEqual(2);
    expect(cotB.length, "cột biển").toBeGreaterThanOrEqual(4);
    // 178: cuống mảnh, một phiến lá liền mép răng cưa, gân sẫm cách quãng, nhọn dần về chót, hai bên cân nhau
    const dx = o0("178");
    const [laD, cuongD] = [cua(dx, "MAIN"), cua(dx, "SUB")];
    expect(laD.length, "lá").toBeGreaterThanOrEqual(36);
    expect([cum(laD), cum([...laD, ...cuongD])], "hai nửa lá và chót liền vào cuống").toEqual([
      1, 1,
    ]);
    expect(rong(cuongD), "cuống mảnh").toBeLessThanOrEqual(2);
    expect(hang(cuongD, 0).length, "cuống dài").toBeGreaterThanOrEqual(10);
    expect(laD.filter((q) => q[2] === dai("MAIN")[2]).length, "gân sẫm").toBeGreaterThanOrEqual(4);
    const beD = hang(laD, 0)
      .sort((a, b) => a - b)
      .map((x) => laD.filter((q) => q[0] === x).length);
    expect(
      beD.filter((v, i) => i > 0 && i < beD.length - 1 && v < beD[i - 1] && v < beD[i + 1]).length,
      "mép răng cưa",
    ).toBeGreaterThanOrEqual(1);
    // M báo ở #3290: chót lá chỉ còn viền sẫm, thành vạch ngang như nắp đậy
    expect(
      laD.filter((q) => q[0] === max(laD, 0) && q[2] === dai("MAIN")[2]),
      "chót lá không gân sẫm",
    ).toEqual([]);
    expect(beD.at(-1), "chót lá hẹp").toBeLessThanOrEqual(4);
    expect(beD.at(-1) as number, "chót lá còn phiến").toBeGreaterThanOrEqual(2);
    expect(beD.at(-2) as number, "nở dần từ chót").toBeGreaterThanOrEqual(beD.at(-1) as number);
    expect(Math.max(...beD), "phiến rộng").toBeGreaterThanOrEqual(8);
    expect(Math.max(...beD) - (beD.at(-1) as number), "nhọn về chót").toBeGreaterThanOrEqual(4);
    expect(Math.max(...beD) - (beD[0] as number), "thon về cuống").toBeGreaterThanOrEqual(4);
    for (const q of laD)
      expect(
        laD.some((v) => v[0] === q[0] && v[1] === -1 - q[1]),
        `lá cân (${q[0]},${q[1]})`,
      ).toBe(true);
    // 179: ô vuông màu chính cách nhau bằng rãnh sẫm, giấy bạc răng cưa, vỏ màu phụ có đai trắng
    const sc = o0("179");
    const [oS, bacS, daiS, voS] = [
      cua(sc, "MAIN"),
      cua(sc, "STEEL"),
      cua(sc, "WHITE"),
      cua(sc, "SUB"),
    ];
    const [sang, ranh] = [
      oS.filter((q) => dai("MAIN").indexOf(q[2]) < 2),
      oS.filter((q) => dai("MAIN").indexOf(q[2]) > 2),
    ];
    expect(cum(sang), "ô sô-cô-la").toBeGreaterThanOrEqual(4);
    expect(sang.length, "ô sáng").toBeGreaterThanOrEqual(12);
    expect(ranh.length, "rãnh").toBeGreaterThanOrEqual(36);
    expect(
      ranh.some((q) => q[1] === 0) && sang.every((q) => q[1] !== 0 && q[1] !== -1),
      "rãnh dọc giữa",
    ).toBe(true);
    expect(bacS.length, "giấy bạc").toBeGreaterThanOrEqual(12);
    const rangS = [...new Set(bacS.map((q) => q[1]))].map((y) =>
      min(
        bacS.filter((q) => q[1] === y),
        0,
      ),
    );
    expect(new Set(rangS).size, "giấy răng cưa").toBeGreaterThanOrEqual(2);
    expect(rong(daiS), "đai trắng ngang hết vỏ").toBeGreaterThanOrEqual(8);
    expect(
      tb(sang, 0) > tb(bacS, 0) && tb(bacS, 0) > tb(daiS, 0) && tb(daiS, 0) > min(voS, 0),
      "thứ tự ô, bạc, đai, vỏ",
    ).toBe(true);
    expect(voS.length, "vỏ giấy").toBeGreaterThanOrEqual(10);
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
        for (const m of MA_KIEM_LO_43)
          if (
            mang(
              composeFrame(S, { ...LOOKS.nam, kiem: m, kiemMau: KIEM_LO_43_MAU[m] }, d, a, f, P),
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
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "lo-43-"));
  try {
    writeLo43(path.join(dir, "lop"));
    for (const S of SZ) {
      const [a, b] = [path.join(dir, "lop", S.id), repo(`docs/art/ngoai-hinh/lo-43/${S.id}`)];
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
    writeLo43TuLam(dir);
    const doc = (d: string) => JSON.parse(fs.readFileSync(path.join(d, "manifest.json"), "utf-8"));
    const [moi, cu] = [doc(dir), doc(repo("docs/art/tu-lam"))];
    const the = theLo43() as any[];
    expect(the.map((t) => t.ma)).toEqual([
      ...MA_TOC_LO_43.map((m: number) => `TOC-${m}`),
      ...MA_MAT_LO_43.map((m: number) => `MAT-${m}`),
      ...MA_PHU_KIEN_43.map((m) => `PK-${m}`),
      ...MA_KIEM_LO_43.map((m: string) => `VK-${m.padStart(2, "0")}`),
    ]);
    for (const t of the) {
      expect(cu.ma[t.ma]).toEqual(moi.ma[t.ma]);
      expect(t.chu_thich.length, t.ma).toBeLessThanOrEqual(200);
      expect(t.chu_thich).not.toContain("undefined");
      expect(
        fs
          .readFileSync(repo(`docs/art/tu-lam/${t.ma}/T.png`))
          .equals(fs.readFileSync(path.join(dir, t.ma, "T.png"))),
        `${t.ma} lệch: chạy node client/scripts/avatar/the-lo-43.mjs`,
      ).toBe(true);
    }
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
}, 60000);
