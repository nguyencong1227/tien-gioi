// Lô ngoại hình sáu (QUYET_DINH_M3 mục 100.4, #2830): kiểu tóc 39-44, mặt 37-42, phụ kiện 23-26, ngoại hình vũ khí 26-31.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { COSMETICS } from "../../../shared/src/cosmetics";
import { composeFrame, LOOKS } from "./compose.mjs";
import { MA_MAT_MOI, MA_TOC_MOI } from "./dau-moi.mjs";
import { MA_MAT_MOI_2, MA_TOC_MOI_2 } from "./dau-moi-2.mjs";
import { DRAWN_DIRS, GENDERS, SHEET_ANIMS, writeLo6 } from "./gen-avatar.mjs";
import { kiemTile, MA_KIEM } from "./kiem.mjs";
import { headTileSize, MARKER, RAMP, weaponTile } from "./layers.mjs";
import { MA_KIEM_LO_3, MA_MAT_LO_3, MA_TOC_LO_3 } from "./lo-3.mjs";
import { MA_KIEM_LO_4, MA_MAT_LO_4, MA_PHU_KIEN_4, MA_TOC_LO_4 } from "./lo-4.mjs";
import { MA_KIEM_LO_5, MA_MAT_LO_5, MA_PHU_KIEN_5, MA_TOC_LO_5 } from "./lo-5.mjs";
import * as LO6 from "./lo-6.mjs";
import { MA_MAT, matTile } from "./mat.mjs";
import { MA_PHU_KIEN_2, phuKienLayer2 } from "./phu-kien-2.mjs";
import { MA_PHU_KIEN_3 } from "./phu-kien-3.mjs";
import { muTile } from "./mu.mjs";
import { SIZES, skeleton } from "./rig.mjs";
import { MA_SHOP } from "./shop.mjs";
import { anhSinh, maVe } from "./the-dau.mjs";
import { theLo6, writeLo6TuLam } from "./the-lo-6.mjs";
import { MA_MU_TP5 } from "./trang-phuc-5.mjs";
import { MA_TOC, tocLay, tocSau, tocTruoc } from "./toc.mjs";

const { KIEM_LO_6, KIEM_LO_6_MAU, MA_KIEM_LO_6, MA_MAT_LO_6, MA_PHU_KIEN_6, MA_TOC_LO_6, PHU_KIEN_6, PHU_KIEN_6_MAU, TOC_LO_6 } = LO6 as any; // prettier-ignore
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
const sau = (S: any, m: number | string, d = "up", lay = 0) => dau(S, tocSau(S, d, lay, m));
const truoc = (S: any, m: number, d = "down") => dau(S, tocTruoc(S, d, m));
const TOC_HET = [
  ...MA_TOC,
  ...MA_TOC_MOI,
  ...MA_TOC_MOI_2,
  ...MA_TOC_LO_3,
  ...MA_TOC_LO_4,
  ...MA_TOC_LO_5,
  ...MA_TOC_LO_6,
];
const MAT_HET = [
  ...MA_MAT,
  ...MA_MAT_MOI,
  ...MA_MAT_MOI_2,
  ...MA_MAT_LO_3,
  ...MA_MAT_LO_4,
  ...MA_MAT_LO_5,
  ...MA_MAT_LO_6,
];
const day = (p: Diem[]) => Math.max(...p.map((q) => q[1]));

it("mã nối tiếp các lô trước, chưa có trong `COSMETICS`, mỗi giới ba kiểu tóc, mỗi vũ khí / phụ kiện một cặp màu", () => {
  expect(MA_TOC_LO_6).toEqual([39, 40, 41, 42, 43, 44]);
  expect(MA_KIEM_LO_6).toEqual(["26", "27", "28", "29", "30", "31"]);
  expect(Object.keys(KIEM_LO_6_MAU)).toEqual(MA_KIEM_LO_6);
  expect(MA_MAT_LO_6).toEqual([37, 38, 39, 40, 41, 42]);
  expect(MA_PHU_KIEN_6).toEqual(["23", "24", "25", "26"]);
  expect(Object.keys(PHU_KIEN_6_MAU)).toEqual(MA_PHU_KIEN_6);
  // Phụ kiện lô 6 (#2999) ĐÃ nối `COSMETICS`; chỉ kiểm tóc / vũ khí / mặt CHƯA nối.
  for (const [o, ds] of [
    ["hair", MA_TOC_LO_6],
    ["weaponSkin", MA_KIEM_LO_6.map(Number)],
    ["face", MA_MAT_LO_6],
  ] as const)
    for (const c of COSMETICS.filter((k) => k.slot === o)) expect(ds).not.toContain(c.code);
  for (const g of ["nam", "nu"])
    expect(Object.values(TOC_LO_6).filter((d: any) => d.cho === g)).toHaveLength(3);
  // Phụ kiện đã nối nên id art phụ kiện TRÙNG `COSMETICS` (đúng ý đồ); chỉ kiểm id art CHƯA nối
  // (vũ khí) không trùng `COSMETICS` và không trùng nhau.
  const cosIds = new Set(COSMETICS.map((c) => c.id));
  const id = [...Object.values(KIEM_LO_6), ...Object.values(PHU_KIEN_6)]
    .map((d: any) => d.id)
    .filter((s: string) => !cosIds.has(s));
  expect(new Set([...id, ...COSMETICS.map((c) => c.id)]).size).toBe(id.length + COSMETICS.length);
});

describe("kiểu tóc 39-44", () => {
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
      for (const m of MA_TOC_LO_6)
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
      for (const t of MA_TOC_LO_6) {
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
    // 39: hai sừng tóc chìa ra ngoài đầu, cân hai bên, mỗi bên một khoen vàng
    const sung = sau(S, 39, "down").filter((q) => q[1] < R * 0.5 && Math.abs(q[0] + 0.5) > R + 2);
    expect(Math.min(...ben(sung))).toBeGreaterThanOrEqual(4);
    expect(can(sung)).toBeLessThanOrEqual(2);
    expect(Math.min(...ben(cua(sau(S, 39, "down"), "GOLD")))).toBeGreaterThan(0);
    // 40: mảng bạc chỉ ở một bên mặt, rủ quá cằm; nhìn sau đổi bên
    const bac = (p: Diem[]) => cua(p, "WHITE").filter((q) => Math.abs(q[0] + 0.5) > 1);
    expect(bac(truoc(S, 40)).every((q) => q[0] > 0)).toBe(true);
    expect(bac(truoc(S, 40)).length).toBeGreaterThan(R * 2);
    expect(day(bac(truoc(S, 40)))).toBeGreaterThan(R);
    expect(bac(sau(S, 40)).length).toBeGreaterThan(R * 2);
    expect(bac(sau(S, 40)).every((q) => q[0] < 0)).toBe(true);
    // 41, 44: tóc gom về một vai (bên phải ảnh khi nhìn thẳng, bên trái khi nhìn sau); 41 có lụa buộc
    for (const m of [41, 44]) {
      const duoi = (p: Diem[]) => ben(p.filter((q) => q[1] > R * 1.7));
      expect(duoi(truoc(S, m))[0], `${m}`).toBe(0);
      expect(duoi(truoc(S, m))[1], `${m}`).toBeGreaterThan(3);
      expect(duoi(sau(S, m))[1], `${m}`).toBe(0);
      expect(duoi(sau(S, m))[0], `${m}`).toBeGreaterThan(3);
    }
    expect(cua(truoc(S, 41), "SUB").length).toBeGreaterThanOrEqual(6);
    // 42: quạt rộng hơn đầu, cao hơn đỉnh đầu, nan vàng hai bên
    for (const p of [sau(S, 42), sau(S, 42, "down")]) {
      const q = p.filter((x) => x[1] < -R * 1.1);
      expect(Math.max(...q.map((x) => x[0])) - Math.min(...q.map((x) => x[0]))).toBeGreaterThan(R * 2 + 1); // prettier-ignore
      expect(Math.min(...ben(cua(q, "GOLD")))).toBeGreaterThanOrEqual(2);
    }
    // 42u (phương án U): năm mắt công (nhân màu phụ) tách nhau trên quạt
    const nhan = cua(sau(S, "42u"), "SUB").filter((x) => x[1] < -R * 0.7);
    const cot = [...new Set(nhan.map((x) => x[0]))].sort((a, b) => a - b);
    expect(cot.filter((x, i) => i === 0 || x > cot[i - 1]! + 1).length).toBeGreaterThanOrEqual(4);
    // 43: lưới ngọc trắng phủ sau đầu, nhiều hàng nhiều cột; đuôi tóc để trơn
    const ngoc = cua(sau(S, 43), "WHITE");
    expect(new Set(ngoc.map((q) => q[1])).size).toBeGreaterThanOrEqual(5);
    expect(new Set(ngoc.map((q) => q[0])).size).toBeGreaterThanOrEqual(5);
    expect(day(ngoc)).toBeLessThan(R);
    expect(day(sau(S, 43))).toBeGreaterThan(R * 2.2);
    // 44: bông lớn ở bên KHÔNG có tóc rủ, nhuỵ vàng; nhìn sau đổi bên
    const bong = (p: Diem[]) => ben(cua(p, "SUB", "GOLD"));
    expect(bong(truoc(S, 44))[0]).toBeGreaterThan(12);
    expect(bong(truoc(S, 44))[1]).toBe(0);
    expect(bong(sau(S, 44))[1]).toBeGreaterThan(12);
    expect(bong(sau(S, 44))[0]).toBe(0);
  });
});

describe("khuôn mặt 37-42", () => {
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
        for (const m of MA_MAT_LO_6) {
          expect(cua(mat(S, m, d), "EYE").length + cua(mat(S, m, d), "GOLD").length, `${m} ${d}`).toBeGreaterThan(0); // prettier-ignore
          expect(cua(mat(S, m, d, 1), "EYE"), `${m} ${d}`).toEqual([]);
          for (const q of [...mat(S, m, d), ...mat(S, m, d, 1)]) expect(ok.has(q[2])).toBe(true);
          expect(
            [...co(m)].filter((k) => !goc.has(k)),
            `mặt ${m} ${d}`,
          ).toEqual([]);
        }
      }
      for (const m of MA_MAT_LO_6) expect(mat(S, m, "up")).toEqual([]);
    },
  );

  it.each(CO)(
    "%s: nét riêng: vảy vàng / lệ đỏ lệch / trăng trán / kẻ mắt / nanh quỷ / ria vểnh",
    (_i, S) => {
      const my = Math.round(S.headR * 0.62);
      const ben = (p: Diem[]) => [p.filter((q) => q[0] < 0).length, p.filter((q) => q[0] >= 0).length]; // prettier-ignore
      const goc = new Set(mat(S, 1).map((q) => `${q[0]},${q[1]},${q[2]}`));
      const moi = (m: number, n = 0) => mat(S, m, "down", n).filter((q) => !goc.has(`${q[0]},${q[1]},${q[2]}`)); // prettier-ignore
      // 37: vảy vàng hai má cân nhau, dưới hàng mi
      expect(Math.min(...ben(cua(moi(37), "GOLD")))).toBeGreaterThanOrEqual(3);
      expect(Math.abs(ben(cua(moi(37), "GOLD"))[0]! - ben(cua(moi(37), "GOLD"))[1]!)).toBe(0);
      // 38: lệ đỏ dưới hai mắt, một bên dài hơn
      const le = ben(cua(mat(S, 38), "LIP").filter((q) => Math.abs(q[0] + 0.5) > 2));
      expect(Math.min(...le)).toBeGreaterThanOrEqual(1);
      expect(le[0]).not.toBe(le[1]);
      // 39: trăng đỏ + chấm vàng trên trán, giữa hai mắt
      const tr = moi(39).filter((q) => q[1] < 0 && Math.abs(q[0] + 0.5) < 3.6);
      expect(cua(tr, "LIP").length).toBeGreaterThanOrEqual(4);
      expect(cua(tr, "GOLD").length).toBe(2);
      // 40: đuôi mắt kéo ra sát thái dương, nhũ vàng cả hai bên
      const ke = cua(mat(S, 40), "HAIR").filter((q) => q[1] <= 0 && q[1] > -2);
      expect(Math.max(...ke.map((q) => Math.abs(q[0] + 0.5)))).toBeGreaterThan(S.headR * 0.8);
      expect(Math.min(...ben(cua(mat(S, 40), "GOLD")))).toBeGreaterThanOrEqual(1);
      // 41: mặt nạ đen kín dưới mắt có nanh trắng hai bên; nhắm mắt vẫn đeo
      for (const n of [0, 1]) {
        const p = mat(S, 41, "down", n).filter((q) => q[1] > (S.headR >= 7 ? 2 : 1));
        expect(p.filter((q) => q[2] === dai("HAIR")[3]).length).toBeGreaterThan(S.headR);
        expect(Math.min(...ben(cua(p, "WHITE")))).toBeGreaterThanOrEqual(2);
      }
      // 42: ria hai bên cân nhau, đầu ria vểnh lên, không nối liền ở giữa
      const ria = cua(mat(S, 42), "HAIR").filter((q) => q[1] >= my - 2 && q[1] < my);
      expect(ben(ria)[0]).toBe(ben(ria)[1]);
      expect(ben(ria)[0]).toBeGreaterThanOrEqual(2);
      expect(ria.some((q) => Math.abs(q[0] + 0.5) < 1)).toBe(false);
      const xa = Math.max(...ria.map((q) => Math.abs(q[0] + 0.5)));
      expect(Math.min(...ria.filter((q) => Math.abs(q[0] + 0.5) === xa).map((q) => q[1]))).toBe(my - 2); // prettier-ignore
    },
  );
});

describe("phụ kiện 23-26", () => {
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
              ].map((m) => ve(S, m, g, d, a, f));
              expect(new Set(het.map((p) => JSON.stringify(p))).size).toBe(20);
              het.slice(16).forEach((p, i) => {
                const nhan = `${MA_PHU_KIEN_6[i]} ${g} ${d} ${a} ${f}`;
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

  it.each(CO)("%s: nét riêng: cánh bướm / rắn quấn / cờ lệnh / mèo theo chân", (_i, S) => {
    for (const g of GENDERS) {
      const J = skeleton(S, g, "down", "idle", 0) as any;
      const gx = J.shC.x;
      const ben = (p: Diem[], r = 0) => [p.filter((q) => q[0] + 0.5 < gx - r).length, p.filter((q) => q[0] + 0.5 > gx + r).length]; // prettier-ignore
      const nhip = (m: string, d = "right") =>
        new Set([0, 1, 2, 3, 4, 5].map((f) => JSON.stringify(ve(S, m, g, d, "walk", f)))).size;
      for (const m of ["23", "25"]) expect(nhip(m, "down"), m).toBeGreaterThan(1);
      // 23: cánh to cân hai bên, mỗi bên có đốm mắt vàng ruột trắng
      for (const d of ["down", "up"]) {
        const c = ve(S, "23", g, d);
        expect(Math.min(...ben(c, S.headR + 1)), d).toBeGreaterThan(60);
        expect(Math.min(...ben(cua(c, "GOLD"))), d).toBeGreaterThanOrEqual(6);
        expect(Math.min(...ben(cua(c, "WHITE"))), d).toBeGreaterThanOrEqual(2);
      }
      // 24: thân vắt ngang trước bụng, đầu ngóc cao hơn vai ở một bên; nhìn sau đổi bên
      const ran = (d: string) => ve(S, "24", g, d);
      const bung = ran("down").filter((q) => q[1] > J.shC.y + 4 && q[1] < J.hipC.y + 8);
      expect(new Set(bung.map((q) => q[0])).size).toBeGreaterThan(J.G.shHW * 2);
      const dau24 = (d: string) => ben(ran(d).filter((q) => q[1] < J.shC.y - 1));
      expect(dau24("down")[0]).toBe(0);
      expect(dau24("down")[1]).toBeGreaterThan(6);
      expect(dau24("up")[1]).toBe(0);
      expect(dau24("up")[0]).toBeGreaterThan(6);
      expect(cua(ran("down"), "GOLD").length).toBe(1);
      // 25: hai lá cờ hai bên, thon dần ra ngoài
      const co = ve(S, "25", g, "down").filter((q) => q[1] < J.shC.y);
      expect(Math.min(...ben(cua(co, "MAIN")))).toBeGreaterThanOrEqual(8);
      expect(Math.min(...ben(cua(co, "SUB")))).toBeGreaterThanOrEqual(8);
      const cot = (x: number) => co.filter((q) => q[0] === x).length;
      const xa = Math.max(...co.map((q) => q[0]));
      expect(cot(xa - 1)).toBeLessThan(cot(xa - 6) - 3);
      // 26: mèo sát đất, thấp hơn gối, đứng hẳn ngoài thân; có hai mắt vàng khi nhìn thẳng
      for (const d of DRAWN_DIRS) {
        const m = ve(S, "26", g, d);
        expect(Math.min(...m.map((q) => q[1])), d).toBeGreaterThan(J.legR.knee.y - 6);
        expect(Math.max(...m.map((q) => q[1])), d).toBeGreaterThan(S.ground - 4);
        expect(m.length, d).toBeGreaterThan(50);
      }
      expect(cua(ve(S, "26", g, "down"), "GOLD").length).toBeGreaterThanOrEqual(2);
      expect(cua(ve(S, "26", g, "up"), "GOLD").length).toBe(0);
    }
  });
});

describe("ngoại hình vũ khí 26-31", () => {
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
      ];
      expect(new Set(het.map((m) => JSON.stringify(o(S, m)))).size).toBe(het.length);
      for (const m of MA_KIEM_LO_6) {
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
    "%s: nét riêng: khoen sống đao / hai u xương / dây cung / cuốn thư / lưỡi lượn / chuỗi sao",
    (_i, S) => {
      const luoi = (m: string) => o(S, m).filter((q) => q[0] > 3);
      const cot = (p: Diem[]) => {
        const c = new Map<number, number[]>();
        for (const [x, y] of p)
          c.set(
            x,
            [...(c.get(x) ?? []), y].sort((a, b) => a - b),
          );
        return [...c.entries()].sort((a, b) => a[0] - b[0]);
      };
      // 26: khoen vàng chỉ ở phía sống, mép kia trắng
      const kh = cua(luoi("26"), "GOLD").filter((q) => q[0] > 6);
      expect(kh.length).toBeGreaterThanOrEqual(4);
      expect(kh.every((q) => q[1] < 0)).toBe(true);
      expect(cua(luoi("26"), "WHITE").every((q) => q[1] > 0)).toBe(true);
      expect(cua(luoi("26"), "WHITE").length).toBeGreaterThanOrEqual(4);
      // 27: đầu xương trắng rộng hơn thân, chẻ hai u ở chót
      const c27 = cot(luoi("27")).map(([, y]) => y);
      expect(Math.max(...c27.slice(-5).map((y) => y.length))).toBeGreaterThan(c27[4]!.length + 2);
      expect(cua(luoi("27"), "WHITE").length).toBeGreaterThan(20);
      // 28: có cột chỉ gồm dây và cánh cung, ở giữa trống
      const ho = cot(luoi("28")).filter(([, y]) => y.some((v, i) => i > 0 && v > y[i - 1]! + 2));
      expect(ho.length).toBeGreaterThanOrEqual(4);
      // dây là nét mảnh nên thành nét viền của dải trắng
      expect(cua(luoi("28"), "WHITE").every((q) => q[1] < 1)).toBe(true);
      expect(cua(luoi("28"), "WHITE").length).toBeGreaterThanOrEqual(5);
      // 29: hai trục cao hơn giấy, giấy trắng ở giữa, mỗi trục hai núm vàng
      const g = cua(luoi("29"), "GOLD");
      expect(g.some((q) => q[1] < -2) && g.some((q) => q[1] > 2)).toBe(true);
      expect(cua(luoi("29"), "WHITE").length).toBeGreaterThanOrEqual(8);
      expect(new Set(cua(luoi("29"), "SUB").map((q) => q[0])).size).toBeGreaterThanOrEqual(4);
      // 30: tâm lưỡi đổi bên qua lại
      const tam = cot(luoi("30")).slice(2).map(([, y]) => (y[0]! + y.at(-1)!) / 2 + 0.5); // prettier-ignore
      expect(Math.max(...tam) - Math.min(...tam)).toBeGreaterThanOrEqual(1.5);
      const doi = tam.slice(1).map((v, i) => Math.sign(v - tam[i]!)).filter(Boolean); // prettier-ignore
      expect(doi.filter((v, i) => i > 0 && v !== doi[i - 1]).length).toBeGreaterThanOrEqual(1);
      // 30u (phương án U): đầu rắn ở mũi: hai mắt vàng hai bên, hai nanh trắng chìa ra trước mắt
      const dauRan = luoi("30u").filter(
        (q) => q[0] > Math.max(...luoi("30u").map((r) => r[0])) - 8,
      );
      const mat = cua(dauRan, "GOLD");
      expect(new Set(mat.map((q) => q[1])).size).toBeGreaterThanOrEqual(2);
      expect(cua(dauRan, "WHITE").some((q) => q[0] > Math.max(...mat.map((r) => r[0])))).toBe(true);
      // 31: chuỗi sao vàng rời nhau dọc thân sẫm
      const sao = new Set(cua(luoi("31"), "GOLD").map((q) => q[0]));
      expect(sao.size).toBeGreaterThanOrEqual(4);
      expect([...sao].some((x) => sao.has(x + 1) && sao.has(x + 2))).toBe(false);
    },
  );
});

it("món chờ tick lại: mã trần và mã U ra hai hình khác nhau ở mọi góc có nét riêng; mã U không nằm trong danh sách món", () => {
  const S = SIZES.S;
  const anh = (t: any) => Buffer.from(t.paint().data);
  for (const d of ["down", "right", "up", "down_right", "up_right"])
    expect(
      anh(tocLay(S, d, 1, 42)).equals(anh(tocLay(S, d, 1, "42u"))) &&
        anh(tocTruoc(S, d, 42)).equals(anh(tocTruoc(S, d, "42u"))),
      `tóc ${d}`,
    ).toBe(false);
  for (let a = 0; a < 8; a++)
    expect(anh(kiemTile(S, a, "30")).equals(anh(kiemTile(S, a, "30u"))), `mâu ${a}`).toBe(false);
  for (const d of ["up", "up_right"])
    expect(anh(muTile(S, d, "18")).equals(anh(muTile(S, d, "18u"))), `mũ ${d}`).toBe(false);
  for (const [ds, m] of [
    [MA_TOC_LO_6, "42u"],
    [MA_KIEM_LO_6, "30u"],
    [MA_MU_TP5, "18u"],
  ] as const)
    // prettier-ignore
    expect((ds as unknown[]).map(String)).not.toContain(m);
  expect(["TOC-42", "VK-30", "MU-18"].map((t) => maVe(t, t.slice(-2)))).toEqual(["42u", "30u", "18u"]); // prettier-ignore
  expect(maVe("TOC-43", "43")).toBe("43");
});

it("tờ lớp và thẻ đã commit đúng bằng đầu ra của mã; gói game có đủ tờ 40x52, không có cỡ 48x64", () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "lo-6-"));
  try {
    writeLo6(path.join(dir, "lop"));
    for (const S of SZ) {
      const [a, b] = [path.join(dir, "lop", S.id), repo(`docs/art/ngoai-hinh/lo-6/${S.id}`)];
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
    writeLo6TuLam(dir);
    const doc = (d: string) => JSON.parse(fs.readFileSync(path.join(d, "manifest.json"), "utf-8"));
    const [moi, cu] = [doc(dir), doc(repo("docs/art/tu-lam"))];
    const the = theLo6() as any[];
    expect(the.map((t) => t.ma)).toEqual([
      ...MA_TOC_LO_6.map((m: number) => `TOC-${m}`),
      ...MA_MAT_LO_6.map((m: number) => `MAT-${m}`),
      ...MA_PHU_KIEN_6.map((m) => `PK-${m}`),
      ...MA_KIEM_LO_6.map((m: string) => `VK-${m.padStart(2, "0")}`),
    ]);
    for (const t of the) {
      expect(cu.ma[t.ma]).toEqual(moi.ma[t.ma]);
      expect(t.chu_thich.length, t.ma).toBeLessThanOrEqual(200);
      expect(t.chu_thich).not.toContain("undefined");
      expect(
        fs
          .readFileSync(repo(`docs/art/tu-lam/${t.ma}/${anhSinh(t.ma)}`))
          .equals(fs.readFileSync(path.join(dir, t.ma, anhSinh(t.ma)))),
        `${t.ma} lệch: chạy node client/scripts/avatar/the-lo-6.mjs`,
      ).toBe(true);
    }
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
}, 60000);
