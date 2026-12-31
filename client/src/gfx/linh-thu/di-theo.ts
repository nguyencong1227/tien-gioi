/**
 * Linh thú chạy theo chủ (#3504): máy chủ chỉ gửi LOÀI đang đi theo (`Player.pet`), chỗ đứng do từng client tự tính, không ảnh hưởng luật chơi.
 * Chủ đi thì nó bám phía sau; chủ dừng thì nó ra đứng cạnh, khỏi khuất sau lưng. Phần thuần, không đụng Phaser.
 */
import { SO_KHUNG, type DongTacThu, type HuongThu } from "./to-linh-thu";

/** Khoảng cách bám phía sau khi chủ đi (px). */
export const THEO_PX = 26;
/** Chỗ đứng cạnh chủ khi nghỉ (px). */
export const BEN_X = 27;
export const BEN_Y = 4;
/** Xa hơn chừng này (qua cổng, hồi sinh, dịch chuyển) thì hiện luôn cạnh chủ. */
export const NHAY_PX = 240;
/** Chủ đứng yên chừng này mới coi là dừng (người khác chỉ có vị trí ~10 lần mỗi giây). */
export const DUNG_MS = 350;
const CHU_DI = 12; // px mỗi giây
const TANG = 10; // tốc độ theo khoảng còn thiếu, mỗi giây
const [CHAM, NHANH] = [45, 420];
const DEN = 1.5;
/** Quãng chạy ứng với một khung, và trần khung mỗi giây (chạy nhanh thì không quay chân tít). */
const PX_KHUNG = 4.2;
const KHUNG_GIAY = 16;
const NGHI_MS = 260;
/** Đứng yên chừng này thì quay mặt ra ngoài. */
const QUAY_MS = 600;

export interface Thu {
  x: number;
  y: number;
  huong: HuongThu;
  /** Quay trái (lật hình ngang). */
  trai: boolean;
  di: boolean;
  /** Quãng đã chạy, để chọn khung. */
  quang: number;
  /** Bên nào của chủ khi nghỉ. */
  ben: -1 | 1;
  chuX: number;
  chuY: number;
  chuDiLuc: number;
  diLuc: number;
}

type Chan = (x: number, y: number) => boolean;

/** Bên còn trống, ưu tiên bên đang đứng; hai bên đều vướng thì `null`. */
function benTrong(t: Thu, chan: Chan): -1 | 1 | null {
  for (const b of [t.ben, -t.ben as -1 | 1])
    if (!chan(t.chuX + b * BEN_X, t.chuY + BEN_Y)) return b;
  return null;
}

function hienCanh(t: Thu, chan: Chan): void {
  const b = benTrong(t, chan);
  if (b) t.ben = b;
  t.x = t.chuX + (b ?? 0) * BEN_X;
  t.y = t.chuY + BEN_Y;
  t.di = false;
}

export function thuMoi(x: number, y: number, now: number, chan: Chan): Thu {
  const t: Thu = { x, y, huong: "down", trai: false, di: false, quang: 0, ben: -1, chuX: x, chuY: y, chuDiLuc: now - DUNG_MS, diLuc: now }; // prettier-ignore
  hienCanh(t, chan);
  return t;
}

/** Một khung hình: chủ đang ở (`x`, `y`), đã qua `dt` ms. */
export function buocThu(t: Thu, x: number, y: number, now: number, dt: number, chan: Chan): void {
  const s = Math.max(0, dt) / 1000;
  if (Math.hypot(x - t.chuX, y - t.chuY) > CHU_DI * s) t.chuDiLuc = now;
  t.chuX = x;
  t.chuY = y;
  const xa = Math.hypot(x - t.x, y - t.y);
  if (xa > NHAY_PX) return hienCanh(t, chan);

  let [gx, gy] = [t.x, t.y];
  if (now - t.chuDiLuc < DUNG_MS) {
    if (xa > THEO_PX) {
      gx = x + ((t.x - x) / xa) * THEO_PX;
      gy = y + ((t.y - y) / xa) * THEO_PX;
    }
    if (Math.abs(t.x - x) > 4) t.ben = t.x < x ? -1 : 1;
  } else {
    const b = benTrong(t, chan);
    if (b) {
      t.ben = b;
      gx = x + b * BEN_X;
      gy = y + BEN_Y;
    }
  }

  const [dx, dy] = [gx - t.x, gy - t.y];
  const con = Math.hypot(dx, dy);
  if (con <= DEN) {
    t.di = false;
    if (now - t.diLuc > QUAY_MS) t.huong = "down";
    return;
  }
  const buoc = Math.min(con, Math.min(NHANH, Math.max(CHAM, con * TANG)) * s);
  t.x += (dx / con) * buoc;
  t.y += (dy / con) * buoc;
  t.quang += Math.min(buoc, PX_KHUNG * KHUNG_GIAY * s);
  t.di = true;
  t.diLuc = now;
  // chạy chéo thì giữ hướng đang có, không đổi qua lại từng khung
  if (Math.abs(dx) > Math.abs(dy) * (t.huong === "ngang" ? 0.8 : 1.2)) {
    t.huong = "ngang";
    t.trai = dx < 0;
  } else t.huong = dy < 0 ? "up" : "down";
}

/** Động tác và khung đang hiện. `nua`: tờ chỉ có một khung nghỉ và các khung đi chẵn; `yen`: giảm chuyển động, đứng thì không nhúc nhích. */
export function khungThu(t: Thu, now: number, nua: boolean, yen: boolean): [DongTacThu, number] {
  const dt: DongTacThu = t.di ? "di" : "nghi";
  const k = t.di ? Math.floor(t.quang / PX_KHUNG) : yen || nua ? 0 : Math.floor(now / NGHI_MS);
  const i = k % SO_KHUNG[dt];
  return [dt, nua ? i - (i % 2) : i];
}
