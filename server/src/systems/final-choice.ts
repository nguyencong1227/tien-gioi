// Ba LỰA CHỌN CUỐI của truyện (chương 10, #1703 lát 10-E bước 2; hợp đồng `shared/src/final-choice.ts`, thiết kế `docs/THIET_KE_LUA_CHON_CUOI.md`): phần máy chủ.
// System KHÔNG chạm kho chân linh: ghi `Soul.finalChoice` đi qua `SoulStore.update` ở `WorldRoom.finalChoice` (nguyên tử, kiểm lại luật TRÊN bản mới nhất); ở đây chỉ có
//  - `finalChoiceStateOf` / `sendFinalChoiceState`: trạng thái gửi cho chủ (lựa chọn hiện tại + có được chọn ở kiếp này không);
//  - `applyFinalChoice`: hàm THUẦN dựng chân linh mới (lưu lựa chọn + đặt bộ đếm `choice:<id>` = 1, thành tựu / danh hiệu do `grantDue` cấp cùng lần ghi);
//  - `finalChoiceReaction`: câu NPC phản ứng chèn vào hộp thoại.
// Máy chủ quyết định mọi thứ: client chỉ gửi ý định (`choice`) và hiện `finalChoiceState`; cờ `canChoose` do máy chủ tính, KHÔNG tin client.
import {
  FINAL_CHOICE_QUEST_ID,
  canFinalChoose,
  finalChoiceLine,
  finalChoiceOf,
  isFinalChoice,
  socialCounterOf,
  socialTrack,
  type FinalChoiceId,
  type FinalChoiceStateMsg,
  type Soul,
} from "@tien-gioi/shared";
import type { PlayerCtrl, World } from "../world";
import { giveItem } from "./inventory";
import { spawnLoot } from "./loot";

/** Lý do một lần chọn bị từ chối (chỉ để chọn lời báo và ghi nhật ký; KHÔNG đổi gì ở chân linh). */
export type FinalChoiceRefusal = "bad" | "limbo" | "not_ready" | "already";

/** Đọc `choice` từ tin client: không phải object / `choice` lạ -> `undefined` (tin sai kiểu bị bỏ im lặng, như `parseTitleSet`). */
export function parseFinalChoice(m: unknown): FinalChoiceId | undefined {
  if (m === null || typeof m !== "object") return undefined;
  const c = (m as { choice?: unknown }).choice;
  return isFinalChoice(c) ? c : undefined;
}

/** Nhiệm vụ cuối chương 10 đã trả Ở KIẾP NÀY? (sổ nhiệm vụ được dựng lại rỗng mỗi lần đầu thai nên `done` chỉ nói về kiếp hiện tại.) */
export function finalQuestDone(c: PlayerCtrl): boolean {
  return c.quests.done.includes(FINAL_CHOICE_QUEST_ID);
}

/**
 * Lý do KHÔNG được chọn (hoặc `null` nếu được), theo bản chân linh đang giữ. Ở Hoàng Tuyền không chọn (kiếp đã khép, sổ nhiệm vụ chưa dựng lại).
 * `canFinalChoose` là luật duy nhất (thuần, dùng chung với client); hàm này chỉ tách lý do để báo đúng lời.
 */
export function finalChoiceRefusal(c: PlayerCtrl): FinalChoiceRefusal | null {
  if (c.limbo) return "limbo";
  const done = finalQuestDone(c);
  if (canFinalChoose(done, c.soul.finalChoice, c.soul.kiep)) return null;
  return done ? "already" : "not_ready";
}

/** Trạng thái gửi cho chủ: lựa chọn hiện tại của chân linh (`null` = chưa từng chọn) và cờ `canChoose` (máy chủ tính; client chỉ dùng cờ này). */
export function finalChoiceStateOf(c: PlayerCtrl): FinalChoiceStateMsg {
  return { choice: c.soul.finalChoice?.choice ?? null, canChoose: finalChoiceRefusal(c) === null };
}

/** Gửi `finalChoiceState` cho chủ. `quiet` = bỏ qua khi trạng thái là mặc định (chưa chọn, chưa được chọn): lúc VÀO PHÒNG gần như mọi người chơi ở trạng thái này, khỏi tốn một tin. */
export function sendFinalChoiceState(w: World, sid: string, quiet = false): void {
  const c = w.ctrl.get(sid);
  if (!c) return;
  const msg = finalChoiceStateOf(c);
  if (quiet && msg.choice === null && !msg.canChoose) return;
  w.events.finalChoiceState(sid, msg);
}

/**
 * Chân linh sau khi chọn `choice` ở kiếp `soul.kiep`: lưu `finalChoice` (ghi đè lựa chọn hiện tại của kiếp trước) và đặt bộ đếm `choice:<id>` = 1 (kiểu `max`: không bao giờ giảm).
 * THUẦN, không kiểm luật (người gọi kiểm `canFinalChoose` TRONG cùng `SoulStore.update`). Thành tựu / danh hiệu của lựa chọn do `grantDue` cấp ở lần ghi đó: mỗi lựa chọn từng chọn
 * mở danh hiệu của nó và GIỮ MÃI (kiếp sau đổi ý thì mở thêm cái mới, không mất cái cũ). `at` là ISO lúc chọn.
 */
export function applyFinalChoice(soul: Soul, choice: FinalChoiceId, at: string): Soul {
  const def = finalChoiceOf(choice);
  if (!def) return soul; // không xảy ra khi người gọi đã `parseFinalChoice`; hàng rào thứ hai
  return {
    ...soul,
    finalChoice: { choice, kiep: soul.kiep, at },
    social: socialTrack(soul.social, def.counter, 1).social,
  };
}

/**
 * Lần chọn này có phải LẦN ĐẦU chân linh chọn `choice` không? Sổ "đã nhận vật phẩm kỷ niệm" CHÍNH là bộ đếm `choice:<id>` (kiểu `max`, không bao giờ giảm) trong kho chân linh: đọc TRƯỚC khi ghi
 * (`applyFinalChoice` đặt nó = 1 trong cùng lần ghi), nên mỗi (linh hồn, lựa chọn) trao đúng MỘT lần; đổi ý sang lựa chọn khác ở kiếp sau thì món của lựa chọn mới được trao, món cũ không trao lại.
 */
export function isFirstChoice(soul: Soul, choice: FinalChoiceId): boolean {
  const def = finalChoiceOf(choice);
  return def !== undefined && socialCounterOf(soul.social, def.counter) < 1;
}

/**
 * Có được trao vật phẩm kỷ niệm không, SAU khi đã dựng chân linh mới `next` từ bản cũ `prev`: lần đầu chọn `choice` VÀ sổ đã THẬT SỰ ghi (bộ đếm >= 1 ở `next`). Nếu sổ không ghi được
 * (đầy khoá bộ đếm: `socialTrack` bỏ qua im lặng) thì KHÔNG trao: ưu tiên MẤT hơn nhân đôi, kiếp sau chọn lại cũng không có sổ để chặn nhân đôi.
 */
export function keepsakeDue(prev: Soul, next: Soul, choice: FinalChoiceId): boolean {
  const def = finalChoiceOf(choice);
  return (
    def !== undefined &&
    isFirstChoice(prev, choice) &&
    socialCounterOf(next.social, def.counter) >= 1
  );
}

/**
 * Trao vật phẩm kỷ niệm của `choice` vào túi `sid` (một cái). Túi đầy thì món rơi dưới chân, chỉ chủ nhặt được trước (như thưởng trùm thế giới). Gọi SAU khi sổ "đã nhận" đã nằm trong kho chân linh.
 * Trả id vật phẩm đã trao (hoặc `null` nếu lựa chọn / người chơi không hợp lệ).
 */
export function grantKeepsake(w: World, sid: string, choice: FinalChoiceId): string | null {
  const def = finalChoiceOf(choice);
  const p = w.state.players.get(sid);
  if (!def || !p || !w.ctrl.has(sid)) return null;
  const left = giveItem(w, sid, def.keepsakeId, 1);
  if (left > 0) spawnLoot(w, def.keepsakeId, left, p.x, p.y, sid);
  return def.keepsakeId;
}

/** Câu NPC `npcId` nói thêm theo lựa chọn HIỆN TẠI của chân linh người đang nói chuyện (chưa chọn / NPC không có câu -> `undefined`). */
export function finalChoiceReaction(c: PlayerCtrl, npcId: string): string | undefined {
  return finalChoiceLine(npcId, c.soul.finalChoice?.choice);
}
