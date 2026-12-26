// Lô ngoại hình hai mươi sáu (QUYET_DINH_M3 mục 100.4, #2830): kiểu tóc 121-124, mặt 119-122, phụ kiện 103-106, ngoại hình vũ khí 108-111.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { COSMETICS } from "../../../shared/src/cosmetics";
import { composeFrame, frameLayers, LOOKS } from "./compose.mjs";
import { MA_MAT_MOI, MA_TOC_MOI } from "./dau-moi.mjs";
import { MA_MAT_MOI_2, MA_TOC_MOI_2 } from "./dau-moi-2.mjs";
import { DRAWN_DIRS, GENDERS, SHEET_ANIMS, writeLo26 } from "./gen-avatar.mjs";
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
import * as LO26 from "./lo-26.mjs";
import { MA_KIEM_LO_9, MA_MAT_LO_9, MA_PHU_KIEN_9, MA_TOC_LO_9 } from "./lo-9.mjs";
import { MA_MAT, matTile } from "./mat.mjs";
import { MA_PHU_KIEN_2, phuKienLayer2 } from "./phu-kien-2.mjs";
import { MA_PHU_KIEN_3 } from "./phu-kien-3.mjs";
import { SIZES, skeleton } from "./rig.mjs";
import { MA_SHOP } from "./shop.mjs";
import { theLo26, writeLo26TuLam } from "./the-lo-26.mjs";
import { MA_TOC, tocLay, tocSau, tocTruoc } from "./toc.mjs";

const { KIEM_LO_26, KIEM_LO_26_MAU, MA_KIEM_LO_26, MA_MAT_LO_26, MA_PHU_KIEN_26, MA_TOC_LO_26, PHU_KIEN_26, PHU_KIEN_26_MAU, TOC_LO_26 } = LO26 as any; // prettier-ignore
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
  expect(MA_TOC_LO_26).toEqual([121, 122, 123, 124]);
  expect(MA_KIEM_LO_26).toEqual(["108", "109", "110", "111"]);
  expect(Object.keys(KIEM_LO_26_MAU)).toEqual(MA_KIEM_LO_26);
  expect(MA_MAT_LO_26).toEqual([119, 120, 121, 122]);
  expect(MA_PHU_KIEN_26).toEqual(["103", "104", "105", "106"]);
  expect(Object.keys(PHU_KIEN_26_MAU)).toEqual(MA_PHU_KIEN_26);
  for (const [o, ds] of [
    ["hair", MA_TOC_LO_26],
    ["weaponSkin", MA_KIEM_LO_26.map(Number)],
    ["face", MA_MAT_LO_26],
    ["accessory", MA_PHU_KIEN_26.map(Number)],
  ] as const)
    for (const c of COSMETICS.filter((k) => k.slot === o)) expect(ds).not.toContain(c.code);
  for (const g of ["nam", "nu"])
    expect(Object.values(TOC_LO_26).filter((d: any) => d.cho === g)).toHaveLength(2);
  const id = [...Object.values(KIEM_LO_26), ...Object.values(PHU_KIEN_26)].map((d: any) => d.id);
  expect(new Set([...id, ...COSMETICS.map((c) => c.id)]).size).toBe(id.length + COSMETICS.length);
});

describe("kiểu tóc 121-124", () => {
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
      for (const m of MA_TOC_LO_26)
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
    for (const m of MA_TOC_LO_26) {
      const mon = (p: Diem[]) => rong(cua(p, "GOLD", "WHITE", "SUB").filter((q) => q[1] < -S.headR * 0.9)); // prettier-ignore
      const thang = mon(truoc(S, m));
      expect(mon(truoc(S, m, "down_right")), `${m} trước`).toBeGreaterThan(thang * 0.5);
      expect(mon(dau(S, tocLay(S, "up_right", 0, m))), `${m} sau`).toBeGreaterThan(thang * 0.5);
    }
  });

  it.each(CO)("%s: không kiểu nào che mắt của mặt nào", (_i, S) => {
    for (const d of ["down", "right"])
      for (const t of MA_TOC_LO_26) {
        const toc = new Set(truoc(S, t, d).map((q) => `${q[0]},${q[1]}`));
        for (const f of MAT_HET)
          for (const [x, y] of cua(dau(S, matTile(S, d, 0, f)), "EYE"))
            if ((f !== 9 || y > 0) && toc.has(`${x},${y}`)) expect.fail(`tóc ${t} mặt ${f} ${d}`);
      }
  });

  it.each(CO)(
    "%s: TOC-121: chân chim nằm dưới thân ở mọi hướng, không thò ra ngoài đầu",
    (_i, S) => {
      for (const d of [...DRAWN_DIRS, "down_right", "up_right"]) {
        const p = [...dau(S, tocLay(S, d, 0, 121)), ...truoc(S, 121, d)];
        const than = cua(p, "GRIP").map((q) => q[0]);
        const [lo, hi] = [Math.min(...than), Math.max(...than)];
        const chan = cua(p, "GOLD", "WHITE");
        // nhìn từ sau không vẽ chân: hai chấm vàng dễ nhìn ra cặp kính
        if (d.startsWith("up")) expect(chan, d).toEqual([]);
        else expect(chan.length, d).toBeGreaterThanOrEqual(4);
        for (const [x, y] of chan)
          if (x < lo || x > hi) expect.fail(`${d} (${x},${y}) ngoài ${lo}..${hi}`);
        // thân không bị xé: cả con chim nằm trong bề ngang của hình vẽ
        expect(hi - lo, `${d}: bề ngang chim`).toBeLessThanOrEqual(10);
      }
    },
  );

  it.each(CO)("%s: nét riêng của từng kiểu", (_i, S) => {
    const cao = (p: Diem[]) => Math.min(...p.map((q) => q[1]));
    const LAY = [(m: number) => truoc(S, m), (m: number) => sau(S, m)];
    for (const lay of LAY) {
      const rongT = (p: Diem[]) => Math.max(...p.map((q) => q[0])) - Math.min(...p.map((q) => q[0])) + 1; // prettier-ignore
      // 121: thân sẫm bụng trắng, mỏ và hai chân vàng, khăn màu dây ngang cổ
      const cc = lay(121);
      const [long, bung, vang, khan] = [cua(cc, "GRIP"), cua(cc, "WHITE"), cua(cc, "GOLD"), cua(cc, "SUB")]; // prettier-ignore
      expect(long.length, "lông").toBeGreaterThanOrEqual(33);
      expect(khan.length, "khăn").toBeGreaterThanOrEqual(11);
      const mo = vang.filter((q) => q[1] < cao(khan));
      // nhìn từ sau: lưng trơn, không bụng không mỏ
      if (lay !== LAY[0]) {
        expect([...bung, ...vang], "lưng").toEqual([]);
        // hai cánh liền thân, không còn khe hở
        const o = [...long, ...khan];
        for (const y of new Set(o.map((q) => q[1]))) {
          const X = [...new Set(o.filter((q) => q[1] === y).map((q) => q[0]))].sort((a, b) => a - b); // prettier-ignore
          expect(X.at(-1)! - X[0]! + 1, `lưng liền hàng ${y}`).toBe(X.length);
        }
      } else {
        expect(vang.filter((q) => q[1] > tb(khan, 1) + 2).length, "chân").toBeGreaterThanOrEqual(4);
        expect(bung.length, "bụng và mắt").toBeGreaterThanOrEqual(21);
        expect(mo.length, "mỏ").toBeGreaterThanOrEqual(4);
        expect(cao(long)).toBeLessThan(cao(bung));
      }
      // 122: quai sẫm vòng trên hoa, hoa trắng xen hoa màu dây, thân giỏ đan vàng ở dưới
      const gh = lay(122);
      const [hoa, hoaS, gio, quai] = [cua(gh, "WHITE"), cua(gh, "SUB"), cua(gh, "GOLD"), cua(gh, "GRIP")]; // prettier-ignore
      expect(hoa.length, "hoa trắng").toBeGreaterThanOrEqual(16);
      expect(hoaS.length, "hoa màu").toBeGreaterThanOrEqual(15);
      expect(gio.filter((q) => q[1] > tb(hoa, 1) + 1).length, "giỏ").toBeGreaterThanOrEqual(24);
      expect(quai.filter((q) => q[1] > tb(hoa, 1) + 1).length, "nan đan").toBeGreaterThanOrEqual(24); // prettier-ignore
      expect(cao(quai), "quai").toBeLessThan(cao(hoa));
      // 123: mặt trống trắng trên, hai dùi chìa hai bên, thân màu dây giữa hai đai vàng
      const tt = lay(123);
      const [da, tang, dai3] = [cua(tt, "WHITE"), cua(tt, "SUB"), cua(tt, "GOLD")];
      const matTrong = tb(da, 1);
      for (const h of [-1, 1]) expect(da.filter((q) => q[1] < matTrong && (q[0] + 0.5 - tb(tang, 0)) * h > 4).length, `dùi ${h}`).toBeGreaterThanOrEqual(5); // prettier-ignore
      expect(tang.length, "tang trống").toBeGreaterThanOrEqual(39);
      expect(dai3.filter((q) => q[1] <= cao(tang)).length, "đai trên").toBeGreaterThanOrEqual(16);
      expect(dai3.filter((q) => q[1] >= Math.max(...tang.map((p) => p[1])) - 1).length, "đai dưới").toBeGreaterThanOrEqual(13); // prettier-ignore
      expect(tb(da, 1)).toBeLessThan(cao(tang));
      // 124: quả nho màu dây đốm sáng, trên rộng dưới hẹp, một lá vàng lệch bên, cuống sẫm trên cùng
      const nh = lay(124);
      const [qua, dom, la, cuong] = [cua(nh, "SUB"), cua(nh, "WHITE"), cua(nh, "GOLD"), cua(nh, "GRIP")]; // prettier-ignore
      expect(qua.length, "quả").toBeGreaterThanOrEqual(58);
      expect(dom.length, "đốm sáng").toBeGreaterThanOrEqual(7);
      const giuaQ = tb(qua, 1);
      expect(rongT(qua.filter((q) => q[1] < giuaQ)), "trên rộng").toBeGreaterThan(rongT(qua.filter((q) => q[1] > giuaQ + 1))); // prettier-ignore
      expect(la.length, "lá").toBeGreaterThanOrEqual(13);
      expect(Math.abs(tb(la, 0) - tb(qua, 0)), "lá lệch").toBeGreaterThan(1.5);
      expect(cao(cuong), "cuống").toBeLessThanOrEqual(cao(la));
    }
  });
});

describe("khuôn mặt 119-122", () => {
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
        for (const m of MA_MAT_LO_26) {
          expect(cua(mat(S, m, d), "EYE").length + cua(mat(S, m, d), "GRIP", "GOLD", "LIP").length, `${m} ${d}`).toBeGreaterThan(0); // prettier-ignore
          expect(cua(mat(S, m, d, 1), "EYE"), `${m} ${d}`).toEqual([]);
          for (const q of [...mat(S, m, d), ...mat(S, m, d, 1)]) expect(ok.has(q[2])).toBe(true);
          expect(
            [...co(m)].filter((k) => !goc.has(k)),
            `mặt ${m} ${d}`,
          ).toEqual([]);
        }
      }
      for (const m of MA_MAT_LO_26) expect(mat(S, m, "up")).toEqual([]);
    },
  );

  it.each(CO)("%s: nét riêng: kẹo mút / râu dê / kính trái tim / hàm xương", (_i, S) => {
    const max = (p: Diem[], i: 0 | 1) => Math.max(...p.map((q) => q[i]));
    const min = (p: Diem[], i: 0 | 1) => Math.min(...p.map((q) => q[i]));
    const thuong = mat(S, 1);
    // 119: viên kẹo vàng xoáy trắng trước miệng
    const keo = mat(S, 119);
    const vien = cua(keo, "GOLD");
    expect(vien.length, "kẹo").toBeGreaterThanOrEqual(S.W < 48 ? 4 : 9);
    expect(cua(keo, "LIP"), "không lẫn môi").toEqual([]);
    const tr = cua(keo, "WHITE").filter((q) => q[1] >= min(vien, 1));
    expect(tr.filter((q) => q[1] < max(vien, 1)).length, "xoáy trắng").toBeGreaterThanOrEqual(1);
    // que gỗ sẫm chéo xuống một bên (lớp mặt cắt theo cằm: cỡ nhỏ nhìn thẳng chỉ còn một điểm)
    for (const d of ["down", "down_right", "right"]) {
      const q = cua(mat(S, 119, d), "GRIP").sort((a, b) => a[1] - b[1]);
      expect(q.length, `que ${d}`).toBeGreaterThanOrEqual(S.W < 48 && d === "down" ? 1 : 2);
      const h = d === "down" ? 1 : -1;
      q.forEach((k, i) => expect([k[0], k[1]], `que chéo ${d}`).toEqual([q[0]![0] + i * h, q[0]![1] + i])); // prettier-ignore
    }
    // 120: ria hai bên miệng, chòm râu ở giữa dài xuống dưới miệng
    const moiY = min(cua(thuong, "LIP"), 1);
    const daCo = new Set(thuong.filter((q) => q[2] !== undefined && cua([q], "HAIR").length).map((q) => `${q[0]},${q[1]}`)); // prettier-ignore
    const rau = cua(mat(S, 120), "HAIR").filter((q) => q[1] >= moiY - 1 && !daCo.has(`${q[0]},${q[1]}`)); // prettier-ignore
    for (const h of [-1, 1]) expect(rau.filter((q) => q[1] <= moiY && (q[0] + 0.5) * h > 1).length, `ria ${h}`).toBeGreaterThanOrEqual(2); // prettier-ignore
    expect(rau.filter((q) => q[1] > moiY && Math.abs(q[0] + 0.5) < 1.5).length, "râu cằm").toBeGreaterThanOrEqual(2); // prettier-ignore
    // 121: mỗi mắt một tròng đỏ có ánh trắng, cạnh trên khuyết ở giữa, vát dần xuống một điểm
    const tim = mat(S, 121);
    for (const h of [-1, 1]) {
      const ben = (p: Diem[]) => p.filter((q) => (q[0] + 0.5) * h > 1 && q[1] <= moiY);
      const trong = ben(cua(tim, "LIP"));
      expect(trong.length, `tròng ${h}`).toBeGreaterThanOrEqual(12);
      expect(ben(cua(tim, "WHITE")).length, `ánh ${h}`).toBeGreaterThanOrEqual(1);
      const hang = (y: number) => trong.filter((q) => q[1] === y).map((q) => q[0]).sort((a, b) => a - b); // prettier-ignore
      const [t0, t1] = [min(trong, 1), max(trong, 1)];
      const dinh = hang(t0);
      expect(
        dinh.map((x) => x - dinh[0]!),
        `khuyết ${h}`,
      ).toEqual([0, 1, 3, 4]);
      expect(hang(t1), `nhọn ${h}`).toEqual([dinh[0]! + 2]);
      expect(hang(t1 - 1), `vát ${h}`).toHaveLength(3);
    }
    // 122: hàm trắng rộng kín nửa mặt dưới, kẽ răng sẫm xen kẽ, không lên tới mắt
    const ham = mat(S, 122);
    const [xuong, ke] = [cua(ham, "WHITE").filter((q) => q[1] >= moiY - 1), cua(ham, "GRIP")];
    expect(xuong.length, "xương").toBeGreaterThanOrEqual(13);
    expect(new Set(ke.map((q) => q[0])).size, "kẽ răng").toBeGreaterThanOrEqual(3);
    expect(ke.every((q) => !ke.some((p) => p[1] === q[1] && p[0] === q[0] + 1)), "kẽ rời nhau").toBe(true); // prettier-ignore
    expect(min(ke, 1)).toBeGreaterThanOrEqual(moiY);
  });
});

describe("phụ kiện 103-106", () => {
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
              const moi = MA_PHU_KIEN_26.map((m: string) => ve(S, m, g, d, a, f)) as Diem[][];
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
              ].map((m) => ve(S, m, g, d, a, f)); // prettier-ignore
              const het = [...cu, ...moi].map((p) => JSON.stringify(p));
              expect(new Set(het).size).toBe(f ? 4 : 100);
              moi.forEach((p, i) => {
                const nhan = `${MA_PHU_KIEN_26[i]} ${g} ${d} ${a} ${f}`;
                // nằm gục thì hết đứng trên ván: 104 ẩn hẳn
                const nam = Math.abs(ax - (skeleton(S, g, d, a, f) as any).hipC.x) > (8 * S.W) / 48;
                if (i === 1 && nam) expect(p, nhan).toEqual([]);
                else if (p.length < 9) loi.push(`${nhan}: còn ${p.length} điểm`);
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

  it.each(CO)("%s: PK-104: hai bàn chân không ra ngoài ván khi đi và ra đòn", (_i, S) => {
    for (const g of GENDERS)
      for (const d of [...DRAWN_DIRS, "down_right", "up_right"])
        for (const a of ["idle", "walk", "run", "slash", "cast_sweep", "cast_slam"] as const)
          for (let f = 0; f < SHEET_ANIMS[a]; f++) {
            const hai = diem((frameLayers(S, { ...LOOKS[g] }, d, a, f).parts as any).boots.layer.paint()); // prettier-ignore
            const X = hai.filter((q) => q[1] >= S.ground - 6).map((q) => q[0]);
            const V = ve(S, "104", g, d, a, f).map((q) => q[0]);
            const lo = Math.max(Math.min(...V) - Math.min(...X), Math.max(...X) - Math.max(...V));
            expect(lo, `${g} ${d} ${a} ${f}`).toBeLessThanOrEqual(a === "run" ? 3 : 1);
          }
  });

  it.each(CO)("%s: nét riêng: cua con / ván trượt / trái tim bay / đĩa bay", (_i, S) => {
    const thap = (p: Diem[]) => Math.max(...p.map((q) => q[1]));
    for (const g of GENDERS)
      for (const d of DRAWN_DIRS) {
        const nhan = `${g} ${d}`;
        const J = skeleton(S, g, d, "idle", 0) as any;
        const nhip = (m: string) => [0, 1, 2, 3, 4, 5].map((f) => ve(S, m, g, d, "walk", f));
        for (const m of MA_PHU_KIEN_26)
          expect(new Set(nhip(m).map((p) => JSON.stringify(p))).size, `${m} ${nhan}: động theo nhịp`).toBeGreaterThan(1); // prettier-ignore
        const lung = d === "up" || d === "up_right";
        // 103: cua sát đất bên chân, thân đỏ viền sẫm; thấy mặt thì có mắt trắng; càng giơ hạ theo nhịp
        const cu = ve(S, "103", g, d);
        expect(thap(cu), nhan).toBeGreaterThanOrEqual(S.ground - 2);
        expect(Math.abs(tb(cu, 0) - J.hipC.x), nhan).toBeGreaterThan(8);
        expect(cua(cu, "MAIN").length, `${nhan}: thân cua`).toBeGreaterThanOrEqual(33);
        if (lung) expect(cua(cu, "WHITE", "SUB"), `${nhan}: lưng cua`).toEqual([]);
        else expect(cua(cu, "WHITE").length, `${nhan}: mắt cua`).toBeGreaterThanOrEqual(2);
        expect(new Set(nhip("103").map((p) => p.map((q) => `${q[0]},${q[1]}`).sort().join())).size, `${nhan}: càng`).toBeGreaterThan(1); // prettier-ignore
        // 104: ván dài mỏng dưới chân, hai cụm bánh xe chạm đất, bánh quay theo nhịp
        const vt = ve(S, "104", g, d);
        const vanM = cua(vt, "MAIN");
        const rongV = Math.max(...vanM.map((q) => q[0])) - Math.min(...vanM.map((q) => q[0])) + 1;
        expect(rongV, `${nhan}: ván dài`).toBeGreaterThanOrEqual(16);
        expect(thap(vt), nhan).toBeGreaterThanOrEqual(S.ground - 1);
        expect(cum(cua(vt, "SUB", "WHITE", "GRIP")), `${nhan}: hai bánh`).toBe(2);
        expect(Math.min(...vt.map((q) => q[1])), `${nhan}: sát đất`).toBeGreaterThan(S.ground - 7);
        expect(new Set(nhip("104").map((p) => cua(p, "WHITE").map((q) => q[0]).join())).size, `${nhan}: bánh quay`).toBeGreaterThan(1); // prettier-ignore
        // 105: ba trái tim rời nhau, hồng một bên và nhạt bên kia, đều cạnh đầu
        const tm = ve(S, "105", g, d);
        expect(cum(tm), `${nhan}: ba tim`).toBe(3);
        expect((tb(cua(tm, "MAIN"), 0) - J.headAnchor.x) * (tb(cua(tm, "SUB"), 0) - J.headAnchor.x), `${nhan}: hai bên`).toBeLessThan(0); // prettier-ignore
        expect(cua(tm, "MAIN").length, `${nhan}: tim hồng`).toBeGreaterThanOrEqual(32);
        expect(cua(tm, "SUB").length, `${nhan}: tim nhạt`).toBeGreaterThanOrEqual(17);
        expect(thap(tm), nhan).toBeLessThan(J.hipC.y);
        // 106: vòm kính trắng trên thân, đèn màu phụ đổi chỗ, chùm sáng vàng ở dưới dài ngắn theo nhịp
        const db = ve(S, "106", g, d);
        const [thanD, kinhD, sang] = [cua(db, "MAIN"), cua(db, "WHITE"), cua(db, "GOLD")];
        expect(thanD.length, `${nhan}: thân đĩa`).toBeGreaterThanOrEqual(16);
        expect(cua(db, "SUB").length, `${nhan}: đèn`).toBeGreaterThanOrEqual(3);
        expect(tb(kinhD, 1), nhan).toBeLessThan(Math.min(...thanD.map((q) => q[1])));
        expect(Math.min(...sang.map((q) => q[1])), `${nhan}: chùm sáng`).toBeGreaterThan(
          thap(thanD),
        );
        expect(new Set(nhip("106").map((p) => cua(p, "GOLD").length)).size, `${nhan}: sáng đổi`).toBeGreaterThan(1); // prettier-ignore
        expect(thap(db), nhan).toBeLessThan(J.hipC.y);
      }
  });
});

describe("ngoại hình vũ khí 108-111", () => {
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
      ];
      expect(new Set(het.map((m) => JSON.stringify(o(S, m)))).size).toBe(het.length);
      for (const m of MA_KIEM_LO_26) {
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

  it.each(CO)("%s: nét riêng: micro / cọ sơn / đèn pin / gậy bóng chày", (_i, S) => {
    const max = (p: Diem[], i: 0 | 1) => Math.max(...p.map((q) => q[i]));
    const min = (p: Diem[], i: 0 | 1) => Math.min(...p.map((q) => q[i]));
    const rong = (p: Diem[]) => max(p, 1) - min(p, 1) + 1;
    // 108: đầu lưới trắng hai sắc ở chót, vành vàng giữa đầu và thân
    const mic = o(S, "108").filter((q) => q[0] > 0);
    const [luoi, vanh, thanM] = [cua(mic, "WHITE"), cua(mic, "GOLD"), cua(mic, "MAIN")];
    expect(luoi.length, "lưới").toBeGreaterThanOrEqual(24);
    expect(new Set(luoi.map((q) => q[2])).size, "mắt lưới và viền").toBeGreaterThanOrEqual(3);
    expect(vanh.length, "vành").toBeGreaterThanOrEqual(4);
    expect(tb(vanh, 0)).toBeLessThan(min(luoi, 0) + 1);
    expect(tb(thanM, 0)).toBeLessThan(tb(vanh, 0));
    expect(rong(luoi)).toBeGreaterThan(rong(thanM));
    // góc nào đầu lưới cũng còn vân ca rô, kể cả góc chéo
    for (let a = 0; a < 8; a++) {
      const l = cua(o(S, "108", a), "WHITE");
      const v = (x: number, y: number) => l.find((q) => q[0] === x && q[1] === y)?.[2];
      const trong = l.filter((q) => [0, 2].some((s) => q[2] === dai("WHITE")[s]));
      expect(trong.length, `lưới ${a}`).toBeGreaterThanOrEqual(9);
      expect(trong.filter((q) => v(q[0] + 1, q[1]) === q[2] || v(q[0], q[1] + 1) === q[2]), `vân ${a}`).toEqual([]); // prettier-ignore
    }
    // 109: đai bạc rồi lông vàng rồi đầu cọ đẫm màu, chót so le
    const co = o(S, "109").filter((q) => q[0] > 0);
    const [daiC, longC, son] = [cua(co, "WHITE"), cua(co, "GOLD"), cua(co, "MAIN")];
    expect(son.length, "màu").toBeGreaterThanOrEqual(28);
    expect(longC.length, "lông").toBeGreaterThanOrEqual(16);
    expect(tb(daiC, 0)).toBeLessThan(min(longC, 0));
    expect(max(longC, 0)).toBeLessThan(min(son, 0));
    expect(rong(son), "bản rộng").toBeGreaterThanOrEqual(8);
    const chotC = son.filter((q) => q[0] === max(son, 0)).length;
    expect(chotC, "chót so le").toBeLessThan(son.filter((q) => q[0] === min(son, 0)).length);
    // 110: vành sẫm của chụp đèn, sau đó luồng sáng trắng rồi vàng loe rộng dần
    const den = o(S, "110").filter((q) => q[0] > 0);
    const [sangD, loi] = [cua(den, "GOLD"), cua(den, "WHITE")];
    expect(loi.length, "lõi sáng").toBeGreaterThanOrEqual(6);
    expect(sangD.length, "luồng sáng").toBeGreaterThanOrEqual(28);
    expect(max(loi, 0)).toBeLessThan(min(sangD, 0));
    expect(rong(sangD), "loe").toBeGreaterThan(rong(loi));
    expect(cua(den, "GRIP").filter((q) => q[0] > max(cua(den, "SUB"), 0)).length, "vành chụp").toBeGreaterThanOrEqual(6); // prettier-ignore
    // 111: cán quấn mảnh, thân gỗ phình dần về đầu
    const gay = o(S, "111").filter((q) => q[0] > 0);
    const [goG, quan] = [cua(gay, "MAIN"), cua(gay, "SUB")];
    expect(goG.length, "thân gậy").toBeGreaterThanOrEqual(30);
    expect(quan.length, "cán quấn").toBeGreaterThanOrEqual(6);
    expect(max(quan, 0)).toBeLessThan(min(goG, 0));
    expect(rong(goG)).toBeGreaterThan(rong(quan));
    // đầu gậy bo tròn ở mọi góc: hai điểm cuối hẹp hơn hẳn chỗ rộng nhất
    for (let a = 0; a < 8; a++) {
      const [cx, cy] = [Math.cos((a * Math.PI) / 4), Math.sin((a * Math.PI) / 4)];
      const ts = cua(o(S, "111", a), "MAIN").map(([x, y]) => [(x + 0.5) * cx + (y + 0.5) * cy, Math.abs((y + 0.5) * cx - (x + 0.5) * cy)] as const); // prettier-ignore
      const xa = Math.max(...ts.map((q) => q[0]));
      const chot = Math.max(...ts.filter((q) => q[0] > xa - 1.2).map((q) => q[1]));
      expect(chot, `đầu bo ${a}`).toBeLessThan(Math.max(...ts.map((q) => q[1])) - 0.6);
    }
    expect(rong(goG.filter((q) => q[0] > tb(goG, 0)))).toBeGreaterThan(rong(goG.filter((q) => q[0] < min(goG, 0) + 1))); // prettier-ignore
  });
});

it("tờ lớp và thẻ đã commit đúng bằng đầu ra của mã; gói game chưa có tệp nào của lô", () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "lo-26-"));
  try {
    writeLo26(path.join(dir, "lop"));
    for (const S of SZ) {
      const [a, b] = [path.join(dir, "lop", S.id), repo(`docs/art/ngoai-hinh/lo-26/${S.id}`)];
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
    writeLo26TuLam(dir);
    const doc = (d: string) => JSON.parse(fs.readFileSync(path.join(d, "manifest.json"), "utf-8"));
    const [moi, cu] = [doc(dir), doc(repo("docs/art/tu-lam"))];
    const the = theLo26() as any[];
    expect(the.map((t) => t.ma)).toEqual([
      ...MA_TOC_LO_26.map((m: number) => `TOC-${m}`),
      ...MA_MAT_LO_26.map((m: number) => `MAT-${m}`),
      ...MA_PHU_KIEN_26.map((m) => `PK-${m}`),
      ...MA_KIEM_LO_26.map((m: string) => `VK-${m.padStart(2, "0")}`),
    ]);
    for (const t of the) {
      expect(cu.ma[t.ma]).toEqual(moi.ma[t.ma]);
      expect(t.chu_thich.length, t.ma).toBeLessThanOrEqual(200);
      expect(t.chu_thich).not.toContain("undefined");
      expect(
        fs
          .readFileSync(repo(`docs/art/tu-lam/${t.ma}/T.png`))
          .equals(fs.readFileSync(path.join(dir, t.ma, "T.png"))),
        `${t.ma} lệch: chạy node client/scripts/avatar/the-lo-26.mjs`,
      ).toBe(true);
    }
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
}, 60000);
