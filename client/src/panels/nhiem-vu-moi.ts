/**
 * Bảng NHIỆM VỤ kiểu mới (QUYET_DINH_M3 mục 150 / 151.5 / 152, `docs/THIET_KE_MENU_TRUC_QUAN.md` mục 3), chỉ khi bật `?menu=moi`, chỉ thẻ "Đang làm" (thẻ "Đã hoàn thành" giữ kiểu cũ): mỗi nhiệm vụ là MỘT THẺ
 *   - đầu thẻ: mặt người giao (hình NPC trên bản đồ, do CẢNH vẽ qua `drawQuestAim`), tên, loại + tên người giao;
 *   - mục tiêu: hình quái / NPC / vật cần kiếm + câu mô tả bước + thanh tiến độ (số luôn hiện bằng chữ, thanh chỉ là hình);
 *   - thưởng: tu vi và hình từng món kèm tên + số lượng;
 *   - nút "Dẫn đường" (>= 48 px): đặt nhiệm vụ này làm mục tiêu theo dõi, ĐÓNG bảng, hiện mũi tên (nhân vật KHÔNG tự đi, mục 152); nhiệm vụ đã đủ thì chỉ về người giao; mô tả dài gập sau nút.
 * Đi tới nhiệm vụ <= 1 chạm (nút ở ngay trên thẻ). Nhiệm vụ đã đủ nằm đầu danh sách, có dòng "✓ N nhiệm vụ đã đủ, về trả" (chữ kèm dấu, không chỉ màu). Phần thuần (thẻ, thứ tự, tiến độ) ở `nhiem-vu-model.ts`,
 * dùng CÙNG `describeStep` / `questAim` với thanh theo dõi và nhãn Nhiệm vụ của màn chơi. Client không đổi gì phía máy chủ: Dẫn đường chỉ là mũi tên của cảnh.
 *
 * Mã nằm ở chunk NẠP THEO NHU CẦU `menu-moi-nhiem-vu` (`menu-moi-nhiem-vu.ts`, trần riêng `static.lazyOnDemand`), KHÔNG ở `ui-panels`. Chỉ import module LÁ đã nằm trong gói khởi động
 * (`nhan-nhiem-vu`, `quest-log`, `ui-quest-tracker`, `panel-nav`, `rarity`, `ui-util`); không import thứ `ui-panels` dùng mà gói khởi động không có (Rollup sẽ tách chunk chung vô danh tính vào tổng JS).
 */
import "../nhiem-vu-moi.css";
import {
  ITEM_BY_ID,
  NPC_BY_ID,
  NPC_RANGE,
  DEFAULT_MAP_ID,
  type ItemDef,
  type QuestCtx,
  type QuestProgress,
} from "@tien-gioi/shared";
import {
  nhiemVuSummary,
  questCards,
  turnInHere,
  turnInLabel,
  type QuestCard,
  type Spot,
} from "../nhiem-vu-model";
import type { DrawAim } from "../nhan-nhiem-vu";
import { withFocusKept } from "../panel-nav";
import { applyRarityText } from "../rarity";
import { $ } from "../ui-util";

export interface NhiemVuDeps {
  active: () => readonly QuestProgress[];
  ctx: () => QuestCtx;
  /** Vẽ hình NPC / quái vào canvas từ texture của cảnh; `undefined` khi chưa có cảnh */
  drawAim: () => DrawAim | undefined;
  /** Đặt nhiệm vụ làm mục tiêu theo dõi, hiện mũi tên và ĐÓNG bảng (`ui.ts`) */
  track: (questId: string) => void;
  tracking: () => string | null;
  applyItemVisual: (el: HTMLElement, def: ItemDef | undefined) => void;
  /** Vị trí người chơi trong bản đồ hiện tại (`undefined` khi chưa có cảnh) */
  pos: () => Spot | undefined;
  /** Các LOẠI món đang khoá (máy chủ từ chối trả nhiệm vụ cần nộp món khoá) */
  locked: () => ReadonlySet<string>;
  /** Gửi ý định trả một nhiệm vụ (`questTurnIn`); máy chủ kiểm tầm NPC và mọi điều kiện */
  turnIn: (questId: string) => void;
}

let deps: NhiemVuDeps | null = null;
let root: HTMLElement | null = null;

/** Gắn một lần (idempotent). */
export function init(d: NhiemVuDeps): void {
  if (!deps) deps = d;
}

const el = <K extends keyof HTMLElementTagNameMap>(tag: K, cls: string, text?: string) => {
  const e = document.createElement(tag);
  e.className = cls;
  if (text !== undefined) e.textContent = text;
  return e;
};

/** Một lượt "Trả N nhiệm vụ ở đây" đang chạy: gửi TUẦN TỰ, mỗi nhiệm vụ chờ máy chủ xác nhận (nhiệm vụ rời sổ) hoặc hết hạn, rồi nghỉ một nhịp cho bảng thưởng của nhiệm vụ trước hiện đủ lâu (máy chủ gửi hộp thoại + bảng thưởng cho MỖI lần trả: gửi dồn thì chúng đè nhau, chỉ còn bảng cuối). */
let run: { left: string[] } | null = null;
const CONFIRM_TIMEOUT_MS = 2500;
const SHOW_REWARD_MS = 1100;
const POLL_MS = 150;

function runNext(): void {
  if (!run || !deps) return;
  const id = run.left.shift();
  if (id === undefined) {
    run = null;
    render();
    return;
  }
  deps.turnIn(id);
  const t0 = Date.now();
  const wait = (): void => {
    const gone = !deps?.active().some((a) => a.id === id);
    if (gone || Date.now() - t0 >= CONFIRM_TIMEOUT_MS) {
      window.setTimeout(runNext, gone ? SHOW_REWARD_MS : 0);
      return;
    }
    window.setTimeout(wait, POLL_MS);
  };
  window.setTimeout(wait, POLL_MS);
}

/** Bắt đầu trả lần lượt các nhiệm vụ `ids` (bỏ qua nếu đang có lượt chạy). */
function startTurnIn(ids: readonly string[]): void {
  if (run || ids.length === 0) return;
  run = { left: [...ids] };
  render();
  runNext();
}

function npcSpot(id: string): Spot | undefined {
  if (!Object.hasOwn(NPC_BY_ID, id)) return undefined;
  const n = NPC_BY_ID[id];
  return { x: n.x, y: n.y, mapId: n.mapId ?? DEFAULT_MAP_ID };
}

function ensureRoot(): HTMLElement {
  if (root && root.isConnected) return root;
  const sheet = $("quest-modal");
  sheet.classList.add("nv-moi");
  root = el("div", "nvm");
  root.id = "nhiem-vu-moi";
  $("quest-list").before(root);
  return root;
}

/** Vẽ hình vào canvas nhỏ; không có hình thì ẩn canvas (thẻ không chừa ô trống). */
function aimCanvas(
  cls: string,
  art: { kind: string; id: string } | null,
  size: number,
): HTMLElement | null {
  if (!art) return null;
  const draw = deps?.drawAim();
  const c = document.createElement("canvas");
  c.className = cls;
  c.width = size;
  c.height = size;
  c.setAttribute("aria-hidden", "true");
  if (!draw || !draw(c, art as Parameters<DrawAim>[1])) c.hidden = true;
  return c;
}

function rewardChip(part: { text: string; itemId?: string; rarity?: number }): HTMLElement {
  const li = el("li", "nvm-rw");
  const def =
    part.itemId && Object.hasOwn(ITEM_BY_ID, part.itemId) ? ITEM_BY_ID[part.itemId] : undefined;
  if (part.itemId) {
    const ico = el("i", "nvm-rw-ico slot-icon");
    ico.setAttribute("aria-hidden", "true");
    deps!.applyItemVisual(ico, def);
    li.append(ico);
  } else {
    li.classList.add("exp");
  }
  const t = el("span", "nvm-rw-text", part.text);
  if (def) applyRarityText(t, def.rarity);
  li.append(t);
  return li;
}

function cardEl(c: QuestCard): HTMLElement {
  const tracked = deps!.tracking() === c.id;
  const card = el(
    "article",
    `nvm-card k-${c.kind}${c.ready ? " ready" : ""}${tracked ? " tracked" : ""}`,
  );
  card.dataset.quest = c.id;
  card.setAttribute("aria-label", c.aria);

  const head = el("header", "nvm-head");
  const face = c.giver ? aimCanvas("nvm-face", { kind: "npc", id: c.giver.id }, 48) : null;
  const titles = el("div", "nvm-titles");
  titles.append(
    el("b", "nvm-title", c.title),
    el("small", "nvm-sub", `${c.kindLabel}${c.giver ? ` · ${c.giver.name}` : ""}`),
  );
  const badge = el("span", `nvm-badge${c.ready ? " ready" : ""}`, c.ready ? "✓ Đã đủ" : c.badge);
  head.append(...(face ? [face] : []), titles, badge);

  const goal = el("div", "nvm-goal");
  const art = c.aim.art;
  let pic: HTMLElement | null;
  if (art?.kind === "item") {
    const def = Object.hasOwn(ITEM_BY_ID, art.id) ? ITEM_BY_ID[art.id] : undefined;
    pic = el("i", "nvm-aim nvm-aim-item slot-icon");
    pic.setAttribute("aria-hidden", "true");
    deps!.applyItemVisual(pic, def);
  } else {
    pic = aimCanvas("nvm-aim", art, 56);
  }
  const txt = el("div", "nvm-goal-text");
  txt.append(el("span", "nvm-step", c.step));
  if (c.frac !== null) {
    const bar = el("span", "nvm-bar");
    bar.setAttribute("role", "progressbar");
    bar.setAttribute("aria-label", "Tiến độ");
    bar.setAttribute("aria-valuemin", "0");
    bar.setAttribute("aria-valuemax", "100");
    bar.setAttribute("aria-valuenow", String(Math.round(c.frac * 100)));
    bar.style.setProperty("--fill", String(c.frac));
    bar.append(el("i", "nvm-bar-fill"));
    txt.append(bar);
  }
  goal.append(...(pic ? [pic] : []), txt);

  const rw = el("ul", "nvm-rewards");
  rw.setAttribute("aria-label", "Thưởng");
  rw.append(...c.rewards.map(rewardChip));

  const acts = el("div", "nvm-acts");
  if (c.canNav) {
    const go = el(
      "button",
      "nvm-go",
      c.ready ? "Dẫn đường về trả" : tracked ? "Chỉ đường lại" : "Dẫn đường",
    );
    go.type = "button";
    go.dataset.nav = `nvm-go:${c.id}`;
    go.setAttribute("aria-label", `${go.textContent}: ${c.title}`);
    go.addEventListener("click", () => deps?.track(c.id));
    acts.append(go);
  } else {
    acts.append(el("small", "nvm-nonav", "Nhận và trả ở tab Nội vụ của Tông môn."));
  }
  const more = el("details", "nvm-more");
  more.append(el("summary", "nvm-more-sum", "Mô tả"), el("p", "nvm-desc", c.desc));

  card.append(head, goal, rw, acts, more);
  return card;
}

function renderImpl() {
  if (!deps) return;
  const r = ensureRoot();
  r.hidden = false;
  const cards = questCards(deps.active(), deps.ctx());
  if (cards.length === 0) {
    r.replaceChildren(
      el(
        "p",
        "nvm-empty",
        "Hiện không có nhiệm vụ nào đang làm. Nói chuyện với Trưởng trấn để nhận nhiệm vụ.",
      ),
    );
    return;
  }
  const sum = nhiemVuSummary(cards);
  const list = el("div", "nvm-list");
  list.append(...cards.map(cardEl));
  const head: HTMLElement[] = [];
  if (sum) head.push(el("p", "nvm-sum", sum));
  // "Trả N nhiệm vụ ở đây": chỉ khi có nhiệm vụ đã đủ mà người giao đứng trong tầm (việc làm được ngay); nhiệm vụ cần món ĐANG KHOÁ được báo MỘT dòng thay vì N thông báo của máy chủ
  const here = turnInHere(cards, deps.pos(), npcSpot, NPC_RANGE - 6, deps.locked(), (id) =>
    Object.hasOwn(ITEM_BY_ID, id) ? ITEM_BY_ID[id].name : id,
  );
  const label = turnInLabel(here.ids.length);
  if (label) {
    const b = el("button", "nvm-turnin", run ? "Đang trả…" : label);
    b.type = "button";
    b.dataset.nav = "nvm-turnin";
    b.disabled = run !== null;
    b.setAttribute(
      "aria-label",
      `${label}: ${here.ids.length} nhiệm vụ đã đủ, người giao đang ở gần`,
    );
    b.addEventListener("click", () => startTurnIn(here.ids));
    head.push(b);
  }
  if (here.lockedNames.length > 0)
    head.push(
      el(
        "p",
        "nvm-lockednote",
        `Cần nộp món đang khoá (${here.lockedNames.join(", ")}): mở khoá trong Túi đồ trước khi trả.`,
      ),
    );
  r.replaceChildren(...head, list);
}

/** Vẽ lại các thẻ từ sổ nhiệm vụ hiện tại, giữ focus bàn phím (`withFocusKept`). */
export function render(): void {
  withFocusKept($("quest-modal"), renderImpl);
}

/** Ẩn (thẻ "Đã hoàn thành" dùng danh sách cũ). */
export function hide(): void {
  if (root) {
    root.hidden = true;
    root.replaceChildren();
  }
}
