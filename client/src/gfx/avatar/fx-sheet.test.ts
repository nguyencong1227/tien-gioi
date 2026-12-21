// Bộ đọc vệt chiêu bám neo (mục 81 L4 / #2002): `fx-sheet.ts` đọc / kiểm `<anim>.json` + tính ô cắt, chỗ đặt, nhuộm.
// Chạy từ tệp THẬT trong `docs/art/ngoai-hinh/fx/<cỡ>/` (cùng tệp client sẽ tải) nên canh luôn hợp đồng "PNG + bảng" giữa hình của Dev I và bộ đọc của B:
// kích thước tờ, ô có vệt = ô có điểm ảnh đặc, ba sắc quy ước, lề đối xứng.
import fs from "node:fs";
import { fileURLToPath } from "node:url";
import { beforeAll, describe, expect, it } from "vitest";
import { AVATAR_ANIMS, CAST_POSES, castStateOf } from "@tien-gioi/shared";
import { rampOf, type Ramp } from "./dye";
import { FX_SHEET_VERSION, fxDrawOf, fxTintMap, parseFxSheet, recolorFx } from "./fx-sheet";

const repo = (rel: string) => fileURLToPath(new URL(`../../../../${rel}`, import.meta.url));
let surf: any;
beforeAll(async () => {
  surf = await import(repo("client/scripts/avatar/surface.mjs"));
});

const SIZES = ["48x64", "40x52"] as const;
const ANIMS = ["slash", ...CAST_POSES.map(castStateOf)];
const jsonOf = (size: string, anim: string): any =>
  JSON.parse(fs.readFileSync(repo(`docs/art/ngoai-hinh/fx/${size}/${anim}.json`), "utf-8"));
const pngOf = (size: string, anim: string) =>
  surf.decodePNG(fs.readFileSync(repo(`docs/art/ngoai-hinh/fx/${size}/${anim}.png`)));
const okSheet = (raw: unknown) => {
  const r = parseFxSheet(raw);
  if (!r.ok) throw new Error(r.error);
  return r.sheet;
};
const bad = (raw: unknown) => {
  const r = parseFxSheet(raw);
  if (r.ok) throw new Error("đáng lẽ phải bị từ chối");
  return r.error;
};
/** Bản sao sâu để mỗi ca tự sửa một chỗ. */
const clone = (o: unknown): any => JSON.parse(JSON.stringify(o));

describe("fx-sheet: tệp thật của Dev I", () => {
  it("đủ sáu tư thế x hai cỡ, tất cả đọc được và khớp bảng hoạt ảnh của thân", () => {
    for (const size of SIZES)
      for (const anim of ANIMS) {
        const s = okSheet(jsonOf(size, anim));
        expect(s.anim).toBe(anim);
        expect(s.version).toBe(FX_SHEET_VERSION);
        const def = AVATAR_ANIMS.find((d) => d.state === anim)!;
        expect(s.frameCount).toBe(def.frames);
        expect(s.dirs).toEqual(["down", "right", "up"]);
        const [w, h] = size.split("x").map(Number);
        expect(s.body).toEqual({ w, h });
        // lề đối xứng, ô = khung thân + 2 lề, tờ = số khung x số hướng ô
        expect(s.cell).toEqual({ w: w! + 2 * s.margin.x, h: h! + 2 * s.margin.y });
        expect(s.sheet).toEqual({ w: s.frameCount * s.cell.w, h: 3 * s.cell.h });
      }
  });

  it("tờ PNG đúng cỡ mô tả; ô có vệt (co_vet) = ô có điểm ảnh đặc; chỉ ba sắc quy ước, alpha 0 / 255", () => {
    for (const size of SIZES)
      for (const anim of ANIMS) {
        const s = okSheet(jsonOf(size, anim));
        const img = pngOf(size, anim);
        expect([img.w, img.h]).toEqual([s.sheet.w, s.sheet.h]);
        const px = new Set<number>(s.tints);
        for (let row = 0; row < s.dirs.length; row++)
          for (let f = 0; f < s.frameCount; f++) {
            // Gom vi phạm vào bộ đếm (gọi `expect` từng điểm ảnh làm ca chậm cả chục giây), khẳng định MỘT lần mỗi ô.
            let solid = 0;
            let badAlpha = 0;
            let foreign = 0;
            for (let y = 0; y < s.cell.h; y++)
              for (let x = 0; x < s.cell.w; x++) {
                const i = ((row * s.cell.h + y) * img.w + f * s.cell.w + x) * 4;
                const a = img.data[i + 3]!;
                if (a !== 0 && a !== 255) badAlpha++;
                if (a !== 255) continue;
                solid++;
                if (!px.has((img.data[i]! << 16) | (img.data[i + 1]! << 8) | img.data[i + 2]!))
                  foreign++;
              }
            const where = `${size}/${anim} ${s.dirs[row]}[${f}]`;
            expect(badAlpha, `${where}: alpha lạ`).toBe(0);
            expect(foreign, `${where}: màu lạ`).toBe(0);
            const cell = s.cells.get(s.dirs[row]!)![f]!;
            expect(solid > 0, where).toBe(cell.trail);
          }
      }
  });

  it("mỗi tư thế có ít nhất một khung có vệt ở mọi hướng; hai tư thế quầng tay mang `tay` ở khung có vệt", () => {
    for (const size of SIZES)
      for (const anim of ANIMS) {
        const s = okSheet(jsonOf(size, anim));
        for (const d of s.dirs) {
          const list = s.cells.get(d)!;
          expect(
            list.some((c) => c.trail),
            `${size}/${anim}.${d}`,
          ).toBe(true);
          if (anim === "cast_raise" || anim === "cast_channel")
            for (const c of list) if (c.trail) expect(c.hand).toBeDefined();
        }
      }
  });

  it("nhãn `cung` đọc được (chuỗi tự do) và khớp mô tả của I", () => {
    const slash = okSheet(jsonOf("48x64", "slash"));
    expect(slash.arc.get("right")).toBe("mui_kiem");
    expect(slash.arc.get("down")).toBe("uoc_le");
    expect(okSheet(jsonOf("48x64", "cast_channel")).arc.get("down")).toBe("hai_tay");
    expect(okSheet(jsonOf("48x64", "cast_raise")).arc.get("up")).toBe("tay_trai");
  });
});

describe("fx-sheet: từ chối tệp sai chỗ BẮT BUỘC, dung thứ chỗ phụ", () => {
  const base = () => jsonOf("40x52", "cast_thrust");

  it("không phải đối tượng / thiếu trường / sai kiểu -> { ok: false }, không ném lỗi", () => {
    for (const raw of [null, undefined, 3, "x", [], {}]) expect(parseFxSheet(raw).ok).toBe(false);
    for (const key of [
      "phien_ban",
      "anim",
      "so_khung",
      "huong_ve",
      "khung_than",
      "khung",
      "le",
      "sac",
    ]) {
      const j = clone(base());
      delete j[key];
      bad(j);
    }
  });

  it("phiên bản mới hơn bị từ chối; phiên bản không nguyên / 0 cũng vậy", () => {
    const j = clone(base());
    j.phien_ban = FX_SHEET_VERSION + 1;
    expect(bad(j)).toMatch(/phien_ban/);
    j.phien_ban = 0;
    bad(j);
    j.phien_ban = 1.5;
    bad(j);
  });

  it("số khung lệch bảng hoạt ảnh của thân bị từ chối (vệt phải cùng nhịp với thân)", () => {
    const j = clone(base());
    j.so_khung = 5;
    j.cast_thrust.down.push(clone(j.cast_thrust.down[0]));
    j.cast_thrust.right.push(clone(j.cast_thrust.right[0]));
    j.cast_thrust.up.push(clone(j.cast_thrust.up[0]));
    expect(bad(j)).toMatch(/so_khung/);
  });

  it("số ô sai (thiếu / thừa) hoặc thiếu hướng -> từ chối", () => {
    let j = clone(base());
    j.cast_thrust.down.pop();
    bad(j);
    j = clone(base());
    j.cast_thrust.up.push({ co_vet: false });
    bad(j);
    j = clone(base());
    delete j.cast_thrust.right;
    bad(j);
    j = clone(base());
    delete j.cast_thrust;
    bad(j);
  });

  it("`co_vet` bắt buộc và phải là boolean", () => {
    for (const v of [undefined, 1, "true", null]) {
      const j = clone(base());
      if (v === undefined) delete j.cast_thrust.down[1].co_vet;
      else j.cast_thrust.down[1].co_vet = v;
      bad(j);
    }
  });

  it("hướng lạ / trùng / quá nhiều; `left` không có hàng riêng", () => {
    for (const dirs of [
      [],
      ["left"],
      ["down", "down"],
      ["down", "right", "up", "left"],
      "down",
      ["__proto__"],
    ]) {
      const j = clone(base());
      j.huong_ve = dirs;
      bad(j);
    }
  });

  it("cỡ khung: lề không đối xứng / khung ≠ khung_than + 2 lề / tờ quá lớn -> từ chối", () => {
    let j = clone(base());
    j.khung = [61, 72];
    expect(bad(j)).toMatch(/khung/);
    j = clone(base());
    j.le = [10, 9];
    bad(j);
    j = clone(base());
    j.le = [-1, 10];
    bad(j);
    j = clone(base());
    j.khung_than = [0, 52];
    bad(j);
    j = clone(base());
    j.khung_than = [500, 52];
    j.le = [500, 10];
    j.khung = [1500, 72];
    bad(j);
  });

  it("tờ vượt trần cỡ (64 khung x ô 80 px = 5120 > 4096) bị từ chối, còn 48 khung x 80 px vẫn đọc được", () => {
    const mk = (frames: number) => {
      const cells = (n: number) => Array.from({ length: n }, () => ({ co_vet: true }));
      return {
        phien_ban: 1,
        anim: "cast_moi", // chưa có trong bảng thân nên số khung tự do
        so_khung: frames,
        huong_ve: ["down", "right", "up"],
        khung_than: [80, 52],
        khung: [80, 52],
        le: [0, 0],
        sac: ["#ffffff", "#e6e8ee", "#b8bcc8"],
        cast_moi: { down: cells(frames), right: cells(frames), up: cells(frames) },
      };
    };
    expect(bad(mk(64))).toMatch(/vượt cỡ/);
    expect(okSheet(mk(48)).sheet).toEqual({ w: 48 * 80, h: 3 * 52 });
  });

  it("`sac` phải đúng ba màu '#rrggbb' khác nhau", () => {
    for (const sac of [
      ["#fff", "#e6e8ee", "#b8bcc8"],
      ["#ffffff", "#ffffff", "#b8bcc8"],
      ["#ffffff", "#e6e8ee"],
      "x",
      [1, 2, 3],
    ]) {
      const j = clone(base());
      j.sac = sac;
      bad(j);
    }
    expect(okSheet(base()).tints).toEqual([0xffffff, 0xe6e8ee, 0xb8bcc8]);
  });

  it("`cung` LẠ hoặc vắng KHÔNG làm hỏng tệp (nhãn tự do)", () => {
    const j = clone(base());
    j.cung = { down: "xoay_tron_moi", right: 5, up: "" };
    const s = okSheet(j);
    expect(s.arc.get("down")).toBe("xoay_tron_moi");
    expect(s.arc.has("right")).toBe(false);
    expect(s.arc.has("up")).toBe(false);
    delete j.cung;
    expect(okSheet(j).arc.size).toBe(0);
    j.cung = "không phải đối tượng";
    expect(okSheet(j).arc.size).toBe(0);
  });

  it("`mui_kiem` / `tay` sai dạng chỉ bị bỏ RIÊNG điểm đó, vẫn vẽ vệt", () => {
    const j = clone(jsonOf("40x52", "cast_raise"));
    j.cast_raise.right[1].tay = [1, "x"];
    j.cast_raise.right[1].mui_kiem = [NaN, 3];
    j.cast_raise.right[2].tay = [9999, 0];
    delete j.cast_raise.right[2].mui_kiem;
    const s = okSheet(j);
    const c1 = s.cells.get("right")![1]!;
    expect(c1.trail).toBe(true);
    expect(c1.hand).toBeUndefined();
    expect(c1.tip).toBeUndefined();
    const c2 = s.cells.get("right")![2]!;
    expect(c2.trail).toBe(true);
    expect(c2.hand).toBeUndefined();
    expect(fxDrawOf(s, "right", 1)).not.toBeNull();
  });

  it("tên hoạt ảnh lạ nhưng hợp lệ (chưa có trong bảng thân) vẫn đọc được; tên xấu thì từ chối", () => {
    const j = clone(base());
    j.anim = "cast_moi";
    j.cast_moi = j.cast_thrust;
    delete j.cast_thrust;
    expect(okSheet(j).anim).toBe("cast_moi");
    for (const name of ["", "Cast", "1x", "a".repeat(25), "__proto__", "constructor"]) {
      const k = clone(base());
      k.anim = name;
      bad(k);
    }
  });

  it("khoá lấy từ JSON không bị đổi thành lỗ hổng prototype", () => {
    const j = clone(base());
    j.anim = "constructor";
    expect(parseFxSheet(j).ok).toBe(false);
    const k = JSON.parse(
      JSON.stringify(base()).replace('"cast_thrust":{', '"__proto__":{"x":1},"cast_thrust":{'),
    );
    const s = okSheet(k);
    expect(s.cells.size).toBe(3);
    expect(({} as any).x).toBeUndefined();
  });
});

describe("fx-sheet: fxDrawOf (ô cắt + chỗ đặt + lật)", () => {
  const s = okSheet(jsonOf("40x52", "cast_raise"));

  it("cắt đúng ô theo cột = khung, hàng = hướng; đặt lệch (-lề, -lề) so với khung thân", () => {
    const d = fxDrawOf(s, "right", 1)!;
    expect(d).toMatchObject({
      sx: 1 * 60,
      sy: 1 * 72,
      sw: 60,
      sh: 72,
      ox: -10,
      oy: -10,
      flipX: false,
    });
    expect(fxDrawOf(s, "down", 2)).toMatchObject({ sx: 120, sy: 0, flipX: false });
    expect(fxDrawOf(s, "up", 1)).toMatchObject({ sx: 60, sy: 144, flipX: false });
  });

  it("`left` dùng hàng của `right`, lật ngang, điểm tay được phản chiếu theo khung thân", () => {
    const r = fxDrawOf(s, "right", 1)!;
    const l = fxDrawOf(s, "left", 1)!;
    expect(l).toMatchObject({
      sx: r.sx,
      sy: r.sy,
      sw: r.sw,
      sh: r.sh,
      ox: r.ox,
      oy: r.oy,
      flipX: true,
    });
    expect(l.hand![0]).toBeCloseTo(40 - r.hand![0], 9);
    expect(l.hand![1]).toBe(r.hand![1]);
    expect(r.flipX).toBe(false);
  });

  it("khung không có vệt, khung / hướng ngoài tờ -> null", () => {
    // cast_raise: khung 0 và 3 không có vệt (quầng chỉ ở khung 1-2)
    expect(fxDrawOf(s, "down", 0)).toBeNull();
    expect(fxDrawOf(s, "down", 3)).toBeNull();
    for (const f of [-1, 4, 1.5, NaN, Infinity]) expect(fxDrawOf(s, "down", f)).toBeNull();
    // tờ chỉ có hướng `up` thì `down` không có hàng -> null
    const only = clone(jsonOf("40x52", "cast_raise"));
    only.huong_ve = ["up"];
    delete only.cast_raise.down;
    delete only.cast_raise.right;
    const so = okSheet(only);
    expect(fxDrawOf(so, "down", 1)).toBeNull();
    expect(fxDrawOf(so, "up", 1)).toMatchObject({ sy: 0 });
  });

  it("MỌI ô có vệt của MỌI tư thế x cỡ x 4 hướng đều cho vùng cắt nằm gọn trong tờ", () => {
    for (const size of SIZES)
      for (const anim of ANIMS) {
        const sh = okSheet(jsonOf(size, anim));
        let seen = 0;
        for (const dir of ["down", "up", "left", "right"] as const)
          for (let f = 0; f < sh.frameCount; f++) {
            const d = fxDrawOf(sh, dir, f);
            if (!d) continue;
            seen++;
            expect(d.sx).toBeGreaterThanOrEqual(0);
            expect(d.sy).toBeGreaterThanOrEqual(0);
            expect(d.sx + d.sw).toBeLessThanOrEqual(sh.sheet.w);
            expect(d.sy + d.sh).toBeLessThanOrEqual(sh.sheet.h);
          }
        expect(seen).toBeGreaterThan(0);
      }
  });

  it("vệt hướng `left` là ảnh gương CỦA ĐÚNG vệt hướng `right` quanh tâm khung thân (đối chiếu điểm ảnh)", () => {
    // Lật ô quanh tâm ô; ô đặt lệch (-lề) và lề đối xứng nên tâm ô = tâm khung thân. Kiểm: điểm ảnh đặc nhất ở cột x của ô phải
    // thành cột (cell.w - 1 - x) khi lật, tức vị trí trong khung thân (x - lề) thành (body.w - 1) - (x - lề).
    const sh = okSheet(jsonOf("40x52", "slash"));
    const img = pngOf("40x52", "slash");
    const d = fxDrawOf(sh, "right", 2)!;
    let minX = Infinity;
    let maxX = -Infinity;
    for (let y = 0; y < d.sh; y++)
      for (let x = 0; x < d.sw; x++)
        if (img.data[((d.sy + y) * img.w + d.sx + x) * 4 + 3] === 255) {
          minX = Math.min(minX, x);
          maxX = Math.max(maxX, x);
        }
    expect(Number.isFinite(minX) && Number.isFinite(maxX), "ô phải có điểm ảnh đặc").toBe(true);
    // vệt nằm trong ô và không chạm mép (lề đủ cho lật): sau lật vẫn trong ô
    expect(minX).toBeGreaterThan(0);
    expect(maxX).toBeLessThan(d.sw - 1);
    const flipped = [d.sw - 1 - maxX, d.sw - 1 - minX];
    expect(flipped[0]).toBeGreaterThanOrEqual(0);
    expect(flipped[1]).toBeLessThanOrEqual(d.sw - 1);
    // và vị trí trên khung thân đúng bằng gương qua tâm thân
    const toBody = (x: number) => x + d.ox;
    expect(toBody(flipped[0]!)).toBe(sh.body.w - 1 - toBody(maxX));
  });
});

describe("fx-sheet: nhuộm theo hệ", () => {
  const tints = [0xffffff, 0xe6e8ee, 0xb8bcc8] as const;
  const ramp: Ramp = rampOf(0xd04030);

  it("fxTintMap: ba sắc quy ước -> ba sắc đầu của dải (không dùng sắc mực viền thứ tư)", () => {
    const m = fxTintMap(tints, ramp);
    expect(m.size).toBe(3);
    expect(m.get(0xffffff)).toBe(ramp[0]);
    expect(m.get(0xe6e8ee)).toBe(ramp[1]);
    expect(m.get(0xb8bcc8)).toBe(ramp[2]);
    expect([...m.values()]).not.toContain(ramp[3]);
  });

  it("recolorFx: đổi đúng điểm đặc mang sắc quy ước; trong suốt / bán trong suốt / màu lạ giữ nguyên; alpha không đổi", () => {
    const px = (r: number, g: number, b: number, a: number) => [r, g, b, a];
    const data = new Uint8ClampedArray([
      ...px(0xff, 0xff, 0xff, 255), // sắc 1 -> ramp[0]
      ...px(0xe6, 0xe8, 0xee, 255), // sắc 2 -> ramp[1]
      ...px(0xb8, 0xbc, 0xc8, 255), // sắc 3 -> ramp[2]
      ...px(0xff, 0xff, 0xff, 0), // trong suốt: giữ
      ...px(0xff, 0xff, 0xff, 128), // bán trong suốt: giữ
      ...px(0xff, 0xff, 0xfe, 255), // lệch 1 đơn vị: màu lạ, giữ
    ]);
    const before = Uint8ClampedArray.from(data);
    expect(recolorFx(data, tints, ramp)).toBe(3);
    const rgb = (i: number) => (data[i * 4]! << 16) | (data[i * 4 + 1]! << 8) | data[i * 4 + 2]!;
    expect(rgb(0)).toBe(ramp[0]);
    expect(rgb(1)).toBe(ramp[1]);
    expect(rgb(2)).toBe(ramp[2]);
    for (const i of [3, 4, 5])
      expect([...data.slice(i * 4, i * 4 + 4)]).toEqual([...before.slice(i * 4, i * 4 + 4)]);
    for (let i = 0; i < 6; i++) expect(data[i * 4 + 3]).toBe(before[i * 4 + 3]);
  });

  it("nhuộm cả tờ THẬT: mọi điểm đặc đổi sang đúng một trong ba sắc hệ, alpha y nguyên, không còn sắc trắng quy ước", () => {
    const sh = okSheet(jsonOf("48x64", "slash"));
    const img = pngOf("48x64", "slash");
    const data = Uint8ClampedArray.from(img.data);
    const solid = img.data.filter(
      (_: number, i: number) => i % 4 === 3 && img.data[i] === 255,
    ).length;
    expect(recolorFx(data, sh.tints, ramp)).toBe(solid);
    const allowed = new Set<number>([ramp[0], ramp[1], ramp[2]]);
    for (let i = 0; i < data.length; i += 4) {
      expect(data[i + 3]).toBe(img.data[i + 3]);
      if (data[i + 3] === 255)
        expect(allowed.has((data[i]! << 16) | (data[i + 1]! << 8) | data[i + 2]!)).toBe(true);
    }
  });
});
