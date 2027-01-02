// Mô hình THUẦN của Menu kiểu mới (`?menu=moi`, QUYET_DINH_M3 mục 150 / 151.5, #3882): tấm từ dưới lên với ô hình lớn kèm nhãn chữ, số báo chỉ khi có việc làm được ngay (mục 151.3). Không DOM / Phaser nên test được;
// phần vẽ ở `panels/menu-moi.ts` (chunk nạp theo nhu cầu). Ô chỉ LÀ lối tắt: bấm ô là bấm NÚT HUD THẬT có sẵn (id cũ giữ nguyên, phím tắt và E2E không đổi), nên mọi luật mở bảng chỉ có MỘT nơi.

export type MenuBadgeKey = "char" | "skills" | "quest";

export interface MenuTileDef {
  /** Nút HUD thật mà ô này bấm hộ */
  btn: string;
  label: string;
  /** Ký hiệu `#i-...` trong bộ hình của trang (`<use href>`); thiếu thì dùng `glyph` */
  icon?: string;
  glyph?: string;
  badge?: MenuBadgeKey;
  /** Nút bật / tắt (Âm thanh): bấm xong GIỮ tấm mở để thấy trạng thái đổi */
  keepOpen?: boolean;
}

export const MENU_TILES: readonly MenuTileDef[] = [
  { btn: "btn-char", label: "Đạo thể", icon: "i-char", badge: "char" },
  { btn: "btn-skills", label: "Công pháp", icon: "i-skills", badge: "skills" },
  { btn: "btn-bag", label: "Túi đồ", icon: "i-bag" },
  { btn: "btn-quest", label: "Nhiệm vụ", icon: "i-quest", badge: "quest" },
  { btn: "btn-sect", label: "Tông môn", icon: "i-sect" },
  { btn: "btn-social", label: "Xã hội", icon: "i-social" },
  // hai nút này KHÔNG có sẵn trong `index.html`: `dong-phu-ui.ts` / `linh-thu-ui.ts` gắn vào `#hud-menu-items` lúc chạy khi tính năng bật
  // (`shown()` ẩn ô khi nút vắng); hàng nút đó không mở trên điện thoại nên thiếu ô thì không có đường vào
  { btn: "btn-dong-phu", label: "Động phủ", icon: "i-dongphu" },
  { btn: "btn-linh-thu", label: "Linh thú", icon: "i-linhthu" },
  { btn: "btn-final-choice", label: "Cánh cửa", icon: "i-portal" },
  { btn: "btn-mute", label: "Âm thanh", glyph: "🔊", keepOpen: true },
  { btn: "btn-settings", label: "Cài đặt", glyph: "⚙" },
];

/** Câu đọc của số báo theo loại (số báo luôn nói rõ LÀ việc gì, không chỉ con số đỏ). */
const BADGE_WHAT: Readonly<Record<MenuBadgeKey, string>> = {
  char: "món mặc được ngay",
  skills: "chiêu gắn được ngay",
  quest: "nhiệm vụ đã đủ, về trả",
};

/** "" khi 0 / số lạ (không báo); "99+" khi quá 99. */
export function badgeLabel(n: unknown): string {
  if (typeof n !== "number" || !Number.isFinite(n) || n <= 0) return "";
  return n > 99 ? "99+" : String(Math.floor(n));
}

export interface MenuTile {
  btn: string;
  label: string;
  icon?: string;
  glyph?: string;
  /** Số báo (rỗng = không báo) */
  badge: string;
  keepOpen: boolean;
  aria: string;
}

export interface MenuInput {
  /** Nút HUD thật có đang dùng được không (nút bị ẩn vì tính năng tắt / chưa mở thì ô cũng không hiện) */
  shown: (btnId: string) => boolean;
  counts: Partial<Record<MenuBadgeKey, number>>;
  muted: boolean;
}

/** Các ô sẽ hiện, theo thứ tự cố định; ô của nút đang ẩn bị bỏ. */
export function menuTiles(input: MenuInput): MenuTile[] {
  const out: MenuTile[] = [];
  for (const d of MENU_TILES) {
    if (!input.shown(d.btn)) continue;
    const n = d.badge ? input.counts[d.badge] : undefined;
    const badge = badgeLabel(n);
    const isMute = d.btn === "btn-mute";
    const label = isMute ? (input.muted ? "Âm thanh: tắt" : "Âm thanh: bật") : d.label;
    const glyph = isMute ? (input.muted ? "🔇" : "🔊") : d.glyph;
    out.push({
      btn: d.btn,
      label,
      ...(d.icon ? { icon: d.icon } : {}),
      ...(glyph ? { glyph } : {}),
      badge,
      keepOpen: d.keepOpen === true,
      aria: badge && d.badge ? `${label}, ${badge} ${BADGE_WHAT[d.badge]}` : label,
    });
  }
  return out;
}

/** Vuốt xuống đủ xa thì đóng tấm (mục 151.3: "vuốt xuống cũng đóng"): >= 60 px và chủ yếu theo chiều dọc. */
export function isSwipeDown(dx: number, dy: number): boolean {
  return Number.isFinite(dx) && Number.isFinite(dy) && dy >= 60 && dy > Math.abs(dx) * 1.5;
}
