// Bố cục nút vòng cung (#3868): khe giữa các nút tính lại từ chính `hud-cung.css`; cờ; chỗ của nút Đột phá. Đo trên Chrome thật: `client/scripts/check-hud-cung.mjs`.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { hudCungWanted, placeBreak } from "./hud-cung";

const css = fs
  .readFileSync(path.join(path.dirname(fileURLToPath(import.meta.url)), "hud-cung.css"), "utf8")
  .replace(/\/\*[\s\S]*?\*\//g, "");

interface Spot {
  dx: number;
  dy: number;
  s: number;
}
/** Đọc `--dx / --dy / --s` theo thứ tự trong tệp; `when` chọn những khối thuộc tính có hiệu lực ở bố cục đang xét. */
function spots(when: string[]): Record<string, Spot> {
  const out: Record<string, Spot> = {};
  for (const m of css.matchAll(
    /html\.hud-cung((?:\[[^\]]+\])*) #([\w-]+) \{([^{}]*--dx[^{}]*)\}/g,
  )) {
    const attrs = [...m[1]!.matchAll(/\[[^\]]+\]/g)].map((a) => a[0]);
    if (!attrs.every((a) => when.includes(a))) continue;
    const num = (k: string) => {
      const v = new RegExp(`--${k}: (-?[\\d.]+)px`).exec(m[3]!);
      return v ? Number(v[1]) : undefined;
    };
    const old = out[m[2]!];
    out[m[2]!] = {
      dx: num("dx") ?? old!.dx,
      dy: num("dy") ?? old!.dy,
      s: num("s") ?? old!.s,
    };
  }
  return out;
}
const LAND = '[data-orient="landscape"]';
const PORT = '[data-orient="portrait"]';
const DPAD = '[data-touch-scheme="dpad"]';
const SQUARE = new Set(["quick-1", "quick-2", "btn-menu"]);

describe("hud-cung.css: các nút không chạm nhau", () => {
  it.each([
    ["dọc, cần điều khiển nổi", [PORT]],
    ["dọc, D-pad", [PORT, DPAD]],
    ["ngang, cần điều khiển nổi", [LAND]],
    ["ngang, D-pad", [LAND, DPAD]],
  ])("%s: đủ nút, khe >= 8 px, ô chiêu >= 56, nút khác >= 44", (_n, when) => {
    const at = Object.entries(spots(when));
    expect(at).toHaveLength(when.includes(PORT) ? 15 : 14); // màn dọc thêm ☰
    for (const [id, p] of at)
      expect(p.s, id).toBeGreaterThanOrEqual(/slot|slash/.test(id) ? 56 : 44);
    for (let i = 0; i < at.length; i++)
      for (let j = i + 1; j < at.length; j++) {
        const [ia, a] = at[i]!;
        const [ib, b] = at[j]!;
        const half = (a.s + b.s) / 2;
        const ax = Math.abs(a.dx - b.dx);
        const ay = Math.abs(a.dy - b.dy);
        const box = Math.hypot(Math.max(0, ax - half), Math.max(0, ay - half));
        const round = SQUARE.has(ia) || SQUARE.has(ib) ? -1 : Math.hypot(ax, ay) - half;
        expect(Math.max(box, round), `${ia} ~ ${ib}`).toBeGreaterThanOrEqual(7.95);
      }
  });
});

describe("cỡ nút Nhỏ / Vừa / Lớn (mục 151.7)", () => {
  // mọi khối khai hệ số: chọn lọc theo `data-co-nut`, kể cả khối trong @media
  const khoi = [...css.matchAll(/html\.hud-cung(\[data-co-nut="(\w+)"\])? \{([^{}]*)\}/g)];
  const so = (co: string, k: string) =>
    khoi
      .filter((m) => m[2] === co)
      .flatMap((m) => [...m[3]!.matchAll(new RegExp(`--${k}: ([\\d.]+);`, "g"))])
      .map((m) => Number(m[1]));
  it("Nhỏ chỉ thu cỡ nên khe không hẹp đi; Lớn không màn nào nhỏ hơn Vừa", () => {
    expect(so("nho", "k")).toEqual([]);
    expect(so("nho", "z")).toEqual([0.88]);
    expect(so("lon", "z")).toEqual([]);
    expect(Math.max(...so("lon", "k"))).toBeGreaterThan(1.1);
    expect(Math.min(...so("lon", "k"))).toBeGreaterThanOrEqual(1);
  });
  it("cỡ nút có sàn 44 px", () => {
    expect(css).toContain("--w: max(44px, var(--s) * var(--z));");
  });
});

describe("cờ ?hud=", () => {
  it("cung bật, cu tắt", () => {
    expect(hudCungWanted("?hud=cung")).toBe(true);
    expect(hudCungWanted("?hud=cu")).toBe(false);
  });
  it("thiếu hoặc lạ: theo mặc định", () => {
    expect(hudCungWanted("?hud=x")).toBe(hudCungWanted(""));
  });
});

/** DOM giả tối thiểu (dự án không có jsdom): cây cha / con đủ cho `placeBreak`. */
class El {
  parentElement: El | null = null;
  kids: El[] = [];
  cls = new Set<string>();
  classList = { contains: (c: string) => this.cls.has(c) };
  constructor(
    readonly id: string,
    kids: El[] = [],
  ) {
    for (const k of kids) this.insertBefore(k, null);
  }
  get nextSibling(): El | null {
    const k = this.parentElement?.kids ?? [];
    return k[k.indexOf(this) + 1] ?? null;
  }
  querySelector(): El | null {
    return this.kids.find((k) => k.id === "exp") ?? null;
  }
  insertBefore(el: El, before: El | null): void {
    const from = el.parentElement;
    if (from) from.kids.splice(from.kids.indexOf(el), 1);
    this.kids.splice(before ? this.kids.indexOf(before) : this.kids.length, 0, el);
    el.parentElement = this;
  }
}
function page() {
  const btn = new El("sk-break");
  const hud = new El("hud", [new El("exp"), new El("chips")]);
  const menu = new El("hud-menu-items", [new El("btn-char")]);
  const skills = new El("skills", [btn, new El("sk-med")]);
  const root = new El("html", [hud, menu, skills]);
  root.cls.add("hud-cung");
  const all = [hud, menu, skills, btn, ...skills.kids];
  const doc = {
    documentElement: root,
    getElementById: (id: string) => all.find((e) => e.id === id) ?? null,
  } as unknown as Document;
  const ids = (e: El) => e.kids.map((k) => k.id);
  return { btn, hud, menu, skills, root, doc, ids };
}

describe("placeBreak", () => {
  it("chưa đủ tu vi: vào menu; đủ: ngay dưới thanh tu vi; hết đủ: về menu", () => {
    const p = page();
    placeBreak(p.doc);
    expect(p.ids(p.menu)).toEqual(["btn-char", "sk-break"]);
    p.btn.cls.add("ready");
    placeBreak(p.doc);
    expect(p.ids(p.hud)).toEqual(["exp", "sk-break", "chips"]);
    p.btn.cls.delete("ready");
    placeBreak(p.doc);
    expect(p.ids(p.menu)).toEqual(["btn-char", "sk-break"]);
  });
  it("tắt bố cục: về đúng chỗ cũ, trước nút Đả tọa", () => {
    const p = page();
    placeBreak(p.doc);
    p.root.cls.delete("hud-cung");
    placeBreak(p.doc);
    expect(p.ids(p.skills)).toEqual(["sk-break", "sk-med"]);
  });
});

describe("hình chiêu trong nút vòng cung (#3919)", () => {
  const khai = (sel: string, prop: string) =>
    [...css.matchAll(/([^{}]+)\{([^{}]*)\}/g)]
      .filter((m) => m[1]!.split(",").some((s) => s.trim() === sel))
      .map((m) => new RegExp(`(?:^|[;\\s])${prop}:\\s*([^;]+);`).exec(m[2]!)?.[1])
      .filter((v) => v !== undefined)
      .at(-1);
  const O = "html.hud-cung #skill-slots .sk.slot";
  const CO = "calc(36px * var(--z))"; // theo cỡ nút, cỡ Vừa là 36
  it("hình 36 px nhân cỡ nút, khung và svg cùng cỡ; chấm tầng nằm ngoài dòng chảy, sát đáy", () => {
    for (const s of [`${O} .ico`, `${O} .ico svg`])
      expect([khai(s, "width"), khai(s, "height")], s).toEqual([CO, CO]);
    expect(khai(`${O} .pips`, "position")).toBe("absolute");
  });
  it("bảng giữ ô để đổi: hình 36 px, hình món không bị bo góc cắt", () => {
    for (const s of ["#giu-o .go-hinh", "#giu-o .go-hinh svg"])
      expect([khai(s, "width"), khai(s, "height")], s).toEqual(["36px", "36px"]);
    expect(khai("#giu-o .go-hinh.hinh-mon", "border-radius")).toBe("0");
  });
  it("bảng giữ ô để đổi: cỡ ô khớp giu-o.ts, đủ cao cho hình và ba dòng tên 12 px", () => {
    const ts = fs.readFileSync(
      path.join(path.dirname(fileURLToPath(import.meta.url)), "giu-o.ts"),
      "utf8",
    );
    const so = (ten: string) => `${new RegExp(`const ${ten} = (\\d+);`).exec(ts)![1]}px`;
    const o = "#giu-o > div";
    expect([khai(o, "width"), khai(o, "height")]).toEqual([so("CELL"), so("CELL_H")]);
    expect(Number.parseInt(khai(o, "height")!)).toBeGreaterThanOrEqual(4 + 36 + 2 + 3 * 12 * 1.15);
  });
  it("chấm tầng không đè hình: nút 56, viền 2, hình canh giữa rồi nhấc lên theo margin-top", () => {
    const trong = 56 - 2 * 2;
    const dayHinh = (trong - 36) / 2 - Number.parseFloat(khai(`${O} .ico`, "margin-top")!) / 2;
    const day = Number(/^auto 0 (\d+)px$/.exec(khai(`${O} .pips`, "inset")!)![1]);
    // chấm cao 7 px
    expect(dayHinh).toBeGreaterThanOrEqual(day + 7);
  });
});
