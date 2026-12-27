// Lô ngoại hình mười hai (QUYET_DINH_M3 mục 100.4, #2830): kiểu tóc 65-68, mặt 63-66, phụ kiện 47-50, ngoại hình vũ khí 52-55.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { COSMETICS } from "../../../shared/src/cosmetics";
import { composeFrame, LOOKS } from "./compose.mjs";
import { MA_MAT_MOI, MA_TOC_MOI } from "./dau-moi.mjs";
import { MA_MAT_MOI_2, MA_TOC_MOI_2 } from "./dau-moi-2.mjs";
import { DRAWN_DIRS, GENDERS, SHEET_ANIMS, writeLo12 } from "./gen-avatar.mjs";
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
import * as LO11 from "./lo-12.mjs";
import { MA_KIEM_LO_9, MA_MAT_LO_9, MA_PHU_KIEN_9, MA_TOC_LO_9 } from "./lo-9.mjs";
import { MA_MAT, matTile } from "./mat.mjs";
import { duocGiu } from "./mon-giu.mjs";
import { MA_PHU_KIEN_2, phuKienLayer2 } from "./phu-kien-2.mjs";
import { MA_PHU_KIEN_3 } from "./phu-kien-3.mjs";
import { SIZES, skeleton } from "./rig.mjs";
import { MA_SHOP } from "./shop.mjs";
import { theLo12, writeLo12TuLam } from "./the-lo-12.mjs";
import { MA_TOC, tocSau, tocTruoc } from "./toc.mjs";

const { KIEM_LO_12, KIEM_LO_12_MAU, MA_KIEM_LO_12, MA_MAT_LO_12, MA_PHU_KIEN_12, MA_TOC_LO_12, PHU_KIEN_12, PHU_KIEN_12_MAU, TOC_LO_12 } = LO11 as any; // prettier-ignore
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
  expect(MA_TOC_LO_12).toEqual([65, 66, 67, 68]);
  expect(MA_KIEM_LO_12).toEqual(["52", "53", "54", "55"]);
  expect(Object.keys(KIEM_LO_12_MAU)).toEqual(MA_KIEM_LO_12);
  expect(MA_MAT_LO_12).toEqual([63, 64, 65, 66]);
  expect(MA_PHU_KIEN_12).toEqual(["47", "48", "49", "50"]);
  expect(Object.keys(PHU_KIEN_12_MAU)).toEqual(MA_PHU_KIEN_12);
  for (const [o, ds] of [
    ["hair", MA_TOC_LO_12],
    ["weaponSkin", MA_KIEM_LO_12.map(Number)],
    ["face", MA_MAT_LO_12],
    ["accessory", MA_PHU_KIEN_12.map(Number)],
  ] as const)
    for (const c of COSMETICS.filter((k) => k.slot === o)) expect(ds).not.toContain(c.code);
  for (const g of ["nam", "nu"])
    expect(Object.values(TOC_LO_12).filter((d: any) => d.cho === g)).toHaveLength(2);
  const id = [...Object.values(KIEM_LO_12), ...Object.values(PHU_KIEN_12)].map((d: any) => d.id);
  expect(new Set([...id, ...COSMETICS.map((c) => c.id)]).size).toBe(id.length + COSMETICS.length);
});

describe("kiểu tóc 65-68", () => {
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
      for (const m of MA_TOC_LO_12)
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
      for (const t of MA_TOC_LO_12) {
        const toc = new Set(truoc(S, t, d).map((q) => `${q[0]},${q[1]}`));
        for (const f of MAT_HET)
          for (const [x, y] of cua(dau(S, matTile(S, d, 0, f)), "EYE"))
            if ((f !== 9 || y > 0) && toc.has(`${x},${y}`)) expect.fail(`tóc ${t} mặt ${f} ${d}`);
      }
  });

  it.each(CO)("%s: nét riêng của từng kiểu", (_i, S) => {
    const R = S.headR;
    const ben = (p: Diem[]) => [p.filter((q) => q[0] < 0).length, p.filter((q) => q[0] >= 0).length]; // prettier-ignore
    const rong = (p: Diem[]) =>
      Math.max(...p.map((q) => q[0])) - Math.min(...p.map((q) => q[0])) + 1;
    const tren = (p: Diem[]) => Math.min(...p.map((q) => q[1]));
    // 65: ba lưỡi lửa cao thấp lệch nhau (đều nhau thành vương miện), lưỡi cao nhất ngả lệch tâm, chân lửa là màu TÓC, lõi vàng ít
    for (const p of [truoc(S, 65), sau(S, 65)]) {
      const dinh = p.filter((q) => q[1] < -R);
      const cao = tren(dinh);
      expect(cao).toBeLessThan(-R * 1.8);
      const x0 = dinh.find((q) => q[1] === cao)![0];
      expect(Math.abs(x0 + 0.5)).toBeGreaterThan(R * 0.3);
      const phia = (k: number) => dinh.filter((q) => (q[0] - x0) * Math.sign(-x0) >= k);
      expect(tren(phia(Math.round(R)))).toBeGreaterThan(cao + 1);
      expect(cua(p, "HAIR").filter((q) => q[1] < -R * 0.8).length).toBeGreaterThanOrEqual(R * 1.2);
      expect(cua(dinh, "SUB").length).toBeGreaterThanOrEqual(R * 2);
      expect(cua(dinh, "GOLD").length).toBeLessThan(cua(dinh, "SUB").length / 3);
      expect(cua(p, "SUB").filter((q) => q[1] > 0).length, "lửa bén ngọn tóc").toBeGreaterThanOrEqual(2); // prettier-ignore
    }
    // 66: vòng vàng kín, búi tóc nằm lọt giữa hai vành trái phải, ngọc ở đỉnh
    for (const p of [truoc(S, 66), sau(S, 66)]) {
      const vong = cua(p, "GOLD");
      expect(cum([...vong, ...cua(p, "SUB")])).toBe(1);
      expect(rong(vong)).toBeGreaterThanOrEqual(R * 1.3);
      const long = cua(p, "HAIR").filter((q) => Math.abs(q[0] + 0.5) < 1);
      const kep = long.filter((q) => ben(vong.filter((v) => v[1] === q[1])).every((n) => n > 0));
      expect(kep.length).toBeGreaterThanOrEqual(4);
      expect(tren(cua(p, "SUB"))).toBeLessThanOrEqual(tren(vong));
    }
    // 67: vòng hoa trải gần kín bề ngang trán, năm nhuỵ vàng, có cả hoa màu dây lẫn hoa trắng ở hai bên
    for (const p of [truoc(S, 67), sau(S, 67)]) {
      expect(cua(p, "GOLD")).toHaveLength(5);
      expect(rong(cua(p, "SUB"))).toBeGreaterThan(R * 1.7);
      expect(Math.min(...ben(cua(p, "WHITE")))).toBeGreaterThanOrEqual(3);
    }
    // 68: nơ hai cánh loe ra ngoài: mép cánh cao hơn chỗ thắt, nút màu dây ở giữa; nhìn ngang thì hẹp lại
    const no = (d: string) => (d === "up" ? sau(S, 68, d) : truoc(S, 68, d)).filter((q) => q[1] < -R); // prettier-ignore
    for (const d of ["down", "up"]) {
      const caoCot = (x: number) => no(d).filter((q) => q[0] === x).length;
      const n = Math.round(R * 0.8);
      expect(Math.min(caoCot(-n), caoCot(n - 1)), d).toBeGreaterThan(R * 0.6);
      expect(Math.min(...no(d).filter((q) => Math.abs(q[0] + 0.5) < 1).map((q) => q[1])), d).toBeGreaterThan(tren(no(d))); // prettier-ignore
      expect(Math.max(...cua(no(d), "SUB").map((q) => Math.abs(q[0] + 0.5))), d).toBeLessThan(2);
    }
    expect(rong(no("right"))).toBeLessThan(rong(no("down")));
  });
});

describe("khuôn mặt 63-66", () => {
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
        for (const m of MA_MAT_LO_12) {
          expect(cua(mat(S, m, d), "EYE").length + cua(mat(S, m, d), "GOLD").length, `${m} ${d}`).toBeGreaterThan(0); // prettier-ignore
          expect(cua(mat(S, m, d, 1), "EYE"), `${m} ${d}`).toEqual([]);
          for (const q of [...mat(S, m, d), ...mat(S, m, d, 1)]) expect(ok.has(q[2])).toBe(true);
          expect(
            [...co(m)].filter((k) => !goc.has(k)),
            `mặt ${m} ${d}`,
          ).toEqual([]);
        }
      }
      for (const m of MA_MAT_LO_12) expect(mat(S, m, "up")).toEqual([]);
    },
  );

  it.each(CO)("%s: nét riêng: râu quai nón / lè lưỡi / ngậm hồng / tia sét", (_i, S) => {
    const ben = (p: Diem[]) => [p.filter((q) => q[0] < 0).length, p.filter((q) => q[0] >= 0).length]; // prettier-ignore
    const my = Math.round(S.headR * 0.62);
    // 63: râu cân hai bên hàm, phủ cả dưới miệng, chừa miệng
    const rau = cua(mat(S, 63), "HAIR").filter((q) => q[1] >= my);
    expect(ben(rau)[0]).toBe(ben(rau)[1]);
    expect(rau.length).toBeGreaterThanOrEqual(S.headR);
    expect(rau.filter((q) => q[1] === my && Math.abs(q[0] + 0.5) < 1.6)).toEqual([]);
    expect(rau.some((q) => q[1] > my && Math.abs(q[0] + 0.5) < 1)).toBe(true);
    // 64: lưỡi hẹp hơn miệng, thè xuống dưới miệng ít nhất một hàng
    const moi = cua(mat(S, 64), "LIP").filter((q) => Math.abs(q[0] + 0.5) < 3);
    const hang = (y: number) => moi.filter((q) => q[1] === y).length;
    expect(hang(my + 1)).toBeGreaterThanOrEqual(2);
    expect(hang(my)).toBeGreaterThan(hang(my + 1));
    // 65: bông hồng ở giữa miệng: một nhuỵ vàng, cánh đỏ đủ bốn phía; cuống chỉ chìa MỘT bên (vắt ngang thành ria)
    const hoa = mat(S, 65);
    const nhuy = cua(hoa, "GOLD");
    expect(nhuy).toHaveLength(1);
    const [nx, ny] = nhuy[0]!;
    expect(Math.abs(nx + 0.5)).toBeLessThan(1.5);
    const canh = new Set(cua(hoa, "LIP").map((q) => `${q[0]},${q[1]}`));
    for (const [i, j] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) expect(canh.has(`${nx + i!},${ny + j!}`), `${i},${j}`).toBe(true); // prettier-ignore
    expect(cua(hoa, "GRIP").length).toBeGreaterThanOrEqual(1);
    expect(ben(cua(hoa, "GRIP"))[1]).toBe(0);
    // 66: tia sét vàng một bên, có cả trên lẫn dưới mắt; mở mắt thì mắt ấy loé vàng
    const set = cua(mat(S, 66), "GOLD");
    expect(ben(set)[0]).toBe(0);
    expect(set.filter((q) => q[1] < 0).length).toBeGreaterThanOrEqual(3);
    expect(set.filter((q) => q[1] > 1).length).toBeGreaterThanOrEqual(2);
    expect(set.length).toBeGreaterThan(cua(mat(S, 66, "down", 1), "GOLD").length);
  });
});

describe("phụ kiện 47-50", () => {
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
              const moi = MA_PHU_KIEN_12.map((m: string) => ve(S, m, g, d, a, f)) as Diem[][];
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
              ].map((m) => ve(S, m, g, d, a, f)); // prettier-ignore
              const het = [...cu, ...moi].map((p) => JSON.stringify(p));
              expect(new Set(het).size).toBe(f ? 4 : 44);
              moi.forEach((p, i) => {
                const nhan = `${MA_PHU_KIEN_12[i]} ${g} ${d} ${a} ${f}`;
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

  it.each(CO)("%s: nét riêng: chuông vàng / chín đuôi / cành đào / hồ lô", (_i, S) => {
    for (const g of GENDERS) {
      const J = skeleton(S, g, "down", "idle", 0) as any;
      const gx = J.shC.x;
      const ben = (p: Diem[], r = 0) => [p.filter((q) => q[0] + 0.5 < gx - r).length, p.filter((q) => q[0] + 0.5 > gx + r).length]; // prettier-ignore
      const rong = (p: Diem[]) => Math.max(...p.map((q) => q[0])) - Math.min(...p.map((q) => q[0])) + 1; // prettier-ignore
      for (const m of MA_PHU_KIEN_12)
        expect(
          new Set([0, 1, 2, 3, 4, 5].map((f) => JSON.stringify(ve(S, m, g, "down", "walk", f)))).size, // prettier-ignore
          `${m}: động theo nhịp`,
        ).toBeGreaterThan(1);
      for (const d of DRAWN_DIRS) {
        // 47: chuông loe dần từ đỉnh xuống miệng, trùm quá đỉnh đầu, hai đai đồng tách rời
        const ch = ve(S, "47", g, d);
        const be = (y: number) => rong(ch.filter((q) => q[1] === y));
        expect(Math.min(...ch.map((q) => q[1])), d).toBeLessThan(J.headAnchor.y - S.headR);
        expect(be(6), d).toBeLessThan(be(Math.round(S.ground / 2)));
        expect(be(S.ground - 6), d).toBeGreaterThan(be(Math.round(S.ground / 2)));
        const hang = [...new Set(cua(ch, "SUB").map((q) => q[1]))].sort((a, b) => a - b);
        expect(hang.filter((y, i) => !i || y > hang[i - 1]! + 1).length, d).toBe(2);
      }
      // 48: nhìn sau đủ chín chót đuôi tách rời, thân đuôi trắng nhiều hơn chót
      const duoi = ve(S, "48", g, "up");
      expect(cum(cua(duoi, "SUB"))).toBeGreaterThanOrEqual(8);
      expect(cua(duoi, "MAIN").length).toBeGreaterThan(cua(duoi, "SUB").length);
      expect(Math.min(...ben(cua(ve(S, "48", g, "down"), "SUB"), J.G.shHW + 4))).toBeGreaterThanOrEqual(8); // prettier-ignore
      for (const d of ["down", "up"]) {
        // 49: hoa ở cả hai bên, hoa nhiều hơn cành, mỗi bên ít nhất ba nhuỵ
        const dao = ve(S, "49", g, d);
        expect(Math.min(...ben(cua(dao, "MAIN"))), d).toBeGreaterThanOrEqual(25);
        expect(Math.min(...ben(cua(dao, "GOLD"))), d).toBeGreaterThanOrEqual(5);
        expect(cua(dao, "GRIP").length, d).toBeGreaterThanOrEqual(4);
      }
      // 50: bầu lớn dưới trái, bầu nhỏ trên phải, nút vàng cao nhất bên phải
      const lo = ve(S, "50", g, "up");
      const [t, p] = [true, false].map((k) => cua(lo, "MAIN").filter((q) => q[0] + 0.5 < gx === k)) as [Diem[], Diem[]]; // prettier-ignore
      const tb = (q: Diem[]) => q.reduce((a, v) => a + v[1], 0) / q.length;
      expect(tb(t)).toBeGreaterThan(tb(p) + 8);
      expect(t.length).toBeGreaterThan(p.length);
      expect(ben(cua(lo, "GOLD"))[0]).toBe(0);
      expect(cua(ve(S, "50", g, "right"), "SUB").length).toBeGreaterThanOrEqual(3);
    }
  });
});

describe("ngoại hình vũ khí 52-55", () => {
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
      ];
      expect(new Set(het.map((m) => JSON.stringify(o(S, m)))).size).toBe(het.length);
      for (const m of MA_KIEM_LO_12) {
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

  it.each(CO)("%s: nét riêng: đuốc / xẻng nguyệt nha / chiến kỳ / sao năm cánh", (_i, S) => {
    const luoi = (m: string) => o(S, m).filter((q) => q[0] > 3);
    const max = (p: Diem[], i: 0 | 1) => Math.max(...p.map((q) => q[i]));
    const min = (p: Diem[], i: 0 | 1) => Math.min(...p.map((q) => q[i]));
    const rong = (p: Diem[]) => max(p, 1) - min(p, 1) + 1;
    // 52: lõi lửa màu phụ nằm lọt trong lửa đỏ, ngọn đỏ vuốt nhọn ở mũi, chén vàng sau lửa
    const [lua, loi] = [cua(luoi("52"), "MAIN"), cua(luoi("52"), "SUB")];
    expect(max(loi, 0)).toBeLessThan(max(lua, 0) - 1);
    expect(rong(loi)).toBeLessThan(rong(lua));
    expect(rong(lua.filter((q) => q[0] === max(lua, 0)))).toBeLessThanOrEqual(3);
    expect(min(cua(luoi("52"), "GOLD"), 0)).toBeLessThan(min(lua, 0));
    // 53: hai sừng trăng chìa ra trước, giữa hai sừng là khoảng trống
    const trang = cua(luoi("53"), "MAIN");
    const dau = trang.filter((q) => q[0] >= max(trang, 0) - 1);
    expect(cum(dau)).toBe(2);
    expect(rong(trang)).toBeGreaterThanOrEqual(10);
    // 54: cờ chỉ bay một bên cán, đuôi nheo: giữa cờ khuyết vào so với hai góc
    const co = cua(luoi("54"), "MAIN", "SUB", "WHITE");
    expect(min(co, 1)).toBeGreaterThanOrEqual(1);
    const nheo = [...new Set(co.map((q) => q[1]))].some((y) => {
      const x = co.filter((q) => q[1] === y).map((q) => q[0]).sort((u, v) => u - v); // prettier-ignore
      return x.some((v, i) => i > 1 && i < x.length - 1 && v > x[i - 1]! + 1);
    });
    expect(nheo).toBe(true);
    // cán 53 và 54 kéo ra sau tay
    const sauTay = (m: string) => min(o(S, m), 0);
    for (const m of ["53", "54"]) expect(sauTay(m), m).toBeLessThan(sauTay("55") - 1);
    // 55: đi quanh tâm sao đếm được đúng năm cánh
    const sao = luoi("55");
    const ngoc = cua(sao, "SUB").filter((q) => q[0] > S.blade * 0.55);
    const cx = ngoc.reduce((t, q) => t + q[0] + 0.5, 0) / ngoc.length;
    const co5 = new Set(sao.map((q) => `${q[0]},${q[1]}`));
    // bỏ phần cán ở phía tay, chỉ đếm cánh
    const o5 = (g: number) => {
      const [x, y] = [cx + 4.8 * Math.cos(g), 4.8 * Math.sin(g)];
      return !(x < cx && Math.abs(y) < 1.6) && co5.has(`${Math.floor(x)},${Math.floor(y)}`);
    };
    let canh = 0;
    for (let i = 0; i < 360; i++) if (o5((i * Math.PI) / 180) && !o5(((i - 1) * Math.PI) / 180)) canh++; // prettier-ignore
    expect(canh).toBe(5);
  });
});

it("tờ lớp và thẻ đã commit đúng bằng đầu ra của mã; gói game có đúng các tờ 40x52 của món được giữ", () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "lo-12-"));
  try {
    writeLo12(path.join(dir, "lop"));
    for (const S of SZ) {
      const [a, b] = [path.join(dir, "lop", S.id), repo(`docs/art/ngoai-hinh/lo-12/${S.id}`)];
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
    writeLo12TuLam(dir);
    const doc = (d: string) => JSON.parse(fs.readFileSync(path.join(d, "manifest.json"), "utf-8"));
    const [moi, cu] = [doc(dir), doc(repo("docs/art/tu-lam"))];
    const the = theLo12() as any[];
    expect(the.map((t) => t.ma)).toEqual([
      ...MA_TOC_LO_12.map((m: number) => `TOC-${m}`),
      ...MA_MAT_LO_12.map((m: number) => `MAT-${m}`),
      ...MA_PHU_KIEN_12.map((m) => `PK-${m}`),
      ...MA_KIEM_LO_12.map((m: string) => `VK-${m.padStart(2, "0")}`),
    ]);
    for (const t of the) {
      expect(cu.ma[t.ma]).toEqual(moi.ma[t.ma]);
      expect(t.chu_thich.length, t.ma).toBeLessThanOrEqual(200);
      expect(t.chu_thich).not.toContain("undefined");
      expect(
        fs
          .readFileSync(repo(`docs/art/tu-lam/${t.ma}/T.png`))
          .equals(fs.readFileSync(path.join(dir, t.ma, "T.png"))),
        `${t.ma} lệch: chạy node client/scripts/avatar/the-lo-12.mjs`,
      ).toBe(true);
    }
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
}, 60000);
