// Bản TỰ LÀM của nhân vật người chơi NAM (NV-01, #1826 lát a; QUYET_DINH_M3 mục 78 / 79): `drawCultivatorFrameTuLam` ở `client/scripts/gen-assets.mjs` phải giữ cỡ khung
// 32x40, đường chân, hướng / chế độ / số khung của `drawCultivatorFrame` (thay được mà không sửa logic), KHÔNG vẽ sẵn kiếm đeo lưng (game tự vẽ `weaponVisual`), và CHƯA
// được vào `atlas.png` khi người dùng chưa tick. Test chạy lệnh xem thử (`--xem-thu-tu-lam`) / lệnh trang duyệt (`--tu-lam`) rồi giải mã PNG.
import { execFileSync } from "node:child_process";
import crypto from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import zlib from "node:zlib";
import { beforeAll, describe, expect, it } from "vitest";
import { ITEMS } from "@tien-gioi/shared";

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
function tones(p: Img): number {
  const s = new Set<number>();
  for (let y = 0; y < p.h; y++)
    for (let x = 0; x < p.w; x++) if (solid(p, x, y)) s.add(hexAt(p, x, y));
  return s.size;
}

const DIRS = ["down", "up", "left", "right"] as const;
const MODES = [
  ["idle", 1],
  ["walk", 4],
  ["slash", 3],
] as const;
const OUT = 0x241c18;
const TRIM = 0x2b6e8f;

let img: Record<string, Img>;
let outDir: string;
beforeAll(() => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "tg-nv-"));
  outDir = fs.mkdtempSync(path.join(os.tmpdir(), "tg-nv-out-"));
  execFileSync(process.execPath, [SCRIPT, "--xem-thu-tu-lam", dir], { stdio: "pipe" });
  execFileSync(process.execPath, [SCRIPT, "--tu-lam", outDir], { stdio: "pipe" });
  img = {};
  for (const f of fs.readdirSync(dir))
    if (f.startsWith("nv-"))
      img[f.replace(/\.png$/, "")] = decode(fs.readFileSync(path.join(dir, f)));
  fs.rmSync(dir, { recursive: true, force: true });
  return () => fs.rmSync(outDir, { recursive: true, force: true });
}, 180_000);

const cu = (d: string, m: string, f: number) => img[`nv-cu-${d}-${m}-${f}`]!;
const moi = (d: string, m: string, f: number) => img[`nv-moi-${d}-${m}-${f}`]!;
function each(fn: (d: string, m: string, f: number) => void) {
  for (const d of DIRS) for (const [m, n] of MODES) for (let f = 0; f < n; f++) fn(d, m, f);
}

describe("nhân vật nam tự làm (NV-01)", () => {
  it("đủ 32 khung (4 hướng x đứng 1 + đi 4 + chém 3), mỗi khung 32x40 như bản đang dùng", () => {
    let n = 0;
    each((d, m, f) => {
      n++;
      expect([moi(d, m, f).w, moi(d, m, f).h], `${d}-${m}-${f}`).toEqual([32, 40]);
      expect([cu(d, m, f).w, cu(d, m, f).h]).toEqual([32, 40]);
    });
    expect(n).toBe(32);
  });

  it("đường chân trùng bản cũ ở khung đứng / đi (lệch tối đa 1 px do viền): nhân vật không lơ lửng hay chìm", () => {
    each((d, m, f) => {
      if (m === "slash") return; // lưỡi kiếm chém xuống thấp hơn chân
      expect(
        Math.abs(bottomRow(moi(d, m, f)) - bottomRow(cu(d, m, f))),
        `${d}-${m}-${f}`,
      ).toBeLessThanOrEqual(1);
    });
  });

  it("khung đứng / đi không chạm mép trái / phải / dưới của khung (không bị cắt cụt)", () => {
    each((d, m, f) => {
      if (m === "slash") return; // lưỡi kiếm vươn tới mép như bản cũ
      const p = moi(d, m, f);
      for (let y = 0; y < p.h; y++)
        expect(solid(p, 0, y) || solid(p, p.w - 1, y), `${d}-${m}-${f} hàng ${y}`).toBe(false);
      for (let x = 0; x < p.w; x++)
        expect(solid(p, x, p.h - 1), `${d}-${m}-${f} cột ${x}`).toBe(false);
    });
  });

  it("có viền tối bao quanh và nhiều tông màu hơn bản cũ (khối sáng tối)", () => {
    for (const d of DIRS) {
      const p = moi(d, "idle", 0);
      expect(count(p, OUT), d).toBeGreaterThan(60);
      expect(tones(p), d).toBeGreaterThanOrEqual(tones(cu(d, "idle", 0)) + 2);
    }
  });

  it("bốn hướng là bốn hình khác nhau; nhìn xuống có hai mắt + viền áo, nhìn lên không có mắt", () => {
    const set = new Set(DIRS.map((d) => sha(moi(d, "idle", 0))));
    expect(set.size).toBe(4);
    // đốm sáng trong mắt (trắng tinh) chỉ có ở mặt: xuống 2, nghiêng 1, lên 0
    const glint = (d: string) => count(moi(d, "idle", 0), 0xffffff, [8, 14]);
    expect(glint("down")).toBe(2);
    expect(glint("left")).toBe(1);
    expect(glint("right")).toBe(1);
    expect(glint("up")).toBe(0);
    for (const d of DIRS) expect(count(moi(d, "idle", 0), TRIM), d).toBeGreaterThanOrEqual(6);
  });

  it("trái và phải là ảnh GƯƠNG của nhau ở khung đứng (không lệch dáng giữa hai hướng)", () => {
    const l = moi("left", "idle", 0);
    const r = moi("right", "idle", 0);
    let same = 0;
    let total = 0;
    // nhân vật vẽ quanh trục x = 16 (không phải 15,5) nên gương của cột x là cột 32 - x
    for (let y = 0; y < 40; y++)
      for (let x = 1; x < 32; x++) {
        if (!solid(l, x, y) && !solid(r, 32 - x, y)) continue;
        total++;
        if (solid(l, x, y) && solid(r, 32 - x, y) && hexAt(l, x, y) === hexAt(r, 32 - x, y)) same++;
      }
    // làm tròn toạ độ lẻ khiến vài điểm lệch 1 px giữa hai chiều; phần lớn phải trùng
    expect(same / total).toBeGreaterThan(0.9);
  });

  it("đi: bốn nhịp không giống hệt nhau, nhịp 0 và 2 đổi chân; chém: ba khung khác nhau và có lưỡi kiếm sáng", () => {
    for (const d of DIRS) {
      expect(sha(moi(d, "walk", 0)), d).not.toBe(sha(moi(d, "walk", 2)));
      expect(sha(moi(d, "walk", 0)), d).not.toBe(sha(moi(d, "walk", 1)));
      expect(new Set([0, 1, 2].map((f) => sha(moi(d, "slash", f)))).size, d).toBe(3);
      for (const f of [0, 1, 2])
        expect(count(moi(d, "slash", f), 0xe8f6ff), `${d}-${f}`).toBeGreaterThanOrEqual(6);
    }
  });

  it("KHÔNG vẽ sẵn kiếm ở khung đứng / đi (game tự vẽ kiếm theo vũ khí; vẽ thêm sẽ thành hai thanh chéo nhau)", () => {
    each((d, m, f) => {
      if (m === "slash") return;
      // màu lưỡi kiếm của khung chém không được xuất hiện ngoài khung chém
      expect(count(moi(d, m, f), 0xe8f6ff) + count(moi(d, m, f), 0x9ad8f0), `${d}-${m}-${f}`).toBe(
        0,
      );
    });
    expect(SCRIPT_TEXT).not.toMatch(/backSword/);
  });

  it("CHƯA thay hình thật: khung `me-*` trong atlas.png vẫn là bản đang dùng", () => {
    const atlas = JSON.parse(fs.readFileSync(path.join(ASSETS, "atlas.json"), "utf-8")) as {
      frames: Record<string, { frame: { x: number; y: number; w: number; h: number } }>;
    };
    const sheet = decode(fs.readFileSync(path.join(ASSETS, "atlas.png")));
    const cut = (name: string): Img => {
      const f = atlas.frames[name]!.frame;
      const data = new Uint8Array(f.w * f.h * 4);
      for (let y = 0; y < f.h; y++) {
        const src = ((f.y + y) * sheet.w + f.x) * 4;
        data.set(sheet.data.subarray(src, src + f.w * 4), y * f.w * 4);
      }
      return { w: f.w, h: f.h, data };
    };
    for (const d of DIRS) {
      expect(sha(cut(`me-idle-${d}`)), d).toBe(sha(cu(d, "idle", 0)));
      expect(sha(cut(`me-idle-${d}`)), d).not.toBe(sha(moi(d, "idle", 0)));
      for (let f = 0; f < 4; f++) expect(sha(cut(`me-walk-${d}-${f}`))).toBe(sha(cu(d, "walk", f)));
    }
  });
});

describe("bảng nhuộm 12 pháp bào", () => {
  it("ROBE_TINTS trong gen-assets.mjs khớp TỪNG pháp bào của `shared` (id + màu, đúng thứ tự): thêm / đổi màu áo mà quên bảng thì đỏ", () => {
    const block = /const ROBE_TINTS = \[([\s\S]*?)\n\];/.exec(SCRIPT_TEXT);
    expect(block, "không thấy ROBE_TINTS").not.toBeNull();
    const rows = [...block![1]!.matchAll(/\["([a-z_]+)", (0x[0-9a-f]{6})\]/g)].map((m) => [
      m[1],
      Number(m[2]),
    ]);
    const robes = ITEMS.filter((i) => i.equip?.slot === "robe").map((i) => [i.id, i.color]);
    expect(robes.length).toBeGreaterThanOrEqual(12);
    expect(rows).toEqual(robes);
  });
});

describe("NV-01 ở trang duyệt (docs/art/tu-lam)", () => {
  it("T.png là dải 8 khung của bản tự làm (đi xuống 4 rồi đi phải 4); manifest khai chữ T, co_goc [32, 40], so_khung 8, ngày của đúng mã", () => {
    const strip = decode(fs.readFileSync(path.join(outDir, "NV-01", "T.png")));
    expect([strip.w, strip.h]).toEqual([256, 40]);
    for (let i = 0; i < 8; i++) {
      const data = new Uint8Array(32 * 40 * 4);
      for (let y = 0; y < 40; y++) {
        const src = (y * strip.w + i * 32) * 4;
        data.set(strip.data.subarray(src, src + 32 * 4), y * 32 * 4);
      }
      expect(sha({ w: 32, h: 40, data }), `khung ${i}`).toBe(
        sha(moi(i < 4 ? "down" : "right", "walk", i % 4)),
      );
    }
    const made = JSON.parse(fs.readFileSync(path.join(outDir, "manifest.json"), "utf-8")) as {
      ma: Record<string, { phuong_an: Record<string, unknown>[] }>;
    };
    expect(made.ma["NV-01"]!.phuong_an).toHaveLength(1);
    expect(made.ma["NV-01"]!.phuong_an[0]).toMatchObject({
      chu: "T",
      anh: "NV-01/T.png",
      co_goc: [32, 40],
      so_khung: 8,
      ngay: "2026-12-05",
    });
    // ngày ghi theo TỪNG mã (Hôi Lang vẽ 03/12, không bị kéo theo ngày của mã khác)
    expect(made.ma["Q-02"]!.phuong_an[0]).toMatchObject({ ngay: "2026-12-03" });
  });

  it("tệp TRONG REPO khớp bản sinh từng byte (sửa hình thì chạy lại `node client/scripts/gen-assets.mjs --tu-lam`)", () => {
    const read = (dir: string) =>
      (
        JSON.parse(fs.readFileSync(path.join(dir, "manifest.json"), "utf-8")) as {
          ma: Record<string, unknown>;
        }
      ).ma["NV-01"];
    expect(read(REPO_TU_LAM)).toEqual(read(outDir));
    expect(
      fs
        .readFileSync(path.join(REPO_TU_LAM, "NV-01", "T.png"))
        .equals(fs.readFileSync(path.join(outDir, "NV-01", "T.png"))),
    ).toBe(true);
  });
});
