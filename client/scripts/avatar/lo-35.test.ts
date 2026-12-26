// Lô ngoại hình ba mươi lăm (QUYET_DINH_M3 mục 100.4, #2830): kiểu tóc 157-160, mặt 155-158, phụ kiện 139-142, ngoại hình vũ khí 144-147.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { COSMETICS } from "../../../shared/src/cosmetics";
import { composeFrame, frameLayers, LOOKS } from "./compose.mjs";
import { MA_MAT_MOI, MA_TOC_MOI } from "./dau-moi.mjs";
import { MA_MAT_MOI_2, MA_TOC_MOI_2 } from "./dau-moi-2.mjs";
import { DRAWN_DIRS, GENDERS, SHEET_ANIMS, writeLo35 } from "./gen-avatar.mjs";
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
import * as LO35 from "./lo-35.mjs";
import { MA_KIEM_LO_9, MA_MAT_LO_9, MA_PHU_KIEN_9, MA_TOC_LO_9 } from "./lo-9.mjs";
import { MA_MAT, matTile } from "./mat.mjs";
import { MA_PHU_KIEN_2, phuKienLayer2 } from "./phu-kien-2.mjs";
import { MA_PHU_KIEN_3 } from "./phu-kien-3.mjs";
import { SIZES, skeleton } from "./rig.mjs";
import { MA_SHOP } from "./shop.mjs";
import { theLo35, writeLo35TuLam } from "./the-lo-35.mjs";
import { MA_TOC, tocLay, tocSau, tocTruoc } from "./toc.mjs";

const { KIEM_LO_35, KIEM_LO_35_MAU, MA_KIEM_LO_35, MA_MAT_LO_35, MA_PHU_KIEN_35, MA_TOC_LO_35, PHU_KIEN_35, PHU_KIEN_35_MAU, TOC_LO_35 } = LO35 as any; // prettier-ignore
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
  expect(MA_TOC_LO_35).toEqual([157, 158, 159, 160]);
  expect(MA_KIEM_LO_35).toEqual(["144", "145", "146", "147"]);
  expect(Object.keys(KIEM_LO_35_MAU)).toEqual(MA_KIEM_LO_35);
  expect(MA_MAT_LO_35).toEqual([155, 156, 157, 158]);
  expect(MA_PHU_KIEN_35).toEqual(["139", "140", "141", "142"]);
  expect(Object.keys(PHU_KIEN_35_MAU)).toEqual(MA_PHU_KIEN_35);
  for (const [o, ds] of [
    ["hair", MA_TOC_LO_35],
    ["weaponSkin", MA_KIEM_LO_35.map(Number)],
    ["face", MA_MAT_LO_35],
    ["accessory", MA_PHU_KIEN_35.map(Number)],
  ] as const)
    for (const c of COSMETICS.filter((k) => k.slot === o)) expect(ds).not.toContain(c.code);
  for (const g of ["nam", "nu"])
    expect(Object.values(TOC_LO_35).filter((d: any) => d.cho === g)).toHaveLength(2);
  const id = [...Object.values(KIEM_LO_35), ...Object.values(PHU_KIEN_35)].map((d: any) => d.id);
  expect(new Set([...id, ...COSMETICS.map((c) => c.id)]).size).toBe(id.length + COSMETICS.length);
});

describe("kiểu tóc 157-160", () => {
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
      for (const m of MA_TOC_LO_35)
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
        for (const m of MA_TOC_LO_35) {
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
    for (const m of MA_TOC_LO_35) {
      const mon = (p: Diem[]) => rong(cua(p, "GOLD", "WHITE", "SUB").filter((q) => q[1] < -S.headR * 0.9)); // prettier-ignore
      const thang = mon(truoc(S, m));
      expect(mon(truoc(S, m, "down_right")), `${m} trước`).toBeGreaterThan(thang * 0.5);
      expect(mon(dau(S, tocLay(S, "up_right", 0, m))), `${m} sau`).toBeGreaterThan(thang * 0.5);
    }
  });

  it.each(CO)("%s: góc chéo: bảo toàn khối đồng hồ cát, đầu ngựa, sóc, đầu cừu", (_i, S) => {
    const rongC = (p: Diem[]) => Math.max(...hang(p, 0)) - Math.min(...hang(p, 0));
    for (const lay of [
      (m: number, d: boolean) => truoc(S, m, d ? "down_right" : "down"),
      (m: number, d: boolean) => dau(S, tocLay(S, d ? "up_right" : "up", 0, m)),
    ]) {
      const mon = (m: number, d: boolean) => cua(lay(m, d), "GOLD", "WHITE", "SUB");
      for (const m of MA_TOC_LO_35) {
        const [cheo, thang] = [mon(m, true), mon(m, false)];
        expect(rongC(cheo), `${m}: không phình`).toBeLessThanOrEqual(rongC(thang));
        expect(cheo.length, `${m}: đủ khối`).toBeGreaterThan(thang.length * 0.85);
      }
    }
  });
  it.each(CO)("%s: không kiểu nào che mắt của mặt nào", (_i, S) => {
    for (const d of ["down", "right"])
      for (const t of MA_TOC_LO_35) {
        const toc = new Set(truoc(S, t, d).map((q) => `${q[0]},${q[1]}`));
        for (const f of MAT_HET)
          for (const [x, y] of cua(dau(S, matTile(S, d, 0, f)), "EYE"))
            if ((f !== 9 || y > 0) && toc.has(`${x},${y}`)) expect.fail(`tóc ${t} mặt ${f} ${d}`);
      }
  });

  it.each(CO)("%s: ngựa 158 và sóc 159 quay mặt theo hướng đi ở ngang và góc chéo", (_i, S) => {
    const cao = (p: Diem[]) => Math.min(...p.map((q) => q[1]));
    const chepSau = (s: any, m: number, d: string) => dau(s, tocLay(s, d, 0, m));
    for (const [d, lay] of [
      ["right", truoc],
      ["down_right", truoc],
      ["up_right", chepSau],
    ] as const) {
      const ng = lay(S, 158, d);
      expect(
        tb(cua(ng, "WHITE"), 0) - tb(cua(ng, "SUB"), 0),
        `ngựa ${d}: mõm phía trước`,
      ).toBeGreaterThan(3);
      const soc = cua(lay(S, 159, d), "SUB");
      const chop = soc.filter((q) => q[1] === cao(soc));
      expect(tb(chop, 0) - tb(soc, 0), `sóc ${d}: đuôi phía sau`).toBeLessThan(-2);
      if (lay === truoc)
        expect(
          tb(cua(lay(S, 159, d), "GOLD"), 0) - tb(soc, 0),
          `sóc ${d}: hạt phía trước`,
        ).toBeGreaterThan(1);
    }
  });

  it.each(CO)("%s: nét riêng của từng kiểu", (_i, S) => {
    const cao = (p: Diem[]) => Math.min(...p.map((q) => q[1]));
    const LAY = [(m: number) => truoc(S, m), (m: number) => sau(S, m)];
    for (const lay of LAY) {
      const day = (p: Diem[]) => Math.max(...p.map((q) => q[1]));
      const truocMat = lay === LAY[0];
      const beY = (p: Diem[], y: number) => { const v = p.filter((q) => q[1] === y).map((q) => q[0]); return v.length ? Math.max(...v) - Math.min(...v) + 1 : 0; }; // prettier-ignore
      // nhìn lưng thì hình lật ngang: phía trước của con vật đổi bên
      const h = truocMat ? 1 : -1;
      const phia = (p: Diem[], q: Diem[]) => (tb(p, 0) - tb(q, 0)) * h;
      // 157: hai đế vàng trên dưới, bầu kính trắng thắt eo ở giữa, cát màu phụ ở cả hai bầu
      const dh = lay(157);
      const [de, kinh, catD] = [cua(dh, "GOLD"), cua(dh, "WHITE"), cua(dh, "SUB")];
      const bau = [...kinh, ...catD];
      expect(kinh.length, "kính").toBeGreaterThanOrEqual(31);
      expect(catD.length, "cát").toBeGreaterThanOrEqual(25);
      expect(de.filter((q) => q[1] < cao(bau)).length, "đế trên").toBeGreaterThanOrEqual(20);
      expect(de.filter((q) => q[1] > day(bau)).length, "đế dưới").toBeGreaterThanOrEqual(20);
      const eo = hang(bau).sort((p, q) => beY(bau, p) - beY(bau, q) || p - q)[0]!;
      expect(beY(bau, eo), "thắt eo").toBeLessThanOrEqual(3);
      expect(beY(bau, cao(bau)) - beY(bau, eo), "bầu trên").toBeGreaterThanOrEqual(6);
      expect(beY(bau, day(bau)) - beY(bau, eo), "bầu dưới").toBeGreaterThanOrEqual(6);
      expect(catD.filter((q) => q[1] < eo).length, "cát bầu trên").toBeGreaterThanOrEqual(10);
      expect(catD.filter((q) => q[1] > eo).length, "cát bầu dưới").toBeGreaterThanOrEqual(14);
      // 158: đầu ngựa nhìn nghiêng: mõm trắng chìa một bên, bờm vàng chạy dọc bên kia, hai chót tai
      const ng = lay(158);
      const [dauN, bom, mom, matN] = [
        cua(ng, "SUB"),
        cua(ng, "GOLD"),
        cua(ng, "WHITE"),
        cua(ng, "GRIP"),
      ];
      expect(dauN.length, "đầu ngựa").toBeGreaterThanOrEqual(69);
      expect(mom.length, "mõm").toBeGreaterThanOrEqual(13);
      expect(phia(mom, dauN), "mõm chìa trước").toBeGreaterThanOrEqual(5.6);
      expect(new Set(bom.map((q) => q[1])).size, "bờm dài").toBeGreaterThanOrEqual(10);
      expect(-phia(bom, dauN), "bờm sau gáy").toBeGreaterThanOrEqual(4.6);
      expect(doan(ng, cao(ng)), "hai tai").toBe(2);
      expect(cum(ng), "đầu liền khối").toBe(1);
      expect(matN.length, "mắt và lỗ mũi").toBe(truocMat ? 2 : 0);
      // 159: sóc ngồi, đuôi cuộn cao bên kia, khe hở giữa đầu và đuôi; nhìn trước ôm hạt vàng, bụng trắng, có mắt
      const soc = lay(159);
      const [minhS, hatS, bungS, matS] = [
        cua(soc, "SUB"),
        cua(soc, "GOLD"),
        cua(soc, "WHITE"),
        cua(soc, "GRIP"),
      ];
      expect(minhS.length, "sóc").toBeGreaterThanOrEqual(97);
      const chop = minhS.filter((q) => q[1] === cao(minhS));
      expect(phia(chop, minhS), "đuôi cao một bên").toBeGreaterThanOrEqual(3.2);
      expect(
        hang(minhS).filter((y) => doan(minhS, y) >= 2).length,
        "khe giữa đầu và đuôi",
      ).toBeGreaterThanOrEqual(7);
      if (truocMat) {
        expect(hatS.length, "hạt dẻ").toBeGreaterThanOrEqual(4);
        expect(bungS.length, "bụng").toBeGreaterThanOrEqual(7);
        expect(matS.length, "mắt sóc").toBe(2);
        expect(phia(hatS, minhS), "hạt trước ngực").toBeLessThan(-1);
      } else expect([...hatS, ...bungS, ...matS], "lưng sóc trơn").toEqual([]);
      // 160: khối lông trắng tròn, tai màu phụ hai bên; nhìn trước mặt màu phụ, hai mắt hai lỗ mũi; sau lưng lông xoăn
      const cuu = lay(160);
      const [long, matC, denC] = [cua(cuu, "WHITE"), cua(cuu, "SUB"), cua(cuu, "GRIP")];
      expect(long.length, "lông").toBeGreaterThanOrEqual(72);
      for (const b of [-1, 1]) expect(matC.some((q) => (q[0] + 0.5 - tb(long, 0)) * b > beY(long, Math.round(tb(long, 1))) / 2 - 1), `tai ${b}`).toBe(true); // prettier-ignore
      expect(denC.length, "mắt và mũi cừu").toBe(truocMat ? 4 : 0);
      const mat_ = matC.filter((q) => Math.abs(q[0] + 0.5 - tb(long, 0)) < 3).length;
      if (truocMat) expect(mat_, "mặt cừu").toBeGreaterThanOrEqual(28);
      else {
        expect(mat_, "gáy không có mặt").toBe(0);
        const xoan = long.filter(
          (q) => dai("WHITE").indexOf(q[2]) % 3 !== 0 && Math.abs(q[0] + 0.5 - tb(long, 0)) < 4,
        );
        expect(xoan.length, "lông xoăn").toBeGreaterThanOrEqual(7);
      }
    }
  });
});

describe("khuôn mặt 155-158", () => {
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
        for (const m of MA_MAT_LO_35) {
          expect(cua(mat(S, m, d), "EYE").length + cua(mat(S, m, d), "GRIP", "GOLD", "LIP").length, `${m} ${d}`).toBeGreaterThan(0); // prettier-ignore
          expect(cua(mat(S, m, d, 1), "EYE"), `${m} ${d}`).toEqual([]);
          for (const q of [...mat(S, m, d), ...mat(S, m, d, 1)]) expect(ok.has(q[2])).toBe(true);
          expect(
            [...co(m)].filter((k) => !goc.has(k)),
            `mặt ${m} ${d}`,
          ).toEqual([]);
        }
      }
      for (const m of MA_MAT_LO_35) expect(mat(S, m, "up")).toEqual([]);
    },
  );

  it.each(CO)("%s: nét riêng: cánh cụt / dưa hấu / vịt vàng / mèo mướp", (_i, S) => {
    const max = (p: Diem[], i: 0 | 1) => Math.max(...p.map((q) => q[i]));
    const min = (p: Diem[], i: 0 | 1) => Math.min(...p.map((q) => q[i]));
    const thuong = mat(S, 1);
    const moiY = min(cua(thuong, "LIP"), 1);
    // bốn mặt nạ kín chừa đúng tròng mắt ở mọi hướng
    for (const m of MA_MAT_LO_35)
      for (const d of ["down", "right", "down_right"])
        expect(cua(mat(S, m, d), "EYE"), `${m} ${d}: tròng mắt`).toEqual(cua(mat(S, 1, d), "EYE"));
    const giua = (p: Diem[]) => p.filter((q) => q[0] === 0 || q[0] === -1);
    const mucM = cua(thuong, "EYE");
    // ngay cạnh mắt là một sắc phẳng của mặt nạ, hoa văn không dính tròng mắt
    for (const [m, van] of [[155, ["GRIP", "GOLD"]], [156, ["GRIP"]], [157, ["LIP"]], [158, ["GRIP", "LIP"]]] as const) // prettier-ignore
      for (const [x, y] of mucM)
        for (const i of [-1, 1])
          expect(cua(mat(S, m), ...van).some((q) => q[0] === x + i && q[1] === y), `${m} (${x + i},${y})`).toBe(false); // prettier-ignore
    // 155: trán sẫm chúi nhọn xuống giữa hai mắt, hai má trắng, mỏ vàng hai hàng
    const cc = mat(S, 155);
    const [denP, trangP, moP] = [cua(cc, "GRIP"), cua(cc, "WHITE"), cua(cc, "GOLD")];
    expect(denP.filter((q) => q[1] < 0).length, "trán sẫm").toBeGreaterThanOrEqual(38);
    expect(trangP.length, "má trắng").toBeGreaterThanOrEqual(38);
    const chotP = (x: number) =>
      Math.max(...denP.filter((q) => q[0] === x && q[1] < 3).map((q) => q[1]));
    expect(chotP(0) - chotP(2), "trán chúi nhọn").toBeGreaterThanOrEqual(2);
    expect(moP.length, "mỏ").toBe(6);
    expect(hang(moP), "mỏ hai hàng").toEqual([moiY - 1, moiY]);
    expect(giua(moP).length, "mỏ giữa mặt").toBe(4);
    // 156: ruột đỏ, hạt sẫm rời nhau, một vành cùi trắng ở cằm
    const du_ = mat(S, 156);
    const [ruot, cui] = [cua(du_, "LIP"), cua(du_, "WHITE").filter((q) => q[1] > max(mucM, 1))]; // bỏ lòng trắng của mắt
    const hatD = cua(du_, "GRIP").filter((q) => q[1] < min(cui, 1));
    expect(ruot.length, "ruột đỏ").toBeGreaterThanOrEqual(74);
    expect(hatD.length, "hạt dưa").toBeGreaterThanOrEqual(10);
    expect(cum(hatD), "hạt rời").toBe(hatD.length);
    expect(cui.length, "cùi trắng").toBeGreaterThanOrEqual(4);
    expect(min(cui, 1), "cùi ở cằm").toBeGreaterThan(moiY);
    // 157: nền vàng, mỏ đỏ ba hàng bè ngang nhất ở hàng giữa, khe mỏ sẫm hơn
    const vit = mat(S, 157);
    const [vangV, moV] = [cua(vit, "GOLD"), cua(vit, "LIP")];
    expect(vangV.length, "nền vàng").toBeGreaterThanOrEqual(74);
    const beV = hang(moV).map((y) => moV.filter((q) => q[1] === y).length);
    expect(beV, "mỏ bè").toEqual([4, 6, 4]);
    expect(moV.filter((q) => q[2] === dai("LIP")[2]).map((q) => q[1]), "khe mỏ").toEqual(Array(6).fill(moiY)); // prettier-ignore
    // 158: nền nâu, vằn sẫm rời trên trán, mắt vàng, ria trắng hai bên, mũi đỏ hai điểm
    const meo = mat(S, 158);
    const [nauM, vangM, riaM, muiM] = [
      cua(meo, "GRIP"),
      cua(meo, "GOLD"),
      cua(meo, "WHITE").filter((q) => q[1] > max(mucM, 1)),
      cua(meo, "LIP"),
    ];
    const vanM = nauM.filter((q) => q[2] === dai("GRIP")[3] && q[1] < 0);
    expect(nauM.length - vanM.length, "nền nâu").toBeGreaterThanOrEqual(52);
    expect(vanM.length, "vằn trán").toBeGreaterThanOrEqual(24);
    expect(doan(vanM, -1), "vằn rời").toBeGreaterThanOrEqual(5);
    expect(vangM.length, "mắt vàng").toBeGreaterThanOrEqual(8);
    for (const b of [-1, 1]) expect(riaM.filter((q) => (q[0] + 0.5) * b > 2).length, `ria ${b}`).toBeGreaterThanOrEqual(1); // prettier-ignore
    expect(new Set(riaM.map((q) => q[1])), "ria một hàng").toEqual(new Set([moiY]));
    expect(
      muiM.map((q) => [q[0], q[1]]),
      "mũi",
    ).toEqual([
      [-1, moiY - 1],
      [0, moiY - 1],
    ]);
  });
});

describe("phụ kiện 139-142", () => {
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
              const moi = MA_PHU_KIEN_35.map((m: string) => ve(S, m, g, d, a, f)) as Diem[][];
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
              ].map((m) => ve(S, m, g, d, a, f)); // prettier-ignore
              const het = [...cu, ...moi].map((p) => JSON.stringify(p));
              expect(new Set(het).size).toBe(f ? 4 : 136);
              moi.forEach((p, i) => {
                const nhan = `${MA_PHU_KIEN_35[i]} ${g} ${d} ${a} ${f}`;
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

  it.each(CO)("%s: chéo sau: chuồn chuồn không che bàn tay giơ lên khi bổ", (_i, S) => {
    for (const g of GENDERS)
      for (const m of ["142"]) {
        // mọi khung động tác: chuồn chuồn ở nguyên bên trái, đổi bên giữa đòn thì che bàn tay đang giơ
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

  it.each(CO)("%s: nét riêng: hươu cao cổ con / hà mã con / bọ ngựa con / chuồn chuồn", (_i, S) => {
    const thap = (p: Diem[]) => Math.max(...p.map((q) => q[1]));
    for (const g of GENDERS)
      for (const d of DRAWN_DIRS) {
        const nhan = `${g} ${d}`;
        const J = skeleton(S, g, d, "idle", 0) as any;
        const nhip = (m: string) => [0, 1, 2, 3, 4, 5].map((f) => ve(S, m, g, d, "walk", f));
        for (const m of MA_PHU_KIEN_35)
          expect(new Set(nhip(m).map((p) => JSON.stringify(p))).size, `${m} ${nhan}: động theo nhịp`).toBeGreaterThan(1); // prettier-ignore
        const cao = (p: Diem[]) => Math.min(...p.map((q) => q[1]));
        const xaNg = (p: Diem[]) => Math.abs(tb(p, 0) - J.hipC.x);
        const daiNhip = (m: string, f: (p: Diem[]) => number) => {
          const v = nhip(m).map(f);
          return Math.max(...v) - Math.min(...v);
        };
        // ba con vật sát đất, đầu quay ra ngoài hoặc theo chiều đi
        for (const m of ["139", "140", "141"])
          expect(thap(ve(S, m, g, d)), `${m} ${nhan}`).toBeGreaterThanOrEqual(S.ground - 2);
        const huong = (truoc_: Diem[], sau_: Diem[], ten: string) => {
          if (d !== "right")
            expect(xaNg(truoc_), `${nhan}: ${ten} quay ra`).toBeGreaterThan(xaNg(sau_));
          else expect(tb(truoc_, 0), `${nhan}: ${ten} theo chiều đi`).toBeGreaterThan(tb(sau_, 0));
        };
        const tren = (p: Diem[], n: number) => p.filter((q) => q[1] < cao(p) + n);
        const duoi = (p: Diem[], n: number) => p.filter((q) => q[1] >= cao(p) + n);
        // 139: cổ dài nên cao hơn hẳn bề ngang thân, đốm màu phụ rải khắp, đầu ở phía ngoài
        const hc = ve(S, "139", g, d);
        const [minhH, dom] = [cua(hc, "MAIN"), cua(hc, "SUB")];
        expect(minhH.length, `${nhan}: mình hươu`).toBeGreaterThanOrEqual(31);
        expect(hang(hc).length, `${nhan}: cổ cao`).toBeGreaterThanOrEqual(15);
        expect(hang(tren(minhH, 7), 0).length, `${nhan}: cổ hẹp`).toBeLessThanOrEqual(6);
        expect(dom.length, `${nhan}: đốm`).toBeGreaterThanOrEqual(15);
        expect(cum(dom), `${nhan}: đốm rời`).toBeGreaterThanOrEqual(3);
        huong(tren(minhH, 6), duoi(minhH, 8), "đầu hươu");
        // 140: thân tròn dài hơn cao, mõm to màu phụ phía trước, một răng nanh trắng
        const hm = ve(S, "140", g, d);
        const [minhM, momM, rangM] = [cua(hm, "MAIN"), cua(hm, "SUB"), cua(hm, "WHITE")];
        expect(minhM.length, `${nhan}: mình hà mã`).toBeGreaterThanOrEqual(56);
        expect(momM.length, `${nhan}: mõm to`).toBeGreaterThanOrEqual(12);
        expect(rangM.length, `${nhan}: nanh`).toBe(1);
        expect(hang(hm, 0).length, `${nhan}: thân dài`).toBeGreaterThan(hang(hm).length + 2);
        huong(momM, minhM, "mõm hà mã");
        // 141: thân xanh dựng chéo, hai râu trên đỉnh, cánh màu phụ kéo về sau, càng gập trước ngực
        const bn = ve(S, "141", g, d);
        const [minhB, canhB, vienB] = [cua(bn, "MAIN"), cua(bn, "SUB"), cua(bn, "GRIP")];
        expect(minhB.length, `${nhan}: mình bọ ngựa`).toBeGreaterThanOrEqual(35);
        expect(canhB.length, `${nhan}: cánh`).toBeGreaterThanOrEqual(8);
        expect(
          vienB.filter((q) => q[1] < cao(minhB)).length,
          `${nhan}: râu`,
        ).toBeGreaterThanOrEqual(4);
        expect(hang(bn).length, `${nhan}: dựng cao`).toBeGreaterThanOrEqual(14);
        const cang = minhB.filter((q) => q[1] >= cao(minhB) + 4 && q[1] <= cao(minhB) + 6);
        huong(cang, canhB, "càng bọ ngựa");
        huong(tren(minhB, 3), canhB, "đầu bọ ngựa");
        // 142: thân mảnh dài khoanh màu phụ, bốn cánh trắng vỗ lên rồi xuống, bay trên hông
        const ch = ve(S, "142", g, d);
        const [minhC, khoanh, canhC] = [cua(ch, "MAIN"), cua(ch, "SUB"), cua(ch, "WHITE")];
        expect(minhC.length, `${nhan}: thân chuồn chuồn`).toBeGreaterThanOrEqual(8);
        expect(hang(minhC).length, `${nhan}: thân mảnh`).toBeLessThanOrEqual(2);
        expect(khoanh.length, `${nhan}: đầu và khoanh`).toBeGreaterThanOrEqual(7);
        expect(canhC.length, `${nhan}: cánh`).toBeGreaterThanOrEqual(30);
        expect(daiNhip("142", (p) => tb(cua(p, "WHITE"), 1) - tb(cua(p, "MAIN"), 1)), `${nhan}: vỗ cánh`).toBeGreaterThanOrEqual(4); // prettier-ignore
        expect(thap(ch), nhan).toBeLessThan(J.hipC.y);
      }
  });
});

describe("ngoại hình vũ khí 144-147", () => {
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
      ];
      expect(new Set(het.map((m) => JSON.stringify(o(S, m)))).size).toBe(het.length);
      for (const m of MA_KIEM_LO_35) {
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

  it.each(CO)("%s: nét riêng: bông lúa mạch / muôi gỗ / ớt đỏ / bồ công anh", (_i, S) => {
    const max = (p: Diem[], i: 0 | 1) => Math.max(...p.map((q) => q[i]));
    const min = (p: Diem[], i: 0 | 1) => Math.min(...p.map((q) => q[i]));
    const rong = (p: Diem[]) => max(p, 1) - min(p, 1) + 1;
    const beX = (p: Diem[], x: number) => rong(p.filter((q) => q[0] === x));
    const o0 = (m: string) => o(S, m).filter((q) => q[0] > 0);
    // 144: cọng màu phụ phía tay, hạt vàng so le hai bên một sống sẫm, mép răng cưa, chót nhọn
    const lm = o0("144");
    const [cong, hatL] = [cua(lm, "SUB"), cua(lm, "MAIN")];
    expect(cong.length, "cọng lúa").toBeGreaterThanOrEqual(4);
    expect(tb(cong, 0), "cọng phía tay").toBeLessThan(min(hatL, 0) + 1);
    expect(hatL.length, "hạt lúa").toBeGreaterThanOrEqual(30);
    const hatSang = hatL.filter((q) => dai("MAIN").indexOf(q[2]) < 2);
    const song = hatL.filter((q) => q[2] === dai("MAIN")[2] && Math.abs(q[1] + 0.5) < 1);
    expect(hang(song, 0).length, "sống giữa").toBeGreaterThanOrEqual(8);
    const BEN = [-1, 1].map((b) => hatSang.filter((q) => (q[1] + 0.5) * b > 0));
    for (const p of BEN)
      expect(cum(p), "hạt mỗi bên").toBeGreaterThanOrEqual(S.id === "48x64" ? 3 : 2);
    expect(hang(BEN[0]!, 0), "hạt so le").not.toEqual(hang(BEN[1]!, 0));
    const beL = hang(lm, 0).map((x) => beX(lm, x));
    expect(
      beL.filter((v, i) => i && v < beL[i - 1]!).length,
      "mép răng cưa",
    ).toBeGreaterThanOrEqual(3);
    expect(beL.at(-1)!, "chót lúa").toBeLessThan(Math.max(...beL) - 2);
    // 145: cán mảnh có khoen đỏ, lòng muôi tròn rộng ở cuối, giữa khoét sẫm và có vành gỗ bao quanh
    const mu = o0("145");
    const [goM, khoen] = [cua(mu, "MAIN"), cua(mu, "SUB")];
    const long = cua(mu, "GRIP").filter((q) => q[0] > max(khoen, 0) + 1);
    expect(long.length, "lòng muôi").toBeGreaterThanOrEqual(24);
    expect(rong(goM), "muôi rộng").toBeGreaterThanOrEqual(10);
    expect(max(goM, 0) - max(long, 0), "vành ngoài").toBeGreaterThanOrEqual(2);
    for (const b of [-1, 1]) expect(goM.some((q) => Math.abs(q[0] - tb(long, 0)) < 1.5 && (q[1] + 0.5) * b > 3), `vành ${b}`).toBe(true); // prettier-ignore
    expect(khoen.length, "khoen").toBeGreaterThanOrEqual(8);
    expect(hang(khoen, 0).length, "khoen gọn").toBeLessThanOrEqual(3);
    expect(min(long, 0) - max(khoen, 0), "khoen cách lòng muôi").toBeGreaterThanOrEqual(2);
    expect(tb(long, 0), "lòng ở cuối").toBeGreaterThan((min(mu, 0) + max(mu, 0)) / 2);
    // 146: cuống và đài màu phụ phía tay, thân đỏ mập rồi thuôn, cong sang một bên, một vệt sáng
    const ot = o0("146");
    const [thanO, cuong, sang] = [cua(ot, "MAIN"), cua(ot, "SUB"), cua(ot, "WHITE")];
    expect(thanO.length, "thân ớt").toBeGreaterThanOrEqual(40);
    expect(cuong.length, "cuống và đài").toBeGreaterThanOrEqual(10);
    expect(tb(cuong, 0), "cuống phía tay").toBeLessThan(tb(thanO, 0) - 3);
    expect(sang.length, "vệt sáng").toBeGreaterThanOrEqual(3);
    expect(cum(sang), "một vệt").toBe(1);
    expect(beX(ot, max(ot, 0)), "chót ớt").toBeLessThanOrEqual(3);
    const trucO = hang(thanO, 0).map((x) =>
      tb(
        thanO.filter((q) => q[0] === x),
        1,
      ),
    );
    expect(Math.max(...trucO) - trucO.at(-1)!, "ớt cong").toBeGreaterThanOrEqual(2.8);
    // 147: cọng xanh một lá, chùm bông trắng tròn ở cuối, mép tơi, nhân sẫm nhỏ
    const bc = o0("147");
    const [congB, nhan, bong] = [cua(bc, "MAIN"), cua(bc, "SUB"), cua(bc, "WHITE")];
    expect(bong.length, "bông").toBeGreaterThanOrEqual(62);
    expect(Math.abs(rong(bong) - hang(bong, 0).length), "bông tròn").toBeLessThanOrEqual(2);
    expect(max(bong, 0), "bông ở cuối").toBe(max(bc, 0));
    expect(nhan.length, "nhân").toBeGreaterThanOrEqual(4);
    expect(nhan.length, "nhân nhỏ").toBeLessThanOrEqual(8);
    expect(congB.length, "cọng").toBeGreaterThanOrEqual(4);
    // ở 40x52 lá nằm khuất dưới chùm bông
    if (S.headR > 6)
      expect(Math.abs(max(congB, 1) + min(congB, 1) + 1), "lá một bên").toBeGreaterThanOrEqual(2);
    const xB = hang(bong, 0);
    const mep = [xB[0]!, xB.at(-1)!].map((x) => bong.filter((q) => q[0] === x).length);
    expect(Math.min(...mep), "mép tơi").toBeLessThanOrEqual(3);
  });
});

it("tờ lớp và thẻ đã commit đúng bằng đầu ra của mã; gói game chưa có tệp nào của lô", () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "lo-35-"));
  try {
    writeLo35(path.join(dir, "lop"));
    for (const S of SZ) {
      const [a, b] = [path.join(dir, "lop", S.id), repo(`docs/art/ngoai-hinh/lo-35/${S.id}`)];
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
    writeLo35TuLam(dir);
    const doc = (d: string) => JSON.parse(fs.readFileSync(path.join(d, "manifest.json"), "utf-8"));
    const [moi, cu] = [doc(dir), doc(repo("docs/art/tu-lam"))];
    const the = theLo35() as any[];
    expect(the.map((t) => t.ma)).toEqual([
      ...MA_TOC_LO_35.map((m: number) => `TOC-${m}`),
      ...MA_MAT_LO_35.map((m: number) => `MAT-${m}`),
      ...MA_PHU_KIEN_35.map((m) => `PK-${m}`),
      ...MA_KIEM_LO_35.map((m: string) => `VK-${m.padStart(2, "0")}`),
    ]);
    for (const t of the) {
      expect(cu.ma[t.ma]).toEqual(moi.ma[t.ma]);
      expect(t.chu_thich.length, t.ma).toBeLessThanOrEqual(200);
      expect(t.chu_thich).not.toContain("undefined");
      expect(
        fs
          .readFileSync(repo(`docs/art/tu-lam/${t.ma}/T.png`))
          .equals(fs.readFileSync(path.join(dir, t.ma, "T.png"))),
        `${t.ma} lệch: chạy node client/scripts/avatar/the-lo-35.mjs`,
      ).toBe(true);
    }
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
}, 60000);
