// Ảnh mẫu hình đoạt xá (#3411): dùng đúng hàm vẽ của client. `npx tsx client/scripts/doat-xa/mau-doat-xa.ts [thư mục ra]` (mặc định `docs/screenshots/tu-lam`).
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import type { RawImage } from "../../src/gfx/avatar/compose";
import { rampOf } from "../../src/gfx/avatar/dye";
import { EYE_COLORS } from "../../src/gfx/avatar/palettes";
import { drawNhapHon, NHAP_HON_FRAMES } from "../../src/gfx/doat-xa/nhap-hon";
import { TAN_HON_PHASES, tanHonFrame } from "../../src/gfx/doat-xa/tan-hon";
import { drawThucHai } from "../../src/gfx/doat-xa/thuc-hai";
import { composeFrame, LOOKS } from "../avatar/compose.mjs";
import { SIZES } from "../avatar/rig.mjs";
import { Surface } from "../avatar/surface.mjs";

type Mat = InstanceType<typeof Surface>;
const S = SIZES.S;
const HUONG = ["down", "right", "up"] as const;

export function tuAnh(img: RawImage, x0 = 0, w = img.w): Mat {
  const s = new Surface(w, img.h);
  for (let y = 0; y < img.h; y++)
    s.data.set(img.data.subarray((y * img.w + x0) * 4, (y * img.w + x0 + w) * 4), y * w * 4);
  return s;
}
const nguoi = (g: "nam" | "nu", huong: string, them = {}): Mat =>
  composeFrame(S, { ...LOOKS[g], ...them }, huong, "idle", 0);
const hon = (m: Mat, phase: number) =>
  tuAnh(tanHonFrame(m, { phase, eyes: EYE_COLORS.flatMap((c) => rampOf(c)) }));

/** Cảnh trong phòng: người chơi đối mặt tàn hồn của mình trên linh đài. */
export function canhThucHai(): Mat {
  const nen = tuAnh(drawThucHai());
  const minh = nguoi("nam", "right");
  const ta = nguoi("nam", "right").flipX();
  nen.blit(minh, 384 - 70 - S.W / 2, 300 - S.H);
  nen.blit(hon(ta, 1), 384 + 70 - S.W / 2, 300 - S.H);
  return nen;
}

/** Cắt vùng `w` x `h` quanh linh đài để xem ở cỡ lớn. */
export function catGiua(m: Mat, w = 260, h = 170): Mat {
  const to = new Surface(w, h);
  to.blit(m, (w - m.w) / 2, (h - m.h) / 2);
  return to;
}

/** Hàng 1-2: người và hồn theo ba hướng; hàng 3: các pha khói. */
export function bangTanHon(): Mat {
  const to = new Surface(6 * S.W, 3 * S.H).fill(0x283162);
  (["nam", "nu"] as const).forEach((g, y) => {
    HUONG.forEach((d, x) => {
      to.blit(nguoi(g, d), x * 2 * S.W, y * S.H);
      to.blit(hon(nguoi(g, d), x), (x * 2 + 1) * S.W, y * S.H);
    });
  });
  for (let p = 0; p < TAN_HON_PHASES; p++) to.blit(hon(nguoi("nu", "down"), p), p * S.W, 2 * S.H);
  return to;
}

/** Tám khung nhập hồn quanh một người (nền cỏ), chân người ở đúng điểm neo. */
export function bangNhapHon(): Mat {
  const m = nguoi("nam", "down", { kiem: null });
  const box = khungThay(m);
  const fx = drawNhapHon(box.w, box.h);
  const to = new Surface(fx.w * (NHAP_HON_FRAMES / 2), fx.h * 2).fill(0x6f8f5a);
  for (let f = 0; f < NHAP_HON_FRAMES; f++) {
    const x = (f % 4) * fx.w;
    const y = Math.floor(f / 4) * fx.h;
    to.blit(tuAnh(fx.back, f * fx.w, fx.w), x, y);
    to.blit(m, x + fx.ax - Math.round(box.x + box.w / 2), y + fx.ay - box.y - box.h);
    to.blit(tuAnh(fx.front, f * fx.w, fx.w), x, y);
  }
  return to;
}

/** Hộp bao phần thấy được. */
export function khungThay(m: Mat) {
  let x0 = m.w,
    y0 = m.h,
    x1 = -1,
    y1 = -1;
  for (let y = 0; y < m.h; y++)
    for (let x = 0; x < m.w; x++)
      if (m.alpha(x, y)) {
        x0 = Math.min(x0, x);
        x1 = Math.max(x1, x);
        y0 = Math.min(y0, y);
        y1 = Math.max(y1, y);
      }
  return { x: x0, y: y0, w: x1 - x0 + 1, h: y1 - y0 + 1 };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const ra = path.resolve(
    process.argv[2] ?? fileURLToPath(new URL("../../../docs/screenshots/tu-lam", import.meta.url)),
  );
  fs.mkdirSync(ra, { recursive: true });
  const canh = canhThucHai();
  fs.writeFileSync(path.join(ra, "doat-xa-thuc-hai.png"), canh.toPNGBang());
  fs.writeFileSync(path.join(ra, "doat-xa-doi-mat.png"), catGiua(canh).scale(4).toPNGBang());
  fs.writeFileSync(path.join(ra, "doat-xa-tan-hon.png"), bangTanHon().scale(4).toPNGBang());
  fs.writeFileSync(path.join(ra, "doat-xa-nhap-hon.png"), bangNhapHon().scale(3).toPNGBang());
}
