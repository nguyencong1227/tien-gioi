// Lô ngoại hình mười bốn (QUYET_DINH_M3 mục 100.4, #2830): kiểu tóc 73-76, mặt 71-74, phụ kiện 55-58, ngoại hình vũ khí 60-63.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { COSMETICS } from "../../../shared/src/cosmetics";
import { composeFrame, LOOKS } from "./compose.mjs";
import { MA_MAT_MOI, MA_TOC_MOI } from "./dau-moi.mjs";
import { MA_MAT_MOI_2, MA_TOC_MOI_2 } from "./dau-moi-2.mjs";
import { DRAWN_DIRS, GENDERS, SHEET_ANIMS, writeLo14 } from "./gen-avatar.mjs";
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
import * as LO14 from "./lo-14.mjs";
import { MA_KIEM_LO_9, MA_MAT_LO_9, MA_PHU_KIEN_9, MA_TOC_LO_9 } from "./lo-9.mjs";
import { MA_MAT, matTile } from "./mat.mjs";
import { duocGiu } from "./mon-giu.mjs";
import { MA_PHU_KIEN_2, phuKienLayer2 } from "./phu-kien-2.mjs";
import { MA_PHU_KIEN_3 } from "./phu-kien-3.mjs";
import { SIZES, skeleton } from "./rig.mjs";
import { MA_SHOP } from "./shop.mjs";
import { theLo14, writeLo14TuLam } from "./the-lo-14.mjs";
import { MA_TOC, tocSau, tocTruoc } from "./toc.mjs";

const { KIEM_LO_14, KIEM_LO_14_MAU, MA_KIEM_LO_14, MA_MAT_LO_14, MA_PHU_KIEN_14, MA_TOC_LO_14, PHU_KIEN_14, PHU_KIEN_14_MAU, TOC_LO_14 } = LO14 as any; // prettier-ignore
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
  expect(MA_TOC_LO_14).toEqual([73, 74, 75, 76]);
  expect(MA_KIEM_LO_14).toEqual(["60", "61", "62", "63"]);
  expect(Object.keys(KIEM_LO_14_MAU)).toEqual(MA_KIEM_LO_14);
  expect(MA_MAT_LO_14).toEqual([71, 72, 73, 74]);
  expect(MA_PHU_KIEN_14).toEqual(["55", "56", "57", "58"]);
  expect(Object.keys(PHU_KIEN_14_MAU)).toEqual(MA_PHU_KIEN_14);
  for (const [o, ds] of [
    ["hair", MA_TOC_LO_14],
    ["weaponSkin", MA_KIEM_LO_14.map(Number)],
    ["face", MA_MAT_LO_14],
    ["accessory", MA_PHU_KIEN_14.map(Number)],
  ] as const)
    for (const c of COSMETICS.filter((k) => k.slot === o)) expect(ds).not.toContain(c.code);
  for (const g of ["nam", "nu"])
    expect(Object.values(TOC_LO_14).filter((d: any) => d.cho === g)).toHaveLength(2);
  const id = [...Object.values(KIEM_LO_14), ...Object.values(PHU_KIEN_14)].map((d: any) => d.id);
  expect(new Set([...id, ...COSMETICS.map((c) => c.id)]).size).toBe(id.length + COSMETICS.length);
});

describe("kiểu tóc 73-76", () => {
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
      for (const m of MA_TOC_LO_14)
        for (const p of [sau(S, m, d), sau(S, m, d, 1), truoc(S, m, d)])
          for (const [x, y, c] of p) {
            const [u, v] = [x + T.ox, y + T.oy];
            if (!ok.has(c) || u < 1 || u > T.w - 2 || v < 1 || v > T.h - 2)
              loi.push(`kiểu ${m} ${d} (${x},${y})`);
          }
    }
    expect(loi).toEqual([]);
  });

  it.each(CO)("%s: không kiểu nào che mắt của mặt nào", (_i, S) => {
    for (const d of ["down", "right"])
      for (const t of MA_TOC_LO_14) {
        const toc = new Set(truoc(S, t, d).map((q) => `${q[0]},${q[1]}`));
        for (const f of MAT_HET)
          for (const [x, y] of cua(dau(S, matTile(S, d, 0, f)), "EYE"))
            if ((f !== 9 || y > 0) && toc.has(`${x},${y}`)) expect.fail(`tóc ${t} mặt ${f} ${d}`);
      }
  });

  it.each(CO)("%s: nét riêng của từng kiểu", (_i, S) => {
    const R = S.headR;
    const ben = (p: Diem[]) => [p.filter((q) => q[0] < -1).length, p.filter((q) => q[0] > 1).length]; // prettier-ignore
    const rong = (p: Diem[]) =>
      Math.max(...p.map((q) => q[0])) - Math.min(...p.map((q) => q[0])) + 1;
    for (const [lay, huong] of [
      [(m: number) => truoc(S, m), 1],
      [(m: number) => sau(S, m), -1],
    ] as const) {
      // prettier-ignore
      // 73: bút nằm chéo: ngòi mực cao và lệch hẳn một bên, cán màu dây ở bên kia thấp hơn; nhìn sau thì lật gương
      const but = lay(73).filter((q) => q[1] < -R * 0.6);
      const [muc, can, long] = ["GRIP", "SUB", "WHITE"].map((r) => cua(but, r)) as [Diem[], Diem[], Diem[]]; // prettier-ignore
      expect(muc.length).toBeGreaterThanOrEqual(3);
      expect(long.length).toBeGreaterThanOrEqual(5);
      expect((tb(muc, 0) - tb(can, 0)) * huong).toBeGreaterThan(R);
      expect(tb(muc, 1)).toBeLessThan(tb(can, 1) - 2);
      // 74: một tia sét vàng liền khối, gãy khúc: có hàng giữa rộng hơn cả hàng trên lẫn hàng dưới
      const set = cua(lay(74), "GOLD");
      expect(cum(set)).toBe(1);
      const rongHang = [...new Set(set.map((q) => q[1]))].sort((a, b) => a - b).map((y) => set.filter((q) => q[1] === y).length); // prettier-ignore
      const giuaHang = Math.max(...rongHang.slice(2, -2));
      expect(giuaHang).toBeGreaterThan(rongHang[0]! + 2);
      expect(giuaHang).toBeGreaterThan(rongHang.at(-1)! + 2);
      // 75: hai cánh bướm màu dây cân nhau qua thân sẫm, mỗi cánh có đốm trắng
      const canh = cua(lay(75), "SUB").filter((q) => q[1] < -R * 0.7);
      const [trai, phai] = ben(canh) as [number, number];
      expect(Math.min(trai, phai)).toBeGreaterThanOrEqual(16);
      expect(Math.abs(trai - phai)).toBeLessThanOrEqual(4);
      expect(Math.min(...ben(cua(lay(75), "WHITE")))).toBeGreaterThanOrEqual(3);
      expect(rong(canh)).toBeGreaterThanOrEqual(13);
      // 76: gà con vàng trên đỉnh; hai mắt sẫm chỉ thấy khi nhìn trước
      const ga = lay(76).filter((q) => q[1] < -R * 0.7);
      expect(cua(ga, "GOLD").length).toBeGreaterThanOrEqual(35);
      expect(cua(ga, "GRIP")).toHaveLength(huong > 0 ? 2 : 0);
    }
  });
});

describe("khuôn mặt 71-74", () => {
  const mat = (S: any, m: number, d = "down", nham = 0) => dau(S, matTile(S, d, nham, m));
  it.each(CO)(
    "%s: khác nhau, nhắm mắt hết sắc mắt, chỉ màu quy ước, không lọt ra ngoài mặt",
    (_i, S) => {
      const ok = new Set(["HAIR", "EYE", "WHITE", "LIP", "GOLD", "SKIN", "GRIP"].flatMap(dai));
      for (const d of ["down", "right"]) {
        const h = MAT_HET.map((m) => JSON.stringify(mat(S, m, d)));
        expect(new Set(h).size, d).toBe(MAT_HET.length);
        const co = (m: number) =>
        new Set(diem(composeFrame(S, { ...LOOKS.nam, toc: 12, mat: m, kiem: null }, d, "idle", 0)).map((q) => `${q[0]},${q[1]}`)); // prettier-ignore
        const goc = co(1);
        for (const m of MA_MAT_LO_14) {
          expect(cua(mat(S, m, d), "EYE").length + cua(mat(S, m, d), "GRIP").length, `${m} ${d}`).toBeGreaterThan(0); // prettier-ignore
          expect(cua(mat(S, m, d, 1), "EYE"), `${m} ${d}`).toEqual([]);
          for (const q of [...mat(S, m, d), ...mat(S, m, d, 1)]) expect(ok.has(q[2])).toBe(true);
          expect(
            [...co(m)].filter((k) => !goc.has(k)),
            `mặt ${m} ${d}`,
          ).toEqual([]);
        }
      }
      for (const m of MA_MAT_LO_14) expect(mat(S, m, "up")).toEqual([]);
    },
  );

  it.each(CO)("%s: nét riêng: kính đen / thẹn thùng / mặt hề / kẹo bong bóng", (_i, S) => {
    const ben = (p: Diem[]) => [p.filter((q) => q[0] < 0).length, p.filter((q) => q[0] >= 0).length]; // prettier-ignore
    const my = Math.round(S.headR * 0.62);
    // 71: tròng đen che hết sắc mắt ở hai bên, cầu kính liền một hàng, đuôi mỗi bên một càng bạc (không dính vào tóc mai)
    const kinh = mat(S, 71);
    expect(cua(kinh, "EYE")).toEqual([]);
    expect(Math.min(...ben(cua(kinh, "GRIP")))).toBeGreaterThanOrEqual(4);
    const cau = cua(kinh, "GRIP").filter(
      (q) => q[1] === Math.min(...cua(kinh, "GRIP").map((v) => v[1])),
    );
    const X = cau.map((q) => q[0]);
    expect(Math.max(...X) - Math.min(...X) + 1).toBe(cau.length);
    expect(Math.min(...ben(cua(kinh, "WHITE")))).toBeGreaterThanOrEqual(2);
    expect(Math.min(...cua(kinh, "WHITE").map((q) => q[0]))).toBeLessThan(Math.min(...X));
    expect(Math.max(...cua(kinh, "WHITE").map((q) => q[0]))).toBeGreaterThan(Math.max(...X));
    // 72: má đỏ hai sắc xen kẽ hai bên, một giọt mồ hôi trên trán
    const ma = cua(mat(S, 72), "LIP").filter((q) => Math.abs(q[0] + 0.5) > 1.5);
    expect(Math.min(...ben(ma))).toBeGreaterThanOrEqual(5);
    expect(new Set(ma.map((q) => q[2])).size).toBe(2);
    expect(cua(mat(S, 72, "down", 1), "WHITE").filter((q) => q[1] < 0)).toHaveLength(3);
    // 73: miệng đỏ nằm trong viền trắng, mũi đỏ cao hơn miệng
    const he = mat(S, 73, "down", 1);
    const [trang, son] = [cua(he, "WHITE"), cua(he, "LIP").filter((q) => Math.abs(q[0] + 0.5) < 2.6)]; // prettier-ignore
    expect(trang.length).toBeGreaterThanOrEqual(8);
    expect(Math.max(...son.map((q) => q[1]))).toBeLessThan(Math.max(...trang.map((q) => q[1])));
    expect(son.filter((q) => q[1] < Math.min(...trang.map((v) => v[1]))).length).toBeGreaterThanOrEqual(2); // prettier-ignore
    // 74: bong bóng tròn giữa miệng: một cụm, có đúng một đốm sáng
    const keo = mat(S, 74, "down", 1).filter((q) => q[1] >= my - 1 && Math.abs(q[0] + 0.5) < 3);
    expect(cum(cua(keo, "LIP", "WHITE"))).toBe(1);
    expect(cua(keo, "LIP").length).toBeGreaterThanOrEqual(9);
    expect(cua(keo, "WHITE")).toHaveLength(1);
  });
});

describe("phụ kiện 55-58", () => {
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
              const moi = MA_PHU_KIEN_14.map((m: string) => ve(S, m, g, d, a, f)) as Diem[][];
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
              ].map((m) => ve(S, m, g, d, a, f)); // prettier-ignore
              const het = [...cu, ...moi].map((p) => JSON.stringify(p));
              expect(new Set(het).size).toBe(f ? 4 : 52);
              moi.forEach((p, i) => {
                const nhan = `${MA_PHU_KIEN_14[i]} ${g} ${d} ${a} ${f}`;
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

  it.each(CO)("%s: nét riêng: heo con / song kiếm / cá voi / nơ lưng", (_i, S) => {
    for (const g of GENDERS)
      for (const d of DRAWN_DIRS) {
        const nhan = `${g} ${d}`;
        const J = skeleton(S, g, d, "idle", 0) as any;
        for (const m of MA_PHU_KIEN_14)
          expect(
            new Set([0, 1, 2, 3, 4, 5].map((f) => JSON.stringify(ve(S, m, g, d, "walk", f)))).size, // prettier-ignore
            `${m} ${nhan}: động theo nhịp`,
          ).toBeGreaterThan(1);
        // 55: đứng sát đất, liền khối ở mọi nhịp; nhìn trước và ngang có vòng cổ vàng
        for (let f = 0; f < 6; f++) {
          const heo = ve(S, "55", g, d, "walk", f);
          expect(Math.max(...heo.map((q) => q[1])), nhan).toBeGreaterThanOrEqual(S.ground - 3);
          expect(cum(heo), `${nhan} ${f}`).toBe(1);
          expect(cua(heo, "GOLD").length > 0, nhan).toBe(d !== "up");
        }
        // 56: chuôi kiếm nhô trên vai, lưỡi ló xuống dưới hông (nhìn ngang mũi khuất sau người); nhìn trước / sau thì đủ hai bên
        const kiem = ve(S, "56", g, d);
        const [chuoi, luoi] = [cua(kiem, "SUB"), cua(kiem, "MAIN")];
        expect(Math.min(...chuoi.map((q) => q[1])), nhan).toBeLessThan(J.shC.y - 3);
        expect(Math.max(...luoi.map((q) => q[1])), nhan).toBeGreaterThan(J.hipC.y);
        for (const s of d === "right" ? [-1] : [-1, 1])
          for (const p of [chuoi, luoi]) expect(p.filter((q) => (q[0] + 0.5 - J.shC.x) * s > 3).length, `${nhan} ${s}`).toBeGreaterThanOrEqual(3); // prettier-ignore
        // 57: cá ngang tầm đầu, vòi nước màu phụ phun TRÊN lưng cá, bụng trắng
        const ca = ve(S, "57", g, d);
        const lung = Math.min(...cua(ca, "MAIN").map((q) => q[1]));
        expect(lung, nhan).toBeLessThan(J.headAnchor.y);
        expect(cua(ca, "SUB").filter((q) => q[1] < lung).length, nhan).toBeGreaterThanOrEqual(2);
        expect(cua(ca, "WHITE").length, nhan).toBeGreaterThanOrEqual(6);
        // 58: cánh nơ hai bên ngang lưng, dải buông thấp hơn cánh nơ
        const no = ve(S, "58", g, d);
        const [vong, dai_] = [cua(no, "MAIN"), cua(no, "SUB")];
        for (const s of d === "right" ? [-1] : [-1, 1]) expect(vong.filter((q) => (q[0] + 0.5 - J.shC.x) * s > 3).length, `${nhan} ${s}`).toBeGreaterThanOrEqual(12); // prettier-ignore
        expect(Math.max(...dai_.map((q) => q[1])), nhan).toBeGreaterThan(Math.max(...vong.map((q) => q[1])) + 3); // prettier-ignore
      }
  });
});

describe("ngoại hình vũ khí 60-63", () => {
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
      ];
      expect(new Set(het.map((m) => JSON.stringify(o(S, m)))).size).toBe(het.length);
      for (const m of MA_KIEM_LO_14) {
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

  it.each(CO)("%s: nét riêng: mỏ neo / xương rồng / đùi gà / kéo", (_i, S) => {
    const luoi = (m: string) => o(S, m).filter((q) => q[0] > 3);
    const max = (p: Diem[], i: 0 | 1) => Math.max(...p.map((q) => q[i]));
    const min = (p: Diem[], i: 0 | 1) => Math.min(...p.map((q) => q[i]));
    const rong = (p: Diem[]) => max(p, 1) - min(p, 1) + 1;
    // 60: hai ngạnh ở đầu xa rộng hơn thanh ngang; giữa ngạnh và thân có khoảng hở
    const neo = cua(luoi("60"), "MAIN");
    expect(rong(neo)).toBeGreaterThanOrEqual(11);
    expect(rong(cua(luoi("60"), "SUB"))).toBeLessThan(rong(neo) - 2);
    const cotNganh = neo.filter((q) => q[0] === max(neo, 0) - 6).map((q) => q[1]).sort((a, b) => a - b); // prettier-ignore
    expect(cotNganh.some((y, i) => i > 0 && y - cotNganh[i - 1]! > 1)).toBe(true);
    // 61: thân xanh có gai trắng, nhánh hai bên lệch nhau dọc thân, hoa ở ngọn
    const xanh = cua(luoi("61"), "MAIN");
    expect(cua(luoi("61"), "WHITE").length).toBeGreaterThanOrEqual(3);
    const [tren, duoi] = [xanh.filter((q) => q[1] < -4), xanh.filter((q) => q[1] >= 4)];
    expect(Math.min(tren.length, duoi.length)).toBeGreaterThanOrEqual(4);
    expect(Math.abs(max(tren, 0) - max(duoi, 0))).toBeGreaterThanOrEqual(2);
    expect(min(cua(luoi("61"), "SUB"), 0)).toBeGreaterThan(max(xanh, 0) - 3);
    // 62: khúc xương trắng ở gần tay, thịt phình to nhất ở nửa xa
    const thit = cua(luoi("62"), "MAIN", "SUB");
    const cot = (x: number) => thit.filter((q) => q[0] === x).length;
    const cotDai = [...new Set(thit.map((q) => q[0]))].sort((a, b) => cot(b) - cot(a))[0]!;
    expect(cotDai).toBeGreaterThan((min(thit, 0) + max(thit, 0)) / 2);
    expect(cua(luoi("62"), "WHITE").filter((q) => q[0] < min(thit, 0) + 1).length).toBeGreaterThanOrEqual(3); // prettier-ignore
    // 63: hai lưỡi tách rời ở mũi, chốt vàng ở gốc
    const keo = cua(luoi("63"), "MAIN");
    expect(cum(keo.filter((q) => q[0] >= max(keo, 0) - 4))).toBe(2);
    expect(max(cua(luoi("63"), "GOLD"), 0)).toBeLessThan((min(keo, 0) + max(keo, 0)) / 2);
  });
});

it("tờ lớp và thẻ đã commit đúng bằng đầu ra của mã; gói game có đúng các tờ 40x52 của món được giữ", () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "lo-14-"));
  try {
    writeLo14(path.join(dir, "lop"));
    for (const S of SZ) {
      const [a, b] = [path.join(dir, "lop", S.id), repo(`docs/art/ngoai-hinh/lo-14/${S.id}`)];
      const ds = fs.readdirSync(a).sort();
      expect(ds).toHaveLength(4 * 2 + 4 + 4 * 2 + 4);
      expect(fs.readdirSync(b).sort()).toEqual(ds);
      for (const f of ds) {
        expect(
          fs.readFileSync(path.join(b, f)).equals(fs.readFileSync(path.join(a, f))),
          `${S.id}/${f} lệch: chạy node client/scripts/avatar/gen-avatar.mjs`,
        ).toBe(true);
        expect(fs.existsSync(repo(`client/public/assets/avatar/${S.id}/${f}`)), f).toBe(
          S.id === "40x52" && duocGiu(f),
        );
      }
    }
    writeLo14TuLam(dir);
    const doc = (d: string) => JSON.parse(fs.readFileSync(path.join(d, "manifest.json"), "utf-8"));
    const [moi, cu] = [doc(dir), doc(repo("docs/art/tu-lam"))];
    const the = theLo14() as any[];
    expect(the.map((t) => t.ma)).toEqual([
      ...MA_TOC_LO_14.map((m: number) => `TOC-${m}`),
      ...MA_MAT_LO_14.map((m: number) => `MAT-${m}`),
      ...MA_PHU_KIEN_14.map((m) => `PK-${m}`),
      ...MA_KIEM_LO_14.map((m: string) => `VK-${m.padStart(2, "0")}`),
    ]);
    for (const t of the) {
      expect(cu.ma[t.ma]).toEqual(moi.ma[t.ma]);
      expect(t.chu_thich.length, t.ma).toBeLessThanOrEqual(200);
      expect(t.chu_thich).not.toContain("undefined");
      expect(
        fs
          .readFileSync(repo(`docs/art/tu-lam/${t.ma}/T.png`))
          .equals(fs.readFileSync(path.join(dir, t.ma, "T.png"))),
        `${t.ma} lệch: chạy node client/scripts/avatar/the-lo-14.mjs`,
      ).toBe(true);
    }
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
}, 60000);
