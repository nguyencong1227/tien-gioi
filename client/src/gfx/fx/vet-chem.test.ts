// Vệt chém M3 (#1829; điều kiện của A ở #1897): (1) bản GỐC phát ĐÚNG từng lệnh `Graphics` như `fxSlash` trước khi có công tắc (đổi một lệnh là đỏ); (2) `WorldScene.fxSlash`
// chỉ dùng bản tự làm sau `fxTuLam()`; (3) hình học lưỡi trăng ở mô-đun thuần khớp TỪNG điểm ảnh với bản Node của `gen-assets.mjs` (tờ `vet-chem-truoc-sau.png`), không vượt
// tầm / góc quạt của `SKILLS.slash`; (4) bản tự làm vẽ HAI lớp (một tô + một nét), bằng số lớp của bản gốc.
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import zlib from "node:zlib";
import { beforeAll, describe, expect, it } from "vitest";
import { SKILLS } from "@tien-gioi/shared";
import {
  phaTrang,
  planVetChem,
  trongVetChem,
  VET_CHEM_ALPHA,
  VET_CHEM_DAY,
  veVetChemGoc,
  veVetChemTuLam,
  vetChemHinh,
  type VetChemGraphics,
} from "./vet-chem";

type Call = [string, ...unknown[]];
function recorder(): { g: VetChemGraphics; calls: Call[] } {
  const calls: Call[] = [];
  const mk =
    (name: string) =>
    (...a: unknown[]) => {
      calls.push([name, ...a]);
    };
  return {
    calls,
    g: {
      lineStyle: mk("lineStyle"),
      fillStyle: mk("fillStyle"),
      beginPath: mk("beginPath"),
      arc: mk("arc"),
      closePath: mk("closePath"),
      strokePath: mk("strokePath"),
      fillPath: mk("fillPath"),
    },
  };
}
const R = SKILLS.slash.range;
const ARC = SKILLS.slash.arc;
const HALF = ARC / 2;

describe("veVetChemGoc: đúng từng lệnh của fxSlash trước khi có công tắc", () => {
  it.each([
    [0.3, 1, 0xabcdef],
    [-2.1, 1, 0xffffff],
    [2.6, 0.6, 0xff6050],
  ])("góc %f, tỉ lệ %f", (angle, scale, color) => {
    const { g, calls } = recorder();
    veVetChemGoc(g, angle, R, ARC, scale, color);
    const r = R * scale;
    expect(calls).toEqual([
      ["lineStyle", 6 * scale, color, 0.9],
      ["beginPath"],
      ["arc", 0, 0, r * 0.8, angle - HALF, angle + HALF],
      ["strokePath"],
      ["lineStyle", 2, color, 0.5],
      ["beginPath"],
      ["arc", 0, 0, r, angle - HALF * 0.8, angle + HALF * 0.8],
      ["strokePath"],
    ]);
  });
});

describe("WorldScene.fxSlash: bản tự làm chỉ sau công tắc", () => {
  const SRC = fs.readFileSync(
    fileURLToPath(new URL("../../scenes/WorldScene.ts", import.meta.url)),
    "utf-8",
  );
  it("chọn hàm vẽ bằng `fxTuLam()`, truyền tầm / góc từ `SKILLS.slash`; không còn lệnh vẽ cung nằm thẳng trong fxSlash", () => {
    expect(SRC).toMatch(
      /\(fxTuLam\(\) \? veVetChemTuLam : veVetChemGoc\)\(\s*g, angle, range, arc, scale, color\);/,
    );
    expect(SRC).toMatch(/const \{ range, arc \} = SKILLS\.slash;\s*this\.drawSlash\(goc\.x, goc\.y, y, angle, range, arc, scale, color\);/); // prettier-ignore
    expect(SRC.match(/veVetChemTuLam/g)).toHaveLength(2); // import + một chỗ dùng
    const body = SRC.slice(SRC.indexOf("private fxSlash("), SRC.indexOf("private castVisuals("));
    expect(body.length).toBeGreaterThan(200);
    expect(body).not.toMatch(/g\.arc\(|g\.lineStyle\(|g\.fillPath\(/);
  });
  it("hai nơi gọi fxSlash (đòn của mình, đòn người khác) không đổi tham số; đòn quái vẽ theo tầm của loài (mục 128)", () => {
    expect(SRC).toContain(
      "this.fxSlash(this.predX, this.predY, a, this.weaponColorFor(me, 0xffffff), 1, true);",
    );
    expect(SRC).toContain(
      "return this.fxSlash(m.x, m.y, m.angle, this.weaponColorFor(attacker, 0xdfe8f0));",
    );
    expect(SRC).toContain("return this.fxMonSlash(m.x, m.y, m.angle, mon?.monKind);");
    expect(SRC).toMatch(
      /const shift = meleeShift\(mon\?\.monKind\);\s*return this\.melee\.play\(don\.key, m\.x, m\.y, m\.angle, this\.time\.now, shift, don\.art\);/,
    );
    expect(SRC.match(/this\.fxSlash\(/g)).toHaveLength(2);
  });
});

describe("planVetChem: hình học lưỡi trăng", () => {
  it("dày đúng VET_CHEM_DAY ở giữa; hai cung gặp nhau ĐÚNG ở hai mép góc quạt; không điểm nào vượt tầm", () => {
    for (const [angle, scale] of [
      [0, 1],
      [1.1, 1],
      [-2.4, 0.6],
    ] as const) {
      const p = planVetChem(angle, R, ARC, scale)!;
      expect(p.R).toBeCloseTo(R * scale, 9);
      // độ dày dọc trục chém
      const d = Math.hypot(p.cx, p.cy);
      expect(p.R + d - p.r2).toBeCloseTo(VET_CHEM_DAY * scale, 6);
      // đầu mút cung ngoài = đầu mút cung trong
      for (const [a, b] of [
        [p.a0, p.b1],
        [p.a1, p.b0],
      ] as const) {
        expect(p.cx + p.r2 * Math.cos(b)).toBeCloseTo(p.R * Math.cos(a), 6);
        expect(p.cy + p.r2 * Math.sin(b)).toBeCloseTo(p.R * Math.sin(a), 6);
      }
      expect(p.a1 - p.a0).toBeCloseTo(ARC, 9);
      // quét lưới: mọi điểm trong lưỡi nằm trong tầm và trong góc quạt (sai số 1 px ở mũi)
      let n = 0;
      for (let dy = -80; dy <= 80; dy++)
        for (let dx = -80; dx <= 80; dx++) {
          if (!trongVetChem(p, dx + 0.5, dy + 0.5)) continue;
          n++;
          expect(Math.hypot(dx + 0.5, dy + 0.5)).toBeLessThanOrEqual(R * scale + 1e-9);
          let da = Math.atan2(dy + 0.5, dx + 0.5) - angle;
          da = Math.atan2(Math.sin(da), Math.cos(da));
          expect(Math.abs(da)).toBeLessThanOrEqual(HALF + 1 / (R * scale));
        }
      expect(n).toBeGreaterThan(200 * scale * scale);
    }
  });

  it("số liệu hỏng / lưỡi không dựng được -> null (người vẽ lùi về bản gốc)", () => {
    expect(planVetChem(Number.NaN, R, ARC)).toBeNull();
    expect(planVetChem(0, 0, ARC)).toBeNull();
    expect(planVetChem(0, R, ARC, 0)).toBeNull();
    expect(planVetChem(0, R, Math.PI * 1.2)).toBeNull();
    // góc quạt hẹp tới mức "mũi tên" của cung nhỏ hơn độ dày
    expect(planVetChem(0, R, 0.2)).toBeNull();
    expect(vetChemHinh(64, HALF, 11).d).toBeGreaterThan(0);
  });
});

describe("veVetChemTuLam: hai lớp trên cùng một Graphics", () => {
  it("một đa giác tô (cung ngoài thuận + cung trong ngược, khép kín) + một nét mép ngoài sáng; không lệnh nào khác", () => {
    const { g, calls } = recorder();
    veVetChemTuLam(g, 0.3, R, ARC, 1, 0x3366cc);
    const p = planVetChem(0.3, R, ARC, 1)!;
    expect(calls).toEqual([
      ["fillStyle", 0x3366cc, VET_CHEM_ALPHA],
      ["beginPath"],
      ["arc", 0, 0, p.R, p.a0, p.a1],
      ["arc", p.cx, p.cy, p.r2, p.b0, p.b1, true],
      ["closePath"],
      ["fillPath"],
      ["lineStyle", 2, phaTrang(0x3366cc, 0.6), 1],
      ["beginPath"],
      ["arc", 0, 0, p.R - 1, p.a0, p.a1],
      ["strokePath"],
    ]);
    // số lớp vẽ (tô + nét) bằng bản gốc
    const paints = (c: Call[]) => c.filter(([n]) => n === "fillPath" || n === "strokePath").length;
    const goc = recorder();
    veVetChemGoc(goc.g, 0.3, R, ARC, 1, 0x3366cc);
    expect(paints(calls)).toBe(paints(goc.calls));
    expect(paints(calls)).toBe(2);
  });

  it("mép sáng: pha về trắng nhưng giữ sắc (trắng vẫn trắng); đòn quái 0,6 lần thu cả nét mép", () => {
    expect(phaTrang(0xffffff, 0.6)).toBe(0xffffff);
    expect(phaTrang(0xff6050, 0.6)).toBe(0xffbfb9);
    const { g, calls } = recorder();
    veVetChemTuLam(g, 2.6, R, ARC, 0.6, 0xff6050);
    expect(calls[6]).toEqual(["lineStyle", 2 * 0.6, 0xffbfb9, 1]);
  });

  it("không dựng được lưỡi thì vẽ bản gốc (không để trống)", () => {
    const a = recorder();
    const b = recorder();
    veVetChemTuLam(a.g, 0, R, 0.2, 1, 0xffffff);
    veVetChemGoc(b.g, 0, R, 0.2, 1, 0xffffff);
    expect(a.calls).toEqual(b.calls);
    expect(a.calls.length).toBe(8);
  });
});

describe("một nguồn sự thật: lưỡi của mô-đun TS trùng từng điểm ảnh với bản Node (gen-assets.mjs)", () => {
  const SCRIPT = fileURLToPath(new URL("../../../scripts/gen-assets.mjs", import.meta.url));
  const K = 4;
  const C = 152;
  let sheet: { w: number; h: number; data: Uint8Array };
  beforeAll(() => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "tg-vet-chem-khop-"));
    execFileSync(process.execPath, [SCRIPT, "--xem-thu-tu-lam", dir], { stdio: "pipe" });
    const b = fs.readFileSync(path.join(dir, "vet-chem-truoc-sau.png"));
    fs.rmSync(dir, { recursive: true, force: true });
    const idat: Buffer[] = [];
    for (let off = 8; off < b.length;) {
      const len = b.readUInt32BE(off);
      if (b.toString("ascii", off + 4, off + 8) === "IDAT")
        idat.push(b.subarray(off + 8, off + 8 + len));
      off += 12 + len;
    }
    const w = b.readUInt32BE(16);
    const h = b.readUInt32BE(20);
    const raw = zlib.inflateSync(Buffer.concat(idat));
    const data = new Uint8Array(w * h * 4);
    for (let y = 0; y < h; y++)
      raw.copy(data, y * w * 4, y * (w * 4 + 1) + 1, (y + 1) * (w * 4 + 1));
    sheet = { w, h, data };
  }, 60000);

  // các ô của hàng "tự làm" trong tờ: [cột, góc, tỉ lệ, màu nền]
  it.each([
    [0, 0, 1, 0x23262c],
    [1, -0.9, 1, 0x23262c],
    [2, 1.57, 1, 0x23262c],
    [4, 2.6, 0.6, 0x6f9a55],
  ])("ô %i (góc %f, tỉ lệ %f)", (c, angle, scale, bg) => {
    const p = planVetChem(angle, R, ARC, scale)!;
    const x0 = 2 + c * C;
    const y0 = 2 + 1 * C;
    const ox = x0 + (C - 2) / 2;
    const oy = y0 + (C - 2) / 2;
    let on = 0;
    let lech = 0;
    for (let y = y0; y < y0 + C - 2; y++)
      for (let x = x0; x < x0 + C - 2; x++) {
        const dx = x + 0.5 - ox;
        const dy = y + 0.5 - oy;
        if (Math.abs(dx) <= 4 && Math.abs(dy) <= 6) continue; // chấm người chém ở tâm
        const i = (y * K * sheet.w + x * K) * 4;
        const col = (sheet.data[i]! << 16) | (sheet.data[i + 1]! << 8) | sheet.data[i + 2]!;
        const node = col !== bg;
        const ts = trongVetChem(p, dx, dy);
        if (ts) on++;
        if (node !== ts) lech++;
      }
    expect(on).toBeGreaterThan(150 * scale * scale);
    expect(lech).toBe(0);
  });
});
