// Lô ngoại hình hai mươi bốn (QUYET_DINH_M3 mục 100.4, #2830): kiểu tóc 113-116, mặt 111-114, phụ kiện 95-98, ngoại hình vũ khí 100-103.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { COSMETICS } from "../../../shared/src/cosmetics";
import { composeFrame, LOOKS } from "./compose.mjs";
import { MA_MAT_MOI, MA_TOC_MOI } from "./dau-moi.mjs";
import { MA_MAT_MOI_2, MA_TOC_MOI_2 } from "./dau-moi-2.mjs";
import { DRAWN_DIRS, GENDERS, SHEET_ANIMS, writeLo24 } from "./gen-avatar.mjs";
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
import * as LO24 from "./lo-24.mjs";
import { MA_KIEM_LO_9, MA_MAT_LO_9, MA_PHU_KIEN_9, MA_TOC_LO_9 } from "./lo-9.mjs";
import { MA_MAT, matTile } from "./mat.mjs";
import { MA_PHU_KIEN_2, phuKienLayer2 } from "./phu-kien-2.mjs";
import { MA_PHU_KIEN_3 } from "./phu-kien-3.mjs";
import { SIZES, skeleton } from "./rig.mjs";
import { MA_SHOP } from "./shop.mjs";
import { theLo24, writeLo24TuLam } from "./the-lo-24.mjs";
import { MA_TOC, tocLay, tocSau, tocTruoc } from "./toc.mjs";

const { KIEM_LO_24, KIEM_LO_24_MAU, MA_KIEM_LO_24, MA_MAT_LO_24, MA_PHU_KIEN_24, MA_TOC_LO_24, PHU_KIEN_24, PHU_KIEN_24_MAU, TOC_LO_24 } = LO24 as any; // prettier-ignore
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
  expect(MA_TOC_LO_24).toEqual([113, 114, 115, 116]);
  expect(MA_KIEM_LO_24).toEqual(["100", "101", "102", "103"]);
  expect(Object.keys(KIEM_LO_24_MAU)).toEqual(MA_KIEM_LO_24);
  expect(MA_MAT_LO_24).toEqual([111, 112, 113, 114]);
  expect(MA_PHU_KIEN_24).toEqual(["95", "96", "97", "98"]);
  expect(Object.keys(PHU_KIEN_24_MAU)).toEqual(MA_PHU_KIEN_24);
  for (const [o, ds] of [
    ["hair", MA_TOC_LO_24],
    ["weaponSkin", MA_KIEM_LO_24.map(Number)],
    ["face", MA_MAT_LO_24],
    ["accessory", MA_PHU_KIEN_24.map(Number)],
  ] as const)
    for (const c of COSMETICS.filter((k) => k.slot === o)) expect(ds).not.toContain(c.code);
  for (const g of ["nam", "nu"])
    expect(Object.values(TOC_LO_24).filter((d: any) => d.cho === g)).toHaveLength(2);
  const id = [...Object.values(KIEM_LO_24), ...Object.values(PHU_KIEN_24)].map((d: any) => d.id);
  expect(new Set([...id, ...COSMETICS.map((c) => c.id)]).size).toBe(id.length + COSMETICS.length);
});

describe("kiểu tóc 113-116", () => {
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
      for (const m of MA_TOC_LO_24)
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
    for (const m of MA_TOC_LO_24) {
      const mon = (p: Diem[]) => rong(cua(p, "GOLD", "WHITE", "SUB").filter((q) => q[1] < -S.headR * 0.9)); // prettier-ignore
      const thang = mon(truoc(S, m));
      expect(mon(truoc(S, m, "down_right")), `${m} trước`).toBeGreaterThan(thang * 0.5);
      expect(mon(dau(S, tocLay(S, "up_right", 0, m))), `${m} sau`).toBeGreaterThan(thang * 0.5);
    }
  });

  it.each(CO)("%s: không kiểu nào che mắt của mặt nào", (_i, S) => {
    for (const d of ["down", "right"])
      for (const t of MA_TOC_LO_24) {
        const toc = new Set(truoc(S, t, d).map((q) => `${q[0]},${q[1]}`));
        for (const f of MAT_HET)
          for (const [x, y] of cua(dau(S, matTile(S, d, 0, f)), "EYE"))
            if ((f !== 9 || y > 0) && toc.has(`${x},${y}`)) expect.fail(`tóc ${t} mặt ${f} ${d}`);
      }
  });

  it.each(CO)("%s: nét riêng của từng kiểu", (_i, S) => {
    const cao = (p: Diem[]) => Math.min(...p.map((q) => q[1]));
    for (const lay of [(m: number) => truoc(S, m), (m: number) => sau(S, m)]) {
      const rongT = (p: Diem[]) => Math.max(...p.map((q) => q[0])) - Math.min(...p.map((q) => q[0])) + 1; // prettier-ignore
      // 113: quả bom sẫm có vệt sáng, đai màu dây, ngòi cong và tia lửa vàng ở trên cùng
      const bom = lay(113);
      const [vo, lua] = [cua(bom, "GRIP"), cua(bom, "GOLD")];
      expect(vo.length, "vỏ").toBeGreaterThanOrEqual(44);
      expect(cua(bom, "SUB").length, "đai").toBeGreaterThanOrEqual(20);
      expect(cua(bom, "WHITE").length, "vệt sáng").toBeGreaterThanOrEqual(6);
      expect(cao(lua), "tia lửa cao hơn ngòi").toBeLessThan(cao(vo));
      expect(rongT(vo.filter((q) => q[1] < cao(vo) + 2)), "ngòi mảnh").toBeLessThan(5);
      // 114: máy bay giấy chếch: mũi nhọn lệch một bên trên cùng, nếp màu dây chéo xuống, cánh sáng rộng hơn cánh khuất
      const mb = lay(114);
      const [canh, nep] = [cua(mb, "WHITE"), cua(mb, "SUB")];
      expect(nep.length, "nếp").toBeGreaterThanOrEqual(14);
      expect(rongT(nep), "nếp chéo").toBeGreaterThanOrEqual(6);
      const muiB = canh.filter((q) => q[1] < cao(canh) + 2);
      expect(cao(canh), "mũi vượt quá nếp").toBeLessThan(cao(nep) - 1);
      expect(rongT(muiB), "mũi nhọn").toBeLessThan(7);
      expect(Math.abs(tb(muiB, 0) - tb(canh, 0)), "mũi lệch").toBeGreaterThan(4);
      const sang = canh.filter((q) => q[2] === dai("WHITE")[0]);
      expect(sang.length, "cánh sáng").toBeGreaterThanOrEqual(24);
      const khuat = canh.filter((q) => q[2] === dai("WHITE")[2]); // không đếm viền sẫm quanh cánh
      expect(khuat.length, "cánh khuất").toBeGreaterThanOrEqual(12);
      expect(
        (tb(sang, 0) - tb(nep, 0)) * (tb(muiB, 0) - tb(canh, 0)),
        "cánh sáng phía đuôi",
      ).toBeLessThan(0);
      // 115: miếng dưa: ruột màu dây nhọn ở trên, hạt sẫm rời nhau, cùi trắng rồi vỏ vàng ở đáy
      const dua = lay(115);
      const [ruot, hat, cui, voD] = [cua(dua, "SUB"), cua(dua, "GRIP"), cua(dua, "WHITE"), cua(dua, "GOLD")]; // prettier-ignore
      expect(ruot.length, "ruột").toBeGreaterThanOrEqual(56);
      expect(cum(hat), "hạt").toBeGreaterThanOrEqual(5);
      expect(rongT(ruot.filter((q) => q[1] === cao(ruot)))).toBe(1);
      expect(tb(cui, 1)).toBeGreaterThan(tb(ruot, 1));
      expect(tb(voD, 1)).toBeGreaterThan(tb(cui, 1));
      expect(voD.length, "vỏ").toBeGreaterThanOrEqual(15);
      // 116: mái màu dây dốc, tường trắng có cửa sẫm và cửa sổ vàng, ống khói nhô ở một bên mái
      const nha = lay(116);
      const [mai, tuong, toi] = [cua(nha, "SUB"), cua(nha, "WHITE"), cua(nha, "GRIP")];
      expect(mai.length, "mái").toBeGreaterThanOrEqual(40);
      expect(tb(mai, 1)).toBeLessThan(tb(tuong, 1));
      expect(cua(nha, "GOLD")).toHaveLength(4);
      expect(cum(toi), "cửa và ống khói").toBe(2);
      expect(cao(toi), "ống khói").toBeLessThanOrEqual(cao(mai));
    }
  });
});

describe("khuôn mặt 111-114", () => {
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
        for (const m of MA_MAT_LO_24) {
          expect(cua(mat(S, m, d), "EYE").length + cua(mat(S, m, d), "GRIP", "GOLD", "LIP").length, `${m} ${d}`).toBeGreaterThan(0); // prettier-ignore
          expect(cua(mat(S, m, d, 1), "EYE"), `${m} ${d}`).toEqual([]);
          for (const q of [...mat(S, m, d), ...mat(S, m, d, 1)]) expect(ok.has(q[2])).toBe(true);
          expect(
            [...co(m)].filter((k) => !goc.has(k)),
            `mặt ${m} ${d}`,
          ).toEqual([]);
        }
      }
      for (const m of MA_MAT_LO_24) expect(mat(S, m, "up")).toEqual([]);
    },
  );

  it.each(CO)("%s: nét riêng: dấu môi / sao dán / mỏ vịt / bọt sữa", (_i, S) => {
    const my = Math.round(S.headR * 0.62);
    const max = (p: Diem[], i: 0 | 1) => Math.max(...p.map((q) => q[i]));
    const min = (p: Diem[], i: 0 | 1) => Math.min(...p.map((q) => q[i]));
    // 111: dấu môi chỉ in trên MỘT bên má
    const son = mat(S, 111);
    const dau1 = [-1, 1].map((h) => cua(son, "LIP").filter((q) => (q[0] + 0.5) * h > 1).length);
    expect(Math.max(...dau1), "dấu môi").toBeGreaterThanOrEqual(3);
    expect(Math.min(...dau1), "má kia").toBe(0);
    // 112: mỗi má một ngôi sao vàng có tâm đậm
    const sao = mat(S, 112);
    for (const h of [-1, 1]) {
      const g = cua(sao, "GOLD").filter((q) => (q[0] + 0.5) * h > 0);
      expect(g.length, `sao ${h}`).toBeGreaterThanOrEqual(3);
      expect(
        g.filter((q) => q[2] === dai("GOLD")[1]),
        `tâm ${h}`,
      ).toHaveLength(1);
    }
    // 113: mỏ vàng rộng hơn miệng thường, mép dưới sẫm, hai lỗ mũi trên mỏ
    const vit = mat(S, 113);
    const mo = cua(vit, "GOLD");
    expect(mo.length, "mỏ").toBeGreaterThanOrEqual(14);
    expect(max(mo, 0) - min(mo, 0)).toBeGreaterThanOrEqual(5);
    expect(
      tb(
        mo.filter((q) => q[2] === dai("GOLD")[2]),
        1,
      ),
    ).toBeGreaterThan(tb(mo, 1));
    expect(
      vit.filter((q) => q[2] === dai("GRIP")[3] && q[1] > 0 && q[1] < max(mo, 1)),
    ).toHaveLength(2);
    // 114: hai chùm bọt trắng hai bên, chót ngoài rủ xuống; giữa miệng hồng hở ra, không có dải trắng liền như hàm răng
    const thuong = new Set(mat(S, 1).map((q) => `${q[0]},${q[1]}`));
    const sua = mat(S, 114);
    const bot = cua(sua, "WHITE").filter((q) => q[1] > (S.id === "40x52" ? 1 : 2) || !thuong.has(`${q[0]},${q[1]}`)); // prettier-ignore
    for (const h of [-1, 1]) {
      const ben = bot.filter((q) => (q[0] + 0.5) * h > 1);
      expect(ben.length, `bọt ${h}`).toBeGreaterThanOrEqual(2);
    }
    expect(bot.filter((q) => Math.abs(q[0] + 0.5) < 1 && q[2] === dai("WHITE")[0]), "giữa môi").toEqual([]); // prettier-ignore
    // hai chùm không nối nhau dưới mũi, không chạm mắt
    const thapMat = max(cua(mat(S, 1), "EYE"), 1);
    expect(
      cua(sua, "WHITE").filter((q) => Math.abs(q[0] + 0.5) < 1),
      "vệt nối",
    ).toEqual([]);
    expect(min(bot, 1), "chạm mắt").toBeGreaterThan(thapMat);
    const moi = cua(sua, "LIP");
    expect(moi).toHaveLength(2);
    for (const q of moi) expect(q[1]).toBe(my);
    expect(max(bot, 1), "chót rủ").toBeGreaterThan(min(bot, 1));
  });
});

describe("phụ kiện 95-98", () => {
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
              const moi = MA_PHU_KIEN_24.map((m: string) => ve(S, m, g, d, a, f)) as Diem[][];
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
              ].map((m) => ve(S, m, g, d, a, f)); // prettier-ignore
              const het = [...cu, ...moi].map((p) => JSON.stringify(p));
              expect(new Set(het).size).toBe(f ? 4 : 92);
              moi.forEach((p, i) => {
                const nhan = `${MA_PHU_KIEN_24[i]} ${g} ${d} ${a} ${f}`;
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

  it.each(CO)("%s: nét riêng: heo con / mây mưa / vòng sao / ống tên", (_i, S) => {
    const cao = (p: Diem[]) => Math.min(...p.map((q) => q[1]));
    const thap = (p: Diem[]) => Math.max(...p.map((q) => q[1]));
    for (const g of GENDERS)
      for (const d of DRAWN_DIRS) {
        const nhan = `${g} ${d}`;
        const J = skeleton(S, g, d, "idle", 0) as any;
        const nhip = (m: string) => [0, 1, 2, 3, 4, 5].map((f) => ve(S, m, g, d, "walk", f));
        for (const m of MA_PHU_KIEN_24)
          expect(new Set(nhip(m).map((p) => JSON.stringify(p))).size, `${m} ${nhan}: động theo nhịp`).toBeGreaterThan(1); // prettier-ignore
        const lung = d === "up" || d === "up_right";
        // 95: heo con sát đất bên chân; thấy mặt thì có mũi màu phụ với hai lỗ, sau lưng thì có đuôi xoăn
        const heo = ve(S, "95", g, d);
        expect(thap(heo), nhan).toBe(S.ground - 1);
        expect(Math.abs(tb(heo, 0) - J.hipC.x), nhan).toBeGreaterThan(8);
        expect(cua(heo, "MAIN").length, `${nhan}: thân`).toBeGreaterThanOrEqual(35);
        const mui = cua(heo, "SUB");
        expect(mui.length, `${nhan}: mũi, đuôi`).toBeGreaterThanOrEqual(3);
        if (d === "down") expect(mui.length, `${nhan}: mũi to`).toBeGreaterThanOrEqual(8);
        if (lung) expect(new Set(mui.map((q) => q[1])).size, `${nhan}: đuôi xoăn`).toBe(3);
        // 96: mây cạnh đầu, giọt mưa rời nhau dưới mây và đổi chỗ theo nhịp
        const may = ve(S, "96", g, d);
        const [mayM, mua] = [cua(may, "MAIN", "WHITE"), cua(may, "SUB")];
        expect(mayM.length, `${nhan}: mây`).toBeGreaterThanOrEqual(50);
        expect(cum(mua), `${nhan}: giọt`).toBeGreaterThanOrEqual(5);
        expect(cao(mua), nhan).toBeGreaterThan(thap(mayM));
        expect(thap(may), nhan).toBeLessThan(J.hipC.y);
        const roi = nhip("96").map((p) => JSON.stringify(cua(p, "SUB").map((q) => [q[0], q[1] - cao(p)]))); // prettier-ignore
        expect(new Set(roi).size, `${nhan}: mưa rơi`).toBeGreaterThan(1);
        // 97: sao hai màu ở cả hai bên hông, trải thành vòng dẹt, xoay theo nhịp
        const vong = ve(S, "97", g, d);
        for (const h of [-1, 1]) expect(vong.filter((q) => (q[0] + 0.5 - J.hipC.x) * h > 8).length, `${nhan}: bên ${h}`).toBeGreaterThanOrEqual(18); // prettier-ignore
        for (const n of ["MAIN", "SUB"]) expect(cua(vong, n).length, `${nhan}: ${n}`).toBeGreaterThanOrEqual(21); // prettier-ignore
        expect(cum(vong), `${nhan}: sao rời`).toBeGreaterThanOrEqual(5);
        expect(thap(vong) - cao(vong), `${nhan}: dẹt`).toBeLessThan(18);
        const xoay = nhip("97").map((p) => JSON.stringify(p.map((q) => [q[0], q[1] - cao(p)])));
        expect(new Set(xoay).size, `${nhan}: xoay`).toBeGreaterThan(1);
        // 98: lông vũ đỏ và trắng nhô trên vai; nhìn từ sau thấy cả ống da viền vàng chéo xuống hông bên kia
        const ten = ve(S, "98", g, d);
        const longV = cua(ten, "SUB", "WHITE");
        expect(longV.length, `${nhan}: lông vũ`).toBeGreaterThanOrEqual(7);
        expect(tb(longV, 1), nhan).toBeLessThan(J.shC.y);
        if (d === "up") {
          const ong = cua(ten, "MAIN");
          expect(ong.length, `${nhan}: ống`).toBeGreaterThanOrEqual(75);
          expect(tb(ong.filter((q) => q[1] < tb(ong, 1)), 0), `${nhan}: chéo`).toBeGreaterThan(tb(ong.filter((q) => q[1] > tb(ong, 1)), 0) + 3); // prettier-ignore
          expect(cua(ten, "GOLD").length, `${nhan}: đai`).toBeGreaterThanOrEqual(20);
        }
      }
  });
});

describe("ngoại hình vũ khí 100-103", () => {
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
      ];
      expect(new Set(het.map((m) => JSON.stringify(o(S, m)))).size).toBe(het.length);
      for (const m of MA_KIEM_LO_24) {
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

  it.each(CO)("%s: nét riêng: pizza / con ky / đùi gà / xẻng", (_i, S) => {
    const max = (p: Diem[], i: 0 | 1) => Math.max(...p.map((q) => q[i]));
    const min = (p: Diem[], i: 0 | 1) => Math.min(...p.map((q) => q[i]));
    const rong = (p: Diem[]) => max(p, 1) - min(p, 1) + 1;
    // 100: vành nướng phía tay rộng nhất, thân phô mai thu nhọn về mũi, ba lát xúc xích rời nhau
    const pz = o(S, "100").filter((q) => q[0] > 0);
    const [phoMai, xx, vanh] = [cua(pz, "MAIN"), cua(pz, "SUB"), cua(pz, "GRIP").filter((q) => q[2] !== dai("GRIP")[3])]; // prettier-ignore
    expect(phoMai.length).toBeGreaterThanOrEqual(39);
    expect(vanh.length, "vành").toBeGreaterThanOrEqual(22);
    expect(rong(cua(pz, "GRIP"))).toBeGreaterThan(
      rong(phoMai.filter((q) => q[0] > min(phoMai, 0) + 2)),
    );
    expect(tb(vanh, 0)).toBeLessThan(min(phoMai, 0) + 1);
    expect(rong(phoMai.filter((q) => q[0] > max(phoMai, 0) - 2))).toBeLessThanOrEqual(3);
    expect(xx.length, "xúc xích").toBeGreaterThanOrEqual(17);
    expect(cum(xx)).toBeGreaterThanOrEqual(2);
    // 101: ky gỗ: đầu nhỏ, cổ thắt có hai vạch màu, bụng phình phía mũi
    const ky = o(S, "101").filter((q) => q[0] > 0);
    const [thanK, vach] = [cua(ky, "MAIN"), cua(ky, "SUB")];
    expect(thanK.length).toBeGreaterThanOrEqual(60);
    expect(cum(vach), "hai vạch").toBe(2);
    expect(rong(thanK.filter((q) => q[0] > max(vach, 0)))).toBeGreaterThan(rong(vach) + 1);
    expect(tb(vach, 0)).toBeLessThan(tb(thanK, 0));
    // 102: xương trắng mảnh phía tay, thịt phình tròn phía mũi có vệt mỡ sáng
    const dg = o(S, "102").filter((q) => q[0] > 0);
    const [thit, xuong, moB] = [cua(dg, "MAIN"), cua(dg, "WHITE"), cua(dg, "SUB")];
    expect(thit.length).toBeGreaterThanOrEqual(54);
    expect(xuong.length, "xương").toBeGreaterThanOrEqual(12);
    expect(tb(xuong, 0)).toBeLessThan(min(thit, 0) + 1);
    expect(rong(thit)).toBeGreaterThan(rong(xuong) + 3);
    expect(moB.length, "mỡ").toBeGreaterThanOrEqual(6);
    // 103: cán gỗ mảnh, lưỡi thép vuông vai có sống sẫm, thu nhọn ở mũi
    const xe = o(S, "103").filter((q) => q[0] > 0);
    const [luoi, can] = [cua(xe, "MAIN"), cua(xe, "SUB")];
    expect(luoi.length).toBeGreaterThanOrEqual(40);
    expect(can.length, "cán").toBeGreaterThanOrEqual(20);
    expect(rong(luoi.filter((q) => q[0] < min(luoi, 0) + 3))).toBeGreaterThan(rong(luoi.filter((q) => q[0] > max(luoi, 0) - 1)) + 1); // prettier-ignore
    expect(luoi.filter((q) => q[2] === dai("MAIN")[3] && Math.abs(q[1] + 0.5 - tb(luoi, 1)) < 1 && q[0] < max(luoi, 0) - 1).length, "sống").toBeGreaterThanOrEqual(6); // prettier-ignore
    expect(tb(can, 0)).toBeLessThan(min(luoi, 0));
  });
});

it("tờ lớp và thẻ đã commit đúng bằng đầu ra của mã; gói game chưa có tệp nào của lô", () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "lo-24-"));
  try {
    writeLo24(path.join(dir, "lop"));
    for (const S of SZ) {
      const [a, b] = [path.join(dir, "lop", S.id), repo(`docs/art/ngoai-hinh/lo-24/${S.id}`)];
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
    writeLo24TuLam(dir);
    const doc = (d: string) => JSON.parse(fs.readFileSync(path.join(d, "manifest.json"), "utf-8"));
    const [moi, cu] = [doc(dir), doc(repo("docs/art/tu-lam"))];
    const the = theLo24() as any[];
    expect(the.map((t) => t.ma)).toEqual([
      ...MA_TOC_LO_24.map((m: number) => `TOC-${m}`),
      ...MA_MAT_LO_24.map((m: number) => `MAT-${m}`),
      ...MA_PHU_KIEN_24.map((m) => `PK-${m}`),
      ...MA_KIEM_LO_24.map((m: string) => `VK-${m.padStart(2, "0")}`),
    ]);
    for (const t of the) {
      expect(cu.ma[t.ma]).toEqual(moi.ma[t.ma]);
      expect(t.chu_thich.length, t.ma).toBeLessThanOrEqual(200);
      expect(t.chu_thich).not.toContain("undefined");
      expect(
        fs
          .readFileSync(repo(`docs/art/tu-lam/${t.ma}/T.png`))
          .equals(fs.readFileSync(path.join(dir, t.ma, "T.png"))),
        `${t.ma} lệch: chạy node client/scripts/avatar/the-lo-24.mjs`,
      ).toBe(true);
    }
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
}, 60000);
