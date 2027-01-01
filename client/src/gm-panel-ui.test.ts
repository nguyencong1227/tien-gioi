// Kiểm bảng nút GM (`gm-panel-ui.ts`) bằng DOM giả: chỉ hiện khi có `gmState`, bất tử, xác nhận hai lần bấm, lệnh sai, mất kết nối, dọn khi đổi phòng.
import fs from "node:fs";
import { describe, expect, it } from "vitest";
import { GM_COIN_PRESETS, GM_CONFIRM_MS } from "./gm-model";
import { GmPanel } from "./gm-panel-ui";
import type { GmCommand } from "@tien-gioi/shared";

/** DOM giả đủ dùng cho bảng GM. */
class El {
  className = "";
  tag: string;
  text = "";
  hidden = false;
  value = "";
  kids: El[] = [];
  parent?: El;
  attrs: Record<string, string> = {};
  disabled = false;
  onclick?: () => void;
  onchange?: () => void;
  onkeydown?: (e: { key: string }) => void;
  listeners: Record<string, (() => void)[]> = {};
  placeholder = "";
  inputMode = "";
  type = "";
  id = "";
  title = "";
  tabIndex = 0;
  autocomplete = "";
  spellcheck = true;
  constructor(tag: string) {
    this.tag = tag;
  }
  get classList() {
    const set = () => new Set(this.className.split(" ").filter(Boolean));
    const write = (s: Set<string>) => {
      this.className = [...s].join(" ");
    };
    return {
      add: (c: string) => write(set().add(c)),
      remove: (c: string) => {
        const s = set();
        s.delete(c);
        write(s);
      },
      toggle: (c: string, force?: boolean) => {
        const s = set();
        const on = force ?? !s.has(c);
        if (on) s.add(c);
        else s.delete(c);
        write(s);
        return on;
      },
      contains: (c: string) => set().has(c),
    };
  }
  get textContent(): string {
    return this.kids.length ? this.kids.map((k) => k.textContent).join("") : this.text;
  }
  set textContent(v: string) {
    this.kids = [];
    this.text = v;
  }
  get childElementCount() {
    return this.kids.length;
  }
  setAttribute(k: string, v: string) {
    this.attrs[k] = v;
  }
  append(...n: El[]) {
    for (const k of n) {
      k.parent = this;
      this.kids.push(k);
      if (this.tag === "select" && this.value === "" && k.tag === "option") this.value = k.value;
    }
  }
  prepend(...n: El[]) {
    for (const k of n) k.parent = this;
    this.kids.unshift(...n);
  }
  replaceChildren(...n: El[]) {
    this.kids = [];
    this.value = "";
    this.append(...n);
  }
  remove() {
    if (this.parent) this.parent.kids = this.parent.kids.filter((k) => k !== this);
  }
  addEventListener(ev: string, fn: () => void) {
    (this.listeners[ev] ??= []).push(fn);
  }
  /** Mọi hậu duệ có lớp `cls` (so đúng một lớp trong danh sách). */
  all(cls: string): El[] {
    return this.kids.flatMap((k) => [
      ...(k.className.split(" ").includes(cls) ? [k] : []),
      ...k.all(cls),
    ]);
  }
  /** Nút (button) có đúng chữ `t`. */
  byText(t: string): El {
    const f = this.find((e) => e.tag === "button" && e.textContent === t);
    if (!f) throw new Error(`không thấy "${t}"`);
    return f;
  }
  find(p: (e: El) => boolean): El | undefined {
    for (const k of this.kids) {
      if (p(k)) return k;
      const d = k.find(p);
      if (d) return d;
    }
    return undefined;
  }
}

function setup(opts: { send?: (c: GmCommand) => boolean; withHost?: boolean } = {}) {
  const host = new El("div");
  const body = new El("body");
  const sent: GmCommand[] = [];
  let now = 1000;
  const timers: (() => void)[] = [];
  const doc = { createElement: (t: string) => new El(t), body } as unknown as Document;
  const panel = new GmPanel(
    (c) => {
      sent.push(c);
      return opts.send ? opts.send(c) : true;
    },
    doc,
    () => (opts.withHost === false ? null : (host as unknown as HTMLElement)),
    () => now,
    (fn) => timers.push(fn),
  );
  const press = (e: El) => e.onclick!();
  return { host, body, sent, panel, press, timers, tick: (ms: number) => (now += ms) };
}

const on = { god: false, snapshot: false };

describe("bảng GM: chỉ hiện khi máy chủ báo GM", () => {
  it("chưa có gmState (hoặc tin hỏng): không dựng gì, mở cũng không ra bảng", () => {
    const s = setup();
    s.panel.onState(undefined);
    s.panel.onState({ god: "yes" });
    s.panel.open();
    expect(s.host.kids).toHaveLength(0);
    expect(s.body.kids).toHaveLength(0);
  });

  it("có gmState: MỘT chip 'GM · Bất tử TẮT'; cập nhật khi bất tử đổi, nổi bật khi BẬT", () => {
    const s = setup();
    s.panel.onState(on);
    s.panel.onState(on);
    const chips = s.host.all("gm-chip");
    expect(chips).toHaveLength(1);
    expect(chips[0]!.textContent).toBe("GM · Bất tử TẮT");
    s.panel.onState({ god: true, snapshot: false });
    expect(chips[0]!.textContent).toBe("GM · Bất tử BẬT");
    expect(chips[0]!.classList.contains("gm-god-on")).toBe(true);
  });

  it("cột HUD chưa dựng: không lỗi, không chip", () => {
    const s = setup({ withHost: false });
    expect(() => s.panel.onState(on)).not.toThrow();
    expect(s.host.kids).toHaveLength(0);
  });

  it("bảng là vùng GIỮ PHÍM: phím tắt / di chuyển của game không chạy khi tiêu điểm ở trong bảng", () => {
    const s = setup();
    s.panel.onState(on);
    s.panel.open();
    expect(s.body.all("gm-box")[0]!.attrs["data-giu-phim"]).toBe("");
  });

  it("bấm chip mở bảng (dựng một lần), bấm lại / ✕ / Esc đóng", () => {
    const s = setup();
    s.panel.onState(on);
    const chip = s.host.all("gm-chip")[0]!;
    s.press(chip);
    const box = s.body.all("gm-box")[0]!;
    expect(box.hidden).toBe(false);
    s.press(chip);
    expect(box.hidden).toBe(true);
    s.press(chip);
    expect(s.body.all("gm-box")).toHaveLength(1);
    expect(box.hidden).toBe(false);
    s.press(s.body.all("gm-close")[0]!);
    expect(box.hidden).toBe(true);
    s.panel.open();
    box.onkeydown!({ key: "Escape" });
    expect(box.hidden).toBe(true);
  });

  it("vào phòng mới (reset): gỡ chip và bảng; không gmState thì không hiện lại", () => {
    const s = setup();
    s.panel.onState(on);
    s.panel.open();
    s.panel.reset();
    expect(s.host.all("gm-chip")).toHaveLength(0);
    expect(s.body.all("gm-box")).toHaveLength(0);
    s.panel.open();
    expect(s.body.all("gm-box")).toHaveLength(0);
  });
});

describe("hàng nhanh", () => {
  it("bất tử: gửi bật rồi tắt theo trạng thái máy chủ báo; nhãn luôn đúng", () => {
    const s = setup();
    s.panel.onState(on);
    s.panel.open();
    const god = s.body.all("gm-god")[0]!;
    expect(god.textContent).toBe("Bất tử: TẮT");
    s.press(god);
    expect(s.sent.at(-1)).toEqual({ op: "god", on: true });
    s.panel.onState({ god: true, snapshot: false });
    expect(god.textContent).toBe("Bất tử: BẬT");
    expect(god.attrs["aria-pressed"]).toBe("true");
    s.press(god);
    expect(s.sent.at(-1)).toEqual({ op: "god", on: false });
  });

  it("hồi đầy / học hết chiêu / chụp lại gửi ngay, không hỏi lại", () => {
    const s = setup();
    s.panel.onState(on);
    s.panel.open();
    for (const [label, op] of [
      ["Hồi đầy", "heal"],
      ["Học hết chiêu", "skills"],
      ["Chụp lại", "snapshot"],
    ] as const) {
      s.press(s.body.byText(label));
      expect(s.sent.at(-1)).toEqual({ op });
    }
  });

  it("trả về bản chụp: khoá khi chưa có bản chụp, mở khi máy chủ báo có", () => {
    const s = setup();
    s.panel.onState(on);
    s.panel.open();
    const restore = s.body.byText("Trả về bản chụp");
    expect(restore.disabled).toBe(true);
    s.panel.onState({ god: false, snapshot: true });
    expect(restore.disabled).toBe(false);
  });
});

describe("xác nhận hai lần bấm cho lệnh mạnh", () => {
  it("trả về bản chụp: lần đầu chỉ lên cò, lần hai (trong hạn) mới gửi, chữ trả lại", () => {
    const s = setup();
    s.panel.onState({ god: false, snapshot: true });
    s.panel.open();
    const restore = s.body.byText("Trả về bản chụp");
    s.press(restore);
    expect(s.sent).toHaveLength(0);
    expect(restore.textContent).toBe("Bấm lại để xác nhận");
    s.tick(500);
    s.press(restore);
    expect(s.sent).toEqual([{ op: "restore" }]);
    expect(restore.textContent).toBe("Trả về bản chụp");
  });

  it("hết hạn: chữ tự trả lại và lần bấm kế tiếp lại chỉ lên cò", () => {
    const s = setup();
    s.panel.onState({ god: false, snapshot: true });
    s.panel.open();
    const restore = s.body.byText("Trả về bản chụp");
    s.press(restore);
    s.timers[0]!(); // hẹn giờ hết hạn
    expect(restore.textContent).toBe("Trả về bản chụp");
    s.tick(GM_CONFIRM_MS + 1);
    s.press(restore);
    expect(s.sent).toHaveLength(0);
  });

  it("đặt cảnh giới: đổi giá trị giữa hai lần bấm thì phải xác nhận lại", () => {
    const s = setup();
    s.panel.onState(on);
    s.panel.open();
    const realm = s.body.all("gm-sel").find((e) => e.attrs["aria-label"] === "Cảnh giới")!;
    const set = s.body.byText("Đặt cảnh giới");
    realm.value = "3";
    s.press(set);
    realm.value = "4";
    s.press(set); // lệnh khác: chỉ lên cò lại
    expect(s.sent).toHaveLength(0);
    s.press(set);
    expect(s.sent).toEqual([{ op: "realm", realm: 4, tier: 0 }]);
  });

  it("bấm nút khác xen giữa thì bỏ lượt chờ", () => {
    const s = setup();
    s.panel.onState(on);
    s.panel.open();
    const set = s.body.byText("Đặt cảnh giới");
    s.press(set);
    s.press(s.body.byText("Hồi đầy"));
    s.press(set);
    expect(s.sent).toEqual([{ op: "heal" }]);
  });
});

describe("nhập sai, mất kết nối, kết quả", () => {
  it("lệnh sai dạng: báo lỗi đỏ, không gửi", () => {
    const s = setup();
    s.panel.onState(on);
    s.panel.open();
    s.press(s.body.byText("Cho đồ")); // ô mã vật phẩm trống
    expect(s.sent).toHaveLength(0);
    const r = s.body.all("gm-result")[0]!;
    expect(r.textContent).toBe("Nhập thiếu hoặc sai giá trị.");
    expect(r.classList.contains("gm-bad")).toBe(true);
  });

  it("đang nối lại (send trả false): báo thử lại sau", () => {
    const s = setup({ send: () => false });
    s.panel.onState(on);
    s.panel.open();
    s.press(s.body.byText("Hồi đầy"));
    expect(s.body.all("gm-result")[0]!.textContent).toBe("Đang nối lại, thử lại sau.");
  });

  it("gmResult: chữ + màu theo ok; tin hỏng bị bỏ", () => {
    const s = setup();
    s.panel.onState(on);
    s.panel.open();
    const r = s.body.all("gm-result")[0]!;
    s.panel.onResult({ ok: true, text: "Đã hồi đầy." });
    expect(r.textContent).toBe("Đã hồi đầy.");
    expect(r.classList.contains("gm-ok")).toBe(true);
    expect(r.classList.contains("gm-bad")).toBe(false);
    s.panel.onResult({ ok: false, text: "Không có quyền." });
    expect(r.classList.contains("gm-bad")).toBe(true);
    expect(r.classList.contains("gm-ok")).toBe(false); // không vừa xanh vừa đỏ
    s.panel.onResult({ ok: "x" });
    expect(r.textContent).toBe("Không có quyền.");
  });

  it("cấp Linh thạch theo số chọn sẵn; đi tới: ô nhập đổi theo loại chỗ", () => {
    const s = setup();
    s.panel.onState(on);
    s.panel.open();
    s.press(s.body.byText("Cấp Linh thạch"));
    expect(s.sent.at(-1)).toEqual({ op: "coin", amount: GM_COIN_PRESETS[0] });
    const kind = s.body.all("gm-sel").find((e) => e.attrs["aria-label"] === "Tới chỗ")!;
    const [a, b] = [
      s.body.all("gm-in").find((e) => e.attrs["aria-label"] === "Mã hoặc x")!,
      s.body.all("gm-in").find((e) => e.attrs["aria-label"] === "y")!,
    ];
    expect([a.hidden, b.hidden]).toEqual([true, true]); // mặc định: chỗ vào (trấn)
    kind.value = "point";
    kind.onchange!();
    expect([a.hidden, b.hidden]).toEqual([false, false]);
    expect(a.placeholder).toBe("x");
    kind.value = "npc";
    kind.onchange!();
    expect([a.hidden, b.hidden]).toEqual([false, true]);
  });
});

describe("dây nối và CSS", () => {
  const ws = fs.readFileSync(new URL("./scenes/WorldScene.ts", import.meta.url), "utf8");
  const css = fs.readFileSync(new URL("./style.css", import.meta.url), "utf8");

  it("WorldScene: mã GM nạp THEO NHU CẦU (không import tĩnh), chỉ gmState kéo chunk, lệnh qua sendAmbush, dọn khi vào phòng mới / đóng cảnh", () => {
    expect(ws).not.toMatch(/^import\s*\{[^}]*\}\s*from\s*"\.\.\/gm-panel-ui"/m); // import tĩnh làm người thường tải cả mã GM
    expect(ws).not.toMatch(/^import\s*\{[^}]*\}\s*from\s*"\.\.\/gm-model"/m);
    expect(ws).toContain('void import("../gm-panel-ui")');
    expect(ws).toContain('reg(GM_MSG.state, (m: unknown) => this.onGm("state", m));');
    expect(ws).toContain('reg(GM_MSG.result, (m: unknown) => this.onGm("result", m));');
    expect(ws).toContain('if (kind !== "state" || this.gmLoading) return;');
    expect(ws).toContain("new GmPanel((cmd) => this.sendAmbush(GM_MSG.cmd, cmd))");
    expect(ws).toMatch(/this\.gmPanel\?\.reset\(\);\s*this\.gmLatest = \{\};/); // vào phòng mới
    expect(ws).toMatch(/this\.gmClosed = true;\s*this\.gmPanel\?\.reset\(\);/); // đóng cảnh
    expect(ws).toContain("if (this.gmClosed) return;");
  });

  it("CSS: điều khiển cao >= 40 px, bảng chừa nút Mục tiêu trên cảm ứng dọc, ô nhập >= 16 px", () => {
    expect(css).toMatch(/\.gm-btn,\s*\.gm-sel,\s*\.gm-in\s*\{[^}]*min-height:\s*40px/);
    expect(css).toMatch(/\.gm-chip\s*\{[^}]*min-height:\s*40px/);
    expect(css).toMatch(/data-orient="portrait"\]\s*\.gm-box\s*\{[^}]*302px/);
    expect(css).toMatch(/\.gm-in\s*\{[^}]*font-size:\s*16px/);
  });
});
