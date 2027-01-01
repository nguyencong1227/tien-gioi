// Thế cục B2 lát 2 (mục 121, `docs/THIET_KE_DOT_5.md`): báo cho mọi người khi một thế cục được báo trước / bắt đầu / tan.
// Lịch là hàm thuần (`theCucAt`) nên mỗi phòng tự tính và ra cùng kết quả, không cần sổ chung.
// Hiệu ứng đã có: huyết nguyệt (quái không phải trùm đánh đau hơn, rơi đồ nhiều hơn) ở bản đồ của sự kiện; thú triều và bảo vật ở `thu-trieu.ts`; lễ hội có quầy tạm ở `le-hoi.ts`.
// Chỉ chạy khi cờ `THE_CUC` bật (`World.theCuc`).
import {
  MONSTER_BY_ID,
  theCucAt,
  type LeHoiShopDef,
  type TheCucDef,
  type TheCucMsg,
  type TheCucNow,
} from "@tien-gioi/shared";
import type { World } from "../world";
import { openLeHoi, type LeHoiStall } from "./le-hoi";
import { byId } from "./lookup";
import { startThuTrieu, stepThuTrieu, type ThuTrieuRuntime } from "./thu-trieu";

/** Mỗi chừng này mới tính lại lịch. */
export const THE_CUC_TICK_MS = 1_000;
/** Huyết nguyệt: số đề xuất, chờ mô phỏng (cờ `THE_CUC` mặc định tắt). */
export const HUYET_NGUYET_DMG = 1.2;
export const HUYET_NGUYET_DROP = 1.3;

export interface TheCucRuntime {
  events: readonly TheCucDef[];
  nextAt?: number;
  /** `lượt:pha` đã báo; `undefined` = phòng vừa dựng. */
  key?: string;
  /** Tên sự kiện đang báo, để báo lúc nó tan. */
  title?: string;
  /** Đang huyết nguyệt ở bản đồ của phòng này. */
  huyetNguyet?: boolean;
  /** Lượt thú triều / bảo vật đang chạy ở phòng này (`thu-trieu.ts`). */
  thuTrieu?: ThuTrieuRuntime;
  /** Quầy lễ đang mở ở phòng này (`le-hoi.ts`). */
  leHoi?: LeHoiStall;
  /** Bảng quầy; bỏ trống là `LE_HOI_SHOPS`. */
  shops?: readonly LeHoiShopDef[];
}

function msgOf(now: number, cur: TheCucNow | null, rt: TheCucRuntime): TheCucMsg {
  if (!cur) return null;
  const { id, loai, title, bao, mapId } = cur.event;
  const quay = rt.leHoi?.slot === cur.slot && cur.phase === "dang_dien";
  return {
    id,
    loai,
    title,
    bao,
    mapId,
    phase: cur.phase,
    leftMs: cur.until - now,
    ...(quay && { quay }),
  };
}

export function tickTheCuc(w: World): void {
  const rt = w.theCuc;
  if (rt === null || (rt.nextAt !== undefined && w.now < rt.nextAt)) return;
  rt.nextAt = w.now + THE_CUC_TICK_MS;
  const cur = theCucAt(w.now, rt.events);
  // bí cảnh / đấu trường là phòng riêng: thế cục không tới
  rt.huyetNguyet =
    cur?.phase === "dang_dien" &&
    cur.event.loai === "huyet_nguyet" &&
    cur.event.mapId === w.map.def.id &&
    w.runId === null &&
    w.arena === null;
  // lượt chỉ mở khi phòng thấy lúc nó BẮT ĐẦU: phòng dựng giữa lượt thì bỏ (không sinh lại, không thưởng / cấp hạn mức hai lần)
  const starts =
    cur?.phase === "dang_dien" &&
    cur.event.mapId === w.map.def.id &&
    w.runId === null &&
    w.arena === null &&
    rt.key !== undefined &&
    rt.key !== `${cur.slot}:${cur.phase}`;
  if (starts && (cur.event.loai === "thu_trieu" || cur.event.loai === "bao_vat"))
    rt.thuTrieu = startThuTrieu(cur);
  if (starts && cur.event.loai === "le_hoi") rt.leHoi = openLeHoi(cur);
  if (rt.leHoi && (cur?.phase !== "dang_dien" || cur.slot !== rt.leHoi.slot)) rt.leHoi = undefined;
  if (rt.thuTrieu && !stepThuTrieu(w, rt.thuTrieu)) rt.thuTrieu = undefined;
  const key = cur ? `${cur.slot}:${cur.phase}` : "";
  if (key === rt.key) return;
  const first = rt.key === undefined;
  const title = rt.title;
  rt.key = key;
  rt.title = cur?.event.title;
  // Phòng vừa dựng: người vào nhận tin lúc vào (`sendTheCuc`), không đọc lại thông báo cũ cho cả phòng
  if (first) return;
  w.events.theCuc(null, msgOf(w.now, cur, rt));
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

/** Sát thương một đòn của quái `kind` sau thế cục (trùm giữ nguyên). */
export function theCucDmg(w: World, kind: string, dmg: number): number {
  if (!w.theCuc?.huyetNguyet || byId(MONSTER_BY_ID, kind)?.boss) return dmg;
  return Math.round(dmg * HUYET_NGUYET_DMG);
}

/** Hệ số cơ hội rơi đồ của quái `kind` theo thế cục. */
export function theCucDrop(w: World, kind: string): number {
  return w.theCuc?.huyetNguyet && !byId(MONSTER_BY_ID, kind)?.boss ? HUYET_NGUYET_DROP : 1;
}

/** Gửi tình hình hiện tại cho người vừa vào / nối lại. */
export function sendTheCuc(w: World, sid: string): void {
  if (w.theCuc === null) return;
  const msg = msgOf(w.now, theCucAt(w.now, w.theCuc.events), w.theCuc);
  if (msg) w.events.theCuc(sid, msg);
}
