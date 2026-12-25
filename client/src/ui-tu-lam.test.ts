// HÌNH GIAO DIỆN TỰ LÀM CHỜ DUYỆT (lô 4 của 137 mã GIU, mục 89, #2381): `client/scripts/giao-dien/ui.mjs` + `gen-ui.mjs` chỉ ghi ra
// TRANG DUYỆT. UI-05 con trỏ kiếm (ĐÃ vào game ở #2840, người dùng duyệt 25/12), UI-09 huy hiệu trạng thái (game vẫn dùng ô chữ tới khi người dùng tick T).
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import zlib from "node:zlib";
import { STATUSES } from "@tien-gioi/shared";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

interface Img {
  w: number;
  h: number;
  data: Uint8Array;
}
/** Giải mã PNG RGBA 8 bit, bộ lọc None (đúng bộ mã hoá `Surface.toPNG`). */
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

const SCRIPT = fileURLToPath(new URL("../scripts/giao-dien/gen-ui.mjs", import.meta.url));
const UI = fileURLToPath(new URL("../scripts/giao-dien/ui.mjs", import.meta.url));
const REPO_TU_LAM = fileURLToPath(new URL("../../docs/art/tu-lam/", import.meta.url));
const SRC = fileURLToPath(new URL(".", import.meta.url));

/** Mã -> [cỡ khung, số khung]. */
const CASES = [
  ["UI-05", 32, 3],
  ["UI-09", 20, 16],
] as const;

let outA: string;
let outB: string;
beforeAll(() => {
  outA = fs.mkdtempSync(path.join(os.tmpdir(), "tg-ui-a-"));
  outB = fs.mkdtempSync(path.join(os.tmpdir(), "tg-ui-b-"));
  for (const d of [outA, outB])
    execFileSync(process.execPath, [SCRIPT, "--tu-lam", d], { stdio: "pipe" });
}, 180_000);
afterAll(() => {
  for (const d of [outA, outB]) fs.rmSync(d, { recursive: true, force: true });
});
type Manifest = { ma: Record<string, { phuong_an: Record<string, unknown>[] }> };
const manifest = (dir: string) =>
  JSON.parse(fs.readFileSync(path.join(dir, "manifest.json"), "utf-8")) as Manifest;
/** Khung thứ `k` (vuông, cạnh `n`) của dải `ma`. */
function khung(ma: string, n: number, k: number): Img {
  const t = decode(fs.readFileSync(path.join(outA, ma, "T.png")));
  const data = new Uint8Array(n * n * 4);
  for (let y = 0; y < n; y++)
    data.set(t.data.subarray((y * t.w + k * n) * 4, (y * t.w + (k + 1) * n) * 4), y * n * 4);
  return { w: n, h: n, data };
}
const px = (p: Img, x: number, y: number) =>
  p.data.subarray((y * p.w + x) * 4, (y * p.w + x) * 4 + 4);
/** Danh sách [id, có hại] đọc từ bảng `TRANG_THAI` của ui.mjs, đúng thứ tự khung. */
const trangThai = () =>
  [...fs.readFileSync(UI, "utf-8").matchAll(/id: "([a-z_]+)",\s*hai: (true|false)/g)].map(
    (m) => [m[1]!, m[2] === "true"] as const,
  );

describe("giao diện tự làm: khung chung (UI-05 / UI-09)", () => {
  it.each(CASES)(
    "%s: dải khung đúng cỡ, tất định, tệp trong repo khớp bản sinh, manifest đúng hợp đồng",
    (ma, n, so) => {
      const a = fs.readFileSync(path.join(outA, ma, "T.png"));
      expect(a.equals(fs.readFileSync(path.join(outB, ma, "T.png")))).toBe(true);
      expect(a.equals(fs.readFileSync(path.join(REPO_TU_LAM, ma, "T.png")))).toBe(true);
      const t = decode(a);
      expect([t.w, t.h]).toEqual([n * so, n]);
      const e = manifest(outA).ma[ma]!;
      expect(e.phuong_an).toHaveLength(1);
      expect(e.phuong_an[0]).toMatchObject({
        chu: "T",
        anh: `${ma}/T.png`,
        co_goc: [n, n],
        so_khung: so,
      });
      expect(String(e.phuong_an[0]!.chu_thich).length).toBeLessThanOrEqual(200);
      expect(manifest(REPO_TU_LAM).ma[ma]).toEqual(e);
    },
  );
  it("UI-09 CHƯA vào game (UI-05 đã vào game ở #2840, xem `con-tro-tu-lam.test.ts`): CSS / mã client không trỏ tới huy hiệu, script TRANG DUYỆT không ghi vào tài sản của game, giữ mã khác của manifest", () => {
    for (const f of [SCRIPT, UI])
      expect(fs.readFileSync(f, "utf-8")).not.toMatch(/client\/public|public\/assets/);
    for (const f of ["style.css", "gd-tulam.css", "ui.ts", "status-badges.ts"])
      expect(fs.readFileSync(path.join(SRC, f), "utf-8")).not.toMatch(/UI-09/);
    const d = fs.mkdtempSync(path.join(os.tmpdir(), "tg-ui-c-"));
    try {
      fs.writeFileSync(
        path.join(d, "manifest.json"),
        JSON.stringify({ phien_ban: 1, ma: { "X-99": { phuong_an: [] } } }),
      );
      execFileSync(process.execPath, [SCRIPT, "--tu-lam", d], { stdio: "pipe" });
      expect(manifest(d).ma["X-99"]).toEqual({ phuong_an: [] });
    } finally {
      fs.rmSync(d, { recursive: true, force: true });
    }
  });
});

describe("UI-05 con trỏ kiếm", () => {
  it("điểm bấm (1, 1) nằm ĐÚNG mũi kiếm ở cả ba trạng thái (đổi trạng thái không lệch chỗ bấm)", () => {
    for (let k = 0; k < 3; k++) {
      const p = khung("UI-05", 32, k);
      expect(px(p, 1, 1)[3]).toBe(255);
      // không có điểm đặc nào khác ở trên / trái mũi quá 1 px viền
      let xMin = 32;
      let yMin = 32;
      for (let y = 0; y < 32; y++)
        for (let x = 0; x < 32; x++)
          if (px(p, x, y)[3]! > 0) {
            xMin = Math.min(xMin, x);
            yMin = Math.min(yMin, y);
          }
      expect([xMin, yMin]).toEqual([0, 0]);
    }
  });
  it("đọc được trên nền sáng LẪN nền tối (có viền sẫm và lõi sáng); ba trạng thái khác nhau: rực vàng / vòng cấm đỏ", () => {
    const dem = (k: number, f: (r: number, g: number, b: number) => boolean) => {
      const p = khung("UI-05", 32, k);
      let n = 0;
      for (let y = 0; y < 32; y++)
        for (let x = 0; x < 32; x++) {
          const [r, g, b, a] = px(p, x, y);
          if (a === 255 && f(r!, g!, b!)) n++;
        }
      return n;
    };
    for (let k = 0; k < 3; k++) {
      expect(dem(k, (r, g, b) => r + g + b < 150)).toBeGreaterThanOrEqual(60);
      expect(dem(k, (r, g, b) => r + g + b > 480)).toBeGreaterThanOrEqual(25);
    }
    const vang = (r: number, g: number, b: number) => r > 190 && g > 130 && b < 120;
    expect(dem(1, vang)).toBeGreaterThanOrEqual(dem(0, vang) + 40);
    const cam = (r: number, g: number, b: number) => r > 200 && g < 120 && b < 110;
    expect(dem(2, cam)).toBeGreaterThanOrEqual(60);
    expect(dem(0, cam)).toBeLessThan(10);
  });
});

describe("UI-09 huy hiệu trạng thái", () => {
  it("phủ MỌI trạng thái không theo hệ của shared (thêm trạng thái mới mà quên hình thì đỏ), cờ có hại khớp shared", () => {
    const co = trangThai();
    expect(co).toHaveLength(16);
    const khongHe = STATUSES.filter((s) => !/^(amp|mark)_/.test(s.id)).map((s) => s.id);
    expect(
      co
        .map(([id]) => id)
        .filter((id) => !/^(amp|mark)_/.test(id))
        .sort(),
    ).toEqual(khongHe.sort());
    for (const [id, hai] of co)
      expect([id, STATUSES.find((s) => s.id === id)?.harmful]).toEqual([id, hai]);
  });
  it("có hại / có lợi phân biệt bằng HÌNH ĐẾ (góc vuông vát với mấu dưới / tròn với mấu trên), không chỉ bằng màu", () => {
    trangThai().forEach(([id, hai], k) => {
      const p = khung("UI-09", 20, k);
      const co = (x: number, y: number) => px(p, x, y)[3] === 255;
      expect([id, co(9, 0), co(9, 19)]).toEqual([id, !hai, hai]);
      expect([id, co(3, 2), co(16, 17)]).toEqual([id, hai, hai]);
    });
  });
  it("mỗi hình một DÁNG riêng: mặt nạ hình (khác màu đế) của hai trạng thái bất kỳ lệch >= 25 điểm", () => {
    const mat = trangThai().map(([, hai], k) => {
      const p = khung("UI-09", 20, k);
      const nen = hai ? ["58,22,26", "38,12,18"] : ["20,52,40", "10,32,25"];
      const m: boolean[] = [];
      for (let y = 4; y < 16; y++)
        for (let x = 4; x < 16; x++) m.push(!nen.includes([...px(p, x, y)].slice(0, 3).join()));
      expect(m.filter(Boolean).length).toBeGreaterThanOrEqual(40);
      return m;
    });
    for (let a = 0; a < mat.length; a++)
      for (let b = a + 1; b < mat.length; b++)
        expect(mat[a]!.filter((v, i) => v !== mat[b]![i]).length).toBeGreaterThanOrEqual(25);
  });
  it("khiên và tụ lực (vòng đồng tâm) khác TÔNG chứ không chỉ khác dáng (góp ý B #2498): khiên lam, tụ lực trắng ngà ấm", () => {
    const tong = (id: string) => {
      const p = khung(
        "UI-09",
        20,
        trangThai().findIndex(([x]) => x === id),
      );
      let s = 0;
      let n = 0;
      for (let y = 4; y < 16; y++)
        for (let x = 4; x < 16; x++) {
          const [r, g, b] = px(p, x, y);
          if (r! + g! + b! < 300) continue; // nền đế
          s += r! - b!;
          n++;
        }
      expect(n).toBeGreaterThanOrEqual(30);
      return s / n;
    };
    expect(tong("shield")).toBeLessThan(-40);
    expect(tong("windup")).toBeGreaterThan(20);
  });
});
