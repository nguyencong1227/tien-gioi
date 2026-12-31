import { readFileSync } from "node:fs";
import { afterEach, describe, expect, it } from "vitest";
import type { LinhThuDef, LinhThuRequest, LinhThuView } from "@tien-gioi/shared";
import { SHOP_BY_NPC, LINH_THU } from "@tien-gioi/shared";
import { shopEntries } from "./the-cuc-state";
import { LinhThuPanel, linhThuEggHidden, linhThuPerkText, parseLinhThuView } from "./linh-thu-ui";

const SERVER_NOW = 1_800_000_000_000;
const H = 3_600_000;

const kind = (id: string, perk: LinhThuDef["perk"]): LinhThuDef => ({
  id,
  name: `Loài ${id}`,
  desc: "mô tả",
  eggItemId: `trung_${id}`,
  hatchHours: 6,
  feedItemId: `an_${id}`,
  perk,
});
const KINDS = [kind("a", "nhat_do"), kind("b", "roi_do")];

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
  disabled = false;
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

const view = (more: Partial<LinhThuView> = {}): LinhThuView => ({
  pets: [],
  active: null,
  egg: null,
  feedLeft: 2,
  now: SERVER_NOW,
  ...more,
});

let current: LinhThuPanel | null = null;
afterEach(() => current?.reset());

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
  const sent: LinhThuRequest[] = [];
  // máy người chơi chạy CHẬM một ngày so với máy chủ
  const panel = new LinhThuPanel(
    (m) => (sent.push(m), true),
    doc,
    () => SERVER_NOW - 24 * H,
    KINDS,
  );
  current = panel;
  const buttons = () => body.all().filter((n) => n.id === "btn-linh-thu");
  const btn = () => buttons()[0];
  const acts = () => body.all().filter((n) => n.className === "dong-phu-act");
  const act = (label: string) => acts().find((b) => b.textContent.startsWith(label));
  const text = () =>
    body
      .all()
      .map((n) => n.textContent)
      .join(" ");
  return { panel, sent, body, btn, buttons, acts, act, text };
}

describe("bảng linh thú", () => {
  it("chỉ hiện nút khi máy chủ trả view; reset thì gỡ", () => {
    const s = setup();
    s.panel.on({ pets: [] });
    s.panel.onInv([{ itemId: "trung_a", qty: 1 }]);
    expect(s.btn()).toBeUndefined();
    s.panel.on(view());
    s.panel.on(view());
    expect(s.buttons()).toHaveLength(1);
    expect([...s.body.classes]).toEqual(["linh-thu-on"]);
    s.panel.reset();
    expect(s.btn()).toBeUndefined();
    expect([...s.body.classes]).toEqual([]);
  });

  it("nút menu dùng symbol có thật trong index.html", () => {
    const s = setup();
    s.panel.on(view());
    const ico = s
      .btn()!
      .all()
      .find((n) => n.className === "ico")!;
    const id = /<use href="#([\w-]+)"/.exec(ico.innerHTML)?.[1];
    expect(id).toBe("i-linhthu");
    const html = readFileSync(new URL("../index.html", import.meta.url), "utf8");
    expect(html).toContain(`<symbol id="${id}" viewBox="0 0 24 24">`);
  });

  it("chỉ cho ấp trứng đang có trong túi, chưa có loài đó; túi đổi thì vẽ lại", () => {
    const s = setup();
    s.panel.on(view());
    s.btn()!.onclick!();
    expect(s.acts()).toHaveLength(0);
    expect(s.text()).toContain("Chưa có trứng");
    s.panel.onInv([null as never, { itemId: "trung_b", qty: 1 }]);
    expect(s.acts()).toHaveLength(1);
    s.act("Ấp")!.onclick!();
    expect(s.sent.at(-1)).toEqual({ op: "hatch", id: "b" });
    s.panel.on(view({ pets: [{ id: "b", level: 1, exp: 0 }] }));
    expect(s.act("Ấp")).toBeUndefined();
  });

  it("đếm theo giờ máy chủ: chưa nở không có nút Đón", () => {
    const s = setup();
    s.panel.on(view({ egg: { id: "a", hatchAt: SERVER_NOW + 2 * H } }));
    s.btn()!.onclick!();
    expect(s.text()).toContain("còn 2 giờ 00 phút");
    expect(s.act("Đón")).toBeUndefined();
    s.panel.on(view({ egg: { id: "a", hatchAt: SERVER_NOW - 1 } }));
    s.act("Đón")!.onclick!();
    expect(s.sent.at(-1)).toEqual({ op: "claim" });
  });

  it("cho theo / cất / cho ăn đúng con; hết thức ăn thì nút khoá, hết lượt hay cấp tối đa thì ẩn", () => {
    const s = setup();
    const pets = [
      { id: "a", level: 1, exp: 2 },
      { id: "b", level: 3, exp: 18 },
    ];
    s.panel.on(view({ pets, active: "b" }));
    s.btn()!.onclick!();
    s.act("Cho theo")!.onclick!();
    expect(s.sent.at(-1)).toEqual({ op: "follow", id: "a" });
    s.act("Cất")!.onclick!();
    expect(s.sent.at(-1)).toEqual({ op: "follow", id: null });
    const an = () => s.acts().filter((b) => b.textContent.startsWith("Cho ăn"));
    expect(an()).toHaveLength(1); // con b đã cấp tối đa
    expect(an()[0]!.disabled).toBe(true);
    s.panel.onInv([{ itemId: "an_a", qty: 3 }]);
    expect(an()[0]!.disabled).toBe(false);
    an()[0]!.onclick!();
    expect(s.sent.at(-1)).toEqual({ op: "feed", id: "a" });
    s.panel.on(view({ pets, feedLeft: 0 }));
    expect(an()).toHaveLength(0);
  });

  it("lời tác dụng theo cấp; tin sai dạng bị bỏ", () => {
    expect(linhThuPerkText(KINDS[0]!, 2)).toBe("Nhặt giúp đồ của mình trong 80 px");
    expect(linhThuPerkText(KINDS[1]!, 3)).toBe("+3% rơi đồ");
    expect(parseLinhThuView(null)).toBeNull();
    expect(parseLinhThuView({ pets: [], now: 1 })).toBeNull();
    expect(parseLinhThuView({ pets: [{ id: 1 }], egg: { id: "a" }, feedLeft: 1, now: 1 })).toEqual({
      pets: [],
      active: null,
      egg: null,
      feedLeft: 1,
      now: 1,
    });
  });

  it("cửa hàng chỉ bày trứng khi máy chủ bật cờ", () => {
    const egg = LINH_THU[0]!.eggItemId;
    const shop = SHOP_BY_NPC["duoc_su"]!.itemIds;
    shop.push(egg); // chưa có dữ liệu bán trứng: nhét tạm rồi gỡ
    try {
      const has = () => shopEntries("duoc_su").some((e) => e.itemId === egg);
      expect(linhThuEggHidden(egg, LINH_THU)).toBe(true);
      expect(has()).toBe(false);
      const s = setup();
      s.panel.on(view());
      expect(has()).toBe(true);
      s.panel.reset();
      expect(has()).toBe(false);
    } finally {
      shop.pop();
    }
  });
});
