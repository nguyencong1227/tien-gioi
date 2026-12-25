// HẠT TỘC TỰ LÀM CHỜ DUYỆT (Q-31..36, lô 1 của 137 mã GIU, mục 89, #2378): `client/scripts/quai-tu-lam/hat.mjs` vẽ, `gen-assets.mjs` chỉ xuất ra
// TRANG DUYỆT (`--tu-lam`) và ảnh thử (`--xem-thu-tu-lam`: `bocap-cu-*` = khung đang dùng, `bocap-moi-*` = tự làm). Gói `atlas:hop_the` trong game
// KHÔNG đổi cho tới khi người dùng tick T. Giữ cỡ khung + đường chân của hình đang dùng để lúc thay không phải sửa logic.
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
const HAT = fileURLToPath(new URL("../scripts/quai-tu-lam/hat.mjs", import.meta.url));
const PACK = fileURLToPath(new URL("../public/packs/atlas-hop_the/", import.meta.url));
const REPO_TU_LAM = fileURLToPath(new URL("../../docs/art/tu-lam/", import.meta.url));

/** Loài -> mã trang duyệt (thêm loài ở `HAT_TU_LAM` thì thêm ở đây). */
const CASES = [
  ["sa_hat", "Q-31"],
  ["me_hat_ve", "Q-32"],
  ["thiet_giap_hat", "Q-33"],
  ["huyet_vi_hat", "Q-34"],
  ["cuu_tiet_hat", "Q-35"],
  ["thien_doc_hat", "Q-36"],
] as const;

let img: Record<string, Img>;
let outDir: string;
beforeAll(() => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "tg-bocap-"));
  outDir = fs.mkdtempSync(path.join(os.tmpdir(), "tg-bocap-out-"));
  execFileSync(process.execPath, [SCRIPT, "--xem-thu-tu-lam", dir], { stdio: "pipe" });
  execFileSync(process.execPath, [SCRIPT, "--tu-lam", outDir], { stdio: "pipe" });
  img = {};
  for (const f of fs.readdirSync(dir))
    if (f.startsWith("bocap-"))
      img[f.replace(/\.png$/, "")] = decode(fs.readFileSync(path.join(dir, f)));
  fs.rmSync(dir, { recursive: true, force: true });
}, 180_000);
afterAll(() => fs.rmSync(outDir, { recursive: true, force: true }));

const cu = (id: string, b = 0) => img[`bocap-cu-${id}-${b}`]!;
const moi = (id: string, b = 0) => img[`bocap-moi-${id}-${b}`]!;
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
/** Khung `mon-<id>-0` cắt từ gói `atlas:hop_the` đang dùng trong game. */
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

describe("Hạt tộc tự làm: khung chung (Q-31..36)", () => {
  it("bảng CASES khớp HAT_TU_LAM trong hat.mjs (thêm loài mà quên ca canh thì đỏ)", () => {
    const text = fs.readFileSync(HAT, "utf-8");
    const block = /export const HAT_TU_LAM = \{([\s\S]*?)\n\};/.exec(text);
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
    "%s: đuôi cong VƯƠN CAO (đỉnh hình ở 1/4 trên khung), viền tối, nhiều tông",
    (id) => {
      const p = moi(id);
      expect(topRow(p)).toBeLessThan(p.h * 0.25);
      expect(dem(p, (r, g, b) => r + g + b < 140)).toBeGreaterThan(60);
      const tones = new Set<string>();
      for (let y = 0; y < p.h; y++)
        for (let x = 0; x < p.w; x++) if (solid(p, x, y)) tones.add(rgb(p, x, y).join());
      expect(tones.size).toBeGreaterThanOrEqual(14);
    },
  );

  it.each(CASES)(
    "%s: CHƯA vào game: khung `mon-<id>-0` trong gói atlas:hop_the vẫn là hình đang dùng",
    (id) => {
      const goi = khungGoi(id);
      expect(sha(goi)).toBe(sha(cu(id)));
      expect(sha(goi)).not.toBe(sha(moi(id)));
      const text = fs.readFileSync(SCRIPT, "utf-8");
      const game = /function drawMonsterFrameGame\(id, step\) \{([\s\S]*?)\n\}/.exec(text)![1]!;
      expect(game).not.toMatch(/HAT_TU_LAM|drawHatTuLam/);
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
      // bộ này chỉ sinh phương án T; U (nhiều khung, mục 97) do `quai-khung.test.ts` kiểm
      const read = (dir: string) => {
        const e = (
          JSON.parse(fs.readFileSync(path.join(dir, "manifest.json"), "utf-8")) as {
            ma: Record<string, { phuong_an: Record<string, unknown>[] }>;
          }
        ).ma[ma]!;
        return { ...e, phuong_an: e.phuong_an.filter((p) => p.chu !== "U") };
      };
      expect(read(outDir).phuong_an).toHaveLength(1);
      expect(read(outDir).phuong_an[0]).toMatchObject({
        chu: "T",
        anh: `${ma}/T.png`,
        co_goc: [a.w, a.h],
        so_khung: 2,
      });
      expect(String(read(outDir).phuong_an[0]!.chu_thich).length).toBeLessThanOrEqual(200);
      expect(read(REPO_TU_LAM)).toEqual(read(outDir));
      expect(
        fs
          .readFileSync(path.join(REPO_TU_LAM, ma, "T.png"))
          .equals(fs.readFileSync(path.join(outDir, ma, "T.png"))),
      ).toBe(true);
    },
  );
});

describe("Hạt tộc tự làm: mỗi loài một nét nhận dạng (không chỉ khác màu)", () => {
  it("Sa Hạt: vệt cát bán trong suốt sau chân (bụi tung khi bò)", () => {
    const p = moi("sa_hat");
    let mo = 0;
    for (let y = Math.floor(p.h * 0.7); y < p.h; y++)
      for (let x = 0; x < Math.floor(p.w * 0.45); x++) {
        const a = p.data[(y * p.w + x) * 4 + 3]!;
        if (a > 0 && a < 255) mo++;
      }
    expect(mo).toBeGreaterThanOrEqual(10);
  });
  it("Mê Hạt Vệ: MẶT NẠ XƯƠNG trắng ở đầu (nửa phải khung) + mắt lam trong hốc", () => {
    const p = moi("me_hat_ve");
    let xuong = 0;
    for (let y = 0; y < p.h; y++)
      for (let x = Math.floor(p.w * 0.6); x < p.w; x++) {
        const [r, g, b] = rgb(p, x, y);
        if (solid(p, x, y) && r > 200 && g > 195 && b > 180) xuong++;
      }
    expect(xuong).toBeGreaterThanOrEqual(15);
    expect(dem(p, (r, g, b) => r === 0xd8 && g === 0xe0 && b === 0xff)).toBeGreaterThanOrEqual(2);
  });
  it("Thiết Giáp Hạt: đinh tán sáng + vệt gỉ trên giáp, càng to (vùng càng trước đầu rộng)", () => {
    const p = moi("thiet_giap_hat");
    expect(dem(p, (r, g, b) => r === 0xd8 && g === 0xde && b === 0xe4)).toBeGreaterThanOrEqual(6);
    expect(
      dem(p, (r, g) => (r === 0xa8 && g === 0x58) || (r === 0x8a && g === 0x44)),
    ).toBeGreaterThanOrEqual(4);
    let cang = 0;
    for (let y = 0; y < p.h; y++) for (let x = 72; x < p.w; x++) if (solid(p, x, y)) cang++;
    expect(cang).toBeGreaterThanOrEqual(150);
  });
  it("Huyết Vĩ Hạt: ĐUÔI ĐỎ MÁU (nửa trên khung có nhiều điểm đỏ rực)", () => {
    const p = moi("huyet_vi_hat");
    let do_ = 0;
    for (let y = 0; y < p.h / 2; y++)
      for (let x = 0; x < p.w; x++) {
        const [r, g, b] = rgb(p, x, y);
        if (solid(p, x, y) && r > 130 && r > g * 2.2 && r > b * 2) do_++;
      }
    expect(do_).toBeGreaterThanOrEqual(60);
  });
  it("Cửu Tiết Hạt: đuôi CHÍN đốt (vành vàng sáng ở mỗi khớp)", () => {
    expect(
      dem(moi("cuu_tiet_hat"), (r, g, b) => r === 0xf0 && g === 0xd8 && b === 0x90),
    ).toBeGreaterThanOrEqual(12);
  });
  it("Thiên Độc Hạt: túi độc tím sáng trên lưng + giọt độc dưới ngòi", () => {
    const p = moi("thien_doc_hat");
    expect(dem(p, (r, g, b) => b > 200 && r > 150 && g < 190)).toBeGreaterThanOrEqual(12);
    expect(dem(p, (r, g, b) => r === 0xc8 && g === 0x80 && b === 0xf0)).toBeGreaterThanOrEqual(1);
  });
});
