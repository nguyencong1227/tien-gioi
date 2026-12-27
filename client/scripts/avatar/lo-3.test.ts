// Lô ngoại hình ba (QUYET_DINH_M3 mục 100.3, #2830): kiểu tóc 21-26, mặt 19-24, phụ kiện 11-14, ngoại hình vũ khí 8-13.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { COSMETICS } from "../../../shared/src/cosmetics";
import { composeFrame, LOOKS } from "./compose.mjs";
import { MA_MAT_MOI, MA_TOC_MOI } from "./dau-moi.mjs";
import { MA_MAT_MOI_2, MA_TOC_MOI_2 } from "./dau-moi-2.mjs";
import { DRAWN_DIRS, GENDERS, SHEET_ANIMS, writeLo3 } from "./gen-avatar.mjs";
import { kiemTile, MA_KIEM } from "./kiem.mjs";
import { headTileSize, MARKER, RAMP, weaponTile } from "./layers.mjs";
import * as LO3 from "./lo-3.mjs";
import { MA_MAT, matTile } from "./mat.mjs";
import { MA_PHU_KIEN_2, phuKienLayer2 } from "./phu-kien-2.mjs";
import { MA_PHU_KIEN_3, PHU_KIEN_3, PHU_KIEN_3_MAU } from "./phu-kien-3.mjs";
import { SIZES, skeleton } from "./rig.mjs";
import { MA_SHOP } from "./shop.mjs";
import { theLo3, writeLo3TuLam } from "./the-lo-3.mjs";
import { MA_TOC, tocSau, tocTruoc } from "./toc.mjs";

const { KIEM_LO_3, KIEM_LO_3_MAU, MA_KIEM_LO_3, MA_MAT_LO_3, MA_TOC_LO_3, TOC_LO_3 } = LO3 as any;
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
const TOC_HET = [...MA_TOC, ...MA_TOC_MOI, ...MA_TOC_MOI_2, ...MA_TOC_LO_3];
const MAT_HET = [...MA_MAT, ...MA_MAT_MOI, ...MA_MAT_MOI_2, ...MA_MAT_LO_3];
const day = (p: Diem[]) => Math.max(...p.map((q) => q[1]));

it("mã nối tiếp các lô trước, chưa có trong `COSMETICS`, mỗi giới ba kiểu tóc, mỗi vũ khí / phụ kiện một cặp màu", () => {
  expect(MA_TOC_LO_3).toEqual([21, 22, 23, 24, 25, 26]);
  expect(MA_KIEM_LO_3).toEqual(["8", "9", "10", "11", "12", "13"]);
  expect(Object.keys(KIEM_LO_3_MAU)).toEqual(MA_KIEM_LO_3);
  expect(MA_MAT_LO_3).toEqual([19, 20, 21, 22, 23, 24]);
  expect(MA_PHU_KIEN_3).toEqual(["11", "12", "13", "14"]);
  expect(Object.keys(PHU_KIEN_3_MAU)).toEqual(MA_PHU_KIEN_3);
  // Phụ kiện lô 3 (#2999) ĐÃ nối `COSMETICS`; chỉ kiểm tóc / vũ khí / mặt CHƯA nối.
  for (const [o, ds] of [
    ["hair", MA_TOC_LO_3],
    ["weaponSkin", MA_KIEM_LO_3.map(Number)],
    ["face", MA_MAT_LO_3],
  ] as const)
    for (const c of COSMETICS.filter((k) => k.slot === o)) expect(ds).not.toContain(c.code);
  for (const g of ["nam", "nu"])
    expect(Object.values(TOC_LO_3).filter((d: any) => d.cho === g)).toHaveLength(3);
  // Phụ kiện đã nối nên id art phụ kiện TRÙNG `COSMETICS` (đúng ý đồ); chỉ kiểm id art CHƯA nối
  // (vũ khí) không trùng `COSMETICS` và không trùng nhau.
  const cosIds = new Set(COSMETICS.map((c) => c.id));
  const id = [...Object.values(KIEM_LO_3), ...Object.values(PHU_KIEN_3)]
    .map((d: any) => d.id)
    .filter((s: string) => !cosIds.has(s));
  expect(new Set([...id, ...COSMETICS.map((c) => c.id)]).size).toBe(id.length + COSMETICS.length);
});

describe("kiểu tóc 21-26", () => {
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
      for (const m of MA_TOC_LO_3)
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
      for (const t of MA_TOC_LO_3) {
        const toc = new Set(truoc(S, t, d).map((q) => `${q[0]},${q[1]}`));
        for (const f of MAT_HET)
          for (const [x, y] of cua(dau(S, matTile(S, d, 0, f)), "EYE"))
            if ((f !== 9 || y > 0) && toc.has(`${x},${y}`)) expect.fail(`tóc ${t} mặt ${f} ${d}`);
      }
  });

  it.each(CO)("%s: nét riêng của từng kiểu", (_i, S) => {
    const R = S.headR;
    const lech = (p: Diem[]) => p.filter((q) => q[0] >= 0).length - p.filter((q) => q[0] < 0).length; // prettier-ignore
    // 21: bím dài quá lưng, khoen vàng; nhìn thẳng bím vắt MỘT bên vai
    expect(day(sau(S, 21))).toBeGreaterThan(R * 2.7);
    expect(new Set(cua(sau(S, 21), "GOLD").map((q) => q[1])).size).toBeGreaterThanOrEqual(3);
    expect(lech(truoc(S, 21).filter((q) => q[1] > R))).toBeGreaterThan(8);
    // 22: búi + trâm vàng lệch hẳn một bên
    const tren = (m: number) => truoc(S, m).filter((q) => q[1] < -R);
    expect(lech(tren(22))).toBeGreaterThan(8);
    expect(cua(tren(22), "GOLD").length).toBeGreaterThanOrEqual(4);
    // 23: đỉnh có nhiều lọn rời: hàng trên cùng đứt thành từ hai khúc trở lên
    const xs = truoc(S, 23).filter((q) => q[1] === Math.round(-R * 1.38)).map((q) => q[0]).sort((a, b) => a - b); // prettier-ignore
    expect(xs.filter((x, i) => i > 0 && x - xs[i - 1]! > 1).length).toBeGreaterThanOrEqual(1);
    // 24: búi đổ lệch, hoa đỏ nhuỵ vàng, lọn dài vắt vai cùng bên
    expect(lech(tren(24))).toBeGreaterThan(8);
    expect(cua(truoc(S, 24), "LIP").length).toBeGreaterThanOrEqual(6);
    expect(lech(truoc(S, 24).filter((q) => q[1] > R))).toBeGreaterThan(8);
    // 25: trăng bạc cân giữa, thấy ở cả ba hướng; búi cao hơn đỉnh đầu nhiều
    for (const p of [truoc(S, 25), truoc(S, 25, "right"), sau(S, 25)])
      expect(cua(p, "WHITE").length).toBeGreaterThanOrEqual(8);
    expect(lech(cua(truoc(S, 25), "WHITE"))).toBe(0);
    expect(Math.min(...truoc(S, 25).map((q) => q[1]))).toBeLessThan(-R * 1.8);
    // 26: băng đô chạy hết bề ngang đầu, tóc không quá vai
    const bang = cua(truoc(S, 26), "SUB").map((q) => q[0]);
    expect(Math.max(...bang) - Math.min(...bang)).toBeGreaterThan(R * 1.5);
    expect(day(sau(S, 26))).toBeLessThan(R * 2);
  });
});

describe("khuôn mặt 19-24", () => {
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
        for (const m of MA_MAT_LO_3) {
          expect(cua(mat(S, m, d), "EYE").length + cua(mat(S, m, d), "GOLD").length, `${m} ${d}`).toBeGreaterThan(0); // prettier-ignore
          expect(cua(mat(S, m, d, 1), "EYE"), `${m} ${d}`).toEqual([]);
          for (const q of [...mat(S, m, d), ...mat(S, m, d, 1)]) expect(ok.has(q[2])).toBe(true);
          expect(
            [...co(m)].filter((k) => !goc.has(k)),
            `mặt ${m} ${d}`,
          ).toEqual([]);
        }
      }
      for (const m of MA_MAT_LO_3) expect(mat(S, m, "up")).toEqual([]);
    },
  );

  it.each(CO)(
    "%s: nét riêng: mày + râu bạc / lệ / mắt vàng / tàn nhang / sẹo / mạng che",
    (_i, S) => {
      const my = Math.round(S.headR * 0.62);
      const ben = (p: Diem[]) => [p.filter((q) => q[0] < -1).length, p.filter((q) => q[0] > 0).length]; // prettier-ignore
      const bac = cua(mat(S, 19), "WHITE");
      expect(bac.filter((q) => q[1] < 0).length).toBeGreaterThanOrEqual(6);
      expect(bac.filter((q) => q[1] > my).length).toBeGreaterThanOrEqual(2);
      const le = cua(mat(S, 20), "WHITE").filter((q) => q[1] >= 2);
      expect(ben(le)).toEqual([2, 2]);
      // 21: vàng ở MỘT mắt, mắt kia vẫn là sắc mắt; nhắm lại thì hết mắt vàng
      const vang = cua(mat(S, 21), "GOLD");
      expect(Math.min(...ben(vang))).toBe(0);
      expect(vang.length).toBeGreaterThanOrEqual(3);
      expect(Math.min(...ben(cua(mat(S, 21), "EYE")))).toBe(0);
      expect(cua(mat(S, 21, "down", 1), "GOLD").length).toBeLessThan(vang.length);
      const [a, b] = ben(cua(mat(S, 22), "SKIN"));
      expect(Math.min(a!, b!)).toBeGreaterThanOrEqual(2);
      // 23: sẹo chỉ một bên má
      expect(Math.min(...ben(cua(mat(S, 23), "LIP").filter((q) => q[1] < my)))).toBe(0);
      expect(cua(mat(S, 23), "LIP").filter((q) => q[1] < my).length).toBeGreaterThanOrEqual(2);
      // 24: mạng phủ kín dưới mũi, không còn thấy miệng, không chạm mắt
      const mang = cua(mat(S, 24), "WHITE", "GOLD").filter((q) => q[1] > 2);
      expect(mang.length).toBeGreaterThan(S.headR * 2.5);
      expect(cua(mat(S, 24), "LIP").filter((q) => q[1] > 0)).toEqual([]);
    },
  );
});

describe("phụ kiện 11-14", () => {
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
              const het = [...MA_PHU_KIEN_2, ...MA_PHU_KIEN_3].map((m) => ve(S, m, g, d, a, f));
              expect(new Set(het.map((p) => JSON.stringify(p))).size).toBe(8);
              het.slice(4).forEach((p, i) => {
                const nhan = `${MA_PHU_KIEN_3[i]} ${g} ${d} ${a} ${f}`;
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
    "%s: nét riêng: kiếm hai bên / vòng sau đầu / sừng + đuôi / đàn chéo + dây",
    (_i, S) => {
      for (const g of GENDERS) {
        const J = skeleton(S, g, "down", "idle", 0) as any;
        const gx = J.shC.x;
        const ben = (p: Diem[]) => [p.filter((q) => q[0] < gx - 1).length, p.filter((q) => q[0] > gx).length]; // prettier-ignore
        const ph = ben(ve(S, "11", g, "down"));
        expect(Math.min(...ph)).toBeGreaterThan(40);
        expect(Math.abs(ph[0]! - ph[1]!)).toBeLessThan(20);
        // 12: mọi điểm nằm ngoài đầu, có cả trên đỉnh lẫn hai bên
        const v = ve(S, "12", g, "down");
        expect(Math.min(...ben(v))).toBeGreaterThan(20);
        expect(Math.min(...v.map((q) => q[1]))).toBeLessThan(J.headAnchor.y - S.headR - 2);
        expect(Math.max(...v.map((q) => q[1]))).toBeLessThan(J.headAnchor.y + S.headR);
        // 13: sừng vàng cân hai bên trên đầu; đuôi một bên dưới hông
        const r = ve(S, "13", g, "down");
        const sung = ben(cua(r, "GOLD").filter((q) => q[1] < J.headAnchor.y));
        expect(Math.min(...sung)).toBeGreaterThanOrEqual(10);
        const duoi = ben(cua(r, "MAIN").filter((q) => q[1] > J.hipC.y));
        expect(duoi[0]).toBe(0);
        expect(duoi[1]).toBeGreaterThan(15);
        // 14: đầu đàn chìa trên vai này, đuôi đàn dưới hông bên kia, dây vắt ngực; sau lưng thấy dây đàn trắng
        const c = ve(S, "14", g, "down");
        expect(ben(c.filter((q) => q[1] < J.shC.y))[1]).toBeGreaterThan(8);
        expect(ben(c.filter((q) => q[1] > J.hipC.y + 2))[0]).toBeGreaterThan(3);
        expect(cua(c, "SUB").filter((q) => q[1] > J.shC.y && q[1] < J.hipC.y).length).toBeGreaterThan(4); // prettier-ignore
        expect(cua(ve(S, "14", g, "up"), "WHITE").length).toBeGreaterThan(8);
      }
    },
  );
});

describe("ngoại hình vũ khí 8-13", () => {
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
      const het = [...MA_KIEM, ...MA_SHOP.weaponSkin!, ...MA_KIEM_LO_3];
      expect(new Set(het.map((m) => JSON.stringify(o(S, m)))).size).toBe(het.length);
      for (const m of MA_KIEM_LO_3) {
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
    "%s: nét riêng: lá trúc / gai / quạt xoè / hoa / tia gãy khúc / ống thẳng",
    (_i, S) => {
      const luoi = (m: string) => o(S, m).filter((q) => q[0] > 3);
      const cao = (p: Diem[]) =>
        Math.max(...p.map((q) => q[1])) - Math.min(...p.map((q) => q[1])) + 1;
      const cot = (m: string) => {
        const c = new Map<number, number[]>();
        for (const [x, y] of luoi(m)) c.set(x, [...(c.get(x) ?? []), y]);
        return [...c.entries()].sort((a, b) => a[0] - b[0]).map(([, y]) => y);
      };
      // quạt xoè rộng nhất về phía mũi, rộng hơn hẳn mọi món khác
      expect(cao(luoi("10"))).toBeGreaterThan(S.blade);
      for (const m of MA_KIEM_LO_3.filter((k: string) => k !== "10")) expect(cao(luoi(m)), m).toBeLessThan(S.blade); // prettier-ignore
      expect(cua(luoi("10"), "GOLD").length).toBeGreaterThan(4);
      // tiêu: bề dày như nhau suốt ống
      const day13 = cot("13")
        .slice(1, -2)
        .map((y) => y.length);
      expect(Math.max(...day13) - Math.min(...day13)).toBeLessThanOrEqual(1);
      // gai rồng: bề dày lên xuống nhiều lần
      const d9 = cot("9").map((y) => y.length);
      expect(d9.filter((v, i) => i > 0 && v > d9[i - 1]! + 1).length).toBeGreaterThanOrEqual(2);
      // tia sét: tâm lưỡi lệch qua lại hai bên trục
      const tam = cot("12").map((y) => (Math.min(...y) + Math.max(...y) + 1) / 2);
      expect(Math.max(...tam)).toBeGreaterThan(0.9);
      expect(Math.min(...tam)).toBeLessThan(-0.9);
      // trúc có lá màu phụ ở hai bên; đào có ba nhuỵ vàng trên thân gỗ
      const la = cua(luoi("8"), "SUB").map((q) => q[1]);
      expect(Math.max(...la)).toBeGreaterThanOrEqual(3);
      expect(Math.min(...la)).toBeLessThanOrEqual(-4);
      expect(cua(luoi("11"), "GOLD").length).toBeGreaterThanOrEqual(3);
      expect(cua(luoi("11"), "GRIP").length).toBeGreaterThan(5);
    },
  );
});

it("tờ lớp và thẻ đã commit đúng bằng đầu ra của mã; gói game chưa có tệp nào của lô", () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "lo-3-"));
  try {
    writeLo3(path.join(dir, "lop"));
    for (const S of SZ) {
      const [a, b] = [path.join(dir, "lop", S.id), repo(`docs/art/ngoai-hinh/lo-3/${S.id}`)];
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
    writeLo3TuLam(dir);
    const doc = (d: string) => JSON.parse(fs.readFileSync(path.join(d, "manifest.json"), "utf-8"));
    const [moi, cu] = [doc(dir), doc(repo("docs/art/tu-lam"))];
    const the = theLo3() as any[];
    expect(the.map((t) => t.ma)).toEqual([
      ...MA_TOC_LO_3.map((m: number) => `TOC-${m}`),
      ...MA_MAT_LO_3.map((m: number) => `MAT-${m}`),
      ...MA_PHU_KIEN_3.map((m) => `PK-${m}`),
      ...MA_KIEM_LO_3.map((m: string) => `VK-${m.padStart(2, "0")}`),
    ]);
    for (const t of the) {
      expect(cu.ma[t.ma]).toEqual(moi.ma[t.ma]);
      expect(t.chu_thich.length, t.ma).toBeLessThanOrEqual(200);
      expect(t.chu_thich).not.toContain("undefined");
      expect(
        fs
          .readFileSync(repo(`docs/art/tu-lam/${t.ma}/T.png`))
          .equals(fs.readFileSync(path.join(dir, t.ma, "T.png"))),
        `${t.ma} lệch: chạy node client/scripts/avatar/the-lo-3.mjs`,
      ).toBe(true);
    }
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
}, 60000);
