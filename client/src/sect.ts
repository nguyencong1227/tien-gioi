// Logic thuần phía client cho Tông môn (M3 bước 6, #230)
// Không phụ thuộc DOM, an toàn chạy cả trong node / test.

import { HIDDEN_PLACE_ID, HIDDEN_PLACE_LABEL } from "./hidden-place";
import {
  type SectRank,
  SECT_RANK_LABEL,
  SECT_ELDERS_MAX,
  SECT_MAX_MEMBERS,
  SECT_TERMS,
  sectKey,
  type SectView,
  type SectMember,
  type SectLogEntry,
  type SectPresenceMsg,
  type SectPresenceEntry,
  type SectInvitedMsg,
  compareSectMembers,
  getMap,
  realmLabel,
} from "@tien-gioi/shared";

/** Định dạng đếm ngược lời mời tông môn (ví dụ: "30s", "5s") */
export function formatSectInviteCountdown(remMs: number): string {
  if (!Number.isFinite(remMs) || remMs <= 0) return "0s";
  const sec = Math.max(1, Math.ceil(remMs / 1000));
  return `${sec}s`;
}

/** Định dạng số dư quỹ tông môn (ví dụ: "1.000", "125.000") */
export function formatSectTreasury(amount: number): string {
  if (!Number.isFinite(amount) || amount <= 0) return "0";
  return amount.toLocaleString("vi-VN");
}

/** Chuỗi hiển thị chức vụ */
export function formatSectRole(rank: SectRank): string {
  return SECT_RANK_LABEL[rank] ?? rank;
}

/**
 * Định dạng một dòng biến động kho tông môn
 * Ví dụ: "10:30 · Phó Hồng Ngạn đã góp +50.000 Linh thạch"
 */
export function formatSectLog(log: SectLogEntry): string {
  const d = new Date(log.at);
  const hh = String(d.getHours()).padStart(2, "0");
  const mm = String(d.getMinutes()).padStart(2, "0");
  const timeStr = `${hh}:${mm}`;
  const amountStr = log.amount.toLocaleString("vi-VN");
  if (log.kind === "deposit") {
    return `${timeStr} · ${log.name} đã góp +${amountStr} Linh thạch`;
  }
  return `${timeStr} · ${log.name} đã rút -${amountStr} Linh thạch`;
}

/** Sắp xếp danh sách thành viên bằng compareSectMembers từ shared */
export function sortSectMembers(members: readonly SectMember[]): SectMember[] {
  return [...members].sort(compareSectMembers);
}

/** Định dạng dòng tóm tắt số lượng thành viên tông môn (ví dụ: "Tổng số: 2 / 30") */
export function formatSectMembersSummary(count: number, max: number = SECT_MAX_MEMBERS): string {
  const safeCount = Math.max(0, Number.isFinite(count) ? Math.floor(count) : 0);
  return `Tổng số: ${safeCount} / ${max}`;
}

/** Các hành động tông môn cần hộp xác nhận trong game (#246; "Giải tán" có ô riêng hai bước) */
export type SectConfirmKind = "transfer" | "kick" | "leave";

/** Nội dung hộp xác nhận trong game: câu hỏi + chữ trên nút đồng ý */
export function sectConfirmText(
  kind: SectConfirmKind,
  name = "",
  leaveNote = "",
): { text: string; ok: string } {
  switch (kind) {
    case "transfer":
      return {
        text: `Nhường vị Tông chủ cho ${name}? Ngươi sẽ thành Trưởng lão.`,
        ok: "Nhường vị",
      };
    case "kick":
      return { text: `Trục xuất ${name} khỏi tông môn?`, ok: "Trục xuất" };
    case "leave":
      // `leaveNote` (M8.6): hậu quả về cống hiến / công tích sẽ mất (`hallLeaveWarning`)
      return {
        text: leaveNote
          ? `Rời khỏi tông môn? ${leaveNote} Ngươi cũng sẽ mất biệt hiệu.`
          : "Rời khỏi tông môn? Ngươi sẽ mất biệt hiệu.",
        ok: "Rời tông môn",
      };
  }
}

export interface MergedSectMember extends SectMember {
  online: boolean;
  realm?: number;
  tier?: number;
  mapId?: string;
}

/** Kết hợp danh sách thành viên tông môn với trạng thái trực tuyến từ SectPresenceMsg (dùng sectKey NFC) */
export function mergeMemberPresence(
  members: readonly SectMember[],
  presence: SectPresenceMsg | null,
): MergedSectMember[] {
  const onlineMap = new Map<string, SectPresenceEntry>();
  if (presence && Array.isArray(presence.online)) {
    for (const o of presence.online) {
      onlineMap.set(sectKey(o.name), o);
    }
  }

  const sorted = sortSectMembers(members);
  return sorted.map((m) => {
    const onl = onlineMap.get(sectKey(m.name));
    if (onl) {
      return {
        ...m,
        online: true,
        realm: onl.realm,
        tier: onl.tier,
        mapId: onl.mapId,
      };
    }
    return {
      ...m,
      online: false,
    };
  });
}

/** Nhãn khi `mapId` không phải bản đồ client biết (bản cũ gặp bản đồ mới): không hiện id thô cho người chơi. */
export const UNKNOWN_MAP_LABEL = "vùng lạ";

/**
 * Tên bản đồ cho người chơi (`MapDef.name`), KHÔNG bao giờ là id thô ("hac_phong"). Dùng chung cho bảng tổ đội và
 * tông môn (M6 #409): bản đồ mới (Âm Sương Trạch) tự hiện đúng tên mà không phải chép cứng chuỗi nào ở client.
 * `getMap` tra theo bảng nên id độc ("constructor", "__proto__") trả `undefined` chứ không ném lỗi.
 */
export function mapLabelOf(mapId: string): string {
  if (mapId === HIDDEN_PLACE_ID) return HIDDEN_PLACE_LABEL;
  return getMap(mapId)?.def.name ?? UNKNOWN_MAP_LABEL;
}

/** Dòng trạng thái của một thành viên tông môn: "Offline", hoặc "Online · <cảnh giới> · <tên bản đồ>" (bỏ phần thiếu). */
export function sectMemberStatusText(m: MergedSectMember): string {
  if (!m.online) return "Offline";
  const parts = ["Online"];
  if (m.realm !== undefined && m.tier !== undefined) parts.push(realmLabel(m.realm, m.tier));
  if (m.mapId) parts.push(mapLabelOf(m.mapId));
  return parts.join(" · ");
}

/** Dòng công tích của một thành viên ("Công tích 1.234"); rỗng nếu thiếu / không dương / hỏng (máy chủ cũ hoặc chưa kiếm được gì: không hiện "Công tích 0"). */
export function sectMemberMeritText(m: { merit?: unknown }): string {
  const v = m.merit;
  if (typeof v !== "number" || !Number.isFinite(v) || v <= 0) return "";
  return `${SECT_TERMS.merit} ${Math.floor(v).toLocaleString("vi-VN")}`;
}

/**
 * Số thành viên tối đa của tông môn lúc này: `caps.members` của ảnh chụp Nội vụ (máy chủ tính theo CẤP TÔNG: 30 ở cấp 1 tới 50 ở cấp 5); chưa có ảnh chụp / số hỏng thì mức cấp 1
 * (`SECT_MAX_MEMBERS`, cũng là mức máy chủ cũ). KHÔNG cứng 30: nút mời vào tông môn phải theo cấp, nếu không tông cấp cao bị chặn mời ở 30 dù máy chủ còn cho.
 */
export function sectMembersCap(capsMembers: unknown): number {
  return typeof capsMembers === "number" && Number.isSafeInteger(capsMembers) && capsMembers >= 1
    ? capsMembers
    : SECT_MAX_MEMBERS;
}

/** Chữ nút "Mời vào tông môn" khi tông đã ĐỦ người ("Tông môn đã đủ (35/35)"); `null` nếu còn chỗ. `cap` lấy từ `sectMembersCap`. */
export function sectFullText(count: number, cap: number): string | null {
  return Number.isFinite(count) && Number.isFinite(cap) && count >= cap
    ? `Tông môn đã đủ (${cap}/${cap})`
    : null;
}

/**
 * Số Trưởng lão tối đa của tông môn lúc này: `caps.elders` của ảnh chụp Nội vụ (máy chủ tính theo CẤP TÔNG, 3 ở cấp 1 tới 7 ở cấp 5); chưa có ảnh chụp / số hỏng thì mức cấp 1
 * (`SECT_ELDERS_MAX`, cũng là mức máy chủ cũ). KHÔNG cứng 3: tông cấp cao thăng được nhiều hơn.
 */
export function sectEldersCap(capsElders: unknown): number {
  return typeof capsElders === "number" && Number.isSafeInteger(capsElders) && capsElders >= 1
    ? capsElders
    : SECT_ELDERS_MAX;
}

/** Kiểm tra chế độ giả lập tông môn: chỉ bật khi DEV hoặc có cờ debug / test */
export function isMockSectEnabled(
  search = typeof window !== "undefined" ? (window.location?.search ?? "") : "",
  isDev = import.meta.env.DEV,
): boolean {
  const params = new URLSearchParams(search);
  const requested = params.get("sect") === "mock";
  if (!requested) return false;
  return isDev || params.has("debug") || params.has("test");
}

/** Dữ liệu mẫu phục vụ phát triển giao diện và kiểm thử độc lập khi backend chưa xong */
export const MOCK_SECT_SAMPLES = {
  leaderView(): SectView {
    return {
      name: "Lạc Hà Môn",
      tag: "LH",
      motd: "Cùng giữ Lạc Hà, săn yêu luyện đạo; đồng môn gặp nạn thì không ai đứng ngoài.",
      coin: 125_000,
      myRank: "chu",
      createdAt: Date.now() - 86_400_000 * 30,
      members: [
        { name: "Bùi Chấn Nhạc", rank: "chu", joinedAt: Date.now() - 86_400_000 * 10 },
        { name: "Vũ Thanh Tùng", rank: "truong_lao", joinedAt: Date.now() - 86_400_000 * 7 },
        { name: "Cát Mặc Lâm", rank: "truong_lao", joinedAt: Date.now() - 86_400_000 * 5 },
        { name: "Doãn Nhược Vy", rank: "de_tu", joinedAt: Date.now() - 86_400_000 * 3 },
        { name: "A Châu", rank: "de_tu", joinedAt: Date.now() - 86_400_000 * 2 },
      ],
      log: [
        { at: Date.now() - 3600_000 * 5, name: "Bùi Chấn Nhạc", kind: "deposit", amount: 50_000 },
        { at: Date.now() - 3600_000 * 3, name: "Vũ Thanh Tùng", kind: "deposit", amount: 20_000 },
        { at: Date.now() - 3600_000 * 1, name: "Bùi Chấn Nhạc", kind: "withdraw", amount: 10_000 },
      ],
    };
  },

  elderView(): SectView {
    const base = MOCK_SECT_SAMPLES.leaderView();
    return {
      ...base,
      myRank: "truong_lao",
    };
  },

  memberView(): SectView {
    const base = MOCK_SECT_SAMPLES.leaderView();
    return {
      ...base,
      myRank: "de_tu",
    };
  },

  presence(): SectPresenceMsg {
    return {
      online: [
        { name: "Bùi Chấn Nhạc", realm: 1, tier: 2, mapId: "lac_ha" },
        { name: "Vũ Thanh Tùng", realm: 0, tier: 8, mapId: "hac_phong" },
        { name: "Doãn Nhược Vy", realm: 0, tier: 3, mapId: "lac_ha" },
      ],
    };
  },

  invited(from = "Bùi Chấn Nhạc", sect = "Lạc Hà Môn", tag = "LH"): SectInvitedMsg {
    return {
      from,
      sect,
      tag,
      ttlMs: 30_000,
    };
  },
};
