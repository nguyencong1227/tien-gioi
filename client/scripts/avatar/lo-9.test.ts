// Lô ngoại hình chín (QUYET_DINH_M3 mục 100.4, #2830): kiểu tóc 53-56, mặt 51-54, phụ kiện 35-38, ngoại hình vũ khí 40-43.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { COSMETICS } from "../../../shared/src/cosmetics";
import { composeFrame, LOOKS } from "./compose.mjs";
import { MA_MAT_MOI, MA_TOC_MOI } from "./dau-moi.mjs";
import { MA_MAT_MOI_2, MA_TOC_MOI_2 } from "./dau-moi-2.mjs";
import { DRAWN_DIRS, GENDERS, SHEET_ANIMS, writeLo9 } from "./gen-avatar.mjs";
import { kiemTile, MA_KIEM } from "./kiem.mjs";
import { headTileSize, MARKER, RAMP, weaponTile } from "./layers.mjs";
import { MA_KIEM_LO_3, MA_MAT_LO_3, MA_TOC_LO_3 } from "./lo-3.mjs";
import { MA_KIEM_LO_4, MA_MAT_LO_4, MA_PHU_KIEN_4, MA_TOC_LO_4 } from "./lo-4.mjs";
import { MA_KIEM_LO_5, MA_MAT_LO_5, MA_PHU_KIEN_5, MA_TOC_LO_5 } from "./lo-5.mjs";
import { MA_KIEM_LO_6, MA_MAT_LO_6, MA_PHU_KIEN_6, MA_TOC_LO_6 } from "./lo-6.mjs";
import { MA_KIEM_LO_7, MA_MAT_LO_7, MA_PHU_KIEN_7, MA_TOC_LO_7 } from "./lo-7.mjs";
import { MA_KIEM_LO_8, MA_MAT_LO_8, MA_PHU_KIEN_8, MA_TOC_LO_8 } from "./lo-8.mjs";
import * as LO9 from "./lo-9.mjs";
import { MA_MAT, matTile } from "./mat.mjs";
import { duocGiu } from "./mon-giu.mjs";
import { MA_PHU_KIEN_2, phuKienLayer2 } from "./phu-kien-2.mjs";
import { MA_PHU_KIEN_3 } from "./phu-kien-3.mjs";
import { SIZES, skeleton } from "./rig.mjs";
import { MA_SHOP } from "./shop.mjs";
import { theLo9, writeLo9TuLam } from "./the-lo-9.mjs";
import { MA_TOC, tocSau, tocTruoc } from "./toc.mjs";

const { KIEM_LO_9, KIEM_LO_9_MAU, MA_KIEM_LO_9, MA_MAT_LO_9, MA_PHU_KIEN_9, MA_TOC_LO_9, PHU_KIEN_9, PHU_KIEN_9_MAU, TOC_LO_9 } = LO9 as any; // prettier-ignore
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
const day = (p: Diem[]) => Math.max(...p.map((q) => q[1]));

it("mã nối tiếp các lô trước, chưa có trong `COSMETICS`, mỗi giới hai kiểu tóc, mỗi vũ khí / phụ kiện một cặp màu", () => {
  expect(MA_TOC_LO_9).toEqual([53, 54, 55, 56]);
  expect(MA_KIEM_LO_9).toEqual(["40", "41", "42", "43"]);
  expect(Object.keys(KIEM_LO_9_MAU)).toEqual(MA_KIEM_LO_9);
  expect(MA_MAT_LO_9).toEqual([51, 52, 53, 54]);
  expect(MA_PHU_KIEN_9).toEqual(["35", "36", "37", "38"]);
  expect(Object.keys(PHU_KIEN_9_MAU)).toEqual(MA_PHU_KIEN_9);
  for (const [o, ds] of [
    ["hair", MA_TOC_LO_9],
    ["weaponSkin", MA_KIEM_LO_9.map(Number)],
    ["face", MA_MAT_LO_9],
    ["accessory", MA_PHU_KIEN_9.map(Number)],
  ] as const)
    for (const c of COSMETICS.filter((k) => k.slot === o)) expect(ds).not.toContain(c.code);
  for (const g of ["nam", "nu"])
    expect(Object.values(TOC_LO_9).filter((d: any) => d.cho === g)).toHaveLength(2);
  const id = [...Object.values(KIEM_LO_9), ...Object.values(PHU_KIEN_9)].map((d: any) => d.id);
  expect(new Set([...id, ...COSMETICS.map((c) => c.id)]).size).toBe(id.length + COSMETICS.length);
});

describe("kiểu tóc 53-56", () => {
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
      for (const m of MA_TOC_LO_9)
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
      for (const t of MA_TOC_LO_9) {
        const toc = new Set(truoc(S, t, d).map((q) => `${q[0]},${q[1]}`));
        for (const f of MAT_HET)
          for (const [x, y] of cua(dau(S, matTile(S, d, 0, f)), "EYE"))
            if ((f !== 9 || y > 0) && toc.has(`${x},${y}`)) expect.fail(`tóc ${t} mặt ${f} ${d}`);
      }
  });

  it.each(CO)("%s: nét riêng của từng kiểu", (_i, S) => {
    const R = S.headR;
    const ben = (p: Diem[]) => [p.filter((q) => q[0] < 0).length, p.filter((q) => q[0] >= 0).length]; // prettier-ignore
    // 53: kiếm cài qua búi: lưỡi trắng một bên, chuôi vàng bên KIA và cao hơn; nhìn sau thì đổi bên
    for (const [p, s] of [
      [truoc(S, 53), 1],
      [sau(S, 53), -1],
    ] as const) {
      // prettier-ignore
      const [luoi, chuoi] = [cua(p, "WHITE"), cua(p, "GOLD")].map((x) => x.filter((q) => q[1] < -R * 0.5)) as [Diem[], Diem[]]; // prettier-ignore
      expect(luoi.length).toBeGreaterThanOrEqual(5);
      expect(chuoi.length).toBeGreaterThanOrEqual(3);
      expect(chuoi.every((q) => (q[0] + 0.5) * s > 0)).toBe(true);
      // chuôi bọc dây màu phụ chìa ra ngoài chắn vàng
      const boc = cua(p, "SUB").filter((q) => q[1] < -R && (q[0] + 0.5) * s > R * 0.8);
      expect(boc.length).toBeGreaterThanOrEqual(3);
      // lưỡi xuyên qua búi, mũi chìa ra quá nửa đầu ở phía đối diện chuôi
      expect(Math.min(...luoi.map((q) => (q[0] + 0.5) * s))).toBeLessThan(-R * 1.1);
      expect(Math.min(...chuoi.map((q) => q[1]))).toBeLessThan(Math.min(...luoi.map((q) => q[1])));
    }
    // 54: chuỗi đốt nhìn sau: bốn khoen vàng tách nhau xếp dọc sống lưng; nhìn trước đuôi chìa một bên
    expect(cum(cua(sau(S, 54), "GOLD"))).toBe(4);
    expect(day(sau(S, 54))).toBeGreaterThan(R * 2.6);
    const duoi = cua(truoc(S, 54), "GOLD");
    expect(cum(duoi)).toBe(3);
    expect(ben(duoi)[0]).toBe(0);
    // 55: hai nhánh san hô cân nhau, mỗi nhánh có chót tách rời ở trên cao
    for (const p of [truoc(S, 55), sau(S, 55)]) {
      const sh = cua(p, "SUB");
      expect(ben(sh)[0]).toBe(ben(sh)[1]);
      expect(ben(sh)[0]).toBeGreaterThanOrEqual(8);
      const cao = p.filter((q) => q[1] < -R * 1.62);
      expect(cum(cao)).toBeGreaterThanOrEqual(4);
    }
    // 56: búi bè ngang hơn đầu, đai vàng nằm ngang, hoa đỏ chỉ một bên
    const bui = truoc(S, 56).filter((q) => q[1] < -R * 0.95);
    const rong = Math.max(...bui.map((q) => q[0])) - Math.min(...bui.map((q) => q[0]));
    expect(rong).toBeGreaterThan(R * 2.4);
    expect(new Set(cua(bui, "GOLD").map((q) => q[0])).size).toBeGreaterThanOrEqual(6);
    expect(ben(cua(truoc(S, 56), "LIP"))[0]).toBe(0);
    expect(ben(cua(truoc(S, 56), "LIP"))[1]).toBeGreaterThan(0);
  });
});

describe("khuôn mặt 51-54", () => {
  const mat = (S: any, m: number, d = "down", nham = 0) => dau(S, matTile(S, d, nham, m));
  it.each(CO)(
    "%s: khác nhau, nhắm mắt hết sắc mắt, chỉ màu quy ước, không lọt ra ngoài mặt",
    (_i, S) => {
      const ok = new Set(["HAIR", "EYE", "WHITE", "LIP", "GOLD", "SKIN"].flatMap(dai));
      for (const d of ["down", "right"]) {
        const h = MAT_HET.map((m) => JSON.stringify(mat(S, m, d)));
        expect(new Set(h).size, d).toBe(MAT_HET.length);
        const co = (m: number) =>
        new Set(diem(composeFrame(S, { ...LOOKS.nam, toc: 12, mat: m, kiem: null }, d, "idle", 0)).map((q) => `${q[0]},${q[1]}`)); // prettier-ignore
        const goc = co(1);
        for (const m of MA_MAT_LO_9) {
          expect(cua(mat(S, m, d), "EYE").length + cua(mat(S, m, d), "GOLD").length, `${m} ${d}`).toBeGreaterThan(0); // prettier-ignore
          expect(cua(mat(S, m, d, 1), "EYE"), `${m} ${d}`).toEqual([]);
          for (const q of [...mat(S, m, d), ...mat(S, m, d, 1)]) expect(ok.has(q[2])).toBe(true);
          expect(
            [...co(m)].filter((k) => !goc.has(k)),
            `mặt ${m} ${d}`,
          ).toEqual([]);
        }
      }
      for (const m of MA_MAT_LO_9) expect(mat(S, m, "up")).toEqual([]);
    },
  );

  it.each(CO)("%s: nét riêng: đơn kính / vết nứt vàng / lem than / cánh hoa", (_i, S) => {
    const ben = (p: Diem[]) => [p.filter((q) => q[0] < 0).length, p.filter((q) => q[0] >= 0).length]; // prettier-ignore
    // 51: gọng vàng khép quanh MỘT mắt, mắt vẫn hở bên trong
    const kinh = cua(mat(S, 51), "GOLD");
    expect(ben(kinh)[0]).toBe(0);
    expect(kinh.length).toBeGreaterThanOrEqual(8);
    const xs = kinh.map((q) => q[0]);
    const trong = cua(mat(S, 51), "EYE").filter((q) => q[0] > Math.min(...xs) && q[0] < Math.max(...xs)); // prettier-ignore
    expect(trong.length).toBeGreaterThan(0);
    // 52: vết nứt chạy dài từ trán xuống dưới mắt, chỉ một bên, liền nét
    const nut = cua(mat(S, 52), "GOLD");
    expect(Math.min(...nut.map((q) => q[1]))).toBeLessThan(-3);
    expect(day(nut)).toBeGreaterThan(S.headR >= 7 ? 3 : 2);
    expect(ben(nut)[0]).toBe(0);
    expect(cum(nut)).toBe(1);
    // 53: vệt than rải ít nhất ba chỗ rời nhau (mũi, má, trán)
    const than = cua(mat(S, 53), "SKIN");
    expect(cum(than)).toBeGreaterThanOrEqual(3);
    // 54: cánh hồng ở cả hai má và trên trán, trán nằm giữa
    const hoa = cua(mat(S, 54), "LIP");
    expect(Math.min(...ben(hoa.filter((q) => q[1] > 0)))).toBeGreaterThanOrEqual(2);
    expect(hoa.filter((q) => q[1] < -1).length).toBeGreaterThanOrEqual(2);
  });
});

describe("phụ kiện 35-38", () => {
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
              const moi = MA_PHU_KIEN_9.map((m: string) => ve(S, m, g, d, a, f)) as Diem[][];
              // so trùng với món cũ ở khung đầu mỗi động tác, còn mọi khung chỉ xét bốn món mới cho nhẹ máy
              const cu = f ? [] : [
                ...MA_PHU_KIEN_2,
                ...MA_PHU_KIEN_3,
                ...MA_PHU_KIEN_4,
                ...MA_PHU_KIEN_5,
                ...MA_PHU_KIEN_6,
                ...MA_PHU_KIEN_7,
                ...MA_PHU_KIEN_8,
              ].map((m) => ve(S, m, g, d, a, f)); // prettier-ignore
              const het = [...cu, ...moi].map((p) => JSON.stringify(p));
              expect(new Set(het).size).toBe(f ? 4 : 32);
              moi.forEach((p, i) => {
                const nhan = `${MA_PHU_KIEN_9[i]} ${g} ${d} ${a} ${f}`;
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

  it.each(CO)("%s: nét riêng: thỏ / thái cực / lụa / đan lô", (_i, S) => {
    for (const g of GENDERS) {
      const J = skeleton(S, g, "down", "idle", 0) as any;
      const gx = J.shC.x;
      const ben = (p: Diem[], r = 0) => [p.filter((q) => q[0] + 0.5 < gx - r).length, p.filter((q) => q[0] + 0.5 > gx + r).length]; // prettier-ignore
      for (const m of MA_PHU_KIEN_9)
        expect(
          new Set([0, 1, 2, 3, 4, 5].map((f) => JSON.stringify(ve(S, m, g, "down", "walk", f)))).size, // prettier-ignore
          `${m}: động theo nhịp`,
        ).toBeGreaterThan(1);
      // 35: thỏ sát đất, thấp, thân màu chính ở mọi hướng
      for (const d of DRAWN_DIRS) {
        const q = ve(S, "35", g, d);
        const y = q.map((p) => p[1]);
        expect(Math.max(...y), d).toBeGreaterThan(S.ground - 4);
        expect(Math.max(...y) - Math.min(...y), d).toBeLessThan(11);
        expect(cua(q, "MAIN").length, d).toBeGreaterThanOrEqual(4);
      }
      // 36: nhìn sau thấy trọn đĩa: hai nửa sáng tối xấp xỉ nhau, vành vàng bao ngoài, không trồi quá gấu áo
      const cuc = ve(S, "36", g, "up");
      const [sang, toi] = [cua(cuc, "MAIN").length, cua(cuc, "SUB").length];
      expect(Math.min(sang, toi)).toBeGreaterThan(Math.max(sang, toi) * 0.6);
      const vang = cua(cuc, "GOLD").map((q) => q[0]);
      const trong = [...cua(cuc, "MAIN"), ...cua(cuc, "SUB")].map((q) => q[0]);
      expect(Math.min(...vang)).toBeLessThan(Math.min(...trong));
      expect(Math.max(...vang)).toBeGreaterThan(Math.max(...trong));
      // 37: lụa vòng qua đỉnh đầu, buông cả hai bên xuống gần gối
      const lua = ve(S, "37", g, "down");
      expect(Math.min(...lua.map((q) => q[1]))).toBeLessThan(J.headAnchor.y - S.headR);
      expect(day(lua)).toBeGreaterThan(J.hipC.y + 8);
      expect(Math.min(...ben(lua, J.G.shHW + 2))).toBeGreaterThanOrEqual(20);
      // 38: lò ở tầm đầu vai một bên, có lửa màu phụ, khói trắng ở trên lò
      const lo = ve(S, "38", g, "down");
      expect(Math.min(...ben(lo))).toBe(0);
      expect(day(lo)).toBeLessThan(J.hipC.y);
      expect(cua(lo, "SUB").length).toBeGreaterThanOrEqual(3);
      expect(day(cua(lo, "WHITE"))).toBeLessThan(Math.min(...cua(lo, "SUB").map((q) => q[1])));
    }
  });
});

describe("ngoại hình vũ khí 40-43", () => {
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
      ];
      expect(new Set(het.map((m) => JSON.stringify(o(S, m)))).size).toBe(het.length);
      for (const m of MA_KIEM_LO_9) {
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

  it.each(CO)("%s: nét riêng: bàn tính / thương / cá chép / khoan", (_i, S) => {
    const luoi = (m: string) => o(S, m).filter((q) => q[0] > 3);
    const cot = (p: Diem[]) => {
      const c = new Map<number, number>();
      for (const [x] of p) c.set(x, (c.get(x) ?? 0) + 1);
      return [...c.entries()].sort((a, b) => a[0] - b[0]).map((q) => q[1]);
    };
    const tb = (p: Diem[]) => p.reduce((s, q) => s + q[0], 0) / p.length;
    // 40: khung chữ nhật: nửa ngoài bề rộng gần như không đổi; hạt châu nằm trong khung
    const khung = cot(luoi("40")).slice(-7, -1);
    expect(Math.max(...khung) - Math.min(...khung)).toBeLessThanOrEqual(1);
    expect(cua(luoi("40"), "SUB").length).toBeGreaterThanOrEqual(8);
    // 41: mũi thép trắng ngoài cùng, tua màu phụ ngay sau và rộng hơn cán
    const [mui, tua, can] = ["WHITE", "SUB", "MAIN"].map((r) => cua(luoi("41"), r)) as [Diem[], Diem[], Diem[]]; // prettier-ignore
    expect(tb(mui)).toBeGreaterThan(tb(tua) + 2);
    expect(tua.length).toBeGreaterThanOrEqual(6);
    expect(new Set(tua.map((q) => q[1])).size).toBeGreaterThan(new Set(can.map((q) => q[1])).size);
    // cán kéo dài ra sau tay cầm, vũ khí khác cùng lô thì không
    const sauTay = (m: string) => Math.min(...o(S, m).map((q) => q[0]));
    expect(sauTay("41")).toBeLessThanOrEqual(sauTay("42") - 3);
    // 42: thân trắng có đốm màu phụ, đuôi chẻ đôi ở mũi
    const ca = luoi("42");
    const xa = Math.max(...ca.map((q) => q[0]));
    expect(cum(ca.filter((q) => q[0] >= xa - 1))).toBe(2);
    expect(cua(ca, "MAIN").length).toBeGreaterThanOrEqual(6);
    expect(cua(ca, "SUB").filter((q) => q[0] < xa - 5).length).toBeGreaterThanOrEqual(3);
    // 43: thon đều về mũi, sọc hai màu xen kẽ
    const non = cot(cua(o(S, "43"), "MAIN", "SUB").filter((q) => q[0] > 6));
    expect(non[0]!).toBeGreaterThan(non.at(-1)! + 1);
    const [a, b] = ["MAIN", "SUB"].map((r) => cua(luoi("43"), r).length) as [number, number];
    expect(Math.min(a, b)).toBeGreaterThan(Math.max(a, b) / 4);
  });
});

it("tờ lớp và thẻ đã commit đúng bằng đầu ra của mã; gói game có đúng các tờ 40x52 của món được giữ", () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "lo-9-"));
  try {
    writeLo9(path.join(dir, "lop"));
    for (const S of SZ) {
      const [a, b] = [path.join(dir, "lop", S.id), repo(`docs/art/ngoai-hinh/lo-9/${S.id}`)];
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
    writeLo9TuLam(dir);
    const doc = (d: string) => JSON.parse(fs.readFileSync(path.join(d, "manifest.json"), "utf-8"));
    const [moi, cu] = [doc(dir), doc(repo("docs/art/tu-lam"))];
    const the = theLo9() as any[];
    expect(the.map((t) => t.ma)).toEqual([
      ...MA_TOC_LO_9.map((m: number) => `TOC-${m}`),
      ...MA_MAT_LO_9.map((m: number) => `MAT-${m}`),
      ...MA_PHU_KIEN_9.map((m) => `PK-${m}`),
      ...MA_KIEM_LO_9.map((m: string) => `VK-${m.padStart(2, "0")}`),
    ]);
    for (const t of the) {
      expect(cu.ma[t.ma]).toEqual(moi.ma[t.ma]);
      expect(t.chu_thich.length, t.ma).toBeLessThanOrEqual(200);
      expect(t.chu_thich).not.toContain("undefined");
      expect(
        fs
          .readFileSync(repo(`docs/art/tu-lam/${t.ma}/T.png`))
          .equals(fs.readFileSync(path.join(dir, t.ma, "T.png"))),
        `${t.ma} lệch: chạy node client/scripts/avatar/the-lo-9.mjs`,
      ).toBe(true);
    }
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
}, 60000);
