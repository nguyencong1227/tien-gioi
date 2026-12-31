/** Tờ hình của thế cục (#3495): cỡ khung, số khung, điểm chân. Khớp `TO` ở `client/scripts/the-cuc/dong-goi.mjs` (test canh). Phần thuần, chỉ `napTo` đụng Phaser. */
import type Phaser from "phaser";
import type { LoaiTheCuc } from "@tien-gioi/shared";
import { loadStrip } from "../strip-sheet";

export interface ToHinh {
  loai: LoaiTheCuc;
  w: number;
  h: number;
  count: number;
  /** Điểm chạm đất trong khung. */
  neo: readonly [number, number];
}
const to = (loai: LoaiTheCuc, w: number, h: number, nx: number, ny: number, count = 8): ToHinh => ({ loai, w, h, count, neo: [nx, ny] }); // prettier-ignore

/** Tên tệp ở `assets/the-cuc/` -> tờ. */
export const TO_HINH = {
  "sat-khi": to("huyet_nguyet", 48, 30, 24, 20),
  "trang-nuoc": to("huyet_nguyet", 64, 52, 32, 52),
  "day-den": to("le_hoi", 98, 72, 49, 72),
  "thap-den": to("le_hoi", 52, 106, 25, 106),
  "trong-hoi": to("le_hoi", 40, 48, 20, 48),
  "co-hoi": to("le_hoi", 26, 74, 13, 74),
  "hoa-dang": to("le_hoi", 30, 18, 14, 21),
  "hoa-dang-vang": to("le_hoi", 30, 18, 14, 21),
  "hoa-dang-lam": to("le_hoi", 30, 18, 14, 21),
  "thien-dang": to("le_hoi", 16, 22, 8, 23),
  "phong-hoa-dai": to("thu_trieu", 60, 132, 29, 132),
  "co-bao": to("thu_trieu", 30, 74, 17, 74),
  "cu-ma": to("thu_trieu", 56, 32, 28, 32, 1),
  "dau-chan": to("thu_trieu", 30, 46, 15, 51),
} as const satisfies Record<string, ToHinh>;
export type TenTo = keyof typeof TO_HINH;

/** Hình vẽ nửa cỡ. */
export const PHONG = 2;
/** Một khung của mọi tờ. */
export const KHUNG_MS = 130;
/** Nạp hỏng thì chừng này sau mới thử lại. */
export const THU_LAI_MS = 15_000;

/** Khung thứ mấy; `lech` để các vật cùng loại không chạy cùng nhịp. */
export function khungCua(ten: TenTo, now: number, lech: number, dungYen: boolean): number {
  return dungYen ? 0 : (Math.floor(now / KHUNG_MS) + lech) % TO_HINH[ten].count;
}

/** `nhe` (bậc Thấp): chỉ giữ khung đầu trong bộ nhớ. */
export const khoaTo = (ten: TenTo, nhe: boolean): string => `the-cuc:${ten}${nhe ? ":nhe" : ""}`;

/** Giữ các tờ của một lớp: xin khi cần, hỏng thì nghỉ rồi thử lại, bỏ thì trả bộ nhớ. */
export class KhoTo {
  private nhe = false;
  private dangNap = false;
  private thuLuc = 0;
  private huy = false;

  constructor(
    private readonly scene: Phaser.Scene,
    private readonly tens: readonly TenTo[],
    private readonly nap: typeof loadStrip = loadStrip,
  ) {}

  khoa(ten: TenTo): string {
    return khoaTo(ten, this.nhe);
  }

  /** `true` khi đủ tờ để vẽ. Đổi bậc: gọi `don` ở lớp vẽ trước (xem `doiBac`). */
  san(now: number): boolean {
    const thieu = this.tens.filter((t) => !this.scene.textures.exists(this.khoa(t)));
    if (thieu.length) this.xin(thieu, now);
    return thieu.length === 0;
  }

  /** Bậc đồ hoạ vừa đổi thì `true`: lớp vẽ phải bỏ ảnh cũ rồi gọi `don`. */
  doiBac(nhe: boolean): boolean {
    return this.nhe !== nhe;
  }

  private xin(tens: readonly TenTo[], now: number): void {
    if (this.dangNap || now < this.thuLuc) return;
    this.dangNap = true;
    const { nhe } = this;
    const con = () => !this.huy && this.nhe === nhe && this.scene.sys.isActive();
    Promise.all(
      tens.map((ten) => {
        const { w, h, count } = TO_HINH[ten];
        const spec = { key: khoaTo(ten, nhe), url: `/assets/the-cuc/${ten}.png`, w, h, count };
        return this.nap(this.scene, nhe ? { ...spec, pick: [0] } : spec, con);
      }),
    )
      .then((ok) => {
        if (con() && !ok.every(Boolean)) this.thuLuc = now + THU_LAI_MS;
      })
      .catch(() => void (this.thuLuc = now + THU_LAI_MS))
      .finally(() => (this.dangNap = false));
  }

  /** Trả bộ nhớ; lần sau dùng bậc `nhe`. Ảnh đang dùng tờ phải huỷ trước. */
  don(nhe = this.nhe): void {
    for (const t of this.tens)
      if (this.scene.textures.exists(this.khoa(t))) this.scene.textures.remove(this.khoa(t));
    this.nhe = nhe;
  }

  destroy(): void {
    this.huy = true;
    this.don();
  }
}
