// Lô ngoại hình mười một (QUYET_DINH_M3 mục 100.4, #2830): kiểu tóc 61-64, mặt 59-62, phụ kiện 43-46, ngoại hình vũ khí 48-51.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { COSMETICS } from "../../../shared/src/cosmetics";
import { composeFrame, LOOKS } from "./compose.mjs";
import { MA_MAT_MOI, MA_TOC_MOI } from "./dau-moi.mjs";
import { MA_MAT_MOI_2, MA_TOC_MOI_2 } from "./dau-moi-2.mjs";
import { DRAWN_DIRS, GENDERS, SHEET_ANIMS, writeLo11 } from "./gen-avatar.mjs";
import { kiemTile, MA_KIEM } from "./kiem.mjs";
import { headTileSize, MARKER, RAMP, weaponTile } from "./layers.mjs";
import { MA_KIEM_LO_3, MA_MAT_LO_3, MA_TOC_LO_3 } from "./lo-3.mjs";
import { MA_KIEM_LO_4, MA_MAT_LO_4, MA_PHU_KIEN_4, MA_TOC_LO_4 } from "./lo-4.mjs";
import { MA_KIEM_LO_5, MA_MAT_LO_5, MA_PHU_KIEN_5, MA_TOC_LO_5 } from "./lo-5.mjs";
import { MA_KIEM_LO_6, MA_MAT_LO_6, MA_PHU_KIEN_6, MA_TOC_LO_6 } from "./lo-6.mjs";
import { MA_KIEM_LO_7, MA_MAT_LO_7, MA_PHU_KIEN_7, MA_TOC_LO_7 } from "./lo-7.mjs";
import { MA_KIEM_LO_8, MA_MAT_LO_8, MA_PHU_KIEN_8, MA_TOC_LO_8 } from "./lo-8.mjs";
import { MA_KIEM_LO_10, MA_MAT_LO_10, MA_PHU_KIEN_10, MA_TOC_LO_10 } from "./lo-10.mjs";
import * as LO11 from "./lo-11.mjs";
import { MA_KIEM_LO_9, MA_MAT_LO_9, MA_PHU_KIEN_9, MA_TOC_LO_9 } from "./lo-9.mjs";
import { MA_MAT, matTile } from "./mat.mjs";
import { duocGiu } from "./mon-giu.mjs";
import { MA_PHU_KIEN_2, phuKienLayer2 } from "./phu-kien-2.mjs";
import { MA_PHU_KIEN_3 } from "./phu-kien-3.mjs";
import { SIZES, skeleton } from "./rig.mjs";
import { MA_SHOP } from "./shop.mjs";
import { theLo11, writeLo11TuLam } from "./the-lo-11.mjs";
import { MA_TOC, tocSau, tocTruoc } from "./toc.mjs";

const { KIEM_LO_11, KIEM_LO_11_MAU, MA_KIEM_LO_11, MA_MAT_LO_11, MA_PHU_KIEN_11, MA_TOC_LO_11, PHU_KIEN_11, PHU_KIEN_11_MAU, TOC_LO_11 } = LO11 as any; // prettier-ignore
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
  expect(MA_TOC_LO_11).toEqual([61, 62, 63, 64]);
  expect(MA_KIEM_LO_11).toEqual(["48", "49", "50", "51"]);
  expect(Object.keys(KIEM_LO_11_MAU)).toEqual(MA_KIEM_LO_11);
  expect(MA_MAT_LO_11).toEqual([59, 60, 61, 62]);
  expect(MA_PHU_KIEN_11).toEqual(["43", "44", "45", "46"]);
  expect(Object.keys(PHU_KIEN_11_MAU)).toEqual(MA_PHU_KIEN_11);
  for (const [o, ds] of [
    ["hair", MA_TOC_LO_11],
    ["weaponSkin", MA_KIEM_LO_11.map(Number)],
    ["face", MA_MAT_LO_11],
    ["accessory", MA_PHU_KIEN_11.map(Number)],
  ] as const)
    for (const c of COSMETICS.filter((k) => k.slot === o)) expect(ds).not.toContain(c.code);
  for (const g of ["nam", "nu"])
    expect(Object.values(TOC_LO_11).filter((d: any) => d.cho === g)).toHaveLength(2);
  const id = [...Object.values(KIEM_LO_11), ...Object.values(PHU_KIEN_11)].map((d: any) => d.id);
  expect(new Set([...id, ...COSMETICS.map((c) => c.id)]).size).toBe(id.length + COSMETICS.length);
});

describe("kiểu tóc 61-64", () => {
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
      for (const m of MA_TOC_LO_11)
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
      for (const t of MA_TOC_LO_11) {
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
    // 61: hai lông trĩ cân hai bên, vút quá đỉnh đầu rồi rủ xuống ngang mắt, chìa ra ngoài đầu, chót vàng ở dưới cùng
    for (const d of ["down", "up"]) {
      const p = sau(S, 61, d);
      const long = cua(p, "SUB").filter((q) => Math.abs(q[0] + 0.5) > R * 0.6);
      expect(Math.min(...ben(long))).toBeGreaterThanOrEqual(10);
      expect(tren(long)).toBeLessThan(-R * 1.4);
      expect(rong(long)).toBeGreaterThan(R * 2.6);
      expect(day(cua(p, "GOLD"))).toBeGreaterThan(day(long));
    }
    // 62: hai bầu: chỗ thắt dây hẹp hơn cả bầu trên lẫn bầu dưới, cuống vàng trên cùng
    for (const p of [truoc(S, 62), sau(S, 62)]) {
      const thung = p.filter((q) => q[1] < -R * 0.8);
      const eo = Math.min(...cua(thung, "SUB").map((q) => q[1]));
      const be = (y: number) => rong(thung.filter((q) => q[1] === y));
      expect(be(eo + 3)).toBeGreaterThan(be(eo - 2));
      expect(be(eo - 2)).toBeGreaterThanOrEqual(R * 0.7);
      expect(tren(cua(p, "GOLD"))).toBeLessThanOrEqual(tren(cua(p, "HAIR")));
    }
    // 63: hai tai tách rời ở trên, chụm dần về chóp; lòng tai màu dây chỉ thấy từ phía trước; mỗi tai một chuông
    for (const [p, thay] of [
      [truoc(S, 63), true],
      [sau(S, 63), false],
    ] as const) {
      const tai = p.filter((q) => q[1] < -R * 1.25);
      expect(cum(tai)).toBe(2);
      expect(ben(tai)[0]).toBeGreaterThanOrEqual(4);
      expect(rong(tai.filter((q) => q[1] === tren(tai) && q[0] > 0))).toBeLessThan(R * 0.6);
      expect(cua(p, "SUB").length > 0).toBe(thay);
      expect(cum(cua(p, "GOLD"))).toBe(2);
    }
    // 64: quạt xoè rộng gần bằng đầu trên đỉnh, cân hai bên, có nan vàng xen nền màu dây; nhìn ngang thì hẹp lại
    const quat = (d: string) => sau(S, 64, d).filter((q) => q[1] < -R);
    for (const d of ["down", "up"]) {
      expect(rong(quat(d)), d).toBeGreaterThanOrEqual(R * 1.6);
      expect(cua(quat(d), "SUB").length, d).toBeGreaterThanOrEqual(R * 2);
      expect(cua(quat(d), "GOLD").length, d).toBeGreaterThanOrEqual(R);
    }
    expect(rong(quat("right"))).toBeLessThan(rong(quat("down")));
  });
});

describe("khuôn mặt 59-62", () => {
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
        for (const m of MA_MAT_LO_11) {
          expect(cua(mat(S, m, d), "EYE").length + cua(mat(S, m, d), "GOLD").length, `${m} ${d}`).toBeGreaterThan(0); // prettier-ignore
          expect(cua(mat(S, m, d, 1), "EYE"), `${m} ${d}`).toEqual([]);
          for (const q of [...mat(S, m, d), ...mat(S, m, d, 1)]) expect(ok.has(q[2])).toBe(true);
          expect(
            [...co(m)].filter((k) => !goc.has(k)),
            `mặt ${m} ${d}`,
          ).toEqual([]);
        }
      }
      for (const m of MA_MAT_LO_11) expect(mat(S, m, "up")).toEqual([]);
    },
  );

  it.each(CO)("%s: nét riêng: vằn hổ / mắt sao / phồng má / băng mũi", (_i, S) => {
    const ben = (p: Diem[]) => [p.filter((q) => q[0] < 0).length, p.filter((q) => q[0] >= 0).length]; // prettier-ignore
    // 59: vằn sẫm cân hai bên má (dưới mắt), ngay trên là hàng phấn vàng (cỡ lớn có thêm hàng dưới); mũi hồng nằm giữa
    const van = cua(mat(S, 59), "HAIR").filter((q) => q[1] >= (S.headR >= 7 ? 3 : 2));
    expect(ben(van)[0]).toBe(ben(van)[1]);
    expect(van.length).toBeGreaterThanOrEqual(4);
    const phan = cua(mat(S, 59), "GOLD").filter((q) => q[1] > 0);
    expect(ben(phan)[0]).toBe(ben(phan)[1]);
    for (const c of [-1, 1]) expect(van.some((q) => phan.some((v) => Math.sign(v[0] + 0.5) === c && v[0] === q[0] && v[1] === q[1] - 1)), `phấn bên ${c}`).toBe(true); // prettier-ignore
    expect(cua(mat(S, 59), "LIP").filter((q) => q[1] === 2)).toHaveLength(2);
    // 60: sao vàng trong CẢ hai mắt khi mở; nhắm mắt chỉ còn sao dưới đuôi mắt một bên
    expect(Math.min(...ben(cua(mat(S, 60), "GOLD")))).toBeGreaterThanOrEqual(2);
    expect(ben(cua(mat(S, 60, "down", 1), "GOLD"))[0]).toBe(0);
    // 61: má đỏ dày hai bên, dấu giận trên trán chỉ một bên
    const do_ = cua(mat(S, 61), "LIP");
    expect(Math.min(...ben(do_.filter((q) => q[1] > 0)))).toBeGreaterThanOrEqual(5);
    expect(ben(do_.filter((q) => q[1] < 0))[0]).toBe(0);
    expect(ben(do_.filter((q) => q[1] < 0))[1]).toBeGreaterThanOrEqual(2);
    // 62: băng một hàng nằm ngang qua sống mũi, cân hai bên, xước chỉ một bên má
    const bang = [...cua(mat(S, 62), "GOLD"), ...cua(mat(S, 62), "WHITE")].filter((q) => q[1] === (S.headR >= 7 ? 3 : 2)); // prettier-ignore
    expect(ben(bang)).toEqual([2, 2]);
    const xuoc = cua(mat(S, 62), "SKIN");
    expect(Math.min(...ben(xuoc))).toBe(0);
    expect(xuoc.length).toBeGreaterThanOrEqual(2);
  });
});

describe("phụ kiện 43-46", () => {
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
              const moi = MA_PHU_KIEN_11.map((m: string) => ve(S, m, g, d, a, f)) as Diem[][];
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
              ].map((m) => ve(S, m, g, d, a, f)); // prettier-ignore
              const het = [...cu, ...moi].map((p) => JSON.stringify(p));
              expect(new Set(het).size).toBe(f ? 4 : 40);
              moi.forEach((p, i) => {
                const nhan = `${MA_PHU_KIEN_11[i]} ${g} ${d} ${a} ${f}`;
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

  it.each(CO)("%s: nét riêng: trống sấm / cá chép / cuộn thư / thiên thủ", (_i, S) => {
    for (const g of GENDERS) {
      const J = skeleton(S, g, "down", "idle", 0) as any;
      const gx = J.shC.x;
      const ben = (p: Diem[], r = 0) => [p.filter((q) => q[0] + 0.5 < gx - r).length, p.filter((q) => q[0] + 0.5 > gx + r).length]; // prettier-ignore
      for (const m of MA_PHU_KIEN_11)
        expect(
          new Set([0, 1, 2, 3, 4, 5].map((f) => JSON.stringify(ve(S, m, g, "down", "walk", f)))).size, // prettier-ignore
          `${m}: động theo nhịp`,
        ).toBeGreaterThan(1);
      for (const d of ["down", "up"]) {
        // 43: sáu mặt trống trắng tách rời, ba mỗi bên
        const trong = cua(ve(S, "43", g, d), "WHITE");
        expect(cum(trong), d).toBe(6);
        expect(Math.min(...ben(trong)), d).toBeGreaterThanOrEqual(12);
        // 45: hai trục cuốn chìa hai bên, bốn núm vàng, giấy ở giữa có nét mực (thấy rõ từ sau)
        const thu = ve(S, "45", g, d);
        expect(cum(cua(thu, "GOLD")), d).toBe(4);
        expect(Math.min(...ben(cua(thu, "SUB"), J.G.shHW + 4)), d).toBeGreaterThanOrEqual(20);
        if (d === "up") expect(cua(thu, "GRIP").length).toBeGreaterThanOrEqual(15);
        // 46: sáu vòng tay màu phụ, tay xoè hai bên quá vai
        const tay = ve(S, "46", g, d);
        expect(cum(cua(tay, "SUB")), d).toBeGreaterThanOrEqual(5);
        expect(Math.min(...ben(tay, J.G.shHW + 5)), d).toBeGreaterThanOrEqual(20);
      }
      // 44: hai cá cam mỗi con một bên, con phải bơi cao hơn; dải nước màu phụ, ở mọi hướng
      for (const d of DRAWN_DIRS) {
        const q = ve(S, "44", g, d);
        expect(cua(q, "SUB").length, d).toBeGreaterThanOrEqual(12);
        const ca = cua(q, "MAIN");
        expect(Math.min(...ben(ca)), d).toBeGreaterThanOrEqual(12);
        const cao = (t: boolean) => Math.min(...ca.filter((p) => p[0] + 0.5 < gx === t).map((p) => p[1])); // prettier-ignore
        expect(cao(false), d).toBeLessThan(cao(true) - 4);
      }
    }
  });
});

describe("ngoại hình vũ khí 48-51", () => {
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
      ];
      expect(new Set(het.map((m) => JSON.stringify(o(S, m)))).size).toBe(het.length);
      for (const m of MA_KIEM_LO_11) {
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

  it.each(CO)("%s: nét riêng: chổi / chong chóng / mái chèo / chìa khoá", (_i, S) => {
    const luoi = (m: string) => o(S, m).filter((q) => q[0] > 3);
    const cot = (p: Diem[]) => {
      const c = new Map<number, number>();
      for (const [x] of p) c.set(x, (c.get(x) ?? 0) + 1);
      return [...c.entries()].sort((a, b) => a[0] - b[0]).map((q) => q[1]);
    };
    const rong = (p: Diem[]) => Math.max(...p.map((q) => q[1])) - Math.min(...p.map((q) => q[1])) + 1; // prettier-ignore
    // 48: chùm nan vàng ở ngoài đai đỏ, xoè rộng dần, rộng hơn hẳn cán
    const nan = cua(luoi("48"), "GOLD");
    expect(Math.min(...nan.map((q) => q[0]))).toBeGreaterThan(Math.min(...cua(luoi("48"), "SUB").map((q) => q[0]))); // prettier-ignore
    expect(rong(nan)).toBeGreaterThan(rong(cua(luoi("48"), "MAIN")) + 4);
    // 49: bốn cánh xen hai màu: mỗi màu hai cánh đối nhau, trục vàng ở giữa
    for (const m of ["MAIN", "SUB"]) expect(cum(cua(luoi("49"), m)), m).toBe(2);
    expect(rong(luoi("49"))).toBeGreaterThanOrEqual(9);
    // 50: bản chèo dài hơn nửa lưỡi, chót màu phụ, vạch trắng ở giữa hai màu
    const [cheo, chot, vach] = ["MAIN", "SUB", "WHITE"].map((r) => cua(luoi("50"), r)) as [Diem[], Diem[], Diem[]]; // prettier-ignore
    const tb = (p: Diem[]) => p.reduce((a, q) => a + q[0], 0) / p.length;
    expect(tb(cheo)).toBeLessThan(tb(vach));
    expect(tb(vach)).toBeLessThan(tb(chot));
    expect(cot(luoi("50")).filter((n) => n >= 5).length).toBeGreaterThan(S.blade * 0.45);
    // cán 48 và 50 kéo ra sau tay
    const sauTay = (m: string) => Math.min(...o(S, m).map((q) => q[0]));
    for (const m of ["48", "50"]) expect(sauTay(m), m).toBeLessThan(sauTay("51") - 2);
    // 51: hai răng tách rời chỉ ở một bên mũi, vòng cầm nạm ngọc ở phía tay
    const than51 = cua(luoi("51"), "MAIN");
    const mut = Math.max(...than51.map((q) => q[0]));
    const rang = than51.filter((q) => q[0] > mut - 7 && q[1] > 2);
    expect(cum(rang)).toBe(2);
    expect(than51.filter((q) => q[0] > mut - 5 && q[1] < -3)).toEqual([]);
    expect(tb(cua(luoi("51"), "SUB"))).toBeLessThan(S.blade * 0.75);
  });
});

it("tờ lớp và thẻ đã commit đúng bằng đầu ra của mã; gói game có đúng các tờ 40x52 của món được giữ", () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "lo-11-"));
  try {
    writeLo11(path.join(dir, "lop"));
    for (const S of SZ) {
      const [a, b] = [path.join(dir, "lop", S.id), repo(`docs/art/ngoai-hinh/lo-11/${S.id}`)];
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
    writeLo11TuLam(dir);
    const doc = (d: string) => JSON.parse(fs.readFileSync(path.join(d, "manifest.json"), "utf-8"));
    const [moi, cu] = [doc(dir), doc(repo("docs/art/tu-lam"))];
    const the = theLo11() as any[];
    expect(the.map((t) => t.ma)).toEqual([
      ...MA_TOC_LO_11.map((m: number) => `TOC-${m}`),
      ...MA_MAT_LO_11.map((m: number) => `MAT-${m}`),
      ...MA_PHU_KIEN_11.map((m) => `PK-${m}`),
      ...MA_KIEM_LO_11.map((m: string) => `VK-${m.padStart(2, "0")}`),
    ]);
    for (const t of the) {
      expect(cu.ma[t.ma]).toEqual(moi.ma[t.ma]);
      expect(t.chu_thich.length, t.ma).toBeLessThanOrEqual(200);
      expect(t.chu_thich).not.toContain("undefined");
      expect(
        fs
          .readFileSync(repo(`docs/art/tu-lam/${t.ma}/T.png`))
          .equals(fs.readFileSync(path.join(dir, t.ma, "T.png"))),
        `${t.ma} lệch: chạy node client/scripts/avatar/the-lo-11.mjs`,
      ).toBe(true);
    }
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
}, 60000);
