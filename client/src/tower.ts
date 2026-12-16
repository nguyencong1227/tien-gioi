// Vô Nhai Uyên: phần CLIENT thuần (không DOM, không Phaser) cho HUD tầng và hộp thoại Thủ Môn (#2056, `docs/THIET_KE_VO_NHAI_UYEN.md` mục 7).
//
// Hợp đồng ở `shared/src/tower-msg.ts` (`TowerStateMsg`, `TOWER_MSG`). Client KHÔNG tin tin máy chủ: `readTowerState` kẹp / kiểm từng trường (máy chủ cũ hoặc build lệch hợp đồng thiếu
// trường, số lạ, chuỗi quá dài, khoá `constructor`...) và trả `undefined` cho tin hỏng để HUD giữ nguyên bản trước, không vẽ rác. Mọi chuỗi từ máy chủ chỉ được đưa vào DOM bằng `textContent`.
import {
  TOWER_DAILY_FLOORS,
  TOWER_ELEMENTS,
  TOWER_FLOORS,
  TOWER_FLOORS_PER_RUN,
  TOWER_FLOOR_NAMES,
  TOWER_MAX_MONSTERS,
  TOWER_NAME_MAX,
  TOWER_PARTY_MAX,
  TOWER_ROLES,
  TOWER_ROLE_NAMES,
  isTowerFloorNo,
  type TowerElement,
  type TowerPhase,
  type TowerRole,
  type TowerStateMsg,
} from "@tien-gioi/shared";
import { formatDungeonCountdown } from "./dungeon";

/** Hạn tối đa chấp nhận cho `deadlineInMs` (ms): lớn hơn thì coi là rác và kẹp (hạn tầng dài nhất vài phút). */
export const TOWER_DEADLINE_MAX_MS = 3_600_000;

/** Độ dài tối đa tên đạo hữu hiện trên HUD đội (cắt, không bỏ cả tin). */
export const TOWER_MEMBER_NAME_MAX = 24;

const hasOwn = (o: object, k: string): boolean => Object.prototype.hasOwnProperty.call(o, k);

/** Đọc trường của một object thường (chỉ thuộc tính RIÊNG: `constructor` / `__proto__` không lọt), `undefined` nếu không phải object. */
function field(raw: unknown, key: string): unknown {
  return raw !== null && typeof raw === "object" && !Array.isArray(raw) && hasOwn(raw, key)
    ? (raw as Record<string, unknown>)[key]
    : undefined;
}

/** Số nguyên kẹp trong [min, max]; không phải số hữu hạn thì `undefined`. */
function clampInt(v: unknown, min: number, max: number): number | undefined {
  if (typeof v !== "number" || !Number.isFinite(v)) return undefined;
  return Math.max(min, Math.min(max, Math.floor(v)));
}

function oneOf<T extends string>(v: unknown, list: readonly T[]): T | undefined {
  return typeof v === "string" ? list.find((x) => x === v) : undefined;
}

const PHASES: readonly TowerPhase[] = ["fighting", "cleared", "failed"];

/**
 * Bộ đọc KHÔNG TIN cho `towerState`. Trường định danh (`floor`, `element`, `kind`, `phase`, `goalRole`) sai thì bỏ cả tin (`undefined`); trường số bị kẹp về khoảng hợp lệ
 * (`goalLeft` <= `goalTotal` <= `TOWER_MAX_MONSTERS`, `deadlineInMs` 0..`TOWER_DEADLINE_MAX_MS`, `runFloors` 0..`TOWER_FLOORS_PER_RUN`, `best` 0..`TOWER_FLOORS`, `rewardsLeft` 0..`TOWER_DAILY_FLOORS`); cờ chỉ đúng khi
 * đúng là `true`; tên tầng thiếu / sai thì lấy từ bảng `TOWER_FLOOR_NAMES` của build này; danh sách đội cắt còn `TOWER_PARTY_MAX` người, bỏ mục hỏng.
 */
export function readTowerState(raw: unknown): TowerStateMsg | undefined {
  const floor = field(raw, "floor");
  if (!isTowerFloorNo(floor)) return undefined;
  const element: TowerElement | undefined = oneOf(field(raw, "element"), TOWER_ELEMENTS);
  const kind: TowerRole | undefined = oneOf(field(raw, "kind"), TOWER_ROLES);
  const goalRole: TowerRole | undefined = oneOf(field(raw, "goalRole"), TOWER_ROLES);
  const phase: TowerPhase | undefined = oneOf(field(raw, "phase"), PHASES);
  if (!element || !kind || !goalRole || !phase) return undefined;
  const goalTotal = clampInt(field(raw, "goalTotal"), 0, TOWER_MAX_MONSTERS);
  const goalLeftRaw = clampInt(field(raw, "goalLeft"), 0, TOWER_MAX_MONSTERS);
  const deadlineInMs = clampInt(field(raw, "deadlineInMs"), 0, TOWER_DEADLINE_MAX_MS);
  const runFloors = clampInt(field(raw, "runFloors"), 0, TOWER_FLOORS_PER_RUN);
  const best = clampInt(field(raw, "best"), 0, TOWER_FLOORS);
  const rewardsLeft = clampInt(field(raw, "rewardsLeft"), 0, TOWER_DAILY_FLOORS);
  if (
    goalTotal === undefined ||
    goalLeftRaw === undefined ||
    deadlineInMs === undefined ||
    runFloors === undefined ||
    best === undefined ||
    rewardsLeft === undefined
  )
    return undefined;
  const rawName = field(raw, "name");
  const name =
    typeof rawName === "string" && rawName.trim() !== ""
      ? rawName.trim().slice(0, TOWER_NAME_MAX)
      : (TOWER_FLOOR_NAMES[floor - 1] ?? `Tầng ${floor}`);
  const members: TowerStateMsg["members"] = [];
  const rawMembers = field(raw, "members");
  if (Array.isArray(rawMembers)) {
    for (const m of rawMembers) {
      if (members.length >= TOWER_PARTY_MAX) break;
      const n = field(m, "name");
      if (typeof n !== "string" || n.trim() === "") continue;
      members.push({
        name: n.trim().slice(0, TOWER_MEMBER_NAME_MAX),
        alive: field(m, "alive") === true,
      });
    }
  }
  return {
    floor,
    name,
    element,
    kind,
    phase,
    goalRole,
    goalLeft: Math.min(goalLeftRaw, goalTotal),
    goalTotal,
    deadlineInMs,
    runFloors,
    best,
    rewarded: field(raw, "rewarded") === true,
    rewardsLeft,
    canNext: field(raw, "canNext") === true,
    members,
  };
}

/** Tên hệ bằng tiếng Việt (khoá kiểu `Record` nên thêm hệ mới ở `shared/` mà quên ở đây là lỗi biên dịch). */
export const TOWER_ELEMENT_NAMES: Readonly<Record<TowerElement, string>> = {
  kim: "Kim",
  moc: "Mộc",
  thuy: "Thủy",
  hoa: "Hỏa",
  tho: "Thổ",
};

export interface TowerPhaseView {
  label: string;
  tone: "info" | "warn" | "good" | "bad";
}

/** Nhãn và tông màu theo pha của tầng. */
export function towerPhaseInfo(phase: TowerPhase): TowerPhaseView {
  switch (phase) {
    case "fighting":
      return { label: "Đang chiến đấu", tone: "warn" };
    case "cleared":
      return { label: "Qua tầng · Nhặt chiến lợi phẩm", tone: "good" };
    case "failed":
      return { label: "Thất bại · Sắp bị đưa ra", tone: "bad" };
  }
}

export interface TowerMemberView {
  name: string;
  alive: boolean;
  /** Chữ hiện trên HUD: `● tên` còn đứng, `✕ tên (Đã gục)` đã gục */
  text: string;
}

/** Mọi thứ HUD cần vẽ cho MỘT bản `towerState` (thuần, không DOM). Đồng hồ đếm mượt do UI tự chạy từ `deadlineMs`. */
export interface TowerHudView {
  /** "Tầng 7 / 40" */
  title: string;
  /** "Tên tầng · Hệ Kim" */
  subtitle: string;
  phase: TowerPhaseView;
  /** "Hạ Tinh anh: còn 3 / 5" (pha `cleared`: "Đã hạ đủ mục tiêu") */
  goalText: string;
  /** Tiến độ mục tiêu 0..100 */
  goalPct: number;
  /** Hạn còn lại của pha (ms, đã kẹp), cho đồng hồ */
  deadlineMs: number;
  /** "03:20" lúc nhận tin */
  timerText: string;
  /** "Lần mở này: 3 / 10 tầng" */
  runText: string;
  /** "Kỷ lục: tầng 12" (rỗng khi chưa thắng tầng nào) */
  bestText: string;
  /**
   * Dòng thưởng / lượt ngày (luôn có; dùng `rewardsLeft` của máy chủ): đang đánh hoặc thua = "Hôm nay còn N / 10 tầng có thưởng"; qua tầng = đã nhận thưởng (kèm số còn lại), hoặc LÝ DO không có:
   * hôm nay đã đủ 10 tầng tính thưởng (`rewardsLeft = 0`), còn lượt mà vẫn không thưởng = chưa mở tới tầng này hoặc chưa ra đòn (máy chủ không ghi / không thưởng cho họ).
   */
  rewardText: string;
  /** Nút "Lên tầng kế": chỉ đội trưởng, lúc `cleared`, máy chủ cho phép */
  showNext: boolean;
  /** Nút "Rời": mọi lúc trừ khi sắp bị đưa ra */
  showLeave: boolean;
  members: TowerMemberView[];
}

/** Dòng thưởng / lượt ngày theo pha và `rewardsLeft` của CHÍNH người nhận (xem `TowerHudView.rewardText`). */
function rewardLine(msg: TowerStateMsg): string {
  const left = `${msg.rewardsLeft} / ${TOWER_DAILY_FLOORS}`;
  if (msg.phase !== "cleared") return `Hôm nay còn ${left} tầng có thưởng.`;
  if (msg.rewarded) return `Đã nhận thưởng · hôm nay còn ${left}.`;
  if (msg.rewardsLeft <= 0) return `Hôm nay đã đủ ${TOWER_DAILY_FLOORS} tầng tính thưởng.`;
  return "Không có thưởng: chưa mở tới tầng này hoặc chưa ra đòn.";
}

/** Dựng mô hình hiển thị từ một `towerState` ĐÃ qua `readTowerState` (hoặc bản dựng tay đúng kiểu). */
export function towerHudView(msg: TowerStateMsg): TowerHudView {
  const cleared = msg.phase === "cleared";
  const done = msg.goalTotal - msg.goalLeft; // có thể âm với bản dựng tay lệch: kẹp ở `goalPct` bên dưới
  // Pha `cleared` luôn đầy thanh (kể cả khi `goalLeft` còn lệch); tổng 0 thì 0 %, không chia cho 0
  const pct = cleared ? 100 : msg.goalTotal > 0 ? Math.round((done / msg.goalTotal) * 100) : 0;
  const roleName = TOWER_ROLE_NAMES[msg.goalRole];
  return {
    title: `Tầng ${msg.floor} / ${TOWER_FLOORS}`,
    subtitle: `${msg.name} · Hệ ${TOWER_ELEMENT_NAMES[msg.element]}`,
    phase: towerPhaseInfo(msg.phase),
    goalText: cleared
      ? "Đã hạ đủ mục tiêu"
      : `Hạ ${roleName}: còn ${msg.goalLeft} / ${msg.goalTotal}`,
    goalPct: Math.max(0, Math.min(100, pct)),
    deadlineMs: msg.deadlineInMs,
    timerText: formatDungeonCountdown(msg.deadlineInMs),
    runText: `Lần mở này: ${msg.runFloors} / ${TOWER_FLOORS_PER_RUN} tầng`,
    bestText: msg.best > 0 ? `Kỷ lục: tầng ${msg.best}` : "",
    rewardText: rewardLine(msg),
    showNext: cleared && msg.canNext,
    showLeave: msg.phase !== "failed",
    members: msg.members.map((m) => ({
      name: m.name,
      alive: m.alive,
      text: m.alive ? `● ${m.name}` : `✕ ${m.name} (Đã gục)`,
    })),
  };
}

// ---------------------------------------------------------------------------------------------
// Chữ riêng của tháp trên khung HUD bí cảnh (tháp dùng chung `#dungeon-hud`: không hình mới), thử nghiệm giả, chữ khi gục
// ---------------------------------------------------------------------------------------------

/** Nhãn nút Rời, nút Lên tầng kế và câu hộp xác nhận rời khi đang ở trong tháp. */
export const TOWER_LEAVE_LABEL = "Rời Tháp";
export const TOWER_NEXT_LABEL = "Lên tầng kế";
export const TOWER_LEAVE_CONFIRM_TEXT = "Xác nhận rời Vô Nhai Uyên về chỗ vào?";

/** Các dòng phụ dưới thanh mục tiêu (lần mở, kỷ lục, thưởng), bỏ dòng rỗng. */
export function towerExtraLines(view: TowerHudView): string[] {
  return [view.runText, view.bestText, view.rewardText].filter((t) => t !== "");
}

/** Chữ chính trên lớp phủ khi gục trong tháp (không nhắc Hoàng Tuyền; tháp có trần thưởng NGÀY riêng, `TOWER_DAILY_FLOORS` tầng). */
export function towerFallenDeathText(remSec: number, rewardsLeft?: number): string {
  const sec = Math.max(0, Math.ceil(remSec));
  const countStr =
    rewardsLeft !== undefined
      ? ` Còn ${Math.max(0, Math.min(TOWER_DAILY_FLOORS, Math.floor(rewardsLeft)))}/${TOWER_DAILY_FLOORS} tầng có thưởng hôm nay.`
      : "";
  return `Ngươi đã gục! Bị đưa ra khỏi Vô Nhai Uyên sau ${sec}s.${countStr}`;
}

/** Toast khi đã bị đưa ra khỏi tháp (gục KHÔNG trừ lượt thưởng: khác bí cảnh). */
export function towerFallenToastText(rewardsLeft?: number): string {
  const countStr =
    rewardsLeft !== undefined
      ? ` Hôm nay còn ${Math.max(0, Math.min(TOWER_DAILY_FLOORS, Math.floor(rewardsLeft)))}/${TOWER_DAILY_FLOORS} tầng có thưởng.`
      : "";
  return `Ngươi đã bị đưa ra khỏi Vô Nhai Uyên.${countStr}`;
}

/**
 * Chế độ máy chủ tháp giả (`?tower=mock`): HUD tháp hiện với tin mẫu mà không cần đội / NPC (`TOWER_NPCS` còn rỗng, E thêm ở T4). Chỉ bật khi DEV hoặc URL có `?debug`,
 * như `isMockDungeonEnabled`.
 */
export function isMockTowerEnabled(
  search: string = typeof location !== "undefined" ? location.search : "",
  isDev: boolean = typeof import.meta !== "undefined" && Boolean(import.meta.env?.DEV),
): boolean {
  const params = new URLSearchParams(search);
  if (params.get("tower") !== "mock") return false;
  return isDev || params.has("debug");
}

/** Tin mẫu cho `?tower=mock` (thử bằng mắt, chụp ảnh, kiểm Chrome). Dựng mới mỗi lần gọi. */
export const MOCK_TOWER_SAMPLES = {
  /** Đang đánh tầng 7 (tinh anh hệ Kim): hạ 3 trên 5, đội có một người gục */
  fighting(): TowerStateMsg {
    return {
      floor: 7,
      name: TOWER_FLOOR_NAMES[6] ?? "Tầng 7",
      element: "kim",
      kind: "tinh_anh",
      phase: "fighting",
      goalRole: "tinh_anh",
      goalLeft: 2,
      goalTotal: 5,
      deadlineInMs: 200_000,
      runFloors: 3,
      best: 12,
      rewarded: false,
      rewardsLeft: 7, // hôm nay còn 7 / 10 tầng có thưởng
      canNext: false,
      members: [
        { name: "Tô Vân Hạc", alive: true },
        { name: "Hạ Thanh Linh", alive: true },
        { name: "Mạc Khinh Trần", alive: false },
      ],
    };
  },
  /** Vừa qua tầng 7, đội trưởng được lên tầng kế */
  cleared(): TowerStateMsg {
    return {
      ...MOCK_TOWER_SAMPLES.fighting(),
      phase: "cleared",
      goalLeft: 0,
      deadlineInMs: 27_000,
      rewarded: true,
      rewardsLeft: 6, // vừa nhận thưởng tầng này: còn 6 / 10
      canNext: true,
    };
  },
  /** Thua tầng 7: sắp bị đưa ra */
  failed(): TowerStateMsg {
    return { ...MOCK_TOWER_SAMPLES.fighting(), phase: "failed", deadlineInMs: 3_000 };
  },
} as const;

/**
 * Tầng cao nhất đã thắng đọc từ tin `soul` (`SoulView.tower`, KHÔNG TIN): số nguyên kẹp 0..`TOWER_FLOORS`; thiếu / sai kiểu / không hữu hạn / khoá thừa kế = 0 (chưa thắng tầng nào,
 * máy chủ bỏ trống khoá khi `best = 0`).
 */
export function readTowerBest(raw: unknown): number {
  if (raw === null || typeof raw !== "object" || Array.isArray(raw) || !hasOwn(raw, "tower"))
    return 0;
  const v = (raw as Record<string, unknown>).tower;
  if (typeof v !== "number" || !Number.isFinite(v)) return 0;
  return Math.max(0, Math.min(TOWER_FLOORS, Math.floor(v)));
}
