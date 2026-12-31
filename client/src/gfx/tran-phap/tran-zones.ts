// Sổ trận pháp đang đứng trong phòng (mục 121 B5, #3508): nhận ảnh chụp `tranPhapZones`, tự đếm giờ, chọn pha và khung hình.
// Hàm thuần, không đụng Phaser. Máy chủ quyết định trận nào còn; client chỉ dùng để HIỆN.
import { parseTranZonesMsg, type TranPhapLoai } from "@tien-gioi/shared";

/** Số khung từng pha, khớp `PHA` ở `client/scripts/tran-phap/tran-phap.mjs` (test canh). */
export const TRAN_KHUNG = { dat: 4, song: 8, tan: 4 } as const;
export type TranPha = keyof typeof TRAN_KHUNG;
export const TRAN_DAT_MS = 110;
export const TRAN_SONG_MS = 140;
export const TRAN_TAN_MS = 220;
/** Còn chừng này thì nhấp nháy báo sắp hết hạn. */
export const TRAN_SAP_HET_MS = 8000;
/** Trận thấy trong khoảng này sau khi vào phòng là trận có sẵn: không chạy lại cảnh đặt. */
export const TRAN_VAO_PHONG_MS = 2000;

export interface TranDangDung {
  key: string;
  loai: TranPhapLoai;
  owner: string;
  x: number;
  y: number;
  /** Mốc hết hạn theo đồng hồ client. */
  het: number;
  /** Mốc bắt đầu cảnh đặt; `null` = trận có sẵn, bỏ qua cảnh đặt. */
  datLuc: number | null;
}

/** Đặt lại trận ở chỗ khác hoặc loại khác là trận mới; hai ảnh chụp của cùng một trận cho cùng khoá. */
const khoa = (z: { loai: string; owner: string; x: number; y: number }): string =>
  `${z.owner}|${z.loai}|${z.x}|${z.y}`;

export class TranZones {
  private readonly tran = new Map<string, TranDangDung>();
  constructor(private vaoLuc: number) {}

  /** Đổi phòng: bỏ hết (phòng mới chỉ gửi tin khi đang có trận). */
  reset(now: number): void {
    this.tran.clear();
    this.vaoLuc = now;
  }

  /** Nhận một ảnh chụp. Tin hỏng thì giữ nguyên sổ cũ. */
  nhan(raw: unknown, now: number): void {
    const msg = parseTranZonesMsg(raw);
    if (!msg) return;
    const con = new Set<string>();
    for (const z of msg.zones) {
      const key = khoa(z);
      con.add(key);
      const cu = this.tran.get(key);
      if (cu && cu.het > now) {
        cu.het = now + z.ms;
        continue;
      }
      const datLuc = now - this.vaoLuc < TRAN_VAO_PHONG_MS ? null : now;
      this.tran.set(key, { key, loai: z.loai, owner: z.owner, x: z.x, y: z.y, het: now + z.ms, datLuc }); // prettier-ignore
    }
    for (const key of this.tran.keys()) if (!con.has(key)) this.tran.delete(key);
  }

  /** Trận còn hạn. Hết giờ thì gỡ ngay, không đợi tin của máy chủ. */
  conHan(now: number): IterableIterator<TranDangDung> {
    for (const [key, z] of this.tran) if (z.het <= now) this.tran.delete(key);
    return this.tran.values();
  }
}

/** Pha và khung của trận tại `now`. `itDong` (giảm chuyển động): đứng yên, chỉ đổi hình khi sắp hết hạn. */
export function tranKhung(
  z: Pick<TranDangDung, "het" | "datLuc">,
  now: number,
  itDong = false,
): { pha: TranPha; k: number } {
  if (z.het - now <= TRAN_SAP_HET_MS)
    return { pha: "tan", k: itDong ? 0 : Math.floor(now / TRAN_TAN_MS) % TRAN_KHUNG.tan };
  if (itDong) return { pha: "song", k: 0 };
  const qua = z.datLuc === null ? Infinity : Math.max(0, now - z.datLuc);
  if (qua < TRAN_DAT_MS * TRAN_KHUNG.dat) return { pha: "dat", k: Math.floor(qua / TRAN_DAT_MS) };
  return { pha: "song", k: Math.floor(now / TRAN_SONG_MS) % TRAN_KHUNG.song };
}
