// Áo theo trang bị (NV-03) và hoạt ảnh chém (NV-04) ở trang duyệt, trên nhân vật lớp 40x52 (#2378).
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { ITEMS } from "../../../shared/src/items";
import { AO_TB_MAU, hieuUngAo, MA_AO_TB, OUTFITS_TB } from "./ao-trang-bi.mjs";
import { frameLayers, OUTFITS } from "./compose.mjs";
import { SHEET_ANIMS } from "./gen-avatar.mjs";
import { MARKER, outfitLayer, RAMP } from "./layers.mjs";
import { SIZES, skeleton } from "./rig.mjs";
import { daiChem, khungAo, matAo, NV03_MOI_AO, writeNvTuLam } from "./the-nv.mjs";

const repo = (rel: string) => fileURLToPath(new URL(`../../../${rel}`, import.meta.url));
const S = (SIZES as any).S;
const GIOI = ["nam", "nu"];
const HUONG = ["down", "right", "up"];
/** Mọi điểm [x, y, màu quy ước] của lớp y phục. */
const ao = (id: string, g: string, d: string, a = "idle", f = 0) => {
  const L = (frameLayers as any)(S, matAo(g, id), d, a, f).parts.outfit.layer.paint();
  const o: [number, number, number][] = [];
  for (let y = 0; y < L.h; y++)
    for (let x = 0; x < L.w; x++) if (L.alpha(x, y)) o.push([x, y, L.rgb(x, y)]);
  return o;
};
const dai = (r: string) => (MARKER as any)[(RAMP as any)[r]] as number[];
const dem = (p: [number, number, number][], r: string, loc = (_x: number, _y: number) => true) =>
  p.filter(([x, y, c]) => dai(r).includes(c) && loc(x, y)).length;

describe("áo theo trang bị (NV-03)", () => {
  it("mỗi áo ứng với một món áo CÓ THẬT, không trùng mã y phục theo bậc", () => {
    expect(MA_AO_TB).toEqual(["tho_nhung_bao", "hac_ho_bao", "xich_lan_bao"]);
    for (const id of MA_AO_TB) {
      expect((ITEMS as any[]).find((i) => i.id === id)?.type, id).toBe("equip");
      expect(Object.keys(OUTFITS)).not.toContain(id);
      expect((AO_TB_MAU as any)[id]).toHaveLength(2);
    }
  });

  it.each(MA_AO_TB)(
    "%s: mọi khung, hai giới, ba hướng: có áo, không cụt ở mép trái / phải",
    (id) => {
      for (const g of GIOI)
        for (const d of HUONG)
          for (const [a, n] of Object.entries(SHEET_ANIMS as Record<string, number>))
            for (let f = 0; f < n; f++) {
              const p = ao(id, g, d, a, f);
              expect(p.length, `${g} ${d} ${a} ${f}`).toBeGreaterThan(80);
              // chỉ nét viền mới được chạm cột mép
              for (const [x, , c] of p)
                if (x === 0 || x === S.W - 1)
                  expect(
                    Object.values(MARKER as Record<string, number[]>).some((r) => r[3] === c),
                  ).toBe(true);
            }
    },
  );

  it("Thố Nhung: lông trắng ở cổ, gấu và CỔ TAY; sau lưng có đuôi thỏ", () => {
    for (const g of GIOI) {
      const p = ao("tho_nhung_bao", g, "down");
      const day = Math.max(...p.map((q) => q[1]));
      const J = (skeleton as any)(S, g, "down", "idle", 0);
      expect(dem(p, "WHITE", (_x, y) => y > day - 4)).toBeGreaterThan(20);
      expect(dem(p, "WHITE", (_x, y) => y < J.shC.y + 4)).toBeGreaterThan(20);
      expect(
        dem(p, "WHITE", (x, y) => Math.hypot(x - J.armL.hand.x, y - J.armL.hand.y) < 6),
      ).toBeGreaterThan(8);
      const yW = Math.round(J.waistC.y);
      const duoi = (d: string) =>
        dem(ao("tho_nhung_bao", g, d), "WHITE", (x, y) => {
          const K = (skeleton as any)(S, g, d, "idle", 0);
          return Math.abs(x - Math.round(K.hipC.x)) <= 2 && y >= yW + 3 && y <= yW + 7;
        });
      expect(duoi("up")).toBeGreaterThanOrEqual(16);
    }
  });

  it("Hắc Hổ: vằn vàng THUÔN từ hai sườn vạt (không phải sọc ngang kín), nanh trắng ở vai, đầu hổ vàng ở đai", () => {
    for (const g of GIOI) {
      const p = ao("hac_ho_bao", g, "down");
      const J = (skeleton as any)(S, g, "down", "idle", 0);
      const [y0, y1] = [J.waistC.y + 6, Math.max(...p.map((q) => q[1])) - 3];
      const van = dem(p, "SUB", (_x, y) => y > y0 && y < y1);
      const nen = dem(p, "MAIN", (_x, y) => y > y0 && y < y1);
      expect(van).toBeGreaterThan(30);
      expect(van / (van + nen)).toBeGreaterThan(0.2);
      expect(van / (van + nen)).toBeLessThan(0.65);
      // nét liềm mọc từ sườn trái (nhìn sau lưng): [cách mép, bề dài] từng hàng; đầu vằn đi dần vào giữa thân và nhọn lại
      const lung = ao("hac_ho_bao", g, "up");
      const hang: [number, number][] = [];
      for (let y = Math.ceil(y0) + 1; y < y1; y++) {
        const h = lung.filter((q) => q[1] === y).sort((u, v) => u[0] - v[0]);
        const lo = h[0]![0];
        const nua = h.filter((q) => q[0] < lo + h.length / 2 && dai("SUB").includes(q[2]));
        let n = 0;
        while (n < nua.length && nua[n]![0] === nua[0]![0] + n) n++;
        hang.push(n ? [nua[0]![0] - lo, n] : [-1, 0]);
      }
      const ke = JSON.stringify(hang);
      // mảnh: không hàng nào quá 4 điểm; có hàng nền chen giữa hai vằn
      expect(Math.max(...hang.map((h) => h[1])), ke).toBeLessThanOrEqual(4);
      expect(
        hang.some((h) => h[1] === 0),
        ke,
      ).toBe(true);
      // thân vằn dày ở mép rồi XIÊN vào trong
      expect(
        hang.some(
          ([a, n], i) => n >= 3 && a <= 1 && hang.slice(i + 1, i + 3).some(([b]) => b >= a + 2),
        ),
        ke,
      ).toBe(true);
      // mũi vằn: đúng một điểm, nằm hẳn bên trong
      expect(
        hang.some(([a, n]) => n === 1 && a >= 4),
        ke,
      ).toBe(true);
      expect(dem(p, "WHITE", (_x, y) => y > J.shC.y && y < J.shC.y + 6)).toBeGreaterThanOrEqual(6);
      expect(dem(p, "GOLD", (_x, y) => Math.abs(y - J.waistC.y) < 5)).toBeGreaterThanOrEqual(8);
    }
  });

  it("Xích Lân: vảy ngói SO LE lặp 4 ngang x 6 dọc trên vạt", () => {
    const J = (skeleton as any)(S, "nam", "up", "idle", 0);
    const L = (outfitLayer as any)(S, J, OUTFITS_TB.xich_lan_bao);
    const [cx, yW] = [Math.round(J.hipC.x), Math.round(J.waistC.y)];
    const tone = (x: number, y: number) =>
      L.ramp[y * L.w + x] === RAMP.MAIN ? L.tone[y * L.w + x] : -1;
    let khop = 0;
    let lech = 0;
    let tong = 0;
    for (let y = yW + 6; y < yW + 12; y++)
      for (let x = cx - 5; x <= cx; x++) {
        const t = tone(x, y);
        if (t < 0 || t === 3) continue;
        tong++;
        if (tone(x + 4, y) === t) khop++;
        // dời một hàng vảy (3 px) thì phải dời NGANG 2 mới khớp: so le
        if (tone(x + 2, y + 3) === t) lech++;
      }
    expect(tong).toBeGreaterThan(20);
    expect(khop / tong).toBeGreaterThan(0.7);
    expect(lech / tong).toBeGreaterThan(0.7);
    expect(dem(ao("xich_lan_bao", "nam", "down"), "GOLD")).toBeGreaterThan(15);
  });

  it("hiệu ứng: bốn nhịp khác nhau, mỗi áo một kiểu, không che mặt", () => {
    const J = (skeleton as any)(S, "nam", "down", "idle", 0);
    for (const id of MA_AO_TB) {
      const kh = [0, 1, 2, 3].map((f) => (hieuUngAo as any)(S, id, f));
      const khac = new Set(kh.map((k) => Buffer.from(k.data).toString("base64")));
      expect(khac.size, id).toBe(4);
      for (const k of kh)
        for (let y = 0; y < k.h; y++)
          for (let x = 0; x < k.w; x++)
            if (k.alpha(x, y))
              expect(
                Math.hypot(x - J.headAnchor.x, y - J.headAnchor.y),
                `${id} ${x},${y}`,
              ).toBeGreaterThan(S.headR);
    }
  });
});

describe("thẻ NV-03, NV-04 ở trang duyệt", () => {
  it("khớp bản sinh, giữ mã khác, đúng cỡ khung, ba áo khác nhau", () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "nv-"));
    try {
      fs.writeFileSync(
        path.join(dir, "manifest.json"),
        JSON.stringify({ phien_ban: 1, ma: { "Q-02": { phuong_an: [{ chu: "T" }] } } }),
      );
      writeNvTuLam(dir);
      const doc = (p: string) => JSON.parse(fs.readFileSync(p, "utf-8")).ma;
      const m = doc(path.join(dir, "manifest.json"));
      const real = doc(repo("docs/art/tu-lam/manifest.json"));
      expect(m["Q-02"]).toEqual({ phuong_an: [{ chu: "T" }] });
      for (const [ma, co, n] of [
        ["NV-03", [40, 52], 3 * NV03_MOI_AO],
        ["NV-04", [60, 72], 30],
      ] as const) {
        expect(real[ma], ma).toEqual(m[ma]);
        expect(m[ma].phuong_an).toHaveLength(1);
        expect(m[ma].phuong_an[0]).toMatchObject({ chu: "T", co_goc: co, so_khung: n });
        expect(m[ma].phuong_an[0].chu_thich.length).toBeLessThanOrEqual(200);
        expect(
          fs
            .readFileSync(path.join(dir, ma, "T.png"))
            .equals(fs.readFileSync(repo(`docs/art/tu-lam/${ma}/T.png`))),
          ma,
        ).toBe(true);
      }
    } finally {
      fs.rmSync(dir, { recursive: true, force: true });
    }
    const hinh = MA_AO_TB.map((id) =>
      Buffer.from((khungAo as any)(id, "nam", "down", "idle", 0).data).toString("base64"),
    );
    expect(new Set(hinh).size).toBe(3);
  });

  it("NV-04: mỗi hướng năm khung KHÁC nhau; vệt chỉ có từ khung bổ (3 khung cuối)", () => {
    const d = (daiChem as any)();
    const w = d.w / 30;
    const VET = [0x9fdcff]; // màu gốc của vệt mẫu
    for (let h = 0; h < 6; h++) {
      const kh = new Set<string>();
      for (let f = 0; f < 5; f++) {
        let [s, vet] = ["", 0];
        for (let y = 0; y < d.h; y++)
          for (let x = 0; x < w; x++) {
            const c = d.rgb((h * 5 + f) * w + x, y);
            s += `${c},`;
            if (VET.includes(c)) vet++;
          }
        kh.add(s);
        if (f < 2) expect(vet, `hướng ${h} khung ${f}`).toBe(0);
        if (f === 2) expect(vet, `hướng ${h} khung bổ`).toBeGreaterThan(20);
      }
      expect(kh.size, `hướng ${h}`).toBe(5);
    }
  });
});
