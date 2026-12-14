// Ngoại hình theo lớp + kho ngoại trang (mục 81, `docs/THIET_KE_NGOAI_HINH.md` mục 5.2, 6). Hợp đồng ở `shared/src/look.ts`, `cosmetics.ts`, `look-msg.ts`.
//
// Quy tắc: client chỉ gửi Ý ĐỊNH (`lookSet`); máy chủ chạy `sanitizeLook` với tập sở hữu LẤY TỪ CHÂN LINH trên máy chủ (không từ tin nhắn), ô sai thì giữ giá trị cũ
// (không ném lỗi, không đuổi người). Ngoại hình CHỈ là hình thức: không hàm nào ở đây đụng chỉ số, túi đồ hay Linh thạch.
import {
  LOOK_SALON_FEE,
  cosmeticOf,
  decodeLook,
  defaultLook,
  encodeLook,
  parseLookSet,
  sanitizeGender,
  sanitizeLook,
  wardrobeWith,
  type CosmeticDef,
  type Look,
  type LookMode,
  type WardrobeMsg,
} from "@tien-gioi/shared";
import type { SoulStore } from "../soul";
import type { PlayerCtrl, World } from "../world";

/** Tập id ngoại trang đang sở hữu (từ chân linh đang giữ trong bộ nhớ; chỉ máy chủ này ghi nó). */
export function ownedOf(c: PlayerCtrl): ReadonlySet<string> {
  return new Set(c.soul.wardrobe?.owned ?? []);
}

/**
 * Ngoại hình đã LÀM SẠCH từ hồ sơ (không tin tệp lưu): đi qua `sanitizeLook` ba lượt (tạo -> tiệm tóc -> tủ đồ) để MỌI ô đều bị kiểm đúng luật của nó
 * (màu trong bảng, mặt / tóc là mục khởi đầu hoặc đã sở hữu, ngoại trang chỉ khi sở hữu và hợp giới). Ô sai về giá trị khởi đầu. Không ném lỗi.
 */
export function loadLook(
  save: { gender?: unknown; look?: unknown },
  owned: ReadonlySet<string>,
  table?: readonly CosmeticDef[],
): Look {
  const gender = sanitizeGender(save.gender);
  const saved = decodeLook(save.look, gender, table);
  let l = defaultLook(gender, table);
  for (const mode of ["create", "salon", "wear"] as const)
    l = sanitizeLook(saved, { gender, owned, prev: l, mode, table });
  return l;
}

/** Ngoại hình hiện có của người chơi (chuỗi công khai `Player.look` đã gán lúc vào phòng). */
export function currentLook(w: World, sid: string): Look | null {
  const r = w.ready(sid);
  return r ? decodeLook(r.p.look, sanitizeGender(r.c.save.gender), w.cosmetics) : null;
}

/** Trạng thái kho + Thợ Tóc gửi cho CHỦ. */
export function wardrobeMsgOf(c: PlayerCtrl): WardrobeMsg {
  return {
    owned: [...(c.soul.wardrobe?.owned ?? [])],
    salonFree: c.save.lookFreeUsed !== true,
    salonFee: LOOK_SALON_FEE,
  };
}

export function sendWardrobe(w: World, sid: string): void {
  const c = w.ctrl.get(sid);
  if (c) w.events.wardrobe(sid, wardrobeMsgOf(c));
}

/**
 * Áp một ngoại hình ĐÃ LÀM SẠCH: ghi hồ sơ (`c.save.look`), đồng bộ state công khai (`p.look`), lưu ngay (không chờ). Trả `true` nếu có đổi.
 * Không đổi gì thì không ghi, không patch (không tốn băng thông).
 */
export function applyLook(w: World, sid: string, next: Look): boolean {
  const r = w.ready(sid);
  if (!r) return false;
  const s = encodeLook(next);
  if (s === r.p.look) return false;
  r.p.look = s;
  r.c.save = { ...r.c.save, look: s };
  void w.onSaveNow?.(sid);
  return true;
}

/** Người chơi có được đổi ngoại hình lúc này không: còn sống, không ở Hoàng Tuyền. */
export function canChangeLook(w: World, sid: string): boolean {
  const r = w.ready(sid);
  return !!r && !r.p.dead && !r.c.limbo;
}

function change(w: World, sid: string, raw: unknown, mode: LookMode): Look | null {
  const r = w.ready(sid);
  if (!r) return null;
  return sanitizeLook(raw, {
    gender: sanitizeGender(r.c.save.gender),
    owned: ownedOf(r.c),
    prev: decodeLook(r.p.look, sanitizeGender(r.c.save.gender), w.cosmetics),
    mode,
    table: w.cosmetics,
  });
}

/**
 * `lookSet`: đổi ô NGOẠI TRANG (tủ đồ, miễn phí). Tin sai kiểu bị bỏ không trả lời; tin hợp lệ LUÔN được trả lại `wardrobe` (thành công hay không) để client đồng bộ.
 * Gục / Hoàng Tuyền: không đổi gì (vẫn trả `wardrobe`).
 */
export function lookSet(w: World, sid: string, raw: unknown): void {
  const msg = parseLookSet(raw);
  if (!msg || !w.ready(sid)) return;
  if (canChangeLook(w, sid)) {
    const next = change(w, sid, msg.look, "wear");
    if (next) applyLook(w, sid, next);
  }
  sendWardrobe(w, sid);
}

/**
 * CỔNG CẤP DUY NHẤT ngoại trang vào kho (theo LINH HỒN, giữ qua kiếp): thành tựu, nhiệm vụ, mua, Duyên đều đi qua đây. Idempotent (nhận hai lần = một): ghi chân linh TRONG
 * `SoulStore.update` (nguyên tử, xếp hàng theo chân linh) rồi mới báo. Trả `true` nếu thêm MỚI. Id lạ / mục khởi đầu / kho đầy -> `false`, không đổi gì, không ném lỗi.
 * `via` là nguồn (ghi kiểm toán, không dữ liệu cá nhân).
 */
export async function grantCosmetic(
  w: World,
  souls: Pick<SoulStore, "update">,
  sid: string,
  id: unknown,
  via: string,
): Promise<boolean> {
  const c = w.ctrl.get(sid);
  const def = cosmeticOf(id, w.cosmetics);
  if (!c || !def) return false;
  let added = false;
  try {
    c.soul = await souls.update(c.identity.soulKey, (s) => {
      const r = wardrobeWith(s.wardrobe, def.id, w.cosmetics);
      if (!r.ok || !r.added) return s;
      added = true;
      return { ...s, wardrobe: r.wardrobe };
    });
  } catch (e) {
    console.error("[ngoại trang] cấp thất bại", e);
    return false;
  }
  if (added) {
    w.audit?.("cosmetic.grant", { name: c.save.name, id: def.id, via });
    w.events.toast(sid, { text: `Nhận ngoại trang: ${def.name}.`, tone: "good" });
  }
  sendWardrobe(w, sid);
  return added;
}
