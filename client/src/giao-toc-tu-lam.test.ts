// GIAO TỘC TỰ LÀM CHỜ DUYỆT (Q-29 Huyền Băng Giao, Q-30 Hàn Giao Hộ Vệ, lô 1 của 137 mã GIU, mục 89, #2378): `client/scripts/quai-tu-lam/giao.mjs` vẽ,
// `gen-assets.mjs` chỉ xuất ra TRANG DUYỆT (`--tu-lam`) và ảnh thử (`--xem-thu-tu-lam`: `giao-cu-*` = khung đang dùng, `giao-moi-*` = tự làm).
// Gói `atlas:luyen_hu` trong game KHÔNG đổi cho tới khi người dùng tick T. Giữ cỡ khung + đường chân của hình đang dùng (khung TRONG GÓI, không phải
// bí danh mượn hình ở atlas chính) để lúc thay không phải sửa logic.
import { execFileSync } from "node:child_process";
import crypto from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import zlib from "node:zlib";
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
const sha = (p: Img) => crypto.createHash("sha256").update(p.data).digest("hex");
const SCRIPT = fileURLToPath(new URL("../scripts/gen-assets.mjs", import.meta.url));
const GIAO = fileURLToPath(new URL("../scripts/quai-tu-lam/giao.mjs", import.meta.url));
const PACK = fileURLToPath(new URL("../public/packs/atlas-luyen_hu/", import.meta.url));
const REPO_TU_LAM = fileURLToPath(new URL("../../docs/art/tu-lam/", import.meta.url));

/** Loài -> mã trang duyệt (thêm loài ở `GIAO_TU_LAM` thì thêm ở đây). */
const CASES = [
  ["huyen_bang_giao", "Q-29"],
  ["han_giao_ho_ve", "Q-30"],
] as const;

let img: Record<string, Img>;
let outDir: string;
beforeAll(() => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "tg-giao-"));
  outDir = fs.mkdtempSync(path.join(os.tmpdir(), "tg-giao-out-"));
  execFileSync(process.execPath, [SCRIPT, "--xem-thu-tu-lam", dir], { stdio: "pipe" });
  execFileSync(process.execPath, [SCRIPT, "--tu-lam", outDir], { stdio: "pipe" });
  img = {};
  for (const f of fs.readdirSync(dir))
    if (f.startsWith("giao-"))
      img[f.replace(/\.png$/, "")] = decode(fs.readFileSync(path.join(dir, f)));
  fs.rmSync(dir, { recursive: true, force: true });
}, 180_000);
afterAll(() => fs.rmSync(outDir, { recursive: true, force: true }));

const cu = (id: string, b = 0) => img[`giao-cu-${id}-${b}`]!;
const moi = (id: string, b = 0) => img[`giao-moi-${id}-${b}`]!;
const solid = (p: Img, x: number, y: number) => p.data[(y * p.w + x) * 4 + 3] === 255;
const rgb = (p: Img, x: number, y: number) => {
  const i = (y * p.w + x) * 4;
  return [p.data[i]!, p.data[i + 1]!, p.data[i + 2]!] as const;
};
function bottomRow(p: Img): number {
  for (let y = p.h - 1; y >= 0; y--) for (let x = 0; x < p.w; x++) if (solid(p, x, y)) return y;
  return -1;
}
function topRow(p: Img): number {
  for (let y = 0; y < p.h; y++) for (let x = 0; x < p.w; x++) if (solid(p, x, y)) return y;
  return -1;
}
/** Đếm điểm đặc thoả điều kiện màu. */
function dem(p: Img, f: (r: number, g: number, b: number) => boolean): number {
  let n = 0;
  for (let y = 0; y < p.h; y++)
    for (let x = 0; x < p.w; x++) if (solid(p, x, y) && f(...rgb(p, x, y))) n++;
  return n;
}
/** Khung `mon-<id>-0` cắt từ gói `atlas:luyen_hu` đang dùng trong game. */
function khungGoi(id: string): Img {
  const atlas = JSON.parse(fs.readFileSync(path.join(PACK, "atlas.json"), "utf-8")) as {
    frames: Record<string, { frame: { x: number; y: number; w: number; h: number } }>;
  };
  const sheet = decode(fs.readFileSync(path.join(PACK, "atlas.png")));
  const f = atlas.frames[`mon-${id}-0`]!.frame;
  const data = new Uint8Array(f.w * f.h * 4);
  for (let y = 0; y < f.h; y++) {
    const src = ((f.y + y) * sheet.w + f.x) * 4;
    data.set(sheet.data.subarray(src, src + f.w * 4), y * f.w * 4);
  }
  return { w: f.w, h: f.h, data };
}

describe("Giao tộc tự làm: khung chung (Q-29 / Q-30)", () => {
  it("bảng CASES khớp GIAO_TU_LAM trong giao.mjs (thêm loài mà quên ca canh thì đỏ)", () => {
    const text = fs.readFileSync(GIAO, "utf-8");
    const block = /export const GIAO_TU_LAM = \{([\s\S]*?)\n\};/.exec(text);
    expect(block).not.toBeNull();
    const ids = [...block![1]!.matchAll(/^ {2}([a-z_]+): \{/gm)].map((m) => m[1]);
    const mas = [...block![1]!.matchAll(/ma: "([A-Z]+-\d+)"/g)].map((m) => m[1]);
    expect(ids.map((id, i) => [id, mas[i]])).toEqual(CASES.map((c) => [...c]));
  });

  it.each(CASES)(
    "%s: hai nhịp cùng CỠ khung trong gói game, đường chân lệch <= 2 px, không chạm mép, hai nhịp khác nhau",
    (id) => {
      const goi = khungGoi(id);
      for (const b of [0, 1]) {
        const p = moi(id, b);
        expect([p.w, p.h]).toEqual([goi.w, goi.h]);
        expect(Math.abs(bottomRow(p) - bottomRow(cu(id, b)))).toBeLessThanOrEqual(2);
        for (let y = 0; y < p.h; y++) expect(solid(p, 0, y) || solid(p, p.w - 1, y)).toBe(false);
        for (let x = 0; x < p.w; x++) expect(solid(p, x, 0) || solid(p, x, p.h - 1)).toBe(false);
      }
      expect(sha(moi(id, 0))).not.toBe(sha(moi(id, 1)));
    },
  );

  it.each(CASES)(
    "%s: sừng / gai VƯƠN CAO (đỉnh hình ở 1/5 trên khung), viền tối, nhiều tông (khối có bóng, không phải màu phẳng)",
    (id) => {
      const p = moi(id);
      expect(topRow(p)).toBeLessThan(p.h * 0.2);
      expect(dem(p, (r, g, b) => r + g + b < 140)).toBeGreaterThan(60);
      const tones = new Set<string>();
      for (let y = 0; y < p.h; y++)
        for (let x = 0; x < p.w; x++) if (solid(p, x, y)) tones.add(rgb(p, x, y).join());
      expect(tones.size).toBeGreaterThanOrEqual(25);
    },
  );

  it.each(CASES)(
    "%s: CHƯA vào game: khung `mon-<id>-0` trong gói atlas:luyen_hu vẫn là hình đang dùng",
    (id) => {
      const goi = khungGoi(id);
      expect(sha(goi)).toBe(sha(cu(id)));
      expect(sha(goi)).not.toBe(sha(moi(id)));
      const text = fs.readFileSync(SCRIPT, "utf-8");
      const game = /function drawMonsterFrameGame\(id, step\) \{([\s\S]*?)\n\}/.exec(text)![1]!;
      expect(game).not.toMatch(/GIAO_TU_LAM|drawGiaoTuLam/);
    },
  );

  it.each(CASES)(
    "%s: trang duyệt có T.png = dải hai nhịp tự làm, manifest đúng hợp đồng, tệp trong repo khớp bản sinh",
    (id, ma) => {
      const t = decode(fs.readFileSync(path.join(outDir, ma, "T.png")));
      const a = moi(id, 0);
      expect([t.w, t.h]).toEqual([a.w * 2, a.h]);
      for (const b of [0, 1])
        for (let y = 0; y < a.h; y++) {
          const row = t.data.subarray((y * t.w + b * a.w) * 4, (y * t.w + (b + 1) * a.w) * 4);
          expect(
            Buffer.from(row).equals(
              Buffer.from(moi(id, b).data.subarray(y * a.w * 4, (y + 1) * a.w * 4)),
            ),
          ).toBe(true);
        }
      const read = (dir: string) =>
        (
          JSON.parse(fs.readFileSync(path.join(dir, "manifest.json"), "utf-8")) as {
            ma: Record<string, { phuong_an: Record<string, unknown>[] }>;
          }
        ).ma[ma];
      expect(read(outDir)!.phuong_an).toHaveLength(1);
      expect(read(outDir)!.phuong_an[0]).toMatchObject({
        chu: "T",
        anh: `${ma}/T.png`,
        co_goc: [a.w, a.h],
        so_khung: 2,
      });
      expect(String(read(outDir)!.phuong_an[0]!.chu_thich).length).toBeLessThanOrEqual(200);
      // phương án U (quái nhiều khung, mục 97) do `quai-khung.test.ts` canh: ở đây chỉ so phần T
      const repo = read(REPO_TU_LAM)!;
      expect({ ...repo, phuong_an: repo.phuong_an.filter((q) => q.chu !== "U") }).toEqual(
        read(outDir),
      );
      expect(
        fs
          .readFileSync(path.join(REPO_TU_LAM, ma, "T.png"))
          .equals(fs.readFileSync(path.join(outDir, ma, "T.png"))),
      ).toBe(true);
    },
  );
});

describe("Giao tộc tự làm: mỗi loài một nét nhận dạng", () => {
  it("Huyền Băng Giao: thân lam HUYỀN sẫm, hàng tinh thể băng sáng dọc lưng, vệt sương bán trong suốt dưới thân", () => {
    const p = moi("huyen_bang_giao");
    expect(dem(p, (r, g, b) => b > r + 40 && r + g + b < 300)).toBeGreaterThanOrEqual(300);
    // tinh thể dọc LƯNG (vùng thân, không tính sừng trên đầu ở góc phải)
    let bang = 0;
    for (let y = 15; y < 40; y++)
      for (let x = 10; x < 42; x++) {
        const [r, g, b] = rgb(p, x, y);
        if (solid(p, x, y) && r > 200 && g > 230 && b > 240) bang++;
      }
    expect(bang).toBeGreaterThanOrEqual(30);
    let suong = 0;
    for (let y = p.h - 5; y < p.h; y++)
      for (let x = 0; x < p.w; x++) {
        const i = (y * p.w + x) * 4;
        if (p.data[i + 3]! > 0 && p.data[i + 3]! < 255 && p.data[i + 2]! > 200) suong++;
      }
    expect(suong).toBeGreaterThanOrEqual(20);
  });
  it("Hàn Giao Hộ Vệ: tấm giáp sáng dọc lưng, rêu xanh bám giáp, sừng / gai xương ngà, mắt vàng, BỐN chân trụ", () => {
    const p = moi("han_giao_ho_ve");
    let giap = 0;
    for (let y = 0; y < p.h / 2; y++)
      for (let x = 0; x < p.w; x++) {
        const [r, g, b] = rgb(p, x, y);
        if (
          solid(p, x, y) &&
          Math.abs(r - 0x9d) < 40 &&
          Math.abs(g - 0xb6) < 40 &&
          Math.abs(b - 0xcc) < 40 &&
          b > r
        )
          giap++;
      }
    expect(giap).toBeGreaterThanOrEqual(100);
    expect(
      dem(
        p,
        (r, g, b) =>
          (r === 0x4f && g === 0x8a && b === 0x58) ||
          (r === 0x3a && g === 0x6a && b === 0x44) ||
          (r === 0x6a && g === 0xa0 && b === 0x60),
      ),
    ).toBeGreaterThanOrEqual(4);
    expect(dem(p, (r, g, b) => r > 200 && g > 195 && b > 170 && r >= b)).toBeGreaterThanOrEqual(25);
    expect(dem(p, (r, g, b) => r === 0xff && g === 0xc8 && b === 0x60)).toBeGreaterThanOrEqual(2);
    // bốn chân trụ: ở hàng gần đáy cắt ngang được >= 3 khúc đặc rời nhau (chân xa có thể khuất một phần)
    const y = p.h - 6;
    let khuc = 0;
    let truoc = false;
    for (let x = 0; x < p.w; x++) {
      const c = solid(p, x, y);
      if (c && !truoc) khuc++;
      truoc = c;
    }
    expect(khuc).toBeGreaterThanOrEqual(3);
  });
  it("Hàn Giao Hộ Vệ (góp ý B #2490): nhịp quất đuôi, gai ngà LIỀN một mạch từ mũi xuống gốc rộng nằm trong khối đuôi; ngực không còn điểm tối lạc", () => {
    const p = moi("han_giao_ho_ve", 1);
    const nga = (x: number, y: number) => {
      const [r, g, b] = rgb(p, x, y);
      return solid(p, x, y) && r > 180 && g > 175 && r > b;
    };
    let truoc: number[] = [];
    for (let y = 34; y <= 40; y++) {
      const cot = [...Array(10).keys()].filter((x) => nga(x, y));
      expect(cot.length, `hàng ${y}`).toBeGreaterThanOrEqual(1);
      if (truoc.length > 0)
        expect(
          cot.some((x) => truoc.some((t) => Math.abs(t - x) <= 1)),
          `hàng ${y}`,
        ).toBe(true);
      truoc = cot;
    }
    expect(truoc.length).toBeGreaterThanOrEqual(4);
    for (const x of [truoc[0]! - 1, truoc.at(-1)! + 1]) expect(solid(p, x, 40)).toBe(true);
    // ngực (vùng trơn dưới cổ): không điểm nào tối bằng màu viền chi
    for (const b of [0, 1]) {
      const q = moi("han_giao_ho_ve", b);
      for (let y = 28; y < 36; y++)
        for (let x = 44; x < 50; x++)
          expect(rgb(q, x, y)[2], `${b}: ${x},${y}`).toBeGreaterThan(90);
    }
  });
  /** Cụm vuốt sáng ở 8 hàng cuối (từ cột 9: bỏ gai đuôi): [cột đầu, cột cuối, hàng thấp nhất], tách khi hở quá 3 cột. */
  const cumVuot = (p: Img, f: (r: number, g: number, b: number) => boolean) => {
    const cot = new Map<number, number>();
    for (let y = p.h - 8; y < p.h; y++)
      for (let x = 9; x < p.w; x++) if (solid(p, x, y) && f(...rgb(p, x, y))) cot.set(x, y);
    const out: [number, number, number][] = [];
    for (const x of [...cot.keys()].sort((a, b) => a - b)) {
      const c = out[out.length - 1];
      if (c && x - c[1] <= 3) {
        c[1] = x;
        c[2] = Math.max(c[2], cot.get(x)!);
      } else out.push([x, x, cot.get(x)!]);
    }
    return out;
  };
  it.each([
    [
      "huyen_bang_giao",
      0x182851,
      (r: number, g: number, b: number) => r > 220 && g > 240 && b > 250,
    ],
    [
      "han_giao_ho_ve",
      0x1d2e4e,
      (r: number, g: number, b: number) => r > 230 && g > 230 && b > 220,
    ],
  ] as const)(
    "%s (tinh chỉnh theo B): VUỐT to đọc được, chân nhấc / đạp CHÉO ở mỗi nhịp, hai nhịp đổi bước rõ; đùi gần có viền tối tách khỏi thân",
    (id, vien, f) => {
      const cum = [0, 1].map((b) => cumVuot(moi(id, b), f));
      for (const c of cum) {
        expect(c.length).toBeGreaterThanOrEqual(2);
        expect(c.reduce((n, [a, b]) => n + b - a + 1, 0)).toBeGreaterThanOrEqual(16);
        // có chân nhấc cao hơn chân đang đạp
        const day = c.map((q) => q[2]);
        expect(Math.max(...day) - Math.min(...day)).toBeGreaterThanOrEqual(1);
      }
      // chân gần-sau (cụm trái nhất) dời chỗ >= 5 px giữa hai nhịp
      expect(Math.abs(cum[0]![0]![0] - cum[1]![0]![0])).toBeGreaterThanOrEqual(5);
      // viền chi: đúng màu viền trong vùng hai chân gần (có viền 49-72 điểm, bỏ viền còn 2-15; không lấy ngực: mảng tối của thân trùng màu viền)
      for (const b of [0, 1]) {
        const p = moi(id, b);
        let n = 0;
        for (let y = 30; y < 46; y++)
          for (let x = 8; x < 40; x++) {
            const [r, g, bb] = rgb(p, x, y);
            if (solid(p, x, y) && ((r << 16) | (g << 8) | bb) === vien) n++;
          }
        expect(n).toBeGreaterThanOrEqual(40);
      }
    },
  );
});
