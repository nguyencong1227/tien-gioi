// Ngoại hình theo lớp + kho ngoại trang (mục 81, `docs/THIET_KE_NGOAI_HINH.md` mục 5.2, 6). Hợp đồng ở `shared/src/look.ts`, `cosmetics.ts`, `look-msg.ts`.
//
// Quy tắc: client chỉ gửi Ý ĐỊNH (`lookSet`); máy chủ chạy `sanitizeLook` với tập sở hữu LẤY TỪ CHÂN LINH trên máy chủ (không từ tin nhắn), ô sai thì giữ giá trị cũ
// (không ném lỗi, không đuổi người). Ngoại hình CHỈ là hình thức: không hàm nào ở đây đụng chỉ số, túi đồ hay Linh thạch.
import {
  LOOK_SALON_FEE,
  cosmeticFitsGender,
  cosmeticOf,
  decodeLook,
  defaultLook,
  encodeLook,
  parseLookBuy,
  parseLookSalon,
  parseLookSet,
  sanitizeGender,
  sanitizeLook,
  wardrobeWith,
  type CosmeticDef,
  type Look,
  type LookMode,
  type Soul,
  type WardrobeMsg,
} from "@tien-gioi/shared";
import type { SoulStore } from "../soul";
import type { PlayerCtrl, World } from "../world";
import { isGmAccount } from "./gm-guard";
import { nearNpc } from "./near-npc";
import { changeCoin, trySpendCoin } from "./wallet";

/** Tập id ngoại trang đang sở hữu (từ chân linh đang giữ trong bộ nhớ; chỉ máy chủ này ghi nó). */
export function ownedOf(c: PlayerCtrl): ReadonlySet<string> {
  return new Set(c.soul.wardrobe?.owned ?? []);
}

/**
 * Điều kiện NHẬN một món (mục 147, `THIET_KE_NGU_KIEM.md` mục 10.4): vật ngự theo cờ `NGU_KIEM` (tắt = không ai, `gm` = chỉ tài khoản GM; không biết
 * người nhận là ai thì coi là không phải GM). Món khác luôn được. MỌI đường cấp phải hỏi hàm này.
 */
export function cosmeticAllowed(w: World, c: PlayerCtrl | undefined, def: CosmeticDef): boolean {
  if (def.slot !== "mount") return true;
  return w.flight !== undefined && (!w.flight.gmOnly || isGmAccount(w, c));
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

/** Người chơi có được đổi ngoại hình lúc này không: `World.ready` đã loại người gục và người đang chờ chọn phục kích; còn lại loại người ở Hoàng Tuyền (`limbo`). */
export function canChangeLook(w: World, sid: string): boolean {
  const r = w.ready(sid);
  return !!r && !r.c.limbo;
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
 * Người gục hoặc đang chờ chọn phục kích (`World.ready` trả null): bỏ im lặng, không trả gì (tin kế tiếp sẽ đồng bộ). Ở Hoàng Tuyền: không đổi gì nhưng VẪN trả `wardrobe`.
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

export type GrantResult = "added" | "owned" | "unknown" | "off" | "full" | "error" | "gone";

/**
 * CỔNG CẤP DUY NHẤT ngoại trang vào kho (theo LINH HỒN, giữ qua kiếp): thành tựu, nhiệm vụ, mua, Duyên đều đi qua đây. Idempotent (nhận hai lần = một): ghi chân linh TRONG
 * `SoulStore.update` (nguyên tử, xếp hàng theo chân linh) rồi mới báo. Kết quả: `added` (thêm MỚI), `owned` (đã có hoặc là mục khởi đầu), `unknown` (id lạ), `full` (kho đầy,
 * không gỡ mục nào), `off` (`cosmeticAllowed` từ chối), `error` (kho chân linh lỗi), `gone` (người chơi không còn trong phòng). Không ném lỗi. `via` là nguồn (kiểm toán, không dữ liệu cá nhân).
 * `notify = false`: không toast "Nhận ngoại trang" (nơi gọi tự báo, vd mua).
 */
export async function grantCosmeticResult(
  w: World,
  souls: Pick<SoulStore, "update">,
  sid: string,
  id: unknown,
  via: string,
  notify = true,
): Promise<GrantResult> {
  const c = w.ctrl.get(sid);
  if (!c) return "gone";
  const def = cosmeticOf(id, w.cosmetics);
  if (!def) return "unknown";
  if (!cosmeticAllowed(w, c, def)) return "off";
  let result = "owned" as GrantResult; // gán trong hàm gọi lại: ép kiểu để TS không thu hẹp về "owned"
  try {
    c.soul = await souls.update(c.identity.soulKey, (s) => {
      const r = wardrobeWith(s.wardrobe, def.id, w.cosmetics);
      if (!r.ok) {
        result = r.reason === "full" ? "full" : "unknown";
        return s;
      }
      if (!r.added) return s;
      result = "added";
      return { ...s, wardrobe: r.wardrobe };
    });
  } catch (e) {
    console.error("[ngoại trang] cấp thất bại", e);
    return "error";
  }
  if (result === "added") {
    w.audit?.("cosmetic.grant", { name: c.save.name, id: def.id, via });
    if (notify) w.events.toast(sid, { text: `Nhận ngoại trang: ${def.name}.`, tone: "good" });
  }
  if (w.ctrl.get(sid) === c) sendWardrobe(w, sid);
  return result;
}

/** Như `grantCosmeticResult` nhưng chỉ cho biết có thêm MỚI hay không. */
export async function grantCosmetic(
  w: World,
  souls: Pick<SoulStore, "update">,
  sid: string,
  id: unknown,
  via: string,
): Promise<boolean> {
  return (await grantCosmeticResult(w, souls, sid, id, via)) === "added";
}

// ---------------------------------------------------------------------------------------------------------------
// Thợ Tóc (đổi ô gốc, có phí) và người bán phục sức (mua bằng Linh thạch). Tiền đi theo thứ tự "trừ ví -> LƯU hồ sơ -> cấp" (như tông môn): chỉ được MẤT, không bao giờ tăng.
// ---------------------------------------------------------------------------------------------------------------

const toast = (w: World, sid: string, text: string, tone: "good" | "bad" | "info") =>
  w.events.toast(sid, { text, tone });

/** NPC `npcId` có vai `role` trong bảng `w.cosmeticNpcs` không (so khớp chính xác). */
function hasRole(w: World, npcId: string, role: "salon" | "shop"): boolean {
  return w.cosmeticNpcs.some((n) => n.npcId === npcId && n.role === role);
}

/**
 * `lookSalon { npcId, look }`: đổi ô GỐC (da, mặt, mắt, tóc, màu tóc; KHÔNG giới tính) ở Thợ Tóc trong `NPC_RANGE`. Lần đầu của mỗi nhân vật MIỄN PHÍ (`SavedPlayer.lookFreeUsed`, nhân vật cũ cũng được một lần),
 * các lần sau thu `LOOK_SALON_FEE`. Không đổi được gì (ô sai, trùng hiện có) thì KHÔNG thu tiền và không tiêu lần miễn phí. Trừ ví và đổi ngoại hình xảy ra ĐỒNG BỘ (không `await` chen giữa:
 * hai tin sát nhau không thu hai lần hay đổi hai lần), rồi lưu hồ sơ ngay (ví và ngoại hình cùng nằm trong MỘT hồ sơ nên lưu một lần là đủ).
 */
export function lookSalon(w: World, sid: string, raw: unknown): void {
  const msg = parseLookSalon(raw);
  if (!msg) return;
  const r = nearNpc(w, sid, msg.npcId);
  if (!r || !hasRole(w, r.npc.id, "salon") || !canChangeLook(w, sid)) return;
  const next = change(w, sid, msg.look, "salon");
  const s = next ? encodeLook(next) : r.p.look;
  if (!next || s === r.p.look) {
    toast(w, sid, "Diện mạo không đổi, không mất gì.", "info");
    return;
  }
  const fee = r.c.save.lookFreeUsed === true ? LOOK_SALON_FEE : 0;
  if (fee > 0 && !trySpendCoin(w, sid, fee)) {
    toast(w, sid, `Không đủ Linh thạch (cần ${fee}).`, "bad");
    return;
  }
  r.p.look = s;
  r.c.save = { ...r.c.save, look: s, lookFreeUsed: true };
  w.audit?.("look.salon", { name: r.c.save.name, fee, free: fee === 0 });
  toast(
    w,
    sid,
    fee > 0 ? `Đã đổi diện mạo (-${fee} Linh thạch).` : "Đã đổi diện mạo (lần đầu miễn phí).",
    "good",
  );
  sendWardrobe(w, sid);
  void w.onSaveNow?.(sid); // ví và ngoại hình nằm trong CÙNG hồ sơ: một lần lưu là đủ, không có bước nào phải chờ nó
}

/** Mua dở của từng người (theo `PlayerCtrl`): chặn hai tin `lookBuy` cùng món chen nhau giữa các `await` (sẽ trừ ví hai lần, cấp một lần). */
const buying = new WeakMap<PlayerCtrl, Set<string>>();

/**
 * `lookBuy { npcId, id }`: mua mục `shop` ở người bán phục sức trong `NPC_RANGE`. Thứ tự: kiểm -> TRỪ VÍ (đồng bộ) -> LƯU hồ sơ -> cấp vào kho (`grantCosmeticResult`, ghi chân linh).
 * Lưu không được hoặc cấp không được thì HOÀN ví (kho chưa đổi). Mục chưa bán / đã gỡ / sai giới / đã có / hết tiền thì không trừ gì.
 */
export async function lookBuy(
  w: World,
  souls: Pick<SoulStore, "update">,
  sid: string,
  raw: unknown,
): Promise<void> {
  const msg = parseLookBuy(raw);
  if (!msg) return;
  const r = nearNpc(w, sid, msg.npcId);
  if (!r || !hasRole(w, r.npc.id, "shop")) return;
  const c = r.c;
  const def = cosmeticOf(msg.id, w.cosmetics);
  if (
    !def ||
    def.source.kind !== "shop" ||
    def.retired === true ||
    !cosmeticAllowed(w, c, def) ||
    !cosmeticFitsGender(def, sanitizeGender(c.save.gender))
  ) {
    toast(w, sid, "Món này không bán.", "bad");
    return;
  }
  if (ownedOf(c).has(def.id)) {
    toast(w, sid, "Ngươi đã có món này.", "info");
    return;
  }
  const pending = buying.get(c) ?? new Set<string>();
  if (pending.has(def.id)) return;
  const price = def.source.price;
  if (!trySpendCoin(w, sid, price)) {
    toast(w, sid, `Không đủ Linh thạch (cần ${price}).`, "bad");
    return;
  }
  pending.add(def.id);
  buying.set(c, pending);
  const refund = () => {
    if (w.ctrl.get(sid) === c) {
      changeCoin(w, sid, price);
      void w.onSaveNow?.(sid); // đưa khoản hoàn xuống đĩa (khoản trừ đã có thể nằm trên đĩa)
    }
  };
  try {
    if (((await w.onSaveNow?.(sid)) ?? true) === false) {
      refund();
      toast(w, sid, "Không lưu được hồ sơ, giao dịch đã huỷ.", "bad");
      return;
    }
    const res = await grantCosmeticResult(w, souls, sid, def.id, "shop", false);
    if (res !== "added") {
      refund();
      toast(
        w,
        sid,
        res === "owned" ? "Ngươi đã có món này." : "Không nhận được món này, đã hoàn tiền.",
        res === "owned" ? "info" : "bad",
      );
      return;
    }
    w.audit?.("cosmetic.buy", { name: c.save.name, id: def.id, price });
    if (w.ctrl.get(sid) === c) toast(w, sid, `Đã mua ${def.name} (-${price} Linh thạch).`, "good");
  } finally {
    pending.delete(def.id);
  }
}

// ---------------------------------------------------------------------------------------------------------------
// Nguồn thành tựu / nhiệm vụ: bảng `COSMETICS` trỏ NGƯỢC tới id thành tựu / nhiệm vụ (không sửa `AchievementDef` hay phần thưởng nhiệm vụ).
// ---------------------------------------------------------------------------------------------------------------

/** Mục ngoại trang (chưa gỡ) có nguồn `kind` + `id`. So khớp CHÍNH XÁC theo id (không tra bảng đối tượng bằng khoá từ ngoài). */
export function cosmeticsBySource(
  kind: "achievement" | "quest" | "boss",
  id: unknown,
  table: readonly CosmeticDef[],
): CosmeticDef[] {
  if (typeof id !== "string") return [];
  return table.filter(
    (d) => d.retired !== true && d.source.kind === kind && "id" in d.source && d.source.id === id,
  );
}

/**
 * Cấp (THUẦN, không sửa `soul`) mọi mục có nguồn THÀNH TỰU mà linh hồn ĐÃ đạt (`soul.social.ach`) nhưng chưa sở hữu, kể cả thành tựu đạt từ TRƯỚC khi mục đó ra đời (cấp bù).
 * Gọi TRONG cùng lần `SoulStore.update` với `grantDue` nên thành tựu và ngoại trang cùng một lần ghi (sập máy không cấp một nửa). Trả chân linh mới + các mục vừa thêm.
 */
export function withAchievementCosmetics(
  soul: Soul,
  table: readonly CosmeticDef[],
  /** Nơi gọi truyền `cosmeticAllowed`; bỏ trống thì KHÔNG cấp vật ngự (quên là đóng, không phải mở). */
  allow: (d: CosmeticDef) => boolean = (d) => d.slot !== "mount",
): { soul: Soul; added: CosmeticDef[] } {
  const ach = soul.social?.ach;
  if (!ach) return { soul, added: [] };
  let wardrobe = soul.wardrobe;
  const added: CosmeticDef[] = [];
  for (const d of table) {
    if (d.retired === true || d.source.kind !== "achievement" || !allow(d)) continue;
    if (!Object.prototype.hasOwnProperty.call(ach, d.source.id)) continue;
    const r = wardrobeWith(wardrobe, d.id, table);
    if (!r.ok || !r.added) continue;
    wardrobe = r.wardrobe;
    added.push(d);
  }
  return added.length === 0 ? { soul, added } : { soul: { ...soul, wardrobe }, added };
}

/** Cấp mọi mục có nguồn `kind` + `id` cho `sid` (nhiệm vụ vừa trả...). Idempotent, không ném lỗi; mỗi mục đi qua cổng `grantCosmeticResult`. */
export async function grantFromSource(
  w: World,
  souls: Pick<SoulStore, "update">,
  sid: string,
  kind: "quest" | "boss",
  id: string,
): Promise<void> {
  for (const d of cosmeticsBySource(kind, id, w.cosmetics))
    await grantCosmeticResult(w, souls, sid, d.id, `${kind}:${id}`);
}
