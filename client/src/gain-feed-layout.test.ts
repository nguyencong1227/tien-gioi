import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

// Chơi thử người mới 06/12 (máy tính): `#gain-feed` neo đáy 182 px nằm TRONG dải của hàng ô chiêu (đáy 180, đỉnh 238 px): mỗi thông báo nhận đồ / tu vi che ô U / I / O
// ("+1 Hồi Huyết Đan" chồng 325 + 1450 + 1450 px2 ở 1280 x 720).
describe("#gain-feed (thông báo nhận đồ) nằm TRÊN hàng ô chiêu ở máy tính", () => {
  const css = readFileSync(new URL("./style.css", import.meta.url), "utf-8");

  it("đầu vào của phép đo còn đúng: ô chiêu 58 px, hàng cách cụm kỹ năng 10 px, lề đáy 14 px (đổi thì tính lại 234)", () => {
    expect(css).toMatch(/\.sk\.slot \{\s*width: 58px;\s*height: 58px;/);
    expect(css).toMatch(
      /#skill-slots \{\s*position: absolute;\s*right: 0;\s*bottom: 100%;\s*margin-bottom: 10px;/,
    );
    expect(css).toMatch(
      /#gain-feed \{\s*position: fixed;\s*z-index: 12;\s*right: max\(14px, env\(safe-area-inset-right\)\);\s*bottom: calc\(max\(14px, env\(safe-area-inset-bottom\)\) \+ 168px\);/,
    );
  });

  const m = css.match(
    /@media \(pointer: fine\) and \(min-width: 641px\) and \(min-height: (\d+)px\) \{\s*html:not\(\[data-input="touch"\]\) #gain-feed \{\s*bottom: calc\(max\(14px, env\(safe-area-inset-bottom\)\) \+ (\d+)px\);/,
  );
  it("có khối @media riêng cho máy tính đủ cao, không đụng cảm ứng", () => {
    expect(m, "thiếu khối @media nâng #gain-feed lên trên hàng ô chiêu").not.toBeNull();
  });
  it("đáy mới cao hơn đỉnh hàng ô chiêu (14 + 156 + 10 + 58 = 238) cộng khe >= 8 px", () => {
    const bottom = 14 + Number(m![2]);
    expect(bottom).toBeGreaterThanOrEqual(14 + 156 + 10 + 58 + 8);
  });
  it("năm dòng (mỗi dòng ~25 px + khe 4) vẫn dưới thanh nút phía trên bản đồ nhỏ (đáy ~201 px tính từ ĐỈNH) ở cỡ thấp nhất của khối", () => {
    const bottom = 14 + Number(m![2]);
    const top5 = Number(m![1]) - bottom - (5 * 25 + 4 * 4);
    expect(top5).toBeGreaterThanOrEqual(201);
  });
});
