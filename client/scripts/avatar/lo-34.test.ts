// Lô ngoại hình ba mươi tư (QUYET_DINH_M3 mục 100.4, #2830): kiểu tóc 153-156, mặt 151-154, phụ kiện 135-138, ngoại hình vũ khí 140-143.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { COSMETICS } from "../../../shared/src/cosmetics";
import { composeFrame, frameLayers, LOOKS } from "./compose.mjs";
import { MA_MAT_MOI, MA_TOC_MOI } from "./dau-moi.mjs";
import { MA_MAT_MOI_2, MA_TOC_MOI_2 } from "./dau-moi-2.mjs";
import { DRAWN_DIRS, GENDERS, SHEET_ANIMS, writeLo34 } from "./gen-avatar.mjs";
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
import * as LO34 from "./lo-34.mjs";
import { MA_KIEM_LO_9, MA_MAT_LO_9, MA_PHU_KIEN_9, MA_TOC_LO_9 } from "./lo-9.mjs";
import { MA_MAT, matTile } from "./mat.mjs";
import { MA_PHU_KIEN_2, phuKienLayer2 } from "./phu-kien-2.mjs";
import { MA_PHU_KIEN_3 } from "./phu-kien-3.mjs";
import { SIZES, skeleton } from "./rig.mjs";
import { MA_SHOP } from "./shop.mjs";
import { theLo34, writeLo34TuLam } from "./the-lo-34.mjs";
import { MA_TOC, tocLay, tocSau, tocTruoc } from "./toc.mjs";

const { KIEM_LO_34, KIEM_LO_34_MAU, MA_KIEM_LO_34, MA_MAT_LO_34, MA_PHU_KIEN_34, MA_TOC_LO_34, PHU_KIEN_34, PHU_KIEN_34_MAU, TOC_LO_34 } = LO34 as any; // prettier-ignore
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
  expect(MA_TOC_LO_34).toEqual([153, 154, 155, 156]);
  expect(MA_KIEM_LO_34).toEqual(["140", "141", "142", "143"]);
  expect(Object.keys(KIEM_LO_34_MAU)).toEqual(MA_KIEM_LO_34);
  expect(MA_MAT_LO_34).toEqual([151, 152, 153, 154]);
  expect(MA_PHU_KIEN_34).toEqual(["135", "136", "137", "138"]);
  expect(Object.keys(PHU_KIEN_34_MAU)).toEqual(MA_PHU_KIEN_34);
  for (const [o, ds] of [
    ["hair", MA_TOC_LO_34],
    ["weaponSkin", MA_KIEM_LO_34.map(Number)],
    ["face", MA_MAT_LO_34],
    ["accessory", MA_PHU_KIEN_34.map(Number)],
  ] as const)
    for (const c of COSMETICS.filter((k) => k.slot === o)) expect(ds).not.toContain(c.code);
  for (const g of ["nam", "nu"])
    expect(Object.values(TOC_LO_34).filter((d: any) => d.cho === g)).toHaveLength(2);
  const id = [...Object.values(KIEM_LO_34), ...Object.values(PHU_KIEN_34)].map((d: any) => d.id);
  expect(new Set([...id, ...COSMETICS.map((c) => c.id)]).size).toBe(id.length + COSMETICS.length);
});

describe("kiểu tóc 153-156", () => {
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
      for (const m of MA_TOC_LO_34)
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
        for (const m of MA_TOC_LO_34) {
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
    for (const m of MA_TOC_LO_34) {
      const mon = (p: Diem[]) => rong(cua(p, "GOLD", "WHITE", "SUB").filter((q) => q[1] < -S.headR * 0.9)); // prettier-ignore
      const thang = mon(truoc(S, m));
      expect(mon(truoc(S, m, "down_right")), `${m} trước`).toBeGreaterThan(thang * 0.5);
      expect(mon(dau(S, tocLay(S, "up_right", 0, m))), `${m} sau`).toBeGreaterThan(thang * 0.5);
    }
  });

  it.each(CO)("%s: góc chéo: bảo toàn khối đào tiên, đầu rồng, đèn lồng, đầu hổ", (_i, S) => {
    const rongC = (p: Diem[]) => Math.max(...hang(p, 0)) - Math.min(...hang(p, 0));
    for (const lay of [
      (m: number, d: boolean) => truoc(S, m, d ? "down_right" : "down"),
      (m: number, d: boolean) => dau(S, tocLay(S, d ? "up_right" : "up", 0, m)),
    ]) {
      const mon = (m: number, d: boolean) => cua(lay(m, d), "GOLD", "WHITE", "SUB");
      for (const m of MA_TOC_LO_34) {
        const [cheo, thang] = [mon(m, true), mon(m, false)];
        expect(rongC(cheo), `${m}: không phình`).toBeLessThanOrEqual(rongC(thang));
        expect(cheo.length, `${m}: đủ khối`).toBeGreaterThan(thang.length * 0.75);
      }
      // rồng còn sừng, đèn còn nan
      expect(cua(lay(154, true), "GOLD").length, "sừng và râu").toBeGreaterThanOrEqual(25);
      expect(rongC(cua(lay(155, true), "SUB")), "đèn không bẹp").toBeGreaterThanOrEqual(10);
      expect(cua(lay(155, true), "GOLD").length, "nan và đai").toBeGreaterThanOrEqual(32);
    }
  });
  it.each(CO)("%s: không kiểu nào che mắt của mặt nào", (_i, S) => {
    for (const d of ["down", "right"])
      for (const t of MA_TOC_LO_34) {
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
      // 153: quả màu phụ chót nhọn, giữa phình, lá vàng hai bên đáy; nhìn trước có rãnh sẫm và vệt sáng
      const dt = lay(153);
      const [qua, laD] = [cua(dt, "SUB"), cua(dt, "GOLD")];
      expect(qua.length, "quả").toBeGreaterThanOrEqual(75);
      expect(beY(qua, cao(qua) + 1), "chót nhọn").toBeLessThanOrEqual(3);
      expect(beY(qua, Math.round((cao(qua) + day(qua)) / 2)), "giữa phình").toBeGreaterThanOrEqual(
        11,
      );
      for (const h of [-1, 1]) expect(laD.filter((q) => (q[0] + 0.5 - tb(qua, 0)) * h > 2).length, `lá ${h}`).toBeGreaterThanOrEqual(5); // prettier-ignore
      expect(tb(laD, 1), "lá dưới quả").toBeGreaterThan(tb(qua, 1) + 2);
      const ranh = qua.filter((q) => q[2] === dai("SUB")[1] && Math.abs(q[0] + 0.5 - tb(qua, 0)) < 1.2).length; // prettier-ignore
      expect(cua(dt, "WHITE").length, "vệt sáng").toBe(truocMat ? 4 : 0);
      if (truocMat) expect(ranh, "rãnh giữa").toBeGreaterThanOrEqual(9);
      // 154: hai sừng vàng cao nhất ở hai bên, tai ngang; nhìn trước hai mắt trắng tròng sẫm, răng trắng; sau lưng hàng vây vàng
      const rg = lay(154);
      const [dauR, vangR, trangR, denR] = [
        cua(rg, "SUB"),
        cua(rg, "GOLD"),
        cua(rg, "WHITE"),
        cua(rg, "GRIP"),
      ];
      expect(dauR.length, "đầu rồng").toBeGreaterThanOrEqual(44);
      const sung = vangR.filter((q) => q[1] < cao(dauR));
      for (const h of [-1, 1]) expect(sung.filter((q) => (q[0] + 0.5 - tb(dauR, 0)) * h > 3).length, `sừng ${h}`).toBeGreaterThanOrEqual(5); // prettier-ignore
      expect(beY(rg, cao(rg)), "sừng xoè").toBeGreaterThanOrEqual(13);
      if (truocMat) {
        expect(trangR.length, "mắt và răng").toBeGreaterThanOrEqual(9);
        expect(denR.length, "tròng và mũi").toBe(4);
        const trong = denR.filter((q) => q[1] === cao(denR));
        expect(trong.length, "hai tròng").toBe(2);
        for (const t of trong) expect(trangR.some((q) => q[1] === t[1] && Math.abs(q[0] - t[0]) === 1), "tròng trong mắt").toBe(true); // prettier-ignore
        expect(doan(trangR, day(trangR)), "răng rời").toBe(3);
      } else {
        expect([...trangR, ...denR], "gáy không có mặt").toEqual([]);
        const vay = vangR.filter(
          (q) => q[1] >= cao(dauR) + 2 && Math.abs(q[0] + 0.5 - tb(dauR, 0)) < 2,
        );
        expect(new Set(vay.map((q) => q[1])).size, "vây gáy").toBeGreaterThanOrEqual(5);
      }
      // 155: thân đèn màu phụ phình giữa, hai nan vàng, đai vàng trên và dưới, móc treo mảnh trên cùng
      const dl = lay(155);
      const [giay, vangL] = [cua(dl, "SUB"), cua(dl, "GOLD")];
      expect(giay.length, "giấy đèn").toBeGreaterThanOrEqual(50);
      expect(vangL.length, "khung đèn").toBeGreaterThanOrEqual(32);
      const yD = Math.round((cao(giay) + day(giay)) / 2);
      expect(beY(giay, yD), "đèn phình").toBeGreaterThan(beY(giay, cao(giay)));
      expect(doan(vangL, yD), "hai nan").toBe(2);
      expect(
        vangL.filter((q) => q[1] < cao(giay)).length,
        "đai trên và móc",
      ).toBeGreaterThanOrEqual(9);
      // đai hẹp hơn hẳn thân để không giống vương miện (M góp ý ở #3265), dưới đai ba sợi tua dài hai hàng
      expect(beY(vangL, day(giay) + 1), "đai dưới").toBe(5);
      for (const i of [2, 3]) expect(doan(vangL, day(giay) + i), `tua ${i}`).toBe(3);
      expect(tb(giay, 0), "đèn giữa đầu").toBeCloseTo(tb(vangL, 0), 0);
      // 156: đầu vàng, hai tai rời ở đỉnh, vằn sẫm; nhìn trước mõm trắng và lòng tai màu phụ; sau lưng sống vằn dọc
      const ho = lay(156);
      const [vangH, vanH, momH, taiH] = [
        cua(ho, "GOLD"),
        cua(ho, "GRIP"),
        cua(ho, "WHITE"),
        cua(ho, "SUB"),
      ];
      expect(vangH.length, "đầu hổ").toBeGreaterThanOrEqual(59);
      expect(vanH.length, "vằn").toBeGreaterThanOrEqual(19);
      expect(
        beY(ho, cao(ho)) - ho.filter((q) => q[1] === cao(ho)).length,
        "tai rời",
      ).toBeGreaterThanOrEqual(7);
      if (truocMat) {
        expect(momH.length, "mõm").toBeGreaterThanOrEqual(20);
        expect(momH.filter((q) => q[1] > tb(vangH, 1)).length, "mõm ở dưới").toBeGreaterThanOrEqual(
          20,
        );
        for (const h of [-1, 1]) {
          expect(taiH.some((q) => q[1] < cao(ho) + 4 && (q[0] + 0.5 - tb(vangH, 0)) * h > 3), `lòng tai ${h}`).toBe(true); // prettier-ignore
          expect(momH.some((q) => q[1] < tb(vangH, 1) + 2 && (q[0] + 0.5 - tb(vangH, 0)) * h > 3), `mắt ${h}`).toBe(true); // prettier-ignore
        }
      } else {
        expect([...momH, ...taiH], "gáy không có mặt").toEqual([]);
        const song = vanH.filter((q) => Math.abs(q[0] + 0.5 - tb(vangH, 0)) < 1.1);
        expect(new Set(song.map((q) => q[1])).size, "sống vằn").toBeGreaterThanOrEqual(9);
      }
    }
  });
});

describe("khuôn mặt 151-154", () => {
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
        for (const m of MA_MAT_LO_34) {
          expect(cua(mat(S, m, d), "EYE").length + cua(mat(S, m, d), "GRIP", "GOLD", "LIP").length, `${m} ${d}`).toBeGreaterThan(0); // prettier-ignore
          expect(cua(mat(S, m, d, 1), "EYE"), `${m} ${d}`).toEqual([]);
          for (const q of [...mat(S, m, d), ...mat(S, m, d, 1)]) expect(ok.has(q[2])).toBe(true);
          expect(
            [...co(m)].filter((k) => !goc.has(k)),
            `mặt ${m} ${d}`,
          ).toEqual([]);
        }
      }
      for (const m of MA_MAT_LO_34) expect(mat(S, m, "up")).toEqual([]);
    },
  );

  it.each(CO)("%s: nét riêng: cá chép / gấu trúc đỏ / mặt trời / báo đốm", (_i, S) => {
    const max = (p: Diem[], i: 0 | 1) => Math.max(...p.map((q) => q[i]));
    const min = (p: Diem[], i: 0 | 1) => Math.min(...p.map((q) => q[i]));
    const thuong = mat(S, 1);
    const moiY = min(cua(thuong, "LIP"), 1);
    // bốn mặt nạ kín chừa đúng tròng mắt ở mọi hướng
    for (const m of MA_MAT_LO_34)
      for (const d of ["down", "right", "down_right"])
        expect(cua(mat(S, m, d), "EYE"), `${m} ${d}: tròng mắt`).toEqual(cua(mat(S, 1, d), "EYE"));
    const giua = (p: Diem[]) => p.filter((q) => q[0] === 0 || q[0] === -1);
    const mucM = cua(thuong, "EYE");
    // ngay cạnh mắt là một sắc phẳng của mặt nạ, hoa văn không dính tròng mắt
    for (const [m, van] of [[151, ["LIP", "GRIP"]], [152, ["LIP", "GRIP"]], [153, ["LIP"]], [154, ["GRIP"]]] as const) // prettier-ignore
      for (const [x, y] of mucM)
        for (const i of [-1, 1])
          expect(cua(mat(S, m), ...van).some((q) => q[0] === x + i && q[1] === y), `${m} (${x + i},${y})`).toBe(false); // prettier-ignore
    // 151: nền trắng, mảng đỏ trên trán và mảng đỏ ở MỘT bên má, chấm mực
    const cl = mat(S, 151);
    const [doC, trangC] = [cua(cl, "LIP"), cua(cl, "WHITE")];
    expect(trangC.length, "vảy trắng").toBeGreaterThanOrEqual(51);
    expect(doC.filter((q) => q[1] < min(mucM, 1)).length, "mảng trán").toBeGreaterThanOrEqual(26);
    const ma_ = (h: number) =>
      doC.filter((q) => q[1] > max(mucM, 1) && (q[0] + 0.5) * h > 1).length;
    expect(ma_(1), "mảng má").toBeGreaterThanOrEqual(9);
    expect(ma_(-1), "má kia trắng").toBe(0);
    expect(cua(cl, "GRIP").length, "chấm mực").toBeGreaterThanOrEqual(1);
    // 152: nền đỏ, quầng trắng quanh mắt, mõm trắng, mũi sẫm hai điểm, vệt sẫm hai bên mõm
    const gt = mat(S, 152);
    const [doG, trangG, denG] = [cua(gt, "LIP"), cua(gt, "WHITE"), cua(gt, "GRIP")];
    expect(doG.length, "nền đỏ").toBeGreaterThanOrEqual(48);
    expect(trangG.length, "quầng và mõm").toBeGreaterThanOrEqual(36);
    expect(giua(denG).length, "mũi").toBe(2);
    for (const h of [-1, 1]) expect(denG.filter((q) => (q[0] + 0.5) * h > 1).length, `vệt ${h}`).toBeGreaterThanOrEqual(2); // prettier-ignore
    expect(giua(trangG).filter((q) => q[1] >= moiY).length, "mõm trắng").toBeGreaterThanOrEqual(4);
    expect(giua(doG).filter((q) => q[1] < moiY - 2).length, "sống mũi đỏ").toBeGreaterThanOrEqual(
      12,
    );
    // 153: đĩa vàng giữa mặt, tia đỏ quanh mép: đi một vòng mép gặp nhiều tia rời
    const td = mat(S, 153);
    const [doT, vangT] = [cua(td, "LIP"), cua(td, "GOLD")];
    expect(vangT.length, "đĩa vàng").toBeGreaterThanOrEqual(56);
    expect(doT.length, "tia").toBeGreaterThanOrEqual(32);
    expect(cum(doT), "tia rời").toBeGreaterThanOrEqual(8);
    expect(giua(doT).filter((q) => q[1] >= 0 && q[1] < moiY).length, "giữa mặt không có tia").toBe(
      0,
    );
    // 154: nền vàng đốm sẫm rời nhau, mõm trắng, mũi sẫm
    const bao = mat(S, 154);
    const [nenB, trangB, denB] = [cua(bao, "GOLD"), cua(bao, "WHITE"), cua(bao, "GRIP")];
    expect(nenB.length, "nền báo").toBeGreaterThanOrEqual(67);
    expect(giua(trangB).length, "mõm báo").toBeGreaterThanOrEqual(4);
    const muiB = giua(denB).filter((q) => q[1] === moiY - 1);
    expect(muiB.length, "mũi báo").toBe(2);
    const dom = denB.filter((q) => !muiB.includes(q));
    expect(dom.length, "đốm").toBeGreaterThanOrEqual(9);
    expect(cum(dom), "đốm rời").toBe(dom.length);
  });
});

describe("phụ kiện 135-138", () => {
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
              const moi = MA_PHU_KIEN_34.map((m: string) => ve(S, m, g, d, a, f)) as Diem[][];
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
              ].map((m) => ve(S, m, g, d, a, f)); // prettier-ignore
              const het = [...cu, ...moi].map((p) => JSON.stringify(p));
              expect(new Set(het).size).toBe(f ? 4 : 132);
              moi.forEach((p, i) => {
                const nhan = `${MA_PHU_KIEN_34[i]} ${g} ${d} ${a} ${f}`;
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

  it.each(CO)("%s: chéo sau: phượng con không che bàn tay giơ lên khi bổ", (_i, S) => {
    for (const g of GENDERS)
      for (const m of ["138"]) {
        // mọi khung động tác: phượng con ở nguyên bên trái, đổi bên giữa đòn thì che bàn tay đang giơ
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

  it.each(CO)("%s: nét riêng: tê giác con / kỳ lân con / đà điểu con / phượng con", (_i, S) => {
    const thap = (p: Diem[]) => Math.max(...p.map((q) => q[1]));
    for (const g of GENDERS)
      for (const d of DRAWN_DIRS) {
        const nhan = `${g} ${d}`;
        const J = skeleton(S, g, d, "idle", 0) as any;
        const nhip = (m: string) => [0, 1, 2, 3, 4, 5].map((f) => ve(S, m, g, d, "walk", f));
        for (const m of MA_PHU_KIEN_34)
          expect(new Set(nhip(m).map((p) => JSON.stringify(p))).size, `${m} ${nhan}: động theo nhịp`).toBeGreaterThan(1); // prettier-ignore
        const cao = (p: Diem[]) => Math.min(...p.map((q) => q[1]));
        const xaNg = (p: Diem[]) => Math.abs(tb(p, 0) - J.hipC.x);
        const daiNhip = (m: string, f: (p: Diem[]) => number) => {
          const v = nhip(m).map(f);
          return Math.max(...v) - Math.min(...v);
        };
        // ba con vật sát đất, đầu quay ra ngoài hoặc theo chiều đi
        for (const m of ["135", "136", "137"])
          expect(thap(ve(S, m, g, d)), `${m} ${nhan}`).toBeGreaterThanOrEqual(S.ground - 2);
        const huong = (truoc_: Diem[], sau_: Diem[], ten: string) => {
          if (d !== "right")
            expect(xaNg(truoc_), `${nhan}: ${ten} quay ra`).toBeGreaterThan(xaNg(sau_));
          else expect(tb(truoc_, 0), `${nhan}: ${ten} theo chiều đi`).toBeGreaterThan(tb(sau_, 0));
        };
        // 135: mình xám dài hơn cao, sừng trắng chĩa lên ở mõm
        const tg = ve(S, "135", g, d);
        const [minhT, sungT] = [cua(tg, "MAIN"), cua(tg, "WHITE")];
        expect(minhT.length, `${nhan}: mình tê giác`).toBeGreaterThanOrEqual(60);
        expect(hang(tg, 0).length, `${nhan}: thân dài`).toBeGreaterThan(hang(tg).length + 1);
        expect(sungT.length, `${nhan}: sừng`).toBeGreaterThanOrEqual(4);
        expect(cao(sungT), `${nhan}: sừng chĩa lên`).toBeLessThan(tb(minhT, 1) - 1);
        expect(cua(tg, "SUB").length, `${nhan}: tai`).toBeGreaterThanOrEqual(1);
        huong(sungT, minhT, "sừng tê giác");
        // 136: hai sừng vàng trên cùng, bờm và đuôi màu phụ phía sau đầu, vảy sẫm, móng vàng
        const kl = ve(S, "136", g, d);
        const [minhK, bomK, vangK] = [cua(kl, "MAIN"), cua(kl, "SUB"), cua(kl, "GOLD")];
        expect(minhK.length, `${nhan}: mình kỳ lân`).toBeGreaterThanOrEqual(40);
        expect(bomK.length, `${nhan}: bờm và đuôi`).toBeGreaterThanOrEqual(21);
        expect(
          vangK.filter((q) => q[1] < cao(minhK)).length,
          `${nhan}: sừng`,
        ).toBeGreaterThanOrEqual(6);
        expect(
          vangK.filter((q) => q[1] > tb(minhK, 1) + 3).length,
          `${nhan}: móng`,
        ).toBeGreaterThanOrEqual(4);
        expect(
          minhK.filter((q) => q[2] === dai("MAIN")[2]).length,
          `${nhan}: vảy`,
        ).toBeGreaterThanOrEqual(5);
        huong(cua(kl, "WHITE"), bomK, "mõm kỳ lân");
        // 137: cổ màu phụ dài cao hơn mình, mỏ vàng, đuôi trắng phía sau, hai chân mảnh
        const dd = ve(S, "137", g, d);
        const [minhD, hongD, duoiD, moD] = [
          cua(dd, "MAIN"),
          cua(dd, "SUB"),
          cua(dd, "WHITE"),
          cua(dd, "GOLD"),
        ];
        expect(minhD.length, `${nhan}: mình đà điểu`).toBeGreaterThanOrEqual(20);
        expect(cao(minhD) - cao(hongD), `${nhan}: cổ dài`).toBeGreaterThanOrEqual(7);
        expect(duoiD.length, `${nhan}: đuôi`).toBeGreaterThanOrEqual(7);
        expect(moD.length, `${nhan}: mỏ`).toBe(3);
        expect(thap(hongD), `${nhan}: chân`).toBeGreaterThan(thap(minhD) + 1);
        huong(moD, duoiD, "mỏ đà điểu");
        // 138: mình đỏ, cánh màu phụ vỗ lên rồi xuống, đuôi vàng phía sau, bay trên hông
        const ph = ve(S, "138", g, d);
        expect(cua(ph, "MAIN").length, `${nhan}: mình phượng`).toBeGreaterThanOrEqual(23);
        expect(cua(ph, "SUB").length, `${nhan}: cánh`).toBeGreaterThanOrEqual(13);
        expect(cua(ph, "GOLD").length, `${nhan}: mào, mỏ, đuôi`).toBeGreaterThanOrEqual(15);
        expect(daiNhip("138", (p) => tb(cua(p, "SUB"), 1) - tb(cua(p, "MAIN"), 1)), `${nhan}: vỗ cánh`).toBeGreaterThanOrEqual(4); // prettier-ignore
        expect(thap(ph), nhan).toBeLessThan(J.hipC.y);
      }
  });
});

describe("ngoại hình vũ khí 140-143", () => {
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
      ];
      expect(new Set(het.map((m) => JSON.stringify(o(S, m)))).size).toBe(het.length);
      for (const m of MA_KIEM_LO_34) {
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

  it.each(CO)("%s: nét riêng: kiếm gỗ đào / búp măng / nỏ / rìu đá", (_i, S) => {
    const max = (p: Diem[], i: 0 | 1) => Math.max(...p.map((q) => q[i]));
    const min = (p: Diem[], i: 0 | 1) => Math.min(...p.map((q) => q[i]));
    const rong = (p: Diem[]) => max(p, 1) - min(p, 1) + 1;
    const beX = (p: Diem[], x: number) => rong(p.filter((q) => q[0] === x));
    const o0 = (m: string) => o(S, m).filter((q) => q[0] > 0);
    // 140: chắn ngang ở tay, lưỡi gỗ thuôn, lá bùa vàng rộng hơn lưỡi có nét đỏ giữa
    const kg = o0("140");
    const [go, bua, chu_] = [cua(kg, "MAIN"), cua(kg, "GOLD"), cua(kg, "SUB")];
    expect(go.length, "lưỡi gỗ").toBeGreaterThanOrEqual(38);
    const chan = Math.max(
      ...hang(go, 0)
        .filter((x) => x < min(bua, 0) - 1)
        .map((x) => beX(go, x)),
    );
    expect(chan, "chắn tay").toBeGreaterThanOrEqual(8);
    expect(bua.length, "lá bùa").toBeGreaterThanOrEqual(16);
    expect(rong(bua), "bùa rộng").toBeGreaterThan(beX(go, max(bua, 0) + 2));
    expect(chu_.length, "chữ đỏ").toBeGreaterThanOrEqual(2);
    expect(max(chu_, 1) - min(chu_, 1), "chữ giữa bùa").toBeLessThanOrEqual(1);
    expect(max(go, 0), "bùa giữa lưỡi").toBeGreaterThan(max(bua, 0) + 2);
    expect(beX(kg, max(kg, 0)), "mũi nhọn").toBeLessThan(beX(kg, max(kg, 0) - 2));
    // 141: cuống mảnh, thân phình gần tay rồi thuôn, bẹ xanh xen thân nâu, chót xanh
    const mg = o0("141");
    const [thanM, xanhM] = [cua(mg, "MAIN"), cua(mg, "SUB")];
    expect(thanM.length, "thân măng").toBeGreaterThanOrEqual(38);
    expect(xanhM.length, "bẹ và cuống").toBeGreaterThanOrEqual(28);
    expect(rong(thanM), "măng phình").toBeGreaterThanOrEqual(8);
    expect(beX(mg, max(mg, 0)), "chót nhọn").toBeLessThanOrEqual(3);
    expect(max(xanhM, 0), "chót xanh").toBeGreaterThan(max(thanM, 0));
    const be = xanhM.filter(
      (q) => q[2] === dai("SUB")[0] && q[0] > min(thanM, 0) && q[0] < max(thanM, 0),
    );
    expect(be.length, "bẹ").toBeGreaterThanOrEqual(6);
    const rongNhat = hang(mg, 0).sort((p, q) => beX(mg, q) - beX(mg, p))[0]!;
    expect(rongNhat, "phình phía tay").toBeLessThan((min(mg, 0) + max(mg, 0)) / 2 + 1);
    // 142: báng gỗ, cánh nỏ rộng cong về phía tay, dây trắng căng sau cánh, mũi tên ló trước cánh
    const no = o0("142");
    const [bang, canhN, trangN] = [cua(no, "MAIN"), cua(no, "SUB"), cua(no, "WHITE")];
    expect(bang.length, "báng").toBeGreaterThanOrEqual(6);
    expect(rong(canhN), "cánh rộng").toBeGreaterThanOrEqual(12);
    const mepN = canhN.filter((q) => Math.abs(q[1] + 0.5) > 4);
    const giuaN = canhN.filter((q) => Math.abs(q[1] + 0.5) < 2);
    expect(tb(giuaN, 0) - tb(mepN, 0), "cánh cong về tay").toBeGreaterThan(1.5);
    const dayN = trangN.filter((q) => q[0] < min(giuaN, 0));
    expect(rong(dayN), "dây căng").toBeGreaterThanOrEqual(10);
    expect(max(trangN, 0), "mũi tên ló ra").toBeGreaterThan(max(canhN, 0) + 2);
    // 143: cán mảnh, phiến đá lệch hẳn một bên, dây quấn ở chỗ nối
    const rd = o0("143");
    const [canR, da, dayR] = [cua(rd, "MAIN"), cua(rd, "WHITE"), cua(rd, "SUB")];
    expect(canR.length, "cán rìu").toBeGreaterThanOrEqual(13);
    expect(da.length, "phiến đá").toBeGreaterThanOrEqual(33);
    expect(dayR.length, "dây quấn").toBeGreaterThanOrEqual(20);
    expect(max(da, 1) + min(da, 1) + 1, "đá lệch một bên").toBeGreaterThanOrEqual(3);
    expect(new Set(dayR.map((q) => q[2])).size, "dây đan hai sắc").toBeGreaterThanOrEqual(3);
    expect(max(canR, 0), "cán ló qua đầu rìu").toBeGreaterThan(max(da, 0));
    expect(max(canR, 0) - max(da, 0), "đầu rìu ở cuối cán").toBeLessThanOrEqual(2);
    expect(min(canR, 0), "cán phía tay").toBeLessThan(min(da, 0) - 1);
  });
});

it("tờ lớp và thẻ đã commit đúng bằng đầu ra của mã; gói game chưa có tệp nào của lô", () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "lo-34-"));
  try {
    writeLo34(path.join(dir, "lop"));
    for (const S of SZ) {
      const [a, b] = [path.join(dir, "lop", S.id), repo(`docs/art/ngoai-hinh/lo-34/${S.id}`)];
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
    writeLo34TuLam(dir);
    const doc = (d: string) => JSON.parse(fs.readFileSync(path.join(d, "manifest.json"), "utf-8"));
    const [moi, cu] = [doc(dir), doc(repo("docs/art/tu-lam"))];
    const the = theLo34() as any[];
    expect(the.map((t) => t.ma)).toEqual([
      ...MA_TOC_LO_34.map((m: number) => `TOC-${m}`),
      ...MA_MAT_LO_34.map((m: number) => `MAT-${m}`),
      ...MA_PHU_KIEN_34.map((m) => `PK-${m}`),
      ...MA_KIEM_LO_34.map((m: string) => `VK-${m.padStart(2, "0")}`),
    ]);
    for (const t of the) {
      expect(cu.ma[t.ma]).toEqual(moi.ma[t.ma]);
      expect(t.chu_thich.length, t.ma).toBeLessThanOrEqual(200);
      expect(t.chu_thich).not.toContain("undefined");
      expect(
        fs
          .readFileSync(repo(`docs/art/tu-lam/${t.ma}/T.png`))
          .equals(fs.readFileSync(path.join(dir, t.ma, "T.png"))),
        `${t.ma} lệch: chạy node client/scripts/avatar/the-lo-34.mjs`,
      ).toBe(true);
    }
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
}, 60000);
