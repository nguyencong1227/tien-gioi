// Lô ngoại hình hai mươi ba (QUYET_DINH_M3 mục 100.4, #2830): kiểu tóc 109-112, mặt 107-110, phụ kiện 91-94, ngoại hình vũ khí 96-99.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { COSMETICS } from "../../../shared/src/cosmetics";
import { composeFrame, LOOKS } from "./compose.mjs";
import { MA_MAT_MOI, MA_TOC_MOI } from "./dau-moi.mjs";
import { MA_MAT_MOI_2, MA_TOC_MOI_2 } from "./dau-moi-2.mjs";
import { DRAWN_DIRS, GENDERS, SHEET_ANIMS, writeLo23 } from "./gen-avatar.mjs";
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
import * as LO23 from "./lo-23.mjs";
import { MA_KIEM_LO_9, MA_MAT_LO_9, MA_PHU_KIEN_9, MA_TOC_LO_9 } from "./lo-9.mjs";
import { MA_MAT, matTile } from "./mat.mjs";
import { MA_PHU_KIEN_2, phuKienLayer2 } from "./phu-kien-2.mjs";
import { MA_PHU_KIEN_3 } from "./phu-kien-3.mjs";
import { SIZES, skeleton } from "./rig.mjs";
import { MA_SHOP } from "./shop.mjs";
import { theLo23, writeLo23TuLam } from "./the-lo-23.mjs";
import { MA_TOC, tocLay, tocSau, tocTruoc } from "./toc.mjs";

const { KIEM_LO_23, KIEM_LO_23_MAU, MA_KIEM_LO_23, MA_MAT_LO_23, MA_PHU_KIEN_23, MA_TOC_LO_23, PHU_KIEN_23, PHU_KIEN_23_MAU, TOC_LO_23 } = LO23 as any; // prettier-ignore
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
  expect(MA_TOC_LO_23).toEqual([109, 110, 111, 112]);
  expect(MA_KIEM_LO_23).toEqual(["96", "97", "98", "99"]);
  expect(Object.keys(KIEM_LO_23_MAU)).toEqual(MA_KIEM_LO_23);
  expect(MA_MAT_LO_23).toEqual([107, 108, 109, 110]);
  expect(MA_PHU_KIEN_23).toEqual(["91", "92", "93", "94"]);
  expect(Object.keys(PHU_KIEN_23_MAU)).toEqual(MA_PHU_KIEN_23);
  for (const [o, ds] of [
    ["hair", MA_TOC_LO_23],
    ["weaponSkin", MA_KIEM_LO_23.map(Number)],
    ["face", MA_MAT_LO_23],
    ["accessory", MA_PHU_KIEN_23.map(Number)],
  ] as const)
    for (const c of COSMETICS.filter((k) => k.slot === o)) expect(ds).not.toContain(c.code);
  for (const g of ["nam", "nu"])
    expect(Object.values(TOC_LO_23).filter((d: any) => d.cho === g)).toHaveLength(2);
  const id = [...Object.values(KIEM_LO_23), ...Object.values(PHU_KIEN_23)].map((d: any) => d.id);
  expect(new Set([...id, ...COSMETICS.map((c) => c.id)]).size).toBe(id.length + COSMETICS.length);
});

describe("kiểu tóc 109-112", () => {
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
      for (const m of MA_TOC_LO_23)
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
    for (const m of MA_TOC_LO_23) {
      const mon = (p: Diem[]) => rong(cua(p, "GOLD", "WHITE", "SUB").filter((q) => q[1] < -S.headR * 0.9)); // prettier-ignore
      const thang = mon(truoc(S, m));
      expect(mon(truoc(S, m, "down_right")), `${m} trước`).toBeGreaterThan(thang * 0.5);
      expect(mon(dau(S, tocLay(S, "up_right", 0, m))), `${m} sau`).toBeGreaterThan(thang * 0.5);
    }
  });

  it.each(CO)("%s: không kiểu nào che mắt của mặt nào", (_i, S) => {
    for (const d of ["down", "right"])
      for (const t of MA_TOC_LO_23) {
        const toc = new Set(truoc(S, t, d).map((q) => `${q[0]},${q[1]}`));
        for (const f of MAT_HET)
          for (const [x, y] of cua(dau(S, matTile(S, d, 0, f)), "EYE"))
            if ((f !== 9 || y > 0) && toc.has(`${x},${y}`)) expect.fail(`tóc ${t} mặt ${f} ${d}`);
      }
  });

  it.each(CO)("%s: nét riêng của từng kiểu", (_i, S) => {
    const cao = (p: Diem[]) => Math.min(...p.map((q) => q[1]));
    for (const lay of [(m: number) => truoc(S, m), (m: number) => sau(S, m)]) {
      // 109: cá voi màu dây bụng trắng, một mắt sẫm ở phía đầu (bên phải), vòi nước trắng phun cao hơn lưng, đuôi chẻ ở bên trái
      const voi = lay(109);
      const [lung, trangV] = [cua(voi, "SUB"), cua(voi, "WHITE")];
      expect(lung.length).toBeGreaterThanOrEqual(67);
      const matV = cua(voi, "GRIP");
      expect(matV).toHaveLength(1);
      expect(matV[0]![0]).toBeGreaterThan(tb(lung, 0) + 3);
      expect(trangV.filter((q) => q[1] < cao(lung)).length, "vòi nước").toBeGreaterThanOrEqual(6);
      expect(trangV.filter((q) => q[1] > tb(lung, 1)).length, "bụng").toBeGreaterThanOrEqual(16);
      expect(cum(lung.filter((q) => q[1] === cao(lung))), "đuôi chẻ").toBe(3);
      // 110: xúc xắc: mặt trước trắng năm chấm (bốn góc, một giữa), mặt bên xám có chấm, chấm màu dây ở mặt trên
      const xx = lay(110);
      const cham = cua(xx, "GRIP");
      expect(cum(cham), "năm chấm trước, hai chấm bên").toBe(7);
      expect(cham).toHaveLength(24);
      expect(xx.filter((q) => q[2] === dai("WHITE")[2]).length, "mặt bên").toBeGreaterThanOrEqual(
        34,
      );
      expect(cua(xx, "SUB").length, "chấm trên").toBeGreaterThanOrEqual(4);
      expect(Math.max(...cua(xx, "SUB").map((q) => q[1]))).toBeLessThan(cao(cham));
      // 111: hai quả màu dây rời nhau có vệt sáng, cuống sẫm chụm ở trên, lá vàng
      const ad = lay(111);
      const [qua, cuong] = [cua(ad, "SUB", "WHITE"), cua(ad, "GRIP")];
      expect(cum(qua)).toBe(2);
      expect(qua.length).toBeGreaterThanOrEqual(52);
      expect(cum(cua(ad, "WHITE")), "vệt sáng").toBe(2);
      expect(cuong.length).toBeGreaterThanOrEqual(13);
      expect(tb(cuong, 1)).toBeLessThan(cao(qua));
      expect(cua(ad, "GOLD").length, "lá").toBeGreaterThanOrEqual(10);
      // 112: đầu tròn màu dây, hai mắt trắng con ngươi sẫm, tua xoè rộng hơn đầu ở dưới
      const bt = lay(112);
      const thanB = cua(bt, "SUB");
      expect(thanB.length).toBeGreaterThanOrEqual(98);
      expect(cua(bt, "GRIP")).toHaveLength(2);
      expect(cua(bt, "WHITE").length).toBeGreaterThanOrEqual(9);
      const day = Math.max(...thanB.map((q) => q[1]));
      const rongB = (p: Diem[]) => Math.max(...p.map((q) => q[0])) - Math.min(...p.map((q) => q[0])) + 1; // prettier-ignore
      expect(rongB(thanB.filter((q) => q[1] >= day - 1))).toBeGreaterThan(rongB(thanB.filter((q) => q[1] < cao(thanB) + 4)) + 3); // prettier-ignore
      expect(cum(thanB.filter((q) => q[1] === day - 1)), "tua rời").toBeGreaterThanOrEqual(4);
    }
  });
});

describe("khuôn mặt 107-110", () => {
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
        for (const m of MA_MAT_LO_23) {
          expect(cua(mat(S, m, d), "EYE").length + cua(mat(S, m, d), "GRIP", "GOLD", "LIP").length, `${m} ${d}`).toBeGreaterThan(0); // prettier-ignore
          expect(cua(mat(S, m, d, 1), "EYE"), `${m} ${d}`).toEqual([]);
          for (const q of [...mat(S, m, d), ...mat(S, m, d, 1)]) expect(ok.has(q[2])).toBe(true);
          expect(
            [...co(m)].filter((k) => !goc.has(k)),
            `mặt ${m} ${d}`,
          ).toEqual([]);
        }
      }
      for (const m of MA_MAT_LO_23) expect(mat(S, m, "up")).toEqual([]);
    },
  );

  it.each(CO)("%s: nét riêng: thỏ / khỉ / cầu vồng / con rối", (_i, S) => {
    const my = Math.round(S.headR * 0.62);
    const max = (p: Diem[], i: 0 | 1) => Math.max(...p.map((q) => q[i]));
    const min = (p: Diem[], i: 0 | 1) => Math.min(...p.map((q) => q[i]));
    // 107: mũi hồng ngay trên hai răng cửa trắng ở giữa, hai sợi ria mỗi bên, má hồng
    const tho = mat(S, 107);
    const rang = cua(tho, "WHITE").filter((q) => q[1] >= my);
    expect(rang.length, "răng").toBeGreaterThanOrEqual(S.headR >= 7 ? 4 : 2);
    const duoiRang = tho.filter((q) => q[1] === max(rang, 1) + 1 && Math.abs(q[0] + 0.5) < 1);
    expect(
      duoiRang.map((q) => q[2]),
      "nét sẫm dưới răng",
    ).toEqual([dai("LIP")[3], dai("LIP")[3]]);
    for (const q of rang) expect(Math.abs(q[0] + 0.5)).toBeLessThan(1);
    expect(cua(tho, "LIP").filter((q) => q[1] === my - 1 && Math.abs(q[0] + 0.5) < 1)).toHaveLength(
      2,
    );
    for (const h of [-1, 1]) {
      expect(cua(tho, "GRIP").filter((q) => (q[0] + 0.5) * h > 2).length, `ria ${h}`).toBeGreaterThanOrEqual(1); // prettier-ignore
      expect(tho.filter((q) => q[2] === dai("LIP")[0] && (q[0] + 0.5) * h > 2).length, `má ${h}`).toBeGreaterThanOrEqual(1); // prettier-ignore
    }
    // 108: lông nâu ở trán và hai bên má, cằm để trần; hai lỗ mũi rời nhau, miệng rộng dưới mũi
    const khi = mat(S, 108);
    const longK = khi.filter((q) => dai("GRIP").slice(0, 2).includes(q[2]));
    expect(longK.filter((q) => q[1] < -2).length, "trán").toBeGreaterThanOrEqual(34);
    for (const h of [-1, 1]) expect(longK.filter((q) => q[1] >= -1 && (q[0] + 0.5) * h > 2).length, `má ${h}`).toBeGreaterThanOrEqual(7); // prettier-ignore
    expect(longK.filter((q) => q[1] > my)).toEqual([]);
    expect(cum(khi.filter((q) => q[2] === dai("GRIP")[3])), "lỗ mũi").toBe(2);
    expect(cua(khi, "LIP").length, "miệng").toBeGreaterThanOrEqual(8);
    // nhìn chéo: dải lông trên mắt trải ngang trán, không chỉ còn một chấm giữa
    const longC = cua(mat(S, 108, "down_right"), "GRIP").filter(
      (q) => q[1] === -2 && q[2] !== dai("GRIP")[3],
    );
    expect(longC.length, "lông trán góc chéo").toBeGreaterThanOrEqual(11);
    // 109: dải hồng nằm trên dải vàng, cả hai vắt từ má này sang má kia; chấm vàng ở trán
    const cv = mat(S, 109);
    const [hongD, vangD] = [
      cua(cv, "LIP").filter((q) => q[1] < my),
      cua(cv, "GOLD").filter((q) => q[1] > 0),
    ];
    for (const p of [hongD, vangD]) expect(max(p, 0) - min(p, 0) + 1).toBeGreaterThanOrEqual(8);
    expect(tb(hongD, 1)).toBeLessThan(tb(vangD, 1) - 0.4);
    expect(cua(cv, "EYE").length, "không che mắt").toBeGreaterThanOrEqual(2);
    expect(cua(cv, "GOLD").filter((q) => q[1] < 0)).toHaveLength(2);
    // 110: má tròn đỏ hai bên, miệng sẫm thẳng, hai khe hàm chạy từ khoé miệng xuống
    const roi = mat(S, 110);
    for (const h of [-1, 1]) {
      expect(roi.filter((q) => q[2] === dai("LIP")[1] && (q[0] + 0.5) * h > 2).length, `má ${h}`).toBeGreaterThanOrEqual(3); // prettier-ignore
      expect(cua(roi, "GRIP").filter((q) => q[1] > my && (q[0] + 0.5) * h > 0).length, `khe ${h}`).toBeGreaterThanOrEqual(1); // prettier-ignore
    }
    const mieng = roi.filter((q) => q[2] === dai("LIP")[3]);
    expect(mieng.length).toBeGreaterThanOrEqual(4);
    expect(new Set(mieng.map((q) => q[1])).size).toBe(1);
  });
});

describe("phụ kiện 91-94", () => {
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
              const moi = MA_PHU_KIEN_23.map((m: string) => ve(S, m, g, d, a, f)) as Diem[][];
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
              ].map((m) => ve(S, m, g, d, a, f)); // prettier-ignore
              const het = [...cu, ...moi].map((p) => JSON.stringify(p));
              expect(new Set(het).size).toBe(f ? 4 : 88);
              moi.forEach((p, i) => {
                const nhan = `${MA_PHU_KIEN_23[i]} ${g} ${d} ${a} ${f}`;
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

  it.each(CO)("%s: nét riêng: voi con / ong mật / tinh thạch / chân nhện", (_i, S) => {
    const cao = (p: Diem[]) => Math.min(...p.map((q) => q[1]));
    const thap = (p: Diem[]) => Math.max(...p.map((q) => q[1]));
    for (const g of GENDERS)
      for (const d of DRAWN_DIRS) {
        const nhan = `${g} ${d}`;
        const J = skeleton(S, g, d, "idle", 0) as any;
        const nhip = (m: string) => [0, 1, 2, 3, 4, 5].map((f) => ve(S, m, g, d, "walk", f));
        for (const m of MA_PHU_KIEN_23)
          expect(new Set(nhip(m).map((p) => JSON.stringify(p))).size, `${m} ${nhan}: động theo nhịp`).toBeGreaterThan(1); // prettier-ignore
        const lung = d === "up" || d === "up_right";
        // 91: voi con sát đất bên chân; thấy mặt thì có lòng tai hồng và ngà trắng, sau lưng thì có đuôi sẫm
        const voi = ve(S, "91", g, d);
        expect(thap(voi), nhan).toBe(S.ground - 1);
        expect(Math.abs(tb(voi, 0) - J.hipC.x), nhan).toBeGreaterThan(8);
        expect(cua(voi, "MAIN").length, `${nhan}: thân`).toBeGreaterThanOrEqual(34);
        if (lung) expect(cua(voi, "SUB", "WHITE"), nhan).toEqual([]);
        else {
          expect(cua(voi, "SUB").length, `${nhan}: lòng tai`).toBeGreaterThanOrEqual(2);
          expect(cua(voi, "WHITE").length, `${nhan}: ngà`).toBeGreaterThanOrEqual(1);
        }
        // vòi buông tới sát đất khi nhìn thẳng: giữa hai chân trước là vòi, không phải khe trống
        if (d === "down") {
          const x91 = Math.round(tb(voi, 0) - 0.5);
          expect(voi.filter((q) => Math.abs(q[0] - x91) < 2 && q[1] === S.ground - 1).length, `${nhan}: vòi`).toBe(3); // prettier-ignore
        }
        // 92: ong ở trên hông, thân vàng có ít nhất hai sọc sẫm, cánh nhạt trên lưng và vỗ theo nhịp
        const ong = ve(S, "92", g, d);
        const thanO = cua(ong, "MAIN");
        expect(thanO.length, `${nhan}: thân ong`).toBeGreaterThanOrEqual(16);
        const hangO = [...new Set(thanO.map((q) => q[1]))].filter((y) => cum(thanO.filter((q) => q[1] === y)) > 2); // prettier-ignore
        expect(hangO.length, `${nhan}: sọc`).toBeGreaterThanOrEqual(3);
        expect(tb(cua(ong, "SUB", "WHITE"), 1), nhan).toBeLessThan(tb(thanO, 1) - 2);
        expect(thap(ong), nhan).toBeLessThan(J.hipC.y);
        const vo = nhip("92").map((p) => cua(p, "SUB", "WHITE").length);
        expect(Math.max(...vo) - Math.min(...vo), `${nhan}: vỗ cánh`).toBeGreaterThan(8);
        // 93: hai bên chân đều có tinh thạch vát sáng tối, mũi nhọn ở trên; nhô thụt so le theo nhịp
        const tt = ve(S, "93", g, d);
        for (const h of [-1, 1]) {
          const ben = tt.filter((q) => (q[0] + 0.5 - J.hipC.x) * h > 0);
          for (const n of ["MAIN", "WHITE"]) expect(cua(ben, n).length, `${nhan}: ${n} ${h}`).toBeGreaterThanOrEqual(n === "MAIN" ? 35 : 8); // prettier-ignore
          expect(ben.filter((q) => q[1] === cao(ben)).length, `${nhan}: mũi nhọn ${h}`).toBeLessThanOrEqual(2); // prettier-ignore
        }
        expect(cao(tt), nhan).toBeGreaterThan(S.ground - 11);
        const nho = nhip("93").map((p) => cao(p.filter((q) => q[0] < J.hipC.x)));
        expect(new Set(nho).size, `${nhan}: nhô`).toBeGreaterThan(1);
        // 94: chân nhện chìa hai bên lưng (ngang: một bên), chót đỏ thành nhiều cụm rời, chân trên nhô cao hơn vai
        const nhen = ve(S, "94", g, d);
        for (const h of d === "right" ? [-1] : [-1, 1]) {
          const b = nhen.filter((q) => (q[0] + 0.5 - J.shC.x) * h > 0);
          expect(cua(b, "MAIN").length, `${nhan}: chân ${h}`).toBeGreaterThanOrEqual(41);
          expect(cum(cua(b, "SUB")), `${nhan}: vuốt ${h}`).toBeGreaterThanOrEqual(5);
          expect(cao(b), `${nhan}: gối ${h}`).toBeLessThan(J.shC.y - 3);
          expect(thap(b), `${nhan}: chót ${h}`).toBeGreaterThan(J.hipC.y);
        }
      }
  });
});

describe("ngoại hình vũ khí 96-99", () => {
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
      ];
      expect(new Set(het.map((m) => JSON.stringify(o(S, m)))).size).toBe(het.length);
      for (const m of MA_KIEM_LO_23) {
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

  it.each(CO)("%s: nét riêng: cờ lê / kẹo mút / mũi khoan / cà tím", (_i, S) => {
    const max = (p: Diem[], i: 0 | 1) => Math.max(...p.map((q) => q[i]));
    const min = (p: Diem[], i: 0 | 1) => Math.min(...p.map((q) => q[i]));
    const rong = (p: Diem[]) => max(p, 1) - min(p, 1) + 1;
    // 96: đầu cờ lê hở hàm: hai ngạnh thép rời nhau ở mũi, cán bọc màu phụ phía tay
    const cl = o(S, "96").filter((q) => q[0] > 0);
    const [thep, boc] = [cua(cl, "MAIN"), cua(cl, "SUB")];
    expect(thep.length).toBeGreaterThanOrEqual(50);
    expect(cum(thep.filter((q) => q[0] >= max(thep, 0) - 2)), "hai ngạnh").toBe(2);
    expect(rong(thep)).toBeGreaterThan(rong(boc) + 4);
    expect(boc.length).toBeGreaterThanOrEqual(12);
    expect(tb(boc, 0)).toBeLessThan(min(thep, 0) + 2);
    // 97: đĩa kẹo tròn, vành màu bọc lòng xoáy trắng có vân màu, nơ màu phụ ở cổ que
    const km = o(S, "97").filter((q) => q[0] > 0);
    const dia = cua(km, "MAIN");
    expect(dia.length).toBeGreaterThanOrEqual(43);
    expect(Math.abs(rong(dia) - (max(dia, 0) - min(dia, 0) + 1))).toBeLessThanOrEqual(1);
    const [cx, cy] = [(max(dia, 0) + min(dia, 0)) / 2, (max(dia, 1) + min(dia, 1)) / 2];
    expect(dia.filter((q) => Math.hypot(q[0] - cx, q[1] - cy) < 3.6).length, "vân xoáy").toBeGreaterThanOrEqual(13); // prettier-ignore
    expect(cua(km, "WHITE").filter((q) => q[0] > min(dia, 0)).length).toBeGreaterThanOrEqual(43);
    const no = cua(km, "SUB").filter((q) => q[0] > min(dia, 0) - 6);
    expect(no.length, "nơ").toBeGreaterThanOrEqual(4);
    expect(max(no, 0)).toBeLessThan(cx);
    // 98: thân thép thon dần về mũi, rãnh sẫm cắt thân thành nhiều vòng, bệ màu phụ phía tay
    const mk = o(S, "98").filter((q) => q[0] > 0);
    const thanK = cua(mk, "MAIN");
    const ranh = thanK.filter((q) => q[2] === dai("MAIN")[3]);
    expect(ranh.length).toBeGreaterThanOrEqual(27);
    const giuaK = Math.round(tb(thanK, 1) - 0.5);
    expect(cum(ranh.filter((q) => q[1] === giuaK)), "vòng rãnh").toBeGreaterThanOrEqual(3);
    expect(rong(thanK.filter((q) => q[0] < min(thanK, 0) + 4))).toBeGreaterThan(rong(thanK.filter((q) => q[0] > max(thanK, 0) - 2)) + 2); // prettier-ignore
    expect(cua(mk, "SUB").length, "bệ").toBeGreaterThanOrEqual(24);
    // 99: thân cà phình về mũi, chót tròn, tai lá phía tay, một vệt sáng dọc lệch về một bên
    const ct = o(S, "99").filter((q) => q[0] > 0);
    const [thanC, laC, loaC] = [cua(ct, "MAIN"), cua(ct, "SUB"), cua(ct, "WHITE")];
    expect(thanC.length).toBeGreaterThanOrEqual(55);
    expect(rong(thanC.filter((q) => q[0] > tb(thanC, 0)))).toBeGreaterThan(rong(laC));
    expect(laC.length).toBeGreaterThanOrEqual(20);
    expect(tb(laC, 0)).toBeLessThan(tb(thanC, 0) - 5);
    expect(loaC.length).toBeGreaterThanOrEqual(6);
    expect(rong(loaC)).toBeLessThanOrEqual(3);
    expect(Math.abs(tb(loaC, 1) - tb(thanC, 1))).toBeGreaterThan(1);
  });
});

it("tờ lớp và thẻ đã commit đúng bằng đầu ra của mã; gói game chưa có tệp nào của lô", () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "lo-23-"));
  try {
    writeLo23(path.join(dir, "lop"));
    for (const S of SZ) {
      const [a, b] = [path.join(dir, "lop", S.id), repo(`docs/art/ngoai-hinh/lo-23/${S.id}`)];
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
    writeLo23TuLam(dir);
    const doc = (d: string) => JSON.parse(fs.readFileSync(path.join(d, "manifest.json"), "utf-8"));
    const [moi, cu] = [doc(dir), doc(repo("docs/art/tu-lam"))];
    const the = theLo23() as any[];
    expect(the.map((t) => t.ma)).toEqual([
      ...MA_TOC_LO_23.map((m: number) => `TOC-${m}`),
      ...MA_MAT_LO_23.map((m: number) => `MAT-${m}`),
      ...MA_PHU_KIEN_23.map((m) => `PK-${m}`),
      ...MA_KIEM_LO_23.map((m: string) => `VK-${m.padStart(2, "0")}`),
    ]);
    for (const t of the) {
      expect(cu.ma[t.ma]).toEqual(moi.ma[t.ma]);
      expect(t.chu_thich.length, t.ma).toBeLessThanOrEqual(200);
      expect(t.chu_thich).not.toContain("undefined");
      expect(
        fs
          .readFileSync(repo(`docs/art/tu-lam/${t.ma}/T.png`))
          .equals(fs.readFileSync(path.join(dir, t.ma, "T.png"))),
        `${t.ma} lệch: chạy node client/scripts/avatar/the-lo-23.mjs`,
      ).toBe(true);
    }
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
}, 60000);
