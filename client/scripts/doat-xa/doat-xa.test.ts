// Hình đoạt xá (#3411): thức hải, tàn hồn, dấu nhập hồn. Kiểm những điều người nối vào game dựa vào, không so ảnh từng điểm.
import { TILE } from "@tien-gioi/shared";
import { describe, expect, it } from "vitest";
import type { RawImage } from "../../src/gfx/avatar/compose";
import { drawNhapHon, NHAP_HON_FRAMES, nhapHonSize } from "../../src/gfx/doat-xa/nhap-hon";
import { TAN_HON_PHASES, tanHonFrame } from "../../src/gfx/doat-xa/tan-hon";
import {
  drawThucHai,
  THUC_HAI_COLS,
  THUC_HAI_ROWS,
  THUC_HAI_WALL,
} from "../../src/gfx/doat-xa/thuc-hai";
import { composeFrame, LOOKS } from "../avatar/compose.mjs";
import { ANIMS, SIZES } from "../avatar/rig.mjs";
import { khungThay, nguoi } from "./mau-doat-xa";

const luma = (img: RawImage, x: number, y: number) => {
  const i = (y * img.w + x) * 4;
  return 0.299 * img.data[i]! + 0.587 * img.data[i + 1]! + 0.114 * img.data[i + 2]!;
};
const alpha = (img: RawImage, x: number, y: number) => img.data[(y * img.w + x) * 4 + 3]!;
/** So nhanh hai mảng điểm ảnh (toEqual trên mảng triệu phần tử rất chậm). */
const same = (a: RawImage, b: RawImage) =>
  Buffer.compare(Buffer.from(a.data), Buffer.from(b.data)) === 0;

describe("nền thức hải", () => {
  const img = drawThucHai();
  it("đúng 24 x 18 ô, đặc hoàn toàn, vẽ lại ra đúng ảnh cũ", () => {
    expect([img.w, img.h]).toEqual([24 * TILE, 18 * TILE]);
    expect([THUC_HAI_COLS, THUC_HAI_ROWS]).toEqual([24, 18]);
    expect(img.data.every((v, i) => i % 4 !== 3 || v === 255)).toBe(true);
    expect(same(img, drawThucHai())).toBe(true);
  });

  it("vùng đi được đủ tối để người và cảnh báo đòn nổi lên", () => {
    const m = (THUC_HAI_WALL + 1) * TILE;
    let sum = 0;
    let n = 0;
    let bright = 0;
    for (let y = m; y < img.h - m; y++)
      for (let x = m; x < img.w - m; x++, n++) {
        const l = luma(img, x, y);
        sum += l;
        if (l > 110) bright++;
      }
    expect(sum / n).toBeLessThan(65);
    expect(bright / n).toBeLessThan(0.01);
  });

  it("dải chặn quanh phòng sáng hơn hẳn nước sát nó ở cả bốn phía", () => {
    const mean = (x0: number, y0: number, w: number, h: number) => {
      let s = 0;
      for (let y = y0; y < y0 + h; y++) for (let x = x0; x < x0 + w; x++) s += luma(img, x, y);
      return s / (w * h);
    };
    const T = 24;
    const L = 2 * TILE;
    const pairs = [
      [mean(0, 0, img.w, T), mean(L, L, img.w - 2 * L, T)],
      [mean(0, img.h - T, img.w, T), mean(L, img.h - L - T, img.w - 2 * L, T)],
      [mean(0, 0, T, img.h), mean(L, L, T, img.h - 2 * L)],
      [mean(img.w - T, 0, T, img.h), mean(img.w - L - T, L, T, img.h - 2 * L)],
    ];
    for (const [wall, water] of pairs) expect(wall! - water!).toBeGreaterThan(20);
  });
});

describe("tàn hồn", () => {
  const src = composeFrame(SIZES.S, LOOKS.nam, "down", "idle", 0) as RawImage;
  const box = khungThay(src as never);

  it("giữ nguyên khung gốc và cỡ khung; phần trên người giữ đúng dáng", () => {
    const before = Buffer.from(src.data).toString("base64");
    const out = tanHonFrame(src);
    expect(Buffer.from(src.data).toString("base64")).toBe(before);
    expect([out.w, out.h]).toEqual([src.w, src.h]);
    for (let y = box.y; y < box.y + box.h * 0.5; y++)
      for (let x = 0; x < src.w; x++) if (alpha(src, x, y)) expect(alpha(out, x, y)).toBe(225);
  });

  it("viền sáng ôm ngoài đầu và thân để tóc tối không chìm vào nước", () => {
    const out = tanHonFrame(src);
    for (let y = box.y + 2; y < box.y + box.h * 0.4; y++) {
      const xs = Array.from({ length: src.w }, (_, x) => x).filter((x) => alpha(src, x, y));
      for (const x of [xs[0]! - 1, xs.at(-1)! + 1]) {
        expect(alpha(out, x, y), `hàng ${y}`).toBe(130);
        expect(luma(out, x, y)).toBeGreaterThan(150);
      }
    }
  });

  it("chân tan thành đuôi: hàng dưới hẹp và mờ hơn thân", () => {
    const out = tanHonFrame(src);
    const row = (y: number) => {
      const a = Array.from({ length: src.w }, (_, x) => alpha(out, x, y)).filter(Boolean);
      return { n: a.length, max: Math.max(0, ...a) };
    };
    const body = row(box.y + Math.floor(box.h * 0.5));
    const tail = row(box.y + Math.floor(box.h * 0.92));
    expect(tail.n).toBeGreaterThan(0);
    expect(tail.n).toBeLessThan(body.n * 0.7);
    expect(tail.max).toBeLessThan(body.max * 0.7);
  });

  it("khói chạy vòng: các pha khác nhau, pha sau cuối là pha đầu, pha âm vẫn hợp lệ", () => {
    const all = Array.from({ length: TAN_HON_PHASES }, (_, phase) => tanHonFrame(src, { phase }));
    for (let i = 1; i < all.length; i++) expect(same(all[i]!, all[i - 1]!)).toBe(false);
    expect(same(tanHonFrame(src, { phase: TAN_HON_PHASES }), all[0]!)).toBe(true);
    expect(same(tanHonFrame(src, { phase: -1 }), all[TAN_HON_PHASES - 1]!)).toBe(true);
  });

  // J bắt được ở bản đầu: lưỡi kiếm chém thấp bị phần thuôn cắt cụt, vung kiếm thì đuôi khói lệch trục
  it.each(["down", "right", "up"])(
    "chém hướng %s: kiếm còn trọn, thân y như lúc tay không",
    (d) => {
      let low = 0;
      for (let f = 0; f < ANIMS.slash; f++) {
        const armed = nguoi("nam", d, {}, "slash", f) as RawImage;
        const bare = nguoi("nam", d, { kiem: null }, "slash", f) as RawImage;
        const out = tanHonFrame(armed, { phase: f, body: bare });
        const ghost = tanHonFrame(bare, { phase: f });
        const px = (img: RawImage, i: number) => img.data.slice(i, i + 4).join();
        let blade = 0;
        for (let i = 0; i < out.data.length; i += 4) {
          const at = `khung ${f} điểm ${(i / 4) % out.w},${Math.floor(i / 4 / out.w)}`;
          if (px(armed, i) !== px(bare, i) && armed.data[i + 3]) {
            blade++;
            if (Math.floor(i / 4 / out.w) > box.y + box.h * 0.7) low++;
            expect(out.data[i + 3], at).toBe(225);
          } else if (out.data[i + 3] !== 130 || ghost.data[i + 3] === 130)
            expect(px(out, i), at).toBe(px(ghost, i)); // ngoài viền của kiếm
        }
        if (d !== "up") expect(blade, `khung ${f}`).toBeGreaterThan(5);
      }
      if (d !== "up") expect(low, "phải có khung kiếm hạ dưới gối").toBeGreaterThan(0);
    },
  );

  it("khung tay không khác cỡ thì báo lỗi", () => {
    const body = { w: src.w + 1, h: src.h, data: new Uint8ClampedArray((src.w + 1) * src.h * 4) };
    expect(() => tanHonFrame(src, { body })).toThrow(RangeError);
  });

  it("chỉ điểm đúng màu mắt mới thành mắt đỏ", () => {
    const eye = 0x123456;
    const one: RawImage = { w: 3, h: 9, data: new Uint8ClampedArray(3 * 9 * 4).fill(255) };
    one.data.set([0x12, 0x34, 0x56, 255], (1 * 3 + 1) * 4);
    const out = tanHonFrame(one, { eyes: [eye] });
    const at = (x: number, y: number) => [...out.data.slice((y * 3 + x) * 4, (y * 3 + x) * 4 + 3)];
    expect(at(1, 1)).toEqual([0xff, 0x5a, 0x6e]);
    expect(at(0, 1)).not.toEqual([0xff, 0x5a, 0x6e]);
    const plain = tanHonFrame(one);
    expect([...plain.data.slice(16, 19)]).not.toEqual([0xff, 0x5a, 0x6e]);
  });

  it("khung trống trả khung trống", () => {
    const out = tanHonFrame({ w: 4, h: 4, data: new Uint8ClampedArray(64) });
    expect(out.data.every((v) => v === 0)).toBe(true);
  });
});

describe("dấu nhập hồn", () => {
  // người thường và trùm cao gần ba lần
  it.each([
    [20, 46],
    [90, 130],
  ])("thân %i x %i: đủ khung, không chạm mép khung, không che mặt", (bw, bh) => {
    const fx = drawNhapHon(bw, bh);
    expect({ w: fx.w, h: fx.h, ax: fx.ax, ay: fx.ay }).toEqual(nhapHonSize(bw, bh));
    const frames: string[] = [];
    for (const [layer, img] of [
      ["sau", fx.back],
      ["trước", fx.front],
    ] as const) {
      expect([img.w, img.h]).toEqual([fx.w * NHAP_HON_FRAMES, fx.h]);
      for (let f = 0; f < NHAP_HON_FRAMES; f++) {
        let edge = 0;
        let face = 0;
        let seen = 0;
        let sig = "";
        for (let y = 0; y < fx.h; y++)
          for (let x = 0; x < fx.w; x++) {
            const a = alpha(img, f * fx.w + x, y);
            sig += a ? "1" : "0";
            if (!a) continue;
            seen++;
            if (x === 0 || x === fx.w - 1 || y === 0) edge++;
            if (y < fx.ay - bh * 0.5) face++;
          }
        expect(seen, `${layer} khung ${f}`).toBeGreaterThan(0);
        expect(edge, `${layer} khung ${f} bị cắt ở mép`).toBe(0);
        if (layer === "trước") expect(face, `khung ${f} che nửa người trên`).toBe(0);
        else frames.push(sig);
      }
    }
    expect(new Set(frames).size).toBe(NHAP_HON_FRAMES);
  });

  it("khói quấn chân của trùm liền sợi, không đứt thành răng lược", () => {
    const fx = drawNhapHon(90, 130);
    let gaps = 0;
    for (let f = 0; f < NHAP_HON_FRAMES; f++) {
      const col = Array.from({ length: fx.w }, (_, x) => {
        for (let y = 0; y < fx.h; y++) if (alpha(fx.front, f * fx.w + x, y)) return true;
        return false;
      });
      for (let x = 1; x < fx.w - 1; x++) if (!col[x] && col[x - 1] && col[x + 1]) gaps++;
    }
    expect(gaps).toBe(0);
  });
});
