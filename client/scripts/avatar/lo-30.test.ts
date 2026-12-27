// Lô ngoại hình ba mươi (QUYET_DINH_M3 mục 100.4, #2830): kiểu tóc 137-140, mặt 135-138, phụ kiện 119-122, ngoại hình vũ khí 124-127.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { COSMETICS } from "../../../shared/src/cosmetics";
import { composeFrame, frameLayers, LOOKS } from "./compose.mjs";
import { MA_MAT_MOI, MA_TOC_MOI } from "./dau-moi.mjs";
import { MA_MAT_MOI_2, MA_TOC_MOI_2 } from "./dau-moi-2.mjs";
import { DRAWN_DIRS, GENDERS, SHEET_ANIMS, writeLo30 } from "./gen-avatar.mjs";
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
import * as LO30 from "./lo-30.mjs";
import { MA_KIEM_LO_9, MA_MAT_LO_9, MA_PHU_KIEN_9, MA_TOC_LO_9 } from "./lo-9.mjs";
import { MA_MAT, matTile } from "./mat.mjs";
import { MA_PHU_KIEN_2, phuKienLayer2 } from "./phu-kien-2.mjs";
import { MA_PHU_KIEN_3 } from "./phu-kien-3.mjs";
import { SIZES, skeleton } from "./rig.mjs";
import { MA_SHOP } from "./shop.mjs";
import { theLo30, writeLo30TuLam } from "./the-lo-30.mjs";
import { MA_TOC, tocLay, tocSau, tocTruoc } from "./toc.mjs";

const { KIEM_LO_30, KIEM_LO_30_MAU, MA_KIEM_LO_30, MA_MAT_LO_30, MA_PHU_KIEN_30, MA_TOC_LO_30, PHU_KIEN_30, PHU_KIEN_30_MAU, TOC_LO_30 } = LO30 as any; // prettier-ignore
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
  expect(MA_TOC_LO_30).toEqual([137, 138, 139, 140]);
  expect(MA_KIEM_LO_30).toEqual(["124", "125", "126", "127"]);
  expect(Object.keys(KIEM_LO_30_MAU)).toEqual(MA_KIEM_LO_30);
  expect(MA_MAT_LO_30).toEqual([135, 136, 137, 138]);
  expect(MA_PHU_KIEN_30).toEqual(["119", "120", "121", "122"]);
  expect(Object.keys(PHU_KIEN_30_MAU)).toEqual(MA_PHU_KIEN_30);
  for (const [o, ds] of [
    ["hair", MA_TOC_LO_30],
    ["weaponSkin", MA_KIEM_LO_30.map(Number)],
    ["face", MA_MAT_LO_30],
    ["accessory", MA_PHU_KIEN_30.map(Number)],
  ] as const)
    for (const c of COSMETICS.filter((k) => k.slot === o)) expect(ds).not.toContain(c.code);
  for (const g of ["nam", "nu"])
    expect(Object.values(TOC_LO_30).filter((d: any) => d.cho === g)).toHaveLength(2);
  const id = [...Object.values(KIEM_LO_30), ...Object.values(PHU_KIEN_30)].map((d: any) => d.id);
  expect(new Set([...id, ...COSMETICS.map((c) => c.id)]).size).toBe(id.length + COSMETICS.length);
});

describe("kiểu tóc 137-140", () => {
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
      for (const m of MA_TOC_LO_30)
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
    for (const m of MA_TOC_LO_30) {
      const mon = (p: Diem[]) => rong(cua(p, "GOLD", "WHITE", "SUB").filter((q) => q[1] < -S.headR * 0.9)); // prettier-ignore
      const thang = mon(truoc(S, m));
      expect(mon(truoc(S, m, "down_right")), `${m} trước`).toBeGreaterThan(thang * 0.5);
      expect(mon(dau(S, tocLay(S, "up_right", 0, m))), `${m} sau`).toBeGreaterThan(thang * 0.5);
    }
  });

  it.each(CO)("%s: góc chéo: bảo toàn khối chậu tùng, cối xay gió, tai và sừng", (_i, S) => {
    for (const lay of [
      (m: number, d: boolean) => truoc(S, m, d ? "down_right" : "down"),
      (m: number, d: boolean) => dau(S, tocLay(S, d ? "up_right" : "up", 0, m)),
    ]) {
      // hàng dưới của chậu, tháp nằm giữa khối, không bị tách ra dời sang một bên
      const [chau, tan] = [cua(lay(138, true), "GOLD"), cua(lay(138, false), "GOLD")];
      expect(hang(chau).map((y) => doan(chau, y))).toEqual(hang(chau).map(() => 1));
      expect(Math.abs(hang(chau).length - hang(tan).length), "chậu đủ hàng").toBeLessThanOrEqual(1);
      // góc chéo hẹp lại theo `bop_xa`: chậu không được rộng hơn nhìn thẳng
      const rongC = (p: Diem[]) => Math.max(...hang(p, 0)) - Math.min(...hang(p, 0));
      expect(rongC(chau), "chậu không phình").toBeLessThanOrEqual(rongC(tan));
      const cx = lay(139, true);
      const [truc, cua_] = [cua(cx, "GOLD"), cua(cx, "GRIP").filter((q) => q[1] > tb(cua(cx, "GOLD"), 1) + 2)]; // prettier-ignore
      expect(cua_.length, "cửa tháp").toBeGreaterThan(0);
      expect(Math.abs(tb(cua_, 0) - tb(truc, 0)), "cửa thẳng dưới trục").toBeLessThanOrEqual(1);
      // hai cánh trên ở 40x52 từng bị bóp còn hai điểm nên viền ăn hết ruột: đếm điểm không phải viền
      const tren = cua(cx, "SUB").filter((q) => q[1] < tb(truc, 1) && q[2] !== dai("SUB")[3]);
      for (const h of [-1, 1]) expect(tren.filter((q) => (q[0] + 0.5 - tb(truc, 0)) * h > 2).length, `ruột cánh trên ${h}`).toBeGreaterThanOrEqual(3); // prettier-ignore
      // hai tai còn đủ hai bên sừng, không điểm nào trôi vào dưới sừng
      const [dg, dt] = [lay(140, true), lay(140, false)];
      const tai = (p: Diem[], h: number) => {
        const xS = tb(cua(p, "GOLD"), 0);
        return cua(p, "WHITE").filter((q) => q[2] !== dai("WHITE")[3] && (q[0] + 0.5 - xS) * h > 2).length; // prettier-ignore
      };
      for (const h of [-1, 1])
        expect(tai(dg, h), `tai ${h}`).toBeGreaterThanOrEqual(tai(dt, h) - 2);
    }
  });

  it.each(CO)("%s: không kiểu nào che mắt của mặt nào", (_i, S) => {
    for (const d of ["down", "right"])
      for (const t of MA_TOC_LO_30) {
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
      const truocMat = lay === LAY[0];
      // 137: vành kem màu phụ khép kín quanh lỗ nhìn xuyên qua, rắc cốm, đế bánh vàng ở dưới
      const bv = lay(137);
      const [kem, de] = [cua(bv, "SUB"), cua(bv, "GOLD")];
      expect(kem.length, "kem").toBeGreaterThanOrEqual(61);
      const co = new Set(bv.map((q) => `${q[0]},${q[1]}`));
      const [xL, yL] = [Math.round(tb(kem, 0) - 0.5), Math.round(tb(kem, 1) - 0.5)];
      expect(co.has(`${xL},${yL}`), "lỗ giữa rỗng").toBe(false);
      for (const [i, j] of [
        [-1, 0],
        [1, 0],
        [0, -1],
        [0, 1],
      ] as const) {
        const tia = [1, 2, 3, 4, 5].map((n) => `${xL + i * n},${yL + j * n}`);
        expect(
          tia.some((c) => co.has(c)),
          `vành kín phía ${i},${j}`,
        ).toBe(true);
      }
      expect(cua(bv, "WHITE").length, "cốm trắng").toBeGreaterThanOrEqual(5);
      expect(de.filter((q) => q[1] >= day(kem)).length, "đế bánh").toBeGreaterThanOrEqual(19);
      // 138: ba tán rời màu phụ có vệt sáng, thân sẫm cong, chậu vàng rộng ở dưới cùng
      const bc = lay(138);
      const [tan, chau, than] = [cua(bc, "SUB"), cua(bc, "GOLD"), cua(bc, "GRIP")];
      expect(cum(tan), "ba tán").toBeGreaterThanOrEqual(3);
      expect(tan.length, "tán").toBeGreaterThanOrEqual(40);
      expect(cua(bc, "WHITE").length, "vệt sáng").toBeGreaterThanOrEqual(3);
      const thanT = than.filter((q) => q[1] < cao(chau));
      expect(hang(thanT).length, "thân cao").toBeGreaterThanOrEqual(6);
      expect(chau.length, "chậu").toBeGreaterThanOrEqual(29);
      expect(cao(chau), "chậu dưới tán").toBeGreaterThan(day(tan));
      expect(rongT(chau), "chậu rộng").toBeGreaterThanOrEqual(11);
      // 139: bốn cánh màu phụ toả chéo từ trục vàng, tháp trắng dưới trục, cửa sẫm
      const cx = lay(139);
      const [canh, truc_, thap] = [cua(cx, "SUB"), cua(cx, "GOLD"), cua(cx, "WHITE")];
      const [xT, yT] = [tb(truc_, 0), tb(truc_, 1)];
      expect(truc_.length, "trục").toBeGreaterThanOrEqual(5);
      for (const i of [-1, 1]) for (const j of [-1, 1])
        expect(canh.filter((q) => (q[0] + 0.5 - xT) * i > 2 && (q[1] + 0.5 - yT) * j > 1).length, `cánh ${i},${j}`).toBeGreaterThanOrEqual(10); // prettier-ignore
      expect(doan(canh, cao(canh)), "hai cánh trên rời nhau").toBe(2);
      expect(thap.length, "tháp").toBeGreaterThanOrEqual(14);
      expect(cao(thap), "tháp dưới trục").toBeGreaterThan(yT);
      expect(cua(cx, "GRIP").filter((q) => q[1] > cao(thap)).length, "cửa").toBeGreaterThanOrEqual(
        6,
      );
      // 140: sừng nhọn vàng xen trắng cao hơn hai tai rời hai bên; lòng tai chỉ thấy từ trước
      const dg = lay(140);
      const sung = cua(dg, "GOLD");
      expect(sung.length, "sừng").toBeGreaterThanOrEqual(19);
      expect(hang(sung).length, "sừng cao").toBeGreaterThanOrEqual(8);
      const beS = (y: number) => rongT(sung.filter((q) => q[1] === y));
      expect(beS(cao(sung)), "chóp nhọn").toBe(1);
      expect(beS(day(sung) - 2), "gốc to").toBeGreaterThanOrEqual(5);
      const xS = tb(sung, 0);
      const vanX = cua(dg, "WHITE").filter(
        (q) => q[1] < day(sung) - 1 && Math.abs(q[0] + 0.5 - xS) < 2,
      );
      expect(vanX.length, "vân xoắn").toBeGreaterThanOrEqual(4);
      const tai = cua(dg, "WHITE").filter((q) => Math.abs(q[0] + 0.5 - xS) > 4);
      for (const h of [-1, 1]) expect(tai.filter((q) => (q[0] + 0.5 - xS) * h > 0).length, `tai ${h}`).toBeGreaterThanOrEqual(6); // prettier-ignore
      expect(cao(tai), "tai thấp hơn sừng").toBeGreaterThan(cao(sung) + 3);
      if (truocMat) expect(cua(dg, "SUB").length, "lòng tai").toBeGreaterThanOrEqual(10);
      else
        expect(
          cua(dg, "SUB").filter((q) => q[1] <= day(sung)),
          "sau tai không có lòng",
        ).toEqual([]);
    }
  });
});

describe("khuôn mặt 135-138", () => {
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
        for (const m of MA_MAT_LO_30) {
          expect(cua(mat(S, m, d), "EYE").length + cua(mat(S, m, d), "GRIP", "GOLD", "LIP").length, `${m} ${d}`).toBeGreaterThan(0); // prettier-ignore
          expect(cua(mat(S, m, d, 1), "EYE"), `${m} ${d}`).toEqual([]);
          for (const q of [...mat(S, m, d), ...mat(S, m, d, 1)]) expect(ok.has(q[2])).toBe(true);
          expect(
            [...co(m)].filter((k) => !goc.has(k)),
            `mặt ${m} ${d}`,
          ).toEqual([]);
        }
      }
      for (const m of MA_MAT_LO_30) expect(mat(S, m, "up")).toEqual([]);
    },
  );

  it.each(CO)("%s: nét riêng: bò sữa / ngựa vằn / ong / nửa vàng nửa bạc", (_i, S) => {
    const max = (p: Diem[], i: 0 | 1) => Math.max(...p.map((q) => q[i]));
    const min = (p: Diem[], i: 0 | 1) => Math.min(...p.map((q) => q[i]));
    const thuong = mat(S, 1);
    const moiY = min(cua(thuong, "LIP"), 1);
    const matY = cua(thuong, "EYE");
    // bốn mặt nạ kín, chừa đúng tròng mắt ở mọi hướng; chỉ bò sữa có mõm hồng
    for (const m of [136, 137, 138]) expect(cua(mat(S, m), "LIP"), `${m} che môi`).toEqual([]);
    for (const m of [135, 136, 137, 138])
      for (const d of ["down", "right", "down_right"])
        expect(cua(mat(S, m, d), "EYE"), `${m} ${d}: tròng mắt`).toEqual(cua(mat(S, 1, d), "EYE"));
    const traiPhai = (p: Diem[], h: number) => p.filter((q) => (q[0] + 0.5) * h > 1);
    // 135: đốm đen lệch: trán một bên, má bên kia; mõm hồng hai lỗ mũi
    const bs = mat(S, 135);
    const [nen, mom] = [cua(bs, "WHITE"), cua(bs, "LIP")];
    const dom = cua(bs, "GRIP").filter((q) => !mom.some((p) => p[1] === q[1] && Math.abs(p[0] - q[0]) === 1)); // prettier-ignore
    expect(nen.length, "nền trắng").toBeGreaterThanOrEqual(50);
    expect(mom.length, "mõm").toBeGreaterThanOrEqual(14);
    expect(doan(mom, moiY), "hai lỗ mũi").toBeGreaterThanOrEqual(2);
    const tren = dom.filter((q) => q[1] < max(matY, 1));
    const duoi = dom.filter((q) => q[1] > max(matY, 1));
    expect(traiPhai(tren, -1).length, "đốm trán").toBeGreaterThanOrEqual(21);
    expect(traiPhai(tren, 1).length, "trán bên kia trắng").toBe(0);
    expect(traiPhai(duoi, 1).length, "đốm má").toBeGreaterThanOrEqual(2);
    // 136: vằn ngang đối xứng hai bên, sống mũi trắng, mõm sẫm
    const nv = mat(S, 136);
    const vanN = cua(nv, "GRIP");
    const song = nv.filter((q) => Math.abs(q[0] + 0.5) < 1 && q[1] > max(matY, 1) && q[1] < moiY);
    expect(cua(song, "WHITE").length, "sống mũi trắng").toBe(song.length);
    for (const d of ["down", "down_right"]) {
      const giuaTran = cua(mat(S, 136, d), "GRIP").filter((q) => q[1] >= min(matY, 1) - 1 && q[1] <= max(matY, 1) && Math.abs(q[0] + 0.5) < 2.5); // prettier-ignore
      expect(giuaTran.length, `${d}: vằn giữa hai mắt`).toBeGreaterThanOrEqual(2);
    }
    const vanB = vanN.filter((q) => q[1] < moiY);
    for (const h of [-1, 1]) expect(hang(traiPhai(vanB, h)).length, `vằn ${h}`).toBeGreaterThanOrEqual(6); // prettier-ignore
    for (const h of [-1, 1]) {
      const y = hang(vanB.filter((q) => (q[0] + 0.5) * h > 2));
      expect(
        y.some((v) => y.includes(v + 1)),
        `vằn cách nhau ${h}`,
      ).toBe(false);
    }
    expect(vanN.filter((q) => q[1] > moiY).length, "mõm sẫm").toBeGreaterThanOrEqual(2);
    // 137: nền vàng, vằn sẫm chạy liền ngang mặt ở dưới mắt
    const mp = mat(S, 137);
    const [vang, vanO] = [cua(mp, "GOLD"), cua(mp, "GRIP").filter((q) => q[1] > max(matY, 1))];
    expect(vang.length, "nền vàng").toBeGreaterThanOrEqual(52);
    expect(hang(vanO).length, "vằn dưới mắt").toBeGreaterThanOrEqual(2);
    expect(doan(vanO, min(vanO, 1)), "vằn liền").toBe(1);
    expect(
      vang.some((q) => q[1] > min(vanO, 1)),
      "vàng giữa hai vằn",
    ).toBe(true);
    // 138: vàng chỉ ở một bên, bạc chỉ ở bên kia, đường ghép sẫm gấp khúc
    const kn = mat(S, 138);
    const [kim, bac, ghep] = [cua(kn, "GOLD"), cua(kn, "STEEL"), cua(kn, "GRIP")];
    expect(kim.length, "nửa vàng").toBeGreaterThanOrEqual(38);
    expect(bac.length, "nửa bạc").toBeGreaterThanOrEqual(40);
    for (const y of hang(ghep)) {
      const x = ghep.find((q) => q[1] === y)![0];
      expect(
        kim.filter((q) => q[1] === y && q[0] > x),
        `vàng hàng ${y}`,
      ).toEqual([]);
      expect(
        bac.filter((q) => q[1] === y && q[0] < x),
        `bạc hàng ${y}`,
      ).toEqual([]);
    }
    expect(hang(ghep, 0).length, "gấp khúc").toBe(2);
  });
});

describe("phụ kiện 119-122", () => {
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
              const moi = MA_PHU_KIEN_30.map((m: string) => ve(S, m, g, d, a, f)) as Diem[][];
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
              ].map((m) => ve(S, m, g, d, a, f)); // prettier-ignore
              const het = [...cu, ...moi].map((p) => JSON.stringify(p));
              expect(new Set(het).size).toBe(f ? 4 : 116);
              moi.forEach((p, i) => {
                const nhan = `${MA_PHU_KIEN_30[i]} ${g} ${d} ${a} ${f}`;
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

  it.each(CO)("%s: chéo sau: dơi con không che bàn tay giơ lên khi bổ", (_i, S) => {
    for (const g of GENDERS)
      for (const m of ["122"]) {
        // mọi khung động tác: dơi ở nguyên bên trái, đổi bên giữa đòn thì che bàn tay đang giơ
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

  it.each(CO)("%s: nét riêng: gấu trúc / lạc đà / nấm lùn / dơi con", (_i, S) => {
    const thap = (p: Diem[]) => Math.max(...p.map((q) => q[1]));
    for (const g of GENDERS)
      for (const d of DRAWN_DIRS) {
        const nhan = `${g} ${d}`;
        const J = skeleton(S, g, d, "idle", 0) as any;
        const nhip = (m: string) => [0, 1, 2, 3, 4, 5].map((f) => ve(S, m, g, d, "walk", f));
        for (const m of MA_PHU_KIEN_30)
          expect(new Set(nhip(m).map((p) => JSON.stringify(p))).size, `${m} ${nhan}: động theo nhịp`).toBeGreaterThan(1); // prettier-ignore
        const cao = (p: Diem[]) => Math.min(...p.map((q) => q[1]));
        // 119: gấu trúc sát đất bên chân, mặt trắng tai đen, cành trúc màu phụ đưa lên miệng
        const gt = ve(S, "119", g, d);
        const [trangG, den, truc] = [cua(gt, "MAIN"), cua(gt, "GRIP"), cua(gt, "SUB")];
        expect(thap(gt), nhan).toBeGreaterThanOrEqual(S.ground - 2);
        expect(Math.abs(tb(gt, 0) - J.hipC.x), nhan).toBeGreaterThan(8);
        expect(trangG.length, `${nhan}: lông trắng`).toBeGreaterThanOrEqual(34);
        expect(den.length, `${nhan}: tai, tay chân đen`).toBeGreaterThanOrEqual(64);
        expect(doan(den, cao(den)), `${nhan}: hai tai`).toBe(2);
        expect(truc.length, `${nhan}: cành trúc`).toBeGreaterThanOrEqual(9);
        const xTruc = nhip("119").map((p) => Math.abs(tb(cua(p, "SUB"), 0) - tb(cua(p, "MAIN"), 0))); // prettier-ignore
        expect(Math.max(...xTruc) - Math.min(...xTruc), `${nhan}: gặm trúc`).toBeGreaterThan(1);
        // nhìn thẳng và sau lưng: cành trúc, đầu lạc đà ở phía xa người, không bị vạt áo che
        const xaNg = (p: Diem[]) => Math.abs(tb(p, 0) - J.hipC.x);
        if (d !== "right")
          expect(xaNg(truc), `${nhan}: trúc phía ngoài`).toBeGreaterThan(xaNg(trangG));
        // 120: lạc đà hai bướu rời, yên màu phụ viền vàng, đầu cao hơn bướu, đi thì gật
        const ld = ve(S, "120", g, d);
        const [longL, yen] = [cua(ld, "MAIN"), cua(ld, "SUB")];
        expect(thap(ld), nhan).toBeGreaterThanOrEqual(S.ground - 2);
        expect(longL.length, `${nhan}: lông lạc đà`).toBeGreaterThanOrEqual(44);
        expect(yen.length, `${nhan}: yên`).toBeGreaterThanOrEqual(18);
        expect(cua(ld, "GOLD").length, `${nhan}: hoa văn yên`).toBeGreaterThanOrEqual(3);
        const dauL = longL.filter((q) => q[1] === cao(longL));
        if (d !== "right")
          expect(xaNg(dauL), `${nhan}: đầu quay ra`).toBeGreaterThan(xaNg(yen) + 4);
        else expect(tb(dauL, 0), `${nhan}: đầu theo chiều đi`).toBeGreaterThan(tb(yen, 0) + 4);
        const buou = longL.filter((q) => Math.abs(q[0] + 0.5 - tb(yen, 0)) < 5 && q[1] < cao(yen));
        expect(doan(buou, cao(buou)), `${nhan}: hai bướu`).toBe(2);
        expect(cao(longL), `${nhan}: đầu cao hơn bướu`).toBeLessThan(cao(buou));
        const caoD = nhip("120").map((p) => thap(p) - cao(cua(p, "MAIN")));
        expect(Math.max(...caoD) - Math.min(...caoD), `${nhan}: gật đầu`).toBeGreaterThanOrEqual(1);
        // 121: mũ nấm đốm trắng rộng hơn thân, hai má màu phụ, nhún nhảy khỏi đất
        const nl = ve(S, "121", g, d);
        const muN = cua(nl, "MAIN");
        const thanN = cua(nl, "WHITE").filter((q) => q[1] > thap(muN));
        const rongN = (p: Diem[]) =>
          Math.max(...p.map((q) => q[0])) - Math.min(...p.map((q) => q[0]));
        expect(muN.length, `${nhan}: mũ nấm`).toBeGreaterThanOrEqual(19);
        expect(
          cua(nl, "WHITE").filter((q) => q[1] <= thap(muN)).length,
          `${nhan}: đốm`,
        ).toBeGreaterThanOrEqual(2);
        expect(rongN(muN), `${nhan}: mũ rộng`).toBeGreaterThan(rongN(thanN) + 2);
        expect(cua(nl, "SUB"), `${nhan}: hai má`).toHaveLength(2);
        const chanN = nhip("121").map((p) => thap(p));
        expect(Math.max(...chanN) - Math.min(...chanN), `${nhan}: nhảy`).toBeGreaterThanOrEqual(2);
        // 122: dơi cân hai cánh, hai mắt sáng rời, răng trắng, cánh lúc trên lúc dưới
        const db = ve(S, "122", g, d);
        const [thanD, matD] = [cua(db, "MAIN"), cua(db, "SUB")];
        expect(thanD.length, `${nhan}: thân và cánh`).toBeGreaterThanOrEqual(32);
        expect(matD, `${nhan}: hai mắt`).toHaveLength(2);
        expect(doan(matD, matD[0]![1]), `${nhan}: mắt rời`).toBe(2);
        expect(cua(db, "WHITE"), `${nhan}: răng`).toHaveLength(1);
        expect(Math.abs(tb(thanD, 0) - tb(matD, 0)), `${nhan}: cân`).toBeLessThan(0.6);
        const mutC = nhip("122").map((p) => {
          const x = Math.min(...p.map((q) => q[0]));
          return (
            tb(
              p.filter((q) => q[0] <= x + 1),
              1,
            ) - tb(cua(p, "SUB"), 1)
          );
        });
        expect(Math.max(...mutC) - Math.min(...mutC), `${nhan}: vỗ cánh`).toBeGreaterThan(2);
        expect(thap(db), nhan).toBeLessThan(J.hipC.y);
      }
  });
});

describe("ngoại hình vũ khí 124-127", () => {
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
      ];
      expect(new Set(het.map((m) => JSON.stringify(o(S, m)))).size).toBe(het.length);
      for (const m of MA_KIEM_LO_30) {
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

  it.each(CO)("%s: nét riêng: cái cào / tua vít / quẩy xoắn / cuốc chim", (_i, S) => {
    const max = (p: Diem[], i: 0 | 1) => Math.max(...p.map((q) => q[i]));
    const min = (p: Diem[], i: 0 | 1) => Math.min(...p.map((q) => q[i]));
    const rong = (p: Diem[]) => max(p, 1) - min(p, 1) + 1;
    const beX = (p: Diem[], x: number) => rong(p.filter((q) => q[0] === x));
    // 124: cán mảnh, xà ngang màu phụ rộng, năm răng thép rời nhau chĩa ra ngoài xà
    const cc = o(S, "124").filter((q) => q[0] > 0);
    const [xaN, rang] = [cua(cc, "SUB"), cua(cc, "STEEL")];
    expect(rong(cua(cc, "MAIN")), "cán mảnh").toBeLessThanOrEqual(3);
    expect(rong(xaN), "xà rộng").toBeGreaterThanOrEqual(10);
    expect(doan(rang, max(rang, 0) - 1, 0), "năm răng").toBeGreaterThanOrEqual(5);
    expect(min(rang, 0), "răng ngoài xà").toBeGreaterThan(min(xaN, 0));
    // 125: chuôi to có khía, khâu, thân thép mảnh, đầu dẹt rộng hơn thân
    const tv = o(S, "125").filter((q) => q[0] > 0);
    const [chuoi, thep] = [cua(tv, "MAIN"), cua(tv, "STEEL")];
    expect(rong(chuoi), "chuôi to").toBeGreaterThanOrEqual(6);
    expect(new Set(chuoi.map((q) => q[2])).size, "khía").toBe(3);
    expect(cua(tv, "SUB").length, "khâu").toBeGreaterThanOrEqual(4);
    expect(beX(thep, min(thep, 0)), "thân mảnh").toBeLessThan(rong(chuoi) / 2);
    expect(beX(thep, max(thep, 0) - 1), "đầu dẹt").toBeGreaterThan(beX(thep, min(thep, 0)));
    // 126: thân thắt nở đều, rãnh sẫm chạy chéo, vừng rắc
    const qx = o(S, "126").filter((q) => q[0] > 0);
    const bot = cua(qx, "MAIN");
    const beQ = hang(bot, 0).map((x) => beX(qx, x));
    const nut = beQ.filter((b, i) => i > 0 && i < beQ.length - 1 && b < Math.max(...beQ) - 1 && b <= beQ[i - 1]! && b <= beQ[i + 1]!); // prettier-ignore
    expect(nut.length, "thắt nhiều nấc").toBeGreaterThanOrEqual(2);
    const ranh = bot.filter((q) => q[2] === dai("MAIN")[2]);
    expect(ranh.length, "rãnh").toBeGreaterThanOrEqual(11);
    expect(hang(ranh, 0).some((x) => ranh.some((q) => q[0] === x + 1 && ranh.some((p) => p[0] === x && Math.abs(p[1] - q[1]) === 1))), "rãnh chéo").toBe(true); // prettier-ignore
    expect(cua(qx, "SUB").length, "vừng").toBeGreaterThanOrEqual(3);
    // 127: lưỡi thép rộng ngang cán, hai mũi thon và cong về phía tay cầm, đai màu phụ ở giữa
    const cu = o(S, "127").filter((q) => q[0] > 0);
    const luoi = cua(cu, "STEEL");
    const yC = tb(cua(cu, "MAIN"), 1);
    expect(rong(cua(cu, "MAIN")), "cán mảnh").toBeLessThanOrEqual(3);
    expect(cua(cu, "SUB").length, "đai").toBeGreaterThanOrEqual(16);
    for (const h of [-1, 1]) {
      const nua = luoi.filter((q) => (q[1] + 0.5 - yC) * h > 0);
      expect(nua.length, `lưỡi ${h}`).toBeGreaterThanOrEqual(15);
      const xaC = Math.max(...nua.map((q) => q[1] * h));
      const [mui, goc] = [nua.filter((q) => q[1] * h >= xaC - 1), nua.filter((q) => (q[1] + 0.5 - yC) * h < 4)]; // prettier-ignore
      expect(tb(mui, 0), `mũi cong về ${h}`).toBeLessThan(tb(goc, 0) - 1);
    }
  });
});

it("tờ lớp và thẻ đã commit đúng bằng đầu ra của mã; gói game chưa có tệp nào của lô", () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "lo-30-"));
  try {
    writeLo30(path.join(dir, "lop"));
    for (const S of SZ) {
      const [a, b] = [path.join(dir, "lop", S.id), repo(`docs/art/ngoai-hinh/lo-30/${S.id}`)];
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
    writeLo30TuLam(dir);
    const doc = (d: string) => JSON.parse(fs.readFileSync(path.join(d, "manifest.json"), "utf-8"));
    const [moi, cu] = [doc(dir), doc(repo("docs/art/tu-lam"))];
    const the = theLo30() as any[];
    expect(the.map((t) => t.ma)).toEqual([
      ...MA_TOC_LO_30.map((m: number) => `TOC-${m}`),
      ...MA_MAT_LO_30.map((m: number) => `MAT-${m}`),
      ...MA_PHU_KIEN_30.map((m) => `PK-${m}`),
      ...MA_KIEM_LO_30.map((m: string) => `VK-${m.padStart(2, "0")}`),
    ]);
    for (const t of the) {
      expect(cu.ma[t.ma]).toEqual(moi.ma[t.ma]);
      expect(t.chu_thich.length, t.ma).toBeLessThanOrEqual(200);
      expect(t.chu_thich).not.toContain("undefined");
      expect(
        fs
          .readFileSync(repo(`docs/art/tu-lam/${t.ma}/T.png`))
          .equals(fs.readFileSync(path.join(dir, t.ma, "T.png"))),
        `${t.ma} lệch: chạy node client/scripts/avatar/the-lo-30.mjs`,
      ).toBe(true);
    }
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
}, 60000);
