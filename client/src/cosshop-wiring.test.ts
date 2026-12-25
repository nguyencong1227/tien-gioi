// Canh nối dây của hộp Tiệm Phục Sức (#2658 d): giao diện DOM không chạy được ở môi trường node, nên canh mã nguồn; hành vi thật do `e2e:phuc-suc` (Chrome thật, `check-cosshop.mjs`).
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const read = (rel: string) => readFileSync(new URL(rel, import.meta.url), "utf8");
const ui = read("./ui.ts");
const panel = read("./panels/cosshop-modal.ts");
const scene = read("./scenes/WorldScene.ts");
const main = read("./main.ts");
const html = read("../index.html");
const css = read("./style.css");
const panels = read("./ui-panels.ts");
/** Chỉ dòng MÃ (bỏ dòng chú thích): đột biến "chú thích dòng gọi" không được lọt qua `toContain`. */
const code = (s: string) =>
  s
    .split("\n")
    .filter((l) => !l.trim().startsWith("//") && !l.trim().startsWith("*"))
    .join("\n");

describe("cosshop: canh nối dây (mã nguồn)", () => {
  it("hộp NẠP LƯỜI: ui-panels xuất `cosShop`, ui.ts không import tĩnh panel, không innerHTML ở ui.ts / panel", () => {
    expect(panels).toContain('export * as cosShop from "./panels/cosshop-modal"');
    expect(ui).not.toMatch(/from "\.\/panels\/cosshop-modal"/);
    const toggle = ui.slice(ui.indexOf("toggleCosShop(force"), ui.indexOf("isCosShopOpen()"));
    expect(toggle).not.toMatch(/innerHTML/);
    expect(panel).not.toMatch(/innerHTML/);
    expect(panel).toContain("fillCosShopRows(");
    expect(panel).not.toMatch(/from "\.\.\/ui"/);
  });

  it("nút Mua chỉ gửi tin đã qua shopBuyPayload (đã có / thiếu tiền thì không gửi), chống bấm đúp, và GIỮ hộp mở (máy chủ đáp bằng toast + wardrobe + ví)", () => {
    const c = code(panel);
    const buy = c.slice(c.indexOf("const buy = el"), c.indexOf('$("cs-rot-l")'));
    expect(buy).toMatch(/shopBuyPayload\(d\.getNpc\(\), row\)/);
    expect(buy).toMatch(/if \(!msg\) return;/);
    expect(buy).toMatch(/BUY_GUARD_MS/);
    expect(buy).toMatch(/d\.onBuy\(msg\);/);
    expect(buy).not.toMatch(/requestClose\(\)/); // mua xong hộp vẫn mở để thấy dòng chuyển "Đã có"
    // nút khoá (`disabled`) thì bỏ qua ngay
    expect(buy).toMatch(/buy\.disabled/);
  });

  it("mặc thử: bấm tên đổi `selectedId` (bấm lại thì bỏ) và xem trước vẽ ngoại hình qua shopTryOn; không gửi tin nào", () => {
    const c = code(panel);
    const pick = c.slice(c.indexOf("const pick = el"), c.indexOf("const buy = el"));
    expect(pick).toMatch(/selectedId = id === selectedId \? undefined :/);
    expect(pick).not.toMatch(/onBuy|send\(/);
    expect(c).toMatch(/setLook\(gender, shopTryOn\(current, sel\), app\?\.robe, app\?\.weapon\)/);
  });

  it("mở / đóng qua modalStack + focus; hide() trả focus (canvas game có tabindex=-1)", () => {
    const c = code(panel);
    expect(c).toMatch(/^\s*modalStack\.push\(MODAL_ID\);/m);
    expect(c).toMatch(/^\s*modalStack\.remove\(MODAL_ID\);/m);
    expect(c).toMatch(/^\s*focusModal\(\$\(MODAL_ID\)\);/m);
    const hide = c.slice(c.indexOf("export function hide"), c.indexOf("export function refresh"));
    expect(hide).toMatch(/^\s*returnFocus\(\);/m);
  });

  it("ui.ts: Esc và đóng hết đóng hộp; tin wardrobe / ngoại hình / ví đổi thì hộp đang mở vẽ lại", () => {
    expect(ui).toMatch(/case "cosshop-modal":\s*this\.toggleCosShop\(false\);\s*return true;/);
    expect(ui).toMatch(/if \(cosShopOpen\) \{\s*this\.toggleCosShop\(false\);\s*closedAny = true;/);
    const refreshes =
      ui.match(/if \(cosShopOpen\) peekUiPanels\(\)\?\.cosShop\.refresh\(\);/g) ?? [];
    expect(refreshes).toHaveLength(3); // onWardrobe, onMyLookChanged, onWallet
    expect(ui).toMatch(/onBuy: \(msg\) => callbacks\?\.onLookBuy\?\.\(msg\)/);
  });

  it("WorldScene: gửi lookBuy (không gửi khi đang nối lại), mở hộp khi nói chuyện với người bán (cờ lớp bật), tự đóng khi rời tầm", () => {
    expect(scene).toMatch(
      /onLookBuy: \(msg\) => !this\.isReconnecting && this\.room\.send\(LOOK_MSG\.buy, msg\)/,
    );
    expect(scene).toMatch(
      /if \(avatarLayersOn\(\) && isCosShopNpc\(this\.closestNpcId\)\) \{\s*ui\.openCosShop\(this\.closestNpcId\);\s*return;/,
    );
    // Thợ Tóc trước, người bán sau, hộp thoại thường (`talk`) sau cùng
    const talk = scene.indexOf('this.room.send("talk", { npcId: this.closestNpcId })');
    expect(scene.indexOf("ui.openSalon(this.closestNpcId)")).toBeLessThan(
      scene.indexOf("ui.openCosShop(this.closestNpcId)"),
    );
    expect(scene.indexOf("ui.openCosShop(this.closestNpcId)")).toBeLessThan(talk);
    expect(scene).toMatch(
      /ui\.isCosShopOpen\(\) &&\s*isCosShopNpc\(ui\.getCosShopNpc\(\)\) &&\s*bestNpc\?\.id !== ui\.getCosShopNpc\(\)\s*\)\s*ui\.toggleCosShop\(false\)/,
    );
  });

  it("hộp mở thì chặn bấm xuyên xuống bản đồ (cùng nhóm với hộp Thợ Tóc / Thủ Môn)", () => {
    expect(scene).toMatch(
      /ui\.isTowerGateOpen\(\) \|\|\s*ui\.isSalonOpen\(\) \|\|\s*ui\.isCosShopOpen\(\) \|\|\s*ui\.isDialogOpen\(\)/,
    );
  });

  it("index.html: hộp là dialog modal có tiêu đề, và MỌI id mà panel dùng đều có trong trang", () => {
    const sec = html.slice(html.indexOf('id="cosshop-modal"'));
    const open = sec.slice(0, sec.indexOf(">"));
    expect(open).toContain('role="dialog"');
    expect(open).toContain('aria-modal="true"');
    expect(open).toContain('aria-labelledby="cs-title"');
    for (const m of panel.matchAll(/\$\("(cs-[a-z-]+)"\)|bindTap\("(cs-[a-z-]+)"/g)) {
      const id = m[1] ?? m[2];
      expect(html, `thiếu id ${id}`).toContain(`id="${id}"`);
    }
    expect(html).toContain('id="cosshop-modal"');
  });

  it("CSS: nút chọn / Mua >= 40 px (cảm ứng); hộp rộng như bảng Ngoại trang và Thợ Tóc; mỗi dòng hai tầng (tên trọn hàng, giá + nút ở dưới); nút khoá KHÁC nút bật", () => {
    const rule = (sel: string) =>
      new RegExp(`${sel.replace(".", "\\.")}\\s*\\{([^}]*)\\}`).exec(css)?.[1] ?? "";
    expect(Number(/min-height:\s*(\d+)px/.exec(rule(".cs-buy"))?.[1])).toBeGreaterThanOrEqual(40);
    expect(Number(/min-height:\s*(\d+)px/.exec(rule(".cs-pick"))?.[1])).toBeGreaterThanOrEqual(40);
    expect(css).toMatch(/\.sheet#salon-modal,\s*\.sheet#cosshop-modal \{\s*--sheet-w: 560px;/);
    // bố cục hai tầng ở MỌI cỡ màn: tên trọn hàng (không bị nút dài bóp hẹp), giá cột 1, nút cột 2
    expect(rule(".cs-pick")).toMatch(/grid-column:\s*1 \/ -1/);
    expect(rule(".cs-price")).toMatch(/grid-column:\s*1/);
    expect(rule(".cs-buy")).toMatch(/grid-column:\s*2/);
    // nút khoá không còn đỏ như nút bật (nền xám chìm), "Đã có" xanh như ô trạng thái có lợi
    expect(rule(".cs-buy:disabled")).toMatch(/background:\s*#2f2c28/);
    expect(rule(".cs-row.is-owned .cs-buy:disabled")).toMatch(/color:\s*#aef2bf/);
  });

  it("phòng giả: `window.__mockCosShop` mở hộp ở người bán giả qua đúng đường tin (wardrobe + ví) và cho đặt bảng mẫu", () => {
    expect(main).toContain("__mockCosShop");
    expect(main).toMatch(/ui\.openCosShop\("tiem_y_phuc"\)/);
    expect(main).toMatch(/p\.cosShop\.setTable\(t as never\)/);
  });
});
