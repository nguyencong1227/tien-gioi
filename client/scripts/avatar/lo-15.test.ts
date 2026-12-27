// Lô ngoại hình mười lăm (QUYET_DINH_M3 mục 100.4, #2830): kiểu tóc 77-80, mặt 75-78, phụ kiện 59-62, ngoại hình vũ khí 64-67.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { COSMETICS } from "../../../shared/src/cosmetics";
import { DRAWN_DIRS, GENDERS, SHEET_ANIMS, writeLo15 } from "./gen-avatar.mjs";
import { MARKER, RAMP } from "./layers.mjs";
import { MA_PHU_KIEN_4 } from "./lo-4.mjs";
import { MA_PHU_KIEN_5 } from "./lo-5.mjs";
import { MA_PHU_KIEN_6 } from "./lo-6.mjs";
import { MA_PHU_KIEN_7 } from "./lo-7.mjs";
import { MA_PHU_KIEN_8 } from "./lo-8.mjs";
import { MA_PHU_KIEN_10 } from "./lo-10.mjs";
import { MA_PHU_KIEN_11 } from "./lo-11.mjs";
import { MA_PHU_KIEN_12 } from "./lo-12.mjs";
import { MA_PHU_KIEN_13 } from "./lo-13.mjs";
import { MA_PHU_KIEN_14 } from "./lo-14.mjs";
import * as LO15 from "./lo-15.mjs";
import { MA_PHU_KIEN_9 } from "./lo-9.mjs";
import { duocGiu } from "./mon-giu.mjs";
import { MA_PHU_KIEN_2, phuKienLayer2 } from "./phu-kien-2.mjs";
import { MA_PHU_KIEN_3 } from "./phu-kien-3.mjs";
import { SIZES, skeleton } from "./rig.mjs";
import { theLo15, writeLo15TuLam } from "./the-lo-15.mjs";

const { MA_PHU_KIEN_15, PHU_KIEN_15, PHU_KIEN_15_MAU } = LO15 as any; // prettier-ignore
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
const tb = (p: Diem[], i: 0 | 1) => p.reduce((a, q) => a + q[i] + 0.5, 0) / p.length;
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

it("mã nối tiếp các lô trước, chưa có trong `COSMETICS`, mỗi phụ kiện một cặp màu", () => {
  expect(MA_PHU_KIEN_15).toEqual(["59", "60"]);
  expect(Object.keys(PHU_KIEN_15_MAU)).toEqual(MA_PHU_KIEN_15);
  for (const [o, ds] of [["accessory", MA_PHU_KIEN_15.map(Number)]] as const)
    for (const c of COSMETICS.filter((k) => k.slot === o)) expect(ds).not.toContain(c.code);
  const id = [...Object.values(PHU_KIEN_15)].map((d: any) => d.id);
  expect(new Set([...id, ...COSMETICS.map((c) => c.id)]).size).toBe(id.length + COSMETICS.length);
});

describe("phụ kiện 59, 60", () => {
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
              const moi = MA_PHU_KIEN_15.map((m: string) => ve(S, m, g, d, a, f)) as Diem[][];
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
                ...MA_PHU_KIEN_11,
                ...MA_PHU_KIEN_12,
                ...MA_PHU_KIEN_13,
                ...MA_PHU_KIEN_14,
              ].map((m) => ve(S, m, g, d, a, f)); // prettier-ignore
              const het = [...cu, ...moi].map((p) => JSON.stringify(p));
              expect(new Set(het).size).toBe(f ? 4 : 56);
              moi.forEach((p, i) => {
                const nhan = `${MA_PHU_KIEN_15[i]} ${g} ${d} ${a} ${f}`;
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

  it.each(CO)("%s: nét riêng: rồng con / vòng lửa / rương báu / bong bóng", (_i, S) => {
    for (const g of GENDERS)
      for (const d of DRAWN_DIRS) {
        const nhan = `${g} ${d}`;
        const J = skeleton(S, g, d, "idle", 0) as any;
        const nhip = (m: string) => [0, 1, 2, 3, 4, 5].map((f) => ve(S, m, g, d, "walk", f));
        for (const m of MA_PHU_KIEN_15)
          expect(new Set(nhip(m).map((p) => JSON.stringify(p))).size, `${m} ${nhan}: động theo nhịp`).toBeGreaterThan(1); // prettier-ignore
        // 59: rồng ngang tầm đầu, bụng trắng, cánh màu phụ lúc cao lúc thấp hơn lưng
        const cao = (p: Diem[]) => Math.min(...p.map((q) => q[1]));
        for (const p of nhip("59")) {
          expect(cum(p), nhan).toBe(1);
          expect(cua(p, "MAIN").length, nhan).toBeGreaterThanOrEqual(18);
          expect(cua(p, "WHITE").length, nhan).toBeGreaterThanOrEqual(3);
          expect(cao(p), nhan).toBeLessThan(J.headAnchor.y);
        }
        const canh = nhip("59").map((p) => tb(cua(p, "SUB"), 1) - tb(cua(p, "MAIN"), 1));
        expect(Math.max(...canh) - Math.min(...canh), `${nhan}: vỗ cánh`).toBeGreaterThan(2);
        const dayCanh = nhip("59").map(
          (p) => Math.max(...cua(p, "SUB").map((q) => q[1])) - cao(cua(p, "SUB")),
        );
        expect(new Set(dayCanh).size, `${nhan}: hai dáng cánh`).toBeGreaterThan(1);
        const caoCanh = nhip("59").map((p) => cao(cua(p, "SUB")) - cao(cua(p, "MAIN")));
        expect([Math.min(...caoCanh) < 1, Math.max(...caoCanh) > 1], `${nhan}: cánh nâng rồi hạ`).toEqual([true, true]); // prettier-ignore
        // 60: lửa thấp hơn hông, có ở cả hai bên người, mỗi ngọn lõi vàng / sáng
        const lua = ve(S, "60", g, d);
        expect(cao(lua), nhan).toBeGreaterThan(J.hipC.y);
        for (const s of [-1, 1]) expect(lua.filter((q) => (q[0] + 0.5 - J.hipC.x) * s > 5).length, `${nhan} ${s}`).toBeGreaterThanOrEqual(15); // prettier-ignore
        expect(cua(lua, "SUB", "GOLD").length, nhan).toBeGreaterThanOrEqual(10);
        // 61: rương sát đất, liền khối ở mọi nhịp; nắp hé thì có một hàng vàng thêm và rương cao lên
        const ruong = nhip("61");
        for (const p of ruong) {
          expect(Math.max(...p.map((q) => q[1])), nhan).toBeGreaterThanOrEqual(S.ground - 3);
          expect(cum(p), nhan).toBe(1);
        }
        const cao61 = ruong.map(cao);
        expect(Math.max(...cao61) - Math.min(...cao61), `${nhan}: hé nắp`).toBe(d === "up" ? 0 : 1);
        // 62: ba bóng ba màu cao ngang đầu trở lên, dây thả xuống dưới vai
        const bong = ve(S, "62", g, d);
        for (const r of ["MAIN", "SUB", "GOLD"]) {
          expect(cua(bong, r).length, `${nhan} ${r}`).toBeGreaterThanOrEqual(12);
          expect(tb(cua(bong, r), 1), `${nhan} ${r}`).toBeLessThan(J.headAnchor.y + 1);
        }
        expect(cum(bong), nhan).toBe(1);
        expect(Math.max(...bong.map((q) => q[1])), nhan).toBeGreaterThan(J.shC.y);
      }
  });
});

it("tờ lớp và thẻ đã commit đúng bằng đầu ra của mã; gói game có đúng các tờ 40x52 của món được giữ", () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "lo-15-"));
  try {
    writeLo15(path.join(dir, "lop"));
    for (const S of SZ) {
      const [a, b] = [path.join(dir, "lop", S.id), repo(`docs/art/ngoai-hinh/lo-15/${S.id}`)];
      const ds = fs.readdirSync(a).sort();
      expect(ds).toHaveLength(2 * 2);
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
    writeLo15TuLam(dir);
    const doc = (d: string) => JSON.parse(fs.readFileSync(path.join(d, "manifest.json"), "utf-8"));
    const [moi, cu] = [doc(dir), doc(repo("docs/art/tu-lam"))];
    const the = theLo15() as any[];
    for (const t of the) {
      expect(cu.ma[t.ma]).toEqual(moi.ma[t.ma]);
      expect(t.chu_thich.length, t.ma).toBeLessThanOrEqual(200);
      expect(t.chu_thich).not.toContain("undefined");
      expect(
        fs
          .readFileSync(repo(`docs/art/tu-lam/${t.ma}/T.png`))
          .equals(fs.readFileSync(path.join(dir, t.ma, "T.png"))),
        `${t.ma} lệch: chạy node client/scripts/avatar/the-lo-15.mjs`,
      ).toBe(true);
    }
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
}, 60000);
