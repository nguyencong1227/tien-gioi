// Atlas Hóa Thần (gói `atlas:hoa_than`, `client/public/packs/atlas-hoa_than/`): hình RIÊNG của Lang Vương và Thiên Lang Vương (`drawWolfLord` ở `gen-assets.mjs`). Test giải mã chính
// `atlas.png` của gói (như `soi-lang-hoang-sprites.test.ts`) để canh TRANH THẬT: đủ mười khung mỗi loài, đúng cỡ, KHÔNG còn là ảnh mượn, hai loài khác nhau, và hợp đồng với atlas chính
// (khung bí danh cùng tên để chạy đủ khi chưa tải gói), manifest (băm khớp tệp) và ngân sách.
import crypto from "node:crypto";
import fs from "node:fs";
import zlib from "node:zlib";
import { describe, expect, it } from "vitest";
import { MON_ONE_SHOT } from "./gfx/anim/mon-anim";
import { HOA_THAN_KINDS, HOA_THAN_ATLAS_IMAGE, HOA_THAN_ATLAS_JSON } from "./gfx/atlas-overlay";

interface Frame {
  frame: { x: number; y: number; w: number; h: number };
}
interface AtlasJson {
  frames: Record<string, Frame>;
  meta: { size: { w: number; h: number }; image: string };
}
const readPublic = (rel: string) => fs.readFileSync(new URL(`../public/${rel}`, import.meta.url));
const main = JSON.parse(readPublic("assets/atlas.json").toString("utf-8")) as AtlasJson;
const pack = JSON.parse(readPublic(`packs/${HOA_THAN_ATLAS_JSON}`).toString("utf-8")) as AtlasJson;
const packPng = readPublic(`packs/${HOA_THAN_ATLAS_IMAGE}`);
const mainPng = readPublic("assets/atlas.png");

/** Giải mã PNG RGBA 8 bit, bộ lọc None (đúng bộ mã hoá của `gen-assets.mjs`). */
function decode(b: Buffer) {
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
  const px = new Uint8Array(w * h * 4);
  for (let y = 0; y < h; y++) {
    expect(raw[y * (w * 4 + 1)], "bộ lọc PNG").toBe(0);
    raw.copy(px, y * w * 4, y * (w * 4 + 1) + 1, (y + 1) * (w * 4 + 1));
  }
  return { w, h, px };
}
const packSheet = decode(packPng);
const mainSheet = decode(mainPng);

function pixelsOf(
  sheet: ReturnType<typeof decode>,
  atlas: AtlasJson,
  name: string,
): { w: number; h: number; data: Uint8Array } {
  const f = atlas.frames[name]?.frame;
  expect(f, `thiếu khung ${name}`).toBeDefined();
  const data = new Uint8Array(f.w * f.h * 4);
  for (let y = 0; y < f.h; y++) {
    const src = ((f.y + y) * sheet.w + f.x) * 4;
    data.set(sheet.px.subarray(src, src + f.w * 4), y * f.w * 4);
  }
  return { w: f.w, h: f.h, data };
}
const own = (name: string) => pixelsOf(packSheet, pack, name);
const sha = (p: { data: Uint8Array }) => crypto.createHash("sha256").update(p.data).digest("hex");
/** Tỉ lệ điểm ảnh đục (alpha > 200). */
function opaqueRatio(p: { data: Uint8Array }): number {
  let n = 0;
  for (let i = 3; i < p.data.length; i += 4) if (p.data[i] > 200) n++;
  return n / (p.data.length / 4);
}
/** Màu trung bình (R, G, B) của các điểm ảnh đục. */
function meanColor(p: { data: Uint8Array }): [number, number, number] {
  let n = 0;
  const s: [number, number, number] = [0, 0, 0];
  for (let i = 0; i < p.data.length; i += 4) {
    if (p.data[i + 3] <= 200) continue;
    n++;
    s[0] += p.data[i];
    s[1] += p.data[i + 1];
    s[2] += p.data[i + 2];
  }
  return [s[0] / n, s[1] / n, s[2] / n];
}

const ONE_SHOT = Object.values(MON_ONE_SHOT).flatMap((s) => [...s.frames]);
const SIZE: Record<string, [number, number]> = {
  lang_vuong: [64, 58],
  thien_lang_vuong: [88, 80],
};
/** Loài mà atlas chính mượn hình lúc chưa có gói (khung bí danh, `gen-assets.mjs`). */
const ALIAS_OF: Record<string, string> = {
  lang_vuong: "han_lang",
  thien_lang_vuong: "thien_han_vuong",
};

describe("atlas Hóa Thần (gói atlas:hoa_than): khung và kích thước", () => {
  it("PNG khớp tiêu đề JSON, trong trần 512x512 và đúng tên ảnh", () => {
    expect(pack.meta.image).toBe("atlas.png");
    expect(packSheet.w).toBe(pack.meta.size.w);
    expect(packSheet.h).toBe(pack.meta.size.h);
    expect(packSheet.w).toBeLessThanOrEqual(512);
    expect(packSheet.h).toBeLessThanOrEqual(512);
  });

  it("mỗi loài trong danh sách có ĐỦ MƯỜI khung (`mon-<loài>` + -0, -1, tư thế đánh / bị đánh / gục), cùng kích thước khung đi; không có loài thừa", () => {
    for (const kind of HOA_THAN_KINDS) {
      const [w, h] = SIZE[kind];
      for (const name of [
        `mon-${kind}`,
        `mon-${kind}-0`,
        `mon-${kind}-1`,
        ...ONE_SHOT.map((n) => `mon-${kind}-${n}`),
      ]) {
        const f = pack.frames[name]?.frame;
        expect(f, name).toBeDefined();
        expect([f.w, f.h], `${name} cỡ`).toEqual([w, h]);
        expect(f.x + f.w, `${name} trong atlas`).toBeLessThanOrEqual(packSheet.w);
        expect(f.y + f.h, `${name} trong atlas`).toBeLessThanOrEqual(packSheet.h);
      }
      // `mon-<loài>` là bí danh của `-0` (không tốn điểm ảnh)
      expect(pack.frames[`mon-${kind}`].frame).toEqual(pack.frames[`mon-${kind}-0`].frame);
    }
    const kinds = new Set(
      Object.keys(pack.frames).map((n) =>
        n.replace(/^mon-/, "").replace(/(-\d|-atk-\d|-hurt|-die-\d)$/, ""),
      ),
    );
    expect([...kinds].sort()).toEqual([...HOA_THAN_KINDS].sort());
  });

  it("MỌI khung riêng đều khác nhau theo cặp trừ bí danh (không chép trùng điểm ảnh): 9 khung riêng mỗi loài", () => {
    for (const kind of HOA_THAN_KINDS) {
      const names = [`mon-${kind}-0`, `mon-${kind}-1`, ...ONE_SHOT.map((n) => `mon-${kind}-${n}`)];
      expect(names).toHaveLength(9);
      expect(new Set(names.map((n) => sha(own(n)))).size, kind).toBe(9);
    }
  });
});

describe("atlas Hóa Thần: tranh THẬT, không còn là ảnh mượn", () => {
  it("khung đi KHÔNG phải ảnh của loài mà atlas chính mượn, đủ lớn để thành trùm (trùm 88x80 lớn hơn Lang Vương)", () => {
    for (const kind of HOA_THAN_KINDS) {
      const alias = pixelsOf(mainSheet, main, `mon-${ALIAS_OF[kind]}-0`);
      const mine = own(`mon-${kind}-0`);
      expect(sha(mine), `${kind} khác ảnh mượn`).not.toBe(sha(alias));
      expect(mine.w * mine.h, `${kind} lớn hơn ảnh mượn hoặc bằng`).toBeGreaterThanOrEqual(
        alias.w * alias.h,
      );
    }
    const lord = own("mon-lang_vuong-0");
    const chief = own("mon-thien_lang_vuong-0");
    expect(chief.w * chief.h).toBeGreaterThan(lord.w * lord.h);
  });

  it("hai khung đi (-0, -1) khác nhau (có hoạt ảnh) nhưng cùng bộ điểm ảnh đục xấp xỉ (chỉ nhún nhẹ)", () => {
    for (const kind of HOA_THAN_KINDS) {
      const a = own(`mon-${kind}-0`);
      const b = own(`mon-${kind}-1`);
      expect(sha(a)).not.toBe(sha(b));
      expect(Math.abs(opaqueRatio(a) - opaqueRatio(b))).toBeLessThan(0.05);
    }
  });

  it("hình có thân (>= 25 % điểm ảnh đục) và không tràn kín khung (< 90 %)", () => {
    for (const kind of HOA_THAN_KINDS) {
      const r = opaqueRatio(own(`mon-${kind}-0`));
      expect(r, kind).toBeGreaterThan(0.25);
      expect(r, kind).toBeLessThan(0.9);
    }
  });

  it("hai loài nhìn khác nhau: Lang Vương đỏ cam (hoả), Thiên Lang Vương bạc trắng xanh (phong)", () => {
    const [lr, lg, lb] = meanColor(own("mon-lang_vuong-0"));
    expect(lr, "Lang Vương: đỏ trội").toBeGreaterThan(lg + 25);
    expect(lg).toBeGreaterThan(lb);
    const [tr, tg, tb] = meanColor(own("mon-thien_lang_vuong-0"));
    expect(Math.min(tr, tg, tb), "Thiên Lang Vương: sáng").toBeGreaterThan(150);
    expect(tb, "Thiên Lang Vương: ngả xanh").toBeGreaterThanOrEqual(tr);
    expect(sha(own("mon-lang_vuong-0"))).not.toBe(sha(own("mon-thien_lang_vuong-0")));
  });

  it("tư thế bị đánh sáng hơn khung đứng (chớp trắng) và khung gục cuối mờ gần hết (tan thành điểm sáng)", () => {
    for (const kind of HOA_THAN_KINDS) {
      const base = meanColor(own(`mon-${kind}-0`)).reduce((a, b) => a + b, 0);
      const hurt = meanColor(own(`mon-${kind}-hurt`)).reduce((a, b) => a + b, 0);
      expect(hurt, `${kind} hurt`).toBeGreaterThan(base);
      expect(opaqueRatio(own(`mon-${kind}-die-3`)), `${kind} die-3`).toBeLessThan(
        opaqueRatio(own(`mon-${kind}-0`)) / 2,
      );
    }
  });
});

describe("hợp đồng atlas Hóa Thần <-> atlas chính <-> manifest", () => {
  it("atlas chính GIỮ khung bí danh cùng tên cho mỗi loài trong gói (chạy đủ khi chưa tải gói) và bí danh dùng ô của loài mượn, KHÔNG thêm điểm ảnh", () => {
    for (const kind of HOA_THAN_KINDS) {
      for (const suffix of ["", "-0", "-1", ...ONE_SHOT.map((n) => `-${n}`)]) {
        const mine = main.frames[`mon-${kind}${suffix}`]?.frame;
        const lent = main.frames[`mon-${ALIAS_OF[kind]}${suffix}`]?.frame;
        expect(mine, `mon-${kind}${suffix} ở atlas chính`).toBeDefined();
        expect(mine, `mon-${kind}${suffix} dùng ô của ${ALIAS_OF[kind]}`).toEqual(lent);
      }
    }
  });

  it("atlas chính vẫn trong trần 2048 px cao (không phình thêm vì gói)", () => {
    expect(mainSheet.h).toBeLessThanOrEqual(2048);
  });

  it("manifest khai báo gói `atlas:hoa_than` (kind atlas) với ĐÚNG hai tệp, byte và SHA-256 khớp tệp trên đĩa (quên `npm run build:packs` thì đỏ)", () => {
    const manifest = JSON.parse(readPublic("packs/manifest.json").toString("utf-8")) as {
      packs: Array<{
        id: string;
        kind: string;
        files: Array<{ path: string; bytes: number; sha256: string }>;
      }>;
    };
    const entry = manifest.packs.find((p) => p.id === "atlas:hoa_than");
    expect(entry, "gói atlas:hoa_than trong manifest").toBeDefined();
    expect(entry!.kind).toBe("atlas");
    expect(entry!.files.map((f) => f.path).sort()).toEqual(
      [HOA_THAN_ATLAS_IMAGE, HOA_THAN_ATLAS_JSON].sort(),
    );
    for (const f of entry!.files) {
      const buf = readPublic(`packs/${f.path}`);
      expect(buf.length, `${f.path} byte`).toBe(f.bytes);
      expect(crypto.createHash("sha256").update(buf).digest("hex"), `${f.path} sha256`).toBe(
        f.sha256,
      );
    }
  });

  it("gói nằm trong trần ngân sách `packs.atlas` của perf-budget.json", () => {
    const budget = JSON.parse(
      fs.readFileSync(new URL("../perf-budget.json", import.meta.url), "utf-8"),
    ) as {
      packs: { atlas: { maxKb: number } };
    };
    const kb = (packPng.length + readPublic(`packs/${HOA_THAN_ATLAS_JSON}`).length) / 1024;
    expect(kb).toBeLessThanOrEqual(budget.packs.atlas.maxKb);
  });
});
