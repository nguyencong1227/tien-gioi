// Bộ sinh gói phiên bản 2 cho đủ mọi món (mục 108, #2985): đọc được mọi tên tệp của gói đang chạy, vẽ đúng món khi gộp nhiều món một lượt, và không để hình vẽ lại chưa duyệt lọt vào gói.
import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
// @ts-expect-error mô-đun .mjs không có khai báo kiểu
import * as V from "./goi-v2.mjs";
// @ts-expect-error mô-đun .mjs không có khai báo kiểu
import * as D from "./goi-v2-du.mjs";
// @ts-expect-error mô-đun .mjs không có khai báo kiểu
import { decodePNG, Surface } from "./surface.mjs";

type Hinh = { w: number; h: number; data: Uint8Array; toPNG(): Buffer; toPNGBang(): Buffer };
type Mon = { tep: string; lop: string };
const THU = new URL("../../../docs/art/ngoai-hinh/thu-v2/40x52/", import.meta.url);
const thu = (ten: string): Hinh => decodePNG(fs.readFileSync(new URL(ten, THU)));
const game = (ten: string): Hinh => decodePNG(fs.readFileSync(path.join(D.GOI_GAME, ten)));
const ds: string[] = D.dsGame();
/** Số điểm ảnh khác nhau; điểm trong suốt coi như một. */
const khac = (a: Hinh, b: Hinh) => {
  if (a.w !== b.w || a.h !== b.h) return Infinity;
  let n = 0;
  for (let i = 0; i < a.data.length; i += 4) {
    if (!a.data[i + 3] && !b.data[i + 3]) continue;
    if ([0, 1, 2, 3].some((k) => a.data[i + k] !== b.data[i + k])) n++;
  }
  return n;
};

describe("gói phiên bản 2 đủ mọi món", () => {
  it("biết cách vẽ MỌI tệp của gói đang chạy; tên lạ thì báo chứ không đoán", () => {
    expect(ds.length).toBeGreaterThan(300);
    expect(ds.filter((f) => !D.cachVe(f))).toEqual([]);
    for (const la of ["pet-1.png", "outfit-dao_bao.png", "hair-1.png", "hat-1.webp"]) expect(D.cachVe(la)).toBeNull(); // prettier-ignore
  });

  it("chia lượt: mỗi tờ lưới khung đúng MỘT lần, một lượt không có hai món cùng lớp", () => {
    for (const g of ["nam", "nu"]) {
      const luot: Mon[][] = D.chiaLuot(ds, g);
      const co = luot.flat().map((c) => c.tep);
      expect([...co].sort()).toEqual(ds.filter((f) => f.endsWith(`-${g}.png`)));
      for (const l of luot) expect(new Set(l.map((c) => c.lop)).size).toBe(l.length);
    }
  });

  it("gộp nhiều món một lượt vẫn ra đúng tờ của từng món (so với gói thử vẽ riêng)", () => {
    const luot: Mon[][] = D.chiaLuot(ds, "nam");
    for (const tep of ["body-nam.png", "boots-1-nam.png", "outfit-dao_bao-nam.png"]) {
      const l = luot.find((x) => x.some((c) => c.tep === tep))!;
      const { lop } = l.find((c) => c.tep === tep)!;
      const to = V.toThan(D.lookCua(l, "nam"), [lop], "co_ban")[lop] as Hinh;
      expect(khac(to, thu(tep)), tep).toBe(0);
    }
    for (const tep of ["hair-1-back.png", "hair-1-front.png", "face-1.png", "weapon-1.png"])
      expect(khac(D.cachVe(tep).ve(), thu(tep)), tep).toBe(0);
  });

  it("món vẽ lại khác tờ đang trong game thì bị báo, món khớp thì không", () => {
    const luoi = ["outfit-7-nu.png", "cloak-3-nu.png", "accessory-5-nu.png", "boots-3-nu.png"];
    const dau = ["hair-3-back.png", "face-9.png", "hat-2.png", "weapon-4.png"];
    expect(D.lechNguon(luoi, "nu", game)).toEqual([]);
    expect(D.lechNguon(dau, "chung", game)).toEqual([]);
    /** Tờ game giả: đổi màu mọi điểm của đúng một tệp. */
    const sua = (ten: string) => (tep: string) => {
      const im = game(tep);
      if (tep === ten) for (let i = 0; i < im.data.length; i += 4) im.data[i]! ^= 64;
      return im;
    };
    for (const t of luoi) expect(D.lechNguon(luoi, "nu", sua(t))).toEqual([t]);
    for (const t of dau) expect(D.lechNguon(dau, "chung", sua(t))).toEqual([t]);
  });

  it("PNG bảng màu giữ nguyên từng điểm và nhẹ hơn; quá 256 màu thì lùi về RGBA", () => {
    const im = game("outfit-7-nam.png");
    const bang = im.toPNGBang();
    expect(khac(decodePNG(bang), im)).toBe(0);
    expect(bang.length).toBeLessThan(im.toPNG().length * 0.85);
    const nhieu = new Surface(20, 20) as Hinh;
    for (let i = 0; i < 400; i++) nhieu.data.set([i & 255, i >> 8, 7, 255], i * 4);
    expect(khac(decodePNG(nhieu.toPNGBang()), nhieu)).toBe(0);
  });

  it("số đo cắt lề: hộp bao từng ô cộng 12 byte thư mục mỗi ô", () => {
    const im = new Surface(20, 10) as Hinh;
    for (const [x, y] of [[2, 3], [5, 4]]) im.data[(y! * 20 + x!) * 4 + 3] = 255; // prettier-ignore
    expect(D.byteCat(im, 10, 10)).toBe(4 * 2 + 12 * 2);
  });
});
