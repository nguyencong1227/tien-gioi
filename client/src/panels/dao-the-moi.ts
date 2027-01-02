/**
 * Bảng ĐẠO THỂ kiểu mới (QUYET_DINH_M3 mục 150 / 151.5, `docs/THIET_KE_MENU_TRUC_QUAN.md` mục 3), chỉ khi bật `?menu=moi`: hình trước, chữ sau.
 *
 * Bố cục (dọc một cột, cuộn trong bảng; nút "Mặc N món tốt hơn" dính đáy, ngay trên thanh thẻ, sát ngón cái):
 *   1. Tên + cảnh giới.
 *   2. Nhân vật ở giữa (hình đang mặc, do `mountFigure` gắn), sáu ô trang bị chia hai bên: ô có hình món, khung phẩm, nhãn ô; ô có món trong túi TỐT HƠN HẲN mang dấu "▲ Tốt hơn"
 *      (chữ kèm dấu, không chỉ màu); ô chưa mở hiện khoá + "Mở ở Kim Đan". Chạm một ô: hiện chi tiết bên dưới (tên, chỉ số, Tháo / Mặc món tốt hơn), chạm lại thì gập.
 *   3. Bốn thanh chỉ số (Khí huyết, Linh lực, Công kích, Tốc độ), phần do trang bị cộng tách màu; số luôn hiện bằng chữ.
 *   4. Trang bị trong túi: cả hàng bấm được để mặc, ▲ / ▼ kèm số, chưa đủ cảnh giới thì nói rõ cần gì.
 * "Tốt hơn hẳn" (mũi tên, nút mặc) cùng MỘT hàm so ở `equip-better.ts`; phần thuần ở `dao-the-model.ts`. Client KHÔNG đoán trước kết quả: gửi `equip {slot}` / `unequip` rồi chờ state của máy chủ.
 *
 * Dòng Thọ nguyên / Thần thức (tuổi, thọ tối đa, Thần thức, Đạo tâm) nay do CHÍNH bảng này đổ (`renderLife`, cùng `lifeLines` / `thanThucLines` với bảng cũ); bảng cũ không còn chạy ở kiểu mới.
 *
 * Mã nằm ở chunk NẠP THEO NHU CẦU `menu-moi-dao-the` (`menu-moi-dao-the.ts`, trần riêng `static.lazyOnDemand`), KHÔNG ở `ui-panels`. Chỉ import module LÁ đã nằm trong gói khởi động
 * (`equip-panel`, `equip-better`, `rarity`, `audio`, `ui-util`, `panel-nav`, `dialog-opt`) và KHÔNG import `char-modal` / thứ gì `ui-panels` dùng mà gói khởi động không có (Rollup sẽ tách phần chung thành chunk vô danh
 * tính vào tổng JS); hình nhân vật do `ui-panels` cấp (`mountFigure` ở `DaoTheDeps`, `panels/figure-mount.ts`: module đã nằm sẵn ở đó).
 */
import "../dao-the-moi.css";
import {
  EQUIP_SLOT_NAMES,
  INVENTORY_SLOTS,
  canEquip,
  realmLabel,
  statsFor,
  type EquipSlot,
  type InvSlot,
  type ItemDef,
  type LifeInfo,
  type ThanThucSyncMsg,
} from "@tien-gioi/shared";
import { sound } from "../audio";
import {
  bagPicks,
  lifeSections,
  slotCards,
  splitSides,
  statBars,
  wearAllLabel,
  type BagPick,
  type SlotCard,
} from "../dao-the-model";
import { compareGear } from "../equip-better";
import {
  deltaText,
  describeEquipStats,
  itemOf,
  pctRows,
  slotLockText,
  type FullEquip,
} from "../equip-panel";
import { withFocusKept } from "../panel-nav";
import { applyRarityBadge, applyRarityText, rarityStyle } from "../rarity";
import { lockIconSvg } from "../skill-icon";
import { $ } from "../ui-util";

/** Ngoại hình đang mặc (cùng bốn giá trị với `getMyAppearance` của `UiCallbacks`). */
export interface DaoTheLook {
  look: unknown;
  gender: unknown;
  robe?: unknown;
  weapon?: unknown;
}

/** Tay cầm hình nhân vật do cảnh dựng: `setLook` đổi ngoại hình đang xem, `destroy` dừng vòng vẽ + bỏ canvas. */
export interface DaoTheFigure {
  setLook(look: DaoTheLook): void;
  destroy(): void;
}

export type DaoTheFigureMount = (host: HTMLElement) => Promise<DaoTheFigure> | undefined;

export interface DaoTheDeps {
  equip: () => FullEquip;
  realm: () => number;
  tier: () => number;
  name: () => string;
  invSlots: () => readonly (InvSlot | null)[];
  callbacks: () =>
    | {
        onUnequip: (slot: EquipSlot) => void;
        onEquip: (index: number) => void;
        getMyAppearance?: () => DaoTheLook | undefined;
      }
    | null
    | undefined;
  toast: (m: { text: string; tone: "info" }) => void;
  applyItemVisual: (el: HTMLElement, def: ItemDef | undefined) => void;
  /** Gắn hình nhân vật vào khung (chunk `ui-panels`, xem `panels/figure-mount.ts`); không có thì bảng chỉ thiếu hình. */
  mountFigure?: DaoTheFigureMount;
  /** Thọ nguyên (#3350 lát 3): tuổi / thọ tối đa đã dọn sẵn, `null` khi cờ tắt / chưa có tin (bảng không hiện gì). */
  life: () => LifeInfo | null;
  /** Đoạt xá X6: phần cộng Thần thức / Đạo tâm, `null` khi chưa có tin. */
  thanThuc: () => ThanThucSyncMsg | null;
}

let deps: DaoTheDeps | null = null;
let selected: EquipSlot | null = null;
let dom: {
  root: HTMLElement;
  stage: HTMLElement;
  detail: HTMLElement;
  bars: HTMLElement;
  life: HTMLElement;
  bag: HTMLElement;
  wear: HTMLElement;
} | null = null;
/** Hình nhân vật: một host sống qua các lần vẽ lại, dựng một lần mỗi lần mở bảng (`reset` dừng). */
let figure: { host: HTMLElement; handle: Promise<DaoTheFigure | null> } | null = null;

/** Gắn một lần (idempotent). */
export function init(d: DaoTheDeps): void {
  if (!deps) deps = d;
}

export const el = <K extends keyof HTMLElementTagNameMap>(tag: K, cls: string, text?: string) => {
  const e = document.createElement(tag);
  e.className = cls;
  if (text !== undefined) e.textContent = text;
  return e;
};

// ------------------------------------------------------------------ hình nhân vật

function stopFigure(): void {
  if (!figure) return;
  const { host, handle } = figure;
  figure = null;
  host.remove();
  void handle.then((f) => f?.destroy());
}

/** Host hình nhân vật (dựng lần đầu khi có `mountFigure`), luôn cập nhật ngoại hình hiện tại. `null` khi không có hình. */
function figureHost(): HTMLElement | null {
  const cb = deps?.callbacks();
  if (!figure) {
    if (!deps?.mountFigure) return null;
    const host = el("div", "dtm-figure");
    host.dataset.hinh = "loading";
    let started: Promise<DaoTheFigure> | undefined;
    try {
      started = deps.mountFigure(host);
    } catch {
      started = undefined;
    }
    if (!started) return null;
    const handle = started.then(
      (f) => f, // trạng thái `ready` / `missing` do cảnh đặt (theo `onStatus` của bộ xem trước)
      () => {
        host.dataset.hinh = "missing"; // không nạp được chunk / hình: thôi, ô trang bị vẫn dùng được
        return null;
      },
    );
    figure = { host, handle };
  }
  const look = cb?.getMyAppearance?.();
  if (look) void figure.handle.then((f) => f?.setLook(look));
  return figure.host;
}

// ------------------------------------------------------------------ phần vẽ

function ensureDom(): NonNullable<typeof dom> {
  if (dom && dom.root.isConnected) return dom;
  const sheet = $("char-modal");
  sheet.classList.add("dt-moi");
  // dòng phụ của đầu bảng nói "chạm trang bị để mặc hoặc tháo": ở kiểu mới chạm ô chỉ mở chi tiết, nên sửa phần chữ thường (các ô Chạm / Nhấp và số Linh thạch giữ nguyên)
  const tail = [...($("char-subtitle").childNodes as NodeListOf<ChildNode>)].find(
    (n) => n.nodeType === 3 && /mặc hoặc tháo/.test(n.textContent ?? ""),
  );
  if (tail) tail.textContent = " ô để xem, tháo hoặc mặc · Linh thạch: ";
  const root = el("div", "dtm");
  root.id = "dao-the-moi";
  const head = el("header", "dtm-head");
  head.id = "dtm-head";
  const stage = el("section", "dtm-stage");
  stage.setAttribute("aria-label", "Nhân vật và trang bị");
  const detail = el("div", "dtm-detail");
  detail.setAttribute("aria-live", "polite");
  const bars = el("section", "dtm-bars");
  bars.setAttribute("aria-label", "Chỉ số");
  const life = el("section", "dtm-life");
  life.setAttribute("aria-label", "Thọ nguyên và Thần thức");
  life.hidden = true;
  const bag = el("section", "dtm-bag");
  bag.setAttribute("aria-label", "Trang bị trong túi");
  const wear = el("div", "dtm-wear");
  // hai cột (điện thoại ngang: mỗi cột cuộn riêng; còn lại `display: contents` nên xếp dọc một cột)
  const colA = el("div", "dtm-a");
  colA.append(head, stage, detail);
  const colB = el("div", "dtm-b");
  colB.append(bars, life, bag);
  root.append(colA, colB, wear);
  // sau phần đầu bảng, trước thân cũ (còn nút Ngoại trang) và thanh thẻ
  const body = sheet.querySelector(":scope > .char-body");
  if (body) sheet.insertBefore(root, body);
  else {
    const bar = sheet.querySelector(":scope > .ptabs");
    if (bar) sheet.insertBefore(root, bar);
    else sheet.append(root);
  }
  dom = { root, stage, detail, bars, life, bag, wear };
  return dom;
}

function slotButton(c: SlotCard): HTMLElement {
  const d = deps!;
  const b = el(
    "button",
    `dtm-slot${c.def ? " filled" : c.locked ? " locked" : " empty"}${c.better ? " has-better" : ""}`,
  );
  b.type = "button";
  b.dataset.nav = `dtm-slot:${c.slot}`;
  b.dataset.slot = c.slot;
  b.setAttribute("aria-pressed", String(selected === c.slot));
  b.setAttribute("aria-label", c.aria);
  if (c.locked) b.setAttribute("aria-disabled", "true");
  if (c.def) {
    b.style.borderColor = rarityStyle(c.def.rarity).color;
    applyRarityBadge(b, c.def.rarity);
  }
  const ico = el("i", "dtm-slot-ico slot-icon");
  if (c.locked)
    ico.innerHTML = lockIconSvg(); // SVG tĩnh của mình (không có dữ liệu người dùng)
  else d.applyItemVisual(ico, c.def);
  const sub = c.def ? c.def.name : c.locked ? (c.lockText ?? "Khoá") : "Trống";
  b.append(ico, el("span", "dtm-slot-label", c.label), el("span", "dtm-slot-sub", sub));
  if (c.better) b.append(el("span", "dtm-up", "▲ Tốt hơn"));
  b.addEventListener("click", () => {
    selected = selected === c.slot ? null : c.slot;
    render();
  });
  return b;
}

function renderStage(cards: readonly SlotCard[]) {
  const d = ensureDom();
  const sides = splitSides(cards);
  const left = el("div", "dtm-side left");
  left.append(...sides.left.map(slotButton));
  const right = el("div", "dtm-side right");
  right.append(...sides.right.map(slotButton));
  const mid = el("div", "dtm-mid");
  const host = figureHost();
  if (host) mid.append(host);
  d.stage.replaceChildren(left, mid, right);
}

function actionBtn(label: string, cls: string, on: () => void): HTMLButtonElement {
  const b = el("button", `dtm-act ${cls}`, label);
  b.type = "button";
  b.addEventListener("click", on);
  return b;
}

function renderDetail(cards: readonly SlotCard[]) {
  const d = ensureDom();
  const card = cards.find((c) => c.slot === selected);
  d.detail.hidden = !card;
  if (!card) {
    d.detail.replaceChildren();
    return;
  }
  const cb = deps!.callbacks();
  const lines: HTMLElement[] = [];
  const title = el("h3", "dtm-detail-name", card.def ? card.def.name : card.label);
  if (card.def) applyRarityText(title, card.def.rarity);
  lines.push(title);
  const acts = el("div", "dtm-detail-acts");
  if (card.locked) {
    lines.push(el("p", "dtm-detail-text", `${card.label}: ${card.lockText ?? "chưa mở"}.`));
  } else {
    if (card.def?.equip) {
      lines.push(
        el(
          "p",
          "dtm-detail-text",
          describeEquipStats(card.def.equip.stats, card.def.equip.treasure),
        ),
      );
      const slot = card.slot;
      acts.append(
        actionBtn("Tháo", "unequip", () => {
          sound.equip();
          cb?.onUnequip(slot);
        }),
      );
    } else {
      lines.push(el("p", "dtm-detail-text", `Ô ${card.label} đang trống.`));
    }
    if (card.better) {
      const pick = card.better;
      lines.push(
        el("p", "dtm-detail-text dtm-detail-better", `▲ Trong túi có ${pick.name} tốt hơn.`),
      );
      acts.append(
        actionBtn(`Mặc ${pick.name}`, "wear", () => {
          sound.equip();
          cb?.onEquip(pick.index);
        }),
      );
    } else if (!card.def) {
      lines.push(el("p", "dtm-detail-text", `Trong túi chưa có đồ hợp ô ${card.label}.`));
    }
  }
  if (acts.childElementCount > 0) lines.push(acts);
  d.detail.replaceChildren(...lines);
}

/** Thọ nguyên + Thần thức / Đạo tâm (trước đây do bảng cũ đổ vào `#char-life` / `#char-thuc-hai`): mỗi dòng một `<p>`, nhóm nào chưa có tin thì không có dòng, cả khung ẩn khi cả hai rỗng. */
function renderLife() {
  const d = ensureDom();
  const { life, thuc } = lifeSections(deps!.life(), deps!.thanThuc(), deps!.realm());
  const group = (lines: string[], cls: string): HTMLElement | null => {
    if (lines.length === 0) return null;
    const g = el("div", `dtm-life-group ${cls}`);
    g.append(...lines.map((t) => el("p", "dtm-life-line", t)));
    return g;
  };
  const groups = [group(life, "tho"), group(thuc, "thuc")].filter(
    (g): g is HTMLElement => g !== null,
  );
  d.life.hidden = groups.length === 0;
  d.life.replaceChildren(...groups);
}

function renderBars() {
  const d = ensureDom();
  const realm = deps!.realm();
  const tier = deps!.tier();
  const eq = deps!.equip();
  const rows = statBars(realm, tier, eq).map((b) => {
    const row = el("div", `dtm-bar b-${b.key}`);
    row.setAttribute("aria-label", b.aria);
    const num = el("span", "dtm-bar-num", `${b.value}${b.unit}`);
    if (b.bonus > 0) num.append(el("small", "dtm-bar-bonus", ` (+${b.bonus})`));
    const track = el("span", "dtm-bar-track");
    track.setAttribute("aria-hidden", "true");
    track.style.setProperty("--fill", String(b.fill));
    track.style.setProperty("--bonus", String(b.bonusFill));
    track.append(el("i", "dtm-bar-base"), el("i", "dtm-bar-eq"));
    row.append(el("span", "dtm-bar-label", b.label), num, track);
    return row;
  });
  // ba chỉ số phần trăm (bạo kích, giảm hồi chiêu, giáp): chữ gọn một dòng, số đi qua `statsFor` (đã kẹp trần)
  const st = statsFor(realm, tier, eq);
  const pct = pctRows(st, null);
  const line = el("p", "dtm-pct");
  line.textContent = pct.map((r) => `${r.label} ${r.valueText}`).join(" · ");
  line.setAttribute("aria-label", pct.map((r) => r.aria).join(". "));
  d.bars.replaceChildren(...rows, line);
}

function bagRow(index: number, def: ItemDef, s: InvSlot): HTMLElement {
  const d = deps!;
  const realm = d.realm();
  const tier = d.tier();
  const eq = d.equip();
  const e = def.equip!;
  const cmp = compareGear(eq, def.id, realm, tier);
  const lock = slotLockText(e.slot, realm);
  const ok = canEquip(def.id, realm, tier) && !lock;
  const row = el("button", `dtm-bag-row v-${cmp.verdict}${ok ? "" : " blocked"}`);
  row.type = "button";
  row.dataset.nav = `dtm-bag:${index}`;
  row.dataset.bag = String(index);
  const ico = el("i", "dtm-bag-ico slot-icon");
  d.applyItemVisual(ico, def);
  row.style.borderColor = rarityStyle(def.rarity).color;
  const meta = el("span", "dtm-bag-meta");
  const name = el("b", "dtm-bag-name", `${def.name} · ${EQUIP_SLOT_NAMES[e.slot]}`);
  applyRarityText(name, def.rarity);
  const cmpLine = el("small", "dtm-bag-cmp");
  const parts: string[] = [];
  for (const x of cmp.up) parts.push(`▲ ${deltaText(x)}`);
  for (const x of cmp.down) parts.push(`▼ ${deltaText(x)}`);
  if (parts.length === 0 && ok) parts.push("Ngang bằng món đang mặc");
  if (!ok) parts.push(lock ?? cmp.lockText ?? `Cần ${realmLabel(e.reqRealm, e.reqTier)}`);
  cmpLine.textContent = parts.join(" · ");
  meta.append(name, cmpLine);
  const tag = el(
    "span",
    "dtm-bag-go",
    !ok ? "Chưa mặc được" : cmp.verdict === "better" ? "▲ Mặc" : "Mặc",
  );
  row.append(ico, meta, tag);
  const qty = s.qty > 1 ? ` (×${s.qty})` : "";
  row.setAttribute(
    "aria-label",
    `${def.name}${qty}, ${EQUIP_SLOT_NAMES[e.slot]}. ${parts.join(", ")}.${ok ? " Chạm để mặc." : ""}`,
  );
  if (!ok) row.setAttribute("aria-disabled", "true"); // vẫn focus được để nghe lý do; chạm chỉ báo, không gửi
  row.addEventListener("click", () => {
    if (!ok)
      return d.toast({ text: lock ?? cmp.lockText ?? "Chưa mặc được món này", tone: "info" });
    sound.equip();
    d.callbacks()?.onEquip(index);
  });
  return row;
}

function renderBag() {
  const d = ensureDom();
  const inv = deps!.invSlots();
  const rank = { better: 0, mixed: 1, worse: 2, same: 3, locked: 4, none: 5 } as const;
  const rows: { index: number; def: ItemDef; s: InvSlot; r: number }[] = [];
  const realm = deps!.realm();
  const tier = deps!.tier();
  const eq = deps!.equip();
  for (let i = 0; i < INVENTORY_SLOTS; i++) {
    const s = inv[i];
    const def = s ? itemOf(s.itemId) : undefined;
    if (!s || !def?.equip) continue;
    rows.push({ index: i, def, s, r: rank[compareGear(eq, def.id, realm, tier).verdict] });
  }
  rows.sort((a, b) => a.r - b.r || a.index - b.index); // món tốt hơn lên đầu, cùng hạng thì theo thứ tự túi
  const title = el("h3", "dtm-bag-title", `Trang bị trong túi (${rows.length})`);
  const list = rows.map((r) => bagRow(r.index, r.def, r.s));
  const empty =
    rows.length === 0
      ? [
          el(
            "p",
            "dtm-bag-empty",
            "Trong túi chưa có trang bị nào. Hãy gặp Thợ rèn Thiết Ngưu ở phía đông Lạc Hà Trấn để rèn bảo khí.",
          ),
        ]
      : [];
  d.bag.replaceChildren(title, ...list, ...empty);
}

function renderWear(picks: readonly BagPick[]) {
  const d = ensureDom();
  const label = wearAllLabel(picks.length);
  d.wear.hidden = label === null;
  if (label === null) {
    d.wear.replaceChildren();
    return;
  }
  const b = el("button", "dtm-wear-btn", `▲ ${label}`);
  b.type = "button";
  b.dataset.nav = "dtm-wear";
  b.setAttribute(
    "aria-label",
    `${label}: ${picks.map((p) => `${p.name} (${EQUIP_SLOT_NAMES[p.slot]})`).join(", ")}`,
  );
  b.addEventListener("click", () => {
    const cb = deps?.callbacks();
    if (!cb) return;
    sound.equip();
    // Một tin `equip` cho mỗi món; máy chủ đổi chỗ ngay tại ô túi nên các chỉ số còn lại vẫn đúng (`bagPicks`). Máy chủ quyết, có thể từ chối một món (toast riêng).
    for (const p of picks) cb.onEquip(p.index);
  });
  d.wear.replaceChildren(b);
}

function renderImpl() {
  if (!deps) return;
  const d = ensureDom();
  const realm = deps.realm();
  const tier = deps.tier();
  const eq = deps.equip();
  const inv = deps.invSlots();
  const name = el("b", "dtm-name", deps.name() || "Đạo hữu");
  d.root
    .querySelector("#dtm-head")
    ?.replaceChildren(name, el("span", "dtm-realm", realmLabel(realm, tier)));
  const cards = slotCards(eq, inv, realm, tier);
  if (selected !== null && !cards.some((c) => c.slot === selected)) selected = null;
  renderStage(cards);
  renderDetail(cards);
  renderBars();
  renderLife();
  renderBag();
  renderWear(bagPicks(eq, inv, realm, tier));
}

/** Vẽ bảng từ trạng thái hiện tại, giữ focus bàn phím (`withFocusKept`). */
export function render(): void {
  withFocusKept($("char-modal"), renderImpl);
}

/** Đóng bảng: lần mở sau không chọn ô nào, hình nhân vật dựng lại (dừng vòng vẽ lúc đóng). */
export function reset(): void {
  selected = null;
  stopFigure();
}
