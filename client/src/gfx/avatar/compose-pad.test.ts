// Lề ô khi ghép nhân vật gói v2: mũi kiếm vươn khỏi khung 40x52 ở động tác mới không được bị cắt thẳng ở mép ô (N báo ở #2987). Đo trên GÓI THẬT trong game
// (65 kiếm x 755 khung x mọi hướng vẽ), bằng chính `composeFrameInto`: số điểm kiếm trong ô có lề phải bằng số điểm khi ghép vào một ô khổng lồ.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { beforeAll, describe, expect, it } from "vitest";
import { AVATAR_FRAME } from "@tien-gioi/shared";
import { parseAnchors, type AvatarAnchors } from "./anchors";
import { composeFrameInto, NO_PAD, paddedCell, type CellPad, type RawImage } from "./compose";
import { composeRowInto, rowFrameCount } from "./row-compose";
import { AVATAR_V2_PAD, AVATAR_V2_PAGE_COLS, AVATAR_PAGE_COLS } from "./avatar-system";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../../..");
const PACK = path.join(ROOT, "client/public/assets/avatar-v2/40x52");
let decodePNG: (b: Buffer) => RawImage;
let A: AvatarAnchors;
const weapons = new Map<string, RawImage>();

beforeAll(async () => {
  decodePNG = (
    (await import(
      fileURLToPath(new URL("../../../scripts/avatar/surface.mjs", import.meta.url))
    )) as {
      decodePNG: typeof decodePNG;
    }
  ).decodePNG;
  const r = parseAnchors(JSON.parse(fs.readFileSync(path.join(PACK, "anchors.json"), "utf8")));
  if (!r.ok) throw new Error(r.error);
  A = r.anchors;
  for (const f of fs.readdirSync(PACK))
    if (/^weapon-.*\.png$/.test(f))
      weapons.set(f.slice(7, -4), decodePNG(fs.readFileSync(path.join(PACK, f))));
});

const blank = (w: number, h: number): RawImage => ({
  w,
  h,
  data: new Uint8ClampedArray(w * h * 4),
});
const opaque = (im: RawImage): number => {
  let n = 0;
  for (let i = 3; i < im.data.length; i += 4) if (im.data[i]! > 0) n++;
  return n;
};
/** Số điểm kiếm đặc của một khung ghép vào ô có lề `pad` (chỉ lớp kiếm). */
function weaponPixels(k: string, dir: string, anim: string, frame: number, pad: CellPad): number {
  const c = paddedCell(A.frame, pad);
  const dst = blank(c.w, c.h);
  const ok = composeFrameInto(
    dst,
    0,
    0,
    A,
    { weapon: weapons.get(k)! },
    {},
    dir as never,
    anim,
    frame,
    pad,
  );
  expect(ok, `${dir}/${anim}/${frame}`).toBe(true);
  return opaque(dst);
}

/** Mọi (hướng, hoạt ảnh, khung) có trong bảng neo, kể cả hướng trái (lật). */
function* allFrames(): Generator<[string, string, number]> {
  for (const dir of [...A.dirs, "left"])
    for (const anim of A.anims.keys()) {
      const n = rowFrameCount(A, dir as never, anim);
      for (let f = 0; f < n; f++) yield [dir, anim, f];
    }
}

const BIG: CellPad = { x: 30, y: 30 };

/** Số cặp (khung x kiếm) mất điểm khi ghép vào ô có lề `pad` so với ô khổng lồ, và số % điểm mất xấu nhất. */
function cuts(pad: CellPad): { cut: number; total: number; worstPct: number } {
  let cut = 0;
  let total = 0;
  let worst = 0;
  for (const [dir, anim, f] of allFrames())
    for (const k of weapons.keys()) {
      total++;
      const ref = weaponPixels(k, dir, anim, f, BIG);
      if (ref === 0) continue;
      const got = weaponPixels(k, dir, anim, f, pad);
      if (got < ref) {
        cut++;
        worst = Math.max(worst, Math.round((100 * (ref - got)) / ref));
      }
    }
  return { cut, total, worstPct: worst };
}

describe("lề ô cho kiếm của gói v2 (#2987)", () => {
  it("gói thật: 65 kiếm, cỡ khung 40x52, tờ kiếm đủ 8 góc", () => {
    expect(weapons.size).toBe(65);
    expect(A.frame).toEqual({ w: AVATAR_FRAME.w, h: AVATAR_FRAME.h });
  });

  it("KHÔNG lề: có kiếm bị cắt ở động tác chiêu (tái hiện lỗi N báo)", () => {
    const r = cuts(NO_PAD);
    expect(r.cut).toBeGreaterThan(5000);
    expect(r.worstPct).toBeGreaterThan(60);
  }, 60_000);

  it("lề của gói v2 (`AVATAR_V2_PAD`): MỌI khung x kiếm x hướng (kể cả hướng trái) đều đủ điểm, không điểm kiếm nào bị cắt", () => {
    expect(cuts(AVATAR_V2_PAD)).toMatchObject({ cut: 0 });
  }, 60_000);

  it("lề vừa khít: bớt một điểm ảnh ở lề ngang HOẶC dọc là có kiếm bị cắt (lề không phình thừa, bộ nhớ trang là chi phí thật)", () => {
    expect(cuts({ x: AVATAR_V2_PAD.x - 1, y: AVATAR_V2_PAD.y }).cut).toBeGreaterThan(0);
    expect(cuts({ x: AVATAR_V2_PAD.x, y: AVATAR_V2_PAD.y - 1 }).cut).toBeGreaterThan(0);
  }, 60_000);
});

describe("ghép có lề: tóc và mũ không thòng xuống dưới mặt đất (#3937)", () => {
  /** Ghép riêng các lớp ô đầu của một khung: [số điểm trong khung gốc, số điểm trong lề dưới]. */
  const dau = (images: Record<string, RawImage>, dir: string, anim: string, f: number) => {
    const pad = AVATAR_V2_PAD;
    const c = paddedCell(A.frame, pad);
    const b = blank(c.w, c.h);
    composeFrameInto(b, 0, 0, A, images, {}, dir as never, anim, f, pad);
    const day = (pad.y + A.frame.h) * c.w * 4;
    return [
      opaque({ ...b, data: b.data.slice(0, day) }),
      opaque({ ...b, data: b.data.slice(day) }),
    ] as const;
  };
  it("mọi tóc, mũ ở mọi khung gục: lề dưới trống, tóc trong khung vẫn còn", () => {
    const ten = fs.readdirSync(PACK).filter((f) => /^(hair|hat)-.*\.png$/.test(f));
    expect(ten.length).toBeGreaterThan(100);
    const lop = (f: string) =>
      f.startsWith("hat") ? "hat" : f.includes("back") ? "hairBack" : "hairFront";
    const thong: string[] = [];
    for (const f of ten) {
      const im = decodePNG(fs.readFileSync(path.join(PACK, f)));
      for (let k = 0; k < rowFrameCount(A, "down", "die"); k++) {
        const [tren, duoi] = dau({ [lop(f)]: im }, "down", "die", k);
        if (duoi > 0) thong.push(`${f} khung ${k}: ${duoi}`);
        if (f === "hair-1-back.png") expect(tren, `khung ${k}`).toBeGreaterThan(50);
      }
    }
    expect(thong).toEqual([]);
  }, 30_000);
});

describe("ghép có lề: không đổi gì ở phần thân", () => {
  it("vùng giữa ô có lề GIỐNG TỪNG BYTE ô không lề cho lớp thân (tâm ô trùng tâm khung nên độ lệch sprite không đổi), cả hướng phải lẫn trái", () => {
    const body = decodePNG(fs.readFileSync(path.join(PACK, "body-nam.png")));
    const pad = AVATAR_V2_PAD;
    const c = paddedCell(A.frame, pad);
    for (const dir of ["down", "right", "left", "up"])
      for (const anim of ["idle", "walk", "slash"]) {
        const a = blank(A.frame.w, A.frame.h);
        const b = blank(c.w, c.h);
        expect(composeFrameInto(a, 0, 0, A, { body }, {}, dir as never, anim, 1)).toBe(true);
        composeFrameInto(b, 0, 0, A, { body }, {}, dir as never, anim, 1, pad);
        for (let y = 0; y < A.frame.h; y++)
          for (let x = 0; x < A.frame.w; x++) {
            const i = (y * A.frame.w + x) * 4;
            const j = ((y + pad.y) * c.w + (x + pad.x)) * 4;
            expect([...b.data.slice(j, j + 4)], `${dir}/${anim} (${x},${y})`).toEqual([
              ...a.data.slice(i, i + 4),
            ]);
          }
        expect(opaque(b), `${dir}/${anim}: lớp thân không tràn ra lề`).toBe(opaque(a));
      }
  });

  it("composeRowInto xếp các khung cách nhau đúng bề rộng ô có lề, không đè nhau", () => {
    const pad = AVATAR_V2_PAD;
    const c = paddedCell(A.frame, pad);
    const n = rowFrameCount(A, "right", "slash");
    const dst = blank(n * c.w, c.h);
    expect(
      composeRowInto(dst, 0, 0, A, { weapon: weapons.get("1")! }, {}, "right", "slash", pad),
    ).toBe(n);
    // từng khung ghép riêng vào một ô rồi đặt vào đúng chỗ phải trùng hàng ghép một lượt
    for (let f = 0; f < n; f++) {
      const one = blank(c.w, c.h);
      composeFrameInto(one, 0, 0, A, { weapon: weapons.get("1")! }, {}, "right", "slash", f, pad);
      for (let y = 0; y < c.h; y++)
        for (let x = 0; x < c.w; x++) {
          const i = (y * c.w + x) * 4 + 3;
          const j = (y * dst.w + f * c.w + x) * 4 + 3;
          expect(dst.data[j], `khung ${f} (${x},${y})`).toBe(one.data[i]);
        }
    }
  });
});

describe("cỡ ô và trang của gói v2", () => {
  it("ô 62 x 68; trang 16 cột (992 px, vẫn <= 1024 như bản 1) nặng 2,06 MiB mỗi trang, chứa hàng dài nhất của gói (10 khung)", () => {
    const c = paddedCell(A.frame, AVATAR_V2_PAD);
    expect(c).toEqual({ w: 62, h: 68 });
    expect(c.w * AVATAR_V2_PAGE_COLS).toBeLessThanOrEqual(1024);
    const longest = Math.max(...[...A.anims.keys()].map((n) => rowFrameCount(A, "right", n)));
    expect(longest).toBeLessThanOrEqual(AVATAR_V2_PAGE_COLS);
    const v2 = c.w * AVATAR_V2_PAGE_COLS * c.h * 8 * 4;
    const v1 = A.frame.w * AVATAR_PAGE_COLS * A.frame.h * 8 * 4;
    expect(v2 / 1048576).toBeCloseTo(2.06, 2);
    expect(v2 / v1).toBeLessThan(1.4); // so với bản 1: không phải 2,1 lần như giữ nguyên 25 cột
  });
});

it("vũ khí CHỜ DUYỆT (chưa vào gói) cũng nằm trọn trong lề ô: tick là đóng gói được ngay", async () => {
  const goi = (f: string) =>
    fileURLToPath(new URL(`../../../scripts/avatar/${f}`, import.meta.url));
  const { toKiem } = (await import(goi("goi-v2.mjs"))) as { toKiem: (m: string) => { toPNG(): Buffer } }; // prettier-ignore
  const cho = new Set<string>();
  let thay = 0; // số tờ vũ khí quét được
  const goc = path.join(ROOT, "docs/art/ngoai-hinh");
  for (const lo of fs.readdirSync(goc).filter((d) => /^lo-\d+$/.test(d)))
    for (const f of fs.readdirSync(path.join(goc, lo, "40x52"))) {
      const m = /^weapon-(.+)\.png$/.exec(f);
      if (m) thay++;
      if (m && !weapons.has(m[1]!)) cho.add(m[1]!);
    }
  const loi: string[] = [];
  const cu = new Map(weapons);
  try {
    for (const m of cho) weapons.set(m, decodePNG(toKiem(m).toPNG()));
    for (const [dir, anim, f] of allFrames())
      for (const m of cho) {
        const mat = weaponPixels(m, dir, anim, f, BIG) - weaponPixels(m, dir, anim, f, AVATAR_V2_PAD); // prettier-ignore
        if (mat) loi.push(`VK-${m} ${dir} ${anim}#${f}: mất ${mat} điểm`);
      }
  } finally {
    weapons.clear();
    for (const [k, v] of cu) weapons.set(k, v);
  }
  // sau mục 116 mọi vũ khí còn lại đã vào gói nên `cho` có thể rỗng; vòng quét thì không được rỗng
  expect(thay).toBeGreaterThan(0);
  expect(loi).toEqual([]);
}, 60000);
