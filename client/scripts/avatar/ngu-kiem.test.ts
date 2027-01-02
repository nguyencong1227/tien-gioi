// Động tác NGỰ KIẾM (mục 138.6): đứng đúng trên lưỡi kiếm, không cắt mép, các đoạn nối liền nhau, một thanh kiếm duy nhất, thẻ NV-30 .. NV-36 khớp bản sinh.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
// @ts-expect-error mô-đun .mjs không có khai báo kiểu
import { frameLayers, LOOKS } from "./compose.mjs";
// @ts-expect-error mô-đun .mjs không có khai báo kiểu
import { DONG_TAC } from "./dong-tac.mjs";
// @ts-expect-error mô-đun .mjs không có khai báo kiểu
import { neoKhung, NHOM } from "./goi-v2.mjs";
// @ts-expect-error mô-đun .mjs không có khai báo kiểu
import { CAO_BAY, choKiem, NGU_KIEM, O_KIEM, phiKiem, tuTheNguKiem } from "./ngu-kiem.mjs";
// @ts-expect-error mô-đun .mjs không có khai báo kiểu
import { SIZES, skeleton } from "./rig.mjs";
// @ts-expect-error mô-đun .mjs không có khai báo kiểu
import { daiNK, khungNK, NAM_HUONG, THE_NK, writeNguKiem } from "./the-ngu-kiem.mjs";
import { parseManifest } from "../../../tools/duyet-do-hoa/tu-lam.mjs";

const S = SIZES.S;
const GIOI = ["nam", "nu"];
const DOAN = Object.keys(NGU_KIEM);
const repo = (rel: string) => fileURLToPath(new URL(`../../../${rel}`, import.meta.url));
const khung = (a: string) => Array.from({ length: NGU_KIEM[a].khung }, (_, f) => f);
/** Khung mà bàn chân đang đặt trên lưỡi kiếm. */
const tren = (a: string, f: number) =>
  a === "cat_canh" ? f >= NGU_KIEM.cat_canh.dung : a === "dap" ? f < NGU_KIEM.dap.roi : true;

describe("động tác ngự kiếm", () => {
  it("lúc đang đứng trên kiếm, cả hai bàn chân nằm trên lưỡi kiếm ở mọi hướng", () => {
    const loi: string[] = [];
    for (const a of DOAN)
      for (const d of NAM_HUONG)
        for (const f of khung(a).filter((f) => tren(a, f))) {
          const P = tuTheNguKiem(a, f, d);
          expect(P.kiemBay.cao, `${a} ${d} ${f}`).toBe(P.doi.cao);
          const c = choKiem(P.kiemBay, d);
          const im = phiKiem(d, P.kiemBay).paint();
          const J = skeleton(S, "nam", d, "idle", f, P);
          for (const G of [J.legR, J.legL]) {
            const x = Math.floor(G.ankle.x - S.cx - c.x + O_KIEM / 2);
            const y = Math.round(
              G.ankle.y + S.footH - (S.ground - 1) - P.doi.cao - c.y + O_KIEM / 2,
            );
            // đế chân chạm lưỡi, cho lệch 2 px theo chiều dọc
            if (![-2, -1, 0, 1, 2].some((k) => im.alpha(x, y + k))) loi.push(`${a} ${d} ${f}`);
          }
        }
    expect(loi).toEqual([]);
  });

  it("thân, hài, áo không chạm mép khung 40x52; kiếm cầm tay nằm trọn trong khung", () => {
    const loi: string[] = [];
    for (const g of GIOI)
      for (const a of DOAN)
        for (const d of NAM_HUONG)
          for (const f of khung(a)) {
            const P = tuTheNguKiem(a, f, d);
            const { parts } = frameLayers(S, LOOKS[g], d, "idle", f, P);
            for (const n of ["body", "boots", "outfit"]) {
              const L = parts[n].layer; // sắc độ 3 = viền, được phép sát mép
              const dac = (x: number, y: number) =>
                L.ramp[y * S.W + x] >= 0 && L.tone[y * S.W + x] !== 3;
              for (let y = 0; y < S.H; y++)
                if (dac(0, y) || dac(S.W - 1, y)) loi.push(`${g} ${a} ${d} ${f} ${n}`);
              for (let x = 0; x < S.W; x++)
                if (dac(x, 0)) loi.push(`${g} ${a} ${d} ${f} ${n} trên`);
            }
            if (P.tayKhong) continue;
            const w = parts.weapon;
            const im = w.layer.paint();
            for (let y = 0; y < im.h; y++)
              for (let x = 0; x < im.w; x++) {
                const [X, Y] = [x + w.x, y + w.y];
                if (im.alpha(x, y) && (X < 0 || X >= S.W || Y < 0 || Y >= S.H))
                  loi.push(`${g} ${a} ${d} ${f} kiếm tràn`);
              }
          }
    expect([...new Set(loi)]).toEqual([]);
  });

  it("mỗi khung có đúng MỘT thanh kiếm: trong tay hoặc đang bay", () => {
    for (const a of DOAN)
      for (const f of khung(a)) {
        const P = tuTheNguKiem(a, f, "down");
        expect(P.tayKhong, `${a} ${f}`).toBe(P.kiemBay !== null);
      }
    expect(tuTheNguKiem("cat_canh", 0, "down").kiemBay).toBeNull();
    expect(tuTheNguKiem("dap", NGU_KIEM.dap.khung - 1, "down").kiemBay).toBeNull();
  });

  it("các đoạn nối liền: cất cánh lên dần tới tầm bay, đáp xuống dần tới đất, vòng bay không giật", () => {
    const cao = (a: string) => khung(a).map((f) => tuTheNguKiem(a, f, "right").doi.cao);
    const [len, xuong] = [cao("cat_canh"), cao("dap")];
    const { nhay, dung } = NGU_KIEM.cat_canh;
    expect(len.slice(0, nhay)).toEqual(Array(nhay).fill(0));
    expect(len[nhay]).toBeGreaterThan(0);
    for (let f = dung + 1; f < len.length - 1; f++) expect(len[f]).toBeGreaterThan(len[f - 1]);
    const { roi, cham } = NGU_KIEM.dap;
    for (let f = 1; f < roi; f++) expect(xuong[f]).toBeLessThan(xuong[f - 1]);
    expect(xuong.slice(cham)).toEqual(Array(xuong.length - cham).fill(0));
    for (const a of ["bay", "lo_lung"]) {
      const c = cao(a);
      c.forEach((v, f) => expect(Math.abs(v - c[(f + 1) % c.length]), `${a} ${f}`).toBeLessThan(3));
      for (const v of c) expect(Math.abs(v - CAO_BAY)).toBeLessThan(3);
      expect(Math.abs(len.at(-1)! - c[0])).toBeLessThan(3);
      expect(Math.abs(xuong[0] - c[0])).toBeLessThan(4);
    }
  });

  it("hướng trái dùng hình phải", () => {
    for (const a of DOAN)
      for (const f of khung(a))
        expect(tuTheNguKiem(a, f, "left")).toEqual(tuTheNguKiem(a, f, "right"));
  });

  it("nằm trong bảng động tác của gói với nhóm tờ RIÊNG, để chỉ khi có người bay mới phải tải", () => {
    expect(NHOM.ngu_kiem).toEqual(DOAN.map((a) => `ngu_${a}`));
    for (const a of DOAN) {
      const { khung: n, ms, lap } = NGU_KIEM[a];
      expect(DONG_TAC[`ngu_${a}`], a).toMatchObject({ khung: n, ms, lap });
    }
    for (const [n, ds] of Object.entries(NHOM as Record<string, string[]>))
      if (n !== "ngu_kiem") expect(ds.filter((a) => a.startsWith("ngu_")), n).toEqual([]); // prettier-ignore
  });

  it("bảng neo: kiếm đã phóng thì ô kiếm cầm tay nằm hẳn ngoài khung, còn cầm thì ở trong; độ cao theo đúng động tác", () => {
    const nua = 19; // nửa cạnh ô vũ khí 38 px
    for (const a of DOAN)
      for (const d of NAM_HUONG)
        for (const f of khung(a)) {
          const P = tuTheNguKiem(a, f, d);
          const n = neoKhung(`ngu_${a}`, f, d);
          const ngoai = n.weapon.x + nua < 0 && n.weapon.y + nua < 0;
          expect(ngoai, `${a} ${d} ${f}`).toBe(P.kiemBay !== null);
          expect(n.doi?.[2] ?? 0, `${a} ${d} ${f}`).toBe(P.doi.cao);
        }
  });
});

describe("thẻ NV-30 .. NV-36", () => {
  it("không khung nào chạm mép ô; đủ hướng cho cả hai giới; mỗi dải không quá 64 khung", () => {
    const co = new Set<string>();
    for (const [ma, { doan }] of Object.entries(THE_NK) as [string, { doan: string[][] }][]) {
      for (const D of doan) {
        co.add(D.join());
        for (const f of khung(D[1])) {
          const o = khungNK(D, f);
          let n = 0;
          for (let x = 0; x < o.w; x++) n += o.alpha(x, 0) + o.alpha(x, o.h - 1);
          for (let y = 0; y < o.h; y++) n += o.alpha(0, y) + o.alpha(o.w - 1, y);
          expect(n, `${D} ${f}`).toBe(0);
        }
      }
      expect(daiNK(ma).so_khung).toBeLessThanOrEqual(64);
    }
    for (const g of GIOI)
      for (const a of DOAN)
        for (const d of NAM_HUONG) expect(co, `${g} ${a} ${d}`).toContain(`${g},${a},${d}`);
    expect([...co].filter((k) => k.startsWith("nam,bay"))).toHaveLength(8);
  });

  it("dải và mục manifest trong repo khớp bản sinh; trang duyệt nhận", () => {
    const tam = fs.mkdtempSync(path.join(os.tmpdir(), "nv30-"));
    try {
      writeNguKiem(tam);
      const doc = (d: string) =>
        JSON.parse(fs.readFileSync(path.join(d, "manifest.json"), "utf-8"));
      const that = repo("docs/art/tu-lam");
      const [m, sinh] = [doc(that), doc(tam)];
      expect((parseManifest(sinh) as { loi: string[] }).loi).toEqual([]);
      for (const ma of Object.keys(THE_NK)) {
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
