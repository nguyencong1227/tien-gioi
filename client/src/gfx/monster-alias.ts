// Quái MƯỢN HÌNH (`MonsterKind.art`): phần THUẦN (không Phaser) của việc dựng khung bí danh, để test được bằng Node. `textures.ts` gọi nó lúc khởi động.
import { MONSTERS, type MonsterKind } from "@tien-gioi/shared";

/** Phần của texture atlas mà `aliasMonsterFrames` dùng (giao diện hẹp để test bằng bản giả, không cần Phaser). */
export interface AliasAtlas {
  getFrameNames(): string[];
  has(name: string): boolean;
  get(name: string): { cutX: number; cutY: number; cutWidth: number; cutHeight: number };
  add(name: string, sourceIndex: number, x: number, y: number, w: number, h: number): unknown;
}

/**
 * Quái MƯỢN HÌNH (`MonsterKind.art`, mục 83 / 82, A4): dựng khung bí danh `mon-<id>*` trỏ cùng ô ảnh với khung `mon-<like>*` của quái có tranh thật (không tốn điểm ảnh, không
 * ảnh mới), nên `registerAnimations` bên dưới đăng ký hoạt ảnh đi / đánh / bị đánh / gục cho quái mượn như quái có tranh riêng. Khung đã có (tranh riêng, hoặc gọi lần hai) thì giữ nguyên;
 * `like` thiếu khung (chưa vào atlas) thì bỏ qua và quái rơi về ảnh dự phòng vẽ bằng mã (`drawMonsterFallback`). So khớp tên khung CHÍNH XÁC `mon-<like>` hoặc `mon-<like>-<đuôi>`
 * (id quái dùng gạch dưới nên `mon-lang-` không khớp nhầm `mon-lang_vuong-0`). Trả số khung bí danh đã thêm.
 */
export function aliasMonsterFrames(
  tex: AliasAtlas,
  monsters: readonly MonsterKind[] = MONSTERS,
): number {
  let added = 0;
  const names = tex.getFrameNames();
  for (const m of monsters) {
    const like = m.art?.like;
    if (typeof like !== "string") continue; // tự mượn chính mình: khung bí danh trùng khung đã có nên `has` bên dưới bỏ qua
    const from = `mon-${like}`;
    for (const n of names) {
      if (n !== from && !n.startsWith(`${from}-`)) continue;
      const alias = `mon-${m.id}${n.slice(from.length)}`;
      if (tex.has(alias)) continue;
      const f = tex.get(n);
      tex.add(alias, 0, f.cutX, f.cutY, f.cutWidth, f.cutHeight);
      added++;
    }
  }
  return added;
}
