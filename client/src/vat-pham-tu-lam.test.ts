// ICON VẬT PHẨM TỰ LÀM (#1828, 2D-4; QUYET_DINH_M3 mục 78 / 79): MẪU phong cách bốn icon (`drawItemIconTuLam` ở `client/scripts/gen-assets.mjs`). Giữ cỡ 24x24 và bóng đổ
// của `drawItemIcon` (thay được mà không sửa logic), chỉ vào TRANG DUYỆT (`docs/art/tu-lam/<mã>/T.png`), CHƯA vào `atlas.png` / `items/` khi người dùng chưa tick.
// Test chạy `--xem-thu-tu-lam` / `--tu-lam` rồi giải mã PNG.
import { execFileSync } from "node:child_process";
import crypto from "node:crypto";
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
const sha = (p: Img) => crypto.createHash("sha256").update(p.data).digest("hex");
const SCRIPT = fileURLToPath(new URL("../scripts/gen-assets.mjs", import.meta.url));
const SCRIPT_TEXT = fs.readFileSync(SCRIPT, "utf-8");
const ASSETS = fileURLToPath(new URL("../public/assets/", import.meta.url));
const REPO_TU_LAM = fileURLToPath(new URL("../../docs/art/tu-lam/", import.meta.url));

const solid = (p: Img, x: number, y: number) => p.data[(y * p.w + x) * 4 + 3] === 255;
const hexAt = (p: Img, x: number, y: number) => {
  const i = (y * p.w + x) * 4;
  return (p.data[i]! << 16) | (p.data[i + 1]! << 8) | p.data[i + 2]!;
};
function count(p: Img, hex: number, rows?: [number, number]): number {
  let n = 0;
  for (let y = rows?.[0] ?? 0; y <= (rows?.[1] ?? p.h - 1); y++)
    for (let x = 0; x < p.w; x++) if (solid(p, x, y) && hexAt(p, x, y) === hex) n++;
  return n;
}

/** Icon đã có bản tự làm: id vật phẩm -> [mã trang duyệt, màu viền] (thêm icon ở `VAT_PHAM_TU_LAM` thì thêm dòng ở đây). */
const CASES = [
  ["hoi_huyet_dan", "VP-001", 0x3a0f0d],
  ["lang_nha_kiem", "VP-079", 0x2a2018],
  ["lang_nha_phu", "VP-080", 0x26211c],
  ["tho_nhung_bao", "VP-081", 0x3a3226],
] as const;
const FANG = 0xf6f0e2;

let img: Record<string, Img>;
let outDir: string;
beforeAll(() => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "tg-vp-"));
  outDir = fs.mkdtempSync(path.join(os.tmpdir(), "tg-vp-out-"));
  execFileSync(process.execPath, [SCRIPT, "--xem-thu-tu-lam", dir], { stdio: "pipe" });
  execFileSync(process.execPath, [SCRIPT, "--tu-lam", outDir], { stdio: "pipe" });
  img = {};
  for (const f of fs.readdirSync(dir))
    if (f.startsWith("vp-"))
      img[f.replace(/\.png$/, "")] = decode(fs.readFileSync(path.join(dir, f)));
  fs.rmSync(dir, { recursive: true, force: true });
  return () => fs.rmSync(outDir, { recursive: true, force: true });
}, 60000);

const cu = (id: string) => img[`vp-cu-${id}`]!;
const moi = (id: string) => img[`vp-moi-${id}`]!;
function tones(p: Img): number {
  const s = new Set<number>();
  for (let y = 0; y < p.h; y++)
    for (let x = 0; x < p.w; x++) if (solid(p, x, y)) s.add(hexAt(p, x, y));
  return s.size;
}
const alphaAt = (p: Img, x: number, y: number) => p.data[(y * p.w + x) * 4 + 3]!;
/** Số điểm đặc KHÔNG phải viền mà chạm nền trong suốt / bóng (4 hướng): thân lộ ra ngoài viền. */
function bare(p: Img, out: number): number {
  let n = 0;
  for (let y = 1; y < p.h - 1; y++)
    for (let x = 1; x < p.w - 1; x++) {
      if (!solid(p, x, y) || hexAt(p, x, y) === out) continue;
      if (!solid(p, x - 1, y) || !solid(p, x + 1, y) || !solid(p, x, y - 1) || !solid(p, x, y + 1))
        n++;
    }
  return n;
}

describe("icon vật phẩm tự làm: khung chung", () => {
  it("bảng CASES khớp VAT_PHAM_TU_LAM trong gen-assets.mjs (thêm icon mà quên ca canh thì đỏ)", () => {
    const block = /const VAT_PHAM_TU_LAM = \{([\s\S]*?)\n\};/.exec(SCRIPT_TEXT);
    expect(block, "không thấy VAT_PHAM_TU_LAM").not.toBeNull();
    const ids = [...block![1]!.matchAll(/^ {2}([a-z_]+): \{/gm)].map((m) => m[1]);
    const mas = [...block![1]!.matchAll(/ma: "([A-Z]+-\d+)"/g)].map((m) => m[1]);
    expect(ids.map((id, i) => [id, mas[i]])).toEqual(CASES.map((c) => [c[0], c[1]]));
  });

  it.each(CASES)("%s: 24x24 như bản đang dùng, không chạm mép khung", (id) => {
    const p = moi(id);
    expect([p.w, p.h]).toEqual([24, 24]);
    expect([cu(id).w, cu(id).h]).toEqual([24, 24]);
    for (let i = 0; i < 24; i++) {
      expect(solid(p, 0, i) || solid(p, 23, i), `hàng ${i}`).toBe(false);
      expect(solid(p, i, 0) || solid(p, i, 23), `cột ${i}`).toBe(false);
    }
  });

  it.each(CASES)(
    "%s: giữ bóng đổ dưới chân của bản đang dùng (đen bán trong suốt quanh hàng 21), bóng không đè lên thân",
    (id) => {
      const p = moi(id);
      let shadow = 0;
      for (let y = 19; y <= 23; y++)
        for (let x = 0; x < 24; x++) {
          const a = alphaAt(p, x, y);
          if (a > 0 && a < 255) {
            expect(hexAt(p, x, y), `${x},${y}`).toBe(0);
            shadow++;
          }
        }
      expect(shadow).toBeGreaterThanOrEqual(8);
      // phía trên hàng 19 không có điểm bán trong suốt nào (thân là điểm đặc, không răng cưa mờ)
      for (let y = 0; y < 19; y++)
        for (let x = 0; x < 24; x++) expect([0, 255], `${x},${y}`).toContain(alphaAt(p, x, y));
    },
  );

  it.each(CASES)(
    "%s: viền tối KÍN quanh thân (không điểm thân nào lộ ra nền), nhiều tông hơn bản cũ, khác hẳn bản cũ",
    (id, _ma, out) => {
      expect(count(moi(id), out)).toBeGreaterThan(30);
      expect(bare(moi(id), out)).toBe(0);
      expect(tones(moi(id))).toBeGreaterThanOrEqual(tones(cu(id)) + 3);
      expect(sha(moi(id))).not.toBe(sha(cu(id)));
    },
  );

  it("bốn icon là bốn hình khác nhau", () => {
    expect(new Set(CASES.map(([id]) => sha(moi(id)))).size).toBe(CASES.length);
  });

  it.each(CASES)(
    "%s: CHƯA thay hình thật: khung `item-<id>` trong atlas.png và tệp `items/<id>.png` vẫn là bản đang dùng",
    (id) => {
      const atlas = JSON.parse(fs.readFileSync(path.join(ASSETS, "atlas.json"), "utf-8")) as {
        frames: Record<string, { frame: { x: number; y: number; w: number; h: number } }>;
      };
      const sheet = decode(fs.readFileSync(path.join(ASSETS, "atlas.png")));
      const f = atlas.frames[`item-${id}`]!.frame;
      const data = new Uint8Array(f.w * f.h * 4);
      for (let y = 0; y < f.h; y++) {
        const src = ((f.y + y) * sheet.w + f.x) * 4;
        data.set(sheet.data.subarray(src, src + f.w * 4), y * f.w * 4);
      }
      const cut = { w: f.w, h: f.h, data };
      expect(sha(cut)).toBe(sha(cu(id)));
      expect(sha(cut)).not.toBe(sha(moi(id)));
      expect(sha(decode(fs.readFileSync(path.join(ASSETS, "items", `${id}.png`))))).toBe(
        sha(cu(id)),
      );
      const build = /function buildAtlas\(\) \{[\s\S]*?\n\}\n/.exec(SCRIPT_TEXT);
      expect(build![0]).not.toMatch(/drawItemIconTuLam/);
    },
  );
});

describe("Hồi Huyết Đan tự làm (VP-001)", () => {
  const p = () => moi("hoi_huyet_dan");
  it("khối cầu bốn tông đỏ, sáng ở TRÊN-TRÁI và tối ở DƯỚI-PHẢI", () => {
    for (const t of [0x7a1a17, 0xb02a25, 0xd9433b, 0xf0736a])
      expect(count(p(), t), t.toString(16)).toBeGreaterThan(8);
    const quarter = (hex: number, x0: number, y0: number) => {
      let n = 0;
      for (let y = y0; y < y0 + 12; y++)
        for (let x = x0; x < x0 + 12; x++) if (solid(p(), x, y) && hexAt(p(), x, y) === hex) n++;
      return n;
    };
    expect(quarter(0xf0736a, 0, 0)).toBeGreaterThan(8);
    expect(quarter(0xf0736a, 12, 12)).toBe(0);
    expect(quarter(0x7a1a17, 12, 12)).toBeGreaterThan(quarter(0x7a1a17, 0, 0) + 8);
  });
  it("đốm sáng trắng ở trên-trái; vân đan là MỘT cung LỆCH phải (không cân giữa như miệng cười), không có chấm sáng nào phía trên cung", () => {
    expect(count(p(), 0xffffff, [5, 8])).toBeGreaterThanOrEqual(4);
    expect(count(p(), 0xffffff, [9, 23])).toBe(0);
    expect(count(p(), 0xffb3a6, [10, 16])).toBeGreaterThanOrEqual(10);
    expect(count(p(), 0xffb3a6, [0, 9])).toBe(0);
    // lệch phải: nửa phải (x >= 12) nhiều điểm cung hơn hẳn nửa trái
    let left = 0;
    let right = 0;
    for (let y = 0; y < 24; y++)
      for (let x = 0; x < 24; x++)
        if (solid(p(), x, y) && hexAt(p(), x, y) === 0xffb3a6) {
          if (x < 12) left++;
          else right++;
        }
    expect(right).toBeGreaterThanOrEqual(left + 4);
    expect(count(p(), 0xffc9b8)).toBe(0);
  });
});

describe("Lang Nha Kiếm tự làm (VP-079)", () => {
  const p = () => moi("lang_nha_kiem");
  it("lưỡi chéo dưới-trái -> trên-phải như bản đang dùng: mũi kiếm ở góc trên-phải, đầu chuôi ở góc dưới-trái", () => {
    const has = (x0: number, y0: number) => {
      for (let y = y0; y < y0 + 8; y++)
        for (let x = x0; x < x0 + 8; x++) if (solid(p(), x, y)) return true;
      return false;
    };
    expect(has(16, 0)).toBe(true);
    expect(has(0, 16)).toBe(true);
    expect(has(0, 0)).toBe(false);
    expect(has(16, 16)).toBe(false);
  });
  it("lưỡi hai mặt: mặt sáng và mặt tối đều có, ngăn bởi sống kiếm sẫm; nanh ngà ở chắn kiếm + đầu chuôi + ba đốm khảm", () => {
    expect(count(p(), 0xece4d4)).toBeGreaterThan(12);
    expect(count(p(), 0xada186)).toBeGreaterThan(8);
    expect(count(p(), 0x6c6554)).toBeGreaterThan(5);
    expect(count(p(), FANG)).toBeGreaterThanOrEqual(10);
    // chắn kiếm có lõi đồng, chuôi gỗ quấn dây
    expect(count(p(), 0xb8862e)).toBeGreaterThan(3);
    expect(count(p(), 0x7a5a3a)).toBeGreaterThan(3);
    expect(count(p(), 0x3e2c1c)).toBeGreaterThanOrEqual(1);
  });
});

describe("Lang Nha Phù tự làm (VP-080)", () => {
  const p = () => moi("lang_nha_phu");
  it("thẻ đá ba tông (mép trái sáng, mép phải tối), dây + tua đỏ, HAI nanh ngà hai bên (trái và phải đều có)", () => {
    expect(count(p(), 0x9c9585)).toBeGreaterThan(30);
    expect(count(p(), 0xbfbab0)).toBeGreaterThan(8);
    expect(count(p(), 0x6a655a)).toBeGreaterThan(8);
    expect(count(p(), 0xb3261e)).toBeGreaterThanOrEqual(8);
    let left = 0;
    let right = 0;
    for (let y = 0; y < 24; y++)
      for (let x = 0; x < 24; x++)
        if (solid(p(), x, y) && hexAt(p(), x, y) === FANG) {
          if (x < 12) left++;
          else right++;
        }
    expect(left).toBeGreaterThanOrEqual(4);
    expect(right).toBeGreaterThanOrEqual(4);
  });
  it("linh văn lam là nét TRỪU TƯỢNG đối xứng trái-phải quanh trục dọc (không thành hình chữ)", () => {
    const RUNE = 0x9fd0ea;
    expect(count(p(), RUNE)).toBeGreaterThanOrEqual(10);
    for (let y = 0; y < 24; y++)
      for (let x = 0; x < 24; x++)
        if (solid(p(), x, y) && hexAt(p(), x, y) === RUNE)
          expect(hexAt(p(), 24 - x, y), `${x},${y}`).toBe(RUNE);
  });
});

describe("Thố Nhung Bào tự làm (VP-081)", () => {
  const p = () => moi("tho_nhung_bao");
  it("áo ba tông (nửa phải tối hơn nửa trái), cổ + đai lục, nút đai vàng", () => {
    const side = (hex: number, x0: number, x1: number) => {
      let n = 0;
      for (let y = 0; y < 24; y++)
        for (let x = x0; x <= x1; x++) if (solid(p(), x, y) && hexAt(p(), x, y) === hex) n++;
      return n;
    };
    expect(side(0xe9e1cf, 0, 11)).toBeGreaterThan(side(0xe9e1cf, 12, 23) + 15);
    expect(side(0xb6b0a1, 12, 23)).toBeGreaterThan(side(0xb6b0a1, 0, 11) + 15);
    expect(count(p(), 0x4ba368)).toBeGreaterThan(12);
    expect(count(p(), 0xe8c25a)).toBeGreaterThanOrEqual(2);
  });
  it("viền LÔNG trắng (lông Linh Thố): gấu áo so le hai hàng 19-20 và ở cả hai cổ tay", () => {
    expect(count(p(), 0xffffff, [19, 20])).toBeGreaterThanOrEqual(10);
    expect(count(p(), 0xffffff, [19, 19])).toBeGreaterThanOrEqual(4);
    expect(count(p(), 0xffffff, [20, 20])).toBeGreaterThanOrEqual(4);
    let left = 0;
    let right = 0;
    for (let y = 12; y <= 16; y++)
      for (let x = 0; x < 24; x++)
        if (solid(p(), x, y) && hexAt(p(), x, y) === 0xffffff) {
          if (x < 12) left++;
          else right++;
        }
    expect(left).toBeGreaterThanOrEqual(2);
    expect(right).toBeGreaterThanOrEqual(2);
  });
});

describe("trang duyệt: bốn icon vào manifest thành phương án T", () => {
  it.each(CASES)("%s -> %s/T.png 24x24 đúng bản tự làm; tệp trong repo khớp bản sinh", (id, ma) => {
    const m = JSON.parse(fs.readFileSync(path.join(outDir, "manifest.json"), "utf-8")) as {
      ma: Record<string, { doi_tuong?: string; phuong_an: Array<Record<string, unknown>> }>;
    };
    const e = m.ma[ma]!;
    // thẻ VP đã có ở duyet.json: không khai doi_tuong / hien_tai
    expect(e.doi_tuong).toBeUndefined();
    expect(e.phuong_an).toHaveLength(1);
    expect(e.phuong_an[0]).toMatchObject({
      chu: "T",
      anh: `${ma}/T.png`,
      co_goc: [24, 24],
      so_khung: 1,
    });
    expect(String(e.phuong_an[0]!.chu_thich)).not.toMatch(/[\u3400-\u9fff]/);
    const t = decode(fs.readFileSync(path.join(outDir, ma, "T.png")));
    expect(sha(t)).toBe(sha(moi(id)));
    expect(sha(decode(fs.readFileSync(path.join(REPO_TU_LAM, ma, "T.png"))))).toBe(sha(t));
    const repo = JSON.parse(fs.readFileSync(path.join(REPO_TU_LAM, "manifest.json"), "utf-8")) as {
      ma: Record<string, unknown>;
    };
    expect(repo.ma[ma]).toEqual(e);
  });
});
