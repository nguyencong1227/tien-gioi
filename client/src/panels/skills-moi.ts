/**
 * Bảng CÔNG PHÁP kiểu mới (QUYET_DINH_M3 mục 150.3 / 151.5, `docs/THIET_KE_MENU_TRUC_QUAN.md`), chỉ khi bật `?menu=moi`: hình trước, chữ sau.
 *
 * Bố cục (dọc một cột, ngang điện thoại hai cột: chiêu đang chọn bên trái, lưới + ô chiêu bên phải):
 *   1. Chiêu đang chọn: hình lớn (chỗ của khung xem trước, module của N #3875), tên / phẩm / hệ / tầng, BỐN Ô số chính (Sức, Tầm, Hồi, Linh lực), mô tả dài gập sau nút (bấm mới mở).
 *   2. Lưới chiêu đã học: mỗi chiêu một ô hình + tên + ô đang giữ; cả ô bấm được; chọn một chiêu.
 *   3. Hàng ô chiêu thức (Ô 2-5) Ở DƯỚI, sát ngón cái: chọn chiêu rồi CHẠM MỘT Ô là gắn (chạm ô đang giữ chính chiêu đó thì gỡ): đổi chiêu = mở bảng + chọn + chạm ô (<= 3 chạm, mục 151.6).
 * Client KHÔNG đoán trước kết quả gắn ô: gửi `skillSlot {slot, skillId}` (skillId "" = gỡ) rồi chờ `skills` của máy chủ (`skills-panel.ts`); luật đổi chiêu giữ nguyên ở máy chủ.
 *
 * Mã nằm ở chunk NẠP THEO NHU CẦU `menu-moi-cong-phap` (`menu-moi-cong-phap.ts`, trần riêng `static.lazyOnDemand`), KHÔNG ở `ui-panels`. Chỉ import module LÁ đã nằm trong gói khởi động
 * (`skill-icon`, `skill-bar`, `panel-nav`, `ui-util`) và KHÔNG import `skill-filter` / bất kỳ thứ gì `ui-panels` cũng dùng mà gói khởi động không có (Rollup sẽ tách phần chung thành
 * chunk vô danh tính vào tổng JS); tìm chiêu dùng hàm gấp chữ riêng ở đây. Phần THUẦN (chọn chiêu, bốn ô, ô chiêu, hành động khi chạm ô) tách riêng để test ở môi trường node.
 */
import "../skills-moi.css";
import type { SkillSlot } from "@tien-gioi/shared";
import { bieuTuongMenu, type BieuTuongMenu } from "../bieu-tuong-menu";
import { withFocusKept } from "../panel-nav";
import { unlearnedRows, sourceLine, type UnlearnedRow } from "../chua-hoc-model";
import { BAR_SLOTS, elementColor } from "../skill-bar";
import { skillIconSvg } from "../skill-icon";
import type { SkillFacts, SkillRow, SkillsPanelModel } from "../skills-panel";
import { $ } from "../ui-util";

/** Từ bằng này chiêu trở lên mới hiện ô tìm (người mới 3-7 chiêu không bị rối thêm). */
export const FIND_MIN = 8;

// ------------------------------------------------------------------ phần thuần

/** Gấp chữ để tìm không cần dấu / hoa thường ("Hoả" khớp "hoa", "đ" khớp "d"). */
export function foldQuery(s: unknown): string {
  if (typeof s !== "string") return "";
  // hạ chữ TRƯỚC khi đổi đ: "Đ" hoa không khớp /đ/
  return s.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().replace(/đ/g, "d").trim();
}

/** Chiêu khớp ô tìm (tên, hệ, kinh quyển). Ô tìm rỗng thì khớp hết. */
export function matchRows<T extends Pick<SkillRow, "name" | "element" | "book">>(
  rows: readonly T[],
  query: string,
): T[] {
  const q = foldQuery(query);
  if (q === "") return [...rows];
  return rows.filter((r) => foldQuery(`${r.name} ${r.element} ${r.book}`).includes(q));
}

/**
 * Chiêu đang chọn: giữ chiêu hiện tại nếu còn trong sổ; không thì chiêu đang gắn ở ô thấp nhất (người chơi hay muốn đổi chiêu đang dùng); không có chiêu gắn thì chiêu đầu; sổ trống thì `null`.
 */
export function pickSelected(
  rows: readonly Pick<SkillRow, "id" | "slotNow">[],
  current: string | null,
): string | null {
  if (current !== null && rows.some((r) => r.id === current)) return current;
  let best: Pick<SkillRow, "id" | "slotNow"> | null = null;
  for (const r of rows) {
    if (r.slotNow !== null && (best === null || r.slotNow < (best.slotNow as SkillSlot))) best = r;
  }
  return (best ?? rows[0])?.id ?? null;
}

export type FactKey = keyof SkillFacts;
export interface FactCell {
  key: FactKey;
  label: string;
  value: string;
  aria: string;
}

/** Bốn ô số chính: nhãn chữ ngắn + giá trị + câu đọc cho trình đọc màn hình. */
export function factCells(f: SkillFacts): FactCell[] {
  return [
    {
      key: "power",
      label: "Sức",
      value: f.power,
      aria: f.power === "—" ? "Không gây sát thương" : `Sức ${f.power.replace("×", "")} lần công`,
    },
    { key: "range", label: "Tầm", value: f.range, aria: `Tầm ${f.range}` },
    { key: "cooldown", label: "Hồi", value: f.cooldown, aria: `Hồi chiêu ${f.cooldown}` },
    { key: "mp", label: "Linh lực", value: f.mp, aria: `Linh lực ${f.mp}` },
  ];
}

export type SlotState = "here" | "other" | "empty" | "locked";
export interface SlotTile {
  slot: SkillSlot;
  state: SlotState;
  /** Nhãn "Ô 2" */
  label: string;
  /** Dòng phụ: tên chiêu đang giữ, "Trống" hoặc "Khoá" */
  sub: string;
  /** Chiêu đang giữ ô (rỗng nếu trống / khoá) */
  heldId: string;
  /** Câu đọc đầy đủ, kể cả việc chạm sẽ làm gì */
  aria: string;
  /** Thông báo khi chạm ô CHƯA MỞ, không thì null */
  blocked: string | null;
}

/** Bốn ô chiêu thức (Ô 2-5) theo sổ chiêu và chiêu đang chọn. Sổ trống thì không có ô nào. */
export function slotTiles(
  model: Pick<SkillsPanelModel, "rows">,
  selected: SkillRow | null,
): SlotTile[] {
  const rows = model.rows;
  if (rows.length === 0) return [];
  return BAR_SLOTS.map((slot) => {
    const info = rows[0].slots.find((s) => s.slot === slot);
    const label = `Ô ${slot}`;
    if (!info || !info.open) {
      const why = info?.blocked ?? `Ô chiêu thức ${slot} chưa mở.`;
      return {
        slot,
        state: "locked",
        label,
        sub: "Khoá",
        heldId: "",
        aria: `${label} chưa mở. ${why}`,
        blocked: why,
      };
    }
    const held = rows.find((r) => r.slotNow === slot);
    if (!held) {
      const act = selected ? `Chạm để gắn ${selected.name}` : "Chọn một chiêu rồi chạm để gắn";
      return {
        slot,
        state: "empty",
        label,
        sub: "Trống",
        heldId: "",
        aria: `${label} trống. ${act}`,
        blocked: null,
      };
    }
    if (selected && held.id === selected.id) {
      return {
        slot,
        state: "here",
        label,
        sub: held.name,
        heldId: held.id,
        aria: `${label} đang giữ ${held.name}. Chạm để gỡ`,
        blocked: null,
      };
    }
    const act = selected ? `Chạm để thay bằng ${selected.name}` : "Chọn một chiêu rồi chạm để thay";
    return {
      slot,
      state: "other",
      label,
      sub: held.name,
      heldId: held.id,
      aria: `${label} đang giữ ${held.name}. ${act}`,
      blocked: null,
    };
  });
}

export type SlotAction =
  { kind: "send"; slot: SkillSlot; skillId: string } | { kind: "toast"; text: string };

/** Việc làm khi chạm một ô: khoá -> báo lý do; chưa chọn chiêu -> nhắc; ô đang giữ chính chiêu đang chọn -> gỡ (`skillId` ""); còn lại gắn (thay chiêu cũ nếu có). */
export function slotAction(tile: SlotTile, selected: Pick<SkillRow, "id"> | null): SlotAction {
  if (tile.state === "locked") return { kind: "toast", text: tile.blocked ?? "Ô này chưa mở." };
  if (!selected) return { kind: "toast", text: "Chọn một chiêu ở trên rồi chạm ô để gắn." };
  if (tile.state === "here") return { kind: "send", slot: tile.slot, skillId: "" };
  return { kind: "send", slot: tile.slot, skillId: selected.id };
}

// ------------------------------------------------------------------ phần DOM

/** Cửa vào khung xem trước chiêu (`xem-truoc-chieu.ts` của N): do CẢNH giữ lời gọi `import()` lười (xem đầu tệp đó), bảng chỉ nhận hàm gắn. */
export type SkillPreviewMount<H = HTMLElement> = (
  host: H,
  skillId: string,
  level: number,
) => Promise<{ destroy(): void }> | undefined;

export interface SkillsMoiDeps {
  /** Mô hình hiện tại do cảnh dựng (`setSkillsModel`). */
  model: () => SkillsPanelModel | null;
  callbacks: () =>
    | {
        onSkillSlot?: (slot: SkillSlot, skillId: string) => void;
        onSkillPreview?: SkillPreviewMount;
      }
    | null
    | undefined;
  toast: (m: { text: string; tone: "info" }) => void;
  /** Sổ chiêu trống: đóng bảng Công pháp, mở Túi đồ. */
  openBag: () => void;
}

let deps: SkillsMoiDeps | null = null;
let selectedId: string | null = null;
let query = "";
let detailOpen = false;
/** Mục gập "Chưa học": mở / gập, ô tìm riêng, số hàng đang hiện (hiện thêm từng `FOLD_PAGE`). */
let foldOpen = false;
let foldText = "";
let foldShown = 0;
/** Số hàng "Chưa học" hiện mỗi lần (danh sách tới hơn trăm chiêu: vẽ hết một lượt là nặng trên máy yếu). */
export const FOLD_PAGE = 12;
let dom: {
  root: HTMLElement;
  hero: HTMLElement;
  find: HTMLInputElement;
  grid: HTMLElement;
  /** Hộp chứa các ô chiêu (`display: contents`: ô vẫn là con của lưới); mục "Chưa học" nằm cạnh, cuối lưới */
  tiles: HTMLElement;
  slots: HTMLElement;
  empty: HTMLElement;
  fold: FoldDom;
} | null = null;

interface FoldDom {
  root: HTMLElement;
  head: HTMLButtonElement;
  title: HTMLElement;
  body: HTMLElement;
  find: HTMLInputElement;
  list: HTMLElement;
  more: HTMLButtonElement;
}

/** Phần của phần tử DOM mà bộ giữ khung cần (để test chạy bằng Node với vật giả). */
export interface StageHost {
  dataset: Record<string, string | undefined>;
  remove(): void;
}

/**
 * Bộ giữ khung xem trước chiêu: MỘT khung (của chiêu đang chọn). `host` sống qua các lần vẽ lại bảng (chỉ dời sang phần "chiêu đang chọn" mới) nên hoạt ảnh không khựng mỗi lần máy chủ gửi lại
 * sổ chiêu; đổi chiêu / đổi tầng / đóng bảng thì huỷ (`destroy` dừng vòng vẽ, trả bộ nhớ canvas), kể cả khi lời hứa nạp chưa xong lúc huỷ.
 * Trạng thái ở `host.dataset.xemTruoc`: `loading` (giữ chỗ, bố cục không nhảy lúc hình về), `ready`, `missing` (CSS ẩn khung, hình biểu tượng vẫn còn).
 */
export class StageKeeper<H extends StageHost> {
  private cur: {
    id: string;
    level: number;
    host: H;
    handle: Promise<{ destroy(): void } | null>;
  } | null = null;

  constructor(
    private readonly makeHost: () => H,
    private readonly mount: SkillPreviewMount<H> | undefined,
  ) {}

  /** Khung của chiêu `id` tầng `level`, hoặc `null` khi cảnh không cung cấp / chưa dựng được. Cùng chiêu + cùng tầng thì dùng lại khung đang chạy. */
  get(id: string, level: number): H | null {
    if (this.cur && this.cur.id === id && this.cur.level === level) return this.cur.host;
    this.stop();
    if (!this.mount) return null;
    const host = this.makeHost();
    host.dataset.xemTruoc = "loading";
    let started: ReturnType<SkillPreviewMount<H>>;
    try {
      started = this.mount(host, id, level);
    } catch {
      started = undefined;
    }
    if (!started) return null;
    const handle = started.catch(() => {
      host.dataset.xemTruoc = "missing"; // không nạp được chunk / hình: thôi, bảng vẫn dùng được
      return null;
    });
    this.cur = { id, level, host, handle };
    return host;
  }

  /** Dừng và bỏ khung hiện tại (nếu có). Lời hứa chưa xong thì huỷ ngay khi xong. */
  stop(): void {
    if (!this.cur) return;
    const { host, handle } = this.cur;
    this.cur = null;
    host.remove();
    void handle.then((h) => h?.destroy());
  }
}

const stage = new StageKeeper<HTMLElement>(
  () => el("div", "skm-stage"),
  (host, id, level) => deps?.callbacks()?.onSkillPreview?.(host, id, level),
);

/** Gắn một lần (idempotent). */
export function init(d: SkillsMoiDeps): void {
  if (!deps) deps = d;
}

const el = <K extends keyof HTMLElementTagNameMap>(tag: K, cls: string, text?: string) => {
  const e = document.createElement(tag);
  e.className = cls;
  if (text !== undefined) e.textContent = text;
  return e;
};

function iconBox(row: Pick<SkillRow, "style" | "grade" | "elementId">, cls: string): HTMLElement {
  const b = el("span", `${cls} skico`);
  b.setAttribute("aria-hidden", "true");
  // hình vẽ từ DỮ LIỆU CỦA HÀNG (phong cách / phẩm / hệ đã suy ở `skills-panel.ts`), chuỗi hằng của `skill-icon.ts`: không chứa dữ liệu từ tin nhắn
  b.innerHTML = skillIconSvg({
    shape: undefined,
    style: row.style,
    grade: row.grade,
    element: row.elementId,
  });
  b.style.setProperty("--si-c", elementColor(row.elementId));
  return b;
}

function buildFold(): FoldDom {
  const root = el("section", "skm-fold");
  root.setAttribute("aria-label", "Chiêu chưa học");
  const head = el("button", "skm-fold-head");
  head.type = "button";
  head.dataset.nav = "skm-fold";
  head.setAttribute("aria-expanded", "false");
  head.setAttribute("aria-controls", "skm-fold-body");
  const title = el("span", "skm-fold-title");
  head.append(title, el("span", "skm-fold-chev", "▾"));
  head.addEventListener("click", () => {
    foldOpen = !foldOpen;
    if (foldOpen) foldShown = FOLD_PAGE;
    renderFold();
    if (foldOpen) head.scrollIntoView({ block: "nearest" });
  });
  const body = el("div", "skm-fold-body");
  body.id = "skm-fold-body";
  body.hidden = true;
  const find = document.createElement("input");
  find.type = "search";
  find.className = "skm-fold-find";
  find.maxLength = 64;
  find.autocomplete = "off";
  find.spellcheck = false;
  find.placeholder = "Tìm chiêu chưa học…";
  find.setAttribute(
    "aria-label",
    "Tìm chiêu chưa học theo tên, kinh quyển hoặc hệ (không cần gõ dấu)",
  );
  find.addEventListener("input", () => {
    foldText = find.value;
    foldShown = FOLD_PAGE;
    renderFold();
  });
  const list = el("ul", "skm-fold-list");
  const more = el("button", "skm-fold-more");
  more.type = "button";
  more.addEventListener("click", () => {
    foldShown += FOLD_PAGE;
    renderFold();
  });
  body.append(find, list, more);
  root.append(head, body);
  return { root, head, title, body, find, list, more };
}

function foldRowEl(r: UnlearnedRow): HTMLElement {
  const li = el("li", `skm-fold-row${r.reachable ? " ready" : ""}`);
  li.dataset.skill = r.id;
  li.append(iconBox({ style: r.style, grade: r.grade, elementId: r.elementId }, "skm-fold-ico"));
  const text = el("div", "skm-fold-text");
  const top = el("div", "skm-fold-top");
  top.append(el("b", "skm-fold-name", r.name));
  top.append(el("span", "skm-fold-tag", r.reachable ? "Học được ngay" : (r.need ?? "")));
  text.append(
    top,
    el(
      "small",
      "skm-fold-sub",
      [r.element && `Hệ ${r.element}`, r.gradeName].filter(Boolean).join(" · "),
    ),
    el("small", "skm-fold-src", `Kinh quyển ${r.book}: ${sourceLine(r.id) || "chưa rõ nơi lấy"}`),
  );
  li.append(text);
  return li;
}

/** Vẽ mục "Chưa học" (đếm ở tiêu đề luôn đúng; hàng chỉ dựng khi mở). Không vẽ lại lưới nên không lấy mất focus của ô tìm. */
function renderFold(): void {
  const model = deps?.model() ?? null;
  const f = ensureDom().fold;
  const learned = new Set((model?.rows ?? []).map((r) => r.id));
  const rows = unlearnedRows(learned, { realm: model?.realm ?? 0, tier: model?.tier ?? 0 });
  f.root.hidden = rows.length === 0;
  f.title.textContent = `Chưa học (${rows.length})`;
  f.head.setAttribute("aria-expanded", String(foldOpen));
  f.root.classList.toggle("open", foldOpen);
  f.body.hidden = !foldOpen;
  if (!foldOpen) {
    f.list.replaceChildren(); // gập thì bỏ hàng khỏi DOM (trăm chiêu: không giữ thừa)
    return;
  }
  const shown = matchRows(rows, foldText);
  const page = shown.slice(0, foldShown);
  f.list.replaceChildren(...page.map(foldRowEl));
  if (shown.length === 0) f.list.append(el("li", "skm-nomatch", "Không có chiêu nào khớp."));
  const left = shown.length - page.length;
  f.more.hidden = left <= 0;
  f.more.textContent = `Hiện thêm ${Math.min(FOLD_PAGE, left)} chiêu (còn ${left})`;
}

function ensureDom(): NonNullable<typeof dom> {
  if (dom && dom.root.isConnected) return dom;
  const sheet = $("skills-modal");
  sheet.classList.add("sk-moi");
  const root = el("div", "skm");
  root.id = "skills-moi";
  const hero = el("section", "skm-hero");
  hero.setAttribute("aria-label", "Chiêu đang chọn");
  const list = el("div", "skm-list");
  const find = document.createElement("input");
  find.type = "search";
  find.className = "skm-find";
  find.maxLength = 64;
  find.autocomplete = "off";
  find.spellcheck = false;
  find.placeholder = "Tìm chiêu…";
  find.setAttribute("aria-label", "Tìm chiêu theo tên, kinh quyển hoặc hệ (không cần gõ dấu)");
  find.hidden = true;
  find.addEventListener("input", () => {
    query = find.value;
    renderGrid();
  });
  const grid = el("div", "skm-grid");
  grid.setAttribute("role", "group");
  grid.setAttribute("aria-label", "Chiêu đã học");
  const tiles = el("div", "skm-tiles");
  const fold = buildFold();
  grid.append(tiles, fold.root);
  list.append(find, grid);
  const slots = el("div", "skm-slots");
  slots.setAttribute("role", "group");
  slots.setAttribute("aria-label", "Ô chiêu thức: chạm để gắn chiêu đang chọn");
  const empty = el("div", "skm-empty");
  empty.hidden = true;
  root.append(hero, list, slots, empty);
  // Delete / Backspace (ngoài ô tìm): gỡ chiêu đang chọn khỏi ô đang giữ, như bảng cũ
  root.addEventListener("keydown", (e) => {
    if ((e.key !== "Delete" && e.key !== "Backspace") || e.repeat) return;
    if ((e.target as HTMLElement | null)?.tagName === "INPUT") return;
    const row = currentRow(deps?.model() ?? null);
    if (!row || row.slotNow === null) return;
    e.preventDefault();
    deps?.callbacks()?.onSkillSlot?.(row.slotNow, "");
  });
  // trước thanh thẻ nếu thanh đã dựng (`panel-tabs.ts` chèn thanh làm con cuối)
  const bar = sheet.querySelector(":scope > .ptabs");
  if (bar) sheet.insertBefore(root, bar);
  else sheet.append(root);
  dom = { root, hero, find, grid, tiles, slots, empty, fold };
  return dom;
}

function currentRow(model: SkillsPanelModel | null): SkillRow | null {
  if (!model) return null;
  selectedId = pickSelected(model.rows, selectedId);
  return model.rows.find((r) => r.id === selectedId) ?? null;
}

/** Biểu tượng của từng ô số (bộ UI-12 của I, #3889). Hình chỉ trang trí (`aria-hidden`), nhãn chữ "Sức / Tầm / Hồi / Linh lực" vẫn hiện bên dưới. */
export const FACT_ICON: Readonly<Record<FactKey, BieuTuongMenu>> = {
  power: "suc",
  range: "tam",
  cooldown: "hoi_chieu",
  mp: "linh_luc",
};

function factsEl(row: SkillRow): HTMLElement {
  const ul = el("ul", "skm-facts");
  for (const c of factCells(row.facts)) {
    const li = el("li", `skm-fact f-${c.key}`);
    li.setAttribute("aria-label", c.aria);
    const v = el("b", "skm-fact-v", c.value);
    const l = el("span", "skm-fact-l", c.label);
    const ico = el("span", "skm-fact-ico");
    ico.append(bieuTuongMenu(document, FACT_ICON[c.key], 24));
    li.append(ico, v, l);
    ul.append(li);
  }
  return ul;
}

function detailEl(row: SkillRow): HTMLElement {
  const box = el("div", "skm-detail");
  box.id = "skm-detail";
  box.hidden = !detailOpen;
  const lines = el("ul", "skm-lines");
  for (const t of [...row.stats, ...row.effects]) lines.append(el("li", "", t));
  box.append(lines);
  if (row.mastery !== null) box.append(el("p", "skm-mastery", row.mastery.text));
  box.append(el("p", "skm-desc", row.desc), el("small", "skm-book", `Kinh quyển: ${row.book}`));
  return box;
}

function renderHero(row: SkillRow | null) {
  const d = ensureDom();
  if (!row) {
    stage.stop();
    d.hero.replaceChildren();
    return;
  }
  const preview = iconBox(row, "skm-preview");
  preview.dataset.skill = row.id;
  const stageEl = stage.get(row.id, row.level); // khung xem trước chiêu (N #3875): hình lớn ở đầu phần "chiêu đang chọn"; thiếu thì còn hình biểu tượng bên dưới
  const head = el("div", "skm-head");
  const name = el("h3", "skm-name", row.name);
  const grade = el("span", `sk-grade g${row.grade}`, row.gradeName);
  name.append(" ", grade);
  const sub = el(
    "p",
    "skm-sub",
    [row.element && `Hệ ${row.element}`, `tầng ${row.level}/${row.maxLevel}`, row.shape]
      .filter(Boolean)
      .join(" · "),
  );
  head.append(name, sub);
  if (row.need) head.append(el("p", "skm-need", row.need));
  // hàng nút: mô tả dài (gập, bấm mới mở) + Gỡ khi chiêu đang ở một ô
  const actions = el("div", "skm-actions");
  const more = el("button", "skm-more", "Mô tả và hiệu ứng");
  more.type = "button";
  more.dataset.nav = "skm-more";
  more.setAttribute("aria-expanded", String(detailOpen));
  more.setAttribute("aria-controls", "skm-detail");
  const detail = detailEl(row);
  more.addEventListener("click", () => {
    detailOpen = !detailOpen;
    more.setAttribute("aria-expanded", String(detailOpen));
    detail.hidden = !detailOpen;
  });
  actions.append(more);
  if (row.unequip !== null && row.slotNow !== null) {
    const slot = row.slotNow;
    const u = el("button", "skm-unequip", "Gỡ");
    u.type = "button";
    u.dataset.nav = "skm-unequip";
    u.title = row.unequip;
    u.setAttribute("aria-label", `${row.unequip} (Phím Delete)`);
    u.addEventListener("click", () => deps?.callbacks()?.onSkillSlot?.(slot, ""));
    actions.append(u);
  }
  d.hero.replaceChildren(
    ...(stageEl ? [stageEl] : []),
    preview,
    head,
    factsEl(row),
    actions,
    detail,
  );
}

function renderGrid() {
  const model = deps?.model() ?? null;
  const d = ensureDom();
  const rows = model?.rows ?? [];
  const shown = matchRows(rows, query);
  const tiles = shown.map((r) => {
    const b = el(
      "button",
      `skm-tile${r.slotNow !== null ? " equipped" : ""}${r.need ? " needs" : ""}`,
    );
    b.type = "button";
    b.dataset.nav = `skm-tile:${r.id}`;
    b.dataset.skill = r.id;
    b.setAttribute("aria-pressed", String(r.id === selectedId));
    b.setAttribute("aria-label", r.aria);
    b.append(iconBox(r, "skm-tile-ico"));
    b.append(el("span", "skm-tile-name", r.name));
    b.append(
      el(
        "span",
        `skm-tile-tag${r.slotNow === null ? " none" : ""}`,
        r.need ? "Thiếu cảnh giới" : r.slotLabel,
      ),
    );
    b.addEventListener("click", () => {
      selectedId = r.id;
      render();
    });
    return b;
  });
  d.tiles.replaceChildren(...tiles);
  if (rows.length > 0 && shown.length === 0)
    d.tiles.append(el("p", "skm-nomatch", "Không có chiêu nào khớp."));
}

function renderSlots(model: SkillsPanelModel | null, row: SkillRow | null) {
  const d = ensureDom();
  const tiles = model ? slotTiles(model, row) : [];
  d.slots.hidden = tiles.length === 0;
  d.slots.replaceChildren(
    ...tiles.map((t) => {
      const b = el("button", `skm-slot s-${t.state}`);
      b.type = "button";
      b.dataset.nav = `skm-slot:${t.slot}`;
      b.setAttribute("aria-label", t.aria);
      if (t.state === "locked") b.setAttribute("aria-disabled", "true"); // vẫn focus được để nghe lý do; chạm chỉ báo, không gửi
      b.append(el("span", "skm-slot-n", t.label), el("span", "skm-slot-sub", t.sub));
      b.addEventListener("click", () => {
        const act = slotAction(t, row);
        if (act.kind === "toast") deps?.toast({ text: act.text, tone: "info" });
        else deps?.callbacks()?.onSkillSlot?.(act.slot, act.skillId);
      });
      return b;
    }),
  );
}

function renderImpl() {
  const model = deps?.model() ?? null;
  const d = ensureDom();
  const count = document.getElementById("skills-count");
  if (count && model) count.textContent = model.count;
  const has = !!model && model.rows.length > 0;
  d.empty.hidden = has;
  d.hero.hidden = !has;
  d.grid.parentElement!.hidden = !has;
  if (!has) {
    const msg = el("p", "skm-empty-msg", model?.empty ?? "Chưa có sổ chiêu.");
    const go = el("button", "skm-empty-go", "Mở Túi đồ");
    go.type = "button";
    go.addEventListener("click", () => deps?.openBag());
    d.empty.replaceChildren(msg, go, d.fold.root);
    d.slots.hidden = true;
    stage.stop();
    renderFold();
    return;
  }
  if (d.fold.root.parentElement !== d.grid) d.grid.append(d.fold.root);
  const row = currentRow(model);
  d.find.hidden = model.rows.length < FIND_MIN;
  renderHero(row);
  renderGrid();
  renderFold();
  renderSlots(model, row);
}

/** Vẽ bảng từ mô hình hiện tại, giữ focus bàn phím (`withFocusKept`). */
export function render(): void {
  withFocusKept($("skills-modal"), renderImpl);
}

/** Đóng bảng: lần mở sau luôn về chiêu đang dùng, danh sách không lọc, mô tả gập. */
export function reset(): void {
  selectedId = null;
  query = "";
  detailOpen = false;
  foldOpen = false;
  foldText = "";
  foldShown = 0;
  stage.stop();
  if (dom) {
    dom.find.value = "";
    dom.fold.find.value = "";
  }
}
