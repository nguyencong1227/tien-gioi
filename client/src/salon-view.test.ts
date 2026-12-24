import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import {
  LOOK_SALON_FEE,
  defaultLook,
  type CosmeticDef,
  type Gender,
  type Look,
} from "@tien-gioi/shared";
import { salonQuote, type SalonOffer } from "./salon-model";
import { SALON_GREETING, salonApplyLabel, salonPriceText, salonRowsHtml } from "./salon-view";

const def = (
  id: string,
  slot: CosmeticDef["slot"],
  code: number,
  name: string,
  forWho: CosmeticDef["for"],
  source: CosmeticDef["source"],
): CosmeticDef => ({ id, slot, code, name, desc: `Mô tả ${name}.`, for: forWho, source });
const START = { kind: "start" } as const;
const TABLE: readonly CosmeticDef[] = [
  def("f_1", "face", 1, "Mặt <một>", "chung", START), // tên có ký tự HTML: phải được thoát
  def("f_2", "face", 2, 'Mặt "hai"', "chung", START),
  def("f_ban", "face", 3, "Mặt bán", "chung", { kind: "shop", price: 500 }),
  def("h_1", "hair", 1, "Tóc một", "chung", START),
  def("h_2", "hair", 2, "Tóc hai", "chung", START),
];
const NONE: ReadonlySet<string> = new Set();
const base = (g: Gender = "nam"): Look => defaultLook(g, TABLE);
const quoteOf = (offer: SalonOffer, coin: number, draft: Look = { ...base(), hair: 2 }) =>
  salonQuote(base(), draft, offer, coin, "nam", NONE, TABLE);

describe("salon-view: các hàng chọn", () => {
  it("một hàng mỗi ô có từ 2 lựa chọn, theo thứ tự da / mặt / màu mắt / tóc / màu tóc, mỗi hàng hai nút ‹ ›", () => {
    const html = salonRowsHtml(base(), "nam", NONE, TABLE);
    const keys = [...html.matchAll(/data-salon-key="(\w+)" data-salon-step="-1"/g)].map(
      (m) => m[1],
    );
    expect(keys).toEqual(["skin", "face", "eyeColor", "hair", "hairColor"]);
    expect([...html.matchAll(/data-salon-step="1"/g)]).toHaveLength(5);
    expect([...html.matchAll(/<button /g)]).toHaveLength(10);
    expect(html).toContain("Tông da");
    expect(html).toContain("Khuôn mặt");
    expect(html).toContain("Màu mắt");
    expect(html).toContain("Màu tóc");
  });

  it("chữ hiện ra là lựa chọn của BẢN NHÁP; mọi chuỗi đã thoát HTML", () => {
    const html = salonRowsHtml({ ...base(), face: 2 }, "nam", NONE, TABLE);
    expect(html).toContain("Mặt &quot;hai&quot;");
    expect(html).not.toContain('Mặt "hai"');
    const first = salonRowsHtml(base(), "nam", NONE, TABLE);
    expect(first).toContain("Mặt &lt;một&gt;");
    expect(first).not.toContain("<một>");
    expect(first).not.toMatch(/<(?!\/?(div|span|button|output)\b)[a-z]/i); // không có thẻ lạ lọt vào
  });

  it("mục đã sở hữu mới có trong lựa chọn; ô chỉ còn một lựa chọn thì không có hàng", () => {
    const owned = new Set(["f_ban"]);
    expect(salonRowsHtml({ ...base(), face: 3 }, "nam", owned, TABLE)).toContain("Mặt bán");
    expect(salonRowsHtml({ ...base(), face: 3 }, "nam", NONE, TABLE)).not.toContain("Mặt bán"); // chưa có: chữ hiện "—"
    const one = TABLE.filter((d) => d.id !== "h_2");
    expect(salonRowsHtml(base(), "nam", NONE, one)).not.toContain('data-salon-key="hair"');
  });

  it("nút có nhãn đọc được cho trình đọc màn hình (tên ô + trước / sau)", () => {
    const html = salonRowsHtml(base(), "nam", NONE, TABLE);
    expect(html).toContain('aria-label="Khuôn mặt: lựa chọn trước"');
    expect(html).toContain('aria-label="Khuôn mặt: lựa chọn sau"');
    expect(html).toContain('<output class="look-value" aria-live="polite">');
  });
});

describe("salon-view: báo giá và nhãn nút", () => {
  const free: SalonOffer = { free: true, fee: 200 };
  const paid: SalonOffer = { free: false, fee: 200 };

  it("chưa đổi gì: nói trước giá của lần đổi; còn lần miễn phí thì 'miễn phí'", () => {
    const same = base();
    expect(salonPriceText(quoteOf(free, 0, same), free, 0)).toBe("Lần đầu đổi diện mạo miễn phí.");
    expect(salonPriceText(quoteOf(paid, 1234, same), paid, 1234)).toBe(
      "Mỗi lần đổi mất 200 Linh thạch (ngươi có 1.234 Linh thạch).",
    );
  });

  it("có đổi: miễn phí / phí + ví / thiếu tiền nói rõ cần bao nhiêu", () => {
    expect(salonPriceText(quoteOf(free, 0), free, 0)).toBe("Lần đầu: miễn phí.");
    expect(salonPriceText(quoteOf(paid, 500), paid, 500)).toBe(
      "Phí đổi: 200 Linh thạch (ngươi có 500 Linh thạch).",
    );
    expect(salonPriceText(quoteOf(paid, 50), paid, 50)).toBe(
      "Không đủ Linh thạch: cần 200 Linh thạch, ngươi có 50 Linh thạch.",
    );
  });

  it("dữ liệu lạ: ví rác hiện 0; phí rác chưa đổi gì hiện phí mặc định", () => {
    expect(salonPriceText(quoteOf(paid, Number.NaN), paid, Number.NaN)).toContain(
      "ngươi có 0 Linh thạch",
    );
    const weird: SalonOffer = { free: false, fee: Number.NaN };
    expect(salonPriceText(quoteOf(weird, 9999, base()), weird, 9999)).toContain(
      `${LOOK_SALON_FEE} Linh thạch`,
    );
  });

  it("nhãn nút: kèm giá chỉ khi bấm được VÀ phải trả; còn lại là nhãn trơn", () => {
    expect(salonApplyLabel(quoteOf(paid, 500))).toBe("Đổi diện mạo (200 Linh thạch)");
    expect(salonApplyLabel(quoteOf(free, 0))).toBe("Đổi diện mạo");
    expect(salonApplyLabel(quoteOf(paid, 50))).toBe("Đổi diện mạo"); // thiếu tiền: nút khoá, không hứa giá
    expect(salonApplyLabel(quoteOf(paid, 500, base()))).toBe("Đổi diện mạo"); // chưa đổi gì
  });

  it("lời chào là hằng của client, không chữ Hán", () => {
    expect(SALON_GREETING.length).toBeGreaterThan(20);
    expect(SALON_GREETING).not.toMatch(/[\u4e00-\u9fff]/);
  });
});

describe("salon: canh nối dây (mã nguồn)", () => {
  const read = (rel: string) => readFileSync(new URL(rel, import.meta.url), "utf8");
  const ui = read("./ui.ts");
  const panel = read("./panels/salon-modal.ts");
  const scene = read("./scenes/WorldScene.ts");
  const html = read("../index.html");
  const panels = read("./ui-panels.ts");

  it("hộp NẠP LƯỜI: ui-panels xuất `salon`, ui.ts không import tĩnh panel, không innerHTML ở ui.ts / panel", () => {
    expect(panels).toContain('export * as salon from "./panels/salon-modal"');
    expect(ui).not.toMatch(/from "\.\/panels\/salon-modal"/);
    const toggle = ui.slice(ui.indexOf("toggleSalon(force"), ui.indexOf("isSalonOpen()"));
    expect(toggle).not.toMatch(/innerHTML/);
    expect(panel).not.toMatch(/innerHTML/);
    expect(panel).toContain("fillSalonRows(");
    expect(panel).not.toMatch(/from "\.\.\/ui"/);
  });

  it("nút Đổi chỉ gửi tin đã qua salonPayload khi báo giá cho phép, rồi đóng hộp; mở / đóng qua modalStack + focus", () => {
    expect(panel).toMatch(
      /const msg = q\.canApply\s*\?\s*salonPayload\(d\.getNpc\(\), current, draft, gender, owned, table\)\s*:\s*undefined;\s*if \(!msg\) return;[\s\S]*?d\.requestClose\(\);\s*d\.onSalon\(msg\);/,
    );
    // Chỉ tính DÒNG MÃ, bỏ dòng chú thích: đột biến "chú thích dòng gọi" (review của A ở #2122) không được lọt qua `toContain`
    const code = panel
      .split("\n")
      .filter((l) => !l.trim().startsWith("//"))
      .join("\n");
    expect(code).toMatch(/^\s*modalStack\.push\(MODAL_ID\);/m);
    expect(code).toMatch(/^\s*modalStack\.remove\(MODAL_ID\);/m);
    expect(code).toMatch(/^\s*focusModal\(\$\(MODAL_ID\)\);/m);
    // `hide()` trả focus: dòng gọi phải nằm TRONG hàm `hide` (không chỉ đâu đó trong tệp). Từ #2000 nợ (c) canvas game có `tabindex=-1` nên `returnFocus()` không có người mở (`triggerEl`) focus được canvas;
    // `check-salon.mjs` (Chrome thật) kiểm `document.activeElement` là canvas sau Esc / ✕, ở đây canh thêm dòng gọi.
    const hide = code.slice(
      code.indexOf("export function hide"),
      code.indexOf("export function refresh"),
    );
    expect(hide).toMatch(/^\s*returnFocus\(\);/m);
  });

  it("ui.ts: Esc và đóng hết đóng hộp; tin wardrobe / ngoại hình / ví đổi thì hộp đang mở vẽ lại", () => {
    expect(ui).toMatch(/case "salon-modal":\s*this\.toggleSalon\(false\);\s*return true;/);
    expect(ui).toMatch(/if \(salonOpen\) \{\s*this\.toggleSalon\(false\);\s*closedAny = true;/);
    expect(ui).toMatch(
      /wardrobeRaw = raw;[\s\S]*?if \(salonOpen\) peekUiPanels\(\)\?\.salon\.refresh\(\)/,
    );
    expect(ui).toMatch(
      /currentCoin = m\.coin;\s*if \(salonOpen\) peekUiPanels\(\)\?\.salon\.refresh\(\)/,
    );
  });

  it("WorldScene gửi lookSalon (không gửi khi đang nối lại) bằng LOOK_MSG.salon", () => {
    expect(scene).toMatch(
      /onLookSalon: \(msg\) => !this\.isReconnecting && this\.room\.send\(LOOK_MSG\.salon, msg\)/,
    );
  });

  it("index.html có đủ id mà panel dùng (một khối #salon-modal, nút >= 40 px nhờ lớp chung)", () => {
    expect(html.match(/id="salon-modal"/g)).toHaveLength(1);
    for (const id of [
      "sl-title",
      "sl-greeting",
      "sl-close",
      "sl-status",
      "sl-canvas",
      "sl-preview-note",
      "sl-rot-l",
      "sl-rot-r",
      "sl-rows",
      "sl-price",
      "sl-apply",
    ])
      expect(html, id).toContain(`id="${id}"`);
    // mọi id panel lấy bằng $("...") đều có trong HTML
    for (const m of panel.matchAll(/\$\("(sl-[a-z-]+)"\)/g))
      expect(html, m[1]).toContain(`id="${m[1]}"`);
  });
});
