// Lô ngoại hình bảy (QUYET_DINH_M3 mục 100.4, #2830): kiểu tóc 45-48, mặt 43-46, phụ kiện 27-30, ngoại hình vũ khí 32-35.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { COSMETICS } from "../../../shared/src/cosmetics";
import { composeFrame, LOOKS } from "./compose.mjs";
import { MA_MAT_MOI, MA_TOC_MOI } from "./dau-moi.mjs";
import { MA_MAT_MOI_2, MA_TOC_MOI_2 } from "./dau-moi-2.mjs";
import { DRAWN_DIRS, GENDERS, SHEET_ANIMS, writeLo7 } from "./gen-avatar.mjs";
import { kiemTile, MA_KIEM } from "./kiem.mjs";
import { headTileSize, MARKER, RAMP, weaponTile } from "./layers.mjs";
import { MA_KIEM_LO_3, MA_MAT_LO_3, MA_TOC_LO_3 } from "./lo-3.mjs";
import { MA_KIEM_LO_4, MA_MAT_LO_4, MA_PHU_KIEN_4, MA_TOC_LO_4 } from "./lo-4.mjs";
import { MA_KIEM_LO_5, MA_MAT_LO_5, MA_PHU_KIEN_5, MA_TOC_LO_5 } from "./lo-5.mjs";
import { MA_KIEM_LO_6, MA_MAT_LO_6, MA_PHU_KIEN_6, MA_TOC_LO_6 } from "./lo-6.mjs";
import * as LO7 from "./lo-7.mjs";
import { MA_MAT, matTile } from "./mat.mjs";
import { duocGiu } from "./mon-giu.mjs";
import { MA_PHU_KIEN_2, phuKienLayer2 } from "./phu-kien-2.mjs";
import { MA_PHU_KIEN_3 } from "./phu-kien-3.mjs";
import { SIZES, skeleton } from "./rig.mjs";
import { MA_SHOP } from "./shop.mjs";
import { theLo7, writeLo7TuLam } from "./the-lo-7.mjs";
import { MA_TOC, tocSau, tocTruoc } from "./toc.mjs";

const { KIEM_LO_7, KIEM_LO_7_MAU, MA_KIEM_LO_7, MA_MAT_LO_7, MA_PHU_KIEN_7, MA_TOC_LO_7, PHU_KIEN_7, PHU_KIEN_7_MAU, TOC_LO_7 } = LO7 as any; // prettier-ignore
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
  expect(MA_TOC_LO_7).toEqual([45, 46, 47, 48]);
  expect(MA_KIEM_LO_7).toEqual(["32", "33", "34", "35"]);
  expect(Object.keys(KIEM_LO_7_MAU)).toEqual(MA_KIEM_LO_7);
  expect(MA_MAT_LO_7).toEqual([43, 44, 45, 46]);
  expect(MA_PHU_KIEN_7).toEqual(["27", "28", "29", "30"]);
  expect(Object.keys(PHU_KIEN_7_MAU)).toEqual(MA_PHU_KIEN_7);
  for (const [o, ds] of [
    ["hair", MA_TOC_LO_7],
    ["weaponSkin", MA_KIEM_LO_7.map(Number)],
    ["face", MA_MAT_LO_7],
    ["accessory", MA_PHU_KIEN_7.map(Number)],
  ] as const)
    for (const c of COSMETICS.filter((k) => k.slot === o)) expect(ds).not.toContain(c.code);
  for (const g of ["nam", "nu"])
    expect(Object.values(TOC_LO_7).filter((d: any) => d.cho === g)).toHaveLength(2);
  const id = [...Object.values(KIEM_LO_7), ...Object.values(PHU_KIEN_7)].map((d: any) => d.id);
  expect(new Set([...id, ...COSMETICS.map((c) => c.id)]).size).toBe(id.length + COSMETICS.length);
});

describe("kiểu tóc 45-48", () => {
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
      for (const m of MA_TOC_LO_7)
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
      for (const t of MA_TOC_LO_7) {
        const toc = new Set(truoc(S, t, d).map((q) => `${q[0]},${q[1]}`));
        for (const f of MAT_HET)
          for (const [x, y] of cua(dau(S, matTile(S, d, 0, f)), "EYE"))
            if ((f !== 9 || y > 0) && toc.has(`${x},${y}`)) expect.fail(`tóc ${t} mặt ${f} ${d}`);
      }
  });

  it.each(CO)("%s: nét riêng của từng kiểu", (_i, S) => {
    const R = S.headR;
    const ben = (p: Diem[]) => [
      p.filter((q) => q[0] < 0).length,
      p.filter((q) => q[0] >= 0).length,
    ];
    const can = (p: Diem[]) => Math.abs(ben(p)[0]! - ben(p)[1]!);
    // 45: hai cánh tóc chìa hẳn ra ngoài đầu, cân hai bên, chót cao hơn trán; đai trán vàng
    for (const d of ["down", "up"]) {
      const c = sau(S, 45, d).filter((q) => Math.abs(q[0] + 0.5) > R + 2);
      expect(Math.min(...ben(c)), d).toBeGreaterThanOrEqual(8);
      expect(can(c), d).toBeLessThanOrEqual(2);
      expect(Math.max(...c.map((q) => q[1])), d).toBeLessThanOrEqual(0);
    }
    expect(cua(truoc(S, 45), "GOLD").length).toBeGreaterThanOrEqual(4);
    // lông cánh xếp tầng: chót vàng mỗi bên tách thành bậc, và chót không vút cao như sừng
    for (const s of [-1, 1]) {
      const chot = cua(sau(S, 45), "GOLD").filter((q) => (q[0] + 0.5) * s > R);
      expect(cum(chot)).toBeGreaterThanOrEqual(2);
      expect(Math.min(...chot.map((q) => q[1]))).toBeGreaterThan(-R * 1.4);
    }
    // 46: ván phẳng rộng hơn đầu nằm trên cùng; chuỗi ngọc hai bên rủ thấp hơn ván, không chuỗi nào ở giữa
    for (const p of [truoc(S, 46), sau(S, 46)]) {
      const y0 = Math.min(...p.map((q) => q[1]));
      const van = p.filter((q) => q[1] <= y0 + 2).map((q) => q[0]);
      expect(Math.max(...van) - Math.min(...van)).toBeGreaterThan(R * 2 + 2);
    }
    const chuoi = cua(truoc(S, 46), "WHITE", "GOLD").filter((q) => Math.abs(q[0] + 0.5) > R * 0.8);
    expect(Math.min(...ben(chuoi))).toBeGreaterThanOrEqual(6);
    // 47: hai búi tách nhau trên đỉnh, mỗi búi có vòng vàng, chót cao gần gấp đôi bán kính đầu
    for (const p of [truoc(S, 47), sau(S, 47)]) {
      const q = p.filter((x) => x[1] < -R * 1.3);
      expect(Math.min(...ben(q))).toBeGreaterThanOrEqual(8);
      expect(q.some((x) => Math.abs(x[0] + 0.5) < 1)).toBe(false);
      expect(Math.min(...q.map((x) => x[1]))).toBeLessThan(-R * 1.7);
      expect(Math.min(...ben(cua(p, "GOLD")))).toBeGreaterThanOrEqual(3);
    }
    // 48: khăn trắng phủ kín sau đầu tới lưng, gấu màu phụ; nhìn thẳng trùm đỉnh, không trùm mặt
    const khan = cua(sau(S, 48), "WHITE");
    expect(khan.length).toBeGreaterThan(R * R * 4);
    expect(day(khan)).toBeGreaterThan(R * 2);
    expect(day(cua(sau(S, 48), "SUB"))).toBeGreaterThanOrEqual(day(khan));
    expect(cua(truoc(S, 48), "WHITE").length).toBeGreaterThan(R * 2);
    expect(day(cua(truoc(S, 48), "WHITE"))).toBeLessThan(-R * 0.4);
  });
});

describe("khuôn mặt 43-46", () => {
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
        for (const m of MA_MAT_LO_7) {
          expect(cua(mat(S, m, d), "EYE").length + cua(mat(S, m, d), "GOLD").length, `${m} ${d}`).toBeGreaterThan(0); // prettier-ignore
          expect(cua(mat(S, m, d, 1), "EYE"), `${m} ${d}`).toEqual([]);
          for (const q of [...mat(S, m, d), ...mat(S, m, d, 1)]) expect(ok.has(q[2])).toBe(true);
          expect(
            [...co(m)].filter((k) => !goc.has(k)),
            `mặt ${m} ${d}`,
          ).toEqual([]);
        }
      }
      for (const m of MA_MAT_LO_7) expect(mat(S, m, "up")).toEqual([]);
    },
  );

  it.each(CO)("%s: nét riêng: bông tuyết / bảy sao / cánh bướm / lụa che mắt", (_i, S) => {
    const ben = (p: Diem[]) => [p.filter((q) => q[0] < 0).length, p.filter((q) => q[0] >= 0).length]; // prettier-ignore
    // 43: bông tuyết trắng ở trán giữa hai mắt; hạt sương hai bên cân nhau
    const tuyet = cua(mat(S, 43, "down", 1), "WHITE");
    expect(tuyet.filter((q) => q[1] < 0 && Math.abs(q[0] + 0.5) < 3).length).toBeGreaterThanOrEqual(6); // prettier-ignore
    const suong = ben(tuyet.filter((q) => q[1] > 0));
    expect(suong[0]).toBe(suong[1]);
    expect(suong[0]).toBeGreaterThan(0);
    // 44: đúng bảy chấm vàng, không chấm nào liền cạnh nhau, má chỉ có ở một bên
    const sao = cua(mat(S, 44), "GOLD");
    expect(sao).toHaveLength(7);
    for (const p of sao) expect(sao.some((q) => Math.abs(p[0] - q[0]) + Math.abs(p[1] - q[1]) === 1)).toBe(false); // prettier-ignore
    expect(ben(sao.filter((q) => q[1] > 0))[0]).toBe(0);
    // 45: cánh bướm đỏ cân hai bên trán, má hồng dưới mắt cân hai bên; thân vàng ở giữa
    const canh = cua(mat(S, 45), "LIP").filter((q) => Math.abs(q[0] + 0.5) > 2);
    for (const p of [canh.filter((q) => q[1] < -1), canh.filter((q) => q[1] > 0)]) {
      expect(ben(p)[0]).toBe(ben(p)[1]);
      expect(ben(p)[0]).toBeGreaterThanOrEqual(2);
    }
    expect(cua(mat(S, 45), "GOLD").every((q) => Math.abs(q[0] + 0.5) < 1)).toBe(true);
    // 46: lụa trắng liền một dải, không còn sắc mắt dù mở hay nhắm
    for (const n of [0, 1])
      for (const d of ["down", "right"]) {
        expect(cua(mat(S, 46, d, n), "EYE")).toEqual([]);
        const hang = cua(mat(S, 46, d, n), "WHITE", "GOLD").filter((q) => q[1] === 1);
        const x = hang.map((q) => q[0]);
        expect(hang.length).toBe(Math.max(...x) - Math.min(...x) + 1);
        expect(hang.length).toBeGreaterThan(S.headR * (d === "down" ? 1.5 : 0.7));
      }
  });
});

describe("phụ kiện 27-30", () => {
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
              const het = [
                ...MA_PHU_KIEN_2,
                ...MA_PHU_KIEN_3,
                ...MA_PHU_KIEN_4,
                ...MA_PHU_KIEN_5,
                ...MA_PHU_KIEN_6,
                ...MA_PHU_KIEN_7,
              ].map((m) => ve(S, m, g, d, a, f));
              expect(new Set(het.map((p) => JSON.stringify(p))).size).toBe(24);
              het.slice(20).forEach((p, i) => {
                const nhan = `${MA_PHU_KIEN_7[i]} ${g} ${d} ${a} ${f}`;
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

  it.each(CO)("%s: nét riêng: đuôi phượng / bùa bay / hạc / trăng khuyết", (_i, S) => {
    for (const g of GENDERS) {
      const J = skeleton(S, g, "down", "idle", 0) as any;
      const gx = J.shC.x;
      const ben = (p: Diem[], r = 0) => [p.filter((q) => q[0] + 0.5 < gx - r).length, p.filter((q) => q[0] + 0.5 > gx + r).length]; // prettier-ignore
      for (const m of MA_PHU_KIEN_7)
        expect(
          new Set([0, 1, 2, 3, 4, 5].map((f) => JSON.stringify(ve(S, m, g, "down", "walk", f)))).size, // prettier-ignore
          `${m}: động theo nhịp`,
        ).toBeGreaterThan(1);
      // 27: đuôi nằm dưới vai, chìa hai bên, mỗi bên có mắt công; nhìn sau phủ cả giữa lưng dưới
      const vi = ve(S, "27", g, "down");
      expect(Math.min(...vi.map((q) => q[1]))).toBeGreaterThan(J.shC.y);
      expect(Math.min(...ben(cua(vi, "GOLD"), J.G.shHW))).toBeGreaterThanOrEqual(3);
      expect(Math.min(...ben(cua(vi, "SUB"), J.G.shHW))).toBeGreaterThanOrEqual(2);
      expect(ve(S, "27", g, "up").filter((q) => Math.abs(q[0] + 0.5 - gx) < 3).length).toBeGreaterThan(30); // prettier-ignore
      // 28: bốn lá bùa rời nhau (ba khi nhìn ngang)
      expect(cum(ve(S, "28", g, "down"))).toBe(4);
      expect(cum(ve(S, "28", g, "right"))).toBe(3);
      // 29: hạc sát đất, đứng ngoài thân, mào đỏ trên cùng, chân mảnh hai cột
      for (const d of DRAWN_DIRS) {
        const h = ve(S, "29", g, d);
        expect(Math.max(...h.map((q) => q[1])), d).toBeGreaterThan(S.ground - 4);
        expect(cua(h, "WHITE").length, d).toBeGreaterThanOrEqual(16);
        expect(Math.min(...cua(h, "SUB").map((q) => q[1])), d).toBeLessThan(Math.min(...cua(h, "WHITE").map((q) => q[1]))); // prettier-ignore
        const y = Math.max(...h.map((q) => q[1])) - 2;
        expect(h.filter((q) => q[1] === y).length, d).toBe(2);
      }
      // 30: hai sừng trăng chìa hai bên, cao hơn vai; nhìn sau thấy bụng trăng liền qua lưng
      const tr = ve(S, "30", g, "down");
      expect(Math.min(...ben(tr, J.G.shHW))).toBeGreaterThanOrEqual(8);
      expect(Math.min(...tr.map((q) => q[1]))).toBeLessThan(J.shC.y - 4);
      const cot = new Set(ve(S, "30", g, "up").map((q) => q[0]));
      expect(cot.size).toBe(Math.max(...cot) - Math.min(...cot) + 1);
    }
  });
});

describe("ngoại hình vũ khí 32-35", () => {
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
      ];
      expect(new Set(het.map((m) => JSON.stringify(o(S, m)))).size).toBe(het.length);
      for (const m of MA_KIEM_LO_7) {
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

  it.each(CO)("%s: nét riêng: đèn sen / trọng kiếm / lông phượng / kích trăng", (_i, S) => {
    const luoi = (m: string) => o(S, m).filter((q) => q[0] > 3);
    const cao = (m: string) => {
      const c = new Map<number, number>();
      for (const [x] of luoi(m)) c.set(x, (c.get(x) ?? 0) + 1);
      return [...c.entries()].sort((a, b) => a[0] - b[0]).map((q) => q[1]);
    };
    // 32: cán mảnh, hoa to ở nửa ngoài, lửa vàng trong lòng
    const c32 = cao("32");
    expect(Math.max(...c32)).toBeGreaterThan(c32[1]! * 2);
    expect(cua(luoi("32"), "GOLD").length).toBeGreaterThanOrEqual(3);
    // 33: rộng nhất trong lô ngay từ gốc, thon ở mũi, rãnh vàng giữa
    const c33 = cao("33");
    for (const m of ["32", "34", "35"]) expect(c33[2]!).toBeGreaterThan(cao(m)[2]!);
    expect(c33.at(-1)!).toBeLessThan(c33[2]! / 1.5);
    expect(cua(luoi("33"), "GOLD").filter((q) => q[0] > 6).every((q) => Math.abs(q[1] + 0.5) < 1.6)).toBe(true); // prettier-ignore
    // 34: chót màu phụ, thân màu chính
    const [chinh, phu] = [cua(luoi("34"), "MAIN"), cua(luoi("34"), "SUB")];
    expect(phu.length).toBeGreaterThanOrEqual(4);
    expect(Math.max(...phu.map((q) => q[0]))).toBeGreaterThan(Math.max(...chinh.map((q) => q[0])));
    // 35: lưỡi trăng chỉ ở một phía cán, mũi nhọn vượt quá lưỡi trăng
    const tr = cua(luoi("35"), "WHITE");
    expect(tr.length).toBeGreaterThanOrEqual(4);
    // lưỡi đủ to để đọc ra kích: trải ít nhất 7 điểm dọc cán
    const doc = tr.filter((q) => q[1] < -1).map((q) => q[0]);
    expect(Math.max(...doc) - Math.min(...doc)).toBeGreaterThanOrEqual(7);
    expect(tr.every((q) => q[1] < 0)).toBe(true);
    expect(Math.max(...luoi("35").map((q) => q[0]))).toBeGreaterThan(Math.max(...tr.map((q) => q[0])) + 1); // prettier-ignore
  });
});

it("tờ lớp và thẻ đã commit đúng bằng đầu ra của mã; gói game có đúng các tờ 40x52 của món được giữ", () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "lo-7-"));
  try {
    writeLo7(path.join(dir, "lop"));
    for (const S of SZ) {
      const [a, b] = [path.join(dir, "lop", S.id), repo(`docs/art/ngoai-hinh/lo-7/${S.id}`)];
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
    writeLo7TuLam(dir);
    const doc = (d: string) => JSON.parse(fs.readFileSync(path.join(d, "manifest.json"), "utf-8"));
    const [moi, cu] = [doc(dir), doc(repo("docs/art/tu-lam"))];
    const the = theLo7() as any[];
    expect(the.map((t) => t.ma)).toEqual([
      ...MA_TOC_LO_7.map((m: number) => `TOC-${m}`),
      ...MA_MAT_LO_7.map((m: number) => `MAT-${m}`),
      ...MA_PHU_KIEN_7.map((m) => `PK-${m}`),
      ...MA_KIEM_LO_7.map((m: string) => `VK-${m.padStart(2, "0")}`),
    ]);
    for (const t of the) {
      expect(cu.ma[t.ma]).toEqual(moi.ma[t.ma]);
      expect(t.chu_thich.length, t.ma).toBeLessThanOrEqual(200);
      expect(t.chu_thich).not.toContain("undefined");
      expect(
        fs
          .readFileSync(repo(`docs/art/tu-lam/${t.ma}/T.png`))
          .equals(fs.readFileSync(path.join(dir, t.ma, "T.png"))),
        `${t.ma} lệch: chạy node client/scripts/avatar/the-lo-7.mjs`,
      ).toBe(true);
    }
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
}, 60000);
