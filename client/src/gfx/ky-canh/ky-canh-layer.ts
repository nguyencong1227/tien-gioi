/**
 * Lớp kỳ cảnh (#2964): đảo bay, cổng trời, thác, cầu xích... của một bản đồ, đọc từ `assets/ky-canh/<bản đồ>.{json,png}` do `client/scripts/ky-canh/gen-ky-canh.ts` sinh.
 * Chỉ là hình: không va chạm, không đổi luật. Vật đứng yên trừ nhún / trôi / đổi khung; ngoài khung nhìn thì không làm gì.
 */
import type Phaser from "phaser";
import { ISLAND_SHADOW_DEPTH } from "../ground/sky-island";

export interface KyCanhVat {
  readonly v: string;
  readonly x: number;
  readonly y: number;
  /** Độ sâu vẽ (theo `y` như mọi thực thể); `bong` = bóng, `dat` = hình sát đất (vết chém, gợn nước): cả hai dưới mọi cảnh báo đòn. */
  readonly z: number | "bong" | "dat";
  /** [biên độ px, chu kỳ giây, pha 0..1]. */
  readonly nhun?: readonly [number, number, number];
  readonly troi?: readonly [number, number, number];
  /** Bay vòng quanh (x, y): [rx, ry px, chu kỳ giây, pha]; khung thứ i = bay về hướng i / 16 vòng. */
  readonly vong?: readonly [number, number, number, number];
  readonly cap?: number;
  /** Lệch nhịp khung: 0..1 vòng (phù văn sáng lần lượt). */
  readonly pha?: number;
  readonly lat?: boolean;
  readonly mo?: number;
  readonly cong?: boolean;
  /** Đảo: hàng px thấp nhất của vách (kiểm chỗ đặt). */
  readonly day?: number;
}

export interface KyCanhData {
  readonly map: string;
  readonly w: number;
  readonly h: number;
  readonly khung: Record<
    string,
    { neo: readonly [number, number]; o: [number, number, number, number][] }
  >;
  readonly vat: readonly KyCanhVat[];
  /** Vùng ô [x0, y0, x1, y1) mà cây cảnh quan phải ẩn khi lớp này hiện (kỳ cảnh tự đặt vật chặn thay). */
  readonly tia?: readonly [number, number, number, number];
}

/** Hình vẽ nửa cỡ. */
export const KY_CANH_SCALE = 2;
const DEM = 64;
/** Hình sát đất: trên nền và vật phẳng, dưới bóng đảo, hiệu ứng chiêu dưới đất và cảnh báo đòn. */
export const DAT_DEPTH = -7.5;
/** Vật bay vòng ở nửa trước / nửa sau của vòng cách tâm chừng này về độ sâu. */
const TRUOC_SAU = 8;

const song = (s: readonly [number, number, number], t: number) =>
  s[0] * Math.sin((t / s[1] + s[2]) * Math.PI * 2);

/** Độ lệch và khung của một vật ở giây `t`. Hàm thuần. */
export function dangCua(
  m: KyCanhVat,
  soKhung: number,
  t: number,
): { dx: number; dy: number; khung: number; mo: number; dz?: number } {
  const nhun = m.nhun ? song(m.nhun, t) : 0;
  const mo = m.mo ?? 1;
  const khung =
    m.cap && soKhung > 1
      ? (Math.floor(t * m.cap) + Math.round((m.pha ?? 0) * soKhung)) % soKhung
      : 0;
  if (m.vong) {
    const [rx, ry, giay, pha] = m.vong;
    const a = (t / giay + pha) * Math.PI * 2;
    const huong = Math.atan2(ry * Math.cos(a), -rx * Math.sin(a)) / (Math.PI * 2);
    return {
      dx: rx * Math.cos(a),
      dy: ry * Math.sin(a) + nhun,
      khung: ((Math.round(huong * soKhung) % soKhung) + soKhung) % soKhung,
      mo,
      dz: ry * Math.sin(a) > 0 ? TRUOC_SAU : -TRUOC_SAU,
    };
  }
  // bóng đứng yên trên đất, đảo lên cao thì nhạt đi một chút
  if (m.z === "bong")
    return { dx: 0, dy: 0, khung, mo: m.nhun ? 0.92 + (0.08 * nhun) / m.nhun[0] : mo };
  return { dx: m.troi ? song(m.troi, t) : 0, dy: nhun, khung, mo };
}

export class KyCanhLayer {
  private readonly ims: {
    im: Phaser.GameObjects.Image;
    m: KyCanhVat;
    n: number;
    khung: number;
    dz: number;
    /** Đã đặt về dáng đứng yên (giảm chuyển động). */
    yen: boolean;
    /** Vùng vật có thể nằm trong (đã gồm nhún, trôi, bay vòng): ngoài khung nhìn thì ẩn, không tính, không vẽ. */
    b: { x0: number; y0: number; x1: number; y1: number };
  }[] = [];
  private readonly hop = { x0: Infinity, y0: Infinity, x1: -Infinity, y1: -Infinity };

  private readonly tia: KyCanhData["tia"];

  constructor(
    private readonly scene: Phaser.Scene,
    private readonly key: string,
    data: KyCanhData,
  ) {
    this.tia = data.tia;
    const tex = scene.textures.get(key);
    for (const [ten, k] of Object.entries(data.khung))
      k.o.forEach((r, i) => {
        if (!tex.has(`${ten}:${i}`)) tex.add(`${ten}:${i}`, 0, ...r);
      });
    for (const m of data.vat) {
      const k = data.khung[m.v];
      if (!k) continue;
      const [, , w, h] = k.o[0]!;
      const im = scene.add
        .image(m.x, m.y, key, `${m.v}:0`)
        .setOrigin((m.lat ? w - k.neo[0] : k.neo[0]) / w, k.neo[1] / h)
        .setScale(KY_CANH_SCALE)
        .setFlipX(m.lat === true)
        .setDepth(m.z === "bong" ? ISLAND_SHADOW_DEPTH : m.z === "dat" ? DAT_DEPTH : m.z)
        .setAlpha(m.mo ?? 1);
      if (m.cong) im.setBlendMode("ADD");
      const b = im.getBounds();
      const lx = Math.abs(m.vong?.[0] ?? m.troi?.[0] ?? 0) + 2;
      const ly = Math.abs(m.vong?.[1] ?? 0) + Math.abs(m.nhun?.[0] ?? 0) + 2;
      const o = { x0: b.x - lx, y0: b.y - ly, x1: b.right + lx, y1: b.bottom + ly };
      this.ims.push({ im, m, n: k.o.length, khung: 0, dz: 0, yen: false, b: o });
      this.hop.x0 = Math.min(this.hop.x0, o.x0 - DEM);
      this.hop.y0 = Math.min(this.hop.y0, o.y0 - DEM);
      this.hop.x1 = Math.max(this.hop.x1, o.x1 + DEM);
      this.hop.y1 = Math.max(this.hop.y1, o.y1 + DEM);
    }
  }

  /** Gốc cây ở ô (x, y) có phải ẩn không. */
  tiaCay(x: number, y: number): boolean {
    const t = this.tia;
    return t !== undefined && x >= t[0] && y >= t[1] && x < t[2] && y < t[3];
  }

  get count(): number {
    return this.ims.length;
  }

  /** Mỗi khung hình. `reduced` (giảm chuyển động): đứng yên ở dáng gốc. */
  step(now: number, reduced: boolean): void {
    const v = this.scene.cameras.main.worldView;
    if (v.right < this.hop.x0 || v.x > this.hop.x1 || v.bottom < this.hop.y0 || v.y > this.hop.y1)
      return;
    for (const o of this.ims) {
      const thay = v.right > o.b.x0 && v.x < o.b.x1 && v.bottom > o.b.y0 && v.y < o.b.y1;
      if (o.im.visible !== thay) o.im.setVisible(thay);
      if (!thay || (reduced && o.yen)) continue;
      o.yen = reduced;
      const d = dangCua(o.m, o.n, reduced ? 0 : now / 1000);
      // đứng yên: vật bay vòng vẫn nằm rải trên vòng, vật khác về dáng gốc
      if (reduced && !o.m.vong) o.im.setPosition(o.m.x, o.m.y);
      else o.im.setPosition(o.m.x + Math.round(d.dx), o.m.y + Math.round(d.dy));
      if (o.m.z === "bong") o.im.setAlpha(d.mo);
      // đổi độ sâu là xếp lại cả danh sách vẽ: chỉ khi đi qua trước / sau tâm
      if (d.dz !== undefined && d.dz !== o.dz && typeof o.m.z === "number") {
        o.dz = d.dz;
        o.im.setDepth(o.m.z + d.dz);
      }
      if (d.khung !== o.khung) {
        o.khung = d.khung;
        o.im.setFrame(`${o.m.v}:${d.khung}`, false, false);
      }
    }
  }

  destroy(): void {
    for (const o of this.ims) o.im.destroy();
    this.ims.length = 0;
    this.scene.textures.remove(this.key);
  }
}

/** Tải JSON + ảnh rồi dựng lớp; `con()` sai (đã đổi bản đồ) thì bỏ. Lỗi mạng: `null`, bản đồ giữ như cũ. */
export async function taiKyCanh(
  scene: Phaser.Scene,
  mapId: string,
  con: () => boolean,
): Promise<KyCanhLayer | null> {
  const goc = `/assets/ky-canh/${mapId}`;
  const r = await fetch(`${goc}.json`);
  if (!r.ok) return null;
  const data = (await r.json()) as KyCanhData;
  const img = new Image();
  img.src = `${goc}.png`;
  await img.decode();
  if (!con() || img.width !== data.w || img.height !== data.h) return null;
  const key = `ky-canh:${mapId}`;
  if (scene.textures.exists(key)) scene.textures.remove(key);
  scene.textures.addImage(key, img);
  return new KyCanhLayer(scene, key, data);
}
