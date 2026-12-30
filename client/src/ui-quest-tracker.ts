// Bảng theo dõi nhiệm vụ trên HUD (QUYET_DINH_M3 mục 15 / 28): chữ mô tả bước đang làm và vẽ danh sách. Tách khỏi `ui.ts` (dọn ui.ts bước 2: mỗi PR một mô-đun, CHỈ chuyển mã, không đổi
// hành vi). Không giữ trạng thái: nhiệm vụ đang làm, nhiệm vụ được theo dõi và bối cảnh (cảnh giới, túi đồ) do `ui.ts` truyền vào; chỉ tạo phần tử bằng `createElement` + `textContent`.
import {
  ITEM_BY_ID,
  MONSTER_BY_ID,
  NPC_BY_ID,
  questDefAny,
  questReady,
  realmLabel,
  stepProgress,
  stepSatisfied,
  type QuestCtx,
  type QuestDef,
  type QuestProgress,
} from "@tien-gioi/shared";
import { QUEST_KIND_BADGE, questKind, questReadyText } from "./quest-log";
import { $ } from "./ui-util";

/** Chữ mô tả bước hiện tại của một nhiệm vụ và đã sẵn sàng trả chưa. */
export function describeStep(
  def: QuestDef,
  prog: QuestProgress,
  ctx: QuestCtx,
): {
  text: string;
  ready: boolean;
} {
  if (questReady(def, prog, ctx)) {
    return { text: questReadyText(def), ready: true };
  }
  // Đã qua hết các bước nhưng CHƯA trả được: chỉ còn một lý do, bước thu thập mà túi đang thiếu (lỡ vứt / bán / dùng đồ sau khi qua bước đó; `questReady` bắt buộc đủ đồ lúc trả).
  // Trước đây rơi xuống "Đã hoàn thành" kèm `ready` nên thẻ báo xong trong khi NPC không có dấu "?" và máy chủ từ chối nhận: nói rõ còn thiếu gì.
  if (prog.step >= def.steps.length) {
    for (const st of def.steps) {
      if (st.kind !== "collect" || stepSatisfied(st, 0, ctx)) continue;
      const p = stepProgress(st, 0, ctx);
      const it = ITEM_BY_ID[st.itemId]?.name ?? st.itemId;
      return { text: `Cần đủ ${it}: ${p.have}/${p.need} để trả nhiệm vụ`, ready: false };
    }
  }
  const s = def.steps[prog.step];
  if (!s) return { text: "Đã hoàn thành", ready: true };
  const p = stepProgress(s, prog.count, ctx);
  switch (s.kind) {
    case "kill": {
      const mon = MONSTER_BY_ID[s.monster]?.name ?? s.monster;
      return { text: `Hạ ${mon}: ${p.have}/${p.need}`, ready: false };
    }
    case "collect": {
      const it = ITEM_BY_ID[s.itemId]?.name ?? s.itemId;
      return { text: `Thu thập ${it}: ${p.have}/${p.need}`, ready: false };
    }
    case "talk": {
      const npc = NPC_BY_ID[s.npcId]?.name ?? s.npcId;
      return { text: `Tới nói chuyện với ${npc}`, ready: false };
    }
    case "reachRealm": {
      return { text: `Đạt ${realmLabel(s.realm, s.tier)}`, ready: false };
    }
    case "sit": {
      return { text: `Đả tọa: ${p.have}/${p.need} giây`, ready: false };
    }
  }
}

/**
 * True khi đang làm nhiệm vụ Tĩnh tọa dưỡng khí (`tinh_toa`) ở bước đả tọa (bước sit, bước đầu).
 * Dùng để làm nổi nút Đả tọa trên HUD — hướng dẫn trong game (QUYET_DINH_M3 mục 129, bước 3):
 * gợi ý người chơi ngồi đả tọa khi nhiệm vụ đang yêu cầu. Pure, dễ test; bên gọi đặt class `hint` cho `#sk-med`.
 */
export function doingSitGuidance(active: readonly QuestProgress[]): boolean {
  return active.some((q) => q.id === "tinh_toa" && q.step === 0);
}

/**
 * Theo dõi nhiệm vụ Tĩnh tọa dưỡng khí (`tinh_toa`) VỪA xong bước đả tọa (bước sit `0` → bước kế `>= 1`) của MỘT phiên chơi (QUYET_DINH_M3 mục 129, bước 3).
 * Gọi sau mỗi lần sổ nhiệm vụ đổi: trả `true` MỘT lần đúng lúc bước sit vừa đạt, để nhắc "đánh quái cũng tăng tu vi". KHÔNG báo lại nếu đã ở bước kế từ trước
 * (người chơi ngồi xong rồi mới vào phòng / qua cổng): quest tracker + lời NPC đã nói rõ, khỏi lặp.
 * **Khóa vĩnh viễn sau MỘT lần báo (`everFired`):** luân hồi đặt lại `c.quests` khiến `tinh_toa` trở lại bước 0 rồi làm lại — người chơi đã được hướng dẫn kiếp trước
 * rồi thì KHÔNG báo lại kiếp sau (mục 129 điểm 2 "không lặp khi sang kiếp mới"). Pure-trạng thái, dễ test.
 */
export class SitStepWatcher {
  private sawStep: number | null = null;
  private everFired = false;

  update(active: readonly QuestProgress[]): boolean {
    if (this.everFired) return false; // đã báo lần đầu (kiếp này hay kiếp trước) → KHÔNG báo lại
    const q = active.find((a) => a.id === "tinh_toa");
    const step = q ? q.step : null;
    const prev = this.sawStep;
    this.sawStep = step;
    if (prev === 0 && step !== null && step >= 1) {
      this.everFired = true;
      return true;
    }
    return false;
  }
}

/**
 * Theo dõi việc người chơi VỪA vào bước đả tọa (`tinh_toa` bước sit `0`) của MỘT phiên — trả `true` MỘT lần đúng lúc đầu tiên thấy bước sit,
 * để hiện câu hướng dẫn ngồi (mục 129 bước 3, điểm 1: "một câu ngắn" kèm phím / nút). KHÔNG báo lại ở kiếp sau: luân hồi đặt lại sổ nhiệm vụ khiến
 * `tinh_toa` trở lại bước 0, nhưng đã giới thiệu cách ngồi rồi thì thôi (mục 129 điểm 2 "không lặp khi sang kiếp mới"). Pure-trạng thái, dễ test.
 */
export class SitIntroWatcher {
  private seen = false;

  update(active: readonly QuestProgress[]): boolean {
    const atSit = active.some((q) => q.id === "tinh_toa" && q.step === 0);
    if (atSit && !this.seen) {
      this.seen = true;
      return true;
    }
    return false;
  }
}

/**
 * Cổng chặn gợi ý hướng dẫn đả tọa LẶP lại khi sang kiếp mới (QUYET_DINH_M3 mục 129, bước 3, điểm 2).
 * Luân hồi đặt lại `c.quests` nên `tinh_toa` làm lại và các gợi ý (nhấn nút Đả tọa, nhắc ngồi lại, nhắc Đột phá) sẽ hiện lại;
 * nhưng người chơi đã NGỒI ĐẢ TỌA XONG MỘT lần (trong phiên chơi này) thì KHÔNG nhắc nữa.
 * Latch một chiều: gọi `complete()` khi bước sit vừa xong, sau đó `hasCompleted` luôn `true` — là bộ nhớ phiên chơi (biến module client),
 * KHÔNG bị đặt lại khi luân hồi đặt lại sổ nhiệm vụ, nên kiếp sau (cùng phiên) không lặp. Pure-trạng thái, dễ test.
 */
export class SitGuidanceLatch {
  private done = false;

  get hasCompleted(): boolean {
    return this.done;
  }

  complete(): void {
    this.done = true;
  }
}

/**
 * True khi đang làm nhiệm vụ Tĩnh tọa dưỡng khí (`tinh_toa`) ở BẤT KỲ bước nào (sit hay đạt cảnh giới).
 * Dùng để giới hạn các gợi ý hướng dẫn mục 129 (bước 3) — "chỉ hiện khi đang làm nhiệm vụ này". Pure, dễ test.
 */
export function doingTinhToa(active: readonly QuestProgress[]): boolean {
  return active.some((q) => q.id === "tinh_toa");
}

/**
 * Theo dõi việc nút Đột phá vừa trở nên khả dụng (`canBreak` `false` → `true`) của MỘT phiên — trả `true` MỘT lần đúng lúc,
 * để nhắc "tu vi đã đầy, bấm Đột phá để lên cảnh giới" (QUYET_DINH_M3 mục 129, bước 3). KHÔNG báo lại khi vẫn khả dụng;
 * chỉ báo lại nếu hết khả dụng rồi đầy lại (đột phá thất bại hao tu vi, rồi đầy trở lại). Pure-trạng thái, dễ test;
 * bên gọi truyền điều kiện đã ghép sẵn (`canBreak && đang làm nhiệm vụ tinh_toa`) mỗi lần HUD cập nhật.
 */
export class BreakReadyWatcher {
  private wasReady = false;

  update(canBreak: boolean): boolean {
    const prev = this.wasReady;
    this.wasReady = canBreak;
    return !prev && canBreak;
  }
}

/**
 * Theo dõi việc người chơi ĐANG ngồi đả tọa (bước sit của `tinh_toa`) rồi DỪNG giữa chừng — trả `true` MỘT lần mỗi lần
 * chuyển từ "đang ngồi" sang "không ngồi", để nhắc "cử động là phải ngồi lại (không mất phần đã đếm)" (QUYET_DINH_M3 mục 129, bước 3).
 * Chỉ tính khi đang làm bước sit (`doingSitGuidance`): xong bước rồi thì KHÔNG nhắc nữa. Pure-trạng thái, dễ test;
 * bên gọi truyền `meditating` (trạng thái ngồi thật từ máy chủ) và `doingSit` mỗi lần HUD cập nhật.
 */
export class SitInterruptWatcher {
  private sitting = false;

  update(meditating: boolean, doingSit: boolean): boolean {
    const was = this.sitting;
    this.sitting = doingSit && meditating;
    // Vừa đang ngồi (trong bước sit) rồi dừng, mà vẫn đang làm bước sit → cử động giữa chừng, nhắc ngồi lại
    return was && !this.sitting && doingSit;
  }
}

/** Vẽ lại bảng theo dõi nhiệm vụ trên HUD; trả nhiệm vụ đang được theo dõi sau khi tự chọn mặc định (nhiệm vụ đầu tiên) nếu chưa chọn / không còn. */
export function renderQuestTrackerView(opts: {
  active: readonly QuestProgress[];
  /** Nhiệm vụ đang theo dõi (có thể rỗng / không còn trong `active`: khi đó chọn nhiệm vụ đầu tiên) */
  trackingId: string | null;
  ctx: QuestCtx;
  /** Người chơi chạm một nhiệm vụ: bên gọi đặt lại nhiệm vụ theo dõi, vẽ lại và báo cảnh (chỉ đường) */
  onTrack: (id: string) => void;
}): string | null {
  const { active, ctx, onTrack } = opts;
  let trackingId = opts.trackingId;
  const list = $("quest-tracker-list");
  list.replaceChildren();
  // Số nhiệm vụ đang làm ở tiêu đề (còn thấy khi thu gọn)
  $("qt-count").textContent = active.length ? ` (${active.length})` : "";
  // Gợi ý "chạm nhiệm vụ để chỉ đường" nằm NGOÀI nút thu gọn / mở (nằm trong nút thì người chơi tưởng bấm tiêu đề là chỉ đường); chỉ hiện khi có nhiệm vụ để chạm
  $("qt-hint").hidden = active.length === 0;
  // Chưa có nhiệm vụ: bảng chỉ còn tiêu đề một dòng (gợi ý nằm ở `title` của nút), khỏi chiếm chỗ vô ích
  const trackerEl = $("quest-tracker");
  trackerEl.classList.toggle("empty", active.length === 0);
  $("qt-toggle").title =
    active.length === 0
      ? "Chưa nhận nhiệm vụ: gặp Trưởng trấn hoặc Bảng cáo thị"
      : "Thu gọn / mở bảng nhiệm vụ";

  if (!active.length) {
    const p = document.createElement("p");
    p.style.opacity = "0.7";
    p.style.fontSize = "var(--fs-11)";
    p.style.margin = "2px 0";
    p.textContent = "Chưa nhận nhiệm vụ. Gặp Trưởng trấn hoặc Bảng cáo thị để nhận việc.";
    list.append(p);
    return trackingId;
  }

  // Tự động gán nhiệm vụ theo dõi mặc định nếu chưa chọn
  if (!trackingId || !active.some((a) => a.id === trackingId)) {
    trackingId = active[0]?.id ?? null;
  }

  for (const a of active) {
    const def = questDefAny(a.id); // nhiệm vụ thường + nhiệm vụ tông môn (M8)
    if (!def) continue;
    const { text, ready } = describeStep(def, a, ctx);

    const div = document.createElement("div");
    div.className = `qt-item${ready ? " ready" : ""}${trackingId === def.id ? " tracking" : ""}`;

    const titleRow = document.createElement("div");
    titleRow.className = "qt-title";

    const nameSpan = document.createElement("span");
    nameSpan.textContent = def.title;

    const badge = document.createElement("span");
    badge.className = "qt-badge";
    badge.textContent = QUEST_KIND_BADGE[questKind(def)];

    titleRow.append(nameSpan, badge);

    const stepEl = document.createElement("div");
    stepEl.className = "qt-step";
    stepEl.textContent = text;

    div.append(titleRow, stepEl);
    div.addEventListener("pointerdown", (e) => {
      e.preventDefault();
      onTrack(def.id);
    });

    list.append(div);
  }
  return trackingId;
}
