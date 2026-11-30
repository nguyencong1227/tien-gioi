// Luồng mở hộp "Ba lựa chọn cuối" của truyện (chương 10, #1703 lát 10-E; hợp đồng `shared/src/final-choice.ts`, thiết kế `docs/THIET_KE_LUA_CHON_CUOI.md` mục 4).
// Module THUẦN, nhỏ, ở gói khởi động (không import `panels/*`): quyết định "khi nào tự mở hộp" từ tin `finalChoiceState` của máy chủ, còn phần vẽ hộp nằm ở `panels/final-choice.ts` (nạp lười).
//
// Vì sao cần cờ riêng thay vì "mở mỗi lần nhận canChoose = true": MỖI BẢN ĐỒ LÀ MỘT PHÒNG, đi qua cổng là vào phòng mới nên máy chủ gửi LẠI `finalChoiceState` (mục 3.5 của tài liệu thiết kế). Người đã đóng
// hộp mà chưa chọn sẽ bị hộp bật lại ở mọi bản đồ nếu mở theo từng tin. Nên: TỰ MỞ đúng MỘT lần mỗi phiên trang (cờ nằm ở biến module, sống qua các lần đổi phòng, mất khi tải lại trang) và
// luôn có nút HUD "Lựa chọn cuối" để mở lại. `canChoose` về false (đã chọn, kiếp mới) thì cờ về mới: lần `canChoose` = true kế tiếp lại tự mở.
import { isFinalChoice, type FinalChoiceId, type FinalChoiceStateMsg } from "@tien-gioi/shared";

/** Làm sạch tin `finalChoiceState` từ máy chủ (không tin kiểu): sai dạng -> `null` (bỏ tin). `choice` lạ coi như chưa chọn. */
export function parseFinalChoiceState(raw: unknown): FinalChoiceStateMsg | null {
  if (raw === null || typeof raw !== "object" || Array.isArray(raw)) return null;
  const r = raw as Record<string, unknown>;
  if (typeof r.canChoose !== "boolean") return null;
  const choice: FinalChoiceId | null = isFinalChoice(r.choice) ? r.choice : null;
  return { choice, canChoose: r.canChoose };
}

/** Trạng thái luồng giữa các tin. */
export interface FinalChoiceFlow {
  /** Lần nhận tin gần nhất cho phép chọn (nút HUD hiện). */
  canChoose: boolean;
  /** Đã TỰ MỞ hộp cho đợt `canChoose` hiện tại (không tự mở lần nữa). */
  autoOpened: boolean;
}

export const INITIAL_FINAL_CHOICE_FLOW: FinalChoiceFlow = { canChoose: false, autoOpened: false };

export interface FinalChoiceStep {
  flow: FinalChoiceFlow;
  /** Hiện nút HUD "Lựa chọn cuối". */
  showButton: boolean;
  /** Tự mở hộp NGAY (người gọi còn chờ hộp thoại NPC đóng xong nếu đang mở). */
  autoOpen: boolean;
  /** Đóng hộp đang mở (không còn được chọn: vừa chọn xong, hoặc kiếp mới). */
  closeBox: boolean;
}

/** Bước kế của luồng khi nhận một tin đã làm sạch. THUẦN: không đụng DOM. */
export function stepFinalChoice(prev: FinalChoiceFlow, msg: FinalChoiceStateMsg): FinalChoiceStep {
  if (!msg.canChoose) {
    return {
      flow: { canChoose: false, autoOpened: false },
      showButton: false,
      autoOpen: false,
      closeBox: true,
    };
  }
  const autoOpen = !prev.autoOpened;
  return {
    flow: { canChoose: true, autoOpened: true },
    showButton: true,
    autoOpen,
    closeBox: false,
  };
}
