// Nhuộm lớp nhân vật (mục 81, L2): `dye.ts` (rampOf + recolor) và `palettes.ts` (bảng màu gốc) phải khớp TỪNG BYTE với bộ ghép tham chiếu của I
// (`client/scripts/avatar/compose.mjs`), vì PNG lớp do I sinh và bộ ghép của client nhuộm lại đúng như bản tham chiếu đã duyệt.
import {
  DYE_COLOR_COUNT,
  EYE_COLOR_COUNT,
  HAIR_COLOR_COUNT,
  SKIN_TONE_COUNT,
  type Look,
} from "@tien-gioi/shared";
import { fileURLToPath } from "node:url";
import { beforeAll, describe, expect, it } from "vitest";
import {
  DYE_SLOTS,
  FIXED_RAMPS,
  MARKER_RAMPS,
  mixRgb,
  rampOf,
  recolor,
  type DyePalette,
  type Ramp,
} from "./dye";
import { DYE_PALETTE, dyePaletteOf, EYE_COLORS, HAIR_COLORS, SKIN_TONES } from "./palettes";

// Các tệp .mjs của I không có kiểu: nạp động bằng đường dẫn (kiểu `any`), cùng cách các test khác của client đọc `client/scripts`.
const scriptPath = (name: string) =>
  fileURLToPath(new URL(`../../../scripts/avatar/${name}`, import.meta.url));
let compose: any;
let layers: any;
let rig: any;
let gen: any;
let surf: any;
beforeAll(async () => {
  compose = await import(scriptPath("compose.mjs"));
  layers = await import(scriptPath("layers.mjs"));
  rig = await import(scriptPath("rig.mjs"));
  gen = await import(scriptPath("gen-avatar.mjs"));
  surf = await import(scriptPath("surface.mjs"));
});

const rgbaOf = (hex: number, a = 255) => [(hex >> 16) & 255, (hex >> 8) & 255, hex & 255, a];
const pixels = (...px: number[][]) => new Uint8ClampedArray(px.flat());

describe("rampOf: dải bốn sắc sinh từ một màu gốc", () => {
  it("khớp compose.mjs với mọi màu trong bảng + 3000 màu ngẫu nhiên (seed cố định)", () => {
    const all = [...SKIN_TONES, ...EYE_COLORS, ...HAIR_COLORS, ...DYE_PALETTE, 0x000000, 0xffffff];
    let s = 12345;
    for (let i = 0; i < 3000; i++) {
      s = (Math.imul(s, 1103515245) + 12345) >>> 0;
      all.push(s & 0xffffff);
    }
    for (const c of all) expect(rampOf(c), c.toString(16)).toEqual(compose.rampOf(c));
  });

  it("sắc thứ hai là màu gốc, ba sắc kia là trộn theo hằng của quy ước (làm tròn từng kênh)", () => {
    expect(rampOf(0x2f5fa8)).toEqual([
      mixRgb(0x2f5fa8, 0xfff8e8, 0.42),
      0x2f5fa8,
      mixRgb(0x2f5fa8, 0x1a1830, 0.34),
      mixRgb(0x2f5fa8, 0x0c0a1c, 0.72),
    ]);
    expect(mixRgb(0x000000, 0xffffff, 0.5)).toBe(0x808080); // 127,5 làm tròn lên
    expect(mixRgb(0x123456, 0xabcdef, 0)).toBe(0x123456);
    expect(mixRgb(0x123456, 0xabcdef, 1)).toBe(0xabcdef);
  });

  it("số lạ không ném lỗi: cắt về 24 bit", () => {
    expect(rampOf(0x1ff2f5fa8)[1]).toBe(0xf2f5fa8 & 0xffffff);
    expect(() => rampOf(Number.NaN)).not.toThrow();
    expect(() => rampOf(-1)).not.toThrow();
  });
});

describe("bảng màu quy ước khớp layers.mjs", () => {
  it("năm dải đổi được và năm dải cố định giống MARKER của I (so từng màu)", () => {
    const R = layers.RAMP;
    const M = layers.MARKER;
    const slotOf = { main: R.MAIN, sub: R.SUB, skin: R.SKIN, hair: R.HAIR, eye: R.EYE } as const;
    for (const slot of DYE_SLOTS) expect(MARKER_RAMPS[slot], slot).toEqual(M[slotOf[slot]]);
    expect(FIXED_RAMPS).toEqual([R.STEEL, R.WHITE, R.GOLD, R.GRIP, R.LIP].map((r) => M[r]));
  });

  it("20 màu quy ước đôi một khác nhau và không trùng dải cố định (so khớp chính xác không nhầm)", () => {
    const all = [...DYE_SLOTS.flatMap((s) => [...MARKER_RAMPS[s]]), ...FIXED_RAMPS.flat()];
    expect(new Set(all).size).toBe(all.length);
  });
});

describe("recolor: thay màu quy ước bằng so khớp CHÍNH XÁC", () => {
  const pal: DyePalette = { main: [0x111111, 0x222222, 0x333333, 0x444444] };

  it("đổi đủ bốn sắc của dải có trong bảng, giữ alpha, trả số điểm đã đổi", () => {
    const d = pixels(...MARKER_RAMPS.main.map((c) => rgbaOf(c)));
    expect(recolor(d, pal)).toBe(4);
    expect([...d]).toEqual([
      0x11, 0x11, 0x11, 255, 0x22, 0x22, 0x22, 255, 0x33, 0x33, 0x33, 255, 0x44, 0x44, 0x44, 255,
    ]);
  });

  it("dải vắng khỏi bảng, dải cố định, màu lạ (lệch 1 đơn vị), điểm trong suốt / bán trong suốt: giữ nguyên", () => {
    const keep = [
      rgbaOf(MARKER_RAMPS.sub[1]!), // dải phụ nhưng bảng không có `sub`
      rgbaOf(FIXED_RAMPS[0]![1]!), // thép
      rgbaOf(MARKER_RAMPS.main[1]! + 1), // lệch 1 đơn vị kênh lam
      rgbaOf(MARKER_RAMPS.main[1]!, 0), // đúng màu nhưng trong suốt hẳn
      rgbaOf(MARKER_RAMPS.main[1]!, 128), // đúng màu nhưng bán trong suốt
      rgbaOf(MARKER_RAMPS.main[1]!, 254),
    ];
    const d = pixels(...keep);
    const before = [...d];
    expect(recolor(d, pal)).toBe(0);
    expect([...d]).toEqual(before);
  });

  it("bảng rỗng không đổi gì; bảng đồng nhất (chính màu quy ước) không đổi byte nào", () => {
    const d = pixels(...DYE_SLOTS.flatMap((s) => MARKER_RAMPS[s].map((c) => rgbaOf(c))));
    const before = [...d];
    expect(recolor(d, {})).toBe(0);
    expect(recolor(d, MARKER_RAMPS)).toBe(20);
    expect([...d]).toEqual(before);
  });

  it("chỉ đọc điểm gốc một lần: màu thật trùng màu quy ước KHÁC không bị đổi thêm lần nữa", () => {
    // main.gốc -> chính màu quy ước của dải phụ; nếu nhuộm hai lượt thì điểm này sẽ bị đổi sang màu của `sub`.
    const d = pixels(rgbaOf(MARKER_RAMPS.main[1]!));
    recolor(d, {
      main: [0, MARKER_RAMPS.sub[0]!, 0, 0],
      sub: [0xaa0000, 0xbb0000, 0xcc0000, 0xdd0000],
    });
    expect([...d]).toEqual(rgbaOf(MARKER_RAMPS.sub[0]!));
  });

  it("chạy được trên Uint8Array và trên bộ đệm có phần dư (độ dài không chia hết cho 4)", () => {
    const d = new Uint8Array([...rgbaOf(MARKER_RAMPS.main[0]!), 1, 2, 3]);
    expect(recolor(d, pal)).toBe(1);
    expect([...d.slice(0, 4)]).toEqual([0x11, 0x11, 0x11, 255]);
    expect([...d.slice(4)]).toEqual([1, 2, 3]);
  });
});

describe("ghép từng lớp bằng recolor == khung đã ghép của bản tham chiếu (từng byte)", () => {
  type Img = { w: number; h: number; data: Uint8Array };

  /** Bảng của lớp, giống `palette()` của compose.mjs (hài dùng `look.boots` làm màu chính, màu phụ xám nhạt). */
  const paletteOf = (look: any, layer: string): DyePalette => ({
    skin: look.skin,
    hair: look.hair,
    eye: look.eye,
    main: layer === "boots" ? look.boots : look.main,
    sub: layer === "boots" ? compose.rampOf(0xd8dce6) : look.sub,
  });

  /** Cách bộ ghép của client sẽ làm: tô lớp bằng màu quy ước rồi `recolor`, đặt theo neo, lật cả khung khi hướng trái. */
  function composeByDye(S: any, look: any, dir: string, anim: string, f: number) {
    const src = dir === "left" ? "right" : dir;
    const { parts, order } = compose.frameLayers(S, look, src, anim, f);
    const out = new surf.Surface(S.W, S.H);
    let changed = 0;
    for (const name of order) {
      const p = parts[name];
      const marker = p.layer.paint() as Img; // màu quy ước (đúng thứ nằm trong PNG lớp)
      changed += recolor(new Uint8ClampedArray(marker.data.buffer), paletteOf(look, name));
      out.blit(marker, p.x, p.y);
    }
    return { img: (dir === "left" ? out.flipX() : out) as Img, changed };
  }

  it.each(["nam", "nu"])("%s: mọi khung idle / walk / slash x 4 hướng x hai cỡ khung", (g) => {
    let frames = 0;
    for (const S of Object.values(rig.SIZES) as any[])
      for (const dir of [...gen.DRAWN_DIRS, "left"])
        for (const [anim, n] of Object.entries(rig.ANIMS))
          for (let f = 0; f < (n as number); f++) {
            const want = compose.composeFrame(S, compose.LOOKS[g], dir, anim, f) as Img;
            const { img, changed } = composeByDye(S, compose.LOOKS[g], dir, anim, f);
            expect(
              changed,
              `${S.id} ${dir} ${anim} ${f}: không có điểm nào được nhuộm`,
            ).toBeGreaterThan(0);
            expect(
              Buffer.from(img.data).equals(Buffer.from(want.data)),
              `${S.id} ${g} ${dir} ${anim} ${f}`,
            ).toBe(true);
            frames++;
          }
    expect(frames).toBe(2 * 4 * (4 + 6 + 5));
  });

  it("không nhuộm thì khung ra màu quy ước (chứng minh so sánh trên không rỗng tuếch)", () => {
    const S = (Object.values(rig.SIZES) as any[])[0];
    const want = compose.composeFrame(S, compose.LOOKS.nam, "down", "idle", 0) as Img;
    const { parts, order } = compose.frameLayers(S, compose.LOOKS.nam, "down", "idle", 0);
    const raw = new surf.Surface(S.W, S.H);
    for (const name of order) raw.blit(parts[name].layer.paint(), parts[name].x, parts[name].y);
    expect(Buffer.from(raw.data).equals(Buffer.from(want.data))).toBe(false);
  });
});

describe("palettes: bảng màu gốc", () => {
  it("số mục khớp hằng của shared (chỉ số hợp lệ nào cũng có màu)", () => {
    // tông da: bảng client được đi TRƯỚC `shared/` (bốn tông 8..11 chờ duyệt, #2830), không được thiếu
    expect(SKIN_TONES.length).toBeGreaterThanOrEqual(SKIN_TONE_COUNT);
    expect(SKIN_TONES).toHaveLength(12);
    expect(EYE_COLORS).toHaveLength(EYE_COLOR_COUNT);
    expect(HAIR_COLORS).toHaveLength(HAIR_COLOR_COUNT);
    expect(DYE_PALETTE).toHaveLength(DYE_COLOR_COUNT);
  });

  const luma = (c: number) =>
    0.299 * ((c >> 16) & 255) + 0.587 * ((c >> 8) & 255) + 0.114 * (c & 255);
  const tables = { SKIN_TONES, EYE_COLORS, HAIR_COLORS, DYE_PALETTE };

  it.each(Object.entries(tables))(
    "%s: màu là số 24 bit, không trùng nhau, dải sáng > gốc > tối > mực (bốn sắc tách được bằng mắt: chênh độ sáng > 4/255)",
    (_n, t) => {
      expect(new Set(t).size).toBe(t.length);
      for (const c of t) {
        expect(Number.isInteger(c) && c >= 0 && c <= 0xffffff).toBe(true);
        const r = rampOf(c);
        for (let i = 0; i < 3; i++)
          expect(luma(r[i]!) - luma(r[i + 1]!), `${c.toString(16)} sắc ${i}`).toBeGreaterThan(4);
        expect(new Set(r).size).toBe(4);
      }
    },
  );

  it("màu nhuộm không trùng màu quy ước nào (nhuộm xong không bị coi là chưa nhuộm)", () => {
    const markers = new Set([
      ...DYE_SLOTS.flatMap((s) => [...MARKER_RAMPS[s]]),
      ...FIXED_RAMPS.flat(),
    ]);
    for (const c of [...SKIN_TONES, ...EYE_COLORS, ...HAIR_COLORS, ...DYE_PALETTE])
      for (const r of rampOf(c)) expect(markers.has(r), r.toString(16)).toBe(false);
  });
});

describe("dyePaletteOf", () => {
  const look = (o: Partial<Look> = {}) => ({
    skin: 0,
    eyeColor: 0,
    hairColor: 0,
    dyeA: 0,
    dyeB: 0,
    ...o,
  });
  const def = { main: 0xc9d6e6, sub: 0x2f5fa8 };

  it("ô chỉ số lấy đúng dải của bảng; dyeA / dyeB = 0 lấy màu mặc định của lớp", () => {
    const p = dyePaletteOf(look({ skin: 3, eyeColor: 4, hairColor: 11 }), def);
    expect(p.skin).toEqual(rampOf(SKIN_TONES[3]!));
    expect(p.eye).toEqual(rampOf(EYE_COLORS[4]!));
    expect(p.hair).toEqual(rampOf(HAIR_COLORS[11]!));
    expect(p.main).toEqual(rampOf(def.main));
    expect(p.sub).toEqual(rampOf(def.sub));
  });

  it("dyeA / dyeB 1..16 là chỉ số bảng nhuộm cộng một", () => {
    const p = dyePaletteOf(look({ dyeA: 1, dyeB: 16 }), def);
    expect(p.main).toEqual(rampOf(DYE_PALETTE[0]!));
    expect(p.sub).toEqual(rampOf(DYE_PALETTE[15]!));
  });

  it("giá trị lạ (ngoài bảng, âm, số lẻ, NaN, không phải số) không ném lỗi và về màu mặc định", () => {
    const bad = [
      -1,
      1.5,
      Number.NaN,
      Number.POSITIVE_INFINITY,
      99,
      "3" as unknown as number,
      null as unknown as number,
    ];
    for (const v of bad) {
      const p = dyePaletteOf(look({ skin: v, eyeColor: v, hairColor: v, dyeA: v, dyeB: v }), def);
      expect(p.skin).toEqual(rampOf(SKIN_TONES[0]!));
      expect(p.eye).toEqual(rampOf(EYE_COLORS[0]!));
      expect(p.hair).toEqual(rampOf(HAIR_COLORS[0]!));
      expect(p.main).toEqual(rampOf(def.main));
      expect(p.sub).toEqual(rampOf(def.sub));
    }
    // 17 = ngay sau bảng nhuộm; 8 = ngay sau bảng da
    expect(dyePaletteOf(look({ dyeA: 17, skin: SKIN_TONE_COUNT }), def).main).toEqual(
      rampOf(def.main),
    );
  });

  it("nhuộm thật: bảng của `dyePaletteOf` đưa lớp quy ước về đúng màu của người chơi", () => {
    const d = pixels(
      rgbaOf(MARKER_RAMPS.skin[1]!),
      rgbaOf(MARKER_RAMPS.hair[2]!),
      rgbaOf(MARKER_RAMPS.eye[0]!),
      rgbaOf(MARKER_RAMPS.main[3]!),
      rgbaOf(MARKER_RAMPS.sub[1]!),
    );
    recolor(d, dyePaletteOf(look({ skin: 5, hairColor: 7, eyeColor: 2, dyeA: 12, dyeB: 3 }), def));
    const px = (i: number) => (d[i * 4]! << 16) | (d[i * 4 + 1]! << 8) | d[i * 4 + 2]!;
    const ramp = (c: number, i: number): Ramp[number] => rampOf(c)[i]!;
    expect(px(0)).toBe(ramp(SKIN_TONES[5]!, 1));
    expect(px(1)).toBe(ramp(HAIR_COLORS[7]!, 2));
    expect(px(2)).toBe(ramp(EYE_COLORS[2]!, 0));
    expect(px(3)).toBe(ramp(DYE_PALETTE[11]!, 3));
    expect(px(4)).toBe(ramp(DYE_PALETTE[2]!, 1));
  });
});
