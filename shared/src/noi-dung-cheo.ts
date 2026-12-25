// Kiểm CHÉO nội dung NPC ↔ bản đồ ↔ nhiệm vụ (issue #2040, QUYET_DINH_M3 mục 83): hàm thuần trên bảng
// thật, dùng trong test và `npm run check:content`. Cho MỌI đợt nội dung sắp tới (E / D / G thêm hàng chục
// NPC, việc phụ, kỳ ngộ): bắt dữ liệu gãy giữa các bảng trước khi vào game.
//
// LÁT 1 (khung + luật tham chiếu + hội thoại):
//   Luật 1: mọi nhiệm vụ `giver` là NPC CÓ THẬT (NPC cũng là người nhận trả).
//   Luật 2: mọi bước `talk` trong nhiệm vụ trỏ NPC CÓ THẬT.
//   Luật 3: mọi NPC có hội thoại (dialog KHÔNG rỗng, KHÔNG thừa khoảng trắng) — NPC câm / lời thừa là lỗ hổng hiển thị.
// LÁT 2 (chéo bản đồ ↔ nhiệm vụ ↔ quái):
//   Luật 4: mọi bước `kill` nhắm quái SINH ĐƯỢC (cap > 0) ở bản đồ của NPC giao — bắt "đi giết X" mà X không
//           xuất hiện gần người giao (sai bản đồ, hoặc quái chưa bật sinh).
//   Luật 5: mọi bản đồ ĐĂNG KÝ (trừ `BRANCH_MAP_IDS` — yêu tộc MỞ NHƯNG TRỐNG, chưa NPC) có ≥1 NPC ở trạm.
//   Luật 6: "Kỳ ngộ: ..." (COT_TRUYEN 11.4: điểm kỳ ngộ CỐ ĐỊNH, mỗi kiếp MỘT lần) KHÔNG được `daily`.
//   Luật 7: mọi bước `collect` đòi vật phẩm RƠI ĐƯỢC từ >=1 quái cap > 0 ở bản đồ của NPC giao — mở rộng Luật 4
//           từ `kill` sang `collect`: bắt "gom X" mà X không ai rơi gần người giao (sai bản đồ / quái chưa bật rơi).
// Chưa làm (ghi lại để lần sau): vị trí NPC trên ô đi được / không chồng / trong tầm lối đi (data-integrity
// đã canh inTown + circleBlocked + cách >64px); thưởng `items` có thật (itemSourceViolations đã canh); việc
// phụ mỗi bản đồ dưới trần (`QUEST_EXP_CAP_SIDE` chưa là hằng `shared/`); NPC ở bản đồ hợp bước `talk`.

import type { NpcDef } from "./npcs";
import { NPCS } from "./npcs";
import type { QuestDef } from "./quests";
import { QUESTS } from "./quests";
import { BRANCH_MAP_IDS, DEFAULT_MAP_ID, getMap, MAPS } from "./map";
import { DROP_TABLES } from "./items";

const hasOwn = (o: object, k: string): boolean => Object.prototype.hasOwnProperty.call(o, k);

/**
 * Lỗi kiểm chéo nội dung NPC ↔ bản đồ ↔ nhiệm vụ (rỗng = hợp lệ). Mỗi dòng ghi id nhiệm vụ / NPC / bản đồ để
 * biết lỗi ở đâu. Chỉ kiểm tham chiếu giữa các bảng + tính hiển thị cơ bản; KHÔNG đụng số liệu cân bằng.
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

  // Luật 3: mọi NPC có hội thoại (dialog KHÔNG rỗng, KHÔNG dòng thừa / rỗng, KHÔNG khoảng trắng đầu-cuối) —
  // NPC không có lời hoặc lời thừa khoảng trắng là lỗ hổng hiển thị khi tiến tới.
  for (const n of npcs) {
    if (!Array.isArray(n.dialog) || n.dialog.length === 0) {
      errs.push(`NPC ${n.id}: dialog rỗng (không có lời chào / hội thoại)`);
      continue;
    }
    n.dialog.forEach((line, i) => {
      // `line !== line.trim()` bắt khoảng trắng thừa đầu/cuối; `line.trim() === ""` bắt dòng rỗng / chỉ khoảng trắng.
      if (typeof line !== "string" || line.trim() === "" || line !== line.trim()) {
        errs.push(
          `NPC ${n.id}: lời thoại dòng ${i} rỗng hoặc thừa khoảng trắng (${JSON.stringify(line)})`,
        );
      }
    });
  }

  // Luật 4: mọi bước `kill` nhắm quái SINH ĐƯỢC (cap > 0) ở bản đồ của NPC giao. Bắt nhiệm vụ "đi giết X" mà X
  // không xuất hiện gần người giao (quái ở bản đồ khác, hoặc quái chưa bật sinh) — dữ liệu gãy trước khi vào game.
  for (const q of quests) {
    const giver = hasOwn(npcById, q.giver) ? npcById[q.giver] : undefined;
    if (!giver) continue; // luật 1 đã báo giver sai; đừng báo trùng.
    const map = getMap(giver.mapId ?? DEFAULT_MAP_ID);
    if (!map) continue; // bản đồ NPC đứng KHÔNG tồn tại: để data-integrity bắt (ở đây không có map để tra quái).
    for (const step of q.steps) {
      if (step.kind === "kill" && map.monsterCapOf(step.monster) === 0) {
        errs.push(
          `nhiệm vụ ${q.id}: giết '${step.monster}' nhưng quái KHÔNG sinh ở bản đồ ${map.def.id} của NPC '${q.giver}' (cap 0 — sai bản đồ hoặc quái chưa bật sinh)`,
        );
      }
    }
  }

  // Luật 5: mọi bản đồ ĐĂNG KÝ (trừ `BRANCH_MAP_IDS` — bản đồ yêu tộc MỞ NHƯNG TRỐNG, chưa NPC) có ≥1 NPC ở trạm.
  // Bản đồ trống không ai giao / nhận việc, không đổi đồ: lỗ hổng khi người chơi qua cổng. Miễn theo `BRANCH_MAP_IDS`
  // (đã có test riêng) để bản đồ yêu tộc mới đổ nội dung sau KHÔNG báo sai.
  for (const def of MAPS) {
    if (BRANCH_MAP_IDS.includes(def.id)) continue;
    const count = npcs.filter((n) => (n.mapId ?? DEFAULT_MAP_ID) === def.id).length;
    if (count === 0) {
      errs.push(
        `bản đồ ${def.id}: KHÔNG có NPC nào ở trạm (không ai giao / nhận việc, không đổi đồ)`,
      );
    }
  }

  // Luật 6: "Kỳ ngộ: ..." (COT_TRUYEN 11.4: điểm kỳ ngộ CỐ ĐỊNH, mỗi kiếp chỉ làm MỘT lần) KHÔNG được `daily`.
  // Việc phụ hằng ngày lặp được, nhưng "kỳ ngộ" là sự kiện một lần — đánh `daily` sẽ cho làm đi làm lại.
  for (const q of quests) {
    if (q.daily && /^Kỳ ngộ:/.test(q.title)) {
      errs.push(`nhiệm vụ ${q.id}: "kỳ ngộ" (title "${q.title}") KHÔNG được lặp hằng ngày (daily)`);
    }
  }

  // Luật 7: mọi bước `collect` đòi vật phẩm RƠI ĐƯỢC từ >=1 quái SINH ĐƯỢC (cap > 0) ở bản đồ của NPC giao —
  // mở rộng Luật 4 từ `kill` sang `collect`: bắt "gom X vảy" mà X không ai rơi gần người giao. Ví dụ thực tế
  // (#2820): việc thu thập đòi `vay_mang` nhưng người giao ở Ma Xà Hoang — chỉ có Xà tộc, KHÔNG loài nào rơi
  // `vay_mang` (chỉ `mang` / `yeu_vuong`) → người chơi giết mãi không ra, phải quay về bản đồ khác. Vật phẩm
  // chỉ có qua đan / cửa hàng (KHÔNG rơi từ quái) sẽ bị báo; nếu có trường hợp hợp lệ đó, thêm ngoại lệ ở đây
  // thay vì nới luật.
  for (const q of quests) {
    const giver = hasOwn(npcById, q.giver) ? npcById[q.giver] : undefined;
    if (!giver) continue; // luật 1 đã báo giver sai; đừng báo trùng.
    const map = getMap(giver.mapId ?? DEFAULT_MAP_ID);
    if (!map) continue; // bản đồ NPC đứng KHÔNG tồn tại: để data-integrity bắt (ở đây không có map để tra quái).
    for (const step of q.steps) {
      if (step.kind !== "collect") continue;
      const sources = Object.entries(DROP_TABLES).filter(
        ([m, entries]) => map.monsterCapOf(m) > 0 && entries.some((d) => d.itemId === step.itemId),
      );
      if (sources.length === 0) {
        errs.push(
          `nhiệm vụ ${q.id}: gom '${step.itemId}' nhưng KHÔNG có quái nào rơi nó ở bản đồ ${map.def.id} của NPC '${q.giver}' (cap 0 — sai bản đồ hoặc quái chưa bật rơi)`,
        );
      }
    }
  }

  return errs;
}
