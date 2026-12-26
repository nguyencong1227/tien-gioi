// Lô ngoại hình mười bảy (QUYET_DINH_M3 mục 100.4, #2830): kiểu tóc 85-88, mặt 83-86, phụ kiện 67-70, ngoại hình vũ khí 72-75.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { COSMETICS } from "../../../shared/src/cosmetics";
import { composeFrame, LOOKS } from "./compose.mjs";
import { MA_MAT_MOI, MA_TOC_MOI } from "./dau-moi.mjs";
import { MA_MAT_MOI_2, MA_TOC_MOI_2 } from "./dau-moi-2.mjs";
import { DRAWN_DIRS, GENDERS, SHEET_ANIMS, writeLo17 } from "./gen-avatar.mjs";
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
import * as LO17 from "./lo-17.mjs";
import { MA_KIEM_LO_9, MA_MAT_LO_9, MA_PHU_KIEN_9, MA_TOC_LO_9 } from "./lo-9.mjs";
import { MA_MAT, matTile } from "./mat.mjs";
import { MA_PHU_KIEN_2, phuKienLayer2 } from "./phu-kien-2.mjs";
import { MA_PHU_KIEN_3 } from "./phu-kien-3.mjs";
import { SIZES, skeleton } from "./rig.mjs";
import { MA_SHOP } from "./shop.mjs";
import { theLo17, writeLo17TuLam } from "./the-lo-17.mjs";
import { MA_TOC, tocLay, tocSau, tocTruoc } from "./toc.mjs";

const { KIEM_LO_17, KIEM_LO_17_MAU, MA_KIEM_LO_17, MA_MAT_LO_17, MA_PHU_KIEN_17, MA_TOC_LO_17, PHU_KIEN_17, PHU_KIEN_17_MAU, TOC_LO_17 } = LO17 as any; // prettier-ignore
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
  expect(MA_TOC_LO_17).toEqual([85, 86, 87, 88]);
  expect(MA_KIEM_LO_17).toEqual(["72", "73", "74", "75"]);
  expect(Object.keys(KIEM_LO_17_MAU)).toEqual(MA_KIEM_LO_17);
  expect(MA_MAT_LO_17).toEqual([83, 84, 85, 86]);
  expect(MA_PHU_KIEN_17).toEqual(["67", "68", "69", "70"]);
  expect(Object.keys(PHU_KIEN_17_MAU)).toEqual(MA_PHU_KIEN_17);
  for (const [o, ds] of [
    ["hair", MA_TOC_LO_17],
    ["weaponSkin", MA_KIEM_LO_17.map(Number)],
    ["face", MA_MAT_LO_17],
    ["accessory", MA_PHU_KIEN_17.map(Number)],
  ] as const)
    for (const c of COSMETICS.filter((k) => k.slot === o)) expect(ds).not.toContain(c.code);
  for (const g of ["nam", "nu"])
    expect(Object.values(TOC_LO_17).filter((d: any) => d.cho === g)).toHaveLength(2);
  const id = [...Object.values(KIEM_LO_17), ...Object.values(PHU_KIEN_17)].map((d: any) => d.id);
  expect(new Set([...id, ...COSMETICS.map((c) => c.id)]).size).toBe(id.length + COSMETICS.length);
});

describe("kiểu tóc 85-88", () => {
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
      for (const m of MA_TOC_LO_17)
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
    for (const m of MA_TOC_LO_17) {
      const mon = (p: Diem[]) => rong(cua(p, "GOLD", "WHITE", "SUB").filter((q) => q[1] < -S.headR * 0.9)); // prettier-ignore
      const thang = mon(truoc(S, m));
      expect(mon(truoc(S, m, "down_right")), `${m} trước`).toBeGreaterThan(thang * 0.5);
      expect(mon(dau(S, tocLay(S, "up_right", 0, m))), `${m} sau`).toBeGreaterThan(thang * 0.5);
    }
  });

  it.each(CO)("%s: không kiểu nào che mắt của mặt nào", (_i, S) => {
    for (const d of ["down", "right"])
      for (const t of MA_TOC_LO_17) {
        const toc = new Set(truoc(S, t, d).map((q) => `${q[0]},${q[1]}`));
        for (const f of MAT_HET)
          for (const [x, y] of cua(dau(S, matTile(S, d, 0, f)), "EYE"))
            if ((f !== 9 || y > 0) && toc.has(`${x},${y}`)) expect.fail(`tóc ${t} mặt ${f} ${d}`);
      }
  });

  it.each(CO)("%s: nét riêng của từng kiểu", (_i, S) => {
    const cao = (p: Diem[]) => Math.min(...p.map((q) => q[1]));
    const hang = (p: Diem[], y: number) => p.filter((q) => q[1] === y).length;
    for (const [lay, huong] of [
      [(m: number) => truoc(S, m), 1],
      [(m: number) => sau(S, m), -1],
    ] as const) {
      // 85: nắp vàng rộng nằm trên thân màu dây, cửa lò sẫm có lửa vàng, khói trắng cao hơn nắp
      const [nap, lo, khoi] = [cua(lay(85), "GOLD"), cua(lay(85), "SUB"), cua(lay(85), "WHITE")];
      const vanh = nap.filter((q) => hang(nap, q[1]) >= 9);
      expect(vanh.length).toBeGreaterThanOrEqual(20);
      expect(cao(lo)).toBeGreaterThan(Math.max(...vanh.map((q) => q[1])));
      expect(cao(khoi)).toBeLessThan(cao(nap));
      expect(khoi.length).toBeGreaterThanOrEqual(9);
      const lua = nap.filter((q) => lo.some((v) => v[1] === q[1] && v[0] < q[0]) && lo.some((v) => v[1] === q[1] && v[0] > q[0])); // prettier-ignore
      expect(lua.length).toBeGreaterThanOrEqual(4);
      // 86: hai chỏm tai tách nhau trên cùng; phía trước hai mắt trắng có đồng tử, mỏ vàng ở giữa; phía sau trơn
      const cu = cua(lay(86), "SUB");
      expect(cum(cu.filter((q) => q[1] === cao(cu)))).toBe(2);
      const trang = cua(lay(86), "WHITE");
      const con = cua(lay(86), "GRIP").filter((q) => q[1] <= cao(cu) + 4 && Math.abs(q[0]) < 4);
      if (huong > 0) {
        expect(trang.length).toBeGreaterThanOrEqual(34);
        expect(cum(con)).toBe(2);
        const mo = cua(lay(86), "GOLD").filter((q) => q[1] <= cao(cu) + 5);
        expect(mo.length).toBeGreaterThanOrEqual(4);
        for (const q of mo) expect(Math.abs(q[0])).toBeLessThanOrEqual(1);
      } else expect([trang, con]).toEqual([[], []]);
      // 87: dọc giữa cầu vồng: màu dây -> vàng -> trắng rồi hở; hai chân cầu là hai đám mây
      const cau = lay(87);
      const day = cao(cua(cau, "SUB"));
      const doc = ["SUB", "GOLD", "WHITE"].map((k) => tb(cua(cau, k).filter((q) => q[0] === 0), 1)); // prettier-ignore
      expect(doc[0]!).toBeLessThan(doc[1]!);
      expect(doc[1]!).toBeLessThan(doc[2]!);
      expect(cua(cau, "SUB", "GOLD", "WHITE").filter((q) => q[1] === day + 6 && Math.abs(q[0]) < 2)).toEqual([]); // prettier-ignore
      const mep = cau.filter((q) => q[1] === day + 2).sort((a, b) => a[0] - b[0]);
      expect(cua([mep[0]!, mep.at(-1)!], "SUB")).toHaveLength(2);
      const may = cua(cau, "WHITE").filter((q) => q[1] >= day + 7);
      for (const h of [-1, 1]) expect(may.filter((q) => q[0] * h > 2).length).toBeGreaterThanOrEqual(16); // prettier-ignore
      expect(cum(may)).toBe(2);
      // 88: vỏ vàng hai sắc một bên, hai râu dựng tách nhau ở bên kia, thân trắng nối hai bên
      const oc = lay(88).map(([a, b, c]) => [(a + 0.5) * huong - 0.5, b, c] as Diem);
      const [vo, minh] = [cua(oc, "GOLD"), cua(oc, "WHITE")];
      expect(tb(vo, 0)).toBeGreaterThan(1);
      expect(vo.length).toBeGreaterThanOrEqual(55);
      for (const c of [0, 1]) expect(vo.filter((q) => q[2] === dai("GOLD")[c]).length).toBeGreaterThanOrEqual(18); // prettier-ignore
      const rau = minh.filter((q) => q[1] <= cao(vo) + 2);
      expect(cum(rau)).toBe(2);
      for (const q of rau) expect(q[0]).toBeLessThan(-3);
      expect(Math.max(...minh.map((q) => q[0])) - Math.min(...minh.map((q) => q[0]))).toBeGreaterThanOrEqual(14); // prettier-ignore
    }
  });
});

describe("khuôn mặt 83-86", () => {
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
        for (const m of MA_MAT_LO_17) {
          expect(cua(mat(S, m, d), "EYE").length + cua(mat(S, m, d), "GRIP", "GOLD", "LIP").length, `${m} ${d}`).toBeGreaterThan(0); // prettier-ignore
          expect(cua(mat(S, m, d, 1), "EYE"), `${m} ${d}`).toEqual([]);
          for (const q of [...mat(S, m, d), ...mat(S, m, d, 1)]) expect(ok.has(q[2])).toBe(true);
          expect(
            [...co(m)].filter((k) => !goc.has(k)),
            `mặt ${m} ${d}`,
          ).toEqual([]);
        }
      }
      for (const m of MA_MAT_LO_17) expect(mat(S, m, "up")).toEqual([]);
    },
  );

  it.each(CO)("%s: nét riêng: mắt tim / râu quai nón / mắt tiền / ngậm bánh", (_i, S) => {
    const my = Math.round(S.headR * 0.62);
    // 83: mỗi mắt một trái tim: hàng trên hai múi tách nhau, hàng giữa ba điểm, chót một điểm
    const tim = cua(mat(S, 83), "LIP").filter((q) => q[1] < my - 1);
    expect(cua(mat(S, 83), "EYE")).toEqual([]);
    expect(cum(tim)).toBe(2);
    for (const h of [-1, 1]) {
      const p = tim.filter((q) => (q[0] + 0.5) * h > 0);
      const y0 = Math.min(...p.map((q) => q[1]));
      expect([0, 1, 2].map((j) => p.filter((q) => q[1] === y0 + j).length)).toEqual([2, 3, 1]);
    }
    // 85: hai đồng tiền tám điểm vàng quanh một lỗ sẫm
    const tien = mat(S, 85);
    expect(cua(tien, "EYE")).toEqual([]);
    const lo = cua(tien, "GRIP");
    expect(lo).toHaveLength(2);
    for (const q of lo) expect(cua(tien, "GOLD").filter((v) => Math.max(Math.abs(v[0] - q[0]), Math.abs(v[1] - q[1])) === 1)).toHaveLength(8); // prettier-ignore
    // 83, 85: miệng cười, khoé cao hơn giữa miệng
    for (const m of [83, 85]) {
      const mieng = cua(mat(S, m), "LIP").filter((q) => q[1] >= my - 1 && q[2] === dai("LIP")[3]);
      const x = mieng.map((q) => q[0]);
      const khoe = mieng.filter((q) => q[0] === Math.min(...x) || q[0] === Math.max(...x));
      expect(khoe.length, `${m}`).toBe(2);
      expect(tb(khoe, 1), `${m}`).toBeLessThan(tb(mieng, 1));
    }
    // 84: râu màu tóc kín cằm và hai má, môi hở ở giữa, không lan lên trên mắt
    const rau = cua(mat(S, 84), "HAIR").filter((q) => q[1] >= my - 1);
    expect(rau.length).toBeGreaterThanOrEqual(14);
    for (const h of [-1, 1]) expect(rau.filter((q) => (q[0] + 0.5) * h > 2).length).toBeGreaterThanOrEqual(3); // prettier-ignore
    expect(rau.filter((q) => q[1] === my && Math.abs(q[0] + 0.5) <= 2)).toEqual([]);
    expect(cua(mat(S, 84), "LIP").length).toBeGreaterThanOrEqual(1);
    // 86: lát bánh giữa miệng: ruột nhạt nằm trong viền nâu
    const banh = cua(mat(S, 86), "GOLD");
    const ruot = banh.filter((q) => q[2] === dai("GOLD")[0]);
    expect(ruot.length).toBeGreaterThanOrEqual(6);
    expect(Math.abs(tb(banh, 0))).toBeLessThan(1);
    const bx = banh.map((q) => q[0]);
    for (const q of ruot) expect(q[0] > Math.min(...bx) && q[0] < Math.max(...bx)).toBe(true);
    expect(Math.min(...ruot.map((q) => q[1]))).toBeGreaterThan(Math.min(...banh.map((q) => q[1])));
  });
});

describe("phụ kiện 67-70", () => {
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
              const moi = MA_PHU_KIEN_17.map((m: string) => ve(S, m, g, d, a, f)) as Diem[][];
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
              ].map((m) => ve(S, m, g, d, a, f)); // prettier-ignore
              const het = [...cu, ...moi].map((p) => JSON.stringify(p));
              expect(new Set(het).size).toBe(f ? 4 : 64);
              moi.forEach((p, i) => {
                const nhan = `${MA_PHU_KIEN_17[i]} ${g} ${d} ${a} ${f}`;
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

  it.each(CO)("%s: nét riêng: cánh cụt / quạt giấy / bong bóng / lốc xoáy", (_i, S) => {
    const cao = (p: Diem[]) => Math.min(...p.map((q) => q[1]));
    const thap = (p: Diem[]) => Math.max(...p.map((q) => q[1]));
    for (const g of GENDERS)
      for (const d of DRAWN_DIRS) {
        const nhan = `${g} ${d}`;
        const J = skeleton(S, g, d, "idle", 0) as any;
        const nhip = (m: string) => [0, 1, 2, 3, 4, 5].map((f) => ve(S, m, g, d, "walk", f));
        for (const m of MA_PHU_KIEN_17)
          expect(new Set(nhip(m).map((p) => JSON.stringify(p))).size, `${m} ${nhan}: động theo nhịp`).toBeGreaterThan(1); // prettier-ignore
        // 67: đứng sát đất bên chân, bụng trắng và mỏ cam khi thấy mặt, nhìn sau chỉ còn lưng sẫm và chân cam
        const cut = ve(S, "67", g, d);
        const lung = d === "up" || d === "up_right";
        expect(cao(cut), nhan).toBeGreaterThan(J.hipC.y);
        expect(thap(cut), nhan).toBe(S.ground - 1);
        if (lung) expect(cua(cut, "WHITE"), nhan).toEqual([]);
        else expect(cua(cut, "WHITE").length, nhan).toBeGreaterThanOrEqual(42);
        expect(cua(cut, "SUB").filter((q) => q[1] < S.ground - 4).length, `${nhan}: mỏ`).toBe(lung ? 0 : 4); // prettier-ignore
        expect(Math.abs(tb(cut, 0) - J.hipC.x), nhan).toBeGreaterThan(8);
        if (d === "up") {
          // nhìn sau: đầu hẹp hơn hẳn thân, không thành khối vuông
          const hang = (y: number) => cut.filter((q) => q[1] === y).length;
          expect(hang(cao(cut) + 1), nhan).toBeLessThanOrEqual(Math.max(...cut.map((q) => hang(q[1]))) - 4); // prettier-ignore
        }
        // 68: hai cánh quạt chìa hai bên (nhìn ngang chỉ sau lưng), nan vàng, giấy có hoa trắng, viền ngoài màu phụ
        const quat = ve(S, "68", g, d);
        for (const h of d === "right" ? [-1] : [-1, 1]) {
          const p = quat.filter((q) => (q[0] + 0.5 - J.hipC.x) * h > 8);
          expect(cua(p, "GOLD").length, `${nhan} nan ${h}`).toBeGreaterThanOrEqual(15);
          expect(cua(p, "MAIN").length, `${nhan} giấy ${h}`).toBeGreaterThanOrEqual(17);
          expect(cua(p, "WHITE").length, `${nhan} hoa ${h}`).toBeGreaterThanOrEqual(3);
          const xa = (k: string) => Math.max(...cua(p, k).map((q) => (q[0] + 0.5 - J.hipC.x) * h));
          expect(xa("SUB"), `${nhan} viền ${h}`).toBeGreaterThan(xa("MAIN"));
        }
        if (d === "right")
          expect(
            quat.filter((q) => q[0] > J.hipC.x + 3),
            nhan,
          ).toEqual([]);
        // 69: nhiều bong bóng rời nhau, mỗi cái có đốm loá, lòng rỗng
        const bong = ve(S, "69", g, d);
        expect(cum(cua(bong, "MAIN")), `${nhan}: bong bóng`).toBeGreaterThanOrEqual(6);
        expect(cum(cua(bong, "WHITE")), `${nhan}: đốm loá`).toBeGreaterThanOrEqual(6);
        const bx = bong.map((q) => q[0]);
        const by = bong.map((q) => q[1]);
        const o = (Math.max(...bx) - Math.min(...bx) + 1) * (Math.max(...by) - Math.min(...by) + 1);
        expect(o / bong.length, nhan).toBeGreaterThan(5);
        expect(Math.max(...by) - Math.min(...by), nhan).toBeGreaterThanOrEqual(30);
        // 70: dưới hẹp trên rộng, hai màu xen kẽ, sát đất
        const loc = ve(S, "70", g, d);
        const beLoc = (a: number, b: number) => {
          const x = loc.filter((q) => q[1] >= S.ground - b && q[1] < S.ground - a).map((q) => q[0]);
          return Math.max(...x) - Math.min(...x) + 1;
        };
        expect(beLoc(9, 20), nhan).toBeGreaterThan(beLoc(0, 3) * 1.8);
        expect(thap(loc), nhan).toBe(S.ground - 1);
        for (const c of ["MAIN", "SUB", "WHITE"]) expect(cua(loc, c).length, `${nhan} ${c}`).toBeGreaterThanOrEqual(18); // prettier-ignore
      }
  });
});

describe("ngoại hình vũ khí 72-75", () => {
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
      ];
      expect(new Set(het.map((m) => JSON.stringify(o(S, m)))).size).toBe(het.length);
      for (const m of MA_KIEM_LO_17) {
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

  it.each(CO)("%s: nét riêng: pháo / lược / đồng hồ cát / nấm đỏ", (_i, S) => {
    const luoi = (m: string) => o(S, m).filter((q) => q[0] > 3);
    const max = (p: Diem[], i: 0 | 1) => Math.max(...p.map((q) => q[i]));
    const min = (p: Diem[], i: 0 | 1) => Math.min(...p.map((q) => q[i]));
    const rong = (p: Diem[]) => max(p, 1) - min(p, 1) + 1;
    // 72: ống đỏ thon có đai trắng, chóp vàng nhọn ở xa hơn ống và loe rộng hơn ống
    const phao = o(S, "72");
    const [ong, dai72] = [cua(phao, "MAIN"), cua(phao, "WHITE")];
    const chop = cua(phao, "GOLD").filter((q) => q[0] > max(ong, 0));
    expect(chop.length).toBeGreaterThanOrEqual(20);
    expect(rong(chop)).toBeGreaterThan(rong(ong));
    expect(rong(chop.filter((q) => q[0] === max(chop, 0)))).toBeLessThanOrEqual(2);
    expect(dai72.length).toBeGreaterThanOrEqual(12);
    expect([min(ong, 0) < min(dai72, 0), max(ong, 0) > max(dai72, 0)]).toEqual([true, true]);
    // 73: răng thưa chỉ ở một bên sống
    const luoc = luoi("73");
    const rang = [min(luoc, 1), max(luoc, 1)].map((y) => cum(cua(luoc, "MAIN").filter((q) => Math.abs(q[1] - y) <= 1))); // prettier-ignore
    expect(Math.max(...rang)).toBeGreaterThanOrEqual(3);
    expect(Math.min(...rang)).toBeLessThanOrEqual(1);
    // 74: hai nắp gỗ cùng bề rộng ở hai đầu, eo thắt ở giữa, hai bầu lộ thuỷ tinh, cát vàng chạy qua eo (N: bầu nhỏ toàn vàng giống cái cúp)
    const cat = o(S, "74");
    const be = (p: Diem[], x: number) => p.filter((q) => q[0] === x).length;
    const go = cua(cat, "SUB");
    const nap = [...new Set(go.map((q) => q[0]))].filter((x) => be(go, x) >= 9).sort((a, b) => a - b); // prettier-ignore
    const [gan, xa] = [nap[0]!, nap.at(-1)!];
    expect(xa - gan).toBeGreaterThanOrEqual(8);
    expect(be(go, gan)).toBe(be(go, xa));
    const long74 = cua(cat, "MAIN", "WHITE", "GOLD").filter((q) => q[0] > gan && q[0] < xa);
    const eo = Math.round((gan + xa) / 2);
    const hep = Math.min(...[-1, 0, 1].map((i) => be(long74, eo + i)));
    expect(hep).toBeLessThanOrEqual(4);
    for (const h of [-1, 1]) {
      const bau = long74.filter((q) => (q[0] - eo) * h > 0);
      expect(Math.max(...bau.map((q) => be(long74, q[0])))).toBeGreaterThan(hep + 2);
      expect(cua(bau, "MAIN", "WHITE").length).toBeGreaterThanOrEqual(h < 0 ? 6 : 2);
      expect(cua(bau, "GOLD").length).toBeGreaterThanOrEqual(3);
    }
    // 75: mũ đỏ rộng hơn cuống, từ ba đốm trắng rời nhau trên mũ
    const nam = luoi("75");
    const mu = cua(nam, "MAIN");
    expect(rong(mu)).toBeGreaterThan(rong(cua(nam, "SUB")) * 2);
    expect(tb(cua(nam, "SUB"), 0)).toBeLessThan(min(mu, 0));
    const dom = nam.filter((q) => q[2] === dai("WHITE")[0]);
    expect(cum(dom)).toBeGreaterThanOrEqual(4);
  });
});

it("tờ lớp và thẻ đã commit đúng bằng đầu ra của mã; gói game chưa có tệp nào của lô", () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "lo-17-"));
  try {
    writeLo17(path.join(dir, "lop"));
    for (const S of SZ) {
      const [a, b] = [path.join(dir, "lop", S.id), repo(`docs/art/ngoai-hinh/lo-17/${S.id}`)];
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
    writeLo17TuLam(dir);
    const doc = (d: string) => JSON.parse(fs.readFileSync(path.join(d, "manifest.json"), "utf-8"));
    const [moi, cu] = [doc(dir), doc(repo("docs/art/tu-lam"))];
    const the = theLo17() as any[];
    expect(the.map((t) => t.ma)).toEqual([
      ...MA_TOC_LO_17.map((m: number) => `TOC-${m}`),
      ...MA_MAT_LO_17.map((m: number) => `MAT-${m}`),
      ...MA_PHU_KIEN_17.map((m) => `PK-${m}`),
      ...MA_KIEM_LO_17.map((m: string) => `VK-${m.padStart(2, "0")}`),
    ]);
    for (const t of the) {
      expect(cu.ma[t.ma]).toEqual(moi.ma[t.ma]);
      expect(t.chu_thich.length, t.ma).toBeLessThanOrEqual(200);
      expect(t.chu_thich).not.toContain("undefined");
      expect(
        fs
          .readFileSync(repo(`docs/art/tu-lam/${t.ma}/T.png`))
          .equals(fs.readFileSync(path.join(dir, t.ma, "T.png"))),
        `${t.ma} lệch: chạy node client/scripts/avatar/the-lo-17.mjs`,
      ).toBe(true);
    }
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
}, 60000);
