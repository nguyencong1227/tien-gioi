// Tương tác NPC: nói chuyện, nhận / trả / bỏ nhiệm vụ, đổi đồ.
// Mọi thao tác đều kiểm tra lại ở server: còn sống, đứng gần NPC, đủ điều kiện.
import { trackSocial } from "./social";
import {
  COIN_CAP,
  CURRENCY_NAME,
  FINAL_CHOICE_QUEST_ID,
  QUESTS,
  QUEST_BY_ID,
  TRADES,
  TRADE_BY_ID,
  TRAN_PHAP,
  RECIPES,
  RECIPE_BY_ID,
  ITEM_BY_ID,
  SHOP_BY_NPC,
  CRAFT_STATIONS,
  NPC_BY_ID,
  canAccept,
  craftStationOf,
  craftSuccessText,
  countItem,
  dayKey,
  questReady,
  questRewardMsg,
  type DialogMsg,
  type DialogOption,
  type NpcDef,
  type QuestDef,
} from "@tien-gioi/shared";
import type { Player } from "../schema";
import type { World, PlayerCtrl } from "../world";
import { exchangeItems, refuseLocked, sendInv } from "./inventory";
import { changeCoin } from "./wallet";
import { gainExp } from "./progression";
import { onTalked, questCtx, questsView, sendQuests } from "./quests";
import { byId } from "./lookup";
import { leHoiShopAt } from "./le-hoi";
import { nearNpc } from "./near-npc";
import { isGmAccount } from "./gm-guard";
import { gmEnter } from "./gm-prepare";
import { GATEKEEPER_ID, dungeonDialog } from "./dungeon";
import { finalChoiceReaction, sendFinalChoiceState } from "./final-choice";

// nearNpc sống ở near-npc.ts (để dungeon.ts không phải import npc.ts); giữ tên cũ cho các nơi đã import từ đây
export { nearNpc };

const itemName = (id: string) => ITEM_BY_ID[id]?.name ?? id;

/**
 * Lựa chọn mở bảng chế của NPC (#514): nhãn theo trạm ("Rèn đồ" / "Luyện đan" / "Chế phù"). Lò rèn giữ NGUYÊN hành động cũ `{ kind: "forge" }`
 * (không thêm `station`) để mọi thứ đang chạy không đổi; trạm khác gửi kèm `station` cho client vẽ tiêu đề / nút.
 */
function forgeOption(npc: NpcDef): DialogOption {
  const station = craftStationOf(npc);
  return {
    label: CRAFT_STATIONS[station].label,
    action: station === "forge" ? { kind: "forge" } : { kind: "forge", station },
  };
}

/** Hộp thoại theo trạng thái nhiệm vụ hiện tại của người chơi với NPC này. */
function buildDialog(w: World, p: Player, c: PlayerCtrl, npc: NpcDef): DialogMsg {
  const ctx = questCtx(p, c);
  const log = questsView(w, c);
  const mine = (q: QuestDef | undefined): q is QuestDef => q?.giver === npc.id;
  const active = c.quests.active.map((a) => ({ a, def: QUEST_BY_ID[a.id] }));
  const ready = active
    .filter(({ a, def }) => mine(def) && questReady(def, a, ctx))
    .map((x) => x.def);
  const doing = active.filter(({ def }) => mine(def) && !ready.includes(def)).map((x) => x.def);
  const offers = QUESTS.filter((q) => mine(q) && canAccept(q, log, ctx));

  const options: DialogOption[] = [
    ...ready.map((q) => ({
      label: `Trả nhiệm vụ: ${q.title}`,
      action: { kind: "turnIn" as const, questId: q.id },
    })),
    ...offers.map((q) => ({
      label: `Nhận nhiệm vụ: ${q.title}`,
      action: { kind: "accept" as const, questId: q.id },
    })),
    ...TRADES.filter((t) => t.npcId === npc.id).map((t) => ({
      label: `Đổi ${t.give.map((g) => `${g.qty} ${itemName(g.itemId)}`).join(" + ")} lấy ${t.get.qty} ${itemName(t.get.itemId)}`,
      action: { kind: "trade" as const, tradeId: t.id },
      ...(t.give.every((g) => countItem(c.inv, g.itemId) >= g.qty) ? {} : { disabled: true }),
    })),
    // NPC có công thức rèn: một lựa chọn mở bảng rèn (danh sách RECIPES do client tự vẽ)
    ...(RECIPES.some((x) => x.npcId === npc.id) ? [forgeOption(npc)] : []),
    // NPC có cửa hàng: một lựa chọn mở bảng mua / bán (hàng bán do client đọc từ SHOP_BY_NPC)
    // quầy lễ hội đang mở cũng dùng bảng cửa hàng (NPC không cần là chủ cửa hàng)
    ...(SHOP_BY_NPC[npc.id]
      ? [{ label: "Cửa hàng", action: { kind: "shop" as const } }]
      : leHoiShopAt(w, npc.id)
        ? [{ label: "Quầy lễ", action: { kind: "shop" as const } }]
        : []),
    { label: "Rời đi", action: { kind: "close" } },
  ];
  // Ưu tiên: có nhiệm vụ để trả > có nhiệm vụ mới > đang làm dở > lời chào
  const lines = ready[0]
    ? [`Việc "${ready[0].title}" xong rồi sao? Để ta xem nào.`]
    : (offers[0]?.talk.offer ?? doing[0]?.talk.progress ?? greetingLines(npc.dialog));
  return { npcId: npc.id, lines, options };
}

/**
 * Lời chào của NPC khi không có nhiệm vụ để nhận / trả: dòng ĐẦU (tự giới thiệu, luôn hiện) cộng MỘT dòng biến thể chọn ngẫu nhiên trong các dòng còn lại,
 * để NPC có nhiều lời thoại (4-5 dòng) mà người chơi không phải đọc hết mỗi lần bấm nói chuyện. NPC có từ 2 dòng trở xuống thì hiện nguyên như cũ.
 * `rnd` trả số trong [0, 1) (mặc định `Math.random`; test truyền hàm cố định).
 */
export function greetingLines(
  dialog: readonly string[],
  rnd: () => number = Math.random,
): string[] {
  if (dialog.length <= 2) return [...dialog];
  const rest = dialog.slice(1);
  const i = Math.min(rest.length - 1, Math.max(0, Math.floor(rnd() * rest.length)));
  return [dialog[0], rest[i]];
}

export function talk(w: World, sid: string, npcId: unknown) {
  const r = nearNpc(w, sid, npcId);
  if (!r) return;
  const met = onTalked(w, sid, r.npc.id);
  const d = buildDialog(w, r.p, r.c, r.npc);
  // Thủ môn: thêm nút mở bí cảnh (theo điều kiện của đội) và dòng lý do / số lượt thưởng còn lại
  if (r.npc.id === GATEKEEPER_ID) {
    const extra = dungeonDialog(w, sid);
    if (extra) {
      d.lines = [...d.lines, ...extra.lines];
      d.options = [...extra.options, ...d.options];
    }
  }
  // Lựa chọn cuối của truyện (#1703 lát 10-E): NPC Bến Cuối nói thêm một câu theo lựa chọn HIỆN TẠI của chân linh, trước các dòng thoại thường (không thay dòng nào)
  const reaction = finalChoiceReaction(r.c, r.npc.id);
  if (reaction) d.lines = [reaction, ...d.lines];
  // Vừa xong một bước "tới gặp NPC này": báo cho người chơi biết
  if (met.length)
    d.lines = [`(${met.join(", ")}: đã gặp ${r.npc.title} ${r.npc.name}.)`, ...d.lines];
  w.events.dialog(sid, d);
}

export function acceptQuest(w: World, sid: string, questId: unknown) {
  const def = byId(QUEST_BY_ID, questId);
  const r = def && nearNpc(w, sid, def.giver);
  if (!def || !r) return;
  if (!canAccept(def, questsView(w, r.c), questCtx(r.p, r.c))) return;
  r.c.quests.active.push({ id: def.id, step: 0, count: 0 });
  w.events.toast(sid, { text: `Nhận nhiệm vụ: ${def.title}`, tone: "info" });
  sendQuests(w, sid);
  // Bước đầu có thể đã đạt sẵn: đủ đồ trong túi, đủ cảnh giới, hoặc là nói chuyện với chính NPC này
  onTalked(w, sid, def.giver);
}

/**
 * Trả nhiệm vụ. Thứ tự: kiểm tra → trừ đồ + thêm đồ thưởng (nguyên khối) → bỏ khỏi danh sách đang làm → cộng tu vi.
 * Nhiệm vụ bị bỏ khỏi `active` ngay trong lần gọi đầu, nên gửi `questTurnIn` lần hai không còn gì để trả.
 */
export function turnInQuest(w: World, sid: string, questId: unknown) {
  const def = byId(QUEST_BY_ID, questId);
  const r = def && nearNpc(w, sid, def.giver);
  if (!def || !r) return;
  const { p, c } = r;
  const idx = c.quests.active.findIndex((a) => a.id === def.id);
  if (idx < 0 || !questReady(def, c.quests.active[idx], questCtx(p, c))) return;

  const remove = def.steps.flatMap((s) =>
    s.kind === "collect" ? [{ itemId: s.itemId, qty: s.count }] : [],
  );
  const add = def.rewards.items ?? [];
  if (
    refuseLocked(
      w,
      sid,
      remove.map((x) => x.itemId),
    )
  )
    return;
  if (!exchangeItems(c.inv, remove, add)) {
    return w.events.toast(sid, {
      text: "Túi đồ đã đầy, không nhận được phần thưởng.",
      tone: "bad",
    });
  }
  c.quests.active.splice(idx, 1);
  if (def.daily) c.quests.daily[def.id] = dayKey(w.now);
  else if (!c.quests.done.includes(def.id)) c.quests.done.push(def.id);

  // Số tu vi THẬT đã cộng (sau hệ số tông môn / thử nghiệm, trừ phần bị cắt khi chạm đỉnh): `gainExp` trả về, KHÔNG nhân lại ở đây (mục 66)
  const gotExp = def.rewards.exp ? gainExp(w, sid, p, def.rewards.exp) : 0;
  w.events.toast(sid, { text: `Hoàn thành: ${def.title}`, tone: "good" });
  w.onCosmeticDue?.(sid, "quest", def.id); // ngoại trang có nguồn nhiệm vụ này (mục 81; máy chủ cấp bất đồng bộ, idempotent)
  if (remove.length || add.length) {
    sendInv(
      w,
      sid,
      add.map((a) => ({ ...a })),
    );
  }
  sendQuests(w, sid);
  if (def.id === FINAL_CHOICE_QUEST_ID) sendFinalChoiceState(w, sid); // vừa trả nhiệm vụ cuối chương 10: client mở hộp chọn khi `canChoose` thành true (#1703 lát 10-E)
  // Bảng thưởng (mục 66, #1327): MỘT tin mỗi lần trả THÀNH CÔNG, sau khi đã trao (túi đầy thì thoát ở trên, không gửi). Vật phẩm là đúng `add` vừa vào túi.
  w.events.questReward(sid, questRewardMsg(def, gotExp));
  // Lời cảm ơn + các lựa chọn mới (vd nhiệm vụ tiếp theo trong chuỗi)
  w.events.dialog(sid, { ...buildDialog(w, p, c, r.npc), lines: def.talk.complete });
}

export function abandonQuest(w: World, sid: string, questId: unknown) {
  const c = w.ctrl.get(sid);
  if (!c || typeof questId !== "string") return;
  const idx = c.quests.active.findIndex((a) => a.id === questId);
  if (idx < 0) return;
  c.quests.active.splice(idx, 1);
  sendQuests(w, sid);
}

export function trade(w: World, sid: string, tradeId: unknown) {
  const t = byId(TRADE_BY_ID, tradeId);
  const r = t && nearNpc(w, sid, t.npcId);
  if (!t || !r) return;
  if (!t.give.every((g) => countItem(r.c.inv, g.itemId) >= g.qty)) {
    return w.events.toast(sid, { text: "Không đủ nguyên liệu.", tone: "bad" });
  }
  if (
    refuseLocked(
      w,
      sid,
      t.give.map((x) => x.itemId),
    )
  )
    return;
  if (!exchangeItems(r.c.inv, t.give, [t.get])) {
    return w.events.toast(sid, { text: "Túi đồ đã đầy.", tone: "bad" });
  }
  sendInv(w, sid, [{ ...t.get }]);
  // Cập nhật lựa chọn (còn đủ nguyên liệu để đổi tiếp không)
  w.events.dialog(sid, buildDialog(w, r.p, r.c, r.npc));
}

/**
 * Phí Linh thạch của một công thức (`RecipeDef.coin`, M6): số nguyên dương trong 1..COIN_CAP, còn lại (thiếu, âm, lẻ, NaN) coi là
 * miễn phí. Dữ liệu `shared/` đã được test giữ, đây chỉ là hàng rào thứ hai: một công thức hỏng không được làm tiền chảy lung tung.
 */
function craftFee(coin: unknown): number {
  return typeof coin === "number" && Number.isInteger(coin) && coin > 0
    ? Math.min(coin, COIN_CAP)
    : 0;
}

/**
 * Rèn đồ theo công thức: đứng gần NPC rèn, đủ Linh thạch (nếu có phí) và nguyên liệu, túi còn chỗ. TRỌN VẸN HOẶC KHÔNG GÌ CẢ:
 * kiểm hết điều kiện trước, `exchangeItems` (làm trên bản sao, túi đầy thì không trừ gì) rồi mới trừ phí. Mọi thứ chạy đồng bộ trong
 * một lượt nên không có chỗ nào để mất tiền mà không được đồ, hay được đồ mà không mất tiền; tiền chỉ có thể MẤT, không bao giờ tăng.
 */
export function craft(w: World, sid: string, recipeId: unknown) {
  const rc = byId(RECIPE_BY_ID, recipeId);
  const r = rc && nearNpc(w, sid, rc.npcId);
  if (!rc || !r) return;
  // Cờ trận pháp tắt thì trận bàn không dùng được: đừng lấy nguyên liệu và phí của người chơi để đổi lấy nó
  if (TRAN_PHAP.some((t) => t.itemId === rc.output.itemId)) {
    const gmOnly = w.tranPhap?.gmOnly === true;
    if (!w.tranPhap || (gmOnly && !isGmAccount(w, r.c)))
      return w.events.toast(sid, { text: "Trận pháp chưa mở.", tone: "bad" });
    // Cờ `gm` (mục 145): chụp và đánh dấu GM TRƯỚC khi trừ nguyên liệu
    if (gmOnly && r.c.save.gmUsed !== true)
      return gmEnter(w, sid, r.c, () => craft(w, sid, recipeId));
  }
  const fee = craftFee(rc.coin);
  if (r.c.coin < fee) {
    return w.events.toast(sid, {
      text: `Không đủ ${CURRENCY_NAME} (cần ${fee.toLocaleString("vi-VN")}).`,
      tone: "bad",
    });
  }
  if (!rc.inputs.every((g) => countItem(r.c.inv, g.itemId) >= g.qty)) {
    return w.events.toast(sid, { text: "Không đủ nguyên liệu.", tone: "bad" });
  }
  if (
    refuseLocked(
      w,
      sid,
      rc.inputs.map((x) => x.itemId),
    )
  )
    return;
  // exchangeItems làm trên bản sao: túi đầy thì không trừ gì, không mất nguyên liệu (cũng chưa trừ phí)
  if (!exchangeItems(r.c.inv, rc.inputs, [rc.output])) {
    return w.events.toast(sid, { text: "Túi đồ đã đầy.", tone: "bad" });
  }
  if (fee > 0) changeCoin(w, sid, -fee);
  // Chữ theo trạm (#514): Rèn / Luyện / Chế thành công, từ `NpcDef.station` của NPC công thức (thiếu = lò rèn)
  const station = craftStationOf(NPC_BY_ID[rc.npcId]);
  w.events.toast(sid, {
    text: craftSuccessText(station, itemName(rc.output.itemId)),
    tone: "good",
  });
  sendInv(w, sid, [{ ...rc.output }]);
  trackSocial(w, sid, [`craft:${station}`, 1]); // thành tựu nghề (M9.5 / M9.9): số lần chế theo trạm (rèn / luyện đan / bàn phù), MỘT lần mỗi lần chế thành công
}
