// Lô ngoại hình hai mươi bảy (QUYET_DINH_M3 mục 100.4, #2830): kiểu tóc 125-128, mặt 123-126, phụ kiện 107-110, ngoại hình vũ khí 112-115.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { COSMETICS } from "../../../shared/src/cosmetics";
import { composeFrame, frameLayers, LOOKS } from "./compose.mjs";
import { MA_MAT_MOI, MA_TOC_MOI } from "./dau-moi.mjs";
import { MA_MAT_MOI_2, MA_TOC_MOI_2 } from "./dau-moi-2.mjs";
import { DRAWN_DIRS, GENDERS, SHEET_ANIMS, writeLo27 } from "./gen-avatar.mjs";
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
import { MA_KIEM_LO_26, MA_MAT_LO_26, MA_PHU_KIEN_26, MA_TOC_LO_26 } from "./lo-26.mjs";
import * as LO27 from "./lo-27.mjs";
import { MA_KIEM_LO_9, MA_MAT_LO_9, MA_PHU_KIEN_9, MA_TOC_LO_9 } from "./lo-9.mjs";
import { MA_MAT, matTile } from "./mat.mjs";
import { MA_PHU_KIEN_2, phuKienLayer2 } from "./phu-kien-2.mjs";
import { MA_PHU_KIEN_3 } from "./phu-kien-3.mjs";
import { SIZES, skeleton } from "./rig.mjs";
import { MA_SHOP } from "./shop.mjs";
import { theLo27, writeLo27TuLam } from "./the-lo-27.mjs";
import { MA_TOC, tocLay, tocSau, tocTruoc } from "./toc.mjs";

const { KIEM_LO_27, KIEM_LO_27_MAU, MA_KIEM_LO_27, MA_MAT_LO_27, MA_PHU_KIEN_27, MA_TOC_LO_27, PHU_KIEN_27, PHU_KIEN_27_MAU, TOC_LO_27 } = LO27 as any; // prettier-ignore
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
  expect(MA_TOC_LO_27).toEqual([125, 126, 127, 128]);
  expect(MA_KIEM_LO_27).toEqual(["112", "113", "114", "115"]);
  expect(Object.keys(KIEM_LO_27_MAU)).toEqual(MA_KIEM_LO_27);
  expect(MA_MAT_LO_27).toEqual([123, 124, 125, 126]);
  expect(MA_PHU_KIEN_27).toEqual(["107", "108", "109", "110"]);
  expect(Object.keys(PHU_KIEN_27_MAU)).toEqual(MA_PHU_KIEN_27);
  for (const [o, ds] of [
    ["hair", MA_TOC_LO_27],
    ["weaponSkin", MA_KIEM_LO_27.map(Number)],
    ["face", MA_MAT_LO_27],
    ["accessory", MA_PHU_KIEN_27.map(Number)],
  ] as const)
    for (const c of COSMETICS.filter((k) => k.slot === o)) expect(ds).not.toContain(c.code);
  for (const g of ["nam", "nu"])
    expect(Object.values(TOC_LO_27).filter((d: any) => d.cho === g)).toHaveLength(2);
  const id = [...Object.values(KIEM_LO_27), ...Object.values(PHU_KIEN_27)].map((d: any) => d.id);
  expect(new Set([...id, ...COSMETICS.map((c) => c.id)]).size).toBe(id.length + COSMETICS.length);
});

describe("kiểu tóc 125-128", () => {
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
      for (const m of MA_TOC_LO_27)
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
    for (const m of MA_TOC_LO_27) {
      const mon = (p: Diem[]) => rong(cua(p, "GOLD", "WHITE", "SUB").filter((q) => q[1] < -S.headR * 0.9)); // prettier-ignore
      const thang = mon(truoc(S, m));
      expect(mon(truoc(S, m, "down_right")), `${m} trước`).toBeGreaterThan(thang * 0.5);
      expect(mon(dau(S, tocLay(S, "up_right", 0, m))), `${m} sau`).toBeGreaterThan(thang * 0.5);
    }
  });

  it.each(CO)("%s: TOC-126: xoay người thì chùm sáng không nhảy bên ở góc chéo", (_i, S) => {
    const ben = (p: Diem[]) => Math.sign(tb(cua(p, "GOLD"), 0) - tb(cua(p, "WHITE"), 0));
    for (const d of ["down", "down_right", "right"]) expect(ben(truoc(S, 126, d)), d).toBe(1);
    for (const p of [sau(S, 126), dau(S, tocLay(S, "up_right", 0, 126))]) expect(ben(p)).toBe(-1);
  });

  it.each(CO)("%s: không kiểu nào che mắt của mặt nào", (_i, S) => {
    for (const d of ["down", "right"])
      for (const t of MA_TOC_LO_27) {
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
      const rongT = (p: Diem[]) => Math.max(...p.map((q) => q[0])) - Math.min(...p.map((q) => q[0])) + 1; // prettier-ignore
      const day = (p: Diem[]) => Math.max(...p.map((q) => q[1]));
      const truocMat = lay === LAY[0];
      // 125: quả anh đào màu dây trên chóp, kem trắng thon lên, vỏ bánh quế vàng rộng ở dưới
      const kem = lay(125);
      const [sua, banh, dao] = [cua(kem, "WHITE"), cua(kem, "GOLD"), cua(kem, "SUB")];
      expect(sua.length, "kem").toBeGreaterThanOrEqual(30);
      expect(banh.length, "bánh quế").toBeGreaterThanOrEqual(38);
      expect(dao.length, "anh đào").toBeGreaterThanOrEqual(8);
      expect(cao(dao)).toBeLessThan(cao(sua));
      expect(tb(banh, 1)).toBeGreaterThan(day(sua) - 1);
      expect(rongT(banh), "vỏ rộng hơn kem").toBeGreaterThan(rongT(sua));
      expect(new Set(banh.map((q) => q[2])).size, "vân quế").toBeGreaterThanOrEqual(3);
      // 126: thân khoang trắng xen màu dây, MỘT chùm sáng vàng loe ra một bên ngang khoang đèn (hai bên thì nhìn như cái nơ)
      const hd = lay(126);
      const [chum, vach, trang] = [cua(hd, "GOLD"), cua(hd, "SUB"), cua(hd, "WHITE")];
      const xh = tb(trang, 0);
      const hs = tb(chum, 0) > xh ? 1 : -1;
      expect(
        chum.filter((q) => (q[0] + 0.5 - xh) * hs < 0),
        "bên kia tối",
      ).toEqual([]);
      for (const h of [hs]) {
        const ben = chum.filter((q) => (q[0] + 0.5 - xh) * h > 0);
        const cot = (x: number) => ben.filter((q) => q[0] === x).length;
        const X = ben.map((q) => q[0]);
        const [xa, gan] = h > 0 ? [Math.max(...X), Math.min(...X)] : [Math.min(...X), Math.max(...X)]; // prettier-ignore
        expect(ben.length, `chùm sáng ${h}`).toBeGreaterThanOrEqual(17);
        expect(cot(xa), `loe ${h}`).toBeGreaterThan(cot(gan));
      }
      expect(vach.length, "vạch").toBeGreaterThanOrEqual(27);
      const x0 = Math.floor(xh);
      const doc = [...vach, ...trang].filter((q) => q[0] === x0).sort((a, b) => a[1] - b[1]);
      const doi = doc.filter((q, i) => i && (cua([q], "SUB").length > 0) !== (cua([doc[i - 1]!], "SUB").length > 0)); // prettier-ignore
      expect(doi.length, "khoang xen kẽ").toBeGreaterThanOrEqual(6);
      // 127: vỏ màu dây, hai chuông vàng ở hai góc trên, mặt trắng có hai kim (nhìn từ sau thì kín)
      const dh = lay(127);
      const [vo, chuong, mat] = [cua(dh, "SUB"), cua(dh, "GOLD"), cua(dh, "WHITE")];
      for (const h of [-1, 1]) expect(chuong.filter((q) => (q[0] + 0.5 - tb(vo, 0)) * h > 2).length, `chuông ${h}`).toBeGreaterThanOrEqual(5); // prettier-ignore
      expect(vo.length, "vỏ").toBeGreaterThanOrEqual(truocMat ? 28 : 58);
      if (truocMat) {
        expect(mat.length, "mặt số").toBeGreaterThanOrEqual(26);
        const kim = cua(dh, "GRIP").filter((q) => mat.some((p) => p[1] === q[1] && p[0] < q[0]) && mat.some((p) => p[1] === q[1] && p[0] > q[0])); // prettier-ignore
        expect(new Set(kim.map((q) => q[0])).size, "kim phút").toBeGreaterThanOrEqual(3);
        expect(new Set(kim.map((q) => q[1])).size, "kim giờ").toBeGreaterThanOrEqual(3);
      } else expect(mat, "lưng đồng hồ").toEqual([]);
      // 128: gà vàng trên vỏ trứng trắng mép răng cưa; thấy mặt thì có hai mắt và mỏ sẫm
      const ga = lay(128);
      const [long, trung] = [cua(ga, "GOLD"), cua(ga, "WHITE")];
      expect(long.length, "gà con").toBeGreaterThanOrEqual(30);
      expect(trung.length, "vỏ trứng").toBeGreaterThanOrEqual(33);
      expect(tb(long, 1)).toBeLessThan(tb(trung, 1) - 2);
      const mep = trung.filter((q) => long.some((p) => p[1] === q[1])).map((q) => q[1]);
      expect(new Set(mep).size, "mép nứt răng cưa").toBeGreaterThanOrEqual(2);
      const net = cua(ga, "GRIP").filter((q) => q[1] < cao(trung) + 1 && q[1] > cao(long));
      if (truocMat) expect(net.length, "mắt mỏ").toBeGreaterThanOrEqual(6);
      else expect(net, "gáy gà").toEqual([]);
    }
  });
});

describe("khuôn mặt 123-126", () => {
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
        for (const m of MA_MAT_LO_27) {
          expect(cua(mat(S, m, d), "EYE").length + cua(mat(S, m, d), "GRIP", "GOLD", "LIP").length, `${m} ${d}`).toBeGreaterThan(0); // prettier-ignore
          expect(cua(mat(S, m, d, 1), "EYE"), `${m} ${d}`).toEqual([]);
          for (const q of [...mat(S, m, d), ...mat(S, m, d, 1)]) expect(ok.has(q[2])).toBe(true);
          expect(
            [...co(m)].filter((k) => !goc.has(k)),
            `mặt ${m} ${d}`,
          ).toEqual([]);
        }
      }
      for (const m of MA_MAT_LO_27) expect(mat(S, m, "up")).toEqual([]);
    },
  );

  it.each(CO)("%s: nét riêng: khẩu trang mèo / má hồng / bịt mắt ngủ / phòng độc", (_i, S) => {
    const max = (p: Diem[], i: 0 | 1) => Math.max(...p.map((q) => q[i]));
    const min = (p: Diem[], i: 0 | 1) => Math.min(...p.map((q) => q[i]));
    const thuong = mat(S, 1);
    const moiY = min(cua(thuong, "LIP"), 1);
    // 123: khẩu trang trắng phủ kín nửa mặt dưới, mũi hồng nhỏ, miệng mèo xám hai bên trục (không nét sẫm: nhìn ra răng), không lên tới mắt
    const kt = mat(S, 123);
    const vai = cua(kt, "WHITE").filter((q) => q[1] >= moiY - 1);
    const meo = vai.filter((q) => q[2] === dai("WHITE")[2]);
    expect(cua(kt, "LIP").length, "mũi hồng").toBeLessThanOrEqual(2);
    expect(cua(kt, "LIP").length, "mũi hồng").toBeGreaterThanOrEqual(1);
    expect(cua(kt, "GRIP"), "không nét sẫm").toEqual([]);
    expect(vai.length, "khẩu trang").toBeGreaterThanOrEqual(S.W < 48 ? 15 : 24);
    expect(min(vai, 1), "dưới mắt").toBeGreaterThan(max(cua(thuong, "EYE"), 1));
    for (const h of [-1, 1]) expect(meo.filter((q) => (q[0] + 0.5) * h > 1).length, `miệng mèo ${h}`).toBeGreaterThanOrEqual(2); // prettier-ignore
    expect(
      meo.every((q) => q[1] >= moiY),
      "miệng",
    ).toBe(true);
    // 124: mỗi má một mảng hồng, nằm dưới mắt, không dính nhau, cân hai bên
    const mh = cua(mat(S, 124), "LIP").filter((q) => Math.abs(q[0] + 0.5) > 1.5);
    const [mt, mp] = [-1, 1].map((h) => mh.filter((q) => (q[0] + 0.5) * h > 0));
    expect(mt!.length, "má trái").toBeGreaterThanOrEqual(4);
    expect(mp!.length, "má phải").toBe(mt!.length);
    expect(min(mh, 1), "dưới mắt").toBeGreaterThan(max(cua(mat(S, 124), "EYE"), 1));
    // 125: dải hồng liền ngang che kín hai mắt, mỗi bên một mí nhắm trắng cong
    const bm = mat(S, 125);
    expect(cua(bm, "EYE"), "con ngươi bị che").toEqual([]);
    const dai125 = [...cua(bm, "LIP"), ...cua(bm, "WHITE")].filter((q) => q[1] < moiY - 1);
    for (const y of new Set(dai125.map((q) => q[1]))) {
      const X = dai125.filter((q) => q[1] === y).map((q) => q[0]);
      expect(Math.max(...X) - Math.min(...X) + 1, `dải liền hàng ${y}`).toBe(X.length);
      expect(X.length, `dải rộng hàng ${y}`).toBeGreaterThanOrEqual(10);
    }
    for (const h of [-1, 1]) {
      const mi = cua(bm, "WHITE").filter((q) => (q[0] + 0.5) * h > 0);
      expect(mi.length, `mí ${h}`).toBe(4);
      expect(mi.filter((q) => q[1] === max(mi, 1)).length, `mí cong ${h}`).toBe(2);
    }
    // 126: mặt nạ sẫm giữa, hai hộp lọc viền vàng lõi bạc hai bên
    const pd = mat(S, 126);
    expect(cua(pd, "GRIP").length, "mặt nạ").toBeGreaterThanOrEqual(10);
    for (const h of [-1, 1]) {
      // cỡ nhỏ hộp xám chấm vàng, cỡ lớn viền vàng lõi bạc
      const hop = cua(pd, "GOLD", "WHITE").filter((q) => (q[0] + 0.5) * h > 1 && q[1] >= moiY - 1);
      expect(hop.length, `hộp lọc ${h}`).toBeGreaterThanOrEqual(6);
      if (S.W < 48) expect(cua(hop, "GOLD").length, `chấm vàng ${h}`).toBeLessThanOrEqual(2);
      expect(cua(pd, "WHITE").filter((q) => (q[0] + 0.5) * h > 1 && q[1] >= moiY - 1).length, `lõi lọc ${h}`).toBeGreaterThanOrEqual(1); // prettier-ignore
    }
  });
});

describe("phụ kiện 107-110", () => {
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
              const moi = MA_PHU_KIEN_27.map((m: string) => ve(S, m, g, d, a, f)) as Diem[][];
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
              ].map((m) => ve(S, m, g, d, a, f)); // prettier-ignore
              const het = [...cu, ...moi].map((p) => JSON.stringify(p));
              expect(new Set(het).size).toBe(f ? 4 : 104);
              moi.forEach((p, i) => {
                const nhan = `${MA_PHU_KIEN_27[i]} ${g} ${d} ${a} ${f}`;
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

  it.each(CO)("%s: chéo sau: cầu tuyết, chuông gió không che bàn tay giơ lên khi bổ", (_i, S) => {
    for (const g of GENDERS)
      for (const m of ["108", "109"]) {
        const F = frameLayers(S, { ...LOOKS[g], phuKien: m }, "up_right", "cast_slam", 0) as any;
        const T = F.J.armR.hand;
        const p = diem(F.parts.accessory.layer.paint());
        const gan = Math.min(...p.map((q) => Math.hypot(q[0] - T.x, q[1] - T.y)));
        expect(gan, `${m} ${g}`).toBeGreaterThan(6);
      }
  });

  it.each(CO)("%s: nét riêng: gấu bông / cầu tuyết / chuông gió / khủng long con", (_i, S) => {
    const thap = (p: Diem[]) => Math.max(...p.map((q) => q[1]));
    for (const g of GENDERS)
      for (const d of DRAWN_DIRS) {
        const nhan = `${g} ${d}`;
        const J = skeleton(S, g, d, "idle", 0) as any;
        const nhip = (m: string) => [0, 1, 2, 3, 4, 5].map((f) => ve(S, m, g, d, "walk", f));
        for (const m of MA_PHU_KIEN_27)
          expect(new Set(nhip(m).map((p) => JSON.stringify(p))).size, `${m} ${nhan}: động theo nhịp`).toBeGreaterThan(1); // prettier-ignore
        const lung = d === "up" || d === "up_right";
        const cao = (p: Diem[]) => Math.min(...p.map((q) => q[1]));
        const khac = (m: string, r: string[]) => new Set(nhip(m).map((p) => {
          const [ax, ay] = [Math.min(...p.map((q) => q[0])), cao(p)];
          return cua(p, ...r).map((q) => `${q[0] - ax},${q[1] - ay}`).sort().join();
        })).size; // prettier-ignore
        // 107: gấu ngồi sát đất bên chân, yếm màu phụ ở bụng; từ sau không mõm không yếm; vẫy tay theo nhịp
        const gb = ve(S, "107", g, d);
        expect(thap(gb), nhan).toBeGreaterThanOrEqual(S.ground - 2);
        expect(Math.abs(tb(gb, 0) - J.hipC.x), nhan).toBeGreaterThan(8);
        expect(cua(gb, "MAIN").length, `${nhan}: gấu`).toBeGreaterThanOrEqual(30);
        if (lung) expect(cua(gb, "SUB", "WHITE"), `${nhan}: lưng gấu`).toEqual([]);
        else {
          expect(cua(gb, "SUB").length, `${nhan}: yếm`).toBeGreaterThanOrEqual(9);
          expect(cao(cua(gb, "WHITE")), `${nhan}: mõm trên yếm`).toBeLessThan(cao(cua(gb, "SUB")));
        }
        expect(khac("107", ["MAIN"]), `${nhan}: vẫy tay`).toBeGreaterThan(1);
        // 108: cây màu phụ trong bầu kính, tuyết phủ gốc, đế vàng dưới cùng, bông tuyết đổi chỗ
        const ct = ve(S, "108", g, d);
        const [kinh, cay, de] = [cua(ct, "MAIN"), cua(ct, "SUB"), cua(ct, "GOLD")];
        expect(kinh.length, `${nhan}: kính`).toBeGreaterThanOrEqual(13);
        expect(cay.length, `${nhan}: cây thông`).toBeGreaterThanOrEqual(9);
        expect(de.length, `${nhan}: đế`).toBeGreaterThanOrEqual(16);
        expect(cao(de), nhan).toBeGreaterThan(thap(cay));
        expect(khac("108", ["WHITE"]), `${nhan}: tuyết rơi`).toBeGreaterThan(1);
        expect(thap(ct), nhan).toBeLessThan(J.hipC.y);
        // 109: chén ở trên, ba ống vàng rời nhau, mảnh giấy màu phụ dưới cùng đung đưa
        const cg = ve(S, "109", g, d);
        const [chen, ong, giay] = [cua(cg, "MAIN"), cua(cg, "GOLD"), cua(cg, "SUB")];
        expect(chen.length, `${nhan}: chén`).toBeGreaterThanOrEqual(13);
        expect(cum(ong), `${nhan}: ba ống`).toBe(3);
        expect(cao(ong), nhan).toBeGreaterThan(thap(chen));
        expect(cao(giay), nhan).toBeGreaterThan(thap(ong));
        expect(khac("109", ["SUB"]), `${nhan}: đung đưa`).toBeGreaterThan(1);
        expect(thap(cg), nhan).toBeLessThan(J.hipC.y);
        // 110: khủng long sát đất bên chân, bụng trắng, gai màu phụ ở phía lưng, chân bước theo nhịp
        const kl = ve(S, "110", g, d);
        const [da, gai, bung] = [cua(kl, "MAIN"), cua(kl, "SUB"), cua(kl, "WHITE")];
        expect(thap(kl), nhan).toBeGreaterThanOrEqual(S.ground - 2);
        expect(da.length, `${nhan}: thân`).toBeGreaterThanOrEqual(40);
        expect(bung.length, `${nhan}: bụng`).toBeGreaterThanOrEqual(10);
        expect(gai.length, `${nhan}: gai`).toBe(3);
        expect(Math.max(...gai.map((q) => q[0])), `${nhan}: gai sau lưng`).toBeLessThan(tb(bung, 0) - 2); // prettier-ignore
        expect(khac("110", ["GRIP"]), `${nhan}: bước`).toBeGreaterThan(1);
      }
  });
});

describe("ngoại hình vũ khí 112-115", () => {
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
        ...MA_KIEM_LO_27,
      ];
      expect(new Set(het.map((m) => JSON.stringify(o(S, m)))).size).toBe(het.length);
      for (const m of MA_KIEM_LO_27) {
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

  it.each(CO)("%s: nét riêng: thước kẻ / kéo / kèn đồng / muỗng", (_i, S) => {
    const max = (p: Diem[], i: 0 | 1) => Math.max(...p.map((q) => q[i]));
    const min = (p: Diem[], i: 0 | 1) => Math.min(...p.map((q) => q[i]));
    const rong = (p: Diem[]) => max(p, 1) - min(p, 1) + 1;
    // 112: bản phẳng đều từ gốc tới mũi, vạch màu phụ chỉ ở một bên, dài ngắn xen nhau
    const th = o(S, "112").filter((q) => q[0] > 0);
    const [ban, vach] = [cua(th, "MAIN"), cua(th, "SUB").filter((q) => q[0] > min(cua(th, "MAIN"), 0))]; // prettier-ignore
    expect(ban.length, "bản thước").toBeGreaterThanOrEqual(63);
    expect(rong(ban), "bề bản").toBe(6);
    const cotV = [...new Set(vach.map((q) => q[0]))].map((x) => vach.filter((q) => q[0] === x).length); // prettier-ignore
    expect(cotV.length, "số vạch").toBeGreaterThanOrEqual(6);
    expect(new Set(cotV).size, "vạch dài ngắn").toBe(2);
    expect(
      vach.every((q) => q[1] >= 0),
      "vạch một bên",
    ).toBe(true);
    // 113: hai vòng tay cầm hở lòng, chốt vàng, hai lưỡi trắng tách nhau ở mũi
    const ke = o(S, "113").filter((q) => q[0] > 0);
    const [vong, chot, luoi] = [cua(ke, "SUB"), cua(ke, "GOLD").filter((q) => q[0] > 4), cua(ke, "WHITE")]; // prettier-ignore
    expect(vong.length, "tay cầm").toBeGreaterThanOrEqual(38);
    expect(rong(vong), "hai vòng").toBeGreaterThanOrEqual(10);
    // mỗi bên có một ô trống nằm lọt trong vòng (bốn phía đều có điểm)
    const oK = new Set(ke.map((q) => `${q[0]},${q[1]}`));
    const co = (x: number, y: number, i: number, j: number) => [1, 2, 3, 4].some((n) => oK.has(`${x + i * n},${y + j * n}`)); // prettier-ignore
    for (const h of [-1, 1]) {
      let ho = 0;
      for (let x = 1; x < 12; x++)
        for (let y = h > 0 ? 0 : -7; y < (h > 0 ? 7 : 0); y++)
          if (!oK.has(`${x},${y}`) && co(x, y, 1, 0) && co(x, y, -1, 0) && co(x, y, 0, 1) && co(x, y, 0, -1)) ho++; // prettier-ignore
      expect(ho, `lòng vòng ${h}`).toBeGreaterThanOrEqual(1);
    }
    expect(chot.length, "chốt").toBeGreaterThanOrEqual(4);
    expect(tb(vong, 0)).toBeLessThan(tb(chot, 0));
    expect(tb(chot, 0)).toBeLessThan(tb(luoi, 0));
    const muiK = luoi.filter((q) => q[0] > max(luoi, 0) - 2);
    expect(cum(muiK), "hai lưỡi hé").toBe(2);
    // 114: ống mảnh, ba phím một bên, loa ở mũi loe gấp đôi ống
    const kd = o(S, "114").filter((q) => q[0] > 0);
    const [dong, phim] = [cua(kd, "MAIN"), cua(kd, "WHITE")];
    const loa = dong.filter((q) => q[0] > max(dong, 0) - 3);
    const ongK = dong.filter((q) => q[0] < min(dong, 0) + 3);
    expect(rong(loa), "loa loe").toBeGreaterThanOrEqual(rong(ongK) + 6);
    expect(new Set(phim.map((q) => q[0])).size, "ba phím").toBeGreaterThanOrEqual(3); // prettier-ignore
    const nut = [...phim, ...cua(kd, "SUB")];
    expect(nut.every((q) => q[1] < 0), "phím một bên").toBe(true); // prettier-ignore
    // 115: cán mảnh, lòng muỗng rộng ở mũi, bo hai đầu, lõm sẫm ở giữa vành sáng
    const mu = cua(o(S, "115").filter((q) => q[0] > 0), "MAIN"); // prettier-ignore
    const long = mu.filter((q) => q[0] > max(mu, 0) - 7);
    const canM = mu.filter((q) => q[0] < min(mu, 0) + 2);
    expect(rong(long), "lòng muỗng").toBeGreaterThanOrEqual(rong(canM) + 2);
    expect(rong(long.filter((q) => q[0] === max(long, 0))), "đầu bo").toBeLessThan(rong(long));
    const lom = long.filter((q) => dai("MAIN").indexOf(q[2]) === 1 || dai("MAIN").indexOf(q[2]) === 2); // prettier-ignore
    expect(lom.length, "lõm").toBeGreaterThanOrEqual(6);
    expect(Math.abs(tb(lom, 0) - tb(long, 0)), "lõm ở giữa").toBeLessThan(1.5);
  });
});

it("tờ lớp và thẻ đã commit đúng bằng đầu ra của mã; gói game chưa có tệp nào của lô", () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "lo-27-"));
  try {
    writeLo27(path.join(dir, "lop"));
    for (const S of SZ) {
      const [a, b] = [path.join(dir, "lop", S.id), repo(`docs/art/ngoai-hinh/lo-27/${S.id}`)];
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
    writeLo27TuLam(dir);
    const doc = (d: string) => JSON.parse(fs.readFileSync(path.join(d, "manifest.json"), "utf-8"));
    const [moi, cu] = [doc(dir), doc(repo("docs/art/tu-lam"))];
    const the = theLo27() as any[];
    expect(the.map((t) => t.ma)).toEqual([
      ...MA_TOC_LO_27.map((m: number) => `TOC-${m}`),
      ...MA_MAT_LO_27.map((m: number) => `MAT-${m}`),
      ...MA_PHU_KIEN_27.map((m) => `PK-${m}`),
      ...MA_KIEM_LO_27.map((m: string) => `VK-${m.padStart(2, "0")}`),
    ]);
    for (const t of the) {
      expect(cu.ma[t.ma]).toEqual(moi.ma[t.ma]);
      expect(t.chu_thich.length, t.ma).toBeLessThanOrEqual(200);
      expect(t.chu_thich).not.toContain("undefined");
      expect(
        fs
          .readFileSync(repo(`docs/art/tu-lam/${t.ma}/T.png`))
          .equals(fs.readFileSync(path.join(dir, t.ma, "T.png"))),
        `${t.ma} lệch: chạy node client/scripts/avatar/the-lo-27.mjs`,
      ).toBe(true);
    }
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
}, 60000);
