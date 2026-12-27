// Lô ngoại hình mười ba (QUYET_DINH_M3 mục 100.4, #2830): kiểu tóc 69-72, mặt 67-70, phụ kiện 51-54, ngoại hình vũ khí 56-59.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { COSMETICS } from "../../../shared/src/cosmetics";
import { composeFrame, LOOKS } from "./compose.mjs";
import { MA_MAT_MOI, MA_TOC_MOI } from "./dau-moi.mjs";
import { MA_MAT_MOI_2, MA_TOC_MOI_2 } from "./dau-moi-2.mjs";
import { DRAWN_DIRS, GENDERS, SHEET_ANIMS, writeLo13 } from "./gen-avatar.mjs";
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
import * as LO13 from "./lo-13.mjs";
import { MA_KIEM_LO_9, MA_MAT_LO_9, MA_PHU_KIEN_9, MA_TOC_LO_9 } from "./lo-9.mjs";
import { MA_MAT, matTile } from "./mat.mjs";
import { duocGiu } from "./mon-giu.mjs";
import { MA_PHU_KIEN_2, phuKienLayer2 } from "./phu-kien-2.mjs";
import { MA_PHU_KIEN_3 } from "./phu-kien-3.mjs";
import { SIZES, skeleton } from "./rig.mjs";
import { MA_SHOP } from "./shop.mjs";
import { theLo13, writeLo13TuLam } from "./the-lo-13.mjs";
import { MA_TOC, tocSau, tocTruoc } from "./toc.mjs";

const { KIEM_LO_13, KIEM_LO_13_MAU, MA_KIEM_LO_13, MA_MAT_LO_13, MA_PHU_KIEN_13, MA_TOC_LO_13, PHU_KIEN_13, PHU_KIEN_13_MAU, TOC_LO_13 } = LO13 as any; // prettier-ignore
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
];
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
  expect(MA_TOC_LO_13).toEqual([69, 70, 71, 72]);
  expect(MA_KIEM_LO_13).toEqual(["56", "57", "58", "59"]);
  expect(Object.keys(KIEM_LO_13_MAU)).toEqual(MA_KIEM_LO_13);
  expect(MA_MAT_LO_13).toEqual([67, 68, 69, 70]);
  expect(MA_PHU_KIEN_13).toEqual(["51", "52", "53", "54"]);
  expect(Object.keys(PHU_KIEN_13_MAU)).toEqual(MA_PHU_KIEN_13);
  for (const [o, ds] of [
    ["hair", MA_TOC_LO_13],
    ["weaponSkin", MA_KIEM_LO_13.map(Number)],
    ["face", MA_MAT_LO_13],
    ["accessory", MA_PHU_KIEN_13.map(Number)],
  ] as const)
    for (const c of COSMETICS.filter((k) => k.slot === o)) expect(ds).not.toContain(c.code);
  for (const g of ["nam", "nu"])
    expect(Object.values(TOC_LO_13).filter((d: any) => d.cho === g)).toHaveLength(2);
  const id = [...Object.values(KIEM_LO_13), ...Object.values(PHU_KIEN_13)].map((d: any) => d.id);
  expect(new Set([...id, ...COSMETICS.map((c) => c.id)]).size).toBe(id.length + COSMETICS.length);
});

describe("kiểu tóc 69-72", () => {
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
      for (const m of MA_TOC_LO_13)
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
      for (const t of MA_TOC_LO_13) {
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
    const tren = (p: Diem[]) => Math.min(...p.map((q) => q[1]));
    for (const lay of [(m: number) => truoc(S, m), (m: number) => sau(S, m)]) {
      // 69: hai gạc vàng tách rời hai bên, mỗi gạc hai nhánh, giữa trống
      const gac = cua(lay(69), "GOLD");
      expect(cum(gac)).toBe(2);
      expect(Math.min(...ben(gac))).toBeGreaterThanOrEqual(12);
      expect(cum(gac.filter((q) => q[1] <= tren(gac) + 1))).toBe(4);
      // 70: lá trúc màu dây chỉa cả hai bên, cao thấp lệch nhau; vòng vàng dưới lá
      const la = cua(lay(70), "SUB");
      expect(Math.min(...ben(la))).toBeGreaterThanOrEqual(8);
      expect(tren(la.filter((q) => q[0] < -1))).not.toBe(tren(la.filter((q) => q[0] > 1)));
      const vong = cua(lay(70), "GOLD").filter((q) => q[1] > Math.max(...la.map((v) => v[1])));
      expect(rong(vong)).toBeGreaterThanOrEqual(R);
      // 71: đầu chim vàng có mắt sẫm ở bên phải (mọi hướng), đuôi màu dây vểnh cao bên trái, giữa đầu và đuôi là khoảng trống
      const chim = lay(71).filter((q) => q[1] < -R * 0.9);
      const dauChim = cua(chim, "GOLD").filter((q) => q[0] >= 3);
      const duoi = cua(chim, "SUB").filter((q) => q[0] <= -1);
      expect(dauChim.length).toBeGreaterThanOrEqual(6);
      expect(cua(chim, "GRIP").filter((q) => q[0] >= 3)).toHaveLength(1);
      expect(duoi.length).toBeGreaterThanOrEqual(18);
      expect(cua(chim, "SUB").filter((q) => q[0] <= -1).length).toBeGreaterThan(cua(chim, "SUB").filter((q) => q[0] > 1).length * 3); // prettier-ignore
      const dinh = chim.filter((q) => q[1] <= tren(chim) + 2);
      expect(cum(dinh)).toBeGreaterThanOrEqual(2);
      // 72: hai tai có lòng màu dây, một tai dựng cao hơn hẳn tai kia
      const long = cua(lay(72), "SUB").filter((q) => q[1] < -R * 0.7);
      expect(cum(long)).toBe(2);
      // đo chót TAI chứ không chỉ lòng tai
      const [a, b] = [-1, 1].map((d) => tren(lay(72).filter((q) => q[0] * d > 1))) as [number, number]; // prettier-ignore
      expect(Math.abs(a - b)).toBeGreaterThanOrEqual(2);
    }
  });
});

describe("khuôn mặt 67-70", () => {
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
        for (const m of MA_MAT_LO_13) {
          expect(cua(mat(S, m, d), "EYE").length + cua(mat(S, m, d), "GOLD").length, `${m} ${d}`).toBeGreaterThan(0); // prettier-ignore
          expect(cua(mat(S, m, d, 1), "EYE"), `${m} ${d}`).toEqual([]);
          for (const q of [...mat(S, m, d), ...mat(S, m, d, 1)]) expect(ok.has(q[2])).toBe(true);
          expect(
            [...co(m)].filter((k) => !goc.has(k)),
            `mặt ${m} ${d}`,
          ).toEqual([]);
        }
      }
      for (const m of MA_MAT_LO_13) expect(mat(S, m, "up")).toEqual([]);
    },
  );

  it.each(CO)("%s: nét riêng: mặt nạ thép / ngủ gật / âm dương / kiếm ấn", (_i, S) => {
    const ben = (p: Diem[]) => [p.filter((q) => q[0] < 0).length, p.filter((q) => q[0] >= 0).length]; // prettier-ignore
    const my = Math.round(S.headR * 0.62);
    // 67: mép trên viền vàng vạt chéo (giữa cao hơn hai má), thép không có sắc trắng nhất (thành râu bạc), dừng ở cằm, không thấy môi
    const thep = cua(mat(S, 67), "WHITE").filter((q) => q[1] > 1);
    const vien = cua(mat(S, 67), "GOLD");
    const cao = (p: Diem[]) => Math.min(...p.map((q) => q[1]));
    expect(vien.length).toBeGreaterThanOrEqual(6);
    expect(cao(vien.filter((q) => Math.abs(q[0] + 0.5) < 1.6))).toBeLessThan(cao(vien.filter((q) => Math.abs(q[0] + 0.5) > 3))); // prettier-ignore
    expect(cao(vien)).toBeLessThan(cao(thep));
    expect(thep.length).toBeGreaterThanOrEqual(S.headR * 2);
    expect(cua(thep, "WHITE").filter((q) => q[2] === dai("WHITE")[0])).toEqual([]);
    expect(Math.max(...thep.map((q) => q[1]))).toBeLessThanOrEqual(my + 3);
    expect(cua(mat(S, 67), "LIP")).toEqual([]);
    // 68: bong bóng chỉ ở một bên, ruột sáng trong viền xám
    const bong = cua(mat(S, 68), "WHITE");
    expect(bong.length).toBeGreaterThanOrEqual(8);
    expect(ben(bong)[0]).toBeLessThanOrEqual(1);
    expect(new Set(bong.map((q) => q[2])).size).toBeGreaterThanOrEqual(3);
    // 69: phấn trắng phủ một nửa, nửa kia chỉ một chấm
    const phan = cua(mat(S, 69, "down", 1), "WHITE");
    expect(ben(phan)[0]).toBeGreaterThanOrEqual(S.headR * 3);
    expect(ben(phan)[1]).toBe(1);
    // 70: chắn vàng nằm giữa hai đoạn son, son dài hơn về phía mũi kiếm
    const vang = cua(mat(S, 70), "GOLD");
    expect(vang).toHaveLength(4);
    const son = cua(mat(S, 70), "LIP").filter((q) => Math.abs(q[0] + 0.5) < 1);
    expect(son.some((q) => q[1] < vang[0]![1])).toBe(true);
    expect(son.some((q) => q[1] > vang[0]![1] && q[1] <= 0)).toBe(true);
  });
});

describe("phụ kiện 51-54", () => {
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
              const moi = MA_PHU_KIEN_13.map((m: string) => ve(S, m, g, d, a, f)) as Diem[][];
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
              ].map((m) => ve(S, m, g, d, a, f)); // prettier-ignore
              const het = [...cu, ...moi].map((p) => JSON.stringify(p));
              expect(new Set(het).size).toBe(f ? 4 : 48);
              moi.forEach((p, i) => {
                const nhan = `${MA_PHU_KIEN_13[i]} ${g} ${d} ${a} ${f}`;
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

  it.each(CO)("%s: nét riêng: tiền / chó con / diều én / mây mưa", (_i, S) => {
    for (const g of GENDERS)
      for (const d of DRAWN_DIRS) {
        const nhan = `${g} ${d}`;
        const J = skeleton(S, g, d, "idle", 0) as any;
        for (const m of MA_PHU_KIEN_13)
          expect(
            new Set([0, 1, 2, 3, 4, 5].map((f) => JSON.stringify(ve(S, m, g, d, "walk", f)))).size, // prettier-ignore
            `${m} ${nhan}: động theo nhịp`,
          ).toBeGreaterThan(1);
        // 51: ít nhất năm đồng tiền rời nhau, có cả hai bên người
        const tien = cua(ve(S, "51", g, d), "MAIN");
        expect(cum(tien), nhan).toBeGreaterThanOrEqual(5);
        for (const s of [-1, 1]) expect(tien.filter((q) => (q[0] - J.hipC.x) * s > 6).length, nhan).toBeGreaterThanOrEqual(10); // prettier-ignore
        // 52: đứng sát đất, có khăn cổ; không hở giữa đầu và thân ở nhịp nào
        for (let f = 0; f < 6; f++) {
          const cho = ve(S, "52", g, d, "walk", f);
          expect(cum(cho), `${nhan} ${f}`).toBe(1);
          expect(Math.max(...cho.map((q) => q[1])), nhan).toBeGreaterThanOrEqual(S.ground - 3);
          expect(cua(cho, "SUB").length, nhan).toBeGreaterThanOrEqual(3);
        }
        // 53: diều ngang tầm đầu, dây trắng kéo xuống tới tầm tay
        const dieu = ve(S, "53", g, d);
        expect(Math.min(...cua(dieu, "MAIN").map((q) => q[1])), nhan).toBeLessThan(J.headAnchor.y);
        expect(Math.max(...cua(dieu, "WHITE").map((q) => q[1])), nhan).toBeGreaterThan(J.waistC.y);
        // 54: mưa rơi DƯỚI mây, từ bốn giọt trở lên
        const may = ve(S, "54", g, d);
        const day = Math.max(...cua(may, "MAIN").map((q) => q[1]));
        const mua = cua(may, "SUB");
        expect(Math.min(...mua.map((q) => q[1])), nhan).toBeGreaterThan(day);
        expect(cum(mua), nhan).toBeGreaterThanOrEqual(4);
      }
  });
});

const tb59 = (p: Diem[]) => p.reduce((a, q) => a + q[1] + 0.5, 0) / p.length;
describe("ngoại hình vũ khí 56-59", () => {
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
      ];
      expect(new Set(het.map((m) => JSON.stringify(o(S, m)))).size).toBe(het.length);
      for (const m of MA_KIEM_LO_13) {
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

  it.each(CO)("%s: nét riêng: cần câu / chảo / nhân sâm / cưa cá mập", (_i, S) => {
    const luoi = (m: string) => o(S, m).filter((q) => q[0] > 3);
    const max = (p: Diem[], i: 0 | 1) => Math.max(...p.map((q) => q[i]));
    const min = (p: Diem[], i: 0 | 1) => Math.min(...p.map((q) => q[i]));
    const rong = (p: Diem[]) => max(p, 1) - min(p, 1) + 1;
    // 56: cá treo lệch hẳn một bên cần, đuôi màu phụ xa cần hơn thân
    const [ca, duoi] = [cua(luoi("56"), "MAIN"), cua(luoi("56"), "SUB")];
    expect(min(ca, 1)).toBeGreaterThanOrEqual(2);
    expect(max(duoi, 1)).toBeGreaterThan(max(ca, 1));
    // 57: lòng đỏ nằm giữa lòng trắng, lòng trắng nằm lọt trong chảo
    const [chao, trang, do_] = ["MAIN", "WHITE", "SUB"].map((r) => cua(luoi("57"), r)) as [Diem[], Diem[], Diem[]]; // prettier-ignore
    expect(rong(do_)).toBeLessThan(rong(trang) - 2);
    expect(rong(trang)).toBeLessThan(rong(chao) - 2);
    expect(do_.length).toBeGreaterThanOrEqual(4);
    // 58: đầu xa chẻ thành hai rễ, lá xanh ở gốc
    const sam = cua(luoi("58"), "MAIN");
    expect(cum(sam.filter((q) => q[0] >= max(sam, 0) - 1))).toBe(2);
    expect(max(cua(o(S, "58"), "SUB"), 0)).toBeLessThan(min(sam, 0) + 3);
    // 59: răng trắng chỉ ở MỘT mép, ba răng rời nhau, răng nào cũng dày từ hai điểm; mép kia là sống liền
    const rang = cua(luoi("59"), "WHITE");
    const mep = Math.sign(tb59(rang));
    expect(rang.filter((q) => (q[1] + 0.5) * mep < 0)).toEqual([]);
    const chot = rang.filter((q) => (q[1] + 0.5) * mep > 2);
    expect(cum(chot)).toBe(3);
    expect(chot.length).toBeGreaterThanOrEqual(8);
  });
});

it("tờ lớp và thẻ đã commit đúng bằng đầu ra của mã; gói game có đúng các tờ 40x52 của món được giữ", () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "lo-13-"));
  try {
    writeLo13(path.join(dir, "lop"));
    for (const S of SZ) {
      const [a, b] = [path.join(dir, "lop", S.id), repo(`docs/art/ngoai-hinh/lo-13/${S.id}`)];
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
    writeLo13TuLam(dir);
    const doc = (d: string) => JSON.parse(fs.readFileSync(path.join(d, "manifest.json"), "utf-8"));
    const [moi, cu] = [doc(dir), doc(repo("docs/art/tu-lam"))];
    const the = theLo13() as any[];
    expect(the.map((t) => t.ma)).toEqual([
      ...MA_TOC_LO_13.map((m: number) => `TOC-${m}`),
      ...MA_MAT_LO_13.map((m: number) => `MAT-${m}`),
      ...MA_PHU_KIEN_13.map((m) => `PK-${m}`),
      ...MA_KIEM_LO_13.map((m: string) => `VK-${m.padStart(2, "0")}`),
    ]);
    for (const t of the) {
      expect(cu.ma[t.ma]).toEqual(moi.ma[t.ma]);
      expect(t.chu_thich.length, t.ma).toBeLessThanOrEqual(200);
      expect(t.chu_thich).not.toContain("undefined");
      expect(
        fs
          .readFileSync(repo(`docs/art/tu-lam/${t.ma}/T.png`))
          .equals(fs.readFileSync(path.join(dir, t.ma, "T.png"))),
        `${t.ma} lệch: chạy node client/scripts/avatar/the-lo-13.mjs`,
      ).toBe(true);
    }
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
}, 60000);
