// Lô ngoại hình ba mươi bảy (QUYET_DINH_M3 mục 100.4, #2830): kiểu tóc 165-168, mặt 163-166, phụ kiện 147-150, ngoại hình vũ khí 152-155.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { COSMETICS } from "../../../shared/src/cosmetics";
import { composeFrame, frameLayers, LOOKS } from "./compose.mjs";
import { MA_MAT_MOI, MA_TOC_MOI } from "./dau-moi.mjs";
import { MA_MAT_MOI_2, MA_TOC_MOI_2 } from "./dau-moi-2.mjs";
import { DRAWN_DIRS, GENDERS, SHEET_ANIMS, writeLo37 } from "./gen-avatar.mjs";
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
import * as LO37 from "./lo-37.mjs";
import { MA_KIEM_LO_9, MA_MAT_LO_9, MA_PHU_KIEN_9, MA_TOC_LO_9 } from "./lo-9.mjs";
import { MA_MAT, matTile } from "./mat.mjs";
import { MA_PHU_KIEN_2, phuKienLayer2 } from "./phu-kien-2.mjs";
import { MA_PHU_KIEN_3 } from "./phu-kien-3.mjs";
import { SIZES, skeleton } from "./rig.mjs";
import { MA_SHOP } from "./shop.mjs";
import { theLo37, writeLo37TuLam } from "./the-lo-37.mjs";
import { MA_TOC, tocLay, tocSau, tocTruoc } from "./toc.mjs";

const { KIEM_LO_37, KIEM_LO_37_MAU, MA_KIEM_LO_37, MA_MAT_LO_37, MA_PHU_KIEN_37, MA_TOC_LO_37, PHU_KIEN_37, PHU_KIEN_37_MAU, TOC_LO_37 } = LO37 as any; // prettier-ignore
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
  expect(MA_TOC_LO_37).toEqual([165, 166, 167, 168]);
  expect(MA_KIEM_LO_37).toEqual(["152", "153", "154", "155"]);
  expect(Object.keys(KIEM_LO_37_MAU)).toEqual(MA_KIEM_LO_37);
  expect(MA_MAT_LO_37).toEqual([163, 164, 165, 166]);
  expect(MA_PHU_KIEN_37).toEqual(["147", "148", "149", "150"]);
  expect(Object.keys(PHU_KIEN_37_MAU)).toEqual(MA_PHU_KIEN_37);
  for (const [o, ds] of [
    ["hair", MA_TOC_LO_37],
    ["weaponSkin", MA_KIEM_LO_37.map(Number)],
    ["face", MA_MAT_LO_37],
    ["accessory", MA_PHU_KIEN_37.map(Number)],
  ] as const)
    for (const c of COSMETICS.filter((k) => k.slot === o)) expect(ds).not.toContain(c.code);
  for (const g of ["nam", "nu"])
    expect(Object.values(TOC_LO_37).filter((d: any) => d.cho === g)).toHaveLength(2);
  const id = [...Object.values(KIEM_LO_37), ...Object.values(PHU_KIEN_37)].map((d: any) => d.id);
  expect(new Set([...id, ...COSMETICS.map((c) => c.id)]).size).toBe(id.length + COSMETICS.length);
});

describe("kiểu tóc 165-168", () => {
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
      for (const m of MA_TOC_LO_37)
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
        for (const m of MA_TOC_LO_37) {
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
    for (const m of MA_TOC_LO_37) {
      const mon = (p: Diem[]) => rong(cua(p, "GOLD", "WHITE", "SUB").filter((q) => q[1] < -S.headR * 0.9)); // prettier-ignore
      const thang = mon(truoc(S, m));
      expect(mon(truoc(S, m, "down_right")), `${m} trước`).toBeGreaterThan(thang * 0.5);
      expect(mon(dau(S, tocLay(S, "up_right", 0, m))), `${m} sau`).toBeGreaterThan(thang * 0.5);
    }
  });

  it.each(CO)("%s: góc chéo: bảo toàn khối khí cầu, đầu gấu, chậu hoa, đầu heo", (_i, S) => {
    const rongC = (p: Diem[]) => Math.max(...hang(p, 0)) - Math.min(...hang(p, 0));
    for (const lay of [
      (m: number, d: boolean) => truoc(S, m, d ? "down_right" : "down"),
      (m: number, d: boolean) => dau(S, tocLay(S, d ? "up_right" : "up", 0, m)),
    ]) {
      const mon = (m: number, d: boolean) => cua(lay(m, d), "GOLD", "WHITE", "SUB");
      for (const m of MA_TOC_LO_37) {
        const [cheo, thang] = [mon(m, true), mon(m, false)];
        expect(rongC(cheo), `${m}: không phình`).toBeLessThanOrEqual(rongC(thang));
        expect(cheo.length, `${m}: đủ khối`).toBeGreaterThan(thang.length * 0.85);
      }
    }
  });
  it.each(CO)("%s: không kiểu nào che mắt của mặt nào", (_i, S) => {
    for (const d of ["down", "right"])
      for (const t of MA_TOC_LO_37) {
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
      // 165: bầu sọc dọc màu phụ xen hai dải trắng, thót dần xuống, hai dây sẫm nối giỏ vàng hẹp
      const kc = lay(165);
      const [socK, trangK, dayK, gioK] = [
        cua(kc, "SUB"),
        cua(kc, "WHITE"),
        cua(kc, "GRIP"),
        cua(kc, "GOLD"),
      ];
      const bau = [...socK, ...trangK];
      const rongB = hang(bau).map((y) => beY(bau, y));
      expect(socK.length, "sọc khí cầu").toBeGreaterThanOrEqual(50);
      expect(trangK.length, "dải trắng").toBeGreaterThanOrEqual(28);
      for (const y of hang(bau).slice(1)) expect(doan(trangK, y), `dải trắng hàng ${y}`).toBe(2);
      expect(Math.max(...rongB), "bầu rộng").toBeGreaterThanOrEqual(13);
      expect(Math.max(...rongB) - rongB.at(-1)!, "bầu thót").toBeGreaterThanOrEqual(6);
      expect(rongB.indexOf(Math.max(...rongB)), "bụng bầu ở trên").toBeLessThan(rongB.length / 2);
      expect(
        dayK.map((q) => q[1]),
        "hai dây treo",
      ).toEqual([day(bau) + 1, day(bau) + 1]);
      expect(gioK.length, "giỏ").toBeGreaterThanOrEqual(15);
      expect(cao(gioK), "giỏ dưới dây").toBe(day(dayK) + 1);
      expect(Math.max(...hang(gioK).map((y) => beY(gioK, y))), "giỏ hẹp").toBeLessThanOrEqual(5);
      expect(beY(bau, cao(bau)), "đỉnh bầu tròn").toBeLessThanOrEqual(beY(bau, cao(bau) + 2) - 6);
      // 166 gấu, 168 heo: nhìn trước có mắt, mõm trắng có mũi; gáy trơn
      const gau = lay(166);
      const [dauG, trangG, denG] = [cua(gau, "SUB"), cua(gau, "WHITE"), cua(gau, "GRIP")];
      const xG = giuaX(dauG);
      expect(dauG.length, "đầu gấu").toBeGreaterThanOrEqual(85);
      expect(doan(dauG, cao(dauG)), "hai tai gấu").toBe(2);
      expect(
        beY(dauG, cao(dauG) + 1) - beY(dauG, cao(dauG) + 5),
        "tai gấu chìa ngoài đầu",
      ).toBeGreaterThanOrEqual(2);
      if (truocMat) {
        const yTai = cao(dauG) + 3;
        for (const b of [-1, 1]) {
          expect(
            trangG.filter((q) => q[1] < yTai && (q[0] - xG) * b > 3).length,
            `lòng tai gấu ${b}`,
          ).toBeGreaterThanOrEqual(2);
          expect(denG.filter((q) => (q[0] - xG) * b > 2).length, `mắt gấu ${b}`).toBe(1);
        }
        const mom = trangG.filter((q) => q[1] > yTai);
        const mui = denG.filter((q) => Math.abs(q[0] - xG) < 2);
        expect(mom.length, "mõm gấu").toBeGreaterThanOrEqual(24);
        expect(
          hang(mui).map((y) => mui.filter((q) => q[1] === y).length),
          "mũi gấu nhọn xuống",
        ).toEqual([3, 1]);
        expect(cao(mui) > cao(mom) && day(mui) < day(mom), "mũi trong mõm").toBe(true);
      } else expect([...trangG, ...denG], "gáy gấu trơn").toEqual([]);
      // 167: bông hoa màu phụ nhuỵ vàng, gân sẫm ngăn cánh, cuống sẫm, chậu trắng thót đáy
      const ch = lay(167);
      const [hoa, nhuy, chau, cuong] = [
        cua(ch, "SUB"),
        cua(ch, "GOLD"),
        cua(ch, "WHITE"),
        cua(ch, "GRIP"),
      ];
      const gan = hoa.filter((q) => q[2] === dai("SUB")[1]);
      expect(hoa.length, "cánh hoa").toBeGreaterThanOrEqual(46);
      expect(nhuy.length, "nhuỵ").toBeGreaterThanOrEqual(11);
      expect(gan.length, "gân cánh").toBeGreaterThanOrEqual(10);
      expect(cao(nhuy) > cao(hoa) && day(nhuy) < day(hoa), "nhuỵ giữa hoa").toBe(true);
      expect(Math.abs(tb(nhuy, 0) - tb(hoa, 0)), "nhuỵ cân giữa").toBeLessThan(0.6);
      expect(cuong.length, "cuống").toBe(2);
      expect(cao(chau), "chậu dưới hoa").toBeGreaterThan(day(hoa));
      expect(chau.length, "chậu").toBeGreaterThanOrEqual(28);
      expect(beY(chau, cao(chau)) - beY(chau, day(chau)), "chậu thót đáy").toBeGreaterThanOrEqual(
        4,
      );
      expect(
        new Set(chau.filter((q) => q[1] > cao(chau)).map((q) => q[2])).size,
        "chậu có khối",
      ).toBeGreaterThanOrEqual(2);
      expect(hang(chau, 0).length, "chậu hẹp hơn hoa").toBeLessThan(hang(hoa, 0).length);
      expect(
        chau.filter((q) => q[2] === dai("WHITE")[0]).length,
        "mặt chậu sáng",
      ).toBeGreaterThanOrEqual(12);
      // 168: tai cụp hai bên, hai mắt rộng hơn hai lỗ mũi, mõm bầu dục trắng nằm ngang
      const heo = lay(168);
      const [dauH, momH, denH] = [cua(heo, "SUB"), cua(heo, "WHITE"), cua(heo, "GRIP")];
      expect(dauH.length, "đầu heo").toBeGreaterThanOrEqual(105);
      expect(doan(dauH, cao(dauH)), "hai tai heo").toBe(2);
      expect(doan(dauH, cao(dauH) + 1), "tai rời trán").toBe(3);
      if (truocMat) {
        const hs = hang(denH).map((y) => denH.filter((q) => q[1] === y));
        expect(
          hs.map((h) => h.length),
          "hai mắt, hai lỗ mũi",
        ).toEqual([2, 2]);
        expect(
          hs.map((h) => beY(h, h[0]![1])),
          "mắt xa hơn lỗ mũi",
        ).toEqual([5, 3]);
        expect(momH.length, "mõm heo").toBeGreaterThanOrEqual(15);
        expect(hang(momH, 0).length - hang(momH).length, "mõm nằm ngang").toBeGreaterThanOrEqual(4);
        for (const q of hs[1]!) for (const i of [-1, 1]) expect(momH.some((p) => p[1] === q[1] && p[0] === q[0] + i), "lỗ mũi trong mõm").toBe(true); // prettier-ignore
      } else expect([...momH, ...denH], "gáy heo trơn").toEqual([]);
    }
  });
});

describe("khuôn mặt 163-166", () => {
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
        for (const m of MA_MAT_LO_37) {
          expect(cua(mat(S, m, d), "EYE").length + cua(mat(S, m, d), "GRIP", "GOLD", "LIP").length, `${m} ${d}`).toBeGreaterThan(0); // prettier-ignore
          expect(cua(mat(S, m, d, 1), "EYE"), `${m} ${d}`).toEqual([]);
          for (const q of [...mat(S, m, d), ...mat(S, m, d, 1)]) expect(ok.has(q[2])).toBe(true);
          expect(
            [...co(m)].filter((k) => !goc.has(k)),
            `mặt ${m} ${d}`,
          ).toEqual([]);
        }
      }
      for (const m of MA_MAT_LO_37) expect(mat(S, m, "up")).toEqual([]);
    },
  );

  it.each(CO)("%s: nét riêng: âm dương / băng quấn / ngọn lửa / trái tim", (_i, S) => {
    const max = (p: Diem[], i: 0 | 1) => Math.max(...p.map((q) => q[i]));
    const min = (p: Diem[], i: 0 | 1) => Math.min(...p.map((q) => q[i]));
    const thuong = mat(S, 1);
    // bốn mặt nạ kín chừa đúng tròng mắt ở mọi hướng
    for (const m of MA_MAT_LO_37)
      for (const d of ["down", "right", "down_right"])
        expect(cua(mat(S, m, d), "EYE"), `${m} ${d}: tròng mắt`).toEqual(cua(mat(S, 1, d), "EYE"));
    const mucM = cua(thuong, "EYE");
    // lưỡi lửa không liếm vào tròng mắt
    for (const [m, van] of [[165, ["GOLD"]]] as const) // prettier-ignore
      for (const d of ["down", "right", "down_right"])
        for (const [x, y] of cua(mat(S, 1, d), "EYE"))
          for (const i of [-1, 1])
            expect(cua(mat(S, m, d), ...van).some((q) => q[0] === x + i && q[1] === y), `${m} ${d} (${x + i},${y})`).toBe(false); // prettier-ignore
    // 163: nét chữ S chia nửa trắng nửa đỏ, đầu đỏ lấn sang trái ở trán, trắng lấn sang phải ở cằm; mỗi nửa một chấm nghịch màu
    const ad = mat(S, 163);
    const [trA, doA] = [cua(ad, "WHITE"), cua(ad, "LIP")];
    expect(trA.length, "nửa trắng").toBeGreaterThanOrEqual(41);
    expect(doA.length, "nửa đỏ").toBeGreaterThanOrEqual(49);
    const coA = new Map(ad.map((q) => [`${q[0]},${q[1]}`, dai("LIP").includes(q[2])]));
    // chấm: đoạn hai điểm nằm ngang, hai đầu là màu kia
    const chamA = (p: Diem[], doKia: boolean) => p.filter((q) => [[-1, 2], [-2, 1]].some(([a, b]) => coA.get(`${q[0] + a!},${q[1]}`) === doKia && coA.get(`${q[0] + b!},${q[1]}`) === doKia) && Math.abs(q[0] + 0.5) < 1.6); // prettier-ignore
    const [chamT, chamD] = [chamA(trA, true), chamA(doA, false)];
    expect(chamT.filter((q) => q[1] < 0).length, "chấm trắng ở nửa đỏ").toBe(2);
    expect(chamD.filter((q) => q[1] > max(mucM, 1)).length, "chấm đỏ ở nửa trắng").toBe(2);
    const bien = (y: number) =>
      min(
        doA.filter((q) => q[1] === y && !chamD.includes(q)),
        0,
      );
    expect(bien(max(mucM, 1) + 2) - bien(-2), "nét lượn chữ S").toBeGreaterThanOrEqual(3);
    // góc chéo và nhìn ngang mặt hẹp: bên trắng vẫn còn đủ, chấm nghịch màu vẫn thấy
    for (const [d, tr, dd] of [
      ["down_right", 52, 37],
      ["right", 69, 19],
    ] as const) {
      // prettier-ignore
      const p = mat(S, 163, d);
      expect(cua(p, "WHITE").length, `nửa trắng ${d}`).toBeGreaterThanOrEqual(tr);
      expect(cua(p, "LIP").length, `nửa đỏ ${d}`).toBeGreaterThanOrEqual(dd);
    }
    // 164: dải vải ba sắc chạy chéo (không ngấn nào thẳng đứng), khe mắt sẫm suốt bề ngang
    const bqn = mat(S, 164);
    const [vai, khe] = [cua(bqn, "WHITE"), cua(bqn, "GRIP")];
    const toi = vai.filter((q) => q[2] === dai("WHITE")[3]);
    expect(new Set(vai.map((q) => q[2])).size, "ba sắc vải").toBe(3);
    expect(toi.length, "ngấn băng").toBeGreaterThanOrEqual(26);
    expect(
      toi.filter((q) => toi.some((p) => p[0] === q[0] && p[1] === q[1] + 1)),
      "ngấn chéo",
    ).toEqual([]);
    expect(khe.length, "khe mắt").toBeGreaterThanOrEqual(16);
    expect(hang(khe), "khe chỉ ngang mắt").toEqual(
      hang(mucM).includes(0) ? hang(mucM) : [0, ...hang(mucM)],
    );
    // 165: nền đỏ, lưỡi lửa vàng cao thấp đối xứng từ cằm lên, lõi trắng nằm trong vàng, trán vằn vàng
    const lua = mat(S, 165);
    const [doL, vangL] = [cua(lua, "LIP"), cua(lua, "GOLD")];
    const day_ = max(mucM, 1);
    const luoi = vangL.filter((q) => q[1] >= day_);
    const loi = cua(lua, "WHITE").filter((q) => q[1] > day_);
    expect(doL.length, "nền đỏ").toBeGreaterThanOrEqual(56);
    expect(luoi.length, "lưỡi lửa").toBeGreaterThanOrEqual(16);
    expect(loi.length, "lõi trắng").toBeGreaterThanOrEqual(2);
    for (const q of loi) expect([...luoi, ...loi].some((p) => p[0] === q[0] && p[1] === q[1] - 1), "lõi dưới ngọn vàng").toBe(true); // prettier-ignore
    for (const q of luoi) expect(luoi.some((p) => p[0] === -1 - q[0] && p[1] === q[1]), `lửa đối xứng (${q[0]},${q[1]})`).toBe(true); // prettier-ignore
    expect(
      new Set(
        hang(luoi, 0).map((x) =>
          min(
            luoi.filter((q) => q[0] === x),
            1,
          ),
        ),
      ).size,
      "lưỡi cao thấp",
    ).toBeGreaterThanOrEqual(2);
    const tran = vangL.filter((q) => q[1] < 0);
    expect(
      hang(tran, 0).every((x) => !hang(tran, 0).includes(x + 1)),
      "vằn trán rời",
    ).toBe(true);
    expect(tran.length, "vằn trán").toBeGreaterThanOrEqual(14);
    // 166: tim đỏ hai thuỳ trên, nhọn dưới, đối xứng, nền trắng bao quanh
    const tim = mat(S, 166);
    const [doT, nenT] = [cua(tim, "LIP"), cua(tim, "WHITE")];
    const yT0 = min(doT, 1);
    expect(doT.length, "tim").toBeGreaterThanOrEqual(42);
    expect(nenT.length, "nền trắng").toBeGreaterThanOrEqual(44);
    expect(doan(doT, yT0), "hai thuỳ").toBe(2);
    expect(doan(doT, yT0 + 1), "thuỳ liền").toBe(1);
    const beT = (y: number) => { const v = doT.filter((q) => q[1] === y); return max(v, 0) - min(v, 0) + 1; }; // prettier-ignore
    expect(beT(0) - beT(max(doT, 1)), "tim nhọn dưới").toBeGreaterThanOrEqual(8);
    expect(beT(max(doT, 1)), "chót tim").toBe(2);
    for (const q of doT) expect(doT.some((p) => p[0] === -1 - q[0] && p[1] === q[1]), `tim cân (${q[0]},${q[1]})`).toBe(true); // prettier-ignore
    expect(hang(nenT).filter((y) => y < yT0).length, "trán trắng").toBeGreaterThanOrEqual(2);
  });
});

describe("phụ kiện 147-150", () => {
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
              const moi = MA_PHU_KIEN_37.map((m: string) => ve(S, m, g, d, a, f)) as Diem[][];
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
              ].map((m) => ve(S, m, g, d, a, f)); // prettier-ignore
              const het = [...cu, ...moi].map((p) => JSON.stringify(p));
              expect(new Set(het).size).toBe(f ? 4 : 144);
              moi.forEach((p, i) => {
                const nhan = `${MA_PHU_KIEN_37[i]} ${g} ${d} ${a} ${f}`;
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

  it.each(CO)("%s: chéo sau: cú con không che bàn tay giơ lên khi bổ", (_i, S) => {
    for (const g of GENDERS)
      for (const m of ["150"]) {
        // mọi khung động tác: cú con ở nguyên bên trái, đổi bên giữa đòn thì che bàn tay đang giơ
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

  it.each(CO)("%s: nét riêng: hồng hạc / gấu trắng / lợn rừng / cú con", (_i, S) => {
    const thap = (p: Diem[]) => Math.max(...p.map((q) => q[1]));
    for (const g of GENDERS)
      for (const d of DRAWN_DIRS) {
        const nhan = `${g} ${d}`;
        const J = skeleton(S, g, d, "idle", 0) as any;
        const nhip = (m: string) => [0, 1, 2, 3, 4, 5].map((f) => ve(S, m, g, d, "walk", f));
        for (const m of MA_PHU_KIEN_37)
          expect(new Set(nhip(m).map((p) => JSON.stringify(p))).size, `${m} ${nhan}: động theo nhịp`).toBeGreaterThan(1); // prettier-ignore
        const cao = (p: Diem[]) => Math.min(...p.map((q) => q[1]));
        const xaNg = (p: Diem[]) => Math.abs(tb(p, 0) - J.hipC.x);
        const daiNhip = (m: string, f: (p: Diem[]) => number) => {
          const v = nhip(m).map(f);
          return Math.max(...v) - Math.min(...v);
        };
        // ba con vật sát đất, đầu quay ra ngoài hoặc theo chiều đi
        for (const m of ["147", "148", "149"])
          expect(thap(ve(S, m, g, d)), `${m} ${nhan}`).toBeGreaterThanOrEqual(S.ground - 2);
        const huong = (truoc_: Diem[], sau_: Diem[], ten: string) => {
          if (d !== "right")
            expect(xaNg(truoc_), `${nhan}: ${ten} quay ra`).toBeGreaterThan(xaNg(sau_));
          else expect(tb(truoc_, 0), `${nhan}: ${ten} theo chiều đi`).toBeGreaterThan(tb(sau_, 0));
        };
        const tren = (p: Diem[], n: number) => p.filter((q) => q[1] < cao(p) + n);
        const duoi = (p: Diem[], n: number) => p.filter((q) => q[1] >= cao(p) + n);
        // 147: cao hơn rộng, cổ mảnh, mỏ và chân màu phụ, khi co khi thả một chân
        const hh = ve(S, "147", g, d);
        const [minhH, phuH] = [cua(hh, "MAIN"), cua(hh, "SUB")];
        const moH = phuH.filter((q) => q[1] < cao(minhH) + 6);
        const chanH = (p: Diem[]) => cua(p, "SUB").filter((q) => q[1] > thap(cua(p, "MAIN")) + 1);
        expect(minhH.length, `${nhan}: mình hồng hạc`).toBeGreaterThanOrEqual(42);
        expect(
          hang(hh).length - hang(hh, 0).length,
          `${nhan}: cao lêu nghêu`,
        ).toBeGreaterThanOrEqual(4);
        expect(moH.length, `${nhan}: mỏ`).toBeGreaterThanOrEqual(2);
        const coH = tren(minhH, 7).filter((q) => q[1] > cao(minhH) + 3);
        expect(
          Math.max(...hang(coH).map((y) => coH.filter((q) => q[1] === y).length)),
          `${nhan}: cổ mảnh`,
        ).toBeLessThanOrEqual(2);
        expect(chanH(hh).length, `${nhan}: chân`).toBeGreaterThanOrEqual(4);
        // hàng cuối là bàn chân chìa ra (hai điểm), không phải ống chân: đặt sát đất thì cỡ 40x52 bị mép ô cắt mất
        for (const p of nhip("147")) expect(cua(p, "SUB").filter((q) => q[1] === thap(cua(p, "SUB"))).length, `${nhan}: bàn chân`).toBeGreaterThanOrEqual(2); // prettier-ignore
        const soChan = nhip("147").map((p) => doan(cua(p, "SUB"), thap(cua(p, "SUB"))));
        expect([...new Set(soChan)].sort(), `${nhan}: co một chân`).toEqual([1, 2]);
        huong(moH, minhH, "mỏ hồng hạc");
        // 148: mình trắng bốn chân, khăn màu phụ ở cổ giữa đầu và mình, đầu phía trước
        const gt = ve(S, "148", g, d);
        const [minhG, khan] = [cua(gt, "MAIN"), cua(gt, "SUB")];
        expect(minhG.length, `${nhan}: mình gấu`).toBeGreaterThanOrEqual(63);
        expect(khan.length, `${nhan}: khăn`).toBeGreaterThanOrEqual(4);
        expect(cum(khan), `${nhan}: khăn liền`).toBe(1);
        expect(hang(khan).length, `${nhan}: khăn quàng dọc cổ`).toBeGreaterThanOrEqual(3);
        const xK = tb(khan, 0);
        for (const b of [-1, 1]) expect(minhG.filter((q) => (q[0] + 0.5 - xK) * b > 1).length, `${nhan}: đầu và mình hai bên khăn`).toBeGreaterThanOrEqual(10); // prettier-ignore
        expect(doan(minhG, thap(minhG)), `${nhan}: hai chân gấu`).toBe(2);
        huong(tren(minhG, 5), duoi(minhG, 6), "đầu gấu");
        // 149: lưng hai sọc màu phụ cách nhau, mõm màu phụ kề nanh trắng, bờm dựng, mình thấp dài
        const lr = ve(S, "149", g, d);
        const [minhL, phuL, nanh] = [cua(lr, "MAIN"), cua(lr, "SUB"), cua(lr, "WHITE")];
        const gan = (q: Diem) =>
          nanh.some((v) => Math.abs(v[0] - q[0]) <= 2 && Math.abs(v[1] - q[1]) <= 2);
        const [momL, socL] = [phuL.filter(gan), phuL.filter((q) => !gan(q))];
        expect(minhL.length, `${nhan}: mình lợn`).toBeGreaterThanOrEqual(46);
        expect(nanh.length, `${nhan}: nanh`).toBe(2);
        expect(momL.length, `${nhan}: mõm lợn`).toBeGreaterThanOrEqual(4);
        expect(socL.length, `${nhan}: sọc lưng`).toBeGreaterThanOrEqual(12);
        expect([cum(socL), hang(socL).length], `${nhan}: hai sọc`).toEqual([2, 2]);
        expect(hang(lr, 0).length - hang(lr).length, `${nhan}: thấp dài`).toBeGreaterThanOrEqual(6);
        huong(momL, socL, "mõm lợn");
        // 150: mặt trắng hai mắt sẫm, mỏ và chân vàng, bụng màu phụ, hai cánh xoè khép cân nhau, bay trên hông
        for (const cu of [ve(S, "150", g, d), ...nhip("150")]) {
          const [minhC, matC, vangC, bung] = [
            cua(cu, "MAIN"),
            cua(cu, "WHITE"),
            cua(cu, "GOLD"),
            cua(cu, "SUB"),
          ];
          expect(minhC.length, `${nhan}: mình cú`).toBeGreaterThanOrEqual(20);
          expect(matC.length, `${nhan}: mặt cú`).toBeGreaterThanOrEqual(16);
          expect(bung.length, `${nhan}: bụng cú`).toBeGreaterThanOrEqual(13);
          const xCu = tb(matC, 0);
          const denCu = cua(cu, "GRIP").filter((q) => [-1, 1].every((i) => matC.some((v) => v[1] === q[1] && v[0] === q[0] + i))); // prettier-ignore
          expect(
            denCu.map((q) => Math.round(q[0] + 0.5 - xCu)).sort((a, b) => a - b),
            `${nhan}: hai mắt cú`,
          ).toEqual([-2, 2]);
          expect(vangC.filter((q) => q[1] < cao(bung)).length, `${nhan}: mỏ`).toBe(2);
          expect(vangC.filter((q) => q[1] > thap(bung)).length, `${nhan}: hai chân`).toBe(2);
          expect(Math.abs(tb(minhC, 0) - xCu), `${nhan}: cú cân hai bên`).toBeLessThan(0.3);
        }
        expect(
          daiNhip("150", (p) => hang(p, 0).length),
          `${nhan}: vỗ cánh`,
        ).toBeGreaterThanOrEqual(4);
        expect(thap(ve(S, "150", g, d)), nhan).toBeLessThan(J.hipC.y);
      }
  });
});

describe("ngoại hình vũ khí 152-155", () => {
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
      ];
      expect(new Set(het.map((m) => JSON.stringify(o(S, m)))).size).toBe(het.length);
      for (const m of MA_KIEM_LO_37) {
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

  it.each(CO)("%s: nét riêng: kim thêu / lưỡi câu / cành trúc / củ cải trắng", (_i, S) => {
    const max = (p: Diem[], i: 0 | 1) => Math.max(...p.map((q) => q[i]));
    const min = (p: Diem[], i: 0 | 1) => Math.min(...p.map((q) => q[i]));
    const rong = (p: Diem[]) => max(p, 1) - min(p, 1) + 1;
    const beX = (p: Diem[], x: number) => rong(p.filter((q) => q[0] === x));
    const o0 = (m: string) => o(S, m).filter((q) => q[0] > 0);
    // 152: thân kim thẳng, mảnh, lõi sáng; lỗ kim phía tay có chỉ màu phụ xỏ qua rồi lượn dọc một bên thân
    const km = o0("152");
    const [kimK, chi] = [cua(km, "MAIN"), cua(km, "SUB")];
    expect(kimK.length, "thân kim").toBeGreaterThanOrEqual(35);
    const xo = chi.filter((q) => q[1] === 0 || q[1] === -1);
    const quaLo = Math.max(...xo.map((q) => q[0]));
    expect(xo.length, "chỉ xỏ lỗ").toBeGreaterThanOrEqual(4);
    expect(max(kimK, 0) - quaLo, "lỗ phía tay").toBeGreaterThanOrEqual(8);
    const thanK = kimK.filter((q) => q[0] > quaLo + 3);
    const cotK = hang(thanK, 0);
    expect(cotK.length, "thân dài").toBeGreaterThanOrEqual(5);
    for (const x of cotK) expect(beX(thanK, x), `thân mảnh ở cột ${x}`).toBeLessThanOrEqual(3);
    expect(beX(kimK, quaLo), "đầu lỗ to hơn thân").toBeGreaterThanOrEqual(4);
    expect(
      thanK.filter((q) => q[2] === dai("MAIN")[0]).length,
      "lõi thép sáng",
    ).toBeGreaterThanOrEqual(3);
    expect(beX(kimK, max(kimK, 0)), "mũi kim").toBeLessThanOrEqual(2);
    const buong = chi.filter((q) => q[1] > 1);
    expect(hang(buong, 0).length, "chỉ chạy dọc thân").toBeGreaterThanOrEqual(8);
    expect(rong(buong), "chỉ không cong thành móc").toBeLessThanOrEqual(3);
    expect(hang(buong).length, "chỉ lượn").toBeGreaterThanOrEqual(3);
    expect(min(chi, 1), "chỉ một bên").toBeGreaterThanOrEqual(-1);
    // 153: khoen màu phụ phía tay, thân thẳng mảnh, đầu cong ngược về một bên, ngạnh chĩa về tay
    const lc = o0("153");
    const [thep, khoen] = [cua(lc, "MAIN"), cua(lc, "SUB")];
    expect(thep.length, "móc câu").toBeGreaterThanOrEqual(50);
    expect(khoen.length, "khoen câu").toBeGreaterThanOrEqual(8);
    expect(max(khoen, 0), "khoen phía tay").toBeLessThan(min(thep, 0));
    expect(min(thep, 1), "cong một bên").toBeGreaterThanOrEqual(-1);
    expect(max(thep, 1), "móc sâu").toBeGreaterThanOrEqual(7);
    const nganh = thep.filter((q) => q[1] >= 4);
    const giuaM = max(thep, 0) - 4;
    expect(doan(thep, giuaM, 0), "lòng móc hở").toBe(2);
    expect(max(thep, 0) - min(nganh, 0), "mũi quay về tay").toBeGreaterThanOrEqual(8);
    const beN = hang(nganh, 0).map((x) => beX(nganh, x));
    expect(Math.max(...beN.slice(1, 4)) - beN[0]!, "ngạnh nhọn về tay").toBeGreaterThanOrEqual(2);
    expect(
      thep.filter((q) => q[1] === 4 && q[0] < max(thep, 0) - 3).length,
      "mấu ngạnh",
    ).toBeGreaterThanOrEqual(2);
    // 154: thân mảnh có đốt sẫm, ba lá màu phụ so le hai bên và một lá chót
    const tc = o0("154");
    const [thanT, la] = [cua(tc, "MAIN"), cua(tc, "SUB")];
    expect(thanT.length, "thân trúc").toBeGreaterThanOrEqual(20);
    expect(rong(thanT), "thân mảnh").toBeLessThanOrEqual(2);
    expect(
      hang(
        thanT.filter((q) => q[2] === dai("MAIN")[2]),
        0,
      ).length,
      "đốt trúc",
    ).toBeGreaterThanOrEqual(2);
    const [laT, laD] = [la.filter((q) => q[1] < -1), la.filter((q) => q[1] > 0)];
    expect([doan(la, -4), doan(la, 3)], "hai lá một bên, một lá bên kia").toEqual([2, 1]);
    for (const [ten, p] of [
      ["trên", laT],
      ["dưới", laD],
    ] as const)
      expect(
        Math.max(...p.map((q) => Math.abs(q[1] + 0.5))),
        `lá ${ten} chìa`,
      ).toBeGreaterThanOrEqual(5.5);
    expect(min(laT, 0) < min(laD, 0) && min(laD, 0) < max(laT, 0), "lá so le").toBe(true);
    expect(la.length, "lá trúc").toBeGreaterThanOrEqual(44);
    expect(max(la, 0), "lá chót ở cuối").toBeGreaterThan(max(thanT, 0));
    expect(
      la.filter((q) => (q[1] === 0 || q[1] === -1) && q[0] > max(thanT, 0)).length,
      "lá chót",
    ).toBeGreaterThanOrEqual(2);
    // 155: chùm lá màu phụ xoè ba nhánh phía tay, củ mập trắng thuôn về cuối, có ngấn
    const cc = o0("155");
    const [cu, laC] = [cua(cc, "MAIN"), cua(cc, "SUB")];
    expect(cu.length, "củ cải").toBeGreaterThanOrEqual(40);
    expect(max(laC, 0), "lá phía tay").toBeLessThan(min(cu, 0));
    expect(cum(laC), "ba nhánh lá").toBe(3);
    expect(laC.length, "lá cải").toBeGreaterThanOrEqual(30);
    expect(rong(laC) - rong(cu), "lá xoè hơn củ").toBeGreaterThanOrEqual(4);
    expect(rong(cu), "củ mập").toBeGreaterThanOrEqual(6);
    expect(beX(cu, max(cu, 0)), "củ thuôn").toBeLessThanOrEqual(2);
    const ngan = cu.filter((q) => (q[1] === 0 || q[1] === -1) && q[2] === dai("MAIN")[2]);
    expect(hang(ngan, 0).length, "ngấn củ").toBeGreaterThanOrEqual(2);
    expect(cum(ngan), "ngấn rời").toBe(hang(ngan, 0).length);
  });
});

it("tờ lớp và thẻ đã commit đúng bằng đầu ra của mã; gói game chưa có tệp nào của lô", () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "lo-37-"));
  try {
    writeLo37(path.join(dir, "lop"));
    for (const S of SZ) {
      const [a, b] = [path.join(dir, "lop", S.id), repo(`docs/art/ngoai-hinh/lo-37/${S.id}`)];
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
    writeLo37TuLam(dir);
    const doc = (d: string) => JSON.parse(fs.readFileSync(path.join(d, "manifest.json"), "utf-8"));
    const [moi, cu] = [doc(dir), doc(repo("docs/art/tu-lam"))];
    const the = theLo37() as any[];
    expect(the.map((t) => t.ma)).toEqual([
      ...MA_TOC_LO_37.map((m: number) => `TOC-${m}`),
      ...MA_MAT_LO_37.map((m: number) => `MAT-${m}`),
      ...MA_PHU_KIEN_37.map((m) => `PK-${m}`),
      ...MA_KIEM_LO_37.map((m: string) => `VK-${m.padStart(2, "0")}`),
    ]);
    for (const t of the) {
      expect(cu.ma[t.ma]).toEqual(moi.ma[t.ma]);
      expect(t.chu_thich.length, t.ma).toBeLessThanOrEqual(200);
      expect(t.chu_thich).not.toContain("undefined");
      expect(
        fs
          .readFileSync(repo(`docs/art/tu-lam/${t.ma}/T.png`))
          .equals(fs.readFileSync(path.join(dir, t.ma, "T.png"))),
        `${t.ma} lệch: chạy node client/scripts/avatar/the-lo-37.mjs`,
      ).toBe(true);
    }
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
}, 60000);
