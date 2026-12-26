// Lô ngoại hình mười chín (QUYET_DINH_M3 mục 100.4, #2830): kiểu tóc 93-96, mặt 91-94, phụ kiện 75-78, ngoại hình vũ khí 80-83.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { COSMETICS } from "../../../shared/src/cosmetics";
import { composeFrame, LOOKS } from "./compose.mjs";
import { MA_MAT_MOI, MA_TOC_MOI } from "./dau-moi.mjs";
import { MA_MAT_MOI_2, MA_TOC_MOI_2 } from "./dau-moi-2.mjs";
import { DRAWN_DIRS, GENDERS, SHEET_ANIMS, writeLo19 } from "./gen-avatar.mjs";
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
import * as LO19 from "./lo-19.mjs";
import { MA_KIEM_LO_9, MA_MAT_LO_9, MA_PHU_KIEN_9, MA_TOC_LO_9 } from "./lo-9.mjs";
import { MA_MAT, matTile } from "./mat.mjs";
import { MA_PHU_KIEN_2, phuKienLayer2 } from "./phu-kien-2.mjs";
import { MA_PHU_KIEN_3 } from "./phu-kien-3.mjs";
import { SIZES, skeleton } from "./rig.mjs";
import { MA_SHOP } from "./shop.mjs";
import { theLo19, writeLo19TuLam } from "./the-lo-19.mjs";
import { MA_TOC, tocLay, tocSau, tocTruoc } from "./toc.mjs";

const { KIEM_LO_19, KIEM_LO_19_MAU, MA_KIEM_LO_19, MA_MAT_LO_19, MA_PHU_KIEN_19, MA_TOC_LO_19, PHU_KIEN_19, PHU_KIEN_19_MAU, TOC_LO_19 } = LO19 as any; // prettier-ignore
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
  expect(MA_TOC_LO_19).toEqual([93, 94, 95, 96]);
  expect(MA_KIEM_LO_19).toEqual(["80", "81", "82", "83"]);
  expect(Object.keys(KIEM_LO_19_MAU)).toEqual(MA_KIEM_LO_19);
  expect(MA_MAT_LO_19).toEqual([91, 92, 93, 94]);
  expect(MA_PHU_KIEN_19).toEqual(["75", "76", "77", "78"]);
  expect(Object.keys(PHU_KIEN_19_MAU)).toEqual(MA_PHU_KIEN_19);
  for (const [o, ds] of [
    ["hair", MA_TOC_LO_19],
    ["weaponSkin", MA_KIEM_LO_19.map(Number)],
    ["face", MA_MAT_LO_19],
    ["accessory", MA_PHU_KIEN_19.map(Number)],
  ] as const)
    for (const c of COSMETICS.filter((k) => k.slot === o)) expect(ds).not.toContain(c.code);
  for (const g of ["nam", "nu"])
    expect(Object.values(TOC_LO_19).filter((d: any) => d.cho === g)).toHaveLength(2);
  const id = [...Object.values(KIEM_LO_19), ...Object.values(PHU_KIEN_19)].map((d: any) => d.id);
  expect(new Set([...id, ...COSMETICS.map((c) => c.id)]).size).toBe(id.length + COSMETICS.length);
});

describe("kiểu tóc 93-96", () => {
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
      for (const m of MA_TOC_LO_19)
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
    for (const m of MA_TOC_LO_19) {
      const mon = (p: Diem[]) => rong(cua(p, "GOLD", "WHITE", "SUB").filter((q) => q[1] < -S.headR * 0.9)); // prettier-ignore
      const thang = mon(truoc(S, m));
      expect(mon(truoc(S, m, "down_right")), `${m} trước`).toBeGreaterThan(thang * 0.5);
      expect(mon(dau(S, tocLay(S, "up_right", 0, m))), `${m} sau`).toBeGreaterThan(thang * 0.5);
    }
  });

  it.each(CO)(
    "%s: góc chéo: sao trên ngọn tùng còn đủ sắc vàng, không chỉ còn que nâu",
    (_i, S) => {
      const chot = (p: Diem[]) => {
        const day = Math.min(...p.map((q) => q[1]));
        return p.filter((q) => dai("GOLD").slice(0, 2).includes(q[2]) && q[1] < day + 3).length; // sắc tối là viền
      };
      expect(chot(truoc(S, 94, "down_right")), "trước").toBeGreaterThanOrEqual(1);
      expect(chot(dau(S, tocLay(S, "up_right", 0, 94))), "sau").toBeGreaterThanOrEqual(1);
    },
  );

  it.each(CO)("%s: không kiểu nào che mắt của mặt nào", (_i, S) => {
    for (const d of ["down", "right"])
      for (const t of MA_TOC_LO_19) {
        const toc = new Set(truoc(S, t, d).map((q) => `${q[0]},${q[1]}`));
        for (const f of MAT_HET)
          for (const [x, y] of cua(dau(S, matTile(S, d, 0, f)), "EYE"))
            if ((f !== 9 || y > 0) && toc.has(`${x},${y}`)) expect.fail(`tóc ${t} mặt ${f} ${d}`);
      }
  });

  it.each(CO)("%s: nét riêng của từng kiểu", (_i, S) => {
    const cao = (p: Diem[]) => Math.min(...p.map((q) => q[1]));
    const be = (p: Diem[], y: number) => p.filter((q) => q[1] === y).length;
    for (const [lay, huong] of [
      [(m: number) => truoc(S, m), 1],
      [(m: number) => sau(S, m), -1],
    ] as const) {
      // 93: cánh buồm trắng và cánh buồm màu dây ở hai bên cột buồm, thân thuyền vàng rộng, thót đáy
      const th = lay(93).map(([a, b, c]) => [(a + 0.5) * huong - 0.5, b, c] as Diem);
      const [trangB, mauB, than] = [cua(th, "WHITE"), cua(th, "SUB"), cua(th, "GOLD")];
      expect(trangB.length).toBeGreaterThanOrEqual(15);
      expect(mauB.filter((q) => q[1] < cao(than)).length).toBeGreaterThanOrEqual(20);
      expect(Math.max(...trangB.map((q) => q[0]))).toBeLessThan(Math.min(...mauB.filter((q) => q[1] < cao(than)).map((q) => q[0]))); // prettier-ignore
      expect(be(than, cao(than))).toBeGreaterThanOrEqual(14);
      for (const i of [1, 2]) expect(be(than, cao(than) + i)).toBeLessThan(be(than, cao(than)) - i);
      // 94: sao vàng trên ngọn, tán chia tầng (dưới xoè hơn trên, giữa hai tầng thắt lại), tuyết đọng, thân gỗ
      const tung = lay(94);
      const tan = cua(tung, "SUB", "WHITE");
      expect(cao(cua(tung, "GOLD"))).toBeLessThan(cao(tan));
      expect(be(cua(tung, "GOLD"), cao(tung))).toBe(1);
      const day = Math.max(...tan.map((q) => q[1]));
      const bac = Array.from({ length: day - cao(tan) + 1 }, (_, i) => be(tan, cao(tan) + i));
      expect(bac.filter((n, i) => i && n < bac[i - 1]!).length).toBeGreaterThanOrEqual(1);
      expect(Math.max(...bac)).toBeGreaterThanOrEqual(12);
      expect(cua(tung, "WHITE").length).toBeGreaterThanOrEqual(11);
      expect(cua(tung, "GRIP").length).toBeGreaterThanOrEqual(4);
      // 95: thân cá vàng, một con mắt ở đầu bên phải, đuôi xoè hai thuỳ bên trái, sóng màu dây dưới bụng
      const ngu = lay(95);
      const vay = cua(ngu, "GOLD");
      const mat = cua(ngu, "GRIP");
      expect(vay.length).toBeGreaterThanOrEqual(70);
      expect(mat).toHaveLength(1);
      expect(mat[0]![0]).toBeGreaterThan(tb(vay, 0) + 2);
      const traiNhat = Math.min(...vay.map((q) => q[0]));
      expect(cum(vay.filter((q) => q[0] <= traiNhat + 1))).toBe(2);
      expect(cua(ngu, "SUB").length).toBeGreaterThanOrEqual(19);
      expect(tb(cua(ngu, "SUB"), 1)).toBeGreaterThan(tb(vay, 1) + 2);
      // 96: nơ vàng hai cánh trên nắp, dải vàng chạy dọc giữa hộp, nắp rộng hơn thân
      const hop = lay(96);
      const [no, vo] = [cua(hop, "GOLD"), cua(hop, "SUB")];
      expect(cum(no.filter((q) => q[1] === cao(no)))).toBe(2);
      expect(cao(no)).toBeLessThan(cao(vo) - 2);
      const daiHop = no.filter((q) => q[1] > cao(vo) + 1);
      expect(daiHop.length).toBeGreaterThanOrEqual(9);
      for (let y = cao(vo) + 2; y < Math.max(...vo.map((q) => q[1])); y++) expect(be(daiHop, y), `hàng ${y}`).toBeGreaterThanOrEqual(2); // prettier-ignore
      for (const q of daiHop) expect(Math.abs(q[0] + 0.5)).toBeLessThan(3);
      expect(be(vo, cao(vo))).toBeGreaterThan(be(vo, cao(vo) + 3));
    }
  });
});

describe("khuôn mặt 91-94", () => {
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
        for (const m of MA_MAT_LO_19) {
          expect(cua(mat(S, m, d), "EYE").length + cua(mat(S, m, d), "GRIP", "GOLD", "LIP").length, `${m} ${d}`).toBeGreaterThan(0); // prettier-ignore
          expect(cua(mat(S, m, d, 1), "EYE"), `${m} ${d}`).toEqual([]);
          for (const q of [...mat(S, m, d), ...mat(S, m, d, 1)]) expect(ok.has(q[2])).toBe(true);
          expect(
            [...co(m)].filter((k) => !goc.has(k)),
            `mặt ${m} ${d}`,
          ).toEqual([]);
        }
      }
      for (const m of MA_MAT_LO_19) expect(mat(S, m, "up")).toEqual([]);
    },
  );

  it.each(CO)("%s: nét riêng: nhăn nhó / cấm ngôn / kính lặn / rèm ngọc", (_i, S) => {
    const my = Math.round(S.headR * 0.62);
    // 91: hai mắt là nét sẫm, chụm lại ở phía sống mũi, miệng há rộng, má hồng hai bên
    const nhan = mat(S, 91);
    expect(cua(nhan, "EYE")).toEqual([]);
    for (const h of [-1, 1]) {
      const net = cua(nhan, "GRIP").filter((q) => q[1] < my && (q[0] + 0.5) * h > 0);
      expect(net).toHaveLength(5);
      const v = net.map((q) => q[1]);
      const mui = net.filter((q) => q[1] === (Math.min(...v) + Math.max(...v)) / 2);
      expect(mui).toHaveLength(1);
      expect(Math.abs(mui[0]![0] + 0.5)).toBeLessThanOrEqual(Math.min(...net.map((q) => Math.abs(q[0] + 0.5)))); // prettier-ignore
      expect(cua(nhan, "LIP").filter((q) => q[1] < my && (q[0] + 0.5) * h > 1)).toHaveLength(2);
    }
    expect(cua(nhan, "GRIP").filter((q) => q[1] === my).length).toBeGreaterThanOrEqual(4);
    // 92: khẩu trang vải xám lam phủ nửa dưới mặt, chữ X đỏ cân hai bên nằm gọn trên vải, mắt vẫn mở
    const x = cua(mat(S, 92), "LIP");
    const x0 = Math.min(...x.map((q) => q[1]));
    expect(x.map((q) => `${q[0]},${q[1] - x0}`).sort()).toEqual(["-1,1", "-2,0", "-2,2", "0,1", "1,0", "1,2"]); // prettier-ignore
    const vai = cua(mat(S, 92), "STEEL");
    expect(vai.length).toBeGreaterThanOrEqual(22);
    expect(Math.min(...vai.map((q) => q[1]))).toBe(x0);
    expect(cum([...vai, ...x])).toBe(1);
    expect(cua(mat(S, 92), "EYE").length).toBeGreaterThanOrEqual(2);
    // 93: một mặt kính liền che hai mắt, vệt loá trắng, gọng vàng ôm kín quanh kính
    const lan = mat(S, 93);
    const [kinh, gong] = [cua(lan, "STEEL", "WHITE"), cua(lan, "GOLD")];
    expect(cua(lan, "EYE")).toEqual([]);
    expect(cum(kinh)).toBe(1);
    expect(kinh.length).toBeGreaterThanOrEqual(30);
    expect(cua(lan, "WHITE").length).toBeGreaterThanOrEqual(5);
    for (const q of kinh) for (const [i, j] of [[0, 1], [0, -1], [1, 0], [-1, 0]] as const) expect([...kinh, ...gong].some((v) => v[0] === q[0] + i && v[1] === q[1] + j)).toBe(true); // prettier-ignore
    // 94: chuỗi vàng vắt ngang, dây ngọc trai rủ dưới chuỗi ở cả hai bên, mắt vẫn lộ phía trên
    const rem = mat(S, 94);
    const chuoi = cua(rem, "GOLD");
    const hang = Math.min(...chuoi.map((q) => q[1]));
    expect(chuoi.filter((q) => q[1] === hang).length).toBeGreaterThanOrEqual(10);
    const ngoc = cua(rem, "WHITE").filter((q) => q[1] > hang);
    for (const h of [-1, 1]) expect(ngoc.filter((q) => (q[0] + 0.5) * h > 0).length).toBeGreaterThanOrEqual(2); // prettier-ignore
    // dây thưa: hai cột kề nhau không cùng có ngọc (dày thì giống nhe răng)
    const cot = [...new Set(ngoc.map((q) => q[0]))].sort((a, b) => a - b);
    for (let i = 1; i < cot.length; i++) expect(cot[i]! - cot[i - 1]!).toBeGreaterThanOrEqual(3);
    expect(cua(rem, "EYE").length).toBeGreaterThanOrEqual(2);
  });
});

describe("phụ kiện 75-78", () => {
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
              const moi = MA_PHU_KIEN_19.map((m: string) => ve(S, m, g, d, a, f)) as Diem[][];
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
              ].map((m) => ve(S, m, g, d, a, f)); // prettier-ignore
              const het = [...cu, ...moi].map((p) => JSON.stringify(p));
              expect(new Set(het).size).toBe(f ? 4 : 72);
              moi.forEach((p, i) => {
                const nhan = `${MA_PHU_KIEN_19[i]} ${g} ${d} ${a} ${f}`;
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

  it.each(CO)("%s: nét riêng: cáo con / xúc tu / đèn trời / phong hoả luân", (_i, S) => {
    const cao = (p: Diem[]) => Math.min(...p.map((q) => q[1]));
    const thap = (p: Diem[]) => Math.max(...p.map((q) => q[1]));
    for (const g of GENDERS)
      for (const d of DRAWN_DIRS) {
        const nhan = `${g} ${d}`;
        const J = skeleton(S, g, d, "idle", 0) as any;
        const nhip = (m: string) => [0, 1, 2, 3, 4, 5].map((f) => ve(S, m, g, d, "walk", f));
        for (const m of MA_PHU_KIEN_19)
          expect(new Set(nhip(m).map((p) => JSON.stringify(p))).size, `${m} ${nhan}: động theo nhịp`).toBeGreaterThan(1); // prettier-ignore
        const lung = d === "up" || d === "up_right";
        // 75: lông cam là phần lớn thân, đứng sát đất bên chân, chót đuôi / má trắng; vòng cổ đỏ khi thấy mặt
        const caoCon = ve(S, "75", g, d);
        expect(thap(caoCon), nhan).toBe(S.ground - 1);
        expect(cao(caoCon), nhan).toBeGreaterThan(J.hipC.y);
        expect(cua(caoCon, "MAIN").length, `${nhan}: lông`).toBeGreaterThanOrEqual(35);
        expect(cua(caoCon, "WHITE").length, `${nhan}: trắng`).toBeGreaterThanOrEqual(5);
        expect(cua(caoCon, "SUB").length > 0, `${nhan}: vòng cổ`).toBe(!lung);
        expect(Math.abs(tb(caoCon, 0) - J.hipC.x), nhan).toBeGreaterThan(8);
        // 76: mỗi bên hai xúc tu tách nhau, một vươn lên một chúc xuống, giác hút sáng; nhìn ngang chỉ sau lưng
        const xuc = ve(S, "76", g, d);
        for (const h of d === "right" ? [-1] : [-1, 1]) {
          const p = xuc.filter((q) => (q[0] + 0.5 - J.hipC.x) * h > 10);
          expect(cum(p), `${nhan} xúc tu ${h}`).toBe(2);
          expect(thap(p) - cao(p), `${nhan} xoè ${h}`).toBeGreaterThanOrEqual(19);
          expect(cua(p, "SUB").length, `${nhan} giác ${h}`).toBeGreaterThanOrEqual(5);
          // chấm nhỏ, không phải dải sáng dài
          expect(cua(p, "SUB").length, `${nhan} giác nhỏ ${h}`).toBeLessThan(
            cua(p, "MAIN").length * 0.4,
          );
          expect(cum(cua(p, "SUB")), `${nhan} giác rời ${h}`).toBeGreaterThanOrEqual(3);
        }
        if (d === "right")
          expect(
            xuc.filter((q) => q[0] > J.hipC.x + 4),
            nhan,
          ).toEqual([]);
        // 77: chụp giấy phình trên thót dưới, lửa vàng trắng ở nửa dưới, lơ lửng ngang đầu
        const den = ve(S, "77", g, d);
        const [giay, lua] = [cua(den, "MAIN"), cua(den, "GOLD", "WHITE")];
        expect(giay.length, nhan).toBeGreaterThanOrEqual(41);
        expect(lua.length, nhan).toBeGreaterThanOrEqual(23);
        expect(tb(lua, 1), nhan).toBeGreaterThan(tb(giay, 1) + 2);
        expect(thap(den), nhan).toBeLessThan(J.hipC.y);
        const be = (y: number) => den.filter((q) => q[1] === y).length;
        expect(be(cao(den) + 4), nhan).toBeGreaterThan(be(cao(den) + 10) + 2);
        // nan xoay: có nhịp chữ thập (nan thẳng đứng) và có nhịp chữ X, nhịp nào cũng đủ nan
        for (const p of nhip("78")) {
          const [v, l] = [cua(p, "GOLD"), cua(p, "GRIP")].map((k) => k.filter((q) => q[0] + 0.5 < J.hipC.x)) as [Diem[], Diem[]]; // prettier-ignore
          if (!l.length) continue;
          const [cx, cy] = [(Math.min(...l.map((q) => q[0])) + Math.max(...l.map((q) => q[0])) + 1) / 2, (cao(l) + thap(l) + 1) / 2]; // prettier-ignore
          expect(v.filter((q) => Math.hypot(q[0] + 0.5 - cx, q[1] + 0.5 - cy) < 3.2).length, `${nhan} nan theo nhịp`).toBeGreaterThanOrEqual(5); // prettier-ignore
        }
        // 78: mỗi bên một bánh xe: vành vàng quanh lòng tối có nan, lửa đỏ bốc lên trên, chạm đất
        const luan = ve(S, "78", g, d);
        for (const h of [-1, 1]) {
          const p = luan.filter((q) => (q[0] + 0.5 - J.hipC.x) * h > 0);
          const [vanh, long, luaDo] = [cua(p, "GOLD"), cua(p, "GRIP"), cua(p, "MAIN")];
          expect(long.length, `${nhan} lòng ${h}`).toBeGreaterThanOrEqual(28);
          const [cx, cy] = [tb(long, 0), tb(long, 1)];
          expect(vanh.filter((q) => Math.hypot(q[0] + 0.5 - cx, q[1] + 0.5 - cy) < 3.2).length, `${nhan} nan ${h}`).toBeGreaterThanOrEqual(9); // prettier-ignore
          expect(cao(vanh), nhan).toBeLessThan(cao(long));
          expect(thap(vanh), nhan).toBeGreaterThan(thap(long));
          expect(luaDo.filter((q) => q[1] < cao(vanh)).length, `${nhan} lửa ${h}`).toBeGreaterThanOrEqual(11); // prettier-ignore
          expect(thap(p), nhan).toBe(S.ground - 1);
        }
      }
  });
});

describe("ngoại hình vũ khí 80-83", () => {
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
      ];
      expect(new Set(het.map((m) => JSON.stringify(o(S, m)))).size).toBe(het.length);
      for (const m of MA_KIEM_LO_19) {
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

  it.each(CO)("%s: nét riêng: chuối / càng cua / bó hoa / đầu lâu", (_i, S) => {
    const luoi = (m: string) => o(S, m).filter((q) => q[0] > 3);
    const max = (p: Diem[], i: 0 | 1) => Math.max(...p.map((q) => q[i]));
    const min = (p: Diem[], i: 0 | 1) => Math.min(...p.map((q) => q[i]));
    const rong = (p: Diem[]) => max(p, 1) - min(p, 1) + 1;
    // 80: thân vàng cong về một phía (giữa lệch hẳn so với hai đầu), chót nâu
    const chuoi = luoi("80");
    const vo = cua(chuoi, "MAIN");
    const [d0, d1] = [min(vo, 0), max(vo, 0)];
    const tam = (x: number) => tb(vo.filter((q) => Math.abs(q[0] - x) <= 1), 1); // prettier-ignore
    expect(Math.abs(tam((d0 + d1) / 2) - (tam(d0) + tam(d1)) / 2)).toBeGreaterThanOrEqual(0.9);
    // lưỡi liềm: bề cao cả quả lớn hơn hẳn bề dày ở giữa, chót thon hơn giữa
    const day = (x: number) => vo.filter((q) => q[0] === x).length;
    const giuaC = Math.round((d0 + d1) / 2);
    expect(rong(vo)).toBeGreaterThanOrEqual(day(giuaC) + 2);
    expect(day(d1)).toBeLessThan(day(giuaC) + 3);
    expect(cua(chuoi, "SUB").filter((q) => q[0] >= d1).length).toBeGreaterThanOrEqual(1);
    // 81: hai ngón càng tách nhau ở mũi, liền nhau ở gốc, mép khe có răng ngà
    const cang = luoi("81");
    const ngon = cua(cang, "MAIN");
    expect(cum(ngon.filter((q) => q[0] > max(ngon, 0) - 4))).toBe(2);
    const giuaCang = cang.filter((q) => q[0] > max(ngon, 0) - 3).map((q) => q[1]);
    expect(new Set(giuaCang).size).toBeLessThan(Math.max(...giuaCang) - Math.min(...giuaCang) + 1);
    expect(cum(ngon)).toBe(1);
    expect(rong(ngon)).toBeGreaterThanOrEqual(10);
    expect(cua(cang, "SUB").length).toBeGreaterThanOrEqual(11);
    // 82: ba bông ba màu, bông trắng ở mũi, giấy gói loe dần từ cuống
    const hoa = luoi("82");
    for (const c of ["MAIN", "GOLD", "WHITE"]) expect(cua(hoa, c).length).toBeGreaterThanOrEqual(16); // prettier-ignore
    expect(max(cua(hoa, "WHITE"), 0)).toBeGreaterThan(max(cua(hoa, "MAIN"), 0));
    const [hong, vang] = [cua(hoa, "MAIN"), cua(hoa, "GOLD")].map((p) => tb(p.filter((q) => q[0] > max(p, 0) - 4), 1)) as [number, number]; // prettier-ignore
    expect(Math.abs(hong - vang)).toBeGreaterThan(2.5);
    const giay = cua(o(S, "82"), "SUB"); // kể cả phần cuống sát tay
    expect(rong(giay)).toBeGreaterThan(rong(giay.filter((q) => q[0] === 0)) + 2);
    // đi từ cuống ra: hàng đầu tiên rộng hơn cuống mới chỉ nhỉnh hơn một chút (loe dần, không phải khối vuông)
    const beGiay = Array.from({ length: max(giay, 0) + 1 }, (_, i) => rong(giay.filter((q) => q[0] === i))); // prettier-ignore
    const dauNon = beGiay.find((n) => n > 3)!;
    expect(dauNon).toBeLessThanOrEqual(6);
    expect(Math.max(...beGiay)).toBeGreaterThanOrEqual(dauNon + 3);
    // 83: hộp sọ trắng có hai hốc mắt sẫm rời nhau, đối xứng, hàm răng ở phía cán
    const so = luoi("83");
    const xuong = cua(so, "WHITE");
    const hoc = cua(so, "GRIP").filter((q) => q[0] > max(xuong, 0) - 7 && q[0] < max(xuong, 0) - 2); // prettier-ignore
    expect(cum(hoc)).toBe(2);
    expect(Math.abs(tb(hoc, 1) - (min(xuong, 1) + max(xuong, 1) + 1) / 2)).toBeLessThan(1);
    expect(xuong.length).toBeGreaterThanOrEqual(46);
    expect(cua(so, "GRIP").length - hoc.length).toBeGreaterThanOrEqual(6);
  });
});

it("tờ lớp và thẻ đã commit đúng bằng đầu ra của mã; gói game chưa có tệp nào của lô", () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "lo-19-"));
  try {
    writeLo19(path.join(dir, "lop"));
    for (const S of SZ) {
      const [a, b] = [path.join(dir, "lop", S.id), repo(`docs/art/ngoai-hinh/lo-19/${S.id}`)];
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
    writeLo19TuLam(dir);
    const doc = (d: string) => JSON.parse(fs.readFileSync(path.join(d, "manifest.json"), "utf-8"));
    const [moi, cu] = [doc(dir), doc(repo("docs/art/tu-lam"))];
    const the = theLo19() as any[];
    expect(the.map((t) => t.ma)).toEqual([
      ...MA_TOC_LO_19.map((m: number) => `TOC-${m}`),
      ...MA_MAT_LO_19.map((m: number) => `MAT-${m}`),
      ...MA_PHU_KIEN_19.map((m) => `PK-${m}`),
      ...MA_KIEM_LO_19.map((m: string) => `VK-${m.padStart(2, "0")}`),
    ]);
    for (const t of the) {
      expect(cu.ma[t.ma]).toEqual(moi.ma[t.ma]);
      expect(t.chu_thich.length, t.ma).toBeLessThanOrEqual(200);
      expect(t.chu_thich).not.toContain("undefined");
      expect(
        fs
          .readFileSync(repo(`docs/art/tu-lam/${t.ma}/T.png`))
          .equals(fs.readFileSync(path.join(dir, t.ma, "T.png"))),
        `${t.ma} lệch: chạy node client/scripts/avatar/the-lo-19.mjs`,
      ).toBe(true);
    }
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
}, 60000);
