/**
 * Bảng Xã hội (M9, #1025 / #1026 / #1027): ba tab Xếp hạng / Thành tựu / Sự kiện + banner trùm thế giới, NẠP LƯỜI (#1702 P2, #2383 ứng viên 4; xem `panels-loader.ts`).
 * Cần khi người chơi mở bảng Xã hội hoặc khi máy chủ gửi tin `boards` / `worldBoss` / `achievements`: chunk `ui-panels-*.js` được tải SẴN lúc rảnh nên các tin đến sớm
 * chỉ xếp hàng ngắn (xem `createPanelRunner`: giữ NGUYÊN thứ tự tin), còn gói khởi động không còn kéo `shared/src/social.ts`, `board-view.ts`, `achievement-view.ts`,
 * `world-boss-view.ts` (và những gì chỉ chúng dùng).
 *
 * `ui.ts` giữ cờ ý định (bảng đang mở, tab, bảng xếp hạng đang chọn), nối nút / phím và vỏ mỏng mỗi phương thức (`toggleSocialModal`, `setBoards`, `setWorldBoss`...: hiện / ẩn hộp, `modalStack`,
 * trả focus); phần VẼ, kho tin mới nhất, bộ điều tiết xin (`AskGate`), hẹn giờ, đồng hồ 1 giây của banner và chấm "thành tựu mới" ở đây. Module này chỉ import module LÁ (không import `ui.ts`);
 * thứ cần từ `ui.ts` nhận qua `SocialDeps` lúc `init` (gọi trước MỌI lời gọi, chỉ gán lại `deps`).
 *
 * Luật thật nằm ở máy chủ (xếp hạng, thành tựu, trùm thế giới, đổi danh hiệu): client chỉ xin dữ liệu, làm sạch tin nhận và vẽ bằng `textContent`.
 */
import { BOARD_IDS, BOARD_LABELS, WORLD_BOSS_SCHEDULE } from "@tien-gioi/shared";
import type { AchievementsMsg, BoardId, WorldBossMsg } from "@tien-gioi/shared";
import { REFRESH_NOTE, boardView, sanitizeBoardsMsg } from "../board-view";
import {
  AskGate,
  achievementsView,
  sanitizeAchievementNewMsg,
  sanitizeAchievementsMsg,
  splitTitles,
  titleUnlockToast,
} from "../achievement-view";
import {
  SCHEDULE_TZ_NOTE,
  WB_OVERDUE_MS,
  bannerShown,
  sanitizeWorldBossMsg,
  scheduleRows,
  worldBossView,
} from "../world-boss-view";
import { SOCIAL_TABS, socialEnabled, type SocialTabId } from "../social-tabs";
import { $ } from "../ui-util";

/** Các hàm gọi lên máy chủ mà bảng Xã hội dùng (tập con của `UiCallbacks`). */
export interface SocialCallbacks {
  onBoardsGet?: (board: BoardId) => void;
  onWorldBossGet?: () => void;
  onAchievementsGet?: () => void;
  onTitleSet?: (id: string | null) => void;
}

/** Thứ module cần từ `ui.ts`: đọc lúc dùng nên luôn thấy trạng thái mới nhất (`ui.ts` đặt cờ ý định TRƯỚC khi gọi vào đây). */
export interface SocialDeps {
  /** Bảng Xã hội đang mở? (`socialModalOpen`) */
  open: () => boolean;
  /** Tab đang chọn (`socialTab`). */
  tab: () => SocialTabId;
  /** Bảng xếp hạng đang chọn (`socialBoard`). */
  board: () => BoardId;
  /** Người chơi chưa có tông môn? (câu "Hạng của bạn" của bảng Tông môn phụ thuộc điều này) */
  noSect: () => boolean;
  callbacks: () => SocialCallbacks | null;
  toast: (m: { text: string; tone?: "good" | "bad" | "info" }) => void;
}

let deps: SocialDeps | null = null;
function d(): SocialDeps {
  if (!deps) throw new Error("social-modal: chưa init");
  return deps;
}
const open = () => d().open();
const tab = () => d().tab();
const board = () => d().board();

/** Gắn deps (mỗi lần, rẻ). Nút và phím của bảng nằm sẵn trong `index.html` và do `ui.ts` nối, nên không có gì phải gắn một lần ở đây. */
export function init(next: SocialDeps): void {
  deps = next;
}

/** Cờ `?social=0` tắt cả tính năng (`socialEnabled`). */
function socialFlagOn(): boolean {
  return typeof window !== "undefined" && socialEnabled(window.location.search);
}

/** Đồng bộ thanh tab + thân tab Xã hội theo tab đang chọn (aria-selected, tabindex lăn, ẩn / hiện thân). */
function renderSocialTabs() {
  for (const t of SOCIAL_TABS) {
    const on = t.id === tab();
    const btn = $(`social-tab-btn-${t.id}`);
    btn.classList.toggle("active", on);
    btn.setAttribute("aria-selected", on ? "true" : "false");
    btn.tabIndex = on ? 0 : -1;
    $(`social-tab-${t.id}`).hidden = !on;
  }
}
// Tab Xếp hạng (M9.6, #1025): bốn bảng, mỗi bảng giữ bản MỚI NHẤT đã làm sạch + đồng hồ máy khách lúc nhận (chỉ để đo khoảng trôi của "tuổi bản chụp")
const socialBoards = new Map<
  BoardId,
  { msg: NonNullable<ReturnType<typeof sanitizeBoardsMsg>>; at: number }
>();
/** Bộ điều tiết xin của TỪNG bảng (`AskGate`, dùng chung với thành tựu và trùm thế giới): không xin lại trong 20 giây khi đã có bản; quá 6 giây chưa thấy trả lời thì hiện nút "Tải lại". */
const socialBoardGates = new Map<BoardId, AskGate>();
const boardGate = (board: BoardId): AskGate => {
  let g = socialBoardGates.get(board);
  if (!g) socialBoardGates.set(board, (g = new AskGate()));
  return g;
};
let socialBoardTimer: ReturnType<typeof setTimeout> | null = null;

function clearSocialBoardTimer() {
  if (socialBoardTimer !== null) {
    clearTimeout(socialBoardTimer);
    socialBoardTimer = null;
  }
}

/** Xin bảng `board` từ máy chủ (bỏ qua nếu vừa xin chưa lâu và đã có bản; `force` = bấm "Tải lại"). Có hẹn giờ để hiện nút thử lại nếu máy chủ im. */
function requestSocialBoard(board: BoardId, force = false) {
  const gate = boardGate(board);
  if (!gate.tryAsk(performance.now(), socialBoards.has(board), force)) return;
  d().callbacks()?.onBoardsGet?.(board);
  clearSocialBoardTimer();
  if (!socialBoards.has(board)) {
    socialBoardTimer = setTimeout(() => {
      socialBoardTimer = null;
      if (open() && tab() === "rank") renderSocialRank();
    }, gate.waitMsValue + 50);
  }
}

/** Vẽ tab Xếp hạng: thanh tab phụ, câu "Hạng của bạn", bảng (đạo hiệu / danh hiệu / cột theo `BOARD_COLUMNS`), tuổi bản chụp, trạng thái tải / trống. Đổ chữ bằng `textContent`. */
function renderSocialRank() {
  for (const id of BOARD_IDS) {
    const on = id === board();
    const btn = $(`social-board-btn-${id}`);
    btn.classList.toggle("active", on);
    btn.setAttribute("aria-selected", on ? "true" : "false");
    btn.tabIndex = on ? 0 : -1;
  }
  $("social-board-panel").setAttribute("aria-labelledby", `social-board-btn-${board()}`);
  const entry = socialBoards.get(board());
  const status = $("social-board-status");
  const wrap = $("social-board-wrap");
  const retry = $("social-board-retry");
  const mine = $("social-board-mine");
  const age = $("social-board-age");
  if (!entry) {
    const stale = boardGate(board()).stale(performance.now(), false);
    status.hidden = false;
    status.textContent = stale
      ? "Chưa nhận được bảng. Thử tải lại nhé."
      : `Đang tải bảng ${BOARD_LABELS[board()]}…`;
    wrap.hidden = true;
    retry.hidden = !stale;
    mine.textContent = "";
    age.textContent = "";
    return;
  }
  const v = boardView(entry.msg, performance.now() - entry.at, d().noSect());
  retry.hidden = true;
  mine.textContent = v.mineText;
  const ageLine = v.ageText ? v.ageText.charAt(0).toUpperCase() + v.ageText.slice(1) + ". " : "";
  age.textContent = v.empty ? "" : `${ageLine}${REFRESH_NOTE}`;
  status.hidden = !v.empty;
  status.textContent = v.empty ? "Chưa có ai trên bảng này." : "";
  wrap.hidden = v.empty;
  const head = $("social-board-head");
  head.textContent = "";
  const th = (t: string, cls: string) => {
    const e = document.createElement("th");
    e.scope = "col";
    e.textContent = t;
    e.className = cls;
    head.appendChild(e);
  };
  th("Hạng", "c-rank");
  th(v.board === "tongmon" ? "Tông môn" : "Đạo hiệu", "c-name");
  for (const c of v.columns) th(c, "c-num");
  $("social-board-caption").textContent = `${v.label}: ${v.rows.length} dòng đầu bảng`;
  const body = $("social-board-body");
  body.textContent = "";
  const addRow = (r: (typeof v.rows)[number], extra = "") => {
    const tr = document.createElement("tr");
    tr.className = `${r.mine ? "mine" : ""} ${extra}`.trim();
    const rank = document.createElement("td");
    rank.className = "c-rank";
    rank.textContent = String(r.rank);
    const name = document.createElement("td");
    name.className = "c-name";
    const n = document.createElement("span");
    n.className = "n";
    n.textContent = r.name;
    name.appendChild(n);
    if (r.title) {
      const t = document.createElement("span");
      t.className = "t";
      t.textContent = r.title;
      name.appendChild(t);
    }
    if (r.test) {
      const t = document.createElement("span");
      t.className = "test";
      t.textContent = "thử nghiệm";
      name.appendChild(t);
    }
    tr.append(rank, name);
    for (const c of r.cells) {
      const td = document.createElement("td");
      // ô SỐ ("40.000", "—") không xuống dòng; ô CHỮ nhiều từ (tên cảnh giới) xuống dòng ở khoảng trắng
      td.className = /\s/.test(c) ? "c-num" : "c-num nw";
      td.textContent = c;
      tr.appendChild(td);
    }
    body.appendChild(tr);
  };
  for (const r of v.rows) addRow(r);
  if (v.mineRow) {
    const gap = document.createElement("tr");
    gap.className = "gap";
    const td = document.createElement("td");
    td.colSpan = 2 + v.columns.length;
    td.textContent = "…";
    td.setAttribute("aria-hidden", "true");
    gap.appendChild(td);
    body.appendChild(gap);
    addRow(v.mineRow, "outside");
  }
}

// ---- Trùm thế giới (M9.7, #1026): banner + tab Sự kiện, vẽ từ `world-boss-view.ts` ----
/** Tin `worldBoss` MỚI NHẤT (mọi phase) + đồng hồ máy khách lúc nhận (chỉ để đo KHOẢNG TRÔI của đồng hồ đếm ngược, không phải giờ tuyệt đối). */
let wbLast: { msg: WorldBossMsg; at: number } | null = null;
/** Kết quả của sự kiện vừa kết thúc, hiện thay banner một lúc (`WB_RESULT_MS`). */
let wbResult: { text: string; tone: "info" | "good" | "bad" } | null = null;
let wbResultTimer: ReturnType<typeof setTimeout> | null = null;
/** Bộ điều tiết xin sự kiện trùm thế giới (`AskGate`): không xin lại trong 20 giây khi đã có tin; quá 6 giây chưa thấy tin thì hiện nút "Tải lại". */
const wbGate = new AskGate();
let wbTabTimer: ReturnType<typeof setTimeout> | null = null;
let wbTickTimer: ReturnType<typeof setInterval> | null = null;
/** Danh sách đóng góp mở sẵn trên màn rộng; điện thoại / khung thấp thu gọn (bấm "Xem đóng góp" để mở). */
let wbExpanded =
  typeof window !== "undefined" && window.innerWidth >= 900 && window.innerHeight >= 500;
let wbTopKey = "";
let wbScheduleBuilt = false;
const WB_RESULT_MS = 10_000;
/** Tin kết thúc giống hệt đến lại trong chừng này thì không toast lần hai (gửi lại khi vào phòng / nối lại). */
const WB_DUP_MS = 60_000;

function setWbText(id: string, t: string) {
  const e = $(id);
  if (e.textContent !== t) e.textContent = t;
}

/** Xin sự kiện trùm thế giới (bỏ qua nếu vừa xin chưa lâu và đã có tin; `force` = bấm "Tải lại" / tin đã quá hạn). */
function requestWorldBoss(force = false) {
  if (!wbGate.tryAsk(performance.now(), wbLast !== null, force)) return;
  d().callbacks()?.onWorldBossGet?.();
  if (wbTabTimer !== null) clearTimeout(wbTabTimer);
  wbTabTimer = null;
  if (!wbLast) {
    wbTabTimer = setTimeout(() => {
      wbTabTimer = null;
      renderWbTab();
    }, wbGate.waitMsValue + 50);
  }
}

/** Banner đầu màn hình: đếm ngược / máu / phần đóng góp của mình / danh sách đóng góp, hoặc kết quả vừa kết thúc. Trả `true` nếu cần đồng hồ chạy. */
function renderWbBanner(): boolean {
  const banner = $("wb-banner");
  const hide = () => {
    if (!banner.hidden) banner.hidden = true;
    return false;
  };
  if (!socialFlagOn()) return hide();
  if (wbResult) {
    banner.hidden = false;
    banner.dataset.tone = wbResult.tone;
    for (const id of ["wb-title", "wb-hp", "wb-mine"]) setWbText(id, "");
    $("wb-timer").parentElement!.hidden = true;
    $("wb-title").parentElement!.hidden = true;
    $("wb-mine").hidden = true;
    $("wb-toggle").hidden = true;
    $("wb-top").hidden = true;
    const r = $("wb-result");
    r.hidden = false;
    setWbText("wb-result", wbResult.text);
    return false;
  }
  if (!wbLast) return hide();
  const v = worldBossView(wbLast.msg, performance.now() - wbLast.at);
  if (!bannerShown(v)) return hide();
  banner.hidden = false;
  banner.dataset.tone = "info";
  $("wb-result").hidden = true;
  $("wb-title").parentElement!.hidden = false;
  $("wb-timer").parentElement!.hidden = v.leftMs === null;
  setWbText("wb-title", v.title);
  setWbText("wb-hp", v.hp);
  setWbText("wb-timer-label", v.timerLabel);
  setWbText("wb-timer", v.timer);
  setWbText("wb-mine", v.mineText);
  $("wb-mine").hidden = v.mineText === "";
  $("wb-mine").classList.toggle("low", v.mineEligible === false);
  const hasTop = v.top.length > 0;
  const toggle = $("wb-toggle");
  toggle.hidden = !hasTop;
  toggle.setAttribute("aria-expanded", wbExpanded ? "true" : "false");
  setWbText("wb-toggle", wbExpanded ? "Ẩn đóng góp" : "Xem đóng góp");
  const list = $("wb-top");
  list.hidden = !(hasTop && wbExpanded);
  const key = v.top.map((r) => `${r.rank}|${r.name}|${r.title}|${r.pct}`).join("\n");
  if (key !== wbTopKey) {
    wbTopKey = key;
    list.textContent = "";
    for (const r of v.top) {
      const li = document.createElement("li");
      const n = document.createElement("span");
      n.className = "n";
      n.textContent = r.name;
      li.append(n);
      if (r.title) {
        const t = document.createElement("span");
        t.className = "t";
        t.textContent = r.title;
        li.append(t);
      }
      const pct = document.createElement("span");
      pct.className = "pct";
      pct.textContent = r.pct;
      li.append(pct);
      list.append(li);
    }
  }
  return v.leftMs !== null;
}

/** Tab "Sự kiện": trạng thái hiện tại (đếm ngược / đang diễn ra / kết quả / chưa có) + bảng lịch hằng ngày (dữ liệu tĩnh của shared, giờ máy chủ). Trả `true` nếu cần đồng hồ chạy. */
function renderWbTab(): boolean {
  if (!open() || tab() !== "event") return false;
  if (!wbScheduleBuilt) {
    wbScheduleBuilt = true;
    const rows = scheduleRows(WORLD_BOSS_SCHEDULE);
    $("wbt-empty").hidden = rows.length > 0;
    $("wbt-wrap").hidden = rows.length === 0;
    const body = $("wbt-body");
    body.textContent = "";
    for (const r of rows) {
      const tr = document.createElement("tr");
      const cells: [string, string][] = [
        [r.time, "c-time"],
        [r.boss, "c-name"],
        [r.map, ""],
        [r.duration, "c-num nw"],
      ];
      for (const [t, cls] of cells) {
        const td = document.createElement("td");
        td.textContent = t;
        if (cls) td.className = cls;
        tr.append(td);
      }
      body.append(tr);
    }
    setWbText("wbt-tz", rows.length > 0 ? SCHEDULE_TZ_NOTE : "");
  }
  const retry = $("wbt-retry");
  if (!wbLast) {
    const stale = wbGate.stale(performance.now(), false);
    setWbText(
      "wbt-status",
      stale ? "Chưa nhận được thông tin sự kiện. Thử tải lại nhé." : "Đang tải sự kiện…",
    );
    setWbText("wbt-detail", "");
    retry.hidden = !stale;
    return false;
  }
  retry.hidden = true;
  const v = worldBossView(wbLast.msg, performance.now() - wbLast.at);
  if (v.active && v.overdueMs > WB_OVERDUE_MS) {
    setWbText("wbt-status", "Đang cập nhật sự kiện…");
    setWbText("wbt-detail", "");
    return false;
  }
  let status: string;
  let detail = "";
  if (v.phase === "none" || v.phase === "ended") status = v.resultText;
  else if (v.phase === "soon")
    status = `${v.title}: ${v.timerLabel.toLowerCase()} ${v.timer}`.trim();
  else {
    status = `${v.title}: đang diễn ra${v.timer ? `, còn ${v.timer}` : ""}.`;
    detail = [v.hp, v.mineText].filter(Boolean).join(" · ");
  }
  setWbText("wbt-status", status);
  setWbText("wbt-detail", detail);
  return v.active && v.leftMs !== null;
}

/** Bật / tắt đồng hồ 1 giây theo nhu cầu (banner hoặc tab Sự kiện đang hiện đồng hồ); không có gì đếm thì KHÔNG chạy gì nền. */
function syncWbTick() {
  // vẽ CẢ HAI trước rồi mới gộp (`a || b` sẽ bỏ qua vế sau khi vế đầu đúng: tab Sự kiện không được vẽ lại khi banner đang đếm)
  const banner = renderWbBanner();
  const tab = renderWbTab();
  const need = banner || tab;
  if (need && wbTickTimer === null) {
    wbTickTimer = setInterval(() => {
      const b = renderWbBanner();
      const t = renderWbTab();
      if (!b && !t) syncWbTick();
    }, 1000);
  } else if (!need && wbTickTimer !== null) {
    clearInterval(wbTickTimer);
    wbTickTimer = null;
  }
}

// ---- Thành tựu + danh hiệu (M9.8, #1027): tab Thành tựu, vẽ từ `achievement-view.ts` ----
/** Sổ thành tựu MỚI NHẤT (đã làm sạch) của chính mình; `null` = chưa nhận. Danh hiệu đang đeo lấy từ đây, KHÔNG đoán trước khi bấm. */
let achLast: AchievementsMsg | null = null;
/** Thành tựu mới đạt mà chưa xem (đánh dấu "Mới" + chấm trên nút HUD); xoá khi rời tab Thành tựu / đóng bảng. */
const achNew = new Set<string>();
const achGate = new AskGate();
let achTimer: ReturnType<typeof setTimeout> | null = null;
/** Đang chờ máy chủ trả lời việc đổi danh hiệu (`undefined` = không chờ; `null` = đang gỡ). Hết `ACH_TITLE_WAIT_MS` mà chưa thấy thì thôi chờ. */
let achPending: string | null | undefined;
let achPendingTimer: ReturnType<typeof setTimeout> | null = null;
/** Nhóm mở / đóng do NGƯỜI CHƠI chọn (vẽ lại không làm mất lựa chọn). */
const achOpen = new Map<string, boolean>();
/** Mục gập "Còn N danh hiệu chưa mở" của tab Thành tựu đang mở? (mặc định gập; giữ qua các lần vẽ lại) */
let achLockedOpen = false;
const ACH_TITLE_WAIT_MS = 5_000;
/** Đã hiện danh sách thành tựu cho người chơi thấy kể từ lúc vào tab (điều kiện để xoá dấu "Mới" khi rời). */
let achViewed = false;

function achEl(id: string): HTMLElement {
  return $(id);
}

/** Chấm "có thành tựu mới" trên nút HUD Xã hội (hình tròn, không chỉ màu) + nhãn đọc màn hình. */
function syncAchDot() {
  const btn = $("btn-social");
  const on = achNew.size > 0 && !(open() && tab() === "ach");
  btn.classList.toggle("has-new", on);
  const base = "Xã hội: xếp hạng, thành tựu, sự kiện (Phím Shift+G)";
  btn.setAttribute("aria-label", on ? `${base}. Có thành tựu mới` : base);
}

/** Rời tab Thành tựu (đổi tab / đóng bảng): nếu người chơi ĐÃ thấy danh sách thì xoá dấu "Mới" + chấm trên nút HUD; chưa từng thấy (mới đạt lúc đang ở tab khác) thì giữ. */
function leaveAch() {
  if (!achViewed) return;
  achViewed = false;
  if (achNew.size === 0) return;
  achNew.clear();
  syncAchDot();
}

function requestAch(force = false) {
  const now = performance.now();
  if (!achGate.tryAsk(now, achLast !== null, force)) return;
  d().callbacks()?.onAchievementsGet?.();
  if (achTimer !== null) clearTimeout(achTimer);
  achTimer = null;
  if (!achLast) {
    achTimer = setTimeout(() => {
      achTimer = null;
      renderAch();
    }, achGate.waitMsValue + 50);
  }
}

/** Vẽ tab Thành tựu: tóm tắt, danh hiệu (radiogroup), thành tựu theo nhóm (details). Đổ chữ bằng `textContent`; vẽ lại giữ nhóm người chơi đã mở / đóng. */
function renderAch() {
  if (!open() || tab() !== "ach") return;
  const status = achEl("ach-status");
  const retry = achEl("ach-retry");
  const body = achEl("ach-body");
  if (!achLast) {
    const stale = achGate.stale(performance.now(), false);
    status.hidden = false;
    status.textContent = stale
      ? "Chưa nhận được sổ thành tựu. Thử tải lại nhé."
      : "Đang tải sổ thành tựu…";
    retry.hidden = !stale;
    body.hidden = true;
    achEl("ach-summary").textContent = "";
    return;
  }
  status.hidden = true;
  retry.hidden = true;
  body.hidden = false;
  const v = achievementsView(achLast, achNew);
  achViewed = true;
  achEl("ach-summary").textContent = v.summary;
  achEl("ach-worn").textContent = achPending !== undefined ? "Đang đổi danh hiệu…" : v.wornText;
  // danh hiệu: một nút "Không đeo" + mỗi danh hiệu một nút (khoá thì aria-disabled + nói cách mở bằng CHỮ)
  const titles = achEl("ach-titles");
  titles.textContent = "";
  const mkTitle = (
    id: string | null,
    text: string,
    checked: boolean,
    locked: boolean,
    hint: string,
  ) => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "ach-title" + (checked ? " on" : "") + (locked ? " locked" : "");
    b.setAttribute("role", "radio");
    b.setAttribute("aria-checked", checked ? "true" : "false");
    if (locked) b.setAttribute("aria-disabled", "true");
    const t = document.createElement("span");
    t.className = "ach-title-text";
    t.textContent = text;
    b.append(t);
    if (hint) {
      const h = document.createElement("span");
      h.className = "ach-title-hint";
      h.textContent = hint;
      b.append(h);
    }
    b.addEventListener("click", () => {
      if (locked || checked || achPending !== undefined) return;
      achPending = id;
      if (achPendingTimer !== null) clearTimeout(achPendingTimer);
      achPendingTimer = setTimeout(() => {
        achPendingTimer = null;
        achPending = undefined;
        renderAch();
      }, ACH_TITLE_WAIT_MS);
      d().callbacks()?.onTitleSet?.(id);
      renderAch();
    });
    titles.append(b);
  };
  mkTitle(null, "Không đeo", v.worn === null, false, "");
  const split = splitTitles(v.titles);
  for (const t of split.open) mkTitle(t.id, t.text, t.worn, false, "");
  // danh hiệu CHƯA mở: một mục gập "Còn N danh hiệu chưa mở" (giữ trạng thái mở / đóng người chơi đã chọn), mỗi cái chỉ là chữ: tên + cách mở
  const lockedBox = achEl("ach-locked") as HTMLDetailsElement;
  lockedBox.hidden = split.locked.length === 0;
  achEl("ach-locked-sum").textContent = split.lockedLabel;
  lockedBox.open = achLockedOpen;
  if (!lockedBox.dataset.wired) {
    lockedBox.dataset.wired = "1";
    lockedBox.addEventListener("toggle", () => (achLockedOpen = lockedBox.open));
  }
  const lockedList = achEl("ach-locked-list");
  lockedList.textContent = "";
  for (const t of split.locked) {
    const li = document.createElement("li");
    li.className = "ach-item";
    const name = document.createElement("b");
    name.className = "ach-name";
    name.textContent = t.text;
    const how = document.createElement("p");
    how.className = "ach-desc";
    how.textContent = t.hint;
    li.append(name, how);
    lockedList.append(li);
  }
  // thành tựu theo nhóm
  const groups = achEl("ach-groups");
  groups.textContent = "";
  const few = v.total <= 12;
  v.groups.forEach((g, gi) => {
    const det = document.createElement("details");
    det.className = "ach-group";
    const hasNew = g.items.some((i) => i.isNew);
    det.open = achOpen.get(g.id) ?? (few || gi === 0 || hasNew);
    det.addEventListener("toggle", () => achOpen.set(g.id, det.open));
    const sum = document.createElement("summary");
    sum.textContent = `${g.label} (${g.done} / ${g.total})`;
    det.append(sum);
    const ul = document.createElement("ul");
    ul.className = "ach-list";
    for (const it of g.items) {
      const li = document.createElement("li");
      li.className = "ach-item" + (it.done ? " done" : "") + (it.isNew ? " new" : "");
      const head = document.createElement("div");
      head.className = "ach-head";
      const name = document.createElement("b");
      name.className = "ach-name";
      name.textContent = it.name;
      head.append(name);
      if (it.isNew) {
        const n = document.createElement("span");
        n.className = "ach-badge";
        n.textContent = "Mới";
        head.append(n);
      }
      const st = document.createElement("span");
      st.className = "ach-state";
      st.textContent = it.done ? (it.at ? `Hoàn thành · ${it.at}` : "Hoàn thành") : it.progress;
      head.append(st);
      li.append(head);
      const d = document.createElement("p");
      d.className = "ach-desc";
      d.textContent = it.desc;
      li.append(d);
      if (!it.done) {
        const bar = document.createElement("div");
        bar.className = "ach-bar";
        bar.setAttribute("role", "progressbar");
        bar.setAttribute("aria-label", `Tiến độ: ${it.name}`);
        bar.setAttribute("aria-valuemin", "0");
        bar.setAttribute("aria-valuemax", "100");
        bar.setAttribute("aria-valuenow", String(it.pct));
        bar.setAttribute("aria-valuetext", it.progress);
        const fill = document.createElement("i");
        fill.style.width = `${it.pct}%`;
        bar.append(fill);
        li.append(bar);
      }
      if (it.reward) {
        const r = document.createElement("p");
        r.className = "ach-reward";
        r.textContent = it.reward;
        li.append(r);
      }
      ul.append(li);
    }
    det.append(ul);
    groups.append(det);
  });
}

// ---- Vào / ra của `ui.ts` (cờ ý định đã đặt xong trước khi gọi) ----

/** Bảng vừa mở: vẽ tab đang chọn, xin dữ liệu của tab đó, dựng chấm "mới" và đồng hồ banner. */
export function onOpen(): void {
  renderSocialTabs();
  renderSocialRank();
  if (tab() === "rank") requestSocialBoard(board());
  if (tab() === "event") requestWorldBoss();
  if (tab() === "ach") {
    requestAch();
    renderAch();
  }
  syncAchDot();
  syncWbTick();
}

/** Bảng vừa đóng: huỷ hẹn giờ chờ tin, xoá dấu "Mới" nếu người chơi đã thấy danh sách, tắt đồng hồ nếu banner không còn cần. */
export function onClose(): void {
  clearSocialBoardTimer();
  if (wbTabTimer !== null) clearTimeout(wbTabTimer);
  wbTabTimer = null;
  if (achTimer !== null) clearTimeout(achTimer);
  achTimer = null;
  if (tab() === "ach") leaveAch();
  syncWbTick();
}

/** Đổi tab (`ui.ts` đã đặt tab mới): rời tab Thành tựu thì xoá dấu "Mới", vào tab nào thì xin dữ liệu tab đó. */
export function onTabChange(prevTab: SocialTabId): void {
  if (prevTab === "ach" && tab() !== "ach") leaveAch();
  renderSocialTabs();
  if (tab() === "rank" && open()) {
    renderSocialRank();
    requestSocialBoard(board());
  }
  if (tab() === "event" && open()) requestWorldBoss();
  if (open()) {
    if (tab() === "ach") {
      requestAch();
      renderAch();
    }
    syncAchDot();
  }
  syncWbTick();
}

/** Đổi bảng xếp hạng (`ui.ts` đã đặt bảng mới và đã kiểm id). */
export function onBoardChange(): void {
  renderSocialRank();
  if (open() && tab() === "rank") requestSocialBoard(board());
}

/** Có tông môn / mất tông môn: câu "Hạng của bạn" của bảng Tông môn đổi theo. */
export function rerenderRank(): void {
  if (open() && tab() === "rank") renderSocialRank();
}

/** Nút "Tải lại" của tab Xếp hạng. */
export function retryBoard(): void {
  requestSocialBoard(board(), true);
}

/** Nút "Tải lại" của tab Thành tựu. */
export function retryAch(): void {
  requestAch(true);
  renderAch();
}

/** Nút "Tải lại" của tab Sự kiện. */
export function retryWorldBoss(): void {
  requestWorldBoss(true);
  renderWbTab();
}

/** Nút "Xem đóng góp" / "Ẩn đóng góp" của banner. */
export function toggleWbExpanded(): void {
  wbExpanded = !wbExpanded;
  renderWbBanner();
}

// ---- Tin từ máy chủ ----

/** Nhận tin `boards` từ máy chủ (M9.6): làm sạch, cất bản mới nhất, vẽ lại nếu đang xem tab Xếp hạng. Tin sai kiểu bị bỏ, không sập. */
export function setBoards(raw: unknown): void {
  const msg = sanitizeBoardsMsg(raw);
  if (msg === null) return;
  socialBoards.set(msg.board, { msg, at: performance.now() });
  if (msg.board === board()) clearSocialBoardTimer();
  if (open() && tab() === "rank") renderSocialRank();
}

/**
 * Nhận tin `worldBoss` từ máy chủ (M9.7): làm sạch, cất bản mới nhất, vẽ banner + tab Sự kiện. Cờ tắt (`?social=0`) thì BỎ tin (người chơi chưa thấy gì).
 * `ended` hiện kết quả thay banner `WB_RESULT_MS` + một toast (không lặp nếu vừa nhận đúng sự kiện đó); tin sai kiểu bị bỏ, không sập.
 */
export function setWorldBoss(raw: unknown): void {
  if (!socialFlagOn()) return;
  const msg = sanitizeWorldBossMsg(raw);
  if (msg === null) return;
  const prev = wbLast;
  wbLast = { msg, at: performance.now() };
  if (wbTabTimer !== null) clearTimeout(wbTabTimer);
  wbTabTimer = null;
  if (wbResultTimer !== null) clearTimeout(wbResultTimer);
  wbResultTimer = null;
  wbResult = null;
  if (msg.phase === "ended") {
    const v = worldBossView(msg);
    wbResult = { text: v.resultText, tone: v.tone };
    wbResultTimer = setTimeout(() => {
      wbResultTimer = null;
      wbResult = null;
      syncWbTick();
    }, WB_RESULT_MS);
    // `id` là KHUNG GIỜ của lịch (lặp mỗi ngày), không phải mã lần xảy ra: chỉ coi là tin LẶP khi cùng khung giờ + cùng kết quả + đến trong `WB_DUP_MS`
    const dup =
      prev !== null &&
      prev.msg.phase === "ended" &&
      prev.msg.id === msg.id &&
      prev.msg.outcome === msg.outcome &&
      wbLast.at - prev.at < WB_DUP_MS;
    if (!dup) d().toast({ text: v.resultText, tone: v.tone });
  }
  syncWbTick();
}

/**
 * Nhận tin `achievements` (M9.8): làm sạch, cất bản mới nhất, vẽ lại nếu đang xem tab Thành tựu. Đây cũng là câu trả lời của máy chủ cho `titleSet` (thành công
 * hay bị từ chối): hết trạng thái "đang đổi". Cờ tắt (`?social=0`) thì BỎ tin; tin sai kiểu bị bỏ, không sập.
 */
export function setAchievements(raw: unknown): void {
  if (!socialFlagOn()) return;
  const msg = sanitizeAchievementsMsg(raw);
  if (msg === null) return;
  achLast = msg;
  achPending = undefined;
  if (achPendingTimer !== null) clearTimeout(achPendingTimer);
  achPendingTimer = null;
  if (achTimer !== null) clearTimeout(achTimer);
  achTimer = null;
  renderAch();
}

/**
 * Nhận tin `achievementNew` (M9.8): đánh dấu "Mới" + chấm trên nút HUD; máy chủ đã gửi toast "Đạt thành tựu: ..." riêng nên chỉ thêm toast khi thành tựu mở danh hiệu
 * (mời mở bảng Xã hội để đeo). Cờ tắt / tin sai kiểu thì bỏ.
 */
export function onAchievementNew(raw: unknown): void {
  if (!socialFlagOn()) return;
  const msg = sanitizeAchievementNewMsg(raw);
  if (msg === null) return;
  achNew.add(msg.id);
  syncAchDot();
  renderAch();
  const t = titleUnlockToast(msg.id);
  if (t) d().toast({ text: t, tone: "good" });
}
