// HỒ TỘC (cáo) TỰ LÀM CHỜ DUYỆT (Q-49..54, #2556): `client/scripts/quai-tu-lam/ho-ly.mjs` vẽ, `gen-assets.mjs` chỉ xuất ra TRANG DUYỆT (`--tu-lam`) và ảnh
// thử (`--xem-thu-tu-lam`: `ho-ly-moi-*`). Game KHÔNG đổi: sáu loài vẫn mượn khung Hôi Lang / Hắc Hổ qua `art` cho tới khi người dùng tick T.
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
const HO_LY: string = "../scripts/quai-tu-lam/ho-ly.mjs";
const { HO_LY_TU_LAM } = (await import(
  /* @vite-ignore */ new URL(HO_LY, import.meta.url).href
)) as {
  HO_LY_TU_LAM: Record<string, Loai>;
};
const IDS = Object.keys(HO_LY_TU_LAM);

let img: Record<string, Img>;
let out: string;
let lang: Record<string, Img>;
beforeAll(() => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "tg-ho-ly-"));
  out = fs.mkdtempSync(path.join(os.tmpdir(), "tg-ho-ly-out-"));
  execFileSync(process.execPath, [SCRIPT, "--xem-thu-tu-lam", dir], { stdio: "pipe" });
  execFileSync(process.execPath, [SCRIPT, "--tu-lam", out], { stdio: "pipe" });
  img = {};
  for (const f of fs.readdirSync(dir))
    if (f.startsWith("ho-ly-moi-"))
      img[f.slice(10).replace(/\.png$/, "")] = decode(fs.readFileSync(path.join(dir, f)));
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

describe("Hồ tộc tự làm: khung chung (Q-49..54)", () => {
  it("đủ MỌI quái thường Hồ tộc đang mượn hình, `muon` / `nhuom` khớp `art` thật của game (dữ liệu đổi mà ô 'hiện tại' cũ thì đỏ)", () => {
    const dau = MONSTERS.findIndex((m) => m.id === "ngan_ho");
    const cuoi = MONSTERS.findIndex((m) => m.id === "ngoc_dien_ho_co");
    const that = MONSTERS.slice(dau, cuoi).map((m) => [m.id, m.name, m.art?.like, m.art?.tint]);
    expect(IDS.map((id) => [id, ...bon(id)])).toEqual(that);
    function bon(id: string) {
      const v = HO_LY_TU_LAM[id]!;
      return [v.ten, v.muon, v.nhuom];
    }
  });
  it("mã liên tiếp Q-49..Q-54, theo thứ tự MONSTERS", () => {
    expect(IDS.map((id) => HO_LY_TU_LAM[id]!.ma)).toEqual(
      Array.from({ length: 6 }, (_, i) => `Q-${49 + i}`),
    );
  });
  it.each(IDS)(
    "%s: cùng CỠ khung với hình đang mượn, đường chân lệch <= 2 px, không chạm mép, hai nhịp khác nhau rõ",
    (id) => {
      const goc = lang[HO_LY_TU_LAM[id]!.muon]!;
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
      const v = HO_LY_TU_LAM[id]!;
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
describe("Hồ tộc tự làm: nét riêng từng loài", () => {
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
  it("Ngân Hồ: tất chân sẫm, trăng khuyết trên trán, bụi trăng lấp lánh đổi chỗ theo nhịp", () => {
    const bui = (b: number) => {
      const p = moi("ngan_ho", b);
      const o: string[] = [];
      for (let y = 0; y < p.h; y++)
        for (let x = 0; x < p.w; x++)
          if (p.data[(y * p.w + x) * 4 + 3] === 230) o.push(`${x},${y}`);
      return o;
    };
    for (const b of [0, 1]) {
      const p = moi("ngan_ho", b);
      expect(dem(p, dung(0xf8fcff), [24, 29, 5, 14])).toBe(3);
      // tất sẫm: bốn bàn chân không có điểm sáng nào của lông bạc
      expect(dem(p, (r, g, bb) => r + g + bb > 420, [2, 38, 28, 33])).toBe(0);
      expect(bui(b).length).toBeGreaterThanOrEqual(2);
    }
    expect(bui(0).join()).not.toBe(bui(1).join());
  });
  it("Nhị Vĩ Linh Hồ: ĐÚNG hai chóp đuôi hồng, nhịp 1 nhắm mắt, nhịp 2 mở mắt đỏ", () => {
    const hong: Mau = (r, g, b) => r > 190 && r > g + 50 && r > b + 30;
    const mat = dung(0xe02840);
    for (const b of [0, 1]) expect(cum(moi("nhi_vi_linh_ho", b), hong, 8, [0, 15, 0, 26])).toBe(2);
    expect(dem(moi("nhi_vi_linh_ho", 0), mat)).toBe(0);
    expect(dem(moi("nhi_vi_linh_ho", 1), mat)).toBe(2);
  });
  it("Hồng Diệp Hồ: đống lá phủ ngang chân, đốm than đổi chỗ, tàn lửa bay LÊN ở nhịp 2", () => {
    const than = (b: number) => {
      const p = moi("hong_diep_ho", b);
      return Array.from({ length: p.w }, (_, x) => dem(p, dung(0xfff0a0), [x, x + 1, 32, 41])).join(
        "",
      );
    };
    const la: Mau = (r, g, b) => r > 170 && g < 130 && b < 60;
    for (const b of [0, 1]) {
      const p = moi("hong_diep_ho", b);
      for (let x = 4; x < 44; x += 8)
        expect(dem(p, la, [x, x + 8, 33, 41])).toBeGreaterThanOrEqual(10);
    }
    expect(than(0)).not.toBe(than(1));
    const lua: Mau = (r, g, b) => r > 220 && g > 90 && b < 130;
    const cao = (b: number) => {
      const p = moi("hong_diep_ho", b);
      for (let y = 0; y < p.h; y++) if (demMo(p, lua, [0, p.w, y, y + 1])) return y;
      return p.h;
    };
    expect(cao(0) - cao(1)).toBe(5);
  });
  it("Huyễn Hồ: ba đuôi chóp hồng, HAI bóng ảo (hồng, lam) đổi bên theo nhịp", () => {
    const am: Mau = (r, _g, b) => r > b;
    const lanh: Mau = (r, _g, b) => b > r + 20;
    const chop: Mau = (r, g, b) => r > 200 && b > 190 && g < 215 && r > g + 25;
    for (const b of [0, 1]) {
      const p = moi("huyen_ho", b);
      expect(cum(p, chop, 6, [0, 22, 0, 24])).toBe(3);
      expect(demMo(p, am)).toBeGreaterThanOrEqual(40);
      expect(demMo(p, lanh)).toBeGreaterThanOrEqual(40);
    }
    const ben = (b: number) => {
      const p = moi("huyen_ho", b);
      return demMo(p, am, [0, 10, 0, p.h]) - demMo(p, am, [30, 40, 0, p.h]);
    };
    expect(ben(0)).toBeGreaterThanOrEqual(10);
    expect(ben(1)).toBeLessThanOrEqual(-10);
  });
  it("Ngũ Vĩ Yêu Hồ: ĐÚNG năm mặt nạ (mười mắt), miệng khép nhịp 1, há nhịp 2", () => {
    const mieng = (b: number) => dem(moi("ngu_vi_yeu_ho", b), dung(0x801828));
    for (const b of [0, 1]) {
      expect(dem(moi("ngu_vi_yeu_ho", b), dung(0x201018))).toBe(10);
      expect(cum(moi("ngu_vi_yeu_ho", b), dung(0x801828))).toBe(5);
    }
    expect(mieng(0)).toBe(15); // năm nét ngang ba điểm
    expect(mieng(1)).toBe(10); // năm miệng tròn dọc hai điểm
  });
  it("Cửu Vĩ Thiên Hồ: ĐÚNG chín chóp đuôi, nhịp 1 sáng năm đuôi, nhịp 2 sáng bốn đuôi còn lại", () => {
    const sangDen = dung(0xfff0a0);
    const tatDen = dung(0xf09040);
    for (const [b, sang, tat] of [
      [0, 5, 4],
      [1, 4, 5],
    ] as const) {
      const p = moi("cuu_vi_thien_ho", b);
      expect(cum(p, sangDen, 3)).toBe(sang);
      expect(dem(p, tatDen)).toBe(tat);
      expect(demMo(p, (r, g, bb) => r > 200 && g > 150 && bb < 140)).toBeGreaterThanOrEqual(40);
    }
  });
});
