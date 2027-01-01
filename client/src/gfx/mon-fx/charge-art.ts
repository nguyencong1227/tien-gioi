/**
 * Đường LAO của quái (mục 139, mẫu VQ-09): bụi, gió, vết cào ghép từ bốn mảnh nhỏ nên nhẹ và co theo quãng lao thật. Phần THUẦN; cách xếp phải y hệt `xepLao` của bản vẽ đã duyệt
 * (`scripts/vat-the/don-quai-2.mjs`, test canh). Máy chủ không gửi tin "bắt đầu lao": quái nhảy thẳng tới cuối đường rồi báo `mslash`, nên client lấy chỗ quái ĐANG HIỆN làm điểm xuất phát.
 */
import { PLAYER_RADIUS } from "@tien-gioi/shared";
import type { MeleeArt } from "./mon-fx-art";

export interface ChargePiece {
  w: number;
  h: number;
  ax: number;
  ay: number;
  count: number;
}
export type PieceId = "bui_to" | "bui_nho" | "gio" | "cao";
export const CHARGE_PIECES: Readonly<Record<PieceId, ChargePiece>> = {
  bui_to: { w: 32, h: 30, ax: 17, ay: 17, count: 8 },
  bui_nho: { w: 20, h: 22, ax: 11, ay: 13, count: 8 },
  gio: { w: 122, h: 42, ax: 119, ay: 21, count: 1 },
  cao: { w: 26, h: 9, ax: 1, ay: 4, count: 1 },
};
/** Bậc Thấp bỏ cụm bụi to. */
export const LOW_PIECES: readonly PieceId[] = ["gio", "cao", "bui_nho"];
/** Quãng lao dài nhất của máy chủ (`CHARGE_LEN`, test canh) và quãng ngắn nhất còn đáng vẽ: dưới mức này là bước đánh gần. */
export const CHARGE_MAX = 280;
export const CHARGE_MIN = 60;
/** Hết hình sau bấy nhiêu ms. */
export const CHARGE_MS = 600;
/** Nhiều nhất bấy nhiêu mảnh một lúc cho một đường lao. */
export const CHARGE_PIECE_MAX = 32;

/** Loài có hình lao (họ sói, mẫu VQ-09). Ghi tay vì gói client không có `behavior`; test đối chiếu với máy chủ. */
export const CHARGE_KINDS: readonly string[] = ["lang", "da_lang", "han_lang", "huyet_nguyet_lang"];
/** Hệ có màu riêng, theo thứ tự hàng khung trong tờ gió và tờ táp. */
export const CHARGE_ELEMENTS: readonly string[] = ["none", "thuy", "hoa"];
/** Màu nhuộm bóng mờ theo hệ của loài. */
export const GHOST_TINT: Readonly<Record<string, number>> = { none: 0xffb090, thuy: 0xa0d0ff, hoa: 0xffb060 }; // prettier-ignore
/** Hàm sói táp vào người TRÚNG cú lao: khuôn của tờ `vq-09`, neo là tâm người; bậc Thấp giữ ba khung. */
export const BITE_ART: MeleeArt = { w: 62, h: 76, ax: 33, ay: 39, count: 7, ms: 55, still: 1 };
export const BITE_ART_LOW: MeleeArt = { ...BITE_ART, pick: [0, 1, 5] };
/** Máy chủ báo sát thương ngay sau cú lao: trễ hơn bấy nhiêu ms thì là đòn khác. */
export const BITE_WAIT_MS = 120;
/** Nửa bề rộng đường lao + bán kính người, như máy chủ xét (test canh). */
export const CHARGE_REACH = 28 + PLAYER_RADIUS;

/** Điểm (`px`, `py`) có nằm sát đường lao không. */
export function onChargePath(p: ChargePath, px: number, py: number): boolean {
  const [dx, dy, c, s] = [px - p.x, py - p.y, Math.cos(p.angle), Math.sin(p.angle)];
  const t = Math.max(0, Math.min(p.len, dx * c + dy * s));
  return Math.hypot(dx - t * c, dy - t * s) <= CHARGE_REACH + 4; // 4 px: số trên đường truyền đã làm tròn
}

export interface ChargePath {
  x: number;
  y: number;
  angle: number;
  len: number;
}
/**
 * Đường lao từ chỗ quái đang hiện (`fx`, `fy`) tới chỗ máy chủ báo đòn (`x`, `y`, hướng `angle`); `null` khi chỉ là đòn gần, khi quái bị dời đi chỗ khác (không theo hướng đánh), hoặc số hỏng.
 */
export function chargePath(
  fx: number,
  fy: number,
  x: number,
  y: number,
  angle: number,
): ChargePath | null {
  const [dx, dy] = [x - fx, y - fy];
  const d = Math.hypot(dx, dy);
  if (!Number.isFinite(d + angle) || d < CHARGE_MIN || d > CHARGE_MAX * 1.25) return null;
  if ((dx * Math.cos(angle) + dy * Math.sin(angle)) / d < 0.9) return null;
  const len = Math.min(d, CHARGE_MAX);
  return { x: x - Math.cos(angle) * len, y: y - Math.sin(angle) * len, angle, len };
}

export interface PiecePlace {
  id: PieceId;
  frame: number;
  /** So với điểm xuất phát, trục x dọc đường lao */
  x: number;
  y: number;
  alpha: number;
  /** Số cột bên trái phải che: gió không thò ra sau vạch xuất phát */
  crop: number;
}
/** Băm tất định 0..1, cùng công thức với `bam` của bút vẽ. */
function bam(a: number, b: number): number {
  let h = (Math.imul(a, 73856093) ^ Math.imul(b, 19349663)) >>> 0;
  h = Math.imul(h ^ (h >>> 13), 0x5bd1e995) >>> 0;
  return ((h ^ (h >>> 15)) >>> 0) / 4294967296;
}
const GIO_MO = [0.7, 1, 1, 1, 0.6, 0.35];

/** Các mảnh cần vẽ sau `ms`, từ dưới lên; `[]` khi đã hết. */
export function chargePieces(ms: number, len: number): PiecePlace[] {
  const k = ms / 50;
  const out: PiecePlace[] = [];
  const add = (id: PieceId, frame: number, x: number, y: number, alpha: number, crop = 0) =>
    out.push({ id, frame, x, y, alpha, crop });
  const u = Math.min(1, Math.max(0, (k + 0.6) / 3.2));
  const head = u * u * (3 - 2 * u) * len;
  for (let j = 0; j < 7; j++) {
    const x = 10 + j * 38 + bam(j, 2) * 12;
    if (x + 24 <= head && k < 12)
      add("cao", 0, x, j % 2 ? 15 : 5, Math.min(1, Math.max(0, (12 - k) / 6)));
  }
  for (let i = 0; i < 24; i++) {
    const x = 12 + (i / 23) * (CHARGE_MAX - 30) + bam(i, 5) * 9;
    const t = k - (x / len) * 3.2;
    if (x > len - 6 || t < 0 || t >= 8) continue;
    const id = bam(i, 6) > 0.45 ? "bui_to" : "bui_nho";
    add(id, Math.floor(t), x - t, 9 + (bam(i, 7) - 0.45) * 18 - t * 0.7, 1);
  }
  if (k < 6 && head > 20) {
    const x = Math.min(len - 8, head);
    add("gio", 0, x, -2, GIO_MO[Math.floor(k)]!, Math.max(0, CHARGE_PIECES.gio.ax - x));
  }
  return out;
}

/** Bóng mờ của chính con quái: `q` 0..1 là chỗ trên đường lao; `[]` khi đã tan. */
export function chargeGhosts(ms: number): { q: number; alpha: number }[] {
  const u = Math.min(1, ms / 190);
  const tan = 1 - Math.max(0, ms - 120) / 260;
  if (tan <= 0) return [];
  return [0, 1, 2, 3].map((i) => ({
    q: Math.max(0, u - (i + 1) * 0.17),
    alpha: (0.62 - i * 0.12) * tan,
  }));
}
