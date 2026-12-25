// Lô ngoại hình ba (QUYET_DINH_M3 mục 100.3, #2830): kiểu tóc 21-26, ngoại hình vũ khí 8-13.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { COSMETICS } from "../../../shared/src/cosmetics";
import { composeFrame, LOOKS } from "./compose.mjs";
import { MA_MAT_MOI, MA_TOC_MOI } from "./dau-moi.mjs";
import { MA_MAT_MOI_2, MA_TOC_MOI_2 } from "./dau-moi-2.mjs";
import { DRAWN_DIRS, writeLo3 } from "./gen-avatar.mjs";
import { kiemTile, MA_KIEM } from "./kiem.mjs";
import { headTileSize, MARKER, RAMP, weaponTile } from "./layers.mjs";
import { KIEM_LO_3, KIEM_LO_3_MAU, MA_KIEM_LO_3, MA_TOC_LO_3, TOC_LO_3 } from "./lo-3.mjs";
import { MA_MAT, matTile } from "./mat.mjs";
import { SIZES } from "./rig.mjs";
import { MA_SHOP } from "./shop.mjs";
import { theLo3, writeLo3TuLam } from "./the-lo-3.mjs";
import { MA_TOC, tocSau, tocTruoc } from "./toc.mjs";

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
const MAT_HET = [...MA_MAT, ...MA_MAT_MOI, ...MA_MAT_MOI_2];
const day = (p: Diem[]) => Math.max(...p.map((q) => q[1]));

it("mã nối tiếp các lô trước, chưa có trong `COSMETICS`, mỗi giới ba kiểu tóc, mỗi vũ khí một cặp màu", () => {
  expect(MA_TOC_LO_3).toEqual([21, 22, 23, 24, 25, 26]);
  expect(MA_KIEM_LO_3).toEqual(["8", "9", "10", "11", "12", "13"]);
  expect(Object.keys(KIEM_LO_3_MAU)).toEqual(MA_KIEM_LO_3);
  for (const [o, ds] of [
    ["hair", MA_TOC_LO_3],
    ["weaponSkin", MA_KIEM_LO_3.map(Number)],
  ] as const)
    for (const c of COSMETICS.filter((k) => k.slot === o)) expect(ds).not.toContain(c.code);
  for (const g of ["nam", "nu"])
    expect(Object.values(TOC_LO_3).filter((d: any) => d.cho === g)).toHaveLength(3);
  const id = Object.values(KIEM_LO_3).map((d: any) => d.id);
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
      expect(ds).toHaveLength(6 * 2 + 6);
      expect(fs.readdirSync(b).sort()).toEqual(ds);
      for (const f of ds) {
        expect(
          fs.readFileSync(path.join(b, f)).equals(fs.readFileSync(path.join(a, f))),
          `${S.id}/${f} lệch: chạy node client/scripts/avatar/gen-avatar.mjs`,
        ).toBe(true);
        expect(fs.existsSync(repo(`client/public/assets/avatar/${S.id}/${f}`)), f).toBe(false);
      }
    }
    writeLo3TuLam(dir);
    const doc = (d: string) => JSON.parse(fs.readFileSync(path.join(d, "manifest.json"), "utf-8"));
    const [moi, cu] = [doc(dir), doc(repo("docs/art/tu-lam"))];
    const the = theLo3() as any[];
    expect(the.map((t) => t.ma)).toEqual([
      ...MA_TOC_LO_3.map((m) => `TOC-${m}`),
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
