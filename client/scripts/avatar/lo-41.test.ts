// Lô ngoại hình bốn mươi mốt (QUYET_DINH_M3 mục 100.4, #2830): kiểu tóc 181-184, mặt 179-182, phụ kiện 163-166, ngoại hình vũ khí 168-171.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { COSMETICS } from "../../../shared/src/cosmetics";
import { composeFrame, frameLayers, LOOKS } from "./compose.mjs";
import { MA_MAT_MOI, MA_TOC_MOI } from "./dau-moi.mjs";
import { MA_MAT_MOI_2, MA_TOC_MOI_2 } from "./dau-moi-2.mjs";
import { DRAWN_DIRS, GENDERS, SHEET_ANIMS, writeLo41 } from "./gen-avatar.mjs";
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
import * as LO41 from "./lo-41.mjs";
import { MA_KIEM_LO_9, MA_MAT_LO_9, MA_PHU_KIEN_9, MA_TOC_LO_9 } from "./lo-9.mjs";
import { MA_MAT, matTile } from "./mat.mjs";
import { MA_PHU_KIEN_2, phuKienLayer2 } from "./phu-kien-2.mjs";
import { MA_PHU_KIEN_3 } from "./phu-kien-3.mjs";
import { SIZES, skeleton } from "./rig.mjs";
import { MA_SHOP } from "./shop.mjs";
import { theLo41, writeLo41TuLam } from "./the-lo-41.mjs";
import { MA_TOC, tocLay, tocSau, tocTruoc } from "./toc.mjs";

const { KIEM_LO_41, KIEM_LO_41_MAU, MA_KIEM_LO_41, MA_MAT_LO_41, MA_PHU_KIEN_41, MA_TOC_LO_41, PHU_KIEN_41, PHU_KIEN_41_MAU, TOC_LO_41 } = LO41 as any; // prettier-ignore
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
  expect(MA_TOC_LO_41).toEqual([181, 182, 183, 184]);
  expect(MA_KIEM_LO_41).toEqual(["168", "169", "170", "171"]);
  expect(Object.keys(KIEM_LO_41_MAU)).toEqual(MA_KIEM_LO_41);
  expect(MA_MAT_LO_41).toEqual([179, 180, 181, 182]);
  expect(MA_PHU_KIEN_41).toEqual(["163", "164", "165", "166"]);
  expect(Object.keys(PHU_KIEN_41_MAU)).toEqual(MA_PHU_KIEN_41);
  for (const [o, ds] of [
    ["hair", MA_TOC_LO_41],
    ["weaponSkin", MA_KIEM_LO_41.map(Number)],
    ["face", MA_MAT_LO_41],
    ["accessory", MA_PHU_KIEN_41.map(Number)],
  ] as const)
    for (const c of COSMETICS.filter((k) => k.slot === o)) expect(ds).not.toContain(c.code);
  for (const g of ["nam", "nu"])
    expect(Object.values(TOC_LO_41).filter((d: any) => d.cho === g)).toHaveLength(2);
  const id = [...Object.values(KIEM_LO_41), ...Object.values(PHU_KIEN_41)].map((d: any) => d.id);
  expect(new Set([...id, ...COSMETICS.map((c) => c.id)]).size).toBe(id.length + COSMETICS.length);
});

describe("kiểu tóc 181-184", () => {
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
      for (const m of MA_TOC_LO_41)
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
        for (const m of MA_TOC_LO_41) {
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
    for (const m of MA_TOC_LO_41) {
      const mon = (p: Diem[]) => rong(cua(p, "GOLD", "WHITE", "SUB").filter((q) => q[1] < -S.headR * 0.9)); // prettier-ignore
      const thang = mon(truoc(S, m));
      expect(mon(truoc(S, m, "down_right")), `${m} trước`).toBeGreaterThan(thang * 0.5);
      expect(mon(dau(S, tocLay(S, "up_right", 0, m))), `${m} sau`).toBeGreaterThan(thang * 0.5);
    }
  });

  it.each(CO)("%s: góc chéo: bảo toàn khối tàu hoả, bể cá, đầu sư tử, ong mật", (_i, S) => {
    const rongC = (p: Diem[]) => Math.max(...hang(p, 0)) - Math.min(...hang(p, 0));
    for (const lay of [
      (m: number, d: boolean) => truoc(S, m, d ? "down_right" : "down"),
      (m: number, d: boolean) => dau(S, tocLay(S, d ? "up_right" : "up", 0, m)),
    ]) {
      const mon = (m: number, d: boolean) => cua(lay(m, d), "GOLD", "WHITE", "SUB");
      for (const m of MA_TOC_LO_41) {
        const [cheo, thang] = [mon(m, true), mon(m, false)];
        expect(rongC(cheo), `${m}: không phình`).toBeLessThanOrEqual(rongC(thang));
        expect(cheo.length, `${m}: đủ khối`).toBeGreaterThan(thang.length * 0.85);
      }
    }
  });
  // M báo ở #3283: TOC-184 từng có một chấm sẫm lơ lửng cạnh cánh
  it.each(CO)("%s: góc chéo và nhìn thẳng: tóc liền một khối, không chấm rời", (_i, S) => {
    for (const m of MA_TOC_LO_41) {
      for (const d of ["down", "down_right", "right"])
        expect(cum(truoc(S, m, d)), `${m} ${d}`).toBe(1);
      for (const d of ["up_right", "up"])
        expect(cum(dau(S, tocLay(S, d, 0, m))), `${m} ${d}`).toBe(1);
    }
  });

  it.each(CO)("%s: không kiểu nào che mắt của mặt nào", (_i, S) => {
    for (const d of ["down", "right"])
      for (const t of MA_TOC_LO_41) {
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
      // 181: thân máy màu phụ, buồng lái cao ở một bên, ống khói sẫm ở bên kia, khói trắng bay trên cùng, bánh vàng rời nhau
      const hx = lay(181);
      const [thanH, khoiW, banhH, samH] = [
        cua(hx, "SUB"),
        cua(hx, "WHITE"),
        cua(hx, "GOLD"),
        cua(hx, "GRIP"),
      ];
      expect(thanH.length, "thân máy").toBeGreaterThanOrEqual(38);
      const xH = giuaX(thanH);
      const nua = (p: Diem[], h: number) => p.filter((q) => (q[0] - xH) * h * ho > 1.5);
      expect(
        cao(nua(thanH, 1)) - cao(nua(thanH, -1)),
        "buồng lái cao hơn nồi hơi",
      ).toBeGreaterThanOrEqual(2);
      const khoiK = khoiW.filter((q) => q[1] < cao(thanH));
      expect(khoiK.length, "khói").toBeGreaterThanOrEqual(17);
      expect(cum(khoiK), "khói liền").toBe(1);
      expect(cao(nua(thanH, 1)) - cao(nua(samH, 1)), "ống khói cao").toBeGreaterThanOrEqual(2);
      const banhD = banhH.filter((q) => q[1] > day(thanH));
      expect(doan(banhD, day(banhD)), "ba bánh rời").toBe(3);
      // 182: bầu nước màu phụ phình ở giữa, miệng hẹp, cá vàng liền một khối trọn trong nước, sỏi rời dưới đáy
      const bc = lay(182);
      const [nuoc, caV, kinhB, samB] = [
        cua(bc, "SUB"),
        cua(bc, "GOLD"),
        cua(bc, "WHITE"),
        cua(bc, "GRIP"),
      ];
      expect(nuoc.length, "nước").toBeGreaterThanOrEqual(67);
      expect(
        beY([...nuoc, ...kinhB], cao(caV)) - beY(nuoc, cao(nuoc)),
        "miệng hẹp hơn bụng",
      ).toBeGreaterThanOrEqual(6);
      const ca = caV.filter((q) => q[1] <= day(nuoc) - 1);
      expect(ca.length, "cá vàng").toBeGreaterThanOrEqual(25);
      expect(cum(ca), "cá liền").toBe(1);
      for (const y of hang(ca)) {
        const [c1, n1] = [ca, nuoc].map((p) => p.filter((q) => q[1] === y).map((q) => q[0])) as [
          number[],
          number[],
        ];
        expect(Math.min(...n1) < Math.min(...c1) && Math.max(...n1) > Math.max(...c1), `cá trong nước hàng ${y}`).toBe(true); // prettier-ignore
      }
      const matCa = samB.filter((q) =>
        [-1, 1].every((i) => ca.some((v) => v[1] === q[1] && v[0] === q[0] + i)),
      );
      expect(matCa.length, "mắt cá").toBe(1);
      expect((giuaX(ca) - matCa[0]![0]) * ho, "đầu cá").toBeGreaterThanOrEqual(2.5);
      const soi = caV.filter((q) => q[1] > day(nuoc));
      expect(soi.length && doan(soi, day(soi)), "sỏi rời dưới nước").toBeGreaterThanOrEqual(2);
      // 183: bờm vàng vây kín mặt vàng, vòng màu phụ tách mặt khỏi bờm, mõm trắng có mũi sẫm; gáy chỉ có bờm
      const st = lay(183);
      const [bom, matS, momS, samS] = [
        cua(st, "GOLD"),
        cua(st, "SUB"),
        cua(st, "WHITE"),
        cua(st, "GRIP"),
      ];
      expect(bom.length, "bờm").toBeGreaterThanOrEqual(truocMat ? 107 : 155);
      expect(doan(bom, cao(bom)), "chót bờm lởm chởm").toBeGreaterThanOrEqual(5);
      if (truocMat) {
        expect(matS.length, "vòng mặt sư tử").toBeGreaterThanOrEqual(26);
        const trongV = bom.filter(([bx, y]) => {
          const v = matS.filter((q) => q[1] === y).map((q) => q[0]);
          return bx > Math.min(...v) && bx < Math.max(...v);
        });
        expect(trongV.length, "mặt vàng trong vòng").toBeGreaterThanOrEqual(32);
        expect(momS.length, "mõm").toBeGreaterThanOrEqual(16);
        for (const y of hang(matS)) {
          const [b1, m1] = [bom, matS].map((p) => p.filter((q) => q[1] === y).map((q) => q[0])) as [
            number[],
            number[],
          ];
          expect(Math.min(...m1) - Math.min(...b1) > 1 && Math.max(...b1) - Math.max(...m1) > 1, `bờm vây hàng ${y}`).toBe(true); // prettier-ignore
        }
        const [matN, muiS] = [
          samS.filter((q) => q[1] <= cao(momS)),
          samS.filter((q) => q[1] > cao(momS) && q[1] < day(momS)),
        ];
        expect(
          [matN, muiS].map((p) => doan(p, cao(p))),
          "hai mắt rồi mũi",
        ).toEqual([2, 1]);
      } else expect([...matS, ...momS, ...samS], "gáy sư tử trơn").toEqual([]);
      // 184: khoang vàng xen sọc sẫm, cánh trắng dựng trên lưng, má màu phụ ở đầu, hai râu
      const on = lay(184);
      const [vangO, canhO, maO, samO] = [
        cua(on, "GOLD"),
        cua(on, "WHITE"),
        cua(on, "SUB"),
        cua(on, "GRIP"),
      ];
      expect(vangO.length, "thân ong").toBeGreaterThanOrEqual(39);
      expect(
        Math.max(...hang(vangO).map((y) => doan(vangO, y))),
        "khoang sọc",
      ).toBeGreaterThanOrEqual(4);
      expect(canhO.length, "cánh").toBeGreaterThanOrEqual(27);
      expect(cao(vangO) - cao(canhO), "cánh trên lưng").toBeGreaterThanOrEqual(4);
      expect(maO.length, "má ong").toBeGreaterThanOrEqual(2);
      expect((giuaX(vangO) - giuaX(maO)) * ho, "đầu ong một bên").toBeGreaterThanOrEqual(4.5);
      expect(doan(samO, cao(samO)), "hai râu").toBe(2);
      expect(cao(samO), "râu vươn trên cánh").toBeLessThan(cao(canhO));
    }
  });
});

describe("khuôn mặt 179-182", () => {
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
        for (const m of MA_MAT_LO_41) {
          expect(cua(mat(S, m, d), "EYE").length + cua(mat(S, m, d), "GRIP", "GOLD", "LIP").length, `${m} ${d}`).toBeGreaterThan(0); // prettier-ignore
          expect(cua(mat(S, m, d, 1), "EYE"), `${m} ${d}`).toEqual([]);
          for (const q of [...mat(S, m, d), ...mat(S, m, d, 1)]) expect(ok.has(q[2])).toBe(true);
          expect(
            [...co(m)].filter((k) => !goc.has(k)),
            `mặt ${m} ${d}`,
          ).toEqual([]);
        }
      }
      for (const m of MA_MAT_LO_41) expect(mat(S, m, "up")).toEqual([]);
    },
  );

  it.each(CO)("%s: nét riêng: cây nấm / ổ khoá / hoa cúc / cá mập", (_i, S) => {
    const max = (p: Diem[], i: 0 | 1) => Math.max(...p.map((q) => q[i]));
    const min = (p: Diem[], i: 0 | 1) => Math.min(...p.map((q) => q[i]));
    const thuong = mat(S, 1);
    // bốn mặt nạ kín chừa đúng tròng mắt ở mọi hướng
    for (const m of MA_MAT_LO_41)
      for (const d of ["down", "right", "down_right"])
        expect(cua(mat(S, m, d), "EYE"), `${m} ${d}: tròng mắt`).toEqual(cua(mat(S, 1, d), "EYE"));
    const mucM = cua(thuong, "EYE");
    const day_ = max(mucM, 1);
    const doiXung = (p: Diem[], ten: string) => {
      for (const q of p) expect(p.some((v) => v[0] === -1 - q[0] && v[1] === q[1]), `${ten} cân (${q[0]},${q[1]})`).toBe(true); // prettier-ignore
    };
    // 179: mũ đỏ tới ngang mắt có đốm trắng, vành sẫm dưới mũ, thân trắng hẹp ở giữa
    const nam = mat(S, 179);
    const [muN, trN, saN] = [cua(nam, "LIP"), cua(nam, "WHITE"), cua(nam, "GRIP")];
    const [domN, thanN] = [trN.filter((q) => q[1] < 0), trN.filter((q) => q[1] > day_)];
    expect(muN.length, "mũ nấm").toBeGreaterThanOrEqual(54);
    expect(max(muN, 1), "mũ ở nửa trên").toBeLessThan(2);
    expect(domN.length, "đốm trán").toBeGreaterThanOrEqual(4);
    expect(
      trN.filter((q) => q[1] === 0 && Math.abs(q[0] + 0.5) > 2.4).length,
      "đốm hai bên",
    ).toBeGreaterThanOrEqual(2);
    expect(thanN.length, "thân nấm").toBeGreaterThanOrEqual(16);
    for (const q of thanN) expect(Math.abs(q[0] + 0.5), "thân hẹp").toBeLessThan(2.7);
    expect(
      saN.filter((q) => q[1] === 2 && q[2] === dai("GRIP")[1]).length,
      "phiến dưới mũ",
    ).toBeGreaterThanOrEqual(4);
    expect(
      saN.filter((q) => q[1] > 2 && Math.abs(q[0] + 0.5) > 2.6).length,
      "nền hai bên thân",
    ).toBeGreaterThanOrEqual(2);
    for (const p of [muN, domN, thanN, saN]) doiXung(p, "cây nấm");
    // 180: lỗ khoá sẫm giữa mặt: đầu tròn, thắt lại rồi xoè xuống, nền vàng bao quanh
    const ok_ = mat(S, 180);
    const [loK, vaK] = [cua(ok_, "GRIP"), cua(ok_, "GOLD")];
    const beK = (y: number) => new Set(loK.filter((q) => q[1] === y).map((q) => q[0])).size;
    const hK = hang(loK);
    expect(loK.length, "lỗ khoá").toBeGreaterThanOrEqual(20);
    expect(vaK.length, "nền vàng").toBeGreaterThanOrEqual(68);
    const that = Math.min(...hK.filter((y) => y > 0).map(beK));
    expect(beK(-1) - that, "đầu tròn").toBeGreaterThanOrEqual(2);
    expect(beK(hK.at(-1)!) - that, "chân xoè").toBeGreaterThanOrEqual(2);
    expect(min(vaK, 1), "vàng phía trên").toBeLessThan(min(loK, 1));
    expect(max(vaK, 1), "vàng phía dưới").toBeGreaterThan(max(loK, 1));
    for (const p of [loK, vaK]) doiXung(p, "ổ khoá");
    // 181: nhuỵ vàng gọn giữa mặt, cánh trắng toả ra cách nhau bằng khe sẫm
    const hc = mat(S, 181);
    const [nhuy, canhH, kheH] = [cua(hc, "GOLD"), cua(hc, "WHITE"), cua(hc, "GRIP")];
    expect(nhuy.length, "nhuỵ").toBeGreaterThanOrEqual(12);
    for (const q of nhuy) expect(Math.hypot(q[0] + 0.5, q[1] - 0.5), "nhuỵ gọn").toBeLessThan(2);
    expect(canhH.length, "cánh cúc").toBeGreaterThanOrEqual(46);
    expect(kheH.length, "khe cánh").toBeGreaterThanOrEqual(32);
    // đi nửa vòng dưới ở ngoài nhuỵ: gặp nhiều cánh rời nhau
    const duoiH = max(canhH, 1) - 1;
    expect(doan(canhH, duoiH), "cánh rời").toBeGreaterThanOrEqual(3);
    for (const p of [nhuy, kheH]) doiXung(p, "hoa cúc");
    // 182: da xám ở trên, miệng đỏ ba hàng, răng trắng so le giữa hàm trên và hàm dưới
    const cm = mat(S, 182);
    const [daM, mieng, trM] = [cua(cm, "STEEL"), cua(cm, "LIP"), cua(cm, "WHITE")];
    expect(daM.length, "da xám").toBeGreaterThanOrEqual(70);
    expect(max(daM, 1), "da trên miệng").toBeLessThan(max(mieng, 1));
    expect(hang(mieng).length, "miệng ba hàng").toBe(3);
    const [y0, y1, y2] = hang(mieng) as [number, number, number];
    expect(mieng.length, "miệng đỏ").toBeGreaterThanOrEqual(12);
    expect(
      trM.filter((q) => q[1] === y1 && Math.abs(q[0] + 0.5) < 4),
      "họng không răng",
    ).toEqual([]);
    const rang = [y0, y2].map((y) =>
      trM.filter((q) => q[1] === y && Math.abs(q[0] + 0.5) < 4.5).map((q) => q[0]),
    );
    expect(
      rang[0]!.filter((x) => rang[1]!.includes(x)),
      "răng so le",
    ).toEqual([]);
    expect(rang[0]!.length, "răng trên").toBeGreaterThanOrEqual(4);
    expect(rang[1]!.length, "răng dưới").toBeGreaterThanOrEqual(2);
    for (const p of [daM, mieng]) doiXung(p, "cá mập");
  });
});

describe("phụ kiện 163-166", () => {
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
              const moi = MA_PHU_KIEN_41.map((m: string) => ve(S, m, g, d, a, f)) as Diem[][];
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
              ].map((m) => ve(S, m, g, d, a, f)); // prettier-ignore
              const het = [...cu, ...moi].map((p) => JSON.stringify(p));
              expect(new Set(het).size).toBe(f ? 4 : 160);
              moi.forEach((p, i) => {
                const nhan = `${MA_PHU_KIEN_41[i]} ${g} ${d} ${a} ${f}`;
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

  it.each(CO)("%s: chéo sau: cá chuồn không che bàn tay giơ lên khi bổ", (_i, S) => {
    for (const g of GENDERS)
      for (const m of ["166"]) {
        // mọi khung động tác: cá chuồn ở nguyên bên trái, đổi bên giữa đòn thì che bàn tay đang giơ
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

  it.each(CO)("%s: nét riêng: sói con / dê con / moóc con / cá chuồn", (_i, S) => {
    const thap = (p: Diem[]) => Math.max(...p.map((q) => q[1]));
    for (const g of GENDERS)
      for (const d of DRAWN_DIRS) {
        const nhan = `${g} ${d}`;
        const J = skeleton(S, g, d, "idle", 0) as any;
        const nhip = (m: string) => [0, 1, 2, 3, 4, 5].map((f) => ve(S, m, g, d, "walk", f));
        for (const m of MA_PHU_KIEN_41)
          expect(new Set(nhip(m).map((p) => JSON.stringify(p))).size, `${m} ${nhan}: động theo nhịp`).toBeGreaterThan(1); // prettier-ignore
        const cao = (p: Diem[]) => Math.min(...p.map((q) => q[1]));
        const xaNg = (p: Diem[]) => Math.abs(tb(p, 0) - J.hipC.x);
        const daiNhip = (m: string, f: (p: Diem[]) => number) => {
          const v = nhip(m).map(f);
          return Math.max(...v) - Math.min(...v);
        };
        // ba con vật sát đất, đầu quay ra ngoài hoặc theo chiều đi
        for (const m of ["163", "164", "165"])
          expect(thap(ve(S, m, g, d)), `${m} ${nhan}`).toBeGreaterThanOrEqual(S.ground - 2);
        const huong = (truoc_: Diem[], sau_: Diem[], ten: string) => {
          if (d !== "right")
            expect(xaNg(truoc_), `${nhan}: ${ten} quay ra`).toBeGreaterThan(xaNg(sau_));
          else expect(tb(truoc_, 0), `${nhan}: ${ten} theo chiều đi`).toBeGreaterThan(tb(sau_, 0));
        };
        // 163: hai tai nhọn, mõm trắng và ức màu phụ phía trước, đuôi nhấc cao phía sau
        const so = ve(S, "163", g, d);
        const [longS, ucS, momL] = [cua(so, "MAIN"), cua(so, "SUB"), cua(so, "WHITE")];
        expect(longS.length, `${nhan}: lông sói`).toBeGreaterThanOrEqual(45);
        expect(ucS.length, `${nhan}: ức`).toBeGreaterThanOrEqual(6);
        expect(momL.length, `${nhan}: mõm`).toBeGreaterThanOrEqual(4);
        expect(doan(cua(so, "GRIP"), cao(so)), `${nhan}: hai tai nhọn`).toBe(2);
        huong(momL, longS, "mõm sói");
        huong(ucS, longS, "ức sói");
        const chieuS = Math.sign(tb(momL, 0) - tb(longS, 0));
        const duoiS = longS.filter((q) => (q[0] + 0.5 - tb(longS, 0)) * chieuS < -4);
        expect(tb(longS, 1) - cao(duoiS), `${nhan}: đuôi nhấc cao`).toBeGreaterThanOrEqual(2.4);
        // 164: mình trắng, sừng vàng cong trên đầu, chòm râu màu chính dưới mõm
        const de = ve(S, "164", g, d);
        const [longD, rauD, sungD] = [cua(de, "WHITE"), cua(de, "MAIN"), cua(de, "GOLD")];
        expect(longD.length, `${nhan}: lông dê`).toBeGreaterThanOrEqual(42);
        expect(sungD.length, `${nhan}: sừng`).toBeGreaterThanOrEqual(8);
        expect(cao(longD) - cao(sungD), `${nhan}: sừng trên đầu`).toBeGreaterThanOrEqual(3);
        expect(rauD.length, `${nhan}: râu`).toBeGreaterThanOrEqual(2);
        expect(tb(rauD, 1) - tb(longD, 1), `${nhan}: râu dưới mõm`).toBeGreaterThanOrEqual(1.5);
        huong(sungD, longD, "sừng dê");
        huong(rauD, longD, "râu dê");
        // 165: hai ngà trắng rời nhau thòng từ ria màu phụ, đầu ở trước, mình thấp
        const mo = ve(S, "165", g, d);
        const [minhM, riaM, ngaM] = [cua(mo, "MAIN"), cua(mo, "SUB"), cua(mo, "WHITE")];
        expect(minhM.length, `${nhan}: mình moóc`).toBeGreaterThanOrEqual(36);
        expect(riaM.length, `${nhan}: ria`).toBeGreaterThanOrEqual(11);
        expect(hang(ngaM, 0).length, `${nhan}: hai ngà`).toBe(2);
        for (const x of hang(ngaM, 0))
          expect(ngaM.filter((q) => q[0] === x).length, `${nhan}: ngà dài`).toBeGreaterThanOrEqual(
            3,
          );
        expect(cao(ngaM), `${nhan}: ngà dưới ria`).toBeGreaterThan(cao(riaM));
        huong(ngaM, minhM, "ngà moóc");
        // 166: vây cánh màu phụ lúc dựng lúc rủ, bụng trắng, mắt ở phía ngoài
        const mat1 = (p: Diem[]) =>
          cua(p, "GRIP").filter((q) =>
            [-1, 1].every((i) => cua(p, "MAIN").some((v) => v[1] === q[1] && v[0] === q[0] + i)),
          );
        for (const cr of [ve(S, "166", g, d), ...nhip("166")]) {
          const [minhF, vayF, bungF] = [cua(cr, "MAIN"), cua(cr, "SUB"), cua(cr, "WHITE")];
          expect(minhF.length, `${nhan}: mình cá`).toBeGreaterThanOrEqual(14);
          expect(vayF.length, `${nhan}: vây cánh`).toBeGreaterThanOrEqual(11);
          expect(bungF.length, `${nhan}: bụng cá`).toBeGreaterThanOrEqual(4);
          expect(tb(bungF, 1), `${nhan}: bụng ở dưới`).toBeGreaterThan(tb(minhF, 1));
          expect(mat1(cr).length, `${nhan}: mắt cá`).toBe(1);
          expect(
            (tb(mat1(cr), 0) - tb(minhF, 0)) * (d === "right" ? -1 : 1),
            `${nhan}: đầu phía ngoài`,
          ).toBeGreaterThanOrEqual(2.4);
        }
        expect(
          daiNhip("166", (p) => tb(cua(p, "SUB"), 1) - tb(cua(p, "WHITE"), 1)),
          `${nhan}: vỗ vây`,
        ).toBeGreaterThanOrEqual(4.3);
        // đầu cá quay ra ngoài và không bị đầu hay tóc che trên ảnh GHÉP
        for (const h of [d, "down_right", "up_right"])
          for (const f of [0, 3]) {
            const L = { ...(LOOKS as any)[g], toc: 12, kiem: null };
            const [co, khong] = [{ phuKien: "166" }, {}].map((p) => composeFrame(S, { ...L, ...p }, h, "walk", f)) as [any, any]; // prettier-ignore
            const lop = ve(S, "166", g, h, "walk", f);
            const Jh = skeleton(S, g, h, "walk", f) as any;
            const ben = Math.sign(tb(lop, 0) - Jh.headAnchor.x);
            const [e] = mat1(lop) as [Diem];
            expect(
              (e[0] - tb(cua(lop, "MAIN"), 0)) * ben,
              `${nhan} ${h}: đầu quay ra`,
            ).toBeGreaterThan(1);
            for (const q of lop.filter((v) => (v[0] - e[0]) * ben >= 0)) {
              const i = (q[1] * co.w + q[0]) * 4;
              expect(
                [0, 1, 2, 3].some((k) => co.data[i + k] !== khong.data[i + k]),
                `${nhan} ${h}: thấy đầu cá`,
              ).toBe(true);
            }
          }
        expect(thap(ve(S, "166", g, d)), nhan).toBeLessThan(J.hipC.y);
      }
  });
});

describe("ngoại hình vũ khí 168-171", () => {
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
      ];
      expect(new Set(het.map((m) => JSON.stringify(o(S, m)))).size).toBe(het.length);
      for (const m of MA_KIEM_LO_41) {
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

  it.each(CO)("%s: nét riêng: que múc mật / đàn sáu dây / bóng đèn / ván lướt", (_i, S) => {
    const max = (p: Diem[], i: 0 | 1) => Math.max(...p.map((q) => q[i]));
    const min = (p: Diem[], i: 0 | 1) => Math.min(...p.map((q) => q[i]));
    const rong = (p: Diem[]) => max(p, 1) - min(p, 1) + 1;
    const beX = (p: Diem[], x: number) => rong(p.filter((q) => q[0] === x));
    const o0 = (m: string) => o(S, m).filter((q) => q[0] > 0);
    const canV = (p: Diem[], ten: string) => {
      for (const q of p) expect(p.some((v) => v[0] === q[0] && v[1] === -1 - q[1]), `${ten} cân (${q[0]},${q[1]})`).toBe(true); // prettier-ignore
    };
    // 168: cán màu phụ phía tay, đầu bầu dục khía rãnh: cột rộng và cột hẹp xen nhau
    const qm = o0("168");
    const [dauQ, canQ] = [cua(qm, "MAIN"), cua(qm, "SUB")];
    expect(max(canQ, 0), "cán phía tay").toBeLessThan(min(dauQ, 0));
    expect(canQ.length, "cán").toBeGreaterThanOrEqual(10);
    expect(rong(canQ), "cán mảnh").toBeLessThanOrEqual(4);
    const beQ = hang(dauQ, 0).map((x) => beX(dauQ, x));
    const doi = beQ
      .slice(1)
      .map((b, i) => Math.sign(b - beQ[i]!))
      .filter(Boolean);
    expect(
      doi.slice(1).filter((v, i) => v !== doi[i]).length,
      "rãnh xen kẽ",
    ).toBeGreaterThanOrEqual(4);
    expect(rong(dauQ), "bầu to").toBeGreaterThanOrEqual(10);
    expect(dauQ.filter((q) => q[2] === dai("MAIN")[2]).length, "rãnh tối").toBeGreaterThanOrEqual(
      12,
    );
    canV(dauQ, "đầu que mật");
    // 169: cần màu phụ phía tay, thùng xoè rộng phía ngoài, lỗ sẫm giữa thùng, ngựa đàn gần đáy
    const gt = o0("169");
    const [thungG, canG] = [cua(gt, "MAIN"), cua(gt, "SUB")];
    const loG = cua(gt, "GRIP").filter((q) => q[0] > min(thungG, 0));
    const nguaG = canG.filter((q) => q[0] > tb(thungG, 0));
    expect(thungG.length, "thùng đàn").toBeGreaterThanOrEqual(58);
    expect(rong(thungG) - beX(thungG, min(thungG, 0)), "thùng xoè").toBeGreaterThanOrEqual(4);
    expect(canG.length - nguaG.length, "cần đàn").toBeGreaterThanOrEqual(2);
    expect(loG.length, "lỗ thùng").toBeGreaterThanOrEqual(6);
    for (const q of loG)
      expect(q[0] < max(thungG, 0) - 2 && Math.abs(q[1] + 0.5) < 2, "lỗ giữa thùng").toBe(true);
    expect(nguaG.length, "ngựa đàn").toBeGreaterThanOrEqual(4);
    const beG = hang(thungG, 0).map((x) => beX(thungG, x));
    const eoG = beG.map(
      (b, i) => Math.min(Math.max(...beG.slice(0, i + 1)), Math.max(...beG.slice(i))) - b,
    );
    if (S.W === 40) expect(Math.max(...eoG), "eo thùng đàn").toBeGreaterThanOrEqual(2);
    for (const p of [thungG, loG, nguaG]) canV(p, "đàn");
    // 170: đui màu phụ hai sắc xen nhau phía tay, bầu tròn, dây tóc sẫm giữa bầu, vệt loá trắng lệch bên
    const bd = o0("170");
    const [bauD, duiD, loaD] = [cua(bd, "MAIN"), cua(bd, "SUB"), cua(bd, "WHITE")];
    const tocD = cua(bd, "GRIP").filter((q) => q[0] >= min(bauD, 0));
    expect(bauD.length, "bầu đèn").toBeGreaterThanOrEqual(52);
    expect(rong(bauD), "bầu tròn").toBeGreaterThanOrEqual(10);
    expect(max(duiD, 0), "đui phía tay").toBeLessThan(min(bauD, 0) + 2);
    for (const k of [0, 2])
      expect(duiD.filter((q) => q[2] === dai("SUB")[k]).length, `ren đui sắc ${k}`).toBeGreaterThan(
        1,
      );
    expect(tocD.length, "dây tóc").toBeGreaterThanOrEqual(12);
    expect(max(tocD, 0), "dây tóc trong bầu").toBeLessThan(max(bauD, 0) - 2);
    expect(loaD.length, "vệt loá").toBeGreaterThanOrEqual(4);
    expect(max(loaD, 1), "loá một bên").toBeLessThan(0);
    canV(tocD, "dây tóc");
    canV([...bauD, ...loaD, ...tocD], "bầu đèn");
    // 171: ván dài hơn rộng, sọc trắng dọc giữa, một vạch màu phụ ngang thân, mũi nhọn
    const vl = o0("171");
    const [vanL, socL, vachL] = [cua(vl, "MAIN"), cua(vl, "WHITE"), cua(vl, "SUB")];
    const caL = [...vanL, ...socL, ...vachL];
    expect(max(caL, 0) - min(caL, 0) + 1 - rong(caL), "ván dài").toBeGreaterThanOrEqual(4);
    expect(socL.length, "sọc trắng").toBeGreaterThanOrEqual(20);
    expect(rong(socL), "sọc mảnh").toBeLessThanOrEqual(2);
    expect(vachL.length, "vạch ngang").toBeGreaterThanOrEqual(12);
    expect(
      vachL.some((q) => q[1] === 0),
      "vạch cắt sọc",
    ).toBe(true);
    expect(min(vachL, 0) > min(socL, 0) && max(vachL, 0) < max(socL, 0), "vạch giữa thân").toBe(
      true,
    );
    expect(rong(caL) - beX(caL, max(caL, 0)), "mũi nhọn").toBeGreaterThanOrEqual(6);
    for (const p of [vanL, socL, vachL]) canV(p, "ván lướt");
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
        for (const m of MA_KIEM_LO_41)
          if (
            mang(
              composeFrame(S, { ...LOOKS.nam, kiem: m, kiemMau: KIEM_LO_41_MAU[m] }, d, a, f, P),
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
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "lo-41-"));
  try {
    writeLo41(path.join(dir, "lop"));
    for (const S of SZ) {
      const [a, b] = [path.join(dir, "lop", S.id), repo(`docs/art/ngoai-hinh/lo-41/${S.id}`)];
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
    writeLo41TuLam(dir);
    const doc = (d: string) => JSON.parse(fs.readFileSync(path.join(d, "manifest.json"), "utf-8"));
    const [moi, cu] = [doc(dir), doc(repo("docs/art/tu-lam"))];
    const the = theLo41() as any[];
    expect(the.map((t) => t.ma)).toEqual([
      ...MA_TOC_LO_41.map((m: number) => `TOC-${m}`),
      ...MA_MAT_LO_41.map((m: number) => `MAT-${m}`),
      ...MA_PHU_KIEN_41.map((m) => `PK-${m}`),
      ...MA_KIEM_LO_41.map((m: string) => `VK-${m.padStart(2, "0")}`),
    ]);
    for (const t of the) {
      expect(cu.ma[t.ma]).toEqual(moi.ma[t.ma]);
      expect(t.chu_thich.length, t.ma).toBeLessThanOrEqual(200);
      expect(t.chu_thich).not.toContain("undefined");
      expect(
        fs
          .readFileSync(repo(`docs/art/tu-lam/${t.ma}/T.png`))
          .equals(fs.readFileSync(path.join(dir, t.ma, "T.png"))),
        `${t.ma} lệch: chạy node client/scripts/avatar/the-lo-41.mjs`,
      ).toBe(true);
    }
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
}, 60000);
