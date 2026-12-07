import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { CONFIRM_GUARD_MAX_WAIT_MS } from "./confirm-guard";
import { installHideGhostClick } from "./hide-ghost-click";

// Dựng bộ chống click ma trên một EventTarget giả + đồng hồ giả, kèm một bộ nghe "dò" đăng ký SAU bộ chặn: nó chỉ chạy khi `click` KHÔNG bị nuốt (stopImmediatePropagation).
function setup() {
  const win = new EventTarget();
  let t = 0;
  const guard = installHideGhostClick(win, () => t);
  let reached = 0;
  win.addEventListener("click", () => reached++, true);
  const fire = (type: string, at: number, detail = 0) => {
    t = at;
    const e = Object.assign(new Event(type, { cancelable: true }), { detail });
    win.dispatchEvent(e);
    return e;
  };
  return {
    guard,
    fire,
    reached: () => reached,
    down: (at: number) => fire("pointerdown", at),
    up: (at: number) => fire("pointerup", at),
    click: (at: number, detail = 1) => fire("click", at, detail),
  };
}

describe("installHideGhostClick: click của cú chạm đã ẩn nút không rơi xuống nút bên dưới", () => {
  it("nút bindTap tự ẩn ở pointerdown: click kế tiếp của cú chạm bị nuốt (và chặn mặc định)", () => {
    const s = setup();
    s.down(1000);
    s.guard.buttonHidden(); // bindTap: fn() chạy xong, nút đã biến mất
    s.up(1060);
    const e = s.click(1100);
    expect(s.reached()).toBe(0);
    expect(e.defaultPrevented).toBe(true);
  });

  it("chỉ nuốt ĐÚNG MỘT click: click thứ hai (bấm thật vào nút bên dưới) qua ngay", () => {
    const s = setup();
    s.down(0);
    s.guard.buttonHidden();
    s.up(60);
    s.click(100);
    s.down(300);
    s.up(360);
    s.click(400);
    expect(s.reached()).toBe(1);
  });

  it("giữ lâu, click tới trễ (nhật ký thật: nhả +355 ms, click +114 ms nữa) vẫn bị nuốt: không dùng cửa sổ thời gian cố định", () => {
    for (const hold of [60, 355, 700, 1200]) {
      for (const lag of [1, 114, 400, 1000]) {
        const s = setup();
        s.down(1000);
        s.guard.buttonHidden();
        s.up(1000 + hold);
        s.click(1000 + hold + lag);
        expect(s.reached(), `giữ ${hold} ms, click trễ ${lag} ms`).toBe(0);
      }
    }
  });

  it("nút KHÔNG ẩn (hộp còn hiện): click đi qua bình thường", () => {
    const s = setup();
    s.down(0);
    s.up(60); // buttonHidden() không được gọi
    s.click(100);
    expect(s.reached()).toBe(1);
  });

  it("ẩn nút khi KHÔNG có con trỏ nhấn (phím Enter / Cách): không nợ click, click kế tiếp của chuột qua", () => {
    const s = setup();
    s.guard.buttonHidden();
    s.click(100);
    expect(s.reached()).toBe(1);
  });

  it("click bàn phím (detail 0) không bị nuốt và không tiêu khoản nợ của cú chạm", () => {
    const s = setup();
    s.down(0);
    s.guard.buttonHidden();
    s.up(60);
    s.click(80, 0); // Enter / Cách
    expect(s.reached()).toBe(1);
    s.click(100, 1); // click ma của cú chạm
    expect(s.reached()).toBe(1);
  });

  it("lần chạm MỚI sau khi nhả xoá nợ (cú chạm trước bị huỷ, không có click): click của lần chạm mới qua", () => {
    const s = setup();
    s.down(0);
    s.guard.buttonHidden();
    s.up(60); // kéo ngón ra, không có click
    s.down(500);
    s.up(560);
    s.click(600);
    expect(s.reached()).toBe(1);
  });

  it("quá hạn chờ kể từ lần nhả: click độc lập, không bị nuốt", () => {
    const s = setup();
    s.down(0);
    s.guard.buttonHidden();
    s.up(60);
    s.click(60 + CONFIRM_GUARD_MAX_WAIT_MS + 1);
    expect(s.reached()).toBe(1);
  });

  it("pointercancel coi như nhả: click đi kèm vẫn bị nuốt", () => {
    const s = setup();
    s.down(0);
    s.guard.buttonHidden();
    s.fire("pointercancel", 60);
    s.click(100);
    expect(s.reached()).toBe(0);
  });

  it("chuột: pointerdown ẩn nút, pointerup, click tới ngay: bị nuốt", () => {
    const s = setup();
    s.down(0);
    s.guard.buttonHidden();
    s.up(90);
    s.click(91);
    expect(s.reached()).toBe(0);
  });
});

// Hành vi thật (cú chạm CDP, 4 khung, 8 nút x giữ 60 / 700 ms) đo ở `client/scripts/check-hide-ghost-click.mjs`; mấy ca dưới canh NGUỒN `ui.ts` để ai gỡ dòng nối bị đỏ ngay cả khi không chạy Chrome.
describe("bindTap (ui.ts) nối bộ chống click ma của nút tự ẩn", () => {
  const src = readFileSync(new URL("./ui.ts", import.meta.url), "utf-8");
  const bindTap =
    /const bindTap = \(id: string, fn: \(\) => void\) => \{[\s\S]*?\n {4}\};\n/.exec(src)?.[0] ??
    "";
  it("cài bộ nuốt click ở window một lần cho UI.init", () => {
    expect(src).toMatch(/const hideGhost = installHideGhostClick\(window\)/);
  });
  it("sau fn() ở pointerdown, nút đã biến mất (getClientRects rỗng) thì báo buttonHidden()", () => {
    expect(bindTap, "không tìm thấy thân bindTap").not.toBe("");
    expect(bindTap).toMatch(
      /tap\.down\(performance\.now\(\)\);\s*fn\(\);\s*(?:\/\/[^\n]*\n\s*)*if \(el\.getClientRects\(\)\.length === 0\) hideGhost\.buttonHidden\(\);/,
    );
  });
});
