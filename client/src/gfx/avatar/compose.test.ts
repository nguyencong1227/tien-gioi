// Bộ ghép lớp thuần (mục 81, L2): `anchors.ts` (đọc / kiểm `anchors.json`) + `compose.ts` (chồng lớp, đặt theo neo, nhuộm).
// Đối chiếu TỪNG BYTE với `composeFrame` của bản tham chiếu (`client/scripts/avatar/compose.mjs`), nhưng chạy từ PNG lớp + `anchors.json` THẬT
// trong `docs/art/ngoai-hinh/l0/` (cùng tệp client sẽ tải), nên canh luôn hợp đồng "PNG + bảng neo" giữa hình của I và bộ ghép của B.
import fs from "node:fs";
import { fileURLToPath } from "node:url";
import { beforeAll, describe, expect, it } from "vitest";
import { defaultLook, ITEMS, RARITY_COLORS } from "@tien-gioi/shared";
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
import { MARKER_RAMPS, rampOf, recolor } from "./dye";
import { FRAME_GRID_LAYERS, isCropped, toIndexed, toStored } from "./indexed";
import {
  AVATAR_ART_L0,
  layerFilesOf,
  layerPalettesOf,
  OUTFIT_ITEM_COLORS,
  robeDefaults,
} from "./look-assets";

const repo = (rel: string) => fileURLToPath(new URL(`../../../../${rel}`, import.meta.url));
const script = (name: string) => repo(`client/scripts/avatar/${name}`);
/* Các tệp .mjs của I không có kiểu: nạp động (kiểu any) như `dye.test.ts`. */
let ref: any;
let rig: any;
let gen: any;
let surf: any;
let choang: any;
beforeAll(async () => {
  ref = await import(script("compose.mjs"));
  rig = await import(script("rig.mjs"));
  gen = await import(script("gen-avatar.mjs"));
  surf = await import(script("surface.mjs"));
  choang = await import(script("ao-choang.mjs"));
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
/** Bảy lớp bắt buộc, dạng RGBA thô (để test đọc `.data`; `LayerImages` còn nhận dạng chỉ số). */
type RawLayers = Record<
  "body" | "boots" | "outfit" | "hairBack" | "hairFront" | "face" | "weapon",
  RawImage
>;
function layersOf(size: string, g: "nam" | "nu"): RawLayers {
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
      hairCut: raw.o_dau.cat_toc,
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

  it("khung hoạt ảnh khớp bảng hoạt ảnh của bản tham chiếu (idle 4, walk 6, slash 5 + năm cast_* x 4 + run 6 + hurt 2 + die 5 + meditate 4) và cột liền nhau", () => {
    for (const size of SIZES) {
      const a = anchorsOf(size);
      expect(Object.fromEntries([...a.anims].map(([k, v]) => [k, v.count]))).toEqual(
        gen.SHEET_ANIMS,
      );
    }
  });

  it("`facePose` là trường TÙY CHỌN (B, 23/12): gói CŨ không có trường này thì mọi khung đọc ra 0; gói hiện tại (I, 23/12) đọc đúng bảng", () => {
    for (const size of SIZES) {
      const raw = rawAnchors(size);
      const moi = parseAnchors(raw);
      const cu = structuredClone(raw);
      for (const anims of Object.values(cu.khung_hinh as Record<string, Record<string, any[]>>))
        for (const list of Object.values(anims)) for (const f of list) delete f.facePose;
      const doc = parseAnchors(cu);
      expect(moi.ok && doc.ok).toBe(true);
      if (!moi.ok || !doc.ok) continue;
      let nham = 0;
      for (const [d, anims] of moi.anchors.frames)
        for (const [anim, list] of anims)
          list.forEach((f, i) => {
            expect(f.facePose).toBe(raw.khung_hinh[d][anim][i].facePose);
            expect(doc.anchors.frames.get(d)!.get(anim)![i]!.facePose).toBe(0);
            nham += f.facePose;
          });
      expect(nham).toBeGreaterThan(0);
    }
    const r = mutate((a) => (a.khung_hinh.down.idle[1].facePose = 3));
    expect(r.ok).toBe(true);
    if (r.ok) expect(r.anchors.frames.get("down")!.get("idle")![1]!.facePose).toBe(3);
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
  bad("cot có hoạt ảnh thừa (không có trong hoat_anh)", (a) => (a.cot.run = 20), /cot/);
  bad("o_vu_khi.tam ngoài ô", (a) => (a.o_vu_khi.tam = [21, 42]), /o_vu_khi\.tam/);
  bad("hai hoạt ảnh chồng cột", (a) => (a.cot.walk = 2), /chồng/);
  bad("số khung không khớp danh sách khung", (a) => a.khung_hinh.down.walk.pop(), /đúng 6 khung/);
  bad("weapon.z lạ", (a) => (a.khung_hinh.right.slash[0].weapon.z = "mid"), /weapon\.z/);
  bad("weapon.ang ngoài số góc", (a) => (a.khung_hinh.right.slash[0].weapon.ang = 8));
  bad("hairPose âm", (a) => (a.khung_hinh.down.idle[0].hairPose = -1));
  bad("facePose âm", (a) => (a.khung_hinh.down.idle[0].facePose = -1), /facePose/);
  bad("facePose ngoài 0..63", (a) => (a.khung_hinh.down.idle[0].facePose = 64), /facePose/);
  bad(
    "facePose không phải số nguyên",
    (a) => (a.khung_hinh.down.idle[0].facePose = 1.5),
    /facePose/,
  );
  bad("facePose là chuỗi", (a) => (a.khung_hinh.down.idle[0].facePose = "1"), /facePose/);
  bad("head thiếu toạ độ", (a) => (a.khung_hinh.down.idle[0].head = [3]));
  bad(
    "thu_tu_lop thiếu lớp thân",
    (a) => (a.thu_tu_lop.down = ["hairBack", "boots"]),
    /thiếu lớp thân/,
  );
  bad("thu_tu_lop có lớp lạ", (a) => a.thu_tu_lop.up.push("cape"));
  bad("thu_tu_lop có lớp cloak trùng", (a) => a.thu_tu_lop.up.push("cloak"));

  it("`cloak` (áo choàng) được phép có trong thu_tu_lop của mỗi hướng (gói thật: ngay SAU `outfit` ở cả ba hướng) và được phép vắng", () => {
    for (const size of SIZES)
      for (const d of ["down", "right", "up"]) {
        const o = rawAnchors(size).thu_tu_lop[d];
        expect(o[o.indexOf("outfit") + 1], `${size} ${d}`).toBe("cloak");
      }
    const r = mutate((a) => {
      a.thu_tu_lop.down.splice(a.thu_tu_lop.down.indexOf("cloak"), 1);
      a.thu_tu_lop.up.splice(a.thu_tu_lop.up.indexOf("cloak"), 1);
      a.thu_tu_lop.up.unshift("cloak");
    });
    expect(r.ok).toBe(true);
    if (r.ok) {
      expect(r.anchors.order.get("down")).not.toContain("cloak");
      expect(r.anchors.order.get("up")![0]).toBe("cloak");
    }
  });
  bad("thu_tu_lop có lớp trùng", (a) => a.thu_tu_lop.up.push("body"));
  bad("o_dau.tam ngoài ô", (a) => (a.o_dau.tam = [26, 15]));
  bad("o_dau.cat_toc âm", (a) => (a.o_dau.cat_toc = -1), /cat_toc/);
  bad("o_dau.cat_toc quá tâm đầu", (a) => (a.o_dau.cat_toc = a.o_dau.tam[1] + 1), /cat_toc/);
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
      expect(frames).toBe(4 * 52);
    },
  );
});

describe("áo choàng: ghép từ tờ `cloak` THẬT == bản tham chiếu (từng byte)", () => {
  it.each(
    SIZES.flatMap((s) =>
      (["nam", "nu"] as const).flatMap((g) => [2, 3].map((ma) => [s, g, ma] as const)),
    ),
  )("%s %s mã %i: mọi khung x 4 hướng, bảng nhuộm riêng `CHOANG_MAU`", (size, g, ma) => {
    const a = anchorsOf(size);
    const S = (Object.values(rig.SIZES) as any[]).find((x) => x.id === size);
    const mau: [number, number] = choang.CHOANG_MAU[ma];
    const look = { ...ref.LOOKS[g], choang: ma, choangMau: mau };
    const images: LayerImages = {
      ...layersOf(size, g),
      cloak: loadPng(repo(`docs/art/ngoai-hinh/ngoai-trang/${size}/cloak-${ma}-${g}.png`)),
    };
    const pals = palettesOf(look);
    const withCloak: LayerPalettes = {
      ...pals,
      cloak: { ...pals.cloak!, main: ref.rampOf(mau[0]), sub: ref.rampOf(mau[1]) },
    };
    for (const dir of DIRS)
      for (const [anim, info] of a.anims)
        for (let f = 0; f < info.count; f++) {
          const at = `${size} ${g} ${ma} ${dir} ${anim} ${f}`;
          const got = Buffer.from(composeFrame(a, images, withCloak, dir, anim, f)!.data);
          expect(got.equals(Buffer.from(ref.composeFrame(S, look, dir, anim, f).data)), at).toBe(
            true,
          );
          // áo choàng thật sự hiện ra: khác khung không mặc
          const khong = ref.composeFrame(S, ref.LOOKS[g], dir, anim, f);
          expect(got.equals(Buffer.from(khong.data)), at).toBe(false);
        }
  });
});

describe("hài Xích Mãng (mã 3) == khung của bản tham chiếu (từng byte), tờ + bảng nhuộm HAI_MAU (#2001, B 23/12)", () => {
  it.each((["nam", "nu"] as const).map((g) => [g] as const))(
    "40x52 %s: mọi hoạt ảnh x mọi khung x 4 hướng",
    (g) => {
      const size = "40x52";
      const a = anchorsOf(size);
      const S = (Object.values(rig.SIZES) as any[]).find((x) => x.id === size);
      const images = {
        ...layersOf(size, g),
        boots: loadPng(repo(`docs/art/ngoai-hinh/hai/${size}/boots-3-${g}.png`)),
      };
      const HAI_MAU = [0xa83a30, 0xe6bc62] as const;
      const look = { ...ref.LOOKS[g], hai: 3, haiMau: HAI_MAU };
      const base = palettesOf(look);
      const pals: LayerPalettes = {
        ...base,
        boots: { ...base.boots!, main: ref.rampOf(HAI_MAU[0]), sub: ref.rampOf(HAI_MAU[1]) },
      };
      let frames = 0;
      for (const dir of DIRS)
        for (const [anim, info] of a.anims)
          for (let f = 0; f < info.count; f++) {
            const got = composeFrame(a, images, pals, dir, anim, f)!;
            const want = ref.composeFrame(S, look, dir, anim, f);
            expect(
              Buffer.from(got.data.buffer).equals(Buffer.from(want.data)),
              `${g} ${dir} ${anim} ${f}`,
            ).toBe(true);
            frames++;
          }
      expect(frames).toBe(4 * 52);
    },
  );
});

describe("mọi mã tóc (1..8) và mặt (1..6) dựng được từ tờ THẬT của I (#2001, B 23/12)", () => {
  const SIZE = "40x52";
  const HAIRS = [1, 2, 3, 4, 5, 6, 7, 8];
  const FACES = [1, 2, 3, 4, 5, 6];
  const opaque = (im: RawImage) => {
    let n = 0;
    for (let i = 3; i < im.data.length; i += 4) if (im.data[i]! > 0) n++;
    return n;
  };

  it.each(["nam", "nu"] as const)(
    "%s: mỗi kiểu tóc (với mặt 1) và mỗi khuôn mặt (với tóc 1) dựng được MỌI khung x ba hướng, có điểm ảnh, và có nét riêng so với kiểu 1",
    (g) => {
      const a = anchorsOf(SIZE);
      const d = dirOf(SIZE);
      const base = layersOf(SIZE, g);
      const pals = palettesOf(ref.LOOKS[g]);
      const withHair = (h: number): LayerImages => ({
        ...base,
        hairBack: loadPng(`${d}/hair-${h}-back.png`),
        hairFront: loadPng(`${d}/hair-${h}-front.png`),
      });
      const withFace = (f: number): LayerImages => ({
        ...base,
        face: loadPng(`${d}/face-${f}.png`),
      });
      const sums = (images: LayerImages) => {
        let total = 0;
        let hash = 0;
        for (const dir of ["down", "right", "up"] as const)
          for (const [anim, info] of a.anims)
            for (let f = 0; f < info.count; f++) {
              const im = composeFrame(a, images, pals, dir, anim, f);
              expect(im, `${g} ${dir} ${anim} ${f}`).not.toBeNull();
              total += opaque(im!);
              for (let i = 0; i < im!.data.length; i += 7) hash = (hash * 31 + im!.data[i]!) | 0;
            }
        return { total, hash };
      };
      const hair1 = sums(withHair(1));
      for (const h of HAIRS.slice(1)) {
        const r = sums(withHair(h));
        expect(r.total, `tóc ${h}`).toBeGreaterThan(0);
        expect(r.hash, `tóc ${h} khác tóc 1`).not.toBe(hair1.hash);
      }
      const face1 = sums(withFace(1));
      for (const f of FACES.slice(1)) {
        const r = sums(withFace(f));
        expect(r.total, `mặt ${f}`).toBeGreaterThan(0);
        expect(r.hash, `mặt ${f} khác mặt 1`).not.toBe(face1.hash);
      }
    },
  );

  it.each(["nam", "nu"] as const)(
    "%s: khung có `facePose` = 1 (đả tọa, gục) dựng ra mặt NHẮM MẮT, khác mặt mở mắt, với cả sáu khuôn mặt",
    (g) => {
      const a = anchorsOf(SIZE);
      const d = dirOf(SIZE);
      const base = layersOf(SIZE, g);
      const pals = palettesOf(ref.LOOKS[g]);
      const closed: Array<[string, number]> = [];
      for (const [anim, info] of a.anims)
        for (let f = 0; f < info.count; f++)
          if (a.frames.get("down")!.get(anim)![f]!.facePose === 1) closed.push([anim, f]);
      expect(closed.some(([n]) => n === "meditate")).toBe(true);
      expect(closed.some(([n]) => n === "die")).toBe(true);
      for (const face of FACES) {
        const images = { ...base, face: loadPng(`${d}/face-${face}.png`) };
        for (const [anim, f] of closed) {
          const fr = a.frames.get("down")!.get(anim)![f]!;
          const shut = composeFrame(a, images, pals, "down", anim, f)!;
          fr.facePose = 0;
          const open = composeFrame(a, images, pals, "down", anim, f)!;
          fr.facePose = 1;
          expect(
            Buffer.from(shut.data.buffer).equals(Buffer.from(open.data.buffer)),
            `mặt ${face} ${anim} ${f}: nhắm mắt phải khác mở mắt`,
          ).toBe(false);
        }
      }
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
      ["down", "fly", 0],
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

  it("`facePose` chọn CỘT của tờ mặt: 0 = cột đầu, 1 = cột thứ hai (nhắm mắt); thiếu trường = cột đầu", () => {
    const a = A();
    const T = a.headTile;
    // tờ mặt hai cột: cột 0 đỏ, cột 1 xanh lá (đủ ba hàng hướng)
    const face = solid(2 * T.w, 3 * T.h, 0xff0000);
    for (let y = 0; y < face.h; y++)
      for (let x = T.w; x < face.w; x++) face.data.set([0, 255, 0, 255], (y * face.w + x) * 4);
    const f = a.frames.get("down")!.get("idle")![0]!;
    const at = () => px(composeFrame(a, { face }, {}, "down", "idle", 0)!, f.head[0], f.head[1]);
    expect(at()).toEqual([255, 0, 0, 255]); // facePose 0 (mặc định)
    f.facePose = 1;
    expect(at()).toEqual([0, 255, 0, 255]); // facePose 1: cột nhắm mắt
    f.facePose = 0;
    expect(at()).toEqual([255, 0, 0, 255]);
  });

  it("áo choàng (`cloak`): vẽ theo vị trí trong thu_tu_lop của hướng (sau thân ở hướng xuống, trên áo ở hướng lên); không có trong thu_tu_lop hoặc không có tờ thì KHÔNG vẽ", () => {
    const a = A();
    const { w, h } = a.frame;
    const big = (rgb: number) => solid(60 * w, 3 * h, rgb);
    const body = big(0x0000ff);
    const outfit = big(0x00ff00);
    const cloak = big(0xff0000);
    const f = a.frames.get("down")!.get("idle")![0]!;
    // `anchors.order` chỉ đọc theo kiểu; ca này tự đặt thứ tự lớp trên bản sao riêng của mình
    const setOrder = (d: "down" | "up", list: string[]) =>
      (a.order as unknown as Map<string, readonly string[]>).set(d, list);
    const at = (dir: "down" | "up", imgs: Record<string, RawImage>) =>
      px(composeFrame(a, imgs, {}, dir, "idle", 0)!, f.head[0] + 0, f.head[1] + 20);
    const RED = [255, 0, 0, 255];
    const BLUE = [0, 0, 255, 255];
    const GREEN = [0, 255, 0, 255];
    // hướng xuống: cloak đứng TRƯỚC thân trong danh sách => thân che cloak
    setOrder("down", ["cloak", "body", "outfit"]);
    expect(at("down", { body, cloak })).toEqual(BLUE);
    // cloak SAU thân => cloak che thân
    setOrder("down", ["body", "cloak"]);
    expect(at("down", { body, cloak })).toEqual(RED);
    // hướng lên: trên áo (sau áo trong danh sách), nên che áo
    setOrder("up", ["body", "outfit", "cloak"]);
    expect(at("up", { body, outfit, cloak })).toEqual(RED);
    // cloak ĐỨNG TRƯỚC áo => áo che cloak
    setOrder("up", ["body", "cloak", "outfit"]);
    expect(at("up", { body, outfit, cloak })).toEqual(GREEN);
    // không có trong thu_tu_lop: có tờ cũng không vẽ
    setOrder("down", ["body"]);
    expect(at("down", { body, cloak })).toEqual(BLUE);
    // cột nguồn theo hoạt ảnh (cùng y phục): tờ cloak chia đôi (cột < 4 đỏ, từ cột 4 xanh lá); `walk` bắt đầu ở cột 4 nên khung 0 của `walk` phải lấy phần XANH LÁ
    const split = big(0xff0000);
    for (let y = 0; y < split.h; y++)
      for (let x = 4 * w; x < split.w; x++) split.data.set([0, 255, 0, 255], (y * split.w + x) * 4);
    setOrder("down", ["body", "cloak"]);
    const fw0 = a.frames.get("down")!.get("walk")![0]!;
    expect(a.anims.get("walk")!.col).toBe(4);
    expect(
      px(composeFrame(a, { cloak: split }, {}, "down", "walk", 0)!, fw0.head[0], fw0.head[1] + 20),
    ).toEqual(GREEN);
    expect(
      px(composeFrame(a, { cloak: split }, {}, "down", "idle", 0)!, f.head[0], f.head[1] + 20),
    ).toEqual(RED);
    // có trong thu_tu_lop nhưng thiếu tờ: không vẽ, không ném
    setOrder("down", ["body", "cloak"]);
    expect(at("down", { body })).toEqual(BLUE);
  });

  it("vũ khí `front` vẽ TRÊN mọi lớp, `back` vẽ DƯỚI mọi lớp", () => {
    const a = A();
    const { w, h } = a.frame;
    const body = solid(52 * w, 3 * h, 0x0000ff); // đủ cột cho mọi trạng thái (12 trạng thái, 52 cột)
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

  it.each([1, 60, 127, 128, 254])(
    "điểm bán trong suốt (alpha %i) hoà theo công thức của bản tham chiếu",
    (alpha) => {
      const a = A();
      const { w, h } = a.frame;
      const dst = solid(w, h, 0x102030);
      composeFrameInto(
        dst,
        0,
        0,
        a,
        { body: solid(15 * w, 3 * h, 0xc86432, alpha) },
        {},
        "down",
        "idle",
        0,
      );
      const k = alpha / 255;
      expect(px(dst, 5, 5)).toEqual([
        Math.round(0xc8 * k + 0x10 * (1 - k)),
        Math.round(0x64 * k + 0x20 * (1 - k)),
        Math.round(0x32 * k + 0x30 * (1 - k)),
        255,
      ]);
    },
  );

  it("điểm trong suốt hẳn (alpha 0) không đổi đích", () => {
    const a = A();
    const { w, h } = a.frame;
    const dst = solid(w, h, 0x102030);
    composeFrameInto(
      dst,
      0,
      0,
      a,
      { body: solid(15 * w, 3 * h, 0xffffff, 0) },
      {},
      "down",
      "idle",
      0,
    );
    expect(px(dst, 5, 5)).toEqual([0x10, 0x20, 0x30, 255]);
  });

  it("alpha đích = lớn nhất (không bị lớp bán trong suốt hạ xuống)", () => {
    const a = A();
    const { w, h } = a.frame;
    const dst = blank(w, h);
    composeFrameInto(
      dst,
      0,
      0,
      a,
      { body: solid(15 * w, 3 * h, 0xc86432, 200) },
      {},
      "down",
      "idle",
      0,
    );
    expect(px(dst, 5, 5)[3]).toBe(200);
    composeFrameInto(
      dst,
      0,
      0,
      a,
      { body: solid(15 * w, 3 * h, 0x112233, 90) },
      {},
      "down",
      "idle",
      0,
    );
    expect(px(dst, 5, 5)[3]).toBe(200);
  });

  it("lớp tràn khung (tóc / kiếm đặc kín ô) bị CẮT ở mép khung: ô kề bên trong trang atlas không dính điểm nào", () => {
    const a = A();
    const { w, h } = a.frame;
    const T = a.headTile;
    const solids = {
      hairBack: solid(2 * T.w, 3 * T.h, 0xff0000),
      hairFront: solid(T.w, 3 * T.h, 0xff0000),
      face: solid(T.w, 3 * T.h, 0xff0000),
      weapon: solid(8 * a.weaponTile.side, a.weaponTile.side, 0xff0000),
    };
    const bg = [0x12, 0x34, 0x56, 255];
    for (const [dir, anim, f] of [
      ["right", "slash", 2],
      ["left", "slash", 2],
      ["down", "walk", 0],
      ["up", "idle", 1],
    ] as const) {
      const dst = solid(w * 3, h * 3, 0x123456);
      composeFrameInto(dst, w, h, a, solids, {}, dir, anim, f);
      let inside = 0;
      for (let y = 0; y < dst.h; y++)
        for (let x = 0; x < dst.w; x++) {
          const painted = px(dst, x, y).join() !== bg.join();
          if (painted) inside++;
          if (x < w || x >= 2 * w || y < h || y >= 2 * h)
            expect(painted, `${dir} ${anim} ${f}: (${x},${y}) ngoài khung`).toBe(false);
        }
      expect(inside).toBeGreaterThan(100);
    }
  });

  it("tờ CẮT LỀ (#3007) tràn khung cũng bị cắt ở mép khung y như RGBA: đích 3 x 3 khung giống từng byte, ô kề không dính điểm nào", () => {
    const a = A();
    const { w, h } = a.frame;
    const T = a.headTile;
    const side = a.weaponTile.side;
    const rgba = {
      hairBack: solid(2 * T.w, 3 * T.h, 0xff0000),
      hairFront: solid(T.w, 3 * T.h, 0xff0000),
      face: solid(T.w, 3 * T.h, 0xff0000),
      weapon: solid(8 * side, side, 0xff0000),
    };
    const crop = {
      hairBack: toStored(rgba.hairBack, { w: T.w, h: T.h }),
      hairFront: toStored(rgba.hairFront, { w: T.w, h: T.h }),
      face: toStored(rgba.face, { w: T.w, h: T.h }),
      weapon: toStored(rgba.weapon, { w: side, h: side }),
    };
    for (const im of Object.values(crop)) expect(isCropped(im)).toBe(true);
    for (const [dir, anim, f] of [
      ["right", "slash", 2],
      ["left", "slash", 2],
      ["down", "walk", 0],
      ["up", "idle", 1],
      ["down", "die", 4],
    ] as const) {
      const want = solid(w * 3, h * 3, 0x123456);
      const got = solid(w * 3, h * 3, 0x123456);
      composeFrameInto(want, w, h, a, rgba, {}, dir, anim, f);
      composeFrameInto(got, w, h, a, crop, {}, dir, anim, f);
      expect(
        Buffer.from(got.data.buffer).equals(Buffer.from(want.data.buffer)),
        `${dir} ${anim} ${f}`,
      ).toBe(true);
      const bg = [0x12, 0x34, 0x56, 255].join();
      for (let y = 0; y < got.h; y++)
        for (let x = 0; x < got.w; x++)
          if (x < w || x >= 2 * w || y < h || y >= 2 * h)
            expect(px(got, x, y).join(), `${dir} ${anim} ${f}: (${x},${y}) ngoài khung`).toBe(bg);
    }
  });

  it("kiếm / đầu đặt sát MỌI mép khung (trên, dưới, trái, phải): vẫn cắt đúng ở khung, không tràn sang ô kề", () => {
    const raw = rawAnchors("48x64");
    const spots: [number, number][] = [
      [24, 2], // kiếm sát mép trên
      [24, 62], // sát mép dưới
      [2, 30], // sát mép trái
      [46, 30], // sát mép phải
    ];
    spots.forEach(([x, y], i) => {
      const fr = raw.khung_hinh.down.idle[i];
      fr.weapon = { x, y, ang: 0, z: "front" };
      fr.head = [x, y];
    });
    const r = parseAnchors(raw);
    if (!r.ok) throw new Error(r.error);
    const a = r.anchors;
    const { w, h } = a.frame;
    const T = a.headTile;
    const solids: LayerImages = {
      hairFront: solid(T.w, 3 * T.h, 0xff0000),
      weapon: solid(8 * a.weaponTile.side, a.weaponTile.side, 0xff0000),
    };
    spots.forEach((_, i) => {
      for (const dir of ["down", "left"] as const) {
        const dst = solid(w * 3, h * 3, 0x123456);
        expect(composeFrameInto(dst, w, h, a, solids, {}, dir, "idle", i)).toBe(true);
        let inside = 0;
        for (let y = 0; y < dst.h; y++)
          for (let x = 0; x < dst.w; x++) {
            if (px(dst, x, y).join() === [0x12, 0x34, 0x56, 255].join()) continue;
            const ok = x >= w && x < 2 * w && y >= h && y < 2 * h;
            expect(ok, `${dir} khung ${i}: (${x},${y}) tràn ra ngoài khung`).toBe(true);
            inside++;
          }
        expect(inside, `${dir} khung ${i}`).toBeGreaterThan(50);
      }
    });
  });

  it("đích nhỏ hơn khung hoặc lệch ra ngoài: phần thấy được == đúng phần cắt của khung đầy đủ (không tràn sang hàng khác)", () => {
    const a = A();
    const { w, h } = a.frame;
    const images = layersOf("48x64", "nu");
    const pals = palettesOf(ref.LOOKS.nu);
    const full = composeFrame(a, images, pals, "left", "walk", 3)!;
    for (const [ox, oy, dw, dh] of [
      [0, 0, 10, 10],
      [-20, -30, 20, 30],
      [-20, -30, w, h],
      [30, 40, 30, 40],
      [-5, 10, 12, 20],
    ] as const) {
      const dst = blank(dw, dh);
      composeFrameInto(dst, ox, oy, a, images, pals, "left", "walk", 3);
      for (let y = 0; y < dh; y++)
        for (let x = 0; x < dw; x++) {
          const fx = x - ox;
          const fy = y - oy;
          const want = fx >= 0 && fx < w && fy >= 0 && fy < h ? px(full, fx, fy) : [0, 0, 0, 0];
          expect(px(dst, x, y), `ox=${ox} oy=${oy} (${x},${y})`).toEqual(want);
        }
    }
    expect(() =>
      composeFrameInto(blank(8, 8), 1000, 1000, a, images, pals, "up", "idle", 0),
    ).not.toThrow();
  });

  it("tờ nguồn nhỏ hơn vùng cần đọc (gói hỏng / cỡ khung khác bảng neo): phần ngoài tờ coi như trong suốt, đích không bị ghi bậy", () => {
    const a = A();
    const { w, h } = a.frame;
    const bg = [0x12, 0x34, 0x56, 255];
    const tiny = solid(7, 5, 0xabcdef);
    const images: LayerImages = Object.fromEntries(LAYER_NAMES.map((n) => [n, tiny]));
    // chỉ lớp thân, khung đầu tiên: đúng vùng 7x5 ở góc trên-trái của khung được tô, mọi điểm khác giữ nền
    const dst = solid(w, h, 0x123456);
    composeFrameInto(dst, 0, 0, a, { body: tiny }, {}, "down", "idle", 0);
    for (let y = 0; y < h; y++)
      for (let x = 0; x < w; x++)
        expect(px(dst, x, y), `(${x},${y})`).toEqual(x < 7 && y < 5 ? [0xab, 0xcd, 0xef, 255] : bg);
    // khung mà vùng đọc nằm hoàn toàn ngoài tờ: không tô gì cả (kể cả chiều ngang / chiều dọc)
    for (const [dir, anim, f] of [
      ["up", "slash", 4],
      ["right", "walk", 5],
    ] as const) {
      const d2 = solid(w, h, 0x123456);
      expect(
        composeFrameInto(d2, 0, 0, a, { body: tiny, outfit: tiny, boots: tiny }, {}, dir, anim, f),
      ).toBe(true);
      expect([...d2.data]).toEqual([...solid(w, h, 0x123456).data]);
    }
    expect(() => composeFrame(a, images, {}, "up", "slash", 4)).not.toThrow();
  });
});

describe("kiếm theo trang bị / ngoại trang == khung của bản tham chiếu (từng byte), tờ + bảng nhuộm riêng (#2001, B 24/12)", () => {
  // MỖI vũ khí có hình (món `slot: "weapon"`) và kiếm ngoại trang mã 4: tờ lấy theo TÊN TỆP mà `layerFilesOf` chọn, bảng nhuộm lấy từ `layerPalettesOf` (client), so với bản
  // tham chiếu dựng bằng `look.kiem` + `look.kiemMau` tính ĐỘC LẬP (`ItemDef.color` + màu độ hiếm; ngoại trang: `KIEM_MAU` của I)
  const size = "40x52";
  const vuKhi = ITEMS.filter((i) => i.equip?.slot === "weapon");
  const ca: { ten: string; key: string; weapon: string; skin: number; mau: [number, number] }[] = [
    ...vuKhi.map((i) => ({
      ten: i.id,
      key: i.id,
      weapon: i.id,
      skin: 0,
      mau: [i.color, RARITY_COLORS[i.rarity]!] as [number, number],
    })),
    // ngoại trang THẮNG vũ khí đang cầm
    {
      ten: "ngoại trang 4 (đè vũ khí)",
      key: "4",
      weapon: vuKhi[0]!.id,
      skin: 4,
      mau: [0x2a3550, 0x8a6ae0],
    },
  ];

  it("có đủ vũ khí để so (khớp bộ `KIEM` của I)", () => {
    expect(vuKhi.length).toBeGreaterThanOrEqual(12);
    expect([...(AVATAR_ART_L0.weaponItems ?? [])].sort()).toEqual(vuKhi.map((i) => i.id).sort());
  });

  it.each(ca.map((c) => [c.ten, c] as const))("%s: mọi hoạt ảnh x mọi khung x 4 hướng", (_t, c) => {
    const a = anchorsOf(size);
    const S = (Object.values(rig.SIZES) as any[]).find((x) => x.id === size);
    const spec = {
      gender: "nam" as const,
      look: { ...defaultLook("nam"), weaponSkin: c.skin },
      defaults: robeDefaults(""),
      bac: 1,
      weapon: c.weapon,
    };
    const file = layerFilesOf(spec, AVATAR_ART_L0).weapon;
    expect(file).toBe(`weapon-${c.key}.png`);
    const images = { ...layersOf(size, "nam"), weapon: loadPng(`${dirOf(size)}/${file}`) };
    const look = { ...ref.LOOKS.nam, kiem: c.key, kiemMau: c.mau };
    const pals: LayerPalettes = {
      ...palettesOf(look),
      weapon: layerPalettesOf(spec, AVATAR_ART_L0).weapon!,
    };
    let frames = 0;
    for (const dir of DIRS)
      for (const [anim, info] of a.anims)
        for (let f = 0; f < info.count; f++) {
          const got = composeFrame(a, images, pals, dir, anim, f)!;
          const want = ref.composeFrame(S, look, dir, anim, f);
          expect(
            Buffer.from(got.data.buffer).equals(Buffer.from(want.data)),
            `${c.ten} ${dir} ${anim} ${f}`,
          ).toBe(true);
          frames++;
        }
    expect(frames).toBe(4 * 52);
  });
});

describe("tờ dạng CHỈ SỐ MÀU và CẮT LỀ THEO Ô == RGBA (từng byte), #2580 / #3007", () => {
  const size = "40x52";
  const pack = repo(`client/public/assets/avatar/${size}`);
  const toIdx = (raw: Record<string, RawImage>): LayerImages =>
    Object.fromEntries(
      Object.entries(raw).map(([k, v]) => {
        const r = toIndexed(v);
        expect(r, `${k} đổi được sang chỉ số`).not.toBeNull();
        return [k, r!];
      }),
    );
  /** Như kho giữ (`toStored`): tờ lưới khung cắt lề theo ô `cell`, tờ khác chỉ số nguyên tờ. */
  const toCrop = (raw: Record<string, RawImage>, cell: { w: number; h: number }): LayerImages =>
    Object.fromEntries(
      Object.entries(raw).map(([k, v]) => [
        k,
        toStored(v, FRAME_GRID_LAYERS.has(k as never) ? cell : null),
      ]),
    );
  // Các ngoại hình phủ đủ loại tờ: nam / nữ, mọi bậc y phục, áo ngoại trang, áo choàng, hài 3, kiếm theo vũ khí / ngoại trang, tóc / mặt khác nhau, nhuộm khác nhau
  const looks = [
    { g: "nam", bac: 0, over: {}, weapon: "" },
    { g: "nu", bac: 3, over: { hair: 6, face: 5, dyeA: 4, dyeB: 7 }, weapon: "han_vu_kiem" },
    { g: "nam", bac: 9, over: { outfit: 5, cloak: 3, boots: 3, hair: 2 }, weapon: "hac_ho_kiem" },
    { g: "nu", bac: 1, over: { outfit: 4, cloak: 2, weaponSkin: 4, hair: 8, face: 3 }, weapon: "" },
    { g: "nam", bac: 2, over: { outfit: 3, boots: 3, dyeA: 12, face: 6 }, weapon: "kiem_tan_y" },
  ] as const;

  it.each(looks.map((l, i) => [i, l] as const))(
    "ngoại hình #%i: mọi hoạt ảnh x mọi khung x 4 hướng (tờ thật trong gói game, bảng nhuộm thật của client)",
    (_i, l) => {
      const spec = {
        gender: l.g,
        look: { ...defaultLook(l.g), ...l.over },
        defaults: robeDefaults(""),
        bac: l.bac,
        weapon: l.weapon,
      };
      const files = layerFilesOf(spec, AVATAR_ART_L0);
      const raw = Object.fromEntries(
        Object.entries(files).map(([layer, f]) => [layer, loadPng(`${pack}/${f}`)]),
      ) as Record<string, RawImage>;
      const rgba = raw as LayerImages;
      const idx = toIdx(raw);
      const crop = toCrop(raw, { w: 40, h: 52 });
      // tờ lưới khung THẬT sự ở dạng cắt lề (không thì ca này chỉ kiểm chỉ số nguyên tờ lần nữa)
      for (const k of Object.keys(crop))
        expect(isCropped(crop[k as LayerName]!), k).toBe(FRAME_GRID_LAYERS.has(k as never));
      const pals = layerPalettesOf(spec, AVATAR_ART_L0);
      const a = anchorsOf(size);
      let frames = 0;
      for (const dir of DIRS)
        for (const [anim, info] of a.anims)
          for (let f = 0; f < info.count; f++) {
            const want = composeFrame(a, rgba, pals, dir, anim, f)!;
            const got = composeFrame(a, idx, pals, dir, anim, f)!;
            if (!Buffer.from(got.data.buffer).equals(Buffer.from(want.data.buffer)))
              expect.fail(`khác byte ở ${dir} ${anim} ${f}`);
            const cut = composeFrame(a, crop, pals, dir, anim, f)!;
            if (!Buffer.from(cut.data.buffer).equals(Buffer.from(want.data.buffer)))
              expect.fail(`cắt lề khác byte ở ${dir} ${anim} ${f}`);
            frames++;
          }
      expect(frames).toBe(4 * 52);
    },
    30_000,
  );

  it("ảnh ngẫu nhiên (alpha 0 / 255, vài màu quy ước + màu lạ), bảng nhuộm ngẫu nhiên: hai dạng cho cùng một khung ở mọi hướng, cả khung bị cắt biên", () => {
    // xorshift có hạt giống cố định
    let st = 0x9e3779b9;
    const rnd = () => {
      st ^= st << 13;
      st ^= st >>> 17;
      st ^= st << 5;
      return (st >>> 0) / 4294967296;
    };
    const a = anchorsOf(size);
    // màu quy ước của mọi dải (để bảng nhuộm có chỗ ăn) + ba màu lạ không thuộc dải nào
    const palette = [...Object.values(MARKER_RAMPS).flat(), 0x123456, 0xabcdef, 0x808080];
    const sheet = (w: number, h: number): RawImage => {
      const data = new Uint8ClampedArray(w * h * 4);
      for (let i = 0; i < w * h; i++) {
        if (rnd() < 0.4) continue;
        const c = palette[Math.floor(rnd() * palette.length)]!;
        data[i * 4] = c >> 16;
        data[i * 4 + 1] = (c >> 8) & 255;
        data[i * 4 + 2] = c & 255;
        data[i * 4 + 3] = 255;
      }
      return { w, h, data };
    };
    /** Bảng nhuộm ngẫu nhiên: mỗi dải đổi sang một màu bất kỳ hoặc để trống (giữ màu quy ước). */
    const randomPalette = (): LayerPalettes[LayerName] => {
      const p: Record<string, readonly number[]> = {};
      for (const slot of ["main", "sub", "skin", "hair", "eye"])
        if (rnd() < 0.8) p[slot] = rampOf(Math.floor(rnd() * 0xffffff));
      return p as LayerPalettes[LayerName];
    };
    const ref = loadPng(`${pack}/body-nam.png`);
    for (let round = 0; round < 6; round++) {
      // một vài tờ NHỎ HƠN lưới thật: điểm ngoài tờ coi như trong suốt ở cả hai dạng
      const dims = round % 2 ? [ref.w, ref.h] : [Math.floor(ref.w * 0.6), Math.floor(ref.h * 0.8)];
      const raw: Record<string, RawImage> = {};
      for (const name of ["body", "boots", "outfit", "cloak", "hairBack", "hairFront", "face"])
        raw[name] = sheet(dims[0]!, dims[1]!);
      raw.weapon = sheet(300, 40);
      const idx = toIdx(raw);
      // cỡ ô của kho: ô thật 40 x 52, ô LẸCH khung (không chia hết tờ, ô 1 x 1, ô lớn hơn cả tờ): kết quả ghép vẫn đúng vì chỉ có hiệu quả bộ nhớ phụ thuộc cỡ ô
      const cells = [
        { w: 40, h: 52 },
        { w: 17, h: 23 },
        { w: 1, h: 1 },
        { w: 300, h: 300 },
        { w: 8, h: 9 },
        { w: 52, h: 40 },
      ];
      const crop = toCrop(raw, cells[round]!);
      const pals: Record<string, LayerPalettes[LayerName]> = {};
      for (const n of Object.keys(raw)) pals[n] = randomPalette();
      // MỌI hoạt ảnh (cột tới 48 + khung cuối, nên có vùng nguồn nằm hẳn ngoài tờ nhỏ hơn lưới) x khung đầu và cuối
      for (const dir of DIRS)
        for (const [anim, info] of a.anims)
          for (const f of [0, info.count - 1]) {
            const want = composeFrame(a, raw as LayerImages, pals as LayerPalettes, dir, anim, f)!;
            const got = composeFrame(a, idx, pals as LayerPalettes, dir, anim, f)!;
            expect(
              Buffer.from(got.data.buffer).equals(Buffer.from(want.data.buffer)),
              `round ${round} ${dir} ${anim} ${f}`,
            ).toBe(true);
            const cut = composeFrame(a, crop, pals as LayerPalettes, dir, anim, f)!;
            expect(
              Buffer.from(cut.data.buffer).equals(Buffer.from(want.data.buffer)),
              `cắt lề ô ${cells[round]!.w}x${cells[round]!.h} round ${round} ${dir} ${anim} ${f}`,
            ).toBe(true);
            if (round === 1 && dir === "down" && anim === "idle")
              expect(want.data.some((v) => v !== 0)).toBe(true); // ca kiểm không rỗng
          }
    }
  });
});

describe("phụ kiện (lớp `accessory`) == khung của bản tham chiếu (từng byte), tờ `docs/art/ngoai-hinh/phu-kien` + bảng nhuộm PHU_KIEN_MAU (#2582)", () => {
  const size = "40x52";
  const PK_DIR = repo(`docs/art/ngoai-hinh/phu-kien/${size}`);
  const MU_DIR = repo(`docs/art/ngoai-hinh/mu/${size}`);
  const withAll = AVATAR_ART_L0;
  // `anchors.json` THẬT của gói: phụ kiện NGAY TRƯỚC `hairFront`, mũ ở CUỐI
  const packAnchors = (): AvatarAnchors => {
    const r = parseAnchors(rawAnchors(size));
    if (!r.ok) throw new Error(r.error);
    return r.anchors;
  };
  let pk: any;
  let mu: any;
  beforeAll(async () => {
    pk = await import(script("phu-kien.mjs"));
    mu = await import(script("mu.mjs"));
  });

  it("`parseAnchors` nhận tên lớp `accessory` ở `thu_tu_lop`, một lần mỗi hướng, và từ chối trùng", () => {
    const a = packAnchors();
    for (const d of ["down", "right", "up"] as const) {
      const o = a.order.get(d)!;
      expect(o[o.indexOf("hairFront") - 1], d).toBe("accessory");
    }
    const raw = rawAnchors(size);
    raw.thu_tu_lop.down.push("accessory"); // gói đã có một: thêm lần nữa là trùng
    expect(parseAnchors(raw).ok).toBe(false);
  });

  it.each(
    (["nam", "nu"] as const).flatMap((g) => [1, 2, 3, 4, 5, 6].map((ma) => [g, ma] as const)),
  )(
    "%s phụ kiện %i (có và không kèm mũ): mọi hoạt ảnh x mọi khung x 4 hướng; RGBA và chỉ số cùng kết quả",
    (g, ma) => {
      const S = (Object.values(rig.SIZES) as any[]).find((x) => x.id === size);
      for (const hat of [0, ma % 4 || 4]) {
        const a = packAnchors();
        const spec = {
          gender: g,
          look: { ...defaultLook(g), accessory: ma, hat },
          defaults: robeDefaults(""),
          bac: 1,
        };
        const f = layerFilesOf(spec, withAll);
        expect(f.accessory).toBe(`accessory-${ma}-${g}.png`);
        const images: Record<string, RawImage> = {
          ...layersOf(size, g),
          accessory: loadPng(`${PK_DIR}/${f.accessory}`),
        };
        if (hat) images.hat = loadPng(`${MU_DIR}/${f.hat}`);
        const idx = Object.fromEntries(
          Object.entries(images).map(([k, v]) => [k, toIndexed(v)!]),
        ) as LayerImages;
        const look = {
          ...ref.LOOKS[g],
          phuKien: String(ma),
          phuKienMau: pk.PHU_KIEN_MAU[ma],
          ...(hat ? { mu: String(hat), muMau: mu.MU_MAU[hat] } : {}),
        };
        const lp = layerPalettesOf(spec, withAll);
        const pals: LayerPalettes = {
          ...palettesOf(look),
          accessory: lp.accessory!,
          ...(hat ? { hat: lp.hat! } : {}),
        };
        let frames = 0;
        for (const dir of DIRS)
          for (const [anim, info] of a.anims)
            for (let fr = 0; fr < info.count; fr++) {
              const want = Buffer.from(ref.composeFrame(S, look, dir, anim, fr).data);
              const got = composeFrame(a, images as LayerImages, pals, dir, anim, fr)!;
              const gotIdx = composeFrame(a, idx, pals, dir, anim, fr)!;
              if (!Buffer.from(got.data.buffer).equals(want))
                expect.fail(`RGBA khác byte (mũ ${hat}) ở ${dir} ${anim} ${fr}`);
              if (!Buffer.from(gotIdx.data.buffer).equals(want))
                expect.fail(`chỉ số khác byte (mũ ${hat}) ở ${dir} ${anim} ${fr}`);
              frames++;
            }
        expect(frames).toBe(4 * 52);
      }
    },
  );

  it("phụ kiện THẬT SỰ hiện ra (khác khung không đeo) ở cả ba hướng nhìn thấy; thiếu tờ thì bỏ lớp, người vẫn hiện", () => {
    const a = packAnchors();
    const spec = {
      gender: "nam" as const,
      look: { ...defaultLook("nam"), accessory: 4 },
      defaults: robeDefaults(""),
      bac: 1,
    };
    const pals = layerPalettesOf(spec, withAll);
    const base = layersOf(size, "nam");
    const images = { ...base, accessory: loadPng(`${PK_DIR}/accessory-4-nam.png`) };
    let differ = 0;
    for (const dir of ["down", "right", "left"] as const) {
      const co = composeFrame(a, images, pals, dir, "idle", 0)!;
      const khong = composeFrame(a, base, pals, dir, "idle", 0)!;
      if (!Buffer.from(co.data.buffer).equals(Buffer.from(khong.data.buffer))) differ++;
      expect(
        khong.data.some((v) => v !== 0),
        dir,
      ).toBe(true);
    }
    expect(differ).toBeGreaterThanOrEqual(2); // huy hiệu quan uy thấy từ trước và nghiêng; từ sau lưng chỉ còn dải đỏ bị tóc che
  });
});

describe("mũ (lớp `hat`) == khung của bản tham chiếu (từng byte), tờ `docs/art/ngoai-hinh/mu` + bảng nhuộm MU_MAU (#2581)", () => {
  const size = "40x52";
  const MU_DIR = repo(`docs/art/ngoai-hinh/mu/${size}`);
  const withHat = AVATAR_ART_L0;
  // `anchors.json` THẬT của gói: `hat` ở cuối mỗi hướng (trên mọi lớp đầu)
  const anchorsWithHat = (): AvatarAnchors => {
    const raw = rawAnchors(size);
    const r = parseAnchors(raw);
    if (!r.ok) throw new Error(r.error);
    return r.anchors;
  };
  let mu: any;
  beforeAll(async () => {
    mu = await import(script("mu.mjs"));
  });

  it("`parseAnchors` nhận tên lớp `hat` ở `thu_tu_lop` (mỗi hướng, một lần) và vẫn từ chối lớp lạ / trùng `hat`", () => {
    const a = anchorsWithHat();
    for (const d of ["down", "right", "up"] as const) {
      const o = a.order.get(d)!;
      expect(o[o.length - 1]).toBe("hat");
    }
    const raw = rawAnchors(size);
    raw.thu_tu_lop.down.push("hat"); // gói đã có một `hat`: thêm lần nữa là trùng
    expect(parseAnchors(raw).ok).toBe(false);
    const cape = rawAnchors(size);
    cape.thu_tu_lop.down.push("mu");
    expect(parseAnchors(cape).ok).toBe(false);
  });

  it.each((["nam", "nu"] as const).flatMap((g) => [1, 2, 3, 4].map((ma) => [g, ma] as const)))(
    "%s mũ %i: mọi hoạt ảnh x mọi khung x 4 hướng; dạng RGBA và dạng chỉ số cùng kết quả",
    (g, ma) => {
      const a = anchorsWithHat();
      const S = (Object.values(rig.SIZES) as any[]).find((x) => x.id === size);
      const spec = {
        gender: g,
        look: { ...defaultLook(g), hat: ma },
        defaults: robeDefaults(""),
        bac: 1,
      };
      const file = layerFilesOf(spec, withHat).hat;
      expect(file).toBe(`hat-${ma}.png`);
      const hatImg = loadPng(`${MU_DIR}/${file}`);
      const images = { ...layersOf(size, g), hat: hatImg };
      const idxImages = {
        ...Object.fromEntries(Object.entries(images).map(([k, v]) => [k, toIndexed(v)!])),
      } as LayerImages;
      const look = { ...ref.LOOKS[g], mu: String(ma), muMau: mu.MU_MAU[ma] };
      const pals: LayerPalettes = {
        ...palettesOf(look),
        hat: layerPalettesOf(spec, withHat).hat!,
      };
      let frames = 0;
      for (const dir of DIRS)
        for (const [anim, info] of a.anims)
          for (let f = 0; f < info.count; f++) {
            const want = ref.composeFrame(S, look, dir, anim, f);
            const got = composeFrame(a, images, pals, dir, anim, f)!;
            const gotIdx = composeFrame(a, idxImages, pals, dir, anim, f)!;
            const w = Buffer.from(want.data);
            if (!Buffer.from(got.data.buffer).equals(w))
              expect.fail(`RGBA khác byte ở ${dir} ${anim} ${f}`);
            if (!Buffer.from(gotIdx.data.buffer).equals(w))
              expect.fail(`chỉ số khác byte ở ${dir} ${anim} ${f}`);
            frames++;
          }
      expect(frames).toBe(4 * 52);
    },
  );

  it("mũ THẬT SỰ hiện ra (khác khung không đội) và nằm trên tóc ở cả ba hướng; không có tờ mũ thì bỏ qua lớp, người vẫn hiện", () => {
    const a = anchorsWithHat();
    const images = { ...layersOf(size, "nam"), hat: loadPng(`${MU_DIR}/hat-2.png`) };
    const spec = {
      gender: "nam" as const,
      look: { ...defaultLook("nam"), hat: 2 },
      defaults: robeDefaults(""),
      bac: 1,
    };
    const pals = layerPalettesOf(spec, withHat);
    for (const dir of ["down", "right", "up", "left"] as const) {
      const co = composeFrame(a, images, pals, dir, "idle", 0)!;
      const khong = composeFrame(a, layersOf(size, "nam"), pals, dir, "idle", 0)!;
      expect(Buffer.from(co.data.buffer).equals(Buffer.from(khong.data.buffer)), dir).toBe(false);
      // thiếu tờ mũ (gói chưa tải): bằng đúng khung không đội
      const thieu = composeFrame(a, layersOf(size, "nam"), pals, dir, "idle", 0)!;
      expect(thieu.data.some((v) => v !== 0)).toBe(true);
    }
  });
});

describe("tóc dưới mũ (#2830): mũ phủ đỉnh đầu giấu búi / quai / trâm, từng byte như bản tham chiếu", () => {
  const size = "40x52";
  // búi cao, song kế, phi tiên (quai), búi cài: những kiểu từng lòi ra ngoài mũ; 34 (lông chim), 42 (quạt), 51 (tua trâm), 24, 65 (cột viền kề mẩu đã bỏ): còn mẩu vụn cạnh mũ (#3955)
  const TOC = [5, 9, 11, 14, 24, 34, 42, 51, 65];
  const tocCua = (ma: number) => {
    const d =
      ma <= 8
        ? dirOf(size)
        : repo(
            ma <= 14 ? `docs/art/ngoai-hinh/dau/${size}` : `client/public/assets/avatar/${size}`,
          );
    return {
      hairBack: loadPng(`${d}/hair-${ma}-back.png`),
      hairFront: loadPng(`${d}/hair-${ma}-front.png`),
    };
  };
  const muCua = (ma: number) => loadPng(repo(`docs/art/ngoai-hinh/mu/${size}/hat-${ma}.png`));
  const idx = (images: LayerImages) =>
    Object.fromEntries(
      Object.entries(images).map(([k, v]) => [k, toIndexed(v as RawImage)!]),
    ) as LayerImages;
  /** CẮT LỀ mọi tờ (#3007), cả tờ đầu (mũ, tóc: ô đầu 24 x 38): kho không làm vậy với tờ đầu, nhưng ca này kiểm `solidAt` / `blitCropped` ở cả lớp đầu cho `hatCovers`. */
  const cut = (images: LayerImages) =>
    Object.fromEntries(
      Object.entries(images).map(([k, v]) => [
        k,
        toStored(
          v as RawImage,
          FRAME_GRID_LAYERS.has(k as never) ? { w: 40, h: 52 } : { w: 24, h: 38 },
        ),
      ]),
    ) as LayerImages;

  it.each([1, 2, 3, 4])(
    "mũ %i x chín kiểu tóc x 4 hướng: RGBA, dạng chỉ số và dạng cắt lề cùng kết quả với `composeFrame` tham chiếu",
    async (ma) => {
      const { MU_MAU } = await import(script("mu.mjs"));
      const a = anchorsOf(size);
      const S = (Object.values(rig.SIZES) as any[]).find((x) => x.id === size);
      const mau = MU_MAU[ma].map((c: number) => ref.rampOf(c));
      for (const toc of TOC) {
        const images = { ...layersOf(size, "nu"), ...tocCua(toc), hat: muCua(ma) };
        const look = { ...ref.LOOKS.nu, toc, mu: String(ma), muMau: MU_MAU[ma] };
        const base = palettesOf(look);
        const pals = { ...base, hat: { ...base.hat!, main: mau[0], sub: mau[1] } };
        for (const dir of DIRS)
          for (const [anim, f] of [
            ["idle", 0],
            ["walk", 2],
            ["die", 3],
          ] as const) {
            const want = Buffer.from(ref.composeFrame(S, look, dir, anim, f).data);
            for (const im of [images, idx(images), cut(images)]) {
              const got = composeFrame(a, im, pals, dir, anim, f)!;
              if (!Buffer.from(got.data.buffer).equals(want))
                expect.fail(`khác byte: tóc ${toc} ${dir} ${anim} ${f}`);
            }
          }
      }
    },
    30_000,
  );

  it("đồ cài tóc bị mũ xén (#3955): lông chim, quạt, tua trâm không sót mẩu vụn cạnh đầu; hai bím dài, và tóc không đội mũ thì giữ nguyên", () => {
    const a = anchorsOf(size);
    const T = a.headTile;
    /** Số điểm tóc ở ba hàng dưới hàng cắt, ngoài bề ngang tóc ôm đầu (14 điểm). */
    const ria = (ma: number, mu: boolean, dir: "down" | "right" = "down") => {
      const [hx, hy] = a.frames.get(dir)!.get("idle")![0]!.head;
      const im = tocCua(ma);
      const hat = { w: T.w, h: T.h * 3, data: new Uint8ClampedArray(T.w * T.h * 12) };
      for (let r = 0; r < 3; r++) hat.data[((r * T.h + T.hairCut - 1) * T.w + T.cx) * 4 + 3] = 255; // mũ giả một điểm: chỉ để bật luật cắt
      const b = composeFrame(a, mu ? { ...im, hat } : im, {}, dir, "idle", 0)!;
      let n = 0;
      for (let y = T.hairCut; y < T.hairCut + 3; y++)
        for (let x = 0; x < T.w; x++)
          if (x < T.cx - 7 || x >= T.cx + 7)
            if (b.data[((hy - T.cy + y) * b.w + hx - T.cx + x) * 4 + 3]) n++;
      return n;
    };
    for (const ma of [34, 42, 51]) {
      expect(ria(ma, false), `tóc ${ma} không mũ`).toBeGreaterThan(5);
      expect(ria(ma, true), `tóc ${ma} đội mũ`).toBe(0);
    }
    // cột viền bắt đầu ở hàng cắt (65, ngang) hoặc thấp hơn (24) phải đi theo mẩu kề bên
    for (const [ma, dir] of [
      [65, "right"],
      [24, "down"],
    ] as const) {
      expect(ria(ma, false, dir), `tóc ${ma} không mũ`).toBeGreaterThan(0);
      expect(ria(ma, true, dir), `tóc ${ma} đội mũ`).toBe(0);
    }
    expect(ria(16, true)).toBe(ria(16, false));
    expect(ria(16, true)).toBeGreaterThan(5);
  });

  it("dải buộc trán (hở đỉnh đầu), mũ chưa tải, hướng không có lớp `hat` và gói cũ thiếu `cat_toc`: tóc vẽ đủ", () => {
    const a = anchorsOf(size);
    const T = a.headTile;
    const toc = { ...layersOf(size, "nu"), ...tocCua(11) };
    const pals = palettesOf(ref.LOOKS.nu);
    const ve = (an: AvatarAnchors, im: LayerImages) =>
      Buffer.from(composeFrame(an, im, pals, "down", "idle", 0)!.data.buffer);
    /** Số điểm đặc phía trên hàng cắt, không tính điểm của mũ. */
    const tren = (b: Buffer, mu?: RawImage) => {
      const [hx, hy] = a.frames.get("down")!.get("idle")![0]!.head;
      let n = 0;
      for (let y = 0; y < T.hairCut; y++)
        for (let x = 0; x < T.w; x++) {
          if (mu && mu.data[(y * T.w + x) * 4 + 3]) continue;
          const fy = hy - T.cy + y;
          const fx = hx - T.cx + x;
          if (fy >= 0 && fx >= 0 && fx < a.frame.w && b[(fy * a.frame.w + fx) * 4 + 3]) n++;
        }
      return n;
    };
    const khong = ve(a, toc);
    expect(tren(khong)).toBeGreaterThan(20); // kiểu 11 có hai quai cao: phép đo có răng
    expect(tren(ve(a, { ...toc, hat: muCua(2) }), muCua(2))).toBe(0);
    // dải buộc trán giả: một hàng ngay dưới hàng cắt
    const dai: RawImage = { w: T.w, h: T.h * 3, data: new Uint8ClampedArray(T.w * T.h * 12) };
    for (let x = 0; x < T.w; x++) dai.data[((T.hairCut + 1) * T.w + x) * 4 + 3] = 255;
    expect(tren(ve(a, { ...toc, hat: dai }))).toBe(tren(khong));
    expect(tren(ve(a, idx({ ...toc, hat: dai })))).toBe(tren(khong));
    expect(tren(ve(a, cut({ ...toc, hat: dai })))).toBe(tren(khong));
    expect(tren(ve(a, cut({ ...toc, hat: muCua(2) })), muCua(2))).toBe(0); // mũ cắt lề vẫn phủ đỉnh đầu
    // có điểm phủ đỉnh đầu nhưng ở hàng của hướng KHÁC: hướng này vẫn không cắt
    const len = (im: LayerImages) =>
      Buffer.from(composeFrame(a, im, pals, "up", "idle", 0)!.data.buffer);
    const truoc = len({ ...toc, hat: dai });
    expect(a.dirs.indexOf("down")).toBe(0);
    dai.data[(1 * T.w + T.cx) * 4 + 3] = 255; // chỉ hàng của `down`
    expect(len({ ...toc, hat: dai }).equals(truoc)).toBe(true);
    expect(ve(a, { ...toc, hat: dai }).equals(khong)).toBe(false);
    const raw = rawAnchors(size);
    delete raw.o_dau.cat_toc;
    const cu = parseAnchors(raw);
    if (!cu.ok) throw new Error(cu.error);
    expect(cu.anchors.headTile.hairCut).toBe(0);
    expect(tren(ve(cu.anchors, { ...toc, hat: muCua(2) }), muCua(2))).toBeGreaterThan(0);
    const kh = rawAnchors(size);
    kh.thu_tu_lop.down = kh.thu_tu_lop.down.filter((n: string) => n !== "hat");
    const k = parseAnchors(kh);
    if (!k.ok) throw new Error(k.error);
    expect(ve(k.anchors, { ...toc, hat: muCua(2) }).equals(khong)).toBe(true);
  });
});

describe("áo bào theo TÊN MÓN == khung của bản tham chiếu (từng byte): tờ của `dong-goi-ao.ts` + màu `OUTFIT_ITEM_COLORS` (#2378)", () => {
  const size = "40x52";
  const AO = Object.keys(OUTFIT_ITEM_COLORS);
  const m = { ...AVATAR_ART_L0, outfitItems: AO };
  let toAo: (id: string, g: "nam" | "nu") => Buffer;
  let png: (b: Buffer) => RawImage;
  beforeAll(async () => {
    toAo = (await import(script("dong-goi-ao.ts"))).toAo;
    png = (await import(script("surface.mjs"))).decodePNG;
  });

  it.each(AO)("%s: mọi hoạt ảnh x mọi khung x 4 hướng, cả hai giới", (id) => {
    const S = (Object.values(rig.SIZES) as any[]).find((x) => x.id === size);
    const r = parseAnchors(rawAnchors(size));
    if (!r.ok) throw new Error(r.error);
    const a = r.anchors;
    for (const g of ["nam", "nu"] as const) {
      const s = { gender: g, look: defaultLook(g), defaults: robeDefaults(id), bac: 1, robe: id };
      expect(layerFilesOf(s, m).outfit).toBe(`outfit-${id}-${g}.png`);
      const images = Object.fromEntries(
        Object.entries({ ...layersOf(size, g), outfit: png(toAo(id, g)) }).map(([k, v]) => [
          k,
          toIndexed(v)!,
        ]),
      ) as LayerImages;
      const [main, sub] = OUTFIT_ITEM_COLORS[id]!.map((c) => ref.rampOf(c));
      const chuan = { ...ref.LOOKS[g], outfit: id, main, sub };
      const pals: LayerPalettes = { ...palettesOf(chuan), outfit: layerPalettesOf(s, m).outfit };
      for (const dir of DIRS)
        for (const [anim, info] of a.anims)
          for (let f = 0; f < info.count; f++) {
            const want = Buffer.from(ref.composeFrame(S, chuan, dir, anim, f).data);
            const got = composeFrame(a, images, pals, dir, anim, f)!;
            if (!Buffer.from(got.data.buffer).equals(want))
              expect.fail(`khác byte ở ${g} ${dir} ${anim} ${f}`);
          }
    }
  });
});
