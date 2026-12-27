// Lô ngoại hình tám (QUYET_DINH_M3 mục 100.4, #2830): kiểu tóc 49-52, mặt 47-50, phụ kiện 31-34, ngoại hình vũ khí 36-39.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { COSMETICS } from "../../../shared/src/cosmetics";
import { composeFrame, LOOKS } from "./compose.mjs";
import { MA_MAT_MOI, MA_TOC_MOI } from "./dau-moi.mjs";
import { MA_MAT_MOI_2, MA_TOC_MOI_2 } from "./dau-moi-2.mjs";
import { DRAWN_DIRS, GENDERS, SHEET_ANIMS, writeLo8 } from "./gen-avatar.mjs";
import { kiemTile, MA_KIEM } from "./kiem.mjs";
import { headTileSize, MARKER, RAMP, weaponTile } from "./layers.mjs";
import { MA_KIEM_LO_3, MA_MAT_LO_3, MA_TOC_LO_3 } from "./lo-3.mjs";
import { MA_KIEM_LO_4, MA_MAT_LO_4, MA_PHU_KIEN_4, MA_TOC_LO_4 } from "./lo-4.mjs";
import { MA_KIEM_LO_5, MA_MAT_LO_5, MA_PHU_KIEN_5, MA_TOC_LO_5 } from "./lo-5.mjs";
import { MA_KIEM_LO_6, MA_MAT_LO_6, MA_PHU_KIEN_6, MA_TOC_LO_6 } from "./lo-6.mjs";
import { MA_KIEM_LO_7, MA_MAT_LO_7, MA_PHU_KIEN_7, MA_TOC_LO_7 } from "./lo-7.mjs";
import * as LO8 from "./lo-8.mjs";
import { MA_MAT, matTile } from "./mat.mjs";
import { duocGiu } from "./mon-giu.mjs";
import { MA_PHU_KIEN_2, phuKienLayer2 } from "./phu-kien-2.mjs";
import { MA_PHU_KIEN_3 } from "./phu-kien-3.mjs";
import { SIZES, skeleton } from "./rig.mjs";
import { MA_SHOP } from "./shop.mjs";
import { theLo8, writeLo8TuLam } from "./the-lo-8.mjs";
import { MA_TOC, tocSau, tocTruoc } from "./toc.mjs";
import { tocSauCheoMa } from "./toc-cheo.mjs";

const { KIEM_LO_8, KIEM_LO_8_MAU, MA_KIEM_LO_8, MA_MAT_LO_8, MA_PHU_KIEN_8, MA_TOC_LO_8, PHU_KIEN_8, PHU_KIEN_8_MAU, TOC_LO_8 } = LO8 as any; // prettier-ignore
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
  expect(MA_TOC_LO_8).toEqual([49, 50, 51, 52]);
  expect(MA_KIEM_LO_8).toEqual(["36", "37", "38", "39"]);
  expect(Object.keys(KIEM_LO_8_MAU)).toEqual(MA_KIEM_LO_8);
  expect(MA_MAT_LO_8).toEqual([47, 48, 49, 50]);
  expect(MA_PHU_KIEN_8).toEqual(["31", "32", "33", "34"]);
  expect(Object.keys(PHU_KIEN_8_MAU)).toEqual(MA_PHU_KIEN_8);
  for (const [o, ds] of [
    ["hair", MA_TOC_LO_8],
    ["weaponSkin", MA_KIEM_LO_8.map(Number)],
    ["face", MA_MAT_LO_8],
    ["accessory", MA_PHU_KIEN_8.map(Number)],
  ] as const)
    for (const c of COSMETICS.filter((k) => k.slot === o)) expect(ds).not.toContain(c.code);
  for (const g of ["nam", "nu"])
    expect(Object.values(TOC_LO_8).filter((d: any) => d.cho === g)).toHaveLength(2);
  const id = [...Object.values(KIEM_LO_8), ...Object.values(PHU_KIEN_8)].map((d: any) => d.id);
  expect(new Set([...id, ...COSMETICS.map((c) => c.id)]).size).toBe(id.length + COSMETICS.length);
});

describe("kiểu tóc 49-52", () => {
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
      for (const m of MA_TOC_LO_8)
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
      for (const t of MA_TOC_LO_8) {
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
    // 49: ba cánh sen tách nhau ở chót, cánh giữa cao nhất, đế vàng dưới cánh; thấy cả từ sau
    for (const p of [truoc(S, 49), sau(S, 49)]) {
      const sen = p.filter((q) => q[1] < -R * 1.2);
      const y0 = Math.min(...sen.map((q) => q[1]));
      expect(cum(sen.filter((q) => q[1] <= y0 + 3))).toBe(3);
      expect(cua(sen, "WHITE").length).toBeGreaterThanOrEqual(12);
      expect(Math.min(...cua(p, "GOLD").map((q) => q[1]))).toBeGreaterThan(y0 + 4);
    }
    // 50: bím vòng kín cổ dưới cằm, đuôi buông xuống ngực ở MỘT bên
    const bim = truoc(S, 50).filter((q) => q[1] > R);
    const xs = new Set(bim.map((q) => q[0]));
    expect(xs.size).toBe(Math.max(...xs) - Math.min(...xs) + 1);
    expect(xs.size).toBeGreaterThan(R * 1.4);
    const duoi = bim.filter((q) => q[1] > R * 1.7);
    expect(duoi.length).toBeGreaterThan(R * 2);
    expect(ben(duoi)[0]).toBe(0);
    expect(sau(S, 50).filter((q) => q[1] >= R && Math.abs(q[0]) < 3).length).toBeGreaterThan(6);
    // 51: hai trâm cân hai bên, bông màu phụ trên cao, tua vàng rủ thấp hơn bông và ở ngoài mặt
    for (const p of [truoc(S, 51), sau(S, 51)]) {
      const bong = cua(p, "SUB").filter((q) => Math.abs(q[0] + 0.5) > R * 0.9);
      const tua = cua(p, "GOLD").filter((q) => Math.abs(q[0] + 0.5) > R);
      expect(Math.min(...ben(bong))).toBeGreaterThanOrEqual(4);
      expect(ben(tua)[0]).toBe(ben(tua)[1]);
      expect(day(tua)).toBeGreaterThan(day(bong));
    }
    // 52: tóc dài quá thắt lưng, sao trắng lẫn vàng rải cả đầu lẫn đuôi tóc, chéo sau cũng có sao
    const nh = sau(S, 52);
    expect(day(nh)).toBeGreaterThan(R * 2.8);
    const sao = cua(nh, "WHITE");
    expect(sao.length).toBeGreaterThanOrEqual(8);
    expect(sao.length + cua(nh, "GOLD").length).toBeLessThan(nh.length * 0.15);
    expect(Math.min(...sao.map((q) => q[1]))).toBeLessThan(R);
    expect(day(sao)).toBeGreaterThan(R * 1.8);
    expect(cua(dau(S, tocSauCheoMa(S, "up_right", 52)), "WHITE").length).toBeGreaterThanOrEqual(4);
  });
});

describe("khuôn mặt 47-50", () => {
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
        for (const m of MA_MAT_LO_8) {
          expect(cua(mat(S, m, d), "EYE").length + cua(mat(S, m, d), "GOLD").length, `${m} ${d}`).toBeGreaterThan(0); // prettier-ignore
          expect(cua(mat(S, m, d, 1), "EYE"), `${m} ${d}`).toEqual([]);
          for (const q of [...mat(S, m, d), ...mat(S, m, d, 1)]) expect(ok.has(q[2])).toBe(true);
          expect(
            [...co(m)].filter((k) => !goc.has(k)),
            `mặt ${m} ${d}`,
          ).toEqual([]);
        }
      }
      for (const m of MA_MAT_LO_8) expect(mat(S, m, "up")).toEqual([]);
    },
  );

  it.each(CO)("%s: nét riêng: cọng cỏ / bùa trán / dây vàng / nửa mặt cáo", (_i, S) => {
    const ben = (p: Diem[]) => [p.filter((q) => q[0] < 0).length, p.filter((q) => q[0] >= 0).length]; // prettier-ignore
    // 47: cọng cỏ vàng chỉ ở một bên, ngang tầm miệng; nhìn ngang vẫn thấy
    const co = cua(mat(S, 47), "GOLD");
    expect(co.length).toBeGreaterThanOrEqual(3);
    expect(ben(co)[0]).toBe(0);
    expect(Math.min(...co.map((q) => q[1]))).toBeGreaterThan(1);
    expect(cua(mat(S, 47, "right"), "GOLD").length).toBeGreaterThanOrEqual(2);
    // 48: lá bùa hẹp giữa mặt, từ trán xuống dưới hàng mi, có vạch đỏ
    const bua = cua(mat(S, 48), "GOLD");
    expect(bua.length).toBeGreaterThanOrEqual(6);
    expect(bua.every((q) => Math.abs(q[0] + 0.5) < 1)).toBe(true);
    expect(Math.min(...bua.map((q) => q[1]))).toBeLessThan(-2);
    expect(day(bua)).toBeGreaterThan(0);
    expect(cua(mat(S, 48), "LIP").filter((q) => q[1] < 1).length).toBeGreaterThanOrEqual(3);
    // 49: dây vàng liền từ má này sang má kia, không có hạt trắng (từng trông như hàm răng)
    const y = (S.headR >= 7 ? 2 : 1) + 1;
    const day49 = cua(mat(S, 49), "GOLD").filter((q) => q[1] === y);
    const x = day49.map((q) => q[0]);
    expect(day49.length).toBe(Math.max(...x) - Math.min(...x) + 1);
    expect(day49.length).toBeGreaterThan(S.headR * 1.4);
    expect(cua(mat(S, 49), "WHITE").filter((q) => q[1] >= y)).toEqual([]);
    // 50: nửa mặt trắng chỉ một bên, mắt vẫn hở, viền đỏ
    const cao = cua(mat(S, 50, "down", 1), "WHITE");
    expect(cao.length).toBeGreaterThanOrEqual(10);
    expect(ben(cao)[0]).toBeLessThanOrEqual(1);
    expect(ben(cua(mat(S, 50), "EYE"))[1]).toBeGreaterThan(0);
    expect(cua(mat(S, 50), "LIP").filter((q) => q[1] < 1).length).toBeGreaterThanOrEqual(3);
  });
});

describe("phụ kiện 31-34", () => {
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
              const moi = MA_PHU_KIEN_8.map((m: string) => ve(S, m, g, d, a, f)) as Diem[][];
              // so trùng với món cũ ở khung đầu mỗi động tác, còn mọi khung chỉ xét bốn món mới cho nhẹ máy
              const cu = f ? [] : [
                ...MA_PHU_KIEN_2,
                ...MA_PHU_KIEN_3,
                ...MA_PHU_KIEN_4,
                ...MA_PHU_KIEN_5,
                ...MA_PHU_KIEN_6,
                ...MA_PHU_KIEN_7,
              ].map((m) => ve(S, m, g, d, a, f)); // prettier-ignore
              const het = [...cu, ...moi].map((p) => JSON.stringify(p));
              expect(new Set(het).size).toBe(f ? 4 : 28);
              moi.forEach((p, i) => {
                const nhan = `${MA_PHU_KIEN_8[i]} ${g} ${d} ${a} ${f}`;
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

  it.each(CO)("%s: nét riêng: trận đồ / rùa / bút lớn / cánh băng", (_i, S) => {
    for (const g of GENDERS) {
      const J = skeleton(S, g, "down", "idle", 0) as any;
      const gx = J.shC.x;
      const ben = (p: Diem[], r = 0) => [p.filter((q) => q[0] + 0.5 < gx - r).length, p.filter((q) => q[0] + 0.5 > gx + r).length]; // prettier-ignore
      for (const m of MA_PHU_KIEN_8)
        expect(
          new Set([0, 1, 2, 3, 4, 5].map((f) => JSON.stringify(ve(S, m, g, "down", "walk", f)))).size, // prettier-ignore
          `${m}: động theo nhịp`,
        ).toBeGreaterThan(1);
      // 31: vành trận sát đất, chìa hai bên cân nhau, cung trước vòng QUA TRƯỚC thân
      const tran = ve(S, "31", g, "down");
      expect(Math.min(...tran.map((q) => q[1]))).toBeGreaterThan(J.hipC.y + 5);
      expect(Math.max(...tran.map((q) => q[1]))).toBeGreaterThan(S.ground - 4);
      expect(Math.min(...ben(tran, J.G.shHW))).toBeGreaterThanOrEqual(12);
      expect(tran.filter((q) => Math.abs(q[0] + 0.5 - gx) < 3).length).toBeGreaterThanOrEqual(10);
      // 32: rùa sát đất, thấp, ngoài thân, mai màu chính
      for (const d of DRAWN_DIRS) {
        const q = ve(S, "32", g, d);
        const y = q.map((p) => p[1]);
        expect(Math.max(...y), d).toBeGreaterThan(S.ground - 4);
        expect(Math.max(...y) - Math.min(...y), d).toBeLessThan(11);
        expect(cua(q, "MAIN").length, d).toBeGreaterThanOrEqual(4);
      }
      // 33: ngòi lông trắng trên cao một bên, tua ở phía dưới bên kia; nhìn sau thấy cán vắt qua lưng
      const but = ve(S, "33", g, "up");
      const [ngoi, tua] = [cua(but, "WHITE"), cua(but, "SUB")];
      expect(ngoi.length).toBeGreaterThanOrEqual(4);
      expect(Math.max(...ngoi.map((q) => q[1]))).toBeLessThan(Math.min(...tua.map((q) => q[1])));
      expect(Math.max(...ngoi.map((q) => q[0]))).toBeLessThan(Math.min(...tua.map((q) => q[0])));
      expect(cua(but, "MAIN").length).toBeGreaterThanOrEqual(12);
      // 34: mỗi bên nhiều mảnh băng rời, chìa quá vai
      const bang = ve(S, "34", g, "down").filter((q) => Math.abs(q[0] + 0.5 - gx) > J.G.shHW + 3);
      expect(Math.min(...ben(bang))).toBeGreaterThanOrEqual(8);
      expect(cum(bang)).toBeGreaterThanOrEqual(4);
    }
  });
});

describe("ngoại hình vũ khí 36-39", () => {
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
      ];
      expect(new Set(het.map((m) => JSON.stringify(o(S, m)))).size).toBe(het.length);
      for (const m of MA_KIEM_LO_8) {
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

  it.each(CO)("%s: nét riêng: kim cương xử / ma kiếm / như ý / lưỡng nghi", (_i, S) => {
    const luoi = (m: string) => o(S, m).filter((q) => q[0] > 3);
    const cao = (m: string) => {
      const c = new Map<number, number>();
      for (const [x] of luoi(m)) c.set(x, (c.get(x) ?? 0) + 1);
      return [...c.entries()].sort((a, b) => a[0] - b[0]).map((q) => q[1]);
    };
    // 36: cán mảnh, đầu gọng to hơn hẳn, lõi trắng (màu chính) ở giữa hai gọng vàng
    const c36 = cao("36");
    expect(Math.max(...c36)).toBeGreaterThan(c36[0]! * 1.4);
    const loi = cua(luoi("36"), "MAIN");
    expect(loi.length).toBeGreaterThanOrEqual(3);
    expect(loi.every((q) => Math.abs(q[1] + 0.5) < 1.6)).toBe(true);
    // 37: thân màu chính, có đỏ cả ở mạch giữa lẫn gai mép; mép răng cưa (bề rộng lên xuống)
    const mau = cua(luoi("37"), "SUB");
    expect(mau.some((q) => Math.abs(q[1] + 0.5) < 2)).toBe(true);
    expect(cua(luoi("37"), "MAIN").length).toBeGreaterThan(mau.length);
    const c37 = cao("37");
    expect(c37.filter((n, i) => i && n > c37[i - 1]!).length).toBeGreaterThanOrEqual(2);
    // 38: đầu mây to gấp đôi thân, có ngọc màu phụ
    const c38 = cao("38");
    expect(Math.max(...c38)).toBeGreaterThanOrEqual(c38[2]! * 2);
    expect(cua(luoi("38"), "SUB").length).toBeGreaterThanOrEqual(2);
    // 39: hai nửa sáng tối xấp xỉ nhau, cùng có mặt dọc lưỡi
    const [sang, toi] = [cua(luoi("39"), "MAIN"), cua(luoi("39"), "SUB")];
    expect(Math.min(sang.length, toi.length)).toBeGreaterThan(
      Math.max(sang.length, toi.length) / 3,
    );
  });
});

it("tờ lớp và thẻ đã commit đúng bằng đầu ra của mã; gói game có đúng các tờ 40x52 của món được giữ", () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "lo-8-"));
  try {
    writeLo8(path.join(dir, "lop"));
    for (const S of SZ) {
      const [a, b] = [path.join(dir, "lop", S.id), repo(`docs/art/ngoai-hinh/lo-8/${S.id}`)];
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
    writeLo8TuLam(dir);
    const doc = (d: string) => JSON.parse(fs.readFileSync(path.join(d, "manifest.json"), "utf-8"));
    const [moi, cu] = [doc(dir), doc(repo("docs/art/tu-lam"))];
    const the = theLo8() as any[];
    expect(the.map((t) => t.ma)).toEqual([
      ...MA_TOC_LO_8.map((m: number) => `TOC-${m}`),
      ...MA_MAT_LO_8.map((m: number) => `MAT-${m}`),
      ...MA_PHU_KIEN_8.map((m) => `PK-${m}`),
      ...MA_KIEM_LO_8.map((m: string) => `VK-${m.padStart(2, "0")}`),
    ]);
    for (const t of the) {
      expect(cu.ma[t.ma]).toEqual(moi.ma[t.ma]);
      expect(t.chu_thich.length, t.ma).toBeLessThanOrEqual(200);
      expect(t.chu_thich).not.toContain("undefined");
      expect(
        fs
          .readFileSync(repo(`docs/art/tu-lam/${t.ma}/T.png`))
          .equals(fs.readFileSync(path.join(dir, t.ma, "T.png"))),
        `${t.ma} lệch: chạy node client/scripts/avatar/the-lo-8.mjs`,
      ).toBe(true);
    }
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
}, 60000);
