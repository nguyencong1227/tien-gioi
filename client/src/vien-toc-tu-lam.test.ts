// VIÊN TỘC TỰ LÀM CHỜ DUYỆT (Q-75..81, #2556): `client/scripts/quai-tu-lam/vien.mjs` vẽ, `gen-assets.mjs` chỉ xuất ra TRANG DUYỆT (`--tu-lam`) và ảnh
// thử (`--xem-thu-tu-lam`: `vien-moi-*`). Game KHÔNG đổi: bảy loài vẫn mượn khung Hôi Lang / Hắc Hổ qua `art` cho tới khi người dùng tick T.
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
const VIEN: string = "../scripts/quai-tu-lam/vien.mjs";
const { VIEN_TU_LAM } = (await import(/* @vite-ignore */ new URL(VIEN, import.meta.url).href)) as {
  VIEN_TU_LAM: Record<string, Loai>;
};
const IDS = Object.keys(VIEN_TU_LAM);

let img: Record<string, Img>;
let out: string;
let lang: Record<string, Img>;
beforeAll(() => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "tg-vien-"));
  out = fs.mkdtempSync(path.join(os.tmpdir(), "tg-vien-out-"));
  execFileSync(process.execPath, [SCRIPT, "--xem-thu-tu-lam", dir], { stdio: "pipe" });
  execFileSync(process.execPath, [SCRIPT, "--tu-lam", out], { stdio: "pipe" });
  img = {};
  for (const f of fs.readdirSync(dir))
    if (f.startsWith("vien-moi-"))
      img[f.slice(9).replace(/\.png$/, "")] = decode(fs.readFileSync(path.join(dir, f)));
  fs.rmSync(dir, { recursive: true, force: true });
  // khung Hôi Lang / Hắc Hổ đang dùng trong game, cắt từ atlas chính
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

describe("Viên tộc tự làm: khung chung (Q-75..81)", () => {
  it("đủ MỌI quái thường Viên tộc đang mượn hình, `muon` / `nhuom` khớp `art` thật của game (dữ liệu đổi mà ô 'hiện tại' cũ thì đỏ)", () => {
    const dau = MONSTERS.findIndex((m) => m.id === "da_vien");
    const cuoi = MONSTERS.findIndex((m) => m.id === "vien_lao_to");
    const that = MONSTERS.slice(dau, cuoi).map((m) => [m.id, m.name, m.art?.like, m.art?.tint]);
    expect(IDS.map((id) => [id, ...bon(id)])).toEqual(that);
    function bon(id: string) {
      const v = VIEN_TU_LAM[id]!;
      return [v.ten, v.muon, v.nhuom];
    }
  });
  it("mã liên tiếp Q-75..Q-81, theo thứ tự MONSTERS", () => {
    expect(IDS.map((id) => VIEN_TU_LAM[id]!.ma)).toEqual(
      Array.from({ length: 7 }, (_, i) => `Q-${75 + i}`),
    );
  });
  it.each(IDS)(
    "%s: cùng CỠ khung với hình đang mượn, đường chân lệch <= 2 px, không chạm mép, hai nhịp khác nhau rõ",
    (id) => {
      const goc = lang[VIEN_TU_LAM[id]!.muon]!;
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
      const v = VIEN_TU_LAM[id]!;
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
      // phương án U (nhiều khung, mục 97) do `quai-khung/gen-quai.mjs` thêm sau, `quai-khung.test.ts` kiểm riêng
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

describe("Viên tộc tự làm: nét riêng từng loài", () => {
  it.each([0, 1])(
    "Dã Viên nhịp %i: túi vải xanh trên lưng, hòn đá xám ở tay trước, mắt vàng",
    (b) => {
      const p = moi("da_vien", b);
      expect(dem(p, (r, g, bb) => bb > r + 25 && bb > 80, [8, 22, 2, 20])).toBeGreaterThanOrEqual(
        35,
      );
      expect(
        dem(p, (r, g, bb) => Math.abs(r - g) < 8 && bb >= r && r > 90, [22, 38, 25, 34]),
      ).toBeGreaterThanOrEqual(6);
      expect(dem(p, dung(0xffe070))).toBe(2);
    },
  );
  it("Bạch Viên: phiến đá dưới chân, chuỗi quả đỏ TRƯỢT theo nhịp, nhịp 2 mở miệng", () => {
    const do_: Mau = (r, g, b) => r > 120 && g < 70 && b < 70;
    const [a, c] = [moi("vien_con", 0), moi("vien_con", 1)];
    for (const p of [a, c]) {
      expect(dem(p, do_, [16, 32, 21, 30])).toBeGreaterThanOrEqual(8);
      expect(
        dem(p, (r, g, b) => g >= r && g >= b && r > 60 && r < 200, [6, 34, 28, 34]),
      ).toBeGreaterThanOrEqual(20);
    }
    const cot = (p: Img) =>
      Array.from({ length: 16 }, (_, i) => dem(p, do_, [16 + i, 17 + i, 21, 30])).join();
    expect(cot(a)).not.toBe(cot(c));
    const mieng = dung(0x5a1a1c);
    expect(dem(a, mieng)).toBe(0);
    expect(dem(c, mieng)).toBeGreaterThanOrEqual(6);
  });
  it("Linh Viên: vòng lá trên trán, quả cầu linh khí LỚN LÊN ở nhịp 2", () => {
    const la: Mau = (r, g, b) => g > r + 40 && g > b + 40;
    const cau = (b: number) => dem(moi("vien_linh", b), (r, g) => g > 150, [26, 40, 3, 20]);
    for (const b of [0, 1])
      expect(dem(moi("vien_linh", b), la, [9, 26, 3, 11])).toBeGreaterThanOrEqual(20);
    // vành liền ngang trán (không chỉ vài lá rời)
    for (const b of [0, 1])
      expect(dem(moi("vien_linh", b), la, [11, 26, 7 + b, 8 + b])).toBeGreaterThanOrEqual(11);
    expect(cau(0)).toBeGreaterThanOrEqual(20);
    expect(cau(1) - cau(0)).toBeGreaterThanOrEqual(12);
  });
  it.each([0, 1])(
    "Thông Tý Viên nhịp %i: hai bàn tay chạm đất hai bên chân, ấn đồng vuông trước ngực",
    (b) => {
      const p = moi("thong_ty_vien", b);
      const da: Mau = (r, g, bb) => r > 110 && r > g + 30 && g > bb && bb > 60;
      // bàn tay da: hai cụm tách khỏi hai bàn chân ở hàng sát đất
      expect(dem(p, da, [3, 13, 28, 34])).toBeGreaterThanOrEqual(8);
      expect(dem(p, da, [28, 38, 28, 34])).toBeGreaterThanOrEqual(8);
      const y = 17 + b;
      for (const x of [19, 25]) expect(dem(p, dung(0x000000), [x, x + 1, y, y + 7])).toBe(0);
      expect(
        dem(p, (r, g, bb) => r > 180 && g > 120 && bb < 130, [19, 26, 16, 25]),
      ).toBeGreaterThanOrEqual(12);
    },
  );
  it.each([0, 1])("Kim Cương Viên nhịp %i: đủ SÁU sẹo hương đốt, đai sắt, mắt đỏ", (b) => {
    const p = moi("vien_tinh_anh", b);
    expect(dem(p, dung(0x4a1810))).toBe(6);
    expect(dem(p, (r, g, bb) => bb > r + 5 && r > 70, [6, 25, 24, 32])).toBeGreaterThanOrEqual(12);
    expect(dem(p, dung(0xff5030))).toBe(2);
  });
  it("Thính Kinh Bạch Viên: cuộn kinh mở có vạch mực, khăn cam, nhịp 2 giơ ngón tay cao hơn mắt", () => {
    const da: Mau = (r, g, b) => r > 130 && r > g + 30 && g > b;
    for (const b of [0, 1]) {
      const p = moi("thinh_kinh_bach_vien", b);
      expect(dem(p, dung(0x4a3a30))).toBeGreaterThanOrEqual(15);
      expect(
        dem(p, (r, g, bb) => r > 225 && g > 210 && bb > 165, [21, 35, 22, 32]),
      ).toBeGreaterThanOrEqual(50);
      expect(
        dem(p, (r, g, bb) => r > 170 && g > 80 && g < 160 && bb < 90, [12, 32, 14, 40]),
      ).toBeGreaterThanOrEqual(12);
    }
    const tay = (b: number) => dem(moi("thinh_kinh_bach_vien", b), da, [36, 44, 3, 13]);
    expect(tay(0)).toBe(0);
    expect(tay(1)).toBeGreaterThanOrEqual(8);
    // ngón tay tách hẳn khỏi nắm tay: vươn tới hàng 6 trở lên
    expect(dem(moi("thinh_kinh_bach_vien", 1), da, [36, 44, 3, 7])).toBeGreaterThanOrEqual(2);
  });
  it("Bạch Mi Viên Tôn: hai dải lông mày trắng rủ dài, móng trắng cào XUỐNG ở nhịp 2, vách đá bên phải", () => {
    const trang = dung(0xf6f8ff);
    const hangMong = (b: number) => {
      const p = moi("bach_mi_vien_ton", b);
      let tong = 0;
      let n = 0;
      for (let y = 20; y < 40; y++) {
        const k = dem(p, trang, [39, 46, y, y + 1]);
        tong += k * y;
        n += k;
      }
      expect(n).toBeGreaterThanOrEqual(5);
      return tong / n;
    };
    for (const b of [0, 1]) {
      const p = moi("bach_mi_vien_ton", b);
      const hang = Array.from({ length: 25 }, (_, y) => dem(p, trang, [18, 40, y, y + 1]));
      expect(hang.filter((n) => n > 0).length).toBeGreaterThanOrEqual(12);
      expect(
        dem(p, (r, g, bb) => g > r && g > bb && r > 60, [36, 47, 22, 40]),
      ).toBeGreaterThanOrEqual(30);
    }
    expect(hangMong(1) - hangMong(0)).toBeGreaterThanOrEqual(4);
  });
});
