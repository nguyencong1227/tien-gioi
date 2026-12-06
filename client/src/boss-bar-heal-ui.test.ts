// Thanh máu trùm: phần hồi máu "cắt được" (#1606) ở lớp DOM (`BossBarDom`) và nối HTML. Không có jsdom trong repo nên dùng Document GIẢ tối thiểu (chỉ những gì `BossBarDom` đụng tới);
// kiểm trong Chrome thật vẫn là việc của `check-boss-bar.mjs`.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { BossBarDom } from "./boss-bar-ui";
import type { BossBarModel } from "./boss-bar";

const html = readFileSync(new URL("../index.html", import.meta.url), "utf8");
const css = readFileSync(new URL("./style.css", import.meta.url), "utf8");
const scene = readFileSync(new URL("./scenes/WorldScene.ts", import.meta.url), "utf8");

class FakeEl {
  hidden = false;
  textContent = "";
  className = "";
  title = "";
  style: Record<string, string> = {};
  readonly attrs = new Map<string, string>();
  readonly classes = new Set<string>();
  readonly children: FakeEl[] = [];
  parentElement: FakeEl | null = null;
  readonly classList = {
    contains: (c: string) => this.classes.has(c),
    toggle: (c: string, on?: boolean) => {
      if (on === undefined ? !this.classes.has(c) : on) this.classes.add(c);
      else this.classes.delete(c);
    },
  };
  setAttribute(k: string, v: string) {
    this.attrs.set(k, v);
  }
  querySelectorAll() {
    return [] as FakeEl[];
  }
  append(...c: FakeEl[]) {
    for (const x of c) {
      x.parentElement = this;
      this.children.push(x);
    }
  }
}

/** Document giả: mọi id mà `BossBarDom` đòi đều có phần tử; `castFill` có cha (thanh gồng) như trong HTML thật. */
function fakeDoc() {
  const els = new Map<string, FakeEl>();
  const get = (id: string) => {
    if (!els.has(id)) els.set(id, new FakeEl());
    return els.get(id)!;
  };
  get("boss-bar-castfill").parentElement = new FakeEl();
  const doc = {
    getElementById: (id: string) => (id === "boss-bar-art" ? null : get(id)),
    createElement: () => new FakeEl(),
  };
  return { doc: doc as unknown as Document, get };
}

const model = (o: Partial<BossBarModel> = {}): BossBarModel => ({
  id: "m1",
  kind: "mang",
  name: "Xích Mãng",
  hp: 8000,
  maxHp: 10_000,
  frac: 0.8,
  phase: 0,
  phaseCount: 2,
  marks: [50],
  castName: null,
  castFrac: 0,
  roaring: false,
  enrageFlash: false,
  enraged: false,
  armor: null,
  summonN: null,
  heal: null,
  healNote: null,
  ...o,
});

// `BossBarDom` kiểm `art instanceof HTMLImageElement`: node không có lớp này
(globalThis as { HTMLImageElement?: unknown }).HTMLImageElement ??= class {};

describe("BossBarDom: hồi máu cắt được (#1606)", () => {
  it("đang vận công: chữ nhắc dồn sát thương để CẮT kèm % đã dồn; dòng ghi chú hiện; thanh có lớp healing", () => {
    const { doc, get } = fakeDoc();
    const bar = new BossBarDom(doc);
    bar.update(model({ castName: "Hồi huyết", castFrac: 0.4, heal: { cutPct: 50 } }));
    const heal = get("boss-bar-heal");
    expect(heal.hidden).toBe(false);
    expect(heal.textContent).toBe("💚 Trùm đang hồi máu: dồn sát thương để CẮT (50%)");
    expect(get("boss-bar-notes").hidden).toBe(false);
    expect(get("boss-bar").classes.has("healing")).toBe(true);
    expect(get("boss-bar").attrs.get("aria-valuetext")).toBeUndefined(); // aria nằm trên track, không trên thanh
    expect(get("boss-bar-track").attrs.get("aria-valuetext")).toMatch(/đang vận công hồi máu/);
  });

  it("không biết % đã dồn: chữ nhắc vẫn hiện, không có ngoặc số", () => {
    const { doc, get } = fakeDoc();
    new BossBarDom(doc).update(model({ heal: { cutPct: null } }));
    expect(get("boss-bar-heal").textContent).toBe("💚 Trùm đang hồi máu: dồn sát thương để CẮT");
  });

  it("kết quả: đã hồi (có số, định dạng vi-VN) / đã cắt; hết ghi chú thì ẩn cả dòng và cả vùng ghi chú", () => {
    const { doc, get } = fakeDoc();
    const bar = new BossBarDom(doc);
    bar.update(model({ healNote: { state: "done", amount: 1234 } }));
    expect(get("boss-bar-heal").textContent).toBe(`💚 Trùm hồi +${(1234).toLocaleString("vi-VN")}`);
    bar.update(model({ healNote: { state: "cut", amount: 0 } }));
    expect(get("boss-bar-heal").textContent).toBe("✂ Đã CẮT hồi máu của trùm");
    bar.update(model());
    expect(get("boss-bar-heal").hidden).toBe(true);
    expect(get("boss-bar-heal").textContent).toBe("");
    expect(get("boss-bar-notes").hidden).toBe(true);
    expect(get("boss-bar").classes.has("healing")).toBe(false);
  });

  it("vận công thắng kết quả cũ (chữ nhắc cắt đè dòng kết quả); giáp / gọi quái vẫn giữ vùng ghi chú mở khi không có hồi máu", () => {
    const { doc, get } = fakeDoc();
    const bar = new BossBarDom(doc);
    bar.update(model({ heal: { cutPct: 10 }, healNote: { state: "done", amount: 5 } }));
    expect(get("boss-bar-heal").textContent).toMatch(/dồn sát thương để CẮT/);
    bar.update(model({ summonN: 2 }));
    expect(get("boss-bar-heal").hidden).toBe(true);
    expect(get("boss-bar-notes").hidden).toBe(false);
  });
});

describe("nối HTML: #boss-bar-heal", () => {
  it("index.html có #boss-bar-heal ẩn mặc định, nằm trong #boss-bar-notes, role=status", () => {
    const m = html.match(/<span id="boss-bar-heal"[^>]*>/);
    expect(m, "thiếu <span id=boss-bar-heal>").not.toBeNull();
    expect(m![0]).toContain("hidden");
    expect(m![0]).toContain('role="status"');
    const notes = html.indexOf('id="boss-bar-notes"');
    const heal = html.indexOf('id="boss-bar-heal"');
    const section = html.indexOf("</section>", notes);
    expect(notes).toBeGreaterThan(0);
    expect(heal).toBeGreaterThan(notes);
    expect(heal).toBeLessThan(section);
  });
});

describe("nối WorldScene: bossCast mang khí huyết lúc bắt đầu, bossHeal vào tracker", () => {
  it("bossCast truyền hp của trùm cho onCast (để tính % đã dồn); case bossHeal gọi onHeal với state / amount của fx", () => {
    expect(scene).toMatch(/this\.state\.monsters\.get\(m\.by\)\?\.hp/);
    expect(scene).toMatch(
      /case "bossHeal":[\s\S]{0,400}this\.bossFx\.onHeal\(m\.by, m\.state, m\.amount, this\.time\.now\)/,
    );
  });
});

describe("style.css: lớp healing có kiểu thật", () => {
  it("`.boss-bar.healing` có viền (lớp do `BossBarDom` bật khi trùm vận công hồi máu không còn là lớp chết)", () => {
    const block = css.match(/\.boss-bar\.healing \{[^}]*\}/)?.[0] ?? "";
    expect(block, "thiếu .boss-bar.healing").toMatch(/outline: 1px solid rgba\(120, 220, 150/);
  });
});
