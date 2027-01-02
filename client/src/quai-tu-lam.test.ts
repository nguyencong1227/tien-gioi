// Bản TỰ LÀM của Hôi Lang (Q-02) và Hắc Hổ (Q-03) (#1823, QUYET_DINH_M3 mục 78 / 79): `drawMonsterFrameTuLam` ở `client/scripts/gen-assets.mjs` vẽ lại cho đẹp hơn
// nhưng PHẢI giữ cỡ khung, đường chân và hai nhịp đi của bản đang dùng (để thay được mà không sửa logic), và CHƯA được vào `atlas.png` khi người dùng chưa tick.
// Test chạy đúng lệnh xem thử (`--xem-thu-tu-lam`) rồi giải mã các khung 1x nó ghi ra.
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
const ASSETS = fileURLToPath(new URL("../public/assets/", import.meta.url));

function render(): Record<string, Img> {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "tg-tu-lam-"));
  try {
    execFileSync(process.execPath, [SCRIPT, "--xem-thu-tu-lam", dir], { stdio: "pipe" });
    const out: Record<string, Img> = {};
    for (const f of fs.readdirSync(dir))
      out[f.replace(/\.png$/, "")] = decode(fs.readFileSync(path.join(dir, f)));
    return out;
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
}

/** Điểm ảnh THÂN: đục hoàn toàn (bóng đổ là đen bán trong suốt nên không tính). */
const solid = (p: Img, x: number, y: number) => p.data[(y * p.w + x) * 4 + 3] === 255;
const hexAt = (p: Img, x: number, y: number) => {
  const i = (y * p.w + x) * 4;
  return (p.data[i]! << 16) | (p.data[i + 1]! << 8) | p.data[i + 2]!;
};
function bodyRows(p: Img): [number, number] {
  let top = p.h;
  let bottom = -1;
  for (let y = 0; y < p.h; y++)
    for (let x = 0; x < p.w; x++)
      if (solid(p, x, y)) {
        top = Math.min(top, y);
        bottom = Math.max(bottom, y);
      }
  return [top, bottom];
}
function count(p: Img, hex: number): number {
  let n = 0;
  for (let y = 0; y < p.h; y++)
    for (let x = 0; x < p.w; x++) if (solid(p, x, y) && hexAt(p, x, y) === hex) n++;
  return n;
}
function tones(p: Img): number {
  const s = new Set<number>();
  for (let y = 0; y < p.h; y++)
    for (let x = 0; x < p.w; x++) if (solid(p, x, y)) s.add(hexAt(p, x, y));
  return s.size;
}

let img: Record<string, Img>;
beforeAll(() => {
  img = render();
}, 180_000);

/** id trong game, cỡ khung, màu viền, màu mắt, màu dấu hiệu (bụng sáng của sói / vằn vàng kim của hổ) và số điểm tối thiểu của dấu hiệu; `tonesMin` > 0 thì so số tông tuyệt đối thay vì "hơn bản cũ 2 tông". */
const CASES = [
  { id: "tho", size: 32, out: 0x3a3038, eye: 0xd93848, mark: 0xebb3b8, markMin: 13, tonesMin: 0 },
  { id: "lang", size: 40, out: 0x20232a, eye: 0xffc93c, mark: 0xd3d8df, markMin: 20, tonesMin: 0 },
  { id: "ho", size: 48, out: 0x08070a, eye: 0xffd23c, mark: 0xdca23a, markMin: 30, tonesMin: 0 },
  // Sương Hồ: bản cũ có quầng sáng / sương bán trong PHA lên thân nên đếm ra 15 "tông" giả; bản mới so theo số tông tuyệt đối
  {
    id: "suong_ho",
    size: 40,
    out: 0x24323c,
    eye: 0x4fe0c0,
    mark: 0xf2fafc,
    markMin: 97,
    tonesMin: 9,
  },
  // Thạch Quy: dấu hiệu là rêu phủ trên mai
  {
    id: "thach_quy",
    size: 48,
    out: 0x1e2620,
    eye: 0xe8d36a,
    mark: 0x8fc257,
    markMin: 40,
    tonesMin: 0,
  },
  // Hàn Lang: khung 48 x 44 (KHÔNG vuông: `h`); dấu hiệu là gai băng dọc sống lưng
  {
    id: "han_lang",
    size: 48,
    h: 44,
    out: 0x212c34,
    eye: 0x7fe8ff,
    mark: 0xe6f6ff,
    markMin: 50,
    tonesMin: 10,
  },
  // Sáu sói Lang Hoang (Q-13..18): CÙNG khung 48 x 44 và dáng Hàn Lang tự làm, khác nhau ở bảng màu / bờm / dấu trán; bản cũ có quầng mắt bán trong pha lên đầu (tông giả) nên so số tông tuyệt đối
  // Dã Lang: dấu hiệu là chỏm lông ngắn màu rơm
  {
    id: "da_lang",
    size: 48,
    h: 44,
    out: 0x211c14,
    eye: 0xffc94c,
    mark: 0xc8b48a,
    markMin: 24,
    tonesMin: 10,
  },
  // Hắc Phong Lang: dấu hiệu là sống sáng của các lưỡi gió
  {
    id: "hac_phong_lang",
    size: 48,
    h: 44,
    out: 0x121519,
    eye: 0xa8f0ff,
    mark: 0xf2f7fb,
    markMin: 34,
    tonesMin: 13,
  },
  // Huyết Nguyệt Lang: dấu hiệu là gai bờm đỏ
  {
    id: "huyet_nguyet_lang",
    size: 48,
    h: 44,
    out: 0x0d0608,
    eye: 0xff4a4a,
    mark: 0x8a2a2a,
    markMin: 35,
    tonesMin: 13,
  },
  // Xích Diễm Lang: dấu hiệu là lớp lửa cam của bờm
  {
    id: "xich_diem_lang",
    size: 48,
    h: 44,
    out: 0x2a0f0a,
    eye: 0xffe066,
    mark: 0xff9a3c,
    markMin: 42,
    tonesMin: 12,
  },
  // Thương Nguyệt Lang: dấu hiệu là gai bờm bạc màu
  {
    id: "thuong_nguyet_lang",
    size: 48,
    h: 44,
    out: 0x182925,
    eye: 0xe8f4a0,
    mark: 0xb8d8cc,
    markMin: 50,
    tonesMin: 12,
  },
  // Ngân Nguyệt Lang: dấu hiệu là gai bờm + chóp đuôi trắng tinh
  {
    id: "ngan_nguyet_lang",
    size: 48,
    h: 44,
    out: 0x2e2b36,
    eye: 0x6a3fd8,
    mark: 0xffffff,
    markMin: 55,
    tonesMin: 11,
  },
  // Phong Nha: dấu hiệu là mỏ + vuốt vàng kim; bản cũ có quầng mắt bán trong pha lên đầu (tông giả) nên so số tông tuyệt đối
  {
    id: "phong_nha",
    size: 44,
    out: 0x1d2029,
    eye: 0xffe066,
    mark: 0xe8c25a,
    markMin: 22,
    tonesMin: 8,
  },
  // Cốt Tượng: khung 56 x 52; dấu hiệu là ngà; bản cũ có tuyết bán trong pha lên xương (19 "tông" giả) nên so số tông tuyệt đối
  {
    id: "cot_tuong",
    size: 56,
    h: 52,
    out: 0x2a2118,
    eye: 0xff5a3a,
    mark: 0xfff4d8,
    markMin: 16,
    tonesMin: 12,
  },
  // Độc Tước: dấu hiệu là túi độc tím ở cổ họng (phập phồng: nhịp 0 nhỏ hơn nhịp 1)
  {
    id: "doc_tuoc",
    size: 36,
    out: 0x16241a,
    eye: 0xff4d5a,
    mark: 0x9a5fc8,
    markMin: 12,
    tonesMin: 11,
  },
  // Xích Mãng (TRÙM, T-01): dấu hiệu là vảy + sừng vàng kim
  { id: "mang", size: 64, out: 0x2a0a0c, eye: 0xffe066, mark: 0xe8c25a, markMin: 90, tonesMin: 0 },
  // Thiên Hàn Vương (TRÙM, T-03): khung 88 x 80; dấu hiệu là băng tinh thể (gai lưng, tia bờm, mão); bản cũ có quầng + sương bán trong pha lên thân (tông giả) nên so số tông tuyệt đối
  {
    id: "thien_han_vuong",
    size: 88,
    h: 80,
    out: 0x0e1c2c,
    eye: 0xeaffff,
    mark: 0xcfeeff,
    markMin: 350,
    tonesMin: 14,
  },
  // Linh Hư Yêu Vương (TRÙM bí cảnh, T-04): dấu hiệu là sừng + vuốt + chóp đuôi ngà
  {
    id: "yeu_vuong",
    size: 72,
    out: 0x1a0c28,
    eye: 0xffd24c,
    mark: 0xe8d9f5,
    markMin: 100,
    tonesMin: 0,
  },
  // Hắc Giao (TRÙM, T-02): khung 80 x 72; dấu hiệu là vảy + vây ánh lam
  {
    id: "hac_giao",
    size: 80,
    h: 72,
    out: 0x0a1018,
    eye: 0xcff4ff,
    mark: 0x3e7a9a,
    markMin: 180,
    tonesMin: 0,
  },
  // Độc Thiềm: dấu hiệu là mụn độc xanh trên lưng
  {
    id: "doc_thiem",
    size: 40,
    out: 0x1c1430,
    eye: 0xffd24c,
    mark: 0x8fe35a,
    markMin: 32,
    tonesMin: 0,
  },
] as const;

describe.each(CASES)("quái tự làm: $id", (c) => {
  const { id, size, out, eye, mark, markMin, tonesMin } = c;
  /** Chiều cao khung (đa số quái khung vuông; sói 48 x 44 khai `h`). */
  const hgt = "h" in c ? c.h : size;
  const cu = (s: number) => img[`${id}-cu-${s}`]!;
  const moi = (s: number) => img[`${id}-moi-${s}`]!;

  it("cùng cỡ khung với bản đang dùng (thay được mà không sửa logic / thanh máu / vùng bấm)", () => {
    for (const s of [0, 1]) {
      expect([cu(s).w, cu(s).h]).toEqual([size, hgt]);
      expect([moi(s).w, moi(s).h]).toEqual([size, hgt]);
    }
  });

  it("đường chân trùng bản cũ (lệch tối đa 1 px, do viền): quái không lơ lửng hay chìm xuống đất", () => {
    for (const s of [0, 1])
      expect(Math.abs(bodyRows(moi(s))[1] - bodyRows(cu(s))[1])).toBeLessThanOrEqual(1);
  });

  it("thân không chạm mép khung (không bị cắt cụt), còn chừa ít nhất 1 px mỗi phía", () => {
    for (const s of [0, 1]) {
      const p = moi(s);
      for (let i = 0; i < hgt; i++)
        expect(solid(p, 0, i) || solid(p, size - 1, i), `cột mép, hàng ${i}`).toBe(false);
      for (let i = 0; i < size; i++)
        expect(solid(p, i, 0) || solid(p, i, hgt - 1), `hàng mép, cột ${i}`).toBe(false);
    }
  });

  it("có viền tối bao quanh: mọi điểm thân kề điểm trống / bóng đều là màu viền", () => {
    const p = moi(0);
    let edge = 0;
    for (let y = 1; y < hgt - 1; y++)
      for (let x = 1; x < size - 1; x++) {
        if (!solid(p, x, y)) continue;
        const open =
          !solid(p, x - 1, y) || !solid(p, x + 1, y) || !solid(p, x, y - 1) || !solid(p, x, y + 1);
        if (!open) continue;
        edge++;
        expect(hexAt(p, x, y), `(${x}, ${y})`).toBe(out);
      }
    expect(edge).toBeGreaterThan(60);
  });

  it("dấu hiệu nhận biết: mắt sáng, mảng màu đặc trưng, nhiều tông màu hơn bản cũ (có khối sáng tối)", () => {
    for (const s of [0, 1]) {
      expect(count(moi(s), eye)).toBeGreaterThanOrEqual(2);
      expect(count(moi(s), mark)).toBeGreaterThanOrEqual(markMin);
      expect(tones(moi(s))).toBeGreaterThanOrEqual(tonesMin > 0 ? tonesMin : tones(cu(s)) + 2);
    }
  });

  it("hai nhịp đi KHÁC nhau (chân đổi chỗ) nhưng cùng một con (số điểm thân lệch dưới 12 %)", () => {
    expect(sha(moi(0))).not.toBe(sha(moi(1)));
    const n = (p: Img) => {
      let k = 0;
      for (let i = 3; i < p.data.length; i += 4) if (p.data[i] === 255) k++;
      return k;
    };
    expect(Math.abs(n(moi(0)) - n(moi(1))) / n(moi(0))).toBeLessThan(0.12);
  });

  it("ĐÃ thay hình thật (người dùng duyệt, QUYET_DINH_M3 mục 81): khung `mon-<id>-0/1` trong atlas.png là bản TỰ LÀM, không còn bản cũ", () => {
    const atlas = JSON.parse(fs.readFileSync(path.join(ASSETS, "atlas.json"), "utf-8")) as {
      frames: Record<string, { frame: { x: number; y: number; w: number; h: number } }>;
    };
    const sheet = decode(fs.readFileSync(path.join(ASSETS, "atlas.png")));
    for (const s of [0, 1]) {
      const f = atlas.frames[`mon-${id}-${s}`]!.frame;
      const data = new Uint8Array(f.w * f.h * 4);
      for (let y = 0; y < f.h; y++) {
        const src = ((f.y + y) * sheet.w + f.x) * 4;
        data.set(sheet.data.subarray(src, src + f.w * 4), y * f.w * 4);
      }
      const inAtlas = sha({ w: f.w, h: f.h, data });
      expect(inAtlas).toBe(sha(moi(s)));
      expect(inAtlas).not.toBe(sha(cu(s)));
    }
  });
});

describe("nét riêng B góp ý ở #1842", () => {
  it("Linh Thố: cục đuôi bông trắng nhô ra sau mông (>= 16 điểm trắng tinh ở x <= 10, cả hai nhịp)", () => {
    for (const s of [0, 1]) {
      const p = img[`tho-moi-${s}`]!;
      let k = 0;
      for (let y = 0; y < p.h; y++)
        for (let x = 0; x <= 10; x++) if (solid(p, x, y) && hexAt(p, x, y) === 0xffffff) k++;
      expect(k, `nhịp ${s}`).toBeGreaterThanOrEqual(16);
    }
  });

  it("Sương Hồ: quầng sương bán trong quanh hai đuôi (>= 40 điểm sáng bán trong ở góc trên trái, nhiều hơn hẳn bản cũ)", () => {
    const mist = (p: Img) => {
      let k = 0;
      for (let y = 0; y < 20; y++)
        for (let x = 0; x < 20; x++) {
          const i = (y * p.w + x) * 4;
          if (p.data[i + 3]! > 0 && p.data[i + 3]! < 255 && p.data[i]! > 180) k++;
        }
      return k;
    };
    for (const s of [0, 1]) {
      const n = mist(img[`suong_ho-moi-${s}`]!);
      expect(n, `nhịp ${s}`).toBeGreaterThanOrEqual(40);
      expect(n).toBeGreaterThan(mist(img[`suong_ho-cu-${s}`]!) * 2);
    }
  });
});

describe("sáu sói Lang Hoang (Q-13..18): cùng dáng, mỗi loài một nét riêng", () => {
  const WOLVES = [
    "han_lang",
    "da_lang",
    "hac_phong_lang",
    "huyet_nguyet_lang",
    "xich_diem_lang",
    "thuong_nguyet_lang",
    "ngan_nguyet_lang",
  ] as const;
  /** Số điểm thân đúng màu `hex` thoả `where`, và cột nhỏ nhất của chúng. */
  const pick = (p: Img, hex: number, where: (x: number, y: number) => boolean = () => true) => {
    let n = 0;
    let minX = p.w;
    for (let y = 0; y < p.h; y++)
      for (let x = 0; x < p.w; x++)
        if (solid(p, x, y) && hexAt(p, x, y) === hex && where(x, y)) {
          n++;
          if (x < minX) minX = x;
        }
    return { n, minX };
  };
  const body = (p: Img) => {
    let k = 0;
    for (let i = 3; i < p.data.length; i += 4) if (p.data[i] === 255) k++;
    return k;
  };

  it("bảy loài sói (kể cả Hàn Lang) đôi một KHÁC hình ở cả hai nhịp", () => {
    for (const s of [0, 1]) {
      const seen = new Set(WOLVES.map((id) => sha(img[`${id}-moi-${s}`]!)));
      expect(seen.size, `nhịp ${s}`).toBe(WOLVES.length);
    }
  });

  it("Hắc Phong Lang: lưỡi gió RẠP VỀ SAU (chóp vươn tới x <= 12, xa hơn hẳn gai dựng của Hàn Lang), mỗi lưỡi có sống sáng", () => {
    for (const s of [0, 1]) {
      const wind = pick(img[`hac_phong_lang-moi-${s}`]!, 0xf2f7fb, (_x, y) => y < 21);
      expect(wind.n, `nhịp ${s}`).toBeGreaterThanOrEqual(34);
      expect(wind.minX, `nhịp ${s}`).toBeLessThanOrEqual(12);
      const spike = pick(img[`han_lang-moi-${s}`]!, 0xe6f6ff, (x, y) => y < 21 && x > 10);
      expect(spike.minX).toBeGreaterThan(wind.minX + 2);
    }
  });

  it("Xích Diễm Lang: bờm lửa HAI lớp (cam ngoài, vàng trong) và lay theo nhịp (lõi vàng đổi chỗ giữa hai nhịp)", () => {
    const core = (s: number) => {
      const p = img[`xich_diem_lang-moi-${s}`]!;
      const at: string[] = [];
      for (let y = 0; y < 21; y++)
        for (let x = 0; x < p.w; x++)
          if (solid(p, x, y) && hexAt(p, x, y) === 0xffd36b) at.push(`${x},${y}`);
      return at;
    };
    for (const s of [0, 1]) {
      expect(core(s).length, `lõi, nhịp ${s}`).toBeGreaterThanOrEqual(20);
      expect(pick(img[`xich_diem_lang-moi-${s}`]!, 0xff9a3c).n).toBeGreaterThanOrEqual(42);
    }
    expect(core(0).join(" ")).not.toBe(core(1).join(" "));
  });

  it("dấu trán: trăng khuyết đỏ của Huyết Nguyệt Lang, trăng khuyết tím của Ngân Nguyệt Lang, sẹo của Thương Nguyệt Lang (đều ở vùng đầu x >= 30); Dã Lang không có dấu", () => {
    for (const s of [0, 1]) {
      const head = (x: number) => x >= 30;
      // mắt cùng màu đỏ chiếm 3 điểm: phải có thêm trăng khuyết
      expect(pick(img[`huyet_nguyet_lang-moi-${s}`]!, 0xff4a4a, head).n).toBeGreaterThanOrEqual(7);
      expect(pick(img[`ngan_nguyet_lang-moi-${s}`]!, 0x7a5ad0, head).n).toBeGreaterThanOrEqual(4);
      expect(pick(img[`thuong_nguyet_lang-moi-${s}`]!, 0x1c322c, head).n).toBeGreaterThanOrEqual(4);
      for (const hex of [0xff4a4a, 0x7a5ad0, 0x1c322c])
        expect(pick(img[`da_lang-moi-${s}`]!, hex).n).toBe(0);
    }
  });

  it("B góp ý ở #1850: mắt Ngân Nguyệt Lang và sẹo Thương Nguyệt Lang phải TÁCH khỏi màu đầu (lệch độ sáng >= 60 / 255), không chìm", () => {
    const lum = (h: number) => 0.299 * (h >> 16) + 0.587 * ((h >> 8) & 255) + 0.114 * (h & 255);
    // màu đầu của hai loài trong bản tự làm = màu thân phổ biến nhất ở vùng đầu (x >= 31, y <= 22), trừ viền
    const headTone = (id: string, skip: number[]) => {
      const p = img[`${id}-moi-0`]!;
      const n = new Map<number, number>();
      for (let y = 0; y <= 22; y++)
        for (let x = 31; x < p.w; x++)
          if (solid(p, x, y) && !skip.includes(hexAt(p, x, y)))
            n.set(hexAt(p, x, y), (n.get(hexAt(p, x, y)) ?? 0) + 1);
      return [...n.entries()].sort((a, b) => b[1] - a[1])[0]![0];
    };
    const ngan = headTone("ngan_nguyet_lang", [0x2e2b36]);
    expect(Math.abs(lum(0x6a3fd8) - lum(ngan))).toBeGreaterThanOrEqual(60);
    const thuong = headTone("thuong_nguyet_lang", [0x182925]);
    expect(Math.abs(lum(0x1c322c) - lum(thuong))).toBeGreaterThanOrEqual(60);
  });

  it("Thương Nguyệt Lang là sói GIÀ LỚN: thân nhiều điểm hơn Ngân Nguyệt Lang (cùng dạng bờm gai) ít nhất 20 điểm; Dã Lang (chỏm lông thấp) nhỏ nhất đàn", () => {
    for (const s of [0, 1]) {
      const n = (id: string) => body(img[`${id}-moi-${s}`]!);
      expect(n("thuong_nguyet_lang")).toBeGreaterThanOrEqual(n("ngan_nguyet_lang") + 20);
      for (const id of WOLVES)
        if (id !== "da_lang") expect(n(id), id).toBeGreaterThan(n("da_lang"));
    }
  });
});

describe("trùm Xích Mãng (T-01)", () => {
  it("lưỡi chẻ hồng thò ra trước mõm, KHÔNG bị viền thành khối đen (lưỡi bán trong, vẽ sau viền, không điểm nào đục)", () => {
    for (const s of [0, 1]) {
      const p = img[`mang-moi-${s}`]!;
      let tongue = 0;
      // dải ngang của đầu (y 8-22): phía dưới là các tầng cuộn, rộng hơn mõm
      for (let y = 8; y <= 22; y++)
        for (let x = 50; x < p.w; x++) {
          const i = (y * p.w + x) * 4;
          const pink = p.data[i]! > 200 && p.data[i + 1]! < 120;
          if (pink && p.data[i + 3]! > 0 && p.data[i + 3]! < 255) tongue++;
          // bên phải viền mõm (x >= 50) không có điểm đục nào (lưỡi mà đục thì `outlineBody` / ca "viền" sẽ coi là thân)
          expect(p.data[i + 3], `(${x}, ${y})`).not.toBe(255);
        }
      expect(tongue, `nhịp ${s}`).toBeGreaterThanOrEqual(12);
    }
  });

  it("ba tầng cuộn sáng dần lên cao: mỗi tầng có màu thân riêng, tầng dưới rộng nhất", () => {
    const p = img["mang-moi-0"]!;
    const row = (y: number, hex: number) => {
      let n = 0;
      for (let x = 0; x < p.w; x++) if (solid(p, x, y) && hexAt(p, x, y) === hex) n++;
      return n;
    };
    expect(row(47, 0x8f1d21)).toBeGreaterThanOrEqual(20);
    expect(row(38, 0xb3262a)).toBeGreaterThanOrEqual(16);
    expect(row(28, 0xc93236)).toBeGreaterThanOrEqual(10);
    const width = (y: number) => {
      let n = 0;
      for (let x = 0; x < p.w; x++) if (solid(p, x, y)) n++;
      return n;
    };
    expect(width(47)).toBeGreaterThan(width(38));
    expect(width(38)).toBeGreaterThan(width(28));
  });
});

describe("trùm Hắc Giao (T-02)", () => {
  it("hai sợi râu lam thò ra trước mõm, KHÔNG bị viền thành vệt đen (râu bán trong, vẽ sau viền, không điểm nào đục)", () => {
    for (const s of [0, 1]) {
      const p = img[`hac_giao-moi-${s}`]!;
      let up = 0;
      let down = 0;
      for (let y = 8; y <= 32; y++)
        for (let x = 70; x < p.w; x++) {
          const i = (y * p.w + x) * 4;
          const cyan = p.data[i + 2]! > 180 && p.data[i]! < 160;
          if (cyan && p.data[i + 3]! > 0 && p.data[i + 3]! < 255) {
            // mõm ở y ~19-20 (nhún 1 px ở nhịp 1): một sợi vểnh lên, một sợi rủ xuống
            if (y < 20 + s) up++;
            else down++;
          }
          expect(p.data[i + 3], `(${x}, ${y})`).not.toBe(255);
        }
      expect(up, `râu trên, nhịp ${s}`).toBeGreaterThanOrEqual(8);
      expect(down, `râu dưới, nhịp ${s}`).toBeGreaterThanOrEqual(8);
    }
  });

  it("ba tầng cuộn sáng dần lên cao: mỗi tầng có màu thân riêng, tầng dưới rộng nhất", () => {
    const p = img["hac_giao-moi-0"]!;
    const row = (y: number, hex: number) => {
      let n = 0;
      for (let x = 0; x < p.w; x++) if (solid(p, x, y) && hexAt(p, x, y) === hex) n++;
      return n;
    };
    expect(row(56, 0x16222f)).toBeGreaterThanOrEqual(24);
    expect(row(44, 0x1d3550)).toBeGreaterThanOrEqual(18);
    expect(row(31, 0x24465f)).toBeGreaterThanOrEqual(10);
    const width = (y: number) => {
      let n = 0;
      for (let x = 0; x < p.w; x++) if (solid(p, x, y)) n++;
      return n;
    };
    expect(width(56)).toBeGreaterThan(width(44));
    expect(width(44)).toBeGreaterThan(width(31));
  });

  it("hai sừng ngà chẻ nhánh trên đỉnh đầu + nanh trắng dưới hàm (cả hai nhịp)", () => {
    for (const s of [0, 1]) {
      const p = img[`hac_giao-moi-${s}`]!;
      let horn = 0;
      let fang = 0;
      for (let y = 0; y < p.h; y++)
        for (let x = 0; x < p.w; x++) {
          if (!solid(p, x, y)) continue;
          if (y <= 13 && hexAt(p, x, y) === 0xd9e3ea) horn++;
          if (y >= 20 && y <= 30 && x >= 58 && hexAt(p, x, y) === 0xffffff) fang++;
        }
      expect(horn, `sừng, nhịp ${s}`).toBeGreaterThanOrEqual(30);
      expect(fang, `nanh, nhịp ${s}`).toBeGreaterThanOrEqual(3);
    }
  });
});

describe("trùm Thiên Hàn Vương (T-03)", () => {
  /** Số đoạn đặc rời nhau trên một hàng, trong khoảng cột [x0, x1]. */
  const runs = (p: Img, y: number, x0 = 0, x1 = p.w - 1) => {
    let n = 0;
    let prev = false;
    for (let x = x0; x <= x1; x++) {
      const c = solid(p, x, y);
      if (c && !prev) n++;
      prev = c;
    }
    return n;
  };

  it("thân là MỘT khối liền (không có mảnh băng rời bị viền thành cục đen lơ lửng)", () => {
    for (const s of [0, 1]) {
      const p = img[`thien_han_vuong-moi-${s}`]!;
      const seen = new Uint8Array(p.w * p.h);
      let comps = 0;
      for (let y = 0; y < p.h; y++)
        for (let x = 0; x < p.w; x++) {
          if (!solid(p, x, y) || seen[y * p.w + x]) continue;
          comps++;
          const st = [x, y];
          seen[y * p.w + x] = 1;
          while (st.length) {
            const cy = st.pop()!;
            const cx = st.pop()!;
            for (const [dx, dy] of [
              [1, 0],
              [-1, 0],
              [0, 1],
              [0, -1],
            ] as const) {
              const nx = cx + dx;
              const ny = cy + dy;
              if (nx < 0 || ny < 0 || nx >= p.w || ny >= p.h) continue;
              if (!solid(p, nx, ny) || seen[ny * p.w + nx]) continue;
              seen[ny * p.w + nx] = 1;
              st.push(nx, ny);
            }
          }
        }
      expect(comps, `nhịp ${s}`).toBe(1);
    }
  });

  it("mão băng ba mũi trên đỉnh đầu (có hàng cắt ngang đủ ba mũi rời nhau), mũi giữa cao nhất và trắng tinh", () => {
    for (const s of [0, 1]) {
      const p = img[`thien_han_vuong-moi-${s}`]!;
      let best = 0;
      for (let y = 6; y <= 16; y++) best = Math.max(best, runs(p, y, 50, 80));
      expect(best, `nhịp ${s}`).toBeGreaterThanOrEqual(3);
      // hàng cao nhất của thân chỉ có mũi giữa (x 60-68)
      const top = bodyRows(p)[0];
      for (let x = 0; x < p.w; x++)
        if (solid(p, x, top)) expect(x, `đỉnh, nhịp ${s}`).toBeGreaterThanOrEqual(60);
      let white = 0;
      for (let y = 0; y <= 20; y++)
        for (let x = 58; x <= 70; x++) if (solid(p, x, y) && hexAt(p, x, y) === 0xffffff) white++;
      expect(white, `mũi giữa, nhịp ${s}`).toBeGreaterThanOrEqual(40);
    }
  });

  it("đứng trên chân: sát đất có hai cụm chân trước / sau rời nhau (hở bụng), mỗi hàng thấy cả chân gần lẫn chân xa sẫm hơn", () => {
    for (const s of [0, 1]) {
      const p = img[`thien_han_vuong-moi-${s}`]!;
      for (const y of [60, 62]) {
        expect(runs(p, y, 10, 70), `nhịp ${s}, hàng ${y}`).toBeGreaterThanOrEqual(2);
        let near = 0;
        let far = 0;
        for (let x = 10; x <= 70; x++) {
          if (!solid(p, x, y)) continue;
          if (hexAt(p, x, y) === 0x2d5f8c) near++;
          if (hexAt(p, x, y) === 0x24507a) far++;
        }
        expect(near, `chân gần, nhịp ${s}, hàng ${y}`).toBeGreaterThanOrEqual(8);
        expect(far, `chân xa, nhịp ${s}, hàng ${y}`).toBeGreaterThanOrEqual(5);
      }
    }
  });

  it("sương lạnh bán trong dưới chân (>= 60 điểm sáng bán trong ở y 62-75), không điểm sương nào đục", () => {
    for (const s of [0, 1]) {
      const p = img[`thien_han_vuong-moi-${s}`]!;
      let frost = 0;
      for (let y = 62; y <= 75; y++)
        for (let x = 0; x < p.w; x++) {
          const i = (y * p.w + x) * 4;
          if (p.data[i + 3]! > 0 && p.data[i + 3]! < 255 && p.data[i]! > 120) frost++;
        }
      expect(frost, `nhịp ${s}`).toBeGreaterThanOrEqual(60);
    }
  });
});

describe("trùm Linh Hư Yêu Vương (T-04)", () => {
  const runs = (p: Img, y: number, x0: number, x1: number) => {
    let n = 0;
    let prev = false;
    for (let x = x0; x <= x1; x++) {
      const c = solid(p, x, y);
      if (c && !prev) n++;
      prev = c;
    }
    return n;
  };
  const count2 = (p: Img, hex: number, where: (x: number, y: number) => boolean) => {
    let n = 0;
    for (let y = 0; y < p.h; y++)
      for (let x = 0; x < p.w; x++)
        if (solid(p, x, y) && hexAt(p, x, y) === hex && where(x, y)) n++;
    return n;
  };

  it("hai sừng ngà dài tách rời nhau trên đỉnh đầu (mọi hàng y 6-12 cắt đúng hai sừng), hai nanh trắng dưới hàm", () => {
    for (const s of [0, 1]) {
      const p = img[`yeu_vuong-moi-${s}`]!;
      for (let y = 6 + s; y <= 12 + s; y += 2)
        expect(runs(p, y, 30, 66), `nhịp ${s}, hàng ${y}`).toBe(2);
      expect(count2(p, 0xe8d9f5, (x, y) => y <= 20 && x >= 30)).toBeGreaterThanOrEqual(55);
      expect(count2(p, 0xffffff, (x, y) => y >= 30 && y <= 40 && x >= 46)).toBeGreaterThanOrEqual(
        16,
      );
    }
  });

  it("đứng trên chân: sát đất có ít nhất hai cụm chân rời nhau (hở bụng), thấy cả chân gần lẫn chân xa sẫm hơn", () => {
    for (const s of [0, 1]) {
      const p = img[`yeu_vuong-moi-${s}`]!;
      for (const y of [54, 56])
        expect(runs(p, y, 8, 64), `nhịp ${s}, hàng ${y}`).toBeGreaterThanOrEqual(2);
      expect(
        count2(p, 0x5b2a8c, (_x, y) => y === 55),
        `chân gần, nhịp ${s}`,
      ).toBeGreaterThanOrEqual(8);
      expect(
        count2(p, 0x3d1b5c, (_x, y) => y === 55),
        `chân xa, nhịp ${s}`,
      ).toBeGreaterThanOrEqual(6);
    }
  });

  it("thân là MỘT khối liền; đốm ma khí quanh chân bán trong (>= 60 điểm tím bán trong ở y 50-71), không đốm nào đục", () => {
    for (const s of [0, 1]) {
      const p = img[`yeu_vuong-moi-${s}`]!;
      const seen = new Uint8Array(p.w * p.h);
      let comps = 0;
      for (let y = 0; y < p.h; y++)
        for (let x = 0; x < p.w; x++) {
          if (!solid(p, x, y) || seen[y * p.w + x]) continue;
          comps++;
          const st = [x, y];
          seen[y * p.w + x] = 1;
          while (st.length) {
            const cy = st.pop()!;
            const cx = st.pop()!;
            for (const [dx, dy] of [
              [1, 0],
              [-1, 0],
              [0, 1],
              [0, -1],
            ] as const) {
              const nx = cx + dx;
              const ny = cy + dy;
              if (nx < 0 || ny < 0 || nx >= p.w || ny >= p.h) continue;
              if (!solid(p, nx, ny) || seen[ny * p.w + nx]) continue;
              seen[ny * p.w + nx] = 1;
              st.push(nx, ny);
            }
          }
        }
      expect(comps, `nhịp ${s}`).toBe(1);
      let wisp = 0;
      for (let y = 50; y < p.h; y++)
        for (let x = 0; x < p.w; x++) {
          const i = (y * p.w + x) * 4;
          if (p.data[i + 3]! > 0 && p.data[i + 3]! < 255 && p.data[i + 2]! > 150) wisp++;
        }
      expect(wisp, `ma khí, nhịp ${s}`).toBeGreaterThanOrEqual(60);
    }
  });
});

describe("lệnh xem thử", () => {
  it("tất định: chạy lại ra đúng từng byte điểm ảnh (không Math.random / ngày giờ)", () => {
    const again = render();
    expect(Object.keys(again).sort()).toEqual(Object.keys(img).sort());
    for (const k of Object.keys(img)) expect(sha(again[k]!), k).toBe(sha(img[k]!));
  }, 180_000);

  it("ghi đủ tờ so sánh trước / sau phóng 8 lần cho hai mã ở trang duyệt", () => {
    expect(img["Q-01-tho-truoc-sau"]!.w).toBe((32 + 2) * 4 * 8 + 16);
    expect(img["Q-02-lang-truoc-sau"]!.w).toBe((40 + 2) * 4 * 8 + 16);
    expect(img["Q-03-ho-truoc-sau"]!.w).toBe((48 + 2) * 4 * 8 + 16);
  });

  it("tờ CỠ THẬT (#1842): 28 NPC (kể cả bảng cáo thị) + mọi quái tự làm trên ô cỏ / ô đá, khối x1 rồi khối x2; hàng dưới mỗi nền là bản TỰ LÀM đúng từng điểm thân", () => {
    const p = img["co-that-npc-quai"]!;
    const CELL = 56;
    const ids = [
      "tho",
      "lang",
      "ho",
      "suong_ho",
      "thach_quy",
      "doc_thiem",
      "han_lang",
      "phong_nha",
      "cot_tuong",
      "doc_tuoc",
      "da_lang",
      "hac_phong_lang",
      "huyet_nguyet_lang",
      "xich_diem_lang",
      "thuong_nguyet_lang",
      "ngan_nguyet_lang",
    ];
    const cols = 28 + ids.length;
    expect([p.w, p.h]).toEqual([cols * CELL * 2, CELL * 4 + CELL * 8]);
    ids.forEach((id, k) => {
      for (const [ten, row] of [
        ["cu", 0],
        ["moi", 1],
      ] as const) {
        const f = img[`${id}-${ten}-0`]!;
        for (const band of [0, 1]) {
          const ox = (28 + k) * CELL + Math.floor((CELL - f.w) / 2);
          const oy = band * CELL * 2 + row * CELL + (CELL - f.h);
          let n = 0;
          for (let y = 0; y < f.h; y++)
            for (let x = 0; x < f.w; x++) {
              if (!solid(f, x, y)) continue;
              n++;
              expect(hexAt(p, ox + x, oy + y), `${id} ${ten} nền ${band} (${x}, ${y})`).toBe(
                hexAt(f, x, y),
              );
              // khối x2: cùng điểm, phóng đôi
              expect(hexAt(p, (ox + x) * 2 + 1, CELL * 4 + (oy + y) * 2 + 1)).toBe(hexAt(f, x, y));
            }
          expect(n).toBeGreaterThan(200);
        }
      }
    });
    // nền không trong suốt (có ô cỏ / ô đá phía sau)
    expect(p.data[3]).toBe(255);
    expect(hexAt(p, 0, 0)).not.toBe(hexAt(p, 0, CELL * 2 + 0));
  });
});

// Đầu ra cho TRANG DUYỆT (#1831): `docs/art/tu-lam/<mã>/T.png` + `manifest.json` do `--tu-lam` sinh; tệp trong repo phải khớp bản sinh (sửa hình mà quên sinh lại thì đỏ).
describe("phương án tự làm cho trang duyệt (docs/art/tu-lam)", () => {
  const REPO_DIR = fileURLToPath(new URL("../../docs/art/tu-lam/", import.meta.url));
  interface Option {
    chu: string;
    anh: string;
    co_goc: [number, number];
    so_khung: number;
    ngay: string;
  }
  interface Manifest {
    phien_ban: number;
    ma: Record<string, { doi_tuong?: string; nhom?: string; phuong_an: Option[] }>;
  }
  let dir: string;
  let made: Manifest;
  beforeAll(() => {
    dir = fs.mkdtempSync(path.join(os.tmpdir(), "tg-tu-lam-out-"));
    // manifest có sẵn một mã KHÁC (vd bản mẫu của B): lệnh phải giữ nguyên nó
    fs.writeFileSync(
      path.join(dir, "manifest.json"),
      JSON.stringify({
        phien_ban: 1,
        ma: { "X-99": { doi_tuong: "mẫu", nhom: "Q", phuong_an: [] } },
      }),
    );
    execFileSync(process.execPath, [SCRIPT, "--tu-lam", dir], { stdio: "pipe" });
    made = JSON.parse(fs.readFileSync(path.join(dir, "manifest.json"), "utf-8")) as Manifest;
    return () => fs.rmSync(dir, { recursive: true, force: true });
  }, 180_000);

  it.each([
    ["Q-01", "tho", 32],
    ["Q-02", "lang", 40],
    ["Q-03", "ho", 48],
    ["Q-04", "suong_ho", 40],
    ["Q-05", "thach_quy", 48],
    ["Q-06", "doc_thiem", 40],
    ["Q-07", "han_lang", 48],
    ["Q-08", "phong_nha", 44],
    ["Q-09", "cot_tuong", 56],
    ["Q-10", "doc_tuoc", 36],
    ["Q-13", "da_lang", 48],
    ["Q-14", "hac_phong_lang", 48],
    ["Q-15", "huyet_nguyet_lang", 48],
    ["Q-16", "xich_diem_lang", 48],
    ["Q-17", "thuong_nguyet_lang", 48],
    ["Q-18", "ngan_nguyet_lang", 48],
    ["T-01", "mang", 64],
    ["T-02", "hac_giao", 80],
    ["T-03", "thien_han_vuong", 88],
    ["T-04", "yeu_vuong", 72],
  ] as const)(
    "%s: dải ngang 2 khung cỡ thật, đúng hai nhịp của bản tự làm, nền trong suốt",
    (ma, id, size) => {
      const hgt = img[`${id}-moi-0`]!.h;
      const strip = decode(fs.readFileSync(path.join(dir, ma, "T.png")));
      expect([strip.w, strip.h]).toEqual([size * 2, hgt]);
      for (const step of [0, 1]) {
        const frame = img[`${id}-moi-${step}`]!;
        const cut = new Uint8Array(size * hgt * 4);
        for (let y = 0; y < hgt; y++) {
          const src = (y * strip.w + step * size) * 4;
          cut.set(strip.data.subarray(src, src + size * 4), y * size * 4);
        }
        expect(sha({ w: size, h: hgt, data: cut }), `khung ${step}`).toBe(sha(frame));
      }
      // góc trên trái trong suốt (không có nền tô)
      expect(strip.data[3]).toBe(0);
      const o = made.ma[ma]!.phuong_an;
      expect(o).toHaveLength(1);
      expect(o[0]).toMatchObject({
        chu: "T",
        anh: `${ma}/T.png`,
        co_goc: [size, hgt],
        so_khung: 2,
      });
      expect(o[0]!.ngay).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    },
  );

  it("giữ nguyên mã khác đã có trong manifest; khoá sắp theo mã", () => {
    expect(made.ma["X-99"]).toEqual({ doi_tuong: "mẫu", nhom: "Q", phuong_an: [] });
    expect(Object.keys(made.ma)).toEqual([
      "BUI-01",
      "BUI-02",
      "BUI-03",
      "BUI-04",
      "BUI-05",
      "BUI-06",
      "BUI-07",
      "BUI-08",
      "BUI-09",
      "BUI-10",
      "CAY-01",
      "CAY-02",
      "CAY-03",
      "CAY-04",
      "CAY-05",
      "CAY-06",
      "CAY-07",
      "CAY-08",
      "CAY-09",
      "CAY-10",
      "DA-01",
      "DA-02",
      "DA-03",
      "DA-04",
      "DA-05",
      "DA-06",
      "DA-07",
      "DA-08",
      "DA-09",
      "DA-10",
      "DH-01",
      "DH-02",
      "DH-03",
      "DH-04",
      "DH-05",
      "DH-06",
      "DH-07",
      "DH-08",
      "DH-09",
      "DH-10",
      "DH-11",
      "DH-12",
      "DH-13",
      "DH-14",
      "DH-15",
      "HAT-01",
      "KK-01",
      "NPC-01",
      "NPC-01-DT",
      "NPC-02",
      "NPC-02-DT",
      "NPC-03",
      "NPC-03-DT",
      "NPC-04",
      "NPC-05",
      "NPC-05-DT",
      "NPC-06",
      "NPC-06-DT",
      "NPC-07",
      "NPC-07-DT",
      "NPC-08",
      "NPC-08-DT",
      "NPC-09",
      "NPC-09-DT",
      "NPC-10",
      "NPC-10-DT",
      "NPC-11",
      "NPC-11-DT",
      "NPC-12",
      "NPC-12-DT",
      "NPC-13",
      "NPC-13-DT",
      "NPC-14",
      "NPC-14-DT",
      "NPC-15",
      "NPC-15-DT",
      "NPC-16",
      "NPC-16-DT",
      "NPC-17",
      "NPC-17-DT",
      "NPC-18",
      "NPC-18-DT",
      "NPC-19",
      "NPC-19-DT",
      "NPC-20",
      "NPC-20-DT",
      "NPC-21",
      "NPC-21-DT",
      "NPC-22",
      "NPC-22-DT",
      "NPC-23",
      "NPC-23-DT",
      "NPC-24",
      "NPC-24-DT",
      "NPC-25",
      "NPC-25-DT",
      "NPC-26",
      "NPC-26-DT",
      "NPC-27",
      "NPC-27-DT",
      "NPC-28",
      "NPC-28-DT",
      "NPC-29",
      "NPC-29-DT",
      "NPC-30",
      "NPC-30-DT",
      "NPC-31",
      "NPC-31-DT",
      "NPC-32",
      "NPC-32-DT",
      "NPC-33",
      "NPC-33-DT",
      "NPC-34",
      "NPC-34-DT",
      "NPC-35",
      "NPC-35-DT",
      "NPC-36",
      "NPC-36-DT",
      "NPC-37",
      "NPC-37-DT",
      "NPC-38",
      "NPC-38-DT",
      "NPC-39",
      "NPC-39-DT",
      "NPC-40",
      "NPC-40-DT",
      "NPC-41",
      "NPC-41-DT",
      "NPC-42",
      "NPC-42-DT",
      "NPC-43",
      "NPC-43-DT",
      "NPC-44",
      "NPC-44-DT",
      "NPC-45",
      "NPC-45-DT",
      "NPC-46",
      "NPC-46-DT",
      "NPC-47",
      "NPC-47-DT",
      "NPC-48",
      "NPC-48-DT",
      "NPC-49",
      "NPC-49-DT",
      "NPC-50",
      "NPC-50-DT",
      "NPC-51",
      "NPC-51-DT",
      "NPC-52",
      "NPC-52-DT",
      "NPC-53",
      "NPC-53-DT",
      "NPC-54",
      "NPC-54-DT",
      "NPC-55",
      "NPC-55-DT",
      "NPC-56",
      "NPC-56-DT",
      "NPC-57",
      "NPC-57-DT",
      "NPC-58",
      "NPC-58-DT",
      "NPC-59",
      "NPC-59-DT",
      "NPC-60",
      "NPC-60-DT",
      "NPC-61",
      "NPC-61-DT",
      "NPC-62",
      "NPC-62-DT",
      "NPC-63",
      "NPC-63-DT",
      "NPC-64",
      "NPC-64-DT",
      "NPC-65",
      "NPC-65-DT",
      "NPC-66",
      "NPC-66-DT",
      "NPC-67",
      "NPC-67-DT",
      "NPC-68",
      "NPC-68-DT",
      "NPC-69",
      "NPC-69-DT",
      "NPC-70",
      "NPC-70-DT",
      "NPC-71",
      "NPC-71-DT",
      "NPC-72",
      "NPC-72-DT",
      "NPC-73",
      "NPC-73-DT",
      "NPC-74",
      "NPC-74-DT",
      "NPC-75",
      "NPC-75-DT",
      "NPC-76",
      "NPC-76-DT",
      "NPC-77",
      "NPC-77-DT",
      "NPC-78",
      "NPC-78-DT",
      "NPC-79",
      "NPC-79-DT",
      "NT-01",
      "NT-01-DT",
      "NT-02",
      "NT-02-DT",
      "NV-01",
      "NV-02",
      "Q-01",
      "Q-02",
      "Q-03",
      "Q-04",
      "Q-05",
      "Q-06",
      "Q-07",
      "Q-08",
      "Q-09",
      "Q-10",
      "Q-11",
      "Q-12",
      "Q-13",
      "Q-14",
      "Q-15",
      "Q-16",
      "Q-17",
      "Q-18",
      "Q-29",
      "Q-30",
      "Q-31",
      "Q-32",
      "Q-33",
      "Q-34",
      "Q-35",
      "Q-36",
      "Q-49",
      "Q-50",
      "Q-51",
      "Q-52",
      "Q-53",
      "Q-54",
      "Q-55",
      "Q-56",
      "Q-57",
      "Q-58",
      "Q-59",
      "Q-60",
      "Q-61",
      "Q-62",
      "Q-63",
      "Q-64",
      "Q-65",
      "Q-66",
      "Q-67",
      "Q-68",
      "Q-69",
      "Q-70",
      "Q-71",
      "Q-72",
      "Q-73",
      "Q-74",
      "Q-75",
      "Q-76",
      "Q-77",
      "Q-78",
      "Q-79",
      "Q-80",
      "Q-81",
      "T-01",
      "T-02",
      "T-03",
      "T-04",
      "T-17",
      "T-18",
      "T-19",
      "T-20",
      "T-21",
      "T-22",
      "T-23",
      "T-24",
      "T-25",
      "T-26",
      "T-27",
      "T-28",
      "T-29",
      "VP-001",
      "VP-002",
      "VP-003",
      "VP-004",
      "VP-005",
      "VP-006",
      "VP-007",
      "VP-008",
      "VP-009",
      "VP-010",
      "VP-011",
      "VP-012",
      "VP-013",
      "VP-014",
      "VP-015",
      "VP-016",
      "VP-017",
      "VP-018",
      "VP-019",
      "VP-020",
      "VP-021",
      "VP-022",
      "VP-023",
      "VP-024",
      "VP-025",
      "VP-026",
      "VP-027",
      "VP-028",
      "VP-029",
      "VP-030",
      "VP-031",
      "VP-032",
      "VP-033",
      "VP-034",
      "VP-035",
      "VP-036",
      "VP-037",
      "VP-038",
      "VP-039",
      "VP-040",
      "VP-041",
      "VP-042",
      "VP-043",
      "VP-044",
      "VP-045",
      "VP-046",
      "VP-047",
      "VP-048",
      "VP-049",
      "VP-050",
      "VP-051",
      "VP-052",
      "VP-053",
      "VP-054",
      "VP-055",
      "VP-056",
      "VP-057",
      "VP-058",
      "VP-059",
      "VP-060",
      "VP-061",
      "VP-062",
      "VP-063",
      "VP-064",
      "VP-065",
      "VP-066",
      "VP-067",
      "VP-068",
      "VP-069",
      "VP-070",
      "VP-071",
      "VP-072",
      "VP-073",
      "VP-074",
      "VP-075",
      "VP-076",
      "VP-077",
      "VP-078",
      "VP-079",
      "VP-080",
      "VP-081",
      "VP-082",
      "VP-083",
      "VP-084",
      "VP-085",
      "VP-086",
      "VP-087",
      "VP-088",
      "VP-089",
      "VP-090",
      "VP-091",
      "VP-092",
      "VP-093",
      "VP-094",
      "VP-095",
      "VP-096",
      "VP-097",
      "VP-098",
      "VP-099",
      "VP-100",
      "VP-101",
      "VP-102",
      "VP-103",
      "VP-104",
      "VP-105",
      "VP-106",
      "VP-107",
      "VP-108",
      "VP-109",
      "VP-110",
      "VP-111",
      "VP-112",
      "VP-113",
      "VP-114",
      "VP-115",
      "VP-116",
      "VP-117",
      "VP-118",
      "VP-119",
      "VP-120",
      "VP-121",
      "VP-122",
      "VP-123",
      "VP-124",
      "VP-125",
      "VP-126",
      "VP-127",
      "VP-128",
      "VP-129",
      "VP-130",
      "VP-131",
      "VP-132",
      "VP-133",
      "VP-134",
      "VP-135",
      "VP-136",
      "VP-137",
      "VP-138",
      "VP-139",
      "VP-140",
      "VP-141",
      "VP-142",
      "VP-143",
      "VP-144",
      "VP-145",
      "VP-146",
      "VP-147",
      "VP-148",
      "VP-149",
      "VP-150",
      "VP-151",
      "VP-152",
      "VP-153",
      "VP-154",
      "VP-155",
      "VP-156",
      "VP-157",
      "VP-158",
      "VP-159",
      "VP-160",
      "VP-161",
      "VP-162",
      "VP-163",
      "VP-164",
      "VP-165",
      "VP-166",
      "VP-167",
      "VP-168",
      "VP-169",
      "VP-170",
      "VP-171",
      "VP-172",
      "VP-173",
      "VP-174",
      "VP-175",
      "VP-176",
      "VP-177",
      "VP-178",
      "VP-179",
      "VP-180",
      "VP-181",
      "VP-182",
      "VP-183",
      "VP-184",
      "VP-185",
      "VP-186",
      "VP-187",
      "VP-188",
      "VP-189",
      "VP-190",
      "VP-191",
      "VP-192",
      "VP-193",
      "VP-194",
      "VP-195",
      "VP-196",
      "VP-197",
      "VP-198",
      "VP-199",
      "VP-200",
      "VP-201",
      "VP-202",
      "VP-203",
      "VP-204",
      "VP-205",
      "VP-206",
      "VP-207",
      "VP-208",
      "VP-209",
      "VP-210",
      "VP-211",
      "VP-212",
      "VP-213",
      "VP-214",
      "VP-215",
      "VP-216",
      "VP-217",
      "VP-218",
      "VP-219",
      "VP-220",
      "VP-221",
      "VP-222",
      "VP-223",
      "VP-224",
      "VP-225",
      "VP-226",
      "VP-227",
      "VP-228",
      "VP-229",
      "VP-230",
      "VP-231",
      "VP-232",
      "VP-233",
      "VP-234",
      "VP-235",
      "VP-236",
      "VP-237",
      "VP-238",
      "VP-239",
      "VP-240",
      "VP-241",
      "VP-242",
      "VP-243",
      "VP-244",
      "VP-245",
      "VP-246",
      "VP-247",
      "VP-248",
      "VP-249",
      "VP-250",
      "VP-251",
      "VP-252",
      "VP-253",
      "VP-254",
      "VP-255",
      "VP-256",
      "VP-257",
      "VP-258",
      "VP-259",
      "VP-260",
      // Đợt 7 (#2039): 4 kinh quyển lấp ô hệ mỏng (VP-261..264) thêm vào manifest khi chạy `--tu-lam`
      "VP-261",
      "VP-262",
      "VP-263",
      "VP-264",
      // Đợt 8 (#2039): 4 kinh quyển lấp ô hệ mỏng kim r6 / mộc r5-6 / lôi r6 (VP-265..268) thêm vào manifest khi chạy `--tu-lam`
      "VP-265",
      "VP-266",
      "VP-267",
      "VP-268",
      // Đợt 9 (#2039): 2 kinh quyển lấp ô vô sắc r5-r6 (VP-269/270) thêm vào manifest khi chạy `--tu-lam`
      "VP-269",
      "VP-270",
      // Đợt 10 (#2039): 3 kinh quyển vô sắc GỐC r7-r9 (VP-271/272/273) thêm vào manifest khi chạy `--tu-lam`
      "VP-271",
      "VP-272",
      "VP-273",
      "VP-274",
      "VP-275",
      "VP-276",
      "VP-277",
      "VP-278",
      "VP-279",
      "VP-280",
      "VP-281",
      "VP-282",
      "VP-283",
      "VP-284",
      "VP-285",
      "VP-286",
      "VP-287",
      "VP-288",
      "VP-289",
      "VP-290",
      "VP-291",
      "VP-292",
      "VP-293",
      "VP-294",
      "VP-295",
      "VP-296",
      "VP-297",
      "VP-298",
      "VP-299",
      "VP-300",
      "VP-301",
      "VP-302",
      "VP-303",
      "VP-304",
      "VP-305",
      "VP-306",
      "VP-307",
      "VP-308",
      "VP-309",
      "VP-310",
      "VP-311",
      "VP-312",
      "VP-313",
      "X-99",
    ]);
  });

  it("tệp TRONG REPO khớp bản sinh từng byte (sửa hình thì chạy lại `node client/scripts/gen-assets.mjs --tu-lam`)", () => {
    const repo = JSON.parse(
      fs.readFileSync(path.join(REPO_DIR, "manifest.json"), "utf-8"),
    ) as Manifest;
    for (const ma of [
      "Q-01",
      "Q-02",
      "Q-03",
      "Q-04",
      "Q-05",
      "Q-06",
      "Q-07",
      "Q-08",
      "Q-09",
      "Q-10",
      "Q-13",
      "Q-14",
      "Q-15",
      "Q-16",
      "Q-17",
      "Q-18",
      "T-01",
      "T-02",
      "T-03",
      "T-04",
    ]) {
      // phương án U (nhiều khung, mục 97) do `quai-khung/gen-quai.mjs` sinh, có ca canh riêng ở `quai-khung.test.ts`
      const t = { ...repo.ma[ma]!, phuong_an: repo.ma[ma]!.phuong_an.filter((p) => p.chu === "T") };
      expect(t, ma).toEqual(made.ma[ma]);
      expect(
        fs
          .readFileSync(path.join(REPO_DIR, ma, "T.png"))
          .equals(fs.readFileSync(path.join(dir, ma, "T.png"))),
        `${ma}/T.png`,
      ).toBe(true);
    }
    // mọi phương án tự làm trong repo dùng chữ T-Z và trỏ tới tệp có thật trong thư mục
    for (const [ma, v] of Object.entries(repo.ma))
      for (const o of v.phuong_an) {
        expect(o.chu, ma).toMatch(/^[T-Z]$/);
        expect(o.anh.includes(".."), o.anh).toBe(false);
        expect(fs.existsSync(path.join(REPO_DIR, o.anh)), o.anh).toBe(true);
      }
  });
});
