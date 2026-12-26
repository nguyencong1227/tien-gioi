// Lô ngoại hình bốn mươi (QUYET_DINH_M3 mục 100.4, #2830): kiểu tóc 177-180, mặt 175-178, phụ kiện 159-162, ngoại hình vũ khí 164-167.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { COSMETICS } from "../../../shared/src/cosmetics";
import { composeFrame, frameLayers, LOOKS } from "./compose.mjs";
import { MA_MAT_MOI, MA_TOC_MOI } from "./dau-moi.mjs";
import { MA_MAT_MOI_2, MA_TOC_MOI_2 } from "./dau-moi-2.mjs";
import { DRAWN_DIRS, GENDERS, SHEET_ANIMS, writeLo40 } from "./gen-avatar.mjs";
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
import * as LO40 from "./lo-40.mjs";
import { MA_KIEM_LO_9, MA_MAT_LO_9, MA_PHU_KIEN_9, MA_TOC_LO_9 } from "./lo-9.mjs";
import { MA_MAT, matTile } from "./mat.mjs";
import { MA_PHU_KIEN_2, phuKienLayer2 } from "./phu-kien-2.mjs";
import { MA_PHU_KIEN_3 } from "./phu-kien-3.mjs";
import { SIZES, skeleton } from "./rig.mjs";
import { MA_SHOP } from "./shop.mjs";
import { theLo40, writeLo40TuLam } from "./the-lo-40.mjs";
import { MA_TOC, tocLay, tocSau, tocTruoc } from "./toc.mjs";

const { KIEM_LO_40, KIEM_LO_40_MAU, MA_KIEM_LO_40, MA_MAT_LO_40, MA_PHU_KIEN_40, MA_TOC_LO_40, PHU_KIEN_40, PHU_KIEN_40_MAU, TOC_LO_40 } = LO40 as any; // prettier-ignore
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
  expect(MA_TOC_LO_40).toEqual([177, 178, 179, 180]);
  expect(MA_KIEM_LO_40).toEqual(["164", "165", "166", "167"]);
  expect(Object.keys(KIEM_LO_40_MAU)).toEqual(MA_KIEM_LO_40);
  expect(MA_MAT_LO_40).toEqual([175, 176, 177, 178]);
  expect(MA_PHU_KIEN_40).toEqual(["159", "160", "161", "162"]);
  expect(Object.keys(PHU_KIEN_40_MAU)).toEqual(MA_PHU_KIEN_40);
  for (const [o, ds] of [
    ["hair", MA_TOC_LO_40],
    ["weaponSkin", MA_KIEM_LO_40.map(Number)],
    ["face", MA_MAT_LO_40],
    ["accessory", MA_PHU_KIEN_40.map(Number)],
  ] as const)
    for (const c of COSMETICS.filter((k) => k.slot === o)) expect(ds).not.toContain(c.code);
  for (const g of ["nam", "nu"])
    expect(Object.values(TOC_LO_40).filter((d: any) => d.cho === g)).toHaveLength(2);
  const id = [...Object.values(KIEM_LO_40), ...Object.values(PHU_KIEN_40)].map((d: any) => d.id);
  expect(new Set([...id, ...COSMETICS.map((c) => c.id)]).size).toBe(id.length + COSMETICS.length);
});

describe("kiểu tóc 177-180", () => {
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
      for (const m of MA_TOC_LO_40)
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
        for (const m of MA_TOC_LO_40) {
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
    for (const m of MA_TOC_LO_40) {
      const mon = (p: Diem[]) => rong(cua(p, "GOLD", "WHITE", "SUB").filter((q) => q[1] < -S.headR * 0.9)); // prettier-ignore
      const thang = mon(truoc(S, m));
      expect(mon(truoc(S, m, "down_right")), `${m} trước`).toBeGreaterThan(thang * 0.5);
      expect(mon(dau(S, tocLay(S, "up_right", 0, m))), `${m} sau`).toBeGreaterThan(thang * 0.5);
    }
  });

  it.each(CO)("%s: góc chéo: TOC-179 sao rời trăng, nằm phía hở như nhìn thẳng", (_i, S) => {
    for (const [p, h] of [
      [truoc(S, 179, "down_right"), 1],
      [dau(S, tocLay(S, "up_right", 0, 179)), -1],
    ] as const) {
      const [trang, sao] = [cua(p, "GOLD"), cua(p, "SUB")] as [Diem[], Diem[]];
      expect(sao.length, "còn sao").toBeGreaterThanOrEqual(9);
      expect(cum([...trang, ...sao]), "sao rời trăng").toBe(2);
      expect((tb(sao, 0) - tb(trang, 0)) * h, "sao phía hở").toBeGreaterThan(3);
    }
  });

  it.each(CO)("%s: góc chéo: bảo toàn khối đầu thỏ, kim tự tháp, trăng mây, hộp ảnh", (_i, S) => {
    const rongC = (p: Diem[]) => Math.max(...hang(p, 0)) - Math.min(...hang(p, 0));
    for (const lay of [
      (m: number, d: boolean) => truoc(S, m, d ? "down_right" : "down"),
      (m: number, d: boolean) => dau(S, tocLay(S, d ? "up_right" : "up", 0, m)),
    ]) {
      const mon = (m: number, d: boolean) => cua(lay(m, d), "GOLD", "WHITE", "SUB");
      for (const m of MA_TOC_LO_40) {
        const [cheo, thang] = [mon(m, true), mon(m, false)];
        expect(rongC(cheo), `${m}: không phình`).toBeLessThanOrEqual(rongC(thang));
        expect(cheo.length, `${m}: đủ khối`).toBeGreaterThan(thang.length * 0.85);
      }
    }
  });
  it.each(CO)("%s: không kiểu nào che mắt của mặt nào", (_i, S) => {
    for (const d of ["down", "right"])
      for (const t of MA_TOC_LO_40) {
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
      // 177: hai tai dài rời nhau; nhìn trước lòng tai và má màu phụ, hai mắt sẫm; gáy trắng trơn
      const th = lay(177);
      const [trT, phT, saT] = [cua(th, "WHITE"), cua(th, "SUB"), cua(th, "GRIP")];
      expect(trT.length, "đầu thỏ").toBeGreaterThanOrEqual(86);
      for (const i of [0, 1, 2])
        expect(doan(trT, cao(trT) + i) + (truocMat && i ? -2 : 0), `hai tai hàng ${i}`).toBe(2);
      if (truocMat) {
        expect(phT.filter((q) => q[1] < cao(trT) + 4).length, "lòng tai").toBeGreaterThanOrEqual(
          10,
        );
        expect(phT.filter((q) => q[1] > cao(trT) + 6).length, "má và mũi").toBeGreaterThanOrEqual(
          6,
        );
        const matT = saT.filter((q) => q[1] < day(phT));
        expect([matT.length, doan(matT, cao(matT))], "hai mắt thỏ").toEqual([4, 2]);
      } else expect([...phT, ...saT], "gáy thỏ trơn").toEqual([]);
      // 178: nhọn ở đỉnh, mỗi hàng rộng thêm tới đáy, một mặt sáng một mặt trong bóng, cửa màu phụ
      const kt = lay(178);
      const [vaK, cuaK] = [cua(kt, "GOLD"), cua(kt, "SUB")];
      expect(beY(vaK, cao(vaK)), "đỉnh nhọn").toBe(1);
      const beK = hang(vaK).map((y) => beY(vaK, y));
      beK
        .slice(1)
        .forEach((b, i) =>
          expect(b, `hàng ${i + 1} không hẹp lại`).toBeGreaterThanOrEqual(beK[i]!),
        );
      expect(Math.max(...beK), "đáy rộng").toBeGreaterThanOrEqual(15);
      expect(vaK.length, "khối vàng").toBeGreaterThanOrEqual(85);
      const xK = giuaX(vaK);
      const sang = (h: number) =>
        vaK.filter((q) => (q[0] - xK) * h > 1 && q[2] === dai("GOLD")[0]).length;
      expect(
        sang(truocMat ? -1 : 1) - sang(truocMat ? 1 : -1),
        "một mặt trong bóng",
      ).toBeGreaterThanOrEqual(11);
      expect(cuaK.length, "khung cửa").toBeGreaterThanOrEqual(11);
      // 179: trăng khuyết vàng hở một phía, sao màu phụ rời trăng, mây trắng đỡ bên dưới rộng hơn trăng
      const tm = lay(179);
      const [trG, sao_, may] = [cua(tm, "GOLD"), cua(tm, "SUB"), cua(tm, "WHITE")];
      expect(trG.length, "trăng").toBeGreaterThanOrEqual(44);
      expect(may.length, "mây").toBeGreaterThanOrEqual(40);
      expect(sao_.length, "sao").toBeGreaterThanOrEqual(12);
      const ho = truocMat ? 1 : -1;
      expect((tb(sao_, 0) - tb(trG, 0)) * ho, "sao phía hở của trăng").toBeGreaterThanOrEqual(4.8);
      expect(cum([...trG, ...sao_]), "sao rời trăng").toBe(2);
      const duoiT = Math.max(...hang(trG).map((y) => beY(trG, y)));
      expect(duoiT - beY(trG, cao(trG) + 3), "trăng cong nằm nghiêng").toBeGreaterThanOrEqual(7);
      expect(beY(may, day(may)) - duoiT, "mây rộng hơn trăng").toBeGreaterThanOrEqual(6);
      expect(cao(may), "mây dưới trăng").toBeGreaterThan(cao(trG) + 5);
      // 180: hộp trắng bè, ống kính tròn vành sẫm lòng màu phụ có đốm sáng, nút vàng trên nóc lệch một bên
      const ma = lay(180);
      const [thanA, kinhA, trA, nutA] = [
        cua(ma, "GRIP"),
        cua(ma, "SUB"),
        cua(ma, "WHITE"),
        cua(ma, "GOLD"),
      ];
      expect(kinhA.length, "ống kính").toBeGreaterThanOrEqual(18);
      expect(thanA.length, "viền hộp").toBeGreaterThanOrEqual(57);
      expect(trA.length, "thân trắng").toBeGreaterThanOrEqual(35);
      const [xk, bk] = [
        giuaX(kinhA),
        (Math.max(...hang(kinhA, 0)) - Math.min(...hang(kinhA, 0))) / 2,
      ];
      expect(Math.abs(xk - giuaX(trA)), "ống kính ở giữa").toBeLessThan(0.6);
      const dom = trA.filter(
        (q) => Math.abs(q[0] - xk) < bk && q[1] > cao(kinhA) && q[1] < day(kinhA),
      );
      expect(dom.length, "đốm sáng trong kính").toBeGreaterThanOrEqual(3);
      for (const y of hang(kinhA))
        for (const h of [-1, 1]) {
          const mep = kinhA.filter((q) => q[1] === y).map((q) => q[0] * h);
          expect(
            thanA.some((q) => q[1] === y && q[0] * h === Math.max(...mep) + 1),
            `vành kính hàng ${y}`,
          ).toBe(true);
        }
      expect(cao(nutA), "nút trên nóc").toBeLessThan(cao(trA));
      expect((giuaX(nutA) - xk) * ho, "nút lệch một bên").toBeGreaterThanOrEqual(3.5);
    }
  });
});

describe("khuôn mặt 175-178", () => {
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
        for (const m of MA_MAT_LO_40) {
          expect(cua(mat(S, m, d), "EYE").length + cua(mat(S, m, d), "GRIP", "GOLD", "LIP").length, `${m} ${d}`).toBeGreaterThan(0); // prettier-ignore
          expect(cua(mat(S, m, d, 1), "EYE"), `${m} ${d}`).toEqual([]);
          for (const q of [...mat(S, m, d), ...mat(S, m, d, 1)]) expect(ok.has(q[2])).toBe(true);
          expect(
            [...co(m)].filter((k) => !goc.has(k)),
            `mặt ${m} ${d}`,
          ).toEqual([]);
        }
      }
      for (const m of MA_MAT_LO_40) expect(mat(S, m, "up")).toEqual([]);
    },
  );

  it.each(CO)("%s: nét riêng: quả cầu da / cá hề / phím đàn / quân rô", (_i, S) => {
    const max = (p: Diem[], i: 0 | 1) => Math.max(...p.map((q) => q[i]));
    const min = (p: Diem[], i: 0 | 1) => Math.min(...p.map((q) => q[i]));
    const thuong = mat(S, 1);
    // bốn mặt nạ kín chừa đúng tròng mắt ở mọi hướng
    for (const m of MA_MAT_LO_40)
      for (const d of ["down", "right", "down_right"])
        expect(cua(mat(S, m, d), "EYE"), `${m} ${d}: tròng mắt`).toEqual(cua(mat(S, 1, d), "EYE"));
    const mucM = cua(thuong, "EYE");
    const day_ = max(mucM, 1);
    const doiXung = (p: Diem[], ten: string) => {
      for (const q of p) expect(p.some((v) => v[0] === -1 - q[0] && v[1] === q[1]), `${ten} cân (${q[0]},${q[1]})`).toBe(true); // prettier-ignore
    };
    // 175: mảng sẫm liền giữa mặt cân hai bên, các mảng rìa rời mảng giữa, nền trắng nhiều hơn
    const qc = mat(S, 175);
    const [trC, saC] = [cua(qc, "WHITE"), cua(qc, "GRIP")];
    expect(trC.length, "nền trắng").toBeGreaterThanOrEqual(54);
    const giuaC = saC.filter((q) => q[1] >= -1 && q[1] <= 2 && Math.abs(q[0] + 0.5) < 3.6);
    expect(giuaC.length, "mảng giữa").toBeGreaterThanOrEqual(14);
    expect(
      [-1, 0, 1].map((y) => new Set(giuaC.filter((q) => q[1] === y).map((q) => q[0])).size),
      "mảng giữa xoè dần",
    ).toEqual([2, 4, 4]);
    const riaC = saC.filter((q) => !giuaC.includes(q));
    expect(riaC.filter((q) => q[1] < -1).length, "mảng rìa trên").toBeGreaterThanOrEqual(14);
    expect(riaC.filter((q) => q[1] > 2).length, "mảng rìa dưới").toBeGreaterThanOrEqual(2);
    for (const q of riaC) expect(giuaC.some((v) => Math.abs(v[0] - q[0]) + Math.abs(v[1] - q[1]) === 1), "rìa rời mảng giữa").toBe(false); // prettier-ignore
    doiXung(giuaC, "mảng giữa");
    // 176: dải đỏ giữa mặt, hai vạch trắng dọc suốt mặt hai bên, viền sẫm phía ngoài vạch
    const ch = mat(S, 176);
    const [doH, trH, saH] = [cua(ch, "LIP"), cua(ch, "WHITE"), cua(ch, "GRIP")];
    expect(doH.length, "nền đỏ").toBeGreaterThanOrEqual(48);
    expect(trH.length, "vạch trắng").toBeGreaterThanOrEqual(28);
    expect(saH.length, "viền sẫm").toBeGreaterThanOrEqual(14);
    const ngoaiMat = hang(trH).filter((y) => y < 0 || y > day_);
    expect(ngoaiMat.length, "vạch chạy suốt").toBeGreaterThanOrEqual(7);
    for (const y of ngoaiMat) expect(doan(trH, y), `hai vạch hàng ${y}`).toBe(2);
    expect(
      doH.filter((q) => Math.abs(q[0] + 0.5) < 1.6).length,
      "dải đỏ giữa",
    ).toBeGreaterThanOrEqual(40);
    for (const q of saH) expect(Math.abs(q[0] + 0.5), "viền ngoài vạch").toBeGreaterThan(3.9);
    // tròng mắt có đốm sáng lệch nên hàng mắt không xét vạch trắng
    for (const p of [doH, trH.filter((q) => ngoaiMat.includes(q[1])), saH]) doiXung(p, "cá hề");
    // 177: phím đen ngắn chỉ ở nửa trên, phím trắng dọc nhiều hơn, khe mảnh giữa các phím dưới
    const pd = mat(S, 177);
    const [trP, deP] = [cua(pd, "WHITE"), cua(pd, "GRIP")];
    const phim = deP.filter((q) => q[2] === dai("GRIP")[3]);
    const khe = deP.filter((q) => !phim.includes(q));
    expect(trP.length, "phím trắng").toBeGreaterThanOrEqual(49);
    expect(phim.length, "phím đen").toBeGreaterThanOrEqual(30);
    expect(max(phim, 1), "phím đen ở nửa trên").toBeLessThan(0);
    expect(doan(phim, -1), "số phím đen").toBeGreaterThanOrEqual(4);
    expect(khe.length, "khe phím").toBeGreaterThanOrEqual(11);
    expect(min(khe, 1), "khe ở nửa dưới").toBeGreaterThan(0);
    const cotK = hang(khe, 0);
    cotK.slice(1).forEach((x, i) => expect(x - cotK[i]!, "khe cách đều").toBe(3));
    // 178: hình thoi đỏ giữa mặt, hẹp dần lên trên và xuống dưới, viền sẫm bao quanh, nền trắng
    const qr = mat(S, 178);
    const [thoi, vienR, nenR] = [cua(qr, "LIP"), cua(qr, "GRIP"), cua(qr, "WHITE")];
    const beR = (y: number) => thoi.filter((q) => q[1] === y).length;
    expect(thoi.length, "quân rô").toBeGreaterThanOrEqual(20);
    expect(beR(0) - beR(min(thoi, 1)), "chót trên").toBeGreaterThanOrEqual(2);
    expect(beR(0) - beR(max(thoi, 1)), "chót dưới").toBeGreaterThanOrEqual(2);
    expect(min(vienR, 1), "viền trên").toBeLessThan(min(thoi, 1));
    expect(max(vienR, 1), "viền dưới").toBeGreaterThan(max(thoi, 1));
    expect(vienR.length, "viền thoi").toBeGreaterThanOrEqual(10);
    expect(nenR.length, "nền trắng").toBeGreaterThanOrEqual(58);
    for (const p of [thoi, vienR]) doiXung(p, "quân rô");
  });
});

describe("phụ kiện 159-162", () => {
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
              const moi = MA_PHU_KIEN_40.map((m: string) => ve(S, m, g, d, a, f)) as Diem[][];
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
              ].map((m) => ve(S, m, g, d, a, f)); // prettier-ignore
              const het = [...cu, ...moi].map((p) => JSON.stringify(p));
              expect(new Set(het).size).toBe(f ? 4 : 156);
              moi.forEach((p, i) => {
                const nhan = `${MA_PHU_KIEN_40[i]} ${g} ${d} ${a} ${f}`;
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

  it.each(CO)("%s: chéo sau: bồ nông không che bàn tay giơ lên khi bổ", (_i, S) => {
    for (const g of GENDERS)
      for (const m of ["162"]) {
        // mọi khung động tác: bồ nông ở nguyên bên trái, đổi bên giữa đòn thì che bàn tay đang giơ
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

  it.each(CO)("%s: nét riêng: ngựa vằn / công con / gấu túi / bồ nông", (_i, S) => {
    const thap = (p: Diem[]) => Math.max(...p.map((q) => q[1]));
    for (const g of GENDERS)
      for (const d of DRAWN_DIRS) {
        const nhan = `${g} ${d}`;
        const J = skeleton(S, g, d, "idle", 0) as any;
        const nhip = (m: string) => [0, 1, 2, 3, 4, 5].map((f) => ve(S, m, g, d, "walk", f));
        for (const m of MA_PHU_KIEN_40)
          expect(new Set(nhip(m).map((p) => JSON.stringify(p))).size, `${m} ${nhan}: động theo nhịp`).toBeGreaterThan(1); // prettier-ignore
        const cao = (p: Diem[]) => Math.min(...p.map((q) => q[1]));
        const xaNg = (p: Diem[]) => Math.abs(tb(p, 0) - J.hipC.x);
        const daiNhip = (m: string, f: (p: Diem[]) => number) => {
          const v = nhip(m).map(f);
          return Math.max(...v) - Math.min(...v);
        };
        // ba con vật sát đất, đầu quay ra ngoài hoặc theo chiều đi
        for (const m of ["159", "160", "161"])
          expect(thap(ve(S, m, g, d)), `${m} ${nhan}`).toBeGreaterThanOrEqual(S.ground - 2);
        const huong = (truoc_: Diem[], sau_: Diem[], ten: string) => {
          if (d !== "right")
            expect(xaNg(truoc_), `${nhan}: ${ten} quay ra`).toBeGreaterThan(xaNg(sau_));
          else expect(tb(truoc_, 0), `${nhan}: ${ten} theo chiều đi`).toBeGreaterThan(tb(sau_, 0));
        };
        // 159: sọc sẫm dọc xen lông trắng trên mình, mõm màu chính phía trước
        const nv = ve(S, "159", g, d);
        const [longV, momV, saV] = [cua(nv, "WHITE"), cua(nv, "MAIN"), cua(nv, "GRIP")];
        expect(longV.length, `${nhan}: lông trắng`).toBeGreaterThanOrEqual(25);
        expect(momV.length, `${nhan}: mõm`).toBeGreaterThanOrEqual(4);
        const soc = saV.filter((q) =>
          [-1, 1].every((i) => longV.some((v) => v[1] === q[1] && v[0] === q[0] + i)),
        );
        expect(soc.length, `${nhan}: sọc xen lông`).toBeGreaterThanOrEqual(12);
        expect(
          Math.max(...hang(soc).map((y) => doan(soc, y))),
          `${nhan}: sọc cùng hàng`,
        ).toBeGreaterThanOrEqual(3);
        huong(momV, longV, "mõm ngựa vằn");
        // 160: đuôi tròn màu phụ có mắt lông vàng ở sau và cao hơn mình; mỏ vàng ở trước
        const cc = ve(S, "160", g, d);
        const [minhC, duoiC, vaC] = [cua(cc, "MAIN"), cua(cc, "SUB"), cua(cc, "GOLD")];
        expect(duoiC.length, `${nhan}: đuôi xoè`).toBeGreaterThanOrEqual(28);
        expect(minhC.length, `${nhan}: mình công`).toBeGreaterThanOrEqual(17);
        const matL = vaC.filter((q) =>
          duoiC.some((v) => v[1] === q[1] && Math.abs(v[0] - q[0]) === 1),
        );
        expect(matL.length, `${nhan}: mắt lông`).toBeGreaterThanOrEqual(7);
        expect(tb(minhC, 1) - tb(duoiC, 1), `${nhan}: đuôi cao hơn mình`).toBeGreaterThanOrEqual(
          2.6,
        );
        const moC = vaC.filter((q) => !matL.includes(q) && q[1] < thap(minhC));
        expect(moC.length, `${nhan}: mỏ công`).toBeGreaterThanOrEqual(2);
        huong(moC, duoiC, "đầu công");
        // 161: hai tai rời nhau lòng màu phụ, hai mắt trắng hai bên mũi sẫm to, đầu ở trước
        const gt = ve(S, "161", g, d);
        const [minhK, phuK, trK] = [cua(gt, "MAIN"), cua(gt, "SUB"), cua(gt, "WHITE")];
        expect(minhK.length, `${nhan}: mình gấu túi`).toBeGreaterThanOrEqual(50);
        expect(doan(minhK, cao(minhK)), `${nhan}: hai tai`).toBe(2);
        const taiK = phuK.filter((q) => q[1] < cao(minhK) + 3);
        expect([taiK.length, doan(taiK, cao(taiK))], `${nhan}: lòng tai`).toEqual([2, 2]);
        expect(phuK.length - taiK.length, `${nhan}: bụng`).toBeGreaterThanOrEqual(4);
        expect(trK.length, `${nhan}: hai mắt`).toBe(2);
        const muiK = cua(gt, "GRIP").filter(
          (q) =>
            q[0] > Math.min(...trK.map((v) => v[0])) &&
            q[0] < Math.max(...trK.map((v) => v[0])) &&
            q[1] >= cao(trK) &&
            q[1] < cao(trK) + 3,
        );
        expect(muiK.length, `${nhan}: mũi to`).toBeGreaterThanOrEqual(6);
        huong(trK, minhK, "mặt gấu túi");
        // 162: mỏ vàng dài có túi, cánh lót màu phụ lúc trên lúc dưới, mỏ quay ra ngoài, bay trên hông
        for (const cr of [ve(S, "162", g, d), ...nhip("162")]) {
          const [minhB, canhB, moB] = [cua(cr, "MAIN"), cua(cr, "SUB"), cua(cr, "GOLD")];
          expect(minhB.length, `${nhan}: mình bồ nông`).toBeGreaterThanOrEqual(15);
          expect(canhB.length, `${nhan}: lót cánh`).toBeGreaterThanOrEqual(3);
          expect(moB.length, `${nhan}: mỏ túi`).toBeGreaterThanOrEqual(8);
          expect(
            (tb(moB, 0) - tb(minhB, 0)) * (d === "right" ? -1 : 1),
            `${nhan}: mỏ phía ngoài`,
          ).toBeGreaterThanOrEqual(4.0);
        }
        expect(
          daiNhip("162", (p) => tb(cua(p, "SUB"), 1) - tb(cua(p, "GOLD"), 1)),
          `${nhan}: vỗ cánh`,
        ).toBeGreaterThanOrEqual(4.6);
        // mỏ quay ra ngoài và không bị đầu hay tóc che trên ảnh GHÉP
        for (const h of [d, "down_right", "up_right"])
          for (const f of [0, 3]) {
            const L = { ...(LOOKS as any)[g], toc: 12, kiem: null };
            const [co, khong] = [{ phuKien: "162" }, {}].map((p) => composeFrame(S, { ...L, ...p }, h, "walk", f)) as [any, any]; // prettier-ignore
            const lop = ve(S, "162", g, h, "walk", f);
            const Jh = skeleton(S, g, h, "walk", f) as any;
            const ben = Math.sign(tb(lop, 0) - Jh.headAnchor.x);
            expect(
              (tb(cua(lop, "GOLD"), 0) - tb(cua(lop, "MAIN"), 0)) * ben,
              `${nhan} ${h}: mỏ quay ra`,
            ).toBeGreaterThan(2);
            for (const q of cua(lop, "GOLD")) {
              const i = (q[1] * co.w + q[0]) * 4;
              expect(
                [0, 1, 2, 3].some((k) => co.data[i + k] !== khong.data[i + k]),
                `${nhan} ${h}: thấy mỏ`,
              ).toBe(true);
            }
          }
        expect(thap(ve(S, "162", g, d)), nhan).toBeLessThan(J.hipC.y);
      }
  });
});

describe("ngoại hình vũ khí 164-167", () => {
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
      ];
      expect(new Set(het.map((m) => JSON.stringify(o(S, m)))).size).toBe(het.length);
      for (const m of MA_KIEM_LO_40) {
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

  it.each(CO)("%s: nét riêng: kính lúp / móng mèo / cây thông / bánh răng", (_i, S) => {
    const max = (p: Diem[], i: 0 | 1) => Math.max(...p.map((q) => q[i]));
    const min = (p: Diem[], i: 0 | 1) => Math.min(...p.map((q) => q[i]));
    const rong = (p: Diem[]) => max(p, 1) - min(p, 1) + 1;
    const beX = (p: Diem[], x: number) => rong(p.filter((q) => q[0] === x));
    const o0 = (m: string) => o(S, m).filter((q) => q[0] > 0);
    const canV = (p: Diem[], ten: string) => {
      for (const q of p) expect(p.some((v) => v[0] === q[0] && v[1] === -1 - q[1]), `${ten} cân (${q[0]},${q[1]})`).toBe(true); // prettier-ignore
    };
    // 164: cán mảnh màu phụ phía tay, vành tròn khép kín bao mặt kính trắng có vệt sáng chéo
    const kl = o0("164");
    const [vanhL, kinhL, canL] = [cua(kl, "MAIN"), cua(kl, "WHITE"), cua(kl, "SUB")];
    expect(max(canL, 0), "cán phía tay").toBeLessThan(min(kinhL, 0));
    expect(canL.length, "cán").toBeGreaterThanOrEqual(8);
    expect(rong(canL), "cán mảnh").toBeLessThanOrEqual(4);
    expect(kinhL.length, "mặt kính").toBeGreaterThanOrEqual(26);
    expect(vanhL.length, "vành").toBeGreaterThanOrEqual(44);
    expect(
      Math.abs(rong(kinhL) - (max(kinhL, 0) - min(kinhL, 0) + 1)),
      "kính tròn",
    ).toBeLessThanOrEqual(1);
    for (const y of hang(kinhL)) expect(max(vanhL.filter((q) => q[1] === y), 0), `vành ngoài hàng ${y}`).toBeGreaterThan(max(kinhL.filter((q) => q[1] === y), 0)); // prettier-ignore
    const vet = kinhL.filter((q) => q[2] === dai("WHITE")[0]);
    expect(vet.length, "vệt sáng").toBeGreaterThanOrEqual(4);
    expect(kinhL.length - vet.length, "mặt kính mờ").toBeGreaterThanOrEqual(18);
    canV(vanhL, "vành kính");
    // 165: cẳng mảnh, bàn chân tròn phình ra; một đệm lớn phía cẳng, ba đệm ngón rời phía ngoài
    const mm = o0("165");
    const [longM, demM] = [cua(mm, "MAIN"), cua(mm, "SUB")];
    expect(longM.length, "lông").toBeGreaterThanOrEqual(70);
    expect(demM.length, "đệm thịt").toBeGreaterThanOrEqual(18);
    expect(rong(longM) - beX(longM, min(longM, 0)), "bàn chân phình").toBeGreaterThanOrEqual(6);
    const demL = demM.filter((q) => q[0] <= min(demM, 0) + 2);
    expect(rong(demL), "đệm lớn").toBeGreaterThanOrEqual(4);
    const demN = demM.filter((q) => q[0] > min(demM, 0) + 2);
    expect(
      new Set(demN.map((q) => Math.sign(Math.trunc((q[1] + 0.5) / 1.6)))).size,
      "ba đệm ngón",
    ).toBe(3);
    canV(demM, "đệm thịt");
    canV(longM, "bàn chân mèo");
    // 166: gốc màu phụ, các tầng lá phình rồi thu, thon dần tới ngọn
    const ct = o0("166");
    const [laT, gocT] = [cua(ct, "MAIN"), cua(ct, "SUB")];
    expect(max(gocT, 0), "gốc phía tay").toBeLessThan(min(laT, 0));
    expect(gocT.length, "gốc").toBeGreaterThanOrEqual(6);
    expect(laT.length, "lá").toBeGreaterThanOrEqual(54);
    const beT = hang(laT, 0).map((x) => beX(laT, x));
    expect(beT.slice(1).filter((b, i) => b > beT[i]!).length, "tầng lá phình lại").toBe(
      S.W > 40 ? 2 : 1,
    );
    expect(rong(laT) - beX(laT, max(laT, 0)), "ngọn thon").toBeGreaterThanOrEqual(8);
    expect(
      laT.filter((q) => q[2] === dai("MAIN")[2]).length,
      "bóng dưới tầng",
    ).toBeGreaterThanOrEqual(8);
    canV(laT, "tán thông");
    // 167: vành thép có lỗ sẫm ở giữa, mép lồi lõm thành răng, cán màu phụ phía tay
    const br = o0("167");
    const [vanhB, canB] = [cua(br, "MAIN"), cua(br, "SUB")];
    const loB = cua(br, "GRIP").filter(
      (q) => q[1] >= -2 && q[1] <= 1 && q[0] > min(vanhB, 0) + 2 && q[0] < max(vanhB, 0) - 2,
    );
    expect(loB.length, "lỗ tô sẫm").toBeGreaterThanOrEqual(8);
    expect(canB.length, "cán").toBeGreaterThanOrEqual(4);
    expect(max(canB, 0), "cán phía tay").toBeLessThan(tb(vanhB, 0));
    expect(vanhB.length, "vành răng").toBeGreaterThanOrEqual(60);
    expect(
      hang(vanhB, 0).filter((x) => doan(vanhB, x, 0) === 2).length,
      "lỗ giữa",
    ).toBeGreaterThanOrEqual(3);
    const [xB, KB] = [
      (max(vanhB, 0) + min(vanhB, 0)) / 2,
      new Set(vanhB.map((q) => `${q[0]},${q[1]}`)),
    ];
    // đi một vòng ở bán kính 4,6: gặp răng rồi hở nhiều lần
    const vong = Array.from({ length: 64 }, (_, i) => KB.has(`${Math.round(xB + Math.cos((i / 32) * Math.PI) * 4.6)},${Math.round(-0.5 + Math.sin((i / 32) * Math.PI) * 4.6)}`)); // prettier-ignore
    expect(
      vong.filter((v, i) => v && !vong[(i + 63) % 64]).length,
      "số răng",
    ).toBeGreaterThanOrEqual(8);
    canV(vanhB, "bánh răng");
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
        for (const m of MA_KIEM_LO_40)
          if (
            mang(
              composeFrame(S, { ...LOOKS.nam, kiem: m, kiemMau: KIEM_LO_40_MAU[m] }, d, a, f, P),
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
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "lo-40-"));
  try {
    writeLo40(path.join(dir, "lop"));
    for (const S of SZ) {
      const [a, b] = [path.join(dir, "lop", S.id), repo(`docs/art/ngoai-hinh/lo-40/${S.id}`)];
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
    writeLo40TuLam(dir);
    const doc = (d: string) => JSON.parse(fs.readFileSync(path.join(d, "manifest.json"), "utf-8"));
    const [moi, cu] = [doc(dir), doc(repo("docs/art/tu-lam"))];
    const the = theLo40() as any[];
    expect(the.map((t) => t.ma)).toEqual([
      ...MA_TOC_LO_40.map((m: number) => `TOC-${m}`),
      ...MA_MAT_LO_40.map((m: number) => `MAT-${m}`),
      ...MA_PHU_KIEN_40.map((m) => `PK-${m}`),
      ...MA_KIEM_LO_40.map((m: string) => `VK-${m.padStart(2, "0")}`),
    ]);
    for (const t of the) {
      expect(cu.ma[t.ma]).toEqual(moi.ma[t.ma]);
      expect(t.chu_thich.length, t.ma).toBeLessThanOrEqual(200);
      expect(t.chu_thich).not.toContain("undefined");
      expect(
        fs
          .readFileSync(repo(`docs/art/tu-lam/${t.ma}/T.png`))
          .equals(fs.readFileSync(path.join(dir, t.ma, "T.png"))),
        `${t.ma} lệch: chạy node client/scripts/avatar/the-lo-40.mjs`,
      ).toBe(true);
    }
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
}, 60000);
