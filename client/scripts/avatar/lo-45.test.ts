// Lô ngoại hình bốn mươi lăm (QUYET_DINH_M3 mục 100.4, #2830): kiểu tóc 197-200, mặt 195-198, phụ kiện 179-182, ngoại hình vũ khí 184-187.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { COSMETICS } from "../../../shared/src/cosmetics";
import { composeFrame, frameLayers, LOOKS } from "./compose.mjs";
import { MA_MAT_MOI, MA_TOC_MOI } from "./dau-moi.mjs";
import { MA_MAT_MOI_2, MA_TOC_MOI_2 } from "./dau-moi-2.mjs";
import { DRAWN_DIRS, GENDERS, SHEET_ANIMS, writeLo45 } from "./gen-avatar.mjs";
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
import { MA_KIEM_LO_44, MA_MAT_LO_44, MA_PHU_KIEN_44, MA_TOC_LO_44 } from "./lo-44.mjs";
import * as LO45 from "./lo-45.mjs";
import { MA_KIEM_LO_9, MA_MAT_LO_9, MA_PHU_KIEN_9, MA_TOC_LO_9 } from "./lo-9.mjs";
import { MA_MAT, matTile } from "./mat.mjs";
import { MA_PHU_KIEN_2, phuKienLayer2 } from "./phu-kien-2.mjs";
import { MA_PHU_KIEN_3 } from "./phu-kien-3.mjs";
import { SIZES, skeleton } from "./rig.mjs";
import { MA_SHOP } from "./shop.mjs";
import { theLo45, writeLo45TuLam } from "./the-lo-45.mjs";
import { MA_TOC, tocLay, tocSau, tocTruoc } from "./toc.mjs";

const { KIEM_LO_45, KIEM_LO_45_MAU, MA_KIEM_LO_45, MA_MAT_LO_45, MA_PHU_KIEN_45, MA_TOC_LO_45, PHU_KIEN_45, PHU_KIEN_45_MAU, TOC_LO_45 } = LO45 as any; // prettier-ignore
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
  ...MA_TOC_LO_45,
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
  ...MA_MAT_LO_45,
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
  expect(MA_TOC_LO_45).toEqual([197, 198, 199, 200]);
  expect(MA_KIEM_LO_45).toEqual(["184", "185", "186", "187"]);
  expect(Object.keys(KIEM_LO_45_MAU)).toEqual(MA_KIEM_LO_45);
  expect(MA_MAT_LO_45).toEqual([195, 196, 197, 198]);
  expect(MA_PHU_KIEN_45).toEqual(["179", "180", "181", "182"]);
  expect(Object.keys(PHU_KIEN_45_MAU)).toEqual(MA_PHU_KIEN_45);
  for (const [o, ds] of [
    ["hair", MA_TOC_LO_45],
    ["weaponSkin", MA_KIEM_LO_45.map(Number)],
    ["face", MA_MAT_LO_45],
    ["accessory", MA_PHU_KIEN_45.map(Number)],
  ] as const)
    for (const c of COSMETICS.filter((k) => k.slot === o)) expect(ds).not.toContain(c.code);
  for (const g of ["nam", "nu"])
    expect(Object.values(TOC_LO_45).filter((d: any) => d.cho === g)).toHaveLength(2);
  const id = [...Object.values(KIEM_LO_45), ...Object.values(PHU_KIEN_45)].map((d: any) => d.id);
  expect(new Set([...id, ...COSMETICS.map((c) => c.id)]).size).toBe(id.length + COSMETICS.length);
});

describe("kiểu tóc 197-200", () => {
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
      for (const m of MA_TOC_LO_45)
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
        for (const m of MA_TOC_LO_45) {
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
    for (const m of MA_TOC_LO_45) {
      const mon = (p: Diem[]) => rong(cua(p, "GOLD", "WHITE", "SUB").filter((q) => q[1] < -S.headR * 0.9)); // prettier-ignore
      const thang = mon(truoc(S, m));
      expect(mon(truoc(S, m, "down_right")), `${m} trước`).toBeGreaterThan(thang * 0.5);
      expect(mon(dau(S, tocLay(S, "up_right", 0, m))), `${m} sau`).toBeGreaterThan(thang * 0.5);
    }
  });

  it.each(CO)("%s: góc chéo: bảo toàn khối tê giác, máy giặt, máy hát, điện thoại", (_i, S) => {
    const rongC = (p: Diem[]) => Math.max(...hang(p, 0)) - Math.min(...hang(p, 0));
    for (const lay of [
      (m: number, d: boolean) => truoc(S, m, d ? "down_right" : "down"),
      (m: number, d: boolean) => dau(S, tocLay(S, d ? "up_right" : "up", 0, m)),
    ]) {
      const mon = (m: number, d: boolean) => cua(lay(m, d), "GOLD", "WHITE", "SUB");
      for (const m of MA_TOC_LO_45) {
        const [cheo, thang] = [mon(m, true), mon(m, false)];
        expect(rongC(cheo), `${m}: không phình`).toBeLessThanOrEqual(rongC(thang));
        expect(cheo.length, `${m}: đủ khối`).toBeGreaterThan(thang.length * 0.85);
      }
    }
  });
  // M báo ở #3283: TOC-184 (lô trước) từng có một chấm sẫm lơ lửng
  it.each(CO)("%s: góc chéo và nhìn thẳng: tóc liền một khối, không chấm rời", (_i, S) => {
    for (const m of MA_TOC_LO_45) {
      for (const d of ["down", "down_right", "right"])
        expect(cum(truoc(S, m, d)), `${m} ${d}`).toBe(1);
      for (const d of ["up_right", "up"])
        expect(cum(dau(S, tocLay(S, d, 0, m))), `${m} ${d}`).toBe(1);
    }
  });

  it.each(CO)("%s: không kiểu nào che mắt của mặt nào", (_i, S) => {
    for (const d of ["down", "right"])
      for (const t of MA_TOC_LO_45) {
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
      // 197: đầu tê giác màu phụ, sừng trắng thon lên giữa mặt cao hơn tai; trước có hai mắt, hai lỗ mũi, miệng, sau chỉ ló chót sừng và nếp giáp
      const tg = lay(197);
      const [daT, suT, saT] = [cua(tg, "SUB"), cua(tg, "WHITE"), cua(tg, "GRIP")];
      const sac1 = (p: Diem[], y: number) =>
        p.filter((q) => q[1] === y && q[2] === dai("SUB")[1]).length;
      expect(daT.length, "đầu tê giác").toBeGreaterThanOrEqual(truocMat ? 90 : 134);
      expect(doan(daT, cao(daT)), "hai tai tê giác").toBe(2);
      expect(daT.filter((q) => q[1] === cao(daT)).length, "tai rời sừng").toBe(4);
      expect(cao(suT), "sừng cao nhất").toBeLessThan(cao(daT));
      if (truocMat) {
        const be = hang(suT)
          .sort((a, b) => a - b)
          .map((y) => suT.filter((q) => q[1] === y).length);
        expect(suT.length, "sừng").toBeGreaterThanOrEqual(21);
        expect(
          be.every((v, i) => i === 0 || v >= (be[i - 1] as number)),
          "sừng thon lên",
        ).toBe(true);
        expect([be[0], be.at(-1), cum(suT)], "sừng nhọn").toEqual([1, 5, 1]);
        expect(giuaX(suT), "sừng giữa mặt").toBe(giuaX(daT));
        const matT = saT.filter((q) => q[1] <= day(suT));
        expect([matT.length, cum(matT)], "hai mắt tê giác").toEqual([8, 2]);
        const muiT = saT.filter((q) => q[1] > day(suT) && q[1] < day(saT));
        expect([muiT.length, cum(muiT)], "hai lỗ mũi tê giác").toEqual([4, 2]);
        expect(saT.filter((q) => q[1] === day(saT)).length, "miệng tê giác").toBeGreaterThanOrEqual(
          9,
        );
      } else {
        expect(saT, "gáy tê giác không mặt").toEqual([]);
        expect(suT.length, "chót sừng ló").toBeLessThanOrEqual(2);
        expect(hang(daT).filter((y) => sac1(daT, y) >= 9).length, "nếp giáp").toBe(2);
      }
      // 198: thân trắng vuông, đế màu phụ; trước có cửa tròn viền màu phụ, trong sẫm trên nước dưới, bảng nút, sau có hai khe và đầu ống
      const mg = lay(198);
      const [thM, phM, samM, vaM] = [
        cua(mg, "WHITE"),
        cua(mg, "SUB"),
        cua(mg, "GRIP"),
        cua(mg, "GOLD"),
      ];
      expect(thM.length, "thân máy giặt").toBeGreaterThanOrEqual(truocMat ? 77 : 108);
      expect(beY(thM, cao(thM)), "nóc phẳng").toBeGreaterThanOrEqual(13);
      expect(day(phM), "đế màu phụ").toBeGreaterThan(day(thM));
      if (truocMat) {
        expect(cua(mg, "LIP").length, "nút đỏ").toBe(1);
        expect(vaM.length, "núm vàng").toBe(2);
        expect([samM.length, cum(samM)], "lòng máy").toEqual([18, 1]);
        const nuoc = phM.filter(
          (q) => q[2] === dai("SUB")[0] && q[1] > cao(samM) && q[1] < day(thM),
        );
        expect(nuoc.length, "nước").toBeGreaterThanOrEqual(11);
        expect(tb(nuoc, 1), "nước ở nửa dưới").toBeGreaterThan(tb(samM, 1) + 1);
        const vien = phM.filter(
          (q) => q[2] === dai("SUB")[1] && q[1] > cao(phM) + 1 && q[1] < day(thM),
        );
        expect(
          [
            hang(vien).length,
            beY(vien, cao(vien)),
            Math.max(...hang(vien).map((y) => beY(vien, y))),
          ],
          "cửa tròn",
        ).toEqual([7, 5, 9]);
      } else {
        expect(cua(mg, "LIP"), "lưng máy không nút").toEqual([]);
        expect(
          hang(phM)
            .filter((y) => y > cao(phM) && y < day(thM))
            .map((y) => phM.filter((q) => q[1] === y).length),
          "hai khe",
        ).toEqual([9, 9]);
        expect([vaM.length, samM.length, cum([...vaM, ...samM])], "đầu ống").toEqual([2, 2, 1]);
      }
      // 199: loa vàng loe trên hộp màu phụ, đĩa than; trước có lòng loa sẫm và nhãn đỏ, sau là nan loa
      const mh = lay(199);
      const [loa, hopM, samH, nhan] = [
        cua(mh, "GOLD"),
        cua(mh, "SUB"),
        cua(mh, "GRIP"),
        cua(mh, "LIP"),
      ];
      const loaT = loa.filter((q) => q[1] < cao(hopM) - 1);
      const long = samH.filter((q) => q[1] < day(loaT));
      const dia = samH.filter((q) => q[1] > day(loaT));
      expect(loaT.length, "loa").toBeGreaterThanOrEqual(truocMat ? 67 : 84);
      expect(
        Math.max(...hang(loaT).map((y) => beY(loaT, y))) - beY(loaT, day(loaT)),
        "loa loe",
      ).toBeGreaterThanOrEqual(8);
      expect(hopM.length, "hộp máy hát").toBeGreaterThanOrEqual(truocMat ? 30 : 39);
      expect([hang(dia).length, beY(dia, day(dia))], "đĩa than").toEqual([1, 13]);
      if (truocMat) {
        expect([long.length, cum(long)], "lòng loa").toEqual([17, 1]);
        expect([nhan.length, giuaX(nhan)], "nhãn đĩa").toEqual([3, giuaX(dia)]);
        expect(loa.filter((q) => q[1] > cao(hopM)).length, "nẹp vàng").toBeGreaterThanOrEqual(9);
      } else {
        expect([...long, ...nhan], "lưng loa kín").toEqual([]);
        expect(
          doan(
            loaT.filter((q) => q[2] === dai("GOLD")[1]),
            cao(loaT) + 1,
          ),
          "nan loa",
        ).toBeGreaterThanOrEqual(4);
        expect(hang(hopM).filter((y) => sac1(hopM, y) >= 9).length, "nẹp lưng hộp").toBe(1);
      }
      // 200: máy màu phụ, ống nghe gác ngang có hai đầu rủ; trước có mặt số trắng tám lỗ tâm vàng, sau có ổ dây
      const dt = lay(200);
      const [maD, soD, loD, tamD] = [
        cua(dt, "SUB"),
        cua(dt, "WHITE"),
        cua(dt, "GRIP"),
        cua(dt, "GOLD"),
      ];
      expect(maD.length, "thân điện thoại").toBeGreaterThanOrEqual(truocMat ? 92 : 144);
      expect(doan(maD, cao(maD) + 2), "ống nghe hai đầu").toBe(3);
      expect(
        Math.max(beY(maD, cao(maD) + 1), beY(maD, cao(maD))) - beY(maD, cao(maD) + 4),
        "ống nghe rộng hơn vai máy",
      ).toBeGreaterThanOrEqual(4);
      if (truocMat) {
        expect(soD.length, "mặt số").toBeGreaterThanOrEqual(39);
        expect([tamD.length, cum(tamD), giuaX(tamD)], "tâm vàng").toEqual([9, 1, giuaX(soD)]);
        expect(
          [loD.length, hang(loD).map((y) => loD.filter((q) => q[1] === y).length)],
          "lỗ quay số",
        ).toEqual([10, [3, 2, 2, 3]]);
      } else {
        expect(soD, "lưng máy không mặt số").toEqual([]);
        expect([loD.length, tamD.length, cum([...loD, ...tamD])], "ổ dây").toEqual([5, 1, 1]);
        expect(hang(maD).filter((y) => sac1(maD, y) >= 9).length, "nẹp lưng máy").toBe(1);
      }
    }
  });
});

describe("khuôn mặt 195-198", () => {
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
        for (const m of MA_MAT_LO_45) {
          expect(cua(mat(S, m, d), "EYE").length + cua(mat(S, m, d), "GRIP", "GOLD", "LIP").length, `${m} ${d}`).toBeGreaterThan(0); // prettier-ignore
          expect(cua(mat(S, m, d, 1), "EYE"), `${m} ${d}`).toEqual([]);
          for (const q of [...mat(S, m, d), ...mat(S, m, d, 1)]) expect(ok.has(q[2])).toBe(true);
          expect(
            [...co(m)].filter((k) => !goc.has(k)),
            `mặt ${m} ${d}`,
          ).toEqual([]);
        }
      }
      for (const m of MA_MAT_LO_45) expect(mat(S, m, "up")).toEqual([]);
    },
  );

  it.each(CO)("%s: nét riêng: chấm bi / khoá kéo / bò tót / cá voi sát thủ", (_i, S) => {
    const max = (p: Diem[], i: 0 | 1) => Math.max(...p.map((q) => q[i]));
    const min = (p: Diem[], i: 0 | 1) => Math.min(...p.map((q) => q[i]));
    const beX = (p: Diem[], x: number) => { const v = p.filter((q) => q[0] === x).map((q) => q[1]); return Math.max(...v) - Math.min(...v) + 1; }; // prettier-ignore
    const thuong = mat(S, 1);
    // bốn mặt nạ kín chừa đúng tròng mắt ở mọi hướng
    for (const m of MA_MAT_LO_45)
      for (const d of ["down", "right", "down_right"])
        expect(cua(mat(S, m, d), "EYE"), `${m} ${d}: tròng mắt`).toEqual(cua(mat(S, 1, d), "EYE"));
    const mucM = cua(thuong, "EYE");
    const doiXung = (p: Diem[], ten: string) => {
      for (const q of p) expect(p.some((v) => v[0] === -1 - q[0] && v[1] === q[1]), `${ten} cân (${q[0]},${q[1]})`).toBe(true); // prettier-ignore
    };
    const lech = (q: Diem) => Math.abs(q[0] + 0.5);
    const doanN = (p: Diem[], y: number) => {
      const x = p.filter((q) => q[1] === y).map((q) => q[0]);
      return x.filter((v) => !x.includes(v - 1)).length;
    };
    const trong_ = cua(thuong, "WHITE").map((q) => `${q[0]},${q[1]}`);
    const trangN = (p: Diem[]) =>
      cua(p, "WHITE").filter((q) => !trong_.includes(`${q[0]},${q[1]}`)); // bỏ tròng trắng
    // 195: nền đỏ một sắc, chấm trắng hai điểm một, so le giữa hai hàng chấm
    const cb = mat(S, 195);
    const [neB, chB] = [cua(cb, "LIP"), trangN(cb)];
    expect(neB.length, "nền đỏ").toBeGreaterThanOrEqual(70);
    expect(new Set(neB.map((q) => q[2])).size, "một sắc đỏ").toBe(1);
    expect(chB.length, "chấm trắng").toBeGreaterThanOrEqual(18);
    expect(cum(chB), "chấm rời").toBeGreaterThanOrEqual(8);
    expect(
      chB.every((q) =>
        (q[1] + 40) % 6 < 2 ? lech(q) < 1 || lech(q) > 4 : lech(q) > 2 && lech(q) < 4,
      ),
      "chấm so le",
    ).toBe(true);
    for (const n of [0, 3])
      expect(chB.filter((q) => (q[1] + 40) % 6 === n).length, `hàng chấm ${n}`).toBeGreaterThan(0);
    for (const p of [neB, chB]) doiXung(p, "chấm bi");
    // 196: hai vạt đỏ ba sắc, răng kéo thép xen sẫm chạy dọc giữa, tay kéo vàng ở cằm
    const kk = mat(S, 196);
    const [vaK, thK, saK, keK] = [
      cua(kk, "LIP"),
      cua(kk, "STEEL"),
      cua(kk, "GRIP"),
      cua(kk, "GOLD"),
    ];
    for (const k of [0, 1, 2])
      expect(
        vaK.filter((q) => q[2] === dai("LIP")[k]).length,
        `vạt sắc ${k}`,
      ).toBeGreaterThanOrEqual(16);
    expect(thK.length, "răng thép").toBeGreaterThanOrEqual(8);
    expect(
      [...thK, ...saK].every((q) => lech(q) < 1),
      "răng kéo giữa mặt",
    ).toBe(true);
    expect(
      [thK.every((q) => q[2] === dai("STEEL")[0]), saK.every((q) => q[2] === dai("GRIP")[3])],
      "răng sáng kẽ sẫm",
    ).toEqual([true, true]);
    expect(
      thK.every((q) => saK.every((v) => v[1] !== q[1])),
      "răng xen kẽ",
    ).toBe(true);
    expect(hang(thK).length, "răng dọc").toBeGreaterThanOrEqual(4);
    expect(keK.length, "tay kéo").toBeGreaterThanOrEqual(8);
    expect(cum(keK), "tay kéo liền").toBe(1);
    expect(min(keK, 1), "tay kéo dưới răng").toBeGreaterThan(max(thK, 1));
    expect(keK.filter((q) => q[2] === dai("GOLD")[3]).length, "lỗ tay kéo").toBe(2);
    for (const p of [vaK, thK, saK, keK]) doiXung(p, "khoá kéo");
    // 197: lông nâu hai sắc, đốm trắng nhọn xuống giữa trán, mõm xám, hai lỗ mũi, khoen vàng hở miệng trên
    const bt = mat(S, 197);
    const [loB, moB, kvB] = [
      cua(bt, "GRIP"),
      cua(bt, "WHITE").filter((q) => q[2] === dai("WHITE")[2]),
      cua(bt, "GOLD"),
    ];
    const doB = trangN(bt).filter((q) => q[2] === dai("WHITE")[0]);
    for (const k of [1, 2])
      expect(
        loB.filter((q) => q[2] === dai("GRIP")[k]).length,
        `lông bò sắc ${k}`,
      ).toBeGreaterThanOrEqual(20);
    expect(moB.length, "mõm xám").toBeGreaterThanOrEqual(20);
    expect(min(moB, 1), "mõm dưới trán").toBeGreaterThan(max(doB, 1) + 1);
    const beB = hang(doB)
      .sort((a, b) => a - b)
      .map((y) => doB.filter((q) => q[1] === y).length);
    expect(beB.at(-1), "đốm trán nhọn xuống").toBe(2);
    expect(
      (beB[0] as number) - (beB.at(-1) as number),
      "đốm trán rộng trên",
    ).toBeGreaterThanOrEqual(4);
    expect(
      [kvB.length, hang(kvB).map((y) => [doanN(kvB, y), kvB.filter((q) => q[1] === y).length])],
      "khoen mũi",
    ).toEqual([
      6,
      [
        [2, 2],
        [1, 4],
      ],
    ]);
    expect(
      loB.filter((q) => q[2] === dai("GRIP")[3]).map((q) => [Math.floor(lech(q)), q[1]]),
      "hai lỗ mũi bò",
    ).toEqual([
      [2, min(kvB, 1) - 1],
      [2, min(kvB, 1) - 1],
    ]);
    for (const p of [loB, moB, kvB, doB]) doiXung(p, "bò tót");
    // 198: lưng sẫm, đốm trắng quanh hai mắt, cằm trắng, sống mũi sẫm liền từ trán
    const ks = mat(S, 198);
    const [seK, trK] = [cua(ks, "STEEL"), trangN(ks)];
    expect(seK.length, "lưng sẫm").toBeGreaterThanOrEqual(44);
    expect(
      seK.every((q) => q[2] === dai("STEEL")[3]),
      "một sắc sẫm",
    ).toBe(true);
    expect(trK.length, "đốm và cằm trắng").toBeGreaterThanOrEqual(44);
    const domK = trK.filter((q) => q[1] < min(mucM, 1));
    expect(domK.length, "đốm trên mắt").toBeGreaterThanOrEqual(26);
    expect(
      domK.every((q) => lech(q) > 2),
      "đốm ở hai bên",
    ).toBe(true);
    expect(seK.filter((q) => lech(q) < 1).length, "sống mũi sẫm").toBeGreaterThanOrEqual(14);
    expect(max(trK, 1), "cằm trắng").toBeGreaterThan(max(seK, 1));
    expect(trK.filter((q) => lech(q) < 1).length, "trắng giữa cằm").toBeGreaterThanOrEqual(6);
    for (const p of [seK, trK]) doiXung(p, "cá voi");
  });
});

describe("phụ kiện 179-182", () => {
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
              const moi = MA_PHU_KIEN_45.map((m: string) => ve(S, m, g, d, a, f)) as Diem[][];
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
                ...MA_PHU_KIEN_44,
              ].map((m) => ve(S, m, g, d, a, f)); // prettier-ignore
              const het = [...cu, ...moi].map((p) => JSON.stringify(p));
              expect(new Set(het).size).toBe(f ? 4 : 176);
              moi.forEach((p, i) => {
                const nhan = `${MA_PHU_KIEN_45[i]} ${g} ${d} ${a} ${f}`;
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

  it.each(CO)("%s: chéo sau: cá ngựa không che bàn tay giơ lên khi bổ", (_i, S) => {
    for (const g of GENDERS)
      for (const m of ["182"]) {
        // mọi khung động tác: cá ngựa ở nguyên bên trái, đổi bên giữa đòn thì che bàn tay đang giơ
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

  it.each(CO)("%s: nét riêng: bọ cạp / vượn cáo / heo vòi / cá ngựa", (_i, S) => {
    const thap = (p: Diem[]) => Math.max(...p.map((q) => q[1]));
    for (const g of GENDERS)
      for (const d of DRAWN_DIRS) {
        const nhan = `${g} ${d}`;
        const J = skeleton(S, g, d, "idle", 0) as any;
        const nhip = (m: string) => [0, 1, 2, 3, 4, 5].map((f) => ve(S, m, g, d, "walk", f));
        for (const m of MA_PHU_KIEN_45)
          expect(new Set(nhip(m).map((p) => JSON.stringify(p))).size, `${m} ${nhan}: động theo nhịp`).toBeGreaterThan(1); // prettier-ignore
        const cao = (p: Diem[]) => Math.min(...p.map((q) => q[1]));
        const day = (p: Diem[]) => Math.max(...p.map((q) => q[1]));
        const xaNg = (p: Diem[]) => Math.abs(tb(p, 0) - J.hipC.x);
        const daiNhip = (m: string, f: (p: Diem[]) => number) => {
          const v = nhip(m).map(f);
          return Math.max(...v) - Math.min(...v);
        };
        // ba con vật sát đất, đầu quay ra ngoài hoặc theo chiều đi
        for (const m of ["179", "180", "181"])
          expect(thap(ve(S, m, g, d)), `${m} ${nhan}`).toBeGreaterThanOrEqual(S.ground - 2);
        const huong = (truoc_: Diem[], sau_: Diem[], ten: string) => {
          if (d !== "right")
            expect(xaNg(truoc_), `${nhan}: ${ten} quay ra`).toBeGreaterThan(xaNg(sau_));
          else expect(tb(truoc_, 0), `${nhan}: ${ten} theo chiều đi`).toBeGreaterThan(tb(sau_, 0));
        };
        const kep = (p: Diem[], q: Diem) =>
          [-1, 1].every((h) => p.some((v) => v[1] === q[1] && (v[0] - q[0]) * h > 0));
        // 179: thân thấp màu chính, đuôi cong vồng cao hơn đầu, ngòi và chót càng màu phụ, chân sẫm, một mắt trắng
        const bc = ve(S, "179", g, d);
        const [thB, phB, maB] = [cua(bc, "MAIN"), cua(bc, "SUB"), cua(bc, "WHITE")];
        const nuaTren = thB.filter((q) => q[1] < cao(thB) + 4);
        const phiaB = Math.sign(tb(maB, 0) - tb(thB, 0));
        expect(thB.length, `${nhan}: thân bọ cạp`).toBeGreaterThanOrEqual(40);
        expect(hang(thB, 0).length - hang(thB).length, `${nhan}: thân dài`).toBeGreaterThanOrEqual(
          4,
        );
        expect(
          phiaB * (tb(maB, 0) - tb(nuaTren, 0)),
          `${nhan}: đuôi vồng phía sau`,
        ).toBeGreaterThanOrEqual(6);
        const ngoi = phB.filter((q) => q[1] < cao(maB) - 3);
        const cang = phB.filter((q) => (q[0] - (maB[0] as Diem)[0]) * phiaB > 0);
        expect([ngoi.length, cum(ngoi)], `${nhan}: ngòi`).toEqual([3, 1]);
        expect(cang.length, `${nhan}: chót càng`).toBeGreaterThanOrEqual(3);
        expect(cum(cang), `${nhan}: hai càng`).toBeGreaterThanOrEqual(2);
        expect(phB.length - ngoi.length - cang.length, `${nhan}: đốt lưng`).toBeGreaterThanOrEqual(
          4,
        );
        expect(maB.length, `${nhan}: mắt bọ cạp`).toBe(1);
        expect(day(bc), `${nhan}: chân dưới bụng`).toBeGreaterThan(day(thB) + 1);
        huong(maB, thB, "đầu bọ cạp");
        // 180: đuôi khoang trắng sẫm dựng cao phía sau, mặt trắng hai mắt màu phụ, mình màu chính
        const vc = ve(S, "180", g, d);
        const [loV, trV, maV] = [cua(vc, "MAIN"), cua(vc, "WHITE"), cua(vc, "SUB")];
        const phiaV = Math.sign(tb(maV, 0) - tb(loV, 0));
        const duoiV = trV.filter((q) => (tb(loV, 0) - q[0]) * phiaV > 3 && q[1] < tb(loV, 1) + 2);
        expect(loV.length, `${nhan}: lông vượn cáo`).toBeGreaterThanOrEqual(28);
        expect(cum(duoiV), `${nhan}: khoang đuôi`).toBeGreaterThanOrEqual(3);
        expect(cao(duoiV), `${nhan}: đuôi dựng cao`).toBeLessThanOrEqual(cao(loV));
        expect([maV.length, cum(maV), hang(maV).length], `${nhan}: hai mắt vượn cáo`).toEqual([
          2, 2, 1,
        ]);
        const matV = trV.filter(
          (q) => (q[0] - tb(loV, 0)) * phiaV > 0 && Math.abs(q[1] - (maV[0] as Diem)[1]) < 3,
        );
        expect(matV.length, `${nhan}: mặt trắng`).toBeGreaterThanOrEqual(11);
        expect(doan(trV, day(trV)), `${nhan}: hai bàn chân`).toBe(2);
        huong(maV, duoiV, "đầu vượn cáo");
        // 181: nửa sau trắng, nửa trước màu chính, tai, móng, chót vòi màu phụ
        const hv = ve(S, "181", g, d);
        const [daV, yeV, phV] = [cua(hv, "MAIN"), cua(hv, "WHITE"), cua(hv, "SUB")];
        expect(daV.length, `${nhan}: nửa trước`).toBeGreaterThanOrEqual(31);
        expect(yeV.length, `${nhan}: yên trắng`).toBeGreaterThanOrEqual(34);
        expect(cum(yeV), `${nhan}: yên liền`).toBe(1);
        expect(doan(phV, day(phV)), `${nhan}: hai móng heo vòi`).toBe(2);
        expect(phV.filter((q) => q[1] < cao(daV)).length, `${nhan}: tai`).toBe(2);
        const voi = phV.filter((q) => q[1] > cao(daV) && q[1] < day(daV));
        expect(voi.length, `${nhan}: chót vòi`).toBe(1);
        expect(
          Math.abs((voi[0] as Diem)[0] - tb(yeV, 0)),
          `${nhan}: vòi ở đầu xa`,
        ).toBeGreaterThanOrEqual(9.4);
        expect(
          cua(hv, "GRIP").filter((q) => q[1] === cao(daV) + 1 && kep(daV, q)).length,
          `${nhan}: mắt heo vòi`,
        ).toBe(1);
        huong(voi, daV, "vòi");
        huong(daV, yeV, "đầu heo vòi");
        // 182: mình dựng đứng màu chính, bụng trắng, mắt trắng, chót mõm phụ phía ngoài, vây lưng phụ phe phẩy phía trong
        const daiN = (f: (p: Diem[]) => number) => daiNhip("182", f);
        for (const cn of [ve(S, "182", g, d), ...nhip("182")]) {
          const [miN, trN, phN] = [cua(cn, "MAIN"), cua(cn, "WHITE"), cua(cn, "SUB")];
          const ngoai = d === "right" ? -1 : 1;
          expect(miN.length, `${nhan}: mình cá ngựa`).toBeGreaterThanOrEqual(27);
          expect(
            hang(miN).length - hang(miN, 0).length,
            `${nhan}: dựng đứng`,
          ).toBeGreaterThanOrEqual(5);
          expect(trN.length, `${nhan}: mắt và bụng`).toBe(5);
          const mom = phN.filter((q) => miN.every((v) => (q[0] - v[0]) * ngoai > 0));
          const vay = phN.filter((q) => (tb(miN, 0) - q[0]) * ngoai > 0);
          expect([mom.length, cao(mom) - cao(miN)], `${nhan}: chót mõm`).toEqual([1, 2]);
          expect(vay.length, `${nhan}: vây lưng`).toBeGreaterThanOrEqual(3);
          expect(cao(trN), `${nhan}: mắt trên bụng`).toBeLessThan(cao(vay) + 1);
          // đuôi cuộn: hàng sát đáy có hai đoạn, giữa là lòng cuộn
          expect(
            Math.max(...[0, 1, 2, 3].map((n) => doan(miN, day(miN) - n))),
            `${nhan}: đuôi cuộn`,
          ).toBeGreaterThanOrEqual(2);
        }
        expect(
          daiN((p) => cua(p, "SUB").length),
          `${nhan}: phe phẩy vây`,
        ).toBeGreaterThanOrEqual(3);
        // đầu quay ra ngoài và không bị đầu hay tóc che trên ảnh GHÉP
        for (const h of [d, "down_right", "up_right"])
          for (const f of [0, 3]) {
            const L = { ...(LOOKS as any)[g], toc: 12, kiem: null };
            const [co, khong] = [{ phuKien: "182" }, {}].map((p) => composeFrame(S, { ...L, ...p }, h, "walk", f)) as [any, any]; // prettier-ignore
            const lop = ve(S, "182", g, h, "walk", f);
            const Jh = skeleton(S, g, h, "walk", f) as any;
            const ben = Math.sign(tb(lop, 0) - Jh.headAnchor.x);
            const mieng = cua(lop, "SUB").reduce((a, b) => (b[0] * ben > a[0] * ben ? b : a));
            expect(
              (mieng[0] - tb(cua(lop, "MAIN"), 0)) * ben,
              `${nhan} ${h}: đầu quay ra`,
            ).toBeGreaterThan(2);
            for (const q of cua(lop, "MAIN")) {
              const i = (q[1] * co.w + q[0]) * 4;
              expect(
                [0, 1, 2, 3].some((k) => co.data[i + k] !== khong.data[i + k]),
                `${nhan} ${h}: thấy mình cá ngựa`,
              ).toBe(true);
            }
          }
        expect(thap(ve(S, "182", g, d)), nhan).toBeLessThan(J.hipC.y);
      }
  });
});

describe("ngoại hình vũ khí 184-187", () => {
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
        ...MA_KIEM_LO_45,
      ];
      expect(new Set(het.map((m) => JSON.stringify(o(S, m)))).size).toBe(het.length);
      for (const m of MA_KIEM_LO_45) {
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

  it.each(CO)("%s: nét riêng: đinh vít / măng tây / vòi sen / kẹp phơi", (_i, S) => {
    const max = (p: Diem[], i: 0 | 1) => Math.max(...p.map((q) => q[i]));
    const min = (p: Diem[], i: 0 | 1) => Math.min(...p.map((q) => q[i]));
    const rong = (p: Diem[]) => max(p, 1) - min(p, 1) + 1;
    const o0 = (m: string) => o(S, m).filter((q) => q[0] > 0);
    // 184: mũ màu phụ phía tay, thân ren hai bề rộng xoắn chéo, chót thép nhọn
    const dv = o0("184");
    const [thD, muD, chD] = [cua(dv, "MAIN"), cua(dv, "SUB"), cua(dv, "STEEL")];
    const beD = (x: number) => thD.filter((q) => q[0] === x).length;
    expect(thD.length, "thân đinh").toBeGreaterThanOrEqual(30);
    expect(muD.length, "mũ đinh").toBeGreaterThanOrEqual(18);
    expect(rong(muD), "mũ bè").toBeGreaterThanOrEqual(6);
    const renD = thD.filter((q) => q[2] === dai("MAIN")[0]);
    const ranhD = thD.filter((q) => q[2] === dai("MAIN")[2]);
    expect(renD.length, "ren").toBeGreaterThanOrEqual(10);
    expect(ranhD.length, "rãnh").toBeGreaterThanOrEqual(8);
    expect(rong(renD) - rong(ranhD), "ren nhô hơn rãnh").toBeGreaterThanOrEqual(1);
    expect(
      hang(renD, 0).some((x) => ranhD.some((q) => q[0] === x)),
      "ren xoắn chéo",
    ).toBe(true);
    expect(chD.length, "chót đinh").toBeGreaterThanOrEqual(8);
    expect(
      chD.filter((q) => q[0] === min(chD, 0)).length -
        chD.filter((q) => q[0] === max(chD, 0)).length,
      "chót nhọn",
    ).toBeGreaterThanOrEqual(2);
    expect(min(chD, 0) > max(thD, 0) && min(thD, 0) > max(muD, 0), "thứ tự chót, thân, mũ").toBe(
      true,
    );
    expect(Math.max(...hang(thD, 0).map(beD)), "thân mảnh").toBeLessThanOrEqual(6);
    // 185: cọng màu chính, búp phình ở chót xen vảy màu phụ, tai lá so le hai bên cọng
    const mt = o0("185");
    const [coM, vaT] = [cua(mt, "MAIN"), cua(mt, "SUB")];
    const beM = (x: number) =>
      mt.filter((q) => q[0] === x && (coM.includes(q) || vaT.includes(q))).length;
    const xaM = max([...coM, ...vaT], 0);
    const [bupM, canM] = [
      vaT.filter((q) => q[0] > xaM * 0.6),
      vaT.filter((q) => q[0] <= xaM * 0.6),
    ];
    expect(coM.length, "cọng").toBeGreaterThanOrEqual(34);
    expect(bupM.length, "vảy búp").toBeGreaterThanOrEqual(10);
    expect(canM.length, "tai lá").toBeGreaterThanOrEqual(6);
    expect(
      [-1, 1].every((h) => canM.some((q) => (q[1] + 0.5) * h > 0)),
      "tai lá hai bên",
    ).toBe(true);
    expect(
      hang(canM, 0).every(
        (x) => new Set(canM.filter((q) => q[0] === x).map((q) => q[1] >= 0)).size === 1,
      ),
      "tai lá so le",
    ).toBe(true);
    expect(Math.max(...hang(bupM, 0).map(beM)) - beM(1), "búp phình").toBeGreaterThanOrEqual(6);
    expect(Math.max(...hang(bupM, 0).map(beM)) - beM(xaM), "búp nhọn").toBeGreaterThanOrEqual(4);
    // 186: tay cầm mảnh, bát loe, mặt thép, tia nước sọc màu phụ xen trắng ở chót
    const vs = o0("186");
    const [baV, thV, nuV, traV] = [
      cua(vs, "MAIN"),
      cua(vs, "STEEL"),
      cua(vs, "SUB"),
      cua(vs, "WHITE"),
    ];
    expect(rong(baV), "bát loe").toBeGreaterThanOrEqual(8);
    expect(baV.filter((q) => q[0] === min(baV, 0)).length, "tay cầm mảnh").toBeLessThanOrEqual(2);
    expect([hang(thV, 0).length, rong(thV)], "mặt sen").toEqual([1, 10]);
    expect(nuV.length, "tia nước").toBeGreaterThanOrEqual(13);
    expect(traV.length, "bọt trắng").toBeGreaterThanOrEqual(13);
    expect(
      nuV.every((q) => traV.every((v) => v[1] !== q[1])),
      "tia sọc dọc",
    ).toBe(true);
    expect(hang(nuV).length, "nhiều tia").toBeGreaterThanOrEqual(5);
    expect(
      min([...nuV, ...traV], 0) > max(thV, 0) && min(thV, 0) > max(baV, 0),
      "thứ tự nước, mặt sen, bát",
    ).toBe(true);
    // 187: hai má kẹp màu chính hở khe ở mũi, lò xo vàng ngang rộng nhất, đuôi màu phụ
    const kp = o0("187");
    const [maP, xoP, duP] = [cua(kp, "MAIN"), cua(kp, "GOLD"), cua(kp, "SUB")];
    expect(maP.length, "má kẹp").toBeGreaterThanOrEqual(40);
    const kheP = hang(maP, 0).filter(
      (x) => !maP.some((q) => q[0] === x && (q[1] === 0 || q[1] === -1)),
    );
    expect(kheP.length, "khe hở").toBeGreaterThanOrEqual(4);
    expect(kheP, "khe tới mũi").toContain(max(maP, 0));
    expect(cum(maP), "hai má liền gốc").toBe(1);
    expect(
      [
        hang(xoP, 0).length,
        new Set(xoP.filter((q) => q[2] !== dai("GOLD")[3]).map((q) => q[2])).size,
      ],
      "lò xo",
    ).toEqual([2, 2]);
    expect(rong(xoP) - Math.max(rong(maP), rong(duP)), "lò xo nhô hai bên").toBeGreaterThanOrEqual(
      1,
    );
    expect(duP.length, "đuôi kẹp").toBeGreaterThanOrEqual(30);
    expect(rong(duP), "đuôi bè").toBeGreaterThanOrEqual(6);
    expect(min(maP, 0) > max(xoP, 0) && min(xoP, 0) > max(duP, 0), "thứ tự má, lò xo, đuôi").toBe(
      true,
    );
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
        for (const m of MA_KIEM_LO_45)
          if (
            mang(
              composeFrame(S, { ...LOOKS.nam, kiem: m, kiemMau: KIEM_LO_45_MAU[m] }, d, a, f, P),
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
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "lo-45-"));
  try {
    writeLo45(path.join(dir, "lop"));
    for (const S of SZ) {
      const [a, b] = [path.join(dir, "lop", S.id), repo(`docs/art/ngoai-hinh/lo-45/${S.id}`)];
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
    writeLo45TuLam(dir);
    const doc = (d: string) => JSON.parse(fs.readFileSync(path.join(d, "manifest.json"), "utf-8"));
    const [moi, cu] = [doc(dir), doc(repo("docs/art/tu-lam"))];
    const the = theLo45() as any[];
    expect(the.map((t) => t.ma)).toEqual([
      ...MA_TOC_LO_45.map((m: number) => `TOC-${m}`),
      ...MA_MAT_LO_45.map((m: number) => `MAT-${m}`),
      ...MA_PHU_KIEN_45.map((m) => `PK-${m}`),
      ...MA_KIEM_LO_45.map((m: string) => `VK-${m.padStart(2, "0")}`),
    ]);
    for (const t of the) {
      expect(cu.ma[t.ma]).toEqual(moi.ma[t.ma]);
      expect(t.chu_thich.length, t.ma).toBeLessThanOrEqual(200);
      expect(t.chu_thich).not.toContain("undefined");
      expect(
        fs
          .readFileSync(repo(`docs/art/tu-lam/${t.ma}/T.png`))
          .equals(fs.readFileSync(path.join(dir, t.ma, "T.png"))),
        `${t.ma} lệch: chạy node client/scripts/avatar/the-lo-45.mjs`,
      ).toBe(true);
    }
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
}, 60000);
