// Chân dung hộp thoại NPC tự vẽ (CD-01..07, #2378): 128x128, nhận ra được từng người, đúng tông màu thân NPC cùng người, thẻ khớp mã nguồn.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { NPCS } from "../../../shared/src/npcs";
import { NPC_PORTRAITS_XIANXIA } from "../../src/npc-portrait";
import { CO } from "./chan-dung-khung.mjs";
import { CHAN_DUNG } from "./chan-dung.mjs";
import { writeChanDung } from "./the-chan-dung.mjs";

const repo = (rel: string) => fileURLToPath(new URL(`../../../${rel}`, import.meta.url));
type Nguoi = { ma: string; id: string; cu: string; ten: string; chu_thich: string; ve: () => any };
const DS = CHAN_DUNG as Nguoi[];
const TRANH = new Map(DS.map((c) => [c.id, c.ve()]));

/** Màu theo sắc độ, độ bão hoà, độ sáng (0..360, 0..1, 0..1). */
function hsl(c: number): [number, number, number] {
  const [r, g, b] = [(c >> 16) & 255, (c >> 8) & 255, c & 255].map((v) => v / 255) as [
    number,
    number,
    number,
  ];
  const [mx, mn] = [Math.max(r, g, b), Math.min(r, g, b)];
  const d = mx - mn;
  const l = (mx + mn) / 2;
  if (d === 0) return [0, 0, l];
  const h = mx === r ? (g - b) / d + (g < b ? 6 : 0) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return [h * 60, d / (1 - Math.abs(2 * l - 1)), l];
}
type Loc = (h: number, s: number, l: number) => boolean;
const BAC: Loc = (_h, s, l) => s < 0.2 && l > 0.62;
const DEN: Loc = (_h, s, l) => s < 0.25 && l < 0.45;
const DA: Loc = (h, s, l) => h > 10 && h < 36 && s > 0.3 && l > 0.35 && l < 0.92;
const VANG: Loc = (h, s, l) => h > 34 && h < 56 && s > 0.5 && l > 0.4;
const DO: Loc = (h, s, l) => (h < 14 || h > 350) && s > 0.45 && l > 0.25 && l < 0.6;
/** Tỉ lệ điểm trong ô [x0, y0, x1, y1] thoả điều kiện màu. */
function ti(id: string, [x0, y0, x1, y1]: number[], loc: Loc): number {
  const s = TRANH.get(id)!;
  let n = 0;
  for (let y = y0!; y <= y1!; y++)
    for (let x = x0!; x <= x1!; x++) if (s.alpha(x, y) && loc(...hsl(s.rgb(x, y)))) n++;
  return n / ((x1! - x0! + 1) * (y1! - y0! + 1));
}
const CAM = [62, 72, 78, 84]; // cằm
const TRAN = [58, 31, 74, 36]; // trán

describe("chân dung hộp thoại tự vẽ (CD-01..07)", () => {
  it("đủ đúng những NPC đang có chân dung trong game, cột 'đang dùng' là đúng tệp", () => {
    expect(Object.fromEntries(DS.map((c) => [c.id, `${c.cu}.png`]))).toEqual(NPC_PORTRAITS_XIANXIA);
    for (const c of DS) expect(NPCS.find((n) => n.id === c.id)?.name, c.ma).toBe(c.ten);
  });

  it.each(DS.map((c) => [c.ma, c.id]))(
    "%s: 128x128, nền trong ở góc trên, vai chạm đáy, ít màu, hai mắt có tròng trắng + con ngươi",
    (_ma, id) => {
      const s = TRANH.get(id)!;
      expect([s.w, s.h]).toEqual([CO, CO]);
      expect(s.alpha(0, 0) + s.alpha(CO - 1, 0)).toBe(0);
      const mau = new Set<number>();
      let dac = 0;
      let day = 0;
      for (let y = 0; y < CO; y++)
        for (let x = 0; x < CO; x++) {
          if (!s.alpha(x, y)) continue;
          expect(s.alpha(x, y)).toBe(255);
          dac++;
          if (y === CO - 1) day++;
          mau.add(s.rgb(x, y));
        }
      expect(dac / CO / CO).toBeGreaterThan(0.45);
      expect(dac / CO / CO).toBeLessThan(0.85);
      expect(day).toBeGreaterThan(110);
      // dải ít bậc: mảng màu pixel gọn, không phải chuyển sắc mịn
      expect(mau.size).toBeLessThan(90);
      for (const o of [
        [53, 44, 63, 49],
        [75, 44, 82, 49],
      ]) {
        expect(ti(id, o, (_h, _s, l) => l > 0.88)).toBeGreaterThan(0.04);
        expect(ti(id, o, (_h, _s, l) => l < 0.12)).toBeGreaterThan(0.12);
      }
      // mặt thoáng: gò má gần là da, không bị tóc / mũ / đồ cầm che
      expect(ti(id, [52, 54, 64, 60], DA)).toBeGreaterThan(0.8);
    },
  );

  it("bảy người khác hẳn nhau (hai lái buôn không còn chung một ảnh)", () => {
    for (const a of DS)
      for (const b of DS) {
        if (a.ma >= b.ma) continue;
        const [s, t] = [TRANH.get(a.id)!, TRANH.get(b.id)!];
        let khac = 0;
        for (let y = 0; y < CO; y++)
          for (let x = 0; x < CO; x++)
            if (s.alpha(x, y) !== t.alpha(x, y) || (s.alpha(x, y) && s.rgb(x, y) !== t.rgb(x, y)))
              khac++;
        expect(khac / CO / CO, `${a.ma} ${b.ma}`).toBeGreaterThan(0.4);
      }
  });

  it("áo cùng sắc với thân NPC tự làm của chính người đó", () => {
    // [sắc áo, dung sai]: nâu, lục, đỏ gạch, tím, ô-liu, lam, tím xám
    const AO: Record<string, [number, number]> = {
      truong_tran: [28, 14],
      duoc_su: [138, 25],
      tho_ren: [8, 14],
      lai_buon: [262, 18],
      tran_uy: [84, 22],
      tram_truong: [203, 18],
      lai_buon_suong: [278, 20],
    };
    for (const [id, [h0, sai]] of Object.entries(AO)) {
      const n = ti(id, [0, 88, 127, 127], (h, s) => s > 0.08 && Math.abs(h - h0) <= sai);
      expect(n, id).toBeGreaterThan(id === "tho_ren" || id === "tran_uy" ? 0.1 : 0.3);
    }
  });

  it("Lâm Thanh Tùng: râu bạc phủ ngực, tóc bạc búi đỉnh đầu, trượng đầu ngọc vàng bên phải", () => {
    expect(ti("truong_tran", CAM, BAC)).toBeGreaterThan(0.6);
    expect(ti("truong_tran", [64, 92, 73, 106], BAC)).toBeGreaterThan(0.5);
    expect(ti("truong_tran", [54, 2, 66, 9], BAC)).toBeGreaterThan(0.6);
    expect(ti("truong_tran", [102, 13, 114, 26], VANG)).toBeGreaterThan(0.6);
  });

  it("Hà lão là BÀ lão: cằm KHÔNG râu, tóc bạc vấn, trâm hạt đỏ sau gáy, linh thảo lục", () => {
    expect(ti("duoc_su", CAM, BAC)).toBeLessThan(0.03);
    expect(
      ti("duoc_su", [60, 60, 78, 74], (h, s, l) => DA(h, s, l) || DO(h, s, l)),
    ).toBeGreaterThan(0.6);
    expect(
      ti("duoc_su", [48, 19, 57, 23], (_h, s, l) => (s < 0.2 && l > 0.55) || l > 0.9),
    ).toBeGreaterThan(0.5);
    expect(
      ti("duoc_su", [18, 24, 22, 28], (h, s, l) => (h < 14 || h > 345) && s > 0.45 && l > 0.35),
    ).toBeGreaterThan(0.3);
    expect(
      ti("duoc_su", [86, 56, 124, 92], (h, s, l) => h > 90 && h < 150 && s > 0.3 && l > 0.4),
    ).toBeGreaterThan(0.25);
  });

  it("Thiết Ngưu: mặt nhẵn, khăn trán trắng ngà trên tóc đen, đầu búa thép góc trái, tạp dề sẫm", () => {
    expect(ti("tho_ren", CAM, DEN)).toBeLessThan(0.15);
    expect(
      ti("tho_ren", [58, 22, 76, 30], (h, s, l) => h > 40 && h < 60 && l > 0.6),
    ).toBeGreaterThan(0.5);
    expect(ti("tho_ren", [50, 12, 74, 20], DEN)).toBeGreaterThan(0.7);
    expect(
      ti("tho_ren", [14, 22, 32, 32], (h, _s, l) => h > 195 && h < 230 && l > 0.4),
    ).toBeGreaterThan(0.6);
    expect(ti("tho_ren", [52, 112, 88, 126], (h, _s, l) => h < 35 && l < 0.4)).toBeGreaterThan(0.7);
  });

  it("Mạc Thông: mũ tím đai vàng, ria đen hai bên mép, xâu tiền vàng bên phải; Phó Quang: nón lá vàng rộng hơn vai mặt, râu xám", () => {
    const TIM: Loc = (h, s) => h > 245 && h < 285 && s > 0.2;
    expect(ti("lai_buon", [48, 10, 80, 20], TIM)).toBeGreaterThan(0.8);
    expect(ti("lai_buon", [60, 63, 86, 68], (_h, _s, l) => l < 0.2)).toBeGreaterThan(0.25);
    for (const id of ["lai_buon", "lai_buon_suong"])
      expect(ti(id, [100, 66, 112, 94], VANG), id).toBeGreaterThan(0.4);
    const NON: Loc = (h, s) => h > 34 && h < 52 && s > 0.3;
    expect(ti("lai_buon_suong", [30, 28, 100, 30], NON)).toBeGreaterThan(0.85);
    expect(ti("lai_buon", [30, 28, 100, 30], NON)).toBeLessThan(0.6);
    expect(
      ti("lai_buon_suong", [62, 73, 76, 82], (_h, s, l) => s < 0.2 && l > 0.25 && l < 0.8),
    ).toBeGreaterThan(0.7);
  });

  it("Lôi Báo: râu quai nón đen, đai mũ thép, mũi giáo thép + tua đỏ bên phải", () => {
    const THEP: Loc = (h, _s, l) => h > 200 && h < 225 && l > 0.4;
    expect(ti("tran_uy", CAM, DEN)).toBeGreaterThan(0.6);
    expect(ti("tran_uy", [54, 25, 78, 30], THEP)).toBeGreaterThan(0.5);
    expect(ti("tran_uy", [105, 14, 112, 28], THEP)).toBeGreaterThan(0.6);
    expect(ti("tran_uy", [102, 34, 114, 44], DO)).toBeGreaterThan(0.5);
  });

  it("Tống Vân Hạc: khăn nho đen đai lam, râu bạc ngắn (không tới ngực), đèn lồng vàng sáng bên phải", () => {
    expect(ti("tram_truong", [48, 4, 78, 18], DEN)).toBeGreaterThan(0.8);
    expect(
      ti("tram_truong", [56, 22, 72, 26], (h, s) => h > 205 && h < 225 && s > 0.3),
    ).toBeGreaterThan(0.6);
    expect(ti("tram_truong", CAM, BAC)).toBeGreaterThan(0.6);
    expect(ti("tram_truong", [94, 34, 114, 57], VANG)).toBeGreaterThan(0.6);
    expect(ti("truong_tran", [94, 34, 114, 57], VANG)).toBeLessThan(0.3);
  });

  it("trán người già có nếp nhăn, thợ rèn trẻ thì không", () => {
    const vet = (id: string) => {
      const s = TRANH.get(id)!;
      let n = 0;
      for (let y = TRAN[1]!; y < TRAN[3]!; y++)
        for (let x = TRAN[0]!; x <= TRAN[2]!; x++)
          if (hsl(s.rgb(x, y))[2] < hsl(s.rgb(x, y + 1))[2] - 0.02) n++;
      return n;
    };
    for (const id of ["truong_tran", "duoc_su", "tram_truong"])
      expect(vet(id), id).toBeGreaterThan(10);
    expect(vet("tho_ren")).toBeLessThan(8);
  });

  it("thẻ và ảnh đã commit đúng bằng đầu ra của mã; ảnh trong game KHÔNG đổi", () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "chan-dung-"));
    try {
      writeChanDung(dir);
      const doc = (d: string) =>
        JSON.parse(fs.readFileSync(path.join(d, "manifest.json"), "utf-8"));
      const [moi, cu] = [doc(dir), doc(repo("docs/art/tu-lam"))];
      expect(Object.keys(moi.ma)).toEqual(DS.map((c) => c.ma));
      for (const c of DS) {
        expect(cu.ma[c.ma]).toEqual(moi.ma[c.ma]);
        expect(c.chu_thich.length).toBeLessThanOrEqual(200);
        for (const f of ["T.png", "hien-tai.png"])
          expect(
            fs
              .readFileSync(repo(`docs/art/tu-lam/${c.ma}/${f}`))
              .equals(fs.readFileSync(path.join(dir, c.ma, f))),
            `${c.ma}/${f} lệch: chạy node client/scripts/npc-tu-lam/the-chan-dung.mjs`,
          ).toBe(true);
      }
    } finally {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  });
});
