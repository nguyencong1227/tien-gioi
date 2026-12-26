// Lô ngoại hình hai mươi mốt (QUYET_DINH_M3 mục 100.4, #2830): kiểu tóc 101-104, mặt 99-102, phụ kiện 83-86, ngoại hình vũ khí 88-91.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { COSMETICS } from "../../../shared/src/cosmetics";
import { composeFrame, LOOKS } from "./compose.mjs";
import { MA_MAT_MOI, MA_TOC_MOI } from "./dau-moi.mjs";
import { MA_MAT_MOI_2, MA_TOC_MOI_2 } from "./dau-moi-2.mjs";
import { DRAWN_DIRS, GENDERS, SHEET_ANIMS, writeLo21 } from "./gen-avatar.mjs";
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
import * as LO21 from "./lo-21.mjs";
import { MA_KIEM_LO_9, MA_MAT_LO_9, MA_PHU_KIEN_9, MA_TOC_LO_9 } from "./lo-9.mjs";
import { MA_MAT, matTile } from "./mat.mjs";
import { MA_PHU_KIEN_2, phuKienLayer2 } from "./phu-kien-2.mjs";
import { MA_PHU_KIEN_3 } from "./phu-kien-3.mjs";
import { SIZES, skeleton } from "./rig.mjs";
import { MA_SHOP } from "./shop.mjs";
import { theLo21, writeLo21TuLam } from "./the-lo-21.mjs";
import { MA_TOC, tocLay, tocSau, tocTruoc } from "./toc.mjs";

const { KIEM_LO_21, KIEM_LO_21_MAU, MA_KIEM_LO_21, MA_MAT_LO_21, MA_PHU_KIEN_21, MA_TOC_LO_21, PHU_KIEN_21, PHU_KIEN_21_MAU, TOC_LO_21 } = LO21 as any; // prettier-ignore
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
  expect(MA_TOC_LO_21).toEqual([101, 102, 103, 104]);
  expect(MA_KIEM_LO_21).toEqual(["88", "89", "90", "91"]);
  expect(Object.keys(KIEM_LO_21_MAU)).toEqual(MA_KIEM_LO_21);
  expect(MA_MAT_LO_21).toEqual([99, 100, 101, 102]);
  expect(MA_PHU_KIEN_21).toEqual(["83", "84", "85", "86"]);
  expect(Object.keys(PHU_KIEN_21_MAU)).toEqual(MA_PHU_KIEN_21);
  for (const [o, ds] of [
    ["hair", MA_TOC_LO_21],
    ["weaponSkin", MA_KIEM_LO_21.map(Number)],
    ["face", MA_MAT_LO_21],
    ["accessory", MA_PHU_KIEN_21.map(Number)],
  ] as const)
    for (const c of COSMETICS.filter((k) => k.slot === o)) expect(ds).not.toContain(c.code);
  for (const g of ["nam", "nu"])
    expect(Object.values(TOC_LO_21).filter((d: any) => d.cho === g)).toHaveLength(2);
  const id = [...Object.values(KIEM_LO_21), ...Object.values(PHU_KIEN_21)].map((d: any) => d.id);
  expect(new Set([...id, ...COSMETICS.map((c) => c.id)]).size).toBe(id.length + COSMETICS.length);
});

describe("kiểu tóc 101-104", () => {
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
      for (const m of MA_TOC_LO_21)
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
    for (const m of MA_TOC_LO_21) {
      const mon = (p: Diem[]) => rong(cua(p, "GOLD", "WHITE", "SUB").filter((q) => q[1] < -S.headR * 0.9)); // prettier-ignore
      const thang = mon(truoc(S, m));
      expect(mon(truoc(S, m, "down_right")), `${m} trước`).toBeGreaterThan(thang * 0.5);
      expect(mon(dau(S, tocLay(S, "up_right", 0, m))), `${m} sau`).toBeGreaterThan(thang * 0.5);
    }
  });

  it.each(CO)("%s: không kiểu nào che mắt của mặt nào", (_i, S) => {
    for (const d of ["down", "right"])
      for (const t of MA_TOC_LO_21) {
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
      // 101: hai mắt trắng tròn lồi hẳn trên thân, mỗi mắt một con ngươi, miệng sẫm rộng ngang thân
      const ech = lay(101);
      const [than101, matEch, den] = [cua(ech, "SUB"), cua(ech, "WHITE").filter((q) => q[1] < cao(ech) + 4), cua(ech, "GRIP")]; // prettier-ignore
      expect(cum(matEch)).toBe(2);
      for (const h of [-1, 1]) expect(den.filter((q) => q[1] < cao(ech) + 4 && (q[0] + 0.5) * h > 1).length, `ngươi ${h}`).toBeGreaterThanOrEqual(1); // prettier-ignore
      expect(cum(than101.filter((q) => q[1] < cao(ech) + 2))).toBe(2);
      const mieng = Math.max(...den.map((q) => q[1]));
      expect(be(den, mieng)).toBeGreaterThanOrEqual(9);
      // 102: đỉnh nhọn trắng, chân rộng màu dây, tuyết chỉ ở nửa trên, sườn sáng / tối
      const nui = lay(102);
      const [tuyet, da] = [cua(nui, "WHITE"), cua(nui, "SUB")];
      expect(be(tuyet, cao(nui))).toBe(1);
      expect(tuyet.length).toBeGreaterThanOrEqual(34);
      expect(tb(tuyet, 1)).toBeLessThan(tb(da, 1) - 2);
      expect(be(da, Math.max(...da.map((q) => q[1])))).toBeGreaterThanOrEqual(16);
      for (const i of [0, 1]) expect(da.filter((q) => q[2] === dai("SUB")[i]).length).toBeGreaterThanOrEqual(23); // prettier-ignore
      // 103: ba nến rời nhau, tầng trên hẹp hơn tầng dưới, đĩa vàng ở đáy
      const banh = lay(103);
      const lua = cua(banh, "GOLD").filter((q) => q[1] < cao(banh) + 2);
      expect(cum(lua)).toBe(3);
      expect(be(banh, cao(banh) + 4)).toBeGreaterThanOrEqual(11);
      expect(be(banh, cao(banh) + 7)).toBeGreaterThan(be(banh, cao(banh) + 4) + 3);
      const dia = cua(banh, "GOLD");
      expect(be(dia, Math.max(...dia.map((q) => q[1])))).toBeGreaterThanOrEqual(17);
      expect(cua(banh, "SUB").length).toBeGreaterThanOrEqual(46);
      // 104: một quả tròn liền khối có vệt sáng, đáy tối, cuống sẫm và lá vàng nhô trên quả
      const tao = lay(104);
      const qua = cua(tao, "SUB");
      expect(cum(cua(tao, "SUB", "WHITE", "GRIP"))).toBe(1);
      expect(qua.length).toBeGreaterThanOrEqual(116);
      expect(be(qua, Math.max(...qua.map((q) => q[1])))).toBeLessThan(
        Math.max(...qua.map((q) => be(qua, q[1]))),
      );
      expect(cua(tao, "WHITE").length).toBeGreaterThanOrEqual(5);
      expect(cua(tao, "GOLD").length).toBeGreaterThanOrEqual(10);
      expect(cao(cua(tao, "GRIP"))).toBeLessThan(cao(qua) - 1);
    }
  });
});

describe("khuôn mặt 99-102", () => {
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
        for (const m of MA_MAT_LO_21) {
          expect(cua(mat(S, m, d), "EYE").length + cua(mat(S, m, d), "GRIP", "GOLD", "LIP").length, `${m} ${d}`).toBeGreaterThan(0); // prettier-ignore
          expect(cua(mat(S, m, d, 1), "EYE"), `${m} ${d}`).toEqual([]);
          for (const q of [...mat(S, m, d), ...mat(S, m, d, 1)]) expect(ok.has(q[2])).toBe(true);
          expect(
            [...co(m)].filter((k) => !goc.has(k)),
            `mặt ${m} ${d}`,
          ).toEqual([]);
        }
      }
      for (const m of MA_MAT_LO_21) expect(mat(S, m, "up")).toEqual([]);
    },
  );

  it.each(CO)("%s: nét riêng: mũi heo / gấu trúc / răng nanh / mặt nạ sứ", (_i, S) => {
    const my = Math.round(S.headR * 0.62);
    // 99: mõm hồng một khối giữa mặt, đúng hai lỗ mũi sẫm rời nhau nằm trong mõm, hai má ửng
    const heo = mat(S, 99);
    const lo = heo.filter((q) => q[2] === dai("LIP")[3]);
    expect(lo).toHaveLength(2);
    expect(cum(lo)).toBe(2);
    expect(lo[0]![1]).toBe(lo[1]![1]);
    const mom = cua(heo, "LIP").filter((q) => Math.abs(q[0] + 0.5) < 4);
    expect(mom.length).toBeGreaterThanOrEqual(14);
    expect(mom.filter((q) => q[1] < lo[0]![1]).length).toBeGreaterThanOrEqual(4);
    expect(mom.filter((q) => q[1] > lo[0]![1]).length).toBeGreaterThanOrEqual(4);
    // 100: nền trắng, mỗi mắt một quầng sẫm ôm quanh, mũi sẫm, mắt vẫn theo màu người chơi
    const truc = mat(S, 100);
    expect(cua(truc, "WHITE").length).toBeGreaterThanOrEqual(84);
    for (const h of [-1, 1]) expect(cua(truc, "GRIP").filter((q) => (q[0] + 0.5) * h > 1).length, `quầng ${h}`).toBeGreaterThanOrEqual(8); // prettier-ignore
    expect(
      cua(truc, "GRIP").filter((q) => q[1] === my - 1 && Math.abs(q[0] + 0.5) < 1).length,
    ).toBe(2);
    expect(cua(truc, "EYE").length).toBeGreaterThanOrEqual(2);
    // nhắm mắt: vạch mí sáng ở cả hai bên, nằm trong quầng sẫm
    const mi100 = mat(S, 100, "down", 1).filter(
      (q) => q[1] >= 0 && q[1] <= 1 && q[2] === dai("WHITE")[2],
    );
    for (const h of [-1, 1]) expect(mi100.filter((q) => (q[0] + 0.5) * h > 0 && Math.abs(q[0] + 0.5) < S.headR * 0.8).length, `mí ${h}`).toBeGreaterThanOrEqual(2); // prettier-ignore
    // 101: mặt nhợt, miệng há sẫm có hai răng trắng rời nhau nằm trong khối miệng, vệt máu dưới miệng
    const ma = mat(S, 101);
    expect(cua(ma, "WHITE").length).toBeGreaterThanOrEqual(89);
    const ham = ma.filter((q) => q[2] === dai("LIP")[3]);
    const rang = ma.filter((q) => q[1] === my && q[2] === dai("WHITE")[0]);
    expect(rang).toHaveLength(2);
    expect(cum(rang)).toBe(2);
    expect(cum(ham)).toBe(1);
    for (const q of rang) expect(ham.some((k) => k[0] === q[0] && k[1] === q[1] - 1)).toBe(true);
    expect(ma.filter((q) => q[2] === dai("LIP")[1] && q[1] > my).length).toBeGreaterThanOrEqual(1);
    // 102: mặt nạ trắng kín cả mắt, mỗi bên một nét mắt cười cong lên giữa, má hồng, môi son
    const su = mat(S, 102);
    expect(cua(su, "EYE")).toEqual([]);
    expect(cua(su, "WHITE").length).toBeGreaterThanOrEqual(92);
    for (const h of [-1, 1]) {
      const m = cua(su, "GRIP").filter((q) => (q[0] + 0.5) * h > 0);
      const tren = Math.min(...m.map((q) => q[1]));
      expect(m.filter((q) => q[1] === tren).length, `mắt ${h}`).toBe(2);
      expect(m.filter((q) => q[1] === tren + 1).length, `đuôi mắt ${h}`).toBeGreaterThanOrEqual(2);
      expect(su.filter((q) => q[2] === dai("LIP")[0] && (q[0] + 0.5) * h > 1).length, `má ${h}`).toBeGreaterThanOrEqual(2); // prettier-ignore
    }
    expect(su.filter((q) => q[2] === dai("LIP")[2] && q[1] === my).length).toBe(2);
    // nhắm mắt không hở da ở ba mặt phủ phấn
    for (const m of [100, 101, 102]) {
      const phu = new Set(mat(S, m, "down", 1).map((q) => `${q[0]},${q[1]}`));
      expect(
        mat(S, m).filter((q) => !phu.has(`${q[0]},${q[1]}`)),
        `${m} nhắm`,
      ).toEqual([]);
    }
  });
});

describe("phụ kiện 83-86", () => {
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
              const moi = MA_PHU_KIEN_21.map((m: string) => ve(S, m, g, d, a, f)) as Diem[][];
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
              ].map((m) => ve(S, m, g, d, a, f)); // prettier-ignore
              const het = [...cu, ...moi].map((p) => JSON.stringify(p));
              expect(new Set(het).size).toBe(f ? 4 : 80);
              moi.forEach((p, i) => {
                const nhan = `${MA_PHU_KIEN_21[i]} ${g} ${d} ${a} ${f}`;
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

  it.each(CO)("%s: nét riêng: sóc con / sách bay / lá sen / ma nhỏ", (_i, S) => {
    const cao = (p: Diem[]) => Math.min(...p.map((q) => q[1]));
    const thap = (p: Diem[]) => Math.max(...p.map((q) => q[1]));
    for (const g of GENDERS)
      for (const d of DRAWN_DIRS) {
        const nhan = `${g} ${d}`;
        const J = skeleton(S, g, d, "idle", 0) as any;
        const nhip = (m: string) => [0, 1, 2, 3, 4, 5].map((f) => ve(S, m, g, d, "walk", f));
        for (const m of MA_PHU_KIEN_21)
          expect(new Set(nhip(m).map((p) => JSON.stringify(p))).size, `${m} ${nhan}: động theo nhịp`).toBeGreaterThan(1); // prettier-ignore
        const lung = d === "up" || d === "up_right";
        // 83: ngồi sát đất bên chân, đuôi to vươn cao hơn đầu; thấy mặt thì có bụng trắng và hạt dẻ
        const soc = ve(S, "83", g, d);
        expect(thap(soc), nhan).toBe(S.ground - 1);
        expect(cao(soc), nhan).toBeGreaterThan(J.hipC.y);
        expect(Math.abs(tb(soc, 0) - J.hipC.x), nhan).toBeGreaterThan(8);
        const long = cua(soc, "MAIN");
        expect(long.length, `${nhan}: lông`).toBeGreaterThanOrEqual(40);
        // hàng cao nhất là vòng cuộn của đuôi, tai thấp hơn hoặc ngang
        const duoi = long.filter((q) => q[1] === cao(long));
        expect(cum(duoi), `${nhan}: đuôi`).toBe(1);
        expect(duoi.length, `${nhan}: đuôi`).toBeGreaterThanOrEqual(4);
        expect(cua(soc, "WHITE").length > 0, `${nhan}: bụng`).toBe(!lung);
        expect(cua(soc, "SUB").length > 0, `${nhan}: hạt dẻ`).toBe(!lung);
        // con mắt: điểm sẫm có lông hai bên
        const oLong = new Set(cua(soc, "MAIN", "WHITE").map((q) => `${q[0]},${q[1]}`));
        const matSoc = cua(soc, "GRIP").filter((q) => q[1] < tb(soc, 1) + 1 && [[-1, 0], [1, 0], [0, -1]].every(([i, j]) => oLong.has(`${q[0] + i!},${q[1] + j!}`))); // prettier-ignore
        if (!lung)
          expect(matSoc.length, `${nhan}: mắt`).toBeGreaterThanOrEqual(d === "right" ? 1 : 2);
        // 84: hai trang trắng đối xứng quanh gáy, bìa màu ở dưới, trên hông; nhịp sau hai cánh trang đổi độ cao
        const sach = ve(S, "84", g, d);
        const [giay, bia] = [cua(sach, "WHITE"), cua(sach, "MAIN")];
        const gay = tb(cua(sach, "SUB"), 0);
        for (const h of [-1, 1]) expect(giay.filter((q) => (q[0] + 0.5 - gay) * h > 0).length, `${nhan}: trang ${h}`).toBeGreaterThanOrEqual(13); // prettier-ignore
        // gáy sách: một cột sẫm giữa hai trang, bìa màu ôm hai bên
        const gaySach = cua(sach, "GRIP").filter((q) => Math.abs(q[0] + 0.5 - gay) < 1 && giay.some((v) => v[1] === q[1])); // prettier-ignore
        expect(gaySach.length, `${nhan}: gáy`).toBeGreaterThanOrEqual(5);
        expect(bia.filter((q) => Math.abs(q[0] + 0.5 - gay) < 2 && gaySach.some((v) => v[1] === q[1])).length, `${nhan}: gáy`).toBeGreaterThanOrEqual(8); // prettier-ignore
        expect(tb(giay, 1), nhan).toBeLessThan(tb(bia, 1) - 1);
        expect(thap(sach), nhan).toBeLessThan(J.hipC.y);
        const canhSach = nhip("84").map((p) => {
          const w = cua(p, "WHITE");
          const mep = Math.min(...w.map((q) => q[0]));
          return (
            tb(
              w.filter((q) => q[0] <= mep + 1),
              1,
            ) - tb(w, 1)
          );
        });
        expect(Math.max(...canhSach) - Math.min(...canhSach), `${nhan} vỗ trang`).toBeGreaterThan(
          0.5,
        );
        // 85: lá dẹt rộng nằm sát đất dưới chân, mép tối, đoá sen có nhuỵ ở mép phải
        const la = ve(S, "85", g, d);
        const mat85 = cua(la, "MAIN");
        const [t85, p85] = [
          Math.min(...mat85.map((q) => q[0])),
          Math.max(...mat85.map((q) => q[0])),
        ];
        expect(p85 - t85, `${nhan} lá`).toBeGreaterThanOrEqual(20);
        expect(thap(mat85) - cao(mat85), nhan).toBeLessThan(10);
        expect(cao(mat85), nhan).toBeGreaterThan(S.ground - 7);
        expect(mat85.filter((q) => q[2] === dai("MAIN")[2]).length, `${nhan} mép lá`).toBeGreaterThanOrEqual(20); // prettier-ignore
        const sen = cua(la, "SUB");
        expect(sen.length, `${nhan} sen`).toBeGreaterThanOrEqual(24);
        expect(tb(sen, 0), nhan).toBeGreaterThan(J.hipC.x + 5);
        expect(cum(cua(la, "GOLD")), nhan).toBe(1);
        // 86: đầu tròn trắng, gấu lượn nhiều múi, lơ lửng trên hông; mắt miệng và má chỉ có khi thấy mặt
        const u = ve(S, "86", g, d);
        const than86 = cua(u, "MAIN");
        expect(than86.length, `${nhan} ma`).toBeGreaterThanOrEqual(51);
        expect(thap(u), nhan).toBeLessThan(J.hipC.y);
        expect(cum(than86.filter((q) => q[1] === thap(than86))), `${nhan} gấu`).toBe(3);
        expect(cua(u, "SUB").length, `${nhan} má`).toBe(lung ? 0 : 2);
        const [cx, cy] = [tb(than86, 0), cao(than86)];
        const lom = cua(u, "GRIP").filter(
          (q) => Math.abs(q[0] + 0.5 - cx) < 3 && q[1] > cy && q[1] < cy + 7,
        );
        if (lung) expect(lom, `${nhan} mặt`).toEqual([]);
        else expect(lom.length, `${nhan} mặt`).toBeGreaterThanOrEqual(8);
      }
  });
});

describe("ngoại hình vũ khí 88-91", () => {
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
      ];
      expect(new Set(het.map((m) => JSON.stringify(o(S, m)))).size).toBe(het.length);
      for (const m of MA_KIEM_LO_21) {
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

  it.each(CO)("%s: nét riêng: bánh mì / cây hành / mặt trời / bông tuyết", (_i, S) => {
    const luoi = (m: string) => o(S, m).filter((q) => q[0] > 3);
    const max = (p: Diem[], i: 0 | 1) => Math.max(...p.map((q) => q[i]));
    const min = (p: Diem[], i: 0 | 1) => Math.min(...p.map((q) => q[i]));
    const rong = (p: Diem[]) => max(p, 1) - min(p, 1) + 1;
    // 88: ổ dài bầu bĩnh, hai đầu tròn thu lại, ít nhất hai vết rạch sáng rời nhau
    const mi = luoi("88").filter((q) => cua([q], "MAIN", "SUB").length);
    const beMi = (x: number) => mi.filter((q) => q[0] === x).length;
    const bung = Math.max(...mi.map((q) => beMi(q[0])));
    expect(bung).toBeGreaterThanOrEqual(8);
    expect(beMi(max(mi, 0))).toBeLessThan(bung - 1);
    expect(cum(cua(mi, "SUB"))).toBeGreaterThanOrEqual(3);
    expect(cua(mi, "SUB").length).toBeGreaterThanOrEqual(12);
    // 89: thân trắng thon ở phía cán, lá xanh xoè ba nhánh ở mũi
    const hanh = o(S, "89").filter((q) => q[0] > 0);
    const [trang, xanh] = [cua(hanh, "WHITE"), cua(hanh, "MAIN")];
    expect(trang.length).toBeGreaterThanOrEqual(24);
    expect(xanh.length).toBeGreaterThanOrEqual(45);
    expect(tb(trang, 0)).toBeLessThan(tb(xanh, 0) - 4);
    expect(rong(xanh)).toBeGreaterThan(rong(trang) + 3);
    const nhanh = Array.from({ length: max(xanh, 0) }, (_, x) =>
      cum(xanh.filter((q) => q[0] === x)),
    );
    expect(Math.max(...nhanh)).toBe(3);
    // 90: đĩa tròn lõi trắng, tia màu cam toả đủ bốn phía và rời nhau
    const troi = luoi("90");
    const [dia, tia] = [cua(troi, "MAIN"), cua(troi, "SUB")];
    const loi = cua(troi, "WHITE");
    expect(cum(loi)).toBe(1);
    expect(dia.length).toBeGreaterThanOrEqual(40);
    const [cx, cy] = [tb(loi, 0), tb(loi, 1)];
    for (const h of [-1, 1]) for (const v of [-1, 1]) expect(tia.filter((q) => (q[0] + 0.5 - cx) * h > 1 && (q[1] + 0.5 - cy) * v > 1).length, `tia ${h} ${v}`).toBeGreaterThanOrEqual(1); // prettier-ignore
    expect(cum(tia)).toBeGreaterThanOrEqual(2);
    // 91: cánh trắng toả sáu hướng từ một tâm, có nhánh lam, giữa các cánh hở nền
    const bong = luoi("91").filter((q) => cua([q], "MAIN", "WHITE").length);
    const w = cua(bong, "WHITE");
    const [bx, by] = [(max(w, 0) + min(w, 0)) / 2 + 0.5, (max(w, 1) + min(w, 1)) / 2 + 0.5];
    const goc = new Set(
      w
        .filter((q) => Math.hypot(q[0] + 0.5 - bx, q[1] + 0.5 - by) > 4.5)
        .map(
          (q) => Math.round((Math.atan2(q[1] + 0.5 - by, q[0] + 0.5 - bx) / Math.PI) * 3 + 6) % 6,
        ),
    );
    expect(goc.size).toBe(6);
    expect(cua(bong, "MAIN").length).toBeGreaterThanOrEqual(16);
    expect(bong.length / (rong(bong) * (max(bong, 0) - min(bong, 0) + 1))).toBeLessThan(0.75);
  });
});

it("tờ lớp và thẻ đã commit đúng bằng đầu ra của mã; gói game chưa có tệp nào của lô", () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "lo-21-"));
  try {
    writeLo21(path.join(dir, "lop"));
    for (const S of SZ) {
      const [a, b] = [path.join(dir, "lop", S.id), repo(`docs/art/ngoai-hinh/lo-21/${S.id}`)];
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
    writeLo21TuLam(dir);
    const doc = (d: string) => JSON.parse(fs.readFileSync(path.join(d, "manifest.json"), "utf-8"));
    const [moi, cu] = [doc(dir), doc(repo("docs/art/tu-lam"))];
    const the = theLo21() as any[];
    expect(the.map((t) => t.ma)).toEqual([
      ...MA_TOC_LO_21.map((m: number) => `TOC-${m}`),
      ...MA_MAT_LO_21.map((m: number) => `MAT-${m}`),
      ...MA_PHU_KIEN_21.map((m) => `PK-${m}`),
      ...MA_KIEM_LO_21.map((m: string) => `VK-${m.padStart(2, "0")}`),
    ]);
    for (const t of the) {
      expect(cu.ma[t.ma]).toEqual(moi.ma[t.ma]);
      expect(t.chu_thich.length, t.ma).toBeLessThanOrEqual(200);
      expect(t.chu_thich).not.toContain("undefined");
      expect(
        fs
          .readFileSync(repo(`docs/art/tu-lam/${t.ma}/T.png`))
          .equals(fs.readFileSync(path.join(dir, t.ma, "T.png"))),
        `${t.ma} lệch: chạy node client/scripts/avatar/the-lo-21.mjs`,
      ).toBe(true);
    }
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
}, 60000);
