// Kiểm CHÉO nội dung NPC ↔ nhiệm vụ (issue #2040, QUYET_DINH_M3 mục 83): hàm thuần trên bảng thật,
// dùng trong test và `npm run check:content`. Cho MỌI đợt nội dung sắp tới (E / D / G thêm hàng chục
// NPC, việc phụ, kỳ ngộ): bắt dữ liệu gãy giữa các bảng trước khi vào game.
//
// PR ĐẦU (khung + 3 luật nền — cross-check tham chiếu + hội thoại):
//   Luật 1: mọi nhiệm vụ `giver` là NPC CÓ THẬT (NPC cũng là người nhận trả).
//   Luật 2: mọi bước `talk` trong nhiệm vụ trỏ NPC CÓ THẬT.
//   Luật 3: mọi NPC có hội thoại (dialog KHÔNG rỗng) — NPC câm là lỗ hổng hiển thị.
// Luật sau (PR kế): vị trí NPC trên ô đi được / không chồng / trong tầm lối đi; NPC ở bản đồ hợp với
// bước nhiệm vụ; thưởng `items` có thật + đường nhận được; việc phụ mỗi bản đồ dưới trần; "kỳ ngộ" KHÔNG
// `daily`; mỗi bản đồ đăng ký có ít nhất một NPC ở trạm.

import type { NpcDef } from "./npcs";
import { NPCS } from "./npcs";
import type { QuestDef } from "./quests";
import { QUESTS } from "./quests";

const hasOwn = (o: object, k: string): boolean => Object.prototype.hasOwnProperty.call(o, k);

/**
 * Lỗi kiểm chéo nội dung NPC ↔ nhiệm vụ (rỗng = hợp lệ). Mỗi dòng ghi id nhiệm vụ / NPC để biết lỗi ở đâu.
 * Chỉ kiểm tham chiếu giữa các bảng (NPC ↔ nhiệm vụ) + tính hiển thị cơ bản; KHÔNG đụng số liệu cân bằng.
 *
 * Nhận bảng NPC / nhiệm vụ tùy chọn (mặc định = bảng thật) để test có thể truyền bảng HỎNG chứng minh MỖI
 * luật bắt được lỗi tương ứng; `check:content` gọi không đối số (bảng thật).
 */
export function noiDungCheoViolations(
  npcs: readonly NpcDef[] = NPCS,
  quests: readonly QuestDef[] = QUESTS,
): string[] {
  const errs: string[] = [];
  // Dựng lại chỉ mục NPC từ bảng truyền vào (test truyền bảng hỏng thì tra đúng bảng đó, KHÔNG phải bảng thật).
  const npcById: Record<string, NpcDef> = Object.fromEntries(npcs.map((n) => [n.id, n]));

  // Luật 1: mọi nhiệm vụ có `giver` là NPC CÓ THẬT (NPC đó cũng là người nhận trả nhiệm vụ).
  for (const q of quests) {
    if (typeof q.giver !== "string" || !hasOwn(npcById, q.giver)) {
      errs.push(`nhiệm vụ ${q.id}: giver '${q.giver}' không phải NPC nào (NPCS / NPC_BY_ID)`);
    }
  }

  // Luật 2: mọi bước `talk` trong nhiệm vụ trỏ NPC CÓ THẬT (NPC đó phải tồn tại mới nói chuyện được).
  for (const q of quests) {
    for (const step of q.steps) {
      if (step.kind === "talk") {
        if (typeof step.npcId !== "string" || !hasOwn(npcById, step.npcId)) {
          errs.push(`nhiệm vụ ${q.id}: bước talk trỏ NPC '${step.npcId}' không phải NPC nào`);
        }
      }
    }
  }

  // Luật 3: mọi NPC có hội thoại (dialog KHÔNG rỗng) — NPC không có lời là lỗ hổng hiển thị khi tiến tới.
  for (const n of npcs) {
    if (!Array.isArray(n.dialog) || n.dialog.length === 0) {
      errs.push(`NPC ${n.id}: dialog rỗng (không có lời chào / hội thoại)`);
    }
  }

  return errs;
}
