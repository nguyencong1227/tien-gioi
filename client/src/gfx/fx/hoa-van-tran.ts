/**
 * HOA VĂN TRẬN cho vùng (`zone`) và bẫy đã kích hoạt (`trap`) (#1829, 2D-5, mẫu M5; khảo sát mục 3 điểm 4: vùng / bẫy chỉ là vòng tròn nét đều, không có hoa văn trận pháp).
 * Hình học THUẦN + một hàm vẽ lên `Graphics` tối thiểu (không import Phaser: test ghi lại chuỗi lệnh được). `PersistLayer.draw` gọi SAU hình đang dùng, chỉ khi bật công tắc
 * `?fx=tulam` (`fx-variant.ts`, mặc định TẮT) và bậc chất lượng có `detail`. Chỉ là hình: bán kính, thời lượng, nhịp do máy chủ / `persist-fx.ts` quyết định, hoa văn nằm
 * TRONG vòng viền (không làm vùng trông rộng hơn tầm thật: đây là thông tin để né).
 *
 * Gồm: (1) vòng trong NÉT ĐỨT (đường gấp khúc ngắn) quay chậm ngược chiều; (2) với vùng: một hình vuông nội tiếp vòng trong quay chậm; (3) BỐN chấm thoi phương vị trên vòng viền, thẳng
 * hàng với bốn đỉnh hình vuông. Giảm chuyển động (`spin = 0`) thì hoa văn đứng yên. Không cấp phát trong lúc vẽ (không tạo mảng / đối tượng).
 */

const TAU = Math.PI * 2;

export interface HoaVanSpec {
  /** Bán kính vòng trong so với bán kính vùng. */
  vong: number;
  /** Số nét đứt của vòng trong và độ dài mỗi nét (rad). */
  net: number;
  cung: number;
  /** Có hình vuông nội tiếp không. */
  vuong: boolean;
}

export const HOA_VAN: Readonly<Record<"zone" | "trap", HoaVanSpec>> = {
  zone: { vong: 0.7, net: 6, cung: 0.5, vuong: true },
  trap: { vong: 0.62, net: 4, cung: 0.6, vuong: false },
};

/**
 * Mỗi nét đứt là một đường gấp khúc `HOA_VAN_DOAN` đoạn, KHÔNG dùng `arc`: bộ vẽ WebGL của Phaser chia MỌI lệnh `arc` thành ~100 điểm bất kể cung dài hay ngắn
 * (A đo ở #1906: ~600 điểm mỗi vùng chỉ cho sáu nét). Ba đoạn cho nét 0,5-0,6 rad lệch khỏi cung thật dưới 1 px tới bán kính vùng ~300 px.
 */
export const HOA_VAN_DOAN = 3;
/** Số điểm (đỉnh đường) hoa văn đưa vào bộ vẽ mỗi khung: nét đứt `HOA_VAN_DOAN + 1` điểm, hình vuông 4, mỗi chấm thoi 4. */
export function hoaVanSoDiem(kind: "zone" | "trap", r: number): number {
  if (!(r >= HOA_VAN_R_MIN)) return 0;
  const s = HOA_VAN[kind];
  return s.net * (HOA_VAN_DOAN + 1) + (s.vuong ? 4 : 0) + 16;
}
/** Vùng nhỏ hơn mức này thì không vẽ hoa văn (rối, không đọc được). */
export const HOA_VAN_R_MIN = 18;
/** Tốc độ quay so với `spin` của lớp: vòng nét đứt quay ngược, hình vuông + chấm phương vị quay xuôi chậm hơn. */
export const HOA_VAN_QUAY_VONG = -0.7;
export const HOA_VAN_QUAY_PHUONG_VI = 0.4;
/** Độ đậm (nhân với độ đậm thân `a`). */
export const HOA_VAN_ALPHA_VONG = 0.5;
export const HOA_VAN_ALPHA_VUONG = 0.32;
export const HOA_VAN_ALPHA_CHAM = 0.85;

/** Nửa đường chéo của chấm thoi phương vị (px) theo bán kính vùng. */
export function hoaVanCham(r: number): number {
  return Math.min(5, Math.max(2.5, r * 0.06));
}

/** Số đường (path) hoa văn thêm vào mỗi khung cho một vật thể bán kính `r`. */
export function hoaVanSoDuong(kind: "zone" | "trap", r: number): number {
  if (!(r >= HOA_VAN_R_MIN)) return 0;
  const s = HOA_VAN[kind];
  return s.net + (s.vuong ? 1 : 0) + 4;
}

/** Phần `Phaser.GameObjects.Graphics` mà hàm vẽ dùng. */
export interface HoaVanGraphics {
  lineStyle(width: number, color: number, alpha?: number): unknown;
  fillStyle(color: number, alpha?: number): unknown;
  beginPath(): unknown;
  moveTo(x: number, y: number): unknown;
  lineTo(x: number, y: number): unknown;
  closePath(): unknown;
  strokePath(): unknown;
  fillPath(): unknown;
}

/** Vẽ hoa văn quanh tâm (0, 0) của `g`. `a` = độ đậm thân (0..1), `spin` = góc quay của lớp (0 khi giảm chuyển động). Số liệu hỏng / vùng quá nhỏ thì không vẽ gì. */
export function veHoaVanTran(
  g: HoaVanGraphics,
  kind: "zone" | "trap",
  r: number,
  tint: number,
  a: number,
  spin: number,
): void {
  if (!Number.isFinite(r + a + spin) || r < HOA_VAN_R_MIN || a <= 0) return;
  const s = HOA_VAN[kind];
  const ri = r * s.vong;
  // (1) vòng trong nét đứt
  g.lineStyle(1.5, tint, HOA_VAN_ALPHA_VONG * a);
  const q = spin * HOA_VAN_QUAY_VONG;
  for (let k = 0; k < s.net; k++) {
    const t = q + (k * TAU) / s.net;
    g.beginPath();
    g.moveTo(Math.cos(t) * ri, Math.sin(t) * ri);
    for (let j = 1; j <= HOA_VAN_DOAN; j++) {
      const u = t + (s.cung * j) / HOA_VAN_DOAN;
      g.lineTo(Math.cos(u) * ri, Math.sin(u) * ri);
    }
    g.strokePath();
  }
  const p = spin * HOA_VAN_QUAY_PHUONG_VI;
  // (2) hình vuông nội tiếp vòng trong
  if (s.vuong) {
    g.lineStyle(1, tint, HOA_VAN_ALPHA_VUONG * a);
    g.beginPath();
    g.moveTo(Math.cos(p) * ri, Math.sin(p) * ri);
    for (let k = 1; k < 4; k++) {
      const t = p + (k * TAU) / 4;
      g.lineTo(Math.cos(t) * ri, Math.sin(t) * ri);
    }
    g.closePath();
    g.strokePath();
  }
  // (3) bốn chấm thoi phương vị, tâm lùi vào trong để cả chấm nằm trong vòng viền
  const d = hoaVanCham(r);
  const rc = r - d;
  g.fillStyle(0xffffff, HOA_VAN_ALPHA_CHAM * a);
  for (let k = 0; k < 4; k++) {
    const t = p + (k * TAU) / 4;
    const x = Math.cos(t) * rc,
      y = Math.sin(t) * rc;
    g.beginPath();
    g.moveTo(x, y - d);
    g.lineTo(x + d, y);
    g.lineTo(x, y + d);
    g.lineTo(x - d, y);
    g.closePath();
    g.fillPath();
  }
}
