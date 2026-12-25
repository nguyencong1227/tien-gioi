// Bảng neo v2 (QUYET_DINH_M3 mục 108.3): ba trường TÙY CHỌN mỗi khung (`doi`, `huong`, `lech_vet`) cho động tác ra chiêu cử động cả người; bản 1 chạy y như cũ.
import fs from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { ANCHORS_VERSION, frameShift, parseAnchors, type AvatarAnchors } from "./anchors";
import { composeFrame, type RawImage } from "./compose";

const rawOf = () =>
  JSON.parse(
    fs.readFileSync(
      fileURLToPath(new URL("../../../public/assets/avatar/40x52/anchors.json", import.meta.url)),
      "utf8",
    ),
  );
const ok = (raw: unknown): AvatarAnchors => {
  const r = parseAnchors(raw);
  if (!r.ok) throw new Error(r.error);
  return r.anchors;
};
const frame0 = (raw: any, d = "down", anim = "idle", i = 0) => raw.khung_hinh[d][anim][i];

describe("anchors v2: trường tuỳ chọn", () => {
  it("bộ ghép hiểu phiên bản 2; gói v1 hiện tại (không có ba trường) đọc ra KHÔNG có shift / facing / trailOffset", () => {
    expect(ANCHORS_VERSION).toBe(2);
    const a = ok(rawOf());
    let n = 0;
    for (const byAnim of a.frames.values())
      for (const list of byAnim.values())
        for (const f of list) {
          expect(f.shift).toBeUndefined();
          expect(f.facing).toBeUndefined();
          expect(f.trailOffset).toBeUndefined();
          n++;
        }
    expect(n).toBeGreaterThan(100);
  });

  it("đọc `doi` [dx, dy, cao], `huong`, `lech_vet` (bản 2 và cả bản 1 có trường thừa, vì trường tuỳ chọn)", () => {
    for (const ver of [1, 2]) {
      const raw = rawOf();
      raw.phien_ban = ver;
      Object.assign(frame0(raw, "right", "slash", 2), {
        doi: [3, -2, 5],
        huong: "up",
        lech_vet: [-4, 1],
      });
      const f = ok(raw).frames.get("right")!.get("slash")![2]!;
      expect(f.shift).toEqual({ x: 3, y: -2, lift: 5 });
      expect(f.facing).toBe("up");
      expect(f.trailOffset).toEqual([-4, 1]);
    }
  });

  const bad = (name: string, patch: Record<string, unknown>, want: RegExp) =>
    it(`từ chối: ${name}`, () => {
      const raw = rawOf();
      Object.assign(frame0(raw), patch);
      const r = parseAnchors(raw);
      expect(r.ok).toBe(false);
      if (!r.ok) expect(r.error).toMatch(want);
    });
  bad("`doi` thiếu phần tử", { doi: [1, 2] }, /doi/);
  bad("`doi` thừa phần tử", { doi: [1, 2, 3, 4] }, /doi/);
  bad("`doi` không phải số nguyên", { doi: [1.5, 2, 3] }, /doi/);
  bad("`doi` quá lớn", { doi: [999, 0, 0] }, /doi/);
  bad("`doi` có phần rời đất âm", { doi: [0, 0, -1] }, /doi/);
  bad("`doi` không phải mảng", { doi: "3,4,5" }, /doi/);
  bad("`huong` ngoài `huong_ve` (left là gương, không phải hàng)", { huong: "left" }, /huong/);
  bad("`huong` lạ", { huong: "constructor" }, /huong/);
  bad("`huong` không phải chuỗi", { huong: 2 }, /huong/);
  bad("`lech_vet` sai dạng", { lech_vet: [1] }, /lech_vet/);
  bad("`lech_vet` không phải số nguyên", { lech_vet: [1, "a"] }, /lech_vet/);

  it("`huong` chỉ nhận hướng CÓ trong `huong_ve` của chính tệp (tệp chỉ có hai hàng thì hướng thứ ba bị từ chối)", () => {
    const raw = rawOf();
    raw.huong_ve = ["down", "right"];
    delete raw.khung_hinh.up;
    delete raw.thu_tu_lop.up;
    Object.assign(frame0(raw), { huong: "up" });
    expect(parseAnchors(raw).ok).toBe(false);
    Object.assign(frame0(raw), { huong: "right" });
    expect(parseAnchors(raw).ok).toBe(true);
  });
});

describe("frameShift", () => {
  const a = () => {
    const raw = rawOf();
    Object.assign(frame0(raw, "right", "slash", 1), { doi: [4, 3, 6] });
    Object.assign(frame0(raw, "down", "slash", 1), { doi: [-2, 1, 0] });
    return ok(raw);
  };
  it("hướng phải giữ dấu x; hướng trái LẬT dấu x (hình gương); y = dy - cao (rời đất thì hình bay lên); bóng theo x, dy, KHÔNG theo cao", () => {
    const an = a();
    expect(frameShift(an, "right", "slash", 1)).toEqual({
      x: 4,
      y: -3,
      lift: 6,
      bongX: 4,
      bongY: 3,
    });
    expect(frameShift(an, "left", "slash", 1)).toEqual({
      x: -4,
      y: -3,
      lift: 6,
      bongX: -4,
      bongY: 3,
    });
    expect(frameShift(an, "down", "slash", 1)).toEqual({
      x: -2,
      y: 1,
      lift: 0,
      bongX: -2,
      bongY: 1,
    });
  });
  it("không có `doi`, hoạt ảnh lạ, khung ngoài số khung, hướng không có: không dời gì, không ném", () => {
    const an = a();
    const zero = { x: 0, y: 0, lift: 0, bongX: 0, bongY: 0 };
    expect(frameShift(an, "up", "slash", 1)).toEqual(zero);
    expect(frameShift(an, "right", "slash", 0)).toEqual(zero);
    expect(frameShift(an, "right", "khong_co", 1)).toEqual(zero);
    expect(frameShift(an, "right", "constructor", 1)).toEqual(zero);
    expect(frameShift(an, "right", "slash", 99)).toEqual(zero);
    expect(frameShift(an, "right", "slash", -1)).toEqual(zero);
  });
});

describe("bộ ghép theo `huong` của khung", () => {
  const solid = (w: number, h: number, rgb: number): RawImage => {
    const data = new Uint8ClampedArray(w * h * 4);
    for (let i = 0; i < w * h; i++) {
      data[i * 4] = rgb >> 16;
      data[i * 4 + 1] = (rgb >> 8) & 255;
      data[i * 4 + 2] = rgb & 255;
      data[i * 4 + 3] = 255;
    }
    return { w, h, data };
  };
  /** Tờ ô đầu 3 hàng, mỗi hàng một màu riêng: biết hàng nào được đọc. */
  const rows = (w: number, hTile: number, colors: number[]): RawImage => {
    const im = solid(w, hTile * colors.length, 0);
    colors.forEach((c, r) => {
      for (let y = 0; y < hTile; y++)
        for (let x = 0; x < w; x++) {
          const o = ((r * hTile + y) * w + x) * 4;
          im.data[o] = c >> 16;
          im.data[o + 1] = (c >> 8) & 255;
          im.data[o + 2] = c & 255;
        }
    });
    return im;
  };
  const px = (im: RawImage, x: number, y: number) => {
    const o = (y * im.w + x) * 4;
    return (im.data[o]! << 16) | (im.data[o + 1]! << 8) | im.data[o + 2]!;
  };

  it("thứ tự lớp theo `huong`: hướng `down` thân vẽ TRÊN tóc sau; khung đặt `huong: up` thì tóc sau lên TRÊN thân; không có `huong` thì như cũ", () => {
    const raw = rawOf();
    const an0 = ok(raw);
    const T = an0.headTile;
    const [hx, hy] = frame0(raw).head as [number, number];
    const images = {
      body: solid(an0.frame.w * 60, an0.frame.h * 3, 0xff0000),
      hairBack: solid(T.w * 2, T.h * 3, 0x0000ff),
    };
    const at = [hx, hy] as const; // tâm đầu: tóc sau phủ vùng này, thân phủ cả khung
    const base = composeFrame(an0, images, {}, "down", "idle", 0)!;
    expect(px(base, at[0], at[1])).toBe(0xff0000);
    Object.assign(frame0(raw), { huong: "up" });
    const up = composeFrame(ok(raw), images, {}, "down", "idle", 0)!;
    expect(px(up, at[0], at[1])).toBe(0x0000ff);
    // hàng hình của thân KHÔNG đổi theo `huong`: chỗ chỉ có thân (xa đầu) vẫn đỏ
    expect(px(up, 2, an0.frame.h - 3)).toBe(0xff0000);
  });

  it("hàng ô đầu theo `huong`: mặt đọc hàng của hướng nhìn riêng (right = hàng 1) thay vì hàng của động tác (down = hàng 0)", () => {
    const raw = rawOf();
    const an0 = ok(raw);
    const T = an0.headTile;
    const face = rows(T.w * 4, T.h, [0x00ff00, 0xffff00, 0xff00ff]);
    const [hx, hy] = frame0(raw).head as [number, number];
    const images = { face };
    const base = composeFrame(an0, images, {}, "down", "idle", 0)!;
    expect(px(base, hx, hy)).toBe(0x00ff00);
    Object.assign(frame0(raw), { huong: "right" });
    const right = composeFrame(ok(raw), images, {}, "down", "idle", 0)!;
    expect(px(right, hx, hy)).toBe(0xffff00);
  });
});
