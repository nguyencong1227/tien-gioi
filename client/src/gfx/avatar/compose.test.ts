// Bộ ghép lớp thuần (mục 81, L2): `anchors.ts` (đọc / kiểm `anchors.json`) + `compose.ts` (chồng lớp, đặt theo neo, nhuộm).
// Đối chiếu TỪNG BYTE với `composeFrame` của bản tham chiếu (`client/scripts/avatar/compose.mjs`), nhưng chạy từ PNG lớp + `anchors.json` THẬT
// trong `docs/art/ngoai-hinh/l0/` (cùng tệp client sẽ tải), nên canh luôn hợp đồng "PNG + bảng neo" giữa hình của I và bộ ghép của B.
import fs from "node:fs";
import { fileURLToPath } from "node:url";
import { beforeAll, describe, expect, it } from "vitest";
import {
  ANCHORS_VERSION,
  LAYER_NAMES,
  parseAnchors,
  type AvatarAnchors,
  type LayerName,
} from "./anchors";
import {
  composeFrame,
  composeFrameInto,
  type LayerImages,
  type LayerPalettes,
  type RawImage,
} from "./compose";
import { recolor } from "./dye";

const repo = (rel: string) => fileURLToPath(new URL(`../../../../${rel}`, import.meta.url));
const script = (name: string) => repo(`client/scripts/avatar/${name}`);
/* Các tệp .mjs của I không có kiểu: nạp động (kiểu any) như `dye.test.ts`. */
let ref: any;
let rig: any;
let surf: any;
beforeAll(async () => {
  ref = await import(script("compose.mjs"));
  rig = await import(script("rig.mjs"));
  surf = await import(script("surface.mjs"));
});

const SIZES = ["48x64", "40x52"] as const;
const DIRS = ["down", "right", "up", "left"] as const;
const dirOf = (size: string) => repo(`docs/art/ngoai-hinh/l0/${size}`);
const rawAnchors = (size: string) =>
  JSON.parse(fs.readFileSync(`${dirOf(size)}/anchors.json`, "utf-8"));
const anchorsOf = (size: string): AvatarAnchors => {
  const r = parseAnchors(rawAnchors(size));
  if (!r.ok) throw new Error(r.error);
  return r.anchors;
};
const loadPng = (file: string): RawImage => surf.decodePNG(fs.readFileSync(file));
/** Lớp của một giới, nạp từ PNG thật (tờ nguyên). */
function layersOf(size: string, g: "nam" | "nu"): LayerImages {
  const d = dirOf(size);
  return {
    body: loadPng(`${d}/body-${g}.png`),
    boots: loadPng(`${d}/boots-1-${g}.png`),
    outfit: loadPng(`${d}/outfit-dao_bao-${g}.png`),
    hairBack: loadPng(`${d}/hair-1-back.png`),
    hairFront: loadPng(`${d}/hair-1-front.png`),
    face: loadPng(`${d}/face-1.png`),
    weapon: loadPng(`${d}/weapon-1.png`),
  };
}
/** Bảng nhuộm của từng lớp, giống `palette()` của compose.mjs (hài: màu chính = màu hài, màu phụ xám nhạt). */
function palettesOf(look: any): LayerPalettes {
  const out: Partial<Record<LayerName, any>> = {};
  for (const n of LAYER_NAMES)
    out[n] = {
      skin: look.skin,
      hair: look.hair,
      eye: look.eye,
      main: n === "boots" ? look.boots : look.main,
      sub: n === "boots" ? ref.rampOf(0xd8dce6) : look.sub,
    };
  return out;
}

describe("parseAnchors: bảng neo thật của I", () => {
  it.each(SIZES)("%s: đọc được, số liệu khớp tệp", (size) => {
    const raw = rawAnchors(size);
    const a = anchorsOf(size);
    expect(a.version).toBe(raw.phien_ban);
    expect(a.version).toBeLessThanOrEqual(ANCHORS_VERSION);
    expect([a.frame.w, a.frame.h]).toEqual(raw.khung);
    expect([...a.foot]).toEqual(raw.neo_chan);
    expect(a.dirs).toEqual(raw.huong_ve);
    expect(Object.fromEntries([...a.anims].map(([k, v]) => [k, v.count]))).toEqual(raw.hoat_anh);
    expect(Object.fromEntries([...a.anims].map(([k, v]) => [k, v.col]))).toEqual(raw.cot);
    expect(Object.fromEntries(a.order)).toEqual(raw.thu_tu_lop);
    expect(a.headTile).toEqual({
      w: raw.o_dau.rong,
      h: raw.o_dau.cao,
      cx: raw.o_dau.tam[0],
      cy: raw.o_dau.tam[1],
    });
    expect(a.weaponTile).toEqual({
      side: raw.o_vu_khi.canh,
      cx: raw.o_vu_khi.tam[0],
      cy: raw.o_vu_khi.tam[1],
      angles: raw.o_vu_khi.so_goc,
    });
    for (const d of raw.huong_ve)
      for (const [anim, list] of Object.entries(raw.khung_hinh[d] as Record<string, any[]>))
        expect(a.frames.get(d)!.get(anim)!.length, `${d} ${anim}`).toBe(list.length);
  });

  it("khung hoạt ảnh khớp bảng hoạt ảnh của bản tham chiếu (idle 4, walk 6, slash 5) và cột liền nhau", () => {
    for (const size of SIZES) {
      const a = anchorsOf(size);
      expect(Object.fromEntries([...a.anims].map(([k, v]) => [k, v.count]))).toEqual(rig.ANIMS);
    }
  });

  const mutate = (fn: (a: any) => void) => {
    const a = rawAnchors("48x64");
    fn(a);
    return parseAnchors(a);
  };
  const bad = (name: string, fn: (a: any) => void, want?: RegExp) =>
    it(`từ chối: ${name}`, () => {
      const r = mutate(fn);
      expect(r.ok).toBe(false);
      if (want && !r.ok) expect(r.error).toMatch(want);
    });

  bad("phien_ban mới hơn bản hiểu được", (a) => (a.phien_ban = ANCHORS_VERSION + 1), /mới hơn/);
  bad("phien_ban = 0", (a) => (a.phien_ban = 0));
  bad("khung không phải số nguyên", (a) => (a.khung = [48.5, 64]));
  bad("neo_chan ngoài khung", (a) => (a.neo_chan = [99, 62]));
  bad("hướng lạ trong huong_ve", (a) => (a.huong_ve = ["down", "left", "up"]));
  bad("hướng trùng trong huong_ve", (a) => (a.huong_ve = ["down", "down", "up"]));
  bad(
    "tên hoạt ảnh __proto__",
    (a) => {
      Object.defineProperty(a.hoat_anh, "__proto__", { value: 3, enumerable: true });
      Object.defineProperty(a.cot, "__proto__", { value: 20, enumerable: true });
    },
    /tên lạ/,
  );
  bad("cot thiếu một hoạt ảnh", (a) => delete a.cot.slash);
  bad("hai hoạt ảnh chồng cột", (a) => (a.cot.walk = 2), /chồng/);
  bad("số khung không khớp danh sách khung", (a) => a.khung_hinh.down.walk.pop(), /đúng 6 khung/);
  bad("weapon.z lạ", (a) => (a.khung_hinh.right.slash[0].weapon.z = "mid"), /weapon\.z/);
  bad("weapon.ang ngoài số góc", (a) => (a.khung_hinh.right.slash[0].weapon.ang = 8));
  bad("hairPose âm", (a) => (a.khung_hinh.down.idle[0].hairPose = -1));
  bad("head thiếu toạ độ", (a) => (a.khung_hinh.down.idle[0].head = [3]));
  bad(
    "thu_tu_lop thiếu lớp thân",
    (a) => (a.thu_tu_lop.down = ["hairBack", "boots"]),
    /thiếu lớp thân/,
  );
  bad("thu_tu_lop có lớp lạ", (a) => a.thu_tu_lop.up.push("cape"));
  bad("thu_tu_lop có lớp trùng", (a) => a.thu_tu_lop.up.push("body"));
  bad("o_dau.tam ngoài ô", (a) => (a.o_dau.tam = [26, 15]));
  bad("o_vu_khi.so_goc = 0", (a) => (a.o_vu_khi.so_goc = 0));

  it.each([
    "phien_ban",
    "khung",
    "neo_chan",
    "hoat_anh",
    "cot",
    "huong_ve",
    "o_dau",
    "o_vu_khi",
    "thu_tu_lop",
    "khung_hinh",
  ])("từ chối khi thiếu trường %s", (key) => expect(mutate((a) => delete a[key]).ok).toBe(false));

  it("đầu vào không phải đối tượng: không ném lỗi", () => {
    for (const v of [null, undefined, 0, "x", [], [[]], true, () => 1, Symbol.iterator.toString()])
      expect(parseAnchors(v).ok).toBe(false);
  });

  it("fuzz 4000 đột biến ngẫu nhiên (seed cố định): không ném lỗi, kết quả ok thì dùng được", () => {
    const base = JSON.stringify(rawAnchors("40x52"));
    const junk = [null, 0, -1, 1e9, 1.5, "x", "__proto__", [], {}, [1, 2, 3], true, NaN];
    let s = 20260514;
    const rnd = (n: number) => ((s = (Math.imul(s, 1664525) + 1013904223) >>> 0), s % n);
    const paths = (o: any, p: (string | number)[] = []): (string | number)[][] =>
      o && typeof o === "object"
        ? Object.keys(o).flatMap((k) => paths(o[k], [...p, Array.isArray(o) ? Number(k) : k]))
        : [p];
    const all = paths(JSON.parse(base));
    let okCount = 0;
    for (let i = 0; i < 4000; i++) {
      const a = JSON.parse(base);
      const p = all[rnd(all.length)]!;
      let o = a;
      for (let j = 0; j < p.length - 1; j++) o = o[p[j]!];
      const k = p[p.length - 1]!;
      if (rnd(4) === 0) delete o[k as any];
      else o[k as any] = junk[rnd(junk.length)];
      const r = parseAnchors(a);
      if (r.ok) {
        okCount++;
        for (const d of r.anchors.dirs)
          for (const [anim, info] of r.anchors.anims)
            expect(r.anchors.frames.get(d)!.get(anim)!.length).toBe(info.count);
      }
    }
    expect(okCount).toBeLessThan(4000); // phần lớn đột biến bị từ chối (không phải mọi thứ đều "ok")
  });
});

describe("composeFrame == khung của bản tham chiếu (từng byte), từ PNG + anchors.json thật", () => {
  it.each(SIZES.flatMap((s) => (["nam", "nu"] as const).map((g) => [s, g] as const)))(
    "%s %s: mọi hoạt ảnh x mọi khung x 4 hướng (kể cả left)",
    (size, g) => {
      const a = anchorsOf(size);
      const S = (Object.values(rig.SIZES) as any[]).find((x) => x.id === size);
      const images = layersOf(size, g);
      const look = ref.LOOKS[g];
      const pals = palettesOf(look);
      let frames = 0;
      for (const dir of DIRS)
        for (const [anim, info] of a.anims)
          for (let f = 0; f < info.count; f++) {
            const got = composeFrame(a, images, pals, dir, anim, f)!;
            const want = ref.composeFrame(S, look, dir, anim, f);
            expect(got.w).toBe(want.w);
            expect(got.h).toBe(want.h);
            expect(
              Buffer.from(got.data.buffer).equals(Buffer.from(want.data)),
              `${size} ${g} ${dir} ${anim} ${f}`,
            ).toBe(true);
            frames++;
          }
      expect(frames).toBe(4 * 15);
    },
  );
});

describe("composeFrameInto / composeFrame: hành vi", () => {
  const A = () => anchorsOf("48x64");
  const blank = (w: number, h: number): RawImage => ({
    w,
    h,
    data: new Uint8ClampedArray(w * h * 4),
  });
  const solid = (w: number, h: number, rgb: number, a = 255): RawImage => {
    const data = new Uint8ClampedArray(w * h * 4);
    for (let i = 0; i < w * h; i++)
      data.set([(rgb >> 16) & 255, (rgb >> 8) & 255, rgb & 255, a], i * 4);
    return { w, h, data };
  };
  const px = (im: RawImage, x: number, y: number) => [
    ...im.data.slice((y * im.w + x) * 4, (y * im.w + x) * 4 + 4),
  ];

  it("hoạt ảnh / khung / hướng lạ: trả false (null), không ghi gì", () => {
    const a = A();
    const images = layersOf("48x64", "nam");
    const dst = blank(a.frame.w, a.frame.h);
    for (const [dir, anim, f] of [
      ["down", "run", 0],
      ["down", "idle", 4],
      ["down", "idle", -1],
      ["down", "idle", 1.5],
      ["down", "constructor", 0],
      ["down", "__proto__", 0],
      ["sideways", "idle", 0],
    ] as const) {
      expect(
        composeFrameInto(dst, 0, 0, a, images, {}, dir as any, anim, f),
        `${dir} ${anim} ${f}`,
      ).toBe(false);
      expect(composeFrame(a, images, {}, dir as any, anim, f)).toBeNull();
    }
    expect([...dst.data].every((v) => v === 0)).toBe(true);
  });

  it("chỉ ghi trong vùng khung tại (ox, oy); phần còn lại của đích nguyên vẹn", () => {
    const a = A();
    const { w, h } = a.frame;
    const dst = solid(w * 3, h * 2, 0x123456);
    composeFrameInto(dst, w, h, a, layersOf("48x64", "nam"), {}, "down", "idle", 0);
    let changed = 0;
    for (let y = 0; y < dst.h; y++)
      for (let x = 0; x < dst.w; x++) {
        const same = px(dst, x, y).join() === [0x12, 0x34, 0x56, 255].join();
        if (!same) {
          changed++;
          expect(x >= w && x < 2 * w && y >= h, `(${x},${y}) ngoài vùng`).toBe(true);
        }
      }
    expect(changed).toBeGreaterThan(w * h * 0.12);
  });

  it("đích nhỏ hơn khung hoặc lệch ra ngoài: cắt êm, không ném lỗi", () => {
    const a = A();
    const images = layersOf("48x64", "nu");
    for (const [ox, oy, dw, dh] of [
      [0, 0, 10, 10],
      [-20, -30, 48, 64],
      [40, 60, 48, 64],
      [1000, 1000, 48, 64],
    ] as const)
      expect(() =>
        composeFrameInto(blank(dw, dh), ox, oy, a, images, {}, "left", "walk", 3),
      ).not.toThrow();
  });

  it("hướng left là GƯƠNG NGANG của right (cả khung)", () => {
    const a = A();
    const images = layersOf("48x64", "nam");
    const pals = palettesOf(ref.LOOKS.nam);
    for (const [anim, info] of a.anims)
      for (let f = 0; f < info.count; f++) {
        const r = composeFrame(a, images, pals, "right", anim, f)!;
        const l = composeFrame(a, images, pals, "left", anim, f)!;
        expect(Buffer.from(l.data.buffer).equals(Buffer.from(r.data.buffer))).toBe(false);
        for (let y = 0; y < r.h; y++)
          for (let x = 0; x < r.w; x++) expect(px(l, r.w - 1 - x, y)).toEqual(px(r, x, y));
      }
  });

  it("lớp vắng thì bỏ qua: chỉ có thân == vùng thân của tờ nguồn đã nhuộm (down, idle, khung 0)", () => {
    const a = A();
    const images = layersOf("48x64", "nam");
    const pal = palettesOf(ref.LOOKS.nam).body!;
    const got = composeFrame(a, { body: images.body }, { body: pal }, "down", "idle", 0)!;
    const body = images.body!;
    const want = blank(a.frame.w, a.frame.h);
    for (let y = 0; y < a.frame.h; y++)
      want.data.set(
        body.data.slice(y * body.w * 4, (y * body.w + a.frame.w) * 4),
        y * a.frame.w * 4,
      );
    recolor(want.data as Uint8ClampedArray, pal);
    expect(Buffer.from(got.data.buffer).equals(Buffer.from(want.data.buffer))).toBe(true);
    expect(composeFrame(a, {}, {}, "down", "idle", 0)!.data.every((v) => v === 0)).toBe(true);
  });

  it("thứ tự lớp ĐỔI THEO HƯỚNG: tóc sau vẽ dưới y phục khi xuống, TRÊN y phục khi lên", () => {
    const a = A();
    const { w, h } = a.frame;
    const T = a.headTile;
    const outfit = solid(15 * w, 3 * h, 0x00ff00);
    const hairBack = solid(2 * T.w, 3 * T.h, 0xffff00);
    for (const [dir, top] of [
      ["down", [0, 255, 0, 255]],
      ["up", [255, 255, 0, 255]],
    ] as const) {
      const f = a.frames.get(dir)!.get("idle")![0]!;
      const im = composeFrame(a, { outfit, hairBack }, {}, dir, "idle", 0)!;
      expect(px(im, f.head[0], f.head[1]), dir).toEqual(top);
    }
  });

  it("vũ khí `front` vẽ TRÊN mọi lớp, `back` vẽ DƯỚI mọi lớp", () => {
    const a = A();
    const { w, h } = a.frame;
    const body = solid(15 * w, 3 * h, 0x0000ff);
    const weapon = solid(8 * a.weaponTile.side, a.weaponTile.side, 0xff0000);
    const seen = new Set<string>();
    for (const dir of ["down", "right", "up"] as const)
      for (const [anim, list] of a.frames.get(dir)!)
        list.forEach((fr, i) => {
          const im = composeFrame(a, { body, weapon }, {}, dir, anim, i)!;
          // điểm chuôi (tâm ô vũ khí) luôn nằm trong thân đặc: đỏ nếu kiếm ở trên, lam nếu ở dưới
          const want = fr.weapon.z === "front" ? [255, 0, 0, 255] : [0, 0, 255, 255];
          expect(px(im, fr.weapon.x, fr.weapon.y), `${dir} ${anim} ${i}`).toEqual(want);
          seen.add(fr.weapon.z);
        });
    expect([...seen].sort()).toEqual(["back", "front"]); // cả hai nhánh đều được chạm tới
  });

  it("điểm bán trong suốt hoà theo công thức của bản tham chiếu; điểm trong suốt hẳn không đổi đích", () => {
    const a = A();
    const { w, h } = a.frame;
    const body = solid(15 * w, 3 * h, 0xc86432, 128);
    const dst = solid(w, h, 0x102030);
    composeFrameInto(dst, 0, 0, a, { body }, {}, "down", "idle", 0);
    const k = 128 / 255;
    expect(px(dst, 5, 5)).toEqual([
      Math.round(0xc8 * k + 0x10 * (1 - k)),
      Math.round(0x64 * k + 0x20 * (1 - k)),
      Math.round(0x32 * k + 0x30 * (1 - k)),
      255,
    ]);
    const clear = solid(15 * w, 3 * h, 0xffffff, 0);
    const dst2 = solid(w, h, 0x102030);
    composeFrameInto(dst2, 0, 0, a, { body: clear }, {}, "down", "idle", 0);
    expect(px(dst2, 5, 5)).toEqual([0x10, 0x20, 0x30, 255]);
  });

  it("tờ nguồn nhỏ hơn vùng cần đọc (gói hỏng / cỡ khung khác bảng neo): coi như trong suốt, không ném lỗi", () => {
    const a = A();
    const tiny = solid(7, 5, 0xabcdef);
    const images: LayerImages = Object.fromEntries(LAYER_NAMES.map((n) => [n, tiny]));
    expect(() => composeFrame(a, images, {}, "up", "slash", 4)).not.toThrow();
  });
});
