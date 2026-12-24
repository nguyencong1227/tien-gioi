// Ca canh MẪU HIỆU ỨNG CHIÊU tự làm (#1829, 2D-5): khung KIẾM KHÍ `swordbeam` 48x16 vẽ lại ở `client/scripts/gen-assets.mjs` (`drawSwordBeamTuLam`).
// Khung phải thay được thẳng vào atlas mà không sửa `fxSword` của `WorldScene` (cùng cỡ, cùng chiều bay, tông sáng để `setTint` nhuộm ra màu vũ khí, cộng sáng ADD).
// Hình thật (khung `swordbeam` của atlas) ĐÃ đổi sang bản tự làm từ 14/12/2026 (người dùng duyệt KK-01, QUYET_DINH_M3 mục 81).
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import zlib from "node:zlib";
import { beforeAll, describe, expect, it } from "vitest";

interface Img {
  w: number;
  h: number;
  data: Uint8Array;
}
/** Giải mã PNG do `Surface.toPNG` ghi (RGBA 8 bit, lọc 0). */
function decode(b: Buffer): Img {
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
  for (let y = 0; y < h; y++) raw.copy(data, y * w * 4, y * (w * 4 + 1) + 1, (y + 1) * (w * 4 + 1));
  return { w, h, data };
}
const SCRIPT = fileURLToPath(new URL("../scripts/gen-assets.mjs", import.meta.url));
const SCRIPT_TEXT = fs.readFileSync(SCRIPT, "utf-8");
const REPO_DIR = fileURLToPath(new URL("../../docs/art/tu-lam/", import.meta.url));
const hexAt = (p: Img, x: number, y: number) => {
  const i = (y * p.w + x) * 4;
  return (p.data[i]! << 16) | (p.data[i + 1]! << 8) | p.data[i + 2]!;
};
const alphaAt = (p: Img, x: number, y: number) => p.data[(y * p.w + x) * 4 + 3]!;
const WHITE = 0xffffff;
const MID = 0xbfe8ff;
const RIM = 0x6ec6ff;
/** Hai hàng vệt gió (không đối xứng nhau có chủ ý). */
const GIO = [2, 13];

let cu: Img;
let moi: Img;
let sheet: Img;
let dir = "";
beforeAll(() => {
  const xem = fs.mkdtempSync(path.join(os.tmpdir(), "tg-kk-"));
  dir = fs.mkdtempSync(path.join(os.tmpdir(), "tg-kk-duyet-"));
  execFileSync(process.execPath, [SCRIPT, "--xem-thu-tu-lam", xem], { stdio: "pipe" });
  execFileSync(process.execPath, [SCRIPT, "--tu-lam", dir], { stdio: "pipe" });
  cu = decode(fs.readFileSync(path.join(xem, "hu-cu-swordbeam.png")));
  moi = decode(fs.readFileSync(path.join(xem, "hu-moi-swordbeam.png")));
  sheet = decode(fs.readFileSync(path.join(xem, "kiem-khi-truoc-sau.png")));
  fs.rmSync(xem, { recursive: true, force: true });
  return () => fs.rmSync(dir, { recursive: true, force: true });
}, 180_000);

/** Hàng đầu / cuối có điểm ảnh ở cột `x` (bỏ hai hàng vệt gió). */
function span(p: Img, x: number): [number, number] {
  let a = -1;
  let b = -1;
  for (let y = 0; y < p.h; y++) {
    if (GIO.includes(y) || alphaAt(p, x, y) === 0) continue;
    if (a < 0) a = y;
    b = y;
  }
  return [a, b];
}

describe("kiếm khí tự làm (mẫu hiệu ứng chiêu, KK-01)", () => {
  it("cùng khung 48x16 với hình đang dùng, khác hình; khung `swordbeam` THẬT của atlas ĐÃ là bản tự làm (mục 81)", () => {
    expect([cu.w, cu.h]).toEqual([48, 16]);
    expect([moi.w, moi.h]).toEqual([48, 16]);
    expect(Buffer.from(moi.data).equals(Buffer.from(cu.data))).toBe(false);
    expect(SCRIPT_TEXT).toContain('push("swordbeam", drawSwordBeamTuLam());');
    expect(SCRIPT_TEXT).not.toContain('push("swordbeam", drawSwordBeam());');
    // khung trong atlas.png trùng từng điểm ảnh với bản tự làm
    const atlas = JSON.parse(
      fs.readFileSync(path.join(path.dirname(SCRIPT), "../public/assets/atlas.json"), "utf-8"),
    ) as { frames: Record<string, { frame: { x: number; y: number; w: number; h: number } }> };
    const atlasPng = decode(
      fs.readFileSync(path.join(path.dirname(SCRIPT), "../public/assets/atlas.png")),
    );
    const f = atlas.frames.swordbeam!.frame;
    expect([f.w, f.h]).toEqual([moi.w, moi.h]);
    for (let y = 0; y < f.h; y++)
      for (let x = 0; x < f.w; x++)
        for (let c = 0; c < 4; c++)
          expect(atlasPng.data[((f.y + y) * atlasPng.w + f.x + x) * 4 + c], `(${x},${y})`).toBe(
            moi.data[(y * moi.w + x) * 4 + c],
          );
  });

  it("bảng màu ba tông SÁNG (trắng / lam nhạt / lam) để `setTint` nhuộm ra màu vũ khí; độ trong lượng tử hoá (không chuyển màu mịn)", () => {
    const colors = new Set<number>();
    const alphas = new Set<number>();
    for (let y = 0; y < 16; y++)
      for (let x = 0; x < 48; x++) {
        const a = alphaAt(moi, x, y);
        if (!a) continue;
        colors.add(hexAt(moi, x, y));
        alphas.add(a);
      }
    expect([...colors].sort()).toEqual([RIM, MID, WHITE].sort());
    expect(alphas.size).toBeLessThanOrEqual(6);
    expect(Math.min(...alphas)).toBeGreaterThanOrEqual(120);
  });

  it("cùng chiều bay với hình đang dùng: đầu rộng bên PHẢI (mép trước trắng đặc chạm cột 45-46), đuôi nhọn bên trái (cột <= 6 chỉ cao 1-2 điểm)", () => {
    let maxX = 0;
    let minX = 47;
    for (let y = 0; y < 16; y++)
      for (let x = 0; x < 48; x++)
        if (alphaAt(moi, x, y) && !GIO.includes(y)) {
          maxX = Math.max(maxX, x);
          minX = Math.min(minX, x);
        }
    expect(maxX).toBeGreaterThanOrEqual(45);
    expect(maxX).toBeLessThanOrEqual(46);
    expect(minX).toBeLessThanOrEqual(6);
    for (let y = 0; y < 16; y++)
      if (alphaAt(moi, maxX, y)) {
        expect(hexAt(moi, maxX, y)).toBe(WHITE);
        expect(alphaAt(moi, maxX, y)).toBe(255);
      }
    const [a, b] = span(moi, minX);
    expect(b - a).toBeLessThanOrEqual(1);
    // hình đang dùng cũng rộng dần về bên phải
    expect(span(cu, 44)[1] - span(cu, 44)[0]).toBeGreaterThan(span(cu, 10)[1] - span(cu, 10)[0]);
  });

  it("LƯỠI TRĂNG KHUYẾT dẫn đầu: ở cột 39-41 lưỡi cao gần hết khung (>= 14 điểm) trong khi thân khí phía sau (cột 30) chỉ cao <= 10; hai mũi lưỡi cong về sau (cột 46 thấp hơn cột 41)", () => {
    const cao = (x: number) => span(moi, x)[1] - span(moi, x)[0] + 1;
    expect(Math.max(cao(39), cao(40), cao(41))).toBeGreaterThanOrEqual(14);
    expect(cao(30)).toBeLessThanOrEqual(10);
    expect(cao(46)).toBeLessThan(cao(41));
    // thân khí lớn dần đều về phía lưỡi
    expect(cao(12)).toBeLessThan(cao(20));
    expect(cao(20)).toBeLessThan(cao(30));
    // lõi thân trắng đặc
    expect(hexAt(moi, 28, 7)).toBe(WHITE);
    expect(alphaAt(moi, 28, 7)).toBe(255);
  });

  it("đối xứng qua trục bay (hàng y và 15 - y giống nhau) trừ hai hàng vệt gió; đuôi (cột < 15) tan thành ô so le", () => {
    for (let y = 0; y < 8; y++) {
      if (GIO.includes(y)) continue;
      for (let x = 0; x < 48; x++) {
        expect(alphaAt(moi, x, y), `${x},${y}`).toBe(alphaAt(moi, x, 15 - y));
        expect(hexAt(moi, x, y), `${x},${y}`).toBe(hexAt(moi, x, 15 - y));
      }
    }
    let duoi = 0;
    for (let y = 0; y < 16; y++)
      for (let x = 0; x < 15; x++) {
        if (GIO.includes(y) || !alphaAt(moi, x, y)) continue;
        expect((x + (y < 8 ? 7 - y : y - 8)) % 2, `${x},${y}`).toBe(1);
        duoi++;
      }
    expect(duoi).toBeGreaterThanOrEqual(8);
  });

  it("hai vệt gió mảnh đứt quãng (mỗi hàng >= 9 điểm, có khe hở), lệch pha nhau, nằm sau lưỡi", () => {
    const hang = (y: number) => {
      const xs: number[] = [];
      for (let x = 0; x < 36; x++) if (alphaAt(moi, x, y) === 130) xs.push(x);
      return xs;
    };
    const tren = hang(2);
    const duoi = hang(13);
    for (const xs of [tren, duoi]) {
      expect(xs.length).toBeGreaterThanOrEqual(9);
      // đứt quãng: không phải một đoạn liền
      expect(xs[xs.length - 1]! - xs[0]! + 1).toBeGreaterThan(xs.length);
      expect(xs[xs.length - 1]!).toBeLessThan(36);
    }
    expect(tren).not.toEqual(duoi);
    // hình đang dùng không có vệt gió
    expect(alphaAt(cu, 20, 2)).toBe(0);
  });

  it("tờ trước / sau: 6 ô x 2 hàng phóng 6 lần; ô nhuộm cam của bản tự làm có điểm cam sáng (R > B rõ) như trong game", () => {
    expect([sheet.w, sheet.h]).toEqual([(6 * 52 + 2) * 6, (2 * 20 + 2) * 6]);
    // ô cột 1 (nhuộm cam), hàng 1 (tự làm): lõi thân tại (28, 7) của khung
    const x = (4 + 52 + 28) * 6 + 2;
    const y = (4 + 20 + 7) * 6 + 2;
    const i = (y * sheet.w + x) * 4;
    expect(sheet.data[i]!).toBeGreaterThan(sheet.data[i + 2]! + 60);
  });
});

describe("trang duyệt: KK-01 (kiếm khí)", () => {
  interface Entry {
    doi_tuong?: string;
    nhom?: string;
    hien_tai?: { anh: string };
    phuong_an: {
      chu: string;
      anh: string;
      co_goc: number[];
      so_khung: number;
      chu_thich: string;
    }[];
  }
  const read = (d: string) =>
    (
      JSON.parse(fs.readFileSync(path.join(d, "manifest.json"), "utf-8")) as {
        ma: Record<string, Entry>;
      }
    ).ma;

  it("khai đối tượng + hình hiện tại + MỘT phương án T 48x16; T.png = bản tự làm, hien-tai.png = hình đang dùng; chú thích <= 200 ký tự, không chữ Hán", () => {
    const e = read(dir)["KK-01"]!;
    expect(e.doi_tuong).toMatch(/Kiếm khí/);
    expect(e.hien_tai?.anh).toBe("KK-01/hien-tai.png");
    expect(e.phuong_an).toHaveLength(1);
    const t = e.phuong_an[0]!;
    expect([t.chu, t.anh, t.co_goc, t.so_khung]).toEqual(["T", "KK-01/T.png", [48, 16], 1]);
    expect(t.chu_thich.length).toBeLessThanOrEqual(200);
    expect(`${e.doi_tuong}${t.chu_thich}`).not.toMatch(/[\u3400-\u9fff]/);
    const T = decode(fs.readFileSync(path.join(dir, "KK-01", "T.png")));
    const H = decode(fs.readFileSync(path.join(dir, "KK-01", "hien-tai.png")));
    expect(Buffer.from(T.data).equals(Buffer.from(moi.data))).toBe(true);
    expect(Buffer.from(H.data).equals(Buffer.from(cu.data))).toBe(true);
  });

  it("tệp TRONG REPO khớp bản sinh từng byte (sửa hình thì chạy lại `node client/scripts/gen-assets.mjs --tu-lam`)", () => {
    expect(read(REPO_DIR)["KK-01"]).toEqual(read(dir)["KK-01"]);
    for (const f of ["T.png", "hien-tai.png"])
      expect(
        fs
          .readFileSync(path.join(REPO_DIR, "KK-01", f))
          .equals(fs.readFileSync(path.join(dir, "KK-01", f))),
        f,
      ).toBe(true);
  });
});
