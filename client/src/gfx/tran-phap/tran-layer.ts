/**
 * Lớp vẽ trận pháp (mục 121 B5, #3508): lớp đất nằm dưới mọi thân và mọi vùng báo đòn, cọc / khiên / linh thạch xếp lớp theo chân.
 * Tờ hình tải lười khi có trận trong khung nhìn, bỏ khi phòng hết trận. Chưa tải xong, tải hỏng hoặc hết suất tờ của bậc thì trận vẫn có vòng mép
 * vẽ bằng mã đúng rìa vùng tác dụng: người chơi luôn biết mình đứng trong hay ngoài trận.
 */
import type Phaser from "phaser";
import { TRAN_RADIUS_PX, type TranPhapLoai } from "@tien-gioi/shared";
import {
  parseTranManifest,
  tranLoaiNap,
  tranOKhung,
  tranToUrl,
  TRAN_MANIFEST_URL,
  TRAN_SO_KHUNG,
  TRAN_TEP_BY_TIER,
  TRAN_VAT_URL,
  type TranManifest,
  type TranTier,
} from "./tran-tep";
import { tranKhung, type TranDangDung, type TranPha, type TranZones } from "./tran-zones";

/** Trên bóng vật (-7), dưới cổng (-5), vùng báo đòn (-4) và vùng chiêu (-3). */
export const TRAN_DAT_DEPTH = -6;
/** Vật dựng nhô khỏi rìa: nới khung nhìn chừng này để trận ở mép không hiện đột ngột. */
const LE = TRAN_RADIUS_PX + 32;
const VAT_KEY = "fx-tran:vat";
/** Màu vòng mép vẽ bằng mã: tông sáng của từng trận ở `tran-phap.mjs`. */
export const TRAN_MAU: Readonly<Record<TranPhapLoai, number>> = {
  tu_linh: 0x64e4d0,
  ho_tran: 0xf4b838,
  khon_tran: 0xccacff,
};

/** Độ rõ của trận khi hình không tự đổi khung (tờ một khung, vòng mép): hiện dần lúc đặt, nhấp nháy lúc sắp hết. */
export function tranMo(pha: TranPha, k: number): number {
  if (pha === "dat") return (k + 1) / 4;
  return pha === "tan" ? (k % 2 ? 0.4 : 0.8) : 1;
}

export interface TranTai {
  anh(url: string): Promise<HTMLImageElement>;
  json(url: string): Promise<unknown>;
}
export const tranTaiThat: TranTai = {
  async anh(url) {
    const img = new Image();
    img.src = url;
    await img.decode();
    return img;
  },
  async json(url) {
    const r = await fetch(url);
    if (!r.ok) throw new Error(`${url}: ${r.status}`);
    return r.json();
  },
};

interface Hinh {
  dat?: Phaser.GameObjects.Image;
  vat: Phaser.GameObjects.Image[];
  /** Khung vật đang bày. */
  vatO: number;
}
type To = "dang" | "co" | "hong";

export class TranLayer {
  private readonly hinh = new Map<string, Hinh>();
  /** Tờ lớp đất theo đường dẫn (cũng là khoá texture). */
  private readonly to = new Map<string, To>();
  private mf?: TranManifest;
  private goi: "chua" | "dang" | "co" | "hong" = "chua";
  /** Tăng mỗi lần bỏ hết hình: lần tải dở của đợt trước không được dựng texture. */
  private dot = 0;
  private g?: Phaser.GameObjects.Graphics;
  private gVe = "";

  constructor(
    private readonly scene: Phaser.Scene,
    private readonly so: TranZones,
    private readonly tai: TranTai = tranTaiThat,
  ) {}

  /** Cho script kiểm: số trận đang vẽ bằng tờ hình / bằng vòng mép, số tờ lớp đất đang giữ. */
  thongKe(): { dat: number; vong: number; to: number } {
    const vong = this.gVe === "" ? 0 : this.gVe.split(";").length;
    const dat = [...this.hinh.values()].filter((h) => h.dat).length;
    return { dat, vong, to: [...this.to.values()].filter((t) => t === "co").length };
  }

  step(now: number, tier: TranTier, itDong: boolean, px: number, py: number): void {
    const v = this.scene.cameras.main.worldView;
    const thay: TranDangDung[] = [];
    let con = 0;
    for (const z of this.so.conHan(now)) {
      con++;
      if (z.x > v.x - LE && z.x < v.right + LE && z.y > v.y - LE && z.y < v.bottom + LE)
        thay.push(z);
    }
    if (con === 0) return this.boHet();
    if (thay.length > 0) {
      if (this.goi === "chua") this.taiGoi();
      if (this.mf) this.chonTo(thay, tier, px, py);
    }
    const giu = new Set(thay.map((z) => z.key));
    for (const [key, h] of this.hinh)
      if (!giu.has(key)) {
        this.goHinh(h);
        this.hinh.delete(key);
      }
    const vong: string[] = [];
    for (const z of thay) this.ve(z, tier, tranKhung(z, now, itDong), vong);
    this.veVong(vong.join(";"));
  }

  private taiGoi(): void {
    this.goi = "dang";
    const dot = this.dot;
    Promise.all([this.tai.json(TRAN_MANIFEST_URL), this.tai.anh(TRAN_VAT_URL)])
      .then(([raw, img]) => {
        if (dot !== this.dot) return;
        const mf = parseTranManifest(raw);
        const o = mf?.vat.map((r, i) => [`${i}`, ...r] as const);
        const du = o?.every(([, x, y, w, h]) => x + w <= img.width && y + h <= img.height);
        this.goi = mf && du && this.themTo(VAT_KEY, img, o!) ? "co" : "hong";
        if (this.goi === "co") this.mf = mf;
      })
      .catch(() => {
        if (dot === this.dot) this.goi = "hong";
      });
  }

  private themTo(
    key: string,
    img: HTMLImageElement,
    khung: readonly (readonly [string, number, number, number, number])[],
  ): boolean {
    if (this.scene.textures.exists(key)) this.scene.textures.remove(key);
    const tex = this.scene.textures.addImage(key, img);
    if (!tex) return false;
    for (const [ten, x, y, w, h] of khung) tex.add(ten, 0, x, y, w, h);
    return true;
  }

  /** Giữ tờ đang dùng cho trận còn thấy, rồi mới tới trận gần mình: đi giữa hai trận không làm tờ đổi qua đổi lại. */
  private chonTo(thay: TranDangDung[], tier: TranTier, px: number, py: number): void {
    const url = (l: TranPhapLoai) => tranToUrl(l, tier);
    const uu = (z: TranDangDung) => (this.to.has(url(z.loai)) ? 0 : 1);
    const xa = (z: TranDangDung) => (z.x - px) ** 2 + (z.y - py) ** 2;
    const loai = tranLoaiNap([...thay].sort((a, b) => uu(a) - uu(b) || xa(a) - xa(b)).map((z) => z.loai), tier); // prettier-ignore
    const can = new Set(loai.map(url));
    // tờ không còn cần chỉ bỏ khi phải nhường suất, để đi ra đi vào không tải lại
    const thua = [...this.to.keys()].filter((u) => !can.has(u));
    const moi = [...can].filter((u) => !this.to.has(u));
    const dungBac = new Set((Object.keys(TRAN_MAU) as TranPhapLoai[]).map(url));
    for (const u of thua)
      if (!dungBac.has(u) || this.to.size + moi.length > TRAN_TEP_BY_TIER[tier].tran) this.boTo(u);
    for (const u of moi) this.taiTo(u, tier);
  }

  private taiTo(url: string, tier: TranTier): void {
    const { w, h } = this.mf!;
    const n = TRAN_TEP_BY_TIER[tier].khung ? TRAN_SO_KHUNG : 1;
    const dot = this.dot;
    this.to.set(url, "dang");
    const con = () => dot === this.dot && this.to.get(url) === "dang";
    this.tai
      .anh(url)
      .then((img) => {
        if (!con()) return;
        const khung = Array.from({ length: n }, (_, i) => [`${i}`, i * w, 0, w, h] as const);
        const dung = img.width === w * n && img.height === h;
        this.to.set(url, dung && this.themTo(url, img, khung) ? "co" : "hong");
      })
      .catch(() => {
        if (con()) this.to.set(url, "hong");
      });
  }

  /** Bỏ một tờ: gỡ hình đang dùng nó TRƯỚC khi xoá texture. */
  private boTo(url: string): void {
    for (const h of this.hinh.values())
      if (h.dat?.texture.key === url) {
        h.dat.destroy();
        h.dat = undefined;
      }
    this.to.delete(url);
    if (this.scene.textures.exists(url)) this.scene.textures.remove(url);
  }

  private ve(
    z: TranDangDung,
    tier: TranTier,
    { pha, k }: { pha: TranPha; k: number },
    vong: string[],
  ): void {
    let h = this.hinh.get(z.key);
    if (!h) this.hinh.set(z.key, (h = { vat: [], vatO: -1 }));
    const [x, y] = [Math.round(z.x), Math.round(z.y)];
    const url = tranToUrl(z.loai, tier);
    const o = tranOKhung(pha, k);
    const { khung } = TRAN_TEP_BY_TIER[tier];
    const mf = this.mf;
    if (mf && this.to.get(url) === "co") {
      const ten = khung ? `${o}` : "0";
      h.dat ??= this.scene.add
        .image(x - mf.neo[0], y - mf.neo[1], url, ten)
        .setOrigin(0, 0)
        .setDepth(TRAN_DAT_DEPTH);
      if (h.dat.frame.name !== ten) h.dat.setFrame(ten);
      h.dat.setAlpha(khung ? 1 : tranMo(pha, k));
    } else vong.push(`${z.loai},${x},${y},${tranMo(pha, k)}`);
    if (mf && h.vatO !== o) {
      h.vatO = o;
      const ds = mf.loai[z.loai][o]!;
      while (h.vat.length > ds.length) h.vat.pop()!.destroy();
      ds.forEach((d, i) => {
        const im = (h.vat[i] ??= this.scene.add.image(0, 0, VAT_KEY, `${d.o}`).setOrigin(0, 0));
        im.setPosition(x + d.x, y + d.y)
          .setFrame(`${d.o}`)
          .setDepth(d.chan === null ? TRAN_DAT_DEPTH + 0.1 : y + d.chan);
      });
    }
  }

  /** Vòng mép vẽ bằng mã; chỉ vẽ lại khi danh sách hoặc độ rõ đổi. */
  private veVong(ma: string): void {
    if (ma === this.gVe) return;
    this.gVe = ma;
    if (ma === "") return void this.g?.clear();
    const g = (this.g ??= this.scene.add.graphics().setDepth(TRAN_DAT_DEPTH)).clear();
    for (const m of ma.split(";")) {
      const [loai, x, y, a] = m.split(",") as [TranPhapLoai, string, string, string];
      g.lineStyle(4, 0x2e241c, 0.7 * +a).strokeCircle(+x, +y, TRAN_RADIUS_PX);
      g.lineStyle(2, TRAN_MAU[loai], +a).strokeCircle(+x, +y, TRAN_RADIUS_PX);
    }
  }

  private goHinh(h: Hinh): void {
    h.dat?.destroy();
    for (const im of h.vat) im.destroy();
  }

  /** Phòng hết trận: trả hết hình và texture. */
  private boHet(): void {
    if (this.goi === "chua" && this.hinh.size === 0 && !this.g) return;
    this.dot++;
    for (const h of this.hinh.values()) this.goHinh(h);
    this.hinh.clear();
    this.g?.destroy();
    this.g = undefined;
    this.gVe = "";
    for (const u of [...this.to.keys()]) this.boTo(u);
    if (this.scene.textures.exists(VAT_KEY)) this.scene.textures.remove(VAT_KEY);
    this.mf = undefined;
    this.goi = "chua";
  }

  destroy(): void {
    this.boHet();
  }
}
