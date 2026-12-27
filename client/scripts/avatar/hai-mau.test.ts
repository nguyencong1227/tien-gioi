// Mẫu hài làm lại HM-01, HM-02 (QUYET_DINH_M3 mục 108 điểm 5, #2986): đủ hai bàn chân cạnh nhau, gấu che cổ chân, ống chân không trơ ra.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { frameLayers, LOOKS, OUTFITS } from "./compose.mjs";
import * as M from "./hai-mau.mjs";
import { PART } from "./layers.mjs";
import { SIZES } from "./rig.mjs";
import { theHaiMau, writeHaiMau } from "./the-hai-mau.mjs";

const S = (SIZES as any).S;
const repo = (rel: string) => fileURLToPath(new URL(`../../../${rel}`, import.meta.url));
const HUONG = ["down", "up", "right", "down_right", "up_right"];
const dat = S.ground - 1;

/** Điểm bàn chân NHÌN THẤY (không bị vạt áo che) của từng chân, và điểm da / ống chân còn hở. */
function xem(g: string, ao: string, d: string, a: string, f: number) {
  const look = { ...(LOOKS as any)[g], kiem: null, hai: "mau", ao: M.aoMau((OUTFITS as any)[ao]) };
  const { parts } = frameLayers(S, look, d, a, f, M.tuTheMau(a, f, d)) as any;
  const che = parts.outfit.layer.ramp as number[];
  const hai = parts.boots.layer;
  const thay = (p: number) => {
    const o: [number, number][] = [];
    for (let i = 0; i < che.length; i++)
      if (hai.ramp[i] >= 0 && hai.part[i] === p && che[i]! < 0)
        o.push([i % S.W, Math.floor(i / S.W)]);
    return o;
  };
  const than = parts.body.layer;
  let ho = 0;
  for (let i = 0; i < che.length; i++)
    if (than.ramp[i] >= 0 && (than.part[i] === PART.LEG_R || than.part[i] === PART.LEG_L))
      if (che[i]! < 0 && hai.ramp[i] < 0) ho++;
  return { chan: [thay(PART.LEG_R), thay(PART.LEG_L)], ho };
}
function moi(f: (nhan: string, r: ReturnType<typeof xem>, d: string, a: string) => void) {
  for (const g of ["nam", "nu"])
    for (const ao of ["vai_tho", "dao_bao"])
      for (const d of HUONG)
        for (const [a, n] of [
          ["idle", 6],
          ["walk", 8],
        ] as const)
          // prettier-ignore
          for (let k = 0; k < n; k++) f(`${g} ${ao} ${d} ${a} ${k}`, xem(g, ao, d, a, k), d, a);
}

describe("mẫu hài làm lại", () => {
  it("mọi khung đứng / đi: có chân chạm đất, ống chân và da chân không hở", () => {
    moi((nhan, { chan, ho }) => {
      const y = chan.flat().map((q) => q[1]);
      expect(Math.max(...y), nhan).toBe(dat);
      expect(Math.min(...y), `${nhan}: chỉ thấy phần bàn chân`).toBeGreaterThanOrEqual(
        dat - M.GAU_MAU - 1,
      );
      expect(ho, `${nhan}: ống chân hở`).toBe(0);
    });
  });

  it("nhìn thẳng, sau lưng, chéo: thấy CẢ hai bàn chân cạnh nhau ở mọi khung", () => {
    moi((nhan, { chan }, d) => {
      if (d === "right") return;
      const giua = chan.map((c) => c.reduce((t, q) => t + q[0], 0) / c.length);
      for (const c of chan) expect(c.length, nhan).toBeGreaterThanOrEqual(4);
      expect(Math.abs(giua[0]! - giua[1]!), nhan).toBeGreaterThanOrEqual(3);
    });
  });

  it("chân trụ thấy đủ bốn hàng bàn chân dưới gấu áo (không còn vệt mỏng hai ba điểm)", () => {
    moi((nhan, { chan }) => {
      const cao = chan.map((c) => {
        const y = c.map((q) => q[1]);
        return Math.max(...y) === dat ? dat - Math.min(...y) + 1 : 0;
      });
      expect(Math.max(...cao), nhan).toBeGreaterThanOrEqual(4);
    });
  });

  it("khi bước có khung chân sau khuất một phần: thấy ít hơn chân trước, đế cao hơn", () => {
    for (const d of ["down", "up"]) {
      let n = 0;
      moi((_nhan, { chan }, h, a) => {
        if (h !== d || a !== "walk") return;
        const [p, q] = chan.map((c) => [c.length, Math.max(...c.map((x) => x[1]))]) as [number[], number[]]; // prettier-ignore
        if ((p[1]! - q[1]!) * (p[0]! - q[0]!) > 0) n++;
      });
      expect(n, d).toBeGreaterThanOrEqual(16);
    }
  });

  it("thẻ HM-01, HM-02 đã commit đúng bằng đầu ra của mã, có ảnh trước để so", () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "hm-"));
    try {
      writeHaiMau(dir);
      const m = JSON.parse(fs.readFileSync(repo("docs/art/tu-lam/manifest.json"), "utf8")).ma;
      const n = JSON.parse(fs.readFileSync(path.join(dir, "manifest.json"), "utf8")).ma;
      expect(theHaiMau().map((t: any) => t.ma)).toEqual(["HM-01", "HM-02"]);
      for (const ma of ["HM-01", "HM-02"]) {
        expect(m[ma]).toEqual(n[ma]);
        const p = m[ma].phuong_an[0];
        expect(p.dong_tac.reduce((t: number, x: any) => t + x.khung, 0)).toBe(p.so_khung);
        const doc = (f: string) => fs.readFileSync(repo(`docs/art/tu-lam/${ma}/${f}`));
        expect(doc("T.png").equals(fs.readFileSync(path.join(dir, ma, "T.png"))), ma).toBe(true);
        // bản bị trả về là ảnh tĩnh, không sinh lại
        expect(doc("hien-tai.png").equals(doc("T.png")), ma).toBe(false);
      }
      expect(M.DONG_TAC_MAU).toHaveLength(9);
    } finally {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  });
});
