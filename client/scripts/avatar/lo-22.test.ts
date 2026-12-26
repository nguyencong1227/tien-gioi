// Lô ngoại hình hai mươi hai (QUYET_DINH_M3 mục 100.4, #2830): kiểu tóc 105-108, mặt 103-106, phụ kiện 87-90, ngoại hình vũ khí 92-95.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { COSMETICS } from "../../../shared/src/cosmetics";
import { composeFrame, LOOKS } from "./compose.mjs";
import { MA_MAT_MOI, MA_TOC_MOI } from "./dau-moi.mjs";
import { MA_MAT_MOI_2, MA_TOC_MOI_2 } from "./dau-moi-2.mjs";
import { DRAWN_DIRS, GENDERS, SHEET_ANIMS, writeLo22 } from "./gen-avatar.mjs";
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
import * as LO22 from "./lo-22.mjs";
import { MA_KIEM_LO_9, MA_MAT_LO_9, MA_PHU_KIEN_9, MA_TOC_LO_9 } from "./lo-9.mjs";
import { MA_MAT, matTile } from "./mat.mjs";
import { MA_PHU_KIEN_2, phuKienLayer2 } from "./phu-kien-2.mjs";
import { MA_PHU_KIEN_3 } from "./phu-kien-3.mjs";
import { SIZES, skeleton } from "./rig.mjs";
import { MA_SHOP } from "./shop.mjs";
import { theLo22, writeLo22TuLam } from "./the-lo-22.mjs";
import { MA_TOC, tocLay, tocSau, tocTruoc } from "./toc.mjs";

const { KIEM_LO_22, KIEM_LO_22_MAU, MA_KIEM_LO_22, MA_MAT_LO_22, MA_PHU_KIEN_22, MA_TOC_LO_22, PHU_KIEN_22, PHU_KIEN_22_MAU, TOC_LO_22 } = LO22 as any; // prettier-ignore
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
  expect(MA_TOC_LO_22).toEqual([105, 106, 107, 108]);
  expect(MA_KIEM_LO_22).toEqual(["92", "93", "94", "95"]);
  expect(Object.keys(KIEM_LO_22_MAU)).toEqual(MA_KIEM_LO_22);
  expect(MA_MAT_LO_22).toEqual([103, 104, 105, 106]);
  expect(MA_PHU_KIEN_22).toEqual(["87", "88", "89", "90"]);
  expect(Object.keys(PHU_KIEN_22_MAU)).toEqual(MA_PHU_KIEN_22);
  for (const [o, ds] of [
    ["hair", MA_TOC_LO_22],
    ["weaponSkin", MA_KIEM_LO_22.map(Number)],
    ["face", MA_MAT_LO_22],
    ["accessory", MA_PHU_KIEN_22.map(Number)],
  ] as const)
    for (const c of COSMETICS.filter((k) => k.slot === o)) expect(ds).not.toContain(c.code);
  for (const g of ["nam", "nu"])
    expect(Object.values(TOC_LO_22).filter((d: any) => d.cho === g)).toHaveLength(2);
  const id = [...Object.values(KIEM_LO_22), ...Object.values(PHU_KIEN_22)].map((d: any) => d.id);
  expect(new Set([...id, ...COSMETICS.map((c) => c.id)]).size).toBe(id.length + COSMETICS.length);
});

describe("kiểu tóc 105-108", () => {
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
      for (const m of MA_TOC_LO_22)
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
    for (const m of MA_TOC_LO_22) {
      const mon = (p: Diem[]) => rong(cua(p, "GOLD", "WHITE", "SUB").filter((q) => q[1] < -S.headR * 0.9)); // prettier-ignore
      const thang = mon(truoc(S, m));
      expect(mon(truoc(S, m, "down_right")), `${m} trước`).toBeGreaterThan(thang * 0.5);
      expect(mon(dau(S, tocLay(S, "up_right", 0, m))), `${m} sau`).toBeGreaterThan(thang * 0.5);
    }
  });

  it.each(CO)("%s: không kiểu nào che mắt của mặt nào", (_i, S) => {
    for (const d of ["down", "right"])
      for (const t of MA_TOC_LO_22) {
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
      // 105: ba quyển sách rời nhau: hai bìa màu dây kẹp một bìa vàng, trang trắng ở cả ba, quyển dưới rộng nhất
      const sach = lay(105);
      const trang = cua(sach, "WHITE");
      const hangTrang = [...new Set(trang.map((q) => q[1]))].sort((a, b) => a - b);
      expect(hangTrang).toHaveLength(3);
      for (const y of hangTrang) expect(be(trang, y)).toBeGreaterThanOrEqual(10);
      const vang = cua(sach, "GOLD");
      expect(vang.length).toBeGreaterThanOrEqual(26);
      const bia = cua(sach, "SUB");
      for (const h of [-1, 1]) expect(bia.filter((q) => (q[1] + 0.5 - tb(vang, 1)) * h > 1).length, `bìa ${h}`).toBeGreaterThanOrEqual(32); // prettier-ignore
      expect(be(sach, hangTrang[2]!)).toBeGreaterThan(be(sach, hangTrang[0]!));
      // 106: bát màu dây thu dần xuống đáy, mì vàng vun cao trên miệng bát, đôi đũa sẫm cắm chếch chìa cao bằng ngọn mì
      const mi = lay(106);
      const [bat, soi, dua] = [cua(mi, "SUB"), cua(mi, "GOLD"), cua(mi, "GRIP")];
      expect(new Set(dua.map((q) => q[1])).size, "đũa chếch").toBeGreaterThanOrEqual(5);
      expect(
        dua.filter((q) => q[1] === cao(dua)),
        "hai chiếc",
      ).toHaveLength(2);
      expect(cao(dua)).toBeLessThanOrEqual(cao(soi));
      expect(Math.max(...soi.map((q) => q[1]))).toBeLessThan(cao(bat));
      expect(soi.length).toBeGreaterThanOrEqual(30);
      expect(be(bat, Math.max(...bat.map((q) => q[1])))).toBeLessThan(be(mi, cao(bat) + 1) - 3);
      // 107: vịt vàng có con mắt sẫm, mỏ màu dây chìa ở đầu, ngồi trên dải sóng rộng
      const vit = lay(107);
      const [long, nuoc] = [cua(vit, "GOLD"), cua(vit, "SUB")];
      expect(long.length).toBeGreaterThanOrEqual(99);
      expect(cum(long)).toBe(1);
      expect(cua(vit, "GRIP")).toHaveLength(1);
      expect(nuoc.filter((q) => q[1] < cao(long) + 5).length, "mỏ").toBeGreaterThanOrEqual(7);
      expect(be(nuoc, Math.max(...nuoc.map((q) => q[1])))).toBeGreaterThanOrEqual(17);
      // 108: thân vàng hai sắc khía ô, chỏm lá màu dây xoè nhiều nhánh ở trên
      const dua8 = lay(108);
      const [la, ruot] = [cua(dua8, "SUB"), cua(dua8, "GOLD")];
      expect(tb(la, 1)).toBeLessThan(tb(ruot, 1) - 5);
      expect(cum(la.filter((q) => q[1] <= cao(la) + 1))).toBeGreaterThanOrEqual(3);
      for (const i of [0, 1]) expect(ruot.filter((q) => q[2] === dai("GOLD")[i]).length, `vân ${i}`).toBeGreaterThanOrEqual(20); // prettier-ignore
    }
  });
});

describe("khuôn mặt 103-106", () => {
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
        for (const m of MA_MAT_LO_22) {
          expect(cua(mat(S, m, d), "EYE").length + cua(mat(S, m, d), "GRIP", "GOLD", "LIP").length, `${m} ${d}`).toBeGreaterThan(0); // prettier-ignore
          expect(cua(mat(S, m, d, 1), "EYE"), `${m} ${d}`).toEqual([]);
          for (const q of [...mat(S, m, d), ...mat(S, m, d, 1)]) expect(ok.has(q[2])).toBe(true);
          expect(
            [...co(m)].filter((k) => !goc.has(k)),
            `mặt ${m} ${d}`,
          ).toEqual([]);
        }
      }
      for (const m of MA_MAT_LO_22) expect(mat(S, m, "up")).toEqual([]);
    },
  );

  it.each(CO)("%s: nét riêng: ngậm cá / hoa điền / ria vểnh / cún", (_i, S) => {
    const my = Math.round(S.headR * 0.62);
    const max = (p: Diem[], i: 0 | 1) => Math.max(...p.map((q) => q[i]));
    const min = (p: Diem[], i: 0 | 1) => Math.min(...p.map((q) => q[i]));
    // 103: con cá vàng nằm ngang miệng, một mắt sẫm bên phải, đuôi đỏ xoè cao thấp bên trái
    const ca = mat(S, 103);
    const than103 = cua(ca, "GOLD").filter((q) => q[1] >= my - 1);
    expect(than103.length).toBeGreaterThanOrEqual(8);
    expect(cum(than103)).toBe(1);
    const matCa = ca.filter((q) => q[2] === dai("GRIP")[3] && q[1] >= my - 1);
    expect(matCa).toHaveLength(1);
    expect(matCa[0]![0]).toBeGreaterThan(tb(than103, 0));
    const duoiCa = cua(ca, "LIP").filter((q) => q[0] < min(than103, 0));
    expect(duoiCa.length, "đuôi").toBeGreaterThanOrEqual(3);
    expect(max(duoiCa, 1) - min(duoiCa, 1), "đuôi").toBeGreaterThanOrEqual(1);
    // nhìn ngang vẫn còn thân vàng ở phía miệng, đuôi đỏ phía má
    const caN = mat(S, 103, "right");
    const [thanN, duoiN] = [cua(caN, "GOLD"), cua(caN, "LIP")];
    expect(thanN.length, "thân nhìn ngang").toBeGreaterThanOrEqual(3);
    expect(tb(thanN, 0), "đầu cá quay ra trước").toBeGreaterThan(tb(duoiN, 0) + 1);
    // 104: mỗi má một đoá hoa: nhuỵ vàng, cánh hồng vây quanh; thêm nhuỵ vàng ở trán
    const hoa = mat(S, 104);
    for (const h of [-1, 1]) {
      const nhuy = cua(hoa, "GOLD").filter((q) => q[1] > 1 && (q[0] + 0.5) * h > 1);
      expect(nhuy, `nhuỵ ${h}`).toHaveLength(1);
      const canh = cua(hoa, "LIP").filter((q) => Math.abs(q[0] - nhuy[0]![0]) + Math.abs(q[1] - nhuy[0]![1]) === 1); // prettier-ignore
      expect(canh.length, `cánh ${h}`).toBeGreaterThanOrEqual(2);
    }
    expect(cua(hoa, "GOLD").filter((q) => q[1] < 0).length, "trán").toBeGreaterThanOrEqual(2);
    // 105: ria sẫm rộng ngang mặt, hai đầu vểnh lên cao hơn sống ria ở cả hai bên
    const ria = cua(mat(S, 105), "GRIP");
    const song = ria.filter((q) => q[1] === my - 1);
    expect(song.length).toBeGreaterThanOrEqual(8);
    for (const h of [-1, 1]) expect(ria.filter((q) => q[1] < my - 1 && (q[0] + 0.5) * h > 2).length, `vểnh ${h}`).toBeGreaterThanOrEqual(2); // prettier-ignore
    // 106: đốm nâu chỉ ở một bên mắt, mõm trắng dưới mũi đen, lưỡi hồng; mắt vẫn theo màu người chơi
    const cun = mat(S, 106);
    const dom = cun.filter((q) => q[2] === dai("GRIP")[1]);
    expect(dom.length).toBeGreaterThanOrEqual(23);
    expect(new Set(dom.map((q) => Math.sign(q[0] + 0.5))).size).toBe(1);
    const mui = cun.filter((q) => q[2] === dai("GRIP")[3]);
    expect(mui.length).toBeGreaterThanOrEqual(4);
    const mom = cua(cun, "WHITE").filter((q) => q[1] >= my - 1);
    expect(mom.length).toBeGreaterThanOrEqual(10);
    expect(tb(mui, 1)).toBeLessThan(tb(mom, 1));
    expect(cua(cun, "LIP").filter((q) => q[1] > my).length, "lưỡi").toBeGreaterThanOrEqual(2);
    expect(cua(cun, "EYE").length).toBeGreaterThanOrEqual(2);
  });
});

describe("phụ kiện 87-90", () => {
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
              const moi = MA_PHU_KIEN_22.map((m: string) => ve(S, m, g, d, a, f)) as Diem[][];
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
              ].map((m) => ve(S, m, g, d, a, f)); // prettier-ignore
              const het = [...cu, ...moi].map((p) => JSON.stringify(p));
              expect(new Set(het).size).toBe(f ? 4 : 84);
              moi.forEach((p, i) => {
                const nhan = `${MA_PHU_KIEN_22[i]} ${g} ${d} ${a} ${f}`;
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

  it.each(CO)("%s: nét riêng: nhím con / cầu cá / vòng nấm / cánh lá", (_i, S) => {
    const cao = (p: Diem[]) => Math.min(...p.map((q) => q[1]));
    const thap = (p: Diem[]) => Math.max(...p.map((q) => q[1]));
    for (const g of GENDERS)
      for (const d of DRAWN_DIRS) {
        const nhan = `${g} ${d}`;
        const J = skeleton(S, g, d, "idle", 0) as any;
        const nhip = (m: string) => [0, 1, 2, 3, 4, 5].map((f) => ve(S, m, g, d, "walk", f));
        for (const m of MA_PHU_KIEN_22)
          expect(new Set(nhip(m).map((p) => JSON.stringify(p))).size, `${m} ${nhan}: động theo nhịp`).toBeGreaterThan(1); // prettier-ignore
        const lung = d === "up" || d === "up_right";
        // 87: sát đất bên chân, mép lưng tua tủa gai; thấy mặt thì có mặt kem và mắt sẫm
        const nhim = ve(S, "87", g, d);
        expect(thap(nhim), nhan).toBe(S.ground - 1);
        expect(Math.abs(tb(nhim, 0) - J.hipC.x), nhan).toBeGreaterThan(8);
        expect(cum(nhim.filter((q) => q[1] === cao(nhim))), `${nhan}: gai`).toBe(3);
        const gai = cua(nhim, "MAIN");
        for (const i of [0, 1]) expect(gai.filter((q) => q[2] === dai("MAIN")[i]).length, `${nhan}: lông ${i}`).toBeGreaterThanOrEqual(9); // prettier-ignore
        if (lung) expect(cua(nhim, "SUB"), nhan).toEqual([]);
        else expect(cua(nhim, "SUB").length, `${nhan}: mặt`).toBeGreaterThanOrEqual(18);
        // 88: quả cầu nước tròn, bên trong có cá cam một mắt sẫm, đốm loá; ở trên hông, đuôi cá quẫy theo nhịp
        const cau = ve(S, "88", g, d);
        const [rx, ry] = [0, 1].map((i) => Math.max(...cau.map((q) => q[i]!)) - Math.min(...cau.map((q) => q[i]!)) + 1); // prettier-ignore
        expect([rx, ry], nhan).toEqual([11, 11]);
        const ca = cua(cau, "SUB");
        expect(ca.length, `${nhan}: cá`).toBeGreaterThanOrEqual(17);
        expect(cum(ca), nhan).toBe(1);
        expect(cua(cau, "GRIP"), `${nhan}: mắt cá`).toHaveLength(1);
        expect(cua(cau, "WHITE").length, `${nhan}: loá`).toBeGreaterThanOrEqual(5);
        expect(thap(cau), nhan).toBeLessThan(J.hipC.y);
        const duoi = nhip("88").map((p) => {
          const c = cua(p, "SUB");
          const x = Math.min(...c.map((q) => q[0]));
          return tb(c.filter((q) => q[0] <= x), 1) - tb(c, 1); // prettier-ignore
        });
        expect(Math.max(...duoi) - Math.min(...duoi), `${nhan}: quẫy`).toBeGreaterThan(0.3);
        // 89: bốn cây nấm hai bên chân, mũ màu có chấm trắng, cuống sáng ở dưới mũ
        const nam = ve(S, "89", g, d);
        const mu = cua(nam, "MAIN");
        for (const h of [-1, 1]) {
          const ben = nam.filter((q) => (q[0] + 0.5 - J.hipC.x) * h > 0);
          expect(cua(ben, "MAIN").length, `${nhan}: mũ ${h}`).toBeGreaterThanOrEqual(14);
          expect(cua(ben, "WHITE").length, `${nhan}: chấm ${h}`).toBeGreaterThanOrEqual(5);
        }
        expect(cum(cua(nam, "SUB")), `${nhan}: cuống`).toBe(4);
        expect(tb(cua(nam, "SUB"), 1), nhan).toBeGreaterThan(tb(mu, 1) + 2);
        expect(cao(nam), nhan).toBeGreaterThan(S.ground - 11);
        // 90: cánh lá xoè ở lưng (ngang: một bên sau lưng), gân sáng chạy giữa phiến, không chạm đất
        const canh = ve(S, "90", g, d);
        const benCanh = d === "right" ? [-1] : [-1, 1];
        for (const h of benCanh) {
          const b = canh.filter((q) => (q[0] + 0.5 - J.shC.x) * h > 0);
          expect(cua(b, "MAIN").length, `${nhan}: lá ${h}`).toBeGreaterThanOrEqual(26);
          expect(cua(b, "SUB").length, `${nhan}: gân ${h}`).toBeGreaterThanOrEqual(11);
        }
        expect(thap(canh), nhan).toBeLessThan(S.ground - 8);
      }
  });
});

describe("ngoại hình vũ khí 92-95", () => {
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
      ];
      expect(new Set(het.map((m) => JSON.stringify(o(S, m)))).size).toBe(het.length);
      for (const m of MA_KIEM_LO_22) {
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

  it.each(CO)("%s: nét riêng: quả ớt / kem ốc quế / bàn chải / lông công", (_i, S) => {
    const max = (p: Diem[], i: 0 | 1) => Math.max(...p.map((q) => q[i]));
    const min = (p: Diem[], i: 0 | 1) => Math.min(...p.map((q) => q[i]));
    const rong = (p: Diem[]) => max(p, 1) - min(p, 1) + 1;
    // 92: thân đỏ thon cong về một phía, chót nhọn, vệt sáng, cuống xanh ở phía tay
    const ot = o(S, "92").filter((q) => q[0] > 0);
    const [do_ot, cuong] = [cua(ot, "MAIN"), cua(ot, "SUB")];
    expect(do_ot.length).toBeGreaterThanOrEqual(46);
    expect(cuong.length).toBeGreaterThanOrEqual(8);
    expect(tb(cuong, 0)).toBeLessThan(tb(do_ot, 0) - 4);
    expect(cua(ot, "WHITE").length).toBeGreaterThanOrEqual(4);
    const lung = (x: number) => tb(do_ot.filter((q) => Math.abs(q[0] - x) < 1), 1); // prettier-ignore
    const [x0, x1] = [min(do_ot, 0), max(do_ot, 0)];
    expect(lung(Math.round((x0 + x1) / 2)) - lung(x1), "cong").toBeGreaterThan(1.5);
    expect(do_ot.filter((q) => q[0] === x1).length).toBeLessThan(rong(do_ot) - 3);
    // 93: vỏ ốc quế vân ô thon về phía tay, viên kem tròn ở mũi rộng hơn vỏ, viên kẹo vàng trên chóp
    const kem = o(S, "93").filter((q) => q[0] > 0);
    const [vien, vo] = [cua(kem, "MAIN"), cua(kem, "SUB")];
    expect(vien.length).toBeGreaterThanOrEqual(50);
    expect(tb(vien, 0)).toBeGreaterThan(tb(vo, 0) + 4);
    for (const i of [0, 2]) expect(vo.filter((q) => q[2] === dai("SUB")[i]).length, `vân ${i}`).toBeGreaterThanOrEqual(8); // prettier-ignore
    const beVo = (x: number) => vo.filter((q) => q[0] === x).length;
    expect(Math.max(...vo.map((q) => beVo(q[0])))).toBeGreaterThan(beVo(min(vo, 0)) + 2);
    expect(max(cua(kem, "GOLD"), 0)).toBeGreaterThanOrEqual(max(vien, 0));
    // 94: lông trắng dựng MỘT bên đầu bàn chải, cán màu chạy suốt
    const chai = o(S, "94").filter((q) => q[0] > 0);
    const [longC, can] = [cua(chai, "WHITE"), cua(chai, "MAIN")];
    expect(longC.length).toBeGreaterThanOrEqual(24);
    expect(max(longC, 1)).toBeLessThan(min(can, 1));
    expect(max(can, 0) - min(can, 0)).toBeGreaterThan(max(longC, 0) - min(longC, 0) + 2);
    expect(min(longC, 0)).toBeGreaterThan(min(can, 0) + 1);
    // 95: phiến lông phình về phía mũi, mắt công ba vòng đồng tâm: sẫm, lam, vàng
    const cong = o(S, "95").filter((q) => q[0] > 0);
    const [to, vong1, vong2] = [cua(cong, "MAIN"), cua(cong, "SUB"), cua(cong, "GOLD")];
    expect(to.length).toBeGreaterThanOrEqual(52);
    expect(vong1.length).toBeGreaterThanOrEqual(8);
    const ngoai = vong2.filter((q) => q[0] > tb(vong1, 0) - 3);
    expect(ngoai.length).toBeGreaterThanOrEqual(10);
    expect(Math.abs(tb(ngoai, 1) - tb(vong1, 1))).toBeLessThan(1);
    expect(rong(to.filter((q) => q[0] > max(to, 0) - 9))).toBeGreaterThan(rong(to.filter((q) => q[0] < min(to, 0) + 3)) + 1); // prettier-ignore
  });
});

it("tờ lớp và thẻ đã commit đúng bằng đầu ra của mã; gói game chưa có tệp nào của lô", () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "lo-22-"));
  try {
    writeLo22(path.join(dir, "lop"));
    for (const S of SZ) {
      const [a, b] = [path.join(dir, "lop", S.id), repo(`docs/art/ngoai-hinh/lo-22/${S.id}`)];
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
    writeLo22TuLam(dir);
    const doc = (d: string) => JSON.parse(fs.readFileSync(path.join(d, "manifest.json"), "utf-8"));
    const [moi, cu] = [doc(dir), doc(repo("docs/art/tu-lam"))];
    const the = theLo22() as any[];
    expect(the.map((t) => t.ma)).toEqual([
      ...MA_TOC_LO_22.map((m: number) => `TOC-${m}`),
      ...MA_MAT_LO_22.map((m: number) => `MAT-${m}`),
      ...MA_PHU_KIEN_22.map((m) => `PK-${m}`),
      ...MA_KIEM_LO_22.map((m: string) => `VK-${m.padStart(2, "0")}`),
    ]);
    for (const t of the) {
      expect(cu.ma[t.ma]).toEqual(moi.ma[t.ma]);
      expect(t.chu_thich.length, t.ma).toBeLessThanOrEqual(200);
      expect(t.chu_thich).not.toContain("undefined");
      expect(
        fs
          .readFileSync(repo(`docs/art/tu-lam/${t.ma}/T.png`))
          .equals(fs.readFileSync(path.join(dir, t.ma, "T.png"))),
        `${t.ma} lệch: chạy node client/scripts/avatar/the-lo-22.mjs`,
      ).toBe(true);
    }
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
}, 60000);
