// Hộp chọn tầng ở Thủ Môn Vô Nhai Uyên (T5 lát 3, #2056; `docs/THIET_KE_VO_NHAI_UYEN.md` mục 7): phần THUẦN (không DOM). Danh sách tầng mở dựng từ tầng cao nhất đã thắng
// (`SoulView.tower`, #2084) bằng `towerOpenFloor({ best })` của `shared/`: tầng `1..best + 1`, không quá `TOWER_FLOORS`. Máy chủ KHÔNG tin số này: `towerEnter` kiểm lại `towerCanEnter`
// theo `Soul.tower` của TỪNG người trong đội, nên bản dựng ở client chỉ để vẽ và để không gửi những tầng chắc chắn bị từ chối. Mọi chuỗi chèn vào HTML đều đi qua `esc`.
import {
  REALMS,
  TOWER_DAILY_FLOORS,
  TOWER_ELEMENTS,
  TOWER_FLOORS,
  TOWER_MIN_REALM,
  TOWER_PARTY_MAX,
  TOWER_PARTY_MIN,
  TOWER_ROLE_NAMES,
  TOWER_SEGMENT_FLOORS,
  isTowerFloorNo,
  parseTowerEnter,
  towerCanEnter,
  towerFloorOf,
  towerOpenFloor,
  type TowerElement,
  type TowerEnterMsg,
  type TowerRole,
} from "@tien-gioi/shared";
import { TOWER_ELEMENT_NAMES } from "./tower";

const hasOwn = (o: object, k: string): boolean => Object.prototype.hasOwnProperty.call(o, k);

const ESC: Readonly<Record<string, string>> = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#39;",
};
/** Thoát năm ký tự nguy hiểm trước khi chèn vào HTML (tên tầng đến từ `shared/` nhưng vẫn không chèn thô). */
export const esc = (s: string): string => s.replace(/[&<>"']/g, (c) => ESC[c]!);

/** Lời chào ở đầu hộp (chữ của CLIENT: lời thoại NPC là dữ liệu chỉ máy chủ dùng, bản dựng client cắt bỏ nên không đọc được). */
export const TOWER_GATE_GREETING =
  "Vô Nhai Uyên là tháp bốn mươi tầng, mỗi tầng một thử thách. Chọn tầng ngươi muốn bước vào; chỉ vào được tầng cao nhất đã thắng cộng một.";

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

/** Tầng cao nhất được vào lúc này (1..`TOWER_FLOORS`): `best + 1`, không quá tầng cuối. */
export function gateOpenFloor(best: number): number {
  return towerOpenFloor({ best: Math.max(0, Math.min(TOWER_FLOORS, Math.floor(best) || 0)) });
}

export interface GateFloor {
  n: number;
  name: string;
  element: TowerElement;
  kind: TowerRole;
  /** Vào được (<= tầng mở) */
  open: boolean;
  /** Đã thắng (<= best): để đánh dấu */
  won: boolean;
}

export interface GateSegment {
  /** 1..8 */
  index: number;
  element: TowerElement;
  /** "Đoạn 2 · Hệ Mộc (tầng 6-10)" */
  title: string;
  floors: GateFloor[];
}

export interface TowerGateView {
  best: number;
  openFloor: number;
  /** Tầng đang chọn (luôn là tầng mở được) */
  selected: number;
  segments: GateSegment[];
  /** "Đã thắng tới tầng 12 / 40 · vào được tới tầng 13." */
  progressText: string;
  /** Điều kiện vào: cỡ đội, cảnh giới, chỉ đội trưởng, trần thưởng ngày */
  requirementText: string;
}

/** Số tầng chọn hợp lệ: kẹp vào 1..tầng mở; không phải số thì chọn tầng mở. */
export function clampGateSelection(selected: unknown, openFloor: number): number {
  const open = Math.max(1, Math.min(TOWER_FLOORS, Math.floor(openFloor) || 1));
  if (typeof selected !== "number" || !Number.isFinite(selected)) return open;
  return Math.max(1, Math.min(open, Math.floor(selected)));
}

/** Dựng mô hình hộp chọn tầng từ tầng cao nhất đã thắng. `selected` mặc định = tầng mới nhất mở được. */
export function towerGateView(best: number, selected?: number): TowerGateView {
  const b = Math.max(0, Math.min(TOWER_FLOORS, Math.floor(best) || 0));
  const openFloor = gateOpenFloor(b);
  const segments: GateSegment[] = [];
  const segCount = Math.ceil(TOWER_FLOORS / TOWER_SEGMENT_FLOORS);
  for (let s = 1; s <= segCount; s++) {
    const first = (s - 1) * TOWER_SEGMENT_FLOORS + 1;
    const floors: GateFloor[] = [];
    for (let n = first; n < first + TOWER_SEGMENT_FLOORS && n <= TOWER_FLOORS; n++) {
      const f = towerFloorOf(n);
      if (!f) continue;
      floors.push({
        n,
        name: f.name,
        element: f.element,
        kind: f.kind,
        open: n <= openFloor,
        won: n <= b,
      });
    }
    const element = floors[0]?.element ?? TOWER_ELEMENTS[0];
    const last = floors[floors.length - 1]?.n ?? first;
    segments.push({
      index: s,
      element,
      title: `Đoạn ${s} · Hệ ${TOWER_ELEMENT_NAMES[element]} (tầng ${first}-${last})`,
      floors,
    });
  }
  return {
    best: b,
    openFloor,
    selected: clampGateSelection(selected, openFloor),
    segments,
    progressText:
      b === 0
        ? `Chưa thắng tầng nào · vào được tầng ${openFloor}.`
        : `Đã thắng tới tầng ${b} / ${TOWER_FLOORS}` +
          (b >= TOWER_FLOORS ? " · đã leo hết tháp." : ` · vào được tới tầng ${openFloor}.`),
    requirementText:
      `Đội ${TOWER_PARTY_MIN}-${TOWER_PARTY_MAX} người, mọi người từ ${REALMS[TOWER_MIN_REALM]?.name ?? "Nguyên Anh"} trở lên và đã mở tới tầng chọn; chỉ đội trưởng mở. ` +
      `Mỗi ngày ${TOWER_DAILY_FLOORS} tầng thắng đầu tiên được tính thưởng.`,
  };
}

/** Một dòng tả tầng đang chọn: tên, hệ, loại, hạn. `undefined` nếu số tầng sai. */
export function gateFloorDetail(n: number): string | undefined {
  if (!isTowerFloorNo(n)) return undefined;
  const f = towerFloorOf(n);
  if (!f) return undefined;
  const minutes = Math.round(f.timeMs / 600) / 100; // phút, 2 chữ số
  return `Tầng ${n}: ${f.name} · Hệ ${TOWER_ELEMENT_NAMES[f.element]} · ${TOWER_ROLE_NAMES[f.kind]} · hạn ${minutes} phút.`;
}

/**
 * HTML lưới chọn tầng: mỗi đoạn một `<fieldset>`, mỗi tầng một ô radio (một dừng Tab cho cả nhóm, mũi tên đổi tầng như radio thường); tầng chưa mở `disabled`, tầng đang chọn `checked`.
 * `groupName` đặt cho cả nhóm radio (một lưới = một nhóm).
 */
export function towerGateGridHtml(view: TowerGateView, groupName = "tower-floor"): string {
  const g = esc(groupName);
  return view.segments
    .map((seg) => {
      const cells = seg.floors
        .map((f) => {
          const label = `Tầng ${f.n}: ${f.name}, hệ ${TOWER_ELEMENT_NAMES[f.element]}, ${TOWER_ROLE_NAMES[f.kind]}${f.won ? ", đã thắng" : f.open ? "" : ", chưa mở"}`;
          return (
            `<label class="tg-cell${f.won ? " won" : ""}${f.open ? "" : " locked"}">` +
            `<input type="radio" name="${g}" value="${f.n}" aria-label="${esc(label)}"${f.open ? "" : " disabled"}${f.n === view.selected ? " checked" : ""} />` +
            `<span aria-hidden="true">${f.n}</span></label>`
          );
        })
        .join("");
      return `<fieldset class="tg-seg" data-element="${esc(seg.element)}"><legend>${esc(seg.title)}</legend><div class="tg-cells">${cells}</div></fieldset>`;
    })
    .join("");
}

/**
 * Tin `towerEnter` cho tầng `floor` ở NPC `npcId`: `undefined` nếu id NPC hay số tầng sai kiểu / tầng CHƯA mở theo `best` (không gửi thứ chắc chắn bị từ chối; máy chủ vẫn kiểm lại
 * theo hồ sơ thật). Đi qua CHÍNH bộ đọc `parseTowerEnter` của máy chủ nên tin gửi đi luôn đọc lại được.
 */
export function towerEnterPayload(
  npcId: unknown,
  floor: unknown,
  best: number,
): TowerEnterMsg | undefined {
  if (!towerCanEnter({ best: Math.max(0, Math.min(TOWER_FLOORS, Math.floor(best) || 0)) }, floor))
    return undefined;
  return parseTowerEnter({ npcId, floor });
}
