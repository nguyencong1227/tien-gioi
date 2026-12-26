// Lô ngoại hình hai mươi chín (QUYET_DINH_M3 mục 100.4, #2830): kiểu tóc 133-136, mặt 131-134, phụ kiện 115-118, ngoại hình vũ khí 120-123.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { COSMETICS } from "../../../shared/src/cosmetics";
import { composeFrame, frameLayers, LOOKS } from "./compose.mjs";
import { MA_MAT_MOI, MA_TOC_MOI } from "./dau-moi.mjs";
import { MA_MAT_MOI_2, MA_TOC_MOI_2 } from "./dau-moi-2.mjs";
import { DRAWN_DIRS, GENDERS, SHEET_ANIMS, writeLo29 } from "./gen-avatar.mjs";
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
import { MA_KIEM_LO_28, MA_MAT_LO_28, MA_PHU_KIEN_28, MA_TOC_LO_28 } from "./lo-28.mjs";
import * as LO29 from "./lo-29.mjs";
import { MA_KIEM_LO_9, MA_MAT_LO_9, MA_PHU_KIEN_9, MA_TOC_LO_9 } from "./lo-9.mjs";
import { MA_MAT, matTile } from "./mat.mjs";
import { MA_PHU_KIEN_2, phuKienLayer2 } from "./phu-kien-2.mjs";
import { MA_PHU_KIEN_3 } from "./phu-kien-3.mjs";
import { SIZES, skeleton } from "./rig.mjs";
import { MA_SHOP } from "./shop.mjs";
import { theLo29, writeLo29TuLam } from "./the-lo-29.mjs";
import { MA_TOC, tocLay, tocSau, tocTruoc } from "./toc.mjs";

const { KIEM_LO_29, KIEM_LO_29_MAU, MA_KIEM_LO_29, MA_MAT_LO_29, MA_PHU_KIEN_29, MA_TOC_LO_29, PHU_KIEN_29, PHU_KIEN_29_MAU, TOC_LO_29 } = LO29 as any; // prettier-ignore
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
  expect(MA_TOC_LO_29).toEqual([133, 134, 135, 136]);
  expect(MA_KIEM_LO_29).toEqual(["120", "121", "122", "123"]);
  expect(Object.keys(KIEM_LO_29_MAU)).toEqual(MA_KIEM_LO_29);
  expect(MA_MAT_LO_29).toEqual([131, 132, 133, 134]);
  expect(MA_PHU_KIEN_29).toEqual(["115", "116", "117", "118"]);
  expect(Object.keys(PHU_KIEN_29_MAU)).toEqual(MA_PHU_KIEN_29);
  for (const [o, ds] of [
    ["hair", MA_TOC_LO_29],
    ["weaponSkin", MA_KIEM_LO_29.map(Number)],
    ["face", MA_MAT_LO_29],
    ["accessory", MA_PHU_KIEN_29.map(Number)],
  ] as const)
    for (const c of COSMETICS.filter((k) => k.slot === o)) expect(ds).not.toContain(c.code);
  for (const g of ["nam", "nu"])
    expect(Object.values(TOC_LO_29).filter((d: any) => d.cho === g)).toHaveLength(2);
  const id = [...Object.values(KIEM_LO_29), ...Object.values(PHU_KIEN_29)].map((d: any) => d.id);
  expect(new Set([...id, ...COSMETICS.map((c) => c.id)]).size).toBe(id.length + COSMETICS.length);
});

describe("kiểu tóc 133-136", () => {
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
      for (const m of MA_TOC_LO_29)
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
        for (const m of [135]) {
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
    for (const m of MA_TOC_LO_29) {
      const mon = (p: Diem[]) => rong(cua(p, "GOLD", "WHITE", "SUB").filter((q) => q[1] < -S.headR * 0.9)); // prettier-ignore
      const thang = mon(truoc(S, m));
      expect(mon(truoc(S, m, "down_right")), `${m} trước`).toBeGreaterThan(thang * 0.5);
      expect(mon(dau(S, tocLay(S, "up_right", 0, m))), `${m} sau`).toBeGreaterThan(thang * 0.5);
    }
  });

  it.each(CO)("%s: góc chéo: bảo tháp giữ nguyên khối, tường không thò quá mái", (_i, S) => {
    const be = (p: Diem[], y: number) => p.filter((q) => q[1] === y).map((q) => q[0]);
    for (const p of [truoc(S, 136, "down_right"), dau(S, tocLay(S, "up_right", 0, 136))]) {
      const [mai, tuong] = [cua(p, "SUB"), cua(p, "WHITE").filter((q) => q[1] < -S.headR * 0.5)];
      const duoi = be(tuong, Math.max(...tuong.map((q) => q[1])));
      const yM = Math.max(...mai.filter((q) => q[1] < 0).map((q) => q[1]));
      expect(Math.min(...duoi), "mép trái").toBeGreaterThan(Math.min(...be(mai, yM)));
      expect(Math.max(...duoi), "mép phải").toBeLessThan(Math.max(...be(mai, yM)));
      const hai = be(mai, yM - 1);
      expect(doan(cua(p, "SUB"), yM), "mái dưới liền").toBe(1);
      expect(Math.abs(Math.min(...hai) + Math.max(...hai) - Math.min(...be(mai, yM)) - Math.max(...be(mai, yM))), "mái cân").toBeLessThanOrEqual(2); // prettier-ignore
    }
  });

  it.each(CO)("%s: không kiểu nào che mắt của mặt nào", (_i, S) => {
    for (const d of ["down", "right"])
      for (const t of MA_TOC_LO_29) {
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
      // 133: ba mũi cánh rời ở đỉnh, bầu hoa rộng, cuống mảnh, hai lá vàng toả hai bên ở dưới
      const tl = lay(133);
      const [hoa, la] = [cua(tl, "SUB", "WHITE"), cua(tl, "GOLD")];
      expect(doan(hoa, cao(hoa)), "ba mũi cánh").toBe(3);
      expect(hoa.length, "bầu hoa").toBeGreaterThanOrEqual(56);
      expect(rongT(hoa), "bầu rộng").toBeGreaterThanOrEqual(9);
      expect(hang(la).filter((y) => y > day(hoa) && doan(la, y) === 3).length, "lá rời cuống").toBeGreaterThanOrEqual(2); // prettier-ignore
      expect(tb(la, 1)).toBeGreaterThan(tb(hoa, 1) + 4);
      // 134: hai tai đen rời ở đỉnh; thấy mặt thì hai quầng mắt và mũi đen trong nền trắng, từ sau chỉ có gáy
      const gt = lay(134);
      const [den, trang] = [cua(gt, "GRIP"), cua(gt, "WHITE")];
      expect(doan(den, cao(den)), "hai tai").toBe(2);
      expect(cao(den), "tai cao hơn đầu").toBeLessThan(cao(trang));
      const trongMat = den.filter((q) => trang.some((p) => p[1] === q[1] && p[0] < q[0]) && trang.some((p) => p[1] === q[1] && p[0] > q[0])); // prettier-ignore
      expect(trang.length, "đầu trắng").toBeGreaterThanOrEqual(54);
      const truc = tb(trang, 0);
      if (truocMat) for (const h of [-1, 1]) expect(trongMat.filter((q) => (q[0] + 0.5 - truc) * h > 1).length, `quầng mắt ${h}`).toBeGreaterThanOrEqual(7); // prettier-ignore
      if (truocMat) expect(trongMat.filter((q) => Math.abs(q[0] + 0.5 - truc) < 1).length, "mũi").toBeGreaterThanOrEqual(1); // prettier-ignore
      if (!truocMat) expect(trongMat, "gáy trơn").toEqual([]);
      if (!truocMat)
        expect(
          trang.filter((q) => q[2] === dai("WHITE")[2]).length,
          "gáy có bóng",
        ).toBeGreaterThanOrEqual(15);
      // 135: bầu đèn vàng tròn, dây tóc sẫm ở trong, đui xám hẹp hơn ở dưới
      const bd = lay(135);
      const [bau, dui] = [cua(bd, "GOLD"), cua(bd, "WHITE")];
      expect(bau.length, "bầu đèn").toBeGreaterThanOrEqual(57);
      expect(rongT(bau), "bầu to").toBeGreaterThanOrEqual(11);
      expect(cua(bd, "GRIP").filter((q) => q[1] < day(bau) && q[1] > cao(bau)).length, "dây tóc").toBeGreaterThanOrEqual(7); // prettier-ignore
      const duoiD = dui.filter((q) => q[1] > day(bau));
      expect(duoiD.length, "đui").toBeGreaterThanOrEqual(10);
      expect(rongT(duoiD), "đui hẹp").toBeLessThan(rongT(bau) * 0.7);
      // 136: ba tầng mái rộng dần xuống dưới, giữa các mái là tường trắng hẹp, chỏm vàng trên cùng
      const th = lay(136);
      const [mai, tuong, chom] = [cua(th, "SUB"), cua(th, "WHITE"), cua(th, "GOLD")];
      const rongH = (p: Diem[], y: number) => rongT(p.filter((q) => q[1] === y));
      const tang = hang(mai).filter((y) => !hang(mai).includes(y + 1)).map((y) => rongH(mai, y)); // prettier-ignore
      expect(tang.length, "ba tầng").toBe(3);
      expect(tang[1]!, "tầng hai rộng hơn").toBeGreaterThan(tang[0]!);
      expect(tang[2]!, "tầng ba rộng nhất").toBeGreaterThan(tang[1]!);
      expect(tuong.length, "tường").toBeGreaterThanOrEqual(14);
      expect(rongT(tuong), "tường hẹp hơn mái").toBeLessThan(tang[2]!);
      expect(cao(chom), "chỏm").toBeLessThan(cao(mai));
    }
  });
});

describe("khuôn mặt 131-134", () => {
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
        for (const m of MA_MAT_LO_29) {
          expect(cua(mat(S, m, d), "EYE").length + cua(mat(S, m, d), "GRIP", "GOLD", "LIP").length, `${m} ${d}`).toBeGreaterThan(0); // prettier-ignore
          expect(cua(mat(S, m, d, 1), "EYE"), `${m} ${d}`).toEqual([]);
          for (const q of [...mat(S, m, d), ...mat(S, m, d, 1)]) expect(ok.has(q[2])).toBe(true);
          expect(
            [...co(m)].filter((k) => !goc.has(k)),
            `mặt ${m} ${d}`,
          ).toEqual([]);
        }
      }
      for (const m of MA_MAT_LO_29) expect(mat(S, m, "up")).toEqual([]);
    },
  );

  it.each(CO)("%s: nét riêng: mặt thép / người tuyết / bàn cờ / quạ", (_i, S) => {
    const max = (p: Diem[], i: 0 | 1) => Math.max(...p.map((q) => q[i]));
    const min = (p: Diem[], i: 0 | 1) => Math.min(...p.map((q) => q[i]));
    const thuong = mat(S, 1);
    const moiY = min(cua(thuong, "LIP"), 1);
    const matY = cua(thuong, "EYE");
    // bốn mặt nạ kín: che môi; ba món sau chừa đúng tròng mắt ở mọi hướng
    for (const m of [131, 132, 133, 134]) expect(cua(mat(S, m), "LIP"), `${m} che môi`).toEqual([]);
    for (const m of [132, 133, 134])
      for (const d of ["down", "right", "down_right"])
        expect(cua(mat(S, m, d), "EYE"), `${m} ${d}: tròng mắt`).toEqual(cua(mat(S, 1, d), "EYE"));
    // 131: dải đen liền ngang mắt có hai đèn vàng, thép trên dưới, lưới thở rời nhau ở miệng
    const ct = mat(S, 131);
    const [thep, denM, luoi] = [cua(ct, "STEEL"), cua(ct, "GOLD"), cua(ct, "GRIP").filter((q) => q[1] >= moiY)]; // prettier-ignore
    expect(thep.length, "mặt thép").toBeGreaterThanOrEqual(57);
    expect(cum(denM), "hai đèn").toBe(2);
    for (const y of hang(matY)) expect(doan(cua(ct, "GRIP", "GOLD"), y), `dải mắt liền hàng ${y}`).toBe(1); // prettier-ignore
    expect(cua(ct, "STEEL").filter((q) => hang(matY).includes(q[1])), "thép không lấn dải mắt").toEqual([]); // prettier-ignore
    expect(cum(luoi), "lưới thở").toBeGreaterThanOrEqual(3);
    // 132: nền trắng, mũi cà rốt nằm ngang chỉa một bên, miệng là các hòn than
    const tn = mat(S, 132);
    const [tuyet, carot, thanM] = [cua(tn, "WHITE"), cua(tn, "GOLD"), cua(tn, "GRIP").filter((q) => q[1] >= moiY)]; // prettier-ignore
    expect(tuyet.length, "tuyết").toBeGreaterThanOrEqual(82);
    expect(hang(carot).length, "mũi một hàng").toBe(1);
    expect(carot.length, "mũi dài").toBeGreaterThanOrEqual(4);
    expect(tb(carot, 0), "mũi chỉa một bên").toBeGreaterThan(0.5);
    expect(thanM.length, "than miệng").toBeGreaterThanOrEqual(4);
    expect(carot[0]![1], "mũi trên miệng").toBeLessThan(min(thanM, 1));
    // 133: ô đen trắng gần bằng nhau, không ô nào quá hai điểm liền
    const bc = mat(S, 133);
    const [oD, oT] = [cua(bc, "GRIP").filter((q) => q[1] > max(matY, 1)), cua(bc, "WHITE").filter((q) => q[1] > max(matY, 1))]; // prettier-ignore
    expect(Math.min(oD.length, oT.length), "ô cờ").toBeGreaterThanOrEqual(12);
    for (const y of hang(oD)) expect(oD.filter((q) => q[1] === y).length, `ô đen hàng ${y}`).toBeLessThanOrEqual(2 * doan(oD, y)); // prettier-ignore
    expect(
      hang(oD).some((y) => doan(oD, y) >= 2),
      "ô xen nhau",
    ).toBe(true);
    const cotC = (p: Diem[]) => hang(p, 0);
    expect(cotC(oD).filter((c) => cotC(oT).includes(c)).length, "hàng so le").toBeGreaterThanOrEqual(6); // prettier-ignore
    // 134: lông sẫm trùm mặt, mỏ vàng thon xuống qua miệng
    const qa = mat(S, 134);
    const [longQ, moQ] = [cua(qa, "STEEL"), cua(qa, "GOLD")];
    expect(longQ.length, "lông quạ").toBeGreaterThanOrEqual(76);
    const sang = longQ.filter((q) => q[2] === dai("STEEL")[2]).length;
    expect(sang, "sợi lông sáng").toBeGreaterThanOrEqual(14);
    expect(sang, "vẫn là quạ đen").toBeLessThan(longQ.length / 3);
    const beM = (y: number) => moQ.filter((q) => q[1] === y).length;
    expect(beM(min(moQ, 1)), "gốc mỏ").toBe(4);
    expect(beM(max(moQ, 1)), "chóp mỏ").toBe(2);
    expect(max(moQ, 1), "mỏ che miệng").toBeGreaterThanOrEqual(moiY);
    expect(cum(moQ)).toBe(1);
  });
});

describe("phụ kiện 115-118", () => {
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
              const moi = MA_PHU_KIEN_29.map((m: string) => ve(S, m, g, d, a, f)) as Diem[][];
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
              ].map((m) => ve(S, m, g, d, a, f)); // prettier-ignore
              const het = [...cu, ...moi].map((p) => JSON.stringify(p));
              expect(new Set(het).size).toBe(f ? 4 : 112);
              moi.forEach((p, i) => {
                const nhan = `${MA_PHU_KIEN_29[i]} ${g} ${d} ${a} ${f}`;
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

  it.each(CO)("%s: chéo sau: cá voi bay không che bàn tay giơ lên khi bổ", (_i, S) => {
    for (const g of GENDERS)
      for (const m of ["117"]) {
        const F = frameLayers(S, { ...LOOKS[g], phuKien: m }, "up_right", "cast_slam", 0) as any;
        const T = F.J.armR.hand;
        const p = diem(F.parts.accessory.layer.paint());
        const gan = Math.min(...p.map((q) => Math.hypot(q[0] - T.x, q[1] - T.y)));
        expect(gan, `${m} ${g}`).toBeGreaterThan(6);
        // sang trái thì đầu cá voi cũng quay sang trái, đuôi phía đầu người
        const kinh = cua(p, "MAIN");
        const X = kinh.map((q) => q[0]);
        const cot = (x: number) => kinh.filter((q) => q[0] === x).length;
        expect(tb(kinh, 0), `${g}: bên trái đầu`).toBeLessThan(F.J.headAnchor.x);
        expect(cot(Math.min(...X) + 2), `${g}: đầu quay ra`).toBeGreaterThan(
          cot(Math.max(...X) - 2),
        );
      }
  });

  it.each(CO)("%s: nét riêng: cừu con / người máy / cá voi bay / hộp bất ngờ", (_i, S) => {
    const thap = (p: Diem[]) => Math.max(...p.map((q) => q[1]));
    for (const g of GENDERS)
      for (const d of DRAWN_DIRS) {
        const nhan = `${g} ${d}`;
        const J = skeleton(S, g, d, "idle", 0) as any;
        const nhip = (m: string) => [0, 1, 2, 3, 4, 5].map((f) => ve(S, m, g, d, "walk", f));
        for (const m of MA_PHU_KIEN_29)
          expect(new Set(nhip(m).map((p) => JSON.stringify(p))).size, `${m} ${nhan}: động theo nhịp`).toBeGreaterThan(1); // prettier-ignore
        const cao = (p: Diem[]) => Math.min(...p.map((q) => q[1]));
        const khac = (m: string, r: string[]) => new Set(nhip(m).map((p) => {
          const [ax, ay] = [Math.min(...p.map((q) => q[0])), cao(p)];
          return cua(p, ...r).map((q) => `${q[0] - ax},${q[1] - ay}`).sort().join();
        })).size; // prettier-ignore
        // 115: cừu sát đất bên chân, thân lông màu chính, đầu màu phụ ở một bên, đi thì cúi xuống
        const cu_ = ve(S, "115", g, d);
        const [longC, dauC] = [cua(cu_, "MAIN"), cua(cu_, "SUB")];
        expect(thap(cu_), nhan).toBeGreaterThanOrEqual(S.ground - 2);
        expect(Math.abs(tb(cu_, 0) - J.hipC.x), nhan).toBeGreaterThan(8);
        expect(longC.length, `${nhan}: lông cừu`).toBeGreaterThanOrEqual(38);
        expect(dauC.length, `${nhan}: đầu cừu`).toBeGreaterThanOrEqual(14);
        const caoDau = nhip("115").map((p) => tb(cua(p, "SUB").filter((q) => q[0] > tb(p, 0) + 2), 1) - cao(p)); // prettier-ignore
        expect(Math.max(...caoDau) - Math.min(...caoDau), `${nhan}: cúi gặm cỏ`).toBeGreaterThan(
          1.2,
        );
        // 116: người máy đầu hộp, hai mắt sáng trên dải đen, ăng ten đổi màu, tay vung
        const nm = ve(S, "116", g, d);
        const voM = cua(nm, "MAIN");
        expect(thap(nm), nhan).toBeGreaterThanOrEqual(S.ground - 2);
        expect(voM.length, `${nhan}: vỏ máy`).toBeGreaterThanOrEqual(23);
        const matM = cua(nm, "SUB").filter((q) => q[1] > cao(voM));
        expect(matM.length, `${nhan}: hai mắt`).toBe(2);
        expect(doan(matM, matM[0]![1]), `${nhan}: mắt rời`).toBe(2);
        expect(cua(nm, "SUB", "GOLD").filter((q) => q[1] === cao(nm)).length, `${nhan}: ăng ten`).toBe(1); // prettier-ignore
        expect(khac("116", ["GOLD"]), `${nhan}: ăng ten nháy`).toBeGreaterThan(1);
        // 117: cá voi thân màu chính, bụng trắng ở dưới, đuôi phía đầu người, phun nước theo nhịp
        const cv = ve(S, "117", g, d);
        const [kinh, bung] = [cua(cv, "MAIN"), cua(cv, "WHITE")];
        expect(kinh.length, `${nhan}: thân cá voi`).toBeGreaterThanOrEqual(26);
        expect(bung.length, `${nhan}: bụng`).toBeGreaterThanOrEqual(5);
        expect(tb(bung, 1), nhan).toBeGreaterThan(tb(kinh, 1) + 1);
        const xa = tb(kinh, 0) > J.headAnchor.x ? 1 : -1;
        const cotK = (x: number) => kinh.filter((q) => q[0] * xa === x).length;
        const Xk = kinh.map((q) => q[0] * xa);
        expect(cotK(Math.max(...Xk) - 2), `${nhan}: đầu to phía ngoài`).toBeGreaterThan(cotK(Math.min(...Xk) + 2)); // prettier-ignore
        expect(khac("117", ["SUB"]), `${nhan}: phun nước`).toBeGreaterThan(1);
        expect(thap(cv), nhan).toBeLessThan(J.hipC.y);
        // 118: hộp màu chính sát đất, đầu hề trắng ở trên, lò xo vàng chỉ hiện lúc bật lên
        const hb = ve(S, "118", g, d);
        const [hopM, he] = [cua(hb, "MAIN"), cua(hb, "WHITE")];
        expect(thap(hb), nhan).toBeGreaterThanOrEqual(S.ground - 2);
        expect(hopM.length, `${nhan}: hộp`).toBeGreaterThanOrEqual(30);
        expect(he.length, `${nhan}: mặt hề`).toBeGreaterThanOrEqual(14);
        expect(cua(hb, "SUB").length, `${nhan}: mũ và mũi`).toBeGreaterThanOrEqual(8);
        expect(thap(he), `${nhan}: hề trên hộp`).toBeLessThan(cao(hopM));
        const bat = nhip("118").map((p) => cao(cua(p, "MAIN")) - cao(p));
        expect(Math.max(...bat) - Math.min(...bat), `${nhan}: bật lên`).toBeGreaterThanOrEqual(3);
      }
  });
});

describe("ngoại hình vũ khí 120-123", () => {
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
        ...MA_KIEM_LO_29,
      ];
      expect(new Set(het.map((m) => JSON.stringify(o(S, m)))).size).toBe(het.length);
      for (const m of MA_KIEM_LO_29) {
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

  it.each(CO)("%s: nét riêng: chày cán bột / nhiệt kế / cây lau nhà / thang", (_i, S) => {
    const max = (p: Diem[], i: 0 | 1) => Math.max(...p.map((q) => q[i]));
    const min = (p: Diem[], i: 0 | 1) => Math.min(...p.map((q) => q[i]));
    const rong = (p: Diem[]) => max(p, 1) - min(p, 1) + 1;
    const beX = (p: Diem[], x: number) => rong(p.filter((q) => q[0] === x));
    // 120: trụ gỗ to đều, hai đầu tay cầm mảnh
    const cb = o(S, "120").filter((q) => q[0] > 0);
    const go = cua(cb, "MAIN");
    expect(rong(go), "trụ gỗ").toBeGreaterThanOrEqual(6);
    expect(beX(go, min(go, 0) + 1), "to đều").toBe(beX(go, max(go, 0) - 1));
    const tay = cua(cb, "SUB").filter((q) => q[0] > max(go, 0));
    expect(hang(tay, 0).length, "tay cầm đầu kia").toBeGreaterThanOrEqual(1);
    expect(rong(tay), "tay cầm mảnh").toBeLessThan(rong(go) / 2);
    // 121: ống trắng, bầu đỏ to ở mũi, cột đỏ mảnh trong ống, vạch chia sẫm một bên
    const nk = o(S, "121").filter((q) => q[0] > 0);
    const [do__, kinhN, vach] = [cua(nk, "MAIN"), cua(nk, "WHITE"), cua(nk, "GRIP").filter((q) => q[0] > min(cua(nk, "WHITE"), 0))]; // prettier-ignore
    const bauX = max(do__, 0) - 2;
    expect(beX(do__, bauX), "bầu đỏ").toBeGreaterThanOrEqual(6);
    expect(beX(do__, min(do__, 0)), "cột mảnh").toBeLessThanOrEqual(beX(do__, bauX) / 2);
    expect(hang(do__, 0).length, "cột dài").toBeGreaterThanOrEqual(9);
    expect(kinhN.length, "ống trắng").toBeGreaterThanOrEqual(26);
    expect(vach.length, "vạch chia").toBeGreaterThanOrEqual(1);
    // 122: cán mảnh, kẹp màu phụ, chùm sợi trắng xoè dần ra mũi, đầu sợi so le
    const ln = o(S, "122").filter((q) => q[0] > 0);
    const [soi, kep] = [cua(ln, "WHITE"), cua(ln, "SUB")];
    expect(rong(cua(ln, "MAIN")), "cán mảnh").toBeLessThanOrEqual(3);
    expect(kep.length, "kẹp").toBeGreaterThanOrEqual(6);
    expect(tb(kep, 0)).toBeLessThan(min(soi, 0) + 1);
    expect(rong(soi), "xoè").toBeGreaterThan(beX(soi, min(soi, 0) + 1) + 1);
    expect(soi.filter((q) => q[2] === dai("WHITE")[2]).length, "khe sợi").toBeGreaterThanOrEqual(
      10,
    );
    expect(doan(soi, max(soi, 0), 0), "đầu sợi so le").toBeGreaterThanOrEqual(2);
    // 123: hai thanh dọc song song, các bậc ngang cách đều, giữa các bậc nhìn xuyên qua
    const tg = o(S, "123").filter((q) => q[0] > 0);
    const [thanhD, bac] = [cua(tg, "MAIN"), cua(tg, "SUB")];
    expect(cum(thanhD), "hai thanh").toBe(2);
    const Xb = hang(bac, 0).filter((x) => x > min(thanhD, 0));
    expect(Xb.filter((x) => !Xb.includes(x - 1)).length, "bậc rời nhau").toBeGreaterThanOrEqual(2);
    expect(rong(thanhD), "thang rộng").toBeGreaterThanOrEqual(8);
  });
});

it("tờ lớp và thẻ đã commit đúng bằng đầu ra của mã; gói game chưa có tệp nào của lô", () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "lo-29-"));
  try {
    writeLo29(path.join(dir, "lop"));
    for (const S of SZ) {
      const [a, b] = [path.join(dir, "lop", S.id), repo(`docs/art/ngoai-hinh/lo-29/${S.id}`)];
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
    writeLo29TuLam(dir);
    const doc = (d: string) => JSON.parse(fs.readFileSync(path.join(d, "manifest.json"), "utf-8"));
    const [moi, cu] = [doc(dir), doc(repo("docs/art/tu-lam"))];
    const the = theLo29() as any[];
    expect(the.map((t) => t.ma)).toEqual([
      ...MA_TOC_LO_29.map((m: number) => `TOC-${m}`),
      ...MA_MAT_LO_29.map((m: number) => `MAT-${m}`),
      ...MA_PHU_KIEN_29.map((m) => `PK-${m}`),
      ...MA_KIEM_LO_29.map((m: string) => `VK-${m.padStart(2, "0")}`),
    ]);
    for (const t of the) {
      expect(cu.ma[t.ma]).toEqual(moi.ma[t.ma]);
      expect(t.chu_thich.length, t.ma).toBeLessThanOrEqual(200);
      expect(t.chu_thich).not.toContain("undefined");
      expect(
        fs
          .readFileSync(repo(`docs/art/tu-lam/${t.ma}/T.png`))
          .equals(fs.readFileSync(path.join(dir, t.ma, "T.png"))),
        `${t.ma} lệch: chạy node client/scripts/avatar/the-lo-29.mjs`,
      ).toBe(true);
    }
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
}, 60000);
