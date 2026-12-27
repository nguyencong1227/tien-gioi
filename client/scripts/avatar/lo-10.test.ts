// Lô ngoại hình mười (QUYET_DINH_M3 mục 100.4, #2830): kiểu tóc 57-60, mặt 55-58, phụ kiện 39-42, ngoại hình vũ khí 44-47.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { COSMETICS } from "../../../shared/src/cosmetics";
import { composeFrame, LOOKS } from "./compose.mjs";
import { MA_MAT_MOI, MA_TOC_MOI } from "./dau-moi.mjs";
import { MA_MAT_MOI_2, MA_TOC_MOI_2 } from "./dau-moi-2.mjs";
import { DRAWN_DIRS, GENDERS, SHEET_ANIMS, writeLo10 } from "./gen-avatar.mjs";
import { kiemTile, MA_KIEM } from "./kiem.mjs";
import { headTileSize, MARKER, RAMP, weaponTile } from "./layers.mjs";
import { MA_KIEM_LO_3, MA_MAT_LO_3, MA_TOC_LO_3 } from "./lo-3.mjs";
import { MA_KIEM_LO_4, MA_MAT_LO_4, MA_PHU_KIEN_4, MA_TOC_LO_4 } from "./lo-4.mjs";
import { MA_KIEM_LO_5, MA_MAT_LO_5, MA_PHU_KIEN_5, MA_TOC_LO_5 } from "./lo-5.mjs";
import { MA_KIEM_LO_6, MA_MAT_LO_6, MA_PHU_KIEN_6, MA_TOC_LO_6 } from "./lo-6.mjs";
import { MA_KIEM_LO_7, MA_MAT_LO_7, MA_PHU_KIEN_7, MA_TOC_LO_7 } from "./lo-7.mjs";
import { MA_KIEM_LO_8, MA_MAT_LO_8, MA_PHU_KIEN_8, MA_TOC_LO_8 } from "./lo-8.mjs";
import * as LO10 from "./lo-10.mjs";
import { MA_KIEM_LO_9, MA_MAT_LO_9, MA_PHU_KIEN_9, MA_TOC_LO_9 } from "./lo-9.mjs";
import { MA_MAT, matTile } from "./mat.mjs";
import { duocGiu } from "./mon-giu.mjs";
import { MA_PHU_KIEN_2, phuKienLayer2 } from "./phu-kien-2.mjs";
import { MA_PHU_KIEN_3 } from "./phu-kien-3.mjs";
import { SIZES, skeleton } from "./rig.mjs";
import { MA_SHOP } from "./shop.mjs";
import { theLo10, writeLo10TuLam } from "./the-lo-10.mjs";
import { MA_TOC, tocSau, tocTruoc } from "./toc.mjs";

const { KIEM_LO_10, KIEM_LO_10_MAU, MA_KIEM_LO_10, MA_MAT_LO_10, MA_PHU_KIEN_10, MA_TOC_LO_10, PHU_KIEN_10, PHU_KIEN_10_MAU, TOC_LO_10 } = LO10 as any; // prettier-ignore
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
  expect(MA_TOC_LO_10).toEqual([57, 58, 59, 60]);
  expect(MA_KIEM_LO_10).toEqual(["44", "45", "46", "47"]);
  expect(Object.keys(KIEM_LO_10_MAU)).toEqual(MA_KIEM_LO_10);
  expect(MA_MAT_LO_10).toEqual([55, 56, 57, 58]);
  expect(MA_PHU_KIEN_10).toEqual(["39", "40", "41", "42"]);
  expect(Object.keys(PHU_KIEN_10_MAU)).toEqual(MA_PHU_KIEN_10);
  for (const [o, ds] of [
    ["hair", MA_TOC_LO_10],
    ["weaponSkin", MA_KIEM_LO_10.map(Number)],
    ["face", MA_MAT_LO_10],
    ["accessory", MA_PHU_KIEN_10.map(Number)],
  ] as const)
    for (const c of COSMETICS.filter((k) => k.slot === o)) expect(ds).not.toContain(c.code);
  for (const g of ["nam", "nu"])
    expect(Object.values(TOC_LO_10).filter((d: any) => d.cho === g)).toHaveLength(2);
  const id = [...Object.values(KIEM_LO_10), ...Object.values(PHU_KIEN_10)].map((d: any) => d.id);
  expect(new Set([...id, ...COSMETICS.map((c) => c.id)]).size).toBe(id.length + COSMETICS.length);
});

describe("kiểu tóc 57-60", () => {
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
      for (const m of MA_TOC_LO_10)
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
      for (const t of MA_TOC_LO_10) {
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
    const hang = (p: Diem[]) => [...new Set(p.map((q) => q[1]))].sort((a, b) => a - b).map((y) => p.filter((q) => q[1] === y)); // prettier-ignore
    // 57: dây quấn và khoen vàng nằm ở thân trụ, chỏm phía trên khoen loe rộng hơn thân
    for (const p of [truoc(S, 57), sau(S, 57)]) {
      const day_ = cua(p, "SUB").filter((q) => q[1] < -R * 0.9);
      const vang = cua(p, "GOLD");
      expect(day_.length).toBeGreaterThanOrEqual(6);
      expect(Math.min(...vang.map((q) => q[1]))).toBeLessThan(Math.min(...day_.map((q) => q[1])));
      const chom = cua(p, "HAIR").filter((q) => q[1] < Math.min(...vang.map((v) => v[1])) - 1);
      expect(rong(chom)).toBeGreaterThan(rong(vang) + 1);
    }
    // 58: đuôi nhuộm ở MỌI hướng (cả chéo): màu dây chỉ ở nửa dưới, tóc gốc ở nửa trên
    for (const d of ["down", "right", "up", "down_right", "up_right"]) {
      const p = [...sau(S, 58, d), ...truoc(S, 58, d)];
      const nhuom = cua(p, "SUB");
      expect(nhuom.length, d).toBeGreaterThanOrEqual(10);
      expect(Math.min(...nhuom.map((q) => q[1])), d).toBeGreaterThan(0);
      expect(
        cua(p, "HAIR").filter((q) => q[1] > R * 1.6),
        d,
      ).toEqual([]);
    }
    // 59: hai túi vải thấp ngang tai trở xuống, cân hai bên, miệng vàng
    for (const d of ["down", "up"]) {
      const tui = cua(sau(S, 59, d), "SUB");
      expect(ben(tui)[0], d).toBe(ben(tui)[1]);
      expect(ben(tui)[0], d).toBeGreaterThanOrEqual(12);
      expect(Math.min(...tui.map((q) => q[1])), d).toBeGreaterThan(-R * 0.35);
      expect(cum(cua(sau(S, 59, d), "GOLD")), d).toBeGreaterThanOrEqual(2);
    }
    // 60: tim: hàng trên tách hai thuỳ, giữa rộng nhất, xuống chân hẹp dần
    for (const p of [truoc(S, 60), sau(S, 60)]) {
      const tim = hang(cua(p, "HAIR").filter((q) => q[1] < -R - 1));
      expect(cum(tim[0]!)).toBe(2);
      const w = tim.map(rong);
      expect(Math.max(...w)).toBeGreaterThan(R * 1.4);
      expect(w.at(-1)!).toBeLessThan(Math.max(...w) - 2);
      // thân đặc và rộng gần bằng đầu mới đọc ra hình tim ở cỡ nhỏ
      expect(Math.max(...w)).toBeGreaterThanOrEqual(R * 1.6);
      expect(cum(tim[1]!)).toBe(1);
    }
  });
});

describe("khuôn mặt 55-58", () => {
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
        for (const m of MA_MAT_LO_10) {
          expect(cua(mat(S, m, d), "EYE").length + cua(mat(S, m, d), "GOLD").length, `${m} ${d}`).toBeGreaterThan(0); // prettier-ignore
          expect(cua(mat(S, m, d, 1), "EYE"), `${m} ${d}`).toEqual([]);
          for (const q of [...mat(S, m, d), ...mat(S, m, d, 1)]) expect(ok.has(q[2])).toBe(true);
          expect(
            [...co(m)].filter((k) => !goc.has(k)),
            `mặt ${m} ${d}`,
          ).toEqual([]);
        }
      }
      for (const m of MA_MAT_LO_10) expect(mat(S, m, "up")).toEqual([]);
    },
  );

  it.each(CO)("%s: nét riêng: quầng thâm / mặt nạ / nháy mắt / sương", (_i, S) => {
    const ben = (p: Diem[]) => [p.filter((q) => q[0] < 0).length, p.filter((q) => q[0] >= 0).length]; // prettier-ignore
    // 55: quầng sẫm cân hai bên, nằm dưới mi
    const quang = cua(mat(S, 55), "SKIN");
    expect(ben(quang)[0]).toBe(ben(quang)[1]);
    expect(ben(quang)[0]).toBeGreaterThanOrEqual(4);
    expect(Math.min(...quang.map((q) => q[1]))).toBeGreaterThan(0);
    // 56: mặt nạ đỏ viền vàng phủ ngang mặt, mắt vẫn hở, dưới gò má lộ da
    const na = [...cua(mat(S, 56), "GOLD"), ...cua(mat(S, 56), "LIP")].filter((q) => q[1] <= 3);
    expect(new Set(na.map((q) => q[0])).size).toBeGreaterThanOrEqual(S.headR * 1.6);
    expect(ben(cua(mat(S, 56), "EYE")).every((n) => n > 0)).toBe(true);
    expect(cua(mat(S, 56), "GOLD").every((q) => q[1] <= 3)).toBe(true);
    // 57: chỉ MỘT mắt mở, bên kia là vòng mi; sao vàng ở bên nháy; nhìn ngang / chéo thấy đúng bên nháy
    expect(ben(cua(mat(S, 57), "EYE"))[0]).toBe(0);
    expect(ben(cua(mat(S, 57), "EYE"))[1]).toBeGreaterThan(0);
    expect(ben(cua(mat(S, 57), "GOLD"))[0]).toBeGreaterThan(0);
    expect(ben(cua(mat(S, 57), "GOLD"))[1]).toBe(0);
    expect(cua(mat(S, 57, "right"), "EYE")).toEqual([]);
    expect(cua(mat(S, 57, "down_right"), "GOLD").length).toBeGreaterThan(0);
    // 58: mày trắng cả hai bên, mũi đỏ, hơi thở trắng chỉ một bên miệng
    const trang = cua(mat(S, 58), "WHITE");
    expect(Math.min(...ben(trang.filter((q) => q[1] < 0)))).toBeGreaterThanOrEqual(3);
    expect(ben(trang.filter((q) => q[1] > 2))[0]).toBe(0);
    expect(ben(trang.filter((q) => q[1] > 2))[1]).toBeGreaterThan(0);
  });
});

describe("phụ kiện 39-42", () => {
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
              const moi = MA_PHU_KIEN_10.map((m: string) => ve(S, m, g, d, a, f)) as Diem[][];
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
              ].map((m) => ve(S, m, g, d, a, f)); // prettier-ignore
              const het = [...cu, ...moi].map((p) => JSON.stringify(p));
              expect(new Set(het).size).toBe(f ? 4 : 36);
              moi.forEach((p, i) => {
                const nhan = `${MA_PHU_KIEN_10[i]} ${g} ${d} ${a} ${f}`;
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

  it.each(CO)("%s: nét riêng: đài sen / đuôi công / gấu trúc / sứa", (_i, S) => {
    for (const g of GENDERS) {
      const J = skeleton(S, g, "down", "idle", 0) as any;
      const gx = J.shC.x;
      const ben = (p: Diem[], r = 0) => [p.filter((q) => q[0] + 0.5 < gx - r).length, p.filter((q) => q[0] + 0.5 > gx + r).length]; // prettier-ignore
      for (const m of MA_PHU_KIEN_10)
        expect(
          new Set([0, 1, 2, 3, 4, 5].map((f) => JSON.stringify(ve(S, m, g, "down", "walk", f)))).size, // prettier-ignore
          `${m}: động theo nhịp`,
        ).toBeGreaterThan(1);
      // 39: đài sen ở mọi hướng: sát đất, thấp dưới gối, chìa hai bên, cánh chót màu phụ
      for (const d of DRAWN_DIRS) {
        const q = ve(S, "39", g, d);
        expect(day(q), d).toBeGreaterThan(S.ground - 4);
        expect(Math.min(...q.map((p) => p[1])), d).toBeGreaterThan(J.hipC.y + 3);
        expect(new Set(q.map((p) => p[0])).size, d).toBeGreaterThan(S.W * 0.55);
        expect(Math.min(cua(q, "MAIN").length, cua(q, "SUB").length), d).toBeGreaterThan(15);
      }
      // 40: nhìn sau xoè cả hai bên, ít nhất sáu mắt công tách rời
      const cong = ve(S, "40", g, "up");
      expect(Math.min(...ben(cong, J.G.shHW + 2))).toBeGreaterThanOrEqual(30);
      expect(cum(cua(cong, "SUB"))).toBeGreaterThanOrEqual(6);
      expect(Math.min(...cong.map((q) => q[1]))).toBeLessThan(J.headAnchor.y);
      // 41: gấu sát đất, trắng đen; trúc màu phụ thấy ở trước và ngang
      for (const d of DRAWN_DIRS) {
        const q = ve(S, "41", g, d);
        expect(day(q), d).toBeGreaterThan(S.ground - 4);
        expect(Math.min(cua(q, "MAIN").length, cua(q, "GRIP").length), d).toBeGreaterThanOrEqual(10); // prettier-ignore
        expect(cua(q, "SUB").length > 0, d).toBe(d !== "up");
      }
      // 42: sứa lơ lửng trên hông một bên, tua nằm dưới chụp
      const sua = ve(S, "42", g, "down");
      expect(Math.min(...ben(sua))).toBe(0);
      expect(day(sua)).toBeLessThan(J.hipC.y);
      expect(day(cua(sua, "SUB"))).toBeGreaterThan(day(cua(sua, "WHITE")) + 4);
    }
  });
});

describe("ngoại hình vũ khí 44-47", () => {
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
      ];
      expect(new Set(het.map((m) => JSON.stringify(o(S, m)))).size).toBe(het.length);
      for (const m of MA_KIEM_LO_10) {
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

  it.each(CO)("%s: nét riêng: kẹo hồ lô / quạt lá / bảo tháp / cuốc", (_i, S) => {
    const luoi = (m: string) => o(S, m).filter((q) => q[0] > 3);
    const cot = (p: Diem[]) => {
      const c = new Map<number, number>();
      for (const [x] of p) c.set(x, (c.get(x) ?? 0) + 1);
      return [...c.entries()].sort((a, b) => a[0] - b[0]).map((q) => q[1]);
    };
    // 44: ba quả: bề rộng phồng rồi thắt ba lần, mỗi quả một đốm đường
    expect(cum(cua(luoi("44"), "WHITE"))).toBe(3);
    const phong = cot(luoi("44"));
    expect(phong.filter((n, i) => n < Math.max(...phong) && i && phong[i - 1]! >= n && (phong[i + 1] ?? 0) > n).length).toBeGreaterThanOrEqual(2); // prettier-ignore
    // 45: lá rộng hơn mọi lưỡi kiếm thường, gân vàng chạy dọc giữa
    expect(Math.max(...cot(luoi("45")))).toBeGreaterThanOrEqual(9);
    const gan = cua(luoi("45"), "GOLD");
    expect(new Set(gan.map((q) => q[0])).size).toBeGreaterThanOrEqual(6);
    expect(gan.every((q) => Math.abs(q[1] + 0.5) < 2)).toBe(true);
    // 46: hai mái vàng nhô rộng hơn thân đỏ, tầng ngoài hẹp hơn tầng trong
    const [mai, than] = ["GOLD", "MAIN"].map((r) => cua(luoi("46"), r)) as [Diem[], Diem[]];
    const rong = (p: Diem[]) => Math.max(...p.map((q) => q[1])) - Math.min(...p.map((q) => q[1]));
    expect(rong(mai)).toBeGreaterThan(rong(than) + 1);
    expect(cum(than)).toBeGreaterThanOrEqual(2);
    const giua = than.reduce((a, q) => a + q[0], 0) / than.length;
    expect(rong(than.filter((q) => q[0] > giua + 1))).toBeLessThan(rong(than.filter((q) => q[0] < giua))); // prettier-ignore
    // 47: lưỡi thép chỉ ở MỘT bên cán và nằm gần mũi
    const thep = cua(luoi("47"), "WHITE");
    expect(thep.length).toBeGreaterThanOrEqual(8);
    expect(thep.every((q) => q[1] > 0) || thep.every((q) => q[1] < 0)).toBe(true);
    expect(Math.min(...thep.map((q) => q[0]))).toBeGreaterThan(S.blade * 0.6);
  });
});

it("tờ lớp và thẻ đã commit đúng bằng đầu ra của mã; gói game có đúng các tờ 40x52 của món được giữ", () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "lo-10-"));
  try {
    writeLo10(path.join(dir, "lop"));
    for (const S of SZ) {
      const [a, b] = [path.join(dir, "lop", S.id), repo(`docs/art/ngoai-hinh/lo-10/${S.id}`)];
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
    writeLo10TuLam(dir);
    const doc = (d: string) => JSON.parse(fs.readFileSync(path.join(d, "manifest.json"), "utf-8"));
    const [moi, cu] = [doc(dir), doc(repo("docs/art/tu-lam"))];
    const the = theLo10() as any[];
    expect(the.map((t) => t.ma)).toEqual([
      ...MA_TOC_LO_10.map((m: number) => `TOC-${m}`),
      ...MA_MAT_LO_10.map((m: number) => `MAT-${m}`),
      ...MA_PHU_KIEN_10.map((m) => `PK-${m}`),
      ...MA_KIEM_LO_10.map((m: string) => `VK-${m.padStart(2, "0")}`),
    ]);
    for (const t of the) {
      expect(cu.ma[t.ma]).toEqual(moi.ma[t.ma]);
      expect(t.chu_thich.length, t.ma).toBeLessThanOrEqual(200);
      expect(t.chu_thich).not.toContain("undefined");
      expect(
        fs
          .readFileSync(repo(`docs/art/tu-lam/${t.ma}/T.png`))
          .equals(fs.readFileSync(path.join(dir, t.ma, "T.png"))),
        `${t.ma} lệch: chạy node client/scripts/avatar/the-lo-10.mjs`,
      ).toBe(true);
    }
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
}, 60000);
