// Lô ngoại hình hai mươi tám (QUYET_DINH_M3 mục 100.4, #2830): kiểu tóc 129-132, mặt 127-130, phụ kiện 111-114, ngoại hình vũ khí 116-119.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { COSMETICS } from "../../../shared/src/cosmetics";
import { composeFrame, frameLayers, LOOKS } from "./compose.mjs";
import { MA_MAT_MOI, MA_TOC_MOI } from "./dau-moi.mjs";
import { MA_MAT_MOI_2, MA_TOC_MOI_2 } from "./dau-moi-2.mjs";
import { DRAWN_DIRS, GENDERS, SHEET_ANIMS, writeLo28 } from "./gen-avatar.mjs";
import { kiemTile, MA_KIEM } from "./kiem.mjs";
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
import * as LO28 from "./lo-28.mjs";
import { MA_KIEM_LO_9, MA_MAT_LO_9, MA_PHU_KIEN_9, MA_TOC_LO_9 } from "./lo-9.mjs";
import { MA_MAT, matTile } from "./mat.mjs";
import { MA_PHU_KIEN_2, phuKienLayer2 } from "./phu-kien-2.mjs";
import { MA_PHU_KIEN_3 } from "./phu-kien-3.mjs";
import { SIZES, skeleton } from "./rig.mjs";
import { MA_SHOP } from "./shop.mjs";
import { theLo28, writeLo28TuLam } from "./the-lo-28.mjs";
import { MA_TOC, tocLay, tocSau, tocTruoc } from "./toc.mjs";

const { KIEM_LO_28, KIEM_LO_28_MAU, MA_KIEM_LO_28, MA_MAT_LO_28, MA_PHU_KIEN_28, MA_TOC_LO_28, PHU_KIEN_28, PHU_KIEN_28_MAU, TOC_LO_28 } = LO28 as any; // prettier-ignore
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
  expect(MA_TOC_LO_28).toEqual([129, 130, 131, 132]);
  expect(MA_KIEM_LO_28).toEqual(["116", "117", "118", "119"]);
  expect(Object.keys(KIEM_LO_28_MAU)).toEqual(MA_KIEM_LO_28);
  expect(MA_MAT_LO_28).toEqual([127, 128, 129, 130]);
  expect(MA_PHU_KIEN_28).toEqual(["111", "112", "113", "114"]);
  expect(Object.keys(PHU_KIEN_28_MAU)).toEqual(MA_PHU_KIEN_28);
  for (const [o, ds] of [
    ["hair", MA_TOC_LO_28],
    ["weaponSkin", MA_KIEM_LO_28.map(Number)],
    ["face", MA_MAT_LO_28],
    ["accessory", MA_PHU_KIEN_28.map(Number)],
  ] as const)
    for (const c of COSMETICS.filter((k) => k.slot === o)) expect(ds).not.toContain(c.code);
  for (const g of ["nam", "nu"])
    expect(Object.values(TOC_LO_28).filter((d: any) => d.cho === g)).toHaveLength(2);
  const id = [...Object.values(KIEM_LO_28), ...Object.values(PHU_KIEN_28)].map((d: any) => d.id);
  expect(new Set([...id, ...COSMETICS.map((c) => c.id)]).size).toBe(id.length + COSMETICS.length);
});

describe("kiểu tóc 129-132", () => {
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
      for (const m of MA_TOC_LO_28)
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
    for (const m of MA_TOC_LO_28) {
      const mon = (p: Diem[]) => rong(cua(p, "GOLD", "WHITE", "SUB").filter((q) => q[1] < -S.headR * 0.9)); // prettier-ignore
      const thang = mon(truoc(S, m));
      expect(mon(truoc(S, m, "down_right")), `${m} trước`).toBeGreaterThan(thang * 0.5);
      expect(mon(dau(S, tocLay(S, "up_right", 0, m))), `${m} sau`).toBeGreaterThan(thang * 0.5);
    }
  });

  it.each(CO)("%s: không kiểu nào che mắt của mặt nào", (_i, S) => {
    for (const d of ["down", "right"])
      for (const t of MA_TOC_LO_28) {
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
      const rongO = (p: Diem[], y: number) => rongT(p.filter((q) => q[1] === y));
      // 129: thân giữa cao nhất, hai nhánh tách rời hai bên rồi nhập vào thân, chậu vàng dưới cùng
      const xr = lay(129);
      const [than, chau] = [cua(xr, "SUB"), cua(xr, "GOLD")];
      expect(than.length, "xương rồng").toBeGreaterThanOrEqual(68);
      expect(chau.length, "chậu").toBeGreaterThanOrEqual(7);
      const ba = hang(than).filter((y) => doan(cua(xr, "SUB", "WHITE"), y) === 3);
      expect(ba.length, "ba nhánh rời").toBeGreaterThanOrEqual(2);
      expect(doan(cua(xr, "SUB", "WHITE"), cao(than)), "chỉ thân giữa ở đỉnh").toBe(1);
      expect(ba[0]!, "nhánh thấp hơn đỉnh").toBeGreaterThan(cao(than));
      expect(cao(chau)).toBeGreaterThanOrEqual(day(than));
      // 130: quả nhọn ở đỉnh, phình xuống dưới, hạt trắng rải, vòng lá vàng rộng hơn quả
      const dt = lay(130);
      const [qua, hat, la] = [cua(dt, "SUB"), cua(dt, "WHITE"), cua(dt, "GOLD")];
      expect(qua.length, "quả").toBeGreaterThanOrEqual(41);
      expect(hat.length, "hạt").toBeGreaterThanOrEqual(5);
      expect(cum(hat), "hạt rải rời").toBeGreaterThanOrEqual(5);
      expect(rongO(qua, cao(qua)), "chỏm nhọn").toBeLessThanOrEqual(2);
      expect(rongT(qua), "phình").toBeGreaterThanOrEqual(9);
      expect(rongT(la), "vòng lá").toBeGreaterThan(rongT(qua));
      expect(tb(la, 1)).toBeGreaterThan(tb(qua, 1) + 2);
      // 131: hai tai rời ở đỉnh; thấy mặt thì hai mắt sẫm trong vành trắng, mỏ vàng giữa; từ sau chỉ thấy lưng màu dây
      const cm = lay(131);
      const lung = cua(cm, "SUB");
      expect(doan(lung, cao(lung)), "hai tai").toBe(2);
      if (truocMat) {
        const [long, mo] = [cua(cm, "WHITE"), cua(cm, "GOLD")];
        const tron = cua(cm, "GRIP").filter((q) => long.some((p) => p[1] === q[1] && p[0] < q[0]) && long.some((p) => p[1] === q[1] && p[0] > q[0])); // prettier-ignore
        for (const h of [-1, 1]) expect(tron.filter((q) => (q[0] + 0.5 - tb(mo, 0)) * h > 1).length, `mắt ${h}`).toBeGreaterThanOrEqual(4); // prettier-ignore
        expect(mo.length, "mỏ").toBeGreaterThanOrEqual(1);
        expect(long.length, "lông mặt").toBeGreaterThanOrEqual(38);
      } else {
        expect(cua(cm, "WHITE", "GOLD"), "lưng cú").toEqual([]);
        expect(new Set(lung.map((q) => q[2])).size, "cánh sẫm").toBeGreaterThanOrEqual(2);
        expect(lung.length, "lưng").toBeGreaterThanOrEqual(82);
      }
      // 132: tán xoè rộng ở trên, thân vàng mảnh và cao ở dưới, có đốt
      const cd = lay(132);
      const [tan, goc] = [cua(cd, "SUB"), cua(cd, "GOLD")];
      expect(tan.length, "tán").toBeGreaterThanOrEqual(63);
      expect(hang(goc).length, "thân cao").toBeGreaterThanOrEqual(6);
      const giuaT = goc.filter((q) => q[1] > day(tan) && q[1] < day(goc) - 1);
      expect(giuaT.length, "thân lộ dưới tán").toBeGreaterThanOrEqual(6);
      expect(rongT(tan), "tán rộng").toBeGreaterThanOrEqual(rongT(giuaT) * 3);
      expect(
        giuaT.filter((q) => q[2] === dai("GOLD")[1]).length,
        "đốt thân",
      ).toBeGreaterThanOrEqual(3);
      expect(cao(tan)).toBeLessThan(cao(goc));
    }
  });
});

describe("khuôn mặt 127-130", () => {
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
        for (const m of MA_MAT_LO_28) {
          expect(cua(mat(S, m, d), "EYE").length + cua(mat(S, m, d), "GRIP", "GOLD", "LIP").length, `${m} ${d}`).toBeGreaterThan(0); // prettier-ignore
          expect(cua(mat(S, m, d, 1), "EYE"), `${m} ${d}`).toEqual([]);
          for (const q of [...mat(S, m, d), ...mat(S, m, d, 1)]) expect(ok.has(q[2])).toBe(true);
          expect(
            [...co(m)].filter((k) => !goc.has(k)),
            `mặt ${m} ${d}`,
          ).toEqual([]);
        }
      }
      for (const m of MA_MAT_LO_28) expect(mat(S, m, "up")).toEqual([]);
    },
  );

  it.each(CO)("%s: nét riêng: vệt than / mày liền / vải trùm / bí ngô", (_i, S) => {
    const max = (p: Diem[], i: 0 | 1) => Math.max(...p.map((q) => q[i]));
    const min = (p: Diem[], i: 0 | 1) => Math.min(...p.map((q) => q[i]));
    const thuong = mat(S, 1);
    const moiY = min(cua(thuong, "LIP"), 1);
    const matY = cua(thuong, "EYE");
    // 127: mỗi má một vệt sẫm nằm ngang ngay dưới mắt, chừa da giữa mặt (nối lại thì ra ria mép)
    const vt = mat(S, 127);
    const thanV = cua(vt, "GRIP").filter((q) => q[1] > max(matY, 1));
    expect(hang(thanV), "một hàng").toHaveLength(1);
    expect(thanV[0]![1], "trên môi").toBeLessThan(moiY);
    for (const h of [-1, 1]) expect(thanV.filter((q) => (q[0] + 0.5) * h > 1).length, `vệt ${h}`).toBeGreaterThanOrEqual(3); // prettier-ignore
    expect(doan(thanV, thanV[0]![1]), "chừa giữa mặt").toBe(2);
    const gan = (p: Diem[]) => Math.min(...p.map((q) => Math.abs(q[0] + 0.5)));
    expect(gan(thanV), "không lấn vào trong khoé mắt").toBeGreaterThanOrEqual(gan(cua(thuong, "EYE", "WHITE"))); // prettier-ignore
    expect(cua(vt, "EYE"), "mắt giữ nguyên").toEqual(matY);
    // 128: hai mày nối liền thành một vệt dày hai hàng, trên mắt, cân hai bên
    const mi = cua(mat(S, 128), "GRIP").filter((q) => q[1] < min(matY, 1));
    expect(hang(mi).length, "dày").toBe(2);
    for (const y of hang(mi)) expect(doan(mi, y), `liền hàng ${y}`).toBe(1);
    expect(max(mi, 0) - min(mi, 0) + 1, "dài qua hai mắt").toBeGreaterThanOrEqual(max(matY, 0) - min(matY, 0) + 1); // prettier-ignore
    expect(Math.abs(tb(mi, 0)), "cân").toBeLessThan(0.6);
    // 129: vải trên và dưới, chừa đúng khe mắt; mép vải sáng hơn; không thấy môi
    const ah = mat(S, 129);
    const vaiA = cua(ah, "STEEL");
    const [tren, duoi] = [vaiA.filter((q) => q[1] < min(matY, 1)), vaiA.filter((q) => q[1] > max(matY, 1))]; // prettier-ignore
    expect(tren.length, "vải trên").toBeGreaterThanOrEqual(32);
    expect(duoi.length, "vải dưới").toBeGreaterThanOrEqual(28);
    expect(tren.length + duoi.length, "khe mắt trống").toBe(vaiA.length);
    for (const y of hang(vaiA)) expect(doan(vaiA, y), `vải liền hàng ${y}`).toBe(1);
    expect(cua(ah, "LIP"), "che môi").toEqual([]);
    expect(cua(ah, "EYE"), "mắt giữ nguyên").toEqual(matY);
    const mepA = duoi.filter((q) => q[1] === min(duoi, 1));
    expect(new Set(mepA.map((q) => q[2])), "mép sáng").toEqual(new Set([dai("STEEL")[2]]));
    // 130: mặt nạ vàng có múi, chừa hai mắt, hai lỗ mũi, miệng răng cưa hai hàng
    const bn = mat(S, 130);
    const [vo, khoet] = [cua(bn, "GOLD"), cua(bn, "GRIP").filter((q) => q[1] >= max(matY, 1))];
    expect(vo.length, "vỏ bí").toBeGreaterThanOrEqual(73);
    expect(new Set(vo.map((q) => q[2])).size, "múi").toBeGreaterThanOrEqual(2);
    expect(cua(bn, "EYE"), "mắt giữ nguyên").toEqual(matY);
    expect(cua(bn, "LIP"), "che môi").toEqual([]);
    // che mặt mà che luôn mắt thì hỏng: hai món trùm mặt giữ đủ tròng mắt ở cả hướng ngang lẫn chéo
    for (const m of [129, 130])
      for (const d of ["right", "down_right"])
        expect(cua(mat(S, m, d), "EYE"), `${m} ${d}: tròng mắt`).toEqual(cua(mat(S, 1, d), "EYE"));
    const mieng = khoet.filter((q) => q[1] >= moiY);
    const rang = mieng.filter((q) => q[1] === min(mieng, 1));
    expect(rang.length, "răng cưa").toBeGreaterThanOrEqual(3);
    expect(doan(rang, min(mieng, 1)), "răng rời nhau").toBe(rang.length);
    expect(max(mieng, 0) - min(mieng, 0) + 1, "miệng rộng").toBeGreaterThanOrEqual(5);
    expect(khoet.filter((q) => q[1] < moiY).length, "mũi").toBeGreaterThanOrEqual(2);
  });
});

describe("phụ kiện 111-114", () => {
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
              const moi = MA_PHU_KIEN_28.map((m: string) => ve(S, m, g, d, a, f)) as Diem[][];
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
              ].map((m) => ve(S, m, g, d, a, f)); // prettier-ignore
              const het = [...cu, ...moi].map((p) => JSON.stringify(p));
              expect(new Set(het).size).toBe(f ? 4 : 108);
              moi.forEach((p, i) => {
                const nhan = `${MA_PHU_KIEN_28[i]} ${g} ${d} ${a} ${f}`;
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

  it.each(CO)(
    "%s: chéo sau: thư có cánh, máy bay giấy không che bàn tay giơ lên khi bổ",
    (_i, S) => {
      for (const g of GENDERS)
        for (const m of ["112", "113"]) {
          const F = frameLayers(S, { ...LOOKS[g], phuKien: m }, "up_right", "cast_slam", 0) as any;
          const T = F.J.armR.hand;
          const p = diem(F.parts.accessory.layer.paint());
          const gan = Math.min(...p.map((q) => Math.hypot(q[0] - T.x, q[1] - T.y)));
          expect(gan, `${m} ${g}`).toBeGreaterThan(6);
          if (m !== "113") continue;
          // sang trái thì mũi máy bay cũng quay sang trái, không đâm vào đầu
          const giay = cua(p, "MAIN");
          const x0 = Math.min(...giay.map((q) => q[0]));
          expect(x0, `${g}: bên trái đầu`).toBeLessThan(F.J.headAnchor.x);
          expect(giay.filter((q) => q[0] === x0).length, `${g}: mũi quay ra`).toBe(1);
          expect(tb(cua(p, "SUB"), 0), `${g}: gió phía đầu`).toBeGreaterThan(tb(giay, 0));
        }
    },
  );

  it.each(CO)("%s: nét riêng: ốc sên / thư có cánh / máy bay giấy / ngựa gỗ", (_i, S) => {
    const thap = (p: Diem[]) => Math.max(...p.map((q) => q[1]));
    for (const g of GENDERS)
      for (const d of DRAWN_DIRS) {
        const nhan = `${g} ${d}`;
        const J = skeleton(S, g, d, "idle", 0) as any;
        const nhip = (m: string) => [0, 1, 2, 3, 4, 5].map((f) => ve(S, m, g, d, "walk", f));
        for (const m of MA_PHU_KIEN_28)
          expect(new Set(nhip(m).map((p) => JSON.stringify(p))).size, `${m} ${nhan}: động theo nhịp`).toBeGreaterThan(1); // prettier-ignore
        const lung = d === "up" || d === "up_right";
        const cao = (p: Diem[]) => Math.min(...p.map((q) => q[1]));
        const khac = (m: string, r: string[]) => new Set(nhip(m).map((p) => {
          const [ax, ay] = [Math.min(...p.map((q) => q[0])), cao(p)];
          return cua(p, ...r).map((q) => `${q[0] - ax},${q[1] - ay}`).sort().join();
        })).size; // prettier-ignore
        // 111: ốc sên sát đất bên chân, vỏ màu phụ có xoắn sẫm ở trên thân, hai cuống mắt thò thụt
        const os_ = ve(S, "111", g, d);
        const [thanO, voO] = [cua(os_, "MAIN"), cua(os_, "SUB")];
        expect(thap(os_), nhan).toBeGreaterThanOrEqual(S.ground - 2);
        expect(Math.abs(tb(os_, 0) - J.hipC.x), nhan).toBeGreaterThan(8);
        expect(thanO.length, `${nhan}: thân ốc`).toBeGreaterThanOrEqual(27);
        expect(voO.length, `${nhan}: vỏ`).toBeGreaterThanOrEqual(36);
        expect(new Set(voO.map((q) => q[2])).size, `${nhan}: xoắn`).toBeGreaterThanOrEqual(2);
        expect(tb(voO, 1), nhan).toBeLessThan(tb(thanO, 1) - 1);
        expect(khac("111", ["MAIN"]), `${nhan}: thò thụt`).toBeGreaterThan(1);
        // 112: phong thư màu chính, dấu xi màu phụ ở giữa, hai cánh trắng hai bên vỗ
        const pt = ve(S, "112", g, d);
        const [phong, xi, canh] = [cua(pt, "MAIN"), cua(pt, "SUB"), cua(pt, "WHITE")];
        expect(phong.length, `${nhan}: phong thư`).toBeGreaterThanOrEqual(19);
        expect(xi.length, `${nhan}: dấu xi`).toBeGreaterThanOrEqual(1);
        expect(Math.abs(tb(xi, 0) - tb(phong, 0)), `${nhan}: xi giữa`).toBeLessThan(1);
        for (const h of [-1, 1]) expect(canh.filter((q) => (q[0] + 0.5 - tb(phong, 0)) * h > 2).length, `${nhan}: cánh ${h}`).toBeGreaterThanOrEqual(5); // prettier-ignore
        expect(khac("112", ["WHITE"]), `${nhan}: vỗ cánh`).toBeGreaterThan(1);
        expect(thap(pt), nhan).toBeLessThan(J.hipC.y);
        // 113: máy bay giấy nhọn dần ra XA đầu, vệt gió màu phụ ở phía đuôi
        const mb = ve(S, "113", g, d);
        const [giay, gio] = [cua(mb, "MAIN"), cua(mb, "SUB")];
        expect(giay.length, `${nhan}: giấy`).toBeGreaterThanOrEqual(18);
        const xa = tb(giay, 0) > J.headAnchor.x ? 1 : -1;
        const Xg = giay.map((q) => q[0] * xa);
        const cotG = (x: number) => giay.filter((q) => q[0] * xa === x).length;
        expect(cotG(Math.max(...Xg)), `${nhan}: mũi nhọn`).toBe(1);
        expect(Math.max(...Xg.map(cotG)), `${nhan}: thân giấy`).toBeGreaterThanOrEqual(3);
        expect((tb(giay, 0) - tb(gio, 0)) * xa, `${nhan}: gió sau đuôi`).toBeGreaterThan(1);
        expect(khac("113", ["SUB"]), `${nhan}: gió bay`).toBeGreaterThan(1);
        expect(thap(mb), nhan).toBeLessThan(J.hipC.y);
        // 114: ngựa đứng hai chân trên đế cong màu phụ (không có đế thì nhìn ra con chó), bờm vàng, đế bập bênh
        const ng = ve(S, "114", g, d);
        const [ngua, de, bom] = [cua(ng, "MAIN"), cua(ng, "SUB"), cua(ng, "GOLD")];
        expect(thap(ng), nhan).toBeGreaterThanOrEqual(S.ground - 2);
        expect(ngua.length, `${nhan}: ngựa`).toBeGreaterThanOrEqual(33);
        expect(bom.length, `${nhan}: bờm đuôi`).toBeGreaterThanOrEqual(13);
        const deD = de.filter((q) => q[1] > thap(ngua));
        expect(deD.length, `${nhan}: đế`).toBeGreaterThanOrEqual(10);
        expect(hang(ngua).filter((y) => doan(ngua, y) === 2).length, `${nhan}: hai chân`).toBeGreaterThanOrEqual(5); // prettier-ignore
        expect(khac("114", ["SUB"]), `${nhan}: bập bênh`).toBeGreaterThan(1);
      }
  });
});

describe("ngoại hình vũ khí 116-119", () => {
  const o = (S: any, m: string, a = 0) => {
    const t = kiemTile(S, a, m).paint() as any;
    return diem(t, t.w / 2, t.h / 2);
  };
  it.each(CO)(
    "%s: đủ tám góc khác nhau, trong ô, mũi ngang mũi mẫu L0, khác mọi vũ khí cũ, chỉ màu quy ước",
    (_i, S) => {
      const ok = new Set(["MAIN", "SUB", "GOLD", "WHITE", "GRIP"].flatMap(dai));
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
      ];
      expect(new Set(het.map((m) => JSON.stringify(o(S, m)))).size).toBe(het.length);
      for (const m of MA_KIEM_LO_28) {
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

  it.each(CO)("%s: nét riêng: chổi lông gà / ô khép / xiên nướng / kính viễn vọng", (_i, S) => {
    const max = (p: Diem[], i: 0 | 1) => Math.max(...p.map((q) => q[i]));
    const min = (p: Diem[], i: 0 | 1) => Math.min(...p.map((q) => q[i]));
    const rong = (p: Diem[]) => max(p, 1) - min(p, 1) + 1;
    const beX = (p: Diem[], x: number) => rong(p.filter((q) => q[0] === x));
    // 116: cán vàng mảnh, chùm lông rộng nhất ở giữa, từng lớp hai màu xen nhau
    const cl = o(S, "116").filter((q) => q[0] > 0);
    const lg = cua(cl, "MAIN", "SUB");
    const giuaL = Math.round((min(lg, 0) + max(lg, 0)) / 2);
    expect(rong(lg), "chùm lông").toBeGreaterThanOrEqual(10);
    expect(beX(lg, giuaL), "phình giữa").toBeGreaterThan(beX(lg, max(lg, 0)));
    expect(rong(cua(cl, "GOLD")), "cán mảnh").toBeLessThanOrEqual(3);
    expect(tb(cua(cl, "GOLD"), 0)).toBeLessThan(min(lg, 0) + 2);
    expect(cum(cua(cl, "SUB")), "lớp lông").toBeGreaterThanOrEqual(3);
    // 117: thon dần về mũi vàng, múi sáng ở giữa, đai buộc vàng ngang thân
    const od = o(S, "117").filter((q) => q[0] > 0);
    const vaiO = cua(od, "MAIN", "SUB");
    expect(rong(vaiO), "thon dần").toBeGreaterThanOrEqual(beX(vaiO, max(vaiO, 0) - 1) + 2); // prettier-ignore
    expect(Math.abs(tb(cua(od, "SUB"), 1) - tb(cua(od, "MAIN"), 1)), "múi giữa").toBeLessThan(0.6);
    const vang = cua(od, "GOLD");
    expect(vang.filter((q) => q[0] > max(vaiO, 0)).length, "mũi ô").toBeGreaterThanOrEqual(1);
    const daiO = vang.filter((q) => q[0] < max(vaiO, 0));
    expect(rong(daiO), "đai buộc").toBeGreaterThanOrEqual(6);
    // 118: bốn miếng xen nhau thịt, rau, cách nhau bởi que vàng; miếng thịt to hơn
    const xn = o(S, "118").filter((q) => q[0] > 0);
    const [thit, rau] = [cua(xn, "MAIN"), cua(xn, "SUB")];
    expect([cum(thit), cum(rau)], "hai thịt hai rau").toEqual([2, 2]);
    expect(rong(thit), "thịt to hơn").toBeGreaterThan(rong(rau));
    expect(min(thit, 0)).toBeLessThan(min(rau, 0));
    expect(max(thit, 0), "xen nhau").toBeGreaterThan(min(rau, 0));
    expect(hang(cua(xn, "GOLD"), 0).length, "que").toBeGreaterThanOrEqual(5);
    // 119: ba đốt ống to dần, hai khoen vàng ở chỗ nối, tròng kính trắng ở mũi
    const kv = o(S, "119").filter((q) => q[0] > 0);
    const [ongK, trong_] = [cua(kv, "MAIN", "SUB"), cua(kv, "WHITE")];
    const khoen = cua(kv, "GOLD").filter((q) => q[0] > min(ongK, 0));
    expect(cum(khoen), "hai khoen").toBe(2);
    const dot = [min(ongK, 0), Math.round(tb(cua(kv, "SUB"), 0) - 0.5), max(ongK, 0) - 1].map((x) => beX(ongK, x)); // prettier-ignore
    expect(dot[1]!, "đốt giữa").toBeGreaterThan(dot[0]!);
    expect(dot[2]!, "đốt mũi").toBeGreaterThan(dot[1]!);
    expect(min(trong_, 0), "tròng ở mũi").toBeGreaterThanOrEqual(max(ongK, 0));
    expect(trong_.length, "tròng kính").toBeGreaterThanOrEqual(6);
  });
});

it("tờ lớp và thẻ đã commit đúng bằng đầu ra của mã; gói game chưa có tệp nào của lô", () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "lo-28-"));
  try {
    writeLo28(path.join(dir, "lop"));
    for (const S of SZ) {
      const [a, b] = [path.join(dir, "lop", S.id), repo(`docs/art/ngoai-hinh/lo-28/${S.id}`)];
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
    writeLo28TuLam(dir);
    const doc = (d: string) => JSON.parse(fs.readFileSync(path.join(d, "manifest.json"), "utf-8"));
    const [moi, cu] = [doc(dir), doc(repo("docs/art/tu-lam"))];
    const the = theLo28() as any[];
    expect(the.map((t) => t.ma)).toEqual([
      ...MA_TOC_LO_28.map((m: number) => `TOC-${m}`),
      ...MA_MAT_LO_28.map((m: number) => `MAT-${m}`),
      ...MA_PHU_KIEN_28.map((m) => `PK-${m}`),
      ...MA_KIEM_LO_28.map((m: string) => `VK-${m.padStart(2, "0")}`),
    ]);
    for (const t of the) {
      expect(cu.ma[t.ma]).toEqual(moi.ma[t.ma]);
      expect(t.chu_thich.length, t.ma).toBeLessThanOrEqual(200);
      expect(t.chu_thich).not.toContain("undefined");
      expect(
        fs
          .readFileSync(repo(`docs/art/tu-lam/${t.ma}/T.png`))
          .equals(fs.readFileSync(path.join(dir, t.ma, "T.png"))),
        `${t.ma} lệch: chạy node client/scripts/avatar/the-lo-28.mjs`,
      ).toBe(true);
    }
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
}, 60000);
