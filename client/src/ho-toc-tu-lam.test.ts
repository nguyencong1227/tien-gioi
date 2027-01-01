// HỔ TỘC TỰ LÀM CHỜ DUYỆT (Q-68..74, #2556): `client/scripts/quai-tu-lam/ho.mjs` vẽ, `gen-assets.mjs` chỉ xuất ra TRANG DUYỆT (`--tu-lam`) và ảnh
// thử (`--xem-thu-tu-lam`: `ho-moi-*`). Game KHÔNG đổi: bảy loài vẫn mượn khung Hắc Hổ qua `art` cho tới khi người dùng tick T.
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
const HO: string = "../scripts/quai-tu-lam/ho.mjs";
const { HO_TU_LAM } = (await import(/* @vite-ignore */ new URL(HO, import.meta.url).href)) as {
  HO_TU_LAM: Record<string, Loai>;
};
const IDS = Object.keys(HO_TU_LAM);

let img: Record<string, Img>;
let out: string;
let lang: Record<string, Img>;
beforeAll(() => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "tg-ho-"));
  out = fs.mkdtempSync(path.join(os.tmpdir(), "tg-ho-out-"));
  execFileSync(process.execPath, [SCRIPT, "--xem-thu-tu-lam", dir], { stdio: "pipe" });
  execFileSync(process.execPath, [SCRIPT, "--tu-lam", out], { stdio: "pipe" });
  img = {};
  for (const f of fs.readdirSync(dir))
    if (f.startsWith("ho-moi-"))
      img[f.slice(7).replace(/\.png$/, "")] = decode(fs.readFileSync(path.join(dir, f)));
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

describe("Hổ tộc tự làm: khung chung (Q-68..74)", () => {
  it("đủ MỌI quái thường Hổ tộc đang mượn hình, `muon` / `nhuom` khớp `art` thật của game (dữ liệu đổi mà ô 'hiện tại' cũ thì đỏ)", () => {
    const dau = MONSTERS.findIndex((m) => m.id === "ho_au");
    const cuoi = MONSTERS.findIndex((m) => m.id === "da_vien");
    const that = MONSTERS.slice(dau, cuoi).map((m) => [m.id, m.name, m.art?.like, m.art?.tint]);
    expect(IDS.map((id) => [id, ...bon(id)])).toEqual(that);
    function bon(id: string) {
      const v = HO_TU_LAM[id]!;
      return [v.ten, v.muon, v.nhuom];
    }
  });
  it("mã liên tiếp Q-68..Q-74, theo thứ tự MONSTERS", () => {
    expect(IDS.map((id) => HO_TU_LAM[id]!.ma)).toEqual(
      Array.from({ length: 7 }, (_, i) => `Q-${68 + i}`),
    );
  });
  it.each(IDS)(
    "%s: cùng CỠ khung với hình đang mượn, đường chân lệch <= 2 px, không chạm mép, hai nhịp khác nhau rõ",
    (id) => {
      const goc = lang[HO_TU_LAM[id]!.muon]!;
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
      const v = HO_TU_LAM[id]!;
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
describe("Hổ tộc tự làm: nét riêng từng loài", () => {
  const MIENG = dung(0x6a1420);
  const NANH = dung(0xfffdf0);
  /** Hàng (trung bình) của các điểm thoả `f`. */
  const hangTB = (p: Img, f: Mau, [x0, x1, y0, y1] = [0, p.w, 0, p.h]) => {
    let tong = 0;
    let n = 0;
    for (let y = y0; y < y1; y++) {
      const k = dem(p, f, [x0, x1, y, y + 1]);
      tong += k * y;
      n += k;
    }
    return tong / n;
  };
  const dienTich = (id: string) => dem(moi(id), () => true);
  it("Hổ Ấu: MỘT răng nanh (mới thay răng), vằn mờ màu nâu, nhịp 2 chồm hai chân trước khỏi đất", () => {
    for (const b of [0, 1]) {
      const p = moi("ho_au", b);
      expect(dem(p, NANH)).toBe(2); // một nanh 1x2
      expect(dem(p, dung(0x9a6428))).toBeGreaterThanOrEqual(40);
    }
    const chanTruoc = (b: number) => dem(moi("ho_au", b), () => true, [26, 40, 36, 42]);
    expect(chanTruoc(0)).toBeGreaterThanOrEqual(20);
    expect(chanTruoc(1)).toBe(0);
  });
  it("Bạch Văn Thiếu Hổ: ép thấp (đầu thấp hơn mông), bụi cỏ trước mặt, đuôi ngoắc", () => {
    const co: Mau = (r, g, b) => g > r + 15 && g > b + 25;
    const chopDuoi = (b: number) => {
      const p = moi("bach_van_thieu_ho", b);
      let xa = -1;
      for (let y = 0; y < 10; y++)
        for (let x = 0; x < 24; x++) if (solid(p, x, y)) xa = Math.max(xa, x);
      return xa;
    };
    for (const b of [0, 1]) {
      const p = moi("bach_van_thieu_ho", b);
      expect(dem(p, co, [36, 47, 22, 42])).toBeGreaterThanOrEqual(25);
      expect(dem(p, () => true, [27, 48, 0, 15])).toBe(0);
    }
    expect(chopDuoi(1) - chopDuoi(0)).toBeGreaterThanOrEqual(5);
  });
  it.each([0, 1])("Ban Văn Hổ nhịp %i: vằn đen dày, bông lau trước và sau thân", (b) => {
    const p = moi("ho_van", b);
    const lau: Mau = (r, g, bb) => r > 150 && r - g < 30 && g > bb + 25;
    expect(dem(p, dung(0x24181c))).toBeGreaterThanOrEqual(150);
    for (const o of [
      [2, 14, 5, 30],
      [14, 26, 3, 14],
      [38, 47, 10, 40],
    ] as O[])
      expect(dem(p, lau, o)).toBeGreaterThanOrEqual(8);
  });
  it("Kim Trảo Hổ: vuốt vàng giơ cao rồi bổ xuống, miệng gầm, lá bay NGƯỢC lên", () => {
    const vang = dung(0xffc830);
    const tay = (b: number) => hangTB(moi("ho_kim_cuong", b), vang, [32, 47, 0, 40]);
    expect(tay(1) - tay(0)).toBeGreaterThanOrEqual(8);
    for (const b of [0, 1]) {
      expect(dem(moi("ho_kim_cuong", b), vang, [32, 47, 0, 40])).toBeGreaterThanOrEqual(15);
      expect(dem(moi("ho_kim_cuong", b), MIENG)).toBeGreaterThanOrEqual(2);
    }
    for (const c of [0x8cc048, 0x6ca038, 0xd88830])
      expect(
        hangTB(moi("ho_kim_cuong", 1), dung(c)) - hangTB(moi("ho_kim_cuong", 0), dung(c)),
      ).toBeLessThanOrEqual(-2);
  });
  it("Bạch Văn Mãnh Hổ: to nhất bầy, vai u cao ngang đỉnh đầu, vằn ngang liền giữa trán, chỉ nhịp 2 mới gầm", () => {
    const to = dienTich("bach_van_manh_ho");
    for (const id of IDS) if (id !== "bach_van_manh_ho") expect(dienTich(id)).toBeLessThan(to);
    for (const b of [0, 1])
      expect(
        dem(moi("bach_van_manh_ho", b), dung(0x262a3a), [32, 42, 10 + b, 12 + b]),
      ).toBeGreaterThanOrEqual(10);
    for (const b of [0, 1])
      expect(dem(moi("bach_van_manh_ho", b), () => true, [19, 27, 7 + b, 8 + b])).toBe(8);
    expect(dem(moi("bach_van_manh_ho", 0), MIENG)).toBe(0);
    expect(dem(moi("bach_van_manh_ho", 1), MIENG)).toBeGreaterThanOrEqual(4);
  });
  it.each([0, 1])(
    "Liệt Hổ Tướng nhịp %i: KHÔNG há miệng, vết đao chéo liền chín điểm, khăn choàng xanh thép",
    (b) => {
      const p = moi("ho_liet_vuong", b);
      expect(dem(p, MIENG) + dem(p, NANH)).toBe(0);
      const seo = dung(0xffe4d4);
      expect(dem(p, seo)).toBe(9);
      for (let x = 28; x <= 36; x++) expect(dem(p, seo, [x, x + 1, 0, p.h])).toBe(1);
      expect(dem(p, (r, g, bb) => bb > r + 20 && bb > g + 8)).toBeGreaterThanOrEqual(60);
    },
  );
  it("Bạch Ngạch Hổ: trán trắng có MỘT vằn chữ V dày, đầu thấp hơn vai, đom đóm TẮT ở nhịp 2", () => {
    const dom = dung(0xe8ff90);
    expect(dem(moi("bach_ngach_ho", 0), dom)).toBe(4);
    expect(dem(moi("bach_ngach_ho", 1), dom)).toBe(0);
    for (const b of [0, 1]) {
      const p = moi("bach_ngach_ho", b);
      const o: O = [33, 44, 12 + b, 21 + b];
      expect(dem(p, (r, g, bb) => r > 235 && g > 235 && bb > 225, o)).toBeGreaterThanOrEqual(10);
      // mũi V dày hai hàng ở cột giữa trán, dưới mũi không còn nét nào (hai vằn xếp tầng từng đọc như dấu X)
      const cotGiua = [15, 16, 17, 18, 19].map((y) =>
        dem(p, dung(0x201c20), [38, 39, y + b, y + b + 1]),
      );
      expect(cotGiua).toEqual([0, 1, 1, 0, 0]);
      const dinh = (x0: number, x1: number) => {
        for (let y = 0; y < p.h; y++) if (dem(p, () => true, [x0, x1, y, y + 1]) > 3) return y;
        return p.h;
      };
      expect(dinh(33, 44) - dinh(20, 30)).toBeGreaterThanOrEqual(3);
    }
  });
});
