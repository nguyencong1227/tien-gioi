import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

// Nút "Uống canh Mạnh Bà, đầu thai" ở màn Hoàng Tuyền: `limbo.ts` đặt `aria-disabled="true"` tới 3 s lúc chờ máy chủ, nên nút PHẢI trông khoá (mờ + con trỏ cấm + viền đứt, không chỉ bằng màu),
// và không đổi màu khi rê chuột lúc đó. Trước đây `style.css` không có luật nào cho trạng thái này (I thấy khi chụp #1938): nút y hệt lúc thường. Hành vi thật được đo trong Chrome bởi
// `check-limbo-confirm.mjs` (ca [8]); test này canh NGUỒN để ai sửa luật nút cũng phải giữ trạng thái khoá, không cần Chrome.
describe("nút Đầu thai ở Hoàng Tuyền trông khoá khi chờ máy chủ", () => {
  const css = readFileSync(new URL("./style.css", import.meta.url), "utf-8");
  /** Thân khối của luật có bộ chọn `selector` đứng NGUYÊN ở đầu dòng (khối đầu tiên khớp). */
  const bodyOf = (selector: string): string => {
    const esc = selector.replace(/[.*+?^${}()|[\]\\#]/g, "\\$&");
    const m = new RegExp(`(?:^|\\n)${esc} \\{([^}]*)\\}`).exec(css);
    expect(m, selector).not.toBeNull();
    return m![1]!;
  };
  it("luật [aria-disabled] có opacity < 1, con trỏ cấm, viền đứt, không quầng sáng", () => {
    const b = bodyOf('.limbo-btn-rebirth[aria-disabled="true"]');
    expect(Number(/opacity:\s*([\d.]+)/.exec(b)?.[1])).toBeLessThan(1);
    expect(b).toMatch(/cursor:\s*var\(--con-tro-cam,\s*not-allowed\)/); // con trỏ cấm đi qua biến (UI-05, #2840); dự phòng vẫn not-allowed
    expect(b).toMatch(/border-style:\s*dashed/);
    expect(b).toMatch(/box-shadow:\s*none/);
  });
  it("rê chuột chỉ đổi màu khi KHÔNG khoá, và không còn luật :hover trần", () => {
    expect(bodyOf('.limbo-btn-rebirth:hover:not([aria-disabled="true"])')).toMatch(/background:/);
    expect(css).not.toMatch(/(?:^|\n)\.limbo-btn-rebirth:hover \{/);
  });
});
