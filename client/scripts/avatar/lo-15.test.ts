// Lô ngoại hình mười lăm (QUYET_DINH_M3 mục 100.4, #2830): kiểu tóc 77-80, mặt 75-78, phụ kiện 59-62, ngoại hình vũ khí 64-67.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { COSMETICS } from "../../../shared/src/cosmetics";
import { composeFrame, LOOKS } from "./compose.mjs";
import { MA_MAT_MOI, MA_TOC_MOI } from "./dau-moi.mjs";
import { MA_MAT_MOI_2, MA_TOC_MOI_2 } from "./dau-moi-2.mjs";
import { DRAWN_DIRS, GENDERS, SHEET_ANIMS, writeLo15 } from "./gen-avatar.mjs";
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
import * as LO15 from "./lo-15.mjs";
import { MA_KIEM_LO_9, MA_MAT_LO_9, MA_PHU_KIEN_9, MA_TOC_LO_9 } from "./lo-9.mjs";
import { MA_MAT, matTile } from "./mat.mjs";
import { duocGiu } from "./mon-giu.mjs";
import { MA_PHU_KIEN_2, phuKienLayer2 } from "./phu-kien-2.mjs";
import { MA_PHU_KIEN_3 } from "./phu-kien-3.mjs";
import { SIZES, skeleton } from "./rig.mjs";
import { MA_SHOP } from "./shop.mjs";
import { theLo15, writeLo15TuLam } from "./the-lo-15.mjs";
import { MA_TOC, tocLay, tocSau, tocTruoc } from "./toc.mjs";

const { KIEM_LO_15, KIEM_LO_15_MAU, MA_KIEM_LO_15, MA_MAT_LO_15, MA_PHU_KIEN_15, MA_TOC_LO_15, PHU_KIEN_15, PHU_KIEN_15_MAU, TOC_LO_15 } = LO15 as any; // prettier-ignore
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
  expect(MA_TOC_LO_15).toEqual([77, 78, 79, 80]);
  expect(MA_KIEM_LO_15).toEqual(["64", "65", "66", "67"]);
  expect(Object.keys(KIEM_LO_15_MAU)).toEqual(MA_KIEM_LO_15);
  expect(MA_MAT_LO_15).toEqual([75, 76, 77, 78]);
  expect(MA_PHU_KIEN_15).toEqual(["59", "60", "61", "62"]);
  expect(Object.keys(PHU_KIEN_15_MAU)).toEqual(MA_PHU_KIEN_15);
  for (const [o, ds] of [
    ["hair", MA_TOC_LO_15],
    ["weaponSkin", MA_KIEM_LO_15.map(Number)],
    ["face", MA_MAT_LO_15],
    ["accessory", MA_PHU_KIEN_15.map(Number)],
  ] as const)
    for (const c of COSMETICS.filter((k) => k.slot === o)) expect(ds).not.toContain(c.code);
  for (const g of ["nam", "nu"])
    expect(Object.values(TOC_LO_15).filter((d: any) => d.cho === g)).toHaveLength(2);
  const id = [...Object.values(KIEM_LO_15), ...Object.values(PHU_KIEN_15)].map((d: any) => d.id);
  expect(new Set([...id, ...COSMETICS.map((c) => c.id)]).size).toBe(id.length + COSMETICS.length);
});

describe("kiểu tóc 77-80", () => {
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
      for (const m of MA_TOC_LO_15)
        for (const p of [sau(S, m, d), sau(S, m, d, 1), truoc(S, m, d)])
          for (const [x, y, c] of p) {
            const [u, v] = [x + T.ox, y + T.oy];
            if (!ok.has(c) || u < 1 || u > T.w - 2 || v < 1 || v > T.h - 2)
              loi.push(`kiểu ${m} ${d} (${x},${y})`);
          }
    }
    expect(loi).toEqual([]);
  });

  it.each(CO)(
    "%s: góc chéo: ba kiếm và năm mũi băng còn đủ lõi trắng, không thanh nào chỉ còn viền",
    (_i, S) => {
      for (const [m, n] of [
        [78, 3],
        [79, 5],
      ] as const)
        // prettier-ignore
        for (const [p, thang] of [
        [truoc(S, m, "down_right"), truoc(S, m)],
        [dau(S, tocLay(S, "up_right", 0, m)), sau(S, m)],
      ] as const) {
        // chỉ đếm sắc trắng nhất: sắc xám của viền cũng thuộc dải WHITE
        const loi = (q: Diem[]) => q.filter((v) => v[2] === dai("WHITE")[0]);
        const trang = loi(p);
        const ngon = (q: Diem[]) => Math.min(...q.map((v) => v[1]));
        expect(ngon(trang), `${m}: thanh giữa còn lõi tới ngọn`).toBe(ngon(loi(thang)));
        const doan = (y: number) => {
          const o = new Set(trang.filter((q) => q[1] === y).map((q) => q[0]));
          return [...o].filter((x) => !o.has(x - 1)).length;
        };
        // có ít nhất một hàng thấy đủ mọi thanh cùng lúc
        expect(Math.max(...trang.map((q) => doan(q[1]))), `${m}: số thanh`).toBe(n);
      }
    },
  );

  it.each(CO)("%s: không kiểu nào che mắt của mặt nào", (_i, S) => {
    for (const d of ["down", "right"])
      for (const t of MA_TOC_LO_15) {
        const toc = new Set(truoc(S, t, d).map((q) => `${q[0]},${q[1]}`));
        for (const f of MAT_HET)
          for (const [x, y] of cua(dau(S, matTile(S, d, 0, f)), "EYE"))
            if ((f !== 9 || y > 0) && toc.has(`${x},${y}`)) expect.fail(`tóc ${t} mặt ${f} ${d}`);
      }
  });

  it.each(CO)("%s: nét riêng của từng kiểu", (_i, S) => {
    const R = S.headR;
    const ben = (p: Diem[]) => [p.filter((q) => q[0] < -1).length, p.filter((q) => q[0] > 1).length]; // prettier-ignore
    const cao = (p: Diem[]) => Math.min(...p.map((q) => q[1]));
    /** Số đoạn liền trên hàng `y`. */
    const doan = (p: Diem[], y: number) => {
      const o = new Set(p.filter((q) => q[1] === y).map((q) => q[0]));
      return [...o].filter((x) => !o.has(x - 1)).length;
    };
    for (const [lay, huong] of [
      [(m: number) => truoc(S, m), 1],
      [(m: number) => sau(S, m), -1],
    ] as const) {
      // prettier-ignore
      // 77: hai sừng trắng cân nhau, tách rời ở ngọn, chót vàng cao nhất
      const sung = cua(lay(77), "WHITE");
      const [trai, phai] = ben(sung) as [number, number];
      expect(Math.min(trai, phai)).toBeGreaterThanOrEqual(12);
      expect(Math.abs(trai - phai)).toBeLessThanOrEqual(2);
      expect(doan(sung, cao(sung))).toBe(2);
      expect(cao(cua(lay(77), "GOLD"))).toBeLessThan(cao(sung));
      expect(Math.min(...ben(cua(lay(77), "GOLD")))).toBeGreaterThanOrEqual(2);
      // 78: ba lưỡi kiếm trắng tách rời, lưỡi giữa cao nhất, đai vàng nằm dưới lưỡi
      const luoi = cua(lay(78), "WHITE");
      expect(doan(luoi, cao(luoi))).toBe(1);
      expect(doan(luoi, cao(luoi) + 3)).toBe(3);
      expect(tb(cua(lay(78), "GOLD"), 1)).toBeGreaterThan(tb(luoi, 1) + 2);
      expect(luoi.filter((q) => q[1] === cao(luoi)).length, "ngọn nhọn").toBe(1);
      const chan = cua(lay(78), "GOLD").filter((q) => q[1] < Math.max(...cua(lay(78), "GOLD").map((v) => v[1])) - 1); // prettier-ignore
      expect(new Set(chan.map((q) => Math.sign(Math.trunc((q[0] + 0.5) / 4)))).size, "mỗi thanh một chắn tay").toBe(3); // prettier-ignore
      // 79: năm mũi băng tách rời, đai vàng ở chân
      const bang = cua(lay(79), "WHITE");
      expect(doan(bang, cao(bang) + 3)).toBe(5);
      expect(doan(bang, cao(bang) + 2)).toBe(3);
      expect(cua(lay(79), "SUB")).toEqual([]); // chân băng xám nhạt, không lấy màu dây (B: ra gai hồng)
      expect(tb(cua(lay(79), "GOLD"), 1)).toBeGreaterThan(tb(bang, 1) + 2);
      // 80: ba viên khác màu xếp chéo: vàng thấp nhất, trắng giữa, màu dây cao nhất; nhìn sau lật gương
      const xien = lay(80).filter((q) => q[1] < -R * 0.6);
      const [vang, trang, hong] = ["GOLD", "WHITE", "SUB"].map((r) => cua(xien, r)) as [Diem[], Diem[], Diem[]]; // prettier-ignore
      for (const v of [vang, trang, hong]) expect(v.length).toBeGreaterThanOrEqual(9);
      expect(Math.abs(trang.length - vang.length)).toBeLessThanOrEqual(5); // ba viên cỡ bằng nhau
      // giữa hai viên kề nhau luôn có khe sẫm, không viên nào dính viên nào
      const sat = (a: Diem[], b: Diem[]) => a.filter((q) => b.some((v) => Math.abs(v[0] - q[0]) + Math.abs(v[1] - q[1]) === 1)).length; // prettier-ignore
      const vien = trang.filter((q) => sat([q], trang) > 0); // bỏ đốm sáng đứng lẻ trên hai viên kia
      expect(sat(vang, vien) + sat(vien, hong)).toBe(0);
      expect((tb(trang, 0) - tb(vang, 0)) * huong).toBeGreaterThan(3);
      expect((tb(hong, 0) - tb(trang, 0)) * huong).toBeGreaterThan(2);
      expect(tb(vang, 1)).toBeGreaterThan(tb(trang, 1));
      expect(tb(trang, 1)).toBeGreaterThan(tb(hong, 1));
    }
  });
});

describe("khuôn mặt 75-78", () => {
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
        for (const m of MA_MAT_LO_15) {
          expect(cua(mat(S, m, d), "EYE").length + cua(mat(S, m, d), "GRIP").length, `${m} ${d}`).toBeGreaterThan(0); // prettier-ignore
          expect(cua(mat(S, m, d, 1), "EYE"), `${m} ${d}`).toEqual([]);
          for (const q of [...mat(S, m, d), ...mat(S, m, d, 1)]) expect(ok.has(q[2])).toBe(true);
          expect(
            [...co(m)].filter((k) => !goc.has(k)),
            `mặt ${m} ${d}`,
          ).toEqual([]);
        }
      }
      for (const m of MA_MAT_LO_15) expect(mat(S, m, "up")).toEqual([]);
    },
  );

  it.each(CO)("%s: nét riêng: kinh ngạc / râu bạc / khóc ròng / mặt nạ dưỡng da", (_i, S) => {
    const ben = (p: Diem[]) => [p.filter((q) => q[0] < 0).length, p.filter((q) => q[0] >= 0).length]; // prettier-ignore
    const my = Math.round(S.headR * 0.62);
    const duoi = (p: Diem[]) => Math.max(...p.map((q) => q[1]));
    // 75: lòng miệng sẫm cao hai hàng, vành môi bọc trên và hai bên
    const ho = mat(S, 75);
    const long = cua(ho, "GRIP");
    expect(long).toHaveLength(4);
    expect(new Set(long.map((q) => q[1])).size).toBe(2);
    const moi = cua(ho, "LIP");
    for (const [x, y] of long)
      expect(moi.some((q) => q[1] === y && Math.abs(q[0] - x) === 1) && moi.some((q) => q[0] === x && q[1] < y)).toBe(true); // prettier-ignore
    // 76: râu trắng phủ hai má xuống quá miệng, môi lộ giữa râu
    const rau = cua(mat(S, 76, "down", 1), "WHITE");
    expect(Math.min(...ben(rau))).toBeGreaterThanOrEqual(9);
    expect(duoi(rau)).toBeGreaterThanOrEqual(my + 1);
    expect(rau.filter((q) => q[1] < my - 1 && Math.abs(q[0] + 0.5) < 2)).toEqual([]);
    expect(cua(mat(S, 76), "LIP").length).toBe(2);
    // 77: mỗi bên một dòng lệ liền từ dưới mắt tới ngang miệng, hai sắc trắng
    const le = cua(mat(S, 77, "down", 1), "WHITE");
    expect(cum(le)).toBe(2);
    expect(Math.min(...ben(le))).toBeGreaterThanOrEqual(3);
    expect(duoi(le)).toBeGreaterThanOrEqual(my - 1);
    expect(new Set(le.map((q) => q[2])).size).toBe(2);
    for (const s of [-1, 1]) {
      const dong = le.filter((q) => (q[0] + 0.5) * s > 0);
      const dauLe = dong.filter((q) => q[1] === Math.min(...dong.map((v) => v[1])));
      expect(
        dauLe.every((q) => q[2] === dai("WHITE")[2]),
        "đầu dòng lệ xanh nhạt",
      ).toBe(true);
    }
    // 78: tấm trắng liền phủ trán, má và cằm; sắc mắt và môi vẫn lộ qua lỗ
    const na = cua(mat(S, 78, "down", 1), "WHITE");
    expect(cum(na)).toBeLessThanOrEqual(2); // cỡ nhỏ: lỗ mắt có thể cắt rời một mẩu ở đuôi mắt
    expect(na.length).toBeGreaterThanOrEqual(S.headR * 7);
    expect(cua(mat(S, 78), "EYE").length).toBeGreaterThanOrEqual(2);
    expect(cua(mat(S, 78), "LIP").length).toBe(2);
    expect(Math.min(...na.map((q) => q[1]))).toBeLessThan(-2);
    expect(duoi(na)).toBeGreaterThan(my);
  });
});

describe("phụ kiện 59-62", () => {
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
              const moi = MA_PHU_KIEN_15.map((m: string) => ve(S, m, g, d, a, f)) as Diem[][];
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
              ].map((m) => ve(S, m, g, d, a, f)); // prettier-ignore
              const het = [...cu, ...moi].map((p) => JSON.stringify(p));
              expect(new Set(het).size).toBe(f ? 4 : 56);
              moi.forEach((p, i) => {
                const nhan = `${MA_PHU_KIEN_15[i]} ${g} ${d} ${a} ${f}`;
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

  it.each(CO)("%s: nét riêng: rồng con / vòng lửa / rương báu / bong bóng", (_i, S) => {
    for (const g of GENDERS)
      for (const d of DRAWN_DIRS) {
        const nhan = `${g} ${d}`;
        const J = skeleton(S, g, d, "idle", 0) as any;
        const nhip = (m: string) => [0, 1, 2, 3, 4, 5].map((f) => ve(S, m, g, d, "walk", f));
        for (const m of MA_PHU_KIEN_15)
          expect(new Set(nhip(m).map((p) => JSON.stringify(p))).size, `${m} ${nhan}: động theo nhịp`).toBeGreaterThan(1); // prettier-ignore
        // 59: rồng ngang tầm đầu, bụng trắng, cánh màu phụ lúc cao lúc thấp hơn lưng
        const cao = (p: Diem[]) => Math.min(...p.map((q) => q[1]));
        for (const p of nhip("59")) {
          expect(cum(p), nhan).toBe(1);
          expect(cua(p, "MAIN").length, nhan).toBeGreaterThanOrEqual(18);
          expect(cua(p, "WHITE").length, nhan).toBeGreaterThanOrEqual(3);
          expect(cao(p), nhan).toBeLessThan(J.headAnchor.y);
        }
        const canh = nhip("59").map((p) => tb(cua(p, "SUB"), 1) - tb(cua(p, "MAIN"), 1));
        expect(Math.max(...canh) - Math.min(...canh), `${nhan}: vỗ cánh`).toBeGreaterThan(2);
        const dayCanh = nhip("59").map(
          (p) => Math.max(...cua(p, "SUB").map((q) => q[1])) - cao(cua(p, "SUB")),
        );
        expect(new Set(dayCanh).size, `${nhan}: hai dáng cánh`).toBeGreaterThan(1);
        const caoCanh = nhip("59").map((p) => cao(cua(p, "SUB")) - cao(cua(p, "MAIN")));
        expect([Math.min(...caoCanh) < 1, Math.max(...caoCanh) > 1], `${nhan}: cánh nâng rồi hạ`).toEqual([true, true]); // prettier-ignore
        // 60: lửa thấp hơn hông, có ở cả hai bên người, mỗi ngọn lõi vàng / sáng
        const lua = ve(S, "60", g, d);
        expect(cao(lua), nhan).toBeGreaterThan(J.hipC.y);
        for (const s of [-1, 1]) expect(lua.filter((q) => (q[0] + 0.5 - J.hipC.x) * s > 5).length, `${nhan} ${s}`).toBeGreaterThanOrEqual(15); // prettier-ignore
        expect(cua(lua, "SUB", "GOLD").length, nhan).toBeGreaterThanOrEqual(10);
        // 61: rương sát đất, liền khối ở mọi nhịp; nắp hé thì có một hàng vàng thêm và rương cao lên
        const ruong = nhip("61");
        for (const p of ruong) {
          expect(Math.max(...p.map((q) => q[1])), nhan).toBeGreaterThanOrEqual(S.ground - 3);
          expect(cum(p), nhan).toBe(1);
        }
        const cao61 = ruong.map(cao);
        expect(Math.max(...cao61) - Math.min(...cao61), `${nhan}: hé nắp`).toBe(d === "up" ? 0 : 1);
        // 62: ba bóng ba màu cao ngang đầu trở lên, dây thả xuống dưới vai
        const bong = ve(S, "62", g, d);
        for (const r of ["MAIN", "SUB", "GOLD"]) {
          expect(cua(bong, r).length, `${nhan} ${r}`).toBeGreaterThanOrEqual(12);
          expect(tb(cua(bong, r), 1), `${nhan} ${r}`).toBeLessThan(J.headAnchor.y + 1);
        }
        expect(cum(bong), nhan).toBe(1);
        expect(Math.max(...bong.map((q) => q[1])), nhan).toBeGreaterThan(J.shC.y);
      }
  });
});

describe("ngoại hình vũ khí 64-67", () => {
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
      ];
      expect(new Set(het.map((m) => JSON.stringify(o(S, m)))).size).toBe(het.length);
      for (const m of MA_KIEM_LO_15) {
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

  it.each(CO)("%s: nét riêng: búa gỗ / cà rốt / trống bỏi / kẹo bông", (_i, S) => {
    const luoi = (m: string) => o(S, m).filter((q) => q[0] > 3);
    const max = (p: Diem[], i: 0 | 1) => Math.max(...p.map((q) => q[i]));
    const min = (p: Diem[], i: 0 | 1) => Math.min(...p.map((q) => q[i]));
    const rong = (p: Diem[]) => max(p, 1) - min(p, 1) + 1;
    const cot = (p: Diem[], x: number) => p.filter((q) => q[0] === x).length;
    // 64: đầu búa vuông: mọi cột rộng bằng nhau, hai đai sắt hai bên
    const bua = cua(luoi("64"), "MAIN", "SUB");
    const cotBua = [...new Set(bua.map((q) => q[0]))].map((x) => cot(bua, x));
    expect(Math.min(...cotBua)).toBeGreaterThanOrEqual(10);
    expect(new Set(cotBua).size).toBe(1);
    const dai_ = cua(luoi("64"), "SUB");
    expect(Math.min(dai_.filter((q) => q[1] < 0).length, dai_.filter((q) => q[1] >= 0).length)).toBeGreaterThanOrEqual(4); // prettier-ignore
    // 65: củ thon dần về mũi, chùm lá ở phía tay
    const cu = cua(luoi("65"), "MAIN");
    const giua = Math.round((min(cu, 0) + max(cu, 0)) / 2);
    expect(rong(cu)).toBeGreaterThanOrEqual(5);
    expect(rong(cu.filter((q) => q[0] > max(cu, 0) - 3))).toBeLessThan(rong(cu.filter((q) => q[0] <= giua)) - 2); // prettier-ignore
    expect(tb(cua(o(S, "65"), "SUB"), 0)).toBeLessThan(min(cu, 0) + 1);
    // 66: mặt trống trắng nằm trong viền đỏ, hai hạt vàng thò ra hai bên
    const mat = cua(luoi("66"), "WHITE");
    const vien = cua(luoi("66"), "MAIN");
    expect(mat.length).toBeGreaterThanOrEqual(20);
    expect(max(vien, 0)).toBeGreaterThan(max(mat, 0));
    const hat = cua(luoi("66"), "GOLD");
    expect([min(hat, 1) < min(vien, 1), max(hat, 1) > max(vien, 1)]).toEqual([true, true]);
    // 67: cuộn kẹo to ở nửa xa, que tre nâu (không trắng: trông như khe hở) phía tay
    const keo = cua(luoi("67"), "MAIN", "SUB");
    expect(cum(keo)).toBe(1);
    expect(rong(keo)).toBeGreaterThanOrEqual(10);
    expect(cua(o(S, "67"), "WHITE")).toEqual([]);
    const que = cua(o(S, "67"), "GRIP").filter((q) => q[2] !== dai("GRIP")[3]);
    expect(que.length).toBeGreaterThanOrEqual(1);
    expect(max(que, 0)).toBeLessThanOrEqual(min(keo, 0) + 1);
  });
});

it("tờ lớp và thẻ đã commit đúng bằng đầu ra của mã; gói game có đúng các tờ 40x52 của món được giữ", () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "lo-15-"));
  try {
    writeLo15(path.join(dir, "lop"));
    for (const S of SZ) {
      const [a, b] = [path.join(dir, "lop", S.id), repo(`docs/art/ngoai-hinh/lo-15/${S.id}`)];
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
    writeLo15TuLam(dir);
    const doc = (d: string) => JSON.parse(fs.readFileSync(path.join(d, "manifest.json"), "utf-8"));
    const [moi, cu] = [doc(dir), doc(repo("docs/art/tu-lam"))];
    const the = theLo15() as any[];
    expect(the.map((t) => t.ma)).toEqual([
      ...MA_TOC_LO_15.map((m: number) => `TOC-${m}`),
      ...MA_MAT_LO_15.map((m: number) => `MAT-${m}`),
      ...MA_PHU_KIEN_15.map((m) => `PK-${m}`),
      ...MA_KIEM_LO_15.map((m: string) => `VK-${m.padStart(2, "0")}`),
    ]);
    for (const t of the) {
      expect(cu.ma[t.ma]).toEqual(moi.ma[t.ma]);
      expect(t.chu_thich.length, t.ma).toBeLessThanOrEqual(200);
      expect(t.chu_thich).not.toContain("undefined");
      expect(
        fs
          .readFileSync(repo(`docs/art/tu-lam/${t.ma}/T.png`))
          .equals(fs.readFileSync(path.join(dir, t.ma, "T.png"))),
        `${t.ma} lệch: chạy node client/scripts/avatar/the-lo-15.mjs`,
      ).toBe(true);
    }
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
}, 60000);
