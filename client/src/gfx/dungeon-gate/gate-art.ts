/**
 * Cửa bí cảnh cạnh Thủ môn ở Lạc Hà (VT-07, #2941; người dùng duyệt 25/12, mục 106). Phần THUẦN: đặt ở đâu, lúc nào mở, đang vẽ khung nào.
 * Chỉ là hình: không va chạm, không phải lối vào (vào bí cảnh vẫn qua Thủ môn). Tờ ở `assets/cua/` là bản sao byte-giống `docs/art/tu-lam/VT-07/T.png` (`npm run cong -w client`; test canh).
 */
export const GATE_MAP = "lac_ha";
export const GATE_NPC = "thu_mon";

/** Khung 0-7: đóng, thở sáng (lặp). Khung 8-15: hai cánh trượt ra (một lượt). */
export const GATE_SHEET = { w: 120, h: 112, count: 16, ax: 60, ay: 102 } as const;
const CLOSED = 8;
const CLOSED_MS = 130;
const OPEN_MS = 110;
/** Thời gian mở trọn (ms). */
export const GATE_OPEN_TOTAL = (GATE_SHEET.count - CLOSED) * OPEN_MS;

/** Bậc Thấp chỉ giữ hai khung (đóng, mở hẳn): bộ nhớ hình bậc này sát trần. */
export const GATE_LOW_FRAMES: readonly number[] = [0, GATE_SHEET.count - 1];

/** Chân cửa so với Thủ môn: chếch sau lưng, ngoài rìa sân đá, không đè lên tên NPC nào. */
const DX = 58;
const DY = -58;
export function gatePlace(npc: { x: number; y: number }): { x: number; y: number } {
  return { x: npc.x + DX, y: npc.y + DY };
}

const OPEN_DIST = 120;
const CLOSE_DIST = 150;
/** Người chơi tới gần thì mở; khoảng đệm giữa hai ngưỡng để đứng ở rìa cửa không mở đóng liên tục. */
export function gateWantsOpen(dist: number, wasOpen: boolean): boolean {
  return dist <= (wasOpen ? CLOSE_DIST : OPEN_DIST);
}

/** Tiến độ mở (0..`GATE_OPEN_TOTAL`) sau `dt` ms; khép lại thì chạy ngược. */
export function gateProgress(p: number, open: boolean, dt: number): number {
  return Math.min(GATE_OPEN_TOTAL, Math.max(0, p + (open ? dt : -dt)));
}

/** Khung của tờ gốc ứng với tiến độ `p` tại giờ `now`. */
export function gateFrame(p: number, now: number): number {
  if (p <= 0) return Math.floor(now / CLOSED_MS) % CLOSED;
  return CLOSED + Math.min(GATE_SHEET.count - CLOSED - 1, Math.floor(p / OPEN_MS));
}

/** Người chơi đứng sau vách thì vách mờ đi. */
export function gateHides(gate: { x: number; y: number }, px: number, py: number): boolean {
  return Math.abs(px - gate.x) < GATE_SHEET.w / 2 && py < gate.y && py > gate.y - GATE_SHEET.ay;
}
