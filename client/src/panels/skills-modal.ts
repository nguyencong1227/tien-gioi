/**
 * Bảng Công pháp (M7.6, #507): danh sách chiêu + bộ lọc, NẠP LƯỜI (#3030; xem `panels-loader.ts`).
 *
 * Trước đây nằm trong `ui.ts`, chuyển nguyên văn. `ui.ts` còn cờ ý định mở (`skillsModalOpen`), mô hình (`skillsModel`), nút HUD / Đóng và vỏ mỏng `toggleSkillsModal`.
 * Module này chỉ import module LÁ (không import `ui.ts`); thứ cần từ `ui.ts` nhận qua `SkillsPanelDeps` lúc `init`.
 */
import { withFocusKept } from "../panel-nav";
import { elementColor } from "../skill-bar";
import {
  DEFAULT_SKILL_FILTER,
  cleanSkillFilter,
  elementCounts,
  filterSkills,
  skillFilterActive,
  skillFilterSummary,
  sortSkills,
  type SkillFilter,
  type SkillSort,
} from "../skill-filter";
import { skillIconSvg } from "../skill-icon";
import type { MasteryView } from "../skill-mastery";
import {
  nextOpenSkill,
  resolveOpenSkill,
  type SkillRow,
  type SkillsPanelModel,
} from "../skills-panel";
import type { SkillSlot } from "@tien-gioi/shared";
import { $ } from "../ui-util";

export interface SkillsPanelDeps {
  /** Mô hình hiện tại do cảnh dựng (`setSkillsModel`). */
  model: () => SkillsPanelModel | null;
  callbacks: () => { onSkillSlot?: (slot: SkillSlot, skillId: string) => void } | null | undefined;
  toast: (m: { text: string; tone: "info" }) => void;
  /** Sổ chiêu trống: đóng bảng Công pháp, mở Túi đồ. */
  openBag: () => void;
}

let deps: SkillsPanelDeps | null = null;

/** Gắn một lần (idempotent): nối ô tìm / lựa chọn lọc. */
export function init(d: SkillsPanelDeps) {
  if (deps) return;
  deps = d;
  bindSkillFilter();
}

export function render() {
  withFocusKept($("skills-modal"), renderSkillsModalImpl);
}

/** Đóng bảng: lần mở sau luôn là danh sách gọn, không lọc. */
export function reset() {
  skillsOpenId = null;
  resetSkillFilter();
  syncSkillFilterControls();
}

/** Chiêu đang mở chi tiết (mỗi lúc một hàng, `null` = gập hết). Đóng bảng thì gập lại để lần mở sau luôn là danh sách gọn. */
let skillsOpenId: string | null = null;

/** Mở chi tiết hàng `id` (gập hàng khác), `null` = gập hết. Chỉ đổi thuộc tính của các hàng đã vẽ: không dựng lại nên focus bàn phím giữ nguyên. */
function setSkillsOpen(list: HTMLElement, id: string | null, scroll: boolean) {
  skillsOpenId = id;
  for (const r of list.querySelectorAll<HTMLElement>(".sk-row")) {
    const on = r.dataset.skill === id;
    r.classList.toggle("open", on);
    r.querySelector(".sk-line")?.setAttribute("aria-expanded", String(on));
    const d = r.querySelector<HTMLElement>(".sk-detail");
    if (d) d.hidden = !on;
    if (on && scroll) {
      // đưa hàng vừa mở lên đầu vùng cuộn khi chi tiết bị cắt (hàng dài hơn phần còn thấy bên dưới)
      const lr = list.getBoundingClientRect();
      const rr = r.getBoundingClientRect();
      if (rr.bottom > lr.bottom || rr.top < lr.top) list.scrollTop += rr.top - lr.top;
      // Màn rất thấp (568x320: danh sách chỉ ~105 px): đầu hàng đã gần đầy khung nên nút gắn ô vẫn nằm dưới mép. Nút quan trọng hơn dòng mô tả: cuộn thêm tới khi nút
      // cuối chạm mép dưới, nhưng không quá nút đầu (khung thấp hơn một nút thì giữ nút đầu ở mép trên). Màn đủ cao (nút đã trong khung) thì không cuộn thêm.
      let btnTop = Infinity;
      let btnBottom = -Infinity;
      for (const b of r.querySelectorAll<HTMLElement>(".sk-slot-btn")) {
        const br = b.getBoundingClientRect();
        btnTop = Math.min(btnTop, br.top);
        btnBottom = Math.max(btnBottom, br.bottom);
      }
      const cut = btnBottom - list.getBoundingClientRect().bottom;
      if (cut > 0) list.scrollTop += Math.min(cut, btnTop - list.getBoundingClientRect().top);
    }
  }
}

/**
 * Một chiêu = MỘT hàng gọn (biểu tượng + tên + hệ + ô đang giữ, cao >= 44 px); bấm / Enter mở chi tiết ngay dưới hàng: hàng nút gắn ô / gỡ TRƯỚC (điện thoại ngang
 * chỉ còn ~180 px cho danh sách: nút phải thấy ngay, không phải cuộn qua số liệu), rồi số thật, hiệu ứng, mô tả, kinh quyển. Mũi tên + Enter đi theo hình học (`panel-nav.ts`), Delete trên bất kỳ nút nào của chiêu gỡ chiêu khỏi ô đang giữ.
 */
/**
 * Đoạn luyện chiêu của một hàng: dòng chữ + (khi còn luyện được) thanh tiến độ `role=progressbar`. Chữ trên màn hình ẩn với trình đọc màn hình (nhãn của thanh đã đọc
 * đủ điểm / điểm cần), tránh đọc hai lần; dòng chữ không có thanh (tầng cuối / tối đa) thì để nguyên cho trình đọc.
 */
function masteryEl(m: MasteryView): HTMLElement {
  const box = document.createElement("div");
  box.className = "sk-mastery";
  const text = document.createElement("small");
  text.className = "sk-mastery-text";
  text.textContent = m.text;
  box.append(text);
  if (m.kind === "bar") {
    text.setAttribute("aria-hidden", "true");
    const bar = document.createElement("div");
    bar.className = "sk-mastery-bar";
    bar.setAttribute("role", "progressbar");
    bar.setAttribute("aria-valuemin", "0");
    bar.setAttribute("aria-valuemax", String(m.need));
    bar.setAttribute("aria-valuenow", String(m.points));
    bar.setAttribute("aria-label", m.aria);
    const fill = document.createElement("div");
    fill.className = "sk-mastery-fill";
    fill.style.width = `${m.percent}%`;
    bar.append(fill);
    box.append(bar);
  }
  return box;
}

function skillRowEl(row: SkillRow): HTMLElement {
  const el = document.createElement("div");
  el.className = `sk-row${row.slotNow !== null ? " equipped" : ""}`;
  el.dataset.skill = row.id;

  const detailId = `sk-detail-${row.id}`;
  const line = document.createElement("button");
  line.type = "button";
  line.className = "sk-line";
  line.dataset.nav = `skillrow:${row.id}`;
  line.setAttribute("aria-expanded", "false");
  line.setAttribute("aria-controls", detailId);
  line.setAttribute("aria-label", row.aria);
  const ico = document.createElement("span");
  ico.className = "sk-row-ico skico";
  ico.setAttribute("aria-hidden", "true");
  // vẽ từ DỮ LIỆU CỦA HÀNG (phong cách / phẩm đã suy bằng hàm của shared, hệ), không tra lại bảng chiêu: chiêu giả của chế độ mock và chiêu mới chưa vào bảng vẫn có hình
  ico.innerHTML = skillIconSvg({
    id: row.id,
    shape: undefined,
    style: row.style,
    grade: row.grade,
    element: row.elementId,
  });
  ico.style.setProperty("--si-c", elementColor(row.elementId));
  const main = document.createElement("span");
  main.className = "sk-line-main";
  const name = document.createElement("b");
  name.className = "sk-row-name";
  name.textContent = row.name;
  const gr = document.createElement("span");
  gr.className = `sk-grade g${row.grade}`;
  gr.textContent = row.gradeName;
  name.append(gr);
  const sub = document.createElement("small");
  sub.className = "sk-row-tag";
  sub.textContent = row.sub;
  if (row.need) {
    const need = document.createElement("span");
    need.className = "sk-row-need";
    need.textContent = ` · ${row.need}`;
    sub.append(need);
  }
  main.append(name, sub);
  const badge = document.createElement("span");
  badge.className = `sk-row-badge${row.slotNow === null ? " none" : ""}`;
  badge.textContent = row.slotLabel;
  const chev = document.createElement("span");
  chev.className = "sk-line-chev";
  chev.setAttribute("aria-hidden", "true");
  chev.textContent = "▾";
  line.append(ico, main, badge, chev);
  line.addEventListener("click", () => {
    const list = el.parentElement;
    if (list) setSkillsOpen(list, nextOpenSkill(skillsOpenId, row.id), true);
  });
  el.append(line);

  const detail = document.createElement("div");
  detail.className = "sk-detail";
  detail.id = detailId;
  detail.hidden = true;

  const kind = document.createElement("small");
  kind.className = "sk-row-tag sk-row-kind";
  kind.textContent = [row.element && `Hệ ${row.element}`, row.shape].filter(Boolean).join(" · ");
  const pips = document.createElement("span");
  pips.className = "sk-row-pips";
  pips.textContent = ` ${row.pips}`;
  pips.setAttribute("aria-label", `Tầng ${row.level} trên ${row.maxLevel}`);
  kind.append(pips);
  detail.append(kind);
  if (row.mastery !== null) detail.append(masteryEl(row.mastery));

  const actions = document.createElement("div");
  actions.className = "sk-row-actions";
  actions.setAttribute("role", "group");
  actions.setAttribute("aria-label", `Gắn ${row.name} vào ô chiêu thức`);
  for (const s of row.slots) {
    const b = document.createElement("button");
    b.type = "button";
    b.className = `sk-slot-btn${s.here ? " here" : ""}${s.open ? "" : " locked"}`;
    b.textContent = s.label;
    b.title = s.aria;
    b.setAttribute("aria-label", s.aria);
    b.setAttribute("aria-pressed", String(s.here));
    if (!s.open) b.setAttribute("aria-disabled", "true"); // vẫn focus được để nghe lý do; bấm chỉ báo, không gửi
    b.dataset.nav = `skillslot:${row.id}:${s.slot}`;
    b.addEventListener("click", () => {
      if (s.blocked) {
        deps!.toast({ text: s.blocked, tone: "info" });
        return;
      }
      if (s.here) return;
      deps!.callbacks()?.onSkillSlot?.(s.slot, row.id);
    });
    actions.append(b);
  }
  if (row.unequip !== null) {
    const slot = row.slotNow!;
    const u = document.createElement("button");
    u.type = "button";
    u.className = "sk-slot-btn unequip";
    u.textContent = "Gỡ";
    u.title = row.unequip;
    u.setAttribute("aria-label", `${row.unequip} (Phím Delete)`);
    u.dataset.nav = `skillunequip:${row.id}`;
    u.addEventListener("click", () => deps!.callbacks()?.onSkillSlot?.(slot, ""));
    actions.append(u);
  }
  detail.append(actions);
  const lines = document.createElement("ul");
  lines.className = "sk-row-stats";
  for (const t of [...row.stats, ...row.effects]) {
    const li = document.createElement("li");
    li.textContent = t;
    lines.append(li);
  }
  detail.append(lines);

  const desc = document.createElement("p");
  desc.className = "sk-row-desc";
  desc.textContent = row.desc;
  const book = document.createElement("small");
  book.className = "sk-row-book";
  book.textContent = `Kinh quyển: ${row.book}`;
  detail.append(desc, book);

  el.append(detail);
  // Delete / Backspace trên hàng hoặc bất kỳ nút nào trong chi tiết: gỡ chiêu khỏi ô đang giữ (bàn phím, không cần mở chi tiết tìm nút Gỡ)
  el.addEventListener("keydown", (e) => {
    if ((e.key !== "Delete" && e.key !== "Backspace") || e.repeat || row.slotNow === null) return;
    e.preventDefault();
    deps!.callbacks()?.onSkillSlot?.(row.slotNow, "");
  });
  return el;
}

/** Chỉ hiện thanh lọc / tìm khi sổ chiêu đủ dài để cần (người mới 3-7 chiêu không bị rối thêm). */
const SKILL_FILTER_MIN = 8;
/** Bộ lọc + cách xếp của sổ chiêu: sống trong lúc bảng mở, đóng bảng thì về mặc định (lần mở sau luôn thấy ĐỦ chiêu). */
let skillFilter: SkillFilter = { ...DEFAULT_SKILL_FILTER };
let skillSort: SkillSort = "slot";
/** Chữ ký các lựa chọn hệ đã dựng ("hoa:5|kim:3"): chỉ dựng lại `<select>` khi đổi (dựng lại lúc người chơi đang chọn làm đóng danh sách thả). */
let skillElSig = "";

function resetSkillFilter() {
  skillFilter = { ...DEFAULT_SKILL_FILTER };
  skillSort = "slot";
  skillElSig = "";
}

/** Đưa bộ lọc đang giữ lên các điều khiển (sau khi dựng lại lựa chọn hệ, hoặc bấm "Bỏ lọc"). */
function syncSkillFilterControls() {
  const q = $("skills-q") as HTMLInputElement | null;
  if (q && q.value !== skillFilter.q) q.value = skillFilter.q;
  const set = (id: string, v: string) => {
    const el = $(id) as HTMLSelectElement | null;
    if (el && el.value !== v) el.value = v;
  };
  set("skills-el", skillFilter.element);
  set("skills-gr", skillFilter.grade === null ? "all" : String(skillFilter.grade));
  set("skills-sl", skillFilter.slot);
  set("skills-sort", skillSort);
  const u = $("skills-usable") as HTMLInputElement | null;
  if (u) u.checked = skillFilter.usable;
}

/** Dựng lại lựa chọn hệ theo các hệ CÓ chiêu (kèm số chiêu). Hệ đang chọn mà không còn chiêu thì về "Mọi hệ". */
function buildSkillElementOptions(rows: readonly SkillRow[]) {
  const sel = $("skills-el") as HTMLSelectElement | null;
  if (!sel) return;
  const counts = elementCounts(rows);
  const names = new Map<string, string>();
  for (const r of rows) names.set(r.elementId, r.element || "Vô hệ");
  const sig = [...counts].map(([id, n]) => `${id}:${n}`).join("|");
  if (sig === skillElSig) return;
  skillElSig = sig;
  if (skillFilter.element !== "all" && !counts.has(skillFilter.element))
    skillFilter.element = "all";
  sel.replaceChildren();
  const add = (value: string, label: string) => {
    const o = document.createElement("option");
    o.value = value;
    o.textContent = label;
    sel.append(o);
  };
  add("all", "Mọi hệ");
  for (const [id, n] of counts) add(id, `${names.get(id) ?? id} (${n})`);
  syncSkillFilterControls();
}

/** Vẽ DANH SÁCH hàng (không đụng thanh lọc, để ô tìm giữ nguyên con trỏ khi gõ). */
function renderSkillsList() {
  const list = $("skills-list");
  if (!list || !deps?.model()) return;
  const skillsModel = deps.model()!;
  const all = skillsModel.rows;
  const bar = all.length >= SKILL_FILTER_MIN;
  const shown = bar ? sortSkills(filterSkills(all, skillFilter), skillSort) : all;
  const active = bar && skillFilterActive(skillFilter);
  // số chiêu ở dòng phụ của tiêu đề (aria-live): "Hiện 5 / 60 chiêu" khi đang lọc, không thì "60 chiêu đã học"
  const countEl = $("skills-count");
  if (countEl) {
    countEl.textContent = active
      ? skillFilterSummary(shown.length, all.length, true)
      : skillsModel.count;
  }
  const clear = $("skills-filter-clear");
  if (clear) clear.hidden = !active;
  const nomatch = $("skills-nomatch");
  if (nomatch) nomatch.hidden = !(bar && all.length > 0 && shown.length === 0);
  list.replaceChildren();
  for (const row of shown) list.append(skillRowEl(row));
  setSkillsOpen(list, resolveOpenSkill(skillsOpenId, shown), false);
}

function renderSkillsModalImpl() {
  const list = $("skills-list");
  const emptyEl = $("skills-empty");
  const countEl = $("skills-count");
  if (!list || !deps?.model()) return;
  const skillsModel = deps.model()!;
  if (countEl) countEl.textContent = skillsModel.count;
  if (emptyEl) {
    emptyEl.hidden = skillsModel.empty === null;
    if (skillsModel.empty !== null) emptyEl.textContent = skillsModel.empty;
  }
  const filterEl = $("skills-filter");
  const showBar = skillsModel.empty === null && skillsModel.rows.length >= SKILL_FILTER_MIN;
  if (filterEl) filterEl.hidden = !showBar;
  $("skills-modal").classList.toggle("sk-has-filter", showBar);
  if (!showBar) {
    // sổ chiêu ngắn lại dưới ngưỡng (kiếp mới): bỏ lọc cũ để không ẩn mất chiêu mà không có nút nào gỡ
    resetSkillFilter();
    const nomatch = $("skills-nomatch");
    if (nomatch) nomatch.hidden = true;
  }
  list.replaceChildren();
  if (skillsModel.empty !== null) {
    const bag = document.createElement("button");
    bag.type = "button";
    bag.className = "sk-slot-btn";
    bag.textContent = "Mở Túi đồ";
    bag.dataset.nav = "skills:bag";
    bag.addEventListener("click", () => {
      deps!.openBag();
    });
    list.append(bag);
    return;
  }
  if (showBar) buildSkillElementOptions(skillsModel.rows);
  renderSkillsList();
}

/** Nối ô tìm / lựa chọn lọc (một lần lúc dựng giao diện). Mọi giá trị đi qua `cleanSkillFilter` trước khi dùng. */
function bindSkillFilter() {
  const apply = (patch: Partial<SkillFilter>) => {
    skillFilter = cleanSkillFilter({ ...skillFilter, ...patch });
    renderSkillsList();
  };
  $("skills-q")?.addEventListener("input", (e) =>
    apply({ q: (e.target as HTMLInputElement).value }),
  );
  $("skills-q")?.addEventListener("keydown", (e) => {
    // Esc trong ô tìm: có chữ thì xoá chữ (không đóng bảng); hết chữ rồi thì bỏ focus khỏi ô để Esc đóng bảng như thường
    // (bộ xử lý Esc chung KHÔNG đóng bảng khi đang gõ trong ô nhập, nên ô rỗng mà không rời ô thì Esc vô tác dụng)
    if (e.key !== "Escape") return;
    if (skillFilter.q !== "") {
      e.preventDefault();
      e.stopPropagation();
      (e.target as HTMLInputElement).value = "";
      apply({ q: "" });
    } else {
      (e.target as HTMLInputElement).blur();
    }
  });
  $("skills-el")?.addEventListener("change", (e) =>
    apply({ element: (e.target as HTMLSelectElement).value }),
  );
  $("skills-gr")?.addEventListener("change", (e) => {
    const v = (e.target as HTMLSelectElement).value;
    apply({ grade: v === "all" ? null : Number(v) });
  });
  $("skills-sl")?.addEventListener("change", (e) =>
    apply({ slot: (e.target as HTMLSelectElement).value as SkillFilter["slot"] }),
  );
  $("skills-sort")?.addEventListener("change", (e) => {
    const v = (e.target as HTMLSelectElement).value;
    skillSort = v === "grade" || v === "name" ? v : "slot";
    renderSkillsList();
  });
  $("skills-usable")?.addEventListener("change", (e) =>
    apply({ usable: (e.target as HTMLInputElement).checked }),
  );
  $("skills-filter-toggle")?.addEventListener("click", () => {
    const more = $("skills-filter-more");
    const btn = $("skills-filter-toggle");
    if (!more || !btn) return;
    more.hidden = !more.hidden;
    btn.setAttribute("aria-expanded", String(!more.hidden));
  });
  $("skills-filter-clear")?.addEventListener("click", () => {
    skillFilter = { ...DEFAULT_SKILL_FILTER };
    syncSkillFilterControls();
    renderSkillsList();
    ($("skills-q") as HTMLInputElement | null)?.focus();
  });
}
