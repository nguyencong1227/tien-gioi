import { existsSync, readFileSync } from "node:fs";
import { afterEach, describe, expect, it } from "vitest";
import { DONG_PHU_PRICE, LINH_DUOC, type DongPhuRequest } from "@tien-gioi/shared";
import { compositeOver, contrast, parseHex } from "./contrast";
import {
  DongPhuPanel,
  dongPhuRecipeHidden,
  dongPhuWait,
  parseDongPhuView,
  plotFrame,
} from "./dong-phu-ui";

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
  hidden = false;
  scrollTop = 0;
  onerror?: () => void;
  style: Record<string, string> = {};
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

  const plotsOf = (now: number) => [
    { herbId: LINH_DUOC[2]!.id, ripeAt: now - 1 },
    null,
    { herbId: LINH_DUOC[1]!.id, ripeAt: now + H },
    { herbId: LINH_DUOC[3]!.id, ripeAt: now },
  ];
  const openWith = (plots: unknown[]) => {
    const s = setup();
    current = s.panel;
    const on = (p: unknown[]) =>
      s.panel.on({ owned: true, harvestLeft: 8, now: SERVER_NOW, plots: p });
    on(plots);
    s.btn()!.onclick!();
    const find = (c: string) => s.body.all().filter((n) => n.className === c);
    return { ...s, on, find };
  };

  it("cảnh phòng ghép từ hai tờ đúng y hình đã duyệt, luống theo trạng thái thật", async () => {
    const nap = (f: string) => import(new URL(f, import.meta.url).href);
    const { canhPhong, HINH } = await nap("../scripts/canh-quan/vung/dong-phu.mjs");
    const { toPhong, toLuong } = await nap("../scripts/canh-quan/dong-goi-dong-phu.mjs");
    const { decodePNG } = await nap("../scripts/avatar/surface.mjs");
    const doc = (f: string) =>
      decodePNG(readFileSync(new URL(`../public/assets/dong-phu/${f}.png`, import.meta.url)));
    const hex = (h: { data: Uint8Array }) => Buffer.from(h.data).toString("hex");
    const [phong, luong] = [doc("phong"), doc("luong")];
    expect(hex(phong) === hex(toPhong()), "phong.png cũ: chạy npm run dong-phu").toBe(true);
    expect(hex(luong) === hex(toLuong()), "luong.png cũ: chạy npm run dong-phu").toBe(true);

    const s = openWith(plotsOf(SERVER_NOW));
    const o = s.find("dong-phu-luong").map((n) => {
      const [x, y] = [parseInt(n.style.left!), parseInt(n.style.top!)];
      return [x, y, Math.abs(parseInt(n.style.backgroundPosition!)) / 32] as const;
    });
    expect(o.map((v) => v[2])).toEqual([7, 0, 2, 8]);
    // dán từng luống như trình duyệt dán, so với cảnh vẽ thẳng một lượt
    for (const [x, y, k] of o)
      for (let q = 0; q < 32; q++)
        for (let p = 0; p < 32; p++)
          if (luong.alpha(k * 32 + p, q)) phong.set(x + p, y + q, luong.rgb(k * 32 + p, q));
    const goc = canhPhong({ tt: null });
    const ve = [
      [2, 2],
      [0, 0],
      [1, 1],
      [3, 2],
    ] as const;
    ve.forEach(([loai, tt], i) => goc.blit(HINH.luong.ve(loai, tt).s, o[i]![0], o[i]![1]));
    expect(hex(phong) === hex(goc)).toBe(true);
    // toạ độ luống trong bảng trùng chỗ bày của tờ đã duyệt: luống trống cả bốn thì y hệt `canhPhong`
    const trong = canhPhong({ tt: null });
    for (const [x, y] of o) trong.blit(HINH.luong.ve(0, 0).s, x, y);
    expect(hex(trong) === hex(canhPhong({ tt: [0, 0, 0, 0] }))).toBe(true);
  });

  it("loài lạ vẽ luống trống; đúng giờ chín thì đổi khung", () => {
    expect(plotFrame({ herbId: "constructor", ripeAt: 0 }, 1)).toBe(0);
    expect(plotFrame(undefined, 1)).toBe(0);
    expect(plotFrame({ herbId: herb.id, ripeAt: 10 }, 9)).toBe(1);
    expect(plotFrame({ herbId: herb.id, ripeAt: 10 }, 10)).toBe(5);
  });

  it("vẽ lại giữ nguyên phần tử cảnh và vị trí cuộn; mất hình thì ẩn cảnh, chữ vẫn đủ", () => {
    const s = openWith([null, null, null, null]);
    const [canh] = s.find("dong-phu-canh");
    s.find("dong-phu-body")[0]!.scrollTop = 120;
    s.on(plotsOf(SERVER_NOW));
    expect(s.find("dong-phu-canh")).toEqual([canh]);
    expect(s.find("dong-phu-canh")[0] === canh).toBe(true);
    expect(s.find("dong-phu-body")[0]!.scrollTop).toBe(120);
    canh!.all().find((n) => n.src)!.onerror!();
    expect(canh!.hidden).toBe(true);
    expect(s.text()).toContain("đã chín");
    s.btn()!.onclick!(); // đóng rồi mở lại: thử tải hình lần nữa, về đầu bảng
    s.btn()!.onclick!();
    expect(s.find("dong-phu-canh")[0]!.hidden).toBe(false);
    expect(s.find("dong-phu-body")[0]!.scrollTop).toBe(0);
  });

  it("chưa mở động phủ thì không tải cảnh phòng", () => {
    const s = setup();
    current = s.panel;
    s.panel.on({ owned: false, plots: [], harvestLeft: 0, now: SERVER_NOW });
    s.btn()!.onclick!();
    expect(s.body.all().some((n) => n.src.includes("/dong-phu/"))).toBe(false);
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
