// Mô hình THUẦN của bảng Nhiệm vụ kiểu mới (`?menu=moi`, QUYET_DINH_M3 mục 150 / 151.5 / 152, #3881): mỗi nhiệm vụ đang làm là một THẺ có người giao (chân dung), hình mục tiêu + thanh tiến độ, hình đồ thưởng
// và nút Dẫn đường. Không DOM / Phaser nên test được; phần vẽ ở `panels/nhiem-vu-moi.ts` (chunk nạp theo nhu cầu). Mọi chữ mô tả bước đi qua `describeStep` và hình / tiến độ qua `questAim`
// (cùng hai hàm với thanh theo dõi và nhãn Nhiệm vụ của C), số qua `stepProgress` của `shared/`: client KHÔNG tự tính tiến độ.
import {
  NPC_BY_ID,
  SECT_QUEST_GIVER,
  questDefAny,
  questReady,
  stepProgress,
  stepSatisfied,
  type QuestCtx,
  type QuestProgress,
} from "@tien-gioi/shared";
import { questAim, type QuestAim } from "./nhan-nhiem-vu";
import {
  QUEST_KIND_BADGE,
  QUEST_KIND_LABEL,
  questKind,
  rewardParts,
  type QuestKind,
  type RewardPart,
} from "./quest-log";
import { describeStep } from "./ui-quest-tracker";

export interface QuestCard {
  id: string;
  title: string;
  desc: string;
  kind: QuestKind;
  /** "Chính" / "Phụ" / "Lặp" / "Tông" */
  badge: string;
  /** "Chính tuyến" ... (câu đọc) */
  kindLabel: string;
  /** NPC giao và trả; `null` cho nhiệm vụ tông môn (không có NPC để đi tới) */
  giver: { id: string; name: string } | null;
  /** Hình + chữ ngắn của mục tiêu (cùng `questAim` với nhãn Nhiệm vụ màn chơi) */
  aim: QuestAim;
  /** Câu mô tả bước hiện tại (cùng `describeStep` với thanh theo dõi) */
  step: string;
  /** Đủ điều kiện trả: chỉ còn về gặp người giao */
  ready: boolean;
  /** Tiến độ 0..1 của bước đếm được (hạ quái, thu thập, đả tọa); `null` với bước không đếm (gặp NPC, lên cảnh giới). Sẵn sàng trả thì 1. */
  frac: number | null;
  /** Các vật phẩm phải NỘP khi trả nhiệm vụ (bước thu thập): món đang khoá thì máy chủ từ chối trả */
  collectIds: string[];
  /** Có chỗ để chỉ đường tới không (NPC có toạ độ): nhiệm vụ tông môn thì không */
  canNav: boolean;
  rewards: RewardPart[];
  /** Câu cho trình đọc màn hình: chữ của mọi thứ trên thẻ (hình chỉ trang trí) */
  aria: string;
}

const KIND_RANK: Readonly<Record<QuestKind, number>> = { main: 0, side: 1, daily: 2, sect: 3 };

/** Tiến độ 0..1 của bước đang làm. Đã qua hết bước mà thiếu đồ thu thập (lỡ vứt): tính theo bước thu thập đó (giống `describeStep`). */
export function cardFrac(
  def: NonNullable<ReturnType<typeof questDefAny>>,
  prog: QuestProgress,
  ctx: QuestCtx,
): number | null {
  if (questReady(def, prog, ctx)) return 1;
  const s =
    def.steps[prog.step] ??
    def.steps.find((st) => st.kind === "collect" && !stepSatisfied(st, 0, ctx));
  if (!s || (s.kind !== "kill" && s.kind !== "collect" && s.kind !== "sit")) return null;
  const p = stepProgress(s, prog.count, ctx);
  return p.need > 0 ? Math.min(1, Math.max(0, p.have / p.need)) : null;
}

/** Thẻ của từng nhiệm vụ đang làm (id lạ bị bỏ), đã xếp: sẵn sàng trả lên đầu (việc làm được ngay), rồi chính tuyến, việc phụ, hằng ngày, tông môn; cùng hạng giữ thứ tự nhận. */
export function questCards(active: readonly QuestProgress[], ctx: QuestCtx): QuestCard[] {
  const cards: QuestCard[] = [];
  for (const prog of active) {
    const def = questDefAny(prog.id);
    if (!def) continue;
    const kind = questKind(def);
    const { text, ready } = describeStep(def, prog, ctx);
    const aim = questAim(def, prog, ctx);
    const npc =
      def.giver !== SECT_QUEST_GIVER && Object.hasOwn(NPC_BY_ID, def.giver)
        ? NPC_BY_ID[def.giver]
        : undefined;
    const giver = npc ? { id: def.giver, name: npc.name } : null;
    const rewards = rewardParts(def.rewards);
    cards.push({
      id: def.id,
      title: def.title,
      desc: def.desc,
      kind,
      badge: QUEST_KIND_BADGE[kind],
      kindLabel: QUEST_KIND_LABEL[kind],
      giver,
      aim,
      step: text,
      ready,
      frac: cardFrac(def, prog, ctx),
      collectIds: def.steps.flatMap((st) => (st.kind === "collect" ? [st.itemId] : [])),
      canNav: giver !== null,
      rewards,
      aria: `${def.title}, ${QUEST_KIND_LABEL[kind]}${giver ? `, người giao ${giver.name}` : ""}. ${text}.${ready ? " Đã đủ, về trả." : ""}${rewards.length ? ` Thưởng: ${rewards.map((r) => r.text).join(", ")}.` : ""}`,
    });
  }
  return cards
    .map((c, i) => ({ c, i }))
    .sort(
      (a, b) =>
        Number(b.c.ready) - Number(a.c.ready) ||
        KIND_RANK[a.c.kind] - KIND_RANK[b.c.kind] ||
        a.i - b.i,
    )
    .map((x) => x.c);
}

/** Số nhiệm vụ đã đủ, chờ trả (số báo chỉ khi làm được ngay: mục 151.3). */
export function readyCardCount(cards: readonly QuestCard[]): number {
  return cards.filter((c) => c.ready).length;
}

/** Dòng tóm tắt đầu bảng: chỉ khi có nhiệm vụ đã đủ (số báo chỉ khi làm được ngay, mục 151.3); chữ kèm dấu ✓ để không chỉ dựa vào màu. */
export function nhiemVuSummary(cards: readonly QuestCard[]): string | null {
  const n = readyCardCount(cards);
  return n > 0 ? `✓ ${n} nhiệm vụ đã đủ, về trả` : null;
}

/** Vị trí người chơi / NPC để kiểm "đứng gần người giao". */
export interface Spot {
  x: number;
  y: number;
  mapId: string;
}

/**
 * Các nhiệm vụ ĐÃ ĐỦ mà người giao đang đứng trong tầm (cùng bản đồ, cách <= `range`): nút "Trả N nhiệm vụ ở đây". Máy chủ VẪN kiểm từng tin `questTurnIn` (`nearNpc`); hàm này chỉ để biết khi nào có việc làm được
 * ngay (số báo chỉ khi làm được ngay, mục 151.3) và để không gửi tin chắc chắn bị từ chối. Nhiệm vụ cần nộp món ĐANG KHOÁ bị loại (máy chủ từ chối trả), tên món khoá ghi ở `lockedNames` để bảng nói MỘT lần
 * thay vì N thông báo. Thứ tự theo thẻ (đã xếp: chính tuyến trước).
 */
export function turnInHere(
  cards: readonly QuestCard[],
  me: Spot | undefined,
  spotOf: (npcId: string) => Spot | undefined,
  range: number,
  locked: ReadonlySet<string>,
  nameOf: (itemId: string) => string,
): { ids: string[]; lockedNames: string[] } {
  const ids: string[] = [];
  const lockedNames: string[] = [];
  if (!me || !Number.isFinite(me.x) || !Number.isFinite(me.y)) return { ids, lockedNames };
  for (const c of cards) {
    if (!c.ready || !c.giver) continue;
    const at = spotOf(c.giver.id);
    if (!at || at.mapId !== me.mapId || Math.hypot(at.x - me.x, at.y - me.y) > range) continue;
    const hit = c.collectIds.find((id) => locked.has(id));
    if (hit !== undefined) {
      const n = nameOf(hit);
      if (!lockedNames.includes(n)) lockedNames.push(n);
      continue;
    }
    ids.push(c.id);
  }
  return { ids, lockedNames };
}

/** Nhãn nút "Trả N nhiệm vụ ở đây"; `null` khi không có việc (nút ẩn). */
export function turnInLabel(n: number): string | null {
  return Number.isInteger(n) && n > 0 ? `Trả ${n} nhiệm vụ ở đây` : null;
}
