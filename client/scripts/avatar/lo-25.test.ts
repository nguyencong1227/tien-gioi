// Lô ngoại hình hai mươi lăm (QUYET_DINH_M3 mục 100.4, #2830): kiểu tóc 117-120, mặt 115-118, phụ kiện 99-102, ngoại hình vũ khí 104-107.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { COSMETICS } from "../../../shared/src/cosmetics";
import { composeFrame, LOOKS } from "./compose.mjs";
import { MA_MAT_MOI, MA_TOC_MOI } from "./dau-moi.mjs";
import { MA_MAT_MOI_2, MA_TOC_MOI_2 } from "./dau-moi-2.mjs";
import { DRAWN_DIRS, GENDERS, SHEET_ANIMS, writeLo25 } from "./gen-avatar.mjs";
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
import * as LO25 from "./lo-25.mjs";
import { MA_KIEM_LO_9, MA_MAT_LO_9, MA_PHU_KIEN_9, MA_TOC_LO_9 } from "./lo-9.mjs";
import { MA_MAT, matTile } from "./mat.mjs";
import { MA_PHU_KIEN_2, phuKienLayer2 } from "./phu-kien-2.mjs";
import { MA_PHU_KIEN_3 } from "./phu-kien-3.mjs";
import { SIZES, skeleton } from "./rig.mjs";
import { MA_SHOP } from "./shop.mjs";
import { theLo25, writeLo25TuLam } from "./the-lo-25.mjs";
import { MA_TOC, tocLay, tocSau, tocTruoc } from "./toc.mjs";

const { KIEM_LO_25, KIEM_LO_25_MAU, MA_KIEM_LO_25, MA_MAT_LO_25, MA_PHU_KIEN_25, MA_TOC_LO_25, PHU_KIEN_25, PHU_KIEN_25_MAU, TOC_LO_25 } = LO25 as any; // prettier-ignore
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

it("mã nối tiếp các lô trước, chưa có trong `COSMETICS`, mỗi giới hai kiểu tóc, mỗi vũ khí / phụ kiện một cặp màu", () => {
  expect(MA_TOC_LO_25).toEqual([117, 118, 119, 120]);
  expect(MA_KIEM_LO_25).toEqual(["104", "105", "106", "107"]);
  expect(Object.keys(KIEM_LO_25_MAU)).toEqual(MA_KIEM_LO_25);
  expect(MA_MAT_LO_25).toEqual([115, 116, 117, 118]);
  expect(MA_PHU_KIEN_25).toEqual(["99", "100", "101", "102"]);
  expect(Object.keys(PHU_KIEN_25_MAU)).toEqual(MA_PHU_KIEN_25);
  for (const [o, ds] of [
    ["hair", MA_TOC_LO_25],
    ["weaponSkin", MA_KIEM_LO_25.map(Number)],
    ["face", MA_MAT_LO_25],
    ["accessory", MA_PHU_KIEN_25.map(Number)],
  ] as const)
    for (const c of COSMETICS.filter((k) => k.slot === o)) expect(ds).not.toContain(c.code);
  for (const g of ["nam", "nu"])
    expect(Object.values(TOC_LO_25).filter((d: any) => d.cho === g)).toHaveLength(2);
  const id = [...Object.values(KIEM_LO_25), ...Object.values(PHU_KIEN_25)].map((d: any) => d.id);
  expect(new Set([...id, ...COSMETICS.map((c) => c.id)]).size).toBe(id.length + COSMETICS.length);
});

describe("kiểu tóc 117-120", () => {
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
      for (const m of MA_TOC_LO_25)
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
    for (const m of MA_TOC_LO_25) {
      const mon = (p: Diem[]) => rong(cua(p, "GOLD", "WHITE", "SUB").filter((q) => q[1] < -S.headR * 0.9)); // prettier-ignore
      const thang = mon(truoc(S, m));
      expect(mon(truoc(S, m, "down_right")), `${m} trước`).toBeGreaterThan(thang * 0.5);
      expect(mon(dau(S, tocLay(S, "up_right", 0, m))), `${m} sau`).toBeGreaterThan(thang * 0.5);
    }
  });

  it.each(CO)("%s: không kiểu nào che mắt của mặt nào", (_i, S) => {
    for (const d of ["down", "right"])
      for (const t of MA_TOC_LO_25) {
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
      const hangT = (p: Diem[], y: number) => p.filter((q) => q[1] === y).length;
      // 117: thân trắng, chóp và hai cánh màu dây, cửa kính sẫm có ánh vàng, lửa vàng dưới đuôi
      const tl = lay(117);
      const [than, chop, lua] = [cua(tl, "WHITE"), cua(tl, "SUB"), cua(tl, "GOLD")];
      expect(than.length, "thân").toBeGreaterThanOrEqual(24);
      expect(chop.length, "chóp và cánh").toBeGreaterThanOrEqual(32);
      expect(hangT(chop, cao(chop)), "chóp nhọn").toBe(1);
      expect(cao(chop)).toBeLessThan(cao(than));
      const xt = tb(than, 0);
      for (const h of [-1, 1]) expect(chop.filter((q) => (q[0] + 0.5 - xt) * h > 3).length, `cánh ${h}`).toBeGreaterThanOrEqual(6); // prettier-ignore
      expect(lua.filter((q) => q[1] > tb(than, 1)).length, "lửa").toBeGreaterThanOrEqual(9);
      expect(cua(tl, "GRIP").filter((q) => q[1] < tb(than, 1) + 1).length, "cửa kính").toBeGreaterThanOrEqual(5); // prettier-ignore
      // 118: miệng tách vàng nước trà, vân màu dây trên thân trắng, khói rời ở trên, quai một bên
      const tt = lay(118);
      const [su, tra, van] = [cua(tt, "WHITE"), cua(tt, "GOLD"), cua(tt, "SUB")];
      expect(tra.length, "trà").toBeGreaterThanOrEqual(7);
      expect(new Set(tra.map((q) => q[1])).size).toBe(1);
      expect(van.length, "vân").toBeGreaterThanOrEqual(10);
      expect(su.filter((q) => q[1] < tra[0]![1] - 1).length, "khói").toBeGreaterThanOrEqual(6);
      expect(Math.abs(tb(su.filter((q) => q[1] > tra[0]![1]), 0) - tb(tra, 0)), "quai lệch một bên").toBeGreaterThan(0.4); // prettier-ignore
      // 119: mũ sẫm vành rộng, đầu nhỏ thân to, mũi vàng, khăn màu dây ở giữa
      const nt = lay(119);
      const [tuyet, muT, khan, muiT] = [cua(nt, "WHITE"), cua(nt, "GRIP"), cua(nt, "SUB"), cua(nt, "GOLD")]; // prettier-ignore
      expect(tuyet.length, "tuyết").toBeGreaterThanOrEqual(55);
      expect(cao(muT)).toBeLessThan(cao(tuyet));
      expect(hangT(muT, cao(tuyet) - 1), "vành mũ").toBe(7);
      expect(khan.length, "khăn").toBeGreaterThanOrEqual(10);
      expect(rongT(tuyet.filter((q) => q[1] > tb(khan, 1) + 1))).toBeGreaterThan(rongT(tuyet.filter((q) => q[1] < cao(khan))) + 3); // prettier-ignore
      if (lay === LAY[0]) {
        expect(muiT.length, "mũi").toBeGreaterThanOrEqual(2);
        expect(tb(muiT, 1)).toBeLessThan(cao(khan));
      } else {
        // nhìn từ sau: không mũi, không mắt, không cúc áo
        expect(muiT, "mũi sau gáy").toEqual([]);
        expect(
          muT.filter((q) => q[1] > cao(tuyet)),
          "mắt, cúc sau gáy",
        ).toEqual([]);
      }
      // 120: đĩa màu dây rộng hết ô, vòm kính trắng ở trên, đèn vàng rời nhau quanh đĩa
      const db = lay(120);
      const [dia, vom, den] = [cua(db, "SUB"), cua(db, "WHITE"), cua(db, "GOLD")];
      expect(rongT(dia), "đĩa").toBeGreaterThanOrEqual(15);
      expect(vom.length, "vòm").toBeGreaterThanOrEqual(19);
      expect(tb(vom, 1)).toBeLessThan(cao(dia));
      const hangDen = den.filter(
        (q) => q[1] >= cao(dia) && q[1] <= Math.max(...dia.map((p) => p[1])),
      );
      expect(cum(hangDen), "đèn").toBeGreaterThanOrEqual(5);
    }
  });
});

describe("khuôn mặt 115-118", () => {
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
        for (const m of MA_MAT_LO_25) {
          expect(cua(mat(S, m, d), "EYE").length + cua(mat(S, m, d), "GRIP", "GOLD", "LIP").length, `${m} ${d}`).toBeGreaterThan(0); // prettier-ignore
          expect(cua(mat(S, m, d, 1), "EYE"), `${m} ${d}`).toEqual([]);
          for (const q of [...mat(S, m, d), ...mat(S, m, d, 1)]) expect(ok.has(q[2])).toBe(true);
          expect(
            [...co(m)].filter((k) => !goc.has(k)),
            `mặt ${m} ${d}`,
          ).toEqual([]);
        }
      }
      for (const m of MA_MAT_LO_25) expect(mat(S, m, "up")).toEqual([]);
    },
  );

  it.each(CO)("%s: nét riêng: mắt bầm / kẻ mắt / kính sao / vết cào", (_i, S) => {
    const max = (p: Diem[], i: 0 | 1) => Math.max(...p.map((q) => q[i]));
    const min = (p: Diem[], i: 0 | 1) => Math.min(...p.map((q) => q[i]));
    const thuong = mat(S, 1);
    // 115: chỉ MỘT mắt có quầng bầm sẫm
    const bam = [-1, 1].map((h) => mat(S, 115).filter((q) => q[2] === dai("LIP")[3] && (q[0] + 0.5) * h > 0).length); // prettier-ignore
    expect(Math.max(...bam), "quầng bầm").toBeGreaterThanOrEqual(9);
    expect(Math.min(...bam), "mắt kia").toBe(0);
    // 116: đuôi mắt đen kéo ra xa hơn mắt thường ở hai bên, phấn vàng trên mí
    const ke = mat(S, 116);
    const toiM = (p: Diem[]) => cua(p, "HAIR").filter((q) => q[1] >= 0);
    for (const h of [-1, 1]) {
      const ben = (p: Diem[]) => p.filter((q) => (q[0] + 0.5) * h > 0);
      expect(ben(toiM(ke)).filter((q) => q[1] === 0).length, `đuôi mắt kéo dài ${h}`).toBe(ben(toiM(thuong)).filter((q) => q[1] === 0).length + 2); // prettier-ignore
      expect(ben(toiM(ke)).length, `kẻ mắt ${h}`).toBeGreaterThanOrEqual(ben(toiM(thuong)).length + 2); // prettier-ignore
      expect(ben(cua(ke, "GOLD")).filter((q) => q[1] === -1).length, `phấn ${h}`).toBeGreaterThanOrEqual(3); // prettier-ignore
    }
    expect(cua(ke, "GOLD").filter((q) => q[1] < -2).length, "giọt trán").toBeGreaterThanOrEqual(4); // prettier-ignore
    // nhìn ngang: không có chấm đen rời trên má dưới mắt
    const matN = mat(S, 116, "right");
    const chan = max(cua(matN, "EYE"), 1);
    expect(
      cua(matN, "HAIR").filter((q) => q[1] > chan),
      "chấm trên má",
    ).toEqual([]);
    // góc chéo: tròng sẫm ở cả hai mắt, bên xa cũng đủ ba cột
    const kinhC = cua(mat(S, 117, "down_right"), "GRIP");
    const xaC = new Set(kinhC.map((q) => q[0]).filter((x) => x > S.headR * 0.2));
    expect(xaC.size, "tròng xa").toBe(3);
    // cột ngoài cùng bị tóc mai che: tròng phải lấn về phía sống mũi, trước cả cột con ngươi
    expect(Math.min(...xaC), "tròng xa lấn về mũi").toBeLessThan(Math.round(S.headR * 0.5));
    // 117: mỗi mắt một tròng kính sẫm trong gọng vàng có chóp nhọn ở trên
    const kinh = mat(S, 117);
    for (const h of [-1, 1]) {
      const ben = (p: Diem[]) => p.filter((q) => (q[0] + 0.5) * h > 0);
      expect(ben(cua(kinh, "GRIP")).length, `tròng ${h}`).toBeGreaterThanOrEqual(4);
      const gong = ben(cua(kinh, "GOLD"));
      expect(gong.length, `gọng ${h}`).toBeGreaterThanOrEqual(6);
      expect(
        gong.filter((q) => q[1] === min(gong, 1)),
        `chóp ${h}`,
      ).toHaveLength(1);
    }
    // 118: các vết cào đỏ chỉ ở một bên má, rời khỏi miệng
    const cao8 = cua(mat(S, 118), "LIP").filter((q) => q[2] !== dai("LIP")[2] || Math.abs(q[0] + 0.5) > 1); // prettier-ignore
    const vet = [-1, 1].map((h) => cao8.filter((q) => (q[0] + 0.5) * h > 1).length);
    expect(Math.max(...vet), "vết cào").toBeGreaterThanOrEqual(4);
    expect(Math.min(...vet), "má kia").toBe(0);
    expect(max(cao8, 1) - min(cao8, 1), "vết dài").toBeGreaterThanOrEqual(1);
  });
});

describe("phụ kiện 99-102", () => {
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
              const moi = MA_PHU_KIEN_25.map((m: string) => ve(S, m, g, d, a, f)) as Diem[][];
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
              ].map((m) => ve(S, m, g, d, a, f)); // prettier-ignore
              const het = [...cu, ...moi].map((p) => JSON.stringify(p));
              expect(new Set(het).size).toBe(f ? 4 : 96);
              moi.forEach((p, i) => {
                const nhan = `${MA_PHU_KIEN_25[i]} ${g} ${d} ${a} ${f}`;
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

  it.each(CO)("%s: nét riêng: ếch con / ống phản lực / nốt nhạc / phao vịt", (_i, S) => {
    const thap = (p: Diem[]) => Math.max(...p.map((q) => q[1]));
    for (const g of GENDERS)
      for (const d of DRAWN_DIRS) {
        const nhan = `${g} ${d}`;
        const J = skeleton(S, g, d, "idle", 0) as any;
        const nhip = (m: string) => [0, 1, 2, 3, 4, 5].map((f) => ve(S, m, g, d, "walk", f));
        for (const m of MA_PHU_KIEN_25)
          expect(new Set(nhip(m).map((p) => JSON.stringify(p))).size, `${m} ${nhan}: động theo nhịp`).toBeGreaterThan(1); // prettier-ignore
        const lung = d === "up" || d === "up_right";
        // 99: ếch sát đất bên chân, bụng sáng; thấy mặt thì có mắt trắng; nhảy khỏi đất theo nhịp
        const ech = ve(S, "99", g, d);
        expect(thap(ech), nhan).toBeGreaterThanOrEqual(S.ground - 3);
        expect(Math.abs(tb(ech, 0) - J.hipC.x), nhan).toBeGreaterThan(8);
        expect(cua(ech, "MAIN").length, `${nhan}: thân ếch`).toBeGreaterThanOrEqual(31);
        if (!lung) {
          expect(cua(ech, "WHITE").length, `${nhan}: mắt ếch`).toBeGreaterThanOrEqual(2);
          expect(cua(ech, "SUB").length, `${nhan}: bụng ếch`).toBeGreaterThanOrEqual(5);
        } else expect(cua(ech, "WHITE", "SUB"), `${nhan}: lưng ếch`).toEqual([]);
        expect(new Set(nhip("99").map(thap)).size, `${nhan}: nhảy`).toBe(2);
        // 100: chóp đỏ và thân ống trên vai; nhìn từ sau thấy hai ống tách nhau, lửa dài ngắn theo nhịp
        const pl = ve(S, "100", g, d);
        expect(pl.length, `${nhan}: ống phản lực`).toBeGreaterThanOrEqual(22);
        if (d !== "down") {
          expect(cua(pl, "GOLD", "WHITE").length, `${nhan}: lửa`).toBeGreaterThanOrEqual(14);
          expect(tb(cua(pl, "GOLD", "WHITE"), 1), nhan).toBeGreaterThan(thap(cua(pl, "MAIN")));
          expect(new Set(nhip("100").map((p) => cua(p, "GOLD", "WHITE").length)).size, `${nhan}: lửa phụt`).toBeGreaterThan(1); // prettier-ignore
        }
        if (d === "up") expect(cum(pl), `${nhan}: hai ống`).toBe(2);
        // nhìn trước: hai ống nằm ngoài vai, dưới cằm, không thành dây buộc tóc cạnh má
        if (d === "down") {
          expect(Math.min(...pl.map((q) => q[1])), `${nhan}: dưới cằm`).toBeGreaterThan(J.headAnchor.y + S.headR * 0.7); // prettier-ignore
          for (const h of [-1, 1]) expect(Math.max(...pl.map((q) => (q[0] + 0.5 - J.hipC.x) * h)), `${nhan}: ngoài vai ${h}`).toBeGreaterThan(S.id === "40x52" ? 9 : 11); // prettier-ignore
        }
        // 101: nốt đôi và nốt nhỏ một bên, nốt đơn màu phụ bên kia, đều cạnh đầu
        const nn = ve(S, "101", g, d);
        expect(cum(nn), `${nhan}: ba nốt`).toBe(3);
        expect((tb(cua(nn, "MAIN"), 0) - J.headAnchor.x) * (tb(cua(nn, "SUB"), 0) - J.headAnchor.x), `${nhan}: hai bên`).toBeLessThan(0); // prettier-ignore
        expect(cua(nn, "MAIN").length, `${nhan}: nốt hồng`).toBeGreaterThanOrEqual(34);
        expect(cua(nn, "SUB").length, `${nhan}: nốt lam`).toBeGreaterThanOrEqual(14);
        expect(thap(nn), nhan).toBeLessThan(J.hipC.y);
        // 102: vòng phao ôm hông rộng hơn cao; thấy mặt vịt có mỏ cam, sau lưng chỉ có đuôi
        const pv = ve(S, "102", g, d);
        const phao = cua(pv, "MAIN");
        const rongP = Math.max(...phao.map((q) => q[0])) - Math.min(...phao.map((q) => q[0])) + 1;
        expect(rongP, `${nhan}: phao rộng`).toBeGreaterThanOrEqual(16);
        expect(phao.length, `${nhan}: phao`).toBeGreaterThanOrEqual(39);
        expect(Math.abs(tb(phao, 1) - J.hipC.y), `${nhan}: ở hông`).toBeLessThan(6);
        if (lung) expect(cua(pv, "SUB"), `${nhan}: không mỏ`).toEqual([]);
        else expect(cua(pv, "SUB").length, `${nhan}: mỏ vịt`).toBeGreaterThanOrEqual(5);
        // gục xuống: từ lúc người đổ hẳn thì không còn đầu vịt
        for (const f of [3, 4]) expect(cua(ve(S, "102", g, d, "die", f), "SUB"), `${nhan}: gục ${f}`).toEqual([]); // prettier-ignore
      }
  });
});

describe("ngoại hình vũ khí 104-107", () => {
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
      ];
      expect(new Set(het.map((m) => JSON.stringify(o(S, m)))).size).toBe(het.length);
      for (const m of MA_KIEM_LO_25) {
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

  it.each(CO)("%s: nét riêng: vợt / cưa / chai / que diêm", (_i, S) => {
    const max = (p: Diem[], i: 0 | 1) => Math.max(...p.map((q) => q[i]));
    const min = (p: Diem[], i: 0 | 1) => Math.min(...p.map((q) => q[i]));
    const rong = (p: Diem[]) => max(p, 1) - min(p, 1) + 1;
    // 104: cán quấn màu mảnh, khung tròn viền màu chính quanh lưới trắng
    const vot = o(S, "104").filter((q) => q[0] > 0);
    const [khung, luoi, canV] = [cua(vot, "MAIN"), cua(vot, "WHITE"), cua(vot, "SUB")];
    expect(luoi.length, "lưới").toBeGreaterThanOrEqual(32);
    expect(new Set(luoi.map((q) => q[2])).size, "mắt lưới").toBe(2);
    expect(khung.length, "khung").toBeGreaterThanOrEqual(24);
    expect(rong(khung)).toBeGreaterThan(rong(luoi));
    expect(canV.length, "cán").toBeGreaterThanOrEqual(8);
    expect(tb(canV, 0)).toBeLessThan(min(luoi, 0));
    // 105: tay cầm gỗ, bản thép dài, một mép răng cưa: cột dài cột ngắn xen nhau
    const cua5 = o(S, "105").filter((q) => q[0] > 0);
    const [thep, goC] = [cua(cua5, "MAIN"), cua(cua5, "SUB")];
    expect(thep.length, "bản cưa").toBeGreaterThanOrEqual(46);
    expect(goC.length, "tay cầm").toBeGreaterThanOrEqual(20);
    expect(tb(goC, 0)).toBeLessThan(min(thep, 0) + 1);
    const mepC = [...new Set(thep.map((q) => q[0]))].sort((a, b) => a - b).map((x) => Math.max(...thep.filter((q) => q[0] === x).map((q) => q[1]))); // prettier-ignore
    expect(mepC.filter((v, i) => i && v !== mepC[i - 1]).length, "răng cưa").toBeGreaterThanOrEqual(7); // prettier-ignore
    // 106: cổ hẹp, thân phình, nhãn trắng ngang thân
    const chai = o(S, "106").filter((q) => q[0] > 0);
    const [kinhC, nhan6] = [cua(chai, "MAIN"), cua(chai, "WHITE")];
    expect(kinhC.length, "chai").toBeGreaterThanOrEqual(40);
    expect(nhan6.length, "nhãn").toBeGreaterThanOrEqual(24);
    expect(rong(nhan6)).toBeGreaterThan(rong(kinhC.filter((q) => q[0] < min(kinhC, 0) + 2)) + 3);
    expect(max(kinhC, 0)).toBeGreaterThan(max(nhan6, 0));
    // 107: đầu diêm đỏ, lửa vàng lõi trắng hình giọt: phình ở giữa, nhọn ở chót
    const diem7 = o(S, "107").filter((q) => q[0] > 0);
    const [lua7, loi7, dau7] = [
      cua(diem7, "GOLD", "WHITE"),
      cua(diem7, "WHITE"),
      cua(diem7, "SUB"),
    ];
    expect(lua7.length, "lửa").toBeGreaterThanOrEqual(S.id === "40x52" ? 20 : 28);
    expect(loi7.length, "lõi").toBeGreaterThanOrEqual(4);
    expect(dau7.length, "đầu diêm").toBeGreaterThanOrEqual(4);
    expect(tb(dau7, 0)).toBeLessThan(min(loi7, 0));
    expect(rong(lua7.filter((q) => q[0] > max(lua7, 0) - 1)), "chót nhọn").toBeLessThan(rong(lua7) - 2); // prettier-ignore
    // góc chéo: lửa dài hơn rộng, không thành ô vuông
    const luaC = cua(o(S, "107", 1), "GOLD", "WHITE").filter((q) => q[0] + q[1] > 8);
    const doc = luaC.map((q) => q[0] + q[1]);
    const ngangL = luaC.map((q) => q[0] - q[1]);
    const khoang = (v: number[]) => Math.max(...v) - Math.min(...v);
    expect(khoang(doc), "lửa góc chéo").toBeGreaterThan(khoang(ngangL));
  });
});

it("tờ lớp và thẻ đã commit đúng bằng đầu ra của mã; gói game chưa có tệp nào của lô", () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "lo-25-"));
  try {
    writeLo25(path.join(dir, "lop"));
    for (const S of SZ) {
      const [a, b] = [path.join(dir, "lop", S.id), repo(`docs/art/ngoai-hinh/lo-25/${S.id}`)];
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
    writeLo25TuLam(dir);
    const doc = (d: string) => JSON.parse(fs.readFileSync(path.join(d, "manifest.json"), "utf-8"));
    const [moi, cu] = [doc(dir), doc(repo("docs/art/tu-lam"))];
    const the = theLo25() as any[];
    expect(the.map((t) => t.ma)).toEqual([
      ...MA_TOC_LO_25.map((m: number) => `TOC-${m}`),
      ...MA_MAT_LO_25.map((m: number) => `MAT-${m}`),
      ...MA_PHU_KIEN_25.map((m) => `PK-${m}`),
      ...MA_KIEM_LO_25.map((m: string) => `VK-${m.padStart(2, "0")}`),
    ]);
    for (const t of the) {
      expect(cu.ma[t.ma]).toEqual(moi.ma[t.ma]);
      expect(t.chu_thich.length, t.ma).toBeLessThanOrEqual(200);
      expect(t.chu_thich).not.toContain("undefined");
      expect(
        fs
          .readFileSync(repo(`docs/art/tu-lam/${t.ma}/T.png`))
          .equals(fs.readFileSync(path.join(dir, t.ma, "T.png"))),
        `${t.ma} lệch: chạy node client/scripts/avatar/the-lo-25.mjs`,
      ).toBe(true);
    }
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
}, 60000);
