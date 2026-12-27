// Ca canh MẪU ĐỊA HÌNH tự làm (#1827, 2D-3b): ô cỏ + 47 ô đường đất của Lạc Hà, SINH từ mặt nạ 8 hàng xóm ở `client/scripts/gen-assets.mjs` (`drawTerrainTileTuLam`), xem bằng `--xem-thu-tu-lam`.
// Bộ ô phải thay được ĐÚNG từng ô của khối Wang blob đang dùng mà không đổi dữ liệu bản đồ / logic ghép góc: mỗi mặt nạ chuẩn một ô, cạnh nào không có đất thì mép ô phía đó là cỏ,
// và hai ô đất kề nhau khớp mép (không rách khe). Hình thật (ảnh tileset của gói bản đồ) CHƯA đổi.
import { execFileSync } from "node:child_process";
import crypto from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import zlib from "node:zlib";
import { beforeAll, describe, expect, it } from "vitest";
import { canonicalMask, neighborMask, resolveAutotile } from "@tien-gioi/shared/src/autotile";

type BangMau = Record<string, number | string>;
const VUNG_URL = new URL("../scripts/art/dia-hinh-vung.mjs", import.meta.url).href;
const { BANG_VUNG, MA_DIA_HINH } = (await import(/* @vite-ignore */ VUNG_URL)) as {
  BANG_VUNG: Record<string, Record<"grass" | "dat" | "cat" | "dalat" | "nuoc", BangMau>>;
  MA_DIA_HINH: [ma: string, id: string, ten: string][];
};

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
const hexAt = (p: Img, x: number, y: number) => {
  const i = (y * p.w + x) * 4;
  return (p.data[i]! << 16) | (p.data[i + 1]! << 8) | p.data[i + 2]!;
};
/** Bảng màu Lạc Hà (KHỚP `DIA_HINH_TU_LAM.lac_ha`). */
const GRASS = [0x9cb77e, 0x86a068, 0xb2ca92];
const DIRT = [0xbfa078, 0xa88a66, 0xd2b990];
/** Bốn loại địa hình ghép góc (KHỚP `LOAI_DIA_HINH` + bảng màu): tên tệp, bảng màu, màu vân sẫm / sáng đặc trưng trong ô giữa. */
const KINDS = [
  { kind: "dat", colors: DIRT, a: 0xa88a66, b: 0xd2b990 },
  { kind: "cat", colors: [0xdccfa6, 0xc7b88c, 0xebe0bd], a: 0xc7b88c, b: 0xebe0bd },
  { kind: "dalat", colors: [0xb9a98a, 0x9d8c70, 0xd9ccb0, 0xe9dfc7], a: 0x9d8c70, b: 0xd9ccb0 },
  { kind: "nuoc", colors: [0x8bbccd, 0x6fa3b8, 0xd9edf2], a: 0x6fa3b8, b: 0xd9edf2 },
] as const;
const TERRAIN: number[] = KINDS.flatMap((k) => [...k.colors]);
/** Điểm ảnh thuộc vùng địa hình (bất kỳ loại nào), không phải cỏ. */
const isDirt = (p: Img, x: number, y: number) => TERRAIN.includes(hexAt(p, x, y));

function render(): Record<string, Img> {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "tg-dia-hinh-"));
  try {
    execFileSync(process.execPath, [SCRIPT, "--xem-thu-tu-lam", dir], { stdio: "pipe" });
    const out: Record<string, Img> = {};
    for (const f of fs.readdirSync(dir))
      if (/^(dh-|canh-dia-hinh)/.test(f))
        out[f.replace(/\.png$/, "")] = decode(fs.readFileSync(path.join(dir, f)));
    return out;
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
}

/** 47 mặt nạ chuẩn của Wang blob. */
const CANON = [...new Set(Array.from({ length: 256 }, (_, m) => canonicalMask(m)))].sort(
  (a, b) => a - b,
);
const bit = (m: number, i: number) => ((m >> i) & 1) === 1;
// thứ tự bit của `shared/src/autotile.ts`: 0 TL, 1 T, 2 TR, 3 L, 4 R, 5 BL, 6 B, 7 BR
const T = 1;
const L = 3;
const R = 4;
const B = 6;

let img: Record<string, Img>;
beforeAll(() => {
  img = render();
}, 180_000);
let KIND = "dat";
const tile = (m: number) => img[`dh-${KIND}-lac_ha-${m}`]!;

describe.each(KINDS)("bộ ô $kind sinh từ mặt nạ", ({ kind, colors, a, b }) => {
  beforeAll(() => {
    KIND = kind;
  });
  it("đủ ĐÚNG 47 ô, mỗi mặt nạ chuẩn một ô 16 x 16 đục hoàn toàn, khác nhau từng đôi; mỗi ô ứng với một ô riêng trong khối Wang blob đang dùng", () => {
    expect(CANON).toHaveLength(47);
    const names = Object.keys(img).filter((k) => k.startsWith(`dh-${kind}-lac_ha-`));
    expect(names.map((n) => Number(n.split("-").pop())).sort((a, b) => a - b)).toEqual(CANON);
    for (const m of CANON) {
      const p = tile(m);
      expect([p.w, p.h]).toEqual([16, 16]);
      for (let i = 3; i < p.data.length; i += 4) expect(p.data[i]).toBe(255);
      for (let y = 0; y < 16; y++)
        for (let x = 0; x < 16; x++)
          expect([...GRASS, ...colors], `mặt nạ ${m} (${x}, ${y})`).toContain(hexAt(p, x, y));
    }
    expect(new Set(CANON.map((m) => sha(tile(m)))).size).toBe(47);
    expect(
      new Set(CANON.map((m) => `${resolveAutotile(m).col},${resolveAutotile(m).row}`)).size,
    ).toBe(47);
  });

  it("cạnh KHÔNG có đất hàng xóm thì cả mép ô phía đó là cỏ (đất không tràn sang ô cỏ bên cạnh); cạnh CÓ đất thì mép phía đó phần lớn là đất", () => {
    const edge = (p: Img, side: number) => {
      let n = 0;
      for (let i = 0; i < 16; i++) {
        const [x, y] = side === T ? [i, 0] : side === B ? [i, 15] : side === L ? [0, i] : [15, i];
        if (isDirt(p, x, y)) n++;
      }
      return n;
    };
    for (const m of CANON)
      for (const side of [T, L, R, B]) {
        const n = edge(tile(m), side);
        if (bit(m, side)) expect(n, `mặt nạ ${m}, cạnh ${side}`).toBeGreaterThanOrEqual(8);
        else expect(n, `mặt nạ ${m}, cạnh ${side}`).toBe(0);
      }
  });

  it("ô giữa (đủ 8 hàng xóm) toàn đất, có vân sẫm + sỏi sáng; ô lẻ (không hàng xóm) là một đốm đất tròn giữa ô, bốn góc là cỏ", () => {
    const full = tile(255);
    let dark = 0;
    let light = 0;
    for (let y = 0; y < 16; y++)
      for (let x = 0; x < 16; x++) {
        expect(isDirt(full, x, y)).toBe(true);
        if (hexAt(full, x, y) === a) dark++;
        if (hexAt(full, x, y) === b) light++;
      }
    expect(dark).toBeGreaterThanOrEqual(8);
    expect(light).toBeGreaterThanOrEqual(4);
    const lone = tile(0);
    let n = 0;
    for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) if (isDirt(lone, x, y)) n++;
    expect(n).toBeGreaterThanOrEqual(30);
    expect(n).toBeLessThanOrEqual(110);
    expect(isDirt(lone, 8, 8)).toBe(true);
    for (const [x, y] of [
      [3, 3],
      [12, 3],
      [3, 12],
      [12, 12],
    ] as const)
      expect(isDirt(lone, x, y), `góc (${x}, ${y})`).toBe(false);
  });

  it.skipIf(kind !== "dat")(
    "mặt nạ CHƯA chuẩn (ô chéo là đất nhưng thiếu cạnh kề) ra đúng ô của mặt nạ chuẩn: bản đồ đưa mặt nạ thô nào vào cũng không sinh ô lạ",
    () => {
      for (const m of [1, 7, 165, 162]) {
        const c = canonicalMask(m);
        expect(c, `mặt nạ ${m} phải là mặt nạ chưa chuẩn`).not.toBe(m);
        expect(sha(img[`dh-tho-lac_ha-${m}`]!), `${m} -> ${c}`).toBe(sha(tile(c)));
      }
    },
  );

  it("góc lõm: đủ bốn cạnh nhưng thiếu một ô chéo thì cỏ lấn vào đúng góc đó (và chỉ góc đó)", () => {
    // bit 0 = TL: mặt nạ 255 trừ TL
    const p = tile(255 & ~1);
    expect(isDirt(p, 0, 0)).toBe(false);
    expect(isDirt(p, 1, 1)).toBe(false);
    expect(isDirt(p, 15, 0)).toBe(true);
    expect(isDirt(p, 0, 15)).toBe(true);
    expect(isDirt(p, 15, 15)).toBe(true);
    expect(isDirt(p, 8, 8)).toBe(true);
  });
});

describe("bốn loại địa hình", () => {
  it("mỗi loại một bảng màu riêng: ô giữa của bốn loại khác nhau và không dùng màu của loại khác; nước có viền bọt SÁNG sát bờ, ba loại kia viền SẪM", () => {
    expect(new Set(KINDS.map((k) => sha(img[`dh-${k.kind}-lac_ha-255`]!))).size).toBe(4);
    for (const k of KINDS) {
      const p = img[`dh-${k.kind}-lac_ha-255`]!;
      for (let y = 0; y < 16; y++)
        for (let x = 0; x < 16; x++)
          expect(k.colors as readonly number[], `${k.kind} (${x}, ${y})`).toContain(hexAt(p, x, y));
      // ô thiếu cạnh trên (đủ ba cạnh còn lại): hàng địa hình đầu tiên tính từ trên xuống ở cột giữa là viền
      const top = img[`dh-${k.kind}-lac_ha-${8 + 16 + 64 + 32 + 128}`]!;
      let y0 = 0;
      while (!(k.colors as readonly number[]).includes(hexAt(top, 8, y0))) y0++;
      expect(y0).toBeGreaterThanOrEqual(2);
      expect(hexAt(top, 8, y0), k.kind).toBe(k.kind === "nuoc" ? k.b : k.a);
    }
  });

  it("đá lát là GẠCH xếp so le có mạch vữa: trong ô giữa có đúng 4 hàng mạch ngang kín (y = 3, 7, 11, 15) và mạch dọc lệch nhau giữa hai hàng gạch", () => {
    const p = img["dh-dalat-lac_ha-255"]!;
    for (const y of [3, 7, 11, 15])
      for (let x = 0; x < 16; x++) expect(hexAt(p, x, y)).toBe(0x9d8c70);
    const joints = (y: number) => {
      const xs: number[] = [];
      for (let x = 0; x < 16; x++) if (hexAt(p, x, y) === 0x9d8c70) xs.push(x);
      return xs.join(",");
    };
    expect(joints(1)).not.toBe(joints(5));
    expect(joints(1)).toBe(joints(9));
  });
});

describe("trang duyệt: DH-01 (địa hình Lạc Hà)", () => {
  const REPO_DIR = fileURLToPath(new URL("../../docs/art/tu-lam/", import.meta.url));
  interface Entry {
    doi_tuong?: string;
    hien_tai?: { anh: string };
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
    dir = fs.mkdtempSync(path.join(os.tmpdir(), "tg-dh-duyet-"));
    execFileSync(process.execPath, [SCRIPT, "--tu-lam", dir], { stdio: "pipe" });
    made = (
      JSON.parse(fs.readFileSync(path.join(dir, "manifest.json"), "utf-8")) as {
        ma: Record<string, Entry>;
      }
    ).ma;
    return () => fs.rmSync(dir, { recursive: true, force: true });
  }, 180_000);

  it("hien-tai.png và T.png là hai nửa của CÙNG cảnh thử 224 x 144 và nay TRÙNG nhau (gói đã dùng bản tự làm); tờ vá đủ 189 ô; khai đủ đối tượng, chú thích <= 200 ký tự", () => {
    const e = made["DH-01"]!;
    expect(e.doi_tuong).toMatch(/Lạc Hà/);
    expect(e.hien_tai?.anh).toBe("DH-01/hien-tai.png");
    expect(e.phuong_an).toHaveLength(1);
    expect(e.phuong_an[0]).toMatchObject({
      chu: "T",
      anh: "DH-01/T.png",
      co_goc: [224, 144],
      so_khung: 1,
    });
    expect(e.phuong_an[0]!.chu_thich.length).toBeLessThanOrEqual(200);
    const sheet = img["canh-dia-hinh-mau-truoc-sau"]!;
    for (const [f, x0] of [
      ["hien-tai.png", 0],
      ["T.png", 224 + 4],
    ] as const) {
      const p = decode(fs.readFileSync(path.join(dir, "DH-01", f)));
      expect([p.w, p.h], f).toEqual([224, 144]);
      // tờ so sánh là hai ảnh này phóng 4 lần: so từng điểm
      for (let y = 0; y < 144; y += 5)
        for (let x = 0; x < 224; x += 3)
          expect(hexAt(sheet, (x0 + x) * 4 + 1, y * 4 + 1), `${f} (${x}, ${y})`).toBe(
            hexAt(p, x, y),
          );
    }
    // ĐÃ thay hình thật (người dùng duyệt DH-01, QUYET_DINH_M3 mục 81): cảnh thử GHÉP TỪ Ô CỦA GÓI bản đồ Lạc Hà (`hien-tai.png`: cắt ô theo đúng mặt nạ từ
    // `packs/map-lac_ha/tileset_world.png`) trùng từng điểm với cảnh thử vẽ thẳng bằng bản tự làm (`T.png`): mọi ô cỏ / đất / cát / đá lát / nước trong gói đã là bản tự làm
    expect(sha(decode(fs.readFileSync(path.join(dir, "DH-01", "T.png"))))).toBe(
      sha(decode(fs.readFileSync(path.join(dir, "DH-01", "hien-tai.png")))),
    );
    // tờ vá `o-lac_ha.png` (script dựng tileset dán lên tờ gốc): 22 x 28 ô, đúng 189 ô có hình (cỏ + 4 loại x 47 ô ghép góc), ô nào có hình thì đặc hẳn
    const va = decode(fs.readFileSync(path.join(dir, "DH-01", "o-lac_ha.png")));
    expect([va.w, va.h]).toEqual([22 * 16, 28 * 16]);
    let tiles = 0;
    for (let r = 0; r < 28; r++)
      for (let c = 0; c < 22; c++) {
        let solid = 0;
        for (let y = 0; y < 16; y++)
          for (let x = 0; x < 16; x++)
            if (va.data[((r * 16 + y) * va.w + c * 16 + x) * 4 + 3] === 255) solid++;
        expect(solid === 0 || solid === 256, `ô (${c}, ${r}): ${solid}`).toBe(true);
        if (solid) tiles++;
      }
    expect(tiles).toBe(189);
  });

  it("tệp TRONG REPO khớp bản sinh từng byte (sửa hình thì chạy lại `node client/scripts/gen-assets.mjs --tu-lam`)", () => {
    const repo = (
      JSON.parse(fs.readFileSync(path.join(REPO_DIR, "manifest.json"), "utf-8")) as {
        ma: Record<string, Entry>;
      }
    ).ma;
    // phương án U (nền tự nhiên, mục 100) là ảnh chụp trong game, không do `--tu-lam` sinh: chỉ so phần T
    const repoT = repo["DH-01"]!;
    expect({ ...repoT, phuong_an: repoT.phuong_an.filter((p) => p.chu === "T") }).toEqual(
      made["DH-01"],
    );
    for (const f of ["T.png", "hien-tai.png"])
      expect(
        fs
          .readFileSync(path.join(REPO_DIR, "DH-01", f))
          .equals(fs.readFileSync(path.join(dir, "DH-01", f))),
        f,
      ).toBe(true);
  });
});

describe("DH-02..15: địa hình tự làm của 14 bản đồ còn lại (QUYET_DINH_M3 mục 95)", () => {
  const REPO_DIR = fileURLToPath(new URL("../../docs/art/tu-lam/", import.meta.url));
  const PY = fileURLToPath(new URL("../scripts/art/dung-tileset-world.py", import.meta.url));
  const KHOI = { dat: [0, 7], cat: [0, 0], dalat: [11, 7], nuoc: [0, 21] } as const;
  type Loai = keyof typeof KHOI;
  let dir = "";
  const to = new Map<string, Img>();
  beforeAll(() => {
    dir = fs.mkdtempSync(path.join(os.tmpdir(), "tg-dh-vung-"));
    execFileSync(process.execPath, [SCRIPT, "--tu-lam", dir], { stdio: "pipe" });
    for (const [ma, id] of MA_DIA_HINH)
      to.set(id, decode(fs.readFileSync(path.join(dir, ma, `o-${id}.png`))));
    return () => fs.rmSync(dir, { recursive: true, force: true });
  }, 180_000);
  const oTai = (id: string, kind: Loai, mask: number, x: number, y: number) => {
    const r = resolveAutotile(mask);
    const [bc, br] = KHOI[kind];
    return hexAt(to.get(id)!, (bc + r.col) * 16 + x, (br + r.row) * 16 + y);
  };

  it("mã cố định: DH-02..15, mỗi bản đồ một mã, đủ bảng màu; tệp trong repo khớp bản sinh từng byte", () => {
    expect(MA_DIA_HINH.map((m) => m[0])).toEqual(
      Array.from({ length: 14 }, (_, i) => `DH-${String(i + 2).padStart(2, "0")}`),
    );
    expect(MA_DIA_HINH.map((m) => m[1]).sort()).toEqual(Object.keys(BANG_VUNG).sort());
    for (const [ma, id] of MA_DIA_HINH)
      for (const f of ["T.png", "hien-tai.png", `o-${id}.png`])
        expect(
          fs
            .readFileSync(path.join(REPO_DIR, ma, f))
            .equals(fs.readFileSync(path.join(dir, ma, f))),
          `${ma}/${f}`,
        ).toBe(true);
  });

  it("cả 15 bản đồ có phương án U (nền tự nhiên, mục 100) kèm ảnh chụp trong game, mỗi bản đồ một ảnh riêng", () => {
    const ma = (
      JSON.parse(fs.readFileSync(path.join(REPO_DIR, "manifest.json"), "utf-8")) as {
        ma: Record<string, { phuong_an: { chu: string; anh: string }[] }>;
      }
    ).ma;
    const bam = ["DH-01", ...MA_DIA_HINH.map((m) => m[0])].map((k) => {
      const u = ma[k]!.phuong_an.find((p) => p.chu === "U");
      expect(u?.anh, k).toBe(`${k}/U.webp`);
      return fs.readFileSync(path.join(REPO_DIR, u!.anh)).toString("base64");
    });
    expect(new Set(bam).size).toBe(15);
  });

  it("CHƯA vào game khi chưa được tick: tờ vá không khai trong `DIA_HINH_TU_LAM` của script dựng tileset", () => {
    const khai = /^DIA_HINH_TU_LAM = \{(.*)\}$/m.exec(fs.readFileSync(PY, "utf-8"))![1]!;
    expect([...khai.matchAll(/"(\w+)":/g)].map((m) => m[1])).toEqual(["lac_ha"]);
  });

  it.each(MA_DIA_HINH.map((m) => m[1]))(
    "%s: tờ vá đúng 189 ô đặc; cạnh thiếu là nền, ô giữa toàn địa hình, chỉ dùng màu trong bảng",
    (id) => {
      const va = to.get(id)!;
      expect([va.w, va.h]).toEqual([22 * 16, 28 * 16]);
      let tiles = 0;
      for (let r = 0; r < 28; r++)
        for (let c = 0; c < 22; c++) {
          let solid = 0;
          for (let i = 0; i < 256; i++)
            if (va.data[((r * 16 + (i >> 4)) * va.w + c * 16 + (i & 15)) * 4 + 3] === 255) solid++;
          expect([0, 256]).toContain(solid);
          if (solid) tiles++;
        }
      expect(tiles).toBe(189);
      const b = BANG_VUNG[id]!;
      const so = (o: object) => Object.values(o).filter((v) => typeof v === "number") as number[];
      const nen = so(b.grass);
      for (const kind of Object.keys(KHOI) as Loai[]) {
        const dat = so(b[kind]);
        for (const m of CANON)
          for (let i = 0; i < 16; i++) {
            for (const [side, x, y] of [
              [T, i, 0],
              [B, i, 15],
              [L, 0, i],
              [R, 15, i],
            ] as const)
              if (!bit(m, side)) expect(nen, `${kind} ${m}`).toContain(oTai(id, kind, m, x, y));
            for (let y = 0; y < 16; y++)
              expect([...nen, ...dat]).toContain(oTai(id, kind, m, i, y));
          }
        for (let i = 0; i < 256; i++)
          expect(dat, kind).toContain(oTai(id, kind, 255, i & 15, i >> 4));
      }
    },
  );

  it.each(MA_DIA_HINH.map((m) => m[1]))(
    "%s: hai ô kề khớp mép (>= 14 / 16 điểm) dù góc lồi bo rộng",
    (id) => {
      const b = BANG_VUNG[id]!;
      const nen = Object.values(b.grass).filter((v) => typeof v === "number") as number[];
      const W = 24;
      const H = 16;
      let seed = 20261224;
      const grid = Array.from({ length: W * H }, () => {
        seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
        return seed / 4294967296 < 0.6;
      });
      const at = (x: number, y: number) => x >= 0 && y >= 0 && x < W && y < H && grid[y * W + x]!;
      const mk = (x: number, y: number) => canonicalMask(neighborMask(at, x, y));
      const laNen = (x: number, y: number, px: number, py: number) =>
        nen.includes(oTai(id, "nuoc", mk(x, y), px, py));
      let cap = 0;
      for (let y = 0; y < H; y++)
        for (let x = 0; x < W; x++) {
          if (!at(x, y)) continue;
          for (const [dx, dy] of [
            [1, 0],
            [0, 1],
          ] as const) {
            if (!at(x + dx, y + dy)) continue;
            cap++;
            let same = 0;
            for (let i = 0; i < 16; i++)
              if (
                dx
                  ? laNen(x, y, 15, i) === laNen(x + 1, y, 0, i)
                  : laNen(x, y, i, 15) === laNen(x, y + 1, i, 0)
              )
                same++;
            expect(same, `(${x}, ${y}) -> (${x + dx}, ${y + dy})`).toBeGreaterThanOrEqual(14);
          }
        }
      expect(cap).toBeGreaterThan(200);
    },
  );

  it("góc lồi bo rộng: ô góc của hồ mất nhiều đất hơn hẳn ô góc của Lạc Hà", () => {
    const goc = 16 + 64 + 128; // có R, B, BR; thiếu T và L
    const dem = (f: (x: number, y: number) => boolean) => {
      let n = 0;
      for (let i = 0; i < 256; i++) if (f(i & 15, i >> 4)) n++;
      return n;
    };
    const lh = dem((x, y) => !isDirt(img[`dh-nuoc-lac_ha-${goc}`]!, x, y));
    const nen = Object.values(BANG_VUNG.han_van!.grass) as unknown[];
    expect(dem((x, y) => nen.includes(oTai("han_van", "nuoc", goc, x, y)))).toBeGreaterThan(
      lh + 12,
    );
    // đầu mút dải rộng MỘT ô (chỉ còn hàng xóm dưới): bo tối đa nửa ô, không vót thành mũi nhọn
    let rong = 0;
    for (let x = 0; x < 16; x++) if (!nen.includes(oTai("han_van", "nuoc", 64, x, 6))) rong++;
    expect(rong).toBeGreaterThanOrEqual(8);
  });
});

describe("ghép trên bản đồ", () => {
  /** Lưới đất ngẫu nhiên có hạt cố định (LCG), 24 x 16 ô, ~55 % đất. */
  const W = 24;
  const H = 16;
  const grid: boolean[] = [];
  let seed = 20261205;
  for (let i = 0; i < W * H; i++) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    grid.push(seed / 4294967296 < 0.55);
  }
  const at = (x: number, y: number) => x >= 0 && y >= 0 && x < W && y < H && grid[y * W + x]!;
  const maskAt = (x: number, y: number) => canonicalMask(neighborMask(at, x, y));

  it.each(KINDS)(
    "$kind: hai ô kề nhau KHỚP MÉP: dọc mọi đường biên chung, phân loại đất / cỏ của hai cột (hàng) sát biên trùng nhau ít nhất 14 / 16 điểm",
    ({ kind }) => {
      KIND = kind;
      let pairs = 0;
      let worst = 16;
      for (let y = 0; y < H; y++)
        for (let x = 0; x < W; x++) {
          if (!at(x, y)) continue;
          const a = tile(maskAt(x, y));
          if (at(x + 1, y)) {
            const b = tile(maskAt(x + 1, y));
            let same = 0;
            for (let i = 0; i < 16; i++) if (isDirt(a, 15, i) === isDirt(b, 0, i)) same++;
            worst = Math.min(worst, same);
            pairs++;
          }
          if (at(x, y + 1)) {
            const b = tile(maskAt(x, y + 1));
            let same = 0;
            for (let i = 0; i < 16; i++) if (isDirt(a, i, 15) === isDirt(b, i, 0)) same++;
            worst = Math.min(worst, same);
            pairs++;
          }
        }
      expect(pairs).toBeGreaterThan(150);
      expect(worst).toBeGreaterThanOrEqual(14);
    },
  );

  it("ô cỏ nền lặp liền mạch: bốn mép ô chỉ có màu nền (khóm cỏ nằm gọn trong ô), trong ô có khóm cỏ sẫm + đốm sáng", () => {
    const g = img["dh-co-lac_ha"]!;
    expect([g.w, g.h]).toEqual([16, 16]);
    for (let i = 0; i < 16; i++)
      for (const [x, y] of [
        [i, 0],
        [i, 15],
        [0, i],
        [15, i],
      ] as const)
        expect(hexAt(g, x, y)).toBe(GRASS[0]);
    let dark = 0;
    let light = 0;
    for (let y = 0; y < 16; y++)
      for (let x = 0; x < 16; x++) {
        if (hexAt(g, x, y) === GRASS[1]) dark++;
        if (hexAt(g, x, y) === GRASS[2]) light++;
      }
    expect(dark).toBeGreaterThanOrEqual(24);
    expect(light).toBeGreaterThanOrEqual(4);
    // A dặn giữ CỤM CỎ (không chỉ chấm lẻ): có ít nhất hai khóm, mỗi khóm là một mảng sẫm liền >= 10 điểm (kề cạnh hoặc kề chéo)
    const seen = new Uint8Array(256);
    const big: number[] = [];
    for (let y = 0; y < 16; y++)
      for (let x = 0; x < 16; x++) {
        if (hexAt(g, x, y) !== GRASS[1] || seen[y * 16 + x]) continue;
        let n = 0;
        const st = [x, y];
        seen[y * 16 + x] = 1;
        while (st.length) {
          const cy = st.pop()!;
          const cx = st.pop()!;
          n++;
          for (let dy = -1; dy <= 1; dy++)
            for (let dx = -1; dx <= 1; dx++) {
              const nx = cx + dx;
              const ny = cy + dy;
              if (nx < 0 || ny < 0 || nx > 15 || ny > 15 || seen[ny * 16 + nx]) continue;
              if (hexAt(g, nx, ny) !== GRASS[1]) continue;
              seen[ny * 16 + nx] = 1;
              st.push(nx, ny);
            }
        }
        if (n >= 10) big.push(n);
      }
    expect(big.length).toBeGreaterThanOrEqual(2);
  });

  it("cảnh thử có chỗ các loại CHẠM nhau (A dặn): trong nửa tự làm, dọc đường biên giữa ô đường đất và ô đá lát kề nhau không có điểm đất chạm thẳng điểm đá (luôn cách nhau bằng cỏ)", () => {
    const s = img["canh-dia-hinh-mau-truoc-sau"]!;
    // nửa phải bắt đầu ở x = (14 * 16 + 4) * 4; ô đá lát (4, 4) kề ô đất (5, 4): xét hai cột điểm sát biên chung, lấy mẫu giữa mỗi điểm phóng 4 lần
    const ox = (14 * 16 + 4) * 4;
    const at = (tx: number, px: number, py: number) =>
      hexAt(s, ox + (tx * 16 + px) * 4 + 1, (4 * 16 + py) * 4 + 1);
    const STONE = [0xb9a98a, 0x9d8c70, 0xd9ccb0, 0xe9dfc7];
    let stone = 0;
    let dirt = 0;
    for (let py = 0; py < 16; py++) {
      for (let px = 0; px < 16; px++) {
        if (STONE.includes(at(4, px, py))) stone++;
        if (DIRT.includes(at(5, px, py))) dirt++;
      }
      // sát biên chung: cột 15 của ô đá và cột 0 của ô đất đều là cỏ
      expect(GRASS, `đá, hàng ${py}`).toContain(at(4, 15, py));
      expect(GRASS, `đất, hàng ${py}`).toContain(at(5, 0, py));
    }
    expect(stone).toBeGreaterThanOrEqual(80);
    expect(dirt).toBeGreaterThanOrEqual(60);
  });

  it("tất định: chạy lại ra đúng từng byte; tờ cảnh thử gồm hai nửa (đang dùng | tự làm) của cảnh 14 x 9 ô, phóng 4 lần", () => {
    const again = render();
    expect(Object.keys(again).sort()).toEqual(Object.keys(img).sort());
    for (const k of Object.keys(img)) expect(sha(again[k]!), k).toBe(sha(img[k]!));
    const s = img["canh-dia-hinh-mau-truoc-sau"]!;
    expect([s.w, s.h]).toEqual([(14 * 16 * 2 + 4) * 4, 9 * 16 * 4]);
  }, 180_000);
});
