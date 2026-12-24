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
      if (/^(cay-|canh-|da-|bui-|nen-)/.test(f))
        out[f.replace(/\.png$/, "")] = decode(fs.readFileSync(path.join(dir, f)));
    return out;
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
}

/** Bảng màu từng bản đồ (KHỚP `CAY_TU_LAM` của gen-assets.mjs): lá sáng / vừa / tối, gỗ sáng / tối. */
const MAPS_DAU = [
  { id: "lac_ha", leaf: [0x7fb066, 0x5e8f58, 0x3e6e4d], wood: [0xa88a66, 0x73563f] },
  { id: "hac_phong", leaf: [0x64803f, 0x455e30, 0x2e4224], wood: [0x766d65, 0x4d4740] },
  { id: "am_suong", leaf: [0x6a8c76, 0x51705f, 0x3a5a4d], wood: [0x6a5e49, 0x443b2f] },
  { id: "han_van", leaf: [0xeef6fb, 0x7f97a8, 0x5d7486], wood: [0x77838f, 0x4d565f] },
] as const;
/** Sáu bản đồ chương 5-10 (#1827 lát 2). `kind`: "broad" / "moss" tán tròn, "pine" tùng, "flat" cây gai tán dẹt, "sword" thanh kiếm cắm (Kiếm Trạch: lá = ba tông thép của lưỡi, gỗ = chuôi + ụ tro). */
const MAPS_SAU = [
  { id: "lang_hoang", leaf: [0x8c8450, 0x6f6a3e, 0x4c4a2c], wood: [0x8a7358, 0x574836] },
  { id: "uy_van", leaf: [0x9a4038, 0x70302b, 0x4a211f], wood: [0x5f5346, 0x2f2921] },
  { id: "trieu_khu", leaf: [0x587a6e, 0x3f5a52, 0x2a3e39], wood: [0x776c56, 0x4c4436] },
  { id: "u_hon_dien", leaf: [0x9c8646, 0x7d6a36, 0x5a4b26], wood: [0x92703f, 0x5b4428] },
  { id: "kiem_trach", leaf: [0xb9bdc6, 0x7d818a, 0x4a4d55], wood: [0x635d58, 0x3e3a36] },
  { id: "thien_mon_ha", leaf: [0xfdfcf7, 0x7a86a6, 0x56607e], wood: [0x6a7380, 0x434a54] },
] as const;
const MAPS = [...MAPS_DAU, ...MAPS_SAU];
/** Kiếm Trạch: ô cây là thanh kiếm, không có thân / tán nên vài ca của cây không áp dụng (có ca riêng). */
const KIEM = "kiem_trach";
const OUT = 0x141b1b;

let img: Record<string, Img>;
beforeAll(() => {
  img = render();
}, 180_000);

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
    // (thanh kiếm: mũi kiếm cắm tới sát đáy nên không kiểm)
    if (id !== KIEM) for (const c of leaf) expect(count(p, c, (_x, y) => y >= p.h - 2)).toBe(0);
    // rễ không rộng quá ô bị chặn: nằm trong 16 px giữa khung
    for (let x = 0; x < p.w; x++)
      if (solid(p, x, p.h - 1)) expect(Math.abs(x - 15.5), `cột ${x}`).toBeLessThanOrEqual(8);
  });

  it.skipIf(id === KIEM)(
    "thấy THÂN dưới tán (khác cây đang dùng chỉ có tán + rễ): ít nhất hai hàng có cột thân LIỀN 5 px gỗ ở giữa (x 14-18), hai bên thân trống",
    () => {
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
    },
  );

  it.skipIf(id === KIEM)(
    "tán có KHỐI: đủ ba tông lá, tông sáng nằm cao hơn tông tối (sáng từ trên trái)",
    () => {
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
    },
  );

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

  it("ĐÃ thay hình thật (người dùng duyệt, QUYET_DINH_M3 mục 81): khung cây trong ảnh tileset của gói bản đồ LÀ cây tự làm", () => {
    // `cu()` cắt từ `client/public/packs/map-<id>/tileset_world.png` (khung `TREE_FRAME`): `dung-tileset-world.py` dán bản tự làm vào đó
    expect(sha(cu())).toBe(sha(moi()));
    expect(count(cu(), leaf[0])).toBeGreaterThan(0);
  });
});

/** Bảng đá + bụi từng bản đồ (KHỚP `CAY_TU_LAM`): đá sáng / vừa / tối, màu phủ đỉnh đá (rêu = lá vừa; Hàn Vân = tuyết), lá bụi sáng. */
const SMALL = [
  { id: "lac_ha", stone: [0xd9ccb0, 0xb9a98a, 0x9d8c70], cap: 0x5e8f58, bushL: 0x86a068 },
  { id: "hac_phong", stone: [0x8a837a, 0x6b655e, 0x524d47], cap: 0x455e30, bushL: 0x6a7c52 },
  { id: "am_suong", stone: [0x7c8a82, 0x5c6a62, 0x46524b], cap: 0x51705f, bushL: 0x6b8776 },
  { id: "han_van", stone: [0xc4d0da, 0x8d9aa7, 0x6e7b88], cap: 0xeef6fb, bushL: 0xeef6fb },
  { id: "lang_hoang", stone: [0xa5a29a, 0x7f7c76, 0x615e59], cap: 0x6f6a3e, bushL: 0x9f9260 },
  { id: "uy_van", stone: [0xa8564b, 0x6f3b36, 0x4f2623], cap: 0x70302b, bushL: 0xb4574c },
  { id: "trieu_khu", stone: [0x7f9080, 0x4d5d52, 0x35432f], cap: 0x3f5a52, bushL: 0x66817a },
  { id: "u_hon_dien", stone: [0xbb9d6c, 0x7a6247, 0x59432d], cap: 0x7d6a36, bushL: 0xa8934e },
  { id: "kiem_trach", stone: [0x8d9096, 0x54565b, 0x3a3c41], cap: 0x7d818a, bushL: 0x5d6067 },
  { id: "thien_mon_ha", stone: [0xc8d0dc, 0x8e98a7, 0x6c7686], cap: 0xfdfcf7, bushL: 0xfdfcf7 },
] as const;

describe.each(SMALL)("đá + bụi cỏ tự làm của $id", ({ id, stone, cap, bushL }) => {
  const da = () => img[`da-moi-${id}`]!;
  const bui = () => img[`bui-moi-${id}`]!;
  const bbox = (p: Img) => {
    let x0 = p.w;
    let y0 = p.h;
    let x1 = -1;
    let y1 = -1;
    for (let y = 0; y < p.h; y++)
      for (let x = 0; x < p.w; x++)
        if (solid(p, x, y)) {
          x0 = Math.min(x0, x);
          y0 = Math.min(y0, y);
          x1 = Math.max(x1, x);
          y1 = Math.max(y1, y);
        }
    return [x0, y0, x1, y1];
  };

  it("cùng cỡ ô 16 x 16 với ô đang dùng; ngồi sát đáy ô, rộng gần kín ô (đá chặn đường, bụi phủ ô)", () => {
    for (const k of ["da", "bui"] as const) {
      expect([img[`${k}-moi-${id}`]!.w, img[`${k}-moi-${id}`]!.h]).toEqual([16, 16]);
      expect([img[`${k}-cu-${id}`]!.w, img[`${k}-cu-${id}`]!.h]).toEqual([16, 16]);
      const [x0, , x1, y1] = bbox(img[`${k}-moi-${id}`]!);
      expect(y1).toBe(15);
      expect(x1 - x0 + 1).toBeGreaterThanOrEqual(14);
    }
    // bụi giữ 2 hàng trên cùng trống như bụi đang dùng (không chọc sang ô phía bắc)
    expect(bbox(bui())[1]).toBeGreaterThanOrEqual(2);
  });

  it("đá có KHỐI: ba tông đá, tông sáng cao hơn tông tối; đỉnh phủ rêu / tuyết; viền tối", () => {
    const p = da();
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
    for (const c of stone) expect(count(p, c), c.toString(16)).toBeGreaterThanOrEqual(10);
    expect(meanY(stone[0])).toBeLessThan(meanY(stone[2]) - 2);
    expect(count(p, cap, (_x, y) => y <= 7)).toBeGreaterThanOrEqual(8);
    expect(count(p, cap, (_x, y) => y >= 10)).toBe(0);
    expect(count(p, OUT)).toBeGreaterThanOrEqual(30);
  });

  it("bụi là các CỤM LÁ lô nhô (mép trên không phẳng, không phải một ụ đặc), có lá sáng, KHÔNG viền đen", () => {
    const p = bui();
    const top = (x: number) => {
      for (let y = 0; y < p.h; y++) if (solid(p, x, y)) return y;
      return p.h;
    };
    // mép trên đổi chiều (lên rồi xuống rồi lên...) ít nhất 3 lần: có nhiều cụm
    let turns = 0;
    let dir = 0;
    for (let x = 1; x < p.w; x++) {
      const d = Math.sign(top(x) - top(x - 1));
      if (d !== 0 && d !== dir) {
        if (dir !== 0) turns++;
        dir = d;
      }
    }
    expect(turns).toBeGreaterThanOrEqual(3);
    // có KHE giữa hai cụm: một cột thấp hơn đỉnh ở CẢ hai phía ít nhất 2 px (một ụ tròn + vài ngọn lá 1 px không có khe như vậy)
    let valley = 0;
    for (let x = 1; x < p.w - 1; x++) {
      let l = p.h;
      let r = p.h;
      for (let i = 0; i < x; i++) l = Math.min(l, top(i));
      for (let i = x + 1; i < p.w; i++) r = Math.min(r, top(i));
      valley = Math.max(valley, top(x) - Math.max(l, r));
    }
    expect(valley).toBeGreaterThanOrEqual(2);
    expect(count(p, bushL)).toBeGreaterThanOrEqual(8);
    expect(count(p, OUT)).toBe(0);
  });

  it("ĐÃ thay hình thật (người dùng duyệt, QUYET_DINH_M3 mục 81): ô đá / bụi trong ảnh tileset của gói LÀ bản tự làm", () => {
    expect(sha(img[`da-cu-${id}`]!)).toBe(sha(da()));
    expect(sha(img[`bui-cu-${id}`]!)).toBe(sha(bui()));
  });
});

describe("trên NỀN THẬT của từng bản đồ (A dặn ở #1827: Hắc Phong nền tối dễ nuốt tán)", () => {
  const lum = (r: number, g: number, b: number) => 0.299 * r + 0.587 * g + 0.114 * b;
  const lumHex = (h: number) => lum(h >> 16, (h >> 8) & 255, h & 255);
  it.each(MAPS)(
    "$id: tông lá chính của tán lệch độ sáng với ô cỏ nền của bản đồ ít nhất 30 (thang 255)",
    ({ id, leaf }) => {
      const g = img[`nen-${id}`]!;
      expect([g.w, g.h]).toEqual([16, 16]);
      let s = 0;
      for (let i = 0; i < g.data.length; i += 4) {
        expect(g.data[i + 3]).toBe(255);
        s += lum(g.data[i]!, g.data[i + 1]!, g.data[i + 2]!);
      }
      const ground = s / (g.w * g.h);
      // thanh kiếm: lưỡi nửa sáng nửa tối, cả hai nửa phải tách nền (tông giữa chỉ là rãnh 1 px)
      for (const c of id === KIEM ? [leaf[0], leaf[2]] : [leaf[1]])
        expect(Math.abs(lumHex(c) - ground), c.toString(16)).toBeGreaterThanOrEqual(30);
    },
  );
});

// Đầu ra cho TRANG DUYỆT: mã MỚI `CAY-0n` / `DA-0n` / `BUI-0n` (n = 1..4 theo bản đồ) do `--tu-lam` sinh; tệp trong repo phải khớp bản sinh.
describe("trang duyệt: mã cảnh theo nhóm + bản đồ", () => {
  const REPO_DIR = fileURLToPath(new URL("../../docs/art/tu-lam/", import.meta.url));
  interface Entry {
    doi_tuong?: string;
    hien_tai?: { anh: string; chu_thich?: string };
    phuong_an: {
      chu: string;
      anh: string;
      co_goc: number[];
      so_khung: number;
      chu_thich: string;
    }[];
  }
  let dir = "";
  let made: Record<string, Entry> = {};
  beforeAll(() => {
    dir = fs.mkdtempSync(path.join(os.tmpdir(), "tg-canh-duyet-"));
    execFileSync(process.execPath, [SCRIPT, "--tu-lam", dir], { stdio: "pipe" });
    made = (
      JSON.parse(fs.readFileSync(path.join(dir, "manifest.json"), "utf-8")) as {
        ma: Record<string, Entry>;
      }
    ).ma;
    return () => fs.rmSync(dir, { recursive: true, force: true });
  }, 180_000);

  const CODES = MAPS.flatMap((m, i) => [
    {
      ma: `CAY-${String(i + 1).padStart(2, "0")}`,
      raw: `cay-moi-${m.id}`,
      old: `cay-cu-${m.id}`,
      size: 32,
    },
    {
      ma: `DA-${String(i + 1).padStart(2, "0")}`,
      raw: `da-moi-${m.id}`,
      old: `da-cu-${m.id}`,
      size: 16,
    },
    {
      ma: `BUI-${String(i + 1).padStart(2, "0")}`,
      raw: `bui-moi-${m.id}`,
      old: `bui-cu-${m.id}`,
      size: 16,
    },
  ]);

  it.each(CODES)(
    "$ma: T.png là đúng hình tự làm, hien-tai.png là đúng hình đang dùng; khai đủ đối tượng + hình hiện tại",
    ({ ma, raw, old, size }) => {
      const e = made[ma]!;
      expect(e.doi_tuong).toMatch(/ — /);
      expect(e.hien_tai?.anh).toBe(`${ma}/hien-tai.png`);
      expect(e.phuong_an).toHaveLength(1);
      expect(e.phuong_an[0]).toMatchObject({
        chu: "T",
        anh: `${ma}/T.png`,
        co_goc: [size, size],
        so_khung: 1,
      });
      expect(e.phuong_an[0]!.chu_thich.length).toBeLessThanOrEqual(200);
      expect(sha(decode(fs.readFileSync(path.join(dir, ma, "T.png"))))).toBe(sha(img[raw]!));
      expect(sha(decode(fs.readFileSync(path.join(dir, ma, "hien-tai.png"))))).toBe(sha(img[old]!));
    },
  );

  it("tệp TRONG REPO khớp bản sinh từng byte (sửa hình thì chạy lại `node client/scripts/gen-assets.mjs --tu-lam`)", () => {
    const repo = (
      JSON.parse(fs.readFileSync(path.join(REPO_DIR, "manifest.json"), "utf-8")) as {
        ma: Record<string, Entry>;
      }
    ).ma;
    for (const { ma } of CODES) {
      expect(repo[ma], ma).toEqual(made[ma]);
      for (const f of ["T.png", "hien-tai.png"])
        expect(
          fs
            .readFileSync(path.join(REPO_DIR, ma, f))
            .equals(fs.readFileSync(path.join(dir, ma, f))),
          `${ma}/${f}`,
        ).toBe(true);
    }
  });
});

describe("sáu bản đồ chương 5-10: kiểu cây theo cảnh", () => {
  const width = (p: Img, y: number) => {
    let n = 0;
    for (let x = 0; x < p.w; x++) if (solid(p, x, y)) n++;
    return n;
  };

  it("mười bản đồ, mười cây khác nhau", () => {
    expect(new Set(MAPS.map((m) => sha(img[`cay-moi-${m.id}`]!))).size).toBe(MAPS.length);
  });

  it("U Hồn Điện: cây gai tán DẸT (tán rộng >= 26 px nhưng lá chỉ nằm ở 16 hàng trên), thân trần lộ dài (>= 6 hàng chỉ có thân)", () => {
    const p = img["cay-moi-u_hon_dien"]!;
    expect(width(p, 7)).toBeGreaterThanOrEqual(26);
    for (const c of [0x9c8646, 0x7d6a36, 0x5a4b26]) expect(count(p, c, (_x, y) => y > 16)).toBe(0);
    let bare = 0;
    for (let y = 16; y <= 29; y++) if (width(p, y) <= 9 && width(p, y) >= 5) bare++;
    expect(bare).toBeGreaterThanOrEqual(6);
  });

  it("Kiếm Trạch: ô cây là THANH KIẾM cắm xuống đất: chắn tay rộng hơn hẳn lưỡi, lưỡi thuôn dần xuống mũi, nửa trái sáng nửa phải tối, có đinh đồng", () => {
    const p = img["cay-moi-kiem_trach"]!;
    expect(width(p, 9)).toBeGreaterThanOrEqual(21);
    expect(width(p, 9)).toBeGreaterThan(width(p, 14) + 8);
    expect(width(p, 14)).toBeGreaterThan(width(p, 26));
    const meanX = (hex: number) => {
      let s = 0;
      let n = 0;
      for (let y = 11; y <= 28; y++)
        for (let x = 0; x < p.w; x++)
          if (solid(p, x, y) && hexAt(p, x, y) === hex) {
            s += x;
            n++;
          }
      expect(n, hex.toString(16)).toBeGreaterThanOrEqual(25);
      return s / n;
    };
    expect(meanX(0xb9bdc6)).toBeLessThan(meanX(0x4a4d55) - 2);
    expect(count(p, 0xa8894a)).toBeGreaterThanOrEqual(3);
    // ụ tro chạm đáy khung quanh giữa (điểm neo), hẹp hơn chắn tay
    expect(width(p, 31)).toBeGreaterThanOrEqual(5);
  });

  it("Thiên Môn Hạ: tùng (đỉnh nhọn) có hào quang vàng nhạt trên lá; Lang Hoang lốm đốm tuyết; Uy Vân lá ĐỎ (kênh đỏ trội); Triều Khư có tảo rủ", () => {
    const pine = img["cay-moi-thien_mon_ha"]!;
    expect(width(pine, 3)).toBeLessThanOrEqual(6);
    expect(count(pine, 0xf2d98a)).toBeGreaterThanOrEqual(4);
    expect(count(img["cay-moi-han_van"]!, 0xf2d98a)).toBe(0);
    expect(count(img["cay-moi-lang_hoang"]!, 0xf2f0e6)).toBeGreaterThanOrEqual(12);
    expect(count(img["cay-moi-uy_van"]!, 0x70302b)).toBeGreaterThanOrEqual(60);
    const hang = (id: string) => {
      const p = img[`cay-moi-${id}`]!;
      let n = 0;
      for (let y = 22; y <= 26; y++)
        for (let x = 0; x < p.w; x++) if ((x < 12 || x > 21) && solid(p, x, y)) n++;
      return n;
    };
    expect(hang("trieu_khu")).toBeGreaterThanOrEqual(hang("uy_van") + 10);
  });

  it("đá và bụi của mười bản đồ đôi một khác nhau", () => {
    for (const k of ["da", "bui"])
      expect(new Set(MAPS.map((m) => sha(img[`${k}-moi-${m.id}`]!))).size, k).toBe(MAPS.length);
  });

  it("tờ mẫu của nhóm: sáu cột trên nền thật", () => {
    expect(img["canh-cay-nho-chuong-5-10-truoc-sau"]!.w).toBe(6 * 72 * 6);
    expect(img["canh-da-bui-chuong-5-10-truoc-sau"]!.w).toBe(6 * 44 * 10);
  });
});

describe("bộ bốn cây", () => {
  it("mỗi bản đồ một cây khác nhau; Hàn Vân là TÙNG (đỉnh nhọn: hàng trên cùng hẹp, rộng dần xuống), ba bản đồ kia tán tròn", () => {
    expect(new Set(MAPS_DAU.map((m) => sha(img[`cay-moi-${m.id}`]!))).size).toBe(MAPS_DAU.length);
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
    expect(img["canh-cay-nho-truoc-sau"]!.w).toBe(4 * 72 * 6);
    expect(img["canh-da-bui-truoc-sau"]!.w).toBe(4 * 44 * 10);
    // đá / bụi bốn bản đồ đôi một khác nhau
    for (const k of ["da", "bui"])
      expect(new Set(MAPS_DAU.map((m) => sha(img[`${k}-moi-${m.id}`]!))).size, k).toBe(
        MAPS_DAU.length,
      );
  }, 180_000);
});
