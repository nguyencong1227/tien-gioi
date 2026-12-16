// Tin nhắn của Vô Nhai Uyên (`docs/THIET_KE_VO_NHAI_UYEN.md` mục 7): tên tin, kiểu và bộ đọc KHÔNG TIN (mẫu `look-msg.ts`).
//
// Hợp đồng (máy chủ đăng ký bằng `this.on(...)` có giới hạn tần suất, `rate-limit.ts`, và thêm vào `server/scripts/red-team.ts`, ở lát T2):
//  - `towerEnter` (client -> máy chủ): người chơi đứng gần Thủ Môn Vô Nhai `npcId` (trong `NPC_RANGE`) chọn vào tầng `floor`; máy chủ kiểm `towerCanEnter`
//    (<= tầng cao nhất đã thắng + 1), cỡ đội, cảnh giới, hồi sau khi thua (`TOWER_RETRY_MS`) rồi mở phòng tạm cho cả đội.
//  - `towerNext` (client -> máy chủ, rỗng): đội trưởng chọn LÊN TẦNG KẾ sau khi thắng (trong `TOWER_LOOT_MS`, tối đa `TOWER_FLOORS_PER_RUN` tầng một lần mở).
//  - `towerLeave` (client -> máy chủ, rỗng): rời tháp về chỗ vào.
//  - `towerState` (máy chủ -> thành viên đội trong phòng tháp): trạng thái cho HUD, mỗi `TOWER_STATE_MS` và khi đổi pha. Tin sai kiểu bị bỏ không trả lời
//    (bộ đọc trả `undefined`).
//  - KHÔNG tăng `PROTOCOL_VERSION`: chỉ thêm tin (máy chủ cũ bỏ qua tin mới, client cũ không đọc `towerState`).
import { isTowerFloorNo, type TowerElement, type TowerKind, type TowerRole } from "./tower";

export const TOWER_MSG = {
  enter: "towerEnter",
  next: "towerNext",
  leave: "towerLeave",
  state: "towerState",
} as const;

/** Gửi `towerState` tối đa chừng này (ms) một lần: 1 lần / giây, không mỗi tick. */
export const TOWER_STATE_MS = 1000;

/** id NPC trong tin nhắn: chữ thường, số, gạch dưới (như `NPCS`). */
export const TOWER_NPC_ID_RE = /^[a-z][a-z0-9_]{0,39}$/;

export interface TowerEnterMsg {
  npcId: string;
  /** Tầng muốn vào, 1..`TOWER_FLOORS` (còn kiểm `towerCanEnter` ở máy chủ) */
  floor: number;
}

/** `towerNext` / `towerLeave` không có nội dung: máy chủ KHÔNG đọc gì từ client ở hai tin này (không cần bộ đọc). */
export type TowerNextMsg = Record<string, never>;
export type TowerLeaveMsg = Record<string, never>;

const hasOwn = (o: object, k: string): boolean => Object.prototype.hasOwnProperty.call(o, k);

function field(raw: unknown, key: string): unknown {
  return raw !== null && typeof raw === "object" && !Array.isArray(raw) && hasOwn(raw, key)
    ? (raw as Record<string, unknown>)[key]
    : undefined;
}

export function parseTowerEnter(raw: unknown): TowerEnterMsg | undefined {
  const npcId = field(raw, "npcId");
  const floor = field(raw, "floor");
  if (typeof npcId !== "string" || !TOWER_NPC_ID_RE.test(npcId) || !isTowerFloorNo(floor))
    return undefined;
  return { npcId, floor };
}

/**
 * Pha của một tầng: `fighting` đang đánh; `cleared` vừa thắng, đang trong cửa sổ nhặt đồ / chờ đội trưởng chọn; `failed` thua (hết hạn / cả đội gục hoặc rời)
 * và sắp bị đưa ra.
 */
export type TowerPhase = "fighting" | "cleared" | "failed";

/** Máy chủ -> thành viên đội trong phòng tháp. Trường riêng của người nhận (`best`, `rewarded`) khác nhau giữa các thành viên. */
export interface TowerStateMsg {
  floor: number;
  /** Tên tầng (`TOWER_FLOOR_NAMES`) */
  name: string;
  element: TowerElement;
  kind: TowerKind;
  phase: TowerPhase;
  /** Vai của mục tiêu (= `kind`) và số còn lại / tổng phải hạ */
  goalRole: TowerRole;
  goalLeft: number;
  goalTotal: number;
  /** Còn bao nhiêu ms tới hạn của pha hiện tại (hạn tầng khi `fighting`, hết cửa sổ nhặt đồ khi `cleared`); đồng hồ của máy chủ */
  deadlineInMs: number;
  /** Số tầng đã đi trong lần mở này / tối đa (`TOWER_FLOORS_PER_RUN`) */
  runFloors: number;
  /** Tầng cao nhất đã thắng của NGƯỜI NHẬN (0..`TOWER_FLOORS`) */
  best: number;
  /** Tầng này được tính thưởng hôm nay cho NGƯỜI NHẬN (còn trong trần ngày) */
  rewarded: boolean;
  /** Số tầng còn được tính thưởng hôm nay của NGƯỜI NHẬN (0..`TOWER_DAILY_FLOORS`, `towerRewardsLeft`): HUD nói rõ "hôm nay còn N / 10 tầng thưởng" và lý do không thưởng */
  rewardsLeft: number;
  /** Đội trưởng được chọn "Lên tầng kế" lúc này (`cleared`, còn tầng và còn lượt trong lần mở) */
  canNext: boolean;
  members: { name: string; alive: boolean }[];
}
