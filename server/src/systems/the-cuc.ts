// Thế cục B2 lát 2 (mục 121, `docs/THIET_KE_DOT_5.md`): báo cho mọi người khi một thế cục được báo trước / bắt đầu / tan.
// Lịch là hàm thuần (`theCucAt`) nên mỗi phòng tự tính và ra cùng kết quả, không cần sổ chung. Chưa có hiệu ứng lên quái / đồ.
// Chỉ chạy khi cờ `THE_CUC` bật (`World.theCuc`).
import { theCucAt, type TheCucDef, type TheCucMsg, type TheCucNow } from "@tien-gioi/shared";
import type { World } from "../world";

/** Mỗi chừng này mới tính lại lịch. */
export const THE_CUC_TICK_MS = 1_000;

export interface TheCucRuntime {
  events: readonly TheCucDef[];
  nextAt?: number;
  /** `lượt:pha` đã báo; `undefined` = phòng vừa dựng. */
  key?: string;
  /** Tên sự kiện đang báo, để báo lúc nó tan. */
  title?: string;
}

function msgOf(now: number, cur: TheCucNow | null): TheCucMsg {
  if (!cur) return null;
  const { id, loai, title, bao, mapId } = cur.event;
  return { id, loai, title, bao, mapId, phase: cur.phase, leftMs: cur.until - now };
}

export function tickTheCuc(w: World): void {
  const rt = w.theCuc;
  if (rt === null || (rt.nextAt !== undefined && w.now < rt.nextAt)) return;
  rt.nextAt = w.now + THE_CUC_TICK_MS;
  const cur = theCucAt(w.now, rt.events);
  const key = cur ? `${cur.slot}:${cur.phase}` : "";
  if (key === rt.key) return;
  const first = rt.key === undefined;
  const title = rt.title;
  rt.key = key;
  rt.title = cur?.event.title;
  // Phòng vừa dựng: người vào nhận tin lúc vào (`sendTheCuc`), không đọc lại thông báo cũ cho cả phòng
  if (first) return;
  w.events.theCuc(null, msgOf(w.now, cur));
  if (!cur) {
    if (title) w.events.sys(`Thế cục «${title}» đã tan.`);
    return;
  }
  const { event, phase } = cur;
  w.events.sys(
    phase === "bao_truoc"
      ? `Thế cục sắp tới: «${event.title}». ${event.bao}`
      : `Thế cục «${event.title}» bắt đầu!`,
  );
}

/** Gửi tình hình hiện tại cho người vừa vào / nối lại. */
export function sendTheCuc(w: World, sid: string): void {
  if (w.theCuc === null) return;
  const msg = msgOf(w.now, theCucAt(w.now, w.theCuc.events));
  if (msg) w.events.theCuc(sid, msg);
}
