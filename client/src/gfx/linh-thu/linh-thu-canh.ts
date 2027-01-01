/** Linh thú trên bản đồ (#3504): giữ mỗi người chơi có thú một hình đi theo. Chỉ tải tờ của loài đang thấy; không ai có thú thì không tải gì. */
import type Phaser from "phaser";
import { SHADOW_ALPHA, SHADOW_KEY } from "../anim/entity-lod";
import { buocThu, khungThu, thuMoi, type Thu } from "./di-theo";
import { boCuc, coHinh, gocHinh, tenKhung } from "./to-linh-thu";

export const urlTo = (loai: string): string => `assets/linh-thu/${loai}.png`;
export const khoaTo = (loai: string, nua: boolean): string =>
  `linh-thu:${loai}${nua ? ":nua" : ""}`;
/** Nạp hỏng thì chừng này sau mới thử lại. */
export const THU_LAI_MS = 15_000;
/** Số thú của NGƯỜI KHÁC vẽ cùng lúc theo bậc đồ hoạ; của mình luôn vẽ. */
export const TRAN_THU = { low: 4, mid: 12, high: 30, ultra: 30 } as const;
/** Số LOÀI giữ tờ cùng lúc theo bậc (bộ nhớ: `linhThuBytesByTier` ở `check-perf-budget.mjs`). Hết chỗ thì loài không ai dắt nhường trước, rồi tới loài của người khác nhường loài của mình. */
export const TRAN_LOAI = { low: 4, mid: 6, high: 12, ultra: 18 } as const;
const [BONG_W, BONG_H] = [22, 9];

export interface ChuThu {
  root: { x: number; y: number; visible: boolean; alpha: number };
}
export interface CauHinhThu {
  tier: keyof typeof TRAN_THU;
  blobShadows: boolean;
  reducedMotion: boolean;
}
interface Con {
  loai: string;
  thu: Thu;
  hinh: Phaser.GameObjects.Image;
  bong: Phaser.GameObjects.Image;
  huong: string;
}

const napAnh = async (url: string): Promise<HTMLImageElement> => {
  const img = new Image();
  img.src = url;
  await img.decode();
  return img;
};

export class LinhThuCanh {
  private readonly con = new Map<string, Con>();
  private nua = false;
  /** Loài có tờ trong bộ nhớ hoặc đang tải. */
  private readonly to = new Set<string>();
  /** Loài tải hỏng -> lúc được thử lại. */
  private readonly thuLuc = new Map<string, number>();
  /** Người có thú được vẽ và loài cần tờ ở khung này (dùng lại, khỏi tạo mới mỗi khung). */
  private readonly ve: string[] = [];
  private readonly can = new Set<string>();

  constructor(
    private readonly scene: Phaser.Scene,
    private readonly nap: (url: string) => Promise<HTMLImageElement> = napAnh,
  ) {}

  /**
   * `petCua(id)`: loài đang theo người chơi `id` ("" = không có). `chan`: chỗ không đứng được.
   */
  step(
    chu: ReadonlyMap<string, ChuThu>,
    petCua: (id: string) => unknown,
    toi: string,
    now: number,
    dt: number,
    q: CauHinhThu,
    chan: (x: number, y: number) => boolean,
  ): void {
    const nua = q.tier === "low" || q.tier === "mid";
    if (nua !== this.nua) {
      this.clear();
      this.boTo();
      this.nua = nua;
    }
    for (const id of this.con.keys()) if (!chu.has(id)) this.go(id);
    this.ve.length = 0;
    this.can.clear();
    let khac = 0;
    for (const [id, e] of chu) {
      const loai = petCua(id);
      // người khuất màn hình hoặc đang ẩn hẳn (vào cổng, xác tan) thì thú cũng ẩn; bỏ luôn để lúc hiện lại đứng ngay cạnh chủ
      const ve =
        coHinh(loai) &&
        e.root.visible &&
        e.root.alpha > 0 &&
        (id === toi || khac < TRAN_THU[q.tier]);
      if (!ve) {
        this.go(id);
        continue;
      }
      if (id !== toi) khac++;
      this.ve.push(id);
      this.can.add(loai);
    }
    for (const id of this.ve) {
      const loai = petCua(id) as string;
      const e = chu.get(id)!;
      if (!this.san(loai, now, TRAN_LOAI[q.tier], id === toi)) {
        this.go(id);
        continue;
      }
      let c = this.con.get(id);
      if (c && c.loai !== loai) {
        this.go(id);
        c = undefined;
      }
      if (!c) this.con.set(id, (c = this.them(loai, thuMoi(e.root.x, e.root.y, now, chan))));
      else buocThu(c.thu, e.root.x, e.root.y, now, dt, chan);
      this.dat(c, now, q);
    }
  }

  private dat(c: Con, now: number, q: CauHinhThu): void {
    const { thu, hinh, bong, loai } = c;
    const [dt, i] = khungThu(thu, now, this.nua, q.reducedMotion);
    const ten = tenKhung(loai, dt, thu.huong, i);
    if (hinh.frame.name !== ten) hinh.setFrame(ten, true, false);
    if (c.huong !== thu.huong) {
      c.huong = thu.huong;
      hinh.setOrigin(...gocHinh(loai, thu.huong));
    }
    hinh
      .setFlipX(thu.huong === "ngang" && thu.trai)
      .setPosition(thu.x, thu.y)
      .setDepth(thu.y);
    bong
      .setVisible(q.blobShadows)
      .setPosition(thu.x, thu.y)
      .setDepth(thu.y - 0.5);
  }

  private them(loai: string, thu: Thu): Con {
    const bong = this.scene.add
      .image(thu.x, thu.y, SHADOW_KEY)
      .setDisplaySize(BONG_W, BONG_H)
      .setAlpha(SHADOW_ALPHA);
    const ten = tenKhung(loai, "nghi", thu.huong, 0);
    const hinh = this.scene.add.image(thu.x, thu.y, khoaTo(loai, this.nua), ten);
    return { loai, thu, hinh, bong, huong: "" };
  }

  /** Tờ của loài đã dùng được chưa; chưa thì xin. `uuTien`: thú của chính mình. */
  private san(loai: string, now: number, tran: number, uuTien: boolean): boolean {
    if (this.to.has(loai)) return this.scene.textures.exists(khoaTo(loai, this.nua));
    if (now < (this.thuLuc.get(loai) ?? 0)) return false;
    if (this.to.size >= tran && !this.nhuong(uuTien)) return false;
    this.to.add(loai);
    const hong = () => {
      this.to.delete(loai);
      this.thuLuc.set(loai, now + THU_LAI_MS);
    };
    this.nap(urlTo(loai))
      .then((img) => {
        // không còn trong `to`: đã đóng cảnh, hoặc loài này đã nhường chỗ trong lúc chờ mạng
        if (this.to.has(loai) && !this.dung(loai, img)) hong();
      })
      .catch(hong);
    return false;
  }

  /** Trả một tờ để lấy chỗ: loài không ai cần trước; `ep` thì lấy cả loài người khác đang dắt. */
  private nhuong(ep: boolean): boolean {
    const bo = [...this.to].find((l) => !this.can.has(l)) ?? (ep ? [...this.to][0] : undefined);
    if (bo === undefined) return false;
    for (const [id, c] of [...this.con]) if (c.loai === bo) this.go(id);
    this.boMot(bo);
    return true;
  }

  /** Dựng tờ theo bậc hiện tại (bậc có thể đã đổi trong lúc chờ mạng). */
  private dung(loai: string, img: HTMLImageElement): boolean {
    const du = boCuc(loai, false);
    if (img.width !== du.w || img.height !== du.h) return false;
    const khoa = khoaTo(loai, this.nua);
    if (this.scene.textures.exists(khoa)) return true;
    const { w, h, o } = this.nua ? boCuc(loai, true) : du;
    const tex = this.scene.textures.createCanvas(khoa, w, h);
    if (!tex) return false;
    const goc = new Map(du.o.map((k) => [k.ten, k]));
    for (const k of o) {
      const g = goc.get(k.ten)!;
      tex.context.drawImage(img, g.x, g.y, k.w, k.h, k.x, k.y, k.w, k.h);
      tex.add(k.ten, 0, k.x, k.y, k.w, k.h);
    }
    tex.refresh();
    return true;
  }

  private boMot(loai: string): void {
    this.to.delete(loai);
    for (const nua of [false, true])
      if (this.scene.textures.exists(khoaTo(loai, nua)))
        this.scene.textures.remove(khoaTo(loai, nua));
  }

  private boTo(): void {
    for (const loai of [...this.to]) this.boMot(loai);
  }

  private go(id: string): void {
    const c = this.con.get(id);
    if (!c) return;
    c.hinh.destroy();
    c.bong.destroy();
    this.con.delete(id);
  }

  /** Gỡ hết hình, giữ tờ (đổi bản đồ). */
  clear(): void {
    for (const id of [...this.con.keys()]) this.go(id);
  }

  destroy(): void {
    this.clear();
    this.boTo();
  }
}
