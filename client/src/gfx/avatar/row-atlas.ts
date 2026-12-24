/**
 * Xếp HÀNG hoạt ảnh vào TRANG atlas dùng chung (mục 81, L2 / #1999, `docs/THIET_KE_NGOAI_HINH.md` mục 7).
 *
 * Bộ ghép lớp không tạo một texture riêng mỗi người (50 texture riêng phá ngân sách draw call bậc Thấp): mọi hàng đã ghép
 * (một trạng thái x một hướng = `n` khung liền nhau) được xếp vào vài trang canvas cùng cỡ. Tệp này chỉ lo CHỖ ĐẶT và THU HỒI
 * (hàm thuần, test không cần Phaser / canvas); việc vẽ, `texture.add`, `anims.create` / `remove`, `refresh()` (mỗi khung tối đa
 * MỘT trang, Phaser 3.90 tải lại cả trang bằng `texImage2D`) nằm ở lớp Phaser dùng module này.
 *
 * - **Lưới ô:** trang chia thành `cols x lines` ô, mỗi ô đúng MỘT khung (`cellW x cellH`). Mọi hàng cao đúng một ô và rộng `cells`
 *   ô liền nhau trên cùng một dòng. Độ rộng hàng chỉ nhận vài giá trị rời rạc (2, 4, 5, 6 khung) nên bị phân mảnh rất ít; kích
 *   thước khung là THAM SỐ (`AVATAR_FRAME` ở `shared/`, đã chốt 40x52 ở mục 89), không có số cứng ở đây.
 * - **Đếm tham chiếu:** `acquire` tăng, `release` giảm. Hàng còn tham chiếu (người đang trong vùng nhìn dùng nó) KHÔNG BAO GIỜ bị
 *   gỡ. Hàng hết tham chiếu vẫn nằm lại làm bộ nhớ đệm cho tới khi cần chỗ (LRU) hoặc quá hạn (`trim`).
 * - **Hết chỗ:** thêm trang (tới `maxPages`) trước, rồi mới gỡ hàng không ai dùng, ÍT MỚI NHẤT trước: chọn đoạn ô mà tập hàng phải
 *   gỡ có "lần dùng gần nhất" CŨ nhất (rồi ít hàng nhất). Không đủ chỗ dù gỡ hết hàng rảnh thì trả `null` và KHÔNG đổi gì
 *   (nguyên tử: bên gọi dùng bản rút gọn / bản dựng sẵn, không phải dọn hậu quả).
 * - Giờ (`now`) do bên gọi đưa vào (đồng hồ cảnh), nên test tất định.
 */

export interface RowAtlasOptions {
  /** Kích thước MỘT khung (px). */
  cellW: number;
  cellH: number;
  /** Kích thước một trang (px); số ô mỗi chiều = phần nguyên của `page / cell`. */
  pageW: number;
  pageH: number;
  /** Số trang tối đa (ngân sách theo bậc chất lượng). */
  maxPages: number;
}

/** Chỗ của một hàng: toạ độ ô và toạ độ px trong trang. */
export interface RowSlot {
  page: number;
  line: number;
  col: number;
  cells: number;
  x: number;
  y: number;
  w: number;
  h: number;
}

interface Entry {
  key: string;
  slot: RowSlot;
  refs: number;
  lastUse: number;
}

export interface AcquireResult {
  slot: RowSlot;
  /** Chỗ mới cấp (bên gọi phải ghép hàng vào đó); `false` = hàng đã có sẵn, dùng lại. */
  fresh: boolean;
  /** Khoá các hàng đã bị gỡ để lấy chỗ: bên gọi gỡ khung / hoạt ảnh tương ứng. */
  evicted: string[];
}

export interface RowAtlasStats {
  pages: number;
  rows: number;
  /** Số hàng đang được tham chiếu (không gỡ được). */
  pinned: number;
  cellsUsed: number;
  cellsTotal: number;
}

type Page = (Entry | null)[][]; // [dòng][cột]

export class RowAtlas {
  readonly cols: number;
  readonly lines: number;
  private readonly cellW: number;
  private readonly cellH: number;
  private readonly maxPages: number;
  private readonly pages: Page[] = [];
  private readonly entries = new Map<string, Entry>();

  constructor(opts: RowAtlasOptions) {
    const { cellW, cellH, pageW, pageH, maxPages } = opts;
    if (![cellW, cellH, pageW, pageH].every((n) => Number.isFinite(n) && n > 0))
      throw new RangeError("RowAtlas: kích thước ô / trang phải là số dương hữu hạn");
    this.cols = Math.floor(pageW / cellW);
    this.lines = Math.floor(pageH / cellH);
    if (this.cols < 1 || this.lines < 1) throw new RangeError("RowAtlas: trang nhỏ hơn một ô");
    this.cellW = cellW;
    this.cellH = cellH;
    this.maxPages = Number.isInteger(maxPages) && maxPages > 0 ? maxPages : 0;
  }

  /** Số trang đang giữ (chỉ để đo: `AvatarController.stats`). */
  get pageCount(): number {
    return this.pages.length;
  }

  /** Số ô mỗi trang. */
  get cellsPerPage(): number {
    return this.cols * this.lines;
  }

  /**
   * Tỉ lệ ô ĐÃ DÙNG của trang CUỐI (0..1; 0 nếu chưa có trang nào). `acquire` chỉ thêm trang khi mọi trang hiện có không còn đoạn trống đủ liền nhau, nên trang cuối đầy dần
   * là dấu hiệu sắp phải tạo trang kế (`AvatarController` tạo trước ở khung rảnh, #2594). Duyệt lưới (vài trăm ô): chỉ gọi khi cần, không mỗi khung.
   */
  lastPageFill(): number {
    const page = this.pages[this.pages.length - 1];
    if (!page) return 0;
    let used = 0;
    for (const line of page) for (const c of line) if (c !== null) used++;
    return used / this.cellsPerPage;
  }

  has(key: string): boolean {
    return this.entries.has(key);
  }

  get(key: string): RowSlot | undefined {
    return this.entries.get(key)?.slot;
  }

  refsOf(key: string): number {
    return this.entries.get(key)?.refs ?? 0;
  }

  /**
   * Lấy chỗ cho hàng `key` rộng `cells` khung (tăng tham chiếu). Đã có thì dùng lại; hết chỗ mà không gỡ được gì thì `null`
   * (không đổi trạng thái). `cells` không phải số nguyên trong `[1, cols]` cũng `null`.
   * `canEvict` (tuỳ chọn, #2458): chỉ được gỡ hàng không ai dùng mà `canEvict(khoá)` cho phép; hàng khác (dù rảnh) chắn đoạn đó như hàng đang dùng.
   * Hàng "làm đẹp" (niệm chiêu) dùng nó để không đuổi hàng đi / đứng của người khác ra khỏi trang (gỡ rồi ghép lại là thứ làm giật).
   */
  acquire(
    key: string,
    cells: number,
    now: number,
    canEvict?: (key: string) => boolean,
  ): AcquireResult | null {
    const have = this.entries.get(key);
    if (have) {
      have.refs++;
      have.lastUse = now;
      return { slot: have.slot, fresh: false, evicted: [] };
    }
    if (!Number.isInteger(cells) || cells < 1 || cells > this.cols) return null;
    if (this.maxPages < 1) return null;

    // 1. chỗ trống sẵn trong các trang hiện có
    for (let p = 0; p < this.pages.length; p++) {
      const at = this.findFree(this.pages[p], cells);
      if (at) return this.place(key, p, at.line, at.col, cells, now, []);
    }
    // 2. thêm trang
    if (this.pages.length < this.maxPages) {
      this.pages.push(this.newPage());
      return this.place(key, this.pages.length - 1, 0, 0, cells, now, []);
    }
    // 3. gỡ hàng không ai dùng (ít mới nhất trước)
    const plan = this.planEviction(cells, canEvict);
    if (!plan) return null;
    const evicted: string[] = [];
    for (const e of plan.victims) {
      this.remove(e);
      evicted.push(e.key);
    }
    return this.place(key, plan.page, plan.line, plan.col, cells, now, evicted);
  }

  /**
   * Hàng chưa có `cells` khung có xin được chỗ KHÔNG? (chạy thử, không đổi gì): có ô trống liền nhau, hoặc còn thêm được trang, hoặc gỡ được hàng rảnh
   * (theo `canEvict` như `acquire`). Dùng để quyết định có NÊN xin hàng làm đẹp hay lùi về hàng sẵn có (#2458).
   */
  fits(cells: number, canEvict?: (key: string) => boolean): boolean {
    if (!Number.isInteger(cells) || cells < 1 || cells > this.cols) return false;
    if (this.maxPages < 1) return false;
    for (const page of this.pages) if (this.findFree(page, cells)) return true;
    if (this.pages.length < this.maxPages) return true;
    return this.planEviction(cells, canEvict) !== null;
  }

  /** Hết dùng một lần (người rời vùng nhìn, đổi đồ). Thừa / khoá lạ thì bỏ qua. */
  release(key: string): void {
    const e = this.entries.get(key);
    if (e && e.refs > 0) e.refs--;
  }

  /** Đánh dấu vừa dùng (hoạt ảnh đang phát) để LRU không gỡ nhầm. */
  touch(key: string, now: number): void {
    const e = this.entries.get(key);
    if (e) e.lastUse = now;
  }

  /** Gỡ hàng không ai dùng và quá `idleMs` kể từ lần dùng cuối. Trả khoá đã gỡ. */
  trim(now: number, idleMs: number): string[] {
    const out: string[] = [];
    for (const e of [...this.entries.values()]) {
      if (e.refs === 0 && now - e.lastUse > idleMs) {
        this.remove(e);
        out.push(e.key);
      }
    }
    return out;
  }

  /** Bỏ các trang TRỐNG ở cuối (chỉ số trang còn lại giữ nguyên). Trả chỉ số trang đã bỏ để bên gọi huỷ canvas. */
  shrink(): number[] {
    const dropped: number[] = [];
    while (this.pages.length > 0 && this.pageEmpty(this.pages[this.pages.length - 1])) {
      this.pages.pop();
      dropped.push(this.pages.length);
    }
    return dropped;
  }

  /** Gỡ hết (đổi bản đồ, mất ngữ cảnh GPU). Trả mọi khoá đã gỡ. */
  clear(): string[] {
    const keys = [...this.entries.keys()];
    this.entries.clear();
    this.pages.length = 0;
    return keys;
  }

  stats(): RowAtlasStats {
    let pinned = 0;
    let cellsUsed = 0;
    for (const e of this.entries.values()) {
      if (e.refs > 0) pinned++;
      cellsUsed += e.slot.cells;
    }
    return {
      pages: this.pages.length,
      rows: this.entries.size,
      pinned,
      cellsUsed,
      cellsTotal: this.pages.length * this.cellsPerPage,
    };
  }

  // ---------------------------------------------------------------- nội bộ

  private newPage(): Page {
    return Array.from({ length: this.lines }, () => new Array<Entry | null>(this.cols).fill(null));
  }

  private pageEmpty(page: Page): boolean {
    return page.every((line) => line.every((c) => c === null));
  }

  /** Đoạn `cells` ô trống LIỀN NHAU đầu tiên (dòng trước, cột nhỏ trước). */
  private findFree(page: Page, cells: number): { line: number; col: number } | null {
    for (let l = 0; l < this.lines; l++) {
      let run = 0;
      for (let c = 0; c < this.cols; c++) {
        run = page[l][c] === null ? run + 1 : 0;
        if (run === cells) return { line: l, col: c - cells + 1 };
      }
    }
    return null;
  }

  private place(
    key: string,
    page: number,
    line: number,
    col: number,
    cells: number,
    now: number,
    evicted: string[],
  ): AcquireResult {
    const slot: RowSlot = {
      page,
      line,
      col,
      cells,
      x: col * this.cellW,
      y: line * this.cellH,
      w: cells * this.cellW,
      h: this.cellH,
    };
    const e: Entry = { key, slot, refs: 1, lastUse: now };
    for (let c = col; c < col + cells; c++) this.pages[page][line][c] = e;
    this.entries.set(key, e);
    return { slot, fresh: true, evicted };
  }

  private remove(e: Entry): void {
    const { page, line, col, cells } = e.slot;
    for (let c = col; c < col + cells; c++) this.pages[page][line][c] = null;
    this.entries.delete(e.key);
  }

  /**
   * Chọn đoạn `cells` ô sẽ trống nếu gỡ các hàng KHÔNG AI DÙNG nằm trong đó. Ưu tiên đoạn mà hàng mới nhất bị gỡ là CŨ nhất,
   * rồi ít hàng bị gỡ hơn, rồi vị trí đầu tiên. `null` nếu hàng đang được dùng (hoặc hàng `canEvict` không cho gỡ) chắn mọi đoạn.
   */
  private planEviction(
    cells: number,
    canEvict?: (key: string) => boolean,
  ): { page: number; line: number; col: number; victims: Entry[] } | null {
    let best: { page: number; line: number; col: number; victims: Entry[]; newest: number } | null =
      null;
    for (let p = 0; p < this.pages.length; p++) {
      for (let l = 0; l < this.lines; l++) {
        const row = this.pages[p][l];
        for (let col = 0; col + cells <= this.cols; col++) {
          let ok = true;
          const victims = new Set<Entry>();
          for (let c = col; c < col + cells; c++) {
            const e = row[c];
            if (e === null) continue;
            if (e.refs > 0 || (canEvict !== undefined && !canEvict(e.key))) {
              ok = false; // hàng đang được dùng (hoặc không được phép gỡ) chắn đoạn này
              break;
            }
            victims.add(e);
          }
          if (!ok) continue;
          let newest = -Infinity;
          for (const v of victims) if (v.lastUse > newest) newest = v.lastUse;
          if (
            best === null ||
            newest < best.newest ||
            (newest === best.newest && victims.size < best.victims.length)
          ) {
            best = { page: p, line: l, col, victims: [...victims], newest };
          }
        }
      }
    }
    return best;
  }
}
