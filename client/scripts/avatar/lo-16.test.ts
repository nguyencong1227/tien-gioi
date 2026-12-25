// Lô ngoại hình mười sáu (QUYET_DINH_M3 mục 100.4, #2830): kiểu tóc 81-84, mặt 79-82, phụ kiện 63-66, ngoại hình vũ khí 68-71.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { COSMETICS } from "../../../shared/src/cosmetics";
import { composeFrame, LOOKS } from "./compose.mjs";
import { MA_MAT_MOI, MA_TOC_MOI } from "./dau-moi.mjs";
import { MA_MAT_MOI_2, MA_TOC_MOI_2 } from "./dau-moi-2.mjs";
import { DRAWN_DIRS, GENDERS, SHEET_ANIMS, writeLo16 } from "./gen-avatar.mjs";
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
import * as LO16 from "./lo-16.mjs";
import { MA_KIEM_LO_9, MA_MAT_LO_9, MA_PHU_KIEN_9, MA_TOC_LO_9 } from "./lo-9.mjs";
import { MA_MAT, matTile } from "./mat.mjs";
import { MA_PHU_KIEN_2, phuKienLayer2 } from "./phu-kien-2.mjs";
import { MA_PHU_KIEN_3 } from "./phu-kien-3.mjs";
import { SIZES, skeleton } from "./rig.mjs";
import { MA_SHOP } from "./shop.mjs";
import { theLo16, writeLo16TuLam } from "./the-lo-16.mjs";
import { MA_TOC, tocLay, tocSau, tocTruoc } from "./toc.mjs";

const { KIEM_LO_16, KIEM_LO_16_MAU, MA_KIEM_LO_16, MA_MAT_LO_16, MA_PHU_KIEN_16, MA_TOC_LO_16, PHU_KIEN_16, PHU_KIEN_16_MAU, TOC_LO_16 } = LO16 as any; // prettier-ignore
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
  expect(MA_TOC_LO_16).toEqual([81, 82, 83, 84]);
  expect(MA_KIEM_LO_16).toEqual(["68", "69", "70", "71"]);
  expect(Object.keys(KIEM_LO_16_MAU)).toEqual(MA_KIEM_LO_16);
  expect(MA_MAT_LO_16).toEqual([79, 80, 81, 82]);
  expect(MA_PHU_KIEN_16).toEqual(["63", "64", "65", "66"]);
  expect(Object.keys(PHU_KIEN_16_MAU)).toEqual(MA_PHU_KIEN_16);
  for (const [o, ds] of [
    ["hair", MA_TOC_LO_16],
    ["weaponSkin", MA_KIEM_LO_16.map(Number)],
    ["face", MA_MAT_LO_16],
    ["accessory", MA_PHU_KIEN_16.map(Number)],
  ] as const)
    for (const c of COSMETICS.filter((k) => k.slot === o)) expect(ds).not.toContain(c.code);
  for (const g of ["nam", "nu"])
    expect(Object.values(TOC_LO_16).filter((d: any) => d.cho === g)).toHaveLength(2);
  const id = [...Object.values(KIEM_LO_16), ...Object.values(PHU_KIEN_16)].map((d: any) => d.id);
  expect(new Set([...id, ...COSMETICS.map((c) => c.id)]).size).toBe(id.length + COSMETICS.length);
});

describe("kiểu tóc 81-84", () => {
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
      for (const m of MA_TOC_LO_16)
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
    for (const m of MA_TOC_LO_16) {
      const mon = (p: Diem[]) => rong(cua(p, "GOLD", "WHITE", "SUB").filter((q) => q[1] < -S.headR * 0.9)); // prettier-ignore
      const thang = mon(truoc(S, m));
      expect(mon(truoc(S, m, "down_right")), `${m} trước`).toBeGreaterThan(thang * 0.5);
      expect(mon(dau(S, tocLay(S, "up_right", 0, m))), `${m} sau`).toBeGreaterThan(thang * 0.5);
    }
  });

  it.each(CO)("%s: không kiểu nào che mắt của mặt nào", (_i, S) => {
    for (const d of ["down", "right"])
      for (const t of MA_TOC_LO_16) {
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
      // 81: chuôi trên cùng, chắn tay vàng rộng ở giữa, lưỡi trắng ba điểm cắm xuống dưới chắn tay
      const [vang, luoi] = [cua(lay(81), "GOLD"), cua(lay(81), "WHITE")];
      const chan = vang.filter((q) => hang(vang, q[1]) >= 8);
      expect(new Set(chan.map((q) => q[1])).size).toBe(2);
      expect(cao(luoi)).toBeGreaterThan(Math.max(...chan.map((q) => q[1])));
      expect(cao(cua(lay(81), "SUB"))).toBeLessThan(cao(chan));
      expect(luoi.length).toBeGreaterThanOrEqual(12);
      for (const y of new Set(luoi.map((q) => q[1]))) expect(hang(luoi, y)).toBe(3);
      // 82: ba mũ nấm rời nhau, mũ giữa to và cao nhất, mỗi mũ có đốm trắng nằm trong mũ
      const mu = cua(lay(82), "SUB").filter((q) => q[1] < -S.headR * 0.6);
      const nhom = [-1, 0, 1].map((s) => mu.filter((q) => Math.sign(Math.trunc((q[0] + 0.5) / 4.6)) === s)); // prettier-ignore
      for (const n of nhom) expect(n.length).toBeGreaterThanOrEqual(7);
      expect(nhom[1]!.length).toBeGreaterThan(Math.max(nhom[0]!.length, nhom[2]!.length) + 8);
      expect(cao(nhom[1]!)).toBeLessThan(Math.min(cao(nhom[0]!), cao(nhom[2]!)) - 3);
      const dom = cua(lay(82), "WHITE").filter(([x, y]) => mu.some((q) => q[1] === y && q[0] < x) && mu.some((q) => q[0] === x && q[1] < y) && mu.some((q) => q[0] === x && q[1] > y)); // prettier-ignore
      expect(dom.length).toBeGreaterThanOrEqual(5);
      // 83: ngôi sao: một mũi trên cùng, hàng ngang rộng nhất ở giữa, hai chân tách nhau
      const sao = cua(lay(83), "GOLD");
      expect(hang(sao, cao(sao))).toBe(1);
      const y = cao(sao);
      expect(hang(sao, y + 3)).toBeGreaterThanOrEqual(12);
      expect(hang(sao, y + 5)).toBeLessThan(hang(sao, y + 3) - 2);
      const chanSao = sao.filter((q) => q[1] === y + 8).map((q) => q[0]);
      expect(Math.max(...chanSao) - Math.min(...chanSao) + 1).toBeGreaterThan(chanSao.length);
      // 84: mèo trắng: hai tai tách nhau ở phía đầu, đuôi thõng ở phía kia
      const meo = cua(lay(84), "WHITE").map(([a, b, c]) => [(a + 0.5) * huong - 0.5, b, c] as Diem);
      expect(meo.length).toBeGreaterThanOrEqual(60);
      const tai = meo.filter((q) => q[1] === cao(meo) && q[0] < 0);
      expect(tai.length).toBeGreaterThanOrEqual(3);
      expect(cum(tai)).toBe(2);
      const thap = Math.max(...meo.map((q) => q[1]));
      for (const q of meo.filter((v) => v[1] === thap)) expect(q[0]).toBeGreaterThan(3);
      // nhìn trước có mắt nhắm và mũi hồng, nhìn sau thì trơn
      const matMeo = cua(lay(84), "GRIP").filter((q) => meo.some((v) => v[1] === q[1]) && q[1] < -S.headR * 0.8 && (q[0] + 0.5) * huong < 0); // prettier-ignore
      if (huong > 0) expect(matMeo.length).toBeGreaterThanOrEqual(4);
      else expect(matMeo).toEqual([]);
    }
  });
});

describe("khuôn mặt 79-82", () => {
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
        for (const m of MA_MAT_LO_16) {
          expect(cua(mat(S, m, d), "EYE").length + cua(mat(S, m, d), "GRIP", "GOLD").length, `${m} ${d}`).toBeGreaterThan(0); // prettier-ignore
          expect(cua(mat(S, m, d, 1), "EYE"), `${m} ${d}`).toEqual([]);
          for (const q of [...mat(S, m, d), ...mat(S, m, d, 1)]) expect(ok.has(q[2])).toBe(true);
          expect(
            [...co(m)].filter((k) => !goc.has(k)),
            `mặt ${m} ${d}`,
          ).toEqual([]);
        }
      }
      for (const m of MA_MAT_LO_16) expect(mat(S, m, "up")).toEqual([]);
    },
  );

  it.each(CO)("%s: nét riêng: choáng váng / ngậm dao / cười toe / hoa che mắt", (_i, S) => {
    const my = Math.round(S.headR * 0.62);
    const khoa = (p: Diem[]) => new Set(p.map((q) => `${q[0]},${q[1]}`));
    // 79: mỗi mắt là dấu X năm điểm, không còn sắc mắt
    const chong = mat(S, 79);
    expect(cua(chong, "EYE")).toEqual([]);
    const x = khoa(cua(chong, "GRIP"));
    const tam = [...x].map((k) => k.split(",").map(Number) as [number, number]).filter(([a, b]) => [[-1, -1], [1, -1], [-1, 1], [1, 1]].every(([i, j]) => x.has(`${a + i!},${b + j!}`))); // prettier-ignore
    expect(tam).toHaveLength(2);
    expect(x.size).toBe(10);
    expect(new Set(cua(chong, "LIP").map((q) => q[1])).size).toBe(2);
    // 80: chắn tay vàng dựng đứng, chuôi một bên, lưỡi trắng bên kia, sống dao sẫm dưới lưỡi
    const dao = mat(S, 80, "down", 1);
    const [chan, luoi] = [cua(dao, "GOLD"), cua(dao, "WHITE")];
    expect(new Set(chan.map((q) => q[0])).size).toBe(1);
    expect(chan.length).toBeGreaterThanOrEqual(3);
    expect(luoi.length).toBeGreaterThanOrEqual(4);
    expect(Math.min(...luoi.map((q) => q[0]))).toBe(chan[0]![0] + 1);
    expect(cua(dao, "LIP").every((q) => q[0] < chan[0]![0])).toBe(true);
    expect(cua(dao, "LIP").length).toBeGreaterThanOrEqual(1);
    const song = khoa(cua(dao, "GRIP"));
    expect(luoi.filter((q) => song.has(`${q[0]},${q[1] + 1}`)).length).toBeGreaterThanOrEqual(luoi.length - 1); // prettier-ignore
    // 81: hai hàng răng trắng kẹp một vạch sẫm, khoé miệng cao hơn hàm dưới
    const cuoi = cua(mat(S, 81, "down", 1), "WHITE");
    expect([...new Set(cuoi.map((q) => q[1]))].sort((a, b) => a - b)).toEqual([my - 1, my + 1]);
    expect(cuoi.length).toBeGreaterThanOrEqual(8);
    expect(cua(mat(S, 81, "down", 1), "GRIP").filter((q) => q[1] === my).length).toBeGreaterThanOrEqual(4); // prettier-ignore
    // 82: hoa trắng nhuỵ vàng che trọn mắt bên trái ảnh, mắt bên phải còn nguyên
    const hoa = mat(S, 82);
    const [canh, nhuy] = [cua(hoa, "WHITE").filter((q) => q[0] < 0), cua(hoa, "GOLD")];
    expect(canh.length).toBeGreaterThanOrEqual(12);
    expect(nhuy.length).toBeGreaterThanOrEqual(5);
    for (const q of nhuy) expect(q[0]).toBeLessThan(0);
    const con = cua(hoa, "EYE");
    expect(con.length).toBeGreaterThanOrEqual(1);
    for (const q of con) expect(q[0]).toBeGreaterThanOrEqual(0);
  });
});

describe("phụ kiện 63-66", () => {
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
              const moi = MA_PHU_KIEN_16.map((m: string) => ve(S, m, g, d, a, f)) as Diem[][];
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
              ].map((m) => ve(S, m, g, d, a, f)); // prettier-ignore
              const het = [...cu, ...moi].map((p) => JSON.stringify(p));
              expect(new Set(het).size).toBe(f ? 4 : 60);
              moi.forEach((p, i) => {
                const nhan = `${MA_PHU_KIEN_16[i]} ${g} ${d} ${a} ${f}`;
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

  it.each(CO)("%s: nét riêng: gà con / cánh dơi / mặt trời / phi kiếm", (_i, S) => {
    const cao = (p: Diem[]) => Math.min(...p.map((q) => q[1]));
    const thap = (p: Diem[]) => Math.max(...p.map((q) => q[1]));
    for (const g of GENDERS)
      for (const d of DRAWN_DIRS) {
        const nhan = `${g} ${d}`;
        const J = skeleton(S, g, d, "idle", 0) as any;
        const nhip = (m: string) => [0, 1, 2, 3, 4, 5].map((f) => ve(S, m, g, d, "walk", f));
        for (const m of MA_PHU_KIEN_16)
          expect(new Set(nhip(m).map((p) => JSON.stringify(p))).size, `${m} ${nhan}: động theo nhịp`).toBeGreaterThan(1); // prettier-ignore
        // 63: ba gà ở quanh chân, có ở cả hai bên người, mỏ màu phụ khi thấy mặt
        const ga = ve(S, "63", g, d);
        expect(cao(ga), nhan).toBeGreaterThan(J.hipC.y);
        expect(cua(ga, "MAIN").length, nhan).toBeGreaterThanOrEqual(55);
        for (const s of [-1, 1]) expect(ga.filter((q) => (q[0] + 0.5 - J.hipC.x) * s > 5).length, `${nhan} ${s}`).toBeGreaterThanOrEqual(25); // prettier-ignore
        expect(cua(ga, "SUB").length, nhan).toBe(d === "up" || d === "up_right" ? 3 : 6);
        // 64: cánh dang ra ngoài thân, có cả xương lẫn màng, khớp cánh cao hơn vai
        const canh = nhip("64")[0]!;
        const ben = d === "right" ? [-1] : [-1, 1];
        for (const s of ben) {
          const p = canh.filter((q) => (q[0] + 0.5 - J.shC.x) * s > 5);
          expect(cua(p, "MAIN").length, `${nhan} xương ${s}`).toBeGreaterThanOrEqual(8);
          expect(cua(p, "SUB").length, `${nhan} màng ${s}`).toBeGreaterThanOrEqual(12);
          // mép trên dốc lên dần từ vai chứ không bẹt ngang: ngay sát thân đã cao hơn vai
          const sat = p.filter((q) => (q[0] + 0.5 - J.shC.x) * s < 9);
          expect(cao(sat), `${nhan} mép trên ${s}`).toBeLessThan(J.shC.y);
          expect(cao(p), `${nhan} khớp ${s}`).toBeLessThan(J.shC.y - 4);
        }
        // 65: ngang tầm đầu, thân tròn, tia tách khỏi thân; nhịp này tia thẳng, nhịp kia tia chéo
        const troi = nhip("65");
        for (const p of troi) {
          expect(cua(p, "MAIN").length, nhan).toBeGreaterThanOrEqual(30);
          expect(cum(cua(p, "SUB")), `${nhan}: bốn tia`).toBe(4);
          expect(cao(p), nhan).toBeLessThan(J.headAnchor.y);
        }
        const tam = (p: Diem[]) => tb(cua(p, "MAIN"), 0);
        const thang = troi.map((p) => cua(p, "SUB").some((q) => Math.abs(q[0] + 0.5 - tam(p)) < 1.2)); // prettier-ignore
        expect(new Set(thang).size, `${nhan}: tia xoay`).toBe(2);
        // 66: lưỡi dưới chân, dài hơn hẳn bề ngang thân; chỗ chân đứng chỉ còn mép gần
        const phi = ve(S, "66", g, d);
        expect(cao(phi), nhan).toBeGreaterThanOrEqual(S.ground - 5);
        expect(thap(phi), nhan).toBe(S.ground - 1);
        const xs = phi.map((q) => q[0]);
        expect(Math.max(...xs) - Math.min(...xs), nhan).toBeGreaterThanOrEqual(24);
        const cot = (u: number) => phi.filter((q) => q[0] === Math.floor(J.hipC.x + u)).length;
        expect(cot(0), `${nhan}: chân đứng trên lưỡi`).toBeLessThanOrEqual(2);
        for (const u of [-9, 9]) expect(cot(u), `${nhan} ${u}`).toBeGreaterThanOrEqual(5);
      }
  });
});

describe("ngoại hình vũ khí 68-71", () => {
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
      ];
      expect(new Set(het.map((m) => JSON.stringify(o(S, m)))).size).toBe(het.length);
      for (const m of MA_KIEM_LO_16) {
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

  it.each(CO)("%s: nét riêng: bắp ngô / gương đồng / hướng dương / dao phay", (_i, S) => {
    const luoi = (m: string) => o(S, m).filter((q) => q[0] > 3);
    const max = (p: Diem[], i: 0 | 1) => Math.max(...p.map((q) => q[i]));
    const min = (p: Diem[], i: 0 | 1) => Math.min(...p.map((q) => q[i]));
    const rong = (p: Diem[]) => max(p, 1) - min(p, 1) + 1;
    // 68: bắp dài hơn rộng, có hạt sẫm, lá bẹ ở phía tay chìa ra hai bên
    const bap = cua(luoi("68"), "MAIN");
    const la = cua(o(S, "68"), "SUB");
    expect(max(bap, 0) - min(bap, 0) + 1).toBeGreaterThan(rong(bap));
    expect(bap.filter((q) => q[2] === dai("MAIN")[3]).length).toBeGreaterThanOrEqual(3);
    expect(tb(la, 0)).toBeLessThan(tb(bap, 0) - 2);
    expect([min(la, 1) < min(bap, 1), max(la, 1) > max(bap, 1)]).toEqual([true, true]);
    // 69: mặt gương tròn nằm trọn trong viền, vệt loá trắng liền
    const guong = luoi("69");
    const [mat, vien] = [cua(guong, "SUB", "WHITE"), cua(guong, "MAIN")];
    expect(mat.length).toBeGreaterThanOrEqual(40);
    expect(Math.abs(rong(vien) - (max(vien, 0) - min(mat, 0) + 3))).toBeLessThanOrEqual(2);
    expect([min(vien, 1) < min(mat, 1), max(vien, 1) > max(mat, 1), max(vien, 0) > max(mat, 0)]).toEqual([true, true, true]); // prettier-ignore
    expect(cum(cua(guong, "WHITE"))).toBe(1);
    // 70: đĩa nâu ở giữa hoa, cánh vàng bao quanh mép lồi lõm, cuống xanh
    const [dia, hoa] = [cua(luoi("70"), "GRIP").filter((q) => q[0] > 6), cua(luoi("70"), "MAIN")];
    expect(dia.length).toBeGreaterThanOrEqual(12);
    expect(Math.abs(tb(dia, 1) - tb(hoa, 1))).toBeLessThan(1);
    expect(hoa.length).toBeGreaterThan(dia.length * 2);
    expect(cua(o(S, "70"), "SUB").length).toBeGreaterThanOrEqual(4);
    const tamHoa = [tb(dia, 0), tb(dia, 1)] as const;
    // mép có cánh: tám hướng đỉnh cánh vươn xa hơn tám hướng kẽ
    const xaNhat = (g: number) => Math.max(...hoa.map((q) => [q[0] + 0.5 - tamHoa[0], q[1] + 0.5 - tamHoa[1]] as const).filter(([a, b]) => Math.abs(((Math.atan2(b, a) - g + 5 * Math.PI) % (2 * Math.PI)) - Math.PI) < 0.14).map(([a, b]) => Math.hypot(a, b))); // prettier-ignore
    const tbinh = (lech: number) => Array.from({ length: 8 }, (_, i) => xaNhat((i * Math.PI) / 4 + lech)).reduce((a, b) => a + b) / 8; // prettier-ignore
    expect(Math.abs(tbinh(0) - tbinh(Math.PI / 8))).toBeGreaterThan(0.45);
    // 71: bản dao vuông lệch một bên cán, lưỡi trắng ở mép ngoài, lỗ treo sát góc xa phía sống
    const dao = cua(luoi("71"), "MAIN", "WHITE");
    expect(rong(dao)).toBeGreaterThanOrEqual(8);
    expect(Math.abs(tb(dao, 1))).toBeGreaterThan(1);
    const xa = dao.filter((q) => q[0] === max(dao, 0) - 1);
    expect(xa.length).toBeGreaterThanOrEqual(rong(dao) - 1);
    const trang = cua(luoi("71"), "WHITE");
    expect(new Set(trang.map((q) => q[1])).size).toBeLessThanOrEqual(2);
    expect(Math.abs(tb(trang, 1))).toBeGreaterThan(Math.abs(tb(cua(luoi("71"), "MAIN"), 1)) + 2);
    const lo = cua(luoi("71"), "GRIP").filter((q) => dao.some((v) => v[0] > q[0] && v[1] === q[1]) && q[0] > tb(dao, 0)); // prettier-ignore
    expect(lo.length).toBeGreaterThanOrEqual(2);
  });
});

it("tờ lớp và thẻ đã commit đúng bằng đầu ra của mã; gói game chưa có tệp nào của lô", () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "lo-16-"));
  try {
    writeLo16(path.join(dir, "lop"));
    for (const S of SZ) {
      const [a, b] = [path.join(dir, "lop", S.id), repo(`docs/art/ngoai-hinh/lo-16/${S.id}`)];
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
    writeLo16TuLam(dir);
    const doc = (d: string) => JSON.parse(fs.readFileSync(path.join(d, "manifest.json"), "utf-8"));
    const [moi, cu] = [doc(dir), doc(repo("docs/art/tu-lam"))];
    const the = theLo16() as any[];
    expect(the.map((t) => t.ma)).toEqual([
      ...MA_TOC_LO_16.map((m: number) => `TOC-${m}`),
      ...MA_MAT_LO_16.map((m: number) => `MAT-${m}`),
      ...MA_PHU_KIEN_16.map((m) => `PK-${m}`),
      ...MA_KIEM_LO_16.map((m: string) => `VK-${m.padStart(2, "0")}`),
    ]);
    for (const t of the) {
      expect(cu.ma[t.ma]).toEqual(moi.ma[t.ma]);
      expect(t.chu_thich.length, t.ma).toBeLessThanOrEqual(200);
      expect(t.chu_thich).not.toContain("undefined");
      expect(
        fs
          .readFileSync(repo(`docs/art/tu-lam/${t.ma}/T.png`))
          .equals(fs.readFileSync(path.join(dir, t.ma, "T.png"))),
        `${t.ma} lệch: chạy node client/scripts/avatar/the-lo-16.mjs`,
      ).toBe(true);
    }
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
}, 60000);
