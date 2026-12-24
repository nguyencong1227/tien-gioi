// Bản TỰ LÀM của nhân vật người chơi NỮ (NV-02, #1826; A chốt 05/12: GIỮ chibi 32x40 BỐN hướng, cùng hàm vẽ với nam, `nu = true`). Nữ chỉ là các NÉT THÊM trên thân chung
// (tóc dài buông, hoa cài hồng, dải lụa hồng) nên phải giữ cỡ khung, đường chân, số khung của nam; chỉ vào TRANG DUYỆT (`docs/art/tu-lam/NV-02/T.png`), game vẫn dùng thân nữ
// Xianxia (`me-nu-*` của gói `than_xianxia`) tới khi người dùng tick: KHÔNG có khung chibi nữ nào trong `client/public`. Test chạy `--xem-thu-tu-lam` / `--tu-lam` rồi giải mã PNG.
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
function bottomRow(p: Img): number {
  for (let y = p.h - 1; y >= 0; y--) for (let x = 0; x < p.w; x++) if (solid(p, x, y)) return y;
  return -1;
}

const DIRS = ["down", "up", "left", "right"] as const;
const MODES = [
  ["idle", 1],
  ["walk", 4],
  ["slash", 3],
] as const;
const HAIR = 0x1f1a17;
const PINK = 0xe58fa7;
const PINK_D = 0xc4627f;

let img: Record<string, Img>;
let outDir: string;
beforeAll(() => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "tg-nu-"));
  outDir = fs.mkdtempSync(path.join(os.tmpdir(), "tg-nu-out-"));
  execFileSync(process.execPath, [SCRIPT, "--xem-thu-tu-lam", dir], { stdio: "pipe" });
  execFileSync(process.execPath, [SCRIPT, "--tu-lam", outDir], { stdio: "pipe" });
  img = {};
  for (const f of fs.readdirSync(dir))
    if (f.startsWith("nv-"))
      img[f.replace(/\.png$/, "")] = decode(fs.readFileSync(path.join(dir, f)));
  fs.rmSync(dir, { recursive: true, force: true });
  return () => fs.rmSync(outDir, { recursive: true, force: true });
}, 180_000);

const nam = (d: string, m: string, f: number) => img[`nv-moi-${d}-${m}-${f}`]!;
const nu = (d: string, m: string, f: number) => img[`nv-nu-${d}-${m}-${f}`]!;
function each(fn: (d: string, m: string, f: number) => void) {
  for (const d of DIRS) for (const [m, n] of MODES) for (let f = 0; f < n; f++) fn(d, m, f);
}
/** Số điểm khác nhau (màu hoặc độ trong) giữa hai khung cùng cỡ. */
function diff(a: Img, b: Img): number {
  let n = 0;
  for (let i = 0; i < a.data.length; i += 4)
    if (
      a.data[i] !== b.data[i] ||
      a.data[i + 1] !== b.data[i + 1] ||
      a.data[i + 2] !== b.data[i + 2] ||
      a.data[i + 3] !== b.data[i + 3]
    )
      n++;
  return n;
}

describe("nhân vật nữ tự làm (NV-02)", () => {
  it("đủ 32 khung (4 hướng x đứng 1 + đi 4 + chém 3), mỗi khung 32x40 như nam", () => {
    let n = 0;
    each((d, m, f) => {
      n++;
      expect(nu(d, m, f), `thiếu nv-nu-${d}-${m}-${f}`).toBeDefined();
      expect([nu(d, m, f).w, nu(d, m, f).h], `${d}-${m}-${f}`).toEqual([32, 40]);
    });
    expect(n).toBe(32);
  });

  it("là THÂN CHUNG với nam + nét thêm: mỗi khung khác nam 30-120 điểm (không trùng nam, cũng không thành hình khác hẳn), đường chân giữ nguyên", () => {
    each((d, m, f) => {
      const n = diff(nu(d, m, f), nam(d, m, f));
      expect(n, `${d}-${m}-${f}`).toBeGreaterThanOrEqual(30);
      expect(n, `${d}-${m}-${f}`).toBeLessThanOrEqual(120);
      expect(bottomRow(nu(d, m, f)), `${d}-${m}-${f}`).toBe(bottomRow(nam(d, m, f)));
    });
  });

  it("hoa cài + dải lụa HỒNG có ở mọi khung của cả bốn hướng; bản nam không có điểm hồng nào", () => {
    each((d, m, f) => {
      expect(count(nu(d, m, f), PINK), `${d}-${m}-${f}`).toBeGreaterThanOrEqual(8);
      expect(count(nam(d, m, f), PINK) + count(nam(d, m, f), PINK_D), `${d}-${m}-${f}`).toBe(0);
    });
  });

  it("tóc DÀI buông tới eo (hàng 15-27 nhiều tóc hơn nam ít nhất 15 điểm) ở mọi hướng, kể cả lúc đi", () => {
    each((d, m, f) => {
      expect(
        count(nu(d, m, f), HAIR, [15, 27]) - count(nam(d, m, f), HAIR, [15, 27]),
        `${d}-${m}-${f}`,
      ).toBeGreaterThanOrEqual(15);
    });
  });

  it("bốn hướng là bốn hình khác nhau; mắt như nam (xuống 2 đốm sáng, nghiêng 1, lên 0); môi hồng chỉ ở mặt trước", () => {
    expect(new Set(DIRS.map((d) => sha(nu(d, "idle", 0)))).size).toBe(4);
    const glint = (d: string) => count(nu(d, "idle", 0), 0xffffff, [8, 14]);
    expect([glint("down"), glint("left"), glint("right"), glint("up")]).toEqual([2, 1, 1, 0]);
    // môi (hồng đậm) ở hàng mặt: nhìn xuống 2 điểm, nhìn lên không có
    expect(count(nu("down", "idle", 0), PINK_D, [13, 17])).toBe(2);
    expect(count(nu("up", "idle", 0), PINK_D, [8, 16])).toBe(0);
  });

  it("khung đứng / đi không chạm mép trái / phải / dưới (tóc dài và dải lụa không bị cắt cụt)", () => {
    each((d, m, f) => {
      if (m === "slash") return; // lưỡi kiếm vươn tới mép như nam
      const p = nu(d, m, f);
      for (let y = 0; y < p.h; y++)
        expect(solid(p, 0, y) || solid(p, p.w - 1, y), `${d}-${m}-${f} hàng ${y}`).toBe(false);
      for (let x = 0; x < p.w; x++)
        expect(solid(p, x, p.h - 1), `${d}-${m}-${f} cột ${x}`).toBe(false);
    });
  });

  it("trái và phải là ảnh GƯƠNG của nhau ở khung đứng (tóc dài nằm SAU lưng ở cả hai chiều)", () => {
    const l = nu("left", "idle", 0);
    const r = nu("right", "idle", 0);
    let same = 0;
    let total = 0;
    for (let y = 0; y < 40; y++)
      for (let x = 1; x < 32; x++) {
        if (!solid(l, x, y) && !solid(r, 32 - x, y)) continue;
        total++;
        if (solid(l, x, y) && solid(r, 32 - x, y) && hexAt(l, x, y) === hexAt(r, 32 - x, y)) same++;
      }
    expect(same / total).toBeGreaterThan(0.9);
    // nhìn phải: tóc dài (hàng 15-27) nằm nửa TRÁI khung; nhìn trái thì ngược lại
    const half = (p: Img, left: boolean) => {
      let n = 0;
      for (let y = 15; y <= 27; y++)
        for (let x = left ? 0 : 16; x < (left ? 16 : 32); x++)
          if (solid(p, x, y) && hexAt(p, x, y) === HAIR) n++;
      return n;
    };
    expect(half(r, true)).toBeGreaterThan(half(r, false) + 10);
    expect(half(l, false)).toBeGreaterThan(half(l, true) + 10);
  });

  it("đi: nhịp 0 khác nhịp 1 và 2; chém: ba khung khác nhau, có lưỡi kiếm sáng; đứng / đi KHÔNG vẽ sẵn kiếm", () => {
    for (const d of DIRS) {
      expect(sha(nu(d, "walk", 0)), d).not.toBe(sha(nu(d, "walk", 2)));
      expect(sha(nu(d, "walk", 0)), d).not.toBe(sha(nu(d, "walk", 1)));
      expect(new Set([0, 1, 2].map((f) => sha(nu(d, "slash", f)))).size, d).toBe(3);
      for (const f of [0, 1, 2])
        expect(count(nu(d, "slash", f), 0xe8f6ff), `${d}-${f}`).toBeGreaterThanOrEqual(6);
    }
    each((d, m, f) => {
      if (m === "slash") return;
      expect(count(nu(d, m, f), 0xe8f6ff) + count(nu(d, m, f), 0x9ad8f0), `${d}-${m}-${f}`).toBe(0);
    });
  });

  it("CHƯA vào game: không khung chibi nữ nào trong atlas.json (thân nữ đang chạy là `me-nu-*` của gói than_xianxia, tên bộ khung chibi phải KHÁC)", () => {
    const atlas = JSON.parse(fs.readFileSync(path.join(ASSETS, "atlas.json"), "utf-8")) as {
      frames: Record<string, unknown>;
    };
    const keys = Object.keys(atlas.frames);
    expect(keys.length).toBeGreaterThan(100);
    expect(keys.filter((k) => /(^|-)nu(-|$)|chibi/.test(k))).toEqual([]);
    // dáng nữ chỉ được gọi ở lệnh xem thử / trang duyệt, không ở buildAtlas
    const build = /function buildAtlas\(\) \{[\s\S]*?\n\}\n/.exec(SCRIPT_TEXT);
    expect(build, "không thấy buildAtlas").not.toBeNull();
    expect(build![0]).not.toMatch(/drawCultivatorFrameTuLam/);
  });
});

describe("NV-02 ở trang duyệt (docs/art/tu-lam)", () => {
  it("T.png là dải 8 khung NỮ (đi xuống 4 rồi đi phải 4); manifest khai chữ T, co_goc [32, 40], so_khung 8; NV-01 vẫn là bản NAM", () => {
    const cutStrip = (ma: string, i: number): Img => {
      const strip = decode(fs.readFileSync(path.join(outDir, ma, "T.png")));
      expect([strip.w, strip.h], ma).toEqual([256, 40]);
      const data = new Uint8Array(32 * 40 * 4);
      for (let y = 0; y < 40; y++) {
        const src = (y * strip.w + i * 32) * 4;
        data.set(strip.data.subarray(src, src + 32 * 4), y * 32 * 4);
      }
      return { w: 32, h: 40, data };
    };
    for (let i = 0; i < 8; i++) {
      const d = i < 4 ? "down" : "right";
      expect(sha(cutStrip("NV-02", i)), `nữ khung ${i}`).toBe(sha(nu(d, "walk", i % 4)));
      expect(sha(cutStrip("NV-01", i)), `nam khung ${i}`).toBe(sha(nam(d, "walk", i % 4)));
    }
    const made = JSON.parse(fs.readFileSync(path.join(outDir, "manifest.json"), "utf-8")) as {
      ma: Record<string, { phuong_an: Record<string, unknown>[] }>;
    };
    expect(made.ma["NV-02"]!.phuong_an).toHaveLength(1);
    expect(made.ma["NV-02"]!.phuong_an[0]).toMatchObject({
      chu: "T",
      anh: "NV-02/T.png",
      co_goc: [32, 40],
      so_khung: 8,
      ngay: "2026-12-05",
    });
    // NV-02 đã có thẻ ở duyet.json: không khai doi_tuong / nhom / hien_tai (hợp đồng docs/art/tu-lam/README.md)
    expect(Object.keys(made.ma["NV-02"]!)).toEqual(["phuong_an"]);
  });

  it("tệp TRONG REPO khớp bản sinh từng byte (sửa hình thì chạy lại `node client/scripts/gen-assets.mjs --tu-lam`)", () => {
    const read = (dir: string) =>
      (
        JSON.parse(fs.readFileSync(path.join(dir, "manifest.json"), "utf-8")) as {
          ma: Record<string, unknown>;
        }
      ).ma["NV-02"];
    expect(read(REPO_TU_LAM)).toBeDefined();
    expect(read(REPO_TU_LAM)).toEqual(read(outDir));
    expect(
      fs
        .readFileSync(path.join(REPO_TU_LAM, "NV-02", "T.png"))
        .equals(fs.readFileSync(path.join(outDir, "NV-02", "T.png"))),
    ).toBe(true);
  });
});
