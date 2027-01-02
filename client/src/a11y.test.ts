import { readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  ModalStack,
  isTypingElement,
  getFocusableElements,
  focusModal,
  gameCanvasEl,
  returnFocus,
  processEscapeKey,
  type EscapeHandlers,
  trackNativeDialog,
  hasOpenNativeDialog,
  isReducedMotion,
  setReducedMotionPref,
  syncReducedMotionDom,
  shouldShowNewbieGuide,
  markNewbieGuideDismissed,
  NEWBIE_GUIDE_STORAGE_KEY,
  REDUCED_MOTION_STORAGE_KEY,
} from "./a11y";

describe("a11y: ModalStack", () => {
  it("quản lý thứ tự modal và cập nhật aria-expanded trên trigger", () => {
    const stack = new ModalStack();
    const trigger1 = {
      setAttribute: vi.fn(),
    } as unknown as HTMLElement;
    const trigger2 = {
      setAttribute: vi.fn(),
    } as unknown as HTMLElement;

    stack.push("inv-modal", trigger1);
    expect(stack.size()).toBe(1);
    expect(stack.peek()?.id).toBe("inv-modal");
    expect(trigger1.setAttribute).toHaveBeenCalledWith("aria-expanded", "true");

    stack.push("char-modal", trigger2);
    expect(stack.size()).toBe(2);
    expect(stack.peek()?.id).toBe("char-modal");
    expect(trigger2.setAttribute).toHaveBeenCalledWith("aria-expanded", "true");

    // Pop modal trên cùng
    const popped = stack.pop();
    expect(popped?.id).toBe("char-modal");
    expect(trigger2.setAttribute).toHaveBeenCalledWith("aria-expanded", "false");
    expect(stack.size()).toBe(1);
    expect(stack.peek()?.id).toBe("inv-modal");

    // Pop nốt modal còn lại
    const popped2 = stack.pop();
    expect(popped2?.id).toBe("inv-modal");
    expect(trigger1.setAttribute).toHaveBeenCalledWith("aria-expanded", "false");
    expect(stack.size()).toBe(0);
  });

  it("đưa modal lên đỉnh khi push lại modal đã có trong stack", () => {
    const stack = new ModalStack();
    stack.push("inv-modal");
    stack.push("char-modal");
    stack.push("inv-modal");

    expect(stack.size()).toBe(2);
    expect(stack.peek()?.id).toBe("inv-modal");
  });

  it("remove modal cụ thể ở giữa stack", () => {
    const stack = new ModalStack();
    const trigger = { setAttribute: vi.fn() } as unknown as HTMLElement;
    stack.push("inv-modal");
    stack.push("char-modal", trigger);
    stack.push("map-modal");

    const removed = stack.remove("char-modal");
    expect(removed?.id).toBe("char-modal");
    expect(trigger.setAttribute).toHaveBeenCalledWith("aria-expanded", "false");
    expect(stack.size()).toBe(2);
    expect(stack.peek()?.id).toBe("map-modal");
  });

  it("clear dọn sạch toàn bộ stack và tắt aria-expanded", () => {
    const stack = new ModalStack();
    const trigger = { setAttribute: vi.fn() } as unknown as HTMLElement;
    stack.push("inv-modal", trigger);
    stack.clear();

    expect(stack.size()).toBe(0);
    expect(trigger.setAttribute).toHaveBeenCalledWith("aria-expanded", "false");
  });
});

describe("a11y: isTypingElement", () => {
  it("nhận diện đúng các phần tử nhập văn bản", () => {
    const textInput = { tagName: "INPUT", type: "text" } as unknown as Element;
    const passInput = { tagName: "INPUT", type: "password" } as unknown as Element;
    const textarea = { tagName: "TEXTAREA" } as unknown as Element;
    const editableDiv = { tagName: "DIV", isContentEditable: true } as unknown as Element;

    expect(isTypingElement(textInput)).toBe(true);
    expect(isTypingElement(passInput)).toBe(true);
    expect(isTypingElement(textarea)).toBe(true);
    expect(isTypingElement(editableDiv)).toBe(true);
  });

  it("bỏ qua các nút và phần tử không phải gõ văn bản", () => {
    const checkbox = { tagName: "INPUT", type: "checkbox" } as unknown as Element;
    const radio = { tagName: "INPUT", type: "radio" } as unknown as Element;
    const button = { tagName: "BUTTON" } as unknown as Element;
    const regularDiv = { tagName: "DIV", isContentEditable: false } as unknown as Element;

    expect(isTypingElement(checkbox)).toBe(false);
    expect(isTypingElement(radio)).toBe(false);
    // thanh trượt (âm lượng, bản đồ nhỏ...), nút, màu, tệp: không phải gõ chữ (QUYET_DINH_M3 mục 25)
    for (const type of ["range", "button", "submit", "reset", "color", "file", "image"])
      expect(isTypingElement({ tagName: "INPUT", type } as unknown as Element), type).toBe(false);
    // ô chữ các loại vẫn là gõ chữ
    for (const type of ["text", "search", "email", "url", "tel", "password", "number"])
      expect(isTypingElement({ tagName: "INPUT", type } as unknown as Element), type).toBe(true);
    expect(isTypingElement(button)).toBe(false);
    expect(isTypingElement(regularDiv)).toBe(false);
    expect(isTypingElement(null)).toBe(false);
    expect(isTypingElement(undefined)).toBe(false);
  });
});

describe("a11y: isTypingElement, vùng giữ phím (data-giu-phim)", () => {
  /** Phần tử giả có `closest` như DOM: chỉ khớp bộ chọn của vùng giữ phím khi `inside`. */
  const el = (tagName: string, inside: boolean, extra: object = {}) =>
    ({
      tagName,
      closest: (sel: string) => (inside && sel === "[data-giu-phim]" ? {} : null),
      ...extra,
    }) as unknown as Element;

  it("phần tử trong vùng giữ phím luôn tính là đang gõ (ô chọn, nút, ô đánh dấu, thanh trượt)", () => {
    expect(isTypingElement(el("SELECT", true))).toBe(true);
    expect(isTypingElement(el("BUTTON", true))).toBe(true);
    expect(isTypingElement(el("INPUT", true, { type: "checkbox" }))).toBe(true);
    expect(isTypingElement(el("INPUT", true, { type: "range" }))).toBe(true);
  });

  it("ngoài vùng giữ phím thì như cũ (ô chọn và nút KHÔNG tính là gõ)", () => {
    expect(isTypingElement(el("SELECT", false))).toBe(false);
    expect(isTypingElement(el("BUTTON", false))).toBe(false);
    expect(isTypingElement(el("INPUT", false, { type: "text" }))).toBe(true);
  });

  it("phần tử không có closest (đối tượng giả cũ) không làm vỡ", () => {
    expect(isTypingElement({ tagName: "SELECT" } as unknown as Element)).toBe(false);
  });
});

describe("a11y: processEscapeKey", () => {
  it("ưu tiên blur chat khi đang ở ô chat", () => {
    const handlers: EscapeHandlers = {
      blurChat: vi.fn(() => true),
      closeTopModal: vi.fn(() => true),
    };
    const result = processEscapeKey(handlers);
    expect(result).toBe(true);
    expect(handlers.blurChat).toHaveBeenCalledTimes(1);
    expect(handlers.closeTopModal).not.toHaveBeenCalled();
  });

  it("không đóng modal khi đang gõ text trong form", () => {
    const handlers: EscapeHandlers = {
      isTyping: vi.fn(() => true),
      closeTopModal: vi.fn(() => true),
    };
    const result = processEscapeKey(handlers);
    expect(result).toBe(false);
    expect(handlers.closeTopModal).not.toHaveBeenCalled();
  });

  it("đóng hộp xác nhận tông môn trước khi đóng bảng tông môn", () => {
    const handlers: EscapeHandlers = {
      closeSectActionConfirm: vi.fn(() => true),
      closeTopModal: vi.fn(() => true),
    };
    const result = processEscapeKey(handlers);
    expect(result).toBe(true);
    expect(handlers.closeSectActionConfirm).toHaveBeenCalledTimes(1);
    expect(handlers.closeTopModal).not.toHaveBeenCalled();
  });

  it("đóng hộp xác nhận giải tán tông môn", () => {
    const handlers: EscapeHandlers = {
      closeSectDisbandConfirm: vi.fn(() => true),
      closeTopModal: vi.fn(() => true),
    };
    const result = processEscapeKey(handlers);
    expect(result).toBe(true);
    expect(handlers.closeSectDisbandConfirm).toHaveBeenCalledTimes(1);
    expect(handlers.closeTopModal).not.toHaveBeenCalled();
  });

  it("đóng hộp xác nhận rời bí cảnh", () => {
    const handlers: EscapeHandlers = {
      closeDhudLeaveConfirm: vi.fn(() => true),
      closeTopModal: vi.fn(() => true),
    };
    const result = processEscapeKey(handlers);
    expect(result).toBe(true);
    expect(handlers.closeDhudLeaveConfirm).toHaveBeenCalledTimes(1);
    expect(handlers.closeTopModal).not.toHaveBeenCalled();
  });

  it("đóng hộp xác nhận dùng chung (đột phá, bán đồ quý...; Esc = Giữ lại): đóng hộp TRƯỚC mọi thứ khác", () => {
    const handlers: EscapeHandlers = {
      closeActConfirm: vi.fn(() => true),
      closeInvDropConfirm: vi.fn(() => true),
      closeTopModal: vi.fn(() => true),
    };
    expect(processEscapeKey(handlers)).toBe(true);
    expect(handlers.closeActConfirm).toHaveBeenCalledTimes(1);
    expect(handlers.closeInvDropConfirm).not.toHaveBeenCalled();
    expect(handlers.closeTopModal).not.toHaveBeenCalled();
  });

  it("đóng hộp xác nhận vứt đồ ở túi (Esc = Giữ lại): đóng hộp TRƯỚC, túi đồ vẫn mở", () => {
    const handlers: EscapeHandlers = {
      closeInvDropConfirm: vi.fn(() => true),
      closeTopModal: vi.fn(() => true),
    };
    expect(processEscapeKey(handlers)).toBe(true);
    expect(handlers.closeInvDropConfirm).toHaveBeenCalledTimes(1);
    expect(handlers.closeTopModal).not.toHaveBeenCalled();
  });

  it("không có hộp xác nhận vứt đang mở: Esc đóng modal trên cùng như thường", () => {
    const handlers: EscapeHandlers = {
      closeInvDropConfirm: vi.fn(() => false),
      closeTopModal: vi.fn(() => true),
    };
    expect(processEscapeKey(handlers)).toBe(true);
    expect(handlers.closeInvDropConfirm).toHaveBeenCalledTimes(1);
    expect(handlers.closeTopModal).toHaveBeenCalledTimes(1);
  });

  it("đóng hộp xác nhận đầu hàng PK", () => {
    const handlers: EscapeHandlers = {
      closeDuelYieldConfirm: vi.fn(() => true),
      closeTopModal: vi.fn(() => true),
    };
    const result = processEscapeKey(handlers);
    expect(result).toBe(true);
    expect(handlers.closeDuelYieldConfirm).toHaveBeenCalledTimes(1);
    expect(handlers.closeTopModal).not.toHaveBeenCalled();
  });

  it("đóng menu người chơi khi mở", () => {
    const handlers: EscapeHandlers = {
      closePlayerMenu: vi.fn(() => true),
      closeTopModal: vi.fn(() => true),
    };
    const result = processEscapeKey(handlers);
    expect(result).toBe(true);
    expect(handlers.closePlayerMenu).toHaveBeenCalledTimes(1);
    expect(handlers.closeTopModal).not.toHaveBeenCalled();
  });

  it("đóng hộp thoại NPC khi mở", () => {
    const handlers: EscapeHandlers = {
      closeDialog: vi.fn(() => true),
      closeTopModal: vi.fn(() => true),
    };
    const result = processEscapeKey(handlers);
    expect(result).toBe(true);
    expect(handlers.closeDialog).toHaveBeenCalledTimes(1);
    expect(handlers.closeTopModal).not.toHaveBeenCalled();
  });

  it("đóng bảng trên cùng khi không có popup con", () => {
    const handlers: EscapeHandlers = {
      closeTopModal: vi.fn(() => true),
    };
    const result = processEscapeKey(handlers);
    expect(result).toBe(true);
    expect(handlers.closeTopModal).toHaveBeenCalledTimes(1);
  });

  it("đóng hộp mời khi không có bảng nào mở", () => {
    const handlers: EscapeHandlers = {
      closeInviteBox: vi.fn(() => true),
    };
    const result = processEscapeKey(handlers);
    expect(result).toBe(true);
    expect(handlers.closeInviteBox).toHaveBeenCalledTimes(1);
  });

  it("trả về false khi không có gì để đóng", () => {
    const handlers: EscapeHandlers = {};
    const result = processEscapeKey(handlers);
    expect(result).toBe(false);
  });
});

describe("a11y: Cấu trúc HTML & ARIA trong client/index.html", () => {
  const htmlPath = path.resolve(__dirname, "../index.html");
  const html = readFileSync(htmlPath, "utf-8");

  it("mọi modal chính đều có role=dialog hoặc role=alertdialog và aria-modal=true", () => {
    const requiredModals = [
      "inv-modal",
      "char-modal",
      "forge-modal",
      "shop-modal",
      "settings-modal",
      "dialog-modal",
      "quest-modal",
      "map-modal",
      "sect-modal",
      "social-modal",
      "dungeon-end-modal",
      "duel-end-modal",
      "player-menu",
      "limbo-overlay",
      "outdated-modal",
    ];

    for (const id of requiredModals) {
      const match = html.match(new RegExp(`<[^>]*id=["']${id}["'][^>]*>`, "s"));
      expect(match, `Không tìm thấy thẻ có id="${id}"`).toBeTruthy();
      const tag = match![0];
      const hasRole = tag.includes('role="dialog"') || tag.includes('role="alertdialog"');
      expect(hasRole, `Modal "${id}" phải có role="dialog" hoặc "alertdialog"`).toBe(true);
      expect(tag, `Modal "${id}" phải có aria-modal="true"`).toContain('aria-modal="true"');
      expect(tag, `Modal "${id}" phải có aria-labelledby`).toContain("aria-labelledby");
    }
  });

  it("các hộp xác nhận và lời mời đều có role=alertdialog", () => {
    const alertboxes = [
      "sect-action-confirm",
      "sect-disband-confirm",
      "party-invite-box",
      "dungeon-invite-box",
      "duel-invite-box",
      "sect-invite-box",
    ];

    for (const id of alertboxes) {
      const match = html.match(new RegExp(`<[^>]*id=["']${id}["'][^>]*>`, "s"));
      expect(match, `Không tìm thấy thẻ có id="${id}"`).toBeTruthy();
      const tag = match![0];
      expect(tag, `Hộp "${id}" phải có role="alertdialog"`).toContain('role="alertdialog"');
      expect(tag, `Hộp "${id}" phải có aria-modal="true"`).toContain('aria-modal="true"');
    }
  });

  it("các nút đóng modal ✕ đều có aria-label thân thiện", () => {
    const closeBtns = [
      "inv-close",
      "char-close",
      "forge-close",
      "shop-close",
      "settings-close",
      "dlg-close",
      "quest-close",
      "map-close",
      "sect-close",
      "pm-close",
    ];

    for (const id of closeBtns) {
      const match = html.match(new RegExp(`<button[^>]*id=["']${id}["'][^>]*>`, "s"));
      expect(match, `Không tìm thấy nút đóng "${id}"`).toBeTruthy();
      const tag = match![0];
      expect(tag, `Nút đóng "${id}" phải có aria-label`).toContain("aria-label=");
    }
  });

  it("chat-log, reconnect-banner, toast có cấu trúc ARIA live region đúng chuẩn", () => {
    expect(html).toContain('id="chat-log"');
    expect(html).toContain('role="log"');
    expect(html).toContain('aria-relevant="additions"');

    expect(html).toContain('id="reconnect-banner"');
    expect(html).toContain('role="alert"');
    expect(html).toContain('aria-live="assertive"');

    expect(html).toContain('id="toast"');
    expect(html).toContain('role="status"');
    expect(html).toContain('aria-live="polite"');
  });

  it("các nút quickbar và kỹ năng đều có aria-label", () => {
    const actionBtns = ["quick-1", "quick-2", "sk-break", "sk-med", "sk-sword", "sk-slash"];
    for (const id of actionBtns) {
      const match = html.match(new RegExp(`<button[^>]*id=["']${id}["'][^>]*>`, "s"));
      expect(match, `Không tìm thấy nút "${id}"`).toBeTruthy();
      expect(match![0], `Nút "${id}" phải có aria-label`).toContain("aria-label=");
    }
  });

  it("newbie-guide-modal có đầy đủ role dialog, aria-modal, aria-labelledby và close button", () => {
    const match = html.match(/<section[^>]*id=["']newbie-guide-modal["'][^>]*>/s);
    expect(match, 'Không tìm thấy section id="newbie-guide-modal"').toBeTruthy();
    const tag = match![0];
    expect(tag).toContain('role="dialog"');
    expect(tag).toContain('aria-modal="true"');
    expect(tag).toContain('aria-labelledby="newbie-title"');
    expect(tag).toContain('tabindex="-1"');

    const closeBtn = html.match(/<button[^>]*id=["']newbie-close["'][^>]*>/s);
    expect(closeBtn).toBeTruthy();
    expect(closeBtn![0]).toContain("aria-label=");
  });

  it("settings-modal có checkbox set-reduced-motion để điều khiển giảm chuyển động", () => {
    expect(html).toContain('id="set-reduced-motion"');
  });
});

describe("a11y: isReducedMotion và setReducedMotionPref", () => {
  const store: Record<string, string> = {};

  beforeEach(() => {
    for (const k of Object.keys(store)) delete store[k];
    vi.stubGlobal("localStorage", {
      getItem: (key: string) => store[key] ?? null,
      setItem: (key: string, val: string) => {
        store[key] = val;
      },
      removeItem: (key: string) => {
        delete store[key];
      },
    });
    vi.stubGlobal("window", {
      matchMedia: vi.fn().mockImplementation((query: string) => ({
        matches: query.includes("prefers-reduced-motion: reduce") ? false : false,
      })),
    });
    vi.stubGlobal("document", {
      body: {
        classList: {
          toggle: vi.fn(),
        },
      },
    });
  });

  it("mặc định đọc matchMedia khi chưa lưu localStorage", () => {
    expect(isReducedMotion()).toBe(false);
  });

  it("setReducedMotionPref(true) cập nhật localStorage và toggle body class", () => {
    setReducedMotionPref(true);
    expect(store[REDUCED_MOTION_STORAGE_KEY]).toBe("1");
    expect(isReducedMotion()).toBe(true);
    expect(document.body.classList.toggle).toHaveBeenCalledWith("reduced-motion", true);
  });

  it("setReducedMotionPref(false) cập nhật localStorage và toggle body class tắt", () => {
    setReducedMotionPref(false);
    expect(store[REDUCED_MOTION_STORAGE_KEY]).toBe("0");
    expect(isReducedMotion()).toBe(false);
    expect(document.body.classList.toggle).toHaveBeenCalledWith("reduced-motion", false);
  });
});

describe("a11y: OS đổi giảm chuyển động lúc đang chơi (canh nguồn main.ts)", () => {
  // CI không có Chrome: hành vi thật do `client/scripts/check-reduced-motion.mjs` (pha 3) đo; ca này canh để bộ nghe không bị gỡ nối class `body`
  const main = readFileSync(path.resolve(__dirname, "main.ts"), "utf-8");
  const at = main.indexOf('matchMedia("(prefers-reduced-motion: reduce)")');

  it("main.ts có bộ nghe `change` của prefers-reduced-motion", () => {
    expect(at).toBeGreaterThan(0);
    expect(main.slice(at, at + 200)).toContain('addEventListener?.("change"');
  });

  it("bộ nghe gọi ui.syncReducedMotion() (class body + ô Cài đặt) TRƯỚC khi đọc lại hồ sơ chất lượng (refreshQuality)", () => {
    const block = main.slice(at, at + 400);
    const sync = block.indexOf("ui.syncReducedMotion()");
    const refresh = block.indexOf("refreshQuality()");
    expect(
      sync,
      "thiếu ui.syncReducedMotion() trong bộ nghe: class reduced-motion và ô Cài đặt kẹt khi OS đổi",
    ).toBeGreaterThan(0);
    expect(refresh).toBeGreaterThan(sync);
  });

  it("ui.syncReducedMotion() đồng bộ class body (syncReducedMotionDom) VÀ gán lại ô #set-reduced-motion theo isReducedMotion()", () => {
    const ui = readFileSync(path.resolve(__dirname, "ui.ts"), "utf-8");
    const start = ui.indexOf("syncReducedMotion(): void {");
    expect(start).toBeGreaterThan(0);
    // Cắt đến dấu đóng của phương thức (thụt 2 ô: "\n  },\n"), không cắt theo số ký tự cố định: thêm chú thích dài vào hàm không làm ca này đỏ oan.
    const end = ui.indexOf("\n  },\n", start);
    expect(end, "không tìm thấy dấu đóng của syncReducedMotion trong ui.ts").toBeGreaterThan(start);
    const body = ui.slice(start, end);
    expect(body).toContain("syncReducedMotionDom()");
    expect(body, "ô Cài đặt không được gán lại khi OS đổi").toContain(
      'getElementById("set-reduced-motion")',
    );
    expect(body).toContain(".checked = isReducedMotion()");
  });
});

describe("a11y: NewbieGuide helper", () => {
  const store: Record<string, string> = {};

  beforeEach(() => {
    for (const k of Object.keys(store)) delete store[k];
    vi.stubGlobal("localStorage", {
      getItem: (key: string) => store[key] ?? null,
      setItem: (key: string, val: string) => {
        store[key] = val;
      },
      removeItem: (key: string) => {
        delete store[key];
      },
    });
  });

  it("shouldShowNewbieGuide trả true khi chưa lưu dismiss", () => {
    expect(shouldShowNewbieGuide()).toBe(true);
  });

  it("markNewbieGuideDismissed ghi vào localStorage và shouldShowNewbieGuide trả false", () => {
    markNewbieGuideDismissed();
    expect(store[NEWBIE_GUIDE_STORAGE_KEY]).toBe("1");
    expect(shouldShowNewbieGuide()).toBe(false);
  });
});

describe("a11y: getFocusableElements (Issue #280)", () => {
  it("nhận diện được phần tử position: fixed có offsetParent === null", () => {
    const btnFixed = {
      tagName: "BUTTON",
      hidden: false,
      offsetParent: null, // theo chuẩn DOM, position: fixed có offsetParent === null
      getClientRects: () => [{ width: 100, height: 40 }] as unknown as DOMRectList,
    } as unknown as HTMLElement;

    const btnNormal = {
      tagName: "BUTTON",
      hidden: false,
      offsetParent: {} as Element,
      getClientRects: () => [{ width: 80, height: 32 }] as unknown as DOMRectList,
    } as unknown as HTMLElement;

    const container = {
      querySelectorAll: vi.fn().mockReturnValue([btnFixed, btnNormal]),
    } as unknown as HTMLElement;

    vi.stubGlobal("window", {
      getComputedStyle: vi.fn().mockReturnValue({ display: "block", visibility: "visible" }),
    });

    const result = getFocusableElements(container);
    expect(result).toHaveLength(2);
    expect(result).toContain(btnFixed);
    expect(result).toContain(btnNormal);
  });

  it("loại bỏ phần tử có getClientRects().length === 0 hoặc display: none", () => {
    const btnZero = {
      tagName: "BUTTON",
      hidden: false,
      getClientRects: () => [] as unknown as DOMRectList,
    } as unknown as HTMLElement;

    const btnNone = {
      tagName: "BUTTON",
      hidden: false,
      getClientRects: () => [{ width: 50, height: 20 }] as unknown as DOMRectList,
    } as unknown as HTMLElement;

    const container = {
      querySelectorAll: vi.fn().mockReturnValue([btnZero, btnNone]),
    } as unknown as HTMLElement;

    vi.stubGlobal("window", {
      getComputedStyle: vi.fn().mockImplementation((el: HTMLElement) => ({
        display: el === btnNone ? "none" : "block",
        visibility: "visible",
      })),
    });

    const result = getFocusableElements(container);
    expect(result).toHaveLength(0);
  });

  it("chỉ thẻ liên kết mới được chọn theo href: `<image href>` của biểu tượng chiêu không nhận focus (#3891)", () => {
    const querySelectorAll = vi.fn().mockReturnValue([]);
    getFocusableElements({ querySelectorAll } as unknown as HTMLElement);
    const phan = (querySelectorAll.mock.calls[0][0] as string).split(",").map((s) => s.trim());
    expect(phan.filter((s) => s.includes("[href]"))).toEqual(["a[href]", "area[href]"]);
  });
});

describe("a11y: syncReducedMotionDom & motion-ok (Issue #280)", () => {
  const store: Record<string, string> = {};

  beforeEach(() => {
    for (const k of Object.keys(store)) delete store[k];
    vi.stubGlobal("localStorage", {
      getItem: (key: string) => store[key] ?? null,
      setItem: (key: string, val: string) => {
        store[key] = val;
      },
    });
    vi.stubGlobal("window", {
      matchMedia: vi.fn().mockImplementation((query: string) => ({
        matches: query.includes("prefers-reduced-motion: reduce"),
      })),
    });
    vi.stubGlobal("document", {
      body: {
        classList: {
          toggle: vi.fn(),
        },
      },
    });
  });

  it("khi người chơi chọn tắt trong game (=0), gắn motion-ok để loại trừ khỏi prefers-reduced-motion", () => {
    store[REDUCED_MOTION_STORAGE_KEY] = "0";
    syncReducedMotionDom();
    expect(document.body.classList.toggle).toHaveBeenCalledWith("reduced-motion", false);
    expect(document.body.classList.toggle).toHaveBeenCalledWith("motion-ok", true);
  });

  it("khi người chơi chọn bật trong game (=1), gỡ motion-ok và gắn reduced-motion", () => {
    store[REDUCED_MOTION_STORAGE_KEY] = "1";
    syncReducedMotionDom();
    expect(document.body.classList.toggle).toHaveBeenCalledWith("reduced-motion", true);
    expect(document.body.classList.toggle).toHaveBeenCalledWith("motion-ok", false);
  });
});

describe("ModalStack.pruneHidden: gỡ mục sót (QUYET_DINH_M3 mục 25: WASD liệt vì bảng đã ẩn còn trong ngăn xếp)", () => {
  it("gỡ mục có bảng đã ẩn, giữ mục còn hiện hoặc không biết", () => {
    const st = new ModalStack();
    st.push("inv-modal");
    st.push("player-menu");
    st.push("khong-co-phan-tu");
    st.push("char-modal");
    const gone = new Set(["player-menu", "char-modal"]);
    const n = st.pruneHidden((id) => gone.has(id));
    expect(n).toBe(2);
    expect(st.getEntries().map((m) => m.id)).toEqual(["inv-modal", "khong-co-phan-tu"]);
  });
  it("không có gì ẩn: không đổi; ngăn xếp rỗng: 0", () => {
    const st = new ModalStack();
    expect(st.pruneHidden(() => true)).toBe(0);
    st.push("a");
    expect(st.pruneHidden(() => false)).toBe(0);
    expect(st.size()).toBe(1);
  });
});

describe("a11y: focusModal không cuộn tấm (tấm điện thoại cao hơn màn hình)", () => {
  /** Phần tử giả đủ cho `getFocusableElements` ở môi trường node (không có `window`). */
  const el = (cls: string[], extra: Partial<{ autofocus: boolean }> = {}) => {
    const focus = vi.fn();
    return {
      el: {
        hidden: false,
        getClientRects: () => [{}],
        classList: { contains: (c: string) => cls.includes(c) },
        hasAttribute: (a: string) => a === "autofocus" && !!extra.autofocus,
        focus,
      } as unknown as HTMLElement,
      focus,
    };
  };
  const modalOf = (children: HTMLElement[]) => {
    const focus = vi.fn();
    return {
      modal: { querySelectorAll: () => children, focus } as unknown as HTMLElement,
      focus,
    };
  };

  it("nút đóng nằm CUỐI tấm cao (Cài đặt ~1550 px trên màn 844 px): focus KHÔNG được kéo cuộn tấm tới nút (tấm mở ra đã cuộn mất tiêu đề, cử chỉ kéo-để-đóng với tay không tới)", () => {
    const first = el(["btn"]);
    const close = el(["modal-close"]);
    const { modal } = modalOf([first.el, close.el]);
    focusModal(modal);
    expect(close.focus).toHaveBeenCalledTimes(1);
    expect(close.focus).toHaveBeenCalledWith({ preventScroll: true });
    expect(first.focus).not.toHaveBeenCalled();
  });

  it("ô autofocus, phần tử đầu tiên (không có nút đóng) và chính tấm (rỗng) đều focus với preventScroll", () => {
    const auto = el(["btn"], { autofocus: true });
    focusModal(modalOf([el(["btn"]).el, auto.el]).modal);
    expect(auto.focus).toHaveBeenCalledWith({ preventScroll: true });

    const a = el(["btn"]);
    focusModal(modalOf([a.el, el(["btn"]).el]).modal);
    expect(a.focus).toHaveBeenCalledWith({ preventScroll: true });

    const empty = modalOf([]);
    focusModal(empty.modal);
    expect(empty.focus).toHaveBeenCalledWith({ preventScroll: true });
  });
});

describe("a11y: canvas game nhận focus bằng mã, trả focus sau khi đóng hộp (#2000 nợ (c), A duyệt 23/12)", () => {
  afterEach(() => vi.unstubAllGlobals());

  /** Canvas giả: `attrs` là các thuộc tính; `focus` ghi lại lời gọi. */
  const fakeCanvas = (attrs: Record<string, string> = {}) => {
    const a = new Map(Object.entries(attrs));
    return {
      attrs: a,
      focus: vi.fn(),
      hasAttribute: (k: string) => a.has(k),
      setAttribute: (k: string, v: string) => void a.set(k, v),
    };
  };
  const stubDoc = (canvas: ReturnType<typeof fakeCanvas> | null, body: Element[] = []) => {
    const query = vi.fn((sel: string) => (sel === "#game canvas" ? canvas : null));
    vi.stubGlobal("document", {
      querySelector: query,
      body: { contains: (el: Element) => body.includes(el) },
    });
    return query;
  };

  it("gameCanvasEl: CHỈ tìm `#game canvas` (không dính canvas bản đồ nhỏ / xem trước), gắn tabindex=-1 khi chưa có, không đè tabindex đã có, null khi chưa có canvas", () => {
    const c = fakeCanvas();
    const q = stubDoc(c);
    expect(gameCanvasEl()).toBe(c);
    expect(q).toHaveBeenCalledWith("#game canvas");
    expect(q).not.toHaveBeenCalledWith(expect.stringMatching(/^canvas|, canvas/));
    expect(c.attrs.get("tabindex")).toBe("-1");
    const keep = fakeCanvas({ tabindex: "0" });
    stubDoc(keep);
    gameCanvasEl();
    expect(keep.attrs.get("tabindex")).toBe("0");
    stubDoc(null);
    expect(gameCanvasEl()).toBeNull();
  });

  it("returnFocus không có trigger: focus CANVAS (có tabindex=-1, preventScroll); trigger có `data-a11y-restore` còn trong trang thì focus trigger, KHÔNG đụng canvas", () => {
    const c = fakeCanvas();
    stubDoc(c);
    returnFocus();
    expect(c.focus).toHaveBeenCalledWith({ preventScroll: true });
    expect(c.attrs.get("tabindex")).toBe("-1");
    // trigger đánh dấu: focus trigger
    const c2 = fakeCanvas();
    const trigger = { dataset: { a11yRestore: "1" }, focus: vi.fn() } as unknown as HTMLElement;
    stubDoc(c2, [trigger as unknown as Element]);
    returnFocus(trigger);
    expect(trigger.focus).toHaveBeenCalledTimes(1);
    expect(c2.focus).not.toHaveBeenCalled();
    // trigger không đánh dấu / đã rời trang: lùi về canvas
    const loose = { dataset: {}, focus: vi.fn() } as unknown as HTMLElement;
    returnFocus(loose);
    expect(loose.focus).not.toHaveBeenCalled();
    expect(c2.focus).toHaveBeenCalledTimes(1);
  });

  it("returnFocus (fallback canvas) KHÔNG giật focus khỏi phần tử nhìn thấy đang giữ nó; chỉ lấy lại khi focus lạc (BODY, trong hộp `hidden`, không còn được vẽ) (#2483 hồi quy social-shell)", () => {
    const body = {} as Element;
    const stubWithActive = (canvas: ReturnType<typeof fakeCanvas>, active: unknown) => {
      vi.stubGlobal("document", {
        querySelector: vi.fn((sel: string) => (sel === "#game canvas" ? canvas : null)),
        body,
        documentElement: {},
        activeElement: active,
      });
    };
    const el = (over: Record<string, unknown> = {}) => ({
      closest: () => null,
      getClientRects: () => [{}],
      ...over,
    });
    // nút HUD nhìn thấy đang giữ focus: KHÔNG đụng
    const c1 = fakeCanvas();
    stubWithActive(c1, el());
    returnFocus(null);
    expect(c1.focus).not.toHaveBeenCalled();
    // ô nhập (chat) nhìn thấy: cũng không đụng
    const c1b = fakeCanvas();
    stubWithActive(c1b, el({ tagName: "INPUT" }));
    returnFocus();
    expect(c1b.focus).not.toHaveBeenCalled();
    // BODY / null: lấy lại
    for (const lost of [body, null, undefined]) {
      const c = fakeCanvas();
      stubWithActive(c, lost);
      returnFocus();
      expect(c.focus, String(lost)).toHaveBeenCalledWith({ preventScroll: true });
    }
    // phần tử giữ focus nằm trong hộp đã `hidden`
    const c2 = fakeCanvas();
    stubWithActive(c2, el({ closest: (sel: string) => (sel === "[hidden]" ? {} : null) }));
    returnFocus();
    expect(c2.focus).toHaveBeenCalledTimes(1);
    // phần tử giữ focus không còn được vẽ (không có hộp)
    const c3 = fakeCanvas();
    stubWithActive(c3, el({ getClientRects: () => [] }));
    returnFocus();
    expect(c3.focus).toHaveBeenCalledTimes(1);
    // trigger đánh dấu vẫn thắng mọi thứ (không đổi)
    const c4 = fakeCanvas();
    stubWithActive(c4, el());
    const trigger = { dataset: { a11yRestore: "1" }, focus: vi.fn() } as unknown as HTMLElement;
    (document.body as unknown as { contains: (e: unknown) => boolean }).contains = () => true;
    returnFocus(trigger);
    expect(trigger.focus).toHaveBeenCalledTimes(1);
    expect(c4.focus).not.toHaveBeenCalled();
  });

  it("returnFocus khi chưa có canvas: không ném lỗi, không làm gì", () => {
    stubDoc(null);
    expect(() => returnFocus()).not.toThrow();
    expect(() => returnFocus(null)).not.toThrow();
  });

  it('tabindex=-1 KHÔNG vào bẫy Tab của hộp thoại (bộ chọn phần tử focus được loại `[tabindex="-1"]`), `main.ts` gọi gameCanvasEl lúc dựng game, và CSS tắt vòng focus của canvas', () => {
    const here = path.dirname(new URL(import.meta.url).pathname);
    const a11y = readFileSync(path.join(here, "a11y.ts"), "utf8");
    expect(a11y).toContain(`[tabindex]:not([tabindex="-1"])`);
    const main = readFileSync(path.join(here, "main.ts"), "utf8");
    expect(main).toMatch(/import \{[^}]*\bgameCanvasEl\b[^}]*\} from "\.\/a11y";/);
    expect(main).toMatch(/new Phaser\.Game\([\s\S]*?\n {2}gameCanvasEl\(\);/);
    expect(main).toMatch(/Phaser\.Core\.Events\.READY, \(\) => void gameCanvasEl\(\)/);
    const css = readFileSync(path.join(here, "style.css"), "utf8");
    expect(css).toMatch(/#game canvas:focus,\s*#game canvas:focus-visible \{\s*outline: none;/);
  });
});

describe("a11y: hộp <dialog> gốc đang mở (#4027: isKeyboardCaptured chạy mỗi khung, không quét DOM)", () => {
  const box = (open: boolean, isConnected = true) => ({ open, isConnected });

  it("chưa có hộp nào báo: không mở", () => {
    expect(hasOpenNativeDialog()).toBe(false);
  });

  it("hộp báo rồi còn mở: có; hộp đóng: không, và bị bỏ khỏi bộ theo dõi", () => {
    const b = box(true);
    trackNativeDialog(b);
    expect(hasOpenNativeDialog()).toBe(true);
    expect(hasOpenNativeDialog()).toBe(true);
    b.open = false;
    expect(hasOpenNativeDialog()).toBe(false);
    b.open = true; // đã bị bỏ: mở lại không tự tính (hộp phải báo lại sau showModal)
    expect(hasOpenNativeDialog()).toBe(false);
  });

  it("hộp bị gỡ khỏi trang mà KHÔNG phát `close` (vẫn open=true): không kẹt phím", () => {
    const b = box(true);
    trackNativeDialog(b);
    expect(hasOpenNativeDialog()).toBe(true);
    b.isConnected = false;
    expect(hasOpenNativeDialog()).toBe(false);
  });

  it("hai hộp: còn một hộp mở thì vẫn có; hộp đóng trước không che hộp còn mở", () => {
    const a = box(true);
    const b = box(true);
    trackNativeDialog(a);
    trackNativeDialog(b);
    a.open = false;
    expect(hasOpenNativeDialog()).toBe(true);
    b.open = false;
    expect(hasOpenNativeDialog()).toBe(false);
  });

  // CI không có Chrome (hành vi thật: `check-skill-bar.mjs` ca "Gắn vào ô nào"): các ca canh nguồn giữ cho mọi `<dialog>` phải báo ở bộ theo dõi
  const here = path.dirname(new URL(import.meta.url).pathname);
  const sources = (dir: string): string[] =>
    readdirSync(dir).flatMap((f) => {
      const p = path.join(dir, f);
      if (statSync(p).isDirectory()) return sources(p);
      return /\.(ts|html)$/.test(f) && !/\.test\.ts$/.test(f) ? [p] : [];
    });

  it("ui.isKeyboardCaptured KHÔNG quét DOM tìm dialog[open] mỗi khung, mà hỏi hasOpenNativeDialog()", () => {
    const ui = readFileSync(path.join(here, "ui.ts"), "utf8");
    expect(ui).not.toMatch(/querySelector(All)?\(["'`]dialog/);
    expect(ui).toContain("hasOpenNativeDialog()");
  });

  it("mọi nơi dựng <dialog> gốc (createElement / thẻ HTML) báo bằng trackNativeDialog; hiện chỉ gan-o.ts", () => {
    // mã dựng bằng createElement; thẻ viết thẳng chỉ có thể nằm ở index.html (các tệp .ts chỉ nhắc `<dialog>` trong chú thích)
    const makers = [...sources(here), path.join(here, "..", "index.html")].filter((f) => {
      const src = readFileSync(f, "utf8");
      return (
        /createElement\(["'`]dialog["'`]\)/.test(src) ||
        (f.endsWith(".html") && /<dialog[\s>]/.test(src))
      );
    });
    expect(makers.map((f) => path.basename(f))).toEqual(["gan-o.ts"]);
    for (const f of makers)
      expect(
        readFileSync(f, "utf8"),
        `${path.basename(f)} dựng <dialog> mà không báo trackNativeDialog: phím thế giới sẽ chạy phía sau hộp`,
      ).toMatch(/box\.showModal\(\);\s*\n\s*trackNativeDialog\(box\)/);
  });
});
