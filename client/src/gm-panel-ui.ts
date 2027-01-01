// Bảng nút GM (QUYET_DINH_M3 mục 141, #3707): chip "GM · Bất tử TẮT" trong cột HUD trái (nằm trong dòng chảy, không đè bảng nào) mở một bảng nổi bấm được trên điện thoại
// (dọc và ngang): hàng nhanh (bất tử, hồi đầy, học hết chiêu, chụp lại / trả về) + các nhóm gập lại (nhân vật, đồ, đi tới, bí cảnh & tháp, gọi, nhiệm vụ).
// CHỈ hiện khi máy chủ gửi `gmState` (tin riêng cho GM). Ẩn bảng KHÔNG phải bảo mật: máy chủ kiểm quyền ở từng lệnh, client không tự suy ra quyền.
// Lệnh gõ `/gm ...` đi qua ô chat sẵn có (máy chủ xử lý): không có mã riêng ở đây. Lệnh đổi mạnh (đặt cảnh giới, trả về bản chụp) bấm hai lần.
import { ITEMS, type GmCommand, type GmStateMsg } from "@tien-gioi/shared";
import {
  GM_COIN_PRESETS,
  GM_CONFIRM_MS,
  GM_CONFIRM_OPS,
  GmConfirm,
  gmChipText,
  gmCmd,
  gmCosmeticOptions,
  gmDungeonOptions,
  gmKyNgoOptions,
  gmMapOptions,
  gmMonsterOptions,
  gmQuestOptions,
  gmRealmOptions,
  gmTierOptions,
  gmTowerOptions,
  parseGmResult,
  parseGmState,
  type GmOption,
  type GmPlaceKind,
} from "./gm-model";

const ARMED_TEXT = "Bấm lại để xác nhận";

export class GmPanel {
  private state: GmStateMsg | null = null;
  private chip: HTMLElement | null = null;
  private box: HTMLElement | null = null;
  private resultEl: HTMLElement | null = null;
  private godBtn: HTMLButtonElement | null = null;
  private restoreBtn: HTMLButtonElement | null = null;
  private readonly confirm = new GmConfirm();
  /** Nút đang chờ xác nhận + chữ gốc (để trả lại khi hết hạn / bấm nút khác) */
  private armed: { btn: HTMLElement; label: string } | null = null;

  /** `send` trả `false` khi tin chưa đi (đang nối lại). `host` lấy lười (cột HUD có thể chưa dựng). */
  constructor(
    private readonly send: (cmd: GmCommand) => boolean,
    private readonly doc: Document = document,
    private readonly host: () => HTMLElement | null = () => document.getElementById("hud-col-left"),
    private readonly now: () => number = () => performance.now(),
    private readonly later: (fn: () => void, ms: number) => unknown = (fn, ms) =>
      setTimeout(fn, ms),
  ) {}

  /** Tin `gmState`: lần đầu hiện chip; các lần sau cập nhật trạng thái bất tử / bản chụp. Tin sai dạng bị bỏ (bảng không hiện). */
  onState(raw: unknown): void {
    const s = parseGmState(raw);
    if (!s) return;
    this.state = s;
    if (!this.chip && !this.buildChip()) return;
    this.chip!.textContent = gmChipText(s);
    this.chip!.classList.toggle("gm-god-on", s.god);
    this.chip!.setAttribute("aria-pressed", String(!!this.box && !this.box.hidden));
    this.syncQuick();
  }

  /** Tin `gmResult`: chữ kết quả của lệnh gần nhất (xanh / đỏ). */
  onResult(raw: unknown): void {
    const r = parseGmResult(raw);
    if (r) this.say(r.ok, r.text);
  }

  /** Vào phòng mới / đóng cảnh: gỡ hết (máy chủ gửi lại `gmState` nếu vẫn là GM). */
  reset(): void {
    this.box?.remove();
    this.chip?.remove();
    this.box = this.chip = this.resultEl = this.godBtn = this.restoreBtn = null;
    this.state = null;
    this.disarm();
    this.confirm.reset();
  }

  isOpen(): boolean {
    return !!this.box && !this.box.hidden;
  }

  toggle(): void {
    if (this.isOpen()) this.close();
    else this.open();
  }

  open(): void {
    if (!this.state) return;
    if (!this.box) this.buildBox();
    this.box!.hidden = false;
    this.chip?.setAttribute("aria-pressed", "true");
    this.syncQuick();
  }

  close(): void {
    if (this.box) this.box.hidden = true;
    this.disarm();
    this.confirm.reset();
    this.chip?.setAttribute("aria-pressed", "false");
  }

  /* ---------- dựng DOM ---------- */

  private make<K extends keyof HTMLElementTagNameMap>(
    tag: K,
    cls = "",
    text?: string,
  ): HTMLElementTagNameMap[K] {
    const n = this.doc.createElement(tag);
    if (cls) n.className = cls;
    if (text !== undefined) n.textContent = text;
    return n;
  }

  private buildChip(): boolean {
    const host = this.host();
    if (!host) return false;
    const b = this.make("button", "gm-chip");
    b.type = "button";
    b.title = "Bảng GM để thử game";
    b.setAttribute("aria-haspopup", "dialog");
    b.onclick = () => this.toggle();
    host.append(b);
    this.chip = b;
    return true;
  }

  private button(
    label: string,
    onclick: (btn: HTMLButtonElement) => void,
    cls = "",
  ): HTMLButtonElement {
    const b = this.make("button", `gm-btn ${cls}`.trim(), label);
    b.type = "button";
    b.onclick = () => onclick(b);
    return b;
  }

  private select(options: readonly GmOption[], label: string): HTMLSelectElement {
    const s = this.make("select", "gm-sel");
    s.setAttribute("aria-label", label);
    for (const o of options) {
      const e = this.make("option", "", o.label);
      e.value = o.value;
      s.append(e);
    }
    return s;
  }

  private input(label: string, placeholder: string, numeric = false): HTMLInputElement {
    const i = this.make("input", "gm-in");
    i.type = "text";
    i.placeholder = placeholder;
    i.setAttribute("aria-label", label);
    i.autocomplete = "off";
    i.setAttribute("autocapitalize", "off");
    i.spellcheck = false;
    if (numeric) i.inputMode = "numeric";
    return i;
  }

  private row(...kids: HTMLElement[]): HTMLElement {
    const r = this.make("div", "gm-row");
    r.append(...kids);
    return r;
  }

  private group(title: string, ...rows: HTMLElement[]): HTMLElement {
    const d = this.make("details", "gm-group");
    d.append(this.make("summary", "gm-sum", title), ...rows);
    return d;
  }

  /**
   * Bấm một nút hành động: lệnh sai dạng -> báo lỗi; lệnh mạnh -> hai lần bấm CÙNG lệnh (khoá gồm cả giá trị đang chọn: đổi ô chọn giữa hai lần bấm thì phải xác nhận lại);
   * bấm nút khác xen giữa thì bỏ lượt chờ; rồi gửi.
   */
  private fire(cmd: GmCommand | null, btn: HTMLElement, key: string): void {
    if (!cmd) {
      this.say(false, "Nhập thiếu hoặc sai giá trị.");
      return;
    }
    if (GM_CONFIRM_OPS.has(cmd.op)) {
      if (!this.confirm.press(`${key}:${JSON.stringify(cmd)}`, this.now())) {
        this.arm(btn);
        return;
      }
    } else {
      this.confirm.reset();
    }
    this.disarm();
    if (!this.send(cmd)) this.say(false, "Đang nối lại, thử lại sau.");
  }

  private arm(btn: HTMLElement): void {
    this.disarm();
    this.armed = { btn, label: btn.textContent ?? "" };
    btn.textContent = ARMED_TEXT;
    btn.classList.add("gm-armed");
    const mine = this.armed;
    this.later(() => {
      if (this.armed === mine) this.disarm();
    }, GM_CONFIRM_MS);
  }

  private disarm(): void {
    if (!this.armed) return;
    this.armed.btn.textContent = this.armed.label;
    this.armed.btn.classList.remove("gm-armed");
    this.armed = null;
  }

  private say(ok: boolean, text: string): void {
    if (!this.resultEl) return;
    this.resultEl.textContent = text;
    this.resultEl.classList.toggle("gm-ok", ok);
    this.resultEl.classList.toggle("gm-bad", !ok);
  }

  /** Trạng thái phụ thuộc `gmState`: nhãn bất tử, nút trả về (chỉ bấm được khi có bản chụp). */
  private syncQuick(): void {
    const s = this.state;
    if (!s) return;
    if (this.godBtn) {
      this.godBtn.textContent = `Bất tử: ${s.god ? "BẬT" : "TẮT"}`;
      this.godBtn.setAttribute("aria-pressed", String(s.god));
      this.godBtn.classList.toggle("gm-god-on", s.god);
    }
    if (this.restoreBtn) this.restoreBtn.disabled = !s.snapshot;
  }

  private buildBox(): void {
    const box = this.make("section", "gm-box");
    box.setAttribute("role", "dialog");
    box.setAttribute("aria-label", "Bảng GM");
    box.setAttribute("data-giu-phim", ""); // phím thuộc về bảng: gõ chữ trong ô chọn / ô nhập không kích phím tắt hay di chuyển của game (a11y.isTypingElement)
    box.tabIndex = -1;
    box.onkeydown = (e) => {
      if (e.key === "Escape") this.close();
    };

    const head = this.make("div", "gm-head");
    const x = this.button("✕", () => this.close(), "gm-close");
    x.setAttribute("aria-label", "Đóng bảng GM");
    head.append(this.make("h3", "gm-title", "GM để thử game"), x);

    // Hàng nhanh: luôn thấy, không phải mở nhóm
    this.godBtn = this.button(
      "Bất tử: TẮT",
      () => this.fire(gmCmd.god(!this.state?.god), this.godBtn!, "god"),
      "gm-god",
    );
    this.restoreBtn = this.button("Trả về bản chụp", (b) =>
      this.fire(gmCmd.simple("restore"), b, "restore"),
    );
    const quick = this.row(
      this.godBtn,
      this.button("Hồi đầy", (b) => this.fire(gmCmd.simple("heal"), b, "heal")),
      this.button("Học hết chiêu", (b) => this.fire(gmCmd.simple("skills"), b, "skills")),
      this.button("Chụp lại", (b) => this.fire(gmCmd.simple("snapshot"), b, "snapshot")),
      this.restoreBtn,
    );
    quick.classList.add("gm-quick");
    this.resultEl = this.make("p", "gm-result");
    this.resultEl.setAttribute("role", "status");
    this.resultEl.setAttribute("aria-live", "polite");

    const body = this.make("div", "gm-body");
    body.append(
      this.groupCharacter(),
      this.groupItems(),
      this.groupGoto(),
      this.groupInstances(),
      this.groupSummon(),
      this.groupQuest(),
    );
    body.prepend(quick); // hàng nhanh cuộn cùng thân bảng; dòng kết quả đứng yên dưới tiêu đề để luôn thấy
    box.append(head, this.resultEl, body);
    this.doc.body.append(box);
    this.box = box;
  }

  private groupCharacter(): HTMLElement {
    const realm = this.select(gmRealmOptions(), "Cảnh giới");
    const tier = this.select(gmTierOptions(0), "Bậc");
    realm.onchange = () => {
      tier.replaceChildren(
        ...gmTierOptions(Number(realm.value)).map((o) => {
          const e = this.make("option", "", o.label);
          e.value = o.value;
          return e;
        }),
      );
    };
    const exp = this.input("Tu vi (để trống: mặc định)", "Tu vi (tuỳ chọn)", true);
    const setRealm = this.button("Đặt cảnh giới", (b) =>
      this.fire(gmCmd.realm(realm.value, tier.value, exp.value), b, "realm"),
    );
    const coin = this.select(
      GM_COIN_PRESETS.map((n) => ({ value: String(n), label: n.toLocaleString("vi-VN") })),
      "Số Linh thạch",
    );
    return this.group(
      "Nhân vật",
      this.row(realm, tier, exp, setRealm),
      this.row(
        coin,
        this.button("Cấp Linh thạch", (b) => this.fire(gmCmd.coin(coin.value), b, "coin")),
      ),
    );
  }

  private groupItems(): HTMLElement {
    const item = this.input("Mã vật phẩm", "Mã vật phẩm");
    const list = this.make("datalist");
    list.id = "gm-item-list";
    item.setAttribute("list", list.id);
    // Danh sách gợi ý nạp lười lần đầu bấm vào ô (cả nghìn mục, không dựng khi chưa cần)
    item.addEventListener(
      "focus",
      () => {
        if (list.childElementCount > 0) return;
        for (const it of ITEMS) {
          const o = this.make("option", "", it.name);
          o.value = it.id;
          list.append(o);
        }
      },
      { once: true },
    );
    const qty = this.input("Số lượng", "SL (1)", true);
    const cos = this.select(gmCosmeticOptions(), "Ngoại trang");
    return this.group(
      "Đồ và ngoại trang",
      this.row(
        item,
        qty,
        this.button("Cho đồ", (b) => this.fire(gmCmd.give(item.value, qty.value), b, "give")),
        list,
      ),
      this.row(
        cos,
        this.button("Cho ngoại trang", (b) => this.fire(gmCmd.cosmetic(cos.value), b, "cosmetic")),
      ),
    );
  }

  private groupGoto(): HTMLElement {
    const map = this.select(gmMapOptions(), "Bản đồ");
    const kind = this.select(
      [
        { value: "town", label: "Chỗ vào (trấn)" },
        { value: "point", label: "Toạ độ" },
        { value: "npc", label: "NPC" },
        { value: "boss", label: "Trùm" },
        { value: "portal", label: "Cổng" },
      ],
      "Tới chỗ",
    );
    const a = this.input("Mã hoặc x", "Mã");
    const b = this.input("y", "y", true);
    const sync = () => {
      a.hidden = kind.value === "town";
      b.hidden = kind.value !== "point";
      a.placeholder = kind.value === "point" ? "x" : "Mã";
      a.inputMode = kind.value === "point" ? "numeric" : "text";
    };
    kind.onchange = sync;
    sync();
    return this.group(
      "Đi tới",
      this.row(
        map,
        kind,
        a,
        b,
        this.button("Đi", (btn) =>
          this.fire(
            gmCmd.goto(map.value, kind.value as GmPlaceKind, a.value, b.value),
            btn,
            "goto",
          ),
        ),
      ),
    );
  }

  private groupInstances(): HTMLElement {
    const dun = this.select(gmDungeonOptions(), "Bí cảnh");
    const tower = this.select(gmTowerOptions(), "Thủ môn tháp");
    const floor = this.input("Tầng tháp", "Tầng (1-40)", true);
    return this.group(
      "Bí cảnh và tháp",
      this.row(
        dun,
        this.button("Vào bí cảnh", (b) => this.fire(gmCmd.dungeon(dun.value), b, "dungeon")),
      ),
      this.row(
        tower,
        floor,
        this.button("Vào tháp", (b) =>
          this.fire(gmCmd.tower(tower.value, floor.value), b, "tower"),
        ),
      ),
    );
  }

  private groupSummon(): HTMLElement {
    const mon = this.select(gmMonsterOptions(), "Quái");
    const count = this.input("Số con", "SL (1)", true);
    const ky = this.select(
      [{ value: "", label: "Kỳ ngộ ngẫu nhiên" }, ...gmKyNgoOptions()],
      "Kỳ ngộ",
    );
    return this.group(
      "Gọi",
      this.row(
        mon,
        count,
        this.button("Gọi quái", (b) => this.fire(gmCmd.spawn(mon.value, count.value), b, "spawn")),
      ),
      this.row(
        ky,
        this.button("Gọi kỳ ngộ", (b) => this.fire(gmCmd.kyngo(ky.value), b, "kyngo")),
      ),
      this.row(
        this.button("Gọi chặn đường", (b) => this.fire(gmCmd.simple("ambush"), b, "ambush")),
      ),
    );
  }

  private groupQuest(): HTMLElement {
    const q = this.select(gmQuestOptions(), "Nhiệm vụ");
    return this.group(
      "Nhiệm vụ",
      this.row(
        this.button("Xong bước đang làm", (b) =>
          this.fire(gmCmd.simple("questStep"), b, "questStep"),
        ),
      ),
      this.row(
        q,
        this.button("Nhảy tới", (b) => this.fire(gmCmd.questJump(q.value), b, "questJump")),
      ),
    );
  }
}
