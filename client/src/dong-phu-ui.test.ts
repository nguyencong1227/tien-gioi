import { existsSync, readFileSync } from "node:fs";
import { afterEach, describe, expect, it } from "vitest";
import { DONG_PHU_PRICE, LINH_DUOC, type DongPhuRequest } from "@tien-gioi/shared";
import { compositeOver, contrast, parseHex } from "./contrast";
import { DongPhuPanel, dongPhuRecipeHidden, dongPhuWait, parseDongPhuView } from "./dong-phu-ui";

const SERVER_NOW = 1_800_000_000_000;
const H = 3_600_000;
const herb = LINH_DUOC[0]!;

/** DOM giả đủ dùng cho bảng (repo không cài jsdom). */
class Node {
  id = "";
  classes = new Set<string>();
  classList = {
    add: (c: string) => void this.classes.add(c),
    remove: (c: string) => void this.classes.delete(c),
  };
  className = "";
  textContent = "";
  innerHTML = "";
  onclick?: () => void;
  kids: Node[] = [];
  parent?: Node;
  src = "";
  setAttribute() {}
  addEventListener() {}
  focus() {}
  contains() {
    return false;
  }
  append(...n: Node[]) {
    for (const k of n) k.parent = this;
    this.kids.push(...n);
  }
  replaceChildren(...n: Node[]) {
    this.kids = [];
    this.append(...n);
  }
  remove() {
    if (this.parent) this.parent.kids = this.parent.kids.filter((k) => k !== this);
  }
  all(): Node[] {
    return [this, ...this.kids.flatMap((k) => k.all())];
  }
}

function setup() {
  const body = new Node();
  const menu = new Node();
  menu.id = "hud-menu-items";
  body.append(menu);
  const doc = {
    body,
    createElement: () => new Node(),
    getElementById: (id: string) => body.all().find((n) => n.id === id) ?? null,
  } as unknown as Document;
  const sent: DongPhuRequest[] = [];
  // máy người chơi chạy CHẬM một ngày so với máy chủ
  const panel = new DongPhuPanel(
    (m) => (sent.push(m), true),
    doc,
    () => SERVER_NOW - 24 * H,
  );
  const buttons = () => body.all().filter((n) => n.id === "btn-dong-phu");
  const btn = () => buttons()[0];
  const acts = () => body.all().filter((n) => n.className === "dong-phu-act");
  const text = () =>
    body
      .all()
      .map((n) => n.textContent)
      .join(" ");
  return { panel, sent, body, btn, buttons, acts, text };
}
let current: DongPhuPanel | null = null;
afterEach(() => current?.reset());

describe("bảng động phủ", () => {
  it("chỉ hiện nút khi máy chủ trả view; reset thì gỡ", () => {
    const s = setup();
    current = s.panel;
    s.panel.on({ owned: true });
    expect(s.btn()).toBeUndefined();
    const view = { owned: false, plots: [], harvestLeft: 0, now: SERVER_NOW };
    s.panel.on(view);
    s.panel.on(view);
    expect(s.buttons()).toHaveLength(1);
    expect([...s.body.classes]).toEqual(["dong-phu-on"]); // CSS xếp menu 9 nút
    s.panel.reset();
    expect(s.btn()).toBeUndefined();
    expect([...s.body.classes]).toEqual([]);
  });

  it("nút menu dùng hình SVG có thật trong index.html, không dùng emoji", () => {
    const s = setup();
    current = s.panel;
    s.panel.on({ owned: false, plots: [], harvestLeft: 0, now: SERVER_NOW });
    const ico = s
      .btn()!
      .all()
      .find((n) => n.className === "ico")!;
    expect(ico.textContent).toBe("");
    const id = /<use href="#([\w-]+)"/.exec(ico.innerHTML)?.[1];
    expect(id).toBe("i-dongphu");
    const html = readFileSync(new URL("../index.html", import.meta.url), "utf8");
    expect(html).toContain(`<symbol id="${id}" viewBox="0 0 24 24">`);
  });

  it("chưa mở: hiện giá và gửi `open`", () => {
    const s = setup();
    current = s.panel;
    s.panel.on({ owned: false, plots: [], harvestLeft: 0, now: SERVER_NOW });
    s.btn()!.onclick!();
    expect(s.text()).toContain(String(DONG_PHU_PRICE));
    s.acts()[0]!.onclick!();
    expect(s.sent).toEqual([{ op: "state" }, { op: "open" }]);
  });

  it("đếm theo giờ máy chủ: chỉ luống chín mới có nút Thu, luống trống gieo đúng hạt", () => {
    const s = setup();
    current = s.panel;
    s.panel.on({
      owned: true,
      harvestLeft: 8,
      now: SERVER_NOW,
      plots: [
        { herbId: herb.id, ripeAt: SERVER_NOW - 1 },
        { herbId: herb.id, ripeAt: SERVER_NOW + 2 * H },
        null,
        null,
      ],
    });
    s.btn()!.onclick!();
    const thu = s.acts().filter((b) => b.textContent === "Thu");
    expect(thu).toHaveLength(1);
    thu[0]!.onclick!();
    expect(s.sent.at(-1)).toEqual({ op: "harvest", plot: 0 });
    expect(s.text()).toContain("còn 2 giờ 00 phút");
    s.acts()[1]!.onclick!(); // nút hạt đầu tiên của luống 3
    expect(s.sent.at(-1)).toEqual({ op: "plant", plot: 2, herbId: herb.id });
  });

  it("luống và nút gieo hiện đúng icon vật phẩm, tệp có thật", () => {
    const s = setup();
    current = s.panel;
    s.panel.on({
      owned: true,
      harvestLeft: 8,
      now: SERVER_NOW,
      plots: [{ herbId: LINH_DUOC[3]!.id, ripeAt: SERVER_NOW + H }, null],
    });
    s.btn()!.onclick!();
    const anh = (h: (typeof LINH_DUOC)[number]) => `/assets/items/${h.itemId}.png`;
    const icon = s.body.all().filter((n) => n.className === "dong-phu-ico");
    expect(icon.map((n) => n.src)).toEqual([anh(LINH_DUOC[3]!), ...LINH_DUOC.map(anh)]);
    for (const n of icon)
      expect(existsSync(new URL(`../public${n.src}`, import.meta.url)), n.src).toBe(true);
  });

  it("thanh cuộn của bảng nền tối: rãnh trong suốt, tay kéo thấy rõ trên nền bảng", () => {
    const css = readFileSync(new URL("./style.css", import.meta.url), "utf8");
    const luat = /\n\.ky-ngo-body,\n\.dong-phu-body \{\s*scrollbar-color: ([^;]+);\s*\}/.exec(css);
    const m = /^rgba\((\d+), (\d+), (\d+), ([\d.]+)\) transparent$/.exec(luat?.[1] ?? "")!;
    expect(m, "luật scrollbar-color").not.toBeNull();
    const nen = parseHex(/\n\.dong-phu-box \{[^}]*background: (#[0-9a-f]{6});/.exec(css)![1]!);
    const tay = compositeOver([Number(m[1]), Number(m[2]), Number(m[3]), Number(m[4])], nen);
    expect(contrast(tay, nen)).toBeGreaterThanOrEqual(3);
  });

  it("tin sai dạng bị bỏ; thời gian chờ không bao giờ là 0 phút", () => {
    expect(parseDongPhuView(null)).toBeNull();
    expect(parseDongPhuView({ owned: true, plots: [], harvestLeft: 1 })).toBeNull();
    expect(
      parseDongPhuView({ owned: true, plots: [{ herbId: 1 }], harvestLeft: 1, now: 1 })!.plots,
    ).toEqual([null]);
    expect(dongPhuWait(1)).toBe("1 phút");
  });

  it("công thức thảo dược chỉ hiện khi máy chủ bật động phủ; công thức khác luôn hiện", () => {
    const s = setup();
    current = s.panel;
    const herbOnly = [{ itemId: herb.itemId }];
    expect(dongPhuRecipeHidden(herbOnly)).toBe(true);
    expect(dongPhuRecipeHidden([...herbOnly, { itemId: "kiem_go" }])).toBe(false);
    s.panel.on({ owned: false, plots: [], harvestLeft: 0, now: SERVER_NOW });
    expect(dongPhuRecipeHidden(herbOnly)).toBe(false);
    s.panel.reset();
    expect(dongPhuRecipeHidden(herbOnly)).toBe(true);
  });
});
