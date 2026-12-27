// Lô ngoại hình bốn (QUYET_DINH_M3 mục 100.3, #2830): kiểu tóc 27-32, mặt 25-30, phụ kiện 15-18, ngoại hình vũ khí 14-19.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { COSMETICS } from "../../../shared/src/cosmetics";
import { composeFrame, LOOKS } from "./compose.mjs";
import { MA_MAT_MOI, MA_TOC_MOI } from "./dau-moi.mjs";
import { MA_MAT_MOI_2, MA_TOC_MOI_2 } from "./dau-moi-2.mjs";
import { DRAWN_DIRS, GENDERS, SHEET_ANIMS, writeLo4 } from "./gen-avatar.mjs";
import { kiemTile, MA_KIEM } from "./kiem.mjs";
import { headTileSize, MARKER, RAMP, weaponTile } from "./layers.mjs";
import { MA_KIEM_LO_3, MA_MAT_LO_3, MA_TOC_LO_3 } from "./lo-3.mjs";
import * as LO4 from "./lo-4.mjs";
import { MA_MAT, matTile } from "./mat.mjs";
import { MA_PHU_KIEN_2, phuKienLayer2 } from "./phu-kien-2.mjs";
import { MA_PHU_KIEN_3 } from "./phu-kien-3.mjs";
import { SIZES, skeleton } from "./rig.mjs";
import { MA_SHOP } from "./shop.mjs";
import { theLo4, writeLo4TuLam } from "./the-lo-4.mjs";
import { MA_TOC, tocSau, tocTruoc } from "./toc.mjs";

const { KIEM_LO_4, KIEM_LO_4_MAU, MA_KIEM_LO_4, MA_MAT_LO_4, MA_PHU_KIEN_4, MA_TOC_LO_4, PHU_KIEN_4, PHU_KIEN_4_MAU, TOC_LO_4 } = LO4 as any; // prettier-ignore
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
const TOC_HET = [...MA_TOC, ...MA_TOC_MOI, ...MA_TOC_MOI_2, ...MA_TOC_LO_3, ...MA_TOC_LO_4];
const MAT_HET = [...MA_MAT, ...MA_MAT_MOI, ...MA_MAT_MOI_2, ...MA_MAT_LO_3, ...MA_MAT_LO_4];
const day = (p: Diem[]) => Math.max(...p.map((q) => q[1]));

it("mã nối tiếp các lô trước, chưa có trong `COSMETICS`, mỗi giới ba kiểu tóc, mỗi vũ khí / phụ kiện một cặp màu", () => {
  expect(MA_TOC_LO_4).toEqual([27, 28, 29, 30, 31, 32]);
  expect(MA_KIEM_LO_4).toEqual(["14", "15", "16", "17", "18", "19"]);
  expect(Object.keys(KIEM_LO_4_MAU)).toEqual(MA_KIEM_LO_4);
  expect(MA_MAT_LO_4).toEqual([25, 26, 27, 28, 29, 30]);
  expect(MA_PHU_KIEN_4).toEqual(["15", "16", "17", "18"]);
  expect(Object.keys(PHU_KIEN_4_MAU)).toEqual(MA_PHU_KIEN_4);
  // Phụ kiện lô 4 (#2999) ĐÃ nối `COSMETICS`; chỉ kiểm tóc / vũ khí / mặt CHƯA nối.
  for (const [o, ds] of [
    ["hair", MA_TOC_LO_4],
    ["weaponSkin", MA_KIEM_LO_4.map(Number)],
    ["face", MA_MAT_LO_4],
  ] as const)
    for (const c of COSMETICS.filter((k) => k.slot === o)) expect(ds).not.toContain(c.code);
  for (const g of ["nam", "nu"])
    expect(Object.values(TOC_LO_4).filter((d: any) => d.cho === g)).toHaveLength(3);
  // Phụ kiện đã nối nên id art phụ kiện TRÙNG `COSMETICS` (đúng ý đồ); chỉ kiểm id art CHƯA nối
  // (vũ khí) không trùng `COSMETICS` và không trùng nhau.
  const cosIds = new Set(COSMETICS.map((c) => c.id));
  const id = [...Object.values(KIEM_LO_4), ...Object.values(PHU_KIEN_4)]
    .map((d: any) => d.id)
    .filter((s: string) => !cosIds.has(s));
  expect(new Set([...id, ...COSMETICS.map((c) => c.id)]).size).toBe(id.length + COSMETICS.length);
});

describe("kiểu tóc 27-32", () => {
  it.each(CO)("%s: khác mọi kiểu khác ở mọi hướng; không cắt ở mép ô; chỉ màu quy ước", (_i, S) => {
    const T = headTileSize(S);
    const ok = new Set(["HAIR", "SUB", "GOLD", "LIP", "WHITE"].flatMap(dai));
    const loi: string[] = [];
    for (const d of DRAWN_DIRS) {
      const hinh = TOC_HET.map((m) =>
        Buffer.from(composeFrame(S, { ...LOOKS.nam, toc: m }, d, "idle", 0).data).toString(
          "base64",
        ),
      );
      expect(new Set(hinh).size, d).toBe(TOC_HET.length);
      for (const m of MA_TOC_LO_4)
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
      for (const t of MA_TOC_LO_4) {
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
    // 27: sống tóc cao nằm gọn giữa đầu, hai bên thấp; sau gáy có dây buộc đuôi tết
    const cao = truoc(S, 27)
      .filter((q) => q[1] < -R * 1.35)
      .map((q) => Math.abs(q[0] + 0.5));
    expect(cao.length).toBeGreaterThan(3);
    expect(Math.max(...cao)).toBeLessThan(R * 0.7);
    expect(cua(sau(S, 27), "SUB").length).toBeGreaterThan(1);
    // 28: hai bím mỗi bên hai khoen đồng, dưới tai; tóc dài
    const kh = cua(truoc(S, 28), "GOLD").filter((q) => q[1] > R * 0.4);
    expect(Math.min(...ben(kh))).toBeGreaterThanOrEqual(6);
    expect(day(sau(S, 28))).toBeGreaterThan(R * 2.2);
    // 29: ngắn, mép ngoài lượn từng lọn: bề ngang lên xuống
    expect(day(sau(S, 29))).toBeLessThan(R * 1.4);
    const ngang = [...Array(R + 4).keys()].map(
      (v) => sau(S, 29).filter((q) => q[1] === v - 4).length,
    );
    expect(ngang.filter((n, i) => i > 1 && n > ngang[i - 1]!).length).toBeGreaterThanOrEqual(1);
    // 30: ba vòng RỖNG trên đỉnh (có lỗ), hoa đỏ ở chân, trâm vàng hai bên; thấy ở cả ba hướng
    for (const [p, tam] of [
      [truoc(S, 30), 0],
      [sau(S, 30), 0],
      [truoc(S, 30, "right"), -Math.round(R * 0.3)],
    ] as [Diem[], number][]) {
      // prettier-ignore
      const o = new Set(p.map((q) => `${q[0]},${q[1]}`));
      let lo = 0;
      for (let y = Math.round(-R * 1.9); y < -R; y++)
        for (let x = tam - R; x < tam + R; x++)
          if (!o.has(`${x},${y}`) && o.has(`${x - 1},${y}`) && [1, 2, 3].some((i) => o.has(`${x + i},${y}`))) lo++; // prettier-ignore
      expect(lo).toBeGreaterThanOrEqual(2);
      expect(cua(p, "LIP").length).toBeGreaterThanOrEqual(3);
      expect(cua(p, "GOLD").length).toBeGreaterThanOrEqual(5);
    }
    // 31: nơ + tua màu phụ cân hai bên, tua dài quá cằm
    const no = cua(truoc(S, 31), "SUB");
    expect(Math.min(...ben(no))).toBeGreaterThan(12);
    expect(can(no)).toBeLessThanOrEqual(2);
    expect(day(no)).toBeGreaterThan(R * 1.5);
    // 32: bím vắt ngang đỉnh đầu có ba nhuỵ vàng, tóc dài
    const nhuy = cua(truoc(S, 32), "GOLD").map((q) => q[0]);
    expect(nhuy).toHaveLength(3);
    expect(Math.max(...nhuy) - Math.min(...nhuy)).toBeGreaterThan(R);
    expect(cua(truoc(S, 32), "WHITE").length).toBeGreaterThanOrEqual(9);
    expect(day(sau(S, 32))).toBeGreaterThan(R * 2.2);
  });
});

describe("khuôn mặt 25-30", () => {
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
        for (const m of MA_MAT_LO_4) {
          expect(cua(mat(S, m, d), "EYE").length + cua(mat(S, m, d), "GOLD").length, `${m} ${d}`).toBeGreaterThan(0); // prettier-ignore
          expect(cua(mat(S, m, d, 1), "EYE"), `${m} ${d}`).toEqual([]);
          for (const q of [...mat(S, m, d), ...mat(S, m, d, 1)]) expect(ok.has(q[2])).toBe(true);
          expect(
            [...co(m)].filter((k) => !goc.has(k)),
            `mặt ${m} ${d}`,
          ).toEqual([]);
        }
      }
      for (const m of MA_MAT_LO_4) expect(mat(S, m, "up")).toEqual([]);
    },
  );

  it.each(CO)("%s: nét riêng: ấn sen / tuồng / kính / khăn đỏ / say rượu / ria mèo", (_i, S) => {
    const my = Math.round(S.headR * 0.62);
    const ben = (p: Diem[]) => [p.filter((q) => q[0] < -1).length, p.filter((q) => q[0] > 0).length]; // prettier-ignore
    const ma = (p: Diem[]) => p.filter((q) => q[1] > 1 && q[1] < my + 1);
    // 25: ấn vàng ở giữa trán, nhũ vàng hai bên dưới mắt
    const v25 = cua(mat(S, 25), "GOLD");
    expect(v25.filter((q) => q[1] < 0 && Math.abs(q[0] + 0.5) < 2.5).length).toBeGreaterThanOrEqual(
      4,
    );
    expect(Math.min(...ben(v25.filter((q) => q[1] > 0)))).toBeGreaterThanOrEqual(2);
    // 26: má trắng và vệt đỏ ở cả hai bên, vệt đỏ giữa trán
    expect(Math.min(...ben(ma(cua(mat(S, 26), "WHITE"))))).toBeGreaterThanOrEqual(4);
    expect(Math.min(...ben(cua(mat(S, 26), "LIP").filter((q) => q[1] < 2)))).toBeGreaterThanOrEqual(
      2,
    );
    // 27: gọng vàng bao đủ trên và dưới mắt ở hai bên, có cầu nối; nhắm mắt vẫn đeo kính
    for (const n of [0, 1]) {
      const g = cua(mat(S, 27, "down", n), "GOLD");
      expect(Math.min(...ben(g))).toBeGreaterThanOrEqual(6);
      expect(g.some((q) => q[0] === 0) && g.some((q) => q[0] === -1)).toBe(true);
      expect(Math.min(...g.map((q) => q[1]))).toBeLessThan(0);
      expect(Math.max(...g.map((q) => q[1]))).toBeGreaterThan(1);
    }
    // 28: khăn đỏ phủ kín dưới mắt, không lên tới mắt
    const khan = cua(mat(S, 28), "LIP");
    expect(khan.length).toBeGreaterThan(S.headR * 2.5);
    expect(Math.min(...khan.map((q) => q[1]))).toBeGreaterThan(1);
    // 29: má đỏ hai bên và chóp mũi đỏ
    const do29 = cua(mat(S, 29), "LIP").filter((q) => q[1] > 0 && q[1] < my);
    expect(do29.some((q) => Math.abs(q[0] + 0.5) < 1)).toBe(true);
    expect(Math.min(...ben(do29))).toBeGreaterThanOrEqual(2);
    // 30: hai hàng ria mỗi bên, cách nhau một hàng
    const ria = cua(mat(S, 30), "HAIR").filter((q) => q[1] > 0);
    expect(new Set(ria.map((q) => q[1])).size).toBe(2);
    expect(Math.min(...ben(ria))).toBeGreaterThanOrEqual(3);
  });
});

describe("phụ kiện 15-18", () => {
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
              const het = [...MA_PHU_KIEN_2, ...MA_PHU_KIEN_3, ...MA_PHU_KIEN_4].map((m) =>
                ve(S, m, g, d, a, f),
              );
              expect(new Set(het.map((p) => JSON.stringify(p))).size).toBe(12);
              het.slice(8).forEach((p, i) => {
                const nhan = `${MA_PHU_KIEN_4[i]} ${g} ${d} ${a} ${f}`;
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
    "%s: nét riêng: dù một bên / bướm quanh người / chuôi + hộp + đai / chim trên vai",
    (_i, S) => {
      for (const g of GENDERS) {
        const J = skeleton(S, g, "down", "idle", 0) as any;
        const gx = J.shC.x;
        const ben = (p: Diem[]) => [p.filter((q) => q[0] < gx - 1).length, p.filter((q) => q[0] > gx).length]; // prettier-ignore
        // 15: tán dù chìa MỘT bên sau đầu, có nan trắng và vòng hoa văn; nhìn sau thì đổi bên
        const du = (d: string) => ben(ve(S, "15", g, d));
        expect(du("down")[1]).toBeGreaterThan(du("down")[0]! * 3 + 60);
        expect(du("up")[0]).toBeGreaterThan(du("up")[1]! * 3 + 60);
        for (const r of ["WHITE", "SUB"]) expect(cua(ve(S, "15", g, "down"), r).length, r).toBeGreaterThan(10); // prettier-ignore
        // 16: ba con rời nhau, hai bên người, hai màu; cánh đổi hình theo nhịp tóc
        for (const d of DRAWN_DIRS) {
          const b = ve(S, "16", g, d);
          // gộp điểm gần nhau (< 4 px) thành từng con; một điểm nối được nhiều cụm thì nhập các cụm đó
          let nhom: Diem[][] = [];
          for (const q of b) {
            const gan = (m: Diem[]) => m.some((p) => Math.hypot(p[0] - q[0], p[1] - q[1]) < 4);
            nhom = [...nhom.filter((m) => !gan(m)), [q, ...nhom.filter(gan).flat()]];
          }
          expect(nhom.length, d).toBe(3);
          expect(Math.min(...ben(b)), d).toBeGreaterThan(5);
          expect(Math.min(cua(b, "MAIN").length, cua(b, "SUB").length), d).toBeGreaterThan(4);
        }
        const phach = (f: number) =>
          JSON.stringify(ve(S, "16", g, "right", "walk", f).map((q) => q[2]));
        expect(new Set([0, 1, 2, 3, 4, 5].map(phach)).size).toBeGreaterThan(1);
        // 17: nhìn thẳng: chuôi vàng nhô trên vai, đai vắt ngực; nhìn sau: thấy thân hộp
        const h = ve(S, "17", g, "down");
        expect(cua(h, "GOLD").filter((q) => q[1] < J.shC.y).length).toBeGreaterThanOrEqual(4);
        expect(cua(h, "GRIP").filter((q) => q[1] > J.shC.y && q[1] < J.hipC.y).length).toBeGreaterThan(4); // prettier-ignore
        expect(cua(ve(S, "17", g, "up"), "MAIN").length).toBeGreaterThan(40);
        // 18: chim ở một bên vai, trên khuỷu tay, có ức trắng và mỏ vàng
        const c = ve(S, "18", g, "down");
        expect(ben(c)[0]).toBe(0);
        expect(Math.max(...c.map((q) => q[1]))).toBeLessThan(J.hipC.y);
        expect(cua(c, "WHITE").length).toBeGreaterThanOrEqual(3);
      }
    },
  );
});

describe("ngoại hình vũ khí 14-19", () => {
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
      const het = [...MA_KIEM, ...MA_SHOP.weaponSkin!, ...MA_KIEM_LO_3, ...MA_KIEM_LO_4];
      expect(new Set(het.map((m) => JSON.stringify(o(S, m)))).size).toBe(het.length);
      for (const m of MA_KIEM_LO_4) {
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
    "%s: nét riêng: ngòi bút / vòng rỗng / ô phình giữa / rắn uốn / đầu chuỳ gai / lưỡi liềm một bên",
    (_i, S) => {
      const luoi = (m: string) => o(S, m).filter((q) => q[0] > 3);
      const cao = (p: Diem[]) =>
        Math.max(...p.map((q) => q[1])) - Math.min(...p.map((q) => q[1])) + 1;
      const cot = (m: string) => {
        const c = new Map<number, number[]>();
        for (const [x, y] of luoi(m)) c.set(x, [...(c.get(x) ?? []), y]);
        return [...c.entries()].sort((a, b) => a[0] - b[0]).map(([, y]) => y);
      };
      const co = (m: string) => new Set(o(S, m).map((q) => `${q[0]},${q[1]}`));
      // 14: ngòi mực ở mũi, lông trắng ngay sau, cán màu chính
      const x = (p: Diem[]) => p.reduce((a, q) => a + q[0], 0) / p.length;
      const muc = o(S, "14").filter((q) => q[2] === dai("SUB")[3] && q[0] > S.blade * 0.7);
      expect(muc.length).toBeGreaterThan(5);
      expect(x(muc)).toBeGreaterThan(x(cua(luoi("14"), "WHITE")));
      expect(x(cua(luoi("14"), "WHITE"))).toBeGreaterThan(x(cua(luoi("14"), "MAIN")));
      // 15: vòng cân hai bên trục, lòng rỗng hai bên tay nắm
      expect(cao(luoi("15"))).toBeGreaterThan(S.blade * 0.8);
      const giua15 = Math.round(3.2 + (S.blade + 0.9) / 2);
      const hang = [...Array(13).keys()].map((i) => i - 6).filter((y) => !co("15").has(`${giua15},${y}`)); // prettier-ignore
      expect(hang.some((y) => y > 0 && y < 5) && hang.some((y) => y < 0 && y > -6)).toBe(true);
      // 16: phình ở nửa gần chuôi rồi thon dần tới mũi
      const d16 = cot("16").map((y) => y.length);
      const to = d16.indexOf(Math.max(...d16));
      expect(to).toBeLessThan(d16.length * 0.6);
      expect(d16.at(-1)).toBeLessThan(Math.max(...d16) - 2);
      // 17: tâm thân lệch qua lại hai bên trục, có mắt vàng
      const tam = cot("17").map((y) => (Math.min(...y) + Math.max(...y) + 1) / 2);
      expect(Math.max(...tam)).toBeGreaterThan(0.9);
      expect(Math.min(...tam)).toBeLessThan(-0.9);
      expect(cua(luoi("17"), "GOLD").length).toBeGreaterThanOrEqual(1);
      // 18: đầu to ở phía mũi, gai trắng quanh đầu
      const d18 = cot("18").map((y) => y.length);
      expect(d18.indexOf(Math.max(...d18))).toBeGreaterThan(d18.length * 0.4);
      expect(cua(luoi("18"), "WHITE").length).toBeGreaterThanOrEqual(3);
      // 19: lưỡi chìa hẳn về một bên trục
      const y19 = luoi("19").map((q) => q[1]);
      expect(Math.max(...y19)).toBeGreaterThan(5);
      expect(Math.min(...y19)).toBeGreaterThan(-5);
    },
  );
});

it("tờ lớp và thẻ đã commit đúng bằng đầu ra của mã; gói game chưa có tệp nào của lô", () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "lo-4-"));
  try {
    writeLo4(path.join(dir, "lop"));
    for (const S of SZ) {
      const [a, b] = [path.join(dir, "lop", S.id), repo(`docs/art/ngoai-hinh/lo-4/${S.id}`)];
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
    writeLo4TuLam(dir);
    const doc = (d: string) => JSON.parse(fs.readFileSync(path.join(d, "manifest.json"), "utf-8"));
    const [moi, cu] = [doc(dir), doc(repo("docs/art/tu-lam"))];
    const the = theLo4() as any[];
    expect(the.map((t) => t.ma)).toEqual([
      ...MA_TOC_LO_4.map((m: number) => `TOC-${m}`),
      ...MA_MAT_LO_4.map((m: number) => `MAT-${m}`),
      ...MA_PHU_KIEN_4.map((m) => `PK-${m}`),
      ...MA_KIEM_LO_4.map((m: string) => `VK-${m.padStart(2, "0")}`),
    ]);
    for (const t of the) {
      expect(cu.ma[t.ma]).toEqual(moi.ma[t.ma]);
      expect(t.chu_thich.length, t.ma).toBeLessThanOrEqual(200);
      expect(t.chu_thich).not.toContain("undefined");
      expect(
        fs
          .readFileSync(repo(`docs/art/tu-lam/${t.ma}/T.png`))
          .equals(fs.readFileSync(path.join(dir, t.ma, "T.png"))),
        `${t.ma} lệch: chạy node client/scripts/avatar/the-lo-4.mjs`,
      ).toBe(true);
    }
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
}, 60000);
