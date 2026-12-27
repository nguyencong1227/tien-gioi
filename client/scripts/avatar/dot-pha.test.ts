// Động tác ĐỘT PHÁ (#3115): không cắt mép, rời đất rồi đáp xuống, hai giới chung neo, nằm ở nhóm tờ riêng, thẻ NV-27 .. NV-29 khớp bản sinh.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
// @ts-expect-error mô-đun .mjs không có khai báo kiểu
import { frameLayers, LOOKS } from "./compose.mjs";
// @ts-expect-error mô-đun .mjs không có khai báo kiểu
import { DONG_TAC, tuThe } from "./dong-tac.mjs";
// @ts-expect-error mô-đun .mjs không có khai báo kiểu
import { DOT_PHA } from "./dot-pha.mjs";
// @ts-expect-error mô-đun .mjs không có khai báo kiểu
import { NHOM } from "./goi-v2.mjs";
// @ts-expect-error mô-đun .mjs không có khai báo kiểu
import { SIZES } from "./rig.mjs";
// @ts-expect-error mô-đun .mjs không có khai báo kiểu
import { daiDP, khungDP, THE_DP, writeDotPha } from "./the-dot-pha.mjs";
import { parseManifest } from "../../../tools/duyet-do-hoa/tu-lam.mjs";

const S = SIZES.S;
const HUONG = ["down", "right", "up", "down_right", "up_right"];
const GIOI = ["nam", "nu"];
const KHUNG = Array.from({ length: DOT_PHA.khung }, (_, f) => f);
const repo = (rel: string) => fileURLToPath(new URL(`../../../${rel}`, import.meta.url));
const tuTheDotPha = (f: number, d: string) => tuThe("dot_pha", f, d);
const lop = (g: string, d: string, f: number, P = tuTheDotPha(f, d)) =>
  frameLayers(S, { ...LOOKS[g] }, d, "dot_pha", f, P);
/** Bề ngang gấu áo: hàng rộng nhất của lớp y phục ở nửa dưới. */
const rongGau = (P: any) => {
  const L = lop("nam", "down", 10, P).parts.outfit.layer;
  let max = 0;
  for (let y = 34; y < S.H; y++) {
    let n = 0;
    for (let x = 0; x < S.W; x++) n += L.ramp[y * S.W + x] >= 0 ? 1 : 0;
    max = Math.max(max, n);
  }
  return max;
};

describe("động tác đột phá", () => {
  it("thân, hài, áo không chạm mép và kiếm nằm trọn trong ô 40x52 ở mọi khung", () => {
    const loi: string[] = [];
    for (const g of GIOI)
      for (const d of HUONG)
        for (const f of KHUNG) {
          const { parts } = lop(g, d, f);
          for (const n of ["body", "boots", "outfit"]) {
            const L = parts[n].layer; // sắc độ 3 = viền, được phép sát mép
            const dac = (x: number, y: number) =>
              L.ramp[y * S.W + x] >= 0 && L.tone[y * S.W + x] !== 3;
            for (let y = 0; y < S.H; y++)
              if (dac(0, y) || dac(S.W - 1, y)) loi.push(`${g} ${d} ${f} ${n} mép bên`);
            for (let x = 0; x < S.W; x++) if (dac(x, 0)) loi.push(`${g} ${d} ${f} ${n} mép trên`);
          }
          const w = parts.weapon;
          const im = w.layer.paint();
          for (let y = 0; y < im.h; y++)
            for (let x = 0; x < im.w; x++) {
              const [X, Y] = [x + w.x, y + w.y];
              if (im.alpha(x, y) && (X < 0 || X >= S.W || Y < 0 || Y >= S.H))
                loi.push(`${g} ${d} ${f} kiếm tràn`);
            }
        }
    expect([...new Set(loi)]).toEqual([]);
  });

  it("ngồi trên đất, nhấc dần lên, khí bung lúc đang ở trên cao, đáp đúng khung `dap`", () => {
    for (const d of HUONG) {
      const P = KHUNG.map((f) => tuTheDotPha(f, d));
      const cao = P.map((p) => p.doi?.cao ?? 0);
      expect(cao.slice(0, 6), d).toEqual([0, 0, 0, 0, 0, 0]);
      for (let f = 6; f <= DOT_PHA.bung; f++)
        expect(cao[f], `${d} ${f}`).toBeGreaterThan(cao[f - 1]);
      expect(cao[DOT_PHA.dap - 1], d).toBeGreaterThan(0);
      expect(cao.slice(DOT_PHA.dap), d).toEqual([0, 0, 0]);
      for (const f of KHUNG) expect(!!P[f].ngoi, `${d} ${f}`).toBe(DOT_PHA.chan.includes(f));
    }
  });

  it("áo tung lúc khí bung: gấu phồng rộng hơn hẳn khi không khai `xoe`; `xoe` 0 giữ hình cũ", () => {
    const p = tuTheDotPha(10, "down");
    expect(p.vat.xoe).toBeGreaterThan(0);
    const { xoe: _, ...cu } = p.vat;
    expect(rongGau(p)).toBeGreaterThanOrEqual(rongGau({ ...p, vat: cu }) + 4);
    const ve = (vat: any) => lop("nam", "down", 10, { ...p, vat }).parts.outfit.layer;
    expect(ve({ ...cu, xoe: 0 }).ramp).toEqual(ve(cu).ramp);
  });

  it("hai giới chung tư thế và neo; hướng trái dùng hình phải", () => {
    for (const d of HUONG)
      for (const f of KHUNG) {
        const [a, b] = GIOI.map((g) => lop(g, d, f).parts);
        expect([a.weapon.x, a.weapon.y], `${d} ${f}`).toEqual([b.weapon.x, b.weapon.y]);
      }
    for (const f of KHUNG) expect(tuTheDotPha(f, "left")).toEqual(tuTheDotPha(f, "right"));
  });

  it("nằm trong bảng động tác và có nhóm tờ RIÊNG, để chỉ người đang đột phá mới phải tải", () => {
    expect(DONG_TAC.dot_pha).toMatchObject({ khung: DOT_PHA.khung, ms: DOT_PHA.ms, lap: false });
    expect(NHOM.dot_pha).toEqual(["dot_pha"]);
    for (const [n, ds] of Object.entries(NHOM))
      if (n !== "dot_pha") expect(ds, n).not.toContain("dot_pha");
  });
});

describe("thẻ NV-27 .. NV-29", () => {
  it("không khung nào chạm mép ô", () => {
    for (const { doan } of Object.values(THE_DP) as { doan: string[][] }[])
      for (const D of doan)
        for (const f of KHUNG) {
          const o = khungDP(D, f);
          let n = 0;
          for (let x = 0; x < o.w; x++) n += o.alpha(x, 0) + o.alpha(x, o.h - 1);
          for (let y = 0; y < o.h; y++) n += o.alpha(0, y) + o.alpha(o.w - 1, y);
          expect(n, `${D} ${f}`).toBe(0);
        }
  });

  it("đủ năm hướng cho cả hai giới, mỗi dải không quá 64 khung", () => {
    const doan = Object.values(THE_DP).flatMap((t: any) => t.doan.map(String));
    expect(doan.sort()).toEqual(GIOI.flatMap((g) => HUONG.map((d) => `${g},${d}`)).sort());
    for (const ma of Object.keys(THE_DP)) expect(daiDP(ma).so_khung).toBeLessThanOrEqual(64);
  });

  it("dải và mục manifest trong repo khớp bản sinh; trang duyệt nhận", () => {
    const tam = fs.mkdtempSync(path.join(os.tmpdir(), "nv27-"));
    try {
      writeDotPha(tam);
      const doc = (d: string) =>
        JSON.parse(fs.readFileSync(path.join(d, "manifest.json"), "utf-8"));
      const that = repo("docs/art/tu-lam");
      const [m, sinh] = [doc(that), doc(tam)];
      expect((parseManifest(sinh) as { loi: string[] }).loi).toEqual([]);
      for (const ma of Object.keys(THE_DP)) {
        expect(m.ma[ma]).toEqual(sinh.ma[ma]);
        for (const t of ["T.png", "hien-tai.png"])
          expect(
            fs.readFileSync(path.join(that, ma, t)).equals(fs.readFileSync(path.join(tam, ma, t))),
            `${ma}/${t}`,
          ).toBe(true);
      }
    } finally {
      fs.rmSync(tam, { recursive: true, force: true });
    }
  });
});
