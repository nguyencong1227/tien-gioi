// Mẫu di chuyển TÁM hướng (QUYET_DINH_M3 mục 106 điểm 2, #2985): hai góc chéo vẽ riêng, không cắt mép, vệt chém chéo lên không chạm đầu, thẻ NV-23 .. NV-26 khớp bản sinh.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
// @ts-expect-error mô-đun .mjs không có khai báo kiểu
import { composeFrame, frameLayers, LOOKS } from "./compose.mjs";
// @ts-expect-error mô-đun .mjs không có khai báo kiểu
import { DONG_TAC, tuThe, VET_CHEM, VET_NIEM } from "./dong-tac.mjs";
// @ts-expect-error mô-đun .mjs không có khai báo kiểu
import { LEN_LE, vetLen } from "./fx-len.mjs";
// @ts-expect-error mô-đun .mjs không có khai báo kiểu
import { CHEO, TAM_HUONG } from "./goc-cheo.mjs";
// @ts-expect-error mô-đun .mjs không có khai báo kiểu
import { RAMP } from "./layers.mjs";
// @ts-expect-error mô-đun .mjs không có khai báo kiểu
import { SIZES, skeleton } from "./rig.mjs";
// @ts-expect-error mô-đun .mjs không có khai báo kiểu
import { khung8, THE_8, writeTamHuong } from "./the-tam-huong.mjs";
import { parseManifest } from "../../../tools/duyet-do-hoa/tu-lam.mjs";

const S = SIZES.S;
const ANIMS = Object.keys(DONG_TAC);
const GIOI = ["nam", "nu"];
const repo = (rel: string) => fileURLToPath(new URL(`../../../${rel}`, import.meta.url));
const nhin = (P: { huong?: string }, d: string) => (P.huong ?? d).replace("left", "right");
const moi = (fn: (a: string, d: string, f: number, P: any) => void) => {
  for (const a of ANIMS)
    for (const d of CHEO) for (let f = 0; f < DONG_TAC[a].khung; f++) fn(a, d, f, tuThe(a, f, d));
};
const hinh = (g: string, a: string, d: string, f: number) => {
  const P = tuThe(a, f, d);
  return composeFrame(S, { ...LOOKS[g], kiem: null }, P.huong ?? d, a, f, P);
};
/** Số điểm hai hình khác nhau (màu hoặc trống / đặc). */
const khac = (a: any, b: any) => {
  let n = 0;
  for (let i = 0; i < a.data.length; i += 4)
    if ([0, 1, 2, 3].some((k) => a.data[i + k] !== b.data[i + k])) n++;
  return n;
};

describe("hai góc chéo vẽ riêng", () => {
  it("tám hướng đủ vòng; chỉ hướng trái là gương", () => {
    expect(TAM_HUONG).toHaveLength(8);
    expect(new Set(TAM_HUONG.map((h: string[]) => h[0])).size).toBe(8);
    for (const [d, ve, lat] of TAM_HUONG) {
      expect(lat).toBe(d.endsWith("left"));
      expect(ve).toBe(d.replace("left", "right"));
    }
  });
  it("không phải hình cũ dời hay lật: khác hẳn mọi hướng thẳng ở mọi cách dời ngang tới 4 px", () => {
    for (const g of GIOI)
      for (const a of ["idle", "walk", "run", "slash"])
        for (const d of CHEO) {
          const x = hinh(g, a, d, 2);
          for (const t of ["down", "right", "up"])
            for (const goc of [hinh(g, a, t, 2), hinh(g, a, t, 2).flipX()])
              for (let dx = -4; dx <= 4; dx++) {
                const y = new x.constructor(S.W, S.H).blit(goc, dx, 0);
                expect(khac(x, y), `${g} ${a} ${d} / ${t} ${dx}`).toBeGreaterThan(200);
              }
        }
  });
  it("chéo trước thấy hai mắt, chéo sau không thấy mắt nhưng thấy má; mặt quay về bên phải", () => {
    for (const g of GIOI) {
      const lop = (d: string) => frameLayers(S, LOOKS[g], d, "idle", 0, tuThe("idle", 0, d)).parts;
      const mat = lop("down_right").face.layer;
      const cot = new Set<number>();
      for (let y = 0; y < mat.h; y++)
        for (let x = 0; x < mat.w; x++) if (mat.at(x, y) === RAMP.EYE) cot.add(x);
      expect(cot.size).toBe(2);
      // tâm hai mắt lệch sang phải tâm ô đầu
      expect([...cot].reduce((a, b) => a + b, 0) / 2).toBeGreaterThan(S.headR + 6);
      expect(lop("up_right").face.layer.ramp.every((r: number) => r < 0)).toBe(true);
      const da = (d: string) => {
        const im = hinh(g, "idle", d, 0);
        const [r, gr, b] = [0, 8, 16].map((k) => (LOOKS[g].skin[1] >> (16 - k)) & 255);
        let n = 0;
        for (let y = 0; y < 22; y++)
          for (let x = 0; x < S.W; x++) {
            const i = (y * S.W + x) * 4;
            if (im.data[i] === r && im.data[i + 1] === gr && im.data[i + 2] === b) n++;
          }
        return n;
      };
      expect(da("up_right")).toBeGreaterThan(0);
      expect(da("down_right")).toBeGreaterThan(da("up_right") + 8);
    }
  });
  it("vai xoay đúng góc 3/4: hai vai tách nhau trên màn hình, vai phải luôn ở gần, nằm đúng bên", () => {
    for (const d of CHEO) {
      const { armR, armL } = skeleton(S, "nam", d, "idle", 0, tuThe("idle", 0, d));
      const ngang = (armR.sh.x - armL.sh.x) * (d === "up_right" ? 1 : -1);
      // giữa nhìn ngang (khoảng 1 px) và nhìn thẳng (2 lần nửa vai)
      expect(ngang, d).toBeGreaterThan(S.shJX);
      expect(ngang, d).toBeLessThan(S.shJX * 1.7);
      expect(armR.sh.d - armL.sh.d, d).toBeGreaterThan(3);
    }
  });
  it("hai giới chung bảng neo; thân, áo, hài không chạm mép khung ở MỌI động tác, kể cả ra chiêu", () => {
    moi((a, d, f, P) => {
      const v = nhin(P, d);
      const [n, u] = GIOI.map((g) => skeleton(S, g, v, a, f, P));
      expect(u.headAnchor).toEqual(n.headAnchor);
      expect(u.weapon).toEqual(n.weapon);
      for (const g of GIOI) {
        const { parts } = frameLayers(S, LOOKS[g], v, a, f, P);
        for (const lop of ["body", "outfit", "boots"]) {
          const L = parts[lop].layer;
          let cham = 0;
          for (let y = 0; y < S.H; y++) for (const x of [0, S.W - 1]) if (L.at(x, y) >= 0) cham++;
          for (let x = 0; x < S.W; x++) if (L.at(x, 0) >= 0) cham++;
          expect(cham, `${lop} ${g} ${a} ${d} ${f}`).toBe(0);
        }
      }
    });
  });
  it("vòng lặp không giật: đầu dời tối đa 2 px mỗi khung, kiếm giữ một góc", () => {
    for (const a of ["idle", "walk", "run", "meditate"])
      for (const d of CHEO) {
        const n = DONG_TAC[a].khung;
        const J = Array.from({ length: n }, (_, f) => skeleton(S, "nam", d, a, f, tuThe(a, f, d)));
        J.forEach((j, f) => {
          const q = J[(f + 1) % n].headAnchor;
          expect(Math.abs(q.x - j.headAnchor.x), `${a} ${d} ${f}`).toBeLessThanOrEqual(2);
          expect(Math.abs(q.y - j.headAnchor.y), `${a} ${d} ${f}`).toBeLessThanOrEqual(2);
        });
        expect(new Set(J.map((j) => `${j.weapon.ang}${j.weapon.z}`)).size, `${a} ${d}`).toBe(1);
      }
  });
  it("đòn chéo bước đúng hướng mặt: sang phải, và xuống hoặc lên", () => {
    for (const a of ["slash", "cast_thrust", "cast_raise"])
      for (const d of CHEO) {
        const { doi, can = 0 } = tuThe(a, 4, d);
        expect(doi.x + can, `${a} ${d}`).toBeGreaterThan(2);
        expect(d === "down_right" ? doi.y : -doi.y, `${a} ${d}`).toBeGreaterThan(2);
      }
  });
  it("tóc và mặt khác mẫu vẽ đúng hình của chính nó, không lặng lẽ dùng tóc 1 / mặt 1", () => {
    const ve = (l: object, d: string) =>
      Buffer.from(composeFrame(S, { ...LOOKS.nam, ...l }, d, "idle", 0, tuThe("idle", 0, d)).data);
    for (const d of CHEO) expect(ve({ toc: 2 }, d).equals(ve({}, d)), d).toBe(false);
    expect(ve({ mat: 2 }, "down_right").equals(ve({}, "down_right"))).toBe(false);
  });
});

describe("chém chéo (mục 106 điểm 4)", () => {
  it("chéo lên: vệt không chạm đầu, tóc, trâm; phần lớn nằm phía trên hoặc trước mặt; ô không cắt vệt", () => {
    for (const [a, vet] of [
      ["slash", VET_CHEM],
      ["cast_sweep", VET_NIEM],
    ] as [string, Record<string, number>][])
      for (const d of CHEO)
        for (const [k, cu] of Object.entries(vet)) {
          const f = Number(k);
          for (const g of GIOI) {
            const P = tuThe(a, f, d);
            const { parts, J } = frameLayers(S, LOOKS[g], d, a, f, P);
            const fx = vetLen(S, a, cu, J.headAnchor, d);
            expect(fx.cat).toBe(0);
            const dau = [parts.hairBack, parts.hairFront];
            let [n, cham, truoc] = [0, 0, 0];
            for (let y = 0; y < fx.h; y++)
              for (let x = 0; x < fx.w; x++) {
                if (fx.tone[y * fx.w + x] < 0) continue;
                const [px, py] = [x - LEN_LE[0], y - LEN_LE[1]];
                n++;
                if (dau.some((t) => t.layer.at(px - t.x, py - t.y) >= 0)) cham++;
                if (
                  d === "up_right"
                    ? py < J.headAnchor.y || px > J.headAnchor.x
                    : py > J.headAnchor.y
                )
                  truoc++;
              }
            expect(n, `${a} ${d} ${f}`).toBeGreaterThan(20);
            if (d === "up_right") expect(cham, `${a} ${d} ${f} ${g}`).toBe(0);
            expect(truoc / n, `${a} ${d} ${f}`).toBeGreaterThan(0.95);
          }
        }
  });
});

describe("thẻ NV-23 .. NV-26", () => {
  it("không khung nào chạm mép ô (trừ dải đi, đứng, chạy: chỉ xét thân)", () => {
    const { doan, le } = THE_8["NV-26"];
    for (const D of doan)
      for (let f = 0; f < DONG_TAC[D[1]].khung; f++) {
        const o = khung8(D, f, le);
        let n = 0;
        for (let x = 0; x < o.w; x++) n += o.alpha(x, 0) + o.alpha(x, o.h - 1);
        for (let y = 0; y < o.h; y++) n += o.alpha(0, y) + o.alpha(o.w - 1, y);
        expect(n, `${D} ${f}`).toBe(0);
      }
  });
  it("dải và mục manifest trong repo khớp bản sinh; trang duyệt nhận", () => {
    const tam = fs.mkdtempSync(path.join(os.tmpdir(), "nv23-"));
    try {
      writeTamHuong(tam);
      const doc = (d: string) =>
        JSON.parse(fs.readFileSync(path.join(d, "manifest.json"), "utf-8"));
      const that = repo("docs/art/tu-lam");
      const [m, sinh] = [doc(that), doc(tam)];
      const trang = parseManifest(sinh) as { ma: Map<string, any>; loi: string[] };
      expect(trang.loi).toEqual([]);
      for (const ma of Object.keys(THE_8)) {
        expect(m.ma[ma]).toEqual(sinh.ma[ma]);
        for (const t of ["T.png", "hien-tai.png"])
          expect(
            fs.readFileSync(path.join(that, ma, t)).equals(fs.readFileSync(path.join(tam, ma, t))),
          ).toBe(true);
      }
    } finally {
      fs.rmSync(tam, { recursive: true, force: true });
    }
  });
});
