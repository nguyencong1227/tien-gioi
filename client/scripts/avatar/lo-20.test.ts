// Lô ngoại hình hai mươi (QUYET_DINH_M3 mục 100.4, #2830): kiểu tóc 97-100, mặt 95-98, phụ kiện 79-82, ngoại hình vũ khí 84-87.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { COSMETICS } from "../../../shared/src/cosmetics";
import { composeFrame, LOOKS } from "./compose.mjs";
import { MA_MAT_MOI, MA_TOC_MOI } from "./dau-moi.mjs";
import { MA_MAT_MOI_2, MA_TOC_MOI_2 } from "./dau-moi-2.mjs";
import { DRAWN_DIRS, GENDERS, SHEET_ANIMS, writeLo20 } from "./gen-avatar.mjs";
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
import * as LO20 from "./lo-20.mjs";
import { MA_KIEM_LO_9, MA_MAT_LO_9, MA_PHU_KIEN_9, MA_TOC_LO_9 } from "./lo-9.mjs";
import { MA_MAT, matTile } from "./mat.mjs";
import { MA_PHU_KIEN_2, phuKienLayer2 } from "./phu-kien-2.mjs";
import { MA_PHU_KIEN_3 } from "./phu-kien-3.mjs";
import { SIZES, skeleton } from "./rig.mjs";
import { MA_SHOP } from "./shop.mjs";
import { theLo20, writeLo20TuLam } from "./the-lo-20.mjs";
import { MA_TOC, tocLay, tocSau, tocTruoc } from "./toc.mjs";

const { KIEM_LO_20, KIEM_LO_20_MAU, MA_KIEM_LO_20, MA_MAT_LO_20, MA_PHU_KIEN_20, MA_TOC_LO_20, PHU_KIEN_20, PHU_KIEN_20_MAU, TOC_LO_20 } = LO20 as any; // prettier-ignore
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
  expect(MA_TOC_LO_20).toEqual([97, 98, 99, 100]);
  expect(MA_KIEM_LO_20).toEqual(["84", "85", "86", "87"]);
  expect(Object.keys(KIEM_LO_20_MAU)).toEqual(MA_KIEM_LO_20);
  expect(MA_MAT_LO_20).toEqual([95, 96, 97, 98]);
  expect(MA_PHU_KIEN_20).toEqual(["79", "80", "81", "82"]);
  expect(Object.keys(PHU_KIEN_20_MAU)).toEqual(MA_PHU_KIEN_20);
  for (const [o, ds] of [
    ["hair", MA_TOC_LO_20],
    ["weaponSkin", MA_KIEM_LO_20.map(Number)],
    ["face", MA_MAT_LO_20],
    ["accessory", MA_PHU_KIEN_20.map(Number)],
  ] as const)
    for (const c of COSMETICS.filter((k) => k.slot === o)) expect(ds).not.toContain(c.code);
  for (const g of ["nam", "nu"])
    expect(Object.values(TOC_LO_20).filter((d: any) => d.cho === g)).toHaveLength(2);
  const id = [...Object.values(KIEM_LO_20), ...Object.values(PHU_KIEN_20)].map((d: any) => d.id);
  expect(new Set([...id, ...COSMETICS.map((c) => c.id)]).size).toBe(id.length + COSMETICS.length);
});

describe("kiểu tóc 97-100", () => {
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
      for (const m of MA_TOC_LO_20)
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
    for (const m of MA_TOC_LO_20) {
      const mon = (p: Diem[]) => rong(cua(p, "GOLD", "WHITE", "SUB").filter((q) => q[1] < -S.headR * 0.9)); // prettier-ignore
      const thang = mon(truoc(S, m));
      expect(mon(truoc(S, m, "down_right")), `${m} trước`).toBeGreaterThan(thang * 0.5);
      expect(mon(dau(S, tocLay(S, "up_right", 0, m))), `${m} sau`).toBeGreaterThan(thang * 0.5);
    }
  });

  it.each(CO)("%s: không kiểu nào che mắt của mặt nào", (_i, S) => {
    for (const d of ["down", "right"])
      for (const t of MA_TOC_LO_20) {
        const toc = new Set(truoc(S, t, d).map((q) => `${q[0]},${q[1]}`));
        for (const f of MAT_HET)
          for (const [x, y] of cua(dau(S, matTile(S, d, 0, f)), "EYE"))
            if ((f !== 9 || y > 0) && toc.has(`${x},${y}`)) expect.fail(`tóc ${t} mặt ${f} ${d}`);
      }
  });

  it.each(CO)("%s: nét riêng của từng kiểu", (_i, S) => {
    const cao = (p: Diem[]) => Math.min(...p.map((q) => q[1]));
    const be = (p: Diem[], y: number) => p.filter((q) => q[1] === y).length;
    for (const lay of [(m: number) => truoc(S, m), (m: number) => sau(S, m)]) {
      // 97: hai càng rời nhau giơ cao hai bên, hai mắt lồi giữa hai càng, thân rộng, chân chìa hai bên
      const cua97 = lay(97);
      const vo97 = cua(cua97, "SUB");
      const cang = vo97.filter((q) => q[1] < cao(vo97) + 3);
      for (const h of [-1, 1]) expect(cang.filter((q) => (q[0] + 0.5) * h > 3).length, `càng ${h}`).toBeGreaterThanOrEqual(13); // prettier-ignore
      expect(cang.filter((q) => Math.abs(q[0] + 0.5) < 2)).toEqual([]);
      const matCua = cua(cua97, "WHITE").filter((q) => q[1] < cao(cua97) + 5);
      expect(matCua).toHaveLength(2);
      expect(vo97.length).toBeGreaterThanOrEqual(97);
      // 98: mai màu dây khum có vân tối trên thân vàng, đầu vàng có mắt chìa sang phải
      const rua = lay(98);
      const [mai, than] = [cua(rua, "SUB"), cua(rua, "GOLD")];
      expect(mai.length).toBeGreaterThanOrEqual(62);
      expect(mai.filter((q) => q[2] === dai("SUB")[1]).length).toBeGreaterThanOrEqual(12);
      expect(be(mai, cao(mai))).toBeLessThan(be(mai, Math.max(...mai.map((q) => q[1]))) - 4);
      const matRua = cua(rua, "GRIP");
      expect(matRua).toHaveLength(1);
      expect(matRua[0]![0]).toBeGreaterThan(Math.max(...mai.map((q) => q[0])));
      expect(tb(than, 1)).toBeGreaterThan(tb(mai, 1) + 1);
      // yếm vàng chạy suốt dưới mai
      expect(be(than, Math.max(...mai.map((q) => q[1])) + 1)).toBeGreaterThanOrEqual(12);
      // 99: tán ô nhọn đỉnh xoè rộng dần, múi trắng xen múi màu, gấu hở từng múi, cán vàng
      const o99 = lay(99);
      const tan = cua(o99, "SUB", "WHITE");
      const hang = [0, 1, 2, 3, 4].map((i) => be(tan, cao(tan) + i));
      for (let i = 1; i < 5; i++) expect(hang[i], `hàng ô ${i}`).toBeGreaterThan(hang[i - 1]!);
      expect(cua(o99, "WHITE").length).toBeGreaterThanOrEqual(23);
      const gau = Math.max(...tan.map((q) => q[1])) - 1;
      expect(cum(tan.filter((q) => q[1] === gau))).toBeGreaterThanOrEqual(4);
      expect(cua(o99, "GOLD").filter((q) => q[1] > gau).length).toBeGreaterThanOrEqual(3);
      // 100: hai mảnh vỏ kẹp lòng sẫm, viên ngọc trắng tròn ở giữa
      const so = lay(100);
      const [vo, long, ngoc] = [cua(so, "SUB"), cua(so, "GRIP"), cua(so, "WHITE")];
      expect(cum(ngoc)).toBe(1);
      expect(ngoc.length).toBeGreaterThanOrEqual(13);
      expect(Math.abs(tb(ngoc, 0))).toBeLessThan(1.5);
      expect(long.length).toBeGreaterThanOrEqual(19);
      expect(vo.filter((q) => q[1] < cao(long)).length).toBeGreaterThanOrEqual(63);
      expect(
        vo.filter((q) => q[1] > Math.max(...ngoc.map((k) => k[1]))).length,
      ).toBeGreaterThanOrEqual(26);
      expect(cum(vo.filter((q) => q[1] === cao(vo)))).toBe(3);
    }
  });
});

describe("khuôn mặt 95-98", () => {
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
        for (const m of MA_MAT_LO_20) {
          expect(cua(mat(S, m, d), "EYE").length + cua(mat(S, m, d), "GRIP", "GOLD", "LIP").length, `${m} ${d}`).toBeGreaterThan(0); // prettier-ignore
          expect(cua(mat(S, m, d, 1), "EYE"), `${m} ${d}`).toEqual([]);
          for (const q of [...mat(S, m, d), ...mat(S, m, d, 1)]) expect(ok.has(q[2])).toBe(true);
          expect(
            [...co(m)].filter((k) => !goc.has(k)),
            `mặt ${m} ${d}`,
          ).toEqual([]);
        }
      }
      for (const m of MA_MAT_LO_20) expect(mat(S, m, "up")).toEqual([]);
    },
  );

  it.each(CO)("%s: nét riêng: kính hai màu / toát mồ hôi / hoá đá / khăn voan", (_i, S) => {
    const my = Math.round(S.headR * 0.62);
    // 95: tròng đỏ bên trái, tròng lam bên phải, gọng sẫm liền nhau qua mũi
    const kinh = mat(S, 95);
    const [do_, lam] = [cua(kinh, "LIP").filter((q) => q[1] < my), cua(kinh, "STEEL")];
    expect(do_.length).toBeGreaterThanOrEqual(3);
    expect(lam).toHaveLength(do_.length);
    for (const q of do_) expect(q[0]).toBeLessThan(0);
    for (const q of lam) expect(q[0]).toBeGreaterThanOrEqual(0);
    expect(cum(cua(kinh, "GRIP"))).toBe(1);
    expect(cua(kinh, "EYE")).toEqual([]);
    // 96: đúng một giọt mồ hôi liền khối ở một bên thái dương; miệng gợn hai hàng
    const mo = mat(S, 96);
    const giot = cua(mo, "STEEL", "WHITE").filter((q) => q[0] > 3);
    expect(cum(giot)).toBe(1);
    expect(giot.length).toBeGreaterThanOrEqual(4);
    expect(cua(mo, "STEEL").filter((q) => q[0] < 0)).toEqual([]);
    expect(new Set(cua(mo, "LIP").map((q) => q[1])).size).toBe(2);
    // 97: mặt đá xám gần kín, vết nứt sẫm liền từ trán xuống dưới mắt, mắt vẫn lộ
    const da = mat(S, 97);
    expect(cua(da, "STEEL").length).toBeGreaterThanOrEqual(89);
    const nut = cua(da, "GRIP");
    expect(cum(nut)).toBe(1);
    expect(Math.min(...nut.map((q) => q[1]))).toBeLessThan(-2);
    expect(Math.max(...nut.map((q) => q[1]))).toBeGreaterThanOrEqual(2);
    expect(cua(da, "EYE").length).toBeGreaterThanOrEqual(2);
    // nhắm mắt thì không hở da: vùng mắt mở được phủ đá hoặc mi
    const phu = new Set(mat(S, 97, "down", 1).map((q) => `${q[0]},${q[1]}`));
    expect(da.filter((q) => !phu.has(`${q[0]},${q[1]}`))).toEqual([]);
    // 98: khăn đỏ kín cả mắt, có nếp tối, gấu vàng chạy suốt bề ngang, dưới gấu là tua thưa
    const voan = mat(S, 98);
    expect(cua(voan, "EYE")).toEqual([]);
    expect(cua(voan, "LIP").length).toBeGreaterThanOrEqual(98);
    expect(voan.filter((q) => q[2] === dai("LIP")[2]).length).toBeGreaterThanOrEqual(39);
    const vien = cua(voan, "GOLD").filter((q) => q[1] === my);
    expect(vien.length).toBeGreaterThanOrEqual(6);
    const tua = cua(voan, "GOLD").filter((q) => q[1] === my + 1);
    expect(cum(tua)).toBe(tua.length);
    expect(tua.length).toBeGreaterThanOrEqual(2);
  });
});

describe("phụ kiện 79-82", () => {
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
              const moi = MA_PHU_KIEN_20.map((m: string) => ve(S, m, g, d, a, f)) as Diem[][];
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
              ].map((m) => ve(S, m, g, d, a, f)); // prettier-ignore
              const het = [...cu, ...moi].map((p) => JSON.stringify(p));
              expect(new Set(het).size).toBe(f ? 4 : 76);
              moi.forEach((p, i) => {
                const nhan = `${MA_PHU_KIEN_20[i]} ${g} ${d} ${a} ${f}`;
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

  it.each(CO)("%s: nét riêng: hươu con / bánh răng / tinh cầu / hoa dưới chân", (_i, S) => {
    const cao = (p: Diem[]) => Math.min(...p.map((q) => q[1]));
    const thap = (p: Diem[]) => Math.max(...p.map((q) => q[1]));
    for (const g of GENDERS)
      for (const d of DRAWN_DIRS) {
        const nhan = `${g} ${d}`;
        const J = skeleton(S, g, d, "idle", 0) as any;
        const nhip = (m: string) => [0, 1, 2, 3, 4, 5].map((f) => ve(S, m, g, d, "walk", f));
        for (const m of MA_PHU_KIEN_20)
          expect(new Set(nhip(m).map((p) => JSON.stringify(p))).size, `${m} ${nhan}: động theo nhịp`).toBeGreaterThan(1); // prettier-ignore
        const lung = d === "up" || d === "up_right";
        // 79: đứng sát đất bên chân, cặp gạc vàng trên đỉnh đầu, đốm / ngực trắng, vòng cổ đỏ khi thấy mặt
        const huou = ve(S, "79", g, d);
        expect(thap(huou), nhan).toBe(S.ground - 1);
        expect(cao(huou), nhan).toBeGreaterThan(J.hipC.y);
        const gac = cua(huou, "GOLD");
        expect(gac.length, `${nhan}: gạc`).toBeGreaterThanOrEqual(9);
        expect(cao(gac), nhan).toBe(cao(huou));
        expect(
          cum(gac.filter((q) => q[1] === cao(gac))),
          `${nhan}: hai gạc`,
        ).toBeGreaterThanOrEqual(3);
        expect(cua(huou, "WHITE").length, `${nhan}: đốm`).toBeGreaterThanOrEqual(4);
        expect(cua(huou, "SUB").length > 0, `${nhan}: vòng cổ`).toBe(!lung);
        expect(Math.abs(tb(huou, 0) - J.hipC.x), nhan).toBeGreaterThan(8);
        // 80: bánh răng đồng ở trên, bánh thép nhỏ hơn ở dưới, đều có lỗ trục và răng lồi lõm, trên hông
        const rang = ve(S, "80", g, d);
        const [dong, thep] = [cua(rang, "MAIN"), cua(rang, "SUB")];
        expect(dong.length, nhan).toBeGreaterThan(thep.length + 15);
        expect(tb(dong, 1), nhan).toBeLessThan(tb(thep, 1) - 6);
        expect(thap(rang), nhan).toBeLessThan(J.hipC.y);
        for (const p of [dong, thep]) {
          const [cx, cy] = [tb(p, 0), tb(p, 1)];
          expect(p.filter((q) => Math.hypot(q[0] + 0.5 - cx, q[1] + 0.5 - cy) < 0.9), `${nhan} lỗ trục`).toEqual([]); // prettier-ignore
          const xa = p.map((q) => Math.hypot(q[0] + 0.5 - cx, q[1] + 0.5 - cy));
          const goc = new Set(
            p
              .filter((_, i) => xa[i]! > Math.max(...xa) - 1.1)
              .map((q) => Math.round(Math.atan2(q[1] + 0.5 - cy, q[0] + 0.5 - cx) * 6)),
          );
          expect(goc.size, `${nhan} răng`).toBeGreaterThanOrEqual(10);
          expect(goc.size, `${nhan} khe răng`).toBeLessThan(30);
        }
        // 81: quả cầu lam, vành đai vàng chéo dài hơn quả cầu ở cả hai đầu, lơ lửng ngang đầu
        const cau = ve(S, "81", g, d);
        const [quaCau, vanh] = [cua(cau, "MAIN"), cua(cau, "SUB")];
        expect(quaCau.length, nhan).toBeGreaterThanOrEqual(51);
        const hai = [(p: Diem[]) => Math.min(...p.map((q) => q[0])), (p: Diem[]) => Math.max(...p.map((q) => q[0]))] as const; // prettier-ignore
        expect(hai[0](vanh), nhan).toBeLessThan(hai[0](quaCau) - 1);
        expect(hai[1](vanh), nhan).toBeGreaterThan(hai[1](quaCau) + 1);
        const [dauT, dauP] = [hai[0](vanh), hai[1](vanh)].map((x) => tb(vanh.filter((q) => q[0] === x), 1)) as [number, number]; // prettier-ignore
        expect(dauT - dauP, `${nhan} vành chéo`).toBeGreaterThan(5);
        expect(thap(cau), nhan).toBeLessThan(J.hipC.y);
        // 82: hoa mọc sát đất hai bên chân, có cả bông nở (nhuỵ vàng) lẫn nụ, lá xanh; nhịp sau đổi bông
        for (const p of nhip("82")) {
          expect(cao(p), nhan).toBeGreaterThanOrEqual(S.ground - 8);
          expect(thap(p), nhan).toBe(S.ground - 1);
          const canh = cua(p, "MAIN");
          for (const h of [-1, 1]) expect(canh.filter((q) => (q[0] + 0.5 - J.hipC.x) * h > 3).length, `${nhan} hoa ${h}`).toBeGreaterThanOrEqual(36); // prettier-ignore
          expect(cum(cua(p, "GOLD")), `${nhan} nhuỵ`).toBe(2);
          expect(cua(p, "SUB").length, `${nhan} lá`).toBeGreaterThanOrEqual(16);
        }
        const nhuy = new Set(
          nhip("82").map((p) => JSON.stringify(cua(p, "GOLD").map((q) => q[0]))),
        );
        expect(nhuy.size, `${nhan} thay nhau nở`).toBeGreaterThanOrEqual(2);
      }
  });
});

describe("ngoại hình vũ khí 84-87", () => {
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
      ];
      expect(new Set(het.map((m) => JSON.stringify(o(S, m)))).size).toBe(het.length);
      for (const m of MA_KIEM_LO_20) {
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

  it.each(CO)("%s: nét riêng: bút chì / gậy kẹo / trái tim / san hô", (_i, S) => {
    const luoi = (m: string) => o(S, m).filter((q) => q[0] > 3);
    const max = (p: Diem[], i: 0 | 1) => Math.max(...p.map((q) => q[i]));
    const min = (p: Diem[], i: 0 | 1) => Math.min(...p.map((q) => q[i]));
    const rong = (p: Diem[]) => max(p, 1) - min(p, 1) + 1;
    // 84: thân vàng dày đều, đầu gọt gỗ nhạt thót dần, ngòi than sẫm ở chót
    const but = luoi("84");
    const [than84, go, ngoi] = [cua(but, "MAIN"), cua(but, "WHITE"), cua(but, "GRIP").filter((q) => q[0] > max(but, 0) - 4)]; // prettier-ignore
    expect(than84.length).toBeGreaterThanOrEqual(20);
    expect(go.length).toBeGreaterThanOrEqual(16);
    expect(ngoi.length).toBeGreaterThanOrEqual(4);
    expect(tb(than84, 0)).toBeLessThan(tb(go, 0) - 2);
    expect(tb(go, 0)).toBeLessThan(tb(ngoi, 0) - 1);
    const beBut = (x: number) => but.filter((q) => q[0] === x).length;
    expect(beBut(max(but, 0))).toBeLessThanOrEqual(2);
    expect(beBut(min(go, 0) - 2)).toBeGreaterThanOrEqual(6);
    // 85: sọc đỏ trắng xen kẽ dọc thân, đầu uốn móc về một phía rồi quặt lại
    const gay = o(S, "85").filter((q) => q[0] > 3);
    const [doG, trangG] = [cua(gay, "MAIN"), cua(gay, "WHITE")];
    expect(cum(trangG)).toBeGreaterThanOrEqual(4);
    expect(cum(doG)).toBeGreaterThanOrEqual(5);
    const keoThan = [...doG, ...trangG];
    const mong = keoThan.filter((q) => q[0] === max(keoThan, 0) - 5);
    expect(cum(mong)).toBe(2);
    expect(rong(mong)).toBeGreaterThanOrEqual(9);
    // 86: chẻ hai thuỳ ở phía cán (cổ vàng lọt giữa khe), nở rộng rồi nhọn dần về mũi, có vệt sáng
    const tim = luoi("86").filter((q) => cua([q], "MAIN", "WHITE").length);
    const beTim = (x: number) => tim.filter((q) => q[0] === x).length;
    expect(beTim(max(tim, 0))).toBeLessThanOrEqual(3);
    expect(Math.max(...tim.map((q) => beTim(q[0])))).toBeGreaterThanOrEqual(10);
    expect(cum(tim.filter((q) => q[0] <= min(tim, 0) + 1))).toBe(2);
    expect(beTim(min(tim, 0)), "thuỳ tròn").toBeLessThan(beTim(min(tim, 0) + 2) - 2);
    expect(cum(tim)).toBe(1);
    expect(cua(tim, "WHITE").length).toBeGreaterThanOrEqual(1);
    // 87: từ một thân chẽ ra ba nhánh ở mũi, nhánh nào cũng nối về thân
    const san = luoi("87").filter((q) => cua([q], "MAIN", "WHITE").length);
    expect(cum(san)).toBe(1);
    const lat = Array.from({ length: max(san, 0) }, (_, x) => cum(san.filter((q) => q[0] === x)));
    expect(Math.max(...lat)).toBe(3);
    expect(rong(san)).toBeGreaterThanOrEqual(12);
    expect(cua(san, "WHITE").length).toBeGreaterThanOrEqual(16);
  });
});

it("tờ lớp và thẻ đã commit đúng bằng đầu ra của mã; gói game chưa có tệp nào của lô", () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "lo-20-"));
  try {
    writeLo20(path.join(dir, "lop"));
    for (const S of SZ) {
      const [a, b] = [path.join(dir, "lop", S.id), repo(`docs/art/ngoai-hinh/lo-20/${S.id}`)];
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
    writeLo20TuLam(dir);
    const doc = (d: string) => JSON.parse(fs.readFileSync(path.join(d, "manifest.json"), "utf-8"));
    const [moi, cu] = [doc(dir), doc(repo("docs/art/tu-lam"))];
    const the = theLo20() as any[];
    expect(the.map((t) => t.ma)).toEqual([
      ...MA_TOC_LO_20.map((m: number) => `TOC-${m}`),
      ...MA_MAT_LO_20.map((m: number) => `MAT-${m}`),
      ...MA_PHU_KIEN_20.map((m) => `PK-${m}`),
      ...MA_KIEM_LO_20.map((m: string) => `VK-${m.padStart(2, "0")}`),
    ]);
    for (const t of the) {
      expect(cu.ma[t.ma]).toEqual(moi.ma[t.ma]);
      expect(t.chu_thich.length, t.ma).toBeLessThanOrEqual(200);
      expect(t.chu_thich).not.toContain("undefined");
      expect(
        fs
          .readFileSync(repo(`docs/art/tu-lam/${t.ma}/T.png`))
          .equals(fs.readFileSync(path.join(dir, t.ma, "T.png"))),
        `${t.ma} lệch: chạy node client/scripts/avatar/the-lo-20.mjs`,
      ).toBe(true);
    }
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
}, 60000);
