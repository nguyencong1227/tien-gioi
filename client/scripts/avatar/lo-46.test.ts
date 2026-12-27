// Lô ngoại hình bốn mươi sáu (QUYET_DINH_M3 mục 100.4, #2830): kiểu tóc 201-204, mặt 199-202, phụ kiện 183-186, ngoại hình vũ khí 188-191.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { COSMETICS } from "../../../shared/src/cosmetics";
import { composeFrame, frameLayers, LOOKS } from "./compose.mjs";
import { MA_MAT_MOI, MA_TOC_MOI } from "./dau-moi.mjs";
import { MA_MAT_MOI_2, MA_TOC_MOI_2 } from "./dau-moi-2.mjs";
import { DRAWN_DIRS, GENDERS, SHEET_ANIMS, writeLo46 } from "./gen-avatar.mjs";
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
import { MA_KIEM_LO_45, MA_MAT_LO_45, MA_PHU_KIEN_45, MA_TOC_LO_45 } from "./lo-45.mjs";
import * as LO46 from "./lo-46.mjs";
import { MA_KIEM_LO_9, MA_MAT_LO_9, MA_PHU_KIEN_9, MA_TOC_LO_9 } from "./lo-9.mjs";
import { MA_MAT, matTile } from "./mat.mjs";
import { MA_PHU_KIEN_2, phuKienLayer2 } from "./phu-kien-2.mjs";
import { MA_PHU_KIEN_3 } from "./phu-kien-3.mjs";
import { SIZES, skeleton } from "./rig.mjs";
import { MA_SHOP } from "./shop.mjs";
import { theLo46, writeLo46TuLam } from "./the-lo-46.mjs";
import { MA_TOC, tocLay, tocSau, tocTruoc } from "./toc.mjs";

const { KIEM_LO_46, KIEM_LO_46_MAU, MA_KIEM_LO_46, MA_MAT_LO_46, MA_PHU_KIEN_46, MA_TOC_LO_46, PHU_KIEN_46, PHU_KIEN_46_MAU, TOC_LO_46 } = LO46 as any; // prettier-ignore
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
  ...MA_TOC_LO_46,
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
  ...MA_MAT_LO_46,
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
  expect(MA_TOC_LO_46).toEqual([201, 202, 203, 204]);
  expect(MA_KIEM_LO_46).toEqual(["188", "189", "190", "191"]);
  expect(Object.keys(KIEM_LO_46_MAU)).toEqual(MA_KIEM_LO_46);
  expect(MA_MAT_LO_46).toEqual([199, 200, 201, 202]);
  expect(MA_PHU_KIEN_46).toEqual(["183", "184", "185", "186"]);
  expect(Object.keys(PHU_KIEN_46_MAU)).toEqual(MA_PHU_KIEN_46);
  for (const [o, ds] of [
    ["hair", MA_TOC_LO_46],
    ["weaponSkin", MA_KIEM_LO_46.map(Number)],
    ["face", MA_MAT_LO_46],
    ["accessory", MA_PHU_KIEN_46.map(Number)],
  ] as const)
    for (const c of COSMETICS.filter((k) => k.slot === o)) expect(ds).not.toContain(c.code);
  for (const g of ["nam", "nu"])
    expect(Object.values(TOC_LO_46).filter((d: any) => d.cho === g)).toHaveLength(2);
  const id = [...Object.values(KIEM_LO_46), ...Object.values(PHU_KIEN_46)].map((d: any) => d.id);
  expect(new Set([...id, ...COSMETICS.map((c) => c.id)]).size).toBe(id.length + COSMETICS.length);
});

describe("kiểu tóc 201-204", () => {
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
      for (const m of MA_TOC_LO_46)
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
        for (const m of MA_TOC_LO_46) {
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
    for (const m of MA_TOC_LO_46) {
      const mon = (p: Diem[]) => rong(cua(p, "GOLD", "WHITE", "SUB").filter((q) => q[1] < -S.headR * 0.9)); // prettier-ignore
      const thang = mon(truoc(S, m));
      expect(mon(truoc(S, m, "down_right")), `${m} trước`).toBeGreaterThan(thang * 0.5);
      expect(mon(dau(S, tocLay(S, "up_right", 0, m))), `${m} sau`).toBeGreaterThan(thang * 0.5);
    }
  });

  it.each(CO)("%s: góc chéo: bảo toàn khối cá sấu, dương cầm, máy bay, lồng chim", (_i, S) => {
    const rongC = (p: Diem[]) => Math.max(...hang(p, 0)) - Math.min(...hang(p, 0));
    for (const lay of [
      (m: number, d: boolean) => truoc(S, m, d ? "down_right" : "down"),
      (m: number, d: boolean) => dau(S, tocLay(S, d ? "up_right" : "up", 0, m)),
    ]) {
      const mon = (m: number, d: boolean) => cua(lay(m, d), "GOLD", "WHITE", "SUB");
      for (const m of MA_TOC_LO_46) {
        const [cheo, thang] = [mon(m, true), mon(m, false)];
        expect(rongC(cheo), `${m}: không phình`).toBeLessThanOrEqual(rongC(thang));
        expect(cheo.length, `${m}: đủ khối`).toBeGreaterThan(thang.length * 0.85);
      }
    }
  });
  // M báo ở #3283: TOC-184 (lô trước) từng có một chấm sẫm lơ lửng
  it.each(CO)("%s: góc chéo và nhìn thẳng: tóc liền một khối, không chấm rời", (_i, S) => {
    for (const m of MA_TOC_LO_46) {
      for (const d of ["down", "down_right", "right"])
        expect(cum(truoc(S, m, d)), `${m} ${d}`).toBe(1);
      for (const d of ["up_right", "up"])
        expect(cum(dau(S, tocLay(S, d, 0, m))), `${m} ${d}`).toBe(1);
    }
  });

  it.each(CO)("%s: không kiểu nào che mắt của mặt nào", (_i, S) => {
    for (const d of ["down", "right"])
      for (const t of MA_TOC_LO_46) {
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
      const muc = (p: Diem[], y: number) => p.filter((q) => q[1] === y);
      // 201: đầu cá sấu màu phụ; trước có hai mắt vàng lồi trên đỉnh, hai lỗ mũi, miệng sẫm ngang kẹp giữa hai hàm răng, sau có ba hàng gai vàng
      const cs = lay(201);
      const [daC, vaC, raC, saC] = [
        cua(cs, "SUB"),
        cua(cs, "GOLD"),
        cua(cs, "WHITE"),
        cua(cs, "GRIP"),
      ];
      expect(daC.length, "đầu cá sấu").toBeGreaterThanOrEqual(truocMat ? 79 : 128);
      expect(
        doan(
          cs.filter((q) => !cua([q], "HAIR").length),
          cao(daC),
        ),
        "hai u mắt",
      ).toBe(2);
      if (truocMat) {
        expect([vaC.length, cum(vaC)], "hai mắt vàng").toEqual([10, 2]);
        expect(hang(raC).length, "hai hàm răng").toBe(2);
        for (const y of hang(raC))
          expect(doan(raC, y), `răng rời hàng ${y}`).toBeGreaterThanOrEqual(4);
        const mieng = saC.filter((q) => q[1] === cao(raC) + 1);
        expect(beY(mieng, cao(raC) + 1), "miệng ngang giữa hai hàm").toBe(15);
        const muiC = saC.filter((q) => q[1] > day(vaC) && q[1] < cao(raC));
        expect([muiC.length, cum(muiC)], "hai lỗ mũi").toEqual([4, 2]);
        expect(
          beY(daC, cao(raC) - 1) - beY(daC, day(vaC) + 1),
          "mõm bè hơn trán",
        ).toBeGreaterThanOrEqual(4);
      } else {
        expect([...raC, ...saC], "gáy cá sấu không răng").toEqual([]);
        expect(
          hang(vaC).map((y) => doan(vaC, y)),
          "ba hàng gai",
        ).toEqual([3, 4, 4]);
      }
      // 202: tủ đàn màu phụ; trước có bản nhạc trắng, hàng phím trắng xen sáu phím sẫm rộng nhất, hai bàn đạp vàng, sau là ván lưng chia ô
      const dc = lay(202);
      const [tuD, trD, saD, vaD] = [
        cua(dc, "SUB"),
        cua(dc, "WHITE"),
        cua(dc, "GRIP"),
        cua(dc, "GOLD"),
      ];
      expect(tuD.length, "tủ đàn").toBeGreaterThanOrEqual(truocMat ? 72 : 143);
      if (truocMat) {
        const phim = hang(trD).filter((y) => beY(trD, y) === 15);
        expect(phim.length, "hàng phím").toBe(3);
        expect(
          phim.map((y) => doan(saD, y)),
          "phím sẫm",
        ).toEqual([6, 6, 0]);
        const nhac = trD.filter((q) => q[1] < cao(trD) + 3);
        expect([hang(nhac).length, beY(nhac, cao(nhac))], "bản nhạc").toEqual([3, 9]);
        expect(muc(saD, cao(trD) + 1).length, "nốt nhạc").toBe(5);
        expect([vaD.length, cum(vaD), cao(vaD) > day(trD)], "bàn đạp").toEqual([2, 2, true]);
      } else {
        expect([...trD, ...saD, ...vaD], "lưng đàn trơn").toEqual([]);
        const toi = tuD.filter((q) => q[2] === dai("SUB")[1]);
        expect(hang(toi).filter((y) => doan(toi, y) === 4).length, "nẹp ván lưng").toBe(5);
      }
      // 203: cánh ngang rộng nhất chót trắng, thân màu phụ; trước có kính lái, cánh quạt vàng dựng giữa, sau có đuôi đứng
      const mb = lay(203);
      const [thA, trA, saA, vaA] = [
        cua(mb, "SUB"),
        cua(mb, "WHITE"),
        cua(mb, "GRIP"),
        cua(mb, "GOLD"),
      ];
      const canh = hang(trA).filter((y) => beY(trA, y) >= 15);
      expect(thA.length, "thân máy bay").toBeGreaterThanOrEqual(truocMat ? 74 : 81);
      expect(canh.length, "bề dày cánh").toBe(truocMat ? 4 : 3);
      expect([doan(saA, day(saA)), giuaX(muc(saA, day(saA)))], "hai bánh xe").toEqual([
        2,
        giuaX(thA),
      ]);
      expect(day(saA), "bánh xe dưới cánh").toBeGreaterThan(canh.at(-1) as number);
      if (truocMat) {
        expect([cum(vaA), giuaX(vaA)], "cánh quạt giữa mũi").toEqual([1, giuaX(thA)]);
        expect(hang(vaA).length, "cánh quạt dựng").toBeGreaterThanOrEqual(7);
        const kinh = trA.filter((q) => q[1] < (canh[0] as number));
        expect(
          [kinh.length, saA.filter((q) => q[1] < (canh[0] as number)).length],
          "kính lái",
        ).toEqual([7, 3]);
      } else {
        expect(vaA, "sau không cánh quạt").toEqual([]);
        expect((canh[0] as number) - cao(thA), "đuôi đứng").toBeGreaterThanOrEqual(5);
        expect(beY(thA, cao(thA)), "đuôi nhọn").toBeLessThanOrEqual(3);
      }
      // 204: lồng nan vàng có quai; trước thấy lòng sẫm với một con chim ngực trắng, sau phủ khăn màu phụ viền trắng
      const lc = lay(204);
      const [naL, saL, chL, trL] = [
        cua(lc, "GOLD"),
        cua(lc, "GRIP"),
        cua(lc, "SUB"),
        cua(lc, "WHITE"),
      ];
      expect(naL.length, "nan lồng").toBeGreaterThanOrEqual(truocMat ? 64 : 36);
      expect(cao(naL), "quai trên cùng").toBe(cao([...naL, ...saL, ...chL]));
      expect(beY(naL, day(naL)), "đế lồng").toBeGreaterThanOrEqual(13);
      if (truocMat) {
        expect(Math.max(...hang(saL).map((y) => doan(saL, y))), "bốn khe giữa năm nan").toBe(4);
        expect(saL.length, "lòng lồng").toBeGreaterThanOrEqual(35);
        expect([cum([...chL, ...trL]), trL.length], "chim trong lồng").toEqual([1, 3]);
        expect(chL.length, "mình chim").toBeGreaterThanOrEqual(12);
        expect(
          hang(chL, 0).every((x) => x > Math.min(...hang(naL, 0)) && x < Math.max(...hang(naL, 0))),
          "chim nằm trong nan",
        ).toBe(true);
      } else {
        expect(chL.length, "khăn phủ").toBeGreaterThanOrEqual(57);
        expect([hang(trL).length, beY(trL, cao(trL))], "viền khăn").toEqual([1, 13]);
        expect(saL.length, "khe dưới khăn").toBe(8);
        expect(cao(saL) > day(trL) && day(chL) <= day(trL), "nan ló dưới khăn").toBe(true);
      }
    }
  });
});

describe("khuôn mặt 199-202", () => {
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
        for (const m of MA_MAT_LO_46) {
          expect(cua(mat(S, m, d), "EYE").length + cua(mat(S, m, d), "GRIP", "GOLD", "LIP").length, `${m} ${d}`).toBeGreaterThan(0); // prettier-ignore
          expect(cua(mat(S, m, d, 1), "EYE"), `${m} ${d}`).toEqual([]);
          for (const q of [...mat(S, m, d), ...mat(S, m, d, 1)]) expect(ok.has(q[2])).toBe(true);
          expect(
            [...co(m)].filter((k) => !goc.has(k)),
            `mặt ${m} ${d}`,
          ).toEqual([]);
        }
      }
      for (const m of MA_MAT_LO_46) expect(mat(S, m, "up")).toEqual([]);
    },
  );

  it.each(CO)("%s: nét riêng: xoáy ốc / tia chớp / dơi / lưới thoi", (_i, S) => {
    const max = (p: Diem[], i: 0 | 1) => Math.max(...p.map((q) => q[i]));
    const min = (p: Diem[], i: 0 | 1) => Math.min(...p.map((q) => q[i]));
    const thuong = mat(S, 1);
    // bốn mặt nạ kín chừa đúng tròng mắt ở mọi hướng
    for (const m of MA_MAT_LO_46)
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
    // 199: một dải đỏ xoáy trên nền trắng: quay nửa vòng thì đỏ thành trắng, hoa văn không cân hai bên
    const xo = mat(S, 199);
    const [doX, trX] = [cua(xo, "LIP"), trangN(xo)];
    expect(doX.length, "dải đỏ").toBeGreaterThanOrEqual(40);
    expect(trX.length, "nền trắng").toBeGreaterThanOrEqual(48);
    const mauX = new Map([
      ...doX.map((q) => [`${q[0]},${q[1]}`, 1] as const),
      ...trX.map((q) => [`${q[0]},${q[1]}`, 0] as const),
    ]);
    const doiX = [...mauX].flatMap(([k, m]) => {
      const [x, y] = k.split(",").map(Number) as [number, number];
      const v = mauX.get(`${-1 - x},${1 - y}`);
      return v === undefined ? [] : [v !== m];
    });
    expect(doiX.length, "cặp đối tâm").toBeGreaterThanOrEqual(72);
    expect(doiX.filter(Boolean).length / doiX.length, "xoáy nửa vòng đổi màu").toBeGreaterThan(
      0.85,
    );
    expect(
      Math.max(...hang(doX).map((y) => doanN(doX, y))),
      "cắt ngang gặp nhiều vòng",
    ).toBeGreaterThanOrEqual(2);
    // 200: nền thép sẫm một sắc, một tia vàng liền từ trán xuống cằm, gấp khúc ở hàng rộng nhất
    const tc = mat(S, 200);
    const [chT, neT] = [cua(tc, "GOLD"), cua(tc, "STEEL")];
    expect(neT.length, "nền thép").toBeGreaterThanOrEqual(52);
    expect(
      neT.every((q) => q[2] === dai("STEEL")[3]),
      "nền một sắc",
    ).toBe(true);
    expect([cum(chT), min(chT, 1), max(chT, 1)], "tia liền từ trán tới cằm").toEqual([
      1,
      min(tc, 1),
      max(tc, 1),
    ]);
    const beT = (y: number) => chT.filter((q) => q[1] === y);
    const gapT = hang(chT).reduce((a, b) => (beT(b).length > beT(a).length ? b : a));
    expect(beT(gapT).length, "khúc gập ngang").toBeGreaterThanOrEqual(7);
    expect(tb(beT(min(chT, 1)), 0) - tb(beT(gapT - 1), 0), "khúc trên xiên").toBeGreaterThanOrEqual(
      2.5,
    );
    expect(tb(beT(gapT + 1), 0) - tb(beT(max(chT, 1)), 0), "khúc dưới xiên").toBeGreaterThanOrEqual(
      1,
    );
    // 201: bóng dơi sẫm trên nền trắng: hai tai rời, cánh ra tới hai mép, mép dưới lượn, cằm trắng
    const bd = mat(S, 201);
    const [doB, trB] = [cua(bd, "GRIP"), trangN(bd)];
    expect(doB.length, "bóng dơi").toBeGreaterThanOrEqual(56);
    expect(
      doB.every((q) => q[2] === dai("GRIP")[3]),
      "bóng một sắc",
    ).toBe(true);
    expect([cum(doB), doanN(doB, min(doB, 1))], "hai tai trên một bóng").toEqual([1, 2]);
    expect(max(doB, 0) - min(doB, 0), "sải cánh hết mặt").toBe(max(bd, 0) - min(bd, 0));
    expect(
      Math.max(
        ...hang(doB)
          .filter((y) => y > max(mucM, 1))
          .map((y) => doanN(doB, y)),
      ),
      "mép cánh lượn",
    ).toBeGreaterThanOrEqual(3);
    const cot = (i: number) =>
      max(
        doB.filter((q) => Math.floor(lech(q)) === i),
        1,
      );
    expect([cot(4) > cot(3), cot(4) > cot(5)], "mũi cánh thò xuống giữa hai khoé").toEqual([
      true,
      true,
    ]);
    expect(max(trB, 1), "cằm trắng").toBeGreaterThan(max(doB, 1));
    expect(trB.filter((q) => q[1] < min(mucM, 1)).length, "trán trắng").toBeGreaterThanOrEqual(18);
    for (const p of [doB, trB]) doiXung(p, "dơi");
    // 202: lưới thoi đỏ trắng: dời chéo hai điểm thì đổi màu, đốm vàng rời ở giao điểm
    const lt = mat(S, 202);
    const [doL, trL, naL] = [cua(lt, "LIP"), trangN(lt), cua(lt, "GOLD")];
    expect(Math.min(doL.length, trL.length), "thoi đỏ và trắng").toBeGreaterThanOrEqual(36);
    expect([naL.length, cum(naL)], "đốm rời").toEqual([cum(naL), naL.length]);
    expect(naL.length, "đốm vàng").toBeGreaterThanOrEqual(12);
    const laL = (p: Diem[], x: number, y: number) => p.some((q) => q[0] === x && q[1] === y);
    for (const [a, b] of [
      [doL, trL],
      [trL, doL],
    ] as const)
      for (const q of a)
        expect(laL(a, q[0] + 2, q[1] + 2), `thoi (${q[0]},${q[1]}) ${b.length}`).toBe(false);
  });
});

describe("phụ kiện 183-186", () => {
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
              const moi = MA_PHU_KIEN_46.map((m: string) => ve(S, m, g, d, a, f)) as Diem[][];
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
                ...MA_PHU_KIEN_45,
              ].map((m) => ve(S, m, g, d, a, f)); // prettier-ignore
              const het = [...cu, ...moi].map((p) => JSON.stringify(p));
              expect(new Set(het).size).toBe(f ? 4 : 180);
              moi.forEach((p, i) => {
                const nhan = `${MA_PHU_KIEN_46[i]} ${g} ${d} ${a} ${f}`;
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

  it.each(CO)("%s: chéo sau: chim mỏ lớn không che bàn tay giơ lên khi bổ", (_i, S) => {
    for (const g of GENDERS)
      for (const m of ["186"]) {
        // mọi khung động tác: chim ở nguyên bên trái, đổi bên giữa đòn thì che bàn tay đang giơ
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

  it.each(CO)("%s: nét riêng: chuột lang nước / thú ăn kiến / bò rừng / chim mỏ lớn", (_i, S) => {
    const thap = (p: Diem[]) => Math.max(...p.map((q) => q[1]));
    for (const g of GENDERS)
      for (const d of DRAWN_DIRS) {
        const nhan = `${g} ${d}`;
        const J = skeleton(S, g, d, "idle", 0) as any;
        const nhip = (m: string) => [0, 1, 2, 3, 4, 5].map((f) => ve(S, m, g, d, "walk", f));
        for (const m of MA_PHU_KIEN_46)
          expect(new Set(nhip(m).map((p) => JSON.stringify(p))).size, `${m} ${nhan}: động theo nhịp`).toBeGreaterThan(1); // prettier-ignore
        const cao = (p: Diem[]) => Math.min(...p.map((q) => q[1]));
        const day = (p: Diem[]) => Math.max(...p.map((q) => q[1]));
        const xaNg = (p: Diem[]) => Math.abs(tb(p, 0) - J.hipC.x);
        const daiNhip = (m: string, f: (p: Diem[]) => number) => {
          const v = nhip(m).map(f);
          return Math.max(...v) - Math.min(...v);
        };
        // ba con vật sát đất, đầu quay ra ngoài hoặc theo chiều đi
        for (const m of ["183", "184", "185"])
          expect(thap(ve(S, m, g, d)), `${m} ${nhan}`).toBeGreaterThanOrEqual(S.ground - 2);
        const huong = (truoc_: Diem[], sau_: Diem[], ten: string) => {
          if (d !== "right")
            expect(xaNg(truoc_), `${nhan}: ${ten} quay ra`).toBeGreaterThan(xaNg(sau_));
          else expect(tb(truoc_, 0), `${nhan}: ${ten} theo chiều đi`).toBeGreaterThan(tb(sau_, 0));
        };
        const kep = (p: Diem[], q: Diem) =>
          [-1, 1].every((h) => p.some((v) => v[1] === q[1] && (v[0] - q[0]) * h > 0));
        // 183: thân dài màu chính, quả cam màu phụ đội trên đầu, mõm trắng, một mắt sẫm
        const cl = ve(S, "183", g, d);
        const [thC, caC, moC] = [cua(cl, "MAIN"), cua(cl, "SUB"), cua(cl, "WHITE")];
        expect(thC.length, `${nhan}: thân chuột lang`).toBeGreaterThanOrEqual(66);
        expect(hang(thC, 0).length - hang(thC).length, `${nhan}: thân dài`).toBeGreaterThanOrEqual(
          6,
        );
        expect([caC.length, cum(caC)], `${nhan}: quả cam`).toEqual([4, 1]);
        expect(day(caC), `${nhan}: cam đội trên đầu`).toBeLessThan(cao(thC));
        expect([moC.length, cum(moC)], `${nhan}: mõm trắng`).toEqual([3, 1]);
        expect(
          cua(cl, "GRIP").filter((q) => kep(thC, q) && q[1] === cao(thC) + 1).length,
          `${nhan}: mắt chuột lang`,
        ).toBe(1);
        huong(moC, thC, "mõm chuột lang");
        huong(caC, thC, "quả cam");
        // 184: mõm mảnh chìa phía trước, vệt trắng ở vai, đuôi màu phụ to phía sau dựng lên hạ xuống
        const ak = ve(S, "184", g, d);
        const [thK, duK, veK] = [cua(ak, "MAIN"), cua(ak, "SUB"), cua(ak, "WHITE")];
        expect(thK.length, `${nhan}: thân thú ăn kiến`).toBeGreaterThanOrEqual(40);
        expect(duK.length, `${nhan}: đuôi xù`).toBeGreaterThanOrEqual(11);
        expect(cum(duK), `${nhan}: đuôi liền`).toBe(1);
        expect([veK.length, cum(veK)], `${nhan}: vệt vai`).toEqual([4, 1]);
        const phiaK = Math.sign(tb(thK, 0) - tb(duK, 0));
        const muiK = thK.filter((q) => (q[0] - tb(veK, 0)) * phiaK > 4);
        expect(muiK.length, `${nhan}: mõm dài`).toBeGreaterThanOrEqual(5);
        expect(
          daiNhip("184", (p) => cao(cua(p, "SUB"))),
          `${nhan}: đuôi phe phẩy`,
        ).toBeGreaterThanOrEqual(1);
        expect(cao(duK), `${nhan}: đuôi cao hơn lưng`).toBeLessThan(cao(thK));
        huong(thK, duK, "đầu thú ăn kiến");
        // 185: bướu và bờm màu phụ ở nửa trước cao hơn mông màu chính, sừng trắng, viền kín cả hai khung
        for (const br of [ve(S, "185", g, d), ...nhip("185")]) {
          const [moR, boR, suR] = [cua(br, "MAIN"), cua(br, "SUB"), cua(br, "WHITE")];
          expect(moR.length, `${nhan}: mình bò rừng`).toBeGreaterThanOrEqual(33);
          expect(boR.length, `${nhan}: bờm`).toBeGreaterThanOrEqual(54);
          expect(cao(moR) - cao(boR), `${nhan}: bướu cao`).toBeGreaterThanOrEqual(2);
          const sung = suR.filter((q) => q[1] < cao(suR) + 3);
          expect([sung.length, cum(sung), suR.length], `${nhan}: sừng vểnh, một mắt`).toEqual([
            3, 1, 4,
          ]);
          expect(hang(sung, 0).length < hang(sung).length, `${nhan}: sừng dựng`).toBe(true);
          expect(
            Math.abs(tb(sung, 0) - tb(moR, 0)),
            `${nhan}: sừng ở đầu xa`,
          ).toBeGreaterThanOrEqual(10.3);
          for (const q of [...moR, ...boR])
            for (const h of [-1, 1])
              expect(
                br.some((v) => v[1] === q[1] && v[0] === q[0] + h),
                `${nhan}: hở viền (${q[0]},${q[1]})`,
              ).toBe(true);
        }
        expect(
          daiNhip("185", (p) => cao(cua(p, "SUB"))),
          `${nhan}: bò gật`,
        ).toBeGreaterThanOrEqual(1);
        huong(cua(ve(S, "185", g, d), "SUB"), cua(ve(S, "185", g, d), "MAIN"), "đầu bò rừng");
        // 186: mình màu chính, yếm trắng, mỏ màu phụ dài ở phía ngoài, vỗ cánh
        const daiN = (f: (p: Diem[]) => number) => daiNhip("186", f);
        for (const cm of [ve(S, "186", g, d), ...nhip("186")]) {
          const [miM, yeM, moM] = [cua(cm, "MAIN"), cua(cm, "WHITE"), cua(cm, "SUB")];
          const ngoai = d === "right" ? -1 : 1;
          expect(miM.length, `${nhan}: mình chim`).toBeGreaterThanOrEqual(26);
          expect(yeM.length, `${nhan}: yếm trắng`).toBeGreaterThanOrEqual(5);
          expect(cum(yeM), `${nhan}: yếm liền`).toBe(1);
          expect([moM.length, cum(moM), hang(moM, 0).length], `${nhan}: mỏ dài`).toEqual([7, 1, 3]);
          expect(
            moM.every((q) => miM.every((v) => (q[0] - v[0]) * ngoai > 0)),
            `${nhan}: mỏ phía ngoài`,
          ).toBe(true);
          expect(
            cua(cm, "GRIP").filter((q) => q[1] === cao(moM) && kep([...miM, ...yeM], q)).length,
            `${nhan}: mắt chim`,
          ).toBe(1);
        }
        expect(
          daiN((p) => cao(cua(p, "MAIN")) - cao(cua(p, "SUB"))),
          `${nhan}: vỗ cánh`,
        ).toBeGreaterThanOrEqual(1);
        // mỏ quay ra ngoài và không bị đầu hay tóc che trên ảnh GHÉP
        for (const h of [d, "down_right", "up_right"])
          for (const f of [0, 3]) {
            const L = { ...(LOOKS as any)[g], toc: 12, kiem: null };
            const [co, khong] = [{ phuKien: "186" }, {}].map((p) => composeFrame(S, { ...L, ...p }, h, "walk", f)) as [any, any]; // prettier-ignore
            const lop = ve(S, "186", g, h, "walk", f);
            const Jh = skeleton(S, g, h, "walk", f) as any;
            const ben = Math.sign(tb(lop, 0) - Jh.headAnchor.x);
            expect(
              (tb(cua(lop, "SUB"), 0) - tb(cua(lop, "MAIN"), 0)) * ben,
              `${nhan} ${h}: mỏ quay ra`,
            ).toBeGreaterThan(3);
            const thay = (q: Diem) => [0, 1, 2, 3].some((k) => co.data[(q[1] * co.w + q[0]) * 4 + k] !== khong.data[(q[1] * co.w + q[0]) * 4 + k]); // prettier-ignore
            expect(cua(lop, "SUB", "WHITE").every(thay), `${nhan} ${h}: thấy trọn mỏ và yếm`).toBe(
              true,
            );
            // chót cánh phía trong được khuất sau tóc, mình chim thì không
            const minh = cua(lop, "MAIN");
            expect(
              minh.filter(thay).length / minh.length,
              `${nhan} ${h}: thấy mình chim`,
            ).toBeGreaterThan(0.85);
          }
        expect(thap(ve(S, "186", g, d)), nhan).toBeLessThan(J.hipC.y);
      }
  });
});

describe("ngoại hình vũ khí 188-191", () => {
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
        ...MA_KIEM_LO_46,
      ];
      expect(new Set(het.map((m) => JSON.stringify(o(S, m)))).size).toBe(het.length);
      for (const m of MA_KIEM_LO_46) {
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

  it.each(CO)("%s: nét riêng: ống tiêm / cà vạt / chân nhái / phích cắm", (_i, S) => {
    const max = (p: Diem[], i: 0 | 1) => Math.max(...p.map((q) => q[i]));
    const min = (p: Diem[], i: 0 | 1) => Math.min(...p.map((q) => q[i]));
    const rong = (p: Diem[]) => max(p, 1) - min(p, 1) + 1;
    const o0 = (m: string) => o(S, m).filter((q) => q[0] > 0);
    const beX = (p: Diem[], x: number) => p.filter((q) => q[0] === x).length;
    // 188: kim thép mảnh ở chót, đầu nối, thuốc màu chính rồi ống trắng, tay đẩy bè phía tay
    const ot = o0("188");
    const [kiO, thO, trO, phO] = [
      cua(ot, "STEEL"),
      cua(ot, "MAIN"),
      cua(ot, "WHITE"),
      cua(ot, "SUB"),
    ];
    expect(rong(kiO), "kim mảnh").toBe(2);
    expect(hang(kiO, 0).length, "kim dài").toBeGreaterThanOrEqual(4);
    expect(thO.length, "thuốc").toBeGreaterThanOrEqual(18);
    expect(trO.length, "phần ống trống").toBeGreaterThanOrEqual(12);
    expect(rong(phO) - rong(trO), "tay đẩy bè").toBeGreaterThanOrEqual(2);
    expect(
      min(kiO, 0) > max(thO, 0) && min(thO, 0) > max(trO, 0) && max(trO, 0) > min(phO, 0),
      "thứ tự kim, thuốc, ống",
    ).toBe(true);
    expect(
      phO.some((q) => q[0] > max(thO, 0)),
      "đầu nối kim",
    ).toBe(true);
    // 189: nút thắt màu phụ phía tay, thân loe dần rồi nhọn ở chót, sọc màu phụ chạy chéo
    const cv = o0("189");
    const [thV, soV] = [cua(cv, "MAIN"), cua(cv, "SUB")];
    const vV = [...thV, ...soV];
    const xV = hang(vV, 0);
    const rongV = xV.reduce((a, b) => (beX(vV, b) >= beX(vV, a) ? b : a));
    expect(thV.length, "thân cà vạt").toBeGreaterThanOrEqual(29);
    expect(soV.length, "nút và sọc").toBeGreaterThanOrEqual(37);
    expect(rongV, "phình ở nửa chót").toBeGreaterThan((max(vV, 0) + min(vV, 0)) / 2);
    expect(beX(vV, rongV) - beX(vV, max(vV, 0)), "chót nhọn").toBeGreaterThanOrEqual(6);
    const than0 = min(
      thV.filter((q) => q[2] !== dai("MAIN")[3]),
      0,
    );
    expect(beX(vV, rongV) - beX(vV, than0), "thân loe").toBeGreaterThanOrEqual(2);
    expect(
      xV.filter((x) => thV.some((q) => q[0] === x) && soV.some((q) => q[0] === x)).length,
      "sọc chéo",
    ).toBeGreaterThanOrEqual(8);
    // 190: túi xỏ chân màu phụ, phiến loe rộng nhất ở chót, chót khía đuôi cá, hai gân sẫm chạy dọc
    const cn = o0("190");
    const [phN, tuN] = [cua(cn, "MAIN"), cua(cn, "SUB")];
    const xN = max(phN, 0);
    expect(tuN.length, "túi xỏ chân").toBeGreaterThanOrEqual(24);
    expect(phN.length, "phiến").toBeGreaterThanOrEqual(62);
    expect(min(phN, 0), "phiến ngoài túi").toBeGreaterThan(max(tuN, 0));
    const rongN = (x: number) => rong(phN.filter((q) => q[0] === x));
    expect(rongN(xN) - rongN(min(phN, 0) + 1), "loe về chót").toBeGreaterThanOrEqual(2);
    expect(doan(phN, xN, 0), "khía đuôi cá").toBe(2);
    const ganN = phN.filter((q) => q[2] === dai("MAIN")[2]);
    expect(hang(ganN), "hai gân").toEqual([-2, 1]);
    expect(hang(ganN, 0).length, "gân dài").toBeGreaterThanOrEqual(6);
    // 191: hai chấu thép song song hở giữa, mặt phích màu phụ bè nhất, thân màu chính thon về dây
    const pc = o0("191");
    const [chP, maP, thP] = [cua(pc, "STEEL"), cua(pc, "SUB"), cua(pc, "MAIN")];
    expect(
      hang(chP, 0)
        .map((x) => doan(chP, x, 0))
        .every((n) => n === 2),
      "hai chấu",
    ).toBe(true);
    expect(hang(chP, 0).length, "chấu dài").toBeGreaterThanOrEqual(4);
    expect(
      chP.every((q) => q[1] !== 0 && q[1] !== -1),
      "khe giữa hai chấu",
    ).toBe(true);
    expect(
      min(chP, 0) > max(maP, 0) && max(maP, 0) > max(thP, 0),
      "thứ tự chấu, mặt phích, thân",
    ).toBe(true);
    expect(rong(maP) - rong(chP), "mặt phích bè hơn chấu").toBeGreaterThanOrEqual(4);
    expect(thP.length, "thân phích").toBeGreaterThanOrEqual(26);
    expect(
      beX(thP, max(thP, 0)) - beX(thP, max(thP, 0) - 2),
      "thân thon về dây",
    ).toBeGreaterThanOrEqual(2);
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
        for (const m of MA_KIEM_LO_46)
          if (
            mang(
              composeFrame(S, { ...LOOKS.nam, kiem: m, kiemMau: KIEM_LO_46_MAU[m] }, d, a, f, P),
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
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "lo-46-"));
  try {
    writeLo46(path.join(dir, "lop"));
    for (const S of SZ) {
      const [a, b] = [path.join(dir, "lop", S.id), repo(`docs/art/ngoai-hinh/lo-46/${S.id}`)];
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
    writeLo46TuLam(dir);
    const doc = (d: string) => JSON.parse(fs.readFileSync(path.join(d, "manifest.json"), "utf-8"));
    const [moi, cu] = [doc(dir), doc(repo("docs/art/tu-lam"))];
    const the = theLo46() as any[];
    expect(the.map((t) => t.ma)).toEqual([
      ...MA_TOC_LO_46.map((m: number) => `TOC-${m}`),
      ...MA_MAT_LO_46.map((m: number) => `MAT-${m}`),
      ...MA_PHU_KIEN_46.map((m) => `PK-${m}`),
      ...MA_KIEM_LO_46.map((m: string) => `VK-${m.padStart(2, "0")}`),
    ]);
    for (const t of the) {
      expect(cu.ma[t.ma]).toEqual(moi.ma[t.ma]);
      expect(t.chu_thich.length, t.ma).toBeLessThanOrEqual(200);
      expect(t.chu_thich).not.toContain("undefined");
      expect(
        fs
          .readFileSync(repo(`docs/art/tu-lam/${t.ma}/T.png`))
          .equals(fs.readFileSync(path.join(dir, t.ma, "T.png"))),
        `${t.ma} lệch: chạy node client/scripts/avatar/the-lo-46.mjs`,
      ).toBe(true);
    }
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
}, 60000);
