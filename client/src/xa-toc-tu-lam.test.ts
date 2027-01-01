// XÀ TỘC (rắn) TỰ LÀM CHỜ DUYỆT (Q-55..60, #2556): `client/scripts/quai-tu-lam/xa.mjs` vẽ, `gen-assets.mjs` chỉ xuất ra TRANG DUYỆT (`--tu-lam`) và ảnh
// thử (`--xem-thu-tu-lam`: `xa-moi-*`). Game KHÔNG đổi: sáu loài vẫn mượn khung `han_giao_au` ở atlas chính (bí danh của Thanh Xà) qua `art` cho tới khi người dùng tick T.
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
const XA: string = "../scripts/quai-tu-lam/xa.mjs";
const { XA_TU_LAM } = (await import(/* @vite-ignore */ new URL(XA, import.meta.url).href)) as {
  XA_TU_LAM: Record<string, Loai>;
};
const IDS = Object.keys(XA_TU_LAM);

let img: Record<string, Img>;
let out: string;
let lang: Record<string, Img>;
beforeAll(() => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "tg-xa-"));
  out = fs.mkdtempSync(path.join(os.tmpdir(), "tg-xa-out-"));
  execFileSync(process.execPath, [SCRIPT, "--xem-thu-tu-lam", dir], { stdio: "pipe" });
  execFileSync(process.execPath, [SCRIPT, "--tu-lam", out], { stdio: "pipe" });
  img = {};
  for (const f of fs.readdirSync(dir))
    if (f.startsWith("xa-moi-"))
      img[f.slice(7).replace(/\.png$/, "")] = decode(fs.readFileSync(path.join(dir, f)));
  fs.rmSync(dir, { recursive: true, force: true });
  // khung Hàn Giao Ấu đang dùng trong game, cắt từ atlas chính
  const frames = (
    JSON.parse(fs.readFileSync(url("../public/assets/atlas.json"), "utf-8")) as {
      frames: Record<string, { frame: { x: number; y: number; w: number; h: number } }>;
    }
  ).frames;
  const sheet = decode(fs.readFileSync(url("../public/assets/atlas.png")));
  lang = {};
  for (const id of ["han_giao_au"]) {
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

describe("Xà tộc tự làm: khung chung (Q-55..60)", () => {
  it("đủ MỌI quái thường Xà tộc đang mượn hình, `muon` / `nhuom` khớp `art` thật của game (dữ liệu đổi mà ô 'hiện tại' cũ thì đỏ)", () => {
    const dau = MONSTERS.findIndex((m) => m.id === "thanh_lan_mang");
    const cuoi = MONSTERS.findIndex((m) => m.id === "huyen_lan_xa_quan");
    const that = MONSTERS.slice(dau, cuoi).map((m) => [m.id, m.name, m.art?.like, m.art?.tint]);
    expect(IDS.map((id) => [id, ...bon(id)])).toEqual(that);
    function bon(id: string) {
      const v = XA_TU_LAM[id]!;
      return [v.ten, v.muon, v.nhuom];
    }
  });
  it("mã liên tiếp Q-55..Q-60, theo thứ tự MONSTERS", () => {
    expect(IDS.map((id) => XA_TU_LAM[id]!.ma)).toEqual(
      Array.from({ length: 6 }, (_, i) => `Q-${55 + i}`),
    );
  });
  it.each(IDS)(
    "%s: cùng CỠ khung với hình đang mượn, đường chân lệch <= 2 px, không chạm mép, hai nhịp khác nhau rõ",
    (id) => {
      const goc = lang[XA_TU_LAM[id]!.muon]!;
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
  it("sáu loài là sáu hình khác nhau", () => {
    expect(new Set(IDS.map((id) => sha(moi(id)))).size).toBe(6);
  });
  it.each(IDS)(
    "%s: trang duyệt có T.png hai nhịp, ô hiện tại = khung đang mượn nhân màu, manifest khai đủ thẻ mới, tệp trong repo khớp bản sinh",
    (id) => {
      const v = XA_TU_LAM[id]!;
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
      // bỏ phương án U (nhiều khung, mục 97): bộ sinh `quai-khung/` ghi, `quai-khung.test.ts` kiểm
      const doc = (d: string) => {
        const m = (
          JSON.parse(fs.readFileSync(path.join(d, "manifest.json"), "utf-8")) as {
            ma: Record<string, { phuong_an: { chu: string }[] }>;
          }
        ).ma[v.ma]!;
        return { ...m, phuong_an: m.phuong_an.filter((q) => q.chu !== "U") };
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
  it("bản hai nhịp CHƯA vào game: ngoài gói nhiều khung, không atlas nào có khung riêng của sáu loài", () => {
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
describe("Xà tộc tự làm: nét riêng từng loài", () => {
  /** Số CỤM liền nhau (8 hướng) của các điểm thoả `f`, chỉ tính cụm từ `nhoNhat` điểm. */
  const cum = (p: Img, f: Mau, nhoNhat = 1, [x0, x1, y0, y1]: O = [0, p.w, 0, p.h]) => {
    const co = new Set<number>();
    for (let y = y0; y < y1; y++)
      for (let x = x0; x < x1; x++) if (dem(p, f, [x, x + 1, y, y + 1])) co.add(y * p.w + x);
    let n = 0;
    for (const s of [...co]) {
      if (!co.has(s)) continue;
      co.delete(s);
      const hang = [s];
      let k = 0;
      while (hang.length) {
        const c = hang.pop()!;
        k++;
        for (const d of [-p.w - 1, -p.w, -p.w + 1, -1, 1, p.w - 1, p.w, p.w + 1])
          if (co.delete(c + d)) hang.push(c + d);
      }
      if (k >= nhoNhat) n++;
    }
    return n;
  };
  /** Điểm bán trong suốt thoả `f`. */
  const demMo = (p: Img, f: Mau, [x0, x1, y0, y1]: O = [0, p.w, 0, p.h]) => {
    let n = 0;
    for (let y = y0; y < y1; y++)
      for (let x = x0; x < x1; x++) {
        const i = (y * p.w + x) * 4;
        const a = p.data[i + 3]!;
        if (a > 0 && a < 255 && f(p.data[i]!, p.data[i + 1]!, p.data[i + 2]!)) n++;
      }
    return n;
  };
  it("Thanh Lân Mãng: gai ngọc dọc lưng, nhịp 1 thè lưỡi, nhịp 2 rướn tới há miệng", () => {
    for (const b of [0, 1])
      expect(cum(moi("thanh_lan_mang", b), dung(0xa8f8d8), 3)).toBeGreaterThanOrEqual(4);
    const [a, c] = [moi("thanh_lan_mang", 0), moi("thanh_lan_mang", 1)];
    expect(dem(a, dung(0xf03850))).toBeGreaterThanOrEqual(5);
    expect(dem(c, dung(0xf03850))).toBe(0);
    expect(dem(a, dung(0x7c1428))).toBe(0);
    expect(dem(c, dung(0x7c1428))).toBeGreaterThanOrEqual(10);
    const matX = (p: Img) => {
      for (let x = 0; x < p.w; x++) if (dem(p, dung(0xffe060), [x, x + 1, 0, p.h])) return x;
      return -1;
    };
    expect(matX(c) - matX(a)).toBe(3);
  });
  it("Miếu Xà: thân dựng to như cột (>= 22 px), lụa đỏ buộc cổ, BA dải khói hương trôi theo nhịp", () => {
    const lua: Mau = (r, g, b) => r > 180 && g < 70 && b < 70;
    const khoi = (b: number) => {
      const p = moi("xa_tram", b);
      const o: string[] = [];
      for (const [x0, x1] of [
        [0, 14],
        [44, 54],
        [54, 64],
      ] as const) {
        const n = demMo(p, (r, g, bb) => r > 200 && g > 200 && bb > 190, [x0, x1, 5, 40]);
        expect(n).toBeGreaterThanOrEqual(12);
      }
      for (let y = 8; y < 28; y++)
        for (let x = 0; x < 13; x++) {
          // chỉ khúc trên của dải bên trái: chỗ thân rắn nhún không che tới
          const a = p.data[(y * p.w + x) * 4 + 3]!;
          if (a > 0 && a < 255) o.push(`${x},${y}`);
        }
      return o.join();
    };
    for (const b of [0, 1]) {
      const p = moi("xa_tram", b);
      expect(dem(p, () => true, [8, 44, 25, 26])).toBeGreaterThanOrEqual(22);
      expect(dem(p, lua, [12, 40, 22, 42])).toBeGreaterThanOrEqual(25);
    }
    expect(khoi(0)).not.toBe(khoi(1));
  });
  it("Thanh Lân Xà: nằm trên mặt đầm, hai sừng nhú trên đỉnh đầu, CHỈ nhịp 2 phun sương giá", () => {
    const nuoc: Mau = (r, g, b) => b > 110 && b > r + 70 && b > g + 25;
    const suong = (b: number) =>
      demMo(moi("thanh_lan_xa", b), (r, g, bb) => r > 215 && g > 240 && bb > 240, [46, 56, 29, 48]);
    for (const b of [0, 1]) {
      const p = moi("thanh_lan_xa", b);
      expect(dem(p, nuoc, [2, 62, 45, 57])).toBeGreaterThanOrEqual(250);
      // sừng: có điểm sáng của sừng phía trên sọ, tách thành hai cụm
      expect(cum(p, (r, g, bb) => r + g + bb > 520, 1, [34, 45, 10 + b, 16 + b])).toBe(2);
    }
    expect(suong(0)).toBe(0);
    expect(suong(1)).toBeGreaterThanOrEqual(40);
  });
  it("Bích Lân Xà: nằm trên thanh xà gỗ sơn đỏ, nén hương cháy đổi độ sáng, HAI giọt độc rơi xuống", () => {
    const giot = (b: number) => {
      const p = moi("bich_lan_xa", b);
      const y: number[] = [];
      for (let j = 0; j < p.h; j++) if (dem(p, dung(0xb0ff40), [0, p.w, j, j + 1])) y.push(j);
      return y;
    };
    const go: Mau = (r, g, b) => r > 80 && r > g + 30 && b < 90;
    for (const b of [0, 1]) {
      const p = moi("bich_lan_xa", b);
      for (const x of [3, 9, 50, 55])
        expect(dem(p, go, [x, x + 5, 44, 57])).toBeGreaterThanOrEqual(15);
      expect(giot(b)).toHaveLength(2);
      expect(dem(p, dung(b ? 0xfff0a0 : 0xff8030), [13, 19, 8, 14])).toBe(4);
    }
    expect(giot(1)[0]! - giot(0)[0]!).toBe(7);
  });
  it("Ma Xà Thủ: vảy đen, mang bạnh đỏ sẫm rộng ra ở nhịp 2, ĐÚNG ba đốm lửa bập bềnh", () => {
    const loi = dung(0xfff0a0);
    const mang: Mau = (r, g, b) => r > 45 && r > g + 28 && r > b + 12 && r < 190;
    const tam = (b: number) => {
      const p = moi("xa_ma_mang", b);
      return Array.from({ length: p.h }, (_, y) => dem(p, loi, [0, p.w, y, y + 1])).join("");
    };
    for (const b of [0, 1]) {
      const p = moi("xa_ma_mang", b);
      expect(cum(p, loi, 2)).toBe(3);
      expect(dem(p, mang, [18, 44, 14, 40])).toBeGreaterThanOrEqual(90);
      expect(dem(p, (r, g, bb) => Math.max(r, g, bb) < 90)).toBeGreaterThanOrEqual(700);
    }
    expect(tam(0)).not.toBe(tam(1));
    const rong = (b: number) => {
      const p = moi("xa_ma_mang", b);
      return dem(p, () => true, [11, 50, 31 + b, 32 + b]);
    };
    expect(rong(1)).toBeGreaterThan(rong(0));
  });
  it("Kim Lân Mãng: vảy vàng, bốn gai mào đỏ, sóng nước dưới thân, sọ trâu hai hốc mắt", () => {
    const mao: Mau = (r, g, b) => dung(0xff9850)(r, g, b) || dung(0xe04028)(r, g, b);
    const vang: Mau = (r, g, b) => r > 190 && g > 130 && b < 130 && r > b + 90;
    for (const b of [0, 1]) {
      const p = moi("kim_lan_mang", b);
      expect(dem(p, vang)).toBeGreaterThanOrEqual(400);
      expect(cum(p, mao, 8, [8, 34, 4, 36])).toBe(4);
      expect(dem(p, dung(0xc8f0ff), [3, 60, 49, 57])).toBeGreaterThanOrEqual(45);
      expect(dem(p, dung(0x201018), [6, 19, 42, 52])).toBe(4);
    }
    const song = (b: number) =>
      Array.from({ length: 34 }, (_, i) =>
        dem(moi("kim_lan_mang", b), dung(0xc8f0ff), [22 + i, 23 + i, 53, 57]),
      ).join("");
    expect(song(0)).not.toBe(song(1));
  });
});
