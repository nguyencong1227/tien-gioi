// MẪU ĐẦU RỒNG / ĐẦU RẮN (mục 106 điểm 5, #2986) ở `client/scripts/hieu-ung/dau-mau.mjs`: chỉ lên trang duyệt, chưa vào game.
// Kiểm: tấm trong repo khớp bản sinh, không cụt mép, miệng há ra thật, và cỡ TRONG GAME vẫn thấy mắt, răng, sừng (lý do phải vẽ lại).
import fs from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

interface Khung {
  w: number;
  h: number;
  data: Uint8ClampedArray;
}
type Mau = Record<string, number[]>;
const { decodePNG } = (await import(
  /* @vite-ignore */ new URL("../scripts/avatar/surface.mjs", import.meta.url).href
)) as { decodePNG: (b: Buffer) => { w: number; h: number; data: Uint8Array } };
const m = (await import(
  /* @vite-ignore */ new URL("../scripts/hieu-ung/dau-mau.mjs", import.meta.url).href
)) as {
  DAU_MAU: Record<string, { ten: string; chu_thich: string; ve: (k: number) => Khung }>;
  MAU_W: number;
  MAU_H: number;
  MAU_KHUNG: number;
  RONG_VANG: Mau;
  RONG_BANG: Mau;
  RAN_LUC: Mau;
  RAN_LUA: Mau;
};
const REPO = fileURLToPath(new URL("../../docs/art/tu-lam/", import.meta.url));
const MA = ["DM-01", "DM-02"];
/** Khung 0 (miệng gần khép) và 4 (há hết). */
const khung = new Map(MA.map((ma) => [ma, [0, 4].map((k) => m.DAU_MAU[ma]!.ve(k))] as const));
/** Đếm điểm đặc có màu thuộc `ds` trong các cột [x0, x1). */
function dem(f: Khung, ds: number[], x0: number, x1: number) {
  let n = 0;
  for (let y = 0; y < f.h; y++)
    for (let x = x0; x < x1; x++) {
      const i = (y * f.w + x) * 4;
      const c = (f.data[i]! << 16) | (f.data[i + 1]! << 8) | f.data[i + 2]!;
      if (f.data[i + 3] && ds.includes(c)) n++;
    }
  return n;
}

describe("mẫu đầu rồng, đầu rắn", () => {
  it("tấm trong repo khớp bản sinh, thẻ khai đủ và có ảnh hình cũ để so", () => {
    const manifest = JSON.parse(fs.readFileSync(`${REPO}manifest.json`, "utf-8"));
    expect(Object.keys(m.DAU_MAU)).toEqual(MA);
    for (const ma of MA) {
      const the = manifest.ma[ma];
      const p = the.phuong_an[0];
      expect([the.doi_tuong, p.chu_thich]).toEqual([m.DAU_MAU[ma]!.ten, m.DAU_MAU[ma]!.chu_thich]);
      expect(p.chu_thich.length).toBeLessThanOrEqual(200);
      expect([p.co_goc, p.so_khung]).toEqual([[m.MAU_W, m.MAU_H], m.MAU_KHUNG]);
      expect(fs.existsSync(REPO + the.hien_tai.anh)).toBe(true);
      const tam = decodePNG(fs.readFileSync(REPO + p.anh));
      expect([tam.w, tam.h]).toEqual([m.MAU_W * m.MAU_KHUNG, m.MAU_H]);
      for (const [i, k] of [0, 4].entries()) {
        const f = khung.get(ma)![i]!;
        let lech = 0;
        for (let y = 0; y < f.h; y++)
          for (let x = 0; x < f.w * 4; x++)
            if (tam.data[(y * tam.w + k * f.w) * 4 + x] !== f.data[y * f.w * 4 + x]) lech++;
        expect(lech, `${ma} khung ${k}`).toBe(0);
      }
    }
  });

  it("không khung nào bị mép tấm cắt cụt", () => {
    for (const [ma, fs_] of khung)
      for (const f of fs_) {
        let mep = 0;
        for (let x = 0; x < f.w; x++)
          for (const y of [0, f.h - 1]) mep += f.data[(y * f.w + x) * 4 + 3]! ? 1 : 0;
        for (let y = 0; y < f.h; y++)
          for (const x of [0, f.w - 1]) mep += f.data[(y * f.w + x) * 4 + 3]! ? 1 : 0;
        expect(mep, ma).toBe(0);
      }
  });

  it("miệng há ra thật ở cả đầu lớn lẫn đầu cỡ trong game", () => {
    for (const [ma, P] of [
      ["DM-01", m.RONG_VANG],
      ["DM-02", m.RAN_LUC],
    ] as const) {
      const [khep, ha] = khung.get(ma)!;
      for (const [x0, x1] of [
        [0, 180],
        [180, m.MAU_W],
      ] as const)
        expect(dem(ha!, P.mieng!, x0, x1), `${ma} ${x0}`).toBeGreaterThan(
          dem(khep!, P.mieng!, x0, x1) * 2.4,
        );
    }
  });

  it("cỡ trong game vẫn đọc được: mắt, răng, và sừng (rồng) hoặc hoa văn cổ (rắn)", () => {
    const rong = khung.get("DM-01")![1]!;
    const ran = khung.get("DM-02")![1]!;
    const nho = (f: Khung, ds: number[]) => dem(f, ds, 180, m.MAU_W);
    expect(nho(rong, m.RONG_BANG.mat!.slice(1)), "mắt rồng").toBeGreaterThanOrEqual(5);
    expect(nho(rong, m.RONG_BANG.sung!), "sừng (đủ hai chiếc)").toBeGreaterThanOrEqual(130);
    expect(nho(rong, m.RONG_BANG.rang!.slice(1)), "răng rồng").toBeGreaterThanOrEqual(3);
    expect(nho(ran, m.RAN_LUA.mat!.slice(1)), "mắt rắn").toBeGreaterThanOrEqual(5);
    expect(nho(ran, m.RAN_LUA.hoa!), "hoa văn").toBeGreaterThanOrEqual(120);
    expect(nho(ran, m.RAN_LUA.rang!), "nanh").toBeGreaterThanOrEqual(12);
  });
});
