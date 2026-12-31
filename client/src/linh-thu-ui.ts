// Bảng LINH THÚ (mục 121 B4; hợp đồng `shared/src/linh-thu.ts`): ấp trứng, đón, cho ăn, chọn con đi theo.
// Máy chủ quyết định mọi kết quả: client chỉ gửi ý định và vẽ view. Cờ `LINH_THU` tắt thì máy chủ không trả lời, nút trong menu không hiện.
import {
  ITEM_BY_ID,
  LINH_THU,
  LINH_THU_LEVEL_EXP,
  LINH_THU_LEVEL_MAX,
  LINH_THU_PCT_MAX,
  LINH_THU_PICKUP_PX,
  type Inventory,
  type LinhThuDef,
  type LinhThuRequest,
  type LinhThuView,
} from "@tien-gioi/shared";
import { dongPhuWait } from "./dong-phu-ui";

/** Làm sạch tin `linhThu` (không tin kiểu): sai dạng -> `null`. */
export function parseLinhThuView(raw: unknown): LinhThuView | null {
  if (raw === null || typeof raw !== "object") return null;
  const r = raw as Record<string, unknown>;
  if (!Array.isArray(r.pets) || !Number.isFinite(r.feedLeft) || !Number.isFinite(r.now))
    return null;
  const pets = r.pets.flatMap((p: unknown) => {
    const q = p as Partial<LinhThuView["pets"][number]> | null;
    return q && typeof q.id === "string" && Number.isFinite(q.level) && Number.isFinite(q.exp)
      ? [{ id: q.id, level: q.level!, exp: q.exp! }]
      : [];
  });
  const e = r.egg as Partial<NonNullable<LinhThuView["egg"]>> | null | undefined;
  return {
    pets,
    active: typeof r.active === "string" ? r.active : null,
    egg:
      e && typeof e.id === "string" && Number.isFinite(e.hatchAt)
        ? { id: e.id, hatchAt: e.hatchAt! }
        : null,
    feedLeft: r.feedLeft as number,
    now: r.now as number,
  };
}

/** Lời nói tác dụng của một loài ở cấp `level`. */
export function linhThuPerkText(def: LinhThuDef, level: number): string {
  if (def.perk === "nhat_do") return `Nhặt giúp đồ của mình trong ${LINH_THU_PICKUP_PX * level} px`;
  const pct = (LINH_THU_PCT_MAX * level) / LINH_THU_LEVEL_MAX;
  const what = { hoi_phuc: "hồi phục", tu_vi: "tu vi", roi_do: "rơi đồ" }[def.perk];
  return `+${pct}% ${what}`;
}

/** Máy chủ của phòng hiện tại đã trả view (tức cờ `LINH_THU` bật). */
let live = false;

/** Cờ tắt thì cửa hàng không bày trứng linh thú (máy chủ cũng từ chối bán). */
export function linhThuEggHidden(itemId: string, kinds: readonly LinhThuDef[] = LINH_THU): boolean {
  return !live && kinds.some((d) => d.eggItemId === itemId);
}

export class LinhThuPanel {
  private view: LinhThuView | null = null;
  /** Giờ máy chủ trừ giờ máy này, đo lúc nhận view. */
  private skew = 0;
  private bag = new Map<string, number>();
  private button: HTMLButtonElement | null = null;
  private box: HTMLElement | null = null;
  private timer: ReturnType<typeof setInterval> | null = null;

  constructor(
    private send: (msg: LinhThuRequest) => boolean,
    private doc: Document = document,
    private clock: () => number = Date.now,
    private kinds: readonly LinhThuDef[] = LINH_THU,
  ) {}

  on(raw: unknown): void {
    const view = parseLinhThuView(raw);
    if (!view) return;
    this.view = view;
    live = true;
    this.skew = view.now - this.clock();
    this.mountButton();
    this.render();
  }

  /** Túi đồ đổi (tin `inv`): để biết còn trứng / thức ăn nào. */
  onInv(slots: Inventory): void {
    this.bag.clear();
    for (const s of slots) if (s) this.bag.set(s.itemId, (this.bag.get(s.itemId) ?? 0) + s.qty);
    this.render();
  }

  /** Đổi phòng / tắt cảnh: phòng mới phải trả lời lại thì nút mới hiện. Túi giữ nguyên tới tin `inv` kế. */
  reset(): void {
    this.close();
    this.button?.remove();
    this.doc.body.classList.remove("linh-thu-on");
    this.button = null;
    this.view = null;
    live = false;
  }

  open(): void {
    if (this.box) return;
    this.send({ op: "state" });
    const box = this.make("section", "dong-phu-box linh-thu-box");
    box.setAttribute("role", "dialog");
    box.setAttribute("aria-label", "Linh thú");
    box.tabIndex = -1;
    box.addEventListener("keydown", (e) => {
      if (e.key !== "Escape") return;
      e.stopPropagation();
      this.close();
    });
    this.doc.body.append(box);
    this.box = box;
    this.timer = setInterval(() => this.render(), 15_000);
    this.render();
    box.focus({ preventScroll: true });
  }

  close(): void {
    if (this.timer !== null) clearInterval(this.timer);
    this.timer = null;
    this.box?.remove();
    this.box = null;
  }

  private make<K extends keyof HTMLElementTagNameMap>(tag: K, cls: string, text?: string) {
    const n = this.doc.createElement(tag);
    n.className = cls;
    if (text !== undefined) n.textContent = text;
    return n;
  }

  /** Icon trứng của loài (chữ bên cạnh đã nêu tên nên `alt` rỗng). */
  private icon(def: LinhThuDef): HTMLElement {
    const img = this.make("img", "dong-phu-ico");
    img.src = `/assets/items/${def.eggItemId}.png`;
    img.alt = "";
    return img;
  }

  private action(label: string, msg: LinhThuRequest): HTMLButtonElement {
    const b = this.make("button", "dong-phu-act", label);
    b.type = "button";
    b.onclick = () => void this.send(msg);
    return b;
  }

  private mountButton(): void {
    if (this.button) return;
    const host = this.doc.getElementById("hud-menu-items");
    if (!host) return;
    const b = this.make("button", "hud-btn");
    b.type = "button";
    b.id = "btn-linh-thu";
    b.title = "Linh thú";
    b.setAttribute("aria-label", "Linh thú: ấp trứng và chăm sóc");
    const ico = this.make("span", "ico");
    // hằng, không nối dữ liệu động; hình là symbol `i-linhthu` (dấu chân) trong index.html
    ico.innerHTML = '<svg aria-hidden="true" focusable="false"><use href="#i-linhthu" /></svg>';
    b.append(ico, this.make("small", "", "Linh thú"));
    b.onclick = () => (this.box ? this.close() : this.open());
    host.append(b);
    this.button = b;
    this.doc.body.classList.add("linh-thu-on");
  }

  private render(): void {
    const { box, view } = this;
    if (!box || !view) return;
    const head = this.make("div", "dong-phu-head");
    const x = this.make("button", "dong-phu-close", "✕");
    x.type = "button";
    x.setAttribute("aria-label", "Đóng linh thú");
    x.onclick = () => this.close();
    head.append(this.make("h3", "dong-phu-title", "Linh thú"), x);
    const body = this.make("div", "dong-phu-body");
    body.append(this.make("p", "", `Còn cho ăn được ${view.feedLeft} lần hôm nay.`));
    for (const pet of view.pets) {
      const def = this.kinds.find((d) => d.id === pet.id);
      if (def) body.append(this.petRow(def, pet, view));
    }
    body.append(...this.eggRows(view));
    // Vẽ lại (nhịp đếm ngược) không được làm rơi focus bàn phím khỏi bảng
    const hadFocus = box.contains(this.doc.activeElement);
    box.replaceChildren(head, body);
    if (hadFocus) box.focus({ preventScroll: true });
  }

  private petRow(
    def: LinhThuDef,
    pet: LinhThuView["pets"][number],
    view: LinhThuView,
  ): HTMLElement {
    const row = this.make("div", "dong-phu-plot");
    const max = pet.level >= LINH_THU_LEVEL_MAX;
    const exp = max ? "" : ` (${pet.exp}/${LINH_THU_LEVEL_EXP[pet.level]} lần ăn)`;
    const active = view.active === pet.id;
    row.append(
      this.icon(def),
      this.make(
        "span",
        "dong-phu-name",
        `${def.name}, cấp ${pet.level}${exp}${active ? ", đang theo" : ""}: ${linhThuPerkText(def, pet.level)}`,
      ),
      this.action(active ? "Cất" : "Cho theo", { op: "follow", id: active ? null : pet.id }),
    );
    if (!max && view.feedLeft > 0) {
      const food = ITEM_BY_ID[def.feedItemId]?.name ?? "thức ăn";
      const have = this.bag.get(def.feedItemId) ?? 0;
      const b = this.action(`Cho ăn ${food} (có ${have})`, { op: "feed", id: pet.id });
      b.disabled = have <= 0;
      row.append(b);
    }
    return row;
  }

  private eggRows(view: LinhThuView): HTMLElement[] {
    if (view.egg) {
      const def = this.kinds.find((d) => d.id === view.egg!.id);
      if (!def) return [];
      const row = this.make("div", "dong-phu-plot");
      const left = view.egg.hatchAt - (this.clock() + this.skew);
      const state = left > 0 ? `còn ${dongPhuWait(left)}` : "đã nở";
      row.append(
        this.icon(def),
        this.make("span", "dong-phu-name", `Đang ấp ${def.name}, ${state}`),
      );
      if (left <= 0) row.append(this.action("Đón", { op: "claim" }));
      return [row];
    }
    const owned = new Set(view.pets.map((p) => p.id));
    const ready = this.kinds.filter(
      (d) => !owned.has(d.id) && (this.bag.get(d.eggItemId) ?? 0) > 0,
    );
    if (!ready.length)
      return view.pets.length === this.kinds.length
        ? []
        : [this.make("p", "", "Chưa có trứng linh thú trong túi để ấp.")];
    return ready.map((def) => {
      const row = this.make("div", "dong-phu-plot");
      row.append(
        this.icon(def),
        this.make("span", "dong-phu-name", `${def.name}: ${def.desc}`),
        this.action(`Ấp (${def.hatchHours} giờ)`, { op: "hatch", id: def.id }),
      );
      return row;
    });
  }
}
