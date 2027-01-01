// TRÙM TỰ LÀM CHỜ DUYỆT (thân trên bản đồ, T-17..29, lô 1 của 137 mã GIU, mục 89, #2378): `client/scripts/quai-tu-lam/trum.mjs` vẽ,
// `gen-assets.mjs` chỉ xuất ra TRANG DUYỆT (`--tu-lam`) và ảnh thử (`--xem-thu-tu-lam`: `trum-cu-*` = khung đang dùng, `trum-moi-*` = tự làm).
// Gói trùm trong game KHÔNG đổi cho tới khi người dùng tick T. Giữ cỡ khung + đường chân của hình đang dùng (khung TRONG GÓI của trùm, không phải
// bí danh mượn hình ở atlas chính) để thanh máu / bóng / vùng bấm không lệch.
import { execFile } from "node:child_process";
import crypto from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { promisify } from "node:util";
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
const TRUM = fileURLToPath(new URL("../scripts/quai-tu-lam/trum.mjs", import.meta.url));
const PACKS = fileURLToPath(new URL("../public/packs/", import.meta.url));
const REPO_TU_LAM = fileURLToPath(new URL("../../docs/art/tu-lam/", import.meta.url));

/** Trùm -> mã trang duyệt -> gói chứa hình đang dùng (thêm trùm ở `TRUM_TU_LAM` thì thêm ở đây). */
const CASES = [
  ["van_kiem_oan_hon", "T-17", "atlas-dai_thua"],
  ["ngu_to_tan_tran", "T-18", "atlas-dai_thua"],
  ["tan_bang_lao_to", "T-19", "atlas-do_kiep"],
  ["ho_hoang_tan_hon", "T-20", "atlas-do_kiep"],
  ["tan_hon_yeu_hoang", "T-21", "atlas-do_kiep"],
  ["ngoc_dien_ho_co", "T-22", "moi"],
  ["van_tuong_ho_vuong", "T-23", "moi"],
  ["huyen_lan_xa_quan", "T-24", "moi"],
  ["bach_mieu_xa_vuong", "T-25", "moi"],
  ["vien_lao_to", "T-26", "moi"],
  ["thinh_phap_vien_vuong", "T-27", "moi"],
  ["bach_sat_ho_vuong", "T-28", "moi"],
  ["u_hung_vuong", "T-29", "moi"],
] as const;
/**
 * Trùm khung MỚI (`goi: "moi"`): game chưa có hình thân riêng (mượn hình quái khác qua `art` trong `shared/src/game.ts`), nên không có
 * khung trong gói để so; cỡ + đường chân chọn theo trùm cùng bậc / bán kính (lý do ghi ở PR): [rộng, cao, hàng chân].
 */
const KHUNG_MOI: Record<string, readonly [number, number, number]> = {
  // Kim Đan, bán kính 21 (mượn Hắc Hổ 48x48): như Xích Mãng (r 24) / Thanh Xà (r 22) 64x64 ở atlas chính, chân ~hàng 57
  ngoc_dien_ho_co: [64, 64, 57],
  // trùm CHƯƠNG Kim Đan bán kính 22 (mượn Hắc Hổ 48x48): to hơn trùm nhỏ Hồ Cơ, bằng Yêu Vương 72x72 (trùm chương cùng dải), dáng bốn chân + chín đuôi cần ngang rộng
  van_tuong_ho_vuong: [72, 72, 65],
  // trùm NHỎ Kim Đan bán kính 19 (mượn Hàn Giao Ấu): cùng cỡ + hàng chân với trùm nhỏ Hồ Cơ
  huyen_lan_xa_quan: [64, 64, 58],
  // trùm CHƯƠNG Kim Đan bán kính 20 (mượn Hàn Giao Ấu): to hơn trùm nhỏ Huyền Lân, cùng cỡ + hàng chân với trùm chương Vạn Tướng
  bach_mieu_xa_vuong: [72, 72, 66],
  // trùm GIỮA Hóa Thần bán kính 22 (mượn Hắc Hổ): cỡ trùm nhỏ của chương 6 (Hải Lão Ma 80x72)
  vien_lao_to: [80, 72, 66],
  // hai trùm CHƯƠNG Hóa Thần bán kính 22 (mượn Hắc Hổ): cỡ trùm chương 6 (Hộ Pháp 88x80)
  thinh_phap_vien_vuong: [88, 80, 75],
  bach_sat_ho_vuong: [88, 80, 73],
  // trùm CHƯƠNG Nguyên Anh bán kính 30, đứng thẳng: to hơn Thiên Hàn Vương 88x80 (cùng bậc) một chút
  u_hung_vuong: [96, 88, 83],
};
const GAME_TS = fileURLToPath(new URL("../../shared/src/game.ts", import.meta.url));
const ATLAS_CHINH = fileURLToPath(new URL("../public/assets/atlas.json", import.meta.url));
const GOI: Record<string, string> = Object.fromEntries(CASES.map(([id, , goi]) => [id, goi]));

let img: Record<string, Img>;
let outDir: string;
beforeAll(async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "tg-trum-"));
  outDir = fs.mkdtempSync(path.join(os.tmpdir(), "tg-trum-out-"));
  // hai lượt vẽ độc lập: chạy song song (#2724)
  const chay = promisify(execFile);
  await Promise.all([
    chay(process.execPath, [SCRIPT, "--xem-thu-tu-lam", dir]),
    chay(process.execPath, [SCRIPT, "--tu-lam", outDir]),
  ]);
  img = {};
  for (const f of fs.readdirSync(dir))
    if (f.startsWith("trum-"))
      img[f.replace(/\.png$/, "")] = decode(fs.readFileSync(path.join(dir, f)));
  fs.rmSync(dir, { recursive: true, force: true });
}, 180_000);
afterAll(() => fs.rmSync(outDir, { recursive: true, force: true }));

const cu = (id: string, b = 0) => img[`trum-cu-${id}-${b}`]!;
const moi = (id: string, b = 0) => img[`trum-moi-${id}-${b}`]!;
const solid = (p: Img, x: number, y: number) => p.data[(y * p.w + x) * 4 + 3] === 255;
const rgb = (p: Img, x: number, y: number) => {
  const i = (y * p.w + x) * 4;
  return [p.data[i]!, p.data[i + 1]!, p.data[i + 2]!] as const;
};
function bottomRow(p: Img): number {
  for (let y = p.h - 1; y >= 0; y--) for (let x = 0; x < p.w; x++) if (solid(p, x, y)) return y;
  return -1;
}
/** Đếm điểm đặc thoả điều kiện màu. */
function dem(p: Img, f: (r: number, g: number, b: number) => boolean): number {
  let n = 0;
  for (let y = 0; y < p.h; y++)
    for (let x = 0; x < p.w; x++) if (solid(p, x, y) && f(...rgb(p, x, y))) n++;
  return n;
}
/** Khung `mon-<id>-<nhịp>` cắt từ gói trùm đang dùng trong game. */
function khungGoi(id: string, b = 0): Img {
  const PACK = path.join(PACKS, GOI[id]!);
  const atlas = JSON.parse(fs.readFileSync(path.join(PACK, "atlas.json"), "utf-8")) as {
    frames: Record<string, { frame: { x: number; y: number; w: number; h: number } }>;
  };
  const sheet = decode(fs.readFileSync(path.join(PACK, "atlas.png")));
  const f = atlas.frames[`mon-${id}-${b}`]!.frame;
  const data = new Uint8Array(f.w * f.h * 4);
  for (let y = 0; y < f.h; y++) {
    const src = ((f.y + y) * sheet.w + f.x) * 4;
    data.set(sheet.data.subarray(src, src + f.w * 4), y * f.w * 4);
  }
  return { w: f.w, h: f.h, data };
}

describe("Trùm tự làm: khung chung (T-17..)", () => {
  it("bảng CASES khớp TRUM_TU_LAM trong trum.mjs (mã + gói; thêm trùm mà quên ca canh thì đỏ)", () => {
    const text = fs.readFileSync(TRUM, "utf-8");
    const block = /export const TRUM_TU_LAM = \{([\s\S]*?)\n\};/.exec(text);
    expect(block).not.toBeNull();
    const ids = [...block![1]!.matchAll(/^ {2}([a-z_]+): \{/gm)].map((m) => m[1]);
    const mas = [...block![1]!.matchAll(/ma: "([A-Z]+-\d+)"/g)].map((m) => m[1]);
    const gois = [...block![1]!.matchAll(/goi: "([a-z_-]+)"/g)].map((m) => m[1]);
    expect(ids.map((id, i) => [id, mas[i], gois[i]])).toEqual(CASES.map((c) => [...c]));
  });

  it.each(CASES)(
    "%s: hai nhịp cùng CỠ khung trong gói trùm, đường chân lệch <= 2 px, không chạm mép, hai nhịp khác nhau",
    (id) => {
      for (const b of [0, 1]) {
        const p = moi(id, b);
        if (GOI[id] === "moi") {
          const [w, h, chan] = KHUNG_MOI[id]!;
          expect([p.w, p.h]).toEqual([w, h]);
          expect(Math.abs(bottomRow(p) - chan)).toBeLessThanOrEqual(2);
        } else {
          const goi = khungGoi(id, b);
          expect([p.w, p.h]).toEqual([goi.w, goi.h]);
          expect(Math.abs(bottomRow(p) - bottomRow(goi))).toBeLessThanOrEqual(2);
        }
        for (let y = 0; y < p.h; y++) expect(solid(p, 0, y) || solid(p, p.w - 1, y)).toBe(false);
        for (let x = 0; x < p.w; x++) expect(solid(p, x, 0) || solid(p, x, p.h - 1)).toBe(false);
      }
      expect(sha(moi(id, 0))).not.toBe(sha(moi(id, 1)));
    },
  );

  it.each(CASES)("%s: viền tối, nhiều tông (khối có bóng, không phải màu phẳng)", (id) => {
    const p = moi(id);
    expect(dem(p, (r, g, b) => r + g + b < 140)).toBeGreaterThan(40);
    const tones = new Set<string>();
    for (let y = 0; y < p.h; y++)
      for (let x = 0; x < p.w; x++) if (solid(p, x, y)) tones.add(rgb(p, x, y).join());
    expect(tones.size).toBeGreaterThanOrEqual(20);
  });

  it.each(CASES)(
    "%s: CHƯA vào game: khung `mon-<id>-0/1` trong gói trùm vẫn là hình đang dùng (khung mới: chưa có khung nào, game vẫn mượn hình)",
    (id) => {
      if (GOI[id] === "moi") {
        // không atlas nào (chính + mọi gói) có khung của trùm này, và dữ liệu vẫn mượn hình qua `art`
        const atlases = [
          ATLAS_CHINH,
          // `atlas-thap_*` cùng tên khung nhưng lấy từ bản U đã duyệt, canh ở `mon-low-packs.test.ts` (#3720)
          ...fs
            .readdirSync(PACKS)
            .filter((d) => !d.startsWith("atlas-thap_"))
            .map((d) => path.join(PACKS, d, "atlas.json")),
        ].filter((f) => fs.existsSync(f));
        for (const f of atlases) {
          const a = JSON.parse(fs.readFileSync(f, "utf-8")) as { frames: Record<string, unknown> };
          // chỉ canh khung HAI NHỊP của bản T (`mon-<id>-0/1`): trùm bản U nhiều khung (`mon-<id>-idle-0`, `-walk-0`...; gói `quai-khung:dong-goi`, #2824) là hình KHÁC, đã vào game
          expect(
            Object.keys(a.frames).filter((k) => new RegExp(`^mon-${id}-[01]$`).test(k)),
          ).toEqual([]);
        }
        const game = fs.readFileSync(GAME_TS, "utf-8");
        const khoi = game.slice(game.indexOf(`id: "${id}"`));
        expect(khoi.slice(0, khoi.indexOf("\n  },"))).toMatch(/art: \{ like: "[a-z_]+"/);
        expect(img[`trum-cu-${id}-0`]).toBeUndefined();
        return;
      }
      for (const b of [0, 1]) {
        const goi = khungGoi(id, b);
        expect(sha(goi)).toBe(sha(cu(id, b)));
        expect(sha(goi)).not.toBe(sha(moi(id, b)));
      }
      const text = fs.readFileSync(SCRIPT, "utf-8");
      const game = /function drawMonsterFrameGame\(id, step\) \{([\s\S]*?)\n\}/.exec(text)![1]!;
      expect(game).not.toMatch(/TRUM_TU_LAM|drawTrumTuLam/);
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
      // bản nhiều khung (chữ U, #2708) do `quai-khung.test.ts` canh riêng
      const repo = read(REPO_TU_LAM)!;
      expect({ ...repo, phuong_an: repo.phuong_an.filter((p) => p.chu !== "U") }).toEqual(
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

describe("Trùm tự làm: mỗi trùm một nét nhận dạng", () => {
  /** Đếm điểm (kể cả bán trong suốt) trong vùng thoả điều kiện màu + alpha. */
  const vung = (
    p: Img,
    f: (r: number, g: number, b: number, a: number) => boolean,
    x0: number,
    x1: number,
    y0: number,
    y1: number,
  ) => {
    let n = 0;
    for (let y = y0; y < y1; y++)
      for (let x = x0; x < x1; x++) {
        const i = (y * p.w + x) * 4;
        if (f(p.data[i]!, p.data[i + 1]!, p.data[i + 2]!, p.data[i + 3]!)) n++;
      }
    return n;
  };
  it.each([0, 1])(
    "Vạn Kiếm Oán Hồn nhịp %i (tinh chỉnh theo B #2411): MẮT LỚN rực trong hốc tối, eo THÓT tách khỏi hai tay, găng trái có NGÓN tách nhau, khe tối giữa các tấm giáp",
    (b) => {
      const p = moi("van_kiem_oan_hon", b);
      const bob = b ? -1 : 0;
      const mat = (r: number, g: number, bb: number) => r === 0xe8 && g === 0xfb && bb === 0xff;
      for (const [x0, x1] of [
        [40, 51],
        [52, 62],
      ] as const)
        expect(vung(p, mat, x0, x1, 42, 52)).toBeGreaterThanOrEqual(9);
      expect(
        vung(p, (r, g, bb) => r === 0x0a && g === 0x10 && bb === 0x20, 42, 60, 42, 56),
      ).toBeGreaterThanOrEqual(35);
      // ngang eo: có khoảng hở (không đặc) giữa thân và mỗi tay
      const doan = (x0: number, x1: number, y: number) => {
        let n = 0;
        for (let x = x0, truoc = false; x < x1; x++) {
          const co = solid(p, x, y);
          if (co && !truoc) n++;
          truoc = co;
        }
        return n;
      };
      expect(doan(14, 88, 79 + bob)).toBeGreaterThanOrEqual(3);
      // ngang ngón tay trái: ít nhất ba ngón rời nhau (viền tối ở giữa tính là kẽ)
      let ngon = 0;
      for (let y = 93; y <= 97; y++) {
        let n = 0;
        for (let x = 17, truoc = false; x < 34; x++) {
          const sang = solid(p, x, y) && rgb(p, x, y)[2] > 120;
          if (sang && !truoc) n++;
          truoc = sang;
        }
        ngon = Math.max(ngon, n);
      }
      expect(ngon).toBeGreaterThanOrEqual(3);
      expect(
        vung(
          p,
          (r, g, bb, a) => a === 255 && r === 0x0c && g === 0x14 && bb === 0x26,
          16,
          88,
          50,
          94,
        ),
      ).toBeGreaterThanOrEqual(150);
    },
  );
  it("Vạn Kiếm Oán Hồn: VÒNG KIẾM sáng xoè quanh đầu và hai bên vai, kiếm gãy cắm thân, mắt sáng trong khe tối, nửa dưới tan thành khói bán trong suốt", () => {
    const p = moi("van_kiem_oan_hon");
    const luoi = (r: number, g: number, b: number, a: number) =>
      a === 255 && r > 220 && g > 230 && b > 240;
    expect(vung(p, luoi, 0, p.w, 0, 40)).toBeGreaterThanOrEqual(120);
    expect(vung(p, luoi, 0, 30, 30, 75) + vung(p, luoi, 72, p.w, 30, 75)).toBeGreaterThanOrEqual(
      110,
    );
    // kiếm gãy CẮM vào thân: lưỡi sáng nằm trong vùng ngực / bụng (giáp thân không có màu này)
    expect(vung(p, luoi, 30, 72, 48, 92)).toBeGreaterThanOrEqual(35);
    expect(dem(p, (r, g, b) => r === 0xe8 && g === 0xfb && b === 0xff)).toBeGreaterThanOrEqual(4);
    expect(dem(p, (r, g, b) => r === 0x0a && g === 0x10 && b === 0x20)).toBeGreaterThanOrEqual(5);
    expect(vung(p, (_r, _g, _b, a) => a >= 40 && a < 255, 0, p.w, 84, p.h)).toBeGreaterThanOrEqual(
      600,
    );
  });
  it("Ngũ Tổ Tàn Trận: NĂM lão tổ áo năm sắc (vàng / lục / đỏ / lam / trắng theo thứ tự trái -> phải), mắt sáng + râu bạc, đĩa trận đồng VỠ một mảng, trận đồ sáng dưới chân", () => {
    const p = moi("ngu_to_tan_tran");
    /** Màu trung bình (điểm đặc) quanh thân một lão tổ. */
    const tb = (x: number) => {
      const s = [0, 0, 0];
      let n = 0;
      for (let y = 62; y < 86; y++)
        for (let xx = x - 8; xx < x + 8; xx++)
          if (solid(p, xx, y)) {
            const c = rgb(p, xx, y);
            s[0] += c[0];
            s[1] += c[1];
            s[2] += c[2];
            n++;
          }
      return s.map((v) => v / n) as [number, number, number];
    };
    const [vr, vg, vb] = tb(20);
    expect(vr > vg && vg > vb + 30).toBe(true);
    const [lr, lg, lb] = tb(46);
    expect(lg > lr + 20 && lg > lb + 10).toBe(true);
    const [dr, dg, db] = tb(75);
    expect(dr > dg + 40 && dr > db + 50).toBe(true);
    const [br, bg, bb] = tb(104);
    expect(bb > br + 25 && bb > bg + 10).toBe(true);
    const [tr, tg, tbb] = tb(130);
    // trắng = sáng + gần trung tính (thanh kiếm viền tối chống giữa thân kéo trung bình xuống)
    expect(Math.min(tr, tg, tbb)).toBeGreaterThan(135);
    expect(Math.max(tr, tg, tbb) - Math.min(tr, tg, tbb)).toBeLessThan(20);
    expect(dem(p, (r, g, b) => r === 0xff && g === 0xf4 && b === 0xc0)).toBeGreaterThanOrEqual(18);
    expect(dem(p, (r, g, b) => r === 0xe8 && g === 0xe4 && b === 0xdc)).toBeGreaterThanOrEqual(40);
    // đĩa: có thân đặc bên trái-trên, khuyết mảng trên-phải
    const dac = (_r: number, _g: number, _b: number, a: number) => a === 255;
    expect(vung(p, dac, 40, 74, 8, 40)).toBeGreaterThanOrEqual(700);
    expect(vung(p, dac, 92, 108, 8, 24)).toBeLessThan(20);
  });
  it("Ngũ Tổ Tàn Trận (tinh chỉnh theo B #2413): đĩa đồng TỐI hơn hẳn năm lão tổ, trận đồ SÁNG RÕ ở cả hai nhịp", () => {
    const tbSang = (p: Img, x0: number, x1: number, y0: number, y1: number) => {
      let s = 0;
      let n = 0;
      for (let y = y0; y < y1; y++)
        for (let x = x0; x < x1; x++)
          if (solid(p, x, y)) {
            s += rgb(p, x, y).reduce((a, c) => a + c, 0) / 3;
            n++;
          }
      return s / n;
    };
    for (const b of [0, 1]) {
      const p = moi("ngu_to_tan_tran", b);
      const dia = tbSang(p, 45, 80, 8, 30);
      for (const x of [20, 46, 75, 104, 130])
        expect(tbSang(p, x - 7, x + 8, 66, 86)).toBeGreaterThan(dia + 25);
      // nét trận đồ (lõi alpha >= 200) dưới hàng bệ
      expect(
        vung(p, (r, g, _b, a) => a >= 200 && a < 255 && r > 200 && g > 180, 0, p.w, 92, 106),
      ).toBeGreaterThanOrEqual(110);
    }
  });
  it("Ngũ Tổ Tàn Trận: MỖI lão tổ một dáng + pháp khí riêng; nhịp 2 cả năm CÙNG GIƠ pháp khí (hai nhịp khác nhau ở dáng)", () => {
    /** Hàng cao nhất / thấp nhất có pháp khí màu `f` trong dải cột. */
    const hang = (b: number, x0: number, x1: number, f: (c: number) => boolean) => {
      const p = moi("ngu_to_tan_tran", b);
      const ys: number[] = [];
      for (let y = 0; y < p.h; y++)
        for (let x = x0; x < x1; x++) {
          const [r, g, bb] = rgb(p, x, y);
          if (solid(p, x, y) && f((r << 16) | (g << 8) | bb)) ys.push(y);
        }
      return [ys.length, Math.min(...ys), Math.max(...ys)] as const;
    };
    const PHAP_KHI: [string, number, number, (c: number) => boolean, number][] = [
      ["ấn đá (thổ)", 8, 33, (c) => c === 0xb88838 || c === 0x8e6428, 25],
      ["tán lá trượng (mộc)", 40, 64, (c) => c === 0x58a848 || c === 0x2a6a34, 4],
      ["lửa tay trái (hỏa)", 55, 67, (c) => c === 0xfff0a0, 10],
      ["lửa tay phải (hỏa)", 84, 95, (c) => c === 0xfff0a0, 10],
      ["cầu nước (thủy)", 104, 122, (c) => c === 0x60b0ec, 15],
      ["lưỡi kiếm (kim)", 117, 134, (c) => c === 0xc4d4e8, 15],
    ];
    for (const [ten, x0, x1, f, nhac] of PHAP_KHI) {
      const [n0, tren0] = hang(0, x0, x1, f);
      const [n1, tren1] = hang(1, x0, x1, f);
      expect(n0, ten).toBeGreaterThanOrEqual(6);
      expect(n1, ten).toBeGreaterThanOrEqual(6);
      expect(tren0 - tren1, ten).toBeGreaterThanOrEqual(nhac);
    }
    // nhịp 2: tán lá của Mộc KHÔNG dính lửa tay trái của Hỏa (góp ý B #2485): hở >= 2 cột giữa lá phải nhất và lửa trái nhất
    {
      const p = moi("ngu_to_tan_tran", 1);
      let la = -1;
      let lua = p.w;
      for (let y = 30; y < 56; y++)
        for (let x = 34; x < 70; x++) {
          const [r, g, bb] = rgb(p, x, y);
          const c = (r << 16) | (g << 8) | bb;
          if (!solid(p, x, y)) continue;
          if (c === 0x123018 || c === 0x2a6a34 || c === 0x58a848) la = Math.max(la, x);
          if (c === 0xd84018 || c === 0xff9a30) lua = Math.min(lua, x);
        }
      expect(la).toBeGreaterThan(40);
      expect(lua - la).toBeGreaterThanOrEqual(2);
    }
    // dáng: đỉnh đầu (hàng có da đồng cao nhất) so với mặt bệ khác nhau, thổ lùn nhất, hỏa / kim cao nhất
    const da = (c: number) => c === 0xa87848 || c === 0x6e4a2c || c === 0xc89878;
    const cao = [
      [20, 86],
      [46, 90],
      [75, 93],
      [104, 90],
      [130, 86],
    ].map(([x, b]) => b! - hang(0, x! - 4, x! + 5, da)[1]);
    expect(Math.min(cao[2]!, cao[4]!) - Math.max(cao[0]!, cao[1]!)).toBeGreaterThanOrEqual(4);
    // nón lá của Mộc, trâm + môi của Thủy (không râu), quan vàng của Kim
    expect(hang(0, 34, 60, (c) => c === 0xe8cc88)[0]).toBeGreaterThanOrEqual(15);
    expect(hang(0, 98, 111, (c) => c === 0xffe08a)[0]).toBeGreaterThanOrEqual(8);
    expect(hang(0, 98, 111, (c) => c === 0xe8e4dc)[0]).toBe(0);
    expect(hang(0, 126, 134, (c) => c === 0xffe08a)[0]).toBeGreaterThanOrEqual(5);
  });
  it.each([0, 1])(
    "Tàn Bằng Lão Tổ nhịp %i (tinh chỉnh theo B): cánh gãy LỘ XƯƠNG ngà hai phía vết gãy, máu tối ở khe gãy, lông rách sẫm rủ THẲNG xuống dưới khuỷu",
    (b) => {
      const p = moi("tan_bang_lao_to", b);
      const xuong = (r: number, g: number, bb: number, a: number) =>
        a === 255 && r === 0xf0 && g === 0xe6 && bb === 0xcc;
      expect(vung(p, xuong, 34, 48, 30, 36)).toBeGreaterThanOrEqual(8); // đầu xương phía vai
      expect(vung(p, xuong, 30, 46, 38, 54)).toBeGreaterThanOrEqual(12); // cẳng cánh trơ
      expect(dem(p, (r, g, bb) => r === 0x5a && g === 0x1a && bb === 0x2c)).toBeGreaterThanOrEqual(
        3,
      );
      // lông rách: xám SẪM (tối hơn hẳn đuôi / thân băng) ngay dưới khuỷu, gần chạm đất
      const sam = (r: number, g: number, bb: number, a: number) =>
        a === 255 && r > 70 && r < 140 && bb > r + 10 && bb < 165;
      expect(vung(p, sam, 26, 42, 50, 66)).toBeGreaterThanOrEqual(110);
    },
  );
  it("Tàn Bằng Lão Tổ: cánh LÀNH giơ cao phía sau (trên-trái), cánh GÃY xám tàn rủ trước thân, mỏ móc vàng ở đầu bên phải, mắt sáng, sương băng bay", () => {
    const p = moi("tan_bang_lao_to");
    expect(
      vung(p, (r, g, b, a) => a === 255 && r > 200 && g > 150 && b < 130, 84, 104, 14, 32),
    ).toBeGreaterThanOrEqual(30);
    expect(
      vung(p, (r, _g, b, a) => a === 255 && b > 170 && r > 110, 8, 52, 3, 30),
    ).toBeGreaterThanOrEqual(180);
    expect(
      vung(
        p,
        (r, g, b, a) => a === 255 && r > 90 && r < 200 && b > r + 12 && b - r < 45 && g > r,
        16,
        46,
        46,
        67,
      ),
    ).toBeGreaterThanOrEqual(80);
    expect(dem(p, (r, g, b) => r === 0xea && g === 0xff && b === 0xff)).toBeGreaterThanOrEqual(2);
    expect(
      vung(p, (_r, _g, b, a) => a >= 80 && a < 255 && b > 220, 0, p.w, 0, p.h),
    ).toBeGreaterThanOrEqual(8);
  });
  it.each([0, 1])(
    "Hổ Hoàng Tàn Hồn nhịp %i: thấy đủ HAI chân sau tách nhau (góp ý B #2469)",
    (b) => {
      const p = moi("ho_hoang_tan_hon", b);
      for (const y of [70, 72]) {
        let doan = 0;
        for (let x = 24, truoc = false; x < 62; x++) {
          const co = p.data[(y * p.w + x) * 4 + 3]! > 0;
          if (co && !truoc) doan++;
          truoc = co;
        }
        expect(doan).toBeGreaterThanOrEqual(2);
      }
    },
  );
  it.each([0, 1])(
    "Hổ Hoàng Tàn Hồn nhịp %i (tinh chỉnh theo B #2416): DÁNG MÈO (eo thót hơn ngực >= 10 px, bụng cao để lộ chân), ĐUÔI LIỀN thân (loang từ ngọn lửa tới giữa thân), hông MỜ DẦN rõ (độ đậm TB vùng sau < 170, vùng giữa >= 230), mắt hạnh 5 điểm rực",
    (b) => {
      const p = moi("ho_hoang_tan_hon", b);
      const al = (x: number, y: number) => p.data[(y * p.w + x) * 4 + 3]!;
      const cot = (x: number) => {
        let tren = -1;
        let duoi = -1;
        for (let y = 30; y < 70; y++)
          if (al(x, y) === 255) {
            if (tren < 0) tren = y;
            duoi = y;
          }
        return [tren, duoi, duoi - tren] as const;
      };
      expect(cot(58)[2]).toBeLessThanOrEqual(cot(78)[2] - 10);
      expect(cot(58)[1]).toBeLessThanOrEqual(62);
      for (let y = 64; y < 76; y++) expect(al(62, y)).toBe(0);
      // loang các điểm có màu từ ngọn lửa đuôi: phải tới giữa thân (đuôi không rời mông)
      const seen = new Set<number>();
      const st: [number, number][] = [[10, 24 + b]];
      while (st.length) {
        const [x, y] = st.pop()!;
        if (x < 0 || y < 0 || x >= p.w || y >= p.h || seen.has(y * p.w + x) || al(x, y) === 0)
          continue;
        seen.add(y * p.w + x);
        st.push([x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]);
      }
      expect(seen.has(50 * p.w + 60)).toBe(true);
      const tb = (x0: number, x1: number) => {
        let s = 0;
        let n = 0;
        for (let y = 44; y < 72; y++)
          for (let x = x0; x < x1; x++)
            if (al(x, y) > 0) {
              s += al(x, y);
              n++;
            }
        return s / n;
      };
      expect(tb(24, 32)).toBeLessThan(170);
      expect(tb(44, 52)).toBeGreaterThanOrEqual(230);
      expect(dem(p, (r, g, bb) => r === 0xff && g === 0xf0 && bb === 0xa0)).toBe(5);
    },
  );
  it("Hổ Hoàng Tàn Hồn: thân lông ĐEN THAN, vằn than hồng trên thân, bờm lửa dọc gáy, đuôi cháy thành lửa, mắt rực + nanh kiếm, nửa sau tan thành tàn tro (bán trong suốt)", () => {
    const p = moi("ho_hoang_tan_hon");
    const than = (r: number, g: number, b: number, a: number) =>
      a === 255 && r > 200 && g > 110 && b < 120 && r > b + 90;
    expect(
      vung(p, (r, g, b, a) => a === 255 && r + g + b < 200, 30, 110, 30, 78),
    ).toBeGreaterThanOrEqual(900);
    expect(vung(p, than, 36, 92, 44, 62)).toBeGreaterThanOrEqual(90);
    expect(vung(p, than, 40, 98, 22, 42)).toBeGreaterThanOrEqual(140);
    expect(vung(p, than, 2, 20, 8, 32)).toBeGreaterThanOrEqual(12);
    expect(dem(p, (r, g, b) => r === 0xff && g === 0xf0 && b === 0xa0)).toBeGreaterThanOrEqual(3);
    expect(dem(p, (r, g, b) => r === 0xf0 && g === 0xe8 && b === 0xd8)).toBeGreaterThanOrEqual(10);
    expect(vung(p, (_r, _g, _b, a) => a >= 30 && a < 255, 0, 40, 30, 80)).toBeGreaterThanOrEqual(
      200,
    );
  });
  it("Tàn hồn Yêu Hoàng (tinh chỉnh theo B #2437): BÀN TAY VUỐT NGÀ lộ dưới cả hai vòng xiềng; NẾP VẠT áo bào; nhịp 2 tay TRÁI giơ lên xoè vuốt (hai nhịp khác nhau ở dáng, không chỉ vương miện)", () => {
    const mau = (c: number) => (r: number, g: number, b: number) =>
      r === c >> 16 && g === ((c >> 8) & 255) && b === (c & 255);
    const vuot = mau(0xbbaf96); // thân vuốt (ngà sẫm)
    /** Đếm màu trong vùng [x0, x1) x [y0, y1) của khung. */
    const trong = (
      p: Img,
      f: (r: number, g: number, b: number) => boolean,
      x0: number,
      x1: number,
      y0: number,
      y1: number,
    ) => {
      let n = 0;
      for (let y = y0; y < y1; y++)
        for (let x = x0; x < x1; x++) if (solid(p, x, y) && f(...rgb(p, x, y))) n++;
      return n;
    };
    const p0 = moi("tan_hon_yeu_hoang", 0);
    const p1 = moi("tan_hon_yeu_hoang", 1);
    // nhịp 1: hai tay buông, vuốt chĩa xuống dưới cổ tay hai bên
    expect(trong(p0, vuot, 14, 36, 70, 92)).toBeGreaterThanOrEqual(6);
    expect(trong(p0, vuot, 84, 106, 70, 92)).toBeGreaterThanOrEqual(6);
    expect(trong(p0, vuot, 10, 40, 40, 68)).toBe(0);
    // nhịp 2: tay trái giơ (vuốt lên cao, không còn dưới cổ tay), tay phải vẫn buông
    expect(trong(p1, vuot, 10, 40, 40, 68)).toBeGreaterThanOrEqual(6);
    expect(trong(p1, vuot, 14, 36, 70, 92)).toBe(0);
    expect(trong(p1, vuot, 84, 106, 70, 92)).toBeGreaterThanOrEqual(6);
    // nếp vạt: vạch tối áo (0x1b1226) liền kề vạch sáng (0x54436a) bên phải, ở thân dưới
    for (const p of [p0, p1]) {
      let nep = 0;
      for (let y = 66; y < 89; y++)
        for (let x = 0; x + 1 < p.w; x++)
          if (
            solid(p, x, y) &&
            solid(p, x + 1, y) &&
            rgb(p, x, y).join() === "27,18,38" &&
            rgb(p, x + 1, y).join() === "84,67,106"
          )
            nep++;
      expect(nep).toBeGreaterThanOrEqual(60);
    }
  });
  it("Tàn hồn Yêu Hoàng: áo bào TÍM ĐEN, vương miện vàng trên đầu, đôi sừng ngà, mắt vàng rực, xích phong ấn vàng ở HAI cổ tay, gấu áo tan khói", () => {
    const p = moi("tan_hon_yeu_hoang");
    const vang = (r: number, g: number, b: number, a: number) =>
      a === 255 && r > 200 && g > 150 && b < 150 && r > b + 60;
    expect(
      vung(p, (r, g, b, a) => a === 255 && b > r && r < 130 && g < r, 30, 90, 40, 86),
    ).toBeGreaterThanOrEqual(1500);
    expect(vung(p, vang, 50, 70, 4, 22)).toBeGreaterThanOrEqual(25);
    // sừng ngà hai bên đầu, NGOÀI vùng vương miện (vương miện vàng sáng cũng gần màu ngà)
    const nga = (r: number, g: number, b: number, a: number) =>
      a === 255 && r > 150 && g > 140 && b > 110 && Math.abs(r - g) < 30 && r > b;
    expect(vung(p, nga, 36, 51, 4, 30) + vung(p, nga, 69, 84, 4, 30)).toBeGreaterThanOrEqual(30);
    expect(dem(p, (r, g, b) => r === 0xff && g === 0xf0 && b === 0xb0)).toBeGreaterThanOrEqual(4);
    expect(vung(p, vang, 22, 38, 72, 92)).toBeGreaterThanOrEqual(10);
    expect(vung(p, vang, 82, 98, 72, 92)).toBeGreaterThanOrEqual(10);
    expect(vung(p, (_r, _g, _b, a) => a >= 40 && a < 255, 20, 100, 84, 100)).toBeGreaterThanOrEqual(
      250,
    );
  });
  it("Ngọc Diện Hồ Cơ: BA đuôi cáo mũi trắng xoè NGANG về bên TRÁI (bên phải không có đuôi: khỏi đọc như hai tay giơ), áo lụa hồng có NẾP VẠT, tai cáo lòng hồng, mắt hồ ly có hàng mi + con ngươi vàng, quạt vàng, hồ hoả hồng bán trong suốt", () => {
    const p = moi("ngoc_dien_ho_co");
    const kem = (r: number, g: number, b: number, a: number) =>
      a === 255 && r > 180 && g > 130 && b > 90 && r > b + 25 && g > b + 5;
    const trang = (r: number, g: number, b: number, a: number) =>
      a === 255 && r > 215 && g > 205 && b > 205;
    // cả ba đuôi bên trái, ngoài vùng áo (lông kem + mũi trắng); bên phải chỉ còn quạt / tay / hồ hoả
    const long = (r: number, g: number, b: number, a: number) =>
      kem(r, g, b, a) || trang(r, g, b, a);
    expect(vung(p, long, 0, 20, 14, 58)).toBeGreaterThanOrEqual(220);
    expect(vung(p, trang, 0, 20, 14, 56)).toBeGreaterThanOrEqual(150);
    expect(vung(p, long, 46, 64, 10, 58)).toBeLessThanOrEqual(45);
    // mắt: hàng mi đen ba điểm mỗi bên (sáu điểm)
    expect(dem(p, (r, g, b) => r === 0x1a && g === 0x08 && b === 0x12)).toBe(6);
    // nếp vạt: vạch tối áo (0x9c456c) liền kề vạch sáng (0xd785a8) bên phải ở thân dưới
    let nep = 0;
    for (let y = 42; y < 58; y++)
      for (let x = 0; x + 1 < p.w; x++) {
        const c0 = rgb(p, x, y).join();
        const c1 = rgb(p, x + 1, y).join();
        if (solid(p, x, y) && solid(p, x + 1, y) && c0 === "156,69,108" && c1 === "215,133,168")
          nep++;
      }
    expect(nep).toBeGreaterThanOrEqual(35);
    // áo lụa hồng: thân giữa
    expect(
      vung(p, (r, g, b, a) => a === 255 && r > 150 && r > g + 40 && b > g + 10, 18, 46, 28, 58),
    ).toBeGreaterThanOrEqual(350);
    // tai cáo lòng hồng 0xf2a0c0 hai bên đầu
    const tai = (r: number, g: number, b: number) => r === 0xf2 && g === 0xa0 && b === 0xc0;
    expect(dem({ ...p, w: 32, data: cat(p, 0, 32) }, tai)).toBeGreaterThanOrEqual(3);
    expect(dem({ ...p, w: 32, data: cat(p, 32, 64) }, tai)).toBeGreaterThanOrEqual(3);
    expect(dem(p, (r, g, b) => r === 0xff && g === 0xe2 && b === 0x7a)).toBe(2);
    // quạt vàng bên phải ngực
    expect(
      vung(p, (r, g, b, a) => a === 255 && r > 200 && g > 150 && b < 140, 42, 58, 24, 40),
    ).toBeGreaterThanOrEqual(20);
    // hồ hoả: ngọn lửa hồng đặc 0xff88bc + quầng hồng bán trong suốt
    expect(dem(p, (r, g, b) => r === 0xff && g === 0x88 && b === 0xbc)).toBeGreaterThanOrEqual(6);
    expect(
      vung(p, (r, _g, b, a) => a >= 12 && a < 255 && r > 200 && b > 150, 0, p.w, 0, p.h),
    ).toBeGreaterThanOrEqual(15);
  });
});

describe("Trùm tự làm: Vạn Tướng Hồ Vương (T-23)", () => {
  const at = (p: Img, x: number, y: number) => {
    const i = (y * p.w + x) * 4;
    return [p.data[i]!, p.data[i + 1]!, p.data[i + 2]!, p.data[i + 3]!] as const;
  };
  /** Số mảng liên thông (4 hướng, cỡ >= `toiThieu`) của điểm thoả `f` trong vùng. */
  const mang = (
    p: Img,
    f: (r: number, g: number, b: number, a: number) => boolean,
    [x0, x1, y0, y1]: [number, number, number, number],
    toiThieu: number,
  ) => {
    const seen = new Set<number>();
    let n = 0;
    for (let y = y0; y < y1; y++)
      for (let x = x0; x < x1; x++) {
        if (seen.has(y * p.w + x) || !f(...at(p, x, y))) continue;
        let co = 0;
        const st: [number, number][] = [[x, y]];
        seen.add(y * p.w + x);
        while (st.length) {
          const [cx, cy] = st.pop()!;
          co++;
          for (const [dx, dy] of [
            [1, 0],
            [-1, 0],
            [0, 1],
            [0, -1],
          ] as const) {
            const nx = cx + dx;
            const ny = cy + dy;
            if (nx < x0 || nx >= x1 || ny < y0 || ny >= y1 || seen.has(ny * p.w + nx)) continue;
            if (!f(...at(p, nx, ny))) continue;
            seen.add(ny * p.w + nx);
            st.push([nx, ny]);
          }
        }
        if (co >= toiThieu) n++;
      }
    return n;
  };
  const dem2 = (
    p: Img,
    f: (r: number, g: number, b: number, a: number) => boolean,
    x0: number,
    x1: number,
    y0: number,
    y1: number,
  ) => {
    let n = 0;
    for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) if (f(...at(p, x, y))) n++;
    return n;
  };
  it.each([0, 1])(
    "nhịp %i: CHÍN ĐUÔI vàng kim xoè quạt sau lưng (>= 7 mũi bạc tách rời), MẶT NẠ trắng che đầu với đúng 4 điểm khe mắt đỏ, tai lòng đỏ sẫm, bóng ảo phân thân bán trong suốt sau lưng",
    (b) => {
      const p = moi("van_tuong_ho_vuong", b);
      const mui = (r: number, g: number, bb: number, a: number) =>
        a === 255 && r > 215 && g > 205 && bb > 195 && Math.abs(r - bb) < 40;
      expect(mang(p, mui, [1, 40, 4, 44], 5)).toBeGreaterThanOrEqual(7);
      expect(
        dem2(
          p,
          (r, g, bb, a) => a === 255 && r > 220 && g > 170 && bb < 170 && r > bb + 60,
          3,
          36,
          8,
          42,
        ),
      ).toBeGreaterThanOrEqual(250);
      expect(
        dem2(p, (r, g, bb, a) => a === 255 && r > 225 && g > 220 && bb > 210, 50, 69, 20, 34),
      ).toBeGreaterThanOrEqual(50);
      expect(dem(p, (r, g, bb) => r === 0xff && g === 0x40 && bb === 0x30)).toBe(4);
      expect(dem(p, (r, g, bb) => r === 0x7a && g === 0x2a && bb === 0x20)).toBeGreaterThanOrEqual(
        12,
      );
      // bóng ảo phân thân = hai ĐẦU hồ mờ (đeo mặt nạ, khe mắt đỏ mờ) phía trên quạt đuôi
      expect(dem2(p, (_r, _g, _b, a) => a >= 30 && a < 255, 16, 56, 0, 22)).toBeGreaterThanOrEqual(
        220,
      );
      expect(
        dem2(
          p,
          (r, g, bb, a) => a > 0 && a < 255 && r > 150 && g < 150 && r > bb + 40,
          16,
          56,
          0,
          22,
        ),
      ).toBeGreaterThanOrEqual(4);
      // mặt nạ mờ trên hai đầu ảo (trắng bán trong suốt): cùng gương mặt với thân thật
      expect(
        dem2(p, (r, g, bb, a) => a > 0 && a < 255 && r > 235 && g > 230 && bb > 215, 16, 56, 0, 22),
      ).toBeGreaterThanOrEqual(40);
    },
  );
  it.each([0, 1])(
    "nhịp %i: chân CHẮC (thân hạ thấp, đáy thân ở cột giữa hai cặp chân >= hàng 55; chân như que trước đây đáy thân ~53)",
    (b) => {
      const p = moi("van_tuong_ho_vuong", b);
      let day = -1;
      for (let y = 0; y < 60; y++) if (solid(p, 38, y)) day = y;
      expect(day).toBeGreaterThanOrEqual(55);
    },
  );
});

describe("Trùm tự làm: Huyền Lân Xà Quân (T-24)", () => {
  const dem3 = (
    p: Img,
    f: (r: number, g: number, b: number, a: number) => boolean,
    [x0, x1, y0, y1] = [0, p.w, 0, p.h],
  ) => {
    let n = 0;
    for (let y = y0; y < y1; y++)
      for (let x = x0; x < x1; x++) {
        const i = (y * p.w + x) * 4;
        if (f(p.data[i]!, p.data[i + 1]!, p.data[i + 2]!, p.data[i + 3]!)) n++;
      }
    return n;
  };
  const mau = (c: number) => (r: number, g: number, b: number, a: number) =>
    a === 255 && r === c >> 16 && g === ((c >> 8) & 255) && b === (c & 255);
  it.each([0, 1])(
    "nhịp %i: thân cuộn VẢY ĐEN ánh lục, cổ dựng có dải bụng ngà, đúng 2 điểm mắt vàng lục, BA nén hương cháy đỏ + que, khói hương bán trong suốt bay lên, tro xám bám lưng",
    (b) => {
      const p = moi("huyen_lan_xa_quan", b);
      expect(
        dem3(p, (r, g, bb, a) => a === 255 && r + g + bb < 200 && g >= r, [4, 60, 30, 60]),
      ).toBeGreaterThanOrEqual(600);
      expect(
        dem3(
          p,
          (r, g, bb, a) => a === 255 && r > 150 && g > 140 && bb > 100 && r > bb + 20,
          [38, 58, 8, 44],
        ),
      ).toBeGreaterThanOrEqual(50);
      expect(dem3(p, mau(0xd8f060))).toBe(2);
      expect(dem3(p, mau(0xffa040))).toBe(3);
      expect(dem3(p, mau(0x9a4028))).toBeGreaterThanOrEqual(20);
      expect(
        dem3(p, (_r, _g, _b, a) => a >= 20 && a < 255, [14, 44, 0, 28]),
      ).toBeGreaterThanOrEqual(35);
      expect(
        dem3(p, (r, g, bb, a) => mau(0x8a8680)(r, g, bb, a) || mau(0xb0aca4)(r, g, bb, a)),
      ).toBeGreaterThanOrEqual(8);
    },
  );
  it("lưỡi chẻ đỏ chỉ thè ra ở nhịp 2 (hai nhịp khác nhau ở nét động, không chỉ dời chỗ)", () => {
    const luoi = (r: number, g: number, b: number) => r === 0xd0 && g === 0x28 && b === 0x38;
    expect(dem(moi("huyen_lan_xa_quan", 0), luoi)).toBe(0);
    expect(dem(moi("huyen_lan_xa_quan", 1), luoi)).toBeGreaterThanOrEqual(5);
  });
});

describe("Trùm tự làm: Bách Miếu Xà Vương (T-25)", () => {
  const dem4 = (
    p: Img,
    f: (r: number, g: number, b: number, a: number) => boolean,
    [x0, x1, y0, y1] = [0, p.w, 0, p.h],
  ) => {
    let n = 0;
    for (let y = y0; y < y1; y++)
      for (let x = x0; x < x1; x++) {
        const i = (y * p.w + x) * 4;
        if (f(p.data[i]!, p.data[i + 1]!, p.data[i + 2]!, p.data[i + 3]!)) n++;
      }
    return n;
  };
  const vang = (r: number, g: number, b: number, a: number) =>
    a === 255 && r > 190 && g > 150 && b < 140 && r > b + 70;
  it.each([0, 1])(
    "nhịp %i: giữa mũ rắn KHÔNG có hoa văn / vòng vàng (góp ý B: trông như huy chương dưới cằm)",
    (b) => {
      expect(dem4(moi("bach_mieu_xa_vuong", b), vang, [43, 58, 18, 32])).toBeLessThanOrEqual(3);
    },
  );
  it.each([0, 1])(
    "nhịp %i: thân cuộn ĐÁ RÊU có mảng thếp vàng, mũ rắn viền vàng + vương miện vàng có đúng 1 ngọc đỏ, đúng 2 điểm mắt hổ phách, dải lụa đỏ, khói hương bán trong suốt chảy về, xác da lột nhạt bên trái",
    (b) => {
      const p = moi("bach_mieu_xa_vuong", b);
      expect(
        dem4(
          p,
          (r, g, bb, a) => a === 255 && g >= r && g > bb && r + g + bb < 420 && r + g + bb > 120,
          [10, 62, 38, 62],
        ),
      ).toBeGreaterThanOrEqual(600);
      expect(dem4(p, vang, [8, 62, 38, 62])).toBeGreaterThanOrEqual(18);
      expect(dem4(p, vang, [38, 64, 0, 32])).toBeGreaterThanOrEqual(35);
      // ngọn vương miện nhô TRÊN dải vành (vàng nhạt cũng tính) + viền vàng mép trái mũ rắn (đầu không che chỗ này)
      const vangNhat = (r: number, g: number, bb: number, a: number) =>
        a === 255 && r > 190 && g > 150 && r > bb + 40 && g > bb + 20;
      expect(dem4(p, vangNhat, [44, 58, 0, 6])).toBeGreaterThanOrEqual(5);
      expect(dem4(p, vangNhat, [38, 45, 12, 30])).toBeGreaterThanOrEqual(10);
      const mau = (c: number) => (r: number, g: number, bb: number) =>
        r === c >> 16 && g === ((c >> 8) & 255) && bb === (c & 255);
      expect(dem(p, mau(0xe02020))).toBe(1);
      expect(dem(p, mau(0xff8a30))).toBe(2);
      expect(
        dem4(p, (r, g, bb, a) => a === 255 && r > 120 && g < 60 && bb < 60),
      ).toBeGreaterThanOrEqual(45);
      expect(dem4(p, (_r, _g, _b, a) => a >= 20 && a < 255, [0, 72, 0, 30])).toBeGreaterThanOrEqual(
        110,
      );
      expect(
        dem4(p, (r, g, bb, a) => a === 255 && r > 200 && g > 195 && bb > 170, [0, 26, 52, 70]),
      ).toBeGreaterThanOrEqual(30);
    },
  );
});

describe("Trùm tự làm: ba trùm Hóa Thần của Viên tộc và Hổ tộc (T-26..28)", () => {
  type Mau = (r: number, g: number, b: number, a: number) => boolean;
  const demVung = (p: Img, f: Mau, [x0, x1, y0, y1] = [0, p.w, 0, p.h]) => {
    let n = 0;
    for (let y = y0; y < y1; y++)
      for (let x = x0; x < x1; x++) {
        const i = (y * p.w + x) * 4;
        if (f(p.data[i]!, p.data[i + 1]!, p.data[i + 2]!, p.data[i + 3]!)) n++;
      }
    return n;
  };
  const dung =
    (c: number): Mau =>
    (r, g, b, a) =>
      a === 255 && r === c >> 16 && g === ((c >> 8) & 255) && b === (c & 255);
  const xanhLa: Mau = (r, g, b, a) => a === 255 && g > r + 20 && g > b + 40;
  const bac: Mau = (r, g, b, a) =>
    a === 255 && r > 150 && Math.abs(r - g) < 14 && r - b >= 8 && r - b < 40;
  const den: Mau = (r, g, b, a) => a === 255 && r === 0x20 && g === 0x22 && b === 0x2e;
  const trang: Mau = (r, g, b, a) => a === 255 && r > 205 && g > 210 && b > 220;

  it.each([0, 1])(
    "Đại Thánh Viên nhịp %i: rêu phủ lưng, mầm cây nhô trên lưng, râu bạc dưới hàm, đúng 4 điểm mắt vàng, 5 đốm sáng quanh thân",
    (b) => {
      const p = moi("vien_lao_to", b);
      expect(demVung(p, xanhLa, [18, 48, 15, 34])).toBeGreaterThanOrEqual(100);
      expect(demVung(p, xanhLa, [17, 34, 5, 15])).toBeGreaterThanOrEqual(12);
      expect(demVung(p, bac, [49, 71, 32, 50])).toBeGreaterThanOrEqual(90);
      expect(demVung(p, dung(0xffd850))).toBe(4);
      expect(demVung(p, dung(0xfffbe0))).toBe(5);
      expect(
        demVung(p, (r, g, bb, a) => a >= 30 && a < 255 && g > r && r > bb),
      ).toBeGreaterThanOrEqual(80);
    },
  );
  it.each([0, 1])(
    "Thính Pháp Viên Vương nhịp %i: áo tăng cam hở vai trái màn hình, tám hạt gỗ, vòng vàng trên trán, vòng kim thân sau lưng, đúng 4 điểm mắt",
    (b) => {
      const p = moi("thinh_phap_vien_vuong", b);
      const cam: Mau = (r, g, bb, a) => a === 255 && r > 160 && g > 70 && g < 170 && r > bb + 100;
      expect(demVung(p, cam, [26, 66, 24, 70])).toBeGreaterThanOrEqual(500);
      // vai hở: không có vải cam ở vai / cánh tay bên trái
      expect(demVung(p, cam, [8, 25, 24, 50])).toBe(0);
      expect(demVung(p, dung(0xf0b080), [26, 62, 24, 46])).toBe(8);
      const vang: Mau = (r, g, bb, a) => a === 255 && r > 215 && g > 160 && bb < 210 && r > bb + 50;
      expect(demVung(p, vang, [33, 56, 9, 17])).toBeGreaterThanOrEqual(14);
      expect(demVung(p, dung(0xffe860))).toBe(4);
      // vòng kim thân lộ hai bên đầu (chỉ điểm vàng bán trong suốt, ngoài tầm bóng đổ)
      const vong: Mau = (r, g, bb, a) => a >= 80 && a < 255 && r > 200 && g > 150 && bb < 200;
      expect(demVung(p, vong, [12, 34, 2, 30])).toBeGreaterThanOrEqual(40);
      expect(demVung(p, vong, [54, 78, 2, 30])).toBeGreaterThanOrEqual(25);
    },
  );
  it("Thính Pháp Viên Vương: nhịp 2 co nắm đấm lên thủ quyền (hai nhịp khác tư thế, không chỉ nhún thân)", () => {
    const da: Mau = (r, g, b, a) => a === 255 && r > 120 && r > g + 35 && g > b;
    const day = (b: number) => {
      const p = moi("thinh_phap_vien_vuong", b);
      for (let y = 66; y > 40; y--) if (demVung(p, da, [14, 27, y, y + 1]) >= 4) return y;
      return -1;
    };
    expect(day(0) - day(1)).toBeGreaterThanOrEqual(2);
  });
  it.each([0, 1])(
    "Bạch Sát Hổ Vương nhịp %i: lông trắng, vằn đen trên thân và đuôi (không thò ra ngoài), giọt máu đỏ giữa trán, mắt xanh, nanh, cỏ dao",
    (b) => {
      const p = moi("bach_sat_ho_vuong", b);
      expect(demVung(p, trang, [12, 70, 20, 52])).toBeGreaterThanOrEqual(600);
      expect(demVung(p, den, [12, 58, 20, 46])).toBeGreaterThanOrEqual(150);
      expect(demVung(p, den, [2, 13, 15, 36])).toBeGreaterThanOrEqual(12);
      expect(demVung(p, dung(0xd02030), [64, 76, 9, 24])).toBeGreaterThanOrEqual(8);
      expect(demVung(p, dung(0x60d8ff), [62, 80, 20, 28])).toBeGreaterThanOrEqual(8);
      expect(demVung(p, dung(0xfffdf0), [64, 80, 30, 40])).toBeGreaterThanOrEqual(6);
      expect(demVung(p, dung(0xf4fbff), [0, 88, 56, 74])).toBeGreaterThanOrEqual(35);
      // vằn giữa đuôi nằm TRONG đuôi: bề rộng đuôi (kể cả viền) ở các hàng quanh vằn không phình ra
      for (let y = 24; y < 29; y++) {
        let rong = 0;
        for (let x = 0; x < 13; x++) if (solid(p, x, y)) rong++;
        expect(rong).toBeLessThanOrEqual(9);
      }
    },
  );
  it("Bạch Sát Hổ Vương: chân bước đổi giữa hai nhịp (hàng cổ chân lệch vị trí)", () => {
    const hang = (b: number) => {
      const p = moi("bach_sat_ho_vuong", b);
      return Array.from({ length: 60 }, (_, x) => (solid(p, x + 8, 60) ? 1 : 0));
    };
    const a = hang(0);
    const c = hang(1);
    expect(a.filter((v, i) => v !== c[i]).length).toBeGreaterThanOrEqual(8);
  });
});

describe("Trùm tự làm: U Hùng Vương (T-29)", () => {
  type Mau = (r: number, g: number, b: number) => boolean;
  const demVung = (p: Img, f: Mau, [x0, x1, y0, y1]: readonly number[]) => {
    let n = 0;
    for (let y = y0!; y < y1!; y++)
      for (let x = x0!; x < x1!; x++) if (solid(p, x, y) && f(...rgb(p, x, y))) n++;
    return n;
  };
  const bang: Mau = (r, g, b) => b > 140 && b > r + 25 && g > r;
  const vuot: Mau = (r, g, b) => r === 0xe8 && g === 0xdc && b === 0xc0;
  const nau: Mau = (r, g, b) => r > g && g > b && r - b > 15 && r < 190;

  it.each([0, 1])(
    "nhịp %i: gấu nâu to, thệ ấn chim xoè cánh ĐỐI XỨNG trên ngực, đá phủ tuyết hai vai, đúng 4 điểm mắt hổ phách, hai nanh",
    (b) => {
      const p = moi("u_hung_vuong", b);
      expect(demVung(p, nau, [0, 96, 0, 88])).toBeGreaterThanOrEqual(2000);
      // hai cánh: đủ điểm băng mỗi bên, lệch nhau ít (đầu chim ngoảnh phải nằm ngoài hai vùng này)
      const trai = demVung(p, bang, [29, 43, 33, 52]);
      const phai = demVung(p, bang, [53, 67, 33, 52]);
      expect(trai).toBeGreaterThanOrEqual(45);
      expect(phai).toBeGreaterThanOrEqual(45);
      expect(Math.abs(trai - phai)).toBeLessThanOrEqual(12);
      // thân + đuôi chim ở giữa
      expect(demVung(p, bang, [44, 52, 36, 56])).toBeGreaterThanOrEqual(50);
      const tuyet: Mau = (r, g, bb) => r === 0xf2 && g === 0xf8 && bb === 0xff;
      expect(demVung(p, tuyet, [12, 34, 8, 34])).toBeGreaterThanOrEqual(12);
      expect(demVung(p, tuyet, [62, 84, 8, 34])).toBeGreaterThanOrEqual(12);
      expect(
        demVung(p, (r, g, bb) => r === 0xff && g === 0xb0 && bb === 0x30, [0, 96, 0, 88]),
      ).toBe(4);
      expect(
        demVung(p, (r, g, bb) => r === 0xff && g === 0xf6 && bb === 0xe0, [40, 57, 24, 36]),
      ).toBeGreaterThanOrEqual(6);
    },
  );
  it("nhịp 2 giơ chưởng cao quá đầu, vuốt chĩa lên; nhịp 1 vuốt ở ngang hông", () => {
    const [a, c] = [moi("u_hung_vuong", 0), moi("u_hung_vuong", 1)];
    expect(demVung(a, vuot, [2, 26, 0, 30])).toBe(0);
    expect(demVung(a, vuot, [2, 26, 58, 76])).toBeGreaterThanOrEqual(20);
    expect(demVung(c, vuot, [2, 26, 0, 20])).toBeGreaterThanOrEqual(20);
    expect(demVung(c, vuot, [2, 18, 50, 76])).toBe(0);
  });
  it("nhịp 2 há miệng rộng hơn nhịp 1", () => {
    const do_: Mau = (r, g, b) => r === 0x5a && g === 0x12 && b === 0x18;
    const n = (b: number) => demVung(moi("u_hung_vuong", b), do_, [38, 60, 22, 40]);
    expect(n(1) - n(0)).toBeGreaterThanOrEqual(12);
  });
});

/** Cắt cột [x0, x1) của hình (cùng chiều cao). */
function cat(p: Img, x0: number, x1: number): Uint8Array {
  const w = x1 - x0;
  const out = new Uint8Array(w * p.h * 4);
  for (let y = 0; y < p.h; y++)
    out.set(p.data.subarray((y * p.w + x0) * 4, (y * p.w + x1) * 4), y * w * 4);
  return out;
}
