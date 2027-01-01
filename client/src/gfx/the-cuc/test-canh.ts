/** Cảnh Phaser giả cho test các lớp thế cục: ảnh chỉ ghi lại giá trị đặt sau cùng. */
export interface AnhGia extends Record<string, any> {
  key: string;
  frame: { name: number };
}

export function canhGia() {
  const ims = new Set<AnhGia>();
  const kho = new Set<string>();
  const nap: { url: string; pick?: readonly number[] }[] = [];
  const scene = {
    sys: { isActive: () => true },
    cameras: { main: { width: 800, height: 600, displayWidth: 800, displayHeight: 600 } },
    textures: {
      exists: (k: string) => k.startsWith("light-") || kho.has(k),
      remove: (k: string) => {
        if ([...ims].some((i) => i.key === k)) throw new Error(`gỡ ${k} khi còn ảnh dùng`);
        kho.delete(k);
      },
      createCanvas: (k: string) => {
        kho.add(k);
        const context = { createRadialGradient: () => ({ addColorStop() {} }), fillRect() {} };
        return { context, refresh() {} };
      },
    },
    add: {
      image: (x: number, y: number, key: string, k = 0) => {
        if (!scene.textures.exists(key)) throw new Error(`thiếu tờ ${key}`);
        const im: AnhGia = { key, frame: { name: k }, x, y };
        for (const f of ["ScrollFactor", "Origin", "BlendMode", "Tint", "Alpha", "Depth", "Position", "DisplaySize", "Scale", "Visible"])
          im[`set${f}`] = (...a: unknown[]) => ((im[f] = a.length > 1 ? a : a[0]), im);
        im.setFrame = (n: number) => ((im.frame = { name: n }), im);
        im.destroy = () => ims.delete(im);
        ims.add(im);
        return im;
      },
    },
  }; // prettier-ignore
  /** Nạp giả: hình về sau một nhịp, như thật. */
  const taiGia = async (_s: unknown, s: { key: string; url: string; pick?: readonly number[] }, con: () => boolean) => {
    nap.push(s);
    await Promise.resolve();
    if (!con()) return false;
    kho.add(s.key);
    return true;
  }; // prettier-ignore
  const o = (k: string) => [...ims].filter((i) => i.key.startsWith(k));
  return { scene: scene as never, taiGia: taiGia as never, kho, ims, nap, o };
}
export const doi = () => new Promise((r) => setTimeout(r));
