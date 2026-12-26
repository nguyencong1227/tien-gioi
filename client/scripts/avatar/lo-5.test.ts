// Lô ngoại hình năm (QUYET_DINH_M3 mục 100.4, #2830): kiểu tóc 33-38, mặt 31-36, phụ kiện 19-22, ngoại hình vũ khí 20-25.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { COSMETICS } from "../../../shared/src/cosmetics";
import { composeFrame, LOOKS } from "./compose.mjs";
import { MA_MAT_MOI, MA_TOC_MOI } from "./dau-moi.mjs";
import { MA_MAT_MOI_2, MA_TOC_MOI_2 } from "./dau-moi-2.mjs";
import { DRAWN_DIRS, GENDERS, SHEET_ANIMS, writeLo5 } from "./gen-avatar.mjs";
import { kiemTile, MA_KIEM } from "./kiem.mjs";
import { headTileSize, MARKER, RAMP, weaponTile } from "./layers.mjs";
import { MA_KIEM_LO_3, MA_MAT_LO_3, MA_TOC_LO_3 } from "./lo-3.mjs";
import { MA_KIEM_LO_4, MA_MAT_LO_4, MA_PHU_KIEN_4, MA_TOC_LO_4 } from "./lo-4.mjs";
import * as LO5 from "./lo-5.mjs";
import { MA_MAT, matTile } from "./mat.mjs";
import { MA_PHU_KIEN_2, phuKienLayer2 } from "./phu-kien-2.mjs";
import { MA_PHU_KIEN_3 } from "./phu-kien-3.mjs";
import { SIZES, skeleton } from "./rig.mjs";
import { MA_SHOP } from "./shop.mjs";
import { theLo5, writeLo5TuLam } from "./the-lo-5.mjs";
import { MA_TOC, tocSau, tocTruoc } from "./toc.mjs";

const { KIEM_LO_5, KIEM_LO_5_MAU, MA_KIEM_LO_5, MA_MAT_LO_5, MA_PHU_KIEN_5, MA_TOC_LO_5, PHU_KIEN_5, PHU_KIEN_5_MAU, TOC_LO_5 } = LO5 as any; // prettier-ignore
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
];
const MAT_HET = [
  ...MA_MAT,
  ...MA_MAT_MOI,
  ...MA_MAT_MOI_2,
  ...MA_MAT_LO_3,
  ...MA_MAT_LO_4,
  ...MA_MAT_LO_5,
];
const day = (p: Diem[]) => Math.max(...p.map((q) => q[1]));

it("mã nối tiếp các lô trước, chưa có trong `COSMETICS`, mỗi giới ba kiểu tóc, mỗi vũ khí / phụ kiện một cặp màu", () => {
  expect(MA_TOC_LO_5).toEqual([33, 34, 35, 36, 37, 38]);
  expect(MA_KIEM_LO_5).toEqual(["20", "21", "22", "23", "24", "25"]);
  expect(Object.keys(KIEM_LO_5_MAU)).toEqual(MA_KIEM_LO_5);
  expect(MA_MAT_LO_5).toEqual([31, 32, 33, 34, 35, 36]);
  expect(MA_PHU_KIEN_5).toEqual(["19", "20", "21", "22"]);
  expect(Object.keys(PHU_KIEN_5_MAU)).toEqual(MA_PHU_KIEN_5);
  // Phụ kiện lô 5 (#2999) ĐÃ nối `COSMETICS`; chỉ kiểm tóc / vũ khí / mặt CHƯA nối.
  for (const [o, ds] of [
    ["hair", MA_TOC_LO_5],
    ["weaponSkin", MA_KIEM_LO_5.map(Number)],
    ["face", MA_MAT_LO_5],
  ] as const)
    for (const c of COSMETICS.filter((k) => k.slot === o)) expect(ds).not.toContain(c.code);
  for (const g of ["nam", "nu"])
    expect(Object.values(TOC_LO_5).filter((d: any) => d.cho === g)).toHaveLength(3);
  // Phụ kiện đã nối nên id art phụ kiện TRÙNG `COSMETICS` (đúng ý đồ); chỉ kiểm id art CHƯA nối
  // (vũ khí) không trùng `COSMETICS` và không trùng nhau.
  const cosIds = new Set(COSMETICS.map((c) => c.id));
  const id = [...Object.values(KIEM_LO_5), ...Object.values(PHU_KIEN_5)]
    .map((d: any) => d.id)
    .filter((s: string) => !cosIds.has(s));
  expect(new Set([...id, ...COSMETICS.map((c) => c.id)]).size).toBe(id.length + COSMETICS.length);
});

describe("kiểu tóc 33-38", () => {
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
      for (const m of MA_TOC_LO_5)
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
      for (const t of MA_TOC_LO_5) {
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
    // 33: đầu cạo: không có nền tóc, chỉ vài chấm rời; da đầu lộ ở mọi hướng
    for (const d of ["down", "right"]) expect(truoc(S, 33, d).length, d).toBeLessThan(10);
    for (const d of DRAWN_DIRS) expect(sau(S, 33, d).length, d).toBeLessThan(R * 4);
    expect(truoc(S, 33).length).toBeGreaterThanOrEqual(4);
    expect(can(truoc(S, 33))).toBe(0);
    // 34: lông chim chỉ ở một bên, nhìn sau đổi bên; dải trán ngang qua đầu
    const long = (p: Diem[]) => ben(cua(p, "WHITE"));
    expect(long(truoc(S, 34))[0]).toBe(0);
    expect(long(truoc(S, 34))[1]).toBeGreaterThanOrEqual(3);
    expect(long(sau(S, 34))[1]).toBe(0);
    expect(new Set(cua(truoc(S, 34), "SUB").map((q) => q[0])).size).toBeGreaterThan(R * 1.6);
    // 35: khăn kín đỉnh đầu có viền trắng; hai đuôi khăn dưới nút thắt sau gáy
    const kh = cua(truoc(S, 35), "SUB", "WHITE").filter((q) => q[1] < -R * 0.6);
    expect(truoc(S, 35).filter((q) => q[1] < -R * 0.6 && dai("HAIR").slice(0, 3).includes(q[2]))).toEqual([]); // prettier-ignore
    expect(kh.length).toBeGreaterThan(R * 4);
    expect(day(cua(sau(S, 35), "SUB"))).toBeGreaterThan(R * 0.8);
    // 36: búi ba tầng thu nhỏ dần lên trên, trâm vàng cả hai bên
    const rong = (p: Diem[], v: number) => p.filter((q) => q[1] === Math.round(v * R)).length;
    expect(rong(truoc(S, 36), -1.1)).toBeGreaterThan(rong(truoc(S, 36), -1.75) + 1);
    expect(Math.min(...ben(cua(truoc(S, 36), "GOLD")))).toBeGreaterThanOrEqual(2);
    // 37: tóc không quá vai; nơ to cân hai bên, nhìn thẳng lẫn nhìn sau
    expect(day(sau(S, 37))).toBeLessThan(R * 1.5);
    for (const p of [sau(S, 37), sau(S, 37, "down")]) {
      expect(Math.min(...ben(cua(p, "SUB")))).toBeGreaterThan(R * 2);
      expect(can(cua(p, "SUB"))).toBeLessThanOrEqual(3);
    }
    // 38: hạt vàng rải nhiều cột sau lưng, chuỗi trán có viên đỏ
    expect(new Set(cua(sau(S, 38), "GOLD").map((q) => q[0])).size).toBeGreaterThanOrEqual(8);
    expect(cua(truoc(S, 38), "LIP").length).toBeGreaterThanOrEqual(2);
    expect(day(sau(S, 38))).toBeGreaterThan(R * 2);
  });
});

describe("khuôn mặt 31-36", () => {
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
        for (const m of MA_MAT_LO_5) {
          expect(cua(mat(S, m, d), "EYE").length + cua(mat(S, m, d), "GOLD").length, `${m} ${d}`).toBeGreaterThan(0); // prettier-ignore
          expect(cua(mat(S, m, d, 1), "EYE"), `${m} ${d}`).toEqual([]);
          for (const q of [...mat(S, m, d), ...mat(S, m, d, 1)]) expect(ok.has(q[2])).toBe(true);
          expect(
            [...co(m)].filter((k) => !goc.has(k)),
            `mặt ${m} ${d}`,
          ).toEqual([]);
        }
      }
      for (const m of MA_MAT_LO_5) expect(mat(S, m, "up")).toEqual([]);
    },
  );

  it.each(CO)(
    "%s: nét riêng: mắt thứ ba / hoa một bên / mặt nạ / sơn chiến / nốt ruồi / băng vải",
    (_i, S) => {
      const my = Math.round(S.headR * 0.62);
      const ben = (p: Diem[]) => [p.filter((q) => q[0] < -1).length, p.filter((q) => q[0] > 0).length]; // prettier-ignore
      const ma = (p: Diem[]) => p.filter((q) => q[1] > 1 && q[1] < my + 1);
      const mot = (p: Diem[]) => ben(p).filter((n) => n > 0).length;
      // 31: mắt dựng đỏ viền vàng ở giữa trán, trên hàng mi
      const m31 = mat(S, 31).filter((q) => q[1] < 0 && Math.abs(q[0] + 0.5) < 2.5);
      expect(cua(m31, "LIP").length).toBeGreaterThanOrEqual(3);
      expect(cua(m31, "GOLD").length).toBeGreaterThanOrEqual(3);
      // 32: hoa chỉ ở một bên má, có nhuỵ vàng
      expect(cua(mat(S, 32), "GOLD").length).toBe(1);
      expect(mot(ma(cua(mat(S, 32), "WHITE")))).toBe(1);
      // 33: mặt nạ phủ kín dưới mắt, có khe thở, nhắm mắt vẫn đeo
      for (const n of [0, 1]) {
        const g = cua(mat(S, 33, "down", n), "GOLD");
        expect(g.length).toBeGreaterThan(S.headR * 2);
        expect(Math.min(...g.map((q) => q[1]))).toBeGreaterThan(1);
        const khe = mat(S, 33, "down", n).filter((q) => q[2] === dai("HAIR")[3] && q[1] > 2);
        expect(khe.length).toBeGreaterThanOrEqual(2);
      }
      // 34: vạch sơn hai bên cân nhau
      const son = ma(cua(mat(S, 34), "LIP")).filter((q) => q[1] < my);
      expect(Math.min(...ben(son))).toBeGreaterThanOrEqual(2);
      // 35: nốt ruồi chỉ ở một bên, dưới mắt; phấn đỏ hai khoé
      expect(ben(cua(mat(S, 35), "HAIR").filter((q) => q[1] > (S.headR >= 7 ? 2 : 1)))).toEqual([
        0, 1,
      ]);
      expect(
        Math.min(...ben(cua(mat(S, 35), "LIP").filter((q) => q[1] < 2))),
      ).toBeGreaterThanOrEqual(2);
      // 36: băng vắt ngang cả hai má; miếng dán trán lệch một bên
      const bang = cua(mat(S, 36), "WHITE");
      const hang = new Map<number, number>();
      for (const q of bang) hang.set(q[1], (hang.get(q[1]) ?? 0) + 1);
      expect(Math.max(...hang.values())).toBeGreaterThan(S.headR * 1.2);
      expect(mot(bang.filter((q) => q[1] < 0))).toBe(1);
    },
  );
});

describe("phụ kiện 19-22", () => {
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
              ].map((m) => ve(S, m, g, d, a, f));
              expect(new Set(het.map((p) => JSON.stringify(p))).size).toBe(16);
              het.slice(12).forEach((p, i) => {
                const nhan = `${MA_PHU_KIEN_5[i]} ${g} ${d} ${a} ${f}`;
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

  it.each(CO)(
    "%s: nét riêng: mây dưới chân / hai đèn / mai rùa + quai / gùi + cỏ thuốc",
    (_i, S) => {
      for (const g of GENDERS) {
        const J = skeleton(S, g, "down", "idle", 0) as any;
        const gx = J.shC.x;
        const ben = (p: Diem[]) => [p.filter((q) => q[0] < gx - 1).length, p.filter((q) => q[0] > gx).length]; // prettier-ignore
        // 19: mây chỉ quanh bàn chân, rộng hơn thân, nhấp nhô theo nhịp
        for (const d of DRAWN_DIRS) {
          const m = ve(S, "19", g, d);
          expect(Math.min(...m.map((q) => q[1])), d).toBeGreaterThan(J.legR.knee.y);
          expect(Math.max(...m.map((q) => q[0])) - Math.min(...m.map((q) => q[0])), d).toBeGreaterThan(J.G.shHW * 2 + 4); // prettier-ignore
        }
        // 20: hai đèn rời nhau ở hai bên người, một cao một thấp
        for (const d of ["down", "up"]) {
          const den = cua(ve(S, "20", g, d), "MAIN", "WHITE");
          const [t, p] = [den.filter((q) => q[0] < gx), den.filter((q) => q[0] >= gx)];
          expect(Math.min(t.length, p.length), d).toBeGreaterThan(12);
          expect(Math.abs(day(t) - day(p)), d).toBeGreaterThan(6);
          expect(cua(den, "WHITE").length, d).toBeGreaterThanOrEqual(6);
        }
        const nhip = (m: string) =>
          new Set([0, 1, 2, 3, 4, 5].map((f) => JSON.stringify(ve(S, m, g, "right", "walk", f)))).size; // prettier-ignore
        for (const m of ["19", "20"]) expect(nhip(m), m).toBeGreaterThan(1);
        // 21, 22: nhìn trước có hai quai và món ló ra sau thân; nhìn sau thấy trọn, che lưng
        for (const m of ["21", "22"]) {
          const quai = ben(cua(ve(S, m, g, "down"), "GRIP"));
          expect(Math.min(...quai), m).toBeGreaterThan(4);
          const lung = ve(S, m, g, "up").filter((q) => q[1] > J.shC.y && q[1] < J.hipC.y && Math.abs(q[0] + 0.5 - gx) < 4); // prettier-ignore
          expect(lung.length, m).toBeGreaterThan(50);
        }
        expect(Math.min(...ben(cua(ve(S, "21", g, "down"), "SUB", "MAIN")))).toBeGreaterThan(5);
        // 21: khe vân mai (chỉ xét giữa mai: nét viền và viền khoét tay cũng mang sắc 3); 22: cỏ thuốc nhô khỏi miệng gùi, có hoa trắng và quả vàng
        const giua = ve(S, "21", g, "up").filter((q) => Math.abs(q[0] + 0.5 - gx) < 2.5 && q[1] > J.shC.y + 3 && q[1] < J.hipC.y - 1); // prettier-ignore
        expect(giua.filter((q) => q[2] === dai("MAIN")[3]).length).toBeGreaterThan(4);
        const co = ve(S, "22", g, "up").filter((q) => q[1] < J.shC.y);
        for (const r of ["SUB", "WHITE", "GOLD"]) expect(cua(co, r).length, r).toBeGreaterThan(0);
      }
    },
  );
});

describe("ngoại hình vũ khí 20-25", () => {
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
      ];
      expect(new Set(het.map((m) => JSON.stringify(o(S, m)))).size).toBe(het.length);
      for (const m of MA_KIEM_LO_5) {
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

  it.each(CO)(
    "%s: nét riêng: bụng đao / ba mũi / lông rủ / rìu hai bên / bầu đàn / trăng ôm ngọc",
    (_i, S) => {
      const luoi = (m: string) => o(S, m).filter((q) => q[0] > 3);
      const cao = (p: Diem[]) =>
        Math.max(...p.map((q) => q[1])) - Math.min(...p.map((q) => q[1])) + 1;
      const cot = (m: string) => {
        const c = new Map<number, number[]>();
        for (const [x, y] of luoi(m)) c.set(x, [...(c.get(x) ?? []), y]);
        return [...c.entries()].sort((a, b) => a[0] - b[0]).map(([, y]) => y);
      };
      const xa = (m: string) => luoi(m).filter((q) => q[0] > S.blade * 0.55);
      const lech = (p: Diem[]) => [Math.max(...p.map((q) => q[1])) + 1, -Math.min(...p.map((q) => q[1]))]; // prettier-ignore
      // 20: bụng lưỡi phình về một phía, mép bụng sáng trắng
      expect(lech(xa("20"))[0]!).toBeGreaterThan(lech(xa("20"))[1]! + 1);
      expect(cua(xa("20"), "WHITE").length).toBeGreaterThanOrEqual(4);
      // 21: có cột cắt ngang gặp đúng ba mũi rời nhau
      const mang = cot("21").map((y) => {
        const t = [...y].sort((a, b) => a - b);
        return t.filter((v, i) => i === 0 || v > t[i - 1]! + 1).length;
      });
      expect(Math.max(...mang)).toBe(3);
      // 22: chùm lông trắng ở nửa ngoài, chót rủ về một phía
      expect(cua(xa("22"), "WHITE").length).toBeGreaterThan(12);
      const chot = cot("22").slice(-3).flat();
      expect(chot.reduce((a, y) => a + y, 0) / chot.length).toBeGreaterThan(0.8);
      // 23: hai lưỡi cân hai bên cán, mép trắng cả hai phía
      expect(Math.abs(lech(luoi("23"))[0]! - lech(luoi("23"))[1]!)).toBeLessThanOrEqual(1);
      expect(cao(luoi("23"))).toBeGreaterThanOrEqual(8);
      const mep = cua(luoi("23"), "WHITE").map((q) => q[1]);
      expect(mep.some((y) => y > 2) && mep.some((y) => y < -2)).toBe(true);
      // 24: bầu to ở phía xa tay, cần mảnh; có dây vàng
      const d24 = cot("24").map((y) => y.length);
      expect(d24.indexOf(Math.max(...d24))).toBeGreaterThan(d24.length * 0.4);
      expect(d24[1]).toBeLessThan(Math.max(...d24) / 2);
      expect(cua(luoi("24"), "GOLD").length).toBeGreaterThanOrEqual(4);
      // 25: ngọc màu phụ nằm trong lòng trăng, trăng chìa ra hai bên
      const [ng, tr] = [cua(xa("25"), "SUB").filter((q) => q[2] !== dai("SUB")[3]), cua(xa("25"), "MAIN")]; // prettier-ignore
      expect(ng.length).toBeGreaterThanOrEqual(6);
      expect(Math.max(...tr.map((q) => q[1]))).toBeGreaterThan(Math.max(...ng.map((q) => q[1])));
      expect(Math.min(...tr.map((q) => q[1]))).toBeLessThan(Math.min(...ng.map((q) => q[1])));
    },
  );
});

it("tờ lớp và thẻ đã commit đúng bằng đầu ra của mã; gói game chưa có tệp nào của lô", () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "lo-5-"));
  try {
    writeLo5(path.join(dir, "lop"));
    for (const S of SZ) {
      const [a, b] = [path.join(dir, "lop", S.id), repo(`docs/art/ngoai-hinh/lo-5/${S.id}`)];
      const ds = fs.readdirSync(a).sort();
      expect(ds).toHaveLength(6 * 2 + 6 + 4 * 2 + 6);
      expect(fs.readdirSync(b).sort()).toEqual(ds);
      for (const f of ds) {
        expect(
          fs.readFileSync(path.join(b, f)).equals(fs.readFileSync(path.join(a, f))),
          `${S.id}/${f} lệch: chạy node client/scripts/avatar/gen-avatar.mjs`,
        ).toBe(true);
        expect(fs.existsSync(repo(`client/public/assets/avatar/${S.id}/${f}`)), f).toBe(
          S.id === "40x52",
        );
      }
    }
    writeLo5TuLam(dir);
    const doc = (d: string) => JSON.parse(fs.readFileSync(path.join(d, "manifest.json"), "utf-8"));
    const [moi, cu] = [doc(dir), doc(repo("docs/art/tu-lam"))];
    const the = theLo5() as any[];
    expect(the.map((t) => t.ma)).toEqual([
      ...MA_TOC_LO_5.map((m: number) => `TOC-${m}`),
      ...MA_MAT_LO_5.map((m: number) => `MAT-${m}`),
      ...MA_PHU_KIEN_5.map((m) => `PK-${m}`),
      ...MA_KIEM_LO_5.map((m: string) => `VK-${m.padStart(2, "0")}`),
    ]);
    for (const t of the) {
      expect(cu.ma[t.ma]).toEqual(moi.ma[t.ma]);
      expect(t.chu_thich.length, t.ma).toBeLessThanOrEqual(200);
      expect(t.chu_thich).not.toContain("undefined");
      expect(
        fs
          .readFileSync(repo(`docs/art/tu-lam/${t.ma}/T.png`))
          .equals(fs.readFileSync(path.join(dir, t.ma, "T.png"))),
        `${t.ma} lệch: chạy node client/scripts/avatar/the-lo-5.mjs`,
      ).toBe(true);
    }
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
}, 60000);
