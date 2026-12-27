// HTML hộp cửa hàng phục sức (#2658 d): nhóm theo ô, nút mua khoá đúng chỗ, mọi chuỗi thoát (không chèn được thẻ), chữ ví.
import type { CosmeticDef } from "@tien-gioi/shared";
import { describe, expect, it } from "vitest";
import { shopRows } from "./cosshop-model";
import { COSSHOP_EMPTY, cosShopRowsHtml, cosShopWalletText } from "./cosshop-view";

const mk = (
  over: Partial<CosmeticDef> & Pick<CosmeticDef, "id" | "slot" | "code">,
): CosmeticDef => ({
  name: over.id,
  desc: "Mô tả đủ câu.",
  for: "chung",
  source: { kind: "shop", price: 1000 },
  ...over,
});
const TABLE: CosmeticDef[] = [
  mk({
    id: "hat_re",
    slot: "hat",
    code: 2,
    name: "Mũ toả la",
    source: { kind: "shop", price: 1800 },
  }),
  mk({
    id: "hat_dat",
    slot: "hat",
    code: 3,
    name: "Mũ ngọc nghi",
    source: { kind: "shop", price: 3500 },
  }),
  mk({
    id: "acc_a",
    slot: "accessory",
    code: 2,
    name: "Dải lụa",
    source: { kind: "shop", price: 2600 },
  }),
];

/** Lấy thẻ nút mua của món `id` trong HTML. */
const buyBtn = (html: string, id: string): string =>
  new RegExp(`<button[^>]*data-cs-buy="${id}"[^>]*>[^<]*</button>`).exec(html)?.[0] ?? "";

describe("cosshop-view: cosShopRowsHtml", () => {
  it("rỗng thì chỉ có câu 'chưa có hàng', không có dòng nào", () => {
    const html = cosShopRowsHtml([], undefined);
    expect(html).toContain(COSSHOP_EMPTY);
    expect(html).not.toContain("<li");
    expect(html).not.toContain("data-cs-buy");
  });

  it("một nhóm mỗi ô có hàng (tiêu đề tên ô), mỗi món một dòng với nút chọn + giá + nút mua", () => {
    const rows = shopRows("nam", new Set(), 0, TABLE);
    const html = cosShopRowsHtml(rows, undefined);
    expect(html.match(/<section class="cs-group"/g)).toHaveLength(2);
    expect(html).toContain("Mũ phát quan");
    expect(html).toContain("Phụ kiện");
    expect(html.match(/<li class="cs-row/g)).toHaveLength(3);
    for (const id of ["hat_re", "hat_dat", "acc_a"]) {
      expect(html).toContain(`data-cs-pick="${id}"`);
      expect(html).toContain(`data-cs-buy="${id}"`);
    }
    expect(html).toContain("1.800 Linh thạch");
  });

  it("nút mua: mua được thì bật chữ 'Mua'; đã có thì khoá 'Đã có'; thiếu tiền thì khoá 'Thiếu tiền' và ghi thiếu bao nhiêu dưới giá", () => {
    const rows = shopRows("nam", new Set(["hat_dat"]), 2000, TABLE);
    const html = cosShopRowsHtml(rows, undefined);
    expect(buyBtn(html, "hat_re")).not.toContain("disabled");
    expect(buyBtn(html, "hat_re")).toContain(">Mua<");
    expect(buyBtn(html, "hat_dat")).toContain("disabled");
    expect(buyBtn(html, "hat_dat")).toContain(">Đã có<");
    expect(buyBtn(html, "acc_a")).toContain("disabled");
    expect(buyBtn(html, "acc_a")).toContain(">Thiếu tiền<");
    // số thiếu nằm ở dòng phụ DƯỚI GIÁ của đúng dòng đó (không ở nút: nút dài bóp hẹp cột tên); dòng đủ tiền / đã có không có dòng phụ
    expect(html).toContain('<span class="cs-miss">Thiếu 600 Linh thạch</span>');
    expect(html.match(/cs-miss/g)).toHaveLength(1);
    expect(html).toContain("cs-row is-owned"); // dòng đã có được đánh dấu
  });

  it("món đang mặc thử có `is-selected` + `aria-pressed=true`; món khác `aria-pressed=false`", () => {
    const rows = shopRows("nam", new Set(), 0, TABLE);
    const html = cosShopRowsHtml(rows, "hat_dat");
    expect(html.match(/is-selected/g)).toHaveLength(1);
    expect(html).toMatch(/data-cs-pick="hat_dat" aria-pressed="true"/);
    expect(html).toMatch(/data-cs-pick="hat_re" aria-pressed="false"/);
    expect(cosShopRowsHtml(rows, "khong_co")).not.toContain("is-selected");
  });

  it("thoát mọi chuỗi từ bảng: tên / mô tả có thẻ HTML không chèn được vào trang", () => {
    const xau = mk({
      id: "hat_xau",
      slot: "hat",
      code: 9,
      name: `<img src=x onerror=alert(1)>"`,
      desc: `<script>alert(2)</script> & '`,
    });
    const html = cosShopRowsHtml(shopRows("nam", new Set(), 99999, [xau]), "hat_xau");
    expect(html).not.toContain("<img");
    expect(html).not.toContain("<script");
    expect(html).toContain("&lt;img");
    expect(html).toContain("&lt;script&gt;");
    expect(html).toContain("&quot;");
  });
});

describe("cosshop-view: cosShopWalletText", () => {
  it("ví hợp lệ in số theo vi-VN; số rác coi là 0", () => {
    expect(cosShopWalletText(12500)).toBe("Ngươi có 12.500 Linh thạch.");
    for (const c of [Number.NaN, -3, Number.POSITIVE_INFINITY])
      expect(cosShopWalletText(c), String(c)).toBe("Ngươi có 0 Linh thạch.");
  });
});
