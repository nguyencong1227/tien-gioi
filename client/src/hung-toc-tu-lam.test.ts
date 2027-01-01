// HÙNG TỘC TỰ LÀM CHỜ DUYỆT (Q-61..67, #2556): `client/scripts/quai-tu-lam/hung.mjs` vẽ, `gen-assets.mjs` chỉ xuất ra TRANG DUYỆT (`--tu-lam`) và ảnh
// thử (`--xem-thu-tu-lam`: `hung-moi-*`). Game KHÔNG đổi: bảy loài vẫn mượn khung Hắc Hổ qua `art` cho tới khi người dùng tick T.
import { execFileSync } from "node:child_process";
import crypto from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import zlib from "node:zlib";
import { MONSTERS } from "@tien-gioi/shared";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

interface Img {
  w: number;
  h: number;
  data: Uint8Array;
}
/** Giải mã PNG RGBA 8 bit, bộ lọc None (đúng bộ mã hoá của `gen-assets.mjs`). */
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
const url = (p: string) => fileURLToPath(new URL(p, import.meta.url));
const SCRIPT = url("../scripts/gen-assets.mjs");
const REPO_TU_LAM = url("../../docs/art/tu-lam/");
const sha = (p: Img) => crypto.createHash("sha256").update(p.data).digest("hex");
interface Loai {
  ma: string;
  ten: string;
  w: number;
  h: number;
  muon: string;
  nhuom: number;
}
// nạp qua biến: tệp `.mjs` không có khai báo kiểu
const HUNG: string = "../scripts/quai-tu-lam/hung.mjs";
const { HUNG_TU_LAM } = (await import(/* @vite-ignore */ new URL(HUNG, import.meta.url).href)) as {
  HUNG_TU_LAM: Record<string, Loai>;
};
const IDS = Object.keys(HUNG_TU_LAM);

let img: Record<string, Img>;
let out: string;
let lang: Record<string, Img>;
beforeAll(() => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "tg-hung-"));
  out = fs.mkdtempSync(path.join(os.tmpdir(), "tg-hung-out-"));
  execFileSync(process.execPath, [SCRIPT, "--xem-thu-tu-lam", dir], { stdio: "pipe" });
  execFileSync(process.execPath, [SCRIPT, "--tu-lam", out], { stdio: "pipe" });
  img = {};
  for (const f of fs.readdirSync(dir))
    if (f.startsWith("hung-moi-"))
      img[f.slice(9).replace(/\.png$/, "")] = decode(fs.readFileSync(path.join(dir, f)));
  fs.rmSync(dir, { recursive: true, force: true });
  // khung Hắc Hổ đang dùng trong game, cắt từ atlas chính
  const frames = (
    JSON.parse(fs.readFileSync(url("../public/assets/atlas.json"), "utf-8")) as {
      frames: Record<string, { frame: { x: number; y: number; w: number; h: number } }>;
    }
  ).frames;
  const sheet = decode(fs.readFileSync(url("../public/assets/atlas.png")));
  lang = {};
  for (const id of ["lang", "ho"]) {
    const f = frames[`mon-${id}-0`]!.frame;
    const data = new Uint8Array(f.w * f.h * 4);
    for (let y = 0; y < f.h; y++) {
      const src = ((f.y + y) * sheet.w + f.x) * 4;
      data.set(sheet.data.subarray(src, src + f.w * 4), y * f.w * 4);
    }
    lang[id] = { w: f.w, h: f.h, data };
  }
}, 180_000);
afterAll(() => fs.rmSync(out, { recursive: true, force: true }));

const moi = (id: string, b = 0) => img[`${id}-${b}`]!;
const solid = (p: Img, x: number, y: number) => p.data[(y * p.w + x) * 4 + 3] === 255;
type Mau = (r: number, g: number, b: number) => boolean;
type O = [number, number, number, number];
function dem(p: Img, f: Mau, [x0, x1, y0, y1] = [0, p.w, 0, p.h]): number {
  let n = 0;
  for (let y = y0; y < y1; y++)
    for (let x = x0; x < x1; x++) {
      const i = (y * p.w + x) * 4;
      if (p.data[i + 3] === 255 && f(p.data[i]!, p.data[i + 1]!, p.data[i + 2]!)) n++;
    }
  return n;
}
const dung =
  (c: number): Mau =>
  (r, g, b) =>
    r === c >> 16 && g === ((c >> 8) & 255) && b === (c & 255);
function hangChan(p: Img): number {
  for (let y = p.h - 1; y >= 0; y--) for (let x = 0; x < p.w; x++) if (solid(p, x, y)) return y;
  return -1;
}

describe("Hùng tộc tự làm: khung chung (Q-61..67)", () => {
  it("đủ MỌI quái thường Hùng tộc đang mượn hình, `muon` / `nhuom` khớp `art` thật của game (dữ liệu đổi mà ô 'hiện tại' cũ thì đỏ)", () => {
    const dau = MONSTERS.findIndex((m) => m.id === "hung_au");
    const cuoi = MONSTERS.findIndex((m) => m.id === "ho_au");
    const that = MONSTERS.slice(dau, cuoi).map((m) => [m.id, m.name, m.art?.like, m.art?.tint]);
    expect(IDS.map((id) => [id, ...bon(id)])).toEqual(that);
    function bon(id: string) {
      const v = HUNG_TU_LAM[id]!;
      return [v.ten, v.muon, v.nhuom];
    }
  });
  it("mã liên tiếp Q-61..Q-67, theo thứ tự MONSTERS", () => {
    expect(IDS.map((id) => HUNG_TU_LAM[id]!.ma)).toEqual(
      Array.from({ length: 7 }, (_, i) => `Q-${61 + i}`),
    );
  });
  it.each(IDS)(
    "%s: cùng CỠ khung với hình đang mượn, đường chân lệch <= 2 px, không chạm mép, hai nhịp khác nhau rõ",
    (id) => {
      const goc = lang[HUNG_TU_LAM[id]!.muon]!;
      for (const b of [0, 1]) {
        const p = moi(id, b);
        expect([p.w, p.h]).toEqual([goc.w, goc.h]);
        expect(Math.abs(hangChan(p) - hangChan(goc))).toBeLessThanOrEqual(2);
        for (let y = 0; y < p.h; y++) expect(solid(p, 0, y) || solid(p, p.w - 1, y)).toBe(false);
        for (let x = 0; x < p.w; x++) expect(solid(p, x, 0) || solid(p, x, p.h - 1)).toBe(false);
        expect(dem(p, (r, g, bb) => r + g + bb < 140)).toBeGreaterThan(30); // viền tối
      }
      const [a, c] = [moi(id, 0), moi(id, 1)];
      let khac = 0;
      for (let i = 0; i < a.data.length; i += 4)
        if (a.data[i] !== c.data[i] || a.data[i + 3] !== c.data[i + 3]) khac++;
      expect(khac).toBeGreaterThanOrEqual(150);
    },
  );
  it("bảy loài là bảy hình khác nhau", () => {
    expect(new Set(IDS.map((id) => sha(moi(id)))).size).toBe(7);
  });
  it.each(IDS)(
    "%s: trang duyệt có T.png hai nhịp, ô hiện tại = khung đang mượn nhân màu, manifest khai đủ thẻ mới, tệp trong repo khớp bản sinh",
    (id) => {
      const v = HUNG_TU_LAM[id]!;
      const t = decode(fs.readFileSync(path.join(out, v.ma, "T.png")));
      expect([t.w, t.h]).toEqual([v.w * 2, v.h]);
      for (const b of [0, 1])
        for (let y = 0; y < v.h; y++)
          expect(
            Buffer.from(
              t.data.subarray((y * t.w + b * v.w) * 4, (y * t.w + (b + 1) * v.w) * 4),
            ).equals(Buffer.from(moi(id, b).data.subarray(y * v.w * 4, (y + 1) * v.w * 4))),
          ).toBe(true);
      const ht = decode(fs.readFileSync(path.join(out, v.ma, "hien-tai.png")));
      const goc = lang[v.muon]!;
      const nhuom = [v.nhuom >> 16, (v.nhuom >> 8) & 255, v.nhuom & 255, 255];
      const mong = goc.data.map((x, i) => Math.round((x * nhuom[i % 4]!) / 255));
      expect(Buffer.from(ht.data).equals(Buffer.from(mong))).toBe(true);
      // bộ này chỉ sinh phương án T; U (nhiều khung, mục 97) do `quai-khung.test.ts` kiểm
      const doc = (d: string) => {
        const e = (
          JSON.parse(fs.readFileSync(path.join(d, "manifest.json"), "utf-8")) as {
            ma: Record<string, { phuong_an: { chu: string }[] }>;
          }
        ).ma[v.ma]!;
        return { ...e, phuong_an: e.phuong_an.filter((p) => p.chu !== "U") };
      };
      expect(doc(out)).toMatchObject({
        doi_tuong: v.ten,
        nhom: "Q",
        hien_tai: { anh: `${v.ma}/hien-tai.png` },
        phuong_an: [{ chu: "T", anh: `${v.ma}/T.png`, co_goc: [v.w, v.h], so_khung: 2 }],
      });
      expect(doc(REPO_TU_LAM)).toEqual(doc(out));
      for (const f of ["T.png", "hien-tai.png"])
        expect(
          fs
            .readFileSync(path.join(REPO_TU_LAM, v.ma, f))
            .equals(fs.readFileSync(path.join(out, v.ma, f))),
        ).toBe(true);
    },
  );
  // gói `atlas-mot_*` là bản NHIỀU KHUNG đã duyệt (#2824), canh ở `dong-goi.test.ts`; `atlas-thap_*` lấy khung từ chính bản đó, canh ở `mon-low-packs.test.ts` (#3720); bản hai nhịp (T) thì chưa
  it("bản hai nhịp CHƯA vào game: ngoài gói nhiều khung, không atlas nào có khung riêng của bảy loài", () => {
    const packs = url("../public/packs/");
    const tep = [
      url("../public/assets/atlas.json"),
      ...fs
        .readdirSync(packs)
        .filter((d) => !/^atlas-(mot|thap)_/.test(d))
        .map((d) => path.join(packs, d, "atlas.json")),
    ].filter((f) => fs.existsSync(f));
    for (const f of tep) {
      const a = JSON.parse(fs.readFileSync(f, "utf-8")) as { frames: Record<string, unknown> };
      for (const id of IDS)
        expect(Object.keys(a.frames).filter((k) => k.startsWith(`mon-${id}-`))).toEqual([]);
    }
  });
});
describe("Hùng tộc tự làm: nét riêng từng loài", () => {
  const MIENG = dung(0x6a1420);
  const VUOT = dung(0xf0e4c8);
  const cot = (p: Img, f: Mau) => {
    let xa = -1;
    for (let x = 0; x < p.w; x++) if (dem(p, f, [x, x + 1, 0, p.h])) xa = x;
    return xa;
  };
  it("Hùng Ấu: chỏm tuyết trên đầu, nhịp 2 há miệng và vung vuốt ra trước", () => {
    for (const b of [0, 1])
      expect(
        dem(moi("hung_au", b), (r, g, bb) => r > 215 && g > 230 && bb > 240, [14, 32, 1, 12]),
      ).toBeGreaterThanOrEqual(12);
    const [a, c] = [moi("hung_au", 0), moi("hung_au", 1)];
    expect(dem(a, MIENG)).toBe(0);
    expect(dem(c, MIENG)).toBeGreaterThanOrEqual(6);
    expect(cot(c, VUOT) - cot(a, VUOT)).toBeGreaterThanOrEqual(6);
  });
  it("Hắc Hùng: đứng thẳng (cao hơn rộng), khoang ngực trắng, khói thở LỚN DẦN", () => {
    const khoi = (b: number) => {
      const p = moi("hung_non", b);
      let n = 0;
      for (let i = 3; i < p.data.length; i += 4)
        if (p.data[i]! > 0 && p.data[i]! < 255 && p.data[i - 3]! > 200) n++;
      return n;
    };
    for (const b of [0, 1]) {
      const p = moi("hung_non", b);
      expect(dem(p, dung(0xf4ecdc))).toBeGreaterThanOrEqual(9);
      const cotDac = Array.from({ length: p.w }, (_, x) => dem(p, () => true, [x, x + 1, 0, p.h]));
      expect(hangChan(p)).toBeGreaterThan(cotDac.filter((n) => n > 0).length);
    }
    expect(khoi(0)).toBeGreaterThanOrEqual(8);
    expect(khoi(1)).toBeGreaterThanOrEqual(khoi(0) * 2);
  });
  it("Thiết Bì Hùng: lưng thép sáng phủ cả hông lẫn vai, tia lửa CHỈ ở nhịp 2", () => {
    const thep: Mau = (r, g, b) => b > r + 8 && b > 110;
    const lua: Mau = (r, g, b) => r > 220 && r > b + 80;
    for (const b of [0, 1])
      for (const o of [
        [3, 14, 10, 32],
        [14, 25, 8, 32],
        [25, 34, 6, 28],
      ] as O[])
        expect(dem(moi("thiet_bi_hung", b), thep, o)).toBeGreaterThanOrEqual(25);
    expect(dem(moi("thiet_bi_hung", 0), lua, [8, 28, 0, 16])).toBe(0);
    expect(dem(moi("thiet_bi_hung", 1), lua, [8, 28, 0, 16])).toBeGreaterThanOrEqual(5);
  });
  it("Bàn Sơn Hùng: tảng đá phủ rêu NẰM TRÊN đầu, hạ xuống ở nhịp 2 (lấy đà)", () => {
    const reu: Mau = (r, g, b) => g > r + 15 && g > b + 30;
    const da: Mau = (r, g, b) => Math.abs(r - g) < 14 && b >= r && r > 60;
    const dinh = (b: number) => {
      const p = moi("ban_son_hung", b);
      for (let y = 0; y < p.h; y++) if (dem(p, reu, [0, p.w, y, y + 1]) >= 10) return y;
      return -1;
    };
    for (const b of [0, 1]) {
      expect(dem(moi("ban_son_hung", b), reu, [5, 43, 0, 9])).toBeGreaterThanOrEqual(25);
      expect(dem(moi("ban_son_hung", b), da, [5, 43, 2, 15])).toBeGreaterThanOrEqual(120);
    }
    expect(dinh(0)).toBeGreaterThanOrEqual(1);
    expect(dinh(1) - dinh(0)).toBe(2);
  });
  it("Kim Bối Hùng: lông vàng dựng khắp lưng, ánh kim CHẠY từ hông lên vai, phi kiếm gãy còn cắm", () => {
    const vang: Mau = (r, g, b) => r > 190 && g > 130 && b < 140;
    const sang: Mau = (r, g, b) => r > 235 && g > 205 && b > 120 && b < 225;
    const tamSang = (b: number) => {
      const p = moi("kim_boi_hung", b);
      let tong = 0;
      let n = 0;
      for (let x = 2; x < 30; x++) {
        const k = dem(p, sang, [x, x + 1, 2, 26]);
        tong += k * x;
        n += k;
      }
      expect(n).toBeGreaterThanOrEqual(8);
      return tong / n;
    };
    for (const b of [0, 1]) {
      expect(dem(moi("kim_boi_hung", b), vang, [2, 32, 2, 28])).toBeGreaterThanOrEqual(120);
      expect(dem(moi("kim_boi_hung", b), dung(0xc8d8e8))).toBeGreaterThanOrEqual(6);
    }
    expect(tamSang(1) - tamSang(0)).toBeGreaterThanOrEqual(6);
  });
  it("Thái Nhạc Hùng: ba cây thông + rêu trên lưng, nhịp 1 NGỦ (không mắt sáng), nhịp 2 mở mắt", () => {
    const mat = dung(0x90f0ff);
    expect(dem(moi("thai_nhac_hung", 0), mat)).toBe(0);
    expect(dem(moi("thai_nhac_hung", 1), mat)).toBe(4);
    const thong: Mau = (r, g, b) => g > r + 25 && b > r;
    for (const b of [0, 1]) {
      const p = moi("thai_nhac_hung", b);
      for (const o of [
        [5, 14, 2, 22],
        [14, 22, 0, 18],
        [22, 31, 2, 18],
      ] as O[])
        expect(dem(p, thong, o)).toBeGreaterThanOrEqual(12);
      expect(dem(p, (r, g, bb) => g > r + 10 && r > bb + 15)).toBeGreaterThanOrEqual(60);
    }
  });
  it("U Lĩnh Hùng: vuốt băng ghim vào gờ đá, dây thề đỏ bay LÊN ở nhịp 2, đá nứt sáng", () => {
    const bang = dung(0xffffff);
    const do_: Mau = (r, g, b) => r > 100 && r > g + 60 && r > b + 50;
    const dayTren = (b: number) => {
      const p = moi("hung_u_lanh", b);
      for (let y = 0; y < p.h; y++) if (dem(p, do_, [8, 19, y, y + 1])) return y;
      return p.h;
    };
    for (const b of [0, 1]) {
      const p = moi("hung_u_lanh", b);
      expect(dem(p, do_, [8, 31, 4, 26])).toBeGreaterThanOrEqual(35);
      expect(
        dem(p, (r, g, bb) => bb > 200 && bb > r + 10, [29, 46, 28, 38]) +
          dem(p, bang, [29, 46, 28, 38]),
      ).toBeGreaterThanOrEqual(12);
    }
    expect(dayTren(0) - dayTren(1)).toBeGreaterThanOrEqual(5);
    const nut = (b: number) =>
      dem(moi("hung_u_lanh", b), (r, g, bb) => bb > r + 40 && bb > 170, [29, 46, 36, 41]);
    expect(nut(1) - nut(0)).toBeGreaterThanOrEqual(5);
  });
});
