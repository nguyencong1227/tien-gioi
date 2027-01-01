/**
 * `HuTextureIo` THẬT cho Phaser (#2869 L2a): tải ảnh tờ, (bậc Thấp) hạ nửa độ phân giải từng ô, thêm texture có khung `0..frames-1` vào `scene.textures`, gỡ texture.
 * Mọi thứ chạm trình duyệt / Phaser đi vào qua `HuIoDeps` (ảnh, canvas, bộ texture), nên test được bằng đối tượng giả; `WorldScene` chỉ điền bản thật (`defaultHuIoDeps`).
 *
 * Hạ nửa độ phân giải: vẽ TỪNG Ô một từ ảnh gốc sang ô nửa kích thước (không kéo cả tờ một lượt, để ô này không lem sang ô kia), BẬT làm mượt chất lượng cao: ở đúng tỉ lệ 1/2 trình duyệt
 * lấy trung bình khối 2x2 nên nét 1 px của hình vẽ tay mờ đi chứ không biến mất (lấy mẫu gần nhất chỉ giữ 1 trong 4 điểm, nét mảnh rụng ngẫu nhiên).
 */
import type Phaser from "phaser";
import type { HuTextureIo } from "./hu-textures";

/** Nguồn ảnh vẽ được lên canvas, có kích thước. */
export interface HuImage {
  width: number;
  height: number;
}

/** Phần canvas 2D mà `addSheet` dùng. */
export interface HuCtx {
  imageSmoothingEnabled: boolean;
  imageSmoothingQuality?: "low" | "medium" | "high";
  drawImage(
    img: HuImage,
    sx: number,
    sy: number,
    sw: number,
    sh: number,
    dx: number,
    dy: number,
    dw: number,
    dh: number,
  ): void;
}
export interface HuCanvas {
  width: number;
  height: number;
  getContext(kind: "2d"): HuCtx | null;
}

/** Phần bộ texture của Phaser mà lớp này dùng. */
export interface HuTextureManager {
  exists(key: string): boolean;
  remove(key: string): unknown;
  addImage(key: string, source: HuImage): HuTexture | null;
  addCanvas(key: string, source: HuCanvas): HuTexture | null;
}
export interface HuTexture {
  add(
    name: string | number,
    sourceIndex: number,
    x: number,
    y: number,
    w: number,
    h: number,
  ): HuFrame | null;
}
/** Phần khung của Phaser dùng khi tờ được cắt khoảng trống. */
export interface HuFrame {
  setTrim(w: number, h: number, dx: number, dy: number, dw: number, dh: number): unknown;
}

export interface HuIoDeps {
  textures: HuTextureManager;
  fetchJson: (url: string) => Promise<unknown>;
  loadImage: (url: string) => Promise<HuImage>;
  makeCanvas: (w: number, h: number) => HuCanvas;
  /** Gọi NGAY TRƯỚC khi gỡ texture `key` (lớp phát phải thả sprite đang dùng nó: gỡ texture đang vẽ làm Phaser lỗi lúc vẽ) */
  beforeRemove?: (key: string) => void;
}

export function createHuTextureIo(d: HuIoDeps): HuTextureIo {
  return {
    fetchJson: (url) => d.fetchJson(url),
    async addSheet({ url, key, info, half, frameW, frameH, rut }) {
      const img = await d.loadImage(url);
      // ảnh phải đúng cỡ manifest (`frames` ô xếp ngang): lệch là tờ hỏng / sai bản, không nạp (kho nhớ lỗi 30 s)
      if (img.width !== info.w * info.frames || img.height !== info.h)
        throw new Error(`tờ HU ${info.ma}: ảnh ${img.width}x${img.height} lệch manifest`);
      let src: HuImage | HuCanvas = img;
      const cat = half || rut ? undefined : info.cat;
      if (rut) {
        // bậc Thấp của chiêu trùm: thu từng khung giữ lại vào ô của nó (làm mượt như nửa cỡ, không lem sang khung bên)
        const cv = d.makeCanvas(rut.w, rut.h);
        const ctx = cv.getContext("2d");
        if (!ctx) throw new Error("không dựng được canvas 2D");
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = "high";
        for (const { k, x, w, h, dx, dy } of rut.o) {
          const sw = Math.min(w * rut.he, info.w - dx * rut.he);
          const sh = Math.min(h * rut.he, info.h - dy * rut.he);
          ctx.drawImage(img, k * info.w + dx * rut.he, dy * rut.he, sw, sh, x, 0, sw / rut.he, sh / rut.he); // prettier-ignore
        }
        src = cv;
      } else if (cat) {
        // chỉ đưa phần có hình lên GPU (#3112): chép 1:1 từng hộp, không làm mượt
        const cv = d.makeCanvas(cat.w, cat.h);
        const ctx = cv.getContext("2d");
        if (!ctx) throw new Error("không dựng được canvas 2D");
        ctx.imageSmoothingEnabled = false;
        cat.o.forEach(([x, y, w, h, dx, dy], k) =>
          ctx.drawImage(img, k * info.w + dx, dy, w, h, x, y, w, h),
        );
        src = cv;
      } else if (half) {
        const cv = d.makeCanvas(frameW * info.frames, frameH);
        const ctx = cv.getContext("2d");
        if (!ctx) throw new Error("không dựng được canvas 2D");
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = "high";
        for (let k = 0; k < info.frames; k++)
          ctx.drawImage(img, k * info.w, 0, info.w, info.h, k * frameW, 0, frameW, frameH);
        src = cv;
      }
      // nạp xong nhưng cùng khoá đã có (đổi bậc đua với lần nạp trước): bỏ bản cũ để bản này thay
      if (d.textures.exists(key)) {
        d.beforeRemove?.(key);
        d.textures.remove(key);
      }
      const tex =
        half || cat || rut
          ? d.textures.addCanvas(key, src as HuCanvas)
          : d.textures.addImage(key, src as HuImage);
      if (!tex) throw new Error(`không thêm được texture ${key}`);
      if (rut)
        rut.cua.forEach((j, k) => {
          const c = rut.o[j]!;
          tex
            .add(k, 0, c.x, 0, c.w, c.h)
            ?.setTrim(info.w / rut.he, info.h / rut.he, c.dx, c.dy, c.w, c.h);
        });
      else if (cat)
        cat.o.forEach(([x, y, w, h, dx, dy], k) =>
          tex.add(k, 0, x, y, w, h)?.setTrim(info.w, info.h, dx, dy, w, h),
        );
      else for (let k = 0; k < info.frames; k++) tex.add(k, 0, k * frameW, 0, frameW, frameH);
    },
    removeTexture(key) {
      if (!d.textures.exists(key)) return;
      d.beforeRemove?.(key);
      d.textures.remove(key);
    },
  };
}

/** Bản thật trong trình duyệt: `fetch` JSON, `Image` có giải mã, canvas thường. `scene.textures` của Phaser khớp `HuTextureManager`. */
export function browserHuIoDeps(
  textures: Phaser.Textures.TextureManager,
  beforeRemove?: (key: string) => void,
): HuIoDeps {
  return {
    textures: textures as unknown as HuTextureManager,
    fetchJson: async (url) => {
      const r = await fetch(url);
      if (!r.ok) throw new Error(`${url}: ${r.status}`);
      return r.json();
    },
    loadImage: (url) =>
      new Promise<HuImage>((ok, loi) => {
        const im = new Image();
        im.onload = () => ok(im);
        im.onerror = () => loi(new Error(`không tải được ${url}`));
        im.src = url;
      }),
    makeCanvas: (w, h) => {
      const c = document.createElement("canvas");
      c.width = w;
      c.height = h;
      return c as unknown as HuCanvas;
    },
    beforeRemove,
  };
}
