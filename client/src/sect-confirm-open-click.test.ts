import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

// Hộp xác nhận Rời / Nhường / Trục xuất của tông môn (`#sect-action-confirm`) PHẢI mở bằng `click` của nút, KHÔNG bằng `bindTap` / `pointerdown`: hộp hiện ngay chỗ ngón vừa chạm nên `click` của chính cú
// chạm đó (cảm ứng: gửi tới phần tử dưới ngón lúc nhả) rơi vào nút Huỷ / Đồng ý của hộp. Ở 568x320 nút Rời tông môn từng mở hộp rồi đóng ngay sau ~100 ms (người chơi cảm ứng không rời được tông môn).
// Hành vi thật đo bằng cú chạm CDP trong `client/scripts/check-sect-confirm-touch.mjs`; test này canh NGUỒN để ai đổi lại sang `bindTap` bị đỏ ngay cả khi không chạy Chrome.
describe("hộp xác nhận tông môn mở bằng click, không bằng pointerdown", () => {
  const src = readFileSync(new URL("./ui.ts", import.meta.url), "utf-8");
  it("nút Rời tông môn không đi qua bindTap (pointerdown)", () => {
    expect(src).not.toMatch(/bindTap\(\s*["']sect-btn-leave["']/);
  });
  it("nút Rời tông môn mở hộp xác nhận bằng addEventListener('click')", () => {
    const m =
      /getElementById\(\s*["']sect-btn-leave["']\s*\)\s*\?\.addEventListener\(\s*["']click["']\s*,[\s\S]{0,120}?askSectConfirm\(\s*["']leave["']/.exec(
        src,
      );
    expect(m, "thiếu bộ nghe click của sect-btn-leave gọi askSectConfirm('leave')").not.toBeNull();
  });
  it("Nhường và Trục xuất cũng mở bằng click", () => {
    for (const kind of ["transfer", "kick"]) {
      const re = new RegExp(
        `addEventListener\\(\\s*["']click["']\\s*,[\\s\\S]{0,80}?askSectConfirm\\(\\s*["']${kind}["']`,
      );
      expect(src, `askSectConfirm('${kind}') phải nằm trong bộ nghe click`).toMatch(re);
    }
  });
  it("nút Đồng ý / Huỷ của hộp nghe click (không pointerdown: cú chạm mở hộp không xác nhận luôn)", () => {
    expect(src).toMatch(/sect-action-confirm-ok["']\s*\)\s*\?\.addEventListener\(\s*["']click["']/);
    expect(src).toMatch(
      /sect-action-confirm-cancel["']\s*\)\s*\?\.addEventListener\(\s*["']click["']/,
    );
  });
});
