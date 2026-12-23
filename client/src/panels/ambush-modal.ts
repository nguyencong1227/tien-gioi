/**
 * Gặp chặn đường (mục 52, CD7 #1067) + đấu trường (CD7 bước 3): hộp thoại Chiến / Bỏ chạy, HUD đấu trường, bảng xác nhận bỏ chạy và thẻ kết quả, NẠP LƯỜI (#1702 P2, #2383 ứng viên 5;
 * xem `panels-loader.ts`). Chỉ cần khi máy chủ gửi `ambushOffer` / `ambushState` / `ambushEnd` (hiếm, chỉ ở vùng chặn đường), nên không nằm trong gói khởi động: kéo `ambush-view.ts` và
 * `arena-hud-view.ts` ra khỏi `index-*.js`. Chunk `ui-panels-*.js` được tải SẴN lúc rảnh; tin đến sớm xếp hàng ngắn (`createPanelRunner` giữ NGUYÊN thứ tự tin).
 *
 * `ui.ts` giữ vỏ mỏng mỗi phương thức (`onAmbushOffer`, `onAmbushEnd`, `onAmbushState`, `hideAmbush`), `isAmbushOpen` (đọc DOM), `fleeSheetOpen` (đọc DOM) và việc đóng bảng khi
 * `closeAllModals` / Esc; trạng thái (hộp thoại, HUD, hẹn giờ), phần VẼ và việc nối nút / phím ở đây. Nút / phím chỉ được nối MỘT lần ở `init` (chạy trước lời gọi đầu tiên): hộp
 * thoại và HUD chỉ hiện sau khi có tin, tức là sau `init`. Module này chỉ import module LÁ (không import `ui.ts`); thứ cần từ `ui.ts` nhận qua `AmbushDeps`.
 *
 * Luật thật nằm ở máy chủ (giá chốt, hết giờ = Chiến, kết cục): client chỉ vẽ tin đã làm sạch và gửi ý định (`ambushSeen` / `ambushChoose` / `ambushFlee`).
 */
import {
  AMBUSH_OFFER_MS,
  type AmbushChooseMsg,
  type AmbushFleeMsg,
  type AmbushSeenMsg,
  type Inventory,
} from "@tien-gioi/shared";
import { modalStack, returnFocus } from "../a11y";
import {
  arenaHudView,
  fleeArena,
  parseAmbushState,
  setFleeConfirm,
  updateArenaHud,
  type ArenaHud,
} from "../arena-hud-view";
import {
  ambushDialogView,
  ambushEndToast,
  ambushEndView,
  ambushChoiceForKey,
  ambushMarkSeen,
  ambushNeedsSeen,
  ambushRemainingMs,
  chooseAmbush,
  openAmbush,
  parseAmbushEnd,
  parseAmbushOffer,
  potionCountOf,
  type AmbushDialog,
} from "../ambush-view";
import { $ } from "../ui-util";

/** Các hàm gửi lên máy chủ mà hộp thoại / đấu trường dùng (tập con của `UiCallbacks`); `true` CHỈ khi tin thật sự đã gửi. */
export interface AmbushCallbacks {
  onAmbushSeen?: (msg: AmbushSeenMsg) => boolean;
  onAmbushChoose?: (msg: AmbushChooseMsg) => boolean;
  onAmbushFlee?: (msg: AmbushFleeMsg) => boolean;
}

/** Thứ module cần từ `ui.ts`: đọc lúc dùng nên luôn thấy trạng thái mới nhất. */
export interface AmbushDeps {
  /** Túi đồ hiện tại (đếm Hồi Huyết Đan cho dòng nhắc). */
  invSlots: () => Inventory;
  callbacks: () => AmbushCallbacks | null;
  toast: (m: { text: string; tone?: "good" | "bad" | "info" }) => void;
  /** Lời đề nghị MỚI: bỏ mọi bảng đang mở, hộp thoại NPC, menu người chơi và thẻ kết quả bí cảnh / quyết đấu (`ui.ts`: closeAllModals + closeDuelEndModal + closeDialog + closePlayerMenu). */
  closeOthersForOffer: () => void;
}

let deps: AmbushDeps | null = null;
let wired = false;
function dep(): AmbushDeps {
  if (!deps) throw new Error("ambush-modal: chưa init");
  return deps;
}

/** Gắn deps (mỗi lần, rẻ) và nối nút / phím MỘT lần (các phần tử nằm sẵn trong `index.html`). */
export function init(next: AmbushDeps): void {
  deps = next;
  if (wired) return;
  wired = true;
  bindAmbushDom();
  bindArenaDom();
}

// ---- Gặp chặn đường (mục 52, CD7 #1067): hộp thoại Chiến / Bỏ chạy, vẽ từ `ambush-view.ts` (thuần) ----
/** Hộp thoại đang mở (null = không có). Đồng hồ cục bộ chỉ để đo KHOẢNG TRÔI; máy chủ mới quyết (hết giờ = Chiến). */
let ambushDlg: AmbushDialog | null = null;
let ambushTimer: ReturnType<typeof setInterval> | null = null;
const AMBUSH_TICK_MS = 250;
const AMBUSH_BTN_ID: Readonly<Record<string, string>> = {
  fight: "ambush-fight",
  flee_coin: "ambush-flee-coin",
  flee_exp: "ambush-flee-exp",
};

function setTextIfChanged(el: Element | null, text: string): void {
  if (el && el.textContent !== text) el.textContent = text;
}

/** Vẽ lại hộp thoại theo đồng hồ hiện tại và gửi `ambushSeen` nếu đến lúc. Gọi mỗi `AMBUSH_TICK_MS`, khi nhận tin, khi trang hiện lại. */
function renderAmbush(): void {
  const d = ambushDlg;
  if (!d) return;
  const now = performance.now();
  const v = ambushDialogView(d, now, potionCountOf(dep().invSlots()));
  const reconnecting = document.body.classList.contains("reconnecting");
  setTextIfChanged(document.getElementById("ambush-foe"), v.foe);
  setTextIfChanged(document.getElementById("ambush-death-note"), v.deathNote); // mục 53: dòng cố định dưới nút Chiến
  setTextIfChanged(document.getElementById("ambush-potion-note"), v.potionNote); // túi < 2 Hồi Huyết Đan: nhắc (rỗng thì ẩn)
  // màn ngang thấp: có dòng nhắc đan thì nhãn "hoặc bỏ chạy, mất:" nhường chỗ (CSS `.has-potion-note`) để cả ba nút vẫn hiện, không phải cuộn
  document.getElementById("ambush-modal")?.classList.toggle("has-potion-note", v.potionNote !== "");
  const danger = document.getElementById("ambush-danger");
  if (danger && danger.hidden === v.danger) danger.hidden = !v.danger; // mức tinh anh / cầm đầu: nhãn NGUY HIỂM
  setTextIfChanged(document.getElementById("ambush-scene"), v.scene);
  // đang nối lại: máy chủ ĐÓNG BĂNG đồng hồ, nên không đếm tiếp trên màn hình
  setTextIfChanged(
    document.getElementById("ambush-countdown"),
    reconnecting ? "Tạm dừng" : v.waitingServer ? "Chờ…" : v.countdown,
  );
  const fill = document.getElementById("ambush-bar-fill");
  if (fill) {
    const pct = Math.round((ambushRemainingMs(d, now) / AMBUSH_OFFER_MS) * 100);
    const w = `${Math.min(100, Math.max(0, pct))}%`;
    if (fill.style.width !== w) fill.style.width = w;
  }
  for (const b of v.buttons) {
    const el = document.getElementById(AMBUSH_BTN_ID[b.choice]);
    if (!el) continue;
    setTextIfChanged(el.querySelector(".ab-label"), b.label);
    // gợi ý phím chỉ có nghĩa khi có chuột / bàn phím (điện thoại cảm ứng không có Enter)
    const keyHint = b.choice === "fight" && window.matchMedia("(pointer: fine)").matches;
    setTextIfChanged(el.querySelector(".ab-sub"), keyHint ? `${b.sub} · Enter` : b.sub);
    el.setAttribute("aria-disabled", String(!b.enabled || reconnecting));
    el.setAttribute("aria-label", b.aria);
  }
  setTextIfChanged(
    document.getElementById("ambush-note"),
    reconnecting ? "Đang nối lại… đồng hồ tạm dừng." : v.note,
  );
  if (!reconnecting && ambushNeedsSeen(d, document.visibilityState === "visible")) {
    // chỉ coi là ĐÃ GỬI khi tin thật sự đi (callback trả true); không thì lần vẽ sau thử lại
    if (dep().callbacks()?.onAmbushSeen?.({ id: d.offer.id }) === true)
      ambushDlg = ambushMarkSeen(d);
  }
}

/** Người chơi chọn (bấm nút / Enter / Y): `ambush-view.ts` quyết có gửi không (khoá 700 ms, đang chờ, nút mờ). */
function pickAmbush(choice: unknown): void {
  const d = ambushDlg;
  if (!d || document.body.classList.contains("reconnecting")) return;
  const r = chooseAmbush(d, choice, performance.now());
  // như `pickFlee`: tin trả lời đến đồng bộ (máy chủ giả: đổi phòng đóng hộp thoại ngay) thì KHÔNG ghi đè trạng thái mới bằng bản cũ
  if (r.send !== null && dep().callbacks()?.onAmbushChoose?.(r.send) === true && ambushDlg === d)
    ambushDlg = r.dialog; // ngoại-lệ-talk-dialog: `dialog` của hộp thoại phục kích, KHÔNG phải `NpcDef.dialog` (client/build/strip-server-text.test.ts)
  renderAmbush();
}

function hideAmbushImpl(): void {
  hideArenaImpl();
  hideArenaResult();
  if (ambushTimer !== null) {
    clearInterval(ambushTimer);
    ambushTimer = null;
  }
  ambushDlg = null;
  const el = document.getElementById("ambush-modal");
  if (el) el.hidden = true;
  document.body.classList.remove("in-ambush");
  if (modalStack.remove("ambush-modal")) returnFocus(null);
}

/** Gắn sự kiện một lần lúc khởi tạo: bấm ba nút, phím Enter / Y = Chiến, trang hiện lại thì gửi `ambushSeen` đang nợ. */
function bindAmbushDom(): void {
  for (const id of Object.values(AMBUSH_BTN_ID)) {
    const el = document.getElementById(id);
    el?.addEventListener("click", () => pickAmbush(el.dataset.choice));
  }
  // pha BẮT: chạy trước bộ phím của thế giới. Enter trên NÚT đang có focus để nút đó nhận (click gốc); Enter / Y khi focus ở khung = Chiến. KHÔNG phím chữ nào chọn bỏ chạy.
  window.addEventListener(
    "keydown",
    (e) => {
      if (!ambushDlg || e.defaultPrevented || e.repeat || e.ctrlKey || e.altKey || e.metaKey)
        return;
      const choice = ambushChoiceForKey(e.code);
      if (choice === null) return;
      const active = document.activeElement;
      if (
        e.code !== "KeyY" &&
        active instanceof HTMLButtonElement &&
        active.closest("#ambush-modal")
      )
        return;
      e.preventDefault();
      pickAmbush(choice);
    },
    true,
  );
  document.addEventListener("visibilitychange", () => {
    if (ambushDlg) renderAmbush();
  });
}

// ---- Đấu trường gặp chặn đường (mục 52, CD7 bước 3): HUD + bảng xác nhận bỏ chạy + thẻ kết quả, vẽ từ `arena-hud-view.ts` (thuần) ----
/** HUD đang hiện (null = không ở đấu trường). Mỗi `ambushState` (mỗi giây) làm mới đồng hồ + giá; máy chủ quyết kết cục. */
let arenaHud: ArenaHud | null = null;
let arenaTimer: ReturnType<typeof setInterval> | null = null;
let arenaResultTimer: ReturnType<typeof setTimeout> | null = null;
const ARENA_RESULT_MS = 6_000;
const FLEE_BTN_ID: Readonly<Record<string, string>> = {
  flee_coin: "aflee-coin",
  flee_exp: "aflee-exp",
};

function fleeSheetOpen(): boolean {
  const el = document.getElementById("ambush-flee-modal");
  return Boolean(el && !el.hidden);
}

/** Vẽ lại HUD (và bảng xác nhận nếu đang mở) theo đồng hồ hiện tại. */
function renderArena(): void {
  const h = arenaHud;
  if (!h) return;
  const v = arenaHudView(h, performance.now());
  const reconnecting = document.body.classList.contains("reconnecting");
  const clock = document.getElementById("ahud-clock");
  setTextIfChanged(clock, reconnecting ? "Tạm dừng" : v.waitingServer ? "Chờ…" : v.countdown);
  clock?.classList.toggle("urgent", v.urgent && !reconnecting);
  const flee = document.getElementById("ahud-flee");
  flee?.setAttribute("aria-disabled", String(!v.canOpenFlee || reconnecting));
  flee?.setAttribute("aria-label", `Bỏ chạy giữa trận. ${v.announce}`);
  setTextIfChanged(
    document.getElementById("ahud-note"),
    reconnecting ? "Đang nối lại…" : v.confirming ? "" : v.note,
  );
  // vận bỏ chạy (mục 53): thanh đầy dần trong 1 giây; bảng xác nhận đóng để người chơi thấy trận (vận KHÔNG bất khả xâm phạm)
  const fleeBar = document.getElementById("ahud-flee-bar");
  if (fleeBar) {
    const show = v.fleeing && !reconnecting;
    if (fleeBar.hidden === show) fleeBar.hidden = !show;
    const fill = document.getElementById("ahud-flee-fill");
    const w = `${Math.round(v.fleeFrac * 100)}%`;
    if (fill && fill.style.width !== w) fill.style.width = w;
  }
  if (!h.confirming && fleeSheetOpen()) closeFleeSheet();
  if (!fleeSheetOpen()) return;
  setTextIfChanged(document.getElementById("aflee-text"), v.confirmText);
  v.buttons.forEach((b) => {
    const el = document.getElementById(FLEE_BTN_ID[b.choice]);
    if (!el) return;
    setTextIfChanged(el.querySelector(".ab-label"), b.label);
    setTextIfChanged(el.querySelector(".ab-sub"), b.sub);
    el.setAttribute("aria-disabled", String(!b.enabled || reconnecting));
    el.setAttribute("aria-label", b.aria);
  });
  setTextIfChanged(
    document.getElementById("aflee-note"),
    reconnecting ? "Đang nối lại… chưa bỏ chạy được." : v.note,
  );
}

function openFleeSheet(): void {
  const h = arenaHud;
  if (!h || document.body.classList.contains("reconnecting") || fleeSheetOpen()) return;
  arenaHud = setFleeConfirm(h, true, performance.now());
  const el = document.getElementById("ambush-flee-modal");
  if (!el) return;
  el.hidden = false;
  modalStack.push("ambush-flee-modal", document.getElementById("ahud-flee"));
  // focus vào KHUNG, không vào nút giá: đang bấm phím chiến đấu thì không được chọn nhầm cách trả
  el.focus();
  renderArena();
}

/** Đóng bảng xác nhận ("Ở lại đánh" / Esc). Đang chờ phản hồi của lựa chọn đã gửi thì giữ (không rút lại giữa chừng). */
function closeFleeSheet(): void {
  const el = document.getElementById("ambush-flee-modal");
  if (!el || el.hidden) return;
  if (arenaHud) {
    const next = setFleeConfirm(arenaHud, false, performance.now());
    if (next.confirming) return;
    arenaHud = next;
  }
  el.hidden = true;
  if (modalStack.remove("ambush-flee-modal")) returnFocus(document.getElementById("ahud-flee"));
  renderArena();
}

/** Người chơi chọn cách trả ở bảng xác nhận (chỉ nút giá mới gửi; không phím tắt chữ cái). */
function pickFlee(choice: unknown): void {
  const h = arenaHud;
  if (!h || document.body.classList.contains("reconnecting")) return;
  const r = fleeArena(h, choice, performance.now());
  if (r.send !== null && dep().callbacks()?.onAmbushFlee?.(r.send) === true) {
    // tin trả lời (`ambushState` có `fleeMs`) có thể đến ĐỒNG BỘ ngay trong lúc gửi (máy chủ giả `?ambush=mock`) và đã làm mới `arenaHud`: chỉ ghi thêm dấu "đã gửi", KHÔNG ghi đè bản mới
    arenaHud =
      arenaHud === h ? r.hud : arenaHud === null ? null : { ...arenaHud, sent: r.hud.sent };
  }
  renderArena();
}

function hideArenaResult(): void {
  if (arenaResultTimer !== null) {
    clearTimeout(arenaResultTimer);
    arenaResultTimer = null;
  }
  const card = document.getElementById("ambush-result");
  if (card) card.hidden = true;
}

/** Thẻ kết quả ở đấu trường (thắng liệt kê thưởng; bỏ chạy / thua / hết giờ nói đúng cái giá). Tự ẩn sau `ARENA_RESULT_MS` hoặc khi đổi phòng. */
function showArenaResult(end: Parameters<typeof ambushEndView>[0]): void {
  const v = ambushEndView(end);
  const card = document.getElementById("ambush-result");
  const title = document.getElementById("ar-title");
  const list = document.getElementById("ar-lines");
  if (!card || !title || !list || v.silent) return;
  card.className = `ambush-result ${v.tone}`;
  title.textContent = v.title;
  list.replaceChildren(
    ...v.lines.map((t) => {
      const li = document.createElement("li");
      li.textContent = t;
      return li;
    }),
  );
  card.hidden = false;
  if (arenaResultTimer !== null) clearTimeout(arenaResultTimer);
  arenaResultTimer = setTimeout(hideArenaResult, ARENA_RESULT_MS);
}

/** Gỡ HUD đấu trường + bảng xác nhận (hết trận / đổi phòng); KHÔNG đụng thẻ kết quả. */
function hideArenaImpl(): void {
  if (arenaTimer !== null) {
    clearInterval(arenaTimer);
    arenaTimer = null;
  }
  arenaHud = null;
  const hud = document.getElementById("ambush-hud");
  if (hud) hud.hidden = true;
  const sheet = document.getElementById("ambush-flee-modal");
  if (sheet) sheet.hidden = true;
  document.body.classList.remove("in-arena");
  modalStack.remove("ambush-flee-modal");
}

/** Gắn sự kiện một lần lúc khởi tạo: nút Bỏ chạy ở HUD (mở xác nhận), hai nút giá, "Ở lại đánh". */
function bindArenaDom(): void {
  const flee = document.getElementById("ahud-flee");
  flee?.addEventListener("click", () => {
    if (flee.getAttribute("aria-disabled") !== "true") openFleeSheet();
  });
  for (const id of Object.values(FLEE_BTN_ID)) {
    const el = document.getElementById(id);
    el?.addEventListener("click", () => pickFlee(el.dataset.choice));
  }
  document.getElementById("aflee-cancel")?.addEventListener("click", closeFleeSheet);
}

// ---- Vào / ra của `ui.ts` ----

/** Tin `ambushOffer` (mục 52): làm sạch rồi mở / CẬP NHẬT hộp thoại (cùng `id` sau nối lại = cập nhật, không đóng bảng, không tính lại khoá 700 ms). */
export function onOffer(raw: unknown): void {
  const offer = parseAmbushOffer(raw);
  if (offer === null) return;
  const { dialog, fresh } = openAmbush(ambushDlg, offer, performance.now()); // ngoại-lệ-talk-dialog: hộp thoại phục kích, không phải `NpcDef.dialog`
  ambushDlg = dialog;
  const el = $("ambush-modal");
  if (fresh) {
    // lời đề nghị MỚI: bỏ mọi bảng đang mở (người chơi đọc và chọn, không bị che), rồi giữ bàn phím cho hộp thoại
    dep().closeOthersForOffer();
    el.setAttribute(
      "aria-label",
      ambushDialogView(dialog, performance.now(), potionCountOf(dep().invSlots())).announce,
    );
    el.hidden = false;
    document.body.classList.add("in-ambush");
    modalStack.push("ambush-modal", null);
    // focus vào KHUNG, không vào nút: người vừa đang bấm Enter / Cách không được chọn nhầm; nút nào cũng phải do Tab / mũi tên / bấm mới tới
    el.focus();
  }
  renderAmbush();
  if (ambushTimer === null) ambushTimer = setInterval(renderAmbush, AMBUSH_TICK_MS);
}

/** Tin `ambushEnd`: đóng hộp thoại (nếu mở) và báo kết cục; huỷ lặng lẽ (`canceled`) không báo gì. */
export function onEnd(raw: unknown): void {
  const end = parseAmbushEnd(raw);
  if (end === null) return;
  const inArena = arenaHud !== null; // kết cục của TRẬN trong đấu trường: hiện thẻ kết quả, không chỉ toast
  hideAmbushImpl();
  if (inArena) {
    showArenaResult(end);
    return;
  }
  const text = ambushEndToast(end);
  if (text !== "") dep().toast({ text, tone: ambushEndView(end).tone });
}

/** Tin `ambushState` (mỗi giây trong đấu trường): làm sạch rồi hiện / làm mới HUD. Tin sai dạng bị bỏ. */
export function onState(raw: unknown): void {
  const st = parseAmbushState(raw);
  if (st === null) return;
  arenaHud = updateArenaHud(arenaHud, st, performance.now());
  const hud = $("ambush-hud");
  if (hud.hidden) {
    hud.hidden = false;
    document.body.classList.add("in-arena");
  }
  renderArena();
  if (arenaTimer === null) arenaTimer = setInterval(renderArena, AMBUSH_TICK_MS);
}

/** Đóng hộp thoại chặn đường không báo gì (đổi phòng / chuyển cảnh). */
export function hide(): void {
  hideAmbushImpl();
}

/** Đóng bảng xác nhận bỏ chạy (Esc / `closeAllModals`). Đang chờ phản hồi của lựa chọn đã gửi thì giữ. */
export function closeFlee(): void {
  closeFleeSheet();
}
