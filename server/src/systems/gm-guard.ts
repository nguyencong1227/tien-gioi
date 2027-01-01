// Cách ly nhân vật GM (QUYET_DINH_M3 mục 141 điểm 3): không đường nào đưa đồ, Linh thạch, tu vi, thành tích của GM sang người khác.
// Mọi đường ra hỏi `isGmTainted` / `gmBlocked`. Dấu `gmUsed` nằm TRONG hồ sơ (dính vĩnh viễn, chỉ xoá khi trả về bản chụp) nên gỡ
// `GM_ACCOUNTS` rồi đồ GM vẫn không ra ngoài được; `gmListed` tính lại mỗi lần vào phòng theo cấu hình.
import type { MonsterCtrl, PlayerCtrl, World } from "../world";

/** Tài khoản đang nằm trong `GM_ACCOUNTS` (quyền dùng lệnh và tính năng mở bằng `gm`). */
export function isGmAccount(w: World, c: PlayerCtrl | undefined): boolean {
  const id = c?.identity.accountId;
  return id !== undefined && w.gm?.accounts.has(id) === true;
}

/** Nhân vật thuộc tài khoản GM, hoặc đã từng dùng lệnh GM. */
export function isGmTainted(c: PlayerCtrl | undefined): boolean {
  return c?.save?.gmUsed === true || c?.save?.gmListed === true;
}

export function isGmSid(w: World, sid: string): boolean {
  return isGmTainted(w.ctrl.get(sid));
}

/** Chặn một hành động đưa của cải ra ngoài: trả `true` (và báo cho người đó) nếu `sid` là nhân vật GM. */
export function gmBlocked(w: World, sid: string): boolean {
  if (!isGmSid(w, sid)) return false;
  w.events.toast(sid, { text: "Nhân vật GM không dùng được việc này.", tone: "bad" });
  return true;
}

/** Con quái này đã bị một GM đánh trong lượt hiện tại (`damageBy` bị xoá khi quái hồi phục thì cũng hết). */
export function gmTouched(mc: MonsterCtrl): boolean {
  if (!mc.gmSids) return false;
  for (const sid of mc.gmSids) if (mc.damageBy.has(sid)) return true;
  return false;
}
