// Lô ngoại hình ba mươi tám (QUYET_DINH_M3 mục 100.4, #2830): kiểu tóc 169-172, mặt 167-170, phụ kiện 151-154, ngoại hình vũ khí 156-159.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { COSMETICS } from "../../../shared/src/cosmetics";
import { composeFrame, frameLayers, LOOKS } from "./compose.mjs";
import { MA_MAT_MOI, MA_TOC_MOI } from "./dau-moi.mjs";
import { MA_MAT_MOI_2, MA_TOC_MOI_2 } from "./dau-moi-2.mjs";
import { DRAWN_DIRS, GENDERS, SHEET_ANIMS, writeLo38 } from "./gen-avatar.mjs";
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
import * as LO38 from "./lo-38.mjs";
import { MA_KIEM_LO_9, MA_MAT_LO_9, MA_PHU_KIEN_9, MA_TOC_LO_9 } from "./lo-9.mjs";
import { MA_MAT, matTile } from "./mat.mjs";
import { MA_PHU_KIEN_2, phuKienLayer2 } from "./phu-kien-2.mjs";
import { MA_PHU_KIEN_3 } from "./phu-kien-3.mjs";
import { SIZES, skeleton } from "./rig.mjs";
import { MA_SHOP } from "./shop.mjs";
import { theLo38, writeLo38TuLam } from "./the-lo-38.mjs";
import { MA_TOC, tocLay, tocSau, tocTruoc } from "./toc.mjs";

const { KIEM_LO_38, KIEM_LO_38_MAU, MA_KIEM_LO_38, MA_MAT_LO_38, MA_PHU_KIEN_38, MA_TOC_LO_38, PHU_KIEN_38, PHU_KIEN_38_MAU, TOC_LO_38 } = LO38 as any; // prettier-ignore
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
  expect(MA_TOC_LO_38).toEqual([169, 170, 171, 172]);
  expect(MA_KIEM_LO_38).toEqual(["156", "157", "158", "159"]);
  expect(Object.keys(KIEM_LO_38_MAU)).toEqual(MA_KIEM_LO_38);
  expect(MA_MAT_LO_38).toEqual([167, 168, 169, 170]);
  expect(MA_PHU_KIEN_38).toEqual(["151", "152", "153", "154"]);
  expect(Object.keys(PHU_KIEN_38_MAU)).toEqual(MA_PHU_KIEN_38);
  for (const [o, ds] of [
    ["hair", MA_TOC_LO_38],
    ["weaponSkin", MA_KIEM_LO_38.map(Number)],
    ["face", MA_MAT_LO_38],
    ["accessory", MA_PHU_KIEN_38.map(Number)],
  ] as const)
    for (const c of COSMETICS.filter((k) => k.slot === o)) expect(ds).not.toContain(c.code);
  for (const g of ["nam", "nu"])
    expect(Object.values(TOC_LO_38).filter((d: any) => d.cho === g)).toHaveLength(2);
  const id = [...Object.values(KIEM_LO_38), ...Object.values(PHU_KIEN_38)].map((d: any) => d.id);
  expect(new Set([...id, ...COSMETICS.map((c) => c.id)]).size).toBe(id.length + COSMETICS.length);
});

describe("kiểu tóc 169-172", () => {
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
      for (const m of MA_TOC_LO_38)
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
        for (const m of MA_TOC_LO_38) {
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
    for (const m of MA_TOC_LO_38) {
      const mon = (p: Diem[]) => rong(cua(p, "GOLD", "WHITE", "SUB").filter((q) => q[1] < -S.headR * 0.9)); // prettier-ignore
      const thang = mon(truoc(S, m));
      expect(mon(truoc(S, m, "down_right")), `${m} trước`).toBeGreaterThan(thang * 0.5);
      expect(mon(dau(S, tocLay(S, "up_right", 0, m))), `${m} sau`).toBeGreaterThan(thang * 0.5);
    }
  });

  it.each(CO)("%s: góc chéo: bảo toàn khối ly trà sữa, đầu khỉ, con sứa, hộp sọ", (_i, S) => {
    const rongC = (p: Diem[]) => Math.max(...hang(p, 0)) - Math.min(...hang(p, 0));
    for (const lay of [
      (m: number, d: boolean) => truoc(S, m, d ? "down_right" : "down"),
      (m: number, d: boolean) => dau(S, tocLay(S, d ? "up_right" : "up", 0, m)),
    ]) {
      const mon = (m: number, d: boolean) => cua(lay(m, d), "GOLD", "WHITE", "SUB");
      for (const m of MA_TOC_LO_38) {
        const [cheo, thang] = [mon(m, true), mon(m, false)];
        expect(rongC(cheo), `${m}: không phình`).toBeLessThanOrEqual(rongC(thang));
        expect(cheo.length, `${m}: đủ khối`).toBeGreaterThan(thang.length * 0.85);
      }
    }
  });
  it.each(CO)("%s: không kiểu nào che mắt của mặt nào", (_i, S) => {
    for (const d of ["down", "right"])
      for (const t of MA_TOC_LO_38) {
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
      // 169: nắp vòm trắng có vành màu phụ, ống hút màu phụ ló trên nắp, trà vàng thót đáy, trân châu sẫm rời nhau ở nửa dưới
      const ly = lay(169);
      const [phuL, napL, traL, chauL] = [
        cua(ly, "SUB"),
        cua(ly, "WHITE"),
        cua(ly, "GOLD"),
        cua(ly, "GRIP"),
      ];
      expect(napL.length, "nắp trắng").toBeGreaterThanOrEqual(14);
      expect(traL.length, "trà").toBeGreaterThanOrEqual(47);
      expect(
        phuL.filter((q) => q[1] < cao(napL)).length,
        "ống hút ló trên nắp",
      ).toBeGreaterThanOrEqual(7);
      expect(beY(phuL, day(napL) + 1), "vành nắp").toBeGreaterThanOrEqual(12);
      expect(cao(traL), "trà dưới vành nắp").toBeGreaterThan(day(napL));
      expect(beY(traL, cao(traL)) - beY(traL, day(traL)), "ly thót đáy").toBeGreaterThanOrEqual(4);
      const beLy = hang(traL).map((y) => beY(traL, y));
      expect(beLy, "thành ly thẳng, hẹp dần").toEqual([...beLy].sort((p, q) => q - p));
      expect(chauL.length, "trân châu").toBeGreaterThanOrEqual(7);
      expect(cao(chauL), "trân châu lắng đáy").toBeGreaterThan(cao(traL) + 1);
      for (const q of chauL) expect(chauL.some((p) => p !== q && Math.abs(p[0] - q[0]) + Math.abs(p[1] - q[1]) === 1), "hạt rời nhau").toBe(false); // prettier-ignore
      // 170: hai tai tròn chìa hẳn ra hai bên, nhìn trước lòng tai và mặt trắng có mắt, mũi, miệng; gáy trơn
      const khi = lay(170);
      const [dauK, trangK, denK] = [cua(khi, "SUB"), cua(khi, "WHITE"), cua(khi, "GRIP")];
      const xK = giuaX(khi.filter((q) => q[1] < -S.headR));
      expect(dauK.length, "đầu khỉ").toBeGreaterThanOrEqual(truocMat ? 60 : 107);
      const caK = [...dauK, ...trangK];
      expect(beY(caK, cao(caK) + 3) - beY(caK, cao(caK)), "tai khỉ chìa").toBeGreaterThanOrEqual(
        12,
      );
      if (truocMat) {
        const hs = hang(denK).map((y) => denK.filter((q) => q[1] === y));
        expect(
          hs.map((h) => h.length),
          "hai mắt, mũi, miệng rộng",
        ).toEqual([2, 1, 5]);
        expect(beY(hs[0]!, hs[0]![0]![1]), "mắt khỉ cách nhau").toBe(5);
        for (const b of [-1, 1]) expect(trangK.filter((q) => (q[0] - xK) * b > 5).length, `lòng tai khỉ ${b}`).toBeGreaterThanOrEqual(4); // prettier-ignore
        expect(
          trangK.filter((q) => Math.abs(q[0] - xK) < 5).length,
          "mặt khỉ trắng",
        ).toBeGreaterThanOrEqual(31);
      } else expect([...trangK, ...denK], "gáy khỉ trơn").toEqual([]);
      // 171: chuông sứa màu phụ có đốm sáng, vành sậm ở mép, tua trắng xen màu rủ dưới vành
      const sua = lay(171);
      const [chuong, tua] = [cua(sua, "SUB"), cua(sua, "WHITE")];
      const vanhS = hang(chuong).filter(
        (y) => chuong.filter((q) => q[1] === y && q[2] === dai("SUB")[1]).length > 9,
      );
      expect(vanhS.length, "vành sứa").toBe(1);
      expect(chuong.length, "chuông sứa").toBeGreaterThanOrEqual(92);
      expect(tua.filter((q) => q[1] < vanhS[0]!).length, "đốm sáng").toBeGreaterThanOrEqual(6);
      const tuaD = tua.filter((q) => q[1] > vanhS[0]!);
      expect(tuaD.length, "tua trắng").toBeGreaterThanOrEqual(22);
      expect(doan(tuaD, vanhS[0]! + 1), "tua xen màu").toBe(2);
      expect(hang(tuaD).length, "tua rủ dài").toBeGreaterThanOrEqual(4);
      expect(beY(sua, vanhS[0]!) - beY(chuong, cao(chuong)), "chuông tròn").toBeGreaterThanOrEqual(
        8,
      );
      // 172: hộp sọ trắng, nhìn trước hai hốc mắt sẫm, hốc mũi, răng thưa; dải màu phụ buộc dưới; gáy trắng trơn
      const so = lay(172);
      const [xuong, hoc, daiS] = [cua(so, "WHITE"), cua(so, "GRIP"), cua(so, "SUB")];
      expect(xuong.length, "hộp sọ").toBeGreaterThanOrEqual(truocMat ? 92 : 114);
      expect(cao(daiS), "dải buộc dưới sọ").toBeGreaterThan(day(xuong));
      expect(beY(daiS, cao(daiS)), "dải buộc").toBeGreaterThanOrEqual(13);
      if (truocMat) {
        const mat_ = hoc.filter((q) => q[1] <= cao(hoc) + 2);
        expect(doan(mat_, cao(hoc)), "hai hốc mắt").toBe(2);
        expect(mat_.length, "hốc mắt to").toBeGreaterThanOrEqual(18);
        expect(doan(hoc, day(hoc)), "kẽ răng").toBeGreaterThanOrEqual(4);
        expect(hoc.length - mat_.length, "mũi và răng").toBeGreaterThanOrEqual(4);
      } else {
        expect(hoc, "gáy sọ trơn").toEqual([]);
        // đường khớp sọ sắc tối chạy dọc giữa gáy, hai bên vẫn trắng
        const giua = xuong.filter(
          (q) => q[2] === dai("WHITE")[2] && Math.abs(q[0] - tb(xuong, 0)) < 2.6,
        );
        expect(hang(giua, 1).length, "đường khớp sọ").toBeGreaterThanOrEqual(7);
        expect(giua.length, "đường khớp mảnh").toBeLessThanOrEqual(hang(giua, 1).length + 2);
      }
    }
  });
});

describe("khuôn mặt 167-170", () => {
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
        for (const m of MA_MAT_LO_38) {
          expect(cua(mat(S, m, d), "EYE").length + cua(mat(S, m, d), "GRIP", "GOLD", "LIP").length, `${m} ${d}`).toBeGreaterThan(0); // prettier-ignore
          expect(cua(mat(S, m, d, 1), "EYE"), `${m} ${d}`).toEqual([]);
          for (const q of [...mat(S, m, d), ...mat(S, m, d, 1)]) expect(ok.has(q[2])).toBe(true);
          expect(
            [...co(m)].filter((k) => !goc.has(k)),
            `mặt ${m} ${d}`,
          ).toEqual([]);
        }
      }
      for (const m of MA_MAT_LO_38) expect(mat(S, m, "up")).toEqual([]);
    },
  );

  it.each(CO)("%s: nét riêng: chong chóng / thợ rèn / khỉ / cầu vồng", (_i, S) => {
    const max = (p: Diem[], i: 0 | 1) => Math.max(...p.map((q) => q[i]));
    const min = (p: Diem[], i: 0 | 1) => Math.min(...p.map((q) => q[i]));
    const thuong = mat(S, 1);
    // bốn mặt nạ kín chừa đúng tròng mắt ở mọi hướng
    for (const m of MA_MAT_LO_38)
      for (const d of ["down", "right", "down_right"])
        expect(cua(mat(S, m, d), "EYE"), `${m} ${d}: tròng mắt`).toEqual(cua(mat(S, 1, d), "EYE"));
    const mucM = cua(thuong, "EYE");
    const day_ = max(mucM, 1);
    const doiXung = (p: Diem[], ten: string) => {
      for (const q of p) expect(p.some((v) => v[0] === -1 - q[0] && v[1] === q[1]), `${ten} cân (${q[0]},${q[1]})`).toBe(true); // prettier-ignore
    };
    // 167: bốn cánh đỏ trắng xen kẽ quanh trục vàng: xoay nửa vòng quanh trục thì trùng, soi gương thì không
    const cc = mat(S, 167);
    const [doC, trC, trucC] = [cua(cc, "LIP"), cua(cc, "WHITE"), cua(cc, "GOLD")];
    expect(doC.length, "cánh đỏ").toBeGreaterThanOrEqual(48);
    expect(trC.length, "cánh trắng").toBeGreaterThanOrEqual(40);
    expect(trucC.length, "trục vàng").toBeGreaterThanOrEqual(2);
    expect(trucC.length, "trục nhỏ").toBeLessThanOrEqual(4);
    const yO = (min(trucC, 1) + max(trucC, 1)) / 2;
    const nuaC = (p: Diem[], fx: number, fy: number) => { const g = p.filter((q) => Math.hypot(q[0] + 0.5, q[1] - yO) < 4 && q[1] !== yO); return g.filter((q) => p.some((v) => v[0] === (fx ? -1 - q[0] : q[0]) && v[1] === (fy ? 2 * yO - q[1] : q[1]))).length / g.length; }; // prettier-ignore
    expect(nuaC(doC, 1, 1), "xoay nửa vòng trùng").toBeGreaterThanOrEqual(0.8);
    expect(nuaC(doC, 1, 0), "soi gương lệch").toBeLessThan(0.6);
    // 168: ô kính vàng ngang mắt, viền sẫm ngay trên và dưới, trán và cằm thép, hai lỗ thở cân hai bên
    const re_ = mat(S, 168);
    const [sat, kinh, sam] = [cua(re_, "STEEL"), cua(re_, "GOLD"), cua(re_, "GRIP")];
    expect(kinh.length, "ô kính").toBeGreaterThanOrEqual(12);
    expect([min(kinh, 1), max(kinh, 1)], "ô kính ngang mắt").toEqual([0, day_]);
    expect(sat.filter((q) => q[1] < 0).length, "trán thép").toBeGreaterThanOrEqual(34);
    expect(sat.filter((q) => q[1] > day_).length, "cằm thép").toBeGreaterThanOrEqual(16);
    const tho = sam.filter((q) => q[1] > day_ + 1);
    expect([tho.length, cum(tho)], "hai lỗ thở").toEqual([2, 2]);
    for (const y of [-1, day_ + 1]) expect(sam.filter((q) => q[1] === y).length, `viền kính hàng ${y}`).toBeGreaterThanOrEqual(10); // prettier-ignore
    doiXung(tho, "lỗ thở");
    doiXung(kinh, "ô kính");
    // 169: hai quầng mắt rời nhau ở trên, mõm hẹp hơn quầng mắt, lông sẫm bao quanh, miệng cười cong
    const kh = mat(S, 169);
    const [long, da_] = [cua(kh, "GRIP"), cua(kh, "GOLD")];
    const mieng = long.filter((q) => q[2] === dai("GRIP")[3]);
    expect(long.length - mieng.length, "lông").toBeGreaterThanOrEqual(50);
    expect(da_.length, "mặt khỉ").toBeGreaterThanOrEqual(32);
    expect(doan(da_, min(da_, 1)), "hai quầng mắt").toBe(2);
    const beG = (y: number) => { const v = da_.filter((q) => q[1] === y); return max(v, 0) - min(v, 0) + 1; }; // prettier-ignore
    expect(beG(0) - beG(max(da_, 1)), "mõm hẹp hơn quầng mắt").toBeGreaterThanOrEqual(6);
    expect(hang(mieng).length, "miệng hai hàng").toBe(2);
    expect(
      mieng.filter((q) => q[1] === max(mieng, 1)).every((q) => Math.abs(q[0] + 0.5) < 2),
      "miệng cong lên",
    ).toBe(true);
    expect(mieng.length, "miệng").toBeGreaterThanOrEqual(6);
    doiXung(da_, "mặt khỉ");
    // 170: bốn sắc xếp dải ngang nối tiếp từ trán xuống, dải cong xuống hai bên má
    const cv = mat(S, 170);
    const DAI = ["LIP", "GOLD", "STEEL", "WHITE"];
    const cot = cv.filter((q) => q[0] === 0 && DAI.some((k) => dai(k).includes(q[2]))).sort((a, b) => a[1] - b[1]); // prettier-ignore
    const ten = cot.map((q) => DAI.findIndex((k) => dai(k).includes(q[2])));
    const chuoi = ten.filter((k, i) => k !== ten[i - 1]);
    expect(chuoi.length, "đủ bốn dải").toBeGreaterThanOrEqual(5);
    for (const [i, k] of chuoi.entries())
      if (i) expect(k, `dải thứ ${i}`).toBe((chuoi[i - 1]! + 1) % 4);
    const vangV = cua(cv, "GOLD");
    const dinhV = (x: number) =>
      min(
        vangV.filter((q) => q[0] === x),
        1,
      );
    expect(dinhV(-4) - dinhV(0), "dải cong vồng").toBeGreaterThanOrEqual(1);
    for (const [i, k] of DAI.entries())
      expect(cua(cv, k).length, `dải ${k}`).toBeGreaterThanOrEqual(i % 2 ? 20 : 16);
    doiXung(vangV, "cầu vồng");
  });
});

describe("phụ kiện 151-154", () => {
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
              const moi = MA_PHU_KIEN_38.map((m: string) => ve(S, m, g, d, a, f)) as Diem[][];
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
              ].map((m) => ve(S, m, g, d, a, f)); // prettier-ignore
              const het = [...cu, ...moi].map((p) => JSON.stringify(p));
              expect(new Set(het).size).toBe(f ? 4 : 148);
              moi.forEach((p, i) => {
                const nhan = `${MA_PHU_KIEN_38[i]} ${g} ${d} ${a} ${f}`;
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

  it.each(CO)("%s: chéo sau: chim ruồi không che bàn tay giơ lên khi bổ", (_i, S) => {
    for (const g of GENDERS)
      for (const m of ["154"]) {
        // mọi khung động tác: chim ruồi ở nguyên bên trái, đổi bên giữa đòn thì che bàn tay đang giơ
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

  it.each(CO)("%s: nét riêng: sư tử con / hải ly / tắc kè hoa / chim ruồi", (_i, S) => {
    const thap = (p: Diem[]) => Math.max(...p.map((q) => q[1]));
    for (const g of GENDERS)
      for (const d of DRAWN_DIRS) {
        const nhan = `${g} ${d}`;
        const J = skeleton(S, g, d, "idle", 0) as any;
        const nhip = (m: string) => [0, 1, 2, 3, 4, 5].map((f) => ve(S, m, g, d, "walk", f));
        for (const m of MA_PHU_KIEN_38)
          expect(new Set(nhip(m).map((p) => JSON.stringify(p))).size, `${m} ${nhan}: động theo nhịp`).toBeGreaterThan(1); // prettier-ignore
        const cao = (p: Diem[]) => Math.min(...p.map((q) => q[1]));
        const xaNg = (p: Diem[]) => Math.abs(tb(p, 0) - J.hipC.x);
        const daiNhip = (m: string, f: (p: Diem[]) => number) => {
          const v = nhip(m).map(f);
          return Math.max(...v) - Math.min(...v);
        };
        // ba con vật sát đất, đầu quay ra ngoài hoặc theo chiều đi
        for (const m of ["151", "152", "153"])
          expect(thap(ve(S, m, g, d)), `${m} ${nhan}`).toBeGreaterThanOrEqual(S.ground - 2);
        const huong = (truoc_: Diem[], sau_: Diem[], ten: string) => {
          if (d !== "right")
            expect(xaNg(truoc_), `${nhan}: ${ten} quay ra`).toBeGreaterThan(xaNg(sau_));
          else expect(tb(truoc_, 0), `${nhan}: ${ten} theo chiều đi`).toBeGreaterThan(tb(sau_, 0));
        };
        const tren = (p: Diem[], n: number) => p.filter((q) => q[1] < cao(p) + n);
        const duoi = (p: Diem[], n: number) => p.filter((q) => q[1] >= cao(p) + n);
        // 151: bờm màu phụ bao quanh mặt, mặt có hai mắt và mũi, chóp đuôi màu phụ ở phía sau
        const st = ve(S, "151", g, d);
        const [minhS, phuS] = [cua(st, "MAIN"), cua(st, "SUB")];
        const xM = tb(
          phuS.filter((q) => q[1] === cao(phuS)),
          0,
        );
        const bom = phuS.filter((q) => Math.abs(q[0] + 0.5 - xM) < 6);
        const chop = phuS.filter((q) => !bom.includes(q));
        expect(bom.length, `${nhan}: bờm`).toBeGreaterThanOrEqual(31);
        expect(chop.length, `${nhan}: chóp đuôi`).toBeGreaterThanOrEqual(1);
        expect(minhS.length, `${nhan}: mình sư tử`).toBeGreaterThanOrEqual(35);
        const trongBom = (q: Diem) => [-1, 1].every((i) => bom.some((v) => v[1] === q[1] && (v[0] - q[0]) * i > 0)); // prettier-ignore
        expect(minhS.filter(trongBom).length, `${nhan}: mặt trong bờm`).toBeGreaterThanOrEqual(15);
        expect(cua(st, "GRIP").filter((q) => trongBom(q) && [-1, 1].every((i) => minhS.some((v) => v[1] === q[1] && v[0] === q[0] + i))).length, `${nhan}: mắt mũi`).toBeGreaterThanOrEqual(3); // prettier-ignore
        huong(bom, chop, "đầu sư tử");
        // 152: đuôi dẹt màu phụ có vân ở phía sau, răng cửa trắng ở phía trước, đầu cao hơn lưng
        const hl = ve(S, "152", g, d);
        const [minhHl, duoiHl, rang] = [cua(hl, "MAIN"), cua(hl, "SUB"), cua(hl, "WHITE")];
        expect(minhHl.length, `${nhan}: mình hải ly`).toBeGreaterThanOrEqual(47);
        expect(duoiHl.length, `${nhan}: đuôi dẹt`).toBeGreaterThanOrEqual(9);
        expect(new Set(duoiHl.map((q) => q[2])).size, `${nhan}: vân đuôi`).toBe(2);
        expect(rang.length, `${nhan}: răng cửa`).toBe(2);
        expect(cum(duoiHl), `${nhan}: đuôi liền`).toBe(1);
        huong(rang, duoiHl, "răng hải ly");
        huong(tren(minhHl, 3), duoi(minhHl, 4), "đầu hải ly");
        // 153: đuôi cuộn thành vòng hở có lõi, vằn màu phụ trên lưng, mắt lồi trắng phía trước
        const tk = ve(S, "153", g, d);
        const [minhT, vanT, matT] = [cua(tk, "MAIN"), cua(tk, "SUB"), cua(tk, "WHITE")];
        expect(minhT.length, `${nhan}: mình tắc kè`).toBeGreaterThanOrEqual(48);
        expect(vanT.length, `${nhan}: vằn`).toBeGreaterThanOrEqual(5);
        expect(matT.length, `${nhan}: mắt lồi`).toBeGreaterThanOrEqual(3);
        huong(matT, vanT, "mắt tắc kè");
        const sauT = minhT.filter(
          (q) => (q[0] - tb(vanT, 0)) * Math.sign(tb(matT, 0) - tb(vanT, 0)) < -2,
        );
        expect(
          Math.max(...hang(sauT, 0).map((x) => doan(sauT, x, 0))),
          `${nhan}: đuôi cuộn`,
        ).toBeGreaterThanOrEqual(3);
        // 154: mỏ vàng dài phía trước, họng màu phụ, cánh trắng lúc trên lúc dưới mình, bay trên hông
        for (const cr of [ve(S, "154", g, d), ...nhip("154")]) {
          const [minhR, canh, hong, mo] = [
            cua(cr, "MAIN"),
            cua(cr, "WHITE"),
            cua(cr, "SUB"),
            cua(cr, "GOLD"),
          ];
          expect(minhR.length, `${nhan}: mình chim`).toBeGreaterThanOrEqual(9);
          expect(canh.length, `${nhan}: cánh`).toBeGreaterThanOrEqual(7);
          expect(hong.length, `${nhan}: họng`).toBeGreaterThanOrEqual(d === "right" ? 3 : 3);
          expect(mo.length, `${nhan}: mỏ`).toBe(2);
          expect(
            (tb(mo, 0) - tb(minhR, 0)) * (d === "right" ? -1 : 1),
            `${nhan}: mỏ phía ngoài`,
          ).toBeGreaterThanOrEqual(4.0);
        }
        expect(
          daiNhip("154", (p) => tb(cua(p, "WHITE"), 1) - tb(cua(p, "MAIN"), 1)),
          `${nhan}: vỗ cánh`,
        ).toBeGreaterThanOrEqual(3.7);
        // mỏ quay ra ngoài và không bị đầu hay tóc che trên ảnh GHÉP
        for (const h of [d, "down_right", "up_right"])
          for (const f of [0, 3]) {
            const L = { ...(LOOKS as any)[g], toc: 12, kiem: null };
            const [co, khong] = [{ phuKien: "154" }, {}].map((p) => composeFrame(S, { ...L, ...p }, h, "walk", f)) as [any, any]; // prettier-ignore
            const lop = ve(S, "154", g, h, "walk", f);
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
        expect(thap(ve(S, "154", g, d)), nhan).toBeLessThan(J.hipC.y);
      }
  });
});

describe("ngoại hình vũ khí 156-159", () => {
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
      ];
      expect(new Set(het.map((m) => JSON.stringify(o(S, m)))).size).toBe(het.length);
      for (const m of MA_KIEM_LO_38) {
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

  it.each(CO)("%s: nét riêng: đôi đũa / hành lá / ấn ngọc / súp lơ", (_i, S) => {
    const max = (p: Diem[], i: 0 | 1) => Math.max(...p.map((q) => q[i]));
    const min = (p: Diem[], i: 0 | 1) => Math.min(...p.map((q) => q[i]));
    const rong = (p: Diem[]) => max(p, 1) - min(p, 1) + 1;
    const beX = (p: Diem[], x: number) => rong(p.filter((q) => q[0] === x));
    const o0 = (m: string) => o(S, m).filter((q) => q[0] > 0);
    const canV = (p: Diem[], ten: string) => {
      for (const q of p) expect(p.some((v) => v[0] === q[0] && v[1] === -1 - q[1]), `${ten} cân (${q[0]},${q[1]})`).toBe(true); // prettier-ignore
    };
    // 156: hai que rời nhau gần song song, đầu cầm màu phụ, thân màu chính
    const dua = o0("156");
    const [queD, camD] = [cua(dua, "MAIN"), cua(dua, "SUB")];
    expect(queD.length, "thân đũa").toBeGreaterThanOrEqual(48);
    expect(camD.length, "đầu cầm").toBeGreaterThanOrEqual(28);
    expect(max(camD, 0), "đầu cầm phía tay").toBeLessThan(min(queD, 0));
    expect(cum(queD), "hai que rời").toBe(2);
    for (const x of hang(queD, 0)) expect(doan(queD, x, 0), `hai que ở cột ${x}`).toBe(2);
    expect(rong(queD), "que gần nhau").toBeLessThanOrEqual(9);
    canV(queD, "đũa");
    canV(camD, "đầu cầm");
    expect(doan(camD, min(camD, 0), 0), "hai que nối liền ở tay").toBe(1);
    expect(
      hang(camD, 0).filter((x) => doan(camD, x, 0) === 2).length,
      "đầu cầm tách hai que",
    ).toBeGreaterThanOrEqual(2);
    // 157: gốc trắng phía tay phình hơn thân, lá màu phụ tách ba nhánh rồi hai chót dài
    const hanh = o0("157");
    const [gocH, laH] = [cua(hanh, "MAIN"), cua(hanh, "SUB")];
    expect(gocH.length, "gốc hành").toBeGreaterThanOrEqual(22);
    expect(laH.length, "lá hành").toBeGreaterThanOrEqual(50);
    expect(max(gocH, 0), "lá sau gốc").toBeLessThan(min(laH, 0));
    expect(
      Math.max(...hang(gocH, 0).map((x) => beX(gocH, x))) - beX(gocH, max(gocH, 0)),
      "gốc phình",
    ).toBeGreaterThanOrEqual(2);
    expect(rong(laH) - rong(gocH), "lá xoè").toBeGreaterThanOrEqual(4);
    expect(doan(laH, max(laH, 0), 0), "hai chót lá").toBe(2);
    expect(beX(laH, max(laH, 0)) - beX(laH, min(laH, 0)), "lá loe dần").toBeGreaterThanOrEqual(6);
    // 158: núm vàng tròn hẹp phía tay, khối ngọc vuông có khối sáng tối, mặt ấn màu phụ bằng bề ngang khối
    const an = o0("158");
    const [ngocA, matA, num] = [cua(an, "MAIN"), cua(an, "SUB"), cua(an, "GOLD")];
    expect(ngocA.length, "khối ngọc").toBeGreaterThanOrEqual(40);
    expect(num.length, "núm vàng").toBeGreaterThanOrEqual(22);
    expect(max(num, 0) < min(ngocA, 0) && max(ngocA, 0) < min(matA, 0), "núm, ngọc, mặt ấn").toBe(
      true,
    );
    expect(rong(ngocA) - rong(num), "núm hẹp hơn khối").toBeGreaterThanOrEqual(2);
    expect(rong(matA), "mặt ấn phẳng").toBe(rong(ngocA));
    expect(
      hang(matA, 0)
        .map((x) => beX(matA, x))
        .at(-1),
      "mặt ấn vuông",
    ).toBeGreaterThanOrEqual(8);
    expect(matA.length, "mặt ấn").toBeGreaterThanOrEqual(24);
    expect(new Set(ngocA.map((q) => q[2])).size, "ngọc có khối").toBeGreaterThanOrEqual(3);
    // 159: cuống nhạt mảnh phía tay, tán màu phụ rộng hơn hẳn cuống, bo tròn, nhiều múi sáng
    const sl = o0("159");
    const [cuong, tan] = [cua(sl, "MAIN"), cua(sl, "SUB")];
    expect(cuong.length, "cuống").toBeGreaterThanOrEqual(18);
    expect(tan.length, "tán bông").toBeGreaterThanOrEqual(66);
    expect(max(cuong, 0), "tán ở cuối").toBeLessThan(max(tan, 0) - 4);
    expect(rong(tan) - rong(cuong), "tán rộng hơn cuống").toBeGreaterThanOrEqual(8);
    expect(rong(tan) - beX(tan, max(tan, 0)), "tán bo tròn").toBeGreaterThanOrEqual(8);
    expect(cum(tan.filter((q) => q[2] === dai("SUB")[0])), "múi bông").toBeGreaterThanOrEqual(5);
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
        for (const m of MA_KIEM_LO_38)
          if (
            mang(
              composeFrame(S, { ...LOOKS.nam, kiem: m, kiemMau: KIEM_LO_38_MAU[m] }, d, a, f, P),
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
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "lo-38-"));
  try {
    writeLo38(path.join(dir, "lop"));
    for (const S of SZ) {
      const [a, b] = [path.join(dir, "lop", S.id), repo(`docs/art/ngoai-hinh/lo-38/${S.id}`)];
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
    writeLo38TuLam(dir);
    const doc = (d: string) => JSON.parse(fs.readFileSync(path.join(d, "manifest.json"), "utf-8"));
    const [moi, cu] = [doc(dir), doc(repo("docs/art/tu-lam"))];
    const the = theLo38() as any[];
    expect(the.map((t) => t.ma)).toEqual([
      ...MA_TOC_LO_38.map((m: number) => `TOC-${m}`),
      ...MA_MAT_LO_38.map((m: number) => `MAT-${m}`),
      ...MA_PHU_KIEN_38.map((m) => `PK-${m}`),
      ...MA_KIEM_LO_38.map((m: string) => `VK-${m.padStart(2, "0")}`),
    ]);
    for (const t of the) {
      expect(cu.ma[t.ma]).toEqual(moi.ma[t.ma]);
      expect(t.chu_thich.length, t.ma).toBeLessThanOrEqual(200);
      expect(t.chu_thich).not.toContain("undefined");
      expect(
        fs
          .readFileSync(repo(`docs/art/tu-lam/${t.ma}/T.png`))
          .equals(fs.readFileSync(path.join(dir, t.ma, "T.png"))),
        `${t.ma} lệch: chạy node client/scripts/avatar/the-lo-38.mjs`,
      ).toBe(true);
    }
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
}, 60000);
