// Bảng ĐỘNG PHỦ (mục 121 B3; hợp đồng `shared/src/dong-phu.ts`). Máy chủ quyết định mọi kết quả: client chỉ gửi ý định và vẽ view.
// Cờ `DONG_PHU` tắt thì máy chủ không trả lời `state`, nút trong menu không bao giờ hiện.
import {
  DONG_PHU_PLOTS,
  DONG_PHU_PRICE,
  ITEM_BY_ID,
  LINH_DUOC,
  type DongPhuRequest,
  type DongPhuView,
} from "@tien-gioi/shared";

/** Làm sạch tin `dongPhu` (không tin kiểu): sai dạng -> `null`. */
export function parseDongPhuView(raw: unknown): DongPhuView | null {
  if (raw === null || typeof raw !== "object") return null;
  const r = raw as Record<string, unknown>;
  if (typeof r.owned !== "boolean" || !Array.isArray(r.plots)) return null;
  if (!Number.isFinite(r.harvestLeft) || !Number.isFinite(r.now)) return null;
  const plots = r.plots.slice(0, DONG_PHU_PLOTS).map((p: unknown) => {
    const q = p as { herbId?: unknown; ripeAt?: unknown } | null;
    return q && typeof q.herbId === "string" && Number.isFinite(q.ripeAt)
      ? { herbId: q.herbId, ripeAt: q.ripeAt as number }
      : null;
  });
  return { owned: r.owned, plots, harvestLeft: r.harvestLeft as number, now: r.now as number };
}

/** "2 giờ 05 phút", "3 phút", dưới một phút thì "1 phút" (không hiện 0 khi còn phải chờ). */
export function dongPhuWait(ms: number): string {
  const min = Math.max(1, Math.ceil(ms / 60_000));
  const h = Math.floor(min / 60);
  const m = min % 60;
  return h > 0 ? `${h} giờ ${String(m).padStart(2, "0")} phút` : `${m} phút`;
}

export function herbName(herbId: string): string {
  const def = LINH_DUOC.find((h) => h.id === herbId);
  return (def && ITEM_BY_ID[def.itemId]?.name) || "Linh dược";
}

/** Góc trên trái của bốn luống trong cảnh phòng 320x224 (px; khớp `BAY` ở `scripts/canh-quan/vung/dong-phu.mjs`, test canh). */
const PLOT_XY = [
  [48, 80],
  [96, 80],
  [48, 128],
  [96, 128],
] as const;
const PLOT_PX = 32;

/** Khung của `luong.png`: 0 luống trống, 1-4 đang mọc, 5-8 đã chín (thứ tự `LINH_DUOC`). Loài lạ vẽ như luống trống. */
export function plotFrame(plot: DongPhuView["plots"][number] | undefined, now: number): number {
  const kind = plot ? LINH_DUOC.findIndex((h) => h.id === plot.herbId) : -1;
  if (!plot || kind < 0) return 0;
  return 1 + kind + (plot.ripeAt > now ? 0 : LINH_DUOC.length);
}

/** Máy chủ của phòng hiện tại đã trả view (tức cờ `DONG_PHU` bật). */
let live = false;

/** Công thức chỉ dùng thảo dược trồng được thì ẩn khi động phủ chưa bật: chưa có cách nào kiếm nguyên liệu. */
export function dongPhuRecipeHidden(inputs: readonly { itemId: string }[]): boolean {
  return !live && inputs.every((i) => LINH_DUOC.some((h) => h.itemId === i.itemId));
}

export class DongPhuPanel {
  private view: DongPhuView | null = null;
  /** Giờ máy chủ trừ giờ máy này, đo lúc nhận view. */
  private skew = 0;
  private button: HTMLButtonElement | null = null;
  private box: HTMLElement | null = null;
  /** Phần cuộn được và cảnh phòng của lần mở này (cảnh giữ nguyên phần tử qua các lần vẽ lại để hình không nháy). */
  private body: HTMLElement | null = null;
  private scene: { root: HTMLElement; plots: HTMLElement[] } | null = null;
  private timer: ReturnType<typeof setInterval> | null = null;

  constructor(
    private send: (msg: DongPhuRequest) => boolean,
    private doc: Document = document,
    private clock: () => number = Date.now,
  ) {}

  on(raw: unknown): void {
    const view = parseDongPhuView(raw);
    if (!view) return;
    this.view = view;
    live = true;
    this.skew = view.now - this.clock();
    this.mountButton();
    this.render();
  }

  /** Đổi phòng / tắt cảnh: phòng mới phải trả lời lại thì nút mới hiện. */
  reset(): void {
    this.close();
    this.button?.remove();
    this.doc.body.classList.remove("dong-phu-on");
    this.button = null;
    this.view = null;
    live = false;
  }

  open(): void {
    if (this.box) return;
    this.send({ op: "state" });
    const box = this.doc.createElement("section");
    box.className = "dong-phu-box";
    box.setAttribute("role", "dialog");
    box.setAttribute("aria-label", "Động phủ");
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
    this.box = this.body = this.scene = null;
  }

  private make<K extends keyof HTMLElementTagNameMap>(tag: K, cls: string, text?: string) {
    const n = this.doc.createElement(tag);
    n.className = cls;
    if (text !== undefined) n.textContent = text;
    return n;
  }

  /** Icon vật phẩm của linh dược (24x24, chữ bên cạnh đã nêu tên nên `alt` rỗng). */
  private herbIcon(herbId: string): HTMLElement[] {
    const def = LINH_DUOC.find((h) => h.id === herbId);
    if (!def) return [];
    const img = this.make("img", "dong-phu-ico");
    img.src = `/assets/items/${def.itemId}.png`;
    img.alt = "";
    return [img];
  }

  private action(label: string, msg: DongPhuRequest, herbId = ""): HTMLButtonElement {
    const icon = this.herbIcon(herbId);
    const b = this.make("button", "dong-phu-act", icon.length ? undefined : label);
    if (icon.length) b.append(...icon, this.make("span", "", label));
    b.type = "button";
    b.onclick = () => void this.send(msg);
    return b;
  }

  /** Cảnh phòng nhìn từ trên, bốn luống đúng trạng thái. Chỉ để ngắm: chữ và nút bên dưới nêu đủ. */
  private roomScene(view: DongPhuView, now: number): HTMLElement {
    if (!this.scene) {
      const root = this.make("div", "dong-phu-canh");
      root.setAttribute("aria-hidden", "true");
      const room = this.make("div", "dong-phu-phong");
      const img = this.make("img", "");
      img.src = "/assets/dong-phu/phong.png";
      img.alt = "";
      img.onerror = () => void (root.hidden = true); // thiếu hình: bảng chữ vẫn đủ dùng
      const plots = PLOT_XY.map(([x, y]) => {
        const n = this.make("i", "dong-phu-luong");
        n.style.left = `${x}px`;
        n.style.top = `${y}px`;
        return n;
      });
      room.append(img, ...plots);
      root.append(room);
      this.scene = { root, plots };
    }
    this.scene.plots.forEach((n, i) => {
      n.style.backgroundPosition = `${-PLOT_PX * plotFrame(view.plots[i], now)}px 0px`;
    });
    return this.scene.root;
  }

  private mountButton(): void {
    if (this.button) return;
    const host = this.doc.getElementById("hud-menu-items");
    if (!host) return;
    const b = this.make("button", "hud-btn");
    b.type = "button";
    b.id = "btn-dong-phu";
    b.title = "Động phủ";
    b.setAttribute("aria-label", "Động phủ: trồng linh dược");
    const ico = this.make("span", "ico");
    // hằng, không nối dữ liệu động; hình là symbol `i-dongphu` (núi có cửa hang) trong index.html
    ico.innerHTML = '<svg aria-hidden="true" focusable="false"><use href="#i-dongphu" /></svg>';
    b.append(ico, this.make("small", "", "Động phủ"));
    b.onclick = () => (this.box ? this.close() : this.open());
    host.append(b);
    this.button = b;
    this.doc.body.classList.add("dong-phu-on"); // CSS: menu 9 nút xếp như `final-choice-on` (style.css)
  }

  private render(): void {
    const { box, view } = this;
    if (!box || !view) return;
    const head = this.make("div", "dong-phu-head");
    const x = this.make("button", "dong-phu-close", "✕");
    x.type = "button";
    x.setAttribute("aria-label", "Đóng động phủ");
    x.onclick = () => this.close();
    head.append(this.make("h3", "dong-phu-title", "Động phủ"), x);
    const body = this.make("div", "dong-phu-body");
    if (!view.owned) {
      body.append(
        this.make("p", "", `Về trấn và đạt Trúc Cơ để mở. Phí mở: ${DONG_PHU_PRICE} Linh thạch.`),
        this.action("Mở động phủ", { op: "open" }),
      );
    } else {
      const now = this.clock() + this.skew;
      body.append(
        this.roomScene(view, now),
        this.make("p", "", `Còn thu được ${view.harvestLeft} luống hôm nay.`),
      );
      view.plots.forEach((plot, i) => body.append(this.plotRow(i, plot, now)));
    }
    // Vẽ lại (nhịp đếm ngược) không được làm rơi focus bàn phím khỏi bảng
    const hadFocus = box.contains(this.doc.activeElement);
    const scrolled = this.body?.scrollTop ?? 0;
    box.replaceChildren(head, body);
    this.body = body;
    body.scrollTop = scrolled; // cũng không được kéo người đang xem luống dưới về đầu bảng
    if (hadFocus) box.focus({ preventScroll: true });
  }

  private plotRow(i: number, plot: DongPhuView["plots"][number], now: number): HTMLElement {
    const row = this.make("div", "dong-phu-plot");
    if (!plot) {
      row.append(this.make("span", "dong-phu-name", `Luống ${i + 1}: trống`));
      const seeds = this.make("div", "dong-phu-seeds");
      for (const h of LINH_DUOC)
        seeds.append(
          this.action(
            `${herbName(h.id)} (${h.seedCost} LT, ${h.growHours} giờ)`,
            { op: "plant", plot: i, herbId: h.id },
            h.id,
          ),
        );
      row.append(seeds);
      return row;
    }
    const left = plot.ripeAt - now;
    const state = left > 0 ? `còn ${dongPhuWait(left)}` : "đã chín";
    row.append(
      ...this.herbIcon(plot.herbId),
      this.make("span", "dong-phu-name", `Luống ${i + 1}: ${herbName(plot.herbId)}, ${state}`),
    );
    if (left <= 0) row.append(this.action("Thu", { op: "harvest", plot: i }));
    return row;
  }
}
