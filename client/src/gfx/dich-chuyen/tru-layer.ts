/** Lớp vẽ trụ dịch chuyển trong bản đồ (mục 131, #3527). Chỉ là hình: mở khoá và dịch chuyển do máy chủ quyết. Nạp lười, chỉ ở bản đồ có điểm dịch chuyển. */
import type Phaser from "phaser";
import type { WaypointDef } from "@tien-gioi/shared";
import { loadStrip } from "../strip-sheet";
import { TRU_KHUNG_NHE, TRU_TO, truKhung, type TruTo } from "./tru-art";

/** Trên bóng vật (-7), dưới trận pháp, cổng và mọi vùng báo đòn. */
export const TRU_BE_DEPTH = -6.5;
/** Sau khi bấm đi, chờ máy chủ đưa tới nơi tối đa chừng này rồi thôi. */
export const TRU_CHO_MS = 3000;
/** Đứng trong chừng này quanh đích thì coi là đã tới. */
const TOI_PX = 48;
const TOS = Object.keys(TRU_TO) as TruTo[];

type Nap = typeof loadStrip;
interface Tru {
  p: WaypointDef;
  be: Phaser.GameObjects.Image;
  tru: Phaser.GameObjects.Image;
  dungLuc: number | null;
}

export class TruLayer {
  private trus: Tru[] = [];
  private bac: boolean | null = null;
  private dot = 0;
  private cho?: { id: string; den: number };

  constructor(
    private readonly scene: Phaser.Scene,
    private readonly diem: readonly WaypointDef[],
    private readonly nap: Nap = loadStrip,
  ) {}

  private key(to: TruTo): string {
    return `dich-chuyen:${to}${this.bac ? "" : ":nhe"}`;
  }

  /** Người chơi vừa chọn đi tới `id`: tới nơi thì trụ đó chạy cảnh "đang dùng". Máy chủ từ chối thì hết hạn chờ, không có gì xảy ra. */
  diToi(id: string, now: number): void {
    this.cho = { id, den: now + TRU_CHO_MS };
  }

  /** Mỗi khung hình. `du`: bậc Cao trở lên (tờ đủ khung). */
  step(now: number, openIds: readonly string[], du: boolean, itDong: boolean, px: number, py: number): void {
    if (this.bac !== du) this.doiBac(du);
    if (this.cho && now > this.cho.den) this.cho = undefined;
    for (const t of this.trus) {
      const { p } = t;
      if (this.cho?.id === p.id && Math.hypot(px - p.x, py - p.y) <= TOI_PX) {
        t.dungLuc = now;
        this.cho = undefined;
      }
      const h = truKhung(openIds.includes(p.id), now, t.dungLuc, du, itDong);
      this.dat(t.be, "be", du ? h.be : Math.min(h.be, 1));
      this.dat(t.tru, h.to, h.k);
    }
  } // prettier-ignore

  private dat(im: Phaser.GameObjects.Image, to: TruTo, k: number): void {
    const key = this.key(to);
    if (im.texture.key !== key) {
      const { w, h, neo } = TRU_TO[to];
      im.setTexture(key, k).setOrigin(neo[0] / w, neo[1] / h);
    } else if (`${im.frame.name}` !== `${k}`) im.setFrame(k, false, false);
  }

  private doiBac(du: boolean): void {
    this.don();
    this.bac = du;
    const dot = this.dot;
    const con = () => dot === this.dot && this.scene.sys.isActive();
    const tos = TOS.filter((t) => du || TRU_KHUNG_NHE[t]);
    Promise.all(
      tos.map((to) => {
        const { w, h, count } = TRU_TO[to];
        const pick = du ? undefined : TRU_KHUNG_NHE[to];
        return this.nap(this.scene, { key: this.key(to), url: `/assets/dich-chuyen/${to}.png`, w, h, count, pick }, con); // prettier-ignore
      }),
    )
      .then((ok) => {
        if (con() && ok.every(Boolean)) this.dung();
      })
      .catch(() => {}); // không có hình thì điểm vẫn dùng được: còn nút "Trận" và dấu trên Sơn Hà Đồ
  }

  private dung(): void {
    for (const p of this.diem) {
      const them = (to: TruTo, z: number) => {
        const { w, h, neo } = TRU_TO[to];
        return this.scene.add
          .image(p.x, p.y, this.key(to), 0)
          .setOrigin(neo[0] / w, neo[1] / h)
          .setDepth(z);
      };
      this.trus.push({ p, be: them("be", TRU_BE_DEPTH), tru: them("tru-chua", p.y), dungLuc: null }); // prettier-ignore
    }
  }

  private don(): void {
    this.dot++;
    for (const t of this.trus) {
      t.be.destroy();
      t.tru.destroy();
    }
    this.trus = [];
    if (this.bac === null) return;
    for (const to of TOS)
      if (this.scene.textures.exists(this.key(to))) this.scene.textures.remove(this.key(to));
  }

  destroy(): void {
    this.don();
    this.bac = null;
  }
}
