// Thanh máu trùm: phần hồi máu "cắt được" (#1606) ở lớp DOM (`BossBarDom`) và nối HTML. Không có jsdom trong repo nên dùng Document GIẢ tối thiểu (chỉ những gì `BossBarDom` đụng tới);
// kiểm trong Chrome thật vẫn là việc của `check-boss-bar.mjs`.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { BossBarDom } from "./boss-bar-ui";
import { gdIconHtml } from "./gd-icon";
import type { BossBarModel } from "./boss-bar";

const html = readFileSync(new URL("../index.html", import.meta.url), "utf8");
const css = readFileSync(new URL("./style.css", import.meta.url), "utf8");
const scene = readFileSync(new URL("./scenes/WorldScene.ts", import.meta.url), "utf8");

class FakeEl {
  hidden = false;
  private txt = "";
  get textContent(): string {
    return this.txt;
  }
  // gán chữ xoá mọi con, kể cả cặp hình đã chèn (như DOM thật)
  set textContent(v: string) {
    this.txt = v;
    this.html.length = 0;
  }
  className = "";
  title = "";
  style: Record<string, string> = {};
  readonly attrs = new Map<string, string>();
  readonly classes = new Set<string>();
  readonly children: FakeEl[] = [];
  /** mã HTML mà `setGdText` chèn (cặp emoji cũ / hình mới), theo thứ tự */
  readonly html: string[] = [];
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
  // chuỗi = nút văn bản (đường của `setGdText`): nối vào chữ như DOM thật; phần tử thì thành con
  append(...c: (FakeEl | string)[]) {
    for (const x of c) {
      if (typeof x === "string") {
        this.txt += x;
        continue;
      }
      x.parentElement = this;
      this.children.push(x);
    }
  }
  // chữ của phần tử sau khi chèn = chữ trong mã HTML bỏ thẻ (hình không có chữ, chỉ còn emoji cũ), như `textContent` của DOM thật
  insertAdjacentHTML(_pos: "beforeend", h: string) {
    this.html.push(h);
    this.txt += h.replace(/<[^>]*>/g, "");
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

  it("G3a-3 (lát 7): ký hiệu đầu dòng giáp / hồi máu / đã cắt là cặp emoji cũ + hình của bảng (khiên, tim, kéo); chữ của dòng không đổi; chữ không đổi thì không ghi lại", () => {
    const { doc, get } = fakeDoc();
    const bar = new BossBarDom(doc);
    const heal = get("boss-bar-heal");
    const armor = get("boss-bar-armor");
    bar.update(model({ heal: { cutPct: 50 }, armor: { pct: 40, leftMs: 2500 } }));
    expect(heal.html).toEqual([gdIconHtml("tim")]);
    expect(armor.html).toEqual([gdIconHtml("khien")]);
    expect(armor.textContent).toBe("🛡 Giáp: nhận 40% sát thương (3 s)");
    // hình là trang trí (chữ cạnh nó đã nói giáp / hồi máu), không mang nhãn
    for (const h of [...heal.html, ...armor.html]) expect(h).toContain('aria-hidden="true"');
    // cùng chữ: không ghi lại DOM (cặp hình cũ còn nguyên là CHÍNH mảng đó, không bị dựng lại)
    const dau = heal.html[0];
    heal.html[0] = "dau-vet";
    bar.update(model({ heal: { cutPct: 50 }, armor: { pct: 40, leftMs: 2400 } }));
    expect(heal.html).toEqual(["dau-vet"]);
    heal.html[0] = dau!;
    // số giây của giáp đổi: ghi lại, vẫn đúng một cặp khiên
    bar.update(model({ heal: { cutPct: 50 }, armor: { pct: 40, leftMs: 1500 } }));
    expect(armor.textContent).toBe("🛡 Giáp: nhận 40% sát thương (2 s)");
    expect(armor.html).toEqual([gdIconHtml("khien")]);
    // đã hồi: tim; đã cắt: kéo (không còn tim); hết ghi chú: không còn hình nào
    bar.update(model({ healNote: { state: "done", amount: 1234 } }));
    expect(heal.html).toEqual([gdIconHtml("tim")]);
    expect(armor.html).toEqual([]);
    bar.update(model({ healNote: { state: "cut", amount: 0 } }));
    expect(heal.html).toEqual([gdIconHtml("keo")]);
    // đang vận công lần nữa trong lúc dòng "đã cắt" của lượt trước chưa tắt: dòng đang vận công (tim) thắng
    bar.update(model({ heal: { cutPct: null }, healNote: { state: "cut", amount: 0 } }));
    expect(heal.html).toEqual([gdIconHtml("tim")]);
    bar.update(model());
    expect(heal.html).toEqual([]);
    expect(heal.textContent).toBe("");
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
