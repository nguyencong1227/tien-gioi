// Ca canh MẪU CÂY tự làm (#1827, 2D-3a): cây nhỏ nguyên khối 32 x 32 của bốn bản đồ đầu, vẽ bằng mã ở `client/scripts/gen-assets.mjs` (`drawTreeTuLam`), xem bằng `--xem-thu-tu-lam`.
// Cây phải thay được cho khung `VISUAL_TREE_FRAME` của client mà KHÔNG sửa logic: cùng cỡ, rễ chạm đáy khung ở giữa (điểm neo), góc trên trong suốt. Hình thật (ảnh tileset của gói bản đồ) CHƯA đổi.
import { execFileSync } from "node:child_process";
import crypto from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import zlib from "node:zlib";
import { beforeAll, describe, expect, it } from "vitest";
import { VISUAL_TREE_FRAME } from "./gfx/map-visual";

interface Img {
  w: number;
  h: number;
  data: Uint8Array;
}
/** Giải mã PNG do `Surface.toPNG` ghi (RGBA 8 bit, lọc 0). */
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
const solid = (p: Img, x: number, y: number) => p.data[(y * p.w + x) * 4 + 3] === 255;
const hexAt = (p: Img, x: number, y: number) => {
  const i = (y * p.w + x) * 4;
  return (p.data[i]! << 16) | (p.data[i + 1]! << 8) | p.data[i + 2]!;
};
const count = (p: Img, hex: number, where: (x: number, y: number) => boolean = () => true) => {
  let n = 0;
  for (let y = 0; y < p.h; y++)
    for (let x = 0; x < p.w; x++) if (solid(p, x, y) && hexAt(p, x, y) === hex && where(x, y)) n++;
  return n;
};

function render(): Record<string, Img> {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "tg-cay-"));
  try {
    execFileSync(process.execPath, [SCRIPT, "--xem-thu-tu-lam", dir], { stdio: "pipe" });
    const out: Record<string, Img> = {};
    for (const f of fs.readdirSync(dir))
      if (/^(cay-|CAY-)/.test(f))
        out[f.replace(/\.png$/, "")] = decode(fs.readFileSync(path.join(dir, f)));
    return out;
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
}

/** Bảng màu từng bản đồ (KHỚP `CAY_TU_LAM` của gen-assets.mjs): lá sáng / vừa / tối, gỗ sáng / tối. */
const MAPS = [
  { id: "lac_ha", leaf: [0x7fb066, 0x5e8f58, 0x3e6e4d], wood: [0xa88a66, 0x73563f] },
  { id: "hac_phong", leaf: [0x6c8250, 0x52663f, 0x3b4f33], wood: [0x766d65, 0x4d4740] },
  { id: "am_suong", leaf: [0x6a8c76, 0x51705f, 0x3a5a4d], wood: [0x6a5e49, 0x443b2f] },
  { id: "han_van", leaf: [0xeef6fb, 0x7f97a8, 0x5d7486], wood: [0x77838f, 0x4d565f] },
] as const;
const OUT = 0x141b1b;

let img: Record<string, Img>;
beforeAll(() => {
  img = render();
}, 60000);

describe.each(MAPS)("cây tự làm của $id", ({ id, leaf, wood }) => {
  const moi = () => img[`cay-moi-${id}`]!;
  const cu = () => img[`cay-cu-${id}`]!;

  it("cùng khung với cây đang dùng (VISUAL_TREE_FRAME 32 x 32): thay được mà không sửa client", () => {
    expect([moi().w, moi().h]).toEqual([VISUAL_TREE_FRAME.w, VISUAL_TREE_FRAME.h]);
    expect([cu().w, cu().h]).toEqual([VISUAL_TREE_FRAME.w, VISUAL_TREE_FRAME.h]);
  });

  it("neo ở GỐC: rễ chạm đáy khung quanh giữa; hai góc trên trong suốt; hàng đáy chỉ có rễ (không có lá)", () => {
    const p = moi();
    let root = 0;
    for (let x = 12; x <= 20; x++) if (solid(p, x, p.h - 1)) root++;
    expect(root).toBeGreaterThanOrEqual(5);
    expect(solid(p, 0, 0) || solid(p, p.w - 1, 0)).toBe(false);
    for (const c of leaf) expect(count(p, c, (_x, y) => y >= p.h - 2)).toBe(0);
    // rễ không rộng quá ô bị chặn: nằm trong 16 px giữa khung
    for (let x = 0; x < p.w; x++)
      if (solid(p, x, p.h - 1)) expect(Math.abs(x - 15.5), `cột ${x}`).toBeLessThanOrEqual(8);
  });

  it("thấy THÂN dưới tán (khác cây đang dùng chỉ có tán + rễ): ít nhất hai hàng có cột thân LIỀN 5 px gỗ ở giữa (x 14-18), hai bên thân trống", () => {
    const p = moi();
    let rows = 0;
    for (let y = 22; y <= 29; y++) {
      const isWood = (x: number) =>
        solid(p, x, y) && (wood as readonly number[]).includes(hexAt(p, x, y));
      // rễ xoè đơn thuần để hở giữa (hai chân rễ tách nhau): phải là cột thân liền
      const trunk = [14, 15, 16, 17, 18].every(isWood);
      // hai bên cách thân 5 px không có gì (thân tách khỏi tán)
      if (trunk && !solid(p, 7, y) && !solid(p, 24, y)) rows++;
    }
    expect(rows).toBeGreaterThanOrEqual(2);
    // thân có mặt sáng lẫn mặt tối
    for (const c of wood) expect(count(p, c)).toBeGreaterThanOrEqual(8);
  });

  it("tán có KHỐI: đủ ba tông lá, tông sáng nằm cao hơn tông tối (sáng từ trên trái)", () => {
    const p = moi();
    const meanY = (hex: number) => {
      let s = 0;
      let n = 0;
      for (let y = 0; y < p.h; y++)
        for (let x = 0; x < p.w; x++)
          if (solid(p, x, y) && hexAt(p, x, y) === hex) {
            s += y;
            n++;
          }
      return s / n;
    };
    for (const c of leaf) expect(count(p, c), c.toString(16)).toBeGreaterThanOrEqual(25);
    expect(meanY(leaf[0])).toBeLessThan(meanY(leaf[2]) - 1.5);
  });

  it("viền tối bao quanh: mọi điểm đặc kề điểm trống là màu viền (trừ hàng đáy: rễ chạm mép khung)", () => {
    const p = moi();
    let edge = 0;
    for (let y = 1; y < p.h - 1; y++)
      for (let x = 1; x < p.w - 1; x++) {
        if (!solid(p, x, y)) continue;
        const open =
          !solid(p, x - 1, y) || !solid(p, x + 1, y) || !solid(p, x, y - 1) || !solid(p, x, y + 1);
        if (!open) continue;
        edge++;
        expect(hexAt(p, x, y), `(${x}, ${y})`).toBe(OUT);
      }
    expect(edge).toBeGreaterThan(50);
  });

  it("CHƯA thay hình thật: khung cây trong ảnh tileset của gói bản đồ vẫn là cây đang dùng, khác cây tự làm", () => {
    expect(sha(cu())).not.toBe(sha(moi()));
    // cây đang dùng: một khối tán + rễ của gói, KHÔNG có màu gỗ / lá sáng mới của bản tự làm
    expect(count(cu(), leaf[0])).toBe(0);
  });
});

describe("bộ bốn cây", () => {
  it("mỗi bản đồ một cây khác nhau; Hàn Vân là TÙNG (đỉnh nhọn: hàng trên cùng hẹp, rộng dần xuống), ba bản đồ kia tán tròn", () => {
    expect(new Set(MAPS.map((m) => sha(img[`cay-moi-${m.id}`]!))).size).toBe(MAPS.length);
    const width = (p: Img, y: number) => {
      let n = 0;
      for (let x = 0; x < p.w; x++) if (solid(p, x, y)) n++;
      return n;
    };
    const pine = img["cay-moi-han_van"]!;
    expect(width(pine, 3)).toBeLessThanOrEqual(6);
    expect(width(pine, 12)).toBeGreaterThan(width(pine, 3) + 8);
    for (const id of ["lac_ha", "hac_phong", "am_suong"])
      expect(width(img[`cay-moi-${id}`]!, 4), id).toBeGreaterThanOrEqual(12);
  });

  it("nét riêng: Lạc Hà có hoa hồng nhạt trên tán, Âm Sương có rêu rủ dưới tán; Hắc Phong không có cả hai", () => {
    expect(count(img["cay-moi-lac_ha"]!, 0xf2b8c6)).toBeGreaterThanOrEqual(12);
    expect(count(img["cay-moi-hac_phong"]!, 0xf2b8c6)).toBe(0);
    const hang = (id: string) => {
      const p = img[`cay-moi-${id}`]!;
      // điểm đặc ở y 22-26 nằm NGOÀI cột thân (x < 12 hoặc x > 21): rêu rủ
      let n = 0;
      for (let y = 22; y <= 26; y++)
        for (let x = 0; x < p.w; x++) if ((x < 12 || x > 21) && solid(p, x, y)) n++;
      return n;
    };
    expect(hang("am_suong")).toBeGreaterThanOrEqual(hang("hac_phong") + 10);
  });

  it("tất định + tờ mẫu: chạy lại ra đúng từng byte; tờ mẫu bốn cột (72 px) phóng 6 lần", () => {
    const again = render();
    for (const k of Object.keys(img)) expect(sha(again[k]!), k).toBe(sha(img[k]!));
    expect(img["CAY-01-cay-nho-truoc-sau"]!.w).toBe(4 * 72 * 6);
  }, 60000);
});
